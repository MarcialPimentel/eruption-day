import numbers from './numbers.json';
export interface Case { group: 'base' | 'fix' | 'vary-base' | 'vary-fix' | 'grid'; name: string; changes: Record<string, unknown> }

const a = numbers.fixAmounts;
const F = {
  total: { 'fixes.score': 'total' },
  best3: { 'fixes.score': 'bestYears' },
  housing: { 'fixes.housing': true },
  housingAll: { 'fixes.housing': true, 'fixes.cornStoreLimit': true },
  upkeep: { 'fixes.upkeepCornPerSize': a.upkeepCornPerSize },
  upkeepRot: { 'fixes.upkeepCornPerSize': a.upkeepCornPerSize, 'fixes.cornRot': a.cornRot },
  minHeight: { 'fixes.minHeightShareOfRecord': a.minHeightShareOfRecord, 'runs.short.plotsPerEruption': a.minHeightPlotsPerEruption },
  rising: { 'fixes.costGrowthPerOwned': a.costGrowthPerOwned },
};

export const fixes: Case[] = [
  ['Score = all years added up', F.total],
  ['Score = average of best 3 years', F.best3],
  ['Housing limits (animals only)', F.housing],
  ['Housing limits (animals and corn store)', F.housingAll],
  ['Upkeep (kept animals eat corn)', F.upkeep],
  ['Upkeep, and half of kept corn rots', F.upkeepRot],
  ['Minimum height (miss it, no new land)', F.minHeight],
  ['Rising building costs', F.rising],
  ['Added-up score + housing limits (both)', { ...F.total, ...F.housingAll }],
  ['Added-up score + upkeep', { ...F.total, ...F.upkeep }],
  ['Added-up score + upkeep and rot', { ...F.total, ...F.upkeepRot }],
  ['Housing limits (both) + upkeep and rot', { ...F.housingAll, ...F.upkeepRot }],
  ['Added-up score + rising costs', { ...F.total, ...F.rising }],
].map(([name, changes]) => ({ group: 'fix', name, changes }) as Case);

const b = numbers.buildings, t = numbers.things;
const arrivals = (x: number) => Object.fromEntries((['coop', 'goatPen', 'pasture', 'elephantYard'] as const).map((k) => [`buildings.${k}.perYear`, Math.max(1, Math.round(b[k].perYear * x))]));
export const uncertain: [string, Record<string, unknown>][] = [
  ['Animals breed half as fast', { 'things.chicken.breedRate': t.chicken.breedRate / 2, 'things.goat.breedRate': t.goat.breedRate / 2 }],
  ['Animals breed twice as fast', { 'things.chicken.breedRate': t.chicken.breedRate * 2, 'things.goat.breedRate': t.goat.breedRate * 2 }],
  ['Cows and elephants breed too', { 'things.cow.breedRate': 0.25, 'things.elephant.breedRate': 0.25 }],
  ['Newborns need half the corn', { 'rules.cornPerSizeBorn': 0.2 }],
  ['Newborns need twice the corn', { 'rules.cornPerSizeBorn': 0.8 }],
  ['Animal buildings deliver half', arrivals(0.5)],
  ['Animal buildings deliver double', arrivals(2)],
  ['Each meter pays half an Ash', { ashPerMeter: 0.5 }],
  ['Each meter pays 2 Ash', { ashPerMeter: 2 }],
  ['Smaller island (8 plots)', { 'start.plots': 8 }],
  ['Bigger island (24 plots)', { 'start.plots': 24 }],
  ['Lava adds no land', { 'runs.full.plotsPerEruption': 0 }],
  ['Lava adds 3 plots a year', { 'runs.full.plotsPerEruption': 3 }],
  ['Untended buildings make nothing', { 'rules.untendedOutput': 0 }],
  ['Tending makes no difference', { 'rules.untendedOutput': 1 }],
  ['Upgrades half as strong', { 'upgrades.crops.effect': 0.25, 'upgrades.size.effect': 0.125, 'upgrades.multiplier.effect': 0.25 }],
  ['Upgrades at double price', { 'upgrades.crops.cost': 300, 'upgrades.litters.cost': 300, 'upgrades.size.cost': 400, 'upgrades.multiplier.cost': 600, 'upgrades.land.cost': 400, 'upgrades.discount.cost': 400 }],
];

export const base: Case = { group: 'base', name: 'Rules as written', changes: {} };
export const varyBase: Case[] = uncertain.map(([name, changes]) => ({ group: 'vary-base', name, changes }));
export const varyFix = (fixName: string): Case[] => {
  const fix = fixes.find((f) => f.name === fixName);
  if (!fix) throw new Error(`No fix called ${fixName}`);
  return uncertain.map(([name, changes]) => ({ group: 'vary-fix', name, changes: { ...fix.changes, ...changes } }));
};

/** Every mix of the scoring, housing and upkeep ideas at several strengths. */
const homes = (x: number) => Object.fromEntries((['farm', 'coop', 'goatPen', 'pasture', 'elephantYard'] as const).map((k) => [`buildings.${k}.houses`, Math.max(1, Math.round(b[k].houses * x))]));
export const grid: Case[] = (['best', 'bestYears', 'total'] as const).flatMap((score) =>
  [0, 0.25, 0.5, 1].flatMap((house) =>
    [[0, 0], [0.1, 0.25], [0.2, 0.5], [0.4, 0.5], [0, 1]].map(([upkeep, rot]): Case => ({
      group: 'grid', name: `score ${score}, housing ${house ? `x${house}` : 'off'}, upkeep ${upkeep}, corn rot ${rot * 100}%`,
      changes: { 'fixes.score': score, 'fixes.upkeepCornPerSize': upkeep, 'fixes.cornRot': rot, ...(house ? { ...F.housingAll, ...homes(house) } : {}) },
    }))));

/** The closest fix again, with keeping made more rewarding: faster breeding, cheaper newborns, lighter upkeep. */
export const payoff: Case[] = [1, 2, 3].flatMap((breed) => [0.1, 0.2, 0.4].flatMap((corn) => [[0, 0], [0.05, 0.25], [0.1, 0.5], [0.2, 0.5]].map(([upkeep, rot]): Case => ({
  group: 'grid', name: `chickens breed x${breed}, newborn corn ${corn}, upkeep ${upkeep}, corn rot ${rot * 100}%`,
  changes: { ...F.total, 'things.chicken.breedRate': breed, 'things.goat.breedRate': breed / 2, 'rules.cornPerSizeBorn': corn, 'fixes.upkeepCornPerSize': upkeep, 'fixes.cornRot': rot },
}))));

/** In-between run lengths, full rules */
export const lengths: Case[] = [8, 10, 12, 15].flatMap((years): Case[] => [
  { group: 'grid', name: `${years} years, rules as written`, changes: { 'runs.full.years': years } },
  { group: 'grid', name: `${years} years, added-up score + upkeep and rot`, changes: { 'runs.full.years': years, ...F.total, ...F.upkeepRot } },
]);
