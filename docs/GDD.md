# Eruption Day — Game Design Document

_Status: idea stage. Started 2026-12-23. Source of truth for what the game is._

_Started from Marz's [rough design doc](https://claude.ai/artifact/Ny97Kq9UH4e5U3RyTvqyAS) (2026-12-22). From here on, this file wins. "Eruption Day" is a working title; it hasn't been checked against other games' names._

**How to read this:** only the Decision Log holds decisions. Everything else, including every number, is a proposal to test.

## Pitch

A village spends all year growing things to feed its volcano. On Eruption Day everything pours in, the volcano blows, and the height it reaches is the score. Then it's next year, and the village goes bigger.

A mini city builder with incremental-style growth, for desktop and phone browsers.

## Player fantasy

You run a village that isn't scared of its volcano. It's proud of it, like a town with a giant pumpkin. Everything on the island is something you grew, and once a year you get to watch all of it go up.

**The player is the village chief.** You start by doing every job with your own hands. The volcano's ash gives you helpers, and you hand the jobs over one by one.

## Core loop (30 seconds / one session / long term)

**30 seconds:** see which plot needs you, do its job by hand, watch the crowd grow, move on to the next plot.

**One year (about 2–3 minutes, ends in one eruption):**

1. **Build.** Spend Ash on buildings, ash villagers and upgrades, and place them on limited land.
2. **Tend.** Do each plot's job by hand. Drag ash villagers onto the plots you want to hand over.
3. **Erupt.** Press the button. Everything you grew stampedes up the mountain while the counts spin up.
4. **Measure.** The camera follows the plume past last year's flag to its final height.
5. **Collect.** Height pays out Ash and may unlock something new. The next year begins.

**One session:** a run is 20 years, about 40–60 minutes, saved between years. The highest eruption is the final score.

**Long term:** beat your best height and your friends' flags; endless mode can follow.

### By hand, then handed off

This is what fills the year.

- **A touch per job.** Each kind of plot has its own simple action: swipe across ripe corn to gather it, tap eggs to hatch them, drag feed to the cows. There's no timing test.
- **Ash villagers take jobs over.** The eruption makes the ash, and the ash makes the helpers. One on a plot repeats that plot's job for the rest of the run.
- **Then you do something new.** Each job handed over frees the player for a bigger one.

Starting points to test, not decisions:

