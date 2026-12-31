import { reply as sendCard, sendNotice, waiting } from "../model/reply.js";
import { nav } from "../model/bubbles.js";
import RocomMerchantRoundCard from "../img/views/RocomMerchantRoundCard.js";
import { buildRocomMerchantRoundCardData, fetchRocomMerchantMergedInfo } from "../model/rocomMerchantRealtime.js";
import { getWeGameUserContext } from "../model/wegameAccount.js";
import { renderComponentIsHtmlToBuffer } from "../model/renderCard.js";
import { Format, useEvent, useMessage } from "alemonjs";

// src/response/rocomMerchant.ts
var rocomMerchant_default = async () => {
	const [event] = useEvent({ selects: [
		"private.message.create",
		"message.create",
		"interaction.create",
		"private.interaction.create"
	] });
	const [message] = useMessage();
	const format = Format.create();
	const md = Format.createMarkdown();
	const finish = waiting(message, "正在查询，请稍候…");
	try {
		const context = getWeGameUserContext(event);
		const payload = await fetchRocomMerchantMergedInfo(context.userIdentifier);
		const data = buildRocomMerchantRoundCardData(payload);
		await sendCard(message, "远行商人\n" + data.goods.map((g) => g.goodsName + " × " + g.price).join("\n"), () => renderComponentIsHtmlToBuffer(RocomMerchantRoundCard, { data }), [
			["订阅详情", "/洛克商人订阅详情"],
			["商人历史", "/洛克商人历史"],
			...nav("今日远行商人", "商人商品")
		]);
	} catch (error) {
		md.addText(error instanceof Error ? error.message : "工具查询失败");
		format.addMarkdown(md);
		await sendNotice(message, format, [["查询帮助", "/洛克查询帮助"], ["首页", "/洛克帮助"]]);
	} finally {
		finish();
	}
};

export { rocomMerchant_default as default };