/**
 * Hotter: a volcano can never be hotter than what it is built from.
 *  - Things walk up one road and burn. The road has one kind of fuel on it at a time, and what is on it sets how fast Heat comes in.
 *  - The walls set how much Heat the volcano can hold. Past that, Heat is lost.
 *  - Heat is wanted in three places: more on the road, the forge, and the eruption, which throws all of it.
 *  - Courses are built from what is dug. Harder materials must be melted first, and only melt while enough Heat is held.
 *  - There is one kind of eruption and it is always the end of this mountain. Lava buries it. What it leaves: Ash (hires diggers, who stay), Magma (grows the tree),
 *    the wreck of what it broke (a material, a fuel or a tool that comes no other way), and the old mountain as a rich seam under the new one.
 * No graphics and no chance here, so the page, the tests and the simulator all play the same game. Every number is in numbers.json.
 */
import type { Numbers } from './numbers';

export interface Game {
  heat: number; ash: number; magma: number;
  /** What walks up the road: its place in the list of fuels (-1: nothing yet), and how many are on it. */ fuel: number; on: number;
  /** The diggers hired, by kind. They stay. */ dig: number[];
  /** For each material: what is dug up, and what is melted and ready to build with. */ ore: number[]; blocks: number[];
  /** What is left of the mountain before, under this one, in blocks of each material. */ old: number[]; /** What went into this one, the same way. */ used: number[];
  /** Courses built. */ courses: number;
  /** Things in the sky broken, lowest first. */ broken: number; /** The highest an eruption ever went, in meters. */ best: number; /** The hottest any mountain ever was. */ hottest: number;
  eruptions: number; /** Branches of the tree, by id. */ tree: string[]; /** Seconds this mountain has stood. */ age: number;
}
export interface Report { /** Meters. It stops at the thing it breaks. */ height: number; before: number; /** The Heat thrown. */ heat: number; ash: number; magma: number; broke: number | null; courses: number }

const zero = (list: unknown[]) => list.map(() => 0), log = Math.log10, SLACK = 1 + 1e-12;
export const newGame = (N: Numbers): Game => ({ heat: 0, ash: 0, magma: 0, fuel: -1, on: 0, dig: zero(N.diggers), ore: zero(N.materials), blocks: zero(N.materials), old: zero(N.materials), used: zero(N.materials), courses: 0, broken: 0, best: 0, hottest: 0, eruptions: 0, tree: [], age: 0 });
export const isOver = (g: Game, N: Numbers) => g.broken >= N.sky.length;
/** The next thing up there to break. */
export const next = (g: Game, N: Numbers) => N.sky[g.broken] as Numbers['sky'][number] | undefined;
/** Whether the thing that opens this has been broken. Nothing shuts again. */
export const opened = (g: Game, N: Numbers, opens: string) => !opens || N.sky.findIndex((s) => s.id === opens) < g.broken;
/** What a branch of the tree is worth: its power once bought, and `or` until then. */
export const leaf = (g: Game, N: Numbers, id: string, or = 1) => (g.tree.includes(id) ? N.tree.find((t) => t.id === id)!.power : or);

