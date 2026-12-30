import { confirmAction } from "../model/confirm.js";
import { nav, sheet } from "../model/bubbles.js";
import { reply, waiting } from "../model/reply.js";
import { manage } from "../model/materials.js";
import { readRocomConfig } from "../model/wegameResource.js";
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
	const reply$1 = (text) => reply(message, text, void 0, nav("管理帮助"));
	if (!event.IsMaster) return reply$1("仅机器人主人可以管理洛克素材");
	const match = event.MessageText?.trim().match(/^[/＃#]?洛克(安装|更新|修复|检查|卸载)?素材\s*(精灵|高清|全部)?(?:\s+(确认[\da-f]{8}))?$/);
	if (!match) return reply$1("例如 /洛克安装素材 精灵");
	const action = match[1] ?? "";
	const target = match[2] ?? (action === "安装" ? "精灵" : "全部");
	if (action === "卸载" && !match[2]) return reply$1("请指定卸载范围，例如 /洛克卸载素材 高清");
	if (action === "卸载") try {
		if (!await confirmAction(message, e, "/洛克卸载素材 " + target, "将卸载" + target + "素材包。", target, match[3] ?? "", "/洛克素材")) return;
	} catch (error) {
		return reply$1(error instanceof Error ? error.message : "确认失败");
	}
	const base = String((await readRocomConfig()).material_source ?? "");
	const lines = ["洛克图鉴 · 内置头像始终可用"];
	const finish = waiting(message, "正在" + (action || "读取") + target + "素材…");
	try {
		for (const pack of target === "全部" ? ["精灵", "高清"] : [target]) try {
			lines.push(await manage(action, pack, base));
		} catch (error) {
			lines.push(pack + "包 " + (error instanceof Error && /^[\u4e00-\u9fa5\d]/.test(error.message) ? error.message : "操作失败，请检查素材源和目录权限"));
		}
	} finally {
		finish();
	}
	const keys = nav("素材", "检查素材", "管理帮助");
	for (const line of lines.slice(1)) {
		const pack = line.slice(0, 2);
		const op = /未安装|已卸载/.test(line) ? "安装" : /异常|损坏|失败/.test(line) ? "修复" : "更新";
		keys.push([op + pack, "/洛克" + op + "素材 " + pack + " "]);
	}
	keys.push(["测试图鉴", "/迪莫图鉴"], ["运行诊断", "/洛克运行诊断"]);
	if (!action) lines.push("/洛克管理帮助 查看素材操作");
	return action && action !== "检查" ? reply(message, lines.join("\n"), void 0, keys) : sheet(message, "素材管理", lines.join("\n"), keys);
};

export { materials_default as default };