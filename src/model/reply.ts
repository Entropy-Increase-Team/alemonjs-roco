import { Format } from 'alemonjs';
type Sender = { send: (payload: { format: ReturnType<typeof Format.create> }) => Promise<unknown> };
export function accepted(result: unknown): boolean {
  if (Array.isArray(result)) return result.some(accepted);
  if (result && typeof result === 'object' && 'code' in result) return result.code === 2000;

  return result === true;
}
type Payload = ReturnType<typeof Format.create>;
export const navigation = [['帮助', '/洛克帮助']];
export const validImage = (image: unknown): image is Buffer => Buffer.isBuffer(image) && image.length > 0 && image.length <= 8 * 1024 * 1024;

// 主动推送和被动回复共用同一降级策略。仅在平台明确未投递时重试无键盘版本。
export function definitelyRejected(result: unknown) {
  const rows = Array.isArray(result) ? result : [result];

  return (
    rows.length > 0 &&
    rows.every(row => row && row.code !== 2000 && (row.media?.rejectedBeforeDelivery === true || ['prepare', 'upload'].includes(row.media?.stage)))
  );
}
export async function dispatchBubble(submit: (format: Payload) => Promise<unknown>, format: Payload, buttons: string[][]) {
  if (!buttons.length) return submit(format);
  const rich = addKeys(Format.create().absorb(format), buttons);
  const result = await submit(rich);
  const receipts = Array.isArray(result) ? result : [result];

  if (
    receipts.length &&
    receipts.every(item => {
      const media = item?.media;

      return item?.code !== 2000 && media?.reason === 'MESSAGE_COMBINATION_UNSUPPORTED' && media.rejectedBeforeDelivery === true;
    })
  )
    return submit(format);

  return result;
}
// 需要区分明确拒收和未知回执的图片、登录码走同一发送入口。
export function submitReply(message: Sender, format: Payload, buttons: string[][]) {
  return dispatchBubble(payload => message.send({ format: payload }), format, buttons).catch(() => undefined);
}

export async function sendNotice(message: Sender, format: Payload, buttons = navigation) {
  const loginRequired = format.value.some(
    part =>
      part.type === 'Markdown' &&
      Array.isArray(part.value) &&
      part.value.some(
        line => line.type === 'MD.text' && typeof line.value === 'string' && line.value.endsWith('当前没有可用的 WeGame 凭证，请私聊机器人登录 WeGame')
      )
  );
  const actions = loginRequired
    ? [
        ['QQ登录', '/wgqq登录 '],
        ['微信登录', '/wgwx登录 '],
        ['账号帮助', '/洛克账号帮助']
      ]
    : buttons;

  return accepted(await submitReply(message, format, actions));
}
export async function reply(message: Sender, text: string | undefined, render?: () => Promise<unknown>, buttons: string[][] = navigation, caption = '') {
  const image = render
    ? await Promise.resolve()
        .then(render)
        .catch(() => false)
    : undefined;
  const keys = buttons.length ? buttons : navigation;

  if (validImage(image)) {
    const format = Format.create();

    format.addImage(image);
    if (caption) format.addText(caption);
    const result = await submitReply(message, format, keys);

    if (accepted(result)) return true;
    if (!definitelyRejected(result)) return false;
  }
  if (caption && !text?.includes(caption)) text = [text, caption].filter(Boolean).join('\n');
  if (!text) return false;
  const format = Format.create();
  const md = Format.createMarkdown();

  md.addText(text);
  format.addMarkdown(md);

  return sendNotice(message, format, keys);
}

export function addKeys(format: ReturnType<typeof Format.create>, buttons: string[][]) {
  const seen = new Set<string>();

  buttons = buttons.filter(([label, cmd]) => {
    if (!label?.trim() || !cmd?.trim() || seen.has(cmd)) return false;
    seen.add(cmd);

    return true;
  });
  const keys = Format.createButtonGroup();
  const size = Math.min(5, Math.max(3, Math.ceil(buttons.length / 5)));

  buttons.slice(0, 25).forEach(([label, cmd], i) => {
    if (buttons.length === 13 ? [0, 3, 6, 9, 11].includes(i) : i % size === 0) keys.addRow();
    keys.addButton(label, cmd, { type: 'command', autoEnter: !cmd.endsWith(' '), style: 'blue', rawData: {} });
  });
  if (buttons.length) format.addButtonGroup(keys);

  return format;
}

export function waiting(message: Sender, text: string) {
  const timer = setTimeout(() => {
    const format = Format.create();

    format.addText(text);
    void sendNotice(message, format, []);
  }, 2000);

  return () => clearTimeout(timer);
}
