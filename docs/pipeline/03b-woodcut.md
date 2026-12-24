# Art direction, second pass: Volcanic Brutalism

**Status: Marz said yes on 2026-12-24.** It replaces the [carved island](03-art.md). What was decided is under [Decided](#decided) and in the [GDD's Decision Log](../GDD.md). The game changes one step at a time, by the [build plan](#build-plan).

Marz's words: "The color schemes are good, the models are really rough. I want a stylized look but its fine and flat for now", and "Volcanic Brutalism should look like a colored woodcut print brought to life, rather than a conventional cartoon with a rough texture applied to it."

## See it

**Play it:** double-click [docs/art/woodcut-mockup.html](../art/woodcut-mockup.html). No server, no internet. It has no rules and no save, and every number is made up.

1. Press **Play**, then **Erupt!** The bird gets hit, and people duck, then cheer.
2. Press **Erupt!** twice more without planting. The height stays the same, so they get bored and turn their backs.
3. Press **The Big One**. The village comes back painted. Do it again and it wakes up.
4. Plant from the tray or tap a plot. Corn grows; a chair is knocked together from planks.
5. **Try the look** switches faces, print strength, camera height and story stage. **The people** shows all three stages side by side.

| | |
|---|---|
| ![](../art/woodcut/0-title.jpg) Title | ![](../art/woodcut/1-carved.jpg) Carved |
| ![](../art/woodcut/2-painted.jpg) Painted | ![](../art/woodcut/3-awake.jpg) Awake |
| ![](../art/woodcut/6-the-bird.jpg) The first target | ![](../art/woodcut/12-bored.jpg) They have seen this one |
| ![](../art/woodcut/8-night.jpg) Night | ![](../art/woodcut/10-people.jpg) The people |

## The look in five rules

1. **Black comes first.** Shapes are cut out of solid black. There is no soft shading: light is opened up with wedge-shaped knife strokes.
2. **The plates miss.** Colour sits a little off the black, and paper shows in the gap.
3. **Straight cuts, never curves.** Every edge is chipped and uneven.
4. **Red is heat.** Red and orange belong to the volcano and to what it has touched. In an eruption the whole island changes temperature in slabs, while people and thrown things keep their cool colours, so you can see what you fired.
5. **Movement is stepped.** Figures change pose a few times a second, like a flick book of prints. Only the camera is smooth.

**Colours:** the ten in Marz's note, unchanged, plus paper `#EADFC0` from the board, two stone greys, a leaf green, wood, and the yellow-green that means "ripe". All in [theme.ts](../../src/art/woodcut/theme.ts). A test keeps menu text at 4.5 to 1 and red off everything cool.

**Letters:** the game's own cut capitals, drawn in code. Titles, buttons and numbers need no font file.

## The island's people

Marz asked for a fictional, distinct culture with no regional names.

- **They are made of the mountain.** Not people in costume: stone folk, cut from the volcano, who slowly remember being alive. That gives the three stages a reason.
- **Everyone wears a small volcano.** The hat is a crater. When they wake, it goes off.
- **One sign,** invented for this game: a mountain with its top open and three strokes leaving it.
- **The Grumblers** are two stone heads with crater tops at the mountain's foot. They light up when it blows.

| Stage | People and buildings | When (proposed) |
|---|---|---|
| Carved | One grey-green, no ornament | The start |
| Painted | Bone and teal bands, stepped collars | After the first Big One |
| Awake | Vivid jade, glowing cracks, lit hats | After the third Big One |

**Kept from the inspiration:** heavy stone, stepped bases, bold bands, big silhouettes.

**Left out of the board on purpose:** the curled spiral, which is close to the Māori koru; the long stone heads, close to the moai of Rapa Nui; the feather headdress, close to a Plains war bonnet; body tattoos; and red skin. These belong to living peoples, and changing the names would not change that. Red skin also breaks rule 4.

## How it differs from the neighbours

| Game | Its look | This one |
|---|---|---|
| Papercut | Cut-paper puppets, thin ink outlines, cream room, red inside paper | Solid black masses, no outlines, jungle and sea, red is heat |
| Sunk Cost | Fine crosshatching on near-black blue | Few, wide knife strokes; bright jade day |
| Skitter | Cartoon night, indigo and orange | Print, not cartoon |

The night menus are jungle green, not black. Day is the main set.

**From the reference library:** Reference to Game, for its advice to match the look in one small scene first, and Architecture Effects for huts assembling (step 5). Nothing was installed, copied or downloaded.

## How it works

Same tools as today: TypeScript, Vite, three.js. No new packages.

- **Figures are flat cut shapes** that turn to face the camera ([cuts.ts](../../src/art/woodcut/cuts.ts)). Each is drawn once and is also its own menu icon.
- **Land, sea, sky, fire and mountain** are cut by their own shaders. The rings on the volcano (note 14) are gone.
- **One print pass** over the picture adds the missed plates, broken lines and heat ([plates.ts](../../src/art/woodcut/plates.ts)).

Speed is in [measured.md](../art/woodcut/measured.md): inside every limit in `limits.json` on this PC.

## Build plan

Each step is its own PR, playable at the end, and safe to stop after. The playtest fixes, which touch the same files, landed first (PRs 28 and 29).

| Step | What changes in the game | Mostly in |
|---|---|---|
| 1. The press (built) | Colours, cut letters, print pass between Clean and Printed, a "Clean picture" choice in Settings, and a print strength slider in the test panel. Today's models stay, so it looks half-done | `look.ts`, `world/`, `style.css` |
| 2. The land (built) | Mountain, sea, sky, jungle, beach, night | `world/land`, `sea`, `sky`, `light` |
| 3. The people | Stone folk, the chief, huts, the Grumblers; reactions, boredom included (note 19) | `world/models`, `village` |
| 4. What you throw | All nine things, their icons, and the sky's targets, starting with a bird (note 6). Living things grow; made things get built (note 30) | `world/models`, `targets`, `hud/icons` |
| 5. The eruption | Fire column, heat slabs, crowd in flat shapes, camera drop; huts assemble | `world/fire`, `crowd`, `camera` |
| 6. The story | Carved to Painted to Awake; title screen; progress pictures | `village`, `title` |

**Step 1 in the game:** [village](../art/woodcut/step-1-village.jpg), [title](../art/woodcut/step-1-title.jpg), [phone](../art/woodcut/step-1-phone.jpg). The old models are still under the print.

**Step 2 in the game:** [village](../art/woodcut/step-2-village.jpg), [night](../art/woodcut/step-2-night.jpg), [phone](../art/woodcut/step-2-phone.jpg). The land, sea, sky and jungle are new; people, huts and things to throw are still the old ones.

**For step 3:** players will start with no villagers (Marz, 2026-12-24), so the village has to look right with nobody hired. Ducking and cheering at a new best, and boredom at the same height, are built here and change no numbers.

**Marz plays after step 3.** That is the first point where it looks like the mock-up, and the cheapest place to change course.

## What would change in the docs

These Decision Log rows are replaced by newer ones:

| Was (proxy calls, 2026-12-24) | Now |
|---|---|
| The look is a carved island | Volcanic Brutalism, a woodcut print |
| No faces or masks; villagers are carved pegs | Faces on people and the Grumblers; still no real people's designs |
| Title font is Lilita One | The game's own cut capitals. Nunito stays the pick for reading text |

Staying as they are: ripe is yellow-green, night lanterns are cool, the camera follows the fire, the crowd limits.

## Decided

Marz, after playing the mock-up on 2026-12-24: "It looks really really good as far as the animation and vibe", "i like the zoom and i like the art direction a lot. Let's proceed with this new version". On print strength: "a mix between clean and printed would be good, and an option to just keep clean in the options".

So print strength is **halfway between Clean and Printed, with Clean as a choice in Settings**. He named the direction and the camera too. He didn't name 2, 3, 4, 5 or 7 one by one: A stands there because it is what the version he said to go ahead with shows, and he can change any of them.

What was asked:

1. **Direction.** **A: this woodcut look replaces the carved island.** B: keep today's 3D style and only improve the models.
2. **Faces.** **A: yes, on people and the Grumblers.** Reactions need them. B: none, as the proxy call says today.
3. **Who they are.** **A: stone folk, an invented culture.** B: human islanders as on the board. That sits close to real peoples, so I would want an adviser first.
4. **Red on people.** **A: only once they wake, and only as fire.** B: red bodies, as on the board.
5. **When the art changes.** **A: Painted after the first Big One, Awake after the third.** Marz's run had four, so players would see all three. B: one stage for each new scale, which is slower.
6. **Camera.** **A: a little lower than today, dropping further when it erupts.** B: today's height. Plots are clearest there, but the crater is off the top.
7. **Letters.** **A: the cut capitals.** B: Lilita One, which is a download.
8. **Print strength.** A was Printed, B Clean or Rough. **Marz: between Clean and Printed,** with Clean in Settings.

## Not checked

- **A real phone, a plain laptop or a Steam Deck.** Phone pictures are this PC pretending.
- **A full crowd.** The mock-up throws up to 200 things; the game allows 1,500.
- **Nine plots and a full tray.** The mock-up has six and four.
- **Space.** How the later scales look as prints is not designed.
- **Small figures on a phone** are readable as shapes, but faces are hard to make out at that size.
