import { nav } from "../model/bubbles.js";
import { sendNotice, waiting } from "../model/reply.js";
import { forceUpdateModule } from "../model/rocomUpdate.js";
import { Format, createEvent, useMessage } from "alemonjs";

// src/response/rocomUpdateForce.ts
var rocomUpdateForce_default = async (e) => {
	const [message] = useMessage();
	if (!createEvent({
		event: e,
		selects: [
			"private.message.create",
			"message.create",
			"interaction.create",
			"private.interaction.create"
		]
	}).IsMaster) {
		const denied = Format.create();
		denied.addText("仅机器人主人可以更新洛克插件");
		await sendNotice(message, denied, [["管理帮助", "/洛克管理帮助"], ["首页", "/洛克帮助"]]);
		return;
	}
	const format = Format.create();
	const md = Format.createMarkdown();
	const finish = waiting(message, "正在处理，请稍候…");
	try {
		const result = await forceUpdateModule();
		md.addText(result.lines.join("\n"));
		format.addMarkdown(md);
		await sendNotice(message, format, nav("管理帮助", "运行诊断"));
	} catch (error) {
		md.addText(error instanceof Error ? error.message : "强制更新失败");
		format.addMarkdown(md);
		await sendNotice(message, format, nav("管理帮助", "运行诊断"));
	} finally {
		finish();
	}
};

export { rocomUpdateForce_default as default };