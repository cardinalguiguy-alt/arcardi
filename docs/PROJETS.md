# PROJETS DÉCIDÉS, PAS COMMENCÉS (court et moyen terme)

> Créé le 2026-10-06, depuis une liste donnée par Guillaume. **Rien de ce qui est écrit ici n'est codé** ; chaque entrée dit ce qui existe
> aujourd'hui (vérifié dans le code ce jour-là), ce qui est décidé, ce qui reste à lui demander AVANT de dessiner (`CLAUDE.md` §2 : questions
> d'abord), et les pièges connus. Une entrée qui se réalise sort d'ici : son récit va en tête du README de la ferme, sa leçon dans le noyau.
> Ce qui attend seulement un JUGEMENT en jeu est dans `docs/A-JUGER.md`, pas ici.

---

## 0. L'ORDRE DES CHANTIERS — LE TRI PAR LOTS (depuis le 2026-11-12)

L'état des lieux complet (69 chantiers, chacun avec ce qu'il change en jeu et une recommandation) est sur la page
https://claude.ai/artifact/C21vcsoeoEkTKKaSDjFrzq — **trop gros pour Guillaume d'un bloc** (sa phrase : « y a 69 réponses à fournir.
Procédons petit à petit »). On avance donc par **lots de deux à quatre questions** (une question à choix, la recommandation en premier),
et l'ordre retenu s'écrit ICI. Un chantier fait sort de la file (son récit va en tête du README de la ferme).

**L'ORDRE DES BÂTIMENTS (décidé par lui le 2026-12-26, « nous y travaillerons demain ») : 1. la mairie ; 2. la boutique Garfield et le salon de coiffure ; 3. le tribunal. Détail au §19.** Redit par lui le 2026-12-28 : la CRYPTE d'abord (§30), puis l'hôtel de ville (un très gros chantier, l'agrandissement avant tout), puis Froufrou et Garfield, puis le tribunal.

**LE GRAND CHANTIER GÉNÉRAL SUPERVISÉ (annoncé par lui le 2026-12-26 : « dimanche quand la limite sera réinitialisée je te lancerai dans un très gros chantier général supervisé
pour fermer ces dossiers »).** Attendre son lancement. La liste ci-dessous lui a été présentée ce jour-là ; **seul l'ordre 3-4-5 est de lui, le reste est PROPOSÉ**. Un dossier se ferme avant d'ouvrir le suivant
(`docs/METHODE.md` : un lot = une session), et il juge en jeu entre deux. Tout ne tient pas dans une semaine de limite (une heure de session ≈ 2,2 %, `docs/chantiers/refonte-vt.md`).

⚠️ **À FAIRE EN PREMIER, AVANT TOUT CODE : LUI RÉCAPITULER LE CHANTIER** (demandé par lui le 2026-12-26 : « me récapituler tout ce qui constituera ce chantier, au cas où je l'aurais oublié d'ici là »).
Dans la réponse elle-même, pas un renvoi vers ce fichier, et en mots simples (aucun nom de fichier ni numéro de § : il ne les a pas en tête) :
1. **les dix-huit dossiers, dans l'ordre**, une ligne chacun : ce que c'est et ce que ça change en jeu ; dire lesquels sont déjà faits (vérifier `git log` et le README de la ferme, cette liste a pu vieillir) ;
2. **ce qui est décidé par lui** (la mairie, puis la boutique et le salon, puis le tribunal) et ce qui n'est que proposé ;
3. **ce qu'il faut de lui**, d'abord pour les premiers dossiers : la protection des sauvegardes (SQL à valider, mot de passe ou code à chiffres), ses idées pour la mairie, ses images de référence ;
4. **ce qui a peu de chances de tenir dans la semaine**, et la règle : un dossier fini, vérifié et jugé avant d'ouvrir le suivant ;
5. finir par **une seule question** : par quoi l'on commence (recommandé : la mairie ; les sauvegardes sont remises à plus tard par lui). Attendre sa réponse.

| # | Dossier | Détail | Ce qu'il faut de lui |
|---|---|---|---|
| 1 | ⏸️ REMIS À PLUS TARD PAR LUI le 2026-12-27 (« pas besoin à ce stade ») : ne pas le reproposer. Protéger les sauvegardes : `ferme_saves` lisible et écrasable par tout compte connecté, aucun historique | `components/ferme/SECURITE.md` §3-4 | ⚠️ valider le SQL avant tout ; mot de passe libre ou PIN |
| 2 | Where's that : les images peuvent s'arrêter vers le 2027-01-04 (fin du délai de l'essai Google) : à surveiller, pas à coder | — | dire si elles deviennent noires |
| 3 | ✅ **La mairie, FAITE le 2026-12-27**, à lui faire jouer ; restent le jour du scrutin et la cérémonie de mariage | `docs/chantiers/mairie.md` | son jugement en jeu ; ce qu'on fait au mariage |
| 4 | **La boutique Garfield et le salon de coiffure** | §19, §1 | ce qu'on y fait entre amis |
| 5 | **Le tribunal**, avec le procès du jour | §19 | les règles du procès |
| 6 | La cathédrale, quatre points | §24 | quelle porte, toile ou moulures ; ce qui gêne dans les voiles |
| 7 | Petits défauts : toboggan, longue-vue et plongeoirs au doigt ; neige en retard aux sorties de la piscine et de chez soi ; bruit qui boucle (quatre modules) ; lieux d'Islande marqués RU | §3 ; `docs/AUDIT-2026-12.md` §1 et §3 | rien |
| 8 | Ouverture du salon plus rapide (S-01, S-02, W-06) | `docs/AUDIT-2026-12.md` §4 | rien |
| 9 | Les services qui reviennent chaque soir (lot 3) | §15 | avoir joué les lots 1 et 2 |
| 10 | La place l'été (miroir d'eau) et l'automne (Halloween) : aucune activité aujourd'hui | §4 | les questions de forme |
| 11 | Chez soi : les objets rares ; Marcel | §6 | — |
| 12 | Boulodrome, fin du lot 5 | §11 | — |
| 13 | La ferme, carte blanche graphique | §18 | son feu vert |
| 14 | L'arrivée à Valley Town : gare, sols, marché, arbres | `docs/chantiers/refonte-vt.md` | lancer Gemini |
| 15 | Réseau en liaison directe | §13 | un essai avec un ami au loin |
| 16 | Vie sociale : invitations, police, émotes, danse, mariage, café, restaurant | §7, §9, §10 ; `docs/A-JUGER.md` | séance de conception |
| 17 | Les autres jeux (la plupart inchangés depuis juillet, jamais vérifiés au doigt) | `docs/A-JUGER.md` | — |
| 4 bis | **Des personnages en 3D plus sculptés** (« trop playmobil ») : projet proche, à réfléchir avec lui, au plus tard avant les tenues de la boutique | §25 | son avis sur le style, des images qui lui plaisent |
| 18 | Plongeon de 10 m en 3D, niveaux du skatepark, notifications, flammes, jeu d'horreur, publication | §19, §8, §22, §23, §17 | quand il en reparle |

**⏰ URGENT, POUR LES PROCHAINES SÉANCES (dit par lui le 2026-12-26, « c'est pas pour tout de suite ») : les quatre points de la cathédrale, §24.**

**Lot 1 (2026-11-12)** : la patinoire d'abord — FAITE (fin de location, matériel ×3, résident à 26,5 s, sortie au chantier, ombre du
saut ; README de la ferme, journal du 2026-11-12). La séance à deux « dans les jours qui viennent » : sa marche à suivre est sur
https://claude.ai/artifact/5yHFuERevSQQbaZfVzoEwE (verdicts dans la collection `seance`, notes `meta/general`, fin `meta/fin`).

**Lot 2 (2026-11-15)** — toutes ses réponses sur la recommandation. **LA FILE, DANS L'ORDRE** :
1. **La dette Google Cloud d'Où's That, au début de la prochaine session, avec Guillaume devant la console** (30 min ; il se connecte
   lui-même, on ne saisit rien) : facturation dans l'EEE ; une clé dédiée ; restreinte à Maps Embed API seule ; référents limités aux
   domaines d'Arcardi ; aucune API payante sur ce projet ; rapport de facturation à zéro. Close seulement après lecture des vrais écrans
   (`docs/A-JUGER.md`, « Gardé en attente »).
2. ~~**Couper les pages de test EN PRODUCTION**~~ — FAIT le 2026-11-21 (un `layout.js` serveur par page, 404 pour `api/audit-cap` ;
   vérifié sur `next build` + `next start` : 404 / 404 / 404 / 404, l'accueil 200).
3. ~~**Skatepark et petites dettes**~~ — FAIT le 2026-11-21 (journal du README de la ferme) : le pas de côté sur les plateaux, la potence
   redressée, `+f.injuredUntil || 0`, `TOWN_SPEED_MULT` retirée, `G_SOIL` (déjà corrigé le 2026-11-01), et la pente qui remplace les deux
   marches galerie → quarter (« les faiblesses au passage d'un gros module à l'autre », tranché par Guillaume).
4. **Les commissions** (le premier gros chantier, « une raison de jouer ensemble chaque soir ») : d'abord une séance de conception —
   qui demande quoi, à quel rythme, contre quelle paie, à deux comment — puis le code sur le patron de `quete.js` (tables, résolveurs purs,
   état dans un `apply` qui part déjà). Voir `docs/A-JUGER.md` §13 (« les commissions »).
Ensuite : le lot 3 du tri (boulodrome lot 5, quête M17, réseau R0, chez soi lot 5, l'été, l'automne… : la page des 69).

---

## 0 bis. Chez soi : un CRAN 3 — L'ÉTUDE (2026-11-21, décidée « étudier » le 2026-10-23 ; rien n'est codé)

**Le constat, mesuré** (`homeCadreBox` × `homeFitZoom`, barre d'outils de 100 px déduite ; % = la part de l'écran que la pièce occupe) :

| Cadre | 1024 × 768 | 1280 × 800 | iPad 1180 × 820 | 1440 × 900 | 1920 × 1080 |
|---|---|---|---|---|---|
| séjour | 2 : 19 % → **3 : 38 %** | 2 : 14 % → 3 : 31 % | 2 : 15 % → 3 : 33 % | 2 : 11 % → 3 : 25 % | 4 : 27 % |
| cuisine | 2 : 24 % → **3 : 50 %** | 2 : 18 % → 3 : 40 % | 2 : 19 % → 3 : 43 % | 2 : 14 % → 3 : 31 % | 4 : 34 % |
| bains | 2 : 16 % → 3 : 37 % | 2 : 12 % → 3 : 28 % | 2 : 13 % → 3 : 29 % | 4 : 38 % | 4 : 24 % |
| chambre | 2 : 28 % → **3 : 64 %** | 2 : 22 % → 3 : 49 % | 2 : 23 % → 3 : 51 % | 4 : 62 % | 4 : 41 % |
| entrée (+ cage), palier, dressing | déjà au cran 4 | | | | |

Les pièces où l'on VIT (séjour, cuisine, chambre, bains) sont précisément celles qui tombent au cran 2 sur un portable et sur l'iPad :
un quart de l'écran. Un cran 3 doublerait leur taille.

**Pourquoi il n'existe pas** : un pixel de dessin de la maison vaut un demi-pixel du monde (64 px par case du plan, `MPX`, deux cases
du monde) : au cran 3 il ferait 1,5 px d'écran — des pixels inégaux qui grouillent (§4, « à échelle non entière… »).

