import { Sprite } from './FieldGuide';
import React from 'react';
import WikiSheet, { icon, Tag } from './WikiSheet.js';
import type { Pet } from '@src/model/types';

type Props = {
  data: {
    name: string;
    attribute: string;
    category: string;
    cost: string;
    power: string;
    description: string;
    commandHint: string;
    pets: Pet[];
    total?: number;

    resultHint: string;
  };
};

export default function SkillWikiCard({ data }: Props) {
  const element = data.attribute.replace(/系$/, '');

  return (
    <WikiSheet title='技能研究' meta={data.resultHint} element={element} footer={data.commandHint}>
      <div className='hero'>
        <img src={icon(element, data.name)} alt='' style={{ width: 218, height: 218, objectFit: 'contain', padding: 26 }} />
        <div className='dark'>
          <div className='row'>
            <div className='big'>{data.name}</div>
            <Tag element={element} />
            {data.category}
          </div>
          <div style={{ marginTop: 22 }}>
            技能威力 <span className='metric'>{data.power}</span> · 消耗能量 <span className='metric'>{data.cost}</span>
          </div>
        </div>
      </div>
      <h2>技能效果</h2>
      <div style={{ margin: '18px 32px', fontSize: 23 }}>{data.description}</div>
      <h2>
        拥有该技能的精灵<span>共 {data.total ?? data.pets.length} 只</span>
      </h2>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5,1fr)', padding: 17, gap: 12 }}>
        {data.pets.map(p => (
          <div className='tile' key={p.id} style={{ '--tile': 'var(--tone)' } as React.CSSProperties}>
            {p.avatar ? (
              <img className='avatar' src={p.avatar} alt={p.name} />
            ) : (
              <div style={{ display: 'grid', placeItems: 'center', height: 128 }}>
                <Sprite name={p.name} size={110} />
              </div>
            )}
            {p.name}
          </div>
        ))}
      </div>
    </WikiSheet>
  );
}
