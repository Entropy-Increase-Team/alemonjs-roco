import test from 'node:test';
import assert from 'node:assert/strict';
import { seasonReport } from '../lib/model/shiny.js';

const next = Date.parse('2026-12-30T16:00:00Z');
const options = { events: [], history: false, now: next };
test('北京时间跨日后过期名单只在历史视图中显示', () => {
  const before = seasonReport({ ...options, now: next - 1 });
  assert.equal(before.rows.length, 18);
  assert.equal(before.rows.filter(r => r.limited).length, 16);
  assert.ok(before.rows.every(r => r.breed === '孵化待核实'));
  assert.equal(seasonReport(options).rows.length, 0);
  const past = seasonReport({ ...options, history: true });
  assert.match(past.title, /历史资料/);
  assert.match(past.timeline.join(''), /深蓝鲸/);
});
test('赛季配置、生蛋信息与大量出没按日期选择和去重', () => {
  const config = {
    season: '样例',
    updated: '2026-12-30',
    start: '2026-12-31',
    end: '2027-01-31',
    limited: ['缇塔', '未收录'],
    other: ['缇塔', '火花'],
    rampage: [{ name: '首轮', start: '2026-12-31', end: '2027-01-01' }]
  };
  const nest = {
    groups: ['测试组'],
    items: [
      { name: '缇塔', groupIds: [0], breedable: false },
      { name: '火花', breedable: true }
    ]
  };
  const report = seasonReport({ ...options, config, nest, events: [...config.rampage, { name: '下一轮', start: '2027-01-02', end: '2027-01-03' }] });
  assert.equal(report.rows.length, 3);
  assert.deepEqual(
    report.rows.map(r => r.breed),
    ['不可孵化', '孵化待核实', '可孵化']
  );
  assert.equal(report.rows[0].groups, '测试组');
  assert.equal(report.timeline[0].match(/首轮/g).length, 1);
  assert.match(report.timeline[1], /下一轮/);
  assert.equal(seasonReport({ ...options, config: { ...config, end: '2027-02-30' } }).rows.length, 0);
});

test('预排多个赛季，跳过未到更新日期的名单和无效名单', () => {
  const plan = { season: '新赛季', start: '2026-12-31', end: '2027-01-31', updated: '2026-12-30', limited: ['火花'], other: [] };
  const config = [null, { ...plan, season: '下期', updated: '2027-01-02' }, { ...plan, limited: [] }, plan];
  assert.equal(seasonReport({ ...options, config }).title, '新赛季');
  assert.equal(seasonReport({ ...options, config, now: Date.parse('2027-01-02') }).title, '下期');
  assert.equal(seasonReport({ ...options, config, now: Date.parse('2027-02-01') }).rows.length, 0);
  assert.match(seasonReport(options).text, /885939002702562275/);
});

test('异色目录并发只取一次，失败退避，过期降级并恢复', async () => {
  const { createNestReader } = await import('../lib/model/shiny.js');
  let now = 0,
    calls = 0;
  const nest = { groups: ['蛋组'], items: [{ name: '火花', breedable: true }] };
  const read = createNestReader(
    async () => {
      calls++;
      if (calls === 2) throw Error('暂时断网');
      if (calls === 3) return { items: [], groups: [] };
      return nest;
    },
    () => now
  );
  await Promise.all([read(), read(), read()]);
  assert.equal(calls, 1);
  now = 3600000;
  assert.equal((await read()).stale, true);
  assert.equal((await read()).nest, nest);
  assert.equal(calls, 2);
  now = 86400000;
  assert.equal((await read()).nest, undefined);
  assert.equal(calls, 3);
  now += 60000;
  assert.equal((await read()).stale, false);
  assert.equal(calls, 4);
});
