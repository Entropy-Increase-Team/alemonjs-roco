import React from 'react';
import WikiSheet from './WikiSheet';
import GuideIcon from './GuideIcon';
import { Sprite } from './FieldGuide';
import { allPets } from '@src/data/index';

const themes = {
  公告更新: ['电', '王国公告', '#ffda70'],
  收蛋提醒: ['萌', '精灵查蛋', '#ffbfd1'],
  菜园提醒: ['草', '我的家园', '#b8dc91'],
  灵感提醒: ['光', '精灵技能', '#b7daff']
};
const species = new Set(allPets.map(p => p.name));

export default function ReminderCard({ title, text }: { title: keyof typeof themes; text: string }) {
  const [element, icon, tint] = themes[title];
  const rows = text
    .split('\n')
    .map(s => s.trim())
    .filter(Boolean);
  const header = rows.length > 1 ? rows.shift() : '';

  return (
    <WikiSheet title={title} element={element} meta='洛克助手' footer='王国速递　✦　订阅提醒'>
      <div style={{ margin: '24px 30px', border: '2px solid #39352e', borderRadius: 24, background: '#fffaf0', overflow: 'hidden', overflowWrap: 'anywhere' }}>
        <div className='row' style={{ background: tint, padding: '18px 26px', borderBottom: '3px dashed #655a47', fontSize: 30, fontWeight: 900 }}>
          <GuideIcon name={icon} />
          {header || '最新消息'}
        </div>
        {rows.map((line, i) => {
          const names = line
            .split('、')
            .map(item => item.split(/\s/)[0])
            .filter(name => species.has(name))
            .slice(0, 4);

          return (
            <div
              className='row'
              key={i}
              style={{ margin: '0 26px', padding: '22px 0', borderTop: i ? '2px dashed #d0c8b7' : 'none', fontWeight: i ? 650 : 900, fontSize: i ? 25 : 32 }}
            >
              {names.length ? names.map((name, index) => <Sprite key={index} name={name} size={80} />) : <span style={{ color: '#b77b20' }}>✦</span>}
              <span style={{ minWidth: 0 }}>{line}</span>
            </div>
          );
        })}
      </div>
    </WikiSheet>
  );
}
