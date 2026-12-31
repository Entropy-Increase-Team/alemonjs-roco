import { createFileStore } from '@alemonjs/db';
import { catalog } from '../lib/data/index.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, readFile, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createHash } from 'node:crypto';
import { BrowserManager } from 'jsxp';
import router from '../lib/router.js';
import { guide } from '../lib/model/guide.js';
import { manage, withArtwork } from '../lib/model/materials.js';
import { createTestApp } from 'alemonjs/testing';
test('分类导航、精灵别名和主人限制', async t => {
  const a = createTestApp({ config: { processor: { repeated_user_time: 0 } } });
  a.actions.on('media.resource.capabilities', () => [{ code: 4000, message: 'unsupported' }]);
  let html = '';
  t.mock.method(BrowserManager.prototype, 'render', async content => {
    html = content;
    return Buffer.from('test-image');
  });
  try {
    await a.mount({ responseRouter: router });
    let serial = 0;
    const send = async text => {
      const r = await a.dispatch(a.events.groupMessage({ text, userId: text, messageId: String(++serial) }));
      assert.deepEqual(r.errors, []);
      assert.equal(r.messages.length, 1, text);
      return r.messages[0];
    };
    for (const cmd of ['/洛克素材', '/洛克更新素材', '/洛克强制更新']) assert.match((await send(cmd)).text, /主人/);
    for(const cmd of ['/wgqq登录','/wgwx登录'])assert.match((await send(cmd)).text,/私聊/);
    const first=await send('/洛克宠物 属性');
    const more=first.commands.find(x=>x.endsWith('第2组'));
    assert.ok(more);
    assert.ok((await send(more)).commands.includes('/洛克宠物 幻'));
    for (const prefix of ['#', '＃', '!', '！', '／', '+', '*', '¥', '￥', '']) {
      for (const key of ['洛克帮助', '帮助']) {
        const text = prefix + key;
        const result = await a.dispatch(a.events.groupMessage({ text, userId: text, messageId: String(++serial) }));
        assert.deepEqual(result.errors, []);
        assert.deepEqual(result.messages, [], text);
      }
    }
    const home = await send('/洛克帮助');
    assert.deepEqual(home.commands.slice(0, 6), ['/洛克档案', '/洛克家园', '/洛克日历', '/洛克战绩', '/洛克精灵列表', '/洛克今日远行商人']);
    assert.equal(home.commands.length, 13);
    for (const command of home.commands) assert.ok(html.includes(command), command);
    for (const cmd of home.commands.slice(6)) assert.ok((await send(cmd)).commands.includes('/洛克帮助'), cmd);
    for (const [cmd, action] of [
      ['/洛克账号帮助', '/wgqq登录'],
      ['/洛克精灵帮助', '/洛克查蛋'],
      ['/洛克图鉴帮助', '/洛克图鉴'],
      ['/洛克管理帮助', '/洛克素材'],
      ['/洛克订阅帮助', '/洛克提醒列表']
    ]) {
      const res = await send(cmd);
      assert.ok(
        res.commands.some(x => x.trim() === action),
        cmd
      );
    }
    for (const [cmd, title] of [
      ['/洛克图鉴 火', '图鉴候选'],
      ['/洛克技能 火', '技能候选'],
      ['/洛克图鉴 不存在的精灵名字', '暂无结果']
    ]) {
      html = '';
      const res = await send(cmd);
      assert.ok(res.commands.length > 0, cmd);
      if (title === '暂无结果') assert.ok(!html && res.text.includes('未找到')); else assert.ok(html.includes(title), cmd);
    }
    for (const cmd of ['/火花技能', '/洛克图鉴 迪莫', '/迪莫图鉴']) {
      assert.ok(
        (await send(cmd)).commands.some(c => c.startsWith('/洛克查蛋 ')),
        cmd
      );
      assert.ok(html.includes(cmd.includes('火花') ? '火花' : '迪莫'));
    }
    await send('/洛克技能 猛烈撞击');
    assert.match(html, /拥有该技能的精灵/);
    assert.ok(html.includes('火花') && html.includes('迪莫'));
    await send('/洛克宠物 火');
    assert.ok(html.includes('火花') && !html.includes('水蓝蓝'));
    await send('/洛克宠物 全部');
    assert.equal((html.match(/class="tile"/g) ?? []).length, 20);
    assert.ok(html.includes(String(catalog.length)));
    const text = await a.run(async () => (await guide('完整')).text);
    assert.match(text, /洛克配种/);
  } finally {
    await a.dispose();
  }
});
test('独立素材目录、损坏回退、修复、更新失败保留原包、卸载', async () => {
  const cwd = process.cwd(),
    dir = await mkdtemp(join(tmpdir(), 'roco-pack-'));
  const bytes = await readFile(new URL('../src/assets/img/images/1.png', import.meta.url));
  try {
    process.chdir(dir);
    const app = createTestApp();
    try {
      await app.run(async () => {
        await mkdir('pets');
        await writeFile('pets/1.png', bytes);
        await writeFile('pets/manifest.json', JSON.stringify({ version: '1', files: { '1.png': createHash('sha256').update(bytes).digest('hex') } }));
        const avatar = async () => (await withArtwork([{ id: 1, avatar: 'default' }]))[0].avatar;
        assert.match(await manage('安装', '精灵', dir), /完成/);
        assert.match(await avatar(), /^data:image/);
        await writeFile('data/files/alemonjs-roco/materials/精灵/1.png', 'bad');
        assert.equal(await avatar(), 'default');
        assert.match(await manage('检查', '精灵'), /异常/);
        const files = createFileStore('alemonjs-roco');
        await files.writeFile('imports/pets/1.png', bytes);
        await files.writeFile('imports/pets/manifest.json', await readFile('pets/manifest.json'));
        await assert.rejects(manage('更新', '精灵', 'store:../outside'));
        await manage('修复', '精灵', 'store:imports');
        assert.match(await manage('检查', '精灵'), /通过/);
        await writeFile('pets/manifest.json', JSON.stringify({ version: '2', files: { '1.png': '0'.repeat(64) } }));
        await assert.rejects(manage('更新', '精灵', dir), /校验失败/);
        assert.match(await avatar(), /^data:image/);
        await manage('卸载', '精灵');
        assert.equal(await avatar(), 'default');
        await mkdir('data/alemonjs-roco/materials/高清', { recursive: true });
        await writeFile('data/alemonjs-roco/materials/高清/1.png', bytes);
        await writeFile('data/alemonjs-roco/materials/高清/manifest.json', JSON.stringify({ version: 'old', files: { '1.png': createHash('sha256').update(bytes).digest('hex') } }));
        const hd = async () => (await withArtwork([{ id: 1, avatar: 'default' }], true))[0].avatar;
        assert.match(await hd(), /^data:image/);
        await manage('卸载', '高清');
        assert.equal(await hd(), 'default');
        assert.deepEqual(await readFile('data/alemonjs-roco/materials/高清/1.png'), bytes);
      });
    } finally {
      await app.dispose();
    }
  } finally {
    process.chdir(cwd);
    await rm(dir, { recursive: true, force: true });
  }
});

