import Phaser from '../lib/phaser.esm.min.js';
import { useTouchLayout, bindHint, pick, createPauseMenu, SYS, noRepeat } from '../shared/SceneKit.js';

const W = 800, H = 600;
const PW = 10, PH = 80, BALL_R = 8, MAX_SPD = 12;
const L_X = 30, R_X = W - 30 - PW;      // paddle left edges
const WIN_SCORE = 11;

const MODES = ['2P', '1P', 'AI'];
const MODE_LABEL = {
  '2P': '2 GIOCATORI',
  '1P': '1P vs CPU (facile)',
  'AI': '1P vs CPU (difficile)',
};

export default class PongScene extends Phaser.Scene {
  constructor() { super({ key: 'PongScene' }); }

  _reset() {
    this.lY = H / 2; this.rY = H / 2;
    this.lTarget = null; this.rTarget = null;   // touch / mouse drag targets
    this.scoreL = 0; this.scoreR = 0;
    this.paused = false;
    this.winner = null;
    this._resetBall();
  }

  _buildGraphics() {
    const bg = this.add.graphics().setDepth(0);
    bg.fillStyle(0x14142a); bg.fillRect(0, 0, W, H);

    this.gTrail = this.add.graphics().setDepth(1);
    this.gGame  = this.add.graphics().setDepth(2);

    this.scoreL_txt = this.add.text(W/2 - 60, 24, '0', {
      fontFamily: 'monospace', fontSize: '32px', color: '#b4f0b4',
    }).setOrigin(0.5).setDepth(10);
    this.scoreR_txt = this.add.text(W/2 + 60, 24, '0', {
      fontFamily: 'monospace', fontSize: '32px', color: '#b4f0b4',
    }).setOrigin(0.5).setDepth(10);
    this.modeTxt = this.add.text(10, 10, '', {
      fontFamily: 'monospace', fontSize: '14px', color: '#dcdcdc',
    }).setDepth(10);
    this.hintTxt = this.add.text(10, H - 22, '', {
      fontFamily: 'monospace', fontSize: '13px', color: '#9a9ab8',
    }).setDepth(10);
    bindHint(this, this.hintTxt,
      'W/S: P1  ↑↓: P2  |  TAB: modalità  |  SPAZIO/P: pausa  |  ESC: menu',
      'Trascina a sinistra: P1  |  a destra: P2 (modalità 2 giocatori)');

    this.winTxt = this.add.text(W/2, H/2 - 40, '', {
      fontFamily: 'monospace', fontSize: '28px', color: '#fac864',
      stroke: '#000', strokeThickness: 4,
    }).setOrigin(0.5).setDepth(20).setVisible(false);
    this.winSub = this.add.text(W/2, H/2 + 16, '', {
      fontFamily: 'monospace', fontSize: '16px', color: '#dcdcdc', align: 'center',
      stroke: '#000', strokeThickness: 4,
    }).setOrigin(0.5).setDepth(20).setVisible(false);

    this._updateModeText();
  }

  _updateModeText() {
    this.modeTxt.setText(`Modalità: ${MODE_LABEL[this.mode]}`);
  }

  _setupInput() {
    const kb = this.input.keyboard;
    // TAB must be captured, otherwise the browser moves the focus away from the game
    kb.addCapture('TAB,SPACE,UP,DOWN');
    kb.on('keydown-TAB',   noRepeat(() => this._nextMode()));
    kb.on('keydown-SPACE', () => {
      if (this.winner) { this._newMatch(); return; }       // rematch
      this._setPaused(!this.paused);
    });
    kb.on('keydown-ENTER', () => { if (this.winner) this._newMatch(); });
    kb.on('keydown-P',   noRepeat(() => { if (!this.winner) this._setPaused(!this.paused); }));
    kb.on('keydown-ESC', noRepeat(() => this._returnToMenu()));
    kb.on('keydown-R',   () => this._newMatch());

    // Touch / mouse drag: left half → left paddle, right half → right paddle (2P only)
    const drag = (p) => {
      if (this.paused || this.winner) return;
      if (this.mode === '2P' && p.x > W / 2) this.rTarget = p.y;
      else this.lTarget = p.y;
    };
    this.input.on('pointerdown', drag);
    this.input.on('pointermove', (p) => { if (p.isDown) drag(p); });
  }

