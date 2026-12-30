import { nav } from "../model/bubbles.js";
import { sendNotice, waiting } from "../model/reply.js";
import { bindRocomUid, parseBindUidArgs } from "../model/rocomBind.js";
import { getWeGameUserContext } from "../model/wegameAccount.js";
import { Format, useEvent, useMessage, useRoute } from "alemonjs";

// src/response/rocomBindUid.ts
var rocomBindUid_default = async () => {
	const [event] = useEvent({ selects: [
		"private.message.create",
		"message.create",
		"interaction.create",
		"private.interaction.create"
	] });
	const [message] = useMessage();
	const [route] = useRoute();
	const format = Format.create();
	const md = Format.createMarkdown();
	const finish = waiting(message, "正在处理，请稍候…");
	try {
		const uid = parseBindUidArgs(String(route.rawArgs ?? ""));
		const context = getWeGameUserContext(event);
		const text = await bindRocomUid(context, uid);
		md.addText(text);
		format.addMarkdown(md);
		await sendNotice(message, format, nav("档案", "账号列表"));
	} catch (error) {
		md.addText(`绑定 UID 失败：${error instanceof Error ? error.message : "未知错误"}`);
		format.addMarkdown(md);
		await sendNotice(message, format, nav("档案", "账号列表"));
	} finally {
		finish();
	}
};

export { rocomBindUid_default as default };