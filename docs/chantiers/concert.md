# LE CONCERT DANS LA CATHÉDRALE — fiche de chantier (ouverte le 2026-12-25 ; les trois lots FAITS le 2026-12-26)

**Ce qu'un joueur pourra faire de plus** : venir un soir à la cathédrale, s'asseoir dans le public, écouter l'air de Guillaume et regarder les musiciens le jouer en 3D.

## La demande (ses mots)
« une transcription de bach que j'ai faite […] qui ne se jouera pas à l'orgue mais au concert de l'église. il faudra juste ajouter un peu de reverb. et un orchestre baroque » · « Le son restera le même. » ·
« Les chanteurs et musiciens élégants et du public. également regardable En 3D. Et mouvements cohérents avec les voix utilisées, je pense au rythme de la viole, et des chanteurs et choeurs aigus (la voix soprano
peut être représentée par un petit choeur de jeunes chanteurs) » · « regarde la netherland bach society qui enregistre dans des églises » · « pas besoin de tous les musiciens pour cette partie. considère la taille
idéale, réaliste mais pas complet ».

## Décidé par lui
Son MP3 est le son du concert, avec un peu de réverbération. Seulement les musiciens de cet air. Un petit chœur de jeunes chanteurs pour la voix de soprano.

## Ses quatre réponses (2026-12-26 : « oui, commence », sur les quatre recommandations)
1. **Quand** : un soir sur trois. **PAS à 19 h : « ce sera plus tôt »** (2026-12-26). Puis, le même jour : **« gardons 17 h »**. Un seul chiffre (`DEBUT`, concert.js), et aucun texte ne l'écrit en dur.
   Bornes : la musique dure 4 h 34 du jeu, les portes ouvrent 1 h 30 avant ; `verify-concert` vérifie que la séance du matin de maître Aurélien est finie et que tout le monde est sorti avant 2 h, l'heure où le jour change.
2. **Habits** : musiciens et baryton en habits de 1725 ; petit chœur en robe rouge et surplis blanc (la photo de Naarden ; il se détache de loin).
3. **Qui** : une troupe invitée, maître Aurélien au petit orgue, les enfants du village au chœur.
4. **La vue** : le premier rang, puis deux vues proches (les chanteurs ; la viole et les flûtes).
5. **La réverbération** : « pas trop, elle est déjà incluse dans le fichier musescore ». Presque rien n'est ajouté dans la nef, un soupçon en s'éloignant ; un seul réglage, `PIERRE` (sonConcert.js).

## Tranché par moi (réversible)
**Onze personnes** : deux flûtes traversières, une viole de gambe à sept cordes, un petit orgue positif, le baryton, six jeunes chanteurs. Pas de chef : le violiste donne le départ d'un signe de tête. Ni théorbe ni
contrebasse : on ne les entend pas dans le MP3. Un interrupteur `AJOUTS.concert`. Aucun message réseau : tout se déduit de l'heure et du jour, comme maître Aurélien (`organisteA`).

## La musique, mesurée (fichiers dans `~/Downloads`, `j-s-bach-johannes-passion-bwv-245a-…` : `.mp3`, `.mid` ; ne jamais toucher à son `.mscz`)
Fa mineur, quatre temps, 65 noires par minute (une double croche = 0,23 s). MP3 : 224,5 s, la musique finit à 219,2 s, crête 0,59. Le MIDI va avec, 0,08 s plus tôt, sans dériver : il ne sert qu'aux gestes.

| Partie | Joue (secondes) | Ce que ça donne à voir |
|---|---|---|
| Viole, 1 012 notes | 1-219, presque sans repos | jusqu'à 4,7 coups d'archet par seconde ; 275 notes en doubles cordes ; 36 sauts d'une octave ou plus (la main gauche descend le manche) |
| Baryton, 541 notes | 14-17, 22-97, 103-210 | longues vocalises en doubles croches, bouche ouverte ; 17 respirations de plus de 0,25 s |
| Flûtes, 225 et 214 | 34-97, 114-200, 202-210 | la moitié des attaques ensemble : elles se répondent, donc se regardent |
| Petit chœur, 53 notes longues | 33-42, 52-59, 76-83, 87-94, 114-122, 129-137, 153-161, 174-181 | huit phrases, une note par temps : une respiration commune avant chacune |
| Positif | 2-57, 96-104, 135-146, 198-219 | des accords ; mains sur les genoux entre 104 et 135 s |

À 196-201 s tout ralentit puis s'arrête presque (17 à la noire) : c'est LE moment à jouer, tous se regardent, puis la viole fait repartir.

