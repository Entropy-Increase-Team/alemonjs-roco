import { Format, getCurrentEvent } from "alemonjs";

// src/model/reply.ts
function accepted(result) {
	if (Array.isArray(result)) return result.some(accepted);
	if (result && typeof result === "object" && "code" in result) return result.code === 2e3;
	return result === true;
}
const navigation = [["帮助", "/洛克帮助"]];
const validImage = (image) => Buffer.isBuffer(image) && image.length > 0 && image.length <= 8388608;
function definitelyRejected(result) {
	const rows = Array.isArray(result) ? result : [result];
	return rows.length > 0 && rows.every((row) => row && row.code !== 2e3 && (row.message === "媒体上传失败" || row.media?.rejectedBeforeDelivery === true || ["prepare", "upload"].includes(row.media?.stage)));
}
async function dispatchBubble(submit, format, buttons, active = () => true) {
	if (!active()) return;
	if (!buttons.length) return submit(format);
	const result = await submit(addKeys(Format.create().absorb(format), buttons));
	const receipts = Array.isArray(result) ? result : [result];
	if (active() && receipts.length && receipts.every((item) => {
		const media = item?.media;
		return item?.code !== 2e3 && [
			"MESSAGE_COMBINATION_UNSUPPORTED",
			"MEDIA_QUOTA_EXCEEDED",
			"MEDIA_USAGE_UNSUPPORTED"
		].includes(media?.reason) && (media.stage === "prepare" || media.rejectedBeforeDelivery === true);
	})) {
		const plain = Format.create().absorb(format);
		if (format.value.some((part) => part.type === "Image")) {
			const commands = [...new Set(buttons.map(([, cmd]) => cmd).filter(Boolean))];
			plain.addText("\n" + commands.join("\n"));
		}
		return submit(plain);
	}
	return result;
}
function submitReply(message, format, buttons, active = () => true) {
	const replyId = getCurrentEvent()?.MessageId;
	return dispatchBubble((payload) => message.send({
		format: payload,
		replyId
	}), format, buttons, active).catch(() => void 0);
}
async function sendNotice(message, format, buttons = navigation) {
	return accepted(await submitReply(message, format, format.value.some((part) => part.type === "Markdown" && Array.isArray(part.value) && part.value.some((line) => line.type === "MD.text" && typeof line.value === "string" && line.value.endsWith("当前没有可用的 WeGame 凭证，请私聊机器人登录 WeGame"))) ? [
		["QQ登录", "/wgqq登录 "],
		["微信登录", "/wgwx登录 "],
		["账号帮助", "/洛克账号帮助"]
	] : buttons));
}
async function sendCard(message, text, render, buttons = navigation, caption = "") {
	const image = render ? await Promise.resolve().then(render).catch(() => false) : void 0;
	const keys = buttons.length ? buttons : navigation;
	if (validImage(image)) {
		const format = Format.create();
		format.addImage(image);
		if (caption) format.addText(caption);
		const result = await submitReply(message, format, keys);
		if (accepted(result)) return true;
		if (!definitelyRejected(result)) return false;
	}
	if (caption && !text?.includes(caption)) text = [text, caption].filter(Boolean).join("\n");
	if (!text) return false;
	const format = Format.create();
	const md = Format.createMarkdown();
	md.addText(text);
	format.addMarkdown(md);
	return sendNotice(message, format, keys);
}
function addKeys(format, buttons) {
	const seen = /* @__PURE__ */ new Set();
	buttons = buttons.filter(([label, cmd]) => {
		if (!label?.trim() || !cmd?.trim() || seen.has(cmd)) return false;
		seen.add(cmd);
		return true;
	});
	const keys = Format.createButtonGroup();
	const items = buttons.slice(0, 25);
	const rows = [];
	let width = 0;
	for (const [name, cmd] of items) {
		const label = Array.from(name.trim()).slice(0, 4).join("");
		const size = Array.from(label).length;
		if (!rows.length || rows[rows.length - 1].length === 5 || width + size > 8) {
			rows.push([]);
			width = 0;
		}
		rows[rows.length - 1].push([label, cmd]);
		width += size;
	}
	fitRows(rows).forEach((row, index) => {
		keys.addRow();
		for (const [label, cmd] of row) {
			const link = cmd.startsWith("https://");
			keys.addButton(label, cmd, {
				type: link ? "link" : "command",
				autoEnter: !link && !cmd.endsWith(" "),
				style: index === 0 ? "blue" : "gray",
				rawData: {}
			});
		}
	});
	if (buttons.length) format.addButtonGroup(keys);
	return format;
}
function waiting(message, text) {
	const timer = setTimeout(() => {
		const format = Format.create();
		format.addText(text);
		sendNotice(message, format, []);
	}, 2e3);
	return () => clearTimeout(timer);
}
function fitRows(rows) {
	const all = rows.flat();
	if (all.length > 25) throw new RangeError("按钮超过 25 个，请分页");
	const columns = Math.ceil(all.length / 5);
	const groups = rows.length <= 5 ? rows : Array.from({ length: 5 }, (_, i) => all.slice(i * columns, (i + 1) * columns)).filter((row) => row.length);
	const used = /* @__PURE__ */ new Set();
	return groups.map((row) => {
		const sizes = row.map(([name]) => Array.from(name).length);
		while (sizes.reduce((sum, n) => sum + n, 0) > 8) sizes[sizes.indexOf(Math.max(...sizes))]--;
		return row.map(([name, ...rest], i) => {
			const chars = Array.from(name);
			let label = chars.slice(0, sizes[i]).join("");
			for (let n = 0; used.has(label); n++) label = chars.slice(0, sizes[i] - 1).join("") + "①②③④⑤⑥⑦⑧⑨⑩⑪⑫⑬⑭⑮⑯⑰⑱⑲⑳㉑㉒㉓㉔㉕"[n];
			used.add(label);
			return [label, ...rest];
		});
	});
}

export { accepted, addKeys, definitelyRejected, dispatchBubble, navigation, sendCard as reply, sendCard, sendNotice, submitReply, validImage, waiting };