import { DeliveryError, monitor } from "./model/monitor.js";
import { reminders } from "./model/reminders.js";
import { rocoExpose } from "./expose/index.js";
import { checkRocomEggSubscriptions, getEggSubscriptionCron } from "./model/rocomEggSubscription.js";
import { checkRocomMerchantSubscriptions, getMerchantSubscriptionCron } from "./model/rocomMerchantSubscription.js";
import router_default from "./router.js";
import { setCron } from "alemonjs";

// src/index.ts
var src_default = defineChildren({
	register() {
		return {
			responseRouter: router_default,
			expose: rocoExpose
		};
	},
	onCreated() {
		getMerchantSubscriptionCron().then((cron) => setCron(cron, monitor("远行商人", cron, checkRocomMerchantSubscriptions)));
		getEggSubscriptionCron().then((cron) => setCron(cron, monitor("家园蛋", cron, checkRocomEggSubscriptions)));
		const interval = "0 */5 * * * *";
		setCron(interval, monitor("公告、菜园与灵感", interval, async () => {
			await reminders.poll();
			const { pending, failed } = await reminders.status();
			if (failed || pending) throw new DeliveryError(pending, failed);
		}));
		logger.info("洛克王国助手 Server Done");
	}
});

export { src_default as default };