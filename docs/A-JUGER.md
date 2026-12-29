# CE QUI ATTEND UN JUGEMENT HUMAIN (REPRISE « Toujours ouvert » + §13)

> **Extrait SANS MODIFICATION de `CLAUDE.md` le 2026-10-03** (allègement du noyau : le contexte fixe passe de ~47 k à ~8 k tokens, estimés).
> Les numéros de § sont CONSERVÉS : tout « §N » cité dans le code, les README et les bancs reste valable (table dans `CLAUDE.md`).
> Ce fichier se lit À LA DEMANDE (voir le routeur de `CLAUDE.md`), jamais en bloc par défaut. À lire pour « reprends le travail », ou pour choisir un chantier — pas pour une tâche de code ciblée.

---

### 2026-12-28 — L'HÔTEL DE VILLE GRANDEUR NATURE (à voir en jouant ; parcours donné à Guillaume le 29)

- **SES VERDICTS DU 29** : les dimensions sont bonnes, les sons aussi, les jardins « mignons ». Ce qui n'allait pas, CORRIGÉ le 29 (`docs/chantiers/mairie.md`), à rejuger par lui : les saccades aux portes en 3D, les volées de côté de l'escalier, Barnabé à travers le mur, le maire introuvable.
- **Le jardin sous verre** : le café de Ninon (apporté à table), les échecs, les carpes, la chaise longue. Assez à faire pour y revenir ?
- **La vue par ses yeux (V)** : passer d'une salle à l'autre sans la quitter ; les fondus ; la ville en miniature vue de près. **La fluidité chez lui** : adresse avec `?perf=1`, et le réglage de qualité du menu ⚙️.
- **Barnabé qui guide** : marche-t-il assez vite, attend-il assez ? Les autres : Léonie, Clémence, Basile, leurs phrases.
- **Le bureau et les cinq maires** : le décor, les visages, les bras, le caractère un peu cartoon. Rien d'effrayant pour un enfant ?
- **De nuit** : les vitres, la rotonde, la maquette et sa piscine.
- **Pas vu par nous** : à deux, un vrai iPad, l'audience de l'étoile en entier.

### 2026-12-24 — LA GRANDE PISCINE (à voir en jouant)

- **Forme et performance** (`CORPS`, `bains.js`) : jusqu'à un geste sur quatre gratuit, 12 % de course, 40 % de nage, 45 points par jour. Assez pour donner envie, pas trop ?
- **La taille** : bassins doublés, plages non. La marche d'un bout à l'autre de la salle est-elle trop longue ?
- **Un ami qui ne signe pas bloque tout** tant qu'il est en ligne : c'est la règle demandée. À l'usage, trop dure ?
- **Les plongeoirs à droite, vus de profil** ; **le toboggan** vu de l'intérieur : la bonne vue ?
- **Les sons** (`sonBains.js`) : jamais écoutés par une oreille, la musique du bal (cinq airs de gramophone) non plus.
- **Le bal** (`DANSES`, `SOIREES`, `bainsBal.js`) : le tempo de chaque danse, la durée d'un disque (environ une minute), l'ordre des soirées.
- **Les défis** (`DEFI`, `bainsDefi.js`) : assez rares, trop rares ? **Les tremplins** : quatre crans en huit rebonds pour un joueur ordinaire.
- **Jean-Mi** : le ton est-il le bon, pour des enfants aussi ?

### 2026-12-24 — LE VOYAGE EN TRAIN (à voir en jouant)

- **La durée** : douze secondes à chaque trajet, qu'on peut passer. Après une semaine, est-ce qu'on le passe toujours ? (`TRAIN.ROULE`, `train.js`)
- **Le son** (`sonTrain.js`) : sifflet, souffle, joints de rail, viaduc. Jamais écouté, fait son coupé.

### 2026-12-22 — LE JEU À DISTANCE (à voir en jouant)

- **À deux, loin** : un vrai essai avec l'Asie ou l'Australie. Mesuré en simulation seulement (300 ms) : geste visible en 5 à 22 ms contre 317 à 360.
- **Clavier français** : l'invite « Q : parler » et la touche M du plan ne tombent pas sur les touches écrites (anciennes, pas touchées).

### 2026-12-22 — WHERE'S THAT (à voir en jouant)

- **Passer un lieu** : un seul joueur suffit aujourd'hui, l'autre lit qui l'a fait. Garder, ou demander l'accord de l'autre ?
- **Sur un vrai iPhone et un vrai iPad** : jamais essayé, Safari non plus.

### PASSE DE CLÔTURE DU 2026-10-23 — LES 61 VERDICTS DE GUILLAUME (page https://claude.ai/artifact/JreJydrumfC55eFBPh2pmS)

Les 22 blocs « À juger » du 2026-10-11 au 2026-10-22 et le chapitre « Toujours ouvert » ont été triés en 61 points, chacun avec la
recommandation de Claude ; Guillaume a tranché sur la page (base `verdicts/<id>`). **Tout ce qui n'est pas listé ci-dessous est CLOS** : les
lots 1 à 4 de chez soi (sonnette, assise, raccompagner, objets de mur, revente, vitre vue de la rue, catalogue et cartons, évasement, hauteurs,
escalier et bains, plan de 9 cases, mode déco), la cabine Garfield, le salon et les Nouveautés, la patinoire et le marché d'hiver, les ombres
du soleil, la neige et la glace, la faune, Valley Town de septembre à début octobre, la météo. Les blocs d'origine sont dans l'historique git.

