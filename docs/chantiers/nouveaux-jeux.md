# Nouveaux jeux à deux ou trois : l'audit et les idées (2026-12-29)

> **Guillaume, tu peux lire ce fichier en entier : il ne révèle rien de l'intrigue.**
> Le scénario, les énigmes et leurs solutions sont dans `nouveaux-jeux-SPOILERS.md`. Ne l'ouvre pas si tu veux jouer.

Rien n'est codé. Les idées sont des propositions ; les durées de partie sont des cibles, pas des mesures.

## 1. Les autres jeux, en parcours rapide

**Comment j'ai regardé** : j'ai lu des morceaux de code, l'historique, et l'inventaire au doigt du 27 décembre (`tactile-autres-jeux.md`).
Je n'ai lancé aucun jeu. L'état est donc une impression : « fini » veut dire que rien de gênant ne m'a sauté aux yeux.

| Jeu | Ce que c'est | Joueurs | État apparent |
|---|---|---|---|
| Quiz Éclair | dix questions, tous en même temps | 1 et plus | correct |
| Mot Mystère | un mot de cinq lettres, en équipe | 1 et plus | correct ; 95 mots français seulement, ils reviendront vite |
| Worldle | un pays à deviner à la distance | 1 et plus | correct |
| Où's that | Street View, trouver le pays ou le point | 1 à 8 | fini, le plus riche après la ferme ; dépend de Google |
| Petit Bac | une lettre, des catégories | 2 et plus | correct ; un défaut d'horloge (plus bas) |
| Tu préfères | deviner le choix de l'autre | 2 | correct, 337 dilemmes |
| Puissance 4 | le classique, avec un robot | 1 à 2 | fini |
| Échecs | pendules et notation | 2 | fini, refait en septembre |
| Petits Chevaux | le classique, avec des robots | 1 à 4 | fini |
| Bataille navale | vue à plat ou en relief, avec un robot | 1 à 2 | fini |
| Uno Chromatik | cartes, avec des robots | 1 à 4 | correct |
| Président | cartes, avec des robots | 1 à 4 | correct |
| Rami | brelans et suites | 2 à 6 | correct ; en paysage, la main bouge sous le doigt |
| GoldMines | démineur à l'envers, en duel | 1 à 2 | correct ; cases petites sur téléphone |
| Yahtzee | cinq dés, treize cases | 1 et plus | correct |
| 10 000 | dés, avec des robots | 1 à 4 | correct |
| Course de calcul | calculer pour avancer | 1 à 10 | correct |
| Puzzle | une course, chacun dans son coin | 1 et plus | **à reprendre** : deux images, pas de mode à plusieurs |
| Piano Escape Room | cinq salles musicales | 1 et plus | correct, mais **ne se joue qu'une fois** : le code ne change jamais |
| Échos | chacun enfermé dans sa pièce, seize chapitres, 22 minutes | 2 | riche ; **la fin est à corriger** |
| Le Louvre | un casse à l'oreillette, 8 minutes | 2 | nerveux ; **la fin est à corriger** |
| Diapason | deux ailes d'un conservatoire scellé | 2 | **inachevé** : trois épreuves, un seul chapitre |

Le vingt-troisième est la ferme. Elle a aussi ses petits jeux en page séparée (Gourmandin, labyrinthe, fuite, luge, Vallée de Verre), que je n'ai pas audités.

### Les défauts notables, lus dans le code

**1 et 2 CORRIGÉS le 2026-12-30** : gestes datés à la réception, un seul juge ; chronomètres envoyés en durée. Essayé à deux dans un navigateur, horloges décalées de sept secondes : 1,4 s d'écart refusé, 0,35 s accepté. Pas vu : deux vrais appareils. Reste : un invité qui recharge la page en pleine partie d'Échos ou du Louvre relit le chronomètre de l'hôte sur sa propre horloge.

