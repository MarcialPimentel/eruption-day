# Eruption Day: status

Short on purpose (studio standard 5). Decisions live in the GDD Decision Log; pending calls live in the open PRs.

## Milestone

**[Sandbox](https://github.com/MarcialPimentel/eruption-day/milestone/2), then a redesign for Steam.** The sandbox game runs from an empty island to Neptune in plain shapes; [how to test it](test-bed.md). Marz finished it on 2026-12-23 in 48:07, and again in 93:30, and said it "needs a lot of work".

The aim is now a Steam game at about $7 and 6 to 8 hours long, ending with an eruption that crosses the universe and blows up the volcano. Marz has accepted the redesign in [the GDD](GDD.md) and settled its conflicts with earlier decisions (Decision Log). Today's game hasn't changed.

The new game is built beside today's one. Step 0: the Village and the Island in the rules and the simulator ([results](balance/new-game.md)). Step 1: about an hour of it to play in plain shapes, the Village and the first ten minutes of the Island ([how to play it](new-game.md)). It has its own address, `/next`, labelled as an early version; the front page stays today's game until Marz has played it. Next: Marz plays it and says whether they want a third Big One; then art direction (step 2) and a production run. The pre-production check is done, and its groundwork is in: lasting saves, room for any number of scales, and one file per job.

## Steam checklist

Steam became the aim on 2026-12-23. Nothing is scored yet: the first `/steam-checker` run belongs after step 1 of the GDD's build order. No dates have been given.

| Item | State | Blocked by |
|---|---|---|
| Core loop and mechanics | Redesign accepted, on paper | Steps 0 and 1 |
| Content and longevity | 30 to 90 minutes today; the aim is 6 to 8 hours | The redesign being built |
| Game feel and feedback | Sandbox only | Art direction |
| Balance and difficulty | Simulator covers the first two scales of the new game; 15 of 15 targets met | Step 1, then the later scales |
| Art and visual cohesion | Plain shapes | Art direction, a later stage |
| Audio | The new game has effects and an island bed ([sound.md](sound.md)), not yet heard by Marz. No music | Marz's ears, and Marz's choice of music |
| UI, onboarding, tutorial | Not started | Build 1 |
| Tech and code quality | Not scored | First `/steam-checker` run |
| Stability and performance | Not scored. The new game's saves carry a version and survive new content | Step 3 |
| Steam and platform: desktop build, settings, Steam Deck, achievements, cloud saves | Not started. The game is a browser game today | The desktop wrapper (step 3); keeping the web tech is decided |
| Store text, capsules, trailer | Not started | Art direction |
| Steamworks app and fee | Not started | Marz, by letter |
| Name check | Light search only | Before any store page |
| Price and release date | Aim is about $7; neither is set | Marz, by letter |

## Waivers

None.

## Needs a special playtest

None.

## Open PRs

https://github.com/MarcialPimentel/eruption-day/pulls
