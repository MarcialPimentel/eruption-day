/** Where this build stops. */
import * as F from '../format';
import * as R from '../../rules';
import { app, logText, startOver } from '../app';
import { $ } from './dom';
import { hush } from './news';

export function ending() {
  const el = $('ending'), on = R.isOver(app.g, app.N) && !app.show;
  if (el.hidden === !on) return;
  el.hidden = !on;
  if (!on) return;
  hush();
  el.innerHTML = `<h1>That's all there is so far</h1><p>${F.clock(app.played)} · ${app.g.eruptions} eruptions · ${app.g.bigOnes} Big Ones</p><p>Past here: the Moon, then the whole sky. Would you have pressed the Big One again?</p><textarea readonly hidden aria-label="Run log"></textarea><div class="row"><button type="button" class="log">Copy the run log</button><button type="button" class="again">Start over</button></div>`;
  const area = el.querySelector('textarea')!, log = el.querySelector<HTMLButtonElement>('.log')!;
  log.onclick = async () => { area.value = logText(); try { await navigator.clipboard.writeText(area.value); log.textContent = 'Copied'; } catch { area.hidden = false; area.select(); } };
  const again = el.querySelector<HTMLButtonElement>('.again')!;
  again.onclick = () => { if (again.dataset.sure) startOver(); else { again.dataset.sure = '1'; again.textContent = 'Sure? Tap again'; } };
}
