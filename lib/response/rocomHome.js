import { homeAction } from "../model/rocomEggSubscription.js";
import { reply as sendCard, sendNotice, waiting } from "../model/reply.js";
import { nav } from "../model/bubbles.js";
import { buildRocomHomeCardData, buildRocomHomeText, getRocomHome } from "../model/rocomExtraQuery.js";
import RocomHomeCard from "../img/views/RocomHomeCard.js";
import { getWeGameUserContext } from "../model/wegameAccount.js";
import { renderComponentIsHtmlToBuffer } from "../model/renderCard.js";
import { Format, useEvent, useMessage, useRoute } from "alemonjs";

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
	const format = Format.create();
	const md = Format.createMarkdown();
	const rawArgs = String(route.rawArgs ?? "").trim();
	const finish = waiting(message, "正在查询，请稍候…");
	try {
		const context = getWeGameUserContext(event);
		const result = await getRocomHome(context, rawArgs);
		await sendCard(message, buildRocomHomeText(result), () => renderComponentIsHtmlToBuffer(RocomHomeCard, { data: buildRocomHomeCardData(result.rawPayload, result.uid) }), [
			["家园精灵", "/洛克家园精灵 " + result.uid],
			["收蛋状态", "/洛克家园状态 " + result.uid],
			["刷新", "/洛克刷新家园 " + result.uid],
			await homeAction(event, result.uid),
			...nav("订阅帮助")
		]);
	} catch (error) {
		md.addText(`查询家园失败：${error instanceof Error ? error.message : "未知错误"}`);
		format.addMarkdown(md);
		await sendNotice(message, format, [["查询帮助", "/洛克查询帮助"], ["首页", "/洛克帮助"]]);
	} finally {
		finish();
	}
};

export { rocomHome_default as default };