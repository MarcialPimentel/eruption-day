# Eruption Day — notes for AI working sessions

Eruption Day (working title) is a mini city builder with incremental-style growth for desktop and phone browsers: a village spends each year growing things to feed its volcano, and the height of the eruption is the score.

## Before building anything

- **`docs/GDD.md` is the source of truth.** Read it before any design or code decision, and check every change against its design pillars. Record each decision in its Decision Log, with who decided and why, in the same PR.
- Only the Decision Log holds decisions. Everything else in the GDD, including every number, is a proposal to test.
- Where the game stands: `docs/status.md`.

## How Marz works

- Marz (the owner) designs and playtests; he doesn't write code. Claude writes all code, tests and docs.
- Act as a veteran game developer and designer: give honest critique, push back when an idea weakens a pillar, recommend an option, and let Marz make the final call.

## Workflow

- Outline → branch → build → test → PR with plain-language playtest steps → merge on Marz's "merge #N", or a Studio Head proxy merge that passes every check in `_runs/README.md` in the GameDev folder → merge only that PR.
- Never push to `main` directly.
- Any manual step for Marz gets click-by-click instructions in `docs/`.
- The repo is private. Making it public is Marz's call.

## Commands

Stack: TypeScript + Vite + three.js.

- `npm install`: once, or after `package.json` changes
- `npm run dev`: this PC only. `npm run phone`: this PC and phones on the same Wi-Fi
- `npm run walk:live`: tries the finished live build in a hidden browser, Feedback and inbox included
- `npm start`: the live version on this PC, after `npm run build`
- `npm run check`: types, tests, release build, proof the test scene isn't in it, and every newer version's drawing budget (CI runs this)
- `npm run sim`: whole games headless, writes `docs/balance/report.md`
- `npm run new`: packs every version into a file each: the front page is `play/eruption-day-hotter.html` ([how to play it](docs/hotter-loop.md)). The Big One is one file to double-click, `play/eruption-day-new.html` ([how to play it](docs/big-one.md)), with the people version in `play/eruption-day-people.html` ([how to play it](docs/coop-loop.md)), the one-chain version in `play/eruption-day-chain.html` ([how to play it](docs/chain-loop.md)), the ash loop in `play/eruption-day-ash.html` ([how to play it](docs/ash-loop.md)) and the village version in `play/eruption-day-before.html` ([how to play it](docs/new-game.md))
- `npm run walk:ash`: plays the ash loop in a hidden browser with real mouse and touch input. Add `-- pc whole` to play all of it
- `npm run sim:ash`: the ash loop in the simulator, writes `docs/balance/ash.md`. `npx tsx sim/ash/tune.ts` looks for better numbers and prints them
- `npm run budget:ash`: the ash loop's drawing budget
- `npm run walk:big -- pc|phone start|big|look|calm|whole`: plays the packed Big One in a hidden browser. `npm run walk:coop` does the same for the people version. `npm run walk:front -- phone|pc` plays the Big One on the finished live build from start to finish with real taps or clicks (about 6 minutes)
- `npm run sim:big`: the Big One's rules in the simulator (add `without` for what each thing is worth). `npx tsx sim/big/tune.ts <seed> <seconds>` looks for better numbers and prints them
- `npm run budget:people`: the people version's
- `npm run sim:chain`: the one-chain version in the simulator, writes `docs/balance/chain.md`. `npm run balance -- --targets docs/balance/chain-targets.json --check` scores it. `npx tsx sim/chain/tune.ts <seconds> <seed> [file]` looks for better numbers and prints them
- `npm run walk:chain -- pc|phone start|look|skip|steady|away|calm|whole`: plays the packed one-chain version in a hidden browser. `npm run budget:chain`: its drawing budget
- `npm run sim:grow`: growing the volcano in the simulator, writes `docs/balance/grow.md`. `npm run balance:grow -- --check` scores it against `docs/balance/grow-targets.json`; without `--check` it also searches and writes `docs/balance/grow-loop.md`. `npx tsx sim/grow/tune.ts <changes.json> --write` puts a set of changes into the game's numbers, with everything that has to follow
- `npm run walk:grow -- pc|phone start|look|skip|away|calm|whole|progress`: plays the packed grow-the-volcano version in a hidden browser. `npm run budget:grow`: its drawing budget
- `npm run soak:grow -- minutes=20 [twin] [log=2000] [big]`: leaves the packed grow-the-volcano version playing in a hidden browser and writes down every 30 seconds what could grow or slow (memory, what the graphics card holds and is sent, lists, frame times), into `walk-pictures/grow/soak-<name>.json`. One at a time: it is a heavy job
- `npm run sim:hotter`: Hotter in the simulator, with the three Heat rules side by side, writes `docs/balance/hotter.md`. `npm run balance:hotter -- --check` scores it against `docs/balance/hotter-targets.json`. `npx tsx sim/hotter/trace.ts [player|all] [path=value|changes.json]` prints one game mountain by mountain, and `npx tsx sim/hotter/tune.ts <plain|fuller|walls> <file> [rounds] [seed]` looks for better numbers
- `npm run walk:hotter -- pc|phone start|look|away|calm|whole|progress`: plays the packed front page, Hotter, in a hidden browser (`npm run new hotter` first). `npm run budget:hotter`, or `budget:front`: its drawing budget
- `npm run walk:new`: plays the village version's file in a hidden browser with real mouse and touch input. Add `-- whole` to play all of it (several minutes)
- `npm run walk:sound`: after `npm run new`, tries the new game's sound, settings and tap-to-explain, and measures how loud each moment is ([sound.md](docs/sound.md))
- `npm run look:new`: takes pictures of the new game's look at PC and phone size, into `walk-pictures/look`. For judging art
- `npm run budget:new`: fails if a frame of the new game draws more than `src/art/limits.json` allows
- `npm run app`: packs the new game as a Windows app for this PC, never signed or published. `npm run walk:app` tries it with no window. First time: `npm ci` in `desktop/` ([desktop.md](docs/desktop.md))
- `npm run sim:next`: the new game's rules in the simulator, writes `docs/balance/new-game.md`. `npm run balance -- --check` scores them against `docs/balance/targets.json`; without `--check` it also searches
- `npm run walk`: plays a whole game in a hidden browser with real mouse and touch input
- `npm run same -- old.html new.html`: for changes players shouldn't see. Compares two packed copies of the new game, screen by screen, at PC and phone size (about 5 minutes)
- `npm run systems`: writes the interactive systems page to a file, for republishing

