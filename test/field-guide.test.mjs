import test from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { buildRocomSizeCardData, parseRocomSizeArgs } from '../lib/model/rocomExtraQuery.js';
import { getRocomBreedingResult, getRocomEggQuery } from '../lib/model/rocomEggs.js';
import Pair from '../lib/img/views/RocomBreedingPairCard.js';
import Size from '../lib/img/views/RocomEggSizeCard.js';
import Home from '../lib/img/views/RocomHomeCard.js';
import Pets from '../lib/img/views/RocomHomePetsCard.js';
import Detail from '../lib/img/views/RocomHomePetDetailCard.js';
const html = (component, data) => renderToStaticMarkup(React.createElement(component, { data }));
test('查询直径和候选范围均以米表示，概率不标为蛋组', () => {
  const args = parseRocomSizeArgs('0.45 35.6');
  const data = buildRocomSizeCardData({ args, payload: { candidates: [{ pet: '火花', petId: 5, diameterMin: 0.42, diameterMax: 0.48, probability: 85 }] } });
  const page = html(Size, data);
  assert.match(page, /直径 0.45 m/);
  assert.match(page, /匹配概率 85%/);
  assert.doesNotMatch(page, /蛋组 · 匹配概率/);
  assert.match(html(Size, buildRocomSizeCardData({ args, payload: {} })), /没有找到匹配/);
});
test('父体在前，显示共同蛋组或不能配种的原因', async () => {
  const pass = getRocomBreedingResult('火花 水蓝蓝').data;
  assert.equal(pass.father.name, '火花');
  assert.equal(pass.mother.name, '水蓝蓝');
  assert.match(html(Pair, pass), /可以配种/);
  const fail = getRocomBreedingResult('火花 喵喵').data;
  assert.ok(html(Pair, fail).includes(fail.reasons[0]));
  const want = getRocomBreedingResult('喵喵').data;
  assert.equal(want.totalFathers, (await getRocomEggQuery('喵喵')).compatiblePets.length);
  assert.equal(want.fathers.length, Math.min(20, want.totalFathers));
});
test('家园空状态与守卫提示', () => {
  const base = { pets: [], emptyText: '暂未获得家园精灵信息', summaryCards: [], guardPets: [], gardenPlots: [], indoorPets: [], guardEmptyText: '未设置守卫' };
  assert.match(html(Home, base), /未设置守卫/);
  for (const c of [Pets, Detail]) assert.ok(html(c, base).includes(base.emptyText));
});
