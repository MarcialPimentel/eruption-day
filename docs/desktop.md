# The Windows app

The new game in its own window, for Steam later. It's for this PC only: nothing here signs, uploads or publishes it. It holds the front page only, whichever version that is, and not the others or the test scene.

## Try it

1. Build it (below), then open the folder `desktop\release\win-unpacked`.
2. Double-click **Eruption Day.exe**. It fills the screen.
3. **F11** or **Alt+Enter** switches between full screen and a window. So does **Settings > Full screen**. The app remembers.
4. **Quit** on the title screen, or **Settings > Quit the game**, closes it and saves. The window's X does the same.

Windows may warn about an unknown publisher, because the app isn't signed.

Everything works without internet except Feedback, which says so and keeps the note so it can be sent later. Minimised, the game rests and goes quiet, like a hidden browser tab.

## Where the save is

`%APPDATA%\Eruption Day\save.json` holds the game, any games kept aside, and the settings. It's written every 2 seconds and on closing. A save file that can't be read is put aside as `save.broken-….json`, and the app falls back to its own second copy. The app's save and a browser's are separate.

`window.json` beside it remembers full screen.

## Building it

```
cd desktop
npm ci
cd ..
npm run app
```

The first two lines are only needed once. The packages live in `desktop/package.json`, apart from the game's own, so the website's install and deploy don't change. The result is about 320 MB in `desktop/release/win-unpacked/`, and isn't in git.

## Checking it

`npm run walk:app` runs the real app with no window and no sound, on a scratch save, against a server on this PC. It plants, sends a note, quits, reopens at once, goes offline, and brings a game back from only the save file and from a damaged one.

A hidden run (`ERUPTION_HIDDEN=1`) has no feedback server unless it names one, so a test note can't reach the real inbox. `ERUPTION_DATA` picks another save folder, and `ERUPTION_SERVER` another server.

**Not checked:** full screen itself, and switching in and out of it. Nothing was allowed on screen, so that needs a person.

## Files

- `desktop/main.cjs`: the window, the game's files, the save file, Quit
- `desktop/preload.cjs`: the four things the page may ask for (typed as `Desktop` in `src/next/page/settings.ts`; `desktop` there is null in a browser)
- `desktop/files.cjs`: reading and writing files
- `tools/desktop-icon.ts`: draws `desktop/icon.png` from the game's own Magma icon

## Not done yet

Signing, an installer, a Steam build, achievements, cloud saves, a controller, and a Steam Deck build.
