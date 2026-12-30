import { dispatchBubble } from './reply';
import { Format, getConfigValue, MessageDirect } from 'alemonjs';

type Target = { bot: string; target: string; private: boolean; platform?: string; destination?: string };

function legacyQQ(bot: string) {
  const config = getConfigValue<Record<string, { app_id?: string; bots?: Record<string, unknown> }>>();

  return ['qq-bot', '@alemonjs/qq-bot'].some(key => {
    const section = config?.[key];

    return !!bot && (String(section?.app_id ?? '') === bot || Object.hasOwn(section?.bots ?? {}, bot));
  });
}

// 存储键仍用原会话 ID，只在主动发送时转换 QQ 地址。
export function deliveryAddress(scope: Target) {
  const { bot, platform, target, destination } = scope;

  if (platform ? platform !== 'qq-bot' && platform !== '@alemonjs/qq-bot' : !legacyQQ(bot)) return target;
  const allowed = scope.private ? /^(C2C|DIRECT):.+$/ : /^(GROUP|GUILD):.+$/;

  if (allowed.test(target)) return target;
  if (destination && allowed.test(destination)) {
    if (destination.startsWith('GUILD:')) return 'GUILD:' + target;
    if (destination.endsWith(':' + target)) return destination;
  }

  return (scope.private ? 'C2C:' : 'GROUP:') + target;
}

export function sendDirect(scope: Target, format: ReturnType<typeof Format.create>, buttons: string[][] = []) {
  const direct = MessageDirect.create();
  const BotId = scope.bot;
  const address = deliveryAddress(scope);

  const submit = (format: ReturnType<typeof Format.create>) =>
    scope.private ? direct.sendToUser({ OpenID: address, BotId, format }) : direct.sendToChannel({ SpaceId: address, BotId, format });

  return dispatchBubble(submit, format, buttons);
}
