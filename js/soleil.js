/* Mini-jeu 5 : « 1, 2, 3... Soleil ! » — course contre Ingrid.
   On avance en maintenant A (ou le doigt sur l'écran) pendant que le robot-horloge compte.
   S'il se retourne et qu'on bouge encore : attrapé ! */
(function (G) {
  'use strict';

  const TRACK = 100;
  const rand = (a, b) => a + Math.random() * (b - a);

  let api = null, st = null, raf = 0, last = 0, pointerDown = false;

  function reset() {
    st = {
      phase: 'ready', phaseT: 0, elapsed: 0,
      me: 0, ing: 0, step: 0, stepT: 0,
      robot: 'count', rT: 0, rDur: 0,
      grace: 0.22 + api.assist * 0.2,
      ingSpeed: 9 - api.assist * 1.2,
      ingStops: true, freeze: 0, msg: null, msgT: 0, caught: 0,
    };
    startCount();
    hud();
  }

  function hud() {
    api.setHud('TOI ' + Math.floor(st.me) + '%<br>INGRID ' + Math.floor(st.ing) + '%');
  }
  function say(text) { st.msg = text; st.msgT = 1.6; }

  function startCount() {
    st.robot = 'count';
    st.rDur = rand(1.6, 3.2) + api.assist * 0.6;
    st.rT = 0;
    st.lastNum = 0;
  }

  const holding = () => pointerDown || G.input.isHeld('a') || G.input.isHeld('up');

  function update(dt) {
    st.elapsed += dt;
    st.rT += dt;
    // Le robot : il compte (dos tourné), prévient, puis regarde.
    if (st.robot === 'count') {
      const num = Math.min(3, 1 + Math.floor((st.rT / st.rDur) * 3));
      if (num !== st.lastNum) { st.lastNum = num; G.sfx('tick'); }
      if (st.rT >= st.rDur) {
        st.robot = 'warn'; st.rT = 0; st.rDur = 0.35 + api.assist * 0.25;
        st.ingStops = Math.random() < 0.85;
      }
    } else if (st.robot === 'warn') {
      if (st.rT >= st.rDur) { st.robot = 'watch'; st.rT = 0; st.rDur = rand(1.3, 2.3); G.sfx('alarm'); }
    } else if (st.robot === 'watch' && st.rT >= st.rDur) {
      startCount();
    }

    // Enzo
    if (st.freeze > 0) st.freeze -= dt;
    const moving = holding() && st.freeze <= 0;
    if (moving) {
      st.me = Math.min(TRACK, st.me + 11 * dt);
      st.stepT += dt;
      if (st.stepT > 0.15) { st.stepT = 0; st.step = st.step === 1 ? 2 : 1; }
      if (st.robot === 'watch' && st.rT > st.grace) {
        st.caught += 1;
        G.sfx('deny');
        if (api.assist === 0) { st.phase = 'dead'; st.phaseT = 0; say('ATTRAPÉ !'); return; }
        st.me = Math.max(0, st.me - 30);
        st.freeze = 1;
        say('Attrapé ! Retour en arrière !');
      }
    }

    // Ingrid : elle court pendant le compte, et s'arrête presque toujours à temps.
    const ingMoves = st.robot === 'count' || (st.robot !== 'count' && !st.ingStops);
    if (ingMoves) {
      st.ing = Math.min(TRACK, st.ing + st.ingSpeed * dt);
      if (st.robot === 'watch' && st.rT > 0.3) {
        st.ing = Math.max(0, st.ing - 35);
        st.ingStops = true;
        say('Ingrid s\'est fait attraper ! Hi hi !');
      }
    }

    if (st.me >= TRACK) { st.phase = 'won'; st.phaseT = 0; }
    else if (st.ing >= TRACK) { st.phase = 'dead'; st.phaseT = 0; say('Ingrid arrive la première !'); }
    hud();
  }

  function loop(now) {
    raf = requestAnimationFrame(loop);
    const dt = Math.min(0.05, (now - last) / 1000 || 0);
    last = now;
    st.phaseT += dt;
    if (st.msgT > 0) st.msgT -= dt;
    if (st.phase === 'ready' && st.phaseT > 1.5) st.phase = 'play';
    if (st.phase === 'play') update(dt);
    render(now);
    if ((st.phase === 'won' || st.phase === 'dead') && st.phaseT > 1.3) {
      api.end({
        won: st.phase === 'won',
        score: st.phase === 'won' ? Math.max(100, Math.round(1000 - st.elapsed * 15)) : Math.floor(st.me),
        me: Math.floor(st.me), ing: Math.floor(st.ing), time: Math.round(st.elapsed), caught: st.caught,
      });
    }
  }

  // ---------- Dessin ----------
  function robot(ctx, cx, cy, r, now) {
    const facing = st.robot === 'watch';
    const shake = st.robot === 'warn' ? Math.sin(now / 25) * 3 : 0;
    const swing = Math.sin(now / 250) * r * 0.5;
    ctx.fillStyle = '#6b4a2b'; ctx.fillRect(cx - 3, cy + r * 0.8, 6, r * 1.1);
    ctx.fillStyle = '#ffd43b'; ctx.fillRect(cx - 7 + swing, cy + r * 1.8, 14, 10);
    ctx.fillStyle = '#4a2d6b'; ctx.fillRect(cx - r + shake, cy - r, r * 2, r * 2);
    ctx.fillStyle = facing ? '#f2ead8' : '#2b1640';
    ctx.fillRect(cx - r * 0.8 + shake, cy - r * 0.8, r * 1.6, r * 1.6);
    if (facing) {
      ctx.fillStyle = '#ff3b3b';
      ctx.shadowColor = '#ff3b3b'; ctx.shadowBlur = 14;
      ctx.fillRect(cx - r * 0.5, cy - r * 0.35, r * 0.3, r * 0.3);
      ctx.fillRect(cx + r * 0.2, cy - r * 0.35, r * 0.3, r * 0.3);
      ctx.shadowBlur = 0;
      ctx.fillStyle = '#111'; ctx.fillRect(cx - r * 0.3, cy + r * 0.3, r * 0.6, r * 0.12);
    } else {
      ctx.fillStyle = '#9aa0a8';
      for (let i = 0; i < 4; i++) {
        const a = now / 400 + i * Math.PI / 2;
        ctx.fillRect(cx + Math.cos(a) * r * 0.4 - 3 + shake, cy + Math.sin(a) * r * 0.4 - 3, 6, 6);
      }
      ctx.fillRect(cx - 4 + shake, cy - 4, 8, 8);
    }
  }

  function render(now) {
    const { ctx, w, h } = G.fitCanvas(api.canvas);
    const endY = h * 0.3, startY = h * 0.88;
    const yOf = (p) => startY - (startY - endY) * (p / TRACK);
    const laneW = Math.min(w * 0.3, 140), meX = w / 2 - laneW * 0.65, ingX = w / 2 + laneW * 0.65;

    ctx.fillStyle = '#1b1028'; ctx.fillRect(0, 0, w, h);
    const tile = G.sprites.tiles.planks;
    for (let y = endY - 10; y < h; y += 32) for (let x = w / 2 - laneW * 1.3; x < w / 2 + laneW * 1.3; x += 32) ctx.drawImage(tile, x, y, 32, 32);
    ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(w / 2 - 2, endY, 4, startY - endY + 30);
    for (let x = w / 2 - laneW * 1.3, i = 0; x < w / 2 + laneW * 1.3; x += 12, i++) {
      ctx.fillStyle = i % 2 ? '#fff' : '#111'; ctx.fillRect(x, endY - 6, 12, 6);
      ctx.fillStyle = i % 2 ? '#111' : '#fff'; ctx.fillRect(x, endY, 12, 6);
    }

    robot(ctx, w / 2, h * 0.12, Math.min(w, h) * 0.1, now);

    const s = Math.min(3.2, laneW / 30);
    G.sprites.korrigan(ctx, ingX - 8 * s, yOf(st.ing) - 14 * s, s, st.robot === 'count' ? now : 0, 'ingrid');
    const moving = st.phase === 'play' && holding() && st.freeze <= 0;
    G.sprites.player(ctx, meX - 8 * s, yOf(st.me) - 15 * s, s, 'up', moving ? st.step : 0);

    // Le compte du robot
    let text = '', color = '#fff';
    if (st.phase === 'play' || st.phase === 'dead') {
      if (st.robot === 'count') { text = st.lastNum + '...'; color = '#ffd43b'; }
      if (st.robot === 'warn') { text = 'SO-'; color = '#ffb347'; }
      if (st.robot === 'watch') { text = 'LEIL !'; color = '#ff3b3b'; }
    }
    ctx.textAlign = 'center';
    if (text) {
      ctx.font = Math.floor(w / 12) + 'px "Press Start 2P", monospace';
      ctx.fillStyle = '#000'; ctx.fillText(text, w / 2 + 3, h * 0.46 + 3);
      ctx.fillStyle = color; ctx.fillText(text, w / 2, h * 0.46);
    }
    if (st.msgT > 0 && st.msg) {
      ctx.font = '11px "Press Start 2P", monospace';
      ctx.fillStyle = 'rgba(0,0,0,.7)'; ctx.fillRect(0, h * 0.6 - 20, w, 30);
      ctx.fillStyle = '#fff'; ctx.fillText(st.msg, w / 2, h * 0.6, w - 10);
    }
    ctx.font = '9px "Press Start 2P", monospace'; ctx.fillStyle = '#a99bc0';
    ctx.fillText('MAINTIENS A OU TON DOIGT POUR AVANCER', w / 2, h - 10, w - 10);

    let banner = null;
    if (st.phase === 'ready') { banner = 'PRÊTS ?'; color = '#ffd43b'; }
    if (st.phase === 'won') { banner = 'TU AS GAGNÉ !'; color = '#39ff88'; }
    if (banner) {
      ctx.font = Math.max(12, Math.floor(w / 22)) + 'px "Press Start 2P", monospace';
      ctx.fillStyle = 'rgba(0,0,0,.75)'; ctx.fillRect(0, h / 2 - 28, w, 56);
      ctx.fillStyle = color; ctx.fillText(banner, w / 2, h / 2 + 8);
    }
  }

  G.minigames.soleil = {
    title: '1, 2, 3... Soleil !',
    item: 'lunettes',
    goal: 'Course contre <b style="color:#7dff6b">Ingrid</b> !\n\n'
      + '<b style="color:#ffd43b">Maintiens A</b> (ou ton doigt sur l\'écran) pour avancer pendant que le robot compte « 1, 2, 3... ».\n\n'
      + 'Quand il crie <b style="color:#ff3b3b">« SOLEIL ! »</b> et se retourne : <b>lâche tout et ne bouge plus !</b>\n\n'
      + 'Arrive en haut avant Ingrid pour gagner.',
    start(a) {
      api = a;
      pointerDown = false;
      reset();
      G.handler = () => {};
      api.on('pointerdown', () => { pointerDown = true; });
      api.on('pointerup', () => { pointerDown = false; });
      api.on('pointercancel', () => { pointerDown = false; });
      api.on('pointerleave', () => { pointerDown = false; });
      last = performance.now();
      raf = requestAnimationFrame(loop);
    },
    stop() { cancelAnimationFrame(raf); pointerDown = false; },
    debug: () => st,
    xp: (r) => (r.won ? 60 : Math.floor(r.me / 2)),
    summary: (r) => 'Toi : ' + r.me + ' % · Ingrid : ' + r.ing + ' %\nAttrapé : ' + r.caught + ' fois\nTemps : ' + r.time + ' s',
  };
})(window.Game);