// ---- the mountain
export const mostCourses = (N: Numbers) => N.materials.reduce((n, m) => n + m.courses, 0);
/** The material of a course, by its number from the bottom, or -1 past the last. And how many of that material are under it. */
export function materialOf(N: Numbers, course: number): { m: number; nth: number } { let left = course; for (let m = 0; m < N.materials.length; m++) { if (left < N.materials[m].courses) return { m, nth: left }; left -= N.materials[m].courses; } return { m: -1, nth: 0 }; }
export const nextMaterial = (g: Game, N: Numbers) => materialOf(N, g.courses).m;
/** The material the top course is made of. -1 for the bare heap of sand. */
export const tier = (g: Game, N: Numbers) => (g.courses ? materialOf(N, Math.min(g.courses, mostCourses(N)) - 1).m : -1);
/** The most Heat the walls can hold with so many courses. Every course multiplies it. */
export const holds = (g: Game, N: Numbers, courses = g.courses) => N.body.strength * N.body.tall ** courses * leaf(g, N, 'walls');
/** Some materials go on as they come out of the ground. The rest are melted first. */
export const melted = (N: Numbers, m: number) => N.materials[m].heat > 0;
/** The seam a material comes from: its own, or another material's. */
export const seamOf = (N: Numbers, m: number): number => (N.materials[m].from ? N.materials.findIndex((x) => x.id === N.materials[m].from) : m);
/** What can be dug now: what the next course is made of, and once there is a course, what comes after it. */
export function wanted(g: Game, N: Numbers): number[] { const m = nextMaterial(g, N); return m < 0 ? [] : [m, ...(g.courses > 0 ? [m + 1] : [])].filter((x) => x < N.materials.length && opened(g, N, N.materials[x].opens)); }
export const seams = (g: Game, N: Numbers) => [...new Set(wanted(g, N).map((m) => seamOf(N, m)))];
export const stock = (g: Game, N: Numbers, m: number) => (melted(N, m) ? g.blocks[m] : g.ore[m]);
/** What the next course costs, in blocks of its material. It rises with every course of that material. */
export const coursePrice = (g: Game, N: Numbers) => (N.body.course * N.body.grow ** materialOf(N, g.courses).nth) / leaf(g, N, 'mason');
export const canBuild = (g: Game, N: Numbers) => { const m = nextMaterial(g, N); return m >= 0 && !isOver(g, N) && opened(g, N, N.materials[m].opens) && stock(g, N, m) * SLACK >= coursePrice(g, N); };
export function build(g: Game, N: Numbers): boolean {
  if (!canBuild(g, N)) return false; const m = nextMaterial(g, N), c = coursePrice(g, N), pile = melted(N, m) ? g.blocks : g.ore;
  pile[m] = Math.max(0, pile[m] - c); g.used[m] += c; g.courses++; return true;
}

// ---- the forge
export const recipe = (g: Game, N: Numbers, m: number) => ({ ore: N.materials[m].ore, heat: N.materials[m].heat / leaf(g, N, 'bellows'), temp: N.materials[m].temp });
/** A material only melts while the volcano holds enough Heat. */
export const cold = (g: Game, N: Numbers, m: number) => g.heat * SLACK < N.materials[m].temp;
/** What is melted in one go: the blocks the next course is short of, as far as ore and Heat go. Never more, so no Heat is melted into something with no use. */
export function mostForge(g: Game, N: Numbers): number {
  const m = nextMaterial(g, N); if (m < 0 || isOver(g, N) || !melted(N, m) || !opened(g, N, N.materials[m].opens) || cold(g, N, m)) return 0;
  const r = recipe(g, N, m), short = coursePrice(g, N) - g.blocks[m]; return short <= 1e-9 ? 0 : Math.min(short, g.ore[seamOf(N, m)] / r.ore, g.heat / r.heat);
}
export function forge(g: Game, N: Numbers): number {
  const n = mostForge(g, N), m = nextMaterial(g, N); if (n < 1e-6) return 0; const r = recipe(g, N, m), s = seamOf(N, m);
  g.ore[s] = Math.max(0, g.ore[s] - n * r.ore); g.heat = Math.max(0, g.heat - n * r.heat); g.blocks[m] += n; return n;
}

// ---- the road
/** How hot one of a fuel burns, in Heat a second. */
export const burns = (g: Game, N: Numbers, k: number) => N.fuels[k].rate * leaf(g, N, 'draft') * leaf(g, N, 'core') * N.fire.walls ** (tier(g, N) + 1);
/** Heat a second at an empty mountain. With `fire.fuller` (a rule the simulator compares, 0 in the game) a fuller mountain burns better. */
const base = (g: Game, N: Numbers) => (g.fuel < 0 ? 0 : g.on * burns(g, N, g.fuel)) + N.hand.warm;
export const heatRate = (g: Game, N: Numbers) => base(g, N) * (1 + N.fire.fuller * Math.min(1, g.heat / holds(g, N)));
/** What one more of a fuel costs. A better fuel starts the road again with one, and one of it always beats a road full of the last. */
export const fuelPrice = (g: Game, N: Numbers, k: number) => N.fuels[k].heat * (k === g.fuel ? N.road.rise ** g.on : 1);
/** How many could be sent up now. A fuel that costs more than the walls can hold can never be bought: that is what "not hot enough" means. */
export function mostFuel(g: Game, N: Numbers, k: number): number {
  if (k < Math.max(0, g.fuel) || !opened(g, N, N.fuels[k].opens) || isOver(g, N)) return 0;
  let n = k === g.fuel ? g.on : 0, left = g.heat * SLACK, got = 0; while (n < N.road.most) { const c = N.fuels[k].heat * N.road.rise ** n; if (c > left) break; left -= c; n++; got++; } return got;
}
export function buyFuel(g: Game, N: Numbers, k: number, only = Infinity): number {
  const n = Math.min(only, mostFuel(g, N, k)); if (n < 1) return 0;
  for (let i = 0; i < n; i++) { g.heat = Math.max(0, g.heat - fuelPrice(g, N, k)); if (g.fuel !== k) { g.fuel = k; g.on = 0; } g.on++; } return n;
}
/** The fuel to offer after the one on the road: the best there is Heat for now, or the next one up. -1 when there is none. */
export function offered(g: Game, N: Numbers): number { let best = -1; for (let k = g.fuel + 1; k < N.fuels.length; k++) if (opened(g, N, N.fuels[k].opens) && (best < 0 || mostFuel(g, N, k) > 0)) best = k; return best; }

