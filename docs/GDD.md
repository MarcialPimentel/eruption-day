# Eruption Day — Game Design Document

_Status: in design. Started 2026-12-23. Redesigned on paper for Steam the same day. Source of truth for what the game is._

_"Eruption Day" is a working title. A light search found no game using it, but it hasn't had a proper name check._

**How to read this**

- **Only the Decision Log holds decisions.** Marz has accepted the direction of this redesign. The details and every number are still starting points to test.
- Decided so far: the ending, a Steam game at about $7, one growing volcano with six scales, and the twelve answers below.
- Where the redesign changed an earlier decision, Marz's answer is under [Conflicts, settled by Marz](#conflicts-settled-by-marz).
- This is an outline. Each system ends with what is left to fill in.
- The research behind it: [docs/research/incremental-games.md](research/incremental-games.md).
- The plan this replaces (a 30-minute browser game) is in this file's history, at commit `1ddfbde`. The game as built today is described in [test-bed.md](test-bed.md) and on the systems page.

## Being playtested now: the Big One

It's at `/big`; the front page is the latest version, now the one chain. The people version it grew out of is at `/people`, the ash loop at `/ash`, and the rest of this document describes the village version, at `/before`. If the playtest goes well, the sections below are rewritten around it. If not, an earlier version comes back ([how](deploy.md#go-back-to-the-version-before)).

Put your people to work while the pile grows, then choose: erupt soon for Ash to build with, or hold for a bigger eruption that breaks something new. In the end, throw in everything: the Big One takes the whole island, is the only source of Magma, and you start again on a bigger mountain with new things to launch. [One page](direction.md) has the resources, what was cut and why.

**What this playtest has to answer: does Marz want to press the Big One a second time?**

- Not pressed once it lights up: it feels like a loss, so what stays has to be clearer, or worth more.
- Pressed once, then bored: run two needs to differ more. More new things to launch comes before more Magma.
- Pressed over and over: the wait for the old flag is too short.

**Still open from the people version**, and what would change it:

- Moving people is a chore, or set once and forgotten: the wait is still empty, and jobs need a reason to change.
- Marz never holds an eruption for the next thing in the sky: the choice before each eruption isn't real.
- The Magma pick doesn't change how Marz plays: its gifts need to be bigger, or go.

**What Marz said after finishing the people version** (on a phone, 2026-12-25: 23:54, 19 eruptions; quoted as input, not logged as decisions):

- "Better than the fling build."
- "Less active than the original build but not necessarily in a bad way"
- "Not sure I see the progression past farm animals though."
- "Magma progression also less deep than the original 45min-1hr version."
- "I think we should think about leaving magma behind "the big ones" that eat up all the production and makes the players start from 0. Im trying to be mindful of the eventual goal of a $7 game too"

## Grow the volcano: what Marz said after finishing it

Build 06a3524, on a PC, 2026-12-26: 124:46 at the page (about 3 hours on the clock), 32 eruptions, 4 Big Ones, Jupiter broken. Quoted as input for the next design session. What was decided from it is in the Decision Log, 2026-12-27.

**What they liked**

- "I do think this was the best with a mix of things for players to do, a magma tree, ash doing something, new currencies and resources which is cool."
- "I like the progression for the most part, i liked our approach with the materials. I like the idea of having to make the volcano bigger as a dump to progress, and i did kind of like the digging. The digging did kind of matter because after the big ones there was a need to build up. so maybe we extend how much a volcano can grow per level of material."

**What they didn't**

- "I also dont like the "chickens are the main thing we are putting into the volcano for heat". I dont know how else we show things going into the volcano though. Maybe the idea could be we're throwing things into the volcano to make the heat? because right now thematically it's prtty weak. but if it was players putting things into the volcano to grow the heatand we see the stuff going in that's a littler better. So like cards of things going in."
- "I do miss the other verison that had us go all the way to putting galaxies and things into the volcano."
- "im not sure how much the deciiosn between building wide and taller actually makes, and the fafct i only get to pick 10 times also makes me unsure. people are oging to ask what happens if they build in way or the other."
- "i dont know where im supposed to see my basalt, i see sand and rock"
- "what does erupting do in this current version" (asked at the basalt cone, about 45 minutes in)

**To think about** (Marz: "all these are things to think about for game design")

- "An earlier version also has a simple system of "animals need hay to be grown" which is an interaction tat made sense, just didnt fit at the moment."
- More courses for each material.
- Things thrown in to make Heat, and seen going in.
- Going on past Jupiter, as the one chain did.

**The next day, on where Heat comes from** (note 10, 2026-12-27; nothing is decided from it yet: [three ways to answer it](fuel-rework.md))

> for eruption day: im interested in the design and how we can rework the heat thematically. I hate that it's chickens that make heat. We can be more creative. Maybe it's someting like seeing the chickensna things going into the volcano to create the heat. Like walking up the mountian for example. This kinda breaks down when it's whole villages but we cant just be putting chickens in so maybe we suspend disbeleif a little bit. The idea should be the wacky "we are putting a mountain into the volcano to make it blow up more" which is better than "we are making galxies to make villages to make coops to burn more chickens.

**What the run log showed**

- The crater and the walls were both full in 29 of 32 eruptions, with far more to spare, so wide or tall changed nothing.
- Heat was never short: 17.4B held when the walls took 61.4K. The forge, living things and the eruption never competed for it.
- 33 minutes away took Heat from 549K to 145B. Two breaks and the first Big One came within 5 minutes of coming back.
- Of the three calls built as Claude's picks on 2026-12-26: the theme (chickens and farms) and the ending (two hours, Jupiter) both lean towards being reversed. The eruption taking only what fits wasn't mentioned.

## Why redesign

**What Marz said after playing** (playtest notes, 2026-12-23; quoted as input, not logged as decisions):

- "Game needs a lot of work."
- "I think villagers should take longer to get online, I think the ash is a good emchanic. I like the manual aspects because its wrewarding once players dont have to do it."
- "I tink pastures lose meaning if goats and other things dont need them so probably scratch that mechanic (for now)." This meant the rule that animals eat corn, and Marz has confirmed dropping it.
- "Gameplay and longevity wise maybe we consider how we hit new things in space to make new mobs/uprades get unlocked?"
- "There's also the plot of lands and if we should give more? make them exponential in cost and then raise al lthe numbers for milestones more?"
- Earlier: "For endgame there's not really a point to having anythign BUT cows."

**What we found**

| Problem | Evidence |
|---|---|
| The numbers grow but the hands' job never changes | Same swipe, tap and drag from the first corn to Neptune. The studio's loop guide calls this the Simulator loop's "boredom wall" |
| An eruption is a sale, not a reset | Buildings, helpers and upgrades all stay, so there is no moment of starting over stronger |
| One best island | Without the corn rule, nine cow pastures wins at every stage ([balance report](balance/report.md)) |
| Helpers arrive too fast and too cheaply | All five paid villagers cost 1,850 Ash together; one eruption to the edge of space pays about 2,800 |
| Long stretches with nothing new | From the edge of space to the Moon is about 3,800 times higher, with no unlock between |
| Too small for Steam | Six goals, about ten upgrades, 30 to 90 minutes. Comparable paid games run 3 to 10 hours ([research](research/incremental-games.md)) |

## Pitch

- **One sentence:** You are the chief of a village that is proud of its volcano, who feeds it everything you can grow, build or knock out of the sky, in a world where each eruption makes the mountain bigger, until it is big enough to swallow planets.
- **The whole game in one line:** from a handful of corn to an eruption that crosses the universe, comes back round and blows up the volcano itself.
- **Feels like:**
  - _Nodebuster_ and _Keep on Mining!_: short hands-on rounds and one big tree that is a pleasure to fill.
  - _Katamari Damacy_: the zoom-out. What was the whole screen becomes a dot, and every object is a joke.
  - _Universal Paperclips_: each stage plays differently, and it ends at the size of the universe.
  - _Cookie Clicker_: small side systems that open one at a time.
- **The twist that makes it ours:** you don't sell what you grow, you watch it get blown into the sky. The height shows on a ruler that runs from a passing seagull to the far side of the universe, and what you hit up there falls back as your next thing to grow.

## Player fantasy

You run a village that isn't scared of its volcano. It's proud of it, like a town with a giant pumpkin. The pride gets out of hand: first the cows go in, then the barn, then the mountain next door, then the Moon.

**You are the chief.** You start by doing every job with your own hands. You end by deciding which galaxy goes in first.

## Design pillars

Decided by Marz (Decision Log, 2026-12-23). Unchanged. If two conflict, the lower number wins. The test questions are proposals.

1. **The eruption is the show.** _Test: does this make the eruption bigger, funnier or more satisfying to watch?_
2. **Height is everything.** _Test: can the player see how this helps them go higher?_
3. **Feed it.** _Test: does this give the player something worth growing and throwing in?_
4. **Do it by hand, then hand it off.** _Test: when an old job is handed over, does the player get a new one?_

## Platform and session

Platform, tech and price are decided; the times are targets to test.

- **Platform:** Steam on Windows first, playable on Steam Deck. The browser version stays as the demo and the playtest link.
- **Tech:** keep TypeScript, Vite and three.js, wrapped as a desktop app for Steam.
- **Whole game:** about 6 to 8 hours to the ending, about 12 to see everything.
- **One sitting:** any length. An eruption cycle is 1 to 3 minutes, a rebirth cycle 15 to 30 minutes, and the game saves itself after every eruption.
- **Players:** one. No progress while the game is closed, except in the one-chain version, which grows while closed (Decision Log, 2026-12-25).

## Loops

Loop names come from the studio's gameplay-loops guide (`GameDev\_references\gameplay-loops.md` on Marz's PC, outside this repo).

| Loop | Type | How long | What the player does | What it earns |
|---|---|---|---|---|
| **Tend** | Simulator (the grind) | 5 to 15 seconds | Does a plot's job by hand: gather, hatch, feed, and later bigger jobs | Things on the island |
| **Erupt** | Simulator (the sell and upgrade) | 1 to 3 minutes | Presses Erupt when they choose, watches it climb, sees what it hit and what fell back | Height, then **Ash** |
| **Grow the village** | Tycoon | 15 to 30 minutes | Buys land and buildings, places and trains villagers, hands jobs over | A bigger, more automatic island |
| **The Big One** | Simulator (the rebirth) | Every 15 to 30 minutes, about 20 times in a game | Throws in the whole village for one giant eruption and starts again on a bigger mountain | **Magma**, spent on a tree that is never lost |
| **Scale up** | The long game | Every 45 to 90 minutes, five times | Breaks the last thing in the sky at this scale. The camera pulls back and the game changes | A new kind of thing to throw and a new job for the hands |
| **Collect** (optional) | A light Collect loop, with no paid or random draws | Always | Throws each thing in once, finds rare pieces in the fallout | Almanac entries and small lasting bonuses |

