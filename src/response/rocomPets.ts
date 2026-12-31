import { sendNotice } from '@src/model/reply';
import { nav, pages, choiceGroup } from '@src/model/bubbles';
import { waiting, reply } from '@src/model/reply';
import { buildRocomPetListText, getRocomPetList } from '@src/model/rocomPets';
import { getWeGameUserContext } from '@src/model/wegameAccount';
import { Format, useEvent, useMessage, useRoute } from 'alemonjs';
import RocomPetPackageCard from '@src/img/views/RocomPetPackageCard';
import { renderComponentIsHtmlToBuffer } from '@src/model/renderCard';

export default async () => {
  const [event] = useEvent({
    selects: ['private.message.create', 'message.create', 'interaction.create', 'private.interaction.create']
  });
  const [route] = useRoute();
  const [message] = useMessage();
  const format = Format.create();
  const md = Format.createMarkdown();

  const { args: rawArgs, choices } = choiceGroup(route.rawArgs.join(' '));

  const finish = waiting(message, '正在查询，请稍候…');

  try {
    const context = getWeGameUserContext(event);
    const result = await getRocomPetList(context, rawArgs);

    await reply(
      message,
      buildRocomPetListText(result),
      () =>
        renderComponentIsHtmlToBuffer(RocomPetPackageCard, {
          data: result
        }),
      [
        ...pages('/洛克精灵列表 ' + result.currentTab, result.currentPage, result.totalPages),
        ...nav('精灵面板', '档案'),
        ...['全部', '了不起', '异色', '炫彩'].filter(x => x !== result.currentTab).map(x => [x, '/洛克精灵列表 ' + x]),
        ...choices(
          '/洛克精灵列表 ' + result.currentTab + ' ' + result.currentPage,
          result.pets.map((p, i) => [
            String(i + 1) + ' ' + p.name,
            '/洛克精灵面板 ' + (p.gid && /^[1-9]\d*$/.test(p.gid) ? 'GID' + p.gid : p.name) + ' 返回 ' + result.currentTab + ' ' + result.currentPage
          ]),
          5
        )
      ]
    );
  } catch (error) {
    md.addText(`查询精灵列表失败：${error instanceof Error ? error.message : '未知错误'}`);
    format.addMarkdown(md);
    await sendNotice(message, format, [
      ['精灵帮助', '/洛克精灵帮助'],
      ['首页', '/洛克帮助']
    ]);
  } finally {
    finish();
  }
};
