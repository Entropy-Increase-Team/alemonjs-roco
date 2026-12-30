import { reminderService, reminderScope, catchUp, homeNotices } from '../lib/model/reminders.js';
import { monitor, monitorText, DeliveryError } from '../lib/model/monitor.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { createTestApp } from 'alemonjs/testing';
import router from '../lib/router.js';
function repo() {
  let saved = {};
  return {
    load: async () => structuredClone(saved),
    save: async state => {
      saved = structuredClone(state);
    }
  };
}
const group = { bot: 'bot', user: 'a', platform: 'qq', private: false, target: 'room' };
const another = { ...group, target: 'room2' };
const article = id => ({ id, date: '2026-12-31', title: '消息' + id });
const list = n => async (_, p) => ({
  items: Array.from({ length: n }, (_, i) => article(n - i)).slice((p - 1) * 10, p * 10),
  total: n,
  totalPages: Math.ceil(n / 10)
});
test('公告跨页按旧到新补拉，缺页、重复、失去锚点均不推进', async () => {
  assert.deepEqual(
    (await catchUp('1', list(13))).map(e => Number(e.id)),
    Array.from({ length: 12 }, (_, i) => i + 2)
  );
  await assert.rejects(
    catchUp('1', async () => ({ items: [article(1)], total: 11, totalPages: 2 })),
    /不完整/
  );
  await assert.rejects(
    catchUp('1', async () => ({ items: [article(3), article(3)], total: 2, totalPages: 1 })),
    /变化/
  );
  await assert.rejects(catchUp('9', list(2)), /未找到/);
});
test('首次订阅记基线，两个群独立确认，重入只跑一次，重启后仅重试未确认部分', async () => {
  const store = repo();
  const sent = [];
  let count = 1,
    failed = true;
  const build = () =>
    reminderService(
      store,
      async (s, text) => {
        const id = Number(text.match(/消息(\d+)/)[1]);
        sent.push(s.target + ':' + id);
        return !(failed && id === 3 && s.target === group.target);
      },
      cursor => catchUp(cursor, list(count))
    );
  const first = build();
  await Promise.all([first.set(group, '公告', true), first.set(another, '公告', true)]);
  await first.poll();
  assert.deepEqual(sent, []);
  count = 4;
  await Promise.all([first.poll(), first.poll()]);
  assert.deepEqual(sent, ['room:2', 'room:3', 'room2:2', 'room2:3', 'room2:4']);
  assert.equal((await first.status()).pending, 2);
  failed = false;
  const second = build();
  await second.poll();
  await second.poll();
  assert.deepEqual(sent.slice(5), ['room:3', 'room:4']);
  assert.equal((await second.status()).pending, 0);
  await assert.rejects(second.set({ ...group, user: 'b' }, '公告', false), /订阅人/);
  assert.match(await second.list({ ...group, bot: 'other' }), /暂无/);
  await second.set(group, '公告', false);
  assert.equal((await second.status()).total, 1);
});
test('菜园与灵感分开订阅，同 UID 复用请求，跨日相同事件去重，下一轮可再次提醒', async () => {
  const store = repo();
  let time = 1660000000,
    reads = 0;
  const logs = [];
  const fetch = async () => {
    reads++;
    return { home_plants: [{ plant_id: 100, plant_rip_time: time, name: '南瓜' }], home_pets: [{ pet_id: 3001, name: '喵喵', pet_rip_time: time }] };
  };
  const service = reminderService(
    store,
    async (_, text) => {
      logs.push(text);
      return true;
    },
    undefined,
    fetch
  );
  await Promise.all(['菜园', '灵感'].map(t => service.set(group, t + ' 123', true)));
  await service.poll();
  await service.poll();
  assert.equal(reads, 2);
  assert.equal(logs.length, 2);
  assert.match(logs.join('\n'), /南瓜/);
  assert.match(logs.join('\n'), /喵喵/);
  await service.set(group, '菜园 123', false);
  time += 86400;
  await service.poll();
  assert.equal(logs.length, 3);
  assert.match(logs[2], /灵感/);
  assert.throws(() => homeNotices({ uid: '222' }, '123', '灵感'), /不匹配/);
  assert.throws(() => homeNotices({}, '123', '菜园'), /不完整/);
});
test('私聊和群聊隔离，取消订阅后轮询不能复活旧记录', async () => {
  const scope = reminderScope({ BotId: 'bot', Platform: 'qq', name: 'private.message.create', UserId: 'room', GroupId: 'room' });
  assert.equal(scope.private, true);
  const store = repo();
  let sent = 0;
  const service = reminderService(
    store,
    async () => {
      sent++;
      return true;
    },
    undefined,
    async () => {
      await service.set(scope, '菜园 123', false);
      return { home_plants: [{ plant_id: 1, status: 2 }] };
    }
  );
  await service.set(scope, '菜园 123', true);
  assert.match(await service.list(group), /暂无/);
  await service.poll();
  assert.equal(sent, 0);
  assert.equal((await service.status()).total, 0);
});
test('诊断对非主人隐藏，失败有记录，成功清除待补发', async () => {
  const app = createTestApp();
  app.actions.on('media.resource.capabilities', () => [{code:4000,message:'unsupported'}]);
  let fail = true;
  const job = monitor('测试任务', '0 */5 * * * *', async () => {
    if (fail) throw new DeliveryError(2, 0);
  });
  try {
    await app.mount({ responseRouter: router });
    await job();
    assert.match(monitorText(), /待补发 2/);
    const r = await app.dispatch(app.events.groupMessage({ text: '/洛克运行诊断', userId: 'not-owner' }));
    assert.match(r.messages[0].text, /仅机器人主人/);
    fail = false;
    await job();
    assert.match(monitorText(), /待补发 0/);
  } finally {
    await app.dispose();
  }
});

test('轮询期间取消并重新订阅，不投递旧订阅的待补发公告', async () => {
  const store = repo();
  const sent = [];
  let count = 1;
  let retry = false;
  const service = reminderService(
    store,
    async sub => {
      if (!retry) return false;
      sent.push(sub.target);
      if (sub.target === group.target) {
        await service.set(another, '公告', false);
        await service.set(another, '公告', true);
      }
      return true;
    },
    cursor => catchUp(cursor, list(count))
  );
  await service.set(group, '公告', true);
  await service.set(another, '公告', true);
  count++;
  await service.poll();
  assert.equal((await service.status()).pending, 2);
  retry = true;
  await service.poll();
  assert.deepEqual(sent, [group.target]);
  assert.equal((await service.status()).pending, 0);
});

test('提醒菜单覆盖第六项之后的订阅，其他用户无法取消', async () => {
  const service = reminderService(repo());
  for (let i = 1; i <= 12; i++) await service.set(group, '菜园 ' + i, true);
  const menus = await service.menu(group, false);
  assert.equal(menus.filter(([label]) => label.startsWith('取消菜园')).length, 12);
  const other = await service.menu({ ...group, user: 'b' }, false);
  assert.ok(!other.some(([label]) => label.startsWith('取消菜园')));
});
