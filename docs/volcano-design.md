# Grow the volcano: the design

_Written 2026-12-26 by Claude for the build at `/grow`. It answers [the brief](grow-the-volcano.md). Marz's words are in quotes. Everything else is a proposal Marz can change, and every number is a starting point ([what the simulator says](balance/grow.md))._

## In one line

**You start with a sandcastle of a volcano. You feed it, dig for it and forge for it, one course at a time, until it can shatter Jupiter.**

## What was compared

| | What it did well | What went wrong |
|---|---|---|
| **The first game** (`/old`) | "the plots of lands had things i needed to do while waiting" | Lots "getting full" |
| **The Big One** (front page) | "the magma tree of decisions and choices", "the big one being a prestige system within the game" | 30 to 40 minutes, then nothing |
| **One chain** (`/chain`, [design](incremental-direction.md)) | "something feeding itno something feeding into something", "the number going up", a choice of two, a last thing to break | Packed rows couldn't be bought. Keep was unclear. Ash rewarded spamming. No tree, no growing volcano, nothing for the hands |
| **The brief** ([grow-the-volcano.md](grow-the-volcano.md)) | Marz's idea: "a chain that is made of sub-systems and other chains", build the volcano up through sand, rock and metals | Its table left Pressure as a separate number and the choice of two per size, not per course |

Where this design goes past the brief:
- **Pressure isn't a new number.** It is the Heat you didn't spend. So "spend it, forge with it or hold it" is one decision made with one number, at every eruption.
- **The choice of two is every course,** about 60 times a game, and it shows in the mountain's shape.
- **An eruption takes only chickens and Heat.** Nothing you built is ever lost to an ordinary one.
- **Prices rise.** Marz raised it ("prices that incrase the more you buy"). The simulator tried both: with prices that never rise, Heat ran away from everything else within 40 minutes.

From the reference library: the **Architecture Effects** entry (a building that assembles piece by piece on one slider) is the model for how a course goes on. Nothing else there fits this version.

## The parts, and how they feed, need and limit each other

| Part | Takes in | Gives out | Held back by |
|---|---|---|---|
| **Living chain:** Chicken ← Coop ← Farm ← Village ← Town ← City | Heat | Chickens make Heat. Every other row makes the row under it | Prices that rise with each one bought |
| **Your hands** | Presses | Heat from the volcano, sand and ore from a seam, Ash from hot rocks | Nothing. Always there |
| **Digging chain:** Digger ← Crew ← Mine ← Quarry | Ash | Every open seam at once, harder ones slower | Ash, so eruptions |
| **Forge** | Ore, Heat, sometimes Ash | Blocks | The mountain must be holding enough Heat to melt that material |
| **The volcano's body** | Sand, rock, blocks | Every course makes the crater fit more and the walls hold more. Two courses: 1.67 times the chickens and 2.4 times the Heat, so an eruption is still about 4 times as hard, and Heat is the short thing more often the bigger it gets (tuned 2026-12-27; until then two courses doubled both). (Until 2026-12-27 each course was wide or tall: Marz dropped the choice, Decision Log) | Ten courses of each material, in order. The next material opens by breaking something |
| **Pressure** | Heat you hold | Height | What the walls hold |
| **Eruption** | The chickens that fit, and the Heat the walls hold | Ash, hot rocks, and the next thing broken | The crater and the walls |
| **Big One** | Everything alive, and the mountain | Magma | How big you built it |
| **Magma tree** | Magma | Lasting changes to every part above | What you choose |

**The loop:** feed, erupt for Ash, hire diggers, build, erupt higher, break something, and use what it opens.

**The decision:** Heat is wanted in three places. Buy living things (more Heat later), forge (a bigger mountain), or hold it (a higher eruption and more Ash now).

## What opens when

Few things at the start. Each thing you break opens one or two more, and nothing ever shuts again.

| Break | It opens |
|---|---|
| (start) | The volcano, chickens, Erupt |
| Dragonfly, 2 m | Coops |
| Seagull, 30 m | Sand, building in courses, the first Digger |
| Kite, 150 m | Farms |
| Clouds, 2 km | Rock, Dig crews |
| Plane, 11 km | Villages, the Forge (basalt: rock and Heat) |
| The sky's edge, 100 km | The Big One, the Magma tree |
| Space station | Iron, Towns, Mines |
| The Moon | Steel (iron, Ash and Heat), Cities |
| A comet | Comet iron (it falls where the comet broke), Quarries |
| Jupiter | The end |

No glove. Seagull, plane, space station and the sky's edge are all in.

## The player's decisions

- **Every eruption:** now, or hold for more Heat behind it? The mountain needs time to gather itself after each one (45 seconds for sand, longer for bigger ones), and an eruption before that pays almost no Ash.
- ~~**Every course:** wide or tall?~~ Dropped on 2026-12-27. In Marz's run the crater and the walls were both full in 29 of 32 eruptions, so the choice changed nothing.
- **Every pile of Heat:** living things, the forge, or pressure.
- **Every pile of Ash:** more diggers, or keep it for steel.
- **The Big One:** now, for the Magma this mountain is worth, or after a few more courses? Each course is worth more than the last.
- **The tree:** four branches (living things, hands and digging, forge and body, Ash and pressure). The first Big One pays for about two of the four first branches.

