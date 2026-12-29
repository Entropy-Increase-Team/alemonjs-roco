import WikiSheet from "./WikiSheet.js";
import { Duel, Empty, IdentityBar, Stats } from "./AdventureParts.js";
import React from "react";

// src/img/views/RocomRecordCard.tsx
function RocomRecordCard({ data: d }) {
	return /* @__PURE__ */ React.createElement(WikiSheet, {
		title: "大赛战绩",
		element: "电",
		meta: d.pageText,
		footer: d.footerCommandHint
	}, /* @__PURE__ */ React.createElement(IdentityBar, { user: d }, /* @__PURE__ */ React.createElement(Stats, { items: [["总场次", d.totalMatch], ["胜率", d.winRate]] })), /* @__PURE__ */ React.createElement("h2", null, "闪耀大赛", /* @__PURE__ */ React.createElement("span", null, "本页 ", d.battles.length, " 场")), d.battles.length ? d.battles.map((b, i) => /* @__PURE__ */ React.createElement(Duel, {
		key: i,
		left: {
			name: b.leftName,
			avatar: b.leftAvatar,
			pets: b.leftPets
		},
		right: {
			name: b.rightName,
			avatar: b.rightAvatar,
			pets: b.rightPets
		},
		won: b.resultKind === "win",
		result: b.resultLabel,
		stamp: b.date + "\n" + b.time
	})) : /* @__PURE__ */ React.createElement(Empty, null, "这一页暂无对战记录"));
}

export { RocomRecordCard as default };