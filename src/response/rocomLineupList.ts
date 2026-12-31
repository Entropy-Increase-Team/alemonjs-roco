import { sendNotice } from '@src/model/reply';
import { nav, pages, choiceGroup } from '@src/model/bubbles';
import { waiting, reply } from '@src/model/reply';
import RocomLineupCard from '@src/img/views/RocomLineupCard';
import { buildRocomLineupListText, getRocomLineupList } from '@src/model/rocomLineup';
import { getWeGameUserContext } from '@src/model/wegameAccount';
import { Format, useEvent, useMessage, useRoute } from 'alemonjs';
import { renderComponentIsHtmlToBuffer } from '@src/model/renderCard';

export default async () => {
  const [event] = useEvent({
    selects: ['private.message.create', 'message.create', 'interaction.create', 'private.interaction.create']
  });
  const [route] = useRoute();
  const [message] = useMessage();
  const format = Format.create();
  const md = Format.createMarkdown();
  const { args: rawArgs, choices } = choiceGroup(route.rawArgs.join(' '));

  const finish = waiting(message, '正在查询，请稍候…');

  try {
    const context = getWeGameUserContext(event);
    const result = await getRocomLineupList(context, rawArgs);

    await reply(
      message,
      buildRocomLineupListText(result),
      () =>
        renderComponentIsHtmlToBuffer(RocomLineupCard, {
          data: {
            mode: 'list',
            category: result.category,
            pageNo: result.pageNo,
            totalPages: result.totalPages,
            lineups: result.lineups
          }
        }),
      [
        ...pages(('/洛克阵容 ' + result.category).trim(), result.pageNo, Math.min(50, result.totalPages)),
        ...choices(
          '/洛克阵容 ' + [result.category, result.pageNo].filter(Boolean).join(' '),
          result.lineups.map((p, i) => ['阵容 ' + (i + 1), '/洛克查看阵容 ' + p.id + ' 返回 ' + [result.category, result.pageNo].filter(Boolean).join(' ')])
        ),
        ['解析阵容', '/洛克阵容解析 '],
        ...nav('战绩', '查询帮助')
      ]
    );
  } catch (error) {
    md.addText(`查询阵容失败：${error instanceof Error ? error.message : '未知错误'}`);
    format.addMarkdown(md);
    await sendNotice(message, format, [
      ['查询帮助', '/洛克查询帮助'],
      ['首页', '/洛克帮助']
    ]);
  } finally {
    finish();
  }
};
