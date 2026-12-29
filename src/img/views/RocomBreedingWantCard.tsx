import React from 'react';
import type { RocomBreedingWantCardData } from '@src/model/rocomEggs';
import WikiSheet from './WikiSheet';
import { Candidates, Specimen } from './FieldGuide';
import { Empty } from './AdventureParts';
const rate = (s: string) => (s === '--' ? '未知' : s + '%');

export default function RocomBreedingWantCard({ data: d }: { data: RocomBreedingWantCardData }) {
  return (
    <WikiSheet
      title='目标配种'
      meta={'母体 · #' + d.target.id}
      element='萌'
      footer={
        <>
          {d.commandHint}
          <div style={{ fontSize: 15, color: '#dad4c5' }}>{d.copyright}</div>
        </>
      }
    >
      <Specimen
        name={d.target.name}
        info={d.target.typeLabel + ' · ' + d.eggGroupsLabel}
        badge={'雄性 ' + rate(d.maleRateLabel) + ' · 雌性 ' + rate(d.femaleRateLabel)}
      />
      {d.isUndiscovered ? (
        <Empty>未发现蛋组，无法常规配种</Empty>
      ) : (
        <>
          <h2>
            候选父体
            <span>
              展示 {d.fathers.length} / {d.totalFathers} 只
            </span>
          </h2>
          <Candidates items={d.fathers} />
        </>
      )}
    </WikiSheet>
  );
}
