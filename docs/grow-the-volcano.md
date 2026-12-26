# The next version: grow the volcano

_Written 2026-12-26 after Marz finished the one-chain version. The parts in quotes are Marz's. Everything marked **Proposal** is Claude's and is open to change._

**What this page is for:** the brief for whoever designs and builds the next playable version. Read it beside the [one-chain design](incremental-direction.md), the [Decision Log](GDD.md#decision-log), and [the log of Marz's playthrough](playtests/2026-12-26-one-chain-log.txt) (its last 105 minutes).

## The idea

**You start with a sandcastle of a volcano and build it up until it can shatter a planet.** Everything you do is one big chain made of smaller chains and systems, and they feed, need and limit each other.

Marz's words:

> I tink the idea is realyl a chain that is made of sub-systems and other chains. and chains could be inputs and outputs or restraints on other parts of the chain.

> what if we start with a very flat low or even a canyon/crater volcano. The goal is to build it up to be able to 1. fit more things in 2. shoot higher. So the difference from a sandcastle size volcano to a planet sized one. and enough heat/pressure to hit a bug vs enough to shatter a planet.
>
> from there we aren't only building/gorwing the volcano but there could be tiers of volcano durability. so like different materials like sand, rock, maybe different rocks, into metals. Maybe part of what we have as a subsystem is forgin different metals based on different heat and or pressure. So now it's a matter of mining metals to smelt with the volcano to build a better volcano to hit things. That adds more systems, more progression chains. and the whole time the player can actively be doing the actual mining of the things or tending to the volcano. or other things. maybe the decision becomes "vent heat to forge which means not erupting which is the main milestone thing" or maybe it becaomes erupt a lot to get a lot of ash to build up the inferastructure to then be able to progress to things that will help eventually hit the  milestone?

## How the chains connect (Proposal)

| Part | Takes in | Gives out | What holds it back |
|---|---|---|---|
| **Living chain** (chickens, coops, farms and up) | Heat, Ash | Heat, and things to launch | What you can pay for |
| **Mining chain** (by hand first, then helpers, mines, quarries) | Your clicks, Ash | Sand, rock, ores | Better ores need a bigger volcano to reach them |
| **Forge** | Ore, Heat, Pressure | Materials for the volcano | Each metal needs its own Heat and Pressure |
| **The volcano's body** | Materials | **Size** (how much goes in) and **strength** (how much Pressure it takes) | The forge |
| **Pressure** | Heat held in instead of used | Height, and better metals | The volcano's strength |
| **Eruption** | Pressure, and what you load | Ash, and the next thing broken | Size and strength |
| **Big One** | The whole volcano | Magma for the tree | Being worth it |
| **Magma tree** | Magma | Lasting changes to any part above | What you choose |

**The loop this makes:** mine, forge, build the volcano, erupt higher, reach something new, and use it to mine and forge better things.

**The main decision:** Heat is wanted in three places. Spend it to grow, use it to forge, or hold it as Pressure for a bigger eruption.

## What Marz liked, and where it goes

| From | Marz's words | In this version |
|---|---|---|
| The first game | "I liked that the plots of lands had things i needed to do while waiting" | Mining and tending the volcano by hand |
| The Big One | "Iliked the magma tree of decisions and choices. i liked the big one being a prestige system within the game" | Both come back |
| One-chain | "i like the chain and something feeding itno something feeding into something. I like the number going up" | The base of everything |
| One-chain | "I like that players are presented somewhat of a choice between keep or breed" | A choice of two stays, with results you can see |
| One-chain | "there being an end goal (the last thing to break) is enough for me to want to keep playing to completion" | A last thing to break |

## What went wrong in one-chain, and must not happen again

| Marz's words | Cause | What the new version needs |
|---|---|---|
| "because the lower levels were "packed" i couldnt go spend heat on specific things to progress faster" | Only four rows could be bought, on purpose | Everything can be bought at any time. The game shows what is holding you up |
| "i would have levels of keep but would erupt and still lose the things i had" | Each eruption takes at least 12% of a row, and Keep 1 saves 270 at most, whatever you own | Say before an eruption exactly what stays |
| "i would spam eruptions over and over to hit the next keep or breed milestone. Just aimlessly" | A pile ten times bigger paid about 3 more Ash. In the last 105 minutes, 34 of 43 eruptions came within 30 seconds of the one before, and gave 1,255 of 1,649 Ash | A quick repeat isn't worth pressing. The simulator needs a player who spams: the last one never erupted within ten minutes, so it missed this |
| "the lack of a talent tree from magma or otherwise was a miss" | Cut to keep the systems few | The Magma tree |
| "there was a previous concept of the volcano scaling in size as the pal;yer progresses to then zoom in an out of the previous tiers of things which wasnt realyl present" | Never carried over from the GDD | The volcano visibly grows, and you zoom between sizes |
| "there's just notihng for me to do right now" | Jobs and hands-on work were cut; the longest gaps were over 5 minutes | Always something useful for the hands |
| "there wasnt realyl anything "fun" except for seeing the numebrs interact and slowly working its way back up to being fast" | One system, one job | The parts above, opening one at a time |

## Rules to keep to

- **Few systems at the start, more as the volcano grows.** Marz: "avoid having NGUidles's 10 different systems. especially to begin with. Im not against complexity."
- **Allowed and worth trying:** pressure, timing, recipes, and choosing what to hold back (Marz, 2026-12-26).
- **Things getting "full" put Marz off** in the first game. **Proposal:** a limit never stops something growing. It only caps what this eruption can use, and there is always a next step that raises it.
- **Grows while closed, and each new thing takes longer than the last** (Marz, 2026-12-25).
- **Still ruled out:** flinging as the main play, and cards.
- **Milestones:** "I think seagull is good, plane is good, space station good, sky/orbit is good." No glove.
- **Names:** "I also think we dont have to be beholden to the chicken/farm animal motif."
- **Skipping:** a click hurries an eruption, never one that breaks something.
- **Don't tell players they're about to hit a milestone.** They should see it.
- **On a phone,** more volcano and less buying menu.
- **Its own address and its own save.** One-chain stays at `/chain`, and Marz's finished save must survive.
- **The look** is the woodcut style already in the game.

## Questions for the design to answer

1. **What opens when?** Proposal: growing, heat and erupting first; mining and the forge next; Pressure after that; the Big One and the tree last.
2. **What does a normal eruption use up?** Proposal: what you loaded and the Pressure. The volcano stays.
3. **What is the choice of two that replaces Keep or Breed?** Proposal: each time the volcano gains a size, build it wide (fits more) or strong (shoots higher).
4. **Do prices rise the more you buy?** Marz raised it, from Cookie Clicker. Try both in the simulator.
5. **Does any one plan always win?** An earlier two-chain idea failed on this: one buying order won in 12 of 12 simulated cases.
6. **How long is it?** One-chain took Marz 298:22. Proposal: fewer volcano sizes, each one finished, with a real ending.

## How to know it works

- A player who spams eruptions finishes later than one who builds.
- Forging, growing and holding Pressure each win sometimes.
- There is never a stretch where nothing can be bought and there is nothing to do by hand.
- Marz wants to press the Big One a second time.
