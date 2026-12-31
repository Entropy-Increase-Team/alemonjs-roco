# 阿柠檬-洛克王国世界

[指令、气泡和快捷按钮速查](docs/commands.md) · [起步](#起步) · [可选图鉴素材](#可选图鉴素材) · [配置](#配置) · [插件通讯](#expose-插件通讯)

## 安装

可使用 [alemonx](https://github.com/lemonade-lab/alemonx/releases)、[alemongo](https://github.com/lemonade-lab/alemongo) 或 [alemondesk](https://github.com/lemonade-lab/alemondesk) 部署。框架说明见 [ALemonJS](https://alemonjs.com)。

在应用管理器里添加仓库 `https://github.com/xiuxianjs/alemonjs-roco.git`，选择 `release` 分支。

## 起步

| 想做什么     | 发送指令                                                 |
| ------------ | -------------------------------------------------------- |
| 浏览功能     | `/洛克帮助`                                              |
| 查看公开资料 | `/火花图鉴`、`/迪莫技能`、`/洛克宠物 属性`               |
| 登录游戏账号 | 私聊发送 `/wgqq登录` 或 `/wgwx登录`，在手机上扫码确认    |
| 核对角色     | `/wg账号列表` 查看绑定序号，`/洛克账号列表` 查看游戏角色 |
| 查看个人数据 | `/洛克档案`、`/洛克家园`、`/洛克精灵列表`                |
| 管理提醒     | `/洛克提醒列表`、`/洛克订阅帮助`                         |

- 分类入口有 `/洛克账号帮助`、`/洛克精灵帮助`、`/洛克图鉴帮助`、`/洛克查询帮助`、`/洛克订阅帮助`、`/洛克管理帮助` 和 `/洛克完整帮助`。
- 可直接发送 `/火花图鉴` 或 `/迪莫技能` 查看含技能表的精灵卡片。查技能名用 `/洛克技能 猛烈撞击`。

## 可选图鉴素材

内置头像无需安装。机器人主人可发送 `/洛克素材` 查看状态，使用 `/洛克安装素材 精灵`、`/洛克检查素材 精灵`、`/洛克更新素材 精灵`、`/洛克修复素材 精灵`、`/洛克卸载素材 精灵`。可将精灵替换为高清或全部。卸载要在 60 秒内确认。插件更新和强制更新也限主人操作，强制更新会重置已跟踪文件的本地修改。

在下方 `alemonjs-roco` 配置下设置 `material_source` 为 FileStore 相对目录（例如 `store:imports`，默认对应 `data/files/alemonjs-roco/imports/`）或 HTTPS 根地址。原有本地目录配置仍可只读使用。未预设远端源。源下的 `pets/` 用于列表与详情，`hd/` 仅优先覆盖详情。各目录提供 `manifest.json` 与按精灵 ID 命名的 PNG，每张不超过 8 MB。清单示例中的占位符需替换为实际值。

```json
{ "version": "1.0", "files": { "1.png": "文件的64位小写SHA256十六进制值" } }
```

已安装素材使用 `@alemonjs/db` 的 FileStore，默认位置为 `data/files/alemonjs-roco/materials`。旧目录 `data/alemonjs-roco/materials` 仍可读取，更新或修复后优先使用新目录。卸载后不再加载旧包，旧目录保留。校验失败会保留原包，已安装图片缺失或损坏时自动回退。检查只校验本地文件，更新和修复会读取源的最新清单。

## 运行数据

内置默认配置、帮助和图鉴随源码由 LvyJS 直接导入。运行时文件统一使用 FileStore，原生文件读取仅用于兼容旧数据和旧素材源。

运行数据通过 `@alemonjs/db` 存取。沿用原有 Redis 键和 JSON、YAML 格式，优先使用 `getIoRedis()`。Redis 缺键时查文件，读写报错后本插件在本次运行期间改用 `createFileStore('alemonjs-roco')`。设置 `ALEMONJS_RUNTIME_STORE_DRIVER=file` 可直接使用文件。Redis 写入成功时不另存文件。

文件默认保存到 `data/files/alemonjs-roco/runtime-store/`，根目录由框架 `db.filesDir` 控制。找不到对应文件时仍可读取旧目录 `.data/runtime-store/`，后续文件写入使用新目录，旧文件保持原样。两种存储不会自动合并。Redis 故障期间若有文件写入，重启恢复 Redis 前请先核对两边数据，以免旧键遮住较新的文件记录。

## 配置

```yaml
alemonjs-roco:
  wegame:
    # WeGame 后端地址，结尾不要带 /
    base_url: https://wegame.shallow.ink
    # 开发者 WeGame API Key，scope 必须是 wegame
    # 示例：xx_xxxx_xxxxxxxxxxxxxxxx
    # 用于登录、账号绑定、账号管理，以及已获批权限的游戏模块接口
    # 例如洛克模块需要这把 key 已获批 game:rocom 下的 rocom.access
    # 留空时不发送 X-API-Key，仅可使用允许匿名访问的接口
    api_key: ''
    # 第三方客户端类型，只能是 bot / app / web
    # ALemonJS 机器人请填写 bot
    # 示例：bot
    client_type: bot
    # 当前客户端实例 ID，可用于区分多机器人实例
    # 示例：ALemonJS-bot-01
    client_id: ''
    # 设备指纹，留空时会按机器信息自动生成
    # 示例：ALemonJS_rocom_xxxxxxxxx_abcdef1234567890
    device_fingerprint: ''
    # 请求超时时间，单位毫秒
    # 示例：15000
    request_timeout_ms: 15000
    # 登录状态轮询间隔，单位毫秒
    # 示例：2000
    login_poll_interval_ms: 2000
    # 等待扫码登录完成的超时时间，单位毫秒
    # 示例：180000
    login_timeout_ms: 180000
```

## 免责声明

- 勿用于以盈利为目的的场景

- 代码开放，无需征得特殊同意，可任意使用。能备注来源最好，但不强求

- 图片与其他素材均来自于网络，仅供交流学习使用，如有侵权请联系，会立即删除

## Expose 插件通讯

使用 ALemonJS 2.1.119 或更高兼容版本。插件注册 `roco` 协议，契约版本为 `2.0.0`，提供 75 个接口（56 个 read、19 个 write），与当前路由的 56 个处理器建立映射。文本查询返回 `{ status: "success", text }`，资料和列表返回 `{ status: "success", data }`，data 字段由各接口的输出 Schema 校验，不再将 JSON 塞入 text。批量操作可能返回 `status: "partial"` 或 `"rejected"`，请同时检查框架的 `result.ok` 和业务结果。具体参数通过 `client.schema()` 获取。

其他插件在真实消息处理器中调用：

```ts
import { Expose } from 'alemonjs';

const client = Expose.create();
const provider = client.list('roco')[0];
if (provider) {
  const result = await client.call('roco', provider.name, 'get_profile', {});
  if (result.ok) {
    // get_profile 返回 { status: "success", text: string }
    console.log(result.data);
  }
}
```

`get_record` 接受可选的 `page`（1–100）；`find_pet`、`find_skill` 接受必填的 `keyword`（1–100 字符）。无参数接口传 `{}`。账号身份取自框架当前消息，不接受调用参数指定用户。接口复用现有业务查询，不返回账号凭证，不主动发送消息。

可在现有 `alemonjs-roco` 配置节点下添加：

```yaml
expose:
  enabled: true
  allowed_callers:
    - your-caller-plugin
```

省略 `allowed_callers` 时允许框架识别的调用插件，空数组拒绝所有调用；`enabled: false` 禁用接口。调用须具有有效的消息事件和平台、机器人、用户身份。超时或取消不会撤销已发出的后端查询，调用方应检查 `result.ok` 与错误状态。

聊天指令的二次确认只适用于聊天流程。调用方执行删除账号、取消订阅等写操作前应自行核实目标。

### 接口范围

| 功能             | Expose 接口                                                                                                                                        |
| ---------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| 帮助、图鉴、技能 | `get_help`、`list_pet_wiki`、`find_pet`、`find_skill`                                                                                              |
| 角色及家园       | `get_accounts`、`get_profile`、`search_player`、`get_home`、`get_pets`、`get_home_pets`、`get_home_pet_detail`、`get_record`、`bind_uid`           |
| 阵容、查蛋、配种 | `get_lineups`、`get_lineup_detail`、`parse_lineup`、`query_egg`、`query_breeding`、`query_size`                                                    |
| 商人、活动、公告 | `get_merchant`、`get_merchant_today`、`get_merchant_catalog`、`get_calendar`、`get_activity_image`、`get_announcements`、`get_announcement_detail` |
| 交换大厅与换蛋帖 | `get_exchange_hall`、`get_egg_exchanges`、`get_my_egg_exchanges`、`post_egg_exchange`、`close_egg_exchange`                                        |
| 换蛋与商人订阅   | `get_egg_subscriptions`、`subscribe_egg_exchange`、`unsubscribe_egg_exchange`、`subscribe_merchant`、`unsubscribe_merchant`                        |
| 家园订阅         | `get_home_status`、`get_home_subscriptions`、`subscribe_home`、`unsubscribe_home`                                                                  |
| WeGame 账号      | `get_wegame_help`、`get_bindings`、`start_login`、`get_login_session`、`wait_login`、`cancel_login`、`switch_binding`、`delete_binding`            |
| 百科、面板、赛季 | `search_encyclopedia`、`get_pet_panel`、`get_shiny_season`、`get_weekly_update`                                                                    |
| 排行、商店和社交 | `get_shining_ranking`、`get_glass_ranking`、`get_ingame_shop`、`get_friendship`、`get_student_perks`                                               |
| 商人与换蛋记录   | `get_merchant_history`、`get_merchant_subscription`、`get_egg_events`、`get_egg_review`                                                            |
| 账号与诊断       | `get_credential_status`、`refresh_credential`、`preview_inactive_accounts`、`get_runtime_status`                                                   |
| 会话提醒         | `list_reminders`、`subscribe_reminder`、`unsubscribe_reminder`                                                                                     |
| 模块管理         | `get_material_status`、`get_modules`、`get_config`、`update_plugin`、`force_update_plugin`、`download_module`、`update_wegame`                     |

`start_login({ platform: 'qq' | 'wechat' })` 的 `result.data.data` 包含 `sessionId`、`state`、`qrImage`、`expiresAt`、`message`。同用户同平台重复创建恢复已有会话，并发请求不会重复创建二维码。展示二维码后，以同一消息用户身份调用 `wait_login({ sessionId })`；重复等待共享原轮询。

调用超时后通过 `get_login_session({})` 恢复创建中的会话、二维码或最终结果。state 包括 `none`、`starting`、`ready`、`waiting`、`completed`、`failed`、`cancelled`、`expired`。调用成功只说明读取状态成功，只有 completed 表示登录成功。最终结果保留 5 分钟；进程重启后内存会话不保留，需查询绑定状态或重新创建。

`cancel_login({ sessionId })` 校验所有者并中止二维码请求或轮询，不撤销已经提交的登录凭证。调用方的普通超时保留后台登录以便恢复；令牌始终留在插件内部。

### 2.0.0 调用迁移

- `get_bindings` 返回 `{ status, data: { bindings } }`，账号包含稳定的 id、名称、角色及状态，不包含凭证。
- `switch_binding`、`delete_binding` 改传 `{ bindingId }`，旧 `{ index }` 会被拒绝。删除不存在的 ID 返回 `outcome: "absent"`，不会改删其他账号；删除完成但本地同步失败返回 `status: "partial"`、`synced: false`。
- 原先读取 `JSON.parse(result.data.text)` 的接口改为读取 `result.data.data`。`find_pet` 返回 found 和 pets，`find_skill` 返回 total 和 matches；具体字段以 Schema 为准。
- `subscribe_merchant` 改传 `{ items: ['1', '国王球'], mentionAll: false }`，不再拼接 args。全部无效时返回 `INVALID_INPUT`；部分成功返回 partial 和 unknownIndexes。
- `unsubscribe_egg_exchange` 返回 status、removed、failed，全部失败不会标记为 success。

写接口不会自动重试；调用超时后应先查询实际状态，避免重复发帖、删除或切换错误账号。家园与商人订阅范围取自当前会话。`get_config`、`update_plugin`、`force_update_plugin` 仅允许框架配置的机器人管理员调用，配置输出隐藏密钥、设备指纹和客户端实例 ID；强制更新还要求 `confirm: true`，会覆盖本地修改。

`download_module` 和 `update_wegame` 与现有聊天指令保持一致，只返回功能停用说明，不执行安装或更新。`get_activity_image` 返回现有活动指令使用的静态图片地址。

### 验证

```sh
yarn tsc --noEmit
yarn build
node --test test/expose*.test.mjs
```

也可执行 `yarn test:expose` 自动构建后运行全部 Expose 测试。

`test/expose-coverage.json` 记录路由与接口的对应关系。业务测试使用隔离的本地 HTTP 后端和临时存储，运行真实业务函数，覆盖稳定账号 ID、删除重试、登录恢复及取消、业务拒绝和部分成功、群聊和私聊订阅隔离。路由映射数量不代表业务验收数量；离线测试不代表生产 WeGame、真实扫码或平台推送已联调。

## 按功能查阅

### 图鉴、公告和订阅查询

- `/洛克图鉴 圣光迪莫`、`/洛克图鉴 3048 第2页` 支持按名称或资料编号查询。原有本地编号保留，同名记录优先采用已实装的默认形态，按编号可查其他记录。关联技能来自内置资料，不代表玩家已装备。缺少立绘时使用占位图。
- `/洛克宠物 火 2` 查看属性列表下一页，`/洛克技能 猛烈撞击 第2页` 查看其他关联精灵。图鉴每页展示 8 个技能，公开宠物目录每页 20 只，个人精灵列表按配置分页。
- `/洛克公告 活动 第2页` 查看分类，`/洛克公告 活动 1` 按最近列表序号查看。序号在当前会话按用户、分类保留 15 分钟，进程重启后失效。按钮使用公告 ID，长文可用 `/洛克公告 ID123 第2页` 续读。
- `/洛克商人订阅详情` 只查看当前机器人在本群的设置。`/洛克我的换蛋订阅` 查询本人条件，`/洛克换蛋审核 123` 查询本人帖子，`/洛克换蛋事件 123 456` 按订阅编号和可选游标主动拉取。后两项依赖 WeGame 社区接口，操作前检查本人列表，不自动推送。

### 百科和版本公告

- `/洛克百科` 打开目录，`/洛克百科 迪莫` 综合搜索。精灵、特性、技能、家园物品使用本地索引。综合搜索会查询各在线分类的首批命中，分类按钮可继续翻页。
- `/洛克百科 物品 国王球`、`/洛克百科 技能石`、`/洛克百科 技能石配方`、`/洛克百科 精灵获取 阿米亚特` 依赖已配置的 WeGame Wiki 接口。公共资料在进程内缓存 5 分钟，最多 96 条，失败不缓存。未连接时仍可查本地分类。
- `/洛克周更新` 从官网公告分类最近 40 条中寻找版本更新公告，显示原始发布日期。图文按顺序分页，`/洛克周更新 第3页` 跳页，`/洛克周更新 原文` 返回官网链接。图片只读取受支持的腾讯静态资源域名，加载失败时回退到原文链接。
- 对应只读接口为 `search_encyclopedia` 和 `get_weekly_update`，不需要游戏账号。

### 赛季异色

`/洛克赛季异色` 合并赛季名单、WeGame 活动日历和 rocom.vip 异色目录。第三方目录仅查询公开的蛋组和孵化资料，不传递用户信息，成功后在内存中缓存一小时。同一进程合并并发请求。刷新失败后等待一分钟再试，距上次成功不足 24 小时会标明“目录缓存”。缓存失效后使用本地蛋组，孵化状态显示待核实。Expose 入口为 `get_shiny_season`。

内置 S5 名单来自参考项目的 2026-11-08 存档，排期仅为已收录部分。2026-12-31 起仅可用 `/洛克赛季异色 S5` 查看该存档。可在 `alemon.config.yaml` 的 `alemonjs-roco.shiny_season` 中维护新赛季，字段包括 `season`、`updated`、`start`、`end`、`limited`、`other` 和 `rampage`。日期为北京时间 YYYY-MM-DD，起止日期均含当天。前两个名单为精灵名数组，排期为含 name、start、end 的对象数组。无有效名单时仍展示日历中已核实的大量出没排期。

也可以把 `shiny_season` 设为多个赛季对象组成的数组。按北京时间选择有效期内已发布的名单，重叠时优先用更新日期较新的版本。空名单、未来更新和无效日期会被跳过。名单需维护，在线异色目录只提供蛋组与孵化资料。[S6 官方展示](https://www.taptap.cn/moment/885939002702562275) 已确认开季日期和家族数量，未核实的具体名称不列入查询。

### 图鉴、查蛋与本人面板

- `/洛克图鉴 龙 第2页` 和 `/洛克查蛋 龙 第2页` 每页列出 10 个候选。用本地精灵数据源编号可直接定位形态，例如 `/洛克查蛋 3014`。单个数字命中精灵编号时优先查精灵，两个尺寸参数仍通过 WeGame 查询。Expose 的 `find_pet` 在 keyword 后追加页码，`query_egg` 在 args 后追加页码。
- `/洛克精灵面板 迪莫` 从本人有效 WeGame 绑定读取角色资料和背包，同名个体可用 `/洛克精灵面板 GID123` 选择。可附加 UID、页码或“刷新”。每次先核验角色，背包按用户、绑定和角色在进程内缓存 5 分钟，最多 48 份。未授权、角色不符或刷新失败时返回提示。群内结果对群成员可见，涉及个人资料建议使用私聊。

### 专项查询

| 指令                                      | 数据和权限                                                                                           | 更新与异常                                                                                                                        |
| ----------------------------------------- | ---------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| `/洛克异色榜 UID123`、`/洛克炫彩榜 第2页` | WeGame 收录样本，UID 可选                                                                            | 即时查询前 50 位，每页 10 位。指定角色不符时拒绝展示                                                                              |
| `/洛克商店 3009`                          | WeGame 游戏内商店，默认编号 3009                                                                     | 即时查询，编号不符或服务不可用时提示失败                                                                                          |
| `/洛克商人历史 全部`                      | 本地近 30 个北京时间自然日的实际记录，默认筛选重点商品                                               | 每页 20 条，可用 `/洛克商人历史 昨天 全部` 或 `/洛克商人历史 2026-12-29 国王球 第2页`。仅归档已采集的价格，实时查询只使用当天数据 |
| `/洛克好友关系 123,456`                   | 本人有效 WeGame 绑定，最多 10 个编号                                                                 | 即时返回指定对象状态码，不推断好友类型                                                                                            |
| `/洛克学生 101 0`                         | 本人有效绑定，查询学生认证和福利，默认大区 101，类型 0 自动、1 QQ、2 微信                            | 即时读取两项接口，缺少认证字段时显示未返回                                                                                        |
| `/洛克账号诊断`、`/洛克刷新账号`          | 本人本地绑定摘要，刷新时同步 WeGame 绑定                                                             | 刷新不续期，凭据失效需重新登录                                                                                                    |
| `/洛克失效账号预览`、`/洛克运行诊断`      | 仅机器人主人可查看本地失效统计、进程内轮询状态、WeGame 配置是否存在及最近一次 HTTP 401 或 403 的时间 | 只读，无清理操作。重启后运行状态重新累计                                                                                          |

### 会话提醒

用 `/洛克订阅公告`、`/洛克订阅菜园 123`、`/洛克订阅灵感 123` 分别开启。数字为家园 UID。用 `/洛克提醒列表` 查看当前会话，取消时将“订阅”改为“取消订阅”，仅订阅人和机器人主人可取消。生蛋提醒沿用原有家园订阅。

每 5 分钟检查官网公告和 WeGame 家园状态。公告首次订阅只记基线，后续按公告编号补拉。提醒按平台、机器人和会话保存到运行时存储，家园再按 UID 和事件区分。数据不完整时保留进度，平台确认接收后才推进相应会话。发送成功后若进程在写入进度前退出，下次检查可能重复发送。

### 聊天气泡与快捷按钮

查询卡片只附需要复制的 UID、GID、分享码或官网链接。生图失败时使用完整文字回退。空结果和诊断直接发文本。提醒列表每页最多 10 项，换组切换管理按钮并保留页码。详见[逐条指令表](docs/commands.md)。

### QQ 主动推送与联调

- QQ 机器人按会话保存平台和投递地址。历史商人、家园蛋订阅缺少平台信息时，使用 QQ 配置中的 `app_id` 或 `bots` 条目识别。无法识别的旧记录保留原地址，在原会话重新订阅可补齐地址。
- 平台明确确认图片和按钮组合未投递时，先移除按钮保留原图。图片明确未投递且有备用文本时可回退文字。超时或回执不明确时不立即补发。主动提醒仅在平台确认接收后推进订阅进度，回执不能证明用户已阅读。
- `/洛克运行诊断` 只读取配置存在性和本进程状态，不会主动请求授权接口。未出现拒绝记录不能证明已授权。真实联调需配置有洛克模块权限的 WeGame 密钥和 QQ 机器人，重启后通过本人账号执行只读查询。请勿在聊天中粘贴密钥。
- 本地验证可运行 `yarn build && node --test test/*.test.mjs`。QQ 用例加载已安装的适配器，由本地模拟接口接收投递，未向真实会话发送消息。
