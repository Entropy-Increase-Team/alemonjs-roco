import type { RocomHomePetDetailCardData } from '@src/model/rocomHomePets';
import React from 'react';
import WikiSheet, { Tag } from './WikiSheet';
import { Sprite, Flag } from './FieldGuide';
import { Empty } from './AdventureParts';
const marks: Record<string, string> = { star_1: '✦', star_8: '✧', star_9: '✵' };

export default function RocomHomePetDetailCard({ data: d }: { data: RocomHomePetDetailCardData }) {
  return (
    <WikiSheet
      title={d.title}
      meta={'UID ' + d.uid + ' · 共 ' + d.pets.length + ' 只'}
      element='电'
      footer={'更新于 ' + d.updatedAt + ' · /洛克家园精灵 ' + d.uid}
    >
      {d.pets.length ? (
        d.pets.map((p, i) => (
          <section key={i}>
            <div className='hero'>
              <div style={{ width: 330, display: 'grid', placeItems: 'center' }}>
                <Sprite name={p.name} url={p.iconUrl || p.fallbackIconUrl} size={232} />
              </div>
              <div className='dark'>
                <div className='big'>
                  {marks[p.starIconUrl]}
                  {p.name} <span className='metric'>Lv. {p.level}</span>
                </div>
                <div className='row' style={{ margin: '10px 0', flexWrap: 'wrap' }}>
                  {p.typeTags.map(t => (
                    <Tag key={t.name} element={t.name} />
                  ))}
                  {p.genderText} {p.variantText}
                </div>
                <div>
                  {[p.natureText && '性格 ' + p.natureText, p.bloodText && '血脉 ' + p.bloodText, p.voiceText && '声音 ' + p.voiceText + ' ' + p.voiceLabel]
                    .filter(Boolean)
                    .join(' · ')}
                </div>
                <div style={{ fontSize: 17, color: '#e4dcc9', marginTop: 9 }}>
                  {p.defaultName && p.defaultName !== p.name ? p.defaultName : ''} {d.pets.length > 1 ? 'GID ' + (p.petGid || '--') : ''}
                </div>
              </div>
            </div>
            {p.status === 'error' && <Empty>该精灵数据获取失败 · {p.errorText}</Empty>}
            {p.feature && (
              <div className='line'>
                {p.featureIcon && <img src={p.featureIcon} className='symbol' alt='' />}
                <div>
                  <b>特性 · {p.feature.name}</b>
                  <div className='note'>{p.feature.desc}</div>
                </div>
              </div>
            )}
            {p.attributes.length > 0 && (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 10, padding: 20 }}>
                {p.attributes.map(a => (
                  <div key={a.label} style={{ background: '#eee7d7', padding: 14, borderRadius: 12, textAlign: 'center' }}>
                    <b>
                      {a.label} {a.value}
                    </b>
                    <div className='note'>
                      天赋 {a.talent} · 努力 {a.effort}
                    </div>
                  </div>
                ))}
              </div>
            )}
            {p.status !== 'error' &&
              [p.equipSkills, p.learnedSkills].map((skills, k) => (
                <div key={k}>
                  <h2>
                    {k ? '已学技能' : '携带技能'}
                    <span>{skills.length} 个</span>
                  </h2>
                  {skills.length ? (
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, padding: '4px 21px 21px' }}>
                      {skills.map((s, j) => (
                        <div className='row' key={j} style={{ padding: 10, borderLeft: '6px solid ' + (s.typeColor || '#efba4c'), background: '#eee7d7' }}>
                          {(s.iconUrl || s.fallbackIconUrl) && <img src={s.iconUrl || s.fallbackIconUrl} className='symbol' alt='' />}
                          <div>
                            <b>{s.name}</b> {s.families && <Flag text={s.families} />}
                            <div className='note'>
                              消耗 {s.cost} · 威力 {s.power}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <Empty>暂无技能</Empty>
                  )}
                </div>
              ))}
          </section>
        ))
      ) : (
        <Empty>{d.emptyText}</Empty>
      )}
    </WikiSheet>
  );
}
