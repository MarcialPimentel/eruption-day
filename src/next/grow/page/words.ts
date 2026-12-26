/** Every line in the grow-the-volcano version, and its own short numbers. Names are in ../names.ts. */
import type { Numbers } from '../numbers';
import { DIGGER, MATERIAL, ROW, SKY, TREE } from '../names';
import * as R from '../rules';

/** Short from the start: three figures and a letter or two. */
const UP = ['', 'K', 'M', 'B', 'T', 'Qa', 'Qi', 'Sx', 'Sp', 'Oc', 'No', 'Dc', 'Ud', 'Dd', 'Td', 'Qad', 'Qid', 'Sxd', 'Spd', 'Ocd', 'Nod', 'Vg'];
export function count(n: number): string {
  if (!Number.isFinite(n)) return '∞'; if (n < 1000) return String(Math.floor(n + 1e-6));
  let i = Math.floor(Math.log10(n) / 3 + 1e-9), v = n / 1000 ** i; const show = (x: number) => (x >= 100 ? Math.floor(x + 1e-6).toString() : (Math.floor(x * (x >= 10 ? 10 : 100) + 1e-6) / (x >= 10 ? 10 : 100)).toString());
  if (v < 1) { i--; v *= 1000; } if (v >= 1000) { i++; v /= 1000; }
  return i < UP.length ? `${show(v)}${UP[i]}` : n.toExponential(1).replace('+', '');
}
/** For speeds and small piles: one place after the point while they are small. */
export const few = (n: number) => (n < 10 ? String(n < 0.1 ? Math.round(n * 1000) / 1000 : Math.round(n * 10) / 10) : count(n));
export const time = (s: number) => { const h = s / 3600; return s < 90 ? 'a minute' : h < 1 ? `${Math.round(s / 60)} minutes` : h < 1.5 ? 'an hour' : h < 48 ? `${Math.round(h)} hours` : `${Math.round(h / 24)} days`; };
export const seconds = (s: number) => (s < 90 ? `${Math.ceil(s)} s` : `${Math.round(s / 60)} min`);

export type Line = 'rows' | 'dig';
export const nameOf = (N: Numbers, line: Line, k: number) => (line === 'rows' ? ROW[N.rows[k].id] : DIGGER[N.diggers[k].id]);
export const several = (N: Numbers, line: Line, k: number, n: number) => `${count(n)} ${(n === 1 ? nameOf(N, line, k).one : nameOf(N, line, k).many).toLowerCase()}`;
/** The icon for each thing, from the shared set (page/hud/icons.ts). */
export const ICON: Record<string, string> = { chicken: 'chickens', coop: 'old-coop', farm: 'barns', village: 'old-hut', town: 'town', city: 'room', digger: 'digger', crew: 'crew', mine: 'mine', quarry: 'quarry', sand: 'block-sand', rock: 'block-rock', basalt: 'block-basalt', iron: 'block-iron', steel: 'block-steel', comet: 'block-comet' };
/** Things in the sky that are drawn under another name in the shared set (page/world/targets.ts and page/hud/icons.ts). */
const ART: Record<string, string> = { seagull: 'treetops', plane: 'jet', moon: 'luna' };
export const art = (id: string) => ART[id] ?? id;
/** What all of a row makes each second. */
export const makes = (g: R.Game, N: Numbers, line: Line, k: number) => {
  const n = (line === 'rows' ? g.rows[k] * R.rate(g, N, k) : g.dig[k] * R.digRate(g, N, k)), one = few(n) === '1';
  return `+${few(n)} ${k ? nameOf(N, line, k - 1)[one ? 'one' : 'many'].toLowerCase() : line === 'rows' ? 'Heat' : 'digging'} a second`;
};
/** What a row is for, before there are any. */
export const does = (N: Numbers, line: Line, k: number) => (k ? `Makes ${nameOf(N, line, k - 1).many.toLowerCase()}` : line === 'rows' ? 'Warms the mountain, and goes in' : 'Digs every seam for you');
/** Everything that breaking a thing opened, as one line. */
export function opens(N: Numbers, i: number): string {
  const id = N.sky[i].id, got = [...N.rows.filter((r) => r.opens === id).map((r) => ROW[r.id].many), ...N.diggers.filter((r) => r.opens === id).map((r) => DIGGER[r.id].many), ...N.materials.filter((m) => m.opens === id).map((m) => MATERIAL[m.id].name), ...(N.big.opens === id ? ['the Big One', 'the Magma tree'] : [])];
  return got.length ? `New: ${got.join(', ')}.` : '';
}
/** What holds the next eruption back from the next thing, in a few words. */
export const HELD: Record<string, string> = { chickens: 'Needs more chickens', heat: 'Needs more Heat held', crater: 'The crater is too small: build wide', walls: "The walls can't hold enough: build tall", '': '' };
export const treeDoes = (N: Numbers, id: string) => TREE[id].does.replace('×', String(N.tree.find((t) => t.id === id)!.power));
export const volcanoName = (g: R.Game, N: Numbers) => (R.tier(g, N) < 0 ? 'Sandcastle' : MATERIAL[N.materials[R.tier(g, N)].id].volcano);
export { DIGGER, MATERIAL, ROW, SKY, TREE };
