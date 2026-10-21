import Phaser from '../lib/phaser.esm.min.js';
import { useTouchLayout, bindHint, pick, createPauseMenu, SYS, onPauseKeys } from '../shared/SceneKit.js';

const W = 800, H = 600;
const GRID = 4;
const TILE = 100, GAP = 6;
const TOTAL = GRID * TILE + (GRID - 1) * GAP;
const OX = (W - TOTAL) / 2;
const OY = (H - TOTAL) / 2 + 20;

/**
 * Solvability rule for an even-width grid (4x4):
 * counting the blank's row from the bottom starting at 1,
 *   - blank on an EVEN row  → solvable iff the inversions are ODD
 *   - blank on an ODD row   → solvable iff the inversions are EVEN
 * (The previous formula was inverted: it rejected the solved board itself and
 *  produced only unsolvable puzzles.)
 */
function isSolvable(tiles) {
  const flat = tiles.filter(v => v !== 0);
  let inv = 0;
  for (let i = 0; i < flat.length; i++)
    for (let j = i + 1; j < flat.length; j++)
      if (flat[i] > flat[j]) inv++;
  const blankRowFromBottom = GRID - Math.floor(tiles.indexOf(0) / GRID); // 1..4
  return (blankRowFromBottom % 2 === 0) ? (inv % 2 === 1) : (inv % 2 === 0);
}

function isSolvedBoard(tiles) {
  for (let i = 0; i < 15; i++) if (tiles[i] !== i + 1) return false;
  return tiles[15] === 0;
}

function shuffle(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
}

function generateBoard() {
  const nums = [...Array(16).keys()]; // 0-15, 0 = blank
  do { shuffle(nums); } while (!isSolvable(nums) || isSolvedBoard(nums));
  return nums;
}

export default class Puzzle15Scene extends Phaser.Scene {
  constructor() { super({ key: 'Puzzle15Scene' }); }

  create() {
    // Phaser reuses the scene instance: reset per-run flags here
    this._leaving = false;
    this._reset();
    this._buildUI();
    this._setupInput();
    this.pauseMenu = createPauseMenu(this, {
      items: [
        { label: 'Riprendi',   key: 'ESC/P', action: () => this._setPaused(false) },
        { label: 'Ricomincia', key: 'R',   action: () => this._restart() },
        { label: 'Menu',       key: 'M',   action: () => this._returnToMenu() },
      ],
    });

    // Touch: tiles are tapped directly, only the system buttons are needed
    useTouchLayout(this, { system: [SYS.pause(), SYS.restart(), SYS.menu()] });
  }

  _reset() {
    this.tiles = generateBoard();
    this.moves = 0;
    this.elapsedMs = 0;     // counts only while playing
    this.started = false;   // the clock starts with the first move
    this.ended = false;
    this.paused = false;
  }

  _buildUI() {
    const bg = this.add.graphics().setDepth(0);
    bg.fillStyle(0x14142a); bg.fillRect(0, 0, W, H);

    this.add.text(W/2, 18, 'PUZZLE 15', {
      fontFamily: 'monospace', fontSize: '20px', color: '#3cc8ff',
    }).setOrigin(0.5).setDepth(10);

    this.hudTxt = this.add.text(W/2, 46, '', {
      fontFamily: 'monospace', fontSize: '15px', color: '#b4f0b4',
    }).setOrigin(0.5).setDepth(10);

    this.hintTxt = this.add.text(W/2, H - 12, '', {
      fontFamily: 'monospace', fontSize: '13px', color: '#9a9ab8',
    }).setOrigin(0.5).setDepth(10);
    bindHint(this, this.hintTxt,
      'Click o frecce: sposta tessera  |  R: ricomincia  ESC/P: pausa  M: menu',
      'Tocca una tessera vicina allo spazio vuoto');

    this.gBoard = this.add.graphics().setDepth(2);
    // Create tile texts
    this.tileTxts = Array.from({ length: 16 }, (_, i) =>
      this.add.text(0, 0, '', {
        fontFamily: 'monospace', fontSize: '28px', color: '#f0f0ff',
        fontStyle: 'bold',
      }).setOrigin(0.5).setDepth(3)
    );

    this.endTxt = this.add.text(W/2, H/2 - 30, '', {
      fontFamily: 'monospace', fontSize: '30px', color: '#f0c850',
      stroke: '#000', strokeThickness: 5,
    }).setOrigin(0.5).setDepth(20).setVisible(false);
    this.endSub = this.add.text(W/2, H/2 + 24, '', {
      fontFamily: 'monospace', fontSize: '16px', color: '#dcdcdc', align: 'center',
      stroke: '#000', strokeThickness: 5,
    }).setOrigin(0.5).setDepth(20).setVisible(false);

    this._redrawBoard();
    this._redrawHUD();
  }

  _tileXY(col, row) {
    return {
      x: OX + col * (TILE + GAP),
      y: OY + row * (TILE + GAP),
      cx: OX + col * (TILE + GAP) + TILE / 2,
      cy: OY + row * (TILE + GAP) + TILE / 2,
    };
  }

