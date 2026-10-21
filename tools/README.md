# 🛠️ Development Tools

Utility scripts usati durante lo sviluppo del progetto. **Non fanno parte del gioco.**

## Script disponibili

### `check_syntax.sh`

Verifica la sintassi di tutti i file `.js` del progetto (`src/`, `src/ui/`, `src/shared/`, `src/scenes/`, `sw.js`).
Se Node.js è installato usa `node --check` (il vero parser JavaScript, trova qualsiasi errore di sintassi); altrimenti ripiega sul controllo delle graffe bilanciate.

```bash
bash tools/check_syntax.sh
# oppure
npm run check
```

Output di esempio:
```
Controllo: node --check

OK  src/main.js                              [65 lines]
OK  src/scenes/LauncherScene.js              [468 lines]
...
15 OK, 0 problemi
```

> Su Windows esegui gli script `.sh` da **Git Bash** o **WSL**.

### `serve_local.sh`

Avvia un server HTTP locale con Python se non vuoi usare `npm run dev`.

```bash
bash tools/serve_local.sh       # porta 3000 (default)
bash tools/serve_local.sh 8080  # porta personalizzata
```

## ⚠️ Nota

Questi script sono ausiliari: il modo ufficiale per avviare il progetto resta `npm run dev` (vedi [README principale](../README.md)).
