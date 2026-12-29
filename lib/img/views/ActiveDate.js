import WikiSheet from "./WikiSheet.js";
import { Flag } from "./FieldGuide.js";
import { Empty } from "./AdventureParts.js";
import GuideIcon from "./GuideIcon.js";
import React from "react";

// src/img/views/ActiveDate.tsx
function ActiveDate({ data: d }) {
	const events = d?.activities.filter((x) => x.statusClass !== "ended") ?? [];
	return /* @__PURE__ */ React.createElement(WikiSheet, {
		title: "王国活动",
		meta: d ? "近期活动 · " + events.length + " 项" : "活动预告",
		element: "电",
		footer: "/洛克日历 查看时间轴　·　/洛克公告 活动"
	}, !d ? /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement(Empty, null, "暂时无法获取实时活动，以下为往期宣传图。"), /* @__PURE__ */ React.createElement("img", {
		style: { width: "100%" },
		alt: "往期活动宣传图",
		src: "https://game.gtimg.cn/images/rocom/act/a20250812preview/web/part4-avif/part4-img.avif"
	})) : events.length ? events.map((a, i) => /* @__PURE__ */ React.createElement("section", { key: i }, /* @__PURE__ */ React.createElement("h2", null, a.name, /* @__PURE__ */ React.createElement("span", null, a.statusText)), /* @__PURE__ */ React.createElement("div", {
		className: "line",
		style: { alignItems: "flex-start" }
	}, a.cover.startsWith("https://") ? /* @__PURE__ */ React.createElement("img", {
		src: a.cover,
		alt: "",
		style: {
			width: 210,
			maxHeight: 160,
			objectFit: "contain",
			borderRadius: 10
		}
	}) : /* @__PURE__ */ React.createElement(GuideIcon, { name: "近期活动" }), /* @__PURE__ */ React.createElement("div", { style: {
		flex: 1,
		overflowWrap: "anywhere"
	} }, /* @__PURE__ */ React.createElement(Flag, {
		text: a.is_unlimited ? "长期开放" : a.time_label,
		active: a.statusClass === "active"
	}), a.description && /* @__PURE__ */ React.createElement("div", {
		className: "note",
		style: { marginTop: 10 }
	}, a.description), a.rewards_text && /* @__PURE__ */ React.createElement("div", { style: {
		color: "#875219",
		marginTop: 8
	} }, "奖励 · ", a.rewards_text))))) : /* @__PURE__ */ React.createElement(Empty, null, "暂无进行中或即将开放的活动"));
}

export { ActiveDate as default };