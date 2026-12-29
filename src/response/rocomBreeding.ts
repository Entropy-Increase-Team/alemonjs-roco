import { reply } from '@src/model/reply';
import RocomBreedingPairCard from '@src/img/views/RocomBreedingPairCard';
import RocomBreedingWantCard from '@src/img/views/RocomBreedingWantCard';
import { getRocomBreedingQuery, getRocomBreedingResult } from '@src/model/rocomEggs';
import { Format, useMessage, useRoute } from 'alemonjs';
import { renderComponentIsHtmlToBuffer } from 'jsxp';

export default async () => {
  const [route] = useRoute();
  const [message] = useMessage();
  const format = Format.create();
  const md = Format.createMarkdown();
  const rawArgs = route.rawArgs.join(' ').trim();

  try {
    const result = getRocomBreedingResult(rawArgs);

    if (result.mode === 'pair') {
      if (
        await reply(message, undefined, () =>
          renderComponentIsHtmlToBuffer(RocomBreedingPairCard, {
            data: result.data
          })
        )
      )
        return;
    }

    if (result.mode === 'want' && result.data) {
      const data = result.data;

      if (
        await reply(message, undefined, () =>
          renderComponentIsHtmlToBuffer(RocomBreedingWantCard, {
            data
          })
        )
      )
        return;
    }

    md.addText(result.mode === 'want' ? result.text : result.text || getRocomBreedingQuery(rawArgs));
  } catch (error) {
    md.addText(error instanceof Error ? error.message : '查蛋或配种失败');
  }

  format.addMarkdown(md);
  await message.send({ format });
};
