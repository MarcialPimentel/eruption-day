/**
 * What the new game sounds like, and when: wood and skin on a calm island, then the volcano (docs/sound.md).
 * It listens to the show and to `app.cues`, and changes nothing. Every level and pace is under "sound" in numbers.json.
 */
import * as R from '../../rules';
import { app, type Show } from '../app';
import type { Stage } from '../world';
import { Engine } from './engine';
import ash1 from '../../assets/sound/ash-1.mp3'; import ash2 from '../../assets/sound/ash-2.mp3'; import ash3 from '../../assets/sound/ash-3.mp3';
import knock1 from '../../assets/sound/knock-1.mp3'; import knock2 from '../../assets/sound/knock-2.mp3';
import plank1 from '../../assets/sound/plank-1.mp3'; import plank2 from '../../assets/sound/plank-2.mp3';
import soil1 from '../../assets/sound/soil-1.mp3'; import soil2 from '../../assets/sound/soil-2.mp3';
import tap1 from '../../assets/sound/tap-1.mp3'; import tap2 from '../../assets/sound/tap-2.mp3'; import tap3 from '../../assets/sound/tap-3.mp3';
import thud1 from '../../assets/sound/thud-1.mp3'; import thud2 from '../../assets/sound/thud-2.mp3';

export const engine = new Engine({ ash: [ash1, ash2, ash3], knock: [knock1, knock2], plank: [plank1, plank2], soil: [soil1, soil2], tap: [tap1, tap2, tap3], thud: [thud1, thud2] });
/** The last sounds asked for, for the test scene and the walks. */
export const heard: string[] = [];
const say = (name: string) => { heard.push(name); if (heard.length > 200) heard.shift(); };

/** Five notes that never clash, low to high. */
const note = (step: number, base = 262) => base * 2 ** ((Math.floor(step / 5) * 12 + [0, 2, 4, 7, 9][((step % 5) + 5) % 5]) / 12);
const between = (a: number, b: number) => a + Math.random() * (b - a);
const L = () => app.N.sound;

const rumble = engine.loop('effects', 'lowpass', 1.1), roar = engine.loop('effects', 'bandpass', 0.6), sea = engine.loop('bed', 'lowpass', 0.4), foam = engine.loop('bed', 'bandpass', 0.5), fall = engine.loop('effects', 'bandpass', 0.35);
/** From 0 to 1 with no corner at either end, so nothing starts or stops with a step. */
const soft = (a: number, b: number, x: number) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };

function blast(big: boolean) {
  say('blast'); const g = L().blast * (big ? 1 : 0.8), long = big ? 1.5 : 1;
  engine.take('thud', g, big ? 0.55 : 0.75); engine.tone(105, 30, 1.1 * long, g * 0.9, { attack: 0.006 }); engine.hiss('lowpass', 1500, 130, 2.1 * long, g * 0.7, { attack: 0.012 });
  if (big) { engine.take('thud', g * 0.9, 0.45, { at: 0.28 }); engine.tone(70, 26, 1.8, g * 0.8, { at: 0.28, attack: 0.01 }); }
}
/** Something you grew goes past: heavy things are lower and slower. */
function whistle(show: Show) {
  say('whistle'); const r = show.from[Math.floor(Math.random() * show.from.length)], f = r ? R.family(app.N, r.thing) : 'quick', k = { quick: 1.35, many: 1.1, light: 0.85, heavy: 0.5 }[f] * between(0.88, 1.14);
  const g = L().whistle * between(0.5, 1), side = Math.random() < 0.5 ? -0.7 : 0.7, dur = between(0.35, 0.6) / Math.sqrt(k), at = between(0, 0.05);
  engine.hiss('bandpass', 1300 * k, 560 * k, dur, g * 2.4, { q: 5, attack: dur * 0.4, pan: side, panTo: -side, at }); engine.tone(880 * k, 470 * k, dur, g * 0.35, { attack: dur * 0.4, pan: side * 0.4, at });
}
/** The hit: a wooden tock that's higher for each thing further up. A break adds splinters and a bell-like ring. */
export function strike(i: number, broke: boolean) {
  say(broke ? 'break' : 'hit'); const g = L().break, up = note(Math.min(i, 13), 220);
  engine.take('knock', g, 1.1); engine.bar(up, g * 0.5);
  if (!broke) { engine.take('thud', g * 0.6, 1); return; }
  engine.take('plank', g, 1.25); engine.take('plank', g * 0.5, 1.6, { at: 0.09, pan: 0.4 }); engine.take('knock', g * 0.4, 1.5, { at: 0.17, pan: -0.4 }); engine.hiss('bandpass', 1900, 500, 0.5, g * 0.35, { q: 0.8 });
  for (const [k, v, d] of [[2, 0.3, 2], [4.02, 0.12, 1.3], [5.98, 0.05, 0.8]]) engine.tone(up * k, up * k, d, g * v, { at: 0.05, attack: 0.004 });
}
/** One lump of ash landing: soft-edged, and at its own moment, never several at once on the same frame. */
const pat = (g: number) => { engine.hiss('bandpass', between(1100, 2400), 700, between(0.06, 0.13), g * between(0.3, 1), { q: 1, attack: 0.012, pan: between(-0.7, 0.7), at: between(0, 0.14) }); };
function bird() {
  say('bird'); const g = L().birds * between(0.5, 1), pan = between(-0.8, 0.8), hz = between(1900, 3000), n = 2 + Math.floor(Math.random() * 4), gap = between(0.11, 0.19), up = Math.random() < 0.5;
  for (let i = 0; i < n; i++) engine.tone(hz * (up ? 1 : 1.25), hz * (up ? 1.25 : 1) * between(0.97, 1.03), gap * 0.7, g, { at: i * gap, pan, attack: 0.02, bus: engine.bed });
}

