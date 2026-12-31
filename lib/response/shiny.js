import { reply as sendCard } from "../model/reply.js";
import { getWeGameUserContext } from "../model/wegameAccount.js";
import { archiveId, shinyReport } from "../model/shiny.js";
import { renderComponentIsHtmlToBuffer } from "../model/renderCard.js";
import ShinyCard from "../img/views/ShinyCard.js";
import { useEvent, useMessage, useRoute } from "alemonjs";

// src/response/shiny.ts
var shiny_default = async () => {
	const [event] = useEvent({ selects: [
		"private.message.create",
		"message.create",
		"interaction.create",
		"private.interaction.create"
	] });
	const [route] = useRoute();
	const [message] = useMessage();
	const args = route.rawArgs.join(" ").trim();
	if (args && args.toUpperCase() !== archiveId) {
		await sendCard(message, "发送 /洛克赛季异色 查询当季，或追加 " + archiveId + " 查看历史资料");
		return;
	}
	const data = await shinyReport(getWeGameUserContext(event).userIdentifier, Boolean(args));
	await sendCard(message, data.text, () => renderComponentIsHtmlToBuffer(ShinyCard, { data }), [
		["周更新", "/洛克周更新"],
		["日历", "/洛克日历"],
		args ? ["当季", "/洛克赛季异色"] : ["历史 " + archiveId, "/洛克赛季异色 " + archiveId]
	]);
};

export { shiny_default as default };