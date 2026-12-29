import WikiSheet, { Tag } from "./WikiSheet.js";
import { Sprite } from "./FieldGuide.js";
import { Empty } from "./AdventureParts.js";
import React from "react";

// src/img/views/RocomShareCodeTeamCard.tsx
function RocomShareCodeTeamCard({ team: t }) {
	return /* @__PURE__ */ React.createElement(WikiSheet, {
		title: "阵容解析",
		meta: t.mode_name + " · " + t.sprite_count + " 只精灵",
		element: "电",
		footer: "/洛克阵容解析 <阵容码>"
	}, /* @__PURE__ */ React.createElement("div", { style: {
		background: "#242327",
		color: "#ffda74",
		padding: "18px 24px",
		overflowWrap: "anywhere"
	} }, "分享码 ", t.share_code), t.teams.length ? t.teams.map((p, i) => /* @__PURE__ */ React.createElement("div", {
		key: i,
		className: "line"
	}, /* @__PURE__ */ React.createElement("div", { style: {
		textAlign: "center",
		width: 168
	} }, /* @__PURE__ */ React.createElement(Sprite, {
		name: p.pet.name,
		url: p.pet.icon,
		size: 158
	}), /* @__PURE__ */ React.createElement("b", null, p.slotText, " · ", p.pet.name)), /* @__PURE__ */ React.createElement("div", { style: {
		flex: 1,
		minWidth: 0,
		overflowWrap: "anywhere"
	} }, /* @__PURE__ */ React.createElement("div", {
		className: "row",
		style: { flexWrap: "wrap" }
	}, p.typeIcons.map((e, j) => /* @__PURE__ */ React.createElement(Tag, {
		key: j,
		element: e.name
	})), p.bloodline.name), /* @__PURE__ */ React.createElement("div", { style: { margin: "9px 0" } }, "性格 · ", p.personality.name, " ", p.personality.up && " ↑ " + p.personality.up, " ", p.personality.down && " ↓ " + p.personality.down), p.ivs_detail.length > 0 && /* @__PURE__ */ React.createElement("div", { className: "note" }, "个体值 · ", p.ivs_detail.map((a) => a.name).join("、")), /* @__PURE__ */ React.createElement("div", { style: {
		display: "grid",
		gridTemplateColumns: "1fr 1fr",
		gap: 7,
		marginTop: 12
	} }, p.skills.length ? p.skills.map((s, j) => /* @__PURE__ */ React.createElement("div", {
		key: j,
		className: "row",
		style: {
			background: "#efe8da",
			padding: 7,
			borderRadius: 9
		}
	}, s.icon && /* @__PURE__ */ React.createElement("img", {
		width: "40",
		height: "40",
		src: s.icon,
		alt: ""
	}), s.name)) : "暂无技能信息")))) : /* @__PURE__ */ React.createElement(Empty, null, "阵容中暂无精灵"));
}

export { RocomShareCodeTeamCard as default };