import NoticeCard from "../img/views/NoticeCard.js";
import { definitelyRejected, reply, sendNotice, validImage } from "./reply.js";
import { Format } from "alemonjs";
import { renderComponentIsHtmlToBuffer } from "jsxp";

// src/model/bubbles.ts
const nav = (...names) => names.map((name) => [name, name === "绑定列表" ? "/wg账号列表" : "/洛克" + name]);
function pages(prefix, page, total) {
	const rows = [];
	if (page > 1) rows.push(["上一页", prefix + " " + (page - 1)]);
	if (page < total) rows.push(["下一页", prefix + " " + (page + 1)]);
	return rows;
}
const fill = (label, command) => [label, command.trimEnd() + " "];
function renderSheet(title, text, qr) {
	if (text.length > 3600 || text.split("\n").length > 85) return Promise.resolve(false);
	return renderComponentIsHtmlToBuffer(NoticeCard, {
		title,
		text,
		qr
	});
}
function sheet(message, title, text, buttons) {
	return reply(message, text, () => renderSheet(title, text), buttons);
}
async function pushCard(title, text, mention = false) {
	const image = await renderSheet(title, text).catch(() => false);
	const build = (buffer) => {
		const format = Format.create();
		if (mention) {
			const md = Format.createMarkdown();
			md.addMention();
			md.addNewline();
			format.addMarkdown(md);
		}
		if (buffer) format.addImage(buffer);
		else format.addText(text);
		return format;
	};
	const buffer = validImage(image) ? image : void 0;
	return async (send, active = () => Promise.resolve(true)) => {
		const result = await send(build(buffer));
		if (buffer && definitelyRejected(result) && await active()) return send(build());
		return result;
	};
}
function choiceGroup(raw) {
	const input = raw.trim();
	const suffix = input.match(/(?:^|\s)第(\d+)组$/);
	const args = suffix ? input.slice(0, suffix.index).trim() : input;
	const choices = (base, options, size = 6) => {
		const count = Math.max(1, Math.ceil(options.length / size));
		const index = Math.min(count, Math.max(1, Number(suffix?.[1] ?? 1)));
		const rows = options.slice((index - 1) * size, index * size);
		if (count > 1) rows.push(["换一组 " + index + "/" + count, base.trimEnd() + " 第" + (index % count + 1) + "组"]);
		return rows;
	};
	return {
		args,
		choices
	};
}

export { choiceGroup, fill, nav, pages, pushCard, renderSheet, sendNotice, sheet };