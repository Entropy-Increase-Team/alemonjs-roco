import ReminderCard from '@src/img/views/ReminderCard';
import NoticeCard, { type SheetName } from '@src/img/views/NoticeCard';
import { renderComponentIsHtmlToBuffer } from '@src/model/renderCard';
import { Format } from 'alemonjs';
import { sendCard, validImage, definitelyRejected } from './reply';

export const nav = (...names: string[]) => names.map(name => [name, name === '绑定列表' ? '/wg账号列表' : '/洛克' + name]);
export function pages(prefix: string, page: number, total: number) {
  const rows: string[][] = [];

  if (page > 1) rows.push(['上一页', prefix + ' ' + (page - 1)]);
  if (page < total) rows.push(['下一页', prefix + ' ' + (page + 1)]);

  return rows;
}
export { sendNotice } from './reply';
export const fill = (label: string, command: string) => [label, command.trimEnd() + ' '];
export function renderSheet(title: SheetName, text: string, qr?: string) {
  if (text.length > 3600 || text.split('\n').length > 85) return Promise.resolve(false);

  return renderComponentIsHtmlToBuffer(NoticeCard, { title, text, qr });
}
export function sheet(message: Parameters<typeof sendCard>[0], title: SheetName, text: string, buttons: string[][], caption = '') {
  const count = text.trim().split('\n').filter(Boolean).length;
  const compact =
    ['暂无结果', '账号诊断', '运行诊断', '失效账号预览'].includes(title) ||
    (title === '提醒列表' && count <= 2) ||
    (title === '商人订阅' && text.length < 140) ||
    (title === '家园订阅' && count <= 4) ||
    (title === '换蛋订阅' && count <= 3) ||
    (title === '我的换蛋帖' && text === '你当前没有换蛋帖。') ||
    (title === '换蛋事件' && text.startsWith('暂无新匹配'));

  return sendCard(message, text, compact ? undefined : () => renderSheet(title, text), buttons, caption);
}
export async function pushCard(title: '公告更新' | '收蛋提醒' | '灵感提醒' | '菜园提醒', text: string, mention = false) {
  const lines = text.split('\n');
  const caption = title === '公告更新' ? lines.find(line => /^https:\/\/rocom\.qq\.com\//.test(line)) : undefined;
  const body = lines.filter(line => line !== caption && !/^\/洛克(?:家园 |公告 ID)\d+$/.test(line)).join('\n');
  const image =
    body.length <= 3600 &&
    lines.length <= 85 &&
    (await Promise.resolve()
      .then(() => renderComponentIsHtmlToBuffer(ReminderCard, { title, text: body }))
      .catch(() => false));
  const build = (buffer?: Buffer) => {
    const format = Format.create();

    if (mention) {
      const md = Format.createMarkdown();

      md.addMention();
      md.addNewline();
      format.addMarkdown(md);
    }
    if (buffer) {
      format.addImage(buffer);
      if (caption) format.addText(caption);
    } else format.addText(text);

    return format;
  };
  const buffer = validImage(image) ? image : undefined;

  return async (send: (format: ReturnType<typeof Format.create>) => Promise<unknown>, active = () => Promise.resolve(true)) => {
    const result = await send(build(buffer));

    if (buffer && definitelyRejected(result) && (await active())) return send(build());

    return result;
  };
}

// 只切换选择按钮，业务页码和筛选条件不变。
export function choiceGroup(raw: string) {
  const input = raw.trim();
  const suffix = input.match(/(?:^|\s)第(\d+)组$/);
  const args = suffix ? input.slice(0, suffix.index).trim() : input;
  const choices = (base: string, options: string[][], size = 6) => {
    const count = Math.max(1, Math.ceil(options.length / size));
    const index = Math.min(count, Math.max(1, Number(suffix?.[1] ?? 1)));
    const rows = options.slice((index - 1) * size, index * size);

    if (count > 1) rows.push(['换一组 ' + index + '/' + count, base.trimEnd() + ' 第' + ((index % count) + 1) + '组']);

    return rows;
  };

  return { args, choices };
}
