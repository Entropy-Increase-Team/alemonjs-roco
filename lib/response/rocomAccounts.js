import { reply } from "../model/reply.js";
import { buildRocomAccountsCardData, buildRocomAccountsText, getRocomAccounts } from "../model/rocomAccount.js";
import RocomAccountListCard from "../img/views/RocomAccountListCard.js";
import { getWeGameUserContext } from "../model/wegameAccount.js";
import { Format, useEvent, useMessage } from "alemonjs";
import { renderComponentIsHtmlToBuffer } from "jsxp";

// src/response/rocomAccounts.ts
var rocomAccounts_default = async () => {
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
		statusMarkdown.addText("正在查询洛克账号列表，请稍后...");
		statusFormat.addMarkdown(statusMarkdown);
		message.send({ format: statusFormat });
		const context = getWeGameUserContext(event);
		const { accounts, bindingsTotal } = await getRocomAccounts(context);
		if (await reply(message, void 0, () => renderComponentIsHtmlToBuffer(RocomAccountListCard, { data: buildRocomAccountsCardData(accounts, bindingsTotal) }))) return;
		md.addText(buildRocomAccountsText(accounts, bindingsTotal));
		format.addMarkdown(md);
		await message.send({ format });
	} catch (error) {
		md.addText(`查询洛克账号列表失败：${error instanceof Error ? error.message : "未知错误"}`);
		format.addMarkdown(md);
		await message.send({ format });
	}
};

export { rocomAccounts_default as default };