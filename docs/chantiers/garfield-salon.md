# La Maison Garfield et le salon de Froufrou : y entrer, s'y habiller et s'y faire coiffer entre amis, en 2D et en 3D

Demande (2026-12-27) : « oui commençons salon garfiels, version 2D très poussée et 3D Aussi à prévoir, on réfléchit bien ». Avant, pour tous les intérieurs : « sois ambitieux », « j'aime les interactions avec les employés
et guides », « je dois être wowed ».

**Décidé par lui** : l'ordre (après la mairie, avant le tribunal) ; une 2D très poussée ET une vue en 3D ; réfléchir avant de coder.
**Son oui le 2026-12-27 (« commence oui »)** au plan entier et aux trois choix recommandés (Leo ouvre les autres jours ; tenues prêtées au défilé ; coupe surprise qu'on peut refuser).

**Ne doit pas changer** : les deux façades peintes ; Carla (`noKick`, ses jours), Leo, Froufrou, leurs répliques et leur caractère ; les prix ; les cinq étapes de chaque commerce (`garfieldStage`, `salonStage`) ;
les `req` d'achat (`wardrobeBuy`, `wardrobeWear`, `salonSet`, `skinSet`) et la chaîne `look`, seule source de l'apparence. Aucune manipulation Supabase.

## ⏭️ LE SALON, EN CONSTRUCTION DEPUIS LE 2026-12-28 AU SOIR
Son mot : « je te laisse libre de gérer la suite », puis « toujours niveau d'exigence très élevé : je veux quelque chose de magnifique, intelligent. montre ce dont t'es capable ». Donc pas d'arrêt sur l'image témoin ; la lui montrer au passage.
**Référence trouvée** : le salon du coiffeur Vincent à Paris, vers 1925, décoré par Georges Orieme ([photo de Thérèse Bonney, Smithsonian](https://library.si.edu/image-gallery/92369), sous droits : on s'en inspire, on ne copie rien). Sa légende : fauteuils en émail blanc et nickel, murs et lavabos de marbre gris, sol en mosaïque bleu, or et argent ; on y voit des rideaux de velours sombre, des bras de nickel courbes, des globes blancs, un fauteuil à socle rond.
**Le plan** (`components/ferme/salon.js`, une case = 0,82 m) : une salle de 20 × 12, vue d'un seul coup d'œil. Au nord, ce que la rue voit par les vitrines : deux fauteuils devant deux grands miroirs à pans, et entre eux le mur des douze teintures en flacons éclairés. À l'ouest, les deux bacs de marbre ; à l'est, les trois casques ; au sud, la porte, la banquette sous la vitrine et le comptoir ; au nord-est, l'escalier privé de Froufrou, derrière un cordon ; au nord-ouest, le rideau de l'arrière-boutique ; au milieu, le soleil de mosaïque.
**Les miroirs, même vus du dessus** : les glaces sont sur le mur du fond, elles nous font face ; on y peint le reflet VIVANT de qui passe devant (de dos dans la salle, de face dans la glace).
**La séance** : cape, bac et mousse, ciseaux et mèches de VOTRE couleur qui tombent et restent au sol jusqu'au balai de l'apprentie, teinture au pinceau et casque seulement si l'on change de couleur, miroir voilé, le fauteuil tourne, on se découvre. On se déplace en marchant. E la passe. L'argent part au dévoilement, par la `req` d'avant (`salonSet`).
**OÙ ON EN EST (arrêté le 2026-12-28 au soir, à sa demande)**. RIEN n'est branché dans le jeu : la porte du salon ouvre toujours l'ancien panneau.
- FAIT : le plan et la marche (`components/ferme/salon.js`, `components/ferme/chemins.js`), leur banc (`tools/verify-salon.mjs`) ; la mosaïque (`tools/salon-sol.py`) ; la salle entière modelée (`tools/blender/salon.py`), rendue une fois, jour et nuit, en basse finesse.
- À CORRIGER sur cette première image, avant les pièces : le JOUR est surexposé (sol et escalier blancs : baisser la grande lampe et le soleil) ; la NUIT, des lampes font des taches éblouissantes sur le sol poli ; le dessus des murs coupés sort NOIR (la façade et les hauts de murs invisibles, `facade_`, sont posés dessus : elles leur cachent la lumière) ; les flacons sont trop pâles (argent et platine illisibles sur leur fond blanc) ; le crème du fauteuil se perd sur le sol clair ; au mur de l'est, les dômes des casques paraissent détachés de leurs sièges ; le tapis de la porte déborde sur la mosaïque du bord. L'ombre des barreaux des vitrines se voit à peine.
- ENSUITE : les pièces (`salon.py … pieces`), `tools/build-salon.py` (à écrire, modèle `tools/build-mairie.py`) → `public/town/salon/` et `salonCadres.js` ; `salonArt.js`, `salonJeu.js` (modèle `mairieJeu.js`) ; brancher la zone `salon` dans `FermeGame.js` partout où la zone `mairie` est citée (environ 25 endroits), par un prédicat commun ; les gens, la séance ; puis la vue en 3D et ses miroirs.
- POUR REVOIR L'IMAGE (moins d'une minute de calcul) : `node tools/mairie-plan.mjs <dossier> salon`, `python3 tools/salon-sol.py <dossier>`, puis Blender `-b -P tools/blender/salon.py -- <dossier> 64 48 tout jour,nuit`.
**Réseau** : rien de neuf ; la séance tient dans le champ `ne` du message de position (poste, tête choisie, instant), chacun rejoue.

## Ce qui existe (lu dans le code le 2026-12-27)
- On n'entre pas : E à la porte ouvre un panneau (`boutiqueOpen`, `salonOpen`, FermeGame.js), avec un miroir à quatre vues et des essais gratuits et combinés. **Il est bon, on le garde** comme catalogue.
- 14 articles (5 chapeaux, 4 écharpes, 5 tenues), 8 couleurs, 8 teints ; 11 coupes, 12 teintures, 4 barbes ; la séance coûte 5 000 or.
- La boutique n'ouvre que **2 jours sur 7** (`CARLA_WORK_DAYS`), le salon 6 jours sur 7, de 9 h à 19 h.
- **Les figurines de la 3D sont sculptées d'après la feuille du personnage** (`sculpter`, nefFigures.js) : tout chapeau, toute coupe existe déjà en volume, sans rien écrire.

## Références, et ce qu'on en garde
- **Nos façades d'abord** (`refs/boutique-garfield.jpg`, `refs/Salon.jpg`). Garfield : vert sombre, laiton, bois clair, béton, une vitrine en avancée au rez-de-chaussée et un ÉTAGE d'exposition vitré à spots. Froufrou : art déco,
  marbre crème, bleu nuit, laiton en rayons de soleil ; dans chaque vitrine, un fauteuil crème et un miroir à pans. Le dedans doit montrer ces objets-là, à ces places-là.
- **Dior, 30 avenue Montaigne** ([Dior](https://www.dior.com/en_gb/fashion/30-montaigne/the-story-of-30-montaigne), [ses décorateurs](https://www.1stdibs.com/introspective-magazine/dior-and-his-decorators)) : le défilé se tenait dans le
  grand salon de la maison même, à l'étage ; un décor neutre, gris et blanc, pour que seules les robes aient de la couleur. À reprendre : murs calmes, la couleur vient des vêtements.
- **Chanel, 31 rue Cambon** ([rénovation](https://www.yahoo.com/lifestyle/exclusive-inside-chanel-renovated-haute-060024427.html)) : un escalier art déco à facettes de miroir, d'où la créatrice surveillait le défilé sans être vue. C'est Carla.
- **Le miroir triple** ([cabines d'autrefois](https://www.letribunaldunet.fr/insolite/cabine-essayage-1965-evolution-grands-magasins.html)) : un panneau central, deux volets inclinables, une cabine capitonnée.
- **Un salon des années 1920 conservé, à Altenburg** ([Atlas Obscura](https://www.atlasobscura.com/places/historischer-friseursalon)) : deux pièces en enfilade, l'une côté rue, l'autre pour les soins.
- **Les cotes d'un salon** ([Minerva](https://minervabeauty.com/blog/post/salon-station-buying-guide)) : 1,40 m d'un fauteuil à l'autre, au moins 1,20 m libre derrière, les bacs à l'écart.
- Non trouvé : l'intérieur d'Antoine de Paris (le modèle rêvé pour Froufrou), l'ordre exact d'un essayage de couture. À rechercher avant de dessiner ces gestes.

## La Maison Garfield
**Rez-de-chaussée, la boutique.** La vitrine en avancée vue de dedans, avec la rue derrière ; les 14 articles exposés POUR DE VRAI, sur des bustes et des portants, dans leur vraie matière ; le mur des huit couleurs en rouleaux de tissu ;
le comptoir de Leo. On va au vêtement, E : Leo l'apporte, on passe derrière le rideau, on ressort habillé devant le miroir triple (trois vrais reflets).
**L'escalier à facettes de miroir**, où Carla se tient et juge.
**L'étage, le salon de couture.** Un podium, des chaises dorées, les spots qu'on voit de la rue ; au fond l'atelier de Carla : machine à coudre, patron, mannequin de couture.
**Le défilé (le cœur, à plusieurs).** Carla annonce le thème du jour (« une nuit à l'opéra », « le marché sous la pluie »), tiré du numéro du jour. Chacun compose une tenue PRÊTÉE, on défile à tour de rôle sous les projecteurs, les autres sont
assis, applaudissent et lèvent une palette. Carla commente, sans pitié. La tenue gagnante passe la journée sur un mannequin de la VITRINE, visible depuis la rue. Ni or ni objet gagné. Seul : on défile devant Carla, Leo et deux habitués.
**Les gens.** Carla (ses jours) ; Leo, qui porte, plie, s'emmêle, et qu'elle rembarre ; une petite main à l'atelier ; des clients de la ville qui essaient des chapeaux.

## Chez Froufrou
**Une grande salle, vue d'un seul coup d'œil** : au sud les deux fauteuils des vitrines, au mur les grands miroirs à pans ; au nord les deux bacs et trois casques ; le comptoir près de la porte ; au fond, l'escalier privé de son appartement.
**La séance, enfin jouée** : il vous drape la cape, les bacs et la mousse, les ciseaux et les mèches qui tombent (de VOTRE couleur), la teinture au pinceau, le casque, puis le fauteuil tourne et on se découvre. Une demi-minute, qu'on peut passer.
**La coupe surprise (à plusieurs).** On s'assoit, un ami choisit avec Froufrou ; on ne voit rien, miroir couvert, jusqu'au tour de fauteuil. On garde (et on paie) ou on refuse, et rien n'a changé.
**Les gens.** Froufrou chante, court de l'un à l'autre, pleure de beauté ; une apprentie balaie les mèches ; des habitués sous les casques lisent la gazette et cancanent (`froufrouGossip`) ; sa clientèle change de tête d'un jour à l'autre.

## La 3D (touche V)
Le moteur de la cathédrale et de la mairie (`nefMonde.js`), dans deux pièces : **le salon entier**, et **l'étage du défilé** (on regarde passer ses amis depuis sa chaise dorée ; on voit la salle depuis le podium). Boutique du rez-de-chaussée : seulement si les deux premières plaisent.
**Le point dur, à prouver en premier : de VRAIS miroirs.** Une vue calculée d'avance ne reflète pas les joueurs. Piste : redessiner la pièce et les gens par une caméra renversée, dans le cadre du miroir seulement ; un miroir à la fois en entier, les autres moins fins.
À mesurer : les 60 images par seconde doivent tenir. Si l'essai échoue, le dire avant de construire.

## L'ordre
0. **L'essai du miroir en 3D** : mon personnage, son chapeau et sa coupe, qui se voit bouger. Sans décor. Rien d'autre avant.
1. **Une image témoin de chaque lieu**, jour et nuit, à juger par lui.
2. **Le salon** : une seule pièce, deux gestes forts ; il éprouve le miroir et la séance. 2D, puis 3D.
3. **La boutique** : rez-de-chaussée et essayage ; puis l'étage, le défilé, sa 3D ; puis le mannequin de la vitrine.
Une salle par livraison, jugée en jeu avant la suivante. Interrupteurs (`AJOUTS`) et constantes « ancien / nouveau » comme `C.MAIRIE_NEUVE`.

## Les choix (la recommandation est retenue)
1. **Les jours d'ouverture.** Avec 2 jours sur 7, un soir entre amis tombe presque toujours sur une porte close. Recommandé : Leo ouvre seul les autres jours (essayer, acheter, défiler), et les jours de Carla restent spéciaux (elle juge, thème, atelier). Sinon : inchangé.
2. **Le défilé en tenues prêtées**, tout le catalogue gratuit sur le podium, rendu en sortant. Sinon : seulement ce qu'on possède.
3. **La coupe surprise** choisie par un ami, qu'on peut refuser. Sinon : chacun choisit sa tête.
4. Plus tard, pas dans ce chantier : de nouveaux articles (lunettes, sacs, ceintures de la vitrine), qui se dessinent dans toutes les poses.

Tournée « avant » : `--pour avant-garfield` (faite le 2026-12-27, façades : on n'entrait pas).
Fait : cette fiche ; **l'étape 0, l'essai du miroir : RÉUSSI le 2026-12-27.**

## L'essai du miroir (étape 0)
- `components/ferme/nefMiroir.js` (moteur commun : nef, clocher, mairie, et les lieux à venir) : la pièce et les gens se redessinent, retournés, dans le cadre du miroir (pochoir + plan de coupe couché sur le miroir). Aucune texture en plus.
- **Se brancher** : `R.miroirs = [{ p: [x, y], n: [nx, ny], l, z0, z1 }]` avant `RG.peindre`, et parmi les gens une figure `{ moi: true, … }` (soi-même : dessinée dans les miroirs seulement). Modèle : `figures` dans `mairieYeux.js`. Trois miroirs au plus par image, les plus grands à l'écran.
- **Mesuré** (hall de la mairie, trois miroirs, 2880 × 1800, Mac M4) : 60 images par seconde avec et sans, 95 % des images sous 18 ms ; moteur de Safari : 60. Pas mesuré : un téléphone, un iPad (y limiter à un miroir s'il le faut).
- Vu : béret, tailleur, coupe, moustache, l'huissier derrière soi, le tableau des cours à l'envers. **En jeu, rien n'a changé** : la mairie n'a pas de miroir (`S.miroirs` n'existe que pour l'essai).
- **À soigner pour la suite** : vus de si près, les chapeaux sont bosselés et les revers du tailleur flous (sculptés d'après 32 × 48 pixels) ; il faudra de vraies formes pour les 5 chapeaux et les 5 tenues. L'œil est à 1,95 case, au-dessus des yeux du reflet (1,72) : le baisser devant une glace.
- L'essai se refait : `S.miroirs` par `__mvEtat()` au harnais (`app/audit-tmp`), joueur en (22, 31), miroir en (22, 33.9) tourné vers le nord.

**Reste, dans l'ordre** : l'image témoin du salon (plan, modèle Blender, jour et nuit), à juger par lui ; puis le salon.
