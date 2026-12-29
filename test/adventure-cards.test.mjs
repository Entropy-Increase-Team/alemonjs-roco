import test from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import Profile from '../lib/img/views/RocomProfileCard.js';
import RecordCard from '../lib/img/views/RocomRecordCard.js';
import Package from '../lib/img/views/RocomPetPackageCard.js';
import Round from '../lib/img/views/RocomMerchantRoundCard.js';
import Today from '../lib/img/views/RocomMerchantTodayCard.js';
import { buildRocomProfileCardData } from '../lib/model/rocomQuery.js';
const html = (Component, data) => renderToStaticMarkup(React.createElement(Component, { data }));
test('档案无评价和战绩时仍显示收藏，空背包和战绩各自提示', () => {
  const user = buildRocomProfileCardData({
    role: { name: '测试' },
    collection: { current_collection_count: 27, total_collection_count: 100 },
    battleOverview: {},
    evaluation: {}
  });
  const profile = html(Profile, user);
  assert.match(profile, /暂无 WeGame AI/);
  assert.match(profile, /27 \/ 100/);
  assert.match(profile, /暂无完整对战记录/);
  assert.match(html(Package, { ...user, pets: [] }), /暂无精灵/);
  assert.match(html(RecordCard, { ...user, battles: [] }), /暂无对战记录/);
});
test('商人未上架、未知价格和已结束商品', () => {
  const base = { title: '远行商人', dateStr: '12月29日', subtitle: '每日刷新', totalProducts: 0 };
  assert.match(html(Today, { ...base, rows: [] }), /今日暂无/);
  assert.match(html(Round, { ...base, goods: [] }), /当前轮次暂无/);
  const card = html(Round, { ...base, goods: [{ goodsName: '炫彩精灵蛋', price: 0, isHot: true, isEnded: true, limit: 1 }] });
  assert.match(card, /价格未知/);
  assert.match(card, /已结束/);
  assert.doesNotMatch(card, /热销/);
  assert.match(card, /限购 1/);
});
