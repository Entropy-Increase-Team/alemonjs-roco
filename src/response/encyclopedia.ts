import { encyclopedia } from '@src/model/encyclopedia';
import { reply, waiting } from '@src/model/reply';
import { useRoute, useMessage } from 'alemonjs';
import { renderComponentIsHtmlToBuffer } from '@src/model/renderCard';
import EncyclopediaCard from '@src/img/views/EncyclopediaCard';
export default async () => {
  const [route] = useRoute();
  const [message] = useMessage();

  const finish = waiting(message, '正在查询，请稍候…');

  try {
    const data = await encyclopedia(route.rawArgs.join(' '));

    await reply(message, data.text, data.rows.length ? () => renderComponentIsHtmlToBuffer(EncyclopediaCard, { data }) : undefined, [
      ...data.buttons,
      ['图鉴帮助', '/洛克图鉴帮助']
    ]);
  } catch (error) {
    await reply(message, error instanceof Error ? error.message : '百科查询失败');
  } finally {
    finish();
  }
};
