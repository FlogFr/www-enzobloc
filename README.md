# La Fabrique de Minuit

Un jeu d'aventure en blocs, dans le navigateur, créé pour **Enzo**.
**Jouer : https://enzobloc.fr** (fait pour le téléphone, en mode portrait).

Enzo est le nouveau technicien de nuit d'une vieille salle d'arcade, éteinte depuis 30 ans
par un virus : **le Glitch**. Il faut explorer le bâtiment à la lampe torche, rencontrer les
robots-mascottes, trouver les cassettes de l'inventeur, et surtout **gagner les mini-jeux des
bornes d'arcade** pour les réparer, gagner de l'XP et ouvrir les portes verrouillées.

- **Chapitre 1** (fini) : 2 bornes à réparer, 5 cassettes, 4 nuits, une confrontation avec le Glitch.
- **Mini-jeux** : « Le Câble Serpent » (snake) et « Le Mur de Blocs » (blocs qui tombent).
- **Chapitre 2** : « La Salle des Mascottes », annoncé dans le jeu, à venir.

## Commandes

| Action | Téléphone | Clavier |
|---|---|---|
| Marcher / diriger | Croix | Flèches, ZQSD ou WASD |
| Parler, jouer, valider, tourner une pièce | **A** (ou toucher l'écran dans un mini-jeu) | Espace, Entrée |
| Annuler, lâcher une pièce | **B** | Shift, Échap, X |
| Tourner le serpent / déplacer une pièce | Glisser le doigt sur le jeu | — |

La progression est sauvegardée automatiquement dans le navigateur.

## Lancer en local

```bash
python3 -m http.server 8000
```

Puis ouvrir http://localhost:8000. Aucune installation, aucun build : HTML, CSS et JavaScript pur.
Ouvrir `index.html` directement depuis le disque marche aussi.

## Documentation

| Fichier | Contenu |
|---|---|
| [CLAUDE.md](CLAUDE.md) | Règles du projet : public, style, contraintes techniques, publication |
| [docs/architecture.md](docs/architecture.md) | Fonctionnement du code : modules, entrées, état, mini-jeux, rendu |
| [docs/histoire-et-carte.md](docs/histoire-et-carte.md) | Histoire, étapes et flags, plan de la carte, entités, textes |
| [docs/recettes.md](docs/recettes.md) | Comment faire un changement courant, tester et publier |

## Publication

GitHub Pages publie la branche `main` sur https://enzobloc.fr à chaque push.
