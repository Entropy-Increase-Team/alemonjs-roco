import { exactSpecies } from '@src/data/species';
import { requestJson, isHttpOk } from './http';
import { readRocomConfig } from './wegameResource';
import { eggGroupLabel } from './rocomEggs';
import { fetchActivitiesInfo, extractActivities } from './rocomActivities';

type Period = { name: string; start: string; end: string };
type Season = { season: string; updated: string; start: string; end: string; limited: string[]; other: string[]; rampage: Period[] };
type Nest = {
  groups: string[];
  items: { baseName?: string; name: string; form?: string; breedable?: boolean; groupIds?: number[] }[];
  metadata?: { source_version?: string };
};
const archive: Season = {
  season: 'S5 · 圣龙宝藏',
  updated: '2026-11-08',
  start: '2026-11-08',
  end: '2026-12-30',
  limited: '蛋包蛋 乐乐鲨 蟹蟹椰 豆粒鹅 滴溜豚 西瓜虫 小剪影 鲸羽 可爱猿 深蓝鲸 吸泥鸥 花怨鳗 小翼龙 伊雷龙 锤头鹳 缇塔'.split(' '),
  other: ['地银链', '沉金兽'],
  rampage: [
    { name: '深蓝鲸', start: '2026-11-06', end: '2026-11-08' },
    { name: '缇塔', start: '2026-11-13', end: '2026-11-15' }
  ]
};
const day = (time: number) => new Date(time + 8 * 3600000).toISOString().slice(0, 10);

function validDate(value: string) {
  return /^\d{4}-\d{2}-\d{2}$/.test(value) && Number.isFinite(Date.parse(value)) && new Date(value).toISOString().startsWith(value);
}
function validPeriod(period: Period) {
  return Boolean(
    period && typeof period.name === 'string' && period.name.trim() && validDate(period.start) && validDate(period.end) && period.start <= period.end
  );
}
function seasonConfig(input: unknown): Season | undefined {
  if (!input || typeof input !== 'object') return;
  const s = input as Season;

  if (typeof s.season !== 'string' || !s.season.trim() || !validDate(s.updated) || !validPeriod({ name: s.season, start: s.start, end: s.end })) return;
  if (!Array.isArray(s.limited) || !Array.isArray(s.other) || ![...s.limited, ...s.other].every(n => typeof n === 'string' && n.trim())) return;

  return { ...s, rampage: Array.isArray(s.rampage) ? s.rampage.filter(validPeriod) : [] };
}
async function requestNest() {
  const { status, data } = await requestJson<Nest>({
    url: 'https://rocom.vip/api/shiny-nest-catalog',
    timeout: 5500,
    maxRedirects: 0,
    maxContentLength: 3000000
  });

  if (!isHttpOk(status) || !data) throw new Error('异色目录不可用');

  return data;
}

export function createNestReader(fetchCatalog = requestNest, now = Date.now) {
  let cached: { at: number; data: Nest } | undefined;
  let retryAt = 0;
  let pending: Promise<void> | undefined;

  return async () => {
    if ((!cached || now() - cached.at >= 3600000) && now() >= retryAt) {
      pending ??= Promise.resolve()
        .then(fetchCatalog)
        .then(data => {
          if (
            !Array.isArray(data?.items) ||
            !data.items.length ||
            !Array.isArray(data.groups) ||
            !data.groups.length ||
            !data.groups.every(g => typeof g === 'string') ||
            !data.items.every(row => row && typeof row.name === 'string' && row.name.trim())
          )
            throw new Error('异色目录不完整');
          cached = { at: now(), data };
        })
        .catch(() => {
          retryAt = now() + 60000;
        })
        .finally(() => {
          pending = undefined;
        });
      await pending;
    }
    if (!cached || now() - cached.at >= 86400000) return {};

    return { nest: cached.data, stale: now() - cached.at >= 3600000 };
  };
}
const nestData = createNestReader();

export function seasonReport(options: { config?: unknown; now: number; nest?: Nest; stale?: boolean; events: Period[]; history: boolean }) {
  const today = day(options.now);
  const plans = Array.isArray(options.config) ? options.config : [options.config];
  const configured = plans
    .map(seasonConfig)
    .filter((s): s is Season => !!s && s.updated <= today && s.start <= today && today <= s.end && s.limited.length + s.other.length > 0)
    .sort((a, b) => b.updated.localeCompare(a.updated));
  const current = configured[0] ?? (archive.start <= today && today <= archive.end ? archive : undefined);
  const season = options.history ? archive : current;
  const index = new Map<string, Nest['items'][number]>();

  for (const row of options.nest?.items ?? []) {
    const name = row?.baseName || row?.name;

    if (name && (!index.has(name) || !row.form)) index.set(name, row);
  }
  const rows = (season ? [...new Set([...season.limited, ...season.other])] : []).map(name => {
    const item = index.get(name);
    const pet = exactSpecies(name);
    const groups = Array.isArray(item?.groupIds)
      ? item.groupIds
          .map(i => options.nest?.groups[i])
          .filter(Boolean)
          .join(' / ')
      : '';

    return {
      name,
      limited: season?.limited.includes(name),
      groups: groups || (pet ? eggGroupLabel(pet) : '蛋组待核实'),
      breed: item?.breedable === true ? '可孵化' : item?.breedable === false ? '不可孵化' : '孵化待核实'
    };
  });
  const events = [...(season?.rampage ?? []), ...(options.history ? [] : options.events)].filter(validPeriod).sort((a, b) => a.start.localeCompare(b.start));
  const show = (event: Period) => event.name + ' ' + event.start + ' 至 ' + event.end;
  const timeline = options.history
    ? events.map(show)
    : ['当前', '即将'].map((label, i) => {
        const hits = events.filter(r => (i ? r.start > today : r.start <= today && today <= r.end));

        return label + ' · ' + ([...new Set(hits.filter(r => !i || r.start === hits[0].start).map(show))].join('、') || '暂无已核实排期');
      });

  if (!season && today >= '2026-12-31') timeline.push('官方资料 · S6「共绘祈愿」于 2026-12-31 开启，含 16 个奇遇异色家族。名单待核实。');
  const title = season ? (options.history ? '历史资料 · ' : '') + season.season : '当季名单待更新';
  const note =
    (season ? '名单更新 ' + season.updated : '查询日期 ' + today) +
    ' · ' +
    (options.nest ? (options.stale ? '目录缓存 · ' : '异色目录 ') + (options.nest.metadata?.source_version ?? '版本未知') : '本地蛋组');
  const text = [
    title,
    note,
    ...timeline,
    ...(!season && today >= '2026-12-31' ? ['https://www.taptap.cn/moment/885939002702562275'] : []),
    ...rows.map(r => [r.limited ? '限定' : '其他', r.name, r.groups, r.breed].join(' · '))
  ].join('\n');

  return { title, note, rows, timeline, text };
}
export const archiveId = archive.season.split(' ')[0];
export async function shinyReport(user: string, history = false) {
  const [config, catalog, activities] = await Promise.all([
    readRocomConfig(),
    nestData(),
    history ? undefined : fetchActivitiesInfo(false, user).catch(() => undefined)
  ]);
  const events = activities
    ? extractActivities(activities)
        .filter(a => a.name.includes('大量出没') && a.start_ts > 0 && a.end_ts > 0)
        .map(a => ({ name: a.name, start: day(a.start_ts), end: day(a.end_ts) }))
    : [];

  return seasonReport({ config: config.shiny_season, now: Date.now(), ...catalog, events, history });
}
