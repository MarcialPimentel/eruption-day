# Eruption Day — Game Design Document

_Status: idea stage. Started 2026-12-23. Source of truth for what the game is._

_Started from Marz's [rough design doc](https://claude.ai/artifact/Ny97Kq9UH4e5U3RyTvqyAS) (2026-12-22). From here on, this file wins. "Eruption Day" is a working title; it hasn't been checked against other games' names._

**How to read this:** only the Decision Log holds decisions. Everything else, including every number, is a proposal to test.

## Pitch

A village spends all year growing things to feed its volcano. On Eruption Day everything pours in, the volcano blows, and the height it reaches is the score. Then it's next year, and the village goes bigger.

A mini city builder with incremental-style growth, for desktop and phone browsers.

## Player fantasy

You run a village that isn't scared of its volcano. It's proud of it, like a town with a giant pumpkin. Everything on the island is something you grew, and once a year you get to watch all of it go up.

_For the design session: is the player the village chief, the volcano's keeper, or an unseen hand?_

## Core loop (30 seconds / one session / long term)

**30 seconds:** place a building, move villagers, watch the crowd grow, decide what to feed and what to keep.

**One year (about 2–3 minutes, ends in one eruption):**

1. **Build.** Spend Ash on buildings and upgrades, and place them on limited land.
2. **Tend.** Crops grow and animals multiply while the player directs villagers.
3. **Choose.** Set how much of each thing goes in and how much stays.
4. **Erupt.** Press the button. Everything stampedes up the mountain while the counts spin up.
5. **Measure.** The camera follows the plume past last year's flag to its final height.
6. **Collect.** Height pays out Ash and may unlock something new. The next year begins.

**One session:** a run is 20 years, about 40–60 minutes, saved between years. The highest eruption is the final score.

**Long term:** beat your best height and your friends' flags; endless mode can follow.

### Feed it or keep it

Anything fed to the volcano is gone. Anything kept breeds, or feeds a bigger animal next year. Sending everything gives a great year and a poor start to the next one.

## Design pillars (draft: every feature must serve one)

If two conflict, the lower number wins.

1. **The eruption is the show.** Does this make Eruption Day bigger, funnier or more satisfying? (draft)
2. **Height is everything.** Can the player see how this helps them go higher? (draft)
3. **Feed it or keep it.** Does this make choosing what to throw in more interesting? (draft)
4. **Always scaling up.** Does this make last year look tiny? (draft)

## Scoring

**Height in meters = total size fed × height multiplier.** The multiplier starts at 1 and rises only through upgrades.

Example: 60 corn (60) + 20 chickens (100) + 2 cows (100) = 260 size. At a multiplier of 2, the eruption reaches 520 m.

## Progression

Each tier helps grow the next, so early things stay useful all run. The order is Marz's; sizes and heights are starting guesses.

| Tier | Thing | Size | Unlocks at (m) | If kept |
|---|---|---|---|---|
| Crops | Corn | 1 | Start | Feeds animals |
| Small animals | Chicken | 5 | 100 | Breeds fast |
| Small animals | Goat | 15 | 500 | Breeds, eats almost anything |
| Large animals | Cow | 50 | 2,000 | Fertilizes nearby crops |
| Large animals | Elephant | 150 | 10,000 | Hauls and clears land |
| Villagers | Villager | 250 | 50,000 | Tends buildings |
| Professions | Fisher, Merchant, Astronaut | 1,000+ | 250,000 | One unique bonus each |

Villagers work from year 1. The milestone is when they can also go into the volcano.

### Unlocks and upgrades

- **Milestones decide what is possible.** Reaching a height once unlocks that thing for the rest of the run.
- **Ash decides what you get.** Each meter pays 1 Ash, which buys both buildings and upgrades.
- **Gifts are a possible third layer.** Beating the record makes the volcano spit out three gifts, and the player keeps one.

The upgrade tree has three branches of about five upgrades each:

- **Grow:** faster crops, twins, bigger litters
- **Feed:** higher size values, higher height multiplier
- **Village:** more land, more villagers, cheaper buildings

## Buildings and land

The island starts small, so every building costs the space of another.

| Building | Cost (Ash) | What it does |
|---|---|---|
| Corn farm | 40 | Grows about 40 corn a year |
| Coop | 100 | Houses and breeds chickens |
| Hut | 150 | Adds 2 villagers |
| Goat pen | 250 | Houses and breeds goats |
| Cow pasture | 800 | Slow, valuable, takes extra space |

- **Neighbors matter.** A coop beside a corn farm grows faster. Goats beside a corn farm eat the corn.
- **Lava changes the map.** Each eruption adds land at the coast. Soil near the volcano is richer but may get buried.

## Tone and look

The full look is decided in art direction, before the first build.

- **Culture:** Marz's starting image is a tribal village. The proposal is an invented volcano-obsessed people, with ash face paint, lava-rock hats and eruption-chart tattoos. That avoids caricaturing real Pacific Islanders.
- **Crowds you can count:** every chicken is visible, so the island shows how the year is going.
- **Scale:** the camera pulls back as things grow, until year 2's pumpkin is a dot.
- **Height markers:** a flag marks the best eruption, with friends' flags above it.
- **Failure is funny:** a weak eruption is a burp and an embarrassed village. It still pays Ash.