**Systems page:** Marz's reference for how the game works, live at `/systems` while the game runs. Its rules and numbers update themselves. **Update its words, or its published copy, only when Marz asks**, never as part of another PR. Steps: `docs/systems/README.md`.

**The front page is Hotter** ([design](docs/hotter.md), [how to play it](docs/hotter-loop.md)): at `/hotter` (`hotter.html`). Rules, numbers and names are in `src/next/hotter/`, its page in `src/next/hotter/page/`, its simulator in `sim/hotter/`. Its save is `eruption-day-new-hotter-1`, with its `VERSION` in `page/game.ts`, and it burns and digs while closed (`catchUp`). Fuels, diggers, materials, sky and tree go by `id` in the save. A new fuel, digger or thing to break also needs a shape in `page/shapes.ts` and an icon in `page/words.ts`. Lava, burial, wrecks and the road are in `page/scene.ts`; the timing of the show is `show` in `numbers.json`. Its first steps are in `page/first.ts`: change their words in the same PR as any button they name. Its targets are proposals and fail no test: read `docs/balance/hotter.md` after changing a number.

**The Big One** is at `/big` (GDD, "Being playtested now"). Its rules, numbers and page are in `src/next/big/`, its simulator in `sim/big/`, and its save is `eruption-day-new-big-1`. With no save of its own it carries on from the people version's, which it only reads. Its first steps are in `src/next/big/page/first.ts`: change their words in the same PR as any button they name. Raise `VERSION` in `src/next/big/page/game.ts` if its save's shape changes, add an upgrade step, and keep an old one in `tests/saves/`. The sky changes after every Big One: use `goals()` in its rules, never `N.sky`, for what's ahead.

**The people version** is at `/people` (`people.html`), in `src/next/coop/` and `sim/coop/`, with its save `eruption-day-new-people-1` and its `VERSION` in `src/next/coop/page/game.ts`.

**The ash loop** is at `/ash` (`ash.html`), in `src/next/ash/` and `sim/ash/`, with its save `eruption-day-new-ash-1` and its `VERSION` in `src/next/ash/page/store.ts`.

