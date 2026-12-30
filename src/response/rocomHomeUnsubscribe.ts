import { confirmAction } from '@src/model/confirm';
import { nav, sendNotice } from '@src/model/bubbles';
import { deleteHomeSelection, canManageHome, getEggSubscriptionsByTarget, TARGET_GROUP, TARGET_PRIVATE } from '@src/model/rocomEggSubscription';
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
    const raw = route.rawArgs.join(' ').trim();
    const targetUid = raw.startsWith('确认') ? '' : raw;
    const userId = getEventValue(event, ['UserId', 'user_id']);
    const botId = getEventValue(event, ['BotId', 'SelfId', 'bot_id', 'self_id']) || 'bot';
    const groupId = getEventValue(event, ['GroupId', 'ChannelId', 'GuildId', 'group_id', 'channel_id', 'guild_id']);
    const isGroup = Boolean(groupId && groupId !== userId);
    const targetType = isGroup ? TARGET_GROUP : TARGET_PRIVATE;
    const targetId = isGroup ? groupId : userId;

    const master = event.current.IsMaster === true;
    const subs = (await getEggSubscriptionsByTarget(botId, targetId, targetType)).filter(s =>
      targetUid ? s.target_uid === targetUid : canManageHome(s, userId, master)
    );

    if (!subs.length) throw new Error('没有对应的可管理订阅。');
    if (
      !targetUid &&
      !(await confirmAction(
        message,
        event.current,
        '/洛克取消订阅家园',
        '将取消当前会话中你可管理的全部 ' + subs.length + ' 个家园订阅。',
        JSON.stringify(subs.map(s => [s.key, s.revision]).sort()),
        raw,
        '/洛克我的家园订阅'
      ))
    )
      return;
    const count = await deleteHomeSelection(subs, userId, master);

    md.addText('已取消 ' + count + ' 个家园订阅。');
    format.addMarkdown(md);
    await sendNotice(message, format, nav('我的家园订阅', '订阅帮助'));
  } catch (error) {
    md.addText(`取消家园蛋状态订阅失败：${error instanceof Error ? error.message : '未知错误'}`);
    format.addMarkdown(md);
    await sendNotice(message, format, nav('我的家园订阅', '订阅帮助'));
  }
};