- **Hand-offs:**
  - Things grown become **height**. Height becomes **Ash**. Ash buys land, buildings and training.
  - The best height since the last Big One becomes **Magma**. Magma buys the permanent tree.
  - Breaking something in the sky brings **villagers** and **new things to grow**. Neither can be bought.
- **Sinks:** Ash is spent, and what is left is thrown in at the Big One. Magma is spent in the tree and never refunded. Everything grown is thrown in at every eruption.
- **The bottleneck, by design:** land early (what do I grow?), then hands (which job is mine?), then villagers (who goes where?), then Magma (which branch first?).
- **Known traps and how we avoid them:**
  - _Simulator: numbers go up but the verbs don't change._ Each scale gives the hands a different job, and the sim checks that a new thing appears at least every 8 minutes.
  - _Tycoon: dead time waiting for money._ No progress while idle, and the sim must show the player has something to do at least 85% of the time.
  - _Collect: rare things with no use._ Every find does one small, plain thing, and none is needed to finish.

## The journey

**One volcano, six scales.** The mountain grows from its own fallout, which is how real volcanoes grow. Each Big One makes it bigger, so in time it can swallow things that used to be scenery. The camera pulls back at each scale until the last one is a dot.

Heights use rounded real distances. Every name, number and time below is a starting guess.

| # | Scale | The sky you climb | What goes in | The player's own job | New system | Time |
|---|---|---|---|---|---|---|
| 1 | **The Village** | A seagull (30 m) to the edge of space (100 km) | Crops and animals: corn, chickens, goats, cows | Farmhand: gather, hatch and feed by hand | Roles; the first ash villagers; the first Big One | 45 min |
| 2 | **The Island** | Space station (400 km) to the Moon (384,400 km) | Objects and buildings: haystacks, carts, a piano, the tour bus, barns, the windmill, the lighthouse, the chief's own statue | Foreman: place and train villagers, comb the beach for what fell back | Villager jobs; fallout; the Almanac | 60 min |
| 3 | **The World** | Past the Moon to Venus, Mars and the Sun's distance (150 million km) | Scenery: forests, glaciers, mountains, cities (emptied first), the neighbour islands, **other volcanoes** | Chief of chiefs: each old island is now one plot run by a foreman; you pick who grows what | Rival volcanoes | 75 min |
| 4 | **The Solar System** | Asteroid belt, Jupiter, Saturn, Neptune (4.5 billion km), Pluto, out to the nearest star (4.2 light years) | Moons, comets, Saturn's rings, planets you have knocked loose. Pluto first ("it had it coming") | Orbit keeper: arrange what stays in orbit around the mountain | The orbit ring; space animals | 90 min |
| 5 | **The Galaxy** | Nearby stars, a nebula, the middle of the Milky Way, the next galaxy (2.5 million light years) | Stars, nebulas, a black hole (it eats some of your eruption, and pays for it) | Star shepherd: drag stars into line and decide the order | The black hole (a place to burn spare Ash) | 90 min |
| 6 | **The Universe** | Galaxy clusters, the edge of what can be seen, then all the way round | Galaxies | Everything at once: one last turn at every job from every scale | The ending | 45 min |

**The ending (decided by Marz; the staging is a proposal).** The last mark on the ruler is your own volcano, seen from behind. The final eruption climbs past every target you ever hit, crosses the universe, comes back round and lands on the mountain. The volcano blows itself up. The village, floating in the debris, is very proud.

**After the ending (proposal).** A new universe with one rule changed (for example: nothing stays in orbit, or the mountain starts huge and the village tiny), the unfinished Almanac, and a fastest-time record.

### How the job changes

This is pillar 4, and the fix for the boredom wall. Each new job is simple, has no timer, and is handed to villagers in the next scale.

| Scale | By hand | Handed over | What makes the new job feel different |
|---|---|---|---|
| 1 | Gather, hatch, feed | Nothing yet, then one plot at a time | Touching each plot |
| 2 | Placing villagers; picking up fallout | Scale 1's plot jobs | Moving people, not crops |
| 3 | Assigning whole islands; answering rivals | Placing villagers (foremen do it) | Choosing between a few big things |
| 4 | Arranging the orbit ring | Running islands | A ring that turns, not a grid |
| 5 | Lining up stars | The ring | Order matters: what goes in first |
| 6 | A turn at each | Everything | A victory lap |

## Systems

Each one: what it is for, how it works, what feeds it and what it feeds, when it opens, and what is left to fill in. The direction is accepted; the details are starting points.

### 1. Growing

- **Purpose:** gives the player something to throw in (pillar 3) and the hands something to do (pillar 4).
- **How it works:** a plot grows one kind of thing. It ripens, needs a touch, and holds only so much. This is today's system, kept. At each scale the "plot" becomes a bigger thing: a field, then a district, an island, an orbit slot, a star lane.
- **Fed by:** land, the player's hands, villagers. **Feeds:** the eruption.
- **Opens:** at the start.
- **To fill in:** the list of things per scale (aim for 8 to 12 each, about 60 in all), each one's size and ripening time, and its touch.

### 2. Roles (replaces "animals eat corn")

- **Purpose:** ends "only cows". Makes what to grow a real choice at every eruption.
- **How it works:** every thing still adds its size to the height, as decided. Each family also does one extra thing on its own, whatever else is on the island:

| Family | Extra | Village example | Later example |
|---|---|---|---|
| **Heavy** | Most size for its space: pushes the record | Cows | Barns, mountains, planets |
| **Many** | Pays extra Ash: more bits make more ash | Chickens | Crowds of chairs, forests, star clusters |
| **Light** | Stays up: hangs in orbit and keeps giving for a few eruptions | Goats | Balloons, satellites, comets |
| **Quick** | Ripens fastest and is cheap: fills the island and trains villagers fastest | Corn | Haystacks, asteroids |

- So an island is a choice between going for the record, saving up, and building for later.
- There are no pairs, no bonus for putting two things side by side and nothing to look up. That was to keep clear of "recipes or ingredient combos", which Marz no longer rules out (Decision Log, 2026-12-26).
- **Fed by:** what the player chose to grow. **Feeds:** height, Ash, orbit.
- **Opens:** with chickens, in the first five minutes.
- **To fill in:** how big each extra is. The sim must show no single family winning at any stage (a target band for `docs/balance/targets.json`).

### 3. Land and buildings

- **Purpose:** the Tycoon side. The village visibly grows, and space is the early squeeze.
- **How it works:**
  - Each Big One starts with 4 plots. More are bought with Ash at steeply rising prices, up to about 16. This follows Marz's note on more plots at exponential cost.
  - **Special land** does one plain thing. Crater rim: grows bigger things. Beach: catches more fallout. Fresh lava: ripens faster for a while. Pieces of broken sky land as plots too: a moon-rock field grows things larger.
  - **Buildings** come in two kinds. Plot buildings grow things. Village buildings (school, workshop, lookout) help villagers and open side systems.
  - From scale 2, buildings are things to grow and throw in: a carpenter's yard "grows" barns.
- **Fed by:** Ash, broken targets. **Feeds:** growing, villagers.
- **Opens:** start; special land in scale 1's second half; throwable buildings in scale 2.
- **To fill in:** the price curve, the list of special land, the village buildings, and whether the island's shape is fixed or the player's to lay out.

### 4. Villagers and automation

- **Purpose:** the hand-off (pillar 4), slowed down. Marz: "villagers should take longer to get online".
- **How it works:**
  - **Earned, not bought.** A villager arrives when you break something in the sky, about one per scale-1 target. There are always fewer than plots, as now.
  - **They learn.** A new villager is slow at a job and gets faster by doing it. Moving them to a different kind of plot starts that job from scratch. Ash can pay for schooling.
  - **They last.** Villagers and what they've learned survive the Big One. This keeps "ash villagers last the whole run". They have names and a best job.
  - **They rise.** In scale 3 a trained villager becomes a foreman who runs a whole island. Later ones become keepers of the ring and the star lanes.
  - **Late conveniences** come from the Magma tree: buy the next plot for me, erupt when the goal is in reach. Never one that plays a scale's new job for you during that scale.
- **Fed by:** targets, time on the job, Ash. **Feeds:** growing, and the player's free hands.
- **Opens:** first villager after the first target, as now.
- **To fill in:** learning speed, how many by each scale (guess: 6, 12, 20, then foremen), names, and whether villagers have a small trait each.

### 5. The eruption

- **Purpose:** the show (pillar 1) and the payout.
- **How it works:**
  - Press Erupt whenever you like. Everything grown stampedes in. This is kept, with the button that glows and has weight.
  - **Height** = total size × the mountain's multiplier, as now.
  - The plume climbs the ruler. If something is in the way, it **hits** it (see The sky).
  - **Fallout:** some of what went in is blown back out and lands on the island, as Marz liked. It can be picked up for seeds, Ash and finds.
  - **Short most times, long when it counts.** A normal eruption takes 3 to 5 seconds. The full show plays for a new record, a hit, a break and the Big One.
- **Fed by:** growing, roles, the Magma tree. **Feeds:** Ash, the sky, fallout, the record.
- **Opens:** at about 30 seconds.
- **To fill in:** the show at each scale (what a planet going in looks like) and the camera. Sound: [sound.md](sound.md). Feel work comes before more content.

### 6. The sky (goals and unlocks)

