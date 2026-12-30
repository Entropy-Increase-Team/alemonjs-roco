import { sendNotice } from "../model/reply.js";
import { nav } from "../model/bubbles.js";
import { buildWeGameCatalogText } from "../model/wegame.js";
import { Format, useMessage } from "alemonjs";

// src/response/wegameModules.ts
var wegameModules_default = () => {
	const [message] = useMessage();
	const format = Format.create();
	const md = Format.createMarkdown();
	md.addText(buildWeGameCatalogText());
	format.addMarkdown(md);
	return sendNotice(message, format, nav("账号帮助", "管理帮助"));
};

export { wegameModules_default as default };