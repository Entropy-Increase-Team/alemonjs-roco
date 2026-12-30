import { sendNotice } from '@src/model/reply';
import { nav, sheet, pages } from '@src/model/bubbles';
import { waiting } from '@src/model/reply';
import { buildMyPostsText, fetchMyEggExchanges } from '@src/model/rocomEggExchange';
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
    const context = getWeGameUserContext(event);
    const data = await fetchMyEggExchanges(context.userIdentifier);
    const all = Array.isArray(data.items) ? (data.items as Array<Record<string, unknown>>) : [];

    const page = Number(route.rawArgs[0] ?? 1);
    const total = Math.max(1, Math.ceil(all.length / 5));

    if (!Number.isInteger(page) || page < 1 || page > total) throw new Error('我的换蛋帖共 ' + total + ' 页');
    const items = all.slice((page - 1) * 5, page * 5);

    await sheet(message, '我的换蛋帖', (total > 1 ? page + '/' + total + ' 页\n' : '') + buildMyPostsText(items), [
      ...pages('/洛克我的换蛋帖', page, total),
      ...nav('换蛋广场', '我的换蛋订阅'),
      ['发布帖子', '/洛克发布换蛋帖 '],
      ...items.flatMap((p, i) =>
        !/^[\w-]+$/.test(String(p.post_id ?? ''))
          ? []
          : [
              ['审核 ' + (i + 1), '/洛克换蛋审核 ' + p.post_id],
              ['关闭 ' + (i + 1), '/洛克关闭换蛋帖 ' + p.post_id + ' ']
            ]
      )
    ]);
  } catch (error) {
    md.addText(`查询我的换蛋帖失败：${error instanceof Error ? error.message : '未知错误'}`);
    format.addMarkdown(md);
    await sendNotice(message, format, [
      ['精灵帮助', '/洛克精灵帮助'],
      ['首页', '/洛克帮助']
    ]);
  } finally {
    finish();
  }
};
