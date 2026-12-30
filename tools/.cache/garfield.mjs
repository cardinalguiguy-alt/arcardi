/* =============================================================================
   garfield.js — LA MAISON GARFIELD, DEDANS : LE PLAN DU REZ-DE-CHAUSSÉE (2026-12-30)
   -----------------------------------------------------------------------------
   Une seule salle, vue d'un seul coup d'œil. Fiche, choix de Guillaume et références : `docs/chantiers/garfield-salon.md`. Le jeu : `garfieldJeu.js` ; le dessin : `garfieldArt.js` ; les images : `tools/blender/garfield.py`.
   REPÈRE : des cases (0,82 m), le nord en haut. Un point se voit en (x, y − z). La façade dit où sont les choses : sa vitrine en avancée est à GAUCHE, sa porte à DROITE ; dedans aussi.
   LE CŒUR DU LIEU : LA TRINGLE DE LAITON. Elle descend de l'atelier par l'escalier, court en haut du mur du fond, passe au-dessus du grand miroir et s'arrête à la machine de Leo ; de là, sur ses poteaux, elle va jusqu'à la vitrine. Une tenue demandée arrive par là.
   Tout ce qui suit est exporté à Blender par `tools/mairie-plan.mjs <dossier> garfield` : une cote ne s'écrit qu'ici.
   ========================================================================== */
