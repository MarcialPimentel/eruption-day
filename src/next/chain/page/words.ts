/** Every name and line in the one-chain version, and its own short numbers. */
import { SKY as BASE } from '../../page/words';
import type { Numbers } from '../numbers';
import { NAME } from '../names';
import * as R from '../rules';

/** Short from the start: three figures and a letter or two. Numbers here pass anything the shared one has a name for. */
const UP = ['', 'K', 'M', 'B', 'T', 'Qa', 'Qi', 'Sx', 'Sp', 'Oc', 'No', 'Dc', 'Ud', 'Dd', 'Td', 'Qad', 'Qid', 'Sxd', 'Spd', 'Ocd', 'Nod', 'Vg'];
export function count(n: number): string {
  if (!Number.isFinite(n)) return '∞'; if (n < 1000) return String(Math.floor(n + 1e-6));
  let i = Math.floor(Math.log10(n) / 3 + 1e-9), v = n / 1000 ** i; const show = (x: number) => (x >= 100 ? Math.floor(x + 1e-6).toString() : (Math.floor(x * (x >= 10 ? 10 : 100) + 1e-6) / (x >= 10 ? 10 : 100)).toString());
  if (v < 1) { i--; v *= 1000; } if (v >= 1000) { i++; v /= 1000; }
  return i < UP.length ? `${show(v)}${UP[i]}` : n.toExponential(1).replace('+', '');
}
/** For speeds: one place after the point while they are small. */
export const few = (n: number) => (n < 10 ? String(n < 0.1 ? Math.round(n * 1000) / 1000 : Math.round(n * 10) / 10) : count(n));
export const time = (s: number) => { const h = s / 3600; return s < 90 ? 'a minute' : h < 1 ? `${Math.round(s / 60)} minutes` : h < 1.5 ? 'an hour' : h < 48 ? `${Math.round(h)} hours` : `${Math.round(h / 24)} days`; };

/** The icon for each row. */
export const ICON: Record<string, string> = { chicken: 'chickens', coop: 'old-coop', farm: 'barns', village: 'old-hut', town: 'town', island: 'land', mountains: 'mountain', continent: 'continent', moon: 'luna', planet: 'planet', star: 'star', solar: 'solar', galaxy: 'galaxy', blackhole: 'blackhole' };
export const several = (N: Numbers, k: number, n: number) => `${count(n)} ${n === 1 ? NAME[N.rows[k].id].one.toLowerCase() : NAME[N.rows[k].id].many.toLowerCase()}`;
/** What all of a row makes each second. */
export const makes = (g: R.Game, N: Numbers, k: number) => { const n = g.rows[k] * R.rate(g, N, k), one = few(n) === '1'; return `+${few(n)} ${k ? NAME[N.rows[k - 1].id][one ? 'one' : 'many'].toLowerCase() : 'Heat'} a second`; };
export const breeds = (N: Numbers) => `×${Math.round(N.gifts.breed.power * 100) / 100} faster for good`;
export const keeps = (g: R.Game, N: Numbers, k: number) => { const h = structuredClone(g); h.keep[k]++; return `Up to ${count(R.room(h, N, k))} survive`; };

export const SKY: Record<string, { the: string; broke: string }> = { ...BASE,
  luna: { the: 'the Moon', broke: 'The Moon has one more crater. Nobody will notice.' },
  mars: { the: 'Mars', broke: 'There is now life on Mars. It is mostly chickens.' },
  sun: { the: 'the Sun', broke: 'The Sun has a dent. Take a coat tomorrow.' },
  neptune: { the: 'Neptune', broke: 'Neptune was asleep. It is not asleep now.' },
  nextstar: { the: 'the next star', broke: 'The next star over would like to know who started this.' },
  milkyway: { the: 'the Milky Way', broke: 'The Milky Way has a hole in it, shaped like a chicken.' },
  universe: { the: 'the edge of the universe', broke: 'That was the edge of the universe. There is nothing left to break.' },
};
/** What breaking a thing opened. */
export const opened = (N: Numbers, i: number) => { const k = N.window.first + i; return k < R.size(N) ? `New: ${NAME[N.rows[k].id].one}.` : ''; };
/** What just went into the pile for good, if the list slid. */
export const packed = (N: Numbers, i: number) => { const k = N.window.first + i - N.window.rows; return k >= 0 && k < R.size(N) - N.window.rows ? `${NAME[N.rows[k].id].many} are packed into the pile, and keep running.` : ''; };
