# Test scene

**Open it:** https://eruption.marz.gg/?test, on a phone or a computer. Nothing in the game links to it.

- **Every version** is listed, newest first, with a line on each. **Play** opens it as players see it, with your own save.
- **Open the test tools** opens the latest version with its panel: change any number, jump to a moment, speed up time, let a night pass, and look at every shape. The **Test** button or the **`** key hides and shows the panel. What each part does is on that version's page, now [the one chain's](chain-loop.md#the-test-button).
- **It never touches a real save.** The tools keep a game, settings and numbers of their own, on the same device. Tests check that every version's save is exactly the same afterwards.
- **To keep numbers you like:** press **Copy changes** and paste them to Claude. **Save to game** is there only while `npm run dev` runs on this PC, at `/?test`.
- A Feedback note sent from it says "test scene" in its build.

## The rule

The front page is only ever the latest version, and no version has a button to another. Older versions are in the test scene. Every new version, model and number is added to the test scene in the same PR.

Marz, 2026-12-26: "I also noticed that there are a lot of versions of eruption on the site.. Le keep the the front page for just the latest version. Make sure it has a test scene and we can put the other versions into a testing scene."

## Adding a version

1. Make its page at the top of the repo, such as `grow.html`: `noindex`, and a body that ends with its script. Its script is `src/next/<name>/page/main.ts`, and loads its panel only when `TEST` is on, as the one chain's and grow the volcano's do.
2. Add one entry to `server/versions.mjs`. The server, the build, the release check, the test scene and the tests all read that list. A test fails if a version isn't in it.
3. When it's ready for the front page, put its id in `LATEST` there. The test tools follow it.

Its panel needs the ids `test-scene` and `test-scene-key`, which it gets by copying the one chain's.

# The first game's test scene

For trying numbers and situations while the game runs. This is the first game's, at `/old` while `npm run dev` runs; the new game has [its own](new-game.md). It's in development builds only.

**Open it:** press the **`** key (left of 1), or the **Test** button at the top left.

| Part | What it does |
|---|---|
| Top line | Time played, first eruption, how many plots need you, how high you'd go now |
| Run log | Every purchase, eruption and new goal in this run, with the time, and the four runs before it. **Copy** it and paste it to Claude. It stays on this device; a Feedback note takes a one-line version along |
| Jump to | Empty island, first ash villager, coops or cows just unlocked, one eruption from the Moon, past the Moon, one eruption from Neptune, biggest crowd |
| Save this moment | Adds where you are now to the Jump list, on this device |
| Fill all plots, +1,000 Ash | Shortcuts |
| Time | Pause, step a tenth of a second, or run from ×0.25 to ×10 |
| Watch an eruption | Plays the show at any height. Doesn't change your game |
| Numbers | Every number in the game. Changes apply at once and turn yellow; ↺ puts one back |
| Eruption rules | Switches for what stays after an eruption: buildings, ash villagers, upgrades and unlocks. Turn off "Buildings stay" for a hard wipe. Turn off "Ungathered crops go in" to lose anything ripe that nobody worked. "Volcano needs feeding first" holds eruptions back until the island is full enough (50% to start). "Chickens and cows eat corn" makes animals use up corn; off, they need none |
| Ash villagers | "Most you can have" is 6 for 9 plots. Set it to 9 for one on every plot |
| Goals | Turn on "The Moon ends the game" for the short version, with nothing past the Moon |

**Keep numbers you like**
- **On the PC:** press **Save to game**. It writes `src/data/tuning.json`. Then tell Claude to keep them, and they go in through a PR.
- **On a phone:** press **Copy changes** and paste the text to Claude.

**Simulator:** `npm run sim` plays whole games in under a minute, ranks every mix of plots, and writes [the balance report](balance/report.md). `npm run sim -- --changes file.json` tries copied changes without saving them. `npm run habits` shows how long the same game takes people who play differently: saving up, waiting for a full island, keeping only cows.

**Automatic playthrough:** `npm run walk` plays a whole game in a hidden browser at PC and phone sizes, then uses this test scene. Pictures go in `walk-pictures/`.

**Not here yet:** an animation viewer, because the plain shapes have no animations (Build 1), and the automatic balance loop (`npm run balance`), which needs agreed targets first.
