import { encyclopedia } from '@src/model/encyclopedia';
import { reply } from '@src/model/reply';
import { useRoute, useMessage } from 'alemonjs';
import { renderComponentIsHtmlToBuffer } from 'jsxp';
import EncyclopediaCard from '@src/img/views/EncyclopediaCard';
export default async () => {
  const [route] = useRoute();
  const [message] = useMessage();

  try {
    const data = await encyclopedia(route.rawArgs.join(' '));

    await reply(message, data.text, data.rows.length ? () => renderComponentIsHtmlToBuffer(EncyclopediaCard, { data }) : undefined, data.buttons);
  } catch (error) {
    await reply(message, error instanceof Error ? error.message : '百科查询失败');
  }
};
