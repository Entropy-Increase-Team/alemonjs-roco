import WikiSheet from "./WikiSheet.js";
import { Sprite } from "./FieldGuide.js";
import React from "react";

// src/img/views/EncyclopediaCard.tsx
function EncyclopediaCard({ data }) {
	return /* @__PURE__ */ React.createElement(WikiSheet, {
		title: data.title,
		meta: data.source + " · 第 " + data.page + " 页",
		element: "电",
		footer: "/洛克百科 迪莫　·　/洛克百科 技能石配方"
	}, /* @__PURE__ */ React.createElement("h2", null, "魔法师手册", /* @__PURE__ */ React.createElement("span", null, "资料索引")), data.rows.map((row, i) => /* @__PURE__ */ React.createElement("div", {
		key: i,
		className: "line"
	}, /* @__PURE__ */ React.createElement("b", { style: {
		color: "#79521b",
		background: "#ffd361",
		padding: "6px 12px",
		borderRadius: 12
	} }, String(i + 1).padStart(2, "0")), row.category === "精灵" && /* @__PURE__ */ React.createElement(Sprite, { name: row.name }), /* @__PURE__ */ React.createElement("div", { style: {
		flex: 1,
		minWidth: 0,
		overflowWrap: "anywhere"
	} }, /* @__PURE__ */ React.createElement("b", null, row.name), " ", /* @__PURE__ */ React.createElement("span", { className: "tag" }, row.category), /* @__PURE__ */ React.createElement("div", { className: "note" }, row.note)))));
}

export { EncyclopediaCard as default };