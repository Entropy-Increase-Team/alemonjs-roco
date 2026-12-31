import { catalog } from "./data/index.js";
import { actions, topics } from "./model/guide.js";
import { Router } from "alemonjs";

// src/router.ts
const router = Router.create({ events: [
	"private.message.create",
	"message.create",
	"interaction.create",
	"private.interaction.create"
] });
const baseGroup = router.group({
	routeText: {
		prefixes: ["/"],
		allowBare: false,
		stripPrefix: true
	},
	keyPolicy: { maxWords: 1 }
});
const helpKeys = Object.keys(topics).map((topic) => topic + "帮助");
baseGroup.use(helpKeys.flatMap((key) => [
	"洛克" + key,
	"roco" + key,
	"洛克王国" + key
]), () => import("./response/rocomHelp.js"));
baseGroup.use(["洛克素材", ...actions.map((action) => "洛克" + action + "素材")], () => import("./response/materials.js"));
baseGroup.use(catalog.flatMap((pet) => [pet.name + "图鉴", pet.name + "技能"]), () => import("./response/petDetail.js"));
baseGroup.use([
	"洛克登录",
	"洛克登陆",
	"洛克王国帮助",
	"roco帮助",
	"rocohelp",
	"洛克帮助",
	"洛克help"
], () => import("./response/rocomHelp.js"));
baseGroup.use([
	"roco账号列表",
	"洛克账号列表",
	"洛克王国账号列表"
], () => import("./response/rocomAccounts.js"));
baseGroup.use([
	"roco档案",
	"洛克档案",
	"洛克王国档案"
], () => import("./response/rocomProfile.js"));
baseGroup.use([
	"rocouid",
	"洛克uid",
	"洛克王国uid",
	"rocoUID",
	"洛克UID",
	"洛克王国UID"
], () => import("./response/rocomSearch.js"));
baseGroup.use([
	"roco家园",
	"洛克家园",
	"洛克王国家园",
	"rocohome",
	"洛克home",
	"洛克王国home",
	"roco刷新家园",
	"洛克刷新家园",
	"洛克王国刷新家园",
	"rocorehome",
	"洛克rehome",
	"洛克王国rehome"
], () => import("./response/rocomHome.js"));
baseGroup.use([
	"roco大赛战绩",
	"洛克大赛战绩",
	"洛克王国大赛战绩",
	"roco战绩",
	"洛克战绩",
	"洛克王国战绩"
], () => import("./response/rocomRecord.js"));
baseGroup.use([
	"roco精灵列表",
	"洛克精灵列表",
	"洛克王国精灵列表"
], () => import("./response/rocomPets.js"));
baseGroup.use([
	"roco家园精灵",
	"洛克家园精灵",
	"洛克王国家园精灵",
	"roco家园详情",
	"洛克家园详情",
	"洛克王国家园详情"
], () => import("./response/rocomHomePets.js"));
baseGroup.use([
	"roco阵容解析",
	"洛克阵容解析",
	"洛克王国阵容解析",
	"roco解析阵容",
	"洛克解析阵容",
	"洛克王国解析阵容",
	"roco分享码解析",
	"洛克分享码解析",
	"洛克王国分享码解析"
], () => import("./response/rocomLineupParse.js"));
baseGroup.use([
	"roco查看阵容",
	"洛克查看阵容",
	"洛克王国查看阵容",
	"roco阵容详情",
	"洛克阵容详情",
	"洛克王国阵容详情"
], () => import("./response/rocomLineupDetail.js"));
baseGroup.use([
	"roco阵容",
	"洛克阵容",
	"洛克王国阵容"
], () => import("./response/rocomLineupList.js"));
baseGroup.use([
	"roco交换大厅",
	"洛克交换大厅",
	"洛克王国交换大厅",
	"roco大厅",
	"洛克大厅",
	"洛克王国大厅"
], () => import("./response/rocomExchange.js"));
baseGroup.use([
	"roco今日远行商人",
	"洛克今日远行商人",
	"洛克王国今日远行商人",
	"roco今日旅行商人",
	"洛克今日旅行商人",
	"洛克王国今日旅行商人"
], () => import("./response/rocomMerchantToday.js"));
baseGroup.use([
	"roco商人商品",
	"洛克商人商品",
	"洛克王国商人商品",
	"roco商人道具",
	"洛克商人道具",
	"洛克王国商人道具",
	"roco商人商品列表",
	"洛克商人商品列表",
	"洛克王国商人商品列表"
], () => import("./response/rocomMerchantCatalog.js"));
baseGroup.use([
	"roco订阅远行商人",
	"洛克订阅远行商人",
	"洛克王国订阅远行商人",
	"roco订阅旅行商人",
	"洛克订阅旅行商人",
	"洛克王国订阅旅行商人"
], () => import("./response/rocomMerchantSubscribe.js"));
baseGroup.use([
	"roco取消订阅远行商人",
	"洛克取消订阅远行商人",
	"洛克王国取消订阅远行商人",
	"roco取消订阅旅行商人",
	"洛克取消订阅旅行商人",
	"洛克王国取消订阅旅行商人"
], () => import("./response/rocomMerchantUnsubscribe.js"));
baseGroup.use([
	"roco尺寸查询",
	"洛克尺寸查询",
	"洛克王国尺寸查询",
	"roco精灵尺寸",
	"洛克精灵尺寸",
	"洛克王国精灵尺寸"
], () => import("./response/rocomSize.js"));
baseGroup.use([
	"roco远行商人",
	"洛克远行商人",
	"洛克王国远行商人",
	"roco旅行商人",
	"洛克旅行商人",
	"洛克王国旅行商人",
	"roco商人信息",
	"洛克商人信息",
	"洛克王国商人信息"
], () => import("./response/rocomMerchant.js"));
baseGroup.use([
	"roco日历",
	"洛克日历",
	"洛克王国日历",
	"roco活动日历",
	"洛克活动日历",
	"洛克王国活动日历"
], () => import("./response/rocomCalendar.js"));
baseGroup.use([
	"roco强制更新",
	"洛克强制更新",
	"洛克王国强制更新"
], () => import("./response/rocomUpdateForce.js"));
baseGroup.use([
	"roco更新",
	"洛克更新",
	"洛克王国更新"
], () => import("./response/rocomUpdate.js"));
baseGroup.use([
	"roco查蛋",
	"洛克查蛋",
	"洛克王国查蛋",
	"roco精灵查蛋",
	"洛克精灵查蛋",
	"洛克王国精灵查蛋"
], () => import("./response/rocomEggQuery.js"));
baseGroup.use([
	"roco配种",
	"洛克配种",
	"洛克王国配种"
], () => import("./response/rocomBreeding.js"));
baseGroup.use([
	"roco绑定UID",
	"洛克绑定UID",
	"洛克王国绑定UID"
], () => import("./response/rocomBindUid.js"));
baseGroup.use([
	"roco换蛋广场",
	"洛克换蛋广场",
	"洛克王国换蛋广场",
	"roco蛋广场",
	"洛克蛋广场",
	"洛克王国蛋广场"
], () => import("./response/rocomEggExchangeList.js"));
baseGroup.use([
	"roco发布换蛋帖",
	"洛克发布换蛋帖",
	"洛克王国发布换蛋帖"
], () => import("./response/rocomEggExchangePost.js"));
baseGroup.use([
	"roco我的换蛋帖",
	"洛克我的换蛋帖",
	"洛克王国我的换蛋帖"
], () => import("./response/rocomEggExchangeMine.js"));
baseGroup.use([
	"roco关闭换蛋帖",
	"洛克关闭换蛋帖",
	"洛克王国关闭换蛋帖"
], () => import("./response/rocomEggExchangeClose.js"));
baseGroup.use([
	"洛克换蛋审核",
	"洛克王国换蛋审核",
	"roco换蛋审核",
	"洛克换蛋事件",
	"洛克王国换蛋事件",
	"roco换蛋事件",
	"洛克我的换蛋订阅",
	"roco我的换蛋订阅",
	"洛克王国我的换蛋订阅",
	"洛克商人订阅详情",
	"roco商人订阅详情",
	"洛克王国商人订阅详情"
], () => import("./response/subscriptionStatus.js"));
baseGroup.use([
	"roco订阅换蛋",
	"洛克订阅换蛋",
	"洛克王国订阅换蛋"
], () => import("./response/rocomEggSubscribe.js"));
baseGroup.use([
	"roco取消换蛋订阅",
	"洛克取消换蛋订阅",
	"洛克王国取消换蛋订阅"
], () => import("./response/rocomEggUnsubscribe.js"));
baseGroup.use([
	"roco订阅家园",
	"洛克订阅家园",
	"洛克王国订阅家园"
], () => import("./response/rocomHomeSubscribe.js"));
baseGroup.use([
	"roco取消订阅家园",
	"洛克取消订阅家园",
	"洛克王国取消订阅家园"
], () => import("./response/rocomHomeUnsubscribe.js"));
baseGroup.use([
	"roco家园状态",
	"洛克家园状态",
	"洛克王国家园状态"
], () => import("./response/rocomHomeStatus.js"));
baseGroup.use([
	"roco我的家园订阅",
	"洛克我的家园订阅",
	"洛克王国我的家园订阅"
], () => import("./response/rocomHomeSubscriptionList.js"));
baseGroup.use({
	path: "roco图鉴",
	schema: {
		usage: "/洛克图鉴 <宠物名>",
		args: [{
			name: "keyword",
			rules: [{
				required: true,
				type: "rest"
			}]
		}]
	}
}, () => import("./response/petDetail.js"));
baseGroup.use({
	path: "洛克图鉴",
	schema: {
		usage: "/洛克图鉴 <宠物名>",
		args: [{
			name: "keyword",
			rules: [{
				required: true,
				type: "rest"
			}]
		}]
	}
}, () => import("./response/petDetail.js"));
baseGroup.use({
	path: "洛克王国图鉴",
	schema: {
		usage: "/洛克图鉴 <宠物名>",
		args: [{
			name: "keyword",
			rules: [{
				required: true,
				type: "rest"
			}]
		}]
	}
}, () => import("./response/petDetail.js"));
baseGroup.use({
	path: "roco查询",
	schema: {
		usage: "/洛克查询 <宠物名>",
		args: [{
			name: "keyword",
			rules: [{
				required: true,
				type: "rest"
			}]
		}]
	}
}, () => import("./response/petDetail.js"));
baseGroup.use({
	path: "洛克查询",
	schema: {
		usage: "/洛克查询 <宠物名>",
		args: [{
			name: "keyword",
			rules: [{
				required: true,
				type: "rest"
			}]
		}]
	}
}, () => import("./response/petDetail.js"));
baseGroup.use({
	path: "洛克王国查询",
	schema: {
		usage: "/洛克查询 <宠物名>",
		args: [{
			name: "keyword",
			rules: [{
				required: true,
				type: "rest"
			}]
		}]
	}
}, () => import("./response/petDetail.js"));
baseGroup.use({
	path: "rococw",
	schema: {
		usage: "/洛克cw <宠物名>",
		args: [{
			name: "keyword",
			rules: [{
				required: true,
				type: "rest"
			}]
		}]
	}
}, () => import("./response/petDetail.js"));
baseGroup.use({
	path: "洛克cw",
	schema: {
		usage: "/洛克cw <宠物名>",
		args: [{
			name: "keyword",
			rules: [{
				required: true,
				type: "rest"
			}]
		}]
	}
}, () => import("./response/petDetail.js"));
baseGroup.use({
	path: "洛克王国cw",
	schema: {
		usage: "/洛克cw <宠物名>",
		args: [{
			name: "keyword",
			rules: [{
				required: true,
				type: "rest"
			}]
		}]
	}
}, () => import("./response/petDetail.js"));
baseGroup.use([
	"roco宠物",
	"洛克宠物",
	"洛克王国宠物",
	"roco宠物列表",
	"洛克宠物列表",
	"洛克王国宠物列表",
	"roco精灵",
	"洛克精灵",
	"洛克王国精灵",
	"rococwlb",
	"洛克cwlb",
	"洛克王国cwlb"
], () => import("./response/petList.js"));
baseGroup.use({
	path: "roco技能",
	schema: {
		usage: "/洛克技能 <技能名>",
		args: [{
			name: "keyword",
			rules: [{
				required: true,
				type: "rest"
			}]
		}]
	}
}, () => import("./response/skillSearch.js"));
baseGroup.use({
	path: "洛克技能",
	schema: {
		usage: "/洛克技能 <技能名>",
		args: [{
			name: "keyword",
			rules: [{
				required: true,
				type: "rest"
			}]
		}]
	}
}, () => import("./response/skillSearch.js"));
baseGroup.use({
	path: "洛克王国技能",
	schema: {
		usage: "/洛克技能 <技能名>",
		args: [{
			name: "keyword",
			rules: [{
				required: true,
				type: "rest"
			}]
		}]
	}
}, () => import("./response/skillSearch.js"));
baseGroup.use({
	path: "rocojn",
	schema: {
		usage: "/洛克jn <技能名>",
		args: [{
			name: "keyword",
			rules: [{
				required: true,
				type: "rest"
			}]
		}]
	}
}, () => import("./response/skillSearch.js"));
baseGroup.use({
	path: "洛克jn",
	schema: {
		usage: "/洛克jn <技能名>",
		args: [{
			name: "keyword",
			rules: [{
				required: true,
				type: "rest"
			}]
		}]
	}
}, () => import("./response/skillSearch.js"));
baseGroup.use({
	path: "洛克王国jn",
	schema: {
		usage: "/洛克jn <技能名>",
		args: [{
			name: "keyword",
			rules: [{
				required: true,
				type: "rest"
			}]
		}]
	}
}, () => import("./response/skillSearch.js"));
baseGroup.use([
	"roco活动",
	"洛克活动",
	"洛克王国活动",
	"rocohdrl",
	"洛克hdrl",
	"洛克王国hdrl"
], () => import("./response/active.js"));
baseGroup.use([
	"洛克赛季异色",
	"洛克异色",
	"roco赛季异色",
	"洛克王国赛季异色"
], () => import("./response/shiny.js"));
baseGroup.use([
	"异色榜",
	"炫彩榜",
	"商店",
	"好友关系",
	"学生"
].flatMap((name) => [
	"洛克" + name,
	"roco" + name,
	"洛克王国" + name
]), () => import("./response/services.js"));
baseGroup.use([
	"商人历史",
	"账号诊断",
	"刷新账号",
	"失效账号预览",
	"运行诊断",
	"提醒列表",
	"订阅公告",
	"取消订阅公告",
	"订阅菜园",
	"取消订阅菜园",
	"订阅灵感",
	"取消订阅灵感"
].flatMap((name) => [
	"洛克" + name,
	"roco" + name,
	"洛克王国" + name
]), () => import("./response/reminders.js"));
baseGroup.use([
	"洛克精灵面板",
	"roco精灵面板",
	"洛克王国精灵面板"
], () => import("./response/panel.js"));
baseGroup.use([
	"洛克百科",
	"roco百科",
	"洛克王国百科"
], () => import("./response/encyclopedia.js"));
baseGroup.use([
	"洛克周更新",
	"洛克版本更新",
	"roco周更新",
	"洛克王国周更新",
	"roco公告",
	"洛克公告",
	"洛克王国公告"
], () => import("./response/announcement.js"));
/**
* WeGame相关功能
*/
baseGroup.use(["wg帮助", "wghelp"], () => import("./response/wegameHelp.js"));
baseGroup.use(["wg配置"], () => import("./response/wegameConfig.js"));
baseGroup.use(["wg模块下载"], () => import("./response/wegameModuleDownload.js"));
baseGroup.use(["wg模块"], () => import("./response/wegameModules.js"));
baseGroup.use(["wg更新"], () => import("./response/wegameUpdate.js"));
baseGroup.use(["wgqq登陆", "wgqq登录"], () => import("./response/wegameLoginQq.js"));
baseGroup.use(["wgwx登陆", "wgwx登录"], () => import("./response/wegameLoginWx.js"));
baseGroup.use(["wg账号列表"], () => import("./response/wegameBindingList.js"));
baseGroup.use({
	path: "wg切换账号",
	schema: {
		usage: "/wg切换账号 <序号>",
		args: [{
			name: "index",
			rules: [{ required: true }]
		}]
	}
}, () => import("./response/wegameSwitchBinding.js"));
baseGroup.use({
	path: "wg删除账号",
	schema: {
		usage: "/wg删除账号 <序号>",
		args: [{
			name: "index",
			rules: [{ required: true }]
		}, { name: "confirm" }]
	}
}, () => import("./response/wegameDeleteBinding.js"));
var router_default = router.define;

export { router_default as default };