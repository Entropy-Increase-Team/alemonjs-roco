import axios from 'axios';
import { originalArticle, CATEGORY_TAG_MAP, fetchAnnouncementDetail, fetchAnnouncements } from '@src/data/announcement';
import AnnouncementCard from '@src/img/views/AnnouncementCard';
import AnnouncementDetailCard, { newsPages } from '@src/img/views/AnnouncementDetailCard';
import { reply } from '@src/model/reply';
import { renderComponentIsHtmlToBuffer } from '@src/model/renderCard';

const snapshots = new Map<string, { ids: number[]; expires: number }>();

export function parseAnnouncementArgs(suffix: string) {
  const m = /^(最新|公告|资讯|活动)?\s*(?:(?:第?(\d+)页)|(?:ID(\d+)|(\d+))(?:\s+第?(\d+)页)?)?$/iu.exec(suffix.trim());

  if (!m || m.slice(2).some(n => n !== undefined && (!Number.isSafeInteger(Number(n)) || Number(n) < 1)))
    throw new Error('用法 /洛克公告 活动 第2页 或 /洛克公告 活动 1');

  return { tab: m[1] ?? '最新', page: Number(m[2] ?? 1), id: Number(m[3] ?? 0), idx: Number(m[4] ?? 0), part: Number(m[5] ?? 1) };
}
export async function announce(
  message: Parameters<typeof reply>[0],
  scope: string,
  suffix: string,
  api = { fetchAnnouncements, fetchAnnouncementDetail },
  subscription = ['订阅公告', '/洛克订阅公告 ']
) {
  const original = suffix.match(/^(?:公告|最新|资讯|活动)?\s*ID([1-9]\d{0,14})\s+原文$/i);

  if (original) {
    await reply(message, originalArticle(Number(original[1])), undefined, [
      ['公告列表', '/洛克公告'],
      ['阅读公告', '/洛克公告 ID' + original[1]]
    ]);

    return;
  }
  const { tab, page, idx, id, part } = parseAnnouncementArgs(suffix);
  const key = JSON.stringify([scope, tab]);
  const cmd = '/洛克公告 ' + tab + ' ';
  const tag = CATEGORY_TAG_MAP[tab];

  if (!idx && !id) {
    const { items, totalPages } = await api.fetchAnnouncements(tag, page);

    if (page > Math.max(1, totalPages)) throw new Error('公告共 ' + totalPages + ' 页');
    if (!items.length) {
      await reply(message, '当前分类暂无公告', undefined, [
        ['全部公告', '/洛克公告'],
        ['活动日历', '/洛克日历']
      ]);

      return;
    }
    const buttons = items.map((item, i) => ['第' + (i + 1) + '条', cmd + 'ID' + item.id]);

    if (page > 1) buttons.push(['上一页', cmd + '第' + (page - 1) + '页']);
    if (page < totalPages) buttons.push(['下一页', cmd + '第' + (page + 1) + '页']);
    buttons.push(['活动', '/洛克公告 活动'], ['周更新', '/洛克周更新'], subscription);
    const sent = await reply(
      message,
      [tab + ' 第' + page + '页', ...items.map((x, i) => i + 1 + '. ' + x.title + ' ID' + x.id)].join('\n'),
      () => renderComponentIsHtmlToBuffer(AnnouncementCard, { data: { announcements: items, activeTab: tab, page, totalPages } }),
      buttons
    );

    if (sent) {
      snapshots.delete(key);
      if (snapshots.size >= 500) snapshots.delete(snapshots.keys().next().value!);
      snapshots.set(key, { ids: items.map(x => x.id), expires: Date.now() + 15 * 60000 });
    }

    return;
  }
  const snapshot = snapshots.get(key);

  if (!id && snapshot && snapshot.expires < Date.now()) throw new Error('列表已过期，请重新发送 ' + cmd);
  const target = id || (snapshot ? snapshot.ids[idx - 1] : (await api.fetchAnnouncements(tag)).items[idx - 1]?.id);

  if (!target) throw new Error('本页没有该序号，请重新查看 ' + cmd);
  const detail = await api.fetchAnnouncementDetail(target);
  const pages = newsPages(detail.content);

  if (part > pages.length) throw new Error('正文共 ' + pages.length + ' 页');
  const buttons = [['公告列表', cmd.trim()]];
  const prefix = cmd + 'ID' + target + ' 第';

  if (part > 1) buttons.push(['上篇内容', prefix + (part - 1) + '页']);
  if (part < pages.length) buttons.push(['继续阅读', prefix + (part + 1) + '页']);
  if (part + 5 <= pages.length) buttons.push(['后 5 页', prefix + (part + 5) + '页']);
  buttons.push(['活动日历', '/洛克日历'], subscription);
  await reply(
    message,
    [detail.title, part + '/' + pages.length, pages[part - 1].text].filter(Boolean).join('\n'),
    async () => {
      const url = pages[part - 1].url;
      let image: string | undefined;

      if (url) {
        const response = await axios.get<Buffer>(url, { responseType: 'arraybuffer', timeout: 9000, maxContentLength: 8 * 1024 * 1024, maxRedirects: 0 });
        const mime = String(response.headers['content-type']).split(';')[0];

        if (!/^image\/(png|jpeg|webp)$/.test(mime) || !response.data.length) return false;
        image = 'data:' + mime + ';base64,' + response.data.toString('base64');
      }

      return renderComponentIsHtmlToBuffer(AnnouncementDetailCard, { data: { detail, tab, idx, part, image } });
    },
    buttons,
    originalArticle(target)
  );
}