test('快速查询取消等待提示，慢查询满两秒只提示一次', async t => {
  const { waiting } = await import('../lib/model/reply.js');
  t.mock.timers.enable({ apis: ['setTimeout'] });
  let sent = 0;
  const message = {
    send: async () => {
      sent++;
      return true;
    }
  };
  const done = waiting(message, '等待');
  done();
  t.mock.timers.tick(3000);
  const stop = waiting(message, '等待');
  t.mock.timers.tick(1999);
  await Promise.resolve();
  assert.equal(sent, 0);
  t.mock.timers.tick(5000);
  await Promise.resolve();
  stop();
  assert.equal(sent, 1);
});

test('二维码、账号、换蛋与推送卡片保留标题，超长或渲染失败时保留文本与按钮', async t => {
  const { sendLogin } = await import('../lib/response/wegameResponseShared.js');
  const { sheet, pushCard } = await import('../lib/model/bubbles.js');
  const { default: QRCode } = await import('qrcode');
  let html = '',
    fail = false;
  t.mock.method(BrowserManager.prototype, 'render', async content => {
    html = content;
    if (fail) throw Error('render');
    return Buffer.from('test-image');
  });
  const calls = [];
  const message = {
    send: async ({ format }) => {
      calls.push(format.value);
      return true;
    }
  };
  for (const method of ['QQ', '微信']) {
    await sendLogin(message, method, await QRCode.toDataURL('preview'));
    assert.ok(html.includes(method + '登录') && html.includes('扫码登录'));
    assert.ok(JSON.stringify(calls.at(-1)).includes('账号帮助'));
  }
  for (const title of ['账号诊断', '失效账号预览', '换蛋审核', '换蛋事件']) {
    html='';
    await sheet(message, title, '测试记录', [['帮助', '/洛克帮助']]);
    if (title.includes('账号')) assert.ok(!html && JSON.stringify(calls.at(-1)).includes('测试记录')); else assert.ok(html.includes(title) && html.includes('测试记录'));
  }
  for (const title of ['公告更新', '收蛋提醒', '菜园提醒', '灵感提醒']) {
    await pushCard(title, '提示内容');
    assert.ok(html.includes(title) && html.includes('提示内容'));
  }
  for (const text of ['记录'.repeat(1900), '降级消息']) {
    fail = text === '降级消息';
    await sheet(message, '换蛋审核', text, [['我的帖子', '/洛克我的换蛋帖']]);
    const payload = JSON.stringify(calls.at(-1));
    assert.ok(payload.includes(text) && payload.includes('/洛克我的换蛋帖'));
  }
  assert.equal(calls.length, 8);
});

