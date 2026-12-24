# Eruption Day — Game Design Document

_Status: idea stage. Started 2026-12-23. Source of truth for what the game is._

_Started from Marz's [rough design doc](https://claude.ai/artifact/Ny97Kq9UH4e5U3RyTvqyAS) (2026-12-22). From here on, this file wins. "Eruption Day" is a working title; it hasn't been checked against other games' names._

**How to read this:** only the Decision Log holds decisions. Everything else, including every number, is a proposal to test.

## Pitch

A village grows things to feed its volcano. Everything pours in, the volcano blows, and the ash it leaves behind buys a bigger village and a bigger eruption. Keep going until you hit the Moon.

A short, active incremental game with a real ending, for desktop and phone browsers. The target is about 30 minutes, made of worlds of about 10 minutes each. World one, the 10-minute version, is built first.

## Player fantasy

You run a village that isn't scared of its volcano. It's proud of it, like a town with a giant pumpkin. Everything on the island is something you grew, and every eruption you get to watch all of it go up.

**The player is the village chief.** You start by doing every job with your own hands. The volcano's ash gives you helpers, and you hand the jobs over one by one.

## Core loop

**The eruption is a mini prestige.** As in Cookie Clicker, you cash in what you've grown, start growing again from nothing, and do it faster because of what you bought. There are no years, no calendar and no timer.

1. **Grow.** Do each plot's job by hand, or let an ash villager do it.
2. **Erupt.** Press the button when you choose. Everything you grew stampedes up the mountain while the counts spin up.
3. **See how high it went.** The camera follows the plume past your last flag toward the next goal.
4. **Collect Ash.** Higher eruptions pay more.
5. **Buy.** Spend Ash on buildings, ash villagers and upgrades. Then grow again.

**The whole game:** reach the next goal in the sky, then the one after that. The game ends when you hit the last one. World one is about 10 minutes, with the Moon past halfway and Neptune as its end. More worlds take the game to about 30.

### What an eruption resets

| Thing | After an eruption | Status |
|---|---|---|
| Crops and animals | All go in, including ripe ones nobody gathered; start growing again | Decided |
| Buildings | Stay | Decided for now; a full wipe is the version to compare |
| Ash villagers | Stay | Decided: they last the whole game |
| Upgrades and unlocks | Stay | Accepted in Marz's review; easy to change |

Each of these is a switch in the data file, so both versions can be played back to back in the sandbox.

### By hand, then handed off

- **A touch per job.** Each kind of plot has its own simple action: swipe across ripe corn to gather it, tap eggs to hatch them, drag feed to the cows. There's no timing test.
- **Ash villagers take jobs over.** The eruption makes the ash, and the ash makes the helpers. One on a plot repeats that plot's job for the rest of the game.
- **Then you do something new.** Each job handed over frees the player for a bigger one.

Starting points to test, not decisions:

- The first ash villager is free, right after the first eruption. Later ones cost Ash, with a price that rises by the same amount each time (Marz's guess: "probably linear").
- They're dragged onto a plot (Marz: "probably"), and stay until moved.
- They work slower than the player's own hands, so lending a hand on a helped plot is still worth something.

### Why erupt now instead of waiting?

**The island fills up.** Each plot holds only so much, so growth slows and then stops. Erupting is how you get Ash for more. The first eruption should come after about 30 seconds.

## Design pillars (every feature must serve one)

If two conflict, the lower number wins.

1. **The eruption is the show.** Does this make the eruption bigger, funnier or more satisfying?
2. **Height is everything.** Can the player see how this helps them go higher?
3. **Feed it.** Does this give the player something worth growing and throwing in?
4. **Do it by hand, then hand it off.** Does this give the player a new job when an old one is handed over?

Growth ("my last eruption looks tiny") is the result of pillar 4, not a pillar of its own.

## Goals

**Height is progress, and goals are places in the sky.** Marz's direction: "exploding so high we hit the moon, then another planet, then another universe". Success is reaching the last goal, not a final score.

The Moon is the midpoint of world one, and Neptune is its end. An eruption stops at the Moon the first time, because it hit it. Heights and rewards are starting guesses, using rounded real distances:

| Goal | Height | What it could give |
|---|---|---|
| Over the treetops | 30 m | Chickens |
| Into the clouds | 2 km | Cows |
| Edge of space | 100 km | Giants |
| **The Moon** | 384,400 km | **The midpoint.** Goats, Long arms, and things that stay in orbit |
| Mars | 225 million km | Magma core, the last big push |
| **Neptune** | 4.5 billion km | **The end of world one, at about 10 minutes** |
| Another universe | Later | The end of the 30-minute game |

### World one's second half (being tested)

- **Animals eat corn.** Hatching a chicken takes 1 corn and feeding a cow takes 8, so an all-cow island starves. Goats need none.
- **Fewer helpers than plots.** Six ash villagers for nine plots, so where they stand matters and some plots stay yours.
- **The volcano needs feeding first.** No eruption until the island is half full.
- **Giants.** Every tenth thing on a plot is a giant worth more, which rewards plots that hold a lot.
- **Long arms.** A helper also works the plots next door, slowly, so the middle of the island is the best spot.
- **Orbit.** After the Moon, some of what you blow out stays up and drops food on the beach. Catch it to feed your animals.

The first three are switches in the test scene.

### Growing to 30 minutes (after world one works)

- Reaching a world's end moves you to a new volcano. You start small again and keep one lasting power, picked from three.
- Each world changes one rule. On an ice world, crops might freeze unless you erupt often.

**Height = total size fed × height multiplier.** Example: 60 corn (60) + 20 chickens (240) + 2 cows (100) = 400 size. At a multiplier of 2, the eruption reaches 800 m.

Reaching the Moon in about 5 to 7 minutes means each eruption has to go many times higher than the last. The multiplier has to do most of that work, because the island can't hold that many cows.

## Progression

The order is Marz's; the sizes are starting guesses.

**The last column is open.** Marz isn't convinced by what each thing does while it's on the island, and wants to revisit it. Until then, things only grow and get fed in, and nothing should be built on these ideas.

| Tier | Thing | Size | While it's on the island (old ideas, open) |
|---|---|---|---|
| Crops | Corn | 1 | Feeds animals |
| Small animals | Chicken | 12 | Breeds fast |
| Small animals | Goat | 17 | Breeds, eats almost anything |
| Large animals | Cow | 50 | Fertilizes nearby crops |
| Large animals | Elephant | 150 | Hauls and clears land |
| Villagers | Villager | 250 | No job yet |
| Professions | Fisher, Merchant, Astronaut | 1,000+ | One unique bonus each |

**Ordinary villagers are parked.** Ash villagers do the work, so ordinary villagers have no job yet. Marz wants the gameplay systems working first. The villager and profession tiers stay as ideas.

### Unlocks and upgrades

- **Goals decide what is possible.** Reaching one unlocks something new.
- **Ash decides what you get.** Higher eruptions pay more, and Ash buys buildings, ash villagers and upgrades. One Ash per meter can't work all the way to the Moon, so the simulator sets the payout.
- **Gifts are a possible third layer.** Beating the record makes the volcano spit out three gifts, and the player keeps one.

The full upgrade tree could have three branches of about five upgrades each:

- **Grow:** faster crops, twins, bigger litters
- **Feed:** higher size values, higher height multiplier
- **Village:** more land, faster ash villagers, cheaper buildings

## Buildings and land

The island starts small, so every building costs the space of another.

The sandbox's live numbers are in `src/data/tuning.json`. The prices below for corn farms, coops and pastures match it; each one after the first costs more.

| Building | Cost (Ash) | What it does |
|---|---|---|
| Corn farm | 40 | Holds about 40 corn when full |
| Coop | 40 | Houses and breeds chickens |
| Goat pen | 26,000 | Houses and breeds goats |
| Cow pasture | 270 | Slow, valuable, takes extra space |

- **Neighbors matter (open, part of the same question).** A coop beside a corn farm grows faster. Goats beside a corn farm eat the corn.
- **Lava changes the map.** Each eruption adds land at the coast. Soil near the volcano is richer but may get buried.

## Tone and look

The full look is decided in art direction, before the first build.

- **Culture:** Marz's starting image is a tribal village. The proposal is an invented volcano-obsessed people, with ash face paint, lava-rock hats and eruption-chart tattoos. That avoids caricaturing real Pacific Islanders.
- **Crowds you can count:** every chicken is visible, so the island shows how big the next eruption will be.
- **Scale:** the camera pulls back as things grow, until the first farm is a dot.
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

A test page with plain shapes, for trying ideas and switching between them. It's a tool, not the first playable. It answers the biggest question: **is grow, erupt, buy, grow fun to repeat, with your own hands at first and helpers later?**

**In**

- Corn, chickens and cows, each with its own hand job
- Ash villagers that can be dragged onto plots
- A rough eruption: everything pours in, counts, height, goals, Ash
- A small shop: buildings, ash villagers and a few upgrades
- Live sliders for every number, a jump to any point in the game, and saving good numbers back to the data file
- Switches between versions of a rule, starting with what an eruption resets
- A simulator that plays whole games with different ways of spending Ash, and times them

**It works if**

- There's always something that needs you
- An ash villager feels like relief, not like losing your toy
- Every eruption makes Marz want one more

### Then: the first playable (Build 1)

It answers: **do players finish it, then ask for more?** It comes after the sandbox and art direction.

**In**

- All of world one, about 10 minutes, from the first corn to hitting Neptune
- Corn, chickens, cows and goats, each with its own hand job
- One free ash villager after the first eruption, more for Ash
- About eight upgrades
- The full eruption, and an ending worth reaching: parade, spinning counts, height climb, hitting the Moon

**Out**

- Worlds two and three, elephants, ordinary villagers, professions and gifts
- Lava changing the map
- Final art, accounts and online leaderboards

**It works if** a new player understands the loop by their second eruption, hands a job over without being told to, reaches Neptune, and wants more.

### Studio standards to plan in from the first build

- [ ] Test scene with live tuning, animation viewer, situation setup and save back; balance sim (`/test-scene`)
- [ ] Its own look, decided before Build 1 (`/game-art-direction`). "Final art" is out of the prototype; an art direction is not
- [ ] Feedback button on every screen, from the first playtest build
- [ ] Player names editable in place, once names show on flags
- [ ] An introduction learned by playing, from the first build with outside players (`/game-tutorial`)

## Risks and how we'll test them

| Risk | Why it matters | First test |
|---|---|---|
| **Handing off could empty the game.** This is the biggest risk. If helpers do every job, the player is back to watching; if there are too few, it's busywork | Breaks pillar 4, and it's most of what you do | Play it in the sandbox before any art |
| **The climb to the Moon.** From about 40 m to 384,400 km is almost ten million times higher, in about 5 minutes | Too slow and players quit; too fast and nothing they buy matters | Update [PR #1](https://github.com/MarcialPimentel/eruption-day/pull/1)'s simulator to the new rules and time whole games |
| **One best way to spend Ash.** Everything is fed each time, so spending is the main strategic choice | If one thing always wins, there's no choice left | Simulate games that favor plots, helpers, upgrades or a mix |
| **Flat-rising helper prices.** Eruptions grow much faster than a price that rises by the same amount | Late helpers could become almost free | Same simulator; compare with a price that multiplies |
| **The eruption gets old.** It's seen many times in 5 minutes | Breaks pillar 1 | Keep early ones to a few seconds; save the long show for new goals |
| **Countable crowds on a phone** | The show needs thousands of visible animals | PR #1's speed test ran 20,000 people smoothly on a PC. Still to do: run it on a real phone |

## Open questions

1. **Does the hand-off loop stay fun?** See Risks. The sandbox tests it.
2. **What do animals and other things do while they're on the island?** Marz isn't convinced by the old ideas (fertilizing, hauling, neighbor effects). First try: chickens and cows eat corn. It's a switch, to test.
3. **Does a full island give enough reason to erupt?** The sandbox tests it.
4. **Should an eruption wipe buildings too?** They stay for now. The sandbox compares both.
5. **What happens after the ending?** Play again for a faster time, or keep going past it. Not needed for the sandbox.
6. **Do gifts earn their place?** Marz is considering a pick-1-of-3 after an eruption. Add only if games feel too alike.
7. **What are ordinary villagers for?** Parked until the systems work. Marz is considering throwing them in, played dark.
8. **What does space do?** Marz is considering launched objects staying in space and producing more things to feed in. First try: they stay in orbit after the Moon and drop food.
9. **Is Eruption Day the final name?** Check for other games using it before anything goes public.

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
| 2026-12-23 | The core loop is a mini prestige: fill the volcano with what you have, see how high it went, collect Ash, buy things, grow and erupt again | Marz | "When you prestige in cookie clicker, you start back from 0 and start growing again. I'm suggesting the eruption IS the mini prestige... Simple loop" |
| 2026-12-23 | No years. An eruption is the only cycle; this replaces "each eruption ends the year" and the 20-year run | Marz | "Stop thinking in years. Think about the end goal and what the success is" |
| 2026-12-23 | Progress and the ending are goals measured by height, and the game grows by adding goals. This replaces "the highest eruption is the final score" | Marz | "exploding so high we hit the moon, then another planet, then another universe". Reference for a short incremental game that can be completed: Magic Archery |
| 2026-12-23 | Start with a game of about 5 minutes, then 10, then grow from there | Marz | "Maybe let's shorten the gameplay loop. We can always add more loops and things to do" |
| 2026-12-23 | Buildings stay after an eruption, for now. A hard wipe is the alternative to try | Marz | "Keep buildings", and "We can always revert the decision to keep or hard wipe" |
| 2026-12-23 | GDD reviewed and accepted as the plan to test, except what animals and things do on the island. That includes the Moon as the first ending, a full island as the reason to erupt, and upgrades and unlocks staying | Marz | "The only thing in the GDD that i'm not convinced about is the jobs of the animals/things on the island. We can revist that." He accepted the three named points by raising no objection, not by picking each one |
| 2026-12-23 | The target length is about 30 minutes, made of worlds of about 10 minutes. The 10-minute version is built first. This replaces "start with about 5 minutes" | Marz | "30 minutes feels right, build the 10-minute version first" |
| 2026-12-23 | Keep: the things thrown in getting blown back out, the eruption animation, and an Erupt button that glows and has weight | Marz | "I liked including the things thrown into the volcano getting blown out", "I like the animation of erupting", "i like the idea of the button glowing/having weight on the screen" |
| 2026-12-23 | Playtest finding: in the late game only cows matter, so upgrades and buildings lose their point. Animals eating corn is the first fix to try | Marz (finding); fix proposed by Claude, not yet played | "For endgame there's not really a point to having anythign BUT cows". The simulator agrees: nine cow pastures was the best island at every stage |
| 2026-12-23 | To try, each with a switch: at most 6 ash villagers for 9 plots, and the volcano needs feeding first | Proposed by Claude; Marz said to build, and hasn't played them | He's still thinking about "the villagers and moving them to help finish things vs having enough at the end to tend to the plots" and "needing to do manual things first hten using the ash villager" |
| 2026-12-23 | The game goes live at https://eruption.marz.gg, on the shared server with the other games ([how](deploy.md)) | Marz | "get ready to make eruption day go live at eruption.marz.gg" (passed on by the Studio Head) |
| 2026-12-23 | The game keeps its length and every number. The Erupt button now says when the next goal is in reach, such as "Ready to hit the Moon!" | Studio Head (proxy), on Claude's recommendation; Marz can undo it. Precedent: Marz likes "the button glowing/having weight on the screen" | Marz's playtest of the 10-minute version took 48:07 and 20 eruptions, against 9:53 and 15 for the simulator's player: "it is not a 10 minute long game so far, it's taking longer unless im doing soething wrong. not saying this is a bad thing just an obersrvation". In their screenshot, Erupt could already reach the Moon |
