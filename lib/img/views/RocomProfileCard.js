import WikiSheet from "./WikiSheet.js";
import { Duel, Empty, IdentityBar, Stats } from "./AdventureParts.js";
import React from "react";

// src/img/views/RocomProfileCard.tsx
function RocomProfileCard({ data: d }) {
	return /* @__PURE__ */ React.createElement(WikiSheet, {
		title: "魔法师档案",
		element: "电",
		meta: "洛克王国 · 学院档案",
		footer: "/洛克精灵列表 · /洛克战绩 · /洛克家园"
	}, /* @__PURE__ */ React.createElement(IdentityBar, { user: d }, /* @__PURE__ */ React.createElement(Stats, { items: [["入学天数", d.enrollDays], ["魔法师星级", d.starName]] })), d.hasAiProfileData ? /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("div", {
		className: "hero",
		style: { backgroundColor: "#ffd677" }
	}, /* @__PURE__ */ React.createElement("div", { style: {
		width: 420,
		textAlign: "center",
		padding: 18
	} }, /* @__PURE__ */ React.createElement("b", null, d.summaryTitleParts.join(" ")), d.bestPetImage && /* @__PURE__ */ React.createElement("img", {
		style: {
			margin: "8px auto",
			width: 240,
			height: 190,
			objectFit: "contain"
		},
		src: d.bestPetImage,
		alt: d.bestPetName
	}), /* @__PURE__ */ React.createElement("div", null, d.bestPetName)), /* @__PURE__ */ React.createElement("div", {
		className: "dark",
		style: { textAlign: "center" }
	}, /* @__PURE__ */ React.createElement("div", null, "综合评分 ", /* @__PURE__ */ React.createElement("span", { className: "metric" }, d.scoreText)), /* @__PURE__ */ React.createElement("svg", {
		viewBox: "-15 -8 290 236",
		width: "390"
	}, d.radarPolygons.map((points, i) => /* @__PURE__ */ React.createElement("polygon", {
		key: i,
		points,
		fill: "none",
		stroke: "#898781"
	})), /* @__PURE__ */ React.createElement("polygon", {
		points: d.radarAreaPoints,
		fill: "#ffca57a1",
		stroke: "#ffcd60",
		strokeWidth: "2"
	}), d.radarDots.map((dot) => /* @__PURE__ */ React.createElement("circle", {
		key: dot.key,
		cx: dot.x,
		cy: dot.y,
		r: "3",
		fill: "#ffe285"
	})), d.radarAxisLabels.map((l) => /* @__PURE__ */ React.createElement("text", {
		key: l.name,
		x: l.x,
		y: l.y,
		textAnchor: l.anchor === "start" || l.anchor === "end" ? l.anchor : "middle",
		fontSize: "14",
		fill: "#fff6df"
	}, l.name)), d.radarValueBadges.map((b, i) => /* @__PURE__ */ React.createElement("g", {
		key: i,
		transform: "translate(" + b.x + "," + b.y + ")"
	}, /* @__PURE__ */ React.createElement("rect", {
		width: b.width,
		height: "24",
		rx: "12",
		fill: "#17171b"
	}), /* @__PURE__ */ React.createElement("text", {
		x: b.width / 2,
		y: "17",
		textAnchor: "middle",
		fill: "#ffd762",
		fontSize: "14"
	}, b.value)))))), /* @__PURE__ */ React.createElement("div", { className: "line" }, /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("b", null, "WeGame AI 点评"), /* @__PURE__ */ React.createElement("div", { className: "note" }, d.aiCommentText)))) : /* @__PURE__ */ React.createElement(Empty, null, "暂无 WeGame AI 档案评价"), /* @__PURE__ */ React.createElement("h2", null, "我的收藏", /* @__PURE__ */ React.createElement("span", null, "精灵图鉴 ", d.currentCollectionCount, " / ", d.totalCollectionCount)), /* @__PURE__ */ React.createElement(Stats, { items: [
		["了不起精灵", d.amazingSpriteCount],
		["异色精灵", d.shinySpriteCount],
		["炫彩精灵", d.colorfulSpriteCount],
		["时装", d.fashionCollectionCount],
		["道具", d.itemCount]
	] }), /* @__PURE__ */ React.createElement("div", {
		className: "note",
		style: {
			textAlign: "center",
			marginTop: 10
		}
	}, d.collectionHint), /* @__PURE__ */ React.createElement("h2", null, "闪耀大赛", /* @__PURE__ */ React.createElement("span", null, "最近一场比赛")), d.hasBattleData ? /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("div", {
		className: "row",
		style: { justifyContent: "center" }
	}, d.tierBadgeUrl && /* @__PURE__ */ React.createElement("img", {
		className: "symbol",
		src: d.tierBadgeUrl,
		alt: "段位"
	}), /* @__PURE__ */ React.createElement(Stats, { items: [
		["对战场次", d.totalMatch],
		["胜场", d.totalWin],
		["胜率", d.winRate]
	] })), /* @__PURE__ */ React.createElement(Duel, {
		left: {
			name: d.userName,
			avatar: d.userAvatar,
			pets: d.leftTeamPets
		},
		right: {
			name: d.opponentName,
			avatar: d.opponentAvatar,
			pets: d.rightTeamPets
		},
		won: d.matchResult === "win",
		result: d.matchResult === "win" ? "胜利" : "落败"
	})) : /* @__PURE__ */ React.createElement(Empty, null, "暂无完整对战记录"));
}

export { RocomProfileCard as default };