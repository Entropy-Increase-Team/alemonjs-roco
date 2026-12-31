import ReminderCard from "../img/views/ReminderCard.js";
import NoticeCard from "../img/views/NoticeCard.js";
import { renderComponentIsHtmlToBuffer } from "./renderCard.js";
import { definitelyRejected, reply as sendCard, sendNotice, validImage } from "./reply.js";
import { Format } from "alemonjs";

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
function sheet(message, title, text, buttons, caption = "") {
	const count = text.trim().split("\n").filter(Boolean).length;
	const compact = [
		"暂无结果",
		"账号诊断",
		"运行诊断",
		"失效账号预览"
	].includes(title) || title === "提醒列表" && count <= 2 || title === "商人订阅" && text.length < 140 || title === "家园订阅" && count <= 4 || title === "换蛋订阅" && count <= 3 || title === "我的换蛋帖" && text === "你当前没有换蛋帖。" || title === "换蛋事件" && text.startsWith("暂无新匹配");
	return sendCard(message, text, compact ? void 0 : () => renderSheet(title, text), buttons, caption);
}
async function pushCard(title, text, mention = false) {
	const lines = text.split("\n");
	const caption = title === "公告更新" ? lines.find((line) => /^https:\/\/rocom\.qq\.com\//.test(line)) : void 0;
	const body = lines.filter((line) => line !== caption && !/^\/洛克(?:家园 |公告 ID)\d+$/.test(line)).join("\n");
	const image = body.length <= 3600 && lines.length <= 85 && await Promise.resolve().then(() => renderComponentIsHtmlToBuffer(ReminderCard, {
		title,
		text: body
	})).catch(() => false);
	const build = (buffer) => {
		const format = Format.create();
		if (mention) {
			const md = Format.createMarkdown();
			md.addMention();
			md.addNewline();
			format.addMarkdown(md);
		}
		if (buffer) {
			format.addImage(buffer);
			if (caption) format.addText(caption);
		} else format.addText(text);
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