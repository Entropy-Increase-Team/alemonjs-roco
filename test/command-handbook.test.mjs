import { createTestApp } from 'alemonjs/testing';
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { actions, topics, guide } from '../lib/model/guide.js';
import { buildWeGameCatalogText, buildWeGameHelpText } from '../lib/model/wegame.js';

test('指令手册覆盖所有聊天处理器和动态命令，地址与注册表一致', async () => {
  const source = await readFile(new URL('../src/router.ts', import.meta.url), 'utf8');
  const handbook = await readFile(new URL('../docs/commands.md', import.meta.url), 'utf8');
  const commands = new Set([...handbook.matchAll(/^\| `\/([^ `]+)[^`]*` +\| +(图片|图片＋文本|文本) +\| [^|]+ \| [^|]+ \|$/gm)].map(m => m[1]));
  const routes = new Map();
  for (const [, body, handler] of source.matchAll(/baseGroup\.use\(([\s\S]*?)\(\) => import\('@src\/response\/(\w+)'\)/g)) {
    const keys = routes.get(handler) ?? new Set();
    for (const [, key] of body.matchAll(/'((?:洛克|wg)[^']+)'/g)) keys.add(key);
    routes.set(handler, keys);
  }
  function add(handler, command) {
    assert.ok(commands.has(command), command);
    routes.get(handler).add(command);
  }
  for (const topic of Object.keys(topics)) add('rocomHelp', '洛克' + topic + '帮助');
  for (const action of actions) add('materials', '洛克' + action + '素材');
  for (const [name, handler] of [
    ['serviceCommands', 'services'],
    ['reminderCommands', 'reminders']
  ]) {
    const list = source.split('const ' + name + ' = [')[1].split(']')[0];
    for (const [, key] of list.matchAll(/'([^']+)'/g)) add(handler, '洛克' + key);
  }
  for (const key of ['火花图鉴', '迪莫技能']) add('petDetail', key);
  for (const [handler, keys] of routes)
    assert.ok(
      [...keys].some(key => commands.has(key)),
      handler
    );
  for (const cmd of commands)
    assert.ok(
      [...routes.values()].some(keys => keys.has(cmd)),
      cmd
    );
  assert.deepEqual([...routes.keys()].sort(), [...new Set([...source.matchAll(/@src\/response\/(\w+)/g)].map(m => m[1]))].sort());
});

test('帮助区分个人绑定、批量取消、素材确认及停用的模块管理入口', async () => {
  const app = createTestApp();
  const { text } = await app.run(() => guide('完整')).finally(() => app.dispose());
  for (const label of ['/洛克宠物 属性', '/洛克取消换蛋订阅 <订阅ID>', '/洛克刷新家园', '60 秒内确认', '/洛克登录']) assert.ok(text.includes(label), label);
  assert.match(buildWeGameHelpText(), /私聊/);
  assert.doesNotMatch(text + buildWeGameCatalogText() + buildWeGameHelpText(), /wg模块下载|wg更新/);
});
