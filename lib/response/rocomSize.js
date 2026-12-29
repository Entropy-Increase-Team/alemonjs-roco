import { reply } from "../model/reply.js";
import RocomEggSizeCard from "../img/views/RocomEggSizeCard.js";
import { buildRocomSizeCardData, buildRocomSizeText, getRocomSizeQuery } from "../model/rocomExtraQuery.js";
import { Format, useMessage, useRoute } from "alemonjs";
import { renderComponentIsHtmlToBuffer } from "jsxp";

// src/response/rocomSize.ts
var rocomSize_default = async () => {
	const [route] = useRoute();
	const [message] = useMessage();
	const statusFormat = Format.create();
	const statusMarkdown = Format.createMarkdown();
	const format = Format.create();
	const md = Format.createMarkdown();
	const rawArgs = route.rawArgs.join(" ").trim();
	try {
		statusMarkdown.addText("正在查询精灵尺寸，请稍后...");
		statusFormat.addMarkdown(statusMarkdown);
		message.send({ format: statusFormat });
		const result = await getRocomSizeQuery(rawArgs);
		if (await reply(message, void 0, () => renderComponentIsHtmlToBuffer(RocomEggSizeCard, { data: buildRocomSizeCardData(result) }))) return;
		md.addText(buildRocomSizeText(result));
	} catch (error) {
		md.addText(error instanceof Error ? error.message : "工具查询失败");
	}
	format.addMarkdown(md);
	await message.send({ format });
};

export { rocomSize_default as default };