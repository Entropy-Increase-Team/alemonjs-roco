import { manage } from "../model/materials.js";
import { readRocomConfig } from "../model/wegameResource.js";
import { buildTextFormat } from "./wegameResponseShared.js";
import { createEvent, useMessage } from "alemonjs";

// src/response/materials.ts
var materials_default = async (e) => {
	const event = createEvent({
		event: e,
		selects: [
			"private.message.create",
			"message.create",
			"interaction.create",
			"private.interaction.create"
		]
	});
	const [message] = useMessage();
	const reply = (text) => message.send({ format: buildTextFormat(text) });
	if (!event.IsMaster) return reply("仅机器人主人可以管理洛克素材");
	const match = event.MessageText?.trim().match(/^[/＃#]?洛克(安装|更新|修复|检查|卸载)?素材\s*(精灵|高清|全部)?$/);
	if (!match) return reply("例如 /洛克安装素材 精灵");
	const action = match[1] ?? "";
	const target = match[2] ?? (action === "安装" ? "精灵" : "全部");
	if (action === "卸载" && !match[2]) return reply("请指定卸载范围，例如 /洛克卸载素材 高清");
	const base = String((await readRocomConfig()).material_source ?? "");
	const lines = ["洛克图鉴 · 内置头像始终可用"];
	if ([
		"安装",
		"更新",
		"修复"
	].includes(action) && base) await reply("正在" + action + target + "素材，校验通过后自动启用。");
	for (const pack of target === "全部" ? ["精灵", "高清"] : [target]) try {
		lines.push(await manage(action, pack, base));
	} catch (error) {
		lines.push(pack + "包 " + (error instanceof Error && /^[\u4e00-\u9fa5\d]/.test(error.message) ? error.message : "操作失败，请检查素材源和目录权限"));
	}
	if (!action) lines.push("/洛克管理帮助 查看素材操作");
	return reply(lines.join("\n"));
};

export { materials_default as default };