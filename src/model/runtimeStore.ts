import { randomUUID } from 'node:crypto';
import fs from 'node:fs';
import { getIoRedis } from '@alemonjs/db';
import { getStoreKeyFormat, type StoreKeyFormat } from '@src/constants/storeKeys';
import YAML from 'yaml';

const runtimeStoreRoot = '.data/runtime-store';
const fallbackDir = runtimeStoreRoot;
let redisDisabledReason = '';
let redisFailureLogged = false;

function getRuntimeStoreFilePath(fileName: string): string {
  return `${runtimeStoreRoot}/${fileName}`;
}

function normalizeText(value: unknown): string {
  return String(value ?? '').trim();
}

function disableRedis(reason: unknown): void {
  if (redisDisabledReason) {
    return;
  }

  redisDisabledReason = normalizeText(reason) || 'unknown';

  try {
    const redis = getIoRedis();

    redis.disconnect();
  } catch {
    // ignore disconnect failures during fallback downgrade
  }

  if (!redisFailureLogged) {
    logger.warn(`[runtime-store] Redis 不可用，已切换为文件存储：${redisDisabledReason}`);
    redisFailureLogged = true;
  }
}

function probeRedisConnection(): boolean {
  if (process.env.ALEMONJS_RUNTIME_STORE_DRIVER === 'file') {
    disableRedis('环境变量指定 file 模式');

    return false;
  }

  if (redisDisabledReason) {
    return false;
  }

  return true;
}

function inferStoreFormat(key: string, fileName: string): StoreKeyFormat {
  if (key) {
    return getStoreKeyFormat(key);
  }

  return fileName.endsWith('.yaml') ? 'yaml' : 'json';
}

function deserializeStoreValue<T>(content: string, format: StoreKeyFormat, defaultValue: T): T {
  try {
    if (format === 'yaml') {
      const parsed = YAML.parse(content);

      return (parsed ?? defaultValue) as T;
    }

    return JSON.parse(content) as T;
  } catch {
    return defaultValue;
  }
}

function serializeStoreValue<T>(value: T, format: StoreKeyFormat): string {
  return format === 'yaml' ? YAML.stringify(value) : JSON.stringify(value, null, 2);
}

function readStructuredFile<T>(filePath: string, defaultValue: T, format: StoreKeyFormat): T {
  if (!fs.existsSync(filePath)) {
    return defaultValue;
  }

  try {
    return deserializeStoreValue(fs.readFileSync(filePath, 'utf8'), format, defaultValue);
  } catch {
    return defaultValue;
  }
}

function readFallbackFile<T>(key: string, fileName: string, defaultValue: T): T {
  return readStructuredFile(getRuntimeStoreFilePath(fileName), defaultValue, inferStoreFormat(key, fileName));
}

function writeFallbackFile<T>(key: string, fileName: string, value: T): void {
  const filePath = getRuntimeStoreFilePath(fileName);

  fs.mkdirSync(fallbackDir, { recursive: true });
  const temporary = filePath + '.' + randomUUID() + '.tmp';

  try {
    fs.writeFileSync(temporary, serializeStoreValue(value, inferStoreFormat(key, fileName)), { encoding: 'utf8', mode: 0o600, flag: 'wx' });
    fs.renameSync(temporary, filePath);
  } finally {
    if (fs.existsSync(temporary)) fs.unlinkSync(temporary);
  }
}

async function getRedisValue(key: string): Promise<string | null> {
  if (redisDisabledReason) {
    return null;
  }

  if (!probeRedisConnection()) {
    return null;
  }

  try {
    const redis = getIoRedis();

    return await redis.get(key);
  } catch (error) {
    disableRedis(`${key} ${error instanceof Error ? error.message : error}`);

    return null;
  }
}

async function setRedisValue(key: string, value: string): Promise<boolean> {
  if (redisDisabledReason) {
    return false;
  }

  if (!probeRedisConnection()) {
    return false;
  }

  try {
    const redis = getIoRedis();

    await redis.set(key, value);

    return true;
  } catch (error) {
    disableRedis(`${key} ${error instanceof Error ? error.message : error}`);

    return false;
  }
}

export async function readRuntimeStore<T>(key: string, fileName: string, defaultValue: T): Promise<T> {
  const redisValue = await getRedisValue(key);
  const format = inferStoreFormat(key, fileName);

  if (redisValue) {
    try {
      return deserializeStoreValue(redisValue, format, defaultValue);
    } catch {
      logger.warn(`[runtime-store] Redis 数据格式不合法，改用文件回退：${key}`);
    }
  }

  const fallbackValue = readFallbackFile(key, fileName, defaultValue);

  if (JSON.stringify(fallbackValue) !== JSON.stringify(defaultValue)) {
    return fallbackValue;
  }

  return defaultValue;
}

export async function writeRuntimeStore<T>(key: string, fileName: string, value: T): Promise<void> {
  const payload = serializeStoreValue(value, inferStoreFormat(key, fileName));
  const stored = await setRedisValue(key, payload);

  if (stored) {
    return;
  }

  writeFallbackFile(key, fileName, value);
}
