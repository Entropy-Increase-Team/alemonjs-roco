import WikiSheet, { Tag } from "./WikiSheet.js";
import { Flag, Sprite } from "./FieldGuide.js";
import { Empty } from "./AdventureParts.js";
import React from "react";

// src/img/views/RocomHomePetDetailCard.tsx
const marks = {
	star_1: "✦",
	star_8: "✧",
	star_9: "✵"
};
function RocomHomePetDetailCard({ data: d }) {
	return /* @__PURE__ */ React.createElement(WikiSheet, {
		title: d.title,
		meta: "UID " + d.uid + " · 共 " + d.pets.length + " 只",
		element: "电",
		footer: "更新于 " + d.updatedAt + " · /洛克家园精灵 " + d.uid
	}, d.pets.length ? d.pets.map((p, i) => /* @__PURE__ */ React.createElement("section", { key: i }, /* @__PURE__ */ React.createElement("div", { className: "hero" }, /* @__PURE__ */ React.createElement("div", { style: {
		width: 330,
		display: "grid",
		placeItems: "center"
	} }, /* @__PURE__ */ React.createElement(Sprite, {
		name: p.name,
		url: p.iconUrl || p.fallbackIconUrl,
		size: 232
	})), /* @__PURE__ */ React.createElement("div", { className: "dark" }, /* @__PURE__ */ React.createElement("div", { className: "big" }, marks[p.starIconUrl], p.name, " ", /* @__PURE__ */ React.createElement("span", { className: "metric" }, "Lv. ", p.level)), /* @__PURE__ */ React.createElement("div", {
		className: "row",
		style: {
			margin: "10px 0",
			flexWrap: "wrap"
		}
	}, p.typeTags.map((t) => /* @__PURE__ */ React.createElement(Tag, {
		key: t.name,
		element: t.name
	})), p.genderText, " ", p.variantText), /* @__PURE__ */ React.createElement("div", null, [
		p.natureText && "性格 " + p.natureText,
		p.bloodText && "血脉 " + p.bloodText,
		p.voiceText && "声音 " + p.voiceText + " " + p.voiceLabel
	].filter(Boolean).join(" · ")), /* @__PURE__ */ React.createElement("div", { style: {
		fontSize: 17,
		color: "#e4dcc9",
		marginTop: 9
	} }, p.defaultName && p.defaultName !== p.name ? p.defaultName : "", " ", d.pets.length > 1 ? "GID " + (p.petGid || "--") : ""))), p.status === "error" && /* @__PURE__ */ React.createElement(Empty, null, "该精灵数据获取失败 · ", p.errorText), p.feature && /* @__PURE__ */ React.createElement("div", { className: "line" }, p.featureIcon && /* @__PURE__ */ React.createElement("img", {
		src: p.featureIcon,
		className: "symbol",
		alt: ""
	}), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("b", null, "特性 · ", p.feature.name), /* @__PURE__ */ React.createElement("div", { className: "note" }, p.feature.desc))), p.attributes.length > 0 && /* @__PURE__ */ React.createElement("div", { style: {
		display: "grid",
		gridTemplateColumns: "repeat(3,1fr)",
		gap: 10,
		padding: 20
	} }, p.attributes.map((a) => /* @__PURE__ */ React.createElement("div", {
		key: a.label,
		style: {
			background: "#eee7d7",
			padding: 14,
			borderRadius: 12,
			textAlign: "center"
		}
	}, /* @__PURE__ */ React.createElement("b", null, a.label, " ", a.value), /* @__PURE__ */ React.createElement("div", { className: "note" }, "天赋 ", a.talent, " · 努力 ", a.effort)))), p.status !== "error" && [p.equipSkills, p.learnedSkills].map((skills, k) => /* @__PURE__ */ React.createElement("div", { key: k }, /* @__PURE__ */ React.createElement("h2", null, k ? "已学技能" : "携带技能", /* @__PURE__ */ React.createElement("span", null, skills.length, " 个")), skills.length ? /* @__PURE__ */ React.createElement("div", { style: {
		display: "grid",
		gridTemplateColumns: "1fr 1fr",
		gap: 10,
		padding: "4px 21px 21px"
	} }, skills.map((s, j) => /* @__PURE__ */ React.createElement("div", {
		className: "row",
		key: j,
		style: {
			padding: 10,
			borderLeft: "6px solid " + (s.typeColor || "#efba4c"),
			background: "#eee7d7"
		}
	}, (s.iconUrl || s.fallbackIconUrl) && /* @__PURE__ */ React.createElement("img", {
		src: s.iconUrl || s.fallbackIconUrl,
		className: "symbol",
		alt: ""
	}), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("b", null, s.name), " ", s.families && /* @__PURE__ */ React.createElement(Flag, { text: s.families }), /* @__PURE__ */ React.createElement("div", { className: "note" }, "消耗 ", s.cost, " · 威力 ", s.power))))) : /* @__PURE__ */ React.createElement(Empty, null, "暂无技能"))))) : /* @__PURE__ */ React.createElement(Empty, null, d.emptyText));
}

export { RocomHomePetDetailCard as default };