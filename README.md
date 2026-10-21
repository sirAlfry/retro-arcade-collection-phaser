# 🕹️ Retro Arcade Collection — Phaser 4

> Una raccolta di 9 minigiochi arcade classici, porting della versione Python/Pygame, realizzati con **Phaser 4.1.0** (WebGL con fallback Canvas, ES Modules), con launcher unificato in stile retro CRT. Giocabile da **PC, tablet e smartphone**.

![JavaScript](https://img.shields.io/badge/JavaScript-ES2022-F7DF1E?style=flat&logo=javascript&logoColor=black)
![Phaser](https://img.shields.io/badge/Phaser-4.1.0-8b5cf6?style=flat&logo=phaser&logoColor=white)
![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)
![Platform](https://img.shields.io/badge/platform-Desktop%20%7C%20Tablet%20%7C%20Smartphone-lightgrey)

<p align="center">
  <img src="assets/retro_arcade_collection.png" alt="Retro Arcade Collection Preview" width="800"/>
</p>

<p align="center">
  <a href="https://siralfry.github.io/retro-arcade-collection-phaser/">
    <img src="https://img.shields.io/badge/▶%20GIOCA%20ORA-GitHub%20Pages-22c55e?style=for-the-badge&logo=github" alt="Gioca ora"/>
  </a>
</p>

---

## ✨ Highlights

- 🎮 **9 giochi classici** in un unico launcher con estetica retro (scanline CRT, palette neon, vignettatura)
- 📱 **Multi-dispositivo**: tastiera e mouse su PC, **gamepad virtuale + gesti touch** su smartphone e tablet, layout che si adatta a orientamento verticale e orizzontale
- 📲 **Installabile come app** (PWA): icona nella home, schermo intero e gioco **offline** (sulla versione pubblicata via HTTPS)
- 🧠 **AI Minimax** integrata nel Tic Tac Toe con 3 modalità di gioco
- 🎨 **Architettura pulita**: ogni gioco è una `Phaser.Scene` indipendente, zero bundler
- 💾 **Persistenza degli high score** su `localStorage`
- 🌐 **Zero installazione**: basta un server HTTP statico e un browser moderno

## 🎮 Giochi inclusi

| Gioco | Caratteristiche principali |
|-------|---------------------------|
| **Snake** | Effetti particellari, gradiente colore sul corpo, frutto bonus a tempo |
| **Tetris** | Hold piece, ghost piece, preview, sistema di livelli, line clear animation, wall kick |
| **Pong** | 3 modalità (2 giocatori, vs CPU facile, vs CPU difficile), effetto scia, multi-touch |
| **Breakout** | Mattoni a resistenza multipla, vite, accelerazione progressiva, lancio della palla |
| **Space Invaders** | Nemici che sparano, ondate progressive, sistema vite |
| **Maze Runner** | Labirinti generati con DFS, 3 difficoltà, breadcrumb del percorso |
| **Memory Game** | Coppie 4×4, blocco input temporizzato, contatore mosse |
| **Puzzle 15** | Solo configurazioni risolvibili, indicatore correttezza tessere, timer |
| **Tic Tac Toe** | AI Minimax, 3 modalità (1P casuale / 2P / AI imbattibile), score tracking |

## 🚀 Avvio rapido

### Requisiti

- **Node.js** (qualsiasi versione recente) — solo per il server di sviluppo
- Oppure qualsiasi server HTTP statico (Live Server in VS Code, Python, ecc.)

### Setup

```bash
# Clona la repo
git clone https://github.com/sirAlfry/retro-arcade-collection-phaser.git
cd retro-arcade-collection-phaser

# Installa il server di sviluppo
npm install

# Avvia
npm run dev
```

Apri **http://localhost:3000** nel browser.

> ⚠️ **Il gioco usa ES Modules** e non funziona aprendo `index.html` direttamente dal filesystem (`file://`): in quel caso la pagina mostra un avviso con le istruzioni. Serve un server HTTP.

### Alternative senza Node

```bash
# Python 3
python -m http.server 3000

# oppure con VS Code: installa "Live Server" e clicca "Go Live"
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

Il gamepad virtuale si mostra **da solo** quando tocchi lo schermo e si nasconde quando usi una **tastiera fisica** (es. iPad con tastiera). Puoi anche mostrarlo/nasconderlo a mano con l'icona 🎮: la scelta viene ricordata.

## 🎯 Controlli

### Launcher

| Tastiera / Mouse | Touch | Azione |
|------------------|-------|--------|
| ⬆️ ⬇️ ⬅️ ➡️ / passaggio del mouse | — | Seleziona il gioco |
| `Invio` / `Spazio` / Click | Tocca la tessera | Avvia il gioco |
| `C` | Pulsante ⓘ *Crediti* | Mostra i crediti (chiudi con `ESC`, `C` o un tocco) |

### Nei giochi

| Gioco | Tastiera / Mouse | Touch |
|-------|------------------|-------|
| **Snake** | Frecce / WASD | Croce direzionale o **swipe** |
| **Tetris** | `←→` muovi, `↑` ruota, `↓` scendi, `Spazio` drop, `C` hold | **Trascina** per muovere, **tocca** per ruotare, **swipe veloce giù** per il drop, pulsanti *Ruota / Drop / HOLD* |
| **Pong** | `W/S` P1, `↑↓` P2, `TAB` modalità, `Spazio` pausa/rivincita | **Trascina** sulla metà sinistra (P1) o destra (P2) |
| **Breakout** | Mouse o `←→`/`A-D`, `Spazio`/click per lanciare | **Trascina** la racchetta, **tocca** per lanciare |
| **Space Invaders** | `←→`/`A-D`, `Spazio` spara (tieni premuto = fuoco automatico) | **Trascina** per muovere, **tieni premuto** per sparare |
| **Maze Runner** | Frecce / WASD, `1/2/3` difficoltà | Croce direzionale (tenendo premuto si continua) o **swipe** |
| **Memory Game** | Click | Tocca le carte |
| **Puzzle 15** | Click o frecce (spostano una tessera nel vuoto) | Tocca la tessera |
| **Tic Tac Toe** | Click o tasti `1-9` (tastierino numerico con layout fisico), `T` modalità | Tocca la casella, pulsante *Modalità* |

Comandi comuni: `ESC` o `P` pausa (in Pong `Spazio` o `P`), `R` ricomincia, `M` menu. Nella schermata di **game over** `ESC` riporta al menu. Il **menu di pausa ha pulsanti cliccabili/toccabili**, e il gioco va **in pausa da solo** quando cambi scheda o blocchi il telefono.

> ⌨️ **ESC a schermo intero**: i browser usano `ESC` per uscire dallo schermo intero.
> - **Chrome / Edge**: grazie alla [Keyboard Lock API](https://developer.mozilla.org/docs/Web/API/Keyboard_API) `ESC` arriva al gioco (pausa); per uscire dallo schermo intero **tieni premuto `ESC`** (o usa il pulsante ⛶).
> - **Firefox / Safari**: `ESC` chiude lo schermo intero e il gioco **va in pausa da solo**.
> - In ogni caso `P` funziona sempre come tasto pausa alternativo.

## 🏗️ Architettura

```
retro-arcade-collection-phaser/
├── index.html                        # Entry point: layout responsive + gamepad virtuale
├── manifest.json                     # PWA: nome, icone, schermo intero
├── sw.js                             # Service worker (offline, solo su HTTPS)
├── assets/
│   └── icons/                        # Icone app / favicon
├── src/
│   ├── main.js                       # Phaser.Game config + lista scene
│   ├── lib/phaser.esm.min.js         # Phaser 4.1.0 (copia locale, nessun CDN)
│   ├── ui/
│   │   ├── VirtualPad.js             # Gamepad virtuale + gesti touch
│   │   └── virtual-pad.css           # Layout responsive (verticale/orizzontale)
│   ├── shared/
│   │   └── SceneKit.js               # Helper comuni: menu pausa, testi tastiera/touch
│   └── scenes/
│       ├── LauncherScene.js          # Menu principale retro CRT
│       ├── SnakeScene.js
│       ├── TetrisScene.js
│       ├── PongScene.js
│       ├── BreakoutScene.js
│       ├── SpaceInvadersScene.js
│       ├── MazeRunnerScene.js
│       ├── MemoryGameScene.js
│       ├── Puzzle15Scene.js
│       └── TicTacToeScene.js
├── tools/                            # Script di sviluppo (vedi tools/README.md)
├── package.json
└── README.md
```

### Pattern architetturali utilizzati

- **Scene Pattern**: ogni gioco è una `Phaser.Scene` indipendente. Il launcher usa `scene.start('NomeScene')` con fade in/out per le transizioni. Ogni scena gestisce autonomamente input, rendering e stato. Phaser **riusa la stessa istanza** della scena a ogni avvio, quindi ogni `create()` reimposta tutto lo stato (flag, timer).
- **Tastiera virtuale**: il gamepad touch (`src/ui/VirtualPad.js`) genera **eventi tastiera sintetici** identici a quelli veri. Le scene restano scritte "per tastiera" e funzionano col touch senza duplicare la logica: ogni scena dichiara solo *quali* pulsanti mostrare con `useTouchLayout()`.
- **ES Modules nativi**: nessun bundler (Webpack, Vite, ecc.). Phaser 4 è incluso in locale (`src/lib/phaser.esm.min.js`): nessuna dipendenza da CDN esterni.
- **Graphics API**: tutto il rendering usa `this.add.graphics()` con le API vettoriali di Phaser 4. Niente sprite sheet o asset esterni — i giochi sono completamente procedurali.
- **Persistenza disaccoppiata**: gli high score vengono salvati su `localStorage` con funzioni `loadScores()`/`saveScores()` locali a ogni scena, senza dipendenze condivise.

## 🛠️ Stack tecnologico

- **Linguaggio**: JavaScript (ES2022, ES Modules)
- **Game framework**: Phaser 4.1.0 (renderer `AUTO`: WebGL, con fallback Canvas 2D)
- **UI touch**: HTML + CSS Grid + Pointer Events (nessuna libreria)
- **PWA**: Web App Manifest + Service Worker
- **Dev server**: `serve` (npm)
- **Persistenza**: `localStorage`

## 📝 Changelog

### v1.1.1
- 🐛 **ESC a schermo intero** veniva intercettato dal browser e non arrivava al gioco: ora usa la Keyboard Lock API (Chrome/Edge) oppure mette in pausa all'uscita dallo schermo intero (altri browser).
- 🐛 Tenendo premuto `ESC` l'auto-ripetizione della tastiera apriva e chiudeva la pausa da sola (lo stesso per `TAB`, rotazione, drop e hold).
- ✨ `P` come tasto pausa alternativo in tutti i giochi; `ESC` dal game over torna al menu.

### v1.1.0
- 🐛 **Torna al menu**: dalla seconda partita in poi `M`/`ESC` non riportavano più al launcher (stato della scena non reimpostato).
- 🐛 **Puzzle 15**: la formula di risolvibilità era invertita, quindi **tutti** i puzzle generati erano impossibili.
- 🐛 **Memory**: una terza carta girata durante l'animazione di una coppia restava scoperta per sempre (partita impossibile da finire); il timer correva anche in pausa e dopo la vittoria.
- 🐛 **Tetris**: le righe potevano essere conteggiate due volte durante l'animazione; game over ora controlla se il nuovo pezzo entra; anteprima HOLD non azzerata al riavvio; aggiunto wall kick.
- 🐛 **Pong**: `TAB` faceva perdere il focus alla pagina; la "rivincita" non azzerava il punteggio; la palla poteva rimbalzare sul retro della racchetta; `R` non cambia più la modalità.
- 🐛 **Breakout**: dopo aver mosso il mouse la tastiera non funzionava più; la palla poteva attraversare i mattoni da 2 colpi o vibrare sui bordi; velocità orizzontale senza limite.
- 🐛 **Space Invaders**: fuoco illimitato tenendo premuto `Spazio`; più proiettili nello stesso istante toglievano più vite.
- 🐛 **Tic Tac Toe**: la mossa della CPU "in sospeso" finiva sulla nuova partita dopo `R`/`T`.
- 🐛 **Snake / Maze**: due svolte rapide venivano perse; il riavvio dal menu di pausa lasciava la pausa a schermo; timer del labirinto fermo.
- 🐛 **Launcher**: doppio click/Invio avviava due giochi insieme; listener duplicati; miniatura del Puzzle 15 fuori dalla tessera; griglia non centrata.
- ✨ Supporto completo a **smartphone e tablet** (gamepad virtuale, gesti, multi-touch, layout responsive, safe area per i notch).
- ✨ **PWA** installabile e giocabile offline, schermo intero, pausa automatica in background, fallback Canvas per i dispositivi senza WebGL.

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
