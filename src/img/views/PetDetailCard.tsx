import { Sprite } from './FieldGuide';
import React from 'react';
import { getPetElements, getTotalStats } from '@src/data/index';
import { wikiIcons } from '@src/data/wikiIcons';
import type { Pet } from '@src/model/types';
import WikiSheet, { Tag, icon } from './WikiSheet.js';

function Radar({ pet }: { pet: Pet }) {
  const names = ['生命', '魔攻', '魔抗', '速度', '防御', '攻击'];
  const values = [pet.hp, pet.mat, pet.mdf, pet.spd, pet.def, pet.atk];
  const max = Math.max(160, ...values);

  function point(i: number, r: number) {
    const angle = (i * Math.PI) / 3;

    return [215 + r * Math.sin(angle), 147 - r * Math.cos(angle)];
  }
  const polygon = (r: number) => values.map((_, i) => point(i, r).join(',')).join(' ');

  return (
    <svg width='430' height='294' viewBox='0 0 430 294'>
      {[33, 66, 99].map(r => (
        <polygon key={r} points={polygon(r)} fill='none' stroke='#747270' strokeWidth='1.6' />
      ))}
      {values.map((v, i) => {
        const [x, y] = point(i, 99);
        const [tx, ty] = point(i, i % 3 === 0 ? 128 : 166);

        return (
          <g key={names[i]}>
            <path d={'M215 147L' + x + ' ' + y} stroke='#737170' />
            <text x={tx} y={ty + 7} textAnchor='middle' fontSize='20' fill='#fff7e6'>
              {names[i]} <tspan fill='#ffd467'>{v}</tspan>
            </text>
          </g>
        );
      })}
      <polygon points={values.map((v, i) => point(i, (99 * v) / max).join(',')).join(' ')} fill='#ffcc5adc' stroke='#ffe39e' strokeWidth='3' />
    </svg>
  );
}
export default function PetDetailCard({
  data: { pet, page = 1, pages = 1, total = pet.skills.length }
}: {
  data: { pet: Pet; page?: number; pages?: number; total?: number };
}) {
  const elems = getPetElements(pet);
  const trait = wikiIcons['traits/' + pet.trait?.name];

  return (
    <WikiSheet
      title='精灵档案'
      meta={'No. ' + String(pet.id).padStart(3, '0')}
      element={elems[0]}
      footer={'/洛克宠物 ' + elems[0] + '　查看同系精灵　　/洛克图鉴帮助'}
    >
      <div className='hero'>
        {pet.avatar ? (
          <img style={{ width: 375, height: 370, objectFit: 'contain', filter: 'drop-shadow(4px 12px 0 #40322030)' }} src={pet.avatar} alt={pet.name} />
        ) : (
          <div style={{ display: 'grid', placeItems: 'center' }}>
            <Sprite name='' size={230} />
            <b>立绘待收录</b>
          </div>
        )}
        <div className='dark'>
          <div className='row'>
            <div className='big'>{pet.name}</div>
            {elems.map(e => (
              <Tag key={e} element={e} />
            ))}
          </div>
          {pet.hp > 0 ? (
            <>
              <Radar pet={pet} />
              <div style={{ textAlign: 'center' }}>
                种族值总和 <span className='metric'>{getTotalStats(pet)}</span>
              </div>
            </>
          ) : (
            <div>种族值待收录</div>
          )}
        </div>
      </div>
      <div className='line'>
        {trait && <img className='symbol' src={trait} alt='' />}
        <div>
          <b>特性 · {pet.trait?.name || '待收录'}</b>
          {pet.sourceId && (
            <div className='note'>
              资料编号 {pet.sourceId} {pet.form !== 'default' ? pet.form : ''} {pet.implemented === false ? '· 数据标记未实装' : ''}{' '}
              {(pet.variants?.length ?? 0) > 1 ? ' · 同名编号 ' + pet.variants?.join('、') : ''}
            </div>
          )}
          <div className='note'>{pet.trait?.desc}</div>
        </div>
      </div>
      <h2>
        技能手册<span>{pet.skills.length ? '共 ' + total + ' 个技能 · ' + page + '/' + pages : '技能待收录'}</span>
      </h2>
      {pet.skills.map((s, i) => (
        <div key={i} className='line'>
          <img className='symbol' src={icon(s.element, s.name)} alt='' />
          <div style={{ flex: 1 }}>
            <div className='row'>
              <b>{s.name}</b>
              <Tag element={s.element} />
              <span>{s.type}</span>
              <span style={{ marginLeft: 'auto' }}>
                威力 {s.power} · 耗能 {s.cost}
              </span>
            </div>
            <div className='note'>{s.desc}</div>
          </div>
        </div>
      ))}
    </WikiSheet>
  );
}
