import WikiSheet from "./WikiSheet.js";
import { Facts, Specimen } from "./FieldGuide.js";
import { Empty } from "./AdventureParts.js";
import React from "react";

// src/img/views/RocomEggCard.tsx
function RocomEggCard({ data: d }) {
	const e = d.eggDetails;
	return /* @__PURE__ */ React.createElement(WikiSheet, {
		title: "精灵查蛋",
		meta: "图鉴编号 " + d.petId,
		element: "草",
		footer: /* @__PURE__ */ React.createElement(React.Fragment, null, d.commandHint, /* @__PURE__ */ React.createElement("div", { style: {
			fontSize: 15,
			color: "#dad4c5"
		} }, d.copyright))
	}, /* @__PURE__ */ React.createElement(Specimen, {
		name: d.petName,
		icon: d.petIcon,
		info: d.typeLabel + " · 种族值 " + d.totalStats,
		badge: "蛋组 · " + d.eggGroupsLabel
	}, d.maleRate !== null && d.femaleRate !== null && /* @__PURE__ */ React.createElement("div", { style: { marginTop: 12 } }, /* @__PURE__ */ React.createElement("div", { style: {
		height: 9,
		background: "#f696b7",
		borderRadius: 8,
		overflow: "hidden"
	} }, /* @__PURE__ */ React.createElement("div", { style: {
		height: 9,
		width: d.maleRate + "%",
		background: "#75c4fa"
	} })), "雄性 ", d.maleRate, "% 雌性 ", d.femaleRate, "%")), /* @__PURE__ */ React.createElement(Facts, { items: [
		["孵化时长", d.hatchLabel],
		["身高范围", d.heightLabel],
		["体重范围", d.weightLabel]
	] }), e && /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("h2", null, "精灵蛋档案", /* @__PURE__ */ React.createElement("span", null, e.preciousEggLabel, " · ", e.variantCount, " 种变体")), /* @__PURE__ */ React.createElement(Facts, {
		cols: 2,
		items: [
			["基础异色概率", e.baseProbText],
			["额外异色概率", e.addProbText],
			["接触增加异色", e.contactAddText],
			["可配种精灵", d.totalCompatible]
		]
	})), d.isUndiscovered ? /* @__PURE__ */ React.createElement(Empty, null, "未发现蛋组，无法常规配种") : d.sections.length ? d.sections.map((s) => /* @__PURE__ */ React.createElement("section", { key: s.id }, /* @__PURE__ */ React.createElement("h2", null, s.label, "蛋组", /* @__PURE__ */ React.createElement("span", null, "共 ", s.count, " 只")), /* @__PURE__ */ React.createElement("div", { style: {
		display: "grid",
		gridTemplateColumns: "repeat(3,1fr)",
		gap: 10,
		padding: "4px 22px 18px"
	} }, s.members.map((m, i) => /* @__PURE__ */ React.createElement("div", {
		key: i,
		style: {
			padding: "8px 12px",
			borderLeft: "5px solid #85b875",
			background: "#eee9db"
		}
	}, /* @__PURE__ */ React.createElement("b", { style: { fontSize: 21 } }, m.name), /* @__PURE__ */ React.createElement("div", { style: { fontSize: 16 } }, m.meta)))), s.hasMore && /* @__PURE__ */ React.createElement(Empty, null, "还有 ", s.remainCount, " 只未展示"))) : /* @__PURE__ */ React.createElement(Empty, null, "暂无可配种精灵"));
}

export { RocomEggCard as default };