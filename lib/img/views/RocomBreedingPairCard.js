import WikiSheet from "./WikiSheet.js";
import { Facts, Flag, Sprite } from "./FieldGuide.js";
import React from "react";

// src/img/views/RocomBreedingPairCard.tsx
function RocomBreedingPairCard({ data: d }) {
	return /* @__PURE__ */ React.createElement(WikiSheet, {
		title: "配种判定",
		meta: "前者为父体 · 后者为母体",
		element: "萌",
		footer: /* @__PURE__ */ React.createElement(React.Fragment, null, d.commandHint, /* @__PURE__ */ React.createElement("div", { style: {
			fontSize: 15,
			color: "#dad4c5"
		} }, d.copyright))
	}, /* @__PURE__ */ React.createElement("div", { style: {
		display: "grid",
		gridTemplateColumns: "1fr 1fr",
		position: "relative"
	} }, [d.father, d.mother].map((p, i) => /* @__PURE__ */ React.createElement("div", {
		key: i,
		style: {
			background: i ? "#ffe2ce" : "#d4ebf4",
			padding: 20,
			textAlign: "center"
		}
	}, /* @__PURE__ */ React.createElement(Flag, { text: i ? "母体" : "父体" }), /* @__PURE__ */ React.createElement("div", { style: {
		display: "grid",
		placeItems: "center"
	} }, /* @__PURE__ */ React.createElement(Sprite, {
		name: p.name,
		size: 185
	})), /* @__PURE__ */ React.createElement("b", null, p.name), " · ", p.typeLabel, /* @__PURE__ */ React.createElement("div", { className: "note" }, "蛋组 · ", p.eggGroupsLabel))), /* @__PURE__ */ React.createElement("div", { style: {
		position: "absolute",
		left: "50%",
		top: "43%",
		transform: "translate(-50%,-50%)",
		background: "#ffcf5c",
		border: "5px solid white",
		borderRadius: 60,
		width: 78,
		lineHeight: "68px",
		fontSize: 40,
		textAlign: "center"
	} }, "×")), /* @__PURE__ */ React.createElement("h2", null, d.compatible ? "可以配种" : "无法配种", /* @__PURE__ */ React.createElement("span", null, d.sharedEggGroupLabels.length ? "共同蛋组 · " + d.sharedEggGroupLabels.join("、") : "")), d.reasons.map((r, i) => /* @__PURE__ */ React.createElement("div", {
		key: i,
		style: { margin: "14px 32px" }
	}, r)), d.compatible && /* @__PURE__ */ React.createElement(Facts, { items: [
		["孵化时长", d.hatchLabel],
		["身高范围", d.heightLabel],
		["体重范围", d.weightLabel]
	] }));
}

export { RocomBreedingPairCard as default };