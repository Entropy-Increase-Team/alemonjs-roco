import type { RocomMerchantRoundCardData } from '@src/model/rocomMerchantRealtime';
import React from 'react';
import WikiSheet from './WikiSheet';
import { MerchantGoods } from './MerchantGoods';
import { Empty } from './AdventureParts';
export default function RocomMerchantRoundCard({ data: d }: { data: RocomMerchantRoundCardData }) {
  return (
    <WikiSheet title={d.title} meta={d.dateStr + ' · ' + d.timeRange} element='电' footer='/洛克今日远行商人 查看全天轮次 · /洛克订阅帮助'>
      <h2>
        {d.currentRoundLabel}
        <span>{d.countdown ? '剩余 ' + d.countdown : ''}</span>
      </h2>
      {d.goods.length ? <MerchantGoods items={d.goods} /> : <Empty>当前轮次暂无商品</Empty>}
    </WikiSheet>
  );
}
