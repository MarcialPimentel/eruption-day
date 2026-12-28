/**
 * The long walk: things walk up a road and into the crater. What burns makes Heat. What hasn't burned yet is what the eruption throws.
 * Nothing makes the thing below it. The pieces, and how they limit each other:
 *  - a line for each kind of thing (chicken, cow, barn, village, town, mountain, then Moon rock and comets). Heat makes a line longer, and a longer line sends more;
 *  - the road carries them up. Every course built makes it longer, so every line sends more, and it holds a queue when the crater is full or the gate is shut;
 *  - the crater fits so much. Things wait in it until the fire reaches their kind, then burn into Heat: small things in a moment, big things slowly;
 *  - the fire is out after every eruption and climbs kind by kind. Small lights big, so a kind catches sooner when enough of the kind below is walking in;
 *  - an eruption throws whatever is in the crater unburned, with the Heat the walls hold behind it;
 *  - a line cannot be lengthened past what the crater can burn, so nothing bought does nothing: the mountain is the room, and what is sent in is the Heat;
 *  - the gate is switched off in the second slice (numbers: gate.on). Its rules are kept below;
 *  - whatever is broken falls, walks in once, and is a lump to burn or throw.
 * Digging, materials, the forge, courses, Ash, hot rocks, the Big One and the Magma tree work as they do in grow the volcano (src/next/grow), copied here so that version is untouched.
 * No graphics and no chance here, so the page, the tests and the simulator all play the same game. Every number is in numbers.json.
 */
import type { Numbers } from './numbers';

/** The save's name and version. A save from any other version is refused. */
export const SAVE = { game: 'eruption-day-walk', version: 1 } as const;

export interface Game {
  heat: number; ash: number; magma: number; /** All the Heat ever made, for the page and the simulator to read. */ made: number;
  /** How long each line is, smallest kind first. */ lines: number[];
  /** What is in the crater unburned, and what is waiting on the road, in things of each kind. */ crater: number[]; road: number[];
  /** How far the fire has climbed since the last eruption: kind k burns once this is k or more. Chickens always burn. */ fire: number;
  /** Whether the gate is shut. */ shut: boolean;
  /** What is left of the last thing broken, in the room it takes, and the Heat each bit of it gives as it burns. */ wreck: number; wreckHeat: number;
  /** The digging chain, lowest first: how many of each, and how many were bought (for prices that rise). */ dig: number[]; dug: number[];
  /** For each material: what is dug up, and what is forged and ready to build with. */ ore: number[]; blocks: number[];
  /** The volcano's body: how many courses it has, kept as two halves for the picture. Only their sum counts. */ wide: number; tall: number;
  /** Things in the sky broken, lowest first. */ broken: number; /** The highest an eruption ever went, in meters. */ best: number; eruptions: number;
  /** Seconds since the last eruption, time away included. */ age: number;
  /** Hot rocks lying about after an eruption, each worth this much Ash to whoever picks it up. */ bombs: number[];
  /** Big Ones set off, and the tree bought with their Magma, by id. */ bigs: number; tree: string[]; /** Seconds since the last Big One. */ run: number;
  /** Seconds that have passed but are not yet a whole tick. */ part: number;
}
export interface Report { /** Meters. It stops at the thing it breaks. */ height: number; before: number; ash: number; broke: number | null; /** What went in. */ load: number; pressure: number; big: boolean; magma: number }

const zero = (list: unknown[]) => list.map(() => 0), log = Math.log10;
export const newGame = (N: Numbers): Game => ({ heat: 0, ash: 0, magma: 0, made: 0, lines: zero(N.lines), crater: zero(N.lines), road: zero(N.lines), fire: 0, shut: false, wreck: 0, wreckHeat: 0, dig: zero(N.diggers), dug: zero(N.diggers), ore: zero(N.materials), blocks: zero(N.materials), wide: 0, tall: 0, broken: 0, best: 0, eruptions: 0, age: 1e6, bombs: [], bigs: 0, tree: [], run: 0, part: 0 });
export const isOver = (g: Game, N: Numbers) => g.broken >= N.sky.length;
/** The next thing up there to break. */
export const next = (g: Game, N: Numbers) => N.sky[g.broken] as Numbers['sky'][number] | undefined;
/** Whether the thing that opens this has been broken. Nothing shuts again, not even after a Big One. */
export const opened = (g: Game, N: Numbers, opens: string) => !opens || N.sky.findIndex((s) => s.id === opens) < g.broken;
/** What a branch of the tree is worth: its power once bought, and `or` until then. */
export const leaf = (g: Game, N: Numbers, id: string, or = 1) => (g.tree.includes(id) ? N.tree.find((t) => t.id === id)!.power : or);

