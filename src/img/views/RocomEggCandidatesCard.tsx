import React from 'react';
import type { RocomEggCandidatesCardData } from '@src/model/rocomEggs';
import WikiSheet from './WikiSheet';
import { Candidates } from './FieldGuide';
export default function RocomEggCandidatesCard({ data: d }: { data: RocomEggCandidatesCardData }) {
  return (
    <WikiSheet
      title='查蛋候选'
      meta={'共 ' + d.count + ' 只'}
      element='电'
      footer={
        <>
          {d.commandHint}
          <div style={{ fontSize: 15, color: '#dad4c5' }}>{d.copyright}</div>
        </>
      }
    >
      <h2>
        「{d.keyword}」的匹配结果<span>请使用完整名称查询</span>
      </h2>
      <Candidates items={d.candidates} />
    </WikiSheet>
  );
}
