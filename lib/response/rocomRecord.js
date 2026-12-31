import { reply as sendCard, sendNotice, waiting } from "../model/reply.js";
import { nav } from "../model/bubbles.js";
import { buildRocomRecordCardData, buildRocomRecordText, getRocomRecord } from "../model/rocomExtraQuery.js";
import RocomRecordCard from "../img/views/RocomRecordCard.js";
import { getWeGameUserContext } from "../model/wegameAccount.js";
import { renderComponentIsHtmlToBuffer } from "../model/renderCard.js";
import { Format, useEvent, useMessage, useRoute } from "alemonjs";

// src/response/rocomRecord.ts
var rocomRecord_default = async () => {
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
	const rawArgs = route.rawArgs.join(" ").trim();
	const finish = waiting(message, "正在查询，请稍候…");
	try {
		const context = getWeGameUserContext(event);
		const result = await getRocomRecord(context, rawArgs);
		await sendCard(message, buildRocomRecordText(result), result.battles.length ? () => renderComponentIsHtmlToBuffer(RocomRecordCard, { data: buildRocomRecordCardData(result) }) : void 0, [
			...result.pageNo > 1 ? [["上一页", "/洛克战绩 " + (result.pageNo - 1)]] : [],
			...!result.finish && result.battles.length ? [["下一页", "/洛克战绩 " + (result.pageNo + 1)]] : [],
			...nav("阵容", "档案"),
			["刷新", ("/洛克战绩 " + rawArgs).trim()]
		]);
	} catch (error) {
		md.addText(`查询大赛战绩失败：${error instanceof Error ? error.message : "未知错误"}`);
		format.addMarkdown(md);
		await sendNotice(message, format, [["查询帮助", "/洛克查询帮助"], ["首页", "/洛克帮助"]]);
	} finally {
		finish();
	}
};

export { rocomRecord_default as default };