**Trois façons** : (A) **RECOMMANDÉE** — cuire une seconde série à **96 px par case** (48 px par case du monde), posée à 1:1 au cran 3 :
plus fine que le cran 4 actuel (×1,5 de détail), nette. Coût : `MPX` devient un paramètre de la cuisson (sols, murs, faces, peints,
objets de mur, ombres `ombresMaison.js` — il est aujourd'hui une constante de module lue partout) ; les 63 meubles Blender rendus une
seconde fois à 96 px (`tools/blender/rendre_meubles.py`, ~0,6 Mo → ~1,3 Mo, teintures comprises) ; une série de canevas de plus par
niveau (§10 : le nombre compte sur iPad — n'en garder qu'une à la fois). Une séance entière. (B) cuire à **48 px par case**, posée ×2 :
nette mais plus GROSSIÈRE que l'actuelle (−25 % de détail) — même plomberie, moins beau. (C) poser l'actuelle à ×1,5 : floue ou
grouillante — écartée.
**À trancher avec lui** : A ou B ; et si le cran 3 vaut aussi en ville (aujourd'hui permis, la ville est en pixels d'art).

## 1. Le catalogue de la Maison Garfield : mieux le présenter — FAIT le 2026-10-21, à juger

La cabine d'essayage (miroir, essais combinés, bustes) : récit en tête du README de la ferme, jugement dans `docs/A-JUGER.md`. Reste ouvert : de
nouveaux articles (chacun se dessine dans toutes les poses : marche, assis, nage, combinaison de patin, cheval) ; le déménagement de la garde-robe
au dressing (§6, lot 6) — la vitrine resterait le lieu où l'on ACHÈTE.

---

## 2. Création du personnage : teinte de peau et coiffure (décidé, à coder plus tard)

**2026-10-21 — LA COUPE PASSE PAR LE SALON, PAS PAR LA CRÉATION** (sa réponse : « salon seulement ») : les coupes, couleurs et barbes sont dessinées
(`coiffureArt.js`, journal du README de la ferme) ; le salon et son coiffeur (Froufrou) suivent en deux lots.

**FAIT le 2026-10-16 (teinte seulement, la coupe reste à faire)** : 8 teintes (`C.CHAR_SKIN_TONES`), choix gratuit à la création, puis `C.SKIN_CHANGES_MAX` = 2
changements, arbitrés par l'hôte (`skinSet`, FermeGame.js) ; état dans `wardrobe[id].skin` / `.skinChanges` (absent = jamais choisi) ; voyage dans `look`
sous la forme `~n` (`C.playerLook`, `lookSkin` dans fermeArt.js). Invite une fois par connexion aux anciens (« Plus tard » ne consomme rien) ; les
changements se font pour l'instant dans l'onglet « Teint » de la Maison Garfield. Vu : écran de choix + rendu du joueur (hôte). **Pas vu** : à deux
clients, iPad, pose assise / nage / combinaison de patin / cheval. **Prochain chantier décidé (Guillaume, 2026-10-16) : un DRESSING dans l'intérieur de
SA PROPRE maison, « comme dans GTA V »** — l'intérieur n'existe pas (entrer chez soi lance seulement le sommeil, `startSleep`) : à créer, puis y déplacer
l'onglet Teint et la garde-robe. **Cadré le même jour avec tous les intérieurs : §6.**

**Décision (2026-10-06)** : à la CRÉATION, le joueur choisit sa **teinte de peau** et sa **coupe de cheveux**. Pour les personnages DÉJÀ créés : **à la
prochaine connexion**, on leur propose de choisir **leur teinte de peau seulement** (pas la coupe : elle reste celle d'aujourd'hui). ⚠️ **Pas à
changer dans la session du 2026-10-06** : c'est une note pour les futurs changements d'Arcardi.

**Ce qui existe** :
- l'écran de choix (`phase === "select"`, FermeGame.js) ne demande que le **nom** et le **genre** (fermier / fermière) ; la **tenue** (`outfit`) n'est
  pas choisie : elle vient de l'ordre d'arrivée dans le salon (`myOutfit`) ;
- **une seule peau**, `CHAR_SKIN = "#f0c8a0"` (+ `SKIN_D`, l'ombre, dans `charSheet`, fermeArt.js) ; le seul précédent d'une autre peau est
  `MARTIAL_SKIN` pour le sucrier (`sugarWorker`) ;
- le fermier (nom, genre, tenue) est dans le JSON de `ferme_saves` (`farmersRef[me.id]`) ; **un personnage mémorisé rejoint DIRECTEMENT**, sans
  repasser par l'écran de choix (l'effet « Entrée directe », `doJoinWith`) — c'est pourquoi la teinte des anciens se demande « à la prochaine
  connexion » : il faut une invite à part, une seule fois, pour les fermiers qui n'ont pas encore de teinte ;
- la feuille de sprite est mise en cache par `S.getChar(gender, outfit, …, look)` (fermeArt.js) ; `look` (une chaîne) sert déjà à ne pas allonger
  la signature (Carla, Léo, la garde-robe).

**À demander à Guillaume avant de dessiner** : combien de teintes ; combien de coupes (les mêmes pour les deux genres ?) ; l'invite des anciens
est-elle ignorable (la valeur par défaut serait la peau actuelle) ; la coupe se changera-t-elle un jour (le salon de coiffure, `TOWN_SALON`, affiche
« ouverture prochaine » — une piste à lui SOUMETTRE, pas une décision).

**Pièges déjà connus** :
1. ⚠️ **la clé de cache de la feuille doit contenir la teinte ET la coupe**, sinon tout le monde partage la même feuille (rien ne lève d'erreur) ;
2. **ça voyage dans le paquet de position déjà émis** (`pubMe`) — jamais un message de plus (§3) ; champ absent = apparence d'aujourd'hui, comme la
   garde-robe (« une sauvegarde ancienne donne un fermier habillé comme avant ») ;
3. **aucune migration SQL attendue** (le fermier est dans le JSON) — mais la règle dure tient : validation de Guillaume avant tout schéma ;
4. **tout dessin qui peint la peau en dur doit lire la teinte du joueur** : `charSheet`, la pose assise, la nage, la combinaison de patin
   (`A.suitSheet`), le cheval, les portraits (`Sprite`), la garde-robe (qui ne teinte que le vêtement) ; chercher `SKIN` avant de coder ;
5. ⚠️ à vérifier **à deux clients** (le choix doit se voir chez l'autre) et **sur iPad** (l'écran de création au doigt) ;
6. l'aperçu du personnage de l'écran de choix existe déjà (`getChar("m", myOutfit)`) : il suffit de le rendre sensible au choix.

---

## 3. Tests iPad des fonctionnalités et des nouveautés (deux passages simulés, jamais un vrai iPad)

**Demande (2026-10-06)** : « il faudra faire des tests pour iPad sur les fonctionnalités, les nouveautés, etc. **Le menu dev n'est pas important pour
les utilisateurs iPad.** » Donc : le menu développeur (⌘⇧X, clavier) est HORS PÉRIMÈTRE — ni à tester, ni à rendre tactile.

**Constat : le jeu n'a jamais été vu sur un vrai iPad.** Les mesures de performance sont celles d'un Mac (README de la ferme : pluie, lumière,
ombres — « rien vu sur iPad »), et le nombre de canevas (779) est « un nombre, pas un verdict » (`docs/VERIFICATION.md` §10 : WebKit sur iPad
plafonne le total de canevas ; un dépassement ne lève aucune erreur, c'est un onglet qui se ferme ou un canevas blanc).

**Ce qu'il faut couvrir** (une case par ligne ; chacune se note « vu / pas vu » avec ce qui a été observé) :
| Zone | À regarder sur l'iPad |
|---|---|
| Entrée et déplacement | le pavé flottant et `touch-action: none` (README ferme, « LE PAVÉ EST FLOTTANT ») ; l'écran de choix du personnage ; le bouton d'action contextuel, 🏃, 🗺️, ✋ et le zoom 🔍± (`ferme-touch-btns`) |
| Skatepark (printemps) | les boutons de monture (Sauter tenu pour charger, deux figures nommées, Pomper, Freiner, Descendre ; 2026-10-13 soir) : taille des cibles sous le pouce, le saut tenu pendant que l'autre pouce dirige, la ligne de figures atteignable en l'air ; « monter sur le skate » au bouton d'action ; le 360 au pavé (le tour des directions) |
| Patinoire d'hiver | la location au chalet et le lissage demandé au comptoir (panneaux au doigt) ; **le saut a son bouton tactile (✋, `pressJumpOrAct`), mais la vrille V, l'axel, la marche arrière B et le freinage brut C n'en ont aucun** (« V/B/C au tactile : pas fait ») ; l'aide « ? » (`SkateHelp.js`) cite des TOUCHES de clavier ; le HUD de course (`CourseHud.js`) |
| Marché du nord (toutes saisons) | vendre (« E : vendre au marché » au doigt), l'arche, le caillebotis ; la carte ouverte |
| Rendu | l'ombre portée du soleil (coût par image mesuré sur Mac seulement), la neige, la pluie, la lumière de nuit, les reflets, l'usure de la glace et la surfaceuse : la fluidité à zoom 2 à 4 |
| Mémoire | le nombre de canevas retenus (relancer la mesure de `docs/VERIFICATION.md`) ; un onglet qui se ferme ou un canevas blanc après quelques minutes de ville |
| Panneaux | la vitrine Garfield (§1), la boutique, la gazette, le sac : cibles tactiles, défilement, clavier virtuel pour les champs de texte (nom du personnage, chat) |
| Réseau | iPad invité d'un hôte Mac : le salon, l'arrivée, les autres joueurs (voir `tools/fake-supabase.mjs`, réseau local) |

**Méthode** : le plus fiable est un vrai iPad (Safari) sur le même réseau que le Mac (`next dev` écoute alors sur l'adresse du Mac, avec le
Supabase factice du dépôt). L'émulation « tablette » du volet de navigateur (`resize_window`, 768 × 1024) n'est qu'une APPROXIMATION de la mise en page :
ses clics sont des clics de souris, elle ne mesure ni la mémoire ni le coût d'un GPU d'iPad. **Mesures à relever** : ms par image, mémoire,
lisibilité des textes, taille des cibles tactiles.

**Premier passage SANS iPad (2026-10-06 nuit, volet navigateur 1180 × 820, Mac M4 — pas de Xcode, donc pas de simulateur ; détail : journal de la ferme)** :
| Ligne | Résultat |
|---|---|
| Entrée et déplacement | **marche** à VT en événements synthétiques (pavé, boutons) ; **gêne** à 744 × 1133 : le rang de boutons mord de 12 px sur la barre d'outils, l'invite « E : … » passe sous les boutons |
| Rendu | VT hiver nuit : zoom 3 = 4,5 ms/image (M4, JS seul), zoom 2 = 7,2, zoom 4 = 4,3, **zoom 1 = 21,5 : hors budget** ; 19 215 → 11 950 appels de dessin/image après la garde X des guirlandes |
| Mémoire | 905 canevas vivants, 89 Mo en ville (825 / 50 Mo à la ferme) — nombre, pas verdict |
| Patinoire, marché, panneaux, réseau | **pas vu** |
Reste vrai : un M4 est bien plus rapide qu'un iPad ordinaire (A14 ≈ 0,55 × en monocœur), et WebKit coûte plus cher par appel canevas ; **le zoom 1 serait à ~25 images/s sur un iPad d'entrée de gamme**, extrapolation et non mesure.

**Deuxième passage SANS iPad (2026-12-25 : piscine et cathédrale, Chrome sans tête, 1180 × 746 et 820 × 1106, vrais appuis à plusieurs doigts ; ni Safari, ni iPad)** :
tout se joue au doigt (entrée, cabine, 100 m, plongeoir de 3 m, toboggan, ascenseur, palets, bal, volley ; s'asseoir, regarder, livre, labyrinthe, orgue à trois doigts),
aucune erreur, 1,5 à 2,3 ms par image sur le M4, aucune image sautée. **Défauts trouvés**, du plus gênant au moins gênant (✅ **1 à 5 CORRIGÉS le 2026-12-27** : `docs/chantiers/tactile-piscine.md` ; restent 6 et 7, dans `FermeGame.js`) :
1. Toboggan : le pouce encore posé à la sortie du tube, la direction reste coincée (`S.tx` reste à 1, `bainsJeu.js`) ; la longue-vue dérive ensuite toute seule.
2. Longue-vue : impossible à viser au doigt (flèches seulement). 3. Plongeoirs : une fois en haut, rien au doigt pour marcher ni redescendre ; pendant la course, aucun bouton pour
   abandonner (lu dans le code). 4. Orgue en paysage : touches blanches de 15 px, trop fines, et le pincement ne zoome pas ; en portrait, elles sont bien.
5. « Partitions » en paysage : « Jouer » et « Écouter » sous le bord (il faut faire défiler). 6. Bouton d'action coupé à 22 lettres (« s'asseoir et lever les »).
7. Superpositions : jauge d'énergie sur les boutons de droite, bandeau des épreuves sur le panneau d'infos, « Frapper » sur le zoom, tchat sous le pavé, « E : … » encore affiché.
**Pas essayé** : thermes, gym, massages, visites guidées, sœur Marthe, plongeoir de 10 m.

**Pas fait** : la séance sur un vrai iPad. Premier pas raisonnable : vingt minutes pour classer les lignes ci-dessus en « marche / gêne / cassé » ; décisions en attente : zoom 1 plafonné au tactile, pavé et boutons remontés, invite « E : » cachée au tactile, chaussée cuite dans l'atlas.

---

## 4. Le marché et l'ancienne place : les suites (le marché est en haut toute l'année depuis le 2026-10-06)

- **Variantes saisonnières du marché** — « un AUTRE chantier » (Guillaume, 2026-10-06) : aujourd'hui le marché est « le même, sans le froid »
  (`townMarketWorld`) ; à dessiner : un caillebotis moins gris hors hiver (il est peint « pin délavé par l'hiver », `DUCK_RGB`), le potier et la
  charrette de fleurs de retour au printemps et l'été, le coin du feu et les ampoules gardés pour l'hiver, des étals de saison.
- **Les autres usages de l'ancienne place** — DÉCIDÉS le 2026-10-06 (Guillaume : « la place est le plus fun en hiver ; si on ne fait que du décor
  les autres saisons, ça ne va pas — il faut des activités fun », avec des MÉCANIQUES NOUVELLES, sans sortir de l'univers de VT, comme la patinoire
  ou les bonhommes de neige). Seul le skatepark est commencé (2026-10-11). Trois lots, à découper et à lui faire valider chacun (questions de forme d'abord) :
  1. **Le skatepark — EN COURS depuis le 2026-10-11** (relief, quatre montures, cabane de location codés ; `components/ferme/README.md`, journal du 2026-10-11). Décidé avec Guillaume ce
     jour-là : **printemps seul** (l'été a les jeux d'eau, l'automne le festival d'Halloween) ; skate, rollers, trottinette, BMX ; bois clair sur acier ; piétons admis ; location sur place, on
     ne sort pas du park en roulant ; figures libres sans score (un mode chronométré à combos viendra plus tard, comme la course de la patinoire). **Le CHANTIER de 3 h est codé (2026-10-12**,
     journal du README de la ferme ; montage le lundi du printemps 14 h–17 h heure de Paris, démontage à l'envers au début de l'été). **Reste à faire, dans l'ordre** :
     (a) que Guillaume juge park et chantier en jeu (`docs/A-JUGER.md`) ; (b) l'équipe de nettoyage à heure fixe (décision du 2026-10-06) ; (c) les commandes tactiles
     (iPad) — CODÉES le 2026-10-13 soir (boutons libellés en monture), jamais vues sur un vrai iPad ;
     (d) faire resservir l'équipe (`CH.CREW`, les gestes de `chantierArt.js`) : le chantier de l'hiver (la patinoire montée), la voirie, les façades. (Le park est ouvert depuis le 2026-10-12 : `SPK.PARK_OPEN = true`.)
  2. **Le miroir d'eau — les jeux d'eau de l'été (confirmé le 2026-10-11).** Une nappe d'eau peu profonde sur la place, avec des **geysers illuminés la nuit**. Idée gardée ; à questionner :
     on y marche ? jeux (se poursuivre, esquiver les jets) ? reflets (`eau.js` existe) ? cycle des jets ?
  3. **Les jeux de l'automne : le festival d'Halloween (confirmé le 2026-10-11).** Chasse aux citrouilles, **bonhommes de citrouilles** (le pendant du bonhomme de neige,
     `bonhomme.js`), tas de feuilles, **lien avec la maison hantée** de la ville, décor et ambiance spooky la nuit. Mécaniques nouvelles, pas des
     décors.
  Principe : chaque saison a SON activité jouable, au niveau de finition de la patinoire (« AAA », §0 du noyau).

---

## 5. La piscine municipale (CONSTRUITE le 2026-12-22, agrandie le 2026-12-24)

> Demandée le 2026-10-06, inspirée des **Antilles de Jonzac**. Récits, mesures et pièges : README ferme (journaux des 2026-12-22 et 24).
> Règles : `components/ferme/piscineProjet.js` (qui signe), `piscine.js` (chantier), `bains.js` et `bainsEtages.js` (dedans).

- **Ses décisions** : tous les joueurs en ligne signent à la mairie ; on choisit le nom, les couleurs, les horaires et l'entrée ; deux jours de travaux ; le maire ne refuse
  pas, la mairie paie ; les maillots s'achètent ; pas de vêtements au-delà du hall, pas de maillot en ville (vingt secondes).
- **Décidé seul, à juger en jouant** : l'effet de la forme (jusqu'à un geste sur quatre gratuit) et de la performance (course, nage) ; les prix (25 à 160 or) ; les
  plongeoirs à droite, vus de profil ; les plages qui n'ont pas doublé ; les surprises, chacune avec son interrupteur (`pool…` dans `AJOUTS`).
- **Pas fait** : le parvis de mosaïque reste turquoise dans les trois couleurs ; les étages, le toit et la serre aussi ; les silhouettes qui passent dans le toboggan vu de la rue.

## 5 bis. La piscine, lot 2 — sa liste, et ce qui en a été fait (2026-12-24)

| Ce qu'il a demandé | Où c'est |
|---|---|
| Discussion simple avec le maire, champagne, signature | `MairePiscine.js`, `champagne.js` |
| Annonce plus soignée ; des habitants qui en parlent | `drawAffiche` (`piscineArt.js`) ; `potins`, `potinsOuverts` (`fermeStrings.js`) |
| Maillots, lunettes, bonnet vendus ; plus de choix femme et homme | `MAILLOTS_H`, `MAILLOTS_F`, `PLUS` (`bains.js`) |
| Casiers près des cabines ; refus au hall ; message rouge et vingt secondes | `bainsJeu.js`, `BainsHud.js` |
| Chantier de deux jours | `JOURS` (`piscineProjet.js`) |
| Grimper aux plongeoirs, à droite ; sortie de l'eau plus lente | `PLONGEOIRS` (`bains.js`), `bainsJeu.js` |
| Boudins qui bougent et ralentissent ; reflets et eau ; guirlandes qui oscillent | `bainsEau.js`, `bainsArt.js`, `bainsLieuxArt.js` |
| Forme et performance ; perdre en restant trop au chaud ou au froid | `CORPS` (`bains.js`) |
| Agents de ménage ; gym dans l'eau et son animateur | `bainsArt.js` ; `bainsGym.js` |
| Bassin extérieur, volley, sable, balade tropicale | la terrasse et la serre : `bainsEtages.js`, `bainsVolley.js` |
| Toboggan en meilleure définition | `bainsTube.js` |
| ×2, sauf les thermes ; bâtiment plus grand, étage, toit | `bains.js` ; `tools/blender/piscine.py` |
| L'hôtesse à qui l'on demande son chemin ; massages, ascenseur | `BainsHud.js` ; `bainsLieux.js` |
| Tab n'accélère plus la nage ; pas de course au bord de l'eau | `bainsJeu.js` |

**Ses retours après l'avoir essayée (le même jour)** — faits, récit en tête du README de la ferme :

| Ce qu'il a demandé | Où c'est |
|---|---|
| Bouteille, champagne et pieds du toboggan au style du reste ; voir la grue en entier | `champagne.js`, `bainsTube.js`, `piscineArt.js` |
| Longue-vue et train cohérents avec la ville ; l'église entière | `facades.js`, `bainsVallee.js`, `trainPays.js` |
| Une visite guidée, seul ou à plusieurs | `bainsVisite.js`, `bainsVisiteJeu.js` |
| Serre dense et détaillée, eau moins « grosse », carpes soignées | `tools/blender/jungle.py`, `bains_etages.py`, `bainsEau.js`, `bainsLieuxArt.js` |
| Zoom moins serré, adapté à chaque lieu | `CADRAGE`, `cranA` (`bains.js`) |
| Se faire défier parfois par des nageurs et des plongeurs | `bainsDefi.js`, `bainsDefiJeu.js` |
| Records précédents supprimés | `ERE` (`bains.js`) |
| Onde, écume et projections plus jolies | `bainsArt.js` |
| Plongeons plus faciles, petits plongeoirs qui rebondissent | `departRebond`, `notePlongeon` (`bains.js`) |
| Porte de la serre en vrai verre ; transparence ; toboggan plus évocateur, qui part vers le haut | `tools/blender/bains.py`, `bainsPanneau.js`, `porteNuit` (`bainsLieuxArt.js`) |
| Coach plus taquin, bras proportionnés ; commandes plus basses ; Flexing Pro Max | `bainsGym.js`, `bainsLieuxArt.js`, `fermeStrings.js` |
| Barman et hôtesse à l'échelle ; que faire sur le toit | `bains_etages.py` ; `bainsBal*.js`, `bainsPalets*.js` |

**Remis à plus tard par lui** (à ne pas faire sans qu'il le redemande) : **le pagne** (les cinq tissus sont déjà pendus à la paillote de la serre ; piste : une lettre de plus au bout de la
tenue, après le maillot, peinte dans la feuille du personnage, pour qu'il suive toutes les poses et la danse) ; **les aquariums** du premier étage (les poissons) ; **le sofa rond** du
premier étage, problème de dimensions.

## 6. Les intérieurs des maisons des joueurs (lots 0 à 2d et 4 FAITS — à juger en jeu ; lot 5, les rares, ensuite)

> Demande de Guillaume, 2026-10-16 : « designer l'intérieur des maisons. accès règlementé : sur invitation pour les maisons des autres,
> et accès libre pour sa maison. […] très poussé. Je veux des plans cohérents avec la taille des maisons, et une ambiance personnalisable.
> il faudra pouvoir commander des meubles, des décos, acheter ou troquer des objets de décoration rares […] HAUT niveau de détail ».
> Le DRESSING « comme GTA V » du §2 vit dans cette maison.

**Ce qui existe (vérifié ce jour-là)** : aucun intérieur de maison — la porte de SA parcelle lance le sommeil (`startSleep`, FermeGame.js) ;
les intérieurs du tribunal, de la mairie et de l'église sont des « premiers jets » (`docs/AUDIT-2026-10.md`, partie 2 : murs d'une case,
meubles = cases, aucune lumière) — **on n'en reprend pas le dessin**, seulement l'idée d'une carte unique aux niveaux empilés.

**⚠️ 2026-10-17 — L'ÉCHELLE DU PERSONNAGE, LE PLAN DE 9, LE GRAIN DE 64 (journal du README de la ferme)** : « mon joueur paraît gigantesque »,
« pas assez de détail », « pas assez grande ». Ses réponses (maquette ×1 / ×1,5 / ×2 montrée) : **×2** (`maison.HOME_K` : une case du plan vaut deux
cases du monde ; le plan reste à 1,18 m la case) ; **plus profonde aussi** (l'étroite passe à **5 × 9 cases**, même programme, pièces agrandies) ;
le détail manque **aux meubles, aux murs et sols, et les pièces sont trop nues**. Faits : ×2, le plan de 9, le grain de 64 px (murs, sols, meubles).
**Le soir même, sa réponse sur les pièces nues** : l'architecture (radiateurs sous les fenêtres, prises, interrupteurs, poutres des combles, appuis,
cheminée au séjour) ET cuisine et bains équipés de base — faits, ce sont des ÉQUIPEMENTS du plan (`maison.homeFixes`), pas des meubles : ils
amendent la décision 7 (la maison n'est plus vide au premier passage : elle est équipée, et seulement meublée d'un lit et d'une plante morte).
Les modèles des meubles enrichis ; « le fauteuil trop profond » : la profondeur se triche (`meubles.py`, en tête).
**L'échelle, mesurée (2026-10-16)** : le vantail fait 2,04 m (`TOWN_HOUSE_DOOR_PX`) → **1 case = 1,18 m**. Mur du rez-de-chaussée (`wall`, à l'échelle de
`townDoorScale`) : N1 6,4 m · N2 7,0 m · S2 (chaumière, RDC + combles) 7,6 m · S1 8,2 m · S4 8,3 m · S3 (maison de maître) 10,8 m ; les autres
ont RDC + étage + combles. ⚠️ **Les parcelles de rang 0 à 2 (les trois premiers joueurs) sont toutes ÉTROITES** (`TOWN_HOUSES`) : le premier plan
à dessiner est l'étroite, ~5 × 7 cases (49 m²) par niveau. Proposition montrée et non contestée : RDC entrée + séjour côté rue, cuisine-repas
au fond, WC, escalier droit le long du mur gauche ; étage chambre côté rue (deux fenêtres), bains et dressing au fond ; combles bureau et
chambre d'amis, bandes basses sous la pente. Les fenêtres côté rue sont CELLES DE LA FAÇADE (N1 et N2 n'ont pas les mêmes : le plan est
par LARGEUR, les ouvertures du mur côté rue par MODÈLE — la façade change avec R, pas le plan).

**Décisions de Guillaume (2026-10-16)** :
1. **Fabrication** : meubles modélisés sous **Blender**, rendus en sprites au pixel d'écran (orientations et coloris par rendu, même angle et
   même lumière pour tous) ; tableaux et objets rares en **images Gemini** (prompt proposé, Guillaume génère) ; murs, sols, papiers peints au
   **canevas**. **Une pièce témoin (le séjour) se juge avant la série.**
2. **Taille** : l'étroite d'abord ; **plus tard, déménager** dans une parcelle libre plus grande (S1, S4, S3), meubles compris — un but de long terme.
3. **Argent** : la **caisse commune** paie (comme la garde-robe) ; **chaque objet appartient à UN joueur** (d'où le troc).
4. **Visites** : chez soi, accès libre ; chez un autre, **sonnette** (le propriétaire en ligne ouvre ou refuse) **+ double des clés** confié et
   révocable (ouvre en son absence). Un visiteur regarde, s'assoit, joue des objets ; **il ne déplace rien**.
5. **Commandes** : un **catalogue chez soi, livré le lendemain matin** devant la porte ; **Marcel** (résident, « carve furniture ») fait des
   pièces sur commande, **Colette** (« sew and dye clothes ») les tissus — rideaux, coussins, teinture ; s'ils n'ont pas emménagé, le catalogue suffit.
6. **Rares — les quatre sources** : le **brocanteur du marché** (stock qui tourne chaque semaine, premier arrivé premier servi, l'hôte
   arbitre ; **Aurélien**, « appraise gems », estime) ; le **troc entre joueurs** (objet contre objet, accord des deux) ; les **trophées**
   d'activités (pêche rare, course, quête, park — ne s'achètent pas) ; les **séries de saison** (une saison, puis l'année suivante).
7. **Au premier passage de porte** : **VIDE, sauf un lit dans la chambre et une plante MORTE dans le séjour** (sa réponse, mot pour mot).
8. **Codex** : non — Claude seul.

**Acquis sans objection** : cloisons FINES (pas d'une case : sinon aucune pièce n'est à l'échelle) ; vue en COUPE (le mur du fond se voit sur
sa hauteur, le mur côté rue est coupé) ; toutes les maisons et leurs niveaux dans UNE carte, la maison et l'étage se DÉDUISENT de la position
(noyau §3 et §4 : une position taguée par sa zone, rien de plus sur le réseau) ; l'ambiance suit le monde (soleil par les fenêtres à l'heure
d'`ombres.js`, pluie et neige aux carreaux, lampe allumée dedans = fenêtre allumée dehors, feu dans la cheminée = fumée sur le toit,
`fumee.js`) ; on DORT dans son lit (fini le sommeil à la porte) ; l'onglet Teint et la garde-robe déménagent au dressing ; tout l'état vit
dans le JSON de `ferme_saves` — **aucune migration SQL**.

**Lots, dans l'ordre** : 0 la pièce témoin (Blender, à juger) · 1 la coque de l'étroite (plan, cloisons, portes, escalier, lumière, lit, entrer
et sortir) · 2 le mode déco (poser, tourner, ranger, garde-meuble ; murs, sols, peintures) · 3 catalogue, livraison, Marcel, Colette · 4 la
sonnette et le double des clés · 5 les rares (brocanteur, troc, trophées, saisons) · 6 le dressing · 7 le déménagement et les autres largeurs.

**Pièges prévisibles** : un sprite a un SENS DESSINÉ (face, côté, dos — le côté gauche n'est pas toujours le miroir du droit : une lampe
posée à droite d'un fauteuil) ; l'emprise d'un meuble n'est pas son dessin (la collision a son rectangle de pied, pas la case) ; un meuble
placé = UNE `req` au lâcher, jamais pendant qu'on le traîne (≤ 10 messages/s) ; le tri de dessin d'un meuble haut contre le mur du fond ;
WebKit sur iPad plafonne le nombre de canevas (des centaines de sprites de meubles × coloris : un atlas, pas un canevas par variante).

**Lot 0 — FAIT le 2026-10-16, à juger (`docs/A-JUGER.md`)** : le studio Blender (`tools/blender/studio.py`, `meubles.py`, `rendre_meubles.py`), 21 meubles
et variantes, les murs et sols au canevas (`components/ferme/maisonArt.js`), la pièce témoin (`tools/render-maison.mjs`). Détail : journal du README de la
ferme, 2026-10-16 (suite). **Décidé en l'écrivant, à lui soumettre** : murs latéraux et façade COUPÉS À 35 CM, mur du fond plein (une cloison pleine cache
sa propre porte dans cette projection) ; plus tard, le mur qui cache le joueur se coupe à son tour (quand il passe dans la pièce du fond).
Verdict de Guillaume sur le témoin (2026-10-16) : « Le style me va ».

**Lot 1 — FAIT le 2026-10-16, à juger en jeu** : la zone « home » (`components/ferme/maison.js`, `maisonArt.js`, `drawHomeFrame` dans FermeGame.js),
bancs `verify-maison` (62/62) et `render-maison`. Détail : journal du README de la ferme, 2026-10-16 (soir). **Décidé en l'écrivant, à lui
soumettre** : les faces façon Sims (pleins : le mur du fond de la maison et celui de la pièce où l'on est), les crans 2 et 4 seuls à l'intérieur,
l'aide de porte, pas de carte dedans, l'ampoule nue qui s'allume la nuit dans la pièce occupée. Retouche du même soir, à sa demande (« une vraie idée de profondeur ») : les murs
latéraux évasés et l'ombre au pied des murs — **validés par lui au banc, puis vus en jeu** (RDC à 14 h, étage à 22 h).

**Retours de jeu du 2026-10-17 (nuit) — FAITS, à juger** (journal du README de la ferme) : le cadrage se fait PAR PIÈCE (plan entier : bouton 📐 ou P, le
mode déco le prend aussi ; le cran manuel n'a plus cours chez soi), l'escalier se gravit en ~2,7 s marche par marche et ne se déclenche plus qu'à un geste
dans son sens, le lit n'est à portée que dans sa pièce, la salle de bain passe à 3,0 × 3,4 cases avec fenêtre, miroir et lavabo à hauteur du personnage
(0,85 m), le verre des fenêtres penche comme son cadre.
**Même jour, l'après-midi — FAIT, à juger** : les COTES D'USAGE de la cuisine et des bains se lisent contre le personnage (0,85 m à côté des murs) : plans, évier,
cuisinière, lavabo, toilettes, baignoire ×½ en hauteur (Blender, `meubles.ECHELLE_Z`), fenêtres, miroir, prises, interrupteurs, hotte, étagère abaissés
(`maison.ECHELLE_USAGE`) ; marche ralentie à ×0,75 dans la maison, l'escalier inchangé. Puis, sur son « oui », le séjour, la chambre et les radiateurs à la même
échelle (`maison.ECHELLE_Z_SPRITES` ; tapis, tableau et escalier exceptés ; cheminée à ×0,65). Tout NOUVEAU meuble du catalogue (lot 2b) se rend à ×½ : l'ajouter aux
deux listes (`verify-maison` §12 refuse l'oubli).

**2026-10-18 (suite) — LOT 2b FAIT, à juger** (journal du README de la ferme) : le catalogue au sol de l'entrée, onze articles en trois pages,
commande payée par la caisse, carton livré le lendemain devant la porte, rentré avec son propriétaire, déballé au garde-meuble. Avec : les
appliques murales à la place de l'ampoule pendante, le tuyau du poêle mené au mur, le dormeur dans un lit pivoté qui ferme les yeux. **Prochain : 2c**
(lumières à allumer — lampes, poêle, appliques —, objets de mur, revente).
**2026-10-18 (soir) — LES OMBRES PORTÉES, FAIT, à juger** (journal du README de la ferme) : `ombresMaison.js` — fenêtres le jour, appliques et lampes
la nuit ; les lampes s'allument avec la pièce (l'interrupteur reste au 2c).
**2026-10-18 — LA PERSPECTIVE, FAIT, à juger** (journal du README de la ferme) : coins de façade raccordés, cloisons coupées en volume (arase claire, ombre au
sol), lumière de profondeur (pieds et angles des murs, dégradé par pièce), évasement 0,11 → 0,17 (choisi sur maquette en jeu).

**2026-10-21 — LOT 2c FAIT, à juger** (journal du README de la ferme) : interrupteur par pièce (manuel et gardé ; une pièce jamais touchée
s'allume seule la nuit), lampes à la main, feu de cheminée et de poêle (4 h de jeu, braises), objets de mur (trois tableaux, miroir, horloge ;
toiles Gemini à venir : `refs/lot-gemini/F-tableaux-maison.md`), revente à moitié prix, vitres et fumée vues de la rue.
**2026-10-22 — LOT 2d FAIT, à juger** (journal du README de la ferme) : Colette (page du catalogue quand elle est résidente) — rideaux sur
mesure, teinture des tissus par PASSES Blender (`tools/blender/rendre_teintes.py`), rendue le lendemain en carton ; rideaux qu'on pend et
qu'on TIRE (E), vus de la rue, qui coupent le soleil. **Le lot 2 est fini.** Le lot 3 (catalogue, livraison, Marcel, Colette) est fait pour
le catalogue et Colette ; reste Marcel (pièces sur commande).
**2026-10-22 (suite) — LOT 4 FAIT, à juger** (journal du README de la ferme ; ses neuf réponses, toutes sur la recommandation) : la sonnette
(partout, 30 s, une visite), le double des clés au crochet de l'entrée (trois), s'asseoir (canapé, fauteuil), les gestes d'un invité (lumière,
rideaux, feu ; vérifiés par l'hôte à sa position), Raccompagner. Vu à deux clients. **Prochain selon l'ordre décidé : le lot 5, les rares**
(brocanteur, troc, trophées, séries de saison) — ou Marcel, reste du lot 3.
**Lot 2 — CADRÉ le 2026-10-16 (ses réponses, toutes sur les recommandations), RIEN DE CODÉ** :
1. **Un mode déco**, chez soi seulement (touche ou bouton) : caméra figée, grille légère, un meuble se prend au clic, se tourne, se pose ; une
   palette en bas montre le GARDE-MEUBLE (ce qu'on possède et qui n'est pas posé).
2. **Grille au quart de case** (30 cm) et quatre orientations ; une pose qui bloquerait une porte ou couperait une pièce est REFUSÉE (le
   remplissage de `verify-maison` devient une règle de jeu : toutes les pièces restent atteignables).
3. **Un premier catalogue dans le lot 2** : les meubles déjà rendus et une dizaine de nouveaux (Blender, `tools/blender/meubles.py`).
4. **Papiers, lambris et sols pièce par pièce, payants** (caisse commune), visibles aussitôt.
5. **Le catalogue est un objet CHEZ SOI** (dans l'entrée, E pour le feuilleter) : des pages par pièce, l'aperçu et les coloris ; une édition par saison.
6. **La livraison : des CARTONS devant la porte** le lendemain matin ; dedans, ils sont dans l'entrée, E pour déballer → le garde-meuble.
7. **Dès le lot 2, aussi** : les LUMIÈRES (lampes, poêle, plafonnier : E pour allumer ; la nuit, une pièce allumée allume sa fenêtre vue de la rue) ;
   les TABLEAUX et MIROIRS au mur (une couche d'objets de mur ; tableaux définitifs : Gemini) ; la REVENTE à moitié prix depuis le garde-meuble ;
   les RIDEAUX et TISSUS chez Colette (rideaux aux fenêtres, teinture des tissus).
8. **Prix à l'échelle de la garde-robe** (chapeaux et tenues de 1 200 à 14 000 or) : une plante ≈ un chapeau, un canapé cinq à dix fois plus.
**Découpage proposé (à livrer dans l'ordre, chacun vu en jeu)** : 2a le mode déco, le garde-meuble, les murs et sols payants · 2b le catalogue et
les cartons · 2c lumières, objets de mur, revente · 2d Colette (rideaux, teinture).
**2a FAIT le 2026-10-16 (nuit)** — journal du README de la ferme. Décidé en l'écrivant : l'aimant des murs (le geste reste au quart de case),
les murs du fond tous relevés en mode déco, le panneau en colonne à droite, le menu développeur « Garnir le garde-meuble » en attendant 2b.
**2b fait le 2026-10-18.** **Rien de tout l'état ne demande de migration** : la maison
de chacun (meubles posés, garde-meuble, décor des pièces, cartons) vit dans le JSON de `ferme_saves`, une `req` par geste (jamais pendant un
glisser), l'hôte arbitre l'or. ⚠️ Piège prévisible : « un résolveur qui écrit un champ neuf doit être livré dans le même geste que sa
déclaration et sa migration » (§4) — ici la déclaration et la lecture d'une sauvegarde ancienne (champ absent = maison de départ).


## 7. Chez soi entre joueurs : l'effraction, la police, les invitations (décidé le 2026-10-23, rien de codé)

Verdict de la passe de clôture (« le rôle de la maison ») : « L'important, c'est qu'il y ait un aspect INTERACTIF ENTRE JOUEURS. » Déjà là :
la sonnette, le double des clés, raccompagner (lot 4). À ajouter :
1. **Tenter d'entrer par effraction** : la tentative ALERTE le propriétaire (comme la sonnette, où qu'il soit), et elle peut ÉCHOUER — 90 % de
   chances d'être expulsé de Valley Town par une POLICE qui reste à créer (un chantier à part : qui, où, à quoi elle ressemble).
2. **Inviter** : le propriétaire envoie une invitation aux autres joueurs pour venir visiter sa maison.
3. Les autres pistes de l'audit, NON retenues pour l'instant : un coffre, les trophées de la quête exposés, un repos qui rend de l'énergie.
⚠️ Réseau : chaque geste est une `req` arbitrée par l'hôte (§3) ; l'expulsion est un état (jusqu'à quand), pas une suite de messages.

## 8. Skatepark : des niveaux d'expérience (idée du 2026-10-23, « pour plus tard »)

En jouant le park : « La méca, les figures sont super. » Idée : une expérience qui se gagne en roulant et débloque des figures plus rapides,
plus acrobatiques et plus complexes, ou une vitesse de déplacement plus grande. Rien n'est décidé au-delà : à cadrer avec lui (que débloque
chaque niveau, se perd-elle, est-elle partagée entre montures).

## 9. Les visages : ce qui viendra après les expressions automatiques (ses notes du 2026-10-23, rien de codé)

Les expressions automatiques sont branchées (README ferme, journal du 2026-10-23 « les visages s'animent » ; `components/ferme/expressions.js`).
Ses notes sur la page d'arbitrage, pour la suite :
- **Une roue d'émotes**, « comme sur GeoGuessr » : le joueur choisit lui-même une émotion. ⚠️ Décision structurante : contrairement aux
  expressions automatiques, une émote CHOISIE ne se déduit pas — il faut la diffuser (un champ dans le paquet de position qui part déjà,
  ou un message). À cadrer avec lui (quelles émotes, durée, touche ou bouton, iPad) avant de coder ; CLAUDE.md §3.
- **Les cœurs** (l'expression « amour », déjà dessinée) : « quand on aura ajouté les relations amoureuses dans le jeu ». Aujourd'hui, deux
  joueurs assis côte à côte ont la joie par moments, jamais le cœur.
- **La joie des PNJ selon leur caractère** : « aussi joie, mais pas pour tous ; certains sont un peu nerveux, il faudra pondérer en fonction
  du caractère et du contexte ». Aujourd'hui les PNJ ne font que cligner et s'assoupir.
- **Colère, tristesse, clin d'œil** : dessinés, aucun déclencheur — ils viendront avec les interactions entre personnages.
- **Les cheveux de profil « font casque »** : « la position des cheveux peut changer un peu aussi, à revoir à l'avenir ». Le 2026-10-23, le
  front a seulement été dégagé au-dessus de l'œil (`FRONT_SIDE`, persoHdArt.js) ; la forme des coupes de profil n'a pas changé.

## 10. La danse (idée du 2026-10-24, rien de codé)

> 2026-12-24 : le BAL de la terrasse de la piscine existe (`bainsBal.js`, danses à deux et disco en suivant les flèches). Cette idée-ci, une danse libre choisie partout, reste entière.

Sur la maquette 2 de la marche réaliste (https://claude.ai/artifact/L4mrNwQSKMBGVnNyVK9tEA, ligne « Maquette 2 », feuilles
`img/maquette2-m.png` et `-f.png`), trop agitée pour une marche (« on dirait un pigeon ») : « de face, avec des extras mouvements de bras, ça
fait une super danse, à garder pour en faire une danse ». Ses réglages, par demi-foulée de 4 images (contact, amorti, passage, poussée) :
bassin `[0, 1, 0, −1]` px ; tête `[0, 2, 1, −1]` (elle s'enfonce d'un pixel de plus que le corps) ; balancement du buste `[0, −1, −1, 0]` px
vers la jambe d'appui, la tête `[0, 0, −1, −1]` (une image de retard : elle ballotte) ; de profil, tête `[0, 1, 1, 0]` vers l'avant ; bras en
pendule (épaule ±19°, coude 8 à 22°). À ajouter : des gestes de bras propres à la danse. Se joue sur place (les pieds marchent sans avancer).
Une danse CHOISIE se diffuse comme une émote (§9, la roue d'émotes ; CLAUDE.md §3) : à cadrer avec lui avant de coder.

## 11. Le boulodrome — la pétanque à Valley Town (décidé le 2026-10-25 ; lots 1 à 4 FAITS du 28 octobre au 1er novembre ; reste le lot 5)

Retenu dans une liste d'idées : « la pétanque c'est super, le boulodrome avec une vraie mécanique de jeu et de points. Tour à tour : sans bug et
sans latence, du coup. » Le jeu de soirée par excellence : on joue en parlant, au tour par tour, à deux ou trois, contre ou avec des habitants.
Trente décisions posées sur une page à boutons (https://claude.ai/artifact/6eTgpNk4QnpNX1Q2H67d94) ; il n'y a rien changé et a donné **carte
blanche le 2026-10-28** : toutes les recommandations font foi.

**Décidé** — *le lieu* : derrière l'hôtel de ville (prairie x 84..108, y 37..50, entre l'avenue du nord, la rue x ≈ 81 et `TOWN_HALL` ; le puits
reste au bord), deux pistes, des platanes par prompt Gemini (noyau §2). *La vue* : en ville, pas une scène à part (noyau §0.2) ; ×3 pendant la
partie (un cran ENTIER) ; les boules à l'échelle du poing (3 px d'art ≈ 22 cm, au double de finesse ; le cochonnet la moitié). *La règle* : trois
formats (tête-à-tête, doublette complétée par des habitants, à trois chacun pour soi), 13 points ou 7 au choix, le règlement gardé là où il
change une décision. *Les gestes* : roulette, demi-portée, plombée, tir (le carreau) ; la DONNÉE puis une jauge à un temps ; accroupi pour
pointer, debout pour tirer. *Le terrain* : posé à la main, fixe ; lourd après la pluie, fermé sous la neige ; une guirlande, ouvert la nuit. *Les
habitants* : boulistes à heures fixes, un niveau selon leur caractère, on peut en défier un seul. *L'enjeu* : une prime plafonnée contre les
habitants, rien entre joueurs ; l'ardoise, la gazette, un palmarès ; le concours plus tard. *Le folklore* : la mesure au mètre, Fanny dans sa
boîte à volet, l'aimant pour ramasser, des sons synthétisés. *Le réseau* : ci-dessous.

**Lot 1 FAIT (2026-10-28) : `components/ferme/petanque.js`, pur (n'importe rien), et `tools/verify-petanque.mjs` (80 contrôles, 1,3 s).** La
piste (15 × 4 m, deux reliefs posés à la main dans `PISTES`, que le lot 2 dessinera depuis les mêmes nombres), le vol, l'atterrissage, le
roulé sur le relief, les chocs au fer (3D) et à terre, le carreau ; la règle entière (le but, l'ordre de jeu, la boule et le but morts, le
comptage, Fanny, les trois formats) ; l'arbitre (`verifier`) ; les aides (`arretPlat`, `donneePour`, `jauge`). Ce qu'il en disait au lot 1 (avant le couloir ci-dessous), mesuré contre
un joueur simulé qui lâche à ±20 / 35 / 60 ms de la marque (habile, moyen, débutant) : sur le plat, la roulette est le geste sûr (28 / 35 /
48 cm du but) ; sur la piste du platane, la plombée le devient (37 / 46 / 61 cm contre 63 / 63 / 69) ; au tir, 81 / 56 / 30 % au fer, un
carreau sur six pour le moyen. **Rien à l'écran, aucun réseau, aucun habitant** ; rien n'importe ce fichier.

**Ce qui s'écarte de la page, et pourquoi** :
1. **La physique prend le rayon du DESSIN** (`BOULE_R` 11 cm, pas 3,75) : sinon deux boules qui se touchent à l'écran se recouvriraient.
   Conséquence : si le lot 2 change la taille en la regardant, relancer `verify-petanque` §9 et retoucher `kL`/`kA`.
2. **Le but sorti** : mène nulle si plusieurs camps ont encore des boules en main, mais un camp SEUL à en avoir marque ce qu'il lui reste (le
   règlement) — sinon on sortirait le but pour annuler une mène perdue.
3. **Le but se pose à 80 cm des côtés et 1,5 m du fond** (règlement : 50 cm et 1 m) : avec des boules trois fois trop grosses, il sortait au
   premier contact. Il freine aussi cinq à six fois plus vite qu'une boule.
4. **`lourd` (la pluie) est lu par l'hôte au lancer du but** et vaut pour la mène : aucun message de plus, mais il est dans l'état.
5. **Les durées** (estimées : 8 s de visée par lancer, la simulation, 25 s par mène) : tête-à-tête en 13 **≈ 25 min** (la page disait 15 à 20),
   en 7 ≈ 14 min ; doublette en 13 ≈ 40 min ; **à trois en 13 ≈ 46 min** (27 mènes : deux boules chacun) — **recommandé : 7 par défaut à trois**
   (à lui confirmer au lot 3).

**À voir en jouant** : en doublette, le but sort encore dans 29 % des mènes, parce que le joueur simulé tire une fois sur deux sans regarder si
le but est derrière sa cible. **Les habitants (lot 4) devront lire leur ligne de tir.** Le tête-à-tête est à 10 %.

**Réseau (§3), tel que le lot 3 l'écrira** (et l'en-tête de `petanque.js` le dit) : UNE `req` par lancer `{ coup, geste, donnee (mm), err (‰),
lourd }`, l'hôte la passe à `verifier` puis `jouer`, et UN `apply` rediffuse l'entrée ET l'état qui en sort. Chaque client anime le lancer
(`preparer`, `simPas`), puis adopte l'état de l'hôte, après avoir comparé son `empreinte` (un `console.warn` si elles diffèrent). Le lanceur
n'attend pas. `coup` écarte la seconde de deux demandes parallèles. L'état (entiers en mm, JSON) va dans `shared` et survit à un changement d'hôte
(banc §8 : une partie recopiée en JSON entre chaque lancer, ou rejouée depuis son seul journal, finit à l'identique). La visée ne voyage pas ;
la posture passe dans le paquet de position qui part déjà.

**Lot 2 — le terrain dans la ville : ses 17 verdicts du 2026-10-29** (https://claude.ai/artifact/3g7QNUgG7z7scwZdNMkXXz, base `verdicts/<id>`).
Il a ajouté : **« je veux une qualité graphique bluffante »**. **Mesuré** (le vrai monde, `generateTownWorld`, et deux captures en jeu,
`refs/lot-gemini/captures/cap-vt-13…`, `cap-vt-14…`) : la prairie est libre de x 83 à 121 et de y 36 à 48 ; le puits (86, 39), cinq massifs
(91-93, 41-45), deux arbres (86 et 92, 37) ; **le toit de la mairie déborde au-dessus de la prairie jusqu'à y ≈ 46,5 pour x 87..98**.
**Décidé** : deux pistes d'EST EN OUEST dans la moitié est (la hauteur de l'arc se lit vers le haut de l'écran, la longueur vers la droite) ;
le puits, les massifs et les deux arbres de l'ouest restent (le jardin de l'entrée) ; au nord « la piste du platane » (relief `b`, les
racines), au sud « la piste de la mairie » (relief `a`, ex-« du puits ») ; sol OCRE (sable stabilisé), relief DISCRET — sa note : « discret
sauf quand il y a des lancers longs et forts par exemple ; pas systématique » ; madriers bas qu'on enjambe, une bande d'herbe entre les
pistes ; **les arbres : une essence DÉJÀ DANS LE JEU** (ni platane par le code, ni Gemini — le prompt du platane reste dans
`refs/lot-gemini/B-arbres.md` pour la famille B), plantés comme le plan A (quatre au nord, un au bout est, jamais au sud) ; bancs de
planches au nord, entre les arbres, face aux pistes ; **pas de buvette pour l'instant** (l'ardoise du lot 5 cherchera une autre place) ;
une guirlande en zigzag la nuit ; on marche librement sur les pistes — sa note : « pendant la partie, on aura une vue agrandie de la
partie ; peut-être un fondu enchaîné ? » (lot 3) ; **à trois, 7 points par défaut** — sa note, qui vaut pour tout le boulodrome :
« meilleur choix jouabilité (jeu pour tous âges mais réaliste et beau, comme le skatepark qui est plaisant et simple à employer) ».

**Lot 2 FAIT le 2026-10-29 (README ferme, journal du jour ; à juger en jeu, `docs/A-JUGER.md`)** : `boulodrome.js` (pur : l'emprise
x 101..113,7 × y 39..46,6, le repère des pistes `pisteVersMonde`, ce qu'est chaque pixel `bouloAt`, le relief local `reliefLocal`) ;
`boulodromeArt.js` (le sable éclairé depuis la physique, les madriers, le banc de planches, le mât, la guirlande) ; une passe finale sans
tirage dans `generateTownWorld` (`tw.boulo`, tout ou rien) ; l'essence (érable) et la taille (grand, si la place le permet — ils sont
« adultes » : la clôture au nord de l'avenue est sous leur couronne) ; la neige et la pluie au pixel (`CL.SAND`) ; le plan ; `render-boulodrome`.
Les bancs sont des `bench` de la ville (`boulo: 1`) : on s'y assoit, les habitants et les pigeons s'en servent. **Pour le lot 3** : `pisteVersMonde`
place une boule ; la face du madrier du nord recouvre la première rangée de sable (une boule arrêtée contre lui y est dessinée par-dessus).
**Sa note « pas systématique », TRANCHÉE le 2026-10-29** (« une roulette sur deux passe sans être déviée », son accord) : au lot 1, la
roulette était déviée de plus de 15 cm (pointer à 6, 8, 10 m, 14 lignes) dans 71 / 100 / 100 % des lancers sur la piste du platane — sa pente
de 0,8 % allongeait ou raccourcissait CHAQUE roulette, et ses deux reliefs couvraient toute la largeur. La moitié de pente prévue n'y
suffisait pas (encore 100 % à 8 et 10 m) : **un quart de pente (0,2 %) et un couloir propre de 65 cm** entre les racines (x 0,75, r 0,65,
h 3,5 cm) et le creux (x 3,05, r 0,7) → **29 / 50 / 50 %**. La piste de la mairie, moitié de pente (0,3 %) : 57 / 64 / 57 % (son ornière est
faite pour être suivie ; à 10 m, la pente seule en déviait 93 %). La plombée reste peu déviée (0 à 43 %). `verify-petanque` (83/83) tient
ces seuils, et que le couloir soit la meilleure ligne pour la roulette, la plombée celle qui passe le relief. Le dessin a suivi seul ; les
racines se déduisent désormais de la bosse.

**Lot 3 — jouer : 15 décisions de forme posées le 2026-10-29** (https://claude.ai/artifact/TJ9wMuSQqTQfrzqMiuS1YX, base `verdicts/<id>`,
`meta/fin` ; maquettes sur le vrai sable). Le premier tour avait réglé la partie en ville, le ×3, les gestes, la donnée puis la jauge, les
postures et le réseau ; la page demande : ouvrir une partie (E au cercle), qui commence (une pièce), le départ d'un joueur (pause 10 min),
**jouer seul en attendant le lot 4** (une partie d'entraînement — sans elle, il ne pourrait pas l'essayer sans ami connecté), le fondu
enchaîné vers ×3, qui voit l'agrandi, les places des joueurs, les commandes, le guide de visée (arc + roulé sur le plat + boule fantôme ;
le relief reste à lire), la jauge au-dessus du joueur, la bande de couleur des boules, le cochonnet orange, l'ardoise et l'anneau du point,
la fin de mène sur le terrain, la revanche. Recommandations cochées ; rien n'est codé du lot 3.

**Lot 3 FAIT le 2026-10-31** (sa page n'a reçu aucun verdict : les 15 recommandations font foi). `bouloJeu.js` (pur : sessions, placement,
guide, ardoise, pause), `bouloJeuArt.js` (boules d'acier à bande rouge/bleu/or, cochonnet orange, guide, jauge, anneau du point, « +n »,
au pixel d'écran), `BouloHud.js` (ouvrir, salle, ardoise, gestes, revanche, abandon), `A.drawBouloPose` (accroupi / debout, le bras qui
balance), le mode `solo` de `petanque.js` (l'entraînement). Réseau : une requête par geste, un `apply` (session + entrée du lancer +
empreinte) ; la posture dans le paquet de position (`bp`) ; aucune migration. Bancs : `verify-boulo-jeu` 32/32 (dont 600+ lancers animés à
60 i/s qui concluent l'état de l'hôte au bit près), `render-boulo-jeu`, `verify-petanque` 83/83. Vu en jeu (harnais) : entraînement ; à
deux, salle, invitation, tours, pause et reprise, fin 7-6, revanche, abandon ; aucune erreur, aucun écart d'empreinte.
**Pas fait / pas vu** (repris le 2026-11-01 : au doigt, un premier toucher pose la donnée et un second la valide ; le spectateur assis sur un
banc a son ardoise et le cadre ×3 ; la nuit, la pluie — `lourd` lu à 3 — et la fermeture sous la neige vues au harnais) : le
fondu enchaîné pas jugé à l'œil ; le bras du geste est fin à ×2 ; un vrai iPad ; une partie entière jouée à la main (fin testée à 6-6).
**Le lâcher refait le 2026-11-01, sur son premier essai** (« on comprend pas quand lancer, il faudrait un timing parfait ») : la jauge au-dessus
de la tête était CACHÉE sous son nom (cote de tête en dur, d'avant le trait simple) et ne disait pas ce que l'aiguille changeait. Elle n'existe
plus : pendant le lâcher, le guide montre le VRAI point de chute de l'instant sur son RAIL (de « trop court » à « trop long », l'anneau doré au
milieu), l'arc et la boule fantôme le suivent ; on lâche quand il passe dans l'anneau ; un mot suit (« Pile ! », « Bien », « Court »/« Long »,
« Trop… »). Difficulté inchangée (périodes et `kL`/`kA` du banc §9, bots intacts) : on voit ce qu'on joue. `verify-boulo-jeu` 34/34 (le
guide du lâcher ne ment pas : 0,0 mm de la chute simulée). À juger en jeu : la vitesse du point (inchangée), la lisibilité du rail à ×3.

**Lot 4 — les habitants boulistes : ses 19 verdicts du 2026-11-01** (https://claude.ai/artifact/FjZkm6oWF1bGbDZs8vDRgd, base
`verdicts/<id>`, `meta/fin` ; rien n'est codé). Le premier tour avait dit : boulistes à heures fixes, un niveau selon leur caractère, on en
défie un seul, la doublette complétée, une prime plafonnée, rien entre joueurs. **Écart à ma recommandation** : le club n'est PAS fait
d'habitants du roster, ce sont **trois personnages NEUFS, des retraités de la ville** — le point « lesquels » (pensé pour le roster :
Gustave, Honoré, Sidonie) tombe ; noms, allure, anciens métiers et caractères sont À POSER avec lui au début du lot 4 (piste : ils habitent
les maisons de ville qui ne sont à personne, `TOWN_TOWNHOUSES`). **Décidé** : présents chaque jour de 14 h à 22 h de jeu (un jour = 16 min
réelles : l'heure ne fixe que l'ARRIVÉE ; ils finissent la partie commencée ; pas sous la neige, oui sous la pluie) ; E près d'un bouliste
libre, « Une partie ? » (en partie, il finit la sienne) ; tête-à-tête, et doublette complétée jusqu'à deux contre deux (seul : toi et un
habitant contre deux ; à deux : ensemble contre deux, ou chacun avec un habitant) — pas de « à trois » complété ; le partenaire joue à son
idée ; le club n'occupe qu'une piste ; une adresse FIXE par personne (fort, moyen, débutant) — **sa note : « le fort ne doit pas être
invincible, attention »** (à mesurer au banc : un joueur plausible moyen doit lui prendre des parties) ; une vraie tête (pointer ou tirer
selon le jeu, la ligne de tir lue — pas de tir quand le but est juste derrière —, le relief lu selon le niveau) ; 3 à 6 s avant de lancer ;
on ne voit pas sa visée (sa posture suffit) ; sans joueur, deux jouent une vraie partie (lancée par l'hôte, un message par boule, seulement
quand un joueur est en ville) et le troisième attend sur le banc, libre pour un défi ; s'asseoir sur un banc du boulodrome cadre la partie à
×3 ; des répliques rares, aux moments forts — **sa note : « ajoute de nouvelles répliques comiques, et même en anglais, avec des expressions
du sud de la France »** ; un joueur parti : la pause de dix minutes du lot 3 ; la prime 100 / 200 / 400 or selon l'adversaire (en doublette,
celle du plus fort des deux battus), la première victoire contre chacun chaque jour (heure de Paris), rien à perdre ; chacun retient ton
bilan contre lui et le dit quand tu le défies (sauvegarde de la ferme, aucune manipulation Supabase).

**Lot 4 FAIT le 2026-11-01** (README ferme, journal du jour ; à juger : `docs/A-JUGER.md`). **Le casting, tranché par moi** (« surprends-moi ») :
FERNAND, l'ancien géomètre du cadastre (le fort, ±26 ms, il lit le relief et tire, bougon), MIREILLE, l'institutrice (la moyenne, ±38 ms,
elle compte les points), TOINOU, l'ancien pêcheur du lac (le débutant, ±60 ms, il applaudit les beaux coups) ; ils habitent la ville et
arrivent par le jardin de la mairie. `bouloBot.js` (la tête, pure et déterministe : la posture de celui qui réfléchit se déduit partout),
`boulistes.js` (le club, l'horaire, la prime, le bilan, les répliques), la doublette dans `bouloJeu.js` (`dbl`, `equipes`, le lanceur
désigné qui alterne), le bloc « LE BOULODROME, LOT 4 » de FermeGame.js, le panneau du défi et le spectateur dans `BouloHud.js`.
`verify-boulo-bot` 49/49 (la mesure comprise). Le fort contre un joueur plausible moyen : 25 % pour le joueur (sa note : pas invincible), 48 % pour un habile.
**La part sonore du lot 5 aussi** (`sonBoules.js`, sans effet visuel : la règle « un changement visuel par livraison » tient) : la chute,
le clac de l'acier, le toc du buis, le carreau, le roulé — joués sur les événements datés de la simulation. **La mesure aussi** (2026-11-01 : le mètre sort quand le point se joue à moins de 3 cm, 7 %
des boules ; le ruban, le boîtier, une ardoise de cotes). Reste du lot 5 : Fanny, l'aimant, la gazette, l'ardoise du palmarès.
**Pas fait** : la nuit et la pluie avec le club vues au harnais seulement ; aucune partie entière jouée à la main contre Fernand ; les boulistes ne vont
nulle part ailleurs en ville (ni marché, ni café) ; pas de son (lot 5).

**Lots suivants (un changement visuel par livraison, noyau §2)** : (3) jouer à deux (visée, jauge, ×3 — sa note : « une vue agrandie de la partie, peut-être un fondu enchaîné » —, gestes en 32 × 48,
réseau) ; (4) les habitants boulistes et leur bot ; (5) la mesure, Fanny, l'aimant, les sons, la gazette, l'ardoise.

**Pièges prévisibles** : la carte se regénère depuis sa graine — poser l'emprise sans AUCUN tirage de plus, et l'interdit de placement des deux
côtés (noyau §4) ; une proportion n'est pas une dimension (boule, main, piste se jugent ensemble, sur l'écran) ; tout ce qui touche une position
reste en `+ − × ÷` et `sqrt` (`verify-petanque` §1 le lit) ; un gain d'or rejouable à volonté est un robinet.

## 12. Les personnages au TRAIT SIMPLE — BRANCHÉ le 2026-10-31, style par défaut (dit les 2026-10-29 et 30, jugé le 31)

Ses phrases : « on reviendra ensuite sur le niveau de détail des persos qui ressemblent à des jouets ; on cherchera un moyen de toggle on and
off les anciens graphismes » (2026-10-29) ; « le graphisme actuel s'écarte trop du style simple des anciens dessins originaux. Même si on veut
améliorer le nbre de pixels […], il faudrait garder au maximum la simplicité formelle » (2026-10-30).

**Ses verdicts (2026-10-31, page https://claude.ai/artifact/LQZXwr6nSchVo53dHS7ccP, collection `verdicts`)** : la colonne **Habit**, puis,
la page lui ayant mal expliqué que « Habit » = « Visage » + les signes de vêtement : « on détaille au mieux pour que les habits soient
beaux ». Marche à **huit images**, **tout le monde** (joueurs et habitants) — points non touchés, donc ma recommandation. L'interrupteur va
au **menu dev** et non dans ⚙️ : « le plus important est que le changement se fasse pour tout le monde sur toute la session ».

**Fait** :
- `drawCharFrame` (fermeArt.js) sait se peindre à ×2 (`fine` : son `P` double les rectangles) au DEMI-PAS (`step`, `bob` à 0,5) — la marche
  à huit images (`PERSO_SIMPLE_WALK`) — et y pose les **signes du vêtement** (`paintHabitFine`, persoSimpleArt.js) APRÈS les costumes et
  AVANT la garde-robe : col en V (ses pointes viennent du liseré de l'épaule), boutons, ceinture de cuir à boucle de laiton, poignets,
  poches, languettes et brides des souliers ; la robe : taille, nœud et boutons du dos, ourlet en liseré ; la salopette de Greg (boutons de
  métal, poche, revers roulés), la casquette (bouton, coutures), le carreau buffalo de Tristan au pixel fin, le tablier d'Ingrid (cordon,
  poche), le manteau de Carla (col en V à revers, boucle, fente), le gilet des ouvriers. Règles : aucune couleur inventée (±30 du vêtement,
  le cuir des souliers, un pixel de laiton ou de métal), des traits jamais des volumes, aucun pixel hors de la silhouette (banc).
- `persoSimpleArt.js` retouche ensuite l'image fine : coins arrondis (Scale2x « contre le vide », écrit au pixel fin), liserés, visage
  d'encre et ses onze expressions, semelles. Feuille : `makeCharSimple` (fermeArt.js), au gabarit `__hdK = 2` — 9 images de marche, 4 de
  poses, `__simple` (`drawPoseHD` ne lui pose pas de contour).
- Le style est un **état partagé** (`sharedRef.persoStyle` : "simple" par défaut, "detaille", "ancien") : menu dev → « Personnages (pour
  tous les joueurs) », requête `devPersoStyle`, l'hôte pose, persiste, diffuse dans `p.state`, le dit au chat ; l'arrivant le reçoit dans
  l'instantané. Aucune migration (un champ du JSON de la sauvegarde). L'ancien « ✨ Personnages fins » de ⚙️ (par appareil) est retiré.
- Bancs : `verify-perso-simple` (10/10 : le mode fin aux pas entiers = l'ancien ×2 au pixel près pour 88 tenues ; « net » = Scale2x ; aucun
  signe hors silhouette ; la feuille ; la marche), `render-perso-simple` (+ `perso-simple-habits.png`), `STYLE=simple render-poses-hd`.
  Vu en jeu le 2026-10-31 (harnais `audit-tmp`, `audit-duo`) : les trois styles basculent chez les deux joueurs dans les deux sens, l'arrivant
  reçoit le style, la ligne de chat, les habitants en costume, la nuit.

**Pas fait** : les expressions de profil (seuls l'œil ouvert et fermé) ; les mains jointes au repos (le détaillé les a, le simple non) ;
le bras des riders redessiné le long de l'os (ils recopient le bras par cases, comme l'ancien) ; les vêtements de la Maison Garfield
gardent leur drapé à quatre tons du 2026-10-21 (plus modelés que le reste : à reprendre au trait simple si ça détonne en jeu) ; Léo, Froufrou,
l'apiculteur et le vandale n'ont pas de signes neufs ; pas vu sous la pluie ni au cran 3 sur une capture du jeu (le cran 3 sur une capture
fixe : `perso-simple-ecran-*`). ⚠️ Écarté : le Scale2x complet (il arrondit aussi les frontières intérieures et fait bouder toutes les bouches).

**2026-11-21 — « SOIGNÉ » (niveau 4)** (« on va améliorer le look des personnages, sans le rendre trop détaillé ; c'est toujours simple ») :
la frange de côté (de face : ~40 % du front sur une rangée, ~18 % sur la suivante ; de profil : une mèche sur la tempe) et les bras
détachés du buste (un trait du vêtement à −30, de l'aisselle au poignet, seulement là où manche et buste sont du même ton). `soigneFine`
(persoSimpleArt.js), le côté par `persoSweep`. Ajout désactivable LOCAL (`AJOUTS.persoSoigne` → `PERSO_SOIGNE.on`), pas un quatrième
style partagé : une ferme qui a sauvegardé « simple » n'aurait rien vu changer. Écartés sur planche : les sourcils (l'air sévère), une
mèche au sommet (une forme de plus). Vu en jeu au cran 3 (face, profil en marche, bascule en direct) ; pas vu à deux ni sur iPad.
Le même jour : les vêtements de Garfield en deux tons au trait simple (`flatRamp`, `AJOUTS.wardrobeFlat` — le « pas fait » ci-dessus est
donc levé pour eux), et la buée du souffle par temps froid (`buee.js`, `AJOUTS.breath`).

## 13. Le réseau : jouer « à l'instant », sans se soucier des messages (proposé le 2026-11-01 — « pour plus tard », rien de codé)

Sa demande : « un meilleur rendu multijoueur instant, et ne pas avoir à se soucier de limite de messages » (gênes citées : la latence des
actions, les saccades, le quota). **Mesuré le 2026-11-01** (`app/audit-duo`, Supabase local, 20 résidents, deux joueurs qui marchent à la
ferme) : l'hôte émet **8,5 messages/s** (les résidents en font 6,9 : `residentPaths` 3,8, `residentStops` 3,05), l'invité 0,9 ; le
plafond client est de 10/s (`eventsPerSecond`) — on est au bord des messages jetés. Coût : ≈ 67 000 messages facturés par heure à deux
(chaque envoi compte une fois, plus une fois par destinataire), soit **≈ 30 h de ferme à deux par mois sur les 2 M gratuits, ≈ 18 h à
trois**. Immobiles : 3,9 messages/s. La ville n'est pas mesurée. **Vérifié** (docs Supabase) : Realtime est un réseau mondial, chacun se
branche au nœud le plus proche et les messages prennent la dorsale — la région du projet compte pour la base, pas pour les messages ; **le projet Supabase d'Arcardi est à SINGAPOUR** (sa réponse du 2026-11-01) : la base (sauvegardes, salons) est près de ses amis
d'Océanie et d'Asie de l'Est, à ~170 ms de l'Europe — à compter dans le chargement d'une ferme, pas dans les messages du jeu ; le
gratuit plafonne aussi à 100 messages/s pour tout le projet (au-delà, Supabase déconnecte). Relais TURN de Cloudflare : 1 000 Go gratuits,
puis 0,05 $/Go — facturable, donc hors du plan de base (noyau §0.3).
**La piste proposée : une liaison directe entre joueurs (WebRTC, canaux de données), Supabase gardé pour se trouver, les salons, les
sauvegardes et le REPLI** quand la liaison directe échoue (4G, réseaux d'entreprise). Messages directs gratuits, sans plafond ; un seul canal
FIABLE ET ORDONNÉ (la même sémantique qu'aujourd'hui : un `req` ne doit jamais doubler le `pos` qui a rapproché le joueur — l'hôte mesure la
proximité sur ce `pos`). Un module posé là où le canal est déjà enveloppé (`ch.send`, FermeGame.js, « Zip 364 — INSTRUMENTATION ») : les
~96 envois du jeu ne changent pas. Signalisation sans « trickle » (une offre et une réponse complètes : deux messages par liaison).
⚠️ Les pièges vus à l'étude, à régler AVANT d'écrire : (1) l'instantané part par Supabase pendant que la liaison directe s'ouvre — un `apply`
direct arrivé AVANT lui serait écrasé : l'émetteur ne passe en direct qu'après un repère `p2pGo` envoyé par Supabase, et le récepteur
retient les messages directs de cet émetteur jusqu'à ce repère (l'ordre d'un même émetteur est garanti sur chaque chemin, pas entre les
deux) ; (2) un émetteur ne passe en direct que si TOUS ses pairs le sont (les messages Supabase ne disent pas qui les envoie : pas de
dédoublonnage possible sans enveloppe) ; (3) un retour vers Supabase (liaison perdue, nouvel arrivant) se paie d'un instantané redemandé ;
(4) les gros messages (l'instantané) se découpent en morceaux de 16 Ko sur le canal direct ; (5) l'adresse IP de chacun est visible des autres.
**Ordre proposé** : R0 mesurer (un écran « Liaison » au menu dev : l'aller-retour réel par Supabase, la liaison directe tentée, son type et
son aller-retour — à faire jouer à un ami d'Océanie et sur un téléphone en 4G) ; R1 le transport direct + repli ; R2 lever les freins une
fois les messages gratuits (positions de 8 à 20 /s, tampon d'affichage plus court, résidents de 1,3 à 4 /s) ; R3 l'instantané : les gestes
de l'invité affichés tout de suite puis confirmés ou défaits par l'hôte (certains le sont déjà : neige, blessure), et l'hôte choisi au
centre (deux amis en Océanie et lui en Europe : l'hôte en Océanie). **Plan B** si le direct échoue souvent : regrouper les envois de l'hôte
en un message par battement (de 8,5 à ≈ 4 /s, plus de messages jetés) — `components/ferme/SECURITE.md` §5 le décrivait déjà.

## 14. La grande quête de l'étoile (les astéroïdes) : la rejouer pour voir comment elle tourne (dit le 2026-11-01 ; AUDIT EN JEU FAIT LE 2026-11-07)

➡️ **Rejouée de bout en bout le 2026-11-07 : 35 constats, dont 3 BLOQUANTS (la quête ne peut pas se finir sans menu dev), dans
`docs/AUDIT-QUETE-2026-11.md`.** Verdicts rendus le soir même : les 21 « corriger » sont faits (les trois bloquants rejoués en jeu) ;
reste à concevoir avec Guillaume LA FIN (baptême à trois noms, contestation et orage, foule à l'inauguration, départ : G9-G11), et le
navire « magnifique » (M14) — voir le tableau en tête de l'audit.

Sa phrase : « on retravaillera aussi la grande quête des astéroïdes pour vérifier comment elle tourne. » Point de départ :
`components/ferme/QUETE.md` (l'AUTORITÉ du 2026-09-13 bis, D1–D15, et « ce qui reste codé mais n'a pas été vu en jeu ») ;
`verify-quete`, `render-etoile`, `render-navire`.

## 15. LES SERVICES — des missions de quartier façon GTA, sans violence (LOTS 1 ET 2 FAITS le 2026-11-22 — à jouer ; lot 3 pas commencé)

Sa phrase : « inspire-toi des missions mineures dans des jeux GTA (sans violence) : aider untel à faire ceci ou cela, apporter quelque
chose à quelqu'un pour obtenir un contact, etc. » C'est le chantier « les commissions » du §0 (point 4), pris par le bout du récit :
**d'abord un fil de missions uniques qui présente des gens et ouvre des CONTACTS ; ensuite (lot 2) les demandes qui reviennent** — ce
que le §0 appelait « une raison de jouer ensemble chaque soir ».

**Décisions prises en autonomie (à confirmer ou retourner)** :
1. **Partagées, pas individuelles** : une mission acceptée par l'un se fait à deux (l'un livre, l'autre aussi) ; la paie va à la caisse
   commune (l'argent l'est déjà) ; les contacts sont ceux de la ferme. ⚠️ Jamais une serrure à deux (QUETE §17) : à deux, c'est PLUS
   VITE ou plus drôle, jamais obligatoire.
2. **Les donneurs du lot 1 sont les trois boulistes** (Mireille, Fernand, Toinou) : présents chaque jour de 14 h à 22 h au boulodrome,
   une adresse fixe, une vie qui donne ses raisons (« une raison de PNJ se tire de ce qu'il fait déjà »). Leur panneau (E : défier)
   gagne une rubrique « service » ; une petite lettre au-dessus de la tête dit qu'ils ont quelque chose à demander.
3. **Le fil du lot 1, trois missions de trois genres, chaque fin ouvre le contact suivant** :
   - **Mireille — « L'affiche du tournoi »** (COURSIER, deux lieux) : le club organise un tournoi ; coller une affiche au tableau des
     nouvelles de la place, une autre à la gare de la ferme. Les affiches RESTENT au mur (le monde garde la trace). Paie ; Mireille
     parle de toi à Fernand.
   - **Fernand — « La borne de 1987 »** (TROUVER, à la ferme) : l'ancien géomètre a planté une borne de granit au bord de la rivière
     de ta ferme ; la mairie veut vérifier le cadastre. Trouver la borne sous l'herbe (décrite par un repère, pas une flèche au mètre),
     la DÉGAGER à la pelle (à deux, deux fois plus vite), relever son numéro, le lui rapporter. La borne reste dégagée. Paie ; Fernand
     te présente à Toinou.
   - **Toinou — « La soupe du vendredi »** (LIVRER) : ses genoux ne le portent plus jusqu'au lac ; deux poissons de ta rivière, pour la
     soupe qu'il faisait avec sa femme. Paie ; il te confie SON COIN (lot 2 : un effet de pêche réel — rien n'est promis à l'écran
     avant qu'il existe).
4. **Ce qui se voit** : une lettre au-dessus du donneur ; un bandeau « service » sous la liste « À faire » (l'objectif, en une ligne,
   avec un compte) ; sur la carte ouverte, le lieu suivant marqué ; à chaque fin, un toast « contact : … ».
5. **Réseau** : l'état est PARTAGÉ (`services` dans l'état de l'hôte, dans la sauvegarde JSON — aucune migration), une requête par
   geste (`req` « service »), l'hôte arbitre par un résolveur PUR (`services.js`, patron `quete.js`), le résultat part dans l'`apply`
   et dans `p.state`. Aucun message périodique.

**Lot 1 : FAIT** (journal du README de la ferme, 2026-11-22 suite) — tel que décrit ci-dessus, vu en jeu seul et à deux.
**Lot 2 : FAIT le 2026-11-22** (sa demande : « inventif, pas bavard, simple, beau ; des cadeaux, un peu d'or ») — dialogues d'une ou deux
phrases, un CADEAU par mission (une décoration du catalogue) et un peu d'or, trois missions au geste unique : les lampions (qui
s'allument ensuite chaque soir), les jalons, la bouteille à la mer (journal du README de la ferme, 2026-11-22 fin).
**Lot 3 (pas commencé)** : les demandes qui reviennent, par contact (Toinou certains soirs, Fernand quand la mairie mesure…) ; l'effet
du coin de Toinou ; d'autres donneurs (Tristan à la scierie, Colette, Carla et Léo) ; la page « carnet » des contacts.

---

## 16. MIEUX TRAVAILLER ENSEMBLE — ce qui démultiplierait Claude (relecture des sessions du 2026-12-21 ; la planche photo est FAITE le 2026-12-25, le reste proposé)

Guillaume a demandé « ce qui pourrait faire exploser ton efficacité », pas ce qui ralentit. Conclusions tirées des transcriptions
(295 sessions Arcardi). **La réflexion continue** : compléter cette section avec lui, et ne lancer un levier qu'à son accord.

**Le 2026-12-25, passe d'optimisation (son « allons-y »)** : le levier 2 est fait (`tools/tournee.mjs`), avec la fiche de chantier, le dossier de références
(l'idée d'un ami à lui) et l'œil neuf ; tout est dans `docs/METHODE.md`. Le levier 1 attend le prochain réglage de SENSATION : ses derniers retours portaient
sur des défauts visibles, pas sur des réglages.

1. **L'atelier de réglage.** Des curseurs dans le menu dev, un bouton avant/après, « copier mes réglages » :
   il règle en jouant, Claude fixe les valeurs dans le code. Pourquoi : au moins six messages le 2026-10-24 sur la seule marche ;
   plusieurs sur la vitesse des escaliers et les gerbes de patin. Existant : les interrupteurs `AJOUTS` de `FermeGame.js`, aucun
   curseur dans la ferme. Premier lot : bras, tête et cadence de la marche ; escaliers ; gerbes. Pièges : un réglage visuel n'entre
   pas dans la collision ; une vitesse changée ne doit pas désynchroniser une partie à deux ; un dessin en cache est à régénérer.
2. **La planche photo en une commande — FAITE.** Les mêmes lieux de jour, de nuit, sous la pluie et sous la neige, avant et après un
   changement, sur UNE image. Pourquoi : environ 4 200 captures ou zooms, presque toujours un par un. Existant : `tools/cdp.mjs`
   (Chrome sans fenêtre) et `__scene`, `__setHour` de `app/audit-tmp`.
3. **Partir d'une image forte.** Pour un grand décor, 3 ou 4 directions en images avant de coder, et une planche de ce qu'il a validé
   comme référence de goût. Pourquoi : l'hôtel de ville et le tribunal, qu'il a trouvés réussis, viennent d'images Gemini intégrées
   ensuite. Inchangé : c'est lui qui lance Gemini (`CLAUDE.md` §2).
4. **La demande qui marche le mieux** : un objectif, une image ou un exemple, ce qui ne doit pas changer, puis de l'autonomie jusqu'au
   bout (les ajouts des 21 et 22 novembre).

Le volet « outils de prof » (factures, « Mes comptes », StudioCards) est dans `~/Documents/Facturations/CLAUDE.md`.

---

## 17. Un jeu d'horreur « type From » (IDÉE de Guillaume, 2026-12-22 — pas commencé, rien de décidé d'autre)

- **Décidé** : ce sera **un jeu à part**, pas une nuit de Valley Town.
- **Pas tout de suite** : attendre qu'il en reparle. Alors : ses questions d'abord (l'ambiance, à combien, la durée d'une partie), rien de codé avant.

## 18. LA CARTE BLANCHE GRAPHIQUE SUR LA FERME (annoncée par Guillaume le 2026-12-24, « dans quelques jours » — des pistes, rien de codé)

> « On redessinera certains éléments de valley farm avec blender ou sans […] je voudrais […] que je sois choqué par la qualité des améliorations et des
> ajouts. Je te laisserai alors carte blanche dans quelques jours. Mais on peut déjà réfléchir généralement. » Attendre son feu vert pour coder.

- **Pourquoi la ferme** : c'est la première image d'une partie, et l'audit la place un cran sous la ville (G-01 de `docs/AUDIT-2026-12.md`).
- **La méthode est prouvée** par la piscine : un modèle Blender, un rendu par cran de zoom, la neige, la pluie et la nuit calculées. Redresser une
  fenêtre, c'est relancer le rendu ; un même modèle donne tous ses états (chantier, niveaux, saisons).
- **Proposition : une scène entière d'abord, la cour** (maison, puits, étal, bac de vente, moulin, clôtures, sol), et non un objet à la fois : un seul objet
  neuf fait paraître les autres vieux. Avant et après au même cadrage, puis le reste de la ferme.
- **Ce qui ferait le choc** : une maison qui se transforme vraiment à chaque niveau, avec des pièces éclairées selon qui est dedans ; un moulin dont les ailes suivent
  le vent de la météo ; une herbe et des cultures qui plient au passage ; l'aube et le soir qui rasent la cour (ombres longues, brume du matin) ;
  un verger et des arbres à la ferme bien à elle.
- **À ne pas refaire** : y mettre les arbres de la ville (écarté le 2026-10-05, `docs/A-JUGER.md`). **À ne pas toucher** : le plan, la place des cultures, les
  règles et les sauvegardes. Les anciens dessins restent derrière un interrupteur jusqu'à son jugement.
- **À lui demander, en une fois** : ce qu'il aime déjà et qu'on garde ; une ferme réelle ou un film qui lui ressemble ; plutôt soigné ou plutôt vécu.

## 19. LES INTÉRIEURS DE L'ÉGLISE, DE LA MAIRIE ET DU TRIBUNAL, SUR LE MODÈLE DE LA PISCINE (demandé dans la nuit du 24 au 25 décembre 2026 — L'ÉGLISE EST FAITE le 25, LA MAIRIE le 27 ; le tribunal reste à faire)

> « on va refaire les intérieurs de la mairie, de l'église et du tribunal sur le modèle de la piscine pour les activités, interactions, qualité etc. […] tu peux
> au moins préparer, orchestrer, regarder ce que tu pourras remplacer ou redessiner, reconcevoir ». Tout ce qui suit est PROPOSÉ, sauf les constats.

### ⏭️ SON ORDRE (2026-12-26, « retiens l'ordre, nous y travaillerons demain ») : 1. LA MAIRIE ; 2. LA BOUTIQUE GARFIELD ET LE SALON DE COIFFURE ; 3. LE TRIBUNAL

Décidé après une évaluation sur photos prises en jeu (`node tools/tournee.mjs interieurs --jour`). **L'ordre est de lui ; ce qui suit est PROPOSÉ, à trancher au début de chaque lot.**
- **Mairie** : quatre ou cinq pièces qui servent toutes au lieu de huit, autour d'un grand hall sous la coupole, avec la maquette vivante de la ville. La 3D limitée au hall ; le bureau du maire l'a déjà.
- **Boutique Garfield et salon** : façades peintes à garder ; aujourd'hui on n'y entre pas, un panneau s'ouvre. Une petite pièce chacun, où l'on essaie des tenues et des coupes entre amis. À relire avant : §1 et la ligne « Garde-robe » du routeur.
- **Tribunal, 2026-12-29** : FERMÉ à sa demande (« qui par ailleurs n'a aucune utilité à l'heure actuelle ») : avis sur la porte, cordon, ligne du journal, mot de la mairie. La refonte commence À PARTIR du dimanche 3 janvier 2027 (précisé par lui : « pas pour dimanche, à partir de »), au niveau de la cathédrale et de la piscine ; on rouvre quand elle est finie. L'interrupteur : `C.TRIBUNAL_FERME`. Le menu dev y entre toujours. Aucune date n'est promise aux joueurs.
- **Tribunal** : le lieu et le procès du jour ensemble, le redécorer seul ne suffit pas. La salle d'audience est la meilleure candidate à la 3D après l'église (assis, face à face, les gestes comptent).
- **Piscine : pas de vue en 3D d'ensemble** (recommandé, il n'a pas dit le contraire) : on y fait du sport, et du dessus on lit les couloirs et les nageurs ; la 3D de l'église est faite d'images fixes, or ici tout bouge ; la mémoire est déjà le point serré. Seule exception qui vaille : le plongeon de 10 m, sur le principe du toboggan (`bainsTube.js`).
- **La gare** (façade en retrait, alors que la vue du train en montre une belle) : proposée, PAS reprise dans son ordre. Ne pas la commencer sans lui (`docs/chantiers/refonte-vt.md`).

### ▶️ MAIRIE : LANCÉE LE 2026-12-27 (« prendre en charge le GRAND chantier de refonte des intérieurs »), SUR LES RECOMMANDATIONS

Il laisse à l'agent le choix de la méthode, « le plus efficace et économique en usage » : seul, ou réparti entre agents. Retenu : le plan, le décor (Blender) et le branchement dans `FermeGame.js` par UNE tête ; les règles d'une
activité, ses sons et ses textes par un agent Sonnet, dans leurs propres fichiers, une fois le plan écrit ; trois agents au plus ; en local. Tout ce qui suit est donc réglé sur **a** ; il peut le changer.
**Ses deux consignes pour TOUT le chantier des intérieurs (2026-12-27)** : « sois ambitieux […] montre-moi de quoi tu es capable : qualité beauté, réalisme et performance » ; « j'aime les interactions avec les employés et guides » : dans chaque
lieu, des gens à qui l'on parle, qui font un vrai métier et réagissent à ce qu'on fait ; à prévoir dès le plan, pas à la fin.

1. **Les pièces** : a) un grand hall sous la coupole et trois pièces (bureau du maire, salle des plans, salle du conseil et des mariages), 3D dans le hall seulement ; b) les huit pièces d'aujourd'hui, redessinées.
2. **Ce qu'on y fait à plusieurs, d'abord** : a) la maquette vivante de la ville et le tableau des cours à palettes ; b) le jour du scrutin qui se voit ; c) le conseil qui vote un détail de la ville.
3. **Le mariage** : a) la salle maintenant, la cérémonie après la séance à deux ; b) tout maintenant ; c) ni l'un ni l'autre.

### ✅ L'église (2026-12-25) — et ce que ça change pour les deux autres

Il a dit « faisons l'église », Reims ou Strasbourg, un orgue jouable, du recueillement, des portraits. Récit : README ferme, journal du 2026-12-25. Écarts avec le plan ci-dessous :
- **Une zone neuve** (`nef`) plutôt que des `y` au-delà de 248 dans `court` : plus simple, `nefJeu.js` tient tout, sur le contrat de `bainsJeu.js`. À reprendre pour la mairie, en gardant les
  trois repères de la quête. Le choix ancien ou nouveau est une constante commune (`C.NEF_NEUVE`), pas un interrupteur d'écran.
- **Le poids** : 17 Mo, pas 50 : une seule palette, le WebP, les pièces répétées (piles, chaises) rendues une fois.
- **Pas faits** : les deux cloches à tirer en rythme, le chœur du soir, les verrières qui s'allument par exploit (les portraits en tiennent lieu). Le mariage : sa décision.

### ⏭️ Des personnages en 3D détaillés et animés, ailleurs que dans la cathédrale (demandé le 2026-12-25, « à voir plus tard »)

> « revoir le style des personnages détaillés et animés avec précision dans les modélisations 3d, bonne idée. Au tribunal nous ferons aussi cela, et à la piscine aussi pour les plongeons à 10m. »

Rien n'est codé hors de l'église. Ce qui se réemploie : `components/ferme/nefFigures.js` sculpte n'importe quelle apparence du jeu (`sculpter`, `peinture`), la pose (`corps`, `port`) et l'éclaire (`creerScene`). Ce qu'il
faut à un lieu nouveau : une vue peinte à 360°, sa carte de profondeur et sa lumière (`tools/blender/nef.py` avec `GENS=…`, `tools/build-nef-gens.py`).
- **Tribunal** : avec son intérieur neuf (ci-dessous) ; des gestes à écrire (plaider, se lever, prêter serment).
- **Plongeons à 10 m** : la caméra bouge, donc une vraie scène et non une vue peinte ; un corps qui vrille et se groupe, l'eau, la gerbe. À chiffrer avant de promettre.

### Constat (vu en jeu cette nuit-là, à 13 h, à côté de la piscine)

- **Le dessin** est celui de l'audit d'octobre (`docs/AUDIT-2026-10.md`, partie 2, I-01 à I-07, D-01 à D-05, T-01 à T-04) : murs sans hauteur, portes en trous, tapis en
  damier, aucune lumière. Les façades, elles, sont peintes : **le dedans contredit le dehors** (l'église est gothique et blonde, sa nef est grise et basse ; la mairie est de
  brique, de lierre et de laiton, son hall est de marbre gris ; le tribunal est blanc et monumental, on y entre dans un couloir).
- **L'usage** : 25 pièces au tribunal et à la mairie, deux qui répondent (`COURT_ROOMS_LIVE` : l'accueil, les cours), plus le bureau du maire. Le tribunal n'en a aucune : trois
  niveaux de « bientôt ». L'église a trois gestes (s'asseoir, un cierge, l'orgue), et l'orgue est muet : `public/sounds/church-organ.mp3` n'a jamais été déposé.
