# Hôtel de ville : l'agrandissement, recherche et deux plans (2026-12-28)

**Des PROPOSITIONS : rien n'est décidé, rien n'est codé.** La fiche du chantier reste `mairie.md`. Échelle des mètres : 1 case = 1,183 m (`maisonArt.CASE_M`, `docs/PROJETS.md` §6).

**Aujourd'hui** (`mairie.js`) : hall rond de 21 m (356 m²), mariages 14 × 18,7 m (261 m²), plans identique (261 m²), antichambre 172 m², vestibule 38 m² ; environ **1 090 m²**, dans un cadre de 52 × 48 m.
Le défaut n'est pas la petitesse (la salle des mariages a la surface d'une vraie grande salle) mais les rapports : deux ailes identiques, une salle de 261 m² pour la seule géomètre, un vestibule minuscule, ni escalier ni étage.

## 1. Références
| Bâtiment | Cotes trouvées | Ce qui est beau, ce qu'on reprend |
|---|---|---|
| **Hôtel de ville de Copenhague**, Nyrop, 1892-1905 | hall 23,7 × 44,2 m, haut 18,8 m, 1 048 m² (1) | « cour fermée » pavée comme une place, verrière en bâtière sur fer, arcades à étages ; des inscriptions d'histoire sous les colonnes de granit ; mariages et conseil autour. [guide de la ville](https://borgerrep.kk.dk/sites/default/files/2024-08/Rundvisningsguide%20-%20print%20og%20tag%20den%20med%20p%C3%A5%20din%20rundvisning.pdf), [cotes](https://raadhus.kk.dk/artikel/r%C3%A5dhushallen) |
| **Halifax Town Hall**, Barry, 1863 | hall 16 × 13 m, haut 13 m | galerie tout autour sous un plafond de verre bleu et vert en douze parts, mosaïque au sol, plaques des maires. La meilleure échelle pour nous. [page](https://en.wikipedia.org/wiki/Halifax_Town_Hall) |
| **Hyde Town Hall**, 1883-1885 | conseil 13,7 × 9,1 m, haut 6,9 m ; escalier : volée 2,1 m, retours 1,7 m ; couloirs 2,4 m ; vestibule 3,7 × 3,7 m | les vraies largeurs de circulation d'une petite ville. [page](https://manchestervictorianarchitects.org.uk/index.php/buildings/hyde-town-hall-and-municipal-buildings) |
| **Milwaukee City Hall**, Koch, 1895 | atrium 6,1 × 21,3 m, huit étages sous verrière | la hauteur et les galeries empilées ; trop vertical pour notre façade. [page](https://en.wikipedia.org/wiki/Milwaukee_City_Hall) |
| **Mairie du 10e, Paris**, Rouyer, 1892-1896 | non trouvé (2) | hall à verrière métallique, escalier à deux volées, mariages à l'étage. [mairie](https://mairie10.paris.fr/pages/la-salle-des-mariages-le-patrimoine-de-tous-les-couples-du-10e-16144) |
| **Manchester Town Hall**, Waterhouse | Great Hall 30 × 15 m ; Sculpture Hall 16 × 10 m (pas de verrière) | le rapport 2 pour 1 d'une grande salle. [page](https://en.wikipedia.org/wiki/Manchester_Town_Hall) |
| **Hôtel de ville de Courbevoie**, Lequeux, 1857-1858 | mariages 18,5 × 14,2 m ; façade à cinq travées (pas de verrière) | notre nombre de travées ; une très grande salle des mariages. [page](https://en.wikipedia.org/wiki/H%C3%B4tel_de_Ville,_Courbevoie) |

(1) Lu dans l'extrait que le moteur de recherche donne de la page de la ville ; la page elle-même n'a pas pu être ouverte. (2) Vu en extraits de recherche seulement.
Aussi, sans cote : la cour de l'hôtel de ville d'Anvers, couverte d'un verre au plomb à la fin du XIXe siècle avec son grand escalier ([ville](https://www.antwerpen.be/info/54e20339cca8a7301c8b4ce9/bewonder-de-koepels-van-het-stadhuis)).

## 2. Proportions à retenir
- **Patio** : longueur 1,2 à 1,9 fois la largeur ; hauteur 0,8 à 1 fois la largeur (Halifax 16 × 13 × 13 ; Copenhague 44 × 24 × 19).
- **Mariages** : de 119 m² ([Paris Centre](https://mairiepariscentre.paris.fr/pages/locaux-accessibles-a-paris-centre-15435)) à 263 m² (Courbevoie) ; on retient 190 à 215 m², longueur 1,3 à 1,5 fois la largeur, 6 à 7 m sous plafond.
- **Conseil** : 125 m², rapport 1,5, haut 6,9 m (Hyde). **Galerie** : 2,4 à 3 m. **Escalier** : 2,1 m au moins.
- **Bureau du maire, archives** : non trouvé ; les tailles ci-dessous (50 et 70 m²) sont un jugement, pas une mesure.
- ⚠️ Le personnage a la carrure de deux adultes (`docs/PIEGES.md`) : des meubles « vrais » paraissent petits. Dans les maisons on a doublé les pièces. Ici, voir la question 1.

**Inscriptions dorées.** Lettre taillée en V dans la pierre ou le bois ; vernis collant (mixtion) posé dans le creux ; feuille appliquée quand il poisse ; surplus poncé ([graveur](https://poorfrankraw.co.uk/blog/carving.html)). Pour le modèle Blender : un vrai creux en V, l'or dans le creux, la pierre autour intacte, une arête d'ombre et une d'éclat.
Usure (ma déduction, aucune source directe) : elle part d'abord des arêtes, l'or tient au fond, des lettres ternies ou lacunaires par endroits.
**Poutres.** Portée d'environ 5 m pour des sections de 30 à 50 cm ; solives sur environ 3 m, espacées de 35 à 60 cm (ou serrées, 15 à 20 cm) ; bois de brin, section presque carrée, chêne ou châtaignier ([CAUE Occitanie](https://www.les-caue-occitanie.fr/sites/default/files/fichiers/ressource/field_fichiers/Plancher_bois.pdf)).
Donc : au-delà de 6 m, des poutres maîtresses tous les 3 m et des solives en travers, jamais des lattes plates. Chanfreins et chevilles aux assemblages : non sourcés, à regarder en photos avant de modéliser.

## 3. Deux plans (nord en haut, on entre par le sud)
La façade du jeu n'a qu'UN niveau sous la toiture (`refs/hdv.jpg`) : dans les deux plans, les salles du devant sont de plain-pied et l'étage n'existe qu'au nord, en retrait. Le lanterneau vert à huit pans couronne la verrière.

### Plan A, « le patio » (d'après Halifax) : cadre 44 × 38 m (37 × 32 cases), verrière à 13 m (11 cases)
| Salle | Mètres | Cases | Ce qu'on y fait | Qui |
|---|---|---|---|---|
| Vestibule | 6 × 5 | 5 × 4 | entrer, parapluies, affiche | huissier |
| Patio sous verrière | 16 × 20 | 13,5 × 17 | maquette au centre, tableau des cours, comptoir | Léonie |
| Galerie autour (rez et étage) | large de 3 | 2,5 | circuler, bancs, frise des maires | visiteurs |
| Mariages | 12 × 16 | 10 × 13,5 | noces, jour du scrutin | habitués |
| Conseil | 10 × 14 | 8,5 × 12 | séance, s'asseoir au pupitre | maire, élus |
| Plans | 9 × 7 | 7,5 × 6 | grande table, cadastre | géomètre |
| Archives | 10 × 7 | 8,5 × 6 | tiroirs, échelle | archiviste (à créer ?) |
| Escalier d'honneur | 8 × 6 | 7 × 5 | monter | huissier qui guide |
| Antichambre (étage) | 6 × 5 | 5 × 4 | attendre | huissier qui annonce |
| Bureau du maire (étage) | 8 × 6 | 7 × 5 | audience (scène 3D) | maire |
```
      [escalier] -> étage : antichambre, bureau
[archives]  . . galerie . .   [plans]
[         ] .  +-------+   .  [      ]
[mariages ] .  | maqu. |   .  [conseil]
[         ] .  +-------+   .  [      ]
             . . galerie . .
                [vestibule]
                    porte
```
**Visite** : porte, vestibule bas, le patio s'ouvre d'un coup (maquette, verrière) ; comptoir à droite ; mariages à gauche, conseil à droite ; au fond, l'escalier monte chez le maire et à la galerie, d'où l'on voit la maquette d'en haut.
**Défauts** : la rotonde, la coupole et l'oculus disparaissent (travail du 27 refait) ; symétrie un peu sage ; vu du dessus, un mur de galerie au nord peut masquer l'escalier (mur à couper) ; 1 190 m² (plus la galerie d'étage), à peine plus qu'aujourd'hui.

### Plan B, « la grande halle » (d'après Copenhague) : cadre 40 × 48 m (34 × 41 cases), verrière à 14 m (12 cases)
| Salle | Mètres | Cases | Ce qu'on y fait | Qui |
|---|---|---|---|---|
| Vestibule | 6 × 6 | 5 × 5 | entrer | huissier |
| Halle sous verrière | 16 × 30 | 13,5 × 25,5 | maquette, cours, expositions, concerts, marché du soir | guide |
| Bas-côtés et galerie | 2 × (3 × 30) | 2,5 | circuler, boutiques de guichets | visiteurs |
| Accueil et permis | 9 × 8 | 7,5 × 7 | demandes, permis | Léonie |
| Plans | 9 × 12 | 7,5 × 10 | cadastre | géomètre |
| Archives | 9 × 12 | 7,5 × 10 | chercher un document | archiviste (à créer ?) |
| Conseil | 9 × 13 | 7,5 × 11 | séance | maire, élus |
| Escalier à deux volées | 10 × 6 | 8,5 × 5 | monter | huissier |
| Mariages (au fond, dans l'axe) | 18 × 12 | 15 × 10 | noces, scrutin | habitués |
| Antichambre, bureau (étage) | 6 × 5 ; 8 × 6 | 5 × 4 ; 7 × 5 | attendre, audience | maire |
```
        [        mariages (sous les poutres)      ]
[escalier à deux volées] -> étage : antichambre, bureau
[archives] |  |                 |  | [conseil]
[plans   ] |  |     maquette    |  |
[accueil ] |  |                 |  | [      ]
                  [vestibule]
                      porte
```
**Visite** : porte, vestibule, une longue place intérieure ; la maquette au premier tiers ; au bout, les portes des mariages encadrées par les deux volées, on monte et on se retourne sur toute la halle sous le verre.
**Défauts** : 1 455 m², plus d'images et plus de points de vue 3D (la mémoire de la 3D est déjà le point serré) ; longues marches ; la halle paraît vide sans habitants ni activités ; 30 m de profondeur derrière cette petite façade se croit moins.

## 4. Recommandation (proposition)
Le plan A : il donne le patio demandé avec des salles à leur juste taille, reste croyable derrière la façade et coûte moins d'images. Lui emprunter deux choses au B : l'escalier à deux volées et les inscriptions au bas de la galerie.

## 5. Questions pour le joueur
1. Des mètres vrais (les tableaux ci-dessus), ou chaque côté agrandi d'environ un tiers parce que les personnages sont larges ?
2. La verrière remplace-t-elle la rotonde et sa coupole, ou garde-t-on la rotonde comme entrée avant le patio ?
3. Un étage où l'on monte (galerie, bureau du maire), alors que la façade n'en montre qu'un : d'accord ?

## 6. Pas trouvé, pas vérifié
- Aucun plan coté d'un hôtel de ville à patio vitré, français ou belge ; aucune surface de verrière.
- Hauteur sous verrière : seulement Copenhague (voir (1)) et Halifax. Bureau du maire, archives, antichambre : aucune cote.
- Page de l'Inventaire (mairie du 14e) et fiche de Milwaukee à la ville : accès refusé aux robots, non utilisées.
- Les coûts en images, en mémoire et en temps de calcul ne sont pas mesurés ; la largeur réelle qu'évoque la façade non plus.
- L'échelle de `nef.js` semble différente (« 1,2 case : un mètre ») : à vérifier avant de comparer avec la cathédrale.
