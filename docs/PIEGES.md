# PIÈGES INVISIBLES — récits complets (§4)

> **Extrait SANS MODIFICATION de `CLAUDE.md` le 2026-10-03** (allègement du noyau : le contexte fixe passe de ~47 k à ~8 k tokens, estimés).
> Les numéros de § sont CONSERVÉS : tout « §N » cité dans le code, les README et les bancs reste valable (table dans `CLAUDE.md`).
> Ce fichier se lit À LA DEMANDE (voir le routeur de `CLAUDE.md`), jamais en bloc par défaut. Les TITRES de ces pièges sont dans `CLAUDE.md` §4 (déclencheurs) ; chercher un récit : `grep -n "DÉBUT DU TITRE" docs/PIEGES.md`.

---

## 4. Pièges invisibles — les casser ne produit aucune erreur

**Ailleurs, à côté de ce qu'ils décrivent** : les pièges de la ferme, de la ville et du tribunal
(`components/ferme/README.md` §15), du GÉNÉRATEUR (même fichier, §15 bis), et les règles de DESSIN
(`components/ferme/DESSIN.md`). Ne restent ici que la **CONCEPTION** et le **LANGAGE** (JavaScript,
three.js, canevas).

⚠️⚠️ **ET UN SEUL EST RESTÉ ICI BIEN QU'IL PARLE DES CARTES, parce qu'il a été payé SIX
fois** (425, 427, 430, 431, le 2026-09-25 dans une LISTE DE LUMIÈRES : deux halos de la mairie,
posés aux coordonnées de la ville, éclairaient chaque nuit un pré de la ferme ; et le 2026-09-29 : la CIBLE
d'une provocation descendait en ville en pleine course, et l'instigateur courait vers des coordonnées de
Valley Town lues sur la ferme — *ce qu'une action VISE ne change pas de carte tant qu'elle dure*) et qu'il touche l'architecture entière : **DEUX CARTES SANS REPÈRE
COMMUN FINISSENT PAR SE MÉLANGER, et ça ne se voit que quand la plus petite ne tient plus dans
la grande.** Dernière occurrence au 431, la plus chère : le rectangle du marché de la VILLE
tombe aussi au milieu des champs de la FERME, donc le contrôle « je suis au marché » passait
depuis un pré. **La parade est UNE position taguée par sa zone, jamais deux jeux de
coordonnées — et on teste la zone AVANT les distances.**

**Conception — vrai partout**

- ⚠️⚠️ **UN CONTRÔLE QUI COMPARE UNE MESURE À LA CONSTANTE QU'ELLE DOIT TENIR SUIT LA CONSTANTE** (météo par
  lieu, 2026-09-29). « Un jour sur cinq » comparé à `PLACE_SPLIT` restait vert à 0,35 : le banc mesurait que le
  code fait ce qu'il dit, pas qu'il fait ce que Guillaume a décidé. *Une DÉCISION s'écrit en clair dans le banc ;
  seule une grandeur dérivée se compare à sa constante.* Même famille, même jour : baisser un seuil pour rendre
  une négociation plus facile la rend aussi facile au jeu qu'on ne voulait pas récompenser — **on mesure les deux
  joueurs** (l'ordinaire ET le tout-tiède) avant de choisir le levier.
- ⚠️⚠️ **UN RÉGLAGE EN PIXELS D'ART NE SE LIT PAS SUR UNE IMAGE EN PIXELS D'ÉCRAN** (lampadaires, 2026-10-02). Le chapeau de
  neige (`snowCapPixels`) compte en pixels d'ART : épaisseur de 2, tirage par colonne, « dessus » = tout pixel sans voisin
  au-dessus. Rendu tel quel sur l'image d'écran, il blanchissait un bras de fer de 3 px, pointillait chaque marche d'un
  flanc incliné et enfouissait le dessous d'une lanterne suspendue (point le plus bas de SA colonne). Chaque grandeur se
  convertit (`k` px d'écran par pixel d'art), et ce que le sprite natif tenait par sa grossièreté (une marche = un pixel
  d'art, donc rien) se recompte en largeur. *Poser une image plus fine sur un traitement lu dans ses pixels, c'est
  réécrire ce traitement.* Et le cadre de l'image fine = le cadre du natif : tout ce qui est lu sur le natif (la lumière)
  en dépend, un banc le mesure (centre du verre, falsifié par un décalage).
- ⚠️⚠️ **UNE OPTION DE CATALOGUE QUE PERSONNE NE LIT EST UN MENSONGE DE DOCUMENTATION** (planche 3, 2026-09-29).
  `opt.step` figurait dans l'outil d'import, dans son en-tête et dans sa note (« se règle ici, par le champ
  `step` ») — et la découpe lisait la feuille échantillonnée au pas COMMUN : un objet à pas propre sortait
  décalé, sans une erreur. Elle n'a servi que le jour où on a voulu s'en servir. *Une option qu'on documente se
  branche et se teste le jour où on l'écrit.*
- ⚠️⚠️ **UNE SURFACE QUI REVIENT TOUT LE TEMPS À L'ÉCRAN NE SE JUGE PAS SUR LA PLANCHE DU BANC** (pluie, 2026-09-29).
  Dix-huit contrôles verts sur des flaques qui se lisaient « surélevées » : le banc mesurait la part de sol
  couverte, pas ce qu'est une flaque (un creux qui suit les joints et les ornières). La mesure qui compte est
  née du retour : *moins de 12 % des pixels d'une flaque ont un carré de 5 × 5 tout en eau* (44 % avec le
  premier jet, falsifié sur lui). Guillaume : « comme la pluie est fréquente, il est normal que je sois hyper
  exigeant sur l'aspect des surfaces ». ⚠️ **Repayé le 2026-09-30 sur la chute des feuilles** : vingt-deux
  contrôles verts mesuraient la PART tombée et ses plaques, et Guillaume a vu un arbre « rongé ». *Un banc de
  transition mesure ce que la chose EST à mi-chemin (ici : aucun éclat, un seul morceau, rien loin du bois), et
  rejoue le premier jet pour prouver qu'il le voit.*

Les cinq pièges du GÉNÉRATEUR (la case d'un décor, la liste noire, la passe qui pave, le second de
quelque chose, la variante de décor) décrivent tous `generateTownWorld` et vivent **à côté de lui**,
au **§15 bis de `components/ferme/README.md`**. ⚠️ **Ce qui suit est resté exprès** : ce ne sont pas
des règles de générateur, ce sont des règles de conception qui valent pour n'importe quel morceau du
dépôt.

- ⚠️⚠️ **UNE GRANDEUR DE DESSIN NE DOIT PAS ENTRER DANS LA COLLISION** (439). L'arc du pont ajouté
  à `playerElevTown` aurait été trois lignes plus court et aurait rendu les deux ponts
  **infranchissables** (`canStandTown` refuse tout pas au-delà de `TOWN_STEP_MAX`) : on aurait
  livré un mur en croyant dessiner une bosse, et le symptôme n'aurait ressemblé en rien à sa cause.
  Deux fonctions qui se ressemblent assez pour qu'on les confonde doivent porter la différence
  dans leur NOM, et un banc doit tenir les deux moitiés séparément.
- ⚠️⚠️⚠️ **UNE MÊME GRANDEUR ÉCRITE À SEPT ENDROITS RESTE JUSTE JUSQU'AU JOUR OÙ ELLE EST FAUSSE —
  ET ALORS ELLE EST FAUSSE SEPT FOIS** (2026-09-01). La semelle du personnage était recopiée dans
  `canStand`, `canStandMounted`, `canStandTown`, `townCanStand`, `canStandEvil`, `E.townBoxFree` et
  `verify-vallee` : sept copies identiques, donc sept fois le même décalage d'une demi-case par
  rapport au sprite. ⚠️ **Et le pire n'est pas la recopie, c'est la COMPENSATION** : vingt-huit
  autres endroits lisaient « la case sous ses pieds » avec le même décalage, si bien que les deux
  erreurs s'annulaient à peu près. *Corriger une moitié d'une paire d'erreurs qui se compensent
  casse ce qui marchait ;* les deux se corrigent dans le même geste, ou pas du tout.
  ⚠️ **Même famille, côté dessin (2026-11-01)** : la jauge des boules se posait à « la tête − 24 px », une cote recopiée de l'ancien
  personnage. Le trait simple l'a grandi : le NOM s'est posé dessus et la jauge a disparu, sans erreur, aucun banc ne la cherchant à
  l'écran — le joueur lançait à l'aveugle. *Ce qui s'accroche à la tête lit la hauteur du sprite courant, et un repère de jeu vit là
  où l'œil regarde déjà* (ici, sur la piste, dans le guide).
- ⚠️⚠️ **UN SPRITE N'A PAS DE SENS INTERDIT, IL A UN SENS DESSINÉ** (2026-09-01). Une murette de
  42 px de large posée sur une file NORD-SUD couvre 2,6 cases pour une case de collision : vu en
  jeu, elle mange 0,8 case de sol praticable de chaque côté et le joueur passe DERRIÈRE un mur
  qu'il traverse. Deux parades, et il faut choisir : un dessin CARRÉ (qui n'a pas d'orientation)
  ou la TRANSPOSITION du dessin d'origine — *une haie qui tourne d'un quart de tour ne change pas
  de matière, elle change d'axe* (`townHedge.v`, transposée pixel à pixel de `hedgeMid` : même
  palette, elle boucle en y parce que la source boucle en x, et la lumière reste cohérente).
- ⚠️⚠️⚠️ **UNE PROPORTION N'EST PAS UNE DIMENSION, ET AUCUN BANC DU DÉPÔT NE MESURE UN RAPPORT
  ENTRE DEUX MORCEAUX** (Tristan le 2026-09-01, le maire le 2026-09-02). Les deux personnages
  articulés du jeu ont été livrés avec une tête trop grosse — 43 % de la carrure pour l'un, **47 %**
  pour l'autre, contre 34 % chez un humain — et les deux fois le banc restait au vert : il comptait
  les postures, les îlots, les mains, jamais un RAPPORT. Guillaume l'a vu en jouant, deux fois, avec
  le même mot (« on dirait un pantin »). ⚠️ **La parade est de DÉRIVER le corps d'une seule
  grandeur** : six étages en fraction de la stature qui somment à 1, d'où tombent les quatorze
  longueurs. La stature devient alors un réglage au lieu d'être quatorze occasions de se tromper —
  et le banc peut enfin comparer la stature RENDUE à la stature ÉCRITE, ce qui est la seule façon
  qu'un nombre appelé « taille » décrive vraiment quelque chose.
- ⚠️⚠️ **UNE TAILLE SE LIT CONTRE SES VOISINES : AGRANDIR LES VOISINS RAPETISSE CE QUI N'A PAS BOUGÉ**
  (2026-09-29). La phase 11 a planté cent grands arbres ×1,5 ; les saules, identiques au pixel, ont paru
  « rétrécis », « le même saule mais plus court » — douze sur seize avaient un grand arbre devant ou juste
  derrière eux. *Avant de retoucher un dessin qu'on dit changé, le mesurer contre sa version d'avant* (une
  copie de travail au commit voulu, le même script) : ce qui a changé est souvent autour de lui, et le
  retoucher aurait abîmé la seule chose qui était juste.
- ⚠️⚠️ **UN PERSONNAGE CHIBI A LA HAUTEUR D'UN ADULTE ET LA CARRURE DE DEUX : CONTRE DES COTES RÉELLES,
  IL PARAÎT GÉANT** (2026-10-17). L'intérieur des maisons était à l'échelle EXACTE de la porte des façades
  (1 case = 1,183 m) et le personnage aussi, par sa hauteur (23 px = 1,70 m) — « mon joueur paraît
  gigantesque ». Ses 10 px d'épaules font 74 cm et sa tête 45 cm : contre un canapé de 2 m, il ne faisait
  que 2,5 largeurs. Un bâtiment vu du dehors se juge à sa porte (une hauteur) ; un décor qu'on HABITE se
  juge à la carrure, et à celle-là on agrandit la pièce et ses meubles (×2, `maison.HOME_K`). *Avant de
  régler l'échelle d'un décor meublé, poser le personnage contre ses meubles et compter des largeurs, pas
  des mètres.* Corollaire du même jour : ce qui est une grandeur du PERSONNAGE (la semelle de collision)
  reste au monde et se DIVISE par l'échelle pour entrer dans le décor.
