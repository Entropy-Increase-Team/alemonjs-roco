import { catalog, petCandidates } from '@src/data/index';
import { normalizeName } from '@src/data/species';
import plants from '@src/data/rocom/home_item_list.json';
import { requestWeGame } from './wegameAccount';

type Row = { category: string; name: string; note: string; command?: string };
export type WikiResult = { title: string; rows: Row[]; page: number; source: string; buttons: string[][]; text: string };
type Payload = Record<string, unknown>;
type Reader = (path: string, params: Record<string, string>) => Promise<Payload>;
const root = '/api/v1/games/rocom/wiki/';
const remote = new Map([
  ['物品', 'items'],
  ['技能石', 'skill-stones'],
  ['技能石配方', 'skill-stone-recipes']
]);
const categories = ['精灵', '特性', '技能', '家园物品', ...remote.keys(), '精灵获取'];
const local: Row[] = [];
const linked = new Map<string, Set<string>>();

for (const pet of catalog) {
  const id = pet.sourceId ?? pet.id;

  local.push({ category: '精灵', name: pet.name, note: '#' + id + ' · ' + [pet.element].flat().join(' / '), command: '/洛克图鉴 ' + id });
  for (const entry of [{ category: '特性', ...pet.trait }, ...pet.skills.map(skill => ({ ...skill, category: '技能' }))]) {
    if (!entry.name) continue;
    const key = entry.category + entry.name;

    if (!linked.has(key)) {
      linked.set(key, new Set());
      local.push({
        category: entry.category,
        name: entry.name,
        note: entry.desc,
        command: entry.category === '技能' ? '/洛克技能 ' + entry.name : '/洛克图鉴 ' + id
      });
    }
    linked.get(key)?.add(pet.name);
  }
}
for (const item of Object.values(plants)) local.push({ category: '家园物品', name: item.name, note: '编号 ' + item.id });
for (const row of local) {
  const names = linked.get(row.category + row.name);

  if (names) row.note += ' · ' + [...names].slice(0, 3).join('、') + (names.size > 3 ? ' 等 ' + names.size + ' 只' : '');
}

function describe(value: unknown, depth = 0): string {
  if (depth > 3 || value === null || value === undefined) return '';
  if (Array.isArray(value))
    return value
      .slice(0, 16)
      .map(v => describe(v, depth + 1))
      .filter(Boolean)
      .join('、');
  if (typeof value === 'object') {
    const item = value as Payload;
    const name = item.name ?? item.item_name ?? item.title ?? item.method ?? item.source ?? item.location ?? item.desc ?? item.text;
    const n = item.count ?? item.num ?? item.amount;

    return describe(name, depth + 1) + (n ? ' × ' + String(n) : '');
  }

  return String(value)
    .replace(/<[^>]*>/g, '')
    .trim()
    .slice(0, 300);
}
function details(data: Payload) {
  return (
    [
      ...new Set(
        [
          'summary',
          'desc',
          'description',
          'effect',
          'quality',
          'materials',
          'ingredients',
          'cost_items',
          'recipe',
          'acquisition',
          'acquire_methods',
          'methods',
          'sources',
          'locations',
          'items'
        ]
          .map(key => describe(data[key]))
          .filter(Boolean)
      )
    ].join(' · ') || describe(data)
  );
}
// Only public wiki endpoints are cached. Never share player or account responses.
export function cachedWiki(fetch: Reader, now = Date.now): Reader {
  const cache = new Map<string, { expires: number; value: Promise<Payload> }>();

  return (path, params) => {
    const key = JSON.stringify([path, params]);
    const current = cache.get(key);

    if (current && current.expires > now()) return current.value;
    cache.delete(key);
    if (cache.size >= 96) cache.delete(cache.keys().next().value!);
    const value = fetch(path, params).catch(error => {
      if (cache.get(key)?.value === value) cache.delete(key);
      throw error;
    });

    cache.set(key, { expires: now() + 300000, value });

    return value;
  };
}
const read = cachedWiki((path, params) => requestWeGame<Payload>(root + path, { method: 'GET', params }));

async function listRoute(key: string, fetch: Reader) {
  const info = await fetch('catalogs', {}).catch(() => null);

  if (!Array.isArray(info?.items)) return key;
  const entry = info.items.find(item => item.key === key);
  const path = String(entry?.path ?? '');

  if (!path.startsWith(root) || !/^[-a-z0-9]+(?:\/[-a-z0-9]+)*$/i.test(path.slice(root.length))) return key;

  return path.slice(root.length);
}

