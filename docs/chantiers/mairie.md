# La mairie, lot 1 : entrer dans un vrai hall, y trouver du monde et la ville en miniature

Demande : « on va refaire les intérieurs de la mairie, de l'église et du tribunal sur le modèle de la piscine pour les activités, interactions, qualité » ; « sois ambitieux. Je veux que le résultat soit génial, montre moi de quoi
tu es capable : qualité beauté, réalisme et performance » ; « j'aime les intéractions avec les employés et guides etc. » ; « prendre en charge le GRAND chantier de refonte des intérieurs » (2026-12-27).

**Décidé par lui** : la mairie d'abord, puis la boutique Garfield et le salon, puis le tribunal. La méthode (seul ou plusieurs agents) est laissée à l'agent.
**Tranché par l'agent, réversible** (`docs/PROJETS.md` §19, réponses « a ») : un hall et trois pièces au lieu de huit ; la vue en 3D dans le hall seulement ; la maquette vivante et le tableau des cours d'abord ; la salle des mariages maintenant,
la cérémonie après la séance à deux. **Rien de tout cela n'a été confirmé par lui.** ⚠️ Avant la série d'images : UNE image témoin du hall, jour et nuit, qu'il juge (sa règle pour les maisons).

**Ne doit pas changer** : la façade ; Léonie et ses sujets (`HALL_TOPICS`) ; le bureau du maire en 3D (`MaireScene.js`) ; aucun sujet de conversation ne donne d'or ni d'objet ; les trois repères de la quête (`clerkNPC`, `of: "mayorDesk"`, le chevron
`starHallInnerTarget`) ; aucune donnée sauvegardée de plus, aucune manipulation Supabase.


