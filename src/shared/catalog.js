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

const rec = (key, label = 'RECORD') => (s) => (s[key] ? `${label} ${s[key]}` : null);

function recTris(s) {
  const x = s.tris_x || 0, o = s.tris_o || 0, d = s.tris_draw || 0;
  return x || o || d ? `X ${x}  O ${o}  PARI ${d}` : null;
}

function recMaze(s) {
  for (const [key, label] of [['maze_time_medium', 'MEDIO'], ['maze_time_small', 'PICCOLO'],
    ['maze_time_large', 'GRANDE'], ['maze_time_dark', 'BUIO']]) {
    if (s[key]) return `RECORD ${formatTime(s[key])} (${label})`;
  }
  return null;
}

function recMemory(s) {
  const v = s.memory_moves_normal || s.memory_moves_easy || s.memory_moves_hard;
  return v ? `MIN. MOSSE ${v}` : null;
}

function recPuzzle(s) {
  if (!s.puzzle15_moves) return null;
  return `MOSSE ${s.puzzle15_moves}  TEMPO ${formatTime(s.puzzle15_time || 0)}`;
}

export const GAMES = [
  {
    name: 'Tic Tac Toe', scene: 'TicTacToeScene', accent: NEON_BLUE, record: recTris,
    description: 'Tris contro un amico o una CPU imbattibile (Minimax + Alpha-Beta).',
    controls: ['Mouse o frecce + INVIO: piazza il segno',
      'TAB: cambia modalità   1/2/3: difficoltà CPU   ESC: pausa'],
    touch: ['Tocca una casella per piazzare il segno',
      'Modalità: VS CPU / 2 giocatori   CPU: difficoltà'],
  },
  {
    name: 'Snake', scene: 'SnakeScene', accent: NEON_GREEN, record: rec('snake'),
    description: 'Mangia, cresci, non morderti la coda. Il frutto blu vale +5 ma scade!',
    controls: ['Frecce o WASD: muovi il serpente', 'ESC o P: pausa'],
    touch: ['Croce direzionale o swipe sul campo', 'Pulsante Pausa: menu di pausa'],
  },
  {
    name: 'Tetris', scene: 'TetrisScene', accent: NEON_PURPLE, record: rec('tetris'),
    description: 'Rotazione SRS con wall kick, hold, ghost piece, 3 pezzi in anteprima.',
    controls: ['←/→ muovi  ↓ soft drop  SPAZIO hard drop  ↑/X ruota  Z ruota indietro',
      'C o SHIFT: hold   ESC o P: pausa'],
    touch: ['Trascina: muovi   Tocca: ruota   Swipe veloce giù: hard drop',
      'Pulsanti Ruota · Drop · Hold'],
  },
  {
    name: 'Pong', scene: 'PongScene', accent: NEON_CYAN, record: rec('pong_wins', 'VITTORIE VS CPU'),
    description: 'Il primo videogioco da bar: contro la CPU (3 livelli) o in due.',
    controls: ['Giocatore 1: W/S   Giocatore 2: frecce ↑/↓',
      'ESC o P: pausa   Vince chi arriva a 11'],
    touch: ['Trascina sulla metà sinistra (G1) o destra (G2)',
      'In due sullo stesso tablet!   Vince chi arriva a 11'],
  },
  {
    name: 'Breakout', scene: 'BreakoutScene', accent: NEON_ORANGE, record: rec('breakout'),
    description: 'Distruggi i mattoni, raccogli i power-up, sopravvivi ai livelli.',
    controls: ['Mouse o frecce/A-D: muovi   SPAZIO/clic: lancia la palla',
      'Power-up: L larga  M multi-palla  S lenta  ♥ vita   ESC: pausa'],
    touch: ['Trascina: muovi la racchetta   Tocca: lancia la palla',
      'Power-up: L larga  M multi-palla  S lenta  ♥ vita'],
  },
  {
    name: 'Space Invaders', scene: 'SpaceInvadersScene', accent: NEON_GREEN, record: rec('space_invaders'),
    description: 'Ondate di alieni, scudi distruttibili e il misterioso UFO bonus.',
    controls: ['Frecce o A/D: muovi   SPAZIO: spara (tieni premuto)', 'ESC o P: pausa'],
    touch: ['Trascina per muovere, tieni il dito giù per sparare', 'Oppure croce + pulsante Fuoco'],
  },
  {
    name: 'Maze Runner', scene: 'MazeRunnerScene', accent: NEON_BLUE, record: recMaze,
    description: 'Labirinti generati con DFS, 4 difficoltà (anche al buio) e aiuto BFS.',
    controls: ['Frecce o WASD: muovi (tieni premuto per correre)',
      'H: suggerimento (+10 s)   ESC: pausa'],
    touch: ['Croce (tieni premuto per correre) o swipe',
      'Pulsante H: suggerimento (+10 s)'],
  },
  {
    name: 'Memory Game', scene: 'MemoryGameScene', accent: NEON_MAGENTA, record: recMemory,
    description: 'Trova le coppie con meno mosse possibili. Tre dimensioni di griglia.',
    controls: ['Mouse: gira le carte   Frecce + INVIO: gioca da tastiera', 'ESC: pausa'],
    touch: ['Tocca due carte per scoprirle', 'Combo: più coppie di fila!'],
  },
  {
    name: 'Puzzle 15', scene: 'Puzzle15Scene', accent: NEON_YELLOW, record: recPuzzle,
    description: 'Il gioco del quindici: sempre risolvibile, con mosse multiple a clic.',
    controls: ['Clic su una tessera (anche più tessere in fila) o frecce',
      'Le tessere al posto giusto si illuminano   R: rimescola   ESC: pausa'],
    touch: ['Tocca una tessera nella riga o colonna del buco',
      'Si spostano anche più tessere insieme'],
  },
];

export const findGame = (sceneKey) => GAMES.find((g) => g.scene === sceneKey);
