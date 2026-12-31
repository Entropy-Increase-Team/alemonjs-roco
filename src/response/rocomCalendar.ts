import { sendNotice } from '@src/model/reply';
import { nav } from '@src/model/bubbles';
import { waiting, reply } from '@src/model/reply';
import RocomActivityCalendarCard from '@src/img/views/RocomActivityCalendarCard';
import { buildActivityCalendarCardData, buildActivityCalendarText, fetchActivitiesInfo } from '@src/model/rocomActivities';
import { getWeGameUserContext } from '@src/model/wegameAccount';
import { Format, useEvent, useMessage } from 'alemonjs';
import { renderComponentIsHtmlToBuffer } from '@src/model/renderCard';

export default async () => {
  const [event] = useEvent({
    selects: ['private.message.create', 'message.create', 'interaction.create', 'private.interaction.create']
  });
  const [message] = useMessage();
  const format = Format.create();
  const md = Format.createMarkdown();

  const finish = waiting(message, '正在查询，请稍候…');

  try {
    const context = getWeGameUserContext(event);
    const payload = await fetchActivitiesInfo(false, context.userIdentifier);
    const cardData = buildActivityCalendarCardData(payload);

    await reply(message, buildActivityCalendarText(payload), () => renderComponentIsHtmlToBuffer(RocomActivityCalendarCard, { data: cardData }), [
      ['活动公告', '/洛克公告 活动'],
      ...nav('周更新', '赛季异色')
    ]);
  } catch (error) {
    md.addText(`活动日历查询失败：${error instanceof Error ? error.message : '未知错误'}`);
    format.addMarkdown(md);
    await sendNotice(message, format, [
      ['查询帮助', '/洛克查询帮助'],
      ['首页', '/洛克帮助']
    ]);
  } finally {
    finish();
  }
};
