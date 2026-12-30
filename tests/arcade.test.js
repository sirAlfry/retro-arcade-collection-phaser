// Pong, Breakout, Space Invaders e catalogo dei giochi.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { translate } from '../src/core/i18n.js';
import { existsSync } from 'node:fs';
import {
  predictY, circleHitsRect, buildBricks, LEVELS, BREAKOUT, Bunker, SPRITES, BUNKER_ART,
} from '../src/logic/arcade.js';
import { GAMES } from '../src/shared/catalog.js';
import { makeRng } from '../src/core/util.js';

const approx = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, `${a} != ${b}`);

test('pong: la previsione gestisce i rimbalzi', () => {
  approx(predictY(0, 50, 10, 0, 100, 0, 100), 50);      // linea retta
  approx(predictY(0, 50, 10, 10, 100, 0, 100), 50);     // un rimbalzo sul fondo: 150 -> 50
  approx(predictY(0, 50, 10, -10, 100, 0, 100), 50);    // un rimbalzo in alto: -50 -> 50
  approx(predictY(50, 10, -5, 0, 100, 0, 100), 50);     // si allontana -> centro
});

test('collisione cerchio-rettangolo', () => {
  const rect = { x: 10, y: 10, w: 20, h: 10 };
  assert.ok(circleHitsRect(5, 15, 6, rect));
  assert.equal(circleHitsRect(0, 0, 5, rect), false);
  assert.ok(circleHitsRect(20, 15, 1, rect));
});

for (let level = 1; level <= LEVELS.length; level++) {
  test(`breakout livello ${level}: i mattoni stanno nel campo`, () => {
    const bricks = buildBricks(level);
    const F = BREAKOUT.FIELD;
    assert.ok(bricks.length > 0);
    for (const b of bricks) {
      assert.ok(b.x >= F.x && b.y >= F.y && b.x + b.w <= F.x + F.w && b.y + b.h <= F.y + F.h);
      assert.ok(b.hp >= 1 && b.hp <= 3);
    }
  });
}

test('i livelli di breakout ricominciano dopo il quinto', () => {
  assert.equal(buildBricks(6).length, buildBricks(1).length);
});

test('gli scudi si sgretolano', () => {
  const bunker = new Bunker(100, 100, makeRng(0));
  const before = bunker.cells.size;
  assert.ok(bunker.hit({ x: bunker.x + 20, y: bunker.y, w: 4, h: 12 }));
  assert.ok(bunker.cells.size < before);
  assert.equal(bunker.hit({ x: 0, y: 0, w: 4, h: 4 }), false);
  assert.ok(BUNKER_ART.every((r) => r.length === BUNKER_ART[0].length));
});

test('gli alieni hanno due fotogrammi della stessa misura', () => {
  for (const [kind, [a, b]] of Object.entries(SPRITES)) {
    assert.equal(a.length, 8, kind);
    assert.equal(b.length, 8, kind);
    assert.deepEqual(new Set(a.map((r) => r.length)), new Set(b.map((r) => r.length)), kind);
  }
});

test('il catalogo è coerente', () => {
  assert.equal(GAMES.length, 9);
  assert.equal(new Set(GAMES.map((g) => g.scene)).size, 9);
  for (const g of GAMES) {
    assert.ok(existsSync(new URL(`../src/scenes/${g.scene}.js`, import.meta.url)), g.scene);
    assert.equal(g.controls.length, 2, g.name);
    assert.equal(g.touch.length, 2, g.name);
    assert.equal(g.record({}), null, g.name);              // nessun record = nessuna stella
  }
  const scores = { tris_x: 2, snake: 10, tetris: 5, pong_wins: 1, breakout: 9, space_invaders: 7,
    maze_time_medium: 75, memory_moves_normal: 12, puzzle15_moves: 80, puzzle15_time: 61 };
  for (const g of GAMES) assert.equal(typeof g.record(scores), 'string', g.name);
  assert.equal(GAMES[6].record(scores), translate('RECORD {0} ({1})', ['1:15', translate('MEDIO')]));
});

test('il service worker mette in cache tutti i file del gioco (versione offline)', async () => {
  const { readFileSync, readdirSync } = await import('node:fs');
  const sw = readFileSync(new URL('../sw.js', import.meta.url), 'utf8');
  const listed = new Set([...sw.matchAll(/'\.\/(src\/[^']+)'/g)].map((m) => m[1]));
  const walk = (dir) => readdirSync(new URL(`../${dir}`, import.meta.url), { withFileTypes: true })
    .flatMap((e) => (e.isDirectory() ? walk(`${dir}/${e.name}`) : [`${dir}/${e.name}`]));
  for (const file of walk('src')) assert.ok(listed.has(file), `manca in sw.js: ${file}`);
});
