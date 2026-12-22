# Recettes : faire un changement courant

Chaque recette liste **tous les endroits à toucher**, dans l'ordre. Pour comprendre le
fonctionnement, voir [architecture.md](architecture.md). Pour les coordonnées et les flags,
voir [histoire-et-carte.md](histoire-et-carte.md).

## Sommaire

1. [Changer un texte](#changer-un-texte)
2. [Ajouter une étape d'histoire](#ajouter-une-étape-dhistoire)
3. [Ajouter un personnage, un panneau ou un objet](#ajouter-un-personnage-un-panneau-ou-un-objet)
4. [Modifier la carte ou ajouter une pièce](#modifier-la-carte-ou-ajouter-une-pièce)
5. [Ajouter une texture de tuile](#ajouter-une-texture-de-tuile)
6. [Ajouter un mini-jeu](#ajouter-un-mini-jeu)
7. [Régler la difficulté](#régler-la-difficulté)
8. [Ajouter un son ou un champ sauvegardé](#ajouter-un-son-ou-un-champ-sauvegardé)
9. [Tester](#tester)
10. [Publier](#publier)

---

## Changer un texte

1. Chercher la phrase : `grep -rn "début de la phrase" js/`.
2. Presque tout est dans `js/story.js` (table des clés dans
   [histoire-et-carte.md](histoire-et-carte.md#où-sont-les-textes-jsstoryjs)).
3. Garder des phrases courtes (≤ 2 lignes dans la boîte de dialogue à 375 px), en français
   simple, ton gentil-mystérieux. Échapper les apostrophes : `'C\'est'`.

## Ajouter une étape d'histoire

1. Choisir un nom de flag (ex. `metRobot`) et l'ajouter au tableau « Progression »
   de [histoire-et-carte.md](histoire-et-carte.md).
2. Écrire les répliques dans `js/story.js`.
3. Déclencher dans `world.js`, dans `interact(e)` (ou à l'arrivée sur une case dans
   `update()`), à l'intérieur d'une séquence `run()` :
   ```js
   if (!G.flag('metRobot')) { await G.say(S.robotMeet); G.setFlag('metRobot'); }
   ```
4. Mettre à jour `objective()` (`world.js`), `S.owl()` et, si besoin, `S.dog()`. Ces fonctions
   testent les flags **du plus avancé au moins avancé** : insérer au bon rang.
5. Changement de nuit ? `G.state.night = Math.max(G.state.night, n); G.save(); G.updateHud(); await G.nightCard(n);`
6. Une zone doit s'allumer ? Ajouter la condition dans `ambient()` (`world.js`).

## Ajouter un personnage, un panneau ou un objet

1. **Dessin** (si nouveau type) : une fonction dans `js/sprites.js` sur le modèle de `owl()` :
   ```js
   function robot(ctx, ox, oy, s, t) {
     const b = blocks(ctx, ox, oy, s);          // b(couleur, x, y, w, h) en unités (16 = 1 case)
     b('rgba(0,0,0,.3)', 3, 15, 10, 1.5);       // ombre
     b('#9aa0a8', 4, -2, 8, 17);                // corps (y négatif = dépasse au-dessus)
     b('#39ff88', 5, 1, 2, 2); b('#39ff88', 9, 1, 2, 2);
     return [[ox + 6 * s, oy + 2 * s, '#39ff88'], [ox + 10 * s, oy + 2 * s, '#39ff88']]; // yeux lumineux
   }
   ```
   L'ajouter à l'export `G.sprites = { ... }`.
2. **Placement** : une ligne dans `ENTITIES` (`world.js`), sur une case libre et accessible :
   `{ id: 'robot', type: 'robot', x: 20, y: 15, solid: true, label: 'Parler' },`
3. **Affichage** : un `case 'robot':` dans `drawEntity()`.
4. **Action** : un `case 'robot':` dans `interact()`.
   - Panneau ou affiche : pas besoin de nouveau type. Utiliser `type: 'sign'` (sur le sol) ou
     `type: 'poster'` (sur un mur), avec `text: 'cle'`, et ajouter `S.signs.cle` dans `story.js`.
   - Objet invisible qu'on peut « regarder » : `type: 'info'` + `text`.
   - Nouvelle cassette : `{ id: 'c6', type: 'cassette', n: 6, x, y, label: 'Écouter' }`, ajouter
     `S.cassettes[6]` et passer `S.cassetteCount` à 6.
5. Vérifier qu'il ne bloque aucun passage (voir le plan ASCII).

## Modifier la carte ou ajouter une pièce

1. Modifier `MAP_SRC` dans `world.js`. **Chaque ligne fait 32 caractères.** Pour agrandir
   la carte, toutes les lignes doivent garder la même longueur (`W` et `H` sont déduits).
2. Les décors posés par-dessus (tables, caisses…) sont dans `buildMap()` via `put()`.
3. Nouvelle zone éclairée : ajouter un cas dans `zoneAt()` **et** dans `ambient()`.
4. Nouvelle porte à niveau (ex. lettre `G`, niveau 5) :
   - la lettre dans `MAP_SRC` ;
   - `DOOR_LEVEL` : `G: 5` ;
   - `WALLISH` : ajouter `'G'` ;
   - `isDoor()` : ajouter `ch === 'G'` ;
   - `doorOpen()` : `(ch === 'G' && G.flag('doorG'))` ;
   - `doorInteract()` : poser `doorG` (aujourd'hui : `ch === 'D' ? 'doorD' : 'doorE'`) ;
   - `drawDoor()` : choisir la texture du sol de la porte.
5. Ouvrir la porte `F` (chapitre 2) : ajouter `F` dans `doorOpen()` / `doorInteract()` et
   retirer son traitement spécial (`S.doorSealed`).
6. Régénérer le plan ASCII de [histoire-et-carte.md](histoire-et-carte.md) avec le script de la
   section [Tester](#tester).

## Ajouter une texture de tuile

1. Dans `sprites.js`, ajouter une entrée à `tiles` :
   ```js
   lava: tile(59, (x, r) => noise(x, r, ['#ff6a00', '#ff8a00', '#e04a00', '#ffb000'])),
   ```
   (`tile(graine, dessin)` ; aides : `noise`, `bricks`, `planks`, `dot`.)
2. Choisir une lettre libre, l'ajouter dans `tileImage()` (`world.js`).
3. Bloquante ? L'ajouter à `SOLID`. Si c'est un mur, l'ajouter aussi à `WALLISH`.
4. Mettre à jour la légende de [histoire-et-carte.md](histoire-et-carte.md).

## Ajouter un mini-jeu

1. Créer `js/monjeu.js` à partir de ce squelette (même structure que `snake.js`) :
   ```js
   /* Mini-jeu 3 : « Nom du jeu » (genre). Objectif en une phrase. */
   (function (G) {
     'use strict';

     const GOAL = 10;
     let api = null, st = null, raf = 0, last = 0;

     function reset() {
       st = { score: 0, phase: 'ready', phaseT: 0 };
       hud();
     }
     function hud() { api.setHud('SCORE ' + st.score + '/' + GOAL); }

     function onPress(action) {
       if (!st || st.phase !== 'play') return;
       // action : 'up' | 'down' | 'left' | 'right' | 'a' | 'b' | 'tap'
     }

     function loop(now) {
       raf = requestAnimationFrame(loop);
       const dt = Math.min(0.05, (now - last) / 1000 || 0);
       last = now;
       st.phaseT += dt;
       if (st.phase === 'ready' && st.phaseT > 1.1) st.phase = 'play';
       if (st.phase === 'play') {
         // logique ; à la fin : st.phase = 'won' ou 'dead'; st.phaseT = 0;
       }
       render(now);
       if ((st.phase === 'won' || st.phase === 'dead') && st.phaseT > 1.2) {
         api.end({ won: st.phase === 'won', score: st.score });
       }
     }

     function render(now) {
       const { ctx, w, h } = G.fitCanvas(api.canvas);
       ctx.fillStyle = '#0b0614';
       ctx.fillRect(0, 0, w, h);
       // dessin ; bannière 'PRÊT ?' / victoire / défaite comme dans snake.js
     }

     G.minigames.monjeu = {
       title: 'Nom du jeu',
       goal: 'Règles en HTML.\n\n<b style="color:#39ff88">Objectif !</b>\n\nCommandes.',
       start(a) {
         api = a;
         reset();
         G.handler = onPress;
         last = performance.now();
         raf = requestAnimationFrame(loop);
       },
       stop() { cancelAnimationFrame(raf); },
       debug: () => st, // pour tester depuis la console
       xp: (r) => r.score * 5,
       summary: (r) => 'Score : ' + r.score + ' / ' + GOAL,
     };
   })(window.Game);
   ```
2. `index.html` : `<script src="js/monjeu.js"></script>` **avant** `js/main.js`.
3. `sprites.js`, fonction `machine()` : ajouter la couleur néon dans
   `{ snake: ..., tetris: ..., locked: ... }` et une petite image d'écran quand la borne est
   réparée (`fixed && kind === 'monjeu'`).
4. `world.js` :
   - `ENTITIES` : `{ id: 'monjeu', type: 'machine', game: 'monjeu', x, y, solid: true, label: 'Jouer' }` ;
   - `interact()`, `case 'machine'` : une branche
     `playMachine(e, S.monjeuLook, 'Nom du jeu', S.monjeuWin, 'monjeuWin', nuit)` ;
   - `objective()` et, si une zone s'allume, `ambient()`.
5. `story.js` : `S.monjeuLook` et `S.monjeuWin`, plus les répliques du hibou dans `S.owl()`.
6. `main.js`, `openMenu()` : ajouter l'id dans la liste des bornes réparées (`['snake', 'tetris']`),
   le total (`/ 2`) et une ligne « Record ».
7. Mettre à jour `CLAUDE.md` (structure) et [histoire-et-carte.md](histoire-et-carte.md).
8. Le jouer jusqu'à la victoire **et** jusqu'à la défaite, au doigt, en 375 px.

## Régler la difficulté

| Réglage | Où | Valeur actuelle |
|---|---|---|
| Snake : objectif | `snake.js` `GOAL` | 10 cubes |
| Snake : grille, pierres | `COLS`, `ROWS`, `ROCKS` | 13 × 15, 3 pierres |
| Snake : vitesse | `reset()` `interval`, `step()` | 220 ms, −9 ms par cube, minimum 120 ms |
| Snake : cube doré | `step()` | tous les 4 cubes, 6 s, +25 points |
| Tetris : objectif | `tetris.js` `GOAL` | 5 lignes |
| Tetris : plateau | `COLS`, `ROWS` | 10 × 18 |
| Tetris : chute | `loop()` | `max(140, 750 − 60 × lignes)` ms, 45 ms en descente rapide |
| Tetris : répétition ◄ ► | `loop()` | après 170 ms, puis toutes les 55 ms |
| Tetris : mur cassé de départ | `reset()` | 2 rangées avec un trou chacune |
| Tetris : points | `POINTS` | 0 / 100 / 300 / 500 / 800 |
| XP de victoire | `core.js` `playMinigame` | +30, +50 la première fois |
| XP cassettes / finale | `world.js` `pickCassette` / `finale` | +20 (+100 les 5) / +150 |
| Courbe des niveaux | `core.js` `G.xpFor` | `25 × (n−1) × (n+2)` |
| Niveau des portes | `world.js` `DOOR_LEVEL` | D 2, E 4, F 6 |
| Vitesse de marche | `world.js` `STEP_TIME` | 0,16 s par case |
| Lampe torche | `world.js` `lightAt` | halo 3,3 cases, faisceau 7,5 cases |

## Ajouter un son ou un champ sauvegardé

- **Son** : ajouter une entrée à `SFX` dans `core.js`, par exemple
  `boing: [[300, 0.06], [200, 0.1, 'triangle']]` (`[fréquence Hz, durée s, type, volume]`),
  puis `G.sfx('boing')`.
- **Champ sauvegardé** : l'ajouter dans `freshState()` (`core.js`) avec sa valeur par défaut.
  Les anciennes sauvegardes la reçoivent automatiquement. Pour un objet imbriqué, la fusion est
  **superficielle** : un objet manquant est créé, mais un objet existant n'est pas complété.

## Tester

### Lancer en local

```bash
python3 -m http.server 8000
```

Puis ouvrir `http://localhost:8000`. Avec Claude Code, `preview_start` avec le nom `fabrique`
(défini dans `.claude/launch.json`, port 8000). Tester en vue **mobile 375 × 812**, puis en
paysage **812 × 375**.

Vérification de syntaxe rapide :

```bash
for f in js/*.js; do node --check "$f" || echo "ERREUR $f"; done
```

### Si le jeu semble figé pendant un test automatique

Quand le panneau du navigateur est masqué, `requestAnimationFrame` ne tourne plus. Après
**chaque rechargement**, coller dans la console :

```js
window.requestAnimationFrame = (cb) => setTimeout(() => cb(performance.now()), 16);
window.cancelAnimationFrame = (id) => clearTimeout(id);
Game.world.init(); // relance la boucle du monde ; les mini-jeux suivent au prochain start()
```

### Piloter le jeu depuis la console

```js
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const go = async (dir, n) => { for (let i = 0; i < n; i++) { Game.press(dir); await wait(200); } };
const skipDialog = async () => { for (let i = 0; i < 40 && Game.dialogOpen(); i++) { Game.press('a'); await wait(60); } };
const clickCard = (i = 0) => document.querySelectorAll('#card-buttons button')[i]?.click();

document.getElementById('btn-continue').click();   // ou btn-new (puis clickCard() × 6)
await go('up', 3); Game.press('a'); await skipDialog();
Game.state.pos;                                      // case actuelle du joueur
```

- Un déplacement dure 160 ms : attendre au moins 200 ms entre deux `Game.press('up')`.
- Les clics automatiques sont plus rapides qu'un vrai doigt : seul **un** appui est mis en
  attente pendant un pas.

### Sauter à une étape de l'histoire

```js
Object.assign(Game.state.flags, {
  arrived: true, metOwl: true, 'look-snake': true, snakeWin: true,
  doorD: true, metDog: true, 'look-tetris': true, tetrisWin: true,
});
Game.state.wins = { snake: 1, tetris: 1 };
Game.state.xp = 450;                 // niveau 4
Game.state.night = 3;
Game.state.pos = { x: 19, y: 9 };    // juste sous la porte de l'atelier
Game.save(); location.reload();      // puis « Continuer »
```

Repartir de zéro : `localStorage.removeItem('fabrique-minuit-save'); location.reload();`

### Gagner un mini-jeu automatiquement

Lancer le mini-jeu (carte « Jouer ! » cliquée), puis :

```js
// Snake : plus court chemin vers le cube (bot BFS)
const D = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
for (let i = 0; i < 3000; i++) {
  const st = Game.minigames.snake.debug();
  if (st.phase === 'won' || st.phase === 'dead') break;
  if (st.phase === 'play' && !st.queue.length) {
    const [hx, hy] = st.body[0], goal = st.gold ? [st.gold.x, st.gold.y] : st.food;
    const block = new Set(st.body.slice(0, -1).map(([x, y]) => x + ',' + y).concat(['3,4', '9,4', '6,8']));
    const prev = new Map([[hx + ',' + hy, null]]), q = [[hx, hy]];
    while (q.length) {
      const [x, y] = q.shift();
      for (const [d, [dx, dy]] of Object.entries(D)) {
        const nx = x + dx, ny = y + dy, k = nx + ',' + ny;
        if (nx < 0 || ny < 0 || nx >= 13 || ny >= 15 || block.has(k) || prev.has(k)) continue;
        prev.set(k, [x, y, d]); q.push([nx, ny]);
      }
    }
    let k = goal.join(','), first = null;
    while (prev.get(k)) { const [px, py, d] = prev.get(k); first = d; k = px + ',' + py; }
    if (first && first !== st.dir) Game.press(first);
  }
  await new Promise((r) => setTimeout(r, 20));
}
```

```js
// Tetris : essaie chaque rotation et chaque colonne, garde le meilleur placement
const rot = (m) => m.map((r, y) => r.map((_, x) => m[m.length - 1 - x][y]));
const hit = (b, m, px, py) => m.some((r, y) => r.some((v, x) => v && (px + x < 0 || px + x >= 10 || py + y >= 18 || (py + y >= 0 && b[py + y][px + x]))));
const note = (b) => {
  let holes = 0, sum = 0, bump = 0; const hs = [];
  for (let x = 0; x < 10; x++) {
    let top = b.findIndex((r) => r[x]); if (top < 0) top = 18;
    hs.push(18 - top); sum += 18 - top;
    for (let y = top + 1; y < 18; y++) if (!b[y][x]) holes++;
  }
  for (let i = 0; i < 9; i++) bump += Math.abs(hs[i] - hs[i + 1]);
  return b.filter((r) => r.every(Boolean)).length * 8 - holes * 3.5 - sum * 0.5 - bump * 0.4;
};
for (let n = 0; n < 300; n++) {
  const st = Game.minigames.tetris.debug();
  if (st.phase === 'won' || st.phase === 'dead') break;
  if (st.phase !== 'play' || !st.piece || st.clearing) { await new Promise((r) => setTimeout(r, 50)); continue; }
  let best = null, m = st.piece.m;
  for (let r = 0; r < 4; r++, m = rot(m)) for (let x = -2; x < 10; x++) {
    if (hit(st.board, m, x, st.piece.y)) continue;
    let y = st.piece.y; while (!hit(st.board, m, x, y + 1)) y++;
    const b = st.board.map((row) => row.slice());
    m.forEach((row, yy) => row.forEach((v, xx) => { if (v && y + yy >= 0) b[y + yy][x + xx] = 'Q'; }));
    const s = note(b); if (!best || s > best.s) best = { s, r, x };
  }
  for (let i = 0; i < best.r; i++) { Game.press('a'); await new Promise((r) => setTimeout(r, 30)); }
  for (let g = 0; g < 12 && st.piece && st.piece.x !== best.x; g++) { Game.press(st.piece.x < best.x ? 'right' : 'left'); await new Promise((r) => setTimeout(r, 30)); }
  Game.press('b'); await new Promise((r) => setTimeout(r, 120));
}
```

### Régénérer le plan ASCII de la carte

```bash
python3 - <<'EOF'
import re
src = open('js/world.js').read()
rows = [list(r) for r in re.findall(r"'([^']*)'", src.split('const MAP_SRC = [')[1].split('];')[0])]
for ch, lst in re.findall(r"put\('(.)', \[(.*?)\]\);", src.split('function buildMap()')[1].split('\n  }\n')[0]):
    for x, y in re.findall(r"\[(\d+), (\d+)\]", lst): rows[int(y)][int(x)] = ch
mark = {'owl': 'H', 'dog': 'B', 'sign': '!', 'poster': '?', 'cassette': 'c', 'info': 'i'}
for line in src.split('const ENTITIES = [')[1].split('];')[0].splitlines():
    m = re.search(r"type: '(\w+)'(?:, game: (?:'(\w+)'|null))?.*?x: (\d+), y: (\d+)", line)
    if not m or m.group(1) == 'screen': continue
    c = {'snake': '1', 'tetris': '2'}.get(m.group(2), '3') if m.group(1) == 'machine' else mark.get(m.group(1), '*')
    rows[int(m.group(4))][int(m.group(3))] = c
w = len(rows[0])
print('    ' + ''.join(str(i // 10) for i in range(w)))
print('    ' + ''.join(str(i % 10) for i in range(w)))
for i, r in enumerate(rows): print(f'{i:2d}  ' + ''.join(r))
EOF
```

Le départ `@` (15,29) n'est pas dessiné par le script : il vient de `START` dans `world.js`.

## Publier

Avant de pousser :

1. `node --check` sur tous les fichiers JS (voir plus haut).
2. Test en 375 × 812 du parcours touché (et du parcours complet si l'histoire change).
3. Aucune information privée : tout le dépôt est public sur le site.
4. Docs à jour si la structure, la carte ou la progression ont changé.

Puis :

```bash
git add -A && git commit -m "Description du changement" && git push origin main
```

Vérifier la mise en ligne (1 à 2 minutes) :

```bash
gh api repos/FlogFr/www-enzobloc/pages/builds/latest --jq '.status'
```

```bash
curl -s https://enzobloc.fr/js/world.js | diff -q - js/world.js && echo "en ligne = local"
```

Le navigateur d'Enzo peut garder l'ancienne version en cache : un rechargement suffit.
