import ALemonJSHelpCard from "../img/views/Help.js";
import { guide } from "../model/guide.js";
import { Format, useMessage } from "alemonjs";
import { renderComponentIsHtmlToBuffer } from "jsxp";

// src/response/rocomHelp.ts
var rocomHelp_default = async (e) => {
	const [message] = useMessage();
	const { data, text, buttons } = await guide(/洛克登[录陆]$/.test(e.MessageText?.trim() ?? "") ? "账号" : e.MessageText?.trim().match(/(账号|精灵|图鉴|查询|订阅|管理|完整)帮助$/)?.[1] ?? "");
	const image = await renderComponentIsHtmlToBuffer(ALemonJSHelpCard, { data }).catch(() => false);
	const format = Format.create();
	if (Buffer.isBuffer(image) && image.length) format.addImage(image);
	else {
		const md = Format.createMarkdown();
		md.addText(text);
		format.addMarkdown(md);
	}
	const keys = Format.createButtonGroup();
	buttons.forEach(([label, cmd], i) => {
		if (buttons.length === 13 ? [
			0,
			3,
			6,
			9,
			11
		].includes(i) : i % 3 === 0) keys.addRow();
		keys.addButton(label, cmd, {
			type: "command",
			autoEnter: true,
			style: "blue",
			rawData: {}
		});
	});
	format.addButtonGroup(keys);
	return message.send({ format });
};

export { rocomHelp_default as default };