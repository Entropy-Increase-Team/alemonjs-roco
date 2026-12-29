import React from 'react';
import WikiSheet from './WikiSheet.js';

export interface WeGameHelpCardItem {
  title: string;
  desc: string;
}

export interface WeGameHelpCardCategory {
  title: string;
  items: WeGameHelpCardItem[];
}

export interface WeGameHelpCardData {
  title: string;
  subtitle: string;
  categories: WeGameHelpCardCategory[];
  footerBrand: string;
}

import GuideIcon from './GuideIcon';
export default function WeGameHelpCard({ data: d }: { data: WeGameHelpCardData }) {
  return (
    <WikiSheet title={d.title} meta={d.subtitle} element='电' footer='私聊扫码登录 · /洛克帮助 返回手册'>
      <div className='row' style={{ background: '#ffdf8c', padding: '20px 27px' }}>
        <GuideIcon name='角色档案' />
        <div>
          <b>绑定游戏账号</b>
          <div className='note'>请在私聊中选择游戏角色所在的登录平台，扫码后确认绑定。</div>
        </div>
      </div>
      {d.categories.map(g => (
        <section key={g.title}>
          <h2>
            {g.title}
            <span>{g.items.length} 条指令</span>
          </h2>
          {g.items.map(a => (
            <div className='line' key={a.title}>
              <b style={{ minWidth: 310, background: '#ffdc78', padding: '5px 16px', borderRadius: 9 }}>{a.title}</b>
              {a.desc}
            </div>
          ))}
        </section>
      ))}
    </WikiSheet>
  );
}
