import { elementColors } from "../../data/config.js";
import { getPetElements } from "../../data/index.js";
import WikiSheet, { Tag } from "./WikiSheet.js";
import React from "react";

// src/img/views/PetListCard.tsx
function PetListCard({ data: { pets, element } }) {
	return /* @__PURE__ */ React.createElement(WikiSheet, {
		title: "精灵图鉴",
		meta: (element === "全部" ? "全部属性" : element + "系") + " · 共 " + pets.length + " 只",
		element,
		footer: "发送 /火花图鉴 查看详情　·　/洛克宠物 水 按属性筛选"
	}, /* @__PURE__ */ React.createElement("div", { style: {
		display: "grid",
		gridTemplateColumns: "repeat(5,1fr)",
		padding: 16,
		gap: 11
	} }, pets.map((pet) => {
		const elements = getPetElements(pet);
		return /* @__PURE__ */ React.createElement("div", {
			key: pet.id,
			className: "tile",
			style: { "--tile": elementColors[elements[0]] ?? "#fcd660" }
		}, /* @__PURE__ */ React.createElement("div", { style: {
			fontSize: 16,
			color: "#695c47",
			textAlign: "left",
			paddingLeft: 10
		} }, "No. ", String(pet.id).padStart(3, "0")), /* @__PURE__ */ React.createElement("img", {
			className: "avatar",
			src: pet.avatar,
			alt: pet.name
		}), /* @__PURE__ */ React.createElement("div", { style: {
			fontSize: pet.name.length > 6 ? 18 : 22,
			fontWeight: 900,
			marginBottom: 6
		} }, pet.name), /* @__PURE__ */ React.createElement("div", {
			className: "row",
			style: {
				justifyContent: "center",
				gap: 4
			}
		}, elements.map((e) => /* @__PURE__ */ React.createElement(Tag, {
			key: e,
			element: e
		}))));
	})));
}

export { PetListCard as default };