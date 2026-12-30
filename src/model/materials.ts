import { createHash } from 'node:crypto';
import { readLegacyPack, readLegacySource } from './legacyFiles';
import { createFileStore } from '@alemonjs/db';
import type { Pet } from './types';

const packs = ['精灵', '高清'];

type Files = ReturnType<typeof createFileStore>;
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
async function source(files: Files, base: string, path: string) {
  if (!base) throw Error('请先配置 alemonjs-roco.material_source');
  if (base.startsWith('store:')) {
    const dir = base.slice(6).replace(/\/$/, '');

    if (!dir) throw Error('请设置 FileStore 素材源目录');

    return files.readFile(dir + '/' + path);
  }
  if (!base.startsWith('https://')) return readLegacySource(base, path);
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
// Installed files live under the plugin namespace. Only read the previous
// directory when the pack has never been installed or removed in FileStore.
async function current(files: Files, pack: string) {
  const dir = 'materials/' + pack;
  const active = (await files.exists(dir)) ? dir : dir + '.old';
  const read = (await files.exists(active)) ? (file: string) => files.readFile(active + '/' + file) : (file: string) => readLegacyPack(pack, file);
  const data = await read('manifest.json').catch(err => {
    if (err.code !== 'ENOENT') throw err;

    return null;
  });

  return data ? { ...parse(data), read } : null;
}

async function clearPack(files: Files, dir: string) {
  if (!(await files.exists(dir))) return;
  for (const file of await files.readdir(dir)) {
    if (/^(manifest\.json|\d{1,6}\.png)$/.test(file)) await files.unlink(dir + '/' + file);
  }
}

function valid(bytes: Buffer, hash: string) {
  return bytes.length <= 8388608 && bytes.subarray(0, 8).toString('hex') === '89504e470d0a1a0a' && digest(bytes) === hash;
}
export async function manage(action: string, pack: string, base = '') {
  if (!packs.includes(pack)) throw Error('请选择 精灵 或 高清');
  if (pending.has(pack)) throw Error('该素材包正在处理中');
  pending.add(pack);
  const dir = 'materials/' + pack;
  const backup = dir + '.old';
  const tmp = dir + '.tmp';

  try {
    const files = createFileStore('alemonjs-roco');

    // Recover a directory swap interrupted between the two renames.
    if (await files.exists(backup)) {
      if (!(await files.exists(dir))) await files.rename(backup, dir);
      else {
        await files.rename(backup, tmp);
        await clearPack(files, tmp);
      }
    }
    const old = await current(files, pack).catch(err => {
      if (['修复', '卸载'].includes(action)) return null;
      throw err;
    });

    if (action === '卸载') {
      await files.mkdir(dir);
      await clearPack(files, dir);
      await clearPack(files, tmp);

      return pack + '包已卸载';
    }
    if (!action) return pack + '包 ' + (old ? old.version + ' · ' + Object.keys(old.files).length + ' 张' : '未安装');
    if (action === '检查') {
      if (!old) return pack + '包未安装';
      const bad: string[] = [];

      for (const [file, hash] of Object.entries(old.files)) {
        if (
          !(await old.read(file).then(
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
    const manifest = parse(await source(files, base, folder + 'manifest.json'));

    await clearPack(files, tmp);

    try {
      for (const [file, hash] of Object.entries(manifest.files)) {
        let bytes = await old?.read(file).catch(() => null);

        if (!bytes || !valid(bytes, hash)) bytes = await source(files, base, folder + file);
        if (!valid(bytes, hash)) throw Error(file + ' 校验失败');
        await files.writeFile(tmp + '/' + file, bytes);
      }
      await files.writeFile(tmp + '/manifest.json', JSON.stringify(manifest));
      const moved = await files.exists(dir);

      if (moved) await files.rename(dir, backup);
      try {
        await files.rename(tmp, dir);
      } catch (err) {
        if (moved) await files.rename(backup, dir);
        throw err;
      }
      if (moved) await files.rename(backup, tmp);

      return pack + '包' + action + '完成 ' + manifest.version + ' · ' + Object.keys(manifest.files).length + ' 张';
    } finally {
      await clearPack(files, tmp);
    }
  } finally {
    pending.delete(pack);
  }
}
export async function withArtwork(pets: Pet[], detail = false) {
  const result = pets.slice();
  const files = createFileStore('alemonjs-roco');

  for (const pack of detail ? packs : ['精灵']) {
    const manifest = await current(files, pack).catch(() => null);

    if (!manifest) continue;
    for (const [index, pet] of result.entries()) {
      const file = pet.id + '.png';
      const hash = manifest.files[file];

      if (!hash) continue;
      const bytes = await manifest.read(file).catch(() => null);

      if (bytes && valid(bytes, hash)) result[index] = { ...pet, avatar: 'data:image/png;base64,' + bytes.toString('base64') };
    }
  }

  return result;
}
