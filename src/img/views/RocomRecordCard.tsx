import React from 'react';
import WikiSheet from './WikiSheet.js';

type BattleCard = {
  leftName: string;
  leftAvatar: string;
  leftPets: Array<{ name: string; icon: string }>;
  rightName: string;
  rightAvatar: string;
  rightPets: Array<{ name: string; icon: string }>;
  resultLabel: string;
  resultKind: 'win' | 'lose';
  time: string;
  date: string;
};

type Props = {
  data: {
    userName: string;
    userLevel: string;
    userUid: string;
    userAvatar: string;
    winRate: string;
    totalMatch: string;
    currentPage: number;
    pageText: string;
    footerCommandHint: string;
    battles: BattleCard[];
  };
};

import { Duel, IdentityBar, Stats, Empty } from './AdventureParts';
export default function RocomRecordCard({ data: d }: Props) {
  return (
    <WikiSheet title='大赛战绩' element='电' meta={d.pageText} footer={d.footerCommandHint}>
      <IdentityBar user={d}>
        <Stats
          items={[
            ['总场次', d.totalMatch],
            ['胜率', d.winRate]
          ]}
        />
      </IdentityBar>
      <h2>
        闪耀大赛<span>本页 {d.battles.length} 场</span>
      </h2>
      {d.battles.length ? (
        d.battles.map((b, i) => (
          <Duel
            key={i}
            left={{ name: b.leftName, avatar: b.leftAvatar, pets: b.leftPets }}
            right={{ name: b.rightName, avatar: b.rightAvatar, pets: b.rightPets }}
            won={b.resultKind === 'win'}
            result={b.resultLabel}
            stamp={b.date + '\n' + b.time}
          />
        ))
      ) : (
        <Empty>这一页暂无对战记录</Empty>
      )}
    </WikiSheet>
  );
}
