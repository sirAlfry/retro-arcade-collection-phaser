# 🕹️ Retro Arcade Collection — Phaser 4

> 🇬🇧 **In short:** nine classic arcade games in JavaScript and Phaser 4, playable in the browser on desktop and mobile, even offline. Synthwave launcher, chiptune audio generated in code and an unbeatable Tic Tac Toe AI. **[Play now](https://siralfry.github.io/retro-arcade-collection-phaser/)**

> Nove minigiochi arcade classici in **JavaScript + Phaser 4**, con un launcher synthwave, audio chiptune sintetizzato in tempo reale e zero file di risorse obbligatori. È l'edizione web della [versione Python/Pygame](https://github.com/sirAlfry/retro-arcade-collection), allineata alla sua **v3.0.0**, e si gioca da **PC, tablet e smartphone**.

<p align="center">
  <img src="assets/retro_arcade_collection.png" alt="Retro Arcade Collection - 9 minigiochi arcade" width="800"/>
</p>

![JavaScript](https://img.shields.io/badge/JavaScript-ES2022-F7DF1E?style=flat&logo=javascript&logoColor=black)
![Phaser](https://img.shields.io/badge/Phaser-4.1.0-8b5cf6?style=flat&logo=phaser&logoColor=white)
![Tests](https://img.shields.io/badge/tests-node%3Atest%20%2B%20Playwright-0A9EDC?style=flat&logo=nodedotjs&logoColor=white)
![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)
![Platform](https://img.shields.io/badge/platform-Desktop%20%7C%20Tablet%20%7C%20Smartphone-lightgrey)

<p align="center">
  <a href="https://siralfry.github.io/retro-arcade-collection-phaser/">
    <img src="https://img.shields.io/badge/▶%20GIOCA%20ORA-GitHub%20Pages-22c55e?style=for-the-badge&logo=github" alt="Gioca ora"/>
  </a>
</p>

---

## ✨ Highlights

- 🎮 **9 giochi classici** in un unico launcher: griglia prospettica animata, stelle, glow al neon, filtro CRT
- 🔤 **Font bitmap 5×7 fatto a mano**: titoli in vero pixel-art, nitidi a ogni scala, nessun file font da scaricare
- 🔊 **Audio chiptune sintetizzato al volo** con la Web Audio API (onde quadre, triangolari e rumore, come i chip anni '80): nessun file audio
- 🧠 **Motore AI** con Minimax + tabella di trasposizione e Alpha-Beta: al Tris la CPU "Impossibile" è dimostrata imbattibile da un test esaustivo
- 💾 **Record e impostazioni persistenti** nel browser, con recupero automatico dei salvataggi danneggiati (e i record della v1.x importati da soli)
- 📱 **Multi-dispositivo**: tastiera e mouse su PC, **gamepad virtuale + gesti touch** su smartphone e tablet, layout verticale e orizzontale, **multi-touch** (Pong in due sullo stesso tablet)
- 📲 **Installabile come app** (PWA): icona nella home, schermo intero e gioco **offline**
- 🖥️ **Schermo intero** (F11) e **screenshot PNG** (F9), pausa automatica quando cambi scheda
- 🌍 **Italiano e inglese**: segue la lingua del browser, `L` nel launcher per cambiarla
- ✅ **77 test automatici** sulla logica (Node, niente browser) + **smoke test** che gioca davvero tutti i giochi in Chromium, lint con ESLint
- 🌐 **Zero installazione per giocare**: basta un server HTTP statico e un browser moderno, nessun bundler

## 🖼️ Screenshot

![I nove giochi](docs/screenshots/gallery.png)

| Launcher | Menu di pausa |
|---|---|
| ![Launcher](docs/screenshots/launcher.png) | ![Pausa](docs/screenshots/pause_menu.png) |

| Smartphone in orizzontale (gamepad virtuale) | In verticale |
|---|---|
| ![Smartphone orizzontale](docs/screenshots/mobile.png) | <img src="docs/screenshots/mobile_portrait.png" alt="Smartphone verticale" width="220"/> |

## 🎮 Giochi inclusi

| Gioco | Caratteristiche principali |
|-------|---------------------------|
| **Tic Tac Toe** | VS CPU (Facile / Medio / Impossibile) o 2 giocatori, chi inizia si alterna, segni al neon animati, linea vincente animata |
| **Snake** | Input bufferizzato (curve rapide), frutto bonus a tempo con barra, particelle, velocità crescente |
| **Tetris** | Rotazione **SRS** con wall kick, **7-bag**, lock delay, hold, ghost piece, 3 pezzi in anteprima, auto-shift (DAS/ARR) |
| **Pong** | CPU che **prevede i rimbalzi** con 3 livelli, palla che accelera, angolo di rimbalzo controllabile, countdown al servizio |
| **Breakout** | 5 livelli (poi ciclici e più veloci), mattoni da 1-3 colpi, collisioni sub-step, power-up: paddle largo, multi-palla, rallentatore, vita |
| **Space Invaders** | 3 tipi di alieni animati, marcia che accelera col classico basso a 4 note, scudi che si sgretolano, UFO bonus |
| **Maze Runner** | Labirinti perfetti generati con DFS, 4 difficoltà incluso **"al buio"** con torcia, suggerimento **BFS** (+10 s) |
| **Memory Game** | 3 griglie (4×3, 6×3, 6×4), 12 icone pixel-art, vero flip 3D, combo, giocabile anche da tastiera |
| **Puzzle 15** | Sempre risolvibile (test di parità corretto), scorrimento di intere file con un clic, tessere al posto giusto evidenziate |

## 🚀 Avvio rapido

### Requisiti

- Un browser moderno (Chrome, Edge, Firefox, Safari)
- [Node.js](https://nodejs.org/) **18** o superiore — solo per il server di sviluppo e i test
- In alternativa a Node: qualsiasi server HTTP statico (Python, Live Server di VS Code…)

### Setup

```bash
# Clona la repo
git clone https://github.com/sirAlfry/retro-arcade-collection-phaser.git
cd retro-arcade-collection-phaser

# Installa gli strumenti di sviluppo (server, lint, test nel browser)
npm install

# Avvia
npm run dev
```

Apri **http://localhost:3000** nel browser.

> ⚠️ **Il gioco usa gli ES Modules** e non funziona aprendo `index.html` con un doppio clic (`file://`): in quel caso la pagina mostra un avviso con le istruzioni. Serve un server HTTP.
> Perché? I browser, per sicurezza, non caricano moduli JavaScript da file locali. Approfondimento: <https://developer.mozilla.org/docs/Web/JavaScript/Guide/Modules>

### Alternative senza Node

```bash
# Python 3 (lo hai già se usi la versione Python del progetto)
python -m http.server 3000

# oppure con VS Code: installa l'estensione "Live Server" e clicca "Go Live"
```

## 📱 Giocare da smartphone e tablet

### Dal PC al telefono (stessa rete Wi-Fi)

1. Avvia il server sul PC con `npm run dev`: `serve` stampa anche un indirizzo **Network**, ad esempio `http://192.168.1.23:3000`.
   Con Python (`python -m http.server 3000`) l'indirizzo IP del PC si trova con `ipconfig` (Windows) alla voce *Indirizzo IPv4*.
2. Apri quell'indirizzo dal browser del telefono o del tablet.
3. Se non si apre, al primo avvio Windows chiede di **consentire Node.js/Python nel firewall** per le *reti private*: accetta.

> 💡 Per provare senza telefono: in Chrome/Edge apri gli **Strumenti per sviluppatori** (`F12`) → icona **Toggle device toolbar** (`Ctrl+Shift+M`) e scegli un dispositivo. Il gamepad virtuale compare automaticamente.
> Guida ufficiale: <https://developer.chrome.com/docs/devtools/device-mode>

### Installarlo come app

Dalla versione pubblicata (GitHub Pages, HTTPS):

- **Android (Chrome)**: menu ⋮ → **Installa app** / *Aggiungi a schermata Home*
- **iPhone/iPad (Safari)**: pulsante **Condividi** → **Aggiungi alla schermata Home**

L'app si apre a schermo intero e, dopo la prima visita, funziona anche **offline** grazie al service worker (`sw.js`).
Per approfondire: <https://web.dev/learn/pwa>

### Come si adatta lo schermo

| Dispositivo | Layout |
|-------------|--------|
| PC / laptop | Solo il gioco, centrato e scalato alla finestra (pulsante ⛶ per lo schermo intero) |
| Telefono in orizzontale | Croce direzionale a sinistra, pulsanti azione a destra, gioco al centro |
| Telefono in verticale | Gioco in alto, controlli sotto (zona dei pollici) |
| Tablet | Come sopra, con controlli più grandi; il multi-touch permette di giocare a **Pong in due sullo stesso tablet** |

Il gamepad virtuale si mostra **da solo** quando tocchi lo schermo e si nasconde quando usi una **tastiera fisica** (es. iPad con tastiera). Puoi anche mostrarlo/nasconderlo a mano con l'icona 🎮: la scelta viene ricordata. Nei menu (pausa, fine partita, scelta della modalità) le voci si **toccano direttamente**.

## 🎯 Controlli

### Launcher

| Tastiera / Mouse | Touch | Azione |
|------------------|-------|--------|
| ⬆️ ⬇️ ⬅️ ➡️ / WASD / mouse | — | Scegli il gioco |
| `Invio` / `Spazio` / clic | Tocca la tessera | Avvia il gioco selezionato |
| `1` … `9` | — | Avvia direttamente il gioco numero N |
| `C` | Pulsante *Crediti* | Crediti (chiudi con `ESC`, `C` o un tocco) |
| `M` | Pulsante *Audio* | Audio on/off |
| `V` | Pulsante *CRT* | Filtro CRT on/off |
| `L` (launcher) | Pulsante *EN* / *IT* | Cambia lingua |

### Ovunque

| Tasto | Azione |
|-------|--------|
| `F11` (o `Alt+Invio`) | Schermo intero on/off |
| `F9` | Screenshot: il browser scarica un PNG (`F12` nei browser apre gli Strumenti per sviluppatori) |
| `ESC` / `P` (in gioco) | Menu di pausa: Riprendi · Ricomincia · Audio · Filtro CRT · Torna al menu (scorciatoie `R` `M`) |
| `R` (in gioco) | Ricomincia subito la partita |

<details>
<summary><b>Controlli di ogni gioco</b></summary>

| Gioco | Tastiera / Mouse | Touch |
|-------|------------------|-------|
| Tic Tac Toe | Clic o frecce + `Invio` · `TAB` VS CPU / 2 giocatori · `1` `2` `3` difficoltà CPU | Tocca la casella · pulsanti *Modalità* e *CPU* |
| Snake | Frecce o WASD | Croce direzionale o **swipe** |
| Tetris | `←` `→` muovi · `↓` soft drop · `Spazio` hard drop · `↑`/`X` ruota · `Z` ruota indietro · `C`/`Shift` hold | **Trascina** per muovere, **tocca** per ruotare, **swipe veloce giù** per il drop, pulsanti *Ruota / Drop / HOLD* |
| Pong | Giocatore 1: `W` `S` (in 1P anche le frecce) · Giocatore 2: `↑` `↓` · `Spazio` pausa | **Trascina** sulla metà sinistra (G1) o destra (G2) |
| Breakout | Mouse o frecce / `A` `D` · `Spazio` o clic per lanciare la palla | **Trascina** la racchetta, **tocca** per lanciare |
| Space Invaders | Frecce o `A` `D` · `Spazio` spara (tieni premuto = fuoco continuo, max 2 colpi in volo) | **Trascina** per muovere, **tieni premuto** per sparare |
| Maze Runner | Frecce o WASD (tieni premuto per correre) · `H` suggerimento | Croce (tieni premuto per correre) o **swipe** · pulsante *Aiuto* |
| Memory Game | Clic, oppure frecce + `Invio` | Tocca le carte |
| Puzzle 15 | Clic su una tessera nella riga/colonna del buco · frecce · `R` rimescola | Tocca la tessera |

</details>

> ⌨️ **ESC a schermo intero**: i browser usano `ESC` per uscire dallo schermo intero.
> - **Chrome / Edge**: grazie alla [Keyboard Lock API](https://developer.mozilla.org/docs/Web/API/Keyboard_API) `ESC` arriva al gioco (pausa); per uscire dallo schermo intero **tieni premuto `ESC`** (o usa il pulsante ⛶).
> - **Firefox / Safari**: `ESC` chiude lo schermo intero e il gioco **va in pausa da solo**.
> - In ogni caso `P` funziona sempre come tasto pausa alternativo.

## 💾 Record e impostazioni

I record (punteggi, tempi migliori, mosse minime, vittorie a Tris e a Pong) e le impostazioni (audio, filtro CRT, ultimo gioco scelto, ultima modalità scelta in ogni gioco) sono salvati nel **`localStorage`** del browser, sotto la chiave **`retro_arcade`**, con lo stesso formato del `scores.json` della versione Python:

```json
{ "version": 1,
  "scores":   { "snake": 120, "tetris": 4200, "maze_time_medium": 75.3 },
  "settings": { "sound": true, "crt": true, "last_game": 4 } }
```

- I record della **versione 1.x** (chiave `retro_scores`) vengono **importati automaticamente** al primo avvio.
- Se il salvataggio risulta danneggiato viene spostato in `retro_arcade.corrupt` e il gioco riparte da zero senza bloccarsi.
- In navigazione privata o con lo storage bloccato si gioca lo stesso (i record durano fino alla chiusura della scheda).
- Ogni browser e ogni dispositivo ha i suoi record (il `localStorage` non si sincronizza).

**Per azzerare i record**: Strumenti per sviluppatori (`F12`) → **Application** (Chrome/Edge) o **Archiviazione** (Firefox) → *Local Storage* → elimina `retro_arcade`. Oppure, dalla console: `localStorage.removeItem('retro_arcade')`.
Approfondimento: <https://developer.mozilla.org/docs/Web/API/Window/localStorage>

## 🏗️ Architettura

```
retro-arcade-collection-phaser/
├── index.html                  # Entry point: layout responsive + gamepad virtuale
├── manifest.json               # PWA: nome, icone, schermo intero
├── sw.js                       # Service worker (offline, solo su HTTPS)
├── src/
│   ├── main.js                 # Configurazione di Phaser + elenco delle scene
│   ├── lib/phaser.esm.min.js   # Phaser 4.1.0 (copia locale, nessun CDN)
│   ├── core/                   # Moduli "puri" (niente Phaser): testabili con Node
│   │   ├── i18n.js             #   lingua dell'interfaccia e testi in inglese
│   │   ├── palette.js          #   palette neon e costanti dello schermo
│   │   ├── pixelFont.js        #   font bitmap 5x7
│   │   ├── sfx.js              #   ricette e sintetizzatore chiptune
│   │   ├── scores.js           #   record + impostazioni su localStorage
│   │   └── util.js             #   tempo, generatore casuale con seme, cronometro
│   ├── logic/                  # Regole dei giochi, senza grafica (testate)
│   │   ├── gameAI.js           #   Random / Heuristic / Minimax / Alpha-Beta + stato del Tris
│   │   ├── tetris.js  snake.js  puzzle15.js  maze.js  memory.js
│   │   └── arcade.js           #   Pong (previsione), Breakout (livelli, collisioni), Space Invaders (sprite, scudi)
│   ├── shared/                 # Toolkit comune delle scene
│   │   ├── ArcadeScene.js      #   classe base: ciclo a tempo reale, pausa, fine partita, effetti
│   │   ├── Menu.js             #   menu neon (tastiera, mouse, touch)
│   │   ├── PixelText.js        #   testo pixel-art con glow, cache di texture LRU
│   │   ├── Fx.js               #   particelle, testi a comparsa, screen shake
│   │   ├── Audio.js            #   riproduzione Web Audio
│   │   ├── Settings.js         #   audio / CRT / notifiche
│   │   ├── Draw.js             #   pannelli neon, bitmap, linee luminose
│   │   ├── catalog.js          #   catalogo dei 9 giochi
│   │   └── SceneKit.js         #   helper per i controlli touch
│   ├── ui/
│   │   ├── VirtualPad.js       # Gamepad virtuale + gesti touch
│   │   └── virtual-pad.css     # Layout responsive (verticale/orizzontale)
│   └── scenes/
│       ├── LauncherScene.js    # Menu principale synthwave
│       ├── OverlayScene.js     # Sempre in cima: filtro CRT, notifiche, F9 / F11
│       └── SnakeScene.js  TetrisScene.js  PongScene.js  BreakoutScene.js  SpaceInvadersScene.js
│           MazeRunnerScene.js  MemoryGameScene.js  Puzzle15Scene.js  TicTacToeScene.js
├── tests/                      # node:test (logica) + smoke/smoke.mjs (Playwright, nel browser)
├── docs/                       # Game Design Document + screenshots
├── tools/                      # Script di sviluppo (non fanno parte del gioco)
├── eslint.config.js            # Regole del linter
└── package.json
```

### Pattern e scelte tecniche

- **Catalogo unico**: in `src/shared/catalog.js` ogni gioco è una riga (scena, descrizione, comandi da tastiera e touch, formato del record, colore). Da lì derivano le tessere, il pannello informativo e le stelline dei record. Aggiungere un decimo gioco = una riga nel catalogo + la sua scena in `main.js`.
- **Contratto comune dei giochi**: ogni gioco estende `ArcadeScene` e implementa solo `setup()`, `newGame()`, `tick(dt)` e `draw()`. Pausa, fine partita, scelta della modalità, effetti, ritorno al menu e pausa automatica sono gratis. Phaser **riusa la stessa istanza** della scena a ogni avvio, quindi lo stato si reimposta sempre in `setup()`/`newGame()`.
- **Logica separata dalla grafica**: `TetrisLogic`, `SnakeLogic`, il Puzzle 15, i labirinti e l'AI stanno in `src/logic/` e non importano Phaser: si testano con Node in pochi millisecondi.
- **Persistenza disaccoppiata**: i giochi usano `recordBest()` / `getBest()`; lo storage viene passato da fuori, quindi nei test si usa uno storage in memoria (`memoryStorage()`).
- **Tempo reale, non frame**: la fisica usa i secondi (`dt`) con un limite (`MAX_DT`), così il gioco gira uguale a 30, 60 o 144 Hz e non "salta" dopo una pausa.
- **Testo pixel-art come texture**: ogni scritta è disegnata una volta su un Canvas 2D (con alone neon e ombra) e messa in cache; la cache conta quante scritte usano ogni texture ed elimina solo quelle inutilizzate meno recenti.
- **Tastiera virtuale**: il gamepad touch (`src/ui/VirtualPad.js`) genera **eventi tastiera sintetici** identici a quelli veri. Le scene restano scritte "per tastiera" e funzionano col touch senza duplicare la logica: ogni scena dichiara solo *quali* pulsanti mostrare in `touchLayout()`.
- **ES Modules nativi**: nessun bundler (Webpack, Vite…). Phaser 4 è incluso in locale: nessuna dipendenza da CDN esterni.
- **Un errore non blocca la raccolta**: se un gioco va in crash si torna al launcher con un messaggio "OPS!" e i dettagli nella console.

### 🐍 Corrispondenza con la versione Python

Utile se mantieni entrambe le versioni: ogni modulo Python ha il suo gemello JavaScript, con gli stessi nomi di funzioni (in camelCase), le stesse costanti e gli stessi test.

| Python (`retro-arcade-collection`) | Phaser (questa repo) |
|---|---|
| `retro_arcade_interface.py` | `src/scenes/LauncherScene.js` + `src/shared/catalog.js` |
| `game_shared.py` | `src/shared/ArcadeScene.js`, `Menu.js`, `Fx.js`, `Draw.js`, `Settings.js` + `src/scenes/OverlayScene.js` |
| `pixel_font.py` | `src/core/pixelFont.js` + `src/shared/PixelText.js` |
| `sfx.py` | `src/core/sfx.js` (sintesi) + `src/shared/Audio.js` (Web Audio) |
| `scores.py` (`scores.json`) | `src/core/scores.js` (`localStorage`) |
| `game_ai.py` | `src/logic/gameAI.js` |
| `tetris.py`, `snake.py`, `puzzle15.py`, `maze_runner.py`, `memory_game.py` | `src/logic/*.js` + la scena corrispondente |
| `pong.py`, `breakout.py`, `space_invaders.py` | `src/logic/arcade.js` + le tre scene |
| `tris.py` | `src/scenes/TicTacToeScene.js` |
| `tests/` (pytest) | `tests/*.test.js` (node:test) + `tests/smoke/smoke.mjs` (Playwright) |
| Ruff | ESLint |
| PyInstaller (eseguibile) | PWA (app installabile) |

**Differenze volute** rispetto alla versione desktop:

- lo screenshot è su `F9` (nel browser `F12` apre gli Strumenti per sviluppatori) e viene scaricato come PNG;
- niente voce "Esci dal gioco": una pagina web non può chiudere la propria scheda;
- `R` ricomincia la partita in tutti i giochi e l'ultima modalità scelta viene ricordata;
- a Space Invaders tenendo premuto si spara a ripetizione (sempre al massimo 2 colpi in volo), molto più comodo col touch;
- in più: gamepad virtuale, gesti, multi-touch, PWA offline, pausa automatica in background.

## ✅ Test e qualità del codice

```bash
npm test                 # 77 test sulla logica, ~2 secondi, nessun browser
npm run lint             # ESLint
npm run test:smoke       # gioca davvero i 9 giochi in Chromium senza finestra
npm run screenshots      # come sopra + rigenera le immagini in docs/screenshots
npm run check            # controllo veloce della sintassi di tutti i file
```

- I test usano il **test runner integrato in Node** (`node:test`), quindi non serve installare nulla. Il test dell'AI esplora **tutte** le partite possibili contro la CPU "Impossibile" e verifica che non perda mai; un altro controlla che il service worker metta in cache ogni file del gioco.
- Lo **smoke test** avvia un piccolo server, apre il gioco con [Playwright](https://playwright.dev/), entra in ogni gioco dal launcher, gioca qualche secondo con input simulati, apre la pausa, torna al menu e fallisce se compare anche un solo errore nella console. La prima volta scarica il browser con `npx playwright install chromium`.

Consiglio: lancia `npm test` e `npm run lint` prima di ogni commit, così ti accorgi subito se qualcosa si è rotto.

## 🌐 Pubblicare su GitHub Pages

Il gioco è un sito statico, quindi si pubblica gratis su GitHub Pages: nella repo **Settings → Pages → Build and deployment → Deploy from a branch**, scegli `main` e la cartella `/ (root)`. Dopo un minuto è online su `https://<utente>.github.io/retro-arcade-collection-phaser/`, in HTTPS (necessario per la PWA e il gioco offline).
Guida: <https://docs.github.com/pages/getting-started-with-github-pages>

> Dopo un aggiornamento, se il telefono mostra ancora la versione vecchia, chiudi e riapri l'app: il service worker usa la strategia "prima la rete" e scarica i file nuovi appena c'è connessione.

## 📖 Game Design Document

Dettagli su design, regole di ogni gioco e scelte tecniche: [docs/GDD_retro_arcade_collection.docx](docs/GDD_retro_arcade_collection.docx). Lo storico delle modifiche è nel [CHANGELOG](CHANGELOG.md).

## 🛠️ Stack tecnologico (e dove approfondire)

| Tecnologia | Uso | Per saperne di più |
|---|---|---|
| JavaScript (ES2022, ES Modules) | Linguaggio | [developer.mozilla.org/docs/Web/JavaScript](https://developer.mozilla.org/docs/Web/JavaScript) |
| Phaser 4.1.0 | Rendering WebGL/Canvas, scene, input | [docs.phaser.io](https://docs.phaser.io/) |
| Web Audio API | Effetti chiptune sintetizzati | [MDN – Web Audio API](https://developer.mozilla.org/docs/Web/API/Web_Audio_API) |
| Canvas 2D | Font pixel, labirinti, filtro CRT | [MDN – Canvas API](https://developer.mozilla.org/docs/Web/API/Canvas_API) |
| Pointer Events + CSS Grid | Gamepad virtuale e layout responsive | [MDN – Pointer events](https://developer.mozilla.org/docs/Web/API/Pointer_events) |
| Web App Manifest + Service Worker | App installabile, gioco offline | [web.dev/learn/pwa](https://web.dev/learn/pwa) |
| localStorage | Record e impostazioni | [MDN – localStorage](https://developer.mozilla.org/docs/Web/API/Window/localStorage) |
| node:test | Test automatici | [nodejs.org/api/test.html](https://nodejs.org/api/test.html) |
| Playwright | Smoke test nel browser | [playwright.dev](https://playwright.dev/) |
| ESLint | Linter | [eslint.org](https://eslint.org/docs/latest/) |
| serve | Server di sviluppo | [npmjs.com/package/serve](https://www.npmjs.com/package/serve) |

Curiosità sugli algoritmi usati: [Super Rotation System](https://tetris.wiki/Super_Rotation_System) e [7-bag](https://tetris.wiki/Random_Generator) (Tetris), [Minimax](https://it.wikipedia.org/wiki/Minimax) e [potatura alfa-beta](https://it.wikipedia.org/wiki/Potatura_alfa-beta) (Tris), [generazione di labirinti con DFS](https://en.wikipedia.org/wiki/Maze_generation_algorithm) e [BFS](https://it.wikipedia.org/wiki/Ricerca_in_ampiezza) (Maze Runner), [risolvibilità del gioco del 15](https://it.wikipedia.org/wiki/Gioco_del_quindici).

## 🗺️ Idee per il futuro

- Classifica locale con le iniziali del giocatore (le classiche 3 lettere da sala giochi)
- Supporto ai gamepad fisici con la [Gamepad API](https://developer.mozilla.org/docs/Web/API/Gamepad_API) (si collegherebbe al `VirtualPad`, che parla già "tastiera")
- Musica di sottofondo chiptune generata dallo stesso sintetizzatore
- Sincronizzazione dei record tra versione Python e versione web (export/import del JSON)

## 👤 Autore

**Alfredo De Donno** — Full-Stack Developer & Game Dev

- GitHub: [@sirAlfry](https://github.com/sirAlfry)
- LinkedIn: [Alfredo De Donno](https://www.linkedin.com/in/alfredo-de-donno-46b178210)
- ArtStation: [@siralfry](https://www.artstation.com/siralfry)
- Instagram (divulgazione tech): [@sir_alfry](https://www.instagram.com/sir_alfry)

## 📄 Licenza

Distribuito sotto licenza MIT. Vedi [LICENSE](LICENSE) per i dettagli.

---

<p align="center">
  <em>Fatto con ☕, Phaser 4 e nostalgia per le sale giochi anni '80.</em>
</p>
