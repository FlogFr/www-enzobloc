/* Mini-jeu 1 : « Le Câble Serpent » (snake).
   Un câble électrique doit attraper 10 cubes d'énergie sans se cogner. */
(function (G) {
  'use strict';

  const COLS = 13, ROWS = 15;
  const ROCKS = [[3, 4], [9, 4], [6, 8]];
  const D = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
  const OPPOSITE = { up: 'down', down: 'up', left: 'right', right: 'left' };

  let api = null, st = null, raf = 0, last = 0;

  function reset() {
    st = {
      body: [[4, 12], [3, 12], [2, 12]],
      dir: 'right', queue: [],
      food: null, gold: null,
      cubes: 0, golds: 0, score: 0,
      goal: 10 - api.assist * 2,           // 10, puis 8, puis 6 cubes si le joueur galère
      interval: 220 + api.assist * 40, acc: 0,
      phase: 'ready', phaseT: 0,
      parts: [],
    };
    st.food = freeCell();
    hud();
  }

  const isRock = (x, y) => ROCKS.some(([rx, ry]) => rx === x && ry === y);
  const onSnake = (x, y) => st.body.some(([bx, by]) => bx === x && by === y);
  function freeCell() {
    for (let tries = 0; tries < 500; tries++) {
      const x = Math.floor(Math.random() * COLS), y = Math.floor(Math.random() * ROWS);
      const taken = isRock(x, y) || onSnake(x, y) || (st.food && st.food[0] === x && st.food[1] === y)
        || (st.gold && st.gold.x === x && st.gold.y === y);
      if (!taken) return [x, y];
    }
    return [0, 0];
  }

  function hud() {
    api.setHud('CUBES ' + st.cubes + '/' + st.goal + '<br>SCORE ' + st.score);
  }

  function burst(x, y, color, n) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, v = 2 + Math.random() * 4;
      st.parts.push({ x: x + 0.5, y: y + 0.5, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 0.5 + Math.random() * 0.4, color });
    }
  }

  function step(now) {
    if (st.queue.length) st.dir = st.queue.shift();
    const [dx, dy] = D[st.dir];
    const [hx, hy] = st.body[0];
    const nx = hx + dx, ny = hy + dy;
    const eats = st.food[0] === nx && st.food[1] === ny;
    const body = eats ? st.body : st.body.slice(0, -1);
    if (nx < 0 || ny < 0 || nx >= COLS || ny >= ROWS || isRock(nx, ny) || body.some(([bx, by]) => bx === nx && by === ny)) {
      st.phase = 'dead'; st.phaseT = 0;
      burst(hx, hy, '#ffd43b', 26); burst(hx, hy, '#fff6a0', 12);
      G.sfx('lose');
      return;
    }
    st.body.unshift([nx, ny]);
    if (eats) {
      st.cubes += 1; st.score += 10;
      G.sfx('eat');
      burst(nx, ny, '#3ee6ff', 14);
      if (st.cubes >= st.goal) { st.phase = 'won'; st.phaseT = 0; hud(); return; }
      st.food = freeCell();
      st.interval = Math.max(120, st.interval - 9);
      if (st.cubes % 4 === 0) { const [gx, gy] = freeCell(); st.gold = { x: gx, y: gy, until: now + 6000 }; }
    } else {
      st.body.pop();
    }
    if (st.gold && st.gold.x === nx && st.gold.y === ny) {
      st.golds += 1; st.score += 25;
      st.body.push(st.body[st.body.length - 1].slice());
      G.sfx('bonus');
      burst(nx, ny, '#ffd43b', 18);
      st.gold = null;
    }
    hud();
  }

  function onPress(action) {
    if (!st || !D[action] || st.phase === 'dead' || st.phase === 'won') return;
    const lastDir = st.queue.length ? st.queue[st.queue.length - 1] : st.dir;
    if (action === lastDir || action === OPPOSITE[lastDir] || st.queue.length >= 2) return;
    st.queue.push(action);
    G.sfx('turn');
  }

  function loop(now) {
    raf = requestAnimationFrame(loop);
    const dt = Math.min(0.05, (now - last) / 1000 || 0);
    last = now;
    st.phaseT += dt;
    if (st.phase === 'ready' && st.phaseT > 1.1) st.phase = 'play';
    if (st.phase === 'play') {
      st.acc += dt * 1000;
      while (st.acc >= st.interval && st.phase === 'play') { st.acc -= st.interval; step(now); }
      if (st.gold && now > st.gold.until) st.gold = null;
    }
    st.parts.forEach((p) => { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 6 * dt; p.life -= dt; });
    st.parts = st.parts.filter((p) => p.life > 0);
    render(now);
    if ((st.phase === 'dead' || st.phase === 'won') && st.phaseT > 1.2) {
      api.end({ won: st.phase === 'won', score: st.score, cubes: st.cubes, golds: st.golds, goal: st.goal });
    }
  }

  // ---------- Dessin ----------
  function cube(ctx, x, y, c, color, light, pulse) {
    const pad = c * (0.18 - pulse * 0.06);
    const g = ctx.createRadialGradient(x + c / 2, y + c / 2, 0, x + c / 2, y + c / 2, c);
    g.addColorStop(0, color + '88');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(x - c / 2, y - c / 2, c * 2, c * 2);
    ctx.fillStyle = color;
    ctx.fillRect(x + pad, y + pad, c - pad * 2, c - pad * 2);
    ctx.fillStyle = light;
    ctx.fillRect(x + pad, y + pad, (c - pad * 2) / 3, (c - pad * 2) / 3);
    ctx.fillStyle = 'rgba(0,0,0,.25)';
    ctx.fillRect(x + c - pad - (c - pad * 2) / 4, y + pad, (c - pad * 2) / 4, c - pad * 2);
  }

  function render(now) {
    const { ctx, w, h } = G.fitCanvas(api.canvas);
    const c = Math.floor(Math.min((w - 20) / COLS, (h - 20) / ROWS));
    const bw = c * COLS, bh = c * ROWS;
    const ox = Math.floor((w - bw) / 2), oy = Math.floor((h - bh) / 2);
    const X = (gx) => ox + gx * c, Y = (gy) => oy + gy * c;

    ctx.fillStyle = '#0b0614';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#45454c';
    ctx.fillRect(ox - 8, oy - 8, bw + 16, bh + 16);
    ctx.fillStyle = '#77777f';
    ctx.fillRect(ox - 8, oy - 8, bw + 16, 3);
    ctx.fillStyle = '#000';
    ctx.fillRect(ox - 3, oy - 3, bw + 6, bh + 6);
    for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) {
      ctx.fillStyle = (x + y) % 2 ? '#15111d' : '#1d1828';
      ctx.fillRect(X(x), Y(y), c, c);
    }
    ROCKS.forEach(([x, y]) => ctx.drawImage(G.sprites.tiles.wallFront, X(x), Y(y), c, c));

    const pulse = (Math.sin(now / 180) + 1) / 2;
    cube(ctx, X(st.food[0]), Y(st.food[1]), c, '#3ee6ff', '#c9f8ff', pulse);
    if (st.gold && (st.gold.until - now > 2000 || Math.floor(now / 120) % 2)) {
      cube(ctx, X(st.gold.x), Y(st.gold.y), c, '#ffd43b', '#fff6c0', pulse);
    }

    // Le câble : segments noirs à bandes jaunes, reliés entre eux.
    const inset = Math.max(2, Math.floor(c * 0.16));
    const dead = st.phase === 'dead';
    for (let i = st.body.length - 1; i >= 0; i--) {
      const [x, y] = st.body[i];
      const next = st.body[i - 1];
      ctx.fillStyle = dead && Math.floor(now / 80) % 2 ? '#ff4b4b' : '#5a5a68';
      ctx.fillRect(X(x) + inset, Y(y) + inset, c - inset * 2, c - inset * 2);
      if (next) {
        const mx = Math.min(x, next[0]), my = Math.min(y, next[1]);
        if (next[0] !== x) ctx.fillRect(X(mx) + c / 2, Y(y) + inset, c, c - inset * 2);
        else ctx.fillRect(X(x) + inset, Y(my) + c / 2, c - inset * 2, c);
      }
      if (i > 0 && i % 2 === 0) {
        ctx.fillStyle = '#ffd43b';
        ctx.fillRect(X(x) + inset, Y(y) + c / 2 - c * 0.08, c - inset * 2, c * 0.16);
      }
    }
    // La prise (tête) avec deux broches et deux petits yeux.
    const [hx, hy] = st.body[0];
    const [dx, dy] = D[st.dir];
    const px = X(hx), py = Y(hy);
    ctx.fillStyle = '#9aa0a8';
    ctx.fillRect(px + inset * 0.5, py + inset * 0.5, c - inset, c - inset);
    ctx.fillStyle = '#6e737a';
    ctx.fillRect(px + inset * 0.5, py + c - inset * 1.5, c - inset, inset);
    ctx.fillStyle = '#e8e8e8';
    const pr = c * 0.12, pl = c * 0.32;
    for (const off of [-0.2, 0.2]) {
      const cx = px + c / 2 + (dy !== 0 ? off * c : dx * c * 0.45);
      const cy = py + c / 2 + (dx !== 0 ? off * c : dy * c * 0.45);
      ctx.fillRect(cx - (dx !== 0 ? pl / 2 : pr / 2), cy - (dy !== 0 ? pl / 2 : pr / 2), dx !== 0 ? pl : pr, dy !== 0 ? pl : pr);
    }
    ctx.fillStyle = dead ? '#ff4b4b' : '#39ff88';
    const e1x = px + c / 2 - c * 0.18 - (dx * c * 0.1), e2x = px + c / 2 + c * 0.1 - (dx * c * 0.1);
    ctx.fillRect(e1x, py + c * 0.36 - dy * c * 0.1, c * 0.1, c * 0.12);
    ctx.fillRect(e2x, py + c * 0.36 - dy * c * 0.1, c * 0.1, c * 0.12);

    st.parts.forEach((p) => {
      ctx.globalAlpha = Math.min(1, p.life * 2);
      ctx.fillStyle = p.color;
      ctx.fillRect(X(p.x) - 2, Y(p.y) - 2, 4, 4);
    });
    ctx.globalAlpha = 1;

    let banner = null, color = '#fff';
    if (st.phase === 'ready') { banner = 'PRÊT ?'; color = '#ffd43b'; }
    if (st.phase === 'dead') { banner = 'COURT-CIRCUIT !'; color = '#ff4b4b'; }
    if (st.phase === 'won') {
      banner = 'BORNE RÉPARÉE !'; color = '#39ff88';
      ctx.fillStyle = 'rgba(57,255,136,' + (0.25 * (1 - Math.min(1, st.phaseT))) + ')';
      ctx.fillRect(0, 0, w, h);
    }
    if (banner) {
      ctx.font = Math.max(12, Math.floor(w / 22)) + 'px "Press Start 2P", monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(0,0,0,.7)';
      ctx.fillRect(0, h / 2 - 28, w, 56);
      ctx.fillStyle = color;
      ctx.fillText(banner, w / 2, h / 2 + 8);
    }
  }

  G.minigames.snake = {
    title: 'Le Câble Serpent',
    item: 'rallonge',
    goal: 'Guide le câble électrique vers les <b style="color:#3ee6ff">cubes d\'énergie</b>.\n\n'
      + '<b style="color:#39ff88">10 cubes = borne réparée !</b>\n\n'
      + 'Ne touche pas les bords, les pierres ni ta propre queue.\n'
      + 'Les <b style="color:#ffd43b">cubes dorés</b> donnent des points bonus.\n\n'
      + 'Croix ou glisse ton doigt pour tourner.',
    start(a) {
      api = a;
      reset();
      G.handler = onPress;
      last = performance.now();
      raf = requestAnimationFrame(loop);
    },
    stop() { cancelAnimationFrame(raf); },
    debug: () => st, // pour tester depuis la console
    xp: (r) => r.cubes * 5 + r.golds * 5,
    summary: (r) => 'Cubes d\'énergie : ' + r.cubes + ' / ' + r.goal + '\nCubes dorés : ' + r.golds + '\nScore : ' + r.score,
  };
})(window.Game);
