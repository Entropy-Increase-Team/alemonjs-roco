import router from '../lib/router.js';
import { BrowserManager } from 'jsxp';
import {recordRealtimePrices, merchantHistory, merchantHistoryPage, lookupLoggedPrice} from '../lib/model/rocomMerchantRealtime.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { once } from 'node:events';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { Expose, logger } from 'alemonjs';
import { createTestApp } from 'alemonjs/testing';
import { rocoExpose } from '../lib/expose/index.js';

function gate() {
  let release;
  const promise = new Promise(resolve => {
    release = resolve;
  });
  return { promise, release };
}
async function until(fn) {
  for (let n = 0; n < 200; n++) {
    const result = await fn();
    if (result) return result;
    await delay(5);
  }
  throw new Error('fixture condition timed out');
}

// Real model HTTP and file-store code runs against an isolated loopback backend/temp cwd.
test('real Expose business flows with isolated backend and persistence', async t => {
  const originalCwd = process.cwd();
  const directory = await mkdtemp(join(tmpdir(), 'roco-expose-'));
  const oldDriver = process.env.ALEMONJS_RUNTIME_STORE_DRIVER;
  const oldLogger = globalThis.logger;
  process.env.ALEMONJS_RUNTIME_STORE_DRIVER = 'file';
  globalThis.logger = logger;
  process.chdir(directory);
  const requests = [];
  const bindings = new Map();
  const qrGates = new Map();
  const statusGates = new Map();
  const loginStatus = new Map();
  const deleteLost = new Set();
  let failSync = false;
  let invalidPage = false;
  let failSyncAfterWrite = false;
  const qrFailures = new Set();
  const posts = [];
  let subscriptions = [{ subscription_id: 's1' }, { subscription_id: 's2' }];
  const server = createServer(async (req, res) => {
    const url = new URL(req.url, 'http://localhost');
    const user = String(req.headers['x-user-identifier'] ?? url.searchParams.get('user_identifier') ?? '');
    const chunks = [];
    for await (const chunk of req) chunks.push(chunk);
    const body = chunks.length ? JSON.parse(Buffer.concat(chunks).toString()) : {};
    requests.push({ method: req.method, path: url.pathname, user, body });
    const send = (data, code = 0) => {
      if (!res.destroyed) {
        res.writeHead(200, { 'content-type': 'application/json' });
        res.end(JSON.stringify({ code, message: code ? 'fixture rejection' : '', data }));
      }
    };
    if (user === 'denied' && url.pathname.endsWith('/rankings/glass')) {
      res.writeHead(401, { 'Content-Type': 'application/json' });
      return res.end(JSON.stringify({message:'SECRET-hidden'}));
    }
    if(url.pathname.endsWith('/profile/role')&&req.headers['x-framework-token']==='SECRET-panel')return send({role:{id:'777'}});
    if(url.pathname.endsWith('/battle/pets')&&req.headers['x-framework-token']==='SECRET-panel'){
 const pets=url.searchParams.get('pet_subset')==='0'?[{pet_name:'火花',pet_gid:'789',pet_level:50}]:[];
 return send({pets,total:pets.length,role_id:'777'});
 }
    if (url.pathname === '/api/v1/user/bindings') {
      if (failSync) {
        failSync = false;
        return send({}, 1);
      }
      return send({ bindings: bindings.get(user) ?? [] });
    }
    const binding = url.pathname.match(/^\/api\/v1\/user\/bindings\/([^/]+)(\/primary)?$/u);
    if (binding) {
      const id = decodeURIComponent(binding[1]);
      const list = bindings.get(user) ?? [];
      if (!list.some(item => item.id === id)) return send({}, 1);
      if (req.method === 'DELETE') {
        bindings.set(
          user,
          list.filter(item => item.id !== id)
        );
        if (deleteLost.delete(id)) return send({}, 1); // backend committed but caller got failure
      } else if (binding[2]) {
        bindings.set(
          user,
          list.map(item => ({ ...item, isPrimary: item.id === id }))
        );
      }
      if (failSyncAfterWrite) {
        failSync = true;
        failSyncAfterWrite = false;
      }
      return send({});
    }
    if (url.pathname.endsWith('/qr')) {
      if (qrFailures.has(user)) return send({}, 1);
      if (qrGates.has(user)) await qrGates.get(user).promise;
      return send({ frameworkToken: `SECRET-${user}`, qr_image: `data:image/png;base64,${Buffer.from(user).toString('base64')}` });
    }
    if (url.pathname.endsWith('/status')) {
      if (statusGates.has(user)) await statusGates.get(user).promise;
      return send({ status: loginStatus.get(user) ?? 'scanned', code: 1 });
    }
    if (url.pathname.endsWith('/token')) {
      bindings.set(user, [{ id: `login-${user}`, frameworkToken: `SECRET-${user}`, nickname: user, isPrimary: true }]);
      return send({ frameworkToken: `SECRET-${user}`, role: { id: '123', name: user } });
    }
    if (url.pathname.endsWith('/home/eggs')) return send({home_info:{home_pets:[]},rows:[]});
    if (url.pathname.endsWith('/player/search')) return send({rows:[{label:'角色名',value:'小洛克'}]});
    if (url.pathname.endsWith('/merchant/info') && url.searchParams.has('shop_id')) {
      return send({ shop: { shop_id: '3009', name: '魔法商店' }, goods: [{ goods_id: 7, price: { real: { amount: 50 } } }], goods_mapping: [{ goods_id: 7, goods_name: '魔法石' }] });
    }
    if (/rankings\/(glass|shining)$/.test(url.pathname)) {
      return send({items:[{rank:1,player_name:'小洛克',collected_shining_pet_count:32,collected_glass_pet_count:20}],current:{rank:12,uid:'777',player_name:'洛洛'}});
    }
    if (req.headers['x-framework-token'] === 'SECRET-service') {
      if (url.pathname.endsWith('/social/friendship')) return send({user_list:[{user_id:123,status:7},{user_id:456,status:9}]});
      if (url.pathname.endsWith('/activity/student-state')) return send({certified:true,game_certified:false});
      if (url.pathname.endsWith('/activity/perks')) return send({cards:[{name:'学生礼包',count:2,state:1}]});
    }
    if (url.pathname.endsWith('/merchant/info')) return send({ random_goods: [{ id: 1, goods_name: '国王球', item_id: 12, item_num: 1 }] });
    if (url.pathname.endsWith('/egg-exchanges/p1/review-status')) return send({ review_reason: '已核实' });
    if (url.pathname.endsWith('/egg-exchange-events') && url.searchParams.get('after_event_id') === '10')
      return send({ items: [{ event_id: '11', post: { have_text: '火花', want_text: '水蓝蓝' } }], next_event_id: '11' });
    if (url.pathname.endsWith('/egg-exchanges') && req.method === 'POST') {
      if (body.have_text === 'reject') return send({}, 1);
      const post = { post_id: `p${posts.length + 1}`, ...body, user };
      posts.push(post);
      return send(post);
    }
    if (url.pathname.endsWith('/egg-exchanges') || url.pathname.endsWith('/egg-exchanges/my'))
      return send({ items: posts.filter(item => item.user === user), page_no: invalidPage ? 'invalid' : 1, total_pages: 1 });
    if (url.pathname.endsWith('/egg-exchange-subscriptions') && req.method === 'GET') return send({ subscriptions });
    if (url.pathname.endsWith('/egg-exchange-subscriptions') && req.method === 'POST') {
      const subscription = { subscription_id: `s${subscriptions.length + 1}`, filters: body.filters };
      subscriptions.push(subscription);
      return send({ subscription });
    }
    if (url.pathname.includes('/egg-exchange-subscriptions/') && req.method === 'DELETE') {
      const id = url.pathname.split('/').at(-1);
      if (id === 's2') return send({}, 1);
      subscriptions = subscriptions.filter(item => item.subscription_id !== id);
      return send({});
    }
    return send({}, 1);
  });
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  const app = createTestApp({
    config: {
      master_id: ['local-admin','asset-admin'],
      'alemonjs-roco': {
        expose: { allowed_callers: ['caller'] },
        wegame: {
          base_url: `http://127.0.0.1:${server.address().port}`,
          api_key: 'TEST_KEY',
          login_poll_interval_ms: 5,
          login_timeout_ms: 5000,
          request_timeout_ms: 5000
        }
      }
    }
  });
  const client = Expose.create();
  const event = (user, group, bot = 'bot-a') =>
    group
      ? app.events.groupMessage({ platform: 'qq-bot', userId: user, groupId: group, botId: bot })
      : app.events.privateMessage({ platform: 'qq-bot', userId: user, botId: bot });
  const call = async (action, input = {}, { user = 'alice', group, bot, timeoutMs, signal } = {}) => {
    const options = { ...(timeoutMs ? { timeoutMs } : {}), ...(signal ? { signal } : {}) };
    const result = await app.invoke(event(user, group, bot), () => client.call('roco', 'alemonjs-roco', action, input, options), 'caller');
    assert.equal(result.actions.length, 0);
    assert.equal(JSON.stringify(result.value).includes('SECRET-'), false, 'credential must never escape');
    return result.value;
  };
  const success = result => {
    assert.equal(result.ok, true, JSON.stringify(result));
    return result.data;
  };
  try {
    await app.run(async () => {
    await app.mount({ expose: rocoExpose, responseRouter: router }, {}, 'alemonjs-roco');
    await t.test('主人诊断只公开配置存在性与拒绝状态，不泄露凭据和响应正文', async () => {
      const denied = await call('get_glass_ranking', {}, {user:'denied'});
      assert.equal(denied.ok,false);
      assert.match(JSON.stringify(denied),/401/);
      assert.equal((await call('get_runtime_status')).ok,false);
      const report = success(await call('get_runtime_status', {}, {user:'local-admin'})).text;
      assert.match(report,/HTTP 401/);
      assert.match(report,/API Key 已设置/);
      assert.doesNotMatch(report,/TEST_KEY|127.0.0.1|SECRET-/);
    });
    await t.test('商店、排行、好友和学生查询隔离账号及返回范围', async () => {
      const opts = { user: 'service' };
      assert.equal((await call('get_friendship', { args: '123' }, opts)).ok, false);
      bindings.set('service', [{ id: 's', frameworkToken: 'SECRET-service', isValid: true, isPrimary: true }]);
      assert.match(success(await call('get_ingame_shop', {}, opts)).text, /魔法石.*50/);
      assert.equal((await call('get_ingame_shop', { args: '3010' }, opts)).ok, false);
      assert.match(success(await call('get_shining_ranking', { args: 'UID777' }, opts)).text, /洛洛[\s\S]*32 只/);
      assert.match(success(await call('get_glass_ranking', {}, opts)).text, /20 只/);
      assert.equal((await call('get_glass_ranking', { args: '第6页' }, opts)).ok, false);
      const friends = success(await call('get_friendship', { args: '123' }, opts)).text;
      assert.match(friends, /123.*状态码 7/);
      assert.doesNotMatch(friends, /456/);
      assert.match(success(await call('get_student_perks', { args: '101 0' }, opts)).text, /已认证.*未认证[\s\S]*学生礼包/);
    });
    await t.test('本人凭据同步、面板授权与无敏感信息回显',async()=>{
 const opts={user:'panel'};
 bindings.set('panel',[{id:'p',roleId:'777',frameworkToken:'SECRET-panel',isValid:true,isPrimary:true}]);
 assert.match(success(await call('get_credential_status',{},opts)).text,/未缓存/);
 assert.match(success(await call('refresh_credential',{},opts)).text,/已同步/);
 assert.match(success(await call('get_credential_status',{},opts)).text,/一致/);
 assert.match(success(await call('get_pet_panel',{args:'GID789 UID777'},opts)).text,/火花/);
 assert.equal((await call('get_pet_panel',{args:'UID778'},opts)).ok,false);
 bindings.get('panel')[0].isValid=false;
 assert.equal((await call('get_pet_panel',{args:'UID777'},opts)).ok,false);
 });
 await t.test('不同用户不得取消同群他人的订阅，私聊与群聊隔离',async()=>{
 const opts={user:'anna',group:'room'};
 const target='菜园 123';
 success(await call('subscribe_reminder',{target},opts));
 assert.match(success(await call('list_reminders',{},opts)).text,/菜园/);
 assert.match(success(await call('list_reminders',{}, {user:'anna'})).text,/暂无/);
 assert.equal((await call('unsubscribe_reminder',{target},{...opts,user:'bob'})).ok,false);
 success(await call('unsubscribe_reminder',{target},opts));
 assert.match(success(await call('list_reminders',{},opts)).text,/暂无/);
 });
 await t.test('商人并发轮次记价和重点筛选',async()=>{
 const entry={goods_id:1,goods_name:'国王球',price:300,buy_limit_num:2,round:1};
 await Promise.all([recordRealtimePrices([entry]),recordRealtimePrices([{...entry,price:200,round:2}]),recordRealtimePrices([{...entry,goods_id:2,goods_name:'测试商品'}])]);
 const result=success(await call('get_merchant_history')).text;
 assert.match(result,/第1轮/);assert.match(result,/第2轮/);assert.doesNotMatch(result,/测试商品/);
 assert.match(success(await call('get_merchant_history',{args:'测试商品'})).text,/测试商品/);
 });
    await t.test('商人按北京时间跨日归档、保留 30 天并支持翻页', async () => {
      const history = async (args, now) => (await app.invoke(event('alice'), () => merchantHistory(args, now), 'caller')).value;
      const before = new Date('2030-01-01T15:59:59Z');
      const after = new Date('2030-01-01T16:00:00Z');
      const entry = { goods_id: 320, goods_name: '国王球', price: 75, round: 1 };
      await recordRealtimePrices([entry], before);
      assert.match(await history('昨天 全部', after), /2030-01-01.*价格 75/);
      await recordRealtimePrices(Array.from({ length: 21 }, (_, i) => ({ ...entry, goods_id: 320 + i, price: 120 + i })), after);
      assert.match(await history('2030-01-01 国王球', after), /价格 75/);
      assert.doesNotMatch(await history('今天 全部', after), /价格 75/);
      assert.match(await history('今天 全部 第2页', after), /价格 140/);
      const page = (await app.invoke(event('alice'), () => merchantHistoryPage('今天 全部', after), 'caller')).value;
      assert.deepEqual(page.buttons[0], ['下一页', '/洛克商人历史 2030-01-02 全部 第2页']);
      assert.match(await history('全部 第2页', new Date('2030-01-30')), /价格 75/);
      assert.doesNotMatch(await history('全部 第2页', new Date('2030-01-31')), /价格 75/);
      assert.equal(await lookupLoggedPrice(320), null);
    });
    await t.test('binding IDs survive reorder, retries after committed deletion cannot delete another account', async () => {
      bindings.set('alice', [
        { id: 'a', frameworkToken: 'SECRET-a', nickname: 'A' },
        { id: 'b', frameworkToken: 'SECRET-b', nickname: 'B' }
      ]);
      const list = success(await call('get_bindings')).data.bindings;
      assert.deepEqual(
        list.map(item => item.id),
        ['a', 'b']
      );
      bindings.set('alice', bindings.get('alice').reverse());
      success(await call('switch_binding', { bindingId: 'a' }));
      assert.equal(bindings.get('alice').find(item => item.id === 'a').isPrimary, true);
      assert.equal((await call('switch_binding', { bindingId: 'foreign' })).error.code, 'FORBIDDEN');
      deleteLost.add('a');
      assert.equal((await call('delete_binding', { bindingId: 'a' })).ok, false);
      const retry = success(await call('delete_binding', { bindingId: 'a' })).data;
      assert.equal(retry.outcome, 'absent');
      assert.deepEqual(
        bindings.get('alice').map(item => item.id),
        ['b']
      );
      assert.equal(requests.filter(item => item.method === 'DELETE' && item.path.endsWith('/a')).length, 1);
      assert.equal((await call('delete_binding', { index: 1 })).error.code, 'INVALID_INPUT');
      assert.equal(success(await call('delete_binding', { bindingId: 'foreign' })).data.outcome, 'absent');
    });
    await t.test('successful mutation and failed cache sync reports partial without repeating delete', async () => {
      bindings.set('sync-user', [{ id: 'sync-a', frameworkToken: 'SECRET-sync' }]);
      failSyncAfterWrite = true;
      const result = success(await call('delete_binding', { bindingId: 'sync-a' }, { user: 'sync-user' }));
      assert.equal(result.status, 'partial');
      assert.equal(result.data.outcome, 'deleted');
      assert.equal(result.data.synced, false);
      assert.equal(success(await call('delete_binding', { bindingId: 'sync-a' }, { user: 'sync-user' })).data.outcome, 'absent');
      assert.equal(requests.filter(item => item.method === 'DELETE' && item.path.endsWith('/sync-a')).length, 1);
    });
    await t.test('QR creation timeout and concurrent retry recover the same owned session', async () => {
      const hold = gate();
      qrGates.set('login-user', hold);
      const timed = await call('start_login', { platform: 'qq' }, { user: 'login-user', timeoutMs: 30 });
      assert.equal(timed.error.code, 'TIMEOUT');
      const pending = success(await call('get_login_session', {}, { user: 'login-user' })).data;
      assert.equal(pending.state, 'starting');
      const retried = success(await call('start_login', { platform: 'qq' }, { user: 'login-user' })).data;
      assert.equal(retried.sessionId, pending.sessionId);
      assert.equal((await call('wait_login', { sessionId: pending.sessionId }, { user: 'other-user' })).error.code, 'FORBIDDEN');
      hold.release();
      const ready = await until(async () => {
        const result = success(await call('get_login_session', {}, { user: 'login-user' })).data;
        return result.state === 'ready' && result;
      });
      assert.ok(ready.qrImage.startsWith('data:image/'));
      assert.equal(ready.sessionId, pending.sessionId);
      assert.equal(requests.filter(item => item.user === 'login-user' && item.path.endsWith('/qr')).length, 1);
    });
    await t.test('waiting timeout continues one poller and retains successful login outcome', async () => {
      const user = 'login-user';
      const session = success(await call('get_login_session', {}, { user })).data;
      const hold = gate();
      statusGates.set(user, hold);
      loginStatus.set(user, 'done');
      assert.equal((await call('wait_login', { sessionId: session.sessionId }, { user, timeoutMs: 30 })).error.code, 'TIMEOUT');
      const duplicate = call('wait_login', { sessionId: session.sessionId }, { user });
      hold.release();
      assert.equal(success(await duplicate).data.state, 'completed');
      assert.equal(success(await call('wait_login', { sessionId: session.sessionId }, { user })).data.state, 'completed');
      assert.equal(success(await call('get_login_session', {}, { user })).data.state, 'completed');
      assert.equal(requests.filter(item => item.user === user && item.path.endsWith('/token')).length, 1);
      const store = JSON.parse(await readFile('data/files/alemonjs-roco/runtime-store/wegame-users.json', 'utf8'));
      assert.equal(store.users['qq-bot:bot-a:login-user'].lastCredential.role.id, '123');
      assert.equal(success(await call('get_bindings', {}, { user })).data.bindings[0].id, `login-${user}`);
    });
    await t.test('cancel stops polling, rejects foreign users and allows a fresh session', async () => {
      const user = 'cancel-user';
      const ready = success(await call('start_login', { platform: 'wechat' }, { user })).data;
      const hold = gate();
      statusGates.set(user, hold);
      loginStatus.set(user, 'done');
      const waiting = call('wait_login', { sessionId: ready.sessionId }, { user });
      await until(() => requests.some(item => item.user === user && item.path.endsWith('/status')));
      assert.equal((await call('cancel_login', { sessionId: ready.sessionId }, { user: 'other-user' })).error.code, 'FORBIDDEN');
      assert.equal(success(await call('cancel_login', { sessionId: ready.sessionId }, { user })).data.state, 'cancelled');
      assert.equal(success(await waiting).data.state, 'cancelled');
      hold.release();
      assert.equal(requests.filter(item => item.user === user && item.path.endsWith('/token')).length, 0);
      const fresh = success(await call('start_login', { platform: 'wechat' }, { user })).data;
      assert.notEqual(fresh.sessionId, ready.sessionId);
      await call('cancel_login', { sessionId: fresh.sessionId }, { user });
    });
    await t.test('failed QR creation and expired sessions are recoverable without leaking tokens', async () => {
      const user = 'failure-user';
      qrFailures.add(user);
      assert.equal(success(await call('start_login', { platform: 'qq' }, { user })).data.state, 'failed');
      assert.equal(success(await call('get_login_session', {}, { user })).data.state, 'failed');
      qrFailures.delete(user);
      const ready = success(await call('start_login', { platform: 'qq' }, { user })).data;
      assert.equal(ready.state, 'ready');
      assert.equal((await call('start_login', { platform: 'wechat' }, { user })).error.code, 'INVALID_INPUT');
      const realNow = Date.now;
      const clock = t.mock.method(Date, 'now', () => ready.expiresAt + 1);
      try {
        assert.equal(success(await call('get_login_session', {}, { user })).data.state, 'expired');
      } finally {
        clock.mock.restore();
      }
      assert.equal(Date.now, realNow);
      assert.equal(success(await call('start_login', { platform: 'wechat' }, { user })).data.state, 'ready');
    });
    await t.test('cancelling an in-flight QR request cannot resurrect the session', async () => {
      const user = 'cancel-start';
      const hold = gate();
      qrGates.set(user, hold);
      const starting = call('start_login', { platform: 'qq' }, { user });
      await until(() => requests.some(item => item.user === user && item.path.endsWith('/qr')));
      const snapshot = success(await call('get_login_session', {}, { user })).data;
      assert.equal(snapshot.state, 'starting');
      assert.equal(success(await call('cancel_login', { sessionId: snapshot.sessionId }, { user })).data.state, 'cancelled');
      hold.release();
      assert.equal(success(await starting).data.state, 'cancelled');
      assert.equal(success(await call('get_login_session', {}, { user })).data.qrImage, '');
      qrGates.delete(user);
      const fresh = success(await call('start_login', { platform: 'qq' }, { user })).data;
      assert.notEqual(fresh.sessionId, snapshot.sessionId);
    });
    await t.test('real post and subscription writes expose success, backend rejection and partial deletion', async () => {
      const posted = success(await call('post_egg_exchange', { have: '火花', want: '水蓝蓝' })).data;
      assert.equal(posted.postId, 'p1');
      const list = success(await call('get_my_egg_exchanges')).data.items;
      assert.equal(list[0].have, '火花');
      assert.equal((await call('post_egg_exchange', { have: 'reject', want: '水蓝蓝' })).ok, false);
      const subscribed = success(await call('subscribe_egg_exchange', { want_text: '火花' })).data;
      assert.equal(subscribed.subscriptionId, 's3');
      assert.equal(success(await call('get_egg_subscriptions')).data.subscriptions.find(item => item.id === 's3').filters.want_text, '火花');
      assert.match(success(await call('get_egg_review', { id: 'p1' })).text, /已核实/);
      assert.equal((await call('get_egg_review', { id: 'p1' }, { user: 'other' })).ok, false);
      assert.match(success(await call('get_egg_events', { id: 's3', after: '10' })).text, /火花.*水蓝蓝[\s\S]*换蛋事件 s3 11/);
      assert.equal((await call('get_egg_events', { id: 'missing' })).ok, false);
      const partial = success(await call('unsubscribe_egg_exchange'));
      assert.equal(partial.status, 'partial');
      assert.deepEqual(partial.removed, ['s1', 's3']);
      assert.deepEqual(partial.failed, ['s2']);
      assert.equal(success(await call('unsubscribe_egg_exchange')).status, 'rejected');
      assert.equal(requests.find(item => item.path.endsWith('/egg-exchanges') && item.method === 'POST').user, 'alice');
    });
    await t.test('typed output rejects malformed backend pagination', async () => {
      invalidPage = true;
      try {
        assert.equal((await call('get_egg_exchanges')).error.code, 'INVALID_OUTPUT');
      } finally {
        invalidPage = false;
      }
      assert.equal(success(await call('get_egg_exchanges')).data.page, 1);
    });
    await t.test('already-aborted write calls cannot reach the backend', async () => {
      const controller = new AbortController();
      controller.abort();
      const before = requests.length;
      const result = await call('post_egg_exchange', { have: 'a', want: 'b' }, { signal: controller.signal });
      assert.equal(result.error.code, 'ABORTED');
      assert.equal(result.error.outcome, 'not_started');
      assert.equal(requests.length, before);
    });
    await t.test('merchant invalid selection is rejected without write; mixed selection reports partial', async () => {
      const rejected = await call('subscribe_merchant', { items: ['999'] }, { group: 'g1' });
      assert.equal(rejected.ok, false);
      assert.equal(rejected.error.code, 'INVALID_INPUT');
      await assert.rejects(readFile('data/files/alemonjs-roco/runtime-store/rocom-merchant-subscriptions.json', 'utf8'), { code: 'ENOENT' });
      const mixed = success(await call('subscribe_merchant', { items: ['1', '999'] }, { group: 'g1' }));
      assert.equal(mixed.status, 'partial');
      assert.deepEqual(mixed.items, ['国王球']);
      assert.deepEqual(mixed.unknownIndexes, ['999']);
      const stored = JSON.parse(await readFile('data/files/alemonjs-roco/runtime-store/rocom-merchant-subscriptions.json', 'utf8'));
      assert.deepEqual(stored['bot-a:g1'].items, ['国王球']);
      success(await call('subscribe_merchant', { items: ['1'] }, { group: 'g2' }));
      assert.equal((await call('unsubscribe_merchant',{}, {group:'g1',user:'someone-else'})).ok,false);
      assert.equal((await call('subscribe_merchant',{items:['1']}, {group:'g1',user:'someone-else'})).ok,false);
      success(await call('unsubscribe_merchant', {}, { group: 'g1' }));
      const remaining = JSON.parse(await readFile('data/files/alemonjs-roco/runtime-store/rocom-merchant-subscriptions.json', 'utf8'));
      assert.equal(remaining['bot-a:g1'], undefined);
      assert.ok(remaining['bot-a:g2']);
    });
    await t.test('家园蛋旧轮询不能覆盖重新订阅后的进度', async () => {
      const eggs = await import('../lib/model/rocomEggSubscription.js');
      const opts = { group: 'renew' };
      success(await call('subscribe_home', { uid: '123' }, opts));
      const read = async () => (await eggs.getEggSubscriptionsByTarget('bot-a', 'renew', eggs.TARGET_GROUP))[0];
      const old = await read();
      success(await call('unsubscribe_home', {}, opts));
      success(await call('subscribe_home', { uid: '123' }, opts));
      const current = await read();
      assert.notEqual(current.revision, old.revision);
      await eggs.batchUpdateEggSubscriptions([{ key: old.key, revision: old.revision, last_pushed_egg_count: 8 }]);
      assert.equal((await read()).last_pushed_egg_count, 0);
      await eggs.batchUpdateEggSubscriptions([{ key: current.key, revision: current.revision, last_pushed_egg_count: 2 }]);
      assert.equal((await read()).last_pushed_egg_count, 2);
    });
    await t.test('home subscription persistence is isolated by group, bot and private user', async () => {
      for (const options of [{ group: 'g1' }, { group: 'g2' }, { group: 'g1', bot: 'bot-b' }, { user: 'alice' }, { user: 'bob' }]) {
        success(await call('subscribe_home', { uid: '123' }, options));
      }
      assert.equal((await call('unsubscribe_home',{uid:'123'},{group:'g1',user:'another'})).ok,false);
      assert.equal((await call('subscribe_home',{uid:'123'},{group:'g1',user:'another'})).ok,false);
      assert.equal(success(await call('get_home_subscriptions',{}, {group:'g1'})).data.subscriptions.length,1);
      success(await call('unsubscribe_home', {}, { group: 'g1' }));
      assert.equal(success(await call('get_home_subscriptions', {}, { group: 'g1' })).data.subscriptions.length, 0);
      for (const options of [{ group: 'g2' }, { group: 'g1', bot: 'bot-b' }, { user: 'alice' }, { user: 'bob' }]) {
        assert.equal(success(await call('get_home_subscriptions', {}, options)).data.subscriptions.length, 1);
      }
      assert.equal((await call('get_home_subscriptions', { userId: 'bob' })).error.code, 'INVALID_INPUT');
    });
    await t.test('聊天路由的查询卡片单气泡发送并附快捷按钮', async t => {
      let html = '';
      t.mock.method(BrowserManager.prototype, 'render', async value => {html = value;return Buffer.from('mock-card');});
      app.actions.on('media.resource.capabilities', () => [{code:4000,message:'unsupported'}]);
      for (const [text,title,cmd,userId='fixture-'+encodeURIComponent(text)] of [
        ['/洛克账号诊断','账号诊断','账号帮助'],
        ['/洛克商人历史','商人历史','商人商品'],
        ['/洛克商人订阅详情','商人订阅','商人历史'],
        ['/洛克商人商品','商人商品','商人历史'],
        ['/洛克我的家园订阅','家园订阅','提醒列表'],
        ['/洛克提醒列表','提醒列表','订阅帮助'],
        ['/洛克我的换蛋订阅','换蛋订阅','换蛋广场'],
        ['/洛克我的换蛋帖','我的换蛋帖','换蛋广场'],
        ['/洛克换蛋广场 1','换蛋广场','我的换蛋帖','alice'],
        ['/洛克运行诊断','运行诊断','管理帮助','local-admin'],
        ['/洛克素材','素材管理','检查素材','asset-admin'],
        ['/洛克uid 437023912','玩家名片','家园 437023912'],
        ['/洛克家园状态 123456','家园状态','家园 123456']
      ]) {
        html = '';
        const result = await app.dispatch(app.events.groupMessage({text,userId,platform:'qq-bot',groupId:'g2',botId:'bot-a',messageId:text}));
        assert.equal(result.messages.length,1,text);
        const m = result.messages[0];
        if (['账号诊断','商人订阅','家园订阅','提醒列表','换蛋订阅','我的换蛋帖','运行诊断'].includes(title)) assert.ok(!html && m.text.trim(),text);
        else assert.ok(html.includes(title),text+' '+m.text.slice(0,80));
        if(title==='玩家名片') assert.ok(!html.includes('437023912') && m.text.includes('UID 437023912'));
        assert.ok(m.commands.includes('/洛克'+cmd),text+' '+m.commands.join(','));
      }
      bindings.set('many-accounts', Array.from({ length: 8 }, (_, i) => ({ id: 'binding-' + i, nickname: '玩家' + i, isValid: true })));
      const list = async text => {
        const result = await app.dispatch(app.events.privateMessage({ text, userId: 'many-accounts', platform: 'qq-bot', botId: 'bot-a', messageId: text }));
        assert.equal(result.messages.length, 1);
        return result.messages[0].commands.map(cmd => cmd.trim());
      };
      const first = await list('/wg账号列表');
      assert.ok(first.includes('/wg删除账号') && first.includes('/wg账号列表 第2组'), first.join(','));
      await app.clock.advance(1100);
      const second = await list('/wg账号列表 第2组');
      assert.ok(second.includes('/wg切换账号 8') && second.includes('/wg账号列表 第1组'), second.join(','));
      assert.ok(!second.includes('/wg切换账号 1'));
      qrFailures.add('private-qr');
      await app.dispatch(app.events.privateMessage({text:'/wgqq登录',messageId:'private-login',userId:'private-qr',platform:'qq-bot',botId:'bot-a'}));
      assert.ok(requests.some(item=>item.path.endsWith('/qr')&&item.user==='private-qr'));
      await app.dispatch(app.events.groupMessage({text:'/wgqq登录',messageId:'group-login',userId:'room-qr',groupId:'room',platform:'qq-bot',botId:'bot-a'}));
      assert.ok(!requests.some(item=>item.path.endsWith('/qr')&&item.user==='room-qr'));
      bindings.set('confirm-user',[{id:'confirm-1',frameworkToken:'SECRET-test',isPrimary:true}]);
      const remove=async(text,messageId)=>app.dispatch(app.events.privateMessage({text,messageId,userId:'confirm-user',platform:'qq-bot',botId:'bot-a'}));
      const preview=await remove('/wg删除账号 1','remove-preview');
      assert.equal(bindings.get('confirm-user').length,1);
      const confirm=preview.messages[0]?.commands.find(cmd=>cmd.startsWith('/wg删除账号 1 确认'));
      assert.ok(confirm,preview.messages[0]?.text);
      await app.clock.advance(1100);
      const done=await remove(confirm,'remove-confirm');
      assert.equal(bindings.get('confirm-user').length,0,done.messages[0]?.text);
      const start=requests.length;
      const bulk=await app.dispatch(app.events.groupMessage({text:'/洛克取消换蛋订阅',userId:'bulk',groupId:'g1',messageId:'bulk'}));
      assert.match(bulk.messages[0].text,/60 秒/);
      assert.ok(bulk.messages[0].commands.some(cmd=>cmd.includes('确认')));
      await app.dispatch(app.events.groupMessage({text:'/洛克取消换蛋订阅 不存在',userId:'invalid-target',messageId:'cancel-missing'}));
      assert.equal(requests.slice(start).filter(x=>x.method==='DELETE').length,0);
      await app.dispatch(app.events.groupMessage({text:'/洛克取消换蛋订阅 s2',userId:'existing-target',messageId:'cancel-specific'}));
      assert.deepEqual(requests.slice(start).filter(x=>x.method==='DELETE').map(x=>x.path.split('/').at(-1)),['s2']);
    });
    });
  } finally {
    for (const item of [...qrGates.values(), ...statusGates.values()]) item.release();
    await app.dispose();
    server.closeAllConnections();
    await new Promise(resolve => server.close(resolve));
    process.chdir(originalCwd);
    await rm(directory, { recursive: true, force: true });
    if (oldDriver === undefined) delete process.env.ALEMONJS_RUNTIME_STORE_DRIVER;
    else process.env.ALEMONJS_RUNTIME_STORE_DRIVER = oldDriver;
    globalThis.logger = oldLogger;
  }
});
