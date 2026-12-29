import type { AnnouncementItem } from '@src/data/announcement.js';
import React from 'react';
import WikiSheet from './WikiSheet.js';

interface Props {
  data: {
    announcements: AnnouncementItem[];
    activeTab?: string;
    page?: number;
    totalPages?: number;
  };
}

const TABS = ['最新', '公告', '资讯', '活动'] as const;

function formatDate(dateStr: string): string {
  return dateStr.replace(/(\d{4})-(\d{2})-(\d{2})\s+(\d{2}:\d{2}:\d{2})/, '$1-$2-$3 $4');
}

import { Flag } from './FieldGuide';
import { Empty } from './AdventureParts';
export default function AnnouncementCard({ data: { announcements, activeTab = '最新', page = 1, totalPages = 1 } }: Props) {
  return (
    <WikiSheet title='王国公告' meta={'第 ' + page + ' / ' + totalPages + ' 页'} element='电' footer={'/洛克公告 ' + activeTab + ' 1　查看第 1 条详情'}>
      <div className='row' style={{ background: '#262528', padding: '20px 25px', gap: 30 }}>
        {TABS.map(t => (
          <Flag key={t} text={t} active={t === activeTab} />
        ))}
      </div>
      {announcements.length ? (
        announcements.map((a, i) => (
          <div className='line' key={a.id}>
            <span style={{ background: i === 0 ? '#ffce55' : '#e6dece', fontSize: 26, fontWeight: 900, padding: '9px 15px', borderRadius: 10 }}>
              {String(i + 1).padStart(2, '0')}
            </span>
            <div style={{ flex: 1, overflowWrap: 'anywhere' }}>
              <b>{a.title}</b>
              <div className='note'>
                {a.category} · {formatDate(a.date)}
              </div>
            </div>
          </div>
        ))
      ) : (
        <Empty>此分类暂无公告</Empty>
      )}
    </WikiSheet>
  );
}
