import WikiSheet from "./WikiSheet.js";
import { Candidates, Specimen } from "./FieldGuide.js";
import { Empty } from "./AdventureParts.js";
import React from "react";

// src/img/views/RocomBreedingWantCard.tsx
const rate = (s) => s === "--" ? "未知" : s + "%";
function RocomBreedingWantCard({ data: d }) {
	return /* @__PURE__ */ React.createElement(WikiSheet, {
		title: "目标配种",
		meta: "母体 · #" + d.target.id,
		element: "萌",
		footer: /* @__PURE__ */ React.createElement(React.Fragment, null, d.commandHint, /* @__PURE__ */ React.createElement("div", { style: {
			fontSize: 15,
			color: "#dad4c5"
		} }, d.copyright))
	}, /* @__PURE__ */ React.createElement(Specimen, {
		name: d.target.name,
		info: d.target.typeLabel + " · " + d.eggGroupsLabel,
		badge: "雄性 " + rate(d.maleRateLabel) + " · 雌性 " + rate(d.femaleRateLabel)
	}), d.isUndiscovered ? /* @__PURE__ */ React.createElement(Empty, null, "未发现蛋组，无法常规配种") : /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("h2", null, "候选父体", /* @__PURE__ */ React.createElement("span", null, "展示 ", d.fathers.length, " / ", d.totalFathers, " 只")), /* @__PURE__ */ React.createElement(Candidates, { items: d.fathers })));
}

export { RocomBreedingWantCard as default };