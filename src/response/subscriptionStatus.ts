import { nav, sheet, pages } from '@src/model/bubbles';
import { eggReview, eggEvents, fetchEggExchangeSubscriptions } from '@src/model/rocomEggExchange';
import { merchantActions, merchantStatus } from '@src/model/rocomMerchantSubscription';
import { getWeGameUserContext } from '@src/model/wegameAccount';
import { reply, waiting } from '@src/model/reply';
import { useMessage, useRoute, useEvent, type EventsEnum } from 'alemonjs';
export default async (e: EventsEnum) => {
  const [event] = useEvent({ selects: ['private.message.create', 'message.create', 'interaction.create', 'private.interaction.create'] });
  const [message] = useMessage();

  const [route] = useRoute();
  const [id = '', cursor = ''] = route.rawArgs.map(String);

  const finish = waiting(message, '正在查询，请稍候…');

  try {
    if (e.MessageText?.includes('换蛋审核')) {
      await sheet(
        message,
        '换蛋审核',
        await eggReview(getWeGameUserContext(event).userIdentifier, id, true),
        [...nav('我的换蛋帖', '换蛋广场'), ['关闭帖子', '/洛克关闭换蛋帖 ' + id + ' ']],
        '帖子编号 ' + id
      );

      return;
    }
    if (e.MessageText?.includes('换蛋事件')) {
      const result = await eggEvents(getWeGameUserContext(event).userIdentifier, id, cursor);

      await sheet(message, '换蛋事件', result.text.split('\n从此处继续 ')[0], [
        ...(result.command ? [['继续查询', result.command]] : []),
        ['刷新', '/洛克换蛋事件 ' + id],
        ...nav('我的换蛋订阅', '换蛋广场', '我的换蛋帖')
      ]);

      return;
    }
    if (e.MessageText?.includes('商人')) {
      await sheet(message, '商人订阅', await merchantStatus(event as unknown as { current: Record<string, unknown> }), [
        ...nav('今日远行商人', '商人历史', '商人商品'),
        ...(await merchantActions(event as unknown as { current: Record<string, unknown> }))
      ]);

      return;
    }
    const data = await fetchEggExchangeSubscriptions(getWeGameUserContext(event).userIdentifier);
    const all = Array.isArray(data.subscriptions) ? data.subscriptions : [];
    const total = Math.max(1, Math.ceil(all.length / 5));
    const page = Number(id || 1);

    if (!Number.isInteger(page) || page < 1 || page > total) throw new Error('换蛋订阅共 ' + total + ' 页');
    const rows = all.slice((page - 1) * 5, page * 5);
    const labels: Record<string, string> = { want_text: '想要', have_text: '拥有', want_note: '备注', id: '编号', q: '关键词' };
    const lines = rows.map((item, i) =>
      [
        i + 1 + '. #' + String(item.subscription_id),
        ...Object.entries(labels)
          .filter(([key]) => item.filters?.[key])
          .map(([key, label]) => label + ' ' + item.filters[key])
      ].join(' · ')
    );

    await sheet(message, '换蛋订阅', lines.length ? '我的换蛋订阅 ' + page + '/' + total + '\n' + lines.join('\n') : '暂无换蛋订阅', [
      ...pages('/洛克我的换蛋订阅', page, total),
      ...rows.flatMap((r, i) =>
        !/^[\w-]+$/.test(String(r.subscription_id ?? ''))
          ? []
          : [
              ['匹配 ' + (i + 1), '/洛克换蛋事件 ' + r.subscription_id],
              ['取消 ' + (i + 1), '/洛克取消换蛋订阅 ' + r.subscription_id + ' ']
            ]
      ),
      ['新增订阅', '/洛克订阅换蛋 '],
      ['我的帖子', '/洛克我的换蛋帖'],
      ['换蛋广场', '/洛克换蛋广场']
    ]);
  } catch (error) {
    await reply(message, error instanceof Error ? error.message : '订阅查询失败');
  } finally {
    finish();
  }
};
