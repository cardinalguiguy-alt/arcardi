# AUDIT GÉNÉRAL, DE LA PISCINE AU SALON (2026-12-29)

Demandé par Guillaume : « un audit général sur tous nos ajouts récents en partant de la piscine (…) pour avancer sereinement », sur Mac, sur tablette, et sur « les vieux macs m1 ».
Suite de `docs/AUDIT-2026-12.md`. Ce qui est **mesuré** l'est sur un Mac M4 de 16 Go, Chrome sans fenêtre, version de développement ; ce qui est **supposé** est dit supposé.

| Appareil simulé | Comment | Ce que la simulation NE dit PAS |
|---|---|---|
| Mac | 1512 × 860, Retina | — |
| Vieux M1 | processeur ralenti deux fois, 1440 × 900 Retina | sa mémoire de 8 Go, sa carte graphique |
| Tablette | 1194 × 834 Retina, écran tactile | sa mémoire, sa carte graphique, Safari |

## 1. Trouvé et corrigé
- **La carte graphique qui lâche laissait un monde vide, pour toujours.** Tablette qui dort, mémoire pleine : le navigateur vide tous les canevas. Dans la ville, il ne restait que l'herbe et trois maisons ; en 3D, une vue noire. Rejoué en faisant vraiment tomber la carte graphique du navigateur. La 3D refait sa scène seule (`nefArt.js`) ; la ville sauvegarde, le dit en une phrase et recharge (`panneGraphique.js`). Deux pannes en trois minutes : un bouton, jamais une boucle, et la 3D passe en « légère » si le joueur n'avait rien choisi.
- **L'orgue à 17 images par seconde en Retina.** Le meuble (3200 × 2000) était relissé à chaque image au réglage le plus cher. Réglage moyen : 60, écart moyen de 0,7 sur 255 (`ConsoleOrgue.js`).
- **Une vue en 3D dont le fichier n'est jamais arrivé** (réseau coupé) laissait V sans effet jusqu'au rechargement : elle réessaie au bout de quinze secondes.
- **Traits clairs le long des colonnes de l'hôtel de ville** : au bord d'un cache, l'image se lit un peu plus loin (`ecart`, `nefMonde.js`).
- **Ordres de dessin refusés** par la carte graphique, à chaque image, dans une salle sans flamme (`nefEffets.js`, `nefMonde.js`) : sans effet visible, plus aucun.
- **Le premier regard** : V au clocher donnait sur un poteau, en haut des marches de la crypte sur le linteau (`ouvrirYeux`, `nefJeu.js`).
- **Le bandeau d'aide de la 3D** passait sur trois lignes dans une petite fenêtre et touchait le bouton E : une ligne à 710 points.
- **L'arc de l'hôtel de ville**, au-dessus du grand escalier, était en marches : `biais`, `hdv.py`.
- **Du noir au plafond de la rotonde**, dès qu'on levait la tête dans le promenoir : deux plafonds exactement à la même hauteur (piège déjà connu, `docs/PIEGES.md`). Le doublon n'était pas repéré, les deux pièces n'ayant pas la même taille.
- **Le vestibule de l'hôtel de ville, noir en 3D en plein jour** : ni jour, ni appliques allumées (`eclaire`, `hdv_yeux.py`).
- **L'aube et le crépuscule teintaient aussi les lampes** : elles gardent leur couleur, et leur halo sur le mur aussi (`natureDe`, `nefEffets.js` ; `ni`, `nefMonde.js`).
- **La vallée blanche vue du clocher, l'hiver sans neige** : une vue de plus, arbres nus et herbe passée (`lointain`, `clocherArt.js` ; saison « gele », `ville.py`). Elle suit la neige au sol de la ville.

## 2. Mesuré
**60 images par seconde partout une fois entré**, sur Mac et en tablette simulée (concert : Mac seulement). Le vieux M1 simulé n'a été mesuré qu'à la piscine, à la cathédrale et à l'hôtel de ville :

