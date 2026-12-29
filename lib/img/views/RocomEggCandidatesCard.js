import WikiSheet from "./WikiSheet.js";
import { Candidates } from "./FieldGuide.js";
import React from "react";

// src/img/views/RocomEggCandidatesCard.tsx
function RocomEggCandidatesCard({ data: d }) {
	return /* @__PURE__ */ React.createElement(WikiSheet, {
		title: "查蛋候选",
		meta: "共 " + d.count + " 只",
		element: "电",
		footer: /* @__PURE__ */ React.createElement(React.Fragment, null, d.commandHint, /* @__PURE__ */ React.createElement("div", { style: {
			fontSize: 15,
			color: "#dad4c5"
		} }, d.copyright))
	}, /* @__PURE__ */ React.createElement("h2", null, "「", d.keyword, "」的匹配结果", /* @__PURE__ */ React.createElement("span", null, "请使用完整名称查询")), /* @__PURE__ */ React.createElement(Candidates, { items: d.candidates }));
}

export { RocomEggCandidatesCard as default };