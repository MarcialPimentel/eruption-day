/** npm run sim:match: how long the live game takes the paces used for the new game, against Marz's two real runs. */
import { defaults } from '../../src/core/tuning';
import { play } from '../player';
import { PACES } from './player';

const REAL = { marz: { time: 48 * 60 + 7, eruptions: 20, farms: 2, missesGlow: true }, marzSlow: { time: 93 * 60 + 30, eruptions: 22, farms: 3, missesGlow: false } };
const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
console.log('| Pace | Marz really took | The pretend player takes |\n|---|---|---|');
for (const who of ['marz', 'marzSlow'] as const) {
  const { time, eruptions, farms, missesGlow } = REAL[who], { rests, looks, fill } = PACES[who];
  const r = play(defaults(), 'mix', 'new', fill, 12000, true, { cows: true, goats: true, farms, missesGlow, patient: true, rests, looks });
  console.log(`| ${who} | ${clock(time)}, ${eruptions} eruptions | ${r.won ? clock(r.real) : 'never finishes'}, ${r.eruptions} eruptions |`);
}
