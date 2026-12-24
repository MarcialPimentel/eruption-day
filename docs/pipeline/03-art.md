# Stage 3a: art direction for the new game

> **Replaced on 2026-12-24.** Marz picked [Volcanic Brutalism](03b-woodcut.md) after playing its mock-up. The game moves to it one step at a time; this page describes the look it is moving away from.

**Status: the carved island is picked** (Studio Head as proxy, 2026-12-24; Marz can veto). The picks are under "Marz decides" at the end and in the GDD's Decision Log. No game file was changed: the look lives in `src/art/` and the game still wears its plain shapes.

Marz's words (2026-12-24): "for eruption i like the idea of a tribal, deep green, teal accents, to contrast the red, eruption, volcano colors", and "lets amke sure we're pushing the graphic capabilities with these next two games".

## See it

- **Play it:** double-click [docs/art/eruption-day-mockup.html](../art/eruption-day-mockup.html). No server, no internet. Or `npm run dev` and open `/art.html`.
- **What to try:** press **Erupt!**. Plant things, build a hut (it drops into place piece by piece), comb the beach, switch to Night. Drag to look around.
- **Mock-up tools** (top left): slide through the eruption second by second, switch between Laptop and Phone settings, and raise the crowd to 6,000 flying things.
- It is a mock-up, not the game: no rules, no save, and every number in it is made up.

## Before and after

