import { sendNotice } from '@src/model/reply';
import { nav } from '@src/model/bubbles';
import { waiting, reply } from '@src/model/reply';
import { buildRocomProfileCardData, buildRocomProfileText, getRocomProfile } from '@src/model/rocomQuery';
import RocomProfileCard from '@src/img/views/RocomProfileCard';
import { getWeGameUserContext } from '@src/model/wegameAccount';
import { Format, useEvent, useMessage } from 'alemonjs';
import { renderComponentIsHtmlToBuffer } from '@src/model/renderCard';

export default async () => {
  const [event] = useEvent({
    selects: ['private.message.create', 'message.create', 'interaction.create', 'private.interaction.create']
  });
  const [message] = useMessage();
  const format = Format.create();
  const md = Format.createMarkdown();

  const finish = waiting(message, '正在查询，请稍候…');

  try {
    const context = getWeGameUserContext(event);
    const profile = await getRocomProfile(context);

    const uid = String(profile.role?.id ?? '').trim();
    const caption = /^\d+$/.test(uid) ? 'UID ' + uid : '';

    await reply(
      message,
      buildRocomProfileText(profile)
        .split('\n')
        .filter(line => !line.startsWith('角色ID：'))
        .join('\n'),
      () =>
        renderComponentIsHtmlToBuffer(RocomProfileCard, {
          data: buildRocomProfileCardData(profile)
        }),
      [...nav('家园', '战绩', '精灵列表', '阵容'), ['切换账号', '/wg账号列表'], ['刷新', '/洛克档案']],
      caption
    );
  } catch (error) {
    md.addText(`查询洛克档案失败：${error instanceof Error ? error.message : '未知错误'}`);
    format.addMarkdown(md);
    await sendNotice(message, format, [
      ['查询帮助', '/洛克查询帮助'],
      ['首页', '/洛克帮助']
    ]);
  } finally {
    finish();
  }
};
