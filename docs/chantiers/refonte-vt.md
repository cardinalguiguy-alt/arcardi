# REFONTE GRAPHIQUE DE VALLEY TOWN — évaluation (2026-12-26 ; rien n'est codé)

**[M]** mesuré ce jour · **[D]** lu dans la documentation ou le code · **[S]** supposé. « Cran » = zoom, de 1 (large) à 5 (près) ; le jeu s'ouvre au cran 3.

## Recommandation : une scène témoin, « l'arrivée », puis décider

**Les façades sont bonnes ; c'est ce qui les entoure qui est en retrait.** Commencer par ce qu'on voit en descendant du train, de la gare au premier carrefour, à côté des maisons
actuelles : gare peinte, goudron, pavés et herbe en haute résolution, un chêne, un sapin, le panneau, le lampadaire noir. Coût probable : **9 h de session, 20 % d'une semaine de limite, 1 h 30 de ton temps.**
- **Pourquoi là** : le voyage en train montre une belle gare à horloge ; on en descend devant une petite maison en aplats, la même image qu'à la ferme [M]. Et tout y est soit unique (la gare), soit
  présent partout (les sols) : on peut s'arrêter ensuite sans laisser une ville à moitié neuve.
- **On abandonne la suite si**, après deux tours de corrections : à côté de la maison à colombages, au cran 3, tu préfères l'ancien ; ou deux critères de style tombent ; ou les corrections dépassent
  deux fois la première version ; ou une image coûte 1 ms de plus, ou plus de 3 % d'images sont sautées en marchant.
- **Ensuite** : autres sols, marché, mobilier, arbres. Une famille passe dans toute la ville d'un coup, derrière un interrupteur ; jamais une rue après l'autre.

## Ce qu'on voit à l'écran [M : 108 photos, plus 25 aux crans 3 et 5]

| Famille | Verdict | Pourquoi |
|---|---|---|
| Façades, monuments, dallage civique, fontaine, eau, lampadaires peints, bancs | **garder** | nets partout, ou gardés par ta décision ; seul défaut, la même maison deux fois dans une vue |
| **Gare** | **refaire** | le bâtiment le plus en retrait, et le premier qu'on voit |
| **Herbe (77 % de la carte) et rues (12 %)** | **retoucher** | gros pixels à côté de maisons fines ; plaques et bandes à bords droits |
| **Arbres (1 384)** | **refaire** | boules à contour noir épais ; en automne, des moignons à pastilles |
| **Marché** (10 étals, arche) | **refaire** | aplats de couleur contre une maison bordeaux très détaillée |
| Mobilier et jardins (environ 20 objets) | **retoucher** | boîtes aux lettres, puits, kiosque, panneaux vides ; trois styles de lampadaire dans la même rue |
| Buis en boule, haies plates | **pas sans toi** | tu as gardé l'ancien rendu en septembre |

**D'où vient la rupture de style de la piscine** [D, `tools/blender/piscine.py`] : la caméra y regarde à 45°, donc le toit vu de dessus, alors que les maisons sont peintes presque de face ; et ses matières sont
des couleurs calculées, sans touche de peinture. **Méthode mixte (idée de Guillaume, 2026-12-26 ; à essayer, jamais faite ici sur un décor extérieur)** : Gemini peint, Blender ne sert que de volume. L'image est
projetée sur des formes simples, depuis la même caméra ; Blender ajoute neige, pluie, nuit et saisons sans changer la peinture. Remodeler de zéro d'après l'image perdrait la touche : c'est la piscine à nouveau.
Pour les arbres, c'est la piste à essayer d'abord. Pour la gare, Gemini seul suffit, comme pour les 15 façades. Le vide des grandes pelouses est un sujet de composition, hors de ce chantier.

## Les lots (basse / **probable** / haute)

Une heure de session = 2,2 % de la limite hebdomadaire [M : 74 % pour 34 h] ; deux heures denses = 85 % d'une fenêtre de cinq heures [M].

| Lot | Pièces et technique | 1re version | Corrections | Limite, semaine | Ton temps | Mo | Risque |
|---|---|---|---|---|---|---|---|
| **1. L'arrivée** | gare Gemini (jour, lueurs, pluie, 2 neiges × 5 crans) ; 3 sols en code ; 2 objets Gemini ; essai d'arbres | 3,5 / **5** / 8 h | 1,5 / **4** / 9 h | 11 / **20** / 37 % | 0 h 45 / **1 h 30** / 3 h | 2 / **4** / 8 | moyen : la météo lit le sol |
| **2. Autres sols** | 5 revêtements, en code | 1,5 / **3** / 5 h | 1 / **2** / 5 h | 6 / **11** / 22 % | 0 h 15 / **0 h 30** / 1 h | 0 | faible |
| **3. Marché** | environ 18 objets, 2 ou 3 planches Gemini ; jour et neige × 5 crans | 1,5 / **2,5** / 4 h | 1 / **2** / 4 h | 6 / **10** / 18 % | 0 h 45 / **1 h 15** / 2 h 30 | 2 / **4** / 8 | faible |
| **4. Mobilier, jardins** | environ 20 objets, 6 à 8 planches Gemini (prompts prêts) | 2 / **3** / 5 h | 1 / **2** / 5 h | 7 / **11** / 22 % | 1 h / **1 h 45** / 3 h 30 | 2 / **5** / 10 | faible |
| **5. Arbres, buissons** | 15 essences × 4 tailles × 5 états ; technique choisie par l'essai du lot 1 | **inconnu** | **inconnu** | **inconnu** | 45 min à 1 h 50 en mixte (7 à 14 images) [S] ; 5 à 6 h 30 si Gemini peint chaque état (49) | **inconnu** | **élevé** |

