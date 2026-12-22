# Histoire, progression et carte

Tout ce qu'il faut pour modifier l'histoire, ajouter une étape ou déplacer quelque chose
dans le monde. Les textes sont dans `js/story.js`, la logique dans `js/world.js`.
La version « pour Enzo » de l'histoire (avec les solutions) est dans `livre.html` :
**la garder cohérente avec ce fichier.**

## L'histoire en bref

Il y a 30 ans, la **Fabrique de Minuit** était une salle d'arcade géniale. Une nuit, tout s'est
éteint. **Enzo** est engagé comme technicien de nuit. Deux **korrigans** (lutins des légendes
bretonnes), **Elisa** et **Ingrid**, le rejoignent : le grésillement de la Fabrique les empêche
de danser. Ils découvrent que **MINUIT.EXE**, un jeu créé par **Monsieur Lumen** pour inventer
des jeux, est devenu **le Glitch** : il a éteint le bâtiment quand Lumen a voulu le couper.
Chaque borne réparée (en gagnant son mini-jeu) rallume une zone et donne un **objet magique**.
Avec les 6 objets, Enzo bat le Glitch au **Tape-Glitch**. Le Glitch devient **Glitchou** :
il voulait juste qu'on joue avec lui. Il est 6 h du matin, la Fabrique est sauvée.

Durée visée : **15 à 20 minutes** pour tout faire (7 jeux, 6 objets, toutes les quêtes).
Ne pas allonger les dialogues ni les objectifs des mini-jeux sans raccourcir ailleurs.

| Personnage | Rôle | Où | Couleur du nom |
|---|---|---|---|
| Enzo | Le joueur (casquette orange, uniforme bleu, lampe torche) | — | `#5fb0ff` |
| Elisa | Korrigan au bonnet rouge, lanterne, maligne ; rivale à la Recette Secrète, pose les devinettes | Cercle de champignons, puis suit Enzo | `#ff6b6b` |
| Ingrid | Korrigan au bonnet vert, tresses, rapide et mauvaise perdante ; rivale au Soleil et aux Wagonnets | Cercle de champignons, puis suit Enzo | `#7dff6b` |
| Hibou-Boulon | Mascotte hibou mécanique, guide ; a perdu son nœud papillon | Scène du hall (15,9) | `#ffb347` |
| Biscotte | Chienne-robot du snack, peureuse puis enthousiaste | Snack (2,13) | `#ff9ecf` |
| Le Glitch / Glitchou | Le méchant (voix de « grille-pain »), puis l'ami après le boss | Écran géant de l'atelier | `#c48bff` |
| Monsieur Lumen | Le créateur, seulement dans les 5 cassettes | — | `#ffd43b` (nom affiché : « Cassette ») |
| Robots-clients | Croquette (hamster), Glaçon (pingouin), Hippolyte (hippo), Grenouillette (grenouille) | Mini-jeu Pizzeria | — |
| Tic-Tac | Robot-horloge du 1, 2, 3 Soleil | Mini-jeu Soleil | — |

Ton : mignon, mystérieux, drôle. Jamais de vraie peur ni de violence.

## Progression

Chaque étape pose un **flag** dans `G.state.flags`. `step()` (dans `world.js`) calcule l'étape
actuelle : elle sert au bandeau d'objectif (`objective()`) et aux indices des korrigans (`hints()`).

