import WikiSheet from "./WikiSheet.js";
import { Flag } from "./FieldGuide.js";
import { Empty } from "./AdventureParts.js";
import React from "react";

// src/img/views/AnnouncementCard.tsx
const TABS = [
	"最新",
	"公告",
	"资讯",
	"活动"
];
function formatDate(dateStr) {
	return dateStr.replace(/(\d{4})-(\d{2})-(\d{2})\s+(\d{2}:\d{2}:\d{2})/, "$1-$2-$3 $4");
}
function AnnouncementCard({ data: { announcements, activeTab = "最新", page = 1, totalPages = 1 } }) {
	return /* @__PURE__ */ React.createElement(WikiSheet, {
		title: "王国公告",
		meta: "第 " + page + " / " + totalPages + " 页",
		element: "电",
		footer: "/洛克公告 " + activeTab + " 1　查看第 1 条详情"
	}, /* @__PURE__ */ React.createElement("div", {
		className: "row",
		style: {
			background: "#262528",
			padding: "20px 25px",
			gap: 30
		}
	}, TABS.map((t) => /* @__PURE__ */ React.createElement(Flag, {
		key: t,
		text: t,
		active: t === activeTab
	}))), announcements.length ? announcements.map((a, i) => /* @__PURE__ */ React.createElement("div", {
		className: "line",
		key: a.id
	}, /* @__PURE__ */ React.createElement("span", { style: {
		background: i === 0 ? "#ffce55" : "#e6dece",
		fontSize: 26,
		fontWeight: 900,
		padding: "9px 15px",
		borderRadius: 10
	} }, String(i + 1).padStart(2, "0")), /* @__PURE__ */ React.createElement("div", { style: {
		flex: 1,
		overflowWrap: "anywhere"
	} }, /* @__PURE__ */ React.createElement("b", null, a.title), /* @__PURE__ */ React.createElement("div", { className: "note" }, a.category, " · ", formatDate(a.date))))) : /* @__PURE__ */ React.createElement(Empty, null, "此分类暂无公告"));
}

export { AnnouncementCard as default };