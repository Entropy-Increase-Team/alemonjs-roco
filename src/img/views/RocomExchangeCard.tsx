import React from 'react';
import WikiSheet from './WikiSheet.js';

type Poster = {
  userName: string;
  userLevel: number;
  isOnline: boolean;
  userId: string;
  wantText: string;
  provideItems: string[];
  timeLabel: string;
  isExpired: boolean;
  avatarUrl: string;
};

type Props = {
  data: {
    pageNo: number;
    totalPages: number;
    refresh: boolean;
    filterLabel: string;
    commandHint: string;
    posters: Poster[];
  };
};

import { Portrait, Empty } from './AdventureParts';
import { Flag } from './FieldGuide';
export default function RocomExchangeCard({ data: d }: Props) {
  return (
    <WikiSheet title='交换大厅' meta={'第 ' + d.pageNo + ' / ' + d.totalPages + ' 页'} element='水' footer={d.commandHint}>
      <h2>
        {d.filterLabel || '交换信息'}
        <span>
          {d.refresh ? '已刷新 · ' : ''}本页 {d.posters.length} 条
        </span>
      </h2>
      {d.posters.length ? (
        d.posters.map((p, i) => (
          <article
            key={i}
            style={{ margin: '16px 22px', border: '2px solid #c9bda6', borderRadius: 15, overflow: 'hidden', background: p.isExpired ? '#e8e4da' : '#fffaf0' }}
          >
            <div className='row' style={{ padding: '12px 18px', background: p.isExpired ? '#d9d3c7' : '#ffe5a1' }}>
              <Portrait name={p.userName} url={p.avatarUrl} size={55} />
              <div style={{ flex: 1, overflowWrap: 'anywhere' }}>
                <b>{p.userName}</b> Lv. {p.userLevel}
                <div style={{ fontSize: 17 }}>UID {p.userId}</div>
              </div>
              <span className='note'>{p.timeLabel}</span>
              <Flag active={!p.isExpired && p.isOnline} text={p.isExpired ? '已过期' : p.isOnline ? '在线' : '离线'} />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', padding: 18, overflowWrap: 'anywhere' }}>
              <div style={{ borderRight: '3px dotted #c3b89e', paddingRight: 16 }}>
                <b>可提供</b>
                <div>{p.provideItems.join('、') || '未填写'}</div>
              </div>
              <div style={{ paddingLeft: 18 }}>
                <b>想交换</b>
                <div>{p.wantText || '未填写'}</div>
              </div>
            </div>
          </article>
        ))
      ) : (
        <Empty>当前筛选条件下暂无交换信息</Empty>
      )}
    </WikiSheet>
  );
}
