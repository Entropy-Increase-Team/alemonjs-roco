import React from 'react';
import type { seasonReport } from '@src/model/shiny';
import WikiSheet from './WikiSheet';
export default function ShinyCard({ data }: { data: ReturnType<typeof seasonReport> }) {
  return (
    <WikiSheet title='赛季异色' meta={data.title} element='光' footer='/洛克周更新　·　/洛克查蛋 精灵名'>
      <h2>
        大量出没<span>{data.note}</span>
      </h2>
      {data.timeline.map(line => (
        <div className='line' key={line}>
          {line}
        </div>
      ))}
      {[true, false].map(limited => {
        const rows = data.rows.filter(r => r.limited === limited);

        return rows.length ? (
          <React.Fragment key={String(limited)}>
            <h2>
              {limited ? '赛季限定' : '其他异色'}
              <span>{rows.length} 只</span>
            </h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2,1fr)', gap: 12, padding: '0 18px 20px' }}>
              {rows.map(r => (
                <div
                  key={r.name}
                  style={{ padding: '15px 18px', background: limited ? '#ffe29a' : '#b4dfdd', borderRadius: 13, borderLeft: '7px solid #292726' }}
                >
                  <div className='row' style={{ justifyContent: 'space-between' }}>
                    <b>{r.name}</b>
                    <span className='tag'>{r.breed}</span>
                  </div>
                  <div className='note'>{r.groups}</div>
                </div>
              ))}
            </div>
          </React.Fragment>
        ) : null;
      })}
    </WikiSheet>
  );
}
