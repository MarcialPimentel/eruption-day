/**
 * Every figure, once, as hand-cut shapes. The same shapes stand up in the 3D world and become the icons in the menus.
 * x goes right, y goes up, feet at 0, and a grown villager is about 130 tall. A figure is a pile of plates, back to front.
 */
import { tones, type Tone } from './theme';

export type Cut = { p: number[]; c: Tone; glow?: boolean };
export type Stage = 0 | 1 | 2;
export type Pose = 'stand' | 'shift' | 'throw' | 'awe' | 'cheer' | 'cheer2' | 'bored' | 'away';

const rnd = (seed: number) => () => ((seed = (seed * 16807 + 11) % 2147483647) / 2147483647);
/** Breaks straight edges into uneven chisel cuts, the same way every time. */
export function rough(p: number[], amp = 1.3, every = 16): number[] {
  const out: number[] = [], n = p.length / 2, r = rnd(Math.abs(Math.round(p[0] * 91 + p[1] * 37 + p[2] * 13 + n * 101)) + 1);
  for (let i = 0; i < n; i++) {
    const x = p[i * 2], y = p[i * 2 + 1], j = (i + 1) % n, dx = p[j * 2] - x, dy = p[j * 2 + 1] - y, l = Math.hypot(dx, dy) || 1, k = Math.min(5, Math.floor(l / every));
    out.push(x, y);
    for (let s = 1; s <= k; s++) { const t = (s + (r() - .5) * .6) / (k + 1), a = (r() - .5) * 2 * amp; out.push(x + dx * t - dy / l * a, y + dy * t + dx / l * a); }
  }
  return out;
}
const moved = (cs: Cut[], f: (x: number, y: number) => [number, number]): Cut[] => cs.map((c) => { const p: number[] = []; for (let i = 0; i < c.p.length; i += 2) p.push(...f(c.p[i], c.p[i + 1])); return { ...c, p }; });
export const turn = (cs: Cut[], x: number, y: number, deg: number) => { const a = deg * Math.PI / 180, c = Math.cos(a), s = Math.sin(a); return moved(cs, (u, v) => [x + (u - x) * c - (v - y) * s, y + (u - x) * s + (v - y) * c]); };
export const shift = (cs: Cut[], x: number, y: number, k = 1, kx = k) => moved(cs, (u, v) => [u * kx + x, v * k + y]);
const flip = (cs: Cut[]) => moved(cs, (u, v) => [-u, v]);
/** A solid part: a black block, with its colour plate printed off to the lit side so the far side stays in shadow. */
function solid(p: number[], c: Tone, k = .8, dx = -.09, dy = .05): Cut[] {
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (let i = 0; i < p.length; i += 2) { x0 = Math.min(x0, p[i]); x1 = Math.max(x1, p[i]); y0 = Math.min(y0, p[i + 1]); y1 = Math.max(y1, p[i + 1]); }
  const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, w = x1 - x0, h = y1 - y0, q: number[] = [];
  for (let i = 0; i < p.length; i += 2) q.push(cx + (p[i] - cx) * k + dx * w, cy + (p[i + 1] - cy) * (k + .06) + dy * h);
  return [{ p: rough(p), c: 'ink' }, { p: rough(q, 1.6, 12), c }];
}
/** One stroke of the knife: thick at one end, a point at the other. */
const slash = (x: number, y: number, x2: number, y2: number, w: number, c: Tone, glow = false): Cut => { const l = Math.hypot(x2 - x, y2 - y) || 1, nx = -(y2 - y) / l * w / 2, ny = (x2 - x) / l * w / 2; return { p: [x + nx, y + ny, x + (x2 - x) * .45 + nx * 1.25, y + (y2 - y) * .45 + ny * 1.25, x2, y2, x + (x2 - x) * .5 - nx * .8, y + (y2 - y) * .5 - ny * .8, x - nx, y - ny], c, glow }; };
const blade = (x: number, y: number, deg: number, len: number, w: number, c: Tone, lit?: Tone, glow = false): Cut[] => {
  const g: Cut[] = [{ p: rough([x - w * .22, y, x - w / 2, y + len * .38, x - w * .28, y + len * .72, x, y + len, x + w * .34, y + len * .62, x + w / 2, y + len * .3, x + w * .2, y], .8, 14), c, glow }];
  if (lit) g.push({ p: [x - w * .06, y + len * .1, x - w * .36, y + len * .4, x - w * .2, y + len * .7, x - w * .01, y + len * .93, x - w * .05, y + len * .5], c: lit, glow });
  return turn(g, x, y, deg);
};

