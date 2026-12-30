import WikiSheet from "./WikiSheet.js";
import { Sprite } from "./FieldGuide.js";
import React from "react";

// src/img/views/PanelCard.tsx
function PanelCard({ data }) {
	return /* @__PURE__ */ React.createElement(WikiSheet, {
		title: "精灵面板",
		meta: data.status,
		element: "光",
		footer: "/洛克精灵面板 名称　·　/洛克精灵面板 GID编号"
	}, /* @__PURE__ */ React.createElement("h2", null, "我的背包", /* @__PURE__ */ React.createElement("span", null, data.title)), data.rows.map((pet, i) => /* @__PURE__ */ React.createElement("div", {
		className: "line",
		key: i
	}, /* @__PURE__ */ React.createElement(Sprite, {
		name: pet.name,
		size: data.rows.length === 1 ? 180 : 96
	}), /* @__PURE__ */ React.createElement("div", { style: {
		flex: 1,
		minWidth: 0,
		overflowWrap: "anywhere"
	} }, /* @__PURE__ */ React.createElement("div", {
		className: "row",
		style: { flexWrap: "wrap" }
	}, /* @__PURE__ */ React.createElement("b", null, i + 1, ". ", pet.name), /* @__PURE__ */ React.createElement("span", { className: "tag" }, "Lv.", pet.level), pet.types, " ", pet.variant, " ", pet.features.join(" · ")), /* @__PURE__ */ React.createElement("div", { className: "note" }, data.rows.length > 1 ? pet.gid ? "GID " + pet.gid : "无 GID" : "", " ", pet.nature), pet.skills.length > 0 && /* @__PURE__ */ React.createElement("div", null, "技能 · ", pet.skills.join("、"))))));
}

export { PanelCard as default };