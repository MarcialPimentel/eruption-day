# The long walk: how it plays

_Slice 1: rules and simulator only. There is no page yet, so nothing here can be played. [Why it is built this way](fuel-rework.md). [What the simulator says](balance/walk.md)._

**Where it stands:** the simulator says no, not as it stands. It stays lively, but the growth comes from the mountain and not from the lines, and Heat runs colder than today in the middle and hotter at the end. Read the verdict before building on this.

Things walk up a road and into the crater. What burns makes Heat. What hasn't burned yet is what the eruption throws. Nothing makes the thing below it.

## The short version

1. **Lines.** Each kind of thing is a line that walks up by itself: chicken, cow, barn, village, town, mountain, then Moon rock and comets. Heat makes a line longer, and a longer line sends more. Each new length costs 12% more than the last.
2. **The road.** Every course you build makes the road about a sixth longer, so every line sends more. Without this the game stalls. The road also holds a queue when the crater is full.
3. **The crater.** It fits so much. If the lines send more than it can burn, the road backs up: the mountain is too small a dump, and the fix is to build.
4. **The fire.** Small things burn in a moment, big things slowly, and big things are worth far more. After an eruption the fire is out. Chickens relight it, then each kind catches from the one below. A kind that hasn't caught waits in the crater.
5. **Kindling.** A kind catches at full speed only if enough of the kind below is walking in (two for each one of it). So old lines still have a job.
6. **Erupt** throws whatever is in the crater unburned, with the Heat the walls hold behind it. A thing gives Heat by burning or height by being thrown, never both.
7. **What you break falls** and walks in once: a wreck that fills half the crater. Throw it with the next eruption, or let it burn into about two walls' worth of Heat.
8. **The gate** opens with the forge, at the plane. Shut it and the road backs up while the fire dies down. Open it and the queue goes in at once, heaped up to three craters high: one much bigger throw.
9. **From the Moon up, what you break is the next line.** Break the Moon and Moon rock starts walking in. Break the comet and comets do.
10. Digging, diggers, materials, the forge, courses, Ash, hot rocks, the Big One and the Magma tree work as in [grow the volcano](grow-loop.md). The Big One throws every line.

## What each old thing does now

| Thing | In the long walk |
|---|---|
| Stoking by hand | Blows on the fire. A little Heat for each press, more the more is burning, and the next kind catches half a second sooner |
| Forging | The same job as today: ore and Heat into blocks, only while the mountain is hot enough. From basalt up, courses need it |
| A course | Three jobs: the crater fits more, the walls hold more, and the road is longer |
| Courses for each material | 15, not 10, for the same mountain in the end. Each course is a smaller step, so there are more of them to dig for |
| Time away | The lines and diggers keep going at the away rate. With no chain, an hour away earns about an hour's Heat, not more |
| The Magma tree | The same branches under new jobs: Hot hens makes everything burn hotter, Hatcheries and the Core make every line send more, Old nests starts each mountain with some of every line |

## What is not in this slice

- Any page, picture or sound. The road, the walkers and the fire are not drawn.
- Names and words for the new kinds and the tree.
- The test scene's panel for these numbers. The numbers are all in `src/next/walk/numbers.json`, ready for it.
- Hay, and anything past comets.

## For a session

- Rules: `src/next/walk/rules.ts`. Numbers: `src/next/walk/numbers.json`. It has its own save (`eruption-day-walk`, version 1) and reads no other version's.
- `npm run sim:walk` plays it beside the live game and writes `docs/balance/walk.md`.
- Bands: `docs/balance/walk-targets.json`. `npm run balance:walk` runs the studio's balance loop on them.
- By hand: `npx tsx sim/walk/quick.ts builder marz`, `npx tsx sim/walk/quick.ts --trace=builder --most=90`, and `npx tsx sim/walk/tune.ts search out.json`.
- `src/next/grow/` is not touched.
