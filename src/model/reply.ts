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
export async function sendNotice(message: Sender, format: Payload, buttons = navigation) {
  return accepted(await dispatchBubble(payload => message.send({ format: payload }), format, buttons).catch(() => false));
}
export async function reply(message: Sender, text: string | undefined, render?: () => Promise<unknown>, buttons: string[][] = navigation) {
  const image = render
    ? await Promise.resolve()
        .then(render)
        .catch(() => false)
    : undefined;
  const keys = buttons.length ? buttons : navigation;

  if (validImage(image)) {
    const format = Format.create();

    format.addImage(image);
    const result = await dispatchBubble(payload => message.send({ format: payload }), format, keys).catch(() => undefined);

    if (accepted(result)) return true;
    if (!definitelyRejected(result)) return false;
  }
  if (!text) return false;
  const format = Format.create();
  const md = Format.createMarkdown();

  md.addText(text);
  format.addMarkdown(md);

  return sendNotice(message, format, keys);
}

export function addKeys(format: ReturnType<typeof Format.create>, buttons: string[][]) {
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
