import { catalog } from '../lib/data/index.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, readFile, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createHash } from 'node:crypto';
import { Playwright } from 'jsxp';
import router from '../lib/router.js';
import { guide } from '../lib/model/guide.js';
import { manage, withArtwork } from '../lib/model/materials.js';
import { createTestApp } from 'alemonjs/testing';
test('分类导航、精灵别名和主人限制', async t => {
  const a = createTestApp();
  a.actions.on('media.resource.capabilities', () => [{ code: 4000, message: 'unsupported' }]);
  let html = '';
  t.mock.method(Playwright.prototype, 'render', async content => {
    html = content;
    return Buffer.from('test-image');
  });
  try {
    await a.mount({ responseRouter: router });
    const send = async text => {
      const r = await a.dispatch(a.events.groupMessage({ text, userId: text, messageId: text }));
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
    const home = await send('+帮助');
    assert.deepEqual(home.commands.slice(0, 6), ['/洛克档案', '/洛克家园', '/洛克日历', '/洛克战绩', '/洛克精灵列表', '/洛克今日远行商人']);
    assert.equal(home.commands.length, 13);
    for (const command of home.commands) assert.ok(html.includes(command), command);
    for (const cmd of home.commands.slice(6)) assert.ok((await send(cmd)).commands.includes('/洛克帮助'), cmd);
    for (const [cmd, action] of [
      ['+账号帮助', '/wgqq登录'],
      ['+精灵帮助', '/洛克查蛋'],
      ['+图鉴帮助', '/洛克图鉴'],
      ['+管理帮助', '/洛克素材'],
      ['+订阅帮助', '/洛克提醒列表']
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
      assert.ok(html.includes(title), cmd);
    }
    for (const cmd of ['/火花技能', '/洛克图鉴 迪莫', '＃迪莫图鉴']) {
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
    await mkdir('pets');
    await writeFile('pets/1.png', bytes);
    await writeFile('pets/manifest.json', JSON.stringify({ version: '1', files: { '1.png': createHash('sha256').update(bytes).digest('hex') } }));
    const avatar = async () => (await withArtwork([{ id: 1, avatar: 'default' }]))[0].avatar;
    assert.match(await manage('安装', '精灵', dir), /完成/);
    assert.match(await avatar(), /^data:image/);
    await writeFile('data/alemonjs-roco/materials/精灵/1.png', 'bad');
    assert.equal(await avatar(), 'default');
    assert.match(await manage('检查', '精灵'), /异常/);
    await manage('修复', '精灵', dir);
    assert.match(await manage('检查', '精灵'), /通过/);
    await writeFile('pets/manifest.json', JSON.stringify({ version: '2', files: { '1.png': '0'.repeat(64) } }));
    await assert.rejects(manage('更新', '精灵', dir), /校验失败/);
    assert.match(await avatar(), /^data:image/);
    await manage('卸载', '精灵');
    assert.equal(await avatar(), 'default');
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
  t.mock.method(Playwright.prototype, 'render', async content => {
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
    await sheet(message, title, '测试记录', [['帮助', '/洛克帮助']]);
    assert.ok(html.includes(title) && html.includes('测试记录'));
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
