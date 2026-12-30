import { nav, sendNotice } from '@src/model/bubbles';
import { waiting } from '@src/model/reply';
import { forceUpdateModule } from '@src/model/rocomUpdate';
import { Format, createEvent, type EventsEnum, useMessage } from 'alemonjs';

export default async (e: EventsEnum) => {
  const [message] = useMessage();
  const event = createEvent({ event: e, selects: ['private.message.create', 'message.create', 'interaction.create', 'private.interaction.create'] });

  if (!event.IsMaster) {
    const denied = Format.create();

    denied.addText('仅机器人主人可以更新洛克插件');

    await sendNotice(message, denied, [
      ['管理帮助', '/洛克管理帮助'],
      ['首页', '/洛克帮助']
    ]);

    return;
  }
  const format = Format.create();
  const md = Format.createMarkdown();

  const finish = waiting(message, '正在处理，请稍候…');

  try {
    const result = await forceUpdateModule();

    md.addText(result.lines.join('\n'));
    format.addMarkdown(md);
    await sendNotice(message, format, nav('管理帮助', '运行诊断'));
  } catch (error) {
    md.addText(error instanceof Error ? error.message : '强制更新失败');
    format.addMarkdown(md);
    await sendNotice(message, format, nav('管理帮助', '运行诊断'));
  } finally {
    finish();
  }
};
