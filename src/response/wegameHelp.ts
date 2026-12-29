import { reply } from '@src/model/reply';
import WeGameHelpCard from '@src/img/views/WeGameHelp';
import { buildWeGameHelpText, getWeGameHelpCardData } from '@src/model/wegame';
import { Format, useMessage } from 'alemonjs';
import { renderComponentIsHtmlToBuffer } from 'jsxp';

export default async () => {
  const [message] = useMessage();
  const data = getWeGameHelpCardData();
  const hasHelpItems =
    Array.isArray(data.categories) && data.categories.some((group: { items?: unknown[] }) => Array.isArray(group.items) && group.items.length > 0);

  if (!hasHelpItems) {
    const format = Format.create();
    const md = Format.createMarkdown();

    md.addText(buildWeGameHelpText());
    format.addMarkdown(md);
    await message.send({ format });

    return;
  }

  if (
    await reply(message, undefined, () =>
      renderComponentIsHtmlToBuffer(WeGameHelpCard, {
        data
      })
    )
  )
    return;

  const format = Format.create();
  const md = Format.createMarkdown();

  md.addText(buildWeGameHelpText());
  format.addMarkdown(md);
  await message.send({ format });
};
