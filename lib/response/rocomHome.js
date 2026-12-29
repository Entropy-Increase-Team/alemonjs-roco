import { reply } from "../model/reply.js";
import { buildRocomHomeCardData, buildRocomHomeText, getRocomHome } from "../model/rocomExtraQuery.js";
import RocomHomeCard from "../img/views/RocomHomeCard.js";
import { getWeGameUserContext } from "../model/wegameAccount.js";
import { Format, useEvent, useMessage, useRoute } from "alemonjs";
import { renderComponentIsHtmlToBuffer } from "jsxp";

// src/response/rocomHome.ts
var rocomHome_default = async () => {
	const [event] = useEvent({ selects: [
		"private.message.create",
		"message.create",
		"interaction.create",
		"private.interaction.create"
	] });
	const [route] = useRoute();
	const [message] = useMessage();
	const statusFormat = Format.create();
	const statusMarkdown = Format.createMarkdown();
	const format = Format.create();
	const md = Format.createMarkdown();
	const rawArgs = String(route.rawArgs ?? "").trim();
	try {
		statusMarkdown.addText("正在获取家园信息，请稍后...");
		statusFormat.addMarkdown(statusMarkdown);
		message.send({ format: statusFormat });
		const context = getWeGameUserContext(event);
		const result = await getRocomHome(context, rawArgs);
		if (await reply(message, void 0, () => renderComponentIsHtmlToBuffer(RocomHomeCard, { data: buildRocomHomeCardData(result.rawPayload, result.uid) }))) return;
		md.addText(buildRocomHomeText(result));
		format.addMarkdown(md);
		await message.send({ format });
	} catch (error) {
		md.addText(`查询家园失败：${error instanceof Error ? error.message : "未知错误"}`);
		format.addMarkdown(md);
		await message.send({ format });
	}
};

export { rocomHome_default as default };