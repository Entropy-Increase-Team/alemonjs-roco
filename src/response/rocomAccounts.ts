import { sendNotice } from '@src/model/reply';
import { nav } from '@src/model/bubbles';
import { waiting, reply } from '@src/model/reply';
import { buildRocomAccountsCardData, buildRocomAccountsText, getRocomAccounts } from '@src/model/rocomAccount';
import RocomAccountListCard from '@src/img/views/RocomAccountListCard';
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
    const { accounts, bindingsTotal } = await getRocomAccounts(context);

    await reply(
      message,
      buildRocomAccountsText(accounts, bindingsTotal),
      () =>
        renderComponentIsHtmlToBuffer(RocomAccountListCard, {
          data: buildRocomAccountsCardData(accounts, bindingsTotal)
        }),
      [...nav('档案', '账号帮助'), ['切换账号', '/wg账号列表'], ['QQ 登录', '/wgqq登录 '], ['微信登录', '/wgwx登录 ']]
    );
  } catch (error) {
    md.addText(`查询洛克账号列表失败：${error instanceof Error ? error.message : '未知错误'}`);
    format.addMarkdown(md);
    await sendNotice(message, format, [
      ['账号帮助', '/洛克账号帮助'],
      ['首页', '/洛克帮助']
    ]);
  } finally {
    finish();
  }
};
