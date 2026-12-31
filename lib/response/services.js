import { nav } from "../model/bubbles.js";
import { getWeGameUserContext } from "../model/wegameAccount.js";
import { reply as sendCard, waiting } from "../model/reply.js";
import { serviceQuery } from "../model/services.js";
import ServiceCard from "../img/views/ServiceCard.js";
import { renderComponentIsHtmlToBuffer } from "../model/renderCard.js";
import { useEvent, useMessage, useRoute } from "alemonjs";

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
	const finish = waiting(message, "正在查询，请稍候…");
	try {
		const data = await serviceQuery(getWeGameUserContext(event), title, route.rawArgs.join(" "));
		await sendCard(message, data.text, data.rows.length && !(title === "好友关系" && data.rows.length <= 2) ? () => renderComponentIsHtmlToBuffer(ServiceCard, { data }) : void 0, [...data.buttons, ...nav("查询帮助")]);
	} catch (error) {
		await sendCard(message, error instanceof Error ? error.message : "查询失败");
	} finally {
		finish();
	}
};

export { services_default as default };