import { sendNotice } from '@src/model/reply';
import { sheet, pages } from '@src/model/bubbles';
import { waiting } from '@src/model/reply';

import { buildExchangeListText, fetchEggExchanges, parseExchangePageArg } from '@src/model/rocomEggExchange';
import { getWeGameUserContext } from '@src/model/wegameAccount';
import { Format, useEvent, useMessage, useRoute } from 'alemonjs';

export default async () => {
  const [event] = useEvent({
    selects: ['private.message.create', 'message.create', 'interaction.create', 'private.interaction.create']
  });
  const [message] = useMessage();
  const [route] = useRoute();
  const format = Format.create();
  const md = Format.createMarkdown();

  const finish = waiting(message, '正在查询，请稍候…');

  try {
    const pageNo = parseExchangePageArg(String(route.rawArgs ?? ''));

    const context = getWeGameUserContext(event);
    const data = await fetchEggExchanges(pageNo, context.userIdentifier);
    const items = Array.isArray(data.items) ? (data.items as Array<Record<string, unknown>>) : [];

    if (items.length === 0) {
      await sheet(message, '暂无结果', pageNo > 1 ? '该页没有更多换蛋帖了' : '当前换蛋广场暂无帖子', [
        ['发布帖子', '/洛克发布换蛋帖 '],
        ['刷新', '/洛克换蛋广场'],
        ['我的帖子', '/洛克我的换蛋帖']
      ]);

      return;
    }

    const pageInfo = {
      page_no: Number(data.page_no) || pageNo,
      total_pages: Number(data.total_pages) || 1,
      total: Number(data.total) || items.length
    };

    await sheet(message, '换蛋广场', buildExchangeListText(items, pageInfo), [
      ...pages('/洛克换蛋广场', pageInfo.page_no, pageInfo.total_pages),
      ['我的帖子', '/洛克我的换蛋帖'],
      ['我的订阅', '/洛克我的换蛋订阅'],
      ['发布帖子', '/洛克发布换蛋帖 '],
      ['订阅换蛋', '/洛克订阅换蛋 '],
      ['刷新', '/洛克换蛋广场 ' + pageInfo.page_no]
    ]);
  } catch (error) {
    md.addText(`换蛋广场查询失败：${error instanceof Error ? error.message : '未知错误'}`);
    format.addMarkdown(md);
    await sendNotice(message, format, [
      ['精灵帮助', '/洛克精灵帮助'],
      ['首页', '/洛克帮助']
    ]);
  } finally {
    finish();
  }
};
