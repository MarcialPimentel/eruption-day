import { numbers } from '../../src/next/grow/numbers';
import { pace } from './pace';
import { game, PLANS } from './player';
const N = numbers(); if (process.argv.includes('--pace')) pace(N);
for (const bigAt of [1.2, 1.6, 3]) for (const hold of [0, 0.3, 1]) for (const wide of [-1, 0.5]) { const r = game(N, { ...PLANS.builder, bigAt, hold, wide }, 400); console.log(bigAt, hold, wide, r.won ? r.minutes.toFixed(0) : 'no', 'bigs', r.bigs, r.broke.map((m) => m.toFixed(0)).join(' ')); }
