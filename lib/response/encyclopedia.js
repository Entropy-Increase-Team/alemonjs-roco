import { encyclopedia } from "../model/encyclopedia.js";
import { reply as sendCard, waiting } from "../model/reply.js";
import { renderComponentIsHtmlToBuffer } from "../model/renderCard.js";
import EncyclopediaCard from "../img/views/EncyclopediaCard.js";
import { useMessage, useRoute } from "alemonjs";

// src/response/encyclopedia.ts
var encyclopedia_default = async () => {
	const [route] = useRoute();
	const [message] = useMessage();
	const finish = waiting(message, "正在查询，请稍候…");
	try {
		const data = await encyclopedia(route.rawArgs.join(" "));
		await sendCard(message, data.text, data.rows.length ? () => renderComponentIsHtmlToBuffer(EncyclopediaCard, { data }) : void 0, [...data.buttons, ["图鉴帮助", "/洛克图鉴帮助"]]);
	} catch (error) {
		await sendCard(message, error instanceof Error ? error.message : "百科查询失败");
	} finally {
		finish();
	}
};

export { encyclopedia_default as default };