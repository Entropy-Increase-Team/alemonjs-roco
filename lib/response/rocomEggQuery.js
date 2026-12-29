import { reply } from "../model/reply.js";
import RocomEggCandidatesCard from "../img/views/RocomEggCandidatesCard.js";
import RocomEggCard from "../img/views/RocomEggCard.js";
import { buildRocomEggCandidatesCardData, buildRocomEggCardData, buildRocomEggQueryText, getRocomEggQuery } from "../model/rocomEggs.js";
import { useMessage, useRoute } from "alemonjs";
import { renderComponentIsHtmlToBuffer } from "jsxp";

// src/response/rocomEggQuery.ts
var rocomEggQuery_default = async () => {
	const [route] = useRoute();
	const [message] = useMessage();
	try {
		const result = await getRocomEggQuery(route.rawArgs.join(" "));
		const text = buildRocomEggQueryText(result);
		if (result.mode === "pet") {
			const data = buildRocomEggCardData(result);
			await reply(message, text, () => renderComponentIsHtmlToBuffer(RocomEggCard, { data }), [["查看图鉴", "/洛克图鉴 " + data.petId]]);
		} else if (result.mode === "multi") {
			const data = buildRocomEggCandidatesCardData(result.keyword, result.candidates);
			data.count = String(result.total);
			data.commandHint = "第 " + result.page + "/" + result.pages + " 页 · 发送 /洛克查蛋 编号";
			const buttons = [];
			const prefix = "/洛克查蛋 " + result.keyword + " 第";
			if (result.page > 1) buttons.push(["上一页", prefix + (result.page - 1) + "页"]);
			if (result.page < result.pages) buttons.push(["下一页", prefix + (result.page + 1) + "页"]);
			await reply(message, text, () => renderComponentIsHtmlToBuffer(RocomEggCandidatesCard, { data }), buttons);
		} else await reply(message, text);
	} catch (error) {
		await reply(message, error instanceof Error ? error.message : "查蛋失败");
	}
};

export { rocomEggQuery_default as default };