Before is the game today in plain shapes ([step 1's pictures](../progress/2026-12-24-new-game-first-hour/)). After is the mock-up.

| | Before | After |
|---|---|---|
| Village | ![](../progress/2026-12-24-new-game-first-hour/1-village.jpg) | ![](../art/pictures/1-village-day.jpg) |
| Eruption | ![](../progress/2026-12-24-new-game-first-hour/2-big-one.jpg) | ![](../art/pictures/4-flying-past.jpg) |
| Beach | ![](../progress/2026-12-24-new-game-first-hour/3-island-beach.jpg) | ![](../art/pictures/8-island-beach.jpg) |
| Phone | ![](../progress/2026-12-24-new-game-first-hour/5-phone.jpg) | ![](../art/pictures/phone-1-village.jpg) |

The eruption, in order: [build-up](../art/pictures/2-build-up.jpg), [blast](../art/pictures/3-blast.jpg), [flying past the kite and cloud](../art/pictures/4-flying-past.jpg), [the balloon marked](../art/pictures/5-marked.jpg), [Ash falling](../art/pictures/6-ash-falling.jpg), [the glow afterwards](../art/pictures/7-glow-after.jpg). Also: [title](../art/pictures/0-title.jpg), [night](../art/pictures/9-village-night.jpg), [phone eruption](../art/pictures/phone-2-flying-past.jpg), [phone night](../art/pictures/phone-3-night.jpg).

## The direction: a carved island

**Everything on the island looks cut by hand from wood and stone, and woven.** Flat cut faces, no smooth blends. A deep green island in a teal sea. The only warm color is the volcano, so when it goes off, the whole screen changes temperature. That contrast is the look.

- **Cool world, hot mountain.** Greens, teals, wood and shell-white everywhere. Red, orange and hot gold only on the volcano and what it has just touched (lava, sparks, the glow on the sea, the Erupt button, the height pole filling).
- **Teal is the village's color.** Capes, hut bands, the chief's ring, lanterns at night, and the ring the village leaves on each thing in the sky it reaches. At night the lanterns are teal, so the crater is still the only warm light.
- **Ripe is yellow-green, and it stands up.** A ripe plot grows four bright caps on its corner posts and a woven band on the ground. It is the one "ready" sign and it is never red.
- **Carved, not drawn.** The mountain has grooves cut round it and channels cut down it. After a blast the lava runs down those channels. Smoke is cut boulders lit from below. Ash falls as small cut flakes.

### How "tribal" was handled

Marz's word was "tribal". I read it as craft: cut wood, cut stone, bold shapes and weaving. I did not take it as any real people's look.

- **The patterns are invented from the game.** There are four, in `src/art/patterns.ts`: *rise* (chevrons going up, the eruption), *ring* (the crater from above), *weave* (a field of plots) and *ash* (falling dots). They are plain geometry that many crafts share. None is copied from a real people's tattoo, mask, cloth or sacred design.
- **No faces, masks or figures on anything.** The posts carry bands of the four patterns only.
- **Villagers are carved pegs**, like game pieces: one wood color for every face, a plain woven hat, and a cape whose color is their job. No skin tones, no costume from a real culture, no bones, feathers or grass skirts. The chief is a taller peg with a staff that carries one teal ring.
- **Buildings are generic:** a square hut on a platform with a thatch roof. The boat is a log raft with a patterned sail, not a real people's canoe.
- **The words in docs and menus say "carved" and "the island's cuts"**, not "tribal". Marz's word stays in the Decision Log as he said it.

If a real culture's craft is ever wanted as a source, that should be a decision with a named adviser from that culture, not something an art pass slips in.

### Different from the last two games

| | Packet Patch | Sunk Cost | Eruption Day (proposed) |
|---|---|---|---|
| Background | A flat, bright garden | Near-black ink (`#0A0F1A`) | A teal sea and a sky that changes with the mountain |
| Shapes | Print dots, flat | Dark panels and gauges | Chunky cut solids with flat faces and cut grooves |
| Color idea | Bright, many colors | Bone and sonar blue on black, alarm red for danger | Cool greens and teals; red only for the volcano |
| Camera | Flat, from above | Inside a sub | Low, three-quarter, and it climbs with the eruption |
| Type | (its own) | (its own) | Fat cut-looking capitals for titles and numbers |

Packet Patch has no art document in its folder, so its row comes from the Studio Head's one-line description.

## Mood for sound

Sound has no direction yet, so this comes early: it is what the look asks the sound stage for. Nothing here is built or decided.

- **Calm island:** wood and skin. Log drums, hollow wooden knocks, shakers, a low marimba or tongue-drum tune. Soft surf and birds. Nothing metallic or electronic.
- **Build-up:** the tune drops out. A low rumble rises, the drums speed up, birds leave.
- **Blast:** one huge low hit, then a roar. The drums come back loud.
- **Hitting something in the sky:** a struck-wood "tock" that rises in pitch with each one, then a bell-like ring for a mark.
- **Ash falling:** quiet. Soft patter, a few slow notes, Ash counting up with small wooden ticks.
- **Menus:** wooden clicks and knocks. Buying is a mallet tap.

## Limits, set first and measured

Written down before the scene was built, in [src/art/limits.json](../../src/art/limits.json). `npm run art:measure` checks them and writes [docs/art/measured.md](../art/measured.md).

| | Laptop | Phone |
|---|---|---|
| Frames a second | 60 | 30 or more |
| Flying things at once | 1,500 | 600 |
| Draws a frame | 150 | 120 |
| Triangles a frame | 450,000 | 220,000 |
| Sharpness (pixel ratio) | up to 2 | up to 1.5 |
| Shadows | one 2048 map | none |
| Glow | half size | quarter size |

**Measured** on this PC (an RTX 3060, a desktop card), during the worst five seconds of the eruption, with other sessions also using the PC:

| Run | Frames a second | Draws | Triangles | Result |
|---|---|---|---|---|
| Laptop settings, 1,500 flying | 242 | 77 | 290k | inside |
| Laptop settings, 6,000 flying | 413 | 77 | 573k | holds 60 (past the triangle limit on purpose) |
| Phone settings, phone-sized screen | 490 | 68 | 122k | inside |
| Phone settings, processor slowed 4 times | 220 | 68 | 122k | inside |

The numbers moved a lot between runs (190 to 490) because the PC was busy. Every run was at least three times the limit. Script size: 152 KB zipped, against a limit of 260.

**Not measured:** a real phone, and a laptop without its own graphics card. See "Not checked" in the PR.

## Palette

All in one file, [src/art/theme.ts](../../src/art/theme.ts). A test (`tests/art-theme.test.ts`) fails if any menu text drops below 4.5 to 1, or if anything outside the volcano turns red.

| Family | Colors | Used for |
|---|---|---|
| Jungle | `#0b3528` `#14503a` `#1e6b45` `#2f7d4a` `#58a052` | Trees, grass, the island |
| Teal | `#45cdbb` `#1596a0` `#0b5f78` `#19b5a5` `#0c6e6a` `#6ff2df` | Sea, and everything the village owns or has marked |
| Wood and stone | `#8a5a35` `#5a3920` `#b98552` `#2b2f33` `#4a5057` | Plots, huts, posts, the mountain |
| Shell and fibre | `#f4ebd0` `#d9c48e` `#b9a24e` | Walls, hats, thatch, menu paper |
| Ripe | `#e6d43a` | Ready to throw. Nothing else |
| Heat | `#d42a1e` `#ff5a1f` `#ffb02e` `#ffe9c2` | The volcano only |
| Ash | `#8e9793` `#3a3f42` | Ash and smoke |

**Menus, light:** shell paper `#f4ebd0`, deep-green ink `#0e2a25`, teal buttons `#17a398`. **Menus, dark:** night-jungle `#0f2b27`, shell ink, brighter teal `#3fd0bf`. The Erupt button is the only red thing in the menus. This is not a default dark theme: the light set is the main one and the dark set is green, not black.

**Sky:** day is light teal to blue, night is deep teal with stars, and around an eruption it turns dark green-black with a warm glow behind the mountain.

## Type

- **Titles and numbers: Lilita One.** Fat, slightly cut-looking capitals. Free to bundle (SIL Open Font License).
- **Reading text: Nunito.** Round and very readable at small sizes. Same licence.
- **Not in the repo yet.** I was told not to download anything, so the mock-up shows the stand-ins (Arial Black and Segoe UI). The licences are from memory and need a check when the files are added.

## Screens

- **Title:** cut capitals over the live island, which turns slowly. One red Play button. No card.
- **HUD:** each box is a slab of cut wood with a woven edge. The goal bar fills with the *rise* pattern.
- **The measuring pole:** a carved pole on the right edge that fills with heat as the eruption climbs, with a notch for each thing in the sky. This is the game's own piece of HUD.
- **Tray:** a dark plank with a teal woven edge. Cards are shell slabs.
- **No lobby:** the game is single-player. Results and the upgrade tree come later, on the screens side.

## Techniques

All in three.js, which the game already uses. No new packages.

| Technique | Where | Cost |
|---|---|---|
| The crowd is moved by the graphics card from one clock. Each thrown thing hops into the crater, then flies its own arc | Flying things | One draw for each kind of thing, at any count |
| Pieces drop into place on one slider | Buying a hut | One draw for the whole village. From the library: **Architecture Effects** (idea only, our own code). The shadow uses the same movement |
| Our addition to that idea | Not built yet (B7) | The same slider run backwards and outwards, to throw the village into the crater for the Big One |
| Glow only on things brighter than white | Lava, sparks, lanterns | One pass at half size (quarter on phones) |
| Grooves and lava channels drawn in the land's own shader | The mountain | Free: no extra draws |
| Sea with stepped light, foam rings and a shock ring | The sea | One flat sheet |
| Trees bow when the shock passes | Jungle | One draw |
| The whole eruption is worked out from seconds-since-the-blast | Everything | It can be paused and scrubbed, so the test scene's animation viewer gets it for free |
| Every shader is built while the title is up | Start-up | No stutter at the first blast |

**From the library, considered and not used:** Diorama (its outlined toon look would sit too close to other games), Effekseer VFX (Godot and Unity only), Factory (many moving items: the crowd here uses a simpler way). Nothing was installed, downloaded or copied.

**Technology:** stay on TypeScript, Vite and three.js. The GDD's open call on wrapping the web build for Steam is not touched by this.

## Build items for area B, the first hour only

These cover the Village and the start of the Island. Later scales wait until Marz has played.

**Who owns what** follows the pre-production check's split and the other session's list:

- **Area B (this work) owns:** `src/next/page/look.ts`, the drawing under `src/next/page/world/` once the groundwork PR splits `world.ts`, `base.css` and `style.css`, models and pictures.
- **Shared, ask first:** `layout.ts` (touch depends on it), `hud.ts` and `words.ts`, and `stage()` in `main.ts`. How long a show lasts is in `numbers.json` and counts toward pacing, so the look fits inside it.
- **Not B's:** rules, numbers, `app.ts`, `input.ts`, `panel.ts`, saves, sound, `tools/`, and the live game's `src/theme.ts`, `src/style.css` and `src/game/`.
- **Work in the game starts on top of the groundwork branch as soon as it is pushed** and its session says which files are ready. It does not wait for that PR to merge, since merging is paused. Until then only parts that live in new files are built; the first four (land, sea, sky, eruption) are on branch `look-build` in `src/art/world/`. The ask-first rule above stays. The groundwork is (the new game's own theme file, `world.ts` and `hud.ts` split by job, and a release that can hold fonts and models). File names below are my guess at that split and follow whatever it creates.
- The drawing keeps `draw(clock, stage)`, `ground`, `unit` and `screen` exactly as they are, and the ids in `next.html`.

| # | Item | Files it owns | Needs |
|---|---|---|---|
| B1 | **The look file.** The proposed colors and both fonts go into the one place they live (stand-in fonts until Marz allows the download). The mock-up's theme test moves with them | `src/next/page/look.ts`, font files | Groundwork: the release allowed to hold fonts |
| B2 | **Styles.** Cut slabs, the plank tray, the goal bar, the title, and the four patterns. **Fix:** on a phone no text is cut off or spills out of a button, and sky labels stay clear of the goal box. **Fix:** the title sits above the village, over calm sky | `src/next/page/style.css`, `base.css`, new `src/next/page/patterns.ts` | From the shared side: one element for the measuring pole in `next.html` and `hud.ts` |
| B3 | **Island, sea, sky and light,** by day and by night. **Fix:** at night the teal lanterns light the huts and paths, so the village reads | `world/island`, `world/sea`, `world/sky` | Groundwork split |
| B4 | **Models for the first hour.** Corn, chickens, goats, cows, haystacks, chairs, balloons, pianos, barns; plots and the ripe caps; peg villagers and the chief; huts and the school; the things in the sky up to the spy satellite. **Fix:** the posts' bands are rearranged so nothing reads as eyes or a face | `world/models` | Tell the other session first if plots need to be bigger in `layout.ts` |
| B5 | **The eruption.** Column, cut smoke, sparks, Ash, the glow, lava in the channels, teal marks on the sky, the camera climb. **Fix:** the eruption sky is deep green-black, not grey. It fits the show's four parts (run in, climb, hit, home) and their lengths | `world/eruption`, `world/camera` | Ask before any change to `stage()` |
| B6 | **The crowd on the graphics card.** The run in, the throw and the fallout moved by one clock, as in the mock-up. Compare with the test code on draft PR #1 (`research/first-risks/crowd/motion.ts`) and keep the better. A frame budget and a speed check that fails under it | `world/crowd` | A's word on how many the counters can reach; the speed check lives in `tools/`, which is not B's |
| B7 | **Buildings that drop into place,** and the Big One throwing the village in (the same slider, backwards and outwards) | `world/build` | None |
| B8 | **The beach.** Finds, the chief combing, the raft | `world/beach` | `layout.ts` for where pieces lie: ask first |
| B9 | **Laptop and phone settings** picked by the device | `world/quality` | A switch in the test panel, which is not B's |
| B10 | **Progress pictures** of the real game in its look | `docs/progress/` | B1 to B5 done |

### What is really built (branch `look-build`, 2026-12-24)

Built on the groundwork branch with the balance branch merged in. No PR yet: it goes in after #25 and #24.

| # | Built | Not built yet |
|---|---|---|
| B1 | The carved colors, the world's colors and the sky's are in `look.ts`. Font names are set | The font files (a download, which waits for Marz). Stand-in fonts show until then |
| B2 | Wooden tray, shell slabs with a cut lower edge, chunky letters, and a dark bar during eruptions that stays legible | The four patterns, the phone text fixes beyond what the playthrough checks, a title screen |
| B3 | Cut land with a curved coast, grooves and lava channels; sea with foam, a shock ring and the fire's mirror; sky dome, flat-bottomed clouds, sun and fire light; the tremble before a blast. In `world/cut`, `land`, `sea`, `light` | The crater's glow on the smoke at night |
| B4 | Peg villagers and the chief, plot posts with ripe caps, huts at the sides, two tall banded posts at the mountain's foot, lanterns, and a few villagers who only stand, sit or wander. Crops, animals and objects are recolored and flat-cut | Their new shapes, the school, the things in the sky |
| B5 | Column with a hot core, a ragged crown, thrown rocks, crater smoke, sparks, Ash, the glow, a green-black sky. In `world/fire` | Teal marks on the sky |
| B6 | The flying crowd moves on the graphics card (`world/crowd`): the real counts thrown in, up to 1,500 on a laptop and 600 on a phone | The run in and the fallout on the graphics card, and a speed check that fails under budget |
| B9 | The crowd limit and the glow follow the screen's width. The glow is off on phones by default; the test scene has a "Glow on/off" button | Shadows and the rest by device |
| B10 | [The carved island](../progress/2026-12-24-carved-island/) | |

**Added after the first pictures** (Studio Head's notes on them):

- **You can see what you fired.** The crowd fans out to fill whatever screen it is on, starts its climb just below the view so it keeps up with tall eruptions, and the first three of each kind tumble past close to the camera. Each kind has its own places, so two kinds never sit on each other. Everything flying is lit from below by the fire with a pale rim.
- **Things in the sky have their own colors** from the palette and keep half of them whatever the light. A break throws a pale ring and then a teal one across the sky, spins the thing away, shakes harder and bursts twice as wide as a bump.
- **The game's own icons** (`hud/icons.ts`): 24 cut shapes for what grows, the shop and the sky, in the bar, the goal strip and the eruption's list. Still emoji: Magma, the upgrade tree, and the signs that hang in the sky.
- **Cost:** with the crowd filling the screen, a full eruption ran at 170 frames a second at laptop size (201 before) and 168 at phone size with the glow off (242 before), on this PC's desktop card with the processor at 9%.

**Finishing touches** (Studio Head, on those pictures):

- Haystacks are a stronger gold with a dark band and barns have clay roofs, so a full village's crowd no longer reads as one beige.
- The break's rings are thinner and in the carved teal, dimmer than the fire.
- **The game lowers itself.** If frames run under 30 a second for about a second during an eruption, the close-up ones go first, then the crowd thins to 60% and then 35%. It never comes back up during that eruption; the next one tries one step better.
- **Phones get the written phone settings:** no shadows, 140 trees, less ash, no glow. A frame at phone size went from 285,000 triangles to 140,000 (limit 220,000).
- **`npm run budget:new`** fails if the busiest eruption goes over the written limits for draws, triangles or flying things at laptop or phone size, or if the crowd does not lower itself when frames are held slow. Measured: laptop 93 draws and 300,000 triangles (limits 150 and 450,000); phone 61 and 140,000 (limits 120 and 220,000).
- The rest of the emoji are drawn: Magma, Feedback, the best-height flag, the lock and tick, all 15 upgrades inside the mountain, and the signs in the sky. 44 icons in all.
- A slip found on the way: the list of what went in was rebuilt every frame once it had drawn icons, which halved the frame rate. It is built once a show now. A full eruption runs at 202 frames a second at laptop size and 240 at phone size.

**Last two pieces:**

- **The burst** is a few small hot pieces, yellow then orange, that cool to ash as they fall. They fly behind the crowd, so nothing covers it at the break.
- **Night (B3).** It comes by itself on a five-minute round: about three minutes of day, dusk, a minute of night, dawn. A visit always starts in day. Every post carries a teal flame, the two tall posts a big one, huts have a lit doorway, and soft pools of teal light lie on the ground, so every plot stays readable. The crater is the only warm light. Nothing flickers. During an eruption the lights go out with the village and the storm sky takes over. `world.night(0 to 1, or null)` holds the time of day for pictures and tests. The stars are there, but the camera looks down at the island, so they only show when an eruption climbs.

**Title screen and three fixes (branch `title-screen`):**

- **Title screen** (`title.ts`, `title.css`). The island at dusk, the name in the display face, and three plates: Play or Carry on, Settings, Feedback. Arrow keys or W and S move the light, Enter or Space picks, a mouse lights what it is over, and a touch picks. `world.title(on)` holds dusk and makes the mountain cough sparks every few seconds, with one of the village's things every other time.
- The thing being hit comes in front of the flying crowd and grows for the moment it breaks, and the crowd leaves a clear space round it.
- On phones the Ash counter has a drawn icon, and the goal drops its "The" so long names fit.

B7 and B8 are not started. The height pole is not started.

**Measured** in the real game at "Biggest crowd", frame cap off, on this PC's desktop graphics card while other work kept the processor at 87%: laptop size 201 frames a second erupting with 1,496 flying and the glow on (145 calm), 278 with it off; phone size 215 with 595 flying and the glow on (150 calm), 242 with it off. No real phone, laptop without its own graphics card, or Steam Deck has been tried.

**Next after the B items:** icons, before the tree and results screens. The menus look plain next to the world.

**On the crowd:** the check found no flying crowd in the game today (24 things circle at the top) and suggests a budget of 5,000 flying at 60 frames a second on a Steam Deck. The mock-up's limit is 1,500, and it held 6,000 at 413 on this PC's desktop card. No Deck or phone has been tried, so the budget is a call below.

**Later, not tonight:** icons to replace the emoji (they live in the shared `words.ts`), the upgrade tree and results screens in the look (the screens side), the look of every scale after the start of the Island, sound, and better models for the mountain, huts and chief through `/new-art-asset` or `/meshy-model`.

## What the mock-up is, as files

| File | What |
|---|---|
| `art.html` | The page. The public build never includes it: `tools/check-release.mjs` fails if it finds it |
| `src/art/theme.ts` | Every color and font |
| `src/art/patterns.ts` | The four cuts |
| `src/art/limits.json` | The limits |
| `src/art/main.ts`, `style.css` | The scene and menus |
| `tools/build-art.mjs` | `npm run art`: packs the page into one file |
| `tools/measure-art.ts` | `npm run art:measure`: pictures and speed, in a hidden browser |
| `tests/art-theme.test.ts` | Readable text, red only for the volcano |

## Conflicts with the design docs

None found. The GDD leaves the look open. The mock-up shows a height pole and teal marks on the sky, which match the GDD's "the sky is a ruler" and "marks". No design doc was edited.

## Marz decides

Recommendation first in each. A is the first choice in each, B the second.

1. **The direction.** **Carved island: cool green and teal world, red only for the volcano** (as shown). Or: the same shapes with a warmer, sunnier island, which loses most of the contrast Marz asked for.
   - Decided by Studio Head as proxy: A (Marz can veto it)
2. **The word "tribal".** **Treat it as craft: invented patterns, no faces or masks, peg villagers** (as shown). Or: base the look on one real culture's craft, which I would only do with an adviser from that culture.
   - Decided by Studio Head as proxy: A (Marz can veto it)
3. **Ripe sign.** **Yellow-green caps on the plot's posts plus a woven band.** Or: the things themselves glow or bounce, with no caps, which is quieter but harder to read on a phone.
   - Decided by Studio Head as proxy: A (Marz can veto it)
4. **Night lanterns.** **Teal**, so the crater is the only warm light. Or: warm lanterns, cosier but they dilute the red.
   - Decided by Studio Head as proxy: A (Marz can veto it)
5. **Fonts.** **Lilita One and Nunito**, added to the repo in B1. Or: name others.
   - Decided by Studio Head as proxy: the look of Lilita One and Nunito is picked. Adding the font files is a download, so that waits for Marz. Until then the game is built with the stand-ins, and the fonts drop in from the one theme file.
6. **How far the eruption camera climbs.** **It follows the fire up and the island leaves the frame for a few seconds** (as shown). Or: it pulls straight back so the island stays in view, which makes the fire look smaller.
   - Decided by Studio Head as proxy: A (Marz can veto it)
7. **Build order.** **B1 to B6 first** (look file, styles, island, models, eruption, crowd), then play it before the rest. Or: all ten in one run.
   - Decided by Studio Head as proxy: A (Marz can veto it)
8. **Crowd budget.** **Keep 1,500 on a laptop and 600 on a phone until a Steam Deck and a real phone have been tried, then raise it.** Or: adopt the pre-production check's 5,000 at 60 on a Deck now, untested.
   - Decided by Studio Head as proxy: A (Marz can veto it)

## Not confirmed

- **A real phone and a plain laptop** were not tried. The phone numbers are this PC pretending.
- **The fonts are not in the pictures.** They show stand-ins.
- **Font licences** are from memory.
- **Sky during the eruption** is greyer than I want; the dark green needs another pass in B5.
- **Packet Patch's look** was taken from a one-line description, not its files.
- **The mock-up was not published as a web page.** It is a file in the repo only.
