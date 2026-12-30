import { sendNotice, waiting } from "../model/reply.js";
import { nav, sheet } from "../model/bubbles.js";
import { buildRocomSearchText, searchRocomPlayer } from "../model/rocomQuery.js";
import { getWeGameUserContext } from "../model/wegameAccount.js";
import { Format, useEvent, useMessage, useRoute } from "alemonjs";

// src/response/rocomSearch.ts
var rocomSearch_default = async () => {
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
		const result = await searchRocomPlayer(context, rawArgs);
		await sheet(message, "玩家名片", buildRocomSearchText(result.uid, result.rows), [
			["家园", "/洛克家园 " + result.uid],
			["家园精灵", "/洛克家园精灵 " + result.uid],
			...nav("查询帮助")
		]);
		return;
	} catch (error) {
		md.addText(`玩家搜索失败：${error instanceof Error ? error.message : "未知错误"}`);
	} finally {
		finish();
	}
	format.addMarkdown(md);
	await sendNotice(message, format, [["查询帮助", "/洛克查询帮助"], ["首页", "/洛克帮助"]]);
};

export { rocomSearch_default as default };