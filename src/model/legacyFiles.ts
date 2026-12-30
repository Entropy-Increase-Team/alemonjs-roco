// Only pre-FileStore paths outside the plugin namespace may use native reads.
// Never write here or use these helpers for bundled assets.
import { readFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';

export function readLegacyRuntime(fileName: string) {
  return readFile(join('.data/runtime-store', fileName), 'utf8');
}

export function readLegacyPack(pack: string, file: string) {
  return readFile(join('data/alemonjs-roco/materials', pack, file));
}

export function readLegacySource(base: string, file: string) {
  return readFile(resolve(base, file));
}
