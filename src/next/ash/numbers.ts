/** Every number in the ash loop, from numbers.json. The page, the test scene, the tests and the simulator all read this one file. */
import data from './numbers.json';

export type Numbers = typeof data;
export interface Setting { value: number; min: number; max: number; step: number }
export const numbers = (): Numbers => structuredClone(data);

type Tree = { [k: string]: unknown };
/** Things in a list go by their id, never by their place in it: "sky.kite.height". */
const named = (at: object): [string, unknown][] => (Array.isArray(at) ? at.map((x, i): [string, unknown] => [x?.id ?? String(i), x]) : Object.entries(at));
const leaves = (at: unknown, path: string[] = []): [string, number][] => (typeof at === 'number' ? [[path.join('.'), at]] : at && typeof at === 'object' ? named(at).flatMap(([k, v]) => leaves(v, [...path, k])) : []);
/** Counts stay whole. */
const whole = /\.(ash|keep|basket|armful|pull|prize|price|sling)$/;
/** Every number by its path, with a sensible range. */
export const settings = (): Record<string, Setting> => Object.fromEntries(leaves(data).map(([path, value]) => {
  if (path.endsWith('.sling')) return [path, { value, min: 0, max: 1, step: 1 }];
  const step = whole.test(path) ? 1 : Number((10 ** Math.floor(Math.log10(Math.abs(value) || 1) - 1)).toPrecision(1));
  // Nothing may be free, and nothing may go backwards.
  const min = path.endsWith('.power') && path.startsWith('trunks.') ? 1 : /\.(basket|prize)$/.test(path) ? 0 : whole.test(path) ? 1 : value / 10;
  return [path, { value, min, max: Math.max(whole.test(path) ? 10 : 0, value * 10), step }];
}));
/** The numbers with some changed by path. Throws on a name that doesn't exist or a value out of range. */
export function withChanges(changes: Record<string, unknown>, from: Numbers = data): Numbers {
  const N = structuredClone(from), known = settings();
  for (const [path, value] of Object.entries(changes)) {
    const s = Object.hasOwn(known, path) ? known[path] : undefined;
    if (!s) throw new Error(`${path} is not a setting`);
    if (typeof value !== 'number' || !Number.isFinite(value) || value < s.min || value > s.max || (whole.test(path) && !Number.isInteger(value))) throw new Error(`${path} must be a ${whole.test(path) ? 'whole ' : ''}number between ${s.min} and ${s.max}`);
    const keys = path.split('.'), last = keys.pop()!;
    (keys.reduce((o, k) => Object.fromEntries(named(o))[k] as Tree, N as unknown as Tree))[last] = value;
  }
  return N;
}
/** The data file's own layout: one thing, step or target to a line, so a change is easy to see. */
export function asText(N: Numbers): string {
  const flat = (v: unknown): boolean => !v || typeof v !== 'object' || Object.values(v).every((x) => !x || typeof x !== 'object');
  const line = (v: unknown): string => (v && typeof v === 'object' ? `{${Object.entries(v).map(([k, x]) => `${JSON.stringify(k)}: ${JSON.stringify(x)}`).join(', ')}}` : JSON.stringify(v));
  const block = (v: unknown, pad: string): string => (flat(v) ? line(v) : Array.isArray(v) ? `[\n${v.map((x) => `${pad}  ${block(x, `${pad}  `)}`).join(',\n')}\n${pad}]` : `{\n${Object.entries(v as object).map(([k, x]) => `${pad}  ${JSON.stringify(k)}: ${block(x, `${pad}  `)}`).join(',\n')}\n${pad}}`);
  return `${block(N, '')}\n`;
}