/** The island people's one sign, made up for this game: a mountain with its top open and three strokes leaving it. */
export const sign = (c: Tone = 'bone'): Cut[] => [{ p: [-40, 0, -15, 44, -5, 40, -22, 10, 22, 10, 5, 40, 15, 44, 40, 0], c }, slash(-10, 52, -30, 86, 11, c), slash(0, 52, 0, 100, 12, c), slash(10, 52, 30, 86, 11, c)];

/* ---------------------------------------------------------------- people */
export type Who = { stage: Stage; pose: Pose; faces: boolean; look: number; chief?: boolean };
export function person({ stage, pose, faces, look, chief }: Who): Cut[] {
  const live = stage === 2, skin: Tone = live ? (look % 3 === 1 ? 'mint' : 'jade') : stage === 1 ? 'stoneLit' : 'stone';
  const cloth: Tone = stage === 0 ? 'stone' : (['teal', 'bone', 'leaf', 'bone'] as Tone[])[look % 4], back = pose === 'away', out: Cut[] = [];
  const wide = [1, 1.14, .9, 1.06][look % 4];
  // Cloak: only once the people come alive
  if (live || chief) out.push(...solid([-24, 82, 24, 82, 37, 24, 29, 29, 21, 9, 10, 21, -3, 7, -14, 20, -26, 8, -36, 26], live ? 'leaf' : 'teal', .84), slash(-27, 62, -30, 26, 5, 'jade'), slash(-14, 40, -20, 16, 4, 'mint'));
  // Legs, planted wide
  out.push(...solid([-21, 0, -4, 0, -4, 32, -17, 34], skin, .76), ...solid([4, 0, 21, 0, 17, 34, 4, 32], skin, .62, -.14));
  // Chest
  out.push(...solid([-27, 80, -10, 84, 12, 84, 27, 79, 17, 32, -17, 32], cloth, .8));
  if (stage === 0) out.push(slash(-20, 70, -2, 62, 4, 'ink'), slash(-15, 54, -3, 50, 3, 'ink'));
  // A stepped collar over a tunic
  if (stage > 0) { const c: Tone = cloth === 'bone' ? 'teal' : 'bone'; out.push({ p: [-28, 81, 28, 80, 24, 68, 16, 71, 9, 60, 0, 66, -9, 59, -16, 70, -25, 67], c: 'ink' }, { p: [-26, 80, 18, 80, 15, 73, 8, 65, 0, 70, -9, 64, -16, 74, -24, 71], c }, slash(-14, 78, -10, 69, 4, 'ink'), slash(2, 78, 1, 72, 4, 'ink')); }
  // Kilt: a torn hem
  out.push(...solid([-19, 45, 19, 45, 25, 17, 15, 22, 9, 12, 0, 20, -8, 11, -15, 21, -25, 15], cloth, .82));
  out.push({ p: [-19, 46, 19, 46, 18, 40, -18, 39], c: stage ? 'bone' : 'ink' });
  if (stage) out.push(slash(-13, 37, -15, 21, 4, 'ink'), slash(-3, 37, -4, 19, 4, 'ink'), slash(7, 37, 9, 20, 4, 'ink'));
  // Arms swing from the shoulder
  const arm = (): Cut[] => { const a = solid([-41, 78, -26, 82, -22, 70, -25, 47, -23, 31, -38, 30, -41, 50], skin, .76); if (stage === 1) a.push(slash(-40, 66, -27, 62, 5, 'teal'), slash(-39, 56, -28, 53, 4, 'bone')); if (live) a.push(slash(-41, 68, -27, 63, 5, 'bone'), { p: [-39, 58, -33, 54, -34, 50, -29, 46, -36, 49, -35, 53, -40, 55], c: 'orange', glow: true }); return a; };
  // How far each arm is raised, in degrees: 0 hangs, 180 is straight up, below 0 folds in
  const swing: Record<Pose, [number, number]> = { stand: [4, 4], shift: [-6, 8], throw: [155, 60], awe: [128, 46], cheer: [160, 148], cheer2: [132, 164], bored: [-28, -28], away: [8, 8] }, [l, r] = swing[pose];
  const L = turn(arm(), -29, 77, -l), R = turn(flip(arm()), 29, 77, r);
  out.push(...L, ...R);
  // Head: a carved block
  const head: Cut[] = [...solid([-19, 76, -23, 90, -20, 110, 20, 110, 23, 90, 17, 75, 0, 70], skin, .84, -.05)];
  if (!back && faces) {
    // Half the face falls into shadow along the line of the nose; everything else is one slash each
    head.push({ p: [9, 110, 20, 110, 23, 90, 17, 75, 7, 72, 10, 82, 2, 85, 8, 95], c: 'ink' });
    const wideEye = pose === 'awe', sleepy = pose === 'bored', happy = pose === 'cheer' || pose === 'cheer2';
    if (wideEye) head.push({ p: [-18, 102, -4, 103, -3, 90, -17, 89], c: 'bone' }, { p: [-11, 98, -7, 98, -7, 94, -11, 94], c: 'ink' }, { p: [6, 103, 19, 101, 18, 90, 7, 90], c: 'bone' }, { p: [10, 98, 13, 98, 13, 94, 10, 94], c: 'ink' }, { p: [-8, 83, 5, 84, 7, 75, -6, 73], c: 'ink' });
    else {
      head.push({ p: sleepy ? [-19, 98, 0, 97, 0, 92, -18, 93] : [-20, 103, 0, 99.5, 1, 95, -19, 98.5], c: 'ink' });
      head.push({ p: sleepy ? [-15, 93, -3, 92.5, -4, 89, -14, 89] : [-17, 98, -3, 94, -4, 87, -15, 88], c: 'bone' }, { p: sleepy ? [8, 92.5, 17, 93, 16, 89, 9, 89] : [7, 94, 19, 98, 17, 88, 8, 87], c: 'bone' });
      if (happy) head.push({ p: [-12, 84, 9, 85, 5, 76, -6, 75], c: 'ink' }, { p: [-9, 82.5, 6, 83, 4, 80, -7, 79.5], c: 'bone' });
      else head.push(slash(-13, sleepy ? 79 : 81, 6, sleepy ? 81 : 79, 4.5, 'ink'));
    }
    // Awake: the fire inside shows through a crack
    if (live) head.push({ p: [-19, 106, -14, 103, -15, 100, -10, 98.5, -16, 98.5, -15, 102, -20, 103], c: 'orange', glow: true }, { p: [12, 82, 17, 86, 15, 88, 20, 92, 14, 89, 15, 86, 11, 84], c: 'orange', glow: true });
  } else if (!back) head.push(slash(-20, 96, 18, 94, 5, 'ink'), slash(-19, 88, 12, 87, 4, 'ink'));
  // The hat is the mountain itself: a crater on every head
  const hat = live ? 'ink' : stage === 1 ? 'teal' : 'stone';
  // Awake, it erupts: hot shards thrown straight up, close together, so it reads as a blast and not as feathers
  if (live) for (const [x, a, l, k, lit] of [[-7, 24, .62, 'crimson', 'magma'], [7, -26, .6, 'crimson', 'magma'], [-4, 11, .86, 'magma', 'orange'], [5, -10, .8, 'magma', 'orange'], [0, 1, 1, 'orange', 'core']] as [number, number, number, Tone, Tone][]) { const h = (chief ? 58 : 38) * l; head.push(...blade(x, 119, a, h + 5, 14, 'ink'), ...blade(x, 120, a, h, 9, k, lit, true)); }
  head.push(...solid([-25, 106, 25, 106, 13, 128, 6, 124, -1, 129, -7, 124, -13, 128], hat, .82, -.05));
  if (stage) head.push(slash(-20, 111, 18, 111, 4.5, 'bone'));
  if (stage === 1) head.push(slash(-10, 122, -13, 114, 4, 'bone'), slash(0, 122, 0, 114, 4, 'bone'));
  if (live) head.push({ p: [-11, 125, 11, 125, 7, 120, 2, 122, -3, 118, -7, 121], c: 'orange', glow: true });
  const nod = pose === 'awe' ? 13 : pose === 'bored' ? -13 : pose === 'shift' ? 3 : 0;
  out.push(...turn(moved(head, (x, y) => [x * 1.2, 74 + (y - 74) * 1.2]), 0, 76, nod));
  if (chief) out.push(...solid([33, 0, 39, 0, 39, 118, 32, 118], 'wood', .6), ...shift(sign('ink'), 36, 114, .36), ...shift(sign(live ? 'ember' : 'bone'), 35, 115, .31));
  const lean = pose === 'awe' ? 9 : pose === 'throw' ? -9 : 0;
  return shift(lean ? turn(out, 0, 0, lean) : out, 0, 0, 1, wide);
}

