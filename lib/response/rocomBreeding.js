import { reply } from "../model/reply.js";
import RocomBreedingPairCard from "../img/views/RocomBreedingPairCard.js";
import RocomBreedingWantCard from "../img/views/RocomBreedingWantCard.js";
import { getRocomBreedingQuery, getRocomBreedingResult } from "../model/rocomEggs.js";
import { Format, useMessage, useRoute } from "alemonjs";
import { renderComponentIsHtmlToBuffer } from "jsxp";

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
			if (await reply(message, void 0, () => renderComponentIsHtmlToBuffer(RocomBreedingPairCard, { data: result.data }))) return;
		}
		if (result.mode === "want" && result.data) {
			const data = result.data;
			if (await reply(message, void 0, () => renderComponentIsHtmlToBuffer(RocomBreedingWantCard, { data }))) return;
		}
		md.addText(result.mode === "want" ? result.text : result.text || getRocomBreedingQuery(rawArgs));
	} catch (error) {
		md.addText(error instanceof Error ? error.message : "查蛋或配种失败");
	}
	format.addMarkdown(md);
	await message.send({ format });
};

export { rocomBreeding_default as default };