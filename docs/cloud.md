# Working in the cloud

What a cloud session (Claude Code on the web) can do for this game. Measured on 2026-12-26 at commit `c3ac6c6`, on a machine with 4 processor cores, 15 GB of memory and no graphics card.

**In short:** build, test, simulate and check drawing budgets in the cloud. Keep the full walks on a PC with a graphics card, until they can draw fewer pixels.

## Set up

```bash
npm ci
```

That took 3 seconds, and there is nothing else to do. Chrome is already where the tools look for it (`/opt/google/chrome/chrome`), so don't install a browser or change `tools/`. If a tool can't find Chrome, check that path first.

## Times, each run on its own

| Command | Result | Time |
|---|---|---|
| `npm run types` | Pass | 0.6 s |
| `npm test` | Pass, 228 tests | 8 s |
| `npm run build` | Pass | 2 s |
| `npm run sim:coop` | Pass | 0.6 s |
| `npm run budget:new -- --counts` | Pass | 33 s * |
| `npm run budget:ash -- --counts` | Pass | 18 s * |
| `npm run budget:people -- --counts` | Pass | 39 s |
| `npm run budget:front -- --counts` | Pass | 59 s |
| `npm run check` (all but the simulator) | Pass | 2 min 34 s |
| `npm run walk:coop -- pc look` / `phone look` | Pass | 46 s / 3 min * |
| `npm run walk:coop -- pc start` / `phone start` | **Fail** | 1 min 49 s / 2 min 10 s * |
| `npm run walk:coop -- pc whole` / `phone whole` | **Fail** | 1 min 46 s / 1 min 45 s * |

\* Timed at the commit before, `10ddea5`. On `c3ac6c6` these ran side by side, with the same results.

`walk:big -- pc start` and `phone start` fail the same way. Its other parts, and the other walks, weren't tried.

## Why the walks fail

It isn't a bug in the game. With no graphics card the page draws about 3 frames a second. The game moves at most 0.1 seconds per frame, so it runs at about a third of its speed, and the walk's fixed waits end too soon. `look` passes because it doesn't wait for the game to grow. Its pictures look right.

**What would fix it:** a copy of the walk that drew fewer pixels (`deviceScaleFactor` 0.25 on PC, 0.5 on phone) passed `whole` on both, in about 80 seconds each, and `phone start` every time. `pc start` still often failed one check: holding the mouse for 0.9 seconds bought one coop, not two. Holding for 2.5 seconds passed both times it was tried. Those pictures are too small to judge art by.

## Side by side

- **Tests:** two at once took 10 seconds, four took 16. Run two.
- **Simulators:** four at once took 1 second each, eight took 2. Run four.
- **Budgets:** three at once took about as long as the slowest alone.
- **Walks:** two at once took no longer than one. More than two wasn't tried.

## Keep on a PC with a graphics card

- `start` and `whole` walks, until the change above is made.
- Anything about smoothness or frame rate. The cloud's frame rate says nothing about a player's.
- Judging art in motion and sound by ear, the Windows app, and tries on a real phone.

Cloud machines are thrown away, so push work before stopping. The studio notes on Marz's PC can't be reached from here.
