import React from 'react';
import type { RocomBreedingPairCardData } from '@src/model/rocomEggs';
import WikiSheet from './WikiSheet';
import { Sprite, Flag, Facts } from './FieldGuide';
export default function RocomBreedingPairCard({ data: d }: { data: RocomBreedingPairCardData }) {
  return (
    <WikiSheet
      title='配种判定'
      meta='前者为父体 · 后者为母体'
      element='萌'
      footer={
        <>
          {d.commandHint}
          <div style={{ fontSize: 15, color: '#dad4c5' }}>{d.copyright}</div>
        </>
      }
    >
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', position: 'relative' }}>
        {[d.father, d.mother].map((p, i) => (
          <div key={i} style={{ background: i ? '#ffe2ce' : '#d4ebf4', padding: 20, textAlign: 'center' }}>
            <Flag text={i ? '母体' : '父体'} />
            <div style={{ display: 'grid', placeItems: 'center' }}>
              <Sprite name={p.name} size={185} />
            </div>
            <b>{p.name}</b> · {p.typeLabel}
            <div className='note'>蛋组 · {p.eggGroupsLabel}</div>
          </div>
        ))}
        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: '43%',
            transform: 'translate(-50%,-50%)',
            background: '#ffcf5c',
            border: '5px solid white',
            borderRadius: 60,
            width: 78,
            lineHeight: '68px',
            fontSize: 40,
            textAlign: 'center'
          }}
        >
          ×
        </div>
      </div>
      <h2>
        {d.compatible ? '可以配种' : '无法配种'}
        <span>{d.sharedEggGroupLabels.length ? '共同蛋组 · ' + d.sharedEggGroupLabels.join('、') : ''}</span>
      </h2>
      {d.reasons.map((r, i) => (
        <div key={i} style={{ margin: '14px 32px' }}>
          {r}
        </div>
      ))}
      {d.compatible && (
        <Facts
          items={[
            ['孵化时长', d.hatchLabel],
            ['身高范围', d.heightLabel],
            ['体重范围', d.weightLabel]
          ]}
        />
      )}
    </WikiSheet>
  );
}
