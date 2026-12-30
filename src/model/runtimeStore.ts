import { randomUUID } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { createFileStore, getIoRedis } from '@alemonjs/db';
import { getStoreKeyFormat, type StoreKeyFormat } from '@src/constants/storeKeys';
import { serialQueue } from './tasks';
import YAML from 'yaml';

const fileQueue = serialQueue();
const openFiles = () => createFileStore('alemonjs-roco');
let redisDisabled = false;

function useRedis() {
  return !redisDisabled && process.env.ALEMONJS_RUNTIME_STORE_DRIVER !== 'file';
}

function disableRedis(key: string) {
  if (redisDisabled) return;
  // getIoRedis() returns a shared client. Only downgrade this plugin.
  redisDisabled = true;
  logger.warn(`[runtime-store] Redis 不可用，已切换为文件存储：${key}`);
}

function inferStoreFormat(key: string, fileName: string): StoreKeyFormat {
  if (key) return getStoreKeyFormat(key);

  return fileName.endsWith('.yaml') ? 'yaml' : 'json';
}

function deserialize<T>(content: string, format: StoreKeyFormat, source: string): T {
  try {
    const value = format === 'yaml' ? YAML.parse(content) : JSON.parse(content);

    if (value !== null && value !== undefined) return value as T;
  } catch {
    // Parser errors may include credentials. Never log the payload.
  }
  throw Error('存储数据格式异常，请检查 ' + source);
}

async function readFallback(fileName: string): Promise<string | undefined> {
  const files = openFiles();

  try {
    return await files.readFile('runtime-store/' + fileName, 'utf8');
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error;
  }

  // The previous directory is outside FileStore's namespace. Read it only on a miss.
  try {
    return await readFile('.data/runtime-store/' + fileName, 'utf8');
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error;

    return undefined;
  }
}

async function writeFallback(fileName: string, payload: string) {
  const files = openFiles();
  const path = 'runtime-store/' + fileName;
  const temporary = path + '.' + randomUUID() + '.tmp';

  try {
    await files.writeFile(temporary, payload);
    await files.rename(temporary, path);
  } catch (error) {
    await files.unlink(temporary).catch(() => undefined);
    throw error;
  }
}

export async function readRuntimeStore<T>(key: string, fileName: string, defaultValue: T): Promise<T> {
  const format = inferStoreFormat(key, fileName);

  if (useRedis()) {
    let raw: string | null = null;

    try {
      raw = await getIoRedis().get(key);
    } catch {
      disableRedis(key);
    }
    if (raw !== null) return deserialize<T>(raw, format, key);
  }

  const raw = await fileQueue(() => readFallback(fileName));

  return raw === undefined ? defaultValue : deserialize<T>(raw, format, fileName);
}

export async function writeRuntimeStore<T>(key: string, fileName: string, value: T): Promise<void> {
  const payload = inferStoreFormat(key, fileName) === 'yaml' ? YAML.stringify(value) : JSON.stringify(value, null, 2);

  if (useRedis()) {
    try {
      await getIoRedis().set(key, payload);

      return;
    } catch {
      disableRedis(key);
    }
  }
  await fileQueue(() => writeFallback(fileName, payload));
}
