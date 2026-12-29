import { reply } from '@src/model/reply';
import RocomLineupCard from '@src/img/views/RocomLineupCard';
import { buildRocomLineupListText, getRocomLineupList } from '@src/model/rocomLineup';
import { getWeGameUserContext } from '@src/model/wegameAccount';
import { Format, useEvent, useMessage, useRoute } from 'alemonjs';
import { renderComponentIsHtmlToBuffer } from 'jsxp';

export default async () => {
  const [event] = useEvent({
    selects: ['private.message.create', 'message.create', 'interaction.create', 'private.interaction.create']
  });
  const [route] = useRoute();
  const [message] = useMessage();
  const statusFormat = Format.create();
  const statusMarkdown = Format.createMarkdown();
  const format = Format.create();
  const md = Format.createMarkdown();
  const rawArgs = route.rawArgs.join(' ').trim();

  try {
    statusMarkdown.addText('正在查询阵容助手，请稍后...');
    statusFormat.addMarkdown(statusMarkdown);
    void message.send({ format: statusFormat });

    const context = getWeGameUserContext(event);
    const result = await getRocomLineupList(context, rawArgs);

    if (
      await reply(message, undefined, () =>
        renderComponentIsHtmlToBuffer(RocomLineupCard, {
          data: {
            mode: 'list',
            category: result.category,
            pageNo: result.pageNo,
            totalPages: result.totalPages,
            lineups: result.lineups
          }
        })
      )
    )
      return;

    md.addText(buildRocomLineupListText(result));
    format.addMarkdown(md);
    await message.send({ format });
  } catch (error) {
    md.addText(`查询阵容失败：${error instanceof Error ? error.message : '未知错误'}`);
    format.addMarkdown(md);
    await message.send({ format });
  }
};
