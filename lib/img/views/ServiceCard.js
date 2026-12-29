import WikiSheet from "./WikiSheet.js";
import React from "react";

// src/img/views/ServiceCard.tsx
function ServiceCard({ data }) {
	const rank = data.title.endsWith("榜");
	return /* @__PURE__ */ React.createElement(WikiSheet, {
		title: data.title,
		meta: "第 " + data.page + " 页",
		element: data.title === "炫彩榜" ? "萌" : "电",
		footer: rank ? "收藏排行仅统计接口已收录的玩家" : "洛克王国世界 · " + data.title + "查询"
	}, /* @__PURE__ */ React.createElement("h2", null, data.note), data.rows.map((r, i) => /* @__PURE__ */ React.createElement("div", {
		key: i,
		className: "line",
		style: {
			margin: "10px 20px",
			padding: 16,
			borderRadius: 12,
			background: rank && /^#[123] /.test(r.name) ? "#ffe3a2" : "#f1ebdc",
			borderLeft: "7px solid #332f29"
		}
	}, /* @__PURE__ */ React.createElement("div", { style: {
		flex: 1,
		minWidth: 0,
		overflowWrap: "anywhere"
	} }, /* @__PURE__ */ React.createElement("b", null, r.name), /* @__PURE__ */ React.createElement("div", { className: "note" }, r.note)), /* @__PURE__ */ React.createElement("span", {
		className: "tag",
		style: {
			padding: "6px 18px",
			maxWidth: "45%",
			whiteSpace: "normal",
			overflowWrap: "anywhere"
		}
	}, r.value))));
}

export { ServiceCard as default };