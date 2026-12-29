import { withArtwork } from '@src/model/materials';
import { findPetByName } from '@src/data/index';
import PetDetailCard from '@src/img/views/PetDetailCard';
import { type EventsEnum, Format, useMessage, useRoute } from 'alemonjs';
import { renderComponentIsHtmlToBuffer } from 'jsxp';

export default async (event: EventsEnum) => {
  const [route] = useRoute();
  const [message] = useMessage();

  const format = Format.create();
  const md = Format.createMarkdown();
  const petName = String(
    route.param('keyword') ??
      event.MessageText?.trim()
        .replace(/^[/#＃]/, '')
        .replace(/(图鉴|技能)$/, '') ??
      ''
  ).trim();

  if (!petName) {
    md.addText('[洛克王国] 请输入宠物名，例如: #洛克图鉴 迪莫');
    format.addMarkdown(md);
    void message.send({ format });

    return;
  }

  const pet = findPetByName(petName);

  if (!pet) {
    md.addText(`[洛克王国] 未找到宠物「${petName}」，请检查名称是否正确`);
    format.addMarkdown(md);
    void message.send({ format });

    return;
  }

  const img = await renderComponentIsHtmlToBuffer(PetDetailCard, {
    data: { pet: (await withArtwork([pet], true))[0] }
  });

  if (typeof img === 'boolean') {
    md.addText('[洛克王国] 图鉴卡片渲染失败');
    format.addMarkdown(md);
    void message.send({ format });

    return;
  }

  format.addImage(img);
  void message.send({ format });
};
