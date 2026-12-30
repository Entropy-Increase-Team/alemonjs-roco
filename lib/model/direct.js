import { dispatchBubble } from "./reply.js";
import { MessageDirect, getConfigValue } from "alemonjs";

// src/model/direct.ts
function legacyQQ(bot) {
	const config = getConfigValue();
	return ["qq-bot", "@alemonjs/qq-bot"].some((key) => {
		const section = config?.[key];
		return !!bot && (String(section?.app_id ?? "") === bot || Object.hasOwn(section?.bots ?? {}, bot));
	});
}
function deliveryAddress(scope) {
	const { bot, platform, target, destination } = scope;
	if (platform ? platform !== "qq-bot" && platform !== "@alemonjs/qq-bot" : !legacyQQ(bot)) return target;
	const allowed = scope.private ? /^(C2C|DIRECT):.+$/ : /^(GROUP|GUILD):.+$/;
	if (allowed.test(target)) return target;
	if (destination && allowed.test(destination)) {
		if (destination.startsWith("GUILD:")) return "GUILD:" + target;
		if (destination.endsWith(":" + target)) return destination;
	}
	return (scope.private ? "C2C:" : "GROUP:") + target;
}
function sendDirect(scope, format, buttons = []) {
	const direct = MessageDirect.create();
	const BotId = scope.bot;
	const address = deliveryAddress(scope);
	const submit = (format) => scope.private ? direct.sendToUser({
		OpenID: address,
		BotId,
		format
	}) : direct.sendToChannel({
		SpaceId: address,
		BotId,
		format
	});
	return dispatchBubble(submit, format, buttons);
}

export { deliveryAddress, sendDirect };