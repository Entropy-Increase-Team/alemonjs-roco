import React from 'react';
import type { RocomEggCardData } from '@src/model/rocomEggs';
import WikiSheet from './WikiSheet';
import { Facts, Specimen } from './FieldGuide';
import { Empty } from './AdventureParts';
export default function RocomEggCard({ data: d }: { data: RocomEggCardData }) {
  const e = d.eggDetails;

  return (
    <WikiSheet
      title='精灵查蛋'
      meta={'图鉴编号 ' + d.petId}
      element='草'
      footer={
        <>
          {d.commandHint}
          <div style={{ fontSize: 15, color: '#dad4c5' }}>{d.copyright}</div>
        </>
      }
    >
      <Specimen name={d.petName} icon={d.petIcon} info={d.typeLabel + ' · 种族值 ' + d.totalStats} badge={'蛋组 · ' + d.eggGroupsLabel}>
        {d.maleRate !== null && d.femaleRate !== null && (
          <div style={{ marginTop: 12 }}>
            <div style={{ height: 9, background: '#f696b7', borderRadius: 8, overflow: 'hidden' }}>
              <div style={{ height: 9, width: d.maleRate + '%', background: '#75c4fa' }} />
            </div>
            雄性 {d.maleRate}% 雌性 {d.femaleRate}%
          </div>
        )}
      </Specimen>
      <Facts
        items={[
          ['孵化时长', d.hatchLabel],
          ['身高范围', d.heightLabel],
          ['体重范围', d.weightLabel]
        ]}
      />
      {e && (
        <>
          <h2>
            精灵蛋档案
            <span>
              {e.preciousEggLabel} · {e.variantCount} 种变体
            </span>
          </h2>
          <Facts
            cols={2}
            items={[
              ['基础异色概率', e.baseProbText],
              ['额外异色概率', e.addProbText],
              ['接触增加异色', e.contactAddText],
              ['可配种精灵', d.totalCompatible]
            ]}
          />
        </>
      )}
      {d.isUndiscovered ? (
        <Empty>未发现蛋组，无法常规配种</Empty>
      ) : d.sections.length ? (
        d.sections.map(s => (
          <section key={s.id}>
            <h2>
              {s.label}蛋组<span>共 {s.count} 只</span>
            </h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 10, padding: '4px 22px 18px' }}>
              {s.members.map((m, i) => (
                <div key={i} style={{ padding: '8px 12px', borderLeft: '5px solid #85b875', background: '#eee9db' }}>
                  <b style={{ fontSize: 21 }}>{m.name}</b>
                  <div style={{ fontSize: 16 }}>{m.meta}</div>
                </div>
              ))}
            </div>
            {s.hasMore && <Empty>还有 {s.remainCount} 只未展示</Empty>}
          </section>
        ))
      ) : (
        <Empty>暂无可配种精灵</Empty>
      )}
    </WikiSheet>
  );
}