  _nextMode() {
    this.mode = MODES[(MODES.indexOf(this.mode) + 1) % MODES.length];
    this._updateModeText();
    this._newMatch();
  }

  _newMatch() {
    this._reset();
    this.pauseMenu.hide();
    this.winTxt.setVisible(false);
    this.winSub.setVisible(false);
  }

  _setPaused(on) {
    this.paused = on;
    if (on) this.pauseMenu.show(); else this.pauseMenu.hide();
  }

  autoPause() {
    if (!this.winner && !this.paused && !this._leaving) this._setPaused(true);
  }

  _resetBall() {
    this.bx = W / 2; this.by = H / 2;
    const ang = (Math.random() * 0.4 - 0.2);
    this.bvx = (Math.random() < 0.5 ? 1 : -1) * 6;
    this.bvy = Math.sin(ang) * 4;
    this.trail = [];
  }

  _aiMove(paddleY, difficulty) {
    const spd = [4, 5, 6][difficulty - 1] || 5;
    if (difficulty === 1 && Math.random() < 0.4) return 0;
    if (paddleY + 10 < this.by) return spd;
    if (paddleY - 10 > this.by) return -spd;
    return 0;
  }

  _clampSpeed() {
    const spd = Math.hypot(this.bvx, this.bvy);
    if (spd > MAX_SPD) { this.bvx *= MAX_SPD / spd; this.bvy *= MAX_SPD / spd; }
  }

  _returnToMenu() {
    if (this._leaving) return;
    this._leaving = true;
    this.cameras.main.fadeOut(200, 0, 0, 0);
    this.time.delayedCall(220, () => this.scene.start('LauncherScene'));
  }

