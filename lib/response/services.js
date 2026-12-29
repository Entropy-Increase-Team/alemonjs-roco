import { getWeGameUserContext } from "../model/wegameAccount.js";
import { reply } from "../model/reply.js";
import { serviceQuery } from "../model/services.js";
import ServiceCard from "../img/views/ServiceCard.js";
import { useEvent, useMessage, useRoute } from "alemonjs";
import { renderComponentIsHtmlToBuffer } from "jsxp";

// src/response/services.ts
var services_default = async (e) => {
	const [event] = useEvent({ selects: [
		"private.message.create",
		"message.create",
		"interaction.create",
		"private.interaction.create"
	] });
	const [route] = useRoute();
	const [message] = useMessage();
	const command = e.MessageText?.trim().split(/\s+/)[0] ?? "";
	const title = [
		"异色榜",
		"炫彩榜",
		"商店",
		"好友关系",
		"学生"
	].find((t) => command.endsWith(t));
	if (!title) return;
	try {
		const data = await serviceQuery(getWeGameUserContext(event), title, route.rawArgs.join(" "));
		await reply(message, data.text, data.rows.length ? () => renderComponentIsHtmlToBuffer(ServiceCard, { data }) : void 0, data.buttons);
	} catch (error) {
		await reply(message, error instanceof Error ? error.message : "查询失败");
	}
};

export { services_default as default };