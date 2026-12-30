import { reply as sendCard } from "./reply.js";
import { randomUUID } from "node:crypto";

// src/model/confirm.ts
const pending = /* @__PURE__ */ new Map();
async function confirmAction(message, actor, command, description, snapshot, token, back) {
	const now = Date.now();
	const privateChat = String(actor.name).startsWith("private.");
	const target = privateChat ? actor.UserId : actor.GroupId || actor.ChannelId || actor.GuildId;
	if (!actor.UserId || !target) throw new Error("无法确认当前会话身份");
	const key = JSON.stringify([
		actor.Platform,
		actor.BotId,
		privateChat,
		target,
		actor.UserId,
		command
	]);
	for (const [id, row] of pending) if (row.expires <= now) pending.delete(id);
	const old = pending.get(key);
	if (token) {
		if (!old || "确认" + old.token !== token || old.snapshot !== snapshot) throw new Error("确认已失效或操作对象已变化，请重新发起。");
		pending.delete(key);
		return true;
	}
	if (pending.size >= 500) pending.delete(pending.keys().next().value);
	const code = randomUUID().slice(0, 8);
	pending.set(key, {
		token: code,
		expires: now + 6e4,
		snapshot
	});
	const next = command + " 确认" + code;
	await sendCard(message, description + "\n如需继续，请在 60 秒内发送 " + next + "。放弃操作可忽略此消息。", void 0, [["确认操作", next], ["返回", back]]);
	return false;
}

export { confirmAction };