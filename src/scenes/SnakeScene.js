import Phaser from '../lib/phaser.esm.min.js';
import { useTouchLayout, pick, createPauseMenu, SYS, onPauseKeys } from '../shared/SceneKit.js';

const W = 800, H = 600, GRID = 20;
const SCORES_KEY = 'retro_scores';

function loadScores() { try { return JSON.parse(localStorage.getItem(SCORES_KEY) || '{}'); } catch { return {}; } }
function saveScores(s) { try { localStorage.setItem(SCORES_KEY, JSON.stringify(s)); } catch {} }

const DIRS = {
  left:  [-GRID, 0],
  right: [GRID, 0],
  up:    [0, -GRID],
  down:  [0, GRID],
};

export default class SnakeScene extends Phaser.Scene {
  constructor() { super({ key: 'SnakeScene' }); }

  create() {
    // Phaser reuses the scene instance: every flag must be reset here
    this._leaving = false;
    this.paused = false;
    this.moveTimer = null;

    this._reset();
    this._buildGraphics();
    this._setupInput();

    // Scroll timer
    this.moveTimer = this.time.addEvent({
      delay: 120, loop: true, callback: this._step, callbackScope: this
    });

    // Pause overlay (clickable / touchable)
    this.pauseMenu = createPauseMenu(this, {
      items: [
        { label: 'Riprendi',   key: 'ESC/P', action: () => this._resumeGame() },
        { label: 'Ricomincia', key: 'R',   action: () => this._restart() },
        { label: 'Menu',       key: 'M',   action: () => this._returnToMenu() },
      ],
    });

    useTouchLayout(this, {
      system: [SYS.pause(), SYS.restart(), SYS.menu()],
      dpad: { up: 'ArrowUp', down: 'ArrowDown', left: 'ArrowLeft', right: 'ArrowRight', mode: 'tap' },
      gestures: { swipe: { up: 'ArrowUp', down: 'ArrowDown', left: 'ArrowLeft', right: 'ArrowRight' }, step: 26 },
    });
  }

  _reset() {
    const cx = Math.floor(W / (2 * GRID)) * GRID + GRID / 2;
    const cy = Math.floor(H / (2 * GRID)) * GRID + GRID / 2;
    this.snake = [
      [cx, cy], [cx - GRID, cy], [cx - GRID * 2, cy]
    ];
    this.dir = DIRS.right;
    this.dirQueue = [];   // buffered turns: two quick key presses are both honoured
    this.alive = true;
    this.score = 0;
    this.highScore = loadScores()['snake'] || 0;
    this.particles = [];
    this.redFood = this._spawnFood([]);
    this.blueFood = this._spawnFood([this.redFood]);
    this.blueVisible = true;
    this.blueCooldown = 0;
    if (this.moveTimer) this.moveTimer.delay = 120;
  }

  _spawnFood(avoid) {
    const occupiedSet = new Set([
      ...this.snake.map(([x, y]) => `${x},${y}`),
      ...avoid.map(([x, y]) => `${x},${y}`)
    ]);
    let x, y;
    do {
      x = Math.floor(Math.random() * (W / GRID)) * GRID + GRID / 2;
      y = Math.floor(Math.random() * (H / GRID)) * GRID + GRID / 2;
    } while (occupiedSet.has(`${x},${y}`));
    return [x, y];
  }

