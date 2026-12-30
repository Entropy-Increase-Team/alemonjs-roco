import { Format } from "alemonjs";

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
	return rows.length > 0 && rows.every((row) => row && row.code !== 2e3 && (row.media?.rejectedBeforeDelivery === true || ["prepare", "upload"].includes(row.media?.stage)));
}
async function dispatchBubble(submit, format, buttons) {
	if (!buttons.length) return submit(format);
	const result = await submit(addKeys(Format.create().absorb(format), buttons));
	const receipts = Array.isArray(result) ? result : [result];
	if (receipts.length && receipts.every((item) => {
		const media = item?.media;
		return item?.code !== 2e3 && media?.reason === "MESSAGE_COMBINATION_UNSUPPORTED" && media.rejectedBeforeDelivery === true;
	})) return submit(format);
	return result;
}
async function sendNotice(message, format, buttons = navigation) {
	return accepted(await dispatchBubble((payload) => message.send({ format: payload }), format, buttons).catch(() => false));
}
async function reply(message, text, render, buttons = navigation) {
	const image = render ? await Promise.resolve().then(render).catch(() => false) : void 0;
	const keys = buttons.length ? buttons : navigation;
	if (validImage(image)) {
		const format = Format.create();
		format.addImage(image);
		const result = await dispatchBubble((payload) => message.send({ format: payload }), format, keys).catch(() => void 0);
		if (accepted(result)) return true;
		if (!definitelyRejected(result)) return false;
	}
	if (!text) return false;
	const format = Format.create();
	const md = Format.createMarkdown();
	md.addText(text);
	format.addMarkdown(md);
	return sendNotice(message, format, keys);
}
function addKeys(format, buttons) {
	const keys = Format.createButtonGroup();
	const size = Math.min(5, Math.max(3, Math.ceil(buttons.length / 5)));
	buttons.slice(0, 25).forEach(([label, cmd], i) => {
		if (buttons.length === 13 ? [
			0,
			3,
			6,
			9,
			11
		].includes(i) : i % size === 0) keys.addRow();
		keys.addButton(label, cmd, {
			type: "command",
			autoEnter: !cmd.endsWith(" "),
			style: "blue",
			rawData: {}
		});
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

export { accepted, addKeys, definitelyRejected, dispatchBubble, navigation, reply, sendNotice, validImage, waiting };