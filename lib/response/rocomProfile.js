import { reply as sendCard, sendNotice, waiting } from "../model/reply.js";
import { nav } from "../model/bubbles.js";
import { buildRocomProfileCardData, buildRocomProfileText, getRocomProfile } from "../model/rocomQuery.js";
import RocomProfileCard from "../img/views/RocomProfileCard.js";
import { getWeGameUserContext } from "../model/wegameAccount.js";
import { renderComponentIsHtmlToBuffer } from "../model/renderCard.js";
import { Format, useEvent, useMessage } from "alemonjs";

// src/response/rocomProfile.ts
var rocomProfile_default = async () => {
	const [event] = useEvent({ selects: [
		"private.message.create",
		"message.create",
		"interaction.create",
		"private.interaction.create"
	] });
	const [message] = useMessage();
	const format = Format.create();
	const md = Format.createMarkdown();
	const finish = waiting(message, "正在查询，请稍候…");
	try {
		const context = getWeGameUserContext(event);
		const profile = await getRocomProfile(context);
		const uid = String(profile.role?.id ?? "").trim();
		const caption = /^\d+$/.test(uid) ? "UID " + uid : "";
		await sendCard(message, buildRocomProfileText(profile).split("\n").filter((line) => !line.startsWith("角色ID：")).join("\n"), () => renderComponentIsHtmlToBuffer(RocomProfileCard, { data: buildRocomProfileCardData(profile) }), [
			...nav("家园", "战绩", "精灵列表", "阵容"),
			["切换账号", "/wg账号列表"],
			["刷新", "/洛克档案"]
		], caption);
	} catch (error) {
		md.addText(`查询洛克档案失败：${error instanceof Error ? error.message : "未知错误"}`);
		format.addMarkdown(md);
		await sendNotice(message, format, [["查询帮助", "/洛克查询帮助"], ["首页", "/洛克帮助"]]);
	} finally {
		finish();
	}
};

export { rocomProfile_default as default };