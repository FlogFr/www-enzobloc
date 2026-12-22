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

1. Chercher la phrase : `grep -rn "début de la phrase" js/ livre.html`.
2. Presque tout est dans `js/story.js` (table des clés dans
   [histoire-et-carte.md](histoire-et-carte.md#où-sont-les-textes-jsstoryjs)).
3. Garder des phrases courtes (≤ 2 lignes dans la boîte de dialogue à 375 px), en français
   simple, ton mignon et drôle. Échapper les apostrophes : `'C\'est'`.
4. Si le texte raconte l'histoire ou donne une solution, mettre `livre.html` à jour aussi.

## Ajouter une étape d'histoire

1. Choisir un nom de flag (ex. `metRobot`) et l'ajouter au tableau « Progression »
   de [histoire-et-carte.md](histoire-et-carte.md).
2. Écrire les répliques dans `js/story.js`.
3. Déclencher dans `world.js`, dans `interact(e)` (ou à l'arrivée sur une case dans
   `update()`), à l'intérieur d'une séquence `run()` :
   ```js
   if (!G.flag('metRobot')) { await G.say(S.robotMeet); G.setFlag('metRobot'); }
   ```
4. Mettre à jour `step()` et `objective()` (`world.js`), `S.hints` (indice des korrigans),
   `S.owl()` et, si besoin, `S.dog()`. Ces fonctions testent les flags **du plus avancé au moins
   avancé** : insérer au bon rang.
5. Changement de nuit : `if (G.setNight(n)) await G.nightCard(n);` (voir `progressBeats()`).
6. Une zone doit s'allumer ? Condition dans `ambient()` (`world.js`).
7. Raconter l'étape dans `livre.html` (chapitre de la nuit + encadré « Ce qu'il faut faire »).
8. Vérifier que la partie complète tient toujours en 20 minutes.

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
2. Les décors posés par-dessus (tables, caisses, champignons, rails…) sont dans `buildMap()` via `put()`.
3. Nouvelle zone éclairée : un cas dans `zoneAt()` **et** dans `ambient()`.
4. Nouvelle porte à niveau (ex. lettre `G`, niveau 6) :
   - la lettre dans `MAP_SRC` ;
   - `DOOR_LEVEL` : `G: 6` ;
   - `WALLISH` : ajouter `'G'` ;
   - `isDoor()` : ajouter `ch === 'G'`.
   `doorOpen()` et `doorInteract()` sont génériques (flag `'doorG'`). Dans `drawDoor()`,
   choisir la texture du sol si besoin.
5. Régénérer le plan ASCII de [histoire-et-carte.md](histoire-et-carte.md) avec le script de la
   section [Tester](#tester), et mettre à jour le plan simplifié des secrets dans `livre.html`.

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

1. Créer `js/monjeu.js` à partir de ce squelette (même structure que `pizzeria.js`) :
   ```js
   /* Mini-jeu 8 : « Nom du jeu » (genre). Objectif en une phrase. */
   (function (G) {
     'use strict';

     let api = null, st = null, raf = 0, last = 0;

     function reset() {
       st = {
         phase: 'ready', phaseT: 0, score: 0,
         goal: 10 - api.assist * 2,          // plus facile après des défaites
       };
       hud();
     }
     function hud() { api.setHud('SCORE ' + st.score + '/' + st.goal); }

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
         api.end({ won: st.phase === 'won', score: st.score, goal: st.goal });
       }
     }

     function render(now) {
       const { ctx, w, h } = G.fitCanvas(api.canvas);
       ctx.fillStyle = '#0b0614';
       ctx.fillRect(0, 0, w, h);
       // dessin + bannière 'PRÊT ?' / victoire / défaite (copier celle de pizzeria.js)
     }

     G.minigames.monjeu = {
       title: 'Nom du jeu',
       item: 'monobjet',
       goal: 'Règles en HTML.\n\n<b style="color:#39ff88">Objectif !</b>\n\nCommandes.',
       start(a) {
         api = a;
         reset();
         G.handler = onPress;
         api.on('pointerdown', (x, y) => { /* toucher à un endroit précis */ });
         last = performance.now();
         raf = requestAnimationFrame(loop);
       },
       stop() { cancelAnimationFrame(raf); },
       debug: () => st,
       xp: (r) => r.score * 5,
       summary: (r) => 'Score : ' + r.score + ' / ' + r.goal,
     };
   })(window.Game);
   ```
2. `index.html` : `<script src="js/monjeu.js"></script>` **avant** `js/main.js`.
3. `story.js` :
   - `G.ITEMS.monobjet = { name, desc, boss }` ;
   - `S.monjeuLook`, `S.monjeuWin` (lus automatiquement par `playMachine`) ;
   - `S.deaths.monjeu` (3 phrases drôles) ;
   - un indice dans `S.hints` et une réplique du hibou si besoin.
4. `sprites.js` : `machine()` → couleur néon du jeu et vignette d'écran réparé ;
   `itemIcon()` → icône de l'objet.
5. `world.js` : `ENTITIES` → `{ id: 'monjeu', type: 'machine', game: 'monjeu', x, y, solid: true, label: 'Jouer' }` ;
   mettre à jour `step()`, `objective()`, `ambient()` si une zone s'allume, et `progressBeats()`.
6. Le nombre de bornes passe de 6 à 7 : mettre à jour les « 6 » de `S.screenWait`, `S.allFixed`,
   `progressBeats()`, `ending()`, `main.js` (menu) et la barre d'objets de `boss.js`
   (`const n = 6`), plus l'effet de l'objet dans `useItem()`.
7. `main.js`, `openMenu()` : ajouter l'id dans la liste des records.
8. `livre.html` : chapitre de l'histoire, astuces du jeu, objet. Et la doc (`docs/`, `CLAUDE.md`).
9. Le jouer jusqu'à la victoire **et** jusqu'à la défaite, au doigt, en 375 px, avec et sans aide.

## Régler la difficulté

Effet de l'aide (`api.assist` = 1 après 2 défaites de suite, 2 après 4) entre crochets.

| Jeu | Réglage | Valeur normale [aide 1 / aide 2] |
|---|---|---|
| Câble Serpent | objectif, vitesse de départ | 10 cubes, 220 ms [8 / 6 cubes, +40 ms par niveau] |
| Câble Serpent | accélération, pierres | −9 ms par cube (min 120 ms), 3 pierres (`ROCKS`) |
| Pizzeria | clients à servir, patience | 6, ×1 [5 / 4, ×1,35 / ×1,7] ; 3 fâchés = perdu |
| Pizzeria | patience de base, arrivées | `max(11, 22 − 1,6 × servis)` s ; un client toutes les `max(2,8 ; 6 − 0,5 × servis)` s |
| Recette Secrète | mémorisation, temps d'Elisa | 2,5 s, 45 s [4 / 5,5 s, 60 / 75 s] |
| Mur de Blocs | lignes, chute | 4 lignes, `max(140, 750 − 60 × lignes)` ms [3 / 2 lignes, +200 ms par niveau] |
| Soleil | compte, alerte « SO- », tolérance | 1,6–3,2 s, 0,35 s, 0,22 s [+0,6 s / +0,25 s / +0,2 s par niveau] |
| Soleil | vitesse d'Ingrid, attrapé | 9 [7,8 / 6,6] ; normal : perdu, aide : recul de 30 % |
| Wagonnets | cœurs, vitesse d'Ingrid | 3, 60 m/s [4 / 5, 54 / 48 m/s] ; 1500 m ; 45 → 80 m/s |
| Wagonnets | écart entre obstacles | `vitesse × max(0,62 ; 1,05 − distance / 4000)` s [+0,25 s par niveau] |
| Tape-Glitch | vie, temps | 40 PV, 60 s [33 / 26 PV, 80 / 100 s] |
| Tape-Glitch | durée des Glitchons | 1,1 s (0,8 s quand il se fâche) [×1,4 / ×1,8] |

| Réglage général | Où | Valeur |
|---|---|---|
| Seuil de l'aide | `core.js` `G.assist` | `floor(défaites consécutives / 2)`, max 2 |
| XP de victoire | `core.js` `playMinigame` | +30, +70 la première fois |
| Courbe des niveaux | `core.js` `G.xpFor` | `25 × (n−1) × (n+2)` |
| Niveau des portes | `world.js` `DOOR_LEVEL` | D 2, E 4, F 5 |
| XP des quêtes | `world.js` | cassette 20 (+100), devinette 25, nœud 40 |
| Vitesse de marche | `world.js` `STEP_TIME` | 0,16 s par case |

Après un changement, vérifier que les portes s'ouvrent naturellement (les premières victoires
donnent au moins 100 XP chacune) et que la partie complète tient en 20 minutes.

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

### Recharger sans le cache

Après une modification, le navigateur peut garder l'ancien fichier. Dans la console :

```js
await Promise.all(['index.html', 'css/style.css', ...[...document.scripts].map((s) => s.src)].map((u) => fetch(u, { cache: 'reload' })));
location.reload();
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
const skipDialog = async () => { for (let i = 0; i < 60 && Game.dialogOpen(); i++) { Game.press('a'); await wait(40); } };
const clickCard = async (i = 0) => { await wait(700); document.querySelectorAll('#card-buttons button')[i]?.click(); };

document.getElementById('btn-continue').click();   // ou btn-new (puis clickCard() × 6)
await go('up', 3); Game.press('a'); await skipDialog();
Game.state.pos;                                      // case actuelle du joueur
Game.world.objective();                              // objectif affiché
```

- Un déplacement dure 160 ms : attendre au moins 200 ms entre deux `Game.press('up')`.
- Attendre 700 ms avant de cliquer une carte (garde de 600 ms).
- `Game.press('b')` dans le monde ouvre l'indice / la devinette des korrigans.

### Gagner un mini-jeu sans y jouer

```js
Game.playMinigame('pizzeria');          // ou depuis une borne dans le monde
await clickCard(0);                     // « Jouer ! »
await wait(400);
Game.debugWin();                        // le jeu en cours passe en victoire
await clickCard(0);                     // après ~2 s : « Retour au monde »
```

Pour tester une défaite : `const st = Game.currentGame.debug(); st.phase = 'dead'; st.phaseT = 0;`.
Pour tester l'aide : `Game.state.fails.soleil = 2;` puis relancer le jeu.

### Sauter à une étape de l'histoire

```js
Object.assign(Game.state.flags, {
  arrived: true, korriJoined: true, metOwl: true, 'look-snake': true, snakeWin: true,
  doorD: true, metDog: true, pizzeriaWin: true, memoireWin: true, tetrisWin: true, snackDone: true,
  doorE: true, screenTalk: true,
});
Game.state.wins = { snake: 1, pizzeria: 1, memoire: 1, tetris: 1 };
Game.state.items = ['rallonge', 'sablier', 'pizza', 'brique'];
Game.state.xp = 700;                 // niveau 5
Game.state.night = 3;
Game.state.pos = { x: 12, y: 2 };    // dans l'atelier, au-dessus de la borne du Soleil
Game.save(); location.reload();      // puis « Continuer »
```

Repartir de zéro : `localStorage.removeItem('fabrique-minuit-save'); location.reload();`

### Gagner pour de vrai (bots Snake et Mur de Blocs)

Lancer le mini-jeu (carte « Jouer ! » cliquée), puis :

```js
// Câble Serpent : plus court chemin vers le cube (bot BFS)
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
// Mur de Blocs : essaie chaque rotation et chaque colonne, garde le meilleur placement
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
games = {'snake': '1', 'pizzeria': '2', 'memoire': '3', 'tetris': '4', 'soleil': '5', 'wagonnet': '6'}
mark = {'owl': 'H', 'dog': 'B', 'korri': 'k', 'sign': '!', 'poster': '?', 'cassette': 'c', 'info': 'i'}
for line in src.split('const ENTITIES = [')[1].split('];')[0].splitlines():
    m = re.search(r"type: '(\w+)'(?:, (?:who|game): '(\w+)')?.*?x: (\d+), y: (\d+)", line)
    if not m or m.group(1) in ('screen', 'oven'): continue
    c = games.get(m.group(2), '?') if m.group(1) == 'machine' else mark.get(m.group(1), '*')
    rows[int(m.group(4))][int(m.group(3))] = c
s = re.search(r"const START = \{ x: (\d+), y: (\d+) \}", src)
rows[int(s.group(2))][int(s.group(1))] = '@'
w = len(rows[0])
print('    ' + ''.join(str(i // 10) for i in range(w)))
print('    ' + ''.join(str(i % 10) for i in range(w)))
for i, r in enumerate(rows): print(f'{i:2d}  ' + ''.join(r))
EOF
```

## Publier

Avant de pousser :

1. `node --check` sur tous les fichiers JS (voir plus haut).
2. Test en 375 × 812 du parcours touché (et du parcours complet si l'histoire change :
   `Game.debugWin()` permet de le faire en 2 minutes).
3. Aucune information privée : tout le dépôt est public sur le site.
4. Docs **et `livre.html`** à jour si la structure, la carte, la progression ou un jeu ont changé.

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
