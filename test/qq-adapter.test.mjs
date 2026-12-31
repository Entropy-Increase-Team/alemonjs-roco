import { BrowserManager } from 'jsxp';
import test, { after } from 'node:test';
import { createTestApp } from 'alemonjs/testing';
import { createAxiosInstance } from '../node_modules/@alemonjs/qq-bot/lib/sdk/instance.js';
import assert from 'node:assert/strict';
import { GROUP_AT_MESSAGE_CREATE, C2C_MESSAGE_CREATE } from '../node_modules/@alemonjs/qq-bot/lib/sends.js';
import { reply } from '../lib/model/reply.js';

const app = createTestApp({ config: { 'qq-bot': { bots: { local: {} } } } });
after(() => app.dispose());
for (const [scope, dispatch] of [
  ['群聊', GROUP_AT_MESSAGE_CREATE],
  ['私聊', C2C_MESSAGE_CREATE]
]) {
  test('QQ 适配器' + scope + '图片按钮、明确拒绝降级及超时不补发', async () => {
    const requests = [];
    let denied = false;
    const post = async (target, body) => {
      requests.push(body);
      if (denied === 'keyboard' && body.keyboard)
        return createAxiosInstance(
          async () => {
            throw { response: { status: 400, data: { code: 12345, message: 'keyboard is not supported for msg_type 7' } } };
          },
          { url: '/messages', method: 'POST', data: body }
        );
      if (denied === 'media' && body.media) throw new Error('回执超时');
      return { id: 'local' };
    };
    const upload = async () => ({ file_info: 'local-image' });
    const client = { groupOpenMessages: post, usersOpenMessages: post, postRichMediaByUser: upload, postRichMediaByGroup: upload };
    const event = { UserId: 'user', ChannelId: 'room', MessageId: 'mock' };
    const message = { send: ({ format }) => dispatch(client, event, format.value) };
    const buttons = Array.from({ length: 13 }, (_, i) => ['查询' + i, '/洛克图鉴 ' + (3014 + i)]);
    const run = async () =>
      (await app.invoke(app.events.groupMessage({ userId: 'local' }), () => reply(message, '精灵资料', async () => Buffer.from('test'), buttons), 'caller'))
        .value;
    assert.equal(await run(), true);
    assert.equal(requests[0].msg_type, 7);
    const rows = requests[0].keyboard.content.rows;
    assert.ok(rows.length <= 5 && rows.every(r => r.buttons.length <= 5));
    assert.deepEqual(
      rows.flatMap(r => r.buttons.map(b => b.action.data)),
      buttons.map(b => b[1])
    );
    const withCaption = await app.invoke(app.events.groupMessage({userId:'local'}),()=>reply(message,'回退资料',async()=>Buffer.from('test'),buttons,'UID 123456'),'caller');
    assert.equal(withCaption.value,true);
    assert.equal(requests.length,2);
    assert.equal(requests[1].msg_type,7);
    assert.equal(JSON.stringify(requests[1]).split('UID 123456').length,2);
    assert.ok(!JSON.stringify(requests[1]).includes('回退资料') && requests[1].keyboard);
    denied = 'keyboard';
    assert.equal(await run(), true);
    assert.equal(requests.at(-1).msg_type, 7);
    assert.ok(!requests.at(-1).keyboard);
    denied = 'media';
    const before=requests.length;
    assert.equal(await run(), false);
    assert.equal(requests.length,before+1);
    assert.ok(requests.at(-1).media);
  });
}

