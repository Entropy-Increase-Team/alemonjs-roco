import { homeAction } from '@src/model/rocomEggSubscription';
import { sendNotice } from '@src/model/reply';
import { nav } from '@src/model/bubbles';
import { waiting, reply } from '@src/model/reply';
import { buildRocomHomeCardData, buildRocomHomeText, getRocomHome } from '@src/model/rocomExtraQuery';
import RocomHomeCard from '@src/img/views/RocomHomeCard';
import { getWeGameUserContext } from '@src/model/wegameAccount';
import { Format, useEvent, useMessage, useRoute } from 'alemonjs';
import { renderComponentIsHtmlToBuffer } from '@src/model/renderCard';

export default async () => {
  const [event] = useEvent({
    selects: ['private.message.create', 'message.create', 'interaction.create', 'private.interaction.create']
  });
  const [route] = useRoute();
  const [message] = useMessage();
  const format = Format.create();
  const md = Format.createMarkdown();

  const rawArgs = String(route.rawArgs ?? '').trim();

  const finish = waiting(message, '正在查询，请稍候…');

  try {
    const context = getWeGameUserContext(event);
    const result = await getRocomHome(context, rawArgs);

    await reply(
      message,
      buildRocomHomeText(result),
      () =>
        renderComponentIsHtmlToBuffer(RocomHomeCard, {
          data: buildRocomHomeCardData(result.rawPayload, result.uid)
        }),
      [
        ['家园精灵', '/洛克家园精灵 ' + result.uid],
        ['收蛋状态', '/洛克家园状态 ' + result.uid],
        ['刷新', '/洛克刷新家园 ' + result.uid],
        await homeAction(event, result.uid),
        ...nav('订阅帮助')
      ]
    );
  } catch (error) {
    md.addText(`查询家园失败：${error instanceof Error ? error.message : '未知错误'}`);
    format.addMarkdown(md);
    await sendNotice(message, format, [
      ['查询帮助', '/洛克查询帮助'],
      ['首页', '/洛克帮助']
    ]);
  } finally {
    finish();
  }
};
