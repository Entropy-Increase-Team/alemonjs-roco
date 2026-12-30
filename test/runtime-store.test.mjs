import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createTestApp } from 'alemonjs/testing';
import { logger } from 'alemonjs';
import { createFileStore } from '@alemonjs/db';
import { readRuntimeStore, writeRuntimeStore } from '../lib/model/runtimeStore.js';
import { storeKeys } from '../lib/constants/storeKeys.js';

test('Redis 原键优先，文件回退使用 db.filesDir，兼容旧数据且不关闭共享连接', async () => {
  const cwd = process.cwd();
  const dir = await mkdtemp(join(tmpdir(), 'roco-db-'));
  const old = { ioRedis: globalThis.ioRedis, logger: globalThis.logger };
  const driver = process.env.ALEMONJS_RUNTIME_STORE_DRIVER;
  const cache = new Map();
  let offline = false;
  let calls = 0;
  let disconnected = false;
  const app = createTestApp({ config: { db: { filesDir: 'custom' } } });
  globalThis.logger = logger;
  globalThis.ioRedis = {
    async get(key) {
      calls++;
      return cache.get(key) ?? null;
    },
    async set(key, payload) {
      calls++;
      if (offline) throw Error('offline');
      cache.set(key, payload);
      return 'OK';
    },
    disconnect() {
      disconnected = true;
    }
  };
  try {
    process.chdir(dir);
    delete process.env.ALEMONJS_RUNTIME_STORE_DRIVER;
    await app.run(async () => {
      const files = createFileStore('alemonjs-roco');
      const key = storeKeys.wegame.users;
      const name = 'wegame-users.json';
      const path = 'runtime-store/' + name;
      const legacy = '.data/' + path;
      const get = () => readRuntimeStore(key, name, {});
      await mkdir('.data/runtime-store', { recursive: true });
      await writeFile(legacy, '{"users":{"old":{}}}');
      assert.deepEqual(await get(), { users: { old: {} } });
      await writeRuntimeStore(key, name, { users: { redis: {} } });
      assert.equal(await files.exists(path), false);
      assert.deepEqual(JSON.parse(cache.get(key)), { users: { redis: {} } });
      assert.deepEqual(await get(), { users: { redis: {} } });

      process.env.ALEMONJS_RUNTIME_STORE_DRIVER = 'file';
      const count = calls;
      await writeRuntimeStore('sample.yaml', 'sample.yaml', { active: true });
      assert.deepEqual(await readRuntimeStore('sample.yaml', 'sample.yaml', {}), { active: true });
      assert.equal(calls, count);
      delete process.env.ALEMONJS_RUNTIME_STORE_DRIVER;

      offline = true;
      await writeRuntimeStore(key, name, { users: { fallback: {} } });
      assert.deepEqual(await get(), { users: { fallback: {} } });
      assert.deepEqual(JSON.parse(await files.readFile(path, 'utf8')), await get());
      assert.equal(await readFile(legacy, 'utf8'), '{"users":{"old":{}}}');
      assert.equal(disconnected, false);
      await Promise.all(Array.from({ length: 10 }, (_, version) => writeRuntimeStore(key, name, { version })));
      assert.deepEqual(await get(), { version: 9 });
      assert.deepEqual((await readdir('custom/alemonjs-roco/runtime-store')).sort(), ['sample.yaml', name]);
      await files.writeFile(path, '{broken');
      await assert.rejects(get(), /存储数据格式异常/);
    });
  } finally {
    await app.dispose();
    process.chdir(cwd);
    Object.assign(globalThis, old);
    if (driver === undefined) delete process.env.ALEMONJS_RUNTIME_STORE_DRIVER;
    else process.env.ALEMONJS_RUNTIME_STORE_DRIVER = driver;
    await rm(dir, { recursive: true, force: true });
  }
});