- ⚠️⚠️ **UNE COTE D'USAGE SE COMPARE AU PERSONNAGE, PAS À SON ANCIENNE VALEUR : ×2 SUR LES EMPRISES SANS ÷2 SUR LES
  HAUTEURS LAISSE LE PERSONNAGE SOUS LE PLAN DE TRAVAIL** (2026-10-17). Le personnage fait 0,85 m à côté des murs
  (`HOME_K` = 2) mais plans, vasques et miroirs gardaient leurs cotes d'adulte : « la tête du player est en dessous des plans
  de travail et objets ». Un premier correctif (lavabo −20 cm, miroir 0,80 m, fenêtre 0,78 m) avait JUGÉ « plus bas qu'avant »
  — et laissait le bord au ras de la tête. Le banc comparait à l'ancienne valeur (`< 0,90`), jamais au personnage. *Une cote
  d'usage se vérifie contre le corps qui s'en sert : hauteur max de l'objet ≤ 3/4 de `HOME_PERSO_M`, lue sur l'image RENDUE
  (hauteur − profondeur), pas sur la table qui l'a produite.* Les emprises restent réelles (elles font la grandeur de la
  pièce), les hauteurs d'usage se divisent par K (`meubles.ECHELLE_Z`, `maison.ECHELLE_USAGE`, `ECHELLE_Z_SPRITES`) ; ce qui est peint au mur
  (hotte, étagère, trumeau) et ce qui se pose sur le meuble (la tête du dormeur sur le matelas) suivent, sinon ils flottent. ⚠️ Une division uniforme écrase ce qui est
  large et bas par nature : la cheminée à ×0,5 devenait une auge (0,65 retenu) — *regarder chaque meuble avant/après, pas la règle*. ⚠️ Le K de Blender (Python) et celui du jeu sont deux
  écritures de la même grandeur : `verify-maison` §12 les recoupe.
- ⚠️⚠️ **DANS UNE VUE EN COUPE, CE QUI S'ACCROCHE À UNE SURFACE QU'ON NE VOIT PAS FLOTTE** (2026-10-18, les intérieurs). La maison se
  regarde en coupe : ni plafond, ni mur de devant. L'ampoule nue pendait d'un plafond absent, au milieu de la pièce ; le premier tuyau de
  poêle prolongé montait jusqu'au « plafond » — qui, projeté au-dessus d'un point devant le mur, tombe 12 px sous la corniche : deux objets
  qui finissent en l'air. Guillaume : « des lumières qui ne viendraient pas des plafonds ». *Tout ce qui s'attache doit s'attacher à une
  surface DESSINÉE* : l'applique au mur du fond (elle s'évase et se coupe avec lui), le tuyau qui file au nord jusqu'au mur — une course
  nord-sud se projette à la verticale, il reste une seule ligne qui finit sur une rosace visible. Et ce qui s'attache au mur se coupe avec
  lui (le tuyau d'une pièce aux murs descendus s'arrête à leur hauteur). Corollaire, essayé le même jour : un MEUBLE redessiné avec
  l'évasement des murs se lit comme un meuble qui tombe — la profondeur se porte par les surfaces, les objets restent droits.
- ⚠️⚠️ **UN OBJET POSÉ SE PLACE PAR LA PORTÉE DU PLUS PETIT, PAS PAR L'ASPECT DU MEUBLE VU DE
  HAUT** (2026-09-02). Le jour où les cinq maires ont eu cinq tailles, le tampon du bureau s'est
  retrouvé à 64 cm de l'épaule d'une femme dont le bras en fait 56 — et une cinématique inverse
  BORNE une cible hors de portée au lieu de la refuser : la main s'arrêtait à neuf centimètres de
  l'objet, en silence, sur le geste qui conclut l'entretien. ⚠️ Corollaire, payé dans la même
  séance : *quand un geste demande un effort anormal, c'est l'objet qu'il faut regarder, pas la
  posture* — les 0,21 radians de penchant n'existaient que pour rattraper un objet mal posé.
- ⚠️⚠️ **UN PANNEAU QUI S'OUVRE À VOLONTÉ NE DOIT RIEN DONNER** (439). Un dialogue, un tableau, une
  plaque s'ouvrent avec E sans limite et sans arbitrage de l'hôte : tout ce qu'ils rendent doit
  être de l'INFORMATION ou une valeur DÉRIVÉE (une date, un cours). Ce qui récompense passe par une
  `req` arbitrée par l'hôte, comme la vente au marché. *La porte n'est jamais la caisse.*
- ⚠️⚠️ **UNE CONDITION DE PROXIMITÉ DOIT MESURER CE QUE L'ACTION MESURE, PAS UNE APPROXIMATION QUI
  SUPPOSE QU'ON PEUT S'EN APPROCHER** (lot C, 2026-09-03). La découverte de la septième sœur
  comparait MA position à un point de sauvetage posé en pleine eau — un point que rien ne permet
  jamais d'atteindre à pied. Le hasard de la canne, juste à côté, calculait déjà la bonne distance
  (celle de la case VISÉE par le lancer, pas celle du joueur) ; la découverte, qui arme ce même
  hasard, ne la lisait pas. *Deux formules voisines qui mesurent deux choses différentes se
  ressemblent assez pour qu'on ne les compare jamais* — et celle qui ne peut jamais être vraie ne
  lève aucune erreur : elle attend, silencieuse, une condition que personne n'atteindra.
  ⚠️ **MÊME LEÇON, 2026-10-17 : « E : se coucher » S'AFFICHAIT DEPUIS LE DRESSING.** La portée du lit se mesurait en ligne droite, cloison
  comprise (`homeNearFurniture`) — le dressing touche la chambre à 5 cm du lit. Atteindre un meuble, c'est être DANS SA PIÈCE : `homeNearFurnitureIn`.
  Et l'escalier : un geste (frôler, glisser de côté, remonter) n'est pas une intention — `homeStairStep` lit le SENS du pas.

- ⚠️⚠️⚠️ **UN RÉSOLVEUR QUI ÉCRIT UN CHAMP NEUF DOIT ÊTRE LIVRÉ DANS LE MÊME GESTE QUE SA
  DÉCLARATION *ET* SA MIGRATION** (audit 2026-09-12, le défaut le plus cher de tout le chantier
  quête). Une fonction de migration d'état ne RÉPARE pas l'objet reçu : elle en construit un NEUF
  et y recopie les champs qu'elle connaît, un par un — donc **tout champ qu'elle ignore est
  supprimé**. Et ces fonctions sont appelées en tête de chaque requête et de chaque `apply` : un
  champ non déclaré s'efface dans la milliseconde qui suit sa pose, chez tout le monde, *sans
  jamais lever d'erreur*. Ça a coûté une scène entière (quatre phases, un sprite, quatre phrases)
  qui ne pouvait pas partir, et une quête **infinissable** parce qu'une régression volontaire ne
  pouvait plus être levée. ⚠️ **Et aucun banc ne pouvait le voir** : aucun ne rejoue une migration
  APRÈS un résolveur. *Le seul contrôle qui l'attrape est « poser le champ, migrer, relire ».*
- ⚠️⚠️⚠️ **UN GARDE-FOU POSÉ SUR LA DEMANDE NE TIENT RIEN QUAND LES DEMANDES SONT PARALLÈLES**
  (audit 2026-09-12). Le verrou qui devait réserver la CONCLUSION d'un chantier comptait les pièces
  déjà posées *au moment de commander* — or les commandes tournent en parallèle depuis qu'on a
  retiré leur sérialisation : on les passe toutes alors que le compte vaut encore zéro. Le verrou
  n'a jamais refusé quoi que ce soit. *Un garde-fou se pose sur l'ÉVÉNEMENT qu'il protège, jamais
  sur la demande qui le précède* — et quand le client et l'hôte doivent tous deux le lire, il
  s'écrit UNE fois et se lit deux (§8).
- ⚠️⚠️ **UN REPLI `|| "quelque chose"` SUR UNE TABLE DE LIBELLÉS EST UN STUB MENTEUR** (audit
  2026-09-12). `({…})[k] || "E"` rend une invite PLAUSIBLE pour n'importe quelle clé inconnue :
  la clé manquante ne se signale jamais, et un banc qui vérifie que « chaque clé lue existe » la
  trouve toujours — grâce au repli. Vu à l'écran seulement : un « E » nu devant un PNJ qui hurle.
  *Une table dont le repli est indiscernable d'une vraie valeur doit être vérifiée SANS son repli.*
- ⚠️⚠️ **UNE CONDITION RECOPIÉE À LA MAIN À CÔTÉ DU PRÉDICAT QUI LA NOMME A DÉJÀ DIVERGÉ** (audit
  2026-09-12, payé sur `starEngineerUrgent`). Le DESSIN appelait le prédicat, l'INTERACTION en
  réécrivait une moitié, et un commentaire affirmait que les deux étaient « identiques ». Elles ne
  l'étaient pas : le PNJ était peint calme et ouvrait la scène d'urgence. *Un commentaire qui
  affirme une équivalence est l'endroit exact où il faut appeler la fonction au lieu de la
  recopier* — et la troisième copie, dans le bandeau, disait encore autre chose.
- ⚠️⚠️ **UN COMPTEUR RAFRAÎCHI SEULEMENT PAR DES ÉVÉNEMENTS PONCTUELS MENT POUR QUI ARRIVE APRÈS**
  (audit 2026-09-12, trouvé en jouant à deux). « 👥 1 joueur en ligne » chez l'invité, pour toute
  la soirée : le compte ne bougeait que sur `join`/`leave`, et l'hôte était là AVANT. *Un compteur
  se met à jour là où la CARTE change (l'unique fonction qui fait entrer une entité), jamais à côté
  d'un message particulier* — et il se DÉDUIT, il ne se diffuse pas (§3).
- ⚠️⚠️⚠️ **DÉPLACER UNE PORTE DE CHRONOLOGIE DANS UN RÉSOLVEUR SANS RELIRE LES PORTES D'INTERFACE
  QUI Y MÈNENT FERME UN CERCLE QUE TOUS LES BANCS VOIENT VERT** (audit 2026-09-13). L'annonce a exigé
  le maire ; le bouton du maire, écrit trois semaines plus tôt, exigeait le cratère — donc l'annonce.
  La quête ne démarrait plus et 870 contrôles passaient : ils appellent les résolveurs, jamais le JSX
  qui décide si un bouton existe. *Une porte se déplace avec toutes celles qui y mènent, JSX compris.*
  ⚠️ Même audit : **un seuil chiffré (`e.ch >= 1`) posé sur un geste qu'on n'atteint qu'après ce seuil
  ne garde rien.** Un verrou qui protège un moment de l'histoire s'écrit en morceau d'histoire (ce qui
  touche l'eau avant la pluie, le reste après la réparation), jamais en numéro de chapitre.
- ⚠️⚠️ **UNE CARTE QU'ON REGÉNÈRE DEPUIS SA GRAINE NE SUPPORTE AUCUN TIRAGE DE PLUS, ET UN INTERDIT DE
  PLACEMENT SE TIENT DES DEUX CÔTÉS** (2026-09-13, buissons de la ferme). La ferme n'est pas
  sauvegardée : elle est regénérée puis rejouée case par case — un `rnd()` inséré au milieu de la
  génération déplace les rochers de TOUTES les fermes existantes et fait « repousser » ailleurs les
  arbres coupés, sans une erreur. Un décor neuf s'y pose par HACHAGE de case, en dernier, et un banc
  compare l'empreinte d'avant. ⚠️ **Changer une case de `solid` en cours de génération déplace autant
  qu'un tirage** (les refus changent) : 717 cases de Valley Town pour une emprise de maison (2026-09-26) —
  une emprise qui change se pose en passe FINALE — et quand c'est le RELIEF qui change (569 décors déplacés
  le 2026-09-27), la génération garde l'ANCIENNE emprise comme graine (`TOWN_STAIR_SEED` ; l'anneau de haie des parcelles,
  2026-09-28) et la rend au terrain en dernière passe. ⚠️ Et « pas de buisson sous un arbre », tenu à la génération, a été
  violé 400 jours plus tard par la repousse des ARBRES : *une règle entre deux objets se vérifie chez
  les deux qui peuvent naître*, pas seulement chez le nouveau venu.
