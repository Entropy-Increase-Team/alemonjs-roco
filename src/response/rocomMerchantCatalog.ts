import { sendNotice } from '@src/model/reply';
import { waiting } from '@src/model/reply';
import { nav, sheet, pages } from '@src/model/bubbles';
import { describeMerchantItems, getMerchantCatalog } from '@src/model/rocomMerchantCatalog';
import { Format, useMessage, useRoute } from 'alemonjs';

export default async () => {
  const [route] = useRoute();
  const [message] = useMessage();
  const format = Format.create();
  const md = Format.createMarkdown();

  const finish = waiting(message, '正在查询，请稍候…');

  try {
    const catalog = await getMerchantCatalog();

    if (catalog.length === 0) {
      await sheet(message, '暂无结果', '暂时取不到远行商人商品列表，请稍后再试。', nav('商人商品', '今日远行商人'));

      return;
    }

    const page = Number(route.rawArgs[0] ?? 1);
    const total = Math.ceil(catalog.length / 24);

    if (!Number.isInteger(page) || page < 1 || page > total) throw new Error('商品目录共 ' + total + ' 页');
    const lines = [
      `远行商人商品列表（共 ${catalog.length} 件）· ${page}/${total} 页`,
      '订阅写法：/洛克订阅远行商人 1 3 5，也可以用商品名',
      '',
      ...catalog.slice((page - 1) * 24, page * 24).map(item => `${item.index}. ${item.name}`),
      '',
      `示例回显：${describeMerchantItems(
        catalog.slice(0, 3).map(item => item.name),
        catalog
      )}`
    ];

    await sheet(message, '商人商品', lines.join('\n'), [
      ...pages('/洛克商人商品', page, total),
      ...nav('今日远行商人', '商人历史', '商人订阅详情'),
      ['订阅商品', '/洛克订阅远行商人 ']
    ]);
  } catch (error) {
    md.addText(`获取远行商人商品列表失败：${error instanceof Error ? error.message : '未知错误'}`);
    format.addMarkdown(md);
    await sendNotice(message, format, [
      ['查询帮助', '/洛克查询帮助'],
      ['首页', '/洛克帮助']
    ]);
  } finally {
    finish();
  }
};
