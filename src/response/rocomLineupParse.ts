import { sendNotice } from '@src/model/reply';
import { nav } from '@src/model/bubbles';
import { waiting, reply } from '@src/model/reply';
import RocomShareCodeTeamCard from '@src/img/views/RocomShareCodeTeamCard';
import { getShareCodeBaseUrl, normalizeShareCodeTeam, parseRocomShareCode } from '@src/model/rocomShareCode';
import { getWeGameUserContext } from '@src/model/wegameAccount';
import { Format, useEvent, useMessage, useRoute } from 'alemonjs';
import { renderComponentIsHtmlToBuffer } from '@src/model/renderCard';

export default async () => {
  const [event] = useEvent({
    selects: ['private.message.create', 'message.create', 'interaction.create', 'private.interaction.create']
  });
  const [message] = useMessage();
  const [route] = useRoute();
  const format = Format.create();
  const md = Format.createMarkdown();

  const shareCode = route.rawArgs.join(' ').trim();

  const finish = waiting(message, '正在查询，请稍候…');

  try {
    if (!shareCode) {
      throw new Error('格式：/洛克阵容解析 <阵容码>');
    }

    const context = getWeGameUserContext(event);
    const data = await parseRocomShareCode(shareCode, context.userIdentifier);
    const team = normalizeShareCodeTeam(data, await getShareCodeBaseUrl());

    if (team.teams.length === 0) {
      throw new Error('阵容码解析成功，但没有返回阵容精灵数据');
    }

    await reply(
      message,
      team.teams.map(x => x.pet.name + ' · ' + x.skills.map(k => k.name).join('、')).join('\n'),
      () => renderComponentIsHtmlToBuffer(RocomShareCodeTeamCard, { team }),
      [...nav('阵容', '战绩'), ['再次解析', '/洛克阵容解析 ']],
      '分享码 ' + (team.share_code || shareCode)
    );
  } catch (error) {
    md.addText(`阵容码解析失败：${error instanceof Error ? error.message : '未知错误'}`);
    format.addMarkdown(md);
    await sendNotice(message, format, [
      ['查询帮助', '/洛克查询帮助'],
      ['首页', '/洛克帮助']
    ]);
  } finally {
    finish();
  }
};
