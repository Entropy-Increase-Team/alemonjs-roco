import { reply } from "../model/reply.js";
import { buildRocomProfileCardData, buildRocomProfileText, getRocomProfile } from "../model/rocomQuery.js";
import RocomProfileCard from "../img/views/RocomProfileCard.js";
import { getWeGameUserContext } from "../model/wegameAccount.js";
import { Format, useEvent, useMessage } from "alemonjs";
import { renderComponentIsHtmlToBuffer } from "jsxp";

// src/response/rocomProfile.ts
var rocomProfile_default = async () => {
	const [event] = useEvent({ selects: [
		"private.message.create",
		"message.create",
		"interaction.create",
		"private.interaction.create"
	] });
	const [message] = useMessage();
	const statusFormat = Format.create();
	const statusMarkdown = Format.createMarkdown();
	const format = Format.create();
	const md = Format.createMarkdown();
	try {
		statusMarkdown.addText("正在生成洛克档案...");
		statusFormat.addMarkdown(statusMarkdown);
		message.send({ format: statusFormat });
		const context = getWeGameUserContext(event);
		const profile = await getRocomProfile(context);
		if (await reply(message, void 0, () => renderComponentIsHtmlToBuffer(RocomProfileCard, { data: buildRocomProfileCardData(profile) }))) return;
		md.addText(buildRocomProfileText(profile));
		format.addMarkdown(md);
		await message.send({ format });
	} catch (error) {
		md.addText(`查询洛克档案失败：${error instanceof Error ? error.message : "未知错误"}`);
		format.addMarkdown(md);
		await message.send({ format });
	}
};

export { rocomProfile_default as default };