  _buildGraphics() {
    // Background grid
    const bg = this.add.graphics();
    bg.lineStyle(1, 0x282832, 1);
    for (let x = 0; x < W; x += GRID) { bg.beginPath(); bg.moveTo(x, 0); bg.lineTo(x, H); bg.strokePath(); }
    for (let y = 0; y < H; y += GRID) { bg.beginPath(); bg.moveTo(0, y); bg.lineTo(W, y); bg.strokePath(); }
    bg.setDepth(0);

    this.gSnake  = this.add.graphics().setDepth(2);
    this.gFood   = this.add.graphics().setDepth(2);
    this.gParts  = this.add.graphics().setDepth(3);

    // HUD
    this.scoreTxt  = this.add.text(10, 10, '', { fontFamily: 'monospace', fontSize: '16px', color: '#b4f0b4' }).setDepth(10);
    this.highTxt   = this.add.text(10, 30, '', { fontFamily: 'monospace', fontSize: '16px', color: '#c8c864' }).setDepth(10);
    this.overTxt   = this.add.text(W/2, H/2 - 40, '', {
      fontFamily: 'monospace', fontSize: '28px', color: '#f0c850',
      stroke: '#000', strokeThickness: 3,
    }).setOrigin(0.5).setDepth(20).setVisible(false);
    this.overSub   = this.add.text(W/2, H/2 + 6, '', {
      fontFamily: 'monospace', fontSize: '16px', color: '#dcdcdc',
      stroke: '#000', strokeThickness: 3,
    }).setOrigin(0.5).setDepth(20).setVisible(false);

    this._redrawHUD();
  }

  _redrawHUD() {
    this.scoreTxt.setText(`SCORE: ${this.score}`);
    this.highTxt.setText(`HIGH:  ${this.highScore}`);
  }

  _turn(name) {
    if (!this.alive || this.paused) return;
    const next = DIRS[name];
    // Validate against the last *queued* direction (or the current one)
    const last = this.dirQueue.length ? this.dirQueue[this.dirQueue.length - 1] : this.dir;
    if (next === last) return;
    if (next[0] === -last[0] && next[1] === -last[1]) return; // no 180° turns
    if (this.dirQueue.length < 2) this.dirQueue.push(next);
  }

  _setupInput() {
    const kb = this.input.keyboard;
    kb.addCapture('UP,DOWN,LEFT,RIGHT,SPACE');
    kb.on('keydown-LEFT',  () => this._turn('left'));
    kb.on('keydown-RIGHT', () => this._turn('right'));
    kb.on('keydown-UP',    () => this._turn('up'));
    kb.on('keydown-DOWN',  () => this._turn('down'));
    kb.on('keydown-A',     () => this._turn('left'));
    kb.on('keydown-D',     () => this._turn('right'));
    kb.on('keydown-W',     () => this._turn('up'));
    kb.on('keydown-S',     () => this._turn('down'));
    kb.on('keydown-R',     () => this._restart());
    kb.on('keydown-M',     () => this._returnToMenu());
    onPauseKeys(this, (e) => {
      // On the game-over screen there is nothing to pause: ESC means "exit" → back to the menu
      if (!this.alive) { if (e?.keyCode === 27) this._returnToMenu(); return; }
      if (this.paused) this._resumeGame(); else this._pauseGame();
    });
  }

  _restart() {
    this._resumeGame();
    this._reset();
    this.overTxt.setVisible(false);
    this.overSub.setVisible(false);
    this._redrawHUD();
  }

