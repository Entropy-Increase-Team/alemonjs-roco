import { nav, sendNotice } from '@src/model/bubbles';
import { buildWeGameCatalogText } from '@src/model/wegame';
import { Format, useMessage } from 'alemonjs';

export default () => {
  const [message] = useMessage();
  const format = Format.create();
  const md = Format.createMarkdown();

  md.addText(buildWeGameCatalogText());

  format.addMarkdown(md);

  return sendNotice(message, format, nav('账号帮助', '管理帮助'));
};
