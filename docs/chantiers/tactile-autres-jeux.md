# Inventaire tactile des jeux d'Arcardi, hors ferme et échecs (2026-12-27)

**Rien n'a été corrigé.** 21 jeux, ouverts et joués en 820 × 1106 (portrait) et 1180 × 746 (paysage).

**Bilan : 0 cassé, 9 avec une gêne, 12 qui marchent.** La gêne la plus sérieuse est le **Puzzle** : un glissement
rapide ne déplace pas la pièce.

## Comment ça a été joué

- Chrome sans tête, écran tactile émulé (`pointer: coarse`, 5 doigts, densité 2), vrais événements tactiles
  (`Input.dispatchTouchEvent`), son coupé. Ce n'est ni un iPad ni Safari.
- Serveurs déjà lancés réutilisés sans les arrêter (3100, et `tools/fake-supabase.mjs` sur 54321). La base (salons,
  joueurs, profils) était simulée dans mon navigateur.
- Jeux à deux : deux contextes isolés, « Alice » (hôte) et « Bruno ».
- Arbre de travail du 27 après-midi, avec des modifications non commitées d'autres sessions (ferme, Where's that,
  `globals.css`) faites pendant la même journée. Les numéros de ligne sont ceux de ce moment-là.

**Critère.** *Gêne* : un geste du tour normal échoue, ou un contrôle qu'il faut toucher fait moins de 32 px de côté,
ou le jeu entier est réduit au point de se lire mal. *Cassé* : impossible de jouer un tour.

## Vue d'ensemble

| Jeu | Verdict | En une ligne |
|---|---|---|
| Puzzle | **gêne (sérieuse)** | un glissement vif ne déplace pas la pièce |
| Diapason | **gêne** | en paysage, tout est réduit à 57 %, boutons de 21 à 23 px |
| Le Louvre | **gêne** | en paysage, labyrinthe réduit à 65 %, pavé de 30 px |
| Mot Mystère | **gêne** | touches de 30 à 34 px de large, avec de la place libre autour |
| Petit Bac | **gêne** | étoile de bonus de 21 × 14 px |
| Bataille navale | **gêne** | pastille pour tourner un navire de 20 × 20 px |
| Yahtzee | **gêne** | lignes de score de 29 à 32 px, un seul appui inscrit le score |
| Petits Chevaux | **gêne (légère)** | pions de 28 px en paysage, cadre du plateau coupé en portrait |
| GoldMines | **gêne (légère)** | cases de 31 px en paysage |
| Puissance 4 | marche | |
| Quiz Éclair | marche | |
| Worldle | marche | |
| Où's that | marche, **sans le panorama** | Street View non testable ici |
| Uno Chromatik | marche | |
| Président | marche | |
| Rami | marche | |
| 10 000 | marche | |
| Piano Escape Room | marche | |
| Course de calcul | marche | |
| Tu préfères | marche | |
| Échos | marche | |

Aucune erreur JavaScript ni console relevée pendant les parties.

## Les gênes, une par une

### Puzzle — gêne sérieuse
Fichier : `components/puzzle/PuzzleGame.js:422-476`.

- Joué à 12 pièces. Un glissement lent (3 à 22 px par événement) pose les pièces, dans les deux formats.
- Un glissement vif (45 à 50 px par événement, environ 0,3 s) **ne déplace pas la pièce** : elle reste dans l'état
  « en train d'être tirée », et le lâcher n'est jamais reçu.
- Cause vérifiée : à la ligne 430, `piecesLayer.appendChild(g)` réinsère la pièce juste après
  `g.setPointerCapture` (ligne 428), ce qui lâche la capture (`hasPointerCapture` vaut `false` pendant le geste).
  Contre-essai dans la page, `appendChild` neutralisé : la capture tient et le même geste vif pose la pièce.
- Dans le bac, les pièces se recouvrent beaucoup (certaines presque entièrement cachées). « Mélanger » : 31 px de haut.