- The first ash villager is free, right after the first eruption. Later ones cost Ash, with a price that rises by the same amount each time (Marz's guess: "probably linear").
- They're dragged onto a plot (Marz: "probably"), and stay until moved.
- They work slower than the player's own hands, so lending a hand on a helped plot is still worth something.

### Everything goes in

Every eruption takes everything grown that year. Buildings, ash villagers, upgrades and unspent Ash carry over. Pens start the next year with a breeding pair. The now-or-later choice is how to spend Ash: more plots, more helpers, or upgrades.

## Design pillars (every feature must serve one)

If two conflict, the lower number wins.

1. **The eruption is the show.** Does this make Eruption Day bigger, funnier or more satisfying?
2. **Height is everything.** Can the player see how this helps them go higher?
3. **Feed it.** Does this give the player something worth growing and throwing in?
4. **Do it by hand, then hand it off.** Does this give the player a new job when an old one is handed over?

Growth ("last year looks tiny") is the result of pillar 4, not a pillar of its own.

## Scoring

**Height in meters = total size fed × height multiplier.** The multiplier starts at 1 and rises only through upgrades.

Example: 60 corn (60) + 20 chickens (100) + 2 cows (100) = 260 size. At a multiplier of 2, the eruption reaches 520 m.

## Progression

Each tier helps grow the next, so early things stay useful all run. The order is Marz's; sizes and heights are starting guesses.

| Tier | Thing | Size | Unlocks at (m) | While it's on the island |
|---|---|---|---|---|
| Crops | Corn | 1 | Start | Feeds animals |
| Small animals | Chicken | 5 | 100 | Breeds fast |
| Small animals | Goat | 15 | 500 | Breeds, eats almost anything |
| Large animals | Cow | 50 | 2,000 | Fertilizes nearby crops |
| Large animals | Elephant | 150 | 10,000 | Hauls and clears land |
| Villagers | Villager | 250 | 50,000 | Tends buildings |
| Professions | Fisher, Merchant, Astronaut | 1,000+ | 250,000 | One unique bonus each |

**Ordinary villagers are parked.** Ash villagers do the work, so ordinary villagers have no job yet. Marz wants the gameplay systems working first. The villager and profession tiers above stay as ideas.

### Unlocks and upgrades

- **Milestones decide what is possible.** Reaching a height once unlocks that thing for the rest of the run.
- **Ash decides what you get.** Each meter pays 1 Ash, which buys buildings, ash villagers and upgrades.
- **Gifts are a possible third layer.** Beating the record makes the volcano spit out three gifts, and the player keeps one.

The upgrade tree has three branches of about five upgrades each:

- **Grow:** faster crops, twins, bigger litters
- **Feed:** higher size values, higher height multiplier
- **Village:** more land, faster ash villagers, cheaper buildings

## Buildings and land

The island starts small, so every building costs the space of another.

| Building | Cost (Ash) | What it does |
|---|---|---|
| Corn farm | 40 | Grows about 40 corn a year |
| Coop | 100 | Houses and breeds chickens |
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

## Scope: sandbox, then first playable

### First: the sandbox

A test page with plain shapes, for trying ideas and switching between them. It's a tool, not the first playable. It answers the biggest question: **is a year of doing jobs by hand, then handing them off, fun?**

**In**

- Corn, chickens and cows, each with its own hand job
- Ash villagers that can be dragged onto plots
- A rough eruption: everything pours in, counts, height, flag, Ash
- Live sliders for every number, a jump to any year or situation, and saving good numbers back to the data file
- Switches between versions of a rule, so ideas can be compared in play
- A simulator that plays whole runs with different ways of spending Ash

**It works if**

- There's always a choice between two plots that need you
- An ash villager feels like relief, not like losing your toy
- After three years Marz wants a fourth

### Then: the first playable (Build 1)

It answers: **do you want to play one more year?** It comes after the sandbox and art direction.

**In**

- 5 years on one small grid, starting with 120 Ash
- Corn, chickens and cows; corn farm, coop and cow pasture
- One free ash villager after the first eruption, more for Ash
- Two milestones: chickens at 100 m, cows at 600 m (lowered to fit 5 years)
- Six upgrades, two per branch
- The full eruption: parade, spinning counts, height climb and record flag

**Out**

- Goats, elephants, ordinary villagers, professions, space and gifts
- Lava changing the map
- Final art, accounts and online leaderboards

**It works if** a new player understands the loop by year 2, hands a job over without being told to, and wants a sixth year.

### Studio standards to plan in from the first build

- [ ] Test scene with live tuning, animation viewer, situation setup and save back; balance sim (`/test-scene`)
- [ ] Its own look, decided before Build 1 (`/game-art-direction`). "Final art" is out of the prototype; an art direction is not
- [ ] Feedback button on every screen, from the first playtest build
- [ ] Player names editable in place, once names show on flags
- [ ] An introduction learned by playing, from the first build with outside players (`/game-tutorial`)

## Risks and how we'll test them

| Risk | Why it matters | First test |
|---|---|---|
| **Handing off could empty the game.** This is the biggest risk. If helpers do every job, the player is back to watching; if there are too few, it's busywork | Breaks pillar 4, and it fills most of every year | Play it in the sandbox before any art |
| **One best way to spend Ash.** With everything fed each year, spending is the main strategic choice | If ash villagers (or upgrades) always win, there's no choice left | Simulate runs that favor plots, helpers, upgrades or a mix |
| **Flat-rising helper prices.** Eruptions may grow much faster than a price that rises by the same amount | Late helpers could become almost free | Same simulator; compare with a price that multiplies |
| **Snowballing.** A huge eruption pays Ash, a milestone and maybe a gift at once | Strong runs run away; weak ones stall | Same simulator. Widely spaced milestones and rising costs are the first fixes to try |
| **Countable crowds on a phone** | The show needs thousands of visible animals | A speed test page exists ([PR #1](https://github.com/MarcialPimentel/eruption-day/pull/1)) and ran 20,000 people smoothly on a PC. Still to do: run it on a real phone |
| **Growth is too slow when everything is fed.** In PR #1's simulator, under the older rules, feeding everything reached about 16,000 m in 20 years; the villager tier unlocks at 50,000 | Later tiers would never appear | Update that simulator to the new rules, then retune sizes, prices and unlock heights |
| **Run length.** 40–60 minutes is longer than Marz's usual 30 seconds to 15 minutes | May not suit a quick phone check-in | Check that one 2–3 minute year feels complete by itself |

## Open questions

1. **Does the hand-off loop stay fun all year?** See Risks. The sandbox tests it.
2. **Is there a minimum height each year?** Marz is considering it. Start without one. If years feel aimless, add one where missing it costs new land, not the run.
3. **Does a run end?** The proposal is 20 years, then endless mode.
4. **Do gifts earn their place?** Marz is considering a pick-1-of-3 after an eruption. Add only if runs feel too alike.
5. **What are ordinary villagers for?** Parked until the systems work. Marz is considering throwing them in for score, played dark.
6. **What does space do?** Marz is considering launched objects staying in space and producing more things to feed in. One idea: launched chickens breed in orbit and rain back down as food.
7. **Is Eruption Day the final name?** Check for other games using it before anything goes public.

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
| 2026-12-23 | The player is the village chief | Marz | Took the recommendation: it explains why you give orders and gives the jokes a face |
| 2026-12-23 | Ash villagers do the tending, and they come from the eruption | Marz | His idea: "Maybe ash can be used to buy ash villagers that can tend to things?" |
| 2026-12-23 | Main loop: do a job by hand, get an ash villager to take it over, move on to another job | Marz | His idea: "the player has to manually do something until they get a ash villager to help and then the player manualy does some other task, and it keeps going from there?" It should be "a slow progression" |
| 2026-12-23 | Each kind of plot has its own touch action (swipe, tap, drag) | Marz | Took the recommendation: buildings feel different, and it works on a phone |
| 2026-12-23 | Ash villagers last the whole run | Marz | Took the recommendation: simple, and the village visibly fills up |
| 2026-12-23 | Ruled out: the chief dancing or blessing plots to make them work | Marz | Raised and dropped in the same session: "maybe it should just be the player doing things" |
| 2026-12-23 | Everything grown goes in at every eruption; nothing is kept back | Marz | "3 instead of feed it or keep it, it's just feed it", then confirmed. Ends the hoarding problem, and replaces his earlier pick the same day (full pens stop breeding, to limit hoarding) |
| 2026-12-23 | Pillars: 1 The eruption is the show, 2 Height is everything, 3 Feed it, 4 Do it by hand, then hand it off | Marz | Pillar 4 replaces "Always scaling up"; he shortened pillar 3 himself |
| 2026-12-23 | Gameplay systems come before ordinary villagers, with a deliberate sandbox page for testing ideas | Marz | "Let's work on the gameplay systems first and then go from there... make sure we have a deliberate test page that we can use to test different ideas in a sandbox" |
