import { sheet, nav, fill } from '@src/model/bubbles';
import { reply } from '@src/model/reply';
import { withArtwork } from '@src/model/materials';
import { petCandidates } from '@src/data/index';
import PetDetailCard from '@src/img/views/PetDetailCard';
import { type EventsEnum, useMessage, useRoute } from 'alemonjs';
import { renderComponentIsHtmlToBuffer } from '@src/model/renderCard';

export default async (event: EventsEnum) => {
  const [route] = useRoute();
  const [message] = useMessage();

  const input = String(
    route.param('keyword') ??
      event.MessageText?.trim()
        .replace(/^[/#＃]/, '')
        .replace(/(图鉴|技能)$/, '') ??
      ''
  ).trim();

  const page = Number(input.match(/\s+第(\d+)页$/)?.[1] ?? 1);
  const petName = input.replace(/\s+第\d+页$/, '');
  const matches = petCandidates(petName);

  if (matches.length !== 1) {
    const pages = Math.ceil(matches.length / 10);

    if (!pages || page < 1 || page > pages) {
      await sheet(message, '暂无结果', pages ? '候选共 ' + pages + ' 页' : '未找到精灵，请检查名称。例如 /洛克图鉴 迪莫', [
        fill('重新查询', '/洛克图鉴'),
        ...nav('图鉴帮助', '宠物')
      ]);

      return;
    }
    const prefix = '/洛克图鉴 ' + petName + ' 第';
    const buttons: string[][] = [];

    if (page > 1) buttons.push(['上一页', prefix + (page - 1) + '页']);
    if (page < pages) buttons.push(['下一页', prefix + (page + 1) + '页']);
    const choices = matches.slice((page - 1) * 10, page * 10);

    for (const pet of choices) buttons.push([pet.name, '/洛克图鉴 ' + (pet.sourceId ?? pet.name)]);
    const rows = choices.map(p => p.name + ' #' + (p.sourceId ?? p.id));

    await sheet(message, '图鉴候选', ['图鉴候选 ' + page + '/' + pages + ' 页 · 发送 /洛克图鉴 编号', ...rows].join('\n'), buttons);

    return;
  }
  const info = matches[0];
  const total = info.skills.length;
  const pages = Math.max(1, Math.ceil(total / 8));

  if (page < 1 || page > pages) {
    await reply(message, '技能手册共 ' + pages + ' 页');

    return;
  }
  const pet = { ...info, skills: info.skills.slice((page - 1) * 8, page * 8) };
  const cmd = '/洛克图鉴 ' + (pet.sourceId ?? pet.id) + ' 第';
  const text = [
    pet.name + ' #' + (pet.sourceId ?? pet.id) + ' · ' + page + '/' + pages,
    [pet.element].flat().join(' / '),
    pet.hp ? '生命、物攻、魔攻、物防、魔防、速度 ' + [pet.hp, pet.atk, pet.mat, pet.def, pet.mdf, pet.spd].join(' / ') : '种族值待收录',
    pet.trait.name,
    pet.skills.map(s => s.name).join('、') || '技能待收录',
    pet.variants && pet.variants.length > 1 ? '同名编号 ' + pet.variants.join('、') : ''
  ]
    .filter(Boolean)
    .join('\n');
  const buttons = [...(pet.sourceId ? [['查蛋', '/洛克查蛋 ' + pet.sourceId]] : []), ...pet.skills.map(s => [s.name, '/洛克技能 ' + s.name])];

  if (page > 1) buttons.push(['上一页', cmd + (page - 1) + '页']);
  if (page < pages) buttons.push(['下一页', cmd + (page + 1) + '页']);
  await reply(
    message,
    text,
    async () => renderComponentIsHtmlToBuffer(PetDetailCard, { data: { page, pages, total, pet: (await withArtwork([pet], true))[0] } }),
    buttons
  );
};
