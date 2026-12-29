import { sendAt } from 'cron';
import { singleFlight } from './tasks';
type Health = { cron: string; last: string; failure: string; pending: number; active: boolean };
const jobs = new Map<string, Health>();

export class DeliveryError extends Error {
  constructor(
    readonly pending: number,
    readonly queries: number
  ) {
    super('订阅异常');
  }
}
export function monitor(name: string, cron: string, task: () => Promise<void>) {
  const state: Health = { cron, last: '', failure: '', pending: 0, active: false };

  jobs.set(name, state);

  return singleFlight(async () => {
    state.active = true;
    try {
      await task();
      state.last = new Date().toISOString();
      state.failure = '';
      state.pending = 0;
    } catch (error) {
      if (error instanceof DeliveryError) {
        state.pending = error.pending;
        state.failure = [error.queries ? '读取失败 ' + error.queries + ' 项' : '', error.pending ? '发送未确认' : ''].filter(Boolean).join('，');
      } else state.failure = '数据请求或存储异常';
      logger.warn('[rocom] ' + name + '：' + state.failure);
    } finally {
      state.active = false;
    }
  });
}
export function monitorText() {
  const lines = ['运行诊断 · 本次启动以来'];

  for (const [name, state] of jobs) {
    const next = sendAt(state.cron).toFormat('yyyy-MM-dd HH:mm:ss ZZZZ');

    lines.push(
      [name + (state.active ? '（运行中）' : ''), '最近成功 ' + (state.last || '暂无'), '下次 ' + next, '待补发 ' + state.pending, state.failure]
        .filter(Boolean)
        .join('\n')
    );
  }

  return lines.join('\n\n');
}
