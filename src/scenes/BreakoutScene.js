import Phaser from '../lib/phaser.esm.min.js';
import { useTouchLayout, bindHint, pick, createPauseMenu, SYS, onPauseKeys } from '../shared/SceneKit.js';

const W = 800, H = 600, BALL_R = 8;
const PW = 110, PH = 12;
const COLS = 10, ROWS = 5;
const MAX_BOUNCE = Math.PI / 3;   // max 60° from vertical when hitting the paddle edge

const BRICK_COLORS = [0xff5050, 0xffaa00, 0xffe63c, 0x64dc78, 0x50b4ff];

export default class BreakoutScene extends Phaser.Scene {
  constructor() { super({ key: 'BreakoutScene' }); }

  create() {
    // Phaser reuses the scene instance: reset per-run flags here
    this._leaving = false;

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

    const kb = this.input.keyboard;
    this.keyA = kb.addKey(Phaser.Input.Keyboard.KeyCodes.A);
    this.keyD = kb.addKey(Phaser.Input.Keyboard.KeyCodes.D);
    this.cursors = kb.createCursorKeys();

    useTouchLayout(this, {
      system: [SYS.pause(), SYS.restart(), SYS.menu()],
      dpad: { left: 'ArrowLeft', right: 'ArrowRight', axis: 'x', mode: 'hold' },
      actions: [{ icon: 'play', label: 'Lancia', key: 'Space', big: true }],
    });
  }

