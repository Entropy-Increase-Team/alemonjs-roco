import { readFile } from "node:fs/promises";
import { join, resolve } from "node:path";

// src/model/legacyFiles.ts
function readLegacyRuntime(fileName) {
	return readFile(join(".data/runtime-store", fileName), "utf8");
}
function readLegacyPack(pack, file) {
	return readFile(join("data/alemonjs-roco/materials", pack, file));
}
function readLegacySource(base, file) {
	return readFile(resolve(base, file));
}

export { readLegacyPack, readLegacyRuntime, readLegacySource };