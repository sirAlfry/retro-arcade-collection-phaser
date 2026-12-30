/**
 * Catalogo dei giochi: un'unica tabella da cui derivano le tessere del
 * launcher, il pannello informativo, i record e l'avvio delle scene
 * (come la tupla GAMES di retro_arcade_interface.py).
 *
 * Aggiungere un decimo gioco = aggiungere una riga qui + la sua scena in main.js.
 */
import { formatTime } from '../core/util.js';
import {
  NEON_BLUE, NEON_GREEN, NEON_PURPLE, NEON_CYAN, NEON_ORANGE, NEON_MAGENTA, NEON_YELLOW,
} from '../core/palette.js';
import { tr } from '../core/i18n.js';

const rec = (key, label = tr('RECORD')) => (s) => (s[key] ? `${label} ${s[key]}` : null);

function recTris(s) {
  const x = s.tris_x || 0, o = s.tris_o || 0, d = s.tris_draw || 0;
  return x || o || d ? tr`X ${x}  O ${o}  PARI ${d}` : null;
}

function recMaze(s) {
  for (const [key, label] of [['maze_time_medium', tr('MEDIO')], ['maze_time_small', tr('PICCOLO')],
    ['maze_time_large', tr('GRANDE')], ['maze_time_dark', tr('BUIO')]]) {
    if (s[key]) return tr`RECORD ${formatTime(s[key])} (${label})`;
  }
  return null;
}

function recMemory(s) {
  const v = s.memory_moves_normal || s.memory_moves_easy || s.memory_moves_hard;
  return v ? tr`MIN. MOSSE ${v}` : null;
}

function recPuzzle(s) {
  if (!s.puzzle15_moves) return null;
  return tr`MOSSE ${s.puzzle15_moves}  TEMPO ${formatTime(s.puzzle15_time || 0)}`;
}

export const GAMES = [
  {
    name: 'Tic Tac Toe', scene: 'TicTacToeScene', accent: NEON_BLUE, record: recTris,
    description: tr('Tris contro un amico o una CPU imbattibile (Minimax + Alpha-Beta).'),
    controls: [tr('Mouse o frecce + INVIO: piazza il segno'),
      tr('TAB: cambia modalità   1/2/3: difficoltà CPU   ESC: pausa')],
    touch: [tr('Tocca una casella per piazzare il segno'),
      tr('Modalità: VS CPU / 2 giocatori   CPU: difficoltà')],
  },
  {
    name: 'Snake', scene: 'SnakeScene', accent: NEON_GREEN, record: rec('snake'),
    description: tr('Mangia, cresci, non morderti la coda. Il frutto blu vale +5 ma scade!'),
    controls: [tr('Frecce o WASD: muovi il serpente'), tr('ESC o P: pausa')],
    touch: [tr('Croce direzionale o swipe sul campo'), tr('Pulsante Pausa: menu di pausa')],
  },
  {
    name: 'Tetris', scene: 'TetrisScene', accent: NEON_PURPLE, record: rec('tetris'),
    description: tr('Rotazione SRS con wall kick, hold, ghost piece, 3 pezzi in anteprima.'),
    controls: [tr('←/→ muovi  ↓ soft drop  SPAZIO hard drop  ↑/X ruota  Z ruota indietro'),
      tr('C o SHIFT: hold   ESC o P: pausa')],
    touch: [tr('Trascina: muovi   Tocca: ruota   Swipe veloce giù: hard drop'),
      tr('Pulsanti Ruota · Drop · Hold')],
  },
  {
    name: 'Pong', scene: 'PongScene', accent: NEON_CYAN, record: rec('pong_wins', tr('VITTORIE VS CPU')),
    description: tr('Il primo videogioco da bar: contro la CPU (3 livelli) o in due.'),
    controls: [tr('Giocatore 1: W/S   Giocatore 2: frecce ↑/↓'),
      tr('ESC o P: pausa   Vince chi arriva a 11')],
    touch: [tr('Trascina sulla metà sinistra (G1) o destra (G2)'),
      tr('In due sullo stesso tablet!   Vince chi arriva a 11')],
  },
  {
    name: 'Breakout', scene: 'BreakoutScene', accent: NEON_ORANGE, record: rec('breakout'),
    description: tr('Distruggi i mattoni, raccogli i power-up, sopravvivi ai livelli.'),
    controls: [tr('Mouse o frecce/A-D: muovi   SPAZIO/clic: lancia la palla'),
      tr('Power-up: L larga  M multi-palla  S lenta  ♥ vita   ESC: pausa')],
    touch: [tr('Trascina: muovi la racchetta   Tocca: lancia la palla'),
      tr('Power-up: L larga  M multi-palla  S lenta  ♥ vita')],
  },
  {
    name: 'Space Invaders', scene: 'SpaceInvadersScene', accent: NEON_GREEN, record: rec('space_invaders'),
    description: tr('Ondate di alieni, scudi distruttibili e il misterioso UFO bonus.'),
    controls: [tr('Frecce o A/D: muovi   SPAZIO: spara (tieni premuto)'), tr('ESC o P: pausa')],
    touch: [tr('Trascina per muovere, tieni il dito giù per sparare'), tr('Oppure croce + pulsante Fuoco')],
  },
  {
    name: 'Maze Runner', scene: 'MazeRunnerScene', accent: NEON_BLUE, record: recMaze,
    description: tr('Labirinti generati con DFS, 4 difficoltà (anche al buio) e aiuto BFS.'),
    controls: [tr('Frecce o WASD: muovi (tieni premuto per correre)'),
      tr('H: suggerimento (+10 s)   ESC: pausa')],
    touch: [tr('Croce (tieni premuto per correre) o swipe'),
      tr('Pulsante H: suggerimento (+10 s)')],
  },
  {
    name: 'Memory Game', scene: 'MemoryGameScene', accent: NEON_MAGENTA, record: recMemory,
    description: tr('Trova le coppie con meno mosse possibili. Tre dimensioni di griglia.'),
    controls: [tr('Mouse: gira le carte   Frecce + INVIO: gioca da tastiera'), tr('ESC: pausa')],
    touch: [tr('Tocca due carte per scoprirle'), tr('Combo: più coppie di fila!')],
  },
  {
    name: 'Puzzle 15', scene: 'Puzzle15Scene', accent: NEON_YELLOW, record: recPuzzle,
    description: tr('Il gioco del quindici: sempre risolvibile, con mosse multiple a clic.'),
    controls: [tr('Clic su una tessera (anche più tessere in fila) o frecce'),
      tr('Le tessere al posto giusto si illuminano   R: rimescola   ESC: pausa')],
    touch: [tr('Tocca una tessera nella riga o colonna del buco'),
      tr('Si spostano anche più tessere insieme')],
  },
];

export const findGame = (sceneKey) => GAMES.find((g) => g.scene === sceneKey);
