import WikiSheet, { Tag } from "./WikiSheet.js";
import { Empty, IdentityBar } from "./AdventureParts.js";
import { elementColors } from "../../data/config.js";
import React from "react";

// src/img/views/RocomPetPackageCard.tsx
const tabs = [
	"全部",
	"了不起",
	"异色",
	"炫彩"
];
function RocomPetPackageCard({ data: d }) {
	return /* @__PURE__ */ React.createElement(WikiSheet, {
		title: "精灵背包",
		element: "草",
		meta: d.accountLabel + " · 共 " + d.totalCount + " 只",
		footer: "第 " + d.currentPage + " / " + d.totalPages + " 页 · 每页 " + d.pageSize + " 只 /洛克精灵列表 异色 1"
	}, /* @__PURE__ */ React.createElement(IdentityBar, { user: d }, /* @__PURE__ */ React.createElement("div", { className: "row" }, tabs.map((t) => /* @__PURE__ */ React.createElement("span", {
		key: t,
		style: {
			padding: "6px 14px",
			borderRadius: 25,
			background: t === d.currentTab ? "#ffd460" : "#232226",
			color: t === d.currentTab ? "#24232a" : "#fff7dc"
		}
	}, t)))), d.pets.length ? /* @__PURE__ */ React.createElement("div", { style: {
		display: "grid",
		gridTemplateColumns: "repeat(5,minmax(0,1fr))",
		gap: 12,
		padding: 17
	} }, d.pets.map((p, i) => {
		const types = p.types.split(/[、/\s]+/u).filter(Boolean).slice(0, 2);
		const rare = p.rarity && p.rarity !== "常规";
		return /* @__PURE__ */ React.createElement("div", {
			key: i,
			className: "tile",
			style: {
				"--tile": elementColors[types[0]] ?? "#ffc535",
				borderColor: rare ? "#d29a32" : "#d5ccba"
			}
		}, /* @__PURE__ */ React.createElement("div", { style: {
			display: "flex",
			justifyContent: "space-between",
			fontSize: 16,
			alignItems: "center",
			paddingRight: 7
		} }, /* @__PURE__ */ React.createElement("span", { style: {
			background: rare ? "#ffd25c" : "#dfdacc",
			padding: "2px 8px"
		} }, p.rarity), "Lv. ", p.level), p.imageUrl ? /* @__PURE__ */ React.createElement("img", {
			className: "avatar",
			src: p.imageUrl,
			alt: p.name
		}) : /* @__PURE__ */ React.createElement("div", { style: {
			lineHeight: "128px",
			fontSize: 48,
			color: "#ab9a78"
		} }, "?"), /* @__PURE__ */ React.createElement("div", { style: {
			fontWeight: 900,
			overflowWrap: "anywhere",
			marginBottom: 6
		} }, p.name), /* @__PURE__ */ React.createElement("div", {
			className: "row",
			style: {
				justifyContent: "center",
				gap: 5,
				flexWrap: "wrap"
			}
		}, types.map((t) => /* @__PURE__ */ React.createElement(Tag, {
			key: t,
			element: t
		}))));
	})) : /* @__PURE__ */ React.createElement(Empty, null, "这一页暂无精灵，请切换分类或页码。"));
}

export { RocomPetPackageCard as default };