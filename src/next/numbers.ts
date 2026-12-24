/** Every number in the new game. The first game doesn't read this file; its numbers are in src/data/tuning.json. */
import data from './numbers.json';

export type Numbers = typeof data;
export interface Setting { label: string; value: number; min: number; max: number; step: number }

export const numbers = (): Numbers => structuredClone(data);

type Tree = { [k: string]: unknown };
/** Things in a list go by their id, never by their place in it: "sky.glove.height". */
const named = (at: object): [string, unknown][] => (Array.isArray(at) ? at.map((x, i): [string, unknown] => [x?.id ?? String(i), x]) : Object.entries(at));
const leaves = (at: unknown, path: string[] = []): [string, number][] =>
  typeof at === 'number' ? [[path.join('.'), at]] : at && typeof at === 'object' ? named(at).flatMap(([k, v]) => leaves(v, [...path, k])) : [];
/** Counts stay whole; everything else can move in steps of about 1%. */
const whole = /\.(slots|cap|hits|villager|most|plots|mostPlots|orbitStay|pieces|seeds|findEvery|after|every)$/;
/** An upgrade always helps by at least a tenth, prices always rise, and the Big One is never smaller than an ordinary eruption. */
const least = (path: string): number => (path === 'bigOne.boost' ? 1 : /^shop\..*\.power$|\.grow$|^bigOne\.mountain$|^tree\.(hotter|hottest|double|deepsoil|bigplots|learners|nimble|dust|trophies|swipe|armful)\.power$/.test(path) ? 1.1 : 0);
/** Every number by its path, such as "things.corn.ripen", with a sensible range. For the balance loop and, later, the test scene. */
export const settings = (): Record<string, Setting> => Object.fromEntries(leaves(data).map(([path, value]) => {
  const count = whole.test(path) && !path.startsWith('things.') || /\.(slots|cap)$/.test(path);
  const step = count ? 1 : 10 ** Math.floor(Math.log10(Math.abs(value) || 1) - 1);
  return [path, { label: path.split('.').join(' '), value, min: count ? 0 : Math.max(least(path), value / 10), max: Math.max(count ? 1 : 0, value * 10), step: Number(step.toPrecision(1)) }];
}));

/** The numbers with some changed by path. Throws on a name that doesn't exist or a value out of range. */
export function withChanges(changes: Record<string, unknown>, from: Numbers = data): Numbers {
  const N = structuredClone(from), known = settings();
  for (const [path, value] of Object.entries(changes)) {
    const s = Object.hasOwn(known, path) ? known[path] : undefined;
    if (!s) throw new Error(`${path} is not a setting`);
    if (typeof value !== 'number' || !Number.isFinite(value) || value < s.min || value > s.max) throw new Error(`${path} must be a number between ${s.min} and ${s.max}`);
    const keys = path.split('.'), last = keys.pop()!;
    (keys.reduce((o, k) => Object.fromEntries(named(o))[k] as Tree, N as unknown as Tree))[last] = value;
  }
  return N;
}
/** The data file's own layout: one thing, upgrade or target to a line, so a change is easy to see. */
export const asText = (N: Numbers): string => {
  const spaced = (v: unknown): string => (Array.isArray(v) ? `[${v.map(spaced).join(', ')}]` : v && typeof v === 'object' ? `{${Object.entries(v).map(([k, x]) => `${JSON.stringify(k)}: ${spaced(x)}`).join(', ')}}` : JSON.stringify(v));
  const block = (v: unknown): string => (Array.isArray(v) && typeof v[0] === 'object' ? `[\n${v.map((x) => `    ${spaced(x)}`).join(',\n')}\n  ]`
    : v && typeof Object.values(v)[0] === 'object' ? `{\n${Object.entries(v).map(([k, x]) => `    ${JSON.stringify(k)}: ${spaced(x)}`).join(',\n')}\n  }` : spaced(v));
  return `{\n${Object.entries(N).map(([k, v]) => `  ${JSON.stringify(k)}: ${block(v)}`).join(',\n')}\n}\n`;
};