- ⚠️⚠️ **UNE CASE À DEUX SOLS (un pont qu'on passe dessus ET dessous) : `elev` y reste le SOL, et le niveau
  d'un marcheur se DÉDUIT de son pas précédent** (`E.townLevelE`, 2026-09-27). Tout ce qui lit `elev` tout court
  voit une chaussée — c'est voulu (taxi, rues, arbres inchangés) — mais tout MARCHEUR qui l'y lit voit le pont
  comme un mur : les deux bancs qui ont leur propre marcheur ont rougi pour ça, et un A* sur des cases seules
  « ferme » la marche dès qu'un trajet a longé le pont par dessous. Nœuds (case, niveau), mémoire par marcheur.
- ⚠️⚠️ **UNE TRANSITION QUI SE VOIT SE FAIT PAR UN ORDRE AU PIXEL OU PAR UNE DURÉE, JAMAIS PAR UN SEUIL
  COMMUN** (neige, 2026-09-28) : un seuil unique sur une grandeur continue bascule tous les pixels (ou tout
  l'arbre) dans la même image — la neige « tombait » d'un coup, un sapin heurté passait d'alourdi à léger
  sans transition. Chaque pixel a son seuil (un ordre fixe : plaques, grain), chaque décharge a sa durée.
- ⚠️⚠️⚠️ **UN GARDE-FOU « RIEN À FAIRE UNE FOIS FINI » DOIT ÊTRE REPRIS À L'ENDROIT EXACT OÙ IL
  COUPE, LE JOUR OÙ « FINI » GAGNE UNE SUITE** (2026-09-13, `starNearby()` de `FermeGame.js`).
  `if (!e || Q.starDone(e)) return null;` voulait dire « plus rien à faire une fois la quête finie » —
  vrai jusque-là, faux dès qu'un épilogue jouable existe APRÈS `doneAt` : les invites posées plus loin
  dans la même fonction étaient mortes dès l'instant où on en a besoin. Trouvé en jouant une vraie
  partie jusqu'au bout, jamais au banc — aucun banc n'appelle cette fonction, ils appellent les
  résolveurs directement.
- ⚠️⚠️ **UN DESSIN POSÉ PAR-DESSUS LE SOL N'EXISTE PAS POUR LA MÉTÉO TANT QU'IL NE PUBLIE PAS SES
  CREUX** (payé deux fois : le quai en bois de la gare, 2026-09-29 ; la rosace de la fontaine, 2026-10-04).
  La pluie et la neige lisent le sol par la carte et l'atlas de la case (`townSnowEnv.jointAt`, `wetCls`) :
  un calque peint au-dessus (planches, rosace) se fait traverser par les joints et les flaques du sol
  qu'il cache — la grille des grandes dalles à travers la rosace, des flaques sur un quai en bois. Tout
  calque de sol neuf publie ce que la météo lit (ses joints : `c.joints`, comme l'opus publie `c.stones`)
  ou se déclare d'une autre classe. Ça ne se voit qu'en jeu, sous l'orage : aucun banc ne compare le
  dessin sec et le dessin mouillé.
- ⚠️⚠️ **UNE GRANDEUR INTÉGRÉE SUR UNE FENÊTRE QUI REPART DE ZÉRO MONTE EN DENT DE SCIE : SEUILLÉE, ELLE BASCULE
  CHAQUE JOUR** (2026-10-05, le lac du sud). L'épaisseur de glace du manteau (`ice`, neige.js) s'intègre depuis
  « quatre jours plus tôt à 6 h » : elle monte toute la journée et perd d'un coup la journée qui sort de la fenêtre
  (~1,2 cm). Pour l'étang, peu importe (il gèle à moins de 2 cm, tout l'hiver) ; un seuil HAUT posé dessus pour
  faire geler le lac « rarement » le faisait geler et dégeler tous les jours, quatre minutes réelles à chaque fois —
  mesuré sur 900 jours d'hiver, jamais vu en relisant. Un seuil rare se pose sur une grandeur LISSE : une fenêtre
  glissante de jours ENTIERS, d'heure à heure (`lakeCold`), n'oscille plus qu'avec la météo.
- ⚠️⚠️ **UN CHAMP `id` DANS UNE `req` EST ÉCRASÉ PAR L'EXPÉDITEUR** (2026-10-05, le bonhomme de neige). `sendReq`
  construit `{ ...payload, id: me.id, … }` : l'hôte lit l'auteur dans `req.id`, donc l'`id` d'un objet visé est
  remplacé sans erreur. Le décor du bonhomme était envoyé par `id`, l'hôte cherchait un bonhomme nommé comme le
  joueur et répondait « introuvable » — un panneau qui s'ouvre, des choix qui s'allument, et rien ne change. Nommer
  la cible autrement (`sid`, `targetId`, `fromId`).
- ⚠️⚠️ **UNE GARDE D'AUDIENCE À L'ÉMISSION ET UNE INSCRIPTION QUI NE SE FAIT QU'À LA RÉCEPTION FONT UN SILENCE MUTUEL QUI NE SE ROMPT JAMAIS**
  (2026-10-05, la course à deux). `sendPos` et `hostSend` ne parlent que s'il y a quelqu'un dans la liste des joueurs (garde de
  quota), et un joueur n'entre dans cette liste que par un `pos` ou un `join` reçu — un ping, lui, ne réinscrit personne. Que les
  deux clients se retirent l'un l'autre au même moment (TTL de 60 s ; un portable hôte qui dort une minute, ou un harnais qui
  avance l'horloge) et chacun attend que l'autre parle d'abord : l'invitée jouait seule, sans plus jamais recevoir un `apply`,
  jusqu'au rechargement. Une garde qui coupe l'émission doit laisser passer CE QUI REMPLIT la condition de la garde : ici, un
  ping d'inconnu déclenche l'annonce de sa position, un `pos` d'inconnu reçoit une réponse (trois messages, mesuré au relais).
- ⚠️⚠️ **UN FORÇAGE DU MENU DEV EST UNE DETTE : IL A SON RAPPEL À L'ÉCRAN, SON RETOUR D'UN CLIC, ET IL NE FAIT JAMAIS TOMBER CELUI QUI LE RENDRA**
  (2026-10-12, « revenir à la rotation normale »). Quatre défauts d'un même geste de test, tous vus en jouant. (1) La saison et son avancée
  forcées sont PARTAGÉES et PERSISTÉES comme la terre (`currentSnapshot`), mais seule la terre avait son bandeau (392) : une saison oubliée
  restait forcée pour toute la ferme sans une ligne pour l'expliquer — *le bandeau est le prix de la persistance*, il vaut pour tout forçage
  qui survit au rechargement. (2) Revenir à la normale demandait de retrouver une douzaine de boutons dans quatre sections : un menu de
  forçages porte son « tout remettre » (`devBackToNormal`, requête `devReset` : un état, une persistance) et une liste de ce qui est forcé
  qui relit les MÊMES états que les boutons « on ». (3) ⚠️ **Rendre la place à sa saison la rend AUSSI sous les pieds du testeur** : debout dans
  le park, « Park chez moi » décoché fait revenir la patinoire (celle d'AUJOURD'HUI : le printemps la garde jusqu'au chantier de 14 h), et il
  tombe sans patins deux secondes plus tard — 30 s à 2 min de repos forcé, jeté sur la berge. Un outil qui change le sol d'un monde où un sol
  peut blesser déplace le testeur AVANT la chute (`parkDevArm` → `parkDevSettleTick`) — dev seulement : reloger les joueurs quand la VRAIE
  horloge change la place est une règle de jeu, à trancher avec Guillaume. (4) Un message d'état d'un outil relit l'état qu'il décrit : « Aucun
  chantier d'essai : la place suit sa saison » mentait quand un essai FINI tenait encore la place. *Aucun banc ne joue un menu : vu en jouant.*

- ⚠️⚠️ **UNE SEMELLE TESTÉE À SES COINS ENJAMBE TOUT CE QUI EST PLUS FIN QU'ELLE** (2026-10-13, skatepark). La marche lisait les garde-corps
  aux quatre points de `C.bodyPoints` (0,6 case de large) avec une marge de 0,14 : un tube de 0,28 passait ENTRE deux coins — en arrivant
  par le bout d'une main courante, on la longeait le tube au milieu du corps (l'escalier du nord depuis l'allée de terre, la barrière de la
  porte est). Et la physique des montures ne lisait que le point des PIEDS contre le relief : longer le bout de la caisse mettait la moitié
  du corps dedans. Parade : un obstacle plus fin que le corps se mesure contre le corps ENTIER (le rectangle de la semelle, `SP.fenceNear` ;
  pour un rider, un torse et un véhicule orienté, `SP.rideClear`), jamais contre des points. Le prouver par un banc qui JOUE au hasard
  (`verify-skatepark`) : aucun banc scripté ne passait par le bout d'une main courante.
- ⚠️⚠️ **UN JEU MESURÉ EN « DEDANS / DEHORS » CASSE LA RÈGLE « PAS PLUS PRÈS QU'AVANT » : LA DISTANCE DOIT ÊTRE CONTINUE** (2026-10-13). La
  collision des montures autorise tout pas qui ne RAPPROCHE pas d'un tube (sans quoi qui y est déjà ne peut plus en sortir). Premier jet : un
  tube « comptait » si les hauteurs se croisaient, sinon pas — sa distance sautait de +∞ à −8 cm quand les pieds montaient de 4 mm sur une
  courbe, ou quand le cap tournait (la planche couchée sur la pente change de hauteur), et la comparaison avant/après ne voyait jamais le saut.
  Parade : le jeu est le plus grand des écarts, à plat ET en hauteur (`rideClear`) — continu, il ne saute pas. Corollaire : l'avant et
  l'après se mesurent dans le même repère (la hauteur d'arrivée au sol, la hauteur d'avant pour l'avant, le cap essayé pour un pivot).
- ⚠️⚠️ **UN COUP DE POUCE DU JEU S'ACCORDE UNE FOIS PAR GESTE : REDONNÉ À CHAQUE PAS, IL DEVIENT UN ÉTAT** (2026-10-13 soir, « les chutes
  rares » du park). L'aide « un saut qui frôle un rail par-dessous passe » soulevait le rider de quelques centimètres — testée à chaque pas
  de 1/240 s, elle relevait aussi celui qui DESCENDAIT sur le rail de travers : il retombait, était relevé, retombait… et PLANAIT le long du
  tube, trois centimètres sous son dessus. Aucun banc de physique ne l'a vu ; le fuzz l'a compté (contacts résiduels 3 → 10). Parade : une
  aide se rattache au GESTE qui la justifie (une fois par saut, `railLifted`, en TRAVERSANT le rail, pas en tombant dessus). Même famille :
  une exemption calculée sur un morceau et rendue pour le tout (`alignedRail` testait le bout de CHAQUE segment et exemptait tout le rail
  coudé — au coude, une planche entrait de 8 cm dans le tube). Toute aide de jeu se relance au fuzz, pas seulement au banc qui la montre.
- ⚠️⚠️ **UNE TRANCHE DE TRI QUI PORTE UN RELIEF PASSE DEVANT CE QUI SE TIENT DEDANS, CE QUI EST DERRIÈRE COMPRIS** (2026-10-13 nuit, le
  rider du park qui perdait ses jambes sur la paroi du quarter). Le relief du skatepark est dessiné en tranches d'un quart de case de sol,
  triées chacune à sa fin de rangée — la règle de toute la ville (on passe devant ce qui est au nord, derrière ce qui est au sud). Elle tient
  pour un objet DEBOUT, dont toute l'image est à la même profondeur ; elle casse pour un relief, dont une seule rangée de sol porte, sur une
  paroi raide, des pixels à toutes les hauteurs : le bois situé derrière le personnage, mais dans SA tranche, lui passait devant. Affiner
  les tranches ne règle rien (en haut d'une courbe, une rangée d'un pixel porte encore toute la paroi), et les bancs de dessin ne le voyaient
  pas (ils posaient leur repère au pied d'une tranche, par hasard). Parade : la profondeur se garde AU PIXEL à la cuisson, et ce qui se tient
  sur le relief COUPE sa tranche (dessinée avant lui, ses pixels de devant redessinés après lui, `parkDrawPieces`) ; et ce qui est porté se trie
  au bout de ce qui le porte, pas au point qui le représente (la roue arrière d'un BMX). Contrôle : la vérité d'occlusion pixel par pixel
  (`render-skatepark`), avec la mesure du tri d'avant pour prouver que le contrôle voit le défaut.
- ⚠️⚠️ **UNE FEUILLE DE PERSONNAGE EST UN ATLAS : LES POSES LA DÉCOUPENT PAR REPÈRES, ET UNE RETOUCHE DU GABARIT SE JUGE SUR CHACUNE** (2026-10-24, les épaules
  de la variante C). Une feuille de personnage ne sert pas qu'à la marche : toutes les poses (assis, bateau, cheval, glissade, grimpe,
  patin, riders du park, gestes des ouvriers) la DÉCOUPENT avec les repères du gabarit 16 × 24 — le buste aux rangées 10-15, la manche en
  x 3-5 / 10-12 (`POSE_SLICES`, fermeArt.js) — et la feuille 32 × 48 n'est que ce gabarit ×2. Des bras plus longs et plus bas, justes à la
  marche, faisaient tomber la main dans la tranche des cuisses (elle suivait les JAMBES : une main à côté des pieds dans la glissade) et
  laissaient la manche découpée sans main ; aucune erreur, et rien à voir debout. Parade : la feuille des POSES (la feuille nue) garde la
  hauteur et la longueur de bras du gabarit (`ARM_POSE`, persoHdArt.js), la marche a les siennes ; et toute retouche du gabarit passe par
  `render-poses-hd` (chaque pose, l'ancien à côté du fin) avant d'être livrée.
  ⚠️ Corollaire (2026-10-24, les riders du park : « les bras doivent être correctement articulés / orientés sur le BMX, la trottinette »).
  Une case du gabarit est un CARREAU de 2 × 2 de la feuille fine, qui ne tourne pas : un membre recopié case par case le long d'un os
  qui change d'axe (le bras tendu vers le guidon) garde ses ombres et son revers dans le sens d'origine — un bras rayé. Et le bras fin,
  rentré d'un pixel, chevauche la colonne que la découpe croit être le torse : une bande de bras restait collée au buste. Parade : un
  membre qui change d'axe se redessine AU PIXEL FIN, sa largeur en travers de l'os (`armHD`, montureArt.js, avec `__armRig` de la feuille
  nue), et le buste vient de la feuille SANS BRAS (`__bare`, fermeArt.js `makeCharHD`). Banc : `render-poses-hd` ; au navigateur,
  `app/audit-riders?hd=1`.
- ⚠️⚠️⚠️ **UN BANC QUI APPELLE LE RÉSOLVEUR NE VOIT PAS LE CLIENT : UN GESTE SE TESTE PAR LES FONCTIONS QUE LE CLIENT APPELLE** (2026-11-07,
  audit de la quête, la seconde plaque). Le mini-jeu de refroidissement envoyait toujours `site: "farmMaterial"` à la victoire, quel que soit le
  cratère refroidi : la seconde plaque ne pouvait jamais être créditée, le chapitre 1 ne se fermait pas, et le météore de Valley Town ne tombait
  pour personne. `verify-jalons` était vert : il appelait `resolveStarFound` sur chaque site, avec le BON argument — exactement ce que le client
  ne faisait pas. Parade : la décision du client (quel site ouvre le mini-jeu, quel site part à la victoire) devient une fonction pure de
  `quete.js` (`starCoolStart`, `starCoolFoundSite`) que le client APPELLE et que le banc rejoue — dans l'ordre qui cassait (la seconde d'abord).
  Ce qui ne peut pas sortir du client se balaie dans le SOURCE (les invites de `starNearby`, 2026-11-07).
- ⚠️⚠️ **UN BESOIN DU MONDE LU SUR LA CLÉ DU BANDEAU RATE LES OBJECTIFS PARALLÈLES : IL SE LIT SUR L'ÉTAT** (2026-11-07, audit de la quête). Le
  monde maléfique n'était forcé que si le bandeau disait `farmImpactLight` ou `farmImpactLure`. Le bandeau ne nomme qu'UN objectif quand trois
  étoiles attendent en parallèle, et deux gestes se jouaient là-bas sans jamais être sa clé (ramasser le chaudron pour la rose, toute la
  septième sœur) : la rotation ne ramène ce monde qu'au bout d'environ quatre heures réelles, quête bloquée. Parade : `Q.starNeedsEvil` interroge
  chaque étoile en cours (`starTameGoalKey`) et la septième ; et un forçage ne se relâche pas sous les pieds de quelqu'un (le monde du passage
  suit l'index en direct).
- ⚠️⚠️ **UN ZOOM QUI GLISSE RECUIT LE SOL CUIT PAR BLOCS À CHAQUE IMAGE** (2026-11-08, la fête du navire). La caméra de la
  cinématique zoomait d'un plan à l'autre (0,8 à 1,45, lissé). Le sol de la ville est cuit par blocs À L'ÉCHELLE DU CADRAGE
  (`townGroundFrame` : sa signature porte le zoom) ; chaque image d'un zoom glissant avait un zoom neuf, donc un recuit complet du sol
  visible — la page s'est figée au bout d'une minute de cérémonie, sans une erreur (les images duraient de plus en plus longtemps). Aucun
  banc ne le pouvait voir : il a fallu jouer. Parade : une cinématique cadre par PANORAMIQUES au zoom du joueur ; un changement de zoom se
  fait d'un cran, jamais en glissant (le dézoom du 428 l'avait déjà fait ainsi).
- ⚠️⚠️ **UN BANC QUI RECONNAÎT UN EFFET À SA TEINTE SE TROMPE LE JOUR OÙ LE DESSIN PREND CETTE TEINTE** (2026-11-08, M14). `render-navire`
  reconnaissait les fantômes du navire à leur bleu-cyan (B − R > 45 et G − R > 25) en supposant que « le pixel le plus bleu du reste du
  dessin plafonne à 32 ». Le navire de M14 a reçu un bandeau de pavois bleu canard : le banc l'a compté comme du fantôme, et trois
  pièces ont « échoué » leur damier pour un dessin parfaitement juste. Parade double : le dessin garde le marine (vert bas), et le banc
  mesure le damier là où la pièce SE VOIT (l'image sans elle en référence), à quatre pièces (le navire complet porte une lueur de fin
  que l'image « sans » n'a pas). Quand une hypothèse de couleur fonde un banc, l'écrire À CÔTÉ de la palette qu'elle contraint.
- ⚠️ **UN TIRAGE AU SORT RELANCÉ À CHAQUE IMAGE FINIT TOUJOURS PAR RÉUSSIR : ON TIRE UNE FOIS PAR OCCASION** (2026-12-24, le volley de la piscine). Un équipier
  « rate une balle sur cinq », tiré à chaque image pendant que la balle descend : soixante tirages par seconde, il ne ratait jamais. La parade : tirer quand
  l'occasion naît (la balle part), garder le résultat avec elle. *Une probabilité s'écrit par occasion, jamais par image.*
- ⚠️ **UNE PIÈCE RENDUE À PART GARDE LE NOIR DE CE QUI ÉTAIT ENFERMÉ DANS SA VOISINE** (2026-12-24, les massifs de la serre). Blender rend chaque pièce seule,
  voisines cachées à l'œil mais présentes pour les ombres : ce qui est enfoui dans un rocher voisin est noir, et le jeu montre ce noir. `rallume`
  (`tools/blender/piscine_image.py`) rend à ces pixels l'ombre moyenne de leur matière. *Un lieu qu'on ouvre en coupe se peint dans le jeu : aucune lumière n'y entre.*
- ⚠️ **DEUX OBJETS POSÉS EXACTEMENT L'UN SUR L'AUTRE SORTENT NOIRS PAR ENDROITS** (2026-12-28, les colonnes du jardin de l'hôtel de ville). Un même chapiteau appartenait à deux groupes et
  existait donc deux fois au même endroit : chaque surface fait de l'ombre à sa jumelle. `hdv_yeux.py` retire les doublons (même boîte, même matière) avant de peindre, et dit combien (152).
  ⚠️ 2026-12-29 : il ne voit pas deux pièces de tailles DIFFÉRENTES qui partagent une face (le plafond de la rotonde et le dessous de son balcon). Pour les trouver : chercher le noir pur dans les panoramas.
- ⚠️ **SUR UNE PLANCHE DE MATIÈRES CUITE, DEUX MORCEAUX SUPERPOSÉS OU RÉDUITS ENSEMBLE DÉTEIGNENT L'UN SUR L'AUTRE** (2026-12-28, le bureau du maire). Une porte tachée
  de bleu : `uv.pack_islands`, après nos changements d'échelle, posait des morceaux l'un sur l'autre (400 000 points disputés), sans rien dire ; et les étages réduits (mipmaps) mêlaient les
  voisins. Parades : ranger soi-même (`ranger`, `tools/blender/bureau_cuire.py`), compter les points disputés en dessinant la planche dans les deux sens, 4 points au moins par morceau, pas d'étages réduits.
- ⚠️ **DANS BLENDER, `rotation_euler` N'ENTRE DANS `matrix_world` QU'À LA MISE À JOUR SUIVANTE : UN OBJET POSÉ AUSSITÔT RESTE COUCHÉ** (2026-12-28). Le mur percé d'arcs du jardin était étendu sur le bassin :
  `place` lisait `matrix_world` avant que la rotation y soit. Aucune erreur, et l'image vue du dessus restait plausible. *On écrit `matrix_world` directement, et on regarde aussi la pièce à hauteur d'yeux.*

**JavaScript / three.js / canevas**
- ⚠️⚠️⚠️ **UN COMMENTAIRE QUI DIT « BORNÉ À [0,1] » N'EST VRAI QUE SI LE CODE CLAMPE — UN
  RETOUR ANTICIPÉ À CHAQUE EXTRÉMITÉ N'EST PAS LA MÊME CHOSE** (perron du tribunal, 2026-09-22
  ter). `courtDepthScale` rendait `1` (taille pleine) dès qu'un `if (t > 1) return 1` était
  franchi — sauf que le palier RÉEL dépassait `t=1` d'une fraction de case, donc le joueur
  regrandissait pile devant la porte, sous les yeux de qui regarde. Rien ne distingue au premier
  coup d'œil un `Math.min`/`Math.max` (qui clampe vraiment) d'un premier retour par extrémité
  (qui rejette au lieu de borner) : le second se lit aussi bien que le premier, et seul le fait
  de REJOUER la zone limite le révèle. ⚠️ **Corollaire, payé un jour plus tard sur le même
  bâtiment (2026-09-23), et c'est la même leçon sur un autre axe** : un bornage vérifié sur `y`
  ne dit rien de `x` — `courtDepthScale` fondait déjà `y` en continu mais coupait encore `x` en
  tout-ou-rien (0,84 → 1 d'un coup en longeant le socle des ailes), parce que corriger un axe ne
  corrige pas l'autre. **Les deux bords d'une même zone à effet (fondu, palier, seuil) se
  contrôlent séparément, jamais supposés symétriques parce que l'un des deux a déjà été corrigé.**
- ⚠️⚠️⚠️ **UN BOOLÉEN MIS EN CACHE POUR UNE VALEUR NATIVE VOLATILE (`document.hidden`) NE SE
  RESYNCHRONISE QUE SUR L'ÉVÉNEMENT QUI LE MET À JOUR — JAMAIS TOUT SEUL** (hors-zip, 2026-09-01,
  bug « gels de PNJ chez l'invité », §13 item n°1, six tentatives, jamais diagnostiqué avant).
  `netCanBroadcast()` lisait `hiddenRef.current`, écrit UNE fois au montage puis à chaque
  `visibilitychange` — jamais ailleurs. Si le composant montait pendant que l'onglet était
  RÉELLEMENT masqué (cas banal : ouvrir l'onglet invité juste après l'onglet hôte, exactement la
  manip que le §10 prescrit pour tester à deux), `hiddenRef.current` restait figé à `true` POUR
  TOUJOURS — aucun retour visuel sur l'onglet ne peut le corriger, seul un vrai événement
  `visibilitychange` le peut, et rien ne le redéclenche si la valeur était déjà fausse au départ.
  `broadcastStation()` refusait alors tout, silencieusement, pour toujours : la simulation de
  l'hôte continuait parfaitement EN LOCAL (aucun symptôme chez lui), et rien de ce qui passe par
  `station` (résidents, visiteurs, scènes, montgolfière) n'atteignait plus jamais l'invité.
  *Un état qui ne peut se corriger que par un événement est aussi fragile que l'événement qui
  peut ne jamais se reproduire.* ⚠️ La parade : `document.hidden` est un getter natif, aussi bon
  marché qu'une ref — on le LIT DIRECTEMENT à chaque appel au lieu de le mettre en cache. Rien ne
  peut plus désynchroniser une valeur de sa source si on ne la copie jamais.
- ⚠️⚠️⚠️ **UN COMPOSANT DÉCLARÉ DANS LE RENDU D'UN AUTRE EST UN TYPE NEUF À CHAQUE RENDU : REACT
  REMPLACE TOUS SES NŒUDS DOM** (échecs, 2026-09-24). Un clic n'existe que si l'appui et le
  relâchement tombent sur le MÊME nœud : le plateau, recréé à chaque seconde de pendule, perdait
  13 % des appuis — mesuré, invisible en relisant, et rapporté comme « bug de sélection ». Même
  famille : une transition CSS ne joue jamais sur un nœud recréé (le bocal d'Échos, même jour).
  ⚠️ Chercher ce motif ailleurs coûte une ligne : `grep -rnE "^ {2,}const [A-Z]\w* = \("` et
  `"^ {2,}function [A-Z]"` dans `components/`. Parade : composant au niveau du
  module, et ce qui tique (une pendule) dans SON propre composant, pour ne rien re-rendre d'autre.
- ⚠️⚠️ **UN EFFET MONTÉ UNE FOIS (le canal réseau) VOIT POUR TOUJOURS L'ÉTAT DE SON PREMIER RENDU**
  (échecs, 2026-09-24 : la sauvegarde y lisait `winner` — toujours null). Parade : l'effet n'appelle
  que `H.current.x(...)`, des gestionnaires réassignés à chaque rendu ; ce qu'arbitre l'hôte vit
  dans des refs. Et un GESTE (glisser, tracé) se suit dans une ref : deux événements rapprochés
  lisent un état React en retard d'un rendu.
  ⚠️ **La boucle de rendu de la ferme aussi** (2026-11-01) : montée sur `[phase, spritesReady]`, elle gardait l'`isHost` de son
  montage — un invité PROMU hôte ne simulait ni résidents, ni visiteurs, ni loups, ni boulistes, et la ferme se figeait sans
  erreur. Une valeur que la boucle lit et qui peut changer EN PARTIE est une dépendance de son effet (ou une ref lue à chaque image).
- ⚠️⚠️⚠️ **UNE FONCTION DÉCLARÉE DANS LA CLOSURE DE LA BOUCLE DE RENDU N'EXISTE PAS POUR LE
  COMPOSANT** — payé au 430 (`tryTownJump`, saut de rebord mort) puis au 431
  (`canStandTown` appelée par `advanceRemote`, Valley Town injouable à deux). Le hissage des
  déclarations s'arrête à la fonction qui les contient ; l'appel depuis l'extérieur lève un
  `ReferenceError` **à l'exécution seulement**, donc ni le build, ni le lint, ni aucun banc ne
  le voient. Et l'exception ne s'arrête pas là où elle tombe : **elle emporte tout ce que la
  frame devait encore dessiner.** ⚠️ La parade est de PUBLIER la fonction dans un ref réassigné
  à chaque montage de la boucle (`townJumpApiRef`, `zoneCollideRef`) — jamais d'en écrire une
  seconde copie au niveau du composant, qui divergerait au premier réglage.
  ⚠️ **Corollaire de repli** : quand la carte d'une zone manque chez ce client, un test de
  collision doit ACCEPTER, pas refuser. Refuser épingle l'entité distante à sa dernière
  position connue — c'est-à-dire qu'on reproduit le bogue au lieu de le corriger.
- ⚠️⚠️ **ET L'INVERSE : UNE FONCTION DU COMPOSANT EST MASQUÉE PAR UNE VARIABLE DU MÊME NOM DANS LA
  BOUCLE** (météo, 2026-09-26 : `faunaEnvNow()` appelée là où la boucle de la ville déclarait
  `let faunaEnvNow = null` — « n'est pas une fonction » à la première image en ville, la frame
  emportée). Ni `no-undef` ni le bundle ne le voient : le nom EXISTE. Avant de nommer une fonction de
  composant appelée depuis la boucle : `grep -n "\bnom\b"` sur le fichier entier.
- ⚠️⚠️ **UN MOTIF DE SOL SE JUGE ASSEMBLÉ, ET SA PÉRIODE COMPTE PLUS QUE SES DÉTAILS** (434).
  Une tuile de 16 px se répète tous les 16 px : l'œil voit la grille avant le dessin, **quelle
  que soit sa finesse**. On dessine un pavé de 4×4 tuiles d'un seul tenant et on y découpe la
  case (`x % 4`, `y % 4`). ⚠️ Il doit **boucler sur lui-même** (toute forme peinte aussi à −N
  et +N), sinon on a déplacé la couture de 16 à 64 px — et une couture tous les quatre
  carreaux dessine une SECONDE grille, pire que la première.
- ⚠️⚠️ **UN ÉTALEMENT `{ ...table }` RECOPIE LES RÉFÉRENCES DE SES TABLEAUX : UNE TABLE DE
  RÉFÉRENCE QU'ON ÉTALE À PLAT EST UNE TABLE QU'ON MODIFIE** (2026-08-31). La vue de l'audience
  partait de `{ ...poseTarget("closed") }` et lissait dedans image par image : elle écrivait donc
  dans `POSE.closed` lui-même, la table se corrompait à la PREMIÈRE image, et la seconde audience
  de la session partait d'une posture que personne n'avait écrite. **Aucun symptôme sur le
  moment** — les nombres restaient plausibles. Parade : une copie explicite (`poseState`), et un
  contrôle qui rejoue deux cents images puis compare la table à elle-même.
- ⚠️⚠️⚠️ **UN EFFET REACT DONT LE NETTOYAGE A UN EFFET DE BORD SE DÉCLENCHERA AU DÉMONTAGE QU'ON
  N'AVAIT PAS PRÉVU** (2026-08-31). La scène de sciage rapportait sa manche depuis le `return` de
  son effet, « au cas où le joueur ferme en cours de route ». En développement, React 18 monte
  l'effet, le NETTOIE, puis le remonte : la scène se refermait donc toute seule dans la
  milliseconde, **sans une ligne d'erreur, sans rien dans la console**, et le bouton qui l'ouvrait
  avait l'air de ne rien faire. Une demi-heure perdue à chercher un bogue de rendu qui n'existait
  pas. ⚠️ Le nettoyage LIBÈRE (écouteurs, contexte WebGL, textures) ; il ne DÉCIDE de rien.
- ⚠️⚠️⚠️ **UNE ANIMATION CSS NE REDÉMARRE PAS PARCE QU'ON AJOUTE UNE CLASSE À UN NŒUD DÉJÀ
  MONTÉ** (2026-09-01). Le navigateur considère l'animation comme jouée et ne la rejoue pas. Ça ne
  se voit qu'à la SECONDE occurrence — donc jamais en relisant, et jamais dans un test qui ne
  déclenche l'effet qu'une fois. C'est le piège de tout accusé de réception qui peut arriver deux
  fois de suite. ⚠️ **La parade est un `key` React qui porte une séquence** : le nœud est remonté,
  l'animation repart de zéro, et le coût est nul quand le nœud est vide. Une classe qu'on retire
  puis qu'on remet marche aussi, mais elle demande de choisir un délai — c'est-à-dire un second
  nombre qui doit s'accorder avec la durée de l'animation (§8).
- ⚠️⚠️ **UN SÉLECTEUR CSS REDÉCLARÉ PLUS BAS DANS LA FEUILLE NE COMPLÈTE PAS LE PREMIER, IL LE
  CORRIGE** (2026-09-01, payé sur le bandeau de quête, sorti de l'écran par un `position:relative`
  qui écrasait un `position:fixed`). ⚠️ **Et rien dans ce dépôt ne peut l'attraper** : les
  vingt-deux bancs de rendu rastérisent du canevas, aucun ne met en page du CSS. *Toute la mise en
  page se juge à l'écran ou ne se juge pas* — corollaire direct du §10.
- ⚠️⚠️ **UN `max-width:calc(100vw − Npx)` SUPPOSE UN VIEWPORT LARGE, ET DEVIENT NÉGATIF EN DESSOUS —
  LE MOTEUR RAMÈNE ALORS LA VALEUR À 0, SANS ERREUR** (Où's that ?, 2026-09-06). Une bulle réglée
  pour rester étroite sur un écran large (`calc(100vw - 500px)`) devient invisible sur tout
  viewport plus étroit que la constante soustraite — c'est-à-dire tous les téléphones — et rien ne
  le signale : la règle est valide, juste toujours à zéro. La parade est `min(Npx, calc(100vw -
  margePx))` : un plafond ferme plutôt qu'une soustraction qui peut changer de signe.
- ⚠️⚠️ **UN CONTRÔLE DE TAILLE QUI COMPTE L'ALPHA MESURE LE HALO, PAS L'OBJET** (2026-09-13).
  `render-etoile` bornait la reine à « 21 à 28 px » en comptant l'alpha > 40 — seuil que le halo
  plat (alpha 51) franchissait partout. Le jour où le halo est devenu progressif, la reine a
  « rétréci » de six pixels sans qu'un pixel de matière bouge. *Une source de lumière se mesure
  sur sa MATIÈRE ; son halo est un autre objet, avec sa propre grandeur.*
- ⚠️⚠️ **UN BANC QUI CHERCHE UN NOM D'APPEL MESURE UNE ÉCRITURE, PAS UN AFFICHAGE** (2026-09-02).
  `verify-quete` déclare morte toute phrase du maire qu'aucun fichier ne lit — il les cherchait par
  `L.maire.<clé>`. Le jour où les appels sont devenus `LM.` et `maireL().` (le texte se décline
  selon le sexe de l'élu), le banc a annoncé cent quatre-vingts phrases mortes sur du code
  parfaitement juste : il est tombé à l'instant exact, pour la mauvaise raison. *Un banc qui lit du
  SOURCE doit énumérer toutes les écritures de ce qu'il cherche, ou n'en chercher aucune.*
- ⚠️⚠️ **`chaîne.replace("X", …)` NE REMPLACE QUE LA PREMIÈRE OCCURRENCE.**
- ⚠️⚠️ **UNE CLÉ EN DOUBLE DANS UN LITTÉRAL NE LÈVE RIEN : LA SECONDE GAGNE** (2026-09-28 : `townFence`, le cache
  des clôtures, écrasait la clôture de bois de la rive dans `buildSprites` — 900 lignes plus haut). Avant de
  nommer une clé de `buildSprites`, `grep -n "nom:"` sur le fichier ; `render-rive` l'a vu, pas la relecture.
- ⚠️⚠️ **UNE BORNE DE BOUCLE RECALCULÉE À CHAQUE TOUR SUR CE QUE LA BOUCLE MODIFIE S'ARRÊTE TROP TÔT, SANS
  ERREUR** (`for (k = 0; k < total - w[0] * n; k++) w[k]++`, `roadSplit`, 2026-09-27 : un reste de 4
  n'ajoutait qu'un pixel). Et un défaut vieux de vingt zips a des dessins RÉGLÉS DESSUS : le corriger en
  place les change (les marches du tribunal, 42 → 23 teintes) — on écrit la version juste À CÔTÉ.
- ⚠️⚠️ **UN `useProgram` QUI ÉCHOUE NE DÉLIE PAS LE PROGRAMME PRÉCÉDENT** : un shader qui ne
  compile pas fait dessiner l'objet SUIVANT avec les mauvais attributs. **Seul indice :
  `INVALID_OPERATION: program not valid` dans la console.**
- ⚠️⚠️ **UN EFFET QUI SE DESSINE AILLEURS QUE SON OBJET (un reflet, une ombre longue) N'EXISTE QUE SI LA
  FILE DE DESSIN CONNAÎT L'OBJET HORS CADRE** (2026-09-26, vu par Guillaume : le reflet d'un arbre
  apparaissait d'un coup quand le pied du tronc entrait à l'écran). La vue découpée à l'écran n'est pas
  la bonne marge : c'est la portée de l'effet qui la donne (`TOWN_REFL_ROWS`).
- ⚠️⚠️ **UN ÉTAT QU'ON RETIRE QUAND SA TAILLE CHANGE SE RETIRE À CHAQUE IMAGE D'UN FONDU** (pluie,
  2026-09-25, vu par Guillaume). Le nombre de gouttes suivait la surface visible, donc changeait à chaque
  image d'un zoom — et le tableau était régénéré au hasard : tout le rideau sautait. Ce qui dépend d'un
  paramètre CONTINU s'AJUSTE à la marge (on ajoute, on retire), et se range dans un repère qui ne bouge
  pas avec lui (fractions d'écran).
- ⚠️⚠️ **`floor(t × cadence)` AVEC `t` ABSOLU ET UNE CADENCE QUI VARIE TIRE UNE IMAGE AU HASARD**
  (faune, 2026-09-26) : `t` vaut ~10⁵ s, donc la moindre variation de la cadence déplace l'index de
  milliers d'images, à chaque rafraîchissement — c'était le « saccadé » du chat et des colverts, invisible
  en relisant. Une phase dont la vitesse change s'INTÈGRE (distance parcourue, ou accumulateur), elle ne
  se multiplie jamais par le temps absolu.
- ⚠️⚠️ **UN `const` DE HAUT NIVEAU N'EST PAS UNE PROPRIÉTÉ DE `window`.** Tester avec
  `typeof X !== "undefined"`.
- ⚠️⚠️ **UN CANEVAS DÉCOUPE EN SILENCE CE QUI DÉPASSE DE SON CADRE** (427) : une feuille de
  personnage fait 16×24 par pose, un chapeau posé au-dessus de y=0 sort décapité, et rien ne
  le dit. Le banc de rendu l'a montré, la relecture non.
  ⚠️⚠️ **PAYÉ TROIS FOIS DANS LE SEUL ZIP 433** — l'enseigne de toit du taxi en trois quarts,
  le drapeau de la mairie, le liseré des oiseaux. C'est le piège le plus répétitif du projet
  parce qu'il ne coûte RIEN sur le moment : le dessin est joli, il manque juste deux rangées
  que personne ne cherche. **Deux parades, et la seconde est la vraie :** dimensionner le
  canevas à partir de ce qui dépasse (le fuyant d'un trois-quarts se retrouve en HAUT, donc le
  canevas fait `24 + DROP`), et **dessiner serré, RECADRER, PUIS cerner** — cerné dans son
  cadre juste, le liseré d'un sprite qui touche le bord est lui-même découpé (`padOutline`).
  ⚠️ Un banc peut l'attraper en une ligne : aucun pixel peint sur le bord du canevas.
- ⚠️⚠️⚠️ **`ctx.drawImage` À 9 ARGUMENTS PREND UN RECTANGLE SOURCE EN PLUS DE LA DESTINATION —
  LES DEUX N'ONT PAS LE MÊME REPÈRE** (halage, 2026-09-04). Passer les coordonnées ÉCRAN comme
  rectangle source (au lieu d'une sous-région du sprite lui-même, 0..largeur native) fait lire
  hors de l'image : aucune exception, un `drawImage` qui ne dessine RIEN, silencieusement. Trouvé
  en jeu (une étoile posée sur la rive, invisible), pas en relisant le code — la ligne semblait
  juste. **La forme à 5 arguments (image entière, juste une destination) est celle qu'il faut par
  défaut** ; les 9 arguments ne se justifient que pour découper une VRAIE feuille de sprites, avec
  un rectangle source dans les dimensions natives de l'image, jamais dans celles du monde.
- ⚠️⚠️ **`ctx.fillText` N'EST PAS RASTÉRISABLE HORS NAVIGATEUR** (427) : un nom cuit dans un
  sprite fait planter `tools/render-*.mjs`, c'est-à-dire qu'on perd le seul moyen de REGARDER
  ce dessin. Les textes des bâtiments s'écrivent VIVANTS, au rendu — ce qui les rend en plus
  bilingues, ce qu'un sprite baké ne peut pas être. Idem `translate`/`rotate` : le faux canvas
  les ignore, un sprite qui en dépend se juge faux. Depuis le 2026-09-25, les NOMS s'écrivent en
  police pixel dessinée en code (`pixelFont.js`) : rastérisable, donc tenue par un banc (`verify-noms`).
- ⚠️⚠️ **À ÉCHELLE NON ENTIÈRE, LE NAVIGATEUR LISSE LES BORDS D'UN `drawImage`, MÊME
  `imageSmoothingEnabled` COUPÉ** (2026-09-25) : c'est la GÉOMÉTRIE qui est lissée, pas l'image. Deux
  tuiles voisines dont la jointure tombe sur un demi-pixel d'écran le couvrent chacune à moitié, et le
  fond transparaît : une couture d'un pixel (le « trait vert » de Valley Town, pendant chaque fondu de
  zoom). Invisible au repos, invisible au banc (le faux canvas ne lisse rien). Parade : pendant le
  fondu, caler chaque tuile sur des pixels d'écran ENTIERS (ses deux bords arrondis, pas sa taille).
- ⚠️⚠️ **UN `onLoad` D'IFRAME PROUVE QUE LE DOCUMENT S'EST OUVERT, JAMAIS QUE SON CONTENU EST
  VALIDE** (Où's that ?, 2026-09-06). Un panoId Street View retiré par Google sert quand même une
  page qui charge normalement — `onLoad` se déclenche à l'identique d'un vrai panorama, en
  silence. Aucun code ne peut lire l'intérieur d'un iframe cross-origin pour distinguer les deux ;
  seule une revue manuelle régulière du contenu attendu le peut.
- ⚠️⚠️ **UNE IFRAME D'UN AUTRE DOMAINE HORS DU CADRE ANNONCE `onLoad` SANS RIEN AVOIR CHARGÉ** (Where's that, 2026-12-22).
  Le préchargement de la manche suivante vivait dans une iframe de 1 × 1 px hors de l'écran : `onLoad` arrivait, et aucune
  image n'était partie. Chrome suspend ce qu'il juge invisible dans une iframe d'un autre domaine. La parade : précharger
  PLEIN CADRE, en `opacity:0`, et garder LE MÊME NŒUD pour la manche (déplacée ou remontée, une iframe se recharge).
- ⚠️ **UN PORTAIL POSÉ DANS `<body>` N'EST PAS COUPÉ PAR LE PANNEAU QUI DÉFILE SOUS LUI** (Where's that, 2026-12-22). La carte
  de révélation est posée dans `<body>` et suit la place que le panneau lui réserve ; quand le panneau défile, l'`overflow`
  du panneau ne la rogne pas, et elle recouvre « Manche suivante ». Il doit se couper lui-même (`clipPath`) au bord du
  panneau (`components/ousthat/MapPortal.js`).
- ⚠️ **TEINTER UN SPRITE AVEC UN `fillRect` DESSINE UNE BOÎTE.** Un sprite est transparent
  partout sauf sur lui-même ; l'assombrir passe par `ctx.filter` (et il FAUT le remettre à
  `"none"`, c'est un état du contexte). ⚠️ Même famille au 427 : teinter un VÊTEMENT ne se
  fait pas en repeignant la feuille (on colorerait la peau et les cheveux), mais en
  repeignant les blocs du vêtement à leurs coordonnées exactes.
- ⚠️⚠️ **`Array.prototype.sort` EST STABLE, MAIS UN ORDRE DE DESSIN NE SE FONDE PAS DESSUS**
  (431). Les files de rendu du projet trient par ancrage au sol ; deux éléments à la même
  hauteur gardent donc leur ordre d'insertion — jusqu'au jour où l'on réorganise une boucle,
  sans rien casser de visible ailleurs. Ce qui doit passer devant le dit avec un epsilon.
- ⚠️ **`stopPropagation` N'ARRÊTE PAS LES AUTRES ÉCOUTEURS DE LA MÊME CIBLE** (il faut
  `stopImmediatePropagation`).
- ⚠️ **UN EFFET À BOUFFÉES NE S'ÉTEINT PAS EN METTANT SON TAUX À ZÉRO.**
- ⚠️ **`*/` DANS UN COMMENTAIRE DE BLOC LE FERME** — `COURT_STAIR_*/COURT_LINKS` a cassé le
  build du 426. Les commentaires denses de ce projet en sont friands.
- **`Pix.rng(graine)` rend un générateur INDÉPENDANT** (`pix.js:40`).
- **`crystal` n'affiche AUCUNE image** : tampon 480×270 toujours opaque.
- **La caméra de `walk` est 2,6 unités DERRIÈRE le personnage.**
- **Rendre un objet invisible ne le retire pas du monde.**
- ⚠️ **`h >> n` SUR UN HACHAGE NON SIGNÉ REND UN INDICE NÉGATIF UNE FOIS SUR DEUX** (2026-11-08, la fête). Un hachage rendu par
  `>>> 0` vaut jusqu'à 2³² ; `>>` le relit en entier SIGNÉ, donc `(h >> 3) % 8` vaut −7 à 7 : des tenues de visiteurs négatives, des
  types de fusée `undefined`. Rien ne casse, ça dessine faux au hasard. Parade : `>>>` sur tout ce qui sort d'un hachage.
- ⚠️⚠️ **`x | 0` SUR UN HORODATAGE EN MILLISECONDES LE TRONQUE À 32 BITS : UN ENTIER QUELCONQUE, PARFOIS NÉGATIF, QUI NE SE COMPARE PLUS À `Date.now()`** (2026-10-05, nuit fin quater). `Date.now()` vaut ~1,79 × 10¹² : `| 0` n'en garde
  que les 32 bits bas (ici ~2,3 × 10⁸, et NÉGATIF une moitié de chaque cycle de 49,7 jours). `skatesActive` refusait des patins
  loués pendant cette moitié-là, et le sac des autres, copié avec le même `| 0`, n'était jamais comparable à `Date.now()` — à deux, un
  invité ne voyait pas les patins de l'hôte ; ni erreur, ni avertissement, et le bug dépend de la DATE du jour (un banc vert un mois,
  rouge le suivant). Parade : comparer des nombres tels quels (`+x > 0`, `|| 0` pour un défaut), jamais `| 0` sur du temps ; et un
  banc qui joue la fonction à une vraie heure d'horloge dont les 32 bits bas sont négatifs (`verify-vallee`). ⚠️ Même motif repéré, pas
  corrigé : `f.injuredUntil | 0` (FermeGame.js, `resolveStarCandy`).
- ⚠️⚠️ **UNE BLESSURE QUI REFUSE LES NOUVELLES ENTRÉES NE LÂCHE PAS LES TOUCHES DÉJÀ TENUES** (2026-10-06). Le garde de `onKeyDown` renvoie
  tout net pendant une blessure (« aucune entrée en attendant la fin du repos forcé »), mais `keysRef` garde ce qui était DÉJÀ enfoncé :
  tant que la chute sans patins renvoyait à la ferme, personne ne l'a vu ; le jour où l'on est déposé au bord de la glace, flèche encore
  tenue, le joueur retournait sur la glace, y retombait (le garde `isInjured()` refusait la seconde blessure) et y restait immobilisé,
  blessé, au milieu de la piste. Aucune erreur, aucun banc : vu en jouant. Parade : toute téléportation / déplacement forcé lâche les
  touches (`keysRef.current = {}`, comme les vingt transitions qui le font déjà) ; `iceFallNow` le fait. À retenir pour la prochaine
  blessure qui laisserait le joueur à portée de ce qui l'a causée.
- ⚠️⚠️ **UN DESSIN REJOUÉ EN OMBRE REJOUE AUSSI SES DÉCALAGES DE HAUTEUR : LE CORPS MONTE, SON OMBRE DOIT RESTER AU SOL** (2026-10-06). `sunShadowPass`
  fait l'ombre du soleil en REJOUANT les dessins debout, cisaillés autour de leur ligne de sol : un point à la hauteur `h` se pose sur le sol décalé de
  `h × (sx, sy)`. Le contrat du rejeu (`reflecting`) coupait les noms, les bulles et les escarbilles, mais pas la HAUTEUR : un patineur en plein saut
  était rejoué levé de `skAir` px, donc son ombre portée décollait du sol d'autant, loin de l'ellipse de contact restée en bas — deux ombres,
  flagrantes à chaque saut. Aucun banc ne compose le rejeu (le faux canevas ne sait pas) : vu en jeu, avant puis après, au même instant du saut.
  Parade : un drapeau levé le temps du rejeu (`sunCasting`) que `drawCharacter` lit pour ne PAS lever le sprite ; le corps monte, l'ombre reste au sol —
  la règle déjà tenue pour les lapins et les animaux de compagnie. Les REFLETS, eux, lèvent le corps (le miroir d'un corps en l'air est en l'air).
  À relire à chaque nouveau décalage de hauteur d'un personnage (saut, vol, monture) : se demander ce que le rejeu en fait.

- ⚠️⚠️ **UN MEMBRE DÉPLACÉ EN BLOC SE DÉTACHE : ON L'ÉTIRE LE LONG DE SON OS, SES ATTACHES RESTENT AU CORPS** (2026-10-13, riders du park).
  Les corps des riders étaient des tranches de la feuille posées en bloc : chaque moitié de jambe sur son pied (deux colonnes séparées
  jusqu'à la ceinture), la jambe qui pousse en « L » à côté du corps, les manches « écartées » à un pixel du buste, un trou dans le buste
  de profil (on y retirait le bras). Guillaume : « pas de membres désarticulés ». Parade (`drawRiderBody`, montureArt.js) : un squelette —
  la hanche et l'épaule FIXES sur le corps, le membre copié rangée par rangée le long de l'os (hanche → genou → pied, épaule → main) ;
  la chaussure garde ses rangées, ce sont la cuisse et le tibia qui s'étirent. Et une proportion avant une dimension : sur des
  personnages trapus (tête de 10 px sur 24), un guidon à sa hauteur réelle arrive aux épaules — il se met à la taille DU PERSONNAGE.
  ⚠️ Corollaire (2026-10-24, la marche à huit images) : un CALQUE peint d'un bloc par-dessus un membre articulé le fige. Le costume de la
  Maison Garfield peignait son pantalon droit sur les jambes qui marchaient — elles ne dépassaient qu'au bord ; aucun banc ne le voit.
  Parade : la grille d'une tenue est coupée aux hanches (`W2_TROUSER_Y`) et les jambes articulées prennent ses teintes ; une jupe se
  peint droite puis se déforme avec les jambes (`w2skirt`), les pieds passent dessous.
- ⚠️ **LE FAUX CANEVAS DES BANCS IGNORE `translate`, `scale` ET `rotate` : TOUT CE QUI SE DESSINE EN MIROIR Y DISPARAÎT** (2026-10-13).
  `lib-canvas.mjs` les accepte sans rien faire : une planche de poses tirée hors navigateur montre les profils gauches (dessinés sous
  `scale(-1, 1)`) VIDES, sans erreur — on croit à un défaut de dessin. Une planche de poses qui tourne se juge dans un vrai navigateur
  (la page jetable `app/audit-riders`, 2026-10-13).
- ⚠️⚠️ **UN DESSIN MIS EN CACHE FIGE TOUT CE QU'IL LIT, ET CE QUI BOUGE DOIT SE PEINDRE APRÈS LUI DANS L'ORDRE D'AVANT** (2026-10-15, le sol
  cuit par blocs de Valley Town, `TOWN_GROUND`). Deux faces. (1) Le dessin cuit ne se refait pas : une grandeur mobile qu'il lirait (l'heure,
  la météo, un état de jeu) y reste figée, sans erreur — d'où un seul point d'entrée (`paintTownGroundTile`) dont tout ce qui bouge passe par
  `dyn`, et une CLÉ pour ce qui change rarement (le cran, la saison, la neige au sol, les atlas HD). (2) L'ordre : la boucle d'avant peignait
  chaque case PUIS sa neige ; une case plus haute plus au sud (`e × 48 px`) recouvrait donc la neige de la case basse qu'elle cache. Le cache
  pose tout le fixe AVANT toute neige : il faut RE-COPIER la case haute par-dessus (`townGroundReblit`). Et une recopie au pixel ne rejoue pas
  un mélange à demi-pixel : le bord d'une marche à altitude fractionnaire, mélangé à la case du dessus SANS sa neige dans le bloc, ressortait
  d'un trait clair à chaque marche sous la pluie (écart 100 sur 765, vu au pixel devant l'église) — ces cases se peignent en entier à leur tour.
  Parade de vérification, la seule qui ait trouvé quelque chose : le temps figé, `Math.random` rejoué, une image par chemin, comparées au pixel
  (`window.__arcardiGround.off`), et falsifiées par une tache posée dans un bloc.

- ⚠️⚠️ **CE QUI SE PEINT À CHAQUE IMAGE SUR UN DESSIN CUIT ET DÉFORMÉ DOIT SUBIR LA MÊME DÉFORMATION** (2026-10-17, le verre des fenêtres de la
  maison). La face d'un mur est cuite UNE fois et évasée rangée par rangée (`HOME_FLARE` : chaque rangée s'écarte du centre avec sa hauteur) ; le
  verre, lui, se repeint à chaque image pour le ciel de l'heure — et n'était que DÉCALÉ à sa mi-hauteur : un rectangle droit dans un cadre qui
  penche, « fenêtre pas inclinée en perspective comme le cadre ». Aucune erreur, aucun banc ne mesure l'accord de deux morceaux (voir « UNE
  PROPORTION N'EST PAS UNE DIMENSION »). La parade : le verre passe par LA MÊME correspondance rangée par rangée (`maisonArt.flaredGlass`), cuit
  par ciel arrondi et gardé — pas une troisième formule qui approche la seconde. *Une déformation qui s'applique à un morceau et pas à l'autre
  se voit au premier regard et ne se mesure nulle part.*

