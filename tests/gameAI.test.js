// L'AI del Tris: correttezza dello stato e forza della ricerca.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { GameAI, TicTacToeState, RESULT } from '../src/logic/gameAI.js';
import { makeRng } from '../src/core/util.js';

const X = 1, O = -1;
const board = (rows) => rows.split(' ').map((row) => [...row].map((ch) => ({ X, O, '.': null })[ch]));

/** Esplora OGNI risposta umana: true se una qualsiasi partita batte l'AI (O). */
function humanCanBeat(state, ai) {
  if (state.isTerminal()) return state.getResult(O) === RESULT.LOSS;
  if (state.currentPlayer === X) return state.getLegalMoves().some((m) => humanCanBeat(state.makeMove(m), ai));
  return humanCanBeat(state.makeMove(ai.getBestMove(state)), ai);
}

for (const first of [X, O]) {
  test(`la CPU "impossibile" è imbattibile (inizia ${first === X ? 'X' : 'O'})`, () => {
    const ai = GameAI.forLevel('hard', O, makeRng(42));
    assert.equal(humanCanBeat(new TicTacToeState(null, first), ai), false);
  });
}

test('anche alpha-beta è imbattibile', () => {
  const ai = new GameAI({ algorithm: 'alpha_beta', difficulty: 9, playerId: O });
  assert.equal(humanCanBeat(new TicTacToeState(null, X), ai), false);
});

test("l'AI prende la vittoria", () => {
  const state = new TicTacToeState(board('OO. XX. X..'), O);
  assert.deepEqual(GameAI.forLevel('hard', O).getBestMove(state), [0, 2]);
});

test("l'AI blocca la minaccia", () => {
  const state = new TicTacToeState(board('XX. .O. ...'), O);
  assert.deepEqual(GameAI.forLevel('hard', O).getBestMove(state), [0, 2]);
});

test('vincitore, pareggio e fine partita', () => {
  const s = new TicTacToeState(board('XXX OO. ...'), O);
  assert.equal(s.getWinner(), X);
  assert.ok(s.isTerminal());
  assert.equal(s.getResult(X), RESULT.WIN);
  assert.equal(s.getResult(O), RESULT.LOSS);
  const draw = new TicTacToeState(board('XOX XOO OXX'));
  assert.equal(draw.getWinner(), null);
  assert.equal(draw.getResult(X), RESULT.DRAW);
});

test('makeMove non modifica lo stato originale', () => {
  const s = new TicTacToeState();
  const s2 = s.makeMove([1, 1]);
  assert.equal(s.board[1][1], null);
  assert.equal(s2.board[1][1], X);
  assert.equal(s2.currentPlayer, O);
});

test('blunderRate = 1 gioca mosse legali a caso', () => {
  const ai = new GameAI({ algorithm: 'minimax', difficulty: 9, playerId: O, blunderRate: 1, rng: makeRng(3) });
  const state = new TicTacToeState(board('XX. .O. ...'), O);
  const legal = new Set(state.getLegalMoves().map(String));
  const moves = new Set(Array.from({ length: 40 }, () => String(ai.getBestMove(state))));
  for (const m of moves) assert.ok(legal.has(m));
  assert.ok(moves.size > 1);
});

test('a parità di valore la scelta è casuale', () => {
  const picks = new Set(Array.from({ length: 20 }, (_, seed) =>
    String(GameAI.forLevel('hard', X, makeRng(seed + 1)).getBestMove(new TicTacToeState(null, X)))));
  assert.ok(picks.size > 1);
});

test('algoritmo sconosciuto: si usa minimax', () => {
  const warn = console.warn; console.warn = () => {};
  try { assert.equal(new GameAI({ algorithm: 'non-esiste' }).algorithm, 'minimax'); } finally { console.warn = warn; }
});

test('la CPU facile a volte sbaglia, quella difficile mai', () => {
  // X minaccia la riga in alto: la CPU difficile blocca sempre, quella facile non sempre.
  const state = new TicTacToeState(board('XX. .O. ...'), O);
  const hard = GameAI.forLevel('hard', O, makeRng(1));
  const easy = GameAI.forLevel('easy', O, makeRng(1));
  const hardMoves = new Set(Array.from({ length: 30 }, () => String(hard.getBestMove(state))));
  const easyMoves = new Set(Array.from({ length: 60 }, () => String(easy.getBestMove(state))));
  assert.deepEqual([...hardMoves], ['0,2']);
  assert.ok(easyMoves.size > 1);
});
