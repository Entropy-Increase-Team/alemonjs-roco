import React from "react";

// src/img/views/GuideIcon.tsx
const star = "M24 10L28 19L38 20L30 27L32 37L24 32L16 37L18 27L10 20L20 19Z";
const glyphs = {
	角色档案: [
		"#73b7f6",
		"M7 6H41V42H7Z",
		"M24 12a6 6 0 1 0 .01 0M13 34Q24 17 35 34Z"
	],
	我的家园: [
		"#8ed792",
		"M7 22L24 5L41 22V41H7Z",
		"M3 24L24 4L45 24L41 28L24 12L7 28ZM19 41V28H29V41"
	],
	活动日历: [
		"#ff8a69",
		"M5 10H43V42H5Z",
		"M5 19H43M15 5V14M33 5V14M16 30L22 35L32 25"
	],
	大赛战绩: [
		"#ffcb52",
		"M12 6H36Q36 29 24 31Q12 29 12 6Z",
		"M12 10H4Q4 23 16 23M36 10H44Q44 23 32 23M24 32V39M14 41H34"
	],
	精灵列表: [
		"#90ceff",
		"M6 19Q6 10 17 10H31Q42 10 42 19V42H6ZM17 10Q17 1 24 3Q31 1 31 10",
		star
	],
	今日商人: [
		"#ffd15c",
		"M8 17H40V41H8Z",
		"M4 21L9 7H39L44 21Q39 29 34 21Q29 29 24 21Q19 29 14 21Q9 29 4 21ZM18 41V30H30V41"
	],
	精灵图鉴: [
		"#80d4bd",
		"M8 6H40V42H8Z",
		"M14 6V42M27 14L31 21L37 24L31 27L27 34L23 27L17 24L23 21Z"
	],
	精灵技能: [
		"#ffcb42",
		"M28 2L6 28H20L16 46L42 17H27Z",
		""
	],
	属性筛选: [
		"#ff8959",
		"M23 3Q41 17 39 30A15 15 0 0 1 9 30L12 17L17 23Q25 15 23 3Z",
		"M24 25Q36 39 24 43Q12 39 24 25Z"
	],
	精灵查蛋: [
		"#85ddc4",
		"M24 4C10 4 -3 43 24 43C51 43 38 4 24 4Z",
		star
	],
	配种查询: [
		"#ff98b0",
		"M24 42L6 24C-3 10 15 0 24 14C33 0 51 10 42 24Z",
		"M11 18Q11 13 16 13"
	],
	尺寸查询: [
		"#ffcf60",
		"M3 31L31 3L45 17L17 45Z",
		"M11 24L17 30M18 17L22 21M25 10L31 16"
	],
	换蛋广场: [
		"#bba4ff",
		"M17 10C6 10 -3 41 17 41C37 41 28 10 17 10Z",
		"M30 39C54 39 43 5 32 5Q26 5 24 11M13 26L17 22L21 26L17 30Z"
	],
	交换大厅: [
		"#77c6ea",
		"M4 12H31V5L45 17L31 27V21H4Z",
		"M44 28H17V22L3 33L17 44V37H44Z"
	],
	大赛阵容: [
		"#aba2fc",
		"M7 6H41V25Q40 37 24 44Q8 37 7 25Z",
		star
	],
	王国公告: [
		"#ffbd65",
		"M5 17H17L41 6V38L17 28H5Z",
		"M11 29L15 42H23L19 30M31 12V32"
	],
	近期活动: [
		"#ff8d77",
		"M6 20H42V42H6Z",
		"M4 14H44V22H4ZM24 15V42M24 14C-4 12 17 -9 24 14C31 -9 52 12 24 14Z"
	],
	订阅管理: [
		"#ffcc52",
		"M6 36Q11 31 11 21A13 13 0 0 1 37 21Q37 31 42 36Z",
		"M24 3V7M19 40Q24 48 29 40M16 21Q16 16 20 15"
	]
};
function GuideIcon({ name }) {
	const [color, body, detail] = glyphs[name] ?? [
		"#ffcf60",
		star,
		""
	];
	return /* @__PURE__ */ React.createElement("svg", {
		viewBox: "0 0 48 48",
		width: "52",
		height: "52",
		stroke: "#39312a",
		strokeWidth: "3",
		strokeLinejoin: "round",
		strokeLinecap: "round",
		style: {
			filter: "drop-shadow(1px 3px 0 #50381835)",
			transform: "rotate(-7deg)"
		}
	}, /* @__PURE__ */ React.createElement("path", {
		d: body,
		fill: color
	}), /* @__PURE__ */ React.createElement("path", {
		d: detail,
		fill: "#fff8e3"
	}));
}

export { GuideIcon as default };