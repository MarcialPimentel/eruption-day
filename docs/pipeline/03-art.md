# Stage 3a: art direction for the new game

**Status: a proposal.** Nothing here is decided until Marz or the Studio Head picks from "Marz decides" at the end. No game file was changed: the look lives in `src/art/` and the game still wears its plain shapes.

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
- **No lobby:** the game is single-player. Results and the upgrade tree are build items below.

## Mood for sound

Not built: sound is stage 3c. What the look asks for:

- **Calm island:** wood and skin. Log drums, hollow wooden knocks, shakers, a low marimba or tongue-drum tune. Soft surf and birds. Nothing metallic or electronic.
- **Build-up:** the tune drops out. A low rumble rises, the drums speed up, birds leave.
- **Blast:** one huge low hit, then a roar. The drums come back loud.
- **Hitting something in the sky:** a struck-wood "tock" that rises in pitch with each one, then a bell-like ring for a mark.
- **Ash falling:** quiet. Soft patter, a few slow notes, Ash counting up with small wooden ticks.
- **Menus:** wooden clicks and knocks. Buying is a mallet tap.

## Techniques

All in three.js, which the game already uses. No new packages.

| Technique | Where | Cost |
|---|---|---|
| The crowd is moved by the graphics card from one clock. Each thrown thing hops into the crater, then flies its own arc | Flying things | One draw for each kind of thing, at any count |
| Pieces drop into place on one slider | Buying a hut | One draw for the whole village. From the library: **Architecture Effects** (idea only, our own code). The shadow uses the same movement |
| Our addition to that idea | Not built yet | The same slider run backwards and outwards, to throw the village into the crater for the Big One |
| Glow only on things brighter than white | Lava, sparks, lanterns | One pass at half size (quarter on phones) |
| Grooves and lava channels drawn in the land's own shader | The mountain | Free: no extra draws |
| Sea with stepped light, foam rings and a shock ring | The sea | One flat sheet |
| Trees bow when the shock passes | Jungle | One draw |
| The whole eruption is worked out from seconds-since-the-blast | Everything | It can be paused and scrubbed, so the test scene's animation viewer gets it for free |
| Every shader is built while the title is up | Start-up | No stutter at the first blast |

**From the library, considered and not used:** Diorama (its outlined toon look would sit too close to other games), Effekseer VFX (Godot and Unity only), Factory (many moving items: the crowd here uses a simpler way). Nothing was installed, downloaded or copied.

**Technology:** stay on TypeScript, Vite and three.js. The GDD's open call on wrapping the web build for Steam is not touched by this.

## Build items, and the files each owns

In order. Each is one PR. `src/next/` belongs to the session "Eruption Day: your feedback", so items that touch it are for that session or need its hand-over.

| # | Item | Files it owns |
|---|---|---|
| 1 | **Theme in.** The proposed colors and fonts become the game's one theme file; both fonts added | `src/theme.ts`, `src/next/page/look.ts`, `src/art/theme.ts` (moves), `public/fonts/` |
| 2 | **Patterns and menus.** Slabs, tray, measuring pole, title | `src/art/patterns.ts` (moves to `src/next/page/`), `src/next/page/style.css`, `src/next/page/hud.ts`, `new.html` |
| 3 | **Island and sea.** Cut land, grooves, sea shader, sky, day and night | new `src/next/page/land.ts`, `sea.ts`, `sky.ts`; `src/next/page/world.ts` shrinks |
| 4 | **Things and villagers.** Cut models for every thing in the first hour, pegs, ripe caps | new `src/next/page/models.ts`; `src/next/page/layout.ts` |
| 5 | **The eruption.** Column, crowd, smoke, sparks, ash, glow, camera climb, marks on the sky | new `src/next/page/eruption.ts`; the limits move to `src/next/numbers.json` |
| 6 | **Buildings that assemble, and the Big One throwing them in** | new `src/next/page/build.ts` |
| 7 | **Beach.** Finds, the chief, raft | new `src/next/page/beach.ts` |
| 8 | **Quality settings.** Laptop and phone sets chosen by the device, with a switch in the test scene | `src/next/page/main.ts`, `src/next/page/panel.ts` |
| 9 | **Icons.** A cut-style icon for each thing, to replace the emoji in the shop | `docs/art/icons/`, `src/next/page/words.ts` |
| 10 | **Upgrade tree and results screens** in the look | `src/next/page/hud.ts`, `style.css` |
| 11 | **Progress pictures** of the real game in its look | `docs/progress/` |

**Later, not in this pass:** icons (item 9), the look of the Island and later scales, sound, and a concept prompt for hero models. The mock-up's models are simple on purpose; the mountain, the huts and the chief are the first to deserve a better model through `/new-art-asset` or `/meshy-model`.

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

Recommendation first in each. Nothing below is decided.

1. **The direction.** **Carved island: cool green and teal world, red only for the volcano** (as shown). Or: the same shapes with a warmer, sunnier island, which loses most of the contrast Marz asked for.
2. **The word "tribal".** **Treat it as craft: invented patterns, no faces or masks, peg villagers** (as shown). Or: base the look on one real culture's craft, which I would only do with an adviser from that culture.
3. **Ripe sign.** **Yellow-green caps on the plot's posts plus a woven band.** Or: the things themselves glow or bounce, with no caps, which is quieter but harder to read on a phone.
4. **Night lanterns.** **Teal**, so the crater is the only warm light. Or: warm lanterns, cosier but they dilute the red.
5. **Fonts.** **Lilita One and Nunito**, added to the repo in build item 1. Or: name others.
6. **How far the eruption camera climbs.** **It follows the fire up and the island leaves the frame for a few seconds** (as shown). Or: it pulls straight back so the island stays in view, which makes the fire look smaller.
7. **Build order.** **Items 1 to 5 first** (theme, menus, island, things, eruption), then play it before the rest. Or: all eleven in one run.

## Not confirmed

- **A real phone and a plain laptop** were not tried. The phone numbers are this PC pretending.
- **The fonts are not in the pictures.** They show stand-ins.
- **Font licences** are from memory.
- **Sky during the eruption** is greyer than I want; the dark green needs another pass in build item 5.
- **Packet Patch's look** was taken from a one-line description, not its files.
- **The mock-up was not published as a web page.** It is a file in the repo only.
