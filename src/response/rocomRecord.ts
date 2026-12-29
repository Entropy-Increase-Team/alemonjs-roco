import { reply } from '@src/model/reply';
import { buildRocomRecordCardData, buildRocomRecordText, getRocomRecord } from '@src/model/rocomExtraQuery';
import RocomRecordCard from '@src/img/views/RocomRecordCard';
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
    statusMarkdown.addText('正在查询闪耀大赛战绩，请稍后...');
    statusFormat.addMarkdown(statusMarkdown);
    void message.send({ format: statusFormat });

    const context = getWeGameUserContext(event);
    const result = await getRocomRecord(context, rawArgs);

    if (
      await reply(message, undefined, () =>
        renderComponentIsHtmlToBuffer(RocomRecordCard, {
          data: buildRocomRecordCardData(result)
        })
      )
    )
      return;

    md.addText(buildRocomRecordText(result));
    format.addMarkdown(md);
    await message.send({ format });
  } catch (error) {
    md.addText(`查询大赛战绩失败：${error instanceof Error ? error.message : '未知错误'}`);
    format.addMarkdown(md);
    await message.send({ format });
  }
};