**À CODER (décidé, rien n'est encore fait)** — un changement visuel par livraison (§2) :
- chez soi : ~~ÉTUDIER un cran de zoom 3~~ (étude faite le 2026-11-21 : `docs/PROJETS.md` §0 bis, à trancher A ou B) ; ~~ouvrir la porte de la cuisine de
  l'autre côté (crochet, interrupteur et applique sur un pan libre)~~ (fait le 2026-11-21, interrupteur `doorFlip`) ; RENDRE LES RIDEAUX DANS BLENDER avec la teinture par passes ; ~~feu de
  12 h de jeu (≈ 10 min) ; fondu court (0,25 s) au changement d'étage~~ (faits le 2026-11-21 ; le fondu a son interrupteur) ;
- le catalogue : table, chaises et commode — « avec le même soin que les précédents, si ce n'est un plus haut degré de finition et de luxe » ;
- ~~la façade du salon : vitrines blanchies pendant les travaux de Froufrou~~ (fait le 2026-11-21, interrupteur `salonWash`) ; ~~le miroir de la cabine : le personnage marche sur place~~ (fait le 2026-11-21, interrupteur `mirrorWalk`) ;
- la patinoire : FAITE le 2026-11-12 (résident à 26,5 s, matériel triplé, fin de location, sortie au chantier, ombre du saut) — à jouer, voir plus bas ;
- le park : FAIT le 2026-11-21 — à JUGER en jouant : le pas de côté en descendant sur un plateau, la potence de la trottinette en haut
  de paroi ; la pente qui remplace les marches galerie → quarter (tranchée par lui le 2026-11-21, faite le jour même) ;
- les ombres des nuages et les façades mouillées (2026-11-21, menu dev « Ajouts de la nuit du 21 novembre », compte rendu :
  https://claude.ai/artifact/SugLyrNxiciUHQZDDGFhQC) : la force, la vitesse et la fréquence des nuages ; le mouillé des façades ; les grues (fréquence, taille, cri à ajouter ?) ;

- les ajouts des 21 et 22 novembre (même menu, même compte rendu) : personnages soignés, vêtements Garfield en deux tons, buée, rosée,
  parapluies (et pour deux), reflets dans les flaques, brume du matin, « on se regarde » — à garder ou couper, un par un ;
- les SERVICES, lots 1 et 2 (`docs/PROJETS.md` §15) : les six missions, leurs cadeaux et leur or, les textes courts, les lampions qui
  s'allument chaque soir, les jalons, la bouteille, la lettre au-dessus des têtes, le bandeau en haut au centre (il peut masquer le bord
  nord du boulodrome) — et la suite (lot 3 : ce qui revient chaque soir, le coin de Toinou, d'autres donneurs) ;
- (expliqué le 2026-11-22) la « météo perdue » au harnais à deux : l'hôte n'envoie rien tant qu'il ne voit pas l'invitée (`netHasAudience`,
  qui la découvre à son premier pas) ; en jeu, un invité bouge — à surveiller seulement si une commande faite au moment même d'une arrivée
  se perdait pour de vrai.

**GARDÉ TEL QUEL, MAIS PAS CLOS DÉFINITIVEMENT (« nous réviserons peut-être »)** : la palette de Colette ; les couleurs de fantaisie du salon ;
l'interrupteur (allumage seul la nuit tant qu'on n'y a pas touché) ; le lot 1 ; le mode déco ; les ombres et lampes de chez soi — « notamment
la qualité de l'éclairage de nuit, qui est un peu partiel » ; l'escalier en colonne dans la vue en coupe (« garde ce point en mémoire ») ; la
chute au portillon sans patins ; l'essai « petits personnages » en ville (gardé à part).

**DÉFAUTS D'ORIGINE vus en passant les poses en 32 × 48 (2026-10-23)** : au lancer (`drawStarCast`) et au cygne du patin (`drawSkate`), le bras
levé est posé un pixel à côté du corps ; le contour neuf le rend visible. À corriger sur son accord.

**À REVOIR** : Froufrou — « sur ce dessin ses yeux semblent rouges, c'est effrayant » : CORRIGÉ dans le 32 × 48 (2026-10-23, des montures
autour d'un verre clair, `pnj-hd-planche.png`) — à regarder ; dans l'ancien dessin, rien n'a changé.

**À REGARDER — LOT B (2026-10-23)** : vêtements Garfield, coupes et barbes du salon en 32 × 48, agrandis du 16 × 24, puis, à sa demande,
les détails : mèches fines sur les coupes du catalogue, plis d'un pixel (robe, cape, poncho, jupe du tailleur) ; et, sur son retour « moins
de rondeur systématique, parfois plus d'angles », un agrandissement qui garde les coins droits (frange, bout de carré, bords de chapeau,
épaules) — l'arrondi reste aux boucles, macarons, boa, fourrure, béret. `tools/out/garderobe-hd-coupes.png`, `garderobe-hd-vetements.png`.

**À REGARDER EN JEU — LE TRAIT SIMPLE (2026-10-31), LE STYLE DU JEU PAR DÉFAUT** (`docs/PROJETS.md` §12) : l'ancien dessin peint à ×2,
son visage d'encre et ses expressions, la marche à huit images au demi-pas, les signes du vêtement (col, boutons, ceinture et boucle, poches,
poignets, souliers ; robe : taille, nœud et boutons du dos ; Greg, Soan, Tristan, Ingrid, Carla, les ouvriers) — `tools/out/perso-simple-habits.png`,
`perso-simple-ecran-rue-loupe.png`. Vu en jeu chez moi (harnais), de jour et de nuit, aux crans 1 et 2, à deux pour l'interrupteur ; **pas
vu : sous la pluie, l'iPad**. À juger surtout : les vêtements de la Maison Garfield, restés au drapé à quatre tons du 2026-10-21, à côté du
reste au trait simple.

**LE STYLE DÉTAILLÉ (2026-10-23 et 24), désormais au menu dev** : les visages de profil, les épaules de la variante C (les poses gardent les
bras du gabarit : assis ou au patin, ils sont un peu plus courts qu'à la marche), sa marche à huit images et les mains jointes — jugés chez
lui seulement, jamais chez un habitant ni à deux. Laissés tels quels sans son avis : le bras nu de la fermière de profil au repos, les coupes
longues vues de dos. Les détails ne sont plus à l'ordre du jour tant que le trait simple tient.

**À JOUER — LE BOULODROME, LOT 3 (2026-10-31)** : E au cercle de craie d'une piste (derrière la mairie) ; un entraînement seul, puis un
tête-à-tête à deux (`docs/PROJETS.md` §11). À juger : le fondu vers ×3, le geste du lanceur (le bras est fin au cran 2), le guide (trop ou pas
assez aidant ?), le LÂCHER refait le 2026-11-01 (le point de chute qui va et vient sur son rail, l'anneau doré, le mot « Pile ! » : se
comprend-il sans explication ? sa vitesse ?), la durée d'une mène (les roulés sont en temps réel), l'ardoise, le placement des joueurs qui
attendent. **Pas vu** : l'iPad réel (depuis le 2026-11-01 : un premier toucher pose la visée, un second au même endroit ou « Valider » lance —
vu au harnais seulement), la nuit, le terrain lourd après la pluie, la fermeture sous la neige.

**À VÉRIFIER EN VRAI, À DEUX — LA SUCCESSION D'HÔTE (corrigée le 2026-11-01)** : l'hôte ferme son onglet en pleine partie ; au bout de
~8 s, l'autre devient hôte (la page du salon). Avant la correction, la ferme se figeait chez lui sans erreur (résidents, visiteurs,
loups, Greg, ateliers immobiles) ; elle doit continuer de vivre. Vu au harnais seulement (`audit-duo`, `__promote()`).