// ---- digging
export const digRate = (g: Game, N: Numbers) => N.diggers.reduce((n, d, k) => n + g.dig[k] * d.rate, 0) * leaf(g, N, 'seams') + leaf(g, N, 'sapper', 0) * pressDig(g, N);
const pressDig = (g: Game, N: Numbers) => (N.hand.dig + N.hand.digShare * N.diggers.reduce((n, d, k) => n + g.dig[k] * d.rate, 0) * leaf(g, N, 'seams')) * leaf(g, N, 'picks');
/** So much digging at one material. What is left of the old mountain comes up first, many times as fast and already melted; then the seam itself. */
function digAt(g: Game, N: Numbers, m: number, work: number) {
  const x = N.materials[m], slow = N.materials[seamOf(N, m)].hard * (melted(N, m) ? x.ore : 1); let left = work;
  if (g.old[m] > 0) { const can = (work * N.old.rich) / slow, n = Math.min(can, g.old[m]); g.old[m] = n >= g.old[m] ? 0 : g.old[m] - n; (melted(N, m) ? g.blocks : g.ore)[m] += n; left = work * (1 - n / can); }
  return left;
}
function digSeam(g: Game, N: Numbers, s: number, work: number) {
  // The materials wanted from this seam, the nearer first: rock may still lie in the old mountain, and basalt under it.
  let left = work; for (const m of wanted(g, N)) if (seamOf(N, m) === s && left > 0) left = digAt(g, N, m, left); g.ore[s] += left / N.materials[s].hard;
}
/** The price rises with each one hired. */
export const digPrice = (g: Game, N: Numbers, k: number) => N.diggers[k].ash * N.rise ** g.dig[k];
/** Ash is first paid by an eruption, so the first mountain is dug by hand and the second is not. */
export function mostDig(g: Game, N: Numbers, k: number): number { if (!opened(g, N, N.diggers[k].opens) || isOver(g, N)) return 0; return Math.floor(Math.log(1 + (g.ash * SLACK * (N.rise - 1)) / digPrice(g, N, k)) / Math.log(N.rise) + 1e-9); }
export function hire(g: Game, N: Numbers, k: number, only = Infinity): number { const n = Math.min(only, mostDig(g, N, k)); if (n < 1) return 0; g.ash = Math.max(0, g.ash - (digPrice(g, N, k) * (N.rise ** n - 1)) / (N.rise - 1)); g.dig[k] += n; return n; }

// ---- hands
/** A press on the volcano: a little Heat, and more the hotter it burns. */
export const stokeFor = (g: Game, N: Numbers) => (N.hand.stoke + N.hand.stokeShare * (heatRate(g, N) - N.hand.warm)) * leaf(g, N, 'picks');
const warmTo = (g: Game, N: Numbers, heat: number) => { g.heat = Math.min(Math.max(g.heat, holds(g, N)), heat); g.hottest = Math.max(g.hottest, g.heat); };
export function stoke(g: Game, N: Numbers): number { const was = g.heat; warmTo(g, N, g.heat + stokeFor(g, N)); return g.heat - was; }
/** A press on a seam. Returns how much came up, melted blocks and all. */
export function digUp(g: Game, N: Numbers, s: number): number { if (!seams(g, N).includes(s) || isOver(g, N)) return 0; const sum = () => g.ore[s] + g.blocks.reduce((a, b) => a + b, 0) + g.ore.reduce((a, b, i) => a + (i === s ? 0 : b), 0), was = sum(); digSeam(g, N, s, pressDig(g, N)); return sum() - was; }