// ---- The body: the crater, the walls and the road. As in grow the volcano, with the road added. ----
export const courses = (g: Game) => g.wide + g.tall;
/** How much the crater fits, counted in chickens, and how much Heat the walls hold as pressure. Every course multiplies both. */
export const sizeOf = (g: Game, N: Numbers) => N.body.size * N.body.wide ** (courses(g) / 2) * leaf(g, N, 'bedrock') * leaf(g, N, 'crater');
export const strength = (g: Game, N: Numbers) => N.body.strength * N.body.tall ** (courses(g) / 2) * leaf(g, N, 'bedrock') * leaf(g, N, 'walls');
/** How much longer the road is than the sandcastle's: every line sends this many times as much. */
export const roadLength = (g: Game, N: Numbers) => (1 + N.road.per * courses(g)) * N.road.each ** courses(g);
/** How much the road holds when it backs up, counted in chickens: so many craters' worth. */
export const roadFits = (g: Game, N: Numbers) => N.road.holds * sizeOf(g, N);
/** The material the next course takes, or -1 when the volcano is finished. So many courses of each, in order. */
export const nextMaterial = (g: Game, N: Numbers) => { const m = Math.floor(courses(g) / N.body.each); return m < N.materials.length ? m : -1; };
/** The material the top course is made of. -1 for the bare sandcastle. */
export const tier = (g: Game, N: Numbers) => (courses(g) ? Math.min(N.materials.length - 1, Math.floor((courses(g) - 1) / N.body.each)) : -1);
/** Forged materials are built from blocks. Sand and rock go on as they come out of the ground. */
export const forged = (N: Numbers, m: number) => N.materials[m].heat > 0;
export const stock = (g: Game, N: Numbers, m: number) => (forged(N, m) ? g.blocks[m] : g.ore[m]);
/** What the next course costs, in blocks of its material. It rises with every course of that material. */
export const coursePrice = (g: Game, N: Numbers) => (N.body.course * N.body.grow ** (courses(g) % N.body.each)) / leaf(g, N, 'mason');
export const canBuild = (g: Game, N: Numbers) => { const m = nextMaterial(g, N); return m >= 0 && opened(g, N, N.materials[m].opens) && !isOver(g, N) && stock(g, N, m) >= coursePrice(g, N); };
/** Builds the next course: the crater fits more, the walls hold more, and the road is longer. */
export function build(g: Game, N: Numbers): boolean {
  if (!canBuild(g, N)) return false;
  const m = nextMaterial(g, N), c = coursePrice(g, N); if (forged(N, m)) g.blocks[m] -= c; else g.ore[m] -= c; g[g.wide <= g.tall ? 'wide' : 'tall']++; return true;
}

