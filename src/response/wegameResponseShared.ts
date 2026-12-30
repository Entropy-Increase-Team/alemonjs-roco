import { renderSheet, nav, fill } from '@src/model/bubbles';
import { sendNotice, validImage } from '@src/model/reply';
import { Format } from 'alemonjs';

export function buildTextFormat(text: string) {
  const format = Format.create();
  const md = Format.createMarkdown();

  md.addText(text);
  format.addMarkdown(md);

  return format;
}

function normalizeImageValue(image: string): string {
  const value = String(image ?? '').trim();

  if (!value) {
    return value;
  }

  const dataUrlMatch = value.match(/^data:image\/[a-zA-Z0-9.+-]+;base64,(.+)$/u);

  if (dataUrlMatch?.[1]) {
    return `base64://${dataUrlMatch[1]}`;
  }

  return value;
}

export function buildTextImageFormat(text: string, image: string) {
  const format = buildTextFormat(text);

  format.addImage(normalizeImageValue(image));

  return format;
}

export function getLoginStatusText(status: string) {
  if (status === 'pending') {
    return '等待扫码';
  }

  if (status === 'scanned') {
    return '已扫码，等待手机确认';
  }

  if (status === 'processing') {
    return '已确认，正在换取 WeGame 凭证';
  }

  if (status === 'done') {
    return '登录成功';
  }

  if (status === 'expired') {
    return '二维码已过期';
  }

  return status || '状态未知';
}

export function extractAccountIndex(raw: string, usage: string): number {
  const value = String(raw ?? '').trim();

  if (!/^\d+$/u.test(value)) {
    throw new Error(`格式：${usage}`);
  }

  return Number(value);
}

export async function sendLogin(message: Parameters<typeof sendNotice>[0], provider: 'QQ' | '微信', source: string) {
  const text = '请使用另一台设备的' + provider + '扫码登录 WeGame\n确认后会自动同步账号。请勿转发二维码。';
  const normalized = normalizeImageValue(source);
  const raw = normalized.replace(/^base64:\/\//, '');
  const format = Format.create();

  if (/^(?:iVBOR|\/9j\/|R0lGOD)[a-zA-Z0-9+/=]+$/.test(raw)) {
    const mime = raw.startsWith('iVBOR') ? 'png' : raw.startsWith('R0l') ? 'gif' : 'jpeg';
    const image = await renderSheet(provider === 'QQ' ? 'QQ登录' : '微信登录', text, 'data:image/' + mime + ';base64,' + raw).catch(() => false);

    format.addImage(validImage(image) ? image : Buffer.from(raw, 'base64'));
  } else format.absorb(buildTextImageFormat(text, source));
  const other = provider === 'QQ' ? fill('微信登录', '/wgwx登录') : fill('QQ登录', '/wgqq登录');

  return sendNotice(message, format, [other, ...nav('账号列表', '账号帮助')]);
}

const loginSessions = new Set<string>();

export function beginLogin(key: string) {
  if (!key || loginSessions.has(key)) return;
  loginSessions.add(key);

  return () => loginSessions.delete(key);
}
