import React from 'react';
import type { serviceQuery } from '@src/model/services';
import WikiSheet from './WikiSheet';
export default function ServiceCard({ data }: { data: Awaited<ReturnType<typeof serviceQuery>> }) {
  const rank = data.title.endsWith('榜');

  return (
    <WikiSheet
      title={data.title}
      meta={'第 ' + data.page + ' 页'}
      element={data.title === '炫彩榜' ? '萌' : '电'}
      footer={rank ? '收藏排行仅统计接口已收录的玩家' : '洛克王国世界 · ' + data.title + '查询'}
    >
      <h2>{data.note}</h2>
      {data.rows.map((r, i) => (
        <div
          key={i}
          className='line'
          style={{
            margin: '10px 20px',
            padding: 16,
            borderRadius: 12,
            background: rank && /^#[123] /.test(r.name) ? '#ffe3a2' : '#f1ebdc',
            borderLeft: '7px solid #332f29'
          }}
        >
          <div style={{ flex: 1, minWidth: 0, overflowWrap: 'anywhere' }}>
            <b>{r.name}</b>
            <div className='note'>{r.note}</div>
          </div>
          <span className='tag' style={{ padding: '6px 18px', maxWidth: '45%', whiteSpace: 'normal', overflowWrap: 'anywhere' }}>
            {r.value}
          </span>
        </div>
      ))}
    </WikiSheet>
  );
}
