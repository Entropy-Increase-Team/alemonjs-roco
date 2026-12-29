import WikiSheet from "./WikiSheet.js";
import { Flag } from "./FieldGuide.js";
import { Empty } from "./AdventureParts.js";
import GuideIcon from "./GuideIcon.js";
import React from "react";

// src/img/views/AccountSheet.tsx
function AccountSheet({ data: d }) {
	return /* @__PURE__ */ React.createElement(WikiSheet, {
		title: d.title,
		meta: "账号中心",
		element: "电",
		footer: /* @__PURE__ */ React.createElement(React.Fragment, null, d.tip, /* @__PURE__ */ React.createElement("div", { style: { fontSize: 15 } }, d.copyright))
	}, /* @__PURE__ */ React.createElement("div", {
		className: "row",
		style: {
			background: "#28272b",
			color: "#fff8e7",
			padding: "19px 26px"
		}
	}, /* @__PURE__ */ React.createElement(GuideIcon, { name: "角色档案" }), d.subtitle), d.bindings.length ? d.bindings.map((a, i) => {
		const role = "bindingIndex" in a;
		return /* @__PURE__ */ React.createElement("article", {
			key: i,
			style: {
				margin: 20,
				border: "2px solid #cec1a7",
				borderRadius: 16,
				overflow: "hidden"
			}
		}, /* @__PURE__ */ React.createElement("div", {
			className: "row",
			style: {
				background: a.isPrimary ? "#ffda70" : "#ede4d3",
				padding: "14px 18px",
				flexWrap: "wrap"
			}
		}, /* @__PURE__ */ React.createElement(Flag, { text: role ? "绑定 " + a.bindingIndex : "绑定 " + a.index + " / " + a.total }), /* @__PURE__ */ React.createElement("b", { style: {
			overflowWrap: "anywhere",
			flex: 1
		} }, a.nickname || "未命名账号"), a.badges.map((b, j) => /* @__PURE__ */ React.createElement(Flag, {
			key: j,
			text: b.text
		})), a.loginType), /* @__PURE__ */ React.createElement("div", { style: {
			padding: "13px 20px",
			overflowWrap: "anywhere"
		} }, /* @__PURE__ */ React.createElement("div", {
			className: "row",
			style: { flexWrap: "wrap" }
		}, role && /* @__PURE__ */ React.createElement("b", null, "角色 ", a.index), !a.badges.length && a.statusText, role && /* @__PURE__ */ React.createElement("span", null, a.levelText, " ", a.starName), /* @__PURE__ */ React.createElement("span", {
			className: "note",
			style: { marginLeft: "auto" }
		}, a.updatedAt)), /* @__PURE__ */ React.createElement("div", { style: {
			display: "grid",
			gridTemplateColumns: "1fr 1fr",
			marginTop: 10,
			gap: 15
		} }, a.roleId && /* @__PURE__ */ React.createElement("span", null, "角色 ID ", a.roleId), /* @__PURE__ */ React.createElement("span", null, "WeGame ID ", a.tgpId))));
	}) : /* @__PURE__ */ React.createElement(Empty, null, d.emptyText || "暂无绑定账号"));
}

export { AccountSheet as default };