1. **La fin d'Échos et du Louvre compare l'heure de deux ordinateurs différents.** Vous devez tirer un levier ensemble, à 0,9 ou 0,7 seconde près. Chaque machine envoie sa propre heure.
   Si vos horloges diffèrent davantage, la fin refuse des gestes pourtant simultanés. `components/EchoesRoom.js:1541` et `1548` ; `components/heist/HeistRoom.js:1002` et `1007`.
   Le chronomètre a le même défaut (`EchoesRoom.js:1409`, `HeistRoom.js:930`). Avec 150 à 300 millisecondes de délai en plus, 0,7 seconde est serré. À vérifier sur deux vraies machines.
2. **Petit Bac** : les dix secondes de panique suivent l'horloge de l'hôte, lue sur la tienne (`components/petitbac/PetitBacGame.js:285` et `324`). Une horloge en avance envoie ta grille trop tôt.
3. **Puzzle** : le mode à plusieurs, annoncé en commentaire, n'existe pas (`app/room/[code]/page.js:86`). Il n'y a que deux images (`components/puzzle/puzzleArt.js:147`).
4. **Piano** : le code est écrit en dur (`components/PianoEscape.js:54`).
5. **Le troisième ami regarde.** Échos, Le Louvre et Diapason exigent exactement deux joueurs (`EchoesRoom.js:1435`, `HeistRoom.js:954`, `DiapasonGame.js:269`).

### Ce qui manque

Le jeu coopératif ne manque pas tout à fait : Échos, Le Louvre, Diapason, Piano et Mot Mystère en sont. Ce qui manque est plus précis :
- un jeu coopératif **à trois** où chacun a un vrai rôle ;
- un jeu avec **une histoire**, des personnages à qui l'on parle, et une raison de revenir la semaine suivante ;
- un jeu coopératif **au niveau d'image de la cathédrale**. Les trois existants sont des panneaux et des cadrans ;
- un jeu à deux **sans chronomètre**. Échos et Le Louvre pressent tous les deux.

## 2. Ce que disent les jeux de référence