| Nuit | Étape (`step()`) | Déclencheur | Flags posés | Effet |
|---|---|---|---|---|
| 1 | — | 1er `G.world.enter()` | `arrived` | `S.arrive` |
| 1 | `korri` | A sur Elisa ou Ingrid | `korriJoined` | `S.korriMeet` ; elles suivent Enzo ; B les appelle |
| 1 | `enter` / `owl` | A sur le hibou (exige `korriJoined`) | `metOwl` | `S.owlMeet` (donne aussi la quête du nœud papillon) |
| 1 | `snake` | 1re victoire au Câble Serpent | `look-snake`, `snakeWin` | `S.snakeWin`, objet Rallonge, **nuit 2**, le hall s'allume |
| 2 | `doorD` | Porte du snack, niveau ≥ 2 | `doorD` | — |
| 2 | `dog` | A sur Biscotte | `metDog` | `S.dogMeet` |
| 2 | `snack` | 1res victoires Pizzeria, Recette, Mur | `pizzeriaWin`, `memoireWin`, `tetrisWin` | snack et réserve s'allument ; quand les 3 sont faites : `snackDone`, `S.snackDone`, **nuit 3** |
| 3 | `level4` / `doorE` | Porte de l'atelier, niveau ≥ 4 | `doorE` | — |
| 3 | `screen` | A sur l'écran géant | `screenTalk` | `S.screenTalk` (le Glitch raconte) |
| 3 | `soleil` | 1re victoire au Soleil | `soleilWin` | l'atelier s'allume |
| 3 | `level5` / `doorF` | Porte violette, niveau ≥ 5 | `doorF` | — |
| 3 | `wagonnet` | 1re victoire aux Wagonnets | `wagonnetWin` | la mine s'allume ; à 6 bornes : `allFixed`, `S.allFixed`, **nuit 4** |
| 4 | `boss` | A sur l'écran géant avec 6 bornes réparées | `bossWin` | `S.bossIntro`, Tape-Glitch, `S.bossWin`, cartes « 06:00 » et « FIN » avec le bilan |
| — | `done` | Après le boss | — | tout est éclairé ; l'objectif montre les quêtes restantes |

Notes :
- Les bornes sont jouables dès qu'on y accède. `playMachine()` est générique : elle lit
  `S[id + 'Look']`, `S[id + 'Win']` et pose `id + 'Win'`.
- `progressBeats()` gère les nuits et les menaces du Glitch après chaque première victoire.
- `G.fixedCount()` compte les mini-jeux gagnés (hors boss). « 6 » est écrit en dur dans
  `S.screenWait`, `S.allFixed`, `progressBeats()`, `ending()`, le menu et la barre d'objets du boss.
- `S.owl()`, `S.dog()` et `step()` testent les flags du plus avancé au moins avancé.

## Quêtes secondaires et blagues

| Quête | Comment | Récompense | Flags |
|---|---|---|---|
| 5 cassettes | Marcher dessus | +20 XP chacune, +100 pour les 5 | `G.state.cassettes` |
| Nœud papillon | Parler au hibou, ouvrir le four du snack (1,17), revenir au hibou | +40 XP | `bow`, `bowReturned` |
| Devinettes d'Elisa | B dans le monde → « Une devinette » (3 au total, `S.riddles`) | +25 XP chacune | `riddle0..2` |

Blagues cachées (entités `info` / `poster` / `sign`, textes dans `S.signs`) :
`mushroom` (champignon qui parle), `wc`, `employee`, `computer`, `crate`, `oven` (pizza de 1996),
`oldMachine`, `planning`, `rails`, `forest`, `poster`, `entrance`.

## Objets (un par mini-jeu, `G.ITEMS` dans `story.js`)

| Mini-jeu (`item`) | Objet | Effet au boss (`boss.js`, `useItem`) |
|---|---|---|
| snake | `rallonge` Rallonge Dorée | −6 PV |
| pizzeria | `pizza` Pizza Extra-Piquante | −7 PV |
| memoire | `sablier` Sablier de Farine | ralenti 5 s, temps en pause |
| tetris | `brique` Brique Incassable | −5 PV |
| soleil | `lunettes` Lunettes de Soleil | tous les trous vides se remplissent, rien ne bouge 4 s |
| wagonnet | `lanterne` Lanterne des Korrigans | les 9 trous se remplissent (30 % de dorés) |

