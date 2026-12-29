import { Sprite } from "./FieldGuide.js";
import { getPetElements, getTotalStats } from "../../data/index.js";
import { wikiIcons } from "../../data/wikiIcons.js";
import WikiSheet, { Tag, icon } from "./WikiSheet.js";
import React from "react";

// src/img/views/PetDetailCard.tsx
function Radar({ pet }) {
	const names = [
		"生命",
		"魔攻",
		"魔抗",
		"速度",
		"防御",
		"攻击"
	];
	const values = [
		pet.hp,
		pet.mat,
		pet.mdf,
		pet.spd,
		pet.def,
		pet.atk
	];
	const max = Math.max(160, ...values);
	function point(i, r) {
		const angle = i * Math.PI / 3;
		return [215 + r * Math.sin(angle), 147 - r * Math.cos(angle)];
	}
	const polygon = (r) => values.map((_, i) => point(i, r).join(",")).join(" ");
	return /* @__PURE__ */ React.createElement("svg", {
		width: "430",
		height: "294",
		viewBox: "0 0 430 294"
	}, [
		33,
		66,
		99
	].map((r) => /* @__PURE__ */ React.createElement("polygon", {
		key: r,
		points: polygon(r),
		fill: "none",
		stroke: "#747270",
		strokeWidth: "1.6"
	})), values.map((v, i) => {
		const [x, y] = point(i, 99);
		const [tx, ty] = point(i, i % 3 === 0 ? 128 : 166);
		return /* @__PURE__ */ React.createElement("g", { key: names[i] }, /* @__PURE__ */ React.createElement("path", {
			d: "M215 147L" + x + " " + y,
			stroke: "#737170"
		}), /* @__PURE__ */ React.createElement("text", {
			x: tx,
			y: ty + 7,
			textAnchor: "middle",
			fontSize: "20",
			fill: "#fff7e6"
		}, names[i], " ", /* @__PURE__ */ React.createElement("tspan", { fill: "#ffd467" }, v)));
	}), /* @__PURE__ */ React.createElement("polygon", {
		points: values.map((v, i) => point(i, 99 * v / max).join(",")).join(" "),
		fill: "#ffcc5adc",
		stroke: "#ffe39e",
		strokeWidth: "3"
	}));
}
function PetDetailCard({ data: { pet, page = 1, pages = 1, total = pet.skills.length } }) {
	const elems = getPetElements(pet);
	const trait = wikiIcons["traits/" + pet.trait?.name];
	return /* @__PURE__ */ React.createElement(WikiSheet, {
		title: "精灵档案",
		meta: "No. " + String(pet.id).padStart(3, "0"),
		element: elems[0],
		footer: "/洛克宠物 " + elems[0] + "　查看同系精灵　　/洛克图鉴帮助"
	}, /* @__PURE__ */ React.createElement("div", { className: "hero" }, pet.avatar ? /* @__PURE__ */ React.createElement("img", {
		style: {
			width: 375,
			height: 370,
			objectFit: "contain",
			filter: "drop-shadow(4px 12px 0 #40322030)"
		},
		src: pet.avatar,
		alt: pet.name
	}) : /* @__PURE__ */ React.createElement("div", { style: {
		display: "grid",
		placeItems: "center"
	} }, /* @__PURE__ */ React.createElement(Sprite, {
		name: "",
		size: 230
	}), /* @__PURE__ */ React.createElement("b", null, "立绘待收录")), /* @__PURE__ */ React.createElement("div", { className: "dark" }, /* @__PURE__ */ React.createElement("div", { className: "row" }, /* @__PURE__ */ React.createElement("div", { className: "big" }, pet.name), elems.map((e) => /* @__PURE__ */ React.createElement(Tag, {
		key: e,
		element: e
	}))), pet.hp > 0 ? /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement(Radar, { pet }), /* @__PURE__ */ React.createElement("div", { style: { textAlign: "center" } }, "种族值总和 ", /* @__PURE__ */ React.createElement("span", { className: "metric" }, getTotalStats(pet)))) : /* @__PURE__ */ React.createElement("div", null, "种族值待收录"))), /* @__PURE__ */ React.createElement("div", { className: "line" }, trait && /* @__PURE__ */ React.createElement("img", {
		className: "symbol",
		src: trait,
		alt: ""
	}), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("b", null, "特性 · ", pet.trait?.name || "待收录"), pet.sourceId && /* @__PURE__ */ React.createElement("div", { className: "note" }, "资料编号 ", pet.sourceId, " ", pet.form !== "default" ? pet.form : "", " ", pet.implemented === false ? "· 数据标记未实装" : "", " ", (pet.variants?.length ?? 0) > 1 ? " · 同名编号 " + pet.variants?.join("、") : ""), /* @__PURE__ */ React.createElement("div", { className: "note" }, pet.trait?.desc))), /* @__PURE__ */ React.createElement("h2", null, "技能手册", /* @__PURE__ */ React.createElement("span", null, pet.skills.length ? "共 " + total + " 个技能 · " + page + "/" + pages : "技能待收录")), pet.skills.map((s, i) => /* @__PURE__ */ React.createElement("div", {
		key: i,
		className: "line"
	}, /* @__PURE__ */ React.createElement("img", {
		className: "symbol",
		src: icon(s.element, s.name),
		alt: ""
	}), /* @__PURE__ */ React.createElement("div", { style: { flex: 1 } }, /* @__PURE__ */ React.createElement("div", { className: "row" }, /* @__PURE__ */ React.createElement("b", null, s.name), /* @__PURE__ */ React.createElement(Tag, { element: s.element }), /* @__PURE__ */ React.createElement("span", null, s.type), /* @__PURE__ */ React.createElement("span", { style: { marginLeft: "auto" } }, "威力 ", s.power, " · 耗能 ", s.cost)), /* @__PURE__ */ React.createElement("div", { className: "note" }, s.desc)))));
}

export { PetDetailCard as default };