- **The Past Within** : l'un vit dans le passé, l'autre dans le futur, et l'on se décrit ce que l'on voit. Environ 90 minutes, deux rôles jugés aussi importants, et l'envie de rejouer en échangeant.
  Le reproche : parfois, on ne sait plus lequel des deux peut avancer. ([Room Escape Artist](https://roomescapeartist.com/2022/12/19/rusty-lake-past-within-review/))
- **We Were Here Forever** : des énigmes coupées en deux, reliées par un talkie-walkie. L'idée plaît, mais appuyer pour parler finit par lasser, et des sauvegardes trop rares ont fait refaire du chemin. ([TheSixthAxis](https://www.thesixthaxis.com/2023/02/08/we-were-here-forever-review/))
- **Split Fiction** : 87 sur 100. Ce qui est loué, c'est la variété : on ne fait jamais longtemps la même chose. Ses héroïnes, elles, sont jugées ternes. ([PC Gamer](https://www.pcgamer.com/games/adventure/split-fiction-review))
- **Les jeux de déduction** (Obra Dinn, Golden Idol, Blue Prince) sont prévus pour un seul joueur et se jouent très bien à deux : il suffit d'être attentif pour aider, sans être adroit. ([Engadget](https://www.engadget.com/gaming/every-puzzle-game-is-a-couch-co-op-game-actually-163024595.html))
- **Outer Wilds** : on n'y gagne aucun objet plus fort, seulement des connaissances. C'est la curiosité qui fait avancer. ([PC Gamer](https://www.pcgamer.com/uk/outer-wilds-review/), lu en résumé de recherche)
- **Unrailed!** : construire une voie devant un train qui roule. Plus drôle à plusieurs, mais jugé vite épuisé ([Nintendo Life](https://www.nintendolife.com/reviews/switch-eshop/unrailed)) et peu profond ([Nintendo World Report](https://nintendoworldreport.com/review/55152/unrailed-switch-review)) ; lus en résumé de recherche.

**Ce que j'en garde** : chacun détient une moitié utile, et personne n'attend ; on parle avec sa vraie voix ; une nouveauté à chaque scène ; aucune adresse demandée ; une sauvegarde à chaque scène ; des gens attachants.

**Et une leçon de chez nous.** Une enquête existait dans la ferme. Tu l'as retirée : trop administrative, trop longue, pas assez vivante pour un enfant de huit ans (`components/ferme/README.md` §25).
Donc ici : pas de dossiers à lire, pas de codes à déchiffrer. On regarde, on écoute, on fait un geste.

## 3. Dans Valley Town, ou un jeu à part ?

| | Dans Valley Town | À part |
|---|---|---|
| Les décors | déjà là : cathédrale, clocher, crypte, hôtel de ville, salon, en 3D | tout est à fabriquer |
| Les gens | tu les connais déjà ; un secret sur quelqu'un qu'on croise chaque soir touche plus | à inventer et à faire aimer |
| La ville | gagne une raison d'être parcourue | n'y gagne rien |
| Commencer | il faut un accès direct, sans avoir avancé dans la ferme | on lance et on joue |
| Le risque | toucher un très gros programme, partagé | aucun pour la ferme |

**Mon avis : dans Valley Town**, avec une entrée directe depuis le salon de jeux.

## 4. Les trois idées, dans l'ordre

### 1. L'Image et le Son (titre de travail) — MA RECOMMANDATION

**Le genre.** Une enquête douce dans Valley Town, en trois épisodes. Aucun chronomètre, aucune poursuite. Du mystère, rien d'effrayant.

**Ce que vous faites.** Vous trouvez deux vieux appareils. L'un montre une scène d'autrefois, à l'endroit même où elle a eu lieu : des silhouettes de lumière, grandeur nature, sans un bruit. L'autre fait entendre la même scène, sans rien montrer.
L'un voit, l'autre entend. Pour comprendre ce qui s'est passé, il faut se le raconter. Quand vous avez juste, l'image et le son se rejoignent, et vous voyez enfin la scène ensemble.

**À trois**, le troisième tient un carnet qui dit ce qu'il faut *faire* dans le lieu, et c'est lui qui le fait. À deux, le carnet est partagé. On échange les appareils quand on veut, en se les donnant.

**Pourquoi ça accroche.** Chacun a quelque chose que l'autre n'a pas. Un enfant qui décrit bien vaut un adulte. Le délai entre l'Europe et l'Australie ne gêne pas : on parle, on ne se synchronise pas.
Et les lieux que tu aimes deviennent les témoins d'une histoire.

**L'ambiance.** La lumière d'une lanterne sur la pierre, la poussière dans le faisceau, le grésillement d'un vieux son. Les silhouettes de lumière évitent aussi le défaut des personnages en 3D : on ne leur demande pas de visage.

**Durée visée** : trois épisodes de 40 à 50 minutes. On s'arrête après n'importe quelle scène.

**On réutilise** : les lieux en 3D et leur moteur, la lampe et ses ombres, les cloches, l'orgue, les habitants, la forme des services pour l'état partagé.
Je m'appuie sur ce qui était noté : « le mystère d'abord » (`docs/PROJETS.md` §26), avec la maison hantée et des morceaux d'indice pour chacun. Je ne touche pas au jeu « type From » (§17), qui reste un jeu à part, ni aux fouilles de la crypte.

**Difficulté** : moyenne à forte. Le neuf, c'est projeter une image animée sur les murs en 3D, et une dizaine de scènes à animer.

**Les risques** : une scène trop facile à raconter, ou trop vague ; l'histoire ne se découvre qu'une fois ; sans le son, il faut des sous-titres ; les tablettes modestes.

**Première étape à construire** : une seule scène d'essai dans la cathédrale, sans rapport avec la vraie histoire, pour ne rien te gâcher. Deux appareils, une scène à raconter, dix minutes.
Si vous ne vous parlez pas tout seuls pendant ces dix minutes, on arrête là.

### 2. Le Train de nuit (titre de travail)

**Le genre.** Un voyage de nuit à deux ou trois, dans le train entre la ferme et la ville. On y revient chaque semaine.

**Ce que vous faites.** L'un conduit : la vapeur, la vitesse, les signaux. L'autre s'occupe des voyageurs et de leurs petites demandes. Le troisième lit la ligne, la neige et les aiguillages. Ce qui arrive à l'avant change la vie à l'arrière.

**Pourquoi ça accroche.** C'est chaleureux et vivant, chaque trajet est différent, et une histoire avance d'un voyage à l'autre.

**Durée visée** : 20 à 25 minutes par trajet. **On réutilise** : le train, son paysage, ses sons, les habitants.
**Difficulté** : moyenne. **Les risques** : devenir une suite de corvées ; l'image d'aujourd'hui est faite pour un court passage, pas pour vingt minutes.
**Première étape** : un seul trajet, un conducteur, trois voyageurs.

### 3. Diapason, enfin terminé (le jeu à part)

**Le genre.** Le conservatoire scellé existe déjà, avec son ambiance et sa promesse, mais il s'arrête après le premier chapitre. On en ferait un vrai jeu, en 3D, à deux ou trois.

**Ce que vous faites.** Chacun explore une aile. On ne se voit pas, on s'entend à travers les murs, et le bâtiment répond à la musique.

**Pourquoi ça accroche.** Un lieu entier à réveiller par les sons, ce que peu de jeux font. Cela va bien à un musicien.
**Durée visée** : quatre chapitres de 30 minutes. **On réutilise** : l'idée, les règles du premier chapitre, l'orgue.
**Difficulté** : forte, tout le décor est à bâtir. **Les risques** : une oreille moins musicienne peut se sentir exclue ; il faut toujours un second chemin, par les yeux.
**Première étape** : le hall et une salle, avec une seule énigme.

## 5. Pourquoi la première

Elle est la seule à répondre à toute ta demande : à deux ou trois, un vrai scénario, une belle image, et Valley Town. Elle part de ce qui est déjà réussi, et sa première étape coûte peu avant de savoir si c'est amusant.
Le train est le meilleur second projet, parce qu'il se rejoue. Diapason mérite d'être fini, mais il demande un monde entier de plus.

**Réseau** : peu de messages en plus, seulement des gestes et des réponses ; chaque appareil joue la scène de son côté.
**Base de données** : rien à changer pour les idées 1 et 2 si l'avancement va dans la sauvegarde de la ferme, comme les services. Diapason à plusieurs chapitres demanderait de garder l'avancement entre deux soirées : à décider avec toi.
**Argent** : zéro euro.

## 6. Ce qu'il faudra te demander, avant tout code

1. La première idée te tente-t-elle, ou préfères-tu le train ?
2. Une histoire qui se vit une fois, puis laisse une trace dans la ville : cela te va ?
3. Peut-on y jouer seul, en portant les deux appareils à tour de rôle ? Je le conseille, pour ne bloquer personne.
4. Avant cela, je corrigerais la fin d'Échos et du Louvre : petit travail, et ce sont tes deux jeux coopératifs les plus complets.

## 7. Ce que Guillaume en a dit (2026-12-29)

Les jeux collaboratifs : « j'aime beaucoup ». Puis : « la suite de corvées sans récompense ou émotions est inutile. J'aimais bien certains jeux collaboratifs d'arcardi, avec les énigmes, ou les synchros, on pourrait imaginer ça encore. »
- **Aucune tâche pour la tâche.** Chaque geste ouvre quelque chose, révèle quelque chose ou touche quelqu'un. Le Train de nuit ne se fait pas s'il ne tient pas cette règle.
- **Des énigmes coupées en deux et des gestes ensemble**, comme dans Échos et Le Louvre, à joindre à la première idée.
- **Proposé pour les gestes ensemble** : tout part d'un signal que chacun entend chez soi (une cloche, une mesure d'orgue). Chaque machine mesure le geste de son joueur contre CE signal, et l'on compare ces écarts, jamais deux heures : le délai entre continents ne compte plus. À essayer dans la scène de dix minutes.