- **Purpose:** height made visible (pillar 2), and something new every few minutes. Marz: "how we hit new things in space to make new mobs/uprades get unlocked".
- **How it works:**
  - The sky is one tall ruler with about **45 targets**, not six. As a rule of thumb the next one is 5 to 10 times higher than the last.
  - A target stops the plume the first time, as the Moon does today. Each hit **leaves a mark** you can see from the ground. Big targets take several hits to **break**.
  - Breaking one always gives something: a villager, a new thing to grow, a piece of land, a side system, or a branch of the tree.
  - Each scale ends on a **big target** (the edge of space, the Moon, the Sun's distance, the nearest star, the next galaxy, your own volcano). Breaking it opens the next scale.
- **Fed by:** height. **Feeds:** villagers, things, land, side systems, the Almanac.
- **Opens:** at the start.
- **To fill in:** the full list of 45 with a joke each, hits to break, and what each one gives. Example for scale 1: a seagull, a kite, the clouds, a mountain top, a passenger jet (unharmed, annoyed), a weather balloon, the edge of space.

### 7. Currencies

| Currency | Earned from | Spent on | Lost when |
|---|---|---|---|
| **Ash** | Every eruption, by height; extra from "Many" things | Land, buildings, schooling | Thrown in at the Big One |
| **Magma** | The Big One, by the best height since the last one | The Magma tree | Never |
| **Villagers** (not money, but they act like it) | Breaking targets | Placed on jobs | Never |

- Two kinds of money only, to stay readable.
- **To fill in:** both payout curves. The sim sets them.

### 8. The Big One (rebirth)

- **Purpose:** the reset the game lacks today. It turns "sell" into "start again, stronger".
- **How it works:**
  - Once you have broken a target since the last one, a second button appears: **The Big One**.
  - Everything goes in: crops, buildings, land and spare Ash. It's the biggest show so far.
  - You get Magma. **The mountain grows a size**, with a higher multiplier and a visibly bigger cone. Villagers walk back up the new slopes and start again with 4 plots.
  - Expect 2 to 4 per scale, about 20 in the game. The first comes at about 15 minutes.
  - Moving to the next scale needs one Big One at the big target.
- This is also the answer to the old open question "should an eruption wipe buildings too?". A normal eruption doesn't. The Big One does.
- **Fed by:** the height record. **Feeds:** Magma, the mountain's size.
- **Opens:** after the third or fourth target in scale 1.
- **To fill in:** the Magma formula, how much faster each restart is (aim: back to the old record in a third of the time).

### 9. Upgrade trees

- **Purpose:** the thing players of this genre name first. Somewhere to plan, and a picture of how far you've come.
- **How it works:** two layers.
  - **The Ash shop:** a short list per stretch that resets with the Big One. Cheap and quick: more room on a plot, a faster ripening, a better beach.
  - **The Magma tree:** permanent, and drawn as a cutaway of the mountain: a chamber at the bottom with pipes branching upward. About 100 nodes by the end, opening branch by branch as targets break. You can see all of it and afford little of it.

| Branch | What it is for | Examples (not a list to build from) |
|---|---|---|
| **Crater** | The eruption: height, hits, the show | Hotter magma; a second blast; hits count double on marked targets |
| **Slopes** | Growing: speed, room, new things | Start each restart with a planted field; bigger animals |
| **Village** | Villagers: learning, numbers, foremen | Faster learners; a villager keeps a second job |
| **Sky** | Fallout, orbit, finds | More comes back; things stay in orbit longer |
| **Chief** | The player's own hands and comfort | A wider swipe; hold to gather; buy the next plot for me |

- No dead ends. A node can be weak, but none can leave a player stuck. That is Gnorp Apologue's most common complaint.
- **Fed by:** Ash, Magma, broken targets. **Feeds:** everything.
- **Opens:** shop at the start; tree at the first Big One.
- **To fill in:** every node. Rough spread: 15 open in scale 1, then about 20 more per scale.

### 10. Side systems

- **Purpose:** variety that opens over time, as Cookie Clicker's minigames do. Each is small, optional for finishing, and belongs to one scale.

| Scale | System | What it is | Feeds |
|---|---|---|---|
| 2 | **The beach** | Fallout lands and stays until the next eruption. Walk the chief along and pick it up. No timer | Seeds, Ash, finds |
| 2 | **The school** | Where villagers learn a job faster, for Ash | Villagers |
| 3 | **Rival volcanoes** | Other mountains on the horizon, each with a flag at its best height. Beat a rival's flag and you may throw the rival in. Its chief joins you | A big one-off size, a villager, a Crater node |
| 4 | **The orbit ring** | "Light" things that stayed up circle the mountain in a ring with limited places. Each drops something every eruption. You choose what stays | Seeds and food from the sky, Ash |
| 4 | **Space animals** | Things that come back changed: moon cows, comet goats. New things to grow with bigger roles | Growing |
| 5 | **The black hole** | Feed it spare Ash for a little Magma. It also eats part of each eruption while you keep it | Magma |

- **To fill in:** the rules of each, kept to one screen. Build each as a switch in the test scene first, and cut any that isn't fun alone.

### 11. The Almanac (collections)

- **Purpose:** a reason to throw in everything at least once, and something to finish after the ending. Cheap to make.
- **How it works:**
  - **First time in:** the first time any thing is thrown in, it gets a page with a joke, and that eruption pays a bonus.
  - **Finds:** rare objects in the fallout (a boot from the space station, a slightly melted flag). Each does one small, plain thing.
  - **Marks:** a page for everything you've hit, with how it looked before and after.
  - **The villagers:** who they are and what they're best at.
- **Fed by:** growing, fallout, the sky. **Feeds:** small lasting bonuses, Steam achievements.
- **Opens:** scale 2.
- **To fill in:** about 60 things, 45 marks and 30 finds, and the jokes. The writing is most of the work.

### 12. What every Steam game needs (not design, but it is work)

Saves that can't be lost, settings (window, sound, text size), controller and Steam Deck play, achievements, cloud saves, a title screen, the tutorial, the feedback button, and the test scene and balance loop kept in step with all of the above. The studio standards cover most of these.

## Length and pacing

| Stretch | Target | How we'd know |
|---|---|---|
| First eruption | 30 seconds | Sim, then a new player |
| First villager | 2 to 3 minutes | Sim |
| First Big One | 15 minutes | Sim |
| Something new (a target, a thing, a node worth wanting) | At least every 8 minutes, all game | Sim prints the longest gap |
| Time with something to do | 85% or more | Sim |
| Scale 1 | 45 minutes | Playtest |
| The ending | 6 to 8 hours | Playtest of the whole thing, late |
| Everything | About 12 hours | Estimate |

These become bands in `docs/balance/targets.json` when the sim is extended. The sim's pretend player was about five times quicker than Marz on the current game, so every time above needs a real person to check it.

## What makes it worth $7

| Reason | Where it comes from |
|---|---|
| A journey nobody else has: corn to galaxies in one unbroken zoom-out | The six scales |
| An ending people will clip and share | Marz's ending |
| A tree worth planning | The Magma tree |
| The job keeps changing | One new hands-on job per scale |
| Enough game: 6 to 8 hours, then more | Six scales, the Almanac, the new universe |
| It looks and sounds like nothing else | Art direction and audio, at a later stage |

**Honest view:** most games in this genre cost $3 to $7 and their median is $3.99, so $7 is the top of the usual range. The closest match, Gnorp Apologue, costs $6.99 and lasts about 10 hours. If the first test shows we can make three good scales and not six, the length and price need another look. The final price and the date are Marz's call, by the studio's rules.

## The demo

- **What's in it:** all of scale 1, the first Big One, the first rows of the Magma tree, and the first ten minutes of scale 2, ending as the camera pulls back and the island becomes one of many.
- **Length:** 45 to 60 minutes.
- **The save carries over** to the full game.
- **Where:** on Steam, and in the browser at the address the game already has.

## Build order

"AAA" here means the quality bar: feel, polish, a look of its own. The budget is one designer and AI help, so the plan reuses one set of systems six times and puts the effort into what changes between scales.

| Step | What | It answers | Stop or change course if |
|---|---|---|---|
| 0 | **On paper and in the sim.** Add roles, 12 targets, earned villagers, the Big One and a 15-node tree to the rules and the simulator. No art. _Built with 14 targets, seven per scale: five couldn't fill an hour on the Island ([results](balance/new-game.md))_ | Can the numbers hold a new thing every 8 minutes, with no best island? | The sim can't find numbers where two or more islands are close |
| 1 | **The core proof, in the sandbox, in plain shapes.** Scale 1 as above, plus the first ten minutes of scale 2 with one new job (the beach) and five objects. About an hour of game | Does Marz want a third Big One? Is the second scale more fun than the first? | The Big One feels like losing your toys, or the new job feels like a chore |
| 2 | **Art direction and the feel of the eruption** (`/game-art-direction`), on scale 1 only | Does it look and feel like a game worth paying for? | |
| 3 | **Scale 2 whole, the Almanac, saves, the Steam wrapper.** This is the demo | Do strangers finish the demo and wishlist? | Fewer than about 1 in 5 demo players wishlist |
| 4 | **Scales 3 and 4**, rivals and the orbit ring | Does it hold up for four hours? | |
| 5 | **Scales 5 and 6 and the ending** | Is the ending worth the trip? | |
| 6 | **After the ending, achievements, cloud saves, polish**, then the release candidate checks in studio standard 8 | | |

Steps 0 and 1 are small and decide everything. Nothing after them should start before Marz has played step 1.

**What a tiny studio can and can't do here**

- **Can:** systems, numbers, a simulator that tunes itself, simple stylised models, short jokes, a strong single effect (the eruption) done very well.
- **Hard:** six scales of art that hold together, sound for all of it, and a full day of playtesting for every pass. Expect each later scale to be thinner than the first two unless time is spent on it.
- **Won't try:** hand-animated characters for every thing, voice acting, a story with scenes, a phone version at Steam quality.

## Risks and how we'll test them

| Risk | Why it matters | Test |
|---|---|---|
| **Scope.** Six scales is six small games | The biggest risk. An unfinished long game is worse than a finished short one | Step 1 measures how long one scale takes to make. Decide the count of scales after it, not before |
| **$7 in a $4 genre** | Reviews that say "too short for the price" | Compare our hours and breadth against Gnorp Apologue honestly before setting a price. A demo first |
| **A new job each scale could be six weak minigames** | Breaks pillar 4 the other way: chores | Each job is a switch in the test scene, played alone first. Cut any Marz doesn't want to do twenty times |
| **The Big One feels like a loss** | Players stop pressing it | Step 1. The restart must reach the old record in about a third of the time, and villagers stay |
| **Roles still have one best answer** | "Only cows" again | Sim: best island against single-family islands at every stage, as the balance report does today |
| **Roles read as recipes** | Was listed as ruled out; Marz removed that on 2026-12-26 | A new player should say what chickens are for after two eruptions, with no text |
| **The eruption gets old** | Seen several hundred times. Breaks pillar 1 | Short by default; the long show only for records, hits and Big Ones. Ask in playtests |
| **Huge numbers stop meaning anything** | Pillar 2: height must be seen | The ruler, marks on targets, and the zoom-out carry it. No number shown without a place name |
| **Throwing in cities and planets isn't funny** | Tone | Everyone leaves first, loudly and proudly. Decide the tone before scale 3 is drawn |
| **The zoom-out in three.js** | Very large and very small things in one scene flicker | A technical test in step 1: fake the scale by swapping scenes at each pull-back |
| **A browser game on Steam** | Download size, Steam Deck, achievements, saves | A wrapped build of the current game on a Steam Deck, before step 3 |
| **A long save in a game still changing** | Eight hours lost to an update | Versioned saves and a test that loads every old save. Done; the desktop file comes with step 3 |
| **The name** | Two games called "Eruption" exist on Steam, and one called "Extinction Day" | A proper check before any store page |

## Conflicts, settled by Marz

Each is a place where this redesign goes against something already decided or ruled out. Marz answered all twelve on 2026-12-23 (Decision Log). On 2026-12-26 they removed the rulings behind rows 5 and 6.

| # | Earlier decision | What the redesign does | Marz's answer, and why |
|---|---|---|---|
| 1 | "The target length is about 30 minutes" (2026-12-23) | 6 to 8 hours | **Yes.** A 30-minute game can't hold a $7 price. Today's game becomes scale 1 and the demo, so nothing built is wasted |
| 2 | "Desktop and phone browser, TypeScript + Vite + three.js" (2026-12-23) | Steam first; the browser version is the demo | **Yes: keep the tech, change the target.** The studio default for Steam-first games is Godot, but a rewrite would throw away a working game, sim and test scene |
| 3 | Phones (same row) | Phones get the demo, best effort | **Yes.** Six scales of art tuned for a phone is more than we can make well |
| 4 | "Each thing has a flat value based on its size, and the total sets the height" (2026-12-22) | Kept, plus one extra per family (roles) | **Yes.** Size still sets height. Without something more, the biggest thing always wins |
| 5 | Ruled out: "recipes or ingredient combos" | Roles; "first time in" bonuses | **Yes to both.** Neither needs a pairing: each thing does its one job alone. The old neighbour ideas (a coop beside a farm) are dropped because they are combos |
| 6 | Ruled out: "a pressure or timing mechanic" | The beach, rival volcanoes | **Yes, with a rule:** no timers, and nothing is lost by being slow. Fallout waits for you. Rivals don't move while you're away |
| 7 | Ruled out: "flinging, flicking or rolling as the main gameplay" | Dragging stars into line in scale 5 | **Yes.** It is placing, not flinging, and it is one job in one scale |
| 8 | Ruled out: "cards" | Gifts: keep one of three after a Big One | **No for now.** It is close to a card draft, and the game works without it |
| 9 | "Buildings stay after an eruption, for now" (2026-12-23) | They stay after a normal eruption and go in at the Big One | **Yes.** It is the "hard wipe to try" from that same row, moved to its own button |
| 10 | "Ash villagers do the tending, and they come from the eruption"; bought with Ash | They come from breaking targets, not from the shop; Ash can still pay to train them | **Yes.** Still born of the eruption, and it is the simplest way to make them "take longer to get online" |
| 11 | The game is at eruption.marz.gg, free | The free browser version becomes the demo of a paid game | **Yes** |
| 12 | Studio design point 10: "players need each other" | One player | **Yes, single-player.** Rival volcanoes could later show friends' flags, as the old plan had |

Trial rules that were never Marz's decisions and are dropped or changed here: animals eat corn (dropped; Marz confirmed); at most six helpers for nine plots (replaced by earned villagers); giants, long arms and food from orbit (folded into roles, special land and the orbit ring). "The volcano needs feeding first" stays as a switch to test.

## Open questions

| Question | Who answers it | Needed by |
|---|---|---|
| Six scales, or fewer done better? | Marz, after step 1 shows how long one takes | Step 2 |
| Is the Big One fun, or does it feel like losing? | Marz, by playing | Step 1 |
| Do villagers go in the volcano? (Parked earlier; dark and deadpan, or proud volunteers with parachutes) | Marz | Scale 3 |
| What happens to people when a city or a planet goes in? Proposed: everyone leaves first and cheers | Marz | Scale 3 |
| The exact staging of the ending: how the eruption "comes back round" | Marz, with art direction | Step 5 |
| Is Eruption Day the final name? | Marz, after a name check | Before a store page |
| Price, and when the store page goes up | Marz, by the studio's Steam rules | Step 3 |
| Does the mountain's new size show enough on a small screen? | Art direction | Step 2 |
| Does the systems page get rewritten for this design? Only when Marz asks | Marz | After step 1 |

## Greenlight check

Not greenlit. For Marz to tick after reading.

- [ ] The micro and macro loops are different, and a named hand-off connects them. _Proposed: Tend and Erupt hand Ash to Grow the village; the record hands Magma to the Big One's tree._
- [ ] Every mechanic in the first test serves a pillar.
- [ ] The first test is small enough to check the top risk first. _Proposed: step 1, about an hour of game in plain shapes._
- [ ] There's a clear reason to play again. _Proposed: one more eruption, one more node, the next thing in the sky._
- [ ] N/A: one player.
- [ ] An agent could start building without guessing. _Not yet: roles' sizes, the first 12 targets and the first 15 nodes need filling in at step 0._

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
| 2026-12-22 | Ruled out: recipes or ingredient combos; a pressure or timing mechanic; flinging, flicking or rolling as the main gameplay; cards | Marz | No reason recorded. **Recipes, combos, pressure and timing are no longer ruled out** (2026-12-26 below) |
| 2026-12-23 | Project started: desktop and phone browser, TypeScript + Vite + three.js | From Marz's doc | Browser first, so a playtest is just a link |
| 2026-12-23 | Working name: Eruption Day | Marz | Picked from three options; names the moment every year builds to |
| 2026-12-23 | Private GitHub repo | Marz | Keeps the idea private while it's new; can go public later |
| 2026-12-23 | The player is the village chief | Marz | Took the recommendation: it explains why you give orders and gives the jokes a face |
| 2026-12-23 | Ash villagers do the tending, and they come from the eruption | Marz | His idea: "Maybe ash can be used to buy ash villagers that can tend to things?" |
| 2026-12-23 | Main loop: do a job by hand, get an ash villager to take it over, move on to another job | Marz | His idea: "the player has to manually do something until they get a ash villager to help and then the player manualy does some other task, and it keeps going from there?" It should be "a slow progression" |
| 2026-12-23 | Each kind of plot has its own touch action (swipe, tap, drag) | Marz | Took the recommendation: buildings feel different, and it works on a phone |
| 2026-12-23 | Ash villagers last the whole run | Marz | Took the recommendation: simple, and the village visibly fills up |
| 2026-12-23 | Ruled out: the chief dancing or blessing plots to make them work | Marz | Raised and dropped in the same session: "maybe it should just be the player doing things" |
| 2026-12-23 | Everything grown goes in at every eruption; nothing is kept back. **Removed as a rule on 2026-12-26** (below) | Marz | "3 instead of feed it or keep it, it's just feed it", then confirmed. Ends the hoarding problem, and replaces his earlier pick the same day (full pens stop breeding, to limit hoarding) |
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
| 2026-12-23 | The ending: an eruption so high it crosses the universe and blows up the volcano itself. The incremental and tycoon parts are how the player gets there. This replaces Neptune and "another universe" as the last goal; how it is staged is still a proposal | Marz | "The final goal that i think would be really funny is making the volcano eruption so high that it literally corsses the nuniverse and erupts/blows up itself. That should be the end goal and the incremental nad tycoon aspects are how we get there in a fun way for players." |
| 2026-12-23 | The aim is a Steam game worth $10, held to the quality bar of a big studio's game, and reaching well past animals. The redesign in this document is Claude's proposal for getting there and is not itself decided; where it goes against an earlier row, see "Conflicts for Marz to settle" | Marz | "how we take this game idea and compelteyl radically transform it to be a AAA studio/steam worthy game worth $10. We want to completely consider the base of the incremntal and tycoon aspects. dont just stop at animals, go into mini systems, upgrades and upgrade trees, not just animals but things like objects, buildings themselves, other comic things we can throw into the volcano. Things like planets, moons, other volcanos, mountains, galaxxies etc." Also: "We dont need everything created such as the individual upgrades or talents, but the outline of all the systems for us to further fill in." |
| 2026-12-23 | The redesign's direction is accepted: one volcano that grows through six scales, with the Big One as the rebirth. Details and numbers are still to be tested, and how many scales get made is looked at again after the first hour is played | Marz | "I like the GDD as it is", and "i like the direction" |
| 2026-12-23 | The price aim is about $7, not $10. The length aim is 6 to 8 hours, which replaces "about 30 minutes" | Marz; the hours were Claude's recommendation | "maybe $10 was too steep and we are looking for closer to the end of $7, which is totally fine", then "yes to all your picks" |
| 2026-12-23 | All twelve conflicts are settled as in the table above: yes to eleven, and no gifts for now (8). Among them: Steam first with the same tech, phones get the demo only, each family has one extra role, villagers are earned from the sky and not bought, buildings go in at the Big One, and the free browser game becomes the demo | Marz | "yes to all your picks" |
| 2026-12-23 | Animals no longer eat corn. Roles replace that rule | Marz | "drop the corn rule" |
| 2026-12-23 | The first two scales have 14 things to hit, seven each, instead of 12 | Studio Head (proxy) | The accepted GDD wants something new at least every 8 minutes, and Marz said "yes to all your picks". Five couldn't fill an hour on the Island |
| 2026-12-23 | The first villager comes from the second thing hit, at about 2.5 minutes | Studio Head (proxy) | It keeps the GDD's "2 to 3 minutes" |
| 2026-12-24 | Updates in the new direction can go public when they're ready, without asking Marz again | Marz (passed on by the Studio Head) | "feel free to push updates to eruption whenever something from the new direction is ready." |
| 2026-12-24 | Step 1 goes public at its own address, /next, labelled as an early version with its own save. The front page keeps today's game until Marz has played the new one | Studio Head (proxy) | Keeps players' saves safe and lets Marz compare the two |
| 2026-12-24 | Direction for the look: tribal, deep green with teal accents, against the volcano's reds | Marz (passed on by the Studio Head) | "for eruption i like the idea of a tribal, deep green, teal accents, to contrast the red, eruption, volcano colors". For the art direction stage; step 1 stays in plain shapes |
| 2026-12-24 | Push the graphics hard | Marz (passed on by the Studio Head) | "lets amke sure we're pushing the graphic capabilities with these next two games" |
| 2026-12-24 | Saves carry a version, and record what's broken by name. A save the game can't read is kept, the player is told, and it's offered back once it can be opened | Studio Head (proxy), from the pre-production check | Players' saves start at /next, and one new upgrade would have hidden every older game |
| 2026-12-24 | The new game's targets go by name, its scales come from the data, and its art and sound have a home with limits: 5 MB a file, 25 MB in all | Studio Head (proxy), from the pre-production check; the limits are Claude's | Several sessions can work at once, and the server keeps every file in memory |
| 2026-12-24 | The look is a carved island: everything cut from wood and stone or woven, a cool green and teal world, and red only for the volcano. Shown in the mock-up of PR #24; details in docs/pipeline/03-art.md | Studio Head (proxy) | It is what Marz described: "tribal, deep green, teal accents, to contrast the red, eruption, volcano colors". Marz can veto it |
| 2026-12-24 | "Tribal" means craft: four patterns invented from things in the game, no faces or masks on anything, and villagers as carved pegs. No real people's designs are copied | Studio Head (proxy) | The art brief asked for an invented style and no caricature. Marz can veto it |
| 2026-12-24 | A ripe plot shows yellow-green caps on its posts and a woven band. Ripe is never red | Studio Head (proxy) | Red is kept for the volcano, and it has to read on a phone. Marz can veto it |
| 2026-12-24 | Lanterns at night are teal, so the crater is the only warm light | Studio Head (proxy) | Keeps the contrast Marz asked for. Marz can veto it |
| 2026-12-24 | The fonts' look is Lilita One for titles and numbers and Nunito for reading. The files are not added yet: that is a download and waits for Marz. The game is built with stand-ins until then | Studio Head (proxy) | Downloads need Marz's yes. Marz can veto the pick |
| 2026-12-24 | In an eruption the camera follows the fire up, and the island leaves the frame for a few seconds | Studio Head (proxy) | The eruption is the moment that sells the game. Marz can veto it |
| 2026-12-24 | The look is built in this order: look file, styles, island, models, eruption; then it's played; icons come right after | Studio Head (proxy) | Value early, and menus looked plain next to the world. Marz can veto it |
| 2026-12-24 | The flying crowd's limit stays 1,500 on a laptop and 600 on a phone until a Steam Deck and a real phone have been tried | Studio Head (proxy) | Neither device has been measured yet. Marz can veto it |
| 2026-12-24 | The fire's glow is off on phones by default, with a switch in the test scene, until Marz has tried a real phone | Studio Head (proxy) | On a busy run it cost about 38% of a phone-size frame, over the quarter line, and a phone's graphics chip is far weaker than this PC's card. Marz can veto it |
| 2026-12-24 | The flying crowd lowers itself when frames run slow: close-up ones first, then its size, and never back up during that eruption. Phones also get no shadows and fewer trees | Studio Head (proxy) | "168 on this strong card says little about a real phone. Keep the look, but let the game lower itself." The phone settings are the limits written before the look was built. Marz can veto it |
| 2026-12-24 | The volcano gets bored: the more plots grow one kind (quick, many, light or heavy), the less each counts. Which kinds are grown together never matters | Studio Head (proxy), proposed by Claude; Marz can veto | One kind was best at 2 of 4 stages. A bonus for mixing would be the "recipes or ingredient combos" Marz ruled out |
| 2026-12-24 | Near misses count: an eruption that gets at least 45% of the way knocks the next thing 20% lower | Studio Head (proxy), proposed by Claude; Marz can veto | It shortens the longest stretch with nothing new, and a failed try still moves you on |
| 2026-12-24 | The Big One opens again after breaking something new or after six eruptions, instead of only the first | Studio Head (proxy), proposed by Claude; Marz can veto | Pressed at a bad moment, it could leave a player about 30 minutes with nothing new |
| 2026-12-24 | With the game open in two tabs, the one that's behind asks which game to carry on with, and keeps the other | Studio Head (proxy), after Packet Patch #9 | Two tabs could write over each other's game |
| 2026-12-24 | The new game's sound is wood and skin made in code and from CC0 recordings: an eruption in stages over a quiet island of surf and birds. No music until Marz chooses it | Studio Head (proxy), from the first Steam score; the sounds are Claude's; Marz can veto | It scored 1 of 10 for sound because it had none. How it sounds is for Marz's ears ([what to listen for](sound.md)) |
| 2026-12-24 | A settings window on every screen: effects, island sounds, mute, glow, less shaking and flashing, text size. Remembered per browser, apart from the saved game | Studio Head (proxy), from the first Steam score | Players had no control over any of it |
| 2026-12-24 | On a touch screen the first tap on an upgrade explains it and a clear button buys it. A mouse click still buys at once | Studio Head (proxy), from the first Steam score | The explanation only showed when a mouse rested on the button, so phone players bought blind |
| 2026-12-24 | A first Windows app of the new game, built with Electron: fullscreen by default, Quit, and the save in a file. On this PC only: not signed, uploaded or published | Studio Head (proxy), from the second Steam score; keeping the web tech was already decided | Being only a web page was what held the Steam score down |
| 2026-12-24 | The new game opens on a title screen: the live island at dusk with the name carved over it, a mountain that grumbles and now and then tosses something up, and Play (or Carry on for a returning player), Settings and Feedback. One press starts play; the game's clock waits behind it. It shows once per visit | Studio Head (proxy): "Decided by Studio Head as proxy: A; Marz can veto it" | The second Steam score. Claude's calls: no separate "press any key" splash, so it is never two presses to play; the scene is for looks only and changes nothing in the game; stand-in fonts stay |
| 2026-12-24 | The new game is the front page at eruption.marz.gg. The first game stays at /old, with its code and saves unchanged. /next goes to the front page, and games saved there carry on. Replaces "the front page keeps today's game until Marz has played the new one" | Marz: "Change it, then merge everything. Also for eruption day, make sure the new version is the live version at eruption.marz.gg." (said to the Studio Head, who passed it on) | Marz gave no reason. Claude's calls, which Marz can veto: "Early version" stays in the corner, since the game stops after about an hour; search engines may list the front page and are asked to skip /old; neither game links to the other |
| 2026-12-24 | Things in the sky never drop after a near miss. Replaces "Near misses count" (Studio Head, proxy), which Marz vetoed | Marz, playtest of 2026-12-24 (104:36, 32 eruptions): "we shouldnt be moving things like that for players" | It feels like the game playing for you. The cost: the longest stretch with nothing new is about 9 minutes in the simulator, over the 8-minute target. `npm run balance` found no change that fixes it without breaking another target, so no number was changed |
| 2026-12-24 | The Erupt button no longer says when the next thing is in reach | Marz, playtest of 2026-12-24 (104:36, 32 eruptions): players "should see it themselves" | Seeing it is part of the fun. It still says how high the eruption would go |
| 2026-12-24 | The space bar doesn't erupt, and a press can't skip an eruption that hits something, or a Big One | Marz, playtest of 2026-12-24 (104:36, 32 eruptions): "make sure players cant accidently fast forward them breaking a milestone" | Both happened by accident. An ordinary eruption that hits nothing can still be hurried |
| 2026-12-24 | Anything the player can afford can go on bare land, not only corn | Marz, playtest of 2026-12-24 (104:36, 32 eruptions) | Corn was forced. Corn still costs only what the player has when nothing is planted, so nobody gets stuck |
| 2026-12-24 | The first thing to hit is a seagull, not the treetops. Its height and what it opens stay the same | Marz, playtest of 2026-12-24 (104:36, 32 eruptions): "a tree floating doesnt make sense" | Which bird is Claude's call |
| 2026-12-24 | Erupt sits in the middle above the shop; what broke is told until the next eruption; the counting moves to the side; a window shows how the last eruption was worked out; players can zoom; a villager says what they're good at; the dark rings on the volcano go | Marz, playtest of 2026-12-24 (104:36, 32 eruptions) | Claude's calls: the window opens from a small volcano under the Ash, zoom goes to ×2.5, and a tap does what a right click does |
| 2026-12-24 | A dry stretch of about 9 minutes in the simulator is all right for now. The 8-minute target stays, and is still missed | Marz, on PR 28: "All these changes are fine. Let's push them and I'll check" (passed on by the Studio Head) | Play it first, then decide whether something new should fill it |
| 2026-12-24 | The look is Volcanic Brutalism: a coloured woodcut print brought to life, flat jagged shapes in solid black with the colours printed slightly off. Replaces "The look is a carved island" (Studio Head, proxy) | Marz, after playing the mock-up: "i like the art direction a lot. Let's proceed with this new version" | The models were "really rough". Plan and mock-up: docs/pipeline/03b-woodcut.md |
| 2026-12-24 | Print strength is halfway between Clean and Printed, and Settings has a choice for a clean picture | Marz, after playing the mock-up: "a mix between clean and printed would be good, and an option to just keep clean in the options" | The full print was a little too rough |
| 2026-12-24 | The camera sits a little lower than before and drops further when it erupts | Marz, after playing the mock-up: "i like the zoom" | The crater stays in view |
| 2026-12-24 | The islanders are an invented stone folk with faces, each wearing a small volcano. Red only shows on them once they wake, as fire. Replaces the "no faces or masks" and carved pegs part of "Tribal means craft"; no real people's designs are copied, as before | Claude's pick, in the version Marz said to proceed with; he didn't name it, and can change it | Reactions need faces. Marz asked for a fictional culture with no regional names |
| 2026-12-24 | The village starts Carved, comes back Painted after the first Big One, and Awake after the third | Claude's pick, in the version Marz said to proceed with; he didn't name it, and can change it | His playtest had four Big Ones, so players see all three |
| 2026-12-24 | Titles, buttons and big numbers use the game's own cut capitals, drawn in code. Replaces Lilita One; Nunito stays the pick for reading, and still waits for a yes to the download | Claude's pick, in the version Marz said to proceed with; he didn't name it, and can change it | No download, and the letters match the print |
| 2026-12-24 | Players start with no villagers. After every 2 things broken, one offers to join, and costs Ash. A test, not a fixed rule | Marz, 2026-12-24, on the three ideas brought to them: "Yes". From the playtest: "we defintley get vilagers too fast", and "i'd say something to test and see how it feels" | Doing the work by hand for longer makes handing it over feel earned (pillar 4). Runs through the simulator before anyone plays it. Other choices: every 3; or as it is now |
| 2026-12-24 | Villagers duck and cheer at a new best height, and get bored (yawn, turn away) when eruptions keep reaching about the same height. It changes no numbers | Marz, 2026-12-24, on the three ideas brought to them: "Yes" | A hint to do a Big One that players see for themselves (pillar 1). Built with the new people, in step 3 of the woodcut plan |
| 2026-12-24 | The upgrade tree shows what can be bought and the next step in full. Anything further is a dark shape with no name | Marz, 2026-12-24, on the three ideas brought to them: "Yes" | Always a next goal, and the surprise stays (pillar 2). Other choice: hide the rest completely |
| 2026-12-24 | The front page is the ash loop: shape a thing from ash, throw it in by hand, erupt when you like, spend the ash that comes back. A live playtest. The village game moves to /before with its own saves, so it can come straight back | Marz, 2026-12-24, on the proposal: "Let's push these changes to the main game for the live play test instead of a separate test page", and "as long as we can revert to the older version we dont have to worry about it" | "I'm more worried that the gameplay loop is getting stale and/or is not focused". Replaces "The new game is the front page" for the length of the playtest |
| 2026-12-24 | Things are shaped from ash and thrown in one by one, and each adds heat before the eruption. Replaces, in this version, "The player builds, grows and tends", "Each kind of plot has its own touch action", "Everything pours in together at erupt time", and flinging being ruled out as the main gameplay | Marz: "ash to make things to feed the volcano little by little increasing the heat", and "I meant shaping with ash". The rest is as in the row above | The hands stay busy every round, and the pile is the one thing to spend. Still ruled out: recipes, a pressure or timing mechanic, cards |
| 2026-12-24 | Ash may be kept for the next round. Replaces, in this version, "Everything grown goes in at every eruption; nothing is kept back" | Claude's pick, in the version Marz said to push; they didn't name it, and can change it | Spending ash on an upgrade or throwing it is the choice each round turns on |
| 2026-12-24 | No plots, family roles, bored volcano, Big One, beach or school in this version. Only the newest thing is made by hand; helpers throw the older ones. The full island is no longer the reason to erupt: an empty pile is | Claude's pick, in the version Marz said to push; they didn't name it, and can change it | Marz: the things' effects "didnt really make me care at all", and "the problem wiht a lot of differnet things means differnt things to allocate ash to" |
| 2026-12-24 | An eruption breaks everything it passes, and three short lines of upgrades (Fire, Ash, Village) replace the tree | Claude's pick, in the version Marz said to push; they didn't name it, and can change it. Marz asked to "model based on the nodebuster example" | Three choices each round. The simulator checks that no buying order always wins ([results](balance/ash.md)) |
| 2026-12-24 | Animals are flicked; pianos, the first thing bigger than an animal, go in by slingshot | The slingshot is Marz's: "I like the slingshot for bigger than animl things". Pianos, in place of the proposal's carts, are Claude's pick | A piano was already drawn and nothing for a cart was. Shoving buildings in comes later |
| 2026-12-24 | A perfect throw looks and sounds great and gives nothing more. A miss rolls back and can be thrown again for free | Claude's pick, in the version Marz said to push; they didn't name it, and can change it | Skill feels good without punishing anyone, and keeps to the ruling against a timing mechanic |
| 2026-12-24 | The simulator's targets for this version were set while its numbers were being tuned, and some were loosened: the jet at 9.5 minutes or later (was 12), the mountain from 7.5, the first helper by minute 8, 80 seconds with each new thing | Claude's pick | The first targets made a 7-minute game or one that dragged. How fast a real hand throws is a guess until Marz plays |
| 2026-12-24 | Throwing things in by hand is not the main loop. The ash loop stays on the front page until Marz picks what replaces it | Marz, playing the ash loop: "it's lost it's appeal to throw things in. I think this leans way to heavy on a mobile game aspect and less on a set up resources to then throw", and "now theres no reason to if it's just going to increase as i keep throwing the same thing" | It got repetitive, and buying upgrades didn't matter |
| 2026-12-24 | The next loop to try: Ash buys a coop, chickens pile up by themselves, erupt whenever you like, and the Ash that comes back buys more coops or a machine that improves one thing. A test on Marz's PC, not live ([how to play it](coop-loop.md)) | Marz: "ash buys a coop, ciuckens stockpile and i erupt whenever. then with the ash from that I would either make more coops or make my first machine to improve an asepct, and so on". On trying it on paper first: "I rather we just put things in place with the existing assets to do a simulatoion" | Setting things up is the play, and the eruption is the payoff |
| 2026-12-24 | In the coop test: three machines (Corn feeder, Bellows, Ash sieve) that each double one thing, goats and cows as later coops, nothing ever fills, and seven things to break, ending at the lost space glove | Claude's pick; Marz hasn't seen it yet and can change it | Every number is a first guess set with the simulator, where buying things finishes in about 12 minutes and buying only the first coop would take about 22 days |
| 2026-12-24 | The direction to try, in one sentence: put your people to work while the pile grows, then choose: erupt soon for Ash to build with, or hold for a bigger eruption that breaks something new and brings up Magma ([one page](direction.md)). Replaces the coop test's first rules; a file on Marz's PC, not live | Decided by Studio Head as proxy; Marz can veto it. Marz (passed on by the Studio Head): "I'd like to get some playable direction going. Main outstanding concerns for me is the core loop and additional resources." | Gives the player something to do while the pile grows, and a choice before and after each eruption |
| 2026-12-24 | Two resources beside Ash. Stone comes only from people who dig, and only it buys machines. Magma comes only from doubling the best height, and picks what the mountain is good at. Replaces "one currency", for this version | Decided by Studio Head as proxy; Marz can veto it | Each has its own source and use: Stone decides who works where, Magma when to go for a record |
| 2026-12-24 | Two people join with every new thing broken, and huts add more. They herd, dig or stoke, and can be moved at any time for free | Decided by Studio Head as proxy; Marz can veto it | With people only from huts, huts were a must |
| 2026-12-24 | The machines give 27% to 55% a step instead of doubling, goats go high and cows pay well, and the test ends at the spy satellite after 20 to 30 minutes | Decided by Studio Head as proxy; Marz can veto it | The Corn feeder was the obvious buy every time. In the simulator three ways to play now finish within 6% of each other |
| 2026-12-25 | The people version (the direction to try) is the front page. The ash loop moves to /ash with its saves, and /before and /old stay. Replaces "The ash loop stays on the front page until Marz picks what replaces it" | Marz (passed on by the Studio Head): "And yes always put new versions live. So out eruption day live" | Marz plays on a phone and could only see the older version on the site |
| 2026-12-25 | New players of the front page get first steps: one line at a time, with the button it means marked, finished by really doing it, and any can be skipped. How to play stays on the title screen and in Settings | Claude's pick, to meet studio standard 6 as the Studio Head asked; Marz can change it | It starts at once, never blocks, and ends on the key idea: erupt soon, or hold |
| 2026-12-25 | During an eruption the front page draws half the animals of a big pile, and up to 1,250 flying instead of 1,500. The counts shown are still exact | Claude's pick, to fit the drawing limit the Studio Head asked for | The biggest eruption drew 493,000 triangles, over the 450,000 limit. Now it's 396,000, and 428,000 in the worst mix |
| 2026-12-25 | The goal card never says you're ready, and never shows a number bigger than its target: it has the name, the height and the bar. A full bar turns bright orange and the picture hops | Marz (passed on by the Studio Head), asked about "38 m of 30 m" and a "Ready!" label: "Yea not sure if we need to tell the player we are ready to hit the seagull" | Show it, don't say it |
| 2026-12-25 | The Erupt button drops "goes 38 m". One locked card at most in the shop, naming what opens it. Shorter cards, with the room given to the island, and every button at least 44 px tall. What's ahead shows as dark shapes instead of dots | Decided by Studio Head as proxy; Marz hasn't commented on these one by one | The screen said things twice, and three of its four cards said nothing |
| 2026-12-25 | An orange line marks every shape the next eruption would break | Claude's pick, to replace what "goes 38 m" was still good for | Past a full bar, that number was the only sign that holding on would break two things at once |
| 2026-12-25 | On a phone held upright the volcano has the page. Erupt and a slim row of tabs stay at the bottom; a tab brings out its shop as a low sheet, and the same tab, the volcano or Erupt puts it away. Computers keep the open menus | Decided by Studio Head as proxy. Marz, playing on a phone (passed on by the Studio Head): "The mobile for eruption day needs less focus for the menu of buying and more on the volcano" | Late in the game the menus took 54% of a phone page in Safari; now 19%. The tabs and Erupt never move, so the thumb learns them |
| 2026-12-25 | People get a tab of their own on a phone, with "Every second" on the same sheet | Decided by Studio Head as proxy, on the same words from Marz | One tap brings it, and it stays out while people are moved about |
| 2026-12-25 | While it erupts on a phone, every menu and card leaves for those 4.5 seconds. The height and what it brings read along the bottom edge | Decided by Studio Head as proxy, on the same words from Marz | The height sat on the middle of the blast. The price: nothing can be bought during those seconds, though everything keeps growing |
| 2026-12-25 | With the shop shut, a first step whose button is inside it marks the tab and says nothing. On a phone the news card sits low and goes away by itself after 9 seconds | Claude's pick, to keep to "show it, don't say it"; Marz can change it | Words about a button that isn't on the screen confuse, and the card covered the crater |
| 2026-12-25 | After a Big One the player keeps Magma, people and sky | Marz: "Magma, people and sky" (passed on by the Studio Head) | Asked what to keep, with "Only Magma" as the other choice |
| 2026-12-25 | Magma comes only from Big Ones, more the higher they go. Ordinary eruptions give none. Replaces Magma from doubling the best height | Decided by Studio Head as proxy, on Marz's "leaving magma behind 'the big ones' that eat up all the production and makes the players start from 0" | One clear reason to throw it all in |
| 2026-12-25 | The Big One is its own button. A tap only shows what goes in and what stays; it has to be held for over a second, and letting go calms it. It opens with the weather balloon, and again each time you pass your own old flag | Decided by Studio Head as proxy | It can't be pressed by accident, and pressing it non-stop would skip the game |
| 2026-12-25 | A hut brings one more person, who stays for good. The hut itself goes in. With no huts, people camp round a fire on the shore | Decided by Studio Head as proxy, to fit "people" stay and huts go | Huts stay worth buying on every run, and the last ones you buy before a Big One are never wasted |
| 2026-12-25 | Your own old things hang in the sky on the next run: corn feeder, coop, goat pen, hut, cow barn, and your old flag at your old record. Knocking one down gives some of it back | Decided by Studio Head as proxy | The seagull stays broken, so early goals had to come from somewhere, close together |
| 2026-12-25 | New to launch: grand pianos after the first Big One (they come down as Stone), hot-air balloons once past your old flag (they lift everything else), whole barns with an upgrade. The sky goes on past the spy satellite: the Moon, a comet, Mars, Saturn | Decided by Studio Head as proxy, on Marz's "Not sure I see the progression past farm animals though" | Each does a different job, and all three were already in the game's art |
| 2026-12-25 | Eight Magma upgrades in four pairs, each bought once, the second of a pair opened by the first. At most four cards show. They leave a mark on the mountain | Decided by Studio Head as proxy, on Marz's "Magma progression also less deep than the original 45min-1hr version" | Things that change how it plays, not a number to raise forever |
| 2026-12-25 | A game from the people version carries on at the front page: everything built, everyone, all Magma. Upgrades bought more than once give the extra Magma back. That save is only read, never changed, and still plays at /people | Decided by Studio Head as proxy | Nobody loses progress, and a finished game has more sky ahead |
| 2026-12-25 | The one-chain version grows while it is closed. The versions that are live today still don't ("No progress while the game is closed", under Platform and session) | Marz: "whieklgame is closed it should increment" | Said while choosing how the pure incremental should work ([incremental-direction.md](incremental-direction.md)) |
| 2026-12-25 | Pacing has no hour-by-hour timetable. It scales logarithmically: each new thing takes longer to reach than the one before | Marz: "hour by hour probably doesnt need to be the rule, it should scale logrithmaically" | Said about the chain from chickens to galaxies, on the same page |
| 2026-12-26 | Build the one-chain version at its own address: one chain from chicken to black hole, a window of four rows, an eruption that restarts you at your window, Heat and Ash, and Breed or Keep as kept gifts ([incremental-direction.md](incremental-direction.md)) | Marz: "summarize your final decision on what to build, then send it to an opus build to carry out making it". The design is Claude's recommendation after weighing a second AI's notes; Marz can change any part | Marz: "I would like to make a straight up incremental game like https://www.swarmsim.com but less like nguidle that has SO many sub systems" |
| 2026-12-26 | One-chain version: a launch breaks one thing at most, and stops there. What it has over still counts for Ash | Claude's pick; Marz can change it | One new row per eruption. Without it, a night away broke three or four things at once |
| 2026-12-26 | One-chain version: one row is open at the start and there are 14 things to break, so each opens one row and breaking the last, the edge of the universe, takes a Black hole | Claude's pick; Marz can change it | The newest row is always what breaks the newest thing |
| 2026-12-26 | One-chain version: Keep saves a share of a row, up to a limit that each level raises | Claude's pick; Marz can change it | With no limit, one night's pile carried over from run to run, and three or four rows opened in ten minutes |
| 2026-12-26 | One-chain version: each Breed makes a row 1.4 times as fast, not twice | Claude's pick; Marz can change it | It can be bought again and again, and in the simulator 1.4 gave Keep a fair chance |
| 2026-12-26 | One-chain version: the targets in [chain-targets.json](balance/chain-targets.json) are proposals. Two are missed and stay marked as missed | Claude's pick; Marz can change them | Numbers from the approved design, so a miss is shown, not hidden ([results](balance/chain.md)) |
| 2026-12-26 | One-chain version: Breed and Keep can be bought only for the four rows on the list. A packed row keeps what it has | Claude's pick; Marz can change it | Old rows then never need buttons, which is what the packed pile is for. The simulator scores it the same |
| 2026-12-26 | One-chain version: it is at `/chain`, with its own save, and the front page's title screen links to it as **One chain**. The front page stays the Big One | Claude's pick for the button's name; the address and the front page are from the approved design | Same as the other versions |
| 2026-12-26 | One-chain version: the rows from Town up, and the five furthest things in the sky, are plain stand-in shapes in the woodcut colours | Claude's pick; Marz can change it | Proper art waits until the version has been played |
| 2026-12-26 | One-chain version: after the first hour, an eruption worth having comes about every 10 to 20 minutes for a player at the screen. Worth having means it breaks something or buys a gift | Studio Head (proxy), as a proposed target; Marz can change it. The numbers are Claude's pick: cheaper gifts whose price rises more slowly, Keep saving a bigger share up to a lower limit, and 9 of the lowest row to start again with, not 14 | The show is the eruption, and Marz wants the mid-game to be "more of a strageizer rokle" ([results](balance/chain.md)) |
| 2026-12-26 | One-chain version: a click or tap on the volcano hurries an eruption again, but never one that breaks something | Marz: "we lost 'clicking during an eruption to skip' which ithink was good". That a break always plays out is their earlier rule (2026-12-24) | It was never carried over from the village version |
| 2026-12-26 | One-chain version: clearer words for Breed and Keep. What they do and cost is unchanged | Marz: "not sure i undertand waht Kepe vs breed is doing"; the words are Claude's pick | "Can stay" didn't say when, or that it lasts |
| 2026-12-26 | One-chain version: the packed pile is a stepped tower, one step for each packed row with its own things on it, and the top row's count over it | Marz: "the pile in the middle is getting unclear"; the look is Claude's pick, and Marz can change it | It was a flat disc in one color with no count, so it read as a field |
| 2026-12-26 | The Feedback box has a **Copy my game log** button and shows the build, in every version but the first game | Marz: "Lets add a button on the feedback button, as well as include the build info in the feedback menu". All versions share the box, so all get it: Claude's pick | Marz can hand over every choice of a run, not just the last 8 lines a note sends |
| 2026-12-26 | Recipes and ingredient combos are not ruled out. Removes that part of the 2026-12-22 row | Marz: "remove this, i never said it and dont necesarrily agree that we should'nt have it" | It was logged as Marz's with no reason, and it isn't their view |
| 2026-12-26 | A pressure or timing mechanic is not ruled out, and is worth exploring. Removes that part of the 2026-12-22 row | Marz: "i dont agree with this, it could be a fine addition and worth epxloring" | It had been used to leave out a pressure number, timed powers and boosts |
| 2026-12-26 | "Everything goes in, nothing is kept back" is not a rule. What to keep back is a choice a version may give the player | Marz: "is a lever for decision making which is ultimately what we want. im not against this so we can remove it" | Decisions are the aim |
| 2026-12-26 | "Less like NGU Idle" means not ten different systems, above all at the start. It is not a reason to avoid depth | Marz: "avoid having NGUidles's 10 different systems. especially to begin with. Im not against complexity. weigh less heavy" | One-chain left out the Magma tree, jobs and hands-on work on a stricter reading |
| 2026-12-26 | Not limiting land is a light preference, not a rule | Marz: "kinda accurate, weigh low" | It came from the lots getting "full" |
| 2026-12-26 | The front page is only ever the latest version, now the one chain, and no version has a button to another. Older versions are listed in a test scene at `/?test`. Every new version, model and number is added to the test scene in the same PR. Replaces "The front page stays the Big One" and the link to `/chain` | Marz: "Le keep the the front page for just the latest version. Make sure it has a test scene and we can put the other versions into a testing scene." | There were a lot of versions on the site |
| 2026-12-26 | The Big One is at `/big`. `/chain` stays, as the same game and save as the front page. Every other address and every save stays | Studio Head (proxy), while Marz was away | Links and games people already have keep working |
| 2026-12-26 | The test scene is online, for anyone who types `/?test`. It has saves of its own, copies numbers but can't save them into the game's files, and is a file players never download. Until now every test scene was kept out of the live build | Studio Head (proxy), from Marz's "Make sure it has a test scene" | Marz can test on a phone, and a test can't cost a player their game |
| 2026-12-26 | The test tools open past the title screen with the panel showing, and a note sent from there says "test scene" in its build | Claude's pick, as a proxy call; Marz can change it | The title lay over the panel, and test notes shouldn't pass for players' |
| 2026-12-26 | Build "grow the volcano" as the next playable version: start with a sandcastle, build it up with mined and forged materials until it can shatter a planet. A chain made of sub-systems and other chains | Marz: "I tink the idea is realyl a chain that is made of sub-systems and other chains. and chains could be inputs and outputs or restraints on other parts of the chain" | The one-chain version was one system. This one has a living chain, a digging chain, a forge and the volcano's body, each feeding or limiting another ([design](volcano-design.md)) |
| 2026-12-26 | Grow the volcano: it is at `/grow`, with its own save (`eruption-day-new-grow-1`), and as the latest version it is the front page too. The one chain stays at `/chain` with its save untouched, and it is in the test scene at `/?test` | The address and save are the brief. The front page follows Marz's rule in the row above that it is only ever the latest version | Every version keeps its link and its save. Going back to the one chain is one word, `LATEST` in `server/versions.mjs` |
| 2026-12-26 | Grow the volcano: an ordinary eruption takes only the chickens that fit the crater and the Heat the walls hold. Everything else stays | Claude's recommendation, built as a proxy call Marz can reverse. Marz, 2026-12-26: "Once it finishes just go ahead with the build it suggests and get it live on the site" | It makes the crater and the walls the two things worth building, and the button can say exactly what goes in. One-chain's way, where it takes everything, is the other choice |
| 2026-12-26 | Grow the volcano: the theme stays chickens, coops and farms feeding a mountain of sand, rock, basalt, iron, steel and comet iron | Claude's recommendation, built as a proxy call Marz can reverse. Marz, 2026-12-26: "Once it finishes just go ahead with the build it suggests and get it live on the site". Also Marz: "we dont have to be beholden to the chicken/farm animal motif" | The woodcut art for them exists. A new theme is new art |
| 2026-12-26 | Grow the volcano: about two hours, ten things to break, ending at Jupiter | Claude's recommendation, built as a proxy call Marz can reverse. Marz, 2026-12-26: "Once it finishes just go ahead with the build it suggests and get it live on the site" | Long enough to show every part and one or more Big Ones. The Steam aim of 6 to 8 hours would come from more sizes once this plays well |
| 2026-12-26 | Grow the volcano: Heat has three uses (living things, the forge, pressure behind an eruption), and each course is built wide (fits twice the chickens) or tall (holds twice the Heat) | Claude's pick; Marz can change it. Pressure, recipes and holding back are allowed by the 2026-12-26 rows above | One resource wanted in three places is the decision. Wide or tall leaves the player's choices visible in the mountain's shape |
| 2026-12-26 | Grow the volcano: work for the hands is stoking the volcano, digging a seam and picking up hot rocks. No flinging, no cards | Claude's pick; flinging as main play and cards stay ruled out by Marz | Presses help by about a fifth in the simulator, and the Magma tree can hand them over |
| 2026-12-26 | Grow the volcano: the Big One takes everything alive, all Heat, Ash, ore, blocks and the mountain. Magma, the tree, the diggers and everything broken stay. Its button must be held | Claude's pick, after Marz's "Magma, people and sky" for the last Big One | The diggers are the people here. Holding stops a slip of the finger |
| 2026-12-26 | Grow the volcano: nothing warns that a break is near. The bar shows how far the next eruption would go and what holds it back (chickens, Heat, crater or walls) | Marz, in the brief: don't tell players they're about to hit a milestone. The bar's words are Claude's pick | It says what to build, not what is coming |
| 2026-12-26 | Grow the volcano: on a phone the volcano has the page. Erupt and four tabs lie along the bottom, and a tab brings out one low sheet | Marz, in the brief: on a phone, more volcano and less buying menu. The layout is Claude's pick | With every sheet away the volcano has about nine tenths of the page |
| 2026-12-26 | Grow the volcano: the volcano is drawn by this version itself, as stepped courses in each material's colour, and the shared island hides its own hill for it. The other versions draw as before | Claude's pick | Its base and height grow separately, which the shared hill could not show |
| 2026-12-26 | Grow the volcano: the digger, the block icons, the dragonfly and Jupiter are plain shapes in the woodcut colours. The seagull, plane and Moon reuse the treetops, jet and Luna drawings | Claude's pick; Marz can change it | Proper art waits until the version is worth keeping |
| 2026-12-26 | Grow the volcano: the simulator's findings are reported, not gated. Three are not met: two waits shorter than the one before, holding pressure never quickest by itself, and careless play nearly as fast as careful | Claude's pick; Marz can change it | They are in [grow.md](balance/grow.md) and may need rule changes after Marz plays |
| 2026-12-27 | Grow the volcano: one Build button. Every course makes the crater fit more and the walls hold more, and two courses double both. Wide or tall is gone. Replaces that part of the 2026-12-26 row on Heat's three uses | Marz: "go with 1.B" (of: make it a real choice, drop it for one Build button, or only explain it), after "im not sure how much the deciiosn between building wide and taller actually makes, and the fafct i only get to pick 10 times also makes me unsure". How it's built is Claude's pick: each course multiplies both by the square root of two, old saves keep their courses, and the picture grows its foot and its height by turns | In Marz's run both were full in 29 of 32 eruptions, so the choice changed nothing. The simulator's pace is unchanged (about 1.8 hours) |
| 2026-12-27 | Grow the volcano: the bar's line says "build a course" only when a course would help, and otherwise says what is short | Claude's pick, fixing Marz's "the tooltip says "walls can't hold enough: build tall, but it actually needed me to build wide" | It chose by what there was more of that instant, so it flipped after spending Heat, and it said build when nothing was full |
| 2026-12-27 | Grow the volcano: what is dug and what is forged are named and counted together; the panel says "Course 30 of 60"; the Build button says how far the next eruption would reach with it; Erupt says its Ash is for diggers when it would break nothing; the log's first eruption has no time before it | Claude's picks, from Marz's "i dont know where im supposed to see my basalt, i see sand and rock", "i only get to pick 10 times" and "what does erupting do in this current version" | Words and one log fix. No number changes |
| 2026-12-27 | Grow the volcano: Heat's three uses should compete. Raise what the forge and the walls take, tuned with the balance loop. Not built yet: its own PR | Marz: "the rest of your suggestions and recommendation" (2.A, of: raise them, or leave it) | Heat was never short in their run |
| 2026-12-27 | Grow the volcano: growth while away is slowed, lightly. Not built yet: same tuning PR | Marz: "the rest of your suggestions and recommendation" (3.A, of: slow it, or leave it) | 33 minutes away got further than the hour of play before it |
| 2026-12-27 | The lag Marz saw is its own issue and its own PR, measured before anything is changed ([issue 52](https://github.com/MarcialPimentel/eruption-day/issues/52)) | Marz: "it does seem like the game is lagging not sure the cause or how to diagnose it, maybe make a separate issue just for that?" | The one profile taken did not show it |
| 2026-12-27 | Grow the volcano: only a shut or hidden page slows. A page left open behind another window keeps growing at full speed | Studio Head (proxy), which Marz can veto. Precedent: Marz's pick was about time away ("slow growth while away, lightly") | An open page is still being played. In Marz's run 21 of the 54 minutes after the plane were like this, so the slowdown would not have touched them |
| 2026-12-27 | Grow the volcano: with the page shut or hidden, the first 60 seconds count in full and the rest grows and digs at half speed (`away.after` 60, `away.rate` 0.5). The mountain's rest between eruptions still passes in full. The message on coming back says "at 50% speed after the first minute" | The direction is Marz's: "slow growth while away, lightly". Half speed and the 60 seconds: Studio Head (proxy), which Marz can veto | Counting the first minute in full means a longer time away never earns less than a shorter one (a test). The minute is given once for each absence, not for each time a hidden page wakes: Marz's log shows Firefox waking it about every 64 seconds, which would have left it almost unslowed. An absence is kept in the save and ends when the page has been open and in view for 2 seconds. In the simulator it barely changes what breaks on coming back: 2 things in the first 5 minutes back from 30 away, before and after |
| 2026-12-27 | Grow the volcano: the Heat numbers found by one pass of the balance loop are NOT in the game. They are kept on the branch `claude/grow-heat-numbers` for Marz (walls 2.4 and crater 1.67 for every two courses, with sand, basalt, iron and steel re-paced) | Studio Head (proxy): held for Marz. The direction is Marz's: "raise what the forge and walls take so the three uses compete" | They did part of it (walls full 96% to 55% of eruptions, spare Heat 30 to 2 times what the walls take, the Holds plan 15.9% to 9.9% behind), but the forge's share of Heat fell from 3.5% to 0.1%, and they change the crater and walls of games under way |
| 2026-12-27 | Grow the volcano: bands for Heat and time away, in `docs/balance/grow-targets.json`. Walls full in 30% to 70% of eruptions; spare Heat 0.5 to 5 times what the walls take; the forge 15% to 40% of Heat spent from the plane on; the Holds plan within 15% of the quickest; at most 1 thing broken in the first 5 minutes back from 30 away; 30 minutes away worth 25% to 60% of staying; the builder 1.6 to 2.2 hours | Claude's pick; Marz can change it. Proposals: a miss is reported in `docs/balance/grow.md` and fails no test | They put numbers on what Marz's run showed. The Heat bands are missed today, as they were before |
| 2026-12-27 | Grow the volcano: two limits outrank those bands. The player modelled on Marz's run finishes in 106 to 144 minutes, and no plan that plays on purpose goes more than 8 minutes with nothing to buy, build or forge. Every kept save must still load and carry on (a test) | Studio Head (proxy). Precedent: Marz, 2026-12-25, "about two hours to Jupiter", and their run of 124:46 | A tuning that meets a band by making the game longer or leaving someone stuck is worse than a missed band |
| 2026-12-27 | Grow the volcano: the Heat balancing stops at one short pass | Studio Head (proxy) | A rework of how Heat is made may replace it soon |
| 2026-12-27 | Where Heat comes from is reworked as version A, "The long walk" ([the proposal](fuel-rework.md)): things walk up a road and into the crater, what burns makes Heat, and what hasn't burned yet is what the eruption throws. Built as a new version at its own address with its own save; today's game and every save stay as they are. First a slice in rules and simulator only | Marz: "do eruption long walk" (1A, of: the long walk, herds, what falls is fuel, or only change the picture) | Marz: "The idea should be the wacky "we are putting a mountain into the volcano to make it blow up more" which is better than "we are making galxies to make villages to make coops to burn more chickens." |
| 2026-12-27 | The long walk, the ladder: chicken, cow, barn, village, town, mountain, then the sky (2A, of: that, everything from the sky list, or today's names walking in) | Studio Head (proxy), on Claude's recommendation; Marz has not answered this one and can veto it | Marz named the village and the mountain as the things to see go in |
| 2026-12-27 | The long walk, what you break: it falls and walks in once, and from the Moon up it is the next fuel (3A, of: that, nothing falls, or it is the only fuel) | Studio Head (proxy), on Claude's recommendation; Marz can veto it | As the only fuel it starts smaller than a chicken and leaves nothing to buy; from the Moon up it is the road to galaxies, which Marz misses |
| 2026-12-27 | The long walk, the gate that backs the road up for one big throw: it opens with the forge, at the plane (4B, of: from the start, with the forge, or left out) | Studio Head (proxy), on Claude's recommendation; Marz can veto it | Marz: not ten systems at the start |
| 2026-12-27 | The long walk, slice 1, where each kind starts walking: cow at the dragonfly, barn at the kite, village at the clouds, town at the edge of space, mountain at the station, Moon rock at the Moon, comets at the comet | Claude, building the slice; nobody was asked, and Marz can reverse it | Each new kind lands with a thing broken, so a break always opens something. The proposal gave the order but not the places |
| 2026-12-27 | The long walk, slice 1: the crater limits what can burn at once, and what does not fit queues on the road. A course makes the crater bigger, the walls stronger and the road longer (16% a course). **Superseded in slice 2:** the road no longer grows with courses (Studio Head, row below) | Claude, building the slice; nobody was asked, and Marz can reverse it | The proposal's "the road grows with courses" needed a rule. The simulator shows that without a growing road nobody finishes. It also shows the cost: the mountain, not the lines, then sets the pace (docs/balance/walk.md) |
| 2026-12-27 | The long walk, slice 1: 15 courses of each material, not 10, for the same mountain in the end, each course 26% dearer than the last | Claude, building the slice; nobody was asked, and Marz can reverse it | Marz: "maybe we extend how much a volcano can grow per level of material". 15 was the first number tried; the price step is from tuning |
| 2026-12-27 | The long walk, slice 1, the fire: it goes out at an eruption and climbs one kind at a time, slower for bigger kinds. A kind catches at full speed only with two of the kind below walking in for each one of it. Stoking by hand speeds the climb by half a second a press | Claude, building the slice; nobody was asked, and Marz can reverse it | The proposal named kindling and what stoking does, but gave no rule. Not tuned |
| 2026-12-27 | The long walk, slice 1, the gate: shut, the road backs up and the fire cools; opened, the queue heaps up to three craters high. **Superseded in slice 2:** the gate is switched off (Studio Head, row below) | Claude, building the slice; nobody was asked, and Marz can reverse it | The proposal's "backs the road up for one big throw" needed a size. The simulator does not show the gate to be worth using yet |
| 2026-12-27 | The long walk, slice 1, a wreck: what you break fills half the crater once, and burns into twice what the walls hold if it is not thrown | Claude, building the slice; nobody was asked, and Marz can reverse it | The proposal's "falls and walks in once" needed a size. Not tuned |
| 2026-12-27 | The long walk, slice 1, the Magma tree keeps its branches under new jobs: Hot hens makes everything burn hotter, Hatcheries and the Core make every line send more, Old nests starts each mountain with some of every line | Claude, building the slice; nobody was asked, and Marz can reverse it | The tree's old jobs were about the chain, which is gone. The nearest job each could keep |
| 2026-12-27 | The long walk, slice 1: bands for the simulator in docs/balance/walk-targets.json, written before tuning and proposed only. Fresh seeds are fresh sets of player timings, because the game has no chance in it | Claude, building the slice; nobody was asked, and Marz can reverse it | The task asked for bands with sources. Where Marz or the Studio Head gave no number the band says "Claude's pick" |
| 2026-12-27 | The long walk, slice 2: what you send in raises the Heat, and the mountain is the room for it. The mountain still grows with every course | Studio Head (proxy); Marz can veto it | Marz: "we are putting a mountain into the volcano to make it blow up more", so the thing thrown in must be the cause. Slice 1 had the mountain set the pace |
| 2026-12-27 | The long walk, slice 2: each new kind is a clear jump in Heat for the room it takes, about 2 to 3 times the kind below, the number found with the simulator | Studio Head (proxy); Marz can veto it | Slice 1 found 6 to 12 times too hot |
| 2026-12-27 | The long walk, slice 2: nothing can be bought that does nothing. A line cannot be lengthened past what the road and crater can take, and the rules say what is on offer so a page needs no message | Studio Head (proxy); Marz can veto it | In slice 1 a third of purchases were longer lines that changed nothing |
| 2026-12-27 | The long walk, slice 2: building ahead is to be a real choice, courses buying room for a bigger throw. No gate in this slice | Studio Head (proxy); Marz can veto it | In slice 1 every course was forced and the gate was not worth using |
| 2026-12-27 | The long walk, slice 2: time away uses the live game's rule, the first 60 seconds in full and the rest at half speed | Studio Head (proxy); Marz can veto it | So the slice tests one idea |
| 2026-12-27 | The long walk, slice 2, how the Studio Head's calls were built: a line's length costs 1.262 times the last and sends 1.15 times as much; a kind gives 2.3 times the Heat for its room and takes 5 times the room; the room rule counts what a line fills once the fire is up; the gate is switched off by a number (`gate.on`) and its rules kept | Claude, building the slice; nobody was asked, and Marz can reverse it | The calls gave the aim, not the rule. The numbers are the best of about 540 sets tried and still fail (docs/balance/walk.md) |
| 2026-12-27 | The long walk, slice 2: a mountain throws 10 times as hard as its size alone, so each thing can be broken by a smaller mountain | Claude, building the slice; nobody was asked, and Marz can reverse it | The only way found to make "building ahead" possible at all. The simulator shows it is still worth nothing |
| 2026-12-27 | The long walk, slice 2: four more bands (purchases are felt, the lines set the pace, each for two players), set and committed before the first run of the new rules; three more sets of player timings for checking | Claude, building the slice; nobody was asked, and Marz can reverse it | The Studio Head asked for the two measures and for targets set first. 2%, nine tenths, 75% and 50% are Claude's picks, with reasons in docs/balance/walk-targets.json |
| 2026-12-27 | The long walk: no third slice. Both slices failed their bands; what they taught and the options are in docs/walk-lessons.md | Studio Head (proxy); Marz can veto it | Set when slice 2 was asked for: if it is no after honest tuning, stop and write the lessons |
