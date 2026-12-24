/** Upgrades inside the mountain, bought with Magma. */
import { icon } from './icons';
import * as R from '../../rules';
import { app, learn } from '../app';
import { openSettings } from '../settings';
import { NODE, SKY } from '../words';
import { letters } from '../letters';
import { $ } from './dom';

const BRANCHES = ['Crater', 'Slopes', 'Village', 'Sky', 'Chief'] as const;
let picked: R.Node | null = null;

export function setupTree() {
  $('mountain').onclick = () => { app.tree = true; };
  $<HTMLDialogElement>('tree').addEventListener('close', () => { app.tree = false; });
  // A click outside closes it. Where it landed decides, not what it hit: the window redraws under the finger.
  $('tree').addEventListener('click', (e) => { const r = $('tree').getBoundingClientRect(); if (e.detail > 0 && (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)) $<HTMLDialogElement>('tree').close(); });
}
/** The upgrades, drawn as a cut through the mountain: a chamber at the bottom, pipes going up. */
function drawWindow() {
  const d = $<HTMLDialogElement>('tree');
  if (app.tree !== d.open) { if (app.tree) { d.showModal(); d.dataset.now = ''; } else d.close(); }
  if (!app.tree) return;
  const { g, N } = app, now = `${g.magma}|${g.tree.join()}|${picked}|${g.broken}`;
  if (d.dataset.now === now) return;
  d.dataset.now = now;
  const spot = (n: R.Node) => { const all = R.nodesOf(N).filter((x) => N.tree[x].branch === N.tree[n].branch); return { x: 10 + BRANCHES.indexOf(N.tree[n].branch as never) * 20, y: [72, 43, 15][all.indexOf(n)] }; };
  const pipes = R.nodesOf(N).map((n) => { const a = spot(n), need = N.tree[n].needs as R.Node, b = need ? spot(need) : { x: 50, y: 96 }; const bend = need && a.y < b.y - 30 ? 7 : 0; return `<path class="${g.tree.includes(n) ? 'lit' : ''}" d="M${b.x} ${b.y} C${b.x + bend} ${b.y - 12} ${a.x + bend} ${a.y + 14} ${a.x} ${a.y}"/>`; }).join('');
  const state = (n: R.Node) => (g.tree.includes(n) ? 'have' : !R.canSee(g, N, n) ? 'dark' : !R.canLearn(g, N, n) ? 'shut' : g.magma >= N.tree[n].price ? 'can' : 'dear');
  const why = (n: R.Node) => (g.broken < R.nth(N, N.tree[n].opens) ? (R.nth(N, N.tree[n].opens) === Infinity ? 'Opens later in the game' : `Opens when you break ${SKY[N.tree[n].opens].the}`) : `Needs ${NODE[N.tree[n].needs as R.Node]?.name} first`);
  const p = picked;
  d.innerHTML = `<div class="head"><h2>${letters('Inside the mountain')}</h2><button type="button" class="set">Settings</button><b class="purse">${icon('magma', '🌋')} ${g.magma} Magma</b></div>
    <div class="cut"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path class="rock" d="M0 100 L0 30 L30 0 L70 0 L100 30 L100 100 Z"/><ellipse class="chamber" cx="50" cy="99" rx="34" ry="9"/>${pipes}</svg>
    ${R.nodesOf(N).map((n) => { const s = spot(n); return `<button type="button" data-node="${n}" class="${state(n)}${p === n ? ' on' : ''}" style="left:${s.x}%;top:${s.y}%" aria-label="${state(n) === 'dark' ? 'Something further up' : NODE[n].name}"><span>${icon(n, NODE[n].icon)}</span><small>${state(n) === 'have' ? icon('have', '✓') : state(n) === 'dark' ? '?' : state(n) === 'shut' ? icon('lock', '🔒') : N.tree[n].price}</small></button>`; }).join('')}</div>
    <div class="names">${BRANCHES.map((b) => `<span>${b}</span>`).join('')}</div>
    <div class="about">${p && state(p) === 'dark' ? `<b>Something further up</b><p>Learn what comes before it to see what it is.</p>` : p ? `<b>${NODE[p].name}</b><p>${NODE[p].does(N.tree[p].power)}.</p>` : `<b>Pick an upgrade</b><p>These stay for good, through every Big One.</p>`}</div>
    <div class="row"><button type="button" class="learn" ${p && state(p) === 'can' ? '' : 'disabled'}>${!p ? 'Learn' : state(p) === 'have' ? 'Yours already' : state(p) === 'dark' ? 'Not yet' : state(p) === 'shut' ? why(p) : `Learn for ${N.tree[p].price} Magma`}</button><button type="button" class="back">Back to the village</button></div>`;
  for (const b of d.querySelectorAll<HTMLButtonElement>('[data-node]')) b.onclick = () => { picked = b.dataset.node as R.Node; };
  d.querySelector<HTMLButtonElement>('.learn')!.onclick = () => { if (picked) learn(picked); };
  d.querySelector<HTMLButtonElement>('.set')!.onclick = openSettings;
  d.querySelector<HTMLButtonElement>('.back')!.onclick = () => d.close();
}
export function drawTree() {
  const { g, N, show } = app;
  $('mountain').hidden = !g.bigOnes; $('mountain').classList.toggle('can', !show && R.nodesOf(N).some((n) => R.canLearn(g, N, n) && g.magma >= N.tree[n].price));
  drawWindow();
}
