/** Draws the app's icon (desktop/icon.png) from the game's own Magma icon and colors, in a hidden Chrome. Run it again if either changes: npx tsx tools/desktop-icon.ts */
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';

Object.assign(globalThis, { document: { querySelectorAll: () => [], documentElement: { style: { setProperty() {} } } } });
const { look } = await import('../src/next/page/look'), { icon } = await import('../src/next/page/hud/icons');
const vars = Object.entries(look).flatMap(([k, v]) => (typeof v === 'string' ? [`--${k}:${v}`] : [])).join(';');
const browser = await chromium.launch({ channel: 'chrome', headless: true });
try {
  const page = await browser.newPage({ viewport: { width: 512, height: 512 } });
  await page.setContent(`<body style="margin:0;${vars}"><div style="width:512px;height:512px;border-radius:96px;background:${look.sky[1]};display:grid;place-items:center"><style>svg{width:430px;height:430px}</style>${icon('magma', '')}</div>`);
  await page.screenshot({ path: fileURLToPath(new URL('../desktop/icon.png', import.meta.url)), omitBackground: true });
} finally { await browser.close(); }