| Lieu | À-coup le plus long, à l'entrée ou à l'ouverture de la 3D |
|---|---|
| Piscine, huit endroits sur quatre niveaux (fosse, thermes, toboggan, étage, toit, serre, volley, cascade) | 45 ms Mac, 73 vieux M1, 116 tablette (une fois, le toit) |
| Train | 24 ms Mac, 27 tablette |
| Cathédrale, hôtel de ville, salon | jusqu'à 200 ms |
| Crypte | 340 ms Mac (une fois), 167 tablette |
| Chambre des cloches | 175 ms Mac, 78 tablette |
| Concert | 104 ms |
| Orgue (après correction) | 47 ms Mac, 58 tablette |
| Bureau du maire (la maire Vasseur seule) | 19 ms Mac, 26 tablette |

**Mémoire de la carte graphique, en 3D** (ordinateur / tablette) : cathédrale 485 / 344 Mo, hôtel de ville **997 / 567** (allégé le soir même, voir §4), concert 533 / non mesuré, salon non mesuré / 252, crypte 307 / 238, clocher 362 / 290. En sortant, il en reste 42 à 136 Mo.
**À deux, dans la même salle, chacun en 3D** (hôtel de ville, salon, cathédrale) : 60 images par seconde chacun, moins de deux messages par seconde (le plafond est à dix). À la piscine, dans le grand bassin : 60 images par seconde chacun, 5,4 messages par seconde au plus.
**Au doigt** (hôtel de ville, salon, cathédrale) : la manette avance, l'image se tourne du doigt, aucun bouton n'en recouvre un autre. Trois boutons du haut font 38 points, un peu sous les 44 conseillés.
**Aucune commande n'utilise F1 à F12** : la bande tactile ne gêne pas.

## 3. Les vieux M1 de 8 Go
Rien ne permet de les reconnaître à coup sûr (Safari ne dit pas la mémoire). Décision : tout leur laisser, et alléger la 3D d'elle-même à la deuxième panne graphique rapprochée. À la main : menu ⚙️, « Vue en 3D : légère ».

## 4. Reste
- Le salon ne s'est pas ouvert une fois sur quatre après trois grands lieux, en tablette simulée. Cause non reproduite ; les corrections du §1 sont les plus probables, c'est SUPPOSÉ.
- Une fine fente noire au-dessus de « HÔTEL DE VILLE », en levant la tête au pied de l'escalier.
- La mémoire de l'hôtel de ville était le point serré sur 8 Go. **Allégée le 29 au soir** : loin de leur porte, les salles voisines tiennent en trois petites images au lieu de quatre grandes (`petit`, `reduit`, nefMonde.js ; `PRES.fine`, mairieYeux.js).
  Même essai avant et après, sur ordinateur : au centre du hall 1 137 → 726 Mo, devant l'arc 1 149 → 738, dans l'escalier 1 097 → 926, au pire 1 359 → 1 072 ; 60 images par seconde en passant l'arc, photos sans différence visible. Reste : au crépuscule, quand chaque salle tient le jour et la nuit, 1 242 Mo un moment (l'état d'avant n'y a pas été mesuré). La tablette avait déjà les petites images : rien n'y change.
- Pas joué ici : l'audience entière chez le maire, la descente du toboggan, un concert jusqu'au bout. **Jamais écouté** : aucun son.

## 5. À essayer sur le vrai iPad (dix minutes)
1. L'hôtel de ville en 3D : entrer, monter l'escalier, passer deux portes. 2. Verrouiller la tablette une minute, revenir. 3. La cathédrale, puis la crypte, puis le salon, à la suite. 4. L'orgue au doigt.

## 6. Refaire ces essais
Les scripts sont dans `tools/out/mairie-rendus/audit-29/` (hors du dépôt) : `serveurs.sh` d'abord, puis `mes.mjs`, `bn.mjs`, `sous.mjs`, `train.mjs`, `duo.mjs`, `doigt.mjs`, `panne3.mjs`. ⚠️ Trois pannes de suite arrêtent le navigateur d'essai lui-même : ce n'est pas le jeu. Banc : `tools/verify-panne.mjs`.
