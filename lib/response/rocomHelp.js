import { reply as sendCard } from "../model/reply.js";
import ALemonJSHelpCard from "../img/views/Help.js";
import { guide } from "../model/guide.js";
import { renderComponentIsHtmlToBuffer } from "../model/renderCard.js";
import { useMessage } from "alemonjs";

// src/response/rocomHelp.ts
var rocomHelp_default = async (e) => {
	const [message] = useMessage();
	const { data, text, buttons } = await guide(/洛克登[录陆]$/.test(e.MessageText?.trim() ?? "") ? "账号" : e.MessageText?.trim().match(/(账号|精灵|图鉴|查询|订阅|管理|完整)帮助$/)?.[1] ?? "");
	await sendCard(message, text, () => renderComponentIsHtmlToBuffer(ALemonJSHelpCard, { data }), buttons);
};

export { rocomHelp_default as default };