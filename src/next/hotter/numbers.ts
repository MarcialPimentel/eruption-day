/** Every number in the Hotter version, from numbers.json. The page, the test panel, the tests and the simulator all read this one file. */
import data from './numbers.json';

export type Numbers = typeof data;
export interface Setting { value: number; min: number; max: number; step: number }
export const numbers = (): Numbers => structuredClone(data);

type Tree = Record<string, unknown>;
/** Things in a list go by their id, never by their place in it: "fuels.cow.heat". */
const named = (at: object): [string, unknown][] => (Array.isArray(at) ? at.map((x): [string, unknown] => [x.id, x]) : Object.entries(at));
export const paths = (at: unknown = data, path: string[] = []): [string, number][] => (typeof at === 'number' ? [[path.join('.'), at]] : at && typeof at === 'object' ? named(at).flatMap(([k, v]) => paths(v, [...path, k])) : []);
/** Three figures, so a huge number stays readable in the data file. */
export const tidy = (n: number) => Number(n.toPrecision(3));
const whole = /^(road\.most|materials\.\w+\.courses|tree\.(start|bedrock)\.power)$/, share = /^(show\.(charge|top|hit|lava)|(ash|magma)\.power|hand\.\w+Share)$/, power = /(^rise$|^road\.rise$|^fire\.walls$|^body\.(tall|grow)$|\.power$)/;
/** Every number by its path, with a sensible range. Nothing may shrink by growing, and what is free stays a choice. */
export const settings = (from: Numbers = data): Record<string, Setting> => Object.fromEntries(paths(from).map(([path, value]) => {
  if (whole.test(path)) return [path, { value, min: 1, max: 20, step: 1 }];
  if (path === 'fire.fuller') return [path, { value, min: 0, max: 20, step: 0.1 }];
  if (path === 'old.share') return [path, { value, min: 0.01, max: 1, step: 0.01 }];
  if (path === 'away.rate') return [path, { value, min: 0.01, max: 1, step: 0.01 }];
  if (share.test(path)) return [path, { value, min: 0.0001, max: 0.95, step: 0.001 }];
  const step = Number((10 ** Math.floor(Math.log10(Math.abs(value) || 1) - 1)).toPrecision(1));
  if (power.test(path)) return [path, { value, min: 1, max: Math.max(1000, value * 10), step }];
  if (!value) return [path, { value, min: 0, max: 1e9, step: 1 }];
  return [path, { value, min: value / 1000, max: value * 1000, step }];
}));
/** The numbers with some changed by path. Throws on a name that doesn't exist or a value out of range. */
export function withChanges(changes: Record<string, unknown>, from: Numbers = data): Numbers {
  const N = structuredClone(from), known = settings(from);
  for (const [path, value] of Object.entries(changes)) {
    const s = Object.hasOwn(known, path) ? known[path] : undefined;
    if (!s) throw new Error(`${path} is not a setting`);
    if (typeof value !== 'number' || !Number.isFinite(value) || value < s.min || value > s.max || (whole.test(path) && !Number.isInteger(value))) throw new Error(`${path} must be a ${whole.test(path) ? 'whole ' : ''}number between ${s.min} and ${s.max}`);
    const keys = path.split('.'), last = keys.pop()!;
    (keys.reduce((o, k) => Object.fromEntries(named(o))[k] as Tree, N as unknown as Tree))[last] = value;
  }
  N.sky.forEach((t, i) => { if (i && (t.need <= N.sky[i - 1].need || t.height <= N.sky[i - 1].height)) throw new Error(`${t.id} must be harder to reach than ${N.sky[i - 1].id}`); });
  return N;
}
/** The data file's own layout: one row or thing to a line, so a change is easy to see. */
export function asText(N: Numbers): string {
  const flat = (v: unknown): boolean => !v || typeof v !== 'object' || Object.values(v).every((x) => !x || typeof x !== 'object');
  const line = (v: unknown): string => (v && typeof v === 'object' ? `{${Object.entries(v).map(([k, x]) => `${JSON.stringify(k)}: ${JSON.stringify(x)}`).join(', ')}}` : JSON.stringify(v));
  const block = (v: unknown, pad: string): string => (flat(v) ? line(v) : Array.isArray(v) ? `[\n${v.map((x) => `${pad}  ${block(x, `${pad}  `)}`).join(',\n')}\n${pad}]` : `{\n${Object.entries(v as object).map(([k, x]) => `${pad}  ${JSON.stringify(k)}: ${block(x, `${pad}  `)}`).join(',\n')}\n${pad}}`);
  return `${block(N, '')}\n`;
}
