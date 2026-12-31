import test from 'node:test';
import assert from 'node:assert/strict';
import { createTestApp } from 'alemonjs/testing';
import { BrowserManager } from 'jsxp';
import router from '../lib/router.js';
import { catalog, findPetByName, petCandidates } from '../lib/data/index.js';
import { species, speciesName } from '../lib/data/species.js';
import { announce } from '../lib/response/announcementShared.js';
import { articlePages } from '../lib/img/views/AnnouncementDetailCard.js';
import { serialQueue, singleFlight } from '../lib/model/tasks.js';
import { reply } from '../lib/model/reply.js';
test('按名称和数据源编号核对每条精灵记录', () => {
  assert.equal(catalog.length, 784);
  for (const s of species) {
    assert.equal(findPetByName(speciesName(s))?.name, speciesName(s));
    assert.equal(findPetByName(String(s.id))?.sourceId, s.id);
  }
  assert.equal(findPetByName('圣光迪莫').id, 3048);
  assert.equal(findPetByName('阿米亚特').hp, 64);
  assert.equal(findPetByName('喵喵').sourceId, 3001);
  assert.equal(findPetByName('喵喵').id, 2);
  assert.equal(findPetByName('不存在的迪莫'), undefined);
  assert.ok(petCandidates('火').length > 1);
  assert.equal(findPetByName('火'), undefined);
});
test('群聊和私聊渲染失败、图片拒发回退文字', async t => {
  const app = createTestApp();
  let fail = false;
  t.mock.method(BrowserManager.prototype, 'render', async () => {
    if (fail) throw Error('render');
    return Buffer.from('image');
  });
  app.actions.on('media.resource.capabilities', () => [{ code: 4000, message: 'unsupported' }]);
  try {
    await app.mount({ responseRouter: router });
    for (const channel of ['groupMessage', 'privateMessage']) {
      for (fail of [true, false]) {
        let count = 0;
        app.actions.on('message.send', () => [
          { code: ++count === 1 && !fail ? 4000 : 2000, message: 'mock', media: { rejectedBeforeDelivery: true }, data: { id: 'ok' } }
        ]);
        const id = channel + fail;
        const result = await app.dispatch(app.events[channel]({ text: '/圣光迪莫图鉴', userId: id, messageId: id }));
        assert.equal(count, fail ? 1 : 2);
        assert.match(result.messages.at(-1).text, /圣光迪莫 #3048/);
      }
    }
  } finally {
    await app.dispose();
  }
});
test('公告按用户与列表快照获取，长文续页无丢字', async t => {
  t.mock.method(BrowserManager.prototype, 'render', async () => false);
  let id = 12;
  const reads = [];
  const body = '中文🌟'.repeat(1100) + '\n第二段\n'.repeat(45);
  assert.equal(articlePages(body).join(''), body);
  const api = {
    fetchAnnouncements: async (_, page) => ({ items: [{ id: id + page, title: '更新', date: '2026-01-01' }], totalPages: 4 }),
    fetchAnnouncementDetail: async key => {
      reads.push(key);
      return { id: key, title: '更新', date: '2026-01-01', content: body };
    }
  };
  const msg = { send: async () => [{ code: 2000 }] };
  await announce(msg, 'A', '活动 第2页', api);
  id++;
  await announce(msg, 'B', '活动 第2页', api);
  await announce(msg, 'A', '活动 1', api);
  await announce(msg, 'B', '活动 1', api);
  await announce(msg, 'A', '活动 ID14 第2页', api);
  assert.deepEqual(reads, [14, 15, 14]);
});
test('超限图片直接回退，拒发不算成功', async () => {
  let count = 0;
  assert.equal(
    await reply(
      {
        send: async () => {
          count++;
          return [{ code: 4000 }];
        }
      },
      'text',
      async () => Buffer.alloc(9 * 1024 * 1024)
    ),
    false
  );
  assert.equal(count, 1);
});
test('轮询防重入、写入按顺序执行且失败后可继续', async () => {
  let calls = 0;
  const run = singleFlight(async () => {
    calls++;
  });
  await Promise.all([run(), run()]);
  assert.equal(calls, 1);
  await run();
  assert.equal(calls, 2);
  const queue = serialQueue();
  let n = 0;
  await Promise.all([
    assert.rejects(
      queue(async () => {
        await Promise.resolve();
        n++;
        throw Error('fail');
      })
    ),
    queue(async () => {
      assert.equal(n, 1);
      n++;
    })
  ]);
  assert.equal(n, 2);
});
test('精灵技能详情翻页和查蛋按钮使用同一个资料编号', async t => {
  const app = createTestApp();
  let html = '';
  t.mock.method(BrowserManager.prototype, 'render', async content => {
    html = content;
    return Buffer.from('image');
  });
  app.actions.on('media.resource.capabilities', () => [{ code: 4000, message: 'unsupported' }]);
  try {
    await app.mount({ responseRouter: router });
    const dispatch = async text => (await app.dispatch(app.events.groupMessage({ text, userId: text, messageId: text }))).messages.at(-1);
    const first = await dispatch('/洛克图鉴 阿米亚特');
    assert.ok(first.commands.includes('/洛克查蛋 3014'));
    assert.match(html, /石头大餐/);
    const next = first.commands.find(c => c.endsWith('第2页'));
    assert.ok(next);
    const second = await dispatch(next);
    assert.ok(second.commands.includes('/洛克图鉴 3014 第1页'));
    assert.ok(html.includes(findPetByName('阿米亚特').skills[8].name));
    const egg = await dispatch('/洛克查蛋 3014');
    assert.ok(egg.commands.includes('/洛克图鉴 3014'));
    assert.match(html, /阿米亚特/);
    const candidates = await dispatch('/洛克查蛋 龙 第2页');
    assert.ok(candidates.commands.includes('/洛克查蛋 龙 第3页'));
    const guide = await dispatch('/洛克图鉴 龙 第2页');
    assert.ok(guide.commands.includes('/洛克图鉴 龙 第3页'));
  } finally {
    await app.dispose();
  }
});

test('查蛋编号精确命中，模糊候选可以翻过前二十条', async () => {
  const { getRocomEggQuery } = await import('../lib/model/rocomEggs.js');
  const id = String(species[0].id);
  const exact = await getRocomEggQuery(id);
  assert.equal(exact.mode, 'pet');
  assert.equal(String(exact.pet.id), id);
  const first = await getRocomEggQuery('龙');
  const third = await getRocomEggQuery('龙 第3页');
  assert.equal(third.page, 3);
  assert.ok(third.total > 20);
  assert.ok(third.candidates.every(p => !first.candidates.includes(p)));
  await assert.rejects(getRocomEggQuery('龙 第999页'), /超出/);
});

test('回执不明确时不补发，明确未投递时允许降级', async () => {
  for (const outcome of [undefined, [], false, [{ code: 4000 }], new Error('timeout'), [{ code: 4000, media: { stage: 'upload' } }]]) {
    let count = 0;
    const ok = await reply(
      {
        send: async () => {
          if (++count > 1) return true;
          if (outcome instanceof Error) throw outcome;
          return outcome;
        }
      },
      'text',
      async () => Buffer.from('image')
    );
    const rejected = outcome?.[0]?.media?.stage === 'upload';
    assert.equal(count, rejected ? 2 : 1);
    assert.equal(ok, rejected);
  }
});
test('确认仅限原会话、用户和目标，一次性，60秒失效', async t => {
  const { confirmAction } = await import('../lib/model/confirm.js');
  const actor = { Platform: 'qq', UserId: 'A', BotId: 'bot', GroupId: 'g' };
  let payload;
  const ask = (user, token = '', target = 'a') =>
    confirmAction(
      {
        send: async ({ format }) => {
          payload = JSON.stringify(format.value);
          return true;
        }
      },
      user,
      '/操作',
      '确认操作',
      target,
      token,
      '/帮助'
    );
  t.mock.timers.enable({ apis: ['Date'], now: 1000 });
  assert.equal(await ask(actor), false);
  const code = payload.match(/确认[a-f0-9]{8}/)[0];
  for (const key of ['GroupId', 'UserId', 'BotId', 'Platform']) await assert.rejects(ask({ ...actor, [key]: 'other' }, code));
  await assert.rejects(ask(actor, code, 'b'));
  assert.equal(await ask(actor, code), true);
  await assert.rejects(ask(actor, code));
  await ask(actor);
  t.mock.timers.tick(60000);
  await assert.rejects(ask(actor, payload.match(/确认[a-f0-9]{8}/)[0]));
});
test('同一用户不能同时发起两次聊天登录', async () => {
  const { beginLogin } = await import('../lib/response/wegameResponseShared.js');
  const release = beginLogin('one');
  assert.equal(beginLogin('one'), undefined);
  beginLogin('two')();
  release();
  beginLogin('one')();
});