import { creerChemins } from "./chemins.mjs";
const R = (x, y, w, h) => ({ x, y, w, h });
export const W = 24, H = 21, Z = { mur: 5.6, coupe: 0.62, boiserie: 3.7, tringle: 4.95, poteau: 2.95 };
export const SALLE = R(2, 6, 20, 12);
/* La vitrine en avancée (l'oriel de la façade) : une estrade derrière le mur coupé, on n'y monte pas. */
export const VITRINE = { pts: [[4.2, 18], [5.1, 19.35], [11.3, 19.35], [12.2, 18]], z: 0.42, buste: { x: 8.2, y: 18.75 } };
export const SORTIE = { x: 16.4, y: 18, l: 2.2 }, ARRIVEE = { x: 16.4, y: 17.3 };
/* LA CABINE : un rideau de velours lie-de-vin, au mur du fond. On passe derrière, on ressort habillé. */
export const RIDEAU = { x: 4.0, y: 6.75, l: 2.2 }, DEVANT = { x: 4.0, y: 7.5 };
/* LA MACHINE DE LEO : une colonne de fonte, un grand volant de laiton ; il le tourne, la tringle avance. `arret` : là où la tenue s'arrête, pend et descend. */
export const MACHINE = { x: 6.35, y: 6.62, r: 0.62, z: 1.45, bloc: R(5.95, 6, 0.8, 0.75) }, LEO_MACHINE = { x: 7.25, y: 7.35 }, ARRET = { x: 5.45, y: 6.95 };
/* LE MIROIR EN TROIS PANNEAUX. Chaque glace : son pied d'un bord à l'autre (a → b), du bas au haut du verre. Les volets s'ouvrent de vingt degrés : de l'estrade, on s'y voit de côté. ⚠️ Un visage tient dans la glace si (distance au mur + hauteur de la tête) < z1 (salon.js). */
const O = 20 * Math.PI / 180, V = 1.15;
export const ESTRADE = { x: 10, y: 8.35, r: 1.0, z: 0.14 };
export const GLACES = [{ a: [9.0 - V * Math.cos(O), 6.12 + V * Math.sin(O)], b: [9.0, 6.12] }, { a: [9.0, 6.12], b: [11.0, 6.12] }, { a: [11.0, 6.12], b: [11.0 + V * Math.cos(O), 6.12 + V * Math.sin(O)] }].map((g) => ({ ...g, z0: 0.32, z1: 4.3 }));
/* LE MUR DES HUIT COULEURS : huit rouleaux de tissu debout, dans l'ordre de `WARDROBE_TINTS`. */
export const ETOFFES = R(12.95, 6, 3.9, 0.62), rouleau = (i) => ({ x: 13.4 + (i % 8) * 0.43, y: 6.62 });
export const COULEURS = Array.from({ length: 8 }, (_, i) => rouleau(i));
/* L'ESCALIER DE CARLA, à facettes de miroir ; un cordon tant que l'étage est en travaux. */
export const ESCALIER = R(17.5, 6, 4.5, 1.9), CORDON = { x: 17.3, y: 7.0 }, MARCHES = 9, HAUTE = 0.40;
/* Où est la tringle, à la distance `s` du haut de l'escalier : { x, y, z }. Trois morceaux droits : l'escalier, le mur, puis les poteaux jusqu'à la vitrine. */
export const TRINGLE = [[21.9, 6.95, 6.3], [18.2, 6.95, 4.95], [3.0, 6.95, 4.95], [2.45, 7.5, 4.6], [2.45, 9.0, 2.95], [2.45, 16.9, 2.95], [2.9, 17.75, 2.95], [4.85, 18.4, 2.95]];
const pasT = TRINGLE.slice(1).map((p, i) => Math.hypot(p[0] - TRINGLE[i][0], p[1] - TRINGLE[i][1], p[2] - TRINGLE[i][2])); export const LONGUEUR = pasT.reduce((a, b) => a + b, 0);
export function surTringle(s) { s = Math.max(0, Math.min(LONGUEUR, s)); let i = 0; while (i < pasT.length - 1 && s > pasT[i]) s -= pasT[i++]; const a = TRINGLE[i], b = TRINGLE[i + 1], u = s / pasT[i]; return { x: a[0] + (b[0] - a[0]) * u, y: a[1] + (b[1] - a[1]) * u, z: a[2] + (b[2] - a[2]) * u }; }
export const S_ARRET = pasT[0] + (TRINGLE[1][0] - ARRET.x);      // la distance où elle s'arrête au-dessus de la machine
export const POTEAUX = [[2.45, 9.0], [2.45, 11.65], [2.45, 14.3], [2.45, 16.9], [4.85, 18.4]].map(([x, y]) => ({ x, y }));
/* LES CINQ TENUES, sur des bustes, dans l'ordre de `WARDROBE_OUTFITS`. */
export const BUSTES = [8.95, 10.9, 12.85, 14.8, 16.75].map((y, i) => ({ x: i % 2 ? 4.15 : 3.6, y, r: 0.36 }))      /* deux cases d'écart : plus serrés, chacun cachait le précédent */;
/* LA GRANDE TABLE DE COUPE : les cinq chapeaux (`WARDROBE_HATS`). LE PORTE-FOULARDS : les quatre écharpes (`WARDROBE_SCARVES`). */
export const TABLE = R(11.2, 11.7, 5.6, 1.6), CHAPEAUX = Array.from({ length: 5 }, (_, i) => ({ x: 11.8 + i * 1.1, y: 12.4, z: 0.95 }));
export const PORTE_FOULARDS = R(6.6, 14.35, 3.6, 0.4), FOULARDS = Array.from({ length: 4 }, (_, i) => ({ x: 7.05 + i * 0.9, y: 14.55, z: 1.62 }));
/* LE CANAPÉ : les amis y regardent l'essayage (dos à nous, face au miroir). */
export const CANAPE = R(7.0, 10.85, 3.0, 0.95), SIEGES = [7.75, 9.25].map((x) => ({ x, y: 11.25, dir: 1, z: 0.5, k: "canape" }));
export const COMPTOIR = R(19.15, 11.2, 1.05, 4.2), CAISSE = { x: 20.95, y: 13.0 }, LIVRE = { x: 18.75, y: 14.5 };
export const PLANTES = [[21.0, 9.4], [12.9, 17.1]].map(([x, y]) => ({ x, y, r: 0.4 })), PARAPLUIES = { x: 18.6, y: 17.45, r: 0.26 };
/* Carla, sur son escalier : la marche d'où elle juge. */
export const CARLA = { pied: { x: 17.0, y: 7.55 }, x: 18.75, y: 7.45, z: 3 * HAUTE };
export const LIEUX = { caisse: CAISSE, machine: LEO_MACHINE, cabine: DEVANT, estrade: { x: 10, y: 8.35 }, carla: CARLA.pied, bustes: { x: 5.3, y: 12.8 }, table: { x: 14, y: 10.9 }, tableSud: { x: 14, y: 14.1 }, foulards: { x: 8.4, y: 15.4 }, livre: LIVRE, etoffes: { x: 14.9, y: 7.5 }, porte: { x: 14.6, y: 16.6 } };
/* La clientèle : [id, genre, tenue, sa tête, son vêtement, de, à] (minutes du jour). Elle flâne d'un étalage à l'autre. */
export const CLIENTS = [["g_eugenie", "f", 7, { c: 3, d: 8, b: 0 }, 560, 800], ["g_basile", "m", 4, { c: 0, d: 2, b: 3 }, 700, 960], ["g_violette", "f", 10, { c: 5, d: 6, b: 0 }, 900, 1120], ["g_octave", "m", 2, { c: 0, d: 5, b: 0 }, 545, 730], ["g_prudence", "f", 5, { c: 2, d: 1, b: 0 }, 780, 1010]];

