/* Démarrage : écran titre animé, prologue, menu pause. Toujours chargé en dernier. */
(function (G) {
  'use strict';

  const $ = G.$;

  // ---------- Fond animé de l'écran titre ----------
  function titleLoop(now) {
    requestAnimationFrame(titleLoop);
    if (G.screen !== 'title') return;
    const { ctx, w, h } = G.fitCanvas($('title-canvas'));
    const ts = 48;
    const tiles = G.sprites.tiles;
    for (let y = 0; y * ts < h; y++) {
      for (let x = 0; x * ts < w; x++) {
        const bottom = (y + 1) * ts > h - ts * 2;
        ctx.drawImage(bottom ? tiles.grass : (y % 3 === 2 ? tiles.wallFront : tiles.wallTop), x * ts, y * ts, ts, ts);
      }
    }
    ctx.fillStyle = 'rgba(4,2,10,.72)';
    ctx.fillRect(0, 0, w, h);
    // Blocs qui tombent doucement.
    const list = [tiles.crate, tiles.planks, tiles.ore, tiles.checker, tiles.tree];
    for (let i = 0; i < 9; i++) {
      const speed = 18 + (i * 7) % 20;
      const y = ((now / 1000) * speed + i * 137) % (h + ts) - ts;
      const x = ((i * 97) % Math.max(1, w - 32));
      ctx.globalAlpha = 0.35;
      ctx.drawImage(list[i % list.length], x, y, 32, 32);
    }
    ctx.globalAlpha = 1;
    // Des yeux qui clignent dans le noir...
    [[0.15, 0.2, '#ffd43b', 0], [0.82, 0.32, '#7ee8ff', 1700], [0.7, 0.8, '#a64dff', 3100]].forEach(([fx, fy, color, off]) => {
      if ((now + off) % 4200 < 160) return;
      const ex = fx * w, ey = fy * h;
      ctx.shadowColor = color;
      ctx.shadowBlur = 12;
      ctx.fillStyle = color;
      ctx.fillRect(ex, ey, 6, 6);
      ctx.fillRect(ex + 16, ey, 6, 6);
      ctx.shadowBlur = 0;
    });
  }

  // Bouton Continuer + résumé de la partie enregistrée dans ce navigateur.
  function refreshTitle() {
    const has = G.hasSave();
    $('btn-continue').classList.toggle('hidden', !has);
    $('save-info').classList.toggle('hidden', !has);
    if (!has) return;
    G.load();
    const st = G.state;
    $('save-info').textContent = (G.flag('bossWin') ? 'Fabrique sauvée !' : 'Nuit ' + st.night)
      + ' · Niveau ' + G.level() + ' · ' + G.fixedCount() + '/6 bornes · ' + Math.floor(st.playTime / 60) + ' min';
  }

  // ---------- Prologue ----------
  async function prologue() {
    const pages = G.STORY.prologue;
    for (let i = 0; i < pages.length; i++) {
      const lastPage = i === pages.length - 1;
      await G.card({
        title: i === 0 ? 'La Fabrique de Minuit' : '',
        body: pages[i],
        buttons: [{ label: lastPage ? 'Commencer' : 'Suite ►', cls: 'primary', value: true }],
      });
    }
    await G.nightCard(1);
  }

  async function newGame() {
    if (G.hasSave()) {
      const ok = await G.card({
        title: 'Nouvelle partie ?',
        body: 'Ta partie en cours sera effacée.',
        buttons: [{ label: 'Oui, recommencer', cls: 'danger', value: true }, { label: 'Non', value: false }],
      });
      if (!ok) return;
    }
    G.reset();
    G.save();
    G.sfx('select');
    await prologue();
    G.world.enter();
  }

  async function continueGame() {
    G.load();
    G.sfx('select');
    G.world.enter();
  }

  // ---------- Menu pause ----------
  async function openMenu() {
    if (G.dialogOpen() || G.cardOpen()) return;
    const st = G.state;
    const row = (k, v) => '<div class="stat"><span>' + k + '</span><span>' + v + '</span></div>';
    const riddles = G.STORY.riddles.filter((_, i) => G.flag('riddle' + i)).length;
    const records = ['snake', 'pizzeria', 'memoire', 'tetris', 'soleil', 'wagonnet']
      .filter((id) => st.best[id]).map((id) => row(G.minigames[id].title, st.best[id])).join('');
    const body = row('Niveau', G.level() + ' (' + st.xp + ' XP)')
      + row('Temps de jeu', G.formatTime(st.playTime))
      + row('Bornes réparées', G.fixedCount() + ' / 6')
      + row('Objets', st.items.length ? st.items.map((id) => G.ITEMS[id].name).join(', ') : 'aucun')
      + row('Cassettes', st.cassettes.length + ' / ' + G.STORY.cassetteCount)
      + row('Nœud papillon', G.flag('bowReturned') ? 'rendu' : G.flag('bow') ? 'trouvé' : '?')
      + row('Devinettes', riddles + ' / 3')
      + (records ? '\n<b>Records</b>' + records : '');
    const choice = await G.card({
      title: 'PAUSE',
      body,
      buttons: [
        { label: 'Reprendre', cls: 'primary', value: 'resume' },
        { label: 'Son : ' + (st.muted ? 'NON' : 'OUI'), value: 'sound' },
        { label: 'Le Livre de la Fabrique', value: 'book' },
        { label: 'Écran titre', value: 'title' },
        { label: 'Effacer la partie', cls: 'danger', value: 'erase' },
      ],
    });
    if (choice === 'sound') {
      st.muted = !st.muted;
      G.save();
      return openMenu();
    }
    if (choice === 'book') {
      G.save();
      window.location.href = 'livre.html';
    }
    if (choice === 'title') {
      G.save();
      refreshTitle();
      G.showScreen('title');
    }
    if (choice === 'erase') {
      const ok = await G.card({
        title: 'Tout effacer ?',
        body: 'Niveau, XP, cassettes et records seront perdus.',
        buttons: [{ label: 'Oui, effacer', cls: 'danger', value: true }, { label: 'Non', value: false }],
      });
      if (ok) {
        G.reset();
        refreshTitle();
        G.showScreen('title');
      }
    }
  }

  // ---------- Démarrage ----------
  document.addEventListener('DOMContentLoaded', () => {
    G.load();
    G.world.init();
    refreshTitle();
    $('btn-new').addEventListener('click', newGame);
    $('btn-continue').addEventListener('click', continueGame);
    $('btn-menu').addEventListener('click', openMenu);
    $('btn-quit').addEventListener('click', () => { if (G.quitGame && !G.cardOpen()) G.quitGame(); });
    requestAnimationFrame(titleLoop);
  });
})(window.Game);
