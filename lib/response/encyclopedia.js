import { renderSheet } from "../model/bubbles.js";
import { encyclopedia } from "../model/encyclopedia.js";
import { reply, waiting } from "../model/reply.js";
import EncyclopediaCard from "../img/views/EncyclopediaCard.js";
import { useMessage, useRoute } from "alemonjs";
import { renderComponentIsHtmlToBuffer } from "jsxp";

// src/response/encyclopedia.ts
var encyclopedia_default = async () => {
	const [route] = useRoute();
	const [message] = useMessage();
	const finish = waiting(message, "正在查询，请稍候…");
	try {
		const data = await encyclopedia(route.rawArgs.join(" "));
		await reply(message, data.text, data.rows.length ? () => renderComponentIsHtmlToBuffer(EncyclopediaCard, { data }) : () => renderSheet("暂无结果", data.text), [...data.buttons, ["图鉴帮助", "/洛克图鉴帮助"]]);
	} catch (error) {
		await reply(message, error instanceof Error ? error.message : "百科查询失败");
	} finally {
		finish();
	}
};

export { encyclopedia_default as default };