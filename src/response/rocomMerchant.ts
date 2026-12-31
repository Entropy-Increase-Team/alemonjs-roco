import { sendNotice } from '@src/model/reply';
import { nav } from '@src/model/bubbles';
import { waiting, reply } from '@src/model/reply';
import RocomMerchantRoundCard from '@src/img/views/RocomMerchantRoundCard';
import { buildRocomMerchantRoundCardData, fetchRocomMerchantMergedInfo } from '@src/model/rocomMerchantRealtime';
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
    const data = buildRocomMerchantRoundCardData(payload);

    await reply(
      message,
      '远行商人\n' + data.goods.map(g => g.goodsName + ' × ' + g.price).join('\n'),
      () => renderComponentIsHtmlToBuffer(RocomMerchantRoundCard, { data }),
      [['订阅详情', '/洛克商人订阅详情'], ['商人历史', '/洛克商人历史'], ...nav('今日远行商人', '商人商品')]
    );
  } catch (error) {
    md.addText(error instanceof Error ? error.message : '工具查询失败');
    format.addMarkdown(md);
    await sendNotice(message, format, [
      ['查询帮助', '/洛克查询帮助'],
      ['首页', '/洛克帮助']
    ]);
  } finally {
    finish();
  }
};