- ⚠️ **DES MOTIFS `createPattern` QUI SE RELAIENT FONT SAUTER DES IMAGES : UNE SEULE PLANCHE ET `drawImage`** (2026-12-22, l'eau de la piscine).
  Vingt-quatre petites toiles, un motif chacune, changées toutes les 95 ms : une image perdue toutes les 0,6 s, jusqu'à 130 ms bloquées dans un
  `fillRect` (M4, ×2), alors que le calcul en JavaScript affichait 0,4 ms par image. La médiane ne voyait rien ; seule la liste des images de plus
  de 22 ms l'a montré, et couper `createPattern` l'a prouvé. La parade : les vingt-quatre sur UNE planche, posées tuile par tuile (`bainsArt.filet`) :
  zéro image perdue en quinze secondes. *Une fluidité se mesure aussi à ses pires images, dans la durée.*

- ⚠️ **LE MESSAGE DE FIN D'UN GESTE ARRIVE AVANT LA FIN DU GESTE REJOUÉ : C'EST LUI QUI CONCLUT** (2026-12-22, le plongeon d'un autre joueur). Chacun
  rejoue chez soi le vol de l'autre à partir de quelques messages ; « il est sous l'eau » arrivait quand le vol rejoué avait encore dix centimètres à
  tomber. Le vol restait en suspens, et la gerbe partait au début du plongeon SUIVANT. La parade : tout message qui change de geste termine celui qui
  se rejoue, avec son effet (`bainsJeu.corps`). *Un état local déduit d'un message n'a pas de fin à lui : on la lui donne.*

- ⚠️ **UNE IMAGE CONSTANTE DE MODULE QU'ON PEINT SUR PLACE OU QU'ON VIDE APRÈS USAGE NE SERT QU'UNE FOIS** (2026-12-24, la poule du train). Toutes les
  images du convoi sortaient d'une fonction, sauf une, écrite en `const`. À la descente, la scène vide ses canevas (WebKit les compte) ; au deuxième
  aller, la poule revenait en 0 × 0, `drawImage` levait, et la locomotive, dessinée après elle, disparaissait. L'éclairage peint sur place l'assombrissait
  en plus à chaque trajet. Un premier voyage ne montrait rien. La parade : une fonction qui la refait, et un banc qui cuit DEUX fois et compare
  (`verify-train`). *Ce qui se rend après usage ne doit appartenir à personne d'autre ; et une scène qu'on quitte se teste au deuxième passage.*

- ⚠️ **UN GÉNÉRATEUR ÉCRIT `(g * 1103515245 + 12345) & 0x7fffffff` BOUCLE AU BOUT DE QUELQUES MILLIERS DE TIRAGES : LE PRODUIT PASSE PAR `Math.imul`**
  (2026-12-24, le bruit des sons). Le produit dépasse 2^53 : un flottant en perd les bits du bas, ceux que le masque garde. La suite retombait sur elle-même
  après 10 466 échantillons, soit un souffle qui se répète toutes les 0,22 s, donc un bourdon à la place d'un bruit. Rien ne lève, et la forme
  d'onde a l'air d'un bruit. La parade : `Math.imul(g, 1103515245) + 12345`, et chercher la période en rejouant la suite. *Un hasard se vérifie sur sa
  longueur, pas sur son allure.*

- ⚠️ **UNE LUEUR AJOUTÉE APRÈS LA NUIT SE PEINT PAR-DESSUS QUI SE TIENT DEVANT** (2026-12-24, l'affiche de la piscine). `lightScreenGlow` s'ajoute à l'image
  finie : une fenêtre y gagne son éclat, mais une lueur qui porte un DESSIN (une affiche) le repeint sur la tête du joueur. La parade : ce qui est éclairé
  par un projecteur passe par `lightGlow`, dans le tampon qui multiplie la scène ; l'affiche et le lecteur reçoivent la même lumière. *Ce qui émet
  s'ajoute, ce qui est éclairé se multiplie.*

- ⚠️ **DEUX FICHIERS QUI NE DIFFÈRENT QUE PAR UNE MAJUSCULE N'EN FONT QU'UN SUR CE MAC, ET DEUX EN LIGNE** (2026-12-25, l'orgue). `Orgue.js` (l'écran) et
  `orgue.js` (les règles) : le disque de macOS ne distingue pas la casse, le second a écrasé le premier sans un mot, et le compilateur voyait deux modules
  pour un fichier. L'écran s'appelle donc `ConsoleOrgue.js`. *Un nom se choisit libre quand on l'écrit tout en minuscules.*

- ⚠️ **UN RÉGLAGE DE LISSAGE LAISSÉ SUR « HAUT » S'APPLIQUE À TOUTE L'IMAGE SUIVANTE ET GÈLE LA CARTE GRAPHIQUE** (2026-12-25, les portraits de la cathédrale).
  `imageSmoothingQuality = "high"`, posé pour un tableau en plein écran, survit à l'image : la nef entière, repeinte ensuite pièce par pièce, demandait une pyramide
  de réductions à chaque dessin. Aucune erreur, aucun temps passé en JavaScript (les mesures disaient « rien de lent ») : la page se figeait au bout de deux secondes.
  Chaque dessin, isolé, allait à pleine vitesse. La parade : le rendre (`"low"`) aussitôt après, ou `save`/`restore` autour. *Un état du contexte se rend là où on l'a
  pris ; et une lenteur qui ne se voit pas dans le code se cherche dans ce qu'on a laissé réglé.*

- ⚠️ **UN NOMBRE NÉGATIF COLLÉ À UN SIGNE MOINS DANS UN PROGRAMME GRAPHIQUE FERME LA VUE EN 3D SANS UN MOT** (2026-12-28, l'eau du puits de la crypte). Un programme écrit en gabarit,
  `w.z-${cote}` : la cote vaut −1,452 et le texte devient `w.z--1.452`, un décrément. Le programme ne se compile pas, la vue ne s'ouvre plus, rien ne s'affiche. La parade : tout nombre injecté passe par une
  fonction qui met les négatifs entre parenthèses ; et, au moindre doute, relever `getShaderInfoLog` dès l'ouverture de la page.
- ⚠️ **UN `JSON.parse` D'UN GROS FICHIER NE SE DÉCOUPE PAS : IL SE FAIT SUR UN FIL À PART** (2026-12-29, les salles de l'hôtel de ville en 3D, neuf mégaoctets). Le générateur qui suit a beau rendre la main toutes les cinq
  millisecondes, la lecture du texte, elle, arrête l'image d'un bloc. Un worker lit, calcule et transfère ses tampons (`nefVolume.worker.js`, `lireFichier` dans nefArt.js) ; sans worker, on lit comme avant. Même leçon pour ce qu'on
  envoie à la carte graphique : trente mégaoctets de sommets partent par morceaux de deux (`bufferSubData`). Et surtout : ce qu'on jette à une porte, il faut le rebâtir sous les yeux du joueur ; on garde les voisins vivants.
- ⚠️ **UN PROGRAMME GRAPHIQUE FINIT DE SE COMPILER À SON PREMIER DESSIN : COMPILÉ D'AVANCE, IL GÈLE QUAND MÊME** (2026-12-30, le grand toboggan). `linkProgram` puis `getProgramParameter`
  ne suffisent pas : la première image du tube gelait encore 137 ms. La parade : un premier dessin de huit pixels sous le noir de l'entrée (`chauffer`, bainsTube.js), ville comprise.
- ⚠️ **UN TRAVAIL DE FOND RELANCÉ PAR `setTimeout(…, 0)` PREND TOUT LE TEMPS LIBRE DU JEU, MÊME DÉCOUPÉ** (2026-12-25, le dallage de la place). Des tranches de 6 ms, chacune sous le budget
  d'une image ; mais rien ne les sépare : deux ou trois passent entre deux images, et chacune en fait sauter une. Quinze secondes à 30 images par seconde, sans une seule fonction « lente ». La parade :
  un calcul pur va sur un fil à part (`solHD.worker.js`) ; ce qui doit rester ici ne prend que le temps qui reste (`tempsLibre`). *Un budget se compte par image, pas par tranche.*

- ⚠️ **`img.decode()` NE GARDE PAS UNE GRANDE IMAGE DÉCODÉE** (2026-12-25, la vue de la cathédrale, 5120 points de large). Le navigateur l'oublie, et la première recopie la redécode : 100 ms de gel, que
  le profileur range sous `texSubImage2D` ou `save`. `createImageBitmap(img)` décode sur place, même gel. Seul `createImageBitmap(blob)`, à partir du fichier, ne gèle rien ; et il se ferme (`close`) dès qu'il a
  servi. Mesuré : `nefArt.js`, `decoder`. *« Prête » veut dire arrivée, pas décodée.*

- ⚠️ **UNE FONCTION DEVENUE GÉNÉRATEUR NE FAIT PLUS RIEN LÀ OÙ L'ON OUBLIE `yield*`** (2026-12-25, les gens de la cathédrale). En découpant une peinture en tranches, un appel sur six est resté `deroule(…)` : il
  fabrique un générateur que personne ne déroule. Aucune erreur ; un torse vide. La parade : comparer le résultat à l'ancien, octet par octet, et un banc qui vérifie que tout est peint (`verify-nef`).
  *Découper un calcul se prouve par l'égalité, pas par l'absence d'erreur.*
- ⚠️ **UN VOILE QUI ATTEND TOUTES LES IMAGES RESTE NOIR POUR TOUJOURS SI UNE SEULE ÉCHOUE** (2026-12-25, Guillaume : « écran noir, j'ai les sons mais plus l'image », puis « même les maisons ont disparu »). Son Wi-Fi perdait des requêtes. Une `Image` en erreur est `complete` avec `naturalWidth` à 0, et nos caches la gardaient : jamais redemandée, dehors comme dedans. ⚠️ Une image déjà dans le cache du navigateur échoue AUSSI : le site la fait revérifier à chaque visite, et c'est cette question qui se perd. Parade commune (`imageTenace`, bitmapAssets.js) : reprendre par `fetch` en `force-cache`, puis réessayer sans renoncer. ⚠️ Et sur un réseau lent, l'ORDRE compte plus que le poids : les petites images d'abord, UNE version de chaque, et le dessin ne demande rien lui-même (`charger`, nefArt.js) : quand `piece` réclamait aussi la grande, la salle ne s'ouvrait jamais. Se rejoue avec un relais local qui coupe ou bride `/town/`.

- ⚠️ **EN WEBGL 1, UNE TEXTURE À ÉTAGES DONT LES CÔTÉS NE SONT PAS DES PUISSANCES DE DEUX EST NOIRE, SANS ERREUR** (2026-12-25, les vitraux de la vue en 3D). 3072 points de large, `generateMipmap` : noir. Ni exception,
  ni message. La parade : l'image passe par un canevas à une taille en puissances de deux avant d'aller à la carte graphique (`nefMonde.js`, `image`). *Une texture noire se cherche d'abord dans sa taille.*
- ⚠️ **UNE IMAGE LUE PAR `force-cache` NE CHANGE JAMAIS CHEZ QUI L'A DÉJÀ, TANT QUE SON NOM NE CHANGE PAS** (2026-12-25, la même vue : des trous noirs que le fichier livré n'avait plus). Un fichier décrit les images et leur
  place ; l'un neuf, l'autre ancien, et le décor se déchire, chez les joueurs fidèles seulement. La parade : le fichier descriptif se lit sans cache et porte une `version` (l'empreinte des images), collée au nom de chacune.
- ⚠️ **CE QUE LE JEU FAIT TOUT SEUL CHEZ CHACUN NE DOIT PAS PARTIR COMME UN GESTE DE JOUEUR** (2026-12-25, l'organiste du village). Sa musique se déduit de l'heure : chaque client la joue chez soi, sans message. Mais en
  tirant ses jeux, il passait par la même fonction que le joueur assis à la console, qui note le geste et l'envoie. À deux, chacun croyait l'autre au clavier, et la pièce se taisait vingt-cinq secondes à peine commencée. Seul, rien
  à voir : rien ne part quand personne n'écoute. La parade : un drapeau « privé » là où l'automate emprunte les gestes du joueur (`combinaison`, `orgueJeu.js`). *Un automate qui partage le code d'un joueur se teste à deux clients.*
- ⚠️ **UN `<audio>` RELIÉ AU CONTEXTE SONORE ACCROCHE DÈS QUE LA MACHINE PEINE, ET SE RECALER L'AGGRAVE** (2026-12-26, le concert ; Guillaume : « des petits lags dans la lecture »). Le fichier n'avait ni trou ni clic, l'image tournait à soixante par seconde. La balise lit en flux tendu, sur le même
  fil que le jeu ; en retard, on la faisait sauter, et chaque saut s'entendait. La parade : décoder par tranches et les poser d'avance sur l'horloge du contexte (`components/ferme/sonTranches.js`). *Un son calé sur une image se programme, il ne se rattrape pas.*
- ⚠️ **OUVRIR UN LIEU DÈS QU'UNE PART DE SES IMAGES EST LÀ LAISSE UN TROU À L'ÉCRAN** (2026-12-27, la cathédrale ; Guillaume : une capture au sol noir). Le voile se levait à 60 % des images, sans regarder lesquelles : les petites arrivaient d'abord, et le sol, la plus grosse, manquait. Sa connexion ou sa machine ne
  faisaient que rendre visible un choix du code. La parade : trois rangs (ce que l'écran montre, ce qui l'entoure, le reste), le voile n'attend que le premier mais l'attend EN ENTIER, et on demande les images d'avance quand on approche de la porte (`charger`, `prechauffer`, `nefArt.js`). *On attend une liste nommée, jamais un pourcentage.*
- ⚠️ **L'EXEMPLAIRE QU'UN MODÈLE A RENDU NE SE DEVINE PAS, IL SE LIT SUR SON CADRE** (2026-12-27, la mairie). Une colonne rendue une fois sert huit fois, décalée de la différence avec l'exemplaire rendu. Le code supposait « le premier de la liste » ; Blender avait gardé un autre, et toutes les colonnes étaient à côté
  de leur socle. La parade : chercher l'exemplaire dont la place tombe dans le cadre de l'image (`rendu`, `mairieArt.js`).
- ⚠️ **UNE IMAGE A SA LARGEUR AVANT D'ÊTRE CHARGÉE : ENVOYÉE TROP TÔT À LA CARTE GRAPHIQUE, ELLE RESTE NOIRE POUR TOUJOURS** (2026-12-28, la ville en miniature). `naturalWidth` est connu dès l'en-tête du fichier ; la garde le croyait « chargée », envoyait une image vide, et ne la renvoyait jamais. Une fois sur deux seulement, et jamais quand le fichier était déjà dans la mémoire du
  navigateur. La parade : `img.complete && img.naturalWidth`. *Une image neuve se regarde après un rechargement à froid, deux fois.*
- ⚠️ **QUAND LA CARTE GRAPHIQUE LÂCHE, TOUS LES CANEVAS CUITS SE VIDENT, SANS ERREUR, ET NE REVIENNENT JAMAIS** (2026-12-29, l'audit général). Une tablette qui dort, une mémoire pleine, et le navigateur redémarre sa carte graphique. L'écran du jeu se repeint à chaque image, donc on croit que tout va bien ; mais
  les centaines de dessins faits UNE fois (sol, arbres, personnages, icônes) sont transparents. Aucun banc ne le voit, et sur un ordinateur puissant cela n'arrive presque jamais. En WebGL, même chose : le contexte est perdu, la vue reste noire. La parade : un canevas témoin et un rechargement annoncé (`panneGraphique.js`) ;
  pour la 3D, refaire la scène (`nefArt.js`). ⚠️ Un témoin trop petit reste en mémoire ordinaire et ne perd rien. Pour le rejouer : `Browser.crashGpuProcess`, par le port de contrôle de Chrome. *Ce qu'on ne dessine qu'une fois peut disparaître une fois.*