- **Personne** n'y est, sauf Léonie, qui est un meuble (`clerkNPC`).

### Ce qu'on garde, ce qu'on remplace

| | Garder (ça marche, ou c'est décidé) | Remplacer (dessin) | Reconcevoir (usage) |
|---|---|---|---|
| **Église** | nef, tribune, beffroi ; cierges partagés ; aucun or (décision du zip 441) | tout le décor : pierre blonde, voûtes, rosace, bancs, buffet d'orgue | l'orgue se JOUE ; les cloches se sonnent ; la lumière et les vitraux vivent |
| **Mairie** | Léonie et `HALL_TOPICS` ; les cours ; le maire (audience, finale, piscine) ; élections (`mayorBallot`) ; la scène 3D du bureau | tout le décor : brique, noyer, laiton, vert de la coupole | l'accueil et les cours vont dans le hall ; cadastre, géomètre et archives font UNE salle des plans |
| **Tribunal** | la salle d'audience, les cellules, le partage « la mairie demande, le tribunal tranche » | tout le décor : marbre blanc, bronze, velours | 17 pièces deviennent 5 ou 6 ; ce qui ne sert à rien disparaît au lieu de dire « bientôt » |

### Ce qu'on y ferait (pistes : à trier avec lui)

**Église — un seul volume, le plus beau du jeu.**
1. **La lumière tourne** : les vitraux projettent leurs couleurs au sol selon l'heure et le ciel (déduit, aucun message). La nuit, l'église n'est éclairée que par les cierges allumés :
   douze au plus, partagés. On voit donc que l'ami est passé.
2. **L'orgue se joue** : jeu libre au clavier (les amis présents entendent), et une partition à suivre, sur le patron de `bainsGym.js`. Orgue de synthèse ; son fichier reste possible.
3. **Les deux cloches** (la façade en montre deux) : tirer la corde en rythme, seul ou une corde chacun ; on les entend dans la ville, moins fort de loin.
4. **Les vitraux racontent la ferme** : une verrière s'allume par grand exploit (l'étoile, le navire, la piscine, les médailles). Se lit dans l'état déjà partagé.
5. **Le chœur du soir** : des habitués chantent à heure fixe (horloge réelle, comme la gym) ; on s'assoit ou on chante avec eux.

