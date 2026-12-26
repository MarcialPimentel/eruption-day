# The pure incremental: which one, and where

_Written 2026-12-25 for Marz, last revised after a tuning pass in the simulator. Advice only: nothing here is a decision until Marz picks below._

## The recommendation

**Give Eruption Day one deep chain that is also the ammo, as its next version at its own address.** Chicken ← Coop ← Farm ← Village ← Town ← Island and up: each row raises the row under it, and the eruption launches every row.

Eruption Day already has the launch, the sky to break, the camera that follows, the pile, a reset and kept upgrades. What it lacks is a chain that makes the makers, and adding that is far cheaper than a second volcano game. (My first advice was a separate new game. This replaces it.)

- **Cost:** one build on Eruption Day's own parts. **Kept:** every earlier version and save.
- **Lost:** jobs for people, Stone, machines, and doing things by hand.
- **The strongest case against:** it would be Eruption Day's sixth loop this week with the fifth (the Big One) unplayed, and the simulator still shows a long quiet stretch in the second hour.

## Why Eruption Day isn't pure today

1. **Nothing makes the makers.** Coops make chickens, but nothing makes coops. This is "Not sure I see the progression past farm animals".
2. **It grows in bursts you set off,** not while you watch or while you're away.
3. **Seven systems in 25 minutes:** Ash, Stone, Magma, jobs, machines, the sky, the Big One.

**What I read:** Swarm Simulator's public source tables (one main chain 20 rows deep) and both store pages. NGU Idle is from memory: about twenty menus, each with its own rule. Nothing is copied from either.

## The design

**Fantasy:** a village breeds a mountain of animals, launches all of it, and starts again higher.

| | Cap | What it is |
|---|---|---|
| Numbers | 2 | **Heat** to spend (chickens warm the mountain). **Ash**, kept, from how high the launch went |
| Rows | 8 | Each costs Heat plus some of the row under it, at a price that never rises |
| Upgrades | 1 kind | A row grows twice as fast, until the next eruption |
| Reset | 1 | The eruption, by hand only. It launches every row |
| Kept gifts | A pick of two, per row | **Breed** (the row grows twice as fast, for good) or **Keep** (part of the row survives the eruption) |
| The sky | 10 things | Breaking one opens the next row |

- **Away from the game** it grows at full speed, so the best moment is coming back to a huge pile.
- **On a phone:** the volcano on top, the rows in a drawer under it.
- **Left out on purpose:** a second list of payload animals, Pressure as a number, timed powers, tapping for Heat, achievements that pay, skins, an endless mode, jobs, and a tree of 20 nodes.

**What you decide**
- **Minute 1:** nothing. Buy chickens, then a coop. First eruption at 1.9 minutes.
- **Minute 10:** erupt now for Ash, or grow one more row first?
- **Hour 1, the mid-game:** Heat no longer buys everything. Which rows get Breed and which get Keep, and how far past your last height to push before erupting.

## The two other designs

- **Two chains (the other AI's):** fire creatures make Heat while farm animals pile on the rim. Its one choice, engine or payload, has a single best order: engine first, then one switch to payload, fastest in 12 of 12 simulated cases. That is sums, not strategy, and it has four numbers. I kept its ten things to break, its ending at about five hours, and its launch: the pause on impact, the camera following the animals up, the flag at the top.
- **The volcano factory:** Marz's liking is fair, and routed pressure is a thing to play with, not a timing test. But one valve flip beats any fixed setting by 64%, so with sliders it is a routine, and with real pipes it is a factory game at three or four times the work (my estimate).
- **The dandelion chain** from the first draft is this design without the volcano or the launch.

## What the tuning pass found

A throwaway simulator, under a second per run, with simple pretend players: one sits for an hour a day, one visits three times a day. These numbers came after several tries.

**Eruption pace.** A player who erupts as soon as they pass their last height gets **11 or 12 eruptions in the first hour** (the aim was 10 to 15, up from 4). No Pressure number was needed: Ash simply starts earlier.

**The mid-game choices, as time to the end**

| Plan | Sits an hour a day | Visits three times a day |
|---|---|---|
| Erupt often, all Breed | 5.0 h | **3.0 h** |
| Erupt rarely, all Breed | **2.5 h** | 4.0 h |
| Erupt rarely, all Keep | 3.5 h | **2.5 h** |
| Erupt rarely, Breed and Keep in turn | **2.5 h** | **2.0 h** |

- **Often or rarely is a real choice:** rarely wins for the sitter, often for the visitor.
- **Breed or Keep is a real choice:** Breed wins for the sitter, Keep for the visitor, and a mix is as good or better. How much of each is the judgement.
- **"Heavier animals" is not:** a gift that makes a row count 30 times more when launched never finished the game in 40 days. Breed always beat it.
- **Not taken: burning part of a row for a 30-second boost.** It is a timed power, which this design leaves out, and Marz ruled out timing mechanics on 2026-12-22. It wasn't simulated.

**What is still wrong**

- **A quiet second hour.** In one full game the third thing in the sky broke at 44 minutes and the fourth at 2.0 hours at the screen. The longest stretch with no new row or thing to break was 15 to 59 minutes, depending on the plan.
- **Nights do too much.** Three of the ten things broke in one eruption after 14 hours away.
- **The pretend players are simple,** and sitting is counted in whole days, so times within half an hour of each other are ties.

## Marz decides

1. **Go ahead with the one chain as Eruption Day's next version, at its own address?**
   - **A. Yes.** (my pick)
   - B. Yes to the chain, but as a new game.
   - C. No: the two chains, or the factory.
2. **The chain grows while closed, and nothing is done by hand (pillar 4). Allow that?**
   - **A. Yes, for this version, and judge after playing.** (my pick)
   - B. No: keep one job for the hands.
3. **Build now, or tune first?**
   - **A. One more simulator pass to fix the quiet second hour, then build.** (my pick)
   - B. Build a rough playable now and tune by playing.
   - C. Play the Big One first, then decide.