## ⏭️ SES DEMANDES DU 2026-12-27 (soir), POUR UNE AUTRE PASSE — rien de codé
**L'ordre (2026-12-28) : « après ça [la crypte] on se penche sur l'hdv […] avant tout l'agrandissement », « ce sera un très gros chantier » ; puis Froufrou et Garfield, puis le tribunal. « Pas tout pour aujourd'hui. »**
**Les CLOCHES en boucle : CORRIGÉ le 2026-12-28** (deux sonneries superposées à la pendule, douze coups toutes les 48 s ; reste un coup par heure, à moins de 10 cases). Pas écouté ; à lui demander s'il en entendait aussi DEHORS (rien n'y sonne l'heure dans le code).
Guillaume : « agrandir les dimensions des pièces de l'hdv, et que la maquette soit beaucoup plus proche de la réalité de la ville. spécialement en 3D. sans copier coller les gemini / enlever les nuages / on garde en projet de préciser l'intéraction avec le maire, qui est encore dessiné avec les anciennes formes ».
**SES PRÉCISIONS DU 2026-12-28, qui priment sur ce qui suit** : « la maquette est à la bonne taille. C'est les salles de l'hdv lui-même que je pensais agrandir de telle sorte qu'elles soient à l'échelle. Un grand hdv réaliste. Aussi retravailler la salle d'attente devant le bureau du maire, l'agrandir aussi et lui donner + de détails. Et enfin l'entrevue même avec le maire qui ne correspond plus aux graphismes qu'on utilise pour la 3D (les playmobils, qu'on arrangera aussi bientôt). »
Donc : la ville en miniature GARDE sa taille (5,6 × 4,2 cases) ; toutes les salles grandissent, l'antichambre comprise ; l'entrevue passe dans le chantier, avec les figures en volume du moteur de la cathédrale (`nefFigures.js`), pour qu'elle suive le jour où ces figures changent (`docs/PROJETS.md` §25).
**Deux plans proposés le 28 : `docs/chantiers/mairie-agrandissement.md`** (références et cotes sourcées). Retenu par l'agent, à juger sur image témoin, il n'a pas tranché : le plan A (patio sous verrière), côtés agrandis d'un tiers, escalier à deux volées du B.
⚠️ Les tableaux de ces plans ramènent l'antichambre de 172 à 30 m², l'INVERSE de sa demande : elle doit être plus grande qu'aujourd'hui. Références, objets et idées pour elle et pour le bureau : `docs/chantiers/mairie-antichambre-bureau.md` (tailles au jugé, regarder des photos avant de modéliser).
0. **LE PLAN EST À REFAIRE, à une échelle réaliste et vraisemblable** : « la taille des salles n'est pas franchement réaliste et proportionnelle, il faut la mettre à une échelle réaliste et rendre le plan vraisemblable, avec un sublime patio couvert d'un toit de verre haut assez grand ? ». Proposé en réponse : le patio sous verrière comme cœur, les salles rangées autour (galerie à l'étage), la ville en miniature au milieu, la lumière du ciel et la météo lues à travers le verre. Avant de dessiner : chercher de vrais hôtels de ville à cour couverte et leurs cotes, puis lui montrer le plan et des maquettes comme pour la cathédrale.
1. **Pièces plus grandes** (plan, collision, images de Blender, vue en 3D : tout suit les cotes de `mairie.js`).
2. **La ville en miniature fidèle à la vraie Valley Town**, surtout dans la vue en 3D : rues, bâtiments et parc à leur vraie place, lus sur la carte du jeu, chaque bâtiment REMODELÉ en volume ; jamais les images Gemini plaquées.
3. **ENLEVER les nuages** (il n'en veut plus du tout ; une réponse de Claude écrivait « plus de nuages », à ne pas lire comme « davantage »).
4. **FAIT le 2026-12-27 pour les banquettes de côté** (ici et à la piscine : la vraie pose de profil, `assisDeCote`, dans les deux sens ; les bancs du bas de la rotonde ne passent plus devant qui s'y assied) ; pas regardé : chez soi, le train, la vue en 3D. **La précision des positions assises**, ici d'abord, « mais ailleurs aussi » (cathédrale, piscine, chez soi, bancs de la ville) : mesurer l'écart entre le corps et chaque siège, dans la vue du dessus et en 3D.
5. **Les inscriptions dorées et les poutres** : « les textes sont trop nets et donnent l'impression d'être ajoutés sur la surface, à retravailler pour le réalisme des dorures ; mais aussi des poutres ». Lettres gravées ou posées à la feuille DANS le modèle Blender (creux, bord irrégulier, or usé qui prend la lumière de la salle), jamais écrites par-dessus l'image ; poutres : fil du bois, arêtes abattues, chevilles, noircissement.
6. **L'entrevue avec le maire est DANS le chantier depuis le 28** (`MaireScene.js`, `maireBureau.js`) : le bureau et le maire dans le même style que les vues en 3D ; ses règles et ses choix ne changent pas.

## LA VILLE EN MINIATURE : l'état des lieux (2026-12-28, lu dans le code ; rien de codé)
- **Aujourd'hui** : 5,6 × 4,2 cases, au 1/40 ; sol = le plan de la ville posé à plat ; les 59 emprises et les 1 384 arbres sont à leur VRAIE place, mais chaque bâtiment est une boîte à deux pentes dont la hauteur est tirée de sa profondeur (`tools/blender/mairie.py`), les arbres sont des boules, et le relief, les ponts, la fontaine, le kiosque, les haies, les lampadaires et la voie manquent.
- **Les nuages** ne sont que dans le code du jeu, aucun calcul d'image à refaire : la boucle de `mairieArt.js` (vue du dessus), sa copie dans `mairieYeux.js` (3D), puis `nuage()` et `NU`. ⚠️ La pluie et la neige de la maquette tombent DE ces nuages : les retirer retire aussi la météo.
- **À resservir** : `tools/blender/ville.py` (la ville vue du clocher : toits à croupe, fenêtres, cheminées, cinq arbres, cathédrale, ébauches de la mairie et du tribunal ; à sortir du script de rendu ; sa nef dépasse de la carte) ; la piscine complète (`tools/blender/piscine.py`). À bâtir : 4 modèles de maisons et la ruine, Garfield, le salon, la gare, le kiosque, la fontaine, les ponts.
- **Sa taille est BONNE (dit par lui le 28)** : on la garde. Au 1/40 une maison fait 8 pixels vue du dessus : la fidélité se joue surtout dans la vue en 3D (volumes, toits, relief, eau), et les silhouettes doivent se lire de loin.
- **L'ordre** : le plan ; l'export (relief, haies, voie, modèle de maison) dans `tools/clocher-plan.mjs` ; un module de miniature, un moule par type, répété ; UNE image témoin d'un quartier, à lui montrer ; le reste ; les vues en 3D en dernier. ⚠️ Le maillage de la 3D laisse tomber tout objet de moins de 0,055 case, et la mémoire de la 3D est déjà serrée.

## L'ENTREVUE AVEC LE MAIRE : l'état des lieux (2026-12-28, lu dans le code ; rien de codé)
- **Trois scènes sur un même décor** : l'audience et la finale de l'étoile (`MaireScene.js`), le dossier de la piscine (`MairePiscine.js`, champagne et maquette). Décor et maire : `maireBureau.js`, three.js, tout procédural ; règles : `maire.js`, `piscineProjet.js`.
- **La frontière propre** : `useBureau`, sous `Stage` (MaireScene.js). En gardant les props de `Stage` et ce que `view.current` transporte (pose, visage, parole, sursaut, minute, champagne…), ni les règles, ni le réseau, ni FermeGame ne bougent.
- **Le point dur, à prouver EN PREMIER par une image témoin** : le visage. Le maire a 8 expressions et une bouche qui parle, et c'est le retour de jeu ; les figures de la cathédrale n'ont ni sourcils ni bouche mobiles (`nefFigures.js`). À lier à la refonte des figures (`docs/PROJETS.md` §25).
- Manquent aussi : prendre un objet (stylo, tampon, flûte), le rire, le verre transparent, les cinq corps de maire. `verify-maire` (§11) et `render-maire` lisent `maireBureau.js` : à adapter ; `verify-quete` ne cherche ses textes que dans MaireScene.js et FermeGame.js.
- L'ordre : le maire assis de près avec ses 8 visages ; sortir POSE, FACE et les clés des corps dans un module pur ; le nouveau rendu derrière `Stage`, avec interrupteur ; les gestes ; la maquette et le champagne en dernier.
- Bogue existant : qui REGARDE l'audience d'un autre voit toujours le dossier du pont, même quand on parle budget (`topic` n'est pas transmis).

## Références
- **Rotonde de l'hôtel de ville de Dublin** (photos : Wikimedia Commons, recherche « city hall rotunda interior dome ») : colonnes cannelées en cercle, coupole à caissons bleu-gris percée d'un oculus vitré, couloir circulaire derrière les colonnes,
  lustres de laiton entre elles. C'est le modèle du hall : notre façade porte justement un lanterneau vert au milieu du toit.
- **Salle des mariages de Sèvres** (carte postale, Wikimedia Commons) : une estrade basse, une longue table de chêne, un médaillon au mur au-dessus, boiseries hautes à panneaux, chaises de bois en rangs avec une allée, fenêtre à gauche.
- **Mairie de Manchester** ([manchester.gov.uk](https://www.manchester.gov.uk/info/500323/town_hall/7285/history_of_manchester_town_hall/2)) : une mosaïque d'abeilles au sol du palier, et les noms de tous les maires écrits sur la verrière.
  À reprendre ici : la LYRE des bannières de notre façade en mosaïque au centre, les noms des maires passés sur l'anneau de la coupole (`mayorBallot` les connaît, mandat par mandat).
- **Mairie de Bois-Colombes** ([fiche](https://www.bois-colombes.fr/wp-content/uploads/histoire/ficheinfo-HDV.pdf)) : façade de brique et pierre comme la nôtre ; dedans, marbre aux escaliers, stuc et boiseries dans les salles d'apparat ; le bureau du maire
  s'ouvre dans la salle des mariages.
- Non trouvé : un plan coté. Les dimensions ci-dessous sont de l'agent, réglées sur les cinq travées de la façade.

## Le plan (cases ; nord en haut ; on entre par le sud)
| Lieu | Où | Ce qu'on y fait | Qui y travaille |
|---|---|---|---|
| **Le hall** | rotonde, centre (22, 20), rayon 9 ; huit colonnes au rayon 6,3 ; la maquette au centre | la maquette vivante, le tableau des cours, la vue en 3D | Léonie au comptoir ; l'huissier, qui guide |
| Vestibule | x 19 à 25, y 29 à 34 | l'entrée, le porte-parapluies les jours de pluie, l'affiche du jour | |
| **Salle des mariages et du conseil** | ouest, x 0 à 13, y 11 à 29 | s'asseoir, tenir conseil ; le jour du scrutin : isoloir, urne, dépouillement | les habitués, le jour du vote |
| **Salle des plans** | est, x 31 à 44, y 11 à 29 | cadastre, géomètre et archives en une seule pièce : la grande table, les tiroirs à plans, l'échelle | la géomètre |
| **Antichambre et bureau du maire** | nord, x 15 à 29, y 0 à 11 | attendre son rendez-vous, puis la scène 3D qui existe | l'huissier annonce |

## Les gens (un métier, une raison simple, une réaction)
- **L'huissier** : il remonte la pendule, ouvre et ferme, allume au soir. On lui demande un lieu, il y MARCHE devant nous et nous attend si l'on traîne (jamais de téléportation). Il annonce le rendez-vous à voix haute.
- **La géomètre** : elle tient la maquette à jour. Quand la ville change (piscine bâtie, chantier de la place, patinoire), on la voit y porter la pièce avec une pince. On lui demande un bâtiment, elle le montre du bout de sa règle.
- **Léonie** : garde ses sujets ; elle lève la tête quand on entre, écrit quand personne ne vient.

## Ce qui vit, et se déduit (aucun message réseau)
La maquette : l'heure, la neige, les fenêtres allumées, le train, un drapeau par joueur à sa vraie place. Le tableau des cours : des palettes qui claquent au changement de jour. Le jour entre par l'oculus : un disque de lumière qui tourne sur la mosaïque.

## Comment
Modèle : la cathédrale (`nef.js` plan pur, `tools/blender/nef.py`, `nefJeu.js`, `nefMonde.js`). Une zone neuve `mairie`, constante commune « ancienne / nouvelle » comme `C.NEF_NEUVE`. Plan, décor et branchement par une tête ; un agent Sonnet pour la maquette
et un pour le tableau des cours, chacun dans ses fichiers, une fois le plan écrit.

Tournée « avant » : `--pour avant-mairie` (hall, étage, façade).
Fait : cette fiche ; le plan du hall (`components/ferme/mairie.js`, que le jeu ne lit pas encore) ; le modèle du hall (`tools/blender/mairie.py`) et ses **images témoins**, jour et nuit : `docs/chantiers/mairie-temoin.jpg`.
Appris en le bâtissant : douze colonnes cachaient le comptoir et le tableau (huit suffisent, et le lanterneau de la façade a huit pans) ; vu du dessus, l'anneau que portent les colonnes couvre le mur du nord au-dessus de 4 cases : rien d'utile n'y va.
**L'image témoin montrée le 27, sa réponse : « on poursuit ».** Le style est donc gardé ; les noms, les textes et les réglages restent à juger en jeu.

## Fait le 2026-12-27 (le récit : README ferme, journal du jour)
1. **Le plan complet** (`mairie.js`) : hall, vestibule, salle des mariages, salle des plans, antichambre ; marche, sièges, lieux ; banc `verify-mairie`.
2. **Le décor** (`tools/blender/mairie.py`, `mairie_salles.py`, `mairie_yeux.py`) et **les images** (`tools/build-mairie.py`, `tools/build-mairie-yeux.py` → `public/town/mairie/`, et deux `hv-*.json` dans `public/town/nef/`).
3. **Le branchement** : zone `mairie`, `C.MAIRIE_NEUVE` (à `false`, l'ancien hall revient, il est toujours là).
4. **La vie** : Léonie ; Barnabé l'huissier, qui guide en marchant et nous attend ; Clémence la géomètre ; des visiteurs aux bancs ; la ville en miniature (heure, neige, nuages, fenêtres, un drapeau par joueur, on s'y penche) ; le tableau des cours ;
   la pendule à l'heure, qui bat ; le soleil et la lune par l'oculus ; la porte de l'antichambre qui s'ouvre quand on approche.
5. **La vue en 3D du hall** (V, `mairieYeux.js`) : on y marche, on s'y assoit, on y parle, on suit Barnabé ; la frise des maires en lettres d'or autour de la coupole.
Interrupteurs (`AJOUTS`) : `mairieVie`, `mairieSoleil`, `mairieYeux`.

## Reste, à décider avec lui
- Le jour du scrutin (isoloir, urne, dépouillement) et la cérémonie de mariage dans la salle de l'ouest : la salle est là, on s'y assoit, rien ne s'y passe encore.
- Clémence qui porte une pièce à la maquette quand la ville change ; l'affiche du jour au vestibule.
- Le bureau du maire garde sa scène 3D d'avant.
