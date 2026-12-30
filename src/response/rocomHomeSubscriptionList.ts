import { sendNotice } from '@src/model/reply';
import { nav, sheet, pages } from '@src/model/bubbles';
import { canManageHome, getEggSubscriptionsByTarget, TARGET_GROUP, TARGET_PRIVATE } from '@src/model/rocomEggSubscription';
import { Format, useEvent, useMessage, useRoute } from 'alemonjs';

function getEventValue(event: { current: Record<string, unknown> }, keys: string[]): string {
  for (const key of keys) {
    const value = String(event.current[key] ?? '').trim();

    if (value) {
      return value;
    }
  }

  return '';
}

export default async () => {
  const [event] = useEvent({
    selects: ['private.message.create', 'message.create', 'interaction.create', 'private.interaction.create']
  });
  const [message] = useMessage();
  const [route] = useRoute();
  const format = Format.create();
  const md = Format.createMarkdown();

  try {
    const userId = getEventValue(event, ['UserId', 'user_id']);
    const botId = getEventValue(event, ['BotId', 'SelfId', 'bot_id', 'self_id']) || 'bot';
    const groupId = getEventValue(event, ['GroupId', 'ChannelId', 'GuildId', 'group_id', 'channel_id', 'guild_id']);
    const isGroup = Boolean(groupId && groupId !== userId);
    const targetType = isGroup ? TARGET_GROUP : TARGET_PRIVATE;
    const targetId = isGroup ? groupId : userId;
    const subs = await getEggSubscriptionsByTarget(botId, targetId, targetType);

    if (subs.length === 0) {
      await sheet(message, '家园订阅', isGroup ? '本群暂无家园蛋订阅' : '当前暂无家园蛋订阅', [...nav('家园', '订阅帮助'), ['新增订阅', '/洛克订阅家园 ']]);

      return;
    }

    const page = Number(route.rawArgs[0] ?? 1);
    const total = Math.ceil(subs.length / 5);

    if (!Number.isInteger(page) || page < 1 || page > total) throw new Error('订阅共 ' + total + ' 页');
    const rows = subs.slice((page - 1) * 5, page * 5);
    const lines = ['第 ' + page + ' / ' + total + ' 页', `当前家园蛋状态订阅（共 ${subs.length} 个）：`, ''];

    for (const [i, sub] of rows.entries()) {
      const lastCheck = sub.last_check_time || '从未检查';
      const lastPush = sub.last_push_time || '从未推送';

      lines.push(`${i + 1}. UID ${sub.target_uid}：上次检查 ${lastCheck}，上次推送 ${lastPush}`);
    }

    lines.push('');
    lines.push('发送 +取消订阅家园 <UID> 取消单个订阅');
    lines.push('发送 +取消订阅家园 确认取消可管理的全部订阅');

    await sheet(message, '家园订阅', lines.join('\n'), [
      ...nav('提醒列表', '订阅帮助'),
      ...pages('/洛克我的家园订阅', page, total),
      ...rows.flatMap((s, i) => [
        ['状态 ' + (i + 1), '/洛克家园状态 ' + s.target_uid],
        ...(canManageHome(s, userId, event.current.IsMaster === true) ? [['取消 ' + (i + 1), '/洛克取消订阅家园 ' + s.target_uid + ' ']] : [])
      ]),
      ['新增订阅', '/洛克订阅家园 ']
    ]);
  } catch (error) {
    md.addText(`查看家园蛋订阅列表失败：${error instanceof Error ? error.message : '未知错误'}`);
    format.addMarkdown(md);
    await sendNotice(message, format, [
      ['查询帮助', '/洛克查询帮助'],
      ['首页', '/洛克帮助']
    ]);
  }
};
