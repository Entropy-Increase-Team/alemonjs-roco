import { sendNotice } from "../model/reply.js";
import { nav } from "../model/bubbles.js";
import { subscribeRocomMerchant } from "../model/rocomMerchantSubscription.js";
import { Format, useEvent, useMessage, useRoute } from "alemonjs";

// src/response/rocomMerchantSubscribe.ts
var rocomMerchantSubscribe_default = async () => {
	const [event] = useEvent({ selects: [
		"private.message.create",
		"message.create",
		"interaction.create",
		"private.interaction.create"
	] });
	const [route] = useRoute();
	const [message] = useMessage();
	const format = Format.create();
	const md = Format.createMarkdown();
	const rawArgs = route.rawArgs.join(" ").trim();
	try {
		md.addText(await subscribeRocomMerchant(event, rawArgs));
	} catch (error) {
		md.addText(error instanceof Error ? error.message : "远行商人订阅操作失败");
	}
	format.addMarkdown(md);
	await sendNotice(message, format, nav("商人订阅详情", "今日远行商人"));
};

export { rocomMerchantSubscribe_default as default };