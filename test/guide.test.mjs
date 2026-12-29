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
    const home = await send('+帮助');
    assert.deepEqual(home.commands.slice(0, 6), ['/洛克档案', '/洛克家园', '/洛克日历', '/洛克战绩', '/洛克精灵列表', '/洛克今日远行商人']);
    assert.equal(home.commands.length, 13);
    for (const command of home.commands) assert.ok(html.includes(command), command);
    for (const cmd of home.commands.slice(6)) assert.ok((await send(cmd)).commands.includes('/洛克帮助'), cmd);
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
