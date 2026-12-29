import { allPets } from "../../data/index.js";
import { icon } from "./WikiSheet.js";
import { Empty } from "./AdventureParts.js";
import GuideIcon from "./GuideIcon.js";
import React from "react";

// src/img/views/FieldGuide.tsx
const images = new Map(allPets.map((p) => [p.name, p.avatar]));
function Sprite({ name, url, size = 87 }) {
	const src = url || images.get(name);
	return /* @__PURE__ */ React.createElement("div", { style: {
		width: size,
		height: size,
		flexShrink: 0,
		display: "grid",
		placeItems: "center",
		background: "radial-gradient(circle,#fff9df 0 60%,transparent 61%)"
	} }, src ? /* @__PURE__ */ React.createElement("img", {
		src,
		alt: name,
		style: {
			width: size,
			height: size,
			objectFit: "contain",
			filter: "drop-shadow(1px 4px 0 #49332620)"
		}
	}) : /* @__PURE__ */ React.createElement(GuideIcon, { name: "精灵查蛋" }));
}
function Flag({ text, active = false }) {
	return /* @__PURE__ */ React.createElement("span", { style: {
		display: "inline-block",
		padding: "3px 13px",
		borderRadius: 18,
		background: active ? "#ffcd50" : "#302e32",
		color: active ? "#302515" : "#fff6de",
		fontSize: 18
	} }, text);
}
function Facts({ items, cols = 3 }) {
	return /* @__PURE__ */ React.createElement("div", { style: {
		display: "grid",
		gridTemplateColumns: "repeat(" + cols + ",minmax(0,1fr))",
		gap: 10,
		padding: "15px 21px"
	} }, items.map(([key, value]) => /* @__PURE__ */ React.createElement("div", {
		key,
		style: {
			background: "#eee7d7",
			borderRadius: 10,
			padding: "10px 12px",
			textAlign: "center",
			overflowWrap: "anywhere"
		}
	}, /* @__PURE__ */ React.createElement("div", { className: "note" }, key), /* @__PURE__ */ React.createElement("b", { style: { fontSize: value?.length > 14 ? 18 : 23 } }, value || "—"))));
}
function Candidates({ items, sizeQuery = false }) {
	return items.length ? /* @__PURE__ */ React.createElement("div", { style: {
		display: "grid",
		gridTemplateColumns: items.length === 1 ? "1fr" : "1fr 1fr",
		gap: 13,
		padding: "8px 20px 22px"
	} }, items.map((p, i) => /* @__PURE__ */ React.createElement("div", {
		key: i,
		className: "row",
		style: {
			background: "linear-gradient(110deg,#ffe7a3 23%,#f3ecdb 23%)",
			padding: "12px 10px",
			border: "2px solid #cec3ab",
			borderRadius: 12
		}
	}, /* @__PURE__ */ React.createElement(Sprite, {
		name: p.name,
		url: p.icon || images.get(p.name) || icon(p.typeLabel.split("/")[0].trim())
	}), /* @__PURE__ */ React.createElement("div", { style: { fontSize: 17 } }, /* @__PURE__ */ React.createElement("b", null, p.name), " #", p.id, " ", sizeQuery ? "" : p.typeLabel, /* @__PURE__ */ React.createElement("div", null, sizeQuery ? p.eggGroupsLabel === "后端未提供" ? "" : p.eggGroupsLabel : "蛋组 · " + p.eggGroupsLabel), /* @__PURE__ */ React.createElement("div", { style: { color: "#655c51" } }, p.heightLabel, " ｜ ", p.weightLabel))))) : /* @__PURE__ */ React.createElement(Empty, null, "暂无匹配精灵");
}
function Specimen({ name, info, badge, icon, children }) {
	return /* @__PURE__ */ React.createElement("div", { className: "hero" }, /* @__PURE__ */ React.createElement("div", { style: {
		width: 320,
		display: "grid",
		placeItems: "center"
	} }, /* @__PURE__ */ React.createElement(Sprite, {
		name,
		url: images.get(name) || icon,
		size: 207
	})), /* @__PURE__ */ React.createElement("div", {
		className: "dark",
		style: { padding: "32px 38px 32px 58px" }
	}, /* @__PURE__ */ React.createElement("div", { className: "big" }, name), /* @__PURE__ */ React.createElement("div", { style: {
		margin: "9px 0",
		color: "#ffdb79"
	} }, info), /* @__PURE__ */ React.createElement("div", null, badge), children));
}

export { Candidates, Facts, Flag, Specimen, Sprite };