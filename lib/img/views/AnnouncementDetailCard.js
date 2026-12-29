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
function articlePages(content) {
	const pages = [];
	let section = "";
	for (const line of content.split(/(?<=\n)/u)) {
		if (section && (section.length + line.length > 1450 || section.split("\n").length > 28)) {
			pages.push(section);
			section = "";
		}
		for (const char of line) {
			if (section.length >= 1450) {
				pages.push(section);
				section = "";
			}
			section += char;
		}
	}
	if (section || !pages.length) pages.push(section);
	return pages;
}
function newsPages(html) {
	const pages = [];
	for (const block of html.split(/(<img\b[^>]*>)/gi)) {
		if (!/^<img\b/i.test(block)) {
			const content = htmlToMarkdown(block);
			if (content) pages.push(...articlePages(content).map((text) => ({ text })));
			continue;
		}
		const url = block.match(/\ssrc=["']([^"']+)["']/i)?.[1]?.replace(/^\/\//, "https://");
		if (!url || !/^https:\/\/(?:static\.gametalk\.qq\.com|game\.gtimg\.cn|ossweb-img\.qq\.com)\/[\w./%-]+\.(?:png|jpe?g|webp)$/i.test(url)) continue;
		const width = Number(block.match(/\swidth=["'](\d+)["']/i)?.[1]);
		const height = Number(block.match(/\sheight=["'](\d+)["']/i)?.[1]);
		const ratio = width > 0 && height > 0 ? height / width : 0;
		const count = Math.max(1, Math.min(30, Math.ceil(ratio / 3)));
		for (let slice = 0; slice < count; slice++) pages.push({
			url,
			ratio,
			count,
			slice,
			text: ""
		});
	}
	return pages.length ? pages : [{ text: "" }];
}
function AnnouncementDetailCard({ data: { detail: d, tab = "最新", idx, part = 1, image } }) {
	const pages = newsPages(d.content);
	const current = pages[part - 1];
	const excerpt = current.text;
	const count = current.count ?? 1;
	const slice = current.slice ?? 0;
	const height = current.ratio ?? 0;
	const overlap = count > 1 ? .065 : 0;
	const visible = height / count + (slice > 0 ? overlap : 0) + (slice < count - 1 ? overlap : 0);
	const offset = slice / count - (slice > 0 && height ? overlap / height : 0);
	return /* @__PURE__ */ React.createElement(WikiSheet, {
		title: idx ? tab + " · 第 " + idx + " 条" : "公告详情",
		meta: formatDate(d.date) + " · " + part + "/" + pages.length,
		element: "电",
		footer: "/洛克公告 " + tab + " 返回公告列表"
	}, /* @__PURE__ */ React.createElement("div", { style: {
		padding: "28px 33px",
		overflowWrap: "anywhere"
	} }, /* @__PURE__ */ React.createElement("div", { className: "note" }, d.author || "洛克王国世界"), /* @__PURE__ */ React.createElement("div", { style: {
		fontSize: 34,
		fontWeight: 900,
		margin: "12px 0 20px"
	} }, d.title), !image && part === 1 && d.coverUrl?.startsWith("https://") && /* @__PURE__ */ React.createElement("img", {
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
	}, image ? /* @__PURE__ */ React.createElement("div", { style: {
		overflow: "hidden",
		aspectRatio: visible ? 1 / visible : void 0
	} }, /* @__PURE__ */ React.createElement("img", {
		alt: "",
		src: image,
		style: {
			display: "block",
			width: "100%",
			transform: "translateY(-" + 100 * offset + "%)"
		}
	})) : /* @__PURE__ */ React.createElement(Markdown, { options: {
		disableParsingRawHTML: true,
		overrides: { img: () => null }
	} }, excerpt || "暂无文字内容，请在官网查看原公告。")), part < pages.length && /* @__PURE__ */ React.createElement("div", { className: "note" }, "继续阅读 /洛克公告 ID", d.id, " 第", part + 1, "页")));
}

export { articlePages, AnnouncementDetailCard as default, htmlToMarkdown, newsPages };