import { renderSheet, nav, fill } from '@src/model/bubbles';
import { accepted, definitelyRejected, submitReply, sendNotice, validImage } from '@src/model/reply';
import { Format, getCurrentEvent, useMedia, ResultCode } from 'alemonjs';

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

export async function sendLogin(message: Parameters<typeof sendNotice>[0], provider: 'QQ' | '微信', source: string, active = () => true) {
  const text = '请使用另一台设备的' + provider + '扫码登录 WeGame\n确认后会自动同步账号。请勿转发二维码。';
  const normalized = normalizeImageValue(source);
  const raw = normalized.replace(/^base64:\/\//, '');
  const format = Format.create();

  const event = getCurrentEvent();
  let picture: Buffer | string = normalized;
  let caption = text;

  if (/^(?:iVBOR|\/9j\/|R0lGOD)[a-zA-Z0-9+/=]+$/.test(raw)) {
    const original = Buffer.from(raw, 'base64');

    if (!validImage(original)) throw new Error('登录二维码过大或为空，请重新登录。');
    const mime = raw.startsWith('iVBOR') ? 'png' : raw.startsWith('R0l') ? 'gif' : 'jpeg';
    const image = await renderSheet(provider === 'QQ' ? 'QQ登录' : '微信登录', text, 'data:image/' + mime + ';base64,' + raw).catch(() => false);

    if (validImage(image)) {
      picture = image;
      caption = '';
    } else picture = original;
  }
  if (!active()) return false;
  if (event?.Platform === 'qq-bot') {
    const [media] = useMedia(event);
    const input = Buffer.isBuffer(picture) ? { data: picture.toString('base64') } : normalized.startsWith('base64://') ? { data: raw } : { url: normalized };
    const upload = await media.upload({ type: 'image', usage: 'message', ...input }).catch(() => null);

    if (!active()) return false;
    if (upload?.code !== ResultCode.Ok || !upload.data) {
      await sendNotice(message, buildTextFormat('二维码上传失败，请重新登录。'), [fill('重新登录', provider === 'QQ' ? '/wgqq登录' : '/wgwx登录')]);

      return false;
    }
    format.addImage(upload.data);
  } else format.addImage(picture);
  if (caption) format.addText(caption);
  const other = provider === 'QQ' ? fill('微信登录', '/wgwx登录') : fill('QQ登录', '/wgqq登录');

  const buttons = [other, ...nav('绑定列表', '账号帮助')];
  const receipt = await submitReply(message, format, buttons, active);

  if (accepted(receipt)) return true;
  if (active() && definitelyRejected(receipt)) {
    const retry = fill('重新登录', provider === 'QQ' ? '/wgqq登录' : '/wgwx登录');

    await sendNotice(message, buildTextFormat('二维码发送失败，请重新登录。'), [retry, ...buttons]);
  }

  return false;
}

const loginSessions = new Set<string>();

export function beginLogin(key: string) {
  if (!key || loginSessions.has(key)) return;
  loginSessions.add(key);

  let open = true;

  return Object.assign(
    () => {
      if (open) loginSessions.delete(key);
      open = false;
    },
    { active: () => open && loginSessions.has(key) }
  );
}
