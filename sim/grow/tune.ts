/**
 * Turns a few changed numbers into a whole, consistent set, for the balance loop (`npm run balance:grow`) and for writing its pick into the game.
 * The loop may only move what docs/balance/grow-targets.json lists. Everything that has to follow follows here:
 *  - the two halves of a course keep their product (two courses still multiply an eruption by 4) unless both are given, and so do the crater and the walls at the start, so nothing in the sky has to move;
 *  - a material's melting point moves with what it costs to forge;
 *  - then the pace tool sets how hard each material is, so each thing in the sky still breaks on schedule.
 * npx tsx sim/grow/tune.ts <changes.json> [--write]: prints the numbers those changes come to, and with --write puts them in src/next/grow/numbers.json.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { asText, numbers, tidy, withChanges, type Numbers } from '../../src/next/grow/numbers';
import { pace } from './pace';

/** Six figures, so the product of the two halves stays what it was. */
const exact = (n: number) => Number(n.toPrecision(6));
/** Changes that need nothing else to follow. */
const ALONE = /^away\./;
export function derive(changes: Record<string, number>, from: Numbers = numbers(), tries = 16): Numbers {
  const N = withChanges(changes, from), b = from.body;
  if ('body.tall' in changes && 'body.wide' in changes) { /* both given: as given */ } else if ('body.tall' in changes) N.body.wide = exact((b.wide * b.tall) / N.body.tall); else if ('body.wide' in changes) N.body.tall = exact((b.wide * b.tall) / N.body.wide);
  if ('body.strength' in changes) N.body.size = tidy((b.size * b.strength) / N.body.strength); else if ('body.size' in changes) N.body.strength = tidy((b.size * b.strength) / N.body.size);
  N.materials.forEach((m, i) => { const was = from.materials[i]; if (`materials.${m.id}.heat` in changes && !(`materials.${m.id}.temp` in changes) && was.heat > 0) m.temp = tidy((was.temp * m.heat) / was.heat); });
  return Object.keys(changes).every((k) => ALONE.test(k)) ? N : pace(N, undefined, undefined, tries);
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const file = process.argv[2]; if (!file) throw new Error('npx tsx sim/grow/tune.ts <changes.json> [--write]');
  const text = asText(derive(JSON.parse(readFileSync(file, 'utf8'))));
  if (process.argv.includes('--write')) writeFileSync('src/next/grow/numbers.json', text); console.log(text);
}