**Mairie — un hall où il se passe quelque chose.**
1. **La maquette vivante** : la ville en miniature au milieu du hall, avec l'heure, la neige, les fenêtres allumées, le train, et un petit drapeau par joueur (tout se déduit des positions).
2. **Le tableau des cours à palettes**, qui claque au changement de jour.
3. **Le jour du scrutin se voit** : l'isoloir, l'urne, la file ; le dépouillement, bulletin après bulletin (`mayorBallot` sait déjà tout ; aujourd'hui c'est un panneau de texte).
4. **Le conseil** : à la table ovale, les joueurs en ligne votent un détail de la ville (fanions, musique du kiosque), sur le patron des signatures de `piscineProjet.js`.
5. **L'antichambre** : l'attente du rendez-vous existe et dure des minutes ; lui donner de quoi s'occuper.
6. **Le mariage** : la salle est dressée depuis le zip 439. `docs/A-JUGER.md` dit : pas avant la séance à deux. ⚠️ Sa décision. S'il a lieu, la mairie signe et l'église sonne.

**Tribunal — le procès du jour.** Une plainte de village par jour, tirée de (graine, jour) donc la même chez tous, prise dans la vie du jeu (une boule mal mesurée, un pain disparu, un
canard qui dérange). On plaide : l'un accuse, l'autre défend ; seul, contre le procureur ; à trois, l'un juge. Chacun sort une pièce ou un témoin au bon moment ; le jury (des
habitués) penche et se voit pencher. ⚠️ C'est un vrai jeu à concevoir, donc un lot à lui seul, après le lieu. Les **cellules** attendent la police du §7 ; le **notaire** attend la
vente des parcelles. Les **objets trouvés** supposent qu'on perde des objets : à vérifier dans le code avant de garder la pièce.

