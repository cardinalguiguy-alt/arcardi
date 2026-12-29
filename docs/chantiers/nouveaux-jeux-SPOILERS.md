# ⛔⛔⛔ GUILLAUME, NE LIS PAS ⛔⛔⛔

# TOUT EST RÉVÉLÉ ICI : L'HISTOIRE, LES ÉNIGMES, LES SOLUTIONS, LA FIN

# Ta version, sans rien dévoiler : `nouveaux-jeux.md`

.

.

.

.

.

.

.

.

**Pour l'agent qui construira.** Rien n'est codé ni validé (2026-12-29). Lis d'abord `nouveaux-jeux.md`.
⚠️ Ne révèle rien à Guillaume : ni dans une réponse, ni dans un titre de commit, ni dans `nouveautes.js`, ni dans le README de la ferme, ni dans les noms du menu dev. Dis « la scène 3 », jamais ce qui s'y passe.
Ce qui est marqué INVENTÉ n'existe pas dans le jeu.

---

# 1. L'IMAGE ET LE SON : LE SCÉNARIO COMPLET

## L'histoire en dix lignes

Il y a longtemps, deux enfants de Valley Town passaient l'été dans la maison du bois de l'est, celle qu'on dit hantée. Madame Odile Verrier (INVENTÉE), qui montrait autrefois des images de village en village, leur avait prêté ses deux appareils : une lanterne magique et un phonographe.
Le grand peignait des plaques de verre. La petite enregistrait des cylindres. Ils préparaient un spectacle pour toute la ville : lui l'image, elle le son.
Le soir venu, chacun a reçu le même mot : « Rendez-vous là-haut, à la nuit. » **Pour lui, « là-haut » était le grenier. Pour elle, c'était le clocher.** Ils ont attendu chacun de leur côté, toute la nuit. Chacun a cru que l'autre n'était pas venu. Le spectacle n'a jamais eu lieu.
Ils ont grandi, ils vivent toujours ici, ils se disent bonjour poliment. **Lui, c'est BARNABÉ, l'huissier de l'hôtel de ville. Elle, c'est SŒUR MARTHE.**
La lueur au pignon de la maison hantée, une nuit sur trois, c'est Barnabé qui remonte allumer la lanterne et regarder les plaques muettes.

**Le thème et la règle du jeu sont la même chose** : le même mot, deux personnes, deux images dans la tête. Les joueurs résolvent l'histoire en faisant ce que les deux enfants n'ont pas fait : se parler.
Pas de méchant, pas de malédiction, pas de fantôme, pas de magie : deux vieux appareils et un malentendu.

## Ce que le jeu montre déjà, et sur quoi on s'appuie

- La lueur : `ruinGhostOn` (`components/ferme/lumiere.js`), une nuit sur trois, entre 21 h et 4 h.
- Barnabé « remonte la pendule même quand elle marche » (ragot du salon, `fermeStrings.js`).
- Le tableau des sonneurs du clocher : « 2009 · Sœur Marthe. Une seule fois. C'était très bien. »
- Marthe adore la musique et « ne dort plus » avant un concert. Tous deux sont guides : l'un montre, l'autre raconte.

⚠️ **À vérifier avant d'écrire** : où est Barnabé les nuits de lueur (il ne doit jamais être à deux endroits), où est Marthe le soir, et qu'aucun texte ne leur donne déjà une autre enfance.
⚠️ **Ne jamais expliquer les ombres de la crypte** : c'est une règle de Guillaume (`crypte.md`). Cette histoire explique la lueur de la maison, et rien d'autre.

## Les appareils

- **La lanterne** : son porteur voit la scène, et elle seule. Elle devient nette quand il se tient où le peintre se tenait. La netteté est une distance continue, pas un seuil. L'autre joueur ne voit qu'un faisceau et une tache floue.
- **Le phonographe** : son porteur entend la scène, avec des sous-titres et une flèche vers l'endroit d'où vient le bruit. L'autre n'entend qu'un grattement.
- **Le carnet de régie** : l'écriture d'enfant de la petite. Il dit où aller, par un dessin, et quel geste faire. À deux, chacun peut l'ouvrir ; à trois, il a son porteur.
- On s'échange un appareil face à face. Une boucle dure 8 à 12 secondes et se rejoue sans fin.

**Raconter la scène** : une planche partagée de trois vignettes à remplir avec des images, pas du texte : qui, quoi, dans quel ordre. Chacun pose, chacun confirme.
Une erreur ne coûte rien. Si deux vignettes sur trois sont justes, le jeu le dit. Après trois essais, le carnet montre un détail de plus.
**Juste : l'image et le son se rejoignent, chez tous, en couleurs, grandeur nature.** C'est la récompense de chaque scène.

---

