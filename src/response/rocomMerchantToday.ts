import { reply } from '@src/model/reply';
import RocomMerchantTodayCard from '@src/img/views/RocomMerchantTodayCard';
import { buildRocomMerchantTodayCardData, fetchRocomMerchantMergedInfo } from '@src/model/rocomMerchantRealtime';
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
    statusMarkdown.addText('正在查询今日远行商人信息...');
    statusFormat.addMarkdown(statusMarkdown);
    void message.send({ format: statusFormat });

    const context = getWeGameUserContext(event);
    const payload = await fetchRocomMerchantMergedInfo(context.userIdentifier);

    if (
      await reply(
        message,
        undefined,
        () =>
          renderComponentIsHtmlToBuffer(RocomMerchantTodayCard, {
            data: buildRocomMerchantTodayCardData(payload)
          }),
        [['订阅详情', '/洛克商人订阅详情']]
      )
    )
      return;

    md.addText(
      buildRocomMerchantTodayCardData(payload)
        .rows.map(r => r.label + ' ' + r.items.map(g => g.goodsName + ' ' + g.price).join('、'))
        .join('\n')
    );
    format.addMarkdown(md);
    await message.send({ format });
  } catch (error) {
    md.addText(`今日远行商人信息查询失败：${error instanceof Error ? error.message : '未知错误'}`);
    format.addMarkdown(md);
    await message.send({ format });
  }
};
