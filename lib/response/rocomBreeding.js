import { nav } from "../model/bubbles.js";
import { reply as sendCard, sendNotice } from "../model/reply.js";
import RocomBreedingPairCard from "../img/views/RocomBreedingPairCard.js";
import RocomBreedingWantCard from "../img/views/RocomBreedingWantCard.js";
import { getRocomBreedingQuery, getRocomBreedingResult } from "../model/rocomEggs.js";
import { renderComponentIsHtmlToBuffer } from "../model/renderCard.js";
import { Format, useMessage, useRoute } from "alemonjs";

// src/response/rocomBreeding.ts
var rocomBreeding_default = async () => {
	const [route] = useRoute();
	const [message] = useMessage();
	const format = Format.create();
	const md = Format.createMarkdown();
	const rawArgs = route.rawArgs.join(" ").trim();
	try {
		const result = getRocomBreedingResult(rawArgs);
		if (result.mode === "pair") {
			if (await sendCard(message, result.text, () => renderComponentIsHtmlToBuffer(RocomBreedingPairCard, { data: result.data }), [
				...rawArgs.split(/\s+/).slice(0, 2).flatMap((name, i) => [["查蛋 " + (i + 1), "/洛克查蛋 " + name], ["图鉴 " + (i + 1), "/洛克图鉴 " + name]]),
				...nav("精灵帮助"),
				["发布换蛋帖", "/洛克发布换蛋帖 "]
			])) return;
		}
		if (result.mode === "want" && result.data) {
			const data = result.data;
			if (await sendCard(message, result.text, () => renderComponentIsHtmlToBuffer(RocomBreedingWantCard, { data }), [
				...rawArgs.split(/\s+/).slice(0, 2).flatMap((name, i) => [["查蛋 " + (i + 1), "/洛克查蛋 " + name], ["图鉴 " + (i + 1), "/洛克图鉴 " + name]]),
				...nav("精灵帮助"),
				["发布换蛋帖", "/洛克发布换蛋帖 "]
			])) return;
		}
		md.addText(result.mode === "want" ? result.text : result.text || getRocomBreedingQuery(rawArgs));
	} catch (error) {
		md.addText(error instanceof Error ? error.message : "查蛋或配种失败");
	}
	format.addMarkdown(md);
	await sendNotice(message, format, nav("精灵帮助"));
};

export { rocomBreeding_default as default };