**À JOUER — LE BOULODROME, LOT 4 : LE CLUB DES BOULISTES (2026-11-01)** : de 14 h à 22 h de jeu, derrière la mairie ; E près d'un bouliste
libre (`docs/PROJETS.md` §11). À juger : **le casting** (Fernand l'ancien géomètre, le fort ; Mireille l'institutrice, la moyenne ; Toinou le
pêcheur, le débutant — leurs têtes : argent et moustache, chignon platine, barbe et casquette), **les répliques** (FR et EN, les mots du Sud :
drôles ? trop rares, trop fréquentes ?), la force de Fernand (« pas invincible » : un joueur moyen plausible lui prend une partie sur
quatre), leur rythme (3 à 6 s de réflexion), l'arrivée à 14 h et le départ à 22 h (à pied, en fondu), regarder une partie depuis un banc
(×3), la doublette avec un ami ; **et À ÉCOUTER, les sons** (`sonBoules.js` : la chute dans le gravier, le clac au fer, le toc du
cochonnet, le carreau, le crissement du roulé — jamais entendus : le harnais coupe le son) ; **et LA MESURE** (le mètre quand le point se
joue à moins de 3 cm : le ruban, le boîtier, l'ardoise des cotes — sa durée, 2,6 s, et sa fréquence, une boule sur quinze). **Pas vu** : une partie entière à la main contre
Fernand, l'iPad.

**À REGARDER EN JEU — LE TERRAIN DU BOULODROME (2026-10-29)** : derrière la mairie (`docs/PROJETS.md` §11, lot 2). Le sable éclairé depuis la
physique (racines, creux, ornière, plombées, tassé des cercles), les madriers, les érables (adultes : la clôture de l'avenue est sous leur
couronne), les bancs de planches (s'y asseoir), la guirlande en zigzag le jour (discrète) et la nuit (le boulodrome baigne dans une lueur
chaude), la pluie (les flaques dans les vrais creux) et la neige (au banc `render-boulodrome` seulement). Vu en jeu en automne, de jour, au
soir, la nuit, sous la pluie ; **pas vu : l'été, le printemps, l'hiver en jeu, l'iPad.**

**À JOUER — LA PATINOIRE DU 2026-11-12** (README de la ferme, journal du jour) : louer au chalet (180 / 360 / 495 or), patiner au-delà des
quinze minutes : plus de chute, l'alerte rouge en haut au centre et son décompte, « E : rendre les patins » au comptoir ; une minute de
retard → la pénalité (le prix payé, encore), puis l'interdiction de relouer (1, 3, 5 min). À juger : la place et le ton de l'alerte, la
minute de tolérance, la course contre le meilleur résident (26,5 s). Et la SORTIE AU CHANTIER : sur la glace au lundi du printemps à 14 h
(ou menu dev, `__chantier(0.5)` à la console), on est raccompagné par le portillon est jusqu'à l'allée. Et L'OMBRE DU SAUT, qui rétrécit au sommet (le nom suit la tête). **Pas vu** : la pose de l'hôte en
retard chez l'invitée, la sortie à deux, l'iPad.

**À JOUER** : la séance À DEUX (visite, course, bonhomme, pigeons, scierie, navire, cratère) — Guillaume est seul pour l'instant, **le lui
RAPPELER** quand un second joueur est là ; la séance iPad, plus tard (Xcode à mettre à jour).

### Jugé le 2026-10-04 — À REFAIRE (verdict de Guillaume, en jouant)

« La netteté des maisons est super, mais les sols et les objets de jardin ne sont pas assez détaillés. » (Avant : « le réseau de chemins et de rues est super, le
seul souci est le niveau de détail. ») Un seul verdict, deux familles — et **les arbres dégarnis d'automne « ne sont pas au niveau de [ses] attentes »** :
- **Les sols de Valley Town** (goudron, pavés, dallages, briques, gravier, terre, herbe) : tuiles de 64 px d'art (4 × 4 cases) dessinées en code et agrandies par le zoom ; à côté
  des maisons posées au pixel d'écran, elles manquent de détail et de netteté. Le TRACÉ des rues et des chemins est bon : on n'y touche pas. Les « petits bugs » du pavage : **à nommer par Guillaume**
  (ou à chercher en jeu) — rien n'est listé.
- **Les objets de jardin et de place** (planche 3 : bûches, linge, boîtes aux lettres, brouette, tonneau, table, bain d'oiseaux, pots, balançoire, clapier, jardinières, vases, ronces, grille, hautes herbes ;
  puis les objets des planches 1 et 2 : bancs, bacs, bonsaï, haies…). Ils viennent de planches Gemini en **pixel art à GROS BLOCS** (8 à 12 px image par pixel de jeu) : **les reconstruire au pixel d'écran,
  comme les lampadaires, ne leur donnerait aucun détail — il faut les REPEINDRE.** Seuls les deux lampadaires de la planche 3, peints plus fin, échappent à ce constat (`c067d98`).
- **Les arbres dégarnis d'automne** : la chute « ronge » la couronne parce que l'arbre n'a pas de charpente cachée sous ses feuilles (`bareTree`, `makeFallTrees`, `fermeArt.js`).
- **Chantier** : `refs/lot-gemini/` — A (sols repeints, plan conservé), B (arbres : feuillu / mi-chute / nu au squelette identique), C0 (objets de jardin à repeindre depuis `objets-ref/`).
  **Sols : tranché le 2026-10-04 (nuit)** — le dallage civique procédural HD (FIX-004) est gardé et devient le MODÈLE des autres revêtements.
  Arbres et objets de jardin : rien n'est codé ni intégré.


### Gardé en attente (verdict du 2026-10-23 : ni clos, ni déplacé)

- **À décider avec lui, jamais seul (§2)** : la gare (halte minuscule ou `TOWN_STATION` élargie à 6 cases) ;
  quel bâtiment après le tribunal (Gemini) ; traduction des
  métiers (`job` de `TOWN_RESIDENTS`, une table `jobFr`) ; le jour entre les arcs-boutants de l'église ;
  sécurité et synchro multi de la ferme (`components/ferme/SECURITE.md`, RIEN codé).
- ⚠️ Dette Google Cloud d'Où's That, À FAIRE AVEC CODEX ET GUILLAUME DEVANT LA CONSOLE (il se
  connecte lui-même, aucun identifiant transmis) : facturation dans l'EEE ; clé dédiée ; restriction
  à **Maps Embed API seule** ; référents limités aux domaines Arcardi ; aucune API payante sur ce
  projet ; rapport de facturation à zéro. Un budget d'alerte n'est pas un plafond. Close seulement
  après lecture des écrans réels, jamais par déduction depuis `NEXT_PUBLIC_GOOGLE_MAPS_EMBED_KEY`.
- §13 tient le reste (îles, transport du bois, mariage/cadastre/coiffure, ferme peuplée à deux, et les
  projets mis en réserve le 2026-09-26).


## 13. À compléter par Guillaume

⚠️⚠️⚠️ **CE QUI ATTEND UN JUGEMENT HUMAIN, PAS UN BANC — PAR ORDRE DE PRIORITÉ (diagnostic
2026-09-01, à la demande de Guillaume : « je veux savoir quelle direction donner au jeu, tout en
réglant l'aspect agréable ou pas, qui ne peut être vérifié que par moi-même »).** Un banc mesure
la mécanique ; il ne peut jamais dire si c'est AGRÉABLE — seule une vraie séance de jeu le peut,
et ce jugement-là revient à Guillaume (Claude, lui, lance les bancs et regarde EN JEU avant de dire
livré : `CLAUDE.md` §2). Cette liste ORDONNE ce qui est déjà détaillé
plus bas dans ce chapitre ; elle ne redit rien de leur contenu, elle priorise LEQUEL jouer en
premier.
1. **Gels de PNJ chez l'invité, ferme PEUPLÉE, à deux clients.** ✅ **MÉCANISME TESTÉ, DIAGNOSTIQUÉ
   ET CORRIGÉ hors-zip le 2026-09-01** (détail au §4) — `netCanBroadcast()`
   lisait un `hiddenRef` mis en cache jamais resynchronisé avec `document.hidden`, figé à `true`
   pour toujours si l'onglet hôte montait pendant qu'il était masqué. Plus aucun `broadcastStation()`
   ne partait ; les résidents (et tout le reste de `station`) restaient invisibles chez l'invité,
   sans aucun symptôme côté hôte. ⚠️ **CE QUI RESTE, ET C'EST TOUJOURS POUR GUILLAUME** : le
   mécanisme marche, le RESSENTI à deux (l'ambiance, ce qui se voit, ce qui manque encore) n'a
   toujours pas été jugé par une vraie séance de jeu — c'est cette moitié-là qui reste le socle des
   décisions sociales à venir (mariage, densification, relations résident-résident, transport du
   bois). ⚠️ **Deux pièges de la manip, payés en 2026-08 :** le faux Supabase ne persiste rien,
   donc *peupler EN PREMIER et ne plus recharger* (un rechargement repart d'une ferme neuve) ; et
   les trois séances à deux clients faites jusqu'ici l'ont été sur une ferme VIDE, ce qui ne dit
   rien des vingt résidents. **Les bancs mesurent la simulation de l'hôte, jamais ce que voit
   l'invité.**
2. ⚠️ **LE MINI-JEU DE LA QUÊTE — IL N'EN RESTE QU'UN**, le refroidissement du cratère, joué
   jusqu'à la victoire à cadence réelle. *Cette ligne disait « les cinq » jusqu'au 2026-09-05 :
   quatre ont été supprimés par le déchant du 469 et la liste ne l'avait pas appris.* Le seul
   nombre encore réel à surveiller est `STAR_COOL_BAND` — la bande se resserre-t-elle trop vite ?
3. **Les postes à deux, jamais tenus** — et la liste a changé au 2026-09-05 : **l'étoile timide
   dos à dos** (verbe `pair` de la reine) est le seul survivant des quatre qui étaient écrits ici ;
   le croisement d'ombres, la flaque du ponton et le duo orgue/beffroi **n'existent plus dans le
   code**. ⚠️ **En revanche le 479 en a AJOUTÉ deux que personne n'avait inscrits** : le RELAIS du
   plat (l'un cuisine, l'autre court) et les DEUX BORDS du cratère. ⚠️ Pas testable seul, dépend
   du n°1.
4. **Les trois nombres de la scierie de Tristan** (tempo, durée de manche, prix de planche
   fendue) — aucun ne doit bouger avant d'avoir été joué. ✅ **Diagnostiqué en solo (2026-09-01)** :
   la mécanique n'est pas déplaisante mais reste peu claire, à rendre plus accessible pour de
   jeunes joueurs ; le refroidissement ennuie ; la pose des planches est répétitive mais acceptée
   comme compromis. **Le point commun aux trois : le manque d'ANIMATION**, pas une nouvelle
   mécanique — reste en réserve derrière cette liste (décision de Guillaume). ⚠️ **DETTE PRÉCISÉE
   LE 2026-09-03, EN JOUANT** : les épaules de Tristan sont trop géométriques, le geste ne se lit
   pas clairement, et les planches de bois SE TÉLÉPORTENT au lieu d'être transportées — manque de
   réalisme et de poids. Touche `scierieAtelier.js` (posture, épaules) et `ScierieScene.js`
   (dépôt des planches). Pas encore commencé.
5. **Les trois nombres du navire** (prix de Kerguélen, les quinze minutes de plans, les cinq
   commandes de bois). ✅ **Le prix de Kerguélen est confirmé accepté** : cher et pas agréable,
   mais voulu pour la cohérence narrative — ne pas l'adoucir sans raison narrative. Les deux
   autres nombres restent à juger.
6. ✅ **Le bureau du maire — REJOUÉ À L'ÉCRAN le 2026-09-02**, en séance réelle, avec **Ninon Delaunay**. La passe d'anthropométrie y a été jugée et corrigée quatre fois de suite sur ce que montrait l'écran. ⚠️ **CE QUI RESTE POUR TOI, ET C'EST DU RÉGLAGE** : les **quatre autres maires** n'ont été vus que sur la planche du banc, qui ne juge ni la lumière ni les textures (§10) — et une silhouette qui tient en ombrage plat peut se lire tout autrement sous les quatre lampes de la pièce.
7. **Le voyage en train** — ✅ **confirmé bon** (2026-09-01) : pas une corvée, pas coûteux, item
   clos.
8. **Le pain des pigeons et le partage des oiseaux**, à deux, pour savoir si l'écart se remarque.

**Tant que le n°1 n'est pas fait, aucune décision de conception sociale (mariage — proche mais
pas à livrer tout de suite —, densification, commissions) ne doit être considérée fiable.**
Guillaume joue lui-même (recette au §10 : `fake-supabase.mjs`, échafaudage temporaire,
« Peupler la ferme », deux onglets) ; Claude fournit les commandes exactes si besoin, jamais ne
les exécute à sa place sur ce chantier.

⚠️⚠️ **LE RETOUR LE PLUS RÉPÉTÉ DE GUILLAUME, ET IL EST TOUJOURS OUVERT : PLUS D'INDICATEURS
VISUELS DE PROGRESSION, PLUS D'ANIMATIONS.** Il est sorti de trois séances distinctes (la scierie,
les activités de la ferme, le résident « figé » qui purgeait en fait une blessure sans que rien ne
le dise). *Une mécanique qui tourne sans rien montrer ne se distingue pas d'un jeu bloqué* — c'est
le même défaut que le cratère muet du 456, et il se paie à chaque nouveau système.

⚠️ **DEUX IDÉES DU MÊME DÉBRIEF, TRANCHÉES SUR LEUR SORT IMMÉDIAT, PAS SUR LEUR CONTENU** :
· **Visiteurs célèbres** (noms et sprites de vraies personnes) — **à explorer plus tard**,
  volontairement pas cadré maintenant. ⚠️ Le risque de droit à l'image a été nommé (ça compte
  double avec les plans de commercialisation, voir mémoire) ; à trancher AVANT tout travail
  dessus, pas après.
· ✅ **RELATIONS RÉSIDENT-RÉSIDENT — DIRECTION TRANCHÉE, NON CONSTRUITE (2026-09-01).** Guillaume
  veut un vrai système : affinités et inimitiés qui ÉVOLUENT avec les actions des joueurs
  (services rendus, etc.), pas un décor social statique. Exemple donné mot pour mot : *« rosalie
  qui est énervée à cause d'une histoire de cœur, il faut que ça mène (dans le futur) à une quête
  de réconciliation ou un truc du genre »* — un différend entre résidents devient une porte de
  quête, pas juste une ligne de dialogue. ⚠️ **NE PAS COMMENCER avant le n°1 de la liste ci-dessus**
  (résidents jamais vus se comporter à deux clients) : construire un système de relations sur un
  comportement de PNJ jamais éprouvé à plusieurs serait fabriquer la mauvaise abstraction, comme
  le dit déjà l'avertissement sur `MAYOR_NODE` plus haut dans ce fichier.

⚠️ **MARCHER SUR L'ÉTANG GELÉ — MOYEN OU LONG TERME, PAS MAINTENANT (Guillaume, 2026-09-30).** La glace est un
décor (collision inchangée) ; la rendre praticable touche la collision et le mouvement (glisse), donc les bancs de
collision. La règle de gel existe déjà au point (`GL.pondFrozenAt`) : c'est elle qu'une collision lirait.

⚠️ **RÉSEAU, DEMANDE OUVERTE DE GUILLAUME (2026-09-28), APRÈS UNE SESSION DE JEU** : trouver une
architecture réseau qui reste **gratuite durablement** ET qui minimise le lag / les sauts en jouant
à plusieurs entre l'Europe, l'Asie de l'Est et l'Australie (voir la géographie réelle des joueurs,
mémoire `project_multijoueur_geographie_intercontinentale`). ⚠️ Rappel de cette mémoire : une part
du délai est un plancher PHYSIQUE (~150-300 ms Europe↔Australie/Hong Kong, vitesse de la lumière en
fibre) qu'aucune architecture ne supprime — l'objectif atteignable est un rendu lisse malgré ce
délai connu, pas son élimination. Rien d'engagé, aucune piste tranchée : à étudier.

⚠️ **PROJETS À MOYEN TERME AJOUTÉS LE 2026-10-05 (Guillaume)** : (1) **LA BOUTIQUE D'HIVER « bien plus belle que ça »** — le chalet des patins est procédural et
provisoire (prompt Gemini dans `docs/IMAGES-ET-BLENDER.md`) : un vrai bâtiment peint au pixel d'écran, son intérieur, son enseigne, la location en comptoir vivant ; à
faire avec le lot D de `refs/lot-gemini/` (bâtiments) ; rien de codé. (2) **LA VÉGÉTATION DE VALLEY TOWN SUR LA FERME — ÉCARTÉE POUR L'INSTANT** (question de Guillaume :
« si ça pose le moindre problème, on ne fait pas ») : les arbres de la ferme sont des OBJETS DE JEU (`objHp`, on les coupe, ils repoussent, collision d'une case) et leur
grain est celui de la ferme (16 px d'art, personnages et cultures à la même échelle) ; les essences de la ville (15, quatre tailles, 13,5 px/m) ne se posent pas dessus sans
toucher à la collision et à l'échelle, et la décision d'orientation « la ferme reste en pixel art ou passe au peint » (`refs/lot-gemini/E-ferme-vf.md`) n'est pas prise. La
voie propre reste le lot E (chêne de la ferme en 5 états, au grain de la ferme).
⚠️ **PROJETS MIS EN RÉSERVE PAR GUILLAUME LE 2026-09-27 (après la phase 7a), À NE PAS PERDRE** — détail au
tableau des phases de `components/ferme/README.md` : **UN TERRAIN DE FOOT** dans une prairie vide (idée de
Guillaume) — emplacement, fonction et style À TRANCHER AVEC LUI (options au README). (Les clôtures par quartier :
faites le 2026-09-28 ; l'ordre haies → neige : tranché par lui le même jour.)
⚠️ **PROJETS MIS EN RÉSERVE PAR GUILLAUME LE 2026-09-26, À NE PAS PERDRE** : (1) le GAMEPLAY de la
faune — bocal de lucioles, chat adopté, carpes pêchées à vue (« intéressant pour le futur ») ; (2) les
MAISONS de Valley Town, « cheap » : à refaire différentes et détaillées, avec l'éclairage de leurs
fenêtres (phase 6) ; (3) les restes de la phase 4 (bittes d'amarrage,
reflets du navire et des fenêtres, chemins de désir).

⚠️ **L'ÉCHELLE DES ARBRES DE VALLEY TOWN — FAITE (phase 11, 2026-09-27).** Mesure : 13,5 px/m
(personnage 23 px = 1,70 m), maisons 8,9–10,7 m, adulte 4,7 m. ⚠️ **Écarté** : réduire personnages et
mobilier (un sprite réduit perd les ¾ de ses pixels). **Fait** : tailles redessinées à la même densité,
marges de vue et de reflets ; un joueur caché se retrouve avec L (Guillaume ne veut pas de feuillage
transparent). **Reste** : ombres portées recalées
(phase 13), bois éclaircis (phase 7) ; optionnel : vitesse vers 4 cases/s, flèches d'église.

✅ **RECENTRAGE DE LA QUÊTE AUTOUR DU BATEAU — TRANCHÉ ET CODÉ** (2026-09-12/13 ; ce qui reste :
bloc ⏭️ REPRISE et `QUETE.md`, autorité 2026-09-13 bis). ⚠️ **Le vandale reste anonyme, jamais
élucidé dans cette quête** — réservé à une quête future ; ne jamais lui donner d'identité.

✅ **CHAÎNE DE TRANSPORT DU BOIS DU BATEAU — DIRECTION TRANCHÉE, NON CONSTRUITE (2026-09-01).**
Quatre décisions actées avec Guillaume, à respecter le jour où ce chantier s'ouvre :
1. **Elle REMPLACE le mécanisme actuel**, pas un habillage cosmétique par-dessus : la progression
   d'une pièce du bateau dépendra de l'arrivée physique de la pièce transportée, plus seulement
   d'un total de bois abstrait. ⚠️ Ceci touche un système déjà vérifié (`verify-scierie`,
   `verify-quete`, `starShipProgress`) — l'implémentation devra ADAPTER ces deux bancs au nouveau
   critère de progression, jamais les contourner.
2. **Le trajet est automatique et simulé**, pas un mini-jeu de conduite : on dépose la pièce, elle
   progresse seule sur une durée (même famille que le pathfinding des résidents,
   `E.townFindPath`), et arrive.
3. **La pièce transportée est EMBALLÉE** : une forme générale reconnaissable (longue, courbe…)
   mais pas la silhouette finale à nu — un nouveau sprite à dessiner, pas une réutilisation du
   dessin du bateau fini. ⚠️ **Guillaume peut fournir des images de référence pour ce sprite** —
   à demander précisément le jour où ce chantier s'ouvre (règle Blender/sprite complexe du §2 : un
   prompt Gemini avec référence, jamais un appel API automatisé).
4. **Ordre de construction, par le bout visible d'abord, chaque étape jouable seule** :
   étape 1 — les pièces arrivent et restent VISIBLES sur le quai jusqu'au hissage (le plus proche
   de ce qui existe déjà, le bateau grandit déjà sur le quai) ; étape 2 — le trajet gare de Valley
   Town → quai ; étape 3 — le trajet scierie → gare.
