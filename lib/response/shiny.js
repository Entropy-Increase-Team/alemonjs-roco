import { reply } from "../model/reply.js";
import { getWeGameUserContext } from "../model/wegameAccount.js";
import { shinyReport } from "../model/shiny.js";
import ShinyCard from "../img/views/ShinyCard.js";
import { useEvent, useMessage, useRoute } from "alemonjs";
import { renderComponentIsHtmlToBuffer } from "jsxp";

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
	if (args && !/^S5$/i.test(args)) {
		await reply(message, "发送 /洛克赛季异色 查询当季，或追加 S5 查看历史资料");
		return;
	}
	const data = await shinyReport(getWeGameUserContext(event).userIdentifier, Boolean(args));
	await reply(message, data.text, () => renderComponentIsHtmlToBuffer(ShinyCard, { data }), [
		["周更新", "/洛克周更新"],
		["日历", "/洛克日历"],
		args ? ["当季", "/洛克赛季异色"] : ["历史 S5", "/洛克赛季异色 S5"]
	]);
};

export { shiny_default as default };