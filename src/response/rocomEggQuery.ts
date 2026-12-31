import RocomEggSizeCard from '@src/img/views/RocomEggSizeCard';
import { buildRocomSizeCardData } from '@src/model/rocomExtraQuery';
import { nav } from '@src/model/bubbles';
import { reply } from '@src/model/reply';
import RocomEggCandidatesCard from '@src/img/views/RocomEggCandidatesCard';
import RocomEggCard from '@src/img/views/RocomEggCard';
import { buildRocomEggCandidatesCardData, buildRocomEggCardData, buildRocomEggQueryText, getRocomEggQuery } from '@src/model/rocomEggs';
import { useMessage, useRoute } from 'alemonjs';
import { renderComponentIsHtmlToBuffer } from '@src/model/renderCard';

export default async () => {
  const [route] = useRoute();
  const [message] = useMessage();

  try {
    const result = await getRocomEggQuery(route.rawArgs.join(' '));
    const text = buildRocomEggQueryText(result);

    if (result.mode === 'pet') {
      const data = buildRocomEggCardData(result);

      await reply(message, text, () => renderComponentIsHtmlToBuffer(RocomEggCard, { data }), [
        ['查看图鉴', '/洛克图鉴 ' + data.petId],
        ['配种', '/洛克配种 ' + data.petId],
        ...nav('精灵帮助', '换蛋广场')
      ]);
    } else if (result.mode === 'multi') {
      const data = buildRocomEggCandidatesCardData(result.keyword, result.candidates);

      data.count = String(result.total);
      data.commandHint = '第 ' + result.page + '/' + result.pages + ' 页 · 发送 /洛克查蛋 编号';
      const buttons: string[][] = [];
      const prefix = '/洛克查蛋 ' + result.keyword + ' 第';

      if (result.page > 1) buttons.push(['上一页', prefix + (result.page - 1) + '页']);
      if (result.page < result.pages) buttons.push(['下一页', prefix + (result.page + 1) + '页']);
      for (const pet of data.candidates) buttons.push([pet.name, '/洛克查蛋 ' + pet.id]);
      await reply(message, text, () => renderComponentIsHtmlToBuffer(RocomEggCandidatesCard, { data }), buttons);
    } else {
      const { height, weight } = result.parsed;
      const data = buildRocomSizeCardData({
        payload: result.payload,
        args: { diameter: height === null ? '' : String(height / 100), weight: weight === null ? '' : String(weight) }
      });

      await reply(message, text, data.hasResults ? () => renderComponentIsHtmlToBuffer(RocomEggSizeCard, { data }) : undefined, [
        ['重新查蛋', '/洛克查蛋 '],
        ...nav('精灵帮助', '换蛋广场')
      ]);
    }
  } catch (error) {
    await reply(message, error instanceof Error ? error.message : '查蛋失败', undefined, [['重新查蛋', '/洛克查蛋 '], ...nav('精灵帮助')]);
  }
};
