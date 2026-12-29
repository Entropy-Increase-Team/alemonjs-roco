import { searchSkill } from '@src/data/index';
import SkillWikiCard from '@src/img/views/SkillWikiCard';
import { Format, useMessage, useRoute } from 'alemonjs';
import { renderComponentIsHtmlToBuffer } from 'jsxp';

export default async () => {
  const [route] = useRoute();
  const [message] = useMessage();

  const format = Format.create();
  const md = Format.createMarkdown();
  const skillName = String(route.param('keyword') ?? '').trim();

  if (!skillName) {
    md.addText('[洛克王国] 请输入技能名，例如: #洛克技能 闪光冲击');
    format.addMarkdown(md);
    void message.send({ format });

    return;
  }

  const results = searchSkill(skillName);

  if (results.length === 0) {
    md.addText(`[洛克王国] 未找到技能「${skillName}」`);
    format.addMarkdown(md);
    void message.send({ format });

    return;
  }

  const primary = results.find(({ skill }) => skill.name === skillName) ?? results[0];
  const pets = Array.from(new Set(results.filter(({ skill }) => skill.name === primary.skill.name && skill.element === primary.skill.element).map(r => r.pet)));
  const img = await renderComponentIsHtmlToBuffer(SkillWikiCard, {
    data: {
      name: primary.skill.name,
      attribute: `${primary.skill.element}系`,
      category: primary.skill.type,
      cost: String(primary.skill.cost),
      power: String(primary.skill.power),
      description: primary.skill.desc || '暂无描述',
      commandHint: '/洛克技能 ' + primary.skill.name + '　·　/' + primary.pet.name + '图鉴',
      pets,
      resultHint: '匹配 ' + new Set(results.map(r => r.skill.name)).size + ' 种技能 · 展示 ' + primary.skill.name
    }
  }).catch(() => false);

  if (Buffer.isBuffer(img) && img.length) {
    format.addImage(img);
    void message.send({ format });

    return;
  }

  // 最多展示 10 个结果
  const limited = results.slice(0, 10);
  const lines = limited.map(({ pet, skill }) => {
    return `【${pet.name}】${skill.name} | ${skill.element}系 | ${skill.type} | 威力:${skill.power} | 耗能:${skill.cost}\n  ${skill.desc}`;
  });

  const header = `[洛克王国] 技能搜索「${skillName}」找到 ${results.length} 条结果${results.length > 10 ? '（仅显示前10条）' : ''}:\n\n`;

  md.addText(header + lines.join('\n\n'));
  format.addMarkdown(md);
  void message.send({ format });
};
