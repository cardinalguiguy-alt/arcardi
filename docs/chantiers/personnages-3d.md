# Personnages en 3D : moins « playmobil » (recherche du 2026-12-28)

## ⏭️ ÉTAT AU 2026-12-28 (midi) : LES CINQ MAIRES SONT SCULPTÉS ET DANS LE JEU, à juger par Guillaume
**En jeu** : `components/ferme/maireCorps.js` (en-tête : comment il s'habille sur l'ancien maire, qui reste le moteur et le repli), `public/maires/*.maire` (2,1 à 2,9 Mo, un seul chargé), interrupteur `AJOUTS.maireCorps`. Les yeux suivent le joueur ; sept postures (`GESTES`), huit humeurs, parole, clignement, rire, champagne, stylo, debout. Vu dans la vraie partie (Ninon Delaunay, la piscine, le champagne) et sur `app/audit-maires` pour les cinq.
**Refaire un maire** : `couds.py <qui> C`, puis `export.py <qui> <fichier>` (40 s) ; monter `VERSION` dans maireCorps.js, sinon les navigateurs gardent l'ancien fichier.
**Les bras** : « la position des bras est peu naturelle par rapport au tronc et à la table » (lui, le 28). Ils étaient tendus, coudes en l'air. Le coude PEND, l'avant-bras repose sur la table.
**Reste** : la pose « debout » n'est qu'honnête (ourlets) ; pas vu sur un vrai iPad ni à deux ; le bureau autour est encore l'ancien décor en boîtes (à refaire avec l'hôtel de ville) ; ensuite, les autres figures en 3D (musiciens, public, sœurs) avec le même outil.

