// src/data/rocom/config_default.ts
var config_default_default = {
	rocom: {
		page_size: 10,
		max_page: 5
	},
	lineup: { detail_search_pages: 10 },
	merchant: {
		subscription_cron: "0 */5 * * * *",
		subscription_default_items: [
			"国王球",
			"棱镜球",
			"炫彩精灵蛋"
		]
	},
	egg: { subscription_cron: "0 */30 * * * *" }
};

export { config_default_default as default };