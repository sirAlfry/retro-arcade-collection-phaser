/**
 * SceneKit — piccoli helper condivisi dalle scene di gioco.
 *
 * - useTouchLayout(): imposta i controlli touch della scena (e li rimuove allo shutdown)
 * - bindHint():       testo d'aiuto che cambia tra tastiera e touch
 * - pick():           sceglie al volo la stringa giusta per tastiera o touch
 * - createPauseMenu(): menu di pausa con pulsanti cliccabili / toccabili
 * - SYS:              pulsanti di sistema pronti (pausa, riavvia, menu…)
 */
import VirtualPad from '../ui/VirtualPad.js';

const W = 800, H = 600;

/** Pulsanti di sistema riutilizzabili nei layout touch. */
export const SYS = {
  pause:   (key = 'Escape') => ({ icon: 'pause',   label: 'Pausa',   key }),
  restart: (key = 'KeyR')   => ({ icon: 'restart', label: 'Riavvia', key }),
  menu:    (key = 'KeyM')   => ({ icon: 'menu',    label: 'Menu',    key }),
  mode:    (key)            => ({ icon: 'swap',    label: 'Modalità', key }),
  info:    (key = 'KeyC')   => ({ icon: 'info',    label: 'Crediti', key }),
};

/**
 * Ignora l'auto-ripetizione della tastiera: tenendo premuto un tasto il sistema
 * operativo invia molti keydown di seguito, e un tasto "interruttore" (pausa,
 * modalità…) si accenderebbe e spegnerebbe da solo.
 */
export const noRepeat = (fn) => (event) => { if (event && event.repeat) return; fn(event); };

/**
 * Collega la pausa sia a ESC sia a P.
 * P è l'alternativa sicura: in alcuni contesti (schermo intero su Firefox/Safari,
 * anteprime integrate negli editor, tastiere senza ESC fisico) il tasto ESC
 * viene intercettato dal browser e non arriva al gioco.
 */
export function onPauseKeys(scene, fn) {
  const kb = scene.input.keyboard;
  kb.on('keydown-ESC', noRepeat(fn));
  kb.on('keydown-P', noRepeat(fn));
}

/** Imposta i controlli touch della scena; vengono rimossi automaticamente allo shutdown. */
export function useTouchLayout(scene, layout) {
  VirtualPad.setLayout(layout);
  scene.events.once('shutdown', () => VirtualPad.clearLayout(layout));
}

/** true se in questo momento è visibile l'interfaccia touch. */
export const isTouchUI = () => VirtualPad.touchUI;

/** Restituisce il testo per tastiera o per touch in base alla modalità attuale. */
export const pick = (keyboardText, touchText) => (VirtualPad.touchUI ? touchText : keyboardText);

/**
 * Collega un oggetto Text a due varianti (tastiera / touch) e lo aggiorna
 * da solo quando l'utente passa da un tipo di input all'altro.
 * Le varianti possono essere stringhe o funzioni che restituiscono stringhe.
 */
export function bindHint(scene, textObj, keyboardText, touchText) {
  const val = (v) => (typeof v === 'function' ? v() : v);
  const apply = () => {
    if (textObj.active) textObj.setText(VirtualPad.touchUI ? val(touchText) : val(keyboardText));
  };
  apply();
  const off = VirtualPad.onChange(apply);
  scene.events.once('shutdown', off);
  return apply;
}

/** Esegue fn ogni volta che l'utente passa da tastiera a touch (o viceversa), fino allo shutdown della scena. */
export function onInputChange(scene, fn) {
  const off = VirtualPad.onChange(fn);
  scene.events.once('shutdown', off);
}

/**
 * Menu di pausa con pulsanti cliccabili (mouse e touch).
 * items: [{ label: 'Riprendi', key: 'ESC/P', action: () => … }]
 */
export function createPauseMenu(scene, { title = 'PAUSA', items = [] } = {}) {
  const container = scene.add.container(0, 0).setDepth(50).setVisible(false);

  const bg = scene.add.graphics();
  bg.fillStyle(0x000000, 0.75);
  bg.fillRect(0, 0, W, H);

  const titleTxt = scene.add.text(W / 2, H / 2 - 50 - items.length * 30, title, {
    fontFamily: 'monospace', fontSize: '34px', color: '#f0f0f0',
    stroke: '#000000', strokeThickness: 4,
  }).setOrigin(0.5);

  container.add([bg, titleTxt]);

  const normal = '#1e1e40', hover = '#3c3c78';
  const buttons = items.map((item, i) => {
    const btn = scene.add.text(W / 2, H / 2 - items.length * 30 + 20 + i * 64, '', {
      fontFamily: 'monospace', fontSize: '22px', color: '#dcdcff',
      backgroundColor: normal, padding: { x: 20, y: 12 },
      fixedWidth: 340, align: 'center',
    }).setOrigin(0.5);
    btn.on('pointerover', () => btn.setBackgroundColor(hover));
    btn.on('pointerout',  () => { btn.setBackgroundColor(normal); btn._armed = false; });
    btn.on('pointerdown', () => { btn._armed = true; });
    btn.on('pointerup',   () => {
      if (!btn._armed) return;
      btn._armed = false;
      btn.setBackgroundColor(normal);
      item.action();
    });
    container.add(btn);
    return { btn, item };
  });

  const refresh = () => buttons.forEach(({ btn, item }) => {
    if (btn.active) btn.setText(VirtualPad.touchUI || !item.key ? item.label : `${item.label}  [${item.key}]`);
  });
  refresh();
  const off = VirtualPad.onChange(refresh);
  scene.events.once('shutdown', off);

  return {
    container,
    get visible() { return container.visible; },
    show() {
      refresh();
      container.setVisible(true);
      buttons.forEach(({ btn }) => btn.setInteractive({ useHandCursor: true }));
    },
    hide() {
      container.setVisible(false);
      buttons.forEach(({ btn }) => { btn._armed = false; btn.setBackgroundColor(normal); btn.disableInteractive(); });
    },
  };
}
