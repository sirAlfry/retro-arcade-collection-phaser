// Puzzle 15, Maze Runner, Memory e Snake (logica pura).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SOLVED, isSolvable, isSolved, shuffled, slide, push } from '../src/logic/puzzle15.js';
import { DIFFICULTIES, generateMaze, shortestPath } from '../src/logic/maze.js';
import { SIZES, ICONS, HUD_H, deal } from '../src/logic/memory.js';
import { SnakeLogic, RED_POINTS } from '../src/logic/snake.js';
import { makeRng, randint } from '../src/core/util.js';

// ---------------------------------------------------------------- Puzzle 15

test('la configurazione risolta è risolvibile', () => assert.ok(isSolvable(SOLVED)));

test('a una mossa dalla soluzione è risolvibile (bug della prima versione)', () => {
  const b = [...SOLVED];
  slide(b, 14);
  assert.ok(isSolvable(b));
});

test('scambiare due tessere rende il puzzle impossibile', () => {
  const b = [...SOLVED];
  [b[13], b[14]] = [b[14], b[13]];
  assert.equal(isSolvable(b), false);
});

test('ogni mescolamento è risolvibile e non già risolto', () => {
  for (let seed = 1; seed <= 50; seed++) {
    const b = shuffled(makeRng(seed));
    assert.deepEqual([...b].sort((x, y) => x - y), Array.from({ length: 16 }, (_, i) => i));
    assert.ok(isSolvable(b));
    assert.equal(isSolved(b), false);
  }
});

test('una passeggiata casuale resta sempre risolvibile', () => {
  const rng = makeRng(7);
  const b = [...SOLVED];
  for (let i = 0; i < 500; i++) {
    slide(b, randint(rng, 0, 15));
    assert.ok(isSolvable(b));
  }
});

test('un clic sposta una riga intera', () => {
  const b = [...SOLVED];                  // buco in posizione 15
  assert.equal(slide(b, 12), 3);          // prima tessera dell'ultima riga
  assert.deepEqual(b.slice(12), [0, 13, 14, 15]);
});

test('le tessere in diagonale non si muovono', () => assert.equal(slide([...SOLVED], 10), 0));

test('le frecce spingono la tessera nella loro direzione', () => {
  const b = [...SOLVED];
  assert.equal(push(b, 1, 0), 1);         // DESTRA: il 15 scivola a destra
  assert.deepEqual(b.slice(14), [0, 15]);
  assert.equal(push(b, 0, 1), 1);         // GIÙ: la tessera sopra il buco scende
  assert.equal(b[14], 11);
});

// ---------------------------------------------------------------- Maze Runner

const floorCells = (grid) => {
  const s = new Set();
  grid.forEach((row, y) => row.forEach((v, x) => { if (v === 0) s.add(`${x},${y}`); }));
  return s;
};

for (const diff of DIFFICULTIES) {
  test(`labirinto ${diff.key}: perfetto e risolvibile`, () => {
    const grid = generateMaze(diff.cols, diff.rows, makeRng(5));
    const floor = floorCells(grid);
    const seen = new Set(['0,0']);
    const queue = [[0, 0]];
    let edges = 0;
    for (let h = 0; h < queue.length; h++) {
      const [x, y] = queue[h];
      for (const [nx, ny] of [[x + 1, y], [x, y + 1]]) if (floor.has(`${nx},${ny}`)) edges++;
      for (const [nx, ny] of [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]]) {
        const k = `${nx},${ny}`;
        if (floor.has(k) && !seen.has(k)) { seen.add(k); queue.push([nx, ny]); }
      }
    }
    assert.equal(seen.size, floor.size);            // tutto collegato
    assert.equal(edges, floor.size - 1);            // un albero: nessun anello
    const goal = [grid[0].length - 1, grid.length - 1];
    const path = shortestPath(grid, [0, 0], goal);
    assert.deepEqual(path[0], [0, 0]);
    assert.deepEqual(path.at(-1), goal);
  });
}

test('percorso minimo su una griglia minuscola', () => {
  const grid = [[0, 0, 0], [1, 1, 0], [0, 0, 0]];
  assert.deepEqual(shortestPath(grid, [0, 0], [0, 2]), [[0, 0], [1, 0], [2, 0], [2, 1], [2, 2], [1, 2], [0, 2]]);
  grid[1][2] = 1;
  assert.deepEqual(shortestPath(grid, [0, 0], [0, 2]), []);
});

test('le dimensioni pari diventano dispari', () => {
  const grid = generateMaze(10, 8, makeRng(1));
  assert.equal(grid.length % 2, 1);
  assert.equal(grid[0].length % 2, 1);
});

// ---------------------------------------------------------------- Memory

for (const size of SIZES) {
  test(`memory ${size.key}: tutte coppie e tutto nello schermo`, () => {
    const cards = deal(size, makeRng(2));
    assert.equal(cards.length, size.cols * size.rows);
    const counts = {};
    cards.forEach((c) => { counts[c.icon] = (counts[c.icon] || 0) + 1; });
    assert.deepEqual(new Set(Object.values(counts)), new Set([2]));
    cards.forEach((a, i) => {
      assert.ok(a.rect.x >= 0 && a.rect.x + a.rect.w <= 800);
      assert.ok(a.rect.y >= HUD_H && a.rect.y + a.rect.h <= 600);
      for (const b of cards.slice(i + 1)) {
        const overlap = a.rect.x < b.rect.x + b.rect.w && b.rect.x < a.rect.x + a.rect.w
          && a.rect.y < b.rect.y + b.rect.h && b.rect.y < a.rect.y + a.rect.h;
        assert.equal(overlap, false);
      }
    });
  });
}

test('le icone del memory sono 7x7', () => {
  for (const [name, [art]] of Object.entries(ICONS)) {
    assert.equal(art.length, 7, name);
    assert.ok(art.every((row) => row.length === 7), name);
  }
});

// ---------------------------------------------------------------- Snake

test('snake mangia e cresce', () => {
  const game = new SnakeLogic(makeRng(1), 10, 10);
  const [hx, hy] = game.body[0];
  game.red = [hx + 1, hy];
  game.started = true;
  game.step();
  assert.equal(game.score, RED_POINTS);
  assert.equal(game.body.length, 4);
});

test('snake ignora le inversioni e bufferizza le svolte', () => {
  const game = new SnakeLogic(makeRng(1), 20, 20);
  game.turn([-1, 0]);                     // 180°: ignorata
  assert.equal(game.queue.length, 0);
  game.turn([0, -1]);                     // su...
  game.turn([-1, 0]);                     // ...poi sinistra: entrambe tenute
  assert.deepEqual(game.queue, [[0, -1], [-1, 0]]);
});

test('snake muore contro i muri', () => {
  const game = new SnakeLogic(makeRng(1), 6, 6);
  game.red = [0, 0];
  for (let i = 0; i < 10; i++) game.step();
  assert.equal(game.alive, false);
});

test('snake può inseguire la propria coda', () => {
  const game = new SnakeLogic(makeRng(1), 10, 10);
  game.body = [[5, 5], [5, 6], [4, 6], [4, 5]];   // testa accanto alla coda
  game.direction = [0, -1];
  game.red = [0, 0];
  game.queue.push([-1, 0]);
  game.step();                            // entra nella cella che la coda sta lasciando
  assert.ok(game.alive);
});

test('snake: la velocità cresce col punteggio fino a un massimo', () => {
  const game = new SnakeLogic(makeRng(1));
  assert.equal(game.speed, 8);
  game.score = 25;
  assert.equal(game.speed, 13);
  game.score = 1000;
  assert.equal(game.speed, 20);
});
