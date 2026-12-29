import WikiSheet from "./WikiSheet.js";
import { Candidates } from "./FieldGuide.js";
import { Empty } from "./AdventureParts.js";
import React from "react";

// src/img/views/RocomEggSizeCard.tsx
function RocomEggSizeCard({ data: d }) {
	return /* @__PURE__ */ React.createElement(WikiSheet, {
		title: "尺寸反查",
		meta: d.queryLabel,
		element: "水",
		footer: /* @__PURE__ */ React.createElement(React.Fragment, null, d.commandHint, /* @__PURE__ */ React.createElement("div", { style: {
			fontSize: 15,
			color: "#dad4c5"
		} }, d.copyright))
	}, !d.hasResults ? /* @__PURE__ */ React.createElement(Empty, null, "没有找到匹配当前尺寸的精灵") : [d.perfectMatches, d.rangeMatches].map((items, i) => items.length ? /* @__PURE__ */ React.createElement("section", { key: i }, /* @__PURE__ */ React.createElement("h2", null, i ? "范围匹配" : "完美匹配", /* @__PURE__ */ React.createElement("span", null, "共 ", items.length, " 只")), /* @__PURE__ */ React.createElement(Candidates, {
		sizeQuery: true,
		items
	})) : null));
}

export { RocomEggSizeCard as default };