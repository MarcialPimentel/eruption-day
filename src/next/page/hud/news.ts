/** Words during an eruption and just after: the counts, the height, what broke, and small words that float up. */
import { icon } from './icons';
import * as F from '../format';
import type * as R from '../../rules';
import { app } from '../app';
import { gifts, skyOf, THING } from '../words';
import { write } from '../letters';
import { $, cap, text } from './dom';

/** The game the news belongs to. It stays up until the next eruption, or until it's tapped. */
let told: R.Game | null = null;
export function setupNews() {
  $('news').onclick = hush;
  // What hangs below it moves down by its height.
  new ResizeObserver(() => $('view').style.setProperty('--news', `${$('news').offsetHeight ? $('news').offsetHeight + 8 : 0}px`)).observe($('news'));
}
/** Counts spin up while everything pours in; `share` runs 0 to 1. */
export function counts(share: number | null) {
  const el = $('counts'), s = app.show; el.hidden = share === null || !s;
  if (el.hidden || share === null || !s) return;
  const line = (a: string, b: string) => `<span>${a}</span><b>${b}</b>`;
  const fed = new Map<R.Thing, number>(); for (const f of s.from) fed.set(f.thing, (fed.get(f.thing) ?? 0) + f.n + f.spots.length);
  // The rows are built once a show; after that only the numbers change, so the icons aren't drawn again every frame.
  const rows: [string, string][] = [...fed].map(([t, n]): [string, string] => [`${icon(t, THING[t].icon)} ${THING[t].name}`, F.count(n * share)]);
  if (s.big) rows.push([`${icon('land', '🏝️')} Land`, F.count(s.plots * share)]);
  rows.push(['Size', F.count(s.report.size * share)]);
  const key = rows.map((r) => r[0]).join('|');
  if (el.dataset.rows !== key) { el.dataset.rows = key; el.innerHTML = rows.map(([a, b]) => line(a, b)).join(''); }
  else el.querySelectorAll('b').forEach((b, i) => text(b, rows[i][1]));
}
export function climb(meters: number | null, note = '') {
  $('climb').hidden = meters === null;
  if (meters !== null) { write($('climb-height'), F.height(meters)); text($('climb-note'), note); }
}
/** What just broke, and what it gave. Stays until the next eruption. */
export function tell(broke: number) {
  const el = $('news'), given = gifts(app.g, app.N, broke);
  el.innerHTML = `<b>${skyOf(app.N, broke).broke}</b>${`<span>${given.map(cap).join(' · ')}</span>`}`; told = app.g;
}
export function drawNews() { $('news').hidden = told !== app.g || !!app.show; }
export const hush = () => { told = null; };
export function pop(x: number, y: number, words: string) {
  const el = document.createElement('div'); el.className = 'pop'; el.textContent = words; el.style.left = `${x}px`; el.style.top = `${y}px`;
  document.body.append(el); setTimeout(() => el.remove(), words.length > 8 ? 2600 : 1100);
}
