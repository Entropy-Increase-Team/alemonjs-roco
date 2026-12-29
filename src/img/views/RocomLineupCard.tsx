import React from 'react';
import WikiSheet from './WikiSheet.js';

type LineupPet = {
  name: string;
  imageUrl: string;
};

type LineupData = {
  id: string;
  name: string;
  tags: string[];
  pets: LineupPet[];
  authorName: string;
  likes: number;
};

type Props = {
  data: {
    mode: 'list' | 'detail';
    category: string;
    pageNo: number;
    totalPages: number;
    lineups: LineupData[];
  };
};

import { Sprite, Flag } from './FieldGuide';
import { Empty } from './AdventureParts';
export default function RocomLineupCard({ data: d }: Props) {
  const detail = d.mode === 'detail';

  return (
    <WikiSheet
      title={detail ? '阵容详情' : '阵容助手'}
      meta={(d.category || '热门推荐') + (detail ? '' : ' · 第 ' + d.pageNo + ' / ' + d.totalPages + ' 页')}
      element='电'
      footer={detail ? '/洛克阵容 查看更多阵容' : '/洛克查看阵容 <阵容码>　·　/洛克阵容 <分类> <页码>'}
    >
      {d.lineups.length ? (
        d.lineups.map((l, i) => (
          <section key={i}>
            <h2>
              {l.name}
              <span>阵容码 {l.id}</span>
            </h2>
            <div style={{ display: 'grid', gridTemplateColumns: detail ? 'repeat(3,1fr)' : 'repeat(6,1fr)', gap: 10, padding: '4px 22px' }}>
              {Array.from({ length: Math.max(6, l.pets.length) }, (_, index) => {
                const p = l.pets[index];

                return (
                  <div
                    key={index}
                    style={{
                      textAlign: 'center',
                      borderRadius: 13,
                      padding: '8px 0',
                      background: p ? 'linear-gradient(155deg,#ffedb0,#f3deb7)' : '#eee9df',
                      display: 'grid',
                      placeItems: 'center',
                      fontSize: 19
                    }}
                  >
                    {p ? (
                      <>
                        <Sprite name={p.name} url={p.imageUrl} size={detail ? 145 : 100} />
                        {p.name}
                      </>
                    ) : (
                      <span style={{ color: '#776c5d' }}>空位 {index + 1}</span>
                    )}
                  </div>
                );
              })}
            </div>
            <div className='row' style={{ flexWrap: 'wrap', margin: '12px 22px 23px' }}>
              {l.tags.map((tag, j) => (
                <Flag key={j} text={tag} active />
              ))}
              <span style={{ marginLeft: 'auto' }}>
                作者 {l.authorName || '未知'} · {l.likes} 赞
              </span>
            </div>
          </section>
        ))
      ) : (
        <Empty>暂无匹配阵容</Empty>
      )}
    </WikiSheet>
  );
}
