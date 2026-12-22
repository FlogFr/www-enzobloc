# Architecture du code

Référence technique de « La Fabrique de Minuit ». À lire avant de modifier le moteur,
les écrans, les entrées, la sauvegarde ou un mini-jeu.

## Principe

- Aucun build : `index.html` charge 13 scripts classiques, **dans cet ordre** :
  `core → input → story → sprites → world → snake → tetris → pizzeria → memoire → soleil →
  wagonnet → boss → main`.
- Chaque fichier est une IIFE `(function (G) { 'use strict'; ... })(window.Game);`
  et ajoute ses morceaux à l'objet global `window.Game` (appelé `G` partout).
- Le DOM est déjà là quand les scripts s'exécutent (fin du `<body>`). Les écouteurs qui
  touchent au DOM sont posés dans `DOMContentLoaded` (`input.js`, `main.js`).
- `livre.html` est une page à part (le livre pour Enzo). Elle charge seulement `js/sprites.js`
  (avec `window.Game = {}`) pour dessiner les portraits.

## Qui fournit quoi

| Fichier | Fournit | Notes |
|---|---|---|
| `core.js` | `G.state`, `save/load/hasSave/reset`, `flag/setFlag`, `hasItem`, `fixedCount`, `assist`, `setNight`, `formatTime`, `xpFor/level/addXp`, `updateHud`, `showScreen`, `fitCanvas`, `toast`, `sfx`, `say/ask/dialogOpen`, `card/cardOpen/nightCard`, `press`, `playMinigame`, `quitGame`, `currentGame`, `debugWin`, `minigames`, `handler`, `$` | Le moteur. Aucun graphisme. Compte aussi le temps de jeu. |
| `input.js` | `G.input.isHeld(action)`, `G.input.currentDir()` | Clavier, croix, A/B, glisser et tape → actions envoyées à `G.press`. |
| `story.js` | `G.SPEAKERS`, `G.ITEMS`, `G.STORY` | Uniquement du texte (dialogues, objets, devinettes, morts rigolotes). |
| `sprites.js` | `G.sprites` = `{ T, tiles, player, owl, dog, korrigan, machine, cassette, sign, poster, glitchFace, itemIcon, glitchon, blocks, rng }` | Textures 16×16 et personnages dessinés en blocs. |
| `world.js` | `G.world.init()`, `G.world.enter()`, `G.world.objective()` | Carte, déplacement, korrigans qui suivent, lumière, entités, histoire. |
| `snake.js` … `boss.js` | `G.minigames.<id>` | Les 7 mini-jeux (voir le tableau plus bas). |
| `main.js` | (rien d'exporté) | Écran titre (résumé de la sauvegarde), prologue, nouvelle partie / continuer, menu pause. |

| id | Fichier | Nom | Rival | Objet |
|---|---|---|---|---|
| `snake` | `snake.js` | Le Câble Serpent | — | `rallonge` |
| `pizzeria` | `pizzeria.js` | La Pizzeria en folie | — | `pizza` |
| `memoire` | `memoire.js` | La Recette Secrète | Elisa (son temps) | `sablier` |
| `tetris` | `tetris.js` | Le Mur de Blocs | — | `brique` |
| `soleil` | `soleil.js` | 1, 2, 3... Soleil ! | Ingrid (course en direct) | `lunettes` |
| `wagonnet` | `wagonnet.js` | La Course des Wagonnets | Ingrid (barre de progression) | `lanterne` |
| `boss` | `boss.js` | Tape-Glitch | Le Glitch | — (`once: true`) |

## Écrans et éléments du DOM

- Écrans : `#screen-title`, `#screen-world`, `#screen-game`. Un seul porte `.active`.
  `G.showScreen('title' | 'world' | 'game')` les bascule, cache `#controls` sur le titre
  et déclenche un `resize` pour que les canvas se réajustent.
- Calques : `#dialog` (dialogues), `#card` (cartes plein écran), `#toasts`, `#prompt` (bulle A).
- Titre : `#btn-continue`, `#save-info` (nuit, niveau, bornes, minutes), `#btn-new`, lien `livre.html`.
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
- Dans le monde : A = interagir, **B = parler aux korrigans** (indice ou devinette), une fois
  qu'ils ont rejoint Enzo.
- Appui maintenu : `G.input.isHeld('a')`, etc. Direction de marche : `G.input.currentDir()`.
- Clavier (`e.code`, donc indépendant de AZERTY/QWERTY) : flèches, `KeyW/A/S/D`
  (= ZQSD en AZERTY), Espace / Entrée / K = A, Shift / Échap / X / J = B.
- Glisser et tape ne sont captés que sur `#game-stage` (seuil 28 px, tape < 300 ms).
- Pour toucher un endroit précis du canvas, un mini-jeu utilise `api.on('pointerdown', (x, y) => …)`
  (coordonnées CSS du canvas, écouteurs retirés automatiquement à la fin de la partie).

## État et sauvegarde

```js
G.state = {
  xp: 0,              // XP totale
  night: 1,           // nuit affichée dans le HUD (1 à 4)
  flags: {},          // étapes de l'histoire (liste dans docs/histoire-et-carte.md)
  best: {},           // record par mini-jeu
  wins: {},           // victoires par mini-jeu ; une borne est réparée si wins[id] > 0
  fails: {},          // défaites consécutives par mini-jeu (difficulté adaptative)
  items: [],          // objets gagnés, dans l'ordre
  cassettes: [],      // numéros 1 à 5 trouvés
  pos: null,          // { x, y } dernière case du joueur
  muted: false,
  playTime: 0,        // secondes de jeu (hors écran titre, onglet visible)
}
```

- Clé `localStorage` : `fabrique-minuit-save`. Tous les accès sont dans des `try/catch`.
- `G.load()` fusionne la sauvegarde dans `freshState()` : **un nouveau champ ajouté à
  `freshState()` reçoit sa valeur par défaut dans les anciennes sauvegardes**.
- Sauvegarde automatique : `setFlag`, `addXp`, fin de chaque séquence du monde (`run`),
  toutes les 4 s si le joueur a bougé, quand l'onglet passe en arrière-plan (`visibilitychange`,
  `pagehide`), et au retour vers l'écran titre. « Continuer » reprend à la dernière case.

