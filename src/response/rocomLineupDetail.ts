import { sendNotice } from '@src/model/reply';
import { nav } from '@src/model/bubbles';
import { waiting, reply } from '@src/model/reply';
import RocomLineupCard from '@src/img/views/RocomLineupCard';
import { buildRocomLineupDetailText, getRocomLineupDetail } from '@src/model/rocomLineup';
import { getWeGameUserContext } from '@src/model/wegameAccount';
import { Format, useEvent, useMessage, useRoute } from 'alemonjs';
import { renderComponentIsHtmlToBuffer } from '@src/model/renderCard';

export default async () => {
  const [event] = useEvent({
    selects: ['private.message.create', 'message.create', 'interaction.create', 'private.interaction.create']
  });
  const [route] = useRoute();
  const [message] = useMessage();
  const format = Format.create();
  const md = Format.createMarkdown();
  const [rawArgs, back = ''] = route.rawArgs.join(' ').trim().split(' 返回 ');

  const finish = waiting(message, '正在查询，请稍候…');

  try {
    const context = getWeGameUserContext(event);
    const result = await getRocomLineupDetail(context, rawArgs);

    await reply(
      message,
      buildRocomLineupDetailText(result),
      () =>
        renderComponentIsHtmlToBuffer(RocomLineupCard, {
          data: {
            mode: 'detail',
            category: '',
            pageNo: 1,
            totalPages: 1,
            lineups: [result]
          }
        }),
      [
        ['阵容', ('/洛克阵容 ' + back).trim()],
        ...nav('战绩', '精灵列表'),
        ...result.pets
          .filter(p => p.name)
          .slice(0, 6)
          .map(p => [p.name, '/洛克图鉴 ' + p.name])
      ],
      result.shareCode && result.shareCode !== result.id ? '分享码 ' + result.shareCode : ''
    );
  } catch (error) {
    md.addText(`查询阵容失败：${error instanceof Error ? error.message : '未知错误'}`);
    format.addMarkdown(md);
    await sendNotice(message, format, [
      ['查询帮助', '/洛克查询帮助'],
      ['首页', '/洛克帮助']
    ]);
  } finally {
    finish();
  }
};
