import { exactSpecies } from "../data/species.js";
import { isHttpOk, requestJson } from "./http.js";
import { readRocomConfig } from "./wegameResource.js";
import { eggGroupLabel } from "./rocomEggs.js";
import { extractActivities, fetchActivitiesInfo } from "./rocomActivities.js";

// src/model/shiny.ts
const archive = {
	season: "S5 · 圣龙宝藏",
	updated: "2026-11-08",
	start: "2026-11-08",
	end: "2026-12-30",
	limited: "蛋包蛋 乐乐鲨 蟹蟹椰 豆粒鹅 滴溜豚 西瓜虫 小剪影 鲸羽 可爱猿 深蓝鲸 吸泥鸥 花怨鳗 小翼龙 伊雷龙 锤头鹳 缇塔".split(" "),
	other: ["地银链", "沉金兽"],
	rampage: [{
		name: "深蓝鲸",
		start: "2026-11-06",
		end: "2026-11-08"
	}, {
		name: "缇塔",
		start: "2026-11-13",
		end: "2026-11-15"
	}]
};
const day = (time) => new Date(time + 288e5).toISOString().slice(0, 10);
function validDate(value) {
	return /^\d{4}-\d{2}-\d{2}$/.test(value) && Number.isFinite(Date.parse(value)) && new Date(value).toISOString().startsWith(value);
}
function validPeriod(period) {
	return Boolean(period && typeof period.name === "string" && period.name.trim() && validDate(period.start) && validDate(period.end) && period.start <= period.end);
}
function seasonConfig(input) {
	if (!input || typeof input !== "object") return;
	const s = input;
	if (typeof s.season !== "string" || !s.season.trim() || !validDate(s.updated) || !validPeriod({
		name: s.season,
		start: s.start,
		end: s.end
	})) return;
	if (!Array.isArray(s.limited) || !Array.isArray(s.other) || ![...s.limited, ...s.other].every((n) => typeof n === "string" && n.trim())) return;
	return {
		...s,
		rampage: Array.isArray(s.rampage) ? s.rampage.filter(validPeriod) : []
	};
}
async function requestNest() {
	const { status, data } = await requestJson({
		url: "https://rocom.vip/api/shiny-nest-catalog",
		timeout: 5500,
		maxRedirects: 0,
		maxContentLength: 3e6
	});
	if (!isHttpOk(status) || !data) throw new Error("异色目录不可用");
	return data;
}
function createNestReader(fetchCatalog = requestNest, now = Date.now) {
	let cached;
	let retryAt = 0;
	let pending;
	return async () => {
		if ((!cached || now() - cached.at >= 36e5) && now() >= retryAt) {
			pending ??= Promise.resolve().then(fetchCatalog).then((data) => {
				if (!Array.isArray(data?.items) || !data.items.length || !Array.isArray(data.groups) || !data.groups.length || !data.groups.every((g) => typeof g === "string") || !data.items.every((row) => row && typeof row.name === "string" && row.name.trim())) throw new Error("异色目录不完整");
				cached = {
					at: now(),
					data
				};
			}).catch(() => {
				retryAt = now() + 6e4;
			}).finally(() => {
				pending = void 0;
			});
			await pending;
		}
		if (!cached || now() - cached.at >= 864e5) return {};
		return {
			nest: cached.data,
			stale: now() - cached.at >= 36e5
		};
	};
}
const nestData = createNestReader();
function seasonReport(options) {
	const today = day(options.now);
	const current = (Array.isArray(options.config) ? options.config : [options.config]).map(seasonConfig).filter((s) => !!s && s.updated <= today && s.start <= today && today <= s.end && s.limited.length + s.other.length > 0).sort((a, b) => b.updated.localeCompare(a.updated))[0] ?? (archive.start <= today && today <= archive.end ? archive : void 0);
	const season = options.history ? archive : current;
	const index = /* @__PURE__ */ new Map();
	for (const row of options.nest?.items ?? []) {
		const name = row?.baseName || row?.name;
		if (name && (!index.has(name) || !row.form)) index.set(name, row);
	}
	const rows = (season ? [.../* @__PURE__ */ new Set([...season.limited, ...season.other])] : []).map((name) => {
		const item = index.get(name);
		const pet = exactSpecies(name);
		const groups = Array.isArray(item?.groupIds) ? item.groupIds.map((i) => options.nest?.groups[i]).filter(Boolean).join(" / ") : "";
		return {
			name,
			limited: season?.limited.includes(name),
			groups: groups || (pet ? eggGroupLabel(pet) : "蛋组待核实"),
			breed: item?.breedable === true ? "可孵化" : item?.breedable === false ? "不可孵化" : "孵化待核实"
		};
	});
	const events = [...season?.rampage ?? [], ...options.history ? [] : options.events].filter(validPeriod).sort((a, b) => a.start.localeCompare(b.start));
	const show = (event) => event.name + " " + event.start + " 至 " + event.end;
	const timeline = options.history ? events.map(show) : ["当前", "即将"].map((label, i) => {
		const hits = events.filter((r) => i ? r.start > today : r.start <= today && today <= r.end);
		return label + " · " + ([...new Set(hits.filter((r) => !i || r.start === hits[0].start).map(show))].join("、") || "暂无已核实排期");
	});
	if (!season && today >= "2026-12-31") timeline.push("官方资料 · S6「共绘祈愿」于 2026-12-31 开启，含 16 个奇遇异色家族。名单待核实。");
	const title = season ? (options.history ? "历史资料 · " : "") + season.season : "当季名单待更新";
	const note = (season ? "名单更新 " + season.updated : "查询日期 " + today) + " · " + (options.nest ? (options.stale ? "目录缓存 · " : "异色目录 ") + (options.nest.metadata?.source_version ?? "版本未知") : "本地蛋组");
	return {
		title,
		note,
		rows,
		timeline,
		text: [
			title,
			note,
			...timeline,
			...!season && today >= "2026-12-31" ? ["https://www.taptap.cn/moment/885939002702562275"] : [],
			...rows.map((r) => [
				r.limited ? "限定" : "其他",
				r.name,
				r.groups,
				r.breed
			].join(" · "))
		].join("\n")
	};
}
const archiveId = archive.season.split(" ")[0];
async function shinyReport(user, history = false) {
	const [config, catalog, activities] = await Promise.all([
		readRocomConfig(),
		nestData(),
		history ? void 0 : fetchActivitiesInfo(false, user).catch(() => void 0)
	]);
	const events = activities ? extractActivities(activities).filter((a) => a.name.includes("大量出没") && a.start_ts > 0 && a.end_ts > 0).map((a) => ({
		name: a.name,
		start: day(a.start_ts),
		end: day(a.end_ts)
	})) : [];
	return seasonReport({
		config: config.shiny_season,
		now: Date.now(),
		...catalog,
		events,
		history
	});
}

export { archiveId, createNestReader, seasonReport, shinyReport };