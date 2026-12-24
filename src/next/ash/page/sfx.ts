/** The ash loop's own sounds, made with the shared engine. The volcano, the sea and the birds are the shared world's (src/next/page/sound). */
import { engine, heard } from '../../page/sound';
import { app } from '../../page/app';
import type { Sound } from './game';

const note = (step: number, base = 196) => base * 2 ** ((Math.floor(step / 5) * 12 + [0, 2, 4, 7, 9][step % 5]) / 12);
let last = 0;
export function hearHand(what: Sound, n: number) {
  heard.push(what); if (heard.length > 200) heard.shift();
  if (what === 'pull') { engine.take('ash', 0.55, 1.15); engine.tone(190, 330, 0.12, 0.1); }
  if (what === 'throw') engine.hiss('bandpass', 500, 1500, 0.34, 0.5, { q: 1.4, attack: 0.1 });
  if (what === 'sling') { engine.take('plank', 0.6, 0.7); engine.tone(240, 90, 0.22, 0.35, { type: 'triangle' }); engine.hiss('bandpass', 400, 1200, 0.6, 0.6, { q: 1.2, attack: 0.16 }); }
  // Each one in is a deep thud, and a note that climbs while none miss.
  if (what === 'in' || what === 'great') { const t = performance.now(); if (t - last < 40) return; last = t; engine.take('thud', 0.6, 1.05); engine.tone(110, 48, 0.32, 0.5); engine.hiss('lowpass', 900, 200, 0.35, 0.3); engine.bar(note(Math.min(n, 14)), 0.22, { at: 0.03 }); }
  if (what === 'great') [2, 4, 7].forEach((s, i) => engine.bar(note(Math.min(n, 9) + s, 392), 0.2, { at: 0.06 + i * 0.07 }, 0.7));
  if (what === 'miss') { engine.take('knock', 0.5, 0.9); engine.take('plank', 0.25, 1.3, { at: 0.25 }); engine.take('knock', 0.2, 1.2, { at: 0.55 }); }
  if (what === 'back') engine.take('ash', 0.4, 0.85);
  if (what === 'buy') app.cues.push({ what: 'learn' }); if (what === 'helper') app.cues.push({ what: 'villager' });
}
