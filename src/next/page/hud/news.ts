/** Words during an eruption and just after: the counts, the height, what broke, and small words that float up. */
import { icon } from './icons';
import * as F from '../format';
import type * as R from '../../rules';
import { app } from '../app';
import { gifts, skyOf, THING } from '../words';
import { $, cap, text } from './dom';

let toast = 0;
/** Something is being told, so hints wait. */
export const telling = () => toast > 0;
/** Counts spin up while everything pours in; `share` runs 0 to 1. */
export function counts(share: number | null) {
  const el = $('counts'), s = app.show; el.hidden = share === null || !s;
  if (el.hidden || share === null || !s) return;
  const line = (a: string, b: string) => `<span>${a}</span><b>${b}</b>`;
  const fed = new Map<R.Thing, number>(); for (const f of s.from) fed.set(f.thing, (fed.get(f.thing) ?? 0) + f.n + f.spots.length);
  el.innerHTML = [...fed].map(([t, n]) => line(`${icon(t, THING[t].icon)} ${THING[t].name}`, F.count(n * share))).join('') + (s.big ? line(`${icon('land', '🏝️')} Land`, F.count(s.plots * share)) : '') + line('Size', F.count(s.report.size * share));
}
export function climb(meters: number | null, note = '') {
  $('climb').hidden = meters === null;
  if (meters !== null) { text($('climb-height'), F.height(meters)); text($('climb-note'), note); }
}
/** What just broke, and what it gave. Stays a few seconds after the show. */
export function tell(broke: number) {
  const el = $('news'), given = gifts(app.g, app.N, broke);
  el.innerHTML = `<b>${skyOf(app.N, broke).broke}</b>${`<span>${given.map(cap).join(' · ')}</span>`}`; toast = 8;
}
/** Counts down only while the island is on screen: a show, a jump or an open window hides or holds it. */
export function fade(seconds: number, showing: boolean) { if (showing) toast = Math.max(0, toast - seconds); $('news').hidden = !toast || !!app.show; }
export const hush = () => { toast = 0; };
export function pop(x: number, y: number, words: string) {
  const el = document.createElement('div'); el.className = 'pop'; el.textContent = words; el.style.left = `${x}px`; el.style.top = `${y}px`;
  document.body.append(el); setTimeout(() => el.remove(), words.length > 8 ? 2600 : 1100);
}
