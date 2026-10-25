// Regole di Tetris (logica pura).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { LINE_SCORES, LOCK_DELAY, KINDS, Piece, TetrisLogic, gravityInterval } from '../src/logic/tetris.js';
import { makeRng } from '../src/core/util.js';

const make = (seed = 1) => new TetrisLogic(makeRng(seed));

test('7-bag: ogni pezzo una volta per sacchetto', () => {
  const game = make();
  const seq = [game.piece.kind];
  for (let i = 0; i < 13; i++) { game.spawn(); seq.push(game.piece.kind); }
  assert.deepEqual([...seq.slice(0, 7)].sort(), [...KINDS].sort());
  assert.deepEqual([...seq.slice(7)].sort(), [...KINDS].sort());
});

test('il pezzo nasce centrato in alto', () => {
  const xs = make().piece.cells().map(([x]) => x);
  assert.ok(Math.min(...xs) >= 3 && Math.max(...xs) <= 6);
});

test('i movimenti si fermano ai muri', () => {
  const game = make();
  while (game.move(-1));
  assert.equal(Math.min(...game.piece.cells().map(([x]) => x)), 0);
  assert.equal(game.move(-1), false);
});

test('la rotazione usa i wall kick', () => {
  const game = make();
  game.piece = new Piece('I', 0, 0, 1);   // I verticale contro il muro sinistro
  while (game.move(-1));
  assert.ok(game.rotate(1));              // senza kick collideresti
  assert.ok(game.piece.cells().every(([x]) => x >= 0 && x < game.cols));
});

test('hard drop: 2 punti per riga e blocco immediato', () => {
  const game = make();
  const startY = game.piece.y;
  const distance = game.hardDrop();
  assert.ok(distance > 15);
  assert.equal(game.score, 2 * distance);
  assert.ok(game.board[game.rows - 1].some((v) => v !== null));
  assert.ok(game.piece && game.piece.y <= startY + 1);   // è nato il pezzo successivo
});

test('il punteggio delle linee dipende dal livello', () => {
  const game = make();
  game.level = 3;
  for (let x = 0; x < game.cols - 1; x++) game.board[game.rows - 1][x] = 'Z';
  game.piece = new Piece('I', game.cols - 3, 0, 1);    // I verticale nell'ultima colonna
  game.hardDrop();
  assert.deepEqual(game.clearingRows, [game.rows - 1]);
  assert.ok(game.score >= LINE_SCORES[1] * 3);
  game.update(1);                                        // fine animazione
  assert.equal(game.clearingRows.length, 0);
  assert.ok(game.board[game.rows - 1].slice(0, game.cols - 3).every((v) => v === null));
});

test('quattro linee insieme = TETRIS', () => {
  const game = make();
  for (let y = game.rows - 4; y < game.rows; y++) for (let x = 0; x < game.cols - 1; x++) game.board[y][x] = 'J';
  game.piece = new Piece('I', game.cols - 3, 0, 1);
  game.hardDrop();
  assert.equal(game.clearingRows.length, 4);
  assert.ok(game.popEvents().includes('lines4'));
});

test('hold una sola volta per pezzo', () => {
  const game = make();
  const first = game.piece.kind;
  assert.ok(game.holdPiece());
  assert.equal(game.hold, first);
  assert.equal(game.holdPiece(), false);
  game.hardDrop();
  assert.ok(game.holdPiece());                           // di nuovo permesso dopo il blocco
});

test('lock delay', () => {
  const game = make();
  while (game.softDrop());
  assert.ok(game.onGround);
  game.update(LOCK_DELAY * 0.5);
  assert.ok(game.piece && game.onGround);                // si può ancora muovere
  game.update(LOCK_DELAY);
  assert.ok(game.popEvents().includes('lock'));
});

test('block-out: niente spazio per il nuovo pezzo = fine partita', () => {
  const game = make();
  for (let y = 0; y < 3; y++) for (let x = 0; x < game.cols; x++) game.board[y][x] = 'O';
  game.spawn();
  assert.ok(game.gameOver);
});

test('la gravità accelera con i livelli', () => {
  const values = Array.from({ length: 15 }, (_, i) => gravityInterval(i + 1));
  assert.deepEqual(values, [...values].sort((a, b) => b - a));
  assert.equal(values[0], 1);
  assert.ok(values.at(-1) >= 0.02);
});
