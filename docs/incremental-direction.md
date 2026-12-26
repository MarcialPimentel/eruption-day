# The pure incremental: which one, and where

_Written 2026-12-25 for Marz, revised twice the same day. Advice only: nothing here is a decision until Marz picks below._

## The recommendation

**Give Eruption Day one deep chain that is also the ammo, as its next version at its own address.** Chicken ← Coop ← Farm ← Village ← Town ← Island and up: each row raises the row under it, and the eruption launches every row.

This reverses my first advice (a separate new game). Eruption Day already has the launch, the sky to break, the camera that follows, the pile, a reset and kept upgrades. What it lacks is a chain that makes the makers, and adding that is far cheaper than a second volcano game.

- **Cost:** one build on Eruption Day's own parts. **Kept:** every earlier version and save.
- **Lost:** jobs for people, Stone, machines, and doing things by hand.
- **The strongest case against:** no design here passes Marz's strategist test cleanly yet (below), and this would be Eruption Day's sixth loop this week with the fifth unplayed.

## Why Eruption Day isn't pure today

1. **Nothing makes the makers.** Coops make chickens, but nothing makes coops. This is "Not sure I see the progression past farm animals".
2. **It grows in bursts you set off,** not while you watch or while you're away.
3. **Seven systems in 25 minutes:** Ash, Stone, Magma, jobs, machines, the sky, the Big One.

**What I read:** Swarm Simulator's public source tables (one main chain 20 rows deep) and both store pages. NGU Idle is from memory: about twenty menus, each with its own rule. Nothing is copied from either.

## The three designs

| | **One chain** (my pick) | **Two chains** (the other AI's, as pasted) | **Volcano factory** |
|---|---|---|---|
| Fantasy | A village breeds a mountain of animals, launches all of it, and starts again higher | Fire creatures heat the mountain while farm animals pile on the rim to be launched | You plumb a volcano: valves send heat where you want pressure |
| Numbers | **Heat** to spend, **Ash** kept (from height) | Heat, Pressure, Cosmic Ash, plus the payload pile | Heat, Pressure, Height |
| Systems | 8 rows, one upgrade (a row grows twice as fast), the eruption, 8 kept gifts at most | 5 engine rows, 3 payload rows, a tree of 20 to 25, paid achievements, overcharge, skins | Vents, a valve per chamber, one reset |
| Minute 1 | Buy chickens, then a coop | Buy fleas | Open a vent |
| Minute 10 | Erupt, or grow one more row? | Engine or payload? | More vents, or the chamber? |
| Hour 1 | Before walking away: new rows or upgrades? | The same order every run | The same flip every run |
| "Straight up"? | Yes | Yes, once cut down | No, if you lay out pipes |
| Build (my estimate) | One | Two | One with sliders; three or four with pipes |
| On a phone | Volcano on top, rows in a drawer | The same, with two lists | Sliders work; dragging pipes is fiddly |

The **dandelion chain** from the first draft is the one chain without the volcano or the launch. It ranks below it for that reason and is dropped from the table.

**What I'd cut from the two-chain design for "less like nguidle":** the payload chain (launch the chain itself, so there is one list), Pressure as a number, overcharge to 150% with fast decay (a timing test, which Marz ruled out on 2026-12-22), achievements that pay, skins, the endless mode, and all but about eight tree nodes. **Kept from it:** ten things to break from the clouds to the edge of the universe, an ending at about five hours, and its launch: the pause on impact, the camera following the animals up, the flag at the top.

**The factory, honestly.** Marz's liking is fair: stored, routed pressure is a thing to play with, not a wait, so the old rule doesn't block it. But with sliders it is the people version's "who works where" again, and with real pipes it is a factory game.

## The mid-game: does the player become a strategist?

Marz: "decisions about their resources and where to spend them, more of a strageizer rokle". The mid-game starts when Heat can no longer buy everything on show: about minute 15, at the fourth row. I simulated two sensible plans for each design, with no new number or menu.

| Design | The either/or | Plan 1 | Plan 2 | Verdict |
|---|---|---|---|---|
| One chain | Before walking away: new rows, or upgrades? | **Stay:** pour Heat into the top row. At minute 18, 2.2 times more Heat after 5 minutes | **Leave:** double the lower rows. 1.6 times more after 8 hours away | **A real choice at minute 18.** At minutes 30 and 44 new rows win at every length, so it needs tuning to last |
| One chain | Erupt often, or rarely? | Often: 3.8 to 4.5 h to the end | Rarely: 1.8 to 2.8 h | **Sums.** Rarely wins for a player who sits and one who visits |
| Two chains | Heat to engine, or payload? | Engine first, then one switch to payload: fastest in 12 of 12 cases | Payload first: 4 to 14 times slower, or never | **Sums.** One order always wins, even when payload breeds |
| Factory | Where the heat goes | One flip before erupting | Any fixed setting: 64% lower | **Sums.** A routine, unless a second kind of chamber is added, which is a new system |

So only the one chain shows a real choice, and only at one moment of the three I tested (on the settings where the first eruption comes late, at 52 minutes). **The smallest fix, not yet tested:** price the upgrades so "staying or leaving?" has two answers at every row, and let each kept gift be a pick of two for one row (breeds faster, or counts double when launched). Neither adds a number or a menu.

## Pacing

A throwaway simulator with a perfect pretend player, three sittings a day. One chain: first eruption at 15.2 minutes, four in the first hour, the end on day 3 after 3.0 hours at the screen.

- **Too few eruptions.** Four an hour is few for a game about the show (Marz's people-version game had 19 in 24 minutes), and the plan test above says erupting rarely is better still.
- **It breaks late.** From day 2 each visit is one eruption straight away, and Heat reaches 10 with 79 zeros.

Both need tuning in the simulator before any build.

**Ranked by the itch, strategist test included:** 1. one chain, 2. two chains, 3. the factory.

## Marz decides

1. **Which design?**
   - **A. One chain that is also the ammo.** (my pick)
   - B. Two chains, as the other AI wrote it.
   - C. The volcano factory, with sliders.
2. **Where does it live?**
   - **A. Eruption Day's next version, at its own address, with the others kept.** (my pick)
   - B. A new game.
3. **The chain grows while closed, and nothing is done by hand (pillar 4). Allow that?**
   - **A. Yes, for this version, and judge after playing.** (my pick)
   - B. No: keep one job for the hands.
   - C. Play the Big One first, then answer.
