/* Mini-jeu 6 : « La Course des Wagonnets » — course contre Ingrid dans la mine.
   3 voies (gauche, milieu, droite). On évite les obstacles, on ramasse les pépites.
   Le wagonnet accélère. Il faut arriver au bout du tunnel avant Ingrid. */
(function (G) {
  'use strict';

  const GOAL = 1500;                 // mètres
  const V0 = 45, VMAX = 80;          // vitesse en m/s

  let api = null, st = null, raf = 0, last = 0;

  function reset() {
    st = {
      phase: 'ready', phaseT: 0,
      lane: 1, rx: 1, dist: 0, v: V0, elapsed: 0,
      hearts: 3 + api.assist, maxHearts: 3 + api.assist,
      ing: 0, ingSpeed: 60 - api.assist * 6,
      gapTime: 1.05 + api.assist * 0.25,
      things: [], nextAt: 120, hurt: 0, nuggets: 0, hits: 0, shake: 0,
    };
    hud();
  }

  function hud() {
    api.setHud('♥'.repeat(st.hearts) + '<br>' + Math.floor(st.dist) + '/' + GOAL + ' m');
  }

  function spawn(at) {
    const lanes = [0, 1, 2].sort(() => Math.random() - 0.5);
    const blocked = st.v > 55 && Math.random() < 0.35 ? 2 : 1;
    const types = ['rock', 'bat', 'barrier'];
    for (let i = 0; i < blocked; i++) st.things.push({ kind: types[Math.floor(Math.random() * 3)], lane: lanes[i], at, done: false });
    if (Math.random() < 0.55) st.things.push({ kind: 'nugget', lane: lanes[2], at: at + 8, done: false });
  }

  function move(d) {
    if (st.phase !== 'play') return;
    const n = Math.max(0, Math.min(2, st.lane + d));
    if (n !== st.lane) { st.lane = n; G.sfx('turn'); }
  }
  function onPress(action) {
    if (action === 'left') move(-1);
    else if (action === 'right') move(1);
  }

  function update(dt) {
    st.elapsed += dt;
    st.v = Math.min(VMAX, st.v + ((VMAX - V0) / 25) * dt);
    const speed = st.hurt > 0 ? st.v * 0.7 : st.v;
    st.dist += speed * dt;
    st.ing += st.ingSpeed * dt;
    if (st.hurt > 0) st.hurt -= dt;
    if (st.shake > 0) st.shake -= dt;
    st.rx += (st.lane - st.rx) * Math.min(1, dt * 14);

    while (st.nextAt < st.dist + 140) {
      spawn(st.nextAt);
      st.nextAt += Math.max(30, st.v * Math.max(0.62, st.gapTime - st.dist / 4000));
    }
    for (const o of st.things) {
      if (o.done || Math.abs(o.at - st.dist) > 2.5 || o.lane !== st.lane) continue;
      o.done = true;
      if (o.kind === 'nugget') { st.nuggets += 1; G.sfx('bonus'); continue; }
      if (st.hurt > 0) continue;
      st.hearts -= 1; st.hits += 1; st.hurt = 1; st.shake = 0.35;
      G.sfx('crash');
      if (st.hearts <= 0) { st.phase = 'dead'; st.phaseT = 0; st.why = 'crash'; }
    }
    st.things = st.things.filter((o) => o.at > st.dist - 20);
    if (st.phase === 'play' && st.dist >= GOAL) { st.phase = 'won'; st.phaseT = 0; }
    else if (st.phase === 'play' && st.ing >= GOAL) { st.phase = 'dead'; st.phaseT = 0; st.why = 'ingrid'; }
    hud();
  }

  function loop(now) {
    raf = requestAnimationFrame(loop);
    const dt = Math.min(0.05, (now - last) / 1000 || 0);
    last = now;
    st.phaseT += dt;
    if (st.phase === 'ready' && st.phaseT > 1.3) st.phase = 'play';
    if (st.phase === 'play') update(dt);
    render(now);
    if ((st.phase === 'won' || st.phase === 'dead') && st.phaseT > 1.3) {
      api.end({ won: st.phase === 'won', score: Math.floor(st.dist) + st.nuggets * 50, dist: Math.floor(st.dist), nuggets: st.nuggets, hits: st.hits, why: st.why });
    }
  }

  // ---------- Dessin ----------
  function thing(ctx, o, x, y, u, now) {
    const r = (c, a, b, w, h) => { ctx.fillStyle = c; ctx.fillRect(x + a * u, y + b * u, w * u, h * u); };
    if (o.kind === 'rock') { r('#4a4a54', 2, 6, 12, 9); r('#6e6e7a', 3, 4, 9, 6); r('#9aa0a8', 4, 5, 3, 2); r('#2e2e33', 2, 14, 12, 1); }
    if (o.kind === 'barrier') { r('#6b4a2b', 1, 4, 2, 11); r('#6b4a2b', 13, 4, 2, 11); r('#ffd43b', 0, 6, 16, 3); r('#111', 3, 6, 2, 3); r('#111', 8, 6, 2, 3); r('#111', 13, 6, 2, 3); }
    if (o.kind === 'bat') {
      const flap = Math.sin(now / 60) > 0 ? -2 : 1;
      r('#3a2050', 6, 6, 4, 4); r('#3a2050', 1, 6 + flap, 5, 2); r('#3a2050', 10, 6 + flap, 5, 2);
      r('#ff3b3b', 6.5, 7, 1, 1); r('#ff3b3b', 8.5, 7, 1, 1);
    }
    if (o.kind === 'nugget') { r('#b8901a', 5, 6, 6, 5); r('#ffd43b', 6, 6, 4, 3); r('#fff6a0', 6, 6, 1.5, 1); }
  }

  function cart(ctx, x, y, u, now) {
    const r = (c, a, b, w, h) => { ctx.fillStyle = c; ctx.fillRect(x + a * u, y + b * u, w * u, h * u); };
    if (st.hurt > 0 && Math.floor(now / 80) % 2) return;
    r('#f0c08a', 5, -1, 6, 5); r('#e8742a', 5, -2, 6, 2); r('#b5521a', 4, 0, 8, 1); r('#1a1a1a', 6.5, 1.5, 1, 1); r('#1a1a1a', 9, 1.5, 1, 1);
    r('#6b4a2b', 1, 4, 14, 9); r('#8a5f38', 2, 5, 12, 2); r('#9aa0a8', 1, 8, 14, 1.5);
    r('#222', 2, 13, 3, 3); r('#222', 11, 13, 3, 3); r('#9aa0a8', 3, 14, 1, 1); r('#9aa0a8', 12, 14, 1, 1);
  }

  function render(now) {
    const { ctx, w, h } = G.fitCanvas(api.canvas);
    const shake = st.shake > 0 ? (Math.random() - 0.5) * 8 : 0;
    ctx.save();
    ctx.translate(shake, 0);
    const pxPerM = h / 110, playerY = h * 0.78;
    const yOf = (at) => playerY - (at - st.dist) * pxPerM;
    const laneW = Math.min(w * 0.26, 120), track = laneW * 3;
    const tx = (w - track) / 2 - 10;
    const laneX = (l) => tx + laneW * (l + 0.5);

    ctx.fillStyle = '#140c08'; ctx.fillRect(-10, 0, w + 20, h);
    ctx.fillStyle = '#2a1c12'; ctx.fillRect(tx - 14, 0, track + 28, h);
    // Torches qui défilent sur les parois
    for (let m = Math.floor(st.dist / 40) * 40 - 40; m < st.dist + 130; m += 40) {
      const y = yOf(m);
      [tx - 24, tx + track + 14].forEach((x) => {
        const g = ctx.createRadialGradient(x + 5, y, 0, x + 5, y, 40);
        g.addColorStop(0, 'rgba(255,170,60,.45)'); g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g; ctx.fillRect(x - 35, y - 40, 80, 80);
        ctx.fillStyle = '#6b4a2b'; ctx.fillRect(x + 3, y, 4, 12);
        ctx.fillStyle = Math.floor(now / 100) % 2 ? '#ffd43b' : '#ff8a00'; ctx.fillRect(x + 2, y - 6, 6, 6);
      });
    }
    // Rails et traverses
    for (let m = Math.floor(st.dist / 6) * 6 - 12; m < st.dist + 130; m += 6) {
      const y = yOf(m);
      for (let l = 0; l < 3; l++) { ctx.fillStyle = '#5e3f22'; ctx.fillRect(laneX(l) - laneW * 0.38, y, laneW * 0.76, 5); }
    }
    for (let l = 0; l < 3; l++) {
      ctx.fillStyle = '#9aa0a8';
      ctx.fillRect(laneX(l) - laneW * 0.28, 0, 4, h); ctx.fillRect(laneX(l) + laneW * 0.28 - 4, 0, 4, h);
    }
    // Ligne d'arrivée
    const fy = yOf(GOAL);
    if (fy > -20) for (let i = 0; i < track / 10; i++) { ctx.fillStyle = i % 2 ? '#fff' : '#111'; ctx.fillRect(tx + i * 10, fy, 10, 8); }

    const u = laneW / 18;
    st.things.forEach((o) => { if (!o.done) thing(ctx, o, laneX(o.lane) - 8 * u, yOf(o.at) - 10 * u, u, now); });
    cart(ctx, tx + laneW * (st.rx + 0.5) - 8 * u, playerY - 8 * u, u, now);
    ctx.restore();

    // Barre de progression : Enzo (bleu) contre Ingrid (vert)
    const bx = w - 16, top = 50, bot = h - 30;
    ctx.fillStyle = '#000'; ctx.fillRect(bx - 3, top, 8, bot - top);
    ctx.fillStyle = '#ffd43b'; ctx.fillRect(bx - 7, top - 10, 14, 6);
    const mark = (d, col) => { const y = bot - (bot - top) * Math.min(1, d / GOAL); ctx.fillStyle = col; ctx.fillRect(bx - 7, y - 4, 16, 8); };
    mark(st.ing, '#7dff6b');
    mark(st.dist, '#5fb0ff');
    ctx.font = '8px "Press Start 2P", monospace'; ctx.textAlign = 'right';
    ctx.fillStyle = '#7dff6b'; ctx.fillText('INGRID', bx - 10, bot - (bot - top) * Math.min(1, st.ing / GOAL) + 3);

    let banner = null, color = '#fff';
    if (st.phase === 'ready') { banner = 'EN VOITURE !'; color = '#ffd43b'; }
    if (st.phase === 'dead') { banner = st.why === 'ingrid' ? 'INGRID GAGNE !' : 'BADABOUM !'; color = '#ff4b4b'; }
    if (st.phase === 'won') { banner = 'ARRIVÉE !'; color = '#39ff88'; }
    if (banner) {
      ctx.font = Math.max(12, Math.floor(w / 22)) + 'px "Press Start 2P", monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(0,0,0,.75)'; ctx.fillRect(0, h / 2 - 28, w, 56);
      ctx.fillStyle = color; ctx.fillText(banner, w / 2, h / 2 + 8);
    }
  }

  G.minigames.wagonnet = {
    title: 'La Course des Wagonnets',
    item: 'lanterne',
    goal: 'Course contre <b style="color:#7dff6b">Ingrid</b> jusqu\'au bout de la mine (1500 m) !\n\n'
      + '◄ ► (ou glisse / touche à gauche ou à droite) pour changer de voie.\n\n'
      + 'Évite les rochers, les barrières et les chauves-souris. Ramasse les <b style="color:#ffd43b">pépites</b>.\n'
      + 'Chaque choc te ralentit et coûte un cœur.\n\n'
      + 'Ça va de plus en plus vite !',
    start(a) {
      api = a;
      reset();
      G.handler = onPress;
      // Toucher à gauche / à droite (au relâchement, pour ne pas doubler avec un glissement).
      let downX = null;
      api.on('pointerdown', (x) => { downX = x; });
      api.on('pointerup', (x) => {
        if (downX !== null && Math.abs(x - downX) < 20) move(x < api.canvas.clientWidth / 2 ? -1 : 1);
        downX = null;
      });
      last = performance.now();
      raf = requestAnimationFrame(loop);
    },
    stop() { cancelAnimationFrame(raf); },
    debug: () => st,
    xp: (r) => Math.floor(r.dist / 50) + r.nuggets * 3,
    summary: (r) => 'Distance : ' + r.dist + ' / ' + GOAL + ' m\nPépites : ' + r.nuggets + '\nChocs : ' + r.hits,
  };
})(window.Game);
