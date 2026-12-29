import data from './rocom/Pets.json';

export const normalizeName = (name: string) => name.normalize('NFKC').trim().toLowerCase();
type Species = {
  id: number;
  name: string;
  form: string;
  implemented: boolean;
  localized: { zh: { name: string } };
  main_type: { localized: { zh: string } } | null;
  sub_type: { localized: { zh: string } } | null;
  base_hp: number;
  base_phy_atk: number;
  base_mag_atk: number;
  base_phy_def: number;
  base_mag_def: number;
  base_spd: number;
  [key: string]: unknown;
};
export const species: Species[] = data as Species[];
export const speciesName = (s: Species) => s.localized?.zh?.name || s.name;
export const forms = new Map<string, Species[]>();
export const bySourceId = new Map<number, Species>();
const priority = (s: Species) => Number(!s.implemented) * 4 + Number(s.form !== 'default') * 2 + Number(!s.base_hp);

for (const s of species) {
  const key = normalizeName(speciesName(s));
  const group = forms.get(key) ?? [];

  group.push(s);
  group.sort((a, b) => priority(a) - priority(b) || a.id - b.id);
  forms.set(key, group);
  bySourceId.set(s.id, s);
}
export function exactSpecies(input: string) {
  const key = normalizeName(input);

  return bySourceId.get(Number(key)) ?? forms.get(key)?.[0] ?? species.find(s => normalizeName(s.name) === key);
}
