import { eggReview, eggEvents, fetchEggExchangeSubscriptions } from '@src/model/rocomEggExchange';
import { merchantStatus } from '@src/model/rocomMerchantSubscription';
import { getWeGameUserContext } from '@src/model/wegameAccount';
import { reply } from '@src/model/reply';
import { useMessage, useRoute, useEvent, type EventsEnum } from 'alemonjs';
export default async (e: EventsEnum) => {
  const [event] = useEvent({ selects: ['private.message.create', 'message.create', 'interaction.create', 'private.interaction.create'] });
  const [message] = useMessage();

  const [route] = useRoute();
  const [id = '', cursor = ''] = route.rawArgs.map(String);

  try {
    if (e.MessageText?.includes('换蛋审核')) {
      await reply(message, await eggReview(getWeGameUserContext(event).userIdentifier, id), undefined, [['我的帖子', '/洛克我的换蛋帖']]);

      return;
    }
    if (e.MessageText?.includes('换蛋事件')) {
      const result = await eggEvents(getWeGameUserContext(event).userIdentifier, id, cursor);

      await reply(message, result.text, undefined, result.command ? [['继续查询', result.command]] : []);

      return;
    }
    if (e.MessageText?.includes('商人')) {
      await reply(message, await merchantStatus(event as unknown as { current: Record<string, unknown> }), undefined, [['今日商品', '/洛克今日远行商人']]);

      return;
    }
    const data = await fetchEggExchangeSubscriptions(getWeGameUserContext(event).userIdentifier);
    const rows = Array.isArray(data.subscriptions) ? data.subscriptions : [];
    const labels: Record<string, string> = { want_text: '想要', have_text: '拥有', want_note: '备注', id: '编号', q: '关键词' };
    const lines = rows.map(item =>
      [
        '#' + String(item.subscription_id),
        ...Object.entries(labels)
          .filter(([key]) => item.filters?.[key])
          .map(([key, label]) => label + ' ' + item.filters[key])
      ].join(' · ')
    );

    await reply(message, lines.length ? '我的换蛋订阅\n' + lines.join('\n') : '暂无换蛋订阅', undefined, [
      ['我的帖子', '/洛克我的换蛋帖'],
      ['换蛋广场', '/洛克换蛋广场']
    ]);
  } catch (error) {
    await reply(message, error instanceof Error ? error.message : '订阅查询失败');
  }
};
