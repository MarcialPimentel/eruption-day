# Sound in the new game

What plays, where it comes from, how loud it is, and what Marz should listen for. This is only the new game (the front page, the one-file copy and the Windows app). The first game, at `/old`, has no sound.

**Nobody has heard it yet.** It was chosen and mixed by measuring. Marz's ears decide.

The mood comes from the [art direction](pipeline/03-art.md#mood-for-sound): wood and skin on a calm island, then the volcano. Nothing metallic or electronic. There is no music: that is Marz's choice.

## What Marz should listen for

Run `npm run new` and open `play/eruption-day-before.html` (the village version; the ash loop shares its volcano and island sounds), with headphones or real speakers. The Test button's "Jump to" and "Watch a show" get you to each moment quickly.

1. **The eruption, first.** The island goes quiet, a rumble builds, then one big low hit. Is the hit big enough? Is the wait before it tense, or just quiet?
2. **Things whistling past** on the way up. Funny, or annoying? Pianos and barns should sound lower and slower than corn.
3. **Breaking something.** A wooden crack, splinters, then a bell-like ring that sits higher the further up the thing is. It should feel like the reward.
4. **Ash pattering down** after. It's meant to be faint. Can you hear it at all?
5. **Buying ten things in a row.** Does the mallet tap get tiring?
6. **Leave it alone for a minute.** Are the waves and birds pleasant, or do you want to turn them off?
7. **On a phone.** Phone speakers can't play the lowest rumble, so a rougher layer sits on top of it. Does the build-up still work?

Say what's off in plain words ("too quiet", "too sharp", "late") and that one sound gets fixed.

## What plays when

| Moment | Sound |
|---|---|
| Calm island | Slow surf, and a bird every few seconds |
| Erupt is pressed | The surf and birds hush at once |
| Everything runs in | A rumble that gets louder and higher |
| The blast | A deep thud, a falling boom and a roar. The Big One's is longer and lower, with a second hit |
| The climb | Things whistle past, left to right or right to left |
| It hits something | A wooden tock, higher for things further up |
| It breaks | The tock, a crack, splinters and a ring |
| Afterwards | A soft wash of ash swells and fades, with a few lumps landing in it; the island comes back over a few seconds |
| Planting | Soil and a soft thump |
| Buying land or an upgrade | A mallet tap and one wooden note |
| Learning inside the mountain | A lower knock and two notes |
| The beach | A soft crunch. A seed adds a note, a find adds three |
| A villager arrives | Four rising wooden notes |

Nothing plays before the first press, and a hidden tab goes silent. An open window or a paused game stops the eruption's sounds, not the island's.

The sea is made from 47 seconds of noise, with waves that don't line up with it. It used to be 5 seconds over and over, which could be heard as a loop. `npm run walk:sound` records the quiet island and fails if the sea repeats or clicks.

## Volume

**Settings** (on the island, and inside the mountain) has Effects, Island sounds and Mute, remembered in that browser. Every level and pace is also under `sound` in `src/next/numbers.json`, with a slider in the test scene.

## How loud, measured

`npm run new`, then `npm run walk:sound`. It plays each moment in a hidden browser and records what goes to the speakers at the usual settings. Closer to 0 is louder; 6 dB is about double the signal. "Loudest" is the loudest tenth of a second. The figures move by a decibel or two each run, because pitch and timing vary on purpose.

| Moment | Loudest | Highest peak |
|---|---|---|
| Calm island | -33 dB | -21 dB |
| Ash patter | about -37 dB | |
| Rumble before the blast | rises from about -38 to -20 dB | |
| Beach, planting, buying | -26 to -23 dB | -8 dB |
| A seed, a find, learning, a villager | -20 to -18 dB | -6 dB |
| An ordinary eruption | -12 dB | -4 dB |
| Breaking something | -17 dB after a -11 dB blast | -4 dB |
| The Big One | -11 dB | -3 dB |

## Where the recordings come from

All from **Kenney's Impact Sounds** (www.kenney.nl), licence **CC0**: free to use in a game that is sold, no credit required. Trimmed, faded and turned down with ffmpeg; about 65 KB in all. Everything else is made in code.

| File | Made from |
|---|---|
| soil-1.mp3, soil-2.mp3 | footstep_grass_000, _003 |
| ash-1.mp3, ash-2.mp3, ash-3.mp3 | footstep_snow_001, _002, _000 |
| tap-1.mp3, tap-2.mp3, tap-3.mp3 | impactWood_light_000, _001, _002 |
| knock-1.mp3, knock-2.mp3 | impactWood_medium_000, _002 |
| plank-1.mp3, plank-2.mp3 | impactPlank_medium_000, _002 |
| thud-1.mp3, thud-2.mp3 | impactSoft_heavy_000, _001 |

They are `.mp3` because every browser plays it, iPhones included.

## Changing a sound

Replace the file in `src/next/assets/sound/` under the same name and add its source above. What plays when is in `src/next/page/sound/index.ts`; the parts sounds are built from are in `engine.ts` beside it. Sound only listens to the game, and never changes it.
