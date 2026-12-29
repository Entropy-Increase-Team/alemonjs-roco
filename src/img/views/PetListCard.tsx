import { Sprite } from './FieldGuide';
import React from 'react';
import type { Pet } from '@src/model/types';
import { elementColors } from '@src/data/config';
import { getPetElements } from '@src/data/index';
import WikiSheet, { Tag } from './WikiSheet.js';
export default function PetListCard({
  data: { pets, element, page = 1, pages = 1, total = pets.length }
}: {
  data: { pets: Pet[]; element: string; page?: number; pages?: number; total?: number };
}) {
  return (
    <WikiSheet
      title='精灵图鉴'
      meta={(element === '全部' ? '全部属性' : element + '系') + ' · 共 ' + total + ' 只 · ' + page + '/' + pages}
      element={element}
      footer='发送 /火花图鉴 查看详情　·　/洛克宠物 水 按属性筛选'
    >
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5,1fr)', padding: 16, gap: 11 }}>
        {pets.map(pet => {
          const elements = getPetElements(pet);

          return (
            <div key={pet.id} className='tile' style={{ '--tile': elementColors[elements[0]] ?? '#fcd660' } as React.CSSProperties}>
              <div style={{ fontSize: 16, color: '#695c47', textAlign: 'left', paddingLeft: 10 }}>No. {String(pet.id).padStart(3, '0')}</div>
              {pet.avatar ? (
                <img className='avatar' src={pet.avatar} alt={pet.name} />
              ) : (
                <div style={{ display: 'grid', placeItems: 'center', height: 128 }}>
                  <Sprite name={pet.name} size={108} />
                </div>
              )}
              <div style={{ fontSize: pet.name.length > 6 ? 18 : 22, fontWeight: 900, marginBottom: 6 }}>{pet.name}</div>
              <div className='row' style={{ justifyContent: 'center', gap: 4 }}>
                {elements.map(e => (
                  <Tag key={e} element={e} />
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </WikiSheet>
  );
}
