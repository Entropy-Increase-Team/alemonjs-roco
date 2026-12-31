import { nav, sendNotice } from '@src/model/bubbles';
import { waiting } from '@src/model/reply';
import { closeEggExchange } from '@src/model/rocomEggExchange';
import { getWeGameUserContext } from '@src/model/wegameAccount';
import { Format, useEvent, useMessage, useRoute } from 'alemonjs';

export default async () => {
  const [event] = useEvent({
    selects: ['private.message.create', 'message.create', 'interaction.create', 'private.interaction.create']
  });
  const [message] = useMessage();
  const [route] = useRoute();
  const format = Format.create();
  const md = Format.createMarkdown();

  const finish = waiting(message, '正在处理，请稍候…');

  try {
    const postId = String(route.rawArgs ?? '').trim();

    if (!postId) {
      throw new Error('格式：/洛克关闭换蛋帖 <帖子ID>');
    }

    const context = getWeGameUserContext(event);

    await closeEggExchange(postId, context.userIdentifier);

    md.addText(`✅ 换蛋帖 ${postId} 已关闭。`);
    format.addMarkdown(md);
    await sendNotice(message, format, nav('我的换蛋帖', '换蛋广场'));
  } catch (error) {
    md.addText(`关闭换蛋帖失败：${error instanceof Error ? error.message : '未知错误'}`);
    format.addMarkdown(md);
    await sendNotice(message, format, nav('我的换蛋帖', '换蛋广场'));
  } finally {
    finish();
  }
};
