import React from 'react';
import WikiSheet from './WikiSheet.js';

type PetCard = {
  name: string;
  level: string;
  types: string;
  rarity: string;
  imageUrl: string;
};

type Props = {
  data: {
    currentTab: string;
    userName: string;
    userLevel: string;
    userUid: string;
    totalCount: number;
    currentPage: number;
    totalPages: number;
    accountLabel: string;
    pets: PetCard[];
    pageSize: number;
  };
};

const tabs = ['全部', '了不起', '异色', '炫彩'];

import { IdentityBar, Empty } from './AdventureParts';
import { Tag } from './WikiSheet.js';
import { elementColors } from '@src/data/config';
export default function RocomPetPackageCard({ data: d }: Props) {
  return (
    <WikiSheet
      title='精灵背包'
      element='草'
      meta={d.accountLabel + ' · 共 ' + d.totalCount + ' 只'}
      footer={'第 ' + d.currentPage + ' / ' + d.totalPages + ' 页 · 每页 ' + d.pageSize + ' 只 /洛克精灵列表 异色 1'}
    >
      <IdentityBar user={d}>
        <div className='row'>
          {tabs.map(t => (
            <span
              key={t}
              style={{
                padding: '6px 14px',
                borderRadius: 25,
                background: t === d.currentTab ? '#ffd460' : '#232226',
                color: t === d.currentTab ? '#24232a' : '#fff7dc'
              }}
            >
              {t}
            </span>
          ))}
        </div>
      </IdentityBar>
      {d.pets.length ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5,minmax(0,1fr))', gap: 12, padding: 17 }}>
          {d.pets.map((p, i) => {
            const types = p.types
              .split(/[、/\s]+/u)
              .filter(Boolean)
              .slice(0, 2);
            const rare = p.rarity && p.rarity !== '常规';

            return (
              <div
                key={i}
                className='tile'
                style={{ '--tile': elementColors[types[0]] ?? '#ffc535', borderColor: rare ? '#d29a32' : '#d5ccba' } as React.CSSProperties}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 16, alignItems: 'center', paddingRight: 7 }}>
                  <span style={{ background: rare ? '#ffd25c' : '#dfdacc', padding: '2px 8px' }}>{p.rarity}</span>Lv. {p.level}
                </div>
                {p.imageUrl ? (
                  <img className='avatar' src={p.imageUrl} alt={p.name} />
                ) : (
                  <div style={{ lineHeight: '128px', fontSize: 48, color: '#ab9a78' }}>?</div>
                )}
                <div style={{ fontWeight: 900, overflowWrap: 'anywhere', marginBottom: 6 }}>{p.name}</div>
                <div className='row' style={{ justifyContent: 'center', gap: 5, flexWrap: 'wrap' }}>
                  {types.map(t => (
                    <Tag key={t} element={t} />
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <Empty>这一页暂无精灵，请切换分类或页码。</Empty>
      )}
    </WikiSheet>
  );
}
