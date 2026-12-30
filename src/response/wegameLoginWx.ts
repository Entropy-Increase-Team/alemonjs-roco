import { nav, sendNotice } from '@src/model/bubbles';
import {
  buildWeGameLoginSuccessText,
  createWeGameLogin,
  getWeGameUserContext,
  pickActiveBinding,
  syncWeGameBindings,
  waitWeGameLogin
} from '@src/model/wegameAccount';
import { beginLogin, buildTextFormat, sendLogin, getLoginStatusText } from '@src/response/wegameResponseShared';
import { useEvent, useMessage } from 'alemonjs';

export default async () => {
  const [event] = useEvent({
    selects: ['private.message.create', 'message.create', 'interaction.create', 'private.interaction.create']
  });
  const [message] = useMessage();

  if (!String(event.current.name).startsWith('private.')) {
    await sendNotice(message, buildTextFormat('为保护账号，请私聊机器人发送 /wgqq登录 或 /wgwx登录。'), nav('账号帮助'));

    return;
  }
  const context = getWeGameUserContext(event);
  const release = beginLogin(context.userIdentifier);

  if (!release) {
    await sendNotice(message, buildTextFormat('已有登录正在进行，请完成扫码或等待本次登录过期。'), nav('账号帮助'));

    return;
  }

  try {
    const qrData = await createWeGameLogin(context.userIdentifier, 'wechat');
    const frameworkToken = qrData.frameworkToken?.trim();
    const qrImage = qrData.qr_image?.trim();

    if (!frameworkToken || !qrImage) {
      throw new Error('接口未返回完整二维码信息');
    }

    if (!(await sendLogin(message, '微信', qrImage, release.active))) return;

    const credential = await waitWeGameLogin(context.userIdentifier, context.userKey, 'wechat', frameworkToken, {
      onStatusChange: async status => {
        if (status === 'scanned') {
          await sendNotice(message, buildTextFormat(`微信二维码状态：${getLoginStatusText(status)}。`), nav('账号帮助', '绑定列表'));
        }
      }
    });
    const bindings = await syncWeGameBindings(context);
    const active = pickActiveBinding(bindings);

    await sendNotice(message, buildTextFormat(buildWeGameLoginSuccessText(active, credential)), nav('档案', '家园', '精灵列表', '绑定列表'));
  } catch (error) {
    await sendNotice(message, buildTextFormat(error instanceof Error ? error.message : 'WeGame 账号操作失败'), [
      ['QQ登录', '/wgqq登录 '],
      ['微信登录', '/wgwx登录 '],
      ...nav('账号诊断', '账号帮助')
    ]);
  } finally {
    release();
  }
};
