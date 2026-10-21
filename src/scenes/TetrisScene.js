import Phaser from '../lib/phaser.esm.min.js';
import { useTouchLayout, bindHint, pick, createPauseMenu, SYS, onPauseKeys, noRepeat } from '../shared/SceneKit.js';

const W = 800, H = 600;
const COLS = 10, ROWS = 20, CELL = 24;
const BW = COLS * CELL, BH = ROWS * CELL;
const OX = (W - BW) / 2, OY = 80;
const PX = OX + BW + 24;
const CLEAR_ANIM_MS = 260;

const SHAPES = [
  { cells: [[1,1,1,1]], color: 0xc82828 },
  { cells: [[1,1],[1,1]], color: 0x2878dc },
  { cells: [[0,1,1],[1,1,0]], color: 0xdcc81e },
  { cells: [[1,1,0],[0,1,1]], color: 0x3cc850 },
  { cells: [[1,0,0],[1,1,1]], color: 0xc86428 },
  { cells: [[0,0,1],[1,1,1]], color: 0xa03cc8 },
  { cells: [[0,1,0],[1,1,1]], color: 0x50b4dc },
];

// Horizontal offsets tried when a rotation is blocked (simple "wall kick")
const KICKS = [0, -1, 1, -2, 2];

function rotate(s) { return s[0].map((_, c) => s.map(r => r[c]).reverse()); }

function loadScores() { try { return JSON.parse(localStorage.getItem('retro_scores') || '{}'); } catch { return {}; } }
function saveScores(s) { try { localStorage.setItem('retro_scores', JSON.stringify(s)); } catch {} }

export default class TetrisScene extends Phaser.Scene {
  constructor() { super({ key: 'TetrisScene' }); }

  create() {
    // Phaser reuses the scene instance: reset flags/timers that survive a restart
    this._leaving = false;
    this.fallTimer = null;
    this.clearEvent = null;

    this._reset();
    this._buildGraphics();
    this._setupInput();

    this.pauseMenu = createPauseMenu(this, {
      items: [
        { label: 'Riprendi',   key: 'ESC/P', action: () => this._setPaused(false) },
        { label: 'Ricomincia', key: 'R',   action: () => this._restart() },
        { label: 'Menu',       key: 'M',   action: () => this._returnToMenu() },
      ],
    });

    this.fallTimer = this.time.addEvent({
      delay: 600, loop: true, callback: this._fall, callbackScope: this,
    });

    useTouchLayout(this, {
      system: [SYS.pause(), SYS.restart(), SYS.menu()],
      dpad: { left: 'ArrowLeft', right: 'ArrowRight', down: 'ArrowDown', mode: 'repeat', delay: 170, rate: 55 },
      actions: [
        { icon: 'rotate', label: 'Ruota', key: 'ArrowUp', big: true },
        { icon: 'drop',   label: 'Drop',  key: 'Space' },
        { label: 'HOLD',  sub: 'Hold',    key: 'KeyC' },
      ],
      gestures: {
        swipe: { left: 'ArrowLeft', right: 'ArrowRight', down: 'ArrowDown' },
        step: 26, lockAxis: true, tap: 'ArrowUp', flickDown: 'Space',
      },
    });
  }

  _reset() {
    this.board = Array.from({ length: ROWS }, () => Array(COLS).fill(0));
    this.curr = this._newPiece();
    this.next = this._newPiece();
    this.held = null;
    this.canHold = true;
    this.score = 0;
    this.lines = 0;
    this.level = 1;
    this.paused = false;
    this.gameOver = false;
    this.clearing = false;
    this.flashLines = [];
    if (this.clearEvent) { this.clearEvent.remove(false); this.clearEvent = null; }
    if (this.fallTimer) this.fallTimer.delay = 600;
  }

  _newPiece() {
    const idx = Math.floor(Math.random() * SHAPES.length);
    const { cells, color } = SHAPES[idx];
    return {
      cells: cells.map(r => [...r]),
      x: Math.floor(COLS/2) - Math.floor(cells[0].length/2),
      y: 0, color,
    };
  }

