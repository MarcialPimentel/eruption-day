# Putting Eruption Day online

Eruption Day runs as one small container on the **hub**, the shared server that runs the other browser games. Its address is **https://eruption.marz.gg**.

The game runs in the player's browser and saves there. The server only hands out the page, says which build is live, and keeps players' notes. A deploy interrupts nobody: players get the new build the next time they open the page.

**The order.** Steps 1 to 3 are done once, before the first deploy. After that, every pull request merged into main goes live by itself in a few minutes.

| Step | What | Who | Done |
|---|---|---|---|
| 1 | Two GitHub secrets | Marz | Yes, 2026-12-23 |
| 2 | The web address (DNS record) | Marz | Yes, 2026-12-23 |
| 3 | Add the game to the hub, on Marz's yes | Studio Head | |
| 4 | Merge into main: the first deploy starts the game, and it's public | Marz's "merge" | |
| 5 | Check the live site, then copy the hub change into the hub repo | Studio Head | |

If a step is missing when a deploy runs, the run turns red and names it. Nothing on the server changes. Do the step, then run Deploy again.

The server's address and keys are **not** in this repo. They're in Marz's private hosting notes. Where this page says `<server IP>`, use the one from there.

## 1. Two GitHub secrets (done 2026-12-23)
These let GitHub switch the server to each new build. They're the same two values the other games use.

1. Open https://github.com/MarcialPimentel/eruption-day/settings/secrets/actions.
2. Click **New repository secret**. Name: `DROPLET_HOST`. Secret: the server IP. Click **Add secret**.
3. Click **New repository secret** again. Name: `DROPLET_SSH_KEY`. Secret: the whole private deploy key:
   - In File Explorer, go to `C:\Users\marci\.ssh`.
   - Right-click **hormigas-deploy** (the one *without* `.pub`), then **Open with**, then **Notepad**.
   - Press `Ctrl+A`, then `Ctrl+C`, and paste it into the box, including the `-----BEGIN` and `-----END` lines.
   - Click **Add secret** and close Notepad without saving.

## 2. The web address (done 2026-12-23)
1. In SiteGround, open **Site Tools**, then **Domain**, then **DNS Zone Editor**.
2. Choose the **A** record type. Name: `eruption`. Points to: the server IP. Leave TTL as it is.
3. Click **Create**. Don't touch the `*.marz.gg` record.

It can take a few minutes to start working.

## 3. Add the game to the hub (Studio Head)
Check first that the server has room (the hosting spec says how).

The script adds the container's entry, its storage, its web address and a private inbox key. It checks everything, and if anything fails it puts the hub's files back as they were. It only reloads Caddy, so the other games stay online. It's safe to run twice, and it never shows the key. It doesn't start the game: the first deploy does. Until then the address shows an error.

From the `eruption-day` folder:

```powershell
scp deploy/hub/add-to-hub.sh deploy@<server IP>:/opt/hub/add-eruption-day.sh
```

```powershell
ssh deploy@<server IP> "bash /opt/hub/add-eruption-day.sh"
```

It ends by checking that https://eruption.marz.gg answers with a real certificate, which can take two minutes. It should end with **Done.** If it says **NOT DONE**, the files are in place but the address isn't answering yet: do what it says, then run it again.

## 4. Deploy
1. Merge into main. If a deploy ran before steps 1 to 3 were done, open https://github.com/MarcialPimentel/eruption-day/actions, click **Deploy**, then **Run workflow**, then the green **Run workflow** button.
2. **check** runs, then **Deploy**. Both should turn green. If a new build doesn't start properly, the server goes back to the one before by itself and the run turns red.
3. Several merges close together are fine: each automatic deploy takes the newest version on main that passed **check**, and never replaces a newer one. A run that has nothing to do turns green and says so.

## 5. Check it's live
1. Open https://eruption.marz.gg/healthz. The build should match the first 7 characters of the newest commit on main.
2. Open https://eruption.marz.gg, buy a coop, erupt, and send a test note with **Feedback**. Read it in the inbox (below).
3. Check that the other games still open.
4. Copy the new service, volume and Caddy block into the hub repo in a pull request.

## Go back to the version before

Saves are separate, so going back loses nobody's game.

- **Just to play it:** press **Last version** on the title screen, or open https://eruption.marz.gg/people. The ash loop is at https://eruption.marz.gg/ash, and the village version is at https://eruption.marz.gg/before.
- **To make the people version the front page again:** tell Claude "put the people version back". It means undoing the pull request titled "The Big One". Saves at both addresses stay where they are.
- **To make the ash loop the front page again:** tell Claude "put the ash version back", or do it yourself. Open [the pull request that added the people version](https://github.com/MarcialPimentel/eruption-day/pull/35), scroll to the bottom, click **Revert**, then **Create pull request**, then merge that one. It goes live by itself in a few minutes.

## What the live site serves
Only these. Anything else goes to the game or says "not found".

| Address | What it is |
|---|---|
| `/` and `/assets/…` | The Big One, with its fonts, pictures and sound |
| `/grow` | Growing the volcano, being tried out, with its own save. Search engines are asked to skip it |
| `/chain` | The one-chain version, being tried out, with its own save. Search engines are asked to skip it |
| `/people` | The people version it replaced, with its own save. Search engines are asked to skip it |
| `/ash` | The ash loop before that, with its own save. Search engines are asked to skip it |
| `/before` | The village version before that, with its own save. Search engines are asked to skip it |
| `/old` | The first game, with its own save. The front page doesn't link to it, and search engines are asked to skip it |
| `/next` | Where the new game was before it became the front page. It goes to `/`, and a game saved there is still there |
| `/healthz` | Which build is live |
| `/api/feedback` | Takes a player's note. It can't be read here |
| `/feedback-inbox` | Marz's inbox, shut without the key |

The test scene, the systems page, the docs and the source aren't in the build. The versions are built separately. The first game shares no files with the others, so it doesn't change when they do. `npm run build` fails if a version is missing or touches another's save, or if the test scene, the systems page or any unexpected file gets in, and the tests ask the server for them and check they're refused.

## Read players' notes
1. Get the key once, and keep it in a password manager:

   ```powershell
   ssh deploy@<server IP> "grep ERUPTION_DAY_FEEDBACK_KEY /opt/hub/.env"
   ```

2. Open **https://eruption.marz.gg/feedback-inbox**, paste the part after `=`, and click **Open**. The browser stays signed in for 30 days; **Lock** signs it out.
3. Newest notes come first, each with what was happening in the game. **Mark handled** hides a note; **Show handled too** brings it back.

Notes are kept on the `eruption-day-data` volume, so deploys don't lose them. The hub's nightly backup doesn't cover this file.

## Go back to an earlier build
Open https://github.com/MarcialPimentel/eruption-day/actions, click **Deploy**, then **Run workflow**, paste the first 7 characters of an older commit from main, and click **Run workflow**. Only commits from after this page was added can be used.

## Try the live version on this PC
```powershell
npm run build
```

```powershell
npm start
```

Then open http://localhost:8080. While developing (`npm run dev`), notes are kept in `data/` on this PC, and the inbox's key is `dev`.
