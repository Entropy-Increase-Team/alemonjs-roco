import { reply } from '@src/model/reply';
import { buildRocomExchangeText, getRocomExchangeHall } from '@src/model/rocomExchange';
import RocomExchangeCard from '@src/img/views/RocomExchangeCard';
import { getWeGameUserContext } from '@src/model/wegameAccount';
import { Format, useEvent, useMessage, useRoute } from 'alemonjs';
import { renderComponentIsHtmlToBuffer } from 'jsxp';

export default async () => {
  const [event] = useEvent({
    selects: ['private.message.create', 'message.create', 'interaction.create', 'private.interaction.create']
  });
  const [route] = useRoute();
  const [message] = useMessage();
  const statusFormat = Format.create();
  const statusMarkdown = Format.createMarkdown();
  const format = Format.create();
  const md = Format.createMarkdown();

  const rawArgs = String(route.rawArgs ?? '').trim();

  try {
    statusMarkdown.addText('正在查询交换大厅，请稍后...');
    statusFormat.addMarkdown(statusMarkdown);
    void message.send({ format: statusFormat });

    const context = getWeGameUserContext(event);
    const result = await getRocomExchangeHall(context, rawArgs);

    if (
      await reply(message, undefined, () =>
        renderComponentIsHtmlToBuffer(RocomExchangeCard, {
          data: result
        })
      )
    )
      return;

    md.addText(buildRocomExchangeText(result));
    format.addMarkdown(md);
    await message.send({ format });
  } catch (error) {
    md.addText(`查询交换大厅失败：${error instanceof Error ? error.message : '未知错误'}`);
    format.addMarkdown(md);
    await message.send({ format });
  }
};
