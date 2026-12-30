import { sendDirect } from './direct';
import { randomUUID } from 'node:crypto';
import { pushCard } from './bubbles';
import { fetchAnnouncements, originalArticle, CATEGORY_TAG_MAP } from '@src/data/announcement';
import { buildDataStoreKey } from '@src/constants/storeKeys';
import { getRocomHome, buildRocomHomeCardData, pickHomePayload } from './rocomExtraQuery';
import { readRuntimeStore, writeRuntimeStore } from './runtimeStore';
import { serialQueue, singleFlight } from './tasks';
import { accepted } from './reply';

type Scope = { destination?: string; bot: string; platform: string; target: string; private: boolean; user: string };
type Topic = '公告' | '菜园' | '灵感';
type Notice = { id: string; text: string };
type Sub = Scope & { version: string; topic: Topic; uid: string; cursor: string; seen: string[]; pending: Notice[]; last: string; failure: string };
type State = Record<string, Sub>;
type Repo = { load: () => Promise<State>; save: (state: State) => Promise<void> };
const key = buildDataStoreKey('json', 'rocom', 'reminders');
const file = 'rocom-reminders.json';
const storage: Repo = { load: () => readRuntimeStore<State>(key, file, {}), save: state => writeRuntimeStore(key, file, state) };
const channel = (s: Scope) => [s.platform, s.bot, s.private, s.target];

