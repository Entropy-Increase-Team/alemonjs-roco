import WikiSheet from "./WikiSheet.js";
import React from "react";
import Markdown from "markdown-to-jsx";

// src/img/views/AnnouncementDetailCard.tsx
function formatDate(dateStr) {
	return dateStr.replace(/(\d{4})-(\d{2})-(\d{2})\s+(\d{2}:\d{2}:\d{2})/, "$1-$2-$3 $4");
}
/** 将 API 返回的 HTML 转为 Markdown 文本 */
function htmlToMarkdown(html) {
	return html.replace(/<table[^>]*>/gi, "\n").replace(/<\/table>/gi, "\n").replace(/<thead[^>]*>/gi, "").replace(/<\/thead>/gi, "").replace(/<tbody[^>]*>/gi, "").replace(/<\/tbody>/gi, "").replace(/<tr[^>]*>/gi, "| ").replace(/<\/tr>/gi, " |\n").replace(/<th[^>]*>(.*?)<\/th>/gi, " $1 |").replace(/<td[^>]*>(.*?)<\/td>/gi, " $1 |").replace(/<h1[^>]*>(.*?)<\/h1>/gi, "# $1\n").replace(/<h2[^>]*>(.*?)<\/h2>/gi, "## $1\n").replace(/<h3[^>]*>(.*?)<\/h3>/gi, "### $1\n").replace(/<strong[^>]*>(.*?)<\/strong>/gi, "**$1**").replace(/<b[^>]*>(.*?)<\/b>/gi, "**$1**").replace(/<em[^>]*>(.*?)<\/em>/gi, "*$1*").replace(/<i[^>]*>(.*?)<\/i>/gi, "*$1*").replace(/<img[^>]*>/gi, "").replace(/<br\s*\/?>/gi, "\n").replace(/<\/p>/gi, "\n\n").replace(/<p[^>]*>/gi, "").replace(/<li[^>]*>/gi, "- ").replace(/<\/li>/gi, "\n").replace(/<\/?[ou]l[^>]*>/gi, "\n").replace(/<[^>]+>/g, "").replace(/&nbsp;/g, " ").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&").replace(/&quot;/g, "\"").replace(/&#39;/g, "'").replace(/\n{3,}/g, "\n\n").trim();
}
function AnnouncementDetailCard({ data: { detail: d, tab = "最新", idx } }) {
	const content = htmlToMarkdown(d.content);
	const excerpt = content.split("\n").slice(0, 40).join("\n").slice(0, 3800);
	return /* @__PURE__ */ React.createElement(WikiSheet, {
		title: idx ? tab + " · 第 " + idx + " 条" : "公告详情",
		meta: formatDate(d.date),
		element: "电",
		footer: "/洛克公告 " + tab + " 返回公告列表"
	}, /* @__PURE__ */ React.createElement("div", { style: {
		padding: "28px 33px",
		overflowWrap: "anywhere"
	} }, /* @__PURE__ */ React.createElement("div", { className: "note" }, d.author || "洛克王国世界"), /* @__PURE__ */ React.createElement("div", { style: {
		fontSize: 34,
		fontWeight: 900,
		margin: "12px 0 20px"
	} }, d.title), d.coverUrl?.startsWith("https://") && /* @__PURE__ */ React.createElement("img", {
		src: d.coverUrl,
		alt: "",
		style: {
			width: "100%",
			maxHeight: 520,
			objectFit: "contain",
			marginBottom: 15
		}
	}), /* @__PURE__ */ React.createElement("style", null, ".newsBody p,.newsBody li{margin:12px 0}.newsBody h2{margin:18px 0}.newsBody h1,.newsBody h3{font-size:28px;font-weight:900}.newsBody img{max-width:100%}"), /* @__PURE__ */ React.createElement("div", {
		className: "newsBody",
		style: {
			fontSize: 23,
			lineHeight: 1.75,
			fontWeight: 500,
			borderTop: "3px dashed #d4c8b1",
			paddingTop: 12
		}
	}, /* @__PURE__ */ React.createElement(Markdown, { options: {
		disableParsingRawHTML: true,
		overrides: { img: () => null }
	} }, excerpt || "暂无文字内容，请在官网查看原公告。")), excerpt.length < content.length && /* @__PURE__ */ React.createElement("div", { className: "note" }, "正文较长，完整内容请查看官网原公告。")));
}

export { AnnouncementDetailCard as default };