import { useEvent, useMessage, useRoute } from 'alemonjs';
import { reply } from '@src/model/reply';
import { panel } from '@src/model/panel';
import { getWeGameUserContext } from '@src/model/wegameAccount';
import PanelCard from '@src/img/views/PanelCard';
import { renderComponentIsHtmlToBuffer } from 'jsxp';
export default async () => {
  const [event] = useEvent({ selects: ['private.message.create', 'message.create', 'interaction.create', 'private.interaction.create'] });
  const [message] = useMessage();
  const [route] = useRoute();

  try {
    const data = await panel(getWeGameUserContext(event), route.rawArgs.join(' '));

    await reply(message, data.text, data.rows.length ? () => renderComponentIsHtmlToBuffer(PanelCard, { data }) : undefined, data.buttons);
  } catch (error) {
    await reply(message, error instanceof Error ? error.message : '查询面板失败');
  }
};
