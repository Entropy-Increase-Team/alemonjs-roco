import ActiveDate from '@src/img/views/ActiveDate';
import { buildActivityCalendarCardData, buildActivityCalendarText, fetchActivitiesInfo } from '@src/model/rocomActivities';
import { getWeGameUserContext } from '@src/model/wegameAccount';
import { Format, useEvent, useMessage } from 'alemonjs';
import { renderComponentIsHtmlToBuffer } from 'jsxp';
export default async () => {
  const [message] = useMessage();
  const [event] = useEvent({ selects: ['private.message.create', 'message.create', 'interaction.create', 'private.interaction.create'] });
  const payload = await fetchActivitiesInfo(false, getWeGameUserContext(event).userIdentifier).catch(() => null);
  const img = await renderComponentIsHtmlToBuffer(ActiveDate, { data: payload ? buildActivityCalendarCardData(payload) : undefined }).catch(() => false);
  const format = Format.create();

  if (Buffer.isBuffer(img) && img.length) format.addImage(img);
  else format.addText(payload ? buildActivityCalendarText(payload) : '活动暂时无法加载，请稍后发送 /洛克日历 重试。');

  return message.send({ format });
};
