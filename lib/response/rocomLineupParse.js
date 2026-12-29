import { reply } from "../model/reply.js";
import RocomShareCodeTeamCard from "../img/views/RocomShareCodeTeamCard.js";
import { getShareCodeBaseUrl, normalizeShareCodeTeam, parseRocomShareCode } from "../model/rocomShareCode.js";
import { getWeGameUserContext } from "../model/wegameAccount.js";
import { Format, useEvent, useMessage, useRoute } from "alemonjs";
import { renderComponentIsHtmlToBuffer } from "jsxp";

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
	const statusFormat = Format.create();
	const statusMarkdown = Format.createMarkdown();
	const format = Format.create();
	const md = Format.createMarkdown();
	const shareCode = String(route.rawArgs ?? "").trim();
	try {
		if (!shareCode) throw new Error("格式：+阵容解析 <阵容码>");
		statusMarkdown.addText("正在解析阵容码...");
		statusFormat.addMarkdown(statusMarkdown);
		message.send({ format: statusFormat });
		const context = getWeGameUserContext(event);
		const data = await parseRocomShareCode(shareCode, context.userIdentifier);
		const team = normalizeShareCodeTeam(data, await getShareCodeBaseUrl());
		if (team.teams.length === 0) throw new Error("阵容码解析成功，但没有返回阵容精灵数据");
		if (await reply(message, void 0, () => renderComponentIsHtmlToBuffer(RocomShareCodeTeamCard, { team }))) return;
		md.addText(team.teams.map((x) => x.pet.name + " · " + x.skills.map((k) => k.name).join("、")).join("\n"));
		format.addMarkdown(md);
		await message.send({ format });
	} catch (error) {
		md.addText(`阵容码解析失败：${error instanceof Error ? error.message : "未知错误"}`);
		format.addMarkdown(md);
		await message.send({ format });
	}
};

export { rocomLineupParse_default as default };