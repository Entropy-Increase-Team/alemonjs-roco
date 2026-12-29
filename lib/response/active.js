import ActiveDate from "../img/views/ActiveDate.js";
import { buildActivityCalendarCardData, buildActivityCalendarText, fetchActivitiesInfo } from "../model/rocomActivities.js";
import { getWeGameUserContext } from "../model/wegameAccount.js";
import { Format, useEvent, useMessage } from "alemonjs";
import { renderComponentIsHtmlToBuffer } from "jsxp";

// src/response/active.ts
var active_default = async () => {
	const [message] = useMessage();
	const [event] = useEvent({ selects: [
		"private.message.create",
		"message.create",
		"interaction.create",
		"private.interaction.create"
	] });
	const payload = await fetchActivitiesInfo(false, getWeGameUserContext(event).userIdentifier).catch(() => null);
	const img = await renderComponentIsHtmlToBuffer(ActiveDate, { data: payload ? buildActivityCalendarCardData(payload) : void 0 }).catch(() => false);
	const format = Format.create();
	if (Buffer.isBuffer(img) && img.length) format.addImage(img);
	else format.addText(payload ? buildActivityCalendarText(payload) : "活动暂时无法加载，请稍后发送 /洛克日历 重试。");
	return message.send({ format });
};

export { active_default as default };