import { sendNotice } from "../model/reply.js";
import { confirmAction } from "../model/confirm.js";
import { nav } from "../model/bubbles.js";
import { deleteWeGameBinding, formatLoginType, getBindingName, getWeGameBindings, getWeGameUserContext, pickActiveBinding, syncWeGameBindings } from "../model/wegameAccount.js";
import { buildTextFormat, extractAccountIndex } from "./wegameResponseShared.js";
import { useEvent, useMessage, useRoute } from "alemonjs";

// src/response/wegameDeleteBinding.ts
var wegameDeleteBinding_default = async () => {
	const [event] = useEvent({ selects: [
		"private.message.create",
		"message.create",
		"interaction.create",
		"private.interaction.create"
	] });
	const [route] = useRoute();
	const [message] = useMessage();
	const context = getWeGameUserContext(event);
	try {
		const bindings = await getWeGameBindings(context.userIdentifier);
		if (bindings.length === 0) throw new Error("当前还没有已绑定的 WeGame 账号");
		const index = extractAccountIndex(String(route.param("index") ?? ""), "/wg删除账号 <序号>");
		const target = bindings[index - 1];
		if (!target) throw new Error("未找到对应账号，请先发送 /wg账号列表 查看序号");
		if (!await confirmAction(message, event.current, "/wg删除账号 " + index, "将删除第 " + index + " 个账号绑定。", String(target.id), String(route.param("confirm") ?? ""), "/wg账号列表")) return;
		await deleteWeGameBinding(context.userIdentifier, target.id);
		const refreshed = await syncWeGameBindings(context);
		const current = pickActiveBinding(refreshed);
		await sendNotice(message, buildTextFormat([
			`已删除账号：${getBindingName(target)}`,
			`登录方式：${formatLoginType(target.loginType)}`,
			`剩余绑定数量：${refreshed.length}`,
			current ? `当前默认账号：${getBindingName(current)}` : "当前已没有可用绑定账号。"
		].join("\n")), nav("账号帮助", "绑定列表"));
	} catch (error) {
		await sendNotice(message, buildTextFormat(error instanceof Error ? error.message : "WeGame 账号操作失败"), nav("账号帮助", "绑定列表"));
	}
};

export { wegameDeleteBinding_default as default };