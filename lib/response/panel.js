import { renderSheet } from "../model/bubbles.js";
import { reply, waiting } from "../model/reply.js";
import { panel } from "../model/panel.js";
import { getWeGameUserContext } from "../model/wegameAccount.js";
import PanelCard from "../img/views/PanelCard.js";
import { useEvent, useMessage, useRoute } from "alemonjs";
import { renderComponentIsHtmlToBuffer } from "jsxp";

// src/response/panel.ts
var panel_default = async () => {
	const [event] = useEvent({ selects: [
		"private.message.create",
		"message.create",
		"interaction.create",
		"private.interaction.create"
	] });
	const [message] = useMessage();
	const [route] = useRoute();
	const finish = waiting(message, "正在查询，请稍候…");
	try {
		const args = route.rawArgs.join(" ");
		const back = args.match(/ 返回 (全部|异色|炫彩|了不起) (\d+)$/);
		const data = await panel(getWeGameUserContext(event), back ? args.slice(0, back.index) : args);
		const pet = data.rows.length === 1 ? data.rows[0] : void 0;
		await reply(message, data.text, data.rows.length ? () => renderComponentIsHtmlToBuffer(PanelCard, { data }) : () => renderSheet("暂无结果", data.text), [
			...data.buttons.map(([label, cmd]) => [label, back && cmd.startsWith("/洛克精灵面板 ") ? cmd + back[0] : cmd]),
			...pet ? [
				["查蛋", "/洛克查蛋 " + pet.name],
				["配种", "/洛克配种 " + pet.name + " "],
				["技能", "/" + pet.name + "技能"]
			] : [],
			["精灵列表", back ? "/洛克精灵列表 " + back[1] + " " + back[2] : "/洛克精灵列表"],
			["精灵帮助", "/洛克精灵帮助"]
		]);
	} catch (error) {
		await reply(message, error instanceof Error ? error.message : "查询面板失败");
	} finally {
		finish();
	}
};

export { panel_default as default };