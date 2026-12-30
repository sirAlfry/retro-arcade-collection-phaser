/**
 * Smoke test nel browser: apre il gioco in Chromium (senza finestra), entra
 * in ognuno dei 9 giochi dal launcher, "gioca" qualche secondo con input
 * simulati, apre il menu di pausa e torna al launcher. Fallisce se nella
 * console compare anche un solo errore.
 *
 *   npm run test:smoke                 # verifica
 *   npm run test:smoke -- --en         # la stessa verifica in inglese
 *   npm run screenshots                # verifica + salva le immagini in docs/screenshots
 *
 * Requisiti (una volta sola):
 *   npm install --save-dev playwright
 *   npx playwright install chromium
 * Guida: https://playwright.dev/docs/intro
 */
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';

const require = createRequire(import.meta.url);
let chromium;
try {
  ({ chromium } = require('playwright'));
} catch {
  console.error('Playwright non è installato. Esegui:\n  npm install --save-dev playwright\n  npx playwright install chromium');
  process.exit(2);
}

const ROOT = path.resolve(fileURLToPath(new URL('../..', import.meta.url)));
const SHOTS = process.argv.includes('--shots');
const LOCALE = process.argv.includes('--en') ? 'en-US' : 'it-IT';   // il gioco segue la lingua del browser
const SHOT_DIR = path.join(ROOT, 'docs', 'screenshots');
const TYPES = {
  '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json',
  '.png': 'image/png', '.svg': 'image/svg+xml', '.ico': 'image/x-icon',
};

// ─── server statico minimo (niente dipendenze) ───────────────────────────────
function serve() {
  const server = http.createServer((req, res) => {
    const url = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    const file = path.join(ROOT, url === '/' ? 'index.html' : url);
    if (!file.startsWith(ROOT) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) {
      res.writeHead(404); res.end(); return;
    }
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream' });
    fs.createReadStream(file).pipe(res);
  });
  return new Promise((resolve) => server.listen(0, '127.0.0.1', () => resolve(server)));
}

// ─── copione di ogni gioco ───────────────────────────────────────────────────
// passi: ['press', tasto] ['hold', tasto, ms] ['wait', ms] ['click', x, y] ['shot', nome]
const GAMES = [
  { key: '1', name: 'tris', menu: true, steps: [['press', 'Enter'], ['wait', 900], ['press', 'ArrowLeft'], ['press', 'Enter'],
    ['wait', 900], ['press', 'ArrowUp'], ['press', 'Enter'], ['wait', 1200], ['shot', 'tris']] },
  { key: '2', name: 'snake', steps: [['press', 'ArrowUp'], ['wait', 900], ['press', 'ArrowRight'], ['wait', 700],
    ['press', 'ArrowDown'], ['wait', 500], ['shot', 'snake']] },
  { key: '3', name: 'tetris', steps: [['press', 'ArrowLeft'], ['press', 'ArrowLeft'], ['press', 'Space'], ['wait', 250],
    ['press', 'ArrowUp'], ['press', 'ArrowRight'], ['press', 'ArrowRight'], ['press', 'Space'], ['wait', 250],
    ['press', 'KeyC'], ['wait', 200], ['hold', 'ArrowRight', 400], ['press', 'Space'], ['wait', 250],
    ['press', 'Space'], ['wait', 250], ['hold', 'ArrowLeft', 400], ['press', 'Space'], ['wait', 500], ['shot', 'tetris']] },
  { key: '4', name: 'pong', menu: true, steps: [['wait', 1300], ['hold', 'KeyW', 400], ['wait', 600], ['shot', 'pong']] },
  { key: '5', name: 'breakout', steps: [['wait', 1500], ['press', 'Space'], ['hold', 'ArrowLeft', 300], ['wait', 1500], ['shot', 'breakout']] },
  { key: '6', name: 'space_invaders', steps: [['wait', 900], ['hold', 'Space', 900], ['hold', 'ArrowLeft', 400],
    ['hold', 'Space', 700], ['shot', 'space_invaders']] },
  { key: '7', name: 'maze_dark', menu: true, menuDown: 2, steps: [['hold', 'ArrowRight', 400], ['hold', 'ArrowDown', 300],
    ['press', 'KeyH'], ['wait', 600], ['shot', 'maze_dark']] },
  { key: '8', name: 'memory', menu: true, steps: [['click', 100, 202], ['wait', 300], ['click', 220, 322], ['wait', 1300],
    ['click', 340, 442], ['wait', 300], ['click', 460, 202], ['wait', 500], ['press', 'ArrowRight'], ['shot', 'memory']] },
  { key: '9', name: 'puzzle15', steps: [['press', 'ArrowRight'], ['press', 'ArrowDown'], ['press', 'ArrowLeft'],
    ['click', 400, 320], ['wait', 600], ['shot', 'puzzle15']] },
];