/* ── MARCHER ── */
const R0 = 0.28, dansR = (r, x, y, m) => x > r.x - m && x < r.x + r.w + m && y > r.y - m && y < r.y + r.h + m;
export const BLOCS = [MACHINE.bloc, ETOFFES, ESCALIER, TABLE, PORTE_FOULARDS, CANAPE, COMPTOIR, R(7.85, 6, 4.3, 0.5)];
export const RONDS = [...BUSTES, ...PLANTES, PARAPLUIES, ...POTEAUX.map((p) => ({ ...p, r: 0.12 }))];
export function libre(x, y) {
  const m = R0 * 0.8; if (x < SALLE.x + m || x > SALLE.x + SALLE.w - m || y < SALLE.y + 0.42 || y > SALLE.y + SALLE.h - 0.12) return false; if (x < 3.1 && y > 8.2) return false;      // derrière les bustes, entre les poteaux : une bande où l'on se coincerait
  for (const b of BLOCS) if (dansR(b, x, y, m)) return false; for (const p of RONDS) if (Math.hypot(x - p.x, y - p.y) < p.r + m) return false; return true;
}
/* Un pas : on glisse le long de ce qui bloque, et l'on contourne un coin sans s'y arrêter (`pas`, salon.js). */
const BIAIS = [0.5, -0.5, 0.95, -0.95, 1.3, -1.3].map((a) => [Math.cos(a), Math.sin(a)]);
export function pas(x, y, dx, dy) {
  const n = Math.max(1, Math.ceil(Math.hypot(dx, dy) / 0.12)); dx /= n; dy /= n;
  for (let i = 0; i < n; i++) {
    if (libre(x + dx, y + dy)) { x += dx; y += dy; continue; } let ok = false;
    for (const [c, s] of BIAIS) { const ex = (dx * c - dy * s) * c, ey = (dx * s + dy * c) * c; if (libre(x + ex, y + ey) && libre(x + ex * 2.5, y + ey * 2.5)) { x += ex; y += ey; ok = true; break; } }
    if (!ok) break;
  } return [x, y];
}
/* Les gens de la maison contournent l'estrade : on ne passe pas devant quelqu'un qui se regarde. */
export const chemin = creerChemins({ w: W, h: H, libre }), cheminGens = creerChemins({ w: W, h: H, libre: (x, y) => libre(x, y) && Math.hypot(x - ESTRADE.x, y - ESTRADE.y) > ESTRADE.r + 0.35 });

/* ── LES GLACES, VUES DU DESSUS ── ce qui se tient en (x, y) devant la glace `i` s'y voit au point symétrique ; rend { x, y } ou null (derrière la glace, ou trop loin). */
export function refletDe(i, x, y) { const { a, b } = GLACES[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / l, uy = (b[1] - a[1]) / l, vx = x - a[0], vy = y - a[1], k = vx * ux + vy * uy, d = -vx * uy + vy * ux; return d <= 0 || d > 5.4 ? null : { x: x + 2 * d * uy, y: y - 2 * d * ux, d, k }; }
/* De quel côté regarde le reflet : au milieu, on se voit de face ; dans les volets, de profil. */
/* ⚠️ Le jeu retourne ensuite l'image du corps (les cheveux et les sacs changent de côté) : gauche et droite sont donc échangées ici, sinon on marcherait à reculons dans la glace. */
export const dirReflet = (i, d) => (d === 2 ? 3 : d === 3 ? 2 : d === 0 ? 1 : i === 1 ? 0 : i === 0 ? 2 : 3);

/* ── CE QUI EST EXPOSÉ ── { slot, idx (comme au catalogue, à partir de 1), x, y : où l'on se met pour le demander, r } */
export const ETALAGE = [...BUSTES.map((b, i) => ({ slot: "outfit", idx: i + 1, x: b.x, y: b.y, r: 1.15 })), ...CHAPEAUX.map((c, i) => ({ slot: "hat", idx: i + 1, x: c.x, y: 12.5, r: 1.55 })), ...FOULARDS.map((c, i) => ({ slot: "scarf", idx: i + 1, x: c.x, y: c.y, r: 1.0 })), ...COULEURS.map((c, i) => ({ slot: "tint", idx: i + 1, x: c.x, y: c.y, r: 1.0 }))];