## ÉPISODE 1 — DEUX CAISSES (40 à 50 min)

**L'accroche.** Clémence, la géomètre, veut mettre à jour ses plans. Une maison du bois n'a pas été mesurée depuis des années. Elle confie la clé : « Regardez si le plancher tient. » Une raison simple, un geste simple.

**Scène 1, le grenier** (tutoriel ; décor à bâtir, une seule pièce).
- Deux caisses pareilles. Chacun en ouvre une : lanterne, phonographe. À trois, le carnet est dans le couvercle.
- *Image* : un grand et une petite soulèvent un drap ; elle éternue. *Son* : un éternuement, un « chut ! », puis « à toi la lumière, à moi le bruit ».
- *Troisième rôle* : fermer les volets, sinon on ne voit rien.
- **Solution** : drap, éternuement, partage. On apprend que le grand a l'image et la petite le son.
- Un détail à ne pas souligner : la lanterne est tiède et n'a pas de poussière. Quelqu'un est venu récemment.

**Scène 2, le quai de la gare.**
- *Image* : la petite se bouche une seule oreille, le grand agite la main, un train part. *Son* : deux coups de sifflet, la vapeur, puis un cylindre qu'on change en vitesse.
- *Troisième rôle* : se tenir où le chef de gare se tenait, d'après le dessin du carnet.
- **Solution** : elle tend le cornet, le train siffle, il fait partir la vapeur trop tôt et elle râle. Ils enregistrent le début du spectacle : un départ.

**Scène 3, la nef.**
- *Image* : le grand peint, assis ; la petite marche sur le labyrinthe en comptant sur ses doigts. *Son* : l'orgue, et des pas qui s'arrêtent trois fois.
- *Troisième rôle* : marcher le labyrinthe et s'arrêter quand les autres le disent.
- **Solution** : les trois arrêts tombent sur trois notes, mi, sol, la. Ce sont celles des trois cloches : il faut monter au clocher.

