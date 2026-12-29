import { reply } from '@src/model/reply';
import { withArtwork } from '@src/model/materials';
import { allElements } from '@src/data/config';
import { catalog, filterPetsByElement } from '@src/data/index';
import PetListCard from '@src/img/views/PetListCard';
import { Format, useMessage, useRoute } from 'alemonjs';
import { renderComponentIsHtmlToBuffer } from 'jsxp';

export default async () => {
  const [route] = useRoute();
  const [message] = useMessage();

  const format = Format.create();
  const md = Format.createMarkdown();
  const args = route.rawArgs.map(item => String(item).trim()).filter(Boolean);
  const page = Number(/^\d+$/.test(args.at(-1) ?? '') ? args.pop() : 1);
  const elementName = args.join(' ');

  let pets = catalog;
  let filterLabel = '全部';

  if (elementName && elementName !== '全部') {
    if (!allElements.includes(elementName)) {
      md.addText(`[洛克王国] 未知属性「${elementName}」\n可选属性: ${allElements.slice(1).join('、')}`);
      format.addMarkdown(md);
      void message.send({ format });

      return;
    }

    pets = filterPetsByElement(elementName);
    filterLabel = elementName;
  }

  if (pets.length === 0) {
    md.addText(`[洛克王国] 没有找到${filterLabel}属性的宠物`);
    format.addMarkdown(md);
    void message.send({ format });

    return;
  }

  const pages = Math.ceil(pets.length / 20);

  if (page < 1 || page > pages) {
    await reply(message, '页码范围 1–' + pages);

    return;
  }
  const rows = pets.slice((page - 1) * 20, page * 20);
  const cmd = '/洛克宠物 ' + filterLabel + ' ';
  const buttons = [...(page > 1 ? [['上一页', cmd + (page - 1)]] : []), ...(page < pages ? [['下一页', cmd + (page + 1)]] : [])];

  await reply(
    message,
    filterLabel + ' ' + page + '/' + pages + '\n' + rows.map(p => p.name).join('、'),
    async () => renderComponentIsHtmlToBuffer(PetListCard, { data: { pets: await withArtwork(rows), element: filterLabel, page, pages, total: pets.length } }),
    buttons
  );
};
