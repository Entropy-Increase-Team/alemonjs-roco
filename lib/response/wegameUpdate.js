import { sendNotice } from "../model/reply.js";
import { nav } from "../model/bubbles.js";
import { buildWeGameModuleManagementDisabledText } from "../model/wegame.js";
import { Format, useMessage } from "alemonjs";

// src/response/wegameUpdate.ts
var wegameUpdate_default = () => {
	const [message] = useMessage();
	const format = Format.create();
	const md = Format.createMarkdown();
	md.addText(buildWeGameModuleManagementDisabledText("update"));
	format.addMarkdown(md);
	return sendNotice(message, format, nav("账号帮助", "管理帮助"));
};

export { wegameUpdate_default as default };