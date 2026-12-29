import WikiSheet from "./WikiSheet.js";
import { Facts, Flag, Sprite } from "./FieldGuide.js";
import { Empty } from "./AdventureParts.js";
import GuideIcon from "./GuideIcon.js";
import React from "react";

// src/img/views/RocomHomeCard.tsx
function RocomHomeCard({ data: d }) {
	return /* @__PURE__ */ React.createElement(WikiSheet, {
		title: d.title,
		meta: "UID " + d.uid,
		element: "草",
		footer: "更新于 " + d.updatedAt + " · /洛克家园精灵 " + d.uid
	}, /* @__PURE__ */ React.createElement("div", {
		className: "row",
		style: {
			padding: "20px 25px",
			background: "linear-gradient(105deg,#c7e595,#ffdf85)"
		}
	}, /* @__PURE__ */ React.createElement(GuideIcon, { name: "我的家园" }), /* @__PURE__ */ React.createElement("div", { className: "big" }, d.homeName)), /* @__PURE__ */ React.createElement(Facts, {
		cols: 4,
		items: d.summaryCards.map((s) => [s.label, s.value])
	}), /* @__PURE__ */ React.createElement("h2", null, "魔法菜园", /* @__PURE__ */ React.createElement("span", null, d.gardenCount, " 块田地")), d.gardenPlots.length ? /* @__PURE__ */ React.createElement("div", { style: {
		display: "grid",
		gridTemplateColumns: "repeat(2,1fr)",
		gap: 12,
		padding: "8px 21px"
	} }, d.gardenPlots.map((p, i) => {
		const ready = p.stateType === "ready";
		return /* @__PURE__ */ React.createElement("div", {
			key: i,
			style: {
				background: ready ? "#e2efc7" : "#eee6d6",
				padding: 16,
				borderRadius: 12
			}
		}, /* @__PURE__ */ React.createElement("div", { className: "row" }, /* @__PURE__ */ React.createElement(Flag, { text: "田 " + p.landIndex }), /* @__PURE__ */ React.createElement("b", null, p.plantName), /* @__PURE__ */ React.createElement("span", { style: {
			marginLeft: "auto",
			color: ready ? "#375927" : "#80501a"
		} }, p.statusText)), /* @__PURE__ */ React.createElement("div", { style: {
			margin: "10px 0",
			background: "#d0c5ad",
			borderRadius: 8,
			overflow: "hidden"
		} }, /* @__PURE__ */ React.createElement("div", { style: {
			height: 10,
			width: Math.min(100, Math.max(0, p.progress)) + "%",
			background: ready ? "#71a344" : "#df9b35"
		} })), /* @__PURE__ */ React.createElement("div", { style: { fontSize: 18 } }, [
			p.leftTimeText,
			p.harvestText,
			p.stealText
		].filter(Boolean).join(" · ")));
	})) : /* @__PURE__ */ React.createElement(Empty, null, "当前没有菜园作物信息"), [d.guardPets, d.indoorPets].map((pets, i) => /* @__PURE__ */ React.createElement("section", { key: i }, /* @__PURE__ */ React.createElement("h2", null, i ? "室内精灵" : "守卫精灵", /* @__PURE__ */ React.createElement("span", null, i ? d.indoorCount : d.guardCount, " 只")), pets.length ? pets.map((p, j) => /* @__PURE__ */ React.createElement("div", {
		className: "line",
		key: j
	}, /* @__PURE__ */ React.createElement(Sprite, {
		name: p.name,
		url: p.iconUrl
	}), /* @__PURE__ */ React.createElement("div", { style: { flex: 1 } }, /* @__PURE__ */ React.createElement("b", null, p.name), " Lv. ", p.level, /* @__PURE__ */ React.createElement("div", { className: "note" }, [p.badge, p.note].filter(Boolean).join(" · "))), /* @__PURE__ */ React.createElement(Flag, {
		text: p.statusText,
		active: p.statusClass === "ready"
	}))) : /* @__PURE__ */ React.createElement(Empty, null, i ? "当前没有室内精灵信息" : d.guardEmptyText))));
}

export { RocomHomeCard as default };