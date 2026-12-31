import { nav } from "../model/bubbles.js";
import { reply as sendCard } from "../model/reply.js";
import ActiveDate from "../img/views/ActiveDate.js";
import { buildActivityCalendarCardData, buildActivityCalendarText, fetchActivitiesInfo } from "../model/rocomActivities.js";
import { getWeGameUserContext } from "../model/wegameAccount.js";
import { renderComponentIsHtmlToBuffer } from "../model/renderCard.js";
import { useEvent, useMessage } from "alemonjs";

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
	await sendCard(message, payload ? buildActivityCalendarText(payload) : "活动暂时无法加载，请稍后发送 /洛克日历 重试。", () => renderComponentIsHtmlToBuffer(ActiveDate, { data: payload ? buildActivityCalendarCardData(payload) : void 0 }), [["活动公告", "/洛克公告 活动"], ...nav("周更新", "赛季异色")]);
};

export { active_default as default };