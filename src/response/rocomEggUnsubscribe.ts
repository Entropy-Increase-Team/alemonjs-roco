import { confirmAction } from '@src/model/confirm';
import { nav, sendNotice } from '@src/model/bubbles';
import { waiting } from '@src/model/reply';
import { deleteEggExchangeSubscription, fetchEggExchangeSubscriptions } from '@src/model/rocomEggExchange';
import { getWeGameUserContext } from '@src/model/wegameAccount';
import { Format, useEvent, useMessage, useRoute } from 'alemonjs';

export default async () => {
  const [event] = useEvent({
    selects: ['private.message.create', 'message.create', 'interaction.create', 'private.interaction.create']
  });
  const [message] = useMessage();
  const [route] = useRoute();
  const raw = route.rawArgs.join(' ').trim();
  const target = raw.startsWith('确认') ? '' : raw;
  const format = Format.create();
  const md = Format.createMarkdown();

  const finish = waiting(message, '正在处理，请稍候…');

  try {
    const context = getWeGameUserContext(event);
    const listData = await fetchEggExchangeSubscriptions(context.userIdentifier);
    const subscriptions = Array.isArray(listData.subscriptions) ? (listData.subscriptions as Array<Record<string, unknown>>) : [];

    if (subscriptions.length === 0) {
      md.addText('当前没有换蛋订阅。');
      format.addMarkdown(md);
      await sendNotice(message, format, nav('我的换蛋订阅', '换蛋广场'));

      return;
    }

    if (target && !subscriptions.some(sub => String(sub.subscription_id ?? '').trim() === target)) {
      md.addText('未找到指定换蛋订阅，未取消任何订阅。');
      format.addMarkdown(md);
      await sendNotice(message, format, nav('我的换蛋订阅', '换蛋广场'));

      return;
    }
    if (
      !target &&
      !(await confirmAction(
        message,
        event.current,
        '/洛克取消换蛋订阅',
        '将取消全部 ' + subscriptions.length + ' 个换蛋订阅。',
        JSON.stringify(subscriptions.map(s => String(s.subscription_id)).sort()),
        raw,
        '/洛克我的换蛋订阅'
      ))
    )
      return;
    let deletedCount = 0;

    for (const sub of subscriptions) {
      const subscriptionId = String(sub.subscription_id ?? '').trim();

      if (!subscriptionId || (target && subscriptionId !== target)) {
        continue;
      }

      try {
        await deleteEggExchangeSubscription(subscriptionId, context.userIdentifier);
        deletedCount++;
      } catch (error) {
        logger.warn(`[rocom] 删除换蛋订阅 ${subscriptionId} 失败: ${error instanceof Error ? error.message : error}`);
      }
    }

    md.addText(
      deletedCount > 0 && !target && deletedCount < subscriptions.length
        ? '已取消 ' + deletedCount + ' 个，另有 ' + (subscriptions.length - deletedCount) + ' 个未取消。'
        : deletedCount > 0
          ? `✅ 已取消 ${deletedCount} 个换蛋订阅。`
          : '取消换蛋订阅失败，请稍后重试。'
    );
    format.addMarkdown(md);
    await sendNotice(message, format, nav('我的换蛋订阅', '换蛋广场'));
  } catch (error) {
    md.addText(`取消换蛋订阅失败：${error instanceof Error ? error.message : '未知错误'}`);
    format.addMarkdown(md);
    await sendNotice(message, format, nav('我的换蛋订阅', '换蛋广场'));
  } finally {
    finish();
  }
};
