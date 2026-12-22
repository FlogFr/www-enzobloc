/* Mini-jeu 3 : « La Pizzeria en folie ».
   Des robots-clients commandent des pizzas. On ajoute les bons ingrédients et on sert
   avant qu'ils perdent patience. C'est le jeu le plus pratique pour gagner de l'XP. */
(function (G) {
  'use strict';

  const INGREDIENTS = ['tomate', 'fromage', 'champi', 'olive'];
  const LABELS = { tomate: 'TOMATE', fromage: 'FROMAGE', champi: 'CHAMPI', olive: 'OLIVE' };
  // Robots-clients : couleur du corps, des oreilles, des yeux.
  const ROBOTS = [
    { name: 'Croquette', body: '#d9a66b', ear: '#b07a40', eye: '#ffd43b', ears: 'round' },
    { name: 'Glaçon', body: '#2b2b3a', ear: '#ffffff', eye: '#7ee8ff', ears: 'none' },
    { name: 'Hippolyte', body: '#8f7aa8', ear: '#6e5a88', eye: '#ffb347', ears: 'small' },
    { name: 'Grenouillette', body: '#5aa843', ear: '#3f7a2e', eye: '#ff6b6b', ears: 'eyes' },
  ];
  const SLOTS = 3, MAX_ANGRY = 3;

  let api = null, st = null, raf = 0, last = 0, layout = null;

  function reset() {
    st = {
      phase: 'ready', phaseT: 0,
      goal: 6 - api.assist,                  // 6 clients, puis 5, puis 4
      patienceMul: 1 + api.assist * 0.35,
      served: 0, angry: 0, score: 0,
      slots: Array(SLOTS).fill(null),
      pizza: [], sel: 0, spawnT: 1.5,
      floats: [],
    };
    spawn(); spawn();
    hud();
  }

  function hud() {
    api.setHud('SERVIS ' + st.served + '/' + st.goal + '<br>FÂCHÉS ' + st.angry + '/' + MAX_ANGRY);
  }

  function spawn() {
    const free = st.slots.map((c, i) => (c ? -1 : i)).filter((i) => i >= 0);
    if (!free.length) return;
    const i = free[Math.floor(Math.random() * free.length)];
    const size = Math.min(4, 1 + Math.floor(Math.random() * 2) + (st.served >= 3 ? 1 : 0));
    const order = INGREDIENTS.slice().sort(() => Math.random() - 0.5).slice(0, size);
    const patience = Math.max(11, 22 - st.served * 1.6) * st.patienceMul;
    st.slots[i] = { robot: ROBOTS[Math.floor(Math.random() * ROBOTS.length)], order, patience, max: patience, enter: 0, leave: 0, mood: null };
  }

  function float(text, color, x, y) { st.floats.push({ text, color, x, y, life: 1.2 }); }

  function toggle(ing) {
    const i = st.pizza.indexOf(ing);
    if (i >= 0) st.pizza.splice(i, 1); else st.pizza.push(ing);
    G.sfx('flip');
  }

  function serve() {
    if (!st.pizza.length) return;
    const same = (o) => o.length === st.pizza.length && o.every((x) => st.pizza.includes(x));
    let best = -1;
    st.slots.forEach((c, i) => {
      if (c && !c.mood && same(c.order) && (best < 0 || c.patience < st.slots[best].patience)) best = i;
    });
    const L = layout;
    if (best < 0) {
      G.sfx('deny');
      float('Personne n\'a commandé ça !', '#ff6b6b', L.w / 2, L.pizzaY - L.pizzaR - 10);
      st.slots.forEach((c) => { if (c && !c.mood) c.patience -= c.max * 0.1; });
    } else {
      const c = st.slots[best];
      c.mood = 'happy';
      st.served += 1;
      const bonus = Math.round(10 * (c.patience / c.max));
      st.score += 50 + bonus * 10;
      G.sfx('serve');
      float('+' + (50 + bonus * 10), '#39ff88', L.slotW * (best + 0.5), L.custY - 20);
      if (st.served >= st.goal) { st.phase = 'won'; st.phaseT = 0; }
    }
    st.pizza = [];
    hud();
  }

  function press(index) {
    if (index < INGREDIENTS.length) toggle(INGREDIENTS[index]);
    else serve();
  }

  function onPress(action) {
    if (!st || st.phase !== 'play') return;
    if (action === 'left') st.sel = (st.sel + 4) % 5;
    else if (action === 'right') st.sel = (st.sel + 1) % 5;
    else if (action === 'a') press(st.sel);
    else if (action === 'b') serve();
  }

  function onPointer(x, y) {
    if (!st || st.phase !== 'play' || !layout) return;
    layout.buttons.forEach((b, i) => {
      if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) { st.sel = i; press(i); }
    });
  }

  function update(dt) {
    st.spawnT -= dt;
    const delay = Math.max(2.8, 6 - st.served * 0.5);
    if (st.spawnT <= 0) { spawn(); st.spawnT = delay; }
    st.slots.forEach((c, i) => {
      if (!c) return;
      c.enter = Math.min(1, c.enter + dt * 3);
      if (c.mood) {
        c.leave += dt;
        if (c.leave > 0.9) st.slots[i] = null;
        return;
      }
      c.patience -= dt;
      if (c.patience <= 0) {
        c.mood = 'angry';
        st.angry += 1;
        G.sfx('angry');
        hud();
        if (st.angry >= MAX_ANGRY) { st.phase = 'dead'; st.phaseT = 0; }
      }
    });
    if (st.slots.every((c) => !c)) st.spawnT = Math.min(st.spawnT, 0.4);
  }

  function loop(now) {
    raf = requestAnimationFrame(loop);
    const dt = Math.min(0.05, (now - last) / 1000 || 0);
    last = now;
    st.phaseT += dt;
    if (st.phase === 'ready' && st.phaseT > 1.1) st.phase = 'play';
    if (st.phase === 'play') update(dt);
    st.floats.forEach((f) => { f.life -= dt; f.y -= 30 * dt; });
    st.floats = st.floats.filter((f) => f.life > 0);
    render(now);
    if ((st.phase === 'won' || st.phase === 'dead') && st.phaseT > 1.2) {
      api.end({ won: st.phase === 'won', score: st.score, served: st.served, angry: st.angry, goal: st.goal });
    }
  }

  // ---------- Dessin ----------
  function icon(ctx, ing, x, y, size) {
    const u = size / 8;
    const r = (c, a, b, w, h) => { ctx.fillStyle = c; ctx.fillRect(x + a * u, y + b * u, w * u, h * u); };
    if (ing === 'tomate') { r('#d63c3c', 1, 2, 6, 5); r('#ff6b6b', 2, 3, 2, 1); r('#3fa83a', 3, 1, 2, 1.5); }
    if (ing === 'fromage') { r('#ffd43b', 1, 2, 6, 5); r('#e0b020', 1, 6, 6, 1); r('#e0b020', 2, 3, 1, 1); r('#e0b020', 5, 4, 1.2, 1.2); }
    if (ing === 'champi') { r('#e8d8c0', 1, 1, 6, 3); r('#b89068', 1, 3, 6, 1); r('#efe6d2', 3, 4, 2, 3); }
    if (ing === 'olive') { r('#2a3a1a', 1.5, 1.5, 5, 5); r('#5a7a3a', 2.5, 2.5, 3, 3); r('#2a3a1a', 3.5, 3.5, 1, 1); }
  }

  function robot(ctx, c, cx, baseY, u, t) {
    const R = c.robot;
    const angry = c.mood === 'angry' || (!c.mood && c.patience / c.max < 0.3);
    const shake = angry && !c.mood ? Math.sin(t / 30) * u * 0.5 : 0;
    const drop = c.mood ? c.leave * u * 30 : (1 - c.enter) * u * 20;
    const x = cx - 8 * u + shake, y = baseY - 16 * u + drop;
    const r = (col, a, b, w, h) => { ctx.fillStyle = col; ctx.fillRect(x + a * u, y + b * u, w * u, h * u); };
    if (R.ears === 'round') { r(R.ear, 2, 0, 4, 4); r(R.ear, 10, 0, 4, 4); }
    if (R.ears === 'small') { r(R.ear, 3, 1, 2, 2); r(R.ear, 11, 1, 2, 2); }
    if (R.ears === 'eyes') { r(R.body, 2, 0, 5, 4); r(R.body, 9, 0, 5, 4); }
    r(R.body, 2, 2, 12, 10); r('rgba(0,0,0,.2)', 12, 2, 2, 10);
    if (R.name === 'Glaçon') r('#fff', 4, 5, 8, 7);
    const eye = angry ? '#ff3b3b' : R.eye;
    r('#111', 4, 4, 3, 3); r('#111', 9, 4, 3, 3); r(eye, 4.8, 4.8, 1.6, 1.6); r(eye, 9.8, 4.8, 1.6, 1.6);
    if (angry) { r('#111', 3.5, 3, 3.5, 0.8); r('#111', 9, 3, 3.5, 0.8); }
    if (c.mood === 'happy') r('#111', 6, 9, 4, 1); else if (angry) r('#111', 6, 10, 4, 0.8); else r('#111', 7, 9.5, 2, 1);
    if (R.name === 'Glaçon') r('#ff9a2a', 7, 7.5, 2, 1.2);
    r('#9aa0a8', 7.5, 12, 1, 2); r(R.body, 3, 13.5, 10, 3);
    return [x + 5.6 * u, y + 5.6 * u, eye];
  }

  function render(now) {
    const { ctx, w, h } = G.fitCanvas(api.canvas);
    const slotW = w / SLOTS, u = Math.min(slotW / 22, h / 60);
    const custY = h * 0.36, pizzaY = h * 0.56, pizzaR = Math.min(w * 0.2, h * 0.1);
    const bh = Math.min(64, h * 0.11), by = h - bh * 2 - 22;
    const bw = (w - 10 * 5) / 4;
    const buttons = INGREDIENTS.map((ing, i) => ({ x: 10 + i * (bw + 10), y: by, w: bw, h: bh }));
    buttons.push({ x: 10, y: by + bh + 10, w: w - 20, h: bh });
    layout = { w, h, slotW, custY, pizzaY, pizzaR, buttons };

    // Salle de la pizzeria
    ctx.fillStyle = '#1b1028'; ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < custY; y += 24) for (let x = 0; x < w; x += 24) {
      ctx.fillStyle = ((x + y) / 24) % 2 ? '#2a1a3d' : '#22142f'; ctx.fillRect(x, y, 24, 24);
    }
    ctx.fillStyle = '#ff3df2'; ctx.font = Math.floor(u * 3) + 'px "Press Start 2P", monospace'; ctx.textAlign = 'center';
    ctx.fillText('PIZZERIA', w / 2, u * 4);

    // Clients + bulles de commande + patience
    const eyes = [];
    st.slots.forEach((c, i) => {
      if (!c) return;
      const cx = slotW * (i + 0.5);
      eyes.push(robot(ctx, c, cx, custY, u, now));
      if (c.mood) return;
      const isz = Math.min(22, slotW / 4.6), bw2 = c.order.length * (isz + 4) + 8, bx = cx - bw2 / 2, bY = custY - 16 * u - isz - 18;
      ctx.fillStyle = '#fff'; ctx.fillRect(bx, bY, bw2, isz + 8);
      ctx.fillRect(cx - 3, bY + isz + 8, 6, 5);
      c.order.forEach((ing, k) => icon(ctx, ing, bx + 6 + k * (isz + 4), bY + 4, isz));
      const p = Math.max(0, c.patience / c.max);
      ctx.fillStyle = '#000'; ctx.fillRect(cx - slotW * 0.35, custY + 6, slotW * 0.7, 8);
      ctx.fillStyle = p > 0.5 ? '#39ff88' : p > 0.25 ? '#ffd43b' : '#ff4b4b';
      ctx.fillRect(cx - slotW * 0.35 + 1, custY + 7, (slotW * 0.7 - 2) * p, 6);
    });
    eyes.forEach(([x, y, col]) => { ctx.shadowColor = col; ctx.shadowBlur = 8; ctx.fillStyle = col; ctx.fillRect(x - 1, y - 1, 3, 3); });
    ctx.shadowBlur = 0;

    // Comptoir
    ctx.fillStyle = '#6b4a2b'; ctx.fillRect(0, custY + 18, w, 10);
    ctx.fillStyle = '#9a6d42'; ctx.fillRect(0, custY + 18, w, 3);

    // La pizza en préparation
    const disc = (r, col) => { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(w / 2, pizzaY, r, 0, Math.PI * 2); ctx.fill(); };
    disc(pizzaR, '#c88a3a'); disc(pizzaR * 0.86, '#e8b86a');
    if (st.pizza.includes('tomate')) disc(pizzaR * 0.78, '#d63c3c');
    const spots = [[-0.4, -0.3], [0.35, -0.4], [0.1, 0.1], [-0.3, 0.35], [0.45, 0.25], [-0.05, -0.55]];
    st.pizza.filter((x) => x !== 'tomate').forEach((ing, k) => {
      spots.forEach(([a, b], j) => {
        if ((j + k) % 2) return;
        const sz = pizzaR * 0.32;
        icon(ctx, ing, w / 2 + a * pizzaR - sz / 2 + k * 3, pizzaY + b * pizzaR - sz / 2, sz);
      });
    });

    // Boutons
    buttons.forEach((b, i) => {
      const sel = i === st.sel;
      ctx.fillStyle = i < 4 ? (st.pizza.includes(INGREDIENTS[i]) ? '#3d6b2e' : '#2a1a3d') : '#2f8f3f';
      ctx.fillRect(b.x, b.y, b.w, b.h);
      ctx.strokeStyle = sel ? '#ffd43b' : '#000'; ctx.lineWidth = sel ? 4 : 3;
      ctx.strokeRect(b.x + 1.5, b.y + 1.5, b.w - 3, b.h - 3);
      ctx.fillStyle = '#fff'; ctx.textAlign = 'center';
      if (i < 4) {
        const isz = Math.min(b.h * 0.55, b.w * 0.5);
        icon(ctx, INGREDIENTS[i], b.x + (b.w - isz) / 2, b.y + 4, isz);
        ctx.font = Math.max(7, Math.floor(b.w / 10)) + 'px "Press Start 2P", monospace';
        ctx.fillText(LABELS[INGREDIENTS[i]], b.x + b.w / 2, b.y + b.h - 6);
      } else {
        ctx.font = Math.floor(b.h * 0.3) + 'px "Press Start 2P", monospace';
        ctx.fillText('SERVIR ! (B)', b.x + b.w / 2, b.y + b.h * 0.62);
      }
    });

    st.floats.forEach((f) => {
      ctx.globalAlpha = Math.min(1, f.life * 2);
      ctx.fillStyle = f.color; ctx.font = '12px "Press Start 2P", monospace'; ctx.textAlign = 'center';
      ctx.fillText(f.text, f.x, f.y);
    });
    ctx.globalAlpha = 1;

    let banner = null, color = '#fff';
    if (st.phase === 'ready') { banner = 'OUVERTURE !'; color = '#ffd43b'; }
    if (st.phase === 'dead') { banner = 'TROP DE FÂCHÉS !'; color = '#ff4b4b'; }
    if (st.phase === 'won') { banner = 'SERVICE TERMINÉ !'; color = '#39ff88'; }
    if (banner) {
      ctx.font = Math.max(12, Math.floor(w / 22)) + 'px "Press Start 2P", monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(0,0,0,.75)'; ctx.fillRect(0, h / 2 - 28, w, 56);
      ctx.fillStyle = color; ctx.fillText(banner, w / 2, h / 2 + 8);
    }
  }

  G.minigames.pizzeria = {
    title: 'La Pizzeria en folie',
    item: 'pizza',
    goal: 'Les robots-clients commandent des pizzas : regarde leur bulle.\n\n'
      + 'Touche les <b style="color:#ffd43b">ingrédients</b> (une 2e fois pour les retirer), puis <b style="color:#39ff88">SERVIR</b>.\n'
      + 'La pizza va au client qui a commandé exactement ça.\n\n'
      + '<b style="color:#39ff88">6 clients servis = borne réparée !</b>\n'
      + '3 clients fâchés et c\'est perdu.\n\n'
      + 'Croix ◄ ► + A pour choisir, B pour servir.',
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
    xp: (r) => r.served * 15,
    summary: (r) => 'Clients servis : ' + r.served + ' / ' + r.goal + '\nClients fâchés : ' + r.angry + '\nScore : ' + r.score,
  };
})(window.Game);
