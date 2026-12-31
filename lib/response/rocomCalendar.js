import { reply as sendCard, sendNotice, waiting } from "../model/reply.js";
import { nav } from "../model/bubbles.js";
import RocomActivityCalendarCard from "../img/views/RocomActivityCalendarCard.js";
import { buildActivityCalendarCardData, buildActivityCalendarText, fetchActivitiesInfo } from "../model/rocomActivities.js";
import { getWeGameUserContext } from "../model/wegameAccount.js";
import { renderComponentIsHtmlToBuffer } from "../model/renderCard.js";
import { Format, useEvent, useMessage } from "alemonjs";

// src/response/rocomCalendar.ts
var rocomCalendar_default = async () => {
	const [event] = useEvent({ selects: [
		"private.message.create",
		"message.create",
		"interaction.create",
		"private.interaction.create"
	] });
	const [message] = useMessage();
	const format = Format.create();
	const md = Format.createMarkdown();
	const finish = waiting(message, "正在查询，请稍候…");
	try {
		const context = getWeGameUserContext(event);
		const payload = await fetchActivitiesInfo(false, context.userIdentifier);
		const cardData = buildActivityCalendarCardData(payload);
		await sendCard(message, buildActivityCalendarText(payload), () => renderComponentIsHtmlToBuffer(RocomActivityCalendarCard, { data: cardData }), [["活动公告", "/洛克公告 活动"], ...nav("周更新", "赛季异色")]);
	} catch (error) {
		md.addText(`活动日历查询失败：${error instanceof Error ? error.message : "未知错误"}`);
		format.addMarkdown(md);
		await sendNotice(message, format, [["查询帮助", "/洛克查询帮助"], ["首页", "/洛克帮助"]]);
	} finally {
		finish();
	}
};

export { rocomCalendar_default as default };