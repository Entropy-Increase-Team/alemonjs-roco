import { reply as sendCard, sendNotice, waiting } from "../model/reply.js";
import { choiceGroup, nav } from "../model/bubbles.js";
import WeGameBindingListCard from "../img/views/WeGameBindingListCard.js";
import { buildBindingsText, buildWeGameBindingListCardData, getSavedCredential, getWeGameBindings, getWeGameUserContext } from "../model/wegameAccount.js";
import { buildTextFormat } from "./wegameResponseShared.js";
import { renderComponentIsHtmlToBuffer } from "../model/renderCard.js";
import { useEvent, useMessage, useRoute } from "alemonjs";

// src/response/wegameBindingList.ts
var wegameBindingList_default = async () => {
	const [event] = useEvent({ selects: [
		"private.message.create",
		"message.create",
		"interaction.create",
		"private.interaction.create"
	] });
	const [message] = useMessage();
	const [route] = useRoute();
	const { choices } = choiceGroup(route.rawArgs.join(" "));
	const context = getWeGameUserContext(event);
	const finish = waiting(message, "正在查询，请稍候…");
	try {
		const bindings = await getWeGameBindings(context.userIdentifier);
		const saved = await getSavedCredential(context.userKey);
		if (bindings.length === 0) {
			const lines = ["当前还没有已绑定的 WeGame 账号，请私聊机器人发送 /wgqq登录 或 /wgwx登录。"];
			if (saved?.frameworkToken) lines.push("本地存在最近一次登录凭证，但服务端还没有返回绑定列表。");
			await sendCard(message, lines.join("\n"), void 0, [
				["QQ 登录", "/wgqq登录 "],
				["微信登录", "/wgwx登录 "],
				...nav("账号帮助")
			]);
			return;
		}
		await sendCard(message, [
			"WeGame 绑定列表",
			"",
			buildBindingsText(bindings),
			"",
			"切换：#wg切换账号 <序号>",
			"删除：#wg删除账号 <序号>"
		].join("\n"), () => renderComponentIsHtmlToBuffer(WeGameBindingListCard, { data: buildWeGameBindingListCardData(bindings) }), [
			...nav("账号帮助", "档案", "账号诊断"),
			...choices("/wg账号列表", bindings.map((_, i) => ["切换 " + (i + 1), "/wg切换账号 " + (i + 1) + " "])),
			["删除绑定", "/wg删除账号 "],
			["QQ登录", "/wgqq登录 "],
			["微信登录", "/wgwx登录 "]
		]);
	} catch (error) {
		await sendNotice(message, buildTextFormat(error instanceof Error ? error.message : "WeGame 账号操作失败"), [["账号帮助", "/洛克账号帮助"], ["首页", "/洛克帮助"]]);
	} finally {
		finish();
	}
};

export { wegameBindingList_default as default };