import { sendNotice } from '@src/model/reply';
import { nav } from '@src/model/bubbles';
import { waiting, reply } from '@src/model/reply';
import { buildRocomRecordCardData, buildRocomRecordText, getRocomRecord } from '@src/model/rocomExtraQuery';
import RocomRecordCard from '@src/img/views/RocomRecordCard';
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

  const rawArgs = route.rawArgs.join(' ').trim();

  const finish = waiting(message, '正在查询，请稍候…');

  try {
    const context = getWeGameUserContext(event);
    const result = await getRocomRecord(context, rawArgs);

    await reply(
      message,
      buildRocomRecordText(result),
      result.battles.length
        ? () =>
            renderComponentIsHtmlToBuffer(RocomRecordCard, {
              data: buildRocomRecordCardData(result)
            })
        : undefined,
      [
        ...(result.pageNo > 1 ? [['上一页', '/洛克战绩 ' + (result.pageNo - 1)]] : []),
        ...(!result.finish && result.battles.length ? [['下一页', '/洛克战绩 ' + (result.pageNo + 1)]] : []),
        ...nav('阵容', '档案'),
        ['刷新', ('/洛克战绩 ' + rawArgs).trim()]
      ]
    );
  } catch (error) {
    md.addText(`查询大赛战绩失败：${error instanceof Error ? error.message : '未知错误'}`);
    format.addMarkdown(md);
    await sendNotice(message, format, [
      ['查询帮助', '/洛克查询帮助'],
      ['首页', '/洛克帮助']
    ]);
  } finally {
    finish();
  }
};
