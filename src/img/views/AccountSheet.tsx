import React from 'react';
import type { RocomAccountsCardData } from '@src/model/rocomAccount';
import type { WeGameBindingListCardData } from '@src/model/wegameAccount';
import WikiSheet from './WikiSheet';
import { Flag } from './FieldGuide';
import { Empty } from './AdventureParts';
import GuideIcon from './GuideIcon';

export default function AccountSheet({ data: d }: { data: RocomAccountsCardData | WeGameBindingListCardData }) {
  return (
    <WikiSheet
      title={d.title}
      meta='账号中心'
      element='电'
      footer={
        <>
          {d.tip}
          <div style={{ fontSize: 15 }}>{d.copyright}</div>
        </>
      }
    >
      <div className='row' style={{ background: '#28272b', color: '#fff8e7', padding: '19px 26px' }}>
        <GuideIcon name='角色档案' />
        {d.subtitle}
      </div>
      {d.bindings.length ? (
        d.bindings.map((a, i) => {
          const role = 'bindingIndex' in a;

          return (
            <article key={i} style={{ margin: 20, border: '2px solid #cec1a7', borderRadius: 16, overflow: 'hidden' }}>
              <div className='row' style={{ background: a.isPrimary ? '#ffda70' : '#ede4d3', padding: '14px 18px', flexWrap: 'wrap' }}>
                <Flag text={role ? '绑定 ' + a.bindingIndex : '绑定 ' + a.index + ' / ' + a.total} />
                <b style={{ overflowWrap: 'anywhere', flex: 1 }}>{a.nickname || '未命名账号'}</b>
                {a.badges.map((b, j) => (
                  <Flag key={j} text={b.text} />
                ))}
                {a.loginType}
              </div>
              <div style={{ padding: '13px 20px', overflowWrap: 'anywhere' }}>
                <div className='row' style={{ flexWrap: 'wrap' }}>
                  {role && <b>角色 {a.index}</b>}
                  {!a.badges.length && a.statusText}
                  {role && (
                    <span>
                      {a.levelText} {a.starName}
                    </span>
                  )}
                  <span className='note' style={{ marginLeft: 'auto' }}>
                    {a.updatedAt}
                  </span>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', marginTop: 10, gap: 15 }}>
                  {a.roleId && <span>角色 ID {a.roleId}</span>}
                  <span>WeGame ID {a.tgpId}</span>
                </div>
              </div>
            </article>
          );
        })
      ) : (
        <Empty>{d.emptyText || '暂无绑定账号'}</Empty>
      )}
    </WikiSheet>
  );
}
