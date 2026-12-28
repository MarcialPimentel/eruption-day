# Eruption Day: status

Short on purpose (studio standard 5). Decisions live in the GDD Decision Log; pending calls live in the open PRs.

## Milestone

**On indefinite hold since 2026-12-28.** Marz: "I think we're done with this game, I'm going to build city builders or a pure incremental game. Consider this project on indefininte hold". Start no new work here unless Marz reopens it. The site stays up as it is. What Marz's last playthrough showed, and the fixes that were not built, are in [hotter.md](hotter.md#marzs-playthrough-and-where-it-stopped). Everything below is how things stood that day.

**[Sandbox](https://github.com/MarcialPimentel/eruption-day/milestone/2), then a redesign for Steam.** The sandbox game, now kept at `/old`, runs from an empty island to Neptune in plain shapes; [how to test it](test-bed.md). Marz finished it on 2026-12-23 in 48:07, and again in 93:30, and said it "needs a lot of work".

The aim is now a Steam game at about $7 and 6 to 8 hours long, ending with an eruption that crosses the universe and blows up the volcano. Marz has accepted the redesign in [the GDD](GDD.md) and settled its conflicts with earlier decisions (Decision Log). The first game hasn't changed.

**The front page is the latest version**, now Hotter (Eruption v4), since 2026-12-28. Every version is in the [test scene](test-bed.md), at `/?test`, and keeps its own address and save.

**Hotter (Eruption v4)** ([the design](hotter.md), [how to play it](hotter-loop.md)). A volcano can never be hotter than what it is built from, and every eruption is a full reset that leaves something behind. A whole game, to Jupiter. Marz said it will probably be the last major update before this game is scrapped. It is the front page, and at `/hotter`, with its own save ([the simulator's findings](balance/hotter.md)). Marz finished it on 2026-12-28 in 113:25, with 14 eruptions and 8 of 8 broken.

**The Big One** is at `/big` (2026-12-25). The people version, plus one eruption that takes the whole island and starts you again on a bigger mountain with new things to launch. About 30 to 40 minutes, ending at Saturn ([one page](direction.md), [how to play it](big-one.md)). The question for the playtest: does Marz want to press it a second time?

**The people version before it** is at `/people` ([how to play it](coop-loop.md)). Marz finished it on a phone on 2026-12-25 in 23:54, with 19 eruptions ([what they said](GDD.md#being-playtested-now-the-people-version)).

**The one-chain version** ([design](incremental-direction.md)). One chain from a chicken to a black hole, growing while it's closed. It is at `/chain` ([how to play it](chain-loop.md)), with plain stand-in shapes from Town up. The simulator meets 15 of 17 proposed targets ([results](balance/chain.md)). Marz finished it on 2026-12-26 in 298:22, with 84 eruptions.

**Grow the volcano** ([the idea](grow-the-volcano.md), [the design](volcano-design.md)). A sandcastle volcano built up course by course from what you dig and forge, about two hours, ending at Jupiter. It is at `/grow` ([how to play it](grow-loop.md)), with its own save. Marz finished it on 2026-12-26 in 124:46, with 32 eruptions and 4 Big Ones ([what they said](GDD.md#grow-the-volcano-what-marz-said-after-finishing-it)). The simulator's findings, three of them not met, are in [grow.md](balance/grow.md). Three design calls were built as Claude's recommendations on Marz's go-ahead, and Marz can reverse them (Decision Log, 2026-12-26). A rework of where its Heat comes from, "The long walk" ([the proposal](fuel-rework.md)), was tried twice in rules and simulator only and did not hold up; it never reached a page ([PR 57](https://github.com/MarcialPimentel/eruption-day/pull/57)). An outside review came in on 2026-12-27, and the next proposal is ["Hotter"](hotter.md): rare eruptions that reset the mountain, and a fire that can only be as hot as its walls. Nothing of it is built.

**Also kept:** the ash loop at `/ash` ([how to play it](ash-loop.md)), the village version at `/before` and the first game at `/old`. [Changing the front page is one word](deploy.md#go-back-to-the-version-before).

The village version, now at `/before`. Step 0: the Village and the Island in the rules and the simulator ([results](balance/new-game.md)). Step 1: about an hour of it to play, the Village and the first ten minutes of the Island ([how to play it](new-game.md)). Games saved at `/next` carry on there. With it come the carved look, new balance, sound, settings, a title screen, and a Windows app for this PC. It waits on what the front page's playtest says.

## Steam checklist

Steam became the aim on 2026-12-23. Outside scores on 2026-12-24: 3.6 for the `/next` that is online, 4.0 with the look and balance branches, and 4.5 once sound, settings and tap-to-explain were added. No dates have been given. States below include work on branches.

| Item | State | Blocked by |
|---|---|---|
| Core loop and mechanics | Marz finished Hotter (Eruption v4) | On hold |
| Content and longevity | The one chain took Marz about 5 hours; the aim is 6 to 8 hours | The later scales |
| Game feel and feedback | Eruption, breaks and sound are in | Marz playing it |
| Balance and difficulty | Simulator covers the first two scales of the new game; 14 of 15 targets met; the longest stretch with nothing new is about 9 minutes, and the aim is 8 | The later scales |
| Art and visual cohesion | Marz picked the woodcut look (2026-12-24). Steps 1 and 2 of 6 are built: colours, print, lettering, and the land ([plan](pipeline/03b-woodcut.md)) | Steps 3 to 6: people, things, eruption, story |
| Audio | The new game has effects and an island bed ([sound.md](sound.md)), not yet heard by Marz. No music | Marz's ears, and Marz's choice of music |
| UI, onboarding, tutorial | A title screen, settings, and on the front page first steps taught by playing, with How to play behind them | New players trying it |
| Tech and code quality | Tests, release check and a drawing budget | |
| Stability and performance | Saves carry a version and survive new content | Tries on a real phone, a plain laptop and a Steam Deck |
| Steam and platform: desktop build, settings, Steam Deck, achievements, cloud saves | A first Windows app runs on this PC, unsigned ([desktop.md](desktop.md)), with settings. No controller, Steam Deck build, achievements or cloud saves | A certificate or Steam's own signing, and the Steamworks app |
| Store text, capsules, trailer | Not started | Marz's yes to the look |
| Steamworks app and fee | Not started | Marz, by letter |
| Name check | Light search only | Before any store page |
| Price and release date | Aim is about $7; neither is set | Marz, by letter |

## Waivers

None.

## Needs a special playtest

None.

## Open PRs

https://github.com/MarcialPimentel/eruption-day/pulls
