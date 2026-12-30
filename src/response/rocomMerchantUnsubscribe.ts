import { nav, sendNotice } from '@src/model/bubbles';
import { unsubscribeRocomMerchant } from '@src/model/rocomMerchantSubscription';
import { Format, useEvent, useMessage } from 'alemonjs';

export default async () => {
  const [event] = useEvent({
    selects: ['private.message.create', 'message.create', 'interaction.create', 'private.interaction.create']
  });
  const [message] = useMessage();
  const format = Format.create();
  const md = Format.createMarkdown();

  try {
    md.addText(await unsubscribeRocomMerchant(event as unknown as { current: Record<string, unknown> }));
  } catch (error) {
    md.addText(error instanceof Error ? error.message : '远行商人订阅操作失败');
  }

  format.addMarkdown(md);
  await sendNotice(message, format, nav('商人订阅详情', '今日远行商人'));
};
