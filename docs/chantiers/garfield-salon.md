# La Maison Garfield et le salon de Froufrou : y entrer, s'y habiller et s'y faire coiffer entre amis, en 2D et en 3D

Demande (2026-12-27) : « oui commençons salon garfiels, version 2D très poussée et 3D Aussi à prévoir, on réfléchit bien ». Avant, pour tous les intérieurs : « sois ambitieux », « j'aime les interactions avec les employés
et guides », « je dois être wowed ».

**Décidé par lui** : l'ordre (après la mairie, avant le tribunal) ; une 2D très poussée ET une vue en 3D ; réfléchir avant de coder.
**Son oui le 2026-12-27 (« commence oui »)** au plan entier et aux trois choix recommandés (Leo ouvre les autres jours ; tenues prêtées au défilé ; coupe surprise qu'on peut refuser).

**Ne doit pas changer** : les deux façades peintes ; Carla (`noKick`, ses jours), Leo, Froufrou, leurs répliques et leur caractère ; les prix ; les cinq étapes de chaque commerce (`garfieldStage`, `salonStage`) ;
les `req` d'achat (`wardrobeBuy`, `wardrobeWear`, `salonSet`, `skinSet`) et la chaîne `look`, seule source de l'apparence. Aucune manipulation Supabase.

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
