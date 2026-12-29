import React from 'react';
import WikiSheet from './WikiSheet.js';

type PetItem = {
  name: string;
  icon: string;
};

type Props = {
  data: {
    userName: string;
    userLevel: string;
    userUid: string;
    userAvatar: string;
    enrollDays: string;
    starName: string;
    hasAiProfileData: boolean;
    summaryTitleParts: string[];
    bestPetName: string;
    bestPetImage: string;
    scoreText: string;
    aiCommentText: string;
    currentCollectionCount: string;
    totalCollectionCount: string;
    amazingSpriteCount: string;
    shinySpriteCount: string;
    colorfulSpriteCount: string;
    fashionCollectionCount: string;
    itemCount: string;
    collectionHint: string;
    hasBattleData: boolean;
    tierBadgeUrl: string;
    totalMatch: string;
    totalWin: string;
    winRate: string;
    matchResult: 'win' | 'fail';
    leftTeamPets: PetItem[];
    rightTeamPets: PetItem[];
    opponentName: string;
    opponentAvatar: string;
    radarPolygons: string[];
    radarAreaPoints: string;
    radarDots: Array<{ x: number; y: number; value: number; key: string }>;
    radarValueBadges: Array<{ value: string; x: number; y: number; width: number }>;
    radarAxisLabels: Array<{ name: string; x: number; y: number; anchor: string }>;
  };
};

import { IdentityBar, Stats, Duel, Empty } from './AdventureParts';
export default function RocomProfileCard({ data: d }: Props) {
  return (
    <WikiSheet title='魔法师档案' element='电' meta='洛克王国 · 学院档案' footer='/洛克精灵列表 · /洛克战绩 · /洛克家园'>
      <IdentityBar user={d}>
        <Stats
          items={[
            ['入学天数', d.enrollDays],
            ['魔法师星级', d.starName]
          ]}
        />
      </IdentityBar>
      {d.hasAiProfileData ? (
        <>
          <div className='hero' style={{ backgroundColor: '#ffd677' }}>
            <div style={{ width: 420, textAlign: 'center', padding: 18 }}>
              <b>{d.summaryTitleParts.join(' ')}</b>
              {d.bestPetImage && <img style={{ margin: '8px auto', width: 240, height: 190, objectFit: 'contain' }} src={d.bestPetImage} alt={d.bestPetName} />}
              <div>{d.bestPetName}</div>
            </div>
            <div className='dark' style={{ textAlign: 'center' }}>
              <div>
                综合评分 <span className='metric'>{d.scoreText}</span>
              </div>
              <svg viewBox='-15 -8 290 236' width='390'>
                {d.radarPolygons.map((points, i) => (
                  <polygon key={i} points={points} fill='none' stroke='#898781' />
                ))}
                <polygon points={d.radarAreaPoints} fill='#ffca57a1' stroke='#ffcd60' strokeWidth='2' />
                {d.radarDots.map(dot => (
                  <circle key={dot.key} cx={dot.x} cy={dot.y} r='3' fill='#ffe285' />
                ))}
                {d.radarAxisLabels.map(l => (
                  <text key={l.name} x={l.x} y={l.y} textAnchor={l.anchor === 'start' || l.anchor === 'end' ? l.anchor : 'middle'} fontSize='14' fill='#fff6df'>
                    {l.name}
                  </text>
                ))}
                {d.radarValueBadges.map((b, i) => (
                  <g key={i} transform={'translate(' + b.x + ',' + b.y + ')'}>
                    <rect width={b.width} height='24' rx='12' fill='#17171b' />
                    <text x={b.width / 2} y='17' textAnchor='middle' fill='#ffd762' fontSize='14'>
                      {b.value}
                    </text>
                  </g>
                ))}
              </svg>
            </div>
          </div>
          <div className='line'>
            <div>
              <b>WeGame AI 点评</b>
              <div className='note'>{d.aiCommentText}</div>
            </div>
          </div>
        </>
      ) : (
        <Empty>暂无 WeGame AI 档案评价</Empty>
      )}
      <h2>
        我的收藏
        <span>
          精灵图鉴 {d.currentCollectionCount} / {d.totalCollectionCount}
        </span>
      </h2>
      <Stats
        items={[
          ['了不起精灵', d.amazingSpriteCount],
          ['异色精灵', d.shinySpriteCount],
          ['炫彩精灵', d.colorfulSpriteCount],
          ['时装', d.fashionCollectionCount],
          ['道具', d.itemCount]
        ]}
      />
      <div className='note' style={{ textAlign: 'center', marginTop: 10 }}>
        {d.collectionHint}
      </div>
      <h2>
        闪耀大赛<span>最近一场比赛</span>
      </h2>
      {d.hasBattleData ? (
        <>
          <div className='row' style={{ justifyContent: 'center' }}>
            {d.tierBadgeUrl && <img className='symbol' src={d.tierBadgeUrl} alt='段位' />}
            <Stats
              items={[
                ['对战场次', d.totalMatch],
                ['胜场', d.totalWin],
                ['胜率', d.winRate]
              ]}
            />
          </div>
          <Duel
            left={{ name: d.userName, avatar: d.userAvatar, pets: d.leftTeamPets }}
            right={{ name: d.opponentName, avatar: d.opponentAvatar, pets: d.rightTeamPets }}
            won={d.matchResult === 'win'}
            result={d.matchResult === 'win' ? '胜利' : '落败'}
          />
        </>
      ) : (
        <Empty>暂无完整对战记录</Empty>
      )}
    </WikiSheet>
  );
}
