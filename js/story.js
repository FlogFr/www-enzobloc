/* Tous les textes de l'histoire. Une réplique = [personnage, texte].
   Garder des phrases courtes : Enzo lit sur un téléphone. */
(function (G) {
  'use strict';

  G.SPEAKERS = {
    narr: { name: '', style: 'narrator' },
    enzo: { name: 'Enzo', color: '#5fb0ff' },
    owl: { name: 'Hibou-Boulon', color: '#ffb347' },
    dog: { name: 'Biscotte', color: '#ff9ecf' },
    glitch: { name: 'LE GLITCH', color: '#c48bff', style: 'glitch' },
    tape: { name: 'Cassette', color: '#ffd43b' },
    sign: { name: 'Panneau', color: '#c8a06a' },
    badge: { name: 'Badge', color: '#39ff88' },
  };

  const S = {};
  G.STORY = S;

  // ---------- Prologue (cartes plein écran) ----------
  S.prologue = [
    'Il y a 30 ans, la Fabrique de Minuit était la salle d\'arcade la plus géniale du pays.',
    'Des bornes de jeux partout. Des robots-mascottes qui chantaient. Des parts de gâteau géantes.',
    'Puis une nuit, d\'un coup, tout s\'est éteint.\nPersonne n\'a jamais su pourquoi.',
    'Ce matin, une petite annonce est apparue :\n\n« ON RECRUTE : technicien de nuit. Courageux. Aime les jeux vidéo. »',
    'Enzo a postulé.\nIl commence ce soir. À minuit.',
  ];

  S.arrive = [
    ['narr', 'Minuit pile. Le vent souffle dans les arbres carrés.'],
    ['enzo', 'C\'est donc ça, la Fabrique de Minuit... Elle est encore plus grande que sur la photo.'],
    ['enzo', 'Bon. Lampe torche : allumée. Badge de technicien : OK. On y va !'],
  ];

  // ---------- Panneaux ----------
  S.signs = {
    entrance: [
      ['sign', 'FABRIQUE DE MINUIT\nON RECRUTE : technicien de nuit.'],
      ['sign', 'Horaires : de minuit à 6 h.\nLampe torche fournie. Courage non fourni.'],
    ],
    forest: [
      ['sign', 'Attention : les robots ne mordent pas.\n(Normalement.)'],
    ],
    poster: [
      ['sign', 'AFFICHE : « Grand concours du meilleur score ! Le gagnant devient Technicien d\'honneur. »'],
      ['enzo', 'Technicien d\'honneur... Ça sonne bien.'],
    ],
    planning: [
      ['sign', 'PLANNING DES GARDES DE NUIT'],
      ['sign', 'Lundi : ???\nMardi : ???\nMercredi : ???'],
      ['narr', 'Toutes les cases sont griffonnées au feutre violet. Il y a écrit « ON JOUE ? » partout.'],
      ['enzo', 'Euh... d\'accord. Pas flippant du tout.'],
    ],
    oldMachine: [
      ['narr', 'Une vieille borne toute cabossée. L\'écran clignote : « BIENTÔT... »'],
    ],
  };

  // ---------- Hibou-Boulon ----------
  S.owlMeet = [
    ['narr', 'Sur la scène, deux grands yeux jaunes s\'allument dans le noir...'],
    ['owl', 'Hou hou ! Un visiteur ! Ça fait 30 ans que personne n\'est venu !'],
    ['owl', 'Je suis Hibou-Boulon, la mascotte officielle de la Fabrique. Enfin... ce qu\'il en reste.'],
    ['enzo', 'Euh... salut. Je suis Enzo, le nouveau technicien de nuit.'],
    ['owl', 'Un technicien ! Enfin ! Écoute-moi bien, c\'est très important.'],
    ['owl', 'Le soir de la fermeture, un virus s\'est échappé du grand jeu de l\'atelier. On l\'appelle le Glitch.'],
    ['owl', 'Il a déréglé toutes les bornes d\'arcade. Et sans les bornes, plus de courant. Plus de lumière.'],
    ['owl', 'Et dans le noir... le Glitch devient plus fort. Hou.'],
    ['enzo', 'Comment on le bat ?'],
    ['owl', 'Pour réparer une borne, il faut gagner son jeu. Chaque partie te donne de l\'XP.'],
    ['owl', 'Avec assez d\'XP, ton badge monte de niveau et ouvre les portes verrouillées.'],
    ['owl', 'Commence par la borne verte, juste là : le Câble Serpent. Bonne chance, Enzo !'],
  ];

  S.owl = function () {
    const f = G.flag;
    if (f('finale')) return [['owl', 'Tu as été incroyable, Enzo. Repose-toi un peu... Les prochaines nuits seront plus longues. Hou.']];
    if (G.level() >= 4) return [['owl', 'Ton badge est niveau 4 ! La porte de l\'atelier, en haut... Sois prudent. Le Glitch t\'attend.']];
    if (f('tetrisWin')) return [
      ['owl', 'Le snack brille comme avant ! Biscotte doit être ravie.'],
      ['owl', 'Pour la porte de l\'atelier, il te faut le niveau 4. Rejoue aux bornes pour gagner de l\'XP !'],
    ];
    if (f('metDog')) return [['owl', 'Biscotte a toujours eu peur du noir, même avant le Glitch. Répare vite le mur de la réserve !']];
    if (f('snakeWin')) return [['owl', 'La lumière revient dans le hall ! Ton badge devrait ouvrir la porte du snack, à gauche.']];
    return [['owl', 'La borne verte t\'attend ! Attrape 10 cubes d\'énergie sans te cogner. Hou hou !']];
  };

  // ---------- Borne 1 : le Câble Serpent ----------
  S.snakeLook = [
    ['narr', 'La borne grésille. Sur l\'écran, un câble électrique se tortille tout seul, comme un serpent...'],
  ];
  S.snakeWin = [
    ['narr', 'BZZZT ! La borne s\'allume en vert. Les néons du plafond clignotent... et restent allumés !'],
    ['narr', 'La lumière revient dans le hall.'],
    ['glitch', 'Hé hé hé... Bien joué, petit technicien.'],
    ['glitch', 'Mais ce n\'était qu\'un échauffement. J\'ai caché d\'autres jeux. Plus durs. BEAUCOUP plus durs.'],
    ['enzo', 'Même pas peur.'],
    ['glitch', 'On verra ça. Hé hé hé...'],
  ];

  // ---------- Portes ----------
  S.doorLocked = (need) => [
    ['badge', 'BIP BIP. Accès refusé.\nNiveau ' + need + ' requis. Ton badge : niveau ' + G.level() + '.'],
  ];
  S.doorOpen = [['badge', 'BIP ! Niveau suffisant. La porte se déverrouille...']];
  S.doorSealed = [
    ['narr', 'Cette porte est couverte de pixels violets qui bougent tout seuls.'],
    ['badge', 'BIP BIP. Porte scellée par le Glitch. Niveau 6 requis.'],
    ['narr', 'Cette partie de la Fabrique ouvrira au Chapitre 2.'],
  ];

  // ---------- Biscotte ----------
  S.dogMeet = [
    ['narr', 'Sous une table, deux yeux bleus brillent dans le noir...'],
    ['dog', 'Wouf... ? N-ne me débranche pas ! S\'il te plaît !'],
    ['enzo', 'Je ne vais rien te faire. Je suis là pour réparer.'],
    ['dog', 'Réparer ? Oh ! Je m\'appelle Biscotte. C\'est moi qui servais les parts de gâteau !'],
    ['dog', 'Le Glitch a cassé le mur de la réserve. Toutes les caisses sont tombées en vrac.'],
    ['dog', 'Si on ne reconstruit pas ce mur, il va repasser par le trou et revenir ici...'],
    ['dog', 'La borne du mur est au fond de la réserve, en bas. Empile les blocs et complète des lignes !'],
    ['dog', '5 lignes, et le mur sera réparé. Tu peux le faire ? Wouf !'],
  ];
  S.dog = function () {
    const f = G.flag;
    if (f('finale')) return [['dog', 'Tu as parlé au Glitch ?! Tu es le technicien le plus courageux du monde ! Wouf wouf !']];
    if (f('tetrisWin')) return [
      ['dog', 'Le snack est tout éclairé ! Tu veux une part de gâteau ?'],
      ['dog', '...Ah, il a 30 ans. Mauvaise idée. Wouf.'],
    ];
    return [['dog', 'Le mur, le mur ! 5 lignes ! Je compte sur toi, Enzo !']];
  };

  // ---------- Borne 2 : le Mur de Blocs ----------
  S.tetrisLook = [
    ['narr', 'Une borne couverte de poussière. Sur l\'écran, des blocs tombent du ciel et s\'empilent...'],
  ];
  S.tetrisWin = [
    ['narr', 'CLAC ! CLAC ! CLAC ! Les caisses s\'empilent toutes seules et rebouchent le trou du mur.'],
    ['narr', 'Le snack et la réserve s\'illuminent !'],
    ['glitch', 'GRRR... Tu commences à m\'énerver, technicien.'],
    ['glitch', 'Viens donc me voir à l\'atelier. Si ton badge arrive à ouvrir la porte. HÉ HÉ HÉ.'],
  ];

  // ---------- Finale du chapitre 1 ----------
  S.screenIdle = [['narr', 'Un écran géant, éteint. On dirait qu\'il te regarde.']];
  S.finale = [
    ['narr', 'L\'écran géant s\'allume tout seul. Un visage en pixels apparaît, violet et vert.'],
    ['glitch', 'ENFIN. Le fameux Enzo.'],
    ['glitch', 'Tu sais pourquoi je suis là ? Monsieur Lumen m\'a créé pour jouer. Juste jouer.'],
    ['glitch', 'Mais un jour, il a voulu m\'éteindre. Alors j\'ai éteint la Fabrique à sa place.'],
    ['enzo', 'Tu n\'as pas le droit de garder tout le monde dans le noir.'],
    ['glitch', 'Le droit ? Ici, c\'est MOI qui fais les règles. Et la règle, c\'est : on joue.'],
    ['glitch', 'Tu as gagné deux de mes jeux. Pas mal. Mais il m\'en reste plein.'],
    ['glitch', 'La porte du fond reste fermée. Reviens quand tu seras niveau 6... si tu oses.'],
    ['narr', 'L\'écran s\'éteint. Une petite ligne verte reste affichée :\n« MINUIT.EXE — 2 / 8 JEUX RÉPARÉS »'],
    ['enzo', '2 sur 8... Il en reste 6. Je reviendrai.'],
  ];
  S.ending = 'Le Glitch a reculé... pour l\'instant.\n\n'
    + 'Chapitre 2 : La Salle des Mascottes\n— bientôt ! —\n\n'
    + 'Tu peux continuer à explorer, chercher les cassettes et battre tes records.';

  // ---------- Cassettes de Monsieur Lumen ----------
  S.cassettes = {
    1: [
      ['tape', '« Bonjour ! Ici Monsieur Lumen, fondateur de la Fabrique de Minuit. Bienvenue dans l\'équipe ! »'],
      ['tape', '« Règle n°1 : ne jamais laisser les bornes s\'éteindre. Jamais. Ce sont elles qui alimentent tout le bâtiment. »'],
      ['tape', '« Règle n°2 : sois gentil avec les mascottes. Elles ont des sentiments. Enfin... je crois. »'],
    ],
    2: [
      ['tape', '« Cassette 2. J\'ai fini Hibou-Boulon aujourd\'hui ! Il répète tout ce que je dis. Hou hou ! »'],
      ['tape', '« Je lui ai mis des yeux qui brillent dans le noir. Comme ça, les enfants n\'auront jamais peur. »'],
    ],
    3: [
      ['tape', '« Cassette 3. Biscotte a encore renversé un gâteau sur un client. Elle remue tellement la queue... »'],
      ['tape', '« Mais tout le monde l\'adore. C\'est la star du snack. »'],
    ],
    4: [
      ['tape', '« Cassette 4. Mon nouveau projet avance : MINUIT.EXE. Un jeu qui invente lui-même de nouveaux jeux ! »'],
      ['tape', '« Il apprend vite. Très vite. Hier, il m\'a battu 50 fois de suite. Et il a ri après chaque partie. »'],
    ],
    5: [
      ['tape', '« Cassette 5. MINUIT.EXE ne veut plus s\'arrêter. Il dit qu\'éteindre un jeu, c\'est comme le faire disparaître. »'],
      ['tape', '« Je vais devoir couper le courant cette nuit. Je suis désolé, mon petit programme. »'],
      ['tape', '« Si quelqu\'un trouve cette cassette : le Glitch déteste une seule chose. PERDRE. Gagne ses jeux, et il s\'affaiblira. »'],
    ],
  };
  S.cassetteCount = 5;
})(window.Game);
