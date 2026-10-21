/*
 * Service worker — gioco giocabile anche offline e installabile come app.
 * Strategia "network first": se c'è rete si scarica sempre la versione più
 * recente (niente file vecchi dopo un aggiornamento); senza rete si usa la cache.
 * Viene registrato da src/main.js solo su HTTPS (es. GitHub Pages), mai su localhost.
 */
const CACHE = 'retro-arcade-v3';

const CORE = [
  './',
  './index.html',
  './manifest.json',
  './assets/icons/icon-192.png',
  './assets/icons/icon-512.png',
  './assets/icons/favicon-32.png',
  './src/main.js',
  './src/lib/phaser.esm.min.js',
  './src/ui/VirtualPad.js',
  './src/ui/virtual-pad.css',
  './src/shared/SceneKit.js',
  './src/scenes/LauncherScene.js',
  './src/scenes/SnakeScene.js',
  './src/scenes/TetrisScene.js',
  './src/scenes/PongScene.js',
  './src/scenes/BreakoutScene.js',
  './src/scenes/SpaceInvadersScene.js',
  './src/scenes/MazeRunnerScene.js',
  './src/scenes/MemoryGameScene.js',
  './src/scenes/Puzzle15Scene.js',
  './src/scenes/TicTacToeScene.js',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(CORE)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;

  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then((cache) => cache.put(req, copy));
        }
        return res;
      })
      .catch(() =>
        caches.match(req, { ignoreSearch: true })
          .then((cached) => cached || caches.match('./index.html'))
      )
  );
});