  _step() {
    if (!this.alive || this.paused) return;
    if (this.dirQueue.length) this.dir = this.dirQueue.shift();
    const [hx, hy] = this.snake[0];
    const [dx, dy] = this.dir;
    const nx = hx + dx, ny = hy + dy;

    // Wall collision
    if (nx < GRID/2 || ny < GRID/2 || nx > W - GRID/2 || ny > H - GRID/2) {
      this._die(); return;
    }
    // Self collision (the tail cell is about to move away, so it doesn't count)
    const body = this.snake.slice(0, -1);
    if (body.some(([sx, sy]) => sx === nx && sy === ny)) {
      this._die(); return;
    }

    this.snake.unshift([nx, ny]);

    let grew = false;
    const now = this.time.now;

    // Red food
    if (nx === this.redFood[0] && ny === this.redFood[1]) {
      this.score += 2;
      this._addParticles(this.redFood[0], this.redFood[1], 0xdc1414);
      this.redFood = this._spawnFood([this.blueFood]);
      grew = true;
    }
    // Blue food
    else if (this.blueVisible && nx === this.blueFood[0] && ny === this.blueFood[1]) {
      this.score += 5;
      this._addParticles(this.blueFood[0], this.blueFood[1], 0x3c8cdc);
      this.blueVisible = false;
      this.blueCooldown = now + 5000;
      grew = true;
    }

    if (!grew) this.snake.pop();

    // Respawn blue food
    if (!this.blueVisible && now >= this.blueCooldown) {
      this.blueFood = this._spawnFood([this.redFood]);
      this.blueVisible = true;
    }

    // Speed up
    const newDelay = Math.max(60, 120 - Math.floor(this.score / 5) * 4);
    this.moveTimer.delay = newDelay;

    // Update high score
    if (this.score > this.highScore) {
      this.highScore = this.score;
      const s = loadScores(); s['snake'] = this.highScore; saveScores(s);
    }
    this._redrawHUD();
  }

  _die() {
    this.alive = false;
    this.dirQueue = [];
    const s = loadScores(); s['snake'] = Math.max(s['snake'] || 0, this.score); saveScores(s);
    this.overTxt.setText('GAME OVER').setVisible(true);
    this.overSub.setText(`Score: ${this.score}   High: ${this.highScore}\n\n` +
      pick('R: riavvia   M/ESC: menu', 'Riavvia o torna al Menu con i pulsanti')).setAlign('center').setVisible(true);
  }

  _addParticles(x, y, color) {
    for (let i = 0; i < 8; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 1.5 + Math.random() * 2.5;
      this.particles.push({ x, y, vx: Math.cos(angle)*speed, vy: Math.sin(angle)*speed, life: 20, color });
    }
  }

  // ─── Pause ──────────────────────────────────────────────────────────────────

  _pauseGame() {
    this.paused = true;
    this.pauseMenu.show();
  }

  _resumeGame() {
    this.paused = false;
    this.pauseMenu.hide();
  }

  /** Called by main.js when the tab/app goes to the background. */
  autoPause() {
    if (this.alive && !this.paused && !this._leaving) this._pauseGame();
  }

  _returnToMenu() {
    if (this._leaving) return;
    this._leaving = true;
    this.cameras.main.fadeOut(200, 0, 0, 0);
    this.time.delayedCall(220, () => this.scene.start('LauncherScene'));
  }

  // ─── Render ─────────────────────────────────────────────────────────────────

  update(time, delta) {
    // Draw snake
    this.gSnake.clear();
    this.snake.forEach(([sx, sy], i) => {
      const t = i / Math.max(1, this.snake.length - 1);
      const bright = Math.floor(200 * (1 - t * 0.6));
      const col = i === 0 ? (this.alive ? 0x64ff64 : 0xff6464) : Phaser.Display.Color.GetColor(20, bright, 30);
      this.gSnake.fillStyle(col);
      this.gSnake.fillRect(sx - GRID/2, sy - GRID/2, GRID, GRID);
    });

    // Draw food
    this.gFood.clear();
    this.gFood.fillStyle(0xc81e1e); this.gFood.fillCircle(this.redFood[0], this.redFood[1], GRID/2 - 2);
    if (this.blueVisible) {
      this.gFood.fillStyle(0x328cdc); this.gFood.fillCircle(this.blueFood[0], this.blueFood[1], GRID/2 - 2);
    }

    // Particles (frame-rate independent)
    const k = Math.min(delta, 50) / 16.67;
    this.gParts.clear();
    this.particles = this.particles.filter(p => p.life > 0);
    this.particles.forEach(p => {
      p.x += p.vx * k; p.y += p.vy * k; p.life -= k;
      const a = Math.max(0, p.life / 20);
      this.gParts.fillStyle(p.color, a);
      this.gParts.fillRect(p.x - 2, p.y - 2, 4, 4);
    });
  }
}