test('主动卡片仅在明确未送达且订阅仍有效时回退，保留按钮和提及', async t => {
  const { pushCard } = await import('../lib/model/bubbles.js');
  const { dispatchBubble } = await import('../lib/model/reply.js');
  t.mock.method(BrowserManager.prototype, 'render', async () => Buffer.from('mock-image'));
  const rejected = { code: 4000, media: { stage: 'upload' } };
  const unsupported = { code: 4000, media: { rejectedBeforeDelivery: true, reason: 'MESSAGE_COMBINATION_UNSUPPORTED' } };
  const deliver = await pushCard('收蛋提醒', '可收取 3 枚蛋', true);
  for (const [receipts, active, expected] of [
    [[unsupported, rejected, true], true, 3],
    [[rejected], false, 1],
    [[undefined], true, 1],
    [[[rejected, { code: 2000 }]], true, 1],
    [[{ ...unsupported, code: 2000 }], true, 1]
  ]) {
    const calls = [];
    await deliver(format => dispatchBubble(async payload => {
      calls.push(JSON.stringify(payload.value));
      return receipts.shift();
    }, format, [['收蛋状态', '/洛克家园状态 123']]), () => Promise.resolve(active));
    assert.equal(calls.length, expected);
    if (expected === 3) {
      assert.ok(!calls[1].includes('收蛋状态'));
      assert.match(calls[2], /可收取 3 枚蛋/);
      assert.match(calls[2], /洛克家园状态 123/);
      assert.match(calls[2], /mention/i);
    }
  }
});

test('二维码渲染失败保留扫码提示，明确拒收时只给重试入口，未知回执不补发', async t => {
  const { sendLogin } = await import('../lib/response/wegameResponseShared.js');
  const { default: QRCode } = await import('qrcode');
  const source = await QRCode.toDataURL('test');
  t.mock.method(BrowserManager.prototype, 'render', async () => { throw Error('render'); });
  for (const receipt of [true, undefined, { code: 4000, media: { stage: 'upload' } }]) {
    const calls = [];
    const result = await sendLogin({send: async ({format}) => {
      calls.push(JSON.stringify(format.value));
      return calls.length === 1 ? receipt : true;
    }}, 'QQ', source);
    assert.equal(result, receipt === true);
    assert.equal(calls.length, receipt?.media ? 2 : 1);
    assert.ok(calls[0].includes('请勿转发二维码') && calls[0].includes('/wg账号列表'));
    if (receipt?.media) assert.ok(calls[1].includes('重新登录') && !calls[1].includes('Buffer'));
  }
});

test('图文成功只附可复制内容，失败回退一次，重复按钮合并', async () => {
  const { reply } = await import('../lib/model/reply.js');
  const caption = '分享码 SAMPLE-123';
  for (const [image, rejected] of [[true,false],[false,false],[true,true]]) {
    const calls = [];
    const message = {send: async ({format}) => {
      calls.push(JSON.stringify(format.value));
      return rejected && calls.length === 1 ? {code:4000,media:{stage:'upload'}} : true;
    }};
    const ok = await reply(message, '火花与喵喵\n' + caption, async () => image && Buffer.from('image'), [['阵容','/洛克阵容'],['重复','/洛克阵容']], caption);
    assert.ok(ok);
    assert.equal(calls.length, rejected ? 2 : 1);
    assert.equal(calls.at(-1).split(caption).length,2);
    assert.equal(calls.at(-1).includes('火花与喵喵'), !image || rejected);
    assert.equal(calls.at(-1).split('/洛克阵容').length,2);
  }
});

test('公告提醒卡片移除网址及操作指令，正文保留唯一原文链接', async t => {
  const { pushCard } = await import('../lib/model/bubbles.js');
  let html = '';
  t.mock.method(BrowserManager.prototype, 'render', async value => {html = value; return Buffer.from('image');});
  const url = 'https://rocom.qq.com/web202507/sub/detail.html?newsid=23';
  const send = await pushCard('公告更新', '王国公告\n新活动\n'+url+'\n/洛克公告 ID23');
  assert.ok(html.includes('新活动') && !html.includes(url) && !html.includes('/洛克公告 ID23'));
  const payload = await send(async format => JSON.stringify(format.value));
  assert.ok(!payload.includes('新活动'));
  assert.equal(payload.split(url).length,2);
});

test('缺少凭证给出私聊登录入口，普通失败保留原操作', async () => {
  const { reply } = await import('../lib/model/reply.js');
  let body;
  const message = { send: async ({format}) => {body = JSON.stringify(format.value);return true;} };
  await reply(message, '查询失败：当前没有可用的 WeGame 凭证，请私聊机器人登录 WeGame');
  assert.ok(body.includes('/wgqq登录 ') && body.includes('/wgwx登录 '));
  await reply(message, '查询失败', undefined, [['重试','/洛克档案']]);
  assert.ok(!body.includes('/wgqq登录') && body.includes('/洛克档案'));
});
