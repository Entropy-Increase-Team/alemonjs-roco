import { sendNotice } from "../model/reply.js";
import { nav } from "../model/bubbles.js";
import { buildWeGameConfigRegistryText, buildWeGameConfigSummary } from "../model/wegameConfig.js";
import { Format, useMessage, useRoute } from "alemonjs";

// src/response/wegameConfig.ts
var wegameConfig_default = async () => {
	const [route] = useRoute();
	const [message] = useMessage();
	const code = route.rawArgs.map((item) => String(item).trim()).filter(Boolean).join(" ");
	const format = Format.create();
	const md = Format.createMarkdown();
	if (!code) {
		md.addText([
			"WeGame 配置注册表",
			buildWeGameConfigRegistryText(),
			"",
			"查看详情：#wg配置 wegame-core",
			"查看模块：#wg配置 rocom",
			"查看运行数据：#wg配置 rocom-merchant-runtime"
		].join("\n"));
		format.addMarkdown(md);
		return sendNotice(message, format, nav("账号帮助", "管理帮助"));
	}
	md.addText(await buildWeGameConfigSummary(code));
	format.addMarkdown(md);
	return sendNotice(message, format, nav("账号帮助", "管理帮助"));
};

export { wegameConfig_default as default };