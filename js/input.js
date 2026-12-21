/* Entrées unifiées : clavier, croix tactile, boutons A/B, glissements sur les mini-jeux.
   Chaque appui devient une action ('up', 'down', 'left', 'right', 'a', 'b', 'tap')
   envoyée à G.press(). L'état maintenu est lisible via G.input.isHeld(action). */
(function (G) {
  'use strict';

  const DIRS = ['up', 'down', 'left', 'right'];
  const keyHeld = {};      // touches clavier enfoncées
  const keyOrder = [];     // dernière direction clavier en dernier
  let padDir = null;       // direction de la croix tactile
  const btnHeld = { a: false, b: false };

  const KEYS = {
    ArrowUp: 'up', KeyW: 'up',          // KeyW = Z en AZERTY
    ArrowDown: 'down', KeyS: 'down',
    ArrowLeft: 'left', KeyA: 'left',    // KeyA = Q en AZERTY
    ArrowRight: 'right', KeyD: 'right',
    Space: 'a', Enter: 'a', KeyK: 'a',
    ShiftLeft: 'b', ShiftRight: 'b', Escape: 'b', KeyX: 'b', KeyJ: 'b',
  };

  function buzz() { try { navigator.vibrate && navigator.vibrate(8); } catch (e) { /* rien */ } }

  G.input = {
    isHeld(action) {
      if (action === 'a' || action === 'b') return btnHeld[action] || !!keyHeld[action];
      return padDir === action || !!keyHeld[action];
    },
    // Direction à suivre pour marcher : la croix tactile, sinon la dernière touche tenue.
    currentDir() {
      if (padDir) return padDir;
      for (let i = keyOrder.length - 1; i >= 0; i--) if (keyHeld[keyOrder[i]]) return keyOrder[i];
      return null;
    },
  };

  // ---------- Clavier ----------
  window.addEventListener('keydown', (e) => {
    const action = KEYS[e.code];
    if (!action) return;
    e.preventDefault();
    if (e.repeat) return;
    keyHeld[action] = true;
    if (DIRS.includes(action)) {
      const i = keyOrder.indexOf(action);
      if (i >= 0) keyOrder.splice(i, 1);
      keyOrder.push(action);
    }
    G.press(action);
  });
  window.addEventListener('keyup', (e) => {
    const action = KEYS[e.code];
    if (action) keyHeld[action] = false;
  });
  window.addEventListener('blur', () => {
    Object.keys(keyHeld).forEach((k) => { keyHeld[k] = false; });
    padDir = null;
  });

  document.addEventListener('DOMContentLoaded', () => {
    // ---------- Croix tactile : on glisse le doigt d'une direction à l'autre ----------
    const dpad = G.$('dpad');
    let padPointer = null;
    function dirFromEvent(e) {
      const r = dpad.getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width / 2);
      const dy = e.clientY - (r.top + r.height / 2);
      if (Math.hypot(dx, dy) < r.width * 0.1) return null;
      return Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up');
    }
    function setPad(dir) {
      if (dir === padDir) return;
      padDir = dir;
      if (dir) dpad.dataset.dir = dir; else delete dpad.dataset.dir;
      if (dir) { buzz(); G.press(dir); }
    }
    dpad.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      padPointer = e.pointerId;
      try { dpad.setPointerCapture(e.pointerId); } catch (err) { /* rien */ }
      setPad(dirFromEvent(e));
    });
    dpad.addEventListener('pointermove', (e) => {
      if (e.pointerId === padPointer) setPad(dirFromEvent(e));
    });
    const padUp = (e) => { if (e.pointerId === padPointer) { padPointer = null; setPad(null); } };
    dpad.addEventListener('pointerup', padUp);
    dpad.addEventListener('pointercancel', padUp);

    // ---------- Boutons A et B ----------
    ['a', 'b'].forEach((name) => {
      const el = G.$('btn-' + name);
      el.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        btnHeld[name] = true;
        el.classList.add('pressed');
        buzz();
        G.press(name);
      });
      const up = () => { btnHeld[name] = false; el.classList.remove('pressed'); };
      el.addEventListener('pointerup', up);
      el.addEventListener('pointercancel', up);
      el.addEventListener('pointerleave', up);
      el.addEventListener('contextmenu', (e) => e.preventDefault());
    });

    // ---------- Glissements + tape sur la zone des mini-jeux ----------
    const stage = G.$('game-stage');
    let sw = null;
    stage.addEventListener('pointerdown', (e) => {
      sw = { id: e.pointerId, x: e.clientX, y: e.clientY, t: performance.now(), moved: false };
    });
    stage.addEventListener('pointermove', (e) => {
      if (!sw || e.pointerId !== sw.id) return;
      const dx = e.clientX - sw.x, dy = e.clientY - sw.y;
      if (Math.hypot(dx, dy) < 28) return;
      G.press(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up'));
      sw.x = e.clientX; sw.y = e.clientY; sw.moved = true;
    });
    stage.addEventListener('pointerup', (e) => {
      if (sw && e.pointerId === sw.id && !sw.moved && performance.now() - sw.t < 300) G.press('tap');
      sw = null;
    });
    stage.addEventListener('pointercancel', () => { sw = null; });

    // ---------- Pas de zoom ni de menu au doigt ----------
    document.addEventListener('dblclick', (e) => e.preventDefault(), { passive: false });
    document.addEventListener('gesturestart', (e) => e.preventDefault());
    document.addEventListener('contextmenu', (e) => { if (e.target.closest('.controls, .stage')) e.preventDefault(); });
  });
})(window.Game);
