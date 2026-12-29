import type { AnnouncementDetail } from '@src/data/announcement.js';
import Markdown from 'markdown-to-jsx';
import React from 'react';
import WikiSheet from './WikiSheet.js';

interface Props {
  data: {
    detail: AnnouncementDetail;
    tab?: string;
    idx?: number;
  };
}

function formatDate(dateStr: string): string {
  return dateStr.replace(/(\d{4})-(\d{2})-(\d{2})\s+(\d{2}:\d{2}:\d{2})/, '$1-$2-$3 $4');
}

/** 将 API 返回的 HTML 转为 Markdown 文本 */
function htmlToMarkdown(html: string): string {
  return (
    html
      // 表格处理
      .replace(/<table[^>]*>/gi, '\n')
      .replace(/<\/table>/gi, '\n')
      .replace(/<thead[^>]*>/gi, '')
      .replace(/<\/thead>/gi, '')
      .replace(/<tbody[^>]*>/gi, '')
      .replace(/<\/tbody>/gi, '')
      .replace(/<tr[^>]*>/gi, '| ')
      .replace(/<\/tr>/gi, ' |\n')
      .replace(/<th[^>]*>(.*?)<\/th>/gi, ' $1 |')
      .replace(/<td[^>]*>(.*?)<\/td>/gi, ' $1 |')
      // 标题
      .replace(/<h1[^>]*>(.*?)<\/h1>/gi, '# $1\n')
      .replace(/<h2[^>]*>(.*?)<\/h2>/gi, '## $1\n')
      .replace(/<h3[^>]*>(.*?)<\/h3>/gi, '### $1\n')
      // 粗体、斜体
      .replace(/<strong[^>]*>(.*?)<\/strong>/gi, '**$1**')
      .replace(/<b[^>]*>(.*?)<\/b>/gi, '**$1**')
      .replace(/<em[^>]*>(.*?)<\/em>/gi, '*$1*')
      .replace(/<i[^>]*>(.*?)<\/i>/gi, '*$1*')
      // 图片（忽略，不在卡片中显示）
      .replace(/<img[^>]*>/gi, '')
      // 换行
      .replace(/<br\s*\/?>/gi, '\n')
      .replace(/<\/p>/gi, '\n\n')
      .replace(/<p[^>]*>/gi, '')
      // 列表
      .replace(/<li[^>]*>/gi, '- ')
      .replace(/<\/li>/gi, '\n')
      .replace(/<\/?[ou]l[^>]*>/gi, '\n')
      // 移除其余标签
      .replace(/<[^>]+>/g, '')
      // HTML 实体
      .replace(/&nbsp;/g, ' ')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&amp;/g, '&')
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'")
      // 清理多余空行
      .replace(/\n{3,}/g, '\n\n')
      .trim()
  );
}

export default function AnnouncementDetailCard({ data: { detail: d, tab = '最新', idx } }: Props) {
  const content = htmlToMarkdown(d.content);
  const excerpt = content.split('\n').slice(0, 40).join('\n').slice(0, 3800);

  return (
    <WikiSheet title={idx ? tab + ' · 第 ' + idx + ' 条' : '公告详情'} meta={formatDate(d.date)} element='电' footer={'/洛克公告 ' + tab + ' 返回公告列表'}>
      <div style={{ padding: '28px 33px', overflowWrap: 'anywhere' }}>
        <div className='note'>{d.author || '洛克王国世界'}</div>
        <div style={{ fontSize: 34, fontWeight: 900, margin: '12px 0 20px' }}>{d.title}</div>
        {d.coverUrl?.startsWith('https://') && (
          <img src={d.coverUrl} alt='' style={{ width: '100%', maxHeight: 520, objectFit: 'contain', marginBottom: 15 }} />
        )}
        <style>
          {
            '.newsBody p,.newsBody li{margin:12px 0}.newsBody h2{margin:18px 0}.newsBody h1,.newsBody h3{font-size:28px;font-weight:900}.newsBody img{max-width:100%}'
          }
        </style>
        <div className='newsBody' style={{ fontSize: 23, lineHeight: 1.75, fontWeight: 500, borderTop: '3px dashed #d4c8b1', paddingTop: 12 }}>
          <Markdown options={{ disableParsingRawHTML: true, overrides: { img: () => null } }}>{excerpt || '暂无文字内容，请在官网查看原公告。'}</Markdown>
        </div>
        {excerpt.length < content.length && <div className='note'>正文较长，完整内容请查看官网原公告。</div>}
      </div>
    </WikiSheet>
  );
}
