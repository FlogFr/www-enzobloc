/* Mini-jeu 4 : « La Recette Secrète » (mémoire).
   12 cartes de cuisine retournées. Retrouver les 6 paires avant la fin du temps d'Elisa.
   Chaque paire trouvée ajoute l'ingrédient (ou l'action) sur la pizza. */
(function (G) {
  'use strict';

  const COLS = 4, ROWS = 3;
  const CARDS = ['tomate', 'fromage', 'champi', 'olive', 'rouleau', 'four'];
  const NAMES = { tomate: 'Tomate', fromage: 'Fromage', champi: 'Champi', olive: 'Olive', rouleau: 'Étaler', four: 'Cuire' };

  let api = null, st = null, raf = 0, last = 0, layout = null;

  function reset() {
    const deck = CARDS.concat(CARDS).sort(() => Math.random() - 0.5);
    st = {
      phase: 'ready', phaseT: 0,
      peek: 2.5 + api.assist * 1.5,          // temps pour mémoriser au début
      time: 45 + api.assist * 15,            // le temps d'Elisa
      left: 0,
      cards: deck.map((k) => ({ k, up: true, found: false, flip: 1 })),
      open: [], wait: 0, pairs: 0, tries: 0, sel: 0,
    };
    st.left = st.time;
    hud();
  }

  function hud() {
    api.setHud('PAIRES ' + st.pairs + '/6<br>TEMPS ' + Math.ceil(st.left) + ' s');
  }

  function flip(i) {
    const c = st.cards[i];
    if (st.phase !== 'play' || st.wait > 0 || c.up || st.open.length >= 2) return;
    c.up = true;
    st.open.push(i);
    G.sfx('flip');
    if (st.open.length === 2) {
      st.tries += 1;
      const [a, b] = st.open.map((j) => st.cards[j]);
      if (a.k === b.k) {
        a.found = b.found = true;
        st.open = [];
        st.pairs += 1;
        G.sfx('eat');
        if (st.pairs >= CARDS.length) { st.phase = 'won'; st.phaseT = 0; }
      } else {
        st.wait = 0.75;
      }
      hud();
    }
  }

  function onPress(action) {
    if (!st || st.phase !== 'play') return;
    const x = st.sel % COLS, y = Math.floor(st.sel / COLS);
    if (action === 'left') st.sel = y * COLS + (x + COLS - 1) % COLS;
    else if (action === 'right') st.sel = y * COLS + (x + 1) % COLS;
    else if (action === 'up') st.sel = ((y + ROWS - 1) % ROWS) * COLS + x;
    else if (action === 'down') st.sel = ((y + 1) % ROWS) * COLS + x;
    else if (action === 'a') flip(st.sel);
  }

  function onPointer(x, y) {
    if (!layout || !st) return;
    layout.cells.forEach((c, i) => {
      if (x >= c.x && x <= c.x + c.w && y >= c.y && y <= c.y + c.h) { st.sel = i; flip(i); }
    });
  }

  function loop(now) {
    raf = requestAnimationFrame(loop);
    const dt = Math.min(0.05, (now - last) / 1000 || 0);
    last = now;
    st.phaseT += dt;
    if (st.phase === 'ready' && st.phaseT > st.peek) {
      st.phase = 'play';
      st.cards.forEach((c) => { c.up = false; });
      G.sfx('flip');
    }
    if (st.phase === 'play') {
      st.left -= dt;
      if (Math.ceil(st.left) !== Math.ceil(st.left + dt)) hud();
      if (st.left <= 0) { st.left = 0; st.phase = 'dead'; st.phaseT = 0; }
      if (st.wait > 0) {
        st.wait -= dt;
        if (st.wait <= 0) { st.open.forEach((j) => { st.cards[j].up = false; }); st.open = []; }
      }
    }
    st.cards.forEach((c) => {
      const target = c.up || c.found ? 1 : 0;
      c.flip += Math.sign(target - c.flip) * Math.min(Math.abs(target - c.flip), dt * 6);
    });
    render(now);
    if ((st.phase === 'won' || st.phase === 'dead') && st.phaseT > 1.2) {
      const timeLeft = Math.floor(st.left);
      api.end({ won: st.phase === 'won', score: st.pairs * 100 + timeLeft * 10, pairs: st.pairs, timeLeft, tries: st.tries });
    }
  }

  // ---------- Dessin ----------
  function face(ctx, k, x, y, size) {
    const u = size / 8;
    const r = (c, a, b, w, h) => { ctx.fillStyle = c; ctx.fillRect(x + a * u, y + b * u, w * u, h * u); };
    switch (k) {
      case 'tomate': r('#d63c3c', 1, 2, 6, 5); r('#ff6b6b', 2, 3, 2, 1); r('#3fa83a', 3, 1, 2, 1.5); break;
      case 'fromage': r('#ffd43b', 1, 2, 6, 5); r('#e0b020', 1, 6, 6, 1); r('#e0b020', 2, 3, 1, 1); r('#e0b020', 5, 4, 1.2, 1.2); break;
      case 'champi': r('#e8d8c0', 1, 1, 6, 3); r('#b89068', 1, 3, 6, 1); r('#efe6d2', 3, 4, 2, 3); break;
      case 'olive': r('#2a3a1a', 1.5, 1.5, 5, 5); r('#5a7a3a', 2.5, 2.5, 3, 3); r('#2a3a1a', 3.5, 3.5, 1, 1); break;
      case 'rouleau': r('#c88a3a', 0, 3, 8, 2); r('#e8b86a', 1, 3, 6, 2); r('#6b4a2b', 0, 3.5, 1, 1); r('#6b4a2b', 7, 3.5, 1, 1); r('#fff', 2, 6, 4, 1); break;
      case 'four': r('#8c3b2a', 0.5, 1, 7, 6); r('#1a0d08', 1.5, 3, 5, 3); r('#ff8a00', 2, 4.5, 4, 1.5); r('#ffd43b', 3, 5, 2, 0.8); break;
      default: break;
    }
  }

  function render(now) {
    const { ctx, w, h } = G.fitCanvas(api.canvas);
    ctx.fillStyle = '#1b1028'; ctx.fillRect(0, 0, w, h);
    const top = Math.min(h * 0.2, 110);

    // Barre du temps d'Elisa
    const s = Math.min(3, top / 30);
    G.sprites.korrigan(ctx, 6, 8 + 2 * s, s, now, 'elisa');
    const bx = 16 * s + 10, bw = w - bx - 12, by = 14;
    ctx.fillStyle = '#000'; ctx.fillRect(bx, by, bw, 14);
    const p = st.left / st.time;
    ctx.fillStyle = p > 0.5 ? '#ff6b6b' : p > 0.2 ? '#ffb347' : (Math.floor(now / 150) % 2 ? '#ff3b3b' : '#fff');
    ctx.fillRect(bx + 2, by + 2, (bw - 4) * p, 10);
    ctx.fillStyle = '#fff'; ctx.font = '9px "Press Start 2P", monospace'; ctx.textAlign = 'left';
    ctx.fillText('TEMPS D\'ELISA', bx, by + 28);

    // La pizza se garnit avec les paires trouvées
    const pr = Math.min(top * 0.32, 34), pxc = w - pr - 14, pyc = by + 28 + pr * 0.5 + 6;
    ctx.fillStyle = '#c88a3a'; ctx.beginPath(); ctx.arc(pxc, pyc, pr, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#e8b86a'; ctx.beginPath(); ctx.arc(pxc, pyc, pr * 0.85, 0, Math.PI * 2); ctx.fill();
    const found = CARDS.filter((k) => st.cards.some((c) => c.k === k && c.found));
    found.forEach((k, i) => {
      const a = (i / 6) * Math.PI * 2, sz = pr * 0.55;
      face(ctx, k, pxc + Math.cos(a) * pr * 0.45 - sz / 2, pyc + Math.sin(a) * pr * 0.45 - sz / 2, sz);
    });

    // Les cartes
    const gy = top + 10, gap = 8;
    const cw = Math.min((w - gap * (COLS + 1)) / COLS, ((h - gy - 10 - gap * (ROWS - 1)) / ROWS) / 1.25);
    const ch = cw * 1.25;
    const gx = (w - (cw * COLS + gap * (COLS - 1))) / 2;
    const cells = [];
    st.cards.forEach((c, i) => {
      const x = gx + (i % COLS) * (cw + gap), y = gy + Math.floor(i / COLS) * (ch + gap);
      cells.push({ x, y, w: cw, h: ch });
      const squash = Math.abs(c.flip * 2 - 1);
      const vw = cw * Math.max(0.08, squash), vx = x + (cw - vw) / 2;
      const showFace = c.flip > 0.5;
      ctx.fillStyle = showFace ? (c.found ? '#2f5a2a' : '#f2ead8') : '#5a2a8a';
      ctx.fillRect(vx, y, vw, ch);
      ctx.strokeStyle = i === st.sel && st.phase === 'play' ? '#ffd43b' : '#000';
      ctx.lineWidth = i === st.sel && st.phase === 'play' ? 4 : 3;
      ctx.strokeRect(vx + 1.5, y + 1.5, vw - 3, ch - 3);
      if (squash < 0.3) return;
      if (showFace) {
        const sz = cw * 0.62;
        face(ctx, c.k, x + (cw - sz) / 2, y + ch * 0.12, sz);
        ctx.fillStyle = c.found ? '#c9ffc0' : '#3a2a1a';
        ctx.font = Math.max(7, Math.floor(cw / 11)) + 'px "Press Start 2P", monospace'; ctx.textAlign = 'center';
        ctx.fillText(NAMES[c.k], x + cw / 2, y + ch - 10);
      } else {
        ctx.fillStyle = '#7a3aaa'; ctx.fillRect(vx + 6, y + 6, vw - 12, ch - 12);
        ctx.fillStyle = '#ffd43b'; ctx.font = Math.floor(cw * 0.35) + 'px "Press Start 2P", monospace'; ctx.textAlign = 'center';
        ctx.fillText('?', x + cw / 2, y + ch / 2 + cw * 0.15);
      }
    });
    layout = { cells };

    let banner = null, color = '#fff';
    if (st.phase === 'ready') { banner = 'MÉMORISE !'; color = '#ffd43b'; }
    if (st.phase === 'dead') { banner = 'ELISA A GAGNÉ !'; color = '#ff6b6b'; }
    if (st.phase === 'won') { banner = 'RECETTE TROUVÉE !'; color = '#39ff88'; }
    if (banner) {
      ctx.font = Math.max(12, Math.floor(w / 22)) + 'px "Press Start 2P", monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(0,0,0,.75)'; ctx.fillRect(0, h / 2 - 28, w, 56);
      ctx.fillStyle = color; ctx.fillText(banner, w / 2, h / 2 + 8);
    }
  }

  G.minigames.memoire = {
    title: 'La Recette Secrète',
    item: 'sablier',
    goal: 'Les 12 cartes de la recette sont montrées quelques secondes : <b style="color:#ffd43b">mémorise-les !</b>\n\n'
      + 'Ensuite, retourne-les deux par deux pour trouver les <b style="color:#39ff88">6 paires</b>.\n\n'
      + 'Tu dois finir avant la fin du <b style="color:#ff6b6b">temps d\'Elisa</b> pour la battre.\n\n'
      + 'Touche les cartes, ou croix + A.',
    start(a) {
      api = a;
      reset();
      G.handler = onPress;
      api.on('pointerdown', onPointer);
      last = performance.now();
      raf = requestAnimationFrame(loop);
    },
    stop() { cancelAnimationFrame(raf); },
    debug: () => st,
    xp: (r) => r.pairs * 10 + r.timeLeft * 2,
    summary: (r) => 'Paires trouvées : ' + r.pairs + ' / 6\nEssais : ' + r.tries + '\nTemps restant : ' + r.timeLeft + ' s',
  };
})(window.Game);
