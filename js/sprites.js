/* Graphismes dessinés en code : textures de tuiles 16×16 et personnages en blocs.
   Une tuile fait 16 « unités ». Les personnages débordent vers le haut (vue de 3/4). */
(function (G) {
  'use strict';

  const T = 16;
  function rng(seed) {
    let s = seed % 2147483647;
    return () => (s = (s * 16807) % 2147483647) / 2147483647;
  }
  function tile(seed, draw) {
    const c = document.createElement('canvas');
    c.width = c.height = T;
    const x = c.getContext('2d');
    draw(x, rng(seed));
    return c;
  }
  function dot(x, color, X, Y, w, h) { x.fillStyle = color; x.fillRect(X, Y, w || 1, h || 1); }
  function noise(x, r, colors) {
    for (let y = 0; y < T; y++) for (let i = 0; i < T; i++) dot(x, colors[Math.floor(r() * colors.length)], i, y);
  }
  function bricks(x, r, base, light, mortar) {
    dot(x, mortar, 0, 0, T, T);
    for (let row = 0; row < 4; row++) {
      const off = row % 2 ? 4 : 0;
      for (let col = -1; col < 3; col++) {
        const bx = col * 8 + off, by = row * 4;
        dot(x, r() < 0.5 ? base : light, bx + 1, by + 1, 7, 3);
      }
    }
    for (let i = 0; i < 18; i++) dot(x, 'rgba(0,0,0,.18)', Math.floor(r() * T), Math.floor(r() * T));
  }
  function planks(x, r, a, b, line) {
    for (let row = 0; row < 4; row++) {
      dot(x, row % 2 ? a : b, 0, row * 4, T, 4);
      dot(x, line, 0, row * 4 + 3, T, 1);
      dot(x, line, (row * 7 + 3) % T, row * 4, 1, 3);
    }
    for (let i = 0; i < 14; i++) dot(x, 'rgba(0,0,0,.12)', Math.floor(r() * T), Math.floor(r() * T));
  }

  // ---------- Textures ----------
  const tiles = {
    grass: tile(3, (x, r) => noise(x, r, ['#4f9a3a', '#5aa843', '#468a33', '#62b04b', '#4f9a3a'])),
    flower: tile(5, (x, r) => {
      noise(x, r, ['#4f9a3a', '#5aa843', '#468a33', '#62b04b']);
      dot(x, '#2f6b2a', 4, 7, 1, 3); dot(x, '#e33b3b', 3, 5, 3, 2); dot(x, '#ffd43b', 4, 5);
      dot(x, '#2f6b2a', 11, 11, 1, 3); dot(x, '#ffd43b', 10, 9, 3, 2); dot(x, '#fff', 11, 9);
    }),
    path: tile(7, (x, r) => noise(x, r, ['#8a6a43', '#7a5c38', '#9b7a4f', '#6e5232'])),
    tree: tile(11, (x, r) => {
      noise(x, r, ['#2f6b2a', '#3b7d33', '#255a22', '#448a3a']);
      for (let i = 0; i < 6; i++) dot(x, '#1c4419', Math.floor(r() * 13), Math.floor(r() * 13), 3, 3);
      dot(x, 'rgba(0,0,0,.25)', 0, 14, T, 2);
    }),
    wallTop: tile(13, (x, r) => noise(x, r, ['#26232c', '#2c2833', '#221f27', '#2f2b37'])),
    wallFront: tile(17, (x, r) => { bricks(x, r, '#6b6b73', '#77777f', '#45454c'); dot(x, '#2e2e33', 0, 14, T, 2); }),
    ore: tile(19, (x, r) => {
      bricks(x, r, '#6b6b73', '#77777f', '#45454c');
      [[3, 5], [10, 2], [12, 9], [5, 11]].forEach(([a, b]) => { dot(x, '#3ee6ff', a, b, 2, 2); dot(x, '#b9f6ff', a, b); });
      dot(x, '#2e2e33', 0, 14, T, 2);
    }),
    planks: tile(23, (x, r) => planks(x, r, '#9a6d42', '#8a5f38', '#5e3f22')),
    checker: tile(29, (x, r) => {
      for (let y = 0; y < 2; y++) for (let i = 0; i < 2; i++) dot(x, (i + y) % 2 ? '#1c1a22' : '#d9d4e0', i * 8, y * 8, 8, 8);
      for (let i = 0; i < 16; i++) dot(x, 'rgba(90,70,50,.25)', Math.floor(r() * T), Math.floor(r() * T));
    }),
    stage: tile(31, (x, r) => planks(x, r, '#7a2a3a', '#8c3346', '#4a1622')),
    table: tile(37, (x, r) => {
      planks(x, r, '#9a6d42', '#8a5f38', '#5e3f22');
      for (let y = 0; y < 4; y++) for (let i = 0; i < 4; i++) dot(x, (i + y) % 2 ? '#e03c3c' : '#f2f2f2', 1 + i * 3.5, 1 + y * 3, 3.5, 3);
      dot(x, 'rgba(0,0,0,.35)', 1, 13, 14, 2);
      dot(x, '#f7e0b5', 6, 4, 4, 3); dot(x, '#ff7eb6', 6, 3, 4, 1); dot(x, '#e33b3b', 7, 2);
    }),
    crate: tile(41, (x, r) => {
      planks(x, r, '#b58a52', '#a87d47', '#6b4a2b');
      dot(x, '#5a3d22', 0, 0, T, 2); dot(x, '#5a3d22', 0, 14, T, 2); dot(x, '#5a3d22', 0, 0, 2, T); dot(x, '#5a3d22', 14, 0, 2, T);
      for (let i = 2; i < 14; i++) { dot(x, '#6b4a2b', i, i); dot(x, '#6b4a2b', 15 - i, i); }
    }),
    desk: tile(43, (x, r) => {
      planks(x, r, '#5e3f22', '#4f341c', '#2e1e10');
      dot(x, '#1a1a1a', 3, 2, 10, 7); dot(x, '#3ee6ff', 4, 3, 8, 5); dot(x, '#b9f6ff', 5, 4, 3, 1);
      dot(x, '#333', 7, 9, 2, 2); dot(x, '#ddd', 4, 12, 8, 2);
    }),
    bench: tile(47, (x, r) => {
      planks(x, r, '#9a6d42', '#8a5f38', '#5e3f22');
      dot(x, '#5e3f22', 0, 0, T, 1); dot(x, '#5e3f22', 0, 5, T, 1); dot(x, '#5e3f22', 5, 0, 1, 6); dot(x, '#5e3f22', 10, 0, 1, 6);
      dot(x, '#9aa0a8', 2, 9, 6, 2); dot(x, '#6b4a2b', 8, 9, 4, 2); dot(x, '#c0c0c8', 11, 11, 2, 4);
    }),
    mushroom: tile(59, (x, r) => {
      noise(x, r, ['#4f9a3a', '#5aa843', '#468a33', '#62b04b']);
      dot(x, '#efe6d2', 6, 8, 4, 6); dot(x, '#cfc4ad', 9, 8, 1, 6);
      dot(x, '#d63c3c', 3, 4, 10, 4); dot(x, '#b52a2a', 3, 7, 10, 1); dot(x, '#e85a5a', 5, 3, 6, 1);
      dot(x, '#fff', 5, 5, 1, 1); dot(x, '#fff', 9, 4, 2, 1); dot(x, '#fff', 11, 6, 1, 1);
    }),
    oven: tile(61, (x, r) => {
      bricks(x, r, '#8c3b2a', '#a14a36', '#4a1e14');
      dot(x, '#1a0d08', 3, 6, 10, 7); dot(x, '#1a0d08', 4, 5, 8, 1);
      dot(x, '#ff8a00', 4, 10, 8, 3); dot(x, '#ffd43b', 6, 11, 4, 1);
      dot(x, '#2e2e33', 0, 14, T, 2);
    }),
    rails: tile(67, (x, r) => {
      noise(x, r, ['#4a3a2a', '#56432f', '#3f3124']);
      for (let i = 1; i < T; i += 4) dot(x, '#6b4a2b', i, 2, 2, 12);
      dot(x, '#9aa0a8', 0, 4, T, 1); dot(x, '#5e6268', 0, 5, T, 1);
      dot(x, '#9aa0a8', 0, 10, T, 1); dot(x, '#5e6268', 0, 11, T, 1);
    }),
    oldMachine: tile(53, (x, r) => {
      dot(x, '#1c1a22', 0, 0, T, T);
      dot(x, '#3a2050', 2, 0, 12, 16); dot(x, '#26143a', 12, 0, 2, 16);
      dot(x, '#0a0a0a', 4, 2, 8, 6);
      for (let i = 0; i < 10; i++) dot(x, r() < 0.5 ? '#555' : '#222', 4 + Math.floor(r() * 8), 2 + Math.floor(r() * 6));
      dot(x, '#7a5a9a', 2, 9, 12, 2); dot(x, '#d33', 5, 9); dot(x, '#ffd43b', 9, 9); dot(x, '#ff8a00', 7, 12, 2, 1);
    }),
  };

  // ---------- Petit moteur de dessin en blocs ----------
  // b(couleur, x, y, w, h) dessine un rectangle en unités de tuile.
  function blocks(ctx, ox, oy, s) {
    return (color, x, y, w, h) => {
      ctx.fillStyle = color;
      ctx.fillRect(Math.round(ox + x * s), Math.round(oy + y * s), Math.ceil((w || 1) * s), Math.ceil((h || 1) * s));
    };
  }
  function mirrored(ctx, ox, s, flip, fn) {
    if (!flip) return fn(ox);
    ctx.save();
    ctx.translate(ox * 2 + T * s, 0);
    ctx.scale(-1, 1);
    fn(ox);
    ctx.restore();
  }

  // Enzo, technicien de nuit (casquette orange, uniforme bleu, lampe torche).
  function player(ctx, ox, oy, s, dir, step) {
    const SKIN = '#f0c08a', CAP = '#e8742a', BRIM = '#b5521a', HAIR = '#5b3a1e';
    const SUIT = '#2c5fa8', SUIT_D = '#1d3f73', PANTS = '#34344a', SHOE = '#22222a';
    const la = step === 1 ? -1 : 0, lb = step === 2 ? -1 : 0;
    mirrored(ctx, ox, s, dir === 'right', (x0) => {
      const b = blocks(ctx, x0, oy, s);
      b('rgba(0,0,0,.3)', 3, 15, 10, 1.5);
      if (dir === 'down' || dir === 'up') {
        b(PANTS, 5, 11 + la, 3, 4); b(SHOE, 5, 14 + la, 3, 1.5);
        b(PANTS, 8, 11 + lb, 3, 4); b(SHOE, 8, 14 + lb, 3, 1.5);
        b(SUIT, 4, 5, 8, 6.5); b(SUIT_D, 11, 5, 1, 6.5);
        b(SUIT, 2, 5 + lb * 0.5, 2, 5); b(SKIN, 2, 10 + lb * 0.5, 2, 1);
        b(SUIT, 12, 5 + la * 0.5, 2, 5); b(SKIN, 12, 10 + la * 0.5, 2, 1);
        if (dir === 'down') {
          b('#ffd43b', 9, 6, 2, 2);
          b(SKIN, 4, -3, 8, 8); b(HAIR, 4, -1, 1, 3); b(HAIR, 11, -1, 1, 3);
          b(CAP, 4, -4, 8, 3); b(BRIM, 3, -1.5, 10, 1.2);
          b('#1a1a1a', 6, 1, 1, 2); b('#1a1a1a', 9, 1, 1, 2); b('#c9785a', 7, 3.5, 2, 0.7);
          b('#444', 12, 10, 2, 2); b('#ffe066', 12.5, 11.5, 1, 1);
        } else {
          b(HAIR, 4, -3, 8, 8); b(CAP, 4, -4, 8, 4); b(BRIM, 6, -0.5, 4, 1);
          b(SUIT_D, 4, 10, 8, 1);
        }
      } else { // vue de profil (gauche ; la droite est dessinée en miroir)
        b(PANTS, 6, 11 + la, 3, 4); b(SHOE, 5, 14 + la, 4, 1.5);
        b(PANTS, 7, 11 + lb, 3, 4); b(SHOE, 6, 14 + lb, 4, 1.5);
        b(SUIT, 5, 5, 6, 6.5); b(SUIT_D, 10, 5, 1, 6.5);
        b(SKIN, 4, -3, 8, 8); b(HAIR, 8, -2, 4, 5);
        b(CAP, 4, -4, 8, 3); b(BRIM, 2, -1.5, 4, 1.2);
        b('#1a1a1a', 5, 1, 1, 2); b('#c9785a', 4, 3.5, 1.5, 0.7);
        b(SUIT, 7, 6, 2, 4.5); b(SKIN, 6, 10, 2, 1);
        b('#444', 3, 9.5, 3, 1.5); b('#ffe066', 2.5, 9.7, 1, 1);
      }
    });
  }

  // Hibou-Boulon, hibou mécanique. Renvoie la position des yeux (pour les faire briller).
  function owl(ctx, ox, oy, s, t) {
    const b = blocks(ctx, ox, oy, s);
    const blink = (t % 4000) < 140;
    const flap = Math.sin(t / 300) > 0.6 ? -1 : 0;
    b('rgba(0,0,0,.3)', 3, 15, 10, 1.5);
    b('#6b4220', 1.5, 5 + flap, 2.5, 8); b('#6b4220', 12, 5 + flap, 2.5, 8);
    b('#8b5a2b', 3, -2, 10, 17); b('#7a4c22', 11, -2, 2, 17);
    b('#d9b48a', 5, 7, 6, 7);
    b('#b89068', 6, 9, 1, 1); b('#b89068', 9, 9, 1, 1); b('#b89068', 7.5, 11, 1, 1);
    b('#8b5a2b', 3, -4, 2, 2); b('#8b5a2b', 11, -4, 2, 2);
    b('#9aa0a8', 7, -5, 2, 3); b('#c0c6ce', 7, -5, 1, 1);
    b('#3a2a1a', 3.5, -0.5, 4.5, 4.5); b('#3a2a1a', 8, -0.5, 4.5, 4.5);
    if (blink) { b('#ffd43b', 4, 1.5, 3.5, 0.6); b('#ffd43b', 8.5, 1.5, 3.5, 0.6); }
    else {
      b('#ffd43b', 4.3, 0.2, 3, 3); b('#ffd43b', 8.7, 0.2, 3, 3);
      b('#111', 5.5, 1.2, 1, 1); b('#111', 9.8, 1.2, 1, 1);
    }
    b('#ff9a2a', 7, 3.5, 2, 2);
    b('#c92a2a', 5, 6, 6, 1.5); b('#7a1515', 7.3, 6, 1.4, 1.5);
    b('#9aa0a8', 4, 12, 1, 1); b('#9aa0a8', 11, 9, 1, 1);
    b('#ff9a2a', 5, 15, 2, 1); b('#ff9a2a', 9, 15, 2, 1);
    return blink ? [] : [[ox + 5.8 * s, oy + 1.7 * s, '#ffd43b'], [ox + 10.2 * s, oy + 1.7 * s, '#ffd43b']];
  }

  // Biscotte, chienne-robot du snack.
  function dog(ctx, ox, oy, s, t, scared) {
    const shake = scared ? Math.round(Math.sin(t / 40)) * 0.4 : 0;
    const wag = Math.sin(t / (scared ? 400 : 110)) > 0 ? 1 : -1;
    const b = blocks(ctx, ox + shake * s, oy, s);
    b('rgba(0,0,0,.3)', 3, 15, 10, 1.5);
    b('#e8c99a', 12 + wag * 0.5, 7, 2, 2); b('#9aa0a8', 13 + wag, 6, 1.5, 1.5);
    b('#9aa0a8', 4, 12, 2, 3.5); b('#9aa0a8', 10, 12, 2, 3.5);
    b('#e8c99a', 3, 6, 10, 7); b('#d4b07c', 11, 6, 2, 7);
    b('#c92a2a', 4, 6, 8, 1); b('#ffd43b', 7.3, 7, 1.4, 1.4);
    b('#e8c99a', 4, -1, 8, 7.5);
    b('#a0703f', 2.5, -1, 2, 6); b('#a0703f', 11.5, -1, 2, 6);
    b('#7ee8ff', 5.5, 1.5, 1.5, 2); b('#7ee8ff', 9, 1.5, 1.5, 2);
    b('#222', 7, 4, 2, 1.2);
    if (!scared) b('#ff7eb6', 8, 5.2, 1, 1.2);
    b('#9aa0a8', 7.5, -2, 1, 1.5); b('#ff3df2', 7.5, -2.5, 1, 0.8);
    return [[ox + 6.2 * s, oy + 2.5 * s, '#7ee8ff'], [ox + 9.7 * s, oy + 2.5 * s, '#7ee8ff']];
  }

  // Borne d'arcade. kind = 'snake' | 'tetris' | 'locked'. Renvoie le point lumineux de l'écran.
  function machine(ctx, ox, oy, s, t, kind, fixed, seed) {
    const b = blocks(ctx, ox, oy, s);
    const neon = {
      snake: '#39ff88', tetris: '#3ee6ff', pizzeria: '#ff8a00', memoire: '#b45cff',
      soleil: '#ffe066', wagonnet: '#ff6b3d', locked: '#ff3df2',
    }[kind] || '#ff3df2';
    const r = rng(seed + Math.floor(t / 90));
    b('rgba(0,0,0,.35)', 1, 15, 14, 1.5);
    b('#2b1640', 2, -8, 12, 24); b('#1c0e2b', 12, -8, 2, 24); b('#3d2259', 2, -8, 1, 24);
    const flick = fixed || r() > 0.25;
    b(flick ? neon : '#333', 2.5, -8, 11, 3.5);
    b('#000', 4, -3, 8, 8);
    if (fixed && kind === 'snake') {
      b('#39ff88', 5, 3, 4, 1); b('#39ff88', 8, 0, 1, 3); b('#39ff88', 8, 0, 3, 1); b('#ffd43b', 6, -1, 1, 1);
    } else if (fixed && kind === 'tetris') {
      b('#ffd43b', 5, 3, 2, 1); b('#3ee6ff', 7, 3, 3, 1); b('#ff3df2', 9, 2, 1, 1); b('#39ff88', 6, 0, 2, 2); b('#ff8a00', 10, 3, 1, 1);
    } else if (fixed && kind === 'pizzeria') {
      b('#e0a050', 5, -2, 6, 6); b('#ffd43b', 6, -1, 4, 4); b('#d63c3c', 6.5, -0.5, 1, 1); b('#d63c3c', 8.5, 1, 1, 1); b('#d63c3c', 7, 2, 1, 1);
    } else if (fixed && kind === 'memoire') {
      b('#b45cff', 5, -2, 2, 3); b('#fff', 8, -2, 2, 3); b('#fff', 5, 2, 2, 3); b('#b45cff', 8, 2, 2, 3); b('#ffd43b', 10.5, 0, 1, 1);
    } else if (fixed && kind === 'soleil') {
      b('#ffe066', 6, -1, 4, 4); b('#ff8a00', 7, 0, 2, 2); b('#ffe066', 7.5, -3, 1, 1); b('#ffe066', 7.5, 4, 1, 1); b('#ffe066', 4, 0.5, 1, 1); b('#ffe066', 11, 0.5, 1, 1);
    } else if (fixed && kind === 'wagonnet') {
      b('#9aa0a8', 4, 3, 8, 1); b('#6b4a2b', 5, 0, 6, 3); b('#333', 5.5, 3, 1.5, 1.5); b('#333', 9, 3, 1.5, 1.5); b('#ffd43b', 7, -1, 2, 1);
    } else {
      for (let i = 0; i < 14; i++) b(r() < 0.15 ? '#a64dff' : r() < 0.5 ? '#666' : '#222', 4 + Math.floor(r() * 8), -3 + Math.floor(r() * 8));
    }
    b('#4a2d6b', 2, 6, 12, 3);
    b('#222', 5, 6.5, 1, 2); b('#e33', 4.6, 5.8, 1.8, 1.4);
    b('#ffd43b', 9, 7, 1.2, 1.2); b('#3ee6ff', 11, 7, 1.2, 1.2);
    b('#1c0e2b', 3, 10, 10, 6);
    b('#ff8a00', 7, 12, 2, 1.5);
    if (!fixed && r() > 0.85) { b('#fff6a0', 13, -2, 1, 1); b('#ffd43b', 14, -3, 1, 1); }
    const glow = fixed ? neon : kind === 'locked' ? '#ff3df2' : '#a64dff';
    return [[ox + 8 * s, oy + 1 * s, glow, fixed ? 2.4 : 1.4]];
  }

  function cassette(ctx, ox, oy, s, t) {
    const bob = Math.sin(t / 250) * 1;
    const b = blocks(ctx, ox, oy + bob * s, s);
    b('rgba(0,0,0,.3)', 4, 13 - bob, 8, 1.5);
    b('#1a1a1a', 3, 5, 10, 7); b('#ffd43b', 4, 6, 8, 2.5);
    b('#eee', 5, 9, 2, 2); b('#eee', 9, 9, 2, 2); b('#555', 7, 9.5, 2, 1);
    if ((t / 300) % 3 < 1) b('#fff', 12, 3, 1, 1);
    return [[ox + 8 * s, oy + 8 * s, '#ffd43b', 1]];
  }

  function sign(ctx, ox, oy, s) {
    const b = blocks(ctx, ox, oy, s);
    b('rgba(0,0,0,.3)', 5, 15, 6, 1.5);
    b('#6b4a2b', 7, 7, 2, 9);
    b('#a0703f', 1, 0, 14, 8); b('#7a5530', 1, 7, 14, 1);
    b('#5e3f22', 3, 2, 10, 1); b('#5e3f22', 3, 4, 7, 1);
  }

  function poster(ctx, ox, oy, s, t, color) {
    const c = color || '#ff3df2';
    const b = blocks(ctx, ox, oy, s);
    b(c, 2, 1, 12, 13); b('#1b1028', 3, 2, 10, 11);
    b('#ffd43b', 4, 3, 8, 2); b('#39ff88', 4, 7, 6, 1); b('#39ff88', 4, 9, 7, 1); b('#3ee6ff', 6, 11, 4, 1);
    return [[ox + 8 * s, oy + 7 * s, c, 0.8]];
  }

  // Les korrigans Elisa (bonnet rouge, lanterne) et Ingrid (bonnet vert, tresses).
  function korrigan(ctx, ox, oy, s, t, who) {
    const elisa = who === 'elisa';
    const HOOD = elisa ? '#d63c3c' : '#3fa83a', HOOD_D = elisa ? '#9c2424' : '#2a7a27';
    const TUNIC = elisa ? '#7a3a8c' : '#d08a2a', EYE = elisa ? '#ffef8a' : '#b6ff8a';
    const hop = Math.max(0, Math.sin(t / 160 + (elisa ? 0 : 2))) * 1.2;
    const sway = Math.sin(t / 300 + (elisa ? 1 : 0)) * 0.6;
    const b = blocks(ctx, ox, oy - hop * s, s);
    blocks(ctx, ox, oy, s)('rgba(0,0,0,.3)', 4.5, 14.5, 7, 1.2);
    b('#4a2a12', 6, 13, 1.6, 2); b('#4a2a12', 8.4, 13, 1.6, 2);
    b(TUNIC, 5, 9, 6, 4.5); b('rgba(0,0,0,.2)', 10, 9, 1, 4.5);
    b('#f2c79a', 5.5, 5, 5, 4.2);
    b('#ff9e9e', 5.8, 7.6, 1, 0.7); b('#ff9e9e', 9.2, 7.6, 1, 0.7);
    b('#1a1a1a', 6.4, 6, 1, 1.4); b('#1a1a1a', 8.6, 6, 1, 1.4);
    b('#fff', 6.4, 6, 0.5, 0.5); b('#fff', 8.6, 6, 0.5, 0.5);
    b(HOOD, 4.5, 3.6, 7, 2.2); b(HOOD_D, 4.5, 5.2, 1, 3); b(HOOD_D, 10.5, 5.2, 1, 3);
    b(HOOD, 5.5 + sway * 0.3, 1.6, 5, 2.2); b(HOOD, 6.5 + sway * 0.6, -0.4, 3, 2.2); b(HOOD, 7.6 + sway, -2, 1.6, 1.8);
    b('#ffd43b', 8 + sway, -2.6, 1, 1);
    const glows = [[ox + 8.5 * s + sway * s, oy - 2.1 * s - hop * s, EYE, 0.35]];
    if (elisa) {
      b('#6b4a2b', 11, 9, 0.6, 2); b('#ffd43b', 10.6, 10.8, 1.6, 1.8);
      glows.push([ox + 11.4 * s, oy + 11.7 * s - hop * s, '#ffd43b', 0.8]);
    } else {
      b('#c8742a', 4.2, 7, 1, 3.5); b('#c8742a', 10.8, 7, 1, 3.5);
      b('#c8742a', 6.8, 8.4, 0.5, 0.5); b('#c8742a', 8.8, 8.4, 0.5, 0.5);
    }
    return glows;
  }

  // Icône d'objet (16 unités), utilisée par le boss et le menu.
  function itemIcon(ctx, id, ox, oy, s) {
    const b = blocks(ctx, ox, oy, s);
    switch (id) {
      case 'rallonge':
        b('#b8901a', 3, 4, 10, 8); b('#ffd43b', 4, 5, 8, 6); b('#b8901a', 6, 7, 4, 2);
        b('#9aa0a8', 12, 6, 3, 4); b('#e8e8e8', 15, 6.5, 1, 1); b('#e8e8e8', 15, 8.5, 1, 1);
        break;
      case 'pizza':
        for (let i = 0; i < 10; i++) b('#ffd43b', 3 + i * 0.5, 3 + i, 10 - i, 1);
        b('#e0a050', 3, 2, 10, 1.5); b('#d63c3c', 6, 5, 1.5, 1.5); b('#d63c3c', 9, 4.5, 1.5, 1.5); b('#d63c3c', 7.5, 8, 1.5, 1.5);
        b('#ff8a00', 11, 10, 2, 3); b('#ffd43b', 11.5, 11, 1, 2);
        break;
      case 'sablier':
        b('#6b4a2b', 3, 1, 10, 2); b('#6b4a2b', 3, 13, 10, 2);
        b('#bfe9ff', 4, 3, 8, 3); b('#bfe9ff', 6, 6, 4, 4); b('#bfe9ff', 4, 10, 8, 3);
        b('#fff6dc', 5, 3.5, 6, 2); b('#fff6dc', 7.5, 6, 1, 4); b('#fff6dc', 5, 11, 6, 2);
        break;
      case 'brique':
        b('#7a2a1d', 1, 4, 14, 9); b('#c8553d', 2, 5, 12, 7); b('#ee9a85', 2, 5, 12, 1);
        b('#7a2a1d', 7.5, 5, 1, 3.5); b('#7a2a1d', 2, 8.5, 12, 0.8); b('#7a2a1d', 4.5, 9.3, 1, 2.7); b('#7a2a1d', 10.5, 9.3, 1, 2.7);
        break;
      case 'lunettes':
        b('#111', 1, 6, 6, 4); b('#111', 9, 6, 6, 4); b('#111', 7, 6.5, 2, 1);
        b('#3a5fd9', 2, 7, 4, 2); b('#3a5fd9', 10, 7, 4, 2); b('#fff', 2.5, 7.2, 1, 0.8); b('#fff', 10.5, 7.2, 1, 0.8);
        break;
      case 'lanterne':
        b('#6b4a2b', 7, 1, 2, 2); b('#6b4a2b', 4, 3, 8, 2); b('#6b4a2b', 4, 13, 8, 2);
        b('#ffd43b', 5, 5, 6, 8); b('#fff6a0', 6.5, 6.5, 3, 5); b('#6b4a2b', 4, 5, 1, 8); b('#6b4a2b', 11, 5, 1, 8);
        break;
      default: break;
    }
  }

  // Glitchon : petit bug violet (ou doré) qui sort des trous dans le combat final.
  function glitchon(ctx, ox, oy, s, t, gold) {
    const b = blocks(ctx, ox, oy, s);
    const body = gold ? '#ffd43b' : '#8a3cff', dark = gold ? '#b8901a' : '#5a1fb0';
    const wig = Math.sin(t / 90) > 0 ? 0.5 : 0;
    b(dark, 5 + wig, 0, 1, 3); b(dark, 10 - wig, 0, 1, 3); b('#39ff88', 4.5 + wig, -1, 2, 1.5); b('#39ff88', 9.5 - wig, -1, 2, 1.5);
    b(body, 3, 3, 10, 9); b(dark, 3, 11, 10, 1); b('rgba(255,255,255,.25)', 4, 4, 3, 1);
    b('#fff', 5, 5, 2.5, 3); b('#fff', 8.5, 5, 2.5, 3); b('#111', 6, 6, 1.2, 1.5); b('#111', 9.5, 6, 1.2, 1.5);
    b('#111', 6.5, 9.5, 3, 0.8); b(dark, 4, 12, 1.5, 2); b(dark, 10.5, 12, 1.5, 2);
  }

  // Visage du Glitch, pour l'écran géant de l'atelier.
  function glitchFace(ctx, ox, oy, s, t, on) {
    const b = blocks(ctx, ox, oy, s);
    const r = rng(7 + Math.floor(t / 70));
    b('#08040e', 0, 0, 48, 14);
    for (let i = 0; i < (on ? 30 : 60); i++) b(r() < 0.5 ? '#1d1428' : '#2a2238', Math.floor(r() * 48), Math.floor(r() * 14));
    if (!on) return [];
    const jx = r() > 0.85 ? 1 : 0;
    b('#a64dff', 17 + jx, 3, 4, 3); b('#a64dff', 27 + jx, 3, 4, 3);
    b('#39ff88', 18 + jx, 4, 2, 1); b('#39ff88', 28 + jx, 4, 2, 1);
    b('#a64dff', 18, 9, 12, 1); b('#a64dff', 17, 8, 1, 1); b('#a64dff', 30, 8, 1, 1);
    for (let i = 0; i < 6; i++) b('#ff3df2', 14 + Math.floor(r() * 20), Math.floor(r() * 14), 3, 0.5);
    return [[ox + 19 * s, oy + 4.5 * s, '#a64dff', 1.6], [ox + 29 * s, oy + 4.5 * s, '#a64dff', 1.6]];
  }

  G.sprites = { T, tiles, player, owl, dog, korrigan, machine, cassette, sign, poster, glitchFace, itemIcon, glitchon, blocks, rng };
})(window.Game);
