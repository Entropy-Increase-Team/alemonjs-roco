import { monitor, DeliveryError } from './model/monitor';
import { reminders } from './model/reminders';
import { rocoExpose } from './expose';
import { setCron } from 'alemonjs';
import { checkRocomEggSubscriptions, getEggSubscriptionCron } from './model/rocomEggSubscription';
import { checkRocomMerchantSubscriptions, getMerchantSubscriptionCron } from './model/rocomMerchantSubscription';
import router from './router';

export default defineChildren({
  register() {
    return {
      responseRouter: router,
      expose: rocoExpose
    };
  },
  onCreated() {
    void getMerchantSubscriptionCron().then(cron => setCron(cron, monitor('远行商人', cron, checkRocomMerchantSubscriptions)));
    void getEggSubscriptionCron().then(cron => setCron(cron, monitor('家园蛋', cron, checkRocomEggSubscriptions)));
    const interval = '0 */5 * * * *';

    setCron(
      interval,
      monitor('公告、菜园与灵感', interval, async () => {
        await reminders.poll();
        const { pending, failed } = await reminders.status();

        if (failed || pending) throw new DeliveryError(pending, failed);
      })
    );
    logger.info('洛克王国助手 Server Done');
  }
});
