import scene from '@src/assets/bg/image2.png';
import GuideIcon from './GuideIcon';
import { allPets } from '@src/data/index';
import React from 'react';
import HTML from './HTML.js';

export interface HelpCardItem {
  title: string;
  desc: string;
  example?: string;
}

export interface HelpCardCategory {
  title: string;
  items: HelpCardItem[];
}

export interface HelpCardData {
  title: string;
  subtitle: string;
  categories: HelpCardCategory[];
  prefixTitle: string;
  prefixText: string;
  footerBrand: string;
  footerNote: string;
}

const badges: Record<string, number> = {
  账号: 8,
  精灵: 2,
  图鉴: 5,
  查询: 18,
  订阅: 11,
  管理: 28,
  完整: 1
};

function mascot(id: number) {
  return <img src={allPets.find(p => p.id === id)?.avatar} alt='' />;
}
function Book() {
  return (
    <svg width='78' height='74' viewBox='0 0 80 80' fill='#ffb629' stroke='#19191a' strokeWidth='3' strokeLinejoin='round'>
      <g transform='rotate(-10 40 40)'>
        <rect x='24' y='16' width='46' height='54' rx='7' />
        <path d='M65 58H32Q24 60 31 65H67M60 49H42' fill='none' strokeWidth='4' />
        <path d='M9 65L38 30' stroke='#ffb629' strokeWidth='7' strokeLinecap='round' />
        <path d='M34 2L43 15L59 15L50 28L54 44L38 38L24 47L25 30L13 20L29 16Z' />
      </g>
      <path d='M9 20Q10 28 18 30Q10 31 9 40Q8 31 0 30Q8 28 9 20M67 1L70 8L77 11L70 14L67 21L64 14L57 11L64 8Z' stroke='none' />
    </svg>
  );
}
const styles = `
.handbook{width:900px;background-color:#fbd35c;background-image:conic-gradient(from 45deg,#e4ac3026 25%,transparent 0 50%,#e4ac3026 0 75%,transparent 0);background-size:166px 166px;color:#242325;font-family:"PingFang SC","Microsoft YaHei",sans-serif;font-weight:700;padding-bottom:1px;overflow:hidden}
.handbook *{box-sizing:border-box}
.handbook header{position:relative;display:flex;align-items:center;height:148px;overflow:hidden;margin:4px 0 12px}
.handbook header:before{content:"✦";position:absolute;font-size:310px;color:#fff0b1;right:-3px;transform:rotate(14deg)}
.handbook header img{position:absolute;right:12px;top:3px;width:180px;height:139px;object-fit:contain;transform:scaleX(-1);filter:drop-shadow(3px 5px 0 #ffffffbd)}
.handbook h1{display:flex;align-items:center;gap:12px;background:repeating-linear-gradient(55deg,#1d1d1f 0 35px,#222225 35px 49px);color:#fff7df;padding:8px 43px 10px 26px;border-radius:0 60px 60px 0;font-size:35px;line-height:1.2;letter-spacing:2px;-webkit-text-stroke:1.3px;margin:0;z-index:1}
.handbook small{display:block;font-size:20px;color:#ffbe31;letter-spacing:1px;-webkit-text-stroke:.5px;margin-bottom:3px}
.handbook aside{margin-left:24px;font-size:20px;line-height:1.6;white-space:pre-line;position:relative}
.handbook section{position:relative;margin:0 24px 30px;padding:0 23px 22px;background:linear-gradient(140deg,#ece7da 0 7%,transparent 7%) #faf8f0;border:2px solid #60594f;border-radius:19px;box-shadow:-5px 5px 0 #d5ccbe,-7px 7px 0 #665d50,2px 9px 0 #855e2577}
.handbook h2{position:relative;margin:-5px -10px 18px;display:flex;align-items:center;gap:12px;padding:0 31px;height:62px;color:#fff9ea;font-size:29px;letter-spacing:2px;-webkit-text-stroke:1px;isolation:isolate}
.handbook h2:before{content:"";position:absolute;inset:0;z-index:-1;background:repeating-linear-gradient(60deg,#262528 0 55px,#2b2a2c 55px 82px);clip-path:polygon(0 6%,32% 4%,34% 6%,99% 0,98% 13%,100% 38%,99% 50%,100% 81%,98% 96%,1% 100%,0 77%,1% 55%,0 43%,2% 32%)}
.handbook h2:after{content:"✦  ★  ✧";margin-left:auto;color:#ffd358;font-size:22px}
.handbook h2 img{filter:drop-shadow(2px 1px 0 #fff)}
.handbook section article:last-child{margin-bottom:0}
.handbook article{display:flex;position:relative;align-items:center;background:#faf5e7;border:2px solid #bcb6a8;border-radius:11px;box-shadow:0 3px #bdb29d;overflow:hidden}
.handbook b{display:block;font-size:24px;line-height:1.28;-webkit-text-stroke:.8px;overflow-wrap:anywhere}
.handbook p{margin:5px 0 0;color:#605b52;font-size:18px;line-height:1.35}

.handbook .cover{height:272px;position:relative;background-size:cover;background-position:center;border-bottom:5px solid #312d29;margin-bottom:28px;padding:35px;color:#fff9e6}
.cover>img{position:absolute;inset:0;width:119%;height:100%;object-fit:cover;object-position:center 41%;max-width:none;mask:linear-gradient(90deg,transparent 0%,#0001 22%,black 47%)}
.cover>div{position:relative}
.handbook .cover{background:#182a3b;overflow:hidden}
.cover .brand{font-size:23px;letter-spacing:3px;color:#ffdb61;-webkit-text-stroke:1px}
.cover .name{font-size:65px;letter-spacing:3px;-webkit-text-stroke:3px;text-shadow:0 5px #162543;line-height:1.32}
.cover .ribbon{display:inline-block;padding:5px 24px;background:#ffd25a;color:#2b2524;clip-path:polygon(0 0,100% 0,96% 50%,100% 100%,0 100%,4% 50%);font-size:22px;letter-spacing:2px;transform:rotate(-2deg)}
.cover .hint{font-size:19px;margin-top:19px}
.handbook .quick{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:13px}
.handbook .quick article{display:grid;grid-template-columns:53px 1fr;gap:9px;padding:12px 7px;min-height:103px;background:linear-gradient(125deg,#fffdf5 0 24%,#f4eddd 24%)}
.handbook .quick b{font-size:24px;letter-spacing:1px}
.handbook .quick p{display:inline-block;font-size:18px;font-weight:800;color:#33291d;background:#ffdb78;border-radius:6px;padding:3px 6px;margin-top:6px;line-height:1.25;overflow-wrap:anywhere}
.handbook .directory{display:flex;flex-wrap:wrap;justify-content:center;gap:9px 13px}
.handbook .directory b{font-size:20px;background:#ede7da;border-radius:25px;padding:7px 14px}
.handbook .directory b:last-child{background:#292826;color:#ffda58}
.handbook .entry{margin:12px 0 0;padding:0 15px 0 0;gap:18px;border-radius:5px;border-right:10px solid #29282a;background:#f5f0e4}
.handbook .entry b{flex:0 0 52%;padding:16px;background:#ffda7b;border-right:4px dotted #574d39;align-self:stretch;display:flex;align-items:center}.handbook .entry p{margin:8px 0}
.handbook h2 img{width:62px;height:62px;object-fit:contain}
.handbook footer{text-align:center;font-size:18px;margin:0 0 -1px;padding:26px 0 18px;background:#262528;color:#ffdb69;clip-path:polygon(0 7%,7% 14%,12% 6%,19% 11%,26% 6%,32% 11%,46% 1%,51% 7%,59% 4%,68% 13%,74% 6%,86% 12%,90% 3%,100% 9%,100% 100%,0 100%)}
`;

