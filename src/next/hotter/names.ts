/** The names of everything in Hotter, by id in numbers.json. A test checks that nothing is missing. */
export const FUEL: Record<string, { one: string; many: string }> = {
  hay: { one: 'Hay bale', many: 'Hay bales' }, cow: { one: 'Cow', many: 'Cows' }, barn: { one: 'Barn', many: 'Barns' }, village: { one: 'Village', many: 'Villages' }, town: { one: 'Town', many: 'Towns' },
  mountain: { one: 'Mountain', many: 'Mountains' }, moon: { one: 'Moon rock', many: 'Moon rocks' }, mars: { one: 'Piece of Mars', many: 'Pieces of Mars' },
};
export const DIGGER: Record<string, { one: string; many: string }> = { digger: { one: 'Digger', many: 'Diggers' }, lift: { one: 'Balloon lift', many: 'Balloon lifts' }, drill: { one: 'Space drill', many: 'Space drills' } };
/** A material: what it is called, what comes out of the ground for it, and what the volcano is once it is built of it. */
export const MATERIAL: Record<string, { name: string; ore: string; volcano: string }> = {
  sand: { name: 'Sand', ore: 'Sand', volcano: 'Sandcastle' }, rock: { name: 'Rock', ore: 'Rock', volcano: 'Rock pile' }, basalt: { name: 'Basalt', ore: 'Rock', volcano: 'Basalt cone' },
  iron: { name: 'Iron', ore: 'Plane scrap', volcano: 'Iron peak' }, steel: { name: 'Steel', ore: 'Station scrap', volcano: 'Steel mountain' }, comet: { name: 'Comet iron', ore: 'Comet ore', volcano: 'Comet-iron giant' },
};
/** What is up there, what the page says when it breaks, and what its wreck is, lying on the island. */
export const SKY: Record<string, { the: string; broke: string; wreck: string }> = {
  plane: { the: 'the plane', broke: 'You hit the plane!', wreck: 'It came down in one big heap of scrap.' },
  balloon: { the: 'the weather balloon', broke: 'You popped the weather balloon!', wreck: 'Its silk will still lift a load.' },
  spy: { the: 'the spy satellite', broke: 'You knocked down the spy satellite!', wreck: 'Its parts make a very good drill.' },
  station: { the: 'the space station', broke: 'You broke the space station!', wreck: 'All of it landed here, bent.' },
  moon: { the: 'the Moon', broke: 'You cracked the Moon!', wreck: 'Bits of it walk in with the rest now.' },
  comet: { the: 'the comet', broke: 'You shattered the comet!', wreck: 'Its iron is harder than anything on Earth.' },
  mars: { the: 'Mars', broke: 'You broke Mars!', wreck: 'It burns very well.' },
  jupiter: { the: 'Jupiter', broke: 'You shattered Jupiter!', wreck: '' },
};
/** The Magma tree: each branch's name, what it does (with × standing for its power), and the branch it grows from. */
export const TREE: Record<string, { name: string; does: string; branch: 'Fire' | 'Digging' | 'Forge' | 'Eruption' }> = {
  draft: { name: 'Strong draft', does: 'Everything burns × times as hot', branch: 'Fire' }, start: { name: 'Old road', does: 'Start each mountain with a × already walking in', branch: 'Fire' }, core: { name: 'Molten core', does: 'Everything burns × times as hot again', branch: 'Fire' },
  picks: { name: 'Sharp picks', does: 'Each press of yours counts × times', branch: 'Digging' }, seams: { name: 'Deep seams', does: 'Diggers bring up × times as much', branch: 'Digging' }, sapper: { name: 'Sappers', does: 'The seams dig themselves, like × presses a second', branch: 'Digging' },
  bellows: { name: 'Bellows', does: 'Forging takes × times less Heat', branch: 'Forge' }, mason: { name: 'Masons', does: 'A course takes × times fewer blocks', branch: 'Forge' }, bedrock: { name: 'Bedrock', does: 'Start each mountain with × courses already built', branch: 'Forge' },
  ashfall: { name: 'Ashfall', does: '× times the Ash from every eruption', branch: 'Eruption' }, grave: { name: 'Soft burial', does: 'The buried mountain gives back × times as much', branch: 'Eruption' }, walls: { name: 'Thick walls', does: 'The walls hold × times the Heat', branch: 'Eruption' },
};
