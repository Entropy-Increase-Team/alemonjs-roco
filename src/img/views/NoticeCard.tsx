import { Sprite } from './FieldGuide';
import React from 'react';
import WikiSheet, { Tag } from './WikiSheet';
import GuideIcon from './GuideIcon';
import { allPets } from '@src/data/index';

const species = new Set(allPets.map(p => p.name));

function partner(label: string) {
  const name = label
    .split(/[:：]| · /)
    .map(x => x.trim())
    .find(x => species.has(x));

  return (
    <div className='row' style={{ minWidth: 0 }}>
      {name ? <Sprite name={name} size={82} /> : <GuideIcon name='精灵查蛋' />}
      <span style={{ minWidth: 0 }}>{label}</span>
    </div>
  );
}

export const styles = {
  属性筛选: ['草', '图鉴索引', '#bbe1b5'],
  QQ登录: ['水', 'WeGame · QQ', '#b8e7ff'],
  微信登录: ['草', 'WeGame · 微信', '#bde9ae'],
  图鉴候选: ['草', '精灵索引', '#c6e5aa'],
  技能候选: ['电', '技能手册', '#ffdf89'],
  账号诊断: ['机械', '登录状态', '#b4dfdd'],
  失效账号预览: ['火', '仅供预览', '#ffc991'],
  换蛋审核: ['萌', '帖子进度', '#f7c9cd'],
  换蛋事件: ['萌', '匹配记录', '#f7c9cd'],
  公告更新: ['光', '王国快报', '#ffdf89'],
  收蛋提醒: ['萌', '家园小窝', '#f7c9cd'],
  菜园提醒: ['草', '家园菜园', '#c6e5aa'],
  灵感提醒: ['电', '家园灵感', '#ffdf89'],
  暂无结果: ['水', '查询提示', '#b9e5ec'],
  玩家名片: ['水', '角色资料', '#b9e5ec'],
  家园状态: ['草', '收蛋记录', '#c6e5aa'],
  家园订阅: ['草', '家园手册', '#c6e5aa'],
  商人商品: ['火', '商品目录', '#ffdc8b'],
  商人历史: ['火', '价格记录', '#ffdc8b'],
  商人订阅: ['火', '本群设置', '#ffdc8b'],
  换蛋广场: ['萌', '交换信息', '#f7c9cd'],
  我的换蛋帖: ['萌', '发帖记录', '#f7c9cd'],
  换蛋订阅: ['萌', '匹配条件', '#f7c9cd'],
  提醒列表: ['电', '当前会话', '#ffdf89'],
  运行诊断: ['机械', '运行状态', '#b4dfdd'],
  素材管理: ['光', '本地资源', '#ddd2f3']
} as const;
export type SheetName = keyof typeof styles;
export default function NoticeCard({ title, text, qr }: { title: SheetName; text: string; qr?: string }) {
  const [element, label, color] = styles[title];
  const lines = text
    .split('\n')
    .map(x => x.trim())
    .filter(Boolean);
  const candidate = title === '图鉴候选' || title === '技能候选';
  const profile = title === '玩家名片' || candidate;
  const reminders: Partial<Record<SheetName, string>> = {
    菜园提醒: '我的家园',
    灵感提醒: '精灵技能',
    收蛋提醒: '精灵查蛋',
    公告更新: '王国公告',
    账号诊断: '角色档案',
    失效账号预览: '订阅管理',
    暂无结果: '精灵图鉴'
  };
  const badge = reminders[title];
  const pets =
    title === '收蛋提醒' || title === '灵感提醒'
      ? [
          ...new Set(
            lines
              .flatMap(line => line.split('、'))
              .map(x => x.split(/\s/)[0])
              .filter(x => species.has(x))
          )
        ].slice(0, 6)
      : [];
  const login = title === 'QQ登录' || title === '微信登录';
  const garden = title === '家园状态';
  const grid = title === '商人商品';
  const market = title === '商人历史';
  const trade = title === '换蛋广场' || title === '我的换蛋帖' || title === '换蛋事件' || title === '换蛋审核';
  const header = lines.length > 1 && !trade && !lines[0].startsWith('#') ? lines.shift() : undefined;

  return (
    <WikiSheet title={title} element={element} meta={label} footer='洛克王国世界　✦　/洛克帮助'>
      {qr && (
        <div
          style={{
            margin: '28px 32px',
            display: 'flex',
            alignItems: 'center',
            gap: 32,
            padding: 30,
            background: 'linear-gradient(110deg,' + color + ' 0 47%,#f4efdf 47%)',
            borderRadius: 20
          }}
        >
          <img
            alt='扫码登录'
            src={qr}
            style={{
              width: 340,
              height: 340,
              objectFit: 'contain',
              imageRendering: 'pixelated',
              padding: 24,
              background: 'white',
              border: '3px solid #302d29',
              borderRadius: 18
            }}
          />
          <div style={{ flex: 1 }}>
            <span className='tag' style={{ padding: '6px 20px' }}>
              仅限本人使用
            </span>
            <div style={{ fontSize: 36, fontWeight: 950, margin: '18px 0' }}>扫码登录</div>
            <div style={{ fontSize: 24 }}>{header}</div>
            <div style={{ borderTop: '3px dotted #c9bd9f', marginTop: 24, paddingTop: 18 }}>{lines.join(' ')}</div>
          </div>
        </div>
      )}
      {header &&
        !login &&
        (badge ? (
          <div
            className='row'
            style={{ margin: '22px 24px 0', background: color, padding: '14px 24px', borderRadius: 14, borderBottom: '4px solid #28251d32' }}
          >
            <GuideIcon name={badge} />
            <b style={{ fontSize: 26, flex: 1, overflowWrap: 'anywhere' }}>{header}</b>
          </div>
        ) : (
          <h2 style={{ overflowWrap: 'anywhere' }}>{header}</h2>
        ))}
      {pets.length > 0 && (
        <div className='row' style={{ justifyContent: 'center', paddingTop: 14 }}>
          {pets.map(name => (
            <Sprite key={name} name={name} size={110} />
          ))}
        </div>
      )}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: profile ? 'repeat(2,minmax(0,1fr))' : grid ? 'repeat(3,minmax(0,1fr))' : 'minmax(0,1fr)',
          gap: 10,
          padding: '18px 24px 26px'
        }}
      >
        {(!qr ? lines : []).map((line, i) => {
          const product = grid && line.match(/^(\d+)\. (.+)/);
          const price = market && line.match(/^(.+?) · (.+?) · (.+?) · (.+?) · 价格 (\d+)(.*)$/);
          const swap = trade && line.split(' → ');
          const pet = garden && line.match(/^(.+?)\s{2,}(?:✅|⏳)\s*(.+)$/);
          const pair = (profile || title.includes('账号') || title === '素材管理' || title === '商人订阅') && line.match(/^([^：]{1,16})：(.+)$/);
          const emphasized = /^(UID |#|\d+\.|【)/.test(line);

          return (
            <div
              key={i}
              style={{
                gridColumn: grid && !product ? '1/-1' : undefined,
                overflowWrap: 'anywhere',
                padding: '15px 18px',
                borderRadius: 10,
                background: (pet && pet[2] === '可收蛋') || emphasized || product ? color : i % 2 ? '#f1ebdc' : '#fffaf0',
                borderLeft: '6px solid ' + (emphasized ? '#272628' : color)
              }}
            >
              {title === '属性筛选' ? (
                <div className='row' style={{ flexWrap: 'wrap' }}>
                  {line.split(' · ').map(x =>
                    x === '全部' ? (
                      <span className='tag' key={x}>
                        全部
                      </span>
                    ) : (
                      <Tag key={x} element={x} />
                    )
                  )}
                </div>
              ) : title === '菜园提醒' && line.includes('已成熟') ? (
                <div className='row'>
                  <GuideIcon name='近期活动' />
                  <b style={{ flex: 1 }}>{line.replace('已成熟', '')}</b>
                  <span className='tag' style={{ color: '#bcf093', padding: '6px 20px' }}>
                    已成熟
                  </span>
                </div>
              ) : candidate ? (
                <div className='row'>
                  {title === '图鉴候选' ? <Sprite name={line.split(' #')[0]} size={74} /> : <span className='tag'>{i + 1}</span>}
                  <b>{line}</b>
                </div>
              ) : pet ? (
                <div className='row'>
                  <Sprite name={pet[1]} size={68} />
                  <b style={{ flex: 1 }}>{pet[1]}</b>
                  <span className='tag' style={{ padding: '5px 18px' }}>
                    {pet[2]}
                  </span>
                </div>
              ) : pair ? (
                <div style={{ display: 'flex', alignItems: 'baseline', gap: 14, flexWrap: 'wrap' }}>
                  <span className='note'>{pair[1]}</span>
                  <b style={{ color: /失效|异常|过期|失败/.test(pair[2]) ? '#a83f27' : /正常|有效|通过/.test(pair[2]) ? '#226542' : undefined }}>{pair[2]}</b>
                </div>
              ) : product ? (
                <div className='row'>
                  <span className='tag'>#{product[1]}</span>
                  <b>{product[2]}</b>
                </div>
              ) : price ? (
                <div className='row'>
                  <div style={{ flex: 1 }}>
                    <b>{price[4]}</b>
                    <div className='note'>
                      {price[1]} {price[2]} · {price[3]}
                      {price[6]}
                    </div>
                  </div>
                  <span className='tag' style={{ padding: '6px 20px', color: '#ffda71', fontSize: 26 }}>
                    {price[5]}
                  </span>
                </div>
              ) : swap && swap.length === 2 ? (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr auto 1fr', alignItems: 'center', gap: 12 }}>
                  {partner(swap[0])}
                  <span className='tag'>→</span>
                  {partner(swap[1])}
                </div>
              ) : (
                line
              )}
            </div>
          );
        })}
      </div>
    </WikiSheet>
  );
}
