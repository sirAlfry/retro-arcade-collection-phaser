# Changelog

Tutte le modifiche rilevanti al progetto sono documentate qui.
Il formato segue [Keep a Changelog](https://keepachangelog.com/it-IT/1.1.0/)
e il progetto adotta il [Semantic Versioning](https://semver.org/lang/it/).

## [Non rilasciato]

### Aggiunto

- **Interfaccia in inglese** (`src/core/i18n.js`): la lingua segue il browser e si
  cambia dal launcher con `L` o con il pulsante *EN* / *IT*; la scelta viene salvata.
- Test che controlla che ogni testo del gioco abbia la traduzione.

## [3.0.0] - 2026-10-24

Allineamento completo alla **versione Python 3.0.0**: stessa grafica, stesse
regole, stesso audio, stessi record. Il numero di versione salta dalla 1.1.1
alla 3.0.0 apposta: d'ora in poi le due edizioni con lo stesso numero hanno le
stesse funzionalità.

### Aggiunto

- **Launcher synthwave**: cielo sfumato, stelle che brillano, griglia
  prospettica che scorre, titoli in pixel-art con alone neon, miniature animate
  (solo quella selezionata), pannello informativo con descrizione, comandi e
  record, stelline sui giochi con un record, crediti scorrevoli, ultimo gioco
  ricordato, avvio diretto con `1`-`9`, `M` audio, `V` filtro CRT, FPS e versione.
- **Font bitmap 5×7** disegnato a mano (`src/core/pixelFont.js`) con alone neon
  e ombra, reso in texture con cache LRU a conteggio d'uso (`src/shared/PixelText.js`).
- **Audio chiptune** sintetizzato in tempo reale con la Web Audio API: le
  stesse 37 ricette della versione Python (`src/core/sfx.js`, `src/shared/Audio.js`).
- **Record e impostazioni persistenti** (`src/core/scores.js`) con recupero dei
  salvataggi danneggiati, importazione automatica dei record della v1.x e
  funzionamento anche senza storage (navigazione privata).
- **Menu neon** navigabili con tastiera, mouse e touch: pausa (Riprendi ·
  Ricomincia · Audio · Filtro CRT · Torna al menu), fine partita con
  "★ NUOVO RECORD! ★", scelta di modalità/difficoltà prima di giocare (l'ultima
  scelta viene ricordata), messaggi.
- **Filtro CRT** (scanline + vignettatura) e **notifiche a comparsa** in una
  scena sempre in primo piano (`OverlayScene`); **screenshot PNG** con `F9`,
  schermo intero anche con `F11` / `Alt+Invio`.
- **Particelle, testi a comparsa e screen shake** condivisi tra i giochi.
- **`ArcadeScene`**: classe base con ciclo a tempo reale (`dt` limitato),
  pausa, fine partita, effetti, pausa automatica e ritorno al menu.
- **Tic Tac Toe**: CPU Facile / Medio / Impossibile (Minimax con tabella di
  trasposizione, Alpha-Beta), chi inizia si alterna, segni al neon animati,
  linea vincente animata, cursore da tastiera, conteggio salvato.
- **Snake**: logica su griglia con input bufferizzato, frutto blu a tempo con
  barra e lampeggio, velocità crescente, corpo continuo con occhi, animazione di morte.
- **Tetris**: rotazione SRS con wall kick ufficiali, 7-bag, lock delay con
  reset, hold, ghost, 3 pezzi in anteprima, DAS/ARR, punteggio e gravità guideline.
- **Pong**: CPU predittiva a 3 livelli, palla che accelera, angolo controllato,
  servizio con "PRONTI!", vittorie contro la CPU salvate.
- **Breakout**: 5 livelli disegnati a mano (poi ciclici e più veloci), mattoni
  da 1-3 colpi, collisioni a sotto-passi per asse, power-up L / M / S / ♥.
- **Space Invaders**: sprite animati a due fotogrammi, marcia a 4 note che
  accelera, scudi che si sgretolano, UFO da 50-300 punti, ondate più basse e veloci.
- **Maze Runner**: 4 difficoltà incluso "al buio" con torcia, suggerimento BFS
  (+10 s), corsa tenendo premuto, briciole, miglior tempo per difficoltà.
- **Memory**: 3 griglie, 12 icone pixel-art, vero flip, combo, tastiera.
- **Puzzle 15**: scorrimento di intere file, frecce, animazione, tessere al
  posto giusto illuminate, record di mosse e tempo.
- **Test automatici**: 73 test con `node:test` sulla logica (porting dei test
  pytest, compreso quello esaustivo sull'AI imbattibile) e uno **smoke test**
  Playwright che gioca i 9 giochi nel browser (`npm run test:smoke`).
- **ESLint** (`npm run lint`), `npm test`, `npm run screenshots`.
- Pulsanti touch per Crediti, Audio e CRT nel launcher; pulsanti *Modalità* e
  *CPU* nel Tris; pulsante *Aiuto* nel labirinto.
- Screenshot e galleria in `docs/screenshots/`, `CHANGELOG.md` separato dal README.

### Modificato

- Tutte le scene riscritte sopra `ArcadeScene`: la logica dei giochi è ora in
  `src/logic/` (niente Phaser, testabile con Node).
- Il gamepad virtuale sospende i gesti mentre è aperto un menu (un tocco su
  "RIPRENDI" non fa più ruotare il pezzo di Tetris) e rilascia i tasti premuti.
- Rendering in stile pixel-art (`pixelArt: true`), come pygame.
- Service worker: elenco dei file aggiornato e nuova cache `retro-arcade-v4`
  (un test verifica che nessun file venga dimenticato).

### Rimosso

- I vecchi testi in font di sistema e i menu di pausa "a pulsanti grigi".
- Il tasto `M` dentro i giochi (ora è nel menu di pausa, come nella versione Python).

## [1.1.1]

### Corretto

- **ESC a schermo intero** veniva intercettato dal browser e non arrivava al gioco: ora usa la Keyboard Lock API (Chrome/Edge) oppure mette in pausa all'uscita dallo schermo intero (altri browser).
- Tenendo premuto `ESC` l'auto-ripetizione della tastiera apriva e chiudeva la pausa da sola (lo stesso per `TAB`, rotazione, drop e hold).

### Aggiunto

- `P` come tasto pausa alternativo in tutti i giochi; `ESC` dal game over torna al menu.

## [1.1.0]

### Corretto

- **Torna al menu**: dalla seconda partita in poi `M`/`ESC` non riportavano più al launcher (stato della scena non reimpostato).
- **Puzzle 15**: la formula di risolvibilità era invertita, quindi **tutti** i puzzle generati erano impossibili.
- **Memory**: una terza carta girata durante l'animazione di una coppia restava scoperta per sempre; il timer correva anche in pausa e dopo la vittoria.
- **Tetris**: le righe potevano essere conteggiate due volte durante l'animazione; game over ora controlla se il nuovo pezzo entra; anteprima HOLD non azzerata al riavvio; aggiunto wall kick.
- **Pong**: `TAB` faceva perdere il focus alla pagina; la "rivincita" non azzerava il punteggio; la palla poteva rimbalzare sul retro della racchetta; `R` non cambia più la modalità.
- **Breakout**: dopo aver mosso il mouse la tastiera non funzionava più; la palla poteva attraversare i mattoni da 2 colpi o vibrare sui bordi; velocità orizzontale senza limite.
- **Space Invaders**: fuoco illimitato tenendo premuto `Spazio`; più proiettili nello stesso istante toglievano più vite.
- **Tic Tac Toe**: la mossa della CPU "in sospeso" finiva sulla nuova partita dopo `R`/`T`.
- **Snake / Maze**: due svolte rapide venivano perse; il riavvio dal menu di pausa lasciava la pausa a schermo; timer del labirinto fermo.
- **Launcher**: doppio click/Invio avviava due giochi insieme; listener duplicati; miniatura del Puzzle 15 fuori dalla tessera; griglia non centrata.

### Aggiunto

- Supporto completo a **smartphone e tablet** (gamepad virtuale, gesti, multi-touch, layout responsive, safe area per i notch).
- **PWA** installabile e giocabile offline, schermo intero, pausa automatica in background, fallback Canvas per i dispositivi senza WebGL.

[3.0.0]: https://github.com/sirAlfry/retro-arcade-collection-phaser/compare/6ecdc1b...HEAD
