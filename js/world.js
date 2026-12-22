/* Le monde : carte en tuiles, déplacement case par case, lumière par tuile façon blocs,
   lampe torche, korrigans qui suivent, bornes, portes à niveau et déclencheurs d'histoire. */
(function (G) {
  'use strict';

  const SP = G.sprites;
  const S = G.STORY;

  // # mur   . planches   , damier   g herbe   f fleurs   p chemin   t arbre
  // D porte niv.2 (snack)   E porte niv.4 (atelier)   F porte niv.5 (mine)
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
  const DOOR_LEVEL = { D: 2, E: 4, F: 5 };
  const SOLID = new Set(['#', 'o', 't', 'T', 'C', 'K', 'W', 'A', 'M', 'm', 'O']);
  const WALLISH = new Set(['#', 'o', 'M', 'D', 'E', 'F']);

  let map = [];
  function buildMap() {
    map = MAP_SRC.map((r) => r.padEnd(W, '#').slice(0, W).split(''));
    const put = (ch, list) => list.forEach(([x, y]) => { map[y][x] = ch; });
    put('S', [[13, 9], [14, 9], [15, 9], [16, 9], [17, 9], [13, 10], [14, 10], [15, 10], [16, 10], [17, 10]]);
    put('T', [[2, 12], [5, 12], [2, 15], [5, 15]]);
    put('O', [[1, 17]]);
    put('A', [[21, 10], [21, 11], [9, 17], [10, 17]]);
    put('K', [[27, 10], [28, 10]]);
    put('C', [[1, 20], [2, 20], [1, 21], [6, 20], [7, 20], [7, 21], [1, 26], [2, 26], [6, 26], [7, 26], [7, 25]]);
    put('W', [[10, 4], [10, 5], [21, 3], [21, 4]]);
    put('M', [[14, 1], [15, 1], [16, 1]]);
    put('o', [[11, 0], [20, 0], [5, 8], [27, 9], [26, 1]]);
    put('r', [[24, 5], [25, 5], [26, 5], [27, 5], [28, 5], [29, 5], [30, 5]]);
    put('m', [[19, 23], [20, 23], [21, 23], [21, 24], [21, 25], [20, 25], [25, 29]]);
  }

  const notJoined = () => !G.flag('korriJoined');
  const ENTITIES = [
    { id: 'elisa', type: 'korri', who: 'elisa', x: 20, y: 24, solid: true, label: 'Parler', show: notJoined },
    { id: 'ingrid', type: 'korri', who: 'ingrid', x: 19, y: 24, solid: true, label: 'Parler', show: notJoined },
    { id: 'owl', type: 'owl', x: 15, y: 9, solid: true, label: 'Parler' },
    { id: 'dog', type: 'dog', x: 2, y: 13, solid: true, label: 'Parler' },
    { id: 'snake', type: 'machine', game: 'snake', x: 11, y: 11, solid: true, label: 'Jouer' },
    { id: 'memoire', type: 'machine', game: 'memoire', x: 4, y: 10, solid: true, label: 'Jouer' },
    { id: 'pizzeria', type: 'machine', game: 'pizzeria', x: 6, y: 10, solid: true, label: 'Jouer' },
    { id: 'tetris', type: 'machine', game: 'tetris', x: 4, y: 26, solid: true, label: 'Jouer' },
    { id: 'soleil', type: 'machine', game: 'soleil', x: 12, y: 3, solid: true, label: 'Jouer' },
    { id: 'wagonnet', type: 'machine', game: 'wagonnet', x: 27, y: 3, solid: true, label: 'Jouer' },
    { id: 'screen', type: 'screen', x: 14, y: 1, w: 3, label: 'Regarder' },
    { id: 'sign1', type: 'sign', x: 13, y: 21, solid: true, text: 'entrance', label: 'Lire' },
    { id: 'sign2', type: 'sign', x: 26, y: 27, solid: true, text: 'forest', label: 'Lire' },
    { id: 'sign3', type: 'sign', x: 24, y: 6, solid: true, text: 'rails', label: 'Lire' },
    { id: 'poster', type: 'poster', x: 12, y: 8, text: 'poster', label: 'Lire' },
    { id: 'wc', type: 'poster', x: 21, y: 8, text: 'wc', color: '#3ee6ff', label: 'Lire' },
    { id: 'planning', type: 'poster', x: 25, y: 9, text: 'planning', label: 'Lire' },
    { id: 'employee', type: 'poster', x: 29, y: 9, text: 'employee', color: '#ffd43b', label: 'Lire' },
    { id: 'c1', type: 'cassette', n: 1, x: 29, y: 15, label: 'Écouter' },
    { id: 'c2', type: 'cassette', n: 2, x: 28, y: 22, label: 'Écouter' },
    { id: 'c3', type: 'cassette', n: 3, x: 6, y: 17, label: 'Écouter' },
    { id: 'c4', type: 'cassette', n: 4, x: 6, y: 23, label: 'Écouter' },
    { id: 'c5', type: 'cassette', n: 5, x: 20, y: 6, label: 'Écouter' },
    { id: 'oven', type: 'oven', x: 1, y: 17, label: 'Ouvrir' },
    { id: 'old1', type: 'info', text: 'oldMachine', x: 21, y: 10, label: 'Regarder' },
    { id: 'old2', type: 'info', text: 'oldMachine', x: 9, y: 17, label: 'Regarder' },
    { id: 'computer', type: 'info', text: 'computer', x: 28, y: 10, label: 'Regarder' },
    { id: 'crate', type: 'info', text: 'crate', x: 7, y: 20, label: 'Regarder' },
    { id: 'mushroom', type: 'info', text: 'mushroom', x: 25, y: 29, label: 'Parler' },
  ];

  // ---------- État local ----------
  const player = { x: START.x, y: START.y, rx: START.x, ry: START.y, dir: 'up', moving: false, fx: 0, fy: 0, t: 0, step: 0 };
  const followers = [{ who: 'elisa', x: 0, y: 0, fx: 0, fy: 0 }, { who: 'ingrid', x: 0, y: 0, fx: 0, fy: 0 }];
  const DELTA = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
  const STEP_TIME = 0.16;
  let busy = false, screenOn = false, eyes = null, dirty = false;
  let canvas, lastT = 0, cam = { x: 0, y: 0 };

  // ---------- Carte ----------
  const inside = (x, y) => x >= 0 && y >= 0 && x < W && y < H;
  const isDoor = (ch) => ch === 'D' || ch === 'E' || ch === 'F';
  const doorOpen = (ch) => isDoor(ch) && G.flag('door' + ch);
  const cassetteTaken = (e) => G.state.cassettes.includes(e.n);
  const visible = (e) => !(e.show && !e.show()) && !(e.type === 'cassette' && cassetteTaken(e));
  function entityAt(x, y) {
    return ENTITIES.find((e) => y === e.y && x >= e.x && x < e.x + (e.w || 1) && visible(e));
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
    if (x <= 8 && y >= 20) return 'reserve';
    if (x <= 8 && y >= 8) return 'snack';
    if (y <= 7) return x >= 23 ? 'mine' : 'atelier';
    if (x >= 23 && y <= 17) return 'bureau';
    return 'hall';
  }
  function ambient(zone) {
    const w = G.state.wins;
    if (G.flag('bossWin')) return zone === 'out' ? 0.8 : 0.95;
    switch (zone) {
      case 'out': return 0.5;
      case 'hall': return w.snake ? 0.92 : 0.06;
      case 'snack': return w.pizzeria ? 0.92 : 0.06;
      case 'reserve': return w.tetris ? 0.92 : 0.06;
      case 'atelier': return w.soleil ? 0.88 : 0.08;
      case 'mine': return w.wagonnet ? 0.88 : 0.04;
      case 'bureau': return 0.1;
      default: return 0.03;
    }
  }
  function lightSources() {
    const list = [{ x: 27.5, y: 10.5, r: 3, i: 0.5 }];
    ENTITIES.forEach((e) => {
      if (e.type === 'machine') {
        const fixed = G.state.wins[e.game];
        list.push({ x: e.x + 0.5, y: e.y + 0.3, r: fixed ? 3.5 : 1.6, i: fixed ? 0.8 : 0.35 });
      } else if (e.type === 'cassette' && !cassetteTaken(e)) list.push({ x: e.x + 0.5, y: e.y + 0.5, r: 1.6, i: 0.4 });
      else if (e.type === 'korri' && visible(e)) list.push({ x: e.x + 0.5, y: e.y + 0.5, r: 2, i: 0.55 });
    });
    if (G.flag('korriJoined')) list.push({ x: followers[0].rx + 0.5, y: followers[0].ry + 0.5, r: 2, i: 0.5 }); // lanterne d'Elisa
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
      case 'm': return t.mushroom;
      case '.': return t.planks;
      case ',': return t.checker;
      case 'r': return t.rails;
      case 'S': return t.stage;
      case 'T': return t.table;
      case 'C': return t.crate;
      case 'K': return t.desk;
      case 'W': return t.bench;
      case 'A': return t.oldMachine;
      case 'O': return t.oven;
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
    const ok = G.level() >= DOOR_LEVEL[ch];
    const light = ok ? '#39ff88' : '#ff4b4b';
    b('#4a4a54', 0, 0, 16, 16); b(ch === 'F' ? '#6a4a8a' : '#6e6e7a', 1, 1, 14, 14); b('#55555f', 7.5, 1, 1, 14);
    [[2, 2], [13, 2], [2, 13], [13, 13]].forEach(([x, y]) => b('#9aa0a8', x, y));
    b('#222', 5.5, 3.5, 5, 4); b(light, 6, 4, 4, 3);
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
      case 'korri': g = SP.korrigan(ctx, sx, sy, s, t, e.who); break;
      case 'machine': g = SP.machine(ctx, sx, sy, s, t, e.game, !!G.state.wins[e.game], e.x * 31 + e.y); break;
      case 'cassette': g = SP.cassette(ctx, sx, sy, s, t); break;
      case 'sign': SP.sign(ctx, sx, sy, s); break;
      case 'poster': g = SP.poster(ctx, sx, sy, s, t, e.color); break;
      case 'screen': {
        const on = screenOn || (G.flag('screenTalk') && !G.flag('bossWin') && (t % 5000) < 900) || G.flag('bossWin');
        g = SP.glitchFace(ctx, sx, sy - 5 * s, s, t, on);
        break;
      }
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
    const drawList = ENTITIES.filter((e) => visible(e) && e.x + (e.w || 1) >= x0 && e.x <= x1 && e.y >= y0 && e.y <= y1)
      .map((e) => ({ y: e.type === 'poster' || e.type === 'screen' ? -1 : e.y, draw: () => drawEntity(ctx, e, Math.round(ox + e.x * ts), Math.round(oy + e.y * ts), s, t, glows) }));
    if (G.flag('korriJoined')) {
      followers.forEach((f) => drawList.push({
        y: f.ry - 0.01,
        draw: () => glows.push(...SP.korrigan(ctx, Math.round(ox + f.rx * ts), Math.round(oy + f.ry * ts), s, t, f.who)),
      }));
    }
    drawList.push({ y: player.ry, draw: () => SP.player(ctx, Math.round(ox + player.rx * ts), Math.round(oy + player.ry * ts), s, player.dir, player.moving ? player.step : 0) });
    drawList.sort((a, b) => a.y - b.y);
    drawList.forEach((item) => item.draw());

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

    // Parfois, deux yeux violets dans le noir... (jusqu'à la victoire sur le Glitch)
    if (!G.flag('bossWin') && G.flag('metOwl')) {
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

  // ---------- Progression ----------
  // Étape actuelle de l'histoire : sert à l'objectif affiché et aux indices des korrigans.
  function step() {
    const f = G.flag, w = G.state.wins;
    if (f('bossWin')) return 'done';
    if (!f('korriJoined')) return 'korri';
    if (!f('metOwl')) return player.y >= 19 ? 'enter' : 'owl';
    if (!w.snake) return 'snake';
    if (!f('doorD')) return 'doorD';
    if (!f('metDog')) return 'dog';
    if (!(w.pizzeria && w.memoire && w.tetris)) return 'snack';
    if (G.level() < 4) return 'level4';
    if (!f('doorE')) return 'doorE';
    if (!f('screenTalk')) return 'screen';
    if (!w.soleil) return 'soleil';
    if (G.level() < 5 && !f('doorF')) return 'level5';
    if (!f('doorF')) return 'doorF';
    if (!w.wagonnet) return 'wagonnet';
    return 'boss';
  }
  function snackLeft() {
    const w = G.state.wins;
    return [['pizzeria', 'la Pizzeria en folie'], ['memoire', 'la Recette Secrète'], ['tetris', 'le Mur de Blocs']]
      .filter(([id]) => !w[id]).map(([, name]) => name);
  }
  function objective() {
    const st = G.state;
    switch (step()) {
      case 'korri': return 'Approche du cercle de champignons, à droite';
      case 'enter': return 'Entre dans la Fabrique';
      case 'owl': return 'Parle au hibou sur la scène';
      case 'snake': return 'Répare la borne verte : le Câble Serpent';
      case 'doorD': return 'Ouvre la porte du snack, à gauche du hall';
      case 'dog': return 'Explore le snack';
      case 'snack': return 'Répare les bornes du snack et de la réserve (' + (3 - snackLeft().length) + '/3)';
      case 'level4': return 'Gagne de l\'XP : niveau 4 requis';
      case 'doorE': return 'Ouvre la porte de l\'atelier, en haut du hall';
      case 'screen': return 'Inspecte l\'écran géant de l\'atelier';
      case 'soleil': return 'Bats Ingrid à 1, 2, 3 Soleil (atelier)';
      case 'level5': return 'Gagne de l\'XP : niveau 5 requis';
      case 'doorF': return 'Ouvre la porte violette de l\'atelier';
      case 'wagonnet': return 'Bats Ingrid à la course de wagonnets';
      case 'boss': return 'Affronte le Glitch : l\'écran géant !';
      default: return 'Sauvée ! Cassettes ' + st.cassettes.length + '/5 · Nœud ' + (G.flag('bowReturned') ? 'OK' : '?')
        + ' · Devinettes ' + riddlesSolved() + '/3';
    }
  }
  function hints() {
    const k = step();
    if (k === 'snack') return S.hints.snack(snackLeft().join(', '));
    if (k === 'level4') return S.hints.level(4);
    if (k === 'level5') return S.hints.level(5);
    return S.hints[k] || S.hints.enter;
  }
  const riddlesSolved = () => S.riddles.filter((_, i) => G.flag('riddle' + i)).length;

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
  function placeFollowers(x, y) {
    followers.forEach((f) => { f.x = f.fx = f.rx = x; f.y = f.fy = f.ry = y; });
  }
  function tryMove(dir, fromPress) {
    player.dir = dir;
    const [dx, dy] = DELTA[dir];
    const nx = player.x + dx, ny = player.y + dy;
    if (walkable(nx, ny)) {
      // Les korrigans suivent à la queue leu leu : chacun prend la case du précédent.
      const [a, b] = followers;
      b.fx = b.x; b.fy = b.y; b.x = a.x; b.y = a.y;
      a.fx = a.x; a.fy = a.y; a.x = player.x; a.y = player.y;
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
      const t = Math.min(1, player.t);
      followers.forEach((f) => { f.rx = f.fx + (f.x - f.fx) * t; f.ry = f.fy + (f.y - f.fy) * t; });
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
        player.rx = player.fx + (player.x - player.fx) * t;
        player.ry = player.fy + (player.y - player.fy) * t;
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
    if (action === 'b' && !player.moving && G.flag('korriJoined')) run(korriTalk);
  }

  async function run(fn) {
    if (busy) return;
    busy = true;
    try { await fn(); } finally { busy = false; G.save(); }
  }

  // ---------- Interactions et histoire ----------
  async function doorInteract(ch) {
    const need = DOOR_LEVEL[ch];
    if (G.level() < need) { G.sfx('deny'); return G.say(S.doorLocked(need)); }
    G.sfx('open');
    G.setFlag('door' + ch);
    await G.say(S.doorOpen);
  }

  function gainXp(n, why) {
    const lv = G.addXp(n);
    if (why) G.toast(why + ' +' + n + ' XP', 'gold');
    if (lv.leveled) { G.sfx('level'); G.toast('NIVEAU ' + lv.level + ' !', 'gold'); }
  }

  async function pickCassette(e) {
    if (cassetteTaken(e)) return;
    G.state.cassettes.push(e.n);
    G.sfx('tape');
    gainXp(20, 'Cassette n°' + e.n + ' trouvée !');
    await G.say(S.cassettes[e.n]);
    if (G.state.cassettes.length === S.cassetteCount) gainXp(100, 'Toutes les cassettes !');
  }

  async function korriTalk() {
    const choice = await G.ask(S.korriAsk, ['Un indice', 'Une devinette']);
    if (choice === 0) return G.say(hints());
    const i = S.riddles.findIndex((_, k) => !G.flag('riddle' + k));
    if (i < 0) return G.say(S.riddlesDone);
    const r = S.riddles[i];
    const answer = await G.ask([['elisa', r.q]], r.a);
    if (answer === r.good) {
      G.setFlag('riddle' + i);
      G.sfx('bonus');
      await G.say(S.riddleGood);
      gainXp(25, 'Devinette !');
    } else {
      G.sfx('deny');
      await G.say(S.riddleBad);
    }
  }

  // Joue une borne. Première victoire : répliques de victoire puis étapes de l'histoire.
  async function playMachine(e) {
    const id = e.game, mg = G.minigames[id];
    if (!G.flag('look-' + id)) { await G.say(S[id + 'Look']); G.setFlag('look-' + id); }
    const fixed = G.state.wins[id];
    const q = fixed
      ? [['narr', 'La borne brille. Record : ' + (G.state.best[id] || 0) + ' points. Rejouer donne encore de l\'XP !']]
      : [['narr', 'Jouer à « ' + mg.title + ' » ?']];
    if (await G.ask(q, ['Jouer', 'Plus tard']) !== 0) return;
    const res = await G.playMinigame(id);
    if (!res.firstWin) return;
    G.setFlag(id + 'Win');
    await G.say(S[id + 'Win']);
    await progressBeats();
  }

  // Les grandes étapes : nuits, menaces du Glitch.
  async function progressBeats() {
    const w = G.state.wins;
    if (w.snake && G.setNight(2)) await G.nightCard(2);
    if (w.pizzeria && w.memoire && w.tetris && !G.flag('snackDone')) {
      G.setFlag('snackDone');
      await G.say(S.snackDone);
      if (G.setNight(3)) await G.nightCard(3);
    }
    if (G.fixedCount() >= 6 && !G.flag('allFixed')) {
      G.setFlag('allFixed');
      await G.say(S.allFixed);
      if (G.setNight(4)) await G.nightCard(4);
    }
  }

  async function screenInteract() {
    if (G.flag('bossWin')) return G.say(S.screenAfter);
    const talk = async () => { screenOn = true; G.sfx('glitch'); await G.say(S.screenTalk); screenOn = false; G.setFlag('screenTalk'); };
    if (G.fixedCount() < 6) {
      if (!G.flag('screenTalk')) return talk();
      return G.say(S.screenWait());
    }
    if (!G.flag('screenTalk')) await talk();
    screenOn = true;
    G.sfx('glitch');
    await G.say(S.bossIntro);
    screenOn = false;
    const res = await G.playMinigame('boss');
    if (!res.won || G.flag('bossWin')) return;
    G.setFlag('bossWin');
    await G.say(S.bossWin);
    await ending();
  }

  async function ending() {
    const st = G.state;
    const row = (k, v) => '<div class="stat"><span>' + k + '</span><span>' + v + '</span></div>';
    await G.card({ title: '06:00', body: 'Le soleil se lève sur la Fabrique de Minuit.', night: true, buttons: [{ label: 'Continuer', cls: 'primary', value: true }] });
    await G.card({
      title: S.endingTitle,
      body: S.endingThanks + '\n\n'
        + row('Temps de jeu', G.formatTime(st.playTime))
        + row('Niveau', G.level())
        + row('Objets', st.items.length + ' / 6')
        + row('Cassettes', st.cassettes.length + ' / ' + S.cassetteCount)
        + row('Nœud papillon', G.flag('bowReturned') ? 'rendu' : 'pas encore')
        + row('Devinettes', riddlesSolved() + ' / 3'),
      buttons: [{ label: 'Continuer à explorer', cls: 'primary', value: true }],
    });
  }

  async function interact(e) {
    switch (e.type) {
      case 'korri':
        await G.say(S.korriMeet);
        G.setFlag('korriJoined');
        // Elisa et Ingrid partent de leur place dans le cercle.
        ENTITIES.filter((k) => k.type === 'korri').forEach((k, i) => {
          Object.assign(followers[i], { x: k.x, y: k.y, fx: k.x, fy: k.y, rx: k.x, ry: k.y });
        });
        G.toast('B : demander aux korrigans');
        break;
      case 'owl':
        if (!G.flag('korriJoined')) await G.say(S.owlAlone);
        else if (!G.flag('metOwl')) { await G.say(S.owlMeet); G.setFlag('metOwl'); }
        else if (G.flag('bow') && !G.flag('bowReturned')) {
          await G.say(S.bowReturn);
          G.setFlag('bowReturned');
          gainXp(40, 'Nœud papillon rendu !');
        } else await G.say(S.owl());
        break;
      case 'dog':
        if (!G.flag('metDog')) { await G.say(S.dogMeet); G.setFlag('metDog'); }
        else await G.say(S.dog());
        break;
      case 'machine':
        await playMachine(e);
        break;
      case 'oven':
        if (G.flag('metOwl') && !G.flag('bow')) {
          await G.say(S.bowFound);
          G.setFlag('bow');
          G.sfx('item');
          G.toast('Nœud papillon trouvé !', 'gold');
        } else await G.say(S.signs.oven);
        break;
      case 'screen':
        await screenInteract();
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
      placeFollowers(p.x, p.y);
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
    objective,
  };
})(window.Game);
