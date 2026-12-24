# Eruption Day: status

Short on purpose (studio standard 5). Decisions live in the GDD Decision Log; pending calls live in the open PRs.

## Milestone

**[Sandbox](https://github.com/MarcialPimentel/eruption-day/milestone/2), then a redesign for Steam.** The sandbox game, now kept at `/old`, runs from an empty island to Neptune in plain shapes; [how to test it](test-bed.md). Marz finished it on 2026-12-23 in 48:07, and again in 93:30, and said it "needs a lot of work".

The aim is now a Steam game at about $7 and 6 to 8 hours long, ending with an eruption that crosses the universe and blows up the volcano. Marz has accepted the redesign in [the GDD](GDD.md) and settled its conflicts with earlier decisions (Decision Log). The first game hasn't changed.

The new game is the front page (Marz, 2026-12-24). Step 0: the Village and the Island in the rules and the simulator ([results](balance/new-game.md)). Step 1: about an hour of it to play, the Village and the first ten minutes of the Island ([how to play it](new-game.md)). It still says Early version in the corner. `/next` goes to the front page, and games saved there carry on. With it come the carved look, new balance, sound, settings, a title screen, and a Windows app for this PC. Next: Marz plays it and says whether they want a third Big One.

## Steam checklist

Steam became the aim on 2026-12-23. Outside scores on 2026-12-24: 3.6 for the `/next` that is online, 4.0 with the look and balance branches, and 4.5 once sound, settings and tap-to-explain were added. No dates have been given. States below include work on branches.

| Item | State | Blocked by |
|---|---|---|
| Core loop and mechanics | The first hour is playable | Marz playing it |
| Content and longevity | About an hour; the aim is 6 to 8 hours | The later scales |
| Game feel and feedback | Eruption, breaks and sound are in | Marz playing it |
| Balance and difficulty | Simulator covers the first two scales of the new game; 14 of 15 targets met; the longest stretch with nothing new is about 9.5 minutes, and the aim is 8 | The later scales |
| Art and visual cohesion | Marz picked the woodcut look (2026-12-24). Step 1 of 6 is built: colours, print and lettering, on the old models ([plan](pipeline/03b-woodcut.md)) | Steps 2 to 6: land, people, things, eruption, story |
| Audio | The new game has effects and an island bed ([sound.md](sound.md)), not yet heard by Marz. No music | Marz's ears, and Marz's choice of music |
| UI, onboarding, tutorial | A title screen, hints, settings, and upgrades that explain themselves. No full tutorial | The tutorial |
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
