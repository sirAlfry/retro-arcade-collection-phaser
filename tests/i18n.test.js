import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { EN, detectLang, translate } from '../src/core/i18n.js';
import { GLYPHS, normalizeChar } from '../src/core/pixelFont.js';
import { DIFFICULTIES } from '../src/logic/maze.js';
import { SIZES } from '../src/logic/memory.js';

const sources = ['scenes', 'shared', 'ui'].flatMap((dir) => fs.readdirSync(`src/${dir}`)
  .filter((f) => f.endsWith('.js')).map((f) => [f, fs.readFileSync(`src/${dir}/${f}`, 'utf8')]));

/** Chiavi usate nel codice: tr('...') e tr`... ${x} ...` (anche con ${} che contiene altri template). */
function keysIn(code) {
  const keys = [...code.matchAll(/\btr\((?:'([^'\n]*)'|"([^"\n]*)")\)/g)].map((m) => (m[1] ?? m[2]).replaceAll('\\n', '\n'));
  for (const m of code.matchAll(/\btr`/g)) {
    let key = '', n = 0, i = m.index + 3;
    while (code[i] !== '`') {
      if (code[i] === '$' && code[i + 1] === '{') {
        let depth = 1;
        for (i += 2; depth; i++) depth += { '{': 1, '}': -1 }[code[i]] || 0;
        key += `{${n++}}`;
      } else key += code[i++];
    }
    keys.push(key);
  }
  return keys;
}

const used = new Set(sources.flatMap(([, code]) => keysIn(code)));
[...DIFFICULTIES, ...SIZES].forEach((d) => used.add(d.label));

test('ogni testo del gioco ha la traduzione inglese, e nessuna è orfana', () => {
  assert.deepEqual([...used].filter((k) => !(k in EN)), []);
  assert.deepEqual(Object.keys(EN).filter((k) => !used.has(k)), []);
});

test('le traduzioni conservano i segnaposto e usano solo caratteri del font pixel', () => {
  const slots = (s) => (s.match(/\{\d\}/g) || []).sort();
  for (const [it, en] of Object.entries(EN)) {
    assert.deepEqual(slots(en), slots(it), it);
    if (en === en.toUpperCase()) {
      const missing = [...en.replace(/\{\d\}/g, '')].filter((c) => !(normalizeChar(c) in GLYPHS));
      assert.deepEqual(missing, [], en);
    }
  }
});

test('lingua: scelta salvata, poi browser, altrimenti inglese', () => {
  assert.equal(detectLang(undefined, 'it-IT'), 'it');
  assert.equal(detectLang(undefined, 'it'), 'it');
  assert.equal(detectLang(undefined, 'de-DE'), 'en');
  assert.equal(detectLang(undefined, undefined), 'en');
  assert.equal(detectLang('en', 'it-IT'), 'en');
  assert.equal(detectLang('boh', 'it-IT'), 'it');
});

test('translate sostituisce i valori in entrambe le lingue', () => {
  assert.equal(translate('PUNTEGGIO {0}', [0], 'it'), 'PUNTEGGIO 0');
  assert.equal(translate('PUNTEGGIO {0}', [120], 'en'), 'SCORE 120');
  assert.equal(translate('TOCCA A {0}', ['X'], 'en'), "X'S TURN");
  assert.equal(translate('testo senza traduzione', [], 'en'), 'testo senza traduzione');
});
