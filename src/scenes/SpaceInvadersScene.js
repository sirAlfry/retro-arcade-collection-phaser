import Phaser from '../lib/phaser.esm.min.js';
import { useTouchLayout, bindHint, pick, createPauseMenu, SYS, onPauseKeys } from '../shared/SceneKit.js';

const W = 800, H = 600;
const SHIP_Y = H - 60;          // ship centre
const FIRE_COOLDOWN = 280;      // ms between two player shots
const INVULNERABLE_MS = 1000;   // after being hit

export default class SpaceInvadersScene extends Phaser.Scene {
  constructor() { super({ key: 'SpaceInvadersScene' }); }

  create() {
    // Phaser reuses the scene instance: reset per-run flags/timers here
    this._leaving = false;
    this.enemyTimer = null;
    this.shootTimer = null;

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
    this.cursors = this.input.keyboard.createCursorKeys();
    this.keyA = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.A);
    this.keyD = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.D);

    this.enemyTimer    = this.time.addEvent({ delay: 600, loop: true, callback: this._moveEnemies, callbackScope: this });
    this.shootTimer    = this.time.addEvent({ delay: 800, loop: true, callback: this._enemyShoot, callbackScope: this });

    useTouchLayout(this, {
      system: [SYS.pause(), SYS.restart(), SYS.menu()],
      dpad: { left: 'ArrowLeft', right: 'ArrowRight', axis: 'x', mode: 'hold' },
      actions: [{ icon: 'fire', label: 'Fuoco', key: 'Space', mode: 'hold', big: true }],
    });
  }

  _reset() {
    this.shipX = W / 2;
    this.bullets = [];
    this.enemyBullets = [];
    this.score = 0;
    this.lives = 3;
    this.level = 1;
    this.paused = false;
    this.ended = false;
    this.enemyDir = 1;
    this.nextShot = 0;
    this.invulnerableUntil = 0;
    this.pointers = new Map();   // active touches/mouse buttons on the canvas → x
    this.enemies = this._spawnEnemies(4);
    // Reset timer speeds (may have sped up through levels)
    if (this.enemyTimer) this.enemyTimer.delay = 600;
    if (this.shootTimer) this.shootTimer.delay = 800;
  }

  _spawnEnemies(rows) {
    const list = [];
    for (let r = 0; r < rows; r++)
      for (let c = 0; c < 8; c++)
        list.push({ x: 80 + c * 64, y: 50 + r * 48 });
    return list;
  }

  _buildGraphics() {
    const bg = this.add.graphics().setDepth(0);
    bg.fillStyle(0x000008); bg.fillRect(0, 0, W, H);

    this.gGame  = this.add.graphics().setDepth(2);
    this.hudTxt = this.add.text(10, 10, '', { fontFamily: 'monospace', fontSize: '16px', color: '#b4f0b4' }).setDepth(10);
    this.hintTxt = this.add.text(W/2, H - 12, '', {
      fontFamily: 'monospace', fontSize: '13px', color: '#9a9ab8',
    }).setOrigin(0.5).setDepth(10);
    bindHint(this, this.hintTxt,
      '←→/A-D: muovi  SPAZIO: spara  |  ESC/P: pausa  M: menu',
      'Trascina: muovi  |  Tieni premuto: spara');

    this.endTxt = this.add.text(W/2, H/2 - 30, '', {
      fontFamily: 'monospace', fontSize: '30px', color: '#f0c850',
      stroke: '#000', strokeThickness: 4,
    }).setOrigin(0.5).setDepth(20).setVisible(false);
    this.endSub = this.add.text(W/2, H/2 + 20, '', {
      fontFamily: 'monospace', fontSize: '16px', color: '#dcdcdc', align: 'center',
      stroke: '#000', strokeThickness: 4,
    }).setOrigin(0.5).setDepth(20).setVisible(false);
    this._updateHUD();
  }

  _updateHUD() {
    this.hudTxt.setText(`SCORE: ${this.score}  LEVEL: ${this.level}  VITE: ${this.lives}`);
  }

  _setupInput() {
    const kb = this.input.keyboard;
    kb.addCapture('LEFT,RIGHT,SPACE');
    onPauseKeys(this, (e) => {
      // On the end screen there is nothing to pause: ESC means "exit" → back to the menu
      if (this.ended) { if (e?.keyCode === 27) this._returnToMenu(); return; }
      this._setPaused(!this.paused);
    });
    kb.on('keydown-M', () => this._returnToMenu());
    kb.on('keydown-R', () => this._restart());

    // Touch / mouse: the ship follows the finger, keeping it pressed fires
    this.input.on('pointerdown', (p) => { if (!this.paused && !this.ended) this.pointers.set(p.id, p.x); });
    this.input.on('pointermove', (p) => { if (this.pointers.has(p.id)) this.pointers.set(p.id, p.x); });
    const up = (p) => this.pointers.delete(p.id);
    this.input.on('pointerup', up);
    this.input.on('pointerupoutside', up);
  }

  _setPaused(on) {
    this.paused = on;
    this.pointers.clear();
    if (on) this.pauseMenu.show(); else this.pauseMenu.hide();
  }

  autoPause() {
    if (!this.ended && !this.paused && !this._leaving) this._setPaused(true);
  }

  _restart() {
    this._reset();
    this.pauseMenu.hide();
    this.endTxt.setVisible(false);
    this.endSub.setVisible(false);
    this._updateHUD();
  }

  _moveEnemies() {
    if (this.paused || this.ended) return;
    let shift = false;
    this.enemies.forEach(e => {
      e.x += this.enemyDir * 12;
      if (e.x < 20 || e.x > W - 20) shift = true;
    });
    if (shift) {
      this.enemyDir *= -1;
      this.enemies.forEach(e => { e.y += 18; });
      this.enemyTimer.delay = Math.max(200, 600 - this.level * 60);
    }

    // Check if enemies reached player
    if (this.enemies.some(e => e.y >= H - 70)) this._endGame('HAI PERSO!');
  }

  _enemyShoot() {
    if (this.paused || this.ended || !this.enemies.length) return;
    const shooter = this.enemies[Math.floor(Math.random() * this.enemies.length)];
    this.enemyBullets.push({ x: shooter.x, y: shooter.y + 16 });
  }

  _returnToMenu() {
    if (this._leaving) return;
    this._leaving = true;
    this.cameras.main.fadeOut(200, 0, 0, 0);
    this.time.delayedCall(220, () => this.scene.start('LauncherScene'));
  }

  _endGame(msg) {
    if (this.ended) return;
    this.ended = true;
    this.pointers.clear();
    this.endTxt.setText(msg).setVisible(true);
    this.endSub.setText(`Score: ${this.score}  Level: ${this.level}\n\n` +
      pick('R: rigioca   M/ESC: menu', 'Riavvia o torna al Menu con i pulsanti')).setVisible(true);
  }

  _tryShoot(time) {
    if (time < this.nextShot) return;
    this.nextShot = time + FIRE_COOLDOWN;
    this.bullets.push({ x: this.shipX, y: H - 76 });
  }

  update(time, delta) {
    this._draw(time);
    if (this.paused || this.ended) return;
    const dt = Math.min(delta, 50) / 16.67;

    // Ship movement: keyboard / virtual pad …
    if (this.cursors.left.isDown  || this.keyA.isDown) this.shipX -= 5 * dt;
    if (this.cursors.right.isDown || this.keyD.isDown) this.shipX += 5 * dt;
    // … or follow the first finger / mouse button held on the canvas
    let pointerFire = false;
    if (this.pointers.size) {
      const target = this.pointers.values().next().value;
      this.shipX += Phaser.Math.Clamp(target - this.shipX, -9 * dt, 9 * dt);
      pointerFire = true;
    }
    this.shipX = Phaser.Math.Clamp(this.shipX, 20, W - 20);

    // Fire: a quick tap (JustDown) or keeping SPACE / the finger pressed (auto-fire)
    const space = this.cursors.space;
    if (Phaser.Input.Keyboard.JustDown(space) || space.isDown || pointerFire) this._tryShoot(time);

    // Move player bullets
    this.bullets = this.bullets.filter(b => {
      b.y -= 10 * dt;
      if (b.y < 0) return false;
      // Hit enemy
      for (let i = this.enemies.length - 1; i >= 0; i--) {
        const e = this.enemies[i];
        if (Math.abs(b.x - e.x) < 20 && Math.abs(b.y - e.y) < 16) {
          this.enemies.splice(i, 1);
          this.score += 10;
          return false;
        }
      }
      return true;
    });

    // Move enemy bullets
    this.enemyBullets = this.enemyBullets.filter(eb => {
      eb.y += 7 * dt;
      if (eb.y > H) return false;
      if (Math.abs(eb.x - this.shipX) < 20 && Math.abs(eb.y - SHIP_Y) < 16) {
        if (time < this.invulnerableUntil) return false;   // already hit: absorb
        this.lives--;
        this.invulnerableUntil = time + INVULNERABLE_MS;
        if (this.lives <= 0) this._endGame('HAI PERSO!');
        return false;
      }
      return true;
    });

    // Next level
    if (!this.enemies.length) {
      this.level++;
      this.enemies = this._spawnEnemies(Math.min(4 + this.level - 1, 7));
      this.enemyDir = 1;
      this.enemyBullets = [];
      this.enemyTimer.delay = Math.max(200, 600 - this.level * 60);
    }

    this._updateHUD();
  }

  _draw(time) {
    const g = this.gGame;
    g.clear();

    // Ship (triangle) — blinks while invulnerable
    const blink = time < this.invulnerableUntil && Math.floor(time / 100) % 2 === 0;
    if (!blink) {
      g.fillStyle(0xc8c8ff);
      g.fillTriangle(this.shipX, H - 76, this.shipX - 16, H - 44, this.shipX + 16, H - 44);
    }

    // Enemies
    this.enemies.forEach(e => {
      g.fillStyle(0xdc5050); g.fillRect(e.x - 12, e.y - 8, 24, 16);
      // Antennae
      g.lineStyle(1, 0xff9090, 1);
      g.beginPath(); g.moveTo(e.x - 6, e.y - 8); g.lineTo(e.x - 8, e.y - 14); g.strokePath();
      g.beginPath(); g.moveTo(e.x + 6, e.y - 8); g.lineTo(e.x + 8, e.y - 14); g.strokePath();
    });

    // Player bullets
    this.bullets.forEach(b => { g.fillStyle(0xffff78); g.fillRect(b.x - 2, b.y, 4, 8); });
    // Enemy bullets
    this.enemyBullets.forEach(eb => { g.fillStyle(0xff6464); g.fillRect(eb.x - 2, eb.y, 4, 8); });
  }
}