async function loadCategory(category: string, q: string, page: number, fetch: Reader) {
  if (category === '精灵获取') {
    const matches = petCandidates(q);

    if (matches.length !== 1 || !matches[0].sourceId) throw new Error('请指定完整精灵名或资料编号');
    const pet = matches[0];
    const data = await fetch('pets/' + pet.sourceId + '/acquisition', {});

    return { rows: [{ category, name: pet.name, note: details(data) || '暂无获取信息', command: '/洛克图鉴 ' + pet.sourceId }], more: false };
  }
  const path = remote.get(category);

  if (!path) throw new Error('未知分类');
  const detail = q.match(/^ID(?:([\w-]+)\/)?(\d+)$/i);

  if (detail) {
    if (category === '物品' && !detail[1]) throw new Error('请输入物品类型和编号');
    const data = await fetch(path + '/' + (category === '物品' ? detail[1] + '/' : '') + detail[2], {});
    const item = (data.item ?? data) as Payload;
    const name = describe(item.name ?? item.item_name ?? item.skill_name) || q;

    return {
      rows: [
        {
          category,
          name,
          note: details(item) || details(data) || '暂无详情',
          command: category === '技能石' ? '/洛克百科 技能石配方 ID' + detail[2] : undefined
        }
      ],
      more: false
    };
  }
  const data = await fetch(await listRoute(path, fetch), { page_no: String(page), page_size: '8', ...(q ? { q } : {}) });

  if (!Array.isArray(data.items)) throw new Error('百科响应不完整');
  const rows: Row[] = data.items.slice(0, 8).map((item: Payload) => {
    const id = String(item.item_id ?? item.id ?? '');
    const kind = String(item.item_kind ?? '');
    const ref = category === '物品' ? kind + '/' + id : id;
    const name = describe(item.name ?? item.item_name ?? item.skill_name ?? item.title) || '#' + ref;
    const command = /^\d+$/.test(id) && (category !== '物品' || /^[\w-]+$/.test(kind)) ? '/洛克百科 ' + category + ' ID' + ref : undefined;

    return { category, name, note: details(item) || '编号 ' + ref, command };
  });

  return { rows, more: Number(data.total_pages) > page || Number(data.total) > page * 8 || data.has_more === true };
}
export async function encyclopedia(input: string, fetch: Reader = read): Promise<WikiResult> {
  const raw = input.trim().replace(/\s+/gu, ' ');

  if (raw.length > 100) throw new Error('百科查询请限制在 100 字以内');
  const page = Number(raw.match(/\s+第(\d+)页$/)?.[1] ?? 1);

  if (!Number.isSafeInteger(page) || page < 1 || page > 9999) throw new Error('请输入有效页码');
  const phrase = raw.replace(/\s+第\d+页$/, '');
  const category = categories.find(c => phrase === c || phrase.startsWith(c + ' '));
  const q = phrase.slice(category?.length ?? 0).trim();
  const term = normalizeName(q);
  const buttons: string[][] = [];
  let source = '内置资料';
  let more = false;
  let rows: Row[] = [];

  if (!phrase) {
    rows = categories.map(name => ({
      name,
      category: '目录',
      note: name === '精灵获取' ? '输入精灵名或编号' : remote.has(name) ? '在线查询' : '本地查询',
      command: '/洛克百科 ' + name + (name === '精灵获取' ? ' 迪莫' : '')
    }));
  } else if (category && (remote.has(category) || category === '精灵获取')) {
    if (category === '精灵获取') {
      const pets = petCandidates(q);

      if (pets.length !== 1 || !pets[0].sourceId)
        throw new Error(
          pets.length > 1
            ? '请指定精灵编号：' +
                pets
                  .slice(0, 10)
                  .map(p => p.name + ' ' + p.sourceId)
                  .join('、')
            : '请指定精灵名或资料编号'
        );
    }
    try {
      ({ rows, more } = await loadCategory(category, q, page, fetch));
      source = 'WeGame 百科';
    } catch {
      source = '在线资料暂不可用';
      if (category === '物品' && page === 1) rows = local.filter(r => r.category === '家园物品' && r.name.includes(term)).slice(0, 8);
    }
  } else {
    const matches = local.filter(
      row => (!category || category === row.category) && (!term || normalizeName(row.name).includes(term) || row.note.startsWith('#' + term + ' ·'))
    );

    if (!category && term) {
      const results = await Promise.allSettled([...remote.keys()].map(c => loadCategory(c, q, 1, fetch)));

      source = results.every(r => r.status === 'fulfilled') ? '本地与在线资料' : '部分在线分类不可用';
      for (const result of results) if (result.status === 'fulfilled') matches.push(...result.value.rows);
      for (const name of remote.keys()) buttons.push([name, '/洛克百科 ' + name + ' ' + q]);
    }
    matches.sort((a, b) => Number(normalizeName(b.name) === term) - Number(normalizeName(a.name) === term));
    rows = matches.slice((page - 1) * 8, page * 8);
    more = matches.length > page * 8;
  }
  const prefix = '/洛克百科 ' + phrase + ' 第';

  if (page > 1) buttons.unshift(['上一页', prefix + (page - 1) + '页']);
  if (more) buttons.unshift(['下一页', prefix + (page + 1) + '页']);
  rows.forEach((r, i) => {
    if (r.category === '精灵' && rows.length === 1) buttons.push(['获取方式', '/洛克百科 精灵获取 ' + r.name]);
    if (r.command) buttons.push([phrase ? String(i + 1) + ' ' + r.name.slice(0, 6) : r.name, r.command]);
  });
  const title = category ?? (q ? '综合搜索' : '百科目录');
  const text = [
    title + ' · 第 ' + page + ' 页 · ' + source,
    ...rows.map((r, i) => i + 1 + '. ' + r.name + ' · ' + r.category + '\n' + r.note),
    rows.length ? '' : source.includes('不可用') ? '请稍后重试或使用本地分类' : '本页没有可展示的资料'
  ]
    .filter(Boolean)
    .join('\n');

  return { rows, page, source, buttons, text, title };
}
