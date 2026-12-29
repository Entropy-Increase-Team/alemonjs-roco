import { reply } from "../model/reply.js";
import RocomMerchantRoundCard from "../img/views/RocomMerchantRoundCard.js";
import { buildRocomMerchantRoundCardData, fetchRocomMerchantMergedInfo } from "../model/rocomMerchantRealtime.js";
import { getWeGameUserContext } from "../model/wegameAccount.js";
import { Format, useEvent, useMessage } from "alemonjs";
import { renderComponentIsHtmlToBuffer } from "jsxp";

// src/response/rocomMerchant.ts
var rocomMerchant_default = async () => {
	const [event] = useEvent({ selects: [
		"private.message.create",
		"message.create",
		"interaction.create",
		"private.interaction.create"
	] });
	const [message] = useMessage();
	const statusFormat = Format.create();
	const statusMarkdown = Format.createMarkdown();
	const format = Format.create();
	const md = Format.createMarkdown();
	try {
		statusMarkdown.addText("正在查询远行商人信息...");
		statusFormat.addMarkdown(statusMarkdown);
		message.send({ format: statusFormat });
		const context = getWeGameUserContext(event);
		const payload = await fetchRocomMerchantMergedInfo(context.userIdentifier);
		const data = buildRocomMerchantRoundCardData(payload);
		await reply(message, "远行商人\n" + data.goods.map((g) => g.goodsName + " × " + g.price).join("\n"), () => renderComponentIsHtmlToBuffer(RocomMerchantRoundCard, { data }), [["订阅详情", "/洛克商人订阅详情"], ["重点商品", "/洛克商人历史"]]);
	} catch (error) {
		md.addText(error instanceof Error ? error.message : "工具查询失败");
		format.addMarkdown(md);
		message.send({ format });
	}
};

export { rocomMerchant_default as default };