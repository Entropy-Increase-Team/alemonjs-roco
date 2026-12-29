import WikiSheet from "./WikiSheet.js";
import { MerchantGoods } from "./MerchantGoods.js";
import { Empty } from "./AdventureParts.js";
import React from "react";

// src/img/views/RocomMerchantTodayCard.tsx
function RocomMerchantTodayCard({ data: d }) {
	return /* @__PURE__ */ React.createElement(WikiSheet, {
		title: d.title,
		meta: d.dateStr + " · 共 " + d.totalProducts + " 件商品",
		element: "电",
		footer: "/洛克远行商人 查看本轮商品 · /洛克订阅帮助"
	}, /* @__PURE__ */ React.createElement("div", { style: { padding: "19px 24px 4px" } }, d.subtitle.replace(d.dateStr + " · ", "")), /* @__PURE__ */ React.createElement("div", {
		className: "row",
		style: {
			justifyContent: "space-between",
			padding: "6px 24px"
		}
	}, /* @__PURE__ */ React.createElement("b", null, d.currentRoundLabel), d.currentCountdown && /* @__PURE__ */ React.createElement("b", null, "剩余 ", d.currentCountdown)), d.rows.length ? d.rows.map((r) => /* @__PURE__ */ React.createElement("section", {
		key: r.roundId,
		style: {
			background: r.isCurrent ? "#ffefbd" : "transparent",
			paddingTop: 1
		}
	}, /* @__PURE__ */ React.createElement("h2", null, r.label, " · ", r.timeLabel, /* @__PURE__ */ React.createElement("span", null, r.isCurrent ? "当前轮次 · " : "", r.items.length, " 件")), r.items.length ? /* @__PURE__ */ React.createElement(MerchantGoods, {
		items: r.items,
		compact: true
	}) : /* @__PURE__ */ React.createElement(Empty, null, "本轮暂无商品"))) : /* @__PURE__ */ React.createElement(Empty, null, "今日暂无已公布的远行商人商品"));
}

export { RocomMerchantTodayCard as default };