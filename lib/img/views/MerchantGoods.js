import GuideIcon from "./GuideIcon.js";
import React from "react";

// src/img/views/MerchantGoods.tsx
function Price({ price }) {
	return price > 0 ? /* @__PURE__ */ React.createElement("span", {
		className: "row",
		style: {
			justifyContent: "center",
			gap: 6,
			fontSize: 23,
			fontWeight: 900
		}
	}, /* @__PURE__ */ React.createElement("svg", {
		width: "27",
		height: "27",
		viewBox: "0 0 32 32"
	}, /* @__PURE__ */ React.createElement("circle", {
		cx: "16",
		cy: "16",
		r: "14",
		fill: "#ffce4d",
		stroke: "#a76a1e",
		strokeWidth: "2"
	}), /* @__PURE__ */ React.createElement("path", {
		d: "M16 5L19 12L27 13L21 19L23 26L16 22L9 26L11 19L5 13L13 12Z",
		fill: "#ffeaa3",
		stroke: "#b27623"
	})), price.toLocaleString("en-US")) : /* @__PURE__ */ React.createElement("span", { className: "note" }, "价格未知");
}
function MerchantGoods({ items, compact = false }) {
	return /* @__PURE__ */ React.createElement("div", { style: {
		display: "grid",
		gridTemplateColumns: compact ? "repeat(4,minmax(0,1fr))" : "1fr",
		gap: 15,
		padding: "9px 22px 24px"
	} }, items.map((item, i) => {
		const hot = item.isHot && !item.isEnded;
		return /* @__PURE__ */ React.createElement("div", {
			key: i,
			style: {
				display: "flex",
				alignItems: "center",
				flexDirection: compact ? "column" : "row",
				textAlign: compact ? "center" : "left",
				gap: compact ? 6 : 18,
				background: item.isEnded ? "#e1ded6" : hot ? "#ffcc55" : "#f3ecd9",
				border: "2px solid #b8a989",
				borderRadius: 16,
				boxShadow: "0 3px #cfc2a7",
				padding: compact ? 12 : 17,
				position: "relative",
				overflow: "hidden"
			}
		}, /* @__PURE__ */ React.createElement("div", { style: {
			position: "absolute",
			left: 0,
			top: 0,
			width: 33,
			height: 33,
			clipPath: "polygon(0 0,100% 0,0 100%)",
			background: item.isEnded ? "#928d83" : hot ? "#ec9023" : "#8ab538"
		} }), !compact && item.num && /* @__PURE__ */ React.createElement("b", { style: {
			color: "#716142",
			marginLeft: 8
		} }, item.num), /* @__PURE__ */ React.createElement("div", { style: {
			width: compact ? 78 : 110,
			height: compact ? 78 : 110,
			display: "grid",
			placeItems: "center",
			background: "#ffffff60",
			borderRadius: "50%",
			flexShrink: 0
		} }, item.iconUrl ? /* @__PURE__ */ React.createElement("img", {
			src: item.iconUrl,
			alt: item.goodsName,
			style: {
				width: "100%",
				height: "100%",
				objectFit: "contain",
				minHeight: 0
			}
		}) : /* @__PURE__ */ React.createElement(GuideIcon, { name: item.goodsName.includes("蛋") ? "精灵查蛋" : item.goodsName.includes("礼盒") ? "近期活动" : "今日商人" })), /* @__PURE__ */ React.createElement("div", { style: {
			flex: 1,
			overflowWrap: "anywhere",
			maxWidth: "100%"
		} }, /* @__PURE__ */ React.createElement("b", { style: { fontSize: compact ? 21 : 27 } }, item.goodsName), !compact && /* @__PURE__ */ React.createElement("div", { className: "note" }, item.timeLabel), /* @__PURE__ */ React.createElement("div", { style: {
			fontSize: compact ? 16 : 19,
			color: "#754112"
		} }, item.remainingStr || (item.limit > 0 ? "限购 " + item.limit : ""))), (hot || item.isEnded) && /* @__PURE__ */ React.createElement("span", { style: {
			padding: "2px 12px",
			borderRadius: 6,
			color: "#fff",
			background: hot ? "#a84418" : "#645f58",
			fontSize: 17
		} }, hot ? "热销" : "已结束"), /* @__PURE__ */ React.createElement(Price, { price: item.price }));
	}));
}

export { MerchantGoods };