// ---- The lines, the road and the fire. ----
/** How many times as much a line sends for being long: it walks so many times as many abreast at every so many lengths (every length, when `abreast.every` is 1). */
export const abreast = (N: Numbers, n: number) => N.abreast.times ** Math.floor(n / N.abreast.every);
/** How many things of a kind set off up the road each second. */
export const sends = (g: Game, N: Numbers, k: number, n = g.lines[k]) => n * N.lines[k].rate * abreast(N, n) * roadLength(g, N) * leaf(g, N, 'hatch') * leaf(g, N, 'core');
/** The Heat one thing of a kind gives by burning. */
export const worth = (g: Game, N: Numbers, k: number) => N.lines[k].worth * leaf(g, N, 'hens') * (1 + leaf(g, N, 'stoker', 0) * N.hand.stokeShare);
/** The kinds that are open, counted from the smallest. They open in order, so this is also one past the biggest open kind. */
export const kinds = (g: Game, N: Numbers) => { let k = 0; while (k < N.lines.length && opened(g, N, N.lines[k].opens)) k++; return k; };
/** Whether a kind is burning. Chickens always are; each bigger kind catches from the one below. */
export const alight = (g: Game, k: number) => g.fire >= k;
/** How long the fire takes to climb from one kind to the next with kindling enough, in seconds. A bigger mountain's fire climbs more slowly. */
export const catchTime = (g: Game, N: Numbers) => N.fire.catch * N.fire.slower ** Math.max(0, tier(g, N));
/** How fast the fire is climbing to a kind, 0 to 1: full speed when so many of the kind below walk in for each one of it. Never quite still, so nobody is stuck. */
export function kindling(g: Game, N: Numbers, k: number): number {
  const big = sends(g, N, k); if (!(big > 0) || !N.lines[k].light) return 1;
  return Math.max(N.fire.slow, Math.min(1, sends(g, N, k - 1) / (N.lines[k].light * big)));
}
/** The top of the fire: every open kind alight. */
const fireTop = (g: Game, N: Numbers) => Math.max(0, kinds(g, N) - 1);
/** Moves the fire on by so many seconds of climbing (or of dying down, below zero). */
function climb(g: Game, N: Numbers, seconds: number) {
  const top = fireTop(g, N), each = catchTime(g, N);
  if (seconds < 0) { g.fire = Math.max(0, g.fire + (seconds * N.fire.cool)); return; }
  for (let i = 0; i < N.lines.length + 1 && seconds > 0 && g.fire < top; i++) {
    const k = Math.min(top, Math.floor(g.fire + 1e-9) + 1), speed = kindling(g, N, k) / each, need = (k - g.fire) / speed;
    if (need <= seconds) { g.fire = k; seconds -= Math.max(0, need); } else { g.fire += seconds * speed; seconds = 0; }
  }
  if (g.fire > top) g.fire = top;
}
/** The room taken in the crater and on the road, counted in chickens. The wreck lies in the crater too. */
export const inCrater = (g: Game, N: Numbers) => g.crater.reduce((s, n, k) => s + n * N.lines[k].weight, 0) + g.wreck;
export const onRoad = (g: Game, N: Numbers) => g.road.reduce((s, n, k) => s + n * N.lines[k].weight, 0);
/** How much sets off up the road each second, counted in chickens. */
export const walking = (g: Game, N: Numbers) => N.lines.reduce((s, x, k) => s + sends(g, N, k) * x.weight, 0);
/** The mountain's own warmth: a little Heat a second whatever happens, so nobody is ever left with nothing. */
const warm = (g: Game, N: Numbers) => N.hand.warm + leaf(g, N, 'stoker', 0) * N.hand.stoke * leaf(g, N, 'picks');
/** Heat a second right now: what is burning in the crater at this moment. */
export const heatRate = (g: Game, N: Numbers) => g.crater.reduce((s, n, k) => s + (alight(g, k) ? (n / N.lines[k].burn) * worth(g, N, k) : 0), 0) + (g.wreck / N.wreck.burn) * g.wreckHeat + warm(g, N);
/** The room a line fills in the crater once the fire is fully lit and it has settled, counted in chickens: what it sends, for as long as each takes to burn. `n` is the line's length, if not its own. */
export const roomOf = (g: Game, N: Numbers, k: number, n = g.lines[k]) => sends(g, N, k, n) * N.lines[k].weight * N.lines[k].burn;
/** The room all the lines fill between them once settled. */
export const wanted = (g: Game, N: Numbers) => N.lines.reduce((s, _, k) => s + roomOf(g, N, k), 0);
/** How much of what the lines send the crater can take once the fire is fully lit, 0 to 1. Under 1, the mountain is too small a dump and the road backs up. */
export function fits(g: Game, N: Numbers): number { const want = wanted(g, N); return want > 0 ? Math.min(1, sizeOf(g, N) / want) : 1; }
/** How full of what the lines send the crater is once settled, 0 to 1. */
export const used = (g: Game, N: Numbers) => Math.min(1, wanted(g, N) / sizeOf(g, N));
/** What lies unburned in the crater once the fire is fully lit and everything has settled, counted in chickens. */
export const steadyLoad = (g: Game, N: Numbers) => fits(g, N) * wanted(g, N);
/**
 * How many more lengths of a line the mountain has room for, up to `upTo`. A line cannot be lengthened past what the crater can burn, because a length that only backs the road up does nothing.
 * (With `offer.room` at 0 the rule is off and any length may be bought, as in the first slice.)
 */
export function roomFor(g: Game, N: Numbers, k: number, upTo = 1): number {
  if (!N.offer.room) return upTo; const S = sizeOf(g, N) * (1 + 1e-9), rest = wanted(g, N) - roomOf(g, N, k);
  let n = 0; while (n < upTo && rest + roomOf(g, N, k, g.lines[k] + n + 1) <= S) n++; return n;
}
/** Heat a second with the fire fully lit and the gate open: what the lines and the crater come to when left alone. */
export const fullRate = (g: Game, N: Numbers) => fits(g, N) * N.lines.reduce((s, _, k) => s + sends(g, N, k) * worth(g, N, k), 0) + warm(g, N);

