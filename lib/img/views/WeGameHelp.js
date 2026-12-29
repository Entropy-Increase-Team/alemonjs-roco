import WikiSheet from "./WikiSheet.js";
import GuideIcon from "./GuideIcon.js";
import React from "react";

// src/img/views/WeGameHelp.tsx
function WeGameHelpCard({ data: d }) {
	return /* @__PURE__ */ React.createElement(WikiSheet, {
		title: d.title,
		meta: d.subtitle,
		element: "电",
		footer: "私聊扫码登录 · /洛克帮助 返回手册"
	}, /* @__PURE__ */ React.createElement("div", {
		className: "row",
		style: {
			background: "#ffdf8c",
			padding: "20px 27px"
		}
	}, /* @__PURE__ */ React.createElement(GuideIcon, { name: "角色档案" }), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("b", null, "绑定游戏账号"), /* @__PURE__ */ React.createElement("div", { className: "note" }, "请在私聊中选择游戏角色所在的登录平台，扫码后确认绑定。"))), d.categories.map((g) => /* @__PURE__ */ React.createElement("section", { key: g.title }, /* @__PURE__ */ React.createElement("h2", null, g.title, /* @__PURE__ */ React.createElement("span", null, g.items.length, " 条指令")), g.items.map((a) => /* @__PURE__ */ React.createElement("div", {
		className: "line",
		key: a.title
	}, /* @__PURE__ */ React.createElement("b", { style: {
		minWidth: 310,
		background: "#ffdc78",
		padding: "5px 16px",
		borderRadius: 9
	} }, a.title), a.desc)))));
}

export { WeGameHelpCard as default };