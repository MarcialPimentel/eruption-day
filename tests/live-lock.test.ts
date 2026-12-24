/** The first game, kept at /old, must keep playing exactly as it did when it was the front page, so its players' saves stay good. */
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import * as R from '../src/core/rules';
import { defaults } from '../src/core/tuning';
import { play } from '../sim/player';

const print = (file: string) => createHash('sha256').update(readFileSync(file, 'utf8').replace(/\r\n/g, '\n')).digest('hex').slice(0, 16);
/** Change one of these only in a PR that means to change the first game. */
const LOCKED = {
  'src/core/rules.ts': 'adc28c8c3f26fe8c',
  'src/core/tuning.ts': '89310653bbfbb567',
  'src/data/tuning.json': '813bd28bd6468730',
};

describe('the first game', () => {
  it.each(Object.entries(LOCKED))('has not changed %s', (file, mark) => { expect(print(file)).toBe(mark); });
  it('plays a whole game to the same ending as before', () => {
    const r = play(defaults(), 'mix', 'new');
    expect([Math.floor(r.real), r.eruptions, r.won]).toEqual([593, 15, true]);
  });
  it('still opens a save made today, unchanged', () => {
    const save = '{"time":61.5,"ash":212,"best":234,"eruptions":3,"firstEruptionAt":26,"goals":1,"unlocked":1,"won":false,"plots":[null,null,null,null,{"kind":"farm","spots":[0,0.5,1,0,0,0,0,0,0,0,0,0],"pile":7,"helper":true,"effort":0.2},{"kind":"coop","spots":[1,0,0,0,0,0],"pile":2,"helper":false,"effort":0},null,null,null],"helpers":1,"helpersBought":0,"up":{"magma":1,"heavy":0,"soil":0,"room":0,"hustle":0,"giants":0,"reach":0,"core":0},"orbit":0,"falling":0,"drops":[],"dropped":0,"larder":0}';
    const g = R.mend(JSON.parse(save), defaults());
    expect(JSON.stringify(g)).toBe(save);
    expect(R.work(g, defaults(), 4, 2)).toBe(true);
  });
  it('never loads the new game', () => {
    const files = readdirSync('src', { recursive: true, withFileTypes: true }).filter((f) => f.isFile() && f.name.endsWith('.ts')).map((f) => `${f.parentPath}/${f.name}`.replaceAll('\\', '/')).filter((f) => !f.startsWith('src/next/'));
    expect(files.length).toBeGreaterThan(8);
    expect(files.filter((f) => /['"][^'"]*\bnext\//.test(readFileSync(f, 'utf8')))).toEqual([]);
  });
});
