import { choiceGroup, nav, sheet, pages } from '@src/model/bubbles';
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

      await sheet(message, '商人历史', page.text, [...page.buttons, ...nav('今日远行商人', '商人商品')]);

      return;
    }
    if (cmd.endsWith('失效账号预览')) {
      if (event.IsMaster) await sheet(message, '失效账号预览', await inactiveReport(), nav('运行诊断', '管理帮助'));
      else await reply(message, '仅机器人主人可以查看失效预览');

      return;
    }
    if (/账号诊断|刷新账号/.test(cmd)) {
      await sheet(
        message,
        '账号诊断',
        await credentialReport(getWeGameUserContext({ current: event }), cmd.endsWith('刷新账号')),
        nav('绑定列表', '账号列表', '刷新账号', '账号帮助')
      );

      return;
    }

    if (cmd.endsWith('运行诊断')) {
      if (event.IsMaster) await sheet(message, '运行诊断', monitorText() + '\n\n' + (await accessReport()), nav('管理帮助', '素材'));
      else await reply(message, '仅机器人主人可以查看运行诊断');

      return;
    }
    const scope = reminderScope(e as unknown as Record<string, unknown>);
    const op = cmd.match(/(取消订阅|订阅)(公告|菜园|灵感)/);

    if (!op) {
      const lines = (await reminders.list(scope)).split('\n');
      const { args, choices } = choiceGroup(route.rawArgs.join(' '));
      const total = Math.max(1, Math.ceil(lines.length / 10));
      const page = Number(args || 1);

      if (!Number.isInteger(page) || page < 1 || page > total) return reply(message, '提醒列表共 ' + total + ' 页', undefined, nav('提醒列表'));
      const visible = lines.slice((page - 1) * 10, page * 10);
      const prefix = total > 1 ? '第 ' + page + ' / ' + total + ' 页\n' : '';
      const menu = await reminders.menu(scope, Boolean(event.IsMaster));

      await sheet(message, '提醒列表', prefix + visible.join('\n'), [
        ...pages('/洛克提醒列表', page, total),
        ...nav('我的家园订阅', '商人订阅详情', '我的换蛋订阅', '订阅帮助'),
        ...choices('/洛克提醒列表 ' + page, menu)
      ]);

      return;
    }
    const input = [op[2], ...route.rawArgs].join(' ').trim();
    const result = await reminders.set(scope, input, op[1] === '订阅', Boolean(event.IsMaster));

    await reply(message, result, undefined, [['提醒列表', '/洛克提醒列表']]);
  } catch (error) {
    await reply(message, error instanceof Error && /^(用法|仅订阅人|无法确定)/.test(error.message) ? error.message : '提醒操作失败，请稍后重试');
  }
};
