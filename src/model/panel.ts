import { buildPetListItem, resolveZone } from './rocomPets';
import { getWeGameBindings, pickActiveBinding, requestWeGame, type WeGameContext } from './wegameAccount';
import { normalizeName } from '@src/data/species';
import { getSkillMeta } from './rocomHomePets';
type Raw = Record<string, unknown>;
type Individual = { name: string; level: string; types: string; gid: string; variant: string; nature: string; skills: string[]; features: string[] };
type Snapshot = { rows: Individual[]; timestamp: number };
type Reader = (token: string, path: string, params: Record<string, string>) => Promise<Raw>;
const read: Reader = (token, path, params) =>
  requestWeGame<Raw>('/api/v1/games/rocom/' + path, { method: 'GET', params, headers: { 'X-Framework-Token': token } });

function value(raw: unknown) {
  if (typeof raw === 'number' && !Number.isSafeInteger(raw)) return '';

  return typeof raw === 'string' || typeof raw === 'number' ? String(raw).trim() : '';
}
function individual(pet: Raw, index: number, page: number, subset: number) {
  const row = buildPetListItem(pet, index, page, subset, 100);
  const gid = value(pet.pet_gid ?? pet.gid);
  const list = pet.equip_skills ?? pet.skill_list ?? pet.skills;
  const skills = Array.isArray(list)
    ? list.map(skill => value(skill?.skill_name ?? skill?.name) || value(getSkillMeta(skill?.skill_id ?? skill?.id ?? skill).name)).filter(Boolean)
    : [];

  return {
    name: row.name.split('&')[0],
    level: row.level,
    types: row.types,
    gid: gid === '0' ? '' : gid,
    variant: value(pet.mutation_label ?? pet.variant_name),
    nature: value(pet.personality_name ?? pet.nature_name),
    skills,
    features: subset ? [row.rarity] : []
  };
}
export async function readBag(token: string, uid: string, zone: string | undefined, fetch: Reader) {
  const rows: Individual[] = [];
  const known = new Map<string, Individual>();

  for (const subset of [0, 1, 2, 3]) {
    let fetched = 0;

    for (let page = 1; ; page++) {
      if (page > 100) throw new Error('背包分页过多，未写入不完整缓存');
      const data = await fetch(token, 'battle/pets', { pet_subset: String(subset), page_no: String(page), page_size: '100', ...(zone ? { zone } : {}) });
      const owner = value(data.uid ?? data.role_id);

      if (owner && owner !== uid) throw new Error('背包角色与绑定不一致');
      const items = data.pets ?? data.pet_list ?? data.list ?? data.records ?? data.items ?? data.rows;

      if (!Array.isArray(items) || Number(data.page_no ?? data.page ?? page) !== page) throw new Error('背包分页响应异常');
      items.forEach((raw, i) => {
        if (!raw || typeof raw !== 'object') throw new Error('精灵数据格式异常');
        const pet = individual(raw, i, page, subset);
        const existing = pet.gid ? known.get(pet.gid) : undefined;

        if (existing) {
          existing.features = [...new Set([...existing.features, ...pet.features])];

          return;
        }
        // Without an individual id, filtered subsets cannot be merged safely into the complete list.
        if (!pet.gid && subset !== 0) return;
        rows.push(pet);
        if (pet.gid) known.set(pet.gid, pet);
      });
      fetched += items.length;
      const total = Number(data.total ?? data.total_count ?? data.totalCount);
      const pages = Number(data.total_pages ?? data.page_count ?? data.totalPages);
      const more = Number.isFinite(pages) ? page < pages : Number.isFinite(total) ? fetched < total : (data.has_more ?? items.length >= 100);

      if (!more) {
        if (fetched < total) throw new Error('背包记录不完整');
        break;
      }
      if (!items.length) throw new Error('背包分页中断');
    }
  }

  return rows;
}
export function panelService(bindings = getWeGameBindings, fetch = read, now = Date.now) {
  const cache = new Map<string, Snapshot>();
  const running = new Map<string, Promise<Snapshot>>();

  return async (context: WeGameContext, input: string) => {
    if (!context.userIdentifier) throw new Error('缺少用户身份');
    const args = input.trim().split(/\s+/).filter(Boolean);
    const refresh = args.includes('刷新');
    const page = Number(args.find(x => /^第\d+页$/.test(x))?.slice(1, -1) ?? 1);
    const requested = args.find(x => /^UID[:：]?\d+$/i.test(x))?.replace(/^UID[:：]?/i, '');
    const keyword = args.filter(x => !/^UID[:：]?\d+$|^刷新$|^第\d+页$/i.test(x)).join(' ');
    const list = await bindings(context.userIdentifier).catch(() => {
      throw new Error('暂时无法核验账号，请稍后重试');
    });
    const binding = requested ? list.find(b => b.roleId === requested && b.isValid) : pickActiveBinding(list);

    if (!binding?.isValid || !binding.frameworkToken) throw new Error('请先绑定有效的本人账号，指定 UID 必须属于本人');
    const token = binding.frameworkToken;
    const profile = await fetch(token, 'profile/role', {}).catch(() => {
      throw new Error('无法核验角色，请检查登录状态');
    });
    const role = profile.role as Raw | undefined;
    const uid = value(role?.id ?? role?.uid);

    if (!/^\d+$/.test(uid) || (requested && requested !== uid) || (binding.roleId && binding.roleId !== uid))
      throw new Error('角色与绑定不一致，请重新检查账号');
    const key = JSON.stringify([context.userKey, binding.id, uid, binding.updatedAt]);
    const time = now();

    for (const [k, s] of cache) if (time - s.timestamp >= 300000) cache.delete(k);
    let snapshot = cache.get(key);
    const hit = Boolean(snapshot && !refresh);

    if (!snapshot || refresh) {
      let job = running.get(key);

      if (!job) {
        job = readBag(token, uid, resolveZone(binding.loginType), fetch)
          .then(rows => {
            const data = { rows, timestamp: now() };

            if (cache.size >= 48) cache.delete(cache.keys().next().value!);
            cache.set(key, data);

            return data;
          })
          .finally(() => running.delete(key));
        running.set(key, job);
      }
      snapshot = await job.catch(() => {
        throw new Error('背包读取未完成，请稍后刷新。未覆盖上次完整记录。');
      });
    }
    const term = normalizeName(keyword);
    const exact = snapshot.rows.filter(p => normalizeName(p.name) === term);
    const matches = !term
      ? snapshot.rows
      : /^(gid[:：]?)?\d+$/i.test(term)
        ? snapshot.rows.filter(p => p.gid === term.replace(/^gid[:：]?/i, ''))
        : exact.length
          ? exact
          : snapshot.rows.filter(p => normalizeName(p.name).includes(term));
    const pages = Math.max(1, Math.ceil(matches.length / 8));

    if (page < 1 || page > pages) throw new Error('面板共 ' + pages + ' 页');
    const rows = matches.slice((page - 1) * 8, page * 8);
    const base = '/洛克精灵面板 UID' + uid + ' ';
    const buttons = [['刷新', base + keyword + ' 刷新']];

    if (page > 1) buttons.push(['上一页', base + keyword + ' 第' + (page - 1) + '页']);
    if (page < pages) buttons.push(['下一页', base + keyword + ' 第' + (page + 1) + '页']);
    if (matches.length === 1) buttons.push(['精灵图鉴', '/洛克图鉴 ' + rows[0].name]);
    else
      rows.forEach((p, i) => {
        if (p.gid && /^\d+$/.test(p.gid)) buttons.push([i + 1 + ' ' + p.name, base + 'GID' + p.gid]);
      });
    const updated = new Date(snapshot.timestamp + 8 * 3600000).toISOString().slice(5, 16).replace('T', ' ');
    const title = 'UID ' + uid + ' · 共 ' + matches.length + ' 只 · ' + page + '/' + pages;
    const status = (hit ? '缓存' : '同步') + ' ' + updated;
    const text = [
      title,
      status,
      ...rows.map((p, i) =>
        [i + 1 + '. ' + p.name, 'Lv.' + p.level, p.types, p.gid ? 'GID ' + p.gid : '无 GID', p.variant, p.nature, ...p.features, p.skills.join('、')]
          .filter(Boolean)
          .join(' · ')
      ),
      rows.length ? '' : '没有匹配的背包精灵'
    ]
      .filter(Boolean)
      .join('\n');

    return { rows, title, status, text, buttons };
  };
}
export const panel = panelService();
