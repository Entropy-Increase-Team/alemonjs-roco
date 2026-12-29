import metaData from './rocom/pet_meta.json';
import skillData from './rocom/skill_list.json';
import { forms, bySourceId, exactSpecies, normalizeName, speciesName } from './species';
import type { Pet } from '@src/model/types';
import { petList1 } from './pets1';
import { petList10 } from './pets10';
import { petList2 } from './pets2';
import { petList3 } from './pets3';
import { petList4 } from './pets4';
import { petList5 } from './pets5';
import { petList6 } from './pets6';
import { petList7 } from './pets7';
import { petList8 } from './pets8';
import { petList9 } from './pets9';

/** 全部宠物列表 */
export const allPets: Pet[] = [
  ...petList1,
  ...petList2,
  ...petList3,
  ...petList4,
  ...petList5,
  ...petList6,
  ...petList7,
  ...petList8,
  ...petList9,
  ...petList10
];

const local = new Map(allPets.map(p => [normalizeName(p.name), p]));

const metadata: Record<string, { name: string; feature?: { name?: string; desc?: string }; skill_families?: Record<string, string> }> = metaData;
const skillsById: Record<string, { name: string; desc: string; power: string; cost: string }> = skillData;

function linkedSkills(mapping: Record<string, string>, existing: Pet['skills']) {
  const rows = existing.slice();
  const seen = new Set(rows.map(row => row.name));

  for (const [id, element] of Object.entries(mapping)) {
    const skill = skillsById[id];

    if (!skill?.name || seen.has(skill.name)) continue;
    const cost = Number(String(skill.cost).split(';')[0]);
    const power = Number(String(skill.power).split(';')[0]);

    if (!Number.isFinite(cost) || !Number.isFinite(power)) continue;
    const variable = /;/.test(String(skill.cost) + String(skill.power));

    rows.push({ name: skill.name, element, type: variable ? '动态数值（基础值）' : '关联技能', cost, power, desc: skill.desc ?? '' });
    seen.add(skill.name);
  }

  return rows;
}
function fromSource(s: NonNullable<ReturnType<typeof exactSpecies>>): Pet {
  const name = speciesName(s);
  const key = normalizeName(name);
  const group = forms.get(key) ?? [];
  const entry = group[0] === s ? local.get(key) : undefined;
  const meta = metadata[s.id]?.name === name ? metadata[s.id] : undefined;
  const elements = [s.main_type?.localized.zh, s.sub_type?.localized.zh].filter((e): e is string => !!e);

  return {
    ...(entry ?? {
      id: s.id,
      name,
      element: elements.length ? elements : ['未知'],
      hp: s.base_hp,
      atk: s.base_phy_atk,
      mat: s.base_mag_atk,
      def: s.base_phy_def,
      mdf: s.base_mag_def,
      spd: s.base_spd,
      trait: { name: meta?.feature?.name ?? '', desc: meta?.feature?.desc ?? '' }
    }),
    skills: linkedSkills(meta?.skill_families ?? {}, entry?.skills ?? []),
    sourceId: s.id,
    form: s.form,
    implemented: s.implemented,
    variants: group.map(row => row.id)
  };
}
export const catalog: Pet[] = [
  ...allPets.map(p => {
    const s = forms.get(normalizeName(p.name))?.[0];

    return s ? fromSource(s) : p;
  }),
  ...Array.from(forms.entries())
    .filter(([key]) => !local.has(key))
    .map(([, group]) => fromSource(group[0]))
];
export function petCandidates(input: string) {
  const key = normalizeName(input);

  if (!key) return [];
  const exact = exactSpecies(key);

  if (exact) return [fromSource(exact)];
  const entry = local.get(key) ?? allPets.find(p => String(p.id) === key);

  if (entry) return catalog.filter(p => p.id === entry.id);

  return catalog.filter(p => normalizeName(p.name).includes(key));
}
export function findPetByName(name: string) {
  const matches = petCandidates(name);

  return matches.length === 1 ? matches[0] : undefined;
}
export function findPetById(id: number) {
  const s = bySourceId.get(id);

  return s ? fromSource(s) : catalog.find(p => p.id === id);
}

/** 按属性过滤宠物 */
export function filterPetsByElement(element: string): Pet[] {
  return catalog.filter(p => {
    const el = p.element;

    return Array.isArray(el) ? el.includes(element) : el === element;
  });
}

/** 搜索技能 (按名称模糊匹配, 返回宠物+技能) */
export function searchSkill(skillName: string): Array<{ pet: Pet; skill: Pet['skills'][number] }> {
  const results: Array<{ pet: Pet; skill: Pet['skills'][number] }> = [];
  const trimmed = skillName.trim();

  for (const pet of catalog) {
    for (const skill of pet.skills) {
      if (skill.name === trimmed || skill.name.includes(trimmed)) {
        results.push({ pet, skill });
      }
    }
  }

  return results.sort((a, b) => Number(b.skill.name === trimmed) - Number(a.skill.name === trimmed));
}

/** 获取宠物属性列表 (统一为数组) */
export function getPetElements(pet: Pet): string[] {
  return Array.isArray(pet.element) ? pet.element : [pet.element];
}

/** 计算种族值总和 */
export function getTotalStats(pet: Pet): number {
  return pet.hp + pet.atk + pet.mat + pet.def + pet.mdf + pet.spd;
}
