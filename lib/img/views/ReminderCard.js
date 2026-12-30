import WikiSheet from "./WikiSheet.js";
import GuideIcon from "./GuideIcon.js";
import { Sprite } from "./FieldGuide.js";
import { allPets } from "../../data/index.js";
import React from "react";

// src/img/views/ReminderCard.tsx
const themes = {
	公告更新: [
		"电",
		"王国公告",
		"#ffda70"
	],
	收蛋提醒: [
		"萌",
		"精灵查蛋",
		"#ffbfd1"
	],
	菜园提醒: [
		"草",
		"我的家园",
		"#b8dc91"
	],
	灵感提醒: [
		"光",
		"精灵技能",
		"#b7daff"
	]
};
const species = new Set(allPets.map((p) => p.name));
function ReminderCard({ title, text }) {
	const [element, icon, tint] = themes[title];
	const rows = text.split("\n").map((s) => s.trim()).filter(Boolean);
	const header = rows.length > 1 ? rows.shift() : "";
	return /* @__PURE__ */ React.createElement(WikiSheet, {
		title,
		element,
		meta: "洛克助手",
		footer: "王国速递　✦　订阅提醒"
	}, /* @__PURE__ */ React.createElement("div", { style: {
		margin: "24px 30px",
		border: "2px solid #39352e",
		borderRadius: 24,
		background: "#fffaf0",
		overflow: "hidden",
		overflowWrap: "anywhere"
	} }, /* @__PURE__ */ React.createElement("div", {
		className: "row",
		style: {
			background: tint,
			padding: "18px 26px",
			borderBottom: "3px dashed #655a47",
			fontSize: 30,
			fontWeight: 900
		}
	}, /* @__PURE__ */ React.createElement(GuideIcon, { name: icon }), header || "最新消息"), rows.map((line, i) => {
		const names = line.split("、").map((item) => item.split(/\s/)[0]).filter((name) => species.has(name)).slice(0, 4);
		return /* @__PURE__ */ React.createElement("div", {
			className: "row",
			key: i,
			style: {
				margin: "0 26px",
				padding: "22px 0",
				borderTop: i ? "2px dashed #d0c8b7" : "none",
				fontWeight: i ? 650 : 900,
				fontSize: i ? 25 : 32
			}
		}, names.length ? names.map((name, index) => /* @__PURE__ */ React.createElement(Sprite, {
			key: index,
			name,
			size: 80
		})) : /* @__PURE__ */ React.createElement("span", { style: { color: "#b77b20" } }, "✦"), /* @__PURE__ */ React.createElement("span", { style: { minWidth: 0 } }, line));
	})));
}

export { ReminderCard as default };