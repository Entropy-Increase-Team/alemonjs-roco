import { withArtwork } from "../model/materials.js";
import { findPetByName } from "../data/index.js";
import PetDetailCard from "../img/views/PetDetailCard.js";
import { Format, useMessage, useRoute } from "alemonjs";
import { renderComponentIsHtmlToBuffer } from "jsxp";

// src/response/petDetail.ts
var petDetail_default = async (event) => {
	const [route] = useRoute();
	const [message] = useMessage();
	const format = Format.create();
	const md = Format.createMarkdown();
	const petName = String(route.param("keyword") ?? event.MessageText?.trim().replace(/^[/#＃]/, "").replace(/(图鉴|技能)$/, "") ?? "").trim();
	if (!petName) {
		md.addText("[洛克王国] 请输入宠物名，例如: #洛克图鉴 迪莫");
		format.addMarkdown(md);
		message.send({ format });
		return;
	}
	const pet = findPetByName(petName);
	if (!pet) {
		md.addText(`[洛克王国] 未找到宠物「${petName}」，请检查名称是否正确`);
		format.addMarkdown(md);
		message.send({ format });
		return;
	}
	const img = await renderComponentIsHtmlToBuffer(PetDetailCard, { data: { pet: (await withArtwork([pet], true))[0] } });
	if (typeof img === "boolean") {
		md.addText("[洛克王国] 图鉴卡片渲染失败");
		format.addMarkdown(md);
		message.send({ format });
		return;
	}
	format.addImage(img);
	message.send({ format });
};

export { petDetail_default as default };