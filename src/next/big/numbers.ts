/** Every number in the coop loop, from numbers.json. The page, its tuning panel, the tests and the simulator all read this one file. */
import data from './numbers.json';

export type Numbers = typeof data;
export const numbers = (): Numbers => structuredClone(data);
type Tree = Record<string, unknown>;
const named = (at: object): [string, unknown][] => (Array.isArray(at) ? at.map((x): [string, unknown] => [x.id, x]) : Object.entries(at));
/** Every number by its path. Things in the sky go by their id: "sky.kite.height". */
export const paths = (at: unknown = data, path: string[] = []): [string, number][] => (typeof at === 'number' ? [[path.join('.'), at]] : at && typeof at === 'object' ? named(at).flatMap(([k, v]) => paths(v, [...path, k])) : []);
/** The numbers with some changed by path. Throws on a name that doesn't exist or a value that isn't a sensible amount. */
export function withChanges(changes: Record<string, unknown>): Numbers {
  const N = numbers(), known = new Map(paths());
  for (const [path, value] of Object.entries(changes)) {
    if (!known.has(path)) throw new Error(`No number called ${path}`);
    if (typeof value !== 'number' || !Number.isFinite(value) || value < 0) throw new Error(`${path} can't be ${value}`);
    const keys = path.split('.'), last = keys.pop()!; let at: unknown = N;
    for (const k of keys) at = Array.isArray(at) ? at.find((x) => x.id === k) : (at as Tree)[k];
    (at as Tree)[last] = value;
  }
  return N;
}
