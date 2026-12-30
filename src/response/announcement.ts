import { weeklyNotice, originalArticle } from '@src/data/announcement';
import { reminders, reminderScope } from '@src/model/reminders';
import { announce } from './announcementShared';
import { reply, waiting } from '@src/model/reply';
import { useMessage, useRoute, type EventsEnum } from 'alemonjs';

export default async (event: EventsEnum) => {
  const [route] = useRoute();
  const [message] = useMessage();
  const e = event as unknown as Record<string, unknown>;

  const finish = waiting(message, '正在查询，请稍候…');

  try {
    const subscription = (await Promise.resolve()
      .then(() => reminders.menu(reminderScope(e), e.IsMaster === true))
      .then(keys => keys.find(([label]) => label.endsWith('公告')))
      .catch(() => undefined)) ?? ['提醒列表', '/洛克提醒列表'];

    if (/周更新|版本更新/.test(event.MessageText ?? '')) {
      const article = await weeklyNotice();
      const suffix = route.rawArgs.join(' ').trim();

      if (suffix === '原文') {
        await reply(message, article.title + '\n' + originalArticle(article.id), undefined, [
          ['周更新', '/洛克周更新'],
          ['公告', '/洛克公告']
        ]);

        return;
      }
      await announce(message, '', '公告 ID' + article.id + ' ' + suffix, undefined, subscription);

      return;
    }
    await announce(message, JSON.stringify([e.Platform, e.BotId, e.GroupId ?? e.ChannelId, e.UserId]), route.rawArgs.join(' '), undefined, subscription);
  } catch (error) {
    const hint =
      error instanceof Error && /^(近期未找到|用法|公告共|列表已过期|本页没有|正文共)/.test(error.message) ? error.message : '公告获取失败，请稍后重试';

    await reply(message, hint);
  } finally {
    finish();
  }
};