  _buildGraphics() {
    const bg = this.add.graphics().setDepth(0);
    bg.fillStyle(0x14142a); bg.fillRect(0, 0, W, H);

    // Board border
    const border = this.add.graphics().setDepth(1);
    border.lineStyle(2, 0x323250, 1);
    border.strokeRect(OX - 2, OY - 2, BW + 4, BH + 4);

    this.gBoard  = this.add.graphics().setDepth(2);
    this.gGhost  = this.add.graphics().setDepth(3);
    this.gPiece  = this.add.graphics().setDepth(4);

    // HUD
    const hudStyle = { fontFamily: 'monospace', fontSize: '16px', color: '#b4f0b4' };
    this.scoreTxt = this.add.text(20, OY, '', hudStyle).setDepth(10);
    this.levelTxt = this.add.text(20, OY + 24, '', hudStyle).setDepth(10);
    this.linesTxt = this.add.text(20, OY + 48, '', hudStyle).setDepth(10);

    this.add.text(PX, OY,       'NEXT', hudStyle).setDepth(10);
    this.add.text(PX, OY + 110, 'HOLD', hudStyle).setDepth(10);
    const hint = this.add.text(PX, OY + 224, '', {
      fontFamily: 'monospace', fontSize: '13px', color: '#9a9ab8', lineSpacing: 6,
    }).setDepth(10);
    bindHint(this, hint,
      '←→: muovi\n↑: ruota\n↓: scendi\nSPAZIO: drop\nC: hold\nESC/P: pausa\nM: menu',
      'Trascina: muovi\nTocca: ruota\nSwipe giù: drop\nHOLD: tieni');

    this.gNext = this.add.graphics().setDepth(10);
    this.gHold = this.add.graphics().setDepth(10);

    this.overTxt = this.add.text(W/2, H/2 - 30, '', {
      fontFamily: 'monospace', fontSize: '30px', color: '#f0c850',
      stroke: '#000', strokeThickness: 4,
    }).setOrigin(0.5).setDepth(20).setVisible(false);
    this.overSub = this.add.text(W/2, H/2 + 24, '', {
      fontFamily: 'monospace', fontSize: '15px', color: '#dcdcdc', align: 'center',
      stroke: '#000', strokeThickness: 4,
    }).setOrigin(0.5).setDepth(20).setVisible(false);

    this._redrawAll();
  }

  _redrawAll() {
    this.scoreTxt.setText(`SCORE: ${this.score}`);
    this.levelTxt.setText(`LEVEL: ${this.level}`);
    this.linesTxt.setText(`LINES: ${this.lines}`);
  }

  _canPlay() { return !this.paused && !this.gameOver && !this.clearing && !!this.curr; }

  _setupInput() {
    const kb = this.input.keyboard;
    kb.addCapture('UP,DOWN,LEFT,RIGHT,SPACE');
    kb.on('keydown-LEFT',  () => { if (this._canPlay()) this._move(-1, 0); });
    kb.on('keydown-RIGHT', () => { if (this._canPlay()) this._move(1, 0); });
    kb.on('keydown-DOWN',  () => { if (this._canPlay()) this._move(0, 1); });
    kb.on('keydown-UP',    noRepeat(() => { if (this._canPlay()) this._rotate(); }));
    kb.on('keydown-SPACE', noRepeat(() => { if (this._canPlay()) this._hardDrop(); }));
    kb.on('keydown-C',     noRepeat(() => { if (this._canPlay()) this._holdPiece(); }));
    kb.on('keydown-R',     () => this._restart());
    kb.on('keydown-M',     () => this._returnToMenu());
    onPauseKeys(this, (e) => {
      // On the end screen there is nothing to pause: ESC means "exit" → back to the menu
      if (this.gameOver) { if (e?.keyCode === 27) this._returnToMenu(); return; }
      this._setPaused(!this.paused);
    });
  }

  _setPaused(on) {
    this.paused = on;
    if (on) this.pauseMenu.show(); else this.pauseMenu.hide();
  }

  autoPause() {
    if (!this.gameOver && !this.paused && !this._leaving) this._setPaused(true);
  }

  _restart() {
    this._reset();
    this.pauseMenu.hide();
    this.overTxt.setVisible(false);
    this.overSub.setVisible(false);
    this._redrawAll();
  }

  _collide(cells, x, y) {
    return cells.some((row, r) => row.some((v, c) => {
      if (!v) return false;
      const rr = y + r, cc = x + c;
      return rr < 0 || rr >= ROWS || cc < 0 || cc >= COLS || this.board[rr][cc];
    }));
  }

  _move(dx, dy) {
    const nx = this.curr.x + dx, ny = this.curr.y + dy;
    if (this._collide(this.curr.cells, nx, ny)) return false;
    this.curr.x = nx; this.curr.y = ny;
    return true;
  }

  _rotate() {
    const ns = rotate(this.curr.cells);
    for (const k of KICKS) {
      if (!this._collide(ns, this.curr.x + k, this.curr.y)) {
        this.curr.cells = ns;
        this.curr.x += k;
        return;
      }
    }
  }

  _hardDrop() {
    while (!this._collide(this.curr.cells, this.curr.x, this.curr.y + 1)) this.curr.y++;
    this._lock();
  }

  _fall() {
    if (!this._canPlay()) return;
    if (!this._collide(this.curr.cells, this.curr.x, this.curr.y + 1)) {
      this.curr.y++;
    } else {
      this._lock();
    }
  }

  _lock() {
    this.curr.cells.forEach((row, r) => row.forEach((v, c) => {
      if (v) this.board[this.curr.y + r][this.curr.x + c] = this.curr.color;
    }));
    this.curr = null;
    this.canHold = true;

    const full = [];
    for (let r = 0; r < ROWS; r++) {
      if (this.board[r].every(v => v !== 0)) full.push(r);
    }

    if (!full.length) { this._spawn(); return; }

    // Score once, flash the rows, then remove them and spawn the next piece.
    // While the animation runs input and gravity are frozen, so the same
    // rows can never be counted twice.
    const pts = [0, 40, 100, 300, 1200][full.length];
    this.score += pts;
    this.lines += full.length;
    this.level = 1 + Math.floor(this.lines / 10);
    this.flashLines = full;
    this.clearing = true;
    this._redrawAll();
    this.clearEvent = this.time.delayedCall(CLEAR_ANIM_MS, () => {
      this.clearEvent = null;
      this.board = this.board.filter((_, r) => !full.includes(r));
      while (this.board.length < ROWS) this.board.unshift(Array(COLS).fill(0));
      this.flashLines = [];
      this.clearing = false;
      this._spawn();
    });
  }

