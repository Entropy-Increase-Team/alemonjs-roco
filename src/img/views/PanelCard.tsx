import React from 'react';
import type { panel } from '@src/model/panel';
import WikiSheet from './WikiSheet';
import { Sprite } from './FieldGuide';
export default function PanelCard({ data }: { data: Awaited<ReturnType<typeof panel>> }) {
  return (
    <WikiSheet title='精灵面板' meta={data.status} element='光' footer='/洛克精灵面板 名称　·　/洛克精灵面板 GID编号'>
      <h2>
        我的背包<span>{data.title}</span>
      </h2>
      {data.rows.map((pet, i) => (
        <div className='line' key={i}>
          <Sprite name={pet.name} size={data.rows.length === 1 ? 180 : 96} />
          <div style={{ flex: 1, minWidth: 0, overflowWrap: 'anywhere' }}>
            <div className='row' style={{ flexWrap: 'wrap' }}>
              <b>
                {i + 1}. {pet.name}
              </b>
              <span className='tag'>Lv.{pet.level}</span>
              {pet.types} {pet.variant} {pet.features.join(' · ')}
            </div>
            <div className='note'>
              {data.rows.length > 1 ? (pet.gid ? 'GID ' + pet.gid : '无 GID') : ''} {pet.nature}
            </div>
            {pet.skills.length > 0 && <div>技能 · {pet.skills.join('、')}</div>}
          </div>
        </div>
      ))}
    </WikiSheet>
  );
}
