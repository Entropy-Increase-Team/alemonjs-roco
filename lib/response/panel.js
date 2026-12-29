import { reply } from "../model/reply.js";
import { panel } from "../model/panel.js";
import { getWeGameUserContext } from "../model/wegameAccount.js";
import PanelCard from "../img/views/PanelCard.js";
import { useEvent, useMessage, useRoute } from "alemonjs";
import { renderComponentIsHtmlToBuffer } from "jsxp";

// src/response/panel.ts
var panel_default = async () => {
	const [event] = useEvent({ selects: [
		"private.message.create",
		"message.create",
		"interaction.create",
		"private.interaction.create"
	] });
	const [message] = useMessage();
	const [route] = useRoute();
	try {
		const data = await panel(getWeGameUserContext(event), route.rawArgs.join(" "));
		await reply(message, data.text, data.rows.length ? () => renderComponentIsHtmlToBuffer(PanelCard, { data }) : void 0, data.buttons);
	} catch (error) {
		await reply(message, error instanceof Error ? error.message : "查询面板失败");
	}
};

export { panel_default as default };