export type Cue = 'plant' | 'buy' | 'learn' | 'ash' | 'seed' | 'find' | 'villager' | 'tap';
let lastAsh = 0;
function cue(what: Cue, x = 0) {
  const n = L(), pan = Math.max(-0.6, Math.min(0.6, x / 12));
  if (what === 'ash') { const t = performance.now(); if (t - lastAsh < 70) return; lastAsh = t; }
  say(what);
  if (what === 'plant') { engine.take('soil', n.plant, 0.9, { pan }); engine.tone(150, 80, 0.13, n.plant * 0.5, { pan }); }
  if (what === 'buy') { engine.take('tap', n.buy, 1, { pan }); engine.bar(note(2), n.buy * 0.35, { at: 0.01 }, 0.35); }
  if (what === 'tap') engine.take('tap', n.buy * 0.6, 1.2);
  if (what === 'learn') { engine.take('knock', n.buy, 0.85); engine.bar(note(0, 131), n.buy * 0.7); engine.bar(note(3, 131), n.buy * 0.6, { at: 0.13 }); }
  if (what === 'ash' || what === 'seed' || what === 'find') engine.take('ash', n.beach, 1.1, { pan });
  if (what === 'seed') engine.bar(note(5), n.beach * 0.5, { at: 0.04, pan });
  if (what === 'find') [3, 5, 7].forEach((s, i) => engine.bar(note(s), n.beach * 0.5, { at: 0.04 + i * 0.09, pan }));
  if (what === 'villager') { [0, 2, 3, 5].forEach((s, i) => engine.bar(note(s), n.villager * (i === 3 ? 0.8 : 0.6), { at: i * 0.12 })); engine.take('knock', n.villager * 0.5, 1.2, { at: 0.36 }); }
}

let now: Show | null = null, did = { blast: false, hit: false }, patter = 0, owed = 0, quiet = 0, nextBird = 3, waves = 0;
/** Once a frame. `real` is seconds since the last one; `still` means a window is open or time is stopped. */
export function hear(stage: Stage | null, real: number, still: boolean) {
  const n = L(), { show } = app;
  for (const c of app.cues.splice(0)) cue(c.what, c.x);
  if (!engine.live) return;
  if (show !== now) { now = show; if (show) did = { blast: false, hit: false }; }
  const p = show ? show.at / show.seconds : 0, rising = !!stage && stage.rise > 0;
  // The build: a rumble that opens up as everything runs in, under the climb, and gone by the end.
  const build = !stage || still ? 0 : rising ? 0.75 * (1 - soft(0.4, 1, p)) : 0.12 + 0.88 * stage.run ** 1.6, size = stage?.big ? 1 : 0.75;
  rumble.set(build * n.rumble * size * 3, rising ? 130 : 45 + 110 * (stage?.run ?? 0), 0.09);
  // Phone speakers can't play the lowest part, so a rougher one sits above it.
  roar.set(build * n.rumble * 0.4 * size, rising ? 420 : 170 + 200 * (stage?.run ?? 0), 0.12);
  if (show && stage && !still) {
    // Skipped to the end: the blast is behind us.
    if (rising && !did.blast) { did.blast = true; if (p < 0.6) blast(show.big); }
    if (rising && stage.hit === 0 && p < 0.62 && Math.random() < (real * n.whistles) / (show.seconds * 0.3)) whistle(show);
    if (stage.hit > 0 && !did.hit) { did.hit = true; strike(show.report.hit!, show.report.broke !== null); }
    if (p > (show.report.hit === null ? 0.68 : 0.78)) patter = Math.min(1, patter + real * 0.8); else patter = Math.max(0, patter - real);
  } else if (!show) patter = Math.max(0, patter - real / n.patterLasts);
  // A soft wash carries the ash down, swelling and fading as one, with a few lumps on top.
  fall.set(still ? 0 : n.patter * 0.09 * soft(0, 1, patter), 1100 + 700 * patter, 0.2);
  if (!still && patter > 0) { owed += real * n.patterRate * patter; while (owed > 1) { owed--; pat(n.patter * (0.4 + 0.6 * patter)); } }
  // The island hushes as soon as the button is pressed, and comes back slowly.
  quiet = show ? 1 : Math.max(0, quiet - real / n.hushBack);
  waves += real / n.waveSeconds; const calm = 1 - quiet * (1 - n.hush), swell = (at: number) => Math.max(0, Math.sin(at * Math.PI * 2)) ** 2, one = swell(waves), two = swell(waves * 0.77 + 0.4);
  sea.set(n.surf * calm * (0.35 + 0.65 * Math.max(one, two * 0.8)), 260 + 420 * one + 220 * two, show ? 0.15 : 0.4); foam.set(n.surf * calm * 0.3 * swell(waves - 0.09), 1900, show ? 0.15 : 0.4);
  if (quiet > 0) nextBird = Math.max(nextBird, 1.5); else if ((nextBird -= real) < 0) { nextBird = n.birdsEvery * between(0.5, 1.5); bird(); }
}
/** Wakes on the first press, and goes quiet with the tab. */
export function setupSound() {
  for (const e of ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown']) addEventListener(e, () => engine.wake(), { capture: true, passive: true });
  document.addEventListener('visibilitychange', () => engine.hide(document.hidden));
}
