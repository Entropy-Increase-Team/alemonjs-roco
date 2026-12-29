import { Format } from 'alemonjs';
type Sender = { send: (payload: { format: ReturnType<typeof Format.create> }) => Promise<unknown> };
export function accepted(result: unknown): boolean {
  if (Array.isArray(result)) return result.some(accepted);
  if (result && typeof result === 'object' && 'code' in result) return result.code === 2000;

  return result === true;
}
export async function reply(message: Sender, text: string | undefined, render?: () => Promise<unknown>, buttons: string[][] = []) {
  const image = render
    ? await Promise.resolve()
        .then(render)
        .catch(() => false)
    : false;
  const valid = Buffer.isBuffer(image) && image.length > 0 && image.length <= 8 * 1024 * 1024;
  const send = (rich: boolean, keyboard = rich) => {
    const format = Format.create();

    if (rich && valid) format.addImage(image);
    else {
      const md = Format.createMarkdown();

      md.addText(text ?? '');
      format.addMarkdown(md);
    }
    if (keyboard && buttons.length) {
      const keys = Format.createButtonGroup();

      buttons.forEach(([label, cmd], i) => {
        if (buttons.length === 13 ? [0, 3, 6, 9, 11].includes(i) : i % 3 === 0) keys.addRow();
        keys.addButton(label, cmd, { type: 'command', autoEnter: true, style: 'blue', rawData: {} });
      });
      format.addButtonGroup(keys);
    }

    return Promise.resolve().then(() => message.send({ format }));
  };

  if (!valid && text === undefined) return false;
  if (valid || buttons.length) {
    const result = await send(true).catch(() => false);

    if (accepted(result)) return true;
    const receipts: unknown[] = Array.isArray(result) ? result : [result];
    const rejected =
      receipts.length > 0 &&
      receipts.every(receipt => {
        const media = (receipt as { media?: { reason?: string; rejectedBeforeDelivery?: boolean } } | null)?.media;

        return media?.reason === 'MESSAGE_COMBINATION_UNSUPPORTED' && media.rejectedBeforeDelivery === true;
      });

    if (valid && buttons.length && rejected && accepted(await send(true, false).catch(() => false))) return true;
  }

  return text === undefined ? false : accepted(await send(false));
}
