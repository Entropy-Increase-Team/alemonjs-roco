import { sendNotice } from '@src/model/reply';
import { waiting } from '@src/model/reply';
import { nav } from '@src/model/bubbles';
import { reply } from '@src/model/reply';
import RocomEggSizeCard from '@src/img/views/RocomEggSizeCard';
import { buildRocomSizeCardData, buildRocomSizeText, getRocomSizeQuery } from '@src/model/rocomExtraQuery';
import { Format, useMessage, useRoute } from 'alemonjs';
import { renderComponentIsHtmlToBuffer } from '@src/model/renderCard';

export default async () => {
  const [route] = useRoute();
  const [message] = useMessage();
  const format = Format.create();
  const md = Format.createMarkdown();
  const rawArgs = route.rawArgs.join(' ').trim();

  const finish = waiting(message, '正在查询精灵尺寸…');

  try {
    const result = await getRocomSizeQuery(rawArgs);

    const data = buildRocomSizeCardData(result);

    await reply(message, buildRocomSizeText(result), data.hasResults ? () => renderComponentIsHtmlToBuffer(RocomEggSizeCard, { data }) : undefined, [
      ...nav('精灵帮助', '换蛋广场'),
      ['重新查询', '/洛克尺寸查询 ']
    ]);

    return;
  } catch (error) {
    md.addText(error instanceof Error ? error.message : '工具查询失败');
  } finally {
    finish();
  }

  format.addMarkdown(md);
  await sendNotice(message, format, [
    ['精灵帮助', '/洛克精灵帮助'],
    ['首页', '/洛克帮助']
  ]);
};
