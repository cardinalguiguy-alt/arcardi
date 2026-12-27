# La piscine et l'orgue au doigt — les défauts 1 à 5 (2026-12-27)

Suite du « Deuxième passage SANS iPad » (`docs/PROJETS.md` §3, 2026-12-25). Les cinq premiers défauts sont corrigés. Chacun a été **reproduit au doigt
avant**, puis **rejoué après en 1180 × 746 et en 820 × 1106** (Chrome sans tête, émulation tactile, vrais appuis à plusieurs doigts, harnais
`app/audit-tmp` et `app/audit-orgue`). **Ni iPad, ni Safari** ; le son n'a pas été écouté.

`FermeGame.js` n'a pas eu à changer.

| Défaut | Reproduit | Après |
|---|---|---|
| 1. Toboggan : direction coincée | pouce gardé à la sortie : `S.tx` reste à 1, la longue-vue part seule jusqu'au bord | `S.tx` retombe à 0 pendant que le pouce est encore posé |
| 2. Longue-vue au doigt | ni glissé ni appui ne la bouge | on tire le paysage ; le vieux moulin visé et inscrit au carnet rien qu'en glissant |
| 3. Plongeoirs, course | aucun bouton en haut (tout toucher fait plonger) ni pendant la course | ◀ ▶ « Redescendre » sur la planche, « Abandonner » pendant la course |
| 4. Orgue couché | blanches de 18 px, le pincement ne fait rien | blanches de 35 px, trois claviers en entier ; le pincement zoome |
| 5. « Partitions » | « Jouer » à 1345 px, le panneau s'arrête à 680 | « Jouer » et « Écouter » collés au bas du panneau, quel que soit le défilement |

## Ce qui a été fait

- **1** (`bainsJeu.js`) : la direction au doigt et l'appui tombent avec le geste qui les lisait. La cause : la couche tactile quitte l'écran quand le
  geste change, et son « lâché » n'arrive jamais. La longue-vue ne lit plus cette direction (`bainsLieux.js`).
- **2** (`BainsHud.js`, `bainsVue.js`) : glisser le doigt tire le paysage, sans élan. `PAS` = 2/3 de point de tableau par pixel de doigt, debout comme
  couché : 4 200 px de glissé d'un bout de la vallée à l'autre. Le texte d'aide dit le geste au doigt.
- **3** (`BainsHud.js`, `globals.css`) : « Abandonner » est en haut à droite, loin des pouces qui battent la mesure. Sur la planche, les boutons
  n'existent qu'au doigt. Les deux textes d'aide des plongeoirs ont leur version tactile (FR et EN).
- **4** (`ConsoleOrgue.js`) : sur tout écran tactile, « Claviers » cadre les touches (le réglage des petits écrans). Le pincement prend deux doigts
  posés sur le bois ou la partition ; **pas sur les touches** (ce sont deux notes) **ni sur les tirants** (deux tirants). Lever un des deux doigts
  arrête le zoom sans faire sauter l'image.
- **5** (`ConsoleOrgue.js`) : la rangée « Jouer / Écouter » colle au bas du panneau. Le bandeau de lecture tient sur une ligne au doigt : avec les
  touches plus hautes, un titre long les couvrait.

## Au clavier et à la souris

Rien de neuf à l'écran en haut du plongeoir ni pendant la course ; flèches, flèche du bas et Échap font comme avant ; le cadrage de l'orgue est le
même. Seules différences : « Jouer / Écouter » restent aussi visibles, et la longue-vue se tire aussi à la souris.

## À juger

- **Orgue couché : la partition n'est plus dans la vue « Claviers ».** On la voit par « Pupitre », ou en pinçant pour reculer. En portrait, rien n'a
  changé. L'autre réglage (touches et pages ensemble) donnait des blanches de 23 px.
- La vitesse de la longue-vue et la place d'« Abandonner ».
- Quand le vent est coupé, le bouton « Pomper » couvre le dernier piston (« S ») dans la vue couchée ; il s'en va dès qu'on pompe.

## Pas fait, pas vu

- Les défauts 6 et 7 de la même liste (hors demande). Le 6, le bouton d'action coupé à 22 lettres, est dans `FermeGame.js`
  (`slice(0, 22)`, à l'endroit qui pose `setTouchPrompt`).
- Le plongeoir de 10 m, l'abandon d'une course à plusieurs, un vrai iPad, Safari.
- `docs/PROJETS.md` §3 dit encore « RIEN N'EST CORRIGÉ » : à mettre à jour (une autre conversation écrivait dans le dossier).

## Pour rejouer l'essai

Lâcher UN doigt parmi plusieurs par le protocole de Chrome demande un `touchEnd` qui porte ce seul point : l'omettre d'un `touchMove` le laisse posé,
et un pincement essayé ainsi paraît zoomer à l'envers.
