import { sendNotice } from '@src/model/reply';
import { waiting, reply } from '@src/model/reply';
import { nav, sheet } from '@src/model/bubbles';
import { searchRocomPlayer } from '@src/model/rocomQuery';
import { getWeGameUserContext } from '@src/model/wegameAccount';
import { Format, useEvent, useMessage, useRoute } from 'alemonjs';

export default async () => {
  const [event] = useEvent({
    selects: ['private.message.create', 'message.create', 'interaction.create', 'private.interaction.create']
  });
  const [route] = useRoute();
  const [message] = useMessage();
  const format = Format.create();
  const md = Format.createMarkdown();
  const rawArgs = String(route.rawArgs ?? '').trim();

  const finish = waiting(message, '正在查询，请稍候…');

  try {
    const context = getWeGameUserContext(event);
    const result = await searchRocomPlayer(context, rawArgs);

    const details = result.rows
      .filter(row => (row.label || row.field) && String(row.value).trim() !== result.uid)
      .map(row => (row.label || row.field) + '：' + (row.value || '未返回'))
      .join('\n');
    const keys = [['家园', '/洛克家园 ' + result.uid], ['家园精灵', '/洛克家园精灵 ' + result.uid], ...nav('查询帮助')];

    if (!details) await reply(message, '未找到玩家资料，请检查 UID。', undefined, [['重新查询', '/洛克uid '], ...nav('查询帮助')]);
    else await sheet(message, '玩家名片', details, keys, 'UID ' + result.uid);

    return;
  } catch (error) {
    md.addText(`玩家搜索失败：${error instanceof Error ? error.message : '未知错误'}`);
  } finally {
    finish();
  }

  format.addMarkdown(md);
  await sendNotice(message, format, [
    ['查询帮助', '/洛克查询帮助'],
    ['首页', '/洛克帮助']
  ]);
};