**Exemples passés** [M, journaux de session] : façades Gemini, 46 min pour deux modèles et leur nuit, 6 à 8 min de ton temps par image gardée, environ 2 Mo chacune · dallage civique, 35 min, repris deux fois ·
planche 3, 26 objets en 1 h 40 au plus · piscine extérieure, 36 min du modèle aux images, mais sans voisin à imiter. Corrections : de 0,4 à 1,1 fois la première version [S] ; la cathédrale, d'après tes
chiffres, en a demandé 2,9, ajouts compris. **Végétation : aucun exemple réussi**, les buis et la chute des feuilles ont été refusés après coup. D'où l'essai : un chêne, trois états, au pied de la maison à colombages, en deux versions : redessiné plus fin en code ; et peint par Gemini, monté sur
un squelette Blender qui reste le même à toutes les saisons. 1 à 3 h [S], comprises dans le lot 1.

## Les quatre options

| Option | Ce qu'un joueur voit | Session | Limite, semaine | Ton temps | Où s'arrêter |
|---|---|---|---|---|---|
| Ne rien faire | maisons fines sur sol grossier | 0 | 0 | 0 | — |
| Retoucher (lots 1 à 4 ; arbres en plus) | tout au niveau des façades, sauf les arbres | 13 / **23,5** / 45 h | 29 / **52** / 99 % | 3 / **5** / 10 h | après chaque famille |
| **Témoin, puis décider** | une arrivée neuve, trois sols plus fins partout | 5 / **9** / 17 h | 11 / **20** / 37 % | 0 h 45 / **1 h 30** / 3 h | **juste après** |
| Tout refaire (façades en plus : 8 / 15 / 30 h [S]) | des façades différentes, pas meilleures | 21 / **38,5** / 75 h | 46 / **85** / 165 % | 6 / **10** / 19 h | nulle part avant la fin |

## Ce qui pourrait bloquer

- **iPad : inconnu, jamais essayé sur un vrai.** 905 images en mémoire, 89 Mo [D, sur Mac]. Des arbres peints avec leurs cinq poses de vent ajouteraient environ 50 Mo au cran 3, 150 au cran 5 [calculé] : il
  faudra plier l'arbre au dessin. Essai : dix minutes de ville sur un iPad avant le lot 5.
- **Fluidité** : le dallage civique coûtait 0,5 ms par image [D]. À surveiller : la place enneigée au cran 1, et la première image de la ville.
- **Mise en ligne** : +6 à 26 Mo sur 264. Vercel annonce 100 Mo par envoi direct en offre gratuite ; `public/` en fait 320 et passe par GitHub. **Pas vérifié** : que le dernier envoi a réussi. Git (804 Mo) garde chaque image refaite.
- **Collisions, graine, parcelles, sauvegardes : rien, si les emprises ne bougent pas** [D]. L'ancien dessin reste dessous pour la collision, comme pour les lampadaires ; l'essence d'un arbre se tire de sa
  position, pas du générateur ; la gare garde 4 × 3 cases. Supabase : rien.
- **La tournée ne photographie pas la ville au cran 3** : à corriger au début du lot 1.

## Le style à garder : dix critères vérifiables sur une image

1. **Vue** : de face, à peine basculée ; le sol strictement de dessus. Jamais de trois quarts.
2. **Lumière** : du haut à gauche ; aucune ombre au sol peinte dans l'image.
3. **Contour** : brun sombre, jamais noir, pas plus épais que celui de la maison voisine.
4. **Grain** : un pixel d'image = un pixel d'écran, aux cinq crans.
5. **Taille** : personnage 23 px pour 1,70 m ; portes à la hauteur de celles des maisons ; feuillu adulte vers 4,7 m.
6. **Palette** : quartier modeste, ocre et bois brut ; aisé, crème, bordeaux et fer forgé ; civique, pierre claire.
7. **Clarté** : la moyenne d'un sol à 6 % près de l'actuelle, pour que nuit, pluie et neige tombent juste.
8. **Tracé** : rues, chemins et emprises inchangés.
9. **Répétition** : aucune trame au cran 1, aucun bord droit entre deux herbes.
10. **Saisons** : même silhouette par tous les temps ; un arbre garde son squelette.

**Tes décisions** : maisons et réseau de rues « super », sols et objets de jardin « pas assez détaillés », arbres dégarnis à reprendre ; ni personnages réduits, ni feuillage transparent (`docs/A-JUGER.md`) · dallage
civique = modèle des sols, « ne pas lisser mais détailler » (`docs/AUDIT-2026-10.md`) · « pas de perte de qualité », quartiers cohérents, anciens buis (README ferme, septembre) · bancs « très bien » (`docs/IMAGES-ET-BLENDER.md`).

**Photos** : `tools/out/tournee/avant-refonte-vt/` (et `cran3/`). **Pas vu** : le printemps, un vrai iPad, deux joueurs, la ville en ligne.