**Two ways to play the villager tier** (the scoring is the same, so this can wait until after the prototype):

- **Dark and deadpan:** villagers go in cheerfully and score points. "Dave: 250. Dave would've wanted this." No injury is shown, and the village loses a worker.
- **Proud volunteers:** villagers launch, parachute home and return with a profession based on how high they went.

## Platform and tech

- **Platform:** browser, desktop and phone.
- **Stack:** TypeScript and Vite, with three.js for the island and crowds. No server in the prototype.
- Every number lives in one data file, so it can be tuned during play.
- Friends' flags would need somewhere to store scores, so they come after the prototype.

## Scope for a first playable

It answers one question: **do you want to play one more year?**

**In**

- 5 years on one small grid, starting with 120 Ash and 2 villagers
- Corn, chickens and cows
- Corn farm, coop, cow pasture and hut
- Two milestones: chickens at 100 m, cows at 600 m (lowered to fit 5 years)
- Six upgrades, two per branch
- The full eruption: parade, spinning counts, height climb and record flag

**Out**

- Goats, elephants, villagers as food, professions, space and gifts
- Lava changing the map
- Final art, accounts and online leaderboards

**It works if** a new player understands the loop by year 2, hesitates over what to keep, and wants a sixth year.

### Studio standards to plan in from the first build

- [ ] Test scene with live tuning, animation viewer, situation setup and save back; balance sim (`/test-scene`)
- [ ] Its own look, decided before Build 1 (`/game-art-direction`). "Final art" is out of the prototype; an art direction is not
- [ ] Feedback button on every screen, from the first playtest build
- [ ] Player names editable in place, once names show on flags
- [ ] An introduction learned by playing, from the first build with outside players (`/game-tutorial`)

## Risks and how we'll test them

| Risk | Why it matters | First test |
|---|---|---|
| **Hoarding could win.** Only the best eruption counts, so the best play may be keeping nearly everything and dumping it all in the last year | Breaks pillar 3: the choice would have one right answer | Simulate feed-everything, balanced and hoard strategies before building art. If hoarding wins, look at scoring, upkeep or housing limits |
| **Tending is undefined.** It fills most of the year | Could be waiting, or busywork | Prototype moving villagers between buildings first; compare with tapping to harvest |
| **Snowballing.** A huge eruption pays Ash, a milestone and maybe a gift at once | Strong runs run away; weak ones stall | Same simulator. Widely spaced milestones and rising costs are the first fixes to try |
| **Countable crowds on a phone** | Pillar 4 needs thousands of visible animals | Early speed test with thousands of animals on a real phone |
| **Run length.** 40–60 minutes is longer than Marz's usual 30 seconds to 15 minutes | May not suit a quick phone check-in | Check that one 2–3 minute year feels complete by itself |

## Open questions

1. **What does tending feel like?** The biggest unknown. Start with moving villagers between buildings to speed them up.
2. **Does the final score reward hoarding?** See Risks.
3. **Is there a minimum height each year?** Marz is considering it. Start without one. If years feel aimless, add one where missing it costs new land, not the run.
4. **Does a run end?** The proposal is 20 years, then endless mode.
5. **Do gifts earn their place?** Marz is considering a pick-1-of-3 after an eruption. Add only if runs feel too alike.
6. **Are villagers dark or volunteers?** Marz is considering throwing them in for score, played dark. Decide after the prototype.
7. **What does space do?** Marz is considering launched objects staying in space and producing more things to feed in. One idea: launched chickens breed in orbit and rain back down as food.
8. **Is Eruption Day the final name?** Check for other games using it before anything goes public.

## Decision Log

Rows dated 2026-12-22 come from the "Decided by Marz" and "Ruled out" lists in the rough design doc. Where it gave no reason, the row says so.

| Date | Decision | Who | Why |
|---|---|---|---|
| 2026-12-22 | Villagers want to feed a big volcano, and an Erupt! button sets it off | Marz | The founding idea |
| 2026-12-22 | The player builds, grows and tends what gets thrown in | Marz | No reason recorded |
| 2026-12-22 | Each eruption ends the year, and play returns to building and upgrading | Marz | No reason recorded |
| 2026-12-22 | Everything pours in together at erupt time, with counts on screen | Marz | No reason recorded |
| 2026-12-22 | Each thing has a flat value based on its size, and the total sets the height | Marz | No reason recorded |
| 2026-12-22 | Height milestones unlock new things, and the score is spent on upgrades | Marz | No reason recorded |
| 2026-12-22 | Ruled out: recipes or ingredient combos; a pressure or timing mechanic; flinging, flicking or rolling as the main gameplay; cards | Marz | No reason recorded |
| 2026-12-23 | Project started: desktop and phone browser, TypeScript + Vite + three.js | From Marz's doc | Browser first, so a playtest is just a link |
| 2026-12-23 | Working name: Eruption Day | Marz | Picked from three options; names the moment every year builds to |
| 2026-12-23 | Private GitHub repo | Marz | Keeps the idea private while it's new; can go public later |
