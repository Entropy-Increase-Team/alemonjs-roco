import { readLegacyRuntime } from "./legacyFiles.js";
import { getStoreKeyFormat } from "../constants/storeKeys.js";
import { serialQueue } from "./tasks.js";
import { randomUUID } from "node:crypto";
import { createFileStore, getIoRedis } from "@alemonjs/db";
import YAML from "yaml";

// src/model/runtimeStore.ts
const fileQueue = serialQueue();
const openFiles = () => createFileStore("alemonjs-roco");
let redisDisabled = false;
function useRedis() {
	return !redisDisabled && process.env.ALEMONJS_RUNTIME_STORE_DRIVER !== "file";
}
function disableRedis(key) {
	if (redisDisabled) return;
	redisDisabled = true;
	logger.warn(`[runtime-store] Redis 不可用，已切换为文件存储：${key}`);
}
function inferStoreFormat(key, fileName) {
	if (key) return getStoreKeyFormat(key);
	return fileName.endsWith(".yaml") ? "yaml" : "json";
}
function deserialize(content, format, source) {
	try {
		const value = format === "yaml" ? YAML.parse(content) : JSON.parse(content);
		if (value !== null && value !== void 0) return value;
	} catch {}
	throw Error("存储数据格式异常，请检查 " + source);
}
async function readFallback(fileName) {
	const files = openFiles();
	try {
		return await files.readFile("runtime-store/" + fileName, "utf8");
	} catch (error) {
		if (error.code !== "ENOENT") throw error;
	}
	try {
		return await readLegacyRuntime(fileName);
	} catch (error) {
		if (error.code !== "ENOENT") throw error;
		return;
	}
}
async function writeFallback(fileName, payload) {
	const files = openFiles();
	const path = "runtime-store/" + fileName;
	const temporary = path + "." + randomUUID() + ".tmp";
	try {
		await files.writeFile(temporary, payload);
		await files.rename(temporary, path);
	} catch (error) {
		await files.unlink(temporary).catch(() => void 0);
		throw error;
	}
}
async function readRuntimeStore(key, fileName, defaultValue) {
	const format = inferStoreFormat(key, fileName);
	if (useRedis()) {
		let raw = null;
		try {
			raw = await getIoRedis().get(key);
		} catch {
			disableRedis(key);
		}
		if (raw !== null) return deserialize(raw, format, key);
	}
	const raw = await fileQueue(() => readFallback(fileName));
	return raw === void 0 ? defaultValue : deserialize(raw, format, fileName);
}
async function writeRuntimeStore(key, fileName, value) {
	const payload = inferStoreFormat(key, fileName) === "yaml" ? YAML.stringify(value) : JSON.stringify(value, null, 2);
	if (useRedis()) try {
		await getIoRedis().set(key, payload);
		return;
	} catch {
		disableRedis(key);
	}
	await fileQueue(() => writeFallback(fileName, payload));
}

export { readRuntimeStore, writeRuntimeStore };