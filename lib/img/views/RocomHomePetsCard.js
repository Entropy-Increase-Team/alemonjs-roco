import WikiSheet from "./WikiSheet.js";
import { Flag, Sprite } from "./FieldGuide.js";
import { Empty } from "./AdventureParts.js";
import React from "react";

// src/img/views/RocomHomePetsCard.tsx
function RocomHomePetsCard({ data: d }) {
	return /* @__PURE__ */ React.createElement(WikiSheet, {
		title: d.title,
		meta: "UID " + d.uid,
		element: "草",
		footer: "更新于 " + d.updatedAt + " · /洛克家园 " + d.uid
	}, /* @__PURE__ */ React.createElement("h2", null, d.homeName, /* @__PURE__ */ React.createElement("span", null, "共 ", d.total, " 只 · 可收蛋 ", d.eggCount, " 只")), d.pets.length ? /* @__PURE__ */ React.createElement("div", { style: {
		display: "grid",
		gridTemplateColumns: "repeat(2,minmax(0,1fr))",
		gap: 14,
		padding: 20
	} }, d.pets.map((p, i) => /* @__PURE__ */ React.createElement("div", {
		key: i,
		style: {
			padding: "14px 12px",
			background: p.eggReady ? "#ffda78" : "#efe8d8",
			borderRadius: 15,
			border: "2px solid #c7b99d"
		}
	}, /* @__PURE__ */ React.createElement("div", { className: "row" }, /* @__PURE__ */ React.createElement(Sprite, {
		name: p.name,
		url: p.iconUrl || p.fallbackIconUrl,
		size: 112
	}), /* @__PURE__ */ React.createElement("div", { style: {
		minWidth: 0,
		overflowWrap: "anywhere"
	} }, /* @__PURE__ */ React.createElement("b", null, p.name), " Lv. ", p.level, /* @__PURE__ */ React.createElement("div", { style: { fontSize: 18 } }, p.genderText, " ", p.variantText), /* @__PURE__ */ React.createElement("div", { className: "note" }, "体重 ", p.weightText, p.voiceText ? " · 声音 " + p.voiceText : ""))), p.eggText && /* @__PURE__ */ React.createElement("div", { style: { textAlign: "center" } }, /* @__PURE__ */ React.createElement(Flag, { text: p.eggText }))))) : /* @__PURE__ */ React.createElement(Empty, null, d.emptyText));
}

export { RocomHomePetsCard as default };