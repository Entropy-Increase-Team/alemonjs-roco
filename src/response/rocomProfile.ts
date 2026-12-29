import { reply } from '@src/model/reply';
import { buildRocomProfileCardData, buildRocomProfileText, getRocomProfile } from '@src/model/rocomQuery';
import RocomProfileCard from '@src/img/views/RocomProfileCard';
import { getWeGameUserContext } from '@src/model/wegameAccount';
import { Format, useEvent, useMessage } from 'alemonjs';
import { renderComponentIsHtmlToBuffer } from 'jsxp';

export default async () => {
  const [event] = useEvent({
    selects: ['private.message.create', 'message.create', 'interaction.create', 'private.interaction.create']
  });
  const [message] = useMessage();
  const statusFormat = Format.create();
  const statusMarkdown = Format.createMarkdown();
  const format = Format.create();
  const md = Format.createMarkdown();

  try {
    statusMarkdown.addText('正在生成洛克档案...');
    statusFormat.addMarkdown(statusMarkdown);
    void message.send({ format: statusFormat });

    const context = getWeGameUserContext(event);
    const profile = await getRocomProfile(context);

    if (
      await reply(message, undefined, () =>
        renderComponentIsHtmlToBuffer(RocomProfileCard, {
          data: buildRocomProfileCardData(profile)
        })
      )
    )
      return;

    md.addText(buildRocomProfileText(profile));
    format.addMarkdown(md);
    await message.send({ format });
  } catch (error) {
    md.addText(`查询洛克档案失败：${error instanceof Error ? error.message : '未知错误'}`);
    format.addMarkdown(md);
    await message.send({ format });
  }
};