  create() {
    // Phaser reuses the scene instance: reset per-run flags here
    this._leaving = false;
    if (!this.mode) this.mode = '2P';   // the chosen mode survives restarts

    this._reset();
    this._buildGraphics();
    this.pauseMenu = createPauseMenu(this, {
      items: [
        { label: 'Riprendi',   key: 'SPAZIO/P', action: () => this._setPaused(false) },
        { label: 'Ricomincia', key: 'R',      action: () => this._newMatch() },
        { label: 'Menu',       key: 'ESC',    action: () => this._returnToMenu() },
      ],
    });
    this._setupInput();

    // Pre-create cursor keys and WASD keys for polling
    this.cursors = this.input.keyboard.createCursorKeys();
    this.keyW = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.W);
    this.keyS = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.S);

    useTouchLayout(this, {
      system: [SYS.pause('Space'), SYS.restart(), SYS.mode('Tab'), SYS.menu('Escape')],
    });
  }

  /** Moves a paddle towards a drag target (fast, but not a teleport). */
  _follow(y, target, dt) {
    if (target === null) return y;
    const maxStep = 14 * dt;
    return y + Phaser.Math.Clamp(target - y, -maxStep, maxStep);
  }

  update(time, delta) {
    this._draw();
    if (this.paused || this.winner) return;
    const dt = Math.min(delta, 50) / 16.67;   // clamp: no huge jumps after a lag spike

    // Player 1 (left paddle): keyboard has priority over the drag target
    if (this.keyW.isDown || this.keyS.isDown) this.lTarget = null;
    if (this.keyW.isDown) this.lY -= 6 * dt;
    if (this.keyS.isDown) this.lY += 6 * dt;
    this.lY = this._follow(this.lY, this.lTarget, dt);
    this.lY = Phaser.Math.Clamp(this.lY, PH/2, H - PH/2);

    // Player 2 / AI (right paddle)
    if (this.mode === '2P') {
      if (this.cursors.up.isDown || this.cursors.down.isDown) this.rTarget = null;
      if (this.cursors.up.isDown)   this.rY -= 6 * dt;
      if (this.cursors.down.isDown) this.rY += 6 * dt;
      this.rY = this._follow(this.rY, this.rTarget, dt);
    } else {
      const diff = this.mode === 'AI' ? 3 : 1;
      this.rY += this._aiMove(this.rY, diff) * dt;
    }
    this.rY = Phaser.Math.Clamp(this.rY, PH/2, H - PH/2);

    // Ball
    this.trail.push({ x: this.bx, y: this.by, life: 10 });
    this.trail = this.trail.filter(t => t.life-- > 0);

    this.bx += this.bvx * dt;
    this.by += this.bvy * dt;

    // Top / bottom wall
    if (this.by - BALL_R <= 0) { this.by = BALL_R;     this.bvy = Math.abs(this.bvy); }
    if (this.by + BALL_R >= H) { this.by = H - BALL_R; this.bvy = -Math.abs(this.bvy); }

    // Paddle collisions: only while the ball moves towards the paddle and has not
    // already passed it (otherwise it could "bounce" off the back of the paddle)
    const hitsY = (py) => this.by + BALL_R >= py - PH/2 && this.by - BALL_R <= py + PH/2;
    if (this.bvx < 0 && this.bx - BALL_R <= L_X + PW && this.bx >= L_X && hitsY(this.lY)) {
      this.bx = L_X + PW + BALL_R;
      this.bvx = Math.abs(this.bvx);
      this.bvy += ((this.by - this.lY) / (PH/2)) * 3;
      this._clampSpeed();
    }
    if (this.bvx > 0 && this.bx + BALL_R >= R_X && this.bx <= R_X + PW && hitsY(this.rY)) {
      this.bx = R_X - BALL_R;
      this.bvx = -Math.abs(this.bvx);
      this.bvy += ((this.by - this.rY) / (PH/2)) * 3;
      this._clampSpeed();
    }

    // Goals
    if (this.bx < -BALL_R)     { this.scoreR++; this._resetBall(); this._checkWin(); }
    if (this.bx > W + BALL_R)  { this.scoreL++; this._resetBall(); this._checkWin(); }
  }

  _draw() {
    this.scoreL_txt.setText(String(this.scoreL));
    this.scoreR_txt.setText(String(this.scoreR));

    const g = this.gGame;
    g.clear();

    // Center dashes
    g.lineStyle(2, 0x505064, 0.7);
    for (let y = 0; y < H; y += 24) { g.beginPath(); g.moveTo(W/2, y+8); g.lineTo(W/2, y+16); g.strokePath(); }

    // Paddles
    g.fillStyle(0xf0f0f0);
    g.fillRect(L_X, this.lY - PH/2, PW, PH);
    g.fillRect(R_X, this.rY - PH/2, PW, PH);

    // Trail
    this.gTrail.clear();
    this.trail.forEach(t => {
      this.gTrail.fillStyle(0x787878, t.life / 10 * 0.5);
      this.gTrail.fillCircle(t.x, t.y, BALL_R * 0.7);
    });

    // Ball
    if (!this.winner) { g.fillStyle(0xf0f0f0); g.fillCircle(this.bx, this.by, BALL_R); }
  }

  _checkWin() {
    if (this.scoreL < WIN_SCORE && this.scoreR < WIN_SCORE) return;
    const leftWins = this.scoreL >= WIN_SCORE;
    this.winner = leftWins ? 'SINISTRA' : 'DESTRA';
    let title = `PLAYER ${this.winner} VINCE!`;
    if (this.mode !== '2P') title = leftWins ? 'HAI VINTO!' : 'VINCE LA CPU!';
    this.winTxt.setText(title).setVisible(true);
    this.winSub.setText(`${this.scoreL} - ${this.scoreR}\n\n` + pick(
      'SPAZIO/INVIO: rivincita   TAB: cambia modalità   ESC: menu',
      'Riavvia: rivincita   Modalità: cambia avversario',
    )).setVisible(true);
  }
}
