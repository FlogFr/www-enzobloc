/* Le monde : carte en tuiles, déplacement case par case, lumière par tuile façon blocs,
   lampe torche, bornes, personnages, portes à niveau et déclencheurs d'histoire. */
(function (G) {
  'use strict';

  const SP = G.sprites;
  const S = G.STORY;

  // # mur   . planches   , damier   g herbe   f fleurs   p chemin   t arbre
  // D porte niv.2 (snack)   E porte niv.4 (atelier)   F porte scellée (chapitre 2)
  const MAP_SRC = [
    '################################',
    '#########..............#########',
    '#########..............#.......#',
    '#########..............#.......#',
    '#########..............F.......#',
    '#########..............#.......#',
    '#########..............#.......#',
    '#########..............#########',
    '###################E############',
    '#.......#,,,,,,,,,,,,,,#########',
    '#.......#,,,,,,,,,,,,,,#.......#',
    '#.......#,,,,,,,,,,,,,,#.......#',
    '#.......#,,,,,,,,,,,,,,#.......#',
    '#.......D,,,,,,,,,,,,,,,.......#',
    '#.......#,,,,,,,,,,,,,,#.......#',
    '#.......#,,,,,,,,,,,,,,#.......#',
    '#.......#,,,,,,,,,,,,,,#.......#',
    '#.......#,,,,,,,,,,,,,,#########',
    '#.......#,,,,,,,,,,,,,,#########',
    '####.##########,,###############',
    '#.......#tgggggppgggggggggggggtt',
    '#.......#ggtgggppggggggtgggggggt',
    '#.......#ggggggppgggfggggggggggt',
    '#.......#gfggggppggggggggggtgggt',
    '#.......#ggggggppggggggggggggggt',
    '#.......#gggtggppggggggggggggfgt',
    '#.......#ggggggppgggggggtggggggt',
    '#########ggfgggppggggggggggggggt',
    'tttttttttggggggppggggggggggtgggt',
    'tttttttttggtgggppggggggggggggggt',
    'tttttttttggggggppggggggfgggggggt',
    'tttttttttttttttttttttttttttttttt',
  ];
  const W = MAP_SRC[0].length, H = MAP_SRC.length;
  const START = { x: 15, y: 29 };
  const DOOR_LEVEL = { D: 2, E: 4, F: 6 };
  const SOLID = new Set(['#', 'o', 't', 'T', 'C', 'K', 'W', 'A', 'M']);
  const WALLISH = new Set(['#', 'o', 'M', 'D', 'E', 'F']);

  let map = [];
  function buildMap() {
    map = MAP_SRC.map((r) => r.padEnd(W, '#').slice(0, W).split(''));
    const put = (ch, list) => list.forEach(([x, y]) => { map[y][x] = ch; });
    put('S', [[13, 9], [14, 9], [15, 9], [16, 9], [17, 9], [13, 10], [14, 10], [15, 10], [16, 10], [17, 10]]);
    put('T', [[2, 12], [5, 12], [2, 15], [5, 15]]);
    put('A', [[21, 10], [21, 11], [9, 17], [10, 17]]);
    put('K', [[27, 10], [28, 10]]);
    put('C', [[1, 20], [2, 20], [1, 21], [6, 20], [7, 20], [7, 21], [1, 26], [2, 26], [6, 26], [7, 26], [7, 25]]);
    put('W', [[10, 4], [10, 5], [21, 3], [21, 4]]);
    put('M', [[14, 1], [15, 1], [16, 1]]);
    put('o', [[11, 0], [20, 0], [5, 8], [27, 9], [26, 1]]);
  }

  const ENTITIES = [
    { id: 'owl', type: 'owl', x: 15, y: 9, solid: true, label: 'Parler' },
    { id: 'dog', type: 'dog', x: 2, y: 13, solid: true, label: 'Parler' },
    { id: 'snake', type: 'machine', game: 'snake', x: 11, y: 11, solid: true, label: 'Jouer' },
    { id: 'tetris', type: 'machine', game: 'tetris', x: 4, y: 26, solid: true, label: 'Jouer' },
    { id: 'locked', type: 'machine', game: null, x: 27, y: 3, solid: true, label: 'Regarder' },
    { id: 'screen', type: 'screen', x: 14, y: 1, w: 3, label: 'Regarder' },
    { id: 'sign1', type: 'sign', x: 13, y: 21, solid: true, text: 'entrance', label: 'Lire' },
    { id: 'sign2', type: 'sign', x: 26, y: 27, solid: true, text: 'forest', label: 'Lire' },
    { id: 'poster', type: 'poster', x: 12, y: 8, text: 'poster', label: 'Lire' },
    { id: 'planning', type: 'poster', x: 25, y: 9, text: 'planning', label: 'Lire' },
    { id: 'c1', type: 'cassette', n: 1, x: 29, y: 15, label: 'Écouter' },
    { id: 'c2', type: 'cassette', n: 2, x: 28, y: 22, label: 'Écouter' },
    { id: 'c3', type: 'cassette', n: 3, x: 6, y: 17, label: 'Écouter' },
    { id: 'c4', type: 'cassette', n: 4, x: 6, y: 23, label: 'Écouter' },
    { id: 'c5', type: 'cassette', n: 5, x: 20, y: 6, label: 'Écouter' },
    { id: 'old1', type: 'info', text: 'oldMachine', x: 21, y: 10, label: 'Regarder' },
    { id: 'old2', type: 'info', text: 'oldMachine', x: 9, y: 17, label: 'Regarder' },
  ];

  // ---------- État local ----------
  const player = { x: START.x, y: START.y, rx: START.x, ry: START.y, dir: 'up', moving: false, fx: 0, fy: 0, t: 0, step: 0 };
  const DELTA = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
  const STEP_TIME = 0.16;
  let busy = false, screenOn = false, eyes = null, dirty = false;
  let canvas, lastT = 0, cam = { x: 0, y: 0 };

  // ---------- Carte ----------
  const inside = (x, y) => x >= 0 && y >= 0 && x < W && y < H;
  const doorOpen = (ch) => (ch === 'D' && G.flag('doorD')) || (ch === 'E' && G.flag('doorE'));
  const isDoor = (ch) => ch === 'D' || ch === 'E' || ch === 'F';
  const cassetteTaken = (e) => G.state.cassettes.includes(e.n);
  function entityAt(x, y) {
    return ENTITIES.find((e) => y === e.y && x >= e.x && x < e.x + (e.w || 1) && !(e.type === 'cassette' && cassetteTaken(e)));
  }
  function walkable(x, y) {
    if (!inside(x, y)) return false;
    const ch = map[y][x];
    if (SOLID.has(ch)) return false;
    if (isDoor(ch) && !doorOpen(ch)) return false;
    const e = entityAt(x, y);
    return !(e && e.solid);
  }

  function zoneAt(x, y) {
    if (y >= 19 && x >= 9) return 'out';
    if (y >= 27) return 'out';
    if (x <= 8 && y >= 8) return 'snack';
    if (y <= 7) return x >= 23 ? 'future' : 'atelier';
    if (x >= 23 && y <= 17) return 'bureau';
    return 'hall';
  }
  function ambient(zone) {
    switch (zone) {
      case 'out': return 0.5;
      case 'hall': return G.flag('snakeWin') ? 0.92 : 0.06;
      case 'snack': return G.flag('tetrisWin') ? 0.92 : 0.06;
      case 'atelier': return G.flag('finale') ? 0.85 : 0.08;
      case 'bureau': return 0.1;
      default: return 0.03;
    }
  }
  function lightSources() {
    const list = [{ x: 27.5, y: 10.5, r: 3, i: 0.5 }];
    ENTITIES.forEach((e) => {
      if (e.type === 'machine') {
        const fixed = e.game && G.state.wins[e.game];
        list.push({ x: e.x + 0.5, y: e.y + 0.3, r: fixed ? 3.5 : 1.6, i: fixed ? 0.8 : 0.35 });
      } else if (e.type === 'cassette' && !cassetteTaken(e)) list.push({ x: e.x + 0.5, y: e.y + 0.5, r: 1.6, i: 0.4 });
    });
    return list;
  }
  function lightAt(x, y, sources) {
    let L = ambient(zoneAt(x, y));
    const cx = x + 0.5, cy = y + 0.5;
    const px = player.rx + 0.5, py = player.ry + 0.5;
    const dx = cx - px, dy = cy - py, d = Math.hypot(dx, dy);
    L = Math.max(L, 0.95 * (1 - d / 3.3));
    const [fx, fy] = DELTA[player.dir];
    const along = dx * fx + dy * fy, lateral = Math.abs(dx * fy - dy * fx);
    if (along > 0 && along < 7.5 && lateral < 0.6 + along * 0.38) L = Math.max(L, 0.85 * (1 - along / 7.8));
    for (const s of sources) {
      const ds = Math.hypot(cx - s.x, cy - s.y);
      if (ds < s.r) L = Math.max(L, s.i * (1 - ds / s.r));
    }
    return Math.min(1, L);
  }

  // ---------- Dessin ----------
  function tileImage(x, y) {
    const ch = map[y][x];
    const t = SP.tiles;
    switch (ch) {
      case 'g': return t.grass;
      case 'f': return t.flower;
      case 'p': return t.path;
      case 't': return t.tree;
      case '.': return t.planks;
      case ',': return t.checker;
      case 'S': return t.stage;
      case 'T': return t.table;
      case 'C': return t.crate;
      case 'K': return t.desk;
      case 'W': return t.bench;
      case 'A': return t.oldMachine;
      default: {
        const below = y + 1 < H ? map[y + 1][x] : '#';
        if (WALLISH.has(below)) return t.wallTop;
        return ch === 'o' ? t.ore : t.wallFront;
      }
    }
  }

  function drawDoor(ctx, sx, sy, s, ch, glows) {
    ctx.drawImage(ch === 'F' ? SP.tiles.planks : SP.tiles.checker, sx, sy, 16 * s, 16 * s);
    const b = SP.blocks(ctx, sx, sy, s);
    if (doorOpen(ch)) { b('#3a3a44', 0, 0, 2, 16); b('#3a3a44', 14, 0, 2, 16); return; }
    const ok = ch !== 'F' && G.level() >= DOOR_LEVEL[ch];
    const light = ch === 'F' ? '#a64dff' : ok ? '#39ff88' : '#ff4b4b';
    b('#4a4a54', 0, 0, 16, 16); b('#6e6e7a', 1, 1, 14, 14); b('#55555f', 7.5, 1, 1, 14);
    [[2, 2], [13, 2], [2, 13], [13, 13]].forEach(([x, y]) => b('#9aa0a8', x, y));
    b('#222', 5.5, 3.5, 5, 4); b(light, 6, 4, 4, 3);
    if (ch === 'F') for (let i = 0; i < 6; i++) b('#a64dff', (i * 37 + Math.floor(performance.now() / 200)) % 14 + 1, (i * 53) % 14 + 1);
    ctx.fillStyle = '#fff';
    ctx.font = Math.round(4 * s) + 'px "Press Start 2P", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('N' + DOOR_LEVEL[ch], sx + 8 * s, sy + 13 * s);
    glows.push([sx + 8 * s, sy + 5.5 * s, light, 1.2]);
  }

  function drawEntity(ctx, e, sx, sy, s, t, glows) {
    let g = [];
    switch (e.type) {
      case 'owl': g = SP.owl(ctx, sx, sy, s, t); break;
      case 'dog': g = SP.dog(ctx, sx, sy, s, t, !G.flag('metDog')); break;
      case 'machine': g = SP.machine(ctx, sx, sy, s, t, e.game || 'locked', !!(e.game && G.state.wins[e.game]), e.x * 31 + e.y); break;
      case 'cassette': if (!cassetteTaken(e)) g = SP.cassette(ctx, sx, sy, s, t); break;
      case 'sign': SP.sign(ctx, sx, sy, s); break;
      case 'poster': g = SP.poster(ctx, sx, sy, s, t); break;
      case 'screen': g = SP.glitchFace(ctx, sx, sy - 5 * s, s, t, screenOn || (G.flag('finale') && (t % 5000) < 900)); break;
      default: break;
    }
    if (g) glows.push(...g);
  }

  function drawGlows(ctx, glows, s) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const [x, y, color, size] of glows) {
      const r = (size || 0.7) * 3 * s;
      const grad = ctx.createRadialGradient(x, y, 0, x, y, r);
      grad.addColorStop(0, color);
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.globalAlpha = 0.55;
      ctx.fillStyle = grad;
      ctx.fillRect(x - r, y - r, r * 2, r * 2);
      ctx.globalAlpha = 1;
      ctx.fillStyle = color;
      ctx.fillRect(x - s * 0.6, y - s * 0.6, s * 1.2, s * 1.2);
    }
    ctx.restore();
  }

  function render(t) {
    const { ctx, w, h } = G.fitCanvas(canvas);
    const ts = Math.max(30, Math.min(64, Math.floor(Math.min(w, h * 1.1) / 8.5)));
    const s = ts / 16;
    const vw = w / ts, vh = h / ts;
    const clampCam = (c, view, size) => (view >= size ? size / 2 : Math.max(view / 2, Math.min(size - view / 2, c)));
    cam.x = clampCam(player.rx + 0.5, vw, W);
    cam.y = clampCam(player.ry + 0.5, vh, H);
    const ox = w / 2 - cam.x * ts, oy = h / 2 - cam.y * ts;
    const x0 = Math.max(0, Math.floor(cam.x - vw / 2) - 1), x1 = Math.min(W - 1, Math.ceil(cam.x + vw / 2) + 1);
    const y0 = Math.max(0, Math.floor(cam.y - vh / 2) - 1), y1 = Math.min(H - 1, Math.ceil(cam.y + vh / 2) + 2);
    const glows = [];

    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, w, h);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const sx = Math.round(ox + x * ts), sy = Math.round(oy + y * ts);
        const ch = map[y][x];
        if (isDoor(ch)) drawDoor(ctx, sx, sy, s, ch, glows);
        else ctx.drawImage(tileImage(x, y), sx, sy, ts + 1, ts + 1);
      }
    }

    // Personnages et objets, triés de haut en bas (vue de 3/4).
    const drawList = ENTITIES.filter((e) => e.x + (e.w || 1) >= x0 && e.x <= x1 && e.y >= y0 && e.y <= y1)
      .map((e) => ({ y: e.type === 'poster' || e.type === 'screen' ? -1 : e.y, e }));
    drawList.push({ y: player.ry, e: null });
    drawList.sort((a, b) => a.y - b.y);
    for (const item of drawList) {
      if (item.e) drawEntity(ctx, item.e, Math.round(ox + item.e.x * ts), Math.round(oy + item.e.y * ts), s, t, glows);
      else SP.player(ctx, Math.round(ox + player.rx * ts), Math.round(oy + player.ry * ts), s, player.dir, player.moving ? player.step : 0);
    }

    // Lumière par tuile, par paliers (comme dans un jeu de blocs).
    const sources = lightSources();
    const darkTiles = [];
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const L = lightAt(x, y, sources);
        const a = Math.round((1 - L) * 8) / 8 * 0.94;
        if (a > 0) {
          ctx.fillStyle = 'rgba(4,2,10,' + a + ')';
          ctx.fillRect(Math.round(ox + x * ts), Math.round(oy + y * ts), ts + 1, ts + 1);
        }
        if (L < 0.12 && zoneAt(x, y) !== 'out' && !SOLID.has(map[y][x]) && !isDoor(map[y][x])) darkTiles.push([x, y]);
      }
    }

    // Parfois, deux yeux violets dans le noir... (avant la fin du chapitre)
    if (!G.flag('finale') && G.flag('metOwl')) {
      if (eyes && t > eyes.until) eyes = null;
      if (!eyes && darkTiles.length && Math.random() < 0.002) {
        const [ex, ey] = darkTiles[Math.floor(Math.random() * darkTiles.length)];
        eyes = { x: ex, y: ey, until: t + 1400 };
      }
      if (eyes && (t % 900) > 120) {
        const ex = ox + eyes.x * ts, ey = oy + eyes.y * ts;
        glows.push([ex + 5 * s, ey + 6 * s, '#a64dff', 0.5], [ex + 11 * s, ey + 6 * s, '#a64dff', 0.5]);
      }
    }
    drawGlows(ctx, glows, s);
    drawObjective(ctx, w);
  }

  function objective() {
    const f = G.flag;
    if (!f('metOwl')) return player.y >= 19 ? 'Entre dans la Fabrique' : 'Parle au hibou sur la scène';
    if (!f('snakeWin')) return 'Répare la borne verte (Câble Serpent)';
    if (!f('doorD')) return 'Ouvre la porte du snack, à gauche';
    if (!f('metDog')) return 'Explore le snack';
    if (!f('tetrisWin')) return 'Répare la borne de la réserve (en bas)';
    if (G.level() < 4) return 'Rejoue pour atteindre le niveau 4';
    if (!f('doorE')) return 'Ouvre la porte de l\'atelier, en haut';
    if (!f('finale')) return 'Inspecte l\'écran géant de l\'atelier';
    return 'Cassettes : ' + G.state.cassettes.length + ' / ' + S.cassetteCount + ' · Chapitre 2 bientôt';
  }
  function drawObjective(ctx, w) {
    const text = '► ' + objective();
    ctx.font = '20px VT323, monospace';
    ctx.textAlign = 'left';
    const tw = Math.min(w - 16, ctx.measureText(text).width + 16);
    ctx.fillStyle = 'rgba(8,4,16,.78)';
    ctx.fillRect(8, 8, tw, 26);
    ctx.fillStyle = '#ffd43b';
    ctx.fillText(text, 16, 27, w - 32);
  }

  // ---------- Déplacement ----------
  function tryMove(dir, fromPress) {
    player.dir = dir;
    const [dx, dy] = DELTA[dir];
    const nx = player.x + dx, ny = player.y + dy;
    if (walkable(nx, ny)) {
      player.fx = player.x; player.fy = player.y;
      player.x = nx; player.y = ny;
      player.moving = true; player.t = 0;
      player.step = player.step === 1 ? 2 : 1;
      return;
    }
    if (fromPress && inside(nx, ny) && isDoor(map[ny][nx])) run(() => doorInteract(map[ny][nx]));
  }

  function update(dt) {
    if (player.moving) {
      player.t += dt / STEP_TIME;
      if (player.t >= 1) {
        player.moving = false;
        player.rx = player.x; player.ry = player.y;
        G.state.pos = { x: player.x, y: player.y };
        dirty = true;
        const e = entityAt(player.x, player.y);
        if (e && e.type === 'cassette') run(() => pickCassette(e));
        const q = player.queued;
        player.queued = null;
        if (q && canAct()) tryMove(q, true);
      } else {
        player.rx = player.fx + (player.x - player.fx) * player.t;
        player.ry = player.fy + (player.y - player.fy) * player.t;
      }
    }
    if (!player.moving && canAct()) {
      const d = G.input.currentDir();
      if (d) tryMove(d, false);
    }
    updatePrompt();
  }

  const canAct = () => !busy && !G.dialogOpen() && !G.cardOpen() && G.screen === 'world';

  // Ce qui est devant le joueur, sinon juste à côté.
  function target() {
    const [dx, dy] = DELTA[player.dir];
    const front = entityAt(player.x + dx, player.y + dy);
    if (front && front.type !== 'cassette') return front;
    for (const [ax, ay] of Object.values(DELTA)) {
      const e = entityAt(player.x + ax, player.y + ay);
      if (e && e.type !== 'cassette') return e;
    }
    return null;
  }

  let promptShown = null;
  function updatePrompt() {
    const e = canAct() && !player.moving ? target() : null;
    const label = e ? e.label : null;
    if (label === promptShown) return;
    promptShown = label;
    G.$('prompt').classList.toggle('hidden', !label);
    if (label) G.$('prompt-text').textContent = label;
  }

  function onPress(action) {
    if (!canAct()) return;
    if (DELTA[action]) {
      if (player.moving) player.queued = action; // un appui rapide pendant un pas n'est pas perdu
      else tryMove(action, true);
      return;
    }
    if (action === 'a' && !player.moving) {
      const e = target();
      if (e) run(() => interact(e));
    }
  }

  async function run(fn) {
    if (busy) return;
    busy = true;
    try { await fn(); } finally { busy = false; G.save(); }
  }

  // ---------- Interactions et histoire ----------
  async function doorInteract(ch) {
    if (ch === 'F') { G.sfx('deny'); return G.say(S.doorSealed); }
    const need = DOOR_LEVEL[ch];
    if (G.level() < need) { G.sfx('deny'); return G.say(S.doorLocked(need)); }
    G.sfx('open');
    G.setFlag(ch === 'D' ? 'doorD' : 'doorE');
    await G.say(S.doorOpen);
  }

  async function pickCassette(e) {
    if (cassetteTaken(e)) return;
    G.state.cassettes.push(e.n);
    G.sfx('tape');
    G.toast('Cassette n°' + e.n + ' trouvée ! +20 XP', 'gold');
    let lv = G.addXp(20);
    await G.say(S.cassettes[e.n]);
    if (G.state.cassettes.length === S.cassetteCount) {
      G.toast('Toutes les cassettes ! +100 XP', 'gold');
      lv = G.addXp(100);
    }
    if (lv.leveled) { G.sfx('level'); G.toast('NIVEAU ' + lv.level + ' !', 'gold'); }
  }

  async function playMachine(e, look, title, winLines, winFlag, night) {
    if (!G.flag('look-' + e.game)) { await G.say(look); G.setFlag('look-' + e.game); }
    const fixed = G.state.wins[e.game];
    const q = fixed ? [['narr', 'La borne brille. Record : ' + (G.state.best[e.game] || 0) + ' points.']] : [['narr', 'Jouer au ' + title + ' ?']];
    const choice = await G.ask(q, ['Jouer', 'Plus tard']);
    if (choice !== 0) return;
    const res = await G.playMinigame(e.game);
    if (res.firstWin) {
      G.setFlag(winFlag);
      await G.say(winLines);
      G.state.night = Math.max(G.state.night, night);
      G.save();
      G.updateHud();
      await G.nightCard(G.state.night);
    }
  }

  async function finale() {
    screenOn = true;
    G.sfx('glitch');
    await G.say(S.finale);
    screenOn = false;
    G.setFlag('finale');
    G.state.night = Math.max(G.state.night, 4);
    const lv = G.addXp(150);
    G.sfx('win');
    await G.card({ title: 'FIN DU CHAPITRE 1', body: S.ending + '<span class="big xp">+150 XP</span>' + (lv.leveled ? '<span class="lvl">NIVEAU ' + lv.level + ' !</span>' : '') });
    G.updateHud();
  }

  async function interact(e) {
    switch (e.type) {
      case 'owl':
        if (!G.flag('metOwl')) { await G.say(S.owlMeet); G.setFlag('metOwl'); }
        else await G.say(S.owl());
        break;
      case 'dog':
        if (!G.flag('metDog')) { await G.say(S.dogMeet); G.setFlag('metDog'); }
        else await G.say(S.dog());
        break;
      case 'machine':
        if (e.game === 'snake') await playMachine(e, S.snakeLook, 'Câble Serpent', S.snakeWin, 'snakeWin', 2);
        else if (e.game === 'tetris') await playMachine(e, S.tetrisLook, 'Mur de Blocs', S.tetrisWin, 'tetrisWin', 3);
        else await G.say([['narr', 'Une borne rose, protégée par une grille. L\'écran affiche : « JEU N°3 — CHAPITRE 2 ».']]);
        break;
      case 'screen':
        if (G.flag('finale')) await G.say([['narr', 'L\'écran affiche toujours : « MINUIT.EXE — 2 / 8 JEUX RÉPARÉS ».']]);
        else if (G.flag('tetrisWin')) await finale();
        else await G.say(S.screenIdle);
        break;
      case 'sign': case 'poster': case 'info':
        await G.say(S.signs[e.text]);
        break;
      default: break;
    }
  }

  // ---------- Boucle ----------
  function frame(now) {
    const dt = Math.min(0.05, (now - lastT) / 1000 || 0);
    lastT = now;
    if (G.screen === 'world') {
      if (G.handler !== onPress && !busy) G.handler = onPress;
      update(dt);
      render(now);
    }
    requestAnimationFrame(frame);
  }

  G.world = {
    init() {
      canvas = G.$('world-canvas');
      buildMap();
      requestAnimationFrame(frame);
      setInterval(() => { if (dirty) { dirty = false; G.save(); } }, 4000);
    },
    // Entre dans le monde (nouvelle partie ou partie chargée).
    async enter() {
      const p = G.state.pos && walkable(G.state.pos.x, G.state.pos.y) ? G.state.pos : START;
      Object.assign(player, { x: p.x, y: p.y, rx: p.x, ry: p.y, moving: false, dir: 'up' });
      G.showScreen('world');
      G.handler = onPress;
      if (!G.flag('arrived')) {
        await run(async () => {
          await G.say(S.arrive);
          G.setFlag('arrived');
          G.toast('Croix : marcher · A : parler / jouer');
        });
      }
    },
  };
})(window.Game);