## Références, et ce qu'on en garde
- **Netherlands Bach Society, Grote Kerk de Naarden** (https://www.bachvereniging.nl/en/bwv/bwv-245-ii : la version de 1725, avec CET air, dir. R. Jacobs ; https://www.bachvereniging.nl/en/bwv/bwv-244). Vu sur leurs photos, pas
  en vidéo. Une estrade sombre, haute d'une marche, devant la clôture de bois du chœur. Le positif, un coffre de bois sculpté, au centre et en retrait ; les flûtes derrière à gauche du centre ; les violes à droite ; les solistes devant, au
  bord, ASSIS quand ils ne chantent pas. Les chanteurs tiennent un livre noir à hauteur de poitrine, bouche grande ouverte, et lèvent les yeux. Le chœur d'enfants (six) en robe rouge et surplis blanc, debout sur
  un gradin derrière les musiciens. Lumière : lustres de laiton à bougies au premier plan, piliers éclairés d'en bas, fond sombre.
- **Flûte, la tenue** : Hotteterre, 1707, chapitre I (https://fr.wikisource.org/wiki/Principes_de_la_flute_traversiere,_ou_flute_d%27Allemagne,_de_la_flute_%C3%A0_bec_ou_flute_douce_et_du_haut-bois,_divisez_par_traitez).
  Corps droit, tête un peu tournée vers l'épaule gauche, coudes et épaules bas, pied gauche avancé, poids sur la hanche droite, flûte presque droite, à peine baissée du côté de la patte. **Aucun mouvement du corps ni de la tête
  pour battre la mesure** : on anime le souffle et les doigts, pas un balancement.
- **Flûte, l'objet** : quatre morceaux, buis ou bois sombre, bagues d'ivoire ou de corne, une seule clé ; 60 à 67 cm au catalogue de la collection Bate, Oxford (https://bate.web.ox.ac.uk/files/flutespdf).
- **Viole, l'objet** : sept cordes (son si grave, sous le do du violoncelle, l'exige), frettes de boyau, épaules tombantes, dos plat. Caisse 69 × 40 cm, taille 23,5, corde 70 (https://earlymusicshop.com, Lu-Mi d'après Bertrand) ;
  hauteur 132 cm pour celle du Metropolitan Museum, vers 1720 (https://metmuseum.org/toah/works-of-art/89.4.1343). Un facteur de Leipzig, Martin Hoffmann : caisse 64,5 (https://www.vdgsa.org).
- **Viole, le geste** : tenue entre les jambes, sans pique ; archet par-dessous, paume en l'air, courbé vers le dehors. Le POUSSÉ est le temps fort, à l'inverse du violoncelle ; l'avant-bras va d'avant en arrière, le poignet suit
  (https://en.wikipedia.org/wiki/Viol ; https://jwilzewske.blogspot.com/2008/02/en-garde-viola-da-gamba-bow-biomechanics.html : un blog de gambiste, seule source trouvée pour le poussé).
- **Positif** : 86 × 87 × 65 cm vers 1700 (https://www.metmuseum.org/art/collection/search/505725) ; on joue assis derrière et on voit les autres PAR-DESSUS (https://www.schuke.de/?p=3981) : maître Aurélien fait face au public.
- **Habits de 1725** : habit long, veste brodée, culotte, perruque poudrée déjà moins volumineuse (https://fashionhistory.fitnyc.edu/1720-1729/) ; un modèle probablement allemand, velours bordeaux et brocart d'or
  (https://collections.lacma.org/object/22353). **Non établi** : l'habit des garçons de Saint-Thomas à l'église. Leur règlement de 1733 (en anglais, fouillé par mots : manteau, perruque, chapeau, col) n'en dit rien ; une seule page parle de manteau sombre et de perruque, en ville.

## Où, dans la cathédrale
La croisée est vide et mesure 11 cases sur 12 (x 45-56, y 36-48), juste devant les chaises (premier rang x 43,4), sous un lustre. À poser d'abord dans Blender, puis à regarder du premier rang :
estrade x 48,3-54,2, y 38,6-45,6 ; positif au fond (52,2 ; 42) ; flûtes à gauche (50,4 ; 39,3 et 40,4) ; baryton devant (48,9 ; 41,2) ; viole à droite (49,8 ; 43,6) ; petit chœur sur un gradin derrière elle (52,9 ; 43,7 à 45,3).
Le passage reste libre des deux côtés de l'estrade.

⚠️ **La vue assise d'aujourd'hui est trop loin** : son œil est à x 31, un musicien y ferait 10 % de la hauteur de l'écran. Du premier rang, 27 %. Il faut donc au moins UNE vue neuve, quelle que soit sa réponse à la question 4.

## Les gestes : une table fabriquée depuis le MIDI (`tools/build-concert.py`), rien au hasard
- **Viole** : un coup d'archet par attaque, poussé sur le temps fort, longueur selon la durée ; la main gauche suit la hauteur de la note.
- **Souffles** : les flûtes et le baryton prennent l'air juste avant chaque phrase ; le petit chœur ensemble, un temps avant (0,9 s), après avoir levé les livres.
- **Regards** : les flûtes entre elles, tous vers la viole aux départs et au ralenti ; ceux qui se taisent écoutent.
- **Public** : immobile, quelques têtes qui suivent ; un silence après la dernière note, puis les applaudissements et le salut.

## Les lots (un lot = une session)
1. **On l'entend, et on le voit d'en haut** : MP3 dans `public/concert/`, réverbération de la nef, horaire, affiche du portail, table des gestes, estrade, les onze en petits personnages, maître Aurélien libre ce soir-là.
2. **Le premier rang en 3D** : image de Blender (nuit, bougies), sa profondeur et sa lumière, les instruments dans les mains, les gestes calés.
3. **De près** : les vues proches, les habits brodés, l'arrivée du public, le salut, les applaudissements.

## Pièges déjà vus
- Le son n'est ni décodé d'un bloc (3 min 44 prennent 79 Mo, trop pour un iPad), ni lu par une balise `<audio>` reliée à la réverbération (elle accroche dès que la machine peine) : par tranches de huit secondes, posées d'avance (`components/ferme/sonTranches.js`). On ne se recale sur l'heure du jeu qu'au-delà de 0,25 s, deux fois de suite.
- Les séances de maître Aurélien se comptent par jour : en sauter une le soir du concert décale tout, et `verify-nef` exige que chaque pièce soit jouée. Sa séance de 16 h 45 peut durer jusqu'à minuit : elle saute en entier.
- `corps()` (nefFigures.js) n'a que quatre poses et des mains en boule : les bras visent un point (`plie`), donc l'archet et la flûte se posent d'après les mains, jamais l'inverse. Bras courts (0,53 case) : la taille des instruments se règle sur
  leur portée, pas sur les centimètres seuls (`docs/PIEGES.md`, personnage chibi).
- La tournée d'Eulalie, le balai de Théodore (il passe en 48 ; 47,6) et la visite de sœur Marthe traversent la croisée : les relire avant de poser l'estrade.
- À mesurer : une vingtaine de figurines à la fois, avant de dessiner la suite.
- Si Arcardi devient payant : lui demander avec quelles sonorités de MuseScore le MP3 a été fait.

## Repris le même jour, à sa demande
- **La scène n'est plus là en permanence** : la troupe l'apporte et la remporte (`concertPorteurs`). Elle est un peu plus grande (6,5 × 7,05).
- **Plusieurs barytons** : « on entend clairement plusieurs chanteurs » dans le MP3 du *Himmel, reiße*. Ils sont trois, dans les deux vues ; et **deux choristes de plus**, huit en tout.
- **Les gestes** : « plus réalistes, et moins mous », en 3D ; « un tout petit peu plus » en 2D (l'organiste, le chœur, les flûtes). Attaques franches, corps qui respirent.
- **Sièges verts**, tapis rouge gardé : le vert contraste avec le rouge, le bleu se perdait la nuit. **Applaudissements** : de vraies mains, prises au Yams, sans les cris.
- **Maître Aurélien se tait** cinq minutes avant ; un matin de concert, il joue donc très peu.
- **Viole et violoncelles** « trop petits et mangés par les jambes du musicien en 3D » : un cinquième de plus, genoux écartés. **« Détaille bien la viole, elle doit être belle »** : son modèle à elle, `components/ferme/gambeVolume.js`, d'après https://www.metmuseum.org/art/collection/search/504476 et https://www.metmuseum.org/art/collection/search/503396.

## Où ça en est (2026-12-26)
**Fait, et vu en jeu** : les trois lots, les deux airs, le compte à rebours, le menu dev, les quatre vues, l'écart à l'estrade, le téléphone simulé.
**Pas fait** : personne n'a ÉCOUTÉ le résultat (niveaux mesurés seulement) ; un vrai iPad, Safari, deux vrais appareils ; le son depuis le parvis et la chambre des cloches n'a été vérifié que par le calcul.
**Refabriquer** : `python3 tools/build-concert.py` (les gestes) ; `tools/blender/concert.py` puis `python3 tools/build-concert-decor.py` (l'estrade et son mobilier) ; banc : `verify-concert`.

## À reprendre avec les nouveaux corps : les musiciens tournés vers le public (Guillaume, 2026-12-28)
« Ils semblent pas assez orientés vers l'audience, mais si ça pose des problèmes de calcul alors on garde. » Constat : les instruments regardent le sud-ouest (`SO` = 0,72 π, soit 50° à côté du public, qui est à l'ouest) ; barytons et chœur lui font face.
C'était un choix de DESSIN, pas de calcul : le dessin vu du dessus n'a qu'une face et un profil, et un archet vu de profil ne bouge plus à l'œil. Gardé pour l'instant. Avec les nouveaux corps : en 3D, un arc ouvert vers l'ouest (environ 25° d'écart au plus, un peu plus aux bouts) ; du dessus, des poses de trois quarts ;
les pupitres et les trois vues proches (`VUES`) suivent. Ne pas corriger d'ici là les contacts imparfaits des figures actuelles (archet, mains) : elles servent de mannequins.