test('主动提醒保留订阅键，QQ 群和私聊按各自地址投递，失败只补发未确认会话', async t => {
  const cards = [];
  t.mock.method(BrowserManager.prototype, 'render', async html => {
    cards.push(html);
    return Buffer.from('news');
  });
  const { reminderService, reminderScope } = await import('../lib/model/reminders.js');
  app.actions.on('media.resource.capabilities', () => [{ code: 4000, message: 'unsupported' }]);
  const { deliveryAddress } = await import('../lib/model/direct.js');
  const base = { UserId: 'user', BotId: 'local', Platform: 'qq-bot' };
  const group = reminderScope({ ...base, name: 'message.create', ChannelId: 'room', SpaceId: 'GROUP:room' });
  const user = reminderScope({ ...base, name: 'private.message.create', OpenId: 'C2C:user' });
  assert.equal(group.target, 'room');
  assert.equal(deliveryAddress({ ...group, destination: undefined }), 'GROUP:room');
  const legacy = await app.invoke(
    app.events.privateMessage({ userId: 'local' }),
    () => deliveryAddress({ bot: 'local', target: 'old', private: false }),
    'caller'
  );
  assert.equal(legacy.value, 'GROUP:old');
  assert.equal(deliveryAddress({ ...user, target: 'C2C:user' }), 'C2C:user');
  assert.equal(deliveryAddress({ ...group, platform: 'other' }), 'room');
  assert.equal(deliveryAddress({ ...group, destination: 'GUILD:server' }), 'GUILD:room');
  let saved = {},
    count = 1;
  const service = reminderService(
    {
      load: async () => structuredClone(saved),
      save: async s => {
        saved = structuredClone(s);
      }
    },
    undefined,
    async cursor => (cursor === String(count) ? [] : [{ id: String(count), text: '公告 ' + count }])
  );
  const calls = [];
  const send = async (id, body) => {
    assert.deepEqual(
      body.keyboard.content.rows.flatMap(r => r.buttons.map(b => b.action.data)),
      ['/洛克公告 ID2', '/洛克提醒列表']
    );
    calls.push([id, body.msg_type]);
    if (id === 'user' && calls.length === 2) throw Error('平台拒发');
    return { id: 'receipt' };
  };
  const upload = async () => ({ file_info: 'card' });
  const client = { groupOpenMessages: send, usersOpenMessages: send, postRichMediaByUser: upload, postRichMediaByGroup: upload };
  app.actions.on('message.send.channel', ({ payload: p }) =>
    p.BotId === 'local' && p.ChannelId === 'GROUP:room' ? GROUP_AT_MESSAGE_CREATE(client, { ChannelId: p.ChannelId.slice(6) }, p.params.format) : []
  );
  app.actions.on('message.send.user', ({ payload: p }) =>
    p.BotId === 'local' && p.UserId === 'C2C:user' ? C2C_MESSAGE_CREATE(client, { UserId: p.UserId.slice(4) }, p.params.format) : []
  );
  await service.set(group, '公告', true);
  await service.set(user, '公告', true);
  count++;
  const poll = () => app.invoke(app.events.groupMessage({ userId: 'local' }), () => service.poll(), 'caller');
  await poll();
  assert.equal((await service.status()).pending, 1);
  await poll();
  assert.equal((await service.status()).pending, 0);
  assert.ok(cards.length === 3 && cards.every(html => html.includes('公告 2') && html.includes('公告更新')));
  assert.deepEqual(calls, [
    ['room', 7],
    ['user', 7],
    ['user', 7]
  ]);
});

test('按钮压缩不改变指令，保留引用、配色和待补参数', async () => {
  const { sendCard } = await import('../lib/model/reply.js');
  const buttons = Array.from({ length: 25 }, (_, i) => ['图鉴资料' + i, '/洛克图鉴 ' + (i || '')]);
  const event = app.events.privateMessage({ userId: 'u', platform: 'qq-bot' });
  const calls = [];
  const message = {send: async payload => { calls.push(payload); return true; }};
  await app.runHandler(() => sendCard(message, '备用', async () => Buffer.from('image'), buttons, '说明'), event);
  assert.equal(calls.length, 1);
  assert.equal(calls[0].replyId, event.MessageId);
  const rows = calls[0].format.value.at(-1).value.map(row => row.value.map(button => button.options));
  assert.equal(rows.length, 5);
  assert.deepEqual(rows.flat().map(b => b.data), buttons.map(b=>b[1]));
  assert.equal(rows[0][0].autoEnter, false);
  assert.ok(rows.flat().slice(1).every(b => b.autoEnter));
  rows.forEach((row,i) => assert.ok(row.every(b=> b.style === (i ? 'gray' : 'blue'))));
});

test('WeGame 登录会话在临时上传期间失效，不投递旧二维码', async () => {
  const { beginLogin, sendLogin } = await import('../lib/response/wegameResponseShared.js');
  const release = beginLogin('qr-user');
  const event = app.events.privateMessage({ userId: 'u', platform: 'qq-bot', botId: 'local' });
  let usage;
  app.actions.on('media.resource.upload', ({payload}) => {
    usage = payload.params.usage;
    release();
    return [{ code: 2000, data: { usage } }];
  });
  const calls = [];
  const result = await app.runHandler(() => sendLogin({send:async p => calls.push(p)}, 'QQ', 'https://example.invalid/qr', release.active), event);
  assert.deepEqual(result.errors, []);
  assert.equal(usage, 'message');
  assert.equal(calls.length, 0);
  assert.equal(result.value, false);
});
