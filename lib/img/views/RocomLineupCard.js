import WikiSheet from "./WikiSheet.js";
import { Flag, Sprite } from "./FieldGuide.js";
import { Empty } from "./AdventureParts.js";
import React from "react";

// src/img/views/RocomLineupCard.tsx
function RocomLineupCard({ data: d }) {
	const detail = d.mode === "detail";
	return /* @__PURE__ */ React.createElement(WikiSheet, {
		title: detail ? "阵容详情" : "阵容助手",
		meta: (d.category || "热门推荐") + (detail ? "" : " · 第 " + d.pageNo + " / " + d.totalPages + " 页"),
		element: "电",
		footer: detail ? "/洛克阵容 查看更多阵容" : "/洛克查看阵容 <阵容码>　·　/洛克阵容 <分类> <页码>"
	}, d.lineups.length ? d.lineups.map((l, i) => /* @__PURE__ */ React.createElement("section", { key: i }, /* @__PURE__ */ React.createElement("h2", null, l.name, /* @__PURE__ */ React.createElement("span", null, "阵容码 ", l.id)), /* @__PURE__ */ React.createElement("div", { style: {
		display: "grid",
		gridTemplateColumns: detail ? "repeat(3,1fr)" : "repeat(6,1fr)",
		gap: 10,
		padding: "4px 22px"
	} }, Array.from({ length: Math.max(6, l.pets.length) }, (_, index) => {
		const p = l.pets[index];
		return /* @__PURE__ */ React.createElement("div", {
			key: index,
			style: {
				textAlign: "center",
				borderRadius: 13,
				padding: "8px 0",
				background: p ? "linear-gradient(155deg,#ffedb0,#f3deb7)" : "#eee9df",
				display: "grid",
				placeItems: "center",
				fontSize: 19
			}
		}, p ? /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement(Sprite, {
			name: p.name,
			url: p.imageUrl,
			size: detail ? 145 : 100
		}), p.name) : /* @__PURE__ */ React.createElement("span", { style: { color: "#776c5d" } }, "空位 ", index + 1));
	})), /* @__PURE__ */ React.createElement("div", {
		className: "row",
		style: {
			flexWrap: "wrap",
			margin: "12px 22px 23px"
		}
	}, l.tags.map((tag, j) => /* @__PURE__ */ React.createElement(Flag, {
		key: j,
		text: tag,
		active: true
	})), /* @__PURE__ */ React.createElement("span", { style: { marginLeft: "auto" } }, "作者 ", l.authorName || "未知", " · ", l.likes, " 赞")))) : /* @__PURE__ */ React.createElement(Empty, null, "暂无匹配阵容"));
}

export { RocomLineupCard as default };