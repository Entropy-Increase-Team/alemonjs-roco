import test from 'node:test';
import assert from 'node:assert/strict';
import { cachedWiki, encyclopedia } from '../lib/model/encyclopedia.js';
import { weeklyNotice, originalArticle } from '../lib/data/announcement.js';
import { newsPages } from '../lib/img/views/AnnouncementDetailCard.js';
import { announce } from '../lib/response/announcementShared.js';
import { createTestApp } from 'alemonjs/testing';
import { BrowserManager } from 'jsxp';
import router from '../lib/router.js';

test('本地百科分类与分页按钮可以直接执行', async t => {
  const app = createTestApp();
  let html = '';
  app.actions.on('media.resource.capabilities', () => [{ code: 4000, message: 'unsupported' }]);
  t.mock.method(BrowserManager.prototype, 'render', async content => {
    html = content;
    return Buffer.from('image');
  });
  try {
    await app.mount({ responseRouter: router });
    const dispatch = async text => (await app.dispatch(app.events.groupMessage({ text, userId: text, messageId: text }))).messages.at(-1);
    const index = await dispatch('/洛克百科');
    assert.ok(index.commands.includes('/洛克百科 精灵'));
    const page = await dispatch('/洛克百科 精灵');
    assert.match(html, /迪莫/);
    const next = page.commands.find(cmd => cmd.endsWith('第2页'));
    assert.ok(next);
    assert.ok((await dispatch(next)).commands.includes('/洛克百科 精灵 第1页'));
    assert.match(html, /第 2 页/);
    await dispatch('/洛克百科 特性 氧循环');
    assert.match(html, /喵喵/);
  } finally {
    await app.dispose();
  }
});
test('在线目录与配方、获取、物品详情使用数据源编号', async () => {
  const calls = [];
  const fetch = async (path, params) => {
    calls.push([path, params]);
    if (path === 'catalogs') return { items: [{ key: 'items', path: '/api/v1/games/rocom/wiki/item-index' }] };
    if (path === 'item-index') return { items: [{ name: '国王球', item_kind: 'ball', item_id: 12 }], total_pages: 2 };
    if (path === 'items/ball/12') return { name: '国王球', desc: '捕捉' };
    if (path === 'pets/3014/acquisition') return { methods: [{ name: '野外' }] };
    if (path === 'skill-stone-recipes/99') return { materials: [{ name: '水晶', count: 3 }] };
    throw Error('offline');
  };
  const items = await encyclopedia('物品 国王球', fetch);
  assert.ok(items.buttons.some(([, cmd]) => cmd === '/洛克百科 物品 IDball/12'));
  assert.ok(items.buttons.some(([, cmd]) => cmd.endsWith('第2页')));
  assert.match((await encyclopedia('物品 IDball/12', fetch)).text, /捕捉/);
  assert.match((await encyclopedia('技能石配方 ID99', fetch)).text, /水晶 × 3/);
  assert.match((await encyclopedia('精灵获取 阿米亚特', fetch)).text, /野外/);
  assert.equal(calls[1][1].q, '国王球');
  const result = await encyclopedia('迪莫', fetch);
  assert.match(result.source, /部分在线分类不可用/);
  assert.equal(result.rows[0].name, '迪莫');
  await assert.rejects(encyclopedia('精灵获取 火', fetch), /指定精灵编号/);
});
test('百科缓存合并并发、过期刷新、失败重试', async () => {
  let now = 0,
    n = 0;
  const read = cachedWiki(
    async () => {
      if (++n === 1) throw Error('offline');
      return { n };
    },
    () => now
  );
  await assert.rejects(read('items', {}));
  await Promise.all([read('items', {}), read('items', {})]);
  assert.equal(n, 2);
  now = 300001;
  assert.equal((await read('items', {})).n, 3);
});
test('周更新排除无关公告，跨页检索并保留图文顺序', async () => {
  const article = await weeklyNotice(async (_, page) => ({ items: [{ id: page, title: page === 1 ? '版本更新补偿' : 'S6 版本更新公告' }], totalPages: 2 }));
  assert.equal(article.id, 2);
  const pages = newsPages(
    '开始<img src="https://static.gametalk.qq.com/image/467/a.jpg" width="750" height="5100"><img src="https://invalid.example/a.jpg">结束'
  );
  assert.deepEqual(
    pages.map(p => p.slice ?? p.text),
    ['开始', 0, 1, 2, '结束']
  );
  assert.equal(pages[1].count, 3);
  let text = '';
  await announce(
    {
      send: async ({ format }) => {
        text = JSON.stringify(format.value);
        return [{ code: 2000 }];
      }
    },
    'user',
    '公告 ID2 原文'
  );
  assert.ok(text.includes(originalArticle(2)));
});
