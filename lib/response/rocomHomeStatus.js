import { homeAction, queryRocomEggStatus } from "../model/rocomEggSubscription.js";
import { sendNotice, waiting } from "../model/reply.js";
import { nav, sheet } from "../model/bubbles.js";
import { getWeGameUserContext } from "../model/wegameAccount.js";
import { Format, useEvent, useMessage, useRoute } from "alemonjs";

// src/response/rocomHomeStatus.ts
var rocomHomeStatus_default = async () => {
	const [event] = useEvent({ selects: [
		"private.message.create",
		"message.create",
		"interaction.create",
		"private.interaction.create"
	] });
	const [message] = useMessage();
	const [route] = useRoute();
	const format = Format.create();
	const md = Format.createMarkdown();
	const targetUid = String(route.rawArgs ?? "").trim();
	const finish = waiting(message, "正在查询，请稍候…");
	try {
		if (!targetUid) throw new Error("格式：/洛克家园状态 <UID>  查询家园蛋状态");
		const context = getWeGameUserContext(event);
		const text = await queryRocomEggStatus(targetUid, context.userIdentifier);
		await sheet(message, "家园状态", text, [
			["家园", "/洛克家园 " + targetUid],
			["家园精灵", "/洛克家园精灵 " + targetUid],
			await homeAction(event, targetUid),
			...nav("我的家园订阅")
		]);
	} catch (error) {
		md.addText(`查询家园蛋状态失败：${error instanceof Error ? error.message : "未知错误"}`);
		format.addMarkdown(md);
		await sendNotice(message, format, [["查询帮助", "/洛克查询帮助"], ["首页", "/洛克帮助"]]);
	} finally {
		finish();
	}
};

export { rocomHomeStatus_default as default };