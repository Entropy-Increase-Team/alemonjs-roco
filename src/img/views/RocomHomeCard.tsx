import type { RocomHomeCardData } from '@src/model/rocomExtraQuery';
import React from 'react';
import WikiSheet from './WikiSheet';
import { Facts, Sprite, Flag } from './FieldGuide';
import { Empty } from './AdventureParts';
import GuideIcon from './GuideIcon';
export default function RocomHomeCard({ data: d }: { data: RocomHomeCardData }) {
  return (
    <WikiSheet title={d.title} meta={'UID ' + d.uid} element='草' footer={'更新于 ' + d.updatedAt + ' · /洛克家园精灵 ' + d.uid}>
      <div className='row' style={{ padding: '20px 25px', background: 'linear-gradient(105deg,#c7e595,#ffdf85)' }}>
        <GuideIcon name='我的家园' />
        <div className='big'>{d.homeName}</div>
      </div>
      <Facts cols={4} items={d.summaryCards.map(s => [s.label, s.value])} />
      <h2>
        魔法菜园<span>{d.gardenCount} 块田地</span>
      </h2>
      {d.gardenPlots.length ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2,1fr)', gap: 12, padding: '8px 21px' }}>
          {d.gardenPlots.map((p, i) => {
            const ready = p.stateType === 'ready';

            return (
              <div key={i} style={{ background: ready ? '#e2efc7' : '#eee6d6', padding: 16, borderRadius: 12 }}>
                <div className='row'>
                  <Flag text={'田 ' + p.landIndex} />
                  <b>{p.plantName}</b>
                  <span style={{ marginLeft: 'auto', color: ready ? '#375927' : '#80501a' }}>{p.statusText}</span>
                </div>
                <div style={{ margin: '10px 0', background: '#d0c5ad', borderRadius: 8, overflow: 'hidden' }}>
                  <div style={{ height: 10, width: Math.min(100, Math.max(0, p.progress)) + '%', background: ready ? '#71a344' : '#df9b35' }} />
                </div>
                <div style={{ fontSize: 18 }}>{[p.leftTimeText, p.harvestText, p.stealText].filter(Boolean).join(' · ')}</div>
              </div>
            );
          })}
        </div>
      ) : (
        <Empty>当前没有菜园作物信息</Empty>
      )}
      {[d.guardPets, d.indoorPets].map((pets, i) => (
        <section key={i}>
          <h2>
            {i ? '室内精灵' : '守卫精灵'}
            <span>{i ? d.indoorCount : d.guardCount} 只</span>
          </h2>
          {pets.length ? (
            pets.map((p, j) => (
              <div className='line' key={j}>
                <Sprite name={p.name} url={p.iconUrl} />
                <div style={{ flex: 1 }}>
                  <b>{p.name}</b> Lv. {p.level}
                  <div className='note'>{[p.badge, p.note].filter(Boolean).join(' · ')}</div>
                </div>
                <Flag text={p.statusText} active={p.statusClass === 'ready'} />
              </div>
            ))
          ) : (
            <Empty>{i ? '当前没有室内精灵信息' : d.guardEmptyText}</Empty>
          )}
        </section>
      ))}
    </WikiSheet>
  );
}
