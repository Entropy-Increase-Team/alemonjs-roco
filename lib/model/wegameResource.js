import { rocomDefaultConfigData } from "../data/rocom/defaults.js";
import { wegameDefaultConfigData } from "../data/wegame/defaults.js";
import { getConfigValue } from "alemonjs";

// src/model/wegameResource.ts
const appConfigNamespace = "alemonjs-roco";
function readAppUserConfig() {
	const config = getConfigValue()[appConfigNamespace];
	if (!config || typeof config !== "object" || Array.isArray(config)) return {};
	return config;
}
function getWeGameCoreConfigSource() {
	return `alemon.config.yaml -> ${appConfigNamespace}.wegame`;
}
function getRocomConfigSource() {
	return `alemon.config.yaml -> ${appConfigNamespace}`;
}
function readWeGameCoreConfig() {
	return Promise.resolve(deepMerge(wegameDefaultConfigData, readAppUserConfig()));
}
function readRocomConfig() {
	return Promise.resolve(deepMerge(rocomDefaultConfigData, readAppUserConfig()));
}
function readRocomHelpConfig() {
	const appConfig = readAppUserConfig();
	const rocomHelpConfig = appConfig.rocom_help ?? appConfig.rocomHelp;
	if (!rocomHelpConfig || typeof rocomHelpConfig !== "object" || Array.isArray(rocomHelpConfig)) return Promise.resolve({});
	return Promise.resolve(rocomHelpConfig);
}
function deepMerge(base, override) {
	const result = { ...base };
	for (const [key, value] of Object.entries(override)) {
		if (value && typeof value === "object" && !Array.isArray(value) && result[key] && typeof result[key] === "object" && !Array.isArray(result[key])) {
			result[key] = deepMerge(result[key], value);
			continue;
		}
		result[key] = value;
	}
	return result;
}

export { getRocomConfigSource, getWeGameCoreConfigSource, readRocomConfig, readRocomHelpConfig, readWeGameCoreConfig };