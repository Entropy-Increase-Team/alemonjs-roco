import Help from '@src/img/views/Help';
import { guide } from '@src/model/guide';
import { Format, useMessage, type EventsEnum } from 'alemonjs';
import { renderComponentIsHtmlToBuffer } from 'jsxp';

export default async (e: EventsEnum) => {
  const [message] = useMessage();
  const { data, text, buttons } = await guide(
    /洛克登[录陆]$/.test(e.MessageText?.trim() ?? '') ? '账号' : (e.MessageText?.trim().match(/(账号|精灵|图鉴|查询|订阅|管理|完整)帮助$/)?.[1] ?? '')
  );
  const image = await renderComponentIsHtmlToBuffer(Help, { data }).catch(() => false);
  const format = Format.create();

  if (Buffer.isBuffer(image) && image.length) format.addImage(image);
  else {
    const md = Format.createMarkdown();

    md.addText(text);
    format.addMarkdown(md);
  }
  const keys = Format.createButtonGroup();

  buttons.forEach(([label, cmd], i) => {
    if (buttons.length === 13 ? [0, 3, 6, 9, 11].includes(i) : i % 3 === 0) keys.addRow();
    keys.addButton(label, cmd, { type: 'command', autoEnter: true, style: 'blue', rawData: {} });
  });
  format.addButtonGroup(keys);

  return message.send({ format });
};