export function reminderScope(e: Record<string, unknown>): Scope {
  const privateChat = String(e.name).startsWith('private.');
  const user = String(e.UserId ?? '');
  const bot = String(e.BotId ?? '');
  const target = privateChat ? user : String(e.GroupId || e.ChannelId || '');

  if (!user || !bot || !target) throw new Error('无法确定提醒接收会话');

  return { destination: String((privateChat ? e.OpenId : e.SpaceId) ?? ''), bot, user, private: privateChat, target, platform: String(e.Platform ?? '') };
}
function parseTarget(scope: Scope, input: string) {
  const m = /^(公告|菜园|灵感)(?:\s+(\d{1,24}))?$/.exec(input.trim());

  if (!m || (m[1] === '公告') === Boolean(m[2])) throw new Error('用法：公告、菜园 UID 或 灵感 UID');
  const topic = m[1] as Topic;
  const uid = m[2] ?? '';
  const id = JSON.stringify([...channel(scope), topic, uid]);

  return { id, topic, uid };
}
export async function catchUp(cursor: string, list = fetchAnnouncements) {
  const seen = new Set<string>();
  const pending: Notice[] = [];
  let pages = 1;
  let expected = 0;

  for (let page = 1; page <= pages; page++) {
    const result = await list(CATEGORY_TAG_MAP.最新, page, 10);

    if (page === 1) {
      pages = result.totalPages;
      expected = result.total;
    }
    if (result.total !== expected || pages !== Math.ceil(expected / 10) || result.items.length !== Math.min(10, expected - (page - 1) * 10))
      throw new Error('公告分页不完整');
    if (!result.items.length || !Number.isInteger(pages) || pages < 1 || result.totalPages !== pages) throw new Error('公告分页不完整');
    for (const article of result.items) {
      const id = String(article.id);

      if (!Number.isSafeInteger(article.id) || article.id <= 0 || seen.has(id)) throw new Error('公告列表发生变化');
      if (id === cursor) return pending.reverse();
      seen.add(id);
      pending.push({ id, text: ['王国公告 · ' + article.date, article.title, originalArticle(article.id), '/洛克公告 ID' + id].join('\n') });
      if (!cursor) return pending;
    }
  }
  throw new Error('未找到上次公告，保留进度');
}
export function homeNotices(payload: Record<string, unknown>, uid: string, topic: Topic) {
  const info = pickHomePayload(payload);
  const actual = info.uin ?? info.uid ?? payload.uin ?? payload.uid;

  if (actual && String(actual) !== uid) throw new Error('家园角色不匹配');
  const cell = (info.friend_cell_home_brief_info ?? info.cell_info ?? {}) as Record<string, unknown>;
  const plants = cell.home_plant_info as Record<string, unknown> | undefined;
  const pets = cell.home_pet_info as Record<string, unknown> | undefined;
  const fields = topic === '菜园' ? [info.home_plants, plants?.home_plant_land_list] : [info.home_pets, cell.home_pets, pets?.home_pet_list];

  if (!fields.some(Array.isArray)) throw new Error('家园记录不完整');
  const data = buildRocomHomeCardData(payload, uid);
  const events =
    topic === '菜园'
      ? data.gardenPlots.filter(p => p.stateType === 'ready').map(p => ({ id: p.eventId, text: '地块 ' + p.landIndex + ' · ' + p.plantName + ' 已成熟' }))
      : data.indoorPets.filter(p => p.statusClass === 'ready').map(p => ({ id: p.eventId, text: p.name + ' 灵感已完成' }));

  return [...new Map(events.map(e => [e.id, e])).values()];
}
async function deliver(sub: Sub, text: string, active: () => Promise<boolean> = () => Promise.resolve(true)) {
  const deliverCard = await pushCard(sub.topic === '公告' ? '公告更新' : sub.topic === '菜园' ? '菜园提醒' : '灵感提醒', text);
  const buttons =
    sub.topic === '公告'
      ? [['查看公告', '/洛克公告 ID' + sub.pending[0].id]]
      : [
          ['查看家园', '/洛克家园 ' + sub.uid],
          ['家园精灵', '/洛克家园精灵 ' + sub.uid]
        ];

  buttons.push(['提醒列表', '/洛克提醒列表']);
  if (!(await active())) return true;
  const result = await deliverCard(format => sendDirect(sub, format, buttons), active);

  return accepted(result);
}
async function home(sub: Scope & { uid: string }) {
  const data = await getRocomHome({ userIdentifier: sub.user, userKey: [sub.platform, sub.bot, sub.user].join(':') }, sub.uid);

  return data.rawPayload;
}
export function reminderService(repo: Repo, send = deliver, news = catchUp, fetchHome = home) {
  const queue = serialQueue();
  const change = <T>(job: (store: State) => T) =>
    queue(async () => {
      const state = await repo.load();
      const result = job(state);

      await repo.save(state);

      return result;
    });
  const set = async (scope: Scope, input: string, enable: boolean, master = false) => {
    const { id, topic, uid } = parseTarget(scope, input);

    if (enable && (await repo.load())[id]) return '当前会话已订阅，保留原进度';
    const baseline = enable && topic === '公告' ? (await news(''))[0]?.id : '';

    if (enable && topic === '公告' && !baseline) throw new Error('无法读取公告基线，请稍后重试');

    return change(store => {
      const old = store[id];

      if (!enable) {
        if (!old) return '当前会话没有这项订阅';
        if (old.user !== scope.user && !master) throw new Error('仅订阅人或机器人主人可以取消');
        Reflect.deleteProperty(store, id);

        return '已取消' + input + '提醒';
      }
      if (old) return '当前会话已订阅，保留原进度';
      store[id] = { ...scope, uid, topic, version: randomUUID(), cursor: baseline, seen: [], pending: [], last: '', failure: '' };

      return '已订阅' + input + (topic === '公告' ? '，仅推送新公告' : '，每 5 分钟检查一次');
    });
  };
  const subscriptions = async (scope: Scope) => Object.values(await repo.load()).filter(s => JSON.stringify(channel(s)) === JSON.stringify(channel(scope)));
  const menu = async (scope: Scope, master: boolean) => {
    const rows = await subscriptions(scope);
    const keys: string[][] = [];

    for (const topic of ['公告', '菜园', '灵感']) {
      const matches = rows.filter(s => s.topic === topic);

      if (topic !== '公告' || !matches.length) keys.push(['订阅' + topic, '/洛克订阅' + topic + ' ']);
      for (const row of matches.filter(s => master || s.user === scope.user).slice(0, 5)) {
        keys.push(['取消' + topic + (row.uid ? ' ' + row.uid : ''), ('/洛克取消订阅' + topic + ' ' + row.uid).trimEnd() + ' ']);
      }
    }

    return keys;
  };
  const list = async (scope: Scope) => {
    const rows = await subscriptions(scope);

    return rows.length
      ? rows
          .map(s => [s.topic, s.uid, s.last ? '最近检查 ' + s.last : '待首次检查', '待发送 ' + s.pending.length, s.failure].filter(Boolean).join(' · '))
          .join('\n')
      : '当前会话暂无公告、菜园或灵感提醒';
  };
  const poll = singleFlight(async () => {
    const entries = Object.entries(await repo.load());
    const homes = new Map<string, ReturnType<typeof home>>();
    const notices = new Map<string, Promise<Notice[]>>();

    for (const [id, sub] of entries) {
      const update = (patch: Partial<Sub>) =>
        change(store => {
          if (store[id]?.version !== sub.version) return false;
          Object.assign(store[id], patch);
          Object.assign(sub, patch);

          return true;
        });
      let failure = '读取失败';

      try {
        if (sub.topic === '公告') {
          if (!sub.pending.length) {
            let batch = notices.get(sub.cursor);

            if (!batch) {
              batch = news(sub.cursor);
              notices.set(sub.cursor, batch);
            }
            const pending = await batch;

            if (pending.length && !(await update({ pending }))) continue;
          }
        } else {
          const homeKey = JSON.stringify([sub.platform, sub.bot, sub.user, sub.uid]);
          let data = homes.get(homeKey);

          if (!data) {
            data = fetchHome(sub);
            homes.set(homeKey, data);
          }
          const events = homeNotices(await data, sub.uid, sub.topic);
          const active = events.map(e => e.id);
          const seen = sub.seen.filter(k => active.includes(k));
          const pending = events.filter(e => !seen.includes(e.id));

          if (!(await update({ seen, pending }))) continue;
        }
        failure = '平台未确认发送';
        while (sub.pending.length) {
          const first = sub.pending[0];
          const isNews = sub.topic === '公告';
          const text = isNews ? first.text : ['家园提醒 · UID ' + sub.uid, ...sub.pending.map(e => e.text), '/洛克家园 ' + sub.uid].join('\n');

          // 前面会话的发送可能耗时，不能沿用轮询开始时的订阅版本。
          if (!(await queue(async () => (await repo.load())[id]?.version === sub.version))) break;
          if (!(await send(sub, text, () => queue(async () => (await repo.load())[id]?.version === sub.version)))) throw new Error(failure);
          const patch = isNews ? { cursor: first.id, pending: sub.pending.slice(1) } : { seen: [...sub.seen, ...sub.pending.map(e => e.id)], pending: [] };

          if (!(await update(patch))) break;
        }
        await update({ last: new Date().toISOString(), failure: '' });
      } catch {
        await update({ failure });
      }
    }
  });
  const status = async () => {
    const entries = Object.values(await repo.load());

    return { total: entries.length, pending: entries.reduce((n, s) => n + s.pending.length, 0), failed: entries.filter(s => s.failure === '读取失败').length };
  };

  return { list, menu, set, poll, status };
}
export const reminders = reminderService(storage);
