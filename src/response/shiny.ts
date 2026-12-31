import { useEvent, useRoute, useMessage } from 'alemonjs';
import { reply } from '@src/model/reply';
import { getWeGameUserContext } from '@src/model/wegameAccount';
import { shinyReport, archiveId } from '@src/model/shiny';
import { renderComponentIsHtmlToBuffer } from '@src/model/renderCard';
import ShinyCard from '@src/img/views/ShinyCard';
export default async () => {
  const [event] = useEvent({ selects: ['private.message.create', 'message.create', 'interaction.create', 'private.interaction.create'] });
  const [route] = useRoute();
  const [message] = useMessage();
  const args = route.rawArgs.join(' ').trim();

  if (args && args.toUpperCase() !== archiveId) {
    await reply(message, '发送 /洛克赛季异色 查询当季，或追加 ' + archiveId + ' 查看历史资料');

    return;
  }
  const data = await shinyReport(getWeGameUserContext(event).userIdentifier, Boolean(args));

  await reply(message, data.text, () => renderComponentIsHtmlToBuffer(ShinyCard, { data }), [
    ['周更新', '/洛克周更新'],
    ['日历', '/洛克日历'],
    args ? ['当季', '/洛克赛季异色'] : ['历史 ' + archiveId, '/洛克赛季异色 ' + archiveId]
  ]);
};
