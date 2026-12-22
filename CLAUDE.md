# CLAUDE.md — La Fabrique de Minuit

Site web statique hébergé sur **GitHub Pages**, créé pour **Enzo**.
C'est un jeu vidéo dans le navigateur : un petit monde à explorer avec deux korrigans,
7 mini-jeux (6 bornes d'arcade + un boss final), des objets, des quêtes secondaires,
et une histoire en 4 nuits. On doit pouvoir **tout finir en 20 minutes maximum**.

## Documentation (lire avant de modifier)

| Besoin | Fichier |
|---|---|
| Comprendre un module, le flux des appuis, l'état, le contrat des mini-jeux | [docs/architecture.md](docs/architecture.md) |
| Histoire, flags de progression, plan de la carte, coordonnées, où sont les textes | [docs/histoire-et-carte.md](docs/histoire-et-carte.md) |
| Faire un changement courant, tester (bots, raccourcis console), publier | [docs/recettes.md](docs/recettes.md) |
| L'histoire racontée à Enzo + le guide et les solutions (page du site) | [livre.html](livre.html) |
| Présentation du jeu pour les humains | [README.md](README.md) |

Méthode de travail :

1. Trouver la recette qui correspond dans `docs/recettes.md` et suivre **tous** ses points.
2. Modifier, puis `node --check` sur les fichiers JS touchés.
3. Tester en 375 × 812 (`preview_start` nom `fabrique`). Si le panneau est masqué, appliquer
   d'abord le correctif `requestAnimationFrame` de la section « Tester ».
4. **À chaque demande, mettre à jour la documentation dans le même changement** :
   `docs/` (architecture, histoire et carte, recettes), `CLAUDE.md`, `README.md` si besoin,
   **et `livre.html`** dès que l'histoire, un jeu, un objet, une quête ou une solution change.
5. Ne commiter et pousser que sur demande : chaque push sur `main` met le site en ligne.

## Pour qui

- Enzo, un enfant fan de **Minecraft** et de **FNaF Help Wanted 2**.
- Il joue surtout sur **téléphone portable**, dans le navigateur.
- Tout le texte du jeu est en **français**, avec des phrases courtes et simples.
- Ton : **mignon, drôle et un peu mystérieux**, jamais gore, jamais vraiment effrayant.
  Pas de jump-scare brutal, pas de sang. Les « méchants » sont des robots buggés qu'on répare,
  et le Glitch finit par devenir un ami. Les défaites sont des cartes rigolotes.
- L'histoire doit rester cohérente : la vérifier dans `docs/histoire-et-carte.md` avant d'ajouter.

## Direction artistique

Un mélange de deux ambiances, **avec uniquement des éléments originaux** :

- Côté blocs : monde en tuiles carrées pixelisées (herbe, pierre, planches, minerais),
  palette terreuse, contours nets, police pixel (`Press Start 2P`).
- Côté atelier de nuit : obscurité, lampe torche autour du joueur, néons d'arcade,
  bornes qui grésillent, robots-mascottes animés, écrans de "maintenance".
- **Interdit** : noms, personnages, logos, musiques ou textures des jeux d'origine
  (pas de Steve, Creeper, Freddy, Foxy, etc.). On s'en inspire, on ne copie pas.
  Exemple : le boss « tape-creeper » demandé est devenu **Tape-Glitch** avec des **Glitchons**.
- Les personnages du jeu sont originaux : **Elisa** et **Ingrid** (deux korrigans bretonnes
  qui suivent Enzo et le défient à certains jeux), **Hibou-Boulon** (le hibou mécanique guide),
  **Biscotte** (la chienne-robot du snack), **le Glitch** / **Glitchou** (le virus qui a tout déréglé).

## Règles techniques

- **Aucune étape de build.** HTML + CSS + JavaScript pur. On pousse, GitHub Pages sert.
- Pas de modules ES ni de dépendances npm : les scripts sont chargés par des balises
  `<script>` classiques dans `index.html`, et partagent l'objet global `window.Game`.
  Le jeu doit aussi marcher en ouvrant `index.html` directement depuis le disque.
- Seules ressources externes autorisées : les polices Google Fonts `Press Start 2P`
  (titres, HUD) et `VT323` (texte des dialogues, plus lisible sur téléphone).
- Tous les graphismes sont **dessinés au canvas en code** (pas d'images à charger).
- Chemins **relatifs** uniquement (`js/...`, `css/...`) : le site doit marcher aussi bien sur
  `https://enzobloc.fr/` que sur `https://flogfr.github.io/www-enzobloc/` ou en local.

## Mobile d'abord

- Tester en largeur **375 px** (portrait) avant tout.
- Contrôles tactiles toujours visibles : croix directionnelle + bouton **A** (action).
  Le clavier (flèches / ZQSD / WASD, Espace, Entrée) marche aussi sur ordinateur.
- Boutons tactiles d'au moins **48 px**. Pas de survol (`hover`) indispensable.
- `touch-action: none` sur les zones de jeu, pas de zoom accidentel, pas de scroll de page.
- Le canvas s'adapte à l'écran et reste net (prendre en compte `devicePixelRatio`).

## Structure

```
index.html        Écrans (titre, monde, dialogue, mini-jeu) + chargement des scripts
css/style.css     Mise en page, contrôles tactiles, thème pixel/néon
js/core.js        État du jeu, sauvegarde, XP et niveaux, dialogues, gestion des écrans
js/input.js       Clavier + croix tactile + bouton A, unifiés
js/story.js       Tous les textes de l'histoire (chapitres, dialogues, cassettes)
js/sprites.js     Textures des tuiles et personnages, dessinées en pixels par le code
js/world.js       Carte en tuiles, déplacement, lumière par tuile, bornes, PNJ, portes
js/snake.js       Mini-jeu : « Le Câble Serpent » (snake)
js/tetris.js      Mini-jeu : « Le Mur de Blocs » (blocs qui tombent)
js/pizzeria.js    Mini-jeu : « La Pizzeria en folie » (commandes de robots-clients, idéal pour l'XP)
js/memoire.js     Mini-jeu : « La Recette Secrète » (paires de cartes contre le temps d'Elisa)
js/soleil.js      Mini-jeu : « 1, 2, 3... Soleil ! » (course contre Ingrid)
js/wagonnet.js    Mini-jeu : « La Course des Wagonnets » (3 voies, contre Ingrid)
js/boss.js        Boss final : « Tape-Glitch » (tape-taupe + les 6 objets)
js/main.js        Démarrage, écran titre, prologue, menu pause (toujours chargé en dernier)
livre.html        « Le Livre de la Fabrique » : l'histoire, le guide et les solutions pour Enzo
docs/             Documentation détaillée (voir le tableau en haut)
README.md         Présentation du jeu et des commandes
CNAME, .nojekyll  Configuration GitHub Pages (ne pas supprimer)
.claude/launch.json  Serveur local « fabrique » pour l'aperçu dans Claude Code (port 8000)
```

## Règles de jeu à respecter

- Chaque mini-jeu donne **un objet** à la première victoire (utilisé contre le boss).
- **Difficulté adaptative** : après 2 défaites de suite au même jeu, il devient plus facile
  (`api.assist`). Tout nouveau mini-jeu doit l'utiliser.
- Chaque défaite affiche une **mort rigolote** (`S.deaths[id]`) et un bouton « Réessayer ».
- Ajouter un mini-jeu : suivre la recette de [docs/recettes.md](docs/recettes.md#ajouter-un-mini-jeu)
  (il y a une dizaine d'endroits à toucher).

## Sauvegarde

- Progression dans `localStorage` sous la clé `fabrique-minuit-save`. « Continuer » reprend la
  partie au même endroit dans le même navigateur ; « Nouvelle partie » repart de zéro.
- Toujours entourer les accès `localStorage` de `try/catch` : le jeu doit marcher même
  si le stockage est bloqué (navigation privée).

## Tester

```bash
python3 -m http.server 8000
```

Puis ouvrir `http://localhost:8000` en mode responsive mobile (375 × 812).

## Publier

- En ligne sur **https://enzobloc.fr** (`www.enzobloc.fr` redirige vers `enzobloc.fr`).
- Repo GitHub `FlogFr/www-enzobloc`, Pages en *Deploy from a branch* → `main` / `(root)`.
  **Chaque push sur `main` met le site à jour** (1 à 2 minutes).
- `CNAME` contient `enzobloc.fr` : ne pas le supprimer, sinon le domaine se détache.
- `.nojekyll` désactive Jekyll : les fichiers sont servis tels quels, sans transformation.
- DNS chez OVH : 4 enregistrements `A` (185.199.108–111.153) et 4 `AAAA`
  (2606:50c0:8000–8003::153) sur `enzobloc.fr`, `CNAME www → flogfr.github.io.`
- HTTPS forcé, certificat géré automatiquement par GitHub.
- Ce fichier est public sur le site (`/CLAUDE.md`) : n'y mettre aucune information privée.
