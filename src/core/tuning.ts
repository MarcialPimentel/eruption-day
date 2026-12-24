import data from '../data/tuning.json';

export type Key = keyof typeof data;
export type Tuning = Record<Key, number>;
export interface Entry { group: string; label: string; value: number; min: number; max: number; step: number; unit: string; note: string }

/** Every number in the game, with its range and a plain-language note. */
export const entries = data as Record<Key, Entry>;
export const keys = Object.keys(data) as Key[];
export const defaults = (): Tuning => Object.fromEntries(keys.map((k) => [k, entries[k].value])) as Tuning;

/** Checks changed values, so a typo can't get into the data file. Returns the problems found. */
export function problems(changes: Record<string, unknown>): string[] {
  return Object.entries(changes).flatMap(([k, v]) => {
    const e = Object.hasOwn(data, k) ? entries[k as Key] : undefined;
    if (!e) return [`${k} is not a setting`];
    if (typeof v !== 'number' || !Number.isFinite(v)) return [`${k} is not a number`];
    if (v < e.min || v > e.max) return [`${k} must be between ${e.min} and ${e.max}`];
    if (e.unit === 'switch' && v !== 0 && v !== 1) return [`${k} must be 0 or 1`];
    return [];
  });
}
