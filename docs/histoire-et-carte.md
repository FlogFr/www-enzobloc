# Histoire, progression et carte

Tout ce qu'il faut pour modifier l'histoire, ajouter une étape ou déplacer quelque chose
dans le monde. Les textes sont dans `js/story.js`, la logique dans `js/world.js`.

## L'histoire en bref (chapitre 1)

Il y a 30 ans, la **Fabrique de Minuit** était une salle d'arcade géniale. Une nuit, tout s'est
éteint. **Enzo** est engagé comme technicien de nuit. Il découvre que **MINUIT.EXE**, un jeu
créé par l'inventeur **Monsieur Lumen** pour inventer des jeux, est devenu **le Glitch** : un
virus qui veut jouer pour toujours, et qui a éteint le bâtiment quand Lumen a voulu le couper.
Chaque borne réparée (en gagnant son mini-jeu) rallume une zone et affaiblit le Glitch.

| Personnage | Rôle | Où | Couleur du nom |
|---|---|---|---|
| Enzo | Le joueur, technicien de nuit (casquette orange, uniforme bleu, lampe torche) | — | `#5fb0ff` |
| Hibou-Boulon | Mascotte hibou mécanique, guide, donne les objectifs | Scène du hall (15,9) | `#ffb347` |
| Biscotte | Chienne-robot du snack, peureuse puis enthousiaste | Snack (2,13) | `#ff9ecf` |
| Le Glitch | Le méchant, visage violet/vert en pixels, nargue sans faire peur | Écran géant de l'atelier | `#c48bff` |
| Monsieur Lumen | Le créateur, présent seulement dans les 5 cassettes | — | `#ffd43b` (nom affiché : « Cassette ») |

Ton : mystérieux mais gentil. Pas de vraie peur, pas de violence.

## Progression (machine à états)

Chaque étape pose un **flag** dans `G.state.flags`. L'objectif affiché en haut de l'écran
vient de `objective()` dans `world.js`, qui suit le même ordre.

| # | Étape | Déclencheur | Flags posés | Effet |
|---|---|---|---|---|
| 1 | Arrivée | 1er `G.world.enter()` | `arrived` | Dialogue `S.arrive` + toast des contrôles |
| 2 | Rencontre du hibou | A sur le hibou | `metOwl` | `S.owlMeet` ; les yeux du Glitch peuvent apparaître |
| 3 | Borne 1 : Câble Serpent | A sur la borne (11,11), 1re victoire | `look-snake`, `snakeWin` | `S.snakeWin`, **nuit 2**, le hall s'allume |
| 4 | Porte du snack D | Avancer dans la porte, niveau ≥ 2 | `doorD` | `S.doorOpen` |
| 5 | Rencontre de Biscotte | A sur Biscotte | `metDog` | `S.dogMeet` |
| 6 | Borne 2 : Mur de Blocs | A sur la borne (4,26), 1re victoire | `look-tetris`, `tetrisWin` | `S.tetrisWin`, **nuit 3**, snack + réserve s'allument |
| 7 | Atteindre le niveau 4 | Rejouer, trouver des cassettes | — | — |
| 8 | Porte de l'atelier E | Avancer dans la porte, niveau ≥ 4 | `doorE` | `S.doorOpen` |
| 9 | Finale | A sur l'écran géant (exige `tetrisWin`) | `finale` | `S.finale`, **nuit 4**, +150 XP, carte « FIN DU CHAPITRE 1 », l'atelier s'allume |

