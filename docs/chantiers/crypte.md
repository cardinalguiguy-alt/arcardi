# La crypte de la cathédrale

**État (2026-12-28, matin) : OUVERTE aux joueurs (`AJOUTS.nefCrypte`, FermeGame.js), cinquante vues sur cinquante.** Le rendu est accepté par lui (« c'est parfait oui pour la crypte »). Ce qui est fait : `components/ferme/README.md`, journal du 28.
**Corrigé à la visite de jour** : l'escalier d'entrée était d'un blanc pur (les vues 7 et 24 ont leur propre lumière, `tools/blender/crypte.py`) et montait vers un rectangle noir (`creerJour`, `cryptePorte.js`). **À juger par lui** : la visite entière, jour et nuit. ⚠️ Une vue à refaire : effacer `cr-oeil-N-jour.webp` ET `pano-yN-jour.png` du dossier de travail (Blender saute ce qui existe), puis lancer `zsh tools/crypte-vues.sh` (Mac branché, un seul Blender).
**L'eau du puits est vivante (28, midi)** : `components/ferme/crypteEau.js`. Il l'avait vue immobile en 3D : c'était un oubli. Source qui pousse, gouttes, reflets déformés, lueur qui danse sur les murs le jour ; remous vus du dessus. Regardée de jour et à la lampe.
**Pas fait, à décider avec lui** : la mosaïque à rassembler (donnée sauvegardée), les fouilles et le tunnel, l'archéologue, le dosage de l'angoisse. ⚠️ Aucun son écouté.
Ses mots : « une crypte sur le modèle de St Genès Bordeaux aussi, ou d'autres grandes cryptes et fondations, racontant une histoire du lieu encore plus ancienne ».
⚠️ Aucune source trouvée ne mentionne une crypte à Saint-Genès de Bordeaux ; celle qui est connue est à SAINT-SEURIN. À lui confirmer.

## ⏭️ LE RENDU, DEUXIÈME ÉTAT (2026-12-28)
Ses mots : « la crypte est bonne, elle pourrait être encore un peu plus vaste. Et plus de détail pour la pierre et les aspérités, il faut que ce soit poussiéreux. Les colonnes, les dalles, les pierres doivent être plus irréguliers et détaillés. Sinon le reste est relativement bon. Poursuis, c'est sur la bonne voie. »
Puis : « un peu moins clairs aussi par endroit : la crypte doit pas être dans le même état que l'église ».
**Fait dans `tools/blender/crypte.py`** (même page : https://claude.ai/artifact/F8QkWbq3sh4eT8Ja7EpxtB) : cinq vaisseaux et sept travées (21 m sur 15, contre 15 sur 9), 21 colonnes, trois piles de la cathédrale, une seconde fosse à −1,75 m (le chauffage romain, sa passerelle), et LA ROTONDE DE LA SOURCE à −1,36 m (huit colonnes, le bassin, un puits de jour ; d'après Saint-Bénigne).
La matière, lue sur les photos de [Saint-Seurin](https://commons.wikimedia.org/w/index.php?search=crypte+Saint-Seurin+Bordeaux&title=Special:MediaSearch&type=image) : joints de chaux clairs et mangés, enduit tombé par nappes avec ses faux joints rouges, tombeaux taillés en chevrons sous un toit à quatre pans, taches noires, flaques de lumière et noir entre elles.
Chaque pierre est déformée, écornée, avec son grain ; la poussière se pose sur tout ce qui regarde le ciel ; éclats et plâtras au pied des murs, toiles d'araignée dans les arcs. Vues : `salle`, `travers`, `source`, `tombeau`, `fosse`, `chapiteau`, `sol` ; 20 millions de triangles, 40 s par image d'essai.
⚠️ Des joints NOIRS entre les pierres font un décor de plâtre : c'est la chaux claire, en retrait et irrégulière, qui fait le mur. ⚠️ Une parité tirée de deux tirages liés donnait le même chapiteau partout : varier par un pas premier avec le nombre de modèles.
**La lampe portée** (faite : `crypteLampe.js`) : la nuit, les panoramas ne montrent pas une salle éclairée mais la PIERRE vue par une lampe posée à l'œil (tout se lit, le relief y est) ; le jeu multiplie par son propre faisceau, avec une vraie carte d'ombre sur le volume.
C'est aussi ce qui permet l'ombre sans personne : un corps présent dans la carte d'ombre seulement. ⚠️ `maille` ne doit garder que les grandes formes (la scène pèse 20 millions de triangles, l'église 290 000).

## LE PREMIER RENDU (2026-12-27, nuit)
« tu proposeras un rendu possible avant de sculpter la crypte ». Quatre images de Blender au niveau de l'église (l'essai jouable ne l'était « pas du tout ») : https://claude.ai/artifact/F8QkWbq3sh4eT8Ja7EpxtB : la salle aux colonnes de jour et à la lampe (une ombre debout sur le pilier, que personne ne porte), les tombeaux, la fouille et sa mosaïque.
Le modèle : `tools/blender/crypte_reliefs.py` (rinceaux, chrisme, mosaïque, en python), puis `tools/blender/crypte.py` (usage en tête ; vues `salle`, `tombeau`, `fosse`, `chapiteau`), une demi-minute par image d'essai. La salle : 15 m sur 9, voûtes sur sept colonnes toutes différentes, fondations de la cathédrale posées en travers, trois niveaux
(la fouille à −1,20 m, la salle, les tombeaux trois marches plus bas), dalles affaissées et manquantes, cordes sur poteaux, escalier et son jour, brèche et éboulis vers le tunnel. 

## Ce que disent les sources (lues le 2026-12-27)
- **[Saint-Seurin, Bordeaux](https://fr.wikipedia.org/wiki/Basilique_Saint-Seurin_de_Bordeaux)** : un cimetière antique (épitaphe des années 365-385), une église du Ve siècle, une autre du XIe ; la crypte a trois vaisseaux, deux escaliers coudés, des sarcophages du VIe siècle
  à chrismes et à vignes, le tombeau de saint Fort. Au début du XVIIIe, on remblaie le sol : elle disparaît. Légende : l'olifant de Roland posé sur l'autel. Des colonnes et des chapiteaux gallo-romains
  ([guide Michelin](https://www.viamichelin.pt/web/Sitio-turistico/Bordeaux-33000-Basilica_of_St_Seurin-172173ac69ff)) ; bâti étudié par [Anne Michel, 2009](https://oskar-bordeaux.fr/handle/20.500.12278/81983).
- **[Jouarre](https://fr.wikipedia.org/wiki/Cryptes_de_Jouarre)** (vers 630-680) : deux rangées de trois fûts gallo-romains réemployés, tous différents, chapiteaux de marbre blanc des Pyrénées, un mur en petit appareil posé en losanges ; des tombeaux qu'on a vidés, et un où restait l'empreinte du linceul.
- **[Saint-Bénigne, Dijon](https://fr.wikipedia.org/wiki/Cath%C3%A9drale_Saint-B%C3%A9nigne_de_Dijon)** (1001-1018) : une rotonde souterraine, trois cercles de colonnes (8, 16, 24, à vérifier) ; comblée en 1792, retrouvée en 1844.
- **[Saint-Germain, Auxerre](https://fr.wikipedia.org/wiki/Abbaye_Saint-Germain_d%27Auxerre)** : une chambre centrale et un couloir qui en fait le tour ; des peintures du IXe siècle, retrouvées en 1927.
- **[San Clemente, Rome](https://en.wikipedia.org/wiki/San_Clemente,_Rome)** : le modèle de la descente dans le temps. L'église du XIIe siècle, dessous celle du IVe, dessous encore une salle romaine de 9,6 sur 6 mètres. Chaque époque a comblé la précédente pour bâtir.

## Le parti proposé : on descend de siècle en siècle
Une église inventée : aucune date donnée pour vraie, « à la manière de ». Quatre âges, un par palier, et l'eau tout en bas.
1. **La descente** : un escalier coudé dans le bas-côté sud, côté chœur, derrière une grille basse. La musique de l'orgue s'éteint à chaque marche ; l'écho raccourcit.
2. **La salle aux colonnes** (vers l'an mil ; Saint-Seurin, Jouarre) : trois vaisseaux bas, voûtes d'arêtes, douze colonnes dont aucune n'est pareille : cannelée, torse, veinée, l'une trop courte sur un socle. Entre elles, les FONDATIONS des piliers de la cathédrale, énormes, posées sans
   ménagement au milieu de la salle : on comprend d'un regard que l'église du dessus est plus jeune. Un mur garde des peintures à demi effacées.
3. **Les tombeaux** (VIe siècle) : cinq cuves de pierre, vignes et oiseaux. L'une n'a pas de nom ; son couvercle est poussé d'une main.
4. **La maison romaine** (IVe siècle) : par une brèche, un angle de pièce, des murs en losanges, une MOSAÏQUE DES QUATRE SAISONS dont il manque des morceaux ; dessous, les pilettes du chauffage.
5. **La source** : au plus bas, un bassin rond, l'eau qui va au lac. C'est pour elle que tous se sont installés là, les uns après les autres. Rien d'autre à inventer : c'est la raison du lieu.

**L'essai d'ambiance** (2026-12-27) : https://claude.ai/artifact/XMNtScWzhwmxtwrvhKhzav (three.js, tout fabriqué dans la page : volumes, matières, sons). On y marche de jour et de nuit, à la lampe ; la fuite est essayée depuis neuf endroits. Ce qu'il apprend pour le jeu : **l'ombre sans personne est un volume qui n'écrit ni couleur ni profondeur
mais projette son ombre** (`colorWrite: false`, `castShadow`) : elle grandit, glisse et se déforme toute seule avec la lampe ; une silhouette VOILÉE trouble, une tête ronde sur un corps fait un pion. ⚠️ Le trajet de la fuite se choisit UNE fois au départ : recalculé en route, il hésitait entre deux travées et ne sortait jamais.

## ⚠️ SES RÈGLES : LE JOUR ET LA NUIT (2026-12-27)
Ses mots : « pas besoin d'en faire un lieu effrayant, la journée la crypte serait éclairée, seulement la nuit la crypte serait fermée au public mais possibilité de forcer le passage en 3D discrètement si Marthe ne regarde pas. À ce moment-là on n'a que notre lampe torche et
possibilité de tomber sur des ombres chelous. Pas de gros screamer mais une ambiance un peu angoissante. […] Un bouton E permettra de remonter en courant, à partir de la 3D. »
- **Le jour** : ouverte, éclairée, paisible. On visite, on lit, on rassemble la mosaïque.
- **La nuit** : la grille est fermée. On la force depuis la vue en 3D, seulement si sœur Marthe ne regarde pas : son regard (un cône, arrêté par les piles : `N.voir`) et le bruit (courir s'entend). Prise sur le fait, elle raccompagne, sans punir : « C'est fermé la nuit. »
- **Dedans, la nuit** : la lampe torche pour seule lumière. **E : remonter en courant**, de partout et à tout moment, jusqu'à la nef.
- **Jamais** : un cri ou une image qui saute au visage, une poursuite, une perte. Rien n'attrape personne ; on remonte quand on veut.

**Ce qui fait monter l'angoisse** (PROPOSÉ ; une chose à la fois, rarement, jamais deux fois de suite au même endroit) :
1. **L'ombre sans personne** : la torche projette au mur la silhouette de quelqu'un, et il n'y a personne entre elle et le mur. On bouge la lampe, elle glisse comme une vraie ; on revient, elle n'y est plus.
2. **Le pas de trop** : nos pas résonnent ; quand on s'arrête, il y en a un de plus.
3. **La goutte qui se tait** : la source goutte sans cesse. Quand elle s'arrête, on l'entend.
4. **Ce qui a bougé dans notre dos** : le couvercle de la tombe sans nom, un peu plus ouvert qu'à l'aller ; une statue tournée vers nous.
5. **L'orgue** : une seule note, très grave, tenue, tout là-haut ; il n'y a personne à la console.
6. **La lampe qui faiblit** près de la tombe sans nom, et reprend dès qu'on s'éloigne.
7. **À deux, on ne voit pas la même chose** : l'ombre n'apparaît que chez l'un (« tu l'as vue ? »). Tirée chez chacun : rien sur le réseau.
8. **La remontée** : en courant, le faisceau saute, le souffle s'entend, et les pas de derrière accélèrent aussi, puis s'arrêtent net à la grille. Marthe, en haut : « Vous êtes tout pâle. »
On n'explique jamais les ombres. Le jour, au même endroit, un détail peut répondre (une tombe à la même silhouette) : c'est au joueur de faire le lien.
⚠️ Un réglage pour qui n'aime pas ça : dans `AJOUTS`, les ombres ont leur propre interrupteur ; sans elles, la crypte de nuit n'est que sombre.

## ⚠️ LE SOL, LE TUNNEL, LES FOUILLES (Guillaume, 2026-12-27, après l'essai)
Ses mots : « le sol est trop plat et préparé pour être une bonne crypte. […] Au bout de la crypte il faudra imaginer un très long tunnel de roches inquiétant qui mène à des grottes anciennes, ou à un mystère. Une zone inaccessible qu'il s'agira d'excaver et de libérer pour découvrir des galeries antiques et des salles souterraines. »
Et sur la qualité : l'essai n'est « pas du tout au niveau du reste de l'église ». Il ne servait qu'à l'ambiance ; le vrai lieu se sculpte et s'éclaire dans Blender, comme l'église.

**Le sol** : jamais un dallage neuf. Des dalles de tailles inégales, affaissées, basculées, creusées au passage ; par plaques elles manquent, et l'on marche sur la terre battue ou sur le rocher ; des marches usées au milieu ; des flaques dans les creux ; des dalles de tombes de guingois. Plus on descend, moins il est fait de main d'homme : dalles, terre, roche nue.
La marche doit suivre ce relief (la hauteur se lit sous les pieds, rien sur le réseau).

**L'étendue et les cordes** (ses mots : « la crypte doit être plus étendue, avec des zones protégées par des cordes de sécurité ou chaînes comme à Bordeaux St Seurin ») : plus vaste que l'essai (21 mètres sur 9), qui n'avait qu'une salle et une pièce : des chapelles latérales, un couloir qui fait le tour (Auxerre), des recoins où l'on n'entre pas.
Des cordes entre des poteaux de laiton, des chaînes sur des bornes : devant les tombeaux, autour de la mosaïque, au bord des fouilles ouvertes, avec leur petit écriteau. On regarde par-dessus, on ne passe pas : de jour. **De nuit, on peut les enjamber** (PROPOSÉ) : ce qu'on n'atteint jamais le jour devient ce qu'on vient voir la nuit ; une chaîne qui se balance encore quand on arrive fait une peur de plus.
⚠️ Une corde entre dans la collision, et doit se voir de la même place en vue du dessus et en 3D. À regarder avant de dessiner : des photos de la crypte de Saint-Seurin, pour copier leurs vraies cordes.

**Différentes profondeurs** (demandé par lui) : jamais un seul plan. Trois ou quatre niveaux qui se voient l'un l'autre : la salle aux colonnes, deux ou trois marches plus bas les tombeaux, une fosse de fouille ouverte où l'on voit d'en haut les murs romains, la maison en contrebas, la source au fond, puis le tunnel qui plonge. On domine avant de descendre.
Des passerelles de bois sur les fosses, des échelles d'archéologue. La hauteur d'un joueur se lit sous ses pieds ; ⚠️ une passerelle au-dessus d'une fosse est une case à deux sols (`docs/PIEGES.md`).

**Le tunnel** : au bout, derrière la source, un éboulement. On sent l'air passer entre les pierres, la flamme penche : il y a quelque chose derrière. Une fois ouvert, un boyau très long, taillé puis naturel, où l'on ne voit jamais le bout : il tourne, se resserre, descend ; des étais, des coups de pic, des niches de lampes noircies. Puis il s'ouvre d'un coup sur le vide.
**Derrière** : galeries antiques, salles souterraines, grottes. La lampe n'atteint pas l'autre bord.

**Le modèle réel : [Naours](https://atlasobscura.com/places/cite-souterraine-de-naours-underground-city-of-naours) (Somme)**. L'entrée bouchée par un effondrement, oubliée, retrouvée en décembre 1887 par l'abbé Danicourt ; [déblayée avec l'aide de toute la population](https://fr.geneawiki.com/wiki/80584_-_Naours), [dix-huit ans de travaux](https://www.inrap.fr/sites/inrap.fr/files/atoms/files/cp_souterrains_naours_14-18.pdf) ;
28 galeries, 300 chambres, plus de deux kilomètres. Aussi, tout près de Bordeaux : [Saint-Émilion](https://www.showcaves.com/english/fr/subterranea/SaintEmilion.html), une église de 38 mètres creusée dans le rocher, des catacombes dessous, l'ermitage d'un moine ; et [Aubeterre](https://fr.aleteia.org/2018/04/09/saint-jean-daubeterre-leglise-souterraine-la-plus-vaste-deurope/), une nef taillée dans la falaise.

**Les fouilles, un ouvrage de toute la ferme** (PROPOSÉ) : on déblaie ENSEMBLE, comme à Naours. Chaque soirée fait avancer le front : on dégage les pierres, on étaie (le bois vient de la scierie de Tristan), on éclaire. Par paliers, chacun ouvrant une salle et livrant un objet ; l'archéologue tient le journal des fouilles, les habitants en parlent, certains descendent voir.
Un palier se mérite sans s'éterniser : une soirée à deux doit toujours ouvrir quelque chose. Le mystère de la ville (`docs/PROJETS.md` §26) trouve là son bout. ⚠️ L'avancement est une donnée sauvegardée : sa forme est à valider par lui avant d'écrire.
**L'ordre de fabrication** : la crypte d'abord, avec l'éboulement au fond, qu'on voit sans pouvoir passer (la promesse) ; les fouilles ensuite, comme un second chantier.

## Ce qu'on y fait
- **Porter la lumière** (la nuit) : une lampe torche ; elle éclaire à quelques pas, fait bouger les ombres des colonnes, et rase les gravures qu'on ne voit pas autrement. À deux, chacun sa lampe : on voit deux fois plus.
- **Rassembler la mosaïque** : les tesselles manquantes se trouvent dans la vallée, une saison à la fois. L'ouvrage est commun à la ferme. Il peut porter le mystère de la ville (`docs/PROJETS.md` §26). ⚠️ Donnée sauvegardée : sa forme est à valider avant d'écrire.
- **Un seul gardien**, une archéologue qui fouille : elle brosse, note, s'interrompt pour montrer. Franz (§29) y aurait sa plus belle halte.

## La technique
Le modèle est la chambre des cloches : la même zone `nef`, un autre morceau de l'axe (`clocher.js`, x > 90), donc rien de plus sur le réseau. Vue du dessus et vue en 3D (`nefMonde.js`, qui sait déjà ouvrir un second lieu). Une salle basse et sans soleil demande moins de points de vue que
la nef ; la lampe portée est une vraie lumière ajoutée au volume, ce que le moteur ne fait pas encore : l'essayer EN PREMIER, sur une salle grise. Sons : l'écho court, la goutte, l'orgue assourdi.

**La descente et la poussière (2026-12-30).** La crypte se prépare dès qu'on est à treize cases de la grille (`approcheCrypte`, nefJeu.js) : le volume et ses programmes sur un ordinateur, les fichiers seulement sur une tablette. Sur un ordinateur, la nef et la crypte gardent leur volume quand on passe de l'une à l'autre ; on rend la crypte à vingt-six cases. Mesuré avec un réseau ralenti à 20 Mbit/s, de la grille à l'image : 5,1 s avant, 2,5 s après ; 2,8 s sur l'écran d'une tablette.
La poussière dans le faisceau : `lampe`, nefEffets.js (8 000 grains, 4 000 sur tablette, un seul dessin) ; interrupteur `nefEffets`. Refaite le soir même sur son retour (« bien trop gros, des mouvements trop similaires ») : plus fins, chacun sa direction et ses rythmes. Le 31, « encore trop des lucioles » : ni clignotement, ni jaune, ni éclat uniforme.
Les textures en marchant (toutes les vues en 3D, `devant`, nefMonde.js) : on demande les images de l'endroit où l'on sera une seconde plus tard. Même marche de dix secondes et demie dans la crypte, réseau ralenti : 1,70 s sans toutes les images avant, 0,68 s après. **Proposé, pas fait** : voir les marches défiler à la place du noir de deux secondes.

## Ce qui reste à trancher avec lui
1. La mosaïque à rassembler : oui, non, plus tard. 2. Les idées d'angoisse à garder. 3. Ce qu'il y a au bout du tunnel, et si l'on creuse ensemble, palier par palier. Puis des maquettes (la salle aux colonnes, la mosaïque, la source), comme pour la cathédrale.