/** One tick. Returns the Heat it made, and whether anything is still changing. */
function tick(g: Game, N: Numbers, dt: number): { made: number; still: boolean } {
  const K = kinds(g, N), fire = g.fire; let moved = 0, made = warm(g, N) * dt;
  // The fire climbs while the gate is open, and dies down while it is shut.
  climb(g, N, g.shut ? -dt : dt);
  // What is alight burns: each thing takes about its burning time.
  for (let k = 0; k < K; k++) if (g.crater[k] > 0 && alight(g, k)) { const b = g.crater[k] * -Math.expm1(-dt / N.lines[k].burn); g.crater[k] -= b; made += b * worth(g, N, k); }
  if (g.wreck > 0) { const b = g.wreck * -Math.expm1(-dt / N.wreck.burn); g.wreck = g.wreck - b < 1e-9 ? 0 : g.wreck - b; made += b * g.wreckHeat; moved = 1; }
  // The lines send onto the road, as far as it has room.
  const sent = N.lines.map((_, k) => (k < K ? sends(g, N, k) * dt : 0)), heavy = sent.reduce((s, n, k) => s + n * N.lines[k].weight, 0);
  if (heavy > 0) { const on = Math.min(1, Math.max(0, roadFits(g, N) - onRoad(g, N)) / heavy); for (let k = 0; k < K; k++) { g.road[k] += sent[k] * on; } }
  // The road empties into the crater, as far as that has room. A shut gate lets nothing in.
  if (!g.shut) {
    const waiting = onRoad(g, N), room = sizeOf(g, N) - inCrater(g, N);
    if (waiting > 0 && room > 0) { const go = Math.min(1, room / waiting); for (let k = 0; k < K; k++) { const n = g.road[k] * go; g.crater[k] += n; g.road[k] -= n; } }
  }
  g.heat += made; g.made += made;
  if (!moved && g.fire === fire) { for (let k = 0; k < K && !moved; k++) { const c = g.crater[k], r = g.road[k]; if (last.c[k] === undefined || Math.abs(c - last.c[k]) > 1e-10 * (1 + c) || Math.abs(r - last.r[k]) > 1e-10 * (1 + r)) moved = 1; } } else moved = 1;
  for (let k = 0; k < N.lines.length; k++) { last.c[k] = g.crater[k]; last.r[k] = g.road[k]; }
  return { made, still: !moved };
}
/** The crater and road as they stood after the tick before, to tell when nothing is changing any more. Only read inside one `pass`. */
const last = { c: [] as number[], r: [] as number[] };

/** One digging chain for a stretch of time, in one sum: each row is a polynomial in time. Returns what the lowest row made. */
function grow(counts: number[], r: number[], seconds: number): number {
  let n = counts.length, made = 0; while (n && !counts[n - 1]) n--;
  for (let j = -1; j < n - 1; j++) {
    let add = 0, way = 1;
    for (let i = j + 1, d = 1; i < n; i++, d++) { way *= (r[i] * seconds) / d; add += counts[i] * way; }
    if (j < 0) made = add; else counts[j] += add;
  }
  return made;
}
/** How fast one of a digging row makes the row under it. For diggers, ore. */
export const digRate = (g: Game, N: Numbers, k: number) => N.diggers[k].rate * (k ? 1 : leaf(g, N, 'seams') * (1 + leaf(g, N, 'sapper', 0) * N.hand.digShare));
export const oreRate = (g: Game, N: Numbers) => g.dig[0] * digRate(g, N, 0) + (seams(g, N).length ? leaf(g, N, 'sapper', 0) * N.hand.dig * leaf(g, N, 'picks') : 0);
/** The seams that can be dug: every open material with ground of its own. */
export const seams = (g: Game, N: Numbers) => N.materials.map((_, m) => m).filter((m) => opened(g, N, N.materials[m].opens) && !N.materials[m].from);
/** The seam a material is made from: its own ground, or another material's. */
export const seamOf = (N: Numbers, m: number): number => (N.materials[m].from ? N.materials.findIndex((x) => x.id === N.materials[m].from) : m);

/**
 * Lets any stretch of time pass. `share` is how much of it the lines, the fire and the diggers get; the mountain's rest between eruptions always passes in full.
 * The road, the crater and the fire move in whole ticks, and what is left over is kept, so many short waits come to the same as one long one.
 * Once nothing is changing any more (the fire is up and the crater is steady) the rest of a long wait is one sum, so a night away costs no more to work out than a minute.
 */
