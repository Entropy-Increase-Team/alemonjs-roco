import { reply } from '@src/model/reply';
import { searchSkill } from '@src/data/index';
import SkillWikiCard from '@src/img/views/SkillWikiCard';
import { Format, useMessage, useRoute } from 'alemonjs';
import { renderComponentIsHtmlToBuffer } from 'jsxp';

export default async () => {
  const [route] = useRoute();
  const [message] = useMessage();

  const format = Format.create();
  const md = Format.createMarkdown();
  const input = String(route.param('keyword') ?? '').trim();

  const page = Number(input.match(/\s+第(\d+)页$/)?.[1] ?? 1);
  const skillName = input.replace(/\s+第\d+页$/, '');

  if (!skillName) {
    md.addText('[洛克王国] 请输入技能名，例如: #洛克技能 闪光冲击');
    format.addMarkdown(md);
    await message.send({ format });

    return;
  }

  const results = searchSkill(skillName);

  if (results.length === 0) {
    md.addText(`[洛克王国] 未找到技能「${skillName}」`);
    format.addMarkdown(md);
    await message.send({ format });

    return;
  }

  const names = [...new Set(results.map(r => r.skill.name))];
  const exact = names.includes(skillName) || names.length === 1;
  const primary = results[0];
  const all = Array.from(new Set(results.filter(({ skill }) => skill.name === primary.skill.name && skill.element === primary.skill.element).map(r => r.pet)));
  const pages = Math.ceil((exact ? all.length : names.length) / (exact ? 20 : 10));

  if (page < 1 || page > pages) {
    await reply(message, '共 ' + pages + ' 页');

    return;
  }
  const cmd = '/洛克技能 ' + skillName + ' 第';
  const buttons: string[][] = [];

  if (page > 1) buttons.push(['上一页', cmd + (page - 1) + '页']);
  if (page < pages) buttons.push(['下一页', cmd + (page + 1) + '页']);
  if (!exact) {
    const options = names.slice((page - 1) * 10, page * 10);

    await reply(message, '请选择技能 ' + page + '/' + pages + '\n' + options.join('、'), undefined, [
      ...buttons,
      ...options.map(name => [name, '/洛克技能 ' + name])
    ]);

    return;
  }
  const pets = all.slice((page - 1) * 20, page * 20);
  const text = [primary.skill.name, primary.skill.desc, '关联精灵 ' + page + '/' + pages, pets.map(p => p.name).join('、')].join('\n');

  await reply(
    message,
    text,
    () =>
      renderComponentIsHtmlToBuffer(SkillWikiCard, {
        data: {
          name: primary.skill.name,
          attribute: `${primary.skill.element}系`,
          category: primary.skill.type,
          cost: String(primary.skill.cost),
          power: String(primary.skill.power),
          description: primary.skill.desc || '暂无描述',
          commandHint: '/洛克技能 ' + primary.skill.name + '　·　/' + primary.pet.name + '图鉴',
          pets,
          total: all.length,
          resultHint: '关联精灵 · 第 ' + page + ' / ' + pages + ' 页'
        }
      }),
    [...buttons, ...pets.slice(0, 3).map(p => [p.name, '/洛克图鉴 ' + p.name])]
  );
};
