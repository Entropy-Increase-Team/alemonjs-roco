import { nav } from "../model/bubbles.js";
import { reply as sendCard } from "../model/reply.js";
import WeGameHelpCard from "../img/views/WeGameHelp.js";
import { buildWeGameHelpText, getWeGameHelpCardData } from "../model/wegame.js";
import { renderComponentIsHtmlToBuffer } from "../model/renderCard.js";
import { useMessage } from "alemonjs";

// src/response/wegameHelp.ts
var wegameHelp_default = async () => {
	const [message] = useMessage();
	const data = getWeGameHelpCardData();
	const hasHelpItems = Array.isArray(data.categories) && data.categories.some((group) => Array.isArray(group.items) && group.items.length > 0);
	await sendCard(message, buildWeGameHelpText(), hasHelpItems ? () => renderComponentIsHtmlToBuffer(WeGameHelpCard, { data }) : void 0, [
		...nav("账号帮助", "绑定列表", "帮助"),
		["QQ登录", "/wgqq登录 "],
		["微信登录", "/wgwx登录 "]
	]);
};

export { wegameHelp_default as default };