export function pass(g: Game, N: Numbers, seconds: number, share = 1) {
  if (!(seconds > 0)) return;
  const s = seconds * share, open = seams(g, N), dug = grow(g.dig, g.dig.map((_, k) => digRate(g, N, k)), s) + (open.length ? leaf(g, N, 'sapper', 0) * N.hand.dig * leaf(g, N, 'picks') * s : 0);
  for (const m of open) g.ore[m] += dug / N.materials[m].hard;
  g.part += s; const n = Math.floor(g.part / N.tick + 1e-9); g.part = Math.max(0, g.part - n * N.tick); last.c.length = 0; last.r.length = 0;
  for (let i = 0; i < n; i++) { const t = tick(g, N, N.tick); if (t.still) { const rest = n - i - 1; g.heat += t.made * rest; g.made += t.made * rest; break; } }
  g.age += seconds; g.run += seconds;
}
/** The share of a stretch with the page shut or hidden that counts. The first minute of an absence counts in full and the rest at the away rate, so a longer time away never earns less than a shorter one. */
export function awayShare(N: Numbers, seconds: number, before = 0): number {
  if (!(seconds > 0)) return 1; const full = Math.min(seconds, Math.max(0, N.away.after - before));
  return (full + (seconds - full) * N.away.rate) / seconds;
}
/** Time with nobody there. */
export function away(g: Game, N: Numbers, seconds: number, before = 0) { pass(g, N, seconds, awayShare(N, seconds, before)); }

// ---- Hands. ----
/** A press on the volcano blows on the fire: a little Heat, more the more is burning, and the next kind catches a little sooner. */
export const stokeFor = (g: Game, N: Numbers) => (N.hand.stoke + N.hand.stokeShare * (heatRate(g, N) - warm(g, N))) * leaf(g, N, 'picks');
export function stoke(g: Game, N: Numbers): number { const n = stokeFor(g, N); g.heat += n; g.made += n; if (!g.shut) climb(g, N, N.hand.blow); return n; }
/** A press on a seam: a little of it, and more the more the diggers bring up. */
export const digFor = (g: Game, N: Numbers, m: number) => ((N.hand.dig + N.hand.digShare * g.dig[0] * digRate(g, N, 0)) * leaf(g, N, 'picks')) / N.materials[m].hard;
export function digUp(g: Game, N: Numbers, m: number): number { if (!seams(g, N).includes(m)) return 0; const n = digFor(g, N, m); g.ore[m] += n; return n; }

// ---- Buying: longer lines with Heat, diggers with Ash. ----
type Line = 'lines' | 'dig';
/** What the next length of a line costs in Heat, or the next of a digging row in Ash and some of the row under it. A price rises with each one bought. */
/** How many times the last a new one costs: a line's length has its own step. */
export const riseOf = (N: Numbers, line: Line) => (line === 'lines' ? N.abreast.rise : N.rise);
export function price(g: Game, N: Numbers, line: Line, k: number) {
  if (line === 'lines') return { coin: N.lines[k].heat * N.abreast.rise ** g.lines[k], below: 0 };
  return { coin: N.diggers[k].ash * N.rise ** g.dug[k], below: k ? N.diggers[k].below : 0 };
}
/** How many the Buy button would buy: all there is Heat (or Ash) and row below for. */
export function most(g: Game, N: Numbers, line: Line, k: number): number {
  if (!opened(g, N, (line === 'lines' ? N.lines : N.diggers)[k].opens) || isOver(g, N)) return 0;
  const p = price(g, N, line, k), have = line === 'lines' ? g.heat : g.ash, rise = riseOf(N, line);
  const byCoin = rise > 1 ? Math.log(1 + (have * (rise - 1)) / p.coin) / Math.log(rise) : have / p.coin;
  const n = Math.floor(Math.min(byCoin, p.below ? g.dig[k - 1] / p.below : Infinity) * (1 + 1e-12) + 1e-9);
  return line === 'lines' && n >= 1 ? roomFor(g, N, k, Math.min(n, 1e4)) : n;
}
/** What is on offer for each line, so a page can show it with no message: its price, whether there is Heat for a length, whether the mountain has room for one, and so whether it can be bought. A kind not yet open is not listed. */
export interface Offer { k: number; id: string; price: number; /** Lengths there is Heat for. */ heat: number; /** Whether the crater has room for one more length. */ room: boolean; /** Whether the button works. */ on: boolean; /** What is missing when it does not. */ short: '' | 'heat' | 'room' }
export function offers(g: Game, N: Numbers): Offer[] {
  if (isOver(g, N)) return [];
  return N.lines.map((x, k) => ({ x, k })).filter(({ x }) => opened(g, N, x.opens)).map(({ x, k }) => {
    const rise = N.abreast.rise, price = N.lines[k].heat * rise ** g.lines[k], heat = Math.floor((rise > 1 ? Math.log(1 + (g.heat * (rise - 1)) / price) / Math.log(rise) : g.heat / price) * (1 + 1e-12) + 1e-9), room = roomFor(g, N, k, 1) >= 1;
    return { k, id: x.id, price, heat, room, on: room && heat >= 1, short: !room ? 'room' as const : heat < 1 ? 'heat' as const : '' as const };
  });
}
export function buy(g: Game, N: Numbers, line: Line, k: number, only = Infinity): number {
  const n = Math.min(only, most(g, N, line, k)), p = price(g, N, line, k), rise = riseOf(N, line); if (n < 1) return 0;
  const cost = rise > 1 ? (p.coin * (rise ** n - 1)) / (rise - 1) : n * p.coin;
  if (line === 'lines') { g.heat = Math.max(0, g.heat - cost); g.lines[k] += n; return n; }
  g.ash = Math.max(0, g.ash - cost); g.dug[k] += n;
  if (k) { g.dig[k - 1] = Math.max(0, g.dig[k - 1] - n * p.below); g.dug[k - 1] = Math.min(g.dug[k - 1], Math.floor(g.dig[k - 1])); } g.dig[k] += n; return n;
}

