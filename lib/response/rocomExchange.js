import { reply as sendCard, sendNotice, waiting } from "../model/reply.js";
import { nav, pages } from "../model/bubbles.js";
import { buildRocomExchangeText, getRocomExchangeHall } from "../model/rocomExchange.js";
import RocomExchangeCard from "../img/views/RocomExchangeCard.js";
import { getWeGameUserContext } from "../model/wegameAccount.js";
import { renderComponentIsHtmlToBuffer } from "../model/renderCard.js";
import { Format, useEvent, useMessage, useRoute } from "alemonjs";

// src/response/rocomExchange.ts
var rocomExchange_default = async () => {
	const [event] = useEvent({ selects: [
		"private.message.create",
		"message.create",
		"interaction.create",
		"private.interaction.create"
	] });
	const [route] = useRoute();
	const [message] = useMessage();
	const format = Format.create();
	const md = Format.createMarkdown();
	const rawArgs = String(route.rawArgs ?? "").trim();
	const finish = waiting(message, "正在查询，请稍候…");
	try {
		const context = getWeGameUserContext(event);
		const result = await getRocomExchangeHall(context, rawArgs);
		await sendCard(message, buildRocomExchangeText(result), () => renderComponentIsHtmlToBuffer(RocomExchangeCard, { data: result }), [...pages("/洛克交换大厅", result.pageNo, Math.min(50, result.totalPages)), ...nav("换蛋广场", "我的换蛋帖")]);
	} catch (error) {
		md.addText(`查询交换大厅失败：${error instanceof Error ? error.message : "未知错误"}`);
		format.addMarkdown(md);
		await sendNotice(message, format, [["查询帮助", "/洛克查询帮助"], ["首页", "/洛克帮助"]]);
	} finally {
		finish();
	}
};

export { rocomExchange_default as default };