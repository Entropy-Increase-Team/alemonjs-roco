import { reply } from "../model/reply.js";
import WeGameHelpCard from "../img/views/WeGameHelp.js";
import { buildWeGameHelpText, getWeGameHelpCardData } from "../model/wegame.js";
import { Format, useMessage } from "alemonjs";
import { renderComponentIsHtmlToBuffer } from "jsxp";

// src/response/wegameHelp.ts
var wegameHelp_default = async () => {
	const [message] = useMessage();
	const data = getWeGameHelpCardData();
	if (!(Array.isArray(data.categories) && data.categories.some((group) => Array.isArray(group.items) && group.items.length > 0))) {
		const format = Format.create();
		const md = Format.createMarkdown();
		md.addText(buildWeGameHelpText());
		format.addMarkdown(md);
		await message.send({ format });
		return;
	}
	if (await reply(message, void 0, () => renderComponentIsHtmlToBuffer(WeGameHelpCard, { data }))) return;
	const format = Format.create();
	const md = Format.createMarkdown();
	md.addText(buildWeGameHelpText());
	format.addMarkdown(md);
	await message.send({ format });
};

export { wegameHelp_default as default };