# The new game's fonts, pictures, models and sound

Import a file from here and use the address it gives:

```ts
import hut from '../../assets/hut.glb';
```

- Kinds the release accepts: `.woff2`, `.webp`, `.png`, `.jpg`, `.glb`, `.mp3`, `.ogg`.
- At most 5 MB for one file and 25 MB for all of them. `tools/check-release.mjs` holds the limits.
- A file nothing loads fails the check, and so does one the first game (`/old`) loads.
- Marz's one-file copy (`npm run new`) packs them inside itself, so keep them small.
