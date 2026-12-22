# La Fabrique de Minuit

Un jeu d'aventure en blocs, dans le navigateur, créé pour **Enzo**.
**Jouer : https://enzobloc.fr** (fait pour le téléphone, en mode portrait).

Enzo est le nouveau technicien de nuit d'une vieille salle d'arcade, éteinte depuis 30 ans
par un virus : **le Glitch**. Avec deux korrigans farceuses, **Elisa** et **Ingrid**, il explore
le bâtiment à la lampe torche, rencontre les robots-mascottes et **gagne les mini-jeux des
bornes d'arcade** pour les réparer, gagner de l'XP, ouvrir les portes et récolter 6 objets
magiques. Avec eux, il affronte le Glitch dans un dernier combat.

- **7 jeux** : le Câble Serpent, la Pizzeria en folie, la Recette Secrète (contre Elisa),
  le Mur de Blocs, 1-2-3 Soleil (contre Ingrid), la Course des Wagonnets (contre Ingrid)
  et le boss **Tape-Glitch**.
- **Quêtes** : 5 cassettes cachées, le nœud papillon du hibou, 3 devinettes, des blagues cachées.
- Si un jeu est trop dur, il devient plus facile après 2 défaites de suite.
- L'aventure complète dure **15 à 20 minutes**.
- **[Le Livre de la Fabrique](https://enzobloc.fr/livre.html)** raconte toute l'histoire et donne les solutions.

## Commandes

| Action | Téléphone | Clavier |
|---|---|---|
| Marcher / diriger | Croix | Flèches, ZQSD ou WASD |
| Parler, jouer, valider, tourner une pièce | **A** (ou toucher l'écran dans un mini-jeu) | Espace, Entrée |
| Parler aux korrigans (indice, devinette), lâcher une pièce, utiliser un objet | **B** | Shift, Échap, X |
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
| [livre.html](livre.html) | Le livre pour Enzo : histoire, guide, astuces et solutions |
| [CLAUDE.md](CLAUDE.md) | Règles du projet : public, style, contraintes techniques, publication |
| [docs/architecture.md](docs/architecture.md) | Fonctionnement du code : modules, entrées, état, mini-jeux, rendu |
| [docs/histoire-et-carte.md](docs/histoire-et-carte.md) | Histoire, étapes et flags, plan de la carte, entités, textes |
| [docs/recettes.md](docs/recettes.md) | Comment faire un changement courant, tester et publier |

## Publication

GitHub Pages publie la branche `main` sur https://enzobloc.fr à chaque push.