L'objet est donné par `core.js` à la première victoire (champ `item` du mini-jeu).
L'ordre dans la barre du boss est l'ordre où ils ont été gagnés (`G.state.items`).

## Portes

| Porte | Case | Niveau | Mène à |
|---|---|---|---|
| `D` | (8,13) | 2 | Snack + réserve |
| `E` | (19,8) | 4 | Atelier |
| `F` | (23,4) | 5 | Mine aux wagonnets (porte violette) |

Niveaux dans `DOOR_LEVEL`. Flag d'ouverture : `'door' + lettre`. Voyant rouge (niveau trop bas)
ou vert (niveau OK).

## Carte

Plan généré par le script de [recettes.md](recettes.md#régénérer-le-plan-ascii-de-la-carte)
(x = colonne, y = ligne).

```
    00000000001111111111222222222233
    01234567890123456789012345678901
 0  ###########o########o###########
 1  #########.....MMM......###o#####
 2  #########..............#.......#
 3  #########...5........W.#...6...#
 4  #########.W..........W.F.......#
 5  #########.W............#rrrrrrr#
 6  #########...........c..#!......#
 7  #########..............#########
 8  #####o######?######E#?##########
 9  #.......#,,,,SSHSS,,,,,##?#o#?##
10  #...3.2.#,,,,SSSSS,,,i,#...Ki..#
11  #.......#,,1,,,,,,,,,A,#.......#
12  #.T..T..#,,,,,,,,,,,,,,#.......#
13  #.B.....D,,,,,,,,,,,,,,,.......#
14  #.......#,,,,,,,,,,,,,,#.......#
15  #.T..T..#,,,,,,,,,,,,,,#.....c.#
16  #.......#,,,,,,,,,,,,,,#.......#
17  #O....c.#iA,,,,,,,,,,,,#########
18  #.......#,,,,,,,,,,,,,,#########
19  ####.##########,,###############
20  #CC...Ci#tgggggppgggggggggggggtt
21  #C.....C#ggtg!gppggggggtgggggggt
22  #.......#ggggggppgggfgggggggcggt
23  #.....c.#gfggggppggmmmgggggtgggt
24  #.......#ggggggppggkkmgggggggggt
25  #......C#gggtggppgggmmgggggggfgt
26  #CC.4.CC#ggggggppgggggggtggggggt
27  #########ggfgggppggggggggg!ggggt
28  tttttttttggggggppggggggggggtgggt
29  tttttttttggtggg@pggggggggigggggt
30  tttttttttggggggppggggggfgggggggt
31  tttttttttttttttttttttttttttttttt
```

Légende des tuiles : `#` mur · `o` mur à minerai · `.` planches · `,` damier · `g` herbe ·
`f` fleurs · `p` chemin · `t` arbre · `m` champignon · `r` rails · `S` scène · `T` table ·
`C` caisse · `K` bureau · `W` établi · `A` vieille borne · `O` four · `M` écran géant ·
`D` `E` `F` portes. Bloquants (`SOLID`) : `# o t T C K W A M m O`.

Légende des entités : `@` départ (15,29) · `k` korrigans (avant de les rencontrer) · `H` hibou ·
`B` Biscotte · bornes `1` Câble Serpent, `2` Pizzeria, `3` Recette Secrète, `4` Mur de Blocs,
`5` 1-2-3 Soleil, `6` Wagonnets · `!` panneau · `?` affiche murale · `c` cassette · `i` info.
Le four (1,17) et l'écran géant (14–16,1) sont aussi des entités.

### Zones et lumière

| Zone | Où (`zoneAt`) | Lumière ambiante (`ambient`) |
|---|---|---|
| `out` (dehors) | y ≥ 19 et x ≥ 9, ou y ≥ 27 | 0,5 (clair de lune) |
| `hall` | le centre | 0,06 → 0,92 après le Câble Serpent |
| `snack` | x ≤ 8 et 8 ≤ y ≤ 19 | 0,06 → 0,92 après la Pizzeria |
| `reserve` | x ≤ 8 et y ≥ 20 | 0,06 → 0,92 après le Mur de Blocs |
| `atelier` | y ≤ 7 et x < 23 | 0,08 → 0,88 après le Soleil |
| `mine` | y ≤ 7 et x ≥ 23 | 0,04 → 0,88 après les Wagonnets |
| `bureau` | x ≥ 23 et 8 ≤ y ≤ 17 | 0,1 + lampe de bureau |
| tout | après `bossWin` | 0,95 (dehors 0,8 : l'aube) |

La lanterne d'Elisa éclaire autour d'elle quand les korrigans suivent Enzo.

### Entités (`ENTITIES` dans `world.js`)

| id | type | Case | Action |
|---|---|---|---|
| `elisa`, `ingrid` | korri (`show` : avant `korriJoined`) | (20,24), (19,24) | `S.korriMeet` |
| `owl` | owl | (15,9) | `S.owlAlone` / `S.owlMeet` / nœud / `S.owl()` |
| `dog` | dog | (2,13) | `S.dogMeet` puis `S.dog()` |
| `snake`, `memoire`, `pizzeria` | machine | (11,11), (4,10), (6,10) | `playMachine` |
| `tetris`, `soleil`, `wagonnet` | machine | (4,26), (12,3), (27,3) | `playMachine` |
| `screen` | screen (w = 3) | (14–16,1) | `screenInteract` : discussion, attente, boss |
| `sign1`, `sign2`, `sign3` | sign | (13,21), (26,27), (24,6) | `entrance`, `forest`, `rails` |
| `poster`, `wc`, `planning`, `employee` | poster | (12,8), (21,8), (25,9), (29,9) | textes du même nom |
| `c1` … `c5` | cassette | (29,15), (28,22), (6,17), (6,23), (20,6) | `pickCassette` |
| `oven` | oven | (1,17) | nœud papillon ou blague |
| `old1`, `old2`, `computer`, `crate`, `mushroom` | info | (21,10), (9,17), (28,10), (7,20), (25,29) | blagues |

## Où sont les textes (`js/story.js`)

| Clé | Quand |
|---|---|
| `S.prologue` | Cartes d'introduction |
| `S.arrive`, `S.korriMeet` | Arrivée, rencontre des korrigans |
| `S.hints[étape]`, `S.korriAsk` | Indices des korrigans (bouton B) ; `snack` et `level` sont des fonctions |
| `S.riddles`, `S.riddleGood`, `S.riddleBad`, `S.riddlesDone` | Devinettes |
| `S.signs.*` | Panneaux, affiches, blagues |
| `S.owlAlone`, `S.owlMeet`, `S.owl()`, `S.bowFound`, `S.bowReturn` | Hibou et nœud papillon |
| `S.<jeu>Look`, `S.<jeu>Win` | Chaque borne : première approche, première victoire |
| `S.doorLocked(need)`, `S.doorOpen` | Portes |
| `S.dogMeet`, `S.dog()`, `S.snackDone` | Biscotte, fin du snack |
| `S.screenIdle`, `S.screenTalk`, `S.screenWait()`, `S.allFixed` | Écran géant |
| `S.bossIntro`, `S.bossWin`, `S.screenAfter`, `S.endingTitle`, `S.endingThanks` | Boss et fin |
| `S.deaths[jeu]` | Morts rigolotes (une tirée au hasard à chaque défaite) |
| `S.cassettes[1..5]`, `S.cassetteCount` | Cassettes |
| `G.ITEMS[id]` | Nom, description et phrase du boss de chaque objet |

Textes encore dans le code : la question « Jouer à … ? » et le message de record (`playMachine`),
les bandeaux et règles de chaque mini-jeu (`title`, `goal`, bannières dans `render`),
et les messages pendant le boss (`boss.js`).