// ---- time
/** Lets any stretch of time pass, in one sum, so a night away comes to the same as many short waits. `share` is how much of it counts. */
export function pass(g: Game, N: Numbers, seconds: number, share = 1) {
  if (!(seconds > 0) || isOver(g, N)) return; const s = seconds * share, C = holds(g, N), r = base(g, N), f = N.fire.fuller;
  warmTo(g, N, f ? (C / f + g.heat) * Math.exp(Math.min(500, (f * r * s) / C)) - C / f : g.heat + r * s);
  const work = digRate(g, N) * s; if (work > 0) for (const x of seams(g, N)) digSeam(g, N, x, work); g.age += seconds;
}
/** The share of a stretch with the page shut or hidden that counts: the first minute of an absence in full, the rest at the away rate. `before` is how long this absence had already run. */
export function awayShare(N: Numbers, seconds: number, before = 0): number { if (!(seconds > 0)) return 1; const full = Math.min(seconds, Math.max(0, N.away.after - before)); return (full + (seconds - full) * N.away.rate) / seconds; }
export function away(g: Game, N: Numbers, seconds: number, before = 0) { pass(g, N, seconds, awayShare(N, seconds, before)); }

// ---- the eruption
/** How high so much Heat goes, in meters: read off the sky, where each thing has the Heat it takes and the height it hangs at. */
export function heightOf(N: Numbers, r: number): number {
  if (r <= 0) return 0; const S = N.sky, i = S.findIndex((s) => r < s.need); if (i === 0) return S[0].height * (r / S[0].need) ** 1.5;
  const [a, b] = i < 0 ? [S.at(-2)!, S.at(-1)!] : [S[i - 1], S[i]]; return a.height * (b.height / a.height) ** (log(r / a.need) / log(b.need / a.need));
}
export const reaches = (g: Game, N: Numbers) => { const t = next(g, N); return !!t && g.heat * SLACK >= t.need; };
/** How far along the way to the next thing, 0 to 1, counted in powers of ten. */
export const along = (g: Game, N: Numbers) => { const t = next(g, N); return !t ? 1 : g.heat <= 1 ? 0 : Math.min(1, log(g.heat) / log(t.need)); };
/** Ash and Magma for an eruption: more the more Heat it throws, so a poor one pays poorly. */
export const ashFor = (g: Game, N: Numbers, heat = g.heat) => Math.floor(N.ash.per * heat ** N.ash.power * leaf(g, N, 'ashfall'));
export const magmaFor = (g: Game, N: Numbers, heat = g.heat) => Math.floor(N.magma.per * heat ** N.magma.power);
/** Not before it would pay at least a digger and some Magma: an eruption always leaves something. */
export const canErupt = (g: Game, N: Numbers) => !isOver(g, N) && ashFor(g, N) >= N.diggers[0].ash && magmaFor(g, N) >= 1;
/** The end of this mountain. It throws all the Heat, breaks the next thing if it gets there and stops there. Lava buries the rest. */
export function erupt(g: Game, N: Numbers): Report | null {
  if (!canErupt(g, N)) return null;
  const heat = g.heat, t = next(g, N)!, hit = reaches(g, N), height = hit ? t.height : heightOf(N, heat), before = g.best, ash = ashFor(g, N), magma = magmaFor(g, N), broke = hit ? g.broken : null, courses = g.courses, f = newGame(N);
  const old = g.used.map((n, m) => Math.min(n + g.old[m], (n + g.old[m]) * N.old.share * leaf(g, N, 'grave')));
  Object.assign(g, f, { ash: g.ash + ash, magma: g.magma + magma, dig: g.dig, tree: g.tree, old, broken: g.broken + (hit ? 1 : 0), best: Math.max(before, height), hottest: g.hottest, eruptions: g.eruptions + 1 }); ready(g, N);
  return { height, before, heat, ash, magma, broke, courses };
}
/** What the tree puts there before the player does: courses under a new mountain, and something on the road. */
function ready(g: Game, N: Numbers) { g.courses = Math.max(g.courses, leaf(g, N, 'bedrock', 0)); if (g.tree.includes('start') && g.fuel < leaf(g, N, 'start')) { g.fuel = leaf(g, N, 'start'); g.on = 1; } }
export const canGrow = (g: Game, N: Numbers, id: string) => { const t = N.tree.find((x) => x.id === id); return !!t && !isOver(g, N) && !g.tree.includes(id) && (!t.needs || g.tree.includes(t.needs)) && g.magma >= t.magma; };
/** Buys a branch of the tree. It stays for good, and it helps the mountain that is standing now too. */
export function growTree(g: Game, N: Numbers, id: string): boolean { if (!canGrow(g, N, id)) return false; g.magma -= N.tree.find((x) => x.id === id)!.magma; g.tree.push(id); ready(g, N); return true; }
