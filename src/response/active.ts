import { nav } from '@src/model/bubbles';
import { reply } from '@src/model/reply';
import ActiveDate from '@src/img/views/ActiveDate';
import { buildActivityCalendarCardData, buildActivityCalendarText, fetchActivitiesInfo } from '@src/model/rocomActivities';
import { getWeGameUserContext } from '@src/model/wegameAccount';
import { useEvent, useMessage } from 'alemonjs';
import { renderComponentIsHtmlToBuffer } from '@src/model/renderCard';
export default async () => {
  const [message] = useMessage();
  const [event] = useEvent({ selects: ['private.message.create', 'message.create', 'interaction.create', 'private.interaction.create'] });
  const payload = await fetchActivitiesInfo(false, getWeGameUserContext(event).userIdentifier).catch(() => null);

  await reply(
    message,
    payload ? buildActivityCalendarText(payload) : '活动暂时无法加载，请稍后发送 /洛克日历 重试。',
    () => renderComponentIsHtmlToBuffer(ActiveDate, { data: payload ? buildActivityCalendarCardData(payload) : undefined }),
    [['活动公告', '/洛克公告 活动'], ...nav('周更新', '赛季异色')]
  );
};
