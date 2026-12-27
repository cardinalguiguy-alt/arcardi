# Inventaire tactile des jeux d'Arcardi, hors ferme et échecs (2026-12-27)

**Les 9 gênes ont été traitées le 2026-12-27** ; ce qui reste de chacune est écrit sous elle. L'inventaire de
départ (21 jeux joués en 820 × 1106 et 1180 × 746) comptait 0 jeu cassé, 9 avec une gêne, 12 qui marchent.

Tout est limité à l'écran tactile (`pointer: coarse` ou `pointerType` autre que la souris), sauf la correction du
Puzzle, qui répare aussi la souris. Aucune règle de jeu n'a changé. Les styles sont en fin de `app/globals.css`
(section « TACTILE »). Aucune manipulation Supabase.

## Comment ça a été vérifié

- Chrome sans tête, écran tactile émulé, vrais événements tactiles, son coupé, base de données simulée.
  Téléphone : 375 × 812 debout et 812 × 375 couché ; tablette : 820 × 1106 et 1180 × 746 ; souris : 1280 × 800.
- Les tailles ci-dessous sont des pixels à l'écran, réduction automatique comprise. Ce n'est ni un iPad, ni un
  iPhone, ni Safari.

## Vue d'ensemble

| Jeu | État | En une ligne |
|---|---|---|
| Puzzle | corrigé | le glissement vif pose la pièce |
| Diapason | corrigé | flèches de 37 à 44 px ; sur téléphone la page défile |
| Le Louvre | corrigé | pavé de 44 à 52 px |
| Mot Mystère | corrigé | touches élargies ; 30 px au mieux sur un téléphone debout |
| Petit Bac | corrigé | étoile de 34 à 40 px |
| Bataille navale | corrigé | toucher un navire posé le tourne ; plateau agrandi sur téléphone |
| Yahtzee | corrigé | deux appuis pour inscrire, lignes de 34 à 40 px |
| Petits Chevaux | corrigé | zone d'appui élargie, cadre entier |
| GoldMines | corrigé, **reste sur téléphone** | cases de 35 à 46 px sur tablette, 29 px sur téléphone |

## Gêne par gêne

### Puzzle
`components/puzzle/PuzzleGame.js` : `appendChild` passe avant `setPointerCapture`. Le défaut existait aussi à la
souris. Vérifié : trois pièces posées par des glissements vifs, debout, couché et à la souris. « Mélanger » est plus
haut (44 px avant réduction). Reste : les pièces se recouvrent beaucoup dans le bac.

### Diapason
Au doigt, la réduction automatique s'arrête à 85 % (`TOUCH_MIN_SCALE`, `app/room/[code]/page.js`) ; en paysage la
scène est à gauche, les cadrans à droite ; l'interrupteur, le tube et le chandelier ont une zone d'appui invisible.
Flèches : 37 px sur téléphone, 39 px en 820 × 1106, 44 px en 1180 × 746 (sans défiler). Interrupteur : 35 px
debout, 44 couché, 67 sur tablette. Chapitre 1 joué à deux au doigt jusqu'au chapitre 2.

### Le Louvre
Plancher à 85 %, pavé de 52 px, et en paysage le plan et son pavé côte à côte. En 1180 × 746 : pavé 52 px sans
défiler ; en 820 × 1106 : 50 px, la page ne dépasse plus ; sur téléphone : 44 px. Sur un téléphone, la page défile debout,
et couché au coup 7. Coups 1 à 7 ouverts ; le labyrinthe n'a pas été traversé en entier.

### Mot Mystère
Touches : 30 × 46 sur téléphone debout (dix touches par rangée, pas plus large possible), 38 × 38 couché (grille à
gauche, clavier à droite), 40 × 40 à 46 × 46 sur tablette. Un mot saisi et validé au doigt.

### Petit Bac
Étoile de l'hôte : 34 à 40 px. L'étoile donne le bonus, la case à côté refuse la réponse. Sur un téléphone debout,
la colonne du second joueur se voit en faisant défiler le tableau (c'était déjà le cas).

### Bataille navale
- **Au doigt, un appui sur un navire posé le tourne** (`NavalGame.js`). Avant, il le renvoyait au bac : on le
  retire maintenant en le glissant hors de la grille. À la souris, rien ne change. Un navire sans place autour ne
  tourne pas.
- Téléphone debout : le plateau dépassait à droite (panneau de 195 px). Il prend toute la largeur, sans réduction :
  cases d'environ 33 px. Couché : environ 30 px. En combat, debout, la grille adverse tient la largeur.
- Reste : la pastille ⟳ n'a pas grossi (on n'en a plus besoin). Elle flotte loin au-dessus des navires verticaux, et
  la consigne dit « la zone de droite » alors que le bac est dessous sur un téléphone debout.
- Pas joué au doigt : une partie entière sur téléphone couché (la scène de combat y reste petite, environ 190 px).

### Yahtzee
Au doigt, le premier appui choisit la ligne (« touche encore »), le second inscrit ; toucher une autre ligne change
le choix. À la souris, un clic inscrit comme avant. Lignes : 34 px sur téléphone (feuille sur deux colonnes), 40 sur
tablette.

### Petits Chevaux
La zone d'appui d'un pion jouable déborde le pion : environ 38 px sur un téléphone debout, 34 couché, alors que le
pion dessiné fait 18 à 20 px. Tablette : pions de 37 à 42 px. Le cadre ne dépasse plus ; en paysage les boutons sont
à gauche du plateau. Au doigt, un pion a été déplacé par un appui à côté de lui.

### GoldMines
Cases : 35 px en 820 × 1106, 46 en 1180 × 746, **29 sur téléphone** (debout : onze colonnes dans 375 px ; couché :
plateau entier dans la hauteur). Des cases creusées au doigt, debout et couché.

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

Pas traité (hors des neuf gênes) :

- Le bouton « i » des règles mesure 32 × 32 (`app/globals.css:4040`), et moins quand le jeu est réduit.
- Des textes parlent du clavier sur un écran tactile : « barre Espace » (Quiz, Petits Chevaux, 10 000 ;
  `lib/i18n.js`).
- Les boutons flottants de droite mordent parfois sur le panneau ; sur un téléphone debout ils peuvent passer
  devant le haut d'un plateau pendant qu'on fait défiler.
- Salon : boutons FR/EN de 26 px de haut, trophée de 26 × 26.
- Diapason : une fois la lumière allumée, la porte affiche encore « Vous ne distinguez rien » (pas tactile).

## Ce qui n'a pas pu être essayé

- **Un vrai iPad ou iPhone, et Safari** : zoom au double appui, rebond de page, gestes du système, encoche,
  sensation réelle du doigt.
- **Le clavier virtuel** : sa hauteur et ce qu'il recouvre (Worldle, Course de calcul, code du Louvre, Échos).
- **Le panorama Street View** de Where's that (refusé sur `localhost`), le mode série et le duel à plusieurs.
- **Le son** (coupé), **le vrai réseau et le vrai Supabase**, **trois joueurs humains ou plus**.
- **Des parties entières** des neuf jeux corrigés ; Puzzle à 24 et 54 pièces.
