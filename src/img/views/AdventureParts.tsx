import React from 'react';
type Identity = { userName: string; userAvatar?: string; userLevel: string; userUid: string };
type Side = { name: string; avatar: string; pets: { name: string; icon: string }[] };
const ink = '#26252a';

export function Portrait({ name, url, size = 68 }: { name: string; url?: string; size?: number }) {
  const style = {
    width: size,
    height: size,
    borderRadius: '50%',
    background: '#fff4ce',
    border: '2px solid #ebc36a',
    flexShrink: 0,
    color: '#493c28',
    display: 'grid',
    placeItems: 'center'
  };

  return url ? <img src={url} alt={name} style={{ ...style, objectFit: 'cover' }} /> : <span style={style}>{Array.from(name)[0] || '?'}</span>;
}
export function IdentityBar({ user, children }: { user: Identity; children: React.ReactNode }) {
  return (
    <div className='row' style={{ background: 'linear-gradient(115deg,#26252a 0 51%,#37353a 51%)', color: '#fff8e7', padding: '23px 28px', gap: 20 }}>
      <Portrait name={user.userName} url={user.userAvatar} size={84} />
      <div style={{ flex: 1, minWidth: 0, overflowWrap: 'anywhere' }}>
        <b>{user.userName}</b> <span style={{ color: '#ffd469' }}>Lv. {user.userLevel}</span>
        <div style={{ fontSize: 18, color: '#e1dacb' }}>UID {user.userUid}</div>
      </div>
      {children}
    </div>
  );
}
export function Stats({ items }: { items: string[][] }) {
  return (
    <div className='row' style={{ gap: 10 }}>
      {items.map(([key, value]) => (
        <div key={key} style={{ flex: 1, textAlign: 'center', minWidth: 105, whiteSpace: 'nowrap' }}>
          <div style={{ fontSize: 18 }}>{key}</div>
          <b style={{ fontSize: 28 }}>{value}</b>
        </div>
      ))}
    </div>
  );
}
function Team({ side, reverse }: { side: Side; reverse: boolean }) {
  const style = { flexDirection: reverse ? ('row-reverse' as const) : ('row' as const) };

  return (
    <div style={{ width: 348 }}>
      <div className='row' style={style}>
        <Portrait name={side.name} url={side.avatar} size={52} />
        <b style={{ overflowWrap: 'anywhere' }}>{side.name}</b>
      </div>
      <div className='row' style={{ ...style, gap: 6, marginTop: 9, flexWrap: 'wrap' }}>
        {side.pets.length ? side.pets.map((p, i) => <Portrait key={i} name={p.name} url={p.icon} size={49} />) : <span className='note'>暂无阵容</span>}
      </div>
    </div>
  );
}
export function Duel({ left, right, won, result, stamp }: { left: Side; right: Side; won: boolean; result: string; stamp?: string }) {
  return (
    <div className='line' style={{ justifyContent: 'space-between', gap: 6 }}>
      <Team side={left} reverse={false} />
      <div style={{ textAlign: 'center', width: 130 }}>
        <b
          style={{
            display: 'block',
            background: won ? '#ffcd51' : ink,
            color: won ? ink : '#fff7e2',
            padding: '5px 8px',
            transform: 'rotate(-4deg)',
            clipPath: 'polygon(0 0,100% 0,94% 50%,100% 100%,0 100%,6% 50%)'
          }}
        >
          {result}
        </b>
        {stamp && <div style={{ fontSize: 16, marginTop: 8, whiteSpace: 'pre-line' }}>{stamp}</div>}
      </div>
      <Team side={right} reverse />
    </div>
  );
}
export function Empty({ children }: { children: React.ReactNode }) {
  return (
    <div className='note' style={{ textAlign: 'center', padding: 26 }}>
      {children}
    </div>
  );
}
