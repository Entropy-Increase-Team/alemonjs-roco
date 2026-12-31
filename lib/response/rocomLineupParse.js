import { reply as sendCard, sendNotice, waiting } from "../model/reply.js";
import { nav } from "../model/bubbles.js";
import RocomShareCodeTeamCard from "../img/views/RocomShareCodeTeamCard.js";
import { getShareCodeBaseUrl, normalizeShareCodeTeam, parseRocomShareCode } from "../model/rocomShareCode.js";
import { getWeGameUserContext } from "../model/wegameAccount.js";
import { renderComponentIsHtmlToBuffer } from "../model/renderCard.js";
import { Format, useEvent, useMessage, useRoute } from "alemonjs";

// src/response/rocomLineupParse.ts
var rocomLineupParse_default = async () => {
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
	const shareCode = route.rawArgs.join(" ").trim();
	const finish = waiting(message, "正在查询，请稍候…");
	try {
		if (!shareCode) throw new Error("格式：/洛克阵容解析 <阵容码>");
		const context = getWeGameUserContext(event);
		const data = await parseRocomShareCode(shareCode, context.userIdentifier);
		const team = normalizeShareCodeTeam(data, await getShareCodeBaseUrl());
		if (team.teams.length === 0) throw new Error("阵容码解析成功，但没有返回阵容精灵数据");
		await sendCard(message, team.teams.map((x) => x.pet.name + " · " + x.skills.map((k) => k.name).join("、")).join("\n"), () => renderComponentIsHtmlToBuffer(RocomShareCodeTeamCard, { team }), [...nav("阵容", "战绩"), ["再次解析", "/洛克阵容解析 "]], "分享码 " + (team.share_code || shareCode));
	} catch (error) {
		md.addText(`阵容码解析失败：${error instanceof Error ? error.message : "未知错误"}`);
		format.addMarkdown(md);
		await sendNotice(message, format, [["查询帮助", "/洛克查询帮助"], ["首页", "/洛克帮助"]]);
	} finally {
		finish();
	}
};

export { rocomLineupParse_default as default };