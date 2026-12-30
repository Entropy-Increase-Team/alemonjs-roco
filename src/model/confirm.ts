import { randomUUID } from 'node:crypto';
import { reply } from './reply';

type Actor = { Platform?: string; BotId?: string; UserId?: string; GroupId?: string; ChannelId?: string; GuildId?: string; name?: string };
type Pending = { token: string; expires: number; snapshot: string };
const pending = new Map<string, Pending>();

// 每个会话、操作者和动作只保留最后一次预览。确认前重新读取目标，避免序号或订阅集合发生变化。
export async function confirmAction(
  message: Parameters<typeof reply>[0],
  actor: Actor,
  command: string,
  description: string,
  snapshot: string,
  token: string,
  back: string
) {
  const now = Date.now();
  const privateChat = String(actor.name).startsWith('private.');
  const target = privateChat ? actor.UserId : actor.GroupId || actor.ChannelId || actor.GuildId;

  if (!actor.UserId || !target) throw new Error('无法确认当前会话身份');
  const key = JSON.stringify([actor.Platform, actor.BotId, privateChat, target, actor.UserId, command]);

  for (const [id, row] of pending) if (row.expires <= now) pending.delete(id);
  const old = pending.get(key);

  if (token) {
    if (!old || '确认' + old.token !== token || old.snapshot !== snapshot) throw new Error('确认已失效或操作对象已变化，请重新发起。');
    pending.delete(key);

    return true;
  }
  if (pending.size >= 500) pending.delete(pending.keys().next().value!);
  const code = randomUUID().slice(0, 8);

  pending.set(key, { token: code, expires: now + 60000, snapshot });
  const next = command + ' 确认' + code;

  await reply(message, description + '\n如需继续，请在 60 秒内发送 ' + next + '。放弃操作可忽略此消息。', undefined, [
    ['确认操作', next],
    ['返回', back]
  ]);

  return false;
}
