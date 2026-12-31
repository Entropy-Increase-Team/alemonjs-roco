import { rocomModuleMeta } from "../data/rocom/defaults.js";
import { wegameHelpDefaultConfigData } from "../data/wegame/defaults.js";

// src/model/wegame.ts
const WEGAME_PREFIX = "/wg";
const WEGAME_HELP_PREFIX = "/wg";
function normalizeText(value) {
	return String(value ?? "").trim();
}
function formatCommand(command = "") {
	return `${"/wg"}${normalizeText(command)}`;
}
function formatHelpCommand(command = "") {
	const text = normalizeText(command);
	if (!text) return WEGAME_HELP_PREFIX;
	return text.replace(/^\/wg/u, WEGAME_HELP_PREFIX);
}
function getBuiltinWeGameModules() {
	return [{
		...rocomModuleMeta,
		installed: true,
		enabled: true,
		source: "builtin"
	}];
}
function normalizeHelpGroups(input) {
	return (input && typeof input === "object" && !Array.isArray(input) && Array.isArray(input.help_group) ? input.help_group : []).map((item) => {
		if (!item || typeof item !== "object" || Array.isArray(item)) return null;
		const group = item;
		const list = Array.isArray(group.list) ? group.list.map((entry) => {
			if (!entry || typeof entry !== "object" || Array.isArray(entry)) return null;
			const row = entry;
			return {
				cmd: formatHelpCommand(normalizeText(row.title)),
				desc: normalizeText(row.desc)
			};
		}).filter((entry) => Boolean(entry)) : [];
		return {
			groupTitle: normalizeText(group.group),
			menuItems: list
		};
	}).filter((group) => Boolean(group));
}
function getWeGameHelpGroups() {
	return normalizeHelpGroups(wegameHelpDefaultConfigData);
}
function buildWeGameHelpText() {
	const groups = getWeGameHelpGroups();
	const lines = ["WeGame 帮助", `默认前缀：${WEGAME_HELP_PREFIX}`];
	for (const group of groups) {
		lines.push("");
		lines.push(`${group.groupTitle}：`);
		for (const item of group.menuItems) lines.push(item.desc ? `${item.cmd} - ${item.desc}` : item.cmd);
	}
	return lines.join("\n");
}
function buildWeGameInstalledModuleHintText() {
	return ["当前应用使用内置游戏模块。", "发送 /wg模块 查看已接入模块，发送 /洛克帮助 打开手册。"].join("\n");
}
function getWeGameHelpCardData() {
	const groups = getWeGameHelpGroups();
	return {
		title: "WeGame 帮助",
		subtitle: `默认前缀：${WEGAME_HELP_PREFIX}`,
		prefixTitle: "默认前缀",
		prefixText: WEGAME_HELP_PREFIX,
		footerBrand: "WeGame-plugin",
		footerNote: "WeGame-plugin",
		categories: groups.map((group) => ({
			title: group.groupTitle,
			items: group.menuItems.map((item) => ({
				title: item.cmd,
				desc: item.desc,
				example: item.cmd
			}))
		}))
	};
}
function getInstalledWeGameModules() {
	return getBuiltinWeGameModules().map(({ source: _source, ...item }) => item);
}
function hasInstalledWeGameModules() {
	return getBuiltinWeGameModules().length > 0;
}
function buildWeGameCatalogText() {
	const lines = [
		"WeGame 模块列表",
		"仓库：当前应用内建模块",
		"默认分支：当前应用发布版本",
		""
	];
	const installed = getBuiltinWeGameModules();
	lines.push("已安装模块：");
	if (installed.length === 0) {
		lines.push("暂无");
		return lines.join("\n");
	}
	for (const item of installed) lines.push(`- ${item.code} | ${item.name}`);
	lines.push("");
	lines.push("模块随应用发布，不支持单独下载或更新。");
	lines.push("查看配置：/wg配置 rocom", "查看指令：/洛克帮助");
	return lines.join("\n");
}
function buildWeGameModuleManagementDisabledText(action) {
	return action === "download" ? [
		"当前应用不提供模块仓库下载。",
		`可发送 ${formatCommand("模块")} 查看当前已接入模块。`,
		"如需新增能力，请更新当前应用版本。"
	].join("\n") : [
		"当前应用不负责仓库或模块在线更新。",
		"如需更新能力，请更新当前应用发布版本。",
		`可发送 ${formatCommand("模块")} 查看当前已接入模块。`
	].join("\n");
}

export { WEGAME_PREFIX, buildWeGameCatalogText, buildWeGameHelpText, buildWeGameInstalledModuleHintText, buildWeGameModuleManagementDisabledText, getInstalledWeGameModules, getWeGameHelpCardData, hasInstalledWeGameModules };