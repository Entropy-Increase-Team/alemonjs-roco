import { nav, sendNotice } from '@src/model/bubbles';
import { subscribeRocomMerchant } from '@src/model/rocomMerchantSubscription';
import { Format, useEvent, useMessage, useRoute } from 'alemonjs';

export default async () => {
  const [event] = useEvent({
    selects: ['private.message.create', 'message.create', 'interaction.create', 'private.interaction.create']
  });
  const [route] = useRoute();
  const [message] = useMessage();
  const format = Format.create();
  const md = Format.createMarkdown();
  const rawArgs = route.rawArgs.join(' ').trim();

  try {
    md.addText(await subscribeRocomMerchant(event as unknown as { current: Record<string, unknown> }, rawArgs));
  } catch (error) {
    md.addText(error instanceof Error ? error.message : '远行商人订阅操作失败');
  }

  format.addMarkdown(md);
  await sendNotice(message, format, nav('商人订阅详情', '今日远行商人'));
};