  _spawn() {
    this.curr = this.next;
    this.next = this._newPiece();
    this._updateFallSpeed();
    this._redrawAll();
    // Game over when the new piece does not fit on the board ("block out")
    if (this._collide(this.curr.cells, this.curr.x, this.curr.y)) this._endGame();
  }

  _endGame() {
    this.gameOver = true;
    const s = loadScores();
    const best = Math.max(s['tetris'] || 0, this.score);
    s['tetris'] = best; saveScores(s);
    this.overTxt.setText('GAME OVER').setVisible(true);
    this.overSub.setText(`Score: ${this.score}  Level: ${this.level}  Record: ${best}\n\n` +
      pick('R: riavvia   M/ESC: menu', 'Riavvia o torna al Menu con i pulsanti')).setVisible(true);
  }

  _updateFallSpeed() {
    const delay = Math.max(80, 600 - (this.level - 1) * 55);
    this.fallTimer.delay = delay;
  }

  _holdPiece() {
    if (!this.canHold) return;
    const spawnX = (p) => Math.floor(COLS/2) - Math.floor(p.cells[0].length/2);
    let incoming;
    if (!this.held) {
      incoming = this.next;
    } else {
      incoming = this.held;
    }
    incoming.x = spawnX(incoming);
    incoming.y = 0;
    if (this._collide(incoming.cells, incoming.x, incoming.y)) return; // no room to swap

    const outgoing = this.curr;
    if (!this.held) this.next = this._newPiece();
    this.held = outgoing;
    this.curr = incoming;
    this.canHold = false;
  }

  _ghostY() {
    let gy = this.curr.y;
    while (!this._collide(this.curr.cells, this.curr.x, gy + 1)) gy++;
    return gy;
  }

  _returnToMenu() {
    if (this._leaving) return;
    this._leaving = true;
    this.cameras.main.fadeOut(200, 0, 0, 0);
    this.time.delayedCall(220, () => this.scene.start('LauncherScene'));
  }

  _drawCell(g, bx, by, color) {
    g.fillStyle(color); g.fillRect(bx, by, CELL - 1, CELL - 1);
    g.fillStyle(0xffffff, 0.15); g.fillRect(bx, by, CELL - 1, 3);
    g.fillStyle(0x000000, 0.25); g.fillRect(bx, by + CELL - 4, CELL - 1, 3);
  }

  _drawPreview(g, piece, ox, oy) {
    g.clear();                             // always clear (e.g. HOLD empty after a restart)
    g.fillStyle(0x0a0a18); g.fillRoundedRect(ox, oy, 80, 78, 4);
    if (!piece) return;
    piece.cells.forEach((row, r) => row.forEach((v, c) => {
      if (v) { g.fillStyle(piece.color); g.fillRect(ox + 6 + c * 16, oy + 6 + r * 16, 14, 14); }
    }));
  }

  update() {
    if (this.gameOver) return;

    // Board
    this.gBoard.clear();
    const flashOn = Math.floor(this.time.now / 70) % 2 === 0;
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const v = this.board[r][c];
        if (v) {
          const flash = flashOn && this.flashLines.includes(r);
          this._drawCell(this.gBoard, OX + c * CELL, OY + r * CELL, flash ? 0xffffff : v);
        } else {
          this.gBoard.fillStyle(0x0a0a18, 0.6);
          this.gBoard.fillRect(OX + c * CELL, OY + r * CELL, CELL - 1, CELL - 1);
        }
      }
    }

    this.gGhost.clear();
    this.gPiece.clear();
    if (this.curr) {
      // Ghost
      const gy = this._ghostY();
      const col = Phaser.Display.Color.IntegerToColor(this.curr.color);
      const gc = Phaser.Display.Color.GetColor(
        Math.floor(col.red * 0.25), Math.floor(col.green * 0.25), Math.floor(col.blue * 0.25)
      );
      this.curr.cells.forEach((row, r) => row.forEach((v, c) => {
        if (!v) return;
        this.gGhost.fillStyle(gc);
        this.gGhost.fillRect(OX + (this.curr.x + c) * CELL, OY + (gy + r) * CELL, CELL - 1, CELL - 1);
      }));

      // Current piece
      this.curr.cells.forEach((row, r) => row.forEach((v, c) => {
        if (v) this._drawCell(this.gPiece,
          OX + (this.curr.x + c) * CELL,
          OY + (this.curr.y + r) * CELL,
          this.curr.color);
      }));
    }

    // Next & Hold previews
    this._drawPreview(this.gNext, this.next, PX, OY + 20);
    this._drawPreview(this.gHold, this.held, PX, OY + 130);
  }
}
