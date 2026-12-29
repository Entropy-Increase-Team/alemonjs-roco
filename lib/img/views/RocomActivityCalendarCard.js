import WikiSheet from "./WikiSheet.js";
import { Empty } from "./AdventureParts.js";
import { Flag } from "./FieldGuide.js";
import React from "react";

// src/img/views/RocomActivityCalendarCard.tsx
const colors = {
	active: "#73ad71",
	ended: "#aaa59b",
	upcoming: "#6d9dd3",
	permanent: "#ebad33"
};
function RocomActivityCalendarCard({ data: d }) {
	return /* @__PURE__ */ React.createElement(WikiSheet, {
		title: d.title,
		meta: "共 " + d.activity_count + " 项",
		element: "电",
		footer: "/洛克活动 查看活动说明与奖励"
	}, /* @__PURE__ */ React.createElement("h2", null, d.subtitle, /* @__PURE__ */ React.createElement("span", null, "黑色竖线代表当前时间")), d.empty ? /* @__PURE__ */ React.createElement(Empty, null, "暂无活动日程") : /* @__PURE__ */ React.createElement("div", { style: { padding: "12px 32px 25px" } }, /* @__PURE__ */ React.createElement("div", { style: {
		position: "relative",
		height: 40,
		fontSize: 16
	} }, d.axis_dates.map((a, i) => /* @__PURE__ */ React.createElement("span", {
		key: i,
		style: {
			position: "absolute",
			left: a.left_pct + "%",
			transform: "translateX(-50%)",
			whiteSpace: "nowrap"
		}
	}, a.label.slice(-5)))), d.lanes.flat().sort((a, b) => a.start_ts - b.start_ts).map((a, i) => /* @__PURE__ */ React.createElement("section", {
		key: i,
		style: { marginBottom: 18 }
	}, /* @__PURE__ */ React.createElement("div", { className: "row" }, /* @__PURE__ */ React.createElement(Flag, {
		text: a.statusText,
		active: a.statusClass === "active"
	}), /* @__PURE__ */ React.createElement("b", { style: {
		flex: 1,
		overflowWrap: "anywhere"
	} }, a.name), /* @__PURE__ */ React.createElement("span", { style: { fontSize: 18 } }, a.time_label)), /* @__PURE__ */ React.createElement("div", { style: {
		position: "relative",
		background: "#e5dfd3",
		borderRadius: 8,
		height: 17,
		marginTop: 12
	} }, /* @__PURE__ */ React.createElement("div", { style: {
		position: "absolute",
		left: a.left_pct + "%",
		width: a.width_pct + "%",
		background: colors[a.statusClass],
		height: 17,
		borderRadius: 8
	} }), d.now_line && /* @__PURE__ */ React.createElement("div", { style: {
		position: "absolute",
		left: d.now_line.left_pct + "%",
		height: 29,
		top: -6,
		width: 4,
		background: "#292728"
	} }))))));
}

export { RocomActivityCalendarCard as default };