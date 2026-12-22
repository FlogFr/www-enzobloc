/* Boss final : « Tape-Glitch ».
   Des Glitchons sortent de 9 trous : on les tape pour vider la barre de vie du Glitch avant
   la fin du temps. Ne pas taper Elisa ni Ingrid ! Les 6 objets donnent des super-pouvoirs. */
(function (G) {
  'use strict';

  let api = null, st = null, raf = 0, last = 0, layout = null;

  function reset() {
    const maxHp = 40 - api.assist * 7;
    st = {
      phase: 'ready', phaseT: 0,
      hp: maxHp, maxHp, time: 60 + api.assist * 20, timeMax: 60 + api.assist * 20,
      holes: Array.from({ length: 9 }, () => ({ kind: null, t: 0, dur: 0, bonk: 0 })),
      spawnT: 0.6, slowT: 0, freezeT: 0, hitT: 0, flash: null, flashT: 0,
      msg: null, msgT: 0, sel: 4, used: [], stars: [], angry: false,
    };
    hud();
  }

  const items = () => G.state.items;

  function hud() {
    api.setHud('PV ' + Math.max(0, st.hp) + '/' + st.maxHp + '<br>TEMPS ' + Math.ceil(st.time) + ' s');
  }
  function say(text, t) { st.msg = text; st.msgT = t || 1.8; }

  function pop(i, kind, dur) {
    const h = st.holes[i];
    h.kind = kind; h.t = 0; h.dur = dur; h.bonk = 0;
  }
  function popDur() { return (st.angry ? 0.8 : 1.1) * (1 + api.assist * 0.4); }
  function randomPop() {
    const free = st.holes.map((h, i) => (h.kind ? -1 : i)).filter((i) => i >= 0);
    if (!free.length) return;
    const r = Math.random();
    const kind = r < 0.12 ? 'gold' : r < 0.2 ? 'elisa' : r < 0.28 ? 'ingrid' : 'bug';
    pop(free[Math.floor(Math.random() * free.length)], kind, popDur());
  }

  function damage(n) {
    st.hp -= n;
    st.hitT = 0.25;
    if (!st.angry && st.hp <= st.maxHp / 2) { st.angry = true; say('LE GLITCH : GRRR ! Tu vas voir !'); G.sfx('glitch'); }
    if (st.hp <= 0) { st.hp = 0; st.phase = 'won'; st.phaseT = 0; }
    hud();
  }

  function hit(i) {
    if (st.phase !== 'play') return;
    const h = st.holes[i];
    if (!h.kind || h.bonk) return;
    const L = layout && layout.cells[i];
    if (L) for (let k = 0; k < 6; k++) st.stars.push({ x: L.x + L.w / 2, y: L.y + L.h * 0.45, vx: (Math.random() - 0.5) * 220, vy: -Math.random() * 200, life: 0.5 });
    if (h.kind === 'elisa' || h.kind === 'ingrid') {
      st.time = Math.max(0, st.time - 3);
      G.sfx('deny');
      say(h.kind === 'elisa' ? 'Elisa : Aïe ! Pas moi ! (−3 s)' : 'Ingrid : HÉ ! Je suis dans ton équipe ! (−3 s)');
    } else {
      G.sfx('hit');
      damage(h.kind === 'gold' ? 3 : 1);
    }
    h.bonk = 0.25;
  }

  function useItem(index) {
    if (st.phase !== 'play') return;
    const id = items()[index];
    if (!id || st.used.includes(index)) return;
    st.used.push(index);
    G.sfx('power');
    say(G.ITEMS[id].boss, 2.2);
    st.flash = { rallonge: '#ffd43b', pizza: '#ff6b3d', brique: '#c8553d', sablier: '#bfe9ff', lunettes: '#fff', lanterne: '#ffd43b' }[id];
    st.flashT = 0.4;
    if (id === 'rallonge') damage(6);
    if (id === 'pizza') damage(7);
    if (id === 'brique') damage(5);
    if (id === 'sablier') st.slowT = 5;
    if (id === 'lunettes') { st.freezeT = 4; st.holes.forEach((h, i) => { if (!h.kind) pop(i, 'bug', 4); }); }
    if (id === 'lanterne') st.holes.forEach((h, i) => pop(i, Math.random() < 0.3 ? 'gold' : 'bug', 2.5));
  }
  function nextItem() {
    const i = items().findIndex((_, k) => !st.used.includes(k));
    if (i >= 0) useItem(i);
  }

  function onPress(action) {
    if (!st || st.phase !== 'play') return;
    const x = st.sel % 3, y = Math.floor(st.sel / 3);
    if (action === 'left') st.sel = y * 3 + (x + 2) % 3;
    else if (action === 'right') st.sel = y * 3 + (x + 1) % 3;
    else if (action === 'up') st.sel = ((y + 2) % 3) * 3 + x;
    else if (action === 'down') st.sel = ((y + 1) % 3) * 3 + x;
    else if (action === 'a') hit(st.sel);
    else if (action === 'b') nextItem();
  }

  function onPointer(x, y) {
    if (!layout || !st || st.phase !== 'play') return;
    layout.cells.forEach((c, i) => { if (x >= c.x && x <= c.x + c.w && y >= c.y && y <= c.y + c.h) { st.sel = i; hit(i); } });
    layout.slots.forEach((c, i) => { if (x >= c.x && x <= c.x + c.w && y >= c.y && y <= c.y + c.h) useItem(i); });
  }

  function update(dt) {
    const k = st.slowT > 0 ? 0.45 : 1;          // le sablier ralentit tout
    if (st.slowT > 0) st.slowT -= dt; else st.time -= dt;
    if (st.freezeT > 0) st.freezeT -= dt;
    if (st.hitT > 0) st.hitT -= dt;
    if (st.flashT > 0) st.flashT -= dt;
    st.spawnT -= dt * k;
    if (st.spawnT <= 0) { randomPop(); if (st.angry && Math.random() < 0.4) randomPop(); st.spawnT = (st.angry ? 0.42 : 0.58) * (1 + api.assist * 0.25); }
    st.holes.forEach((h) => {
      if (!h.kind) return;
      if (h.bonk) { h.bonk -= dt; if (h.bonk <= 0) h.kind = null; return; }
      if (st.freezeT <= 0) h.t += dt * k;
      if (h.t >= h.dur) h.kind = null;
    });
    if (Math.ceil(st.time) !== Math.ceil(st.time + dt)) hud();
    if (st.time <= 0) { st.time = 0; st.phase = 'dead'; st.phaseT = 0; }
  }

  function loop(now) {
    raf = requestAnimationFrame(loop);
    const dt = Math.min(0.05, (now - last) / 1000 || 0);
    last = now;
    st.phaseT += dt;
    if (st.msgT > 0) st.msgT -= dt;
    if (st.phase === 'ready' && st.phaseT > 1.5) st.phase = 'play';
    if (st.phase === 'play') update(dt);
    st.stars.forEach((p) => { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 500 * dt; p.life -= dt; });
    st.stars = st.stars.filter((p) => p.life > 0);
    render(now);
    if ((st.phase === 'won' || st.phase === 'dead') && st.phaseT > (st.phase === 'won' ? 2 : 1.3)) {
      api.end({ won: st.phase === 'won', score: (st.maxHp - st.hp) * 10 + Math.floor(st.time) * 5, hp: st.hp, maxHp: st.maxHp, timeLeft: Math.floor(st.time), used: st.used.length });
    }
  }

  // ---------- Dessin ----------
  function render(now) {
    const { ctx, w, h } = G.fitCanvas(api.canvas);
    ctx.fillStyle = '#0b0614'; ctx.fillRect(0, 0, w, h);

    // Le Glitch sur son écran géant
    const fs = Math.min(w / 48, h * 0.2 / 14);
    const fx = (w - 48 * fs) / 2 + (st.hitT > 0 ? (Math.random() - 0.5) * 10 : 0);
    const won = st.phase === 'won';
    if (!won || Math.floor(now / 90) % 2) G.sprites.glitchFace(ctx, fx, 6, fs, now, true);
    if (st.hitT > 0 || st.angry) { ctx.fillStyle = st.hitT > 0 ? 'rgba(255,255,255,.35)' : 'rgba(255,40,80,.12)'; ctx.fillRect(fx, 6, 48 * fs, 14 * fs); }
    const hpY = 14 * fs + 14;
    ctx.fillStyle = '#000'; ctx.fillRect(16, hpY, w - 32, 14);
    ctx.fillStyle = st.angry ? '#ff3b6b' : '#a64dff';
    ctx.fillRect(18, hpY + 2, (w - 36) * Math.max(0, st.hp / st.maxHp), 10);
    ctx.fillStyle = '#fff'; ctx.font = '8px "Press Start 2P", monospace'; ctx.textAlign = 'center';
    ctx.fillText('LE GLITCH', w / 2, hpY + 11);

    // Les objets
    const n = 6, sz = Math.min((w - 20) / n - 6, 54), sy = h - sz - 12;
    const slots = [];
    for (let i = 0; i < n; i++) {
      const x = (w - (sz + 6) * n + 6) / 2 + i * (sz + 6);
      slots.push({ x, y: sy, w: sz, h: sz });
      const id = items()[i];
      ctx.fillStyle = '#1b1028'; ctx.fillRect(x, sy, sz, sz);
      const next = id && !st.used.includes(i) && items().findIndex((_, k) => !st.used.includes(k)) === i;
      ctx.strokeStyle = next ? '#ffd43b' : '#000'; ctx.lineWidth = next ? 3 : 2; ctx.strokeRect(x + 1, sy + 1, sz - 2, sz - 2);
      if (!id) continue;
      G.sprites.itemIcon(ctx, id, x + sz * 0.1, sy + sz * 0.1, sz * 0.8 / 16);
      if (st.used.includes(i)) { ctx.fillStyle = 'rgba(0,0,0,.65)'; ctx.fillRect(x, sy, sz, sz); }
    }
    ctx.fillStyle = '#a99bc0'; ctx.font = '8px "Press Start 2P", monospace';
    ctx.fillText('OBJETS : TOUCHE-LES OU B', w / 2, sy - 6);

    // Les 9 trous
    const top = hpY + 26, bottom = sy - 18;
    const c = Math.min((w - 20) / 3, (bottom - top) / 3);
    const gx = (w - c * 3) / 2;
    const cells = [];
    for (let i = 0; i < 9; i++) {
      const x = gx + (i % 3) * c, y = top + Math.floor(i / 3) * c;
      cells.push({ x, y, w: c, h: c });
      const hy = y + c * 0.72;
      ctx.fillStyle = '#2a1a3d'; ctx.fillRect(x + c * 0.08, hy - c * 0.06, c * 0.84, c * 0.24);
      ctx.fillStyle = '#05020a'; ctx.fillRect(x + c * 0.14, hy, c * 0.72, c * 0.14);
      const hole = st.holes[i];
      if (hole.kind) {
        const rise = Math.min(1, hole.t / 0.12, (hole.dur - hole.t) / 0.12 + (st.freezeT > 0 ? 1 : 0));
        const s = (c * 0.6) / 16;
        const cx = x + c / 2 - 8 * s, cy = hy - 14 * s + (1 - Math.max(0, rise)) * 14 * s + (hole.bonk ? 4 : 0);
        ctx.save();
        ctx.beginPath(); ctx.rect(x, y, c, hy - y + 2); ctx.clip();
        if (hole.kind === 'bug' || hole.kind === 'gold') G.sprites.glitchon(ctx, cx, cy, s, now, hole.kind === 'gold');
        else G.sprites.korrigan(ctx, cx, cy - 2 * s, s, now, hole.kind);
        ctx.restore();
        if (hole.bonk) { ctx.fillStyle = '#fff'; ctx.font = '10px "Press Start 2P", monospace'; ctx.fillText('BONK!', x + c / 2, y + c * 0.25); }
      }
      if (i === st.sel && st.phase === 'play') { ctx.strokeStyle = '#ffd43b'; ctx.lineWidth = 3; ctx.strokeRect(x + 3, y + 3, c - 6, c - 6); }
    }
    layout = { cells, slots };

    st.stars.forEach((p) => { ctx.fillStyle = '#ffd43b'; ctx.fillRect(p.x - 3, p.y - 3, 6, 6); });
    if (st.flashT > 0 && st.flash) { ctx.globalAlpha = st.flashT; ctx.fillStyle = st.flash; ctx.fillRect(0, 0, w, h); ctx.globalAlpha = 1; }
    if (st.slowT > 0) { ctx.fillStyle = 'rgba(190,233,255,.12)'; ctx.fillRect(0, 0, w, h); }

    if (st.msgT > 0 && st.msg) {
      ctx.font = '10px "Press Start 2P", monospace';
      ctx.fillStyle = 'rgba(0,0,0,.8)'; ctx.fillRect(0, top + c * 1.5 - 22, w, 32);
      ctx.fillStyle = '#fff'; ctx.fillText(st.msg, w / 2, top + c * 1.5, w - 10);
    }
    let banner = null, color = '#fff';
    if (st.phase === 'ready') { banner = 'TAPE-GLITCH !'; color = '#c48bff'; }
    if (st.phase === 'dead') { banner = 'TEMPS ÉCOULÉ !'; color = '#ff4b4b'; }
    if (won) { banner = 'LE GLITCH EST BATTU !'; color = '#39ff88'; }
    if (banner) {
      ctx.font = Math.max(11, Math.floor(w / 24)) + 'px "Press Start 2P", monospace';
      ctx.fillStyle = 'rgba(0,0,0,.75)'; ctx.fillRect(0, h / 2 - 28, w, 56);
      ctx.fillStyle = color; ctx.fillText(banner, w / 2, h / 2 + 8);
    }
  }

  G.minigames.boss = {
    title: 'Tape-Glitch',
    once: true,
    goal: 'Le combat final !\n\n'
      + '<b style="color:#c48bff">Tape les Glitchons</b> qui sortent des trous (les dorés font très mal au Glitch).\n'
      + '<b style="color:#ff6b6b">Ne tape pas Elisa ni Ingrid</b> : ça te fait perdre du temps !\n\n'
      + 'Tes <b style="color:#ffd43b">6 objets</b> sont en bas : touche-les (ou B) pour un super-pouvoir.\n\n'
      + 'Vide la barre du Glitch avant la fin du temps !',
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
    xp: (r) => 100 + r.timeLeft * 2,
    summary: (r) => 'Vie du Glitch : ' + r.hp + ' / ' + r.maxHp + '\nTemps restant : ' + r.timeLeft + ' s\nObjets utilisés : ' + r.used + ' / 6',
  };
})(window.Game);
