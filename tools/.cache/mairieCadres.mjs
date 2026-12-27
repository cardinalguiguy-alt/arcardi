/* ÉCRIT PAR tools/build-mairie.py — ne pas modifier à la main. Où se pose chaque image de l'hôtel de ville (en cases, coin nord-ouest) et sa ligne de tri (`null` : le fond).
   Les images : public/town/mairie/<pièce>-<jour|nuit>-z<cran>.webp */
export const CADRES = {
  anneau: { x: 15.25, y: 10.875, w: 13.5, h: 7.0625, tri: 90 },
  banc0: { x: 13.5, y: 27.375, w: 1.5, h: 3.25, tri: 29.8 },
  banc1: { x: 29.0, y: 27.375, w: 1.5625, h: 3.25, tri: 29.8 },
  bureau_huissier: { x: 24.875, y: 7.625, w: 2.25, h: 2.125, tri: 9.75 },
  chaise: { x: 4.125, y: 27.1875, w: 0.75, h: 1.25, tri: 28.4 },
  colonne: { x: 23.5625, y: 12.0625, w: 1.75, h: 9.0, tri: 24.369 },
  comptoir: { x: 24.5, y: 17.4375, w: 3.5, h: 3.8125, tri: 24 },
  fauteuil: { x: 6.0625, y: 17.625, w: 0.875, h: 2.0625, tri: 19.25 },
  fond_antichambre: { x: 14.75, y: 0.6875, w: 14.5, h: 16.6875, tri: null },
  fond_hall: { x: 12.25, y: 8.5625, w: 19.5, h: 27.875, tri: null },
  fond_mariages: { x: -0.0625, y: 11.6875, w: 14.1875, h: 22.625, tri: null },
  fond_plans: { x: 29.875, y: 11.6875, w: 14.1875, h: 22.625, tri: null },
  fond_vestibule: { x: 18.5625, y: 33.875, w: 6.875, h: 6.875, tri: null },
  globe: { x: 32.375, y: 29.875, w: 1.25, h: 2.25, tri: 32.1 },
  maquette: { x: 18.8125, y: 22.3125, w: 6.375, h: 5.9375, tri: 28.4 },
  muret_antichambre: { x: 14.75, y: 15.0625, w: 14.5, h: 1.8125, tri: 99 },
  muret_hall: { x: 12.25, y: 26.375, w: 19.5, h: 9.0, tri: 99 },
  muret_mariages: { x: -0.0625, y: 26.9375, w: 13.0, h: 7.4375, tri: 99 },
  muret_plans: { x: 31.0625, y: 26.9375, w: 13.0, h: 7.4375, tri: 99 },
  muret_vestibule: { x: 18.5625, y: 38.75, w: 6.875, h: 2.0, tri: 99 },
  plante: { x: 26.875, y: 28.875, w: 2.6875, h: 3.0625, tri: 99 },
  pupitre: { x: 37.3125, y: 28.9375, w: 2.375, h: 2.375, tri: 31.3 },
  souche: { x: 23.5625, y: 30.125, w: 1.75, h: 2.5625, tri: 29.191 },
  table_conseil: { x: 3.125, y: 18.8125, w: 6.75, h: 2.0625, tri: 21.05 },
  table_plans: { x: 35.4375, y: 23.0, w: 4.9375, h: 3.125, tri: 26.2 },
  tiroir: { x: 42.1875, y: 20.1875, w: 1.25, h: 3.8125, tri: 24.0 },
};
/* L'empreinte des images : elle voyage dans leur adresse (`?v=`), et le navigateur peut les garder. */
export const VERSION = "f3921bcb";
