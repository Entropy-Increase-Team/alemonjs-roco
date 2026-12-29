import React from 'react';
import type { RocomMerchantGoodsCard } from '@src/model/rocomMerchantRealtime';
import GuideIcon from './GuideIcon';

function Price({ price }: { price: number }) {
  return price > 0 ? (
    <span className='row' style={{ justifyContent: 'center', gap: 6, fontSize: 23, fontWeight: 900 }}>
      <svg width='27' height='27' viewBox='0 0 32 32'>
        <circle cx='16' cy='16' r='14' fill='#ffce4d' stroke='#a76a1e' strokeWidth='2' />
        <path d='M16 5L19 12L27 13L21 19L23 26L16 22L9 26L11 19L5 13L13 12Z' fill='#ffeaa3' stroke='#b27623' />
      </svg>
      {price.toLocaleString('en-US')}
    </span>
  ) : (
    <span className='note'>价格未知</span>
  );
}
export function MerchantGoods({ items, compact = false }: { items: (RocomMerchantGoodsCard & { num?: string })[]; compact?: boolean }) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: compact ? 'repeat(4,minmax(0,1fr))' : '1fr', gap: 15, padding: '9px 22px 24px' }}>
      {items.map((item, i) => {
        const hot = item.isHot && !item.isEnded;

        return (
          <div
            key={i}
            style={{
              display: 'flex',
              alignItems: 'center',
              flexDirection: compact ? 'column' : 'row',
              textAlign: compact ? 'center' : 'left',
              gap: compact ? 6 : 18,
              background: item.isEnded ? '#e1ded6' : hot ? '#ffcc55' : '#f3ecd9',
              border: '2px solid #b8a989',
              borderRadius: 16,
              boxShadow: '0 3px #cfc2a7',
              padding: compact ? 12 : 17,
              position: 'relative',
              overflow: 'hidden'
            }}
          >
            <div
              style={{
                position: 'absolute',
                left: 0,
                top: 0,
                width: 33,
                height: 33,
                clipPath: 'polygon(0 0,100% 0,0 100%)',
                background: item.isEnded ? '#928d83' : hot ? '#ec9023' : '#8ab538'
              }}
            />
            {!compact && item.num && <b style={{ color: '#716142', marginLeft: 8 }}>{item.num}</b>}
            <div
              style={{
                width: compact ? 78 : 110,
                height: compact ? 78 : 110,
                display: 'grid',
                placeItems: 'center',
                background: '#ffffff60',
                borderRadius: '50%',
                flexShrink: 0
              }}
            >
              {item.iconUrl ? (
                <img src={item.iconUrl} alt={item.goodsName} style={{ width: '100%', height: '100%', objectFit: 'contain', minHeight: 0 }} />
              ) : (
                <GuideIcon name={item.goodsName.includes('蛋') ? '精灵查蛋' : item.goodsName.includes('礼盒') ? '近期活动' : '今日商人'} />
              )}
            </div>
            <div style={{ flex: 1, overflowWrap: 'anywhere', maxWidth: '100%' }}>
              <b style={{ fontSize: compact ? 21 : 27 }}>{item.goodsName}</b>
              {!compact && <div className='note'>{item.timeLabel}</div>}
              <div style={{ fontSize: compact ? 16 : 19, color: '#754112' }}>{item.remainingStr || (item.limit > 0 ? '限购 ' + item.limit : '')}</div>
            </div>
            {(hot || item.isEnded) && (
              <span style={{ padding: '2px 12px', borderRadius: 6, color: '#fff', background: hot ? '#a84418' : '#645f58', fontSize: 17 }}>
                {hot ? '热销' : '已结束'}
              </span>
            )}
            <Price price={item.price} />
          </div>
        );
      })}
    </div>
  );
}
