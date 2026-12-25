/* ÉCRIT PAR tools/build-clocher.py — ne pas modifier à la main. Où se pose chaque image de la chambre des cloches (en cases, coin nord-ouest) et sa ligne de tri (`null` : le fond).
   Les images : public/town/nef/cl-<pièce>-<jour|nuit>-z<cran>.webp ; une cloche a ses `n` angles (de −84 à 84 degrés, de six en six) sur une planche de huit colonnes. */
export const CADRES = {
  charpente_n: { x: 102.0625, y: 23.125, w: 15.875, h: 13.6875, tri: 36.86 },
  charpente_s: { x: 102.0625, y: 26.375, w: 15.875, h: 16.5625, tri: 42.96 },
  choses: { x: 102.75, y: 21.6875, w: 11.5625, h: 14.5625, tri: 35.9 },
  chouette: { x: 105.6875, y: 39.0, w: 0.625, h: 1.125, tri: 36.9 },
  cloche0: { x: 106.5, y: 26.07, w: 7.0, h: 6.5, n: 29 },
  cloche1: { x: 101.95, y: 26.57, w: 6.0, h: 5.25, n: 29 },
  cloche2: { x: 112.45, y: 26.82, w: 5.0, h: 4.75, n: 29 },
  fond: { x: 100.825, y: 18.775, w: 18.375, h: 26.375, tri: null },
  mecanisme: { x: 114.8125, y: 32.4375, w: 1.875, h: 3.5625, tri: 36.0 },
  pigeon: { x: 103.625, y: 39.4375, w: 0.6875, h: 0.625, tri: 0 },
  rampe_n: { x: 102.5625, y: 40.9375, w: 2.25, h: 2.1875, tri: 42.15 },
  rampe_s: { x: 102.5625, y: 42.0625, w: 2.25, h: 2.1875, tri: 44.25 },
  roue0: { x: 108.0, y: 24.5, w: 4.0, h: 4.25, tri: 37.4 },
  roue1: { x: 103.25, y: 24.75, w: 3.5, h: 3.75, tri: 37.4 },
  roue2: { x: 113.5, y: 25.0, w: 3.0, h: 3.25, tri: 37.4 },
  sud: { x: 100.8125, y: 43.875, w: 18.375, h: 2.6875, tri: 99 },
};