⚠️ **NE PAS COMMENCER avant que la liste « à jouer » ci-dessus ait avancé**, en particulier le n°1
(résidents à deux clients) et le n°5 (les trois nombres du bateau, dont le rythme des cinq
commandes) — ce chantier remplace justement le mécanisme que le n°5 doit d'abord juger tel quel.
⚠️ Ce bloc fixe la DIRECTION, pas le code : le détail d'implémentation (fichiers, fonctions) reste
à écrire dans `QUETE.md` au moment où le chantier s'ouvre pour de vrai.

- ✅ **LE LAC-OCÉAN — TRANCHÉ ET À MOITIÉ CONSTRUIT LE 2026-08-31.** *« Je veux que l'on considère
  le lake and pier plutôt comme un accès à l'océan, et donc le port de Valley Town »* · *« une
  sorte de fleuve qui mène à une sortie ; par la droite. ensable un peu »* · *« il y aura un mode
  de navigation jouable bientôt, mais pour l'instant juste faire un fondu enchaîné, avec décor
  marin générique »* · *« eduardo peut utiliser le navire. mais nous aussi en montant dedans :
  soigner les sprites. anatomiquement cohérentes dans un bateau, mouvements cohérents »*.
  **Le fleuve et sa passe sont faits** (§32 de `components/ferme/README.md`). **Restent les poses à
  bord et le fondu**, une livraison chacun — c'est le bloc ⏭️ REPRISE.
  ⚠️ Ce qui reste une VRAIE question ouverte, et elle n'a rien de technique : **ce qu'on voit après
  le fondu**. Un décor marin générique tient une fois ; à la seconde, le joueur veut savoir où il
  va. Les trois îles de la carte d'Eduardo (§17.5) sont écrites mais rien ne dit encore ce qu'on y
  fait — et c'est cette réponse-là qui décide si le navire est une fin ou une porte.