  _redrawBoard() {
    const g = this.gBoard;
    g.clear();

    // Board background
    g.fillStyle(0x0a0a18); g.fillRect(OX - 4, OY - 4, TOTAL + 8, TOTAL + 8);

    this.tiles.forEach((val, idx) => {
      const col = idx % GRID, row = Math.floor(idx / GRID);
      const { x, y, cx, cy } = this._tileXY(col, row);
      const t = this.tileTxts[idx];

      if (val === 0) {
        t.setText('');
        return;
      }

      // Color based on position correctness
      const correct = val === idx + 1;
      const tileCol = correct ? 0x285a28 : 0x323264;
      g.fillStyle(tileCol);
      g.fillRoundedRect(x, y, TILE, TILE, 8);
      g.lineStyle(2, correct ? 0x50a050 : 0x5050a0, 1);
      g.strokeRoundedRect(x, y, TILE, TILE, 8);
      // Highlight
      g.fillStyle(0xffffff, 0.08); g.fillRect(x + 2, y + 2, TILE - 4, 8);

      t.setText(String(val)).setPosition(cx, cy).setVisible(true);
    });
  }

  _redrawHUD() {
    const elapsed = Math.floor(this.elapsedMs / 1000);
    this.hudTxt.setText(`Mosse: ${this.moves}  |  Tempo: ${elapsed}s`);
  }

  _setupInput() {
    this.input.on('pointerdown', (ptr) => {
      if (this.paused || this.ended) return;
      const col = Math.floor((ptr.x - OX) / (TILE + GAP));
      const row = Math.floor((ptr.y - OY) / (TILE + GAP));
      if (col < 0 || col >= GRID || row < 0 || row >= GRID) return;
      this._tryMove(col, row);
    });

    const kb = this.input.keyboard;
    kb.addCapture('UP,DOWN,LEFT,RIGHT');
    onPauseKeys(this, (e) => {
      // On the end screen there is nothing to pause: ESC means "exit" → back to the menu
      if (this.ended) { if (e?.keyCode === 27) this._returnToMenu(); return; }
      this._setPaused(!this.paused);
    });
    kb.on('keydown-R', () => this._restart());
    kb.on('keydown-M', () => this._returnToMenu());

    // Arrows slide a tile INTO the blank: ← moves the tile on the right of the blank to the left, etc.
    const slide = (dc, dr) => {
      if (this.paused || this.ended) return;
      const blank = this.tiles.indexOf(0);
      const col = (blank % GRID) - dc, row = Math.floor(blank / GRID) - dr;
      if (col < 0 || col >= GRID || row < 0 || row >= GRID) return;
      this._tryMove(col, row);
    };
    kb.on('keydown-LEFT',  () => slide(-1, 0));
    kb.on('keydown-RIGHT', () => slide(1, 0));
    kb.on('keydown-UP',    () => slide(0, -1));
    kb.on('keydown-DOWN',  () => slide(0, 1));
  }

  _setPaused(on) {
    this.paused = on;
    if (on) this.pauseMenu.show(); else this.pauseMenu.hide();
  }

  autoPause() {
    if (!this.ended && !this.paused && !this._leaving) this._setPaused(true);
  }

  _restart() {
    this._reset();
    this.pauseMenu.hide();
    this._redrawBoard();
    this._redrawHUD();
    this.endTxt.setVisible(false);
    this.endSub.setVisible(false);
  }

  _tryMove(col, row) {
    const idx = row * GRID + col;
    const blankIdx = this.tiles.indexOf(0);
    const blankCol = blankIdx % GRID, blankRow = Math.floor(blankIdx / GRID);
    const adjDist = Math.abs(col - blankCol) + Math.abs(row - blankRow);
    if (adjDist !== 1) return;

    // Swap
    [this.tiles[idx], this.tiles[blankIdx]] = [this.tiles[blankIdx], this.tiles[idx]];
    this.moves++;
    this.started = true;
    this._redrawBoard();
    this._redrawHUD();

    if (this._isSolved()) this._win();
  }

  _isSolved() {
    return isSolvedBoard(this.tiles);
  }

  _win() {
    this.ended = true;
    const elapsed = Math.floor(this.elapsedMs / 1000);
    this.endTxt.setText('🎉 RISOLTO!').setVisible(true);
    this.endSub.setText(`Mosse: ${this.moves}  Tempo: ${elapsed}s\n\n` +
      pick('R: rigioca   M/ESC: menu', 'Riavvia o torna al Menu con i pulsanti')).setVisible(true);
  }

  _returnToMenu() {
    if (this._leaving) return;
    this._leaving = true;
    this.cameras.main.fadeOut(200, 0, 0, 0);
    this.time.delayedCall(220, () => this.scene.start('LauncherScene'));
  }

  update(time, delta) {
    if (this.started && !this.paused && !this.ended) {
      this.elapsedMs += delta;
      this._redrawHUD();
    }
  }
}
