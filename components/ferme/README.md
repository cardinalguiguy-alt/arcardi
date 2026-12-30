# Valley Town, le tribunal, l'hôtel de ville, et la vie qui s'y passe — état au 2026-11-21

## 2026-12-30 (après-midi, fin) — LA CRYPTE : UNE DESCENTE DEUX FOIS PLUS COURTE, DE LA POUSSIÈRE DANS LA LAMPE
Guillaume : « temps de chargement trop long entre église 3D et crypte », « un petit effet de poussières […] quand on utilise la lampe torche, pas abusé mais un peu ». La crypte ne commençait à se charger qu'en bas des marches ; elle se prépare maintenant à l'approche de la grille (5,1 s → 2,5 s, réseau ralenti à 20 Mbit/s). Détail et cotes : `docs/chantiers/crypte.md`.

## 2026-12-30 (après-midi, suite) — LA FENÊTRE DES PARAMÈTRES

Guillaume : « plus propre, ouvrir une fenêtre comme le menu dev, bien organisée, avec des paramètres intéressants ». La pile de boutons sous la roue ⚙️ devient `ParamMenu.js`, quatre onglets (Son, Image, Jeu, Commandes) ; maison, puits, personnage, ferme et quitter restent dans son pied. Les préférences vivent dans `reglages.js`, sur l'appareil, jamais envoyées.
Neufs : le volume des sons (`lib/sfx.js` : UN gain à la place de `ctx.destination`, donc pour tout Arcardi), les éclairs doux, les noms (tous, joueurs, aucun), la manette à droite, les grandes commandes, le plein écran, la liste des touches. Le compteur d'images est passé dans la page (`CompteurImages`) : peint par la boucle de la ferme, il manquait en ville et dans toute la 3D.
**Ajouter un réglage** : une clé dans `CHOIX` (reglages.js), ses textes dans `L.reglages`, une ligne dans `lignes` (FermeGame.js). Pas de langue ici : la boucle garde les textes de son premier rendu. ⚠️ Sur iPad et iPhone, les sons joués en fichier (tonnerre) ignorent le volume, Safari le veut ainsi ; ils suivent l'interrupteur.

## 2026-12-30 (après-midi) — LE MENU DÉVELOPPEUR, TRIÉ

Guillaume : « hyper fouillu », puis « trier, proposer de meilleurs choix, couper les inutiles ». Une colonne de 235 boutons sur neuf écrans devient sept onglets (Aller à, Temps, Scènes, Ferme, Quête, Ajouts, Écran), une recherche sans accents, les six derniers boutons, et une ligne qui dit ce qui est forcé avec « Tout remettre ». L'affichage est dans `DevMenu.js`, qui ne sait rien du jeu ; les outils sont une liste de rubriques dans FermeGame.js (`const rubriques`).
**Ajouter un outil = une ligne dans la rubrique de son sujet, jamais une rubrique à la suite.** Un ajout neuf d'`AJOUTS` se range seul par le début de sa clé (`FAM`), sinon dans « Le reste ».
Ajoutés : la crypte, les cloches, l'étage, le toit et la serre de la piscine, Froufrou et Garfield d'un clic, d'où que l'on soit (`DEV_TELEPORTS`, préfixe « dans ») ; les ajouts éteints par lieu ; les réglages de la 3D ; la quête en français.
Coupés : les arrêts de l'ancienne mairie et de l'ancienne église (gardés dans `DEV_TELEPORTS` pour les bancs), le dallage civique, les petits personnages et les crans trop proches (heures du chantier, or, habitants). ⚠️ Les réglages du temps restent TOUS (météo, avancement des saisons, neige, glace) : il s'en sert. Un bouton ne déplace pas le joueur sans le dire (le concert l'avait fait une heure).

## 2026-12-30 (midi) — TRENTE IMAGES PAR SECONDE DANS LES VUES EN 3D, AU CHOIX

`qualite3d.js` : une vue en 3D appelle `peint3d()` quand elle se peint, la boucle du jeu demande `sauter3d()` et saute une image sur deux. Rien d'autre ne sait que le réglage existe, sauf ce qui baisse la qualité quand le jeu ralentit : `perfTick`, la finesse du tube, le chargement des salles de l'hôtel de ville. **Toute nouvelle vue en 3D appelle `peint3d()`, et tout nouveau garde-fou de lenteur lit `trente3d()` ou `bride3d()`.** Mesures : `docs/PROJETS.md` §37.

## 2026-12-30 (nuit) — LE GRAND TOBOGGAN PART DU TOIT

`docs/PROJETS.md` §33 (ses mots, ses choix). Bancs : `verify-bains`, `verify-densite`.
- **La ville derrière le verre** (`toboVille.js`) : maisons, arbres, lampadaires, cathédrale et piscine lus dans le monde du jeu, dressés en volume, dessinés en direct ; saison, heure, neige. Peinte dans une image (couleur et distance), que le programme du tube lit. Lumière, collines et ciel accordés à la vue du clocher (`ville.py`) ; le trait d'encre s'arrête à une vingtaine de mètres.
- **Le détail** (Guillaume : « détaille bien dans la limite du jouable ») : à moins de soixante mètres du parcours, les maisons ont portes, marquises, lucarnes, gouttières, chaînes d'angle, jardinières (`coquet`, `lucarne`) ; la tour de la piscine a son plongeur et une horloge à l'heure du jeu ; sous le verre, une frise de chevrons file avec la vitesse. **La vie** (mon ajout, interrupteur `AJOUTS_VILLE.vie`, toboVille.js) : fumées, promeneurs sur les chemins, oiseaux. Tout ce mouvement est calculé par la carte graphique, rien n'est renvoyé à chaque image. 496 000 sommets.
- **La capsule** (`CAPSULE`, bains.js ; `dansCapsule`, bainsTube.js) : après l'escalier, on s'élève dans la halle, puis par ses yeux la verrière, la ville, la cabine, la bouche du tube, sans coupure. Se passe d'un appui (E ou le doigt). Les autres voient la capsule monter, puis redescendre vide.
- **L'eau** du tube repeinte ; **l'arrivée lancée** : plus de 55 km/h sans rien faire, puis des ricochets dans le lagon (`lance`, bains.js). La chute n'a pas bougé ; le temps total passe à 12,1 à 13,3 s.
- **De la rue** : la tour, la cabine et le tube sur la verrière, un calque de plus (`piscineTobotour`, trois couleurs, neige, pluie, nuit).
- **Mesuré** (Mac, et format iPad en double finesse) : 60 images par seconde à chaque étape, détail compris ; pire image du trajet, 28 ms sur Mac et 41 ms (une seule, à l'escalier) au format iPad. Sans carte graphique, on descend quand même (vérifié). La ville se dresse sous le noir de l'entrée (environ 0,25 s de plus).
- **Réseau** : deux codes de geste de plus, `["g", 1]` et `["s", 1]`, dans le message qui partait déjà. **Sauvegarde** : rien de neuf.
- **Pas fait** : la tour sur la ville en miniature ; un vrai iPad ; les sons jamais écoutés.

## 2026-12-30 — LA MAISON GARFIELD, DEDANS

Fiche : `docs/chantiers/garfield-salon.md`, « La boutique du bas ». Zone `garfield`, banc `verify-garfield`.
- **On entre** : boiseries vertes, parquet, laiton ; tout le catalogue est exposé, et une tringle fait voyager l'article demandé pendant que Leo tourne la manivelle (il se trompe parfois). Cabine à rideau, estrade, trois glaces vivantes, achat par les `req` d'avant.
- **Leo ouvre seul** de 9 h à 19 h les jours sans Carla (`LEO_OUVRE`, étape `leo` de `garfieldStageNow`) ; ces jours-là il ne la suit plus dans la rue.
- **Chez Froufrou** : dans les glaces, qui marchait à droite regardait à gauche (l'image est retournée, il faut donc échanger les deux directions : `dirRefletRetourne`, salon.js).
- **Le même jour, ses retours** : une carte à la porte quand un essai n'est pas payé ; les clients commandent, essaient et achètent (`garfieldPratique`). Pas de 3D ici, par lui.
- **Réseau, sauvegarde** : rien de neuf.

## 2026-12-29 (soir) — L'AUDIT GÉNÉRAL, ET CE QU'IL A FAIT CORRIGER

Rapport entier, mesures et reste : `docs/AUDIT-GENERAL-2026-12.md`.
- **La carte graphique qui lâche** : la ville se vidait pour toujours, la 3D restait noire. `panneGraphique.js` sauvegarde, prévient et recharge ; `nefArt.js` refait sa scène. Banc : `verify-panne`.
- **L'orgue** : 17 images par seconde en Retina, 60 maintenant (un réglage de lissage, `ConsoleOrgue.js`).
- **La 3D** : plus de traits clairs le long des colonnes, un bon premier regard au clocher et à la crypte, l'aide sur une ligne ; à l'hôtel de ville, l'arc arrondi, plus de noir au plafond de la rotonde, un vestibule éclairé, des lampes qui gardent leur couleur à l'aube et au crépuscule.
- **Du clocher, l'hiver sans neige** : une vallée aux arbres nus, plus une vallée blanche (`lointain`, `clocherArt.js`).
- **La mémoire de l'hôtel de ville en 3D** : un tiers de moins, les salles qu'on ne voit pas encore attendent en petit (`petit`, nefMonde.js).
- **Réseau, sauvegarde** : rien de neuf.

## 2026-12-29 (nuit) — CHEZ FROUFROU, PAR SES YEUX

V, ou l'œil à l'écran : la salle en volume, et la séance vécue depuis le fauteuil, dans une vraie glace. `salonYeux.js`, `SalonHud.js` ; interrupteur `AJOUTS.salonYeux` ; choix, références et refabrication : `docs/chantiers/garfield-salon.md`.
- **Le moteur de la cathédrale s'étend** : une glace peut être à pans (`pts`, nefMiroir.js) ; un objet du mobilier se pose avec ses trois axes et sa teinte (`{ n, O, A, B, C, t }`, nefMonde.js) : la cape, la serviette, la mousse, les ciseaux, Pompon.
- **Les gens** : la mise en figure d'un personnage sert à la mairie et au salon (`habilleur`, mairieYeux.js).
- **Corrigé au passage** : se lever après une séance plantait, vu du dessus aussi (la place où se relever n'était plus gardée) ; à l'hôtel de ville, V dès l'arrivée s'ouvrait sur les battants de l'entrée, du bois noir : on avance maintenant sous la coupole.
- **Mesuré** : 60 images par seconde immobile devant les deux glaces et en marchant (24 ms au pire), 46 ms au pire à l'ouverture. **Vu en jeu** : une séance entière, la nuit, la surprise entre deux clients jusqu'au dévoilement. **Pas vu** : un iPad.
- **Réseau** : rien de neuf.

## 2026-12-29 (fin) — LE TRIBUNAL EST FERMÉ, LE TEMPS DE LE REFAIRE

`C.TRIBUNAL_FERME` (fermeConstants.js) ferme la porte ; `false` rend tout comme avant. E ouvre l'avis en grand (`tribunalAvis`, textes `L.tribunalFerme`) ; sur la façade, l'avis cloué et le cordon de velours (`tribunalPorte.js`), peints avec elle, sans rien dans la collision ; le journal du village et la ville en miniature de la mairie le disent aussi. Vérifié avant de fermer : ni la quête, ni les services, ni le maire n'y envoient. La raison donnée est vraie dans le jeu (aucune affaire jugée), et sans date : une date dépassée mentirait.

## 2026-12-29 (suite) — CHEZ FROUFROU, DEDANS

Zone `salon` (`salonJeu.js`, `salonArt.js`, `sonSalon.js`, plan et règles pures dans `salon.js`), sur le contrat de la mairie. Fiche, références, cotes : `docs/chantiers/garfield-salon.md`. `C.SALON_NEUF = false` rend le catalogue à la porte ; `AJOUTS.salonVie` éteint les habitués et Pompon.
- **La séance** : cape, bac, ciseaux (les mèches ont la couleur d'avant et restent au sol jusqu'au balai de Lison), barbe, teinture, casque, nuage de poudre, un tour et demi de fauteuil. La tête neuve reste cachée sous une serviette jusqu'au nuage. On marche d'un lieu à l'autre ; E accélère, Échap arrête sans rien payer.
- **L'argent** part au dévoilement, par la même `req` qu'avant (`salonSet`) ; la tête neuve s'affiche sans attendre la réponse de l'hôte (`S.tete`, six secondes au plus).
- **Les glaces** reflètent pour de vrai (`A.glace`, `corps().r`) : Blender rend la salle sans les fauteuils, le jeu y peint les gens et le fauteuil, de face quand ils sont de dos.
- **La surprise** : carte blanche à Froufrou ; à deux, l'ami choisit (["q"] puis ["o"] dans le `ne` de position) et un drap couvre la glace.
- **Réseau** : rien de neuf, tout est dans `ne`. **Dehors**, Froufrou n'attend plus devant sa vitrine aux heures d'ouverture : il est dedans.

## 2026-12-29 — L'HÔTEL DE VILLE EN 3D, SANS S'ARRÊTER AUX PORTES

Guillaume, après l'avoir essayé en ligne : « tout doit rester fluide, sans problème de chargement ou bug ». Le détail : `docs/chantiers/mairie.md`.
- **Plusieurs salles vivantes** (`creerFoyer`, `voisin`, `pretPour`, nefArt.js) : la voisine se prépare trois millisecondes par image, et l'on passe la porte sans s'arrêter. Mesuré sur la même marche, machine ralentie trois fois et réseau de 30 Mbit/s : l'arrêt le plus long passe de 1 281 ms à 0. Si la salle n'est vraiment pas prête, on avance encore trois cases dans ce qu'on en voit, puis l'ancienne photo prend le relais.
- **La lecture des volumes sur un fil à part** (`nefVolume.worker.js`), pour tous les lieux en 3D : la cathédrale, la crypte et le clocher aussi.
- **L'escalier d'honneur** : tapis sur la face des marches de côté, points de vue choisis à la vraie hauteur (`tools/mairie-choix.mjs`).
- **Barnabé** prend les marches, on le suit dans ses pas, et E frappe chez le maire à l'arrivée.

## 2026-12-28 (soir) — L'HÔTEL DE VILLE GRANDEUR NATURE, SA VILLE EN MINIATURE, ET LE BUREAU DU MAIRE

Guillaume : « comme pour la piscine, où on a vraiment le sentiment de traverser un bâtiment grandeur nature », un jardin couvert « beau clair et grandiose », « et puis ensuite tu pourras produire tout ça, je veux tester le tout ». Fiche, plan, calculs : `docs/chantiers/mairie.md`.
- **Le bâtiment** (`mairie.js`) : rotonde, mariages, conseil, escalier d'honneur, jardin sous verrière, galerie, palier, salle d'attente, balcon, plans, archives. Vue du dessus, on passe d'un décor à l'autre par un fondu ; par ses yeux (V), on marche de pièce en pièce.
- **La ville en miniature** (`tools/blender/hdv_ville.py`) : « l'église doit ressembler, la piscine aussi si elle est déjà construite, mais le bâtiment de la piscine est logiquement plus haut que les maisons ». La cathédrale est relevée sur sa façade, un peu élancée (23 cases au lieu de 18,6 : « pas trop haut non plus […] on veut une cathédrale crédible »). La piscine n'est PAS cuite dans la table : le jeu pose son vrai bâtiment (`piscine_mini.py`, `mini-*.webp`) à l'étape 6, aux couleurs choisies chez le maire ; avant, c'est de l'herbe. Pour l'essayer : `__piscine(6)` à la console de `audit-tmp`.
- **Le bureau du maire** (`maireDecor.js`, interrupteur `AJOUTS.maireDecor`) : pièce, meubles et lumière cuits par Blender, fenêtre sur la vraie ville, tableau de la cathédrale, vieux plan encadré. L'ancien décor est caché, pas démoli : ses pivots portent les nouveaux objets. Rien ne change aux règles, au réseau, ni aux gestes. Essai : `app/audit-maires` (`vieux=1` : l'ancien, `sujet=budget|piscine`, `nuit=1`).
- **La qualité de la 3D** se choisit au menu ⚙️ (`qualite3d.js`) : automatique, légère, haute.
- **La nuit** : les vitres, claires et éclairées du dedans, sortaient blanches ; un repérage des carreaux (`oeil:vitres`) les teinte, bleu nuit dehors, lumière chaude vers le jardin. La piscine de la miniature, cuite dehors et sans lampe, sortait noire : les lustres du hall lui rendent une part de son image de jour (`l`, `mairieYeux.js`).

## 2026-12-28 (midi) — LES MAIRES SCULPTÉS, ET L'EAU DU PUITS

Guillaume : « je préfère le style C, très cartoon », puis « il faut aussi que ça soit visible dans le jeu ». Fiche : `docs/chantiers/personnages-3d.md`. Interrupteur : `AJOUTS.maireCorps`.
- **`maireCorps.js`** habille `buildMayor` : les boîtes se cachent, leurs pivots continuent de jouer poses, champagne et rire ; un corps à peau continue les suit. Fichier absent ou navigateur ancien : l'ancien maire, sans un mot. L'audience attend le corps six secondes au plus, avant de s'ouvrir.
- **Le fichier `.maire`** : corps assis avec les plis de la simulation, ombre de contact dans la couleur, onze formes (huit humeurs, œil fermé, bouche ouverte, étoffe debout). 165 000 à 200 000 triangles pour toute la scène.
- **La carte graphique ne mélange que quatre formes à la fois** (avec leurs normales) : deux humeurs au plus, l'œil, la bouche. En demander plus en perd sans prévenir.
- **Poids de la veste** : lus sur le corps au REPOS. Lus assis, le bas de la veste suivait l'avant-bras qui passe devant.
- **`app/audit-maires`** : les voir sans jouer l'audience (`?k=toussaint&pose=lean&humeur=won`).
- **`crypteEau.js`** : l'eau du puits de la crypte bouge, en 3D et vue du dessus.

## 2026-12-28 (nuit) — LA CRYPTE SOUS LA CATHÉDRALE

Guillaume : le jour, éclairée et ouverte ; la nuit, fermée, « mais possibilité de forcer le passage en 3D discrètement si Marthe ne regarde pas », « que notre lampe torche et possibilité de tomber sur des ombres chelous », « pas de gros screamer mais une ambiance un peu angoissante », « un bouton E permettra de remonter en courant ». Fiche : `docs/chantiers/crypte.md`. Interrupteur : `AJOUTS.nefCrypte`.
- **Où** : même zone `nef`, `x > 130` (`crypte.enBas`) ; la chambre des cloches est entre 90 et 130. Dans `nefJeu.js`, `haut()` veut dire « pas dans l'église », `bas()` « dans la crypte ». On y entre par une petite grille, à gauche de la grande horloge (`cryptePorte.js`).
- **Le jour** : dix choses à regarder (E : le regard se tourne vers elles, une fiche s'ouvre), des cordes qui arrêtent, trois profondeurs.
- **La nuit** (`crypteJeu.js`) : pousser la grille deux secondes et demie, par ses yeux, hors du regard de sœur Marthe. En bas, la lampe suit le regard avec un léger retard ; toutes les vingt à cinquante secondes, UNE chose arrive, jamais deux fois de suite la même : une ombre sans personne, la lampe qui hésite, des pas de trop, des cailloux du côté de l'éboulement, une niche allumée qui s'éteint quand on approche. Ni cri, ni poursuite, ni perte. E : on remonte en courant.
- **La lampe** (`crypteLampe.js`, branchée dans `nefMonde.js` et `nefFigures.js`) : les panoramas de nuit ne montrent que la PIERRE ; le jeu y met le faisceau et de vraies ombres portées (colonnes, amis, et ce qui n'est personne). La lampe d'un ami se déduit de sa place et de son cap : rien de neuf ne voyage sur le réseau.
- **Vue du dessus** (`crypteArt.js`) : une seule image, et 480 morceaux découpés dedans pour passer derrière ; la nuit, une toile noire percée par le faisceau, avec l'ombre des colonnes.
- **Sœur Marthe** (`TOURS.marthe`, `nefVisite.js`) : sa ronde ne passait JAMAIS en vue de la grille ; elle y fait maintenant un détour, huit secondes toutes les trois minutes et demie. `verify-nef` le tient. Vu en jeu : elle interrompt, elle refuse, et on la trouve derrière soi.
- **Les relevés** (`cr-releve-*.webp`, `build-crypte.py releves`) : quatre sculptures trop usées pour se lire ont leur frottage au fusain dans la fiche. La nuit, les bandeaux s'effacent après six secondes. `AJOUTS.nefOmbres` coupe les ombres et les bruits. Au lever du jour, la lumière attend ses images (douze secondes au plus).
- **Ouverte le 28 au matin** (`nefCrypte`). À la visite de jour : l'escalier d'entrée, brûlé (deux vues ont leur lumière à elles), montait vers un rectangle noir (`creerJour`, `cryptePorte.js` : la clarté de l'église). Vu en jeu : les dix fiches, le lever du jour (2,5 s de noir, le temps des images), la vue du dessus.
- **La pendule de la mairie** (`mairieJeu.js`) : deux sonneries sur la même variable, douze coups toutes les 48 s partout ; reste UN coup par heure, à moins de dix cases.
- ⚠️ Sons (`sonCrypte.js`) jamais écoutés.

## 2026-12-27 (nuit, fin) — LE GRAND TOBOGGAN : LA CHUTE, LE FREINAGE, LA FAÇADE QU'ON RETRAVERSE

Guillaume : « améliorer grandement les sensations steep et speed, et la cohérence vers la fin », « une plus grande accélération et une décélération progressive ». Modèle : les toboggans à trappe (Kilimanjaro, Brésil : 60 degrés, 90 km/h). Règles : `TUBE`, `pente`, `eauTube`, `pasTube` (`bains.js`) ; image : `bainsTube.js`.
- **Le parcours** (178 m au lieu de 92) : un seuil d'une seconde et demie au bord du vide, la chute (9 à 68 km/h en trente mètres), les virages relevés, une seconde chute dans le noir étoilé (pointe 88 km/h), la façade à 128 m (`TUBE.mur`), puis la halle où l'eau s'accumule et freine pendant six secondes, jusqu'à 21 km/h.
- **L'image** : le champ s'ouvre avec la vitesse, le regard bascule avec la pente (le sol de la vallée vu d'en haut), pas de flou (il fait paraître plus lent). 60 images par seconde en jeu, de jour et de nuit.
- **Les temps** : parfait 13,80 s ; qui regarde devant soi 14,50 ; sans rien faire 15,80 ; à l'envers 24,80 (jamais bloqué, un courant minimum).
- **Les records** : ceux d'avant (moins de douze secondes) étaient imbattables. Mis de côté, pas détruits : `avant.tube` dans l'état partagé (`migrerBains`), `arcardi_bains_tube_court` chez chacun.
- **Les autres** : leur ombre dans les tronçons de verre file puis ralentit comme eux (`partTube`). **Le son** (`sonBains.js`) : un vent passé 40 km/h, l'eau qui freine, un choc à chaque joint, un coup d'air à la façade. ⚠️ Jamais écouté.

## 2026-12-27 (nuit, fin) — ASSIS POUR DE BON SUR LES BANQUETTES DE CÔTÉ

« revoir la précision des positions assises dans l'hdv, mais ailleurs aussi ». Tourné vers la gauche ou la droite, on était dessiné presque debout : `drawSeated` raccourcit les cuisses vers le bas, juste de face, faux de profil. `assisDeCote` (la pose de la cathédrale) sert maintenant aussi à l'hôtel de ville et à la piscine, dans les deux sens (`gauche`).
Dans la rotonde, l'assise des deux bancs du bas passait devant qui s'y asseyait : on se trie après elle. Les prie-dieu gardent leur pose. Pas regardé : chez soi, le train.

## 2026-12-27 (nuit) — LA CATHÉDRALE : LES CINQ LANCETTES, LES ARCS PEINTS, LE CALENDRIER

Trois des quatre zones nues, sur les styles que Guillaume a choisis (`docs/chantiers/cathedrale-zones-nues.md` : les sources, ses choix ; l'autel ne change pas). La géométrie : `tools/blender/ornements.py`, exécuté par `nef.py`.
- **Le mur du bras sud** (d'après Laon) : une grande arche autour de la porte, une arcature et son banc de chaque côté, un passage, cinq lancettes de vitrail derrière leur claire-voie, sous la rose. Nicolas et Catherine s'écartent (`STATUES`).
- **Le bas-côté sud** (Saint-Jean de Châlons, Viollet-le-Duc) : l'arcature trilobée peinte, sur un banc continu. Elle remplace les toiles étoilées et deux fausses portes nées de la copie du mur nord. Le nord garde les portraits.
- **On s'assoit sur ces bancs** : `BANCS`, puis `SIEGES` = les chaises et les bancs (le numéro d'une chaise ne change pas) ; tourné vers la nef (`dos`). La collision s'arrête au bord du banc.
- **L'horloge** : le calendrier (`tools/blender/peintures/calendrier.jpg`), et DE VRAIES AIGUILLES EN 3D, où le cadran n'en avait aucune : `aiguilles` (`nefMonde.js`), l'heure, les minutes, le mois, le calendrier, la lune. Refaites quand la minute change.
- **Performance** : le détail est peint par les images ; le volume ne garde que les masses (`LEGER`, ornements.py). Sans cela, 1,18 million de triangles ; avec, 358 000 au lieu de 325 000 avant le chantier.
- **Lumière** : une lampe douce par travée et une pour l'horloge, qui n'éclairent qu'elles (`light_linking`, comme la clôture). La teinte de la pierre ne bouge pas ailleurs.
- **Recalculer** : `RETOUCHE=ornements … pano 4096 32 …`, et `ZONES="x0,y0,x1,y1;…" … pano 4096 64 pave` pour des bouts du pavement ; `ZONES=… build-nef-monde.py <dossier> images retouche=<avant>` recoud les deux.

## 2026-12-27 (nuit) — LES PAS DANS LE SABLE DE LA SERRE

Sur la plage de la serre, chacun laisse de vraies empreintes de pieds nus, le gauche puis le droit, dans le sens de la marche ; elles s'effacent en trois quarts de minute, quatre fois plus vite au ras des vagues. `pasSable` et `planSable` (`bainsArt.js`) : une planche de 24 directions, un
`drawImage` par trace, 420 au plus. `surSable` (`bainsEtages.js`) dit où l'on s'imprime : ni l'eau, ni la paillote, ni les cordes du terrain. Déduit de la position chez chacun : rien de plus sur le réseau. Ailleurs, les pas mouillés n'ont pas changé.
**Le terrain de volley se laboure à mesure qu'on joue** (« ça doit être moins lisse à mesure qu'on joue ») : `sableVolley.js`, une grille de hauteurs où chaque appui des quatre joueurs creuse et pousse un bourrelet, où les sauts et le ballon marquent plus fort, et où tout se
mélange. Seul l'endroit touché se recalcule. Le relief reste deux minutes après le match, puis s'aplanit. Déduit du match chez chacun : rien sur le réseau.

## 2026-12-27 (soir) — LE TAXI DESSERT LES LIEUX NOUVEAUX

Quatre arrêts de plus dans `townTaxiStops` (piscine, boulodrome, salon, maison hantée), « Chez moi » (`townTaxiHome`, à part : il change d'un joueur à l'autre), et la grand-place nommée d'après ce qu'elle
porte (patinoire, skatepark). La piscine n'est proposée qu'à partir de son chantier : avant, c'est une prairie. L'ordre du menu : chez soi, les lieux que tout le monde va voir, le reste (`taxiStopsForMe`).
`verify-taxi` rejoue les 240 trajets et vérifie les 27 maisons et les villes de saison. Vu en jeu : le menu, une course jusqu'à la piscine (18 s).

## 2026-12-27 (soir, suite) — LA CATHÉDRALE : L'AUBE, LE CRÉPUSCULE, ET UNE ARRIVÉE EN FONDU ENCHAÎNÉ

Guillaume : « pas de passage nuit jour sans transition dans l'église », « luminosité aube et crépuscule à avoir », « le rendu doit être beau et évident » ; puis « retirer la rosace pour le chargement, je préfère le fondu enchaîné ».
- **L'heure** : `LUM.heureDedans` (`lumiere.js`) rend la part de nuit `f`, sur l'heure SEULE : l'ancien seuil (`amb.nuit > 0.5`) basculait aussi avec un orage ou un éclair. Le crépuscule dure près de trois minutes réelles, l'aube une minute vingt.
- **Le fondu en 3D** (`nefMonde.js`, `verse`, `avancer`) : chaque point de vue garde une image, dans laquelle celle vers quoi l'on va se verse par quarante-huitièmes. Rien de plus par image dessinée ; une image de plus en mémoire par point de vue, le temps du passage. Gens, meubles, statues, vitraux, rayons, bougies du concert suivent la même part. ⚠️ `V.nuit` est un NOMBRE de 0 à 1 partout dans le moteur : ne plus écrire `V.nuit ? a : b`.
- **La couleur** (`teintesDe`, `nefFigures.js`) : le soir, l'or par la grande rose (ouest) et le chœur bleu ; à l'aube, l'inverse ; entre les deux, l'heure bleue ; la nuit monte du sol. La même, en dégradé, sur la vue du dessus (`teinter`, `nefJeu.js`). La chambre des cloches et la mairie ont le fondu et la teinte, sans direction.
- **L'arrivée** (`photographier`, `fondre`, `nefJeu.js`) : la dernière image de la ville reste, on avance vers la porte, l'église s'y fond dès qu'elle est entière. Plus de noir. Pour une animation fixe à la place (son idée) : la dessiner dans `fondre`. La mairie garde sa coupole d'attente.
Mesuré (Chrome, Mac) : 60 images par seconde pendant le rattrapage d'un saut d'heure, la pire à 22 ms ; 1,3 s de la porte à l'église entière. **Pas vu** : son Safari, un téléphone, un concert au crépuscule, la chambre des cloches au crépuscule.

## 2026-12-27 (soir) — LA MAIRIE NEUVE : UN HALL SOUS UNE COUPOLE, ET L'ARRIVÉE DANS LA CATHÉDRALE

Guillaume : « sois ambitieux […] qualité beauté, réalisme et performance », « j'aime les intéractions avec les employés et guides », « je dois être wowed ». La fiche (plan, références, ce qui reste à décider) : `docs/chantiers/mairie.md`.
- **Le lieu** (zone `mairie`, `mairie.js`) : la rotonde de Dublin, huit colonnes, une coupole à caissons ; à l'ouest la salle des mariages, à l'est celle des plans, au nord l'antichambre du maire. Images de Blender, le même chargeur que la cathédrale (`nefArt.js`, noms en `hv-`). `C.MAIRIE_NEUVE` à `false` rend l'ancien hall.
- **Les gens** (`mairieJeu.js`) : Barnabé l'huissier conduit où l'on veut, en marchant, et attend qui traîne ; Clémence la géomètre ; Léonie garde tous ses sujets. ⚠️ Dans le code, Barnabé s'appelle `firmin` et Clémence `odile` : ces deux prénoms étaient déjà pris dans la ville.
- **Ce qui vit** (`mairieArt.js`), sans un message réseau : la ville en miniature (heure, neige, nuages, fenêtres, un drapeau par joueur), le tableau des cours à palettes, la pendule à l'heure, le soleil et la lune par l'oculus, la porte qui s'ouvre quand on approche.
- **La vue en 3D** (V, `mairieYeux.js`) : troisième lieu de `nefMonde.js`, sans lointain (`lieu.loin` absent). Elle vit par `R.decor`, le crochet du concert : tableau, pendule, frise des maires (`E.mayorOf`, mandat par mandat), drapeaux, rayon de lumière calculé le long du regard. Douze points de vue.
- **La cathédrale à l'arrivée** : le sol noir venait de l'ordre des images, pas de sa machine (récit : `docs/PIEGES.md`, « OUVRIR UN LIEU »). Trois rangs dans `charger`, l'attente est une rosace qui se colore à mesure (`attente.js`), les images se demandent d'avance sur le parvis (`prechauffer`), et V attend au lieu d'échouer.
Essayé dans Chrome et dans le moteur de Safari (WebKit), à la souris et sur téléphone simulé. **Pas vu** : son Safari, un vrai iPad, deux joueurs dans la mairie. Aucune manipulation Supabase.

## 2026-12-27 — LES MESSAGES QUI DÉFILENT, COUPÉS EN UN CLIC

Guillaume : « réduire le menu de notifications ou désactiver les messages défilants en un clic ». Bouton 💬 à l'écran et ligne dans la roue ⚙️, retenus par machine ; `avis.js` (pur) tient la règle : **dans le doute, le message reste**.
Le tri et ce qui se tait : `docs/PROJETS.md` §22. Deux leçons pour la suite : un message neuf venu tout seul s'écrit `pushToast(msg, true)` (sans le `true`, il reste affiché même coupé) ; une annonce du fil répond au geste de quelqu'un grâce à `by`, que `broadcastChat` pose depuis la demande en cours chez l'hôte (aucun envoi de plus).
La pile est limitée à trois et ne répète plus (« ×2 ») ; la liste de la cloche est resserrée. Vu en jeu à la souris et sur téléphone simulé, debout et couché, ferme et Valley Town. **Pas vu** : deux vrais appareils, un vrai iPad. Aucune manipulation Supabase.

## 2026-12-27 (suite) — LA CATHÉDRALE : LES GRANDES PORTES DE BOIS, ET LA VUE EN 3D QUI S'OUVRE ENTIÈRE

Guillaume : « améliorer les portes en bois de l'église vues de l'intérieur par 3D » ; « les images apparaissent pas toutes en même temps : par exemple les lumières ont tendance à arriver en retard ».
- **Les portes** (`grand_vantail`, `tambour`, `volute`, `penture`, nef.py), d'après l'intérieur du portail de Nantes et les pentures de Gannat. À l'ouest, les deux vantaux sont ouverts et entiers (avant : coupés à un mètre), ferrés de volutes ; derrière, un TAMBOUR de chêne à plis de serviette,
  sous un vitrage de quatre lancettes et trois roses. Au sud, deux vantaux fermés, planches, croix, guichet, serrure et verrou. La vue du dessus et la collision ne changent pas ; la petite porte de l'orgue non plus. On sort maintenant en TOUCHANT le tambour (`nefJeu.js`), on le traversait.
- **Un vingt-sixième point de vue** (`YEUX`, nef.js), près de l'entrée : du plus proche d'avant, à 5 cases, les ferrures étaient floues de tout près.
- **L'ouverture** (`nefMonde.js`, `nefArt.js`) : chaque image ne se demandait qu'une fois la précédente posée. Dès l'entrée dans l'église, `eveiller` bâtit le volume, demande les fichiers du premier regard et sculpte les gens, trois millisecondes par image ; à V tout se décode de front, et la vue ne s'ouvre
  qu'ENTIÈRE (ou au bout de 3,5 s, avec ce qu'elle a). Mesuré à 3 Mo/s, cache vide, vue demandée 5,5 s après l'entrée : avant, ouverte à 1,2 s avec un point de vue sur quatre, vitraux à 2,6, rayons à 3,5, statues à 4,3 ; après, tout à 0,9 s.
  Le plus long arrêt passe de 477 à 174 ms, et il tombe avant l'ouverture. ⚠️ Mesurer pendant qu'un Blender calcule fausse tout (725 ms). La mémoire n'est pas allégée : le même nombre d'images reste gardé.
- ⚠️ **Un seul Blender à la fois** : deux ensemble, et le second rend « Insufficient Memory » en sortant sans erreur. `build-nef-monde.py` coud et convertit maintenant quatre images à la fois (17 s pour quarante).
Vu en jeu, jour et nuit, de loin et de près. **Pas vu** : Safari, un vrai iPad ; en marchant vite d'un bout à l'autre, les points de vue suivants arrivent toujours un par un. Aucune manipulation Supabase.

## 2026-12-27 — LA CATHÉDRALE : LE SOCLE DES PILIERS ARRÊTE LE PAS

La collision était un cercle aplati au ras du fût ; le socle sculpté (`base`, `tools/blender/nef.py`) est à huit pans et une fois et demie plus large : on marchait dedans, d'une demi-case à la croisée. `dansBase` (`nef.js`) suit le socle, pile par pile
(croisée et rond-point compris). Le REGARD garde les fûts (`voir`), rien de ce qu'on peut regarder ne change. Trois conséquences reprises : la route des musiciens contourne le socle sud-est ; les chemins calculés se vérifient tous les 0,04 (`droit`,
`nefVisite.js` : à 0,12, un coin de l'octogone passait entre deux points) ; et, **à juger**, pendant le concert on approche l'estrade à 0,5 case au lieu de 1,2 à ses DEUX COINS DE L'EST (sinon le tour était fermé).
Bancs : `verify-nef` 116, `verify-concert` 93. Vu en jeu au sud et à l'est d'une pile ; la vue en 3D regardée au contact d'une seule.

**Le même jour, les bruits de fond** (boules, chantier, fête, skatepark) : leur hasard se répétait tous les 10 466 échantillons, un motif 4,6 fois par seconde au lieu d'un souffle. `Math.imul`, même niveau (RMS 0,58). Mesuré, pas écouté.

## 2026-12-26 (nuit) — LA CATHÉDRALE : DE LA VIE, LA CLÔTURE REFAITE, TOUTES LES STATUES PEINTES, LE CONCERT REPRIS

Douze demandes de Guillaume, reçues d'un coup ou pendant le travail.
- **L'orgue ne reste plus bloqué sur une note** (`public/orgue/tuyaux.js`, `orgueJeu.js`, `orgueSon.js`) : les ordres partaient datés, et une page cachée gèle les tuyaux sans geler le jeu. Il se tait onglet masqué et reprend au retour. Banc : `verify-orgue-notes`.
  **Maître Aurélien** s'arrête de jouer cinq minutes avant un concert (`organisteA(…, limite)`).
- **La troupe monte et range la scène** (`concert.js`, `concertJeu.js`, interrupteur `concertPorteurs`) : hors des jours de concert, rien dans la croisée. Estrade agrandie (6,5 × 7,05), huit choristes, trois barytons pour la basse, sièges verts (`#2f6349`) contre le tapis rouge.
- **En 3D, les musiciens respirent et attaquent** (`concertVolume.js`) ; en 2D ils bougent à peine plus. Assis de côté, les cuisses se voient (`drawSeatedSide`, fermeArt.js). Applaudissements : les vraies mains de `game-win.mp3`, sans les cris (`tools/build-applaudissements.py`).
- **Un peu de vie** (`components/ferme/nefVie.js`, pur ; interrupteur `nefVie`) : sœur Marthe fait sa ronde (bénitier, cierges, autel) et revient À PIED quand on l'appelle ; Eulalie et la priante se lèvent ; une ou deux autres sœurs passent (7 % du temps) ; on plie le genou droit
  devant l'autel, jusqu'à terre. Tout se déduit de l'heure, aucun message réseau.
- **Les statues** (`tools/blender/statues.py`) : regards de côté, vers le bas, vers l'autre ; la Vierge baisse les yeux, paupières mi-closes ; proportions refaites sur la règle des trois tiers et deux Vierges du XIVe siècle (menton petit, paupière fine qui suit le globe) ; les hommes gardent des traits
  marqués. ⚠️ Un trait posé EN AVANT d'une surface courbe fait un œil globuleux : la paupière se calcule sur le globe (`sur`). L'ange tournait le dos à Marie.
- **Toutes peintes** (`VETUS`, `HAUT`, nef.py), sauf les ailes de l'ange : elles ont la matière de ses cheveux, on les sépare par leur place. Aussi dans la vue du dessus (`mur0`, `mur1`, `fond2`).
- **La clôture du chœur** (`tools/blender/cloture.py`, `cloture()` de nef.py) refaite d'après les photos de celle de Notre-Dame : fond d'or gaufré, habits semés de fleurs, galons, visages peints, frise de vigne, écoinçons bleus, une phrase de la Vulgate sous chaque scène, traduite dans la fiche.
  Fautes corrigées : le nimbe à croix revient au Christ seul, donc aussi à l'Enfant ; onze apôtres sont nimbés, Judas non ; Marie est couchée, comme au XIVe siècle, et non à genoux devant la crèche.
  ⚠️ Les couleurs se coupent NET (`tranche`) : peintes par facettes, chaque bord était en dents de scie. ⚠️ `bmesh.ops` ajouté dans une boucle relit tout à chaque fois : quatre mille rosettes prenaient plus de cinq minutes, une demi-seconde d'un bloc (`grains`).
- **Le concert ne hoquette plus** (`sonConcert.js`, `components/ferme/sonTranches.js`) : l'enregistrement se lisait par une balise `<audio>` reliée au contexte, qui accrochait dès que la machine peinait et qu'on faisait sauter pour la recaler. Il se décode par tranches de huit secondes, posées plus de dix
  secondes d'avance sur l'horloge du son : trois secondes de page gelée ne s'entendent plus (mesuré : aucun trou, écart de 0,03 s au plus).
- **Viole et violoncelles** agrandis d'un cinquième, genoux écartés, jupe creusée (`GROS`, `OUVERT`, concertVolume.js ; `ecart`, nefFigures.js) : à leur taille réelle, ils disparaissaient derrière les jambes d'une figurine à grosse tête.
- **La viole a son modèle à elle** (`components/ferme/gambeVolume.js`), d'après deux violes du Metropolitan Museum (504476, 503396) : tête sculptée, sept cordes et sept chevilles (la partie descend sous le do du violoncelle), sept frettes nouées à leur vraie place, ouïes en C pointes vers le dehors, rose, double filet,
  touche et cordier marquetés, érable ondé. ⚠️ `FG.tube` d'un seul anneau n'a aucune épaisseur : les cordes des violoncelles ne se voyaient pas.
- **Trois auditeurs de plus** au concert (`PUBLIC`, concert.js), quinze avec les habitués ; ils entrent plus serrés (3,6 s) pour être tous assis avant la première note.
- **Ce que personne ne voit dans la clôture** (nefMonde.js, nature 3,6) garde l'or ou le brun de la niche : de biais, il y avait des trous noirs derrière la colombe et dans les arcs.
**Vu en jeu** : la clôture et la façade peinte, jour et nuit ; les murs vus du dessus, jour et nuit ; la viole jouée, au salut, de près et de la salle ; le public qui applaudit. **Pas vu, pas écouté** : personne n'a écouté le résultat ; un vrai iPad, Safari ; la page qu'on quitte pour de vrai. Les vues de repli sans WebGL
(`vue-choeur`, `vue-nef`, `vue-orgue`) montrent encore l'église d'avant la peinture. **Supabase** : rien à faire.

## 2026-12-26 (fin) — LE CONCERT DANS LA CATHÉDRALE, ET LES STATUES DE L'ENTRÉE PEINTES

Guillaume : « une transcription de bach que j'ai faite […] qui se jouera au concert de l'église », « les chanteurs et musiciens élégants, du public, regardable en 3D, des mouvements cohérents avec les voix ». La fiche, les mesures et les références : `docs/chantiers/concert.md`.
- **Quand** : un soir sur trois, 17 h, son choix (`DEBUT`, concert.js : un seul chiffre, aucun texte ne l'écrit ; 17 h 45 au plus tard). Les deux airs alternent (BWV 245a, puis 245c). Trois minutes avant, un compte à rebours s'affiche où qu'on soit (`ConcertHud.js`). Tout se déduit de l'heure : aucun message réseau.
- **Qui joue quoi** : les gestes viennent de SES partitions (`tools/build-concert.py` → `concertGestes.js`) : un coup d'archet par attaque, une respiration avant chaque phrase, la main gauche à la hauteur de la note.
- **En 3D** (`concertVolume.js`, `nefFigures.js`) : habits de 1725, chœur en robe rouge et surplis blanc, instruments aux vraies cotes. ⚠️ La viole était d'abord réduite pour aller à des bras courts : il l'a vu tout de suite. Ce sont les bras qui s'allongent (`cdf_`), jamais l'instrument qui rétrécit.
- **Les vues** : assis ou debout, quatre boutons (ou C) : sa place, le premier rang, les chanteurs, les cordes et les flûtes.
- **À distance** : pendant le concert, on s'arrête à un mètre de l'estrade et on tourne autour (`ECART`, `nef.js`) ; qui s'y trouve à l'arrivée des musiciens en descend.
- **L'essayer** : menu dev, « Concert » (le morceau, et le moment : avant, début, fin). Interrupteur `concert`.
- **Les statues** : dix de plus sont peintes, à l'entrée : huit prophètes sur les deux rangs du bas de la façade, saint Jean-Baptiste, sainte Barbe ; les rangs du haut restent en pierre. Quinze ont une fiche brève (E) : leur portrait, et quand la liturgie parle d'elles. Visages resculptés (`tools/blender/statues_visages.py`), Vierges redressées, tête penchée, drapé couvrant. Interrupteur `nefStatues`.
- **De près** (`nefStatues.js`) : un panorama pris de loin fait baver la couleur sur la niche. Le portrait de la fiche est PROJETÉ sur la statue depuis l'endroit où il a été pris. ⚠️ La caméra est écrite deux fois, là et dans `nef.py`.
**Vérifié en jeu** (Chrome, bureau et téléphone simulé, debout et couché) : l'entrée, les deux airs, la nuit aux bougies, les applaudissements, le départ, les quatre vues, l'écart au clavier dans les deux vues, les fiches, l'annonce en ville.
**Jamais fait** : écouter (le son est mesuré, pas entendu), un vrai téléphone, Safari, deux vrais appareils. Aucune manipulation Supabase.

## 2026-12-26 (suite) — LA CATHÉDRALE ET LE CLOCHER : AGIR DEPUIS LA VUE EN 3D

Guillaume : « les actions doivent pouvoir être déclenchées en 3D ». Interrupteur `nefAgir` ; coupé, la vue redevient celle d'avant (E se lève).
- **On montre du regard** (`components/ferme/nefGestes.js`, pur) : 147 cibles dans la nef, 8 dans la chambre des cloches, chacune avec sa hauteur, sa largeur et d'où l'on peut agir. Est proposée celle qu'on a en face, à 35° près, si rien ne la cache.
  ⚠️ Ce qui est posé par terre se choisit la tête droite ; un vitrail ou la rose demandent de lever les yeux, sinon le vitrail volait l'action au portrait qui est dessous.
- **L'invite est un bouton** en bas (`.nef-geste`), E au clavier ; un point de lumière marque ce qui n'a pas de contour évident. E sans rien en face ne fait plus rien : V, Échap ou « Revenir » sortent.
- **On reste dans la vue** pour le cierge, les fonts, sœur Marthe (elle se tourne vers nous), la chaise et le prie-dieu (l'œil glisse, E relève), la corde, les balcons. Portrait, vitrail, livre, horloge : la loupe, puis retour dans la vue.
  L'orgue et l'escalier passent au noir et rendent la vue de l'autre côté. Le portail et le labyrinthe en sortent. On quitte aussi l'église, ou l'on redescend, en marchant droit sur la porte.
- **À la corde**, l'œil se tient derrière elle et le champ s'ouvre un peu (`OEIL_Y`, `OEIL_T`, clocherJeu.js) : la poignée passe en bas, la cloche balance en haut. Un pas plus au nord, une poutre barre la vue.
- **Trouvé en chemin** : l'invite « monter à l'orgue » se tenait devant un mur nu, à deux cases de sa porte, dans les deux vues. `ORGUE.porte.x` suit maintenant la percée de `nef.py`, et `verify-nef` compare les deux.
**Vérifié en jeu** (Chrome, clavier, puis un téléphone simulé, debout et couché, au doigt) : chaque sorte d'action, l'aller-retour à l'orgue et au clocher, la visite guidée (pas d'invite tant qu'on suit), l'interrupteur coupé, la vue du dessus. Le choix coûte 10 µs.
Aucun message réseau de plus. Jamais essayé : un vrai téléphone, Safari, deux vrais appareils.

## 2026-12-26 — LA CATHÉDRALE : DEUX STATUES PEINTES, ET LA CLÔTURE DU CHŒUR

Guillaume : « peindre quelques statues avec parcimonie, je ne veux pas que tout soit peint dans l'église, prendre le modèle de la nouvelle Notre-Dame de Paris », « la couleur déjà présente est bonne, j'aime bien la clarté ». Deux maquettes
montrées d'abord, approuvées telles quelles. La pierre, sa teinte et la lumière n'ont PAS changé.
- **Deux statues peintes, pas une de plus** : la Vierge reine et le Christ, aux deux piles du chœur (`COULS`, nef.py). Les apôtres et les prophètes restent en pierre.
- **La clôture du chœur** (`CLOTURE`, `SCENES`, nef.js ; `cloture()`, nef.py ; les figures : `tools/blender/cloture.py`) : au dos des stalles du nord, où l'on longeait un grand panneau de bois vide, cinq scènes de la vie du Christ sous des arcs
  dorés, lues de gauche à droite : Nativité, mages, Baptême, Entrée à Jérusalem, Cène. Le modèle est celle de Notre-Dame, quatorze scènes au nord (base Palissy, PM75000695) ; la notice ne décrit pas les poses, prises à l'usage du temps.
  AU NORD SEULEMENT : au sud les stalles sont basses, une clôture boucherait la vue. Le pan de l'est s'arrête où finissent les stalles, pour laisser passer du chœur au bas-côté. Ses lampes n'éclairent qu'elle (`light_linking`).
- **« E : regarder la clôture du chœur »** (interrupteur `nefCloture`) : une scène à la fois, une phrase, les flèches ou « Scène suivante ». ⚠️ Nécessaire : la vue du dessus la cache derrière les stalles.
- **Retoucher sans tout recalculer** : `RETOUCHE=1` (nef.py) cherche quels bouts de quelles vues montrent ce qui a changé et ne rend qu'eux ; `build-nef-monde.py … retouche=<dossier d'avant>` les recoud. 32 images en cinq minutes au lieu
  de cinquante (une image entière : une minute quarante) ; écart au bord : 4 niveaux sur 255 au pire. Il faut avoir gardé les grands PNG. Quatre points de vue pour la clôture (`YEUX`, 16 déplacé, 22, 23 et 24).
- ⚠️ **Vue de biais, à un mètre** : ce qu'aucun panorama ne voit y sautait aux yeux (silhouettes grises, arc doré dessiné deux fois sur le fond). Trois causes : les peintures, nommées dans une boucle, n'étaient pas lues par `build-nef-monde.py`
  et prenaient le beige par défaut ; la tolérance de `voit` dépassait la profondeur d'une niche ; et le choix des points de vue ignorait un objet si petit. La peinture a sa nature (3,6, `natureDe`), sa règle dans `MONDE_F`, et la clôture passe
  d'abord dans `meilleurs.npz` (nef.py) : à moins de six mètres, jusqu'à trois points de vue qui se complètent, choisis depuis l'endroit dégagé de la case (son milieu tombait parfois dans une pile). En marchant dans le bas-côté, 12,8 % de ce qu'on y voyait n'était vu d'aucun panorama ; 4,5 % depuis les deux derniers ajoutés.
  Ce reste prend la couleur de la peinture : elle est en lumière linéaire, l'éclairage lu dans les panoramas ne l'est pas, d'où des taches trop sombres ; `pow(c, .4545)` (`MONDE_F`), comparé en jeu sur onze teintes : encore un peu plus sombre que le vrai, sauf le blanc et le bas du bleu.
**Fluidité**, l'ancienne version et la nouvelle mesurées le même soir au même endroit (Mac, Chrome, quatre secondes) : 251 images et 251 ; 95e centile 22,6 à 22,9 ms puis 23,6 à 24,1 ; pire 24,2 à 24,8 puis 24,4 à 25,3 ; ouverture 1,13 à 1,21 s, pareille. Après les points de vue 23 et 24, la machine moins chargée : 250 ou 251 images, 95e centile 18,8 ms, pire 20,4, ouverture 1,17 à 1,23 s.
Vu en jeu de jour, de nuit, et aux tailles d'un téléphone et d'une tablette simulées. Jamais essayé : un vrai iPad, Safari.
**La vue du DESSUS, refaite le même jour** (« travaille encore un peu ») : les mêmes statues, dais et chapiteaux que dans la vue en 3D, la Vierge en bleu sur sa pile. ⚠️ Sa pierre reste celle d'avant : le grain et les petites assises de la vue en 3D
  la fonçaient et la roussissaient, `nef.py` les écarte donc pour elle (`DESSUS`). Écart moyen de teinte sur les murs avec les anciennes images : moins de 3 sur 255, de jour comme de nuit. Les flammes de l’autel, peintes par le jeu, ont suivi les cierges raccourcis (`FLAMMES`, nefArt.js ; `verify-nef` compare). Les colonnes des bas-côtés y ont perdu une fente noire. Leur adresse porte une version (`VERSION`, nefCadres.js).

## 2026-12-25 (tard) — LA CATHÉDRALE : LA LUMIÈRE DES VITRAUX, LA PIERRE, LES STATUES, ET UNE PIÈCE À LA DEMANDE

Guillaume : « améliorer le détail de l'intérieur de la cathédrale. Les rayons de lumière à travers les vitraux. Plus de grain, de détail dans les pierres », « art gothique, digne et beau », « iconographie cohérente bibliquement et
historiquement », « ne sacrifie pas la fluidité », « demander au maître de chapelle de changer de pièce ». Maître Augustin s'appelle désormais **Maître Aurélien** (dans le code, son `id` reste `augustin`).

**Dans la vue en 3D** (`nefEffets.js`, interrupteur `nefEffets`).
- **Les rayons** : l'église est dessinée une fois VUE DU SOLEIL (le verre que chaque rayon traverse, la distance où il s'arrête) ; un point de l'air est éclairé s'il est entre les deux. Le regard additionne ce qu'il en croise, 26 pas (14 sur tablette),
  dans une image quatre fois plus petite, puis lissée. Une pile coupe donc son rayon. Rien la nuit ; un tiers par temps couvert. ⚠️ Le vitrail est aussi une face du volume : gardé, il arrêtait son propre rayon (nature 5, sautée).
- **Le grain** : une planche d'un mètre qui se répète (coups de ciseau, pores, fil du bois, patine), effacée au loin par la carte graphique elle-même. **Le pavement et les métaux** renvoient les panoramas, flous. **La poussière** ne se voit que dans un rayon.
- **Les flammes** ne sont plus peintes par Blender : le jeu les pose au bout de chaque mèche (`feux`, monde.json), au brûloir et dans la main. Première version (`docs/PROJETS.md` §23).
**Dans Blender** (`nef.py`, `statues.py`) : pierre appareillée, joints, chapiteaux à crochets, clefs de voûte, cierges coulés ; vingt-cinq figures sculptées. Les douze apôtres aux piles, dans l'ordre du Canon romain ; les prophètes au revers de la façade ;
l'Annonciation au bras nord ; chacun avec son attribut (l'en-tête de `statues.py` dit qui, où, pourquoi). Une marche derrière l'autel : `MARCHE` et `solA` (nef.js) portent les yeux et les gens. ⚠️ La vue du DESSUS garde ses images d'avant.
**Le lendemain** (« les rayons doivent être moins marqués dans les zones claires que dans les couloirs plus ombragés ») : chaque rayon est dosé par la clarté de l'endroit que l'on regarde, lue dans les panoramas très flous (`un`, `RAY_F`) : trois fois moins
en haut de la nef, deux fois plus dans les bas-côtés. Les coups de ciseau de la pierre, continus, faisaient une trame de tissu : ils sont courts et interrompus. Cinq cadres noirs au sud et derrière l'autel : `TOILES` et `CADRES_S` (nef.js), tenus par `verify-nef`.
Les vitraux du train et du patineur RESTENT (sa décision du 2026-12-26).
⚠️ Le volume allégé (`maille`) jette toute pièce de moins de 5 cm de rayon : les cierges de l'autel, absents du volume, se peignaient TRANSPARENTS sur la table et les stalles. Ce qui se regarde de près passe par `_tour` ou `_boule` (nef.py).
**Fluidité**, mesurée en tournant la tête quatre secondes dans la nef (Mac, Chrome) : 16 ms par image, 19,1 à 19,5 au 95e centile, 20,1 à 20,8 au pire ; ouverture 1,14 à 1,20 s. Avant le chantier : 16, 19,8, 20,9 et 1,18 s. Jamais essayé : iPad, Safari.
**Une autre pièce** : le bouton sous le titre du morceau, ou sœur Marthe. L'hôte tranche (`demanderPiece`), un message par demande ; finie, il attend la pièce suivante de son programme. Vu à deux clients : les deux jouent à 0,04 s près.
⚠️ Bogue ancien trouvé là : à deux, chaque pièce de l'organiste se taisait vingt-cinq secondes à peine commencée (`docs/PIEGES.md`, « CE QUE LE JEU FAIT TOUT SEUL… »).

## 2026-12-25 (nuit) — L'ORGUE ÉQUILIBRÉ, LA CHAMBRE DES CLOCHES, LA CATHÉDRALE D'OÙ L'ON EST

Guillaume : « travaille bien sur les jeux de l'orgue, ça doit être doux et équilibré. Certaines voix ne ressortent pas du tout dans les Bach », « la salle de la cloche doit être au niveau du reste », « la vue de la
cathédrale en 3D doit pouvoir être calculée en fonction du positionnement de notre personnage », « la musique est trop forte sur le parvis », « mentionner la messe et le prêtre et les futurs concerts dans la visite de sœur Marthe ».

**L'orgue, harmonisé comme un facteur le ferait.** Un jeu perdait 14 à 25 phons entre le grave et l'aigu : les basses couvraient, les dessus disparaissaient. `tools/harmoniser-orgue.mjs` calcule, note par note et jeu par jeu, la force qu'il
faut pour l'OREILLE (courbes d'égale sonie), et l'écrit dans `orgueHarmonie.js` ; il reste au plus 2,9 phons d'écart. Les registrations des Bach sont refaites (une couleur par voix). La mesure qui compte, tenue par `verify-orgue` : la part que
prend la voix la plus faible, comparée à une part équitable : 525 de 0,75 / 0,69 / 0,75 à 0,93 / 0,92 / 0,96 ; 526 de 0,80 / 0,60 / 0,75 à 0,93 / 0,89 / 0,98 ; 577 de 0,80 à 0,82 ; 578 de 0,81 à 0,87. Dans la 849 à cinq voix, une voix était
couverte tout le temps et deux autres 39 % du temps : 12 à 30 % et moins de 2 %. Les graves (sous 150 Hz) pèsent 6 à 8 dB de moins. **Du parvis**, 11,5 à 14 dB de moins (`LIEUX.parvis`). ⚠️ Mesuré, pas écouté. ⚠️ `tuyaux.js` changé : `VERSION` et `harmoniser` ensemble.

**La cathédrale d'où l'on est** (touche V, ou l'œil ; assis et à genoux aussi). On avait six images fixes ; on a maintenant un VOLUME léger (`monde.json`) sur lequel se projettent vingt et un points de vue peints par Blender (`nefMonde.js`) : trois ou
quatre à la fois, les plus proches et les mieux placés, chacun avec sa profondeur, donc jamais une image collée derrière un pilier. Ce qui bouge ou se lit de près est un vrai objet : gens, chaises, vitraux, portraits. On marche dans la vue (↑ ↓, ← → pour
tourner, ou la manette). Il manque 1,1 à 1,3 % de l'image entre les chaises avec trois points de vue, 0,4 % avec quatre : comblé par la couleur du volume. Interrupteur `nefMonde` ; coupé, on retrouve les six images. Mesuré sur son Mac (M4, sans tête) : la vue s'ouvre en 1,1 à 1,2 s, 16 ms par image en tournant (28 au pire) ; 3,0 Mo à télécharger au pire, une fois.
- **Pendant la visite**, on suit sœur Marthe par ses propres yeux : le regard va vers elle quand elle marche, puis vers ce qu'elle montre (`vu` et `place3`, `nefVisite.js` ; `montre`, `nefVisiteJeu.js`). Elle se tourne vers nous pour parler, et sa bulle reste dans
  l'image ; sur un téléphone debout, elle vient en bas. ⚠️ Une place libre ne suffit pas : à deux, le second se tenait derrière un pilier ; `place3` vérifie que rien n'arrête le regard. Vu à deux (`app/audit-duo`, 430 × 800).
- **Une image qui manque** n'arrête plus la vue (essayé : une seule refusée, et elle ne s'ouvrait jamais). On passe au point de vue suivant après 4 s ; sans aucun, on se relève et l'œil disparaît au bout de 24 s. ⚠️ On garde la demande en route d'un tour à
  l'autre (`enRoute`) : la refaire remettait son compte à zéro, et rien n'était jamais déclaré perdu.

**La chambre des cloches** (zone `nef`, x > 90 : même caméra, même réseau ; l'ancienne salle du beffroi reste derrière l'interrupteur `nefCloches`). D'après de vrais beffrois (Lausanne, Orléans, Rouen) : une charpente de chêne porte trois
cloches de bronze, chacune sous son mouton, avec sa roue et sa corde. Rendue par Blender avec les matières de la nef.
- **Sonner** (`clocher.js`) : la cloche et le battant sont deux pendules. On tire quand la poignée redescend (le bouton s'éclaire) ; à contretemps, elle se retient. Le battant touche après deux ou trois secondes ; lâchée, elle sonne encore une
  vingtaine de secondes. ⚠️ À grande volée, le battant rebondissait et sonnait deux fois en un quart de seconde : le rebond reste dans le mouvement, il ne sonne plus.
- **À plusieurs** : un message par coup de corde, rien d'autre ; chacun refait le balancement chez soi. Vu à deux (`app/audit-duo`) : 0,011 radian d'écart moyen. Les trois ensemble : la volée, annoncée aussi dans la nef.
- **Le son** (`sonClocher.js`) : treize partiels doublés, calculés une fois par cloche (moins de 30 ms, pendant l'escalier). Doux dedans ; dans la nef, un sixième ; en ville, un cinquième au pied, plus rien à 150 cases.
- **Autour** : pigeons qui s'envolent et reviennent, chouette (elle ouvre les yeux la nuit), horloge qui tourne et dont le marteau frappe Aurore aux heures, planche des sonneurs, et derrière la tour **la vraie Valley Town**, reconstruite par
  `tools/blender/ville.py` (maisons, 1 384 arbres, lampadaires, lac, ferme au loin), en trois saisons, de jour et de nuit.

**Sœur Marthe** parle maintenant de la messe et du père Anselme (dans le chœur), des concerts à venir (dans la nef) et des cloches (à l'entrée) ; et on peut lui poser la question.

## 2026-12-25 (soir) — LES IMAGES QUI NE VENAIENT PLUS, ET L'ORGUE TROP FORT

**Les images.** Église noire, puis église et maisons absentes : le Wi-Fi de Guillaume perdait des requêtes (8 à 16 ko/s), et une image manquée n'était jamais redemandée. `imageTenace` (`bitmapAssets.js`) sert maintenant la ville,
la cathédrale, la console de l'orgue et la piscine : copie du navigateur d'abord, puis nouveaux essais (1, 2, puis 4 s), sans renoncer. En ville, la plus petite taille est demandée après une seconde et demie. Dans la cathédrale : petites
images d'abord, une seule version (jour ou nuit) pour ouvrir, « La cathédrale se charge… » après 2,5 s, et une salle ouverte ne redevient plus noire. Mesuré à 40 ko/s, de nuit : ouverte en 9,5 s. Pas repris : `facades.js` (paysages du train
et de la piscine) et `PiscineAnnonce.js`, qui se passent d'une image manquée.

**L'orgue.** « Trop forte, pas clair, brouhaha », « la basse bourdonne », « pas assez les registres hauts ». Mesuré à l'entrée de la nef, sur BWV 578 et BWV 525 : l'écho couvrait le direct de 19 dB, il est à égalité ; les aigus (au-dessus
de 3 kHz) ressortent de 7 à 12 dB de plus par rapport à l'ensemble. Réglages : `FORCE`, `LIEUX`, les bandes de `nef()` et `corps` / `air`, tous dans `orgueSon.js`. ⚠️ Mesuré, pas écouté.

**Le grésillement des basses** (« on dirait un mauvais synthé qui grésille », le reste jugé « très bien »). La faute : dans `SPECTRE.bourdon` (`public/orgue/tuyaux.js`), les harmoniques paires valaient 0,013 quel que soit leur rang ; à la
Soubasse, tirée presque partout, une centaine d'aigus égaux. Corrigé (de 1 à 4 kHz, la pédale perd 21 à 23 dB en trio et en fonds, 10 en plein-jeu ; les mains ne bougent pas), avec un principal plus rond sous 100 Hz, un souffle lu sans paliers, et la
Bombarde et la Trompette de pédale arrondies. Il l'entendait au clavier du bas (Positif) ET au pédalier : le Bourdon du Positif avait la même faute, et le Cromorne y couvrait tout le grave (3 dB de moins, plus rond sous 200 Hz). ⚠️ Changer `tuyaux.js` oblige à changer `VERSION` (`orgueSon.js`).

**La réaction et la tenue** (« une meilleure réaction du clavier, et maintenir les sons aussi longtemps qu'on veut, ad vitam s'il faut »). Le tuyau parle presque deux fois plus vite (90 % du son en 27 à 84 ms, au lieu de 43 à 141 ; l'appui, lui,
arrive au son en moins d'une milliseconde). « Tenir » (bouton, ou Entrée) garde les notes sans les doigts ; rejouer une note la lève, Entrée lève tout, se lever du banc aussi. Une touche ne remonte que quand plus rien ne l'appuie (`sous`,
`orgueJeu.js`). Chez les autres, une note tenue se taisait au bout de neuf secondes sans geste : un battement toutes les neuf secondes la garde (`battre`), une confirmation rattrape un paquet perdu, et qui entre pendant un accord le reçoit
(`saluer`). Rien ne part si personne n'écoute. Vu à deux (`app/audit-duo`), dans les deux sens. L'autre joueur entend avec un peu plus d'une demi-seconde de retard (0,55 s de réserve, plus le réseau) : c'est ce qui garde le rythme exact.

## 2026-12-25 (fin) — L'ORGUE : LA LISTE DE GUILLAUME, LA MARSEILLAISE, ET PLUS DE DIX NOTES

Guillaume : « je veux que t'ajoutes les pièces de cette liste » (BWV 578, 577, 525, 526), « il faut que ce soit joué parfois dans l'église », « permettre une polyphonie de plus de 10 notes simultanées », « et la
marseillaise ça tourne », « il faudra bien le titre ».

- **Le cahier passe de cinq à quinze pièces.** Huit des neuf Bach (15 200 notes) viennent des MIDI de Tobis Notenarchiv (`refs/orgue/LISEZ-MOI.md` : licence, NON COMMERCIAL), convertis par `tools/build-orgue-bach.py` en
  `orguePiecesBach.js` : 72 ko de petite écriture, dépliés pièce par pièce à la première ouverture (moins de 10 ms). Le script retrouve ce qu'un MIDI ne dit pas : durées, trilles, voix et mains des deux fugues (une main ne
  s'ouvre jamais au-delà de la neuvième). IMSLP demande un contrôle « humain » : on n'y télécharge pas à la place de Guillaume.
- **Les fautes de la source.** La sonate nº 1 existe en deux copies, accordées à 97 % ; chaque désaccord est tranché d'après l'harmonie. Un sol sous le pédalier (BWV 526, I) est remonté d'une octave. Deux notes restent
  douteuses, laissées telles quelles et nommées en tête du script.
- **La fugue en ut dièse mineur, BWV 849** (« ajouter la fugue en Do diese mineur de bach du clavier bien tempéré volume 1 ») : cinq voix, 1 321 notes, d'après la partition en texte de Mutopia (domaine public),
  comparée à une seconde copie : cinq désaccords, deux notes encore douteuses (en tête du script). Jouée au plein-jeu : les quatre voix du haut aux mains, partagées de bout en bout pour qu'aucune ne dépasse l'octave
  (`deux_mains`), la plus grave au pédalier. Elle garde l'orthographe de sa partition (`ecrit`, champ `q` des notes).
- **Deux voix sur une même touche** (`execution`) : la première qui la lâchait faisait taire l'autre. Elle tient maintenant jusqu'à la fin de la plus longue. Vaut pour toutes les pièces, celles des joueurs comprises.
- **La gravure à plusieurs voix** (orgueGravure.js) : deux voix au même endroit s'écartent d'une largeur de tête, chacune avec sa hampe ; les altérations serrées se rangent en colonnes ; le double dièse et le double
  bémol ont leur signe ; dans une pièce `ecrit`, une durée qui demande deux signes s'écrit en deux notes liées.
- **La Marseillaise** (`rouget`) : l'air d'aujourd'hui, vérifié mesure par mesure sur un fichier CC0 ; l'harmonie et la mise au grand jeu sont écrites ici (un couplet, le refrain).
- **Maître Aurélien** (`organisteA`, `PROGRAMMES`, nefVisite.js) : dix programmes, deux par jour, donc cinq jours du jeu avant la même séance ; La Marseillaise y est deux fois. Une pièce commencée va jusqu'au bout. Il joue
  54 % du temps (36 au départ). Son programme se prend dans `PIECES`, plus dans les cinq premières du cahier du joueur.
- **Plus de dix notes** : le moteur n'a jamais compté les notes, mais les tuyaux : au-delà de 760, la dernière touche restait muette (vingt-quatre notes au tutti). La limite est à 1 400 (trente-quatre notes avec tout tiré), un
  tuyau éteint cède sa place, un tuyau tenu jamais. Ce qui limite ensuite est dehors : les claviers d'ordinateur ordinaires ne transmettent pas toutes les touches à la fois, un iPad suit une dizaine de doigts. Un clavier
  MIDI n'a pas de limite.
- **Les titres** : en français et en anglais (`en`, `L.orgue.piece`), avec le numéro d'œuvre, sur un cartouche lisible devant les vitraux, à gauche de la cloche des nouvelles.
- **Dièse ou bémol** (`orthographe`, orgueGravure.js) : une note étrangère au ton s'écrit d'après ce qui l'entoure et là où elle va. Avant, do dièse sortait en ré bémol en sol mineur. Vaut aussi pour les MIDI apportés.
- Bancs : `verify-orgue` (104), `verify-nef` (70). **Pas vu** : le son n'a été écouté par personne, seulement mesuré ; ni vrai iPad, ni clavier MIDI, ni deux vrais joueurs.

## 2026-12-25 (suite) — LA CATHÉDRALE APRÈS SON PREMIER ESSAI : L'ENTRÉE, LE ZOOM, DES GENS EN VOLUME ; ET LES SACCADES AU ZOOM LARGE

Guillaume : « l'entrée dans l'église se fait par sa façade et on entre par l'aile à l'intérieur » ; « saccade général niveau de zoom large », « aucune perte visuelle ou d'effets » ; « attention aux
réglages de zoom aussi pendant la visite et la déambulation » ; puis « la vue 3d de la cathédrale est superbe mais l'intégration des personnages est catastrophique ».

- **L'entrée** : par le grand portail OUEST, celui de la façade, dans l'axe ; la visite de sœur Marthe suit cet ordre. **Le zoom** de la cathédrale lui appartient (il ne lit plus celui de la ville et ne l'écrit plus).
- **Les gens dans la vue en 3D** (`nefFigures.js`) : chacun est un volume sculpté dans les trois vues de sa feuille (tête et coiffure en surface, corps en tubes et drapés), avec sa vraie peau, ses cheveux, sa barbe, son
  habit. Ils sont peints par WebGL DANS la vue : cachés par les chaises et les piles (carte de profondeur `prof-*.webp`), éclairés par la lumière du lieu où ils se tiennent (`lumiere-gens.json`) et par les vitraux
  (`soleil-gens.webp`), avec une ombre de contact. Assis, à genoux, debout, en marche, au balai, endormi ; ils respirent, clignent, et tournent la tête vers qui les regarde. Les trois fichiers viennent de Blender :
  `GENS=profondeur,lumiere,soleil` dans `tools/blender/nef.py`, puis `tools/build-nef-gens.py`. Sans WebGL, la vue s'affiche sans personne.
- **Leur coût** : douze personnes, 17,5 → 1,3 ms par image. Un corps ne se refait que s'il bouge ; la tête, elle, tourne à chaque image (une matrice). Assis, on attendait 367 ms à la première vue : tout se prépare maintenant par
  tranches, dès qu'on approche d'une chaise, et les grandes images se décodent hors du fil du jeu. Plus aucune image sautée, et la vue s'ouvre plus tôt (0,94 s au lieu de 1,2).
- **Les saccades** (chiffres : `docs/AUDIT-2026-12.md` §1) : pendant un fondu de zoom, le sol se repeignait entier à chaque image ; il est maintenant cuit au cran d'arrivée d'avance. Sol et neige de la ferme par blocs
  (`FERME_SOL`), parcelles de neige et de pluie lues par tranches et d'avance, murs enneigés et tapis de feuilles peints une fois. Ce qui se prépare d'avance ne prend que le temps qui reste (`COUT`, `tempsLibre`). Le dallage de la
  place se fabrique sur un fil à part (`solHD.worker.js`), au même octet.
- **Le dessin est inchangé au pixel**, comparé sur la même image dans les deux cartes, sous la neige et la pluie, aux trois crans : `window.__arcardiFermeSol.off = true` rend l'ancien chemin. Seul écart de calcul : sur des murs enneigés,
  quelques dizaines de points à 1 ou 2 sur 255 (un arrondi de transparence, invisible). Une exception, voulue : la teinte d'un
  tapis de feuilles mortes dépendait du premier arbre entré dans la vue ; elle ne dépend plus que de son arbre.
- Bancs : `verify-nef` (68, dont sept sur les gens). **Pas vu** : un vrai iPad, Safari, deux vrais joueurs. **Reste** : la première image de la ville, un demi-seconde.

## 2026-12-25 — LA CATHÉDRALE ET SON ORGUE

« Faisons l'église. Là encore surprends-moi […] j'aimerais que tu fasses de l'orgue un vrai instrument jouable […] Fidélité au mécanisme réel » ; « ça doit être sublime, inspire-toi de
la cathédrale de Reims ou Strasbourg » ; « et des activités à l'intérieur, recueillement, contempler des portraits » ; « une belle profondeur et douceur de son » ; « pareil pour la visite
de l'église par une sœur ». Reims donne la pierre blonde, l'élévation et le labyrinthe ; Strasbourg, l'orgue accroché au mur et l'horloge astronomique.

- **Le lieu** : une zone neuve, `nef` (80 × 58,5 cases, `nef.js`), un seul volume. `C.NEF_NEUVE = false` (fermeConstants.js) rend l'ancienne église, restée entière dans la zone `court`. Le
  beffroi, lui, n'a pas bougé : la petite porte ouest y monte, et l'on redescend dans la nef. On entre par le grand portail, à l'ouest (corrigé le jour même : l'entrée ci-dessus).
- **Les images** viennent de Blender (`tools/blender/nef.py`, plan écrit par `tools/nef-plan.mjs`) : un fond, vingt-deux pièces triées avec les personnages, de jour et de nuit, à quatre tailles
  (`tools/build-nef.py` écrit `nefCadres.js` et `public/town/nef/`). ⚠️ Deux morceaux de mur qui se touchent sont rendus ENSEMBLE à leur jointure (`AVEC`, `LARGE`, `COUPE`), sinon une
  couture noire. Les vitraux sont dessinés en SVG (`tools/nef-vitraux.mjs`), les portraits aussi (`tools/nef-portraits.mjs`).
- **La lumière tourne** : sept images de soleil passé à travers les vitraux (`soleil-0..6`, 7 h à 19 h), fondues deux à deux et AJOUTÉES sur la scène. Rien ne voyage : tout se lit de l'heure.
- **Ce qu'on y fait** : s'asseoir ou s'agenouiller (une vue à 360°, qu'on tourne, avec les gens dedans : `creerRegard`) ; allumer un cierge (le partage d'avant) ; suivre le labyrinthe, une
  seule voie sans piège, tracée derrière soi ; regarder de près les portraits, les vitraux, l'horloge, la rose, le livre ; tremper un doigt dans les fonts. Les **sept portraits** sont les
  sept sœurs de la quête, voilés tant qu'on ne les a pas retrouvées. Immobile, la caméra lève les yeux. Un petit chien est caché dans un vitrail.
- **Sœur Marthe** (`nefVisite.js`, `nefVisiteJeu.js`) fait la visite, dix arrêts, seul ou à plusieurs, sur l'arbitrage de la piscine (`bainsVisite.js`, qui prend maintenant le nombre d'arrêts).
  Elle parle comme on parle, et taquine les habitués : Eulalie, Théodore et son balai, un dormeur, un visiteur qui cherche le chien. **Maître Aurélien** répète de 9 h 30 à 13 h et le soir, laisse
  le banc à qui le veut, et chacun l'entend au même endroit du même morceau (déduit de l'heure).
- **L'orgue** : trois claviers, pédalier, une trentaine de jeux, accouplements et tirasses qui se suivent comme des vergettes (`orgue.js`) ; le son est calculé tuyau par tuyau dans un
  `AudioWorklet`, avec le vent qui fléchit et la réverbération du lieu où l'on se tient (`orgueSon.js`, `public/orgue/tuyaux.js`) : console, nef, chœur, bas-côté, clocher, parvis. La console est
  une image de Blender ; dessus, les touches, les tirants et la partition sont vivants. On joue au clavier de l'ordinateur (deux mains), à la souris, au doigt, en MIDI ; on lit, on se fait
  accompagner, on écoute ; on importe MusicXML, MXL et MIDI ; on enregistre des rouleaux. Une pièce entière voyage en un message, le jeu libre en deux paquets par seconde.
- **Interrupteurs** (menu dev) : la visite, la caméra qui lève les yeux, l'organiste. Son sans fichier : tout est synthétisé, rien n'a été ÉCOUTÉ par une oreille.
- **À relire** : les cinq pièces (prélude en ut, thème de la passacaille, toccata en ré mineur, canon de Pachelbel, menuet en sol) sont recopiées de mémoire.
- **À deux, deux défauts qu'aucun banc ne voyait** : le geste publié avec la position (`ne`) n'était jamais relu, donc l'ami assis paraissait debout et le banc de l'orgue libre (`verify-nef` compare
  maintenant tous les champs émis et relus) ; et l'ami sorti sur le parvis n'entendait plus rien, sa position AFFICHÉE restant figée hors de ma zone (`nefOu` lit la position reçue).
- **Sur téléphone** : couché, les mots passent à droite de l'image ; à la console, « Claviers » cadre les touches seules, 26 px la blanche.
- Bancs : `verify-nef` (57), `verify-orgue` (43). Vu en jeu, de jour et de nuit, seul et à deux clients. Au passage : le texte des bulles descend d'un pixel (le haut des lettres touchait le bord).

## 2026-12-24 (suite) — LA PISCINE APRÈS SON PREMIER ESSAI : LE BAL DE LA TERRASSE, LES DÉFIS, LA VISITE, LA SERRE REFAITE

Guillaume a joué à la grande piscine et envoyé une vingtaine de retours (tableau : `docs/PROJETS.md` §5 bis). Le pagne, demandé puis remis à plus tard par lui, n'est pas codé.

- **La terrasse** : une piste de danse en parquet marqueté (`bainsBal.js` les règles, `bainsBalArt.js`, `bainsBalJeu.js`). « La piste de danse doit être très belle et évoquer les danses
  de salon », puis « selon les soirées peut être une piste disco ou autre » : valse, tango, cha-cha-cha, java, disco ; à partir de 19 h, quatre soirées se relaient (bal, disco,
  latino, guinguette), chacune son décor accroché aux mêmes fils. Rosalinde et Firmin y dansent toute la journée, un couple d'habitués arrive le soir par l'ascenseur. On danse avec
  eux ou avec un ami (E, il accepte), une flèche par pas ; le gramophone change le disque pour tout le monde. **Les pas se déduisent de l'heure et du numéro du disque** : rien
  ne voyage que « avec qui ». Chaque phrase va puis revient par les pas contraires, donc on ne sort jamais du parquet.
- **Le jeu de palets** (`bainsPalets.js`, `bainsPaletsJeu.js`) : seul contre son record, ou à deux chacun son tour. Physique au pas fixe, sans sinus ; chaque tir porte la place
  des palets avant lui : qui a perdu un message retombe exactement sur la même table.
- **Les défis** (`bainsDefi.js`, `bainsDefiJeu.js`) : trois nageurs et deux plongeurs viennent parfois en proposer un, au plus toutes les quatre minutes ; leur temps se cale sur mon record.
- **Les tremplins rebondissent** : appuyer quand le cercle touche la planche donne de la hauteur (quatre crans), garder appuyé plonge. Les notes sont plus généreuses.
- **La gym** : commandes en bas, sous le bassin ; Jean-Mi redessiné et plus taquin ; **Flexing Pro Max**, douze flèches en soliste vers la fin.
- **La visite guidée** (`bainsVisite.js`, `bainsVisiteJeu.js`) : l'hôtesse la mène, seul ou à plusieurs, en douze étapes, sans traverser un mur ni sauter.
- **Le regard** : le zoom s'adapte au lieu (`B.CADRAGE`, `cranA`) ; la longue-vue et la terrasse montrent les VRAIS bâtiments de la ville (`facades.js`, `bainsVallee.js`), le
  train aussi ; l'église n'y est plus coupée.
- **Dessin** : la serre refaite et dense (`tools/blender/jungle.py`), un étang à la bonne échelle et les carpes de la ville ; la porte de verre laisse voir les plantes, et des lucioles
  la nuit ; le grand toboggan part vers le haut et a son panneau (`bainsPanneau.js`) ; hôtesse et barman à l'échelle de leurs comptoirs ; sillage, écume et gerbes repeints.
- **Les records d'avant sont effacés** (`B.ERE`, `bains.js`) : les anciens tableaux restent dans `avant`, que rien n'affiche.
- **Trouvé en jouant** : une feuille de personnage n'a qu'UN profil (tourné vers la droite) : le danseur de gauche avait disparu ; l'ami invité au bord du parquet ne voyait pas
  l'invitation ; aux palets, qui finit range sa queue et son geste disparaît : l'autre attendait pour toujours (son compte est maintenant retenu) ; le halo d'une enseigne
  posée à 12 cm du mur se voit au-dessus de ses lettres.
- **Mesuré** (Chrome sans fenêtre, M4) : terrasse le jour, disco la nuit, en dansant, grande salle : 16 ms par image en médiane, 21 au pire. Un joueur simulé (80 ms d'erreur, 6 % de
  fautes) a 9 sur 10 à chaque danse ; au hasard, 2,3.
- **Vu en jeu** : les cinq danses, les quatre décors, l'arrivée du couple, le bal et les palets à deux, le défi d'un plongeur jusqu'au verdict, les trois couleurs, le jour et la nuit,
  un téléphone couché simulé. **Pas vu** : un vrai iPad ou iPhone, Safari, deux vrais appareils ; la visite en anglais, et quand celui qui la mène s'en va. **Jamais écouté** : la musique du
  bal et les autres sons.

## 2026-12-24 — LA GRANDE PISCINE (LOT 2)

Guillaume a joué au premier rendu, dressé sa liste (`docs/PROJETS.md` §5 bis), répondu à cinq questions, puis : « surprends-moi, montre de quoi t'es capable, je te
laisse en autonomie ». Les formules, la vocation et le maillot prêté ont disparu : **une seule piscine, complète, en deux jours**.

- **Quatre niveaux** : des morceaux de l'axe `y` d'une même zone `bains` (0, 100, 200, 300 ; `bainsEtages.js`), donc aucun champ réseau de plus. En bas, 94 × 55 cases :
  bassins et équipements ×2, plages gardées à leur largeur (à cinq cases par seconde, des allées doublées auraient fait vingt secondes de marche). Les thermes ne changent pas.
- **Le règlement** : cabine, casier, boutique (dix maillots par genre, lunettes, bonnet ; achetés pour toujours) ; en vêtements on ne passe pas le hall ; en maillot en ville,
  vingt secondes pour rentrer. On ne court pas au bord de l'eau, Tab n'accélère plus la nage.
- **Forme et performance** (0 à 100, 45 au plus par jour, 7 de moins par jour d'absence) : la forme rend jusqu'à un geste sur quatre gratuit, à la ferme aussi ; la performance
  donne jusqu'à 12 % de course et 40 % de nage. Les cycles des thermes et les longueurs les gagnent ; rester trop au chaud ou au froid en fait perdre. Jamais d'or.
- **L'eau est une simulation** (`bainsEau.js`, WebGL : une hauteur d'eau, ses normales, ses caustiques ; les corps et les lignes de flotteurs y font des ondes). **Le toboggan**
  est un lancer de rayons dans le tube (`bainsTube.js`). Sans carte graphique, un repli dessiné prend le relais.
- **Les surprises**, chacune son interrupteur dans `AJOUTS` (FermeGame.js), réglables dans le menu dev : `poolFish` les poissons de l'étage suivent qui passe ; `poolStars`
  des constellations à relier en flottant ; `poolSpyglass` la longue-vue et ses sept trouvailles ; `poolHorn` la barre et la corne ; `poolToast` trinquer au bar ;
  `poolParrots` les perroquets répètent le chat ; `poolWaves` les vagues ; `poolGym` la gym de Jean-Mi, toutes les quatre minutes ; `poolVolley` le volley.
- **Le volley à plusieurs** (`bainsVolley.js`) : qui lance arbitre ; les habitués complètent ; un message par touche, un rappel toutes les six secondes si rien ne bouge.
  Deux matchs lancés en même temps : le plus petit numéro garde le sien, l'autre y entre.
- **Le maire** : on discute, on rit, il débouche le champagne (`champagne.js`), une feuille, on signe. Si un ami signe pendant qu'on lit la sienne, sa feuille vient se poser devant.
- **Dehors** : même emprise, un étage de plus, la terrasse et son bassin, la serre derrière la halle ; dix-neuf cases de haut. L'affiche est redessinée. Les guirlandes de la
  terrasse sont peintes par le jeu, parce qu'elles oscillent.
- **Trouvé en jouant** : la grotte était un rectangle noir (aucune lumière n'entre sous la falaise : le jeu la peint, et ouvre la falaise en coupe) ; des trous noirs dans les
  massifs (`rallume`, `piscine_image.py`) ; l'anneau de chute du ballon invisible, blanc sur le sable ; la neige qui couvrait un bassin chauffé, et pas
  le pont ; le lagon entier blanchi vingt secondes après un toboggan (chaque poussée ajoutait de l'eau : le volume est maintenant conservé) ; la tisanerie à l'envers.
- **Mesuré** : terrasse de nuit sous la pluie, 16,1 ms par image en médiane (Chrome sans fenêtre, M4). `public/town` passe de 122 à 200 Mo (trois couleurs) ; un joueur ne
  télécharge que ce qu'il voit, à son cran.
- **Vu en jeu** : seul et à deux (signature, volley), les quatre niveaux de jour et de nuit, pluie et neige, les trois couleurs, les étapes du chantier, la gym en format
  téléphone. **Pas vu** : un vrai iPad ou iPhone, Safari, deux vrais appareils. **Jamais écouté** : les sons.

## 2026-12-24 — LA PISCINE SE DÉCIDE CHEZ LE MAIRE ; SON AUDIT

Guillaume : « ouvre la piscine sur commande spécifique et unanime des habitants, pas de passage à la mairie = pas de chantier », « discussion avec le
maire qui permet de décider ce qu'on veut faire de la piscine », puis « lance l'audit ». Plus aucune date fixe : le terrain du nord-est est une prairie
où l'on marche, avec un écriteau, jusqu'à la dernière signature.

- **Le dossier** (`piscineProjet.js`, pur) : formule (rapide 2 jours, sans thermes, plongeoirs ni toboggan ; normale 5 ; grand chantier 10, avec
  l'équipement de la vocation), vocation (sport, famille, thermes), couleurs (paquebot, corail, minuit), nom, horaires, entrée. Tout se révise par une
  rénovation signée de même ; passer d'une formule à l'autre ne coûte que la différence. La mairie paie.
- **L'unanimité** : chaque joueur EN LIGNE signe à la mairie ; seul, une signature suffit. Changer le projet fait tomber les signatures des autres ; un ami
  parti ne bloque plus au bout de 60 s. Tout se déduit de dates absolues (`etat`) : aucun message pendant les travaux.
- **L'entretien** (`MairePiscine.js`) se joue dans le bureau en 3D, devant une maquette qui change à chaque choix (`maquettePiscine.js`).
- **Une couleur ne pèse que sa peinture** : jour et nuit par palette, neige et pluie communes. `public/town` passe de 100 à 122 Mo.
- **Ce que l'audit a trouvé et réparé** :
  - on restait sans rien à signer si l'ami changeait le projet pendant qu'on était assis devant le maire ;
  - en course, deux joueurs partaient du même couloir (`bains.couloirs`), et 22 h coupait une course en cours ;
  - la neige tombait DANS la halle, sur les palmiers derrière les vitres (`TOWN_POOL_BAIES`), et dessinait un cadre au pied du toboggan ;
  - on passait à travers le grand panneau ; la nuit, sa lueur repeignait l'affiche sur la tête du lecteur (elle l'éclaire, maintenant) ;
  - le chronomètre passait sous les boutons d'un téléphone ; le maître-nageur sifflait à chaque pas ;
  - le bruit de fond des sons se répétait toutes les 0,22 s (piège au §4 du noyau), et un son continu survivait à la sortie.
- **Mesuré** (1512 × 860, M4, mode développement) : le chantier passe de 8-11 ms à 4,2-4,8 ms par image (`drawPoseHD` relisait les pixels de chaque
  ouvrier) ; dedans, 0,7 à 1,3 ms. À deux en course : 12 à 13 envois en cinq secondes par joueur.
- **Vu en jeu** : seul et à deux, signature, retrait, rénovation, fermeture de 22 h, tour des thermes, course dans deux couloirs ; pluie, neige, nuit ;
  téléphone et tablette simulés. **Pas vu** : un vrai iPad ou iPhone, Safari, deux vrais appareils. **Jamais écouté** : les niveaux des sons sont mesurés.

## 2026-12-24 — LE VOYAGE EN TRAIN

Guillaume : « commence par le train », puis « on veut une belle animation ». Entre la ferme et la ville, le fondu au noir devient douze secondes de
voyage : on est assis dans la voiture, côte à côte si on part ensemble, et le pays passe (ferme, prairie, viaduc, bois, coteaux, ville). E, Espace,
Entrée ou le bouton au doigt passent le trajet. Interrupteur : `AJOUTS.trainRide` (éteint : le fondu d'avant).

- **Six modules, aucun ne lit `FermeGame.js`** : `train.js` (la marche, les lieux, le paquet ; pur), `trainPays.js` (le pays), `trainArt.js` (le train et la
  scène), `trainJeu.js` (monter, voyager, descendre), `sonTrain.js`. La boucle prête à `creerTrain(h)` ce qu'il lui faut, comme aux bains.
- **Tout est peint, puis posé.** Le pays est cuit d'avance pixel par pixel, à la saison, à l'heure et au temps du jeu, par tranches de 3,5 ms quand on est
  près du quai (11 ms sous le fondu) ; en route, la scène ne fait que des `drawImage`. Loin du quai, la mémoire est rendue.
- **Les roues suivent la distance**, pas l'horloge : `marche(t)` rend distance, vitesse et élan, et tout s'en déduit (bielles, fumée, cahots, sons).
- **La caméra monte sur le viaduc** (`leve`) : au ras des rails, le fleuve restait caché derrière le ballast.
- **La gare est celle du jeu** (`stationSprite`) aux deux bouts. Un premier jet en inventait deux : on ne se reconnaissait pas en descendant.
- **À plusieurs** : zone `train`, un champ `tr` = [sens, âge en ms] dans la position, daté à la réception. Un ami monte dans le train déjà parti s'il a
  moins de 4,2 s. Deux à trois messages par voyage. Un changement d'hôte en route reprend le voyage à la même seconde (`h.avant`).
- **Trouvé en route** : la boucle sort à chaque zone, donc la descente placée plus bas n'était jamais lue côté ville ; et la poule du wagon, constante de
  module, revenait vide au deuxième aller (piège au §4 du noyau, contrôlé par `verify-train`).
- **Mesuré** (1512 × 860, M4, mode développement) : 0,8 ms de dessin par image en médiane, 1,1 ms au 95e centile ; prêt en 0,3 à 0,9 s près du quai. La seule image longue
  (172 ms) est la première peinture de la ville, sous le noir, comme avant.
- **Vu en jeu** : automne, hiver sous la neige, soir, nuit de pluie ; aller, retour, second aller ; à deux ; téléphone et tablette tenus droits.

## 2026-12-22 — LA PISCINE MUNICIPALE ; JOUER LOIN LES UNS DES AUTRES ; LES RÉPARATIONS DE L'AUDIT

Guillaume : « prends ton temps, choque-moi avec la qualité de tes améliorations. Tu peux être inventif pour la piscine. Annonce la construction ».

- **Le bâtiment est un MODÈLE, pas une peinture.** `tools/blender/piscine.py` : une seule scène, cinq états de chantier, un rendu par cran de zoom et
  par temps (sec, mouillé, deux neiges), une passe de lueurs pour la nuit. `tools/build-piscine-sprites.mjs` les réduit et les met en 256 couleurs
  (`tools/lib-png8.mjs`). Corriger une fenêtre, c'est relancer le rendu. Dedans, même méthode (`bains.py`), jour et nuit fondus à l'heure du jeu.
- **Le calendrier est réel** (`CALENDRIER`, heure de Paris) et l'équipe travaille aux heures du JEU : à l'heure réelle, un ami du soir ne l'aurait
  jamais vue. Tout se déduit de l'heure : aucun message.
- **L'intérieur est une zone `bains`**, son propre repère, un seul plan. `bainsJeu.creerBains(prêts)` ne lit rien de `FermeGame.js` : la boucle lui
  prête ce qu'il lui faut. Un geste voyage dans `ba` (position) : chacun rejoue le plongeon de l'autre chez soi.
- **Le toboggan est lancé rayon par rayon**, au pixel d'art, dans un tube courbe. Premier essai en facettes : un entonnoir de papier. La physique est
  réglée par simulation (`verify-bains`) : l'eau monte dans le virage, il faut rester dedans.
- **Trouvé en route** : la tenue d'un joueur voyageait depuis le 427 et PERSONNE ne la lisait à l'arrivée. Les vêtements de Garfield et les coupes du
  salon ne se voyaient que chez celui qui les porte. Corrigé (`r.look`).
- **Mesuré** (production, M4) : 60 i/s partout dedans, toboggan compris (6,7 ms par image à ×2) ; un accroc toutes les 0,6 s venait des filets d'eau
  en `createPattern` (piège au §4 du noyau). Vu : à un, à deux (340 ms simulés), téléphone, tablette, anglais, pluie, neige, nuit, retour de partie.
- **Le jeu à distance** : `prediction.js` joue tout de suite la CASE chez l'invité, l'hôte confirme ou défait ; l'or, l'énergie et les récoltes ne sont
  jamais prédits. `liaison.js` mesure le délai dans le signal de présence qui partait déjà, conseille un meilleur hôte à trois, groupe les nouvelles des
  habitants. À 300 ms d'aller-retour : geste visible en 5 à 22 ms au lieu de 317 à 360 ; 40 % de messages en moins pour l'hôte à la ferme ; soixante
  gestes avec 5 % de pertes, aucune case différente.
- **Les réparations** : ombres de contact gardées en mémoire (P-01), neige recalculée seulement quand elle change (P-02), allègement automatique qui ne
  se fige plus (P-03), sapins qui restent verts (G-02). Processeur ÷4, place enneigée : 41 à 48 i/s contre 33 à 38.

## 2026-11-21 (nuit) — LES OMBRES DES NUAGES ; LE PAS DE CÔTÉ ET LA POTENCE DU PARK ; LES PAGES DE TEST HORS PRODUCTION

Guillaume : « rendre les maisons moins gemini like, et plus intégrées au reste du paysage, sans forcément y toucher », puis une nuit
en autonomie (« tout doit être removable »). **Chaque ajout a son interrupteur** : menu dev, « Ajouts de la nuit du 21 novembre »
(`AJOUTS`, FermeGame.js — local, retenu par machine ; éteint, l'ajout ne dessine rien).
- **Les maisons — ce qui a été MESURÉ avant de choisir.** Les ombres des peintures sont pourpres (10 % les plus sombres : ~[40, 25, 34])
  et leurs noirs plus profonds que ceux du décor (2e centile de luminance 0,05-0,11 contre 0,13-0,24) ; le décor tire vers le vert-gris.
  Trois traitements essayés en jeu (crans 2 et 3, images interceptées dans le harnais, rien d'écrit) : l'étalonnage (ombres ramenées au
  vert-gris, noirs relevés), la palette réduite à 48 couleurs, la grille de l'art (le cran 1 agrandi au plus proche). **Aucun ne change
  grand-chose à l'œil** : ce qui colle une image sur un fond, c'est qu'elle ne reçoit pas la même lumière. D'où :
- **LES OMBRES DES NUAGES** (`nuages.js` pur, `nuagesArt.js`) : des cumulus de beau temps certains après-midi (plus souvent l'été), des
  nuages fragmentés quand le ciel se charge ; leur ombre a la force de celle d'un mur au même instant (nulle la nuit, sous la pluie) et
  passe sur TOUT ce qui est dehors, maisons peintes comprises ; sous un nuage, l'ombre portée du soleil s'efface (une ombre, pas une
  somme). Le champ : des grappes de bulles étirées d'ouest en est, périodique sur 128 cases (⚠️ premier jet, un bruit fractal seuillé :
  un RÉSEAU de filaments, pas des nuages — `verify-nuages` le refuse). Dérive vers l'est comme la fumée, plus vite au vent. Coût mesuré :
  3,7 → 3,8 ms par image (ville, cran 1). **Vu en jeu** : ville (cran 1, 2) et ferme (cran 2), 14 h 30, avec et sans.
- **LES FAÇADES MOUILLÉES** (le matin, même demande) : sous la pluie la rue fonçait, les maisons peintes et leur trottoir restaient secs.
  Un calque par bâtiment peint et par cran (`tools/build-wet-facades.mjs`, 115 PNG, 2,3 Mo, chargés à la première goutte), dosé par le
  mouillé du sol (`facadeWetFrame` = `wetP.wet` × 1,2) : toit et mur foncent, bande sèche sous l'égout, pied éclaboussé, trottoir peint
  comme un pavé mouillé, coulures sous les appuis et l'égout ; posé avant la lueur des vitres. Rien n'est recopié : le toit se lit dans le
  calque de neige épaisse, les vitres dans celui de nuit, le pied dans le modèle. **Vu en jeu** : rue des maisons sous averse (crans 2 et 3,
  midi et 21 h 30), l'hôtel de ville en fin d'averse (sans défaut, effet faible). **Pas vu** : un monument en pleine pluie.
- **LE PAS DE CÔTÉ** (« on reste parfois coincé en descendant de sa monture sur un module ») : sondé, aucun point d'où l'on reste bloqué
  à pied ; mais sur les plateaux la descente était REFUSÉE sur 54 à 74 % du plat où une planche s'arrête (contre le coping, la semelle
  déborde sur la courbe). Désormais on descend et l'on marche un ou deux pas jusqu'au bois sûr (`SPK.dismountSpot`, qui rejoue la vraie
  règle du pas, `parkWalkStep`, à 60 et 30 images/s ; `parkStepOffAim` dans la boucle). ⚠️ Premier jet (un point sûr et un trajet droit) :
  le banc a rejoué la marche — 1 105 descentes sur 1 844 n'arrivaient pas (corps au-dessus du vide contre la rambarde : tout pas refusé ;
  le pas de 8 cm passait le point et butait). Reste refusé : contre la rambarde du fond (26 %). **Vu en jeu** : quarter nord-est.
- **LA POTENCE DE LA TROTTINETTE** (dette du 2026-10-13) : en haut d'une paroi, elle suivait la normale du plateau et pendait sous les
  pieds ; pour le tube, le guidon et les mains, l'axe se redresse avec la paroi, ancré à la hauteur des pieds (`MA.STEM_UP`). Vu en jeu, cran 4.
- **LES GRUES CENDRÉES** (la journée libre : « vole comme un oiseau ») — `oiseaux.js` pur, `oiseauxArt.js`, interrupteur `AJOUTS.cranes` : aux
  migrations seulement (l'automne avancé vers le sud-ouest ; la fin de l'hiver et le début du printemps vers le nord-est), de jour, jamais
  sous la pluie, la neige ou l'orage, un V de 7 à 15 grues traverse la carte à 4,2 cases/s — environ quatre vols par heure réelle au plus
  fort, tirés du créneau de six minutes (deux joueurs voient le même vol, rien ne circule). Battements lents, planés collectifs, cou tendu
  devant, pattes derrière, rémiges noires ; leur ombre au sol au soleil, jamais sous un nuage (`NA.cloudAt`) — ⚠️ premier jet invisible (un
  pixel à 12 %, vu en jeu), épaissie (deux pixels, ≤ 32 %) : revue en jeu (cran 2, midi d'automne), de petites silhouettes sur l'herbe. ⚠️ Premier jet : un cerne
  sombre — en croix noires au cran 4 ; éclairci. **Vu en jeu** (crans 2, 3, 4, vol forcé : `window.__arcardiCranes.GRUES.ODDS = 1`).
  **Leur cri** (`sonGrues.js`, interrupteur À PART : `AJOUTS.cranesCall`) : un « krrou » roulé synthétisé (dent de scie 520-700 Hz, modulée
  à ~28 Hz, hauteur qui monte puis retombe, parfois redoublé), le vol le plus proche, à gauche ou à droite ; ⚠️ **jamais écouté** (Chrome sans
  tête : pas de contexte audio) — à juger à l'oreille, coupable d'un clic. Banc `verify-oiseaux` 11/11 (falsifié).
- **CHEZ SOI, DEUX POINTS DE LA LISTE « À CODER » DU 2026-10-23** : le FEU brûle 12 h de jeu (≈ 9 min 36 s ; `HOME_FEU_MIN` 240 → 720 ;
  ⚠️ `verify-maison` écrivait 240 en dur — il lit désormais la constante) ; le FONDU au changement d'étage (`HOME_FADE`, 0,25 s, le niveau
  d'arrivée sort du sombre ; interrupteur `AJOUTS.homeFade`). Vu en jeu (montée de l'escalier : noir à la coupe, net 0,4 s après).
- **LE SALON EN TRAVAUX** (même liste « À CODER ») : pendant les deux jours de travaux de Froufrou (`salonStageNow`), ses deux vitrines et
  sa porte vitrée passent au BLANC D'ESPAGNE (peint au pixel d'écran sur l'image de jour, `whitewashCanvas` : crayeux, un peu transparent
  aux bords, des volutes de chiffon ; cuit par taille de vitre) ; elles ne s'allument plus et ne posent plus de nappe sur le pavé.
  ⚠️ Premier jet, avec les petits bois reposés comme sous un rideau : ils ramassaient le doré des miroirs et des fauteuils — la boutique
  transparaissait ; retirés. Interrupteur `AJOUTS.salonWash`. Vu en jeu (cran 3, 11 h et 20 h 30, Froufrou posé à la main).
- **LE MIROIR DE LA CABINE** (même liste) : le personnage y MARCHE SUR PLACE (`WalkMirror`, composant de MODULE — jamais déclaré dans le
  rendu, §4 — qui repeint son canevas à chaque changement d'image : la foulée du jeu, 9 pas de `animT` par seconde, 4 images ou 8 sur la
  feuille fine). Interrupteur `AJOUTS.mirrorWalk` (éteint : l'image 0, comme avant). Vu en jeu (Carla posée à la main, jour de boutique).
- **LA PORTE DE LA CUISINE S'OUVRE À DROITE** (même liste ; verdict « inverser » lu sur la page du 2026-10-23) : vue de l'entrée, son vantail
  entrouvert était peint contre le jambage gauche, là où sont l'applique, le crochet à clés et l'interrupteur. Le plan nomme les portes à
  charnière droite (`vantauxDroite`), `paintWallDoor` peint alors le vantail en miroir ; rien d'autre ne bouge (ni le plan, ni les
  positions). Interrupteur `AJOUTS.doorFlip` (pris en rentrant chez soi : les murs sont cuits). Vu en jeu.
- **Hors interrupteur** : les pages de test (`audit-tmp`, `audit-duo`, `audit-riders`) répondent « page introuvable » en production (un
  `layout.js` serveur chacune), `api/audit-cap` un 404 ; `+f.injuredUntil || 0` au lieu de `| 0` (la sortie de piste d'un blessé) ;
  `TOWN_SPEED_MULT` retirée (`verify-quete` mesurait les trajets 45 % trop vite).
- **LA PENTE DE LA GALERIE** (« les faiblesses au passage d'un gros module à l'autre » ; tranché par Guillaume au matin : « oui, la pente ») :
  les deux marches de 11 cm entre la galerie et le plateau du quarter arrêtaient les quatre montures (sonde à la vraie physique). À leur
  place, une pente de bois de 34 cm sur 1,2 case (`GRAMP`, `addWedge` gagne une `base`), sommet arrondi ; la lisse du nord la suit.
  Sondé : avec deux cases d'élan, les quatre montures montent jusqu'au bout du plateau, sans décoller au sommet ; vu en jeu, à pied de la
  galerie au plateau en 1,2 s. ⚠️ Pas d'interrupteur (la géométrie du park est bâtie au chargement) : pour revenir aux marches, le bloc
  `GRAMP` de `skatepark.js` et les deux `addBox("gallery", …, "step")` d'avant (git).
  **Pas fait** : les chênes de la ferme gardent leurs feuilles l'hiver (au lot Gemini B : le seul arbre nu dispo a été jugé faible).
- **LES PERSONNAGES « SOIGNÉS »** (l'après-midi : « améliorer le look des personnages, sans le rendre trop détaillé ; c'est toujours
  simple ») : un niveau 4 du trait simple (`soigneFine`, persoSimpleArt.js) — la FRANGE DE CÔTÉ (le front n'est plus tiré à la règle ;
  les garçons changent de côté d'une tenue à l'autre, `persoSweep` ; un couvre-chef ne bouge pas, le front garde une rangée nue au-dessus
  des yeux) et les BRAS DÉTACHÉS DU BUSTE (un trait à −30 quand manche et buste ont le même ton). Interrupteur `AJOUTS.persoSoigne`
  (→ `PERSO_SOIGNE.on`, deux clés de cache `s:` / `s4:`), vu en jeu au cran 3 et basculé en direct. `verify-perso-simple` 15/15.
- **LES VÊTEMENTS DE GARFIELD AU TRAIT SIMPLE** (le « pas fait » du §12 de `docs/PROJETS.md` : leur drapé à quatre tons jurait) : au trait
  simple, `flatRamp` (garderobeArt.js) ramène lumière et éclat à la base, creux et ombre à la base −30 ; plis d'un trait, or, blanc et
  doublures intacts, la couronne aussi. Interrupteur `AJOUTS.wardrobeFlat` (→ `PERSO_SOIGNE.plat`, clé de cache `persoSimpleKey`).
- **LA BUÉE** (`buee.js`) : sous 7 °C (pleine à −1), chacun souffle un nuage blanc toutes les ~3,4 s (2,2 en marche), chacun à sa phase ;
  de face il part de côté et monte (posé sur le vêtement, il se lisait comme une tache — vu en jeu), de dos il sort de derrière la tête,
  de profil devant la bouche ; au PIXEL D'ÉCRAN ENTIER (des demi-pixels d'art à 1,5 px d'écran étaient flous). Jamais dans la passe des
  ombres du soleil (`reflecting`). Température lue à 1 Hz par l'horloge du HUD. Interrupteur `AJOUTS.breath`. `verify-buee` 22/22.
- **LA ROSÉE DU MATIN** (`rosee.js`, dessinée par `neige.js`) : après une nuit claire, voile argenté sur toute l'herbe (plus franc sur
  les brins hauts), gouttes au soleil, séchée d'abord au soleil puis à l'ombre (vers 9 h – 10 h 30) ; les MARCHEURS DE LA NEIGE y posent
  leurs pas (`surfacePrints` : sans neige, une rosée OU UNE GELÉE prend le pas) — le chemin reparaît en vert franc. La carte des pas
  s'efface quand le sol n'a plus rien à marquer. Interrupteur `AJOUTS.dew` (la couche ne se bâtit pas pour elle, éteinte). Vu en jeu
  sur la ferme à 6 h 45 et 7 h 45 (premier jet invisible : seuls 8 % des brins voilés) ; la ville seulement au banc. `verify-rosee` 18/18.
- **LES PARAPLUIES** (`parapluie.js`) : sous la pluie (`PL.groundRain`), chacun ouvre le sien à SON seuil (0,10 à 0,42 ; un joueur dès
  0,12 ; un habitant sur cinq n'en a pas), dans SA couleur (huit), de SA main — un hachage de l'identifiant, rien ne circule. Dôme de
  30 pixels fins en demi-ellipse à quatre fuseaux (le premier, aux flancs droits, était une boîte), bord UN PIXEL AU-DESSUS de la tête
  (posé dessus, il se lisait comme un chapeau de paille) ; de face, le manche à côté du visage jusqu'à la main ; de profil, seulement
  entre le dôme et les cheveux (descendu à l'épaule, il traversait la tête) ; de dos, le dôme seul. Le NOM monte de 5 px quand il est
  ouvert (il le cachait). Au pixel d'écran entier. Interrupteur `AJOUTS.umbrella`. Vu en jeu (face, profil en marche) et sur les
  boulistes du club : Mireille en violet, Fernand en noir — et SANS parapluie pendant une POSE (accroupi pour pointer, son dôme flottait
  six pixels au-dessus de lui). `verify-parapluie` 20/20.
- **LE REFLET DANS LES FLAQUES** (`reflet.js`) : en ville, au-dessus d'une flaque de `pluie.js` (`puddleAt`, le masque au pixel d'art),
  la « figure » du personnage (la case en cours de la feuille fine, son parapluie posé à la même place qu'à l'écran) retournée autour
  des pieds, × 0,66 + un bleu de ciel sombre, opacité 0,74 qui baisse de 70 % en s'éloignant des pieds, ondulant d'un pixel fin sous la
  pluie. Posé AVANT le personnage (ce qui est au sud le recouvre). Le parapluie et le reflet partagent UN prédicat (`plainStand`,
  « debout ou en marche, le corps libre ») et une décision (`umNow`). Feuilles fines seulement. Interrupteur `AJOUTS.puddleRefl`. Vu
  en jeu sur la grande flaque de la place, à 17 h et au crépuscule (premier réglage 0,62 / 0,58 : perdu dans l'eau sombre de l'orage).
  ⚠️ Pour avoir des flaques au harnais : commander l'orage, ATTENDRE sa montée (une à deux minutes RÉELLES), puis avancer l'heure — l'heure
  avancée avant la montée n'accumule rien. `verify-reflet` 12/12.

## 2026-11-22 (fin) — LES SERVICES, LOT 2 : DES CADEAUX, DES TRACES DANS LE MONDE, DES MOTS COURTS

Guillaume : « sois inventif, pas de missions trop bavardes, simples à comprendre, belles ; des récompenses, des cadeaux (pas de l'or
seulement, mais un peu quand même) ». Les six dialogues ramenés à une ou deux phrases ; chaque mission donne une DÉCORATION du catalogue
(`gift`, dans le sac de qui rend compte, à poser à la main) et un peu d'or (50 à 80) ; trois missions neuves au geste unique, `visit` —
des lieux marqués d'un cercle de craie au sol, un geste chacun, une trace qui reste (`marks`) :
- **Mireille — les lampions** : à partir de 18 h, trois lampions de papier à allumer entre les bancs du boulodrome ; leur lumière passe par
  la liste `lights` de la ville (le voile de nuit ne l'éteint pas) ; une fois le service rendu, ils s'allument CHAQUE soir. Pivoine.
- **Fernand — les jalons** : trois piquets rayés rouge et blanc dans le pré (lus dans la carte de cette ferme : trois cases d'herbe libres,
  quatre pas entre chaque) ; ils restent. Fontaine de cristal.
- **Toinou — la bouteille à la mer** : elle flotte contre la berge de la rivière (avec son rond d'eau) ; dedans, un mot de Josette.
  Marguerites. Lot 1 : tulipes, roue solaire, gnome.
Vu en jeu : les lampions (premier jet trop petit, perdu entre les guirlandes : 9 × 11 sur un mât de 24), les jalons, la bouteille, un
cadeau reçu (sac, chat, caisse). `verify-services` 32/32. **Pas fait** : ce qui revient chaque soir ; le carnet des contacts.

## 2026-11-22 (suite) — LES SERVICES, LOT 1 : TROIS MISSIONS DE QUARTIER, FAÇON GTA SANS VIOLENCE

Guillaume : « inspire-toi des missions mineures dans des jeux GTA (sans violence) : aider untel, apporter quelque chose à quelqu'un pour
obtenir un contact ». Conception et décisions : `docs/PROJETS.md` §15. Moteur PUR `services.js` (table, `offerOf`, `stepOf`, `awaits`,
`objective`, `resolve` — patron `quete.js`), dialogue `ServicePanel.js` (composant de module), état PARTAGÉ `shared.services` (sauvegarde
JSON, instantané d'arrivée, `p.state` — aucune migration), une requête `service` par geste, l'hôte arbitre.
- **Le fil** : Mireille (COURSIER : deux affiches, la place ET la gare de la ferme — elles restent au mur une semaine) → Fernand (TROUVER :
  la borne de 1987 au bord de la rivière, douze coups de pelle, deux fois plus vite à deux ; elle reste dégagée) → Toinou (LIVRER : deux
  poissons, les plus communs du sac d'abord, un chacun si besoin). Paie 90 / 150 / 180 or ; chaque fin « vous présente » au suivant.
- **Ce qui se voit** : une enveloppe au-dessus du donneur (cachet rouge : une demande ; doré : il attend qu'on revienne) ; « E : parler
  à … » (il passe avant le défi ; « Plutôt une partie ? » dans le dialogue) ; un bandeau d'objectif en haut au centre ; les gestes au chat.
- **Trois défauts trouvés en jeu, corrigés** : ⚠️ la requête portait `id` — ÉCRASÉ PAR L'EXPÉDITEUR (§4) : renommé `sid` ; la borne choisie
  sous un buisson (elle doit avoir trois cases de large et deux de profond sans objet) ; dessinée haute et arrondie, elle faisait pierre
  tombale (redessinée en bloc trapu, la croix de visée dessus). ⚠️ Et chez l'hôte, le sac du client EST celui du fermier : compter les
  poissons APRÈS l'envoi les comptait déjà donnés.
- **Vu en jeu** : le fil entier en solo (affiches, borne, poissons, remerciements, 500 → 680 or) ; à deux, l'hôte accepte, l'invitée voit
  le bandeau et colle l'affiche de la gare, les deux voient 1/2. ⚠️ Au harnais à deux, ce que l'hôte déclenche AVANT le premier pas de
  l'invitée ne lui parvient pas (`netHasAudience` : l'hôte ne la voit pas encore) — c'est aussi ce qu'était la « météo perdue » du matin.
- **Pas fait** (lot 2, `PROJETS` §15) : les demandes qui reviennent, le coin de Toinou (aucun effet promis à l'écran), d'autres donneurs,
  le carnet des contacts, le lieu suivant sur la carte ouverte. Interrupteur `AJOUTS.services` (local : il cache la lettre, l'invite,
  le bandeau). `verify-services` 23/23.

## 2026-11-22 — LA BRUME DU MATIN ; ON SE REGARDE

Guillaume : « je veux être bluffé par la beauté. Mais tu peux aussi ajouter des améliorations sociales. »
- **LA BRUME DU MATIN** (`brume.js`, ferme seulement) : un matin sur cinq à trois selon la saison (l'automne 60 %, l'été 22 %), sans
  vent, après une aube claire, ni pluie ni neige : une nappe tramée (Bayer 4 × 4, quatre niveaux, CALÉE AU MONDE) d'un bruit lent qui
  rampe de 1 px/s, que le terrain décale (l'eau +0,25, ses abords, les prés 0, les chemins −0,15) ; posée après le sol, avant tout ce
  qui se dresse ; pleine jusqu'à une demi-heure après le lever (jamais avant 7 h), dissoute en 1 h 45. Cuite sur un canevas un peu plus
  grand que la vue, 4 fois par seconde au plus (1,5 à 2,5 ms). Deux premiers jets ratés en jeu : le terrain en MOITIÉ du mélange
  délavait la rivière d'un aplat ; une bande de transition étroite saturait la nappe. Interrupteur `AJOUTS.mist` ; forçage au harnais
  `__arcardiMistSet(k)`. Vu en jeu (rivière, prés, trois stades de dissolution). **Pas fait** : la ville (ses terrasses en relief
  demandent une nappe posée case par case). `verify-brume` 15/15.
- **ON SE REGARDE** (`regards.js`) : un registre où chaque personnage dessiné se déclare ; la direction DESSINÉE seule (ni la position,
  ni celle du jeu, ni le réseau) se tourne : deux arrêtés côte à côte se font face (2,4 cases, après 1,1 s d'arrêt), on regarde qui
  vient d'écrire au chat (5 cases, 4,5 s), un habitant suit des yeux le joueur qui passe, deux habitants se font face. Jamais pour qui
  bouge, travaille, est assis, monté ou en pose ; et UN GESTE N'EST JAMAIS CONTREDIT (qui se tourne exprès à l'arrêt garde sa direction
  jusqu'à son prochain pas). Remplacée au début de `drawCharacter` : corps, ombre, reflet, parapluie et buée suivent. Interrupteur
  `AJOUTS.regards`. Vu en jeu à deux (`audit-duo` : face à face, puis l'hôte se tourne vers l'invitée qui écrit au chat). ⚠️ Au harnais,
  une position posée par `__hook(307)` ne part pas sur le réseau : un vrai pas (`__key`) la publie. **Pas vu en jeu** : les habitants
  qui lèvent les yeux (au banc). `verify-regards` 18/18.
- **UN PARAPLUIE POUR DEUX** (`UM.duoUmbrella`, parapluie.js) : deux JOUEURS côte à côte sous la pluie (|dx| ≤ 1,15 case, |dy| ≤ 0,5)
  s'abritent sous un seul dôme large (`W_DUO`, 23 px d'art), tenu au milieu par le premier identifiant ; l'autre ferme le sien (son
  nom monte quand même). Même règle sur chaque écran, rien ne circule ; séparés seulement au-delà de 1,5 case (l'écart oscille en
  marchant). Le registre des regards dit qui est à côté (il tourne aussi quand seul `AJOUTS.umbrella` est allumé) ; le reflet dans
  les flaques prend le grand dôme. Vu en jeu à deux, sur les deux écrans. `verify-parapluie` 26/26.
  ⚠️ **Vu au passage, pas corrigé (hors de ces ajouts)** : au harnais à deux, une météo commandée par l'HÔTE ~10 s après l'arrivée
  de l'invitée ne lui est pas parvenue (`forcedWeather` resté nul chez elle) ; commandée ensuite par l'INVITÉE, elle est arrivée chez
  les deux. À vérifier à deux pour de vrai (`docs/A-JUGER.md`).
Bancs : `verify-nuages` 27/27 (neuf, falsifié deux fois ; il tient aussi les calques mouillés), `verify-skatepark` 20/20 (4 contrôles neufs, falsifié), `render-skatepark`
23/23, `verify-monture` 50/50, `verify-quete` 977/977, `verify-maison` 225/225, `verify-vallee` 375/375, `verify-densite`, `verify-docs` ; `next build` compilé, les
pages de test 404 en production (vérifié). **Supabase : rien.**

## 2026-11-12 (fin) — L'OMBRE DU SAUT RÉTRÉCIT, LE NOM SUIT LE PATINEUR

Verdict du 2026-10-23 (« le corps monte, l'ombre reste au sol mais ne rétrécit pas » → « elle rétrécit avec la hauteur : c'est ce qui donne
la hauteur du saut au premier coup d'œil »). Vu en jeu d'abord (zoom 3, midi, planche au repos puis à 120, 260 et 400 ms du saut) :
l'ellipse de contact (`drawCharacter`) pâlissait de 80 % et ne perdait que deux pixels de large, par crans — la tache gardait sa largeur
et s'effaçait. Désormais sa largeur suit la hauteur sans cran (la moitié au sommet, 14 px de saut ; 6 → 3 px à pied, 9 → 5 en monture),
sa profondeur aussi (−40 %), et elle ne pâlit que de 35 % au plus. **Trouvé en passant** : le NOM restait au sol pendant le saut du
patineur — au sommet, la tête passait à travers ; il suit maintenant `skAir` pour tous (il le faisait déjà pour les riders). L'ombre du
soleil n'a pas changé (le corps levé y jette déjà son ombre plus loin). **Vu en jeu** : avant / après sur la même planche (le
rétrécissement se lit au sommet), le rider du park en l'air sans erreur. **Pas vu** : l'ombre d'un rider sur les pavés (illisible à la
capture, avant comme après), la nuit, à deux. Aucun banc ne regarde ce dessin.

## 2026-11-12 (suite) — LE CHANTIER FAIT SORTIR LES PATINEURS

Verdict du 2026-10-23 (« au vrai chantier, personne n'est évacué de la glace » → « les patineurs sortent quand la barrière arrive »).
Au chantier, toute la place devient pleine (`townSeasonWorld`) ; qui s'y trouve n'est plus « debout », et la règle d'évasion de
`townStepOk` le laissait aller partout — au travers de la bande et de la barrière — sans que rien ne le fasse sortir. Désormais
`chantierEvacAim` (dans la boucle, à côté de `townStepOk`) le ramène au bord EN MARCHANT (une paire de touches simulée, comme « la reine
mène » : le pas ordinaire, patin compris, fait le reste ; jamais un téléport), par les seules portes : le trajet `CH.EVAC_ROUTE`
(chantier.js), DÉRIVÉ de la bande et de la barrière — le portillon est de la bande, le couloir au ras de la barrière, la porte est du
chantier, l'allée pavée. Un toast une fois ; une touche reprend la main. **Trouvé en jeu** : les cases de la bande (les coins arrondis de
la glace) se lisaient au point près AVANT la place close — un patineur pris dans un coin restait « debout » et butait au bord du coin ;
au chantier, `blockedTown` les ferme comme le reste. Et le couloir à mi-chemin (60,6) faisait passer la moitié du corps sous la planche,
peinte devant lui : il passe au ras de la barrière (60,8). `verify-chantier` 28/28 (§6, cinq contrôles neufs : le premier point sur la
glace, aucune jambe dans la planche, la première jambe sur la glace depuis 755 départs, la barrière passée par la seule porte de l'est,
l'arrivée sur l'allée — faussé, il échoue), `verify-collision`, `verify-vallee` 375/375, `verify-pluie` 34/34. **Vu en jeu** (Chrome sans
tête, chantier lancé par `__chantier`) : depuis le coin nord-ouest et depuis le sud de la glace, sorti en ~5 s jusqu'à l'allée (62,6 ; 93,5),
le corps entier visible dans le couloir. **Pas vu** : un joueur pris dans les couloirs nord, ouest ou sud de la place (il prend le trajet
au couloir de l'est, en coupant la bande — rare : ces couloirs font une case), à deux, sans patins.

## 2026-11-12 — LA PATINOIRE : LES PATINS SE RAPPORTENT, LE MATÉRIEL TRIPLÉ, LE MEILLEUR RÉSIDENT BATTABLE

Trois verdicts du 2026-10-23 (passe de clôture), précisés le 2026-11-12 par quatre réponses. **La fin de location** : avant, à la fin des
quinze minutes, les patins disparaissaient et l'on tombait sur la glace (blessure). Désormais louer pose `inv.skatesOut` : la paire est à soi
jusqu'à ce qu'on la RENDE (`E.resolveReturnSkates`, E au comptoir de n'importe quel chalet, ou le bouton « Rendre les patins » du panneau,
aussi avant l'heure). Le temps fini, on patine toujours ; une alerte ROUGE en haut au centre (`.ferme-due-alert`) dit « veuillez rapporter
les patins au chalet » avec le décompte ; l'invite du comptoir devient « E : rendre les patins ». `SKATES_GRACE_MS` (1 min) après la fin,
l'hôte prélève la pénalité — le prix payé, encore (`skatesPaid`), jamais au-delà de la caisse — une fois (`E.resolveSkatesLate`, son
battement d'une seconde, `hostSkatesTick`) et compte un retard du jour de Paris ; rendue ensuite, la paire pose l'interdiction de relouer
(`SKATES_BAN_MS` : 1, 3 puis 5 min). Pénalisé, on n'est plus tenu d'aller au comptoir : hors de la glace, le client demande seul le retour
(`auto`) — ce qui empêche de garder la paire hors de la ville ou d'une session à l'autre. Hors de l'hiver, ni pénalité ni alerte : la paire
se rend seule une fois hors de la glace (le lundi du printemps, la patinoire tient jusqu'au chantier de 14 h). Les autres voient la paire
pas encore rendue (`rs.skatesOut`, le même prédicat `E.skatesActive`). Un sac d'avant (sans `skatesOut`) finit sa location seul, comme avant.
**Le matériel** : 180 / 360 / 495 or au lieu de 60 / 120 / 165. **La course** : le meilleur résident à 8,0 de croisière (26,6 s en moyenne
sur 160 courses, 26,25 s au banc, contre 24,55 à 0,2 % de la ligne idéale). Aucune migration (tout vit dans le JSON du sac).
Bancs : `verify-vallee` 375/375 (14 contrôles neufs : retour, pénalité, récidive, lendemain, caisse vide, hors de l'hiver, sac ancien),
`verify-patin` 82/82, `verify-course` 30/30, `verify-duo` 23/23, `verify-surfaceuse` 60/60, `verify-strings`. **Vu en jeu** (Chrome sans tête,
harnais) : la location à 180, l'alerte et son décompte, le retour dans la minute sans rien payer, le retard pénalisé (180 or) puis rendu seul
hors de la glace et l'interdiction d'une minute affichée au comptoir, la glisse en retard sur la glace sans chute, la paire gardée sur la glace
après la pénalité, le printemps qui la rend sans pénalité ; à deux : l'invitée reçoit `skatesOut`. **Pas vu** : la pose de l'hôte en retard
sur l'écran de l'invitée (la capture du harnais à deux s'est figée), la récidive à 3 et 5 min en jeu (au banc seulement), l'iPad.

## 2026-11-01 (suite) — LES BOULES : LE LÂCHER SE LIT SUR LA PISTE (LA JAUGE SUR LA TÊTE N'EXISTE PLUS)

Son premier essai : « le système de trajectoire est cool, comme au billard, mais on comprend pas quand lancer, il faudrait un timing
parfait ». Joué au harnais : la jauge était dessinée… SOUS son nom (« la tête − 24 px », cote d'avant le trait simple, dont la tête est plus
haute) — seule la pointe de l'aiguille dépassait. Refait plutôt que remonté : pendant le lâcher, `BJ.guide(…, err)` rend le VRAI point de
chute de l'instant (le calcul de `petanque.preparer`) et sa course (`course`, de −1000 à +1000 ‰) ; `dessinerGuide` trace ce RAIL (pointillé
pâle, un cran à chaque bout), le point de chute (l'ombre de la boule cerclée de craie) qui y va et vient, l'arc et la boule fantôme qui le
suivent ; l'anneau doré, au milieu du rail, ne bouge pas. Au lâcher, un mot au-dessus de l'anneau (`BJ.verdictLacher` : « Pile ! » ≤ 50 ‰,
« Bien » ≤ 180, « Court »/« Long », « Trop… » au-delà de 550), 1,4 s. `dessinerJauge` supprimée. Difficulté inchangée (mêmes périodes, même
table, `bouloBot.errDe` intact). `verify-boulo-jeu` 34/34 (+2 : le guide du lâcher tombe à 0,0 mm de la simulation, l'anneau au milieu du
rail ; les six mots), `verify-petanque` 83/83, `verify-boulo-bot` 49/49, `verify-strings` ; vu en jeu : cochonnet lâché « Pile ! »,
roulette « Pile ! » finie à 20 cm, plombée lâchée en retard « Long ».

## 2026-11-01 — LE BOULODROME, LOT 4 : LE CLUB DES BOULISTES (FERNAND, MIREILLE, TOINOU)

Ses 19 verdicts du matin (`docs/PROJETS.md` §11 ; un écart : TROIS PERSONNAGES NEUFS plutôt que des habitants du roster) ; le casting est
le mien (« surprends-moi ») : Fernand, ancien géomètre (le fort), Mireille, institutrice (la moyenne, qui compte les points), Toinou,
ancien pêcheur (le débutant, qui applaudit). De sortie de 14 h à 22 h de jeu, ils arrivent à pied du jardin de la mairie (en fondu, en file),
s'assoient sur les bancs, et deux jouent une vraie partie en 7 pendant que le troisième attend ; E près d'un bouliste libre : tête-à-tête ou
doublette (le club « finit la mène et arrive » s'il le faut ; un ami prend la place du partenaire par E au bord) ; prime 100 / 200 / 400 or,
la première victoire du jour contre chacun (heure de Paris), le bilan retenu et dit au défi ; assis sur un banc du boulodrome, on regarde la
partie à ×3 avec son ardoise ; des répliques rares, FR et EN, avec les mots du Sud. Fichiers : `bouloBot.js` (la tête, pure),
`boulistes.js` (le club, pur), le bloc « LE BOULODROME, LOT 4 » de FermeGame.js, la doublette dans `bouloJeu.js`, `BouloHud.js` (le panneau
du défi, le spectateur, « Valider »). **Supabase : rien** (`bouloBilan` est un champ de plus dans le JSON de la ferme). **Réseau** : un
`apply` par boule d'habitant (comme une boule de joueur), un par partie du club qui s'ouvre ou se range — leurs places, postures et
répliques se déduisent. Bancs : `verify-boulo-bot` 49/49 (≈ 10 s, la mesure comprise). Vu en jeu, seul puis à deux (`app/audit-duo`) : mêmes places, même
décision au même lancer chez l'hôte et l'invité ; défi, doublette cédée puis rejointe, fin, primes, pause, départ de 22 h. Ce qui a appris :
- **Une décision qui se calcule partout n'a pas besoin de voyager** : la posture de l'habitant qui réfléchit (accroupi, debout) se lit dans
  `BB.decider`, pure, sur la partie que chacun a adoptée — tenue à la règle n°2 de `petanque.js` pour que Safari et Chrome décident pareil.
- **Une annonce qui arrive avec le dernier lancer arrive AVANT que l'écran le montre** : le toast de la prime donnait le vainqueur pendant
  que la boule roulait. Elle attend l'adoption de la fin (`primeWait`).
- **La garde « pas de piste, pas de demande » coupait aussi les demandes qui n'en nomment pas** (le défi) : à l'hôte, une demande se lit
  par son type AVANT les gardes des autres types.
- **Le premier de la liste n'est pas le plus proche** : E visait Mireille en pleine partie, Toinou libre à côté.
- **La dette iPad du lot 3** : un toucher arrive comme un clic, il visait ET validait d'un coup. Au doigt, le premier toucher pose la donnée,
  le second au même endroit (ou « Valider ») lance.
- **Et la part SONORE du lot 5** (`sonBoules.js`, synthétisée, le modèle de `sonPark.js`) : la chute dans le gravier (plus lourde pour une
  plombée), le « clac » de l'acier au fer et entre deux boules (trois partiels inharmoniques, pas un « ding »), le « toc » du cochonnet en
  buis, le tintement du carreau, le gravier qui crisse sous une roulette. Ce sont les événements que la simulation date déjà (`sim.ev`),
  joués quand l'animation les atteint (à une image près, mesuré) : chacun les entend sur SA boule, sans message ; le volume décroît avec
  la distance au terrain (muet à 16 cases). Pas encore entendus : le harnais coupe le son.
- **Et LA MESURE (lot 5)** : quand le point se joue à moins de 3 cm (ou à égalité), on sort le mètre — le boîtier rouge posé près du
  cochonnet, le ruban jaune gradué qui se déroule jusqu'au bord de chaque boule, les cotes sur une petite ardoise au-dessus (une ligne par
  camp, au millimètre quand elles tiennent dans le même centimètre) ; Mireille, si elle joue, sort son mètre en le disant. `BJ.aMesurer`,
  pure, sur la partie affichée : chacun la sort au même lancer, sans message ; le tour suivant (joueur ou habitant) attend le mètre, et
  le « +n » d'une fin de mène aussi. À 5 cm (premier jet), il sortait après 13 % des boules ; à 3 cm, 7 % (`verify-boulo-bot` §11).
  ⚠️ Premier dessin : les cotes au-dessus de chaque boule se chevauchaient (les boules mesurées sont collées au cochonnet) → l'ardoise.
- **Un arrêt « 🎯 le boulodrome » au menu dev** (Se téléporter, groupe Valley Town à déplier) : sur l'herbe devant le banc du milieu.
- **La neige ferme le boulodrome, le club aussi** : vu en jeu, Fernand et Mireille jouaient sous la tempête sur un terrain que l'invite
  dit fermé. Le club range ses boules à la fin de la mène en cours et rentre (les parties des joueurs continuent : à eux de voir) ; celui
  qui attendait sur le banc rentre aussitôt. La fermeture elle-même (l'invite, E qui n'ouvre rien) vue en jeu — une dette du lot 3.
- **La succession d'hôte figeait la ferme** (trouvé en cherchant qui relance les boulistes quand l'hôte s'en va) : la boucle de rendu
  gardait l'`isHost` de son montage, un invité promu ne simulait rien de ce qui y vit (résidents, visiteurs, loups, Greg, ateliers,
  montgolfière, patinoire, boulodrome). Elle se remonte désormais quand `isHost` change (et réarme le réveil d'un dormeur) ; le minuteur du guide de la quête (qui force le
  monde maléfique) aussi — un balayage des effets qui lisent `isHost` sans en dépendre n'en a pas trouvé d'autre. Vu au
  harnais (`audit-duo`, l'hôte retiré, `__promote()` chez l'invité) : le club reprend ses lancers, six résidents bougent.
- **En passant, une dette hors du boulodrome** : `orchardRefusal` comparait le sol à `C.G_SOIL`, qui n'a jamais existé (le serveur le
  signalait à chaque compilation) — une case labourée ARROSÉE refusait un plant d'arbre. Le sol d'un moulin, comme l'en-tête le dit.
⚠️ Pas vu : l'iPad réel ; une partie entière jouée à la main contre Fernand (les miennes ont été
  automatiques, la fin forcée à 6-6) ; le jugement de Guillaume sur les répliques et le casting.

## 2026-10-31 (suite) — LE BOULODROME, LOT 3 : ON JOUE AUX BOULES

Sa page des 15 décisions de forme n'a reçu aucun verdict : les recommandations font foi (`docs/PROJETS.md` §11). E au cercle de craie d'une
piste libre ouvre une partie (tête-à-tête, à trois, ou un entraînement seul), les autres la rejoignent par E au bord ; une pièce désigne qui
commence ; fondu enchaîné vers ×3 ; le jeu place les joueurs en marchant ; gestes 1 à 4, visée à la souris ou aux flèches, jauge au-dessus du
joueur ; ardoise, anneau du point, « +n », revanche, pause si quelqu'un quitte la ville. Fichiers : `bouloJeu.js` (pur), `bouloJeuArt.js`,
`BouloHud.js`, `A.drawBouloPose`, le mode `solo` de `petanque.js`, le bloc « LE BOULODROME, LOT 3 : JOUER » de FermeGame.js.
**Supabase : rien** (`boulo` voyage dans l'instantané ; une sauvegarde rechargée l'oublie). **Réseau** : une requête par geste, un `apply`
qui porte la session, l'entrée du lancer et l'empreinte de l'état d'après ; la posture dans le paquet de position (`bp`). Ce qui a appris :
- **Une vue « en retard » doit être une COPIE.** Chez l'hôte, la session reçue est l'objet de `sharedRef`, que le lancer suivant modifie sur
  place : adoptée telle quelle, la vue avançait avec elle, et l'hôte marchait vers le cercle suivant pendant que la boule roulait (vu en jeu).
- **`PT` est le patin dans FermeGame** : la pétanque y est `PQ`. Un alias pris ailleurs (fermeArt, les bancs) ne vaut pas pour ce fichier ;
  l'erreur ne se voit qu'à l'exécution (« Cannot read PX_M »), et seulement là où le code passe.
- **Une visée proposée doit être une visée acceptée** : la donnée par défaut (`donneeDefaut`) tombait parfois à moins de 50 cm du cercle ou
  hors des bornes du but — l'arbitre la refusait. Elle vise maintenant toujours ce que `verifier` accepte.
⚠️ Pas vu : l'iPad (un toucher pose et valide la visée d'un coup), la nuit, la pluie, la neige, une partie entière jouée à la main.

## 2026-10-31 — LES PERSONNAGES AU TRAIT SIMPLE : L'ANCIEN DESSIN, AFFINÉ, POUR TOUT LE MONDE (MENU DEV, PARTAGÉ)

Ses verdicts sur la page des planches (`docs/PROJETS.md` §12) : la colonne Habit — « on détaille au mieux pour que les habits soient beaux » —,
la marche à huit images, tout le monde, et l'interrupteur au menu dev, « pour tout le monde sur toute la session ». Le jeu part maintenant du
TRAIT SIMPLE ; le détaillé du 2026-10-23 et l'ancien 16 × 24 restent à un clic (menu dev → « Personnages (pour tous les joueurs) »).
**Supabase : rien** (un champ `persoStyle` de plus dans le JSON de la sauvegarde, comme la météo forcée). **Réseau : aucun message neuf** (une
requête `devPersoStyle` au clic, le style voyage dans `p.state` et l'instantané). Ce qui a appris :
- **On ne redessine pas : on peint l'ancien à ×2.** `drawCharFrame` reçoit `fine` et un `P` qui double ses rectangles ; un demi tombe sur
  un pixel fin. D'où le demi-pas (la marche à huit images) et des signes de vêtement posés DANS le dessin, après le vêtement qu'ils
  détaillent : ils suivent le pas, chaque pose et chaque costume sans rien détecter. `verify-perso-simple` tient la promesse inverse :
  aux pas entiers et sans les signes, l'image fine est l'ancienne ×2 au pixel près, pour 88 tenues (les `step > 0 ? 1 : 0` des pieds de la
  robe sont devenus `Math.max(0, step)`, identiques aux pas entiers).
- **Une ligne à travers le buste ne passe qu'entre les bras.** Le buste x 4-11 est recouvert aux colonnes 4 et 11 par les bras et les mains :
  tracée de bord à bord, la ceinture barrait les mains. Et l'épaule claire repeinte en liseré passait sur les cheveux longs, qui tombent
  devant : c'est la retouche, qui lit les pixels, qui l'affine — le col en V y gagne ses deux pointes toutes seules.
- **Une poche plaquée de 3 × 2 d'un ton sombre sur une jambe déjà dans l'ombre fait un trou noir** : de dos, une fente d'un pixel.
- **Un dessin en grille de lettres ne sait pas le demi-pas** (le balancement d'une jupe, d'une écharpe, d'une mèche) : il prend le pas entier
  `stepI`, qui bascule sur la demi-image qui suit le pas plein — chaque côté dure deux images sur huit, comme une sur quatre avant.
- **Le style choisit sa fabrique, pas ses appelants** : `S.persoStyle` et un cache par style dans `getCharHD` ; les poses, les portraits,
  la cabine d'essayage, les ouvriers suivent sans changer. `drawPoseHD` ne pose pas de contour sur une feuille `__simple`.
⚠️ Pas vu : sous la pluie, l'iPad ; les expressions de profil, les mains jointes au repos et le bras des riders n'existent pas au trait simple.

## 2026-10-29 — LE BOULODROME, LOT 2 : LE TERRAIN DANS LA VILLE (ON NE JOUE PAS ENCORE)

Ses 17 verdicts de la page du terrain (`docs/PROJETS.md` §11), et : « je veux une qualité graphique bluffante ». Derrière la mairie, deux
pistes d'est en ouest (x 101 à 113,7 ; y 39 à 46,6), quatre érables au nord et un au bout est, trois bancs de planches, trois mâts et une
guirlande de guinguette en zigzag ; on y marche, on s'assoit sur les bancs. **Supabase : rien. Réseau : rien** (rien ne bouge qui se diffuse).
Fichiers : `boulodrome.js` (pur : l'emprise, le repère des pistes, ce qu'est chaque pixel), `boulodromeArt.js` (le dessin), une passe finale
de `generateTownWorld` (sans tirage), `paintTownGroundTile`, la guirlande et sa lumière dans `drawTownFrame`, la classe `SAND` de `neige.js` et
`pluie.js`, l'essence et la taille des arbres (`townTreeKind`, `treeSizeRaw`), le plan. Banc : `render-boulodrome` (15/15). Ce qui a appris :
- **Le sable est la physique éclairée** : chaque pixel prend la pente de `petanque.js` (racines, creux, ornière, cailloux), tramé au bruit bleu
  entre deux tons (le grain), et ce qui s'y raconte est posé où le jeu le met : le tassé des deux cercles, les plombées du milieu, le meuble
  contre les madriers, les racines de l'arbre du nord qui soulèvent la bosse, le limon craquelé du creux. Des racines en Bézier se lisaient en
  bâtons posés sur le sable : ce sont des cylindres enterrés par tronçons, sortis de sous le madrier.
- **La pluie remplit les VRAIS creux** (`und` porte le relief local, sans la pente d'ensemble : une piste à 0,8 % se draine) : 45 pixels de
  flaque sur 45 dans le creux du platane aux premières gouttes, l'ornière sous l'orage, aucune sur une bosse. Une flaque de dallage posée sur
  du sable (grise, cerclée de blanc) se lisait comme une plaque d'égout : eau trouble, brune, bord mordu par les gravillons. Le sable sèche
  d'abord sur les bosses (l'ordre de couverture suit le relief) au lieu d'un camouflage de plaques.
- **Sous la neige, la face d'un madrier ne tient rien** : sinon 3 cm effaçaient le cadre des pistes.
- **La guirlande se montre la nuit** : de jour, six fils chargés de globes de 3 px faisaient une tente de perles par-dessus le jeu — fil fin et
  transparent, un globe d'un pixel tous les 11 px, le fil cuit une fois. La nuit, des flaques de lumière LARGES et faibles sous le fil (au sol,
  pas où il se dessine) : étroites, elles faisaient des projecteurs de scène.
- **Sa note « pas systématique », tranchée avec lui** (`petanque.js`, PISTES) : un quart de pente sur la piste du platane, un couloir de
  65 cm entre racines et creux, moitié de pente sur celle de la mairie — une roulette sur deux passe (`verify-petanque` §3, 83/83). Les
  racines se DÉDUISENT de la bosse : posées en coordonnées, elles seraient restées dessinées sur du sable plat après le déplacement.
⚠️ Pas vu : le printemps, l'hiver enneigé en jeu (la neige est jugée au banc), l'iPad, à deux.

## 2026-10-28 — LE BOULODROME, LOT 1 : LA RÈGLE ET LA PHYSIQUE (PUR, RIEN À L'ÉCRAN)

« Poursuivons : t'as carte blanche sur cette passe. » La page des trente décisions du boulodrome n'avait reçu aucun verdict : toutes les
recommandations font foi (`docs/PROJETS.md` §11, avec les cinq écarts et leur raison). Livré : `petanque.js`, pur, et `verify-petanque`
(80/80, falsifié trois fois). **Supabase : rien. Réseau : rien encore** (le format de la `req` et de l'`apply` est écrit, rien ne l'envoie).
**Rien n'importe ce fichier : aucun joueur ne voit de différence.** Ce que les parties simulées ont appris, et que le code garde en commentaire :
- **Le choc au fer se fait entre masses LIBRES.** Une boule frappée « tenue par le sol » devient un mur : le tir parfait revenait de 1,2 m.
- **Le cochonnet ne reçoit au fer que la part horizontale** : sinon une plombée posée dessus le faisait gicler à 8 m/s, et la moitié des mènes
  du tête-à-tête finissaient « but mort ». Il freine six fois plus vite qu'une boule et se pose à 80 cm des côtés, 1,5 m du fond.
- **L'écart en travers vaut presque l'écart en long** : à moitié, les boules pointées s'alignaient sur l'axe du but et le premier tir le chassait.
- **La physique prend le rayon du DESSIN** (22 cm) : la difficulté en dépend, et le §9 du banc la mesure.
- **Une ornière à flancs de 16 % gardait une boule en équilibre impossible** : élargie à 35 cm ; une bosse qui la chevauchait, écartée.


## 2026-10-24 (nuit) — LES REFLETS DES CORPS FINS ET LA LUMIÈRE ; LES NOMS DES MAISONS APRÈS ELLE

Sa question : « les reflets sur les nouveaux corps (surtout les cheveux) évoluent-ils avec l'heure, la luminosité ambiante ? » **Oui, en
teinte et en intensité, jamais en direction.** Le reflet est peint dans la feuille (`J` de la rampe des cheveux, `persoHdArt.js`, la
lumière en haut à gauche), et la feuille ignore l'heure ; c'est la passe de lumière, après les personnages, qui multiplie toute la scène
par le ciel (aube, heure dorée, mauve, lune ; l'assombrissement du temps ; l'éclair) et y ajoute les lampes, murs compris — ferme, ville,
maisons. Le reflet garde donc son rapport à la base, mais reste à gauche quand la lampe est à droite, et ne suit pas le soleil comme les
ombres portées. Sans heure : le tribunal (décision écrite, une vignette fixe) et `drawEvilFrame`.
- **Corrigé en passant** : dans une maison, les NOMS se peignaient AVANT la lumière — la nuit, sans lampe, la pièce les multipliait jusqu'à
  ~0,3. Ils passent après elle, comme dehors (phase 3 du 2026-09-25), et restent avant l'assombrissement des pièces voisines (un cadrage,
  pas une lumière). **Vu en jeu** à 1 h : pièce bleu de lune, « Hote » en blanc pur (640 px à 255,255,255). **Supabase : rien. Réseau : rien.**
- `verify-densite` était rouge : l'exception de lissage de `drawCharHD` citait `frame * 32`, devenu `fHD * 32` avec la marche à huit
  images. Mise à jour : vert.

## 2026-10-24 (soir) — LA MARCHE À HUIT IMAGES

Sur la marche corrigée le matin : « le mouvement de bras doit être plus naturel, l'articulation… pousse au max le réalisme de la
démarche — fluide, fun et réaliste, mais toujours bien stylisé sur les formes ». Cinq maquettes hors jeu, jugées en animation
(https://claude.ai/artifact/L4mrNwQSKMBGVnNyVK9tEA), puis « raccourcir un peu et puis brancher ». **Supabase : rien. Réseau : rien** (la même
horloge de pas, `animT`). Le récit des réglages et de ce que chaque maquette refusée a appris : `persoHdArt.js`, « LA MARCHE À HUIT
IMAGES » ; la règle : DESSIN.md (« entre le figé et le pigeon »).
- **La feuille de marche a 9 images par vue** : 0 DEBOUT (portraits, miroirs, cabine d'essayage lisent l'image 0 et n'ont pas changé),
  1 à 8 la foulée — contact, amorti, passage, poussée, puis l'autre pied ; `drawCharacter` la lit à `1 + ⌊(animT mod 4) × 2⌋`, `drawCharHD`
  reçoit cette image (`fHD`) et son miroir compte les images de la feuille. La feuille des POSES garde ses 4 images. Coût mesuré au
  navigateur : 5 à 9 ms par feuille de marche (une fois par personnage et par expression, puis en cache), 2,5 fois l'ancienne.
- **Les membres** : peints droits puis recopiés os par os (`w2bone`) ; genou par cinématique inverse (le pied d'appui reste au sol quand
  le bassin descend), talon qui attaque et pointe qui pousse ; coude ; le bras du fond se montre de profil. La tête suit le corps et reste
  en bas une image de plus ; le poids passe d'un pied sur l'autre (face, dos), la tête avec le buste. Bras : pendule court, le second à
  70 %, un bras de face ne fait que raccourcir, détendu ; de dos, l'avant-bras qui avance passe derrière la hanche. Léo garde ses bras
  sur ses cartons.
- **Les bras d'un pixel plus courts** (`ARM_LONG` 2 → 1) : mesurés identiques de face et de profil, mais le bout des doigts tombait au-dessus
  du genou ; il arrive à mi-cuisse.
- **La jupe vit** (`w2skirt`) : robe de base, robe et tailleur de la Maison Garfield, habitantes ; les pieds passent dessous. **Le pantalon
  du costume suit les jambes** (sa grille est coupée aux hanches). **Les pieds de face** ne montrent plus leur semelle (elle se lisait à
  l'envers). **Le profil est mince** (`torsoSide`, 11 px au lieu de 13 ; chez elle, la chevelure plaquée sur le dos) — la feuille des poses
  aussi, pour que le buste ne change pas de largeur en s'asseyant.
- **Les MAINS JOINTES** (sa décision : « quand on reste immobile quelques secondes, joueurs et habitants ») : après `CLASP_AFTER_MS` (4 s)
  immobile, les mains libres, une image de passage (avant-bras à mi-course, 140 ms) puis les mains jointes ; au premier pas, la marche
  reprend. Une petite feuille à part (`getCharHD(…, "clasp")`, 2 images par vue). L'arrêt se date sur chaque machine, dans la mémoire du
  visage (`exprMemOf`) — rien ne circule ; marcher, tourner sur place, s'asseoir, monter, glisser, creuser, pêcher, une torche, mon coup
  d'outil, dormir remettent le compte à zéro. De dos, on ne voit que les coudes pliés. Vu en jeu (lui : face, profil, le départ) ; **pas vu**
  chez un habitant (la partie locale n'en a pas) ni chez un joueur distant. **Gardé pour plus tard** : la maquette 2, « une super danse »
  (docs/PROJETS.md §10).
- **Vu** : en jeu aux crans 4 et 3 (droite, gauche en miroir, face, dos, l'arrêt) ; planches `render-perso-hd`, `render-pnj-hd`,
  `render-garderobe-hd`, `render-poses-hd` (les poses inchangées, profil mince compris), `render-skatepark` (23/23). **Pas vu** : elle en
  jeu (seulement les feuilles), les habitants qui marchent en ville, à deux, l'iPad.

## 2026-10-24 (suite) — QUATRE RETOURS EN JEU SUR LES PERSONNAGES FINS : LA MARCHE, LES BRAS DES RIDERS, LE DOS, LA CAPELINE

Ses mots, en jouant : « la marche n'est pas accurate : mouvements de bras pas cohérents avec la marche » ; « le chapeau de paille est
mou » ; « le dos ressemble à une carapace / backpack, mauvaise anatomie » ; « les bras doivent être correctement articulés / orientés sur
le BMX, scooter, etc. ». Avant / après animé, à juger : https://claude.ai/artifact/5UEWzmJDQe7MeUKRtM2UGP. **Supabase : rien. Réseau : rien.**
- **La marche** (⚠️ remplacée le soir même par la marche à huit images, plus haut) : de face et de dos, la main montait du côté du pied levé (tout un côté montait, un pas
  qui boite) → le pas se lit en croix (la main du côté du pied levé descend et rentre, l'autre remonte) ; chez lui, le bras qui descendait
  se DÉCOLLAIT (une rangée vide entre manche et revers à chaque pas) → la manche s'étire jusqu'au revers ; de profil, le bras glissait en
  bloc de 2 px, épaule comprise → il pivote à l'épaule (main à 4 px, une rangée d'avant-bras tombe au bout du geste). La feuille des poses
  garde l'ancienne phase et le bras droit (`ARM_POSE.swing` faux) : ses poses découpent ces images. Règle de dessin : DESSIN.md.
- **Les bras des riders** (`drawRiderBody`, montureArt.js) : en fin, le bras se recopiait par carreaux de 2 × 2 qui ne tournaient pas avec
  l'os (ombres verticales et revers en travers sur un bras tendu) et une bande du bras fin restait collée au buste → `armHD` pose la bande
  du bras pixel fin par pixel fin, sa largeur en travers de l'os, la main gardée 1 : 1 au bout ; le buste vient de la feuille nue SANS BRAS
  (`__bare`, et le gabarit `__armRig` = `persoHdArmRig`). Le 16 × 24 (cran 1) ne change pas. Corollaire du piège « feuille de personnage ».
- **Le dos** : lui, l'empiècement pleine largeur et ses trois plis droits (un rabat et des sangles de sac) → le col, les omoplates, la
  colonne d'un pixel ; le crâne couvert plus bas, un cou de 10 px au lieu d'une bande de peau large comme la tête (`head`, de dos) ; elle,
  la dalle de cheveux de 20 px jusqu'à la taille → une chevelure qui épouse la tête, se resserre à la nuque et tombe plus étroite que le
  dos (épaules et manches ballon à l'air) ; de dos, avant-bras et mains éclairés comme de face (ils étaient gris-brun).
- **La capeline** : agrandie du 16 × 24, un abat-jour aux pointes qui retombent → dessinée en 32 × 48 (`capelineHD`, `WEAR_HD`) :
  calotte droite tressée, flanc droit dans l'ombre, ruban noué, grand bord PLAT vu d'en haut (on voit le bord du fond), avant éclairé et
  épaisseur dessous, rien ne dépasse au-dessus du bord (« . » efface, `paintWear`). Le 16 × 24 ne change pas.
- **Vu** : en jeu au cran 4 (marche de face, de dos, de profil) ; `app/audit-riders?hd=1` (mode neuf, la planche par le chemin du jeu) sur
  BMX, trottinette, skate, rollers ; bancs `render-perso-hd`, `render-pnj-hd`, `render-garderobe-hd`, `render-poses-hd`, `render-skatepark`
  (23/23), `verify-expressions` (31/31), `verify-skatepark` (14/14), `verify-monture` (50/50). **Pas touché** : de profil au repos, le bras
  nu de la fermière se lit comme une fente claire dans la robe (dessin d'origine) ; les coupes longues du salon, de dos, restent agrandies.

## 2026-10-24 — LES ÉPAULES : MOINS HAUTES, MOINS CRISPÉES (VARIANTE C)

Sa demande : « les épaules un peu moins hautes et crispées, une cohérence anatomique plus réaliste » — d'abord en maquettes, sans toucher
au jeu (trois variantes : léger, tombantes, tombantes et bras plus longs) ; il a retenu la troisième, « en vérifiant poses, costumes et
vêtements ». **Supabase : rien. Réseau : rien.**
- **Le gabarit** (`persoHdArt.js`, « LES ÉPAULES ») : les bras pendent deux pixels plus bas (`SHOULDER_DROP`), rentrés d'un pixel
  (`SHOULDER_INSET` : ils tombent alors pile sur les colonnes de bras du 16 × 24 ×2), deux pixels plus longs (`ARM_LONG` : la main en haut
  de la cuisse), le haut de la manche arrondi ; l'ENVELOPPE des épaules (`SHOULDER_FRONT`, `SHOULDER_SIDE` : la pente du trapèze de profil)
  taille tout ce qui dépasse — torse, costumes, vêtements agrandis — avant les bras ; les cheveux longs passent ensuite DERRIÈRE (`mk(…).behind()`,
  seules les cases vides), visibles dans le creux de l'épaule.
- **Les poses** : banc neuf `tools/render-poses-hd.mjs` (toutes les poses qui découpent la feuille, jouées comme `drawPoseHD`). Premier
  essai avec le bras long partout : la main tombait dans la tranche des cuisses et suivait les jambes, la manche découpée n'avait plus de
  main. → la feuille des POSES (`pose`, la nue) garde la hauteur et la longueur du gabarit (`ARM_POSE`) et prend la pente et les bras
  rentrés ; la marche, l'arrêt, les miroirs, les portraits ont la variante entière. Piège inscrit (§4, « feuille de personnage »).
- **Costumes et vêtements** : les manches pleines (robe, tailleur, tutu, costumes de PNJ) suivent ; cape et poncho couvrent toujours les
  bras (sous le poncho, la main dépasse désormais) ; Léo, qui porte ses cartons, garde le bras plié du gabarit de face et de profil (le bras
  long sortait une troisième main sous le carton).
- **Vu** : planches (`render-perso-hd`, `render-pnj-hd`, `render-garderobe-hd`, `render-poses-hd`) ; en jeu au cran 4, debout, assis, en
  marche. **Pas vu** : bateau, cheval (hors banc), iPad, à deux.

## 2026-10-23 (nuit, fin) — LES VISAGES S'ANIMENT : EXPRESSIONS AUTOMATIQUES, ET LE PROFIL RÉPARÉ

Ses verdicts sur une page d'arbitrage (24 points, ma recommandation cochée ; https://claude.ai/artifact/YAniCBJccRoGG1vHUX9frU), et une
remarque en cours de route : « de profil les expressions doivent être ajustées ». **Supabase : rien. Réseau : aucun message neuf** (un
champ `joy` dans trois annonces de l'hôte qui partaient déjà).
- **Le profil** (`faceSide`, persoHdArt.js) : l'œil de profil était UN PIXEL EN ARRIÈRE du 16 × 24 agrandi (colonnes 19-20 au lieu de
  20-21), juste sous la mèche — les yeux en arc, fermé, en cœur n'en montraient que la moitié. Tous les traits avancent d'un pixel ; le
  front au-dessus de l'œil est DÉGAGÉ pour toutes les coupes (`FRONT_SIDE` : la mèche du fermier, la queue de cheval, les macarons y
  descendaient), et le visage y est retracé après les cheveux ; les sourcils s'y posent sur la peau (ils tombaient sur la frange, sombre
  sur sombre) ; une bouche ouverte (rire, surprise, colère, joie) ENTAILLE le bord avant au lieu de faire une tache sur la joue.
- **Le clignement** : une expression neuve, « cligne » (la tête de repos, paupières baissées).
- **Le moteur** (`expressions.js`, pur, et `drawCharacter`) : le visage se choisit à chaque image sur ce que le dessin sait déjà — la pose
  (chute au patin et au park, glissade du cratère ; retombée d'une figure), l'assise, la blessure, le look, l'heure — et sur des événements
  DATÉS À LA RÉCEPTION (`exprEvent`) : la course gagnée (`rinkApply`), la figure à deux posée (`duoFrame`), le poisson (l'effet « fish »
  part à tous sans dire qui pêchait : le joueur le plus proche), le cadeau du chat (son toast), troc / marché avec cadeau / cadeau
  d'arrivée (`joy`), l'ami qui arrive (`exprArrivals`). Ordre : sommeil > surprise > gêne > rire > joie > joie d'être assis ensemble (par
  moments, ≈ 9 % du temps) > clignement. Les PNJ : clignement et sommeil seulement. En 16 × 24, rien ne change.
- **La mémoire** : une feuille par expression (`getCharHD(…, expr)`, en cache). La feuille NUE (les poses) se fabrique maintenant À LA
  DEMANDE — avant, chaque personnage qui marchait en fabriquait une ; le clignement ajoute une feuille, et ses feuilles cuites des crans
  impairs. Estimé par calcul (pas mesuré) : par personnage qui marche au cran 3, ~480 Ko avant, ~810 Ko maintenant (feuille 74 Ko,
  feuille cuite 166 Ko par sens) ; vingt-cinq personnages : ~12 → ~20 Mo de canevas.
- **Vu** : planches (`render-perso-hd`, `perso-hd-expressions-profil.png` ; profils de travail ×8, coupes du salon de profil). **En jeu**,
  par les feuilles que le dessin demande (le volet du navigateur était masqué, aucune capture possible) : clignement, l'ami qui arrive
  (joie chez moi) et blessé (gêne chez lui), la joie à la nouvelle tenue, la pose assise et l'assoupi après 22 h ; aucune erreur. Banc neuf
  `verify-expressions` 31/31 ; `verify-portee`, `verify-strings`. **Pas vu** : la chute au patin ou au park, la course, la figure à deux,
  le poisson, les cadeaux, deux joueurs assis côte à côte (le banc les joue, le jeu non) ; iPad ; à deux. **Pas fait** (docs/PROJETS.md §9) :
  roue d'émotes, cœurs, joie des PNJ selon leur caractère, cheveux de profil « en casque » ; les ouvriers du chantier (`CA.drawWorkerAct`)
  et les portraits de l'interface restent sans expression.

## 2026-10-23 (nuit, suite) — LOT B : LES MÈCHES, LES PLIS D'UN PIXEL, ET DES ANGLES

Sa demande : « pose les détails proposés : mèches fines sur les coupes du catalogue, plis d'un pixel sur la robe et la cape » ; en cours de
route : « moins de rondeur systématique, parfois plus d'angles ». **Supabase : rien. Réseau : rien.**
- **Des angles** (`scale2x`, `persoHdArt.js`) : Scale2x classique coupait le coin de TOUT bloc. Il ne le coupe plus que là où le bord est
  vraiment en biais (le voisin en diagonale continue la pente) ; où deux bords droits se rencontrent, l'angle reste droit — frange, bout
  du carré, bords de chapeau, épaules du tailleur. `SOFT` garde l'arrondi aux matières molles : boucles, macarons, boa, fourrure, béret.
- **Les mèches** (`HAIR_DETAIL`, `hairDetail`) : par coupe et par direction, des traits droits ou en biais, des marques, un grain pour le
  rasé, l'ombre de chaque reflet de boucle ; elles ne touchent QUE des cheveux, la silhouette du salon reste la sienne, sauf les pointes
  qu'on entaille (frange en pointes, bas du carré, mulet). Leçon : un trait sombre seul sur un aplat clair se lit comme une FISSURE (la
  queue de cheval de dos faisait une étoile craquelée) — la mèche en relief (« ~ ») pose son creux ET son arête claire côté lumière ; et une
  spirale de cinq pixels se lit comme un chiffre (le chignon de dos : retirée, la torsade d'origine suffit).
- **Les plis d'un pixel** (`foldsHD`) : agrandis, les plis du drapé faisaient deux pixels de creux et deux d'arête — des bandes.
  `wardrobeLayer(…, folds)` RECUEILLE maintenant les plis au lieu de les peindre (l'ancien dessin vérifié identique à l'octet), et le
  32 × 48 les retrace : un pixel de creux, un d'arête, sur le même segment. Tous les plis du drapé : robe, cape, poncho, jupe du tailleur.
- **Vu** : planches (`render-garderobe-hd`) ; en jeu aux crans 2, 3 et 4 (la cape et le carré). Bancs : `verify-portee`, `verify-densite`,
  `verify-maison` 225/225. **Pas vu** : iPad, à deux.

## 2026-10-23 (nuit) — LOT B : LA MAISON GARFIELD ET LE SALON EN 32 × 48

Sa demande : « le lot B (Garfield, coupes, barbes en 32 × 48), puis les expressions automatiques » ; la règle du chantier : strictement
fidèle, les détails neufs proposés sur planche. **Supabase : rien. Réseau : rien.**
- **La méthode** : les vêtements (`garderobeArt.js`) et les coupes (`coiffureArt.js`) sont DÉJÀ des grilles de lettres de ton dessinées à la
  main. On ne les recopie pas : `persoHdArt.js` (« LOT B ») les AGRANDIT par Scale2x — un coin ne s'arrondit que là où deux voisins le disent —
  et lit leurs palettes (`wardrobePal`, sortie de `paintWardrobe` ; `wardrobeLayer`, `hairCutRows`, `beardRows` : exports neufs, l'ancien
  dessin vérifié IDENTIQUE à l'octet). Une seule source : changer une coupe là-bas la change ici.
- **Ce que le 32 × 48 fait lui-même** : le pas au DEMI-pixel (la jupe, la cape, les pans, les franges du poncho glissent d'un pixel fin) ;
  les TRESSES (quatre pixels, un croisement tous les trois, ruban, houppe) ; les manches des tenues qui couvrent le bras (robe, tailleur à
  manchettes blanches, bras nus du tutu) et l'ombre du bras dans la couleur de la tenue ; les collants fins du tutu ; l'ourlet de la robe
  recollé au sol ; la barbe qui ne couvre ni les yeux ni la bouche (ni ses expressions) ; les sourcils peints avant le chapeau.
- **Les pièges** : Scale2x arrondit les coins d'épaule — la chemise y pointait (robe, tailleur, tutu prennent la couleur de la tenue au
  haut ; sous la cape et le poncho, la chemise se voit exprès) ; l'ombre du bras gardait la couleur de la chemise (traits rouges sur le
  tailleur) ; « long » et « court » sont les gabarits d'origine, QUEL QUE SOIT le genre.
- **Branché** : `getCharHD` ne refuse plus rien de ce qu'un joueur porte ; la cabine (miroir, vignettes) et le salon par
  `getCharFitting(…, hd)`, même cache borné. Bancs : `render-garderobe-hd` (neuf), `verify-densite` (le lissage ½ des crans impairs du lot A,
  quatre exceptions NOMMÉES), `verify-maison` 225/225, `verify-patin` 82/82, `verify-skatepark` 14/14, `verify-monture` 50/50, `verify-portee`,
  `verify-strings`. **Vu en jeu** (cran 3) : béret, grosse maille, tailleur, mulet roux et barbe fournie ; la marche de profil (tresses,
  haut-de-forme, soie, robe) ; assis ; la cabine dans ses quatre quarts de tour ; le salon. **Pas vu** : les autres crans, iPad, à deux.
  **Pas fait** : les détails proposés (`docs/A-JUGER.md`), les expressions automatiques.

## 2026-10-23 (fin) — LOT A : TOUS LES PNJ EN 32 × 48, STRICTEMENT FIDÈLES

Ses mots : « strictement fidèles, mais parfois des détails à proposer sur planche » ; puis, en cours de route : « gardons l'élégance sobre
et sévère de certains PNJ, pas rendre tout forcément trop mimi ». **Supabase : rien. Réseau : rien.**
- **Les costumes** (`persoHdArt.js`, « LES COSTUMES DES PNJ ») : chacun est celui de `drawCharFrame`, aux MÊMES repères ×2 et aux MÊMES
  couleurs — casquette (Soan, Harald), salopette (Greg, Harald), tartan (Tristan), apiculteur (René), béret et tablier (Ingrid), Jérôme
  Martial, Carla, Léo et ses cartons, Froufrou, le vandale, les ouvriers (rôle × équipe, la table `WORKER_CREW` LUE, jamais recopiée).
  Les couleurs du corps changent par la palette (`persoHdCostume`), le reste se peint par couches : sur le corps (sous les bras),
  sur la tête et devant le corps (en dernier). Une ouvrière porte le pantalon de l'équipe ; un costume couvrant a un pantalon uni.
- **Les visages** (`faceStyleOf`) : le sourire est aux joueurs ; un habitant a la bouche droite de son 16 × 24 ; Léo l'œil étroit et
  pas de rose ; Carla sa bouche rouge ; ni le vandale (QUETE.md) ni René sous son voile n'ont de visage. Froufrou garde son sourire
  (« exubérant, tendre »).
- **Froufrou, « ses yeux semblent rouges, c'est effrayant »** : au 16 × 24, deux verres magenta posés SUR les yeux. Ici des montures plus
  larges que l'œil et un verre clair autour : on lit des lunettes, et un regard derrière. La lavallière léopard descend sous le menton.
- **Le vandale** : premier jet, un creux de capuche cerné — un écran de télévision. Retour à la capuche unie de l'original.
- **Branché** : `drawCharacter` (tout non-joueur ; `getCharHD(…, npc)`), les ENFANTS (feuille fine à leur échelle), les GESTES des
  ouvriers (`CA.drawWorkerAct` par `drawPoseHD`, qui rend maintenant la valeur de la pose : la main qui porte), les PORTRAITS de
  l'interface (`uiChar` / `uiCharJ` ; `Sprite` découpe une feuille `__hdK` à son échelle).
- **Vu** : `tools/render-pnj-hd.mjs` (`pnj-hd-planche.png` : 17 PNJ, l'ancien ×2 à gauche, le fin à droite) ; en jeu, la ferme à vingt
  résidents (Eduardo sur son cheval blanc), la ville, le chantier (le chef qui montre, l'ouvrière à la raclette). Bancs : `verify-portee`,
  `verify-strings`, `verify-maison` 225/225. **Pas vu** : Carla et Léo en jeu (ils marchaient hors champ ; vus sur planche), les
  portraits des panneaux à l'écran, iPad. **Pas fait** : vêtements Garfield, coupes et barbes du salon (lot B) — un PNJ qui en porte
  garde l'ancien dessin ; les expressions automatiques.

## 2026-10-23 (suite) — LES POSES DES JOUEURS EN 32 × 48, SANS RÉÉCRIRE UNE POSE

Ses décisions pour le chantier « tous les personnages + positions » : les POSES D'ABORD ; « la façon la plus économique d'avoir un vrai
rendu pro, sans casser les déplacements et poses existantes ; très propre, sois ultra exigeant » ; PNJ strictement fidèles (détails
éventuels proposés sur planche) ; expressions AUTOMATIQUES (déduites, aucun message), à enrichir plus tard par les interactions.
**Supabase : rien. Réseau : rien.**
- **La méthode** (`drawPoseHD`, en tête de FermeGame.js) : toutes les poses découpent la feuille avec les repères du gabarit 16 × 24, et
  la feuille fine EST ce gabarit à ×2. La pose s'exécute telle quelle sur une toile ×2, avec la feuille fine NUE (`getCharHD(…, naked)`) ;
  `hdCtxProxy` double les seuls rectangles SOURCE d'une feuille marquée `__hdK` ; le contour se pose sur la pose finie (`outlineHD`) ;
  la toile se pose à l'écran par la règle des crans (`blitHD`). Le code des onze dessinateurs de pose n'a pas changé d'une ligne.
- **Branchées** : bateau, cheval, lancer, halage, fouille, rider du park (skate, BMX, trottinette, rollers), patin (combinaison comprise :
  `suitSheet` compte maintenant ses rangées à l'échelle), glissade / arc-bouté / grimpe du cratère, assis (banc, canapé), le DORMEUR (sa
  tête en fin, les yeux fermés par l'expression « sommeil » après le même délai).
- **Le coût, mesuré** : premier jet 1,4 ms par pose et par image (dix habitants assis en auraient coûté 14) → contour lu en mots de 32 bits
  (0,1 ms) et les poses IMMOBILES cuites une fois par feuille et par clé (`POSE_CACHE` : assis, couché, bateau, cheval) — un joueur couché
  coûte autant qu'un joueur debout.
- **Vu en jeu** (`/audit-duo`, la fiche de l'invitée réglée chez l'hôte, comme le fait le réseau) : les quatorze poses, l'ancien et le fin
  côte à côte, le dormeur chez soi (yeux ouverts puis fermés). Bancs : `verify-portee`, `verify-patin` 82/82, `verify-skatepark` 14/14,
  `verify-monture` 50/50, `verify-maison` 225/225, `verify-strings`.
- **Défauts D'ORIGINE, rendus plus visibles par le contour** (l'ancien dessin les a aussi) : au LANCER et au CYGNE du patin, le bras levé est
  posé un pixel à côté du corps (une pièce détachée). À reprendre dans `drawStarCast` et `drawSkate` — sur son accord.
- **Pas fait** : le reflet du patineur sur la glace garde l'ancien corps (voilé à 12-50 %) ; la jambe du cavalier reste un aplat
  « pantalon » d'avant ; les ouvriers et tous les PNJ (lot suivant). Pas vu : iPad, un vrai cheval (le test forçait la monture d'Eduardo,
  dont l'image ne se charge pas hors de sa scène — l'ancien dessin non plus).

## 2026-10-23 — LES JOUEURS EN 32 × 48, DERRIÈRE UN INTERRUPTEUR

Ses décisions : même taille à l'écran (deux fois plus de pixels, collision et sièges inchangés), pixel art EN CODE, Claude seul, un
interrupteur pour revenir. Trois jets le même jour (le premier, arrondi : « un peu moche » ; il veut l'ANATOMIE CARRÉE et la tête simple) ;
le troisième, retenu : le gabarit de `drawCharFrame` ×2 (`persoHdArt.js`), dix expressions (pas encore branchées), marche face et profil.
**Supabase : rien. Réseau : rien** (le réglage est local, `localStorage` « arcardi.persoHd »).
- **La feuille** : `S.getCharHD(gender, outfit, look)` (fermeArt.js, à côté de `getChar`), 4 × 3 cases de 32 × 48. La tenue se relit par les
  décodeurs de `drawCharFrame` ; un vêtement Garfield, une coupe ou une barbe du salon → `null`, et l'ancien dessin reste.
- **Le dessin** (`drawCharHD`, en tête de FermeGame.js) : JOUEURS seulement, debout et en marche. Crans 2 et 4 et chez soi : tel quel ;
  crans 3 (défaut) et 5 : une feuille cuite à la taille d'écran exacte (×cran au plus proche, puis ½ en moyenne), posée au pixel ENTIER ;
  cran 1 : l'ancien 16 × 24 ; échelle fractionnaire (fondu de zoom, cratère) : la feuille lissée.
- **L'interrupteur** : ⚙️ → « ✨ Personnages fins : oui / non », par appareil, gardé au rechargement.
- **Vu en jeu** : ferme aux crans 1 à 5, marche vers l'ouest (miroir), ville au cran 3, chez soi la nuit, l'interrupteur (et après
  rechargement), un joueur distant à deux clients (`/audit-duo`). **Pas fait** : assis, couché, à cheval, en bateau, skate, patin, figures à
  deux, scènes de l'étoile — ces poses gardent l'ancien dessin (on y change de finesse) ; les résidents et PNJ ; vêtements, coupes et barbes ;
  les expressions en jeu. Pas vu : iPad.

## 2026-10-22 (fin) — LA MÉMOIRE DE POSITION : ON REVIENT OÙ L'ON ÉTAIT

Demande de Guillaume : « pas nécessairement devant la maison ». Ses choix (les recommandés) : la position vit dans la FERME (elle suit le joueur
d'un appareil à l'autre), sans expiration. **Supabase : rien** (`fermier.lastPos = { z, x, y }` dans le JSON de `ferme_saves`) ; **aucun message
de plus** (l'hôte la lit dans les `pos` qu'il reçoit déjà, et range la sienne dans `currentSnapshot`).
- **Où l'on revient** (`savedStartPos`, FermeGame.js) : la ferme et la ville, là où l'on était ; la carte maléfique, devant le passage (c'est
  déjà ce que `pubMe` publie) ; tribunal, mairie, église, sur le parvis (`civicParvisPos`) ; chez soi, dedans (hors de l'escalier) ; chez un ami,
  devant sa porte (`homeDoorTownPos`) — y entrer se demande. « Changer de perso » ne bouge plus personne.
- **La case doit être sûre MAINTENANT** : sinon la plus proche à 12 cases (`nearestStart`), sinon la gare (ville) ou devant la maison (ferme).
  La ville se juge au test pessimiste des résidents (`townCanStand` : l'eau même gelée), plus la patinoire, le skatepark et le cratère chaud.
- ⚠️ **Le `x/y` nu du fermier n'est jamais relu pour placer quelqu'un** : écrit depuis longtemps par les `pos`, il mélange ferme, ville et
  intérieurs (§4, deux cartes sans repère commun). Une ferme d'avant ce jour n'a pas de `lastPos` : premier retour devant la maison.
- ⚠️ **Marcher ne rend rien « dirty »** : la position part avec n'importe quelle sauvegarde, et le filet de sortie (pagehide, démontage) écrit
  désormais aussi quand seule une position a bougé (`posDirtyRef`, `recordMyLastPos`) — sinon l'hôte qui se promène puis ferme perdait la sienne.
- **Vu à deux clients** (`/audit-duo`, invitée rechargée) : ferme ; rivière → la berge ; ville ; étang → la rive ; tribunal → parvis ; chez soi
  → dedans, puis ressortie devant sa porte ; chez l'hôte → devant sa porte ; carte maléfique → passage ; skatepark → son bord (à 6 cases : la
  gare) ; « Changer de perso » en ville ; le filet de sortie de l'hôte. **Pas vu** : la patinoire (pas d'hiver forcé), une vraie relecture de
  `ferme_saves` (le Supabase local ne garde rien : seul l'instantané de l'hôte a servi), iPad.

## 2026-10-22 (suite) — CHEZ SOI, LOT 4 : LA SONNETTE, LE DOUBLE DES CLÉS, S'ASSEOIR

Ses neuf réponses, toutes sur la recommandation : la sonnette joue **partout** (un interphone) ; 30 s sans réponse, 20 s entre deux coups ;
« Ouvrir » vaut **une visite** ; le double se donne au **crochet de l'entrée** ; l'invité marche, **s'assoit**, se sert de la lumière, des
rideaux et du feu, jamais du mode déco, du catalogue, des cartons, de la revente ni du lit ; **personne n'est éjecté** (« Raccompagner ») ; une
maison sans intérieur le dit. **Supabase : rien** (le champ `cl` vit dans le JSON de `ferme_saves` ; les sonnettes, en mémoire chez l'hôte).
- **Les règles** (`maison.js`, « LOT 4 ») : `homeKeys` / `resolveHomeKeys` (trois doubles), `homeCrochet` (au milieu du plus grand pan libre du
  mur du fond de l'entrée — ⚠️ « à l'aplomb de l'interrupteur » touchait le chambranle), `homeSeats` / `homeSeatNear` (trois places au canapé,
  une au fauteuil, dans les quatre sens), `HOME_GESTES_INVITE`.
- **L'hôte** (`homeVisitReq`, FermeGame.js) : `homeRing` → `homeBell` chez le propriétaire où qu'il soit ; `homeBellAnswer` → `homePass` chez le
  visiteur ; `homeKeyEnter` (le propriétaire prévenu) ; `homeKeys` ; `homeShowOut` → `homeOut`. ⚠️ **Un geste d'invité est vérifié à sa
  POSITION** (il doit se tenir dans la maison de `req.slot`), pas sur la foi du menu. Un `out.toasts` (plusieurs destinataires) s'ajoute à `out.toast`.
- **S'asseoir** : la pose des bancs de la ville (`A.drawSeated`), `sitOn` = { x: le meuble, y: −1 } ; l'assise voyage déjà (`pub.sit`) ; trié
  juste après le meuble (comme le dormeur et son lit), monté de `HOME_ASSISE_PX` (5 : à 2, les hanches tombaient au bord du coussin,
  `maison-4.png`). E ou un pas relève, devant le meuble.
- **Le crochet** (`maisonArt.paintCrochet`) : les doubles qui restent y pendent — en confier un le décroche.
- **La sonnette** : un « ding-dong » de carillon synthétisé (`sonMaison.js`), chez le propriétaire et, plus bas, chez celui qui sonne.
- **Vu à DEUX CLIENTS** (`/audit-duo`, 640 × 480) — le premier lot des intérieurs vu ainsi : sonner, le panneau chez l'hôte, Ouvrir, l'invitée
  entre ; l'hôte voit « Amie est chez toi » ; elle s'assoit sur le canapé (vu chez l'hôte), allume le feu (la maison de l'hôte change sur les
  deux écrans, la sienne non) ; Raccompagner ; le double confié (le crochet passe à deux clés, l'invitée prévenue, « entrer avec ton double »),
  l'entrée au double (l'hôte prévenu) ; le double repris ; Refuser ; la pause de 20 s ; « personne ne répond » à 30 s. L'hôte assis de profil
  dans le fauteuil. Bancs : `verify-maison` 225/225 (§17 neuf), `render-maison` (`maison-4.png`), `verify-strings`, `verify-densite`, `verify-docs`.
- **Pas vu** : un propriétaire hors ligne (le double ouvre seul, « personne à la maison » sans double), un geste d'invité refusé hors de la
  maison, trois clients, iPad. ⚠️ **Déjà là avant le lot** : dans l'entrée, le vantail ouvert de la porte de la cuisine est peint sur le mur
  où sont l'interrupteur et l'applique — le crochet s'y pose aussi.

## 2026-10-22 — CHEZ SOI, LOT 2d : COLETTE, LES RIDEAUX ET LA TEINTURE

Ses réponses : les rideaux **se tirent (E)** ; la commande passe par **une page « Chez Colette » du catalogue** ; la teinture est **rendue le
lendemain** ; la technique de teinture laissée au choix, « le rendu le plus professionnel ». **Supabase : rien** (`shared.homes`, JSON).
- **La teinture, décidée en l'écrivant : des PASSES Blender, pas un rendu par coloris ni une teinte plaquée.** La matière toon de `studio.py`
  rend `couleur × M(x)` puis un reflet, ni l'un ni l'autre ne dépendant de la couleur : le tissu rendu une fois en BLANC (zone a, l'accent b) et
  son reflet seul (g) suffisent à recomposer n'importe quelle teinte comme Blender l'aurait rendue (`tools/blender/rendre_teintes.py`,
  `maisonArt.teindrePx`). Mesuré contre le vrai rendu : canapé « canard » à 93 % des pixels à ±3, au plus 15/255 (le passepoil) ; fauteuil
  « vert » au plus 8/255. Douze teintes de tissu (chacune avec son accent pour les coussins du canapé), six cuirs pour le fauteuil.
  ⚠️ Vu à la première passe : la coque inversée du contour (`ArcContour`), repeinte en noir sans son « backface culling », couvrait tout.
- **Le geste** : depuis la page de Colette, un meuble du garde-meuble part chez elle et revient teint le lendemain dans un CARTON (la machinerie
  du 2b, champ `t` sur le carton, puis sur le meuble rangé, posé, rangé). Le quart du prix du catalogue. Le lit offert se teint et ne se revend
  toujours pas. Sur la même page, des rideaux SUR MESURE dans toute la palette (3 400 or). Sans Colette résidente, la page n'existe pas et le
  catalogue vend trois rideaux (page « Fenêtres ») ; menu dev « 🧵 Colette emménage ».
- **Les rideaux** (`maison.js`, « LOT 2d ») : une paire par fenêtre (`homeWindows` : celles du mur du fond et celles de la façade ; champ `r`),
  pendue au mode déco (la fenêtre visée cernée de vert ou de rouge), tirée avec E (`homeDrape`, l'état VOULU). Peints au canevas AUX PALIERS DE
  LA MATIÈRE TOON (`toonTon`) pour tenir à côté des meubles : plis clairs à gauche, tête plissée, embrasse dans la teinte d'accent, tringle de
  fer. Longs dans les pièces à vivre, courts (à l'appui) à la cuisine et aux bains. Au mur du fond, évasés avec lui (`flaredRideaux`).
  ⚠️ **Ceux de la façade ne se voient dedans qu'en coupe** : coupés à 35 cm comme la pierre, ils ne dépassaient de l'arase que de 4 px (une frise) ;
  le tissu se coupe à 60 cm (`RIDEAU_COUPE`), sa tranche plissée en zigzag.
- **Tirés** : plus de soleil par cette fenêtre (la tache au sol, les sources du jour d'`ombresMaison` : `homeRoomLights(…, clos)`), et vus de la
  rue la vitre montre le tissu ; la nuit, la lueur d'une pièce allumée passe au travers (plus faible), et derrière des rideaux ouverts elle ne
  prend que le milieu. ⚠️ Vu en jeu : le tissu peint sur la vitre effaçait ses petits bois ; on repose les pixels de BOIS de l'image (chauds :
  sur la N1 le verre est plus sombre que le bois, « les pixels sombres » ne rendait rien) — `curtainMullions`.
- **Orphelins** : la façade change avec R ; un rideau dont la fenêtre n'existe plus n'est plus dessiné, le garde-meuble le montre (« décrochés »).
- **Mode déco : la barre d'outils est cachée.** Vu en jeu : elle couvrait la façade (ses fenêtres et le pied du séjour ne se visaient plus).
- Vu en jeu (`/audit-tmp`, 1024 × 768, un client) : page de Colette, aperçu teint, teinture payée et rendue en carton, sur-mesure commandé,
  déballés ; canapé teint posé à la souris ; rideaux pendus à la souris (cuisine, façade du séjour) ; E « tirer les rideaux » ; l'ombre du soleil
  derrière le canapé qui disparaît ; façade de la rue de jour (tirés, ouverts) et de nuit. Bancs : `verify-maison` 216/216 (§16 neuf),
  `render-maison` (`maison-2d.png`, `maison-2d-teintes.png`), `verify-strings`, `verify-densite`, `verify-docs`.
- **Pas vu** : deux clients, iPad, la nuit avec une pièce éteinte derrière des rideaux, un rideau orphelin pour de vrai (façade changée en jeu),
  les combles et l'étage (la chambre est au banc seulement).

## 2026-10-21 (suite) — CHEZ SOI, LOT 2c : LES INTERRUPTEURS, LES LAMPES, LE FEU, LES OBJETS DE MUR, LA REVENTE

Ses réponses (toutes sur la recommandation) : lumières **manuelles et gardées** ; le feu **s'allume avec E et dure** ; **quatre sortes
d'objets de mur** (trois tableaux, un miroir, une horloge), toiles définitives par **Gemini** ; revente **à moitié prix, le mobilier de
départ invendable**. **Supabase : rien** (tout vit dans le JSON de `ferme_saves`, `shared.homes`).
- **L'état** (`maison.js`, section « LOT 2c ») : champs neufs `w` (objets de mur), `l` (interrupteurs, `"n:pièce"` → 0/1), `fe` (feu de
  la cheminée, l'heure de jeu de l'allumage), et sur un meuble posé `a` (lampe à la main), `f` (poêle allumé). Déclarés dans `homeDepart`,
  lus par `homeMurals` / `homeSwitches` / `homeFires` : une maison d'avant se lit sans eux (banc §15). Résolveurs `resolveHomeHang`,
  `resolveHomeSwitch`, `resolveHomeLamp`, `resolveHomeFire`, `resolveHomeSell` ; l'hôte les arbitre (`homeHang`, `homeSwitch`, `homeLamp`,
  `homeFire`, `homeSell`), le client les applique en optimiste sauf la vente (l'or est à l'hôte).
- **Les interrupteurs** : seules l'entrée et la chambre en avaient (une porte dans un mur du fond). `homeFaces` en pose maintenant un par
  pièce (`f.inters`) — à défaut de porte au mur du fond, au plus près de la porte de la pièce. Le dessin, la portée de E et la pose d'un
  tableau lisent la même liste. Une pièce JAMAIS touchée garde la règle d'avant (la nuit, allumée tant qu'on y est).
- **E** (`homeUseTarget`, FermeGame.js) : interrupteur, lampe, feu ou lit — LE PLUS PROCHE ; l'invite et la touche font le même calcul.
- **Le feu** : 4 h de jeu de flammes (3 min 12 s réelles), 45 min de braises qui s'effacent en fondu, puis rien ; daté à l'heure de jeu
  (`homeGameMin`). Lumière `torch` qui vacille ; ombres portées depuis le foyer (`ombresMaison`, `FEU_Z`). Le poêle est désormais rendu
  ÉTEINT, sa version allumée à part (`poele_allume`, Blender ; `RENDRE=` pour ne refaire que lui).
- **Les objets de mur** (`HOME_MURAUX`) : peints au canevas (`maisonArt.paintMural`, cadre doré, toile provisoire), posés au mode déco sur
  un mur du fond, centre au quart de case (`homeSnapWall`, `homeCanHang`). ⚠️ Vu en jeu : à leur première hauteur, ils mordaient les
  appliques et AUCUN ne tenait au mur du séjour ; tous finissent maintenant sous 1,10 m (sous l'applique), l'horloge seule monte à sa
  hauteur. Le séjour en prend deux (entre l'interrupteur et le trumeau, à droite du trumeau).
- **La revente** : bouton sous chaque objet du garde-meuble, deux clics (le second confirme) ; « Jeter » pour la plante morte.
- **Vu de la rue** : chez un joueur (pas un résident), chaque vitre suit la pièce derrière elle (`homeWindowRoom`, `homeRoomShines`) et la
  fumée du toit suit son feu (`homeFireOf`) — plus l'horaire automatique.
- Vu en jeu (`/audit-tmp`, 1024 × 768, une maison au format d'avant) : interrupteur du séjour éteint puis rallumé, guéridon et lampadaire à
  la main, feu de la cheminée, paysage et portrait accrochés au séjour (refus lus : applique, équipement, mur), vignettes du garde-meuble et
  boutons de vente, une vitre allumée du rez-de-chaussée vue de la rue la nuit. Bancs : `verify-maison` 198/198 (§15 neuf, 21 contrôles),
  `render-maison` (`maison-2c.png`, `maison-muraux.png`), `verify-strings`, `verify-densite`, `verify-docs`.
  Puis, après les retouches : le poêle de la chambre allumé (porte rougeoyante, lueur au sol) et l'horloge accrochée entre les appliques.
- **Pas vu** : la vente confirmée, les combles, deux clients, iPad. Les toiles Gemini :
  prompts proposés dans `refs/lot-gemini/F-tableaux-maison.md`, à trancher d'abord leur taille (28 × 18 px de toile).

## 2026-10-21 (fin de nuit) — LE SALON, LOT 3 : FROUFROU ARRIVE, S'INSTALLE AU-DESSUS DU SALON, ET LA PORTE S'OUVRE

Ses réponses : par le train comme Carla, à la même porte (4 artisans) ; extravagant (« fuchsia et léopard ») ; il HABITE AU-DESSUS DU SALON et se
promène en ville ; les autres résidents parlent un peu de lui ; ouvert tous les jours sauf un jour de jeu sur sept. **Supabase : rien** (tout vit
dans la station et la garde-robe, déjà sauvegardées).
- **Roster** (`fermeConstants.js`) : `FROUFROU_RID` = 31, `skill: "hairdresser"` (pas d'atelier : `SKILL_BUILDING.hairdresser = null`), `minArtisans`,
  `noKick`, et `townHome` — lu par `townHomeSchedule` (FermeGame.js), seul : il descend du train à son installation et n'en remonte jamais. Allié de Carla.
  Ses répliques de visiteur à la ferme (`froufrouVisitLines`). Les étiquettes de métier gagnent styliste, coiffeur, boulangère, sucrier (le repli
  `|| sk` affichait l'anglais).
- **Son programme** (une pure fonction du jour et de l'heure, `C.salonStage`) : chez lui de 21 h à 8 h (act `home` : invisible, hors rencontres),
  à la vitrine du salon aux heures d'ouverture (`shopDuty`, comme Carla), en promenade le reste du temps (goût : vitrines, fontaine, fleurs, kiosque).
  Un changement de mode interrompt l'activité en cours. ⚠️ Corrigé en route : un résident DÉJÀ sur sa destination ne recevait aucun chemin et
  restait planté sans activité ; il commence désormais l'activité sur place (`townDecideDestination`).
- **Le salon** : `salonStage` — neutre (sans lui), travaux (2 jours depuis `sinceDay`), relâche (`day % 7 === 6`, décalé du marché et de Carla),
  fermé hors 9 h – 19 h, ouvert. La porte dit pourquoi elle reste close (quatre toasts), l'invite suit l'étape, le tableau des nouvelles aussi.
- **Il parle** : ses bulles en ville sont celles du salon ; les autres résidents, une bulle sur quatre, parlent de lui (`froufrouGossip`, six phrases,
  graine partagée) dès qu'il a emménagé. Son portrait en tête du salon. Arrêt « 💈 le salon de coiffure » au menu dev (téléportation).
- **Son allure** : `paintFroufrou` (garderobeArt.js) — veste de velours fuchsia, revers de satin noir, foulard léopard, lunettes roses, houppe argentée,
  pantalon noir, souliers vernis ; planche `coiffure-froufrou.png` (à côté de Carla et Léo).
- Vu en jeu (installé à la main) : il descend du train, rejoint la vitrine à 10 h, la porte ouvre « Chez Froufrou » ; à 22 h il rentre et disparaît,
  la porte dit « Froufrou dort au-dessus du salon ». Test hors jeu : 12/12 (porte des 4 artisans, étapes, relâche, horaires, fiche, alliance).
  Bancs : `no-undef`, bundle, `verify-strings` (1 443 clés), `verify-syntax`, `verify-maison` 177/177, `verify-vallee`, `verify-collision`, `verify-compo`.
- **Pas fait / pas vu** : sa VISITE à la ferme et le bouton « proposer d'emménager » (le mécanisme est celui de Carla, pas rejoué en jeu) ; les
  ragots vus à l'écran ; la façade selon l'étape (vitrines blanchies pendant les travaux) ; deux clients ; iPad.

## 2026-10-21 (nuit) — LE SALON, LOT 2 : LE MIROIR ET LA SÉANCE ; LA RUBRIQUE « NOUVEAUTÉS » DU MENU DÉVELOPPEUR

**Supabase : rien** (la coiffure vit dans `wardrobe[id].hair`, déjà sauvegardé et diffusé avec la garde-robe).
- **Le salon « Chez Froufrou »** : la cabine de la Maison Garfield reprise (miroir à quatre vues, grille de bustes, mêmes classes) ; rayons Femmes,
  Hommes, Folies (catégories, pas interdits), Couleur, Barbe ; la tête se compose localement (`salonTry`), puis UNE `req` au fauteuil
  (`salonSet` : coupe, couleur, barbe), que l'hôte vérifie et facture `C.SALON_PRICE` (5 000 or, caisse commune) ; rien n'est débité si la tête
  ne change pas. Répliques de Froufrou en tête (huit, FR/EN, tirées du temps comme celles de Carla) ; toasts `salonDone` / `salonNoGold`.
- **Accès** : menu développeur → « Salon de coiffure » → « Ouvrir le salon (essai) ». La PORTE dit toujours « ouverture prochaine » : elle
  s'ouvrira avec l'arrivée de Froufrou (lot 3 : il s'installe, travaux, puis ouverture — sa décision).
- **Nouveautés** (sa demande, en cours de route) : `components/ferme/nouveautes.js` — les ajouts majeurs, du plus ancien au plus récent (18 depuis
  le 2026-09-27), une phrase et « où le voir » chacun, en français et en anglais ; rubrique repliable en tête du menu développeur.
  ⚠️ À tenir en fin de livraison : un ajout majeur = une ligne en bas du fichier.
- Vu en jeu (1280 × 800) : mulet bleu électrique et barbe fournie composés, payés (12 000 → 7 000 or), portés dans le monde ; au retour « C'est déjà
  ta tête », aucun second débit. La rubrique : 18 lignes, dates FR. Bancs : `no-undef`, bundle, `verify-strings` (1 434 clés), `verify-syntax`,
  `verify-maison` 177/177, `verify-vallee`, `render-coiffure`, `render-garderobe`.
- **Pas fait** : Froufrou lui-même (son personnage, son arrivée, les travaux, sa présence au salon) ; pas vu à deux clients ni sur iPad.

## 2026-10-21 (soir) — LE SALON DE COIFFURE, LOT 1 : LES COUPES, LES COULEURS, LES BARBES (le dessin)

Ses choix : un nouveau résident au salon, exubérant et théâtral (« chérie », « ma princesse », « Votre Majesté »), jamais rien d'inapproprié
(le jeu s'adresse aussi à des jeunes) ; surnom affiché « Froufrou », nom civil Gérald Pinson jamais montré directement ; coupe + couleur + barbe ;
des catégories Femmes / Hommes mais tout le monde peut tout prendre, plus des « Folies » (macarons géants, tresses jusqu'au sol, mulet) ;
5 000 or la séance ; ouverture après une installation, comme Carla ; RIEN à la création du personnage. Découpé en trois lots : 1 le dessin
(celui-ci), 2 le salon (miroir, séance, requête à l'hôte), 3 Froufrou (arrivée, travaux, répliques). **Supabase : rien.**
- **Catalogue** (`fermeConstants.js`) : `HAIR_CUTS` (11 : Longs lissés, Carré, Queue de cheval, Chignon ; Court, Rasé, Boucles, Raie sur le côté ;
  Macarons géants, Tresses jusqu'au sol, Mulet), `HAIR_DYES` (les 8 couleurs d'origine + platine, rose bonbon, bleu électrique, vert menthe),
  `BEARDS` (moustache, bouc, barbe courte, barbe fournie). État : `wardrobe[id].hair = { c, d, b }`, absent = la tête d'avant ; dans la chaîne
  `look` : `^` + trois caractères base 36 (`C.hairLook` fabrique, `lookHair` relit). `parseWardrobeLook` coupe désormais à `~` OU `^`.
- **Dessin** : `components/ferme/coiffureArt.js` (pur) — une rangée par lettre de ton par direction, reflet en haut à gauche, motifs par paires
  (boucles, croisements de tresse), mèches longues au pas. Les coupes d'ORIGINE (« Longs lissés », « Court ») restent les rectangles de
  `drawCharFrame` au pixel près : un joueur qui ne va pas au salon ne change pas. Ce qui retombe sur les épaules (tresses, mulet, barbe fournie)
  repasse devant les vêtements (`hairOver`, appelé par `garderobeArt.js`).
- Le miroir de la Maison Garfield garde la coiffure du joueur.
- Banc : `render-coiffure` (`coiffure-planche.png` : 11 coupes × 2 genres × 3 vues au pas ; `coiffure-couleurs.png`, `coiffure-barbes.png`,
  `coiffure-chapeaux.png` : sous trois chapeaux et sous les cols). Vu en jeu (état posé à la main : macarons rose bonbon, au miroir et dans le monde).
- **Pas fait** : le salon lui-même (lot 2) et Froufrou (lot 3) — aujourd'hui rien ne permet de changer de tête en jeu, sauf le menu à venir.

## 2026-10-21 (suite) — LES VÊTEMENTS DE LA MAISON GARFIELD REDESSINÉS

Son message, en voyant la cabine : « les vêtements doivent être bien détaillés, moins comme des blocs, plus réalistes et beaux ». Ses choix (sur
recommandation) : la grille actuelle de 16 × 24 repeinte (pas de personnages plus définis), les 14 articles, qui suivent le pas, une planche à juger.
**Supabase : rien** (la chaîne `look` est inchangée ; seul le dessin change).
- **`components/ferme/garderobeArt.js`** (nouveau, pur) remplace les aplats du zip 427 dans `drawCharFrame` : une couche par vêtement, une lettre
  de ton par pixel ; le DRAPÉ éclaire chaque rangée en trois zones (bord gauche clair, base, ombre à droite — lumière en haut à gauche), les plis
  sont des segments (un creux, son arête claire), l'ourlet est plus sombre ; les rampes glissent la teinte (chaud en montant, froid en descendant).
- Robe du soir : décolleté, ceinture et broche, trois plis, reflet de satin, ourlet recollé au sol quand le corps descend ; dos boutonné à nœud.
  Cape : col montant, fermoir d'or, doublure de soie dorée à l'ouverture, pend derrière de profil et s'envole au pas. Tailleur : revers, chemise,
  cravate, pochette, boutons, manchettes, pantalon à pli ou jupe. Poncho : laine à filets crème et bande ocre à losanges, plis des épaules, frange
  continue qui suit le pas. Tutu : corsage pailleté, bras nus, tulle festonné qui rebondit, collants et chaussons. Chapeaux, écharpes : béret
  penché, capeline de paille tressée à ruban, haut-de-forme de soie, bonnet côtelé à pompon, diadème à pierre ; soie nouée, boa en touffes,
  étole à fermoir, grosse maille à deux tours et pan à franges. Les cheveux longs retombent sur le col.
- **Changements de couleur, à juger** : chaque tenue a sa couleur propre sans teinte (avant : toutes en `#3a3550`) — robe saphir, cape lie-de-vin,
  tailleur anthracite, poncho terre cuite, tutu rose ; la capeline garde sa paille et c'est son RUBAN qui prend la teinte (avant : toute la paille).
- Banc : `render-garderobe` (planche trois vues × pas, et les couleurs) ; `tools/out/garderobe-avant-apres.png` compose l'ancien et le nouveau
  (la planche « avant » est `garderobe-avant-planche.png`, tirée avant le changement). Vu en jeu : la cabine et la cape portée en marchant.
  `no-undef`, bundle, `verify-syntax`, `verify-strings`, `verify-noms`, `verify-maison` (177/177), `render-assise`, `render-patin` : verts.
- **Pas fait** : les habits de BASE des fermiers restent en aplats (hors périmètre, sa réponse) ; la pose assise, la nage, la combinaison de
  patin et le cheval ne portent toujours pas la garde-robe (comme avant). Pas vu : deux clients, iPad.

## 2026-10-21 — LA MAISON GARFIELD DEVIENT UNE CABINE D'ESSAYAGE

Sa demande : « meilleure présentation du catalogue Maison Garfield » (`docs/PROJETS.md` §1). Ses choix, tous sur recommandation : cabine avec
miroir, essais COMBINÉS payés à la pièce, vignettes = son propre buste qui porte l'article, présentation seule (pas d'article neuf).
**Supabase : rien** (aucun champ neuf ; mêmes `req` qu'avant : `wardrobeBuy`, `wardrobeWear`, `skinSet`).
- **Le miroir** (à gauche) : le personnage du joueur au pixel entier (×7), dessiné avec la chaîne `look` CANDIDATE (`C.playerLook`, la seule
  fabrique) ; un clic sur le miroir ou ↺ ↻ le fait tourner d'un quart (face, profil droit, dos, profil gauche — le gauche est le droit en miroir,
  comme `drawCharacter`). Cadre doré en arche, comme les miroirs peints de la façade du salon ; ombre au sol en paliers (FIX-003).
- **L'essai** (`fitTry`, local) : chaque rayon garde ce qu'on y essaie, tout s'empile sur le miroir ; sous le miroir, ce qu'il faudrait acheter
  pour porter l'essai et son total, « Porter l'ensemble » quand tout est déjà acquis, « Ma tenue » pour revenir à ce qu'on porte. Rien ne part sur
  le réseau avant un achat. Le teint s'essaie aussi (onglet Teint) et se confirme par « Prendre ce teint » — avant, une pastille cliquée
  consommait l'un des deux changements sans aperçu.
- **La grille** : buste (rangées 0 à 16 de la face) pour chapeaux, écharpes et teint ; personnage entier pour tenues et couleurs (la robe et le
  tutu descendent sous la taille) ; ✓ sur ce qu'on porte, prix ou « Acquis ». **La fiche** : nom, prix, la flatterie de Léo, Acheter / Porter /
  Retirer. Carla reste en tête, sa réplique tirée du temps.
- **Le cache** : `S.getCharFitting` (fermeArt.js) garde les feuilles ESSAYÉES à part, 48 au plus — feuilleter ne fait plus grossir `S.chars`
  (jamais vidé), et WebKit sur iPad plafonne les canevas. `Sprite` prend `ox`/`oy`/`flip` (une autre rangée de la feuille, en miroir).
- Vu en jeu (`audit-tmp`, fermière) à 1280 × 800, 768 × 1024 et 390 × 800 : essai chapeau + robe, achat de la robe (or débité par l'hôte, portée
  aussitôt), couleurs, teint ; quatre vues du miroir distinctes. Bancs : `verify-strings`, `verify-syntax`, `verify-maison` (177/177) verts ;
  `no-undef` et le bundle esbuild : 0 erreur.
- **Pas vu** : à deux clients (rien de neuf sur le réseau), un vrai iPad, l'anglais à l'écran (les clés sont appariées au banc).

## 2026-10-18 (soir) — CHEZ SOI : LES OMBRES PORTÉES DES MEUBLES ET LES LAMPES ALLUMÉES

Son message : « les objets ont l'air de stickers donne leur du volume de manière cohérente. les lampes, les objets posés contre les murs etc ».
Ses choix sur quatre leviers proposés : les ombres portées seules (pas le relief des objets de mur, pas de modelé Blender, pas de flanc visible),
le halo des lampes tout de suite, une seule livraison. **Supabase : rien** (dessin seulement, rien sur le réseau).
- **`components/ferme/ombresMaison.js`** (pur, partagé par le jeu et `render-maison`) : par pièce, ses SOURCES — le jour ses fenêtres (façade et
  mur du fond, trois points le long de la baie : ombres douces), la nuit, si elle est allumée, ses appliques et ses lampes (deux points) — et ses
  MEUBLES vus par la lumière : l'emprise extrudée à la silhouette du sprite (rangées tassées de h + p à h). Un point du sol ou du MUR DU FOND
  (pris à sa place évasée) est dans l'ombre si le segment vers la source traverse un meuble ; densité pondérée (Lambert, distance pour une
  lampe), quatre paliers, blocs de 2 × 2 (le pixel du personnage). Résultat : la plante et le lampadaire posent leur silhouette sur le lambris
  derrière eux le jour ; la nuit, le canapé et le fauteuil jettent leur ombre loin de la lampe.
- **Le jeu** (`drawHomeFrame`, `homeShadows`, `homeAlpha`) : un masque par pièce et par mode, gardé en cache (meubles, fenêtres, lampes) ; au plus
  UNE pièce calculée par image (13 à 21 ms au banc par pièce meublée) ; le sol sous tout ce qui se trie, le mur dans la face (`ombresMur` de
  `homeDrawItems`, rangées coupées avec le mur). Le jour s'efface quand la nuit vient (le fondu des lampes de `lumiere.js`).
- **Les lampes** : dans une pièce allumée la nuit (celle où l'on est, comme les appliques), lampadaire et guéridon prennent leur sprite allumé,
  posent leur lumière et leur verre dans la couche de lumière, et servent de source aux ombres. L'interrupteur (E) reste au lot 2c.
- Banc : `render-maison` → `maison-ombres.png` (séjour témoin, sans / avec, jour / nuit). Vu en jeu (`audit-tmp`, maison meublée) à 15 h et 23 h.
- **Pas fait** : les personnages n'ont pas d'ombre dirigée (leur ombre au pied reste) ; les murs de côté et les cloisons nord-sud ne reçoivent pas
  d'ombre ; les objets de mur restent peints à plat.

## 2026-10-18 (suite) — CHEZ SOI : LE LOT 2b (CATALOGUE ET CARTONS), LES OBJETS DANS LA PERSPECTIVE, LES APPLIQUES, LE DORMEUR

Ses messages : « poursuis. sans négliger l'examen critique de la perspective d'intérieur, les objets. aussi, le lit pivoté n'a pas sa propre
animation de sommeil » ; « le dormeur doit fermer les yeux au bout de une à 7 secondes » ; « attention aux lumières pendantes qui n'ont pas de
cohérence dans cette perspective […] peut-être mettre des lumières qui ne viendraient pas des plafonds ? ». **Supabase : rien** (le champ neuf
`c` vit dans le JSON de `ferme_saves`, comme toute la maison).
- **Le dormeur** : `homeBedPillow` rend l'oreiller du côté de la tête de lit selon l'orientation (S nord, E ouest, W est, N sud — lus sur les
  sprites) et `rot` ; la tête tourne de quarts de tour exacts (`drawSleeper`). Il ferme les yeux après 1 à 7 s tirés à l'endormissement
  (`sleeperHeadClosed` : les yeux DÉTECTÉS sur l'image — deux traits sombres entre deux peaux —, repeints en peau, paupière de deux pixels ;
  `SLEEP_SEEN` par client, rien sur le réseau). Vu en jeu dans les quatre orientations, yeux ouverts → clos → rouverts au réveil.
- **L'examen des objets (en jeu, 0,17)** : les murs, fenêtres et portes s'évasent, les meubles non. Essayé : redessiner chaque sprite rangée par
  rangée avec l'évasement des faces — une bibliothèque contre un mur de côté devient un parallélogramme qui tombe. **Retiré** : les meubles
  restent droits (leçon au point de dessin, `homeDrawItems`). Deux vrais défauts corrigés : l'ampoule pendante et le tuyau du poêle.
- **Les appliques** (`maisonArt.homeAppliques`, `paintApplique`, `APPLIQUE_Z` 1,30 m) remplacent l'ampoule nue : peintes sur le mur du fond de
  chaque pièce (hors cage), au milieu de la plus grande portion libre, deux de part et d'autre d'un trumeau ; éteintes cuites dans la face,
  allumées repeintes à chaque image ; la lumière se pose à LEUR place, évasée avec le mur (`homeFlarePx`). `drawBulb` a disparu.
- **Le poêle** : son tuyau n'est plus qu'une amorce dans le sprite (`meubles.poele`, Blender : seuls les 4 PNG du poêle changent au pixel, les 54
  autres remis tels quels) ; le jeu le mène à 1,75 m (`TUYAU_Z`) puis au mur du fond de sa pièce — une seule ligne verticale qui finit sur une
  rosace — et le coupe avec les murs de la pièce (`roomCut`). Le premier jet allait au plafond : il finissait en l'air (piège neuf, `docs/PIEGES.md`).
- **Lot 2b** (`maison.js` : `HOME_CATALOGUE`, `resolveHomeOrder`/`Unbox`/`CartonsIn`, `homeCataloguePos`, `homeCartonSpots` ; `maisonArt.drawCatalogue`,
  `drawCarton` ; FermeGame : hôte, invite E, panneau `catalogOpen`, cartons dans la rue) : le catalogue est posé au sol de l'entrée, E l'ouvre —
  trois pages (séjour, chambre, entrée), onze articles, quinze coloris, prix 1 500 à 12 000 or ; « Commander » : la caisse commune paie, le carton
  est livré le LENDEMAIN (jour partagé `day` + 1) devant la porte, dans la rue ; il entre avec son propriétaire (`homeCartonsIn`, une `req` à
  l'entrée s'il y en a), attend dans l'entrée, E le déballe → garde-meuble. 8 cartons au plus par maison. Menu développeur : « Livrer les cartons
  maintenant ». Décidé en l'écrivant : pas de collision pour les cartons ni le catalogue (dessin seulement) ; l'édition porte le nom de la saison,
  l'offre est la même toute l'année.
- **L'icône de l'or** (même jour, « l'icône pour l'or doit montrer de l'or, pas une pièce d'argent ») : dans les panneaux du mode déco et du catalogue,
  la pièce d'or du HUD (`icons.gold`, composant `GoldIco`) remplace l'émoji 🪙, rendu en pièce d'argent selon les systèmes. Restent en 🪙 : deux
  lignes de discussion (vœu de la fontaine, Gourmandin), du texte pur où une image ne passe pas.
- **Vérifié** : `verify-maison` 177/177 (§13 le lit pivoté, les appliques, le poêle ; §14 le catalogue et les cartons, dont le parcours jour 3 → 4 et
  le champ absent d'une sauvegarde ancienne), `verify-strings`, `verify-docs`, `verify-densite`, `verify-lumiere`, `render-maison` ; **en jeu** (`app/audit-tmp`,
  1440 × 900) : commande de deux canapés (24 000 or débités, livraison au jour 2), livraison forcée, les cartons devant la porte dans la rue, rentrés
  avec moi, déballés au garde-meuble ; le catalogue feuilleté ; les appliques de nuit (chambre, séjour) ; le tuyau dans la chambre et coupé au plan ;
  aucune erreur à la console. **Pas vu** : deux clients (une commande d'invité), iPad, une vraie nuit de jeu qui livre (seulement le menu développeur),
  les combles avec une applique allumée.

## 2026-10-18 — CHEZ SOI : LA PERSPECTIVE (COINS DE FAÇADE, CLOISONS EN VOLUME, LUMIÈRE DE PROFONDEUR, ÉVASEMENT À 0,17)

Sa demande : « meilleure perspective impression 3D dans l'intérieur », puis « vérifie en jeu et juge », puis, sur le jugement, « fais 1, 2 et 3
(coins de façade, cloisons en volume, lumière de profondeur), vérifie en jeu, puis montre-moi avant de toucher à l'évasement ».
**Supabase : rien** (dessin cuit seulement ; aucun état, aucun champ réseau).
- **Le jugement en jeu (avant)** : trois défauts cassaient la boîte. (1) **Les coins de façade** : la face intérieure des murs latéraux s'arrêtait au nu
  INTÉRIEUR de la façade, le pilier d'angle se tient à son nu EXTÉRIEUR — 40 cm de vide entre les deux au-dessus de la coupe, et une arase qui s'arrêtait
  trop tôt : le mur paraissait plié au coin. La façade coupée à 35 cm passait en plus PAR-DESSUS le pied du pilier (sa coupe allait de −EP_EXT à w + EP_EXT).
  (2) **Les cloisons coupées** se lisaient comme un trait sombre : leur arase avait la couleur de celle des murs pleins (`paintWallTop`, brun presque noir), la
  même que le vide et les portes ouvertes. (3) **Aucune lumière ne disait la profondeur** hors un dégradé unique sur toute la maison, « la lumière vient de la
  façade » — faux pour la cuisine, dont les fenêtres sont au fond.
- **Fait** (`maisonArt.js`, `maison.js` pour les angles) : (1) `paintSideFaces` court jusqu'à `d + EP_EXT`, l'arase a la largeur ÉVASÉE du mur (le bord extérieur
  s'écarte plus) et coiffe le pilier ; `drawFacadeCut` s'arrête aux nus intérieurs ; le pilier prend la pierre de la façade vue de face (`PIERRE_FACE`), un pied
  assombri. (2) `paintCutTop` : l'arase d'un mur COUPÉ est claire et cernée (un dessus, à 35 cm : le plus clair des quatre paliers de `studio.py`), la tranche un
  ton plus bas avec sa plinthe ; les cloisons nord-sud ombrent le sol (12 cm à l'ouest, 30 cm à l'est : la lumière des meubles vient de la gauche) ; l'arase des
  faces coupées passe du sombre au clair EN FONDU avec la coupe (jamais par un seuil) ; la façade coupée prend la même règle (pierre claire dessus, `PIERRE_FACE`
  devant). L'arase des murs PLEINS reste sombre (elle touche le plafond). (3) Le pied des faces s'assombrit (0,22 → 0 sur 45 cm), leurs ANGLES aussi (0,20 sur
  35 cm, `homeFaces` pose `coinW`/`coinE` : un bout de face n'est un angle que si la même pièce ne continue pas sur la ligne) ; les faces latérales s'assombrissent
  vers le sol (0,30 → 0,10) et vers l'angle du fond ; le dégradé de la maison est remplacé par un dégradé PAR PIÈCE (sombre en s'éloignant de la façade si elle la
  touche, de ses fenêtres du fond si elle en a ; les deux : le milieu ; aucun : un voile de 0,08 ; 0,16 au plus).
- **L'évasement, même jour, sur maquette** : 0,11 / 0,17 / 0,24 côte à côte en jeu, meubles contre les murs de côté (`tools/out/maison-evasement-{chambre,cuisine,sejour}.png`) ;
  **0,17 choisi** (« pose 0,17 »). Ce qui va avec : `HOME_FX0` −1 → −1,5 (l'arase extérieure du mur latéral tombe à 1,36 case du nu intérieur ; à −1 elle sortait de
  l'image cuite), `HOME_OX` 2,0 → 1,5 × K (origine cuite à 0, la maison tient dans ses 8 cases), `homeCadreBox` montre 1,0 case de mur latéral au lieu de 0,65.
  Les meubles ne s'évasent pas : un meuble haut contre un mur de côté s'en écarte un peu vers le haut — vu sur la maquette, accepté avec la valeur. Vu en jeu à 0,17 :
  entrée, séjour, cuisine, chambre, bains, plan entier, mode déco ; les crans de cadrage par pièce n'ont pas changé ; aucune erreur à la console
  (`tools/out/maison-evasement-017-{chambre,entree}.png`).
- **Vérifié** (après l'évasement aussi) : `verify-maison` 162/162, `verify-strings`, `verify-docs`, `render-maison` ; **en jeu** (`app/audit-tmp`, 1440 × 900, 14 h ; rez-de-chaussée : plan
  entier, entrée, séjour, cuisine ; étage : chambre, bains), aucune erreur de dessin à la console. Preuves : `tools/out/perspective-avant-apres-{rdc,sejour,facade}.png`,
  `tools/out/perspective-apres-bains.png`. **Pas vu** : la nuit, les combles en jeu (vus au banc seulement), iPad, deux clients, le mode déco.

## 2026-10-17 (après-midi) — CHEZ SOI : LES COTES D'USAGE À L'ÉCHELLE DU PERSONNAGE (TOUTE LA MAISON), MARCHE RALENTIE

Ses deux messages : « la tête du player est en dessous des plans de travail et objets (cuisine), pareil salle de bain, pour une mise à l'échelle
cohérente », puis « réduire un peu la vitesse de déplacement dans la maison (hors escaliers, la vitesse sur les escaliers est parfaite) ».
**Supabase : rien** (vue, sprites et plan ; aucun état, aucun champ réseau).
- **La cause** : le plan et les murs sont à ×2 (`HOME_K`), le personnage non — il fait `HOME_PERSO_M` = 0,85 m à côté d'eux — et plans de travail
  (0,90 m), vasque (0,82 m après le correctif du soir), miroir, fenêtres et prises gardaient des cotes d'adulte. À l'écran, la tête passait SOUS
  la ligne du plan. Le correctif de la veille avait comparé à l'ancienne valeur, pas au personnage (`docs/PIEGES.md`, « UNE COTE D'USAGE SE COMPARE
  AU PERSONNAGE »).
- **La règle** : les emprises restent réelles ; les HAUTEURS de ce qui s'utilise debout se divisent par K. **Sprites** (Blender) : `studio.ZK` multiplie
  toutes les cotes de hauteur à la construction (box, cyl, ellipsoïde, tube), `meubles.ECHELLE_Z` le pose pour plan de travail ×2, évier, cuisinière,
  lavabo, toilettes, baignoire (`rendre` le remet à 1 après chaque meuble) ; le décalage `DZ` du lavabo disparaît. Hauteur maximale rendue
  (image − profondeur) : plans 0,50 m (0,98 avant), évier 0,50, cuisinière 0,58 (1,08), lavabo 0,41 (0,67), toilettes 0,41 (0,80), baignoire 0,36 (0,76) ;
  images de 83 → 57 px (plans, évier), 88 → 61, 57 → 43, 73 → 52, 78 → 56. Le rendu complet est déterministe : 51 PNG sur 58 sortent identiques au pixel
  (comparés à HEAD, remis tels quels), seuls ces sept changent. **Peint au mur** (`maison.ECHELLE_USAGE`, `maisonArt`) : fenêtres de la cuisine
  ET des bains 0,70–1,90 m (0,90–2,15 et 0,78–1,90 avant : l'appui reste au-dessus du robinet, à 0,63 m), prises 0,60 (cuisine) et 0,50 m (bains),
  miroir 0,62–1,08 m, interrupteurs 0,60 m (1,10 : dans toutes les pièces), hotte 1,15–1,50 m (1,62–1,95 : elle flottait 1,17 m au-dessus des feux),
  étagère 1,30 m (1,55).
- **La vitesse** : `maison.HOME_WALK_SPEED` = 0,75 (la course s'y applique comme avant : 6,8 cases/s) ; la volée garde sa vitesse ABSOLUE
  (5,2 × 0,36 = 1,87 cases/s) — `homeSpeedMul(onFlight, running)` est l'unique endroit où les deux multiplicateurs se rencontrent, pour que celui de la
  marche ne se compose pas avec celui de la volée. La foulée suit (`dt × 9 × 0,75` : la même qu'en ville).
- **Le séjour, la chambre, les radiateurs (sur son « oui », même après-midi)** : canapé, fauteuil, table basse, bibliothèque, lampadaire, poêle,
  guéridon, portemanteau, plantes, lit et radiateurs passent à ×½ en hauteur (`meubles.ECHELLE_Z` ; côté jeu `maison.ECHELLE_Z_SPRITES` + `homeZk`, recoupés par
  `verify-maison` §12). Images : canapé 90 → 68 px, fauteuil 83 → 61, table basse 63 → 48, bibliothèque 140 → 80, lampadaire 106 → 62, poêle 143 → 94, lit 182 → 150,
  radiateur 49 → 30. **Hors table** : le tapis (à plat), le tableau (suspendu : sa hauteur est un accrochage) et l'escalier (ses marches font l'étage de 2,70 m).
  ⚠️ **La cheminée fait exception : ×0,65**, tablette à 0,70 m — à ×0,5 un foyer de 1,36 m de large devenait une auge de 0,54 m (planche avant/après), pendule
  et bougeoirs minuscules. Elle entraîne ce qui est PEINT au-dessus (`ECHELLE_USAGE.conduit` : tablette du conduit 0,70 m, trumeau 0,86–1,70 m au lieu de
  1,08 et 1,24–2,20). ⚠️ **Le dormeur suit le lit** : `homeBedPillow` rend `z` = 0,58 × `homeZk("lit")` = 0,29 m, sinon la tête flottait au-dessus du matelas
  descendu. Les murs gardent 2,50 m (le personnage fait un tiers de leur hauteur) : non touchés, à juger.
- **Vérifié** : `verify-maison` 158/158 (§12 : K recoupé entre Blender et le jeu, hauteur des sept équipements ≤ ¾ du personnage lue sur l'image
  rendue, FALSIFIÉ contre les hauteurs d'avant — sept sur sept refusés —, fenêtres, miroir, prises ; la volée garde 1,87 cases/s), `verify-strings`,
  `verify-densite`, `render-maison` ; **en jeu** (`app/audit-tmp`, 1440 × 900 : cuisine et séjour au cran 2, bains au cran 4, état injecté dans `sharedRef.homes`) : la
  tête du personnage dépasse le plan, la vasque, le bord de la baignoire, la table basse, le dossier du canapé ; la tablette de la cheminée lui arrive à la poitrine ; le
  dormeur (`m.sleeping` forcé) est sur l'oreiller ; vitesse MESURÉE : marche 3,92 cases/s (3,90 attendus), volée 1,87 ; aucune erreur de dessin à la console.
  Preuves : `tools/out/maison-hauteurs-{cuisine,bains,sejour,chambre,dormeur}.png` (avant : `maison-equipee-*.png`). **Pas vu** : iPad, deux clients, la cuisine au
  cran 4 (aucun écran de test assez grand), la sauvegarde réelle, le mode déco avec les nouveaux gabarits (les emprises n'ont pas bougé, mais les images hautes
  d'hier — bibliothèque, lampadaire — sont plus basses sous le pointeur), la chambre autrement que par la couche du lit (pas de seconde chambre).

## 2026-10-17 (nuit) — CHEZ SOI : CADRAGE PAR PIÈCE, ESCALIER LENT ET FIABLE, LIT, SALLE DE BAINS

Ses quatre retours après avoir joué la maison, puis un cinquième en cours de route (« bug escalier : on passe dessous et ça active l'ascension ») :
1) l'escalier se gravit trop vite et sans réalisme ; 2) il veut surtout **la pièce où l'on se tient**, le plan entier par un bouton ; 3) salle de bain
trop petite, lavabo, miroir et fenêtre trop hauts (« le perso est en dessous »), fenêtre pas inclinée comme son cadre ; 4) le lit répond depuis une
autre pièce. **Supabase : rien** (aucun état neuf, tout est de la vue, du plan ou du dessin).
- **Le lit** : la portée se mesurait en ligne droite, cloison comprise — le dressing touche la chambre à 5 cm du lit. `maison.homeNearFurnitureIn` :
  le point de l'emprise le plus proche doit tomber dans la pièce où l'on se tient. `verify-maison` §11 balaie tout le niveau (0 point à travers un
  mur sur 13 619 praticables) et se FALSIFIE contre l'ancienne portée (476 points qu'elle atteignait à travers la cloison). En jeu : aucune invite
  depuis le dressing, E n'y couche personne ; « Le lit (pas fatigué) » dans la chambre.
- **L'escalier** : vitesse sur la volée = `HOME_STAIR_SPEED` (0,36) de la marche, pas de course, jambes plus lentes (×0,6) — la volée prend
  ~2,7 s (mesuré en jeu à 0,42 : 1,8 s, refait à 0,36 ; 0,7 s avant). La hauteur des pieds monte MARCHE PAR MARCHE (`homeStairLift`, 15 marches, vite
  au milieu, à plat aux joints). `homeOnFlight` dit si l'on est sur la volée qu'on voit.
- **Le bug « dessous »** — non reproduit tel quel, deux causes trouvées et corrigées : (a) **l'aide de porte** cherchait l'ouverture la plus proche
  des deux côtés ; à moins de ~15 cm du chambranle de la cuisine, l'escalier comptait pour une et on le montait (mesuré en jeu : x = 0,95 → 0,77 à
  4,5, puis la volée). Elle ne glisse plus dans la COLONNE de l'escalier (`updateMeHome`, `inStair`) ; (b) **l'escalier se déclenchait au premier contact**,
  quel que soit le geste : au palier de l'étage on se tient sous le haut de la volée que la caméra dessine, un pas vers le sud tombait sur la volée du
  bas et le personnage réapparaissait en haut d'une volée. `homeStairStep(…, dir)` : le sens du pas (nord pour monter, sud pour descendre) et la
  descente à `HOME_STAIR_DESC` (0,25) DANS la trémie. ⚠️ Il reste que, passé ce seuil en marchant vers le sud au palier nord, on descend — c'est la
  volée du bas, qui arrive là ; si son trajet à lui est un autre, à lui de dire où.
- **Le cadrage par pièce** : `maison.homeCadreAt/Box/Rects` (la pièce, ou un groupe — la cage s'ouvre sur l'entrée ou le palier), `FermeGame.homeFrameNow`
  (le cadre en px du monde ; on ne change de cadre que 0,2 case DANS le suivant), `homeFitZoom` (le plus grand cran PAIR 8/6/4/2 dont l'écran contient
  le cadre ; une pièce doit tenir en entier à 12 % près, seuls les groupes — 322 px — peuvent déborder en hauteur au cran 4, la caméra y suit le
  joueur), `getCamHome(dt)` (centre lissé, e^(−8 t)). Ce qui est hors du cadre s'assombrit (4 bandes écran, dégradé de 28 px, lissé comme la caméra).
  Le plan entier : bouton 📐 ou P (`homePlanToggle`), le mode déco le prend aussi ; chaque visite repart de la pièce d'entrée. **Le cran manuel n'a plus
  cours chez soi** (c'est le cadre qui décide). Mesuré en jeu : bains au cran 2 à 1024 × 768 (la pièce tient en entier) et au cran 4 à 1440 × 900, chambre au cran 4 à 1440 × 900, entrée + cage au cran 4
  à 1024 × 768 (suivi) ; les autres pièces sont CALCULÉES (cuisine et séjour → cran 2 à 1024 × 768, dressing → cran 4), pas regardées.
- **La salle de bain** : 2,8 × 2,8 → 3,0 × 3,4 cases (10,2 cases², 14 m²) ; elle prend 0,2 au palier (couloir de 1,0, `x = 2,0`) et 0,6 au dressing
  (3,0 × 1,9). Le personnage fait 0,85 m à l'échelle des murs (×2) : fenêtre des bains de 0,78 à 1,90 m (`piece.fenetre`, 0,90 à 2,15 ailleurs), miroir de
  0,80 à 1,38 m, prise à 0,95, **lavabo rendu 20 cm plus bas** (`meubles.py`, `DZ` ; Blender : les 57 autres images sortent identiques au pixel, seul
  `lavabo_S.png` change).
- **Le verre incliné comme le cadre** : le cadre est cuit évasé rangée par rangée, le verre (repeint à chaque image pour le ciel) n'était que DÉCALÉ à
  sa mi-hauteur. `maisonArt.flaredGlass` l'évase avec la même correspondance (cuit par ciel arrondi à 1/24, 40 entrées au plus ; sans fabrique de
  canevas `o.mk`, retour à l'ancien tracé).
- **Vérifié** : `verify-maison` 151/151 (§4 gardes d'escalier et marches, §11 lit, cadres, bains) ; `verify-strings` (1394 = 1394), `verify-densite`,
  `render-maison` (fenêtre, miroir, lavabo vus sur `tools/out/maison-coque-n1.png`), `no-undef` sur les trois fichiers ; **en jeu** (harnais
  `app/audit-tmp`, 1024 × 768 et 1440 × 900) : le lit, l'aide de porte à x = 0,95 / 1,02 / 1,1 / 1,2 / 1,6, la volée chronométrée, le plan (P), le mode
  déco, les bains au cran 2 et 4 ; aucune erreur de console. **Pas vu** : iPad, deux clients, les crans 6 et 8 (aucun écran de test assez grand), le dressing
  et la chambre à ces crans, le mode déco sur un grand écran.

## 2026-10-17 (soir) — CHEZ SOI : L'ARCHITECTURE, LA CUISINE ET LES BAINS ÉQUIPÉS, DES MEUBLES PLUS RICHES

Sa réponse à « les pièces trop nues » : **l'architecture** (radiateurs sous les fenêtres, prises, interrupteurs, poutres aux combles, appuis,
cheminée au séjour) **ET une cuisine et une salle de bains équipées de base**, puis les meubles plus riches. En cours de route : « attention à
l'échelle avec les meubles, le fauteuil est trop profond par rapport à sa largeur ». **Supabase : rien.**
- **Les équipements viennent avec la maison** (`maison.js`, « LES ÉQUIPEMENTS DE LA MAISON ») : dans le PLAN (`fixes` de chaque niveau), jamais
  dans l'état du joueur — ni garde-meuble, ni catalogue, ni déplacement. Ils bloquent la marche et la pose (raison « equipement »). La cuisine le
  long du mur nord (plan de travail, évier de grès sous la fenêtre avec son rideau à rayures, cuisinière émaillée et sa cocotte, plan de travail) ;
  les bains (lavabo sur colonne, toilettes à abattant de bois, baignoire à pattes de lion) ; la cheminée de marbre contre le mur nord du séjour
  (pendule, bougeoirs, bûches ; une version allumée, rendue, pour le lot 2c). Les **radiateurs se déduisent de la façade** : un sous chaque fenêtre
  côté rue, aussi long que la pièce le permet (trois longueurs).
- **Ce qui se peint sur les murs** (`maisonArt.js`) : la hotte, l'étagère à bocaux, le miroir des bains, le conduit de la cheminée et son trumeau
  doré, un interrupteur à côté de chaque porte, des prises là où rien ne les cache ; les pannes, la faîtière et les jambettes sur le rampant des
  combles ; une tablette de chêne aux fenêtres de la façade. ⚠️ Peint et non posé : debout devant le mur, une hotte flotterait quand le mur se
  coupe à 35 cm. ⚠️ Un POTEAU de charpente debout dans les combles, sous un faîtage qu'on ne dessine pas : vu à la planche, une potence — retiré.
- **La profondeur se triche** (`meubles.py`, en tête) : dans cette projection la profondeur monte à pleine échelle vers le haut de l'écran ; le
  fauteuil passe de 86 × 86 à 92 × 70 cm, le canapé de 90 à 82 cm de profondeur, le poêle de 45 à 40 ; les équipements sont dessinés ainsi.
- **Les meubles plus riches** (Blender) : passepoil, capitons et plaid du canapé ; capitonnage, passepoil et coussin de laine du fauteuil ;
  corniche, colonnes à pommeau, couette piquée et volants du lit ; tiroir et soliflore de la table basse ; frange et chaînette du lampadaire ;
  napperon et lunettes du guéridon ; un figuier de 26 feuilles.
- **Les maisons déjà meublées** (`pv` 2 → 3) : rien ne bouge ; un meuble qui tombe sur un équipement part au garde-meuble (`migrateHome`).
- **La fluidité** : une face de mur pleine est cuite UNE fois évasée (elle se recopiait rangée par rangée à chaque image : ~350 `drawImage`), la
  tache de soleil se peint par deux rangées. Le dessin de la maison (chronomètre posé puis retiré) : 1,5 → 1,0 ms au séjour, 0,8 en cuisine.
- **Vérifié** : `verify-maison` 134/134 (§10 : chaque équipement rendu, dans sa pièce, hors des murs, des portes et des autres, un radiateur par
  fenêtre de façade sur N1/N2 simple et riche, aucun au garde-meuble, refus « equipement », la migration des maisons du plan sans équipements) ;
  `verify-densite`, `verify-strings`, `verify-docs` verts ; `render-maison` ; **en jeu** : la cuisine, les bains (le corps s'arrête devant la
  cuisinière et la baignoire), les combles, le séjour meublé face à la cheminée, la chambre et ses deux radiateurs ; aucune erreur.
  Preuves : `tools/out/maison-equipee-{sejour,cuisine,bains,chambre}.png`. **Pas vu** : iPad, deux clients, la sauvegarde réelle.

## 2026-10-17 — CHEZ SOI À ×2 : L'ÉCHELLE DU PERSONNAGE, LE PLAN DE 9 CASES, LE GRAIN DE 64 PX

Guillaume : « gros problème d'échelle pour ma maison, mon joueur paraît gigantesque », puis « le niveau de détail n'est pas suffisant. La maison
n'est pas assez grande aussi ». **Mesuré en jeu** : le personnage avait la bonne HAUTEUR (23 px = 1,70 m, la porte des façades) mais un corps de
chibi (10 px d'épaules, 74 cm, une tête de 45 cm) à côté de meubles aux cotes réelles — un canapé de 2 m ne faisait que 2,5 largeurs de lui.
Maquette ×1 / ×1,5 / ×2 montrée (`tools/out/maison-echelle-maquette.png` ; en jeu avant / après : `maison-echelle-avant.png`, `-apres.png`) ; **ses réponses** : ×2 ; le détail manque aux meubles, aux murs et sols
ET les pièces sont trop nues ; la maison plus profonde aussi. **Supabase : rien** (`homes` reste dans le JSON de `ferme_saves`).
- **L'échelle** (`maison.HOME_K` = 2) : le plan, les meubles et les sauvegardes restent en cases DU PLAN (1,183 m) ; seul le passage au monde
  multiplie par K (`homeToLocal`, `homeToWorld`, les emplacements de la carte « home »). La semelle du corps est une grandeur du PERSONNAGE : elle
  se DIVISE par K pour entrer dans le plan (`HOME_BOX_R`, `HOME_BODY_D`) — laissée telle, le corps aurait gardé 57 cm dans un dessin de 37.
- **Le plan de l'étroite : 5 × 9 cases** (10,6 m de profondeur, plus grande dedans que dehors, la façade ne change pas) : cuisine-repas et séjour
  +1 case chacun, l'escalier recule avec la cuisine, bains et dressing plus grands, la chambre +1. Les maisons écrites sur le plan de 7 sont
  recalées au chargement (`migrateHome`, `pv` = 2) : chaque meuble suit sa pièce, celui qui ne trouve plus sa place va au garde-meuble.
- **Le grain : 64 px par case** (32 avant) pour les murs, les sols (`maisonArt.MPX`) et les meubles (Blender, `studio.PX`, 46 images rendues en
  6 s) : un pixel de maison reste un demi-pixel du personnage à l'écran, une case en compte quatre fois plus. Les peintres réécrits en
  conséquence, avec ce que les pixels gagnés permettent : lames de parquet à chanfrein, fils et nœuds, planches clouées aux combles ; rosace de
  ciment à filet et usure ; tomettes en VRAIS hexagones (⚠️ premier jet découpé rangée par rangée : des écailles de toit, vu en jeu — chaque
  pixel prend maintenant la tomette au centre le plus proche) ; cabochons à reflet ; papiers redessinés (le bouquet a ses pétales, le damas son
  fleuron cerné, les pois leur reflet) ; corniche à trois moulures, plinthe à gorge, lambris à cadre ET table, faïence biseautée ; porte à deux
  panneaux et poignée sur platine ; fenêtre à six carreaux, battement et appui de pierre ; garde-corps, paillasson tressé, ampoule à douille.
- **La caméra monte d'une demi-hauteur de mur** (vu en jeu : au cran 4 le niveau ne tient plus dans l'écran, et au milieu de la cuisine on ne
  voyait plus son mur du fond).
- **`verify-densite` repasse au vert** (rouge depuis le 2026-10-16 : l'URL des meubles écrite dans la boucle) : elle ne s'écrit plus qu'à un endroit
  (`HM.homeSpriteUrl`) ; `verify-maison` vérifie l'existence, la taille et le GRAIN de chaque PNG (la médiane largeur / emprise × MPX ≈ 1).
- **Vérifié** : `verify-maison` 106/106 (calage à K, finesse, 360 000 pas au hasard sans traverser une cloison, toutes les pièces visitées, la
  migration d'une maison de la veille sans rien perdre) ; `verify-densite` vert ; `render-maison` (coques N1/N2, témoin) ; **en jeu** (Chromium,
  cran 4) : entrer, la cuisine, monter par la volée, les portes des bains, du dressing et de la chambre, les combles, redescendre par la trémie,
  le séjour meublé à l'échelle, le mode déco (la plante prise et reposée au point exact du pointeur) ; 0,40 ms par image (p50), 1,20 (p95) ;
  aucune erreur. **Pas vu** : iPad, deux clients, la sauvegarde réelle.
- **La suite de la même demande** (les meubles plus riches, les éléments fixes des pièces) : l'entrée du soir, ci-dessus.

## 2026-10-16 (nuit) — LES INTÉRIEURS, LOT 2a : LE MODE DÉCO, LE GARDE-MEUBLE, LES MURS ET SOLS PAYANTS

Cadrage : ses huit réponses (`docs/PROJETS.md` §6). **Supabase : rien** — la maison de chacun est un champ de plus du JSON de `ferme_saves`
(`homes[playerId]` : meubles posés, garde-meuble, décor des pièces ; absent = la maison de départ), comme la garde-robe. Chaque geste est UNE
`req` arbitrée par l'hôte (`homePlace`, `homeStore`, `homeDecor`), qui diffuse la maison entière de ce joueur (`out.home`) ; jamais pendant un
glisser. **Pas vu : la persistance réelle** (le Supabase factice ne garde rien) **ni l'iPad.**
- **Le mode déco** (B, ou le bouton 🛋️ chez soi) : la marche se fige, les murs du fond se relèvent tous, une grille de points au quart de case ;
  clic sur un meuble = le prendre, clic = le poser, R / clic droit / « ↻ Tourner » = tourner, Suppr / « 📦 Ranger » = au garde-meuble, Échap =
  lâcher puis sortir. Le meuble tenu suit le pointeur, vert s'il peut se poser, rouge sinon ; les onglets de niveau regardent un autre étage.
- **La règle de pose** (`homeCanPlace`, la même pour l'écran et pour l'hôte) : dans une pièce, ni mur, ni escalier, ni autre meuble debout (un
  tapis se glisse dessous), 45 cm libres devant chaque porte, et **toutes les pièces et les escaliers restent atteignables** (le remplissage de
  `verify-maison`, devenu règle de jeu). Le refus se dit (« Devant une porte : il faut pouvoir passer »).
- **L'aimant** (`homeSnap`) : le geste au quart de case (décision 2), mais un meuble se plaque contre un mur à moins de 20 cm et BUTE contre lui
  quand on le pousse au-delà ; positions rangées au VINGTIÈME de case (6 cm). ⚠️ Au quart pur, aucun meuble ne touchait un mur (les cloisons
  tombent à 3,55, 4,35…) et le lit de départ, ramené sur la grille, mordait la cloison de la chambre (banc) ; arrondi vers l'extérieur, un figuier
  plaqué au mur est dépassait de 2 cm (vu en jeu).
- **Murs et sols** (onglet « Murs et sols ») : clic sur une pièce, puis papier (7, dont damas et pois, neufs), lambris (6, « aucun » compris) ou
  sol (9) ; un échantillon peint par les mêmes peintres que la maison ; 1 500 / 1 000 / 2 500 or de la caisse commune ; recuit aussitôt.
- **Le panneau** en colonne à droite (vu en jeu : en bandeau, il couvrait le séjour où l'on pose). Échap va d'abord aux panneaux ouverts (vu en
  jeu : avalé par le mode déco, il laissait le menu développeur ouvert, qui bloquait toutes les touches).
- **En attendant le catalogue (2b)** : menu développeur → « Maison » → « Garnir le garde-meuble » (un exemplaire de chaque meuble). 46 images
  rendues (toutes les orientations utiles). Le tableau (objet de mur) ne se pose pas au sol : lot 2c.
- **Vérifié** : `verify-maison` 93/93 (pose, refus, aimant contre chaque mur, rangement, décor payé, plan de référence intact, chaque nom dans les
  deux langues) ; **en jeu** : le séjour meublé à la souris (canapé, kilim, table basse, fauteuil tourné, figuier, poêle), la plante morte rangée,
  damas + noyer + lambris bois payés (5 000 or), la collision suit les meubles ; **à deux clients** : la pose de l'invité arbitrée par l'hôte, les
  deux maisons identiques, aucune erreur.

## 2026-10-16 (soir) — LES INTÉRIEURS, LOT 1 : LA COQUE DE L'ÉTROITE DANS LE JEU (zone « home »)

Guillaume, après la pièce témoin : « Le style me va : lance le lot 1, la coque de la maison étroite dans le jeu. » **Supabase : rien** (aucun état
nouveau : la maison et l'étage se lisent dans la position, le mobilier de départ est fixe). **Ce qui change pour les joueurs** : devant SA porte,
une étroite (parcelles 0, 1, 2, 8 à 11 — les trois premiers joueurs) dit « E : entrer chez soi » ; on dort désormais au LIT (les autres largeurs
gardent le sommeil à la porte jusqu'à leurs plans, lot 7). Devant la porte d'un autre, rien ne change (les visites : lot 4).
- **Le plan** (`maison.js`, pur) : trois niveaux de 5 × 7 cases. RDC entrée, séjour, cuisine (tomettes, faïence, deux fenêtres côté jardin),
  placard sous l'escalier ; étage palier, bains (cabochons), dressing, chambre (le lit) ; combles sous le rampant, trémie à garde-corps. La porte
  et les fenêtres côté rue sont LUES sur la façade du modèle (N1 et N2 diffèrent ; la façade change avec R).
- **Une seule carte pour toutes les maisons** : un emplacement par PARCELLE (8 cases), un niveau tous les 12 cases ; maison et étage se déduisent
  de (x, y). Aucun champ de plus sur le réseau (§3).
- **La collision** se mesure rectangle contre rectangle, la semelle entière (cloisons de 12 cm, corps de 57 cm : §4, la semelle aux coins).
  **Aide de porte** (vue en jeu : on butait à 1 cm de l'axe d'une porte de 95 cm) : un pas bloqué glisse vers l'ouverture à moins de 30 cm.
- **L'escalier** : volées droites superposées le long du mur ouest. À l'étage, la même emprise porte l'arrivée de la volée du bas et le départ de
  celle du haut — « une case à deux sols » (§4) : entré par le sud on monte, par le nord on descend (`homeStairStep`). La volée du haut s'efface
  à 30 % quand on se tient derrière elle (vu en jeu : sur le palier, le joueur disparaissait sous son haut).
- **Les murs, façon Sims** (décidé en le voyant au banc) : seuls restent PLEINS le mur du fond de la maison et celui de la pièce où l'on est ; les
  autres faces descendent à 35 cm, en fondu — on voit tout l'étage et qui s'y trouve. Murs latéraux et façade toujours coupés.
- **Le dessin** (`maisonArt.js`) : sols et faces CUITS une fois (13 canevas), la liste triée d'un niveau (`homeDrawItems`) est la même pour le jeu et
  le banc. Grain de 32 px par case, posé aux crans **2 et 4 seulement** (3 → 4, 5 → 4, 1 → 2) ; l'origine cuite est sur une case entière
  (`HOME_OX` 1,6) — sinon 57,6 px au cran 4.
- **La lumière** : le soleil entre par les fenêtres de la façade (le cisaillement d'`ombres.js`, borné aux murs — vu en jeu : la tache passait le mur
  est) ; la nuit, l'ampoule nue de la pièce où quelqu'un se tient s'allume (couche de lumière de la ville, `lumiere.js`) ; les vitres du fond
  prennent le ciel de l'heure. Le dormeur est dans son lit (la tête sur l'oreiller), les « Zzz » de sa façade s'allument comme avant.
- **Pas de carte dedans** (M, le bouton, le tactile) : « La carte se lit dehors ».
- **Vérifié** : `verify-maison` 62/62 (façades, calage, pièces atteignables, escalier, 360 000 pas au hasard sans traverser une cloison ni
  rester coincé) ; `render-maison` (coque N1/N2, témoin) ; **en jeu** (Chromium, cran 4) : entrer, monter, chambre, dormir, se réveiller, combles,
  redescendre, sortir — au clavier ; 14 h et 22 h ; 0,8 ms par image (p50), 1,1 ms (p95) ; **à deux clients** : chacun entre chez lui, l'autre le
  voit en zone « home », la porte d'autrui ne s'ouvre pas ; aucune erreur. **Pas vu** : iPad, le tactile dedans, la touche R depuis l'intérieur.
- **Retouche du même soir (Guillaume : « il faut une vraie idée de profondeur, perspective plus lisible entre les murs et le sol, là c'est un peu
  à plat »)** : les murs LATÉRAUX s'évasent comme les verticales d'une caméra centrée (`HOME_FLARE` 0,11 × distance au centre × hauteur) — leur face
  intérieure se voit (papier, lambris, plinthe le long du sol), le mur du fond s'élargit vers le haut pour les rejoindre, des piliers aux coins de
  la façade : une boîte ouverte sur l'avant. Évasés, ils tombent HORS du sol à l'écran et ne cachent rien ; sol, collision, meubles et
  personnages inchangés. Plus une ombre de 10 px au pied des faces, 7 px le long des murs latéraux, le fond un peu plus sombre. `HOME_OX` 1,6 → 2,0
  (marge des murs évasés, l'origine cuite reste sur une case entière). `verify-maison` 62/62 ; **vu au banc seulement, pas en jeu**.
- **Pas fait** : le contrat de la pièce (lot 2 : poser, tourner, ranger, papier et sols au choix), les fenêtres de la ville qui s'allumeraient
  quand le propriétaire est chez lui la nuit, les autres largeurs (lot 7).

## 2026-10-16 (suite) — LES INTÉRIEURS DES MAISONS : LE CADRAGE, LE STUDIO BLENDER, LA PIÈCE TÉMOIN (lot 0, à juger ; rien dans le jeu)

Guillaume : « designer l'intérieur des maisons. accès règlementé […] très poussé. Je veux des plans cohérents avec la taille des maisons. et une ambiance
personnalisable. il faudra pouvoir commander des meubles, des décos, acheter ou troquer des objets de décoration rares […] HAUT niveau de détail ».
Huit décisions de forme posées et tranchées le jour même : **`docs/PROJETS.md` §6** (fabrication, taille, argent, visites, commandes, rares, état de départ,
Codex). **Supabase : rien.** **Le jeu ne change pas** : aucun fichier chargé par le jeu n'est modifié ; `maisonArt.js` est neuf et seul son banc l'importe.
- **L'échelle, mesurée sur les façades** : 1 case = 1,183 m (la porte de 2,04 m) ; les trois premiers joueurs ont des ÉTROITES (6,4 et 7 m de façade) —
  plan proposé : 5 × 7 cases par niveau, trois niveaux (RDC entrée-séjour-cuisine, étage chambre-bains-dressing, combles).
- **Le studio** (`tools/blender/studio.py`) : Blender n'est qu'un moteur de rendu, chaque meuble est une FONCTION Python (`meubles.py`), seuls des PNG
  sortent — la leçon du 481 (le glTF du bureau du maire jamais regardé). **La projection du jeu, mesurée** : caméra orthographique à 45°,
  `pixel_aspect_x = √2` → un cube d'une case = 32 px de large, de dessus et de face. Quatre paliers de lumière + un reflet, ombres froides, contour
  d'un pixel par coque inversée. **Trois pièges trouvés en le montant** (commentés dans `studio.py`) : la coque du contour portait ombre au meuble
  entier (tout sortait au palier d'ombre) ; le soleil se calibre contre la diffuse BLANCHE de la rampe (3,2, pas 4) ; des paliers écrits en linéaire
  n'assombrissent la face que de 7 % à l'écran — ils s'écrivent en valeur perçue.
- **Les meubles** (21 avec variantes, 36 images) : canapé, fauteuil club, table basse, kilim, bibliothèque, lampadaire, poêle à bois allumé, plante morte,
  figuier lyre, guéridon et sa lampe, portemanteau, lit, tableau provisoire, escalier droit. Rendus en ligne de commande, **identiques au pixel** au rendu en
  direct (`Blender -b -P tools/blender/rendre_meubles.py`, 19 s).
- **Les murs et les sols au canevas** (`maisonArt.js`, `fillRect` seul, hasard tiré d'un hachage) : parquet à l'anglaise (4 essences), carreaux de ciment
  (rosace à quatre carreaux), papiers peints (fleurs, rayures, vert anglais, toile bleue), lambris à panneaux, cimaise, corniche, porte entrouverte, arases,
  flaque de soleil, ombre de contact.
- **La pièce témoin** (`tools/render-maison.mjs` → `tools/out/maison-temoin-planche.png`, et `maison-mobilier.png`) : le RDC d'une étroite en quatre états —
  départ (vide, plante morte), ambiance A de jour, A de nuit (lampes, poêle, lune), ambiance B. ⚠️ **Mesuré en l'écrivant : une cloison nord-sud de 2,50 m
  cache sa propre porte** (68 px de mur pour 26 px de porte) — les murs latéraux et la façade sont donc COUPÉS À 35 CM, le mur du fond reste plein.
- **Pas fait** : rien dans le jeu (lot 1) ; la cuisine, l'étage, les combles ; les tableaux Gemini ; le contre-jour dynamique (couper le mur qui cache le
  joueur) ; la nuit du banc est un passage sur les pixels, celle du jeu passera par `lumiere.js`. **Pas vu** : à l'écran du jeu, sur iPad.

## 2026-10-15 (suite) — LE PARK : LE SAUT CHARGÉ, LES FIGURES AVANCÉES, LES SPINS ET LE HANDPLANT DES ROLLERS

Guillaume : « ajouter des figures au skateboard / BMX, plus on maintient longtemps plus le saut est haut, et ajouter possibilité de figures plus avancées et
impressionnantes. Aussi à rollers, rendre possible les handstand sur les bords des rampes, et les spins comme au patinage. Ajouter des options en gros. »
Les questions de forme lui ont été posées ; sans réponse (« tu peux poursuivre si tu veux »), les options recommandées ont été prises — **à confirmer en jeu** :
la flèche choisit la variante, le même appui prolonge ; le handplant au coping, G tenu ; les spins au sol et en l'air. **Supabase : rien** (le paquet de
position porte déjà le nom et l'âge d'une figure ; la pirouette et le handplant s'y ajoutent en quelques nombres, sans un message de plus, §3).
- **Le saut chargé** (`monture.js`, « LE SAUT CHARGÉ », `ollieV`) : la charge se remplit en 0,8 à 1 s (0,26 à 0,36 avant) et monte jusqu'à ~1 m (le BMX
  1,13 m, mesuré) ; la courbe est douce au départ — 0,3 s de charge donnent l'ollie d'avant (61 cm) : le geste appris ne rapetisse pas. Les genoux plient
  jusqu'à quatre pixels. La sortie de glisse d'un saut garde sa hauteur d'avant (`grindPop`).
- **Les variantes et les prolongations** (`TRICK_SETS`, « LES FIGURES, PAR MONTURE ») : V ou G seuls gardent les figures d'avant ; ←/→ ou ↑/↓ enfoncée EN
  L'AIR juste avant la touche choisit la variante — skate : heelflip, hardflip, 360 shove-it, bigspin (le corps fait un 180) ; BMX : no-hander, X-up, 360,
  360 tailwhip ; trottinette : heelwhip, X-up, 360, 360 tailwhip ; rollers : le spin, du côté de la flèche. Le même appui pendant la figure la prolonge
  (double et triple kickflip, double heelflip, 540 shove-it, double barspin, double tailwhip, un demi-tour de plus au spin) s'il reste l'air de la finir —
  sinon rien, jamais une chute. ⚠️ La flèche qu'on tenait au décollage pour pousser n'est PAS une variante, et une flèche fraîche n'est un ordre de rotation
  qu'après 0,12 s (`ORDER_DELAY`) : sans ces deux règles, chaque kickflip devenait un heelflip et la flèche-variante faisait tourner le rider.
- **Les rotations du corps** (`body`, `bodyPlan`, `spinTotal`) : c'est le CAP qui tourne (la physique, la réception et le réseau le voient), et un
  spin VISE SA RÉCEPTION — le 360 du BMX lancé au quarter fait 540 (il redescend la courbe dans son sens), les rollers et le skate retombent par le bout le
  plus proche. Fini aux 4/5 à la réception, il se finit au contact (comme le plateau). ⚠️ Premier jet : un 360 de BMX en 0,85 s, son 540 au quarter en
  1,27 s pour 0,7 s d'air — il ne partait jamais ; maintenant 0,62 s (10 rad/s), les rollers 0,5 s (2 tours/s, comme sur la glace).
- **La pirouette des rollers** (au sol, V) : la vrille de la patinoire sur des roues — la même courbe (`PT.skateTrickAt`), les mêmes quatre niveaux, chaque V
  l'emballe, elle finit de face (un tour entier) ; le cap ne tourne pas (seul le dessin : `piroAngle`), ni virage, ni poussée, ni saut pendant qu'elle
  dure. Son nom s'affiche au bout (« Pirouette, 5 tours »).
- **Le handplant des rollers** (G tenu au coping, après un air de courbe : `HAND`, `handCatch`, `handExit`) : une main sur le tube, le corps renversé, tenu
  tant que G l'est (3 s au plus), puis on redescend dans la courbe à reculons en posant les roues — jamais une chute. Le dessin (`drawRollerHandplant`) :
  le même squelette posé debout, bras tendus au-delà de la tête (`armMax`), puis retourné autour du coping ; le nom monte au-dessus des bottines.
- **Le dessin des figures neuves** (`montureArt.js`) : le X-up garde les mains aux poignées pendant que le guidon tourne à ~160° (les bras se croisent) ; le
  no-hander lâche le guidon, bras grands ouverts (de profil, le bras proche part en arrière) ; la pirouette serre les pieds et lève les bras. Planche des poses :
  `app/audit-riders?k=roller|bmx|scooter|skate`.
- **L'aide « ? »** (`parkHelpRows`, FR/EN) dit les variantes, les prolongations, la pirouette et le handplant de la monture.
- **Mesuré** : `verify-monture` 50/50 (§6 le saut chargé, §9 les figures neuves, jouées) ; `verify-skatepark` 14/14 — les chutes du joueur plausible :
  naïf 1,00 → 1,10/min, appliqué 0,94 → 0,89/min (même banc relancé sur la physique d'avant) ; ⚠️ la trottinette du joueur NAÏF passe de 1,10 à 1,75
  chute/min (sous le plafond de 2,6) : ses sauts, plus hauts pour la même tenue, vont chercher les garde-corps (20 heurts « fence » contre 8). **Vu en jeu**
  (navigateur, rAF par worker) : le saut chargé à fond (0,98 m), un kickflip prolongé en double kickflip, posé ; la pirouette emballée (niveaux 0 → 2,
  « Pirouette, 5 tours ») ; le handplant au quarter nord, tenu 1,1 s puis lâché, redescendu sur les roues ; les poses à la loupe. **Pas vu** : un vrai iPad
  (les boutons du doigt et le pavé pour les variantes), deux clients (la pirouette et le handplant d'un AUTRE, relus du paquet), le son de la main posée.
- **Pas fait** : les backflips (un corps renversé qui TOURNE ne se dessine pas proprement au pixel avec cette feuille : retourné d'un bloc, oui ; en rotation
  continue, non sans une feuille de plus) ; des grabs de skate (indy, melon : sans un dessin distinct de la main sur la planche, un nom de plus serait une
  option que personne ne voit) ; le handplant sur les arêtes des caisses.

## 2026-10-15 — VALLEY TOWN FLUIDE EN ZOOM LARGE : LE SOL CUIT PAR BLOCS

Guillaume : « mon jeu est saccadé en zoom large quand j'arrive sur VT ». **Mesuré** (Mac, rAF chronométré, `app/audit-tmp?raf=real` puis l'horloge par
worker quand le volet est masqué, `__ft`) : au cran 1 la ville coûtait **15 ms de calcul par image contre 6 au cran 3** (1024 × 768), dont **11 ms dans la
seule boucle du sol** — chaque case repeinte à chaque image, ≈ 16 000 `fillRect` et 7 500 `drawImage`. Le coût suit la SURFACE vue : 15,7 ms en
1600 × 1000, et la qualité adaptative (`PERF`) aurait fini par couper ombres et reflets sur une machine plus lente. Rien d'autre ne pesait autant
(la file des décors ≈ 2 ms, les dessins triés ≈ 3,5 ms).
- **Le sol cuit par blocs** (`TOWN_GROUND` en tête de FermeGame.js, `townGroundFrame` / `townGroundBake` / `townGroundBlit` dans la boucle de rendu) : le
  décor FIXE d'une case (sol, revêtements dont le dallage HD, massifs, berge, eau cuite, falaises et leur habillage, voie, quai, caillebotis) se peint une
  fois dans des blocs d'environ 256 px d'écran au cran courant, recopiés ensuite. Le dessin d'une case est sorti de la boucle dans `paintTownGroundTile`,
  au caractère près (une seule porte ajoutée : la patinoire ne se cuit pas). La clé : le cran, la saison (les massifs), la neige au sol et le sol mouillé,
  les atlas HD du cran, l'identité du monde de saison, des sprites et de la cuisson de l'eau. Un bloc manque : le chemin LENT pour l'image entière, et la
  cuisson avance de 5 ms ; la couronne autour de la vue se cuit d'avance (un bloc par image) ; au-delà, les blocs se jettent.
- **Ce qui reste peint à chaque image** : la neige et le sol mouillé de chaque case, et les cases LENTES (`townGroundSlow`) — la patinoire, une falaise sous
  la neige (la neige du chaperon est peinte AU MILIEU du dessin fixe), une marche à altitude fractionnaire sous la pluie ou la neige.
- **L'ordre** (le piège du jour, `docs/PIEGES.md`) : une case haute qui recouvre une case basse déjà mouillée est RE-COPIÉE du bloc à son tour
  (`townGroundReblit`, colonne par colonne : `gDyn`) ; sans pluie ni neige, rien ne se recopie.
- **Mesuré après** (cran 1) : 1600 × 1000 à la gare, **15,7 → 4,9 ms/image** (90e centile 5,3) ; au belvédère sous la pluie 11,8 → 6,6 ; sur la place
  d'hiver sous la neige, patinoire comprise, 15,3 → 8,7 ; 12 s de marche à travers la ville : **0 image lente**, pire image 15,5 ms ; **14 Mo** de blocs
  (56 blocs). L'arrivée : la 1re image de la ville reste longue (≈ 370 ms, caches froids, SOUS LE NOIR — déjà noté au journal de la neige), puis une
  dizaine d'images à ~25 ms le temps de cuire la vue, pendant le fondu d'entrée.
- **Comparé au pixel** (temps figé, `Math.random` rejoué, une image rapide puis une lente, `window.__arcardiGround.off = true` ; falsifié par une tache
  dans un bloc : 1 517 pixels vus) : **0 pixel différent sur le sol**, au clair (gare, place, lac, passe, étang, belvédère, église, tribunal), sous la
  pluie, sous 12 cm de neige avec la patinoire, crans 1 à 5. Restent, au clair, des points isolés en diagonale au bord des OMBRES DU SOLEIL (20 à 25 px,
  et ±1 sur des voiles translucides de murs) : 0 sans les ombres (palier 1), indiscernables à la loupe ×8 — la rastérisation des ombres en biais, pas le sol.
- **Pas vu** : l'écran de Guillaume, un iPad (mémoire : 14 Mo de plus de canevas), deux clients, la nuit. **Pas fait** : cuire les blocs pendant le fondu de
  sortie (comme `prewarmTownSnow`) ; raccourcir la 1re image de la ville. **Supabase : rien.**

## 2026-10-14 — LE PARK : LE « ? » DES COMMANDES, L'ÉCHANGE À LA CABANE, L'ENTRÉE DU U, ET LES MONTURES REDESSINÉES

Guillaume : « les commandes pour les figures doivent être accessibles, bouton interactif discret mais visible, petit » ; « le skateboard plus beau, le BMX plus
réaliste », « les rollers aussi » ; « louer autre chose après avoir loué un skate » ; « accès à la grande rampe impossible ». Décidé avec lui : le « ? » de la
patinoire ; l'échange qui fait payer l'écart ; des rollers AGRESSIFS (inline) ; une pente pour entrer dans le U. **Supabase : rien** (un champ de plus dans le sac
JSON, `inv.ridePaid`, déclaré dans `normalizeFarmer`).
- **La grande rampe** (le U de la mini-rampe) : le bout sud de son plat était une MARCHE de 14 cm — sondé à la vraie physique, skate, rollers et trottinette y
  rebondissaient, seul le BMX passait ; on n'entrait que d'un ollie ou par une plateforme. Une pente de 0,7 case (`addWedge`, skatepark.js), arrondie AUX DEUX
  BOUTS (`top`) : sans arrondi en haut, sa cassure faisait décoller qui la montait à fond. Les quatre montures y entrent et pompent d'une courbe à l'autre.
- **Le « ? » du park** (`SkateHelp.js`, le rond de la patinoire) : dans le park et autour, ou monté ; sa fiche dit les commandes de la monture MONTÉE, sinon
  louée — figures sous leur nom, combinées (« V puis G »), glisses de la monture (`MO.grindStyles`, et `MO.grindLabel`, la règle des pegs écrite une fois), l'entrée
  du U. Au doigt elle nomme les BOUTONS, et monté le rond passe au-dessus des boutons de la monture, la fiche en haut au milieu. Les deux lignes d'aide du bas,
  en monture, disparaissent (le rond est à leur place).
- **L'échange** (`E.resolveRentRide`, `E.rideSwapPrice`) : pendant le bail, la cabane change de monture ou de couleur ; le temps restant continue ; on ne paie
  que ce qui dépasse ce que le bail a déjà coûté (`ridePaid`) — BMX → trottinette → BMX ne repaie pas la montée. Le panneau affiche le coût par monture
  (« incluse », « +30 or »), le toast dit l'échange.
- **La planche** (`drawBoard`) : deux plans — le grip, et au ras du sol les trucks d'acier et les roues crème aux essieux (le vide entre eux) ; la tranche dans la
  couleur louée et l'arête claire décidées AU PIXEL (le voisin du dessous ou de droite hors de la planche) — à la bande de 3,5 cm du premier jet, la rangée
  colorée tombait hors de la planche selon l'alignement ; nose et tail relevés ; à l'envers, le dessous peint, ses trucks et ses roues.
- **Le BMX** (`drawBmx`) : pneus épais à crampons (un tore : deux pixels de face), jante et moyeu (le jour des rayons entre eux — peints, la roue devenait un
  disque), cadre en tubes ombrés, selle basse, fourche qui encadre le pneu, guidon à deux montants et barre transversale, pegs, plateau, chaîne et manivelles
  qui tournent avec les pieds (`R.crank`).
- **Les rollers** (`drawRollers`) : bottine rigide dans la couleur louée, manchette noire et boucle, peinte juste après SA jambe (`o.boot`, le squelette) ; soul
  plate et H-block ; deux grandes roues claires, deux petites sombres au milieu (l'anti-rocker). L'aperçu du panneau suit.
**Vu en jeu** (un client, `app/audit-tmp`) : la location d'un skate puis l'échange pour un BMX bleu (−30 or, temps conservé, toast) ; le BMX qui entre dans le U
par la pente ; le « ? » ouvert en roulant (clavier) et au doigt (événement simulé : rond au-dessus des boutons, fiche en haut) ; la planche, le BMX et les rollers
à la loupe. **Pas vu** : le « ? » de la patinoire (même chemin, l'hiver n'est pas forçable au menu dev) ; un vrai iPad ; deux clients (l'échange ne touche pas
au paquet de position). Bancs : `verify-monture` 29/29, `render-skatepark` 23/23, `verify-skatepark` 14/14, `render-patin` 4/4, `verify-patin` 82/82,
`verify-syntax`, `verify-strings`, `verify-scope`, `verify-docs`.

## 2026-10-13 (nuit) — LE PARK : PLUS PERSONNE NE PASSE SOUS LES LATTES DE LA PAROI

Le défaut laissé par la livraison du soir (« sur la paroi du quarter, le bas du corps du rider passe SOUS les tranches de bois »). **Supabase : rien.**
**La cause** : le relief est dessiné en tranches d'un quart de case de sol, et chacune se triait D'UN BLOC à sa fin de rangée — elle passait tout entière devant
qui s'y tenait, y compris le bois situé DERRIÈRE lui (plus au nord). Sur le plat, ce bois est sous les pieds ; sur une paroi qui monte vers le nord, un quart de
case de sol fait jusqu'à un mètre de paroi à l'écran. Des tranches plus fines n'y suffisent pas : en haut d'une courbe, une seule rangée de sol porte des
pixels de paroi sur toute sa hauteur.
**La parade** (`parkDrawPieces`, skateparkArt.js) : chaque personnage posé sur le park est une COUPE (sa clé de tri, la colonne de ses pieds). Une tranche qui
en contient une se dessine en entier juste AVANT lui ; juste après, on redessine, dans une fenêtre de ±24 px autour de lui, les seuls pixels dont la rangée de
sol est DEVANT sa clé — la profondeur de chaque pixel est gardée de la cuisson. L'atlas n'est pas retouché (le soleil et le chantier y écrivent), et une
tranche où personne ne se tient garde son tri d'avant. Les tranches se poussent désormais en dernier, juste avant le tri (FermeGame.js, `parkStripQ`) : on ne
connaît les coupes qu'une fois tout le monde dans la file.
**La monture** (`rideReach`, montureArt.js) : un rider se trie au bout SUD de ce qui le porte, et pas à ses pieds — trié à ses pieds, son corps sortait de la
paroi mais la roue arrière du BMX (plus au sud, plus bas à l'écran) passait sous les lattes qui la portent. La borne est celle de la COLLISION
(`MO.RIDE_HALF`, `SP.RIDE_DECK_R`), plus la hauteur des roues le long de la normale sur une paroi raide : la collision tient la monture loin de tout tube,
donc une lisse qu'on longe reste devant. Un seul prédicat dit « monté » pour le dessin et le tri (`rideFieldsOf`).
**Vu en jeu** (harnais `app/audit-tmp`, zoom 3, midi) : pellicules d'un BMX qui monte le quarter, décolle, fait son demi-tour seul et redescend de face ; d'un
BMX qui recule faute d'élan ; des rollers (foulée, bras en balancier) jusqu'au coping ; d'une trottinette en vol et en redescente — corps, jambes, roues et
platines entiers sur toutes les images. Temps d'image en roulant : 3,9 ms (médiane), 5,0 ms (99e centile) — 3,7 / 4,5 la veille, dans d'autres conditions.
**Repéré, pas corrigé** : tout en haut de la paroi, la trottinette couchée sur le bois pointe sa potence VERS le bas de l'écran (sa normale regarde le sud) pendant
que le corps reste droit — les mains quittent le guidon une image ou deux.
Bancs : `render-skatepark` 23/23 (16 contrôles neufs : treize points critiques à pied, le BMX qui monte et qui redescend ; le tri d'avant cachait 44 px de
corps, et 16 px de roue triée à ses seuls pieds), `verify-monture` 29/29, `verify-skatepark` 14/14, `verify-syntax`, `verify-scope`.

## 2026-10-13 (soir) — LE SKATEPARK : LES CHUTES RARES, LES COMMANDES DITES (CLAVIER ET DOIGT), LES ROLLERS SUR LE SQUELETTE

Guillaume : « le rendu final devra être fluide, les échecs rares » (les CHUTES en jeu, précisé ensuite) ; « le but est une fluidité et un côté fun pour le
joueur » ; les commandes tactiles « à toi de proposer, mais ce doit être indiqué — tout comme les commandes doivent être indiquées discrètement sur clavier ».
Le test iPad est REPORTÉ (Xcode à mettre à jour sur son Mac). **Supabase : rien.**

**Mesurer d'abord.** Une sonde de « joueur plausible » (il vise les modules et les lignes, pousse, saute, lance une figure dans un air sur deux) tombait
**6 à 10 fois par minute**, sur les quatre montures. Trois causes (en-tête « LES CHUTES RARES » de `monture.js`) :
- **la rotation en l'air sans le vouloir** (3-4/min) : gauche/droite FAISAIENT tourner — qui roulait vers l'est en tenant → et sautait tournait de ~270°.
  → En l'air, la flèche VISE UN CAP (on tourne vers elle, on s'y arrête) ; la flèche tenue au décollage n'est pas un ordre ; sans ordre, la monture
  **s'aligne sur sa réception** (`predictLanding`, une balistique au 1/60 s) — le demi-tour du BMX et de la trottinette au quarter se fait SEUL (décision de
  Guillaume), étalé sur tout le vol ; un 180 voulu : l'opposé ; un 360 : le tour des flèches. Le compteur « 180 » ne compte que les rotations voulues ;
- **la figure pas finie** (2-3,7/min) → elle se PRESSE pour tenir dans l'air restant (jusqu'à ×1,8), ne part pas s'il n'y a plus le temps, se rattrape
  finie aux 4/5 ; un appui trop tôt (Espace puis V tout de suite) est GARDÉ 0,22 s au lieu d'être perdu ; une figure finie n'empêche plus l'accroche d'un rail ;
- **les chocs** (3-4/min) → on LONGE un flanc ou une barrière (sa normale est SONDÉE : seize pas d'essai autour du rider, `wallNormal`) ; on ne tombe que de
  face et à fond (5,6 c/s dans le mur au sol, 4,4 en l'air) ; le rail frôlé par-dessous se passe (une fois par saut), la caisse presque atteinte se monte.
Et la réception de travers ou dure, jusqu'à 0,45 rad de plus, se RATTRAPE (le cap se remet dans la trajectoire, on perd de la vitesse, genoux pliés) ;
l'angle ne se juge plus sous 1,2 c/s ; qui roulait déjà en arrière y retombe ; descendu d'une glisse calée, on pose le pied ; la chute dure 1,1 s (1,4).
**Après : 0,2 (rollers) à 1,5 (BMX) chute/min**, presque toutes des chocs de face à fond que le bot voit trop tard. Le banc les compte (`verify-skatepark`).
⚠️ Le fuzz a trouvé deux défauts au passage : l'aide « rail frôlé » réappliquée à chaque pas faisait PLANER un rider le long du tube (gardée à une fois par
saut, en le traversant) ; `alignedRail` exemptait TOUT un rail coudé dès qu'on était au bout d'UN de ses segments (au coude de la funbox, une planche
sautant sur place entrait de 8 cm dans le tube) — contacts résiduels 3 → 1.
**La fluidité** : le cap DESSINÉ (`thV`) suit le cap tant qu'il tourne et rattrape en quelques images ce qui claque (l'accroche, la réception rattrapée, le
mur longé) ; la cadence d'une figure pressée voyage avec elle (`rd[8]`), sinon l'autre joueur la verrait au ralenti. Mesuré sur Mac M4, un skate qui roule
dans le park à zoom 3 : 3,7 ms par image (médiane), 4,5 au 99e centile.
**Les commandes dites.** Au clavier, en monture, la ligne d'aide du bas (`.ferme-help`) donne SES touches, et les figures y portent le nom de celles de la
monture louée ; une invite « F : monter sur le skate » dit qu'on peut monter (`parkMountReady`, un seul prédicat pour F et l'invite). Au doigt : SAUTER
(grand, rond, tenir pour charger), deux FIGURES nommées (« Kickflip », « Barspin »…), POMPER, FREINER, DESCENDRE — chacun écrit, tenu dans `keysRef`
comme le clavier (la poussée sur `ShiftRight` : `ShiftLeft` porte la course en bascule) ; le bouton d'action allumé « monter sur le skate » remonte.
**Les rollers sur le squelette** (`drawRollers`, montureArt.js) : ils quittent le corps du patineur (`drawSkate`, ses jambes en moitiés déplacées en bloc) —
pieds posés en 3D et projetés, foulée en V (la jambe qui pousse TENDUE, le bras opposé qui balance), chasse-neige au frein, pieds joints en l'air ; platines
et roues à la convention de la feuille (projetées, elles faisaient des échasses de face). La patinoire n'a pas bougé (`render-patin` 4/4).
**Vu** : en vrai navigateur, la planche des poses des rollers ; en jeu, une pellicule d'un skate (poussée, charge, kickflip, réception, son nom) et d'un BMX
au quarter (le demi-tour seul) ; le parcours tactile complet en événements simulés (charger, sauter, kickflip, descendre, remonter par le bouton d'action).
**Pas vu** : un vrai iPad ; les rollers et la trottinette en mouvement en jeu ; les sons. **Défaut repéré, pas corrigé** : sur la paroi du quarter, le bas
du corps du rider passe SOUS les tranches de bois (pellicule du BMX, en montant et en redescendant) — corrigé la nuit même (entrée au-dessus). Bancs : `verify-monture` 29/29, `verify-skatepark` 14/14.

## 2026-10-13 — LE SKATEPARK SANS TROU DE COLLISION, ET LES RIDERS SUR UN SQUELETTE

Guillaume : « bien tester le skatepark de manière poussée — marche, skate, rollers, BMX — tout doit être assuré sans bug de collision, aucun ; un rendu ultra propre » ;
puis « l'animation doit être ULTRA précise anatomiquement, pas avec des membres désarticulés — et les autres véhicules aussi ».

**La méthode : jouer au hasard.** Une sonde de fuzz a fait rouler les quatre montures des milliers de sessions (ordres, poussée, sauts, figures tirés au hasard,
partout sur le dallage) et marcher un piéton, avec des invariants stricts. Elle est devenue un banc (`tools/verify-skatepark.mjs`, graine fixe). Ce qu'elle a trouvé :
- **on sortait du park** (243 / 3 000 sessions) : le bout nord de la mini-rampe n'avait aucun garde-corps (le U s'ouvrait sur l'allée de terre), et l'escalier de la
  galerie se descendait en roulant. → un garde-corps qui ÉPOUSE le U (segments sur le profil, poteaux au pied des courbes et au milieu du plat), une main courante à
  l'ouest de l'escalier de la mini, et l'AIRE DE ROULAGE (`inRideArea`) : le dallage ; on y bute à la porte de l'est et en haut de l'escalier du nord (`rideOpeningAt`) ;
- **des montées « téléportées »** (96) : abordé de côté, un module « se dérobait » pour le test de décollage (sa pente lue le long du cap), et la réception posait le
  rider sur le flanc, jusqu'à 75 cm plus haut ; pire, collé au pied du quarter (1,37 m), un ollie le posait SUR la plateforme (le test « mur ou réception ? » exigeait
  qu'on vole déjà au-dessus de son ancien sol — faux au premier pas). → le décollage exige une surface d'arrivée qui n'est pas au-dessus de nous ; un flanc se lit
  comme une DISCONTINUITÉ (la hauteur monte plus que la pente ne l'explique) ;
- **des corps dans les tubes** : la monture ne testait que la traversée de l'axe d'un tube par les pieds ; le piéton, quatre coins d'une semelle plus large que le
  tube. → une EMPRISE : le rider a un torse (cylindre, des chevilles aux épaules) et un véhicule orienté le long du cap, couché sur la pente comme le dessin le pose,
  à sa hauteur (la planche 11 cm, le BMX ses roues) — `SP.rideClear` ; le piéton, sa semelle entière — `SP.fenceNear`, `walkFenceStep` (y compris dans la trappe de
  dégagement : on s'éloigne d'un tube, on ne le traverse plus). Le jeu est CONTINU (le plus grand des écarts, à plat et en hauteur) : binaire, il sautait de +∞ à −8 cm
  et la règle « pas plus près qu'avant » ne voyait pas le saut ;
- et, une à une : la rotation (un pivot qui tournait la planche dans la barrière), les flancs à côté du corps (`sideWall` : on frotte le long du bout de la caisse,
  on ne s'y enfonce plus), la chute qui retombait à travers un rail (on glisse de son côté), le rebond en l'air qui se rejouait sans fin au-dessus d'un tube
  (un second heurt d'affilée est la chute), les copings qui couraient jusque dans le poteau qui les termine (`GRIND_END`), la sortie de glisse le nez dans la
  main courante (on cale), la planche reposée dans la barrière à la fin d'une chute ; on ne monte que sur le dallage, on ne descend que là où l'on tient debout.
- ⚠️ Le prix connu : un ollie DANS L'AXE d'un rail peut toucher son bout de quelques centimètres en montant (`alignedRail` : sinon plus aucun ollie aligné n'atteignait
  le rail plat). Le banc le compte (3 en 800 sessions) sous un plafond.

**Les riders.** La planche des poses (trois montures × huit caps × chaque pose, VRAI navigateur : `app/audit-riders`, jetable) montrait des membres déplacés en bloc —
deux colonnes de jambes séparées jusqu'à la ceinture, la jambe qui pousse en « L », des manches flottant à un pixel du buste, un trou dans le buste du cycliste de profil,
un BMX qui « pédalait » pieds immobiles, des guidons à hauteur d'épaule (les mains invisibles). `drawRiderBody` est réécrit en SQUELETTE : hanches et épaules fixes sur le
corps, chaque membre la tranche de la feuille étirée rangée par rangée le long de son os (la chaussure garde ses rangées) ; accroupi, de profil le bassin recule et le
genou avance, de face les genoux s'ouvrent ; le BMX pédale (manivelles en opposition), tient son guidon des deux mains de profil (le bras lointain derrière le buste),
penché ; au saut, les pieds restent sur la planche et l'on ne lâche pas un guidon ; les guidons sont à la taille des personnages (trapus : tête de 10 px sur 24).
**Pas fait** : les rollers (`drawSkate`, partagé avec la patinoire) ; les poses en jeu, en mouvement.

## 2026-10-12 (soir) — LE MENU DEV : TESTER LE PARK, LE CHANTIER ET LA QUALITÉ, ET REVENIR À LA ROTATION NORMALE

Demande de Guillaume : « assure-toi que le menu dev est bon pour tester les derniers ajouts et revenir à la rotation normale ». **Supabase : rien** (aucune migration : `forcedWorld`,
`forcedWeather`, `forcedSeason` et `forcedSeasonP` existaient déjà dans l'état persisté ; `devReset` est un type de requête de plus, arbitré par l'hôte comme `devSky`). Quatre défauts, tous
**vus en jeu** avant d'être corrigés :
- **« Park chez moi » décoché, debout dans le park, faisait TOMBER le testeur** : le printemps garde la patinoire jusqu'au chantier de 14 h (`placeStateAt`), donc la place « normale » d'AUJOURD'HUI
  est la patinoire — de la glace sous ses pieds, sans patins : chute deux secondes plus tard, 30 s à 2 min de repos forcé, jeté sur la berge. Même chute en arrêtant le chantier, en lançant un
  chantier (la glace tient jusqu'au bout), en rendant la saison réelle ; et l'arrêt « le skatepark » arrivait sur la glace quand le park n'était pas posé.
  → `PARK_DEV.settle` (4 s de veille, armé par chaque geste du menu qui peut changer la place) + `parkDevSettleTick` (boucle de la ville) : sur la glace et sans patins, le testeur est posé dans
  l'allée de l'est (`parkEastLaneSpot`, le même point que le téléport) avec un message ; l'arrêt « skatepark » pose le park s'il n'y est pas. ⚠️ DEV SEULEMENT : le jeu ne reloge personne quand la vraie
  horloge change la place (voir « Pas fait »).
- **Aucun retour d'un clic** : une douzaine de boutons forcent quelque chose, dans quatre sections. → section **« Rotation normale » en tête** : la liste de ce qui est forcé (relit les états des boutons « on »)
  et **« Tout remettre en rotation normale »** (`devBackToNormal` : neige, étang, lac, park, monture, chantier d'essai, palier de qualité chez soi ; `devReset` pour la terre, la saison, son avancée et la météo,
  un état, une persistance, une ligne de chat). Désactivé quand rien n'est forcé. Ne touche ni au dallage civique ni aux petits personnages (des essais d'apparence, pas le cours du monde).
- **La saison et son avancée forcées étaient persistées pour tous, sans rappel** (seule la terre avait son bandeau, 392) : le bandeau du bas les nomme aussi.
- **Un chantier d'essai fini disait « la place suit sa saison »** alors qu'il tenait encore la place (park ou place vide) : l'aide a quatre états (en cours, fini mais gardé, park chez moi, saison). La section dit aussi ce
  que la rotation donne MAINTENANT (`placeNaturalNow`) : un « Printemps » forcé ne pose pas le park avant 14 h, le jour du changement de saison — c'est « Park chez moi » qui le pose.
- **Neuf** : la section **« Qualité adaptative »** (`perfDevSet` : un palier figé 0, 1 ou 2 pour voir ce que verrait la machine de l'amie, « Mesure » rend la main, le compteur de `?perf=1`).
**Vu en jeu** (un client, puis deux clients au harnais `app/audit-duo`) : chaque défaut reproduit puis corrigé (chute à ~2 s sans la veille, aucune blessure avec) ; BMX d'essai monté après le téléport ; l'invité qui force la saison,
l'avance et la terre puis demande « tout remettre » : le bandeau et la liste suivent chez les deux, une ligne de chat ; les paliers de qualité appliqués et rendus ; le chalet du lac visible en hiver, absent en été depuis l'arrêt
« le fleuve et le ponton » ; le menu EN À L'ÉCRAN (page jetable passant `lang="en"`, supprimée) : liste, aides, bandeau, retour. Bancs : `verify-strings` 1333 clés, `verify-syntax`, `verify-scope`, `verify-duo` 23/23, `verify-jalons` 135/135, `verify-vallee` 359/359, `verify-chantier` 23/23, `verify-monture` 24/24, `verify-pluie` 34/34,
`verify-ombres` 27/27, `verify-collision`, `verify-pont`, `verify-noms` 13/13, `render-skatepark` 7/7. **Pas vu** : un iPad, la vraie bascule de 14 h, le son (volet muet).
**Pas fait** : au VRAI chantier (14 h, pas un outil), personne n'est évacué de la glace — un patineur reste sur la patinoire fermée, un joueur sans patins qui s'y trouve tombe (décision de jeu à prendre avec Guillaume, pas un
réglage de menu) ; pas d'arrêt dédié « chalet du lac » (il est à 7 cases à l'ouest de « le fleuve et le ponton »).

## 2026-10-12 — LE CHANTIER DE LA PLACE : TROIS HEURES POUR PASSER DE LA PATINOIRE AU SKATEPARK

Demande de Guillaume : « installation pendant 3 h réelles (démontage patinoire, montage skatepark avec ouvriers en yellow vests, manutention soignée avec
soudeurs, machines). Tout ça doit être soigné. Ces ouvriers serviront ailleurs dans VT ». Tranché avec lui : le lundi du changement de saison, **14 h–17 h
heure de Paris** ; un **camion-grue**, un **chariot télescopique**, une **camionnette d'équipe** ; la glace **fond sur place** ; la place est **fermée**, on
regarde depuis l'allée. Le démontage (début de l'été) est le même film à l'envers. **Supabase : rien** — tout est une pure fonction de l'heure, chacun la
calcule seul, pas un message ne part. **Pas au public** tant que `SPK.PARK_OPEN` est faux (aucun chantier n'a lieu).
- **L'horloge et le script** (`chantier.js`, pur) : `placeStateAt` (patinoire / chantier à sa minute / park / place vide ; l'heure de Paris calculée, sans
  `Intl`) ; les phases (`PHASE`) ; un SCRIPT par ouvrier, déduit du plan du park (un module déplacé déplace ses ouvriers), lu par recherche dichotomique
  (`workerAt`) ; les chemins contournent les modules ET la barrière (deux portes : au nord pour l'équipe, à l'est pour le chariot) ; les engins
  (`machinesAt`) ; la palette des panneaux (`palletAt`) ; les primitives assez bâties pour faire de l'ombre (`primsBuiltAt`).
- **La chorégraphie** : la camionnette arrive par le boulevard, l'équipe descend ; quatre porteurs posent la barrière autour du dallage, un aller-retour à
  la palette par panneau (le tas baisse) ; le froid coupé, la glace fond, ils raclent l'eau ; la bande se démonte du nord au sud, les mâts et braseros
  partent ; le camion-grue entre EN MARCHE ARRIÈRE dans l'allée pavée de l'est, sort ses béquilles, déplie sa flèche télescopique et lève le chalet des
  patins sur son plateau ; les soudeurs, à genoux, masque baissé, soudent les cadres module par module ; le chariot (qui attendait dans l'allée, son
  conducteur à côté) entre par la porte de l'est et fait la navette du plateau au dépôt ; deux paires de porteurs posent les feuilles, vissent ; l'acier
  (copings, rails) ; le camion revient avec le conteneur de location et le dépose à la grue ; la barrière retirée, panneau par panneau jusqu'à la palette ;
  tout le monde remonte, la camionnette repart à 16 h 57.
- **Le dessin** (`chantierArt.js`) : les engins (camion-grue de 120 px, flèche en trois éléments emboîtés, vérin, moufle rayée ; chariot ; camionnette),
  la barrière (de face ; par la tranche sur toute sa longueur), la palette, les gestes des ouvriers taillés dans la feuille, la glace qui fond AU PIXEL
  (`rinkMeltCanvas` : un seuil par pixel, le bord d'abord, des langues et des îles, la glace amincie grise, la croûte au bord). Dessous, l'eau de la fonte
  est celle de la pluie (`pluie.js`, une couche à elle avec un petit atlas : `env.atlas`). Le park monte au pixel (`parkBuildAt` : charpente, puis feuille
  par feuille) et ses ombres ne viennent que des modules qui ont pris corps.
- **Le son** (`sonChantier.js`, synthétisé) : le diesel au ralenti et son régime, le bip du recul, les vérins, la soudure, la visseuse, le clang d'un
  panneau posé ; atténués par la distance au personnage.
- **Vu en jeu** (captures à chaque phase, montage et démontage, `?chantier=<min>&chantierv=0`) : la fonte, les flaques, la barrière, la palette, le chalet
  levé et posé, le conteneur déposé, les cadres et les feuilles, l'équipe à la camionnette ; 62 images/s pendant la fonte ; aucune erreur. **Pas vu** : le
  son (le volet du navigateur est muet), le chantier en temps réel du début à la fin, à deux clients, sur iPad, la nuit (le chantier est de jour).
- **Corrigé en le regardant** (premiers jets) : la glace effacée par cases (un carré intact au milieu) ; la barrière posée au milieu de l'allée de l'est, à
  travers le chalet ; le camion garé en travers ; le chariot garé SUR la glace dès la troisième minute ; une flèche en fil de trois pixels, puis peinte
  sous sa charge (« un chalet sur un bâton ») et visant droit au nord (dans la vue 3/4, le nord et le haut tombent sur le même axe : elle se peignait en
  mât — le camion se gare maintenant l'avant à l'est) ; la charge qui sautait au crochet (deux hauteurs écrites à part) ; l'eau de la fonte invisible (la
  neige marque la patinoire « sans sol » : `rinkAt` ne vaut plus au chantier) ; un chef qui traversait la barrière ; le reflet du patineur sur la glace fondue.
- **Pas fait** : l'équipe de nettoyage, le chantier de l'hiver (la patinoire montée), les autres chantiers où l'équipe resservira (voirie, façades), le
  chef qui guide aussi le conteneur ; au démontage, les raclettes balaient une place sèche (lu comme un coup de balai).

## 2026-10-11 — LE SKATEPARK DE LA PLACE (PRINTEMPS) : LE RELIEF, LA PHYSIQUE DES QUATRE MONTURES, LA CABANE DE LOCATION

Demande de Guillaume : « la physique du skatepark doit être ULTRA soignée, autant bluffé que pour la patinoire » ; skate, rollers (« comparable aux patins mais pas la même »), trottinette,
BMX ; « une idée de profondeur comparable à la patinoire, pas de la 2D » ; « anticiper la fluidité de la circulation » ; « des textures satisfaisantes ». Décidé avec lui (2026-10-11) : le park
occupe le dallage de la place **au printemps seul** (été : jeux d'eau ; automne : festival d'Halloween ; hiver : patinoire) ; modules en bois clair sur acier (modulaires, montés en 3 h par une
équipe) ; piétons admis ; montures louées sur place, on ne sort pas du park en roulant ; figures libres, sans score (un mode chronométré viendra, comme la course de la patinoire). **Supabase : rien.**
**Pas encore au public** : `SPK.PARK_OPEN = false` (le printemps garde la place vide) ; `?skatepark=1` pose le park chez soi, `?monture=skate|roller|scooter|bmx` donne une monture sans louer.
- **Le relief** (`skatepark.js`, pur) : une surface analytique continue (courbes circulaires, coin creux, tremplins à pied arrondi, boîtes, escaliers), `parkSurf` rend hauteur, pente, matière,
  abscisse curviligne. Le plan (validé sur maquette) : une BOUCLE à sens unique autour de la funbox — mini-rampe (1,2 m) au nord-ouest, galerie piétonne et drop-in au nord (escalier depuis le
  boulevard), quarter en L avec virage (1,6 m) au nord-est, funbox (0,6 m, arête d'acier, rail descendant), plan incliné à l'ouest, et deux voies street parallèles au sud (caisse de glisse ;
  rail plat dans sa propre voie). Garde-corps, barrière basse, porte à l'est vers la cabane. Lignes de glisse (`PARK_GRINDS`) DÉRIVÉES des modules (rails, arêtes, copings, virage compris).
- **Le dessin** (`skateparkArt.js`) : le relief projeté en 3/4 par un balayage « voxel » (colonne par colonne, du sud au nord : l'occultation sort seule), éclairé par la lumière peinte du projet
  (nord-ouest, BASSE — à 50° les deux parois de la mini-rampe sortaient du même ton), douze paliers, reflet de vernis. Matière : feuilles de contreplaqué aux joints décalés, rangées de vis, fil du
  bois et nœuds, traînées de gomme dans le sens où l'on roule, cire sous le coping, creux des courbes ; flancs à cadre d'acier ; cernes. Découpé en 97 tranches d'un quart de case de sol d'origine,
  triées comme la bande de la patinoire. Ombre du soleil cuite sur le bois (recuite quand il a tourné), projetée sur le dallage dans LE tampon commun ; contact sombre au pied des modules.
- **La physique** (`monture.js`, pur) : une monture va où elle POINTE (cap + vitesse le long du cap, roue qui ne glisse pas de côté) ; gravité le long de la pente ; POMPAGE au creux des courbes (le
  travail des jambes contre le poids ressenti, plafonné à 1,4 g : un équilibre s'installe au-dessus du coping) ; le DÉCOLLAGE se décide sur les VITESSES (à 240 pas/s, un seuil en position ne voyait
  pas la lèvre) ; aide du vert au coping (on retombe dans la courbe ; vers la plateforme si on la vise) ; réception jugée (angle, choc) ; skate et rollers retombent en fakie, trottinette et BMX doivent
  faire leur demi-tour en l'air. Grinds (50-50, boardslide, soul, pegs) sur rails, arêtes et copings ; figures V/G (kickflip, shove-it, varial, 360 flip ; barspin, tailwhip ; grabs) — une figure pas
  finie à la réception, c'est la chute. Poussées propres : coups de pied (skate, trottinette), foulées (rollers), pédalage (BMX).
- **Le rider** (`montureArt.js`) : véhicules en 3D couchés sur la surface (la planche s'incline dans une courbe), kickflip/shove-it/barspin/tailwhip dessinés ; corps taillé dans la feuille (skateur
  de travers, garde large, genoux, bras en balancier, poussée du pied arrière ; mains au guidon par `drawReachArm` ; rollers = `drawSkate` à roues). Noms de figures qui montent au-dessus de la tête
  (`TRICK_LABEL`, un nom propre : pas dans les traductions), étincelles des grinds, poussière des réceptions et des freins (`poussiere.js`, sols `stone`/`wood`), caméra qui suit à moitié la hauteur.
- **Les sons** (`sonPark.js`, WebAudio) : roulement (grain du bois creux ou du pavé, suit la vitesse), joints de feuille, coup de pied, pop, réception, grind, chute. **Jamais entendus** (le harnais coupe l'audio).
- **La cabane** (`parkShedSprite`, conteneur reconverti, PROVISOIRE comme le chalet) : E au comptoir, panneau (aperçu dessiné par le jeu, quatre montures, six couleurs), `rentRide` arbitré par
  l'hôte (`E.resolveRentRide`, bail `inv.rideUntil`/`inv.rideKit`, 15 min, 40 à 80 or), F dans le park pour monter et descendre, fin de location à la première réception.
- **Réseau** : `rd = [monture, cap, mode, (en l'air) z, vz, rotation, figure, âge | (en glisse) z]` + `rdc` (couleur) dans le paquet de position qui part déjà ; le récepteur reconstruit la parabole et
  la figure sur son horloge. Clé d'envoi : présence, mode, sens de rotation, figure, cap au seizième de tour.
**Vu en jeu** (un client, puis deux clients au harnais `app/audit-duo`) : le park de jour et du soir, la marche sur les plateformes et l'escalier, la poussée, un air au quarter et le retour en fakie,
un 50-50 de 6,9 m avec ses étincelles et son nom, la location d'un BMX bleu et la montée par F, l'autre joueur qui voit un skateur au sol et en l'air. **Pas vu** : les sons, un iPad (aucune commande
tactile), la nuit sous les lampadaires, les rollers et la trottinette en mouvement, un tailwhip dessiné, les autres joueurs en glisse. Bancs : `verify-monture` 24/24, `render-skatepark` 7/7.

## 2026-10-07 — LE REFLET DU PATINEUR EST LE CORPS ENTIER, COMME SUR L'ÉTANG GELÉ

Demande de Guillaume : « le même type de réflexion que sur l'étang gelé : le corps complet ». **Supabase : rien.** Le reflet de la patinoire (FermeGame.js, branche `p.skate` de `drawCharacter`, canevas de travail `SK_REFL_CV`)
s'arrêtait à 16 px, en fondu vers zéro : il se perdait aux hanches. Maintenant : patineur renversé EN ENTIER (`REFL_LEN` = 40 px : 24 de sprite + 14 de saut max), teinte d'eau de `eau.js` (`REFL_TINT`, 0,46), voile qui ne tombe qu'à 0,6
vers la tête (jamais nul), poids selon le poli (0,50 / 0,30 / 0,12 ; avant 0,34 / 0,20 / 0,08), et **rogné au rectangle arrondi de la glace** (un reflet de 24 px dépasserait la bande au sud). Pas de houle par rangée : la glace est lisse.
`verify-patin` 82/82, `verify-portee` vert. **Vu en jeu** (un client, harnais `app/audit-tmp`, hiver forcé, zoom 4) : au centre et près de la bande sud, le reflet descend sous les pieds sur toute la hauteur du corps et s'arrête à la bande.
**Pas vu** : à deux clients, la nuit, un saut, un niveau de glace usé, un iPad. ⚠️ Le reflet de la patinoire reste un second dessin du patineur (pas celui de `eau.js`) : tout nouveau choix de pose se fait dans `drawSkate`, qui sert aux deux.

## 2026-10-06 (nuit, suite) — VERDICTS DE GUILLAUME SUR LE LOT DU PATIN, ET TROIS CORRECTIFS : VRILLE QUI RALENTIT, SURFACEUSE DANS LES COINS, LAC QUI GÈLE EN LE DISANT

**Supabase : rien.** Guillaume a répondu aux questions en suspens (tout est reporté dans `docs/A-JUGER.md`, tête du fichier). Trois choses à corriger en sont sorties ; **aucune n'est vue en jeu**
(bancs seulement) :
- **La vrille ne finit plus d'un coup** (`patin.js`, `spinEase`) : l'ancienne courbe `½·smoothstep + ½·k` arrivait à la MOITIÉ de sa vitesse moyenne (2,7 tours/s au dernier niveau), puis plus rien.
  Maintenant `f = 1,3k + 0,4k² − 0,7k³` : vitesse d'arrivée nulle (décélération sur le dernier tiers), départ non nul (×1,3 la moyenne) pour que le V suivant ne retombe pas au raccord.
  `verify-patin` 82/82 (4 contrôles neufs, falsifiés contre l'ancienne courbe). ⚠️ Le saut-vrille (l'axel) partage la courbe : il ralentit aussi à l'arrivée. ⚠️ La vrille PARAÎT un peu plus courte
  (le dernier quart tourne peu) : sa durée n'a pas bougé. Interprétation à confirmer : « s'arrêter d'un coup » = la rotation qui s'arrête, pas le niveau qui retombe.
- **La surfaceuse suit les coins arrondis** (`surfaceuse.js`) : mesuré, son corps dépassait de la glace jusqu'à 1,1 case aux quatre coins (couloirs « bout à bout » sur un rectangle). Chaque couloir
  s'arrête maintenant où les quatre coins de son encombrement (`FOOT`) tiennent sur la glace (`rinkSignedDist`) ; les changements de couloir sont obliques ; la glace refaite déborde jusqu'au bord réel
  de la glace, progressivement (`exS`/`exE`). `verify-surfaceuse` 60/60 (corps entier sur la glace : −0,11 case, contre +1,14 avant — falsifié). La passe dure 32,1 s. **PAS VU en jeu** : le dessin
  de la machine n'a pas bougé, mais si « coupée » voulait dire « le sprite haut mord sur la planche dessinée devant lui », ce n'est PAS corrigé (ordre de dessin non touché).
- **Le lac du sud : un message au gel, un dégel étiré** (`neige.js` `lakeCover`, `NEIGE.LAKE_THAW`, `lakeWatchTick` dans FermeGame.js, `L.lakeFrozenToast`). `lakeCover` = `lakeCold` dont la
  DESCENTE est bornée à `LAKE_THAW` = 0,06 K par minute réelle (enveloppe sur une grille absolue de 20 min de jeu, pure fonction de l'heure) ; le gel n'est pas touché (0 lecture en retard sur 32 000).
  Mesuré (1 200 jours d'hiver) : le brut tombait à 0,65 K/min — du large pris à plus de glace en ~1,5 min, un dégel sur dix sous 1,6 min ; maintenant ≤ 0,09 K/min (**une journée de jeu pour un dégel
  complet**, ~6 min pour un petit gel). Un petit gel garde un dégel court (peu de glace à fondre) : voulu. **Le message** part chez chacun (pas d'hôte, pas un `send()` de plus : le froid se déduit)
  sur le passage « pas de glace → de la glace », où que l'on soit ; la première lecture ne dit rien (on arrive sur un lac déjà pris). Pas de message au dégel (non demandé). Contrôles : `render-glace`
  33/33 (3 neufs, falsifiés avec `LAKE_THAW` = 0,6), `verify-strings` 1 286 clés. **Pas vu en jeu** (il faut un hiver froid) ; le menu dev « ⛸️ Lac gelé » force le froid sans déclencher le message.
- Hors lot : `verify-portee` rougissait (`WeakRef` absent de sa liste de globaux, à cause du harnais `app/audit-tmp`) : ajouté, vert. `tools/.cache/patin.mjs` est réécrit par les bancs (suivi par git).

## 2026-10-06 (nuit) — iPAD À VALLEY TOWN : CE QU'ON A PU MESURER SANS iPAD, ET UNE GUIRLANDE QUI SE DESSINAIT HORS CHAMP

« S'assurer que le jeu sur iPad est possible et aussi fluide que sur ordi, sur VT. » **Supabase : rien.** ⚠️ **Pas de Xcode sur cette machine (`xcrun simctl` : introuvable) :
aucun simulateur iPad, donc aucune mesure de WebKit.** Tout ce qui suit vient du volet navigateur (Chromium, Mac M4, fenêtre 1180 × 820 = un iPad 11" en paysage, `devicePixelRatio` 2)
avec le harnais jetable `app/audit-tmp` ; la bonne séance reste celle de `docs/PROJETS.md` §3, sur un vrai iPad.
- *Le canevas ne coûte pas plus cher sur iPad qu'un Mac* : il est en pixels CSS (`canvas.width = window.innerWidth`, sans `devicePixelRatio`) — un iPad 11" dessine 0,97 Mpx, une fenêtre
  de Mac de 1500 × 900 en dessine 1,35 ; le doublement de densité est une copie du navigateur, hors de notre boucle.
- *Coût du JS par image* (somme des rappels `requestAnimationFrame` d'un tick du harnais ; ne compte PAS la rastérisation du GPU), VT, hiver, **nuit** : zoom 3 (le défaut) 5,7 ms ;
  zoom 2 7,2 ; zoom 4 4,3 ; **zoom 1 : 21,5 ms** (4× plus de cases visibles qu'au zoom 2 : budget de 16,7 ms dépassé SUR UN M4). De jour : zoom 3, 5,7 immobile / 5,8 en marchant.
  La nuit, marcher faisait des pointes (p95 10,9 ms, max 14,2) : des images qui BÂTISSENT un carreau neuf (`putImageData`) en entrant dans une zone — un coût de première visite.
- *Le volume d'appels, pas les pixels, est ce qui fera mal à WebKit* : ≈ **19 200 appels de dessin par image** (3 700 `drawImage`, 12 900 `fillRect`) à zoom 3, nuit, hiver. Échantillonnage des
  piles d'appels (⚠️ les numéros de ligne d'une pile du navigateur sont ceux du code « eval » de webpack, PAS ceux du source : on lit les NOMS de fonctions) : `drawTownFrame` 17,7 %,
  **`drawRinkGarland` 16,7 %**, la ferronnerie des volets (`Array` anonyme) 13,3 %, `drawTownGrassTile` 9,2 %, `drawTownRoadTile` 6,8 % + `gutterCourse` 4 % + `softSpill` 1 %, `blitWorld` 5 %,
  `drawChimneySmoke` 3,7 %.
- *Le correctif* : la garde des guirlandes de la patinoire (`tw.rinkGarlands`, dans `drawTownFrame`) ne regardait que la hauteur (`gy < y0 - 6 || gy > yBot + 6`) ; un fil à l'autre bout
  de la ville était redessiné en entier (branche, ampoules, nœuds : des centaines de `fillRect`) puis rogné en silence. Garde X ajoutée sur l'ÉTENDUE du fil (`max(x0,x1)/T < xL - 2 ||
  min(x0,x1)/T > xR + 3`) — ⚠️ pas sur son milieu : les fils font 22 cases (x 39,5 → 61,5), le milieu d'un fil peut être hors champ quand sa moitié se voit. Rendu identique par construction
  (seul ce que le canevas rognait est épargné ; marge de 2-3 cases pour les nœuds et les ampoules pendantes) ; vu en jeu au centre de la glace et au bord gauche (extrémité du fil encore dessinée).
  Résultat, mêmes conditions : **19 215 → 11 950 appels/image** ; zoom 3 nuit **5,7 → 4,5 ms** immobile, **6,6 → 4,7 ms** en marchant (p95 10,9 → 5,5, max 14,2 → 8,0). Le zoom 1 ne bouge pas
  (21,5 ms) : son coût est le nombre de cases.
- *Mémoire* : **905 canevas vivants, ≈ 89 Mo de pixels** en ville (825 / 50 Mo à la ferme ; 749 des 825 ont ≤ 64 × 64 px ; le plus gros fait 4,2 Mpx) ; 10 863 canevas CRÉÉS depuis le chargement
  (brassage, ramassé par le GC). Compteur : `window.__cvLog` du harnais (WeakRef sur chaque `createElement("canvas")`). Un nombre, pas un verdict : WebKit sur iPad plafonne ce total.
- *Le tactile marche à VT* (événements pointeur synthétiques `pointerType:"touch"`, pas un vrai doigt) : `touchstart` allume l'interface ; le pavé flottant porte le personnage (6 → 13,8 cases en
  1,5 s) et l'arrête au relâchement ; boutons 104 px (action contextuelle) et 72 px (🏃 🗺️ ✋ 🔍− 🔍+) ; 1180 × 820 : pavé à gauche, boutons à droite, rien ne se chevauche.
- *À 744 × 1133 (iPad mini portrait) — non corrigé, visuel* : le rang de boutons (bas à 1041) mord de 12 px sur la barre d'outils (haut à 1029) ; l'invite « E : façonner une boule de neige » passe
  SOUS les boutons ; le libellé du rond d'action est rogné (« façonner une boule de… »). Cause : `.ferme-touch-pad`/`.ferme-touch-btns` à `bottom: 92px` alors que la barre fait 72 px + 32 de marge.
  La carte « À faire » est aussi mordue à gauche par les ronds taxi/torche (à toutes les tailles, bureau compris).
- *Safari, à vérifier sur l'appareil* : `ctx.filter` n'est affecté qu'à VT pour assombrir l'arbre entamé (`che2`, ferme et ville), et à la ferme pour le loup et le zombie du lac maléfique — s'il est
  absent de WebKit, l'effet disparaît sans erreur.
**Pas vu** : Safari/WebKit réel, le coût de rastérisation, un vrai doigt (multi-touch pavé + bouton ensemble), le clavier virtuel, le réseau à deux clients, le printemps/été (hiver seulement mesuré).
**Pas fait, par ordre de gain** : cuire la chaussée (traces de roues = jusqu'à 64 `fillRect` d'un pixel PAR CASE ET PAR IMAGE, caniveau, `softSpill`) dans l'atlas existant ; la fumée des cheminées ;
la ferronnerie des volets ; plafonner le zoom 1 au tactile ; les deux réglages de mise en page ci-dessus.

## 2026-10-06 (suite) — LE MARCHÉ EN HAUT TOUTE L'ANNÉE, UNE SEULE OMBRE AU SAUT, LE LAC DU SUD (DÉJÀ GELÉ), TROIS PROJETS ÉCRITS

« Déménagement définitif du marché toutes saisons en haut, à coder ; le personnage a deux ombres, lors du saut c'est flagrant (l'ellipse et l'ombre
portée) ; le body of water du sud de VT doit pouvoir geler aussi, lors des grosses vagues de froid » + trois projets à ÉCRIRE, pas à coder (le catalogue
de la Maison Garfield, la teinte de peau et la coiffure à la création, les tests iPad). **Supabase : rien** (un calque dérivé de la carte, un détail
de dessin ; aucun état, aucun message, aucune migration). Décidé AVEC lui, par questions : « même marché, sans le froid » hors hiver (les variantes
saisonnières dessinées : un AUTRE chantier), l'ancienne place « dallage entièrement vide » (puits compris), le lac « rien : je le documente ».
- *Le marché ne revient plus* : `townWinterWorld` est devenu `townSeasonWorld(tw, winter)` (fermeEngine.js) et bâtit DEUX mondes dérivés du monde brut
  du générateur, mis en cache ensemble : **`townMarketWorld`** (les trois autres saisons : le marché de la prairie, l'ancienne place vidée, ni patinoire
  ni coin du feu) et **`townWinterWorld`** (le même, plus la patinoire, le brasero et le tas de bois du marché, les ampoules des fanions). Le monde brut
  n'est plus jamais joué (`getTownWorldCached` rend toujours l'un des deux ; ils portent `base`, `marketRect` = la prairie). ⚠️ **Le générateur n'a pas
  bougé** (graine, `TOWN_MARKET`, prestige des adresses, dallage « market ») : le champ de foire y est l'ancien marché, le calque le retire. La patinoire
  est ABSENTE de la carte hors hiver (`tw.rink` indéfini : c'est ce que le jeu lit). L'arrêt « Valley Town — marché » du menu dev vise l'allée de la
  prairie en toute saison. Le banc `verify-vallee` gagne 21 contrôles (« le marché de trois saisons ») ; `winterSkipped` devient `layerSkipped`.
- ⚠️ *PÉRIMÉ (2026-10-06 soir : voir `sunCasting` dans FermeGame.js — le corps est de nouveau levé dans le rejeu, l'ombre se décale de `skAir·(sx,sy)`, l'ellipse s'estompe)* — *Une seule ombre au saut* : `drawCharacter` posait l'ellipse de contact au sol, et `sunShadowPass` REJOUAIT le patineur levé de `skAir` px — la
  silhouette se cisaille autour de la ligne de sol, donc l'ombre portée du corps en l'air décollait, à côté de l'ellipse restée en bas. Un drapeau
  `sunCasting` (FermeGame.js, levé le temps du rejeu) dit à `drawCharacter` de ne pas lever le sprite : le corps monte, l'ombre reste au sol (la règle
  des lapins et des animaux de compagnie). Les reflets, eux, lèvent encore le corps. **Vu en jeu avant/après**, au même instant d'un saut (9 px) :
  avant, l'ellipse et la silhouette séparées ; après, une seule ombre continue.
- *Le lac du sud gèle DÉJÀ* (depuis le 2026-10-04, `lakeCold`, `lakeIceEq`, `frozenAt`) : de la rive vers le large, par vagues de froid — `render-glace`
  mesure « 12,9 % du temps d'hiver, 38 vagues en 600 jours, la plus longue 6 jours de jeu (96 min réelles) », jamais l'été ; le fleuve, lui, ne gèle pas.
  Vu en jeu avec « ⛸️ Lac gelé » (la rive prend, la neige se pose). Pour le VOIR : menu dev → « ⛸️ La rive prise », « Lac à moitié pris », « Lac gelé »,
  « ⛸️ Lac : météo » (rend la main à la météo). S'il doit geler PLUS souvent : `NEIGE.LAKE_K0` / `LAKE_K1` (neige.js), à mesurer avec `render-glace`.
- *Trois projets écrits, rien de codé* : `docs/PROJETS.md` (§1 le catalogue Garfield, §2 la création du personnage — teinte de peau et coiffure, les
  anciens ne choisissent que la teinte à leur prochaine connexion —, §3 les tests iPad, le menu dev hors périmètre, §4 les suites du marché).
- Bancs : `verify-vallee` 358/358, `verify-surfaceuse` 59/59, `verify-patin` 78/78, `verify-course` 30/30, `render-marche-hiver` 3/3, `render-patinoire` 4/4,
  `verify-taxi` 15/15, `verify-faune` 105/105, `verify-neige` 17/17, `verify-strings` 1278, `verify-collision`, `verify-compo`, `verify-docs`, bundle esbuild et
  `no-undef` propres (le seul avertissement d'esbuild est `C.G_SOIL`, ancien). Vu en jeu, un client (`app/audit-tmp`) : le marché en hiver, en été et à
  l'automne, l'ancienne place vide en été, la patinoire d'hiver, le saut. **Pas vu** : le printemps, la nuit, le jeu à deux, un iPad.
- ⚠️ **Pas fait** : la bascule de saison reste INSTANTANÉE (au passage à l'hiver, la bande et les étals peuvent apparaître sous un joueur : rien ne le
  dégage — inchangé) ; l'ombre portée d'un saut ne rétrécit pas avec la hauteur (seule l'ellipse le fait) ; le caillebotis, peint « délavé par l'hiver »,
  est sombre sur l'herbe d'été (à juger).

## 2026-10-06 — GERBES MESURÉES, FREINAGE BRUT, VRILLE QUI S'EMBALLE, AIDE « ? », GUIRLANDES REFAITES, USURE DE LA GLACE ET SURFACEUSE, CHUTE AU BORD

« Les gerbes sont trop importantes : les réduire un peu en patinant, les agrandir après l'atterrissage et à un freinage brut (nouvelle
commande) ; améliorer les guirlandes ; la vrille plus rapide quand on appuie plusieurs fois sur V ; un petit menu discret (« ? ») pour les
commandes ; plusieurs états de lissage de la piste selon l'usage, et un lissage demandé au chalet ; la location à 15 minutes, la combi
seulement sur la patinoire ; la blessure de 30 s à 2 min, et déposé au bord de la glace » (Guillaume). Décidé AVEC lui, par questions :
l'usure est PARTAGÉE et purement VISUELLE (elle ne change pas la glisse), une SURFACEUSE peinte passe sur la glace, la demande est LIBRE en
pratique normale, et pour le début d'une course la glace est toujours lissée. **Supabase : rien** (aucune migration ; `rinkIce` voyage dans
l'instantané mais n'est jamais relu au chargement). **Réseau** : un message `ice: { lv }` quand le niveau change, `ice: { lv, smooth }` au
début d'une passe, `ice: { lv: 0 }` à sa fin, `ice: { lv: 0, fast: 1 }` pour un lissage forcé ; une requête `rinkSmooth`.
- *La gerbe* (`skateTrail`, `skateBurst`, `skateStopSpray`, FermeGame.js) : le sillage normal tombe de ~62/s à ~29/s à la croisière (éclats
  d'un pixel, plus courts) ; l'atterrissage d'un saut (34 éclats) et d'un axel (56) est LA grande gerbe, avec des BOUFFÉES (`puff` : gros
  carrés de poudreuse translucides, ombre bleue dessous — du blanc d'un pixel sur la glace de jour ne se voyait pas) ; une vrille emballée
  gerbe d'autant plus. Local et décoratif, comme avant : rien ne circule de plus.
- *Le freinage brut* (**C tenue**, `TRICK.STOP_BRAKE`, patin.js) : aucun ordre écouté, la vitesse fond (de la croisière à l'arrêt en
  ~0,45 s, ~1,6 case ; le freinage à contresens garde 0,68 s / 2,2 cases), `st.hard` tant qu'on va vite → la grande gerbe en éventail ; le
  code `stop` (6) voyage dans le paquet de position, les autres voient la pose d'arrêt ET la gerbe.
- *La vrille emballée* (`TRICK.SPIN_LV`, `skateTrickBoost`) : un V PENDANT la vrille passe au niveau suivant depuis le tour où l'on est
  (`a0` : l'angle ne saute jamais) ; quatre niveaux (1,3 → 2,4 → 3,8 → 5,4 tours/s), jamais plus de trois V utiles ; un double V si rapide
  qu'il précède le départ de la vrille (elle attend 80 ms pour savoir si l'on veut l'axel) est COMPTÉ (`rq.spinN`, `force`). Une vrille
  retombe toujours sur un tour entier (`ceil(a0 + G) − a0`). Le niveau est dans le code du paquet (`spin1`…`spin3`) ; les autres relisent la
  même courbe en continuant leur dernier angle. Le toast nomme la figure (double, triple, quadruple vrille).
- *L'aide* (`SkateHelp.js`, composant à part, ~4 lectures/s) : un rond « ? » discret en bas à droite, en ville près de la patinoire ou
  chaussé ; un papier de commandes (`L.skateHelpRows`, une touche préfixée de « + » = « avec la précédente »). Le bouton refuse le focus :
  Espace (le saut) ne le rouvre pas.
- *Les guirlandes* (`drawRinkGarland`, fermeArt.js) : une BRANCHE DE SAPIN (deux pixels, aiguilles, baies), des ampoules PENDANTES de quatre
  longueurs de fil, des boules (rouge, or, bleu), un nœud rouge à chaque mât, une étoile d'or au milieu, de la neige dessus
  (`snowy`) ; allumées, un CHENILLARD (l'éclat court le long du fil). Tout par hachage déterministe, aucune horloge pour la forme.
- *L'usure de la glace* (`surfaceuse.js` pur, `rinkWearCanvas`/`drawRinkWearAt` fermeArt.js, `iceApply`/`hostIceTick` FermeGame.js) : QUATRE états
  (lisse, marquée, rayée, usée) — des calques transparents cuits une fois pour toute la patinoire, chacun CONTENANT les marques du précédent ;
  l'hôte seul compte l'usage (la vitesse de chaque patineur sur la glace, ×1,8 en figure, ×2,6 au freinage brut) et ne diffuse que le NIVEAU :
  seul à la croisière, usée en ~6,6 min ; à trois, en ~2,2 min. Un toast au niveau 3 dit où demander la surfaceuse.
- *La surfaceuse* : peinte à la main, quatre caps (profil est/ouest, face, dos), gyrophare, vapeur, phares la nuit. Garée à l'est du chalet
  (non solide quand elle roule ; garée, `RINK_SURF.parked` dit à `blockedTown` que sa place est prise). Le TRAJET est une fonction du temps
  depuis le début de la passe (`surfacerAt`, 33,7 s) : entrée par le portillon est, huit couloirs, retour — chacun la calcule seul, zéro
  position sur le réseau. La zone déjà lissée (`sweptRects`) remet la glace NEUVE au pixel près sous la lame (le tampon d'origine recoupé), pose
  un brillant d'eau fraîche qui s'estompe en 9 s, et efface les traces de lames. Demandée au comptoir du chalet (un bouton dans le panneau :
  l'état d'usure en quatre segments), arbitrée par l'hôte : refusée pendant une course, pendant une passe, loin du comptoir, glace déjà lisse.
  **Au départ d'une course** (`hostIceFast`, à la réservation et au départ) : la glace est lissée en fondu, sans machine — et on ne réserve pas
  PENDANT une passe.
- *La location* : **15 minutes** pour tout (patins, longues lames, combinaison : `SKATES_RENT_MS`). *La combinaison* ne se voit et ne joue QUE sur
  la patinoire (`skateKitHere`) : sur un étang ou un lac gelé, on ne sort que les patins (les longues lames et la couleur restent).
- *La chute sans patins* : blessure TIRÉE de 30 s à 2 min (`ICE_INJURED_MIN_MS`/`MAX`, bornée par l'hôte) ; plus de retour à la ferme : on est
  déposé au bord de la glace, hors de la piste (`skateShoreSpot` pur, `iceShoreSpot` pour la collision), et l'on y attend immobile.
  ⚠️ Une blessure refuse les NOUVELLES entrées, pas les touches déjà tenues : le joueur déposé, flèche enfoncée, retournait sur la glace et y
  restait bloqué — les touches tenues sont lâchées à la chute (vu en jeu).
- **Vu en jeu** (un client, puis deux : `app/audit-duo`) : les quatre niveaux, une passe complète à la demande d'un invité (le niveau reçu, la
  passe datée à ±16 ms chez l'hôte et l'invité, fin de passe à zéro des deux côtés), le freinage brut, la vrille emballée (niveaux 0 → 1 → 2),
  le « ? », la combinaison visible sur la patinoire et absente sur l'étang, la chute et l'atterrissage au portillon est.
- **Bancs** : `verify-patin` 78/78 (+19 : le frein, la vrille, les codes), `verify-surfaceuse` 59/59 (NEUF : seuils, trajet, COUVERTURE de toute la
  glace, calques d'usure, glace neuve au pixel, garde-fous de source, la chute), `verify-vallee` 337/337 (la location à 15 min), `verify-strings`
  1278 clés, `verify-course` 30/30, `render-patin` 4/4, `render-patinoire` 4/4, `verify-ombres` 27/27, `verify-neige` 17/17, `verify-pluie` 34/34,
  `verify-meteo` 76/76, `verify-faune` 105/105, `verify-collision`, `verify-docs`, `verify-syntax`/`-portee`/`-scope`, `no-undef` sur les cinq
  fichiers touchés. Falsifiés le jour de leur écriture : le frein affaibli, l'arrondi au tour entier, la lame trop étroite, la glace neuve sous
  la lame, le plafond de vitesse, l'atterrissage sans vérification.
- **Pas fait** : les résidents qui patinent ; les reflets des patineurs ; le son de la surfaceuse ; V, B et C au tactile (clavier
  seulement) ; la surfaceuse ne pousse personne (un patineur sur sa route la traverse). ⚠️ `app/audit-tmp`, `app/audit-duo`, `app/api/audit-cap` :
  à supprimer avant déploiement. ⚠️ Les bancs réécrivent `tools/.cache/*.mjs` (suivi par git).
- **Plus tard (décidé en passant)** : le marché d'hiver reste en haut toute l'année — FAIT le même jour (voir l'entrée ci-dessus) ; les autres
  usages de la place, aux autres saisons, restent à trouver (`docs/PROJETS.md` §4).

## 2026-10-05 (nuit, fin quater) — LE CHALET COLLÉ À LA GLACE, LA BANDE AU POINT PRÈS, LE MATÉRIEL DE PATIN, LES FIGURES, LA GERBE

« Déplace le chalet de location à côté de la patinoire ; vérifie les collisions externes qui posent problème ; rends-la plus belle ;
de petites projections de glace derrière les patins, comme sur la luge ; plusieurs patins (normal / course, longues lames, meilleur
contrôle dans les virages, un peu plus rapides) ; une combinaison plus rapide ; un choix de couleurs ; des figures en pratique libre :
sauts, vrilles, marche arrière » (Guillaume — « caveman on » : exécuté sans questions, tout est à juger). **Supabase : rien** (le
matériel et la figure voyagent dans le sac et dans le paquet de position déjà émis ; aucun message de plus, aucune migration).
- *Le chalet* (`TOWN_RINK_CHALET`, fermeConstants.js) : de cinq cases dans l'herbe à l'allée de l'est, JUSTE AU NORD DU PORTILLON — on
  loue, trois pas, on est sur la glace. Il laisse libres les rangées du portillon et la colonne des mâts. Celui du LAC n'a pas bougé.
  Le générateur accepte désormais l'allée de terre (`freeOrPath`, `townWinterWorld`) pour le chalet et quatre BRASEROS gardant les
  portillons nord et sud (`TOWN_RINK_BRAZIERS`) : un point chaud qui fond la neige et brille la nuit.
- *Les collisions externes* — LE DÉFAUT : tout l'anneau de pierre du dallage était un mur plein (une case entière, 16 px, de mur
  INVISIBLE en retrait de la planche qu'on voit), et aux quatre coins arrondis, dans les cases que l'arrondi traverse, le sol HORS de
  la glace restait libre : on pouvait se tenir DANS la bande. Maintenant la bande ne bloque que sa propre épaisseur, AU POINT :
  `C.rinkSignedDist` / `C.rinkBandSolid` (de 0,06 case en deçà du bord de la glace à 0,38 au-delà, ouverte aux portillons), lues par
  `blockedTown` pour les cases marquées `tw.rinkBand`. `tw.solid` reste PLEIN sur l'anneau pour les résidents (`townNav`, plus
  pessimiste — comme pour une souche). La pierre autour de la bande se marche enfin. `verify-vallee` tient la figure (tout le tour,
  les coins, les portillons) et se falsifie des deux côtés (`OUT` à 1,2 ou à 0,03 rougit).
- *La glace* (`rinkIcePixel`) : les RAYURES des anciens patineurs (15 arcs d'ellipse partiels, graine fixe), les passes de la
  surfaceuse (une bande sur deux, à peine plus claire), un MÉDAILLON pointillé autour du flocon.
- *Le matériel* (`patin.js`, pur) : DEUX PAIRES — le patin de patinage (comme avant) et les LONGUES LAMES (croisière +10 %, poussée
  +7 %, lancée plus longue, virage plus mordant `turnK` 1,4 ET `carry` 0,5 : une part de la vitesse mangée de travers est rendue à la
  nouvelle direction — on tourne serré sans perdre sa vitesse ; contrepartie : un arrêt en travers demande un peu plus de glace, +60 or)
  — une COMBINAISON (+5 %, un peu moins de traînée, +45 or) — HUIT COULEURS (bottines en trois tons, combinaison dans le ton, rien
  d'autre que de l'apparence). Choisi au chalet (panneau : aperçu de la paire, total en direct), arbitré et NORMALISÉ par l'hôte
  (`resolveRentSkates(..., kit)` ; un choix invalide retombe sur le patin blanc), gardé dans `inv.skateKit`, diffusé avec le sac.
  Dessin : `A.drawSkate(..., view)` (lame de course de onze pixels de profil), `A.suitSheet` (la feuille du personnage repeinte du
  buste aux pieds, lumière gardée, mise en cache), `A.drawSkateKitPreview`.
- *Les figures* (pratique libre, hors course) : ESPACE saute, V vrille, les deux ensemble font l'AXEL (un saut vrillé, il faut de
  l'élan), B TENUE : à reculons (croisière ×0,7, on regarde à l'opposé de la course), et le CYGNE (en roue libre et vite, une jambe se
  lève toute seule). Machine à durée dans `patin.js` (`skateTrickStart`, `skateTrickAt` : UNE courbe lue par ma machine ET par le
  dessin des autres) ; le saut est un décalage de `py` (l'ombre reste au sol et rétrécit), la vrille tourne la LIGNE de la feuille
  (face, profil, dos, profil) et pose un anneau d'éclats ; un enchaînement de figures rapprochées s'affiche (rien à gagner). VUES PAR
  LES AUTRES : `tk = [code, âge ms]` dans le paquet de position (`pubMe`, daté à la réception, comme `dig`) ; `posKeyOf` porte le code
  (sinon une vrille sur place n'émettrait rien) — vu à deux : l'invité reçoit `tk`, l'âge court, la figure s'arrête avec sa durée.
  Sur écran tactile, le bouton d'action SAUTE ; V et B n'existent qu'au clavier.
- *La gerbe* : `skateTrail` — des éclats qui partent en arrière de chaque lame, cadencés sur la vitesse (accumulateur : pas de
  dépendance au taux d'images), avec un arc ; une gerbe tout autour du pied à l'atterrissage (`skateBurst`). Les AUTRES patineurs la
  produisent chez nous, depuis la vitesse qu'ils publient. ⚠️ Blanc sur glace pâle ne se voit pas : chaque éclat porte son ombre bleue.
- ⚠️ DÉFAUT ANCIEN TROUVÉ EN CHEMIN ET CORRIGÉ : `skatesUntil | 0` TRONQUAIT UN HORODATAGE EN ms À 32 BITS — `skatesActive` refusait des
  patins loués pendant la moitié de chaque cycle de 49,7 jours, et le sac des autres, copié avec le même `| 0`, n'était jamais
  comparable à `Date.now()` : à deux, un invité ne voyait pas les patins de l'hôte. `verify-vallee` joue maintenant la location à une
  vraie heure d'horloge, dont les 32 bits bas sont négatifs (falsifié). ⚠️ Même motif vu et PAS corrigé : `f.injuredUntil | 0`
  (FermeGame.js, `resolveStarCandy`).
- ⚠️ À DEUX, LE HARNAIS : l'hôte ne sait pas qu'un invité existe tant que celui-ci n'a pas émis un `pos` (un invité immobile, posé par
  `m.x = …`, n'en émet pas) — aucun `apply` ne part alors (`netHasAudience`). Faire bouger l'invité d'une touche avant de juger.
- Bancs : `verify-patin` 59/59 (§9 le matériel, §10 les figures, falsifiés : `carry`/`turnK`, la courbe de l'arc), `verify-vallee` 337/337
  (le chalet à moins de trois cases du portillon, la bande au point, le prix du matériel, l'heure à 32 bits négatifs), `render-patin` 4/4
  (NOUVEAU : toutes les poses, deux paires, planche `tools/out/patin-poses.png`), `render-patinoire` 4/4, `verify-course` 30/30,
  `verify-ombres` 27/27, `verify-neige` 17/17, `verify-pluie` 34/34, `verify-faune` 105/105, `verify-meteo` 76/76, `verify-collision`,
  `verify-strings`, `verify-docs`, `verify-syntax`/`-portee`/`-scope`. Vu en jeu : la location au nouveau chalet, le panneau, la gerbe, le
  saut (à une et à deux fenêtres), le cygne, la combinaison, la bande au pas à pas.
- ⚠️ Pas faits : les résidents qui patinent ; les reflets des patineurs ; les figures en course (volontairement exclues) ; V/B au tactile ;
  la marche arrière ne change pas la foulée dessinée (même pas, retournée) ; la combinaison n'a pas de casque ; l'équilibre de la
  COURSE avec le matériel (les résidents sont tirés d'une graine à matériel neutre : en longues lames + combinaison on les bat plus
  facilement — à juger).

## 2026-10-05 (nuit, fin ter) — LA COURSE DE LA PATINOIRE : PRIVATISER, COURIR À QUATRE, LE CONTRE-LA-MONTRE

« Privatiser la patinoire pour organiser des courses de vitesse comme dans Mario Party 5 ; bien travailler la physique, le graphisme
et l'UI de la course multijoueur ; du contre-la-montre aussi » (Guillaume). Tranché avec lui : grande glace OUVERTE (la piste n'existe
que pendant une session), toujours QUATRE au départ (des résidents complètent), physique « simple comme MP5 » + aspiration + chute
contre la bande. **Supabase : rien** — les records vont dans la sauvegarde JSON existante (`rinkRec`), la session dans l'état partagé (`rink`).
- *La piste et ses règles* (`course.js`, pur) : un îlot de plots (rectangle arrondi au centre, 26 plots) qu'on ne traverse pas (bloqué
  pendant la session), la ligne sur la droite sud, la grille à quatre couloirs derrière, 5 tours dans le sens inverse des aiguilles
  d'une montre. Le compte des tours (`tracker`) lit l'ANGLE CUMULÉ autour de l'îlot : ni l'aller-retour sur la ligne, ni la marche
  arrière, ni le demi-tour ne paient. L'aspiration (`draftK`) : dans le sillage d'un autre (0,55 à 2,9 cases devant, dans l'axe),
  +10 % de croisière, +25 % de poussée. Heurter la bande ou l'îlot au-dessus de 6,4 cases/s fait TOMBER (`skateTumble`, 0,95 s, sans
  blessure : ce n'est pas le lac ; vrai sur la patinoire même hors course). Les résidents BOUSCULENT (à moins de 0,62 case, on est
  repoussé) ; eux suivent leur ligne — tirés d'une graine, rien ne peut les dévier sans le dire à tout le monde.
- *Les résidents-coureurs* (`botRun`) : une trajectoire DÉTERMINISTE tirée de la graine — chaque client la calcule seul (zéro
  message), l'hôte en tire leurs temps. Trois profils réglés au banc sur un patineur simulé avec la vraie physique de `patin.js` : le
  plus fort à 0,2 % de la ligne idéale, le plus lent à +30 % et qui tombe parfois. Habits et noms tirés des habitants.
- *Le réseau* (§3) : une session coûte ses gestes et rien d'autre — réserver, rejoindre, partir, arriver (une `req` et un `apply`
  chacun), la clôture. Chacun chronomètre SA course depuis un `startIn` DATÉ À LA RÉCEPTION et n'envoie qu'une DURÉE à l'arrivée :
  le classement se fait aux chronos, juste avec 300 ms d'Europe à l'Australie. Le fantôme du contre-la-montre (10 positions/s au
  huitième de case, ~740 caractères) part dans le message d'arrivée.
- *L'écran* (`CourseHud.js`, sa propre boucle à ~20 images/s) : la grille d'attente (couleurs des couloirs, Rejoindre / Départ /
  Annuler / Quitter), le compte à rebours, TOUR · CHRONO · PLACE, les temps au tour, la mini-carte, le classement en direct,
  « DERNIER TOUR », l'aspiration, l'arrivée ; les résultats (médailles, records, « nouveau record »). Au sol : la ligne et la grille
  peintes, les plots, le podium à l'arrivée. Au chalet : la section course (réserver course ou contre-la-montre, records).
- *Le contre-la-montre* : seul, contre le FANTÔME du record (transparent), qui devient le sien s'il le bat.
- Vu en jeu : seul (contre-la-montre complet, record et fantôme enregistrés ; course contre trois résidents, écran, podium) ET À DEUX
  (`audit-duo`) : l'invitée voit la grille, rejoint, court ; résultats et records identiques au centième des deux côtés.
- ⚠️ **Deux défauts trouvés à deux, corrigés.** (1) Le classement en direct lisait la position DESSINÉE de l'autre joueur, qui traîne
  derrière ses paquets (tampon anti-gigue + latence) : chacun se voyait 3e devant l'autre. Il lit maintenant le dernier paquet poussé
  jusqu'à maintenant par sa vitesse ; 17 relevés sur 17 concordants. (2) **Hors course, plus grave** : deux clients qui se sont
  balayés L'UN L'AUTRE (TTL de 60 s ; un portable hôte qui dort une minute suffit) ne se retrouvaient JAMAIS — plus d'audience, donc
  plus de `pos` ni d'`apply`, et un ping ne réinscrit personne. Un ping d'inconnu déclenche maintenant l'annonce de sa position, un
  `pos` d'inconnu reçoit une réponse : trois messages pour des retrouvailles, mesuré au relais. `sendPos` ne publie plus rien avant que
  le joueur existe (une TypeError dans le gestionnaire réseau, vue à la console).
- Bancs : `verify-course` 30/30 (piste, compte des tours falsifié par allers-retours et marche arrière, résidents déterministes et
  battables, aspiration, classement, fantôme), `verify-patin` 23/23, `verify-vallee` 319/319, `render-patinoire` 4/4.
- ⚠️ Pas faits : les résidents qui patinent hors course ; les reflets des patineurs sur la glace ; un spectateur ne voit pas la
  mini-carte (seulement une ligne d'état) ; pas de son (départ, tour, arrivée).

## 2026-10-05 (nuit, fin bis) — LA PATINOIRE DU CHAMP DE FOIRE (le lieu ; la course suit)

« HYPER soignée et belle » (Guillaume). **Supabase : rien** (un calque du monde d'hiver, `townWinterWorld`). Tranché avec lui :
une GRANDE glace OUVERTE ; la bande bloque sans patins (un message), qui insiste entre et tombe ; chalet des patins à côté.
- *La géométrie* (`TOWN_RINK`, `rinkInside`, fermeConstants.js) se DÉDUIT du dallage du champ de foire : l'anneau extérieur porte
  la bande (solide), l'intérieur est la glace (19 × 20 cases), aux coins ARRONDIS (rayon 3,5) — une case est de glace si son
  centre est dans l'arrondi ; la collision, le dessin, la neige et le banc lisent la même figure. Trois portillons (nord et sud
  sur l'axe du dallage, est vers le chalet), six mâts sur l'allée des flancs, trois guirlandes tendues d'OUEST EN EST (le seul
  sens qui se lit comme une guirlande dans cette vue), un second chalet des patins à l'est (celui du lac reste ; la distance
  au comptoir prend le plus proche).
- *La glace* (`rinkIcePixel` / `drawRinkIceTile`, fermeArt.js) : voiles laiteux, glace vive plus sombre, lueurs obliques, neige
  de lames contre la bande, le REFLET pâle de la bande nord, un grand flocon bleu peint SOUS la glace ; tramée au bruit bleu. Pas
  de neige dessus (`rinkAt`). Les traces de lames du lac s'y posent (et s'y purgent hors glace).
- *La bande* (`rinkBoardRows`) : suivie au pixel le long du rectangle arrondi, planches crème à joints, plinthe verte, RAMBARDE
  ROUGE ; côté glace, panneaux peints aux couleurs et pictos des commerçants du marché ; côté rue, guirlande de sapin à nœuds
  rouges ; poteaux de portillon. Rastérisée PAR COUCHES (faces, rambarde, neige, poteaux — un premier jet échantillon par
  échantillon effaçait le flanc est sous sa propre neige), découpée par RANGÉE DE SOL pour se trier avec les patineurs, et la
  neige devient le DESSUS de la rambarde. Son OMBRE portée est calculée d'un seul tenant (`drawRinkBoardShadow` : le polygone
  entre le pied et le sommet projeté) — découpée par rangée, elle sortait en peigne sur les flancs.
- *Les guirlandes* (`drawRinkGarland`) : ampoules de VERRE COLORÉ (rouge, vert, or, bleu, blanc) sur fil vert — de jour, des
  ampoules claires éteintes ne se voyaient pas et il restait trois lignes électriques ; la nuit, allumées avec les lanternes,
  onze flaques douces sous chaque fil font une bande de lumière sur la glace (cinq faisaient des pois). Mâts : lanterne et
  flaque de lumière.
- *Le portillon sans patins* (`rinkGateHold`, FermeGame.js) : le pas qui poserait la semelle sur la glace est retenu, un message
  (au plus toutes les 4 s) ; qui pousse encore 1,1 s passe — puis la glissade et la chute de `patin.js` (la blessure du lac).
- Bancs : `verify-vallee` 319/319 (la glace est la figure de la collision, la bande est FERMÉE hors portillons, chaque portillon
  s'atteint, 6 mâts et 3 fils, le chalet s'atteint, deux chalets l'hiver) ; `render-patinoire` 4/4 (la glace suit l'arrondi au
  pixel, une case de glace porte de la glace, la bande découpée une fois par rangée). Vu en jeu : de jour, de nuit, chaussé (la
  glisse, les traces), portillon retenu puis franchi en insistant (chute). Plan de ville : la glace en bleu pâle.
- ⚠️ Pas faits : les résidents qui patinent ; la course, le contre-la-montre et la privatisation (la suite) ; les reflets des
  patineurs sur la glace. Un joueur posé sur la glace sans patins (téléport dev) tombe : c'est la règle, pas un défaut.

## 2026-10-05 (nuit, fin) — LE MARCHÉ HIVERNE DANS LA PRAIRIE ; LES OMBRES PORTÉES SUIVENT LE SOLEIL

Deux livraisons, séparées (deux changements visuels, mais ils ne se touchent pas : l'un est un lieu, l'autre une lumière).
**Supabase : rien** (aucun état neuf : le marché d'hiver est un calque de la carte, les ombres une pure fonction de l'heure).
Décisions de Guillaume, la même nuit : la patinoire sera une GRANDE GLACE OUVERTE (la piste en plots seulement pendant une
course privatisée), 4 au départ (des résidents complètent), le marché HIVERNE dans la prairie et revient au printemps,
physique de course « simple comme Mario Party 5 » + aspiration + chute contre la bande ; Claude seul (pas de Codex).

**1. Le marché d'hiver** (`TOWN_WINTER_MARKET*`, fermeConstants.js ; `townWinterWorld`, `townMarketRect`, fermeEngine.js).
- *Un second monde, pas une mutation* : la carte est tirée d'une graine (aucun tirage de plus) et lue par une douzaine de caches
  indexés par son IDENTITÉ (navigation, arrêts, neige, oiseaux, taxi…). L'hiver, `getTownWorldCached` rend un monde DÉRIVÉ
  (`solid` et `props` copiés, tout le reste partagé) ; chaque cache se reconstruit seul. `townWorldRef` n'est plus un ref :
  une lecture de cette porte (même nombre de hooks). Le plan de ville suit (`townMinimapImgRef` indexé par monde).
- *Le lieu* : l'esplanade se vide (les quatre lampadaires d'angle restent, pour la patinoire). Dans la prairie au nord du
  boulevard, l'ARCHE entre deux tilleuls de l'alignement (x 83 et 89), un CAILLEBOTIS de l'arche à l'allée et de l'allée au
  pied de l'escalier ouest de la Haute-Ville (x 115), deux rangées d'étals (5 au nord, 4 au sud : l'étal du milieu laisse
  l'entrée ; le potier hiverne), le COIN DU FEU au bout ouest (brasero sur sa dalle, banc, bûches), trois lanternes sur
  potence, tonneaux, sacs, caisses — pas de charrette de fleurs en janvier. Rangée sud à AXIS+4 (un étal fait 50 px de
  haut : à +2 il couvrait l'allée). Axe en 86 et pas 92 : la maison rouge du boulevard cachait l'étal sud-est (vu en jeu).
- *Ce qui suit le marché* : la vente (`atMarket(m, tw)` — PURE, le monde est passé ; sans lui, le champ de foire), la
  flânerie des résidents (`fair`), le chat roux, l'arrêt de taxi, l'étiquette de la carte, le téléport dev.
- *Le caillebotis* (`tw.duck`, `townDuckPixel` / `drawTownDuckboardTile`, fermeArt.js) : pin délavé, planches de 4 px en travers
  (période sur le MONDE), bouts irréguliers, tranche de 2 px au sud, clous sur les traverses ; cuit une fois par case. La neige le
  lit au pixel (`duckAt`) : balayé au milieu, congère contre les bords ; le voile « sol détrempé » ne s'y applique pas.
- *Le brasero* : quatre images de flamme à cadence fixe, escarbilles (`drawBrazierSparks`), lumière « torche », fonte d'un rond
  de neige (`setMelts`). *Les guirlandes* : PAS de fil de plus — les ampoules sont posées SUR la corde des fanions du zip 431
  (sortie dans `A.drawStallBunting` pour qu'un banc la regarde ; `render-foire` la recopiait, il l'appelle), allumées avec les
  lanternes, déclarées en verres qui brillent. Un premier jet tendait un fil sur les faîtages : la hauteur que le 431 avait
  écartée (elle hachait les bâches), puis des fils en travers de l'allée : ils barraient la marchandise d'une croix.
- Bancs : `verify-vallee` 313/313 (section « le marché d'hiver » : monde distinct, 0 saut, 9 étals, esplanade vide, aucun mur
  invisible, étals atteints, vente l'hiver et pas sur la patinoire, été inchangé, caillebotis d'un seul tenant jusqu'à
  l'escalier, rangée sud hors de l'allée, brasero sur les planches) ; `render-marche-hiver` 3/3 ; `render-foire` identique.
  Vu en jeu de jour et de nuit (ampoules, brasero, lanternes), vente proposée dans la prairie et pas sur l'esplanade, bascule
  vers l'automne (la prairie se vide). ⚠️ La bascule de saison est INSTANTANÉE (un étal peut apparaître sous un joueur : rien
  ne le dégage encore) ; les résidents qui marchaient vers l'ancien marché changent de chemin d'un coup.

**2. Les ombres portées du soleil** (`ombres.js` ; `sunShadowPass`, FermeGame.js). « Calculées en fonction de l'heure, qui
s'allongent au lever et au coucher, pas figées. »
- *Le soleil* : levé à l'EST, couché à l'OUEST aux heures du ciel (`sunHoursOfTag`) ; à midi l'ombre tombe vers le bas, penchée
  au sud-est (la lumière PEINTE des sprites vient du nord-ouest) ; hauteur par saison (60° l'été, 26° l'hiver), longueur
  1/tan(hauteur) bornée à ×2,2 ; force selon le ciel (couvert : pâle ; pluie, neige qui tombe, nuit : rien) ; naissance et mort
  en fondu avec un soleil rasant.
- *Le dessin* : chaque chose DEBOUT est rejouée par un cisaillement autour de sa ligne de sol, dans un tampon à la résolution de
  l'art, et le tampon devient UNE silhouette (pas de double noir) posée une fois sur le sol, avant le monde trié. Ville : la
  file des reflets (`d.rb`, déjà sans effets de bord) + les bâtiments peints relevés par `drawScreenExactBitmap` à l'image
  d'avant (`BITMAP_LOG`, coupés au pied du mur). Ferme : les dessins marqués `cb` (arbres, maison, boutique, bac, puits,
  épouvantail, gare, personnages). Les ombres de CONTACT restent. La neige ne pose plus son ombre figée au nord-ouest
  (`castLight: 0`), elle la garde comme MÉMOIRE (la neige tient plus longtemps à l'ombre).
- Bancs : `verify-ombres` 27/27 (falsifié : `FALSIFY=lean`). Vu en jeu : prairie l'été à 7 h 30, 13 h 30, 19 h 30 ; marché
  l'hiver à 10 h et 15 h (dentelle du bouleau nu sur la neige) ; ferme à 8 h et 17 h 30. ~4 ms par image avec ou sans ombres.
  ⚠️ Pas d'ombre : les haies et clôtures de la ville, les clôtures de la ferme, les fanions. Le bord de l'écran peut faire
  apparaître l'ombre d'un objet au matin (bornée à ×2,2 pour ça).
- `verify-neige` 17/17, `verify-pluie` 34/34, `render-neige` 2/2, `verify-faune` 105/105, `verify-strings` OK, bundle esbuild et
  `no-undef` propres.

## 2026-10-05 (nuit, suite) — L'ESSAI À ×0,8, LE PERRON BORNÉ AU NORD, LA NEIGE QUI SUIT LE BORD DES RUES

Trois retours de Guillaume en jeu. **Supabase : rien.** Trois changements, dont un seul visuel par défaut (la neige) : l'essai reste éteint par défaut,
la borne du perron n'est visible que sur la route au nord du tribunal.

**1. L'essai « petits personnages » passe de ×0,68 à ×0,8** (`TOWN_SMALL_FOLK_SCALE`, fermeConstants.js). « La vitesse de marche est parfaite », mais le
perso était « un peu trop petit par rapport aux pots, aux animaux » : « un peu moins petit, toujours moins grand que la taille par défaut ». La taille
est désormais un CHOIX (≈ 18 px de haut au lieu de 16, sur 23) ; la vitesse reste DÉRIVÉE du palier (×0,5). Le `Math.min` du jeu laisse le haut du
perron rapetisser jusqu'à 0,68 : la profondeur des marches reste lisible. Vu en jeu, à côté du chat roux du marché.

**2. `courtDepthFrac` s'arrête au mur nord du palais** (fermeConstants.js). Au-delà de `b.y` (la première rangée solide du corps), on est DERRIÈRE le
bâtiment : facteur 1, avec un fondu d'une rangée (la bande latérale de fondu se longe du parvis jusque derrière ; sans lui, on y regrandissait d'un coup).
`verify-vallee` § « le perron » : 3 contrôles neufs (le seuil de la porte à 0,677 ; derrière le palais, taille ET vitesse à 1 partout — falsifié : sans
la borne, 0,500 en (60, 0) ; en longeant le flanc, saut max 0,04 par quart de case). En jeu : 5,15 cases/s sur la route y = 36 (2,59 avant), et le
perron ralentit toujours jusqu'au palier (y = 52,4).

**3. La neige lit la rue pavée AU PIXEL, comme elle est peinte** (neige.js `buildChunkStatic`, fermeArt.js `roadPixelInfo` / `townRoadPixel`).
« Quand la neige fond, un bug autour des routes, c'est trop carré, pas réaliste » (deux captures). Cause : depuis la phase 7, les rues pavées ont un
bord LIBRE (champ de distance aux coins, `townRoadField`), mais la neige classait encore CASE PAR CASE — la case de rue entière en chaussée (fondue
la première), la case d'herbe entière en pré : la neige recouvrait le pavé qui déborde sur l'herbe et découvrait l'herbe des coins de chaque case de
rue. Une rue en biais redevenait un escalier de 16 px, avec un carré vert à chaque marche. Au banc, pire : les ornières (orientées par les voisines
de CASE) tournaient d'un quart de tour à chaque marche.
- *Une lecture, deux usages* : `roadPixelInfo` dit ce qu'est un pixel de rue (dedans, profondeur jusqu'au bord, bordure, pavé contre une allée) ; le
  DESSIN (`roadEdgeCell`) et la NEIGE (`env.roadAt` → `townRoadPixel`) la lisent tous deux. Refactor du dessin vérifié à l'octet : les six planches
  `render-rues` réécrites sont identiques.
- *Les ornières suivent la courbe* : posées à 0,28 de la largeur depuis le bord le plus proche, mesuré par un écart SIGNÉ à l'axe (`F.lat`, linéaire en
  travers) — la distance au bord (`w/2 − |d|`) fait un V sur l'axe, et son interpolation bilinéaire y dessinait un zigzag d'une case.
- *La lisière contre la bordure* : au contour exact, le pré s'arrêtait sur une ligne parfaite. Contre la pierre, la réception tombe sur une portée
  irrégulière de 1 à 10 px (deux bruits ; surtout étroite, des anses par endroits) : à la fonte, l'herbe mouillée apparaît par morsures le long du
  trottoir. Le caniveau de la pluie (`gut`) suit le même bord.
- `render-neige` : deux lieux neufs (`biais`, la rue de l'ouest en pente raide ; `nord`, la rue du nord en pente douce) et `FONTE=1` (le pré blanc, la
  chaussée nue : l'état des captures). Vu en jeu sur la rue de l'ouest (42, 127) sous 12 cm.
- ⚠️ Restent lus à la CASE, et c'est juste : l'avenue goudronnée et les rues pavées sans bord libre (droites, bordure posée case par case), les dallages,
  les sentiers meubles (gravier, terre battue : classe `SOFT`, presque la même neige que le pré — pas de marche visible). Les chemins de la FERME ne sont
  pas touchés (pas de rue à bord libre là-bas).
- Bancs : `verify-neige` 17/17, `verify-pluie` 34/34, `render-rues` OK (identique), `render-neige` 2/2, `verify-vallee` 295/295, `verify-strings` OK,
  bundle esbuild et `no-undef` propres.

## 2026-10-05 (nuit) — LES LAPINS À LA TAILLE DU PIGEON, L'ESSAI « PETITS PERSONNAGES », LE PERRON QUI DÉBORDE AU NORD

Deux demandes de Guillaume, plus un défaut trouvé en regardant. **Supabase : rien.** Deux changements visuels dans la même livraison, mais l'essai est
ÉTEINT par défaut (interrupteur local) : les lapins se jugent seuls.

**1. Les lapins redessinés à la taille du pigeon** (`fauneArt.js` § 6, `faune.js` `RAB_LIFT_K`, ombre dans `FermeGame.js`). « Les lapins sont à réduire à
la taille des pigeons. » Les 20 poses refaites au pixel natif (jamais réduites au rendu) : assis 7×7 au lieu de 8×9, couché/en course 8×4 au lieu de 10×5,
de face 5×8 — le pigeon debout fait 8×6. Gardés : tête ronde, œil, nez rose, museau blanc, pompon, deux oreilles. Perdus : la troisième rangée d'oreille,
la joue débordante. Le bond (×0,75, un seul facteur sur les quatre hauteurs) et l'ombre (8 → 6 px) ont suivi. `verify-faune` tient la règle par
COMPARAISON au pigeon (jamais un seuil en pixels) — falsifiée sur l'ancien dessin (assis 9 contre 7 : rouge). Vu en jeu, au terrier de (17, 56).

**2. L'essai « petits personnages » en ville** (menu dev, `SMALL_FOLK` dans `FermeGame.js`, `TOWN_SMALL_FOLK_*` dans `fermeConstants.js`). Guillaume a
aimé, au nord du tribunal, un perso plus petit qui « semble marcher moins vite » : l'essai reproduit cet état partout en ville — tous les personnages
(et les pets) dessinés à ×0,68, sa marche à ×0,5 —, LOCAL, retenu par machine (`ferme_dev_smallfolk`). Les deux nombres DÉRIVENT de ceux du perron.
`Math.min` et non un produit : sur le perron, on ne rapetisse pas deux fois. Mesuré en jeu : 5,19 → 2,59 cases/s. ⚠️ La collision, les portées, la
cadence des pas (9 images/s) et les patins ne bougent pas : c'est un essai de RESSENTI, pas une échelle.

**3. Le défaut, pas corrigé** (corrigé dans l'entrée suivante) : `courtDepthFrac` (`fermeConstants.js`) n'a pas de borne au NORD — « au-delà du palier, on reste au plus profond » vaut pour
toute la bande x ≈ 59-76, du palier jusqu'au haut de la carte. Sur la route y = 35, le perso passe à ×0,68 et à mi-vitesse sur ces 17 cases (mesuré dans
les deux sens, zoom constant). À borner au palier, avec un fondu sur les côtés des ailes.

## 2026-10-05 (soir) — LES LAPINS DE VALLEY TOWN, LES PATINS LOUÉS, LA CANNE QUI SE RANGE, LE BONHOMME QU'ON PEUT CASSER

Cinq demandes de Guillaume dans la séance, cinq livraisons séparées (la règle « un seul changement visuel par livraison » ne tient plus pour la feuille
de route de Valley Town, mais elles ne se touchent pas). **Supabase : rien** (`inv.skatesUntil` est du JSON dans l'inventaire, les tas de neige
gardent leurs champs dans la sauvegarde existante) ; **aucune migration SQL**.

**1. Les lapins** (`faune.js` § 10 bis, `fauneArt.js` § 6, `verify-faune` § 7, `tools/render-lapins.mjs`). « Des petits lapins dans les zones sauvages, et
occasionnellement dans les jardins, plus mignons et fluffy qu'en ferme, des trajectoires moins rectilignes. » Tranché avec lui : **routine partagée**
(comme les chats : pure fonction de l'heure et de la carte, zéro message), **aucune capture** (se figent, détalent en zigzag, un lapin « hardi » vient
voir un joueur immobile), **jardins ouverts** (ce que la marche des lapins atteint : une haie ou un portail les arrête), **procédural sur planche**.
- *Où ils vivent* : lu sur la carte, rien en coordonnées — des arbres (lisières et clairières) ou une prairie à 6 cases du pavé ; 8 terriers au plus,
  répartis au point le plus éloigné (≥ 20 cases) et chacun doit ouvrir sur ≥ 450 cases atteintes à pied (un terrier dans une parcelle « À vendre » close
  d'une haie y enfermait ses lapins) ; 10 lapins, 4 robes (fauve, gris, crème, blanc taché). Midi : au couvert ; aube et crépuscule : ils broutent, et
  14 % des créneaux de ces heures mènent à un jardin ; nuit et orage : au terrier, endormis.
- *Le trajet n'est pas une droite* : A* sur la grille des lapins (herbe ; le chemin de terre et la chaussée se traversent à contrecœur ; jamais le pavé),
  tiré au cordeau puis ONDULÉ (décalage latéral sinusoïdal à deux harmoniques, phases tirées du créneau, repris case par case s'il sort de l'herbe ; un
  trajet dont un tronçon n'est pas libre garde sa ligne droite) ; le geste est une suite de RAFALES de 2 à 4 bonds séparées de pauses (il se dresse,
  broute, écoute) — la vitesse n'est jamais constante. Les 94 trajets de plus de 6 cases du banc s'écartent de leur corde (90 de plus de 0,4 case).
- *Les dessins* : 20 poses × 4 robes dans l'atlas de la faune (miche, endormi, toilette, broute, bond en trois temps, fuite, face/dos pour les trajets
  verticaux). ⚠️ **Deux corrections de Guillaume en cours de route, devenues règles du banc** : « attention à la cohérence anatomique — pas de faces trop
  élargies et plates, inspire-toi de vraies espèces de parc » → la tête de face est un OVALE plus haut que large, les yeux sur les côtés, le museau étroit,
  les oreilles serrées (lapin de garenne, *cottontail*) ; « ils doivent être petits » → assis, 9 px visibles contre 11 pour le chat (≤ 85 %), aucune pose
  au-delà de 14 × 12 px ; le premier jet avait la taille du chat. Contour teinté du pelage (pas noir) et touches claires : c'est ce qui fait « fluffy ».
- *Réactions locales* : se figer (oreilles dressées), fuir en zigzag (cap dévié de ±0,75 rad à 6 Hz, bonds de 0,24 case, vers le couvert), guetter, revenir.
- *Vu en jeu* : un lapin assis, figé, à 3 cases du joueur, à l'échelle d'un buisson. **Pas vu** : la nuit, sous la neige (ses empreintes sont celles du chat :
  `paw`), les jardins, la fuite à l'écran en mouvement, à deux clients. ⚠️ Pas de bouton tactile pour rien (aucun geste n'en demande).
**2. La canne se range toute seule** (`ROD_STOW_RANGE` 4 cases, `ROD_STOW_AWAY_MS` 15 s ; effet de `FermeGame.js` après `armRod`). Éloigné de tout plan d'eau
15 s de suite (le même `E.waterNearby` que l'invite, dans les trois mondes ; hors eau, tribunal compris), la canne armée se range avec un toast. Vérifié en
jeu : rangée 16,1 s après avoir quitté la berge ; et le minuteur repart de zéro si l'on revient à l'eau (11 s d'absence, retour, 11 s : rien, puis rangée 5 s plus tard).
**3. Les patins se LOUENT** (`resolveRentSkates`, `SKATES_RENT_PRICE` 60 or, `SKATES_RENT_MS` 10 minutes RÉELLES) : « pas achetés définitivement ». L'inventaire
porte `skatesUntil` (instant de fin, horloge de l'hôte, comme `injuredUntil`) ; l'ancien `inv.skates` est remis à zéro à la lecture (ceux qui avaient acheté
la paire à 450 or ne sont pas remboursés — il n'y avait que les essais de Guillaume). Avertissements à 60 s et 15 s de la fin, toast à la fin ; le panneau du
chalet montre le temps restant et ne reloue qu'une fois la location finie. ⚠️ **Choix par défaut, à juger** : à la fin, quelqu'un resté sur la glace perd ses
patins et tombe (la règle d'avant : 15 min de blessure) — la parade est la sortie de glace avant la fin ; une tolérance (finir la glissade) reste possible.
**À ajouter aux projets à moyen terme (Guillaume) : LA BOUTIQUE D'HIVER « bien plus belle que ça »** — le chalet des patins est PROCÉDURAL ET PROVISOIRE ;
prompt Gemini déjà écrit (`docs/IMAGES-ET-BLENDER.md`), à refaire en bâtiment peint au pixel d'écran avec son intérieur et son enseigne, quand les sols et les
objets de jardin seront faits. Rien de codé.
**4. Le bonhomme de neige** (`bonhomme.js`, `verify-bonhomme` 64/64, `tools/render-bonhomme.mjs`) : « un moyen de détruire une boule ou le bonhomme entier ; la physique
naturelle ; pouvoir soulever les boules sans les rouler ; plus long de les pousser quand elles grossissent ; des accessoires mieux posés ».
- *K, le coup de pied* : dans la boule qu'on tient (elle explose), sinon dans le tas à portée (`KICK.REACH`). Une boule SEULE explose en 1 (petite) à 3 (grosse) coups.
  Un bonhomme encaisse : chaque coup ajoute un `hits` qui retombe (au-delà de 1,2 s, 1 par 4,5 s) ; la boule du HAUT tombe avec 12 % de chance au premier coup
  (35, 60, 85 % ensuite) et devient une boule seule posée à côté, dans le sens du coup ; il ne s'écroule, en explosant, qu'à 4 coups rapprochés (deux boules) ou 5
  (trois). Un bonhomme décoré qui perd sa tête perd son décor. Des coups espacés de 6 s ne détruisent jamais rien ; un coup toutes les 0,5 s : 6 au plus. Le geste
  est local tout de suite (botte, éclats), le résultat arrive dans un `snowFx` du MÊME `apply` (§3 : un coup = une `req`, au plus une par 0,42 s). ⚠️ **Tout le monde
  peut casser le bonhomme de tout le monde** — c'est dit ici, pas décidé : si un jour c'est un problème, `by` (qui l'a roulé) est déjà dans le tas.
- *R, changer de prise* : E sur un tas reprend la boule du haut en la SOULEVANT (taille figée, pas de traînée, marche ralentie de 30 % au plus, ombre au sol, boule
  dessinée dans les bras) ; R passe de « portée » à « roulée » (elle regrossit) et inversement ; mains vides devant un tas, R la prend en la roulant. Une boule
  façonnée dans la neige se roule toujours. L'hôte retient la nouvelle base à chaque bascule (`resolveSnowMode`) : une boule roulée puis soulevée garde sa taille.
- *Plus long à pousser* : `GROW_K` 0,03 → 0,024 (de R0 à R_MAX en ~15 cases) et ralentissement 45 % → 72 % : pousser une boule jusqu'au rayon maximal prend ≥ 1,7 fois plus
  de temps (le banc le mesure), chaque case coûte plus que la précédente.
- *Les accessoires* : chaque chapeau se mesure sur la TÊTE (centre, rayons, corde du cercle) : haut-de-forme dont le bord s'enfonce dans le crâne, bonnet qui coiffe sans
  descendre sur les yeux (cercle plus grand et plus haut que le crâne, revers, pompon), seau évasé qui épargne les yeux, béret dont la bande épouse la tête ; l'écharpe serre le
  COU (la corde commune des deux boules) au lieu d'une largeur fixe. Le visage descend d'un peu plus d'un pixel pour laisser de la place au chapeau. Planches
  `tools/out/bonhomme-chapeaux.png` (3 tailles × 5 chapeaux) et `bonhomme-chapeaux-degel.png` (le chapeau penche puis tombe).
- *Pas vu en jeu* : voir la ligne de reprise de `CLAUDE.md`. Pas de touche tactile pour K et R.

## 2026-10-05 (suite) — LE HARNAIS À DEUX CLIENTS RÉPARÉ, LE MENU DEV À DEUX, LA NEIGE PRÊTE À L'ARRIVÉE EN VILLE

**1. Le harnais** (voir `docs/VERIFICATION.md`, « LE HARNAIS DEUX CLIENTS ») : la cause était `document.hidden` (`netCanBroadcast`), pas le réseau.
`app/audit-duo` monte hôte puis invité ; chacun voit l'autre dans `playersRef`.
**2. Le menu dev vaut-il pour toute la session ?** Vérifié à deux clients, dans les deux sens. **Partagé** (requête → l'hôte pose, persiste, diffuse dans
`p.state`, annonce au chat) : **la météo** (`devSky` : pluie, orage, neige…), **la saison forcée**, le monde du passage (`devWorld`), les résidents, l'or,
« finir les constructions », le soin. L'invité ouvre le menu par le même raccourci (Cmd/Ctrl+Maj+X) — seul le raccourci est secret. **Local, propre à
chaque client** (volontairement : ce sont des réglages de caméra de juge) : le dallage civique HD, la **profondeur de neige** (0,5 → 30 cm), les arbres chargés,
l'épaisseur de glace de l'étang, le **froid du lac**, l'avancée de la saison des feuilles, les téléportations. Conséquence : « Hiver + Neige » change le ciel de
tous, mais les « 12 cm » forcés ne se voient que chez celui qui les a posés — l'autre voit la neige que la météo commandée a accumulée depuis (elle MONTE à
partir de l'heure du forçage). Pas un défaut ; à savoir pour comparer deux écrans.
**3. La neige en descendant du train** (Guillaume : « la neige arrive quelques centièmes de seconde après le joueur »). Mesuré (1280×800, hiver, 12 cm, champ neuf) :
à la première image de la ville le champ se bâtit, puis les parcelles de la vue se dessinent à `update(6)` par image (24 → 342 cases sur 437 en ~570 ms) pendant que
l'écran se rouvre. **Corrigé** : `prewarmTownSnow` (FermeGame.js, avant `drawTownFrame`) travaille pendant les 900 ms du fondu de sortie — même champ, mêmes réglages
(`townSnowParams`, extraits pour n'être écrits qu'une fois : sinon la clé de `setParams` diffère et tout est refait), météo de la VILLE (`weatherNow(…, "town")`), cadre
d'arrivée dérivé de `TOWN_SPAWN`. Après correctif : 342 cases dessinées dès ~270 ms de fondu ; 251 ms de travail avant l'échange, **0,4 ms après**. Couvre `town`, `dev:town` et
`townFromCourt` ; pas les autres téléportations de développeur. ⚠️ **Pas corrigé** : la première image de la ville dure encore ~170 ms (autres caches froids, hors neige), sous le noir.
Pas vu : à un vrai écran de Guillaume (machine plus lente : le budget de 6 ms/image y donne moins de cases par image, le fondu de 900 ms en laisse plus que la mesure ici).

## 2026-10-05 — LE BONHOMME DE NEIGE (livraison 3 sur 3)

Guillaume : « possibilité de construire un bonhomme de neige quand le sol est couvert de neige » ; tranché : **on roule les boules, puis
décor au choix** ; sur les deux cartes (ferme et Valley Town), partagé, il fond avec la neige.
- **Les règles** (`bonhomme.js`, pur, joué par `verify-bonhomme`) : la boule grossit en ROULANT (r² += K·d : vite au début, R0 0,16 → R_MAX
  0,62 en ~11 cases de neige épaisse, rien sous 2,5 cm — les rues déneigées n'en donnent pas), elle ralentit la marche jusqu'à −45 % ; trois
  boules au plus, chacune ≤ 92 % de celle du dessous (trop grosse : elle se pose À CÔTÉ) ; la troisième ouvre le choix des accessoires
  (chapeau, écharpe, nez, bras, touche finale — `SNOWMAN_DECO`, des clés de partie qu'on ne renomme jamais) ; 14 tas par carte au plus.
- **Le réseau** (§3) : une `req` pour PRENDRE (façonner au sol ou reprendre la boule du haut d'un tas pas fini), une pour POSER (l'hôte borne la
  taille annoncée par le temps écoulé depuis la prise : on ne roule pas onze cases en une seconde), une pour DÉCORER. Pendant qu'on roule, rien :
  la boule des autres se dessine devant eux et grossit de ce qu'on leur voit rouler, sa traînée se creuse chez soi. ⚠️ **`sendReq` écrase `id` par
  l'expéditeur** : le champ du bonhomme s'appelle `sid` (premier jet `id` — l'hôte cherchait un bonhomme nommé comme le joueur, le décor ne prenait
  jamais ; vu en jeu, aucun refus affiché). État partagé `snowmen`/`snowRoll`, sauvegardé avec `townChop` (aucune migration).
- **Le dégel** : l'hôte date `thawAt` quand la neige de la carte passe sous 0,3 cm (ou que l'hiver finit), chacun dessine l'affaissement depuis
  (`slumpAt`), l'hôte le retire après `THAW_MS` (une journée de jeu) ; la neige revenue ne l'arrête plus.
- **Le geste** : E façonne une boule (l'invite « façonner » ne vient qu'à l'arrêt sur la neige, en dernier recours — sinon elle couvrait toutes
  les autres tout l'hiver), E la pose (prioritaire sur tout : c'est la touche qui l'a prise), E près d'un tas reprend sa boule du haut, E devant un
  bonhomme fini rouvre le décor (le sien ou celui d'un ami). Changer de carte une boule devant soi la LAISSE derrière, sur sa carte (piège des
  deux cartes ; vu en jeu). Un bonhomme bloque le joueur (`blocked`, `blockedTown`) ; pas les habitants (`townNav` intact).
- **Le dessin** (`drawSnowman`, fermeArt.js) : des sphères éclairées du nord-ouest, ombre propre BLEUE, cerne, ombre portée ; boules en cache par
  rayon ; visage de charbon ; quatre chapeaux, trois écharpes (la verte rayée), carotte, branches ou balai, pipe ou boutons ; au dégel les boules
  s'écrasent, la tête penche, le chapeau tombe au sol (k ≥ 0,5), le nez (0,7). La traînée : une auge de la largeur de la boule dans le champ de
  neige (`stamp`), jusqu'au sol. Le panneau du décor a un aperçu dessiné par la même fonction. Planche : `tools/out/bonhomme-planche.png`.
- **Bancs** : `verify-bonhomme` 35/35 (neuf, falsifié : `STACK_RATIO`, le plafond par le temps), `verify-strings` (1 219 clés), et la suite
  de la livraison 2 relancée verte.
- **Vu en jeu** (un client, hiver forcé, 12 cm forcés) : en ville, l'invite, la boule qui grossit et sa traînée, la pose, l'empilement des deux
  boules suivantes, le choix qui s'ouvre, le décor appliqué (haut-de-forme, balai, pipe), le dégel daté à la neige retirée ; à la ferme, une boule
  roulée et sa traînée. **Pas vu** : à deux vrais clients (le harnais, voir la livraison 2), la nuit, l'affaissement complet en temps réel (seize
  minutes ; vu sur planche et à mi-course). **Supabase : rien.**

## 2026-10-05 — LES PATINS, LE LAC GELÉ, LE CHALET DU LAC (livraison 2 sur 3)

Guillaume : « des patins dispos à l'achat pour monter sur le lac gelé et le body of water au sud, qui pourrait être gelé
occasionnellement ». Cadré avec lui : **un étal d'hiver au bord du lac, « très chic et couvert »** ; **sans patins, on glisse et on se blesse
— « même blessure prévue, temps de 15 vraies minutes »** ; le lac gèle **« rarement, depuis la rive »**.
- **Le froid du lac** (`neige.js`, `lakeCold`) : ⚠️ le lac NE LIT PAS `ice`. Intégré sur la fenêtre du manteau qui repart de zéro quatre jours plus
  tôt, `ice` monte tout le jour et perd ~1,2 cm à chaque changement de jour : seuillé, il faisait geler et dégeler le lac TOUS les jours, quatre minutes
  réelles à chaque fois (mesuré sur 900 jours d'hiver). Le lac somme le gain net de glace (`iceRate`, la formule de l'étang, sortie de `packStep` au
  bit près) sur les **quatre derniers jours entiers, d'heure à heure** — une fenêtre calée sur la journée n'oscille plus. Mesuré : la rive prend 12,9 %
  du temps d'hiver, par vagues (une tous les ~16 jours de jeu, la plus longue 6 jours = 96 min réelles), jamais l'été.
- **La glace du lac** (`glace.js`) : la MÊME règle que l'étang (`iceThreshold`), distance étirée (`LAKE_DREF` 7 cases), épaisseur équivalente
  (`lakeIceEq` : `LAKE_K0` 5,35 → `ICE_T0`, `LAKE_K1` 6,35 → `ICE_T1`) — front, fêlures, bulles, neige posée sans une ligne de dessin de plus. La
  distance part de **toute terre** (`eau.js`, une EDT de plus pour le lac seul) : lue sur la berge meuble comme l'étang, le pied du quai restait libre
  pendant que la plage gelait. **Le fleuve ne gèle jamais** (rampe de seuil sur 8 cases, infini au-delà de `TOWN_RIVER_X`). La cuisson cache ses
  grandeurs fixes par région (`iceStatics`, 49 ms une fois ; 4 à 11 ms par cuisson) : **l'étang sort au bit près** (0 octet sur 6,8 millions, comparé).
- **Le patin** (`patin.js`, pur, joué par `verify-patin`) : l'élan (`GLIDE_K`, ~9 cases de lancée depuis la croisière 7,6), le virage large (seule
  la vitesse de travers est mangée), l'arrêt en travers à contresens (gerbe de glace), le choc qui renvoie un peu ; sans patins, la vitesse d'entrée
  continue presque seule, les bras moulinent 0,95 s, la chute, et au sol (`down`) la blessure. La collision laisse passer l'eau gelée **pour les
  joueurs seuls** (`townNav` intact : les habitants restent à terre) et la face du quai quand la glace est prise dessous (`townIceWalkable` — premier
  essai : on butait au pied du quai, vu en jeu). La canne refuse l'eau gelée.
- **La chute** : le contrat de la brûlure (`iceFall` : optimiste chez soi, gardée par l'hôte, `injured` seul rediffusé, zone remise à `farm` avec
  x/y), `ICE_INJURED_MS` = 15 min, soignable au pansement. La berge prévient une fois par session avant le premier pas.
- **Les poses** (`drawSkate`, fermeArt.js, découpées dans la feuille) : glisse en poussée alternée, arrêt, arrêt en travers, moulinet, assis sonné
  avec trois étoiles ; un pixel plus haut chaussé (la lame), bottines blanches. Sous une robe, seul le pied bouge (premier jet : la jambe emportait
  une demi-jupe). Celles des autres se DÉDUISENT (`skateSeen` : sur la glace, chaussés ou non, leur vitesse) — ⚠️ la ville dessine ses camarades par
  `drawCharacter(p)`, pas par `drawRemote` (la ferme) : branchée là-bas seulement, la pose était invisible en ville (trouvé en jeu). Les **traces de
  lames** et la gerbe sont LOCALES comme les empreintes (chacun creuse ce qu'il voit glisser, camarades compris), la neige fraîche les couvre.
- **Le chalet des patins** (`townSkateChaletSprite`, procédural, PROVISOIRE — prompt Gemini dans `docs/IMAGES-ET-BLENDER.md`) : au pied du ponton,
  4 × 2 cases, posé en passe finale au premier emplacement libre de `TOWN_SKATE_CHALET_SITES` ; ouvert l'hiver (lambrequin, guirlande, lanternes,
  patins en vitrine, emblème doré — aucun mot cuit), volets clos sinon. E au comptoir : le panneau, l'achat (`buySkates` → `resolveBuySkates`,
  450 or, portée et saison tenues par l'hôte). Au plan illustré aussi.
- **Bancs** : `verify-patin` 23/23 (neuf, falsifié règle par règle), `render-glace` 30/30 (+10 : le lac, falsifiés ; planche `tools/out/glace-lac.png`),
  `verify-vallee` 287/287 (+8 : le chalet, l'achat ; il a réclamé l'emprise du chalet au premier lancement), `verify-collision`, `verify-compo`,
  `verify-densite`, `verify-neige` 17/17, `verify-faune` 74/74, `verify-strings` (1 205 clés), `render-plan` verts.
- **Vu en jeu** (un client, hiver forcé, lac forcé à 6,0) : l'achat au comptoir (500 → 50 or), la descente du quai, la glisse, l'arrêt, le choc contre
  le ponton, les traces ; l'invitée sans patins : l'avertissement, la glissade, la chute, la maison. Les poses déduites de deux camarades injectés
  (chaussée qui file, déchaussé qui mouline puis tombe). **Pas vu** : deux vrais clients ensemble (dans ce montage, aucun des deux n'enregistre
  l'autre comme joueur distant, donc aucune position ne part — plomberie du harnais, `netCanBroadcast` exige déjà un camarade connu), la nuit sur
  la glace, le lac sous la vraie météo (forcé au menu). **Supabase : rien** (`inv.skates` vit dans le JSON du fermier).

## 2026-10-05 — LES BOIS DES COINS OUEST (livraison 1 sur 3)

Guillaume : « ajouter des arbres dans les coins. des forêts comme au sud est, mais dans la zone sud ouest » ; tranché : **sud-ouest en forêt, nord-ouest
épaissi**. `TOWN_WOODS_WEST` (fermeConstants.js) : deux tracés (polygones, côtés sur les bords de carte poussés AU-DELÀ du bord, sinon le coin
s'éclaircit), profondeur = distance signée au tracé + les trois octaves du sud-est (`townWoodPolyDepth`, exportée), et **la rampe du sud-est telle
quelle** (futaie 50 %, sous-bois d'herbes hautes à 97 % avec sa frange) ; plus de conifères au nord-ouest (0,58 contre 0,42). Plantés en passe
finale par hachages seuls (l'histoire du prolongement nord). ⚠️ **Les clairières qu'une futaie à 50 % referme sont ROUVERTES par construction**,
pas par un sel chanceux : parcours 0-1 depuis le quai (arbre de ces bois = 1, case libre = 0), on retire les arbres du chemin le moins coûteux vers
chaque poche (41 arbres sur ~490 au sud-ouest). Le couloir du train reste déboisé (x ≤ `TOWN_RAIL_X` + 2).
- **Bancs** : `verify-vallee` (ville d'une seule poche, 99,9 % des cases atteignables), `verify-collision`, `verify-compo`, `verify-densite`,
  `render-plan` verts. ~1 390 arbres en ville (~880 avant).
- **Vu en jeu** (automne, un client) : les deux bois, la lisière qui s'éclaircit, le sous-bois, le rail dégagé. **Pas vu** : sous la neige, la nuit.
  **Supabase : rien.**

## 2026-10-04 (nuit, suite) — L'OBÉLISQUE DE LA GRAND-PLACE AU PIXEL D'ÉCRAN, DANS SON ENCLOS

Guillaume : « l'obélisque est cheap pour l'instant, le pousser pour qu'il soit plus détaillé et beau ». Cadré avec lui avant d'écrire :
**civique à la française**, **calcaire blond de la fontaine**, **bornes et chaînes**, « **un tout petit peu plus élancé, pas abusé** », et
« **réagencer les deux bancs et les deux lampadaires en conséquence** ». Livraison SÉPARÉE de l'étoile reine.
- **Le dessin** (`plazaMonumentHi`, fermeArt.js ; cotes `OBELISK_GEO` au niveau du module) : la méthode de la fontaine — un canevas par cran,
  des formes assemblées au pixel d'écran, aucun lissage ; la rampe de pierre est maintenant COMMUNE (`PLAZA_STONE`). Deux marches à joints décalés,
  un socle portant une **plaque de bronze vert-de-gris** (lignes gravées, rivets, coulure verte sur la pierre), une moulure, un **dé à panneau creusé**
  et sa **couronne de laurier en bronze** à nœud de ruban, une corniche à larmier, un **fût tramé** (Bayer : la rampe de neuf tons faisait une marche
  qu'on lisait comme un joint), coulures sous le **pyramidion doré** (trois faces), lichens ; quatre **bornes** à tête en pointe de diamant et des
  **chaînes de fonte** en feston, leur ombre au sol. Le sommet passe de ~4,1 à ~5,1 cases ; le fût, de 3,2 à 4,5 fois sa largeur.
  ⚠️ **Le défaut « cheap » était une VALEUR** : l'ancien fût (#cfcabc, L 202) était plus PÂLE que le dallage (L 163) ; les faces sont maintenant un
  cran sous le sol, les dessus au-dessus. Le sprite natif est ce dessin au cran 1 (repli).
- **L'enclos EST la collision** : `TOWN_MONUMENT_FOOT` (4 × 2 cases), seule source pour le générateur, le dessin et `verify-vallee`. Posé en **passe
  finale** avec les déplacements (piège « une carte qu'on regénère ») : **bancs reculés d'un rang** (90/95, 75), **lampadaires avancés d'un rang** aux
  coins de devant de l'enclos (89/96, 80). ⚠️ Premier essai : lampadaires ÉCARTÉS d'une case — vu en jeu la nuit, un trou entre leurs flaques laissait
  l'obélisque dans le noir ; abandonné.
- **La neige** : en ville, toute case solide qui n'est pas un décor projette un bloc de BÂTIMENT (40 px) ; l'enclos faisait un pavé bleu de quatre
  cases (vu en jeu). Son ombre se lit maintenant au pixel sur les volumes du dessin (`obeliskCasterCell`) ; l'abri et les congères ne voient que le
  socle 2 × 2, comme avant.
- **Le dessin en jeu** (`drawScreenStone`, FermeGame.js) : la pose de la fontaine, sortie en fonction partagée (la fontaine l'appelle, inchangée).
  L'ellipse d'ombre de l'ancien obélisque est retirée : au bord sud de l'enclos, elle tombait sous la chaîne.
- **Bancs** : `render-rues` 35/35 (+6, falsifiés), `verify-vallee` 279/279, `verify-collision` 35, `verify-compo`, `verify-densite` (540), `verify-neige`
  17/17, `render-neige`, `verify-lumiere` 86/86, `verify-pluie` 34/34, `render-pluie` 24/24, `render-parc`, `render-escaliers`, `render-glace` 20/20,
  `verify-quete` 954/954, `render-etoile`, `verify-portee`, `verify-docs` verts.
- **Vu en jeu** (un client, cran 2 — la place impose ce dézoom) : midi, 22 h, sous 12 cm de neige à 14 h et à 22 h. Guillaume, à l'écran :
  « ce que je vois à l'écran est ok ». **Pas vu** : le fondu de zoom sur l'obélisque, la pluie (le dessin ne publie pas ses creux : pas de flaque
  sur les marches), à deux joueurs. **Supabase : rien.**

## 2026-10-04 (nuit) — L'ÉTOILE REINE À FLANCS DROITS

Demande de Guillaume en attente depuis septembre : « branches trop rondes ». **La cause n'était pas un réglage** : le contour de la reine
(`starWispRender`, `fermeArt.js`) interpolait le RAYON en fonction de l'angle, de la pointe au creux. En polaire, une droite n'est pas `r = a + b·θ` :
tout profil de ce genre (le `cos`, puis le triangle mêlé à 80 % du 13 septembre) bombe les flancs, et les branches restaient des lobes. Maintenant chaque
flanc de la reine est un vrai SEGMENT pointe → creux (`radiusQueen`), et le creux descend de 0,52 à 0,46 sans faire de pétales (c'étaient les flancs bombés
qui changeaient un creux profond en fleur). Quatre colonnes comparées sur planche (actuelle ; flancs droits à 0,48 ; à 0,46 ; à 0,46 avec un cerne à quatre
voisins, pointes d'un pixel) : **Guillaume a pris 0,46 au cerne ordinaire**. Les petites sœurs ne changent pas, au bit près.
- **Bancs** : `render-etoile` vert (191 contrôles ; la reine : 174 pixels de matière contre 82 pour une petite, 17 px de haut, bord sombre, îlots 0 %),
  `verify-portee` revenu au vert (l'échafaudage `app/audit-tmp` lit `window.HTMLMediaElement`).
- **Vu en jeu** (un client, `audit-tmp`, ferme, midi) : la reine qui suit le joueur aux crans 3 et 4, au repos et en marche (le rendu penché
  `starWispLive`). **Pas vu** : la reine en ville, la nuit (son halo), à deux joueurs. **Supabase : rien.**
- **Verdict sur le dallage civique HD (FIX-004)** : « garder, et c'est le modèle » — la même méthode servira aux autres sols de la ville. Rien de
  changé dans le code (il était déjà actif par défaut ; l'ancien dessin reste le repli pendant la fabrication et l'interrupteur du menu dev reste).

## 2026-10-04 (soir) — LE PARVIS DU TRIBUNAL D'UN SEUL DALLAGE, LA ROSACE EN PIERRE BLONDE

Deux demandes de Guillaume, dans l'ordre.
- **Le dallage autour du tribunal** (« deux textures dans la même zone ; l'ancienne ailleurs, jamais contiguë ») : `townPavingFamily` décidait la famille
  CASE PAR CASE dans un rectangle par monument (`PAVE_CIVIC`) ; le parvis réel du tribunal en débordait — un U de 140 cases de grès des terrasses accolé
  au dallage civique (haute résolution, FIX-004), coupé en ligne droite sur un sol de niveau ; et 50 cases de grès, la cour du Salon de coiffure, reliées au parvis de l'église par deux cases cachées derrière
  les arcs-boutants.
  Maintenant **une zone pavée d'un seul tenant n'a qu'une famille** : les rectangles sont des graines, toute la zone contiguë qui en touche une est civique
  (`townPavingZones`, mémoïsé par carte ; la carte est passée à `townPavingFamily` par ses deux appelants, le dessin et `townSnowEnv`). Le grès reste aux
  zones qui ne touchent aucun monument (Haute-Ville, gare, quais, belvédère) ; le marché est une zone à part. Mesuré sur la carte : 12 zones, aucune mixte.
  ⚠️ **Conséquence visible à juger** : la cour du Salon passe en dallage civique (elle touche le parvis de l'église).
- **La rosace de la fontaine** (« juste un jeu de couleurs propre et approprié » — le dessin ne change pas) : sept gris neutres proches de l'opus et des
  joints gris foncé → **une pierre blonde** claire et chaude, cousine du calcaire de la vasque, des joints de mortier chaud adoucis (45 de clarté sous la
  pierre au lieu de 80), une bordure plus sombre de la même famille. Trois palettes essayées sur planche puis deux en jeu : le sable franc (32 % de
  saturation en jeu contre 13 % au dallage : de la vannerie) et les anneaux ocre ou basalte (une cible) écartés ; retenue à 28 %.
- **La pluie et la neige sur la rosace** (vu en jeu en la jugeant, non demandé) : elles lisent les creux du sol par `townSnowEnv.jointAt`, qui ne
  connaissait que l'opus — sous l'orage, les flaques traçaient la grille des grandes dalles À TRAVERS la rosace. La rosace publie son masque de joints
  (`c.joints`, comme l'opus publie ses pierres) et `jointAt` le lit dans son disque : l'eau suit les anneaux.
- **Bancs** : `render-rues` (+2 contrôles : aucune paire de dalles voisines de familles différentes ; le parvis du tribunal civique jusqu'à sa dernière
  rangée — falsifiés : 42 paires et la rangée 68 en grès avec l'ancien découpage), `verify-densite` **revenu au vert** (les deux `imageSmoothingEnabled =
  true` de la carte ouverte, une réduction légitime, deviennent des EXCEPTIONS NOMMÉES ligne à ligne dans le banc ; falsifié une fois), `verify-pluie`
  34/34, `render-pluie` 24/24, `verify-neige` 17/17, `render-glace` 20/20, `verify-vallee` 279/279, `render-neige`, `render-neige-ferme`,
  `verify-collision`, `verify-compo`, `render-eau`, `render-parc`, `verify-docs` verts. `verify-portee` rouge sur la seule page jetable `app/audit-tmp`.
- **Vu en jeu** (un client) : le parvis du tribunal (bords ouest et sud) au cran 2, la cour du Salon ; la rosace à 11 h, 15 h sous la pluie, 18 h trempée,
  21 h 30. **Pas vu** : la rosace sous un manteau de neige (automne : la neige ne tient pas). **Supabase : rien.**

## 2026-10-04 — VERDICT DE GUILLAUME : MAISONS NETTES, SOLS ET OBJETS DE JARDIN PAS ASSEZ DÉTAILLÉS (rien de codé)

Guillaume, en jouant : « le réseau de chemins et de rues est super, le seul souci est le niveau de détail », puis « la netteté des maisons est super, mais les sols et les objets de jardin
sont pas assez détaillés », et « les arbres dégarnis d'automne sont pas au niveau de mes attentes ». **Pourquoi** (lu dans le code, pas mesuré en jeu) :
- Maisons, commerces, monuments et lampadaires sont posés **au pixel d'écran** (une image par cran de zoom, réduite d'une peinture d'environ 1 000 px : `lib-mip.mjs`, `townBitmapMip`).
- Le **sol** est dessiné case par case en pixels d'ART (tuile de 64 px = 4 × 4 cases : `townAsphaltSurface`, `townPavingFamily`, `townGrassSurface`… ; boucle de rendu `FermeGame.js` ~21200)
  puis agrandi par le zoom : au cran 5, un pixel d'art fait 5 × 5 px d'écran. Au zoom par défaut de la ville (2) une case fait 32 px : le gain vient d'une image maître riche réduite, pas de pixels en plus.
- Les **objets de jardin** (`planche3.js` : une boîte aux lettres fait 11 × 20 px de jeu) viennent de planches Gemini en pixel art à GROS BLOCS (8 à 12 px image par pixel de jeu ; la source de la boîte
  en a 86 × 158). **Les poser au pixel d'écran n'ajoute aucun détail : il faut les repeindre.** Seuls les lampadaires, peints plus fin, étaient dans ce cas favorable.
- Les **arbres** nus sont `bareTree` (procédural) : pas de squelette sous le feuillage, la chute ronge la couronne.
**Décidé** : le lot `refs/lot-gemini/` — `A` sols repeints en gardant le plan (la pluie, la neige, les flaques se DÉRIVENT de la peinture sèche), `B` arbres en trois images du même arbre au squelette
identique (feuillu / mi-chute / nu), `C0` six feuilles d'objets de jardin à repeindre depuis des découpes propres de la planche (`objets-ref/`), puis `C` à `E`. Guillaume produit les images chez Gemini.
**Option procédurale pour les sols** (question de Guillaume, 2026-10-04) : possible et plus sûre sur le plan — le générateur actuel garde le PLAN, rendu à ~256 px par case, plus une passe de détail
(joints irréguliers, pierres bombées avec carte de hauteur, grain, éclats, relief nord-ouest), puis réduction Lanczos à chaque cran ; la carte de hauteur nourrirait les flaques (`pluie.js` lit déjà « le creux
d'un pixel »). Risque : un style « rendu 3D » à côté des maisons peintes. La plomberie (atlas de sol par cran posé à 1:1, météo qui lit la nouvelle résolution) est la MÊME avec des images Gemini.
Prototype proposé : le dallage civique, comparé côte à côte avec sa version Gemini ; choix surface par surface.
**Pas fait** : aucun code, aucune image intégrée ; les « petits bugs » du pavage ne sont pas nommés ; aucune des pistes n'a été vue en jeu. **Supabase : rien.**

## 2026-10-03 — LA CARTE OUVERTE DE VALLEY TOWN DEVIENT UN PLAN ILLUSTRÉ

Demande : « une map plus belle et détaillée de VT ». Décisions de Guillaume en séance : **la carte OUVERTE seulement** (pas de
minimap), **un plan procédural** (pas une peinture Gemini : il reste vrai quand la ville bouge), **les bâtiments un par un**.
Pas retenus, donc pas faits : parchemin, zoom/déplacement, noms de rues et de quartiers, légende et filtres.
- **`planVille.js`** (nouveau) : `buildTownPlan(tw)` rend la ville à `PLAN_S = 8` px par case (1792 × 1344), UNE fois.
  Sol au pixel (grain par revêtement : pavés, briques, dalles, goudron ; relief éclairé du nord-ouest ; eau à profondeur et
  rides), berges, bordures de chaussée, ligne médiane pointillée du goudron, rambardes de pont, haies et clôtures en traits,
  ombres portées, **chaque bâtiment avec son toit** (deux pentes, faîtage, cheminée, porte ; croupe pour le tribunal et la
  mairie, clocher pour l'église, auvent pour les commerces, toit crevé pour la ruine), arbres en couronnes, petit décor,
  fontaine, rose des vents. **Tout se dérive du monde et des constantes** (`townAllHouses`, `townHouseFoot`, `TOWN_COURT`…) ;
  les « remises » sont les composantes de cases pleines que rien de connu ne couvre.
- **`FermeGame.js`** : `buildTownMinimapBase` appelle le plan ; `drawTownMap` le rééchantillonne UNE fois à la taille d'écran
  (`townMinimapScaledRef`, plus de `drawImage` à fort rapport à chaque image), calcule la taille en largeur ET en hauteur (le
  CSS rétrécissait le canevas, en `image-rendering: pixelated`, c'est maintenant `auto` en ville), pastilles claires sous les
  emojis des repères. Le fond de la ferme, le plan du tribunal, le GPS, les joueurs et les résidents : inchangés.
- **Banc : `tools/render-plan.mjs`** (9 contrôles, falsifié une fois). **Vu en jeu** (fenêtre 800 × 600 puis 1440 × 900),
  lancé via `fake-supabase` + une page jetable, supprimée. **Pas vu** : le plan sous un autre cran de fenêtre (mobile), avec
  des résidents et des joueurs nombreux, ni le clic GPS sur le nouveau plan (le gestionnaire n'a pas changé).
- ⚠️ **Dettes** : le MODÈLE exact d'une maison (choisi par R) ne se lit pas dans la ville générée — la teinte du toit vient du
  quartier ; les toits des remises sont génériques (8) ; le halo sombre autour de la terrasse de la haute-ville est un peu
  fort ; la lettre N de la rose des vents n'est vue qu'en jeu.

## 2026-10-02 — LES LAMPADAIRES DE LA PLANCHE 3 SONT POSÉS AU PIXEL D'ÉCRAN, « COMME LES MAISONS »

Le candélabre (riches) et la lanterne sur potence (modestes) étaient ramenés à la grille des gros pixels par
`import-planche3.mjs` (médiane 3 × 3, pas 7,5) : Gemini les a peints sur ~420 px, le jeu en gardait 59, le fût
tombait à 1 px et les lanternes s'empâtaient. Décision de Guillaume : une image PAR CRAN de zoom, 1 px d'image =
1 px d'écran, comme les maisons.
- **`C.TOWN_LAMP_BITMAPS`** (fermeConstants.js, `rich` / `poor`) : même format que `TOWN_BITMAPS` (`townBitmapMip`
  rend URL et taille), au sens près — `day` est la lanterne ÉTEINTE, `glow` la ALLUMÉE : deux images entières, parce
  qu'une lampe s'allume d'un coup (`LUM.lampLit`). `disp × dispH` = le canevas du sprite NATIF, ombre comprise :
  l'image le recouvre exactement, donc la lumière lue sur le natif (`S.lampGlass`), le pied, le tri et la
  collision ne bougent pas. Le natif reste le repli (image pas chargée) et ce que l'eau reflète.
- **`tools/build-lampadaires.mjs`** les fabrique depuis la planche : détourage et cadre de l'import
  (`tools/lib-planche3.mjs`, sorti de `import-planche3.mjs` : `classify`, `cutObject`, la boîte de chaque lampadaire,
  UNE déclaration), détourage au PLEIN résolution puis Lanczos-3 de `lib-mip.mjs`. Trois soins appris sur la
  planche : le liseré rose du JPEG déborde de 2-3 px (deux couches de plus retirées, mais jamais un contour SOMBRE :
  il se pointille — on le désature) ; l'ombre de Gemini n'est gardée que sous le pied (la lueur violette des
  lanternes, un peu plus sombre que le fond, dessinait des griffonnages le long du poteau) et nettoyée ; le verre
  éteint (rampe gris-bleu des lanternes des planches 1 et 2) se reconnaît à sa chaleur ET sa clarté — le bout du
  poteau modeste est chaud aussi, et virait au gris.
- **`drawScreenLamp`** (FermeGame.js) : pose du cran courant (`screenBitmapPick(SB, zoom, key)`, `key` = l'état), les
  deux états du cran chargés ensemble ; pas pendant un reflet. **La neige** (`NG.snowCapPixels`, `k`) lit les pixels
  de l'image d'écran : épaisseurs et tirage en pixels d'ART (× `k`), un dessus doit faire ≥ 1,2 px d'art de large
  (le flanc incliné du pied se bordait d'un pointillé), la couche n'est ni plus épaisse que la moitié de l'objet
  qui la porte (un bras de 3 px disparaissait) ni plus haute que la moitié de sa largeur, l'enfouissement ne
  touche que les colonnes du pied (pas le dessous des lanternes). `k` = 1 : l'ancien dessin, au bit près.
- **Banc** : `verify-planche3` §6 (55/55) — le centre du verre allumé tombe à 1,25 px natif du verre du natif aux
  cinq crans (0,45 aux crans 2-5, 1,11 au cran 1, où le verre tient en 4 × 6 px), le pied de l'image sur le pied
  natif, aucun pixel d'objet sur le bord, allumer ne change que le verre (≤ 5 %) ; falsifié (cadre décalé de 3 :
  2,4 px) et le défaut du premier jet (le bout du poteau changeait : 35 %). `verify-densite` couvre la table.
  **Vu en jeu** : candélabre allumé de nuit, éteint de jour, sous la neige ; lanterne modeste sous la neige.
  **Pas vu** : les crans 3 à 5 en jeu (la fenêtre de l'app ne dépassait pas le cran 2), le reflet dans l'eau
  (natif, inchangé), un lampadaire à deux verres sous l'orage.

## 2026-09-30 (reprise) — LES FEUILLES TOMBENT PAR BOUQUETS, LE POMMIER GARDE SON TRONC CHAULÉ L'HIVER

Guillaume, sur la chute livrée le matin : « c'est tout de même très très moche, on dirait que la forme générale
de l'arbre est rongée, pas que les branches se dénudent ». Le premier jet perçait l'IMAGE d'automne pixel par
pixel : le cerne restait en éclats dans le vide, la couronne partait en miettes (29 à 68 morceaux à mi-chute),
et des feuilles flottaient au-delà des rameaux de l'arbre nu, plus étroit que la couronne.
- **Les essences en code** (chêne, érable, bouleau, pommier, cerisier, magnolia, toutes tailles) redessinent
  leur couronne par leurs propres bouquets (`fallClumps`, mode `fall` de `townTreeSprite`, fermeArt.js) :
  chaque bouquet a sa fenêtre de chute (nombre d'or autour de la couronne : les trouées en font le tour),
  rétrécit sur place puis glisse vers la pointe de rameau la plus proche de l'arbre nu (`bareTree` rend
  `tips` et `twigs`) ; des grappes semées sur les rameaux, cachées sous la couronne pleine, se découvrent à
  mesure qu'elle s'ouvre — les dernières au bout des branches, jusqu'à ~95 % ; une grappe n'est cernée que
  du côté de l'ombre ; l'ombre portée pâlit avec le feuillage restant. Le magnolia (bouquets déjà au bout de
  son bois) tombe plus franchement : rétrécis lentement, ses bouquets faisaient des sucettes.
- **Le pommier de la planche** : bouquets découpés dans son image (`FL.clumpThin`) ; **et son hiver change**
  (`appleWinter`) — la charpente nue semée dans sa boule, sous laquelle le tronc CHAULÉ et le nichoir de l'image
  restent (le tronc devenait brun au dernier jour de l'automne, et les branches du pommier en code dépassaient
  de la boule dès le premier cran). Le fût d'un arbre peint se repère par `FL.trunkRegion` (rangée étroite OU
  coupée ; ce qui touche le fût).
- **Le saule** perd ses feuilles par mèches (`FL.strandOrder`, un bruit étiré en hauteur) ; son ombre peinte
  pâlit d'un bloc.
- Cache par cran gardé par USAGE (les arbres visibles s'étalent sur ±4 crans ; le premier jet jetait un cran à
  chaque arbre dessiné), pages de 512².
- `verify-feuilles` §6 (7 contrôles, 29/29) : aucun éclat, deux morceaux au plus jusqu'à 30 %, rien loin du
  bois à 75 %, jamais de retour, des feuilles à 90 %, pas de saut au premier cran (COMPARÉ à un cran courant) ;
  chaque mesure rejoue le premier jet et le voit rougir. Planche : seize arbres. Vu en jeu à 60/72/84 % de
  saison (verger au nord de la gare).
- Au passage : `verify-cycle` rougissait sur `L.s === 2` (la pose d'une feuille du tapis, lue comme un indice
  de case de la barre) — le champ s'appelle `sz`.

## 2026-09-29 (jour) — LA MÉTÉO PAR LIEU, LA NEIGE SUR LA FERME, LE MAIRE PLUS FACILE

Guillaume : « une cohérence météo ferme/ville mais qui ne soit pas toujours simultanée (bien que fréquemment
la même) — il peut pleuvoir sur l'une et pas sur l'autre au même moment de la journée. Mais s'il neige, alors
synchroniser les deux. Je veux donc amener la neige sur la ferme, et tu t'assureras que les animations de
cratères et la quête sont jouables avec la neige. Rendre la négociation avec le maire plus facile. »
Tranché avec lui avant de coder : **un jour sur cinq** diffère ; neige **sol + traces + décors** ; sur le
champ, **neige fine, sillons lisibles** ; le maire, **un essai ordinaire signe**.
- **La météo par lieu** (`meteo.js` § 3 bis, `placeDayWeather`, `placeOf`) : la VILLE garde son tirage au bit
  près (tout ce qui la lisait est inchangé) ; la FERME en dérive le sien, pure fonction du jour. Tout jour de
  neige est identique des deux côtés, épisodes compris, et aucune divergence ne tire de neige ; l'hiver, elle
  n'ajoute jamais de pluie (elle ferait fondre un seul des deux manteaux). Formes : le front décalé de 40 à
  150 min, l'intensité voisine, un temps propre (sec contre mouillé), le ciel (couvert contre dégagé).
  ⚠️ **Le premier jet mouillait la ferme à chaque jour sec divergent** : un jour d'été sur trois contre un sur
  six en ville ; le tirage « mouillé » d'un jour sec est maintenant ÉQUILIBRÉ sur ce que la divergence assèche
  (mesuré : 17,6 / 17,6 % l'été). Le forçage du menu dev vaut pour les deux lieux ; la faune, les flaques et la
  fumée lisent la ville ; le ciel, la pluie, la neige et le tonnerre lisent le lieu du joueur ; la prévision
  du matin est celle de la ferme, plus « En ville : … » quand elle diffère ; le menu dev affiche 🌾 / 🏛️.
  `verify-meteo` §11 (19 contrôles, trois falsifiés : fréquence, neige désynchronisée, climat déséquilibré —
  ⚠️ le contrôle de fréquence comparait d'abord à `PLACE_SPLIT` lui-même, donc suivait la constante : il tient
  maintenant le chiffre de Guillaume).
- **La neige de la ferme** : le MÊME champ que la ville (`NG.makeSnowField`) sur la carte de la ferme, avec sa
  lecture du sol (`A.farmSnowEnv`, hook `classify` de `buildChunkStatic` — ⚠️ aucune constante de la ville lue :
  sans lui, la fontaine de la ville dallait un pré de la ferme). Classe neuve `TILLED` : la neige comble le
  creux du sillon (≤ 3,2 cm) et laisse la crête à nu (≤ 3 mm — à 1 cm, les trois quarts des crêtes
  blanchissaient) ; le bourrelet d'un pas n'y relève rien. Pas de neige sur l'eau, le chantier de pont, le
  PASSAGE SOMBRE (indice de jeu) ; les rails nus sur un ballast blanc ; le quai balayé ; la berge de sable
  s'amincit sur dix pixels (sans elle, la rivière en tuiles devenait un escalier dur sur fond blanc). Ombres
  portées calées sur le DESSIN (vu en jeu : une case entière dessinait un pavé) : la maison par ses murs
  (colonnes 8 à 87 du sprite — un liseré blanc l'encadrait), la clôture par la ligne de ses poteaux
  (`A.farmFenceKind`, désormais lue aussi par `fenceKindAt`), rien pour le mobilier. Empreintes locales (moi,
  les autres, les résidents, chevaux, loups, lapins), pieds enfoncés, ombres bleues. Chapeaux de neige
  (`snowCapCanvas`) sur rochers, souches, clôtures, murs, puits, lampadaires, épouvantails, moulins, chaudrons,
  bac ; charge des branches (`treeSnowMix`) sur chênes et pins ; toits (`snowRoofPixels`) de la maison, la
  boutique, la grange, la gare ; les buissons sauvages prennent l'hiver des massifs de la ville (brindilles,
  persistant terni) au lieu de fleurir sous la neige (`drawFarmBush`, paramètre `winter`).
  ⚠️ **La ferme change sous la neige** : `farmSnowSync` compare la carte à sa dernière image ; un changement de
  SOL ne relit que les pixels de la case (`invalidateGround`, mode `only` de `buildChunkStatic` — rebâtir une
  parcelle coûte 14 à 80 ms, mesuré : un à-coup à chaque coup de houe) ; un changement d'OBJET est regroupé et
  différé d'1,5 s (`refreshFields` + `invalidate`).
- **Les cratères sous la neige** (`setMelts`) : un trou chaud fait fondre la neige sur un peu plus que sa
  gerbe (ferme : toujours ; ville : tant qu'il est chaud et pas encore bassin de verre) ; le sol dégelé est
  détrempé (sinon une pelouse d'été vive) ; les rides du vent ne posent plus de flocons au fond du trou.
  ⚠️ Relire d'un coup le disque du grand cratère coûtait 260 ms : les parcelles touchées se rebâtissent une par
  image. Aucune règle de quête ne lit la météo ni le sol (vérifié) ; **vu en jeu** : la chute, le cratère
  fondu, l'invite « E : fouiller le cratère ». **Pas vu** : la fouille elle-même (la touche E de
  l'automatisation n'a déclenché la fouille NI avec NI sans neige — un artefact du harnais, pas mesuré plus loin).
- **Le maire plus facile** (`fermeConstants.js`) : seuil 75 → 70, plafond de fuite par échange 4 → 3, élan
  0,3 → 0,1, glissement 3 s × 1,7 → 1,5 s × 1,3, confiance 6 → 5 points par cran. Choisi par simulation
  (240 essais ordinaires) : le seuil seul faisait signer le jeu TOUT TIÈDE (quinze fois sur soixante à 65) ;
  l'élan et le glissement n'aident que qui a de bonnes réponses. `verify-maire` 139/139 (deux contrôles neufs,
  falsifiés sur l'ancien réglage ; celui « la bourde coûte la signature chez Bonnefoy » remplacé par
  l'intention — les mains vides, un essai ordinaire échoue presque toujours : 0/120). Détail : `QUETE.md` §16.4.
- Bancs : les 33 `verify-*` verts ; `render-neige-ferme` (neuf, 12 contrôles, planches `neige-ferme-*`) ;
  `render-neige`, `render-pluie`, `render-buissons`, `render-buis` verts ; `no-undef`, bundle, `next build`.
  **Vu en jeu** (échafaudage local, Chromium) : la ferme sous 12 cm à midi et à l'aube, les traces, la maison,
  les clôtures, la boutique, les arbres, les buissons d'hiver, la gare, la chute et un cratère fondu.
  **Pas vu** : à deux clients, un jour de pluie divergent en vrai, la neige qui tombe et s'accumule en temps
  réel sur la ferme (le menu dev pose l'épaisseur), le labour sous la neige en jeu (tenu par le banc).

## 2026-09-29 (fin de nuit) — AUDIT DE LA PLUIE, CORRIGÉ

Guillaume : « les flaques ne doivent pas être trop distrayantes, elles n'apparaissent qu'en cas de forte pluie ;
si la pluie est fine, pas de flaques ni de torrent, juste les plocs, et les pieds du joueur / PNJ qui font de
petites éclaboussures ». Audit vu en jeu (zoom 3, midi, pluie forcée, la même image avec et sans la couche
mouillée), puis corrections :
- **Seuil** : `PUD_MIN_RAIN` 0,18 → 0,5 — une averse (0,28 à 0,5) remplissait les ornières. L'eau qui coule au
  caniveau suit `PL.runOf` (la pluie de l'image, 0 → 1 entre 0,5 et 0,8), plus l'humidité du sol (0,88 sous
  une averse). `verify-pluie` §4 bis tient l'averse (aucune flaque, rien ne coule) et l'orage.
- **Le caniveau était posé SUR la bordure** : il se lisait sur `aux` (distance au bord de la BANDE de rue), et
  les 4 premiers pixels de la bande sont la bordure dessinée. Nouveau canal `gut` de la parcelle statique
  (neige.js, lu par la pluie seule) : 255 sur la bordure, 1 + la distance à son pied, par côté, là où une
  bordure est dessinée. Épaisseur écrite une fois : `C.TOWN_KERB_PX` (lue par `kerbW`, `ROAD_EDGE_KW`, `gut`).
  Mesuré sur l'ancien code : 37 % de la bordure en flaque, 23 départs d'eau sur 23 sur la pierre levée.
- **Le quai en bois de la gare** portait la grille de joints du dallage dessous (`drawStationTile` le peint
  par-dessus le sol) : `wetCls` le lit comme un tablier.
- **Le reflet de ciel des dalles**, tramé une case sur deux au bruit bleu, faisait « granité » : retiré.
- **Les pieds** : une gerbe de deux gouttes à chaque foulée (bottes, enfants, sabots) sous la pluie, ou dans
  une flaque même après ; un rond en plus dans une flaque. Locales, rangées avec les plocs (`rainStep`,
  FermeGame.js ; branchées dans `snowWalk`, donc chez tous les marcheurs de la ville). Pas à la ferme.
- **Les ronds des flaques** se posaient au sol non décalé de l'altitude (48 px par niveau) : corrigé, pas vu.
- Bancs : `render-pluie` 24/24 (quatre contrôles neufs ou réécrits, tous rouges sur l'ancien `pluie.js` ;
  l'ancien contrôle du caniveau tenait le DÉFAUT : il vérifiait l'eau sur `aux` ∈ [2, 3), la bordure),
  `verify-pluie` 34/34 (falsifié : ancien seuil → l'averse fait p 0,51), `verify-neige` 17/17,
  `render-neige` vert ; `no-undef` et bundle propres. **Reste** : filaments d'ornière clairs, dallages sans
  vraie flaque — rares désormais (orage seulement).

## 2026-09-29 (nuit, suite) — LA PLANCHE 3 BRANCHÉE, LA PLUIE (12b), LE JOUR QUI CHANGE ET LA FUMÉE (12c)

Guillaume : « fais 1 » (brancher la planche 3), puis « 12b et 12c ensuite » ; le café « Chez Juliette » et le
restaurant sont à écrire dans la documentation comme PRIORITÉS, pas à faire tout de suite (voir la ligne 15 du
tableau des phases). Deux retours en cours de route : sur les flaques, « elles ne doivent pas ressembler à des
zones surélevées : leur comportement naturel est de combler des aspérités du sol, pas de recouvrir comme un
manteau, ou bien on fait l'eau couler » ; puis « comme la pluie est fréquente, il est normal que je sois
hyper exigeant sur l'aspect des surfaces ». Les deux sont pris comme critère permanent.
- **La planche 3, dans le jeu** (`verify-planche3`, 31) : `planche3Sprite` (fermeArt.js) rejoue le sprite,
  l'ombre de Gemini (`'~'`) devenue une ombre translucide CUITE (donc les décors de la planche rejoignent
  `PLANCHE_PROPS`), et la lanterne éteinte de jour (le verre est reconnu à sa COULEUR, pas à un hexadécimal :
  la palette est re-quantifiée à chaque réimport). Le pas propre à chaque objet (`step`, catalogue de l'outil)
  n'avait jamais servi — la découpe lisait la feuille échantillonnée au pas commun : une feuille par pas
  maintenant, et des tailles humaines contre la porte (boîtes aux lettres 1,3 à 1,6 m, jardinière 2,2 m,
  urnes 2,4 m, candélabre 4,2 m, portail 2,3 m). `TOWN_PROP_ART` et `townPropBox` connaissent les trois
  planches ; `TOWN_PLANCHE3_KINDS` est DÉRIVÉ de la table (une ligne de rendu pour les dix-neuf décors).
  ⚠️ `planter` et `lamp` n'entrent PAS dans la table d'emprise : leur donner une emprise change ce que les passes
  suivantes acceptent autour d'eux, donc les arbres, donc la carte.
  · **Jardins par rang** (passe finale du générateur, SANS un tirage, sur des cases restées libres) : boîte aux
  lettres à l'allée (fonte / bois peint / tôle), deux objets par jardin dans un CYCLE par rang — riche : vasque,
  pots d'herbes, salon, balançoire ; classe moyenne : salon, tonneau, linge, pots, balançoire, bois ; modeste :
  bois, linge, brouette, tonneau, clapier. Mesuré : 90 objets, boîte aux lettres dans 31 parcelles sur 34.
  Un objet haut (> 21 px) reste sur les flancs (il cacherait les fenêtres) ; derrière une GRILLE (28 px avec
  ses piliers, mesuré sur `townFenceHeights` ; les autres matières font 13 à 16 px), rien devant le mur — vu en
  jeu, le tiers bas d'une vasque disparaissait derrière le muret. Empreinte de la carte identique (FNV du sol,
  des arbres, des altitudes, des clôtures, des portails et des potagers, tenue par le banc).
  · **La place** : les huit jardinières deviennent celles de la planche (été / hiver, l'hiver a sa terre nue :
  `planter` sort de `WINTER_PROP_MODE`), deux urnes de part et d'autre de l'axe de la porte de la mairie.
  · **Les lampadaires par rang** (`townLampArtAt`, une lecture de `townRankAt` : le générateur ne sait rien de
  ce choix) : candélabre à deux lanternes chez les riches (deux verres déclarés, deux flaques de lumière),
  lanterne sur potence chez les modestes, le lampadaire d'origine entre les deux. Mesuré : 38 / 21 / 16. ⚠️ Le
  candélabre est le premier lampadaire à deux verres : `litGlassOf` sépare les verres par composantes connexes.
  · **La maison hantée** : ronces (grandes, petites), herbes sèches sur l'allée (celles qui touchent le dallage
  retombent sur les petites), portail rouillé au bout de l'allée, centré sur ses deux colonnes (`ox`), traversable
  (exception nommée de `verify-vallee`, comme les dalles) ; les dalles sous le portail s'effacent.
- **12b, LA PLUIE** (`pluie.js`, `verify-pluie` 33, `render-pluie` 22) : le sol se souvient de la pluie. Même
  architecture que la neige, dont elle réutilise les parcelles statiques (`snowField.staticOf`) : deux grandeurs
  intégrées sur la météo des deux jours passés (l'humidité `w`, qui monte à 5/h de pluie et sèche selon la
  saison, le soleil, le vent ; le niveau des flaques `p`, qui ne monte que sous une vraie pluie et sèche à
  VITESSE CONSTANTE — une flaque rétrécit puis disparaît, elle ne décroît pas en exponentielle). Au pixel :
  trois niveaux d'humidité (sec, humide, trempé) par PLAQUES (l'ordre de couverture de la neige, réemployé comme
  ordre de séchage ; l'ombre sèche en dernier), tramés au bruit bleu. ⚠️ **LES FLAQUES COMBLENT UN CREUX** : le
  premier jet (taches lisses d'un bruit large, claires, aux bords nets) se lisait comme des plaques surélevées
  (retour de Guillaume). Elles suivent maintenant CE QUE LE SOL A DE CREUX — sur un dallage les joints d'abord
  (l'eau y coule en filets), le bord de chaque dalle, puis les creux larges ; sur la chaussée les ornières et le
  caniveau —, plus SOMBRES que le sol, transparentes (on lit les joints dessous), le ciel n'y revient que par de
  courts traits horizontaux et un filet clair au bord sud ; mesuré : à 0,8, 5 % seulement de leurs pixels ont un
  carré de 5 × 5 tout en eau (44 % avec le premier jet, falsifié). **L'eau coule** : un éclat glisse le long du
  caniveau (`flowPoints`, en fondu à chaque bout), les gouttes tombant dans une flaque y font un rond (le rond de
  l'eau du port, réemployé) et les points de ronds sont semés DANS les flaques. Sous un sol trempé, la flaque
  de lumière des lampadaires s'étale (+20 % de rayon) et leur verre se reflète en deux taches sous le poteau.
  La couche est un atlas de parcelles (un canevas de plus, alloué à la première goutte), posée case par case
  AVANT la neige. Vu en jeu : place et rue en pluie forcée, de jour ; la nuit sous la pluie ; les rues
  pavées. **Pas vu** : à deux clients, le printemps, l'été (les flaques y sèchent en deux heures de jeu), un
  vrai iPad, le zoom manuel autre que 2 à 4.
- **12c, LA DURÉE DU JOUR** (`fermeConstants.js` `SUN_HOURS`, `sunHoursOf`, `skyBoundsOf` ; `lumiere.js`
  `skyAt(t, bornes)` ; `verify-jour` 40) : le ciel se calcule depuis le LEVER et le COUCHER de la saison
  (hiver 8 h 30 → 16 h 30, printemps 6 h 30 → 19 h 30, été 6 h → 21 h 30, automne 7 h 30 → 18 h — LA table de la
  fonte de la neige, qui l'attendait), interpolés en cosinus entre les centres de saisons (une pure fonction de
  l'horloge réelle : rien ne saute au changement de saison, écart maximal 2 minutes de jeu d'une heure réelle à
  la suivante). Lever 6 h / coucher 19 h redonnent EXACTEMENT les cinq constantes du ciel de référence. Les
  lanternes et les fenêtres suivent (elles lisent le ciel) : les premières s'allument à 14 h 50 l'hiver, 16 h 20
  l'automne, 17 h 50 au printemps, 19 h 50 l'été. ⚠️ **Le gameplay ne bouge pas** : `E.isNightTime` (les lapins et
  les loups de l'hôte) reste sur le ciel de référence sans bornes ; seul le ciel visuel (`daySkyBounds`) suit.
  La faune garde ses horaires écrits en heures (papillons 8 h → 19 h, lucioles 21 h 15 → 1 h 30, canards...) :
  à faire suivre plus tard si on veut.
- **12c, LES CHEMINÉES** (`fumee.js`, `verify-jour`, `render-fumee` 5) : cinq modèles de maisons ont une
  cheminée peinte (S1, S2, S3, N1, N2 ; S4 n'en a pas), posée dans le repère de RÉFÉRENCE de l'image
  (`TOWN_HOUSE_MODELS[..].chimney`, mesurée sur les références avec une grille) et mise à l'échelle de la porte
  comme une fenêtre. Le feu est une pure fonction du temps et de la maison (saison × part du jour × seuil de la
  maison × temps qu'il fait : l'été, un soir de pluie, quelques poêles se rallument) ; les bouffées se LISENT dans
  l'horloge (aucun état : deux lectures du même instant sont identiques, un onglet masqué ne fige rien),
  montent, gonflent (1 → 4,2 px), pâlissent, penchent au vent. Seulement chez qui HABITE (parcelle avec
  propriétaire, maison de ville) : une maison à vendre est froide. **Pas vu de près** : la fumée dans la lueur
  des fenêtres la nuit (elle est peinte avant le voile de nuit, donc plus sombre que le ciel), un vrai zoom.
- Bancs : les 61 verts (33 `verify-*`, 28 `render-*`, dont `verify-planche3`, `verify-pluie`, `render-pluie`, `verify-jour`, `render-fumee`,
  neufs), tous falsifiés sur le VRAI défaut quand il existait ; `no-undef`, bundle, `next build` verts.
  **Supabase : rien.** ⚠️ Un échafaudage temporaire (une page `app/devtest`, un téléport de dev par
  `window.__tp`, un contour de débogage des décors) a servi à regarder et a été RETIRÉ avant de finir.

## 2026-09-29 (nuit) — LA PLANCHE 3, REÇUE ET IMPORTÉE (branchée ensuite : voir au-dessus)

Guillaume a déposé `refs/planche3-jardins.jpg` et `refs/planche3-place.jpg` : **des JPG, Gemini ne lui offre
pas d'autre export**. À l'œil : 28 objets (dont les deux étalons ; 26 importés, voir plus bas), la facture des deux premières planches
est tenue, le grain de pixel aussi. Écartés ou à trancher : un petit panneau de planches sur tréteau que
personne n'avait demandé (B, en bas au milieu — jeté, aucune fonction) ; la boîte aux lettres en tôle à
drapeau rouge, qui lit américaine dans un village à colombages ; le banc rustique et le banc en fonte verte, **écartés par Guillaume** (« les bancs sont très bien
comme ils sont ») : non importés, seul le banc ÉTALON est gardé pour l'échelle. Reste à trancher : la boîte aux
lettres en tôle. **Guillaume a dit « on importe pas tout de suite » après que l'import avait tourné, puis « on en
reparle »** : garder ou retirer `planche3.js` est une question ouverte.
- **`tools/import-planche3.mjs` → `planche3.js`** (26 sprites, `PLANCHE3`) + `tools/out/planche3-importee.png`
  (×4 sur herbe, avec une règle : personnage de 23 px, case de 16). Le format est celui des planches 1 et 2,
  plus `'~'` (l'OMBRE que Gemini a peinte, violet foncé — pas grise) et `foot` (dernière rangée de l'objet).
  JPG lu par `sips` (aucune dépendance) ; fond pris par la TEINTE (`min(r,b) − g`, le magenta bruité mesure
  255,16,255 ± 2) ; l'ombre est plus SOMBRE que le fond, la lueur des lanternes plus CLAIRE (elle disparaît,
  la lumière du jeu fait la sienne) ; le liseré rose des bords est retiré (falsifié : 1 069 pixels rosés sans
  ce retrait, 16 avec). Déterministe (deux passes, même empreinte).
- **Échelle 5,4 px image par pixel natif**, dérivée des étalons : le banc retombe sur ses 36 natifs
  exactement, le lampadaire sur 50 pour 48 (+4,2 % ; la planche 2 le lisait déjà +4,8 % : c'est un témoin qui
  dérive, le banc est l'étalon fiable).
- ⚠️ **TOUT ARRIVE GRAND, ET C'EST LA PRINCIPALE SUITE.** Cette échelle est celle du banc du jeu, chunky (36 px
  de large = 2,7 m à 13,5 px/m) : boîtes aux lettres 2,1 à 2,7 m, vases 4,1 à 4,3 m, candélabre 5,9 m, la
  jardinière d'été 61 × 44 contre 37 × 32 pour `roseBox`. Se règle objet par objet (`step` de son entrée dans
  le catalogue : un pas plus grand = un objet plus petit, au même grain de pixel) et **se juge EN JEU** à côté
  d'un personnage, jamais sur la planche de contrôle.
- **Rien n'est branché.** Aucun fichier du jeu n'importe `planche3.js`. Ce qu'il faudra le jour du placement :
  un rejoueur (sur le modèle de `planche2Sprite`, fermeArt.js) qui peint `'~'` semi-transparent, ou pas ; poser
  le sprite par `foot` et non par le bas du canevas (l'ombre est dessous) ; étendre `townPropBox`
  (fermeConstants.js) qui ne cherche que dans `PLANCHE`/`PLANCHE2`, sinon le générateur cesse de connaître
  l'emprise des nouveaux décors. **Pas vu en jeu. Supabase : rien.**

## 2026-09-29 — LES SAULES, LA SCÈNE TRISTAN/JÉRÔME, ET 7b (LAMPADAIRES, BANCS, ALLÉE HANTÉE)

Guillaume : les buis de la veille sont « laids et simplistes, un peu comme la texture des haies qui entourent
cimetière et jardin botanique » (une session cloud a remis l'ancien rendu par défaut, `TOWN_BUIS_LEGACY`,
sans effacer `buis.js` ; « nous y reviendrons ») ; « les saules pleureurs semblent avoir rétréci » ; puis
l'ordre : le bug Tristan/Jérôme d'abord, puis 7b. Décidé avec lui : tout objet neuf de 7b vient d'une
PLANCHE GEMINI (plus de végétation dessinée en code), les lampadaires ont un modèle par rang (planche), les
commerces se font dans une séance à part.
- **Les saules** : leur dessin n'avait pas bougé d'un pixel depuis la planche (45 × 53, mesuré avant la
  phase 11, avant la neige, et le jour même). Deux choses les écrasaient. (1) **La phase 11 autour d'eux** :
  sur les seize saules de la ville, quatre avaient un grand arbre (×1,5) ou un trapu DEVANT eux (la moitié du
  saule mangée, tronc compris : « le même saule mais plus court ») et huit un grand juste DERRIÈRE. Un grand
  ou un trapu dont la couronne toucherait un saule redevient adulte (`willowNear`, `townTreeSize`) : plus
  aucun saule touché, dix arbres redevenus adultes. (2) **L'hiver de la phase 12a** : le saule nu était le
  saule procédural en vase, 31 × 48. Il est maintenant tiré du saule de la planche (`willowWinter`) : même
  silhouette (43 × 50), les crêtes de ses mèches en rameaux dorés, les mèches sombres en jours, les
  charpentières vers chaque lobe, la neige sur le dessus du dôme et sur les branches seulement. Premier jet
  refusé à la planche : mèches claires gardées en bloc (un feuillage d'automne) et cerne seul autour des
  jours (du fil de fer).
- **Les grands saules** (« quelques rares saules un peu plus grands, pas trop ») : deux sur seize (l'étang du
  parc, la rive sud), ×1,2 (`willowGrandData`) — la même GRILLE de la planche, allongée par des colonnes et
  des rangées dédoublées là où la copie ne se voit pas (les mèches sont verticales) ; aucune couleur neuve,
  pixel de la même taille, vent, saisons et jitter d'automne compris ; son hiver aussi.
- **Le bug Tristan/Jérôme** (« l'un ou l'autre reste figé et déroule son texte seul ») : la CIBLE d'une
  provocation pouvait descendre en ville pendant la course (30 % toutes les 18 s) ; l'instigateur courait
  alors vers des coordonnées de Valley Town lues sur la ferme, la scène démarrait seul sur place et restait
  figée jusqu'au retour de l'autre, planté à la gare. Corrigé : la cible d'une course ne part plus
  (`residentTownEligible`, Rosalie comprise), l'élan retombe si elle n'est plus à la ferme, une scène dont
  l'un est parti s'annule (et l'attroupement est renvoyé), et l'hôte envoie l'ARRÊT des deux au démarrage
  (chez l'invité, une cible restée immobile n'avait pas d'arrêt), la course annoncée à sa vraie vitesse.
  Vérifié chez l'hôte (scène jouée face à face ; départ simulé en pleine scène et en pleine course).
  **Pas vu à deux clients.**
- **Les bancs de la place** : ils étaient à x−2 et x+2 de la fontaine et du monument, les lampadaires à x−3
  et x+4 — l'axe de la porte de l'hôtel de ville passe ENTRE x et x+1. Le banc de droite passe à x+3 (passe
  finale, la carte ne bouge pas ailleurs).
- **Les lampadaires** (passe finale « LES LAMPADAIRES AUX CARREFOURS ET AUX PORTES ») : la grille de la rue de
  la Gare (21) quitte la carte ; l'avenue est éclairée AU RYTHME DE SES ARBRES (choix de Guillaume) : des
  paires face à face un arbre sur trois (18 pas), sur la colonne des arbres du nord, la seule où aucun arbre
  du sud ne se dessine devant la lampe, et pas dans la place ; un lampadaire à un angle de chaque carrefour
  (jamais le sud-est : c'est l'endroit où l'on flâne, `townSpots`) ; à l'entrée de l'allée, chez les riches à
  chaque portail, en classe moyenne un sur deux, chez les modestes jamais. Jamais deux à moins de cinq cases,
  jamais sur une allée, un portail, une rue, collé à un meuble où l'on s'arrête, ni avec un arbre devant
  (la zone que mesure `render-parc`). Carte : 19 retirés, 45 neufs, 42 inchangés (83 lanternes).
- **L'allée de la maison hantée** : ce qui reste de son dallage (`flatStone` marquées `ruin`, traversables),
  huit dalles sur dix au seuil, quatre au bout. Les ronces et le portail rouillé attendent la planche 3.
- **La planche 3** (`refs/prompts-planche3.md`) : A, les jardins vécus (bois empilé, linge, trois boîtes aux
  lettres par rang, brouette, tonneau, salon de jardin, bancs rustique et en fonte, vasque, pots, balançoire,
  clapier) ; B, la place, les lampadaires et la maison hantée (jardinières d'été et d'hiver, candélabre des
  beaux quartiers, lanterne sur potence des rues modestes, ronces, herbes sèches, portail rouillé). Chacune
  commence par un ÉTALON du jeu redessiné à l'identique (le banc de bois, le lampadaire) : l'échelle d'une
  planche se dérive d'un gabarit connu.
- Bancs : `render-arbres` 33 (+8 : le grand saule sans couleur étrangère, ×1,1 à ×1,3, rien au bord ; l'hiver
  garde 90 % de la silhouette ; aucun saule caché ni écrasé ; au plus un grand sur quatre — falsifiés sur le
  VRAI code d'avant : hiver procédural, pas de règle de voisinage, palette d'automne) ; `verify-vallee` 279
  (les dalles de la ruine traversables par exception nommée) ; les 56 bancs verts ; `no-undef`, bundle,
  `next build` verts. Vu en jeu : le saule de l'étang (automne, hiver sous 12 cm), la scène chez l'hôte, la
  place de nuit, l'avenue de nuit, l'allée hantée, la Haute-Ville. **Pas vu** : à deux clients, les autres
  saules en jeu, le printemps. **Supabase** : rien.

## 2026-09-28 (nuit) — PHASE 7b (SUITE) : LES BUIS

Guillaume : les « bandes vertes “interactives” simplistes » et les « petits buis à baies » sont laids. Tous les
buis de la ville ont désormais UNE matière (`clotures.js`, « la matière du buis ») et un module (`buis.js`).
- **Ce qui était laid** : `shrub`, un buisson étoilé semé de carrés de couleur (les « baies ») ; `grassTuft`, la
  « touffe d'herbe » de la planche — en réalité un rectangle vert de 44 × 23 mal nommé à l'import, décor mou
  (d'où « interactives ») ; la haie des clôtures et celle du quai, des bandes marbrées ; `topiary`, trois disques
  sur un bâton dans un bac.
- **La matière** : des touffes de 2 à 3 px posées sur la SURFACE d'un volume (superellipsoïdes, cône, boîte
  arrondie), éclairées une à une (forme 0,42, touffe 0,58), creux assombris, sept paliers. Printemps : pousses
  vert tendre au sommet de deux touffes sur cinq ; hiver : palette ternie vers l'olive (un premier « bronze »
  faisait des points de rouille). Plus une baie, plus une fleur.
- **Les formes** : boule (six gabarits), massif en nuage (trois, emprise de 44 px inchangée), buis taillé (sur
  tige, cône, double boule), haie du quai ; LIBRES : buis libre, massif libre, buis sur tige laissé à lui-même
  (touffes plus grosses qui débordent, pousses). La boule est aplatie en profondeur (la projection montait une
  sphère en œuf).
- **Taillé ou libre, par le quartier** (`townBuisTrimmed`) : pelouses municipales et pré des rangs 0-1 taillés ;
  pré des quartiers modestes (rang 2) et rive sauvage (`pr.wild`, posé par le générateur) libres. Mesuré : 153
  boules / 21 buis libres, 42 massifs / 5 libres, 50 buis taillés / 13 laissés libres ; carte
  `tools/out/buis-carte.png`. Le collier de la place (16 boules égales) et les buis sur tige de la place et du
  parc sont fixés par `v: 0`. La ferme : l'espèce « shrub » de ses haies sauvages est le buis libre.
- **La carte ne bouge pas** : `v` et `wild` sont posés sur des décors acceptés, sans tirage — empreinte de
  `generateTownWorld` identique (décors, sols, collisions, portails, potagers).
- **La haie des clôtures** : même emprise (bande de 8 px, coupure au portillon, faîte à 12), un volume arrondi
  habillé de touffes sur un réseau qui boucle sur quatre cases (sans couture) ; la saison passe par
  `drawTownHedgeTile` (seule la haie en dépend). La haie du quai (`hedgeRow`) est une forme de `buis.js`.
- **Un défaut ancien corrigé** : chaque case de clôture posait son cerne au-dessus de son faîte, donc SUR la case
  du nord — un trait sombre en travers de chaque haie et de chaque muret nord-sud, à chaque case. `paintVoxels`
  marque les pixels de la case du nord sans les peindre. Comparé au bit à HEAD : 262 cellules de grille changent
  (toutes avec un voisin au nord), palissade, planches et fil identiques.
- **La neige** : les voxels de `withSnow`, qui apprend `accept` (l'épaisseur que tient une colonne selon la
  pente de la forme : deux voxels au sommet, un à l'épaule, rien au-delà de 57°) — la boule garde ses flancs
  verts (vu en jeu : trois voxels jusqu'à 65° faisaient des champignons) ; cerne bleu froid autour du chapeau ;
  neige au sol sans cerne ; pied enfoncé ; contremarches claires (plus de rayures).
- **Sans canevas de plus** : tout dans l'atlas des clôtures (une page de 512, toutes saisons et neiges,
  clôtures comprises) ; `townShrub`, `plazaTopiary`, `townGrassTuft`, `townHedgeRow` ne sont plus construits.
- Bancs : `render-buis` 26 (neuf, falsifié six fois), `render-haies` 49 (+ la couture, falsifiée et rejouée sur
  le peintre d'avant), `verify-neige` 17, `render-neige` 2, `render-buissons` 17, `render-etoile` (l'étoile verte
  se détache toujours, 167 contre 114), `verify-vallee` 279, `verify-lumiere` 86, `verify-meteo` 40,
  `verify-taxi` 15, `verify-faune` 74, `render-parc`, `render-rive`, `verify-compo`, `verify-collision`,
  `render-eau`, `verify-densite`, `render-arbres`, `render-rues`, `render-escaliers` verts ; `no-undef`, bundle,
  `next build` verts. Vu en jeu : place (été, printemps), parc (été ; hiver sous 12 cm), quai, cimetière,
  Haute-Ville. **Pas vu** : à deux clients, le frisson au passage d'un buis, la ferme (banc seulement), la nuit,
  un jardin clos de haie de près (planche seulement). **Pas de Supabase.**

## 2026-09-28 (soir) — PHASE 12a : LA NEIGE DE VALLEY TOWN

Guillaume : « la neige ultra réaliste avec traces », puis « la qualité graphique doit être bluffante, les
ombres, le grain, les textures », « le meilleur rendu possible sur une perspective type Stardew », « le dépôt
et la fonte très progressifs ». Décisions prises avec lui : toits en calque hors ligne, arbres à trois états
dont la neige tombe, fonte réaliste, circulation implicite et piquets à neige, traces locales.

- **Le manteau** (`neige.js` §2) : une pure fonction de la météo des quatre jours passés (sol au soleil, à
  l'ombre, chaussée, congères, toits chauffés et froids, charge des arbres). Rien ne circule.
- **Le sol** (§5-§6) : par parcelle de 128 px, une SURFACE (relief du sol × drapé, rides du vent par plaques,
  ondulation, empreintes) éclairée depuis le nord-ouest ; ombre propre sous un soleil bas (le fond d'un pas),
  creux moins éclairés, occlusion au pied de ce qui se dresse, OMBRES PORTÉES au sud-est — bâtiments en bloc de
  40 px, clôtures à leur hauteur de voxel (ajourées), arbres projetés depuis leur dessin d'hiver (la dentelle
  des branches). Onze tons, deux rampes (soleil / couvert), tramage au bruit bleu (le grain). Couverture par
  ORDRE au pixel (plaques + grain + brins) : la neige prend par taches et fond par taches, le sol est mouillé
  autour ; la neige reste dans les ombres portées. Chaussée tassée, ornières qui ondulent, bourrelets.
- **Ce qui se dresse** : clôtures, portails et potagers (coussin lissé, ombre de contact bleue), murs de
  soutènement et nez de marche, grand escalier (girons), mobilier (chapeau lu dans ses pixels), buissons
  hivernés (ajourés, sans fleurs), fontaine gelée, gare (toit lu dans ses pixels), piquets rouge et blanc.
- **Les toits peints** (`tools/build-snow-roofs.mjs`) : deux calques par cran (léger : les rangs ; épais :
  pan, bourrelet d'égout, stalactites, chapeaux de cheminée), toit lu par matière au-dessus de l'égout du
  modèle, pignons et vitrines exclus à la main, mousse et rouille comblées, lucarnes épargnées ; corniches et
  dômes des monuments ; plantes peintes fanées et coiffées.
- **Les arbres d'hiver** (fermeArt.js) : feuillus nus, sapins enneigés étage par étage, ombre cuite remplacée
  par une ombre de contact bleue quand ils sont dans la neige ; décharge progressive quand on les heurte.
- **Les personnages** : ombre bleue, pieds dans un bourrelet ; traces des joueurs, habitants, chats, pigeons.
- Bancs : `verify-neige` 17 (falsifié : saut, aplat, ombre, comble, fleurs), `render-neige` 2 (+ planches,
  falsifié : cadre), `verify-densite` 513 (apprend les calques), `render-haies` 48, `verify-vallee` 279,
  `verify-collision` 111, `render-escaliers` 16, `verify-taxi` 15, `render-arbres` 30, `verify-meteo` 40,
  `verify-lumiere` 86, `render-rues` 16, `render-eau` 4 ; `no-undef`, bundle, `next build` verts. Vu en jeu :
  midi, nuit, chute de neige, 1 cm, hiver sans neige, place, parvis, mairie, tribunal, vieille ville, pas,
  pigeons, choc d'un sapin. **Pas vu** : à deux clients, la fonte réelle sur plusieurs jours, le grand
  escalier et les piquets de près, les autres zooms que 1 à 4.

## 2026-09-28 — PHASE 7b (PREMIÈRE MOITIÉ) : LES CLÔTURES PAR QUARTIER ; ET LES FAÇADES ÉCLAIRÉES LA NUIT

Guillaume : « d'abord le retravail sur les haies » (avant la neige, qui devra tenir dessus) ; décisions du jour
(toutes les recommandations prises) : clôtures des jardins **et** nouvelle matière de haie partout où elle sert ;
les styles du README par rang, avec de la variété ; enclos **en U calé sur l'image** ; dessiné **en code** ;
puis, en cours de route : « pas besoin de mettre des clôtures autour de toutes les propriétés ». Et : « les
vitraux de l'église de nuit sont trop irréalistes flashy, prévoir plutôt un éclairage de la façade, comme cela
se fait à Bordeaux ou Paris » → les trois monuments, dosés ; or chaud ; toute la nuit (« jusqu'à 4 h » : la
journée de jeu s'arrête à 2 h) ; vitraux en lueur chaude, couleurs éteintes.
- **QUI A QUOI** (`townParcelFence`, `townFenceLayout`, fermeConstants.js) : le rang de l'adresse
  (`townHouseDistrict`, la règle des versions de maisons) et un CYCLE par rang dans l'ordre du hachage des
  parcelles — riche : grille, grille, ouvert ; classe moyenne : haie, ouvert, palissade blanche, haie,
  palissade, ouvert ; modeste : planches, ouvert (potager), fil, planches, ouvert, fil. Mesuré : 8 grilles,
  4 haies, 4 palissades blanches, 4 de planches, 3 de fil, **11 jardins ouverts sur 34**. ⚠️ Un seuil de hachage
  (premier jet) donnait 16 ouverts et zéro fil : sur une douzaine de parcelles, le hasard répartit mal.
- **L'ENCLOS EN U** : les flancs à 0,25 case au moins de l'image de la LARGEUR (`townSizeImageSpan`, la réunion
  de ses modèles — un joueur change de façade avec R, la clôture ne bouge pas), de la rangée du mur arrière au
  devant ; plus de rangée nord (elle dépassait derrière le toit) ; deux flancs à deux colonnes ou moins l'un de
  l'autre n'en font qu'un, à la colonne la plus loin des deux images, de la matière la plus lourde. ⚠️ Le devant
  se pose sur la DERNIÈRE rangée d'herbe contiguë au seuil (les trois quarts de la largeur en herbe) : le
  premier jet posait des devants DE L'AUTRE CÔTÉ d'une rue qui longe la porte. Sans une rangée de jardin devant
  le seuil (la terrasse, trois maisons sur la rue), pas d'enclos.
- **LA CARTE NE BOUGE PAS** : l'ancien anneau de 10 × 7 reste la GRAINE ; la passe « LES CLÔTURES » de
  `generateTownWorld` (avant l'escalier) le rend au jardin et pose le U, les portails (`tw.gates`) et les
  potagers (`tw.plots`), sans tirage. Un arbre ou une végétation basse sur la ligne s'efface, un décor dur
  garde sa case (un lampadaire, un seul trou). Intérieur : pelouse tondue chez les riches et la classe moyenne,
  pré chez les modestes. `tw.hedge` porte le code de la matière (1 = haie, comme avant : tout lecteur booléen
  reste juste ; les parcs, le cimetière, le verger gardent 1 et prennent la nouvelle haie).
- **LE DESSIN** (`clotures.js`, nouveau) : cinq matières en VOLUMES — une fonction `(u, v, z) → matière` par
  style, projetée en 3/4 par l'algorithme du peintre, éclairée en haut à gauche, en paliers de palette, cerne
  sur les matières épaisses, ombre de contact continue ; motif qui boucle sur 4 cases. Haie de buis (touffes
  éclairées une à une, contour net), muret à chaperon + grille à fers de lance + piliers à boule tous les 4
  (4,7 m), palissade blanche à claire-voie, planches inégales (3/5/4/4 px, clous, une disjointe de loin en
  loin, traverses derrière), piquets et fil (trois brins qui fléchissent, touffes au pied). Poteaux aux bouts,
  angles et tés ; jamais deux côte à côte. Rendu PARESSEUX dans un atlas (2 pages pour toute la ville, 319
  cellules). La haie-décor du quai (`townHedgeRow`) est repeinte dans la même matière, à la taille de la planche.
- **LES PORTAILS** : deux vantaux de 16 px (fer cintré, portillon de chêne, blanc, planches, barrière de fil),
  le MÊME modèle tourné autour de ses gonds (six poses) ; ils s'ouvrent vers le jardin quand quelqu'un approche
  (soi, un camarade, un habitant) et se referment une seconde après. Local, déduit des positions (§3) ; la case
  reste praticable, le portail ne ferme rien.
- **LES POTAGERS** des jardins ouverts modestes : deux carrés surélevés de 3 × 2 (bloquants), légumes de saison
  (choux, poireaux, laitues, tomates tuteurées ; semis ; potirons ; paillage et choux d'hiver).
- **LES FAÇADES LA NUIT** : `tools/build-monument-flood.mjs` (nouveau) tire de l'image de jour de chaque
  monument un calque par cran (`flood`, `TOWN_BITMAPS`) : des projecteurs posés sur la peinture, en fractions
  (pied des contreforts et du portail, colonnes du portique, corniches pour les flèches et les frontons), une
  lumière or qui MULTIPLIE la couleur du jour (les recoins restent sombres), rien sur les vitres. Ajouté après
  la nuit, à part du calque des vitres : il ne vacille pas avec les cierges, ne suit pas les pièces ; force
  `floodK` (église 1, mairie 0,85, tribunal 0,9 — les deux derniers ont moins de faisceaux, plus étroits). Les
  vitraux (`build-monument-glow`) : l'ambre des cierges, la composition du verrier au cinquième, désaturée, à
  ~60 % d'avant. Planche : `tools/out/monuments-facade.png`. Poids : 11 Mo pour les 15 calques, un seul cran
  chargé à la fois.
- **Bancs** : `render-haies` refait (48 contrôles : continuité des cinq matières sur les deux axes, pied au milieu
  de la case, volume, portails fermés/ouverts/vers le nord, la vraie carte — aucune clôture sous une maison,
  aucune rangée nord, matière du rang, portails tenus, part de jardins ouverts, aucun cadre découpé ; falsifié :
  marge d'image négative et sens d'ouverture inversé rougissent) ; `verify-vallee` connaît les potagers ;
  `verify-densite` les calques de façade ; `render-rive` montre la haie du quai.
- **Vu en jeu** (zooms 1 à 3) : haie et portillon, palissade blanche, grille des villas des Tilleuls (traversée
  du portail jusqu'au perron, portail qui s'ouvre), fil de fer, planches, potagers d'automne ; de nuit sous la
  pluie : l'église dorée, la mairie et le tribunal. **Pas vu** : à deux clients, un habitant qui ouvre un
  portail, les potagers des autres saisons (planche seulement), l'hiver. **Supabase** : rien.
- **Reste de 7b** : jardins vécus, lampadaires aux carrefours et aux portes, allée envahie de la maison hantée,
  commerces de la Grand-Rue.

## 2026-09-27 (nuit) — LE GRAND ESCALIER DE L'ÉGLISE : UNE VOLÉE DROITE QUI ENJAMBE LE BOULEVARD

Guillaume, sur sa référence (`refs/référence nouvel escalier.jpg`) : « volée droite unique » ; « le chemin
désormais recouvert par l'escalier monumental devra être lu comme passant en dessous de l'escalier, et
permettre aux gens d'y circuler, comme si l'escalier était un pont » ; « pour la largeur, garder la même » ;
« pour la place, l'agrandir jusqu'à l'escalier » ; « ne néglige surtout pas mes exigences physique collision ».
- **LA GÉOMÉTRIE SE DÉRIVE DE TROIS REPÈRES** (`TOWN_GRAND_STAIR`, fermeConstants.js) : l'axe du portail
  (`TOWN_CHURCH`, x 142), le bord de la terrasse (rangée 29), le boulevard du Nord (`TOWN_NORD_Y`, que son
  tracé lit aussi). Palier 136..147 × 30..33 à l'altitude 1 ; volée 138..145 × 34..41 (8 marches de 0,11,
  6 cases ouvertes entre les rampes, comme l'ancienne volée basse) ; ses DEUX PREMIÈRES MARCHES enjambent le
  boulevard (37 px de dégagement pour un personnage de 23). Le mail vise le pied, dans l'axe, et finit sur un
  parvis de sable de la largeur de la volée ; deux lanternes au pied. Le parvis de l'église descend jusqu'au
  bord de la terrasse (dallage civique jusqu'au palier) ; la promenade le traverse et reste pavée (la bande
  de pavés de la référence).
- **LE PONT EST UNE CASE À DEUX NIVEAUX** — seule nouveauté du moteur. `elev` y reste la chaussée (taxi, rues,
  arbres ne voient rien de neuf) ; la marche est `tw.deck`. Le niveau d'un marcheur se DÉDUIT de son pas
  précédent (`E.townLevelE`, la plus proche de l'altitude d'où il vient ; 0,78 d'écart au moins) : rien sur
  le réseau. Le jeu le mémorise par marcheur (`townLvlRef` : moi, les autres joueurs, résidents, leurs
  accompagnants, chats) ; l'A* travaille sur des nœuds (case, niveau) (`townNav`, `townFindPath(…, e0)`,
  `townSegmentEnd`). Les rampes au-dessus de la chaussée ne sont pas solides (on passe dessous) : le
  dénivelé retient le marcheur de la volée, comme au bord de tout palier. Pas de saut dans l'emprise du pont.
- **PASSER DESSOUS SE VOIT** : ce qui est au sol sur les rangées du pont est découpé de l'emprise de la volée
  à l'écran (`pushE`, FermeGame.js) — un passant, un taxi, un chat disparaissent sous les marches, leur nom
  reste visible ; la chaussée s'assombrit à la bouche (`drawStairBridgeMouth`).
- **LE DESSIN** (fermeArt.js, `grandStairSprites`) : la volée d'UN tenant (`townGrandFlightSurface` : dalles
  de calcaire, nez clairs, contremarches à l'ombre, usure au milieu, mousse aux bouts, joues sous les rampes),
  peinte après le sol ; piliers, balustrades à balustres, mains courantes des flancs et rampes de la volée,
  deux pots de géraniums (DÉTOURÉS du bloc 467 : la seule pièce gardée), tous dans la file de tri
  (`townGrandStairProps`, même géométrie que la collision de `TOWN_RAILS`). La grille en fer forgé est partie.
- **⚠️ LA GRAINE NE BOUGE PAS** : posé en tête de `generateTownWorld`, le nouveau relief déplaçait 569 arbres et
  décors à l'autre bout de la ville (§4 de CLAUDE.md). La génération tourne sur l'ANCIENNE emprise
  (`TOWN_STAIR_SEED`, `TOWN_ROADS_SEED` : le quart tournant, ses garde-corps, le mail qui visait son pied) et
  l'escalier se pose en DERNIÈRE PASSE, sans tirage. Mesuré : hors de la zone et du mail, 0 case changée.
  Le long du mail redressé, ses tilleuls ont bougé avec lui (essence fixée).
- **Retirés** : le bloc 467 et tout ce qui le servait (`TOWN_COURT_STAIR_BLOCK/CLEAR`, `TOWN_COURT_BLOCK_SOLIDS`,
  `townCourtMainStairCell`, `drawTownCourtStairBlock`, la rambarde de fer en calque, `matchStoneToTownDallage`).
- **Bancs** : `verify-collision` §4 bis (dessous d'un bout à l'autre, dessus de bout en bout, aucune rampe
  franchie, rien du passage vers le palier ou la volée, balustrades qui retiennent — falsifié deux fois) ;
  `verify-vallee` parcourt des (case, niveau) et vérifie que les habitants passent SUR et SOUS le pont ;
  `render-escaliers` §5 (géométrie dérivée, nez PEINTS = marches FRANCHIES lus dans les pixels, collision et
  dessin des garde-corps case par case, pont, pot) et sa planche `tools/out/escaliers-volee1.png`.
- **Vu en jeu** : de jour et au crépuscule, zoom 1 et 2 ; monter, descendre, longer les rampes, passer
  dessous ; à DEUX clients (l'invité disparaît sous le pont vu de l'hôte, et se tient sur les marches quand il
  monte). **Pas vu** : hiver, pluie, le taxi sous le pont, des résidents en vrai (le banc les rejoue).
  **Supabase** : rien.

## 2026-09-27 (soir) — PHASE 7a : LE RÉSEAU QUI N'EST PLUS UNE GRILLE, ET LES MONUMENTS À LEUR PLACE

Guillaume : « les maisons, les haies, les barrières, le réseau routier trop linéaire partout, la taille de
l'église relativement à l'hdv, l'emplacement du tribunal un peu wtf dans une zone commerçante » ; puis « une
Cité du Palais, mais les nouveaux bâtiments doivent avoir une fonction — sinon on descend le tribunal » (aucun
n'en aurait eu : il descend) ; « pour le réseau tu peux y aller, mais réfléchis bien aux emplacements, la
cohérence réelle » ; « prends le temps, le résultat doit être propre et beau ».
- **UNE RUE EST UN TRACÉ** (`TOWN_ROADS`, `townRoadCells`, `townRoadCrossings`, `townRoadWalk`,
  fermeConstants.js) : ligne médiane continue, largeur, revêtement, `curve` (Catmull-Rom). `TOWN_ST_ROWS` /
  `TOWN_ST_COLS` n'existent plus. Vérifié AVANT de toucher au tracé : l'ancienne grille réécrite dans le modèle
  redonnait le même sol, le même revêtement, les mêmes haies et les mêmes arbres, case pour case.
  Tout ce qui lisait la grille lit le tracé : allée d'une maison (`streetBelow`, rues du sol seulement),
  portail du verger, bord du lac par colonne (`aveAt`), panneaux et flâneries aux carrefours déduits,
  alignements d'arbres le long de la ligne (le mail : double rang d'une essence, `planted: {step, both}`).
- **VOIE B, 18 RUES** : avenue de la gare, rue du Port, boulevard du Nord, promenade de la haute-ville
  gardés ; le reste suit quelque chose (rive, terrasse, jardins), se rejoint en T (Prés et Saules décalés de
  sept rangées sur la rue du Port), une impasse, et une seule rue en biais : le MAIL, sablé et planté, de la
  grand-place au pied du grand escalier. Les rues bordées d'une rangée de maisons de ville sont droites.
- **LES MONUMENTS** : le PALAIS DE JUSTICE descend à l'ouest de la grand-place (ancienne place de l'église),
  sur SA place (dallée, platanes à partir de la cinquième rangée, lanternes, bancs) ouverte sur l'avenue face
  au champ de foire. L'ÉGLISE monte sur la terrasse à la place du tribunal, ×1,5 (porte ~2,8 m ; images
  regénérées, chaîne vérifiée reproductible au pixel avant), en haut du grand escalier, que le mail prend en
  perspective. Le cimetière reste en bas : c'est le cimetière communal. Le jardin du nord rétréci (120..145).
- **LES MAISONS** : les parcelles gardent leur RANG (rangs 0-2 inchangés), déménagent le long de leurs rues ;
  la largeur est écrite sur la parcelle (`size`). **15 maisons de ville** (`TOWN_TOWNHOUSES`) : habitées,
  sans plaque ni propriétaire, en rangées `dense` (trottoir pavé, venelle d'une case) sur l'avenue, l'impasse
  de la Gare, la rue du Marché, et quatre villas aux Tilleuls. Trois placettes (puits, banc, jardinière).
- **LES RUES PAVÉES À BORD LIBRE** (`townRoadField`, `roadEdgeCell`, fermeArt.js) : distance signée aux coins
  des cases, interpolée ; bordure de 4 px qui suit la courbe, débitée le long du bord, effacée devant une allée
  dallée ; carrefours adoucis (`smax`) ; un atlas, cuit à la demande. Rue droite : bords exacts sur la grille.
- **LE TAXI** suit l'axe VRAI de la rue (`townRoadAxis`), plus le milieu d'une bande de cases en escalier.
- **DÉFAUTS TROUVÉS EN CHEMIN** : `courtApron … || 1` (le perron remontait d'une unité hors de la terrasse) ;
  la verrerie de la quête posée sur l'avenue et la rue des artisans depuis sa pose (l'ancien contrôle ne lisait
  qu'une rangée par rue) ; les murs des deux villas de la terrasse sur la promenade (y 24 → 23) ; un chêne
  collé au flanc d'une lanterne ; la table des vitraux relevée au cran 3 de l'ancienne église ; la coupe des
  papillons (÷2 / ÷3) tenue en moyenne seulement — devenue un décompte.
- **Bancs adaptés** : `verify-vallee` lit chaque rue par ses cases (et les maisons de ville) ; `render-rues`
  a une vue « courbe » (Jardins × Parc) et peint l'herbe par la vraie fonction (sinon il montrait des marches
  que le jeu ne dessine pas) ; `render-parc` compte le tablier du pont de l'anse comme du sentier.
- **Vu en jeu** (été, beau temps) : place du Palais, vieille ville et ses rangées, terrasse et église, mail,
  faubourg sud, front de lac. **Pas vu** : nuit, hiver, deux joueurs, le taxi roulant, les Forges et l'est.
  **Supabase** : rien.
- **Reste de la phase 7** (checklist au tableau) : haies et clôtures refaites par quartier, jardins vécus,
  lampadaires aux carrefours et aux portes, allée de la maison hantée, commerces de la Grand-Rue (images).

## 2026-09-27 (nuit, suite) — PHASE 11 : LES TAILLES D'ARBRE, LES FLEURS À LEUR ÉCHELLE, LE FEUILLAGE QUI S'EFFACE

Guillaume : « dessine de jeunes arbres, et d'autres plus grands, plus courts, identifie ensuite l'arbre
à grandes fleurs roses (magnolia ?) et corrige la taille des fleurs pour que ce soit beau mais plus
réaliste. Les saules pleureurs sont absolument magnifiques. » Puis, en cours : « les jeunes arbres ne
peuvent pas être aussi fournis que des adultes ».
- **QUATRE TAILLES DE PLUS PAR ESSENCE DESSINÉE EN CODE** (`TREE_SIZES`, `sizedSpec`, `fermeArt.js`) :
  JEUNE (baliveau : peu de bouquets, petits, écartés, ses rameaux visibles entre eux ; conifère à
  verticilles séparés), TUTEURÉ (le même, piquet et paillage, au bord d'une rue), TRAPU (plus court, plus
  large), GRAND (×1,45 à ×1,55, 64×96 : un feuillu atteint le toit des maisons). Redessinés, jamais
  agrandis : les bouquets gardent leur taille, leur NOMBRE suit la couronne ; un grand houppier reçoit un
  second anneau (sinon beignet — vert ou fleuri). Quatre atlas, un par taille (432 images, pas 432
  canevas). L'adulte est inchangé au pixel près.
- **QUI A QUELLE TAILLE** (`townTreeSize`, pure, mise en cache par carte) : verger → trapus ; parc →
  grands ; cyprès du cimetière → grands ; ailleurs un mélange ; un jeune qui borde une rue est tuteuré.
  Un grand ou un trapu qui couvrirait une lanterne, un mur, une maison ou un décor dur redevient adulte —
  on ne retire aucun arbre (§4). Carte : 519 adultes, 142 jeunes (4 tuteurés), 75 trapus, 108 grands.
- **LE MAGNOLIA REDESSINÉ** (`magnoliaTree`) : c'était `REF_MAGNOLIA`, celui de la planche — six fleurs de
  16 px, près d'un mètre à 13,5 px/m. Désormais une charpente à trois tiges posée DEPUIS le dôme (le premier
  jet, ramifié depuis le pied, finissait en plateau), 28 tulipes de 3 à 5 px en deux roses, floraison sur
  bois nu au printemps et pétales tombés, feuillage et fleurs de fin de saison l'été, bronze l'automne ;
  le feuillage passe par le peintre commun (`clumpList`, `drawWood`). Le magnolia procédural du 439
  (corolles de 11 px) n'est plus planté : ses cases prennent celui-ci. `planche.js` n'est pas touché.
- **LE SAULE DE LA PLANCHE N'A PAS BOUGÉ** (sapin et pommier de la planche non plus : un bitmap ne se
  redessine pas à une autre taille).
- Les marges de la vue suivent le plus haut arbre (`A.TOWN_TREE_MAX_H` : `yBot`, `TOWN_REFL_ROWS` = 8,
  deux colonnes de plus de chaque côté).
- **Au passage** : `verify-densite` était ROUGE depuis la phase 10 (la « petite sœur » des touffes
  rechargeait le PNG sous un autre nom de variable) ; les trois appels passent par `tallGrassBitmap`.
- **Puis « caveman on »** — le reste de la phase, d'un bloc :
  - **L COMME « LÀ » : OÙ SUIS-JE ?** (`drawFindMe`, `FIND_ME_MS` 2,6 s) — un premier jet faisait
    s'effacer le feuillage devant le joueur ; Guillaume : « ce n'est pas un problème que le perso soit
    masqué par les arbres : une touche peut servir pour mettre un pointeur ». Le fondu est retiré ; L pose
    une flèche qui rebondit au-dessus du nom et un anneau qui s'élargit aux pieds, peints après la lumière
    et les noms (`flushNameTags`), donc par-dessus les couronnes et la nuit, dans les quatre zones. Local.
    Ajouté à la ligne d'aide (`help2`, deux langues). ⚠️ Pas de bouton tactile.
  - **LE CERISIER ET LE MIMOSA** : leurs corolles de 11 px (cerisier) et pompons de 9 px (mimosa) deviennent
    un NUAGE ombré dans la couleur des fleurs, semé de petites fleurs plus claires sur un réseau décalé par
    hachage (`paintBloom`, `cluster`). Premier jet refusé à la planche : le réseau posé sur le feuillage
    se lisait comme une grille.
  - **LE VENT EN CINQ POSES** (`TREE_FRAMES`, `TREE_SWAY` sur huit pas, même période) : deux demi-poses ;
    le plus gros saut d'une image à l'autre baisse de 36 % (3 525 → 2 246 px sur les quinze essences ; le
    saule de la planche 716 → 498). Tous les arbres de ville passent en ATLAS (cinq feuilles), adultes
    compris : aucun canevas de plus.
  - **LES HAIES** : renvoyées entières à la phase 7, qui refait déjà leurs sprites, textures et collisions.
- **Vu en jeu** (été et printemps forcés) : le grand arbre au niveau des toits près des maisons de la
  vieille ville, le jeune tuteuré au bord de la rue, les magnolias du parc en fleurs, le bois de l'est
  mêlé, le repère de L sur un joueur caché par un grand feuillu du bois. **Pas vu en jeu** : les jeunes éclaircis, le
  cerisier et le mimosa neufs, le vent à cinq poses (planches et banc seulement), l'automne, deux joueurs.
  **Supabase** : rien.

## 2026-09-27 (nuit, fin) — PHASE 10 : LES SOLS, SECONDE PASSE, SELON LES QUARTIERS

Guillaume : « une famille par rang de lieu et surtout de meilleurs dessins », « c'est censé représenter
du goudron », herbe « selon le quartier », « massifs lisibles, de saison », puis « caveman on ». Tout
est dessin procédural dans `fermeArt.js`, regardé en jeu et tenu par les bancs de sol.
- **LE GOUDRON** (`townAsphaltSurface`) : liant gris neutre à la même valeur (L ≈ 82), grain serré,
  granulat froid, fissures COLMATÉES (serpentins de bitume brillant) et reprises découpées au carré,
  rares ; quatre variantes tirées par bloc de 4×4 cases (`asphaltVars`), dont les détails restent dans
  la tuile — rien ne revient à intervalle fixe (c'étaient ses fissures répétées tous les 64 px, sur un
  brun, qui faisaient la boue). Dans la tuile de rue : traces de roues polies par voie, et un CANIVEAU
  de pavés au pied de chaque bordure (`gutterCourse`).
- **TROIS DALLAGES PAR RANG DE LIEU** (`townPavingFamily`) : CIVIQUE (place, parvis des monuments) —
  un OPUS de six formats sur une grille torique IRRÉGULIÈRE (colonnes et rangées de 6 à 10 px) remplie
  dans un ordre aléatoire, et une ROSACE de pavés en anneaux autour de la fontaine (`FTN_ROSE_R`) ;
  MARCHÉ — des pavés en ÉVENTAIL (écailles d'arcs de 32 px, anneaux de pavés) ; TERRASSES (Haute-Ville,
  belvédère, gare, quais) — des dalles de grès en assises. Tous bouclent sur 64 px dans les deux sens.
  ⚠️ Deux défauts vus par les bancs avant l'écran : une grille régulière de 8 px gardait une période de
  16 et 32 px (`render-escaliers`, r = 0,79 / 0,83 → 0,18 / −0,07) ; un remplissage dans l'ordre de
  lecture faisait commencer presque chaque pierre en colonne 0 (une couture continue).
- **L'HERBE SELON LE QUARTIER** : le rang social de chaque case (`C.townRankAt`, la règle des maisons)
  règle les plaques (riche : un gazon qui ne sèche que sous les pas ; pauvre : un pré qui grille par
  plaques), le semis (riche : une pâquerette sur 90 cases ; moyen : trèfle, pâquerettes, cailloux, une
  sur 20 ; pauvre : herbe folle, terre nue, pissenlits, taupinières, une sur 6) et la TONTE (bandes sur
  les pelouses de square et l'herbe riche). Deux octaves de bruit : les plaques ne sont plus des disques.
- **LES MASSIFS DE SAISON** (`townBedSurface`, `BED`, `BED_SEASON`) : des plants en quinconce, chacun
  avec sa touffe et une forme de fleur lisible ; tulipes, narcisses, muscaris, pâquerettes au printemps ;
  géraniums, soucis, lavande, marguerites l'été ; asters, chrysanthèmes, sauge, bruyères l'automne ; un
  paillis et des bruyères d'hiver. La prairie garde son semis.
- **LE REBORD EST-OUEST D'UNE TERRASSE** : un chaperon de 5 px jointoyé, et une ombre d'occlusion au pied
  (`drawTownWallSideFoot`) — le rebord ouest de la Haute-Ville se lit enfin.
- **LES HERBES HAUTES** : décalées dans leur case, retournées une fois sur deux, teintées par plaques
  (sèche, drue — `tallGrassTint`, cuites une fois par image), et une sur trois en bouquet.
- ⚠️ **`roadSplit` a un défaut ancien, GARDÉ** : sa boucle relit `w[0]` qu'elle incrémente, donc un
  reste de 2 ou plus ne s'ajoute pas en entier. Le corriger changeait les marches de l'escalier (23
  teintes au lieu de 42) ; les dessins neufs passent par `roadSplitExact`.
- **Vu en jeu** : l'artère, la place et sa rosace, le marché, la terrasse de la Haute-Ville, la gare,
  l'herbe riche et le pré, les massifs d'été du parc, le bois de l'est, le rebord. **Pas vu** : les
  massifs des autres saisons en jeu (planche seule), deux joueurs. **Supabase** : rien.

## 2026-09-27 (nuit, suite) — LES ÉTAPES DE LA MAISON GARFIELD

Guillaume a peint trois états de plus (`refs/MG-neutre.jpeg`, `MG-entravaux.jpeg`, `MG-fermee.jpeg`) :
« quand Carla n'est pas encore là, le bâtiment sera seulement neutre ; quand elle s'installera ça lancera
les travaux avant de transitionner vers la version aboutie », « on gardera les rideaux baissés pour
l'état fermé ». Puis : « pas de chaumière enrichie, seulement la version de base » ; « le grand escalier
du tribunal va être retravaillé […] il est laid et la physique est cassée, on y reviendra » ; « on
n'oubliera pas la cohérence sociale par quartiers riches, classe moyenne et plus pauvres ».
- **Quatre versions au même cadre** (`TOWN_SHOP_MODELS.garfield.variants` : `neutre`, `travaux`, `simple`,
  `fermee`). Les images de Gemini n'ont pas exactement le même cadrage : `at` dit de combien le dessin est
  décalé dans son fichier (mesuré par recouvrement des silhouettes : neutre (−1, +1), travaux (−2, +1)).
  La fabrication découpe là ; le jeu les pose toutes au même point.
- **L'étape est une pure fonction du jour** (`C.garfieldStage`) : neutre sans Carla, travaux ses
  `CARLA_SHOP_WORKS_DAYS` = 2 premiers jours (`sinceDay`, jour d'installation, désormais écrit à chaque
  entrée de résident — un numéro de jour, rien à relocaliser ; une résidente d'avant, sans lui, a sa
  boutique aboutie), puis ouverte ses jours de service (`E.isShopDay`, passé en prédicat, jamais recopié)
  et fermée les autres. La touche E, l'invite (« local commercial (vide) », « en travaux », « fermée
  aujourd'hui »), le toast (« ouverture dans N jours ») et le tableau des nouvelles la lisent tous.
- **Les passages sous les yeux** : entre ouverte et fermée, le rideau DESSINÉ (recoloré et rythmé sur
  les rideaux peints : corps ~62,60,72, une lame tous les 16 px de la référence) roule sur toute la
  hauteur en ~2,8 s, puis l'image aux cadenas prend le relais ; toute autre bascule est un fondu
  d'1,5 s. La nuit : rien dans le local neutre ; le badigeon des travaux s'éclaire par-derrière jusqu'à
  23 h (`washPane`, `tools/lib-glow.mjs`) ; les appliques seules quand c'est fermé.
- **S2** reste en simple : sa quatrième parcelle, (100,122), est en quartier enrichi et y montre la
  version de base.
- **Vu en jeu** : le local neutre, l'installation de Carla (fondu vers les travaux), l'invite et le
  toast des travaux, le fondu vers la boutique ouverte au jour 3, la descente des rideaux au jour 5 puis
  l'image fermée, l'état fermé en plein jour. **Pas vu** : la remontée (symétrique, même code), deux
  joueurs. **Supabase** : rien à faire (le champ `sinceDay` voyage dans l'état de la gare, déjà
  sauvegardé, sans schéma).

## 2026-09-27 (nuit) — LE RIDEAU DE LA MAISON GARFIELD ; S2, LA CHAUMIÈRE ; LE PRESTIGE DES ADRESSES ; PHASE 9

Guillaume : « on continue le travail dans l'ordre », quatre choix tranchés d'emblée (local vide peint par
Gemini, rideau dessiné et animé, axe recalé sur la porte, phases 9-10-11-7-12-13-14-8), puis « une porte
centrée sur S2, je préfère ça visuellement », « une cohérence de qualité de maisons par quartier », et
« caveman on ».
- **LE RIDEAU DE FER** (`shutters`/`shutHalf`/`shutDim` de `TOWN_SHOP_MODELS.garfield`, `drawRollShutter`) :
  les jours où Carla ne tient pas boutique (`E.isShopDay`, le prédicat de la touche E), quatre rideaux
  descendent à mi-hauteur — porte et imposte sous leur caisson, oriel et ses deux pans sous l'enseigne.
  Métal peint du vert de la façade, lames ancrées sur la barre basse (elles défilent quand il roule),
  serrure de laiton, ombre portée ; dessiné en px d'ÉCRAN sur la peinture à 1:1. Il roule en ~2,4 s
  quand l'état change sous les yeux (le jour change à 2 h), et prend sa hauteur d'emblée quand on arrive.
  La nuit, le calque s'allume vitre par vitre SOUS le bas des rideaux (`glowOpts.rects`, force par morceau
  `q.k`) et baisse avec eux jusqu'à 40 % ; les appliques restent entières. L'invite dit « fermée
  aujourd'hui » (elle promettait « entrer ») ; le toast compte les jours de service (il disait « un »).
- **Le local vide** : le jeu prend `variants.vide` tant que Carla n'est pas résidente — le prompt est écrit
  (`refs/prompts-maisons.md`), l'image attendue est `refs/MG-fermee.jpg`. En attendant : la boutique
  garnie, éteinte, comme avant.
- **L'axe** : l'arrêt de téléport et l'arrêt de taxi visent la porte PEINTE (`C.townShopDoorX`). Pas
  d'allée à recaler (aucune rue à portée au sud) ; le banc de droite est déjà hors de l'axe (0,6 case à
  droite du vantail, contre le trumeau) — laissé.
- **S2, LA CHAUMIÈRE, PORTE CENTRÉE** (`maison-s2.jpeg`, le premier jet gardé) : sa propre largeur,
  `center` (emprise x+0..x+5 : un mur centré sur l'allée ; dans la largeur standard, la réunion aurait
  laissé un mur invisible de deux cases — falsifié : S1 29 %, S2 21 % et 0 %). Quatre parcelles loin des
  lieux prisés (`TOWN_HOUSE_CENTER_AT`) ; seules 24 cases de la carte changent.
- **LE PRESTIGE DES ADRESSES** (`townHouseStanding`) remplace les rectangles de quartier : distance au lieu
  prisé le plus proche (place, parc, église, tribunal, terrasse ; marché et lac +10 cases), riche < 17,
  enrichie < 30, simple au-delà — 9 / 10 / 8. Le front de lac reste enrichi ; les artisans passent en
  simple ; aucune S3 n'est simple.
- **Les lanternes** de N1 (les deux versions) et de S1 (les trois) n'allument plus que leur VERRE (le
  cadre de laiton et la pierre chaude passaient le test de `lanternGlass`).
- **Phase 9** : les deux lampadaires plantés sur des allées (28,68) et (60,68) passent d'une case côté
  jardin (passe finale) ; les nénuphars cuits ne poussent plus que sur l'étang et près des roselières ;
  la porte de la maison hantée est dégagée des feuillus qui la masquaient ; le REFLET prend l'axe de la
  RIVE devant l'objet (un sapin derrière le quai prenait celui de l'herbe et collait au pied du mur) et
  perd, derrière un quai, la bande que cache le parement. Les bancs du quai, eux, sont au bord : leur
  reflet était juste. **Pas fait, exprès** : la haie de la parcelle (160,102) (les haies sont refaites en
  phase 7) ; l'escalier sous le tribunal — ses « défauts » (pot rouge, pan délavé, bande grise froide,
  éclairages mêlés) sont DANS la peinture importée « copie exacte » au 467 : aucun résidu de détourage
  (mesuré), et les retoucher attend Guillaume.
- **Vu en jeu** : le rideau de jour, de nuit, sa montée et sa descente (rafales d'images), aux crans 1 à 5 ;
  S2 au bord du parc (avant le prestige) ; le port, le lampadaire déplacé. **Pas vu** : S2 sur ses
  parcelles définitives, la maison hantée dégagée, deux joueurs. **Supabase** : rien.

## 2026-09-27 (soir) — S3, S4, LE SALON ; LES MAISONS POSENT ; LE REFLET DU PONT

Guillaume : « on implémente à l'échelle », « tu jugeras […] surprends-moi, ça doit être beau et
agréable », « les maisons ne doivent pas ressembler à des stickers », « pour l'ombre réfléchis bien,
quelque chose de très propre vérifié au gameplay », « le reflet du pont est coupé net ».
- **S4** (asymétrique, pignon et oriel ; trois versions, l'enrichie aux colombages BLEU MARINE — gardée,
  Guillaume aime) : même emprise que S1 (1..7). La riche a gagné une lucarne (`only`).
- **S3, LA MAISON DE MAÎTRE, PREMIÈRE LARGE** : à l'échelle de son vantail (186 px, imposte non
  comprise), 5,3 H = 9 cases — elle fixe l'emprise LARGE (x+0..x+8 ; W1 à W3 la copieront). Sa
  « bordeaux » est son enrichie (repeinte, pas patinée : choix de Guillaume). **Les parcelles larges se
  déduisent de la position** (`TOWN_HOUSE_WIDE_AT`, cinq, choisies sur la carte : la terrasse sous la
  Maison Garfield et le bord du parc en riche, deux sur la promenade du lac en enrichie, l'avenue du nord
  en simple). Toutes ont 12 cases libres à l'est du mur ; aucune entrée de `TOWN_HOUSES` déplacée (le
  rang = le propriétaire).
- **LE SALON** (`refs/Salon.jpg`, art déco) : `TOWN_SHOP_MODELS.salon`, remplit ses 7 cases comme la
  Maison Garfield (porte de 2,55 m). Son nom s'écrit dans l'enseigne peinte (police pixel, bilingue) ;
  l'**enseigne de barbier TOURNE** (bandes redessinées à l'écran, `drawBarberPole`) ; ses vitrines
  s'allument le soir (`showWindow` : trois spots par vitrine) — pas de `lit`, personne ne le tient
  encore. La plaque « ouverture prochaine » n'est plus posée : l'invite et le toast le disent.
- **L'EFFET STICKER** : l'ellipse sous les maisons (le modèle du personnage, une flaque de 14 px sous
  une façade de six cases) est remplacée par une **ombre de CONTACT** (`drawPaintedGrounding`) — bande
  serrée sous le trottoir peint, coins arrondis, et les deux FLANCS ombrés sur la profondeur de
  l'emprise, en paliers à la grille de l'art. ⚠️ **Pas d'ombre portée orientée, exprès** : personnages,
  arbres et étals ont une ombre de contact sans soleil ; une ombre « de soleil » sous les seules maisons
  aurait désigné un soleil que rien d'autre ne voit. Plus deux ou trois **touffes** d'herbe devant le
  pied (angles + un point hors de l'allée, hachage de la parcelle, même vent que les hautes herbes) qui
  cassent le bord bas tiré au cordeau. Commerces : même ombre (sur leur dalle), pas de touffes.
- **LE REFLET DU PONT** : il ne reprenait que la face proche, dont le bord haut (coupé au milieu du
  tablier) faisait une ligne franche dans l'eau. Le pont se reflète ENTIER et son bout se fond en
  paliers (`bridgeReflImg`).
- **Décalage porte / allée, mesuré** : l'axe `door` de chaque maison tombe au centre du vantail peint à
  ±2 px de référence (< 0,3 px d'art) — le décalage que voyait Guillaume est celui du contour des haies
  (à refaire : nouveaux sprites, textures et collisions). ⚠️ **Un vrai décalage reste, noté** : la
  porte peinte de la Maison Garfield est en x+5,8, ses bancs et son arrêt de téléport visent x+4.
- **Vu en jeu** (échafaudage local, supprimé) : S3 riche sur la terrasse et au bord du parc, S3 bordeaux
  et S4 enrichie sur la promenade, S4 riche sous le salon, le salon (enseigne écrite, barbier qui tourne
  — mesuré : ses pixels rouges changent d'une image à l'autre), l'ombre de contact de jour et de nuit, le
  pont et son reflet. **Pas vu** : S3 simple (avenue du nord), le salon la nuit en jeu (planche seule),
  deux joueurs. **Supabase** : rien.

## 2026-09-27 (suite) — AUDIT VISUEL : CE QUI SÉPARE VALLEY TOWN D'UN 10/10

Guillaume : « un nouvel audit visuel poussé […] ce qui pourra être amélioré en plus de ce qu'on avait
déjà prévu », « sois exigeant […] le moindre détail […] l'animation ou la composition », « même les
sols », puis « ajoute-les dans notre grand chantier ». Fait en jeu (échafaudage local, supprimé) : les
27 parcelles et la maison hantée au zoom 2, les monuments, le marché, le parc, le port, la passe, le
belvédère, gros plans au zoom 5, la nuit, la pluie, l'hiver et la neige, trois intérieurs ; rafales
d'images et différences de pixels pour l'animation. **Rien n'est corrigé.** Les observations sont
rangées dans la FEUILLE DE ROUTE plus bas : phases 9 à 14 (nouvelles), plus des ajouts aux phases 6 et 7.
- **Vu bon** : l'échelle des maisons à leur porte, sur toutes les parcelles ; les fenêtres de nuit ;
  l'étang, la passe et leurs reflets ; la place au crépuscule ; la Maison Garfield ; la caméra (pas
  régulier, mesuré image par image).
- **Au passage** : les prompts relus contre l'échelle à la porte (W1 et salon calés sur la largeur de
  S1, gare en attente) ; le premier S2 est sorti porte centrée, relance écrite dans `refs/prompts-maisons.md`.

## 2026-09-27 — LES MAISONS À L'ÉCHELLE DE LEUR PORTE ; 6b : LA MAISON GARFIELD PEINTE

Guillaume : « redimensionner toutes les nouvelles maisons à une échelle réaliste : tu prends la porte et
tu mets le player devant », puis « caveman on », puis, sur la boutique, « bien plus grande stp ».
- **Mesuré** : à l'échelle commune du 2026-09-26 (26/248), le VANTAIL des maisons faisait 22 à 23 px —
  la taille du personnage (23 px peints = 1,70 m) : une porte de 1,70 m, et un pixel de chaque côté des
  épaules chez S1. **Chaque modèle est désormais à l'échelle de SON vantail** (`doorH`, du seuil au
  sommet, relevé au pixel ; `townDoorScale`) : 27,6 px = 2,04 m, soit ×1,17 (S1) à ×1,24 (N2). Planche
  de comparaison refaite personnage devant chaque porte ; vu en jeu, zoom 5, devant N2.
- **Emprises** : S1 → cases 1..7, N1 → 2..6, N2 → 1..6. Une largeur prend la RÉUNION de ses modèles
  (`townHouseSizeFoot`) ; `verify-vallee` exige que chaque modèle en couvre ≥ 30 % de chaque case
  (falsifié). Seuil de collision rendu symétrique (50 %) : il valait 60 % à gauche, 40 % à droite.
- **Les haies n'ont pas bougé** : la case gagnée à l'est des standard (x+7) est la haie de l'anneau, qui
  reste sous le mur. Guillaume : haies et jardins seront refaits autour des nouvelles maisons. Relevé au
  passage (script, pas en jeu) : le puits et l'arbre de la pie de la parcelle #20 passent en partie
  derrière le toit agrandi ; devant la maison hantée, un arbre poussait à l'angle — dégagé (sur toute
  la largeur de son IMAGE, `townHouseImageSpan`).
- **La Maison Garfield** (`refs/boutique-garfield.jpg`, 1er bâtiment de la 6b) : `TOWN_SHOP_MODELS`,
  mêmes repères que les maisons, fabriquée par `build-maison-sprites`. Le rectangle `TOWN_BOUTIQUE` reste
  le LIEU (porte au sens de `nearCivicDoor`, parvis, bancs, résidents) ; l'image se cale sur sa porte
  PEINTE (`townShopDoorX`). À l'échelle de sa porte elle faisait 5,7 cases — « bien plus grande » : son mur
  remplit désormais tout son rectangle (`fit: "site"`, ×1,42 : porte vitrée de 2,95 m sous son imposte),
  pas plus (la terrasse s'arrête en x=120). Son nom est PEINT (nom de maison, identique dans les deux
  langues) : la plaque dessinée au-dessus n'est plus posée. Liseré violet chassé : bord du cadre compté
  comme du fond, nettoyage sur 12 px, poches de magenta franc enfermées = fond (les maisons ressortent
  identiques à l'octet).
- **LES VITRINES LA NUIT** (Guillaume : « bien travailler l'éclairage des vitrines, c'est important ») :
  une recette à elles (`showWindow`, `tools/lib-glow.mjs`) — la recette des maisons rendait l'étage
  d'exposition en aplat beige délavé. Les articles gardent leurs couleurs (la lumière d'halogène les
  multiplie), chaque SPOT peint au plafond (relevés au pixel) pose un cône et une coquille sur le fond et
  sa lentille brille, la réglette de l'oriel éclaire jusqu'aux chapeaux du bas, les montants restent en
  silhouette ; la porte vitrée montre une salle éclairée qui s'assombrit vers le sol (`shopInterior`) ;
  les lettres dorées de l'enseigne accrochent la lumière (`signGold`). Au sol, une NAPPE blanc chaud
  (`vitrine`, lumiere.js) : un anneau par case de vitrine au lieu d'un rond unique, et une lueur plus
  lointaine sous l'étage d'exposition. Tout s'allume quand Carla tient la boutique ; fermée, rien.
  Réglé sur une simulation de la composition du jeu (ciel qui multiplie, calque rajouté), puis vu en jeu.
- **Vu en jeu** : la boutique de jour et de nuit (Carla résidente, vitrines et nappe au sol), l'invite
  « E » devant sa porte peinte ; S1 riche, N2, la vieille ville. **Pas vu** : les autres parcelles une à une, la maison hantée
  agrandie, deux joueurs. Bancs : 29/29 `verify-*` (`verify-vallee` 262, `verify-lumiere` 86), 24/24 `render-*`,
  `no-undef`, bundle, `next build` complet. **Dette** : `S.townBoutique` (procédurale) encore fabriquée
  au chargement, mesurée par `render-echelle`, plus dessinée.

## 2026-09-26 (nuit, suite) — 6a : N2, LA MAISON DE PIERRE PÂLE AUX VOLETS VERTS

Images de Guillaume (simple et riche, pas d'enrichie), puis « caveman on ».
- **N1 en 4e référence au lieu de S1** pour les étroites (`refs/prompts-maisons.md`), et la porte demandée
  « à GAUCHE » : Gemini a recopié la plinthe de N1 au pixel près (pied 945) et N2 tombe sur la MÊME
  emprise (cases 2..5), tenue par `verify-vallee`. Le mur déborde de 0,4 case à gauche de la collision
  (N1 : 0,2 à droite) — sous le seuil de `townHouseModelFoot`.
- **La riche est sortie sur fond BLANC** malgré le prompt. `build-maison-sprites` la détoure par
  REMPLISSAGE depuis le bord (la pierre pâle est à ~80 du blanc : la clé par distance l'aurait rendue à
  moitié transparente), plus les poches de fond enfermées de 20 px et plus (girouette, entre un vase et le
  mur) ; le magenta garde sa clé, les sept autres images sortent identiques à l'octet.
- **La lanterne de la simple n'allume que son verre** : la pierre chaude passe le test de `lanternGlass`,
  un premier jet allumait un carré de mur. La riche n'a pas de lanterne (une plaque de laiton).
- Les huit parcelles étroites alternent N1/N2 par rang ; R à sa porte passe de l'un à l'autre.
- **Vu en jeu** : N2 simple de jour, porte à l'échelle du personnage, N2 riche sur l'herbe (bords
  propres). **Pas vu** : N2 de nuit en jeu (seulement la planche), R à sa porte. Bancs : 29/29
  `verify-*` (`verify-vallee` 260), 24/24 `render-*`, `no-undef`, bundle, `next build` compilé.

## 2026-09-26 (nuit) — 6a, PREMIÈRE LIVRAISON : LES MAISONS PEINTES (S1 et N1) ET LA MAISON HANTÉE

Guillaume a produit les images avec Gemini dans la soirée (méthode et prompts : `refs/prompts-maisons.md`),
puis « caveman on ». Décisions du soir : trois versions par maison — simple, ENRICHIE (plus de caractère,
jamais « older and poorer »), riche — de même silhouette ; réparties PAR QUARTIER ; N1 sans enrichie ; une
N1 en ruine, maison hantée, loin à l'est près de la partie sauvage.
- **Les dix façades procédurales du zip 235 ne sont plus dessinées en ville** : chaque parcelle pose une
  image peinte (`C.TOWN_HOUSE_MODELS`, `C.townHouseLook`). La LARGEUR se déduit de la position (étroite :
  la vieille ville autour du marché, 8 parcelles ; standard : les 19 autres ; la large attend W1-W3), le
  QUARTIER aussi (riche : le centre marché-place-parc et la terrasse ; enrichie : le lac et les artisans ;
  simple : le reste). Rien ne circule, aucune migration, aucun champ neuf.
- **L'image se cale sur la PORTE de la parcelle** (là où le générateur perce l'allée) et sur le pied du
  mur ; **l'échelle se déduit de la porte des anciennes maisons (26 px d'art)** — premier jet calé sur la
  largeur, vu en jeu : des portes plus petites qu'un personnage.
- **L'emprise bloquante est celle du mur peint** (S1 : 6 cases décalées d'une vers l'est, sa porte n'étant
  pas au milieu ; N1 : 4 cases), posée par une passe finale du générateur, sans tirage. ⚠️ Premier jet
  posé pendant la génération : 717 cases déplacées ailleurs sur la carte (§4 de `CLAUDE.md`).
- **R à sa porte** fait défiler les modèles de SA largeur ; tant qu'il n'y en a qu'un, un message le dit.
- **La nuit** : chaque vitre du calque est allumée à l'heure de `LUM.windowLit`, une par une (découpe
  dans le calque natif, aucun canevas de plus), la lanterne de porte brûle chez qui habite là.
- **La maison hantée** (`C.TOWN_RUIN`, au fond du bois de l'est, allée envahie jusqu'à la rue du sud) :
  une nuit sur trois, par bouffées de six minutes, une lueur froide au pignon (`LUM.ruinGhostOn`).
- **Menu dev** : deux arrêts, « les maisons de la vieille ville » et « la maison hantée ».
- **Vu en jeu** : la vieille ville de jour (N1 simples et riches), les S1 riches du parc, la porte à
  l'échelle du personnage, une maison habitée de nuit (fenêtre et lanterne allumées, les autres noires), la
  maison hantée de jour et sa lueur un soir de jour 4 à 22 h 32. **Pas vu** : la terrasse, les enrichies du
  lac, R à sa porte, deux joueurs. Bancs : 29/29 `verify-*`, 24/24 `render-*`, `next build` compilé.

## 2026-09-26 (soir, suite) — 6c : LA VIE DES MONUMENTS LA NUIT ; LE REFLET DU PONT ; LE CHAT QU'ON NOURRIT ; L'ÉPUISETTE

Guillaume : « continue les phases » ; la 6a (maisons) et la 6b (gare, commerces) attendent ses images
Gemini (prompts dans `refs/prompts-maisons.md`) ; en attendant, « TOUT ça » : 6c, reflet du pont, lait et
épuisette. Décisions : bitmaps Gemini pour les maisons, pierre et colombages, trois tailles (4/6/8 cases),
chat « fidèle et utile » par joueur, épuisette au marché « pour l'instant ».
- **6c — les fenêtres des monuments** : les baies vivent dans `lumiere.js` (`MONUMENT_WINDOWS`, une table
  lue par le script de cuisson ET par le jeu). Cuit (`build-monument-glow`) : une lampe et une force par
  baie, plus chaud en bas, rideaux sur les côtés, une silhouette (fauteuil, plante, étagère) une baie sur
  trois ; les VITRAUX de l'église en COULEURS (fond bleu, bordure rubis, médaillons or et émeraude, rosace
  en pétales). Au jeu : `monumentWindowLevel` éteint à l'heure les pièces vides — vêpres puis veilleuse à
  l'église, bureaux de la mairie jusqu'à 19 h + heures sup (le maire veille un soir sur quatre), bureaux du
  tribunal tirés chaque soir, loge du gardien, veilleuse des pas perdus ; les cierges vacillent
  (`candleFlicker`) ; les flaques de lumière suivent leur pièce (`room` dans `TOWN_BITMAPS.*.lights`). Un
  canevas par monument, recomposé seulement quand une baie change. ⚠️ Deux défauts trouvés en chemin : le
  script ne donnait PAS la même sortie deux fois (sa propre sortie relue éteignait les vitres sombres) — la
  base est désormais lue au commit 1539fe7 ; et les vitraux sortaient orange uni (peinture ambrée).
  ⚠️ Premier jet écarté : une couleur par morceau de verre entre deux plombs — les plombs peints ne
  ferment rien, damier criard.
- **Le reflet du pont** : la face proche du pont en arc (garde-corps sud) se reflète sous lui
  (`reflOnly`, `TOWN_BRIDGE_REFL_UP`) ; à 6 px l'axe ne laissait que 4 px de reflet dans l'eau visible.
- **Le chat qu'on nourrit** : E près d'un chat, avec du lait (vache ou chèvre, `takeMilk`), une fois par
  jour et par chat (`catMilk`) ; trois jours différents → il vous a ADOPTÉ (`E.catLoyal`) : il ne vous
  fuit plus, vient à vous en ville même si vous marchez, vous suit, se frotte quand vous vous arrêtez, et
  rapporte un gardon un jour sur deux (`catGift`, une fois par jour et par chat, arbitré par l'hôte).
- **L'épuisette** : 300 or au marché (`buyNet`) ; E près d'un papillon (1,3 case) ou d'une carpe (2,6)
  → un coup (`netCatch`, 2,2 s de délai, 55 % / 40 %, tiré par l'hôte), la bête est relâchée ; le CARNET
  (ligne du marché) compte les six espèces de papillons et les carpes. Aucun or à la clé. La faune passe
  AVANT le banc dans l'ordre de E (l'étang est bordé de bancs : vu en jeu).
- Tout vit dans `f.inv` (`net`, `catMilk`, `netLog`, `netAt`), déclaré dans `normalizeFarmer`. **Pas de
  manipulation Supabase.**
- **Vu en jeu** : l'église à 19 h 30 (vitraux pleins) et à 22 h (veilleuse), la mairie à 22 h 44 (le
  bureau du maire seul allumé), le tribunal à 23 h (loge, un bureau, veilleuse) ; le reflet du pont ;
  l'achat, le carnet, un coup raté puis une carpe prise au pont. **Pas vu** : le lait (la traite
  scriptée n'a pas abouti), le chat adopté en jeu (tenu au banc seulement), un papillon attrapé.

## 2026-09-26 (suite) — LA MÉTÉO : DES ÉPISODES QUI MONTENT, SELON LA SAISON ; LA SAISON FORCÉE PARTAGÉE

Forme proposée puis validée par Guillaume (« reco partout », plus trois réponses : l'hiver en ÉPISODES
de neige à plusieurs intensités et tailles de flocons, de la grêle l'automne et l'hiver ; le TONNERRE
du monde maléfique, le reste du son pour un chantier son dédié ; unifier la saison du menu dev).
- **`meteo.js` (pur)** remplace `E.isStormyDay` (un jour sur sept, orage à pleine force de 6 h à 2 h,
  supprimé avec `STORM_EVERY_N_DAYS`). Chaque jour reçoit 0 à 2 ÉPISODES tirés du numéro de jour et
  de la saison (couvert, averse, pluie, orage, orage sec, grêle, neige fine/modérée/forte) ; un
  épisode donne huit CANAUX (`rain`, `snow`, `hail`, `dark`, `bolts`, `near`, `wind`, `flake`), chacun
  avec SA fenêtre dans la montée — c'est ce qui fait monter un orage : ciel qui se couvre, éclairs
  lointains (pâles, tonnerre tardif et sourd), puis la pluie et les éclairs proches ; la pluie cesse
  avant que le ciel se dégage. La pluie commence en bruine. Zéro message (comme les élections).
- **Le rendu suit l'intensité** : gouttes plus longues, plus vives et plus penchées quand ça forcit,
  éclaboussures en proportion ; **grêle** (grains de 1-2 px avec traînée, qui REBONDISSENT, ronds sur
  l'eau) ; **neige** en trois tailles (poudre, flocon 2×2, grosse croix qui tombe plus lentement et se
  balance plus large), la proportion suivant `flake` ; voile blanc en proportion. Le ciel s'assombrit
  par DEGRÉ (`skyLight(t, dark, flash)`), l'éclair est pâle quand l'orage est loin.
- **Le tonnerre** : `/templerun/sounds/thunder.mp3`, programmé pour chaque éclair tombé depuis
  l'image précédente (`LUM.strikesIn`, le même tirage que l'éclat du ciel), avec le retard et le
  volume de la distance ; assourdi dans les intérieurs, muet au passage sombre.
- **La faune lit la météo à l'heure de CHAQUE CRÉNEAU** (`env.stormAt(ms)`), jamais « maintenant » :
  sinon l'averse qui arrive réécrirait les créneaux passés et les bêtes sauteraient (falsifié : un
  chat à 558 cases/s). Papillons, lucioles, insectes des lampes s'effacent en proportion (`calm`).
- **Menu dev « Météo et saison », pour tout le monde** (`req` `devSky`, arbitrée par l'hôte, dans
  `p.state`, persistée ; aucune migration SQL) : commander le temps du jour — il MONTE à partir de
  l'heure de la commande et la rotation revient le lendemain d'elle-même — et forcer la saison, que
  suivent désormais TOUS les lecteurs d'`E.seasonOf()` (bandeau, arbres, buissons, neige, faune,
  miel, vergers). Le forçage local de la saison de la faune est supprimé. « Maintenant » y affiche
  les canaux en cours.
- **La prévision du jour** est collée au message « Jour N » (pas un chat de plus) : « Ciel gris cet
  après-midi. », « Un orage monte ce soir… ».
- ⚠️ **Trouvés en chemin, corrigés** : la tricolore du port n'avait AUCUN abri (les bancs du quai
  tombaient une rangée sous son territoire, `faunaCats`) ; le bandeau de l'HÔTE restait sur « Jour 1 »
  toute la journée 2 (il n'apprenait le jour que par un `p.state` qu'il ne se renvoie pas) ; la
  constatation du bloc REPRISE « la faune lit l'automne » était fausse — la vraie saison était l'été
  (`E.seasonOf(hud.day)` ignorait son argument ; l'appel est corrigé). Et une fonction
  `faunaEnvNow` masquée par une VARIABLE du même nom dans la boucle de la ville (« n'est pas une
  fonction » à la première image en ville ; invisible au lint et au bundle), renommée.
- `verify-meteo` neuf, 40/40, falsifié deux fois. **Vu en jeu** (échafaudage local) : orage commandé
  qui monte sur 100 s (ciel 31 → 94 %, éclairs 8 → 90 %, pluie 6 → 92 %), tonnerres de 0,35 (loin) à
  0,9 (près), ciel ~23 % plus sombre qu'au beau temps à la même heure ; tempête de neige en hiver
  forcé ; grêle et arbres roux en automne forcé ; pluie et ronds au port ; tricolore sous son banc ;
  prévision du jour 6. **Pas entendu** (son coupé pendant le test), **pas vu** le rebond de la grêle
  de près (le volet ne recadre pas). **Pas de manipulation Supabase.**

## 2026-09-26 (fin de nuit) — LES NÉNUPHARS ET LE SOMMEIL DES COLVERTS SUR LA BERGE

- **Nénuphars écartés** (`faunaReactLilies`, faune.js ; lu au dessin des décors) : les 17 touffes `lily`
  de l'étang et des roselières. Un canard qui nage à travers pousse la touffe dans l'axe qui les sépare
  (plus fort s'il va vite) ; l'eau freine, la tige la rappelle, écart borné à 0,6 case, jamais sur la
  berge. Local, zéro message. ⚠️ Les petits nénuphars CUITS dans l'eau du port (eau.js) ne bougent pas.
- **Le sommeil sur la berge** (photos : tête retournée, bec sous les scapulaires, corps en ovale posé,
  parfois debout sur une patte) : trois nuits sur quatre (par tranche de onze minutes) le groupe dort sur
  une place de berge, un adulte suiveur sur trois reste sur l'eau devant (il y va en marchant après
  l'arrivée, en revient avant le départ) ; hors orage. Trois poses neuves (`sleepLand`, `sleepLand2` qui
  respire, `sleepStand` sur une patte pour un sur trois, avec un pixel de joue claire sur la bosse — la
  tête de la cane se perdait brun sur brun) et les canetons en boule (`tinyS`, `youngS`).
- ⚠️ **Deux défauts de fond trouvés en chemin, corrigés** : (1) quand la cible d'un créneau est la même
  que la précédente (toute la nuit), `slotMove` remettait le repos à zéro toutes les 17 s — les suiveurs
  se regroupaient autour de la cane en pleine nuit ; le repos court maintenant sur toute la durée de la
  même cible (`extend`), y compris dans le créneau d'arrivée ; (2) l'écart des suiveurs tournait
  lentement autour de la cane en permanence — un canard endormi à terre aurait glissé ; figé la nuit, en
  fondu. Et les choix « pour la nuit » se tirent sur la PLACE, pas sur le créneau d'arrivée, qui recule à
  la bascule de jour (un canard sautait de 115 cases à minuit).
- `verify-faune` 61 → 69 (nuit sur la berge, poses, canetons, immobilité la nuit — falsifiée deux fois —,
  accord des listes de poses entre faune.js et fauneArt.js, nénuphars). ⚠️ **Vu en jeu** à 6 h 30 (le
  réveil) et à 23 h 30 à l'étang (famille en boules sur la berge, cane sur une patte) ; un nénuphar poussé
  lu dans l'état, **pas vu bouger à l'écran**. **Pas de manipulation Supabase.**

## 2026-09-26 (nuit) — RETOUCHES RAPIDES APRÈS VINGT MINUTES DE JEU

Guillaume a joué vingt minutes et noté ses retours (liste sous la checklist) ; « reco partout, commence par
les retouches rapides ». Fait :
- **Fluidité (chat, colverts)** — trois causes, toutes corrigées. (1) ⚠️ **La cause principale** : l'image
  de marche du chat et le coup de patte du colvert se calculaient en `floor(t × cadence(vitesse))`, avec `t`
  le temps absolu (~10⁵ s) : dès que la vitesse variait, l'index sautait de milliers d'images et la pose
  était tirée AU HASARD à chaque rafraîchissement — pendant tout le trajet, puisque l'ancien profil faisait
  varier la vitesse tout du long. La foulée suit maintenant le CHEMIN PARCOURU (`st.dist`, rendu par
  `slotMove`). (2) `slotMove` accepte un profil en TRAPÈZE (`ramp` : démarrage et arrêt courts, allure
  tenue entre les deux) ; l'ancien (`easeIO` sur tout le trajet) faisait passer le chat au trot au milieu
  de chaque marche (pointe à 1,96 > seuil de course). Les carpes gardent l'ancien. (3) Les bêtes se posent
  au pixel d'ÉCRAN et non plus au pixel d'art (`snapF`, FermeGame.js) : un colvert avançait par sauts de
  3-4 pixels d'écran toutes les ~120 ms.
- **Colverts moins réguliers** : chaque groupe a son créneau (15 à 19 s) et son décalage — les quatre
  changeaient de cap ensemble toutes les 17 s —, chaque trajet sa vitesse (0,32 à 0,72 case/s), et la nage
  ondule un peu (`duckSway`, éteinte continûment près de la rive).
- **Papillons** ÷2 au parc et aux parterres, ÷3 ailleurs (97 maisons → 39), par un tirage à part pour que
  les maisons gardées restent en place. **Goélands** 10 → 6 (4 goélands, 2 rieuses). **Insectes des
  lampes** : sept robes du jaune-blanc au brun-noir ; les sombres se peignent en `source-over` (en
  additif ils n'ajoutaient rien), les pâles gardent l'additif (peints par-dessus, ils ternissaient — vu en
  jeu).
- `verify-faune` 58 → 61 : la cadence (moins de 3 % de poses d'une seule image — l'ancienne formule en
  donnait 9 % au chat et 33 % au colvert : falsifié), les robes des insectes, la coupe des papillons.
⚠️ **Vu en jeu** (échafaudage local) : l'étang au matin, la place et ses lampes à 23 h en été forcé ;
**pas** mesuré à l'écran le pas du colvert en mouvement (ils se reposaient), seulement au banc. **Pas de
manipulation Supabase.**

## 2026-09-26 (soir) — RETOUCHES DE LA FAUNE (hors phases)

Trois demandes de Guillaume après avoir vu la phase 5, livrées ensemble (vu en jeu, échafaudage local :
étang de 7h à 8h, étang et bois du sud-est à 23h).
- **Colverts redessinés sur photos** (Wikimedia Commons : un couple sur une berge, un mâle qui nage, une
  cane dans une flaque) : 14 px de corps, 16 cerne compris — la longueur du goéland argenté, vrai rapport.
  Mâle : tête verte à reflet, collier étroit, poitrail châtain, flancs pâles vermiculés sous les tertiaires,
  miroir bleu, arrière noir, queue blanche, boucle. Cane : chamois à chevrons clairsemés, calotte et raie
  de l'œil sombres, joue claire, bec orange à selle noire. Cerne teinté (le noir mangeait le dessin).
- **Ils sortent de l'étang** : un créneau sur cinq, de 7h à 20h, hors orage, la cane mène le groupe sur la
  BERGE (`faunaWorld` : cases praticables à plat, ni dallées ni pontées, à moins de 2,6 cases de l'eau,
  `odist` = distance au bord de l'eau ∪ berge) et les suiveurs la suivent ; trajet par l'eau jusqu'à la
  « porte » de la place, puis à pied. Six poses à terre (marche en deux temps, brouter, se tenir, se
  coucher) et les canetons à pattes. Une réaction ne les pousse jamais hors de l'eau ni de la berge. Les
  quatre groupes sortent (9 % du temps compté par le banc).
- **Lucioles** : le parc passe de 34 à 22 ; le bois du sud-est reçoit douze essaims (15 à 20) posés dans
  ses CLAIRIÈRES, lues sur la carte (les arbres de la ville sont `tw.objects`, pas des props). Le premier
  se synchronise certaines nuits.
- **Insectes des lampadaires** (`lampMotes`, faune.js ; dessinés dans la passe de lumière, lumiere.js) :
  des points qui tournent autour de chaque verre allumé, avec de temps en temps une « fusée » (l'orbite
  s'étire et revient, avec une traînée d'un pixel) ; densité par lampe fondue sur des fenêtres de 40 s
  (certaines lampes rien, d'autres un nuage de 8) ; pas l'hiver ni sous l'orage, peu à l'automne. Pure
  fonction du temps : les deux joueurs voient le même nuage.
⚠️ **À juger en jeu** : la taille du colvert (16 px, après « trop grand » à 17 et « pas assez détaillé » à
14), la cane qui broute (la tête se lit mal brun sur brun), la fréquence des sorties, la visibilité des
insectes (volontairement discrets). Le passage eau → berge change de sprite d'un coup (le corps « monte »
de trois pixels : il sort de l'eau). **Pas de manipulation Supabase.**

## 2026-09-26 — PHASE 5 : LA FAUNE

Décisions de Guillaume : routines PARTAGÉES sans message + réactions locales ; six espèces aux lieux
proposés, papillons « petits et détaillés », vol calculé ; gestes gratuits sans récompense (le
gameplay — bocal de lucioles, chat adopté, carpes pêchées à vue — est GARDÉ EN RÉSERVE) ; présence
modulée par la saison ; lucioles qui éclairent et CLIGNOTENT ; ville seulement, pas de son. Vu en jeu
(échafaudage local, 724×863 : étang de 7h à 23h, port, marché, place, parc à midi).
- **`faune.js` (pur)** : chaque bête suit des CRÉNEAUX dont la cible est tirée indépendamment (jamais de
  chaîne à rejouer, jamais de saut) ; la carte donne les lieux (bassins de l'étang, roselières du lac
  lues sur roseaux et nénuphars, quai et ponton, étals, tombes, bancs, massifs fleuris) ; les heures se
  lisent sur `dayStartAt`. Réactions locales en DÉCALAGE qui revient à zéro (`faunaReact*`).
- **Colverts** (4 groupes : famille de l'étang, un couple, deux roselières) : la cane mène, les suiveurs
  la suivent EN RETARD sur sa route (la file des canetons tombe de là), s'égaillent au repos et se
  rassemblent avant qu'elle reparte ; répertoire de 14 poses et ses ENCHAÎNEMENTS (coup de patte, tête
  qui tourne, tête plongée, barbotage en trois temps avec les pattes qui pédalent, toilette, battement
  d'ailes, sommeil qui respire) ; ronds dans l'eau, sillage, reflets ; canetons au printemps, jeunes
  l'été, mâle en ÉCLIPSE l'été ; dortoir près des roseaux la nuit ; ils s'écartent d'un passant, restent
  dans l'eau, viennent aux miettes d'un banc, gardent leur espace vital.
- **Carpes** (étang clair) : peintes au pixel sous la surface (avant les reflets), lentes, ombre sur le
  fond, gobent en surface, montent aux miettes. **Sauts** au port (poisson argenté + ronds).
- **Goélands et mouettes rieuses** (capuchon chocolat printemps-été, tête blanche l'hiver) : posés sur le
  quai et le ponton, sur l'eau, ou en vol circulaire vu d'en haut, avec leur ombre et leur reflet ;
  transferts en arc ; s'envolent devant un passant et reviennent ; rappliquent quand on pêche au port ;
  tournent au-dessus de l'étal de poisson les matins de marché ; dorment la nuit.
- **Trois chats** (roux au marché, noir à l'église, tricolore au port) : marchent par le vrai chemin de
  la ville, se reposent (assis, miche, toilette, de face, roulés en boule l'après-midi), s'abritent
  l'orage ; fuient un joueur qui fonce dessus puis reviennent ; un chat « ami » vient se frotter aux
  jambes d'un joueur IMMOBILE (assis sur un banc compris), puis s'assoit à côté.
- **Papillons** (six espèces, 5 à 7 px, une marque chacune) : vitesse 1,2-2 cases/s, battement 7-11 Hz,
  sautillement au battement, écarts latéraux, grande boucle, vol plané du paon et du vulcain, ailes
  ouvertes au soleil ; ils partent en s'élevant quand la densité baisse (jamais ne s'éteignent).
- **Lucioles** : dérive lente, éclair lent (≈ 1 s) toutes les 6-10 s, lumière minuscule au sol et éclat
  après le ciel (`sparks`, lumiere.js), reflet sur l'eau ; certaines nuits l'étang se synchronise.
- **Pigeons et colombes redessinés au pixel natif** (fin de la réduction ×2/3 au rendu qui sautait un
  pixel sur trois). Menu dev : saison de la faune forcée (locale), « se poser à côté d'un chat ».
- **Hors phase, demandé en cours de route et fait** : les reflets des arbres AU-DESSUS de l'écran
  (la file de dessin commence `TOWN_REFL_ROWS` = 6 rangées plus haut que la vue).
⚠️ **Retours de Guillaume déjà appliqués en séance** : colverts trop grands (17 → 13 px) et trop peu
animés (6 → 14 poses et leurs enchaînements), carpes trop rapides (0,3 → 0,12 case/s), lucioles plus
lentes (« plus dreamy »). ⚠️ **Pas fait** : éclat des yeux des chats la nuit, papillons en couple qui se
poursuivent, chats qui réagissent aux chiens des joueurs, faune de la ferme (sa mise à niveau).
⚠️ **Coût** : 0,05 ms/image de simulation (mesuré sous Node), `faunaWorld` 17 ms une fois ; un atlas
pour toute la faune + 18 canevas de pigeons (comme avant). **Rien vu sur iPad.**

## 2026-09-25 (nuit) — PHASE 4 : SOLS ET EAU

Huit décisions, « reco partout » (Guillaume). Tout vu en jeu (échafaudage local, 524×714 : port de jour
et de nuit, étang, passe, belvédère, place pendant un fondu de zoom sous la pluie).
- **L'eau est CUITE AU PIXEL** (`eau.js`, module pur) : une région par plan d'eau, deux canevas (berge,
  eau — l'alpha du second EST le masque des reflets). Profondeur = distance euclidienne exacte à la rive
  MEUBLE (un quai n'est pas un haut-fond), lissée puis éclairée d'en haut à gauche (cuvette, pas cible),
  en seize paliers FRANCS à couture tramée d'un pixel (le langage des lampes). La cuisson se fait par
  tranches de 4 ms par image dès le montage (la carte de la ville est tirée avec les sprites) ; l'eau par
  case de la 436 reste le repli tant qu'elle n'est pas finie.
- **Une eau par plan d'eau** : l'étang CLAIR (fond visible, galets, herbiers), le port qui plonge au bleu
  de nuit, la PASSE ensablée (turquoise sur sable, bancs par plaques, rides), des PLAGES dans les anses que
  la carte élargit (même bruit que `TOWN_SHELF_VAR`), jamais au pied d'un quai.
- **Reflets** : arbres, décors debout, joueurs, habitants, rejoués EN MIROIR par leur propre dessin
  (entrée `rx` de `pushE`), teintés, découpés par l'eau, ondulés ; axe abaissé de la hauteur du quai. Nuit :
  colonne de lumière brisée sous chaque lampe au bord de l'eau (et la torche portée), éclats de lune sur
  les crêtes. Éclats de soleil sur les crêtes de la houle (fin du « tiret par case »), courant du fleuve,
  clapot au pied du quai.
- **Quai** : parement qui plonge dans l'eau, ligne de flottaison, anneaux, une échelle, enrochement aux
  bouts ; ponton sur pieux avec tête de tablier et ombre à l'est. Contre la pierre l'eau vient droite (fin
  du « bruit » au pied du quai).
- **La houle devient deux trains** (rapide à la rive, lent au large, décision verrouillée du 2026-09-01) :
  une période par case cisaillait la phase — les carrés de 16 px revenaient par la vague.
- **Gazon** : les taches ont quitté le pavé de 64 px (fin de la période) pour des plaques SÈCHES et DRUES à
  l'échelle du monde (isocontour de la rive), usure au bord des allées, verdure près de l'eau, semis rares
  (trèfle, pâquerettes, cailloux, une taupinière).
- **Sentiers et dallages** : gravier et terre battue à CONTOUR LIBRE (plus de marches de case), la terre
  battue a son pavé (fin de la tuile de 16 px de la ferme — le carré beige du §13), gravier et terre se
  mêlent par le contour, bordure de pavés posés en travers entre deux revêtements durs, le meuble déborde
  en semis sur la pierre.
- **Murs de soutènement** : chaperon, chaînes d'angle, contreforts, barbacanes, mousse, lierre, fougères,
  touffes qui retombent ; chaperon qui tourne sur les côtés ; l'ombre au pied (peinte sous le mur, elle
  était recouverte depuis le 447) est posée par la case du bas.
- **Pluie (retour de Guillaume sur la phase 3)** : le rideau se retirait à chaque image d'un fondu de zoom
  (compte lié à la surface visible) — gouttes rangées en fractions d'écran, compte ajusté à la marge,
  pixels calés sur l'écran ; même chose pour la neige. Impacts ×3, en RONDS sur l'eau.
- Menu dev : arrêt « 🦆 Valley Town — l'étang du parc ».
⚠️ **Pas fait** : bittes d'amarrage ; reflets des ponts, du navire, des fenêtres ; « chemins de désir »
(l'usure suit les allées, pas les trajets réels) ; reflet de la torche et éclats de lune jamais regardés
de près. ⚠️ **Coût** : ≈ 9 Mo de canevas neufs (17 retenus), cuisson ≈ 0,4 s de calcul étalé ; mesuré
sur Mac : 2,4 ms/image au port de jour, 2,65 de nuit, 1,4 sur la place. **Rien vu sur iPad.**

## 2026-09-25 (fin de journée) — PHASE 3 : LA LUMIÈRE

Décisions de Guillaume (« reco partout », plus une en cours de route) : **une seule nuit** pour la ferme
et la ville ; **nuit de lune**, bleue et lisible ; **les murs arrêtent la lumière** (ombres des
bâtiments, pas des arbres) ; **fenêtres selon l'heure**, et **seules les maisons habitées** s'allument
(une maison à vendre reste noire — la ville s'illumine à mesure qu'elle se peuple) ; **calque de nuit
du tribunal tiré de sa peinture** ; **éclairs** les jours d'orage. Tout vu en jeu (échafaudage local,
524×714, crans 1 à 5, de midi à 1h, aube, orage de jour et de nuit, éclair, ferme à la torche).
- **`lumiere.js`, module pur** (le banc l'importe) : le ciel est une couleur qui MULTIPLIE la scène
  (aube rose, midi neutre, heure dorée, coucher, mauve, heure bleue, lune), ses instants-clés dérivés
  de `DAWN_*`/`DUSK_*` ; `nightAlpha()` n'est plus une seconde courbe, c'est une lecture du ciel. Les
  lampes s'ajoutent dans un tampon **à la résolution de l'art**, en cinq paliers tramés d'un pixel,
  agrandi au plus proche voisin et calé sur la grille du monde. Trois canevas pour tout le jeu, plus un
  par anneau en cache.
- **Ombres** : chaque bâtiment déclare son emprise et sa silhouette depuis sa fermeture de dessin
  (`lightBuilding`) ; un bord qui tourne le dos à la lampe projette un quadrilatère d'ombre ; une lampe
  derrière ou à côté efface la silhouette (le toit ne s'allume plus par-derrière). Maisons (emprise du
  MUR, lue sur le sprite), gare, boutique, salon, trois monuments.
- **Lanternes** : le verre et la lumière lisent le MÊME prédicat (`LUM.lampLit`) — avant, tout
  lampadaire éclairait dès la tombée du jour, verre éteint ou non ; les lanternes suspendues et les
  lampes à huile éclairent enfin. Le point lumineux est TIRÉ DU DESSIN (différence allumé/éteint).
  Leur force suit l'obscurité (sinon, sous le ciel orange du coucher, la flaque virait au vert citron).
- **Fenêtres des maisons** : un calque par carreau (`townHouseWindowGlow`, sur la géométrie partagée
  `HOUSE_WINDOW`/`TOWN_HOUSE_WINDOWS`), une flaque chaude devant la façade, noires si le propriétaire dort.
- **Monuments** : `tools/build-monument-glow.mjs` fabrique les trois calques de nuit depuis les IMAGES DE
  JOUR versionnées (aucune retouche perdue), cran par cran, par régions posées sur la peinture et un
  prédicat de verre propre à chaque bâtiment : vitraux et rosace de l'église, baies à rideaux, lanternes,
  lanternon et **cadran éclairé** de la mairie, fenêtres du tribunal **une sur deux** (croisillons en
  silhouette), imposte, lampadaires peints. Leurs lampes et portes peintes posent leur flaque
  (`TOWN_BITMAPS.*.lights`). 880 Ko de PNG pour les quinze calques.
- **Orage** : le voile gris devient un ciel assombri (les lampes restent vives), gouttes en pixels
  d'art, éclaboussures ancrées au monde, éclairs (pure fonction du temps : deux joueurs voient le même).
  La neige passe aussi au pixel d'art.
- **Noms et bulles** : passent APRÈS la lumière, lisibles la nuit.
- **Un piège des deux cartes supprimé** : la ferme posait chaque nuit deux halos aux coordonnées de
  `TOWN_HALL`, au milieu de son pré.
⚠️ **Limites connues** : un personnage ou un arbre DEVANT une fenêtre allumée s'éclaire à la forme de la
fenêtre (le tampon est en espace écran, il ne connaît pas l'ordre de dessin) — rare, les fenêtres sont
hautes ; les boutiques restent noires la nuit (fermées ; leur calque naîtra en phase 6) ; la ferme n'a
ni fenêtres allumées ni ombres (après la phase 4) ; **jamais vu sur un vrai iPad** (mesuré sur Mac :
+1,3 ms par image au cran 1, pluie comprise).

## 2026-09-25 (suite) — PHASE 2 : LES CORRECTIFS SANS PARTI PRIS

Livrés ensemble : Guillaume a levé pour ce chantier la règle « un seul changement visuel par
livraison ». Tous vus en jeu (échafaudage local, 524×714, cran 1 à 3, jour et nuit).
- **Tribunal, détourage refait** (`tools/build-tribunal-sprite.mjs`). Le test de période mangeait toute
  pierre claire posée à 13 px d'une case sombre du damier : lanternon presque entier, corniche gauche,
  rampants du fronton, un quart du piédestal gauche — 23 837 px de bâtiment. Nouvelle règle : chaque pixel
  a UNE couleur de damier prévue (grille de 13,6 px mesurée), et la parité se lit case par case parce que
  Gemini a peint des coutures. Les îlots neutres restants s'effacent tous (le bâtiment est d'un seul
  tenant) ; les trois baies du lanternon, peintes à jour, sont foncées vers l'ombre de leurs arcs.
- **Église coupée sur écran étroit** : `churchHeadroom` reprend le calcul du tribunal
  (`monumentHeadroom`, FermeGame.js), 0,17 en plancher ; la croix garde de l'air à 524×714.
- **Noms** : police pixel dessinée en code (`pixelFont.js`, ombre portée d'un pixel d'art — un liseré
  sur huit voisins, premier jet, faisait un bandeau noir), passe finale après le décor (plus rien ne
  passe devant un nom), priorité moi > joueurs > le plus proche, perdant effacé en fondu, un nom affiché
  garde sa place face à un égal. Personnages ET cartes (M). Un pseudo hors police garde l'ancienne
  écriture. ⚠️ Un personnage caché par un bâtiment garde son nom visible (voulu : on retrouve un ami).
- **Lanternes éteintes le jour** (lampadaire de la place, lanterne suspendue, lampe à huile) :
  allumées avec le voile de nuit, échelonnées par hachage de case au crépuscule.
- **Fontaine** : ses deux cases (eau pour la collision) se peignent en dalle, et les dalles voisines ne
  les prennent plus pour un bord de place — l'aplat gris et sa bordure claire étaient le « rectangle ».
- **Arbres sur lanterne** : passe finale du générateur, aucun feuillu dans les deux rangées devant une
  lanterne (6 retirés, dont le magnolia qui cachait 55 % d'un fût) ; les conifères restent (≤ 7 %).
- **Trait vert** : une couture de lissage pendant un FONDU de zoom (échelle non entière : le navigateur
  lisse les bords des tuiles et le vert du fond transparaît). Pendant un fondu, chaque tuile du sol est
  calée sur des pixels d'écran entiers ; à échelle entière, rien ne change au pixel près.
- **Étals** : la seconde rangée prend une variante de chaque métier (autre marchandise, nappe rayée,
  dessin retourné) — dix dessins pour dix étals.
⚠️ **Vu, pas corrigé, hors liste** : le dallage du parvis visible entre les arcs-boutants de l'église
(combler ces jours, c'est peindre — un parti pris) ; le lampadaire de la FERME a toujours son verre jaune
de jour (la ferme suit après la phase 4) ; les noms passent sous le voile de nuit (phase 3 — réglé : ils passent après la lumière).

## 2026-09-25 — AUDIT GRAPHIQUE DE VALLEY TOWN (constat seul, RIEN CODÉ)

Fait en jeu (échafaudage local, 12 arrêts extérieurs, 8 intérieurs, nuit à 18h48/21h51/0h53, carte
entière, gros plans au pixel). Aucun fichier du jeu touché. Constats, par gravité :
1. **Trois densités de pixel à l'écran.** Procédural : 1 px d'art = ZOOM px d'écran. Hôtel de ville
   (192 px source × GROW 1,1) : 1,1 px d'art par px source, donc un pixel sur dix doublé. Église (384 px
   source, lissée) : 0,55, donc floue. Tribunal (384 px, plus proche voisin) : 0,73, donc un pixel sur
   quatre SAUTÉ (⚠️ l'audit l'avait d'abord dit lissé : c'est `verify-densite`, le jour de la phase 0,
   qui a donné les vrais chiffres). Le dessin peint à côté du dessin en
   gros pixels se voit comme une image collée (DESSIN.md, « un dessin qui se peint par-dessus le
   monde doit emprunter son gros pixel », 448 : la même règle, jamais appliquée aux bâtiments).
2. **Écart de finition entre les couches** : monuments peints (Gemini) > arbres, herbes, étals >
   maisons, gare, boutiques > PERSONNAGES (≈10 rectangles, sans cerne ni ombrage, bras figés, pas
   de marche = pieds décalés de 1 px). Ce qu'on regarde le plus est le moins fini.
3. **La nuit est un voile, pas une lumière** (`drawNightVeil`) : `rgba(8,10,30)` uniforme, halos
   percés en `destination-out` = cercles de plein jour, gris neutre, dégradé lisse (non quantifié),
   qui traversent les murs. Crépuscule sans teinte chaude. Fenêtres des maisons jamais allumées ;
   seule l'église a un calque `-glow`. Lampadaires allumés en plein jour. Pluie = voile gris + traits
   de 1 px d'écran (`drawWeatherVeil`) : pas de flaques, pas d'éclaboussures, pas de sol mouillé.
4. **Composition** : la carte est un quadrillage orthogonal de parcelles identiques (maison dans un
   carré de haie) séparées par de grandes prairies vides ; aucun cœur de ville dense, aucune ruelle,
   façades mitoyennes inexistantes. Arbres alignés à pas constant (même sprite, même taille).
5. **Intérieurs très en dessous des façades** : le palais du tribunal et la cathédrale ouvrent sur
   des dalles grises, des colonnes identiques et des escaliers en bandes blanches ; aucune lumière
   de vitrail, aucun mur vu de face (plan pur) — autre projection que les extérieurs.
6. **Défauts ponctuels vus au pixel** : dallage du parvis de l'église visible DERRIÈRE les
   arcs-boutants ; un rectangle clair derrière la fontaine ; étiquettes de noms empilées illisibles
   (gare, foire, carte) et masquées par un lampadaire ; texte de nom lissé, non pixel ; eau du fleuve
   en carrés de profondeur de 16 px visibles et bruit « sel et poivre » au bord du quai ; reflets en
   tirets à pas régulier ; chemin de sable du sud-est en marches de case ; trait vert d'un pixel
   d'écran en travers de la chaussée près du parc (non identifié) ; cerisiers qui avalent un
   lampadaire ; étals de foire copiés deux fois à l'identique ; gazon dont la période se lit sur
   les grandes prairies ; canevas hors `devicePixelRatio` (flou sur Retina).
**FEUILLE DE ROUTE — CHECKLIST, À COCHER À CHAQUE LIVRAISON (2026-09-25, cadre de Guillaume : personnages ÉVOCATEURS, on ne les détaille
pas ; monde, végétation, faune et bâtiments soignés à fond).** ⚠️ Règle « une livraison = un changement
visuel » LEVÉE pour ce chantier par Guillaume (2026-09-25, phase 2) : une phase se livre d'un bloc.
| ✓ | # | Phase | Pourquoi à ce rang |
|---|---|---|---|
| ✅ | 0 | Outillage (livrée le 2026-09-25, plus `TOWN_BITMAPS` prouvée identique en jeu) : dégradés dans `lib-canvas` (ranime `render-eau`/`render-parc`), banc « densité » (tout bitmap à échelle entière, sans lissage) | rien de la suite ne se juge sans |
| ✅ | 1 | Échelle unique — **livrée le 2026-09-25, RÈGLE CHANGÉE en cours de route** (Guillaume : « je veux pas de perte de qualité » ; mesuré, les références Gemini sont des peintures sans grille de pixels, les ramener à la grille d'art détruisait du détail). Les trois monuments passent en `grid: "screen"` : une image par cran de zoom, fabriquée depuis la référence d'origine (`tools/lib-mip.mjs`, Lanczos-3 prémultiplié) et posée à 1 px d'image = 1 px d'écran, sans lissage (`drawScreenExactBitmap`). Mesuré : 1,5 à 4,2 fois plus de détail qu'avant, 100 % des pixels exacts en jeu hors surimpressions voulues (halo, embase, pigeons). Escalier détouré et herbes hautes : déjà à 1:1 d'art, conformes. ⚠️ Reste vrai : le monument est plus FIN que le décor en gros pixels (prix accepté). | fondation posée |
| ✅ | 2 | Correctifs sans parti pris — **livrée le 2026-09-25** (récit juste au-dessus) : détourage du tribunal refait (lanternon, fronton, corniche, piédestal), église cadrée sur écran étroit, noms en police pixel avec priorité et fondu (personnages + cartes), lanternes éteintes le jour, fontaine sur son dallage, aucun feuillu devant une lanterne, couture verte du fondu de zoom, dix étals différents | fait |
| ✅ | 3 | Lumière — **livrée le 2026-09-25** (récit juste au-dessus) : ciel qui multiplie la scène selon l'heure, lampes additives en paliers tramés à la grille de l'art, ombres des bâtiments, fenêtres des maisons habitées, calques de nuit des trois monuments refaits depuis leurs images de jour, lanternes suspendues et lampes à huile qui éclairent, pluie et neige au pixel d'art, éclairs, noms au-dessus de la nuit | les bâtiments refaits en 6 naîtront avec leur calque de nuit |
| ✅ | 4 | Sols et eau — **livrée le 2026-09-25** (récit en tête) : eau cuite au pixel (`eau.js`), une eau par plan d'eau (étang clair, port profond, passe ensablée, plages), reflets de jour et de nuit, quai et ponton, houle à deux trains, gazon sans période, sentiers à contour libre, terre battue, bordures entre revêtements, murs habillés ; pluie tenue pendant le zoom. Pas fait : bittes, reflets ponts/navire/fenêtres, chemins de désir | le tapis sous tout le reste, avant de recomposer |
| ✅ | 5 | Faune — **livrée le 2026-09-26** (récit en tête) : colverts, carpes, sauts au port, goélands et mouettes rieuses, trois chats, papillons, lucioles ; routines partagées sans message, réactions locales ; pigeons redessinés au pixel natif. Réservé pour plus tard : le gameplay (bocal de lucioles, chat adopté, carpes pêchées à vue) | a besoin de l'eau (4) et de la nuit (3) |
| ⬜ | 6 | **Décidé le 2026-09-26 : trois livraisons (6a maisons, 6b gare/quai/boutiques, 6c nuit des monuments) ; maisons en bitmap Gemini, pierre et colombages, trois tailles (4/6/8 cases). ✅ 6c livrée (récit en tête). 🟨 6a EN COURS : S1, S4 (trois versions), N1 et N2 (simple, riche), S3 — PREMIÈRE LARGE, 9 cases, sur cinq parcelles `TOWN_HOUSE_WIDE_AT` — et la maison hantée sont en jeu, CHACUNE À L'ÉCHELLE DE SA PORTE (récit en tête) ; ✅ ombre de contact et touffes au pied (fin de l'effet « sticker », 2026-09-27) ; ✅ S2 simple (la chaumière, PORTE CENTRÉE gardée : sa largeur `center`, 2026-09-27, nuit) ; ✅ PRESTIGE DES ADRESSES (`townHouseStanding` : les versions suivent la distance aux lieux prisés) ; S2 reste en simple (Guillaume : pas de chaumière enrichie) ; restent W1 à W3 (4e image : S3, qui fixe l'emprise large) (images de Guillaume, prompts : `refs/prompts-maisons.md` — chaque nouveau modèle = une entrée de `TOWN_HOUSE_MODELS` + `node tools/build-maison-sprites.mjs` ; N3 mise de côté par Guillaume le 2026-09-27). ✅ (audit 2026-09-27) la lanterne de N1 riche (et celles de S1) n'allume plus que son verre. 🟨 6b EN COURS : ✅ la Maison Garfield et ✅ le salon (`TOWN_SHOP_MODELS` ; enseigne écrite, barbier qui tourne) ; ✅ l'axe de la Maison Garfield (arrêts de téléport et de taxi sur sa porte peinte) ; ✅ ses QUATRE ÉTAPES peintes (neutre, travaux, ouverte, fermée aux rideaux cadenassés), le rideau qui roule et les fondus (2026-09-27, nuit) ; reste la gare (image de Guillaume ; ⬜ la gare attend une décision : `TOWN_STATION` fait 4 cases, 2,3 H, plus étroit qu'une maison étroite — halte minuscule, ou bâtiment élargi à sa dalle de 6 cases, proposition dans `refs/prompts-maisons.md`), le quai en procédural (une bande nord-sud vue d'en haut, pas une façade), la boutique de plage le jour où elle a une place. Trois versions par maison (simple, enrichie — plus de caractère, jamais plus pauvre —, riche ; même silhouette), réparties par PRESTIGE DE L'ADRESSE.** Bâtiments courants : gare et quai, dix façades, boutiques, variantes mitoyennes et d'angle — sortis de la closure pour qu'un banc les voie. ✅ **Les maisons de Valley Town ne sont plus « cheap »** (dette signalée par Guillaume le 2026-09-26, réglée — confirmé par lui le 2026-09-28). ⚠️ Reste ouvert : l'éclairage des fenêtres des GRANDS bâtiments (calques de nuit des monuments) doit être plus travaillé, plus réaliste, plus beau | après la grille (1) et la lumière (3), avant la composition |
| ⬜ | 7 | **Composition — 7a livrée le 2026-09-27 (soir)** (récit en tête) : ✅ réseau voie B (`TOWN_ROADS`, 18 rues, bord libre des rues pavées), ✅ palais de justice sur sa place, église ×1,5 en haut du grand escalier, mail, ✅ cœur dense (15 maisons de ville, rangées `dense`), ✅ cohérence sociale suivie par les nouveaux emplacements (le prestige se lit sur les monuments déplacés), ✅ trois placettes. ✅ **7b — HAIES ET CLÔTURES REFAITES (2026-09-28, récit en tête)** : cinq matières en volumes (`clotures.js`), enclos en U calé sur l'image, un jardin sur trois ouvert, portails animés, potagers ; façades des monuments éclairées la nuit dans la même livraison, 🟨 **LES BUIS (2026-09-28, nuit)** : faits, puis jugés « laids et simplistes » par Guillaume — l'ancien rendu est remis par défaut (`TOWN_BUIS_LEGACY`), `buis.js` est gardé, à reprendre (« nous y reviendrons »), ✅ **jardins VÉCUS** (planche 3 BRANCHÉE le 2026-09-29 (nuit, suite), récit en tête : boîtes aux lettres et mobilier par rang, jardinières d'été / d'hiver et urnes de la place ; à juger en vraie séance), ✅ **lampadaires aux carrefours, aux portes et au rythme des arbres de l'avenue** (2026-09-29 ; ✅ un modèle par rang : candélabre / lampadaire / lanterne sur potence), ✅ l'allée envahie de la maison hantée (dalles, ronces, herbes sèches, portail rouillé), ⬜ **COMMERCES DE LA GRAND-RUE — voir la ligne 15 : le café « Chez Juliette » et le restaurant sont une PRIORITÉ de la documentation, une séance de conception à part**, ⬜ la prairie à l'est du parc et au nord de la mairie reste nue (voir « terrain de foot » ci-dessous) | le réseau est posé ; le reste se fait quartier par quartier |
| ⬜ | 8 | Intérieurs au niveau des façades (murs vus de face, lumière de vitrail) | le moins vu, le plus gros ; réutilise 3 |
| ✅ | 9 | **Défauts nets (audit du 2026-09-27) — livrée le 2026-09-27 (nuit)**. ✅ Les deux lampadaires des allées (28,68) et (60,68) passent côté jardin. ✅ Nénuphars cuits réservés à l'étang et aux roselières. ✅ Porte de la maison hantée dégagée. ✅ Reflets : l'axe est la RIVE devant l'objet, et derrière un quai la bande du parement est cachée (les bancs du quai, au bord, étaient justes ; ce qui collait à l'eau, c'étaient les arbres derrière le quai). ➡️ Parcelle (160,102), la haie nord derrière le toit : renvoyée en phase 7 (haies refaites). ✅ Le grand escalier : **REFAIT le 2026-09-27 (nuit)** — volée droite dans l'axe du portail, qui enjambe le boulevard (récit en tête) | petits, visibles, sans parti pris : se font pendant que les images de 6a/6b arrivent |
| ✅ | 10 | **Sols, seconde passe — livrée le 2026-09-27 (nuit)** (récit en tête) : goudron refait (gris, caniveaux, traces de roues, variantes par bloc) ; trois dallages par rang de lieu (opus civique et rosace de la fontaine, éventail du marché, grès des terrasses) ; herbe selon le quartier (tonte, pré, semis) ; massifs de saison en rangs ; rebord est-ouest des terrasses (chaperon et ombre) ; herbes hautes en bouquets teintés. ⬜ Reste : l'usure qui suit les passages sur les dallages (« chemins de désir », avec la phase 4) | le tapis de la phase 4 revu de près ; avant 7, qui repose des surfaces sur ces matières |
| ✅ | 11 | **Végétation à l'échelle des maisons — livrée le 2026-09-27 (nuit)** (récit en tête) : quatre tailles par essence dessinée en code (jeune clairsemé, tuteuré, trapu, grand ×1,5), le magnolia redessiné (fleurs de 3 à 5 px), cerisier et mimosa en nuages de petites fleurs, repère « où suis-je ? » (L), vent en cinq poses ; ➡️ la matière des haies part en phase 7. Constat d'origine : ~~Les arbres sont trop petits depuis que les maisons ont grandi (×1,17 à ×1,24 : un feuillu arrive au premier étage), et un seul gabarit par essence — même taille, même silhouette ; en forêt, un papier peint. Deux ou trois tailles par essence, des silhouettes variées, de grands arbres isolés (tilleul de place, marronnier). ⬜ Haies : barres lisses peu texturées, au niveau des anciennes maisons (leur placement est en 7, leur matière ici). Balancement : deux poses échangées d'un coup~~ | avant 7 : la composition place des arbres, il faut d'abord les bons |
| 🟨 | 12 | **Saisons et intempéries en ville**. ✅ **12a, la neige (2026-09-28)** : manteau intégré sur quatre jours de météo (`neige.js`), sol éclairé en relief avec ombres portées bleues (bâtiments, clôtures ajourées, dentelle des arbres nus), grain au bruit bleu, rides du vent, mottes, débris sous les arbres, dépôt et fonte progressifs par plaques (sol mouillé autour), chaussée tassée à ornières, congères du chasse-neige, empreintes locales (joueurs, habitants, chats, pigeons) comblées par la neige fraîche ; toits peints en deux calques par cran (`build-snow-roofs`), gare, grand escalier, murs de soutènement, clôtures, portails, potagers, mobilier ; arbres d'hiver à trois états (sapins étage par étage, feuillus nus) dont la neige tombe au vent et au choc ; buissons hivernés, fontaine gelée, piquets à neige, pieds enfoncés, ombres bleues ; menu dev local. ✅ **12b, la pluie (2026-09-29, récit en tête)** : chaussée et dallages mouillés par plaques (l'ombre sèche en dernier), flaques qui COMBLENT LES CREUX (joints, bord des dalles, ornières, caniveaux — pas des plaques), l'eau qui coule au caniveau, ronds de pluie dans les flaques, lumière des lampadaires qui s'étale et se reflète. ✅ **12c, la durée du jour** (le ciel suit le lever et le coucher de la saison, en continu) **et les cheminées qui fument** (cinq modèles, chez qui habite). ✅ **12d, la ferme et la ville (2026-09-29, récit en tête)** : une météo PAR LIEU (un jour sur cinq diffère, jamais la neige) et **la neige sur la ferme** (sol, traces, champ à sillons lisibles, décors, toits, buissons hivernés, fonte autour des cratères chauds). ⬜ Reste : la ferme n'a pas de sol mouillé ; la faune garde ses horaires en heures ; la fumée n'est pas éclairée la nuit ; les chênes de la ferme restent verts l'hiver | la ville, la carte la plus vue, n'a qu'une saison ; réutilise 3 et la météo |
| ⬜ | 15 | **PRIORITÉ DE DOCUMENTATION (décidé avec Guillaume le 2026-09-29) : LES COMMERCES DE LA GRAND-RUE — LE CAFÉ « CHEZ JULIETTE » ET LE RESTAURANT.** ⚠️ PAS À FAIRE TOUT DE SUITE : il faut être PRÊT (séance de conception à part, §2 de `CLAUDE.md` : LISTER les décisions structurantes et ATTENDRE). **Le café** : un intérieur « superbe, cosy, bobo » (Guillaume) où l'on vend des BOISSONS en tout genre ; **le rôle de barman ou de vendeur doit être accessible aux joueurs SANS CASSER LA MÉCANIQUE** (qui sert, à quelle heure, contre quoi : à décider — la porte n'est jamais la caisse, §4, donc toute vente passe par une `req` arbitrée par l'hôte, comme le marché) ; **un lieu de rencontre entre résidents** (`townSpots`, routines) **et un lieu de développement narratif** pour de futures missions ou quêtes. Le restaurant suit le même principe. À trancher : la fonction de chaque lieu, quel bâtiment est converti (`TOWN_SHOP_MODELS` a déjà `garfield` et `salon`), l'intérieur (les sols d'intérieur existent pour le tribunal, la mairie, l'église — au niveau des façades : c'est la phase 8), la carte des boissons et ses prix (l'économie du marché existe), le rôle du joueur (état partagé dans `ferme_saves`, aucune migration SQL sans validation), le prompt Gemini avec références pour l'intérieur (jamais un appel automatique) | le dernier grand lieu social de la ville ; dépend de 8 (intérieurs) pour son intérieur, du n° 1 de `CLAUDE.md` §13 (résidents à deux clients) pour ses rencontres |
| ⬜ | 13 | **Lumière et animation, finitions**. ⬜ Ombres portées des bâtiments : quadrilatères à bord franc qui ignorent le toit (à droite de l'hôtel de ville, un rectangle net) ; celles des maisons, une tache ovale. ⬜ Fanions du marché figés (0 pixel changé en une seconde) alors que l'herbe ondule. ⬜ Fontaine : le jet vit à peine, le bassin ne ride pas, aucune goutte ne retombe | morceaux restés de 3 et de 5 ; se glissent entre deux phases |
| ⬜ | 14 | **Texte du monde**. ⬜ Une seule écriture : les noms sont en `pixelFont`, mais les plaques des maisons, les bulles de dialogue et les enseignes (« MARCHÉ », salon) en `monospace` système (38 appels `ctx.font` dans `FermeGame.js`). ⬜ La plaque « À vendre » ou du propriétaire flotte au faîte du toit : un panneau planté au portail serait un objet du monde, pas une étiquette. ⬜ Panneaux indicateurs vides (deux planches blanches) : y écrire les destinations, en police pixel, dans la langue du joueur | indépendante du reste, se place où l'on veut |

### Projets en réserve (Guillaume, 2026-09-27, après la phase 7a) — rien n'est codé

**Retours de Guillaume après une session de jeu (2026-09-28)** :
- ✅ **Bug : la scène « embrouille » Tristan/Jérôme n'est plus synchronisée** — corrigé le 2026-09-29
  (récit en tête : la cible descendait en ville en pleine course). Pas encore rejoué à deux clients.
- ⚠️ **Jardinières de la place centrale trop cheap** par rapport au reste de la végétation
  (arbres à quatre tailles, essences dessinées, phase 11) — ⬜ planche 3 B (jardinière de pierre et vasque
  Médicis, été et hiver).
- ✅ **Bancs de droite pas alignés sur les lampadaires** — corrigé le 2026-09-29 (l'axe de la porte de
  l'hôtel de ville, à la place et au monument).
- ⚠️ **Nuits plus longues** : remplir si possible le créneau 2h-6h (actuellement vide/accéléré),
  si c'est techniquement possible sans casser autre chose — quitte à décider plus tard d'accélérer
  quand même cette tranche. ⚠️ Il faudra aussi inventer une raison d'aller dormir (un intérêt de
  jeu), pas seulement remplir le temps.
- ⚠️ **Un restaurant à Valley Town** — projet de longue date. Réfléchir à quel bâtiment existant
  ressemble le plus à un restaurant pour le convertir, plutôt qu'en dessiner un nouveau. À
  rapprocher des « commerces de la Grand-Rue » déjà en attente en phase 7b (café, boulangerie).

- ✅ **7b, les clôtures — faites le 2026-09-28** (récit en tête). ✅ Les lampadaires aux carrefours et aux
  portes : faits le 2026-09-29. Restent les jardins vécus (planche 3 A).
- **UN TERRAIN DE FOOT** (idée de Guillaume, pour une prairie vide). Taille de village (un terrain réel ferait
  ~90 cases). À TRANCHER AVEC LUI :
  - **où** — (A, recommandé) entre le jardin du nord et la route des artisans, au nord de l'avenue (x 152..195,
    y 52..68 : ~28 × 14 cases), desservi par l'avenue et la rue du Parc, près des villas des Tilleuls ; (B) le coin
    nord-est, au-dessus du boulevard du Nord, à l'est du belvédère (~24 × 18), qu'on verrait du belvédère ;
  - **sa fonction** (pas de lieu sans fonction) — (recommandé) des matchs de résidents certains jours, pure
    fonction du numéro de jour comme le marché : le premier « rendez-vous daté » (§13 de `CLAUDE.md`) ; les
    résidents y jouent ou regardent, les joueurs s'assoient au bord ; (plus tard) un ballon jouable à deux ou
    trois, dont la physique doit être arbitrée par l'hôte (§3) ;
  - **son style** — gazon usé devant les buts, lignes blanches à demi effacées, buts de bois avec filet, banc de
    touche ou tribune de planches, main courante.
- ✅ **L'ordre** : les haies d'abord (fait, 2026-09-28, demande de Guillaume), puis la neige (phase 12).
✅ **Ordre des phases tranché par Guillaume (2026-09-27, nuit)** : 9 (faite), 10, 11, 7, 12, 13, 14, et 8 en dernier — 6a/6b s'intègrent au fil des images.
✅ **Météo, demandée par Guillaume le 2026-09-26 (après la phase 5) — livrée le même jour** (récit en tête) : épisodes qui montent, orages secs, pluie d'automne, neige en épisodes de trois intensités, grêle, tonnerre, commande au menu dev. **Reste** : le son de la pluie et du vent (chantier son dédié, décision de Guillaume).
**Retours de Guillaume après 20 min de jeu (2026-09-26, nuit) — à faire, rien de codé** :
- ✅ **Chat moins saccadé** (fait, voir le récit en tête). ✅ Lait et fidélité livrés le 2026-09-26 (soir). Il n'est pas forcément peureux, ça dépend de
  la façon dont on l'approche (le câlin quand on reste calme à côté plaît, à garder). **Lui donner du
  lait** (si on en a) et le **fidéliser** : le chat errant revient ensuite nous voir régulièrement.
- ✅ **Papillons** : population divisée par 3 hors des parcs et jardins, par 2 dedans.
- ✅ **Colverts moins saccadés et moins réguliers.** ✅ Ils **écartent les nénuphars** qu'ils heurtent en
  passant ; ✅ la nuit, beaucoup (pas tous) **dorment sur la berge, le bec dans le dos**.
- ✅ **Goélands et mouettes** : moins nombreux (10 → 6).
- ✅ **Insectes des lampadaires** : sept robes, du jaune-blanc au brun-noir.
- ✅ **Épuisette** (livrée le 2026-09-26, soir ; au marché en attendant la boutique de plage) à acheter (chez Pierre ou au marché) : tenter d'attraper les carpes (à relâcher, la
  mairie en interdit la pêche) ou chasser les papillons, avec un **compteur de papillons** (collection).
- ✅ **Reflet du pont** (livré le 2026-09-26, soir) (déjà dans les restes de la phase 4, ci-dessous : re-demandé en jouant).
- ✅ **Menu dev : la saison forcée change réellement la saison**, pour tout le monde (livré avec la météo).
**Restes de la phase 4, à reprendre (Guillaume, 2026-09-26 : « pour y revenir plus tard »)** : bittes d'amarrage ; reflets du navire et des fenêtres (le pont : fait le 2026-09-26) ; « chemins de désir » (l'usure suit les allées, pas les trajets) ; reflet de la torche et éclats de lune jamais regardés de près.
Reporté exprès : détail des personnages (non voulu ; un cerne seulement si, après 7, ils se perdent),
canevas `devicePixelRatio` (le flou ne touche que le texte, réglé en 2), neige au sol et flaques
réfléchissantes (après 3–4), mise à niveau de la FERME (après 4, elle réutilisera les sols).

## Hors-zip 2026-09-20 (suite du jour) — LA FERME REJOINT LA VILLE : LES BUISSONS, LA PLACE, LES COULEURS DU BUIS

**Quatre demandes de Guillaume, le même jour, en continu** : *« les buissons [de la ferme] sont
cheap. Je veux les mêmes que sur valley town »* · *« sur la place centrale, les buissons doivent
être disposés de manière régulière autour des arbres des carrés. Effet taillé et travaillé sur la
zone. propre »* · *« varier les couleurs des fleurs des buis, pour avoir plus de variété »* · *« en
gros en ajouter deux, les jaunes seront toujours les plus répandues »*.

### 1. Le buisson SAUVAGE de la ferme dessine maintenant les sprites de ville

`drawFarmBush` (fermeArt.js) avait son propre dessin (`farmBushWildSprite`, un atlas de neuf
cellules par état×saison) — sophistiqué dans le code (quinze touffes SDF, éclairage, ombre portée)
mais UNE SEULE silhouette, recolorée par saison, quand la ville en a six (`townShrub`, `townGoldBush`,
`townLavender`, `townFlowerClump`, `townGrassTuft`, `plazaTopiary`). Vu à l'écran, une seule espèce
répétée se lit comme un décor pauvre — c'est le sens exact de « cheap ».

⚠️ **PAS UN SECOND DESSIN À CÔTÉ : LE MÊME.** `drawFarmBush`, pour l'état sauvage (`O_BUSH`), pioche
maintenant directement dans les tableaux de sprites déjà construits pour la ville
(`S.townShrub`/`S.townGoldBush`/`S.townLavender`/`S.townFlowerClump`), quatre espèces choisies par
hachage de la case (comme `farmBushVariant` choisissait déjà la variante), avec le MÊME ancrage
bas-centré et le MÊME cisaillement au contact que la ville (`lean / img.height`, la même unité des
deux côtés — `TOWN_BUSH_SWAY_PX`/`bushLeanFormula`, déjà partagés, §8 de CLAUDE.md). Redessiner ces
quatre espèces une seconde fois dans l'atlas de la ferme aurait été exactement « un paramètre qui
double un paramètre » : deux buissons dorés, l'un qui diverge de l'autre au premier réglage.

**L'état TAILLÉ (`O_BUSH_TRIM`, à la faux) garde son dôme procédural** (`farmBushTrimSprite`,
FB_TRIM_*) : c'est un OUVRAGE (une coupe nette), pas une espèce — rien d'équivalent n'existe côté
ville, et le mécanisme de taille/repousse de la ferme ne change pas.

**L'ancien dessin sauvage est SUPPRIMÉ, pas laissé mort à côté** : `farmBushWildSprite`, `FB_WILD_W/
H/BASE` et l'entrée « wild » de `farmBushAtlas()` n'existent plus. Un dessin qu'aucun banc n'appelle
vieillit (§10) — celui-ci n'était plus appelé du tout.

⚠️ **CE QUI SE PERD, ASSUMÉ, À CONFIRMER** : le buisson sauvage de la ferme ne change plus de
couleur avec les saisons (rosissait au printemps, orangeait à l'automne) — les sprites de ville sont
fixes toute l'année, comme en ville. Fidèle au mot « les MÊMES », mais c'est un renoncement réel ;
si Guillaume le regrette en jouant une saison complète, la palette saisonnière peut revenir en
teinte (`ctx.filter`, jamais un second dessin).

### 2. La place centrale : un collier régulier autour de chaque buis taillé, pas un pari sur le hasard

Les quatre buis taillés des parterres de coin (« arbres taillés au centre de chaque parterre »,
posés au générateur depuis longtemps) n'étaient entourés de RIEN de systématique : la passe de
clusters de ce matin (section suivante) traite leur parterre comme n'importe quel `G_TOWN_LAWN` —
5 % de chance d'ancre par case, donc elle pouvait très bien n'y poser aucun buisson, ou les masser
d'un seul côté. Une place symétrique par construction (quatre lampadaires, deux bancs en miroir,
voir plus bas dans ce fichier) mérite mieux qu'un hasard sur ses seuls parterres.

`generateTownWorld` plante désormais, pour chacun des quatre buis taillés, quatre buissons `shrub`
aux quatre cases directement adjacentes (nord/sud/est/ouest) — un collier fixe, la même espèce pour
les quatre côtés. `addGarden` fait tout le travail de sécurité (refuse une case déjà prise par un
banc ou un lampadaire voisin) : « régulier » se lit dans le SEMIS lui-même, jamais dans l'espoir
qu'un tirage aléatoire retombe bien.

⚠️ **CE BLOC NE POUVAIT PAS VIVRE À CÔTÉ DU RESTE DE LA PLACE** (au tout début de
`generateTownWorld`) : `addGarden` n'est déclarée que plus bas dans le même fichier — l'appeler plus
tôt aurait levé « Cannot access before initialization ». Posé après, dans le bloc qui complète déjà
le mobilier de la place (jardinières, panneaux, statue), comme tous les autres appels `addGarden` du
fichier.

**Vérifié EN JEU** (harnais local, section « Vérification » plus bas) : capture du canevas réel sur
un des quatre parterres — trois des quatre buissons du collier bien visibles, symétriques autour du
tronc (le quatrième, au nord, est probablement masqué par le débord du feuillage du buis taillé lui-
même, qui déborde largement au-dessus de sa case — à confirmer une fois vu sans obstruction).

### 3. `townShrub` : de trois couleurs à six, le jaune reste le plus fréquent

La palette de `townShrubSprite` (fermeArt.js) n'avait que trois entrées (jaune/rose/blanc), tirées
`vr % 3`. Deux couleurs ajoutées — corail et bleu pâle — et le jaune RÉPÉTÉ une deuxième fois dans
le tableau plutôt qu'un poids séparé à tenir d'accord avec le tirage (§8 de CLAUDE.md) : c'est déjà
la technique de `CLUSTER_KINDS` (fermeEngine.js) pour favoriser une espèce sans écrire un second
système de pondération. Le tableau `townShrub` passe de trois canevas retenus à six
(`[0,1,2,3,4,5].map(...)`) ; le jaune tombe 2 fois sur 6, chaque autre couleur 1 fois sur 6.

### Vérification

`next build` **✓ Compiled successfully** (l'avertissement `G_SOIL` est préexistant, §10). `node
tools/verify-collision.mjs`, `node tools/verify-compo.mjs`, `node tools/verify-vallee.mjs` (223/223)
et `node tools/verify-buissons.mjs` (42/42, moteur de la ferme intact — aucun n'a touché à
`fermeEngine.js` côté ferme) **TOUT PASSE**. `node tools/verify-syntax.mjs` propre.

`tools/render-buissons.mjs` a été RÉÉCRIT plutôt que laissé rouge : ses anciens contrôles
comparaient l'atlas sauvage qui n'existe plus (un banc qui n'a jamais pu échouer parce qu'il ne
teste plus rien de réel, §10, à l'envers — il aurait continué de dire « OK » sur un dessin mort). Il
teste désormais ce que `drawFarmBush` dessine RÉELLEMENT pour l'état sauvage : les quatre espèces
sortent bien du hachage de case sur un échantillon de 64 cases, chacune se peint, l'ancrage reste au
pied de la case pour les deux états. **17/17.** Ses deux planches (`tools/out/buissons-planche.png`,
`tools/out/buissons-ferme.png`) montrent les quatre espèces côte à côte et un vrai morceau de ferme
généré, buissons et arbres mêlés.

**Vérifié EN JEU, pas seulement au banc** : harnais local `node tools/fake-supabase.mjs` +
`arcardi-local` (port 3100, §10 de CLAUDE.md), page jetable montant `<FermeGame>` en solo hôte,
**supprimée avant la fin de cette livraison**. Peuplé la ferme (menu développeur, 20 résidents),
téléporté à Valley Town, marché jusqu'à la Grand-Place : les quatre espèces et leurs nouvelles
couleurs (dont le corail et le bleu pâle, neufs) se voient bien à l'écran, dans les jardins comme
autour d'un buis taillé de parterre. Aucune manipulation Supabase.

⚠️ **CE QUI N'EST PAS FAIT** : la ferme peuplée n'a pas été rejouée à DEUX clients avec ce nouveau
décor (§13 de CLAUDE.md — toujours le même chantier en attente) ; les trois autres parterres de la
place n'ont pas été inspectés d'aussi près que le premier.

## Hors-zip 2026-09-20 (suite) — LES HERBES HAUTES DU SOUS-BOIS : LA ZONE S'ÉTEND, LE CŒUR SE DENSIFIE

**Guillaume, après avoir vu le cisaillement (section suivante, livré plus tôt le même jour)** :
*« les hautes herbes sont réussies, étendre leur répartition un peu plus dans le sud-est de la map
valley town »*, puis *« peut être + de densité (qu'on voie un peu moins le sol vert clair classique
entre les herbes hautes dans les zones super denses. Dégradé »*.

**Mesuré avant de choisir un chiffre (§8 de CLAUDE.md), jamais au jugé** : `townWoodDepth(x,y)`
(fermeEngine.js) est un champ CONTINU (pente + bruit), défini sur toute la carte — le rectangle
`TOWN_WOOD` n'est qu'une fenêtre où le générateur va le LIRE, pas une limite du champ lui-même. Un
balayage direct de la fonction exportée (script Node, aucun navigateur) montre que la profondeur
positive continue bien au-delà de ce rectangle, presque uniquement vers l'OUEST : la pente Y vaut
1,00 (la profondeur tombe d'un cran par case remontée vers le nord) contre une pente X de 0,19 (cinq
fois plus lente vers l'ouest). Élargir le rectangle de 40 cases à l'ouest capture 43 cases de
profondeur positive de plus (719 → 762, plateau à 766 dès +60) ; l'élargir de 8 au nord en capture 8
de plus (719 → 727), PLUS RIEN au-delà. **+40 ouest / +8 nord** est donc le point où la frange encore
positive est presque entièrement couverte, sans aller chercher des cases à profondeur nulle pour
rien.

⚠️ **SEUL LE BALAYAGE DE L'HERBE S'ÉLARGIT, PAS CELUI DES ARBRES** : la futaie garde exactement le
rectangle `TOWN_WOOD` d'hier — les pentes, l'origine et le bruit qui le règlent ont été balayés et
vérifiés à zéro clairière enfermée (`verify-vallee`), et les toucher aurait remis en jeu quatre
mesures accordées ensemble pour rien (voir leur historique dans fermeConstants.js). L'herbe est un
décor MOU (`TOWN_SOFT_PROPS`) : elle ne peut fermer aucun passage, donc l'étendre ne remet rien en
cause côté circulation — confirmé par `verify-vallee` (223/223, inchangé) et `verify-collision`
après le changement.

**La densité** : le PLAFOND (`TOWN_WOOD_GRASS_DENSITY`) passe de 0,92 à 0,97 — la rampe elle-même
(`min(1, profondeur/DEPTH)`) ne change pas, Guillaume tenait explicitement au dégradé. Monter le
plafond resserre le cœur du bois sans aplatir la lisière, qui reste clairsemée.

**Vérifié** : `next build` **✓**, `verify-collision`/`verify-compo`/`verify-vallee` (223/223) **TOUT
PASSE** (aucune régression sur les arbres, la futaie n'a pas bougé). ⚠️ **CE QUI N'EST PAS FAIT** :
pas encore rejoué EN JEU à l'endroit précis de l'extension (le coin sud-est, loin de tout point de
téléport du menu développeur) — le calcul et les bancs prouvent l'extension et la densité, pas
encore vus à hauteur de personnage.

### Hors-zip 2026-09-20 (re-suite, même jour) — « N'hésite pas à étendre la zone d'herbes folles »

**Élargir encore la fenêtre de balayage (le levier de la section précédente) ne pouvait plus rien
donner** : mesuré avant d'agir (encore un script Node sur `townWoodDepth`, §8 de CLAUDE.md) — au-delà
de +40 ouest/+8 nord, le nombre de cases à profondeur positive reste **PILE 774**, testé jusqu'à
+200 ouest / +80 nord. La fenêtre n'était pas trop petite ; c'est le CHAMP lui-même qui s'arrête là.
« Oser plus » demandait donc d'étendre le champ, pas la fenêtre qui le lit.

**`TOWN_WOOD_GRASS_FRINGE` (= 10, fermeConstants.js)** : une profondeur VIRTUELLE ajoutée avant le
seuil, pour l'herbe SEULEMENT — `d_herbe = wood(x,y) + FRINGE`, alors que les arbres restent sur
`wood(x,y)` nu (aucune ligne touchée dans la futaie). C'est un flou du bord, pas un second bois :
à l'ancien bord (profondeur vraie = 0), la densité vaut maintenant `10/(5+10) ≈ 65 %` du plafond
plutôt que 0, puis redescend en dégradé jusqu'au nouveau bord (profondeur vraie = −10). Au cœur
véritable (profondeur ≥ `TOWN_WOOD_DEPTH`), le plafond retombe À L'IDENTIQUE de la section
précédente — rien ne change dans ce que Guillaume a déjà vu et jugé « réussi ».

**Mesuré, pas deviné** : cette frange porte le compte de cases atteignables de 774 à **1984** (×2,6),
plateau franchi avec une fenêtre élargie en conséquence (+80 ouest / +20 nord, contre +40/+8 avant)
— aucun gain mesuré au-delà, testé jusqu'à +160/+80. **Rejoué en Node** (`generateTownWorld`
complet, pas seulement le champ nu) : `tallGrass` passe de 110 à **340** cases dans une ferme témoin.

**Vérifié** : `next build` **✓**, `verify-syntax` propre, `verify-collision`/`verify-compo`/
`verify-vallee` (223/223) **TOUT PASSE** (arbres inchangés — la futaie ne lit toujours que
`wood(x,y)` nu, jamais la frange). ⚠️ **CE QUI N'EST PAS FAIT** : comme la section précédente, pas
encore rejoué EN JEU à hauteur de personnage sur la zone étendue — la marge de 10 est un choix
raisonné (elle capture le plateau mesuré) mais pas encore jugée *agréable* à l'œil (§13).

## Hors-zip 2026-09-20 — LE NAVIRE TANGUE UN PEU SUR L'EAU

**Demande de Guillaume** : *« le bateau doit tanguer un peu sur le lac/eau. »*

**Le piège, trouvé avant d'écrire une ligne** : `tools/lib-canvas.mjs`, le faux canevas qui permet
aux bancs de regarder un dessin sans navigateur, n'honore NI `ctx.rotate` NI `ctx.transform` NI
même `ctx.translate` — vérifié directement dans le fichier (les quatre méthodes sont des corps
vides), malgré un commentaire local qui affirme le contraire pour la translation. Un tangage écrit
avec une rotation de canevas aurait donc été vrai dans le jeu et invisible sur `tools/out/navire.png`
et `tools/out/navire-ruban.png`, les planches que `render-navire.mjs` produit pour qu'on puisse le
regarder sans lancer le jeu — le stub menteur du §10 de CLAUDE.md, pris par l'autre bout : pas un
outil qui ment sur un dessin faux, un dessin vrai qu'un outil rendrait faussement muet.

**La parade : deux décalages en pixels, jamais une rotation** — la même discipline que le
cisaillement de l'herbe haute et des buissons (voir les sections plus bas dans ce fichier), qui
eux n'ont jamais eu ce problème parce qu'ils vivent hors de `fermeArt.js`. `drawStarShip`
(fermeArt.js) calcule désormais :
- **`rockBob`** : un pilon (sinus) partagé par toute la coque — la même famille de période que la
  houle de l'eau (`TOWN_WATER_SWELL_PERIOD_NEAR_MS`/`TOWN_WATER_SWELL_WAVELEN_CASES`), réutilisée
  telle quelle plutôt qu'une troisième cadence inventée (§8 de CLAUDE.md) : le navire est au bord
  de l'eau (`STAR_SHIP_WATER_MAX`), il a du sens qu'il batte au même rythme qu'elle.
- **`rockPitch`** : un second décalage, en QUADRATURE de phase (cosinus contre le sinus du pilon —
  jamais la même valeur redite), réparti par pièce selon sa position proue/poupe
  (`SHIP_ROCK_ALONG`, dérivée des coordonnées réelles du dessin — safran à l'étambot, mât/voile
  amidships, cloche bien avant du centre, jamais une seconde estimation à l'œil qui aurait pu
  diverger de la coque qu'elle est censée suivre). C'est ce qui distingue un vrai TANGAGE (proue et
  poupe qui s'écartent) d'un simple pilonnement (tout qui monte et descend ensemble).
- **La cale (le ber de pierre) et l'épave ne tanguent PAS** : un ber fixé au quai ne flotte pas,
  seul ce qui est monté sur la coque (bordé, safran, mât, voile, cloche) reçoit le décalage — et
  les étincelles de chaque pièce, ainsi que le nom peint sur la coque (`drawStarShipName`), suivent
  leur pièce plutôt que de s'en détacher visuellement.
- **La phase est calculée UNE fois** (`shipRockPhase`) et l'amplitude du pilon partagée
  (`shipHullBob`) entre `drawStarShip` et `drawStarShipName` — deux formules recopiées auraient
  divergé au premier réglage de période (§8), et le nom aurait glissé hors de sa plaque à chaque
  houle.

**Vérifié** : `verify-syntax` propre, `next build` **✓ Compiled successfully**,
`render-navire.mjs` **tout est vert** (aucune régression sur les invariants de fantôme, de
recouvrement ou de débord de bord — les nouveaux décalages restent assez petits pour ne jamais
pousser une pièce hors du canevas). **Vérifié EN MOUVEMENT, pas seulement au dessin statique** :
un script mesure la boîte englobante du navire complet à huit instants sur un cycle de houle
complet — le sommet du mât se déplace bien de 2 px d'un instant à l'autre, le résultat n'est donc
pas qu'une formule qui s'annule silencieusement. Aucune manipulation Supabase nécessaire.
⚠️ **CE QUI N'EST PAS FAIT** : pas encore rejoué EN JEU par Guillaume, écran réel, navire construit
— la scène de rendez-vous chez le maire (préalable du chantier) n'a pas été traversée pendant cette
séance de vérification ; le mouvement est prouvé correct par le calcul et par la planche du banc,
pas encore jugé *agréable* à l'œil, en jouant (§13 de CLAUDE.md).

## Hors-zip 2026-09-20 — LES BUISSONS DE VILLE, EN CLUSTERS, CONCENTRÉS DANS LES ESPACES VERTS

**Demande de Guillaume** : *« pour les buissons, les agencer de manière esthétique dans les
espaces verts, parcs, et en clusters si possible. »*

**Ce qui existait** : une seule passe (`fermeEngine.js`, dernière passe de décor de
`generateTownWorld`, voir son historique 2026-09-02/09-16 juste en dessous) tirait UN buisson par
case herbeuse éligible, indépendamment, cyclé sur neuf entrées de `SCATTER_KINDS` au fil du
balayage — `TOWN_SCATTER_DENSITY = 0,018` partout en ville, herbe sauvage et pelouse entretenue
traitées à l'identique. Résultat mesuré : deux buissons voisins n'avaient qu'une chance sur neuf
d'être de la même espèce, et rien ne distinguait un jardin dessiné d'un pré. Un SEMIS, jamais un
AMÉNAGEMENT — exactement ce que Guillaume vient de nommer.

**Ce qui change, sans nouveau zonage** : « espace vert » se lit sur `G_TOWN_LAWN`, le champ que le
générateur peint déjà sur tout ce qu'il traite comme un jardin dessiné — le parc entier
(`TOWN_PARK`), les parterres de la place, le verger, les abords du tribunal — quand `G_GRASS` reste
l'herbe sauvage ordinaire. Inventer un second zonage pour redire ce que ce champ dit déjà aurait
été « deux cartes sans repère commun » (§4 de CLAUDE.md). La passe devient :
1. **Une case éligible tire une ANCRE de cluster**, avec une chance nettement plus haute sur
   `G_TOWN_LAWN` (5 %) que sur `G_GRASS` (0,25 %, ×20 plus rare) — les clusters se voient d'abord
   là où la ville a déjà décidé qu'il y avait un jardin, et restent rares, jamais absents, ailleurs.
2. **Une ancre acceptée plante 3 à 6 buissons d'UNE SEULE espèce**, l'ancre elle-même en premier
   puis le reste dispersé dans un rayon de 2 cases — un cluster monospécifique se lit comme
   « quelqu'un a planté ça », la même idée que les parterres du parc (`parterre`, dans ce fichier),
   en semis plutôt qu'en massif dessiné.
3. **`addGarden` fait tout le travail de sécurité, inchangé** : herbe/pelouse uniquement, jamais
   solide/haie/voisin déjà posé — un buisson du cluster qui retombe sur une case prise est
   silencieusement refusé, comme avant.

Tout le reste de la passe d'origine survit tel quel : dernière passe de `rnd()` (rien après elle
n'en dépend), rails/façades civiles/relief plat exclus, `reedTuft` hors du semis (un roseau n'a de
sens qu'au bord de l'eau).

**Vérifié** : `verify-collision` **TOUT PASSE** (554 cases de végétation basse, dont 449 sur les
six espèces de cette passe — topiary×81 lavender×26 goldBush×82 clump×89 shrub×127 grassTuft×44,
même ordre de grandeur qu'avant, 487), `verify-compo` **tous les contrôles passent**,
`verify-syntax` propre. **Vérifié EN IMAGE, pas seulement au chiffre** — `generateTownWorld` a été
rejoué directement en Node (même mécanisme que les bancs de rendu, sans navigateur) pour cartographier
la position et l'espèce de chaque buisson sur toute la ville, avec les cases `G_TOWN_LAWN` en
surbrillance : les clusters monospécifiques se voient nettement, et ils se massent dans le parc et
les autres rectangles de pelouse entretenue — un gros plan sur `TOWN_PARK` montre quatre à cinq
clusters distincts, un par quadrant, chacun d'une espèce. Aucune manipulation Supabase nécessaire.
⚠️ **CE QUI N'EST PAS FAIT** : pas encore rejoué EN JEU par Guillaume (§13 de CLAUDE.md) — la
cartographie prouve que l'algorithme fait ce qui a été demandé, pas que le résultat est *agréable*
à hauteur de personnage.

## Hors-zip 2026-09-20 (v3) — L'HERBE HAUTE SE CISAILLE, ELLE NE SWAPE ET NE FOND PLUS

**Guillaume, sur le fondu d'opacité de la version précédente (le vent en vague spatiale, encore
juste au moment d'être livré)** : *« oui en fait je veux un étirement de l'état de base vers les
états penchés, progressif et fluide, parfaitement calculé pour qu'il soit fluide et cohérent
physiquement avec une brise. »*

**Ce que « oui, en fait » voulait dire** : la vague spatiale (coordination par zone) était la bonne
correction, mais le MÉCANISME de flexion restait celui du v2 — un fondu d'opacité qui superpose
la pose de repos et une pose penchée peinte. Un fondu fait APPARAÎTRE une seconde image en
transparence (un fantôme), ce n'est pas un étirement : Guillaume demandait une DÉFORMATION d'une
seule image, continue et progressive.

**La parade — retour au cisaillement, comme les buissons, mais sur le bon dessin cette fois** :
`drawFarmBush`/`bushLeanFormula` (FermeGame.js) font déjà exactement ça pour les buissons depuis
des mois — un décalage horizontal PROPORTIONNEL à la hauteur au-dessus du pied (nul à la base,
maximal à la pointe : le modèle le plus simple d'une tige fixée au sol qui plie). La version
procédurale de l'herbe (2026-09-19) utilisait déjà ce même ressort pour faire plier ses
quadratiques ; le v2 (bitmap Gemini) l'avait perdu en passant au fondu entre poses peintes. Le v3
le retrouve, appliqué cette fois à une SEULE image bitmap cisaillée à l'écran :
- `townTallGrassWaveLean(x, y, now)` (fermeArt.js, fonction PURE) rend le vent ambiant en PIXELS
  (pas en opacité) — même vague spatiale que le v2 (`proj` projeté sur un axe de vent commun,
  cases voisines en phase quasi égale), mais le résultat est un décalage à additionner, pas un
  choix d'image.
- Le CONTACT réutilise directement `bushLeanFormula(e.dir, age)` — le ressort PARTAGÉ des
  buissons, déjà dans la closure du rendu, zéro second ressort (§8 de CLAUDE.md).
- `drawTownTallGrass` additionne les deux (`lean = vent + contact`) et cisaille l'image UNIQUE de
  la case en un seul `ctx.transform`, ancré au pied — exactement `drawFarmBush`, appliqué à un
  bitmap au lieu d'un canevas caché.

**« Parfaitement calculé », pas deviné** : l'amplitude n'est pas un nombre choisi à l'œil.
`grass-tall-bend-l.png`/`grass-tall-bend-r.png` (les poses peintes du v1/v2, plus dessinées mais
pas jetées) ont été mesurées — décalage horizontal du centroïde pondéré par alpha de la bande du
haut, extrapolé au sommet — et donnent 4,4 et 6,4 px de décalage sur des touffes de 20-28 px de
haut, moyenne 5,4 px. `TOWN_BUSH_SWAY_PX` (l'amplitude de contact des buissons) vaut 5,0 px : deux
dessins indépendants, l'un peint par Gemini sur consigne, l'autre réglé à l'œil des mois plus tôt
pour un tout autre décor, convergent vers la même grandeur pour « une plante qui plie sous un
coup ». Le contact reprend donc `TOWN_BUSH_SWAY_PX` tel quel ; l'ambiant, qui doit rester discret,
en prend une fraction (`TOWN_TALLGRASS_WAVE_LEAN_PX` = 1,6 px, ≈30 %).

**Simplification en cascade** : puisque le cisaillement ne demande plus de pose peinte de
substitution, la distinction « famille réactive / famille décorative » disparaît — les six
silhouettes (`TALLGRASS_VARIANTS`, fermeArt.js : rest, simple, small, big, flat, round) partagent
toutes le même mécanisme et bougent TOUTES au vent et au contact, pas seulement 70 % d'entre elles.
`TOWN_TALLGRASS_REACTIVE_SHARE` disparaît avec elle.

**Vérifié en jeu** : deux captures du canevas réel, espacées de 2,1 s, sur deux touffes voisines —
le cisaillement se voit comme une vraie déformation continue de la même image (comparaison
écran par écran dans cette section), pas un remplacement ni un fantôme en transparence. **Bancs** :
`next build` **✓ Compiled successfully**, `verify-collision` **TOUT PASSE**, `verify-compo`
**tous les contrôles passent**, `verify-syntax` propre. Aucune manipulation Supabase. **Attend le
regard de Guillaume** : le mécanisme est vérifié correct et conforme à la demande, reste à juger
*agréable* en vraie séance (§13).

## Hors-zip 2026-09-20 (suite) — LE VENT AMBIANT DE L'HERBE HAUTE, CORRIGÉ EN JEU LE JOUR MÊME

**Guillaume, en rejouant la livraison du dessus dans la même session** : *« beaucoup trop de
mouvement saccadé : on dirait qu'elles dansent. Il faudrait générer au moins 20 états de la
plante pour avoir un bon mouvement, il faut que ce soit plus discret, et plus coordonné surtout,
par zones comme des vagues. »*

**Les 20 poses demandées n'ont PAS été générées** — décision prise en caveman (exécution directe,
sans aller-retour) mais expliquée ici : le défaut nommé n'était pas un manque de frames, c'était
un manque de COORDINATION SPATIALE et un manque de PLAFOND D'AMPLITUDE, et vingt allers-retours de
génération/détourage Gemini auraient coûté vingt occasions de dérive de style ou de proportion
(§9 de CLAUDE.md) pour ne pas régler le vrai problème.

**Le vrai problème, trouvé en relisant le premier jet** : `townTallGrassPose` cyclait les trois
poses peintes par un SWAP D'IMAGE (un remplacement d'un coup) sur une phase tirée du HACHAGE DE LA
CASE — exactement la recette qui sert les arbres (`townTreeImg`), où l'indépendance empêche que
toute la ville batte comme un cœur au même instant. Sur une prairie, la MÊME recette produit
l'inverse de ce qu'on veut : deux brins voisins n'ont aucune raison de partager leur hachage, donc
ils changent de pose sans rapport l'un avec l'autre — un motif qui saute, jamais une masse qui
ondule.

**La parade, deux changements, aucun nouvel art** (fermeArt.js, fermeConstants.js) :
1. **La phase se dérive de la POSITION**, projetée sur un axe de vent commun (`proj = x·cos(dir) +
   y·sin(dir)`), jamais d'un hachage — deux cases voisines ont un `proj` presque égal, donc une
   phase presque égale, donc bougent ENSEMBLE. `TOWN_TALLGRASS_WAVE_LEN` (11 cases) fixe la taille
   d'une zone qui bouge de concert ; `TOWN_TALLGRASS_WAVE_DIR` (0,6 rad) l'oriente hors des axes de
   la carte, pour qu'elle ne se lise pas comme un motif mécanique.
2. **La pose penchée n'est plus un swap, c'est un fondu d'opacité continu** qui suit un sinus lent
   (`TOWN_TALLGRASS_WAVE_PERIOD_MS`, 4,2 s pour une oscillation complète en un point fixe),
   plafonné à `TOWN_TALLGRASS_WAVE_AMPLITUDE` (0,32) — la pose de repos reste dominante à tout
   instant, jamais remplacée en entier. C'est le sens exact de « discret » : pas une question de
   vitesse, une question d'amplitude.

La réaction au contact (un joueur qui marche dedans) n'a pas changé — elle reste un fondu depuis
`e.dir` (le ressort partagé des buissons) vers une pose franche, qui écrase la vague le temps du
contact : Guillaume ne s'est plaint que du mouvement AMBIANT, pas de la réaction.

**Vérifié en jeu** : deux captures du canevas réel, espacées de 2,1 s (la moitié de la période),
sur une zone avec deux touffes voisines — les deux évoluent ENSEMBLE (identiques ou changées
ensemble selon la capture), jamais l'une figée pendant que l'autre bouge, et le changement lui-même
est à peine perceptible d'une capture à l'autre. **Bancs** : `next build` **✓ Compiled
successfully**, `verify-collision` **TOUT PASSE**, `verify-compo` **tous les contrôles passent**,
`verify-syntax` propre. Aucune manipulation Supabase. **Attend le regard de Guillaume** : plus
saccadé à corriger a priori, reste à juger *agréable* en vraie séance (§13).

## Hors-zip 2026-09-20 — L'HERBE HAUTE, EN BITMAP GEMINI (remplace la version en courbe de la veille)

**Guillaume, en jouant la livraison du 2026-09-19** (les herbes hautes en quadratiques
procédurales, section suivante) : *« l'ajout des hautes herbes est pas bon : 1) qualité
différente des arbres de valley town ; 2) pas de mouvement complexe, et peu de densité […] on
dirait des cornes. Je crois qu'il faut qu'on les remplace par des générations par gemini »*, puis,
sur l'effet cherché : *« l'effet doit être comme un tapis d'herbes denses réagissant
intelligemment au mouvement »*.

**Diagnostic avant d'écrire un seul prompt** : une capture en jeu (canevas réel, zoomé) a confirmé
le mot de Guillaume au pixel près — deux brins épais et lisses, recourbés l'un vers l'autre,
lisibles comme une paire de cornes plutôt que comme de l'herbe, sur un fond de gazon qui restait
majoritairement nu autour.

**§2 de CLAUDE.md appliqué à la lettre** (sprite de végétation neuf → un prompt Gemini proposé,
jamais un appel automatisé) : le prompt et deux images de référence (la planche d'essences de
`tools/out/arbres-essences.png` pour le niveau de finition à atteindre, une capture du personnage
à côté du défaut à corriger pour l'échelle) ont été remis à Guillaume, qui a lui-même collé le
prompt dans Gemini et déposé trois JPEG dans `refs/` : `herbe haute simple.jpg`,
`herbe-haute-tailles.jpg` (quatre silhouettes sur une planche), `herbe-haute-pliage.jpg` (une pose
de repos et deux poses penchées, peintes).

### L'import — `tools/import-herbe.mjs`, pipeline C

Même famille que `import-townhall.mjs` (§9 de CLAUDE.md — un PNG livré au jeu, chargé par
`bitmapAssets.js`, jamais l'imitation en `fillRect` que Guillaume a déjà refusée sur la planche),
avec deux différences mesurées avant d'écrire le code :
- **Le fond n'est pas un damier gris mais un magenta peint** (Gemini ne propose pas l'export PNG
  dans cette interface). Il dérive légèrement d'un fichier à l'autre et d'un coin à l'autre du
  même fichier (compression JPEG) — `isMagentaish` teste une famille de teinte (R et B nettement
  au-dessus de G), jamais une valeur figée.
- ⚠️ **PAS DE DIFFUSION DEPUIS LES BORDS**, à la différence du damier de l'hôtel de ville : ce
  dernier pouvait légitimement réapparaître DANS le bâtiment (pierre claire), donc seule la
  connexité au bord distinguait fond et sujet. Le magenta n'a aucune raison d'apparaître dans une
  touffe d'herbe (mesuré sur les trois JPEG : tous les verts ont G ≥ R) — un test PAR PIXEL suffit,
  et il rebouche en prime les poches de fond enfermées ENTRE deux brins qui se croisent, que la
  diffusion depuis le bord ne peut pas atteindre (trouvé sur `pliage[1]` : un triangle magenta pris
  au piège, invisible tant qu'on ne regarde que le masque des bords).
- Les planches `tailles`/`pliage` portent plusieurs touffes sur le même fond : chacune est isolée
  par composantes connexes (quatre par planche, comme attendu), vérifiées à l'œil une par une
  (`tools/out/herbe-*-alpha.png`) avant d'être figées dans un tableau écrit à la main — jamais
  recalculées à chaque exécution, pour ne pas faire dériver un NOM de fichier au hasard d'un pixel
  de JPEG en plus ou en moins (même famille que « le repli qui ment » du §4).

⚠️⚠️ **DEUX DÉFAUTS TROUVÉS EN REGARDANT LE RÉSULTAT À 10×, PAS AU PREMIER JET** :
1. **Un redimensionnement par moyenne de zone NON prémultipliée par alpha repeint le fond dans le
   bord de chaque brin.** Invisible sur l'hôtel de ville (rapport de réduction ×4, la même moyenne
   brute que `build-townhall-sprite.mjs`) ; flagrant ici (×15 à ×30 — huit touffes ramenées à 11-28
   px de haut depuis des recadrages de 130 à 730 px) : un liseré rose entourait chaque brin.
   Corrigé en sommant `rgb×alpha` plutôt que `rgb` (`resizeAlpha`) — le fond à alpha nul n'apporte
   plus rien à la couleur du pixel de sortie qui le recouvre partiellement.
2. **Un fin volute de brin qui ne tient plus que par une colonne de pixels dans la source peut s'en
   trouver coupé après un redimensionnement aussi agressif** : la pointe survit, la colonne qui la
   reliait à la touffe disparaît en arrondissant la boîte d'échantillonnage. Trouvé sur
   `grass-tall-bend-r`, une tache verte flottant sous la touffe — absent des trois planches
   d'origine, donc un artefact du REDIMENSIONNEMENT, pas du détourage. Corrigé en ne gardant que la
   plus grande composante connexe de chaque PNG de sortie (`dropIslands`).

### L'intégration — deux familles de touffes, jamais un second ressort

`drawTownTallGrass` (FermeGame.js) perd ses quadratiques mais garde EXACTEMENT le tri en
avant-plan de la veille (la clé `occupiedKey` qui redessine la touffe par-dessus le personnage
« maintenant » dans la case) — ce mécanisme ne sait pas s'il repasse par-dessus un chemin de
canevas ou une image, et c'est pour ça qu'il a survécu tel quel. Le choix de silhouette et de pose
vit dans deux fonctions PURES (`townTallGrassVariant`, `townTallGrassPose`, fermeArt.js), hors de
la closure du rendu — même discipline que `townTreeKind`/`townTreeImg`, juste au-dessus dans le
même fichier :
- **70 % des cases tirent la famille RÉACTIVE** (`grass-tall-rest/bend-l/bend-r`, les trois poses
  peintes de `pliage`) : un vent ambiant cycle les trois lentement, comme le souffle des arbres
  (`TOWN_TALLGRASS_WIND_MS`, même table à quatre pas pour trois images que `TREE_SWAY`). Le
  contact ÉCRASE ce cycle — mais PAS avec l'oscillation du ressort partagé des buissons
  (`bushLeanFormula`) : ce ressort sert un cisaillement CONTINU, où sonner avant de s'arrêter se
  lit comme un rebond ; une pose peinte ne s'interpole pas, donc rejouer la même oscillation en
  swap d'image aurait clignoté entre gauche et droite — l'inverse de « fluide ». On reprend donc
  seulement le SIGNE du dernier contact (`e.dir`) et la fenêtre `TOWN_BUSH_SWAY_FADE_MS`, et on
  relâche par un fondu d'opacité continu (`ctx.globalAlpha`) entre la pose de vent et la pose de
  contact — fluide sans avoir besoin d'interpoler une forme.
- **Les 30 % restants et un sixième de la famille réactive tirent une des cinq silhouettes
  DÉCORATIVES** (`grass-tall-simple/small/big/flat/round` — la dernière est la « variante basse qui
  réagit pas pour l'instant » de la réponse de Guillaume, littéralement le même pixel que la
  touffe de repos réactive, dédupliquée). Zéro répétition de silhouette d'une case à l'autre,
  puisque le choix est un hachage de la case, jamais un tirage.
- **`TOWN_WOOD_GRASS_DENSITY` relevée de 0,65 à 0,92** pour « un sol comblé d'herbes » — voir la
  note à côté de la constante (fermeConstants.js) pour pourquoi ni 1 ni un second champ.

**Vérifié en jeu, écran par écran** (teleport « la passe », marche dans le sous-bois, avant/après
capturées sur le canevas réel) : les cornes ont disparu, les touffes sont visiblement plus denses
et variées, le personnage entre dans une touffe et la voit redessinée devant ses jambes, une
touffe éloignée change lentement de pose (vent) sur deux captures espacées d'1,3 s. **Bancs** :
`next build` **✓ Compiled successfully** (seul l'avertissement préexistant `G_SOIL`),
`verify-collision` **TOUT PASSE** (102 cases `tallGrass`, contre 75 avant — traversées dans les
quatre sens, ralenties ×0,72, aucun mur invisible), `verify-compo` **tous les contrôles passent**,
`verify-syntax` et le bundle esbuild propres (aucun symbole introuvable côté `fermeArt`/`FermeGame`).
Aucune manipulation Supabase nécessaire.

⚠️ **CE QUI N'EST PAS FAIT** : les cinq silhouettes décoratives n'ont pas de pose de flexion (la
réponse de Guillaume dit « pour l'instant ») — le jour où on leur en donne une, le même mécanisme
de fondu s'applique sans rien changer d'autre. Et surtout, per §13 de CLAUDE.md : ce qui précède
prouve que le mécanisme MARCHE (dense, réactif, animé) — seul Guillaume, en y jouant pour de vrai,
peut juger si le résultat est *agréable*.

## Hors-zip 2026-09-19 — LES HERBES HAUTES DU SOUS-BOIS SUD-EST, EN COURBE

**Demande de Guillaume, en prolongement direct des buissons interactifs de la ferme** : *« il faut
que ce soit étendu à des herbes hautes […] je vois la partie sud-est de la map valley town »*, puis
*« dessiner de vraies herbes hautes, denses, arrivant à mi hauteur du perso, et réagissant au
contact du perso. très important que ce soit hyper soigné »*, puis, en cours de dessin, sur le
défaut précis à éviter : *« il faut que les herbes soient courbes, pas des tiges géométriques
nulles […] l'animation doit être fluide. Elles doivent se plier ».*

⚠️⚠️ **DEUX DÉCISIONS DEMANDÉES AVANT DE DESSINER (§2 de CLAUDE.md), ET LES DEUX RECOMMANDATIONS ONT
ÉTÉ SUIVIES** : un vrai découpage avant/arrière (l'herbe recouvre réellement les jambes, pas un
sprite plus grand posé en bloc devant ou derrière) et un rendu procédural (canevas, comme le reste
de la ville) plutôt qu'un import Gemini — la végétation est pourtant citée en exemple au §2, mais le
découpage avant/arrière voulu est bien plus simple à obtenir sur des courbes qu'on dessine
soi-même que sur un bitmap unique.

### Ce qui est réutilisé, et pourquoi rien n'est dupliqué

- **Le champ de densité est celui du bois** (`townWoodDepth`, `TOWN_WOOD_DEPTH`), pas un second
  champ : `TOWN_WOOD_GRASS_DENSITY` (0,65) le rescale, mais c'est le MÊME gradient que celui des
  arbres — sinon on aurait pu dessiner une clairière nue en plein cœur du bois. Le hachage de
  placement est décalé de celui des arbres (`x*41+13` contre `x*13+7`) pour que les deux motifs
  restent indépendants au lieu de toujours tomber ensemble.
- **`addGarden` refuse déjà une case où un arbre vient d'être planté** (`objects[i] !== O_NONE`) :
  aucune garde neuve à écrire pour tenir « pas de buisson sous un arbre » (§4 de CLAUDE.md) — la
  passe d'herbe est simplement posée APRÈS la futaie dans `generateTownWorld` (fermeEngine.js).
- **Le ressort est celui des buissons** (`bushSwayRef`, l'unique table partagée par TOUT décor mou
  de la ville). `bushSpringLean` a été refactorée pour exposer sa formule pure
  (`bushLeanFormula(dir, age, mul, phase)`) sans changer son comportement pour les buissons
  existants ; l'herbe l'appelle par brin avec une dispersion (`mul` 0,7–1,3, `phase` ±90 ms) pour
  que le bouquet se redresse en ondulant plutôt qu'en bloc. **Zéro second ressort.**
- **Le ralentissement et la traversée sont ceux des buissons** : `"tallGrass"` ajouté à
  `TOWN_SOFT_PROPS` suffit — la dérivation `tw.soft` (fermeEngine.js) et le test d'exemption dans
  `blockedTown` (FermeGame.js) ne connaissent que la LISTE, jamais un `kind` en dur.

### Ce qui est nouveau : le tri en avant-plan, et pourquoi un simple `+ε` ne suffisait pas

Le personnage occupe sa case avec un **y continu** (de `pr.y` à `pr.y+1`), donc sa clé de marcheur
balaie tout l'intervalle `[(pr.y+1)·T, (pr.y+2)·T)` selon l'endroit exact où il se tient dans la
case. Un epsilon au sens du pont (deux moitiés ancrées à la même rangée, `TOWN_SORT_EPS`) aurait été
mangé dès qu'il avance vers le sud de la case, et l'herbe serait repassée derrière lui à
mi-traversée. La clé, quand quelqu'un occupe la case **maintenant** (voir plus bas), est donc
poussée jusqu'au bord sud de cet intervalle moins l'epsilon — plus grande que celle de n'importe
quel marcheur encore dans cette case, mais toujours sous la clé naturelle de la rangée suivante,
donc sans jamais recouvrir un décor qui appartient à la case d'après.

⚠️ **« OCCUPÉ MAINTENANT » N'EST PAS « LE RESSORT N'EST PAS ENCORE RETOMBÉ »** : celui-ci reste non
nul jusqu'à 520 ms après le départ (`TOWN_BUSH_SWAY_FADE_MS`) — le lire tel quel aurait affiché
l'herbe devant un personnage déjà reparti. `TOWN_TALLGRASS_OCCUPIED_MS` (120 ms) ne regarde que
l'ÂGE de la dernière pression, qui reste proche de zéro tant que quelqu'un se tient dans la case
(`townBushPress` est appelé chaque image, qu'on marche ou non — hors-zip 2026-09-02, voir plus
haut).

### Deux défauts trouvés EN JEU, pas au banc — et c'est le point de cette livraison

⚠️⚠️⚠️ **PREMIER BROUILLON, INVISIBLE : LA PALETTE SE CONFONDAIT AVEC LE GAZON.** La première
palette (`#2c5a26`/`#3f7a34`/`#5a9c48`) est à moins de dix points de luminance des tons du gazon lui
-même (`townGrassSurface`, BASE `#5e9251`, P1 `#689b58` — fermeArt.js) : exactement la mesure de
couleur muette du §8 de CLAUDE.md, appliquée cette fois à un CONTOUR plutôt qu'à une statistique. Le
brin se fondait dans sa pelouse au lieu de s'en détacher. Trouvé en comparant les deux palettes
après une capture en jeu qui ne montrait RIEN de nouveau à l'endroit exact où 75 touffes venaient
d'être plantées. **Palette reprise plus sombre à la base (`#1e4318`) et plus saturée à la pointe
(`#3f8f2e`/`#6fc247`), cerne opaque (`#12280d`)** — la forme courbe, seule, ne garantissait rien.

⚠️⚠️⚠️ **SECOND BROUILLON, DROIT : LA « COURBE » ÉTAIT UNE DROITE DÉGUISÉE.** Une quadratique dont le
point de contrôle tombe (à peu près) SUR la droite base→pointe rend… une droite. Le premier jet
plaçait ce point à `bend × 0,55` — à moins de 5 % de la droite base-pointe pour les valeurs de
penchant réellement observées — donnant exactement « une tige géométrique nulle », le défaut que
Guillaume venait de nommer par avance. Trouvé en rendant les brins en magenta uni (diagnostic
temporaire, jamais livré) pour éliminer toute ambiguïté de couleur avec le décor existant, puis en
zoomant sur le rendu réel. **`TOWN_TALLGRASS_BOW` (2,4–4,4 px) écarte maintenant le point de
contrôle PERPENDICULAIREMENT à cette droite, indépendamment du penchant** : à penchant nul (aucun
contact), le brin est déjà arqué — une vraie faucille, pas un piquet incliné.

**Vérifié en jeu, écran par écran**, pas seulement au banc : bouquet visible et net à la lisière du
bois (rive de la passe, `x≈167,y≈163`), courbe en faucille confirmée par zoom sur le canevas réel,
et le personnage debout dans une touffe montre l'herbe REDESSINÉE PAR-DESSUS ses jambes tout en
laissant le buste dégagé — l'effet « on marche dedans » demandé, pas une illusion de hauteur seule.
**Bancs** : `next build` **✓ Compiled successfully**, `verify-collision` **TOUT PASSE** (tallGrass
listé explicitement — 75 cases, traversées dans les quatre sens, ralenties ×0,72 comme tout décor
mou, aucun mur invisible), `verify-compo` **tous les contrôles passent** (comptée comme les autres
décors procéduraux, une case). Aucune manipulation Supabase nécessaire.

⚠️ **CE QUI N'EST PAS FAIT** : aucun arrêt du menu dev ne pose directement dans le sous-bois (il a
fallu téléporter à « la passe » puis marcher) — à ajouter le jour où ce coin de carte redemande
d'être regardé souvent. Et surtout, per §13 de CLAUDE.md : ce qui précède prouve que le mécanisme
MARCHE et que rien n'est cassé — seul Guillaume, en y jouant pour de vrai, peut juger si le résultat
est *agréable*, ce qu'aucun banc ne mesure.

## Hors-zip 2026-09-03 — LOT A3 : la cinquième sœur se cache dans les buissons, et on la PISTE

**Une étoile verte, dans un buisson qui remue tout seul.** Demande de Guillaume : *« SIMPLIFIEE, IL
FAUT JUSTE LA CHERCHER. mais avoir des indices sur où elle se trouve »*, puis, sur la forme de ces
indices : *« le buisson bouge tout seul. on peut demander des indices à la reine deux fois (cumulé
entre les joueurs) […] la troisième fois […] "laisser la reine vous guider" : elle nous dirigera
automatiquement de notre position jusqu'en face du buisson qui bouge, par la route »* et *« elle ne
peut aller que de buisson en buisson et pas se téléporter […] on doit voir l'animation de
déplacement ».*

⚠️⚠️⚠️ **CE QUI LA SÉPARE DE LA DISCRÈTE TIENT EN UN MOT, ET C'EST LE MOT DE GUILLAUME : « INDICES ».**
La sixième se REPÈRE à l'œil dans un domaine annoncé (le chevron mène à la place, le bandeau donne
le signalement) ; la cinquième se PISTE — **aucun domaine annoncé, aucun chevron**, et trois sources
de piste qui s'enchaînent. Un second verbe `spot` aurait donné deux fois la même chasse, ce que
l'audit 479 reprochait déjà aux deux petites étoiles (*« le geste était paresseux, pas le texte »*).
D'où un verbe neuf, `track`.

| ce qui la trouve | où ça vit |
|---|---|
| le buisson qu'elle occupe **remue tout seul** | `starGreenSway` (quete.js) + `townBushLean` (FermeGame.js) |
| deux **chaud/froid** demandés à la reine (touche G) | `resolveStarHint`, `starGreenTemp`, `starGreenBearing` |
| au troisième appel, **la reine mène et les pieds suivent** | `starGreenLead` / `starGreenWalking` + le pas ordinaire de la ville |

⚠️⚠️ **ELLE MARCHE, ELLE NE SE TÉLÉPORTE PAS, ET C'EST STRUCTUREL.** La discrète TIRE sa planque à
chaque créneau ; ici on la VOIT partir, donc un tirage indépendant se lirait comme un défaut
d'affichage (« elle a clignoté d'un bout à l'autre de la rue »). `starGreenWalk` REJOUE donc une
marche depuis le début sur une table d'adjacence — bornée à 2 000 pas, sans quoi une sauvegarde
reprise trois jours plus tard ferait tourner la boucle des dizaines de milliers de fois par image.
⚠️ La table d'adjacence vient de `FermeGame.js` (`starGreenBushes`, dérivée de `tw.soft` dans
`TOWN_CORE`, voisinage `STAR_GREEN_HOP` = 9 cases) : **`quete.js` ne connaît toujours pas la carte**,
c'est le même partage que la discrète.

⚠️⚠️⚠️ **DANS SON BUISSON, ON NE DESSINE RIEN.** Plus radical que le « pas de halo » de la discrète :
elle n'a aucun pixel à elle tant qu'elle est couverte. Ce qu'on voit est le FEUILLAGE. Elle n'est
visible que pendant son vol — 1,7 s toutes les 75 s — et **on peut l'attraper en vol** : *« au cas
où le joueur la surprendrait ça pourrait être cool »*.

⚠️⚠️ **LE COMPTE D'INDICES EST PARTAGÉ, PAS LE GUIDAGE.** Deux joueurs qui auraient chacun leurs
deux indices en auraient quatre — la coopération doit AIDER, pas DISPENSER. Le compte vit donc dans
`e.hints` (un dictionnaire de LIEUX, comme `woke` et `dug`) et l'hôte l'arbitre ; le mode « la reine
me mène », lui, reste **local** comme tout `starGuideRef`. L'hôte compte, le client mesure la
température depuis SA position — et compose la phrase dans SA langue.

⚠️ **L'AUTO-MARCHE N'EST QU'UNE PAIRE DE TOUCHES SIMULÉE** : elle écrit `dx`/`dy` et laisse le pas
ORDINAIRE faire le reste (collision, pente du cratère, ralentissement de buisson, envoi de
position). Un déplacement écrit à côté aurait été un second chemin de marche à tenir d'accord avec
le premier — et un pas que l'hôte ne peut pas rejouer. **E l'arrête et la relance** ; la moindre
flèche reprend la main.

**Bancs** : `verify-quete` **745/745** (il fait MARCHER la verte : locality, couverture, cycles, cas
dégénérés, indices partagés, migration), `render-etoile` **186 contrôles** (planche
`tools/out/etoile-verte.png`), `verify-strings` **1 108 clés**, `verify-vallee` **223/223**,
`verify-collision` **TOUT PASSE**, `verify-maire` **119/119**, `verify-scierie` **34/34**,
`next build` **✓ Compiled successfully**. **Aucune manipulation Supabase n'est nécessaire.**
Menu dev : **« 🌿 Queen + hidden one tamed »** apprivoise les deux précédentes et laisse la chasse
entière.

⚠️⚠️ **TROIS MESURES ONT ÉTÉ REFUSÉES PAR LE BANC AVANT D'ÊTRE JUSTES, ET LA DEUXIÈME EST LA LEÇON
DU LOT** : pour prouver qu'elle ne se confond pas avec une étoile ÉTEINTE, la luminance ne dit RIEN
(196 contre 176 — le cœur de l'état éteint est un gris très pâle) ; ce qui les sépare est le vert
FRANC (94 contre 12). *Avant de mesurer, il faut nommer ce qui SÉPARE vraiment les deux cas* (§8 de
`CLAUDE.md`). Les deux autres : un contrôle de bord qui exigeait zéro pixel alors que les SIX sœurs
en posent douze (le halo commun — exiger zéro, c'était rejuger un choix accepté par cinq étoiles à
l'occasion de la sixième), et un seuil de corps calé sur l'orange, dont le cerne clair passe le
filtre quand celui d'un vert foncé tombe dessous.

---

## Hors-zip 2026-09-02 (quinquies) — LOT A2 : la sixième sœur se cache dans Valley Town

**Une étoile orange, un mini chapeau, des lunettes de soleil, et personne à qui elle ressemble.**
Demande de Guillaume : *« elle se cache entre les pnj, tranquillement, parfois sur un banc, parfois
circulant normalement : elle sera entre la place centrale, et le parc, elle pourra se mouvoir dans
cet espace seulement. »* La reine annonce son existence ; on la démasque en pressant E.

**C'est la première CHASSE de la ville** — pas un lieu qu'on atteint, quelqu'un qu'on repère. Trois
choses la protègent, et elles disent toutes la même : *on ne doit pas pouvoir la trouver sans
chercher.*

1. ⚠️⚠️ **LE CHEVRON MÈNE À LA PLACE, PAS À ELLE** (`shyPlaza`, dérivé de `TOWN_PLAZA`). Posé sur sa
   tête, il ne resterait qu'à marcher jusqu'à une flèche.
2. ⚠️⚠️⚠️ **ELLE N'A PAS DE HALO.** Les quatre autres compagnes se peignent avec deux couronnes
   lumineuses (`drawStarWisp`) ; posée comme elles, celle-ci se verrait à trente cases. D'où une
   fonction de dessin à part (`drawStarShyHidden`) — et c'est aussi ce qui rend son chapeau
   *nécessaire* : sans lueur, il faut bien quelque chose qui la distingue quand on la trouve.
3. ⚠️ **LA PORTÉE DE L'INVITE EST COURTE (1,6 case).** Généreuse, elle la signalerait en passant.

⚠️⚠️ **SES PLANQUES SONT CELLES DES RÉSIDENTS** : `starShySpots` filtre `E.townSpots(tw)` sur la
boîte qui va de `TOWN_PLAZA` à `TOWN_PARK` — **dérivée des deux rectangles**, jamais quatre nombres
écrits à la main (§8). C'est ce qui garantit qu'elle se cache là où un PNJ pourrait vraiment se
tenir : un banc dont le point d'assise tombe dans le lac n'est pas un endroit (leçon du 428), et une
planque inatteignable serait une chasse qu'on ne peut pas gagner. Elle s'y **assied** une fois sur
trois, et seulement si la planque est un vrai banc.

⚠️⚠️ **SA POSITION NE VOYAGE PAS SUR LE RÉSEAU.** Une pure fonction du temps partagé
(`starShySlot`, comptée depuis `e.townFall` — une date de l'HÔTE déjà diffusée), exactement comme le
jour de marché, le service de Carla, le cours du marché et les élections. Le choix passe par un
**haché**, pas par `slot % n` : un modulo la ferait tourner en rond, toujours dans le même ordre, et
un joueur qui a fait la quête une fois saurait où regarder.

⚠️ **SON RANG DE TRI EST CELUI D'UN PNJ** (`(y + 1) * T`, sans epsilon) : c'est ce qui la fait passer
devant et derrière les résidents comme l'une d'eux. Un epsilon l'aurait sortie du lot — donc trahie
— sans que rien ne le dise.

⚠️⚠️ **ELLE FERME LE CHAPITRE 2, DERRIÈRE LA REINE**, parce que le seuil de la septième sœur est
« reine apprivoisée ET six étoiles trouvées ». La clé `engineer` a donc gagné un `!missing.length` :
elle passe avant tout le reste (c'est la voix de l'étoile qui conseille la mairie), donc **dès que
la reine sortait, elle prenait la parole pour toujours** et la discrète n'aurait jamais eu une
ligne de bandeau. *Un objectif qu'on ne peut pas lire est un objectif qui n'existe pas* (444).

⚠️ **ET ELLE SE DIT AU CHAT**, exception motivée à la règle « un geste privé ne s'annonce pas » :
sa planque disparaît de la ville pour TOUT LE MONDE quand elle est démasquée. Sans cette ligne, un
joueur continuerait de fouiller la place en cherchant quelqu'un que son coéquipier vient de trouver.

**Bancs** : `verify-quete` **694/694**, `render-etoile` **180 contrôles** (planche
`tools/out/etoile-discrete.png`), `verify-strings` **1 108 clés**, `verify-vallee` **223/223**,
`verify-collision` **TOUT PASSE**, `next build` **✓ Compiled successfully**. **Aucune manipulation
Supabase n'est nécessaire.** Menu dev : **« 🕶️ Queen tamed »** apprivoise la reine et laisse la
chasse entière.

---

## Hors-zip 2026-09-02 (quater) — LOT A : la reine se nourrit, puis se réveille au rythme

**Le cratère de Valley Town avait UN geste ; il en a TROIS.** Demande de Guillaume (master prompt
détaillé en tête de `QUETE.md`, sept questions posées et tranchées avant d'écrire une ligne) : la
reine ne se prend plus en lui tournant le dos. On la **nourrit** de 80 lumières bleues rapportées
de la course de fuite, on la **réveille** au rythme, et le dos-à-dos déjà écrit devient la
conclusion.

**L'échelle du chapitre 2, telle qu'un joueur la monte maintenant** — et chaque barreau a sa
propre phrase de bandeau, sa propre invite et sa propre voix d'étoile, parce qu'ils demandent
trois gestes différents :

| barreau | bandeau | ce qu'il faut faire |
|---|---|---|
| le trou fume | `craterHot` | attendre 3 min |
| à jeun | `craterFeed` | courir la course de fuite (⚠️ **pas d'adresse de chevron** : ce n'est pas un lieu de la carte) |
| lumières en poche | `craterFeedPay` | E au bord du cratère |
| nourrie, endormie | `craterWake` | E, puis huit battements au rythme |
| réveillée | `crater` / `craterAlone` | le dos-à-dos, inchangé |

⚠️⚠️ **LE DÉFAUT QU'IL FALLAIT ÉVITER, ET IL A DÛ ÊTRE CORRIGÉ EN TROIS ENDROITS À LA FOIS** : une
clé qui avait l'air homogène cesse de l'être le jour où le geste sous elle se dédouble — c'est le
475, le 478 et le 479, trois fois le même. Ici `crater` disait « un à chaque bord, dos à dos » à
quelqu'un à qui il manquait 80 lumières, `craterAlone` l'envoyait planter un épouvantail (donc en
dépenser un) deux étapes trop tôt, et le toast `lightGiven` disait « maintenant, tourne-toi » —
vrai pour la petite bleue, **faux pour la reine**, qui a encore un réveil devant elle.

⚠️⚠️⚠️ **ET UNE GARDE CÔTÉ CLIENT QUI N'EST PAS UNE CEINTURE DE PLUS.** L'hôte refuse déjà la tenue
tant que la reine n'est pas nourrie et réveillée (`unlit`/`asleep`, silencieux). Mais sans la même
garde dans `starCalmSelf`, le client aurait continué d'envoyer, `starCalmT0Ref` serait parti, et
**la jauge se serait remplie jusqu'à 100 % sans que rien n'arrive** — c'est-à-dire le blocage du
458 mot pour mot, « une barre qui promet et ment ». *La règle tient toujours : c'est la MÊME
fonction qui remplit la jauge et qui envoie, sinon les deux divergent.*

⚠️ **LA ZONE N'EST PLUS ÉCRITE EN DUR DANS L'ARBITRE.** `starLight` testait `req.pz === "farm"` :
les cinq impacts sont à la ferme. La reine, elle, est à Valley Town — le test figé aurait refusé
son offrande **en silence**, et le joueur aurait payé du regard. La zone attendue vient maintenant
de la table des lieux (`STAR_SITE[id].zone`), seule source de « où est cette étoile ». C'est le
piège des deux cartes (§4 de `CLAUDE.md`) attrapé avant d'être payé.

**Le réveil lui-même — sa mécanique, ses six nombres, ce qu'il ne faut pas défaire — est décrit au
§2 bis de `QUETE.md`**, qui fait autorité : il n'est pas recopié ici.

**Bancs** : `verify-quete` **673/673** (il JOUE le réveil : martèlement à 8/12/20 appuis/s → 0 ou 1
battement en 30 s ; jeu parfait 5,7 s ; joueur qui rate un battement sur trois 8,4 s et gagne
quand même), `render-etoile` **171 contrôles** (dont dix neufs sur l'anneau, planche
`tools/out/etoile-reveil.png`), `verify-strings` **1 108 clés appariées**, `verify-vallee`
**223/223**, `verify-collision` **TOUT PASSE**, `verify-maire` **119/119**, `verify-scierie`
**34/34**, `next build` **✓ Compiled successfully**. Aucune manipulation Supabase n'est nécessaire :
`e.woke` voyage dans le `apply` qui partait déjà, et `migrateStar` le fait traverser une
sauvegarde d'avant ce lot (où la reine est simplement endormie — le bon comportement).

**Menu développeur** : un bouton **« 👑 The queen »** de plus. Il fait tomber le météore, antidate
le refroidissement et remplit le flux de lumière — et **il ne saute ni l'offrande, ni le réveil, ni
la posture**, qui sont les trois seules choses de ce lot qui méritent d'être regardées. Sans lui,
juger le réveil coûterait une course de Temple Run et trois minutes d'attente **par essai**.

---

## Hors-zip 2026-09-02 (ter) — le semis de buis dans toute Valley Town

**Demande de Guillaume : davantage de buis (les buissons qui plient au passage, livrés plus tôt
le même jour — voir §4 de `CLAUDE.md`) à plusieurs endroits de Valley Town et de la ferme,
dispersés largement.** Tranché avec lui avant d'écrire : VT d'abord (le mécanisme existait déjà,
vérifié) ; VF (la ferme) reste une livraison séparée, parce qu'elle n'a AUCUN équivalent du
mécanisme (collision différente, pas de frisson, aucun banc qui regarde son rendu — §10 de
`CLAUDE.md`) et mélangerait deux changements visuels dans la même livraison (décision du 424).

**Ce qui a été ajouté** : une passe de semis dans `generateTownWorld` (`fermeEngine.js`), en
TOUTE DERNIÈRE position — après que toutes les autres passes ont consommé leurs tirages de
`rnd()`, donc sans décaler un seul décor déjà posé. Elle réutilise `addGarden` (sécurité déjà
écrite : herbe/pelouse, jamais de solide, de haie, ni le corps d'un décor voisin) sur six des sept
espèces de `TOWN_SOFT_PROPS` — `reedTuft` reste exclu, c'est un roseau, il n'a de sens qu'au bord
de l'eau, déjà semé là par la rive sauvage.

⚠️⚠️ **LA DENSITÉ A ÉTÉ RÉGLÉE À L'ŒIL, PAS AU PREMIER JET.** Un essai à 6 % des cases d'herbe
éligibles (rendu hors du jeu, voir plus bas) carrelait la pelouse — une ville qui a l'air d'un
pré à l'abandon, l'inverse de « plusieurs endroits ». Ramené à 1 %, la même image montre une
ville qui verdit par endroits sans jamais faire jungle : 283 cases molles au lieu de 28
au départ, soit dix fois plus, réparties sur toute la carte. Le nombre exact est un réglage, pas
une conception — il se retouche en changeant une seule constante (`TOWN_SCATTER_DENSITY`,
`fermeEngine.js`).

⚠️⚠️ **VÉRIFIÉ EN L'IMAGINANT DANS LE JEU, PAS SEULEMENT AU BANC** : un rendu hors du jeu (canevas
sans navigateur, `tools/lib-canvas.mjs`, en rejouant EXACTEMENT le chemin de dessin de
`FermeGame.js` — mêmes clés de sprite, même ancrage au pied) d'un pâté de maisons ordinaire et
d'une vue large de la ville a servi à choisir la densité avant de la livrer. Pas de sprite neuf :
les six espèces existaient déjà et avaient déjà été jugées à l'écran ailleurs (place, quai, pont) —
seule leur RÉPARTITION est neuve, donc rien de nouveau à faire regarder par Guillaume sur le
dessin lui-même, seulement sur la densité d'ensemble.

⚠️⚠️⚠️ **DENSIFIER LE SEMIS A TROUVÉ DEUX DÉFAUTS QUE 28 BUISSONS NE POUVAIENT JAMAIS RENCONTRER
PAR HASARD — `verify-collision` EST TOMBÉ DEUX FOIS AVANT DE PASSER.**
1. **Un couloir d'approche peut grimper un dénivelé SANS toucher le buisson lui-même.**
   `verify-collision` marche trois cases avant de mesurer une approche ; un buisson planté à trois
   cases d'une marche ou d'un à-pic faisait grimper ce couloir d'un coup, et la marche échouait
   avant même d'atteindre le buisson — qui, lui, se traverse très bien. Corrigé en exigeant un
   relief plat sur trois cases dans les quatre directions autour de chaque candidat
   (`flatAround`, `fermeEngine.js`).
2. **Le classificateur « mur de bâtiment » du banc ne savait pas qu'un buisson est `solid` sans
   être un mur.** `isBuilding` ne testait que `solid && !hedge && !eau` — vrai pour un vrai mur,
   vrai aussi pour un buisson (c'est ce qui le rend explicable). À 28 buissons sur toute la carte,
   le banc n'en tirait jamais un par hasard ; densifié, il en tirait, mesurait qu'on le traverse,
   et lisait ça comme « le mur laisse passer ». Ce n'était jamais un mur — c'est la définition qui
   ne distinguait pas les deux. Corrigé en excluant `tw.soft` de `isBuilding`
   (`tools/verify-collision.mjs`) : un correctif du BANC, pas du jeu, et daté comme tel dans le
   commentaire.

Aussi exclus du semis, pour les mêmes raisons que le contrôle du banc les explique déjà : la
bande des rails (`TOWN_RAIL_X`) et l'emprise des cinq façades civiles (église, mairie, tribunal,
boutique, salon) — un rectangle qui déborde parfois du solide réel (marge de courette).

**Vérifié** : `verify-collision` **TOUT PASSE** (30 contrôles, dont les deux nouveaux ci-dessus),
`verify-vallee` **223/223**, `next build` **✓ Compiled successfully**.

## Hors-zip 2026-09-02 (suite) — l'hôtel de ville en PNG confirmé, sa porte corrigée, le bloc d'escalier recoloré

**L'hôtel de ville en PNG (pipeline C) est confirmé comme un keeper.** Livré plus tôt le même
jour (voir plus bas dans ce fichier historique pour le détail du pipeline en deux calques,
`townhall-day.png`/`townhall-glow.png`), Guillaume a rejoué la scène et donné son accord —
formulé en passant, en approuvant un autre chantier : *« nous referons le tribunal comme nous
avons refait le Town hall »*. Le pipeline (photo Gemini détourée à la main, deux calques
day/glow, `bitmapAssets.js`, ombre dirigée propre au bâtiment, horloge vivante) reste donc la
voie pour les prochains bâtiments détaillés ; `townHall2Sprite` (l'ancien canevas procédural,
gardé en réserve dans `fermeArt.js` sans appelant) peut être retiré au prochain passage.

⚠️⚠️ **BUG TROUVÉ EN JOUANT : LE E DU PERRON S'ACTIVAIT DEPUIS LE PARVIS, PAS DEPUIS LA PORTE.**
`nearCivicDoor` (FermeGame.js) place la porte à `b.y + b.h + 0.5` — juste, tant que toute
l'emprise du bâtiment est solide. L'hôtel de ville est le seul des trois monuments à avoir un
perron traversable (`C.TOWN_HALL_STEP_ROWS`) : la formule posait donc sa zone d'activation une
case trop au SUD, dans le vide du parvis où le joueur peut encore reculer, au lieu de la caler
sur la marche où il s'arrête réellement. Corrigé en retirant `stepRows` de `b.y + b.h` pour ce
seul bâtiment (`b === C.TOWN_HALL`) ; les deux autres monuments, sans perron traversable, ne
changent pas. *Un point d'interaction calé sur l'emprise entière ment dès qu'une case de cette
emprise devient traversable — même piège que la clé de tri du perron, plus haut dans ce
fichier, sous une autre forme.*

⚠️⚠️⚠️ **LE BLOC D'ESCALIER SOUS LE TRIBUNAL — DEUX PASSES DANS LA MÊME SESSION, ET LA PREMIÈRE
ÉTAIT FAUSSE SUR LES DEUX POINTS.** Guillaume avait vu, capture à l'appui : « un gros problème de
cohérence colorimétrique » et « les collisions sont absolument à revoir ». Une première passe a
conclu « collision saine, seule la couleur est en cause » et livré un premier correctif de
teinte. **Guillaume a rejoué et corrigé les deux jugements :** « toujours un problème majeur de
couleur […] on dirait qu'il y a un filtre » et, à l'écran, un exemple précis de collision fautive
(« bloqué avant d'entrer en contact avec les rambardes », un poteau qu'« une vision en
perspective » dit dégagé alors qu'il bloque). *Un banc qui teste SI un mur bloque ne dit rien de
SI ce mur bloque au bon endroit — c'est le trou méthodologique qui a laissé passer le poteau ci-dessous.*

**La couleur — pourquoi le premier correctif ressemblait à un filtre, et ce qui le remplace.**
Deux fautes empilées, aucune vue avant que le résultat ne soit montré :
1. `matchStoneToTownDallage` était calibré sur la sortie de `liftShadowFloor` (déjà remontée), pas
   sur la photo brute — deux relevés de luminance COMPOSÉS plutôt qu'un seul mesuré. Résultat
   mesuré après coup : plus un seul pixel affiché sous L≈100, toute la plage 0-250 du brut
   écrasée dans une bande 100-250. C'est la définition d'un voile qui aplatit tout.
2. Le mélange de 35 % vers le gris (pour faire baisser la saturation à 6,9 %, proche du dallage à
   5,9 %) était lui-même une désaturation UNIFORME sur toute l'image — la définition d'un filtre,
   quelle que soit la force du mélange. Comparé à l'œil sur plusieurs valeurs (0 %, 15 %, 30 %),
   le rendu ne changeait presque pas : la richesse de couleur d'une vraie photo (mousse, usure,
   mortier chaud, 16,3 % de saturation contre 5,9 % au dallage) n'était pas ce qui jurait.
   **`liftShadowFloor` est retirée** (son rôle est repris entièrement par le correctif ci-dessous)
   et `matchStoneToTownDallage` ne fait plus qu'UN geste, calibré sur le bitmap BRUT
   (`townCourtStairBlockRaw`) : une affine sur la luminance de chaque pixel — `L' =
   (L−109,9)×(33,0/46,0)+163,1` — appliquée en échelle sur les trois canaux, sans aucune
   désaturation. Mesuré après : luminance recalée pile sur celle du dallage (163,1 contre 163,1),
   saturation laissée à 16,3 %, et à l'écran le bloc se lit comme la même pierre que le parvis,
   plus détaillée, pas comme une photo qu'on aurait passée au filtre.

**La collision — le vrai défaut, trouvé en superposant l'emprise au bitmap affiché.** Guillaume
avait raison deux fois :
1. **Le poteau est de la volée haute était peint à x≈140, sa collision posée à x=141** — un plein
   tile à côté, qui ne couvrait donc que du pavé vide (« on dirait qu'on est bloqué sans raison
   visible »). Seule la paire de poteaux de la volée basse avait reçu, au 467, la correction d'une
   case déjà appliquée à leur volée ; celle de la volée haute ne l'a jamais eue.
2. **Le socle sculpté des deux poteaux de la volée haute déborde d'une rangée sous leur emprise**
   (`h` valait 3, rangées 27-29 ; le socle peint continue visiblement en rangée 30, le palier) —
   d'où « on marche sur le mur ». `TOWN_RAILS` (fermeConstants.js) corrige les deux : le poteau
   est recalé sur `x: 140`, et `h` passe à 4 pour les deux poteaux de cette volée. Le palier reste
   ouvert sur 13 de ses 15 cases, la traversée est-ouest n'en souffre pas.
   ⚠️ Le point de passage codé en dur dans `render-escaliers.mjs` (§5, le trajet témoin qui monte
   et descend chaque marche) traversait l'ancien poteau à `[140, 30]` : il devient `[141, 30]`,
   la colonne désormais libre.

⚠️⚠️ **UN CONTRÔLE DE DÉTOURAGE S'EST RÉVÉLÉ MESURER LA MAUVAISE IMAGE**, leçon inchangée par la
reprise ci-dessus : `render-escaliers.mjs` vérifiait l'absence de gris résiduel de matting sur
l'image AFFICHÉE, qu'un réglage de teinte peut légitimement pousser dans la plage surveillée. Il
lit désormais `townCourtStairBlockRaw` (même décodage, jamais retouché) pour cette seule
question : le détourage est une propriété de la DÉCOUPE, jamais du réglage cosmétique qui vient
après. **Et ce même bitmap brut sert maintenant à un second banc** : `courtStairIronRailLayer`
(la rambarde en fer forgé qui passe devant le joueur) découpait sa silhouette par un seuil de
luminance mesuré sur l'image AFFICHÉE — calibré une fois pour une teinte, il s'est rompu à la
teinte suivante : la première passe de recolorage a poussé toute la bande au-dessus du seuil,
rambarde à **0 % opaque**, invisible en jeu, sans qu'aucun banc ne le voie. Elle lit maintenant le
seuil sur le bitmap BRUT (où le partage clair/sombre est une propriété stable du découpage) et
pioche la couleur affichée dans le bloc corrigé. `render-escaliers` a gagné un contrôle qui
l'exige : entre 20 % et 80 % de la bande doit rester opaque.
`render-escaliers` **35/35** (deux contrôles sur la couleur, un sur la rambarde), `verify-collision`
**TOUT PASSE**, `verify-vallee` **223/223**, `next build` **✓ Compiled successfully**. Vérifié en
jeu, dans le navigateur, en superposant l'emprise de chaque poteau au bitmap affiché avant de
conclure — pas en approchant seulement pour voir si ça bloque.

⚠️⚠️⚠️ **L'ÉCHELLE DES TROIS MONUMENTS CIVILS EST CORRIGÉE, +10 %, VISUEL SEUL.** Guillaume, en
jouant : mairie/église/tribunal paraissaient chétifs à côté du personnage et du petit mobilier.
Mesures de marge prises avant d'agir (mairie N22/S15/O39/E39, église N39/S22/O6/E39, tribunal
N14/S6/O5/E4 cases — le tribunal est le plus contraint des trois) ; sa réponse a tranché court :
« +10 pour les bâtiments officiels (pas maisons) […] assure-toi que ça ne crée aucun problème
visuel, ni de bug pour l'entrée, ou de collision ».
⚠️ **LE GROSSISSEMENT NE TOUCHE QUE CE QUI SE PEINT, JAMAIS L'EMPRISE.** `b.x/b.y/b.w/b.h` — donc
la collision (fermeEngine.js), `nearCivicDoor` (l'invite ET la touche E, voir plus haut dans ce
même fichier) et la clé de tri (`by`/`sortY`, lues AVANT le transform) — ne bougent pas d'un bit.
Seul ce qui se dessine à l'intérieur d'un `ctx.save()/scale(1.1,1.1)/restore()` grandit, ancré
sur le même point de contact au sol (`cx2, by`) : le bâtiment pousse vers le haut et s'élargit
symétriquement, il ne glisse pas et ne mange pas la case voisine.
`drawCivic` (FermeGame.js, mairie exclue — elle a sa propre fonction) reçoit un quatrième
paramètre `scale`, à 1 par défaut : `drawCivic(C.TOWN_CHURCH, …, 1.1)` et
`drawCivic(C.TOWN_COURT, …, 1.1)`, mais PAS les deux commerces (`TOWN_BOUTIQUE`/`TOWN_SALON`,
scale 1 implicite — Guillaume a dit « pas maisons », les boutiques n'en sont pas plus). Même
transform, écrite en propre, dans `drawTownHallBitmap` (la mairie est un bitmap PNG, un chemin de
dessin différent) : jour, lueur nocturne, ombre portée et horloge vivante en héritent tous les
quatre puisqu'ils dessinent dans le même repère transformé — aucun n'a eu besoin d'être recalculé
séparément.
⚠️ **VÉRIFIÉ EN JEU, LES TROIS**, pas supposé : à chaque porte, l'invite apparaît exactement là où
elle apparaissait avant (même case), **E** ouvre bien l'intérieur, aucun chevauchement visuel avec
un décor voisin (cimetière de l'église, bloc d'escalier du tribunal, arbres). `verify-vallee`
**223/223**, `verify-collision` **TOUT PASSE**, `verify-compo` vert, `render-escaliers` **35/35**,
`next build` **✓ Compiled successfully** — aucun de ces bancs ne pouvait à lui seul garantir
l'absence de bug visuel puisque le changement est purement graphique ; c'est la séance en
navigateur, aux trois portes, qui a tranché.

## Hors-zip 2026-09-02 — la végétation basse se traverse, et le maire a cinq corps

**Vingt-huit cases de végétation ne bloquent plus.** Buisson d'or, touffe fleurie,
lavande, arbuste, herbes, roseaux et buis taillé (`C.TOWN_SOFT_PROPS`) se
traversent maintenant à pied, par le joueur, par ses camarades et par les
résidents. Le critère n'est pas la taille, c'est **ce qui plie** : les bacs de
roses, les jardinières, les pots et les bonsaïs restent solides — ce sont des
contenants — et les haies restent des murs, puisque leur passage est l'allée.

`solid` n'a pas changé d'un bit. Le générateur le consulte une quarantaine de
fois pour décider où poser l'arbre ou la dalle suivante : lui retirer les
buissons aurait décalé tous les tirages qui suivent et changé la carte entière
pour un correctif de collision. Une couche **`soft`** est donc *dérivée* de la
liste des props à la toute fin de `generateTownWorld` — un seul point de vérité
plutôt que les six sites qui posent du décor — et seules deux lectures la
consultent : `blockedTown` (le jeu) et `townNav` (le moteur, donc le pathfinder
des résidents). La carte sort au bit près celle d'hier.

Traverser **coûte** : `C.TOWN_BUSH_SLOW = 0,72` multiplie la vitesse tant que la
case sous les pieds est molle. Mesuré en jeu : **3,744 contre 5,174 tuiles/s**,
soit ×0,724. Et le feuillage **se couche** : un cisaillement ancré au pied du
sprite (la base ne bouge pas d'un pixel, donc l'ombre dessinée dans le sprite
reste où elle est), du côté où l'on est passé, tant que quelqu'un est dedans ; il
se redresse en oscillant quand on sort. Rien n'a été ajouté au réseau — le
frisson se déduit des positions qui circulent déjà.

`verify-collision` gagne six contrôles : il approche chaque case molle **par les
quatre côtés à la vitesse du jeu** et exige qu'on ressorte de l'autre côté (92
approches mesurées), il refuse qu'une case molle soit expliquée par autre chose
que son buisson, et il tombe si un nom de `TOWN_SOFT_PROPS` ne désigne plus aucun
décor de la carte. `verify-vallee` a dû apprendre la même règle : il a annoncé
« bloqué en (137.2,154.1) » sur quatre trajets parfaitement valides tant qu'il
gardait l'ancienne.

**Le maire mesurait 1,90 m avec une tête de 25 cm de large.** Mesuré avant de
toucher à quoi que ce soit : 6,7 têtes de stature au lieu de 7,5, et une tête à
47 % de la carrure quand un humain est à 34 % — le diagnostic de Tristan, en
pire, et un crâne quasi cubique. Le corps est désormais **dérivé d'une stature**
(six étages en fraction qui somment à 1), et `MAYOR_LOOKS` en décline **cinq
silhouettes**, dont **trois femmes** : Odile Vasseur, Séverine Bonnefoy et Ninon
Delaunay portaient un prénom féminin depuis le 480 sans que rien, ni le corps ni
les didascalies, ne le dise. Le texte se décline par une surcharge éparse (82
phrases sur 192) ; ce qu'elles disent ne change pas, seules changent les
tournures qui les désignent.

Trois réglages de mise en scène ont suivi le rétrécissement, et les trois se
voient seulement en jouant : le tampon du bureau était **hors de portée** du plus
petit bras (la cinématique inverse borne en silence, la main s'arrêtait à 9 cm de
l'objet), la hanche assise est remontée de 0,50 à 0,58 parce qu'une épaule à 1,02
devant un plateau à 0,79 tenait la maire **en croix**, et la visée de la caméra a
suivi pour que la bulle cesse de recouvrir la plaque de son nom.

Aucun état partagé, aucun message réseau, aucune migration, aucune manipulation
Supabase.

## Hors-zip 2026-08-26 — les libellés de porte restent devant le décor

Les noms de salle du tribunal, de la mairie et de l'église ne sont plus peints
avec les chambranles, avant le mobilier : ils passent dans la dernière couche du
monde, après les meubles, les PNJ, les joueurs et la vignette. Un comptoir, une
plante ou un personnage ne peut donc plus masquer le texte qu'il accompagne.

Le survol ne demande plus de viser l'unique colonne exacte de l'ouverture. La
zone sensible déborde de **0,85 case sur les quatre côtés** et, si deux marges se
touchent, choisit la porte la plus proche plutôt que la première de la table.
Cette géométrie est une fonction pure partagée avec `verify-vallee`; la planche
`render-mairie` peint elle aussi sa plaque témoin après le décor. Vérifié dans le
navigateur au guichet d'accueil, y compris avec le pointeur placé sur la marge.
Aucun état partagé, message réseau, migration ou manipulation Supabase.

## 467 — L'escalier détouré est un seul bloc, conforme à la composition

`refs/ESCALIERDETOURE.jpg` est l'autorité visuelle donnée par Guillaume, elle-même
calée sur `refs/Compo à respecter.jpg`. `tools/import-escaliers-assets.mjs` la
ramène mécaniquement de 1072×992 à ses pixels natifs 268×248 et l'encode sans
quantification dans `plancheEscaliers.js`. Le jeu fait **un seul appel de dessin** :
murs, marches, rambardes, colonnes, ferronnerie et pot ne sont plus découpés ni
recomposés.

Le gris de détourage est retiré par composantes connexes : treize aplats, soit
12 196 pixels transparents. Les gris légitimes de la pierre restent intacts. Le
sol, les rues et les haies existants de Valley Town apparaissent donc dans les
jours du bloc. Cinq arbres dont le feuillage repassait devant ses pixels opaques
ont été retirés de cette seule emprise, de même que l'ancien panneau et les
anciens accessoires concurrents ; aucun élément ne dépasse plus du montage.

La physique est indépendante du bitmap. La volée basse occupe 8×6 cases, dont
6 praticables entre les rampes ; la haute 6×3, dont 4 praticables. Le palier
reste à 0,60 et les marches parcourent la suite d'altitudes
0,00 → 0,09 → 0,17 → 0,26 → 0,34 → 0,43 → 0,51 → 0,60 → 0,70 → 0,80 → 0,90 → 1,00,
toujours sous `TOWN_STEP_MAX`. Les rambardes et le pot ont leurs rectangles
solides, sans porter d'altitude. La descente des deux volées puis la remontée
complète ont été jouées dans le navigateur. `render-escaliers` passe **35/35**,
`verify-vallee` **205/205**, et `verify-compo` est vert.

## 463 — Les étoiles apprivoisées restent avec les joueurs ; la reine mène

Une étoile trouvée ne disparaît plus du cratère pour ne laisser qu'une pastille :
elle rejoint immédiatement son joueur. Les petites bleue et rose forment avec
la reine une constellation lisible autour du fermier, sur les trois cartes et
même après la fin de la quête. La reine jaune est nettement la plus grande ;
elle seule quitte la formation quand le joueur demande le guide avec G. Les
familiers ordinaires ne guident plus.

Le test solo a été rejoué dans le navigateur pendant la vraie minute : jauge,
verdict hôte, retrait de l'étoile du cratère puis suivi visible. La formation
complète et la reine en tête ont également été jugées dans la ferme. L'impact
des petits fragments a été repris après cette inspection : plus de cerceau
lumineux régulier, mais une compression brève, de la terre rompue, des mottes
qui gardent leur trajectoire, de la poussière et des braises au même gros pixel
que le décor.

## 462 — La ferme reçoit cinq fragments ; Valley Town garde le vrai météore

Le chapitre du bateau ne téléporte plus son enjeu en ville ni n'ordonne d'y
partir. Cinq impacts ouvrent l'enquête sur la ferme : le premier est vu seul,
deux autres tombent coup sur coup après un retour de dix secondes au fermier,
puis deux tremblements rappellent les sites encore à trouver. Deux cratères sont
désormais à l'est de la rivière. Ils ne recouvrent ni bâtiments, ni cultures, ni
sols labourés ; arbres et rochers peuvent être soufflés au contact.

Le vrai météore de Valley Town est un événement séparé. Une fois les cinq sites
fermés, le guide mentionne seulement une mission en ville. Deux minutes de jeu
actif sur place — sans panneau bloquant, sans menu développeur et avec une entrée
récente — déclenchent la boule de feu, le gros cratère et l'étoile reine. La
jauge d'apprivoisement ne peut plus finir sur un refus réseau silencieux : sa
pose finale voyage atomiquement jusqu'à l'hôte.

Ce fichier est **l'autorité** sur la seconde carte du jeu et sur ses habitants. Il a été
extrait de `CLAUDE.md` §6 au zip 428, sur l'ordre laissé par le §14.2 du 427 et sur le modèle
exact de `public/candyluge/README.md` : un chapitre qui grossit à chaque zip n'a rien à faire
dans le fichier qu'on relit **avant de travailler sur autre chose**. `CLAUDE.md` n'en garde
qu'un paragraphe d'orientation, et les pièges qui valent pour tout le projet restent en §4.

**Ce qui n'est PAS fait, avant le reste :**
- aucun service du tribunal ne fonctionne (le bâtiment le DIT, voir plus bas) ;
- le salon de coiffure n'a ni coiffeur ni mécanique — la décision manque, pas le code ;
- **aucun PNJ n'habite la ville à demeure.** Les résidents la VISITENT depuis la ferme ;
- pas d'intérieur de maison ;
- **dix-neuf blocs de 28×28 sont de la prairie non aménagée, et deux sont du bois** (mesuré par
  `verify-vallee`, qui compte les trois catégories séparément depuis le 440 ; vingt au 428, avant
  que le bois du sud-est ne devienne sa propre catégorie). Le sud-est surtout. Ce n'est pas un
  oubli, c'est une question ouverte : voir `CLAUDE.md` §13 ;
- **les commissions et les rendez-vous datés ne sont toujours pas construits** (décidés au
  428). Le marché, lui, est livré au 430 — et il porte déjà la graine du troisième : le
  **jour de marché** hebdomadaire est un rendez-vous daté, dérivé du calendrier ;
- **les MAISONS n'ont pas été retouchées** alors que Guillaume les a nommées dans sa revue du
  429. Leur échelle est juste (×3,48) et le défaut est de CONTENU, pas de dessin : **dix façades
  pour vingt-sept parcelles**, donc des jumelles côte à côte. Le corriger demande des décisions,
  pas des pixels. *(Le lac, lui, a reçu son dessin au 435 et sa profondeur au 436 ; il lui
  manque encore sa GÉOMÉTRIE — voir §18.)*
- **rien à FAIRE au bord de l'eau, sauf embarquer.** Depuis le 2026-08-31 on monte dans le
  navire achevé et on le pilote au clavier (§33) — mais ni pêche ni canard, et l'étang du parc
  reste un but de promenade. C'est la même question ouverte que les blocs de prairie ;
- **le bois du sud-est (440) est vide lui aussi, et délibérément** : aucun endroit de vie, aucun
  résident n'y va. Demande de Guillaume — « pas une zone très fréquentée, un peu sauvage » ;

---

## 0 bis. ZIP 433 — LE TAXI ROULAIT DE TRAVERS, LA MAIRIE PENCHAIT, ET LA PLACE A DES PIGEONS

Trois demandes de Guillaume dans la même passe, et les deux premières sont la
**même famille de défaut** : quelque chose de régulier, posé de travers par
rapport à ce à quoi il se rapporte. C'est la leçon du 431 (la rangée d'étals, la
colonnade du tribunal), payée deux fois de plus.

### a. « Le taxi a une trajectoire stupide, il prend des virages plus que nécessaire »

⚠️⚠️ **LA CAUSE ÉTAIT DANS `townRoadCenter`, C'EST-À-DIRE DANS LE CORRECTIF DU
432.** Pour rouler au milieu de la chaussée, on sonde perpendiculairement au sens
de marche jusqu'aux deux bords du pavé et on repose le point au milieu. Mais une
sonde perpendiculaire **ne sait pas distinguer la chaussée de la bouche d'une rue
transversale** : à chaque amorce de rue latérale, elle comptait les deux cases de
l'avenue PLUS les trois du départ de la petite rue, concluait « cinq cases de
large ici » et posait le point un cran et demi plus haut. **Le taxi montait donc
dans la bouche de CHAQUE rue latérale avant de redescendre.**

⚠️ **LA PARADE EST DANS LA DÉFINITION, PAS DANS UN SEUIL : la chaussée est la
largeur qui PERSISTE le long de la marche.** On sonde sur un gabarit de ±3 cases
dans le sens du déplacement et on retient la largeur minimale — une amorce de
deux cases disparaît du minimum, une esplanade le traverse intacte. Aucun cas
particulier pour les carrefours, et c'est justement aux carrefours qu'on veut que
la voiture GARDE SA LIGNE.

⚠️ **DEUX AUTRES DÉFAUTS SONT TOMBÉS DANS LA MÊME PASSE, ET AUCUN NE SE VOYAIT :**
- **`townRoadSimplify` ne s'était JAMAIS déclenchée.** Elle éprouvait la corde à
  ± 0,5 case de son axe — or une rue est pavée DEUX cases (`paveRow`) et la
  voiture roule sur la mitoyenne : à un demi-pas de l'axe on tombe pile sur
  l'herbe. Elle exigeait en plus un dégagement ≥ 2, alors que **4 106 des 5 271
  cases roulables de la ville ont un dégagement de 1**. Sur 78 % du réseau, aucune
  corde ne pouvait passer : le chemin restait BRUT, case par case (80 points de
  passage pour 92 tuiles de la gare à la place, contre 10 aujourd'hui).
- **Le taxi déposait AU MILIEU DE LA PLACE.** Son dallage est roulable ; l'arrêt
  « place » tombait donc entre deux parterres, contre l'obélisque, et la voiture
  traversait le square en diagonale pour s'y garer. `townRoadNear` accepte
  désormais un drapeau `streetOnly` (vraie rue `G_PATH`, pas esplanade), et les
  arrêts le demandent en premier. **Un taxi se range au trottoir**, ce que la note
  du 432 disait déjà pour les poches isolées.

Mesuré par `verify-taxi.mjs` (chiffres obtenus en le lançant contre les deux
moteurs) : **598 dents de scie → 0**, **969° → 214°** de rotation cumulée par
course, détour **×1,11 → ×1,03**, durée moyenne **13,9 s → 12,0 s**.

⚠️ **ET LES DEUX TROIS-QUARTS DU VÉHICULE ÉTAIENT FAUX.** Ils annonçaient
`ground = 23` sur un dessin qui s'arrêtait cinq pixels plus haut — **à chaque
virage, le taxi décollait de son ombre** — et la vue « nord-est » montrait une
voiture roulant vers le **nord-ouest** (nez en haut à gauche). Redessinés, et
`render-taxi.mjs` mesure maintenant des PIXELS et non des nombres déclarés.

### b. « Le town hall n'est pas assez travaillé »

Quatre défauts, dont trois décalages :
1. ⚠️⚠️ **le perron ne menait nulle part** — trois marches centrées au milieu du
   corps de logis, alors que la porte est sous le BEFFROI. On montait un escalier
   posé devant un mur plein ;
2. **la rangée de fenêtres penchait de sept pixels** (10 px du chaînage gauche,
   24 du droit) ;
3. le faîte du toit était à côté de l'axe du mur ;
4. ⚠️ **la brique n'était pas de la brique, c'était du rondin** : une ligne sombre
   pleine largeur tous les 4 px et pas UN joint vertical. Ce qui fait la brique
   n'est pas la ligne d'assise, c'est **l'alternance des joints verticaux d'une
   assise à l'autre**.

⚠️ **La parade est celle du 431 : plus une seule position réglée à la main.** Deux
axes (`AX_TOWER`, `AX_BODY`) et tout s'en déduit. Le reste est de l'ajout franc,
réclamé par « pas assez travaillé » : chambre des cloches à abat-sons (un beffroi
sans baie n'est qu'une tour), corniche à denticules, appuis et clés de voûte,
chaînages d'angle en besace, soubassement à refends, ardoises en rangs, cheminée
qui DESCEND JUSQU'À LA PENTE, drapeau, lanternes, et l'ombre du beffroi portée
SUR le corps de logis.

### c. Les pigeons et les colombes — **voir le §16**

---

## 1. La carte

**224×168**, regénérée à graine fixe par `E.generateTownWorld()`, **jamais persistée** —
c'est ce qui autorise à tout refaire d'un bloc, sans migration.

Cinq avenues est-ouest (`TOWN_ST_ROWS`) et quatre nord-sud (`TOWN_ST_COLS`) · une place de
30×26 (fontaine, obélisque, parterres, **tableau des nouvelles**) · **27 parcelles** en jardin
clos de haie · un parc avec étang et **kiosque à musique** · un verger · un **champ de foire**
(10 étals, puits, caisses) · un **cimetière** · un **lac au sud** avec promenade et ponton ·
le **quartier des artisans** à l'est · la **Haute-Ville** (terrasse à 1 unité) et son
**belvédère** (2) · une **gare**.

**Cinq bâtiments civiques ou commerciaux** en canevas procédural : `TOWN_CHURCH`, `TOWN_HALL`,
`TOWN_COURT` (néoclassique, en Haute-Ville — il donne leur raison d'être aux escaliers), plus
`TOWN_BOUTIQUE` et `TOWN_SALON`, en Haute-Ville eux aussi (« les hauteurs sont les belles
adresses » — une boutique chic au ras de la rue n'est qu'une échoppe de plus ; un panneau au
pied des marches l'annonce).

**La gare** réutilise `railL`/`railR`/`platform`/`station` **de la ferme, tels quels**. La
ville peignait ses rails à la main depuis le 234 — deux dessins de la même voie ferrée.

### Le relief

⚠️ **L'ALTITUDE EST UNE PROPRIÉTÉ DE LA CASE, PAS DU PERSONNAGE** (tableau `elev`). Une seule
règle — « pas plus de `TOWN_STEP_MAX` d'un pas » — fait tenir les falaises ET marcher les
escaliers, sans aucun cas particulier. Le décalage à l'écran vaut `elev × TOWN_ELEV_PX`, donc
collision et dessin ne peuvent pas diverger. **Espace saute d'un rebord**, jamais vers le haut.
Rien de tout ça ne circule sur le réseau.

---

## 2. La navigation (428) — on a inversé une décision

⚠️⚠️ **LE 427 ÉCRIVAIT « LA PARADE N'EST PAS UN A*, C'EST UN ITINÉRAIRE ». C'ÉTAIT FAUX, ET
ÇA A ÉTÉ MESURÉ.** En rejouant le vrai suiveur sur la vraie carte :

| | 427 (ligne droite + `townStairRoute`) | 428 (vrai chemin) |
|---|---|---|
| depuis le quai | **15/64 (23 %)** | **127/127 (100 %)** |
| d'un endroit à un autre | **94/394 (24 %)** | **16 002/16 002 (100 %)** |
| vie complète simulée | **21 %** | — |

La ville était pourtant **connexe à 100 %** (33 198 des 33 199 cases praticables atteignables
depuis le quai, détour médian 1,28×). Ce n'étaient pas les escaliers qui tuaient les trajets,
c'étaient les 27 haies, les bâtiments et l'étang. Et le symptôme MENTAIT : à l'abandon, le
résident jouait son activité **sur place**, sept à vingt-six secondes. Un résident bloqué
contre une haie n'avait pas l'air bloqué, il avait l'air de contempler une haie.

Tout est dans l'en-tête de `fermeEngine.js`, chapitre « la navigation de Valley Town ».
Ce qu'il faut retenir ici :

- **`E.townNav(tw)`** — grille de praticabilité + **composantes connexes**, en cache, calculée
  une fois. ⚠️ Elle ignore la coupe de bois volontairement : couper ne peut qu'OUVRIR une case
  (un arbre bloque toujours, une souche jamais), donc la grille est **pessimiste, jamais
  optimiste**. C'est ce qui l'autorise à être statique.
- **`E.townFindPath(...)`** — A* octile, puis **réduction en points de passage** (médiane 7,
  maximum 22). ⚠️ **Le coût réseau n'a pas bougé d'un message** : `residentPaths` accepte une
  liste de points depuis le 364, et seul le nombre de `send()` est facturé.
- **`E.townSameArea(...)`** — le garde-fou : on ne lance jamais un A* vers une autre poche,
  c'est le seul cas où une recherche coûte cher.
- **`townStairRoute` et `townStairEnds` ont été SUPPRIMÉES.** Le dénivelé est une contrainte
  d'arête ; l'escalier est emprunté parce que c'est le seul endroit où l'on peut monter.

⚠️ **Cinq défauts ont été trouvés par le banc et par lui seul**, aucun n'ayant jamais levé
d'erreur : heuristique de Manhattan **inconsistante** (nœuds rouverts sans fin, plafond
d'expansions atteint, `null` rendu comme s'il n'y avait pas de chemin) · tas typé qui
**débordait en silence** (un A* sans décrémentation de clé repousse les nœuds améliorés) ·
altitude de référence **décalée d'un échantillon** dans le test de segment (un chemin qui
franchissait un escalier en biais) · réduction qui pouvait **cesser d'avancer** (dépassement
de mémoire) · position **dont on ne peut plus repartir** au bas d'un escalier.

⚠️ **Il y a DEUX tests de collision en ville, et c'est délibéré.** `townCanStand` (FermeGame)
est celui d'**exécution** : il lit `shared.townChop`. `E.townBoxFree` est celui de
**navigation** : il ignore la coupe. La BOÎTE (0,6 × 0,35) est la même des deux côtés, et
c'est le seul nombre qu'il faudrait changer aux deux endroits.

---

## 3. Les endroits où l'on vit

**`E.townSpots(tw)` — 167 points pour 127 destinations distinctes, tous DÉRIVÉS de la carte**, jamais d'une table écrite à
côté (une table aurait tenu jusqu'au premier banc déplacé). Le mobilier vient de `tw.props`,
les lieux de leurs constantes.

⚠️⚠️ **AU 427 ILS ÉTAIENT 61, ET LA RÉPARTITION ÉTAIT FAUSSE** : **33 des 48 blocs ouverts de
la ville n'avaient aucun endroit de vie**, et **16 des 61 endroits étaient des tombes** — un
quart de la vie sociale se passait au cimetière. Ce n'était l'intention de personne : c'est la
conséquence du fait que le cimetière est le seul décor dont le générateur pose seize
exemplaires. **Un défaut de la SOMME ne se voit dans aucune ligne de code.**

Ajoutés au 428, tous dérivés : la **promenade du lac** (on cherche la première case sèche
au-dessus de l'eau, colonne par colonne — la rive est irrégulière), le **verger**, l'**étang
du parc**, le **quartier des artisans**, le **champ de foire** hors des étals, les **parterres**
de la place, et les **carrefours** d'avenues.

⚠️ **LES CARREFOURS, PAS UN POINT TOUS LES N PAS.** Premier jet : un endroit tous les 26 pas
le long de chaque avenue → **58 endroits de rue sur 148, soit 39 %**. On venait de remplacer le
cimetière par le trottoir. Le contrôle « aucune activité n'écrase les autres » avait été écrit
avant, exprès.

⚠️⚠️ **ZIP 429 — UN BANC REND JUSQU'À TROIS ENDROITS, UN PAR PLACE** (demande de Guillaume :
« on doit pouvoir s'asseoir à deux, ou trois sur le même banc »). Une place est un **décalage**
(`TOWN_SEAT_SPACING`, 11 px sur les 52 du sprite), pas une case : découper trois cases par banc
aurait obligé le générateur à réserver trois fois plus de place, donc à refuser des bancs là où
il en pose. Chaque place a SON point d'attente — deux places qui partageraient leur case
feraient se pousser deux résidents indéfiniment.
⚠️ **Le tirage d'une destination écarte désormais ce qu'un autre résident a déjà choisi.**
Sans ça, deux résidents visaient la même case, s'y poussaient (chacun glisse sur l'autre,
aucun n'avance) et le garde anti-blocage les figeait. C'était déjà possible au 427 ; les trois
places par banc le rendaient probable.

⚠️ **LES TROIS BANCS DU LAC ÉTAIENT MORTS.** Le point d'assise était pris **au sud** du banc,
sans alternative ; au bord de l'eau, le sud est le lac. `add` refusait en silence, et personne
ne s'est jamais assis au bord du lac de Valley Town. On essaie désormais les quatre côtés (le
sud d'abord, c'est l'orientation du sprite). **20 bancs, 20 assises.**

**Les vingt blocs restants sont de la prairie nue**, et on ne leur invente pas d'endroits :
ce serait des résidents qui vont contempler un champ vide.

---

## 4. S'asseoir (428)

⚠️⚠️ **CE QUE FAISAIT LE 427 N'ÉTAIT PAS UNE POSE, C'ÉTAIT UNE COUPE** : les 17 pixels du haut
de la feuille, quatre pixels plus bas. Un buste tronqué à mi-cuisse. Ça se défendait (« vu de
dessus, les jambes sont cachées par l'assise ») et c'est faux : à cette inclinaison on voit le
devant du personnage, donc ses genoux.

`A.drawSeated` (dans **`fermeArt.js`**, pas dans la boucle de rendu) découpe **trois tranches
dans la feuille du personnage lui-même** : buste, cuisses écrasées en raccourci, mollets
rétrécis. ⚠️ **Rien n'est repeint** — la pose hérite donc gratuitement de la tenue, de la
teinte de la garde-robe (qui est CUITE dans la feuille), de la salopette et de la combinaison
d'apiculteur. Repeindre avec une couleur de `OUTFITS` aurait marché jusqu'au premier pantalon
acheté chez Carla.

⚠️ **ELLE A DÉMÉNAGÉ DANS `fermeArt.js` EXPRÈS.** Dans la closure de `drawCharacter`, elle
n'était regardable que dans le jeu — d'où trois zips avec un buste tronqué. **`tools/render-assise.mjs`**
appelle désormais la MÊME fonction : ce qu'il montre est ce que le joueur verra.

⚠️ Les décalages sont **dérivés de la géométrie du banc** (dossier / assise / sol du sprite),
pas choisis. Premier jet à `py − 4` : la tête arrivait au niveau de l'assise et les pieds dix
pixels sous le banc — le personnage était assis **par terre devant**.

**Le joueur s'assoit** : `E` sur un banc, **n'importe quelle touche de direction** pour se
lever (ou `E` à nouveau, qui est la touche avec laquelle on vient de s'asseoir).
⚠️ **`posKeyOf` porte l'assise**, sans quoi aucun paquet ne serait parti — s'asseoir ne change
ni la vitesse ni l'immobilité, et il n'y a pas de keep-alive à l'arrêt : **à deux, personne
n'aurait jamais vu personne s'asseoir.** C'est le bogue des diagonales du 365, mot pour mot.

---

## 5. Le dézoom des grands bâtiments (428)

Demande de Guillaume : « les grands bâtiments ne sont pas visibles en entier, s'approcher doit
entraîner un zoom out, sans perturber le gameplay ».

Le sprite du tribunal fait 192×176, soit **onze cases de haut** ; le joueur est au centre de
l'écran et se tient au pied du bâtiment, donc il n'en voit que `hauteur_fenêtre / 2 / 48`
cases — **9,4 sur une fenêtre de 900 px, 7,5 sur 720**. Fronton et beffroi hors champ,
systématiquement.

`TOWN_ZOOM_NEAR = 2` (contre `ZOOM = 3`), fondu de 520 ms, déclenché à `TOWN_ZOOM_MARGIN = 7`
cases des monuments **et des points de vue** (belvédère, ponton, place, kiosque).

⚠️ **« Sans perturber le gameplay » a une traduction précise : AUCUN rayon d'interaction n'est
en pixels.** `nearCivicDoor`, `nearTownProp`, `nearTownRect`, la portée de la hache, le saut de
rebord — tout est en cases. Le seul calcul en pixels qui dépend du zoom est **l'AOI réseau**,
et il DOIT suivre : dézoomer sans l'élargir aurait rendu visible un anneau où les autres
joueurs disparaissent.

⚠️ **L'échelle au repos est un ENTIER, toujours** — un zoom fractionnaire fait grouiller la
trame du pixel art. On accroche donc la valeur dès qu'elle est assez proche : un lissage
exponentiel n'atteint jamais tout à fait sa cible et resterait à 2,004 pour toujours.

⚠️ **`targetTileTown` RECOPIE le calcul de caméra** (`getCamTown` vit dans la closure de la
boucle). Tant que l'échelle était constante, les deux copies ne pouvaient pas diverger.
Maintenant elles le peuvent, et le symptôme serait le pire : **la hache tomberait sur une autre
case que celle que le liseré blanc désigne**. Les deux lisent la même source d'échelle.

---

## 6. La vie des résidents

`MAX_RESIDENTS = 20`, et la seule question qui comptait était « combien de `send()` en plus ? ».
**Zéro** : tout ce qui bouge chez un résident passe par UN message groupé par image depuis le
364, et la taille n'est pas facturée.

⚠️⚠️ **UN RÉSIDENT A UNE ZONE, PAS DEUX POSITIONS.** `res.zone` vaut `"farm"` ou `"town"` et
`res.x/res.y` sont ses coordonnées DANS CETTE ZONE. C'est la seule forme qui résiste au piège
des deux cartes (`CLAUDE.md` §4) : avec deux couples de coordonnées, il existe forcément un
chemin de code qui lit le mauvais. La zone voyage dans les messages qui partent déjà.

**Ce que fait un résident en ville** : il descend du train (6 au plus en même temps, séjour de
3 à 10 min, **il ne travaille pas pendant ce temps** — c'est le prix du voyage), il choisit un
endroit, il y va, il y fait quelque chose, il en change. Le goût vient du **métier**
(`TOWN_SKILL_TASTE`), pas d'une ligne de code par personnage.

**L'architecture sociale** tient en une phrase : deux résidents qui se croisent se parlent, et
le TON vient de `RESIDENT_AFFINITIES` — la table qui existait depuis longtemps et que personne
ne voyait jamais. Le **tableau des nouvelles** de la place la rend lisible. ⚠️ L'hôte apparie,
et lui seul.

⚠️ **UNE RÈGLE SOCIALE SANS DÉLAI DE GRÂCE S'ÉTRANGLE AU POINT D'ARRIVÉE.** Cinq résidents
descendent le même quai à la même seconde : tous à portée, tous appariés d'un coup, tous figés
à se saluer en boucle. Personne ne quittait la gare. **Un débarquement n'est pas une
rencontre** (`TOWN_MEET_ARRIVE_GRACE_MS`).

**La famille** (`RESIDENT_FAMILY`) : un invité accompagne parfois un résident. ⚠️ **IL N'EST
PAS UNE ENTITÉ** — sa position est DÉRIVÉE de celle du résident (`trailFollow`). Zéro message,
aucune collision propre, impossible de traverser un mur.

**La Maison Garfield** : Carla est **recrutable** (`skill: "stylist"`, `SKILL_BUILDING` à
`null` — son lieu de travail est en ville), et sa boutique n'ouvre que si elle habite la vallée
— sinon la porte le DIT. ⚠️ **TOUTE LA TENUE TIENT DANS UNE CHAÎNE** de cinq caractères
(`wardrobeLook`), qui sert à la fois de champ dans le paquet de position déjà émis et de clé de
cache de feuille de sprite.

**Couper du bois en ville** : coupe **partagée ET sauvegardée** (`shared.townChop` dans le JSON
de `ferme_saves` — **aucune migration SQL**), **ça repousse**, seule la **hache** est
réactivée. Une entrée vaut `{hp}` ou `{r}` : le dictionnaire ne garde que les EXCEPTIONS.

---

## 7. Le tribunal, dedans

**Trois niveaux, 17 pièces, une seule grille.** ⚠️⚠️ **LES ÉTAGES SONT EMPILÉS DANS LA MÊME
CARTE et le niveau se DÉDUIT de `y`** (`E.courtFloorOf`) : aucun champ à diffuser, aucun état à
réconcilier. Même raisonnement que l'altitude de la ville.

RDC : hall, salle d'audience, témoins, greffe, vestiaire, accueil, panneau d'affichage ·
Étage : juge, jury, bibliothèque, cadastre, permis, notaire, état civil · Sous-sol : archives,
scellés, 3 cellules, objets trouvés, chaufferie.

**Le plan est DÉDUIT DES USAGES à venir**, pas l'inverse. **Rien n'est opérationnel, et le jeu
le DIT** (plaque par porte, « bientôt » sur E, panneau récapitulatif). Un bâtiment muet passe
pour cassé.

⚠️ **UNE CAGE D'ESCALIER EST UN LIEU, PAS UN TRAJET** : `COURT_STAIRWELLS` relie deux niveaux
au même endroit, le sens se déduit des `alt`. Deux descriptions d'une même cage ne peuvent pas
rester d'accord.

---

## 8. Les bancs qui protègent tout ça

- **`tools/verify-vallee.mjs` — 122 contrôles.** Il importe le VRAI moteur. Depuis le 428 il
  **REJOUE LE DÉPLACEMENT** image par image (vrai suiveur, vraie boîte, vraie règle de
  dénivelé) sur **chaque endroit vers chaque autre** — ~16 000 trajets — au lieu de vérifier
  une table intermédiaire. ⚠️ **Le seuil est à 100 %, délibérément** : à 24 % comme à 99 %, un
  seuil plus bas dirait OK.
  Il contrôle aussi la couverture des **quartiers bâtis** (la prairie non aménagée est comptée
  à part, pas ignorée), la **répartition des activités**, et que **tout banc est assiable**.
- **`tools/render-assise.mjs`** (428) — la pose assise **sur son banc**, debout/assis côte à
  côte, sur les huit tenues qui existent.
- **`tools/render-tribunal.mjs`** — le mobilier, les décors de rue, les bâtiments de la
  Haute-Ville et la garde-robe portée.

⚠️⚠️ **`tools/lib-canvas.mjs` N'IMPLÉMENTAIT `drawImage` QU'À TROIS ARGUMENTS** et ignorait
silencieusement les autres. Tout dessin qui découpe une tranche dans une feuille de sprite —
c'est-à-dire **toute pose de personnage** — y était rendu en dessinant la feuille ENTIÈRE. Pas
d'erreur, une image plausible, un verdict faux. Corrigé au 428 (3, 5 et 9 arguments, plus
proche voisin). C'était le stub menteur du `CLAUDE.md` §10 **dans l'outil censé nous protéger**.


---

## 9. Le ciel, la course et la boussole (429)

### La météo et le jour/nuit y arrivent enfin

⚠️⚠️ **IL FAISAIT UN MIDI DE PRINTEMPS PERPÉTUEL À VALLEY TOWN DEPUIS LE ZIP 234**, et ce
n'était le choix de personne. Le voile nocturne, les halos de lampadaires, le voile d'orage,
la teinte de saison et la neige étaient écrits **dans le corps du rendu de la ferme** ; la
ville a sa propre boucle. C'est le §4 mot pour mot — troisième occurrence après la carte et le
minuteur d'action du 426. **C'est LE piège récurrent de ce projet.**

Le symptôme le plus parlant était déjà dessiné : le générateur pose des dizaines de
lampadaires le long des avenues, de la promenade du lac et du quartier des artisans depuis le
425. **Ils n'ont jamais éclairé quoi que ce soit.** Un décor qui existe POUR une mécanique
absente est plus trompeur qu'un décor manquant.

`drawNightVeil` et `drawWeatherVeil` sont désormais deux fonctions partagées — le même code,
déplacé, pas réécrit : il n'y a toujours qu'UNE nuit et UNE météo dans le jeu.
⚠️ **L'intérieur du tribunal n'en appelle aucune** : il n'a pas de ciel.
⚠️ Le halo prend le **zoom en argument**, pas la constante : depuis le dézoom (428), la ville
ne dessine plus toujours à 3, et des halos figés auraient glissé sur leur réverbère.
⚠️ Les lampadaires de la ville sont des **`props`**, ceux de la ferme des **`objects`** (un
joueur peut poser les seconds) — d'où deux collectes, une seule question.
⚠️ Le ciel est peint **après** le curseur de visée : les deux fonctions remettent la
transformation à l'identité, et appelées avant elles laissaient le liseré de la hache se
dessiner à des coordonnées de monde dans un repère d'écran.

### La course — un mode, pas un véhicule

**Maj** pour courir, ×1,75, dans les trois zones, **0,55 point d'énergie par seconde**
(≈ 10 points pour traverser Valley Town). Pas à cheval : le cheval est déjà le mode rapide.

⚠️ **LE CHOIX EST MOTIVÉ.** Un véhicule (vélo, omnibus) aurait demandé un sprite par
orientation, un état PARTAGÉ « qui l'utilise » à arbitrer par l'hôte, des stationnements à
dériver de la carte et une réconciliation à la déconnexion. La course ne coûte **aucun** de ces
états : elle multiplie une vitesse qui voyage DÉJÀ dans le paquet de position depuis le 365
(`vx`/`vy`). Les autres joueurs voient quelqu'un courir **sans une ligne de réseau en plus**.
⚠️ **Elle coûte de l'énergie, et c'est ce qui en fait un choix** — gratuite, elle serait la
vitesse par défaut, c'est-à-dire un `PLAYER_SPEED` relevé avec une touche à tenir en plus.
⚠️ **L'hôte débite, le client affiche tout de suite.** L'énergie est partagée et sauvegardée
(§3) ; la décrémenter côté client la ferait remonter en clignotant. Le montant est **borné du
côté qui fait autorité**, pas du côté qui demande.
⚠️ **La dépense se fait en points ENTIERS**, la fraction restante vit dans un ref local : un
demi-point par image aurait fini en flottant dans la sauvegarde.

### La boussole GPS — tout local

**On ouvre le plan, on clique où l'on veut aller.** Un triangle ambré orbite autour du joueur
en pointant la destination, avec la distance dessous ; quand elle est à l'écran, il se pose
dessus et respire. Reclic au même endroit pour annuler, effacement automatique à l'arrivée.

⚠️⚠️ **RIEN NE PART SUR LE RÉSEAU, ET C'EST UNE PROPRIÉTÉ À PRÉSERVER.** Une destination est
une INTENTION : elle n'a de sens que pour celui qui l'a posée. La diffuser coûterait des
messages pour un état que personne d'autre ne lit — et surtout, elle deviendrait un état à
RÉCONCILIER.
⚠️ **Elle porte sa zone.** Une destination posée sur le plan de la ville n'a aucun sens sur la
carte de la ferme (§4) ; sans ce filtre, la boussole pointerait un point au hasard du champ de
blé **en ayant l'air de marcher**.
⚠️ **Le marqueur est en pixels d'écran**, donc indépendant du dézoom : un repère d'interface
qui grossit avec la caméra se confond avec le décor. Et il est dessiné **après** le voile
nocturne — une boussole illisible la nuit ne sert qu'au moment où l'on se repère déjà seul.
⚠️ **L'échelle du plan est relue sur le canevas** (`getBoundingClientRect`), jamais recopiée :
les trois plans n'ont ni la même taille ni le même agrandissement, et le CSS étire le canevas.
⚠️ Dans le tribunal, la cible n'apparaît que sur **l'étage où elle a été posée** — le niveau se
déduit de `y`, il n'y a rien à stocker.

---

## 10. La revue graphique (429)

**`tools/render-echelle.mjs`** met chaque décor **à côté d'une fermière**, sur la même ligne de
sol, et compare le rapport de hauteur au repère physique attendu.

⚠️⚠️ **C'EST L'ANGLE MORT DE TOUS LES BANCS DE RENDU PRÉCÉDENTS** : ils dessinaient les meubles
ENTRE EUX. C'est ce qu'il faut pour juger une palette et un ancrage, et ça ne dit **rien** d'une
échelle — un banc deux fois trop grand au milieu de meubles deux fois trop grands a l'air juste.
**Un décor se juge contre le personnage qui s'en sert**, seul repère invariant du jeu (23 px).

Trois écarts mesurés, trois corrections :

| décor | avant | attendu | après |
|---|---|---|---|
| **banc** | ×0,78 mais **22 px de dossier** pour un personnage de 23 | dossier à la hanche | redessiné, 18 px, **52 px de large** |
| **étal** | ×1,30 | ×2,10 (on passe dessous) | 44×54, ×1,91 |
| **fontaine** | ×2,35 | ×1,60 | fût raccourci, ×1,83 |

⚠️ **Le repère du banc était faux, pas le dessin.** Un dossier fait physiquement 0,5 fois un
adulte ; mais vu de trois quarts, la profondeur de l'assise se dépense en pixels VERTICAUX. Un
objet plat tient son ratio, un objet qui a du volume vers l'avant paraît plus haut. Corriger
le banc pour satisfaire le chiffre l'aurait écrasé — **le repère a été corrigé à 0,75**.

⚠️⚠️ **ET LA FONTAINE A RÉVÉLÉ UN DOUBLON DU §8.** Le canevas dessinait la margelle à `H − 16`
et le bouton du jet à `H − 51` ; `drawTownFrame` peignait l'eau à `fBy − 16` et le jet à
`fBy − 60` — les mêmes cotes, recopiées à quatre cents lignes de distance. En rabaissant le
sprite, l'eau serait restée à mi-hauteur de l'air et le jet aurait jailli vingt pixels au-dessus
de sa colonne, **sans la moindre erreur**. Les cotes vivent maintenant dans `FOUNTAIN_GEO`.

### L'église était une mairie

⚠️⚠️ **LITTÉRALEMENT.** Le zip 235 avait dessiné `townhallSprite` — fronton à colonnes,
**horloge** au centre, **drapeau** sur le toit — et le 425 l'a renommé « église » sans toucher
un pixel, parce qu'il venait d'en dessiner une vraie et qu'il fallait recaser l'ancienne. Sa
note le dit noir sur blanc : « le dessin n'a pas bougé d'un pixel ». Valley Town a donc eu
**deux mairies pendant quatre zips**, dont l'une s'appelait église. C'est le « bâtiment muet »
du 426 en plus sournois : ici le bâtiment parle, et il ment.

Redessinée au 429 avec les quatre choses qui font une église, dont **aucune** n'était présente :
un **clocher** décalé (une silhouette asymétrique dominée par une tour ; une façade symétrique
à fronton, c'est un temple civique), une **flèche et une croix** (le seul élément littéral, et
c'est lui qu'on lit de loin), une **rosace** (aucune autre fenêtre ronde dans cette ville) et
des **arcs brisés** — l'arc plein cintre est celui de la mairie et de la gare, l'ogive
n'appartient qu'ici. Fronton, horloge et drapeau **supprimés**, pas déplacés.

### Les haies savent où elles s'arrêtent

Le défaut était **pratique, pas esthétique** : trente cases de rectangles identiques se lisaient
comme un mur vert lisse, et **on ne voyait pas les passages**. Les 27 parcelles ont chacune une
entrée percée dans la haie ; sur un mur uniforme, ce trou d'une case ne se distinguait de rien.
On lisait la haie, on faisait demi-tour, et on longeait. Une haie regarde désormais ses
voisines : une extrémité reçoit un bord ébréché et une ombre latérale, une case de milieu non.
Un passage est encadré par deux bouts visibles.


---

## 11. Le marché du champ de foire (430)

**C'est le chantier qui relie les deux cartes**, et c'est sa seule raison d'être. Jusqu'ici
Valley Town était un beau décor qu'on visite : on y montait par curiosité, on redescendait, et
la ferme continuait sans elle. **Le train n'avait aucune raison ÉCONOMIQUE d'être pris.** Les
dix étals du champ de foire existaient depuis le 426 et ne servaient à rien.

`E` au champ de foire ouvre le marché : on y vend tout ce qui se vend au bac de la ferme, à un
cours qui **change chaque jour**, et **jamais moins cher qu'au bac**.

⚠️⚠️ **LE PRIX N'EST PAS UN ÉTAT PARTAGÉ, ET C'EST LA DÉCISION DE CE CHANTIER.** Un tableau de
cours dans `shared` aurait voulu dire : un champ de plus dans le JSON de `ferme_saves`, une
valeur à faire tourner chaque jour chez l'hôte, un message pour la diffuser, une
réconciliation quand un invité arrive à mi-journée, et une sauvegarde d'avant ce zip à
rattraper. Pour quelque chose qui est une **pure fonction du jour**. Le cours est donc HACHÉ à
partir du numéro de jour et de la famille de produit (`E.marketRate`) — l'astuce des répliques
d'ambiance du 427 appliquée à l'économie. **Zéro `send()`, zéro migration SQL, zéro champ à
réconcilier.**
⚠️ Corollaire à ne jamais oublier : le cours ne doit dépendre QUE du jour et de la famille. Le
jour où il dépendra du stock d'un joueur, de son or ou de sa saison locale, **les deux écrans
afficheront des prix différents et chacun aura l'air cohérent avec lui-même.**

⚠️ **ON COTE CINQ FAMILLES, PAS TRENTE ARTICLES.** Un cours par culture donnerait neuf courbes
sur un tableau de dix lignes : le joueur ne lirait plus rien et « le marché » deviendrait une
loterie. Cinq familles, c'est ce qu'on tient en tête en montant dans le train — donc ce qu'on
peut ANTICIPER, et anticiper est tout l'intérêt d'un cours qui varie. Les cinq cotes sont
affichées **en tête du panneau, même quand on ne porte rien** : un cours qu'on ne découvre
qu'en ayant déjà la marchandise en poche ne peut pas être anticipé.

⚠️ **LE PANNEAU MONTRE L'ÉCART, PAS LE PRIX.** « Blé : 26 or » n'apprend rien — personne ne
connaît par cœur le prix du bac. C'est le « +N » qui transforme une liste en DÉCISION.

⚠️⚠️ **`resolveTownSell` N'EST PAS `resolveSell` AVEC UN MULTIPLICATEUR**, et la raison est le
piège des deux cartes. `resolveSell` commence par `nearT(f, C.BIN)`, qui lit `f.x/f.y` — les
coordonnées **de ferme**. Pendant qu'on est en ville, elles ne veulent rien dire : la vente
serait acceptée ou refusée selon l'endroit où l'on a laissé son personnage au champ. La portée
est donc vérifiée sur `px/py`, que `sendReq` remplit avec la position courante.
⚠️ **Le prix est recalculé chez l'hôte.** Le client affiche une cote, il ne l'envoie pas : l'or
est partagé (§3), donc c'est l'hôte qui cote comme c'est lui qui débite.

**Huit contrôles** dans `verify-vallee`, dont celui qui compte : le cours est **déterministe**.
Si deux clients ne trouvaient pas le même chiffre, chacun aurait un écran parfaitement cohérent
avec lui-même et les deux joueurs se disputeraient sur le prix du blé sans qu'aucune erreur ne
soit levée — le défaut le plus cher possible pour un jeu à deux, et le moins visible.

---

## 12. Carla Garfield, plus libre que les autres (430)

**Son statut était à jour dans le code — et FAUX dans le commentaire qui le décrit.** Le bloc
d'en-tête de `fermeConstants.js` expliquait encore, en trois paragraphes, qu'elle portait
`noStay` (« elle ne demandera JAMAIS à emménager ») et `chatOnly`, alors que le 427 avait
retiré les deux et que sa fiche, quarante lignes plus bas, disait l'inverse. **Trois zips.**
Réécrit, et **vérifié par le banc** désormais : la seule chose qui ne ment pas sur un statut,
c'est un contrôle qui le lit.

Deux libertés ajoutées, toutes deux portées par un **drapeau de roster** et non par un
`rid === CARLA_RID` dispersé :

- **`noKick`** — on ne la vire pas. Le vote d'exclusion (259) envoie un résident dans la file
  des exilés, d'où il revient *supplier* : ça n'a aucun sens pour quelqu'un qui a sa propre
  boutique en ville et n'a jamais eu besoin de la ferme. **Partir serait SA décision.**
  ⚠️ Le bouton DISPARAÎT de sa fiche et dit pourquoi — l'hôte refuse déjà, mais un bouton qui
  se laisse cliquer pour répondre « non » est le « le jeu propose puis refuse » du 426.
- **`weeklyShift`** — elle tient boutique **deux jours par semaine** (`CARLA_WORK_DAYS`,
  `[3, 4]` — un jour depuis le 430, deux depuis le 2026-09-27, Guillaume en jouant : « faire
  travailler Carla deux jours au lieu d'un »), pas tous les jours. Les autres jours : aucun tour
  de travail, et la Maison Garfield est **fermée**. `weeklyShift` accepte un tableau
  (`E.isShopDay` teste l'appartenance), sans rien changer pour un résident ordinaire.
  ⚠️ Les jours sont **dérivés du numéro de jour** (`E.isShopDay`), comme le cours du marché :
  aucun état, et les deux joueurs d'un salon lisent forcément le même jour.
  ⚠️ Ils sont **décalés du jour de marché** : sinon l'un des deux tombant dessus, la semaine
  perdrait un rendez-vous au lieu d'en gagner un.
  ⚠️ **Son jour de service, elle descend en ville d'office** — devant les autres et devant le
  plafond de visiteurs — et elle vise sa vitrine. Sans ça, la boutique serait « ouverte » avec
  personne dedans. Un devoir n'est pas une préférence : le goût du métier
  (`TOWN_SKILL_TASTE`) ne fait que pondérer, une styliste de service pouvait passer sa journée
  au cimetière.
  ⚠️ **La porte fermée annonce le nombre de jours** avant l'ouverture. Une boutique fermée sans
  explication est le « bâtiment muet » du 426 ; une boutique fermée qui annonce son jour est un
  **rendez-vous** — c'est-à-dire la seule façon qu'une ouverture hebdomadaire devienne du jeu
  plutôt qu'une gêne.

---

## 13. Jouer sans clavier (430)

⚠️⚠️ **AVANT CE ZIP, LA FERME ÉTAIT LITTÉRALEMENT INJOUABLE AU DOIGT.** Vérifié : **aucun**
écouteur `touch*`/`pointer*` dans tout le rendu de la ferme ; le canevas n'écoutait que
`mousemove` et `mousedown`. Un tap suffisait à UTILISER un outil (iOS synthétise le clic), mais
rien ne permettait de **se déplacer**, ni d'appuyer sur `E`. Et le 429 avait aggravé le cas en
ajoutant `Maj`. Un des trois joueurs les plus actifs devait brancher un clavier Bluetooth pour
entrer dans le seul monde partagé du projet.

⚠️⚠️ **LE PAVÉ ÉCRIT LES QUATRE MÊMES BOOLÉENS QUE LES FLÈCHES**, et c'est LA décision. Le jeu
a **trois** boucles de déplacement qui lisent `keysRef.current["ArrowUp"]` & co. Un second canal
(`touchMoveRef = {dx, dy}`) aurait voulu dire modifier les trois — puis penser à la quatrième le
jour où une zone s'ajoute. C'est exactement le motif qui a produit la carte noire (426), le
minuteur d'action (426) et le ciel absent (429). En écrivant dans `keysRef`, **aucune ligne à
changer dans les boucles**, et le doigt ne *peut pas* se comporter autrement que le clavier :
c'est la même variable. Idem pour la course, qui écrit dans `ShiftLeft`.

⚠️ **L'AFFICHAGE SUIT LA DERNIÈRE ENTRÉE UTILISÉE, il ne se règle pas.** Une touche du doigt
allume les commandes, une touche du clavier les éteint. Ce joueur-là branche son clavier une
fois sur deux : un réglage l'obligerait à le changer deux fois par soirée, et un
`maxTouchPoints > 0` collerait des boutons sur tous les écrans tactiles même clavier branché.
**Testé dans les deux sens.**

⚠️ **LE PAVÉ EST FLOTTANT** : son centre se pose là où le pouce se pose. Sur un iPad tenu à
deux mains on ne regarde pas ses pouces ; avec un centre fixe on rate le rond une fois sur
trois, on croit que le jeu ne répond pas, et **on rebranche le clavier**.
⚠️ Il **capture le pointeur** — sans quoi un pouce qui glisse hors de la zone rend les
`pointermove` à l'élément du dessous, et le personnage part en ligne droite sans s'arrêter.
⚠️ **`touch-action: none` est la ligne indispensable** : sans elle Safari lit le glissement
comme un défilement de page, avale les `pointermove`, et le personnage se fige en pleine
marche sans qu'aucune erreur ne soit levée.

⚠️ **LE BOUTON D'ACTION PORTE LE LIBELLÉ DE L'INVITE**, et il n'a rien à calculer pour ça :
`promptKey` est déjà mis à jour à chaque image dans les trois zones depuis le 426. C'est ce qui
rend ce chantier petit — et sans libellé, un rond « A » dans un coin obligerait à deviner, ce
qui est injouable sur une carte de 224×168 avec dix-sept portes.
⚠️ **Il appelle exactement les mêmes fonctions que les touches**, il n'en réimplémente aucune :
un troisième chemin d'entrée qui déciderait tout seul finirait par proposer une chose et en
faire une autre — cette fois sur l'appareil de quelqu'un qui n'a pas de clavier pour s'en
sortir.
⚠️ **La course est une BASCULE au doigt et un maintien au clavier** : tenir un bouton virtuel
du pouce en dirigeant de l'autre est le geste le plus pénible d'un jeu tactile.

---

## 14. Le marché, la vente, et la foire (431)

**Ce qui a changé, en une phrase : on ne vend plus depuis la ferme.** Les neuf guichets qui
achetaient (le bac, les gemmes, la farine, le sucre, les prises de Soan, les productions de
Harald, les vergers, les artisans, la bijouterie) ne font plus que **montrer**. On consulte, on
transforme, on prend le train. Les **visiteurs** restent la seule exception : leur acheter à
l'unité pour répondre à leur demande n'est pas écouler une récolte.

⚠️⚠️ **RETIRER LES BOUTONS NE SUFFIT PAS, ET LE VERROU EST À L'ENTRÉE.** Un onglet resté ouvert
sur la version d'avant enverrait toujours ses vieilles requêtes, et l'or est partagé (règle du
385 : un garde-fou côté client ne protège pas un état qui compte). `E.isProduceSale(req)` est
testé en tête de `hostHandleReqUnsafe`, **avant les trois sous-traitants** — les ventes de
bijoux et de produits d'artisans vivent là-bas, un verrou posé après eux ne les verrait jamais.

⚠️⚠️ **ET LE PIÈGE DES DEUX CARTES A FRAPPÉ ICI, EN PIRE.** Le champ de foire occupe
x∈[34;68], y∈[70;104] en coordonnées de VILLE ; la ferme fait 180×140, donc ces coordonnées
existent aussi au milieu de ses champs. Tant que `atMarket` ne lisait que `px/py`, **un fermier
planté au bon endroit de son pré vendait « au marché » sans avoir jamais pris le train** — et
depuis ce zip ce contrôle est la seule chose qui interdit de vendre à la ferme. `sendReq`
transporte donc `pz` (la zone), et `atMarket` **teste la zone AVANT les distances**, comme
`anyRemoteNearZoned`. ⚠️ Il **échoue fermé** : pas de zone = pas de vente. Tolérer l'absence du
champ rouvrirait le trou pour quiconque l'omet.

**Le guichet unique.** `E.resolveTownSell` **délègue** à chaque résolveur d'origine (eux seuls
savent où vit le stock et ce que vaut la pièce) et n'ajoute que deux choses : la **portée** et
la **cote**. ⚠️⚠️ **ATTENTION AU DOUBLE CRÉDIT** : trois résolveurs (vergers, produits aux
fruits, bijouterie) créditent `shared.money` eux-mêmes, les autres renvoient un `moneyDelta`
que l'hôte applique. Le drapeau `paid` porte cette distinction ; s'y tromper paierait la vente
**deux fois, sans lever la moindre erreur**. Six contrôles du banc jouent des ventes réelles et
comptent les pièces, dont celui-là.

⚠️ **LA BIJOUTERIE N'A DÉLIBÉRÉMENT PAS DE COTE.** Son prix est fixé par le joueur qui a
dessiné la pièce : lui appliquer un multiplicateur reviendrait à multiplier un nombre choisi
par un humain.

⚠️⚠️ **LE PANIER PART EN UNE SEULE REQUÊTE, ET C'EST UNE CONTRAINTE RÉSEAU.** Le panneau peut
tenir quarante lignes ; les vendre une par une ferait quarante `send()` contre un plafond dur
de **dix par seconde**, dépassé **silencieusement** (§3 de `CLAUDE.md`). La moitié du panier
partirait dans le vide et rien ne le dirait. `resolveTownSell` accepte donc `m.lines`, vérifie
la portée **une fois** en tête, et ne remonte un refus que si RIEN n'a été vendu — un panier
servi à moitié est un succès partiel, pas une erreur.

⚠️ **LA BARQUETTE DE VERGER EST UNE LIGNE, PAS UNE QUANTITÉ.** Six fruits vendus par six ne
font pas une barquette : elle rapporte +25 %, c'est tout son objet depuis le 398. Son « stock »
affiché est le nombre de barquettes complètes qu'on peut composer.

### La foire, redessinée

**Six métiers, pas quatre couleurs.** Les dix étals du 426 étaient corrects et l'ensemble
restait un parking à barnums : ils vendaient la même chose. `C.TOWN_STALL_TRADES` (primeur,
poissonnier, boulanger, fleuriste, fromager, potier) vit dans `fermeConstants` et **nulle part
ailleurs** — le générateur distribue les indices, `fermeArt` peint, `FermeGame` choisit le
sprite ; le 426 avait un `% 4` recopié dans les trois, et passer à six en aurait laissé deux
sans dessin **sur des cases pourtant solides** (un mur invisible, créé par une constante
recopiée). Deux voisins ne font jamais le même métier, ni dans la rangée ni en face.

⚠️ **TROIS ÉTAGES DE LECTURE, À TROIS DISTANCES** : la bâche (de l'autre bout de la place), la
marchandise PENDUE sous la barre (à trois cases), l'étalage (quand on s'arrête). C'est le seul
découpage qui rende un détail utile.

⚠️⚠️ **UNE COULEUR NE SE JUGE PAS SEULE, ELLE SE JUGE CONTRE SON FOND.** Les meules du fromager
étaient jaune clair sur une bâche jaune : illisibles, quel que soit leur dessin. Une croûte
brune les sépare du fond ET leur donne leur silhouette. Même famille que le §10 du 429 (un
décor se juge contre le personnage) — et vu **au banc**, pas à la lecture.

**L'arche compte pour deux props, et c'est la seule forme qui marche.** Une arche dont
l'emprise entière bloque est un mur avec un trou dessiné dedans ; une arche qui ne bloque rien
est un décor traversable, que le banc refuse. Ce sont donc les **deux poteaux** qui sont
solides, chacun un prop expliqué, chacun dessinant **sa moitié du même sprite** (découpe par
`drawImage` à neuf arguments — deux demi-arches réglées à la main finiraient décalées).
⚠️ **Le nom s'écrit VIVANT au rendu**, jamais cuit dans le sprite (`fillText` fait planter les
bancs hors navigateur, et un texte cuit ne peut pas être bilingue).
⚠️ **Et il s'écrit pendant la SECONDE moitié** : les deux moitiés sont mises en file dans
l'ordre du générateur, un texte écrit pendant la première se fait recouvrir par l'image de la
seconde. Vu en jeu — l'enseigne affichait « MAR ».

**Les guirlandes ne sont pas des props.** Une guirlande n'est pas POSÉE quelque part, elle
RELIE deux choses : elle se déduit des étals, donc bouger un étal déplace sa corde.
⚠️ Sa hauteur a été fausse **deux fois**, et les deux n'ont été vues qu'au banc : à 38 px elle
passait devant la marchandise pendue, à 49 px elle hachait les bâches. **Aucune hauteur
intermédiaire ne marche** — un étal fait 52 px pour 64 px de pas, une corde tendue de centre à
centre passe forcément sur quelque chose. On la monte franchement au-dessus, avec ses mâts.

### Centrer, et pourquoi c'est un piège

⚠️⚠️ **UNE POSITION QUI DEVRAIT ÊTRE DÉDUITE D'UN CENTRE NE SE RÈGLE PAS À LA MAIN**, et
Guillaume l'a vu en jeu avant tous les bancs (« ça déborde un peu sur la gauche »). La rangée
d'étals commençait à une marge fixe (`mk.x + 3`) : cinq étals espacés de quatre cases occupent
seize cases de centres, l'axe tombait **1,5 case à l'ouest** de celui du dallage, et le premier
étal mordait sur la pierre.

⚠️ **ET IL FALLAIT UN NOMBRE IMPAIR DE COLONNES.** Un décor est dessiné centré sur SA CASE,
donc son axe tombe toujours à `x + 0,5`. Un dallage de 22 colonnes a son axe sur un **joint** :
rien ne peut s'y aligner, il reste fatalement huit pixels d'écart d'un côté. À 21 colonnes,
l'axe du dallage EST une colonne — tout ce qui s'y aligne tombe juste au pixel. Marges
mesurées : **14 px à gauche, 14 px à droite.**

⚠️⚠️ **MÊME DÉFAUT DANS LE TRIBUNAL, ET IL DURAIT DEPUIS LE 425.** La colonnade partait de
x = 18 au lieu de 12 : huit fûts parfaitement réguliers, **six pixels à droite du fronton qui
les couronne**, alors que tout le reste du bâtiment est bâti sur `W/2`. Un défaut de symétrie
**ne se voit pas en regardant l'élément fautif** — la rangée est impeccable, c'est son rapport
à l'axe qui est faux. D'où le contrôle de symétrie de `tools/render-tribunal.mjs`, qui replie
l'image sur son axe et compte les pixels. ⚠️ Il ne mesure QUE les façades censées être
symétriques : l'hôtel de ville est asymétrique exprès (beffroi décalé) et l'église porte son
clocher sur le flanc — les y inscrire reviendrait à demander un jour qu'on les « corrige ».

### L'herbe

Valley Town a sa propre palette d'herbe depuis le 431 : **même dessin, même graine de tirage,
donc exactement le même grain**, assombri de 10 % avec un demi-pas vers le bleu (`GRASS_TOWN`
dans `fermeArt.js`). Deux fonctions jumelles auraient été deux dessins à tenir d'accord ; un
grain différent aurait lu comme une autre texture, pas comme une autre lumière. La hauteur
d'herbe et les animations sont pour plus tard.

---

## 15. Pièges invisibles de la ferme, de la ville et du tribunal

⚠️ **CE CHAPITRE VIENT DE `CLAUDE.md` §4, déplacé au 431** sur l'ordre laissé par son §14.2 :
ces pièges décrivent CE code-ci, ils appartiennent donc à ce fichier. Seuls les pièges
réellement globaux (JavaScript, three.js, canevas) sont restés là-bas, avec un rappel du seul
qui touche l'architecture entière — les deux cartes.
⚠️ **Chaque ligne a été relue contre le dépôt avant d'être recopiée**, et une a été SUPPRIMÉE
plutôt que déplacée (la boucle de nuages `SKY_CLOUD_COUNT`, dont le symbole n'existe plus).
Ce qui suit est vrai au 432.

⚠️⚠️ **AJOUT DU 432 — LE MULTIJOUEUR DE LA VILLE ÉTAIT CASSÉ, ET AUCUN DE CES PIÈGES NE LE
DISAIT.** Trois défauts, tous invisibles en jouant seul, tous trouvés en une séance à deux
clients (`tools/fake-supabase.mjs`) :
1. **`advanceRemote` appelait `canStandTown`, qui vit dans la closure du rendu.** Chaque image
   où un joueur distant se DÉPLAÇAIT en ville levait un `ReferenceError` — au milieu de
   `drawTownFrame` (image amputée) ou, chez un joueur resté à la ferme, **avant toute
   peinture** (image perdue). Mesuré : 97 % d'images figées et 116 px de saut → 3 % et 6 px.
   Le piège lui-même est monté en `CLAUDE.md` §4 : il vaut pour tout le projet.
2. **Le tribunal n'avançait aucun joueur distant** : `advanceRemote` rendait `null` pour cette
   zone et sortait, donc `p.tx/p.ty` n'étaient jamais recalculés. Le bâtiment est multijoueur
   depuis le 426 ; personne n'y avait bougé à deux.
3. **Le champ `sit` voyageait depuis le 428 sans être lu.** `pubMe` l'émettait, le handler
   `pos` ne le recopiait nulle part : un joueur assis se dessinait DEBOUT sur son banc, et
   `freeSeatOn` ne voyait aucune place occupée — deux joueurs s'asseyaient l'un dans l'autre.
   **Un champ qui circule sans être lu ne lève aucune erreur : il coûte des octets et ne fait
   rien.** À vérifier pour tout champ ajouté à `pubMe`.

⚠️ Ce qui est déjà attrapé par un banc de `tools/` n'y figure pas : un piège qu'un outil voit
à chaque lancement n'a plus besoin d'être retenu par un humain, et le laisser ici ferait croire
que la liste est la protection alors que c'est le banc.

**Réseau et instances**
- **L'instance cachée.** Hôte hors ferme : `FermeGame` reste montée dans un `display:none`
  (`fermeAway`), simule et diffuse toujours. `document.hidden` = `false`.
- **`netCanBroadcast()` vs `netHasAudience()`** : le premier teste `hiddenRef`, le second
  non. Ne pas les fusionner. **`broadcastSnapshot()` reste en envoi direct.**
- ⚠️⚠️ **UNE GARDE D'AUDIENCE ÉCRITE POUR UNE ZONE S'APPLIQUE À TOUTES, ET C'EST FAUX.**
  `anyRemoteNear` renvoie toujours `false` pour le monde maléfique (filtre `zone === "farm"`,
  lit `p.x/p.y`, or les spectateurs vivent en `p.ex/p.ey`). Même défaut au 427 avec les
  résidents partis en ville : un joueur SEUL EN VILLE ne comptait plus comme audience, donc
  l'hôte n'émettait rien, donc toute la ville restait figée pour lui — sans une erreur.
  D'où `anyRemoteNearZoned`, qui compare les zones AVANT les distances.
- ⚠️⚠️ **CE QUI EST UNE PURE FONCTION DU TEMPS NE SE STOCKE PAS** (430). Le cours du marché, le
  jour de marché et le jour de service de Carla sont HACHÉS à partir du numéro de jour : deux
  joueurs lisent le même chiffre sans qu'un octet ne circule. Stockés dans `shared`, chacun
  aurait coûté un champ de sauvegarde, un compteur chez l'hôte, un message, une réconciliation
  à la connexion d'un invité, et une sauvegarde d'avant le zip à rattraper. ⚠️ **Corollaire
  vital : une telle valeur ne doit dépendre QUE du temps.** Le jour où elle dépendra du stock
  d'un joueur, les deux écrans afficheront des chiffres différents **et chacun aura l'air
  cohérent avec lui-même**.

**Zones, boucles et entrées**
- ⚠️ **UN OUVREUR DE MINI-JEU APPELÉ À MI-FONDU NE DOIT PAS TESTER `zoneTransRef.active`.**
  (Un changement de ZONE, lui, doit le tester : c'est le garde-fou de `enterCourt`.)
- ⚠️⚠️ **QUAND UNE ZONE GAGNE SA PROPRE BOUCLE DE RENDU, ELLE HÉRITE DE TOUT CE QUE LA BOUCLE
  COMMUNE FAISAIT POUR ELLE.** Deux occurrences au 426 (la carte, écran noir en ville depuis
  le 234 parce que `drawFullMap` n'était **jamais appelée** ; `actAnimRef` jamais décrémenté
  en ville, donc un seul coup de hache par visite). **À vérifier écran par écran et minuteur
  par minuteur, zone par zone.**
- ⚠️⚠️ **TROISIÈME OCCURRENCE AU 429, ET IL FAUT LE COMPTER** : le CIEL. Voile nocturne, halos
  de lampadaires, orage, teinte de saison et neige étaient écrits dans le corps du rendu de la
  FERME. Valley Town, qui a sa propre boucle depuis le 234, n'en héritait de rien — **midi de
  printemps perpétuel pendant quatre zips**, avec des dizaines de lampadaires qui ne
  s'allumaient jamais. ⚠️ **UN DÉCOR QUI EXISTE POUR UNE MÉCANIQUE ABSENTE EST PLUS TROMPEUR
  QU'UN DÉCOR MANQUANT.** La parade n'est pas de recopier le bloc dans l'autre boucle (deux
  nuits à tenir d'accord) : c'est de le SORTIR.
- ⚠️⚠️ **UN SECOND CANAL D'ENTRÉE EST UN QUATRIÈME OUBLI EN PRÉPARATION** (430). Le pavé
  tactile écrit dans `keysRef` — les mêmes booléens que les flèches — au lieu d'avoir son
  propre vecteur. Sinon il aurait fallu modifier les TROIS boucles de déplacement, puis penser
  à la quatrième le jour où une zone s'ajoute : très exactement le motif qui a produit la carte
  noire, le minuteur d'action et le ciel absent. **En partageant la variable, le doigt ne PEUT
  pas se comporter autrement que le clavier.**
- ⚠️⚠️ **UNE FONCTION DÉCLARÉE DANS LA BOUCLE DE RENDU N'EST PAS APPELABLE DU COMPOSANT**
  (431, et ça a tué le saut de rebord pendant tout un zip). `tryTownJump` vit dans la closure
  de l'effet de rendu ; le 430 lui a donné deux appelants nés au niveau du composant. Chaque
  appui sur Espace levait un `ReferenceError` — **donc même le repli `doAction()` ne
  s'exécutait pas**. Rien à l'écran, seule la console en parlait. La parade est un `ref`
  réassigné à chaque montage (comme `persistFnRef`), jamais une copie des conditions : deux
  jeux de règles finiraient par proposer un saut que l'autre refuse.
- ⚠️ **UN EFFET VISUEL PORTE SA ZONE.** Sans le filtre de `spawnFx` (426), un joueur resté à
  la ferme voyait des copeaux jaillir d'un point au hasard de son champ à chaque coup de
  hache donné en ville.

**Cartes, générateur, décors**
- ⚠️⚠️ **UNE CARTE EN CACHE DE MODULE NE SE MUTE JAMAIS.** `getTownWorldCached` (et son jumeau
  du tribunal) rend un SINGLETON partagé par tous les remontages de l'onglet : y écrire ferait
  fuiter l'état d'une ferme à l'autre. Tout ce qui change vit dans l'état PARTAGÉ
  (`shared.townChop`, `shared.wardrobe`). Le banc le vérifie explicitement.
  ⚠️ Corollaire du 427 : même une donnée DÉRIVÉE de la carte (la liste des endroits où l'on
  s'arrête) se met en cache **à côté**, jamais dessus — `townSpots` a son propre cache.
- ⚠️⚠️ **UNE COUCHE QUI DÉCIDE D'UNE COLLISION DOIT SORTIR DU GÉNÉRATEUR** (425 : six cents
  haies bloquantes que rien ne dessinait). *Toute case bloquante doit être dessinée par
  quelqu'un*, et sa réciproque. **Désormais automatisé** — et il a resservi au 427 (80 cases
  de la boutique, du salon et de la gare) et au 431 (les deux poteaux de l'arche).
- ⚠️ **ON PERCE LE PASSAGE AVANT DE POSER LA CLÔTURE**, jamais l'inverse (le verger s'était
  refermé sur 309 cases). « Clôturer sauf devant la porte » se casse au premier décalage.
- ⚠️ **UN MONDE DOIT SORTIR COMPLET DE SON CONSTRUCTEUR.** `generateWorld` ne créait ni
  `sucreries` ni `orchards` — **créer une ferme sur un code neuf plantait**, pour tout le
  monde sauf nous.
- ⚠️⚠️ **UN DÉCOR POSÉ SUR UNE TRAME RÉGULIÈRE RENCONTRERA UN JOUR UNE AUTRE TRAME
  RÉGULIÈRE.** 426 : les lampadaires « tous les 8 pas » sont tombés pile sur la nouvelle
  artère x = 196 et l'ont coupée. **On teste le sol (qui sait déjà tout), ou on laisse le
  générateur décider.**
- ⚠️⚠️ **RENOMMER UN BÂTIMENT NE LE REDESSINE PAS** (429). L'« église » de Valley Town était la
  MAIRIE du 235 — fronton à colonnes, horloge, drapeau — renommée au 425 sans qu'un pixel
  bouge. La ville a eu deux mairies pendant quatre zips, dont l'une s'appelait église. C'est le
  « bâtiment muet » du 426 en plus sournois : **ici le bâtiment parle, et il ment.**
- ⚠️⚠️ **UN DÉCOR NE SE JUGE PAS CONTRE D'AUTRES DÉCORS, IL SE JUGE CONTRE LE PERSONNAGE QUI
  S'EN SERT** (429). Un objet deux fois trop grand au milieu d'objets deux fois trop grands a
  l'air juste. Mesuré : l'étal faisait ×1,3 la taille d'un adulte au lieu de ×2,1, la fontaine
  ×2,35 au lieu de ×1,6, le dossier du banc arrivait au SOMMET DU CRÂNE.
  `tools/render-echelle.mjs`. ⚠️ Corollaire : **vérifier le repère avant de corriger le
  dessin.** Le banc semblait faux de 40 % ; c'est le repère qui l'était — vu de trois quarts,
  la profondeur d'une assise se dépense en pixels VERTICAUX.

**Vie sociale**
- ⚠️⚠️ **UN PNJ QUI ABANDONNE SON TRAJET N'A PAS L'AIR BLOQUÉ, IL A L'AIR D'AVOIR CHOISI**
  (427, mesuré et corrigé au 428). La rôdaille en ligne droite du 252 échouait sur **79 % des
  trajets** ; à l'abandon, le résident jouait quand même son activité SUR PLACE, sept à
  vingt-six secondes. Personne n'a rien vu pendant deux zips : le symptôme ressemblait à de la
  contemplation. **Un repli plausible est plus dangereux qu'un plantage**, et ça vaut pour le
  COMPORTEMENT autant que pour le code.
- ⚠️⚠️ **UN DÉFAUT DE LA SOMME NE SE VOIT DANS AUCUNE LIGNE DE CODE** (428). 33 des 48 blocs
  n'avaient AUCUN endroit de vie, et 16 des 61 endroits étaient des tombes — un quart de la vie
  sociale au cimetière, sans que ce soit l'intention de personne. **Ce genre de défaut se
  contrôle en comptant, et le contrôle doit exister AVANT l'ajout** — sinon on remplace un
  déséquilibre par un autre (premier jet du 428 : 39 % des endroits sur le trottoir).
- ⚠️⚠️ **UNE RÈGLE SOCIALE SANS DÉLAI DE GRÂCE S'ÉTRANGLE AU POINT D'ARRIVÉE** (427, trouvé en
  jeu). Cinq résidents descendent le même quai à la même seconde : tous à portée de
  conversation, donc tous appariés d'un coup, donc tous figés à se saluer en boucle. Personne
  ne quittait la gare. **Un débarquement n'est pas une rencontre.**

### 15 bis. LE GÉNÉRATEUR — arrivés ici au 449, sur l'ordre du §14.2 de `CLAUDE.md`

⚠️⚠️ **CES CINQ PIÈGES VENAIENT DE `CLAUDE.md` §4, ET L'ORDRE DE LES DÉPLACER Y TRAÎNAIT DEPUIS
LE 444** (reporté au 446, au 447, au 448). Ils décrivent tous `generateTownWorld` / le semis /
les couches de sol : ils sont ici **à côté du code qu'ils gouvernent**, exactement comme les
pièges de zone au 431 et les règles de dessin au 441. ⚠️ **Rien n'a été recopié** — ce qui est
resté dans `CLAUDE.md` y est resté parce que c'est vrai à l'échelle du projet et non du
générateur. ⚠️ **Et un doublon a été SUPPRIMÉ au passage, pas déplacé deux fois** : « une variante
de décor est une couche » était écrit DEUX fois dans `CLAUDE.md` §4, une version courte en
Architecture et une longue en JavaScript. C'est la version longue qui a survécu, et c'est très
exactement ce à quoi sert une passe d'élagage.

- ⚠️⚠️⚠️ **LA CASE D'UN DÉCOR N'EST PAS LA SURFACE QU'IL COUVRE** (435 pour un cas, **440 pour la
  règle**). Le générateur raisonne en CASES ; le rendu dessine des sprites de 81, 67, 62 px — donc
  **une case occupée, quatre ou cinq couvertes**. Tout ce qu'une passe ultérieure sème tombe
  librement dans les cases couvertes : ça ne bloque rien, ça ne casse aucun trajet, **ça ne lève
  rien**, ça se voit — et c'est ainsi qu'un chêne s'est planté sur le tablier d'un pont. L'emprise
  se DÉRIVE du dessin (`townPropBox`, à partir de `planche.js`), jamais d'une largeur recopiée.
- ⚠️⚠️ **UNE LISTE NOIRE À LAQUELLE IL MANQUE UNE VALEUR NE LÈVE RIEN, ELLE LAISSE PASSER** (440).
  `plantTree` énumérait ce sur quoi on ne plante pas et avait oublié `G_BRIDGE`. **On énumère ce
  qui est PERMIS** : le jour où un `G_*` s'ajoute, il n'est pas plantable tant que personne ne
  l'écrit — c'est le seul sens qui résiste à l'ajout. Même famille que le `% 4` des étals (431).
- ⚠️⚠️ **UNE PASSE QUI PAVE DÉGAGE CE QU'ELLE PAVE** (437, 439, **440 trois fois**). C'est la
  famille de défauts la plus coûteuse du générateur : *une passe qui recouvre une passe antérieure
  sans le savoir*. Trois allées testaient `solid` avant de peindre — or un arbre n'est pas solide
  dans cette couche — et le gravier passait DESSOUS. Corollaire d'ordre : **ce qui est composé se
  pose avant ce qui est semé**, sinon le semis gagne l'arbitrage.
- ⚠️⚠️ **UN SECOND DE QUELQUE CHOSE SE PAIE EN NIVEAUX, PAS EN ZONES** (438). Une zone de plus
  aurait demandé de retrouver les **vingt-cinq** endroits qui testent `zone === "court"`, et en
  oublier un ne lève rien. Deux niveaux ne coûtent rien : tous les tests restent vrais, et deux
  joueurs dans deux bâtiments différents ne peuvent pas se confondre puisque leurs `y` diffèrent.
- ⚠️⚠️ **UNE VARIANTE DE DÉCOR EST UNE COUCHE, PAS UN NOUVEL IDENTIFIANT DE SOL** (434, 439).
  Peindre les rues de Valley Town en goudron/pavés/briques par trois `G_*` de plus aurait rouvert
  les **quarante** tests `ground === G_PATH` du moteur (marche, A\* piéton, A\* du taxi, arrêts,
  oiseaux, lampadaires, haies…) : en oublier un ne lève rien, ça fait juste une rue qu'on ne
  traverse plus. Le sol garde son identifiant, un tableau parallèle (`world.road`, comme `hedge` et
  `solid`) dit avec quoi on le PEINT — ou de combien il MONTE (`tw._arch`, le dos d'âne des ponts).
  ⚠️ Et **la passe qui remplit cette couche est la DERNIÈRE du générateur** : elle ne peint que ce
  qui est encore du chemin, donc tout ce qu'une esplanade a recouvert entre-temps s'exclut tout
  seul — zéro cas particulier, alors qu'écrite plus tôt elle en aurait exigé un par esplanade.

---

## 16. ZIP 433 — LES PIGEONS ET LES COLOMBES

Demande de Guillaume, en deux temps. D'abord : « des colombes et des pigeons par
terre sur la place centrale, qui s'envolent élégamment quand on se rapproche trop
d'elles ; ajoute-les aussi devant le courthouse ; travaille bien le vol ».
Puis, après essai : **« le comportement social des pigeons n'est pas très
réaliste […] là tes oiseaux se comportent comme les animaux de la ferme »**.

### Ce qui ne circule PAS sur le réseau, et pourquoi

⚠️⚠️ **AUCUNE POSITION D'OISEAU NE VOYAGE.** Vingt entités à soixante images par
seconde feraient exploser à elles seules le plafond de dix messages par seconde
(§3 de `CLAUDE.md`). Deux conséquences, et Guillaume a tranché la seconde
(« leur comportement doit pas être exactement partagé entre tous les joueurs ») :
- les **emplacements possibles** se déduisent de la carte, donc tout le monde a
  des pigeons au même endroit ;
- le **nombre**, les activités et les envols sont tirés LOCALEMENT. Deux joueurs
  sur la même place ne comptent pas les mêmes pigeons — c'est assumé, ça ne se
  remarque pas, et ça coûte zéro message.

⚠️ **L'envol, lui, écoute TOUS les joueurs** : leurs positions circulent déjà,
donc un vol s'envole aussi quand c'est le camarade qui approche, gratuitement.

### Le modèle : trois mécanismes, aucun cas particulier

⚠️⚠️ **CE QUI CLOCHAIT AU PREMIER JET N'ÉTAIT PAS UN RÉGLAGE, C'ÉTAIT LE MODÈLE.**
Chaque oiseau avait UNE CASE À LUI et y sautait à intervalle régulier : par
construction, espacement égal, mouvements réguliers, une seule activité. D'où le
« comme les animaux de la ferme ». Le modèle actuel (`E.flockStep`) en tient trois :

1. **une ACTIVITÉ**, tirée au sort, de durée variable — planté, picorer, marcher,
   faire la roue, se chamailler. ⚠️ `idle` est la plus importante : *« ils ne font
   pas toujours que picorer »*. Un oiseau qui a toujours quelque chose à faire
   est un automate ;
2. **des VOISINS** — on s'écarte de qui serre, on revient vers le groupe si l'on
   s'en éloigne, et il arrive qu'on en SUIVE un (`court`, la parade : on tourne
   AUTOUR de lui, jabot gonflé). ⚠️ **L'espacement n'est jamais réglé : il TOMBE
   de ces deux forces opposées** — c'est ce qui produit des grappes serrées et des
   isolés au lieu d'une grille ;
3. **une EXCITATION**, qui monte près de la nourriture et dans la foule. Elle
   pilote la vitesse, la cadence des coups de bec et la probabilité de se
   chamailler. ⚠️ **Un pigeon seul flâne, dix pigeons autour d'un quignon se
   battent : c'est le même code, à deux valeurs près.**

Et la vitesse passe par une ACCÉLÉRATION (`BIRD_ACC`), pas par une téléportation :
c'est elle qui donne « il suit l'autre, accélère, ralentit sa course ».

### Le pain jeté depuis un banc

⚠️ **ON NE MODÉLISE PAS LE QUIGNON, ON MODÉLISE CE QU'IL PROVOQUE** — c'est la
demande mot pour mot. Assis sur un banc de la ville, **Espace** éparpille des
miettes devant soi (`throwCrumbs`) : un point, une durée, cinq tas. Tout le reste
— la ruée, la bousculade, les absents qui reviennent, la cadence de becquetage
qui triple — tombe du modèle de volée.

⚠️⚠️ **CINQ TAS, PAS UN, ET C'EST UN DÉFAUT VU EN JEU.** Sur un point unique, douze
pigeons convergents s'empilaient en **file indienne**. Un quignon émietté fait
plusieurs tas ; chacun a SA miette, et l'attroupement s'étale en rosace.
`render-oiseaux.mjs` le mesure (allongement du nuage : ×1,13 ; une file donne 4).

⚠️ **LE PAIN EST GRATUIT, ET C'EST UN ARBITRAGE À REVOIR AVEC GUILLAUME.** Le gager
sur un `bread` du stock d'artisanat lierait la scène à l'économie (joli), mais
transformerait un geste d'ambiance en dépense — et un joueur assis qui appuie sur
Espace sans rien voir se passer croit que la touche est cassée.

### Le dessin

⚠️ **NEUF POSES PAR ESPÈCE**, refaites sur les références photo de Guillaume :
`stand` / `peck` / `walk` / `puff` / `alert` au sol, `down` / `mid` / `up` /
`glide` en vol. Ce que les références ont changé, et que le premier jet ratait :
- **un pigeon est LONG ET BAS, pas rond** ; le jabot déborde en avant et en bas
  des pattes ; la queue est longue et pointue ; **deux barres alaires épaisses** ;
  **les pattes sont rose vif** (la seule couleur saturée de l'animal) ; le col
  vire du vert au violet ; et **la tête sort du corps**, séparée par un creux de
  nuque — sans lui, c'est un galet gris ;
- **en vol, l'envergure écrase le corps** et **les rémiges sont SÉPARÉES** : on
  dessine l'aile pleine puis on ÉVIDE un pixel entre les dernières plumes. C'est
  le seul endroit du fichier où l'on RETIRE de la matière pour ajouter du détail.

⚠️ **Le pigeon est la règle, la colombe l'exception** (`BIRD_DOVE_SHARE = 0,14`) :
assez pour qu'elle surprenne, pas assez pour croire à un lâcher de mariage.

⚠️ **ET UN CANEVAS DÉCOUPE EN SILENCE.** Les poses sont dessinées serrées, puis
RECADRÉES de deux pixels, PUIS cernées (`padOutline`) : cerné dans son cadre
juste, le liseré d'un sprite qui touche le bord est lui-même découpé. Le banc
refuse désormais toute pose qui touche son bord — ce piège a été payé **trois
fois dans ce seul zip** (l'enseigne du taxi, le drapeau de la mairie, les ailes).

---

## 17. ZIP 434 — LE REVÊTEMENT DES RUES

Demande de Guillaume, sur planche de référence (huit variantes, quatre retenues) : « des
tuiles ou groupes de tuiles **assemblables** qui ont des motifs bien plus complexes qu'à
l'heure actuelle », la grande artère **goudronnée et élargie** avec sa ligne blanche
discontinue et ses **rebords gris**, l'allée du cimetière **en briques** et **recentrée**, et
toutes les autres rues en **pavés gris**.

Ce qu'il y avait : `pathTile()` — UNE tuile de 16×16, dix taches beiges, recopiée à
l'identique sur les 2 327 cases de rue de la ville. À l'écran, une moquette.

### Ce qui change, en une ligne chacun

| | avant | après |
|---|---|---|
| grande artère (rue de la gare, `TOWN_MAIN_ST_Y`) | 2 cases de terre battue | **4 cases de goudron**, ligne blanche sur l'axe, bordures de pierre |
| toutes les autres rues + les allées de maison et de parvis | terre battue | **pavés gris**, bordures de pierre |
| allée du cimetière | terre battue, **décalée d'une case à l'est** | **briques**, **centrée** |
| esplanade, parvis, champ de foire, quai | inchangés | inchangés — *voir le piège de la passe finale* |

### ⚠️⚠️ UNE COUCHE, PAS DES IDENTIFIANTS DE SOL — le vrai sujet de ce zip

La façon « évidente » était d'ajouter trois `G_*` (`G_TOWN_ASPHALT`, `G_TOWN_COBBLE`,
`G_TOWN_BRICK`). Elle coûte **quarante tests à rouvrir** : `ground === C.G_PATH` apparaît
quarante fois dans `fermeEngine.js` (marche, A* piéton, A* du taxi, arrêts de taxi, oiseaux,
lampadaires, panneaux, haies, promenade du lac…) et deux fois dans les bancs. **En oublier un
seul ne lève rien** : ça fait une rue qu'on ne peut plus traverser, un taxi qui refuse une
course, ou un pigeon qui ne se pose plus — la famille de défauts muets du §15.

La parade est celle des haies (425) : **un tableau parallèle**, `world.road[i]`, lu à l'index
qu'on a déjà. Le sol reste `G_PATH`, donc **la circulation, la navigation et le taxi ne voient
strictement aucun changement** ; la couche dit seulement avec quoi on PEINT. Les constantes
sont `TR_NONE / TR_ASPHALT / TR_COBBLE / TR_BRICK` dans `fermeConstants.js`.

### ⚠️ LA PASSE DE REVÊTEMENT EST LA DERNIÈRE DU GÉNÉRATEUR, ET C'EST TOUT LE TRUC

Elle ne peint que ce qui est **encore** `G_PATH`. Tout ce qu'une esplanade a recouvert entre
temps (`G_PATH_STONE`) n'est plus une rue et ne reçoit rien : c'est **littéralement** la
réponse à « la rue nord-sud ne doit pas couper l'esplanade ». On ne teste pas l'emprise de la
place, on ne soustrait aucun rectangle, on n'écrit aucune borne — la place a déjà mangé ces
cases. Écrite avant la place, la même passe aurait exigé un cas particulier par esplanade
(place, cinq parvis, marché, quai, quai de gare), et il en aurait manqué un.

### L'élargissement ne déplace pas l'axe, et c'est une contrainte dure

La chaussée passe de 2 à 4 cases **en gardant son milieu** : rangées 69..72 au lieu de 70..71,
axe à y = 71,0 dans les deux cas (`TOWN_MAIN_ST_Y0` est **dérivé**, jamais réglé).
C'est ce qui rend l'élargissement gratuit pour le taxi — `townRoadCenter` repose ses points au
milieu de la bande roulable, donc il roule exactement où il roulait.
⚠️ **`TOWN_MAIN_ST_W` doit rester PAIR.** Impair, le milieu tomberait au centre d'une case, la
ligne blanche se dessinerait au milieu d'une tuile et la voiture se décalerait d'une demi-case.

⚠️ **DEUX POSITIONS RÉGLÉES SUR L'AXE ONT DÛ SUIVRE, et aucune n'aurait levé d'erreur :**
- les **lampadaires** de l'artère étaient sur `TOWN_MAIN_ST_Y - 1`. Cette rangée est devenue de
  la chaussée : le test de sol de la boucle les aurait tous sautés **en silence**, et la plus
  grande rue de la ville se serait retrouvée non éclairée. Ils se déduisent maintenant du BORD
  de la chaussée, pas de son axe ;
- les **alignements d'arbres** valaient `ry - 2` / `ry + 3`, c'est-à-dire « deux cases en
  retrait » écrit en dur pour une rue de deux cases. La rangée sud serait tombée DANS la
  chaussée. Les deux bords sont dérivés.

### L'allée du cimetière penchait depuis le 425

`cm.x + (cm.w >> 1)` donne la case qui SUIT le milieu, pas le bord gauche d'une allée large de
deux : pour une bande de 2 dans un enclos de 14, le bord gauche est à `(14−2)/2 = 6`, pas à 7.
L'axe réel de l'enclos est x = 53,0. Les quatre rangs de tombes (48/50 et 55/57) et les deux
arbres (47 et 58) étaient **déjà** symétriques par rapport à lui — c'est l'allée qui était
fausse, pendant neuf zips. §4 : *une position réglée à la main est une position qui penchera.*

### Le dessin : la période, pas le nombre de détails

⚠️⚠️ **CE QUI SÉPARE UN SOL TRAVAILLÉ D'UNE MOQUETTE EST LA PÉRIODE.** Une tuile seule se
répète tous les 16 px et l'œil voit la grille avant de voir le dessin, **quelle que soit sa
finesse**. Les trois revêtements sont donc des **pavés de 4×4 tuiles** (64×64) dessinés d'un
seul tenant, dans lesquels le rendu découpe la case dont il a besoin (`x % 4`, `y % 4`) : les
pierres, les briques et les fissures traversent les bords de case, et la grille disparaît.

⚠️ **Le motif doit boucler sur lui-même**, sinon on a juste déplacé la couture de 16 à 64 px —
et une couture tous les quatre carreaux est PIRE qu'un motif régulier, parce qu'elle dessine
une deuxième grille. Toute forme passe par `roadWrap()`, qui la peint aussi à −64 et +64.

⚠️ **Tout est en `fillRect`** : ni `translate`, ni `rotate`, ni `fillText`. C'est ce qui rend
`tools/render-rues.mjs` possible — voir `tools/README.md`.

Trois défauts de dessin ont été refusés par le banc **avant** que Guillaume les voie, et les
trois valent d'être connus :
- **le goudron était un aplat** (écart-type 8,7 sur 13 couleurs). Ce qui manquait n'est pas du
  bruit, c'est le **granulat** : un enrobé est du gravier clair noyé dans du noir, et à 16 px
  par case c'est le seul détail qui porte la matière. ⚠️ Mais il en faut MOINS qu'on ne croit —
  260 cailloux trop clairs donnaient du poivre et sel qui scintille au défilement ; 170,
  plafonnés deux tons plus bas, font de la matière ;
- **les pavés étaient du papier bulle** : même hauteur, même biseau complet, mêmes quatre coins
  mangés → une grille de pastilles identiques, le défaut qu'on prétendait corriger à une
  échelle plus grosse. Trois irrégularités le cassent (une pierre sur trois plus basse d'un
  pixel, biseau clair PARTIEL, coins mangés au hasard) ;
- **les briques étaient un mur neuf** : treize rouges vifs posés à plat, alors que c'est une
  allée de cimetière, à l'ombre, foulée depuis cent ans. Teintes rabattues vers le brun-gris,
  trois d'entre elles franchement délavées, mousse dans les joints.

### Le rebord se pose contre ce qui n'est PAS dallé

⚠️ Testé sur le REVÊTEMENT, un carrefour où le goudron croise les pavés se serait retrouvé
**ceint de bordures** — une rue barrée par un trottoir à chaque intersection, avec le taxi
passant au travers. On teste donc le SOL : dallé (rue, allée, esplanade) → rien ; herbe, eau,
marche → bordure. La place n'est pas coupée, les allées débouchent, les carrefours restent
ouverts. ⚠️ Et le **nez de bordure est continu** : le joint des pierres de taille part de
`v = 1`, sinon il hache l'arête claire tous les huit pixels et le banc ne peut plus distinguer
un trottoir d'un simple biseau de pavé.

### Ce que ça ne fait pas

- **le champ de foire garde sa terre battue** : c'est un pré qu'on dalle un jour par semaine,
  pas une voie ;
- **la ferme n'est pas touchée** — `drawTownRoadTile` n'est appelée que par la boucle de la
  ville, et la couche `road` n'existe que sur la carte de Valley Town ;
- **pas de voies séparées.** Il y a une ligne blanche, mais le taxi roule sur l'axe comme
  avant : il la chevauche. Rouler à droite demanderait un réseau orienté, ce qui est un autre
  chantier ;
- **le goudron s'arrête aux quatre bords de l'esplanade** et reprend de l'autre côté. C'est le
  motif urbain voulu (une place n'est pas une chaussée), pas un oubli.

---

## 18. ZIP 435 — L'EAU : LE TRAIT D'EAU QUITTE LA GRILLE

Retour de Guillaume, mot pour mot : « qu'on cesse de faire des rives de lacs verticales ou
horizontales », avec une référence en image — une mare aux contours courbes, à la rive rocheuse
et au fond dégradé. Puis : « fais des contours plus courbes et réalistes. Et ensuite crée le
dessin de profondeur avec l'eau avec des reflets ».

**Chantier limité à l'étang du parc pour la FORME. Le dessin, lui, vaut pour toute l'eau de la
ville** — c'est la même fonction, et en écrire une seconde pour l'étang aurait été la
divergence en attente du §8.

### Ce qui n'allait pas, en trois nombres

| | avant | après |
|---|---|---|
| plus longue rive alignée | **16 px minimum PAR CONSTRUCTION** | **8 px** |
| écart-type de la nappe | **8,3** (de la gouache) | **27,4** |
| L bord / L large | *aucun écart* — un seul bleu | **160 / 54** |

⚠️ **57 % des arêtes eau/terre de la ville étaient un contact herbe→eau sans un pixel de
transition** (mesuré au 434, sur les 276 arêtes de la carte).

### 1. La forme : un rayon modulé, pas une équation

L'étang était `u² + v² ≤ 1`. **Une ellipse est convexe par définition** : elle ne peut former ni
crique, ni pointe, ni presqu'île, quels que soient ses rayons — et sa rastérisation lui donnait
quatre **ergots d'une seule case** (N/S/E/O) qui la faisaient lire comme un losange. Même
famille que le lac du sud, dont le rivage est `sin(x)`, donc une FONCTION DE x, donc incapable
de revenir sur elle-même : **75 colonnes plates sur 95**.

`TOWN_POND` décrit maintenant un **rayon** modulé par quatre harmoniques (`TOWN_POND_LOBES`) :
k=1 décentre, k=2 fait le haricot, k=3 creuse les criques, k=5 donne le grain. Non convexe dès
que la somme des amplitudes dépasse ~0,25.
⚠️ **Aucun tirage aléatoire** : `generateTownWorld` partage UN générateur (graine 0x7041) entre
tout ce qu'il pose ; y puiser quatre nombres de plus décalerait TOUS les arbres et TOUT le
mobilier de la ville. Les harmoniques sont écrites en clair, et se règlent à l'œil sur le banc.
⚠️⚠️ **Puis deux passes d'automate cellulaire, et elles ne sont pas cosmétiques.** Un contour
organique rastérisé sème des ergots et des encoches d'une case PARTOUT — pires que l'ovale
qu'on remplace, parce qu'à 16 px une case seule ne se lit pas comme « rive découpée » mais
comme un défaut, et qu'elle est infranchissable. Une case d'eau à moins de deux voisines
redevient de la terre, une case de terre à trois voisines se noie. **Deux passes** : une seule
laissait des marches, trois rongeaient les pointes qu'on voulait garder.

### 2. Le dessin : les carrés marcheurs sur les COINS

⚠️⚠️ **C'était la vraie cause, et elle n'est pas dans le générateur.** Une case était de l'eau
ou ne l'était pas, et l'eau était un `fillRect` pleine case : **le trait d'eau suivait la
grille, donc le rivage était un escalier de 16 px — et il l'aurait été quelle que soit la
finesse du contour calculé.**

Chaque **coin** de case vaut « eau » ou « terre » ; le trait d'eau est l'isocontour bilinéaire
entre les quatre coins. Trois propriétés tombent gratuitement :
- il est **continu** d'une case à l'autre (deux cases voisines partagent leurs deux coins, donc
  aucune couture possible — ce que quatre tuiles de rive dessinées à la main n'auraient jamais
  garanti) ;
- il est **courbe** (l'isocontour d'une bilinéaire est une hyperbole, donc un angle de rive se
  lit arrondi, jamais en biseau à 45°) ;
- il **traverse** les cases.

⚠️⚠️ **ET LE COIN AMBIGU EST TIRÉ AU SORT — c'est lui qui fait le naturel.** Un coin dont deux
cellules sur quatre sont de l'eau (c'est le cas de TOUS les coins d'une rive droite) n'a pas de
bonne réponse : on la tire d'un hachage de ses **coordonnées monde**. Même réponse pour les
quatre cases qui se le partagent — pas de fissure — et même réponse chez les deux joueurs, sans
rien diffuser. **Sans ce tirage, la méthode entière rendrait une rive droite… droite.**

16 configurations × 2 variantes × 8 profondeurs = **192 tuiles bakées**, un `drawImage` au
rendu. Même raisonnement que les revêtements du 434.
⚠️ La variante déforme le seuil par une bosse **nulle sur les quatre bords** (`16·u(1−u)·v(1−v)`) :
elle gondole l'intérieur du trait sans déplacer ses points de sortie. Une déformation constante
aurait ouvert une fissure d'un pixel tout autour du plan d'eau.

### 3. La profondeur et les reflets

`world.depth` (0 au ras de la rive, 255 au large) et `world.shore` (1 mouillée · 2 sèche ·
3 immergée) sont **deux couches parallèles, pas deux `G_*`** — l'arbitrage du 434 appliqué à
l'eau. Un `G_LAKE_SHORE` en ville aurait rouvert tous les tests de sol du moteur (marche, A*
piéton, A* du taxi, oiseaux, `townSpots`, `blockedTown`) ; en oublier un ne lève rien, ça fait
juste une berge infranchissable ou un lac qu'on traverse. Les deux couches sont calculées **en
toute dernière passe**, après le revêtement, donc sur le sol final.

- **Distance de chanfrein (5-7), pas une vague à quatre voisins** : la distance de Manhattan
  donne des lignes de niveau en LOSANGE, c'est-à-dire un escalier de plus, au milieu de l'eau.
- **Échelle absolue** (`TOWN_WATER_SHELF = 2,6 cases`), jamais une normalisation par la plus
  grande flaque : normalisé sur le maximum de la carte, l'étang — 4 cases de rayon contre 12
  pour le lac du sud — serait resté un haut-fond uniforme, et il aurait changé de couleur le
  jour où l'on creuse le lac d'une case.
- **La rampe plonge vite.** Premier jet : huit crans étalés régulièrement → un anneau BLANC de
  deux cases autour d'une tache bleue. La moitié claire d'une rampe régulière occupe la moitié
  de la surface ; sur une mare, c'est tout le bord.
- **Deux liserés opposés** : la lumière du projet vient du nord-ouest (c'est le biseau des pavés
  du 434), donc la berge nord-ouest porte son ombre SUR l'eau et la rive sud-est reçoit l'écume.
  ⚠️ L'écume est **discontinue** (un pixel sur trois saute) : continue, elle détourait l'étang
  comme un autocollant.
- **Les reflets** : les arbres du nord se couchent sur l'eau vers le sud en ondulant, et une
  lame de lumière glisse, **déphasée par un hachage de la case**. L'ancien voile du 425
  (`sin(now/900 + (x+y))` sur la case entière) peignait une **damier diagonale de deux bleus**
  sur toute la nappe — deux cases en diagonale partagent la même valeur de `x+y`. Supprimé.
  ⚠️ Les reflets ne se posent **que sur une case de pleine eau** : ailleurs, un `fillRect`
  déborderait du contour, c'est-à-dire redessinerait la grille qu'on vient de casser.

### Trois fois la même leçon, dans le même zip

**On casse la grille à un endroit, on la redessine à l'autre.** Payé trois fois :
1. le fondu de profondeur en quatre bandes alpha, une par voisin → un **tissu écossais** de
   rayures. *Un fondu posé sur les quatre côtés n'est pas un dégradé, c'est un cadre, et deux
   voiles alpha qui se croisent fabriquent une troisième teinte que personne n'a choisie.* On
   ne fond que sur l'**axe dominant**, en opacité pleine, au niveau moyen entre les deux cases ;
2. la berge en demi-plan plein sur huit orientations bakées → **huit triangles nets**, un par
   case. La couverture est devenue une **densité** : la distance au bord donne une probabilité,
   on tire pixel par pixel, et le bord de la berge n'existe plus comme trait ;
3. le liseré **vert vif** sous toute la promenade du lac : le rendu peint l'herbe sous les cases
   d'eau (il le faut — le trait traverse la case, il reste du sec à montrer), et là où le
   contour se retirait, la pelouse ressortait entre les grains de limon. La rive immergée
   (bande 3) a sa propre matière et couvre **plein** au contact de la terre.

### Ce que ça ne fait pas

- **le lac du sud garde sa forme** : son rivage nord reste `sin(x)` et ses trois autres bords
  restent les coupes droites du rectangle `TOWN_LAKE` (bord sud : la droite y = 165 sur 96
  colonnes). Il gagne le dessin — berge, profondeur, écume, reflets — pas la géométrie. C'est
  le prochain chantier, et il est plus lourd : la promenade, le ponton, les bancs et les
  lampadaires sont tous accrochés à `shore(x)` ;
- **la fontaine de la place est hors jeu** : ses deux cases sont de l'eau pour la COLLISION
  seulement, sa vasque a son propre dessin. Une berge de galets autour d'une fontaine de pierre
  serait exactement le rectangle bleu que le 425 a corrigé ;
- **la ferme n'est pas touchée** : sa rivière garde la tuile animée du 232, et les couches
  `depth`/`shore` n'existent que sur la carte de Valley Town ;
- **aucun roseau, aucun nénuphar, aucun rocher émergé.** La référence en a ; on n'a livré que la
  rive et le fond.

---

## 19. ZIP 436 — L'AUDIT GRAPHIQUE : L'EAU, LA PIERRE, LE TAXI

Demande de Guillaume, en deux temps. D'abord : « fais un audit graphique et visuel du jeu […]
améliore la cohérence de Valley Town […] sois autonome et surprends-moi », avec trois pistes
nommées — **le lac du parc trop grand et pas assez réaliste** (référence en image : une mare à
rive rocheuse, fond dégradé, nénuphar), **le taxi peut être plus travaillé**, et **l'écart
flagrant de qualité de textures entre le sol pavé et les escaliers du courthouse**. Puis :
« les défauts peuvent être le placement d'un lampadaire comme la couleur de l'herbe, l'échelle
d'un objet ou tout autre élément ».

### ⚠️⚠️ CE QUE L'AUDIT A TROUVÉ EN PREMIER N'EST PAS UN DESSIN, C'EST UNE RÈGLE

**Tout ce qui était mal dessiné dans Valley Town était mal dessiné AU MÊME ENDROIT : dans la
closure de la boucle de rendu.** Les marches, le parement de falaise, le limon et le dallage
d'esplanade y vivaient depuis le 425 ; les revêtements de rue (434) et l'eau (435) en étaient
sortis pour être regardables par un banc, et ce sont exactement les deux surfaces que personne
ne trouve pauvres. Ce n'est pas une coïncidence, c'est une **mécanique** :

> **Un dessin qu'aucun banc ne peut appeler est un dessin qui vieillit tout seul.** Il ne se
> dégrade pas — il reste au niveau du jour où il a été écrit, pendant que tout ce qui est
> mesuré monte. L'écart que Guillaume a vu n'est pas un écart de soin, c'est un écart de DATE,
> et il se lit sur une carte du dépôt : ce qui est dans `fermeArt` a été refait, ce qui est
> dans la closure ne l'a pas été.

C'est le piège n°1 de `CLAUDE.md` §4 sous sa forme lente. Les deux occurrences connues étaient
des plantages (`tryTownJump`, `canStandTown`) ; celle-ci ne lève rien du tout et coûte plus
cher, parce qu'elle se paie en qualité pendant douze zips.

### 1. L'étang du parc

| | 435 | 436 |
|---|---|---|
| rayons | 5,9 × 4,0 (≈ 14 cases de large) | **4,3 × 3,1** (≈ 9) |
| plateau de profondeur | 2,6 cases | **1,5** |
| crans de la rampe | 8 | **16**, dérivés de 5 repères |
| arête de case / grain interne | **×3,05** | **×1,27** |
| nénuphars · rochers · roseaux | aucun | oui, tirés d'un hachage de case |

⚠️⚠️ **LA PROFONDEUR RENDAIT UNE MOSAÏQUE DE CARRÉS, ET LES QUATORZE CONTRÔLES DU 435 DISAIENT
OK.** Ils mesuraient la rectitude du rivage, la continuité du trait, l'écart bord/large et
l'écart-type de la nappe. Aucun ne parlait de la grille INTÉRIEURE — c'est-à-dire du défaut que
le zip entier prétendait corriger, déplacé de deux mètres vers le large. Le 435 fondait déjà par
deux bandes de 5 px sur l'axe dominant ; **une bande est un rectangle** (trois marches au lieu
d'une, toujours alignées sur la case), et un seul axe laisse franche l'arête d'une case en coin.

⚠️ **LA PARADE EST UN TRAMAGE STOCHASTIQUE, PAS UN VOILE ALPHA.** Chaque pixel prend la couleur
d'un cran — le sien ou celui d'un voisin — avec une probabilité qui décroît linéairement en
s'éloignant de ce voisin. En espérance c'est l'interpolation bilinéaire de la profondeur ; en
pixels c'est du grain, la matière que l'eau a déjà. Et comme chaque pixel est OPAQUE, **les
quatre côtés peuvent être servis d'un coup** : deux tramages superposés ne fabriquent pas de
troisième teinte, contrairement à deux voiles alpha (le tissu écossais du 435). Coût : 4 × 16
tuiles de 16 px, cuites une fois.
⚠️ **Seize crans, et c'est un calcul, pas un goût** : à plateau de 1,5 case et huit crans, deux
cases voisines sautent CINQ crans, et une interpolation entre deux valeurs distantes de cinq
n'a que trois teintes à offrir sur seize pixels. Le tramage rendait encore des plaques.
⚠️ **Rétrécir l'étang a rendu le plateau faux, et le banc l'a refusé sur-le-champ** (« 26 cases
de haut-fond, 0 au large »). On aurait pu desserrer le contrôle ; c'est le seuil du taxi au 434
en pire, parce qu'ici le banc avait raison. Le lac du sud y gagne aussi : son anneau pâle de
deux cases et demie était un lac peint au pochoir.
⚠️ **La rampe est DÉRIVÉE de cinq repères** au lieu d'être écrite cran par cran (§8), et les
repères ont été **rabattus** : ceux du 435 partaient d'un turquoise presque blanc, et le
haut-fond se lisait comme de la glace. *Une eau claire vue de dessus prend la couleur du FOND ;
le bleu arrive avec la profondeur, quand le fond disparaît.*

⚠️⚠️ **LE REFLET D'ARBRE ÉTAIT DEUX RECTANGLES**, à trois lignes de la note qui explique
pourquoi il ne faut pas en poser : `fillRect(px + 3, py, 10, T)`, un bloc vert à arêtes franches
aligné sur la case, c'est-à-dire **la grille redessinée en vert** au milieu de la nappe. Il est
maintenant une densité — une largeur par rangée, un pixel sur quatre qui saute, et il s'effiloche
vers le sud.

⚠️ **CE QUI FLOTTE N'EST PAS UN PROP, ET C'EST DÉLIBÉRÉ.** L'eau bloque déjà : un nénuphar ou un
rocher posé dessus n'a aucune collision à porter, donc rien à faire dans `tw.props` (qui
coûterait une passe de générateur, une entrée au contrôle « toute case solide est dessinée » et
un tri de profondeur). Ils sont tirés d'un **hachage de la case**, comme les emplacements
d'oiseaux du 433 : mêmes nénuphars chez les deux joueurs, zéro octet de réseau. Le rocher
n'émerge qu'en haut-fond, le nénuphar ne s'installe qu'au calme, **et leurs seuils se
chevauchent exprès** — sinon l'étang se lirait en anneaux concentriques, le défaut qu'on vient
de corriger sur les bleus, revenu sur les objets. Les roseaux sont sur la berge MOUILLÉE et
nulle part ailleurs : sur la berge sèche ils pousseraient dans la pelouse, sur la rive immergée
au fond de l'eau.
⚠️ **Le seuil de haut-fond est une FRACTION de la rampe, pas un cran.** Écrit « d ≤ 2 », il
voulait dire « le tiers clair » à huit crans et « le huitième » à seize : une ligne, et les
rochers disparaissaient de l'étang sans que rien ne le signale.

### 2. La pierre de la Haute-Ville — marches, falaise, limon, dallage

Tout est sorti de la closure vers `fermeArt` (`drawTownStairTile`, `drawTownCliffFace`,
`drawTownStairCheek`, `drawTownFlagTile`) et **`tools/render-escaliers.mjs` les regarde** — voir
`tools/README.md` pour les vingt-deux contrôles et les trois fois où ce banc s'est trompé de
grandeur.

Ce qu'il y avait, et ce que c'était vraiment :

| | avant (425) | après (436) |
|---|---|---|
| marches | `fillRect` gris uni + 4 traits blancs et 4 noirs, **identiques sur toutes les cases de toutes les volées** | pavé de 4×4 tuiles bouclant, blocs de largeur inégale, nez ébréché, ombre portée, mousse, usure au milieu de la volée |
| parement de falaise | aplat `#8f8a80`, ligne pleine largeur tous les 5 px, **UN joint vertical par case toujours au même x** | six assises appareillées, joints décalés à chaque assise, bossage, pierres de remploi, suintement |
| limon | trois `fillRect` | pierres empilées à joints sombres |
| dallage d'esplanade | `(x + y) % 2` entre deux gris — **un damier de période 16 px** | grandes dalles de 21 px de rang, seize teintes, fêlures brisées, mousse dans les joints |

⚠️⚠️ **LE DALLAGE EST LE PLUS IMPORTANT DES QUATRE, ET IL N'ÉTAIT PAS DANS LA DEMANDE.** Quand
Guillaume écrit « un écart flagrant entre le sol pavé et les escaliers du courthouse », **les
deux tiers de ce qu'il regarde sont le dallage** : le parvis du tribunal, la terrasse de la
Haute-Ville, la place, les cinq parvis, le champ de foire et le quai en sont faits, et la volée
neuve arrivait dessus. Un escalier ne se juge pas seul (leçon du 429).
⚠️ **Sa matière est délibérément AUTRE que celle des rues** : de grandes dalles, pas des pavés
ronds. Une place n'est pas une chaussée — c'est déjà l'argument du 434 pour que le goudron
s'arrête à ses quatre bords — et deux sols qui se touchent doivent se distinguer, sinon on a
travaillé pour rien.
⚠️ **La plage de teintes est LARGE (seize gris, `#9a988f` → `#c8c6bd`), et c'est le banc qui l'a
imposée.** À douze gris tous à ±5 de luminance, chaque dalle était jolie et l'ensemble était un
aplat : une place est faite de PEU de grandes pierres, donc sa matière tient dans l'écart d'une
pierre À L'AUTRE, pas dans le grain de chacune. **C'est l'inverse exact du goudron du 434** (un
seul matériau, la richesse dans le grain) — et c'est pour ça qu'on ne peut pas recopier le
réglage d'une surface sur une autre.

⚠️⚠️ **ET LE BANC A TROUVÉ UN DÉFAUT QUE PERSONNE NE CHERCHAIT : 22 MARCHES SUR 52 ÉTAIENT
DESSINÉES EN TRAVERS DE LEUR VOLÉE**, sur les trois volées de la ville. Le sens de la montée se
déduit du gradient d'altitude (§7 : jamais de seconde description d'un même escalier), et il
était lu sur les quatre voisines immédiates, **terrain compris** : ça marche au milieu d'une
volée et ça bascule sur son BORD, où la case du dessus est de la terrasse et celle du dessous du
trottoir, donc le gradient transversal cesse d'être nul.
⚠️ **La bonne question n'est pas « de quel côté ça monte » mais « dans quel sens les marches se
suivent ».** Deux cases d'escalier VOISINES ne diffèrent d'altitude que le long de la montée : en
travers, une volée est de niveau par construction. On ne regarde donc que les voisines qui sont
elles-mêmes des marches, et la réponse est exacte au lieu d'être statistique. On n'interroge
toujours pas `TOWN_STAIRS`.
⚠️ **Avec les quatre traits gris du 425, ce défaut était invisible ; en pierre, c'est la
première chose qu'on voit.** *Enrichir une texture rend visibles les erreurs de géométrie qu'elle
cachait — il faut donc s'attendre à en trouver, et un banc pour les voir.*

### 3. Le taxi

« Le taxi peut être plus travaillé. » Le dessin du 433 était juste de proportions et **plat de
matière** : un aplat sur toute la caisse, un aplat sur tout le pavillon, deux vitres unies, deux
disques noirs. À côté d'un sol qui a reçu son granulat (434) et d'une eau qui a reçu sa
profondeur (435), le véhicule était devenu l'élément le plus pauvre de la ville.

Six ajouts, chacun répondant à une chose que l'œil cherche sur une voiture avant d'en chercher
une autre : le flanc est une **rampe** verticale et non un aplat · les **passages de roue** sont
creusés (c'est le trou d'ombre au-dessus du pneu qui dit « la roue est dans la carrosserie » ;
sans lui la voiture est posée SUR ses roues) · un **reflet de vitre** en diagonale (une vitre
unie est un trou, une vitre avec sa diagonale est du verre) · l'**ombre de dessous** entre les
roues, qui ancre au sol · l'**enseigne allumée**, ambre, **avec son halo peint sur le pavillon**
(une lampe qui n'éclaire rien est une boîte jaune) · les **clignotants ambre** et la trappe à
essence. Plus, sur la roue, un moyeu décentré vers la lumière et une arête de gomme éclairée.

⚠️ **FACE ET DOS PARTAGENT MAINTENANT LEUR OSSATURE.** Le 433 les écrivait deux fois avec les
mêmes cotes recopiées — le doublon du §8 — et **ils avaient déjà commencé à diverger** (la face
avait ses bas de caisse `Y2` aux deux angles, le dos non). Une carrosserie, et on n'y pose que
ce qui change.
⚠️ **LE DAMIER EST PASSÉ DE TROIS RANGÉES À DEUX, ET C'EST MESURÉ, PAS DÉCIDÉ.** La caisse ne
fait que sept rangées entre la ceinture et le bas de caisse ; à trois, il en mangeait 43 % et il
ne restait plus que deux rangées de jaune en dessous — la voiture portait une jupe sombre.
⚠️ **Le passage de roue reste SOUS le damier**, par contrainte de place : le pneu monte déjà
jusqu'à la rangée 15. Plus grand, il traversait la bande — vu au banc, ça faisait deux bosses
jaunes au milieu des carreaux.
⚠️ **Rien n'a bougé des trois lignes** (toit 4 / ceinture 11 / bas de caisse 18) ni de la ligne
de sol à 23 : `render-taxi.mjs` échoue si l'une d'elles diverge, et il a raison — cinq vues
doivent décrire le même véhicule.

### 4. Les deux trouvailles de l'audit

- ⚠️⚠️ **LES LAMPADAIRES DE LA GRANDE ARTÈRE N'ÉCLAIRAIENT QU'UN TROTTOIR.** Depuis
  l'élargissement du 434, la plus grande rue de la ville fait QUATRE cases et sa rangée de
  poteaux était toute entière sur le bord nord. Sur une rue de deux, une rangée unique passe
  pour de l'éclairage central ; sur une rue de quatre, elle se lit pour ce qu'elle est — une
  moitié d'avenue dans le noir et une file de poteaux qui souligne le trottoir nord comme une
  clôture. C'est le corollaire exact de la note du 434 : les DEUX bords sont dérivés, pas
  seulement l'un. **Ils alternent maintenant d'un trottoir à l'autre — on alterne, on ne double
  pas** : deux rangées en vis-à-vis coûteraient quarante props et donneraient une allée de
  cimetière monumentale.
- ⚠️ **LA PELOUSE DES PARTERRES ÉTAIT UN TISSU À RAYURES.** La tonte se dessinait `x % 2`,
  c'est-à-dire une bande PAR CASE : période 32 px, bandes toutes de la même largeur, toutes
  alignées sur la grille. Ce qui fait une pelouse tondue, c'est **la largeur de la tondeuse** et
  le fait qu'elle passe en aller-retour : bandes de trois cases (≈ 1,2 m à l'échelle du jeu),
  alternées, avec un liseré à la jointure des deux passages. La bande se calcule sur la
  coordonnée MONDE, jamais sur la case du parterre — sinon chaque massif a sa propre rayure et
  on lit un patchwork.

### Ce que ça ne fait pas

- **le lac du sud garde sa forme.** Il a le dessin (berge, profondeur, écume, reflets, et
  maintenant le tramage et les nénuphars), pas la géométrie : son rivage nord reste `sin(x)` et
  ses trois autres bords les coupes droites du rectangle. C'était déjà le prochain chantier au
  435, et il l'est toujours — la promenade, le ponton, les bancs et les lampadaires sont tous
  accrochés à `shore(x)` ;
- **la ferme n'est touchée par rien de tout ça.** Ses chemins restent sur la tuile unique de
  16 px du zip 232, et **aucun banc ne regarde le sol de la ferme** ;
- **le taxi n'a toujours pas de conducteur visible, ni de passager.** Les vitres sont du verre,
  pas une cabine ;
- **aucun sprite n'est passé par Blender.** Proposé par Guillaume ; refusé pour la raison du §9
  de `CLAUDE.md` — à 16 px ce qu'on achèterait est l'éclairage, ces surfaces sont des motifs
  bouclants qu'un rendu ne sait pas fabriquer, et un PNG dans `fermeArt` ouvrirait un troisième
  pipeline. **La contrainte « tout en `fillRect` » n'est pas de l'ascèse : c'est ce qui rend les
  bancs possibles**, et ce zip vient de montrer ce que coûte un dessin qu'aucun banc ne voit.


---

## 20. ZIP 437 — LA RIVE, LE PARC, LES ARBRES

Demande de Guillaume, en trois morceaux et une phrase de méthode : « l'effet de profondeur des
lacs et étangs n'a pas vraiment de cohérence ou de réalisme si le rebord est toujours totalement
droit, tracé comme à la règle, **vérifie ton biais** » ; le parc « à redessiner pour le rendre
plus fleuri et intéressant, et à décaler un bloc plus loin car trop collé au centre » ; et « plus
de feuilles, et des formes différentes sans perdre l'identité générale » pour les arbres, sur le
modèle des essences d'une image de référence (sapin, saule, magnolia, mimosa, pommier). Plus une
contrainte de rendu : « net et bien détaillé, **pas d'effet blur ou sale** ».

### ⚠️⚠️ LE BIAIS ÉTAIT ÉCRIT DANS LE DÉPÔT, EN TOUTES LETTRES, DEPUIS DEUX ZIPS

Le 435 avait corrigé l'étang du parc et **nommé** le défaut du lac du sud dans le même
commentaire : *« son rivage est `sin(x)`, donc une FONCTION DE x, donc incapable de revenir sur
elle-même — 75 colonnes plates sur 95 »*. Le 436 a refait la pierre et a écrit noir sur blanc,
dans « ce que ça ne fait pas », que **le lac gardait sa forme**. Deux zips ont donc mesuré le
défaut, l'ont documenté, et sont passés à côté.

> **Un défaut mesuré et laissé en place revient toujours, et il revient par la bouche de
> Guillaume.** La ligne « ce que ça ne fait pas » n'est pas un aveu qui absout : c'est une dette
> datée. Le biais n'était pas de ne pas voir — c'était de croire qu'écrire suffisait.

### La rive : un CHAMP, plus une ligne

`shore(x)` rendait un `y` par colonne. Une telle courbe ne peut pas se replier : ni crique qui se
referme, ni langue de terre, ni îlot, et une pente bornée par l'amplitude de ses deux sinus. Elle
est remplacée par **l'isoligne d'un champ signé `s(x, y)`** (voir `TOWN_LAKE_*`) : dès que la
pente du bruit en `y` dépasse 1, l'isoligne se replie. Deux passes de lissage cellulaire — les
mêmes qu'au 435 pour l'étang, pour la même raison (un contour organique rastérisé sème des ergots
d'une case, qui se lisent comme des pixels oubliés).

⚠️ **ET LE QUAI RESTE DROIT, DÉLIBÉRÉMENT.** Un ouvrage maçonné EST droit — c'est ce qui le fait
lire comme un quai. Ce qui n'allait pas, c'est que la ville en avait posé **quatre-vingt-seize
cases**, donc pas une seule berge naturelle sur tout le lac. La pierre ne court plus qu'**autour
du ponton** (emprise dérivée de `TOWN_PIER`, raccord cubique sur sept cases), et les deux ailes
sont rendues à la nature : **sentier de gravier, blocs erratiques, roselières, saules, prairie
fleurie**. Mesuré par `render-parc.mjs`, hors quai : plus longue rive plate **24 → 4 colonnes**,
**10 criques profondes**, la rive parcourt **7 rangées**.

⚠️⚠️ **ET LA PROFONDEUR AUSSI ÉTAIT UN POCHOIR.** Un plateau de largeur constante dessine un
liseré pâle qui suit le rivage à distance fixe : corriger la forme de la rive sans corriger ça,
c'est remplacer un trait droit par un trait courbe et **garder le pochoir**. La largeur du
plateau est désormais modulée par un bruit lisse (`TOWN_SHELF_VAR`) — une anse s'ensable, un cap
plonge. Écart-type mesuré : **0,91 case** pour une moyenne de 4,4.

### Le parc : huit cases plus loin, et quatre couleurs

`TOWN_PARK` passe de x=108 à x=116. La place finit en x=107 : il n'y avait **pas une seule case**
entre le dallage de la place et la pelouse du parc, donc deux espaces publics qui se lisaient
comme un seul, immense et mou. ⚠️ **Et c'est la seule ligne qu'il a fallu toucher** :
`TOWN_POND` et `TOWN_KIOSK` sont désormais **dérivés** de `TOWN_PARK`. Avant, ils portaient leurs
coordonnées absolues — le paramètre qui en double un autre, et un déménagement du parc les aurait
laissés sur place, dans l'herbe, sans qu'aucune erreur ne le dise.

Ce qu'on y ajoute est de la **destination**, pas de la décoration : un tour d'étang qu'on peut
suivre (dérivé de l'eau déjà creusée, pas d'une ellipse écrite à la main), un **belvédère** dallé
avec deux bancs face à l'eau, **quatre parterres** d'espèces différentes — un par quadrant, pour
que le parc ait quatre coins distincts — et une frange de prairie fleurie sous les arbres du
pourtour. Le sol des allées passe de la terre battue du zip 232 au **gravier** (`TR_GRAVEL`).

⚠️ **LES MASSIFS SONT UNE COUCHE, PAS UN SOL NI UN DÉCOR** (`bloom`, comme `road` et `hedge`).
Un `G_*` de plus aurait rouvert les quarante tests `ground === G_PATH` du moteur ; deux cents
props auraient été deux cents objets à trier par ancrage à chaque image. Et la couche se peint en
avant-dernière passe : elle ne marque que ce qui est **encore** de la pelouse, donc une allée, un
kiosque ou une berge tracés entre-temps l'effacent tout seuls.

### Les arbres : un moule, onze essences

`oakTree` était trois `arc()` et douze pixels épars ; `pineTree`, quatre triangles. Onze essences
les remplacent **à Valley Town seulement** (la ferme n'est pas touchée — décision du 424 : ne pas
mêler deux changements visuels dans la même livraison), toutes cuites sur **un seul moule** qui
fixe la lumière et la matière ; la table ne décrit que ce qui distingue une essence : silhouette,
palette, floraison, port retombant.

⚠️ **L'ESSENCE SE DÉDUIT, ELLE NE SE DIFFUSE PAS ET NE SE STOCKE PAS.** Elle se lit dans ce que la
case a déjà — son objet (`O_TREE`/`O_TREE2`, donc collision et coupe **inchangées**), sa berge,
son quartier — plus un hachage pur. Un saule au bord de l'eau, un pommier au verger, un cyprès au
cimetière et sur la terrasse : les trois endroits où l'essence **dit** quelque chose.

⚠️ **CE QUI FAIT LE FEUILLAGE EST LE CROISSANT D'OMBRE.** Premier jet : des paquets de deux ou
trois pixels tirés au hasard — un coussin vert avec du grain dessus, c'est-à-dire exactement
l'effet « sale » que Guillaume avait exclu. Un houppier est un **empilement de masses** : des
disques de 2 à 4 px, chacun avec un arc plus sombre en dessous. Sans cet arc, trente disques
clairs se recollent en une seule tache.

### Ce que ça ne fait pas

- **la ferme n'est touchée par rien.** Ses chemins restent sur la tuile de 16 px du zip 232, ses
  arbres restent les deux ronds verts du 232, et **aucun banc ne regarde le sol de la ferme** ;
- **les trois autres bords du lac** (est, ouest, sud) restent les coupes droites du rectangle :
  seul le rivage NORD, celui qu'on longe, a été refait. Le sud touche le bas de la carte ;
- **rien ne flotte sur le lac.** Pas de barque, pas de canard, pas de pêcheur — le lac est un but
  de promenade, pas encore un lieu ;
- **le kiosque à musique n'a toujours aucun usage** : il a sa place, ses allées et son parvis, et
  c'est un rendez-vous daté qui manque (`CLAUDE.md` §13), pas un décor ;
- **aucun sprite n'est passé par Blender**, proposé par Guillaume, refusé pour la raison du §9 :
  à 32 px ce qu'on achèterait est l'éclairage, et un PNG dans `fermeArt` ouvrirait un troisième
  pipeline — c'est la contrainte « tout en `fillRect` » qui rend les bancs possibles.


---

## 21. ZIP 438 — LES ARBRES REFAITS (SECONDE FOIS), L'HERBE, ET L'HÔTEL DE VILLE

### ⚠️⚠️⚠️ « C'EST DÉGUEULASSE » — ET LE BANC DU 437 APPLAUDISSAIT

Verdict de Guillaume sur les arbres du 437 : « c'est dégueulasse […] on dirait une friche […] ton
rendu est vraiment sale ». Il avait raison, et la cause est nommable :

> Le 437 dessinait une SILHOUETTE (un masque elliptique lobé) puis la texturait par TIRAGES —
> trente disques, vingt-six pixels épars, un cerne. À 32 px, un semis de pixels de tons voisins ne
> fait pas de la matière : il fait du BRUIT. Et son banc mesurait le « grain » — le nombre de
> frontières de ton par pixel — **en le prenant pour de la qualité**. Le grain montait, la propreté
> baissait, et le banc applaudissait.

C'est le §10 de `CLAUDE.md` retourné : *un banc qui PASSE pendant que Guillaume voit un défaut ne
dit pas que la chose est bonne — il dit qu'on mesure autre chose.* Le contrôle a donc été
remplacé, et il a fallu **trois** rédactions pour trouver la bonne grandeur :

| version | ce qu'elle mesurait | pourquoi elle était fausse |
|---|---|---|
| 437 | le grain (frontières de ton / pixel) | récompensait le bruit |
| 438-a | le pixel isolé | accusait la pointe d'un rameau, le cœur d'une fleur — **elle interdisait le pixel art** |
| 438-b | les îlots de moins de 4 px | accusait les éclats d'un dégradé (20 % sur des dessins propres) |
| 438-c | **les îlots flottant dans un APLAT** (tout leur pourtour d'une seule couleur), en **huit** voisins | c'est exactement ce que l'œil appelle « sale » |

⚠️ La connexité à huit voisins n'est pas un détail : à quatre, un cerne d'un pixel qui descend en
diagonale est une suite de pixels qui ne se touchent que par les coins — le banc accusait le
contour lui-même, 45 « points perdus » sur un sapin impeccable.

Mesuré, ancien chêne **1,3 %** de points perdus, nouvelles essences **0 à 0,4 %**.

### Le procédé a changé : la silhouette n'est plus dessinée, elle est le RÉSULTAT

Un houppier est **l'union d'une dizaine de bouquets**, et chaque bouquet est une forme pleine,
cernée, ombrée en trois tons francs. Aucun pixel n'est tiré au hasard : tout ce qu'on voit est le
bord d'une forme. Trois conséquences :

1. le contour extérieur est festonné tout seul — plus d'harmoniques à régler ;
2. **chaque bouquet porte son propre arc d'ombre**, et c'est LUI qui détache une masse de la
   suivante. Sans cet arc, dix bouquets clairs se recollent en un coussin ;
3. les fleurs deviennent des fleurs — une croix de cinq pixels et un cœur — au lieu de confettis.

⚠️ **LE GABARIT PASSE DE 32×48 À 48×64**, et c'est la vraie raison de l'échec du 437 : à 32 px de
large, dix bouquets de six pixels ne tiennent pas, on ne pouvait dessiner que des ronds.

⚠️ **ET ILS BOUGENT.** Trois images par essence et par saison ; les bouquets HAUTS se décalent d'un
pixel, les bas ne bougent pas — un arbre plie par la cime. La phase vient du hachage de la case :
sans elle, les 856 arbres de la ville changent d'image à la même milliseconde et la ville bat comme
un cœur. Rien ne circule sur le réseau.

### Trois défauts trouvés par le banc, à la première passe

* la flèche du cyprès **sortait du canevas** par le haut et se faisait raboter (§4, le piège n°1) ;
* le liseré clair faisait **le tour** du houppier au lieu de son seul bord nord-ouest : l'arbre
  était détouré en vert vif. La cause : « si la case de gauche OU celle du dessus est vide, c'est
  le nord-ouest » — vrai d'à peu près tout le contour d'une forme ronde. On somme désormais les
  directions VIDES sur un disque de rayon 2 ;
* le bouleau sortait **en beignet** : huit bouquets sur un anneau étroit ne couvrent pas le centre.

### L'herbe : un pavé de 64 px, plus une tuile

« On dirait une friche » visait aussi le sol. L'herbe de la ville était trois tuiles de 16 px
tirées par `(x*37+y*17)%3` : sur un parc de 34 cases, un damier de trois motifs répété cinquante
fois. Elle passe au **pavé de 4×4 tuiles**, comme les revêtements (434), avec de larges **plaques**
de verts voisins qu'une tuile de 16 px ne peut pas porter.

⚠️ **ET LES TOUFFES SONT SUR UNE SUITE R2, PAS SUR DEUX SUITES D'OR.** Premier jet :
`x = frac(k·φ)`, `y = frac(k·φ²·7)`. Deux suites unidimensionnelles dont le rapport est presque
rationnel **alignent les points sur des droites** : la pelouse est sortie rayée verticalement d'un
bout à l'autre du parc, pire que la tuile qu'on remplaçait.

### Les massifs ont enfin de la terre et une bordure

Le 437 posait des fleurs SUR DU GAZON : c'est pourquoi le parc avait l'air d'une friche fleurie et
non d'un jardin. Ce qui dit « quelqu'un s'en occupe », ce n'est pas la fleur — c'est la **terre
retournée** dessous et la **pierre** qui la retient. Les deux se déduisent du voisinage (une case
dont les quatre voisines fleurissent est au cœur du massif), donc zéro octet de données en plus.
La prairie sauvage, elle, n'a ni l'une ni l'autre : une prairie n'a pas de bord.

### L'HÔTEL DE VILLE, second intérieur de Valley Town

⚠️⚠️ **IL EST DANS LA MÊME GRILLE QUE LE TRIBUNAL, ET C'EST LA DÉCISION STRUCTURANTE.** Deux voies
existaient : une ZONE de plus (`m.zone === "hall"`), ou deux NIVEAUX de plus dans la carte du
tribunal. La première demandait de retrouver les **vingt-cinq** endroits de `FermeGame.js` qui
testent `zone === "court"` — et en oublier un ne lève rien. La seconde ne coûte rien : la zone
reste « court », les vingt-cinq tests restent vrais, `courtFloorOf(y)` continue de dire où l'on
est, et **deux joueurs dans deux bâtiments différents ne peuvent pas se confondre puisque leurs
`y` diffèrent**. C'est le raisonnement du 426 (« les trois niveaux tiennent dans une seule grille,
le niveau se lit dans y ») étendu d'un bâtiment, sans un octet de réseau en plus.

**Le plan n'est pas celui du tribunal, et c'est le point.** Un palais de justice est un couloir
bordé de portes closes ; une mairie est un grand hall public. Les quatre pièces du rez-de-chaussée
ont donc **deux portes chacune** sur le hall, et l'étage n'en a qu'une par pièce — c'est ce
contraste qui fait lire « bâtiment public » plutôt que « niveau de jeu ». Huit pièces :

| niveau | pièces |
|---|---|
| rez-de-chaussée | 🗺️ cadastre · 💍 salle des mariages · 📈 **salle des cours** · 💁 accueil |
| étage | 🏛️ salle du conseil · 🎩 bureau du maire · 🗄️ archives municipales · 📐 bureau du géomètre |

Onze meubles neufs qu'on ne voit pas au tribunal : la **maquette de la ville** sous vitrine (le
point de fuite du hall — il fallait qu'on sache dans quel bâtiment on est avant de lire une
plaque), le plan mural du cadastre, les cartonniers à plans, le tableau des cours, la table ovale
du conseil, le globe, le pupitre, les urnes fleuries, le portrait officiel.

### 📈 LE TABLEAU DES COURS — le premier service public de Valley Town qui MARCHE

⚠️ Il ne coûte **ni schéma, ni réseau, ni état** : les cours sont une pure fonction du numéro de
jour (`E.marketRate`), donc identiques chez les deux joueurs par construction. C'est le patron déjà
écrit trois fois (jour de marché, jour de service de Carla, jour d'orage).

⚠️ **ET IL ANNONCE LES QUATRE PROCHAINS JOURS**, ce qui est tout l'intérêt. Le panneau du marché
dit déjà les cours du jour — mais on le lit une fois arrivé au marché, c'est-à-dire trop tard pour
décider ce qu'on charge. Un tableau qui dit « le poisson sera à +24 dans deux jours » transforme le
voyage en **décision**, et c'est la question ouverte du §13 de `CLAUDE.md` (« le voyage est-il
devenu une corvée ? ») prise par l'autre bout : on ne raccourcit pas le trajet, on donne une raison
de le planifier. Quatre jours et pas dix — au-delà on ne lit plus un tableau, on lit un tableur.

### Ce que ça ne fait pas

- **l'église n'a toujours pas d'intérieur**, et elle continue de le dire plutôt que de laisser
  croire à une porte cassée ;
- **le cadastre, l'état civil et le conseil sont des PIÈCES, pas des services.** Ils sont dessinés,
  meublés, nommés et décrits — le seul guichet qui rende quelque chose est la salle des cours ;
- **la ferme n'est toujours touchée par rien** : ses chemins ET ses arbres restent ceux du zip 232.
  L'écart de finition entre les deux cartes est maintenant frappant, et c'est assumé (décision du
  424) — mais c'est la dette la plus visible du projet ;
- **aucun résident n'entre dans les deux bâtiments.** Les intérieurs sont vides de monde.


---

## 22. ZIP 439 — L'AUDIT : LA SOURICIÈRE, LES DOUBLONS, L'ACCUEIL, LE PONT

### ⚠️⚠️⚠️ ON NE POUVAIT PAS RESSORTIR DE L'HÔTEL DE VILLE

`nearCourtExit()` testait `courtFloorOf(y) === 0` et le `COURT_ENTRY` du tribunal **en dur**.
Le rez-de-chaussée de la mairie est le niveau **3**, son seuil est à `y = 120` : le prédicat
était faux **partout dans le bâtiment**. Ni l'invite ni la touche E ne proposaient jamais de
sortir. On entrait, on restait.

⚠️ **Le seuil était décrit DEUX FOIS.** Le générateur avait été corrigé au 438 et son
commentaire prévient mot pour mot : « écrit `f === 0`, le test aurait donné un bâtiment dont on
ne peut plus ressortir, sans qu'aucune erreur ne le dise ». La seconde description, au niveau du
composant, ne l'a pas été. Le seuil se DÉDUIT désormais (`E.courtExitPos`), une fois.

⚠️ **Pourquoi personne ne l'a vu** : le menu développeur téléporte DANS le bâtiment. Qui teste
par le menu entre et sort par téléport — il ne pose jamais le pied sur le seuil. *Un raccourci
de test qui contourne la seule chose à tester ne teste rien.*

### ⚠️⚠️ LE 438 AVAIT EFFACÉ LA STATUE DE LA JUSTICE

L'escalier d'honneur de la mairie était ajouté au `doorGuard` **pour les cinq niveaux** au lieu
des deux qu'il relie. Il interdisait donc (22,4)-(23,4) au rez-de-chaussée du **tribunal**, où
la statue est posée depuis le 426. Mesuré en regénérant le monde avec et sans cette ligne :
**10 refus contre 5**, `justice` et `justice2` dans le lot.

⚠️ **Le refus parlait, personne n'écoutait.** `addProp` imprime chaque meuble refusé ;
`render-mairie.mjs` les comptait et les qualifiait d'« antérieurs » pour ne mesurer que la
mairie. *Un banc qui se donne un périmètre finit par exclure de sa mesure les dégâts qu'il cause
à côté.* Il échoue maintenant sur tout le bâtiment — **zéro refus**.

### LE PARTAGE DES DEUX BÂTIMENTS — la correction narrative

Quatre services étaient promis **deux fois**, mêmes emojis, mêmes descriptions : cadastre, état
civil, permis, archives. Et le seul annuaire de la ville était au tribunal, donc il envoyait
acheter sa parcelle au palais de justice — en face de la pièce « 🗺️ Cadastre » de la mairie.

**La mairie est ce qu'on DEMANDE, le tribunal ce qui se TRANCHE.**

| | mairie | tribunal |
|---|---|---|
| parcelles | 🗺️ cadastre — on choisit, on réserve | ✒️ notaire — on signe l'acte |
| unions | 💍 salle des mariages | — |
| construire | 📐 géomètre — instruit les permis | — |
| litiges | — | ⚖️ audience · 🤝 médiation · ⚖️ procureur · 📯 huissier |
| archives | 🗄️ de la ville | 🗄️ des audiences |

Les deux bâtiments ne se doublent plus, ils **s'enchaînent** — et cet enchaînement est la forme
même des « commissions » réclamées au §13 de `CLAUDE.md` : une course à deux étapes qui donne
une raison d'aller de l'un à l'autre. `landreg` / `permits` / `registry` sont devenus
`prosecutor` / `mediation` / `bailiff`. **La mairie a son propre annuaire** (`HALL_BOARD_ORDER`)
et `courtBoardOpen` porte désormais la clé du bâtiment, déduite du panneau qu'on lit.

### 💁 LÉONIE SARRAZIN, ACCUEIL — et la table de sujets

⚠️⚠️ **CE QUI EST LIVRÉ N'EST PAS UN DIALOGUE, C'EST `HALL_TOPICS`.** Une quête future = **une
ligne** : clé, emoji, panneau, et une garde `when` qui reçoit `{ day, mayor, residents, shared,
electionToday }`. Le panneau ne connaît aucun sujet : il parcourt la table. Un sujet à garde est
déjà là pour prouver que le mécanisme marche — « je viens voter » n'apparaît que le jour du
scrutin.

⚠️⚠️⚠️ **AUCUN SUJET NE DONNE QUOI QUE CE SOIT, ET C'EST LA RÈGLE DURE.** Un panneau s'ouvre à
volonté avec E, sans limite et sans arbitrage de l'hôte : le jour où un sujet rendrait de l'or,
une denrée ou un objet, il suffirait de marteler la touche. Tout ce qui est là est de
l'INFORMATION ou une DATE dérivée du numéro de jour. Une quête qui devra récompenser passera par
une `req` arbitrée par l'hôte, comme la vente au marché. **Le dialogue est la porte, jamais la
caisse.**

⚠️ Deux sujets sont des RENVOIS et non des réponses : « les cours » ouvre le tableau, « où se
trouve… » ouvre l'annuaire. Recopier leur contenu aurait fait deux affichages à tenir d'accord.

⚠️ Elle est un **prop**, pas un personnage : elle ne se déplace jamais. Lui donner une feuille de
poses, un état et une position à diffuser aurait été payer trois mécanismes pour quelqu'un qui
reste debout derrière un comptoir — et `res.zone` ne connaît de toute façon que « farm » et
« town ». Elle est posée **derrière** le guichet (`iy + 1`, le comptoir est en `iy + 2`) : un
guichet où l'agent est du côté du public ne se lit plus comme un guichet.

### 🗳️ LES ÉLECTIONS — pure fonction du jour, vivier FIXE

Mandat de **30 jours**. `mayorOf(day)`, `mayorBallot(day, residents)`, `mayorAudienceDay(day)` :
aucun état, aucun schéma, aucun octet sur le réseau — cinquième usage du patron (jour de marché,
service de Carla, jour d'orage, cours du marché).

⚠️⚠️⚠️ **LE VIVIER DE CANDIDATS EST FIXE, ET C'EST LA DÉCISION ANTI-EXPLOIT.** Tirer le maire dans
les résidents de la ferme aurait paru plus riche et aurait été une faille : accueillir ou
renvoyer quelqu'un aurait retiré le maire **en cours de mandat**, et un joueur mécontent n'aurait
eu qu'à faire tourner sa population. Pire, une élection passée aurait changé rétroactivement.

⚠️⚠️ **Les résidents votent quand même, et leurs voix comptent** — mais l'écart entre le premier
et le second est **construit pour dépasser `MAX_RESIDENTS`**. On voit pour qui ses gens ont voté,
c'est vrai à l'écran, et ça ne peut pas renverser le scrutin. Mesuré par `verify-vallee` sur
2 145 bulletins × cinq compositions : **0 renversement**, écart minimal **14 voix**, 16 302
bulletins de résidents dépouillés. Le jour où une quête de campagne devra donner du poids au
joueur, il suffira de lui faire franchir cet écart : **le mécanisme est déjà là.**

⚠️ Le bulletin d'un résident tient à son `rid`, pas à sa place dans la liste : trier la liste ne
change pas le dépouillement (contrôlé). Et `mayorBallot` **appelle** `mayorOf` au lieu de
recalculer le vainqueur — sinon un départage d'égalité différent aurait affiché un maire dans le
panneau et un autre sous le portrait.

⚠️ **Le maire élu est écrit vivant sous son portrait officiel**, dans son bureau (`fillText` au
rendu, jamais cuit dans le sprite — §15). Un scrutin dont le résultat n'existe que dans un
panneau de menu n'est pas un événement du monde, c'est une page de menu.

### 🌉 LE PONT SE FRANCHIT PAR-DESSUS

L'ouvrage est un sprite de 81×54 posé comme un décor à une case, **ancré deux rangées sous le
tablier** : sur la rangée nord, la clé de tri du passant était plus petite que la sienne — il se
dessinait derrière et disparaissait dedans ; sur la rangée sud les deux clés étaient égales et
l'ordre dépendait de l'ordre d'insertion (§15).

Trois corrections, et la première est la seule qui compte :

1. **le tablier MONTE** — `E.townArchRise(tw)`, une COUCHE dérivée des props (règle du 434 : pas
   un `G_BRIDGE_ARCH` de plus, qui aurait rouvert tous les tests `ground === G_BRIDGE`). Profil
   `0 · ¼ · ¾ · 1 · ¾ · ¼ · 0`, flèche 7 px, retombant à zéro aux deux têtes ;
2. **le sprite se coupe en deux** (`TOWN_BRIDGE_SPLIT_Y = 38`) : garde-corps du fond derrière le
   passant, main courante du devant par-dessus. Le personnage passe **entre les deux** ;
3. **il descend d'une case** (`TOWN_BRIDGE_DROP_PX = 16`) — mesure lue sur la planche, pas
   devinée : la bande de tablier du dessin tombait une case au-dessus des rangées praticables.
   *Il n'existait aucune hauteur qui soit à la fois praticable et dessinée* — d'où « on le
   traverse ».

⚠️⚠️ **ET L'ARC NE TOUCHE PAS LA COLLISION.** Passé dans `playerElevTown`, il aurait été trois
lignes plus court et aurait rendu les deux ponts **infranchissables** : cette fonction sert aussi
à `canStandTown`, qui refuse tout pas au-delà de `TOWN_STEP_MAX`. On aurait livré un mur en
croyant dessiner une bosse, et le symptôme n'aurait ressemblé en rien à sa cause. `drawElevTown`
porte « draw » dans son nom, et le banc tient les deux moitiés séparément.

### 🕊️ LES PIGEONS — une contradiction géométrique, pas un réglage nerveux

Les miettes tombaient à **1,9 case** devant le banc ; le rayon d'envol valait **2,3**. *Le pain
atterrissait dans le rayon d'envol* : on appelait les oiseaux à un endroit d'où l'on garantissait
qu'ils repartiraient, quel que soit le réglage. Les deux nombres sont justes séparément, c'est
leur ORDRE qui était faux — et rien ne les comparait. (Même famille que la rangée d'étals du
433 : l'élément est impeccable, c'est son rapport à un autre qui ne l'est pas.)

Chaque menace porte maintenant **ses** rayons. Assis : **0,7 / 1,2**. Debout : 2,3 / 4,2. Les
miettes partent à **2,2** et aucune ne tombe à moins de **1,5** (on borne la queue du tirage, on
ne recentre pas). Les trois nombres se lisent ensemble : `0,7 < 1,2 < 1,5 < 2,2` — l'alerte assise
doit être plus courte que la miette la plus proche, sinon ils arrivent au pain et se **figent**
au lieu de picorer.

⚠️ **Se lever ne coûte pas une ligne** : les rayons reprennent leur taille et tout ce qui s'était
approché se retrouve dedans. La bouffée tombe du modèle. Mesuré : **13 pigeons au pain assis, 10
départs sur 14 en deux secondes** en se levant.

⚠️ L'assise d'un joueur DISTANT se lit dans `p.sit` — le champ qui voyage depuis le 428 et que
personne ne lisait avant le 436. Sans lui, un camarade assis à côté ferait fuir vos pigeons.

⚠️ Le banc du 433 jetait du pain avec `threats: []`, **sans personne sur le banc**. Il mesurait la
moitié de la scène qui marche, et il passait au vert pendant que Guillaume voyait le défaut.

### LES SOLS DES INTÉRIEURS SORTENT DE LA CLOSURE

Parquet, marbre, tapis et dalle brute vivaient dans `drawCourtFrame` : aucun banc ne pouvait les
appeler, donc ils sont restés au niveau du **426** pendant que les rues (434), l'eau (435), la
pierre (436) et l'herbe (438) montaient toutes. *L'écart n'était pas un écart de soin, c'était un
écart de date, et il se lisait sur une carte du dépôt.* Ils sont dans `fermeArt.js`
(`drawCourtWoodTile` & co.) et `render-mairie` les **appelle**.

- **le parquet** : lames de 44 px (premier avec 16) qui **traversent les cases**, abouts décalés
  d'une rangée à l'autre. Avant : quatre lames dans chaque case, donc des abouts alignés tous les
  16 px sur toute la pièce — l'œil voyait la grille avant le bois ;
- **l'écart de ton entre deux lames est étroit**, délibérément : le premier jet, à six tons bien
  séparés, donnait un velours côtelé. *Ce qui fait la matière n'est pas le contraste, c'est la
  forme* (leçon des arbres du 438) ;
- **le marbre** en dalles de deux cases, veines calculées dans le repère de la dalle et découpées
  à la case — elles traversent les joints ;
- **la dalle du sous-sol** a un calepinage irrégulier (une pierre sur trois est longue) : c'est
  l'irrégularité qui dit « cave », un damier régulier dit « carrelage ».

⚠️ Première exécution du banc : **un tapis en tartan**, parce qu'il passait un `y` LOCAL là où le
jeu passe un `y` absolu — `isCarpet` répondait « non » partout et la bordure cernait chaque case.
Le jeu était juste. *Un banc qui repeint ne juge pas le jeu, il juge sa propre maquette ; un banc
qui appelle peut encore se tromper d'unité.*

### LES DEUX COULOIRS ÉTAIENT LE MÊME COULOIR

Le bloc de colonnade tournait pour les cinq niveaux **sans une seule condition** : la mairie et le
tribunal avaient rigoureusement le même rythme de cinq et les mêmes bancs adossés — la seule chose
que le joueur voit pendant vingt-huit cases de marche. ⚠️ *Ce qui sépare un hall d'un couloir n'est
pas son mobilier, c'est son vide.* Le tribunal serre ses colonnes ; la mairie dégage son milieu et
y pose un **tapis d'honneur** (4 cases au rez-de-chaussée, 2 à l'étage), colonnes espacées de
sept, urnes au lieu de bancs. Trois lectures, un seul bloc de code.

Et la **maquette de la ville** était posée **deux fois**, de part et d'autre d'un trou de deux
cases — l'axe de la porte, sur lequel le commentaire jurait qu'elle était centrée, tombait dans le
trou. Elle est unique et à l'ENTRÉE : son travail est de dire dans quel bâtiment on vient d'entrer
avant qu'on ait lu une plaque, et à vingt cases de la porte elle ne pouvait pas le faire.

### TROIS CULS-DE-SAC D'UNE CASE, TROUVÉS PAR LE BANC ET PAR LUI SEUL

Deux dans le hall de la mairie, un dans la salle des mariages. Toujours la même cause : **meubler
le long d'un mur fabrique des poches** (mur d'un côté, banc au nord, colonne au sud, maquette à
l'est). Aucune ne se voit sur une planche, aucune ne se voit en jouant sans y tomber. Les bancs
d'attente sont désormais à **une case du mur**, et les colonnes d'urnes s'arrêtent deux rangées
avant l'angle.

⚠️ Et `place()` remplace `addProp()` pour tout ce qui est décoratif : on **décale** d'une case au
lieu de renoncer. Une colonne manquante dans une colonnade se voit (le rythme casse) ; une colonne
décalée d'une case ne se voit pas. Le refus reste une ERREUR pour tout ce qui est structurel.

### LE CONTRÔLE DE DENSITÉ REMPLACE LE COMPTAGE

Le bureau du géomètre — dix-sept cases sur treize, la plus grande pièce des deux bâtiments —
sortait avec **huit props** et passait « meublé » parce que le seuil était `n < 6`. À côté des
quatre-vingts des archives : un rapport de dix à un, et un contrôle au vert. *Un seuil absolu sur
une grandeur qui dépend de la taille de la pièce est faux dès que les pièces n'ont pas la même
taille* — c'est le seuil du taxi au 434, transposé au mobilier. On mesure des **meubles pour cent
cases**, minimum 8. Il a immédiatement attrapé la salle des mariages à 6 %.

Le géomètre a son propre `kind` (planche à dessin inclinée, cartonniers, plan mural) ; le bureau
du maire a enfin le **fauteuil** que sa description promettait depuis le 438 ; la table du conseil
est un vrai ovale (isoligne d'ellipse, chaises posées sur le contour — leçon des rives du 437).

### Ce que ça ne fait pas

- **aucun résident n'entre encore dans les deux bâtiments** : `res.zone` ne connaît que « farm »
  et « town ». Léonie est un décor qui parle, pas une habitante ;
- **le cadastre, l'état civil, le conseil, le géomètre et les quatre métiers du tribunal restent
  des PIÈCES, pas des services.** Les guichets ouverts sont la salle des cours et l'accueil ;
- **on ne peut pas encore se marier ni acheter de parcelle** — les deux sujets répondent, et ils
  disent où ça se passera ;
- **la ferme n'est toujours touchée par rien** : ses chemins et ses arbres restent ceux du 232 ;
- **rien de tout ça n'a été joué à deux.** `tools/fake-supabase.mjs` existe depuis le 432 et la
  ferme peuplée n'a toujours pas été passée au même crible.

---

## 23. ZIP 440 — LES PONTS, LA COMPOSITION, ET LE SENTIER QUI SE PERD

Trois demandes de Guillaume dans la même passe, et les deux premières sont la **même famille de
défaut** : *quelque chose que le générateur décrit en CASES et que le rendu dessine en SPRITES de
quatre ou cinq cases, sans que rien ne compare les deux.*

### 🌉 « Les ponts sont à retester, pas encore parfait »

⚠️⚠️ **LA PORTÉE D'UN PONT ÉTAIT DITE À TROIS ENDROITS, ET ILS NE DISAIENT PAS LA MÊME CHOSE.**
L'ouvrage dessiné fait 81 px, soit **5 cases** ; l'arc (`TOWN_BRIDGE_ARCH_SPAN = 3`) en montait
**5** ; le générateur en pavait **5 au lac** et **7 au parc**, parce que là-bas le tablier épousait
la nappe d'eau. Résultat, visible sur `pont-praticable.png` : **une case de planches nues à chaque
bout du pont du parc**, sans garde-corps, sans culée, posée sur l'eau. Le 439 l'avait vu et l'avait
excusé en commentaire (« un garde-corps s'arrête sur la culée, il ne la couvre pas ») — c'est vrai
d'une culée maçonnée, ça ne l'est pas d'une planche qui flotte. *Un défaut excusé dans son propre
commentaire est un défaut qu'on ne regarde plus* (439, la leçon des bancs, appliquée à la doc).

**`TOWN_BRIDGE_SPAN` est désormais le seul endroit du projet où une portée de pont est dite**, et
il est **dérivé de la largeur du sprite** (`PLANCHE.archBridge.w / TILE`) ; `TOWN_BRIDGE_ARCH_SPAN`
s'en déduit. Le jour où la planche est réimportée, la carte suit.

⚠️ **ET ON RESSERRE L'EAU, ON NE CHERCHE PAS UNE NAPPE DE LA BONNE LARGEUR.** Les seules rangées de
cinq cases d'eau de l'étang sont à ses **deux pointes** — le pont y aurait de l'eau d'un seul côté,
ce que le 439 refusait à raison. On creuse donc un **goulet** : les deux culées avancent dans l'eau
au droit du tablier et se retirent sur quatre rangées, en raccord cubique. C'est le geste du 439
sur l'anse du lac (« on creuse l'anse, on ne la cherche pas »), et il dit quelque chose de juste :
**un pont se bâtit là où la rive se rapproche, et le rétrécissement est la RAISON qu'il soit là.**

⚠️ La contrainte de **largeur impaire** du 439 a été **supprimée** (pas neutralisée) : le tablier
fait `SPAN` cases, `SPAN` est impair, son milieu est un milieu de case par construction. *Un
contrôle devenu inutile parce que la géométrie a changé se supprime — gardé, il fait croire qu'il
protège encore quelque chose.*

### 🌲 « Un arbre sur un pont » — la composition des décors

Littéralement : un chêne planté en **(63, 153)**, sur le tablier du pont de l'anse. Cause :
`plantTree` énumérait ce sur quoi on ne plante PAS (allée, dallage, eau, escalier) et **il y
manquait `G_BRIDGE`**. Une liste noire à laquelle il manque une valeur ne lève rien, elle laisse
passer — le `% 4` recopié des étals du 431. L'alignement d'arbres de l'avenue du sud tombait pile
dessus (`x = 12 + 6k`, décalage +3 → 63). **La liste est blanche maintenant** : herbe et pelouse,
rien d'autre.

⚠️⚠️ **MAIS LE DÉFAUT DE FOND EST UNE UNITÉ, PAS UN OUBLI.** Le générateur raisonne en cases ; le
rendu dessine un pont de 81 px, une clôture de 67, une haie de 62 — **une case occupée, quatre ou
cinq couvertes**. Tout ce qui est posé ensuite tombe librement dans les cases couvertes sans être
occupées, et ça ne bloque rien, ne casse aucun trajet, ne lève rien. *Ça se voit, et c'est tout.*
`C.townPropBox` / `C.townPropCovers` donnent l'emprise DESSINÉE, dérivée de `PLANCHE` via
`TOWN_PROP_ART` ; `plantTree`, le semis de verdure et `addGarden` la respectent tous les trois.

**Six défauts trouvés à la première exécution de `verify-compo`, aucun lisible dans le code :**

| trouvé | cause |
|---|---|
| un chêne **sur le tablier** du pont du lac | liste noire sans `G_BRIDGE` |
| deux saules **au milieu du tour de l'étang** | trois passes de pavage testaient `solid`, or un arbre n'est pas solide dans cette couche : le gravier passait dessous |
| un chêne **dans la canne à pêche** du ponton | le semis de verdure est le SECOND chemin qui plante ; durcir `plantTree` seul en laissait la moitié |
| un buisson d'or **dans la canne à pêche** | le semis fleuri passait avant la scène composée |
| **deux nénuphars sur la même case** | cinq tirages d'un herbier issus du même hachage décalé ; le pont du parc avait ce contrôle depuis le 439, la rive du lac non |
| une clôture de **quatre cases toute seule** en plein pré | rien n'exigeait qu'un ouvrage linéaire COURE |

⚠️ **ET UN SEPTIÈME, QUI EST LE PLUS INSTRUCTIF : LA HAIE DE FOND DU QUAI N'AVAIT JAMAIS ÉTÉ
POSÉE.** Pas une seule fois depuis le 439. Deux fautes indépendantes et muettes : la garde
`hy <= AVE + 1` était **vraie sur tout le quai** (la boucle tournait à vide), et le pas de 3 pour
un sprite de 3,9 cases aurait fait se chevaucher les tronçons. Ce README la DÉCRIT depuis le 439
comme « ce qui ferme la scène et empêche la bande fleurie de flotter au milieu de la pelouse ».
*Un décor absent ne lève aucune erreur ; un décor absent que la doc décrit ment deux fois.* Huit
tronçons aujourd'hui.

⚠️ **`addGarden` DÉCALE AU LIEU DE RENONCER** (`sow`, la leçon du `place()` des intérieurs du
439) : depuis qu'il refuse le corps d'un voisin, un objet du quai sautait de temps en temps — et
un TROU dans une cadence se voit, alors qu'un objet décalé d'une case ne se voit pas.

⚠️ **CE QUE `verify-compo` NE SAIT PAS VOIR, IL L'IMPRIME** : les décors **procéduraux** (étal,
kiosque, fontaine, statue, puits, tombe — 137 des 221 props) n'ont pas de taille lisible hors de
`fermeArt.js` et comptent pour une case. Recopier leur largeur dans les constantes serait le
paramètre qui double un paramètre du §8, dans l'outil censé nous en protéger. **Un trou déclaré
vaut mieux qu'un doublon silencieux.**

### 🥾 « Le chemin à l'est de la jetée s'arrête sur rien du tout »

⚠️⚠️ **IL S'ARRÊTAIT SUR UNE BORNE DE BOUCLE.** Le sentier de rive est tracé
`for (x = x0; x < x1; x++)` avec `x1` = bord est du rectangle `TOWN_LAKE`, soit **152** : le lac
finit, la boucle finit, le gravier finit — en pleine prairie, à **soixante-douze colonnes** du bord
de la carte. Ce n'est pas un oubli de dessin, c'est **une frontière de DONNÉE qui s'est vue à
l'écran**. Le lac n'a aucune raison de dire où s'arrête un chemin.

⚠️⚠️ **ET « LE BOIS » N'EXISTAIT PAS.** Mesuré avant d'écrire une ligne : le coin sud-est portait
**6 à 11 %** d'arbres, c'est-à-dire le rideau de bord et le semis général — la même densité que le
reste de la ceinture. « Le chemin s'arrête là où la densité devient trop grande » n'avait donc
aucun endroit où se produire. Le bois est **creusé** (`TOWN_WOOD_*`), comme l'anse et comme le
goulet : *on ne cherche pas dans une carte la forme qu'on veut y trouver, on l'y met.*

- **la lisière est une isoligne, pas une colonne** — un champ signé `d(x,y)` : rampe vers le coin
  sud-est plus trois octaves de bruit, donc des golfes de prairie, des caps de futaie et des
  bosquets détachés, que deux sinus en x ne peuvent pas produire (leçon de la rive, 437) ;
- **la densité MONTE, elle ne bascule pas** : mesuré **lisière 10 % · taillis 40 % · futaie 62 %**.
  C'est ce gradient, et lui seul, qui rend lisible « ça devient trop dense » ;
- ⚠️⚠️ **LE SENTIER NE RÉTRÉCIT PAS, IL SE TROUE.** Un chemin qui passe de deux cases à une
  redevient l'escalier de gravier payé **quatre fois** au 437 — et il le redeviendrait exactement
  au moment où l'on veut qu'il se fasse oublier. Un sentier abandonné ne devient pas plus étroit,
  il devient **lacunaire** : on garde les deux cases et on fait tomber la PROBABILITÉ de la plaque.
  Mesuré : continu jusqu'à la lisière, **4 plaques manquantes** sous les arbres, dernière plaque en
  **x = 210 sur 224**.

⚠️ **L'ORDRE DES TROIS PASSES EST TOUT** : le champ, puis le SENTIER, puis la FUTAIE. C'est
l'inverse de l'ordre naturel (« je plante ma forêt, puis j'y trace un chemin ») et c'est ce qui
évite d'écrire une exception : les arbres arrivent sur un sol qui est déjà `G_PATH`, donc ils le
contournent sans un seul cas particulier. Même raisonnement que la passe de revêtement du 434.

⚠️ **`townWoodDepth` EST EXPORTÉE, PAS DÉCLARÉE DANS LA CLOSURE**, et ça a été payé dans ce zip
même : écrite dans le générateur, elle n'était pas appelable par un banc, donc `render-parc` s'en
est **refait une copie** — avec un hachage réinventé, donc un autre champ. Il annonçait « taillis
12 % » pour une futaie réglée à 50 % **en passant au vert**, et on serait allé régler un dessin qui
n'avait rien. C'est le §3 du 439 (« un banc qui repeint juge sa propre maquette ») commis sur une
FONCTION plutôt que sur un dessin.

### Ce que ça ne fait pas

- **le bois est vide** : ni sentier de traverse, ni clairière, ni raison d'y entrer. C'est la
  demande (« pas une zone très fréquentée, un peu sauvage »), et c'est aussi une dette datée : le
  jour où il faudra une raison, elle se posera comme un endroit de vie, pas comme un décor ;
- **aucun `townSpot` n'y a été ajouté**, donc aucun résident n'y va jamais. `verify-vallee` a
  d'ailleurs réclamé « une raison qu'on y aille » pour le bloc traversé : il connaissait deux
  catégories (bâti / prairie) et une forêt n'est ni l'une ni l'autre. Il en a une troisième ;
- **les décors procéduraux restent hors de portée de `verify-compo`** (voir ci-dessus) : un arbre
  planté dans un étal ou dans le kiosque ne serait toujours pas vu ;
- **les intérieurs et l'église ne sont pas dans cette livraison** — c'est le second temps décidé
  avec Guillaume (chambranles + plaques lisibles de loin + seuils au sol pour le tribunal et la
  mairie ; l'église en décor de haute tenue avec orgue jouable) ;
- **rien de tout ça n'a été joué à deux**, et la ferme peuplée n'est toujours pas passée par
  `tools/fake-supabase.mjs`.

---

## 24. ZIP 441 — LES PONTS SE TRAVERSENT, ET L'ÉGLISE OUVRE

Deux demandes de Guillaume : **« va jouer toi-même pour constater le rendu en direct et répare
les bugs de traversée des ponts »**, puis **l'intérieur détaillé de l'église**. Elles n'ont rien
à voir l'une avec l'autre, et elles ont fini par dire la même chose.

### 🌉 LE PASSANT DISPARAISSAIT DERRIÈRE LE PONT — LE 439 L'AVAIT RÉPARÉ, LE 439 L'A RECASSÉ

⚠️⚠️ **MESURÉ EN JOUANT, PAS DÉDUIT : sur la rangée NORD du tablier, des DEUX ponts, le fermier
était INTÉGRALEMENT invisible.** Seule son étiquette de nom flottait au-dessus de l'eau. On
traversait à l'aveugle, sans que rien ne bloque — la collision, elle, était parfaite.

Le 439 a coupé le sprite en deux et posé leurs clés de tri à **±0,02** de part et d'autre des
rangées du tablier : c'est cette marge, et rien d'autre, qui mettait le passant DEVANT le
garde-corps du fond. Puis, dix lignes plus loin, il a versé **la flèche de l'arc dans l'ALTITUDE
du passant**. Or `pushE` classe par `wy − altitude × TOWN_ELEV_PX` : *une altitude fait deux
choses ici*, elle monte le dessin ET elle recule le rang. Sept pixels contre deux centièmes :
la flèche mangeait la marge sur **toute la portée**.

⚠️⚠️⚠️ **C'EST LE TROISIÈME VISAGE DU PIÈGE N°1, ET LE 439 N'EN AVAIT VU QUE DEUX.** Il a
séparé la COLLISION du DESSIN, et il a écrit noir sur blanc pourquoi (« on aurait livré un mur
en croyant dessiner une bosse »). Il n'a pas vu que le dessin lui-même se dédouble : *un dos
d'âne monte sans éloigner*. La parade n'est pas un autre epsilon — un epsilon plus grand que 7
remettrait le passant devant le garde-corps du DEVANT sur la rangée sud, on déplacerait le
défaut d'une rangée. `pushE` prend un **quatrième argument, `liftPx`**, qui décale le dessin
sans toucher au rang ; `drawElevTown`/`playerDrawElevTown` ont disparu, leur nom promettait
« une altitude de dessin », c'est-à-dire exactement la confusion qu'on paie.

⚠️ **ET DEUX AUTRES CHOSES SONT TOMBÉES AVEC :**
- **les RÉSIDENTS n'avaient pas le dos d'âne du tout.** Le 439 l'a donné au joueur et l'a oublié
  pour eux : un résident qui traverse un pont marchait **sept pixels sous les planches**. Personne
  ne l'avait vu parce que personne n'a regardé un pont pendant qu'un résident le franchissait ;
- **la cloche du SAUT de rebord** était dans la clé de tri elle aussi. Même faute, même ligne de
  correction.

⚠️⚠️ **LA VRAIE LEÇON EST CELLE DU BANC.** `verify-vallee` mesurait « le dos d'âne existe »
(20 cases) et « il ne touche pas la collision » (0 case polluée) — deux contrôles justes, au
vert, pendant que le pont était intraversable au regard. **Personne ne comparait la clé du
passant à celles des deux moitiés du pont.** `tools/verify-pont.mjs` le fait, et il mesure aussi
le COÛT de la faute en la rejouant : **10 cases de tablier sur 20**, c'est-à-dire les deux
rangées nord au complet. Les trois clés sont sorties de la closure dans `fermeConstants.js`
(`townDepthKey`, `townBridgeDepthKeys`, `townWalkerDepthKey`) : le jeu les APPELLE, le banc les
APPELLE, et c'est ce partage qui fait la mesure. Un quatrième contrôle scanne la source pour
qu'aucune hauteur d'image ne reparte en altitude — ⚠️ **et sa première écriture ne scannait
rien** (`/pushE\(([^;]*)$/` ne peut pas matcher une ligne finie par `;`, donc tous les appels
d'une seule ligne) : il annonçait « 0 appel fautif » en n'ayant lu que les appels coupés en
deux. D'où le compte d'appels VUS, qui est la seule façon de s'apercevoir qu'un scanner ne
scanne pas. *Le stub menteur du §10, dans le garde-fou lui-même.*

### ⛪ L'ÉGLISE — DEUX NIVEAUX, ET AUCUN `CT_*` DE PLUS

Plan arrêté avec Guillaume : **nef + tribune d'orgue**, un **vrai morceau** pour l'orgue (fichier
à fournir), des **cierges partagés** arbitrés par l'hôte. Décor de haute tenue **sans service** —
elle ne promet rien et ses trois gestes marchent.

⚠️⚠️ **ELLE N'EST PAS FAITE DE `COURT_ROOMS`, ET C'EST TOUT LE SUJET.** Le tribunal et la mairie
sont des couloirs bordés de pièces ; une église est UN SEUL VOLUME dont le sens tient dans la
façon dont on le TRAVERSE. Lui appliquer le moule des pièces aurait donné une nef coupée en
bureaux. Elle est aussi **plus étroite** (34 cases sur 46, le reste en `CT_VOID` — jamais dessiné,
toujours bloquant, donc rien à écrire) : une église est étroite et HAUTE, la hauteur ne se montre
pas d'en haut, l'étroitesse si.

⚠️ **DEUX LIGNES DANS `COURT_FLOORS`, ET C'EST TOUT CE QU'A COÛTÉ LE TROISIÈME BÂTIMENT** —
la mesure de ce que la décision du 438 (des niveaux, pas des zones) a fait économiser.

⚠️⚠️ **ET AUCUN IDENTIFIANT DE SOL N'A ÉTÉ AJOUTÉ.** Dalle d'église, vitrail, chœur de pierre :
trois différences, trois COUCHES pilotées par `bld === "church"` (règle du 434). Un `CT_FLAG` de
plus aurait rouvert le test de solidité, les deux passes de sol et la passe de murs.

**Ce que la planche a trouvé, et que la lecture n'aurait pas trouvé** (`render-eglise.mjs`) :
le chœur en **parquet** (une estrade de prétoire au fond d'une nef maçonnée) ; une **couture**
d'usure à bord franc en travers du dallage, qui redessinait la grille de 16 px que la dalle de
deux cases venait d'effacer ; **huit paires de pieds** sous chaque banc de huit cases, donc la
grille avant le meuble — d'où `pewL`/`pewR`, deux dessins de bout ; une **poche murée et vide**
de six cases à l'étage, quatre murs autour de rien.

**Ce que JOUER a trouvé, et qu'aucune planche n'aurait trouvé :**
- ⚠️ **une ombre ovale PAR CASE** sous les bancs — huit taches grises alignées sous une masse de
  bois continue ;
- ⚠️ **la cire blanche invisible sur le marbre pâle** : les deux chandeliers du chœur, identiques
  dans les données, n'en avaient l'air que d'un côté. Ce qui manquait n'était pas du contraste,
  c'était un **cerne** — la règle du 438 vaut aussi contre un fond CLAIR ;
- ⚠️⚠️ **l'orgue avalait l'organiste.** Un sprite haut contre le mur SUD est, vu de dessus, plus
  PRÈS du spectateur que tout ce qui est au nord de lui : sa clé de tri est plus grande, il se
  dessine en dernier, et il recouvre celui qui est assis devant. *Le même défaut que les ponts,
  dans un autre décor.* La parade n'est pas de rabaisser le buffet (il redevient un harmonium) :
  **un buffet d'orgue EST le mur du fond**, on le dessine avec les MURS, et la question du rang ne
  se pose plus ;
- ⚠️ **la vue plongeante ne s'affichait pas**, d'une rangée — précisément celle qui borde le
  garde-corps, donc la seule qu'on regarde. La formule d'origine mêlait hauteur de niveau et
  profondeur de tribune ; *la rangée vue est la même rangée, un niveau plus bas*, il n'y avait
  rien à décaler.

⚠️ **LA VUE PLONGEANTE EST LA RAISON D'ÊTRE DU SECOND NIVEAU**, et sans elle il n'en a aucune :
une tribune fermée par un mur reste parfaitement praticable, parfaitement connexe, et
parfaitement vide de sens. C'est la forme la plus pure de « un banc qui passe mesure autre
chose » — d'où le contrôle 4 de `render-eglise`.

⚠️ **LE CONTRÔLE DE SYMÉTRIE A DÛ ÊTRE RÉÉCRIT, ET LA RÉÉCRITURE EST LA LEÇON.** Premier jet :
toute la largeur en miroir — il échouait, **à raison de son point de vue et à tort sur le fond**.
*Une église a UN clocher, UNE chaire, UN confessionnal.* Ce qui doit être symétrique est le
VAISSEAU, entre les deux colonnades. Mais restreindre un périmètre, c'est le défaut nommé au 439
(« il se donne un périmètre et excuse ce qui déborde ») : le banc **annonce** ce qu'il exclut et
vérifie séparément que **les deux bas-côtés sont meublés**, sans quoi « asymétrique » finirait
par vouloir dire « vide d'un côté ».

### Ce que ça ne fait pas

- ⚠️ **LE MORCEAU D'ORGUE N'EXISTE PAS ENCORE.** À déposer dans `public/sounds/church-organ.mp3`
  (voir `CHURCH_ORGAN_SRC`). En attendant, la scène se joue EN ENTIER — on s'assoit, les notes
  montent — et le jeu **dit** que la soufflerie est muette, une seule fois. `playFile` avale un
  404 sans un mot : c'est ce silence-là qu'il ne fallait pas laisser passer pour un
  fonctionnement normal ;
- **les cierges ne sont pas persistés** : ils se consument pendant la nuit (remise à zéro au
  passage du jour). Rien dans `ferme_saves`, donc rien à migrer ;
- **aucun résident n'entre dans l'église** non plus — `res.zone` ne connaît toujours que « farm »
  et « town », et c'est la même dette que pour les deux autres bâtiments ;
- **les chambranles, plaques et seuils du tribunal et de la mairie** — l'autre moitié du second
  temps décidé au 440 — ne sont **pas** dans cette livraison (décision du 424 : on ne mêle pas
  deux changements visuels) ;
- **rien de tout ça n'a été joué à deux**, et la ferme peuplée n'est toujours pas passée par
  `tools/fake-supabase.mjs`.

---

## 25. ZIP 444 — L'ENQUÊTE EST RETIRÉE, UNE QUÊTE MAGIQUE LA REMPLACE

⚠️⚠️ **CE CHAPITRE REMPLACE CELUI DU 442, QUI DÉCRIVAIT « LA PARCELLE QUI N'EXISTE PAS » SUR
DEUX CENTS LIGNES. Le contenu qu'il décrivait n'existe plus** — et la règle du projet est sans
appel : *une information périmée se supprime, elle ne se date pas* (§14.1 de `CLAUDE.md`). Le
laisser en place aurait été pire qu'un chapitre manquant : un chapitre qui ment, dans le fichier
qui fait autorité.

### Ce qui a été retiré, et ce qui a été gardé

L'enquête cadastrale du 442 était bonne et mesurée. Elle n'était pas pour le public visé — trop
administrative, trop longue, pas assez vivante pour un enfant de huit ans — et Guillaume l'a
remplacée au 444. Sont partis : `enquete.js`, ses 21 lieux, ses 8 chapitres, ses 3 codes, son
chiffre de Vigenère, ses deux issues, ses 11 dessins, ses 4 panneaux, ses ~400 lignes de texte,
`verify-enquete.mjs` et `render-enquete.mjs`.

⚠️ **Sont RESTÉS, parce que c'étaient des RÉPARATIONS et pas de l'enquête** — et c'est la
distinction qui compte quand on retire un chantier :

| | pourquoi ça reste |
|---|---|
| le plancher unifié dans `E.marketApply` | le doublon qu'il corrigeait était du MARCHÉ ; l'enquête n'avait fait que le révéler |
| le contrôle « le cours est bit à bit celui du 430 » | déplacé dans `verify-vallee` — il protège le marché, pas l'enquête |
| `E.courtBoxFree`, `E.courtStairwellAt`, `E.courtRoomAt` | sorties de la closure du rendu au 442 ; tout banc futur en a besoin |
| les quatre arrêts de téléport d'intérieur | un chemin de code sans porte n'existe pas |
| la FORME (table pure, résolveurs purs, `migrate*` tolérant, dev-ops qui jettent le gain) | reprise telle quelle par `quete.js` |

### 🌠 « THE FALLEN STRING » — ce qu'elle est, en six lignes

Le ciel a une **Lyre**, et une lyre à qui il manque une corde ne joue pas. La corde tombe, se
brise ; le gros s'enfonce dans le pré à l'est de la ville, un éclat dépasse et se plante dans le
champ de la ferme. L'étoile est vivante et terrifiée : elle ne rentre que si elle **chante son
nom**, et chez les étoiles un nom est une phrase de cinq notes. Elle en a perdu quatre. Quand les
quatre chantent enfin ensemble, la phrase **s'arrête net** — elle est tombée avant qu'on lui donne
sa cinquième. Alors la **cloche de l'église**, fondue il y a cent ans dans une étoile tombée qui
n'est jamais repartie, lui donne la sienne.

⚠️ **ELLE EST SECRÈTE, ET C'EST UNE DÉCISION DE GUILLAUME QUI CHANGE TOUT LE CODE.** Personne
d'autre ne voit l'étoile : aucun PNJ ne donne la quête, aucun panneau ne l'annonce, le tableau des
nouvelles n'en dit pas un mot. Conséquence directe : **elle ne commence pas, elle ARRIVE** — elle
tombe du ciel pendant qu'on fait autre chose. Le 442 s'était reproché qu'« une histoire qui
n'existe que pour qui ouvre le bon panneau n'existe pas » et avait répondu en ajoutant un SECOND
panneau ; le 444 répond en n'en demandant AUCUN.

⚠️⚠️ **LA COOPÉRATION N'EST PAS UNE SERRURE, C'EST UNE CONSÉQUENCE : on ne peut pas tenir la
lumière ET lire l'ombre.**
Celui qui la tient est ébloui et a l'ombre dans le dos ; celui qui lit est dans le noir et n'a pas
de lampe. Le premier jet du chantier EMPRUNTAIT ses verrous coopératifs (deux clés, un
contrepoids, un guetteur) et Guillaume l'a refusé en une phrase — « ne t'embête pas à recopier les
mécaniques des autres jeux coopératifs ». Ce qui a suivi est meilleur ET plus court.

⚠️⚠️ **ET ELLE NE COÛTE PAS UN OCTET DE RÉSEAU**, parce qu'elle est bâtie sur les POSITIONS, qui
circulent déjà. Où l'on est, si l'on bouge, et — c'est la trouvaille du zip — **où l'on REGARDE**
(`dir`, dans le paquet de `pubMe` depuis toujours). Aucun champ ajouté : le 432 a trouvé un champ
(`sit`) qui circulait sans être lu, c'est-à-dire des octets pour rien.

### 🔔 LE BEFFROI — le quatrième niveau d'église, et son prix mesuré

Le clocher n'était PAS un lieu du jeu : l'église avait une CAGE de vis et une corde de cloche
depuis le 441, c'est-à-dire un escalier qui ne monte nulle part et un décor qui promet un lieu —
le « bâtiment muet » du 426 en plus sournois, puisqu'ici l'escalier parle et il ment.

**Prix : une ligne dans `COURT_FLOORS`, une dans `COURT_STAIRWELLS`, un plan.** Aucune zone de
plus (les vingt-cinq tests `zone === "court"` restent vrais), aucun `CT_*`, aucun champ réseau —
l'étage se déduit de `y`. C'est la mesure de ce que la décision du 438 (des niveaux, pas des
zones) fait économiser, trois zips plus tard.

⚠️ **Deux défauts trouvés en GÉNÉRANT, qu'aucune relecture n'aurait vus :**
- **la seconde volée écrasait la première.** Posée sur le même rectangle, elle était recouverte
  par la volée descendante remplie après : on montait de la nef à la tribune et **on ne pouvait
  plus monter au beffroi**. Rien ne lève, la connexité de la tribune reste parfaite, et le seul
  symptôme est une touche qui ne fait rien. Deux volées et un palier — ce qu'est une vraie
  tourelle ;
- **la cloche a été refusée par le garde-fou des portes**, elle bouchait le palier. On a écouté le
  générateur au lieu de désarmer le garde : elle pend maintenant d'une POUTRE, ce qui est à la
  fois plus juste et dérivable d'une seule rangée.

### 🎮 LES SIX MINI-JEUX, ET POURQUOI ILS SONT EN CANEVAS

Les mini-jeux existants du dépôt (pêche, grange, morsure) sont des `div` stylés : un curseur qui
glisse dans une gouttière. Ça marche, ça ne raconte rien. Les cinq écrans de la quête sont donc
**du canevas**, sur demande explicite de Guillaume (« du dynamisme »), et surtout **leur difficulté
est DIÉGÉTIQUE** : ce n'est pas une barre qui est dure à viser, c'est de la vapeur qui cache ce
qu'on regarde.

| | le geste | ce qui rend la chose difficile |
|---|---|---|
| **cool** (ch. 1) | arroser par à-coups, la consigne descend blanc → orange → rouge → bleu | **chaque giclée fait un panache qui masque la jauge une seconde** — on arrose au jugé, puis on vérifie |
| **dive** (ch. 3) | couler, corriger le courant, prendre l'éclat AU BATTEMENT | on ne voit **que l'intérieur de la flaque** de lumière, et c'est l'autre joueur qui la promène |
| **rack** (ch. 4) | balayer la lumière sur cent perles | **deux bornes de vitesse** : trop vite l'ombre passe, trop lentement le verre chauffe et l'ombre se brouille |
| **lure** (ch. 4) | mener la pie, pas la tirer | elle a du **retard** et de la **patience** : elle décroche si la lumière s'arrête ou si elle saute |
| **duet** (ch. 5) | tenir les touches d'orgue · viser la Lyre qui dérive | deux pièces, deux jeux, **un seul échec** |

⚠️ **Rater ne coûte JAMAIS l'étape** : on recommence la manche. Aucun minuteur d'échec nulle part.
C'est ce qui autorise à monter la difficulté sans décourager, et la seule raison pour laquelle un
public de 7 ans et un public de 27 ans peuvent jouer la même chose.

⚠️⚠️ **CE QUI TRAVERSE LE RÉSEAU PENDANT LE DUO EST LA PRÉSENCE, PAS LA PERFORMANCE — et c'est un
arbitrage, pas un oubli.** La conception voulait que chacun voie l'effet de l'autre en direct. Une
visée image par image, c'est un message par image, c'est-à-dire le plafond dur de 10/s crevé par un
seul joueur (§3 de `CLAUDE.md`), **et dépassé silencieusement**. Ce qui circule déjà, en revanche,
c'est *où est l'autre* : le faisceau faiblit donc quand le partenaire quitte son poste
(`STAR_DUET_ALONE_MUL`). Coopération réelle, zéro message, et un geste qu'on comprend sans notice.

### ⚠️⚠️ CE QUE LE FAIT DE REGARDER L'ÉCRAN A TROUVÉ, ET QUE SIX BANCS VERTS N'AVAIENT PAS VU

C'est la partie la plus utile de ce chapitre. Au moment de la première séance, `verify-quete`,
`render-beffroi`, `verify-vallee`, `verify-strings` et le build étaient **tous au vert**. Dix
défauts ont été trouvés en jouant, et **cinq d'entre eux rendaient un lieu inatteignable** :

| # | ce qu'on voyait | la cause, et ce qu'elle enseigne |
|---|---|---|
| 1 | l'arrêt « beffroi » téléportait **devant la maison de la ferme** | la liste des clés acceptées était ÉNUMÉRÉE à la main dans `FermeGame`. **Une porte sans chemin de code MENT** — le défaut du 438/441 pris par l'autre bout. Parade : `C.DEV_FLOOR_OF`, la JOINTURE de `DEV_TELEPORTS` et `COURT_FLOORS` |
| 2 | le bouton s'appelait « churchTower » | `devTeleportName` finit par `\|\| k` : **un repli poli affiche la clé brute au lieu de planter**. Invisible à la relecture, criant à l'écran |
| 3 | le bandeau de niveau aussi | même repli, même famille, autre table (`courtFloorName`) |
| 4 | écran NOIR, personnage invisible | la position d'arrivée était recopiée (`COURT_SPAWN`, x 22,5) et le beffroi tient dans sa tourelle (x 6…15) : **on atterrissait dehors**. Parade : `E.courtFloorSpawn`, dérivée de la cage d'escalier |
| 5 | le premier pas quittait le beffroi | …et cette arrivée dérivée tombait **sur une marche**. Une case praticable qui n'est pas un endroit où se tenir |
| 6 | le refroidissement repartait **avant le premier appui**, en boucle | la chaleur démarrait à 1,0 avec un plafond ABSOLU à 1,04. Le plafond est maintenant RELATIF à la consigne, comme le plancher (`STAR_COOL_BURN`) |
| 7 | la flaque de plongée couvrait **42 % de l'écran** | une division « au jugé » par 14 au milieu du rendu. Or c'est LE NOIR autour d'elle qui fait la coopération. Parade : `STAR_POOL_VIEW_TILES`, une échelle nommée |
| 8 | deux titres de mini-jeu **coupés en plein mot** | on passait une CONSIGNE comme TITRE. Un titre est un nom, une consigne est une phrase |
| 9 | la ligne de consigne du leurre **peinte par-dessus** | le décor était peint après le cadre commun |
| 10 | la carte annonçait le chapitre qu'on **quittait** | trouvé au branchement : la mise en scène disait l'inverse de ce qu'elle voulait dire |

⚠️ **Les dix sont maintenant figés par des contrôles** — `verify-quete` est passé de 163 à
177 contrôles pendant cette seule séance, et les nouveaux ne sont pas des contrôles « en plus » :
ce sont ceux qui manquaient. *La question n'était jamais « où est le bogue », c'était « quelle
grandeur ne mesure-t-on pas ».*

⚠️⚠️ **ET LE PIÈGE DU BANC DE NAVIGATEUR A ENCORE COÛTÉ UNE DEMI-HEURE** (il est décrit au §10 de
`CLAUDE.md`, il a été relu, et il a quand même mordu) : le panneau masqué ne compose une image que
pendant une capture, donc `requestAnimationFrame` ne tourne que par à-coups, le personnage
n'avance pas et les mini-jeux sautent des manches entières entre deux clichés. ⚠️ **Le remède du
§10 — remplacer `rAF` par un `MessageChannel` — a FIGÉ l'onglet** écrit naïvement : un relais qui
se repose un message à chaque image tourne en boucle serrée et sature le moteur de rendu. *Il lui
faut un frein.* La parade qui a marché : **monter les cinq mini-jeux isolément** sur une page
jetable (`StarMinigame` est exporté pour ça), où il n'y a ni monde ni caméra à faire tourner.

### ⚠️ CE QUE CE CHAPITRE NE DÉCRIT PAS ENCORE

**Ce qui reste, et c'est court.** La quête est jouable de bout en bout : la chute s'arme toute
seule, les cinq chapitres s'enchaînent, les cinq mini-jeux se jouent, les trois scènes se jouent,
le pisteur et la compagne suivent. Ce qui n'a **pas** été vu à l'écran : les cinq mini-jeux joués
JUSQU'À LA VICTOIRE à cadence réelle (le banc de navigateur ne le permet pas — voir ci-dessus),
la scène finale complète, et **la quête à DEUX CLIENTS** — c'est-à-dire toute la moitié
coopérative. Le tableau d'avancement de **`components/ferme/QUETE.md` §10** dit exactement ce qui
est codé, ce qui est regardé, et ce qui ne l'est pas ; **il fait autorité tant que la quête n'est
pas jouée à deux**.

⚠️ **Un point de conception attend Guillaume** : le dessin de la compagne (cinq écritures, pas
encore juste — deux directions chiffrées dans `QUETE.md` §12.3), et le contenu de la récompense
cosmétique, dont l'arbitrage est posé et vide (`resolveStarGift`).

---

## 26. ZIP 446 — LE CRATÈRE REFAIT SUR MODÈLE : DU RELIEF, DE LA CHALEUR, ET UN TROU OÙ L'ON DESCEND

> ⚠️⚠️ **ZIP 459 — CE CHAPITRE DÉCRIT LE DESSIN ; LE MOUVEMENT A CHANGÉ DEPUIS.** On ne se contente
> plus de s'enfoncer à l'image : on **perd pied** sur la paroi, on **dévale** avec de l'inertie, on
> se **rétablit** au fond, et on **s'agrippe** au bout de trois secondes de direction tenue pour en
> ressortir. Cinq états purs (`starSlipStep`, `quete.js`), trois poses découpées dans la feuille du
> personnage (`drawStarSlide` / `drawStarBrace` / `drawStarClimb`, `fermeArt.js`), et un banc qui
> JOUE la sortie du trou depuis 317 points de départ. ⚠️ **Rien de ce qui suit n'a bougé** — le
> creux dessiné (`starCraterSink`) reste la seule source, et c'est LUI que la physique
> échantillonne. Le détail est au **§12.0 de `QUETE.md`**, et la raison pour laquelle une gravité
> permanente aurait supprimé le chapitre 2 y est en tête.

**Demande de Guillaume, deux images à l'appui :** « redesign du cratère. très rigoureux avec
profondeur : quand on se déplace à l'intérieur, prévoir un déplacement qui suggère une profondeur ;
pas plat. il doit fumer pendant un moment, avant de se refroidir, et nous permettre de récupérer
l'étoile. » Puis, en cours de route : « attention de bien reproduire l'effet 3D de la référence ».
Les deux images sont le MÊME cratère à deux instants — l'un fumant, l'autre refroidi — et c'est
cette paire, plus que chaque image, qui a dicté le chantier.

### Ce qui n'allait pas, et ça tient en un mot

Le cratère du 444 était **six anneaux concentriques et vingt-six traits**. Il passait tous les
contrôles du banc, il était lisible, et il était **plat**. ⚠️ **Aucune grandeur ne mesurait la
profondeur** — c'est, une fois de plus, la question du §25 : *« quelle grandeur ne mesure-t-on
pas ? »*, pas *« où est le bogue »*. `render-etoile` mesurait l'emprise, l'ondulation du contour,
la propreté : trois bonnes choses, et pas celle-là.

### Les cinq pièces, et pourquoi chacune est là

| pièce | où | ce qu'elle apporte |
|---|---|---|
| **le relief éclairé** | `fermeArt.js` · `craterBake` | une hauteur le long du rayon → une pente → `1 − k·pente·cos(a − lumière)`. Une formule, quatre lectures (paroi ouest sombre, est claire, dos du bourrelet clair à l'ouest, sombre à l'est) |
| **la gerbe de fibres** | `CRATER_RAY`, `craterRayAt` | 56 traînées radiales de longueurs très inégales (queue lourde), bord en ligne brisée : la silhouette de splash du modèle |
| **les fissures** | `craterCracks` | marche aléatoire ramifiée depuis la pointe des fibres, jusqu'à `STAR_CRATER_CRACK_R` |
| **la chaleur** | `quete.js` · `starCraterHeat` | braises et fumée décroissantes, plancher tant que l'étoile est au fond |
| **l'enfoncement** | `starCraterSink` + `drawCharacter` | on descend DANS le trou, on enjambe le bourrelet |

### ⚠️⚠️ DEUX RAYONS, ET LA SEULE DÉROGATION ASSUMÉE DU DÉPÔT À LA RÈGLE DU 440

`STAR_CRATER_DRAW_R` (4,5 cases) est **la masse de terre** : le générateur garantit un disque
d'herbe libre de ce rayon, donc elle ne recouvre jamais rien, et le banc le mesure **sur le
pixel**. `STAR_CRATER_CRACK_R` (7,6 cases) est **les fissures, et elles seules** — elles sortent
de l'emprise garantie, ce qui serait interdit pour une masse (« la case d'un décor n'est pas la
surface qu'il couvre ») et ne l'est pas pour un trait d'un à trois pixels dans un **décal de sol
peint avant tout le reste** : une fissure passe SOUS l'arbre qu'elle croise, ne cache rien, ne
bloque rien. ⚠️ **La dérogation est nommée, elle a son propre nombre, et le banc mesure les deux
rayons séparément** pour que personne ne confonde les deux cas.

### ⚠️ L'ENFONCEMENT EST UNE GRANDEUR DE DESSIN, ET RIEN D'AUTRE

`starCraterSink(dx, dy, T)` rend un **décalage d'image** en pixels : +11 au fond, −3 sur le
bourrelet, 0 dehors. Il est appliqué à `py` dans **`drawCharacter`**, c'est-à-dire dans le seul
entonnoir par lequel passent moi, les joueurs distants, les résidents et les visiteurs — écrit
dans la branche « moi », j'aurais été le seul à m'enfoncer et, à deux clients, chacun aurait vu
l'autre marcher à plat sur le trou. ⚠️ **Il ne touche ni la position diffusée, ni la clé de tri,
ni la collision** : en altitude de case (`TOWN_ELEV_PX`), le trou serait devenu une falaise que
`canStandTown` refuse de franchir (`TOWN_STEP_MAX`) — **un cratère où l'on ne peut pas entrer**,
très exactement l'arc du pont que le 439 a évité de justesse. ⚠️ Et il lit `craterHoleK`, **le
même champ que le dessin** : la cuvette où l'on s'enfonce est au pixel près celle qu'on voit.

### ⚠️ LA CHALEUR EST DÉRIVÉE, ET C'EST UNE PORTE

`starCraterHeat(e, elapsed)` : plein feu à la chute, chute rapide, **plancher à
`STAR_CRATER_EMBER` tant que l'étoile est au fond** (la seconde image du modèle fume encore), zéro
le jour où on la sort. Rien n'est stocké, rien ne circule — `e.fall` partait déjà dans l'`apply`.
Tant que ça fume, `resolveStarCalm` **refuse silencieusement** et l'invite dit « E: wait for it to
cool » : on ne sort pas une étoile d'un trou brûlant, et le chapitre 2 commence donc par une
minute où l'on n'a rien à faire que regarder — ce qui est le sujet de ce chapitre.

⚠️⚠️ **`elapsed` EST UNE DURÉE, PAS UNE DATE, et c'est tout le soin réseau** : l'hôte passe
`now − e.fall` (deux dates de SON horloge), le client passe le temps écoulé depuis SA propre
réception de la chute, ancrée en `localStorage` (même forme que `starFallSeenKey`). On ne compare
jamais deux horloges (§3 de `CLAUDE.md`). ⚠️ **Et l'ancre du client est toujours PLUS TARDIVE que
celle de l'hôte** — on ne reçoit pas avant qu'il émette : le client ne demande donc que
lorsqu'il se croit refroidi, c'est-à-dire toujours après que l'hôte l'ait accordé. **L'hôte n'a
jamais à refuser**, et le jeu ne peut pas « proposer puis refuser » (défaut du 426).

### Trois défauts de BANC trouvés en le lançant, et ils valent leur place ici

1. **Il mesurait la profondeur sur le cratère CHAUD** : les braises éclairent le fond (L 72 contre
   70 pour la lèvre), donc le banc jugeait « pas de profondeur » un dessin qui en a. On mesure la
   TERRE ; le feu se mesure ailleurs.
2. **Il séparait terre et fissure par la LUMINANCE** — ça marchait tant que le cratère était
   éclairé mollement, et c'est devenu faux dès que la paroi ouest est passée dans l'ombre : « 72 %
   d'irrégularité » annoncés sur un contour parfaitement régulier, parce que le banc ne VOYAIT pas
   le côté sombre. La terre est peinte **opaque**, les fissures ne le sont jamais : la mesure passe
   par l'**alpha**, qui ne dépend pas de l'éclairage.
3. **Il comptait « du feu » par la couleur** (`R > 150 && R > 2·B`, puis un écart rouge-bleu) : la
   lèvre de terre éclairée passait le test, donc soixante-quinze braises comptées là où il y en
   avait neuf. Ce qu'on veut savoir n'est pas « quels pixels sont orange » mais **« qu'est-ce que
   la chaleur AJOUTE »** — une différence entre deux images, exacte par construction.

*Trois rédactions, trois fois la même faute : le banc mesurait une PROPRIÉTÉ VISIBLE là où il
fallait mesurer une DIFFÉRENCE.*

### ⚠️ ET LE PIÈGE DU BANC DE NAVIGATEUR A UNE PARADE QUI MARCHE, ENFIN

Le §25 racontait qu'il avait mordu au 444 et que le remède connu (`MessageChannel`) figeait
l'onglet. Il a mordu encore : `document.visibilityState === "hidden"`, **`requestAnimationFrame`
ne se déclenche jamais**, le fermier ne bouge pas d'un pixel et on croit à un bogue de commandes.
**La parade tient en une ligne, et son frein est dans sa forme :**

```js
window.requestAnimationFrame = (cb) => setTimeout(() => cb(performance.now()), 16);
```

Mesuré : **31 à 36 images par 500 ms** dans un onglet masqué, le monde tourne, le personnage
marche, les positions se lisent. Le `MessageChannel` du 444 n'avait pas de frein ; `setTimeout(…,
16)` en est un par construction. ⚠️ **Corollaire** : tant que le patch n'est pas posé,
`getImageData` relit la **dernière image composée**, c'est-à-dire un état périmé — deux mesures de
suite y donnent le même nombre, et on accuse le code qu'on vient d'écrire.

### Ce que ça ne fait pas

- ⚠️ **Les familiers ne s'enfoncent pas** (`drawPetsFor` a son propre chemin de dessin) : un chien
  qui suit son maître au fond du trou marche sur le rebord. Vu, laissé, daté.
- ⚠️ **La fumée est dans la file de tri à la rangée du cratère**, donc un joueur au nord du trou
  passe correctement derrière, mais la colonne ne se coupe pas sur un bâtiment proche — il n'y en
  a aucun dans le pré, et c'est la raison pour laquelle on n'a rien fait de plus.
- **Le bassin de verre vert de la fin** (phase 1) reprend la même géométrie et n'a jamais été vu
  en jeu — il demande une quête terminée. Il est sur la planche `etoile-cratere.png`, troisième.

## 27. ZIP 447 — LA SECONDE PLANCHE, LE SOL REFAIT, ET L'ESCALIER À QUART TOURNANT

**Ce qui est livré, mesuré et regardé à l'écran :** l'import de la seconde planche de
Guillaume (`refs/planche2.png` → `components/ferme/planche2.js`, 17 sprites), le SOL de
Valley Town recalé sur sa maquette, et la volée monumentale devenue un **escalier à quart
tournant** avec ses rampes, ses contremarches, ses limons et sa végétation de pied.

### 27.1 L'échelle d'une planche peut ne pas être mesurable — alors on la DÉRIVE

⚠️⚠️ **LA PLANCHE 2 N'A PAS DE PAS NATIF, ET DEUX MESURES ONT ÉTÉ ÉCRITES PUIS JETÉES.**
La planche 1 (439) en avait un, franc : 3,25, trouvé par autocorrélation de la période des
haies (52 px = 16 × 3,25). La seconde est dessinée FIN, avec de l'anticrénelage : ses plages
de couleur constante font 1 et 2 px. Un peigne de gradient puis un histogramme de plages ont
été écrits pour retrouver son pas ; **c'est le contrôle qui les a jetés** — lancés sur la
planche 1, dont on CONNAÎT la réponse, ils rendaient 3,0 avec une erreur de 0,27 sur un
maximum de 0,5, c'est-à-dire du hasard. *Une mesure qui ne retrouve pas la réponse connue ne
mesure rien, et la seule façon de le savoir est de la lancer sur un cas connu.*

L'échelle vient donc des **gabarits du jeu**, sur cinq objets indépendants qui tombent
d'accord à moins de 3 % : le banc (138 px pour les 36 natifs de `benchWood`), le petit arbre
(174×209 pour le gabarit 44×52 du 438), le lampadaire (195 px pour un canevas de 48), la haie
(62 px pour UNE case de 16) et la maison (349 px pour les 96 d'une maison de ville).
**Une case = 62 px image**, soit un pas de 3,875. On garde la valeur de la HAIE parce qu'elle
est le seul objet qui doive tomber au pixel près : elle se répète case par case.

⚠️ **LE FOND SE PREND PAR LA COULEUR ICI, ET C'EST L'INVERSE DE LA RÈGLE DU 439.** « Le fond
n'est pas une teinte, c'est ce qui est connexe au bord » a été écrit contre la planche 1, dont
le fond est gris et dont la moitié des objets le sont aussi. La planche 2 est le cas inverse :
fond blanc pur (253-255, écart RVB ≤ 2), pixel le plus clair du dessin à 178 — aucune ambiguïté
— **et des jours FERMÉS entre les balustres**, que le remplissage depuis le bord n'atteint
jamais. La connexité seule aurait livré une balustrade pleine, c'est-à-dire un muret.
*La bonne règle dépend de ce qui est ambigu dans l'image qu'on a, pas dans celle d'avant.*

⚠️ **DEUX EXCLUSIONS ONT ÉTÉ NÉCESSAIRES, ET AUCUNE N'ÉTAIT VISIBLE DANS LE CODE** : le pied
du petit arbre pend dans la boîte de l'escalier, le bas de la balustrade tombe dans celle de
la maison. Les deux se sont vus sur la planche de contrôle (`tools/out/planche2-importee.png`),
sous la forme d'une souche brune qui flotte et d'un trait violet au-dessus d'un toit. **Aucun
contrôle ne pouvait les lever** : le dessin visé est ENTIER, il a juste un morceau de voisin
en plus, et « en plus » ne déclenche rien.

### 27.2 Le sol : la structure était juste, la MATIÈRE était fausse

`tools/verify-sol2.mjs` (neuf contrôles) compare le sol du jeu à `refs/scene2.png` passés par
la même toise. Il existe parce que **la grandeur qui manquait est l'écart à la référence** :
`render-rues` mesure très bien le bouclage, la période et le nombre de teintes, et aucun de ces
trois nombres ne bouge si l'herbe du jeu est d'un vert franc et celle de Guillaume d'un vert
grisé. Résultat de la première mesure :

| | avant | après | référence |
|---|---|---|---|
| herbe · saturation | 56,6 % | **42,9 %** | 42,7 % |
| herbe · écart-type | 18,3 | **11,6** | 10,5 |
| chemin · médiane de luminance | 106 | **92** | 92 |
| chemin · écart-type | 45,8 | **33,7** | 33,7 |

Le pavé de gazon du 438 n'a pas changé d'une ligne de FORME (plaques, touffes sur suite R2,
fleurs rares) — son écart-type tombait déjà à 1,4 % de la référence. Ses sept couleurs sont
maintenant celles que la quantification lit dans la maquette. Les 42 couleurs du pavé de rue
ont été ramenées par une **affine mesurée** (`L' = (L−106)×33,7/45,8 + 92`) : le mortier ne
bouge presque pas, les pierres descendent beaucoup.

⚠️ **UN DÉFAUT DE BANC CRÉÉ PUIS CORRIGÉ DANS LA MÊME HEURE, ET IL VAUT D'ÊTRE LU.** La
première toise comptait les brins au-delà de **1,2 écart-type** — un seuil qui se resserre
quand l'image s'aplatit. Une pelouse rendue uniforme aurait donc vu sa « densité de brins »
MONTER, et le banc aurait applaudi le défaut. C'est le grain du 438 pris pour de la qualité,
refait à l'identique. Le seuil est désormais **fixe et calé sur la médiane** (±12 de
luminance), qui est le ton de base d'un sol semé et ne bouge pas quand le dessin change.

⚠️ **ET LA ZONE DE RÉFÉRENCE EST UNE MESURE.** Prise trop large, elle mordait sur la haie et le
muret : 1,9 % de gris versés dans une palette d'herbe, presque rien sur la luminance, et la
SATURATION faussée — c'est-à-dire précisément le nombre qu'on était venu chercher.

### 27.3 L'escalier à quart tournant : aucun mécanisme neuf

⚠️⚠️⚠️ **UN QUART TOURNANT EST DÉJÀ EXPRIMABLE : deux volées droites à altitudes de raccord
différentes, DÉCALÉES, séparées par un palier plat.** Le réflexe aurait été d'inventer un
descripteur `corner` avec un sens de virage — un second de quelque chose, payé en cas
particuliers dans les vingt endroits qui lisent `TOWN_STAIRS` (§4). Le moteur ne voit que des
cases et des altitudes ; il n'a jamais eu besoin de savoir qu'un escalier tourne.
**C'est le DÉCALAGE qui fait le virage, pas un angle** : volée basse praticable en x 143-148,
haute en x 137-140. Depuis le palier, le nord n'est ouvert qu'à l'ouest. La contrainte naît de la
CARTE, donc `canStandTown` la fait respecter et `townFindPath` la contourne, sans une ligne.

Onze hausses, la plus grande à 0,10 pour un `TOWN_STEP_MAX` de 0,34.

⚠️⚠️ **DEUX DÉFAUTS TROUVÉS PAR `verify-vallee`, ET LE SECOND EST UNE FORME NEUVE.**
1. La volée avait d'abord été posée **au milieu d'une avenue**. Recalée.
2. **108 trajets sur 21 756 finissaient « bloqué en (143,28) ».** L'A\* coupe en DIAGONALE vers
   le palier ; le marcheur, lui, se déplace **axe par axe**, et sa boîte de 0,35 de profondeur
   enjambait alors 0,4 de dénivelé : les deux contrôles d'altitude refusent, il ne peut plus ni
   avancer ni reculer. ⚠️ **UNE ARÊTE FRANCHISSABLE EN DIAGONALE NE L'EST PAS FORCÉMENT EN DEUX
   PAS AXIAUX**, et c'est vrai partout où un palier surplombe autre chose que sa volée.
   ⚠️ **La parade n'a pas été d'élargir un seuil** : on empêche d'y aller, et la chose qui
   empêche d'aller au bord d'une terrasse s'appelle un **garde-corps** — l'objet exact que la
   planche pose là. *La collision et le dessin disent la même chose ; c'est le seul cas où l'on
   a le droit de les faire coïncider.*

Puis le banc a refusé ces garde-corps tant qu'ils étaient **invisibles** (dix cases bloquantes
que personne ne dessinait) : ils sont devenus des décors. *Ce qui arrête le joueur doit être
quelque chose qu'il VOIT, et la façon sûre de s'y tenir est que la même liste serve aux deux.*

⚠️ **465 — LE DESSIN AVAIT PERDU L'AXE EN APLATISSANT LA LISTE.** Les rectangles horizontaux
et verticaux devenaient tous un même décor de rambarde. **467 a supprimé ce montage** :
`TOWN_RAILS` ne sert plus qu'aux collisions, tandis que `courtBlock` porte les deux orientations
exactement telles qu'elles existent dans `ESCALIERDETOURE`. `render-escaliers` vérifie désormais
le bloc unique, son masque et son seul appel de dessin ; il n'existe plus de sprite `rail` ou
`railY` à orienter.

### 27.4 « Tout est condensé et plaqué en 2D » — les trois nombres derrière la phrase

Guillaume, devant le premier jet. Trois causes, toutes chiffrables :

1. **`TOWN_ELEV_PX` valait 30.** Une marche montait de 4,5 px pour une case large de 16, et un
   étage entier ne s'élevait que de 30 px — moins de deux cases. Rien ne pouvait se lire comme
   étant AU-DESSUS de quoi que ce soit. **Porté à 48** : un étage vaut trois cases, une marche
   monte de 9,6 px pour 16 de giron (rapport 0,6, celui d'un vrai escalier). ⚠️ La note du
   paramètre le disait déjà : il est **purement optique**, la marche et les A\* ne lisent que
   `elev`. Rien à re-tester, et les 34 bancs l'ont confirmé.
2. **`STAIR_TREAD` valait 4 px** — donc QUATRE nez de marche peints dans une case qui n'en
   franchit qu'une. Le dessin promettait quatre marches, l'altitude en tenait une : une volée
   devenait une texture rayée posée à plat. **Porté à 16 : une case, une marche.** ⚠️ Aucun
   banc ne pouvait le dire, parce qu'ils comptaient les nez **sans jamais les comparer au
   relief**. `render-escaliers` a donc gagné le contrôle qui manquait : *la marche dessinée
   est-elle la marche franchie ?*
3. **La contremarche était un morceau de FALAISE.** Le trou sous une marche était bouché par
   `drawTownCliffFace`, le parement d'un mur de soutènement — de la pierre brute à joints
   décalés, faite pour une hauteur d'étage. `drawTownStairRiser` lui donne ce qu'est une
   contremarche : une dalle dressée, lisse, sombre au pied, avec un liseré clair au sommet.

Et trois indices de profondeur ajoutés ensuite, sur demande : le **limon** est devenu un volume
(un dessus éclairé, une FACE de pierre qui descend au sol, une ombre au pied qui déborde d'un
pixel) au lieu d'un voile translucide ; l'**ombre au pied d'un mur suit sa hauteur** au lieu de
faire 3 px quoi qu'il arrive ; les **rampes sont posées SUR les cases de marche extérieures**,
ce qui les fait monter avec la volée (`pushE` classe chaque décor à l'altitude de sa case) —
une rampe posée sur l'herbe voisine serait restée plate le long d'un escalier qui monte.

### 27.5 Ce qui reste à faire — POUR UNE REPRISE, DANS L'ORDRE

⚠️⚠️ **C'EST LE DOCUMENT DE REPRISE DU CHANTIER, et `CLAUDE.md` y renvoie depuis son bloc
⏭️ REPRISE.** Rien de ce qui suit n'est cassé ; tout est **non fait**. La liste est ORDONNÉE :
le n°1 est la prochaine action, et les suivants ne se prennent pas avant.

⚠️ **Étape 0, avant de regarder quoi que ce soit :** remonter les deux échafaudages du §10 de
`CLAUDE.md` (`.env.local`, page jetable, `fake-supabase`, correctif `requestAnimationFrame`).
Ils sont supprimés à chaque fin de zip, exprès.

1. ⚠️⚠️ **LA MAISON `house` EST IMPORTÉE ET N'EST POSÉE NULLE PART.** 90×90 natifs, sprite
   propre, dans `planche2.js`. Deux choses avant de l'employer : **son texte « Aurelien » est
   CUIT dans le sprite** (il faut effacer ces pixels à l'import et réécrire le nom VIVANT au
   rendu, §4 — c'est ce qui permettra d'y mettre le nom du joueur), et les dix façades de
   `townHouseVariant` sont à 96×96 : le remplacement est un choix de CONTENU (garder dix
   maisons différentes, ou faire de celle-ci un modèle de plus).
2. **`treeBig`, `treeSmall`, `brickWall`, `stoneWall`, `pathStone` sont importés et inemployés.**
   Le grand arbre est délibérément hors gabarit (60×85 contre 48×64) : c'est un arbre de PLACE.
3. ⚠️ **LE CHEMIN PORTE LA COULEUR DE GUILLAUME, PAS SES PIERRES.** `pathStone` fait 24×32
   natifs : un tronçon, pas une texture. Le répéter dessinerait une couture tous les 24 px. La
   version exacte consiste à relever la position et la taille de chacune de ses pierres et à les
   reposer sur un pavé de 64 qui boucle. Une demi-séance.
4. ⚠️ **L'ÉCART FERME/VILLE S'EST AGRANDI.** La ferme garde le vert saturé du zip 232 ; la
   décision du 424 interdisait de mêler les deux changements. Un joueur qui prend le train voit
   maintenant deux herbes différentes.
5. **Les trois autres volées n'ont pas été retouchées.** Elles héritent du nouveau
   `TOWN_ELEV_PX` et des contremarches, mais restent droites et sans rampe.
6. ⚠️ **AUCUN BANC NE REGARDE LES RAMPES NI LA VÉGÉTATION.** `render-escaliers` ne dessine que
   la couche de SOL ; tout ce qui vit dans la file triée (`pushE`) lui est invisible. C'est
   exactement le trou décrit au §« aucun banc ne regarde une fenêtre complète de Valley Town ».
7. **La séance à DEUX CLIENTS n'a pas eu lieu** — ni pour ce zip, ni pour la quête du 444.

---

## 28. ZIP 448 — LA COMÈTE REFAITE SUR MODÈLE, ET L'IMPACT QUI ARRIVAIT AVANT LA COMÈTE

**Demande de Guillaume, en deux morceaux :** « je veux revoir l'animation de la comète, qui est
trop ridicule. L'impact doit apparaître **après** l'écrasement de la comète et pas avant » ; et
« mettre au même niveau de détail et de soin graphique la comète elle-même et le cratère (très
bien travaillé) ».

⚠️⚠️ **LES DEUX MOITIÉS N'ONT QU'UNE CAUSE, ET C'EST LA MÊME QUE LES SOLS D'INTÉRIEUR : LE
DESSIN DE LA COMÈTE VIVAIT DANS LA CLOSURE DE LA BOUCLE DE RENDU.** Huit lignes au milieu de
`drawStarOverlay` — un `createLinearGradient` et un `arc()` blanc. Aucun banc ne pouvait
l'appeler, donc il est resté au niveau du jour où il a été écrit pendant que le cratère prenait
trois passes et sept contrôles. *C'est le deuxième visage du piège n°1 (« il fait vieillir »),
et c'est la troisième fois qu'il se paie dans ce dépôt.*

### 28.1 La chronologie — le défaut que sept contrôles n'ont pas vu

`e.fall` est l'horodatage de la chute, **daté au DÉBUT de la cinématique**. Or le décor le
lisait comme « c'est arrivé » :

| Où | Ce qui se passait | Depuis |
|---|---|---|
| `drawStarCrater` (ville) | le trou fumait, ses braises rougeoyaient et l'étoile brillait au fond **trois secondes avant que la comète ne touche le sol** | 444 |
| `starFurrow` (ferme) | **aucun test de quête ne le gardait** — le sillon était labouré dans le champ **dès le premier jour de la partie** | 444 |
| `starCraterSink` | on s'enfonçait de onze pixels dans un trou pas encore creusé | 446 |
| `starNearby` | l'invite « E : attends que ça refroidisse » s'affichait **sous la comète en vol** | 444 |

⚠️⚠️ **QUATRE PORTES SUR LE MÊME TROU, ET UNE SEULE LAISSÉE OUVERTE SUFFIT À RACONTER LA FIN
AVANT LE DÉBUT.** Les deux dernières n'ont **pas** été trouvées en relisant : elles se sont vues
en JOUANT, la seconde après que les deux premières aient été corrigées et déclarées finies.

⚠️ **LA GRANDEUR QUI MANQUAIT EST LE TEMPS.** Sept contrôles regardaient le cratère — sa forme,
sa profondeur, ses deux rayons, son refroidissement, sa fumée, son enfoncement, sa continuité —
et **aucun ne demandait QUAND il apparaît**. C'est le §25 mot pour mot : *quand Guillaume voit un
défaut qu'aucun banc ne voit, la question n'est pas « où est le bogue » mais « quelle grandeur ne
mesure-t-on pas ».*

**La parade est une jointure, jamais une seconde liste** : `Q.starImpactLanded(sceneKey,
elapsed)` dans `quete.js`, appelée par la cinématique ET par les quatre portes via
`starImpactLandedNow()`. ⚠️ Une scène **en attente** compte comme « pas encore vue » : un joueur
qui rejoint le lendemain a la chute en file, et lui montrer le cratère avant de la lui jouer
raconterait l'histoire à l'envers.

⚠️⚠️ **ET UNE CONSTANTE A ÉTÉ SUPPRIMÉE, PAS AJOUTÉE.** `STAR_CAM_FLASH_MS = 3000` existait
depuis le 445 et **seul le banc la lisait** : la cinématique écrivait `t > 3.0` en dur dans sa
closure. Le banc mesurait donc un nombre que le dessin ne lisait pas — *un banc qui n'a jamais pu
échouer ne vaut rien* (§10 de `CLAUDE.md`). Il n'en reste qu'une, `STAR_FALL_IMPACT_MS`, et les
deux côtés la lisent. Les quatre instants qui suivent l'impact (secousse, oiseaux, colonne,
textes) sont désormais écrits **en écart à elle**, plus en secondes absolues.

### 28.2 L'azimut — « l'impact ne peut pas être à l'ouest »

⚠️⚠️ **REMARQUE DE GUILLAUME, ET C'ÉTAIT UN VRAI DÉFAUT :** « si l'animation montre un
déplacement de la comète d'ouest en est, l'impact ne peut pas être à l'ouest. Donc adapter
l'animation à l'emplacement de l'impact (et ne pas la déclencher si la position d'un joueur pose
problème). » Le 445 partait **toujours** de `x = -60`, c'est-à-dire du bord ouest de l'écran, et
visait un point qui pouvait se trouver à sa gauche : on voyait une comète **reculer**.

**La parade n'est pas un cas particulier, c'est un changement de sens de lecture** : le point
d'entrée se DÉDUIT de l'impact (`impact − direction × LEN`, `LEN = 1,3 × diagonale`). L'entrée
est donc toujours hors champ, toujours en amont, et **il n'existe plus de position de joueur qui
pose problème** — la seconde moitié de la demande se règle en supprimant le cas, pas en
l'attrapant.

⚠️ **ET SANS POINT D'IMPACT, PLUS DE COMÈTE DU TOUT.** Le repli du 445 dessinait une trajectoire
arbitraire « pour ne pas ne rien dessiner » : il MENTAIT quand on venait d'entrer dans un
bâtiment. On garde le voile, la lueur, la secousse et le texte — *tu n'as pas vu la chute, tu as
vu le ciel s'allumer.*

⚠️⚠️ **LE SENS EST-OUEST N'EST PAS UN GOÛT : LE SILLON LE DICTE.** `starFurrowSprite` est plus
**profond à son bout ouest**, c'est-à-dire que la course s'y arrête ; un objet qui laboure creuse
de plus en plus jusqu'à se poser. Les deux modèles de Guillaume le confirment (elle arrive du
haut-droite). ⚠️ **Le texte anglais disait le contraire** (« The sky tears open, west to east »)
et personne ne l'avait relevé : *un texte n'est pas un décor, il AFFIRME* — corrigé en
« east to west ».

⚠️ **LA PLONGÉE SUIT LE TROU QU'ELLE CREUSE**, et c'est la seule chose qui change d'une carte à
l'autre : `STAR_FALL_DIVE` vaut **46°** en ville (un trou rond se creuse à la verticale) et
**19°** à la ferme (une balafre de six cases se laboure en rasant). *Le dessin au sol et la
trajectoire disent la même chose* — même discipline que le garde-corps du 447.

⚠️ **ET LE POINT DE POSE N'EST PAS LE CENTRE DE LA CASE À LA FERME** : le sillon fait 96 px et
se creuse à l'ouest, donc la comète vise le bout ouest du sprite. Le décalage **se dérive de la
largeur du dessin**, pas de `STAR_FURROW_LEN` recopié (règle du 440).

### 28.3 Le dessin — sept couches, et deux jets

Le dessin est dans **`fermeArt.js`** (`drawStarComet`, `drawStarCometTrail`,
`drawStarImpactFlash`) et **`render-etoile.mjs` le regarde** (planche `etoile-comete.png`,
onze contrôles). Sept couches, relevées sur les deux modèles de Guillaume : fumée en mèches →
feu en langues → halo cyan → cerne bleu nuit → noyau en bandes de bleu → cœur blanc pur →
croissant d'or **à l'arrière** + fin liseré à l'avant.

⚠️ **LE CROISSANT EST À L'ARRIÈRE, ET C'EST CONTRE-INTUITIF.** On attend l'incandescence sur la
face qui frappe l'air. Le modèle montre l'inverse, et il a raison : ce qu'on voit brûler est ce
qui a **déjà** été arraché et qui s'échappe. Peint à l'endroit « logique », la tête a l'air de
reculer. Le banc le mesure sur deux arcs opposés.

**Trois défauts corrigés entre le premier jet et le second, tous vus sur la planche :**

1. ⚠️⚠️ **LA TÊTE EST UN CHAMP, PAS UNE PILE DE DISQUES.** Premier jet : six `arc()` empilés et
   deux `clip()` pour tailler le croissant. Deux raisons de jeter, et la seconde est la vraie —
   `clip` **n'existe pas dans le faux canevas des bancs** (et son `restore()` ne rend que la
   transformation), donc le dessin aurait été juste en jeu et faux au banc ; et empilés, les
   disques se répondent par leur ORDRE, alors que ce qu'on décrit est **une couleur par (rayon,
   angle)**. C'est mot pour mot ce que le 446 a compris sur le cratère : **deuxième fois que la
   même forme paie.**
2. ⚠️⚠️ **LA QUEUE ÉTAIT UN TAMPON D'OUATE.** Mèches trop épaisses, fumée qui gonflait en plus :
   le résultat était **le dégradé qu'on remplaçait, en plus gros**. Le banc l'a chiffré avant
   l'œil (« 1 inversion de pente en travers » : aucune mèche ne se distingue de sa voisine).
   *Une queue se lit par ses VIDES autant que par sa matière* — les mèches se touchent à la tête
   et **s'écartent** au loin (`off ∝ s`). Corrigé : 5 inversions.
3. ⚠️ **TROIS PALIERS DE HALO DESSINAIENT UN BORD.** Le palier extérieur formait un disque franc
   sur le ciel noir — une assiette bleue posée derrière la comète. **Quantifier la valeur reste
   la règle, mais trop peu de paliers ne simplifie pas : ça dessine un bord.** Cinq paliers, le
   dernier presque rien.

⚠️ **Et deux défauts de forme, tous deux « invisibles en relecture, criants à l'écran » :** la
queue partait **devant** la tête au premier jet (le banc : 9,2 rayons devant contre 3,5
derrière) ; et la gerbe d'impact sortait **en stries horizontales** parce qu'un disque construit
en `dy` puis posé à `round(dy·sq)` laisse une rangée sur deux vide — *une ellipse doit être
décrite dans l'espace où on la peint.*

⚠️ **LE MOUVEMENT EST PERSPECTIF, PAS LINÉAIRE.** Un objet qui vient droit sur nous à vitesse
constante grandit en `1/d` et se déplace à l'écran en `1/d²` : d'où `k^1.9` sur le chemin et
`k^2.5` sur la taille. Elle traîne loin, minuscule, puis fond sur le point en un éclair — **c'est
la seule façon de la voir longtemps sans la rendre lente**, ce que Guillaume demande
explicitement (« une comète reste rapide »). La scène n'a pas été rallongée : 9 s, contact à
3,2 s, **2,05 s de comète** au lieu de 1,8.

⚠️ **LA TRAÎNÉE QUI RESTE DANS LE CIEL EST RE-CALCULÉE, PAS MÉMORISÉE** : les positions passées
sont `cpath(k')` pour `k' < k`, donc une pure fonction du temps. Un historique de positions
aurait vécu dans la closure — c'est-à-dire hors de portée de tout banc, et remis à zéro à chaque
remontage. *Le défaut même qu'on était en train de réparer.*

⚠️ **`q`, LE GROS PIXEL, SE DÉRIVE DU ZOOM RÉEL DE LA VUE.** La cinématique se peint en espace
écran par-dessus un monde dessiné à ZOOM 3 : une comète lisse au milieu de gros pixels est une
image étrangère collée sur le jeu. Réglé à la main, il aurait divergé le jour où le dézoom du
428 change.

### 28.4 Ce que ça ne fait pas

- **La comète ne se fragmente pas.** La fiction l'écrit (« un éclat dépasse la ville et se plante
  dans le champ de la ferme ») et les deux impacts la racontent déjà par leur FORME (trou rond
  contre balafre rasante, 46° contre 19°). Une fragmentation visible demanderait deux corps à
  suivre et deux points de pose ; c'est une demi-séance, et elle n'a pas été faite.
- **Aucun banc ne joue la scène.** Les onze contrôles regardent des dessins isolés ; la
  CHRONOLOGIE, elle, n'est mesurée que par les cinq contrôles purs de `verify-quete`. Ce qui se
  juge en la regardant tourner — *est-ce que ça fait peur ?* — ne se mesure nulle part.
- **La séance à deux clients n'a pas eu lieu.** La chute est datée par l'hôte et rejouée
  localement chez chacun : c'est le cas exact où deux clients diraient quelque chose qu'un seul
  ne dit pas.
- **La ferme n'a jamais été vue avec la comète pendant la NUIT** ; le voile de nuit et le halo
  cyan n'ont pas été regardés ensemble.

---

## 29. ZIP 449 — LE CRATÈRE BRÛLE : ON NE DESCEND PAS DANS UN TROU EN FUSION

**Demande de Guillaume, mot pour mot :** « si l'on entre dans le cratère incandescent sans
attendre qu'il ne se refroidisse, on est immédiatement blessé (envoyé pour blessure de 10 minutes
pour brûlure) ». Trois décisions de contenu ont été posées avant d'écrire une ligne (§2 de
`CLAUDE.md`) et c'est lui qui a tranché les trois : **on se réveille chez soi, à la ferme** ;
**seul le FOND brûle**, pas la pente ni le bourrelet ; **ça brûle jusqu'au refroidissement
complet**, c'est-à-dire exactement le seuil qui laisse sortir l'étoile.

### 29.1 Ce que ça fait

Le fond du cratère brûle tant que `Q.starCraterCool` est faux (les trois minutes du 446). Y
descendre pose une blessure de **dix minutes** (`C.BURN_INJURED_MS`, la durée que Guillaume a
donnée — la même que la défaite au défi, `RUN_INJURED_MS`), ramène le fermier à `C.SPAWN` **en
remettant sa zone à `farm`**, et affiche un toast qui dit la CAUSE (`burnToast`, bilingue).
Le repos forcé coupe les touches de déplacement comme toutes les autres blessures ; un autre
joueur peut le réduire à une minute avec un pansement (`injuryKind: "burn"` tombe dans la
famille de `drown` — aucun cas particulier à écrire).

### 29.2 Trois jointures, et aucune seconde liste

⚠️⚠️ **LE SEUIL DE TEMPS EST CELUI DE L'ÉTOILE, PAS UN SECOND.** `starCraterBurns` appelle
`starCraterCool`, la MÊME écriture qui autorise la sortie de l'étoile. Deux seuils auraient donné
« le jeu dit *c'est froid, tiens-toi tranquille* et brûle quand même » — le défaut du 426, payé
ici en dix minutes de repos forcé. **`verify-quete` le mesure explicitement** : il balaie la durée
et compte les instants où les deux ne disent pas la même chose (145 lus, 0 en désaccord).

⚠️⚠️ **LE RAYON QUI BRÛLE EST DÉRIVÉ DU DESSIN, PAS RÉGLÉ.** La brûlure lit `starCraterSink`
(fermeArt, 446) — l'enfoncement qui fait descendre le fermier à l'écran — et mord à partir de la
MOITIÉ de la profondeur (`STAR_BURN_DEPTH_K`). Ce qu'on voit sous ses pieds et ce qui le brûle
sont donc littéralement le même champ. Mesuré par `render-etoile` : **la brûlure fait 1,83 à 2,23
cases de rayon**, le trou 2,59 à 3,16, l'emprise dessinée 4,5, l'anneau de calme 5,5. Un second
rayon écrit en cases aurait dessiné une brûlure à côté du trou au premier réglage de
`craterHoleK`. ⚠️ **Toujours interrogé à la tuile de référence 16** : `starCraterSink` rend des
PIXELS D'ÉCRAN mis à l'échelle par `T/16`, donc appelé au zoom courant il ferait un cratère qui
brûle plus large quand on dézoome — ce qu'aucun banc n'irait chercher.

⚠️⚠️ **C'EST LA CINQUIÈME PORTE SUR LE MÊME TROU, ET ELLE PASSE PAR LA JOINTURE DU 448.**
`starImpactLandedNow()`, jamais `starFallen` : les quatre autres (le dessin, l'enfoncement,
l'invite `E`, le chevron) racontaient la fin avant le début ; celle-ci aurait PUNI avant le début.

### 29.3 ⚠️⚠️ LE DÉFAUT TROUVÉ EN JOUANT, ET IL EST DE LA FAMILLE DU 444

Les bancs étaient au vert (239/239 + les quatre nouveaux contrôles de géométrie) quand la séance à
l'écran a montré ceci : **l'arrêt dev « ☄️ le cratère » posait le joueur à trois cases du centre,
soit 1,1 case du disque qui punit.** Téléporter, appuyer une fois sur ↑, et dix minutes de repos
forcé. C'est mot pour mot la leçon du 444 — *les bancs mesuraient tous la bonne chose, aucun ne
mesurait l'ARRIVÉE* — et elle se reproduit **dès qu'un arrêt de téléport côtoie une règle neuve**.
L'arrêt est passé à quatre cases, et les quatre bornes qui justifient ce nombre sont toutes
dérivées : hors de la cuvette dessinée (`DRAW_R × CRATER_SQUASH` ≈ 3,9), dans le disque que
`starCraterPos` garantit libre (4,5), dans l'anneau de calme (5,5), sous le rayon d'invite (6,5).

### 29.4 Ce que ça ne fait pas

- **Aucune séance à deux clients.** La brûlure se constate chez soi et l'hôte ne fait que la
  persister (contrat de la noyade) : deux joueurs dont l'un descend pendant que l'autre regarde
  n'ont jamais été essayés.
- **Un joueur planté sur le point d'impact au moment de la chute est brûlé** dès la fin de la
  scène. C'est la conséquence exacte de « tu es dans le verre en fusion », mais ce n'est pas
  « entrer », et personne ne l'a joué (il faut se tenir sur une pelouse précise du parc au jour
  où l'étoile tombe).
- **Rien n'avertit avant de descendre**, sinon l'invite `E : attends que ça refroidisse` qui
  s'affiche déjà à 6,5 cases et la fumée. C'est délibéré — un trou qui fume est un avertissement —
  mais ça n'a pas été jugé par quelqu'un qui découvre le jeu.
- **Les résidents ne brûlent pas.** Ils ne vont pas au cratère, et leur donner la règle
  demanderait de la faire tourner côté hôte pour vingt entités à chaque image.

---

## 30. ZIP 451 — LE NAVIRE DES ÉTOILES, ET LA QUÊTE PARLE FRANÇAIS

**Demande de Guillaume, en deux temps.** D'abord le refus d'une première proposition, et il vaut
d'être cité parce qu'il porte tout le chantier : *« l'idée de construire une lyre est un peu
arbitraire ? »* — oui. **Une lyre est un objet d'ADULTE** : un enfant de sept ans ne sait pas ce
que c'est, donc « pourquoi on construit ça ? » est la première question qu'il pose, et c'est très
exactement celle qu'on ne veut pas entendre. Puis la sienne, qui n'a pas ce défaut :
*« construire un bateau magique avec les étoiles. Une fois qu'on les récolte toutes […] on arrive
à bâtir un grand navire qui permettra de prendre le large et d'amarrer sur des îles, dans le
futur. »*

### 30.1 Ce que le navire résout, et ce n'est pas un décor de plus

⚠️⚠️ **LE NAVIRE EST LE PISTEUR DE LA QUÊTE.** La règle qu'on se donne est celle des dix
secondes : *à n'importe quel instant, l'enfant doit savoir ce qu'il fait EN REGARDANT L'ÉCRAN,
sans ouvrir un menu et sans lire une phrase.* Un bandeau ne le fait pas — il faut savoir lire, et
il faut le relire. Un bateau à qui il manque un mât, si.

⚠️ **LES MORCEAUX MANQUANTS SONT PEINTS EN FANTÔME, À LEUR PLACE EXACTE.** Trois écritures ont
été envisagées et deux jetées : cinq logements vides sur une borne (il faut expliquer ce que la
borne compte), un bateau qui pousse morceau par morceau (on voit qu'il grandit, jamais ce qui lui
MANQUE). La troisième est le langage que tout jeu de construction emploie, et un enfant le lit
sans une ligne de texte.
⚠️⚠️ **ET LE FANTÔME EST DÉRIVÉ DE LA PIÈCE, PAS DESSINÉ UNE SECONDE FOIS** : on cuit la pièce, on
relit ses pixels, on remplace chaque pixel opaque par du bleu d'étoile sur un damier. Deux dessins
séparés auraient divergé au premier réglage (§8 de `CLAUDE.md`), et le symptôme aurait été le pire
possible — *le fantôme ne ressemble pas à ce qu'on obtient*, c'est-à-dire une promesse fausse.

### 30.2 ⚠️⚠️ IL N'AJOUTE PAS UN SEUL CHAMP D'ÉTAT

C'est le point d'architecture du chantier. Les cinq morceaux sont une **LECTURE** des cinq
trouvailles qui existaient déjà :

| morceau | vient de | chapitre |
|---|---|---|
| la coque | `furrow` | 1, le champ de la ferme |
| le safran | `lakeShard` | 3, le fond du lac |
| le mât | `beadShard` | 4, la perle de la verrerie |
| la voile | `nestShard` | 4, le nid de la pie |
| **la cloche** | `song` | 5, ce que la cloche donne |

Un compteur `ship: 3` dans l'état partagé aurait été le réflexe, et il aurait été le doublon du
§8 : le jour où l'on déplace une trouvaille, le navire suit tout seul, et il ne PEUT PAS afficher
quatre morceaux pour trois éclats trouvés. **Zéro migration SQL, zéro `send()`, zéro champ dans le
paquet de position.**

⚠️ **LA CLOCHE EST LE CINQUIÈME MORCEAU, ET C'EST CE QUI SAUVE LE RETOURNEMENT.** Elle a été
fondue il y a cent ans dans une étoile tombée qui n'est jamais repartie : trop lourde pour
rentrer, elle n'a jamais eu de bateau. Elle donne sa voix, elle devient la cloche de bord — donc
**elle voyagera sans jamais rentrer**. Le sacrifice reste, il se change en départ, et un enfant
comprend « la cloche va enfin voir la mer » sans qu'on lui explique rien.

⚠️ **L'ORDRE DES CINQ CLÉS VIT DANS `fermeConstants.STAR_SHIP_ORDER`**, lu par `quete.js` (qui y
accroche ses trouvailles), par `fermeArt.js` (qui y prend l'indice de la pièce qu'il peint) et par
le banc. Une seconde liste aurait affiché une voile là où le joueur a trouvé un safran **sans
qu'aucun banc ne puisse le voir** — chacun aurait mesuré la sienne. *Une jointure, jamais deux
listes* (449).

### 30.3 Le chantier naval est un lieu de la VILLE, pas un décor de quête

La cale, ses tins et la carcasse sur ber existent que la quête ait commencé ou non : Valley Town
est une ville de lac, elle a un chantier naval. Trois conséquences, toutes bonnes : l'emprise
bloquante est posée **une fois, au moment où l'on connaît la carte** (une case qui change de sens
en cours de partie est le piège que le sillon évite depuis le 444) ; `verify-vallee` la traite
comme n'importe quel bâti ; et le joueur qui n'a pas la quête voit un endroit de vie de plus sur
une rive qui n'en avait aucun.

⚠️ **LA POSITION EST DÉRIVÉE DANS LE GÉNÉRATEUR ET STOCKÉE SUR LE MONDE** (`tw.shipX/shipY`),
jamais recalculée dans `FermeGame`. Le cratère a deux écritures et c'est supportable parce qu'il
ne bloque rien ; ici le dessin et la collision doivent tomber sur la même case.

### 30.4 ⚠️⚠️ CE QUE LA SÉANCE À L'ÉCRAN A TROUVÉ, ET QUE TROIS CONTRÔLES VERTS DISAIENT BON

**Le navire était posé sur l'herbe haute, six cases et un muret au-dessus du lac.** Les trois
contrôles étaient au vert : placé, atteignable, « au bord de l'eau » — *36 cases d'eau lues*. Ils
mesuraient une PRÉSENCE là où il fallait mesurer une **DISTANCE**. C'est le §25 mot pour mot :
*la question n'est pas « où est le bogue » mais « quelle grandeur ne mesure-t-on pas ».*
⚠️ Corrigé en trois temps, et chacun a été mesuré parce que chacun s'est trompé :
1. **le balayage prend le MINIMUM**, plus la première case qui convient ;
2. **la marge est sur les côtés et au-dessus, jamais en dessous** — le premier jet exigeait de la
   terre ferme sous la proue, c'est-à-dire là où doit se trouver l'eau : plus aucune cale trouvée
   sur trois mille positions, et c'est le banc qui l'a dit ;
3. ⚠️ **le quai est autorisé, et c'est la CARTE qui l'impose** — en relevant le terrain, la rive du
   lac n'a aucune bande d'herbe au contact de l'eau, elle est bordée d'un quai de pierre sur toute
   sa longueur. Exiger de l'herbe ne rendait pas le placement plus propre, ça le rendait
   impossible. Ce qu'il faut protéger n'est pas le revêtement, c'est le **passage** : une seule
   rangée bloque, la promenade reste franchissable derrière, et le banc mesure ça.

⚠️⚠️ **ET DÉGAGER SANS REGARDER CE QU'ON COUPE LAISSE UN MOIGNON.** `verify-compo` a refusé la
première version : la boîte du navire coupait une haie en deux. Élargir la fenêtre de quatre cases
a simplement déplacé le tronçon isolé de (81,153) à (97,153) — *un rayon plus grand ne résout pas
un problème de connexité, il le déménage.* On propage donc **le long de la file**, de proche en
proche, ce qui s'arrête tout seul au bout de l'ouvrage.

⚠️ **Et un décor retiré doit rendre sa case** : lampadaires, topiaires et garde-corps posent
`solid` eux-mêmes, les enlever de la liste sans effacer leur collision laisse un **mur invisible**
— le défaut des six cents haies du 425, attrapé cette fois par le banc, sur une seule case.

### 30.5 La quête parle enfin français

⚠️⚠️⚠️ **LE BLOC `fr` CONTENAIT LITTÉRALEMENT `star: STAR_EN`.** Le fichier est bilingue sur 1 082
clés ; la quête était en anglais des DEUX côtés, c'est-à-dire que **le public visé ne pouvait lire
aucune ligne de la seule histoire du jeu.** `verify-strings` ne pouvait rien dire, et pour une
bonne raison : il apparie les CLÉS, et c'était le même objet, donc elles s'appariaient
parfaitement. **La grandeur qui manquait n'était pas la clé, c'était la VALEUR** — il a gagné le
contrôle « aucune SECTION n'est identique mot pour mot dans les deux langues », vérifié capable
d'échouer en remettant la régression.

⚠️ **Le registre est plus dur en français** : la langue est 15 à 20 % plus longue à sens égal, et
le bandeau coupe **en silence** au-delà de ~80 signes (449). Plusieurs consignes sont donc
raccourcies plutôt que traduites mot à mot — et `verify-quete` balaie désormais **les deux
langues**, alors qu'il ne lisait que l'anglais, c'est-à-dire la seule qui ne risquait pas d'être
coupée.

⚠️ **Un contrôle a dû dire l'INVERSE de ce qu'il disait.** `verify-quete` exigeait
`en.star === fr.star`, *le même objet* : c'était la bonne règle au 444 (une quête non traduite ne
peut pas diverger d'elle-même) et elle est devenue fausse le jour de la traduction — elle l'aurait
**refusée**. *Une question à laquelle on a répondu ne sort pas du fichier toute seule.*

### 30.6 Ce que ça ne fait pas

- ⚠️⚠️ **LE CHANTIER B — LES MAISONS — N'EST PAS COMMENCÉ.** Il est commandé, la décision de
  contenu est prise (une FAMILLE dérivée de `PLANCHE2.house`), et il reste entier. Voir §27.5, qui
  demeure son document de reprise, et le bloc ⏭️ REPRISE de `CLAUDE.md`.
- **Le navire n'a pas de « E : regarder ».** On le lit à l'œil, ce qui est le sujet — mais il n'y
  a aucune phrase pour dire ce qui manque, donc rien de bilingue à ce sujet.
- **Il ne part jamais.** La scène finale ne le montre pas larguer les amarres : les textes le
  disent (`end1`, `end2`), le dessin non. C'est une dette datée.
- **Aucune séance à deux clients**, ni pour le navire ni pour le reste de la quête.
- **Les cinq mini-jeux ne sont toujours pas joués jusqu'à la victoire** à cadence réelle.
- **Le jeu reste MUET.** Un seul son est importé dans `FermeGame.js` (`church-organ.mp3`) et le
  fichier n'existe pas, alors que `dig-dirt`, `door-open` et `cash-register` dorment dans
  `public/sounds/`. C'est le défaut qui fait dire « c'est pas fini » en dix secondes.

---

## 31. ZIP 454 — LA QUÊTE SE MÉRITE : UNE PORTE, DES PLANS, UN BÛCHERON

⚠️⚠️ **DEMANDE DE GUILLAUME, EN QUATRE POINTS.** Ils tiennent ensemble parce qu'ils répondent tous
à la même question — *qui construit ce bateau, et avec quoi ?* — que le 450 avait laissée ouverte en
faisant pousser un navire tout seul à mesure qu'on trouvait des éclats.

### 31.1 La porte : la comète ne tombe plus sur n'importe quelle ferme

*« LA ferme doit avoir déjà débloqué au moins eduardo et tristan (actif) ainsi qu'au moins
4 artisans sur la ferme. ce patch est logique : eduardo prend le bateau à la fin de la quête et
tristan y travaille. »*

`Q.starFallGate({ skills, artisans })`, appelée par `resolveStarFall`. Le CONSTAT se fabrique côté
hôte avec **deux fonctions qui existaient déjà** — `E.residentActiveSkill` (la même que la sucrerie
emploie pour savoir si Jérôme n'est pas en ITT) et `E.countSkilledResidents` (la porte d'apparition
de Carla depuis le 376). **Zéro nouvelle façon de compter un résident**, donc zéro seconde liste qui
pourrait dire autre chose que la première. Le seuil d'artisans est `CARLA_MIN_ARTISANS`, dérivé et
jamais recopié.

⚠️ **Elle rend ce qui MANQUE, pas un booléen** : sans ça, le premier symptôme de cette porte aurait
été « la quête est cassée » alors qu'elle attend deux habitants. ⚠️ Et **le menu développeur la
franchit** avec un contexte fabriqué : recruter six personnes avant de pouvoir regarder une
cinématique de douze secondes, c'est une scène qu'on ne juge qu'une fois.

### 31.2 Le fantôme se mérite — et c'est un vrai défaut du 450 qui se corrige

⚠️⚠️ **LE NAVIRE PEIGNAIT SES CINQ FANTÔMES DÈS LA PREMIÈRE NUIT DE LA PARTIE**, à quiconque
passait sur la rive du lac. Une silhouette spectrale de bateau complet, gratuitement, à un joueur
qui n'a pas commencé la quête : *la fin de l'histoire offerte à qui n'en a pas lu la première
ligne.* Aucun banc ne pouvait le voir — `render-navire` mesurait la forme des fantômes, leur
damier, leur débordement, leur pulsation, **jamais leur droit d'exister** (cinquième forme du défaut
de banc, 448 : *il mesure ce qu'une chose EST et jamais QUAND elle est*).

**La chaîne qui les débloque**, et c'est une étape de scénario entière :

1. **l'étoile conseille** — à peine sortie du cratère, elle regarde la cale vide et dit qu'il faut
   « quelqu'un qui dessine les bateaux ». Trois toasts à la suite de la rencontre : c'est le seul
   moment de la quête où l'histoire s'énonce, donc c'est là qu'il faut poser la suite ;
2. **la mairie** — sujet `engineer` chez Léonie Sarrazin. ⚠️ **C'est la ligne que le §4236 des
   constantes attendait depuis le 439** (« une quête future = une ligne dans cette table »), et
   c'est le **premier sujet de dialogue qui débouche sur une `req`**. La règle « aucun sujet ne
   donne rien » tient toujours : celui-ci ne DONNE pas, il PREND ;
3. **le prix** — 24 000 or (bourse commune) + 60 récoltes + 12 poissons (le sac du demandeur).
   ⚠️ **On vérifie les trois AVANT d'en prélever un seul** : un paiement en trois fois qui échoue au
   troisième laisserait l'or parti et le poisson en place, la seule faute vraiment irrattrapable de
   ce fichier ;
4. **Célestin Kerguélen** arrive en trois minutes, s'installe à quatre cases de la cale, marmonne,
   travaille **quinze minutes réelles**, rend ses plans et repart. ⚠️ **Ce n'est pas un résident** :
   pas de `rid`, pas de maison, pas de vote d'exclusion — c'est ce que Léonie est à la mairie depuis
   le 439, un **décor qui parle**, à une position dérivée de la cale. « Il est là » se déduit de
   `plan.at` ;
5. **le plan** (touche **P**, ou la pastille 📐 du bandeau) — une feuille d'ozalid dessinée par
   `drawStarPlan`, dans `fermeArt.js` **et pas dans le panneau React**, sans quoi elle aurait
   vieilli exactement comme la comète du 445. Elle réutilise les cuissons du navire : un plan ne
   peut donc pas montrer un autre bateau que celui de la grève ;
6. **au bord du lac** (12 cases), déplier le plan n'ouvre AUCUN panneau — il fait apparaître le
   bateau entier en fantôme sur sa cale. Un panneau y aurait caché ce qu'on vient de déplier le plan
   pour voir.

**Décision UI du 2026-08-27 : hors de cette zone, `P` garde le dessin et remplace les cinq lignes
à pictogrammes par une barre en cinq segments sans icône.** Les mots `À VENIR`, `À COMMANDER`,
`EN FABRICATION`, `À MONTER` et `ASSEMBLÉ` doublent couleur et trait supérieur. L'état ne vit pas
dans React : `Q.starShipProgress` joint les mêmes clés que `starShipParts`, les livraisons et les
commandes de Tristan ; son trait de travail se recalcule depuis `at`/`readyAt`. À 560 px et moins,
les segments défilent horizontalement. Aucune autre proposition UI du dossier §17 n'est livrée.

### 31.3 Le bois de Tristan : un morceau demande DEUX choses

`starShipParts` rendait « les cinq trouvailles ». Il rend maintenant **`found ∧ wood`** : le plan
est trouvé, le bûcheron taille la pièce. ⚠️ **Ce n'est pas un second compteur** — c'est un
`ET` entre deux lectures, indexé par les MÊMES clés que le navire (`STAR_SHIP_ORDER`), donc rien ne
peut afficher quatre morceaux pour trois pièces. C'est la leçon du 452 tenue une seconde fois.

Cinq commandes, **dans l'ordre du plan** (on ne borde pas une coque avant d'avoir la quille), payées
en bois pris **d'abord dans la réserve commune** — celle que Tristan remplit lui-même en abattant —
puis dans le sac. Deux pièces ne sont pas en bois (la voile est de la toile, la cloche est de
bronze) et ont quand même une pièce : **la vergue** et **la chaise de cloche**. Le bûcheron a donc
quelque chose à faire pour les cinq sans qu'on lui invente un métier de tisserand.

⚠️⚠️ **ET LA RÉSOLUTION ATTEND LE DERNIER BORDAGE.** `resolveStarGift` exige un navire entier :
la cloche peut avoir chanté, si la chaise n'est pas livrée il reste un chantier sur la grève, et
faire partir un bateau qu'on voit inachevé serait la faute du 448 (*un texte affirme*) au pire
endroit du jeu. Le refus est silencieux et **rejouable** — c'est `resolveStarTimberTick` qui
rappelle le don quand Tristan pose la dernière pièce, dans le MÊME `apply`. Personne n'a à rejouer
le duo.

⚠️ **L'invariant que le banc balaie** : la chaîne ne peut JAMAIS se bloquer. Elle exige la pièce
précédente ET le morceau d'étoile correspondant ; si les deux ordres divergeaient d'un cran, la
quête deviendrait infinissable sans que rien ne le signale. On le balaie sur tous les états que la
quête traverse au lieu d'écrire trois exemples (leçon du 449).

### 31.4 Le sillon : il a déménagé, et il a une physique

*« fais attention à la trainée qui tombe dans la ferme. il faudrait qu'elle tombe ailleurs sur la
map et que l'impact ait une vraie physique, un peu comme le cratère sur valley town. »*

Deux corrections sans rapport l'une avec l'autre :

- **L'ENDROIT.** Il tombait à `WELL − 4`, c'est-à-dire **dans le carré que les joueurs labourent
  depuis le premier jour**. Il tombe au **nord**, très au-dessus de la cour de ferme, dans la bande
  vide que le 363 décrivait déjà comme « un champ vide au nord de la carte ». Le générateur dégage
  ce qu'il laboure (§15 bis : *la passe qui pave dégage ce qu'elle pave*), ce qui est en plus
  physiquement juste : il ne devrait pas rester un chêne dans une balafre de sept cases.
- **LA PHYSIQUE.** Ce n'était pas un impact, c'était une TEXTURE : une bande de 96×34 peinte à
  plat, sans relief, sans bourrelet, sans fissures, **et on marchait dessus comme sur de l'herbe**.
  Il reprend le modèle du cratère (une hauteur, sa pente, un Lambert éclairé de l'ouest-haut, des
  paliers de valeur, des fissures qui débordent) avec une géométrie qui raconte autre chose : le
  cratère est un trou rond (ça tombe droit), le sillon est une balafre qui s'enfonce d'est en ouest
  et finit dans une cuvette (ça a labouré et ça s'est arrêté). ⚠️ Il est passé du **tri par ancrage**
  au **décal de sol**, comme le cratère : un décor dans lequel on descend se peint avec les tuiles.

⚠️⚠️ **ET C'EST LE PREMIER DÉCOR DE LA FERME QU'UN BANC REGARDE** (`render-etoile`, §5 bis). Le jour
où il est devenu regardable, on a découvert qu'il était plat depuis dix zips — *un dessin qu'aucun
banc n'appelle reste au niveau du jour où il a été écrit*, pour la quatrième fois après les sols
d'intérieur, les arbres de la ferme et la comète.

### 31.5 Ce que l'écran a trouvé et que les bancs ne voyaient pas

| ce qu'on voyait | ce que le banc disait | la cause |
|---|---|---|
| la comète ne semblait pas plus lente | ⅓ de vitesse ✅, vitesse d'origine au contact ✅ | elle n'est à l'écran que sur les **derniers 22 %** de sa course, très exactement la portion que la reprise couvrait — *une grandeur juste, mesurée sur un intervalle que le joueur ne regarde pas* |
| un **liseré vert vif** tout autour du sillon | écart-type de luminance excellent | le bourrelet partait au brun presque noir sur son bord, et l'herbe claire d'à côté ressortait comme un néon. **C'est le contraste qui faisait le défaut**, et c'est lui que la statistique récompensait |
| le sillon se lisait comme un **ovale** | silhouette ✅, profondeur ✅ | largeur de bourrelet constante — mot pour mot le premier cratère du 446 (« un tournesol »). L'irrégularité d'une matière projetée est dans la **géométrie**, pas dans la texture |

### 31.6 Ce que ça ne fait pas

- ⚠️ **Trois choses n'ont jamais tourné à leur vraie cadence** : Kerguélen en personne sur la grève,
  une commande de bois de bout en bout, et la résolution qui attend le dernier bordage. Ce sont les
  trois seuls endroits du zip où le TEMPS fait partie de la mécanique — donc les trois qu'aucun banc
  ne peut juger.
- **Les trois prix et les six durées sont posés par déduction.** Ils se jugent en jouant, et rien ne
  doit bouger avant (règle du voyage en train, 431).
- **Toujours aucune séance à deux clients**, et le fantôme du plan est justement le genre de chose
  qui se raconte à l'autre joueur — c'est un usage à essayer.
- **Kerguélen n'a pas de sprite dédié** : il emprunte un skin générique. Un architecte naval mérite
  peut-être mieux, mais un personnage qui reste quinze minutes ne mérite peut-être pas un dessin.

---

## 32. 2026-08-31 — CE N'EST PLUS UN LAC : LE FLEUVE, LA PASSE, ET LA SORTIE DU MONDE

**Décision de Guillaume, et elle est structurante :** *« Je veux que l'on considère le lake and
pier plutôt comme un accès à l'océan, et donc le port de Valley Town »*, puis, sur la forme :
*« il faut imaginer que le lac actuel sera une sorte de fleuve qui mène à une sortie ; par la
droite. ensable un peu »*, et *« ça déclencherait un fondu enchaîné vers une navigation »*.

⚠️⚠️ **CE QUE ÇA CHANGE VRAIMENT, ET CE N'EST PAS UN DÉCOR : LA CARTE A MAINTENANT UNE SORTIE.**
Valley Town était close de tous les côtés ; le navire d'Eduardo, qui est censé « prendre le large »
depuis le 453, partait donc d'un étang. Le fleuve est le premier endroit du monde partagé qui
mène ailleurs, et c'est lui qui rend la promesse des îles tenable au lieu d'être une réplique.

### 32.1 La géométrie, et elle est dérivée de bout en bout

| | |
|---|---|
| le bassin | inchangé : `TOWN_LAKE`, x 56→152, la promenade, le ponton, la cale du navire |
| le fleuve | x 152 → **224, le bord du monde** ; la rive nord descend de `TOWN_LAKE_EDGE` (4,6) à `TOWN_RIVER_EDGE` (8,4) sur `TOWN_RIVER_RUN` = 24 cases, en raccord cubique |
| la passe | `TOWN_RIVER_NECK_X` = 166, demi-longueur 11, la rive descend encore de `TOWN_RIVER_NECK_PINCH` = 2,2 |
| mesuré | **10 rangées d'eau dans le bassin, 4 au plus étroit, 5 à 6 en aval, 6 au bord de la carte** |
| l'ensablement | il ne se peint pas, il se CREUSE : la profondeur de l'eau est une transformée de distance à la terre (`TOWN_WATER_SHELF`), donc un chenal étroit devient tout seul un haut-fond pâle |

⚠️⚠️ **CE N'EST PAS UNE SECONDE NAPPE D'EAU, C'EST LE MÊME CHAMP PROLONGÉ**, et c'est la leçon
écrite en tête du bloc du lac depuis le 437 : *il n'y a qu'UNE seule description du rivage*. Deux
nappes raccordées bout à bout se décaleraient d'une case au premier réglage — et la couture
tomberait très exactement là où le navire passe, c'est-à-dire au seul endroit que le joueur
regarde à ce moment-là.

⚠️ **LA PASSE N'A PAS DEUX MÔLES, ET C'EST LA CARTE QUI L'INTERDIT.** Le fleuve longe le bord SUD
du monde : il n'a qu'une seule rive dessinable. Lui en donner une seconde laisserait entre l'eau
et le bord une bande de terre inatteignable — **le défaut exact du 439**, qui avait planté
quatre-vingt-sept arbres sur deux rangées cernées d'eau. Le goulet se fait donc par la rive nord
qui descend.

### 32.2 Les trois choses que le fleuve a cassées en passant, et qu'il a fallu reprendre

1. ⚠️⚠️ **LE SENTIER DE RIVE MARCHAIT DROIT DANS L'EAU.** `TOWN_TRAIL_EAST_DIVE` valait 0,18 case
   de descente par case vers l'est : juste tant qu'il n'y avait RIEN au sud du rectangle du lac,
   faux dès que le fleuve occupe ce coin — il entrait dans l'eau vers x ≈ 180.
   ⚠️ **Le premier correctif l'a fait suivre la berge case par case, et c'était PIRE** : la rive
   descend de six rangées en vingt colonnes, donc le chemin redevenait **l'escalier de gravier payé
   quatre fois au 437**, et il le redevenait pile là où l'on regarde le navire s'en aller. *Un
   chemin est tracé par des gens qui vont quelque part ; c'est la RIVE qui ondule, pas eux.*
   La forme juste tient en deux rôles : **le sentier garde sa ligne** (pente 0,10 + son ondulation
   propre), **la berge n'est qu'un plancher** qu'il ne franchit jamais. C'est le §4 de `CLAUDE.md`
   — *une grandeur de dessin, une grandeur de collision : deux choses, deux paramètres.*
2. ⚠️⚠️ **LE BOIS DU SUD-EST AVAIT LE CŒUR SOUS L'EAU.** Son champ de densité croît vers le
   sud-est ; son cœur tombait donc pile dans le coin que le fleuve occupe. `render-parc` l'a
   chiffré au premier essai : **13 % de couvert au « cœur » d'une futaie réglée à 44**.
   ⚠️ Les trois nombres se règlent ENSEMBLE ou pas du tout (forme 458, deux grandeurs qui
   s'opposent) : l'origine décide si le cœur est noyé, la pente sud où il tombe, la pente est sa
   largeur. Le triplet **0,19 / 1,00 / y = 157** vient d'un balayage : c'est le seul point qui
   tienne les quatre mesures à la fois — futaie 66 cases, bois entier 307, cœur 50 %, et **zéro
   clairière enfermée**. Les voisins immédiats en cassent toujours un : à 0,21 la futaie referme
   une clairière de dix-sept cases où personne ne peut plus entrer.
3. ⚠️⚠️⚠️ **ET LE BANC S'EST TROMPÉ DE DÉNOMINATEUR.** `render-parc` comptait la part d'arbres sur
   TOUTES les cases du champ, eau comprise : il mesurait la part d'eau du coin de carte, pas la
   densité du bois, et on serait allé épaissir une forêt qui n'avait rien. Le dénominateur est
   maintenant « les cases où un arbre POUVAIT pousser ». *Un dénominateur qui contient ce que la
   règle exclut mesure la carte, pas la règle.*

### 32.3 Ce que les bancs mesurent — et la grandeur qui compte n'est pas la largeur

**`verify-vallee` §fleuve, cinq contrôles neufs (208 → 214).** ⚠️⚠️ **LE SEUL QUI COMPTE VRAIMENT
EST L'ARRIVÉE** : *le navire peut-il sortir ?* — une connexité à QUATRE voisins depuis sa cale
jusqu'au bord est de la carte. C'est la leçon du 444, la plus chère du dépôt : un chenal coupé
d'une seule case diagonale a exactement la même tête qu'un chenal ouvert sur une image, et rendrait
la fin de la quête injouable. Les quatre autres : le chenal ne se referme jamais (`TOWN_RIVER_MIN`,
balayé colonne par colonne), le fleuve touche bien le bord du monde, la passe est un GOULET (un
rapport au bassin, jamais une largeur absolue, qui doublerait `TOWN_RIVER_NECK_PINCH`), et **on
peut marcher jusqu'à la passe depuis la ville** — une passe qu'on n'atteint pas est un décor de
fond.
⚠️ Le témoin du bassin est sa MÉDIANE, pas la colonne du ponton : le ponton est en bois, il mange
ses propres rangées d'eau, et le premier jet annonçait « 2 rangées » pour une nappe qui en fait
dix. *Un banc qui prend son témoin sur l'objet qu'il ne mesure pas se trompe de grandeur sans
jamais le dire.*
**`render-parc`** ajoute trois planches : `fleuve-entier` (tout le profil d'un seul tenant, à
zoom 1 — un profil ne se juge pas sur une vignette), `fleuve-passe` et `fleuve-sortie`.
**Un arrêt de téléport `townPasse`** naît le même jour que la passe, et c'est la leçon du 425
appliquée AVANT d'être repayée : elle est à quarante-trois cases du ponton, donc on ne serait pas
allé la regarder à chaque retouche, donc on l'aurait réglée en aveugle.

### 32.4 ⚠️ CE QUI N'EST PAS FAIT, ET IL FAUT LE LIRE AVANT DE ROUVRIR

- **Il n'y a AUCUNE ruine portuaire à la passe.** Pas de môle écroulé, pas de duc-d'Albe, pas de
  borne : le lieu se lit comme un fleuve qui s'ensable, pas encore comme un port oublié. C'est
  volontaire — ces pierres appartiennent au retournement du §17.5 de `QUETE.md` (lot D), et les
  poser ici mêlerait deux changements visuels dans la même livraison (règle du 424).
- **Le fondu enchaîné et le décor marin générique n'existent pas.** Guillaume a tranché : *« il y
  aura un mode de navigation jouable bientôt, mais pour l'instant juste faire un fondu enchaîné,
  avec décor marin générique »*. Rien n'est écrit.
- **On ne monte pas dans le bateau.** Guillaume : *« eduardo peut utiliser le navire. mais nous
  aussi en montant dedans : soigner les sprites. anatomiquement cohérentes dans un bateau,
  mouvements cohérents »*. Le fermier n'a aucune pose assise-dans-une-barque, et la coller
  debout sur un pont serait exactement ce que cette phrase interdit.
- ⚠️ **RIEN DE TOUT ÇA N'A ÉTÉ VU EN JEU** : bancs, bundle et `next build` seulement. L'arrêt
  `townPasse` du menu dev existe précisément pour que la première séance coûte dix secondes.

---

## 33. 2026-08-31 — ON MONTE DANS LE BATEAU : LA MÉCANIQUE

Demande de Guillaume : *« eduardo peut utiliser le navire. mais nous aussi en montant dedans :
soigner les sprites. anatomiquement cohérentes dans un bateau, mouvements cohérents »*, puis
*« travaille surtout la mécanique et la cohérence organique, nous ornementerons plus tard »*.

### 33.1 Rien n'a été inventé : c'est le patron de la monture

⚠️⚠️ **LA POSITION DU BATEAU SE DÉDUIT DE CELLE DE SON PILOTE, DONC ELLE NE COÛTE PAS UN OCTET DE
RÉSEAU.** C'est ce que `horseAnchor` fait depuis toujours, c'est le §3 de `CLAUDE.md` (*ce qui peut
se déduire ne se diffuse pas*), et c'est ce qui rend cette mécanique presque gratuite : un canal de
position pour la coque aurait doublé le trafic de la ville pour zéro information. Le CAP suit la
même règle — le pilote écrit `m.dir = boatDir(ang)`, et `dir` circule déjà dans chaque paquet de
position, donc un client distant oriente la coque sans recevoir un champ de plus.

| | |
|---|---|
| état persisté | `shared.boat = { x, y, ang, pilot, crew }` — **quatre nombres et deux identités**, et seulement quand il est vide |
| arbitrage | `req: "board"` / `"unboard"`, côté hôte, comme `mount`/`dismount` |
| disponibilité | **deux prédicats qui existaient déjà** : `starShipComplete` et `starShipGone`. Aucune porte de plus |
| poste d'amarrage | **cherché sur la carte** (`boatMooring`), jamais écrit : le ponton est en bois, une position « au bout + 1 » tomberait dedans une fois sur deux |
| touche | **F**, celle de la monture. En ville elle ne servait à rien : la place était libre |

### 33.2 « Mouvements cohérents » est une contrainte de mécanique, pas de dessin

Un bateau qui se déplace comme un fermier — huit directions, vitesse instantanée, arrêt net — est
un fermier avec une coque peinte autour, quel que soit le soin du sprite. `E.boatStep` (**pur**,
dans `fermeEngine`, donc rejouable par un banc) tient trois règles : **il ne va jamais de côté**
(la commande donne un CAP, la poussée suit l'axe de la coque), **il a de l'erre**, **il peut
culer**. La marche arrière n'est pas du réalisme, c'est de la jouabilité : sans elle, une étrave
posée sur une berge dans un chenal de quatre rangées est un joueur coincé pour de bon.

⚠️ **LA COQUE DE COLLISION N'EST PAS LA COQUE DESSINÉE** (§4 : *une grandeur de dessin, une
grandeur de collision*). Le dessin fait 2,6 cases, la collision 1,7 : une coque qui bloque
exactement ce qu'elle montre est immobile dans la passe.

### 33.3 ⚠️⚠️ CE QUE LE BANC A TROUVÉ, ET AUCUN N'AURAIT PU LE VOIR AUTREMENT

`verify-vallee` §barque **pilote** au lieu de relire (leçon du 480, et du 459 qui avait trouvé
219 départs bloqués sur 317 dans le cratère). Trois défauts, tous à la première exécution :

1. ⚠️⚠️⚠️ **LA COQUE S'ÉCHOUAIT EN TOURNANT SUR PLACE — 4 934 images à terre sur 5 400.** Le PAS
   était testé, la ROTATION ne l'était pas : une coque de 1,7 case qui flotte au cap A ne flotte
   pas forcément au cap A′ au MÊME point. *Un véhicule a deux degrés de liberté ; les tester à
   moitié, c'est ne pas les tester.*
2. **Deux départs sur 82 restaient collés à la berge** parce qu'on interdisait de virer en culant.
   Vrai d'une barque à l'aviron, et cause d'un joueur bloqué : *une règle de réalisme qui produit
   un joueur coincé n'est pas du réalisme.* On vire toujours, à 40 % du taux tant qu'on n'a pas
   remis le cap dessus.
3. **Puis un VERROU des deux degrés l'un par l'autre** : la coque se mettait en travers de la
   commande (poussée ≈ 0, donc plus de vitesse) et ne pouvait plus virer, l'étambot butant sur la
   rive. La parade est celle du pas à pied : on essaie, puis on essaie DÉCALÉ — la coque s'écarte
   de douze centimètres en même temps qu'elle vire, et chaque candidat est validé par `floats`.

Et un contrôle qui compte autant que les trois : ⚠️⚠️ **le bateau sort-il du monde ?** Le §fleuve
mesure que l'EAU est continue ; ça ne dit rien d'une COQUE qui a une longueur et un rayon de
giration. Un pilote volontairement bête (viser six cases devant, au milieu de l'eau) descend le
fleuve du poste d'amarrage au bord est en **26,5 s, zéro touchette**.

### 33.4 « Anatomiquement cohérent dans un bateau » est un problème d'ORDRE de dessin

Un fermier peint PAR-DESSUS une coque est un fermier **debout sur** un bateau ; peint DERRIÈRE, il
a disparu. La seule façon d'être *dedans* est de peindre en **deux couches** — `drawBoatBack`
(bordé opposé et intérieur), l'occupant, puis `drawBoatFront` (le plat-bord près de nous).
⚠️ **Conséquence voulue : les jambes n'existent pas.** On ne dessine donc AUCUNE pose assise neuve
— on réutilise `drawSeated` (428), déjà mesurée par `render-assise`. *La pose assise juste est
celle qu'on ne redessine pas.*
⚠️ La hauteur d'assise (`boatSeatDy`) vit **avec la coque qui la cache**, pas chez l'appelant : deux
descriptions du même banc de nage divergeraient, et le symptôme serait un fermier coupé au menton.
⚠️ `render-navire` le mesure avec une **silhouette magenta** peinte une fois seule et une fois entre
les deux couches : 29 % du buste mangé de bout, 22 % de profil. C'est la seule mesure d'occlusion
qui ne dépende pas de la couleur du dessin qu'on juge.

### 33.5 ⚠️ LES DETTES, ET ELLES SONT NOMMÉES

- ⚠️⚠️ **AUCUN PROMPT À L'ÉCRAN.** Rien ne dit que **F** embarque. Les deux refus parlent
  (`boatNoShore`, `boatNotReady`), l'invitation non — et une touche qu'on n'annonce pas n'existe
  pas. Les deux clés de prompt ont été **supprimées plutôt que laissées orphelines** (leçon du 453).
- ⚠️ **PAS DE BOUTON TACTILE.** Le tactile couvre la ferme, la ville et le tribunal depuis le 430 ;
  la barque ne s'embarque qu'au clavier.
- **Les vues de bout sont crues** : la coque de profil lit bien, les vues de face et de dos restent
  une auge arrondie. C'est l'ornement, explicitement remis à plus tard par Guillaume.
- **Ni mât, ni voile, ni sillage, ni aviron** : c'est une coque nue, pas encore le navire des sept
  sœurs. Le sprite de profil du chantier (`drawStarShip`) reste un dessin d'ÉLÉVATION posé sur la
  cale ; le raccorder à la coque navigable est un chantier à part.
- **Le passage de la passe ne déclenche rien** : le fondu enchaîné et le décor marin générique
  n'existent pas.
- ⚠️ **RIEN N'A ÉTÉ JOUÉ À L'ÉCRAN**, ni à un client ni à deux. Le bateau n'apparaît qu'une fois la
  quête finie (menu dev : ⭐ Star), et personne n'a encore tenu la barre autrement que dans un banc.
