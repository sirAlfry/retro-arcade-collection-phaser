// Persistenza, font bitmap, sintetizzatore e utilità (moduli puri, niente browser).
import { test } from 'node:test';
import assert from 'node:assert/strict';

import {
  ScoreStore, memoryStorage, recordBest, getBest, STORAGE_KEY, LEGACY_KEY,
} from '../src/core/scores.js';
import { GLYPHS, GLYPH_HEIGHT, FALLBACK, measure, glyphFor, drawGlyphs } from '../src/core/pixelFont.js';
import { RECIPES, synthesize, note } from '../src/core/sfx.js';
import { formatTime, makeRng, shuffle, Stopwatch } from '../src/core/util.js';
import { lerpColor, css } from '../src/core/palette.js';

// ---------------------------------------------------------------- record

test('i record vengono salvati e riletti', () => {
  const store = new ScoreStore(memoryStorage());
  store.save({ snake: 12 });
  store.save({ tetris: 4200 });
  assert.deepEqual(store.load(), { snake: 12, tetris: 4200 });
  const again = new ScoreStore(store.storage);          // "riavvio" del gioco
  assert.equal(again.load().tetris, 4200);
});

test('load() restituisce una copia', () => {
  const store = new ScoreStore(memoryStorage());
  store.save({ snake: 1 });
  store.load().snake = 999;
  assert.equal(store.load().snake, 1);
});

test('un salvataggio danneggiato viene messo in quarantena', () => {
  const storage = memoryStorage({ [STORAGE_KEY]: '{non è json' });
  const store = new ScoreStore(storage);
  assert.deepEqual(store.load(), {});
  assert.equal(storage.getItem(`${STORAGE_KEY}.corrupt`), '{non è json');
  store.save({ snake: 3 });
  assert.equal(store.load().snake, 3);
});

test('il vecchio formato "piatto" viene letto', () => {
  const store = new ScoreStore(memoryStorage({ [STORAGE_KEY]: JSON.stringify({ snake: 10 }) }));
  assert.equal(store.load().snake, 10);
});

test('i record della versione 1.x vengono migrati', () => {
  const storage = memoryStorage({ [LEGACY_KEY]: JSON.stringify({ snake: 31, tetris: 900, rotto: 'x' }) });
  const store = new ScoreStore(storage);
  assert.deepEqual(store.load(), { snake: 31, tetris: 900 });
  store.save({ pong_wins: 1 });                          // alla prima scrittura finisce nel nuovo formato
  assert.deepEqual(JSON.parse(storage.getItem(STORAGE_KEY)).scores, { snake: 31, tetris: 900, pong_wins: 1 });
});

test('impostazioni e record convivono', () => {
  const store = new ScoreStore(memoryStorage());
  store.save({ snake: 5 });
  store.setSetting('sound', false);
  store.setSetting('last_game', 4);
  assert.equal(store.getSetting('sound', true), false);
  assert.equal(store.getSetting('crt', true), true);
  assert.equal(store.getSetting('last_game'), 4);
  assert.deepEqual(store.load(), { snake: 5 });
});

test('recordBest: più alto è meglio, o più basso per tempi e mosse', () => {
  const store = new ScoreStore(memoryStorage());
  assert.equal(recordBest(store, 'snake', 0), false);   // 0 punti non è un record
  assert.equal(recordBest(store, 'snake', 10), true);
  assert.equal(recordBest(store, 'snake', 8), false);
  assert.equal(recordBest(store, 'snake', 11), true);
  assert.equal(recordBest(store, 'maze', 30.5, true), true);
  assert.equal(recordBest(store, 'maze', 40, true), false);
  assert.equal(recordBest(store, 'maze', 20, true), true);
  assert.equal(getBest(store, 'maze'), 20);
  assert.equal(getBest(store, 'nessuno', 'x'), 'x');
});

test('se lo storage è rotto il gioco continua', () => {
  const broken = { getItem() { throw new Error('bloccato'); }, setItem() { throw new Error('pieno'); }, removeItem() {} };
  const store = new ScoreStore(broken);
  const warn = console.warn; console.warn = () => {};
  try {
    assert.deepEqual(store.load(), {});
    store.save({ snake: 1 });                            // non deve lanciare eccezioni
    assert.equal(recordBest(store, 'snake', 5), true);
  } finally { console.warn = warn; }
});

// ---------------------------------------------------------------- font bitmap

test('la tabella dei glifi è coerente', () => {
  for (const [ch, rows] of Object.entries(GLYPHS)) {
    assert.equal(rows.length, GLYPH_HEIGHT, ch);
    assert.equal(new Set(rows.map((r) => r.length)).size, 1, ch);
    assert.match(rows.join(''), /^[#.]+$/, ch);
  }
});

test('misure del testo', () => {
  assert.deepEqual(measure('AB', 3), [(5 + 1 + 5) * 3, 7 * 3]);
  assert.deepEqual(measure('', 2), [0, 14]);
  let w = 0;
  drawGlyphs('AB', 3, (x, y, rw) => { w = Math.max(w, x + rw); });
  assert.equal(w, measure('AB', 3)[0]);
});

test('accenti e caratteri sconosciuti', () => {
  assert.deepEqual(glyphFor('è'), glyphFor('E'));
  assert.deepEqual(glyphFor('à'), glyphFor('A'));
  assert.deepEqual(glyphFor('q'), glyphFor('Q'));
  assert.deepEqual(glyphFor('€'), FALLBACK);
});

// ---------------------------------------------------------------- sintetizzatore

test('ogni ricetta viene sintetizzata con la lunghezza giusta', () => {
  const rate = 22050;
  for (const [name, tones] of Object.entries(RECIPES)) {
    const samples = synthesize(tones, rate);
    const expected = tones.reduce((n, t) => n + Math.max(1, Math.floor(t.dur * rate)), 0);
    assert.equal(samples.length, expected, name);
    assert.ok(samples.every((s) => Math.abs(s) <= 1), name);
    assert.ok(samples.some((s) => s !== 0), name);
  }
});

test('la sintesi è deterministica e le note sono accordate', () => {
  assert.deepEqual(synthesize(RECIPES.explosion, 8000), synthesize(RECIPES.explosion, 8000));
  assert.equal(note('A4'), 440);
  assert.ok(Math.abs(note('C5') - 523.25) < 0.01);
});

// ---------------------------------------------------------------- utilità

test('formatTime e colori', () => {
  assert.equal(formatTime(75.4), '1:15');
  assert.equal(formatTime(-3), '0:00');
  assert.equal(lerpColor(0x000000, 0xffffff, 0.5), 0x808080);
  assert.equal(css(0x00f0ff), '#00f0ff');
});

test('generatore con seme ripetibile e mescolamento corretto', () => {
  const a = makeRng(9), b = makeRng(9);
  for (let i = 0; i < 5; i++) assert.equal(a(), b());
  const list = shuffle(makeRng(3), [1, 2, 3, 4, 5, 6]);
  assert.deepEqual([...list].sort(), [1, 2, 3, 4, 5, 6]);
});

test('il cronometro esclude le pause', () => {
  const sw = new Stopwatch();
  sw.update(1.5);
  sw.stop();
  sw.update(10);
  assert.equal(sw.elapsed, 1.5);
  assert.equal(String(sw), '0:01');
});
