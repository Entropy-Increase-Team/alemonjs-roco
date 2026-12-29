import { Sprite } from "./FieldGuide.js";
import WikiSheet, { Tag, icon } from "./WikiSheet.js";
import React from "react";

// src/img/views/SkillWikiCard.tsx
function SkillWikiCard({ data }) {
	const element = data.attribute.replace(/系$/, "");
	return /* @__PURE__ */ React.createElement(WikiSheet, {
		title: "技能研究",
		meta: data.resultHint,
		element,
		footer: data.commandHint
	}, /* @__PURE__ */ React.createElement("div", { className: "hero" }, /* @__PURE__ */ React.createElement("img", {
		src: icon(element, data.name),
		alt: "",
		style: {
			width: 218,
			height: 218,
			objectFit: "contain",
			padding: 26
		}
	}), /* @__PURE__ */ React.createElement("div", { className: "dark" }, /* @__PURE__ */ React.createElement("div", { className: "row" }, /* @__PURE__ */ React.createElement("div", { className: "big" }, data.name), /* @__PURE__ */ React.createElement(Tag, { element }), data.category), /* @__PURE__ */ React.createElement("div", { style: { marginTop: 22 } }, "技能威力 ", /* @__PURE__ */ React.createElement("span", { className: "metric" }, data.power), " · 消耗能量 ", /* @__PURE__ */ React.createElement("span", { className: "metric" }, data.cost)))), /* @__PURE__ */ React.createElement("h2", null, "技能效果"), /* @__PURE__ */ React.createElement("div", { style: {
		margin: "18px 32px",
		fontSize: 23
	} }, data.description), /* @__PURE__ */ React.createElement("h2", null, "拥有该技能的精灵", /* @__PURE__ */ React.createElement("span", null, "共 ", data.total ?? data.pets.length, " 只")), /* @__PURE__ */ React.createElement("div", { style: {
		display: "grid",
		gridTemplateColumns: "repeat(5,1fr)",
		padding: 17,
		gap: 12
	} }, data.pets.map((p) => /* @__PURE__ */ React.createElement("div", {
		className: "tile",
		key: p.id,
		style: { "--tile": "var(--tone)" }
	}, p.avatar ? /* @__PURE__ */ React.createElement("img", {
		className: "avatar",
		src: p.avatar,
		alt: p.name
	}) : /* @__PURE__ */ React.createElement("div", { style: {
		display: "grid",
		placeItems: "center",
		height: 128
	} }, /* @__PURE__ */ React.createElement(Sprite, {
		name: p.name,
		size: 110
	})), p.name))));
}

export { SkillWikiCard as default };