### Comment (ce qui est mesuré ou lu dans le code)

- **Le modèle** : un plan pur (`bains.js`), lu par Blender (`tools/bains-plan.mjs`, `tools/blender/bains.py`), un fond et des pièces détourées triées avec les personnages
  (`tools/build-bains-sprites.mjs` écrit `bainsCadres.js`) ; le jeu ne peint que ce qui bouge. Ça règle d'un coup I-01, D-04, T-01, T-02 et T-03. Matières et projection : `piscine.py`.
- **Un moteur de lieu commun** (images, pièces, cadrage, sièges, portes) qui reçoit sa table de cadres et son dossier en paramètres. Ne pas démonter la piscine pour l'extraire : elle marche.
- **La zone reste `court`** (décision du zip 438) : 40 lignes de `FermeGame.js` la testent. La carte actuelle s'arrête à y = 248 ; un bâtiment refait prend des `y` au-delà, à sa
  propre taille, et `courtFloorOf`, `courtBuildingOf`, `courtExitPos` l'apprennent. Aucun champ réseau de plus. Aucune sauvegarde à migrer : on rouvre toujours sur le parvis.
- ⚠️ **L'interrupteur « ancien / nouveau » d'un bâtiment doit être PARTAGÉ** (comme `PERSO_HD`), pas dans `AJOUTS`, qui est propre à chaque écran : deux amis réglés différemment
  seraient dans la même église à deux endroits, sans se voir. Les activités, elles, restent dans `AJOUTS`.