  _reset() {
    const brickW = Math.floor((W - 120) / COLS);
    const startX = (W - brickW * COLS) / 2;
    this.bricks = [];
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        this.bricks.push({
          x: startX + c * brickW + 2, y: 80 + r * 22,
          w: brickW - 4, h: 18,
          hp: r < 2 ? 2 : 1, maxHp: r < 2 ? 2 : 1,
          row: r,
        });
      }
    }
    this.px = W/2 - PW/2;
    this.py = H - 48;
    this.pointerX = null;     // last pointer x (mouse hover / touch drag); null = keyboard control
    this.score = 0;
    this.lives = 3;
    this.paused = false;
    this.ended = false;
    this.elapsed = 0;
    this._serve();
  }

  /** Ball rests on the paddle until the player launches it. */
  _serve() {
    this.serving = true;
    this.bvx = 0; this.bvy = 0;
    this.bx = this.px + PW / 2;
    this.by = this.py - BALL_R - 1;
  }

  _launch() {
    if (!this.serving || this.paused || this.ended) return;
    this.serving = false;
    this.bvx = (Math.random() < 0.5 ? -1 : 1) * 4;
    this.bvy = -5;
  }

  _buildGraphics() {
    const bg = this.add.graphics().setDepth(0);
    bg.fillStyle(0x14142a); bg.fillRect(0, 0, W, H);

    this.gBricks  = this.add.graphics().setDepth(1);
    this.gGame    = this.add.graphics().setDepth(2);
    this.scoreTxt = this.add.text(10, 10, '', { fontFamily: 'monospace', fontSize: '16px', color: '#b4f0b4' }).setDepth(10);
    this.livesTxt = this.add.text(W - 10, 10, '', { fontFamily: 'monospace', fontSize: '16px', color: '#ff6464' }).setOrigin(1, 0).setDepth(10);
    this.hintTxt  = this.add.text(W/2, H - 12, '', {
      fontFamily: 'monospace', fontSize: '13px', color: '#9a9ab8',
    }).setOrigin(0.5).setDepth(10);
    bindHint(this, this.hintTxt,
      'Mouse/←→/A-D: muovi  |  SPAZIO/Click: lancia  |  ESC/P: pausa  |  M: menu',
      'Trascina: muovi la racchetta  |  Tocca: lancia la palla');

    this.serveTxt = this.add.text(W/2, H/2 + 40, '', {
      fontFamily: 'monospace', fontSize: '18px', color: '#f0f0f0',
      stroke: '#000', strokeThickness: 4,
    }).setOrigin(0.5).setDepth(10);
    bindHint(this, this.serveTxt, 'SPAZIO o CLICK per lanciare', 'TOCCA per lanciare la palla');

    this.endTxt = this.add.text(W/2, H/2 - 30, '', {
      fontFamily: 'monospace', fontSize: '30px', color: '#f0c850',
      stroke: '#000', strokeThickness: 4,
    }).setOrigin(0.5).setDepth(20).setVisible(false);
    this.endSub = this.add.text(W/2, H/2 + 20, '', {
      fontFamily: 'monospace', fontSize: '16px', color: '#dcdcdc', align: 'center',
      stroke: '#000', strokeThickness: 4,
    }).setOrigin(0.5).setDepth(20).setVisible(false);

    this._drawBricks();
    this._redrawHUD();
  }

  _drawBricks() {
    this.gBricks.clear();
    this.bricks.forEach(b => {
      let col = BRICK_COLORS[b.row % BRICK_COLORS.length];
      if (b.maxHp > 1 && b.hp < b.maxHp) {
        const f = 0.5 + 0.5 * (b.hp / b.maxHp);
        const c = Phaser.Display.Color.IntegerToColor(col);
        col = Phaser.Display.Color.GetColor(
          Math.floor(c.red * f), Math.floor(c.green * f), Math.floor(c.blue * f)
        );
      }
      this.gBricks.fillStyle(col);
      this.gBricks.fillRect(b.x, b.y, b.w, b.h);
      this.gBricks.lineStyle(1, 0x000000, 0.3);
      this.gBricks.strokeRect(b.x, b.y, b.w, b.h);
    });
  }

  _redrawHUD() {
    this.scoreTxt.setText(`SCORE: ${this.score}`);
    this.livesTxt.setText(`VITE: ${this.lives}`);
  }

  _setupInput() {
    const kb = this.input.keyboard;
    kb.addCapture('LEFT,RIGHT,UP,SPACE');
    onPauseKeys(this, (e) => {
      // On the end screen there is nothing to pause: ESC means "exit" → back to the menu
      if (this.ended) { if (e?.keyCode === 27) this._returnToMenu(); return; }
      this._setPaused(!this.paused);
    });
    kb.on('keydown-M', () => this._returnToMenu());
    kb.on('keydown-R', () => this._restart());
    kb.on('keydown-SPACE', () => this._launch());
    kb.on('keydown-UP', () => this._launch());

    // The paddle follows the pointer only when it actually moves, so the
    // keyboard keeps working even if the mouse is resting over the canvas.
    this.input.on('pointermove', (p) => { this.pointerX = p.x; });
    this.input.on('pointerdown', (p) => {
      if (this.paused || this.ended) return;
      this.pointerX = p.x;
      this._launch();
    });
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
    this._drawBricks(); this._redrawHUD();
    this.endTxt.setVisible(false); this.endSub.setVisible(false);
  }

  _returnToMenu() {
    if (this._leaving) return;
    this._leaving = true;
    this.cameras.main.fadeOut(200, 0, 0, 0);
    this.time.delayedCall(220, () => this.scene.start('LauncherScene'));
  }

  _endGame(msg) {
    this.ended = true;
    this.serveTxt.setVisible(false);
    this.endTxt.setText(msg).setVisible(true);
    this.endSub.setText(`Score: ${this.score}\n\n` +
      pick('R: rigioca   M/ESC: menu', 'Riavvia o torna al Menu con i pulsanti')).setVisible(true);
  }

  /** Moves the ball by (bvx, bvy) * dt; returns false if a life was lost. */
  _moveBall(dt) {
    const prevX = this.bx, prevY = this.by;
    this.bx += this.bvx * dt;
    this.by += this.bvy * dt;

    // Walls (always push the ball back inside: no jitter on the edges)
    if (this.bx - BALL_R < 0)  { this.bx = BALL_R;     this.bvx = Math.abs(this.bvx); }
    if (this.bx + BALL_R > W)  { this.bx = W - BALL_R; this.bvx = -Math.abs(this.bvx); }
    if (this.by - BALL_R < 0)  { this.by = BALL_R;     this.bvy = Math.abs(this.bvy); }

    // Paddle: angle depends on where the ball hits, speed is preserved
    if (this.bvy > 0 &&
        prevY + BALL_R <= this.py + PH / 2 && this.by + BALL_R >= this.py &&
        this.bx >= this.px - BALL_R && this.bx <= this.px + PW + BALL_R) {
      const spd = Math.hypot(this.bvx, this.bvy);
      const offset = Phaser.Math.Clamp((this.bx - (this.px + PW / 2)) / (PW / 2), -1, 1);
      const ang = offset * MAX_BOUNCE;
      this.bvx = spd * Math.sin(ang);
      this.bvy = -spd * Math.cos(ang);
      this.by = this.py - BALL_R;
    }

    // Bricks: circle vs rectangle, bounce on the side that was actually hit
    for (let i = this.bricks.length - 1; i >= 0; i--) {
      const b = this.bricks[i];
      const nx = Phaser.Math.Clamp(this.bx, b.x, b.x + b.w);
      const ny = Phaser.Math.Clamp(this.by, b.y, b.y + b.h);
      if ((this.bx - nx) ** 2 + (this.by - ny) ** 2 > BALL_R * BALL_R) continue;

      const cameFromSide = prevX + BALL_R <= b.x || prevX - BALL_R >= b.x + b.w;
      if (cameFromSide) {
        this.bvx = -this.bvx;
        this.bx = this.bvx > 0 ? b.x + b.w + BALL_R : b.x - BALL_R;
      } else {
        this.bvy = -this.bvy;
        this.by = this.bvy > 0 ? b.y + b.h + BALL_R : b.y - BALL_R;
      }
      b.hp--;
      this.score += b.hp <= 0 ? 10 : 5;
      if (b.hp <= 0) this.bricks.splice(i, 1);
      this._drawBricks();
      this._redrawHUD();
      break; // one brick per step
    }

    return this.by - BALL_R <= H;
  }

  update(time, delta) {
    this._draw();
    if (this.paused || this.ended) return;
    const dt = Math.min(delta, 50) / 16.67;
    this.elapsed += delta / 1000;

    // Paddle input: keyboard takes over until the pointer moves again
    const left  = this.keyA.isDown || this.cursors.left.isDown;
    const right = this.keyD.isDown || this.cursors.right.isDown;
    if (left || right) this.pointerX = null;
    if (left)  this.px -= 7 * dt;
    if (right) this.px += 7 * dt;
    if (this.pointerX !== null) this.px = this.pointerX - PW / 2;
    this.px = Phaser.Math.Clamp(this.px, 0, W - PW);

    this.serveTxt.setVisible(this.serving);
    if (this.serving) {
      this.bx = this.px + PW / 2;
      this.by = this.py - BALL_R - 1;
      return;
    }

    // Ball movement in small sub-steps (no tunnelling through bricks at high speed)
    const travel = Math.hypot(this.bvx, this.bvy) * dt;
    const steps = Math.max(1, Math.ceil(travel / 5));
    for (let s = 0; s < steps; s++) {
      if (!this._moveBall(dt / steps)) {
        this.lives--;
        this._redrawHUD();
        if (this.lives <= 0) { this._endGame('HAI PERSO!'); return; }
        this._serve();
        return;
      }
      if (!this.bricks.length) { this._endGame('HAI VINTO! 🎉'); return; }
    }

    // Progressive speed
    const maxSpd = 8, targetSpd = Math.min(maxSpd, 4 + this.elapsed * 0.05);
    const spd = Math.hypot(this.bvx, this.bvy);
    if (spd > 0 && spd < targetSpd) { this.bvx *= targetSpd/spd; this.bvy *= targetSpd/spd; }
  }

  _draw() {
    this.gGame.clear();
    // Paddle
    this.gGame.fillStyle(0xe0e0e0); this.gGame.fillRect(this.px, this.py, PW, PH);
    // Ball
    this.gGame.fillStyle(0xffffff); this.gGame.fillCircle(this.bx, this.by, BALL_R);
  }
}
