import { reply } from '@src/model/reply';
import { buildRocomPetListText, getRocomPetList } from '@src/model/rocomPets';
import { getWeGameUserContext } from '@src/model/wegameAccount';
import { Format, useEvent, useMessage, useRoute } from 'alemonjs';
import RocomPetPackageCard from '@src/img/views/RocomPetPackageCard';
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

  const rawArgs = route.rawArgs.join(' ').trim();

  try {
    statusMarkdown.addText('正在查询精灵列表，请稍后...');
    statusFormat.addMarkdown(statusMarkdown);
    void message.send({ format: statusFormat });

    const context = getWeGameUserContext(event);
    const result = await getRocomPetList(context, rawArgs);

    if (
      await reply(message, undefined, () =>
        renderComponentIsHtmlToBuffer(RocomPetPackageCard, {
          data: result
        })
      )
    )
      return;

    md.addText(buildRocomPetListText(result));
    format.addMarkdown(md);
    await message.send({ format });
  } catch (error) {
    md.addText(`查询精灵列表失败：${error instanceof Error ? error.message : '未知错误'}`);
    format.addMarkdown(md);
    await message.send({ format });
  }
};
