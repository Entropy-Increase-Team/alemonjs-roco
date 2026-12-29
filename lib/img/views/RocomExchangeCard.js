import WikiSheet from "./WikiSheet.js";
import { Empty, Portrait } from "./AdventureParts.js";
import { Flag } from "./FieldGuide.js";
import React from "react";

// src/img/views/RocomExchangeCard.tsx
function RocomExchangeCard({ data: d }) {
	return /* @__PURE__ */ React.createElement(WikiSheet, {
		title: "交换大厅",
		meta: "第 " + d.pageNo + " / " + d.totalPages + " 页",
		element: "水",
		footer: d.commandHint
	}, /* @__PURE__ */ React.createElement("h2", null, d.filterLabel || "交换信息", /* @__PURE__ */ React.createElement("span", null, d.refresh ? "已刷新 · " : "", "本页 ", d.posters.length, " 条")), d.posters.length ? d.posters.map((p, i) => /* @__PURE__ */ React.createElement("article", {
		key: i,
		style: {
			margin: "16px 22px",
			border: "2px solid #c9bda6",
			borderRadius: 15,
			overflow: "hidden",
			background: p.isExpired ? "#e8e4da" : "#fffaf0"
		}
	}, /* @__PURE__ */ React.createElement("div", {
		className: "row",
		style: {
			padding: "12px 18px",
			background: p.isExpired ? "#d9d3c7" : "#ffe5a1"
		}
	}, /* @__PURE__ */ React.createElement(Portrait, {
		name: p.userName,
		url: p.avatarUrl,
		size: 55
	}), /* @__PURE__ */ React.createElement("div", { style: {
		flex: 1,
		overflowWrap: "anywhere"
	} }, /* @__PURE__ */ React.createElement("b", null, p.userName), " Lv. ", p.userLevel, /* @__PURE__ */ React.createElement("div", { style: { fontSize: 17 } }, "UID ", p.userId)), /* @__PURE__ */ React.createElement("span", { className: "note" }, p.timeLabel), /* @__PURE__ */ React.createElement(Flag, {
		active: !p.isExpired && p.isOnline,
		text: p.isExpired ? "已过期" : p.isOnline ? "在线" : "离线"
	})), /* @__PURE__ */ React.createElement("div", { style: {
		display: "grid",
		gridTemplateColumns: "1fr 1fr",
		padding: 18,
		overflowWrap: "anywhere"
	} }, /* @__PURE__ */ React.createElement("div", { style: {
		borderRight: "3px dotted #c3b89e",
		paddingRight: 16
	} }, /* @__PURE__ */ React.createElement("b", null, "可提供"), /* @__PURE__ */ React.createElement("div", null, p.provideItems.join("、") || "未填写")), /* @__PURE__ */ React.createElement("div", { style: { paddingLeft: 18 } }, /* @__PURE__ */ React.createElement("b", null, "想交换"), /* @__PURE__ */ React.createElement("div", null, p.wantText || "未填写"))))) : /* @__PURE__ */ React.createElement(Empty, null, "当前筛选条件下暂无交换信息"));
}

export { RocomExchangeCard as default };