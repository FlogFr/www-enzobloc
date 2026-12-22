/* Cœur du jeu : état, sauvegarde, XP, écrans, dialogues, cartes, sons. */
window.Game = window.Game || {};
(function (G) {
  'use strict';

  const SAVE_KEY = 'fabrique-minuit-save';
  const $ = (id) => document.getElementById(id);
  G.$ = $;
  G.minigames = {};
  G.handler = null; // reçoit les appuis quand ni dialogue ni carte ne sont ouverts

  // ---------- État + sauvegarde ----------
  function freshState() {
    return {
      xp: 0, night: 1, flags: {}, best: {}, wins: {}, fails: {}, items: [], cassettes: [],
      pos: null, muted: false, playTime: 0,
    };
  }
  G.state = freshState();

  G.save = function () {
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(G.state)); } catch (e) { /* stockage bloqué */ }
  };
  G.load = function () {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return false;
      G.state = Object.assign(freshState(), JSON.parse(raw));
      return true;
    } catch (e) { return false; }
  };
  G.hasSave = function () {
    try { return !!localStorage.getItem(SAVE_KEY); } catch (e) { return false; }
  };
  G.reset = function () {
    const muted = G.state.muted;
    G.state = freshState();
    G.state.muted = muted;
    try { localStorage.removeItem(SAVE_KEY); } catch (e) { /* rien */ }
  };
  G.flag = (name) => !!G.state.flags[name];
  G.setFlag = function (name) { G.state.flags[name] = true; G.save(); };
  G.hasItem = (id) => G.state.items.includes(id);
  G.fixedCount = () => Object.keys(G.minigames).filter((id) => id !== 'boss' && G.state.wins[id]).length;

  // Difficulté adaptative : après 2 échecs de suite, niveau d'aide 1 ; après 4, niveau 2.
  G.assist = (id) => Math.min(2, Math.floor((G.state.fails[id] || 0) / 2));

  // Change de nuit (jamais en arrière). Renvoie true si la nuit a changé.
  G.setNight = function (n) {
    if (n <= G.state.night) return false;
    G.state.night = n;
    G.save();
    G.updateHud();
    return true;
  };

  G.formatTime = function (sec) {
    const m = Math.floor(sec / 60), s = sec % 60;
    return m + ' min ' + String(s).padStart(2, '0') + ' s';
  };

  // Temps de jeu (hors écran titre, onglet visible) + sauvegarde quand on quitte la page.
  setInterval(() => { if (G.screen !== 'title' && !document.hidden) G.state.playTime += 1; }, 1000);
  document.addEventListener('visibilitychange', () => { if (document.hidden && G.screen !== 'title') G.save(); });
  window.addEventListener('pagehide', () => { if (G.screen !== 'title') G.save(); });

  // ---------- XP et niveaux ----------
  // XP totale pour atteindre le niveau n : 0, 100, 250, 450, 700, 1000, 1350...
  G.xpFor = (n) => 25 * (n - 1) * (n + 2);
  G.level = function () {
    let n = 1;
    while (G.state.xp >= G.xpFor(n + 1)) n++;
    return n;
  };
  G.addXp = function (amount) {
    const before = G.level();
    G.state.xp += Math.max(0, Math.round(amount));
    const after = G.level();
    G.save();
    G.updateHud();
    return { leveled: after > before, level: after };
  };

  G.updateHud = function () {
    const lvl = G.level();
    const lo = G.xpFor(lvl), hi = G.xpFor(lvl + 1);
    $('hud-level').textContent = lvl;
    $('hud-xp-fill').style.width = Math.min(100, ((G.state.xp - lo) / (hi - lo)) * 100) + '%';
    $('hud-xp-text').textContent = (G.state.xp - lo) + ' / ' + (hi - lo) + ' XP';
    $('hud-night').textContent = 'NUIT ' + G.state.night;
  };

  // ---------- Écrans ----------
  G.screen = 'title';
  G.showScreen = function (name) {
    G.screen = name;
    document.querySelectorAll('.screen').forEach((s) => s.classList.toggle('active', s.id === 'screen-' + name));
    $('controls').classList.toggle('hidden', name === 'title');
    if (name === 'world') G.updateHud();
    window.dispatchEvent(new Event('resize'));
  };

  // Ajuste un canvas à sa taille affichée (net sur écran Retina).
  G.fitCanvas = function (canvas) {
    const dpr = Math.min(window.devicePixelRatio || 1, 3);
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.imageSmoothingEnabled = false;
    return { ctx, w, h, dpr };
  };

  // ---------- Toasts ----------
  G.toast = function (text, cls) {
    const el = document.createElement('div');
    el.className = 'toast' + (cls ? ' ' + cls : '');
    el.textContent = text;
    $('toasts').appendChild(el);
    setTimeout(() => el.remove(), 2900);
  };

  // ---------- Sons (synthé WebAudio, aucun fichier) ----------
  let audio = null;
  const SFX = {
    blip: [[880, 0.025, 'square', 0.025]],
    select: [[740, 0.05], [988, 0.07]],
    deny: [[160, 0.12], [120, 0.18]],
    open: [[220, 0.08], [330, 0.08], [440, 0.14]],
    eat: [[660, 0.05], [990, 0.07]],
    bonus: [[880, 0.05], [1175, 0.05], [1568, 0.1]],
    turn: [[420, 0.02, 'triangle', 0.04]],
    rotate: [[520, 0.03, 'triangle', 0.05]],
    drop: [[140, 0.08, 'triangle', 0.09]],
    line: [[700, 0.05], [900, 0.05], [1200, 0.12]],
    tape: [[440, 0.08], [554, 0.08], [659, 0.16]],
    win: [[523, 0.1], [659, 0.1], [784, 0.1], [1046, 0.3]],
    lose: [[300, 0.15, 'sawtooth'], [220, 0.15, 'sawtooth'], [150, 0.35, 'sawtooth']],
    level: [[523, 0.08], [659, 0.08], [784, 0.08], [1046, 0.08], [1568, 0.35]],
    glitch: [[90, 0.06, 'sawtooth'], [1800, 0.03], [70, 0.08, 'sawtooth'], [2400, 0.03]],
    item: [[660, 0.08], [880, 0.08], [1320, 0.08], [1760, 0.25]],
    hit: [[220, 0.05, 'square', 0.08], [110, 0.05, 'square', 0.06]],
    tick: [[1100, 0.02, 'square', 0.03]],
    alarm: [[880, 0.12], [620, 0.16]],
    crash: [[120, 0.1, 'sawtooth', 0.09], [70, 0.3, 'sawtooth', 0.09]],
    serve: [[523, 0.05], [784, 0.09]],
    flip: [[620, 0.03, 'triangle', 0.05]],
    angry: [[180, 0.1, 'sawtooth'], [150, 0.15, 'sawtooth']],
    power: [[300, 0.06], [600, 0.06], [1200, 0.06], [2400, 0.15]],
  };
  G.sfx = function (name) {
    if (G.state.muted || !SFX[name]) return;
    try {
      if (!audio) audio = new (window.AudioContext || window.webkitAudioContext)();
      if (audio.state === 'suspended') audio.resume();
      let t = audio.currentTime;
      for (const [freq, dur, type, vol] of SFX[name]) {
        const osc = audio.createOscillator(), gain = audio.createGain();
        osc.type = type || 'square';
        osc.frequency.value = freq;
        gain.gain.setValueAtTime(vol || 0.06, t);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
        osc.connect(gain).connect(audio.destination);
        osc.start(t);
        osc.stop(t + dur + 0.02);
        t += dur * 0.9;
      }
    } catch (e) { /* pas de son, tant pis */ }
  };

  // ---------- Dialogues ----------
  // Une réplique = [qui, texte]. Les personnages sont décrits dans story.js (G.SPEAKERS).
  const dlg = { active: false, lines: [], i: 0, text: '', shown: 0, timer: null, resolve: null, choices: null };

  function showLine() {
    const [who, text] = dlg.lines[dlg.i];
    const sp = (G.SPEAKERS && G.SPEAKERS[who]) || { name: who };
    const name = $('dialog-name'), body = $('dialog-text');
    name.textContent = sp.name || '';
    name.style.color = sp.color || '';
    body.className = 'dialog-text' + (sp.style ? ' ' + sp.style : '');
    dlg.text = typeof text === 'function' ? text() : text;
    dlg.shown = 0;
    body.textContent = '';
    $('dialog-next').classList.add('hidden');
    if (sp.style === 'glitch') G.sfx('glitch');
    clearInterval(dlg.timer);
    dlg.timer = setInterval(() => {
      dlg.shown += 1;
      body.textContent = dlg.text.slice(0, dlg.shown);
      if (dlg.shown % 3 === 0) G.sfx('blip');
      if (dlg.shown >= dlg.text.length) finishTyping();
    }, 28);
  }
  function finishTyping() {
    clearInterval(dlg.timer);
    dlg.shown = dlg.text.length;
    $('dialog-text').textContent = dlg.text;
    const last = dlg.i === dlg.lines.length - 1;
    if (last && dlg.choices) renderChoices();
    else $('dialog-next').classList.remove('hidden');
  }
  function renderChoices() {
    const box = $('dialog-choices');
    box.innerHTML = '';
    dlg.choices.forEach((label, idx) => {
      const b = document.createElement('button');
      b.className = 'pix-btn small' + (idx === 0 ? ' primary' : '');
      b.textContent = (idx === 0 ? 'A : ' : 'B : ') + label;
      b.addEventListener('click', (e) => { e.stopPropagation(); closeDialog(idx); });
      box.appendChild(b);
    });
  }
  function closeDialog(value) {
    clearInterval(dlg.timer);
    dlg.active = false;
    $('dialog').classList.add('hidden');
    $('dialog-choices').innerHTML = '';
    const r = dlg.resolve;
    dlg.resolve = null;
    if (dlg.choices) G.sfx(value === 0 ? 'select' : 'blip');
    if (r) r(value);
  }
  function advanceDialog() {
    if (dlg.shown < dlg.text.length) return finishTyping();
    if (dlg.i === dlg.lines.length - 1 && dlg.choices) return; // attend un choix
    dlg.i += 1;
    if (dlg.i >= dlg.lines.length) closeDialog(0);
    else showLine();
  }
  const waitingChoice = () => dlg.choices && dlg.i === dlg.lines.length - 1 && dlg.shown >= dlg.text.length;
  function dialogPress(action) {
    if (waitingChoice()) {
      if (action === 'a') closeDialog(0);
      else if (action === 'b') closeDialog(dlg.choices.length - 1);
      return;
    }
    if (action === 'a' || action === 'b') advanceDialog();
  }

  // Affiche des répliques. Résout quand le joueur a tout lu.
  G.say = function (lines, choices) {
    return new Promise((resolve) => {
      if (!lines || !lines.length) return resolve(0);
      dlg.active = true;
      dlg.lines = lines;
      dlg.i = 0;
      dlg.choices = choices || null;
      dlg.resolve = resolve;
      $('dialog-choices').innerHTML = '';
      $('dialog').classList.remove('hidden');
      showLine();
    });
  };
  // Pose une question. Résout avec l'index du choix (0 = A, dernier = B).
  G.ask = (lines, choices) => G.say(lines, choices);
  G.dialogOpen = () => dlg.active;

  // ---------- Cartes plein écran ----------
  const card = { open: false, resolve: null, buttons: [] };
  G.card = function ({ title, body, buttons, night }) {
    return new Promise((resolve) => {
      card.open = true;
      card.openedAt = performance.now();
      card.resolve = resolve;
      card.buttons = buttons && buttons.length ? buttons : [{ label: 'OK', value: true, cls: 'primary' }];
      $('card').classList.toggle('night', !!night);
      $('card-title').textContent = title || '';
      $('card-body').innerHTML = body || '';
      const box = $('card-buttons');
      box.innerHTML = '';
      card.buttons.forEach((b, idx) => {
        const el = document.createElement('button');
        el.className = 'pix-btn' + (b.cls ? ' ' + b.cls : '');
        el.textContent = b.label;
        el.addEventListener('click', () => closeCard(idx));
        box.appendChild(el);
      });
      $('card').classList.remove('hidden');
    });
  };
  function closeCard(idx) {
    if (!card.open) return;
    card.open = false;
    $('card').classList.add('hidden');
    G.sfx('select');
    const r = card.resolve;
    card.resolve = null;
    r(card.buttons[idx].value);
  }
  G.cardOpen = () => card.open;
  G.nightCard = (n) => G.card({ title: 'NUIT ' + n, body: '00:00\nLa Fabrique de Minuit', night: true, buttons: [{ label: 'Continuer', cls: 'primary', value: true }] });

  // ---------- Routage des appuis ----------
  G.press = function (action) {
    if (card.open) {
      if (performance.now() - card.openedAt < 600) return; // évite de fermer par un appui de jeu
      if (action === 'a') closeCard(0);
      else if (action === 'b') closeCard(card.buttons.length - 1);
      return;
    }
    if (dlg.active) return dialogPress(action);
    if (G.handler) G.handler(action);
  };
  document.addEventListener('DOMContentLoaded', () => {
    $('dialog').addEventListener('click', () => { if (dlg.active && !waitingChoice()) dialogPress('a'); });
  });

  // ---------- Mini-jeux ----------
  function runOnce(mg, assist) {
    return new Promise((resolve) => {
      let done = false;
      const canvas = $('game-canvas');
      const listeners = [];
      const api = {
        canvas,
        assist,                                   // 0 = normal, 1 = plus facile, 2 = encore plus facile
        setHud: (html) => { $('game-hud').innerHTML = html; },
        // Écoute le doigt / la souris sur le canvas, en coordonnées CSS du canvas.
        on(type, fn) {
          const h = (e) => {
            const r = canvas.getBoundingClientRect();
            fn(e.clientX - r.left, e.clientY - r.top, e);
          };
          canvas.addEventListener(type, h);
          listeners.push([type, h]);
        },
        end(result) {
          if (done) return;
          done = true;
          mg.stop();
          listeners.forEach(([type, h]) => canvas.removeEventListener(type, h));
          G.handler = null;
          G.quitGame = null;
          G.currentGame = null;
          resolve(result);
        },
      };
      G.quitGame = () => api.end({ won: false, quit: true, score: 0 });
      G.currentGame = mg;
      mg.start(api);
    });
  }

  // Pour les tests : fait gagner le mini-jeu en cours (toutes les boucles suivent phase/phaseT).
  G.debugWin = function () {
    const st = G.currentGame && G.currentGame.debug && G.currentGame.debug();
    if (st) { st.phase = 'won'; st.phaseT = 0; }
  };

  function pick(list) { return list[Math.floor(Math.random() * list.length)]; }

  // Lance un mini-jeu (avec Rejouer). Résout avec { firstWin, won } au retour dans le monde.
  G.playMinigame = async function (id) {
    const mg = G.minigames[id];
    let firstWin = false, wonOnce = false;
    G.showScreen('game');
    $('game-title').textContent = mg.title;
    $('game-hud').textContent = '';
    const help = (a) => (a > 0 ? '<span class="assist">★ Mode plus facile activé ★</span>' : '');
    let again = await G.card({
      title: mg.title,
      body: mg.goal + help(G.assist(id)),
      buttons: [{ label: 'Jouer !', cls: 'primary', value: true }, { label: 'Retour', value: false }],
    });
    while (again) {
      const assistBefore = G.assist(id);
      const result = await runOnce(mg, assistBefore);
      if (result.quit) {
        again = await G.card({
          title: 'Partie arrêtée',
          body: 'Tu peux réessayer quand tu veux !',
          buttons: [{ label: 'Réessayer', cls: 'primary', value: true }, { label: 'Retour au monde', value: false }],
        });
        continue;
      }
      let xp = mg.xp(result);
      const first = result.won && !G.state.wins[id];
      if (result.won) {
        xp += 30 + (first ? 70 : 0);
        G.state.wins[id] = (G.state.wins[id] || 0) + 1;
        G.state.fails[id] = 0;
        wonOnce = true;
      } else {
        G.state.fails[id] = (G.state.fails[id] || 0) + 1;
      }
      if (first) firstWin = true;
      const newItem = first && mg.item && !G.hasItem(mg.item) ? mg.item : null;
      if (newItem) G.state.items.push(newItem);
      const best = G.state.best[id] || 0;
      const record = result.score > best;
      if (record) G.state.best[id] = result.score;
      const lv = G.addXp(xp);
      G.sfx(result.won ? 'win' : 'lose');
      if (newItem) setTimeout(() => G.sfx('item'), 600);
      if (lv.leveled) setTimeout(() => G.sfx('level'), 1100);

      let body = '';
      if (!result.won) body += '<span class="funny">' + pick((G.STORY.deaths && G.STORY.deaths[id]) || ['Raté !']) + '</span>';
      body += mg.summary(result);
      if (record && best > 0) body += '\n★ Nouveau record ! ★';
      if (xp > 0) body += '<span class="big xp">+' + xp + ' XP</span>';
      if (first) body += '(bonus première victoire inclus)';
      if (newItem) {
        const it = G.ITEMS[newItem];
        body += '<span class="item">OBJET GAGNÉ : ' + it.name + '</span>' + it.desc;
      }
      if (lv.leveled) body += '<span class="lvl">NIVEAU ' + lv.level + ' !</span>';
      if (!result.won && G.assist(id) > assistBefore) body += '<span class="assist">Le jeu sera un peu plus facile la prochaine fois !</span>';
      again = await G.card({
        title: result.won ? 'VICTOIRE !' : 'OUPS !',
        body,
        buttons: result.won && mg.once
          ? [{ label: 'Continuer', cls: 'primary', value: false }]
          : result.won
          ? [{ label: 'Retour au monde', cls: 'primary', value: false }, { label: 'Rejouer', value: true }]
          : [{ label: 'Réessayer', cls: 'primary', value: true }, { label: 'Retour au monde', value: false }],
      });
    }
    G.showScreen('world');
    return { firstWin, won: wonOnce };
  };
})(window.Game);