// ---- The forge. As in grow the volcano. ----
/** The pressure the mountain has now: the Heat held, as far as the walls can take it. */
export const pressure = (g: Game, N: Numbers) => Math.min(g.heat, strength(g, N));
/** What one block costs to forge. */
export const recipe = (g: Game, N: Numbers, m: number) => ({ ore: N.materials[m].ore, heat: N.materials[m].heat / leaf(g, N, 'bellows'), ash: N.materials[m].ash, temp: N.materials[m].temp });
/** The forge only works on a material while the mountain holds enough Heat to melt it. */
export const cold = (g: Game, N: Numbers, m: number) => g.heat < N.materials[m].temp;
/** How many blocks the forge would make: all there is ore, Heat and Ash for, once the mountain is hot enough. */
export function mostForge(g: Game, N: Numbers, m: number): number {
  if (!forged(N, m) || !opened(g, N, N.materials[m].opens) || isOver(g, N) || cold(g, N, m)) return 0;
  const r = recipe(g, N, m); return Math.floor(Math.min(g.ore[seamOf(N, m)] / r.ore, g.heat / r.heat, r.ash ? g.ash / r.ash : Infinity) * (1 + 1e-12) + 1e-9);
}
export function forge(g: Game, N: Numbers, m: number, only = Infinity): number {
  const n = Math.min(only, mostForge(g, N, m)), r = recipe(g, N, m); if (n < 1) return 0;
  g.ore[seamOf(N, m)] = Math.max(0, g.ore[seamOf(N, m)] - n * r.ore); g.heat = Math.max(0, g.heat - n * r.heat); g.ash = Math.max(0, g.ash - n * r.ash); g.blocks[m] += n; return n;
}

// ---- The gate. ----
/** The gate is switched off in the second slice (`gate.on` at 0): its rules stay here, and nothing can shut it. */
export const hasGate = (g: Game, N: Numbers) => N.gate.on > 0 && opened(g, N, N.gate.opens);
/** Shuts the gate: the road backs up, nothing goes in, and the fire starts to die down. Only once the forge is open. */
export function shut(g: Game, N: Numbers): boolean { if (!hasGate(g, N) || g.shut || isOver(g, N)) return false; g.shut = true; return true; }
/** Opens the gate: the queue goes in at once, unburned, heaped up to so many times what the crater fits. What doesn't fit stays on the road. Returns the room what went in takes. */
export function open(g: Game, N: Numbers): number {
  if (!g.shut) return 0; g.shut = false;
  const waiting = onRoad(g, N), room = sizeOf(g, N) * N.gate.heap - inCrater(g, N); if (!(waiting > 0) || !(room > 0)) return 0;
  const go = Math.min(1, room / waiting); g.road.forEach((n, k) => { g.crater[k] += n * go; g.road[k] -= n * go; }); return waiting * go;
}