- ⚠️⚠️ **LE CAFÉ « CHEZ JULIETTE » ET LE RESTAURANT — PRIORITÉ DE DOCUMENTATION, PAS À FAIRE TOUT DE SUITE
  (Guillaume, 2026-09-29).** Il faut être PRÊT : séance de conception à part, LISTER les décisions et ATTENDRE. Le
  café : un intérieur « superbe, cosy, bobo », des boissons en tout genre ; le rôle de barman ou de vendeur
  accessible aux joueurs SANS CASSER LA MÉCANIQUE (toute vente = une `req` arbitrée par l'hôte, comme le marché) ;
  un lieu de rencontre entre résidents et de développement narratif pour de futures missions ou quêtes. Le
  restaurant : même principe. Détail et questions ouvertes : « ⏭️ ACTION SUIVANTE » ci-dessus et la ligne 15 du
  tableau des phases de `components/ferme/README.md`.
- ⚠️ **LE CADASTRE ET LE NOTAIRE SONT DES GUICHETS FERMÉS** : les deux pièces existent, meublées,
  et ne rendent aucun service depuis que le 444 a retiré l'histoire qui les employait. La question
  est donc entière : **acheter une parcelle, avec un prix, un titre et une conséquence sur la
  carte.** ⚠️ La FORME est acquise et mesurée (une `req` arbitrée par l'hôte, un état partagé dans
  `ferme_saves`, aucune migration SQL) ; c'est le contenu qui manque.
  ⚠️ **Le MARIAGE n'a toujours pas bougé** — la salle est dressée, les bans sont prêts, il manque
  l'officier depuis le 439. C'est le seul endroit du jeu où deux joueurs feraient quelque chose
  ENSEMBLE qui ne soit pas du commerce, et aucune des deux quêtes ne l'a remplacé : elles se
  MÈNENT à deux, elles ne se CÉLÈBRENT pas.
- **Le salon de coiffure** (427) : **qui coiffe, et comment ça marche ?** Le bâtiment,
  l'enseigne et la banderole « ouverture prochaine » sont posés ; il manque la décision.
- ⚠️ **LE MORCEAU D'ORGUE (441) : UN FICHIER, PAS UNE DÉCISION.** Tu as choisi un vrai morceau
  plutôt qu'une synthèse ; il se dépose dans **`public/sounds/church-organ.mp3`** et rien d'autre
  n'est à faire — la scène, le banc, le toast et la coupure au lever sont branchés. En attendant,
  le jeu dit que la soufflerie est muette, une seule fois, plutôt que de laisser croire à une
  touche cassée.
- ⚠️ **L'ÉGLISE EST OUVERTE ET NE REND AUCUN SERVICE** (441, ta décision) : trois gestes, aucun
  or. Le 442 lui a donné **deux inscriptions à lire** dans la tribune (la cloche et la plaque du
  facteur d'orgues) : c'est la première fois qu'on y monte pour autre chose que la vue, et ça n'a
  rien coûté — les deux se lisent sur des décors qui étaient déjà là.
- ⚠️ **DETTE GRAPHIQUE : LE MAIRE DU BUREAU** (`maireBureau.js`, vue 3D de `MaireScene.js` ;
  Guillaume, 2026-09-13 : « immonde et incohérent anatomiquement »). Repris et revu en jeu le
  2026-09-15 : le cou (il n'avançait pas jusque sous le menton), le buste de la pièce, les sourcils, un
  sursaut à une réponse « ideal » — le détail vit dans les commentaires de `maireBureau.js`. **Reste** :
  le buste du personnage bascule en UN bloc depuis la taille. ⚠️ Écarté exprès : `torso` porte toute
  la chaîne que `solveArm` lit (§8bis du fichier), payée cher à stabiliser ; à reprendre avec une vraie
  référence de penché, pas à l'aveugle. Les planches Gemini du 2026-09-15 font autorité sur
  l'INTENTION, jamais sur l'échelle. ⚠️ **Leçon : une critique écrite avant d'avoir zoomé peut
  recopier un défaut qui n'existe plus** (trois des griefs du matin étaient déjà corrigés).
- ✅ **LES TROIS MONUMENTS ONT LEUR SPRITE PEINT** (église 2026-09-20, tribunal ensuite ; pipeline C,
  §9). ⚠️ **LA MÉTHODE DE PROMPT QUI A MARCHÉ, POUR LE PROCHAIN BÂTIMENT** : pas de prompt qui décrit
  l'ancien sprite ni sa composition — un thème, une ambition, une teinte distincte des voisins, vue de
  face sur damier ; Guillaume : « l'hôtel de ville est réussi car il est très différent de
  l'original ». ⚠️ **Piège d'import** : au zoom de monument, le sommet d'un dessin haut sort du canevas
  (vu en jeu, jamais sur le PNG seul, et le zoom bouge encore 2 à 3 s après un téléport) — ce qui doit
  rester visible s'ancre sous la pointe du dessin.
- **Valley Town : qui HABITE la ville à demeure ?** Les résidents ne font qu'y passer. Le 439 y
  pose **Léonie Sarrazin** à l'accueil de la mairie — mais c'est un décor qui parle, pas une
  habitante : elle ne bouge pas, et `res.zone` ne connaît toujours que « farm » et « town ».
  Faire ENTRER un résident dans un bâtiment est une décision, pas un réglage : il faudrait une
  troisième valeur de zone, donc une position à réconcilier.
  ⚠️ **Et la prairie : le nombre de blocs de 28×28 encore nus est compté par `verify-vallee.mjs`
  à chaque exécution** — on le lit là, on ne le recopie pas ici (le 437 a perdu du temps sur un
  chiffre périmé). On n'y a délibérément posé AUCUN endroit de vie : des résidents qui vont
  contempler un champ vide, c'est du remplissage. La question n'est donc pas « comment les
  meubler » mais **« qu'est-ce qu'on construit là »**.
  ⚠️⚠️ **LE 440 A RÉPONDU POUR LE COIN SUD-EST, ET LA RÉPONSE EST « RIEN, EXPRÈS »** : un bois y a
  été creusé et le sentier de la rive est va s'y perdre — sans un seul endroit de vie, sur demande
  de Guillaume (« pas une zone très fréquentée, un peu sauvage »). C'est le premier morceau de
  carte assumé comme un **vide habité par le décor** plutôt que par des gens, et c'est une réponse
  possible pour les blocs qui restent. `verify-vallee` a donc appris une troisième catégorie (bâti
  / prairie / bois) : sans elle, il réclamait « une raison qu'on y aille » pour une forêt.
- ⚠️⚠️ **LA SCIE DE TRISTAN EST LIVRÉE (lot E, 2026-08-31) ET ELLE ATTEND TON JUGEMENT SUR TROIS
  NOMBRES, PAS SUR SON CODE** — le tempo qui accélère, la durée d'une manche, le prix d'une planche
  fendue. Ils sont détaillés dans le bloc ⏭️ REPRISE, et **aucun ne doit bouger avant que tu aies
  joué** (règle du voyage en train, 431).
  ⚠️ **Ce qui reste une VRAIE décision, en revanche : la seconde poignée.** Le §17.6 de `QUETE.md`
  promet deux joueurs sur la même scie — l'un tire quand l'autre pousse — et la mécanique est déjà
  écrite pour ça (`sawPull(s, side)`). Ce qui manque est le transport du second journal, et surtout
  la réponse à une question qui n'est pas technique : **est-ce qu'on veut que la commande de bois
  DEMANDE deux joueurs**, ou qu'elle soit seulement meilleure à deux ? Le §0 dit « 2 joueurs,
  occasionnellement 3 » ; une serrure à deux sur une étape obligatoire de la quête serait la
  première du jeu, et le §17 s'interdit explicitement d'en poser.
- ⚠️ **DEUX DES TROIS CHANTIERS DE JOUABILITÉ RESTENT À CONSTRUIRE.** Le marché est livré au
  430 et **devenu le SEUL guichet au 431** : la ferme montre et transforme, la ville achète.
  L'économie existe donc vraiment, et le **jour de marché** hebdomadaire est déjà un
  rendez-vous daté. Restent :
  **1. les commissions** — le tableau des nouvelles distribue des demandes de la ville, qu'on
  remplit depuis la ferme, à deux, contre paiement. Elles s'appuient sur l'économie qui existe
  désormais. ⚠️ **LE PATRON EXISTE ET IL EST MESURÉ** : `components/ferme/quete.js` est une table
  de lieux, une table de chapitres, des résolveurs purs qu'un banc peut appeler, et un état
  partagé qui voyage dans un `apply` qui partait déjà — zéro message dédié. Une commission, c'est
  la même chose en beaucoup plus court ;
  **2. les rendez-vous datés** — concert au kiosque, foire : des événements au calendrier
  partagé qui rassemblent résidents ET joueurs au même endroit à la même heure. ⚠️ Le patron est
  désormais écrit **cinq fois** (jour de marché, service de Carla, jour d'orage, cours du marché,
  et au 439 les **élections municipales** + le jour d'audience du maire) : **une pure fonction du
  numéro de jour, jamais un état**. Les élections sont le premier de ces rendez-vous qui ait un
  RÉSULTAT visible dans le monde (le portrait officiel) — c'est le modèle à copier.
- ⚠️⚠️ **LE TACTILE NE COUVRE QUE LA FERME, LA VILLE, LE TRIBUNAL ET LES ÉCHECS** (430 ; échecs
  2026-09-24, Pointer Events : clic-clic et glisser au doigt). Les 21 autres jeux de la plateforme
  n'ont pas été audités au doigt. Certains ont déjà des `pointer*` (puzzle, naval, yahtzee),
  d'autres non — **personne ne sait lesquels**, et c'est exactement l'angle mort qui a laissé la
  ferme injouable pendant des années.
- ⚠️ **LE PAIN DES PIGEONS EST GRATUIT (433) — ARBITRAGE TOUJOURS À TRANCHER**, mais la scène
  MARCHE depuis le 439 (assis, treize pigeons viennent manger ; se lever en fait partir dix sur
  quatorze). L'objection « un joueur qui appuie sans rien voir se passer croit que la touche est
  cassée » ne tient donc plus : il se passe quelque chose. Reste la vraie question — gager le
  geste sur un `bread` du stock lierait la scène à l'économie (joli) mais changerait une ambiance
  en dépense. **Question de conception, pas de technique.**
- ⚠️ **LES OISEAUX NE SONT PAS PARTAGÉS ENTRE LES DEUX JOUEURS** (433, décision de Guillaume :
  « leur comportement doit pas être exactement partagé »). Les emplacements se déduisent de la
  carte, mais le nombre et les activités sont tirés chez chaque client — deux joueurs sur la
  même place ne comptent pas les mêmes pigeons. **À JOUER À DEUX** pour dire si ça se remarque ;
  si oui, le pain seul mérite d'être diffusé (un `send` de trois nombres), pas les oiseaux.
- ⚠️⚠️⚠️ **LA QUÊTE DE L'ÉTOILE (444) — LA SÉANCE À DEUX CLIENTS A ENFIN COMMENCÉ AU 458, ET ELLE A
  PAYÉ IMMÉDIATEMENT.** Deux clients ont tourné ensemble pour la première fois et ont trouvé **trois
  blocages durs**, dont deux rendaient la quête **infinissable dès qu'un second joueur se
  connectait** (§12.0 de `QUETE.md`). ⚠️ **Ce qui n'a TOUJOURS pas été joué est la moitié qui se
  joue FACE À FACE** : l'étoile timide dos à dos, le RELAIS du plat et les DEUX BORDS du cratère.
  ⚠️ *Cette liste nommait aussi le croisement d'ombres, la flaque du ponton et le duo orgue/beffroi
  jusqu'au 2026-09-05 — supprimés au déchant du 469, ils envoyaient Guillaume chercher des
  mécaniques qui n'existent plus.* Le code des trois restants est là et corrigé ; les postes n'ont
  jamais été tenus. ⚠️ **Et la même séance doit
  faire la ferme PEUPLÉE**, réclamée depuis le 419. Voir `components/ferme/QUETE.md` §12.2.
  **Ce qui attend une DÉCISION de ta part, et rien d'autre :**
  **1. ✅ LE DESSIN DE LA COMPAGNE, CORRIGÉ LE 2026-09-07** (`QUETE.md` §12.3) : masques dessinés à
  la main sur l'état calme, ton arbitrage suivi au mot (direction 2, calme seulement). À juger à
  l'écran, en vraie séance — le banc dit que ça mesure juste, pas que ça plaît.
  **2. La récompense cosmétique.** L'arbitrage est POSÉ et VIDE (`resolveStarGift` écrit
  `star.gift[joueur]`, une fois, côté hôte, persisté). Reste à décider CE QU'ON DÉBLOQUE — le jour
  où la garde-robe cosmétique lira ce champ, elle n'aura pas à inventer un chemin d'attribution,
  et c'est au moment où l'on en invente un qu'on se trompe.
  **3. Le réglage du mini-jeu qui reste** (le refroidissement — les quatre autres sont morts au
  déchant du 469). Il est dessiné et vérifié, jamais joué jusqu'à la
  victoire à cadence réelle. Ce qui s'y juge — *est-ce que c'est agréable ?* — n'est mesuré nulle
  part et ne le sera jamais.
  **4. ✅ CE QUE LE NAVIRE FAIT UNE FOIS FINI — TRANCHÉ AU 453 PAR TOI.** *« Le bateau est construit
  et réel. Eduardo Da Fonseca le prend et part au large […] ça laisse de la marge narrative, pour
  développer de nouveaux mondes et ensuite permettre au bateau de revenir. »* C'est fait, et ça n'a
  coûté ni état ni message : la cale se vide pendant ses voyages. ⚠️ **Ce qui reste ouvert est la
  SUITE, et c'est un vrai chantier** : les îles. Le navire est le premier objet du jeu qui promette
  un ailleurs, et il le promet maintenant par la bouche de quelqu'un.
  **5. ⚠️⚠️ CE QUI ATTEND UN AVIS APRÈS LE 454, ET C'EST DU RÉGLAGE, PAS DE LA CONCEPTION.** Trois
  nombres ont été posés par déduction et une seule séance ne suffira pas à les juger : le **prix de
  Kerguélen** (24 000 or + 60 récoltes + 12 poissons — « forte rémunération », mais sur une ferme à
  quatre artisans, est-ce une soirée ou une semaine ?), les **quinze minutes** de plans (c'est ton
  chiffre ; les deux croisements d'ombres tiennent dedans, à vérifier en jouant) et les **cinq
  commandes de bois** (140 + 45 + 110 + 60 + 40 bois, 3 à 8 min chacune : est-ce que ça donne un
  chantier qu'on suit, ou une file d'attente ?). ⚠️ **Aucun ne doit bouger avant d'avoir joué** —
  c'est la règle du voyage en train (431), et elle a eu raison deux fois.
- **La garde-robe** (427) : les prix sont volontairement très hauts. À jouer pour savoir si
  « très cher » veut dire « on économise pour » ou « on n'y va jamais ».
- **`candyluge`** : voir `public/candyluge/README.md`, qui fait autorité. La décision qui
  manque est de CONCEPTION (le bonbon empoisonné), pas de technique.
- **`crystal`** : le chapitre a **deux** segments jouables (`play run` et `play walk`).
  Retirer le second retire le seul endroit où l'on ramasse des éclats.
