import React from 'react';
import { allPets } from '@src/data/index';
import { icon } from './WikiSheet';
import { Empty } from './AdventureParts';
import GuideIcon from './GuideIcon';
const images = new Map(allPets.map(p => [p.name, p.avatar]));

export function Sprite({ name, url, size = 87 }: { name: string; url?: string; size?: number }) {
  const src = url || images.get(name);

  return (
    <div
      style={{
        width: size,
        height: size,
        flexShrink: 0,
        display: 'grid',
        placeItems: 'center',
        background: 'radial-gradient(circle,#fff9df 0 60%,transparent 61%)'
      }}
    >
      {src ? (
        <img src={src} alt={name} style={{ width: size, height: size, objectFit: 'contain', filter: 'drop-shadow(1px 4px 0 #49332620)' }} />
      ) : (
        <GuideIcon name='精灵查蛋' />
      )}
    </div>
  );
}
export function Flag({ text, active = false }: { text: string; active?: boolean }) {
  return (
    <span
      style={{
        display: 'inline-block',
        padding: '3px 13px',
        borderRadius: 18,
        background: active ? '#ffcd50' : '#302e32',
        color: active ? '#302515' : '#fff6de',
        fontSize: 18
      }}
    >
      {text}
    </span>
  );
}
export function Facts({ items, cols = 3 }: { items: string[][]; cols?: number }) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(' + cols + ',minmax(0,1fr))', gap: 10, padding: '15px 21px' }}>
      {items.map(([key, value]) => (
        <div key={key} style={{ background: '#eee7d7', borderRadius: 10, padding: '10px 12px', textAlign: 'center', overflowWrap: 'anywhere' }}>
          <div className='note'>{key}</div>
          <b style={{ fontSize: value?.length > 14 ? 18 : 23 }}>{value || '—'}</b>
        </div>
      ))}
    </div>
  );
}
type Candidate = { name: string; id: string; icon?: string; typeLabel: string; eggGroupsLabel: string; heightLabel: string; weightLabel: string };
export function Candidates({ items, sizeQuery = false }: { items: Candidate[]; sizeQuery?: boolean }) {
  return items.length ? (
    <div style={{ display: 'grid', gridTemplateColumns: items.length === 1 ? '1fr' : '1fr 1fr', gap: 13, padding: '8px 20px 22px' }}>
      {items.map((p, i) => (
        <div
          key={i}
          className='row'
          style={{ background: 'linear-gradient(110deg,#ffe7a3 23%,#f3ecdb 23%)', padding: '12px 10px', border: '2px solid #cec3ab', borderRadius: 12 }}
        >
          <Sprite name={p.name} url={p.icon || images.get(p.name) || icon(p.typeLabel.split('/')[0].trim())} />
          <div style={{ fontSize: 17 }}>
            <b>{p.name}</b> #{p.id} {sizeQuery ? '' : p.typeLabel}
            <div>{sizeQuery ? (p.eggGroupsLabel === '后端未提供' ? '' : p.eggGroupsLabel) : '蛋组 · ' + p.eggGroupsLabel}</div>
            <div style={{ color: '#655c51' }}>
              {p.heightLabel} ｜ {p.weightLabel}
            </div>
          </div>
        </div>
      ))}
    </div>
  ) : (
    <Empty>暂无匹配精灵</Empty>
  );
}
export function Specimen({ name, info, badge, icon, children }: { name: string; info: string; badge: string; icon?: string; children?: React.ReactNode }) {
  return (
    <div className='hero'>
      <div style={{ width: 320, display: 'grid', placeItems: 'center' }}>
        <Sprite name={name} url={images.get(name) || icon} size={207} />
      </div>
      <div className='dark' style={{ padding: '32px 38px 32px 58px' }}>
        <div className='big'>{name}</div>
        <div style={{ margin: '9px 0', color: '#ffdb79' }}>{info}</div>
        <div>{badge}</div>
        {children}
      </div>
    </div>
  );
}
