# Hotter (Eruption v4): how to play it

_The latest version: the front page, and `/hotter`. It has its own save. [Why it is built this way](hotter.md). [What the simulator says](balance/hotter.md)._

A volcano can never be hotter than what it is built from. Build better walls, burn bigger things, and when it is hot enough, let go. About an hour and a half to Jupiter, over eight mountains or more.

## The short version

1. **Press the volcano** to stoke it. Each press is a little Heat.
2. **Send something up the road.** Hay first, then a cow, a barn, a village. It walks into the crater and burns, and brings Heat every second. One kind walks at a time, up to ten of it. The next kind burns far better, but costs more Heat than weak walls can hold.
3. **Dig** by pressing what lies at the volcano's foot, and **build a course** with it. Each course lets the volcano get hotter.
4. The **thermometer** on the right is how hot it is. The number beside its top is the most your walls can take. The small tags are what the next fuel costs and when the next material melts. A tag in the striped part is out of reach until the walls are better.
5. From basalt on, blocks are **melted**: it takes Heat, and only works while the volcano is hot enough.
6. **Erupt** when it is hot enough to reach what's next. The button first shows what you lose, what it leaves and what stays. Then you hold it.
7. **Every eruption ends the mountain.** Lava runs down and buries it. What it leaves:
   - **the wreck** of what it broke, which gives you something that comes no other way: iron from the plane, steel from the station, the Moon to burn;
   - **Ash**, which hires diggers. They stay for every mountain after;
   - **Magma**, for the tree. What grows there is never lost;
   - **the old mountain**, under the new one, much quicker to dig than plain ground.
8. It keeps burning and digging while it is closed: the first minute in full, then at half speed, and never past what the walls hold. It never erupts, builds or spends for you.

## Playtest steps

On a phone or a PC, at the front page once it is live. Nothing here needs the test scene.

1. Open https://eruption.marz.gg and press **Play**. Does the first minute tell you what to do without reading much? Your first eruption should come after about 4 minutes.
2. Before you press anything, look at the **thermometer**. Can you tell what it is telling you?
3. When the bar at the top is full, press **Erupt** and read the screen that opens. Is it clear what goes and what stays? Hold the button.
4. Watch the whole eruption. **Does the lava coming down and burying the mountain feel like the idea you had?**
5. Start the second mountain. **Does it feel like a new start or like doing it again?** This is the big question.
6. Around the third mountain, notice whether you ever have to choose: melt something, send something up the road, or save the Heat.
7. Close it for a while and come back. Is what it says right and clear?
8. Press **Feedback → Copy my game log** when you stop, wherever that is, and paste it with your notes.

## Things known to be rough

- The things on the road, the diggers and the wrecks are plain shapes in the woodcut colours.
- There is no music, and the sounds are the other versions' sounds put together in new ways. Nobody has listened to them yet.
- Late in the game, with seven wrecks lying about, the island is crowded, most of all on a phone.
- The simulated players are guesses. A real first game will be slower.

## The test scene

Online at `/?test`, then **Open the test tools** (it has a save of its own). On this PC, `npm run dev` and the same address. Speed, time away, moments to jump to (a new game, just before and just after the first eruption, a forge choice, a late mountain, the end and more), every model, an eruption to scrub, and every number live, with **Save to game** on this PC only ([more](test-bed.md)). `npm run new hotter` packs it into `play/eruption-day-hotter.html`, a file to double-click.
