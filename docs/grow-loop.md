# Grow the volcano: how to play it

_The latest version: the front page, and `/grow`. It has its own save. [Why it is built this way](volcano-design.md). [What the simulator says](balance/grow.md)._

You start with a sandcastle of a volcano. You feed it, dig for it and forge for it, one course at a time, until it can break Jupiter. About two hours.

## The short version

1. **Press the volcano** to stoke it. Each press is a little Heat.
2. **Buy chickens** with Heat. They make Heat, and they are what the volcano throws.
3. **Erupt** when the bar is full. It burns the chickens that fit in the crater and the Heat the walls can hold. The button says what goes in and what it pays before you press.
4. Each thing you break opens something: coops, sand to dig, farms, rock, the forge, the Big One, iron, steel, comet iron.
5. **Dig** by pressing a seam at the volcano's foot. **Build a course** with what you dug: each one fits more chickens and holds more Heat. The walls grow faster than the crater (two courses: 2.4 times the Heat, 1.67 times the chickens), so a bigger volcano wants more Heat behind it. An eruption is one times the other.
6. Eruptions pay **Ash** and leave **hot rocks** to pick up. Ash hires **diggers**, who dig while you're away. With the page shut or hidden for a minute or more, everything grows and digs at half speed; the mountain still rests at full speed. A page left open behind another window is not slowed.
7. From basalt on, blocks are **forged**: ore plus Heat, and only while the volcano is hot enough. Heat is wanted for living things, the forge and the eruption, so you choose.
8. **The Big One** (hold its button) melts the whole volcano into **Magma**. Magma grows the **tree**, which is never lost. You start again with a sandcastle, your diggers and everything already broken.
9. It keeps growing and digging while it is closed. It never erupts, builds or spends for you.

## Playtest steps

On a phone or a PC, at the front page once it is live. Nothing here needs the test scene.

1. **The start.** Does the first minute tell you what to do without reading? You should have chickens and a first eruption in about a minute.
2. **Few things at first.** At the start there is one row and one button. Note the moment it first feels like too much, if it does.
3. **Sand.** After the seagull, press the sand, build your first course, and watch the sandcastle change. Does the Build button's "would reach" tell you whether a course is worth it?
4. **Hot rocks and diggers.** Is picking rocks up and pressing seams something to do, or a chore?
5. **The forge.** After the plane. Did you ever hold Heat back on purpose?
6. **The Big One.** After the sky's edge. Does the sheet say clearly what goes and what stays? Did you want to press it a second time?
7. **The phone.** Is there enough volcano on the page? Close a sheet by tapping its tab again.
8. **Close it** for a while and come back. Is what it says on your return right and clear?
9. **Feedback → Copy my game log** at the end, and paste it with your notes.

## Things known to be rough

- Heat is short about half the time now: the walls take 2.4 times as much Heat for every two courses, and the crater 1.67 times as many chickens. In the simulator the walls are full in 55% of the builder's eruptions (it was 96%). But the forge still takes almost none of the Heat (0.1% of what is spent; the band asks for 15% to 40%), so only two of Heat's three uses compete. A rework of how Heat is made may replace this (`docs/balance/grow.md`).
- Time away is at half speed, and it changes little: coming back from 30 minutes away still breaks 2 things in the first 5 minutes, at any speed down to 40%. What is waiting on return is mostly what was already dug and saved, not what grew.
- A player who only erupts to break something earns no Ash, so hires no diggers and never finishes. Not caused by the tuning; for Marz to decide.
- The pace tool (`sim/grow/pace.ts`) can land far off when a number moves a little: with the two halves of a course at 2.4 and 1.6667 instead of 2.4 and 1.67 it set three materials to its limits. Check its result after any change to the body.
- It can lag after a long time open ([issue 52](https://github.com/MarcialPimentel/eruption-day/issues/52)).

- Two waits are shorter than the one before them (the plane and the sky's edge).
- Holding Heat for pressure is never the quickest plan by itself, and a careless player is not much slower than a careful one. These may need the rules to change after a playtest.
- The digger, the block icons, the dragonfly and Jupiter are plain shapes in the woodcut colours.
- With six seams open, their labels can overlap on a phone.
- There is no music, and the new sounds are the other versions' sounds reused.

## The test scene

Online at `/?test`, then **Open the test tools** (it has a save of its own). On this PC, `npm run dev` and the same address. Speed up to ×100, time away, thirteen moments to jump to, +Heat, Ash, ore and Magma, courses, every model, an eruption to scrub, and every number live, with **Save to game** on this PC only ([more](test-bed.md)). `npm run new grow` packs it into `play/eruption-day-grow.html` to double-click.
