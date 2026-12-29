import test from 'node:test';
import assert from 'node:assert/strict';
import { panelService, readBag } from '../lib/model/panel.js';
const player = { userIdentifier: '1', userKey: 'qq:bot:1' };
function mock() {
  let time = 0;
  const accounts = ['11', '22'].map(id => ({ id, roleId: id, isPrimary: id === '11', frameworkToken: 'private-' + id, isValid: true, loginType: 'qq' }));
  const stats = { count: 0, fail: false };
  const fetch = async (token, path, p) => {
    const id = token.split('-')[1];
    if (path === 'profile/role') return { role: { id } };
    if (stats.fail) throw Error(token);
    stats.count++;
    assert.equal(p.zone, '0');
    const pet = { pet_gid: id + '000000000000000000' + p.page_no, pet_name: '迪莫', pet_level: 30 + Number(p.page_no), skills: [{ name: '猛烈撞击' }] };
    return { pets: [pet], total_pages: p.pet_subset === '0' ? 2 : 1, uid: id };
  };
  return {
    accounts,
    stats,
    tick: () => {
      time += 300001;
    },
    query: panelService(
      async user => (user === '1' ? accounts : []),
      fetch,
      () => time
    )
  };
}
test('按 GID 区分同名精灵，翻页读取全部分类，切换身份及失效检查先于缓存', async () => {
  const { query, accounts, stats, tick } = mock();
  const [a, b] = await Promise.all([query(player, '迪莫'), query(player, '')]);
  assert.equal(stats.count, 5);
  assert.equal(a.rows.length, 2);
  assert.equal(a.rows[0].features.length, 3);
  assert.equal(b.rows[1].level, '32');
  const cmd = a.buttons.at(-1)[1].replace('/洛克精灵面板 ', '');
  assert.equal((await query(player, cmd)).rows[0].level, '32');
  assert.equal(stats.count, 5);
  assert.match((await query(player, 'UID22')).title, /UID 22/);
  assert.equal(stats.count, 10);
  accounts[0].isPrimary = false;
  accounts[1].isPrimary = true;
  assert.match((await query(player, '')).title, /UID 22/);
  accounts[0].isValid = false;
  await assert.rejects(query(player, 'UID11'), /有效/);
  await assert.rejects(query({ ...player, userIdentifier: '2' }, 'UID22'), /本人/);
  await assert.rejects(query(player, 'UID33'), /本人/);
  tick();
  await query(player, '');
  assert.equal(stats.count, 15);
});
test('刷新失败不泄露令牌、不替换完整面板，刷新重试生效', async () => {
  const { stats, query } = mock();
  await query(player, '');
  stats.fail = true;
  await assert.rejects(query(player, '刷新'), e => !e.message.includes('private-') && e.message.includes('未覆盖'));
  assert.match((await query(player, '')).status, /缓存/);
  stats.fail = false;
  assert.match((await query(player, '刷新')).status, /同步/);
  assert.equal(stats.count, 10);
});
test('无 GID 的个体保留，拒绝角色错位和不完整分页', async () => {
  const rows = await readBag('t', '1', undefined, async () => ({ pets: [{ pet_name: '火花' }, { pet_name: '火花' }] }));
  assert.equal(rows.length, 2);
  await assert.rejects(
    readBag('t', '1', undefined, async () => ({ pets: [], uid: '2' })),
    /不一致/
  );
  await assert.rejects(
    readBag('t', '1', undefined, async () => ({ pets: [], total: 3 })),
    /中断/
  );
});
