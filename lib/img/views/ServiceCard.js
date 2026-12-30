import GuideIcon from "./GuideIcon.js";
import WikiSheet from "./WikiSheet.js";
import React from "react";

// src/img/views/ServiceCard.tsx
function ServiceCard({ data }) {
	const rank = data.title.endsWith("榜");
	const friend = data.title === "好友关系";
	const shop = data.title === "商店";
	return /* @__PURE__ */ React.createElement(WikiSheet, {
		title: data.title,
		meta: "第 " + data.page + " 页",
		element: friend ? "水" : shop ? "火" : data.title === "炫彩榜" ? "萌" : "电",
		footer: rank ? "收藏排行仅统计接口已收录的玩家" : "洛克王国世界 · " + data.title + "查询"
	}, /* @__PURE__ */ React.createElement("h2", null, data.note), data.rows.map((r, i) => /* @__PURE__ */ React.createElement("div", {
		key: i,
		className: "line",
		style: {
			margin: "10px 20px",
			padding: 16,
			borderRadius: 12,
			background: rank && /^#[123] /.test(r.name) ? [
				"#ffe09b",
				"#dce7f5",
				"#efc8ae"
			][Number(r.name[1]) - 1] : friend ? "#e2eff2" : shop ? "#f8e7bf" : "#f1ebdc",
			borderLeft: "7px solid #332f29"
		}
	}, rank ? /* @__PURE__ */ React.createElement("div", { style: {
		minWidth: 72,
		fontWeight: 950,
		fontSize: 28,
		textAlign: "center",
		padding: 6,
		background: "#292724",
		color: "#ffdb6a",
		borderRadius: 12,
		transform: "rotate(-4deg)"
	} }, r.name.split(" ")[0]) : /* @__PURE__ */ React.createElement(GuideIcon, { name: friend ? "配种查询" : shop ? "今日商人" : "角色档案" }), /* @__PURE__ */ React.createElement("div", { style: {
		flex: 1,
		minWidth: 0,
		overflowWrap: "anywhere"
	} }, /* @__PURE__ */ React.createElement("b", null, rank ? r.name.replace(/^#\S+ /, "") : r.name), /* @__PURE__ */ React.createElement("div", { className: "note" }, r.note)), /* @__PURE__ */ React.createElement("span", {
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