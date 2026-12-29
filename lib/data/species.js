import Pets_default from "./rocom/Pets.js";

// src/data/species.ts
const normalizeName = (name) => name.normalize("NFKC").trim().toLowerCase();
const species = Pets_default;
const speciesName = (s) => s.localized?.zh?.name || s.name;
const forms = /* @__PURE__ */ new Map();
const bySourceId = /* @__PURE__ */ new Map();
const priority = (s) => Number(!s.implemented) * 4 + Number(s.form !== "default") * 2 + Number(!s.base_hp);
for (const s of species) {
	const key = normalizeName(speciesName(s));
	const group = forms.get(key) ?? [];
	group.push(s);
	group.sort((a, b) => priority(a) - priority(b) || a.id - b.id);
	forms.set(key, group);
	bySourceId.set(s.id, s);
}
function exactSpecies(input) {
	const key = normalizeName(input);
	return bySourceId.get(Number(key)) ?? forms.get(key)?.[0] ?? species.find((s) => normalizeName(s.name) === key);
}

export { bySourceId, exactSpecies, forms, normalizeName, species, speciesName };