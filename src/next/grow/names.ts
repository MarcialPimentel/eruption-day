/** The names of everything in the grow-the-volcano version, by id in numbers.json. A test checks that nothing is missing. */
export const ROW: Record<string, { one: string; many: string }> = {
  chicken: { one: 'Chicken', many: 'Chickens' }, coop: { one: 'Coop', many: 'Coops' }, farm: { one: 'Farm', many: 'Farms' }, village: { one: 'Village', many: 'Villages' }, town: { one: 'Town', many: 'Towns' }, city: { one: 'City', many: 'Cities' },
};
export const DIGGER: Record<string, { one: string; many: string }> = {
  digger: { one: 'Digger', many: 'Diggers' }, crew: { one: 'Dig crew', many: 'Dig crews' }, mine: { one: 'Mine', many: 'Mines' }, quarry: { one: 'Quarry', many: 'Quarries' },
};
/** A material: what it is called, what comes out of the ground for it, and what the volcano is once it is built of it. */
export const MATERIAL: Record<string, { name: string; ore: string; volcano: string }> = {
  sand: { name: 'Sand', ore: 'Sand', volcano: 'Sandcastle' }, rock: { name: 'Rock', ore: 'Rock', volcano: 'Rock pile' }, basalt: { name: 'Basalt', ore: 'Rock', volcano: 'Basalt cone' },
  iron: { name: 'Iron', ore: 'Iron ore', volcano: 'Iron peak' }, steel: { name: 'Steel', ore: 'Iron ore', volcano: 'Steel mountain' }, comet: { name: 'Comet iron', ore: 'Comet ore', volcano: 'Comet-iron giant' },
};
export const SKY: Record<string, { the: string; broke: string }> = {
  dragonfly: { the: 'the dragonfly', broke: 'You hit a dragonfly!' }, seagull: { the: 'the seagull', broke: 'You hit the seagull!' }, kite: { the: 'the kite', broke: 'You cut the kite loose!' }, clouds: { the: 'the clouds', broke: 'You punched through the clouds!' },
  plane: { the: 'the plane', broke: 'You clipped the plane!' }, edge: { the: "the sky's edge", broke: "You broke through the sky's edge!" }, station: { the: 'the space station', broke: 'You broke the space station!' }, moon: { the: 'the Moon', broke: 'You cracked the Moon!' },
  comet: { the: 'the comet', broke: 'You shattered a comet!' }, jupiter: { the: 'Jupiter', broke: 'You shattered Jupiter!' },
};
/** The Magma tree: each branch's name, what it does (with × standing for its power), and the branch it grows from. */
export const TREE: Record<string, { name: string; does: string; branch: 'Living' | 'Hands' | 'Forge' | 'Ash' }> = {
  hens: { name: 'Hot hens', does: 'Chickens make × times the Heat', branch: 'Living' }, hatch: { name: 'Hatcheries', does: 'Every living row makes × times as much', branch: 'Living' }, nest: { name: 'Old nests', does: 'Start each mountain with × of every living row', branch: 'Living' },
  picks: { name: 'Sharp picks', does: 'Each press of yours counts × times', branch: 'Hands' }, seams: { name: 'Deep seams', does: 'Diggers bring up × times as much', branch: 'Hands' }, sapper: { name: 'Sappers', does: 'The seams dig themselves, like × presses a second', branch: 'Hands' },
  bellows: { name: 'Bellows', does: 'Forging takes × times less Heat', branch: 'Forge' }, mason: { name: 'Masons', does: 'A course takes × times fewer blocks', branch: 'Forge' }, bedrock: { name: 'Bedrock', does: 'The bare mountain fits and holds × times as much', branch: 'Forge' }, core: { name: 'Molten core', does: 'Everything alive makes × times as much', branch: 'Forge' },
  ashfall: { name: 'Ashfall', does: '× times the Ash from every eruption', branch: 'Ash' }, walls: { name: 'Thick walls', does: 'The walls hold × times the Heat', branch: 'Ash' }, crater: { name: 'Deep crater', does: 'The crater fits × times the chickens', branch: 'Ash' }, stoker: { name: 'Stokers', does: 'The volcano stokes itself, like × presses a second', branch: 'Ash' },
};
