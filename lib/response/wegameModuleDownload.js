import { sendNotice } from "../model/reply.js";
import { nav } from "../model/bubbles.js";
import { buildWeGameModuleManagementDisabledText } from "../model/wegame.js";
import { Format, useMessage } from "alemonjs";

// src/response/wegameModuleDownload.ts
var wegameModuleDownload_default = () => {
	const [message] = useMessage();
	const format = Format.create();
	const md = Format.createMarkdown();
	md.addText(buildWeGameModuleManagementDisabledText("download"));
	format.addMarkdown(md);
	return sendNotice(message, format, nav("账号帮助", "管理帮助"));
};

export { wegameModuleDownload_default as default };