// ---- Eruptions. ----
/** What an eruption would throw: everything in the crater that hasn't burned, the wreck included. */
export const load = (g: Game, N: Numbers) => inCrater(g, N);
/** How hard it goes up: what went in, times the pressure behind it, times how hard a mountain throws (`body.throw`: above 1, a thing in the sky can be broken by a smaller mountain than its need alone says, so building past it is a choice). */
export const reach = (g: Game, N: Numbers) => load(g, N) * pressure(g, N) * N.body.throw;
/** The hardest this mountain could throw by the ordinary way: a full crater behind full walls. The gate heaps more in. */
export const bodyReach = (g: Game, N: Numbers) => sizeOf(g, N) * strength(g, N) * N.body.throw;
/** How high that is, in meters: read off the sky, where each thing has what it takes and the height it hangs at. */
export function heightOf(N: Numbers, r: number): number {
  if (r <= 0) return 0;
  const S = N.sky, i = S.findIndex((s) => r < s.need);
  if (i === 0) return S[0].height * (r / S[0].need);
  const [a, b] = i < 0 ? [S.at(-2)!, S.at(-1)!] : [S[i - 1], S[i]];
  return a.height * (b.height / a.height) ** (log(r / a.need) / log(b.need / a.need));
}
export const reaches = (g: Game, N: Numbers) => { const t = next(g, N); return !!t && reach(g, N) >= t.need; };
/** How far along the way to the next thing, 0 to 1, counted in powers of ten. */
export function along(g: Game, N: Numbers): number { const t = next(g, N), r = reach(g, N); return !t ? 1 : r <= 1 ? 0 : Math.min(1, log(r) / log(t.need)); }
/** What holds the next eruption back from the next thing: too little unburned in the crater, too little Heat, or the mountain itself. '' when it would get there. */
export function held(g: Game, N: Numbers): '' | 'load' | 'heat' | 'body' {
  const t = next(g, N); if (!t || reach(g, N) >= t.need) return '';
  const S = sizeOf(g, N), P = strength(g, N), c = load(g, N) / S, h = g.heat / P;
  if (bodyReach(g, N) < t.need && (c >= 1 || h >= 1)) return 'body';
  return c <= h ? 'load' : 'heat';
}
/** How long the mountain takes to gather itself after an eruption, in seconds. A bigger one takes longer. */
export const settle = (g: Game, N: Numbers) => N.ash.settle * N.ash.slower ** Math.max(0, tier(g, N));
/** How ready it is, 0 to 1. An eruption straight after another pays almost no Ash. */
export const ready = (g: Game, N: Numbers) => Math.min(1, g.age / settle(g, N)) ** 2;
/** Ash for an eruption: more the harder it goes. Less if the mountain had no time to gather itself. */
export const ashFor = (g: Game, N: Numbers, hard = reach(g, N)) => Math.floor(N.ash.per * hard ** N.ash.power * ready(g, N) * leaf(g, N, 'ashfall'));
export const canErupt = (g: Game, N: Numbers) => load(g, N) >= 1 && pressure(g, N) >= 1 && !isOver(g, N);

/** What falls when a thing is broken: a wreck that walks in once. It takes so much of the crater's room, and burning all of it gives so many times what the walls hold. */
function fall(g: Game, N: Numbers) { const room = N.wreck.load * sizeOf(g, N); g.wreck = room; g.wreckHeat = (N.wreck.heat * strength(g, N)) / room; }
/** Throws everything unburned in the crater, with the Heat the walls hold. It breaks the next thing if it gets there, and stops there. The fire goes out. The lines, the road and everything else stay. */
export function erupt(g: Game, N: Numbers): Report | null {
  if (!canErupt(g, N)) return null;
  const L = load(g, N), P = pressure(g, N), r = reach(g, N), t = next(g, N)!, hit = r >= t.need, height = hit ? t.height : heightOf(N, r), before = g.best, all = ashFor(g, N, r);
  const lying = Math.floor(all * N.bombs.share), ash = all - lying * N.bombs.n, broke = hit ? g.broken : null;
  g.crater = zero(g.crater); g.wreck = 0; g.wreckHeat = 0; g.fire = 0; g.heat -= P; g.ash += ash; g.best = Math.max(before, height); g.eruptions++; g.age = 0;
  if (hit) { g.broken++; if (!isOver(g, N)) fall(g, N); }
  if (lying > 0) g.bombs = [...g.bombs, ...Array.from({ length: N.bombs.n }, () => lying)].slice(-N.bombs.most);
  return { height, before, ash, broke, load: L, pressure: P, big: false, magma: 0 };
}
/** Picks up one hot rock. */
export function pick(g: Game, i = 0): number { const [n] = g.bombs.splice(i, 1); if (n) g.ash += n; return n ?? 0; }

