import WikiSheet from "./WikiSheet.js";
import { MerchantGoods } from "./MerchantGoods.js";
import { Empty } from "./AdventureParts.js";
import React from "react";

// src/img/views/RocomMerchantRoundCard.tsx
function RocomMerchantRoundCard({ data: d, notice }) {
	return /* @__PURE__ */ React.createElement(WikiSheet, {
		title: d.title,
		meta: d.dateStr + " · " + d.timeRange,
		element: "电",
		footer: "/洛克今日远行商人 查看全天轮次 · /洛克订阅帮助"
	}, /* @__PURE__ */ React.createElement("h2", null, d.currentRoundLabel, /* @__PURE__ */ React.createElement("span", null, d.countdown ? "剩余 " + d.countdown : "")), notice && /* @__PURE__ */ React.createElement("div", { style: {
		padding: "14px 28px",
		fontWeight: 900,
		background: "#ffda71",
		overflowWrap: "anywhere"
	} }, notice), d.goods.length ? /* @__PURE__ */ React.createElement(MerchantGoods, { items: d.goods }) : /* @__PURE__ */ React.createElement(Empty, null, "当前轮次暂无商品"));
}

export { RocomMerchantRoundCard as default };