async function run() {
  const server = await serve();
  const url = `http://127.0.0.1:${server.address().port}/`;
  let browser;
  try {
    browser = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] });
  } catch (err) {
    server.close();
    if (String(err.message).includes("Executable doesn't exist")) {
      console.error('Manca il browser di Playwright. Scaricalo una volta con:\n  npx playwright install chromium');
      process.exit(2);
    }
    throw err;
  }
  const page = await browser.newPage({ viewport: { width: 800, height: 600 }, locale: LOCALE });
  const errors = [];
  page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(`console: ${m.text()}`); });
  if (SHOTS) fs.mkdirSync(SHOT_DIR, { recursive: true });
  const shot = async (name) => {
    if (!SHOTS) return;
    // niente pulsanti flottanti (compaiono quando si muove il mouse) nelle immagini della documentazione
    await page.evaluate(() => document.getElementById('fab')?.classList.remove('awake'));
    await page.screenshot({ path: path.join(SHOT_DIR, `${name}.png`) });
  };

  let failures = 0;
  const check = (label) => {
    if (errors.length) { failures++; console.log(`✗ ${label}\n   ${errors.join('\n   ')}`); errors.length = 0; }
    else console.log(`✓ ${label}`);
  };

  await page.goto(url);
  await page.waitForFunction(() => !document.getElementById('boot'), null, { timeout: 15000 });
  await page.waitForTimeout(1500);
  await shot('launcher');
  check('il launcher si avvia');

  for (const g of GAMES) {
    await page.keyboard.press(g.key);
    await page.waitForTimeout(900);
    if (g.menu) {
      for (let i = 0; i < (g.menuDown || 0); i++) await page.keyboard.press('ArrowDown');
      await page.keyboard.press('Enter');
      await page.waitForTimeout(700);
    }
    for (const [cmd, a, b] of g.steps) {
      if (cmd === 'press') await page.keyboard.press(a);
      else if (cmd === 'hold') { await page.keyboard.down(a); await page.waitForTimeout(b); await page.keyboard.up(a); }
      else if (cmd === 'wait') await page.waitForTimeout(a);
      else if (cmd === 'click') await page.mouse.click(a, b);
      else if (cmd === 'shot') await shot(a);
    }
    await page.keyboard.press('Escape');                  // menu di pausa
    await page.waitForTimeout(400);
    if (g.name === 'tetris') await shot('pause_menu');
    await page.keyboard.press('KeyM');                    // "torna al menu"
    await page.waitForTimeout(900);
    const scene = await page.evaluate(() => window.__retro?.activeScene());
    if (scene !== 'LauncherScene') errors.push(`dopo "torna al menu" la scena attiva è ${scene}`);
    check(`${g.name}: si gioca, va in pausa e torna al launcher`);
  }

  // crediti, audio e filtro CRT dal launcher
  await page.keyboard.press('KeyC');
  await page.waitForTimeout(1200);
  await shot('credits');
  await page.keyboard.press('Escape');
  await page.keyboard.press('KeyM');
  await page.keyboard.press('KeyV');
  await page.waitForTimeout(300);
  const settings = await page.evaluate(() => JSON.parse(localStorage.getItem('retro_arcade') || '{}').settings);
  if (!settings || settings.sound !== false || settings.crt !== false) errors.push(`impostazioni non salvate: ${JSON.stringify(settings)}`);
  check('crediti, audio e CRT (impostazioni salvate)');

  // L cambia lingua, la salva e ricarica la pagina
  const pageLang = () => page.evaluate(() => document.documentElement.lang);
  const before = await pageLang();
  if (before !== LOCALE.slice(0, 2)) errors.push(`lingua iniziale: ${before}`);
  await Promise.all([page.waitForEvent('load'), page.keyboard.press('KeyL')]);
  await page.waitForFunction(() => window.__retro?.activeScene() === 'LauncherScene', null, { timeout: 15000 });
  const after = await pageLang();
  if (after === before) errors.push(`la lingua non è cambiata: ${after}`);
  check('cambio lingua');

  await browser.close();
  server.close();
  console.log(failures ? `\n${failures} controlli falliti` : '\nTutto ok!');
  process.exit(failures ? 1 : 0);
}

run().catch((err) => { console.error(err); process.exit(1); });