- ⚠️ **La quête passe par la mairie** : `clerkNPC` (architecte, permis de pêche) et `of: "mayorDesk"` (audience, finale à plusieurs, piscine), le chevron (`starHallInnerTarget`, qui lit
  `COURT_STAIRWELLS`). Ces trois repères se gardent sous le même nom. `verify-quete` cherche aussi le niveau `churchTower`.
- **Bancs à reprendre** : `verify-vallee`, `verify-quete`, `verify-collision`, `render-mairie`, `render-eglise`, `render-beffroi`, `render-escaliers`, `render-tribunal`. Modèle du neuf : `verify-bains`.
- **Poids mesuré** : `public/town/bains` pèse 123 Mo (rez-de-chaussée 27, étage 7, toit 7,5, serre 30, chaque couleur de plus 26) sur 216 pour `public/town`. Sept niveaux en une seule couleur :
  50 à 100 Mo de plus (estimation). Vérifier que la mise en ligne l'accepte AVANT la série ; un joueur ne charge que le lieu où il entre.

### L'ordre proposé le 25 décembre (⚠️ remplacé par le sien, en tête de cette section : la boutique et le salon passent avant le tribunal)

| Lot | Ce qu'il livre | Pourquoi là |
|---|---|---|
| **0** | ses réponses, puis UNE image témoin : la nef, à la taille du jeu, de jour et de nuit | il juge le style avant la série (sa règle pour les maisons, §6) |
| **1** | le moteur de lieu et l'église (nef, tribune, beffroi) | un seul volume, et la quête n'y a plus rien : le moins de risques pour essuyer les plâtres |
| **2** | la mairie | la plus fréquentée, et la plus emmêlée à la quête |
| **3** | le tribunal, le lieu | profite des deux premiers |
| **4** | le procès du jour | un jeu à concevoir avec lui |

