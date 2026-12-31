import { merchantActions } from '@src/model/rocomMerchantSubscription';
import { sendNotice } from '@src/model/reply';
import { nav } from '@src/model/bubbles';
import { waiting, reply } from '@src/model/reply';
import RocomMerchantTodayCard from '@src/img/views/RocomMerchantTodayCard';
import { buildRocomMerchantTodayCardData, fetchRocomMerchantMergedInfo } from '@src/model/rocomMerchantRealtime';
import { getWeGameUserContext } from '@src/model/wegameAccount';
import { Format, useEvent, useMessage } from 'alemonjs';
import { renderComponentIsHtmlToBuffer } from '@src/model/renderCard';

export default async () => {
  const [event] = useEvent({
    selects: ['private.message.create', 'message.create', 'interaction.create', 'private.interaction.create']
  });
  const [message] = useMessage();
  const format = Format.create();
  const md = Format.createMarkdown();

  const finish = waiting(message, '正在查询，请稍候…');

  try {
    const context = getWeGameUserContext(event);
    const payload = await fetchRocomMerchantMergedInfo(context.userIdentifier);

    await reply(
      message,
      buildRocomMerchantTodayCardData(payload)
        .rows.map(r => r.label + ' ' + r.items.map(g => g.goodsName + ' ' + g.price).join('、'))
        .join('\n'),
      () =>
        renderComponentIsHtmlToBuffer(RocomMerchantTodayCard, {
          data: buildRocomMerchantTodayCardData(payload)
        }),
      [...nav('商人订阅详情', '商人历史', '商人商品'), ['刷新', '/洛克今日远行商人'], ...(await merchantActions(event).catch(() => []))]
    );
  } catch (error) {
    md.addText(`今日远行商人信息查询失败：${error instanceof Error ? error.message : '未知错误'}`);
    format.addMarkdown(md);
    await sendNotice(message, format, [
      ['查询帮助', '/洛克查询帮助'],
      ['首页', '/洛克帮助']
    ]);
  } finally {
    finish();
  }
};
