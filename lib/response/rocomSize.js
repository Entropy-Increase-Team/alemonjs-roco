import { reply as sendCard, sendNotice, waiting } from "../model/reply.js";
import { nav } from "../model/bubbles.js";
import RocomEggSizeCard from "../img/views/RocomEggSizeCard.js";
import { buildRocomSizeCardData, buildRocomSizeText, getRocomSizeQuery } from "../model/rocomExtraQuery.js";
import { renderComponentIsHtmlToBuffer } from "../model/renderCard.js";
import { Format, useMessage, useRoute } from "alemonjs";

// src/response/rocomSize.ts
var rocomSize_default = async () => {
	const [route] = useRoute();
	const [message] = useMessage();
	const format = Format.create();
	const md = Format.createMarkdown();
	const rawArgs = route.rawArgs.join(" ").trim();
	const finish = waiting(message, "正在查询精灵尺寸…");
	try {
		const result = await getRocomSizeQuery(rawArgs);
		const data = buildRocomSizeCardData(result);
		await sendCard(message, buildRocomSizeText(result), data.hasResults ? () => renderComponentIsHtmlToBuffer(RocomEggSizeCard, { data }) : void 0, [...nav("精灵帮助", "换蛋广场"), ["重新查询", "/洛克尺寸查询 "]]);
		return;
	} catch (error) {
		md.addText(error instanceof Error ? error.message : "工具查询失败");
	} finally {
		finish();
	}
	format.addMarkdown(md);
	await sendNotice(message, format, [["精灵帮助", "/洛克精灵帮助"], ["首页", "/洛克帮助"]]);
};

export { rocomSize_default as default };