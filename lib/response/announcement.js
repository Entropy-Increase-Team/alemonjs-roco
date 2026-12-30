import { originalArticle, weeklyNotice } from "../data/announcement.js";
import { reminderScope, reminders } from "../model/reminders.js";
import { announce } from "./announcementShared.js";
import { reply as sendCard, waiting } from "../model/reply.js";
import { useMessage, useRoute } from "alemonjs";

// src/response/announcement.ts
var announcement_default = async (event) => {
	const [route] = useRoute();
	const [message] = useMessage();
	const e = event;
	const finish = waiting(message, "正在查询，请稍候…");
	try {
		const subscription = await Promise.resolve().then(() => reminders.menu(reminderScope(e), e.IsMaster === true)).then((keys) => keys.find(([label]) => label.endsWith("公告"))).catch(() => void 0) ?? ["提醒列表", "/洛克提醒列表"];
		if (/周更新|版本更新/.test(event.MessageText ?? "")) {
			const article = await weeklyNotice();
			const suffix = route.rawArgs.join(" ").trim();
			if (suffix === "原文") {
				await sendCard(message, article.title + "\n" + originalArticle(article.id), void 0, [["周更新", "/洛克周更新"], ["公告", "/洛克公告"]]);
				return;
			}
			await announce(message, "", "公告 ID" + article.id + " " + suffix, void 0, subscription);
			return;
		}
		await announce(message, JSON.stringify([
			e.Platform,
			e.BotId,
			e.GroupId ?? e.ChannelId,
			e.UserId
		]), route.rawArgs.join(" "), void 0, subscription);
	} catch (error) {
		const hint = error instanceof Error && /^(近期未找到|用法|公告共|列表已过期|本页没有|正文共)/.test(error.message) ? error.message : "公告获取失败，请稍后重试";
		await sendCard(message, hint);
	} finally {
		finish();
	}
};

export { announcement_default as default };