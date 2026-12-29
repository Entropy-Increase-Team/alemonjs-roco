import type { ShareCodeTeam } from '@src/model/rocomShareCode';
import React from 'react';
import WikiSheet, { Tag } from './WikiSheet';
import { Sprite } from './FieldGuide';
import { Empty } from './AdventureParts';
export default function RocomShareCodeTeamCard({ team: t }: { team: ShareCodeTeam }) {
  return (
    <WikiSheet title='阵容解析' meta={t.mode_name + ' · ' + t.sprite_count + ' 只精灵'} element='电' footer='/洛克阵容解析 <阵容码>'>
      <div style={{ background: '#242327', color: '#ffda74', padding: '18px 24px', overflowWrap: 'anywhere' }}>分享码 {t.share_code}</div>
      {t.teams.length ? (
        t.teams.map((p, i) => (
          <div key={i} className='line'>
            <div style={{ textAlign: 'center', width: 168 }}>
              <Sprite name={p.pet.name} url={p.pet.icon} size={158} />
              <b>
                {p.slotText} · {p.pet.name}
              </b>
            </div>
            <div style={{ flex: 1, minWidth: 0, overflowWrap: 'anywhere' }}>
              <div className='row' style={{ flexWrap: 'wrap' }}>
                {p.typeIcons.map((e, j) => (
                  <Tag key={j} element={e.name} />
                ))}
                {p.bloodline.name}
              </div>
              <div style={{ margin: '9px 0' }}>
                性格 · {p.personality.name} {p.personality.up && ' ↑ ' + p.personality.up} {p.personality.down && ' ↓ ' + p.personality.down}
              </div>
              {p.ivs_detail.length > 0 && <div className='note'>个体值 · {p.ivs_detail.map(a => a.name).join('、')}</div>}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 7, marginTop: 12 }}>
                {p.skills.length
                  ? p.skills.map((s, j) => (
                      <div key={j} className='row' style={{ background: '#efe8da', padding: 7, borderRadius: 9 }}>
                        {s.icon && <img width='40' height='40' src={s.icon} alt='' />}
                        {s.name}
                      </div>
                    ))
                  : '暂无技能信息'}
              </div>
            </div>
          </div>
        ))
      ) : (
        <Empty>阵容中暂无精灵</Empty>
      )}
    </WikiSheet>
  );
}
