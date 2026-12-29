import { singleFlight } from "./tasks.js";
import { sendAt } from "cron";

// src/model/monitor.ts
const jobs = /* @__PURE__ */ new Map();
var DeliveryError = class extends Error {
	pending;
	queries;
	constructor(pending, queries) {
		super("订阅异常");
		this.pending = pending;
		this.queries = queries;
	}
};
function monitor(name, cron, task) {
	const state = {
		cron,
		last: "",
		failure: "",
		pending: 0,
		active: false
	};
	jobs.set(name, state);
	return singleFlight(async () => {
		state.active = true;
		try {
			await task();
			state.last = (/* @__PURE__ */ new Date()).toISOString();
			state.failure = "";
			state.pending = 0;
		} catch (error) {
			if (error instanceof DeliveryError) {
				state.pending = error.pending;
				state.failure = [error.queries ? "读取失败 " + error.queries + " 项" : "", error.pending ? "发送未确认" : ""].filter(Boolean).join("，");
			} else state.failure = "数据请求或存储异常";
			logger.warn("[rocom] " + name + "：" + state.failure);
		} finally {
			state.active = false;
		}
	});
}
function monitorText() {
	const lines = ["运行诊断 · 本次启动以来"];
	for (const [name, state] of jobs) {
		const next = sendAt(state.cron).toFormat("yyyy-MM-dd HH:mm:ss ZZZZ");
		lines.push([
			name + (state.active ? "（运行中）" : ""),
			"最近成功 " + (state.last || "暂无"),
			"下次 " + next,
			"待补发 " + state.pending,
			state.failure
		].filter(Boolean).join("\n"));
	}
	return lines.join("\n\n");
}

export { DeliveryError, monitor, monitorText };