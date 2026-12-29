import { WeGameAccessError, getWeGameBindings, pickActiveBinding, requestWeGame, type WeGameContext } from './wegameAccount';
import { fetchRealtimeMerchantInfo } from './rocomMerchantRealtime';
type Data = Record<string, unknown>;
type Row = { name: string; note: string; value: string };
type Service = '异色榜' | '炫彩榜' | '商店' | '好友关系' | '学生';
function record(x: unknown): Data {
  return x && typeof x === 'object' && !Array.isArray(x) ? (x as Data) : {};
}
function field(x: unknown, fallback = '未返回') {
  return typeof x === 'number' || (typeof x === 'string' && x.trim()) ? String(x).slice(0, 120) : fallback;
}
function entries(x: unknown): Data[] {
  if (!Array.isArray(x)) throw new Error('接口未返回预期列表');

  return x.map(record);
}
function check(data: Data) {
  const code = record(data.result).error_code;

  if (code !== undefined && Number(code) !== 0) throw new Error('服务未能完成查询');

  return data;
}
function result(title: Service, note: string, rows: Row[], args: string, page: number, more = false) {
  const buttons: string[][] = [];
  const prefix = '/洛克' + title + ' ' + (args ? args + ' ' : '') + '第';

  if (page > 1) buttons.push(['上一页', prefix + (page - 1) + '页']);
  if (more) buttons.push(['下一页', prefix + (page + 1) + '页']);
  if (title === '异色榜' || title === '炫彩榜') {
    const other = title === '异色榜' ? '炫彩榜' : '异色榜';

    buttons.push([other, ('/洛克' + other + ' ' + args).trim()]);
  }
  const text = [
    title + ' · 第' + page + '页',
    note,
    ...rows.map(row => [row.name, row.value, row.note].filter(Boolean).join(' · ')),
    rows.length ? '' : '本页没有记录'
  ]
    .filter(Boolean)
    .join('\n');

  return { title, note, rows, page, buttons, text };
}
export function shopRows(data: Data): Row[] {
  if (!Array.isArray(data.goods))
    return entries(data.rows)
      .filter(row => Number(row.level ?? 0) === 0)
      .map(row => ({ name: field(row.label ?? row.field), note: '', value: field(row.value) }));
  const names = new Map(entries(data.goods_mapping ?? []).map(g => [String(g.goods_id), g.goods_name]));

  return entries(data.goods).map(g => {
    const price = record(g.price);
    const amount = price.real ?? price.origin ?? g.price;
    const name = field(g.goods_name ?? g.name ?? names.get(String(g.goods_id)), '商品 ' + field(g.goods_id));
    const limit = Number(g.limit_buy_num ?? g.buy_limit_num);

    return {
      name,
      note: [limit > 0 ? '限购 ' + limit : '', g.active === false ? '非在售' : ''].filter(Boolean).join(' · '),
      value: '价格 ' + field(record(amount).amount ?? amount)
    };
  });
}
export async function serviceQuery(context: WeGameContext, title: Service, raw: string) {
  const input = raw.trim().replace(/\s+/g, ' ');
  const page = Number(input.match(/(?:^| )第(\d+)页$/)?.[1] ?? 1);

  if (!Number.isSafeInteger(page) || page < 1) throw new Error('请输入有效页码');
  const args = input.replace(/(?:^| )第\d+页$/, '');
  const start = (page - 1) * 10;
  const user = context.userIdentifier;
  const headers: Record<string, string> = { 'X-User-Identifier': user };
  const get = async (path: string, params: Record<string, string>) =>
    check(
      await requestWeGame<Data>('/api/v1/games/rocom/' + path, { method: 'GET', headers, params }).catch(error => {
        if (error instanceof WeGameAccessError) throw error;
        throw new Error('查询服务暂不可用');
      })
    );

  if (title === '商店') {
    const id = args || '3009';

    if (!/^\d{1,12}$/.test(id)) throw new Error('用法 /洛克商店 3009');
    const data = await fetchRealtimeMerchantInfo(user, id).catch(error => {
      if (error instanceof WeGameAccessError) throw error;

      return null;
    });

    if (!data) throw new Error('商店暂不可用，请稍后重试');
    const shop = record(data.shop);

    if (shop.shop_id !== undefined && String(shop.shop_id) !== id) throw new Error('商店编号与查询不符');
    const rows = shopRows(data);

    return result(
      title,
      field(shop.name ?? shop.title, '游戏商店') + ' #' + id + ' · ' + rows.length + ' 项',
      rows.slice(start, start + 10),
      id,
      page,
      rows.length > start + 10
    );
  }
  if (title === '异色榜' || title === '炫彩榜') {
    if (page > 5) throw new Error('榜单仅支持前五页');
    const type = title === '异色榜' ? 'shining' : 'glass';
    const uid = args.replace(/^UID[:：]?/i, '');

    if (uid && !/^\d{1,20}$/.test(uid)) throw new Error('请提供数字 UID 或留空查看榜单');
    const data = await get('ingame/player/card/pet-stats/rankings/' + type, {
      user_identifier: user,
      limit: String(Math.min(50, start + 11)),
      resolve_names: '1',
      ...(uid ? { uid } : {})
    });
    const items = entries(data.items);
    const row = (p: Data) => ({
      name: '#' + field(p.rank) + ' ' + field(p.player_name, '未记录名称'),
      note: '',
      value: field(p['collected_' + type + '_pet_count']) + ' 只'
    });
    const rows = items.slice(start, start + 10).map(row);
    const current = record(data.current);

    if (uid && current.uid !== undefined && String(current.uid) !== uid) throw new Error('榜单返回角色不符');
    if (uid && current.rank) rows.unshift({ ...row(current), note: '指定角色' });
    const note = '已收录样本 ' + field(data.total, '数量未知') + (uid && !current.rank ? ' · 指定角色暂无记录' : '');

    return result(title, note, rows, args, page, page < 5 && (items.length > start + 10 || Number(data.total) > start + 10));
  }
  const ids = args.split(/[，, ]+/);

  if (title === '好友关系' && (ids.length > 10 || ids.some(id => !/^\d{1,20}$/.test(id)))) throw new Error('用法 /洛克好友关系 123,456，最多 10 位');
  const [area = '101', account = '0', extra] = args ? args.split(' ') : [];

  if (title === '学生' && (extra || !/^[1-9]\d{0,8}$/.test(area) || !/^([012])$/.test(account)))
    throw new Error('用法 /洛克学生 101 0，账号类型 0 自动、1 QQ、2 微信');
  const active = pickActiveBinding(await getWeGameBindings(user).catch(() => []));

  if (!active?.isValid || !active.frameworkToken) throw new Error('请先登录本人有效账号');
  headers['X-Framework-Token'] = active.frameworkToken;
  if (title === '好友关系') {
    const data = await get('social/friendship', { user_ids: ids.join(',') });
    const rows = entries(data.user_list ?? data.userList)
      .filter(p => ids.includes(String(p.user_id ?? p.userId)))
      .map(p => ({ name: field(p.user_id ?? p.userId), value: '状态码 ' + field(p.status), note: '' }));

    return result(title, '接口只提供状态码，无法据此判断好友类型', rows, args, 1);
  }
  const [state, perks] = await Promise.all([get('activity/student-state', { account_type: account }), get('activity/perks', { area, account_type: account })]);
  const certified = (x: unknown) => (x === true || String(x) === '1' ? '已认证' : x === false || String(x) === '0' ? '未认证' : '未返回');
  const rows = entries(perks.cards ?? []).map(p => ({
    name: field(p.name),
    value: '数量 ' + field(p.count),
    note: [field(p.desc, ''), '状态码 ' + field(p.state)].filter(Boolean).join(' · ')
  }));

  return result(
    title,
    '学生 ' + certified(state.certified) + ' · 游戏内 ' + certified(state.game_certified) + ' · 大区 ' + area,
    rows.slice(start, start + 10),
    args,
    page,
    rows.length > start + 10
  );
}
