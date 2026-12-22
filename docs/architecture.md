# Architecture du code

Référence technique de « La Fabrique de Minuit ». À lire avant de modifier le moteur,
les écrans, les entrées, la sauvegarde ou un mini-jeu.

## Principe

- Aucun build : `index.html` charge 8 scripts classiques, **dans cet ordre** :
  `core.js → input.js → story.js → sprites.js → world.js → snake.js → tetris.js → main.js`.
- Chaque fichier est une IIFE `(function (G) { 'use strict'; ... })(window.Game);`
  et ajoute ses morceaux à l'objet global `window.Game` (appelé `G` partout).
- Le DOM est déjà là quand les scripts s'exécutent (fin du `<body>`). Les écouteurs qui
  touchent au DOM sont posés dans `DOMContentLoaded` (`input.js`, `main.js`).

## Qui fournit quoi

| Fichier | Fournit | Notes |
|---|---|---|
| `core.js` | `G.state`, `save/load/hasSave/reset`, `flag/setFlag`, `xpFor/level/addXp`, `updateHud`, `showScreen`, `fitCanvas`, `toast`, `sfx`, `say/ask/dialogOpen`, `card/cardOpen/nightCard`, `press`, `playMinigame`, `quitGame`, `minigames`, `handler`, `$` | Le moteur. Aucun graphisme. |
| `input.js` | `G.input.isHeld(action)`, `G.input.currentDir()` | Transforme clavier, croix, A/B, glisser et tape en actions envoyées à `G.press`. |
| `story.js` | `G.SPEAKERS`, `G.STORY` | Uniquement du texte. Certaines entrées sont des fonctions qui lisent l'état au moment de l'appel. |
| `sprites.js` | `G.sprites` = `{ T, tiles, player, owl, dog, machine, cassette, sign, poster, glitchFace, blocks, rng }` | Textures 16×16 et personnages dessinés en blocs. |
| `world.js` | `G.world.init()`, `G.world.enter()` | Carte, déplacement, lumière, entités, déclencheurs d'histoire. |
| `snake.js` | `G.minigames.snake` | Mini-jeu 1. |
| `tetris.js` | `G.minigames.tetris` | Mini-jeu 2. |
| `main.js` | (rien d'exporté) | Démarrage, écran titre animé, prologue, nouvelle partie / continuer, menu pause. |

## Écrans et éléments du DOM

- Écrans : `#screen-title`, `#screen-world`, `#screen-game`. Un seul porte `.active`.
  `G.showScreen('title' | 'world' | 'game')` les bascule, cache `#controls` sur le titre
  et déclenche un `resize` pour que les canvas se réajustent.
- Calques par-dessus tout : `#dialog` (dialogues), `#card` (cartes plein écran),
  `#toasts` (petits messages), `#prompt` (bulle « A Parler » dans le monde).
- HUD du monde : `#hud-level`, `#hud-xp-fill`, `#hud-xp-text`, `#hud-night`, `#btn-menu`.
- HUD des mini-jeux : `#btn-quit`, `#game-title`, `#game-hud` (rempli par `api.setHud(html)`).
- Canvas : `#title-canvas`, `#world-canvas`, `#game-canvas`. Toujours appeler
  `G.fitCanvas(canvas)` au début du dessin : il gère la taille et `devicePixelRatio`,
  et renvoie `{ ctx, w, h }` en pixels CSS.

## Entrées : le trajet d'un appui

```
clavier / croix / A / B / glisser / tape          (input.js)
        │  action = 'up' | 'down' | 'left' | 'right' | 'a' | 'b' | 'tap'
        ▼
G.press(action)                                    (core.js)
  1. une carte est ouverte ?   A = 1er bouton, B = dernier bouton
                               (ignoré pendant 600 ms après l'ouverture)
  2. un dialogue est ouvert ?  A ou B = avancer ; si choix : A = choix 0, B = dernier choix
  3. sinon                     G.handler(action)  → le monde ou le mini-jeu en cours
```

- `G.handler` : le monde le remet sur sa propre fonction à chaque image quand l'écran est
  `world` et qu'aucune séquence n'est en cours. Un mini-jeu le remplace dans `start()`.
- Appui maintenu : `G.input.isHeld('left')`, etc. Direction de marche :
  `G.input.currentDir()` (la croix d'abord, sinon la dernière touche tenue).
- Clavier (`e.code`, donc indépendant de AZERTY/QWERTY) : flèches, `KeyW/A/S/D`
  (= ZQSD en AZERTY), Espace / Entrée / K = A, Shift / Échap / X / J = B.
- Glisser et tape ne sont captés que sur `#game-stage` (seuil 28 px, tape < 300 ms).
- La croix calcule la direction selon l'angle du doigt : on peut glisser d'une flèche à l'autre.

## État et sauvegarde

```js
G.state = {
  xp: 0,              // XP totale
  night: 1,           // numéro de nuit affiché dans le HUD
  flags: {},          // étapes de l'histoire (liste dans docs/histoire-et-carte.md)
  best: {},           // { snake: score, tetris: score }
  wins: {},           // { snake: nb, tetris: nb } ; une borne est « réparée » si wins[id] > 0
  cassettes: [],      // numéros 1 à 5 trouvés
  pos: null,          // { x, y } dernière case du joueur
  muted: false,
}
```

- Clé `localStorage` : `fabrique-minuit-save`. Tous les accès sont dans des `try/catch`.
- `G.load()` fusionne la sauvegarde dans `freshState()` : **un nouveau champ ajouté à
  `freshState()` reçoit sa valeur par défaut dans les anciennes sauvegardes**.
- Sauvegarde automatique : `setFlag`, `addXp`, fin de chaque séquence du monde (`run`),
  toutes les 4 s si le joueur a bougé, et au retour vers l'écran titre.

## XP et niveaux

XP totale pour atteindre le niveau `n` : `G.xpFor(n) = 25 × (n−1) × (n+2)`.

| Niveau | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 |
|---|---|---|---|---|---|---|---|---|
| XP totale | 0 | 100 | 250 | 450 | 700 | 1000 | 1350 | 1750 |

| Gain | XP |
|---|---|
| Snake | `cubes × 5 + cubes dorés × 5` |
| Tetris | `lignes × 20 + floor(score / 20)` |
| Toute victoire | +30 |
| Première victoire d'un mini-jeu | +50 de plus |
| Cassette | +20 (et +100 quand les 5 sont trouvées) |
| Fin du chapitre 1 | +150 |

Parcours typique : Snake gagné ≈ 140 XP (niveau 2), Tetris gagné ≈ 220 XP (niveau 3),
une partie de plus ou quelques cassettes → niveau 4.

## Dialogues et cartes

- Une réplique = `[idPersonnage, texte]`. Le texte peut être une fonction `() => texte`.
  Les personnages sont définis dans `G.SPEAKERS` (`name`, `color`, `style`) ;
  `style: 'narrator'` met en italique, `style: 'glitch'` décale les couleurs et joue un son.
- `await G.say(lignes)` : affiche avec effet machine à écrire (28 ms par lettre).
- `await G.ask(lignes, ['Jouer', 'Plus tard'])` : renvoie l'index choisi (0 = A, dernier = B).
- `await G.card({ title, body, buttons, night })` : renvoie la `value` du bouton cliqué.
  `body` est du HTML (les `\n` sont respectés). Classes utiles dans `body` :
  `.big`, `.xp`, `.lvl`, `.stat`. Boutons : `{ label, value, cls: 'primary' | 'danger' }`.
- `G.nightCard(n)` : carte « NUIT n ».
- `G.toast(texte, 'gold' | 'pink')` : message temporaire en haut.

## Mini-jeux : contrat et cycle de vie

```js
G.minigames.monjeu = {
  title: 'Nom affiché',
  goal: 'HTML de la carte d\'intro (règles + objectif)',
  start(api) {},        // api = { canvas, setHud(html), end(result) }
  stop() {},            // arrêter la boucle (cancelAnimationFrame)
  xp: (result) => 0,    // XP « de performance » (bonus victoire ajoutés par core.js)
  summary: (result) => 'texte du résultat',
  debug: () => state,   // optionnel, pour les tests en console
};
```

`G.playMinigame(id)` (dans `core.js`) :

1. Écran `game` + carte d'intro avec `goal` (Jouer / Retour).
2. `mg.start(api)`. Le jeu pose `G.handler`, lance sa propre boucle `requestAnimationFrame`
   et appelle `api.end({ won, score, ... })` à la fin. Le bouton ✕ appelle
   `G.quitGame()`, qui termine avec `{ won: false, quit: true, score: 0 }`.
3. `core.js` appelle `mg.stop()`, calcule l'XP, met à jour `wins` / `best`, joue le son,
   puis affiche la carte de résultat (Rejouer / Retour au monde).
4. Retour à l'écran `world`. La promesse renvoie `{ firstWin }` : le monde s'en sert pour
   déclencher la suite de l'histoire.

Les deux mini-jeux suivent le même schéma : état `st`, phases
`'ready'` (1,1 s « PRÊT ? ») → `'play'` → `'won'` / `'dead'` (animation ~1,2 s) → `api.end`.

## Le monde (`world.js`)

- **Carte** : `MAP_SRC` (32 × 32 caractères), puis `buildMap()` pose les décors avec `put()`.
  Plan détaillé dans [histoire-et-carte.md](histoire-et-carte.md).
- **Tuiles bloquantes** : ensemble `SOLID`. Les portes bloquent tant qu'elles sont fermées.
- **Murs en 3/4** : un mur dont la case du dessous n'est pas dans `WALLISH` montre sa face
  (`wallFront`), sinon son dessus (`wallTop`).
- **Entités** : tableau `ENTITIES`. Champs : `id`, `type` (`owl`, `dog`, `machine`, `screen`,
  `sign`, `poster`, `cassette`, `info`), `x`, `y`, `w` (largeur, défaut 1), `solid`,
  `label` (texte de la bulle A), `game` (machines), `text` (clé dans `S.signs`), `n` (cassettes).
- **Déplacement** : case par case, `STEP_TIME = 0.16 s`. Une direction tenue continue de
  marcher ; un appui pendant un pas est mis en attente (`player.queued`). Avancer vers une
  porte fermée déclenche `doorInteract`. Marcher sur une cassette la ramasse.
- **Interaction** : A vise l'entité en face, sinon une entité voisine (`target()`).
  `interact(e)` aiguille selon `e.type`.
- **Séquences** : `run(fn)` met `busy = true` (plus de déplacement) pendant une suite
  d'`await` (dialogues, mini-jeu, cartes), puis sauvegarde.
- **Ordre de dessin** : tuiles → entités et joueur triés par `y` (affiches et écran géant
  d'abord) → obscurité tuile par tuile → lueurs (`drawGlows`, mode `lighter`) → bandeau objectif.
- **Lumière** : `lightAt(x, y)` = maximum de :
  `ambient(zoneAt(x, y))`, halo de la lampe (rayon 3,3), faisceau devant le joueur
  (7,5 cases), et `lightSources()` (lampe du bureau, bornes, cassettes).
  L'obscurité est arrondie à 8 paliers, pour un rendu « blocs ».
  Les zones (`out`, `hall`, `snack`, `atelier`, `bureau`, `future`) s'allument selon les flags.
- **Taille des tuiles** : `ts = clamp(30, 64, min(w, 1,1 × h) / 8,5)` → environ 8,5 cases de large.
- **Yeux du Glitch** : avant la fin du chapitre, une paire d'yeux violets apparaît parfois
  dans une case sombre (purement décoratif).

## Graphismes (`sprites.js`)

- `tiles` : textures 16 × 16 pré-calculées (bruit pseudo-aléatoire à graine fixe) :
  `grass, flower, path, tree, wallTop, wallFront, ore, planks, checker, stage, table,
  crate, desk, bench, oldMachine`.
- Personnages et objets : `blocks(ctx, ox, oy, s)` renvoie `b(couleur, x, y, w, h)` en
  **unités de tuile** (16 = une case ; `s` = pixels par unité). Un `y` négatif dessine
  au-dessus de la case (vue de 3/4). `mirrored()` sert pour la vue de droite.
- Les fonctions de dessin renvoient des points lumineux `[[x, y, couleur, taille]]`,
  dessinés **après** l'obscurité : c'est ce qui fait briller les yeux et les écrans dans le noir.

## Sons (`core.js`)

Synthé WebAudio, aucun fichier. Table `SFX` : `blip, select, deny, open, eat, bonus, turn,
rotate, drop, line, tape, win, lose, level, glitch`. Chaque note = `[fréquence, durée, type, volume]`.
`G.sfx('nom')` ne fait rien si `G.state.muted`.

## Pièges connus

- **Panneau navigateur masqué** : `requestAnimationFrame` ne tourne plus, et le jeu semble figé
  pendant les tests automatiques. La parade est dans [recettes.md](recettes.md#tester).
- **Accessibilité des cases** : vérifier qu'aucune entité solide ne bloque un passage. La
  porte de l'atelier a été déplacée en x = 19 parce que le hibou (15,9) bloquait la x = 15.
- **Lignes de `MAP_SRC`** : 32 caractères chacune (vérifier après chaque modification).
- **Carte qui se ferme trop vite** : la garde de 600 ms dans `G.press` empêche un appui de
  jeu (A pour tourner une pièce, par exemple) de fermer la carte de résultat. Ne pas la retirer.
- **Site public** : tout le dépôt est servi par GitHub Pages (`/CLAUDE.md`, `/docs/...`).
