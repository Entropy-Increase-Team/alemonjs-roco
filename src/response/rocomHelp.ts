import { reply } from '@src/model/reply';
import Help from '@src/img/views/Help';
import { guide } from '@src/model/guide';
import { useMessage, type EventsEnum } from 'alemonjs';
import { renderComponentIsHtmlToBuffer } from '@src/model/renderCard';

export default async (e: EventsEnum) => {
  const [message] = useMessage();
  const { data, text, buttons } = await guide(
    /洛克登[录陆]$/.test(e.MessageText?.trim() ?? '') ? '账号' : (e.MessageText?.trim().match(/(账号|精灵|图鉴|查询|订阅|管理|完整)帮助$/)?.[1] ?? '')
  );

  await reply(message, text, () => renderComponentIsHtmlToBuffer(Help, { data }), buttons);
};
