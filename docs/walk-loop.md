# The long walk: how it plays

_Slice 2: rules and simulator only. There is no page yet, so nothing here can be played. [Why it is built this way](fuel-rework.md). [What the simulator says](balance/walk.md)._

**Where it stands:** two slices, and the simulator says no to both. These are the rules of the second slice. [What both slices taught us](walk-lessons.md) is the page to read before building on this.

Things walk up a road and into the crater. What burns makes Heat. What hasn't burned yet is what the eruption throws. Nothing makes the thing below it.

## The short version

1. **Lines.** Each kind of thing is a line that walks up by itself: chicken, cow, barn, village, town, mountain, then Moon rock and comets. Heat makes a line longer. Each new length costs about a quarter more than the last and sends 15% more than the one before. Each kind gives a bit over twice the Heat of the kind below for the room it takes.
2. **The road** carries them up and holds a queue while the fire is low. A course does not make a line send more: what you send in is the Heat, and the mountain is the room for it.
3. **The crater** fits so much, and a line cannot be lengthened past what the crater can burn. When the mountain is full the longer line is simply not on offer, and the fix is to build. So nothing you can buy does nothing.
4. **The fire.** Small things burn in a moment, big things slowly, and big things are worth far more. After an eruption the fire is out. Chickens relight it, then each kind catches from the one below. A kind that hasn't caught waits in the crater.
5. **Kindling.** A kind catches at full speed only if enough of the kind below is walking in (two for each one of it). So old lines still have a job.
6. **Erupt** throws whatever is in the crater unburned, with the Heat the walls hold behind it. A thing gives Heat by burning or height by being thrown, never both.
7. **What you break falls** and walks in once: a wreck that fills half the crater. Throw it with the next eruption, or let it burn into about two walls' worth of Heat.
8. **The gate** is switched off in this slice. Its rules are kept in the code.
9. **From the Moon up, what you break is the next line.** Break the Moon and Moon rock starts walking in. Break the comet and comets do.
10. Digging, diggers, materials, the forge, courses, Ash, hot rocks, the Big One and the Magma tree work as in [grow the volcano](grow-loop.md). The Big One throws every line.

## What each old thing does now

| Thing | In the long walk |
|---|---|
| Stoking by hand | Blows on the fire. A little Heat for each press, more the more is burning, and the next kind catches half a second sooner |
| Forging | The same job as today: ore and Heat into blocks, only while the mountain is hot enough. From basalt up, courses need it |
| A course | Two jobs: the crater fits more, so longer lines come on offer, and the walls hold more. The mountain also throws 10 times as hard as its size alone, so a thing can be broken by a smaller mountain than it once took |
| Courses for each material | 15, not 10, for the same mountain in the end. Each course is a smaller step, so there are more of them to dig for |
| Time away | Today's rule: the first minute in full, the rest at half speed. With no chain, an hour away earns about half an hour's Heat |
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
- `R.offers(g, N)` lists what is on offer for each line (price, Heat for it, room for it), for a page to show.
- Slice 1's numbers are kept in `sim/walk/slice1-numbers.json`, and the report plays both.
- `src/next/grow/` is not touched.
