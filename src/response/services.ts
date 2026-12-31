import { nav } from '@src/model/bubbles';
import { useEvent, useRoute, useMessage, type EventsEnum } from 'alemonjs';
import { getWeGameUserContext } from '@src/model/wegameAccount';
import { reply, waiting } from '@src/model/reply';
import { serviceQuery } from '@src/model/services';
import ServiceCard from '@src/img/views/ServiceCard';
import { renderComponentIsHtmlToBuffer } from '@src/model/renderCard';
export default async (e: EventsEnum) => {
  const [event] = useEvent({ selects: ['private.message.create', 'message.create', 'interaction.create', 'private.interaction.create'] });
  const [route] = useRoute();
  const [message] = useMessage();
  const command = e.MessageText?.trim().split(/\s+/)[0] ?? '';
  const title = (['异色榜', '炫彩榜', '商店', '好友关系', '学生'] as const).find(t => command.endsWith(t));

  if (!title) return;
  const finish = waiting(message, '正在查询，请稍候…');

  try {
    const data = await serviceQuery(getWeGameUserContext(event), title, route.rawArgs.join(' '));

    await reply(
      message,
      data.text,
      data.rows.length && !(title === '好友关系' && data.rows.length <= 2) ? () => renderComponentIsHtmlToBuffer(ServiceCard, { data }) : undefined,
      [...data.buttons, ...nav('查询帮助')]
    );
  } catch (error) {
    await reply(message, error instanceof Error ? error.message : '查询失败');
  } finally {
    finish();
  }
};
