/* Mini-jeu 2 : « Le Mur de Blocs » (blocs qui tombent).
   Compléter 5 lignes pour reconstruire le mur de la réserve. */
(function (G) {
  'use strict';

  const COLS = 10, ROWS = 18;
  const SHAPES = {
    I: [[0, 0, 0, 0], [1, 1, 1, 1], [0, 0, 0, 0], [0, 0, 0, 0]],
    O: [[1, 1], [1, 1]],
    T: [[0, 1, 0], [1, 1, 1], [0, 0, 0]],
    S: [[0, 1, 1], [1, 1, 0], [0, 0, 0]],
    Z: [[1, 1, 0], [0, 1, 1], [0, 0, 0]],
    J: [[1, 0, 0], [1, 1, 1], [0, 0, 0]],
    L: [[0, 0, 1], [1, 1, 1], [0, 0, 0]],
  };
  // Chaque pièce a sa « matière » : diamant, or, améthyste, herbe, brique, lapis, planches ; X = vieux mur.
  const MATERIAL = {
    I: ['#3ee6ff', '#b9f6ff', '#1a8fa6'], O: ['#ffd43b', '#fff3b0', '#b8901a'],
    T: ['#b45cff', '#e0b8ff', '#6e2aa8'], S: ['#5aa843', '#9be08a', '#2f6b2a'],
    Z: ['#c8553d', '#ee9a85', '#7a2a1d'], J: ['#3a5fd9', '#9db1ff', '#1d3373'],
    L: ['#b5824a', '#e0b585', '#6b4a2b'], X: ['#6b6b73', '#8f8f99', '#3d3d44'],
  };
  const POINTS = [0, 100, 300, 500, 800];

  const TEX = {};
  function blockTexture(key, seed) {
    const [base, light, dark] = MATERIAL[key];
    const c = document.createElement('canvas');
    c.width = c.height = 8;
    const x = c.getContext('2d');
    const r = G.sprites.rng(seed);
    x.fillStyle = base; x.fillRect(0, 0, 8, 8);
    x.fillStyle = light; x.fillRect(0, 0, 8, 1); x.fillRect(0, 0, 1, 8);
    x.fillStyle = dark; x.fillRect(0, 7, 8, 1); x.fillRect(7, 0, 1, 8);
    for (let i = 0; i < 5; i++) {
      x.fillStyle = r() < 0.5 ? light : dark;
      x.fillRect(1 + Math.floor(r() * 6), 1 + Math.floor(r() * 6), 1, 1);
    }
    return c;
  }
  Object.keys(MATERIAL).forEach((k, i) => { TEX[k] = blockTexture(k, 101 + i * 17); });

  let api = null, st = null, raf = 0, last = 0;

  function rotate(m) {
    const n = m.length;
    const out = m.map((row) => row.slice());
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) out[x][n - 1 - y] = m[y][x];
    return out;
  }

  function fromBag() {
    if (!st.bag.length) {
      st.bag = Object.keys(SHAPES);
      for (let i = st.bag.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [st.bag[i], st.bag[j]] = [st.bag[j], st.bag[i]];
      }
    }
    return st.bag.pop();
  }

  function reset() {
    st = {
      board: Array.from({ length: ROWS }, () => Array(COLS).fill(null)),
      bag: [], piece: null, next: null,
      score: 0, lines: 0,
      goal: 4 - api.assist,                 // 4 lignes, puis 3, puis 2 si le joueur galère
      phase: 'ready', phaseT: 0,
      grav: 0, das: null, clearing: null, parts: [],
    };
    // Le mur cassé : deux rangées de vieilles pierres avec un trou chacune.
    for (let r = ROWS - 2; r < ROWS; r++) {
      const hole = Math.floor(Math.random() * COLS);
      for (let c = 0; c < COLS; c++) if (c !== hole) st.board[r][c] = 'X';
    }
    st.next = fromBag();
    spawn();
    hud();
  }

  function hud() {
    api.setHud('LIGNES ' + st.lines + '/' + st.goal + '<br>SCORE ' + st.score);
  }

  function collide(m, px, py) {
    for (let y = 0; y < m.length; y++) {
      for (let x = 0; x < m.length; x++) {
        if (!m[y][x]) continue;
        const bx = px + x, by = py + y;
        if (bx < 0 || bx >= COLS || by >= ROWS) return true;
        if (by >= 0 && st.board[by][bx]) return true;
      }
    }
    return false;
  }

  function spawn() {
    const key = st.next;
    st.next = fromBag();
    const m = SHAPES[key];
    st.piece = { key, m, x: Math.floor((COLS - m.length) / 2), y: key === 'I' ? -1 : 0 };
    st.grav = 0;
    if (collide(m, st.piece.x, st.piece.y)) gameOver();
  }

  function gameOver() {
    st.phase = 'dead'; st.phaseT = 0;
    G.sfx('lose');
  }

  function move(dx) {
    const p = st.piece;
    if (!collide(p.m, p.x + dx, p.y)) { p.x += dx; return true; }
    return false;
  }

  function rot() {
    const p = st.piece;
    if (p.key === 'O') return;
    const r = rotate(p.m);
    for (const [kx, ky] of [[0, 0], [-1, 0], [1, 0], [-2, 0], [2, 0], [0, -1]]) {
      if (!collide(r, p.x + kx, p.y + ky)) {
        p.m = r; p.x += kx; p.y += ky;
        G.sfx('rotate');
        return;
      }
    }
  }

  function softDrop() {
    const p = st.piece;
    if (!collide(p.m, p.x, p.y + 1)) { p.y += 1; st.score += 1; st.grav = 0; return; }
    lock();
  }

  function hardDrop() {
    const p = st.piece;
    while (!collide(p.m, p.x, p.y + 1)) { p.y += 1; st.score += 2; }
    lock();
  }

  function lock() {
    const p = st.piece;
    for (let y = 0; y < p.m.length; y++) {
      for (let x = 0; x < p.m.length; x++) {
        if (!p.m[y][x]) continue;
        if (p.y + y < 0) { gameOver(); return; }
        st.board[p.y + y][p.x + x] = p.key;
      }
    }
    G.sfx('drop');
    st.piece = null;
    const full = [];
    st.board.forEach((row, i) => { if (row.every(Boolean)) full.push(i); });
    if (full.length) {
      st.clearing = { rows: full, t: 0 };
      G.sfx('line');
    } else {
      spawn();
    }
    hud();
  }

  function finishClear() {
    const rows = st.clearing.rows;
    rows.forEach((r) => {
      for (let c = 0; c < COLS; c++) burst(c, r, MATERIAL[st.board[r][c] || 'X'][0]);
    });
    st.board = st.board.filter((_, i) => !rows.includes(i));
    while (st.board.length < ROWS) st.board.unshift(Array(COLS).fill(null));
    st.lines += rows.length;
    st.score += POINTS[rows.length];
    st.clearing = null;
    hud();
    if (st.lines >= st.goal) { st.phase = 'won'; st.phaseT = 0; return; }
    spawn();
  }

  function burst(x, y, color) {
    for (let i = 0; i < 3; i++) {
      st.parts.push({ x: x + 0.5, y: y + 0.5, vx: (Math.random() - 0.5) * 8, vy: -Math.random() * 6, life: 0.6 + Math.random() * 0.4, color });
    }
  }

  function onPress(action) {
    if (!st || st.phase !== 'play' || st.clearing || !st.piece) return;
    if (action === 'left' || action === 'right') {
      move(action === 'left' ? -1 : 1);
      st.das = { dir: action, t: 0, rep: 0 };
    } else if (action === 'down') softDrop();
    else if (action === 'up' || action === 'a' || action === 'tap') rot();
    else if (action === 'b') hardDrop();
  }

  function loop(now) {
    raf = requestAnimationFrame(loop);
    const dt = Math.min(0.05, (now - last) / 1000 || 0);
    last = now;
    st.phaseT += dt;
    if (st.phase === 'ready' && st.phaseT > 1.1) st.phase = 'play';
    if (st.phase === 'play') {
      if (st.clearing) {
        st.clearing.t += dt;
        if (st.clearing.t > 0.3) finishClear();
      } else if (st.piece) {
        // Répétition gauche/droite quand on garde le doigt appuyé.
        if (st.das && G.input.isHeld(st.das.dir)) {
          st.das.t += dt;
          if (st.das.t > 0.17) {
            st.das.rep += dt;
            while (st.das.rep > 0.055) { st.das.rep -= 0.055; move(st.das.dir === 'left' ? -1 : 1); }
          }
        } else st.das = null;
        const interval = G.input.isHeld('down') ? 45 : Math.max(140, 750 + api.assist * 200 - st.lines * 60);
        st.grav += dt * 1000;
        if (st.grav >= interval) {
          st.grav = 0;
          if (G.input.isHeld('down')) softDrop();
          else if (!collide(st.piece.m, st.piece.x, st.piece.y + 1)) st.piece.y += 1;
          else lock();
        }
      }
    }
    st.parts.forEach((p) => { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 14 * dt; p.life -= dt; });
    st.parts = st.parts.filter((p) => p.life > 0);
    render(now);
    if ((st.phase === 'dead' || st.phase === 'won') && st.phaseT > 1.3) {
      api.end({ won: st.phase === 'won', score: st.score, lines: st.lines, goal: st.goal });
    }
  }

  // ---------- Dessin ----------
  function drawPiece(ctx, m, key, px, py, c, alpha) {
    ctx.globalAlpha = alpha;
    for (let y = 0; y < m.length; y++) for (let x = 0; x < m.length; x++) {
      if (m[y][x]) ctx.drawImage(TEX[key], px + x * c, py + y * c, c, c);
    }
    ctx.globalAlpha = 1;
  }

  function render(now) {
    const { ctx, w, h } = G.fitCanvas(api.canvas);
    const c = Math.floor(Math.min((h - 24) / ROWS, (w - 28) / (COLS + 5)));
    const bw = c * COLS, bh = c * ROWS, side = c * 4.4;
    const ox = Math.floor((w - bw - side - 10) / 2), oy = Math.floor((h - bh) / 2);

    ctx.fillStyle = '#0b0614';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#45454c';
    ctx.fillRect(ox - 6, oy - 6, bw + 12, bh + 12);
    ctx.fillStyle = '#77777f';
    ctx.fillRect(ox - 6, oy - 6, bw + 12, 3);
    ctx.fillStyle = '#0e0a15';
    ctx.fillRect(ox, oy, bw, bh);
    ctx.fillStyle = '#18121f';
    for (let x = 1; x < COLS; x++) ctx.fillRect(ox + x * c, oy, 1, bh);
    for (let y = 1; y < ROWS; y++) ctx.fillRect(ox, oy + y * c, bw, 1);

    const flash = st.clearing && Math.floor(st.clearing.t * 20) % 2 === 0;
    for (let y = 0; y < ROWS; y++) {
      for (let x = 0; x < COLS; x++) {
        const k = st.board[y][x];
        if (!k) continue;
        if (st.clearing && st.clearing.rows.includes(y) && flash) {
          ctx.fillStyle = '#fff';
          ctx.fillRect(ox + x * c, oy + y * c, c, c);
        } else ctx.drawImage(TEX[k], ox + x * c, oy + y * c, c, c);
      }
    }

    const p = st.piece;
    if (p && st.phase !== 'dead') {
      let gy = p.y;
      while (!collide(p.m, p.x, gy + 1)) gy += 1;
      ctx.save();
      ctx.beginPath();
      ctx.rect(ox, oy, bw, bh);
      ctx.clip();
      drawPiece(ctx, p.m, p.key, ox + p.x * c, oy + gy * c, c, 0.22);
      drawPiece(ctx, p.m, p.key, ox + p.x * c, oy + p.y * c, c, 1);
      ctx.restore();
    }

    st.parts.forEach((q) => {
      ctx.globalAlpha = Math.min(1, q.life * 2);
      ctx.fillStyle = q.color;
      ctx.fillRect(ox + q.x * c - 3, oy + q.y * c - 3, 6, 6);
    });
    ctx.globalAlpha = 1;

    // Panneau de droite : pièce suivante + avancement du mur.
    const sx = ox + bw + 14, small = Math.floor(c * 0.8);
    const label = Math.max(8, Math.floor(c * 0.36)) + 'px "Press Start 2P", monospace';
    ctx.font = label;
    ctx.textAlign = 'left';
    ctx.fillStyle = '#a99bc0';
    ctx.fillText('SUIVANT', sx, oy + 10);
    ctx.fillStyle = '#1b1028';
    ctx.fillRect(sx, oy + 18, small * 4 + 8, small * 3 + 8);
    const nm = SHAPES[st.next];
    const rowsUsed = nm.filter((r) => r.some(Boolean));
    const firstRow = nm.findIndex((r) => r.some(Boolean));
    drawPiece(ctx, nm, st.next, sx + 4 + ((4 - nm.length) * small) / 2, oy + 22 + ((3 - rowsUsed.length) * small) / 2 - firstRow * small, small, 1);

    const ly = oy + small * 3 + 50;
    ctx.fillStyle = '#a99bc0';
    ctx.fillText('MUR', sx, ly);
    for (let i = 0; i < st.goal; i++) {
      const by = ly + 12 + (st.goal - 1 - i) * (small + 4);
      if (i < st.lines) ctx.drawImage(TEX.X, sx, by, small * 2, small);
      else { ctx.strokeStyle = '#3d2c55'; ctx.lineWidth = 2; ctx.strokeRect(sx + 1, by + 1, small * 2 - 2, small - 2); }
    }
    ctx.fillStyle = '#39ff88';
    ctx.fillText(st.lines + '/' + st.goal, sx, ly + 24 + st.goal * (small + 4));

    let banner = null, color = '#fff';
    if (st.phase === 'ready') { banner = 'PRÊT ?'; color = '#ffd43b'; }
    if (st.phase === 'dead') { banner = 'ÇA DÉBORDE !'; color = '#ff4b4b'; }
    if (st.phase === 'won') { banner = 'MUR RÉPARÉ !'; color = '#39ff88'; }
    if (banner) {
      ctx.font = Math.max(12, Math.floor(w / 22)) + 'px "Press Start 2P", monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(0,0,0,.75)';
      ctx.fillRect(0, h / 2 - 28, w, 56);
      ctx.fillStyle = color;
      ctx.fillText(banner, w / 2, h / 2 + 8);
    }
  }

  G.minigames.tetris = {
    title: 'Le Mur de Blocs',
    item: 'brique',
    goal: 'Des blocs tombent du plafond. Range-les pour <b style="color:#39ff88">compléter des lignes</b>.\n\n'
      + '<b style="color:#39ff88">4 lignes = mur réparé !</b>\n\n'
      + 'Ne laisse pas les blocs toucher le haut.\n\n'
      + '◄ ► déplacer · ▼ descendre\n'
      + '<b style="color:#ff6b6b">A</b> ou toucher l\'écran : tourner\n'
      + '<b style="color:#ffd43b">B</b> : lâcher d\'un coup',
    start(a) {
      api = a;
      reset();
      G.handler = onPress;
      last = performance.now();
      raf = requestAnimationFrame(loop);
    },
    stop() { cancelAnimationFrame(raf); },
    debug: () => st, // pour tester depuis la console
    xp: (r) => r.lines * 20 + Math.floor(r.score / 20),
    summary: (r) => 'Lignes : ' + r.lines + ' / ' + r.goal + '\nScore : ' + r.score,
  };
})(window.Game);
