import { wikiIcons } from "../../data/wikiIcons.js";
import { elementColors } from "../../data/config.js";
import HTML from "./HTML.js";
import React from "react";

// src/img/views/WikiSheet.tsx
function icon(element, name) {
	return wikiIcons["skills/" + element + "/" + name] || wikiIcons["icons/" + element];
}
function Tag({ element }) {
	return /* @__PURE__ */ React.createElement("span", { className: "tag" }, icon(element) && /* @__PURE__ */ React.createElement("img", {
		src: icon(element),
		alt: ""
	}), element);
}
const css = `
.wiki{font:600 21px/1.45 "PingFang SC","Microsoft YaHei",sans-serif;width:940px;color:#292726;background:conic-gradient(from 45deg,#0000 25%,#dfac3320 0 50%,#0000 0 75%,#dfac3320 0) 0 0/142px 142px,#fcd660;padding:22px 25px 0}
.wiki *{box-sizing:border-box}
.wiki header,.wiki header strong,.wiki .row,.wiki .tag,.wiki h2{display:flex;align-items:center;gap:12px}
.wiki header{justify-content:space-between;margin-bottom:22px}
.wiki header strong{margin-left:-25px;background:#1e1d20;color:#fff9ea;border-radius:0 56px 56px 0;padding:12px 35px 12px 25px;font-size:32px;-webkit-text-stroke:1px}
.wiki header small{color:#ffd051;font-size:20px;letter-spacing:1px}
.wiki .tag{display:inline-flex;gap:6px;border-radius:35px;background:#222125;color:#fff9e5;padding:3px 11px 3px 6px;font-size:19px;white-space:nowrap}
.wiki .tag img{width:26px;height:26px;object-fit:contain}
.wiki main{background:#faf6eb;border:2px solid #4c4942;border-radius:18px;overflow:hidden;box-shadow:-5px 5px #d1c6b1,-7px 7px #655b4c}
.wiki h2{font-size:25px;justify-content:space-between;margin:19px 15px 13px;padding:10px 30px;color:#fff7e5;background:#272628;clip-path:polygon(0 0,99% 0,98% 20%,100% 60%,99% 100%,0 100%,1% 60%,0 37%,1% 28%)}
.wiki h2 span{color:#ffd560;font-size:20px}
.wiki .symbol{width:66px;height:66px;object-fit:contain;flex:none}
.wiki b{font-size:25px;-webkit-text-stroke:.6px}
.wiki footer{margin:25px -25px 0;background:#272629;color:#ffdb6e;padding:20px;text-align:center;clip-path:polygon(0 5%,17% 13%,30% 4%,52% 11%,63% 2%,86% 12%,100% 7%,100% 100%,0 100%)}
.wiki .hero{display:flex;align-items:center;background:radial-gradient(circle at 23% 55%,#fff7 0 20%,#fff3 20% 23%,transparent 23%),linear-gradient(125deg,var(--tone),#ffdc80)}
.wiki .dark{flex:1;background:#28292c;color:#fff9e9;padding:22px 25px 22px 48px;clip-path:ellipse(100% 150% at 100% 50%)}
.wiki .big{font-size:39px;font-weight:900;line-height:1.25;-webkit-text-stroke:1px}
.wiki .note{color:#615b52;font-size:20px;overflow-wrap:anywhere}
.wiki .line{display:flex;align-items:center;gap:15px;margin:0 23px;padding:16px 0;border-bottom:2px dashed #d2c9b6}
.wiki .line:last-child{border-bottom:none}
.wiki .metric{color:#ffda71;font-size:30px;font-weight:900}
.wiki .tile{background:linear-gradient(160deg,#fffbf2 35%,var(--tile) 155%);text-align:center;border:2px solid #d5ccba;border-radius:14px;padding:6px 0 11px;position:relative}
.wiki .tile img.avatar{display:block;margin:auto;width:134px;height:128px;object-fit:contain;filter:drop-shadow(2px 5px 0 #44362a21)}
.wiki .tile .tag{font-size:16px;padding:2px 8px 2px 4px}
.wiki .tile .tag img{width:21px;height:21px}
`;
function WikiSheet({ title, meta, element, footer, children }) {
	return /* @__PURE__ */ React.createElement(HTML, null, /* @__PURE__ */ React.createElement("style", null, css), /* @__PURE__ */ React.createElement("div", {
		className: "wiki",
		style: { "--tone": elementColors[element] || "#ffbc38" }
	}, /* @__PURE__ */ React.createElement("header", null, /* @__PURE__ */ React.createElement("strong", null, /* @__PURE__ */ React.createElement("small", null, "洛克王国世界"), title), /* @__PURE__ */ React.createElement("div", null, meta)), /* @__PURE__ */ React.createElement("main", null, children), /* @__PURE__ */ React.createElement("footer", null, footer)));
}

export { Tag, WikiSheet as default, icon };