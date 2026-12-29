import type { RocomHomePetsCardData } from '@src/model/rocomHomePets';
import React from 'react';
import WikiSheet from './WikiSheet';
import { Sprite, Flag } from './FieldGuide';
import { Empty } from './AdventureParts';
export default function RocomHomePetsCard({ data: d }: { data: RocomHomePetsCardData }) {
  return (
    <WikiSheet title={d.title} meta={'UID ' + d.uid} element='草' footer={'更新于 ' + d.updatedAt + ' · /洛克家园 ' + d.uid}>
      <h2>
        {d.homeName}
        <span>
          共 {d.total} 只 · 可收蛋 {d.eggCount} 只
        </span>
      </h2>
      {d.pets.length ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2,minmax(0,1fr))', gap: 14, padding: 20 }}>
          {d.pets.map((p, i) => (
            <div key={i} style={{ padding: '14px 12px', background: p.eggReady ? '#ffda78' : '#efe8d8', borderRadius: 15, border: '2px solid #c7b99d' }}>
              <div className='row'>
                <Sprite name={p.name} url={p.iconUrl || p.fallbackIconUrl} size={112} />
                <div style={{ minWidth: 0, overflowWrap: 'anywhere' }}>
                  <b>{p.name}</b> Lv. {p.level}
                  <div style={{ fontSize: 18 }}>
                    {p.genderText} {p.variantText}
                  </div>
                  <div className='note'>
                    体重 {p.weightText}
                    {p.voiceText ? ' · 声音 ' + p.voiceText : ''}
                  </div>
                </div>
              </div>
              {p.eggText && (
                <div style={{ textAlign: 'center' }}>
                  <Flag text={p.eggText} />
                </div>
              )}
            </div>
          ))}
        </div>
      ) : (
        <Empty>{d.emptyText}</Empty>
      )}
    </WikiSheet>
  );
}
