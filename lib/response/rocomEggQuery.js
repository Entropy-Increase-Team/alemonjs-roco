import RocomEggSizeCard from "../img/views/RocomEggSizeCard.js";
import { buildRocomSizeCardData } from "../model/rocomExtraQuery.js";
import { nav } from "../model/bubbles.js";
import { reply as sendCard } from "../model/reply.js";
import RocomEggCandidatesCard from "../img/views/RocomEggCandidatesCard.js";
import RocomEggCard from "../img/views/RocomEggCard.js";
import { buildRocomEggCandidatesCardData, buildRocomEggCardData, buildRocomEggQueryText, getRocomEggQuery } from "../model/rocomEggs.js";
import { renderComponentIsHtmlToBuffer } from "../model/renderCard.js";
import { useMessage, useRoute } from "alemonjs";

// src/response/rocomEggQuery.ts
var rocomEggQuery_default = async () => {
	const [route] = useRoute();
	const [message] = useMessage();
	try {
		const result = await getRocomEggQuery(route.rawArgs.join(" "));
		const text = buildRocomEggQueryText(result);
		if (result.mode === "pet") {
			const data = buildRocomEggCardData(result);
			await sendCard(message, text, () => renderComponentIsHtmlToBuffer(RocomEggCard, { data }), [
				["查看图鉴", "/洛克图鉴 " + data.petId],
				["配种", "/洛克配种 " + data.petId],
				...nav("精灵帮助", "换蛋广场")
			]);
		} else if (result.mode === "multi") {
			const data = buildRocomEggCandidatesCardData(result.keyword, result.candidates);
			data.count = String(result.total);
			data.commandHint = "第 " + result.page + "/" + result.pages + " 页 · 发送 /洛克查蛋 编号";
			const buttons = [];
			const prefix = "/洛克查蛋 " + result.keyword + " 第";
			if (result.page > 1) buttons.push(["上一页", prefix + (result.page - 1) + "页"]);
			if (result.page < result.pages) buttons.push(["下一页", prefix + (result.page + 1) + "页"]);
			for (const pet of data.candidates) buttons.push([pet.name, "/洛克查蛋 " + pet.id]);
			await sendCard(message, text, () => renderComponentIsHtmlToBuffer(RocomEggCandidatesCard, { data }), buttons);
		} else {
			const { height, weight } = result.parsed;
			const data = buildRocomSizeCardData({
				payload: result.payload,
				args: {
					diameter: height === null ? "" : String(height / 100),
					weight: weight === null ? "" : String(weight)
				}
			});
			await sendCard(message, text, data.hasResults ? () => renderComponentIsHtmlToBuffer(RocomEggSizeCard, { data }) : void 0, [["重新查蛋", "/洛克查蛋 "], ...nav("精灵帮助", "换蛋广场")]);
		}
	} catch (error) {
		await sendCard(message, error instanceof Error ? error.message : "查蛋失败", void 0, [["重新查蛋", "/洛克查蛋 "], ...nav("精灵帮助")]);
	}
};

export { rocomEggQuery_default as default };