### Diapason — gêne
Fichiers : `app/room/[code]/page.js:874-881` (réduction automatique), `components/diapason/DiapasonGame.js`
(tout est empilé en une colonne), `components/diapason/RoomIllustration.js:15-19` (l'interrupteur).

- Portrait : marche (interrupteur, porte, cadrans réglés à deux, boîte à musique, une mauvaise réponse casse bien
  une corde). Flèches des cadrans : 32 × 32. Interrupteur de la lumière, premier geste du jeu : 22 × 33.
- Paysage : devant la porte, le jeu entier passe à **57 %**. Flèches 21 à 23 px, « i » 18 px, textes très petits,
  alors que les deux tiers de la largeur restent vides. Interrupteur : 20 × 32.
- Pas tactile, vu en passant : une fois la lumière allumée, la porte affiche encore « Vous ne distinguez rien »
  (`DiapasonGame.js:418-421`).

### Le Louvre — gêne
Fichiers : `components/heist/HeistRoom.js:704-730` (labyrinthe), `app/globals.css:2307` et `:2316`,
`app/room/[code]/page.js:874-881`.

- Coups 1 à 5 résolus au doigt dans les deux formats (code, lasers, coffre à cadran, vitrines, ronde du gardien).
- Coup 6, le labyrinthe : le pavé répond et le guide voit le déplacement.
- Portrait : pavé de 46 px ; la page dépasse de 28 px (1134 pour 1106).
- Paysage : réduit à **65 %** chez l'explorateur (76 % chez le guide). Pavé **30 × 30**, labyrinthe de 214 px, avec
  une large bande vide de chaque côté.

### Mot Mystère — gêne
Fichier : `components/WordGuess.js:332` (`maxWidth: 34`).

- Un mot saisi et validé dans les deux formats.
- Touches : 34 × 45 en portrait, **30 × 38** en paysage, alors que le panneau a de la place.

### Petit Bac — gêne
Fichiers : `components/petitbac/PetitBacGame.js:687-690`, `app/globals.css:4790`.

- Manche complète à deux en portrait (saisie, « J'ai fini », compte à rebours, correction, accepter ou refuser une
  case, bonus, validation des points) ; en paysage jusqu'à la correction.
- L'étoile de bonus de l'hôte mesure **21 × 14 px**. 🔀 de la préparation : 30 × 30.

### Bataille navale — gêne
Fichier : `components/naval/NavalGame.js:162-170` (pastille ⟳, cercle de rayon 11).

- Contre le bot : navire glissé depuis le bac, rotation, tirs, réponse du bot, vue 3D et tir en 3D.
- La pastille qui tourne un navire posé fait **20 × 20** (environ 18 en paysage). Le placement automatique (🎲)
  permet de s'en passer, pas de tourner un navire précis.

### Yahtzee — gêne
Fichiers : `components/yahtzee/YahtzeeGame.js:761`, `app/globals.css:3659`.

- Lancers, dés gardés au doigt, dé glissé, relance.
- Lignes de score de **32 px** (29 en paysage), séparées de 2 px, et **un seul appui inscrit le score**, sans
  confirmation : une erreur de doigt est définitive. Des dés peuvent se chevaucher dans le plateau.

### Petits Chevaux — gêne légère
Fichier : `app/globals.css:1140` (`68vh` en mode agrandi).

- Contre un bot : dé, déplacement d'un pion au doigt, roue de la fortune.
- Paysage : pions sur le parcours **28 × 28**.
- Portrait : le cadre fait 740 px dans un panneau de 689, sa bordure droite est coupée d'environ 11 px et le plateau
  est décentré. Le plateau lui-même reste entier.

### GoldMines — gêne légère
Fichiers : `components/goldmines/GoldMinesGame.js`, `app/globals.css:3155` (grille bornée à 440 px).

- Contre le bot : plusieurs cases creusées.
- Cases de 35 px en portrait, **31 px** en paysage (grille de 120 cases). La dynamite était grisée à ce moment-là :
  pas essayée.

## Ceux qui marchent

| Jeu (fichier) | Ce qui a été joué | À noter |
|---|---|---|
| Puissance 4 (`components/ConnectFour.js`) | plusieurs tours contre le bot | le jeton fantôme reste dans la dernière colonne touchée (`:437-438`, survol) ; paysage réduit à 75 % |
| Quiz Éclair (`components/QuizGame.js`) | seul : réponse puis « Verrouiller » | le texte parle de la barre Espace (`lib/i18n.js:78`) |
| Worldle (`components/Worldle.js`) | plusieurs essais avec suggestions | le champ perd le focus après chaque essai ; suggestions de 37 px qui descendent à 600 px en paysage : risque sous le clavier de l'iPad |
| Où's that (`components/ousthat/OusThatGame.js`, `GuessMap.js`) | solo : réglage de durée, carte, pincement, glissement, repère, valider, résultat | boutons + et − de 29 px (le pincement les remplace). **Panorama non testé** |
| Uno Chromatik (`components/chromatik/`) | 3 sièges : un +4 et son choix de couleur, une carte en paysage | |
| Président (`components/president/`) | 4 sièges : un pli, « Jouer » et « Passer » | la page dépasse un instant (762 pour 746) en paysage |
| Rami (`components/rami/`) | 2 joueurs : piocher, choisir, défausser | **la réduction change quand on sélectionne une carte** en paysage (94 % vers 86 %) : la main bouge sous le doigt. Poser une combinaison pas essayé |
| 10 000 (`components/tenk/TenkGame.js`) | contre le bot : garder un dé | « ⌘⇧K » affiché sur écran tactile (`:907`) ; « Aide » fait le même travail mais mesure 33 × 19 en paysage ; la page dépasse d'environ 10 px |
| Piano Escape Room (`components/PianoEscape.js`) | **jeu entier** (4 salles et coffre final) | touches de piano larges |
| Course de calcul (`components/calcrace/CalcRaceGame.js`) | course finie seul, dans les deux formats | champ numérique entre 470 et 525 px en paysage : risque sous le clavier |
| Tu préfères (`components/tupreferes/TuPreferesGame.js`) | 2 joueurs : choix, pronostic, révélation | le drapeau de signalement de l'hôte fait 30 × 30 (facultatif) |
| Échos (`components/EchoesRoom.js`) | 2 joueurs : chapitres 1 et 2 résolus, 3 affiché | 13 chapitres pas joués |

## Commun à tous

- **La réduction automatique en paysage** (`app/room/[code]/page.js:874-881`, jusqu'à 55 %) évite de faire défiler,
  mais rétrécit aussi les cibles. C'est la cause des deux gênes en paysage (Diapason, Louvre).
- Le bouton « i » des règles mesure 32 × 32 (`app/globals.css:4040`), et jusqu'à 18 px quand le jeu est réduit.
- Des textes parlent du clavier sur un écran tactile : « barre Espace » (Quiz, Petits Chevaux, 10 000 ;
  `lib/i18n.js:78, 320, 338, 689`).
- En portrait, les boutons flottants de droite mordent parfois sur la bordure du panneau, sans couvrir de contrôle.
- Salon : boutons FR/EN de 26 px de haut, trophée de 26 × 26.

## Ce que je n'ai pas pu essayer

- **Un vrai iPad ou iPhone, et Safari.** Donc aussi : zoom au double appui, rebond de page, gestes du système,
  encoche et barres, sensation réelle du doigt.
- **Le clavier virtuel** : sa hauteur, ce qu'il recouvre (à vérifier sur Worldle, Course de calcul, code du
  Louvre, Échos).
- **Le panorama Street View** de Where's that : Google refuse la clé sur `localhost`. Le mode série de pays et le
  duel à plusieurs n'ont pas été essayés non plus.
- **Le son** (coupé) : la boîte à musique de Diapason se joue à l'oreille, je ne l'ai pas entendue.
- **Le vrai réseau et le vrai Supabase** : latence, présence en ligne, reconnexion.
- **Trois joueurs humains ou plus.**
- **Des parties entières**, sauf Piano et une course de calcul. En particulier : Louvre coup 6 non traversé et coup 7
  non joué ; Puzzle à 24 et 54 pièces ; Diapason au-delà de la boîte à musique ; Échos au-delà du chapitre 3.
- **Les jeux qu'on atteint seulement par la ferme** (Candy Luge, Crystal, etc.) : exclus avec elle.