**Scène 4, la chambre des cloches** (fin de l'épisode).
- *Image* : trois cloches se balancent l'une après l'autre, la grande, la petite, la moyenne. Muette, elle ne dit pas le rythme. *Son* : une note longue, deux brèves. Il ne dit pas quelle cloche.
- **Solution** : sonner Aurore longuement, puis Luce et Josèphe, brèves. On le fait avec les vraies cordes. L'ordre compte, pas la seconde près : l'hôte accepte tout ce qui suit l'ordre.
- Les pigeons s'envolent du nid. Dessous, une boîte de fer : quatre plaques, quatre cylindres, et un mot à demi effacé, « Rendez-vous là-h… ».
- *Dernier son* : la petite, vexée : « Un jour, je la sonnerai. Une seule fois. » **C'est l'indice qui désigne Marthe** : le tableau du clocher, au mur juste à côté, porte ces mots. Ne pas le signaler.

## ÉPISODE 2 — QUI ÉTAIENT-ILS ? (40 à 50 min)

La question change : ces deux enfants, qui sont-ils devenus ? Le carnet s'ouvre sur une double page : huit portraits d'habitants, deux places vides.

**Scène 5, le hall de l'hôtel de ville.**
- *Image* : la petite tient un tabouret, le grand tourne une clé dans la pendule. *Son* : douze crans, puis « quand je serai grand, c'est moi qui la remonterai ».
- *Troisième rôle* : compter les crans et tourner autant de fois la vraie clé.
- **Solution** : la clé, les douze crans, la promesse. **C'est l'indice qui désigne Barnabé.** Il est à trois mètres pendant la scène. Si on lui parle juste après : « Douze tours. Ni onze, ni treize. »

**Scène 6, le salon de coiffure.** (Le salon d'autrefois, un autre coiffeur : INVENTÉ.)
- *Image* : le peintre est vu **dans la glace**. Il semble gaucher. *Son* : le coiffeur dit « pose cette main droite, petit, tu vas mettre de la peinture partout ».
- **Solution** : il est droitier. La scène élimine Fernand, à qui l'on donne la gauche, et montre qu'une image seule peut tromper.
- *Troisième rôle* : tourner le vrai fauteuil jusqu'à ce que le reflet corresponde.

**Scène 7, la crypte, de jour.**
- *Image* : les deux enfants gravent une pierre près de la source ; un dos cache la seconde lettre. *Son* : deux grattements, « la mienne est plus pointue », la source.
- *Troisième rôle* : raser le mur avec la lampe pour faire sortir la gravure (⚠️ vérifier que la lampe éclaire aussi le jour ; sinon, une bougie de Marthe).
- **Solution** : un B et un M. À côté, on distingue le début d'une étoile, l'image de la dernière plaque.

**La double page.** On place deux portraits.

| Portrait | Pourquoi on y croit | Ce qui l'écarte |
|---|---|---|
| Toinou | il se souvient du spectacle promis | il attendait devant, avec Josette |
| Fernand | il a mesuré la maison autrefois | il est gaucher |
| Mireille | un M | une petite joueuse de boules se voit au fond de la scène 2 |
| Maître Aurélien | il fredonne mi, sol, la | il est arrivé adulte |
| Théodore, au tableau des sonneurs | « pour voir », en 1988 | il a sonné, il n'avait rien promis |
| Léonie | elle a l'ancien registre | trop jeune |
| **Barnabé** | un B, la pendule, droitier | |
| **Marthe** | un M, « une seule fois » | |

⚠️ Tout ce tableau est INVENTÉ (Fernand gaucher, Aurélien arrivé adulte, l'âge de Léonie…), sauf la pendule et le tableau des sonneurs : vérifier chaque ligne contre `fermeStrings.js`.
On demande aux habitants : chacun répond en deux phrases au plus. **Solution : Barnabé et Marthe.** L'erreur ne ferme rien : la personne choisie sourit et donne ce qui l'écarte.
**Fin de l'épisode** : par la fenêtre du salon ou de la rue, la lueur s'allume au loin. Quelqu'un est là-haut.

## ÉPISODE 3 — LÀ-HAUT (40 min)

Il faut une nuit de lueur : l'épisode la choisit lui-même. ⚠️ Ne force pas le ciel ni la date de la ferme ; donne à l'épisode sa propre lueur, partagée par tous.

**Scène 8, les deux versions, au même moment.** Les joueurs se séparent. L'un monte au grenier, l'autre au clocher.
- Barnabé, devant la lanterne : « Je l'ai attendue ici, là-haut, jusqu'au matin. Elle n'est pas venue. »
- Marthe, sous les cloches : « Je l'ai attendu là-haut, jusqu'au matin. Il n'est pas venu. »
- *Troisième rôle* : il est sur la place avec le carnet, où se lit enfin le mot entier : « Rendez-vous là-haut, à la nuit. »
- **Solution** : les joueurs se racontent ce qu'ils entendent, et comprennent. **Chacun a eu raison, à deux endroits.** Personne dans la ville ne pouvait le savoir : eux seuls ont les deux moitiés.
- **Le geste** : allumer la lanterne à la fenêtre du grenier, vers le clocher, et sonner la cloche vers la maison. Chacun des deux vieux amis reçoit enfin le signal de l'autre. Aucun menu, aucun choix de réplique.
- Ils descendent. On marche avec eux jusqu'à la place, pour de vrai. Ils se rejoignent : « Tu étais où ? » « Là-haut. » Ils rient. Rien de plus.

**Scène 9, la séance.** La ville entière vient s'asseoir. Un drap est tendu sur la place, là où elle est libre selon la saison.
- L'un projette, l'autre tourne la manivelle, le troisième éteint les lampadaires. On remet les scènes dans l'ordre vécu ; se tromper fait rire la salle, et on reprend.
- Les scènes jouées défilent, image et son réunis.
- **La dernière plaque est vide.** Ils ne l'avaient jamais peinte. La lumière blanche tombe sur le drap, et l'ombre de celui qui passe devant s'y dessine : la tienne, avec ton chapeau. Puis celle de ton ami. Puis tous les habitants viennent faire des ombres. **La fin du spectacle, c'est vous.**

**Ce qui reste dans la ville** : la lueur du pignon devient chaude ; Barnabé et Marthe parlent l'un de l'autre dans leurs répliques ; une nouvelle ligne au tableau des sonneurs, avec le nom des joueurs ; la lanterne chez soi, comme décoration ; de temps en temps, un soir, une courte séance sur le drap.

---

## À deux, à trois, tout seul

- **À deux** : image et son ; le geste du carnet revient à qui a les mains libres.
- **À trois** : le carnet et le geste sont un vrai rôle dans chaque scène. On propose l'échange à la fin de chacune, sans l'imposer.
- **À plus de trois** : les autres voient les scènes réunies et la séance.
- **Seul** : on porte les deux appareils, un à la fois. La règle de la ferme est tenue : jamais une serrure à deux (`docs/PROJETS.md` §15). Scène 8 : on va voir l'un, puis l'autre.

## Si quelqu'un se déconnecte

- Son appareil revient dans la caisse, posée près des autres. N'importe qui le reprend, la scène continue.
- L'état est sauvé après chaque scène et chaque vignette juste. À son retour, il retrouve la scène en cours et la planche.
- L'hôte part : le relais d'hôte qui existe s'applique. L'état doit donc tenir dans l'état partagé, jamais chez le seul hôte.
- Pendant la séance, elle continue avec ceux qui restent, et peut être rejouée.

## Comment (proposé, à vérifier dans le code)

- **Forme** : celle de `services.js`. Une table de scènes, des fonctions pures que l'hôte appelle, l'état dans le JSON de la ferme (`shared.lanterne`, par exemple). **Aucune migration.** ⚠️ Faire valider la forme de cette donnée sauvegardée.
- **Réseau** : une requête par geste (prendre, donner, poser une vignette, confirmer, jouer). La boucle est locale, datée à la réception. Aucun message périodique, aucune comparaison d'heures entre deux machines.
- **Projection en 3D** : `nefMonde.js` peint déjà des panoramas sur un volume, et `crypteLampe.js` a déjà une carte d'ombre. La lanterne est une image de plus, projetée depuis sa position. À essayer EN PREMIER.
- **Images animées** : des silhouettes de lumière en planches, six à dix poses par geste. Vérifier `docs/PIEGES.md` sur les textures à étages et les caches.
- **Vue du dessus** : le faisceau et la scène au sol, en plus simple. Tout doit pouvoir se finir sans la 3D.
- **Son** : bruits fabriqués et sous-titres ; aucune voix enregistrée. Un réglage « sans son » montre une onde et une flèche.
- **Entrée directe** : depuis le salon de jeux, sans avoir avancé dans la ferme. Un interrupteur dans `AJOUTS`.

**Ordre** : 1. l'essai dans la nef, avec une scène jetable (deux personnages et un parapluie, sans lien avec l'histoire) ; 2. les scènes 1 et 4 ; 3. l'épisode 1 entier, joué par lui ; 4. la suite seulement s'il en redemande.
**À mesurer à l'essai** : le temps pour raconter une scène (viser 3 à 6 minutes), et qui parle. Si l'un se tait plus d'une minute, son rôle est trop pauvre.

---

# 2. LE TRAIN DE NUIT : L'ESSENTIEL

**Le fil.** Une vieille dame, Solange (INVENTÉE), prend le train de nuit à chaque voyage et ne descend jamais. Elle regarde toujours du même côté, au même endroit, avec une montre.
**Le secret.** Elle a été la garde-barrière d'une petite halte fermée depuis longtemps. Elle vérifie si le train passe encore à l'heure devant sa maison.
**La fin.** Les joueurs retrouvent le quai sous les ronces, réparent la lanterne, et le train s'y arrête. Une nouvelle halte reste sur la ligne. Solange descend enfin, et invite les voyageurs à boire une soupe.

**Les rôles.** Conducteur : charbon, vitesse, signaux ; il voit loin devant et n'entend rien. Contrôleur : les voyageurs ; trop de secousses renverse le thé. Troisième : carte, neige, aiguillages. À deux, le conducteur lit la carte à l'arrêt.
**Trois trajets.** La neige (Solange compte à voix basse ; elle s'arrête toujours au même kilomètre). Le brouillard (elle reconnaît la courbe avant tout le monde : elle connaît la ligne de l'intérieur). La panne (on s'arrête en rase campagne, juste devant la halte).
**Les énigmes.** Rendre un bagage à son voyageur d'après son contenu ; trouver qui a tiré l'alarme (le chien, pour un gâteau) ; dater une photo de la halte d'après la hauteur d'un arbre.
**Fausses pistes.** Une inspectrice, une voleuse, une voyageuse perdue.
**Déconnexion.** Le poste vide passe en automatique, lentement ; le train ne peut pas dérailler.

# 3. DIAPASON : L'ESSENTIEL

**Le secret.** Le conservatoire est lui-même un instrument. Ses couloirs sont des tuyaux, et le vent de la vallée le fait jouer. La voix entendue à travers le mur au premier chapitre est celle de l'autre joueur, déformée par le bâtiment.
**Pourquoi il est scellé.** Sa directrice, Hélène Marchand (INVENTÉE), a tout fermé avant de partir pour protéger les instruments de l'humidité, et a laissé un parcours à ses élèves pour rouvrir. Personne n'est venu le faire.
**Les chapitres.** 1. Le réveil (il existe). 2. La salle des vents : l'un ouvre des volets, l'autre entend la note changer. 3. L'atelier : réparer un instrument dont chacun a la moitié. 4. La grande salle : les deux ailes se rejoignent, on se voit enfin.
**La fin.** On joue le bâtiment à deux ou trois, sans faute possible, et les portes s'ouvrent.
**À trois.** Une aile du milieu, l'archive, dont le joueur voit les tuyaux relier les deux autres.
**Fausses pistes.** Un fantôme, un prisonnier, un troisième élève. **Pour les oreilles moins sûres** : chaque note a aussi une couleur et une vibration visible.
**Déconnexion.** On attend au dernier cadenas ouvert. ⚠️ Garder l'avancement entre deux soirées pourrait demander un changement de base : son accord d'abord.