/* ---------------------------------------------------------------- the grumblers: stone heads that are half mountain */
export function grumbler(stage: Stage, faces: boolean, awake = false): Cut[] {
  const c: Tone = stage === 0 ? 'stone' : 'teal', out: Cut[] = [];
  if (stage === 2) for (const [x, a, l, k, lit] of [[-17, 30, 40, 'crimson', 'magma'], [17, -32, 38, 'crimson', 'magma'], [-10, 15, 58, 'magma', 'orange'], [11, -14, 54, 'magma', 'orange'], [0, 1, 74, 'orange', 'core']] as [number, number, number, Tone, Tone][]) out.push(...blade(x, 122, a, l + 8, 28, 'ink'), ...blade(x, 124, a, l, 19, k, lit, true));
  out.push(...solid([-70, 0, 70, 0, 66, 15, 58, 16, 57, 28, -58, 28, -59, 16, -68, 15], 'jade', .88, -.03));
  out.push(...solid([-50, 26, 50, 26, 57, 58, 50, 94, 37, 124, 22, 136, 12, 126, -4, 131, -14, 125, -24, 137, -38, 123, -51, 94, -58, 58], c, .88, -.05));
  // Lit planes
  out.push({ p: rough([-49, 90, -36, 118, -22, 130, -18, 104, -34, 92], 2), c: stage ? 'jade' : 'stoneLit' }, { p: rough([-52, 60, -38, 72, -30, 52, -46, 34], 2), c: stage ? 'jade' : 'stoneLit' });
  if (faces) {
    out.push({ p: rough([-48, 100, -6, 84, 0, 92, 8, 84, 47, 101, 44, 84, 12, 70, 0, 78, -12, 70, -46, 85], 1.4), c: 'ink' });
    const eye: Tone = awake ? 'core' : stage === 2 ? 'ember' : stage === 1 ? 'bone' : 'mint', g = awake || stage === 2;
    out.push({ p: [-37, 86, -15, 78, -17, 73, -34, 79], c: eye, glow: g }, { p: [37, 86, 15, 78, 17, 73, 34, 79], c: eye, glow: g });
    // A wedge of a nose with its shadow, and a jaw that sticks out
    out.push({ p: [-3, 90, 5, 90, 15, 59, 4, 54, -12, 58], c: 'ink' }, { p: [-2, 86, 2, 80, 2, 59, -9, 60], c: stage ? 'mint' : 'stoneLit' });
    out.push({ p: rough([-41, 51, 41, 51, 45, 33, -45, 32], 1.5), c: 'ink' }, { p: [-37, 35, -33, 47, -26, 36, -19, 46, -12, 36, -4, 47, 4, 36, 12, 46, 19, 36, 27, 47, 33, 35], c: awake ? 'ember' : stage ? 'bone' : 'stoneLit', glow: awake });
  } else out.push(slash(-46, 96, 42, 92, 9, 'ink'), slash(-48, 78, 40, 74, 8, 'ink'), slash(-50, 60, 42, 57, 8, 'ink'), ...shift(sign(stage ? 'bone' : 'stoneLit'), 0, 32, .34));
  if (stage) out.push(slash(-47, 68, -24, 60, 6, 'bone'), slash(-49, 60, -27, 53, 5, stage === 2 ? 'magma' : 'mint'), slash(48, 68, 28, 60, 5, 'bone'));
  if (stage === 2 || awake) out.push({ p: [-21, 131, -13, 121, -4, 127, 11, 121, 20, 131, 14, 114, 8, 119, 5, 104, 0, 116, -8, 111, -12, 118], c: 'orange', glow: true });
  out.push(slash(-54, 24, -24, 20, 4, 'mint'), slash(-60, 9, -20, 7, 4, 'mint'));
  return out;
}

