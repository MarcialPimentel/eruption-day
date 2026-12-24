// npm run pack: builds the game, then the Windows app into desktop/release/win-unpacked/. Signs, uploads and downloads nothing.
import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const here = fileURLToPath(new URL('.', import.meta.url)), game = fileURLToPath(new URL('..', import.meta.url));
const run = (cmd, cwd, env = {}) => execSync(cmd, { cwd, stdio: 'inherit', env: { ...process.env, ...env } }), ask = (cmd) => execSync(cmd, { cwd: game }).toString().trim();
// Feedback notes carry this, so a note from the app can be told from one from the website. A + means uncommitted files.
run('npm run build', game, { VITE_BUILD_ID: `${ask('git rev-parse --short=7 HEAD')}${ask('git status --porcelain') ? '+' : ''} app` });
run('npx --no-install electron-builder --win --dir --publish never', here, { CSC_IDENTITY_AUTO_DISCOVERY: 'false' });
