import { reply } from '@src/model/reply';
import RocomActivityCalendarCard from '@src/img/views/RocomActivityCalendarCard';
import { buildActivityCalendarCardData, buildActivityCalendarText, fetchActivitiesInfo } from '@src/model/rocomActivities';
import { getWeGameUserContext } from '@src/model/wegameAccount';
import { Format, useEvent, useMessage } from 'alemonjs';
import { renderComponentIsHtmlToBuffer } from 'jsxp';

export default async () => {
  const [event] = useEvent({
    selects: ['private.message.create', 'message.create', 'interaction.create', 'private.interaction.create']
  });
  const [message] = useMessage();
  const statusFormat = Format.create();
  const statusMarkdown = Format.createMarkdown();
  const format = Format.create();
  const md = Format.createMarkdown();

  try {
    statusMarkdown.addText('正在查询活动日历...');
    statusFormat.addMarkdown(statusMarkdown);
    void message.send({ format: statusFormat });

    const context = getWeGameUserContext(event);
    const payload = await fetchActivitiesInfo(false, context.userIdentifier);
    const cardData = buildActivityCalendarCardData(payload);

    if (await reply(message, undefined, () => renderComponentIsHtmlToBuffer(RocomActivityCalendarCard, { data: cardData }))) return;

    md.addText(buildActivityCalendarText(payload));
    format.addMarkdown(md);
    await message.send({ format });
  } catch (error) {
    md.addText(`活动日历查询失败：${error instanceof Error ? error.message : '未知错误'}`);
    format.addMarkdown(md);
    await message.send({ format });
  }
};