/* ---------------------------------------------------------------- buildings and leaves */
export function hut(stage: Stage, look = 0): Cut[] {
  const wall: Tone = stage === 0 ? 'stone' : stage === 1 ? 'bone' : 'bone', roof: Tone = stage === 0 ? 'stoneLit' : look % 2 ? 'jade' : 'mint', out: Cut[] = [];
  out.push(...solid([-62, 0, 62, 0, 56, 14, -56, 14], 'jade', .88), ...solid([-44, 12, 44, 12, 38, 62, -38, 62], wall, .84));
  out.push({ p: rough([-13, 12, 13, 12, 10, 46, -8, 47], 1), c: 'ink' });
  if (stage) out.push(slash(-36, 52, 34, 51, 6, stage === 2 ? 'teal' : 'teal'), slash(-34, 41, -16, 40, 4, 'ink'), slash(33, 41, 16, 40, 4, 'ink'));
  if (stage === 2) out.push({ p: [-9, 13, 8, 13, 6, 38, 0, 28, -5, 40], c: 'wood' });
  out.push(...solid([-64, 52, -40, 92, -16, 116, 0, 108, 15, 118, 42, 90, 65, 50, 42, 57, 24, 49, 6, 58, -14, 49, -34, 58], roof, .84, -.05, .03));
  for (let i = 0; i < 6; i++) out.push(slash(-34 + i * 13, 98 - Math.abs(i - 2.4) * 8, -48 + i * 17, 62, 5, 'ink'));
  if (stage) out.push(...shift(sign('ink'), 1, 112, .42), ...shift(sign(stage === 2 ? 'orange' : 'bone'), 0, 114, .36));
  return out;
}
export function bush(look: number): Cut[] {
  const r = rnd(look * 77 + 5), n = 9 + look % 3, out: Cut[] = [], pal: [Tone, Tone][] = [['leaf', 'jade'], ['teal', 'jade'], ['leaf', 'teal'], ['teal', 'mint']];
  for (let i = 0; i < n; i++) { const t = (i % 2 ? 1 : -1) * (1 - Math.floor(i / 2) / (n / 2)), len = 92 - Math.abs(t) * 26 + r() * 22, a = -t * 84 + r() * 10, k = pal[(look + i) % 4]; out.push(...blade(t * 6, 0, a, len, 35, 'ink'), ...blade(t * 6, 2, a, len * .87, 23, k[0], k[1])); }
  return out;
}
export function palm(look: number): Cut[] {
  const r = rnd(look * 31 + 9), lean = look % 2 ? 16 : -13, top = 128 + (look % 3) * 16, out: Cut[] = solid([-8, 0, 9, 0, 5 + lean * .6, top * .55, 4 + lean, top, -5 + lean, top, -5 + lean * .5, top * .5], 'wood', .6, -.12);
  for (let y = 16; y < top - 10; y += 17) out.push(slash(-8 + lean * y / top, y, 7 + lean * y / top, y + 5, 4, 'ink'));
  for (let i = 0; i < 9; i++) { const t = i / 4 - 1, a = -t * 122 + r() * 12, len = 70 + r() * 18; out.push(...blade(lean, top, a, len, 28, 'ink'), ...blade(lean, top, a, len * .9, 17, i % 2 ? 'teal' : 'jade', i % 2 ? 'jade' : 'mint')); }
  return out;
}
export const rock = (look: number): Cut[] => [...solid(look % 2 ? [-40, 0, 38, 0, 30, 30, 6, 48, -22, 38] : [-30, 0, 34, 0, 24, 52, 4, 74, -14, 48], 'teal', .74), slash(-20, 20, -4, 34, 6, 'mint')];
export const torch = (lit: boolean): Cut[] => [...solid([-6, 0, 6, 0, 5, 70, -5, 70], 'wood', .6), ...solid([-13, 68, 13, 68, 9, 82, -9, 82], 'jade', .8), ...(lit ? [{ p: [-10, 82, -6, 98, -1, 92, 3, 112, 8, 96, 10, 82], c: 'mint' as Tone, glow: true }, { p: [-5, 83, -2, 91, 2, 99, 5, 83], c: 'bone' as Tone, glow: true }] : [])];

