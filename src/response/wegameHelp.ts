import { nav } from '@src/model/bubbles';
import { reply } from '@src/model/reply';
import WeGameHelpCard from '@src/img/views/WeGameHelp';
import { buildWeGameHelpText, getWeGameHelpCardData } from '@src/model/wegame';
import { useMessage } from 'alemonjs';
import { renderComponentIsHtmlToBuffer } from '@src/model/renderCard';

export default async () => {
  const [message] = useMessage();
  const data = getWeGameHelpCardData();
  const hasHelpItems =
    Array.isArray(data.categories) && data.categories.some((group: { items?: unknown[] }) => Array.isArray(group.items) && group.items.length > 0);

  await reply(message, buildWeGameHelpText(), hasHelpItems ? () => renderComponentIsHtmlToBuffer(WeGameHelpCard, { data }) : undefined, [
    ...nav('账号帮助', '绑定列表', '帮助'),
    ['QQ登录', '/wgqq登录 '],
    ['微信登录', '/wgwx登录 ']
  ]);
};