export default function ALemonJSHelpCard({ data }: { data: HelpCardData }) {
  const topic = data.title.replace('洛克王国世界', '').replace('帮助', '');

  return (
    <HTML>
      <style>{styles}</style>
      <div className='handbook'>
        {!topic ? (
          <div className='cover'>
            <img src={scene} alt='' />
            <div className='brand'>✦ 洛克王国世界</div>
            <div className='name'>洛克助手</div>
            <div className='ribbon'>魔法师冒险手册</div>
            <div className='hint'>{data.subtitle}</div>
          </div>
        ) : (
          <header>
            <h1>
              <Book />
              <div>
                <small>洛克王国世界</small>
                {topic ? topic + '帮助' : '魔法师手册'}
              </div>
            </h1>
            <aside>{data.subtitle.replace('请私聊发送 ', '请私聊发送\n').replace('  ·  ', '\n')}</aside>
            {mascot(badges[topic] ?? 1)}
          </header>
        )}
        {data.categories.map(group => {
          const quick = !topic && group.title !== '全部分类';
          const directory = group.title === '全部分类';

          return (
            <section key={group.title}>
              <h2>
                {badges[group.title] && mascot(badges[group.title])}
                {group.title}
              </h2>
              <div className={quick ? 'quick' : directory ? 'directory' : ''}>
                {group.items.map(entry => {
                  if (directory) return <b key={entry.title}>{entry.title}</b>;
                  if (quick)
                    return (
                      <article key={entry.title}>
                        <GuideIcon name={entry.desc} />
                        <div>
                          <b>{entry.desc}</b>
                          <p style={{ fontSize: entry.title.length > 13 ? 14 : entry.title.length > 11 ? 16 : 18 }}>{entry.title}</p>
                        </div>
                      </article>
                    );

                  return (
                    <article className='entry' key={entry.title}>
                      <b>{entry.title}</b>
                      <p>{entry.desc}</p>
                    </article>
                  );
                })}
              </div>
            </section>
          );
        })}
        <footer>{data.footerBrand}</footer>
      </div>
    </HTML>
  );
}