/* ---------------------------------------------------------------- what goes in the volcano. Four steps each: living things grow, made things get built */
export const goods = ['corn', 'hen', 'goat', 'chair'] as const;
export type Good = (typeof goods)[number];
const egg = (crack: boolean): Cut[] => [...solid([-17, 0, 15, 0, 24, 18, 15, 42, 0, 53, -15, 43, -24, 18], 'bone', .84), ...(crack ? [{ p: [-25, 24, -12, 31, -5, 21, 5, 32, 12, 22, 25, 28, 12, 16, 4, 24, -6, 14, -13, 23], c: 'ink' as Tone }] : [slash(-9, 32, -14, 16, 4, 'mint')])];
const hen = (): Cut[] => [slash(-5, 14, -8, 0, 5, 'ink'), slash(9, 14, 10, 0, 5, 'ink'), ...solid([-26, 14, 14, 11, 30, 26, 46, 62, 28, 52, 16, 44, 0, 44, -8, 76, -26, 78, -30, 58, -34, 34], 'bone', .84), { p: [-25, 77, -28, 92, -19, 84, -14, 94, -8, 76], c: 'jade' }, { p: [-28, 66, -46, 60, -29, 55], c: 'ripe' }, { p: [-23, 70, -16, 70, -17, 64, -23, 64], c: 'ink' }, { p: rough([-10, 36, 18, 38, 30, 48, 20, 22, 0, 18], 1), c: 'mint' }, slash(-4, 30, 18, 27, 4, 'ink')];
const goat = (): Cut[] => [...solid([-24, 0, -15, 0, -13, 28, -25, 28], 'stoneLit', .6), ...solid([18, 0, 27, 0, 28, 28, 15, 28], 'stoneLit', .6), ...solid([-28, 24, 26, 22, 38, 46, 30, 64, -10, 62, -30, 56], 'stoneLit', .84), slash(31, 60, 44, 72, 8, 'ink'), ...solid([-26, 54, -14, 78, -26, 92, -44, 86, -58, 70, -50, 61], 'stoneLit', .82), { p: [-26, 90, -20, 116, -4, 122, -11, 108, -17, 88], c: 'ink' }, { p: [-22, 91, -16, 110, -10, 114, -15, 102, -18, 90], c: 'ripe' }, { p: [-38, 80, -30, 81, -31, 76, -37, 75], c: 'bone' }, { p: [-35, 80, -32, 80, -32, 76, -35, 76], c: 'ink' }, { p: [-44, 62, -36, 60, -46, 42], c: 'bone' }, slash(-14, 52, 12, 42, 5, 'ink'), slash(2, 58, 22, 48, 4, 'ink')];
export function good(kind: Good, step: number): Cut[] {
  if (kind === 'corn') {
    const out: Cut[] = [], h = [24, 60, 92, 98][step];
    if (step) out.push(...solid([-5, 0, 5, 0, 4, h, -4, h], 'leaf', .6));
    for (const [y, a, l] of [[2, 48, 40], [4, -52, 42], [26, 40, 50], [34, -42, 48], [54, 30, 42]].slice(0, step ? step + 2 : 2)) out.push(...blade(0, y, a, l, 18, 'ink'), ...blade(0, y, a, l * .88, 11, 'jade', 'mint'));
    if (step === 3) { out.push(...solid([-13, 60, 12, 60, 15, 88, 7, 116, -5, 120, -14, 90], 'ripe', .84)); for (const y of [70, 82, 94, 105]) out.push(slash(-11, y, 9, y + 3, 3.4, 'ink')); out.push(...blade(-9, 54, 14, 44, 13, 'ink'), ...blade(-9, 55, 14, 38, 8, 'jade', 'mint')); }
    return out;
  }
  if (kind === 'hen') return step === 0 ? egg(false) : step === 1 ? egg(true) : step === 2 ? shift(hen(), 0, 0, .6) : hen();
  if (kind === 'goat') return step === 0 ? shift(bush(2), 0, 0, .32) : step === 1 ? [...shift(bush(2), 0, 0, .4), { p: [-6, 26, -10, 46, -3, 40, 1, 26], c: 'ripe' }, { p: [8, 26, 12, 47, 5, 41, 2, 26], c: 'ripe' }] : step === 2 ? shift(goat(), 0, 0, .64) : goat();
  // A chair is not a plant: planks arrive, then legs, then the seat, then the back
  const plank = (p: number[]) => solid(p, 'wood', .72), all = [plank([-24, 0, -15, 0, -16, 40, -25, 40]), plank([17, 0, 26, 0, 25, 40, 16, 40]), plank([-31, 36, 30, 36, 34, 48, -28, 49]), [...plank([16, 46, 27, 46, 32, 104, 22, 106]), ...plank([-22, 47, -13, 47, -9, 100, -18, 102]), ...plank([-20, 84, 32, 88, 33, 100, -19, 97]), ...plank([-19, 64, 29, 67, 30, 77, -18, 74])]];
  return step === 0 ? [...plank([-34, 0, 30, 0, 30, 9, -34, 9]), ...turn(plank([-28, 9, 26, 9, 26, 18, -28, 18]), 0, 9, 8)] : step === 1 ? [...all[0], ...all[1]] : step === 2 ? all.slice(0, 3).flat() : [...all[3], ...all[0], ...all[1], ...all[2]];
}

