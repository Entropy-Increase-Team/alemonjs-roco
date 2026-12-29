import WikiSheet from "./WikiSheet.js";
import React from "react";

// src/img/views/ShinyCard.tsx
function ShinyCard({ data }) {
	return /* @__PURE__ */ React.createElement(WikiSheet, {
		title: "赛季异色",
		meta: data.title,
		element: "光",
		footer: "/洛克周更新　·　/洛克查蛋 精灵名"
	}, /* @__PURE__ */ React.createElement("h2", null, "大量出没", /* @__PURE__ */ React.createElement("span", null, data.note)), data.timeline.map((line) => /* @__PURE__ */ React.createElement("div", {
		className: "line",
		key: line
	}, line)), [true, false].map((limited) => {
		const rows = data.rows.filter((r) => r.limited === limited);
		return rows.length ? /* @__PURE__ */ React.createElement(React.Fragment, { key: String(limited) }, /* @__PURE__ */ React.createElement("h2", null, limited ? "赛季限定" : "其他异色", /* @__PURE__ */ React.createElement("span", null, rows.length, " 只")), /* @__PURE__ */ React.createElement("div", { style: {
			display: "grid",
			gridTemplateColumns: "repeat(2,1fr)",
			gap: 12,
			padding: "0 18px 20px"
		} }, rows.map((r) => /* @__PURE__ */ React.createElement("div", {
			key: r.name,
			style: {
				padding: "15px 18px",
				background: limited ? "#ffe29a" : "#b4dfdd",
				borderRadius: 13,
				borderLeft: "7px solid #292726"
			}
		}, /* @__PURE__ */ React.createElement("div", {
			className: "row",
			style: { justifyContent: "space-between" }
		}, /* @__PURE__ */ React.createElement("b", null, r.name), /* @__PURE__ */ React.createElement("span", { className: "tag" }, r.breed)), /* @__PURE__ */ React.createElement("div", { className: "note" }, r.groups))))) : null;
	}));
}

export { ShinyCard as default };