**Son cap** : « le but n'est pas d'être à 100% réaliste, le style doit rester un peu cartoonesque pour les visages, mais pas totalement playmobil ». Les figures actuelles sont « des dummy pour travailler les actions » : ne pas corriger leurs contacts.
**Fait** : `tools/blender/perso/` (mode d'emploi en tête de `planche.py`). MPFB (installé, marche sur Blender 5.2 sans interface) donne le corps et 52 muscles du visage ; le dosage de style, la pose assise, le costume (coupé sur le corps, plissé par une simulation de tissu), les cheveux, sourcils et moustache en mèches sculptées sont à nous.
Marceau Lantier en trois dosages (`DOS`, maire.py : A tête × 1,05 ; B × 1,20 ; C × 1,38), huit expressions chacun (celles de `FACE`, maireBureau.js). Odile Vasseur, ébauche, au dosage D (et B, moins bien).
**CHOISI PAR LUI le 28 : LE STYLE C, « très cartoon », « pour l'instant ».** « Les expressions sont parfois creepy, écoute est magnifique et douce ; mais chaleur est chelou à cause des paupières ? » La cause : le blanc de l'œil perçait sous la paupière plissée (corrigé, `style` dans corps.py) et des yeux à demi fermés.
**La règle qui en sort** : l'œil reste OUVERT dans toutes les humeurs, un reflet toujours présent dans la pupille ; l'humeur passe par les sourcils, la tête et la bouche (`EXPR` du style C, planche.py). La référence de douceur est « écoute ». Les essais A, B et D restent dans l'outil.
**Ça ne doit pas faire peur aux enfants (Guillaume, même jour)** : d'où l'essai D, non retenu (`"D"` dans `DOS` ; Lantier et Odile) : tête × 1,32, yeux × 1,46 à grand iris, nez en bille (`gomme`, corps.py), plis réalistes effacés, repos souriant, colère qui BOUDE (joues gonflées) au lieu de menacer.
Constat : peau lisse + paupières vraies + petit sourire figé = malaise ; le pire est au repos et dans le rire trop ouvert. A à écarter. Le vrai test : montrer la planche à un ou deux enfants.
**La planche** (les cinq, leurs humeurs) : https://claude.ai/artifact/HwbwEHRGP25G73FS9PN3cs (privée, à lui).
**Leçons** : les muscles seuls ne se lisent pas, il faut déplacer les sourcils à part ; une forme au repos gardée par le tissu donne les plis du coude sans animer ; le bord d'un vêtement se coupe sur un champ de distance, pas face par face.

La recherche qui a précédé l'essai (MPFB est installé depuis). Demande : `docs/PROJETS.md` §25. Blender installé : 5.2.0.

## 0. Pourquoi ils font jouet (lu dans `nefFigures.js`, pas regardé à l'écran)
La tête (sans les cheveux) fait ~17,5 px de haut sur 16,3 de large, à `H.px` 0,0335 : **0,59 × 0,55 en unités du jeu**, pour un sommet du crâne
vers 2,15. Soit **~3,7 têtes de haut** (adulte : ~7,5), et une tête plus large que l'écart des deux attaches de bras (0,41 homme, 0,36 femme).
Des cotes justes et un vrai visage pèsent sans doute plus que le nombre de faces.

## 1. Cotes à retenir
### Corps adulte, médianes en mm, pieds nus ([RoyMech, d'après Pheasant, Britanniques 19-65 ans](https://www.roymech.co.uk/Useful_Tables/Ergonomics/Human_sizes.html))
| Cote | Homme | Femme | Cote | Homme | Femme |
|---|---|---|---|---|---|
| Stature | 1745 | 1620 | Largeur aux deltoïdes | 485 | 440 |
| Yeux debout | 1640 | 1515 | Largeur biacromiale | 405 | 365 |
| Épaule | 1445 | 1330 | Largeur de hanches | 390 | 405 |
| Coude | 1100 | 1020 | Main, longueur × largeur | 190 × 90 | 175 × 80 |
| Hanche | 935 | 820 | Pied, longueur × largeur | 265 × 100 | 240 × 90 |
| Jointures de la main | 765 | 720 | Tête, largeur | 155 | 150 |
| Bout des doigts | 675 | 620 | Tête, profondeur (avant-arrière) | 200 | 185 |

Par différence (calculé, approximatif) : bras épaule-coude 345 / 310 ; coude-bout des doigts 425 / 400.
Recoupement [ANSUR II](https://www.openlab.psu.edu/ansur2/) (militaires américains 2012, 4082 H et 1986 F, pas la population civile) : biacromiale 416 / 365,
stature ~1756 / 1629 (lu dans des articles qui le citent, pas dans le rapport).

### Assis (mm ; [même table](https://www.roymech.co.uk/Useful_Tables/Ergonomics/Human_sizes.html))
| Cote, depuis l'assise sauf la dernière | Homme | Femme |
|---|---|---|
| Sommet du crâne | 915 | 855 |
| Yeux | 800 | 750 |
| Épaule | 615 | 580 |
| Coude posé | 250 | 235 |
| Creux du genou, depuis le SOL (hauteur d'assise juste) | 450 | 410 |

### Proportions et visage (règles de dessin, pas des mesures)
- Hauteur en têtes : moyenne 7,5 ; idéal 8 ; héroïque 8,5 ; la main a la longueur du visage ([Wikipedia](https://en.wikipedia.org/wiki/Body_proportions)).
  Stylisé courant 4 à 5, chibi 2 à 3 ([glossaire](https://nhance-school.com/tools/glossary/stylized-proportions)) ; à 2 « jouet », à 3 mignon, au-delà de 4 jeune adulte ([article](https://www.tutuajans.com/en/blog/the-proportions-of-a-cute-character.sh)).
- Yeux à mi-hauteur du crâne (sans les cheveux) ; bas du nez à mi-chemin yeux-menton ; bouche à mi-chemin nez-menton ; coins de la bouche sous le centre des yeux ;
  tête large d'environ cinq yeux, un œil entre les deux ; oreilles à peu près des sourcils ou des yeux au bas du nez ([Artyfactory](https://artyfactory.com/portraits/pencil-portraits/proportions-of-a-head.html), [Open University](https://www.open.edu/openlearncreate/mod/page/view.php?id=157397)).
  Sur de vrais visages ces canons sont rarement exacts ([étude](https://head-face-med.biomedcentral.com/articles/10.1186/s13005-015-0064-y)).

### Proposition de stylisation (mon avis, sans source)
Adulte à **5,5 têtes** (essayer 5 et 6 côte à côte) ; yeux ×1,2 à 1,4 ; mains un peu grandes, doigts groupés (moufle + pouce, index libre) ;
pieds ×1,1. Âge : enfant 4 à 4,5 têtes ; vieux : dos voûté, tête en avant, épaules basses. Corpulence : ventre, épaules, cou et cuisses, pas la tête.

## 2. Outils
| Outil | Donne | Licence | Script / Blender 5.2 | Visage | Poids, compte, état |
|---|---|---|---|---|---|
| [MPFB 2](https://extensions.blender.org/add-ons/mpfb/) (MakeHuman dans Blender) | corps réglable (âge, sexe, corpulence), peaux, squelettes dont Rigify | code GPL ; [ressources et exports CC0](https://github.com/makehumancommunity/mpfb2/blob/master/LICENSE.md), « aucune limite » sur ce qu'on produit | API Python (`HumanService`), sans interface selon un tiers sur 4.5 ; annoncé 4.2 et plus | [paquets CC0](https://static.makehumancommunity.org/assets/assetpacks.html) : expressions ARKit (faceunits01), visèmes | 43,8 Mo (2.0.18, oct. 2026), maintenu, sans compte ; taille des paquets non trouvée |
| [Human Base Meshes](https://www.blender.org/download/demo-files/) (Blender Studio) | corps, têtes, mains, pieds, dont stylisés | CC0 | fichier .blend, scriptable | pas de jeu d'expressions trouvé | 49 Mo (v1.4.1), sans compte |
| [Quaternius, Universal Base Characters](https://quaternius.com/packs/universalbasecharacters.html) + [animations](https://quaternius.com/packs/universalanimationlibrary.html) | 6 corps stylisés animables, ~13 000 triangles | CC0 | glTF / FBX ; .blend payant | non mentionné | maintenu ; poids non trouvé |
| Kenney | petits personnages animés | CC0 | glTF / FBX | non | trop simple ici |
| Rigify (dans Blender) | squelette de corps et de visage | GPL (le module) ; sort des rigs : pas de texte officiel trouvé | oui | os du visage | fourni |
| [Mixamo](https://helpx.adobe.com/creative-cloud/faq/mixamo-faq.html) (Adobe) | animations et squelettes | gratuit et sans redevance dans un jeu ; [interdit de redistribuer les fichiers bruts](https://community.adobe.com/t5/mixamo-discussions/mixamo-faq-licensing-royalties-ownership-eula-and-tos/td-p/13234775) (message de forum) | site web, pas de script | non | **compte Adobe** |
| [CMU mocap](https://mocap.cs.cmu.edu/) | des mouvements captés | produit commercial permis, revente des données interdite (vu par la recherche, page non ouverte) ; des copies ont d'autres licences | BVH à convertir | non | sans compte |
| [VRoid Studio](https://vroid.com/en/studio/guidelines) | personnages de style manga | exports utilisables commercialement (vu par la recherche, page non ouverte) | application, pas de script trouvé | oui (format VRM) | style loin du nôtre |
| [Human Generator](https://superhivemarket.com/products/humgen3d) | humains réalistes | **payant** (~128 $ version commerciale vue) ; texte de licence non lu | module Blender | oui | écarté sans licence lue |
| [Character Creator](https://www.reallusion.com/license/content.html) | humains complets | **payant**, licence à lire | pas de mode script trouvé | oui | écarté |
| [SMPL-X](https://smpl-x.is.tue.mpg.de/modellicense.html), [FLAME](https://flame.is.tue.mpg.de/modellicense.html) | modèles statistiques | **non commercial** (sauf « SMPL-Body » et « FLAME 2023 Open », CC BY) | Python | FLAME oui | **à éviter** ; compte |
| [Anny](https://pypi.org/project/anny/) (NAVER) | corps paramétrique, tous âges, d'après MakeHuman | Apache 2.0 pour le code ; **certaines ressources téléchargées sont non commerciales** | Python (pas Blender) | « facial actions » | inutile si on a MPFB |

## 3. Trois voies (travail : estimations en séances, peu sûres)
| Voie | Contenu | Avantages | Risques | Travail |
|---|---|---|---|---|
| A. Nos figures, mieux proportionnées | tête réduite, mains et visage sculptés dans `nefFigures.js` | tenues, coupes, teints suivent déjà ; aucun outil ; léger | le volume tiré des pixels reste mou ; réduire la tête change la ressemblance ; plis pauvres | 2 à 4 |
| B. Corps libre retouché (**recommandée**) | un gabarit par stature, fabriqué par MPFB en script, stylisé, exporté une fois ; nos teintes, habits en couches, coiffures refaites | mains, visage, articulations et expressions justes d'emblée ; CC0 ; pas d'outil dans le jeu | refaire coupes, chapeaux, tenues en volumes ; risque de « mannequin réaliste » froid ; format et peau de l'os à écrire en WebGL | essai 1 à 2, puis 8 à 15 |
| C. Tout sculpter par script | comme les statues (`statues_visages.py`) | style entièrement à nous | visages et mains très longs à réussir ; animation à inventer | 15 et plus |

## 4. Recommandation
**B, jugée d'abord sur un essai, avec A en repli.** MPFB sert d'atelier : le jeu ne reçoit que des maillages et des poids, CC0. Partir du corps MPFB,
ramener à ~5,5 têtes, simplifier les traits ; la ressemblance au dessin vient des teintes, de la coupe, de la barbe, des lunettes, du chapeau.
Budget proposé (mon avis) : 3 000 à 5 000 triangles par personnage en jeu, 10 000 à 15 000 pour un gros plan.

### Animer le visage à bas coût
- **Visage en texture** (atlas de dessins : yeux, bouche) : quasi gratuit, un décalage d'UV ; le code le fait déjà pour les yeux clos (`cli`). Rendu dessiné, plat de profil.
- **Os** (mâchoire, paupières, sourcils, ~10) : quelques matrices par tête ; bien pour parler et cligner, pauvre pour le sourire.
- **Clés de forme** : le plus expressif ; une copie des positions (et normales) des sommets du visage par expression. 1 500 sommets × 8 × 24 octets ≈ 290 Ko (calculé).
  Mélangées dans le programme, elles sont limitées par le nombre d'attributs : ne garder que 2 à 4 actives, ou mélanger en JavaScript la seule tête en gros plan ([forum](https://forum.babylonjs.com/t/morphtargets-vs-bones/7940) : os contre formes, pas de chiffres sûrs).
- Proposition : **formes pour le gros plan, texture pour la foule**, à mesurer sur la tablette.

## 5. Premier essai : le maire assis, vu de près, huit expressions
Hors du jeu d'abord : une planche rendue par Blender (le modèle : `statues_visages.py`).
1. Lui demander deux ou trois images de référence du style qu'il aime.
2. MPFB en script : homme mûr, ~5,5 têtes, assis (cotes du §1), aux teintes et à la coupe d'UN des cinq maires (`maire.js`).
3. Huit expressions : neutre, sourire, rire, surprise, doute (un sourcil), contrarié, songeur, parole (bouche ouverte) ; plus le clignement.
4. Planche 8 cases + un plan derrière le bureau, à côté de l'actuel (`maireBureau.js`). Il juge avant tout branchement.
5. Puis seulement : export, poids, dix figures à l'écran sur ordinateur et tablette ; gestes, stylo, tampon (`docs/chantiers/mairie.md`).

## 6. Pas trouvé ou pas vérifié
- Fractions de Drillis et Contini (longueurs de segments) : source citée partout, chiffres non retrouvés, donc non repris. Cuisse, jambe, hauteur de la tête : non sourcées.
- Proportions par âge, écartement des yeux mesuré, largeur du nez : pas de table fiable trouvée. NASA et CAESAR : tableaux non lus (CAESAR est vendu, non vérifié).
- Proportions de jeux connus (Sims, Animal Crossing, Two Point) et articles d'artistes sur « attachant sans être jouet » : rien de solide.
- Pages refusées ou coupées : MPFB (liste des versions), Human Generator, VRoid, FAQ CMU, FAQ Mixamo, page de téléchargement de Blender.
- MPFB sur **Blender 5.2** et sans interface : **pas essayé**. ARKit : vérifier que les formes survivent à l'export.
- Licences : lues en résumé par un outil de recherche, sauf MPFB et MakeHuman (pages ouvertes). À relire avant toute publication payante.
