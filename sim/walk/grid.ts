/** npx tsx sim/walk/grid.ts <out.jsonl> key=v1,v2 key=v1,v2 ... [--timings tuned,second]: scores every combination of the listed knob values against the bands, worst timing first. For mapping what the knobs do before a search. */
import { appendFileSync, writeFileSync } from 'node:fs';
import { measures, TIMINGS } from './bands';
import { derive, missed, score, targets } from './tune';
const [file, ...rest] = process.argv.slice(2), ti = rest.indexOf('--timings'), times = (ti >= 0 ? rest[ti + 1] : 'tuned').split(','), axes = rest.filter((a) => a.includes('=')).map((a) => { const [k, v] = a.split('='); return [k, v.split(',').map(Number)] as const; });
const T = targets(); writeFileSync(file, '');
const go = (i: number, c: Record<string, number>) => {
  if (i < axes.length) { for (const v of axes[i][1]) go(i + 1, { ...c, [axes[i][0]]: v }); return; }
  let s = 0; const miss = new Set<string>(), flats: Record<string, number>[] = [];
  try { for (const t of times) { const f = measures(derive(c), TIMINGS[t], 5 * 60).flat; s += score(f, T) / times.length; missed(f, T).forEach((x) => miss.add(x)); flats.push(f); } } catch (e) { s = 999; miss.add(String(e).slice(0, 60)); }
  const line = { s: Number(s.toFixed(2)), n: miss.size, c, miss: [...miss], see: flats.map((f) => ({ marz: Math.round(f['marz.minutes']), builder: Math.round(f['builder.hours'] * 60), stretch: [f['builder.stretch'], f['marz.stretch']], wait: [Number(f['builder.wait'].toFixed(1)), Number(f['marz.wait'].toFixed(1))], heat: [f['builder.heat60'], f['builder.heat90'], f['marz.heat60'], f['marz.heat90']].map((x) => Number(x.toFixed(1))), felt: [f['builder.felt'], f['marz.felt']].map((x) => Number(x.toFixed(2))), lead: [f['builder.lead'], f['marz.lead']].map((x) => Number(x.toFixed(2))), worth: [f['forge.worth'], f['courses.worth'], f['waiting.worth']].map((x) => Number(x.toFixed(2))) })) };
  appendFileSync(file, JSON.stringify(line) + '\n'); console.log(JSON.stringify(line));
};
go(0, {});