## XP et niveaux

XP totale pour atteindre le niveau `n` : `G.xpFor(n) = 25 × (n−1) × (n+2)`.

| Niveau | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 |
|---|---|---|---|---|---|---|---|---|
| XP totale | 0 | 100 | 250 | 450 | 700 | 1000 | 1350 | 1750 |

| Gain | XP |
|---|---|
| Câble Serpent | `cubes × 5 + cubes dorés × 5` |
| Pizzeria | `clients servis × 15` |
| Recette Secrète | `paires × 10 + secondes restantes × 2` |
| Mur de Blocs | `lignes × 20 + floor(score / 20)` |
| Soleil | 60 si gagné, sinon `distance / 2` |
| Wagonnets | `floor(mètres / 50) + pépites × 3` |
| Boss | `100 + secondes restantes × 2` |
| Toute victoire / première victoire | +30 / **+70 de plus** |
| Cassette / les 5 / devinette / nœud papillon | +20 / +100 / +25 / +40 |

Partie normale : environ 1000 XP après les 6 bornes (niveau 6), 1400 à 1600 XP en fin de partie.

## Difficulté adaptative et morts rigolotes

- `G.state.fails[id]` compte les défaites **consécutives** d'un mini-jeu (remis à 0 à la victoire).
- `G.assist(id)` = 0, 1 ou 2 (`floor(fails / 2)`, maximum 2). Il est passé au jeu dans `api.assist`.
- Chaque mini-jeu l'utilise à sa façon (objectif plus court, plus lent, plus de temps,
  plus de cœurs…). Le tableau est dans [recettes.md](recettes.md#régler-la-difficulté).
- La carte d'intro affiche « Mode plus facile activé » ; la carte de défaite prévient quand
  le niveau d'aide augmente.
- Défaite : titre « OUPS ! », une phrase drôle tirée au hasard dans `S.deaths[id]`, puis
  « Réessayer » (bouton A) ou « Retour au monde ». La petite « cinématique » est la bannière
  animée du mini-jeu (phase `dead`, environ 1,2 s) juste avant la carte.

## Dialogues et cartes

- Une réplique = `[idPersonnage, texte]`. Le texte peut être une fonction `() => texte`.
  Personnages dans `G.SPEAKERS` (`name`, `color`, `style`) ; `style: 'narrator'` met en italique,
  `style: 'glitch'` décale les couleurs et joue un son.
- `await G.say(lignes)` : effet machine à écrire (28 ms par lettre).
- `await G.ask(lignes, ['Oui', 'Non'])` : renvoie l'index choisi (0 = A, dernier = B).
- `await G.card({ title, body, buttons, night })` : renvoie la `value` du bouton.
  `body` est du HTML (les `\n` sont respectés). Classes utiles : `.big`, `.xp`, `.lvl`, `.stat`,
  `.funny`, `.item`, `.assist`. Boutons : `{ label, value, cls: 'primary' | 'danger' }`.
- `G.nightCard(n)` : carte « NUIT n ». `G.toast(texte, 'gold' | 'pink')` : message temporaire.

## Mini-jeux : contrat et cycle de vie

```js
G.minigames.monjeu = {
  title: 'Nom affiché',
  goal: 'HTML de la carte d\'intro (règles + objectif)',
  item: 'idObjet',      // objet de G.ITEMS donné à la 1re victoire (absent pour le boss)
  once: false,          // true : pas de « Rejouer » après la victoire (le boss)
  start(api) {},        // api = { canvas, assist, setHud(html), on(type, fn), end(result) }
  stop() {},            // arrêter la boucle (cancelAnimationFrame)
  xp: (result) => 0,    // XP « de performance » (bonus de victoire ajoutés par core.js)
  summary: (result) => 'texte du résultat',
  debug: () => state,   // pour les tests en console (G.debugWin s'en sert)
};
```

`G.playMinigame(id)` (dans `core.js`) :

1. Écran `game` + carte d'intro avec `goal` (Jouer / Retour).
2. `mg.start(api)`. Le jeu pose `G.handler`, lance sa boucle `requestAnimationFrame` et appelle
   `api.end({ won, score, ... })`. Le bouton ✕ appelle `G.quitGame()` → `{ won: false, quit: true }`.
3. `core.js` arrête le jeu, met à jour `wins` / `fails` / `best`, donne l'objet et l'XP,
   joue le son, puis affiche la carte de victoire ou « OUPS ! ».
4. Retour à l'écran `world`. La promesse renvoie `{ firstWin, won }`.

Tous les mini-jeux suivent le même schéma : état `st`, phases
`'ready'` → `'play'` → `'won'` / `'dead'` (bannière ~1,2 s) → `api.end`.
`G.debugWin()` met `phase = 'won'` sur le jeu en cours (tests uniquement).

## Le monde (`world.js`)

- **Carte** : `MAP_SRC` (32 × 32 caractères), puis `buildMap()` pose les décors avec `put()`.
- **Tuiles bloquantes** : `SOLID`. Portes fermées : bloquantes jusqu'au flag `'door' + lettre`.
- **Murs en 3/4** : face (`wallFront`) si la case du dessous n'est pas dans `WALLISH`, sinon dessus.
- **Entités** : `ENTITIES`. Champs : `id`, `type` (`korri`, `owl`, `dog`, `machine`, `screen`,
  `sign`, `poster`, `cassette`, `oven`, `info`), `x`, `y`, `w`, `solid`, `label`, `game`, `text`,
  `n`, `who`, `color` (affiches), `show()` (visible seulement si elle renvoie vrai).
- **Korrigans** : après `korriJoined`, Elisa et Ingrid (`followers`) suivent à la queue leu leu :
  à chaque pas, chacune prend la case de celui qui la précède. Purement visuel, jamais bloquant.
- **Déplacement** : case par case, `STEP_TIME = 0.16 s`, un appui mis en attente pendant un pas.
- **Interaction** : A vise l'entité en face, sinon une voisine (`target()`), puis `interact(e)`.
- **Séquences** : `run(fn)` met `busy = true` pendant une suite d'`await`, puis sauvegarde.
- **Progression** : `step()` → `objective()` (bandeau) et `hints()` (bouton B) ;
  `playMachine()` (bornes), `progressBeats()` (nuits), `screenInteract()` (Glitch, boss), `ending()`.
- **Lumière** : `lightAt()` = maximum de l'ambiance de la zone, de la lampe torche, du faisceau
  et des `lightSources()` (lampe du bureau, bornes, cassettes, korrigans, lanterne d'Elisa).
  Arrondie à 8 paliers. Les zones s'allument une par une (tableau dans histoire-et-carte.md).
- **Ordre de dessin** : tuiles → entités, korrigans et joueur triés par `y` → obscurité →
  lueurs → bandeau objectif.

## Graphismes (`sprites.js`)

- `tiles` : `grass, flower, path, tree, mushroom, wallTop, wallFront, ore, planks, checker, stage,
  table, crate, desk, bench, oven, rails, oldMachine` (16 × 16, bruit à graine fixe).
- Personnages : `blocks(ctx, ox, oy, s)` renvoie `b(couleur, x, y, w, h)` en unités de tuile
  (16 = une case). `y` négatif = au-dessus de la case. `mirrored()` pour la vue de droite.
- `korrigan(ctx, ox, oy, s, t, 'elisa' | 'ingrid')`, `itemIcon(ctx, id, ox, oy, s)`,
  `glitchon(ctx, ox, oy, s, t, doré)`, `machine(..., kind, réparée)` (couleur et vignette par jeu).
- Les fonctions renvoient des points lumineux `[[x, y, couleur, taille]]`, dessinés après
  l'obscurité : yeux et écrans brillent dans le noir.
- Les dessins propres à un mini-jeu (robots-clients, robot-horloge, wagonnet…) sont dans
  le fichier du mini-jeu.

## Sons (`core.js`)

Synthé WebAudio, aucun fichier. Table `SFX` : `blip, select, deny, open, eat, bonus, turn, rotate,
drop, line, tape, win, lose, level, glitch, item, hit, tick, alarm, crash, serve, flip, angry, power`.
Note = `[fréquence, durée, type, volume]`. `G.sfx('nom')` ne fait rien si `G.state.muted`.

## Pièges connus

- **Panneau navigateur masqué** : `requestAnimationFrame` ne tourne plus pendant les tests
  automatiques. Parade dans [recettes.md](recettes.md#tester).
- **Cache du navigateur** : après une modification, recharger sans cache, sinon l'ancien
  CSS/JS reste actif (voir recettes.md).
- **Glisser + toucher** : `input.js` transforme un glissement en direction. Un mini-jeu qui réagit
  aussi au toucher doit éviter le double effet (Wagonnets : le toucher agit au relâchement).
- **Accessibilité des cases** : vérifier qu'aucune entité solide ne bloque un passage
  (la porte de l'atelier est en x = 19 parce que le hibou bloque la colonne 15).
- **Lignes de `MAP_SRC`** : 32 caractères chacune.
- **Garde de 600 ms** dans `G.press` : empêche un appui de jeu de fermer la carte de résultat.
- **Site public** : tout le dépôt est servi par GitHub Pages (`/CLAUDE.md`, `/docs/...`).
