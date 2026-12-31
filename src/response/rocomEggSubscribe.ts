import { nav, sendNotice } from '@src/model/bubbles';
import { waiting } from '@src/model/reply';
import { createEggExchangeSubscription, parseSubscribeFilters } from '@src/model/rocomEggExchange';
import { getWeGameUserContext } from '@src/model/wegameAccount';
import { Format, useEvent, useMessage, useRoute } from 'alemonjs';

export default async () => {
  const [event] = useEvent({
    selects: ['private.message.create', 'message.create', 'interaction.create', 'private.interaction.create']
  });
  const [message] = useMessage();
  const [route] = useRoute();
  const format = Format.create();
  const md = Format.createMarkdown();

  const finish = waiting(message, '正在处理，请稍候…');

  try {
    const filters = parseSubscribeFilters(route.rawArgs.join(' '));

    if (Object.keys(filters).length === 0) {
      throw new Error('格式：/洛克订阅换蛋 想要:上岸蛙 补充:固执\n支持的筛选键：想要、我有、补充、学号、搜索');
    }

    const context = getWeGameUserContext(event);
    const data = await createEggExchangeSubscription(filters, context.userIdentifier);
    const subscription = (data.subscription && typeof data.subscription === 'object' ? data.subscription : {}) as Record<string, unknown>;
    const subscriptionId = String(subscription.subscription_id ?? '').trim();
    const filterDesc = Object.entries(filters)
      .map(([key, value]) => `${key}=${value}`)
      .join('、');

    const lines = ['✅ 换蛋订阅创建成功！', `筛选条件：${filterDesc}`];

    if (subscriptionId) {
      lines.push(`订阅 ID：${subscriptionId}`);
    }

    lines.push('', '当有符合条件的新帖审核通过时，系统会推送通知。');

    md.addText(lines.join('\n'));
    format.addMarkdown(md);
    await sendNotice(message, format, nav('我的换蛋订阅', '换蛋广场'));
  } catch (error) {
    md.addText(`订阅换蛋失败：${error instanceof Error ? error.message : '未知错误'}`);
    format.addMarkdown(md);
    await sendNotice(message, format, nav('我的换蛋订阅', '换蛋广场'));
  } finally {
    finish();
  }
};
