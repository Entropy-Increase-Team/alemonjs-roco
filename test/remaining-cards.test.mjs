import test from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { allPets } from '../lib/data/index.js';
import { buildActivityCalendarCardData } from '../lib/model/rocomActivities.js';
import { getWeGameHelpCardData } from '../lib/model/wegame.js';
import { buildWeGameBindingListCardData } from '../lib/model/wegameAccount.js';
const pets = allPets.slice(0, 6).map(p => ({ name: p.name, imageUrl: p.avatar }));
const lineup = { name: '草系与火系协同阵容', tags: ['双属性', '防守反击'], pets, likes: 126, authorName: '星野小洛克', id: '59' };
const user = {
  userName: '小洛克',
  userId: '100000001',
  userLevel: 60,
  isOnline: true,
  isExpired: false,
  wantText: '水蓝蓝',
  provideItems: ['火花', '喵喵'],
  timeLabel: '剩余 30 分钟',
  avatarUrl: pets[0].imageUrl
};
const day = 86400000;
const now = Date.now();
const data = buildActivityCalendarCardData({
  activities: ['王国探险季', '周末精灵挑战', '魔法学院报到', '春日集市'].map((name, i) => ({
    name,
    start_ts: now + (i * 6 - 8) * day,
    end_ts: now + (i * 10 - 3) * day,
    description: '完成学院委托，收集活动印章。',
    get_props: [{ name: '魔法果实' }]
  }))
});
const announcements = ['关于王国例行维护时间调整的说明', '学院委托开放与新精灵介绍', '周末活动奖励一览'].map((title, i) => ({
  title,
  date: '2026-12-29 10:00:00',
  category: '公告',
  id: i + 1
}));
const account = {
  nickname: '星野小洛克',
  roleId: '100000001',
  tgpId: '200000001',
  index: 1,
  bindingIndex: '2',
  levelText: 'Lv.60',
  starName: '三星魔法师',
  isPrimary: true,
  badges: [
    { text: '主账号', type: 'primary' },
    { text: '有效', type: 'valid' }
  ],
  loginType: '微信',
  updatedAt: '2026-12-29 09:00'
};
const pages = {
  RocomLineupCard: {
    data: {
      mode: 'list',
      category: '闪耀大赛',
      pageNo: 1,
      totalPages: 3,
      lineups: [lineup, { ...lineup, name: '新手开荒阵容', id: '67', pets: pets.slice(1, 5) }]
    }
  },
  RocomShareCodeTeamCard: {
    team: {
      mode_name: '闪耀大赛',
      share_code: 'ROCO-SAMPLE-123456',
      sprite_count: 3,
      teams: allPets
        .slice(0, 3)
        .map((p, i) => ({
          slotText: '0' + (i + 1),
          pet: { name: p.name, icon: p.avatar },
          typeIcons: [{ name: p.element }],
          bloodline: { name: '草系血脉' },
          personality: { name: '开朗', up: '速度', down: '魔攻' },
          ivs_detail: [{ name: '速度 31' }],
          skills: p.skills.slice(0, 4)
        }))
    }
  },
  RocomExchangeCard: {
    data: {
      pageNo: 1,
      totalPages: 5,
      filterLabel: '全部交换',
      commandHint: '/洛克交换大厅 2',
      posters: [user, { ...user, userName: '学院新生', isExpired: true, isOnline: false, provideItems: [] }]
    }
  },
  AnnouncementCard: { data: { announcements, activeTab: '公告' } },
  AnnouncementDetailCard: {
    data: {
      tab: '公告',
      idx: 1,
      detail: {
        ...announcements[0],
        author: '洛克王国世界',
        content: '<p>各位小洛克：</p><p>本周维护时间调整至周四上午，维护期间暂时无法进入游戏。</p><h2>维护安排</h2><p>请提前保存游戏进度。</p>'
      }
    }
  },
  ActiveDate: { data },
  RocomActivityCalendarCard: { data },
  RocomAccountListCard: { data: { title: '洛克账号列表', subtitle: '我的游戏角色', bindings: [account], tip: '/wg切换账号 2', copyright: 'ALemonJS' } },
  WeGameBindingListCard: { data: buildWeGameBindingListCardData([{ ...account, isValid: true, loginType: 'qq', updatedAt: new Date(now).toISOString() }]) },
  WeGameHelp: { data: getWeGameHelpCardData() }
};
const views = {};
for (const [name, props] of Object.entries(pages)) {
  const { default: Component } = await import('../lib/img/views/' + name + '.js');
  views[name] = p => renderToStaticMarkup(React.createElement(Component, p));
}
test('阵容空位、技能和交换状态', () => {
  assert.match(views.RocomLineupCard(pages.RocomLineupCard), /空位 6/);
  assert.match(views.RocomShareCodeTeamCard(pages.RocomShareCodeTeamCard), /猛烈撞击/);
  assert.match(views.RocomExchangeCard(pages.RocomExchangeCard), /已过期/);
});
test('公告序号、活动状态和日历', () => {
  assert.match(views.AnnouncementCard(pages.AnnouncementCard), /洛克公告 公告 1/);
  assert.match(views.AnnouncementDetailCard(pages.AnnouncementDetailCard), /维护安排/);
  assert.match(views.ActiveDate(pages.ActiveDate), /周末精灵挑战/);
  assert.doesNotMatch(views.ActiveDate(pages.ActiveDate), /王国探险季/);
  assert.match(views.ActiveDate({}), /往期宣传图/);
  const short = buildActivityCalendarCardData({ activities: [{ name: '短期活动', start_ts: now - day * 2, end_ts: now - day }] }).lanes.flat()[0];
  assert.ok(Math.abs(short.width_pct - 100 / 60) < 0.001);
  assert.match(views.RocomActivityCalendarCard(pages.RocomActivityCalendarCard), /已结束/);
});
test('角色序号与绑定序号分开显示，帮助只展示可用操作', () => {
  const html = views.RocomAccountListCard(pages.RocomAccountListCard);
  assert.match(html, /绑定 2/);
  assert.match(html, /角色 1/);
  assert.match(views.WeGameBindingListCard(pages.WeGameBindingListCard), /绑定 1/);
  const help = views.WeGameHelp(pages.WeGameHelp);
  assert.match(help, /wgqq登录/);
  assert.doesNotMatch(help, /wg更新|wg模块下载/);
});
