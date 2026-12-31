import { choiceGroup, fill, nav, sheet } from "../model/bubbles.js";
import { reply as sendCard } from "../model/reply.js";
import { searchSkill } from "../data/index.js";
import SkillWikiCard from "../img/views/SkillWikiCard.js";
import { renderComponentIsHtmlToBuffer } from "../model/renderCard.js";
import { useMessage, useRoute } from "alemonjs";

// src/response/skillSearch.ts
var skillSearch_default = async () => {
	const [route] = useRoute();
	const [message] = useMessage();
	const { args: input, choices } = choiceGroup(String(route.param("keyword") ?? ""));
	const page = Number(input.match(/\s+第(\d+)页$/)?.[1] ?? 1);
	const skillName = input.replace(/\s+第\d+页$/, "");
	if (!skillName) {
		await sheet(message, "暂无结果", "[洛克王国] 请输入技能名，例如: #洛克技能 闪光冲击", [fill("重新查询", "/洛克技能"), ...nav("宠物", "图鉴帮助")]);
		return;
	}
	const results = searchSkill(skillName);
	if (results.length === 0) {
		await sheet(message, "暂无结果", `[洛克王国] 未找到技能「${skillName}」`, [fill("重新查询", "/洛克技能"), ...nav("宠物", "图鉴帮助")]);
		return;
	}
	const names = [...new Set(results.map((r) => r.skill.name))];
	const exact = names.includes(skillName) || names.length === 1;
	const primary = results.find((r) => r.skill.name === skillName) ?? results[0];
	const all = Array.from(new Set(results.filter(({ skill }) => skill.name === primary.skill.name && skill.element === primary.skill.element).map((r) => r.pet)));
	const pages = Math.ceil((exact ? all.length : names.length) / (exact ? 20 : 10));
	if (page < 1 || page > pages) {
		await sendCard(message, "共 " + pages + " 页");
		return;
	}
	const cmd = "/洛克技能 " + skillName + " 第";
	const buttons = [];
	if (page > 1) buttons.push(["上一页", cmd + (page - 1) + "页"]);
	if (page < pages) buttons.push(["下一页", cmd + (page + 1) + "页"]);
	if (!exact) {
		const options = names.slice((page - 1) * 10, page * 10);
		await sheet(message, "技能候选", "请选择技能 " + page + "/" + pages + "\n" + options.join("\n"), [...buttons, ...options.map((name) => [name, "/洛克技能 " + name])]);
		return;
	}
	const pets = all.slice((page - 1) * 20, page * 20);
	const text = [
		primary.skill.name,
		primary.skill.desc,
		"关联精灵 " + page + "/" + pages,
		pets.map((p) => p.name).join("、")
	].join("\n");
	await sendCard(message, text, () => renderComponentIsHtmlToBuffer(SkillWikiCard, { data: {
		name: primary.skill.name,
		attribute: `${primary.skill.element}系`,
		category: primary.skill.type,
		cost: String(primary.skill.cost),
		power: String(primary.skill.power),
		description: primary.skill.desc || "暂无描述",
		commandHint: "/洛克技能 " + primary.skill.name + "　·　/" + primary.pet.name + "图鉴",
		pets,
		total: all.length,
		resultHint: "关联精灵 · 第 " + page + " / " + pages + " 页"
	} }), [...buttons, ...choices("/洛克技能 " + input, pets.map((p) => [p.name, "/洛克图鉴 " + p.name]))]);
};

export { skillSearch_default as default };