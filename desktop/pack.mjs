// npm run pack: builds the game, then the Windows app into desktop/release/win-unpacked/. Signs and uploads nothing.
import { execSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const here = fileURLToPath(new URL('.', import.meta.url)), game = fileURLToPath(new URL('..', import.meta.url));
const run = (cmd, cwd, env = {}) => execSync(cmd, { cwd, stdio: 'inherit', env: { ...process.env, ...env } }), ask = (cmd) => execSync(cmd, { cwd: game }).toString().trim();
// npm ci doesn't unpack Electron itself. This does, from this PC's cache; it downloads only if the cache doesn't have it.
if (!existsSync(`${here}node_modules/electron/dist/electron.exe`)) run('node node_modules/electron/install.js', here);
// Feedback notes carry this, so a note from the app can be told from one from the website. A + means uncommitted files.
run('npm run build', game, { VITE_BUILD_ID: `${ask('git rev-parse --short=7 HEAD')}${ask('git status --porcelain') ? '+' : ''} app` });
run('npx --no-install electron-builder --win --dir --publish never', here, { CSC_IDENTITY_AUTO_DISCOVERY: 'false' });
