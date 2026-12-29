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
		return message.send({ format: denied });
	}
	const statusFormat = Format.create();
	const statusMarkdown = Format.createMarkdown();
	const format = Format.create();
	const md = Format.createMarkdown();
	try {
		statusMarkdown.addText("正在强制更新洛克王国世界插件...");
		statusFormat.addMarkdown(statusMarkdown);
		message.send({ format: statusFormat });
		const result = await forceUpdateModule();
		md.addText(result.lines.join("\n"));
		format.addMarkdown(md);
		message.send({ format });
	} catch (error) {
		md.addText(error instanceof Error ? error.message : "强制更新失败");
		format.addMarkdown(md);
		message.send({ format });
	}
};

export { rocomUpdateForce_default as default };