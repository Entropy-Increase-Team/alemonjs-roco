import React from 'react';
import WikiSheet from './WikiSheet';
import { Flag } from './FieldGuide';
import { Empty } from './AdventureParts';
import GuideIcon from './GuideIcon';
import type { ActivityCalendarCardData } from '@src/model/rocomActivities';

export default function ActiveDate({ data: d }: { data?: ActivityCalendarCardData }) {
  const events = d?.activities.filter(x => x.statusClass !== 'ended') ?? [];

  return (
    <WikiSheet title='王国活动' meta={d ? '近期活动 · ' + events.length + ' 项' : '活动预告'} element='电' footer='/洛克日历 查看时间轴　·　/洛克公告 活动'>
      {!d ? (
        <>
          <Empty>暂时无法获取实时活动，以下为往期宣传图。</Empty>
          <img style={{ width: '100%' }} alt='往期活动宣传图' src='https://game.gtimg.cn/images/rocom/act/a20250812preview/web/part4-avif/part4-img.avif' />
        </>
      ) : events.length ? (
        events.map((a, i) => (
          <section key={i}>
            <h2>
              {a.name}
              <span>{a.statusText}</span>
            </h2>
            <div className='line' style={{ alignItems: 'flex-start' }}>
              {a.cover.startsWith('https://') ? (
                <img src={a.cover} alt='' style={{ width: 210, maxHeight: 160, objectFit: 'contain', borderRadius: 10 }} />
              ) : (
                <GuideIcon name='近期活动' />
              )}
              <div style={{ flex: 1, overflowWrap: 'anywhere' }}>
                <Flag text={a.is_unlimited ? '长期开放' : a.time_label} active={a.statusClass === 'active'} />
                {a.description && (
                  <div className='note' style={{ marginTop: 10 }}>
                    {a.description}
                  </div>
                )}
                {a.rewards_text && <div style={{ color: '#875219', marginTop: 8 }}>奖励 · {a.rewards_text}</div>}
              </div>
            </div>
          </section>
        ))
      ) : (
        <Empty>暂无进行中或即将开放的活动</Empty>
      )}
    </WikiSheet>
  );
}
