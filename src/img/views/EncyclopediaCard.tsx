import React from 'react';
import type { WikiResult } from '@src/model/encyclopedia';
import WikiSheet from './WikiSheet';
import { Sprite } from './FieldGuide';
export default function EncyclopediaCard({ data }: { data: WikiResult }) {
  return (
    <WikiSheet title={data.title} meta={data.source + ' · 第 ' + data.page + ' 页'} element='电' footer='/洛克百科 迪莫　·　/洛克百科 技能石配方'>
      <h2>
        魔法师手册<span>资料索引</span>
      </h2>
      {data.rows.map((row, i) => (
        <div key={i} className='line'>
          <b style={{ color: '#79521b', background: '#ffd361', padding: '6px 12px', borderRadius: 12 }}>{String(i + 1).padStart(2, '0')}</b>
          {row.category === '精灵' && <Sprite name={row.name} />}
          <div style={{ flex: 1, minWidth: 0, overflowWrap: 'anywhere' }}>
            <b>{row.name}</b> <span className='tag'>{row.category}</span>
            <div className='note'>{row.note}</div>
          </div>
        </div>
      ))}
    </WikiSheet>
  );
}
