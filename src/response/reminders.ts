import { accessReport, getWeGameUserContext, credentialReport, inactiveReport } from '@src/model/wegameAccount';
import { merchantHistoryPage } from '@src/model/rocomMerchantRealtime';
import { createEvent, useMessage, useRoute, type EventsEnum } from 'alemonjs';
import { reply } from '@src/model/reply';
import { reminders, reminderScope } from '@src/model/reminders';
import { monitorText } from '@src/model/monitor';
export default async (e: EventsEnum) => {
  const event = createEvent({ event: e, selects: ['private.message.create', 'message.create', 'interaction.create', 'private.interaction.create'] });
  const [message] = useMessage();
  const [route] = useRoute();
  const text = event.MessageText?.trim() ?? '';

  const cmd = text.split(/\s+/)[0];

  try {
    if (cmd.endsWith('商人历史')) {
      const page = await merchantHistoryPage(route.rawArgs.join(' '));

      await reply(message, page.text, undefined, page.buttons);

      return;
    }
    if (cmd.endsWith('失效账号预览')) {
      await reply(message, event.IsMaster ? await inactiveReport() : '仅机器人主人可以查看失效预览');

      return;
    }
    if (/账号诊断|刷新账号/.test(cmd)) {
      await reply(message, await credentialReport(getWeGameUserContext({ current: event }), cmd.endsWith('刷新账号')));

      return;
    }

    if (cmd.endsWith('运行诊断')) {
      await reply(message, event.IsMaster ? monitorText() + '\n\n' + (await accessReport()) : '仅机器人主人可以查看运行诊断');

      return;
    }
    const scope = reminderScope(e as unknown as Record<string, unknown>);
    const op = cmd.match(/(取消订阅|订阅)(公告|菜园|灵感)/);

    if (!op) {
      await reply(message, await reminders.list(scope));

      return;
    }
    const input = [op[2], ...route.rawArgs].join(' ').trim();
    const result = await reminders.set(scope, input, op[1] === '订阅', Boolean(event.IsMaster));

    await reply(message, result, undefined, [['提醒列表', '/洛克提醒列表']]);
  } catch (error) {
    await reply(message, error instanceof Error && /^(用法|仅订阅人|无法确定)/.test(error.message) ? error.message : '提醒操作失败，请稍后重试');
  }
};