## Work for the hands

- **Press the volcano** to stoke it: a little Heat, and more the more your chickens make.
- **Press a seam** to dig it. You choose which: sand, rock or ore.
- **Pick up hot rocks** after an eruption. Each is worth some of that eruption's Ash.
- Later, the tree can hand stoking and digging over (pillar 4: by hand, then hand it off).

A press during an eruption hurries it, but never one that breaks something.

## The volcano's growth, and the zoom

- Every course is drawn on the mountain in its material. Its foot and its height grow by turns.
- The camera pulls back as it grows. Each material is a size of its own: sandcastle, rock pile, basalt cone, iron peak, steel mountain, comet-iron giant.
- **Zoom in and out** with the wheel, a pinch, or the two buttons. Zoomed in, the first sandcastle and its chickens are still there at the foot.

## What an eruption takes, said before you press

The Erupt button's card says it in numbers: what goes in (chickens and Heat), what it pays (Ash), and that everything else stays. The Big One's card lists what goes and what stays the same way, and has to be held.

## The Big One and the tree

- **Goes in:** every living thing, all Heat, Ash, everything dug and forged, and the mountain.
- **Stays:** Magma, the tree, your diggers, and everything broken. (Marz chose "Magma, people and sky" for the last Big One. The diggers are the people here.)
- **Magma** goes by how many courses the mountain had, so it is always shown on the mountain's card and never a surprise.
- It throws four times what the crater fits and the walls hold, so it can break the next thing itself.
- **The tree:** 14 branches, each bought once.

| Branch | First | Then | Then |
|---|---|---|---|
| Living | Hot hens: chickens make 4 times the Heat | Hatcheries: every row makes 3 times as much | Old nests: start each mountain with 5 of every living row |
| Hands and digging | Sharp picks: presses count 8 times | Deep seams: diggers bring up 5 times as much | Sappers: a seam digs itself |
| Forge and body | Bellows: forging takes a quarter of the Heat | Masons: a course takes a quarter of the blocks | Bedrock: the bare mountain fits and holds 16 times as much. Then Core: all living things make 10 times as much |
| Ash and pressure | Ashfall: 4 times the Ash | Thick walls: hold 4 times. Deep crater: fits 4 times | Stokers: the volcano stokes itself |

## The ending

Jupiter is the last thing in the sky. Breaking it takes a mountain of comet iron and most of the tree. The ending shows the time played, eruptions, Big Ones and the mountain's final shape, and asks for notes.

## Why each part is there

| Marz said | What answers it |
|---|---|
| "because the lower levels were "packed" i couldnt go spend heat on specific things" | Every row is on the list for good. A line under the goal says what is holding the next eruption back: chickens, Heat, the crater or the walls |
| "i would have levels of keep but would erupt and still lose the things i had" | An eruption takes chickens and Heat only, and the card says how many |
| "i would spam eruptions over and over ... Just aimlessly" | Ash goes by how hard the eruption goes and how long the mountain rested. In the simulator the spammer never finishes |
| "the lack of a talent tree from magma or otherwise was a miss" | The Magma tree, 14 branches |
| "the volcano scaling in size ... to then zoom in an out of the previous tiers" | Six sizes, a camera that pulls back, and a zoom |
| "there's just notihng for me to do right now" | Stoking, digging and hot rocks. The simulator's longest stretch with nothing to buy is about 5 minutes |
| "I like that players are presented somewhat of a choice between keep or breed" | Wide or tall, every course. Dropped on 2026-12-27: it wasn't a real choice. A real one is still owed |
| "vent heat to forge which means not erupting" | Forging spends the same Heat that would be pressure, and only works while the mountain is hot enough |
| "erupt a lot to get a lot of ash to build up the inferastructure" | Ash hires diggers, and nothing else does |
| "avoid having NGUidles's 10 different systems. especially to begin with" | Three things on screen at the start. The rest open one at a time |
| "The mobile ... needs less focus for the menu of buying and more on the volcano" | The volcano has the page. Four tabs at the bottom open low sheets |

## What the simulator says ([all of it](balance/grow.md))

- A player who builds finishes in about 1 hour 45. A spammer doesn't finish in a day at the screen.
- Building evenly is quickest for someone who never leaves. Forging is quickest for someone who drops in three times a day.
- Never setting off a Big One stops at the comet.
- Pressing nothing by hand costs about 20% more time, so hands help but aren't a chore you can't skip.
- **Not met yet:** two waits are shorter than the one before them (the plane and the sky's edge), holding pressure is never the quickest plan on its own, and a careless player is not much slower than a careful one. The first is numbers. The other two may need the rules to change after Marz has played.

## Decisions for Marz

1. **What an ordinary eruption takes.** Built: only the chickens that fit and the Heat behind them. The other way is one-chain's, where it takes everything and you climb back.
2. **The theme.** Built: chickens, coops and farms feed a mountain of sand, rock and iron, because the art is there. Marz said "we dont have to be beholden to the chicken/farm animal motif".
3. **The length and the end.** Built: about two hours, ending at Jupiter. The Steam aim is 6 to 8 hours, which would come from more sizes after this one plays well.