**The one-chain version** ([design](docs/incremental-direction.md)): at `/chain` (`chain.html`). Rules, numbers and names are in `src/next/chain/`, its page in `src/next/chain/page/`, its simulator in `sim/chain/`. Its save is `eruption-day-new-chain-1`, with its `VERSION` in `page/game.ts`, and it grows while closed (`catchUp`). Rows and sky go by `id` in the save, so new ones need no upgrade step. A new row also needs a shape and layer color in `page/shapes.ts` and an icon in `page/words.ts`. Its first steps are in `page/first.ts`: change their words in the same PR as any button they name. Its targets are proposals until Marz agrees, so a miss shows in `docs/balance/chain.md` and never fails a test: read that file after changing a number.

**Growing the volcano** ([design](docs/volcano-design.md), [how to play it](docs/grow-loop.md)): at `/grow` (`grow.html`). Rules, numbers and names are in `src/next/grow/`, its page in `src/next/grow/page/`, its simulator in `sim/grow/`. Its save is `eruption-day-new-grow-1`, with its `VERSION` in `page/game.ts`, and it grows and digs while closed (`catchUp`). Rows, diggers, materials, sky and tree go by `id` in the save. It draws its own volcano (`page/scene.ts`) and asks the shared world to hide its hill (`Cast.bare`, `Cast.mountain`). Its first steps are in `page/first.ts`: change their words in the same PR as any button they name. The simulator's findings are reported in `docs/balance/grow.md` and fail no test.

All of these borrow the village version's island, sky, sound, settings and title from `src/next/page/`, through a stand-in game that each one's `page/main.ts` fills in and never saves. A change to those shared files changes every version.

**The village version**, at `/before` (`before.html`), is the GDD's redesign. Where these notes say "the new game", they mean it. It is built beside the first game: rules and numbers in `src/next/`, its page in `src/next/page/` and `next.html`, its simulator in `sim/next/`. Its saves are real players' saves: if the save's shape changes in `src/next/save.ts`, raise `SAVE_VERSION`, add an upgrade step, and add a real save of the old version to `tests/saves/`. Never change a target's `id`. It has its own save and its own numbers, and is public without its test scene. The first game, at `/old`, must not import it or link to it, and `tests/live-lock.test.ts` fails if the first game's rules or numbers change.

Inside it, one file per job, so several sessions can work at once:
- `src/next/`: `rules.ts`, `numbers.json`, `save.ts`. Targets in the sky go by `id`, never by position, and each names its `scale`, so a new scale is new lines there plus its words and drawings.
- `src/next/page/world/`: the picture (`targets.ts` things in the sky, `models.ts`, `island.ts`, `village.ts`, `eruption.ts`, `sky.ts`, `camera.ts`). `press.ts` is the print that goes over all of it, and `plants.ts` the flat cut jungle.
- `src/next/page/hud/`: the screen (`goal`, `shop`, `erupt`, `tree`, `hint`, `news`, `ending`). Titles and big numbers use the game's own capitals, `letters.ts`.
- `src/next/page/sound/` (what it sounds like) and `settings.ts` (the player's own settings: read `prefs` anywhere).
- `src/next/page/look.ts` is its only theme file, and `format.ts` its own number format. Nothing here may import the live game's look or helpers; a test checks.
- `src/next/assets/`: its fonts, pictures, models and sound, with size limits ([how](src/next/assets/README.md)).

Where things are: rules in `src/core/rules.ts` (no graphics, shared by page, tests and sim); the live server and inbox in `server/`; every number in `src/data/tuning.json`; every color in `src/theme.ts` (the new game's in `src/next/page/look.ts`); the test scene in `src/test-scene/` ([how to use it](docs/test-bed.md)).

Players' notes: Marz reads them at https://eruption.marz.gg/feedback-inbox once the game is live. Check with Marz before planning a build. Hosting: [docs/deploy.md](docs/deploy.md).

## Studio standards checklist (from GameDev/CLAUDE.md)

1. Test scene from the first playable: live tuning panel, animation viewer, situation setup, save back, all numbers in data files, balance sim (`/test-scene`).
2. Its own look before the first playable (`/game-art-direction`); one theme file; no default dark theme.
3. In-game feedback button on every screen, from the first playtest build.
4. Players' names editable in place, never a gate, remembered. Applies once names show on screen (friends' flags).
5. Session memory: `/handoff` before archiving; decisions go in the GDD Decision Log; status goes in `docs/status.md`.
6. An introduction for new players by playing (`/game-tutorial`), from the first build with outside players.
7. Background runs: check open PRs and `_runs\kit\list-runs.ps1 -Game eruption-day` before overlapping work.
8. If it heads for Steam, keep a Steam checklist in `docs/status.md`.