Notes :
- Les bornes sont jouables à tout moment (pas besoin d'avoir parlé au hibou).
- Après la finale, le hibou et Biscotte ont de nouvelles répliques, l'écran géant affiche
  « MINUIT.EXE — 2 / 8 JEUX RÉPARÉS » et les yeux du Glitch n'apparaissent plus.
- `S.owl()` et `S.dog()` choisissent leur réplique selon les flags, **du plus avancé au moins avancé**.
  Une nouvelle étape doit être ajoutée au bon endroit dans ces fonctions et dans `objective()`.

## Portes

| Porte | Case | Niveau | Mène à | Logique |
|---|---|---|---|---|
| `D` | (8,13) | 2 | Snack + réserve | flag `doorD` |
| `E` | (19,8) | 4 | Atelier | flag `doorE` |
| `F` | (23,4) | 6 | Salle du chapitre 2 | **Toujours scellée** : `doorOpen()` ne gère que D et E |

Niveaux dans `DOOR_LEVEL`. Voyant de la porte : rouge (niveau trop bas), vert (niveau OK),
violet (scellée).

## Carte

Plan généré depuis `MAP_SRC` + `buildMap()` + `ENTITIES` (x = colonne, y = ligne).

```
    00000000001111111111222222222233
    01234567890123456789012345678901
 0  ###########o########o###########
 1  #########.....MMM......###o#####
 2  #########..............#.......#
 3  #########............W.#...3...#
 4  #########.W..........W.F.......#
 5  #########.W............#.......#
 6  #########...........c..#.......#
 7  #########..............#########
 8  #####o######?######E############
 9  #.......#,,,,SSHSS,,,,,##?#o####
10  #.......#,,,,SSSSS,,,i,#...KK..#
11  #.......#,,1,,,,,,,,,A,#.......#
12  #.T..T..#,,,,,,,,,,,,,,#.......#
13  #.B.....D,,,,,,,,,,,,,,,.......#
14  #.......#,,,,,,,,,,,,,,#.......#
15  #.T..T..#,,,,,,,,,,,,,,#.....c.#
16  #.......#,,,,,,,,,,,,,,#.......#
17  #.....c.#iA,,,,,,,,,,,,#########
18  #.......#,,,,,,,,,,,,,,#########
19  ####.##########,,###############
20  #CC...CC#tgggggppgggggggggggggtt
21  #C.....C#ggtg!gppggggggtgggggggt
22  #.......#ggggggppgggfgggggggcggt
23  #.....c.#gfggggppggggggggggtgggt
24  #.......#ggggggppggggggggggggggt
25  #......C#gggtggppggggggggggggfgt
26  #CC.2.CC#ggggggppgggggggtggggggt
27  #########ggfgggppggggggggg!ggggt
28  tttttttttggggggppggggggggggtgggt
29  tttttttttggtggg@pggggggggggggggt
30  tttttttttggggggppggggggfgggggggt
31  tttttttttttttttttttttttttttttttt
```

Légende des tuiles : `#` mur · `o` mur à minerai · `.` planches · `,` damier · `g` herbe ·
`f` fleurs · `p` chemin · `t` arbre · `S` scène · `T` table · `C` caisse · `K` bureau ·
`W` établi · `A` vieille borne cassée · `M` écran géant · `D` `E` `F` portes.
Bloquants (`SOLID`) : `# o t T C K W A M`.

Légende des entités : `@` départ (15,29) · `H` hibou · `B` Biscotte · `1` borne Snake ·
`2` borne Tetris · `3` borne verrouillée du chapitre 2 · `!` panneau · `?` affiche murale ·
`c` cassette · `i` info (vieille borne qu'on peut regarder).

### Zones et lumière

| Zone | Où (`zoneAt`) | Lumière ambiante (`ambient`) |
|---|---|---|
| `out` (dehors) | y ≥ 19 et x ≥ 9, ou y ≥ 27 | 0,5 (clair de lune) |
| `hall` | le reste du centre | 0,06 → 0,92 après `snakeWin` |
| `snack` (+ réserve) | x ≤ 8 et y ≥ 8 | 0,06 → 0,92 après `tetrisWin` |
| `atelier` | y ≤ 7 et x < 23 | 0,08 → 0,85 après `finale` |
| `bureau` | x ≥ 23 et 8 ≤ y ≤ 17 | 0,1 + lampe de bureau |
| `future` (chapitre 2) | y ≤ 7 et x ≥ 23 | 0,03 |

### Entités (`ENTITIES` dans `world.js`)

| id | type | Case | Action |
|---|---|---|---|
| `owl` | owl | (15,9) | Parler : `S.owlMeet` puis `S.owl()` |
| `dog` | dog | (2,13) | Parler : `S.dogMeet` puis `S.dog()` |
| `snake` | machine | (11,11) | Jouer au Câble Serpent |
| `tetris` | machine | (4,26) | Jouer au Mur de Blocs |
| `locked` | machine (`game: null`) | (27,3) | Texte « JEU N°3 — CHAPITRE 2 » |
| `screen` | screen (w = 3) | (14–16,1) | Finale ou texte d'attente |
| `sign1` | sign | (13,21) | `S.signs.entrance` |
| `sign2` | sign | (26,27) | `S.signs.forest` |
| `poster` | poster | (12,8) | `S.signs.poster` |
| `planning` | poster | (25,9) | `S.signs.planning` |
| `old1`, `old2` | info | (21,10), (9,17) | `S.signs.oldMachine` |
| `c1` … `c5` | cassette | voir ci-dessous | +20 XP + `S.cassettes[n]` |

### Cassettes de Monsieur Lumen

| n° | Case | Zone | Contenu |
|---|---|---|---|
| 1 | (29,15) | Bureau | Bienvenue, règles : ne jamais éteindre les bornes, être gentil avec les mascottes |
| 2 | (28,22) | Dehors | Création de Hibou-Boulon, ses yeux qui brillent |
| 3 | (6,17) | Snack | Biscotte, star maladroite du snack |
| 4 | (6,23) | Réserve | MINUIT.EXE, le jeu qui invente des jeux et apprend trop vite |
| 5 | (20,6) | Atelier | MINUIT.EXE refuse de s'éteindre ; « le Glitch déteste perdre » |

`S.cassetteCount = 5` : à changer si on ajoute des cassettes.

## Où sont les textes (`js/story.js`)

| Clé | Quand |
|---|---|
| `S.prologue` | Cartes d'introduction (tableau de textes simples, pas de répliques) |
| `S.arrive` | Première entrée dans le monde |
| `S.signs.*` | Panneaux, affiches, vieilles bornes (`entrance`, `forest`, `poster`, `planning`, `oldMachine`) |
| `S.owlMeet` / `S.owl()` | Hibou : rencontre / répliques suivantes selon l'avancement |
| `S.snakeLook` / `S.snakeWin` | Borne 1 : première approche / première victoire |
| `S.doorLocked(need)` / `S.doorOpen` / `S.doorSealed` | Portes |
| `S.dogMeet` / `S.dog()` | Biscotte |
| `S.tetrisLook` / `S.tetrisWin` | Borne 2 |
| `S.screenIdle` / `S.finale` / `S.ending` | Écran géant, finale, texte de la carte de fin |
| `S.cassettes[1..5]` | Les cassettes |

Textes encore écrits en dur dans `world.js` (fonction `interact`) : la question « Jouer au … ? »,
le message de record d'une borne réparée, le texte de la borne verrouillée et
« MINUIT.EXE — 2 / 8 JEUX RÉPARÉS » après la finale.
Les noms et règles des mini-jeux sont dans `title` / `goal` de chaque mini-jeu.

## Accroches déjà posées pour le chapitre 2

- Porte `F` scellée (niveau 6) vers la salle `future` (x 24–30, y 2–6), qui contient
  la borne verrouillée `locked` (rose, « JEU N°3 »).
- Le Glitch annonce 8 jeux en tout (2 réparés) : il en reste 6 à inventer.
- Titre annoncé dans `S.ending` : « Chapitre 2 : La Salle des Mascottes ».
- À mettre à jour en même temps : `S.ending`, le texte « 2 / 8 » dans `interact`,
  `objective()`, `S.owl()`, `S.dog()`, et `doorOpen()` pour la porte F.
