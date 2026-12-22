/* Tous les textes de l'histoire. Une réplique = [personnage, texte].
   Garder des phrases courtes : Enzo lit sur un téléphone. */
(function (G) {
  'use strict';

  G.SPEAKERS = {
    narr: { name: '', style: 'narrator' },
    enzo: { name: 'Enzo', color: '#5fb0ff' },
    owl: { name: 'Hibou-Boulon', color: '#ffb347' },
    dog: { name: 'Biscotte', color: '#ff9ecf' },
    elisa: { name: 'Elisa', color: '#ff6b6b' },
    ingrid: { name: 'Ingrid', color: '#7dff6b' },
    glitch: { name: 'LE GLITCH', color: '#c48bff', style: 'glitch' },
    glitchou: { name: 'Glitchou', color: '#c48bff' },
    tape: { name: 'Cassette', color: '#ffd43b' },
    sign: { name: 'Panneau', color: '#c8a06a' },
    badge: { name: 'Badge', color: '#39ff88' },
    mush: { name: 'Champignon', color: '#ff8a8a' },
  };

  // Un objet par mini-jeu (gagné à la première victoire), utilisé contre le boss.
  G.ITEMS = {
    rallonge: { name: 'Rallonge Dorée', desc: 'Un câble qui brille. Il fait « bzzz » quand on le chatouille.', boss: 'Rallonge Dorée : BZZZT ! Le Glitch est électrocuté !' },
    pizza: { name: 'Pizza Extra-Piquante', desc: 'Même les robots pleurent rien qu\'en la regardant.', boss: 'Pizza Extra-Piquante : le Glitch croque... ATCHOUM !' },
    sablier: { name: 'Sablier de Farine', desc: 'Quand on le retourne, le temps ralentit.', boss: 'Sablier de Farine : tout ralentit pendant 5 secondes...' },
    brique: { name: 'Brique Incassable', desc: 'Lourde, solide, parfaite pour faire « BONK ».', boss: 'Brique Incassable : BONK ! En plein sur le Glitch !' },
    lunettes: { name: 'Lunettes de Soleil', desc: 'Super classe. Elles protègent de tous les flashs.', boss: 'Lunettes de Soleil : tu reflètes son flash. Il est ébloui !' },
    lanterne: { name: 'Lanterne des Korrigans', desc: 'Sa lumière fait sortir tout ce qui se cache.', boss: 'Lanterne des Korrigans : tous les Glitchons sortent d\'un coup !' },
  };

  const S = {};
  G.STORY = S;

  // ---------- Prologue (cartes plein écran) ----------
  S.prologue = [
    'Il y a 30 ans, la Fabrique de Minuit était la salle d\'arcade la plus géniale du pays.',
    'Des bornes de jeux partout. Des robots-mascottes qui chantaient. Des pizzas géantes.',
    'Puis une nuit, d\'un coup, tout s\'est éteint.\nPersonne n\'a jamais su pourquoi.',
    'Ce matin, une petite annonce est apparue :\n\n« ON RECRUTE : technicien de nuit. Courageux. Aime les jeux vidéo. »',
    'Enzo a postulé.\nIl commence ce soir. À minuit.',
  ];

  S.arrive = [
    ['narr', 'Minuit pile. Le vent souffle dans les arbres carrés.'],
    ['enzo', 'Voilà la Fabrique de Minuit... Lampe torche : allumée. Badge : OK.'],
    ['narr', 'Sur la droite, deux petites lumières dansent dans un cercle de champignons...'],
  ];

  // ---------- Les korrigans ----------
  S.korriMeet = [
    ['narr', 'Deux petites créatures en bonnet pointu sautillent au milieu des champignons.'],
    ['ingrid', 'Hé ! Un grand ! Il nous a vues, Elisa !'],
    ['elisa', 'Bonsoir, grand humain. Nous sommes des korrigans. Moi, c\'est Elisa.'],
    ['elisa', 'Et la petite pile électrique, c\'est Ingrid.'],
    ['ingrid', 'Je suis pas petite. Je suis COMPACTE.'],
    ['enzo', 'Des korrigans ? Comme dans les légendes de Bretagne ?'],
    ['elisa', 'Exactement. Les korrigans adorent trois choses : danser, faire des farces... et JOUER.'],
    ['ingrid', 'Mais la Fabrique fait « bzzt bzzt » toute la nuit. Impossible de danser en rythme !'],
    ['elisa', 'Tu vas la réparer ? Alors on vient avec toi.'],
    ['ingrid', 'Et on va te battre à tous les jeux. Hé hé !'],
    ['narr', 'Elisa et Ingrid te suivent maintenant partout.\nAppuie sur B pour leur demander un indice ou une devinette.'],
  ];

  // Indices donnés par les korrigans (bouton B), selon l'étape (voir step() dans world.js).
  S.hints = {
    enter: [['ingrid', 'La grande porte, en haut du chemin ! Allez, allez !']],
    owl: [['elisa', 'Quelqu\'un nous regarde depuis la scène, au fond du hall. Avec des yeux... très jaunes.']],
    snake: [
      ['elisa', 'La borne verte, à gauche dans le hall. Évite les pierres.'],
      ['ingrid', 'Et ne te mords pas la queue. C\'est pas poli.'],
    ],
    doorD: [['ingrid', 'Ton badge est niveau 2 ! La porte du snack, à gauche du hall.']],
    dog: [['elisa', 'J\'entends quelqu\'un trembler dans le snack. Sous une table...']],
    snack: (names) => [['elisa', 'Il reste à réparer : ' + names + '.']],
    level: (need) => [
      ['ingrid', 'Il te faut le niveau ' + need + ' pour la prochaine porte.'],
      ['elisa', 'La Pizzeria en folie donne plein d\'XP. Et les cassettes aussi !'],
    ],
    doorE: [['ingrid', 'La porte de l\'atelier, en haut du hall. Ton badge est prêt !']],
    screen: [['elisa', 'L\'écran géant de l\'atelier grésille. Quelqu\'un veut nous parler...']],
    soleil: [['ingrid', '1, 2, 3 Soleil ! C\'est MON jeu. La borne est dans l\'atelier. Je vais t\'écraser !']],
    doorF: [['elisa', 'La porte violette, à droite dans l\'atelier. Elle demande le niveau 5.']],
    wagonnet: [['ingrid', 'Les wagonnets ! Gauche, milieu, droite... Le premier au bout du tunnel gagne !']],
    boss: [
      ['elisa', 'Tu as les 6 objets. Le Glitch t\'attend dans l\'écran géant.'],
      ['ingrid', 'On est avec toi ! Enfin... derrière toi. Un peu loin derrière.'],
    ],
    done: [['ingrid', 'On a gagné ! On danse ?'], ['elisa', 'As-tu trouvé les 5 cassettes et le nœud papillon du hibou ?']],
  };
  S.korriAsk = [['elisa', 'Tu veux un indice ou une devinette ?']];

  // Devinettes d'Elisa : good = index de la bonne réponse (0 = A, 1 = B).
  S.riddles = [
    { q: 'Qu\'est-ce qui a des touches, mais n\'ouvre jamais de porte ?', a: ['Un clavier', 'Une clé'], good: 0 },
    { q: 'Plus il y en a, moins on voit. Qu\'est-ce que c\'est ?', a: ['La lumière', 'Le noir'], good: 1 },
    { q: 'Qu\'est-ce qui court partout, mais ne bouge jamais ?', a: ['Une route', 'Un korrigan'], good: 0 },
  ];
  S.riddleGood = [['elisa', 'Bonne réponse ! Tu as un cerveau de korrigan. +25 XP !']];
  S.riddleBad = [['ingrid', 'Raté ! Ha ha ! Tu pourras réessayer plus tard.']];
  S.riddlesDone = [['elisa', 'Je n\'ai plus de devinettes. Tu les as toutes trouvées !']];

  // ---------- Panneaux et blagues cachées ----------
  S.signs = {
    entrance: [
      ['sign', 'FABRIQUE DE MINUIT\nON RECRUTE : technicien de nuit.'],
      ['sign', 'Horaires : de minuit à 6 h.\nLampe torche fournie. Courage non fourni.'],
    ],
    forest: [['sign', 'Attention : les robots ne mordent pas.\n(Normalement.)']],
    poster: [
      ['sign', 'AFFICHE : « Grand concours du meilleur score ! Le gagnant devient Technicien d\'honneur. »'],
      ['enzo', 'Technicien d\'honneur... Ça sonne bien.'],
    ],
    planning: [
      ['sign', 'PLANNING DES GARDES DE NUIT\nLundi : ???  Mardi : ???  Mercredi : ???'],
      ['narr', 'Toutes les cases sont griffonnées au feutre violet : « ON JOUE ? »'],
    ],
    oldMachine: [['narr', 'Une vieille borne cabossée. L\'écran affiche : « BIENTÔT... »\nÇa fait 30 ans que c\'est bientôt.']],
    wc: [['sign', 'TOILETTES — Hors service depuis 30 ans.'], ['ingrid', 'Même les fantômes doivent se retenir.']],
    employee: [['sign', 'EMPLOYÉ DU MOIS : une chaise.\nJamais en retard. Jamais malade. Jamais un mot plus haut que l\'autre.']],
    computer: [['narr', 'Un post-it est collé sur l\'écran : « Mot de passe : motdepasse ».'], ['elisa', 'Sécurité maximale.']],
    mushroom: [
      ['narr', 'Un champignon te regarde. Si, si.'],
      ['mush', 'Je ne suis pas un champignon. Je suis un parapluie très timide.'],
      ['elisa', 'Ne l\'écoute pas. Il dit ça à tout le monde.'],
    ],
    crate: [['narr', 'Une caisse marquée : « 200 ballons dégonflés et un rêve ».']],
    rails: [['sign', 'MINE AUX WAGONNETS\nVitesse maximum : TRÈS VITE.'], ['ingrid', 'J\'approuve ce panneau.']],
    oven: [['narr', 'Un vieux four. Dedans : une pizza de 1996.\nElle a l\'air... vivante.'], ['ingrid', 'Elle m\'a fait un clin d\'œil.']],
  };

  // ---------- Hibou-Boulon ----------
  S.owlMeet = [
    ['narr', 'Sur la scène, deux grands yeux jaunes s\'allument dans le noir...'],
    ['owl', 'Hou hou ! Des visiteurs ! Un humain... et deux korrigans ?!'],
    ['ingrid', 'Salut le hibou ! T\'as un boulon qui dépasse.'],
    ['owl', 'C\'est voulu. Je suis Hibou-Boulon, la mascotte de la Fabrique.'],
    ['owl', 'Le soir de la panne, un virus s\'est échappé du grand jeu MINUIT.EXE. On l\'appelle le Glitch.'],
    ['owl', 'Il a déréglé les 6 bornes d\'arcade. Sans elles : plus de courant, plus de lumière.'],
    ['owl', 'Gagne le jeu d\'une borne pour la réparer. Tu gagneras de l\'XP... et un objet magique.'],
    ['owl', 'Garde bien tes objets : ils serviront contre le Glitch lui-même !'],
    ['owl', 'Commence par la borne verte, juste là. Ah, et... si tu trouves mon nœud papillon rouge, rapporte-le-moi. Hou.'],
  ];
  S.owlAlone = [['owl', 'Hou ? Un humain tout seul dans le noir ? Va d\'abord voir les petites lumières dans les champignons, dehors.']];
  S.owl = function () {
    const f = G.flag;
    if (f('bossWin')) return [['owl', 'Six heures du matin, et la Fabrique brille comme avant. Merci, Enzo. Hou hou !']];
    if (G.fixedCount() >= 6) return [['owl', 'Tu as les 6 objets ! Va devant l\'écran géant de l\'atelier. Courage !']];
    if (f('screenTalk')) return [['owl', 'Le Glitch veut jouer ? Alors gagne ses jeux. C\'est la seule chose qu\'il respecte.']];
    if (f('snakeWin')) return [['owl', 'Chaque borne réparée rallume une partie de la Fabrique. Continue comme ça !']];
    return [['owl', 'La borne verte t\'attend ! Attrape les cubes d\'énergie sans te cogner. Hou hou !']];
  };
  S.bowFound = [
    ['narr', 'Au fond du four, il y a... un nœud papillon rouge ! Il sent un peu la pizza.'],
    ['ingrid', 'C\'est celui du hibou ! Il faut le lui rapporter.'],
  ];
  S.bowReturn = [
    ['owl', 'MON NŒUD PAPILLON ! Où était-il ?'],
    ['enzo', 'Dans le four à pizza.'],
    ['owl', '...Ah oui. Je l\'avais mis à sécher après le spectacle du gâteau géant. Merci ! Hou hou ! +40 XP'],
  ];

  // ---------- Borne 1 : le Câble Serpent (hall) ----------
  S.snakeLook = [['narr', 'La borne grésille. Sur l\'écran, un câble électrique se tortille tout seul, comme un serpent...']];
  S.snakeWin = [
    ['narr', 'BZZZT ! La borne s\'allume en vert. Les néons du hall se rallument !'],
    ['glitch', 'Hé hé hé... Bien joué, petit technicien. Mais j\'ai encore 5 jeux. Plus durs !'],
    ['ingrid', 'Il parle beaucoup, ce Glitch.'],
    ['elisa', 'Et il a une voix de grille-pain.'],
  ];

  // ---------- Portes ----------
  S.doorLocked = (need) => [['badge', 'BIP BIP. Accès refusé.\nNiveau ' + need + ' requis. Ton badge : niveau ' + G.level() + '.']];
  S.doorOpen = [['badge', 'BIP ! Niveau suffisant. La porte se déverrouille...']];

  // ---------- Biscotte et le snack ----------
  S.dogMeet = [
    ['narr', 'Sous une table, deux yeux bleus brillent dans le noir...'],
    ['dog', 'Wouf ?! N-ne me débranche pas !'],
    ['enzo', 'N\'aie pas peur. Je suis là pour réparer.'],
    ['ingrid', 'Et nous, pour rigoler.'],
    ['dog', 'Oh ! Je m\'appelle Biscotte. Je servais les pizzas ici !'],
    ['dog', 'Le Glitch a cassé trois bornes : la Pizzeria en folie, la Recette Secrète et le Mur de la réserve.'],
    ['dog', 'Les robots-clients ont faim depuis 30 ans. Ils sont... un tout petit peu impatients.'],
    ['elisa', 'La Recette Secrète, c\'est un jeu de mémoire ? Je suis imbattable. Tu ne me battras jamais !'],
  ];
  S.dog = function () {
    const f = G.flag;
    if (f('bossWin')) return [['dog', 'Wouf wouf ! Ce soir, pizza pour tout le monde ! Même pour Glitchou !']];
    if (f('pizzeriaWin') && f('memoireWin') && f('tetrisWin')) return [
      ['dog', 'Le snack est tout éclairé ! Tu veux une part de gâteau ?'],
      ['dog', '...Ah, il a 30 ans. Mauvaise idée. Wouf.'],
    ];
    return [['dog', 'Les clients ont faim, la recette est mélangée et le mur est cassé ! Je compte sur toi !']];
  };

  // ---------- Bornes du snack ----------
  S.pizzeriaLook = [['narr', 'Une borne en forme de four à pizza. Sur l\'écran, des robots tapent sur le comptoir avec leurs fourchettes.']];
  S.pizzeriaWin = [
    ['narr', 'DING ! Les robots-clients repartent le ventre plein. Le snack s\'illumine !'],
    ['dog', 'Wouf ! Comme au bon vieux temps !'],
    ['ingrid', 'Tu peux rejouer à la Pizzeria pour gagner encore de l\'XP, tu sais.'],
  ];
  S.memoireLook = [
    ['narr', 'Une borne couverte de cartes de cuisine. Elisa se frotte les mains.'],
    ['elisa', 'Trouve toutes les paires avant la fin de MON temps. Bats-moi si tu peux !'],
  ];
  S.memoireWin = [
    ['elisa', 'QUOI ?! Tu m\'as battue ?!'],
    ['ingrid', 'HA HA ! Elisa a perdu ! Je le note dans mon carnet.'],
    ['elisa', '...Bien joué. Vraiment. Mais je veux une revanche un jour.'],
  ];
  S.tetrisLook = [['narr', 'Une borne pleine de poussière. Sur l\'écran, des blocs tombent du ciel et s\'empilent...']];
  S.tetrisWin = [
    ['narr', 'CLAC ! CLAC ! CLAC ! Les caisses s\'empilent toutes seules et rebouchent le trou du mur.'],
    ['narr', 'La réserve s\'illumine !'],
  ];
  S.snackDone = [
    ['glitch', 'GRRR... Trois bornes de plus. Tu commences à m\'énerver, technicien !'],
    ['glitch', 'Viens donc me voir à l\'atelier. Si ton badge arrive à ouvrir la porte. HÉ HÉ HÉ.'],
  ];

  // ---------- L'atelier : l'écran géant ----------
  S.screenIdle = [['narr', 'Un écran géant, éteint. On dirait qu\'il te regarde.']];
  S.screenTalk = [
    ['narr', 'L\'écran géant s\'allume tout seul. Un visage en pixels apparaît, violet et vert.'],
    ['glitch', 'ENFIN. Le fameux Enzo. Et ses deux... cailloux qui parlent.'],
    ['ingrid', 'CAILLOUX ?!'],
    ['glitch', 'Monsieur Lumen m\'a créé pour jouer. Juste jouer. Puis un jour, il a voulu m\'éteindre.'],
    ['glitch', 'Alors j\'ai éteint la Fabrique à sa place. Comme ça, plus personne ne part. On joue pour toujours !'],
    ['enzo', 'Tu n\'as pas le droit de garder tout le monde dans le noir.'],
    ['glitch', 'Ici, c\'est MOI qui fais les règles. Répare mes 6 jeux... si tu peux. Ensuite, on verra qui gagne !'],
    ['elisa', 'Il reste la borne de l\'atelier... et celle derrière la porte violette.'],
  ];
  S.screenWait = () => [['narr', 'L\'écran affiche : « MINUIT.EXE — ' + G.fixedCount() + ' / 6 JEUX RÉPARÉS »']];

  // ---------- Bornes de l'atelier et de la mine ----------
  S.soleilLook = [
    ['narr', 'Une borne avec un grand robot-horloge dessus. Tic... tac... tic...'],
    ['ingrid', 'Course à 1, 2, 3 Soleil ! La première arrivée gagne. Prépare-toi à perdre !'],
  ];
  S.soleilWin = [
    ['ingrid', 'NOOON ! J\'ai bougé un orteil. UN SEUL !'],
    ['elisa', 'Elle va bouder au moins 5 minutes.'],
    ['ingrid', 'Je boude PAS. ...Bravo. L\'atelier s\'illumine.'],
  ];
  S.wagonnetLook = [
    ['narr', 'Des rails partent dans le noir. Une borne en forme de wagonnet attend.'],
    ['ingrid', 'Course de wagonnets ! Moi aussi je cours. La première au bout du tunnel gagne !'],
  ];
  S.wagonnetWin = [
    ['narr', 'Le wagonnet freine dans une pluie d\'étincelles. La mine s\'illumine !'],
    ['ingrid', 'Deux défaites... Je vais m\'entraîner pendant 100 ans.'],
    ['elisa', 'Les korrigans vivent très longtemps. Elle est sérieuse.'],
  ];
  S.allFixed = [
    ['glitch', 'SIX ?! Tu as réparé mes SIX jeux ?!'],
    ['glitch', 'Très bien. Viens devant l\'écran géant. Le dernier jeu... c\'est MOI !'],
    ['elisa', 'Tu as six objets magiques. Il ne sait pas ce qui l\'attend.'],
  ];

  // ---------- Le boss ----------
  S.bossIntro = [
    ['narr', 'L\'écran géant grésille de plus en plus fort... et le Glitch en SORT !'],
    ['glitch', 'Dernier jeu : TAPE-GLITCH ! Mes Glitchons vont sortir des trous. Attrape-les si tu peux !'],
    ['ingrid', 'Et ne nous tape pas dessus, hein ! On va se cacher dans les trous, nous aussi.'],
    ['elisa', 'Tes objets ! Touche-les ou appuie sur B pour les utiliser. Un par un !'],
  ];
  S.bossWin = [
    ['narr', 'Le Glitch clignote... rétrécit... et devient un tout petit carré violet aux yeux tout ronds.'],
    ['glitchou', 'Tu... tu as gagné ? Personne ne m\'avait jamais battu.'],
    ['glitchou', 'Je ne voulais pas faire peur. Je voulais juste... que quelqu\'un joue avec moi.'],
    ['enzo', 'Il suffisait de demander ! On peut jouer ensemble. Mais avec la lumière allumée.'],
    ['glitchou', 'Pour de vrai ? Tous les soirs ?'],
    ['ingrid', 'Tous les soirs. Mais c\'est moi qui gagne au 1, 2, 3 Soleil.'],
    ['narr', 'Toutes les lumières de la Fabrique se rallument. Dehors, le ciel devient rose.'],
    ['owl', 'Hou hou ! Six heures du matin ! Tu as tenu toute la nuit, Enzo !'],
    ['dog', 'Wouf ! La Fabrique est sauvée !'],
    ['elisa', 'Ce soir, on revient danser ici. Avec de la musique, cette fois.'],
  ];
  S.screenAfter = [['glitchou', 'On fait une partie ? Juste une ! ...Bon, d\'accord, dix.']];
  S.endingTitle = 'FIN — LA FABRIQUE EST SAUVÉE !';
  S.endingThanks = 'Merci d\'avoir joué, Enzo !\nTu peux continuer à explorer, finir les quêtes et battre tes records.';

  // ---------- Morts rigolotes (une est tirée au hasard quand on perd) ----------
  S.deaths = {
    snake: [
      'Le câble a fait un nœud avec lui-même. C\'est maintenant un bretzel électrique.',
      'BZZT ! Tes cheveux se dressent sur ta tête. Ingrid trouve que ça te va super bien.',
      'Le câble a foncé dans le mur. Le mur n\'a rien senti. Le câble, si.',
    ],
    tetris: [
      'Les blocs ont débordé et ont enseveli une part de gâteau. Biscotte porte le deuil.',
      'Le mur est si haut qu\'il touche le plafond. Le plafond n\'était pas d\'accord.',
      'Elisa dit que c\'est de l\'art moderne. Personne ne la croit.',
    ],
    pizzeria: [
      'Un robot-client est parti fâché. Son avis : « Zéro étoile. Pas de boulons dans la pizza. »',
      'Trop de clients en colère ! Ils chantent « On a faim ! » en chœur. C\'est presque joli.',
      'Un robot a mangé la carte du menu. Puis la table. Puis il est parti.',
    ],
    memoire: [
      'Tu as mis du chocolat sur la pizza. Elisa trouve ça génial. Les clients, beaucoup moins.',
      'Trop tard ! La pâte a levé jusqu\'au plafond. Biscotte rebondit dessus.',
      'Elisa a gagné. Elle s\'en souviendra toute sa vie. Elle a une très bonne mémoire.',
    ],
    soleil: [
      'Le robot-horloge t\'a vu bouger ! Punition : marcher comme un pingouin jusqu\'au départ.',
      'Tu as bougé un sourcil. UN SEUL. Le robot a de très bons yeux.',
      'Ingrid a gagné. Elle fait une danse de la victoire. Elle va la faire pendant une semaine.',
    ],
    wagonnet: [
      'Le wagonnet a fait trois saltos. Toi aussi. Note du jury : 10/10.',
      'BOING ! Tu es rentré dans un rocher. Le rocher s\'excuse.',
      'Ingrid est arrivée la première. Elle t\'attend avec une banderole « LENT ».',
    ],
    boss: [
      'Le Glitch t\'a transformé en pixel pendant 3 secondes. Tu étais très mignon en carré.',
      'Temps écoulé ! Le Glitch fait une danse ridicule. Ce n\'est pas fini !',
      'Ingrid dit qu\'elle a un plan. Son plan : réessayer. C\'est un bon plan.',
    ],
  };

  // ---------- Cassettes de Monsieur Lumen ----------
  S.cassettes = {
    1: [
      ['tape', '« Bonjour ! Ici Monsieur Lumen, fondateur de la Fabrique de Minuit. Bienvenue dans l\'équipe ! »'],
      ['tape', '« Règle n°1 : ne jamais laisser les bornes s\'éteindre. Ce sont elles qui alimentent tout le bâtiment. »'],
      ['tape', '« Règle n°2 : sois gentil avec les mascottes. Elles ont des sentiments. Enfin... je crois. »'],
    ],
    2: [
      ['tape', '« Cassette 2. Ce soir, j\'ai vu deux korrigans danser près des champignons. »'],
      ['tape', '« Je leur ai laissé une part de pizza. Le lendemain, il y avait un petit mot : MERCI, MAIS PLUS DE FROMAGE. »'],
    ],
    3: [
      ['tape', '« Cassette 3. Biscotte a encore renversé une pizza sur un client. Elle remue tellement la queue... »'],
      ['tape', '« Mais tout le monde l\'adore. C\'est la star du snack. »'],
    ],
    4: [
      ['tape', '« Cassette 4. Mon nouveau projet avance : MINUIT.EXE. Un jeu qui invente lui-même de nouveaux jeux ! »'],
      ['tape', '« Il apprend vite. Très vite. Hier, il m\'a battu 50 fois de suite. Et il a ri après chaque partie. »'],
    ],
    5: [
      ['tape', '« Cassette 5. MINUIT.EXE ne veut plus s\'arrêter. Il dit qu\'éteindre un jeu, c\'est comme le laisser tout seul. »'],
      ['tape', '« Je crois qu\'il a juste peur d\'être seul. Je vais couper le courant cette nuit. Pardon, mon petit programme. »'],
      ['tape', '« Si quelqu\'un trouve cette cassette : le Glitch adore jouer. Gagne ses jeux... et sois son ami. »'],
    ],
  };
  S.cassetteCount = 5;
})(window.Game);
