import { createHash } from 'node:crypto';
import { readFile, writeFile, mkdir, mkdtemp, rename, rm } from 'node:fs/promises';
import { resolve, join } from 'node:path';
import type { Pet } from './types';

const packs = ['精灵', '高清'];
const root = () => resolve('data/alemonjs-roco/materials');
const pending = new Set<string>();

type Manifest = { version: string; files: Record<string, string> };
const digest = (bytes: Buffer) => createHash('sha256').update(bytes).digest('hex');

function parse(bytes: Buffer): Manifest {
  const m = JSON.parse(bytes.toString());

  if (typeof m?.version !== 'string' || !/^[\w.-]{1,48}$/.test(m.version) || !m.files || typeof m.files !== 'object' || Array.isArray(m.files))
    throw Error('素材清单格式错误');
  const entries = Object.entries(m.files);

  if (
    !entries.length ||
    entries.length > 500 ||
    entries.some(([file, hash]) => !/^\d{1,6}\.png$/.test(file) || typeof hash !== 'string' || !/^[a-f0-9]{64}$/.test(hash))
  )
    throw Error('素材文件名或校验值无效');

  return m;
}
async function source(base: string, path: string) {
  if (!base) throw Error('请先配置 alemonjs-roco.material_source');
  if (!base.startsWith('https://')) return readFile(resolve(base, path));
  const res = await fetch(base.replace(/\/$/, '') + '/' + path, { redirect: 'error', signal: AbortSignal.timeout(20000) });

  if (!res.ok || !res.body) throw Error('素材下载失败 HTTP ' + res.status);
  const parts: Buffer[] = [];
  let size = 0;

  for await (const part of res.body) {
    size += part.length;
    if (size > 8 * 1024 * 1024) throw Error('单个素材超过 8 MB');
    parts.push(Buffer.from(part));
  }

  return Buffer.concat(parts);
}
async function current(dir: string) {
  const data = await readFile(join(dir, 'manifest.json')).catch(err => {
    if (err.code !== 'ENOENT') throw err;

    return null;
  });

  return data ? parse(data) : null;
}
function valid(bytes: Buffer, hash: string) {
  return bytes.length <= 8388608 && bytes.subarray(0, 8).toString('hex') === '89504e470d0a1a0a' && digest(bytes) === hash;
}
export async function manage(action: string, pack: string, base = '') {
  if (!packs.includes(pack)) throw Error('请选择 精灵 或 高清');
  if (pending.has(pack)) throw Error('该素材包正在处理中');
  pending.add(pack);
  const dir = join(root(), pack);
  const backup = dir + '.old';

  try {
    if (['安装', '更新', '修复'].includes(action)) await mkdir(root(), { recursive: true });
    const old = await current(dir).catch(err => {
      if (['修复', '卸载'].includes(action)) return null;
      throw err;
    });

    if (action === '卸载') {
      await rm(dir, { recursive: true, force: true });

      return pack + '包已卸载';
    }
    if (!action) return pack + '包 ' + (old ? old.version + ' · ' + Object.keys(old.files).length + ' 张' : '未安装');
    if (action === '检查') {
      if (!old) return pack + '包未安装';
      const bad: string[] = [];

      for (const [file, hash] of Object.entries(old.files)) {
        if (
          !(await readFile(join(dir, file)).then(
            b => valid(b, hash),
            () => false
          ))
        )
          bad.push(file);
      }

      return pack + '包' + (bad.length ? '异常 ' + bad.length + ' 张 ' + bad.slice(0, 5).join('、') : '校验通过');
    }
    if (!['安装', '更新', '修复'].includes(action)) throw Error('未知操作');
    if (action === '安装' && old) return pack + '包已安装，请使用更新素材';
    const folder = pack === '精灵' ? 'pets/' : 'hd/';
    const manifest = parse(await source(base, folder + 'manifest.json'));
    const tmp = await mkdtemp(dir + '.tmp-');

    try {
      for (const [file, hash] of Object.entries(manifest.files)) {
        let bytes = await readFile(join(dir, file)).catch(() => null);

        if (!bytes || !valid(bytes, hash)) bytes = await source(base, folder + file);
        if (!valid(bytes, hash)) throw Error(file + ' 校验失败');
        await writeFile(join(tmp, file), bytes);
      }
      await writeFile(join(tmp, 'manifest.json'), JSON.stringify(manifest));
      await rm(backup, { recursive: true, force: true });
      const moved = await rename(dir, backup).then(
        () => true,
        err => {
          if (err.code !== 'ENOENT') throw err;

          return false;
        }
      );

      try {
        await rename(tmp, dir);
      } catch (err) {
        if (moved) await rename(backup, dir);
        throw err;
      }
      if (moved) await rm(backup, { recursive: true, force: true });

      return pack + '包' + action + '完成 ' + manifest.version + ' · ' + Object.keys(manifest.files).length + ' 张';
    } finally {
      await rm(tmp, { recursive: true, force: true });
    }
  } finally {
    pending.delete(pack);
  }
}
export async function withArtwork(pets: Pet[], detail = false) {
  const result = pets.slice();

  for (const pack of detail ? packs : ['精灵']) {
    const dir = join(root(), pack);
    const manifest = await current(dir).catch(() => null);

    if (!manifest) continue;
    for (const [index, pet] of result.entries()) {
      const file = pet.id + '.png';
      const hash = manifest.files[file];

      if (!hash) continue;
      const bytes = await readFile(join(dir, file)).catch(() => null);

      if (bytes && valid(bytes, hash)) result[index] = { ...pet, avatar: 'data:image/png;base64,' + bytes.toString('base64') };
    }
  }

  return result;
}