/* ---------------------------------------------------------------- things in the sky, first to last. The bird replaces the floating treetops */
export const targets = ['bird', 'kite', 'cloud'] as const;
export type Target = (typeof targets)[number];
export function target(t: Target, flap = 0): Cut[] {
  if (t === 'bird') return [...(flap ? solid([-4, 38, 30, 92, 62, 104, 48, 78, 58, 70, 32, 38], 'teal', .8) : solid([-2, 40, 26, 2, 58, -18, 50, 8, 60, 16, 30, 46], 'teal', .8)), ...solid([-54, 44, -36, 58, -8, 54, 34, 44, 66, 56, 60, 40, 68, 28, 30, 26, -10, 20, -36, 28], 'mint', .84), { p: [-54, 47, -78, 40, -52, 36], c: 'ripe' }, { p: [-44, 50, -34, 51, -34, 41, -44, 41], c: 'bone' }, { p: [-42, 48, -38, 48, -38, 44, -42, 44], c: 'ink' }, slash(-20, 44, 22, 38, 5, 'ink'), slash(-14, 34, 18, 32, 4, 'ink')];
  if (t === 'kite') return [...solid([0, 0, 40, 52, 0, 104, -40, 52], 'bone', .86, -.03), ...shift(sign('teal'), 0, 28, .5), slash(0, 2, 14, -40, 5, 'ink'), { p: [4, -14, 18, -10, 14, -22], c: 'jade' }, { p: [8, -30, 22, -26, 18, -38], c: 'mint' }];
  return [...solid([-80, 8, 76, 6, 92, 26, 70, 48, 44, 44, 26, 74, -8, 78, -26, 54, -56, 60, -92, 32], 'bone', .86, -.03), slash(-64, 30, -8, 24, 7, 'mint'), slash(-6, 48, 42, 34, 7, 'mint'), slash(20, 20, 60, 16, 6, 'jade')];
}

/** Any figure as a small SVG, for icons and the people sheet. */
export function svg(cs: Cut[], pad = 6, cls = ''): string {
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const c of cs) for (let i = 0; i < c.p.length; i += 2) { x0 = Math.min(x0, c.p[i]); x1 = Math.max(x1, c.p[i]); y0 = Math.min(y0, c.p[i + 1]); y1 = Math.max(y1, c.p[i + 1]); }
  const d = (p: number[]) => { let s = ''; for (let i = 0; i < p.length; i += 2) s += `${i ? 'L' : 'M'}${p[i].toFixed(1)} ${(-p[i + 1]).toFixed(1)}`; return `${s}Z`; };
  return `<svg class="${cls}" aria-hidden="true" viewBox="${x0 - pad} ${-y1 - pad} ${x1 - x0 + pad * 2} ${y1 - y0 + pad * 2}">${cs.map((c) => `<path fill="${tones[c.c]}" d="${d(c.p)}"${c.c === 'ink' ? '' : ' transform="translate(1.2 1)"'}/>`).join('')}</svg>`;
}