// ---- The Big One and the tree. As in grow the volcano. ----
/** Everything the Big One throws in, counted in chickens: what is in the crater and on the road, and every line where it stands. */
export const everything = (g: Game, N: Numbers) => inCrater(g, N) + onRoad(g, N) + g.lines.reduce((s, n, k) => s + n * N.lines[k].weight * N.big.line, 0);
/** How hard the Big One goes. The mountain goes in too, so it throws several times what its crater fits and its walls hold. */
export const bigLoad = (g: Game, N: Numbers) => Math.min(everything(g, N), sizeOf(g, N) * N.big.more);
export const bigPressure = (g: Game, N: Numbers) => Math.min(g.heat, strength(g, N) * N.big.more);
export const bigReach = (g: Game, N: Numbers) => bigLoad(g, N) * bigPressure(g, N) * N.body.throw;
/** Magma for a Big One: the mountain itself melts down, so it goes by how many courses were built. */
export const magmaFor = (g: Game, N: Numbers) => Math.floor(N.big.per * Math.max(0, courses(g) - N.big.floor) ** N.big.power);
export const canBig = (g: Game, N: Numbers) => opened(g, N, N.big.opens) && !isOver(g, N) && magmaFor(g, N) >= 1;
/** The Big One: every line goes in, and the mountain too, with what was dug and forged for it. Magma, the tree, the diggers and everything broken stay. */
export function bigOne(g: Game, N: Numbers): Report | null {
  if (!canBig(g, N)) return null;
  const r = bigReach(g, N), t = next(g, N)!, hit = r >= t.need, height = hit ? t.height : heightOf(N, r), before = g.best, magma = magmaFor(g, N), L = bigLoad(g, N), P = bigPressure(g, N);
  Object.assign(g, newGame(N), { magma: g.magma + magma, made: g.made, tree: g.tree, dig: g.dig, dug: g.dug, broken: g.broken + (hit ? 1 : 0), best: Math.max(before, height), eruptions: g.eruptions + 1, bigs: g.bigs + 1, age: 0 });
  const nest = leaf(g, N, 'nest', 0); N.lines.forEach((x, k) => { if (opened(g, N, x.opens)) g.lines[k] = nest; });
  return { height, before, ash: 0, broke: hit ? g.broken - 1 : null, load: L, pressure: P, big: true, magma };
}
export const canGrow = (g: Game, N: Numbers, id: string) => { const t = N.tree.find((x) => x.id === id); return !!t && !g.tree.includes(id) && (!t.needs || g.tree.includes(t.needs)) && g.magma >= t.magma; };
/** Buys a branch of the tree. It stays for good. */
export function growTree(g: Game, N: Numbers, id: string): boolean { if (!canGrow(g, N, id)) return false; g.magma -= N.tree.find((x) => x.id === id)!.magma; g.tree.push(id); return true; }

// ---- The save. Its own shape and version: no other version's save is read. Everything in a list goes by its id, so a new kind never shifts an old save. ----
export interface Save { game: string; version: number; g: Record<string, unknown> }
export function toSave(g: Game, N: Numbers): Save {
  const by = (list: { id: string }[], from: number[]) => Object.fromEntries(list.map((x, k) => [x.id, from[k] ?? 0]));
  return { ...SAVE, g: { heat: g.heat, ash: g.ash, magma: g.magma, made: g.made, lines: by(N.lines, g.lines), crater: by(N.lines, g.crater), road: by(N.lines, g.road), fire: g.fire, shut: g.shut, wreck: g.wreck, wreckHeat: g.wreckHeat,
    dig: by(N.diggers, g.dig), dug: by(N.diggers, g.dug), ore: by(N.materials, g.ore), blocks: by(N.materials, g.blocks), wide: g.wide, tall: g.tall, sky: N.sky.slice(0, g.broken).map((s) => s.id), best: g.best, eruptions: g.eruptions, age: g.age, bombs: [...g.bombs], bigs: g.bigs, tree: [...g.tree], run: g.run, part: g.part } };
}
/** Reads a save back. Null for anything that isn't this version's save. Numbers that are missing, negative or not numbers come back as a fresh game's. */
export function fromSave(save: unknown, N: Numbers): Game | null {
  const f = save as Save | null; if (!f || f.game !== SAVE.game || f.version !== SAVE.version || !f.g || typeof f.g !== 'object') return null;
  const s = f.g as Record<string, unknown>, g = newGame(N), num = (v: unknown, or: number) => (typeof v === 'number' && Number.isFinite(v) && v >= 0 ? v : or);
  const each = (list: { id: string }[], from: unknown, into: number[]) => list.forEach((x, k) => { into[k] = num((from as Record<string, unknown> | undefined)?.[x.id], 0); });
  for (const key of ['heat', 'ash', 'magma', 'made', 'fire', 'wreck', 'wreckHeat', 'wide', 'tall', 'best', 'eruptions', 'age', 'bigs', 'run', 'part'] as const) g[key] = num(s[key], g[key]);
  each(N.lines, s.lines, g.lines); each(N.lines, s.crater, g.crater); each(N.lines, s.road, g.road); each(N.diggers, s.dig, g.dig); each(N.diggers, s.dug, g.dug); each(N.materials, s.ore, g.ore); each(N.materials, s.blocks, g.blocks);
  g.shut = s.shut === true; g.bombs = Array.isArray(s.bombs) ? s.bombs.map((n) => num(n, 0)) : []; g.tree = Array.isArray(s.tree) ? s.tree.filter((id) => N.tree.some((t) => t.id === id)) : [];
  g.broken = 1 + Math.max(-1, ...(Array.isArray(s.sky) ? s.sky : []).map((id) => N.sky.findIndex((x) => x.id === id)));
  g.lines = g.lines.map(Math.floor); g.fire = Math.min(g.fire, fireTop(g, N)); return g;
}
