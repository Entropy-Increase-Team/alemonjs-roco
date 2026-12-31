import { renderComponentIsHtmlToBuffer as renderComponentIsHtmlToBuffer$1 } from "jsxp";

// src/model/renderCard.ts
async function renderComponentIsHtmlToBuffer(component, props, options) {
	return await renderComponentIsHtmlToBuffer$1(component, props, options) ?? false;
}

export { renderComponentIsHtmlToBuffer };