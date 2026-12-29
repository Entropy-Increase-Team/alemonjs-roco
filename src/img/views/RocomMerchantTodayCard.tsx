import type { RocomMerchantTodayCardData } from '@src/model/rocomMerchantRealtime';
import React from 'react';
import WikiSheet from './WikiSheet';
import { MerchantGoods } from './MerchantGoods';
import { Empty } from './AdventureParts';
export default function RocomMerchantTodayCard({ data: d }: { data: RocomMerchantTodayCardData }) {
  return (
    <WikiSheet title={d.title} meta={d.dateStr + ' · 共 ' + d.totalProducts + ' 件商品'} element='电' footer='/洛克远行商人 查看本轮商品 · /洛克订阅帮助'>
      <div style={{ padding: '19px 24px 4px' }}>{d.subtitle.replace(d.dateStr + ' · ', '')}</div>
      <div className='row' style={{ justifyContent: 'space-between', padding: '6px 24px' }}>
        <b>{d.currentRoundLabel}</b>
        {d.currentCountdown && <b>剩余 {d.currentCountdown}</b>}
      </div>
      {d.rows.length ? (
        d.rows.map(r => (
          <section key={r.roundId} style={{ background: r.isCurrent ? '#ffefbd' : 'transparent', paddingTop: 1 }}>
            <h2>
              {r.label} · {r.timeLabel}
              <span>
                {r.isCurrent ? '当前轮次 · ' : ''}
                {r.items.length} 件
              </span>
            </h2>
            {r.items.length ? <MerchantGoods items={r.items} compact /> : <Empty>本轮暂无商品</Empty>}
          </section>
        ))
      ) : (
        <Empty>今日暂无已公布的远行商人商品</Empty>
      )}
    </WikiSheet>
  );
}
