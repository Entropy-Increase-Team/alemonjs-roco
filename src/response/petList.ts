import { sheet, nav, fill, choiceGroup } from '@src/model/bubbles';
import { reply } from '@src/model/reply';
import { withArtwork } from '@src/model/materials';
import { allElements } from '@src/data/config';
import { catalog, filterPetsByElement } from '@src/data/index';
import PetListCard from '@src/img/views/PetListCard';
import { useMessage, useRoute } from 'alemonjs';
import { renderComponentIsHtmlToBuffer } from '@src/model/renderCard';

export default async () => {
  const [route] = useRoute();
  const [message] = useMessage();

  const { args: raw, choices } = choiceGroup(route.rawArgs.join(' '));

  if (raw === '属性') {
    await sheet(message, '属性筛选', '选择属性查看精灵图鉴\n' + allElements.join(' · '), [
      ...choices(
        '/洛克宠物 属性',
        allElements.map(x => [x, '/洛克宠物 ' + x]),
        10
      ),
      ...nav('图鉴帮助')
    ]);

    return;
  }
  const args = raw.split(/\s+/).filter(Boolean);
  const page = Number(/^\d+$/.test(args.at(-1) ?? '') ? args.pop() : 1);
  const elementName = args.join(' ');

  let pets = catalog;
  let filterLabel = '全部';

  if (elementName && elementName !== '全部') {
    if (!allElements.includes(elementName)) {
      await sheet(message, '暂无结果', `[洛克王国] 未知属性「${elementName}」\n可选属性: ${allElements.slice(1).join('、')}`, [
        fill('重新查询', '/洛克宠物'),
        ...nav('宠物', '图鉴帮助')
      ]);

      return;
    }

    pets = filterPetsByElement(elementName);
    filterLabel = elementName;
  }

  if (pets.length === 0) {
    await sheet(message, '暂无结果', `[洛克王国] 没有找到${filterLabel}属性的宠物`, [fill('重新查询', '/洛克宠物'), ...nav('宠物', '图鉴帮助')]);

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

  buttons.push(
    ['切换属性', '/洛克宠物 属性'],
    ...choices(
      cmd + page,
      rows.map(p => [p.name, '/洛克图鉴 ' + (p.sourceId ?? p.name)])
    )
  );
  await reply(
    message,
    filterLabel + ' ' + page + '/' + pages + '\n' + rows.map(p => p.name).join('、'),
    async () => renderComponentIsHtmlToBuffer(PetListCard, { data: { pets: await withArtwork(rows), element: filterLabel, page, pages, total: pets.length } }),
    buttons
  );
};
