// src/data/wegame/help_default.json
var help_default_default = {
	help_title: "WeGame 帮助",
	help_sub_title: "默认前缀：/wg",
	help_group: [
		{
			"group": "扫码登录",
			"list": [{
				"title": "/wgqq登录",
				"desc": "私聊使用 QQ 扫码登录"
			}, {
				"title": "/wgwx登录",
				"desc": "私聊使用微信扫码登录"
			}]
		},
		{
			"group": "账号管理",
			"list": [
				{
					"title": "/wg账号列表",
					"desc": "查看账号与绑定序号"
				},
				{
					"title": "/洛克账号列表",
					"desc": "查看已绑定账号下的洛克角色"
				},
				{
					"title": "/wg切换账号 1",
					"desc": "将绑定序号 1 设为默认账号"
				},
				{
					"title": "/wg删除账号 1",
					"desc": "核对绑定序号，60 秒内确认删除"
				}
			]
		},
		{
			"group": "帮助与模块",
			"list": [{
				"title": "/wg模块",
				"desc": "查看已接入的游戏模块"
			}, {
				"title": "/wg帮助",
				"desc": "查看 WeGame 帮助"
			}]
		}
	]
};

export { help_default_default as default };