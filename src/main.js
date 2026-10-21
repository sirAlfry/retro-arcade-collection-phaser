import Phaser from './lib/phaser.esm.min.js';
import VirtualPad from './ui/VirtualPad.js';

import LauncherScene   from './scenes/LauncherScene.js';
import SnakeScene      from './scenes/SnakeScene.js';
import TetrisScene     from './scenes/TetrisScene.js';
import PongScene       from './scenes/PongScene.js';
import BreakoutScene   from './scenes/BreakoutScene.js';
import SpaceInvScene   from './scenes/SpaceInvadersScene.js';
import MazeScene       from './scenes/MazeRunnerScene.js';
import MemoryScene     from './scenes/MemoryGameScene.js';
import Puzzle15Scene   from './scenes/Puzzle15Scene.js';
import TicTacToeScene  from './scenes/TicTacToeScene.js';

// Expose Phaser globally (handy for debugging from the browser console)
window.Phaser = Phaser;

const config = {
  // AUTO = WebGL when available, Canvas 2D fallback on devices/browsers without WebGL
  type: Phaser.AUTO,
  parent: 'game',
  width: 800,
  height: 600,
  backgroundColor: '#14142a',
  input: {
    activePointers: 3,       // multi-touch (e.g. two players on the same tablet in Pong)
  },
  scene: [
    LauncherScene,
    SnakeScene,
    TetrisScene,
    PongScene,
    BreakoutScene,
    SpaceInvScene,
    MazeScene,
    MemoryScene,
    Puzzle15Scene,
    TicTacToeScene,
  ],
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },
};

const game = new Phaser.Game(config);

// On-screen gamepad for touch devices
VirtualPad.init(game);

game.events.once('ready', () => document.getElementById('boot')?.remove());

// Auto-pause when the tab is hidden / the phone is locked / a call arrives
game.events.on('hidden', () => {
  game.scene.getScenes(true).forEach((scene) => scene.autoPause?.());
});

// Offline support + installable app (only on HTTPS, never on localhost to avoid stale dev caches)
const isLocal = ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname);
if ('serviceWorker' in navigator && location.protocol === 'https:' && !isLocal) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch((err) => console.warn('Service worker non registrato:', err));
  });
}
