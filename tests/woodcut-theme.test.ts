import { describe, expect, it } from 'vitest';
import { bush, good, goods, grumbler, hut, palm, person, rock, target, targets, type Cut, type Pose, type Stage } from '../src/art/woodcut/cuts';
import { hot, menus, tones, type Tone } from '../src/art/woodcut/theme';

const light = (hex: string) => { const [r, g, b] = [1, 3, 5].map((i) => { const v = parseInt(hex.slice(i, i + 2), 16) / 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }); return .2126 * r + .7152 * g + .0722 * b; };
const ratio = (a: string, b: string) => { const [x, y] = [light(a), light(b)].sort((p, q) => q - p); return (x + .05) / (y + .05); };
const heat = (cs: Cut[]) => cs.filter((c) => hot.includes(c.c)), poses: Pose[] = ['stand', 'shift', 'throw', 'awe', 'cheer', 'cheer2', 'bored', 'away'];

describe('the woodcut look', () => {
  it('keeps every menu text at 4.5 to 1 or better', () => {
    for (const m of [menus.day, menus.night]) for (const [text, back] of [[m.text, m.paper], [m.soft, m.paper], [m.onAccent, m.accent]]) expect(ratio(text, back), `${text} on ${back}`).toBeGreaterThanOrEqual(4.5);
    for (const b of [menus.erupt, menus.big]) expect(ratio(b.text, b.fill)).toBeGreaterThanOrEqual(4.5);
  });
  it('uses the colours Marz sent, unchanged', () => { const sent: Partial<Record<Tone, string>> = { ink: '#101E20', deep: '#153B30', teal: '#205D59', jade: '#39877A', mint: '#83B5A0', crimson: '#701E24', magma: '#C82D28', orange: '#F05A24', ember: '#FF9C39', core: '#FFD27A' }; expect(tones).toMatchObject(sent); });
  it('has no hot colour on the land, on what grows, on targets, or on people before they wake', () => {
    const cool = [bush(0), palm(1), rock(0), ...goods.flatMap((g) => [0, 1, 2, 3].map((s) => good(g, s))), ...targets.map((t) => target(t)), ...([0, 1] as Stage[]).flatMap((stage) => [hut(stage), grumbler(stage, true), ...poses.map((pose) => person({ stage, pose, faces: true, look: 1 }))])];
    for (const cs of cool) expect(heat(cs)).toEqual([]);
    expect(heat(person({ stage: 2, pose: 'stand', faces: true, look: 0 })).length).toBeGreaterThan(0);
  });
});
