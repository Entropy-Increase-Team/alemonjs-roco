import { sendNotice } from '@src/model/reply';
import { waiting, reply } from '@src/model/reply';
import RocomHomePetsCard from '@src/img/views/RocomHomePetsCard';
import RocomHomePetDetailCard from '@src/img/views/RocomHomePetDetailCard';
import { getRocomHomePetDetail, getRocomHomePets } from '@src/model/rocomHomePets';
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

  // 家园精灵 [UID] [精灵GID] [NPC ID]：带 GID/NPC 时查单只详情
  const tokens = route.rawArgs
    .join(' ')
    .replace(/(?:^|\s)第\d+页$/, '')
    .trim()
    .split(/\s+/u)
    .filter(Boolean);
  const hasUid = tokens.length > 0 && /^\d+$/u.test(tokens[0]);
  const uid = hasUid ? tokens[0] : '';
  const rest = tokens.slice(hasUid ? 1 : 0);
  const petGid = rest.length > 0 && /^\d+$/u.test(rest[0]) ? rest[0] : 0;
  const npcId = rest.length > 1 && /^\d+$/u.test(rest[1]) ? rest[1] : 0;

  const backPage = route.rawArgs.join(' ').match(/(?:^|\s)第\d+页$/)?.[0] ?? '';
  const finish = waiting(message, '正在查询，请稍候…');

  try {
    const context = getWeGameUserContext(event);

    if (petGid || npcId) {
      const result = await getRocomHomePetDetail(context, uid, petGid, npcId);

      const { title, subtitle, pets, emptyText } = result.renderData;
      const text = [
        title,
        subtitle,
        ...pets.map(p => [p.name, p.level, p.genderText, p.natureText, p.status].filter(Boolean).join(' · ')),
        pets.length ? '' : emptyText
      ]
        .filter(Boolean)
        .join('\n');

      await reply(
        message,
        text,
        pets.length ? () => renderComponentIsHtmlToBuffer(RocomHomePetDetailCard, { data: result.renderData }) : undefined,
        [
          ['返回列表', '/洛克家园精灵 ' + uid + backPage],
          ['家园', '/洛克家园 ' + uid]
        ],
        pets.length === 1 && pets[0].petGid ? 'GID ' + pets[0].petGid : ''
      );

      return;
    }

    const result = await getRocomHomePets(context, uid);

    const data = result.renderData;
    const page = Number(route.rawArgs.join(' ').match(/(?:^|\s)第(\d+)页$/)?.[1] ?? 1);
    const total = Math.max(1, Math.ceil(data.pets.length / 8));

    if (page < 1 || page > total) throw new Error('家园精灵共 ' + total + ' 页');
    const pets = data.pets.slice((page - 1) * 8, page * 8);
    const prefix = '/洛克家园精灵 ' + data.uid + ' ';
    const buttons = [
      ['返回家园', '/洛克家园 ' + data.uid],
      ['收蛋状态', '/洛克家园状态 ' + data.uid]
    ];

    if (page > 1) buttons.push(['上一页', prefix + '第' + (page - 1) + '页']);
    if (page < total) buttons.push(['下一页', prefix + '第' + (page + 1) + '页']);
    pets.forEach((pet, i) => {
      if (/^[1-9]\d*$/.test(pet.petGid)) buttons.push([String(i + 1) + ' ' + pet.name, prefix + pet.petGid + (page > 1 ? ' 第' + page + '页' : '')]);
    });
    const title = '家园精灵 ' + page + '/' + total;

    await reply(
      message,
      pets.length ? [title + ' · UID ' + data.uid, ...pets.map(p => p.name + ' ' + p.eggText)].join('\n') : '当前家园暂无精灵',
      pets.length ? () => renderComponentIsHtmlToBuffer(RocomHomePetsCard, { data: { ...data, title, pets } }) : undefined,
      buttons
    );
  } catch (error) {
    md.addText(`查询家园精灵失败：${error instanceof Error ? error.message : '未知错误'}`);
    format.addMarkdown(md);
    await sendNotice(message, format, [
      ['精灵帮助', '/洛克精灵帮助'],
      ['首页', '/洛克帮助']
    ]);
  } finally {
    finish();
  }
};
