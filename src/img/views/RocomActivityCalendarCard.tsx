import type { ActivityCalendarCardData } from '@src/model/rocomActivities';
import React from 'react';
import WikiSheet from './WikiSheet';
import { Empty } from './AdventureParts';
import { Flag } from './FieldGuide';
const colors = { active: '#73ad71', ended: '#aaa59b', upcoming: '#6d9dd3', permanent: '#ebad33' };

export default function RocomActivityCalendarCard({ data: d }: { data: ActivityCalendarCardData }) {
  return (
    <WikiSheet title={d.title} meta={'共 ' + d.activity_count + ' 项'} element='电' footer='/洛克活动 查看活动说明与奖励'>
      <h2>
        {d.subtitle}
        <span>黑色竖线代表当前时间</span>
      </h2>
      {d.empty ? (
        <Empty>暂无活动日程</Empty>
      ) : (
        <div style={{ padding: '12px 32px 25px' }}>
          <div style={{ position: 'relative', height: 40, fontSize: 16 }}>
            {d.axis_dates.map((a, i) => (
              <span key={i} style={{ position: 'absolute', left: a.left_pct + '%', transform: 'translateX(-50%)', whiteSpace: 'nowrap' }}>
                {a.label.slice(-5)}
              </span>
            ))}
          </div>
          {d.lanes
            .flat()
            .sort((a, b) => a.start_ts - b.start_ts)
            .map((a, i) => (
              <section key={i} style={{ marginBottom: 18 }}>
                <div className='row'>
                  <Flag text={a.statusText} active={a.statusClass === 'active'} />
                  <b style={{ flex: 1, overflowWrap: 'anywhere' }}>{a.name}</b>
                  <span style={{ fontSize: 18 }}>{a.time_label}</span>
                </div>
                <div style={{ position: 'relative', background: '#e5dfd3', borderRadius: 8, height: 17, marginTop: 12 }}>
                  <div
                    style={{
                      position: 'absolute',
                      left: a.left_pct + '%',
                      width: a.width_pct + '%',
                      background: colors[a.statusClass],
                      height: 17,
                      borderRadius: 8
                    }}
                  />
                  {d.now_line && (
                    <div style={{ position: 'absolute', left: d.now_line.left_pct + '%', height: 29, top: -6, width: 4, background: '#292728' }} />
                  )}
                </div>
              </section>
            ))}
        </div>
      )}
    </WikiSheet>
  );
}