Dans chaque lot : le plan pur et son banc ; les rendus Blender en fond pendant qu'on écrit les règles des activités ; la pose dans le jeu ; ce qui bouge ; les sons ; à deux ; la documentation.
Si deux sessions travaillent en même temps, une seule touche `FermeGame.js` ; l'autre prend Blender (`tools/blender/`) ou une activité pure dans son propre fichier.

### À lui demander avant de coder (recommandation en premier)

1. ~~**L'ordre**~~ : tranché le 2026-12-26, en tête de cette section.
2. **L'orgue** : un orgue de synthèse qu'on joue vraiment ? (Revient sur sa décision du zip 441 : « un vrai morceau ». Son fichier garderait sa place.)
3. **Le mariage** : la salle refaite maintenant, la cérémonie après la séance à deux ?
4. **Le tribunal** : supprimer les bureaux vides, et faire du procès du jour son activité ?

## 20. LE CONCERT DANS LA CATHÉDRALE — FAIT le 2026-12-26 (à voir et à écouter par lui)

Deux airs de Bach de sa main, en alternance un soir sur trois. Récit : journal du 2026-12-26 (fin), `components/ferme/README.md` ; mesures, références, ce qui reste : `docs/chantiers/concert.md`.
**Décidé par lui** : 17 h (« gardons 17 h », 2026-12-26). **À juger par lui** : l'alternance des deux airs, la clarinette basse du second (elle n'existait pas en 1725 ; gardée, parce qu'elle est dans SA partition).

## 21. AGIR DEPUIS LA VUE EN 3D DE LA CATHÉDRALE — FAIT le 2026-12-26

Dans la nef et dans la chambre des cloches : `components/ferme/nefGestes.js`, interrupteur `nefAgir`. Récit : journal du 2026-12-26 (suite), `components/ferme/README.md`.

## 22. RETIRER LES NOTIFICATIONS DE LA FERME (demandé le 2026-12-25, FAIT le 2026-12-27 — à juger en jeu)

« Notifications de la ferme qui sont gênantes, qu'on doit pouvoir retirer par les paramètres » (25) ; « réduire le menu de notifications ou désactiver les messages défilants en un clic » (27).
Un bouton 💬 (colonne des ronds, au-dessus du sifflet ; en haut à droite sur un téléphone couché) et la même ligne dans la roue ⚙️, gardés en `localStorage` (`ferme_avis_off`). La règle et le tri : `components/ferme/avis.js`.
- **Se tait, coupé** : la bienvenue ; le nouveau jour et la météo ; la recette de la piscine ; les messages en passant une porte, en prenant le train ou en rentrant à la maison ; les deux astuces (patin, park) ; la fête qui se prépare ; l'ambiance du cratère et l'astuce de l'étoile ;
  les cloches, la douche, une visite ou un disque lancés par quelqu'un d'autre ; dans le fil, les annonces du jeu qui ne répondent pas à votre geste (habitants, visiteurs, ventes et exploits des autres, Greg, Soan, Harald). La cloche 🔔 ne bat plus.
- **Reste, coupé ou non** : ce que les joueurs écrivent (et les répliques signées d'un nom) ; les refus, erreurs et pertes ; la réponse à votre geste, fil compris (`by`, posé par l'hôte dans le message qui part déjà) ; ce qui vous nomme ; qui arrive et qui part ; le saccage, l'or payé, le loup (⚠️ 🐺 🩸) ;
  la récompense d'une quête (🎯) ; les nouvelles de la quête de l'étoile, les invitations, les fins de location ; la liaison. ⚠️ **Dans le doute, le message reste** : `pushToast` ne tait que les appels marqués (`pushToast(msg, true)`).
- **Plus compact, coupé ou non** : trois messages au plus en haut (les venus seuls partent d'abord), un message répété devient « ×2 » ; cinq lignes au fil, annonces 8 s au lieu de 13 ; la liste de la cloche plus petite (240 px).
- **Ce qui reste à faire ou à juger** : le compte à rebours du concert (il a sa croix), la carte ✦ de la quête et l'affiche de la piscine ne sont pas touchés ; les rumeurs d'habitants signées d'un nom défilent encore (les taire ? à lui de dire) ;
  pas essayé à deux vrais appareils, ni sur un vrai iPad.

## 23. LES FLAMMES ET LES CIERGES DE LA CATHÉDRALE, PLUS RÉALISTES (demandé le 2026-12-25, REMIS À PLUS TARD par lui le même jour — une première version est en place)

« Les flammes qui doivent onduler », « les cierges + réalistes aussi ». **Déjà là** : une flamme animée au bout de chaque mèche de la vue en 3D (`flammes`, `FEU_F`, `components/ferme/nefEffets.js`), parce que les panoramas de Blender n'en peignent plus ;
les cierges refaits dans Blender (`cierge()`, `tools/blender/nef.py` : cire fondue, coulures, mèche noire). **Reste** : juger l'ondulation de près avec lui, la lueur qui tremble sur la pierre voisine, les flammes de la vue du dessus, la fumée quand on souffle.

## 24. LA CATHÉDRALE : QUATRE POINTS URGENTS POUR LES PROCHAINES SÉANCES (demandé le 2026-12-26 pendant le concert — rien de codé, « c'est pas pour tout de suite »)

Ses mots : « comparer le style de la vue du dessus et le style de la cathédrale 3D. vérifier les collisions avec les pilliers ; les voiles sur les peintures ; porte est (en bas), qui n'a pas assez d'ornement en haut, ajouter une grande toile ? ou des moulures ? à décider ».

1. **Comparer les deux styles**, la vue du dessus et la vue en 3D : même modèle de Blender, mais lumière, contraste, teinte de la pierre et personnages diffèrent. Point de départ : les mêmes endroits photographiés dans les deux vues, jour et nuit, côte à côte
   (`node tools/tournee.mjs townNef`), et une page où il juge. ⚠️ La teinte de la pierre et sa clarté sont SES décisions : on compare, on ne les change pas de son propre chef.
2. **Les collisions avec les piliers** : FAIT le 2026-12-27 (journal du README ferme). À juger par lui : le passage aux deux coins est de l'estrade, les soirs de concert.
3. **Les voiles sur les peintures** : le drap violet des portraits pas encore retrouvés (`voile`, `nefArt.js` ; `nef.py` pour la 3D). À vérifier dans les deux vues. ⚠️ Lui demander ce qui le gêne : le drap lui-même, sa place, ou ce qu'il laisse voir.
4. **Le haut de la porte trop nu** : « porte est (en bas) ». En bas de la vue du dessus, c'est le portail du bras SUD (celui d'où viennent les musiciens) ; à lui faire confirmer. Une grande toile ou des moulures : À DÉCIDER AVEC LUI, sur des références réelles (tympans, voussures, grandes toiles de transept), avant de modeler.
5. **Les portes en bois, vues de l'intérieur en 3D** (demandé le 2026-12-27) : FAITES le jour même, portail ouest et portail sud (journal du README ferme). À juger par lui. La petite porte de l'orgue n'a pas été touchée.
6. **La vue en 3D : tout apparaît ensemble : FAIT le 2026-12-27** (même journal) ; reste la mémoire (3 Go), à alléger s'il trouve encore la vue lourde (sa demande : « les images apparaissent pas toutes en même temps : par exemple les lumières ont tendance à arriver en retard »). Mesurer l'ordre d'arrivée à l'ouverture d'abord.
7. **L'INSPECTION DES ZONES NUES OU IRRÉALISTES** (la suite, références et pistes : `docs/chantiers/cathedrale-zones-nues.md` ; demandée le 2026-12-27, faite en 3D en quinze vues, à midi ; à trancher avec lui, rien de codé). Du plus nu au moins gênant : **a. le mur du bras SUD**, au-dessus de la porte des musiciens : une dizaine de mètres de pierre vide sous la rose, face à l'horloge monumentale du nord ;
   **b. le chœur, derrière et sur l'autel** : une table et un drap rouge uni, pas de croix, pas de retable ; **c. les bas-côtés sud et du chœur** : la même toile bleue à étoiles partout, plate comme un papier peint ; **d. la pierre de tout près**, au ras des murs bas : floue, très brune, piquée comme une croûte ; **e. le bas de l'horloge** : quatre
   panneaux rouges et bleus tout unis ; **f. les voiles violets** du nord, tous identiques (point 3). Réussis, à ne pas toucher : les voûtes, le portail ouest et ses statues, les portes, le sol, les taches de lumière.
**Vu en chemin, à prendre avec** : dans la vue en 3D, au bras nord, deux fins traits rouges sur le mur à droite de l'horloge (le montant rouge de son cadre, projeté par un panorama pris de biais). Le remède existe : `nefStatues.js` fait la même correction pour les statues.

## 25. DES PERSONNAGES EN 3D PLUS SCULPTÉS (demandé le 2026-12-27, « projets à venir proches » — à réfléchir AVEC LUI d'abord, rien de codé)
**Recherche faite le 2026-12-28 : `docs/chantiers/personnages-3d.md`** (cotes, outils libres et licences, trois voies). Nos figures font 3,7 têtes de haut, la tête plus large que les épaules. Premier essai proposé : le maire assis, huit expressions. Le 28 il a dit oui à l'installation de MPFB (outil d'atelier dans son Blender, rien dans le dépôt), « mais pas de rupture de style trop grande avec notre jeu, ce sera le plus dur à doser » : trois dosages côte à côte, à côté du personnage en pixels, avant de rien changer dans le jeu.
Ses mots : « le style des personnages 3D est trop playmobil, comparé aux magnifiques représentations et sculptures ». Il suppose que détailler et animer coûterait en fluidité.
- **Le vrai frein n'est sans doute pas la fluidité** : trois miroirs redessinent toute la mairie et ses gens à 60 images par seconde sur son Mac (`docs/chantiers/garfield-salon.md`). Téléphone et iPad : pas mesurés.
- **D'où vient l'aspect** : les corps sont SCULPTÉS PAR LE CODE d'après les dessins de 32 × 48 pixels (`components/ferme/nefFigures.js`), d'où les membres lisses, les mains en boule, les revers flous, les chapeaux bosselés. Le difficile : de vrais visages, mains et plis, en gardant chaque tenue, chaque coupe, chaque teinte, et des gestes bien animés.
- **La piste qu'il propose** (le même jour) : « examiner s'il existe des outils en ligne free access pour te permettre de sculpter des formes à partir de modèles déjà existants, et si cela se prêterait à notre jeu ». À vérifier pour chacun : la LICENCE (usage, modification, publication), le poids (iPad), et si les tenues et les coupes du jeu s'y posent encore. Blender, déjà là, sait reprendre et resculpter un modèle. Aucun outil n'a encore été cherché.
- **Se croise avec la boutique et le salon** : les cinq chapeaux et les cinq tenues doivent y être refaits en vraies formes. En parler avant, pour ne pas les faire deux fois.

