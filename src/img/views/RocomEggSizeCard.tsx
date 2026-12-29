import React from 'react';
import type { RocomEggSizeCardData } from '@src/model/rocomExtraQuery';
import WikiSheet from './WikiSheet';
import { Candidates } from './FieldGuide';
import { Empty } from './AdventureParts';
export default function RocomEggSizeCard({ data: d }: { data: RocomEggSizeCardData }) {
  return (
    <WikiSheet
      title='尺寸反查'
      meta={d.queryLabel}
      element='水'
      footer={
        <>
          {d.commandHint}
          <div style={{ fontSize: 15, color: '#dad4c5' }}>{d.copyright}</div>
        </>
      }
    >
      {!d.hasResults ? (
        <Empty>没有找到匹配当前尺寸的精灵</Empty>
      ) : (
        [d.perfectMatches, d.rangeMatches].map((items, i) =>
          items.length ? (
            <section key={i}>
              <h2>
                {i ? '范围匹配' : '完美匹配'}
                <span>共 {items.length} 只</span>
              </h2>
              <Candidates sizeQuery items={items} />
            </section>
          ) : null
        )
      )}
    </WikiSheet>
  );
}
