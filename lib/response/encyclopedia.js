import { encyclopedia } from "../model/encyclopedia.js";
import { reply } from "../model/reply.js";
import EncyclopediaCard from "../img/views/EncyclopediaCard.js";
import { useMessage, useRoute } from "alemonjs";
import { renderComponentIsHtmlToBuffer } from "jsxp";

// src/response/encyclopedia.ts
var encyclopedia_default = async () => {
	const [route] = useRoute();
	const [message] = useMessage();
	try {
		const data = await encyclopedia(route.rawArgs.join(" "));
		await reply(message, data.text, data.rows.length ? () => renderComponentIsHtmlToBuffer(EncyclopediaCard, { data }) : void 0, data.buttons);
	} catch (error) {
		await reply(message, error instanceof Error ? error.message : "百科查询失败");
	}
};

export { encyclopedia_default as default };