## 26. RENDRE LE RESTE DE LA VILLE AUSSI ATTIRANT QUE LA PISCINE ET L'ÉGLISE (demandé le 2026-12-27 — à réfléchir AVEC LUI, rien de codé)

Guillaume : « la piscine et l'église sont devenues les deux attractions majeures de la map, il faudra réfléchir à des missions ou des manières de rendre le reste de la ville fun. un marché en 3D ? ou des activités autour de la maison hantée, un mystère ? »
- **Recommandé (dit à lui le même jour) : LE MYSTÈRE d'abord.** Une enquête fait circuler dans toute la ville, là où un marché en 3D n'ajoute qu'une halte : des indices au marché, dans la crypte ou la chambre des cloches, aux archives du tribunal et de la mairie, et la maison hantée au bout. À deux ou trois, chacun peut tenir un morceau d'indice.
- Le marché en 3D : la vue en 3D de l'église (`nefMonde.js`) et ses gestes (`nefGestes.js`) sont le modèle, mais dehors il y a la météo, l'heure et la foule : plus cher.
- À relier : les services (§15, lot 3, « qui reviennent chaque soir »), Halloween sur la place l'automne (§4), l'idée « type From » (§17, attendre qu'IL en reparle).
- **À trancher avec lui** : une histoire unique ou un mystère qui se renouvelle ; seul ou à plusieurs ; à quel point ça fait peur.

## 27. LA CASCADE ET LA GROTTE DE LA SERRE, À LA PISCINE, À REFAIRE EN DÉTAIL (demandé le 2026-12-27, « pour plus tard » — rien de codé)

Ses mots : « la cascade et la grotte de la serre sont cheap, à détailler ». Où : la serre du toit (`tools/blender/jungle.py`, `bainsEtages.js`, `bainsLieuxArt.js` ; carte des fichiers au §5). Pistes : roche
stratifiée et moussue au lieu de blocs lisses, nappe d'eau en plusieurs filets qui se brisent sur des ressauts, bruine et éclaboussures au pied, l'intérieur de la grotte (parois humides, reflets d'eau au
plafond, stalactites, lumière qui filtre à travers la chute). Chercher d'abord de vraies cascades de serre et de jardin botanique, et mesurer le poids des images (la serre pèse déjà 30 Mo).
Les traces de pas sur le sable, demandées avec elles, sont FAITES (2026-12-27, `pasSable`, `bainsArt.js`).

## 28. LE TOBOGGAN DE LA PISCINE : LA PENTE, LA VITESSE, ET UNE FIN QUI SE TIENT (demandé et FAIT le 2026-12-27, à juger par lui ; README ferme, journal)

Ses mots : « améliorer grandement les sensations steep et speed dans le toboggan, et la cohérence vers la fin. On rentre à nouveau à l'intérieur du complexe pour finir dans la piscine ». Le code : `bainsTube.js`
(la descente vue du dedans), `bainsLieux.js`. Pistes : une vraie chute au départ (l'horizon qui bascule, le temps suspendu avant la pente), des virages relevés où l'on monte sur la paroi, le champ qui
s'ouvre et les joints du tube qui défilent plus vite avec la vitesse, l'eau qui gicle, le son qui se resserre ; à la fin, le tube repasse le mur du bâtiment (on voit la façade arriver, la lumière du jour
devenir celle de la halle, l'écho changer), puis la ligne droite et le bassin, d'où l'on ressort dans l'eau à l'endroit exact du plan. Mesurer la durée et l'aisance avant et après.
Il a une VIDÉO de référence et demande « plus impressionnant, avec une plus grande accélération et une décélération progressive » (2026-12-27).
**Mesuré** : aujourd'hui on part à 25 km/h, on plafonne vers 40, sans chute ni freinage (8,8 s, 92 m). **Profil retenu** (les temps en jeu sont dans le journal) : un seuil à 7 km/h (deux secondes suspendues), une chute de 9 à 73 km/h en trois secondes, un replat, une seconde chute à 89 km/h, puis six secondes de freinage par l'eau jusqu'à 22 km/h : 13,4 s, 178 m
(14,7 s sans rien faire). Pente en radians, `L` la fonction lissée : 0,10 + 0,98 L(3,11) − 0,80 L(30,44) + 0,62 L(54,64) − 0,72 L(84,104) − 0,17 L(118,130). Les anciens records sont mis de côté, pas détruits. Le champ de vision qui s'ouvre avec la vitesse est l'effet le mieux établi ;
le flou fort fait paraître PLUS LENT ([étude de 2017](https://rd.springer.com/chapter/10.1007/978-3-319-55834-9_14)) : pas de flou, des joints et des gouttes nets qui filent.

## 29. FRANZ, L'HISTORIEN DE L'ARCHITECTURE, ET SA VISITE DE LA CATHÉDRALE (demandé le 2026-12-27, « projet futur » — rien de codé)

Ses mots : « une visite guidée d'un historien de l'architecture et de l'art qui va nous expliquer les parties de l'église et l'époque, avec une précision stylistique et historique. Un jeune homme aux lunettes qui s'appelle Franz fera ça ».
La mécanique existe : `nefVisite.js`, `nefVisiteJeu.js` (sœur Marthe) et Barnabé à l'hôtel de ville (`mairieJeu.js`). Franz doit s'en distinguer : Marthe raconte la vie et la foi du lieu, lui la construction, les styles et les dates. Pistes :
le vocabulaire montré du doigt (arcade, triforium, lancette, trilobe, doubleau, clef), le regard qui se lève tout seul vers ce qu'il nomme dans la vue en 3D, un parcours au choix (dix minutes ou une seule partie), des questions qu'on lui pose.
Les sources sont déjà réunies : `docs/chantiers/cathedrale-zones-nues.md` (Viollet-le-Duc, Laon, Châlons, Le Mans, Lund) ; chaque date et chaque terme vérifié sur une source avant d'être écrit. ⚠️ C'est une église inventée : il dit « à la manière de Laon, vers 1190 », jamais une fausse histoire donnée pour vraie.

## 30. LA CRYPTE DE LA CATHÉDRALE (demandé le 2026-12-27, « projet important », À FAIRE AVANT FRANZ, §29 — FAITE et ouverte le 28, à juger par lui ; restent les fouilles, le tunnel et la mosaïque : `docs/chantiers/crypte.md`)

Ses mots : « une crypte sur le modèle de St Genès Bordeaux aussi, ou d'autres grandes cryptes et fondations, racontant une histoire du lieu encore plus ancienne ».
**Recherches, plan et histoire proposés : `docs/chantiers/crypte.md`** (le 2026-12-27 ; l'histoire en cinq étapes et les règles de jour et de nuit sont VALIDÉES ; un sol accidenté, puis un long tunnel et des galeries à EXCAVER, demandés le même soir). La grande crypte ancienne de Bordeaux est celle de Saint-Seurin ; rien trouvé pour Saint-Genès.
Pistes : un escalier dans le bas-côté, une salle basse voûtée sur des colonnes toutes différentes ; plus bas, des fondations plus vieilles que l'église (un mur romain, une mosaïque, un puits), qui racontent qui vivait dans la vallée avant Valley Town ;
peu de lumière, des lampes qu'on porte, un écho court. Peut porter le mystère de la ville (§26). Méthode : recherches, plan, maquettes à juger, puis construction. Franz y aurait sa plus belle halte.

## 31. LA 3D SUR LES APPAREILS MODESTES, ET LE FUTUR NOM DE LA FERME (2026-12-28 — rien de codé)
- **Appareils visés** (lui) : « arcardi est surtout pour ordi et tablettes ». Le cas serré est la tablette d'entrée de gamme, pas le téléphone.
- **La mémoire de la vue en 3D**, lue dans `nefMonde.js`, pas mesurée sur appareil : un point de vue ouvert pèse environ 70 Mo (image 4096 × 2048 et ses étages, 45 ; cube des distances de 1024, 25) ; quatre gardés au doigt, cinq à la souris.
- **Proposé** : 1. un mode léger choisi tout seul (images de moitié, quatre fois moins de mémoire) ; 2. un filet : la cathédrale, la crypte et la mairie n'écoutent pas `webglcontextlost` (la piscine, si : `bainsEau.js`) ; revenir à la vue du dessus au lieu d'une image figée.
- **« Valley Farm (que nous finirons par renommer) »** : le nom se choisit avec lui ; ne changer que les textes affichés, jamais `GAME_ID` ni les clés de sauvegarde.

## 32. LA CATHÉDRALE VUE DE LA VILLE N'EST PAS ASSEZ HAUTE (demandé le 2026-12-28 — À DÉCIDER AVEC LUI, rien de fait dans la ville)
Guillaume : « la cathédrale vue de l'extérieur n'est pas assez haute pour une cathédrale gothique, ne trouves-tu pas ? » Oui : 19,8 cases de large pour 18,6 de haut, moins de trois maisons, alors que la nef qu'on visite est immense.
- **Fait** : la ville en miniature de l'hôtel de ville (`tools/blender/hdv_ville.py`, `_cathedrale`), 23 cases de haut, la porte et la rosace gardant leurs proportions.
- **Sa règle (2026-12-28)** : « pas trop haut non plus car on est dans un jeu, et il faut qu'on la voie en entier. Mais en même temps on veut une cathédrale crédible ». Donc : visible en entier à l'écran au zoom de jeu, et un ESSAI MONTRÉ avant de changer quoi que ce soit en ville.
- **À décider** : la façade de la ville est une image dessinée (`public/town/eglise-*`, cinq crans, et ses calques nuit, neige, pluie). Deux voies : un prompt Gemini pour une façade plus haute, d'après l'actuelle et la miniature ; ou le modèle de la miniature, détaillé et rendu par Blender comme la piscine (tous les calques tombent alors juste d'eux-mêmes).
- **À vérifier avant** : ce qu'une façade plus haute cache au nord, le cadre des images (`verify-densite`), la vue du clocher, la porte.

## 33. LE TOBOGGAN PART DU TOIT DE LA PISCINE (décidé avec lui le 2026-12-29, FAIT le 2026-12-30, à juger par lui)

Ses mots : « le toboggan est illogique, il faudrait avoir un potentiel début sur le toit ». Approuvé par lui : un escalier jusqu'au toit, une petite cabine vitrée avec vue sur Valley Town, puis le tube plonge le long de la façade et rentre
dans le bâtiment jusqu'au bassin. On ne fait que descendre ; un circuit qui remonte est écarté. **À vérifier d'abord** : la hauteur du toit suffit-elle à la longueur actuelle du tube (§28) ? À accorder : le bâtiment vu de la ville
(`tools/blender/piscine.py`) et la miniature de l'hôtel de ville, où le tube doit se voir aussi.
**Repris le 2026-12-30.** Ses mots : « le toboggan est toujours bâclé à mon avis. la physique est ok mais les images à l'extérieur sont pas folles. et la qualité de l'eau à l'intérieur non plus », « après avoir monté les escaliers il faudra un moyen de nous faire accéder au vrai nouveau point de départ du toboggan ».
**SES CHOIX (2026-12-30)** : 1. en haut des escaliers, une CAPSULE DE VERRE, laiton et verre, monte sans coupure à travers la verrière jusqu'à une cabine vitrée sur le toit (cinq secondes, qu'on peut passer) ; 2. dehors, LA VRAIE VALLEY TOWN calculée en volume, comme depuis le clocher, selon la saison et l'heure ; 3. dedans, un DESSIN ANIMÉ SOIGNÉ : contours et aplats gardés, une eau bien plus travaillée, plus de dents de scie. La physique ne bouge pas.
**Ajoutés le même jour** : « l'arrivée trop lente = underwhelming » (on sort lancé, à plus de 55 km/h, et on ricoche dans le lagon) ; « pas de rupture de style avec les 3D déjà employées et le style de la piscine, except le corps qui est pas mal » (la ville et le ciel reprennent la lumière douce, les collines et les nuages de la vue du clocher ; le trait d'encre reste au tube, à la capsule et à la cabine, comme sur les images de la piscine ; le corps n'a pas bougé).
**FAIT** : README ferme, journal du 2026-12-30. ⚠️ Écart avec son choix 2, dit à lui : la ville n'est pas un calcul de Blender mais un volume dessiné en direct, elle suit donc l'heure, la saison et la descente. **PAS FAIT** : la tour sur la ville en miniature de l'hôtel de ville (`hdv_ville.py`) ; son vrai iPad ; le son, jamais écouté. Vu de la rue, la tour est plus basse que dans la vue du tube (seize cases au lieu de vingt-quatre) et le tube reste au-dessus du toit : à sa vraie taille il barrerait la rue.

**SES RETOURS DU 2026-12-30, à faire après le dimanche 3 janvier, 14 h** (rien de codé) : la cabine « est super » et l'élan « est super », ne pas y toucher ; la physique et le corps non plus.
1. **Le départ du tube**, là-haut, « pas terrible » : lui demander ce qui cloche le plus (le décor, ou les premiers mètres).
2. **L'arrivée** : « dès qu'on entre dans le bâtiment c'est pas bon », « une sorte d'image dégueu du bassin olympique pas cohérente ». Montrer la vraie salle, en volume et dans le style de la piscine, à la place de cette image.
3. **Dans les virages, dehors** : ce qu'on voit à l'intérieur du tube et la ville derrière le verre ne disent pas la même chose. Chercher d'abord si les deux prennent bien le même cap et la même pente au même instant (`bainsTube.js`, `toboVille.js`).

## 34. LE JARDIN DE L'HÔTEL DE VILLE : UNE FONTAINE PLUS DÉTAILLÉE, PLUS DE VÉGÉTATION (demandé le 2026-12-29 — rien de codé)

Ses mots : « les jardins sont mignons ; on va détailler la fontaine et ajouter de la végétation, mais c'est bien ». Donc enrichir, pas refaire (`tools/blender/hdv_jardin.py`). ⚠️ Le jardin est déjà, avec la galerie, la salle la plus lourde
en 3D (près de neuf mégaoctets de volume) : le feuillage se peint dans les images, il ne s'ajoute pas au volume. Les petits défauts connus au même passage : les morceaux flottants sous les arches.

## 35. AUDIT GÉNÉRAL, DE LA PISCINE AU SALON — FAIT le 2026-12-29 : `docs/AUDIT-GENERAL-2026-12.md`

La mémoire de la 3D de l'hôtel de ville, allégée le même soir (§4 du rapport). Reste : dix minutes à essayer par lui sur son iPad (§5).

## 36. DE NOUVEAUX JEUX À DEUX OU TROIS — proposés le 2026-12-29, rien de codé, son choix d'abord

`docs/chantiers/nouveaux-jeux.md` : parcours des autres jeux (code lu, rien lancé), références, trois idées ; la recommandée : « L'Image et le Son », dans Valley Town. ⚠️ `nouveaux-jeux-SPOILERS.md` est pour l'agent qui construira : ne RIEN en dire à Guillaume, il veut jouer sans savoir.
Défauts trouvés, à corriger s'il le veut : la fin d'Échos et du Louvre, et les dix secondes de Petit Bac, comparent les horloges de deux machines (§3 du noyau l'interdit).

## 37. TRENTE IMAGES PAR SECONDE, AU CHOIX, DANS LES VUES EN 3D — FAIT le 2026-12-30, à juger AVEC LUI

Menu du jeu, « Images de la 3D », sous la qualité ; éteint par défaut, gardé sur l'appareil (`qualite3d.js`, en-tête de la section). Vaut pour la cathédrale, la crypte, la chambre des cloches, l'hôtel de ville, le salon et le toboggan (capsule et tube) ; la ville vue du dessus garde toutes ses images. Pas concerné : le bureau du maire, qui a sa propre boucle.
Mesuré : 30 images dans le toboggan, la cathédrale et l'hôtel de ville, la plus longue 35 ms (44 une fois dans le tube) ; 60 en ville. La crypte, les cloches et le salon passent par le même moteur, pas mesurés un à un. À juger par lui : la vitesse se sent-elle encore dans le toboggan ; la chauffe et la batterie de l'iPad.
