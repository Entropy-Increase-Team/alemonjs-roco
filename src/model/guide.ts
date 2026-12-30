import { getRocomHelpCardData } from './rocom';

export const topics = {
  账号: '微信、QQ 登录与角色绑定',
  精灵: '精灵列表、配种与换蛋广场',
  图鉴: '属性筛选、精灵资料与技能',
  查询: '档案、家园、阵容与远行商人',
  订阅: '家园、商人和换蛋提醒',
  管理: '插件更新与图鉴素材',
  完整: '查看全部指令'
};
export const actions = ['安装', '检查', '更新', '修复', '卸载'];
const item = (title: string, desc: string) => ({ title, desc, example: title });
const menu = Object.entries(topics).map(([topic, desc]) => item('/洛克' + topic + '帮助', desc));

const shortcuts: Record<string, string[][]> = {
  账号: [
    ['QQ登录', '/wgqq登录 '],
    ['微信登录', '/wgwx登录 '],
    ['角色列表', '/洛克账号列表'],
    ['绑定列表', '/wg账号列表'],
    ['绑定UID', '/洛克绑定UID ']
  ],
  精灵: [
    ['精灵列表', '/洛克精灵列表'],
    ['精灵面板', '/洛克精灵面板'],
    ['查蛋', '/洛克查蛋 '],
    ['配种', '/洛克配种 '],
    ['换蛋广场', '/洛克换蛋广场']
  ],
  图鉴: [
    ['查图鉴', '/洛克图鉴 '],
    ['查技能', '/洛克技能 '],
    ['属性筛选', '/洛克宠物 属性'],
    ['百科', '/洛克百科']
  ],
  查询: ['档案', '家园', '战绩', '阵容', '远行商人'].map(x => [x, '/洛克' + x]),
  订阅: ['提醒列表', '我的家园订阅', '商人订阅详情', '我的换蛋订阅'].map(x => [x, '/洛克' + x]),
  管理: ['素材', '运行诊断', '账号诊断', '检查素材'].map(x => [x, '/洛克' + x]),
  完整: menu.slice(0, -1).map(x => [x.title.slice(3, 5), x.title])
};
const daily = [
  item('/洛克档案', '角色档案'),
  item('/洛克家园', '我的家园'),
  item('/洛克日历', '活动日历'),
  item('/洛克战绩', '大赛战绩'),
  item('/洛克精灵列表', '精灵列表'),
  item('/洛克今日远行商人', '今日商人')
];
const homeGroups = [
  { title: '魔法师日常', items: daily },
  {
    title: '精灵研究',
    items: [
      item('/火花图鉴', '精灵图鉴'),
      item('/迪莫技能', '精灵技能'),
      item('/洛克宠物 火', '属性筛选'),
      item('/洛克查蛋 喵喵', '精灵查蛋'),
      item('/洛克配种 火花 喵喵', '配种查询'),
      item('/洛克尺寸查询 0.45 35.6', '尺寸查询')
    ]
  },
  {
    title: '王国生活',
    items: [
      item('/洛克换蛋广场', '换蛋广场'),
      item('/洛克交换大厅', '交换大厅'),
      item('/洛克阵容 闪耀大赛 1', '大赛阵容'),
      item('/洛克公告 资讯', '王国公告'),
      item('/洛克活动', '近期活动'),
      item('/洛克订阅帮助', '订阅管理')
    ]
  },
  { title: '全部分类', items: menu }
];

function classify(title: string) {
  if (/周更新|版本更新|家园精灵/.test(title)) return '查询';
  if (/订阅|提醒列表/.test(title)) return '订阅';
  if (/运行诊断|失效账号预览|更新|^\/wg(配置|模块|帮助)/.test(title)) return '管理';
  if (/^\/wg|账号|uid/i.test(title.split(' ')[0])) return '账号';
  if (/百科|图鉴|技能|洛克宠物/.test(title)) return '图鉴';
  if (/蛋|配种|精灵面板|精灵列表|尺寸|交换大厅/.test(title)) return '精灵';

  return '查询';
}
export async function guide(topic: string) {
  const data = await getRocomHelpCardData();
  const groups = new Map<string, ReturnType<typeof item>[]>();
  const add = (key: string, entry: ReturnType<typeof item>) => {
    const list = groups.get(key) ?? [];

    list.push(entry);
    groups.set(key, list);
  };

  for (const group of data.categories) {
    for (const entry of group.items) {
      if (['+帮助', '#roco帮助', '#wg模块下载 rocom', '#wg更新'].includes(entry.title)) continue;
      const cmd = entry.title
        .replace(/^\+/, '/洛克')
        .replace(/^#roco/, '/洛克')
        .replace(/^#wg/, '/wg');

      add(classify(cmd), item(cmd, entry.desc));
    }
  }
  add('账号', item('/洛克登录', '查看登录方式，扫码请在私聊中进行'));
  add('图鉴', item('/火花图鉴', '也可以直接用精灵名查询'));
  add('图鉴', item('/迪莫技能', '查看精灵图鉴中的技能表'));
  add('管理', item('/洛克素材', '查看可选素材状态'));
  for (const action of actions)
    add('管理', item('/洛克' + action + '素材 精灵', action === '卸载' ? '指定范围，60 秒内确认卸载' : action + '精灵包，可改为高清'));
  const categories = topic
    ? Object.keys(topics)
        .filter(key => groups.has(key) && (topic === '完整' || topic === key))
        .map(key => ({ title: key, items: groups.get(key)! }))
    : homeGroups;

  data.title = '洛克王国世界' + topic + '帮助';
  data.subtitle =
    topic === '完整'
      ? '/洛克帮助 返回首页  ·  参数请替换为自己的数据'
      : topic
        ? '/洛克帮助 返回首页  ·  /洛克完整帮助 查看全部'
        : '首次使用请私聊发送 /洛克账号帮助';
  data.footerBrand = '支持 /、#、＃ 前缀，原有 + 快捷指令仍可使用';
  data.categories = categories;
  const text = [data.title, data.subtitle, ...categories.map(g => [g.title, ...g.items.map(i => i.title + '  ' + i.desc)].join('\n')), data.footerBrand].join(
    '\n\n'
  );

  return {
    data,
    text,
    buttons: topic
      ? [...(shortcuts[topic] ?? []), ['首页', '/洛克帮助'], ...(topic === '完整' ? [] : [['完整', '/洛克完整帮助']])]
      : [...daily.map(i => [i.desc === '精灵列表' ? '精灵列表' : i.desc.slice(-2), i.title]), ...menu.map(i => [i.title.slice(3, 5), i.title])]
  };
}
