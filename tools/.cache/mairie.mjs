/* =============================================================================
   mairie.js — L'HÔTEL DE VILLE : SON PLAN ET SES RÈGLES (2026-12-27, agrandi le 28)
   -----------------------------------------------------------------------------
   Pur : aucun dessin, aucun réseau. Le même plan sert à Blender (`tools/mairie-plan.mjs` → `tools/blender/hdv.py`), à la collision, aux chemins des employés et au jeu.
   REPÈRE : une case = 16 px d'art, x vers l'est, y vers le sud (vers nous), z vers le haut ; un point se voit en (x, y − z). ÉCHELLE : 1 m = 1,22 case (l'œil des vues en 3D est à 1,95 case, soit 1,60 m).
   LA CONSIGNE DE GUILLAUME (28 décembre) : le hall d'entrée majestueux reste la ROTONDE ; le patio est « un espace à part, espace détente pour les employés de mairie et les visiteurs » ; « de grandes dimensions pour les
   salles, comme pour la piscine, où on a vraiment le sentiment de traverser un bâtiment grandeur nature ». L'ÉTALON : à la piscine, une salle DÉBORDE de l'écran (une trentaine de cases).
   LE PARTI : porte, vestibule, rotonde, escalier d'honneur sur un même axe ; le jardin est DERRIÈRE l'escalier, on y passe par les côtés, sous les paliers : on ne le traverse pour aller nulle part, on y va.
   Références : hôtel de ville de Dublin (la rotonde), Palais de la Bourse de Bordeaux (l'escalier à deux volées), jardin du Petit Palais (colonnade, bassins, café), cour du musée Gardner de Boston (jardin sous une haute verrière).
   ⚠️ L'ÉTAGE EST À y + 200 (`ETAGE`) : la même zone, le même message de position, et l'étage de chacun se LIT dans son y (la leçon du tribunal : ce qui se déduit ne se diffuse pas). `solA` rend 208,2 là-haut : y − solA
   tombe exactement au-dessus du rez-de-chaussée, et la caméra ne saute pas quand on change d'étage.
   La fiche : `docs/chantiers/mairie.md`. Le banc : `tools/verify-mairie.mjs`.
   ========================================================================== */
export const W = 76, H = 126, ETAGE = 200, HALL = { x: 38, y: 98, r: 14.5, rc: 11.6, bloc: 17.5 };
const RAD = Math.PI / 180, PI = Math.PI;
export const polaire = (r, a) => [HALL.x + r * Math.cos(a), HALL.y - r * Math.sin(a)];
/* Les hauteurs : lambris, haut des colonnes, dessus du balcon (= le sol de l'étage), dessous du balcon, naissance de la coupole, son oculus ; les salles ; le jardin : naissance des arcs, corniche, faîte du verre. */
export const Z = { lambris: 2.6, colonne: 7.3, entable: 8.2, mur: 7.7, etage: 8.2, coupole: 14.6, oculus: 2.6, coupe: 1.05, salle: 7.2, haute: 14, arc: 5.0, arc2: 13.0, corniche: 16.2, faite: 23.5 };
/* Huit colonnes, comme les huit pans du lanterneau ; elles portent le balcon rond. Celles du nord encadrent la grande baie de l'escalier. */
export const COLONNES = Array.from({ length: 8 }, (_, i) => { const a = (22.5 + 45 * i) * RAD; return { a, x: HALL.x + HALL.rc * Math.cos(a), y: HALL.y - HALL.rc * Math.sin(a), r: 0.72, sud: Math.sin(a) < 0 }; });
export const SOCLE = 1.116;
export const PORTES = [{ id: "mariages", a: PI, l: 4 }, { id: "escalier", a: PI / 2, l: 10 }, { id: "conseil", a: 0, l: 4 }, { id: "sortie", a: -PI / 2, l: 5 }];

/* ── LES PIÈCES ── */
const R = (x, y, w, h, o) => ({ x, y, w, h, ...o });
export const SALLES = {
  vestibule: R(31, 115.5, 14, 9), mariages: R(1, 81.5, 19.5, 33), conseil: R(55.5, 81.5, 19.5, 33), escalier: R(22, 63.5, 32, 17), plans: R(1, 63.5, 20, 17), archives: R(55, 63.5, 20, 17), jardin: R(19.5, 17, 37, 45),
  galerie: R(19.5, 217, 37, 45), attente: R(1, 263.5, 20, 17),
};
export const CUISINE = R(1, 49, 17.5, 13);      // sous le bureau du maire : la cuisine du café, fermée
export const PASSAGES = [R(20.3, 96, 3.8, 4), R(51.9, 96, 3.8, 4), R(33, 80.2, 10, 4.6), R(35.5, 111.7, 5, 4), R(20.9, 75, 1.2, 3), R(53.9, 75, 1.2, 3), R(22.6, 61.9, 3.8, 1.7), R(49.6, 61.9, 3.8, 1.7),
  R(22.6, 261.9, 3.8, 1.7), R(49.6, 261.9, 3.8, 1.7), R(20.9, 267, 1.2, 3.4), R(24.5, 280.2, 2.4, 11.4), R(49.1, 280.2, 2.4, 11.4)];
export const SORTIE = { x: 38, y: 124.5, l: 3.6 }, ARRIVEE = { x: 38, y: 123.2 };
export function salleDe(x, y) {
  if (y > 150) return y < 262.8 ? "galerie" : x < 21.5 ? "attente" : y < 280.4 ? "palier" : "balcon";
  if (y < 62.8) return "jardin"; if (y < 80.5 && !(y > 79.6 && x > 33 && x < 43)) return x < 21.5 ? "plans" : x > 54.5 ? "archives" : "escalier"; if (y > 115.6) return "vestibule"; if (x < 20.8) return "mariages"; if (x > 55.2) return "conseil"; return "hall";
}
/* Ce qui se peint ensemble : quatre décors, et chacun coupe les murs qui le cacheraient. Le fondu de l'un à l'autre : `mairieJeu.js`. */
export const DECOR = { vestibule: "hall", hall: "hall", mariages: "hall", conseil: "hall", escalier: "escalier", plans: "escalier", archives: "escalier", jardin: "jardin", galerie: "galerie", palier: "palier", balcon: "balcon", attente: "attente" };

/* ── L'ESCALIER D'HONNEUR ── une volée au milieu, un palier, deux volées qui s'écartent : quarante marches de 17 cm sur 30. Il se MONTE pour de bon ; arrivé en haut, le pas devient celui de l'étage (`passe`). */
export const MARCHES = { volee: R(34.3, 70.8, 7.4, 7), palier: R(34.1, 63.5, 7.8, 7.3), cote: { d0: 3.9, d1: 10.9, y0: 63.5, y1: 68.1 }, haut: 10.9, mi: 4.1 };
export const PALIERS = [R(22, 263.5, 5.1, 17), R(48.9, 263.5, 5.1, 17)];
const E_ = MARCHES, surMarche = (x, y) => { const d = Math.abs(x - 38); return (d < 3.7 && y > 70.8 && y < 77.8) || (d <= 3.9 && y <= 70.8 && y > 63.5) || (d > 3.9 && d < 10.9 && y > 63.5 && y < 68.1); };
/* Changer d'étage en marchant : au bord du palier, on passe du repère du bas à celui du haut, au même endroit de l'écran. */
export function passe(x, y) { const d = Math.abs(x - 38); if (y < 150 && y > 63.5 && y < 68.1 && d >= 10.9 && d < 11.1) return [x, y + ETAGE]; if (y > 263.5 && y < 268.1 && d < 10.9) return [x, y - ETAGE]; return [x, y]; }
/* L'escalier de fonte, en colimaçon : de la galerie au jardin, pour que l'étage ne soit pas un cul-de-sac. */
export const VIS = { x: 50.1, y: 23.5, r: 1.5, bas: [47.9, 23.5], haut: [53.6, 223.5] };

/* ── LA ROTONDE ── */
/* La maquette : toute Valley Town (224 cases sur 168) au quarantième. Elle garde SA taille (sa décision du 28). */
export const MAQUETTE = { x: HALL.x, y: HALL.y, l: 5.6, p: 4.2, z: 0.98, ech: 1 / 40, bord: 0.3 };
export const versMaquette = (tx, ty) => [MAQUETTE.x - MAQUETTE.l / 2 + tx * MAQUETTE.ech, MAQUETTE.y - MAQUETTE.p / 2 + ty * MAQUETTE.ech];
export const COMPTOIR = { r0: 12.65, r1: 13.35, a0: 40 * RAD, a1: 60 * RAD, z: 1.08 }, TABLEAU = { a: 125 * RAD, l: 2.9, z0: 1.3, z1: 3.6 }, PENDULE = { a: 31 * RAD };
export const BANCS_HALL = [147, 205, 335].map((d) => d * RAD), PLANTES_HALL = [73, 107, 163, 15, 222, 318].map((d) => d * RAD);
/* ── LA SALLE DES MARIAGES ── d'après celle de Sèvres. */
export const ESTRADE = R(4, 81.5, 13.5, 4.8, { z: 0.24 }), TABLE_CONSEIL = R(6.75, 84.3, 8, 1.05, { z: 0.78 });
export const FAUTEUILS = [7.9, 10.75, 13.6].map((x) => ({ x, y: 83.6 }));
export const CHAISES = Array.from({ length: 11 }, (_, i) => 92.4 + 1.75 * i).flatMap((y) => [3.2, 4.4, 5.6, 6.8, 8.0, 13.5, 14.7, 15.9, 17.1, 18.3].map((x) => ({ x, y }))).filter((c) => !(c.x > 12 && Math.abs(c.y - 98) < 1));      // le tapis de la porte reste libre
/* ── LA SALLE DU CONSEIL ── un hémicycle de trois rangs, tourné vers la table du maire ; au fond, les bancs du public. */
export const ESTRADE_C = R(58.5, 81.5, 13.5, 4.8, { z: 0.24 }), TABLE_MAIRE = R(61.25, 84.3, 8, 1.05, { z: 0.78 }), HEMI = { x: 65.25, y: 88.2, r: [4.4, 6.6, 8.8] };
export const FAUTEUILS_C = [62.4, 65.25, 68.1].map((x) => ({ x, y: 83.6 }));
export const PUPITRES = HEMI.r.flatMap((r, k) => { const n = Math.floor(r * 2.62 / 1.5 / 2); return [-1, 1].flatMap((s) => Array.from({ length: n }, (_, i) => { const a = PI / 2 + s * (0.13 + 1.02 / r + i * 1.5 / r); return { k, a, x: HEMI.x + r * Math.cos(a), y: HEMI.y + r * Math.sin(a) }; })); }).filter((p) => Math.abs(p.x - 65.25) < 8.6);
export const BANCS_PUBLIC = [104.5, 107, 109.5, 112].flatMap((y) => [R(58, y, 5.4, 0.6), R(67.1, y, 5.4, 0.6)]);
/* ── LA SALLE DES PLANS, LES ARCHIVES ── */
export const TABLE_PLANS = R(8, 71.2, 5.4, 2.2, { z: 0.82 }), CASIERS = R(2, 63.5, 8.6, 0.75, { z: 3.8 }), ECHELLE = { x: 5.4 }, PLAN_MURAL = { x: 15.7, l: 5.0, z0: 1.2, z1: 4.95 };
export const TIROIRS = [R(1, 68, 1, 2.6), R(1, 71.4, 1, 2.6), R(1, 74.8, 1, 2.6)], PUPITRE = R(15.6, 77.2, 2.2, 0.9), GLOBE = { x: 3.4, y: 78.6, r: 0.5 };
export const RAYONS = [R(63.2, 63.5, 11.8, 0.8, { z: 4.2 }), R(63.2, 69.6, 10.2, 0.9, { z: 2.7 }), R(63.2, 74.4, 10.2, 0.9, { z: 2.7 })], TABLE_LECTURE = R(57, 67.8, 3.6, 1.6, { z: 0.8 });

/* ── LE JARDIN SOUS VERRE ── un canal et son bassin rond (carpes, nymphéas, jet), deux petits ponts, trois massifs, le café et sa terrasse, les tables d'échecs, les chaises longues, le coin des livres. */
export const JARDIN = { x: 38, y: 39.5, vide: R(24, 21.5, 28, 36), t: 4 };
export const EAU = { r: 4.1, bord: 0.42, canal: R(36.4, 27.5, 3.2, 24), ponts: [31.7, 47.3], pont: 1.1 };
export const PILES = [...Array.from({ length: 8 }, (_, i) => 24 + 4 * i).flatMap((x) => [{ x, y: 21.5 }, { x, y: 57.5, sud: 1 }]), ...Array.from({ length: 8 }, (_, i) => 25.5 + 4 * i).flatMap((y) => [{ x: 24, y, cote: 1 }, { x: 52, y, cote: 1 }])], PILE = 0.5;
export const MASSIFS = [R(26.6, 24.8, 5.8, 9.2), R(43.6, 24.8, 3.6, 9.2), R(43.6, 48.6, 5.8, 5.8)];
export const COMPTOIR_CAFE = R(20.9, 41.6, 1, 7.4, { z: 1.08 }), GUERIDONS = [[27.4, 44.4], [27.4, 48.2], [27.4, 52], [31.4, 46.3], [31.4, 50.1], [31.4, 53.9]].map(([x, y]) => ({ x, y, r: 0.5 }));
export const ECHECS = [33.2, 39.5, 45.8].map((y) => ({ x: 54.6, y })), TRANSATS = [43.9, 46.1, 48.3].map((x) => ({ x, y: 45.9 })), BANCS_JARDIN = [[33.3, 26.8], [33.3, 31.2], [42.7, 26.8], [42.7, 31.2], [42.7, 51.6]].map(([x, y]) => ({ x, y, dir: x < 38 ? 3 : 2 }));
export const JARDINIERES = [...[30, 34, 42, 46].map((x) => R(x - 1.1, 57.2, 2.2, 0.7)), ...[27.5, 31.5, 35.5].map((y) => R(23.65, y - 1.1, 0.7, 2.2)), R(51.65, 28.4, 0.7, 2.2), R(51.65, 48.4, 0.7, 2.2)];      // des fleurs entre les colonnes
export const LIVRES = R(32.5, 17, 11, 0.7, { z: 3.4 }), SOFAS = [[34.6, 19.5], [41.4, 19.5]].map(([x, y]) => ({ x, y })), BACS = [[28.2, 39.5], [47.8, 39.5], [22, 55.6], [54, 55.6], [22, 19.2], [54, 19.2]].map(([x, y]) => ({ x, y, r: 0.85 }));

/* ── LA SALLE D'ATTENTE ── à l'étage ; la grande porte capitonnée est celle du maire. */
export const PORTE_MAIRE = { x: 10, y: 263.5, l: 3.0 }, BUREAU_HUISSIER = R(13.6, 266.2, 2.4, 1.0, { z: 0.8 }), BANCS_ANTE = [268.4, 272, 275.6].map((y) => ({ x: 1.8, y })), BANCS_ANTE_E = [272.6, 276.2].map((y) => ({ x: 20.2, y })), AQUARIUM = R(16.2, 263.5, 3.6, 1.0, { z: 1.0 }), POELE = { x: 2.2, y: 264.7, r: 0.7 };
export const SALON = { rond: { x: 10, y: 273.6, r: 0.85 }, sofas: [{ x: 10, y: 270.9, dir: 0 }, { x: 10, y: 276.3, dir: 1 }], fauteuils: [{ x: 7.1, y: 273.6, dir: 3 }, { x: 12.9, y: 273.6, dir: 2 }] }, VITRINE = R(4.2, 263.5, 2.8, 0.7, { z: 2.6 }), NAVIRE = R(15.9, 273.3, 2.2, 1.1, { z: 0.95 }), HORLOGE = R(1, 277.7, 0.7, 0.9), LAMPADAIRES = [{ x: 8.2, y: 270.6, r: 0.22 }, { x: 11.8, y: 276.6, r: 0.22 }];

/* ── LA COLLISION ── un point (les pieds) et sa marge. */
const R0 = 0.28, dansR = (R, x, y, m) => x > R.x - m && x < R.x + R.w + m && y > R.y - m && y < R.y + R.h + m, tour = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const dansArc = (q, x, y, m) => { const dx = x - HALL.x, dy = HALL.y - y, r = Math.hypot(dx, dy); if (r < q.r0 - m || r > q.r1 + m) return false; const c = (q.a0 + q.a1) / 2; return Math.abs(tour(Math.atan2(dy, dx) - c)) < (q.a1 - q.a0) / 2 + m / r; };
const arcDe = (a, l, p) => ({ r0: HALL.r - 0.1 - p, r1: HALL.r + 1, a0: a - l / 2 / HALL.r, a1: a + l / 2 / HALL.r });      // un meuble adossé au mur rond
export const ARCS = [{ ...COMPTOIR, r1: HALL.r + 1 }, arcDe(PENDULE.a, 1.0, 0.55), ...BANCS_HALL.map((a) => arcDe(a, 2.0, 0.62))];
const pot = (x, y) => ({ x, y, r: 0.48 });
export const PORTE_PARAPLUIES = { x: 43.9, y: 116.6, r: 0.28 };
export const RONDS = [...PLANTES_HALL.map((a) => pot(...polaire(HALL.r - 0.75, a))), GLOBE, pot(1.9, 113.6), pot(19.6, 113.6), pot(1.9, 82.4), pot(19.6, 82.4), pot(56.4, 113.6), pot(74.1, 113.6), pot(56.4, 82.4), pot(74.1, 82.4), pot(20.2, 64.3), pot(56, 64.3), pot(32, 116.4), pot(32, 123.6), pot(44, 123.6),
  pot(1.9, 279.6), pot(20.1, 279.6), pot(20.2, 264.4), pot(29.6, 79.6), pot(46.4, 79.6), ...GUERIDONS, ...BACS, POELE, ...LAMPADAIRES, { ...SALON.rond }];
const carre = (c, a, b = a) => R(c.x - a, c.y - b, 2 * a, 2 * b), SIEGE = (c) => carre(c, 0.34);
export const BLOCS = [R(MAQUETTE.x - MAQUETTE.l / 2 - 0.3, MAQUETTE.y - MAQUETTE.p / 2 - 0.3, MAQUETTE.l + 0.6, MAQUETTE.p + 0.6), TABLE_CONSEIL, ...FAUTEUILS.map(SIEGE), TABLE_MAIRE, ...FAUTEUILS_C.map(SIEGE), ...BANCS_PUBLIC, TABLE_PLANS, CASIERS, ...TIROIRS, PUPITRE, ...RAYONS, TABLE_LECTURE,
  ...MASSIFS, ...JARDINIERES, COMPTOIR_CAFE, ...ECHECS.map((c) => carre(c, 0.5)), ...TRANSATS.map((c) => carre(c, 0.45, 1.0)), ...BANCS_JARDIN.map((c) => carre(c, 0.35, 1.1)), LIVRES, ...SOFAS.map((c) => carre(c, 1.3, 0.5)), BUREAU_HUISSIER, AQUARIUM, VITRINE, NAVIRE, HORLOGE, ...[...BANCS_ANTE, ...BANCS_ANTE_E].map((b) => carre(b, 0.35, 0.95)), ...SALON.sofas.map((c) => carre(c, 1.3, 0.5)), ...SALON.fauteuils.map((c) => carre(c, 0.5))];
const CH = [...CHAISES, ...PUPITRES].map(SIEGE);
export function dedans(x, y, m = R0) {
  const d = Math.hypot(x - HALL.x, y - HALL.y); if (d < HALL.r - 0.24 - m) return true;
  if (y > 150) { const e = Math.hypot(x - HALL.x, y - ETAGE - HALL.y); if (e < HALL.r - 0.24 - m && e > HALL.rc + m - 0.05) return true; for (const p of PALIERS) if (x > p.x + (p.x < 30 ? m : m - 0.1) && x < p.x + p.w - (p.x > 30 ? m : m - 0.1) && y > p.y + m && y < p.y + p.h - m) return true; if (y > 263.5 + m && y < 268.1 - m && Math.abs(x - 38) > 10.4 && Math.abs(x - 38) < 12) return true; }
  for (const s of Object.values(SALLES)) if (x > s.x + m && x < s.x + s.w - m && y > s.y + m && y < s.y + s.h - (s === SALLES.vestibule ? 0 : m)) return true;
  for (const p of PASSAGES) { const cote = p.w < 4; if (p.h > p.w * 0.9 && cote && p.w < 3.9 && p.h < 5 && p.y !== 261.9 && p.y !== 61.9 ? y > p.y + 0.1 + m && y < p.y + p.h - 0.1 - m && x > p.x - 0.6 && x < p.x + p.w + 0.6 : x > p.x + 0.1 + m && x < p.x + p.w - 0.1 - m && y > p.y - 0.6 && y < p.y + p.h + 0.6) return true; }
  return false;
}
/* 2026-12-28 — LES MEUBLES RANGÉS PAR ZONES de quatre cases : chaque point relisait tous ceux du bâtiment, et un long chemin tenait l'image 26 ms. On ne regarde que ce qui touche la zone, élargi d'une demi-case (plus que le corps d'un marcheur). Rempli à la demande, une zone à la fois. */
const ZONES = new Map(), voisins = (x, y) => { const i = Math.floor(x / 4), j = Math.floor(y / 4), k = j * 64 + i; let z = ZONES.get(k); if (!z) { const o = 0.5, x0 = i * 4 - o, x1 = x0 + 4 + 2 * o, y0 = j * 4 - o, y1 = y0 + 4 + 2 * o, R = (b) => b.x < x1 && b.x + b.w > x0 && b.y < y1 && b.y + b.h > y0; ZONES.set(k, z = { b: BLOCS.filter(R), c: CH.filter(R), r: RONDS.filter((p) => p.x - p.r < x1 && p.x + p.r > x0 && p.y - p.r < y1 && p.y + p.r > y0) }); } return z; };
/* Le vide du jardin, vu de la galerie : la balustrade arrête, sauf à la vis. */
const VI = JARDIN.vide;
export function libre(x, y, chaises = true) {
  const m = R0 * 0.8;
  if (y < 150 && surMarche(x, y)) { const d = Math.abs(x - 38); if (y > 70.8) return d < 3.7 - R0; if (d <= 3.9) return y > 63.5 + R0 && (d < 3.9 - R0 || y < 68.1 - R0); return y > 63.5 + R0 && y < 68.1 - R0; }
  if (!dedans(x, y)) return false;
  if (y > 150) { if (x > VI.x - 0.35 - m && x < VI.x + VI.w + 0.35 + m && y > 221.15 - m && y < 257.85 + m) return false; }
  else {
    if (y > 63.5 - m && y < 77.8 && ((Math.abs(x - 38) < 3.7 + m && y > 70.8) || (Math.abs(x - 38) < 3.9 + m && y < 70.8 + m) || (Math.abs(x - 38) < 10.9 + m && y < 68.1 + m))) return false;      // le massif de l'escalier
    if (Math.hypot(x - VIS.x, y - VIS.y) < VIS.r + m) return false;
    if (Math.hypot(x - JARDIN.x, y - JARDIN.y) < EAU.r + EAU.bord + m || (dansR(EAU.canal, x, y, EAU.bord + m) && !EAU.ponts.some((q) => Math.abs(y - q) < EAU.pont - m))) return false;
    for (const p of PILES) if (Math.abs(x - p.x) < PILE + 0.06 + m && Math.abs(y - p.y) < PILE + 0.06 + m) return false;
    for (const c of COLONNES) if (Math.abs(x - c.x) < SOCLE + m && Math.abs(y - c.y) < SOCLE + m) return false;
    for (const q of ARCS) if (dansArc(q, x, y, m)) return false; if (Math.hypot(x - PORTE_PARAPLUIES.x, y - PORTE_PARAPLUIES.y) < PORTE_PARAPLUIES.r + m) return false;
  }
  const z = voisins(x, y); for (const p of z.r) if (Math.hypot(x - p.x, y - p.y) < p.r + m) return false;
  for (const b of z.b) if (dansR(b, x, y, m)) return false; if (chaises) for (const b of z.c) if (dansR(b, x, y, 0.12)) return false; return true;
}
/* La hauteur du sol : les estrades, l'escalier, l'étage. */
export function solA(x, y) {
  if (y > 150) return ETAGE + Z.etage; if (dansR(ESTRADE, x, y, 0) || dansR(ESTRADE_C, x, y, 0)) return 0.24; if (y < 63.5 || y > 77.8) return 0;
  const d = Math.abs(x - 38); if (y > 70.8) return d < 3.7 ? E_.mi * (77.8 - y) / 7 : 0; if (d <= 3.9) return E_.mi; return y < 68.1 && d < 10.9 ? Math.min(Z.etage, E_.mi + (Z.etage - E_.mi) * (d - 3.9) / 7) : 0;
}
/* Un pas : on glisse le long de ce qui bloque, et on contourne un coin sans s'y arrêter (`pas`, nef.js ; ici les murs sont ronds : on essaie aussi de biais, des deux côtés). */
const BIAIS = [0.5, -0.5, 0.95, -0.95, 1.3, -1.3].map((a) => [Math.cos(a), Math.sin(a)]);
export function pas(x, y, dx, dy) {
  const n = Math.max(1, Math.ceil(Math.hypot(dx, dy) / 0.12)); dx /= n; dy /= n;
  const va = (u, v) => { const q = passe(u, v); if (q[1] !== v && v < 150 && Math.abs(x - 38) >= 10.9) return null; return libre(...q) ? q : null; };      // ⚠️ on ne monte que depuis la dernière marche : au sol, sous le palier, on passe aussi par là
  for (let i = 0; i < n; i++) {
    let q = va(x + dx, y + dy); if (q) { [x, y] = q; continue; } let ok = false;
    for (const [c, s] of BIAIS) { const ex = (dx * c - dy * s) * c, ey = (dx * s + dy * c) * c; q = va(x + ex, y + ey); if (q && va(x + ex * 2.5, y + ey * 2.5)) { [x, y] = q; ok = true; break; } }
    if (!ok) break;
  } return [x, y];
}

/* ── LES CHEMINS DES EMPLOYÉS ── le plus court, sur une grille d'une demi-case, puis tendu : jamais de téléportation, jamais à travers un meuble. */
const G = 0.4, NX = Math.ceil(W / G), NY = Math.ceil(H / G); const GRILLES = [null, null];      // une grille par étage
const large = (x, y) => libre(x, y) && libre(x + 0.12, y) && libre(x - 0.12, y) && libre(x, y + 0.12) && libre(x, y - 0.12);
const grille = (n) => GRILLES[n] || (GRILLES[n] = Uint8Array.from({ length: NX * NY }, (_, i) => (large((i % NX) * G, ((i / NX) | 0) * G + n * ETAGE) ? 1 : 0)));
const visible = (a, b) => { const d = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.ceil(d / 0.1); for (const [o, pas] of [[4, 8], [1, 1]]) for (let i = o; i < n; i += pas) if (!large(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n)) return false; return true; };      // à grands pas d'abord : un mur en travers se trouve tout de suite
function proche(x, y, n) { const g = grille(n); let m = -1, md = 9; for (let j = -4; j <= 4; j++) for (let i = -4; i <= 4; i++) { const u = Math.round(x / G) + i, v = Math.round(y / G) + j; if (u < 0 || v < 0 || u >= NX || v >= NY || !g[v * NX + u]) continue; const d = Math.hypot(u * G - x, v * G - y); if (d < md) { md = d; m = v * NX + u; } } return m; }
export const preparerChemins = () => { grille(0); grille(1); };      // quarante millièmes de seconde, une seule fois : pendant l'attente de l'entrée
/* Où l'on change d'étage, de chaque côté : SUR la dernière marche. ⚠️ 2026-12-29 — à 11,05 du milieu, c'était au bas le sol SOUS le palier : Barnabé y allait tout droit et surgissait à l'étage à travers le mur (vu par Guillaume). Le banc suit maintenant la hauteur du sol le long de chaque trajet. */
const HAUTS = [-1, 1].map((s) => [38 + s * 10.7, 65.8]);
/* 2026-12-29 — À QUELLE DISTANCE, D'UN ÉTAGE À L'AUTRE : par le haut des marches le plus proche. À vol d'oiseau l'étage est à deux cents cases : Barnabé, une marche plus haut, croyait qu'on l'avait perdu et s'arrêtait. */
export const distance = (a, b) => { const n = a[1] > 150, o = b[1] > 150; return n === o ? Math.hypot(a[0] - b[0], a[1] - b[1]) : Math.min(...HAUTS.map(([x, y]) => Math.hypot(a[0] - x, a[1] - y - (n ? ETAGE : 0)) + Math.hypot(b[0] - x, b[1] - y - (o ? ETAGE : 0)))); };
export function chemin(de, vers) {
  const n0 = de[1] > 150 ? 1 : 0, n1 = vers[1] > 150 ? 1 : 0; if (n0 === n1) return cheminPlat(de, vers, n0);
  const vol = ([x, y]) => Math.hypot(de[0] - x, de[1] - y - n0 * ETAGE) + Math.hypot(vers[0] - x, vers[1] - y - n1 * ETAGE);      /* la volée la plus proche d'abord ; l'autre ne se cherche que si elle peut être plus courte */
  let m = null, ml = 1e9; for (const [x, y] of [...HAUTS].sort((a, b) => vol(a) - vol(b))) { if (ml <= vol([x, y])) break; const A = cheminPlat(de, [x, y + n0 * ETAGE], n0), B = A && cheminPlat([x, y + n1 * ETAGE], vers, n1); if (!B) continue; const l = longueur(A) + longueur(B); if (l < ml) { ml = l; m = [...A, ...B]; } } return m;
}
function cheminPlat(de, vers, etage) {
  if (visible(de, vers)) return [de, vers]; const dy = etage * ETAGE; de = [de[0], de[1] - dy]; vers = [vers[0], vers[1] - dy]; const visible_ = (a, b) => visible([a[0], a[1] + dy], [b[0], b[1] + dy]), g = grille(etage), s = proche(...de, etage), t = proche(...vers, etage); if (s < 0 || t < 0) return null;
  const cout = new Float32Array(NX * NY).fill(1e9), pere = new Int32Array(NX * NY).fill(-1), seaux = [[s]]; cout[s] = 0; let fait = 0; const h = (i) => Math.hypot((i % NX) - (t % NX), ((i / NX) | 0) - ((t / NX) | 0));
  for (let k = 0; k < seaux.length; k++) for (let q; seaux[k] && (q = seaux[k].pop()) != null;) {
    if (q === t) { fait = 1; k = 1e9; break; } const qx = q % NX, qy = (q / NX) | 0;
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { if (!i && !j) continue; const u = qx + i, v = qy + j, n = v * NX + u; if (u < 0 || v < 0 || u >= NX || v >= NY || !g[n] || (i && j && (!g[qy * NX + u] || !g[v * NX + qx]))) continue; const c = cout[q] + (i && j ? 1.4142 : 1); if (c < cout[n] - 1e-4) { cout[n] = c; pere[n] = q; const b = Math.max(k, Math.round((c + h(n)) * 2)); (seaux[b] || (seaux[b] = [])).push(n); } }
  }
  if (!fait) return null; const P = [vers]; for (let i = t; i >= 0; i = pere[i]) P.push([(i % NX) * G, ((i / NX) | 0) * G]); P.push(de); P.reverse(); { const n = P.length - 1, L = P.filter((_, i) => i === 0 || i === n || i === 1 || i === n - 1 || i % 4 === 0); if (L.every((q, i) => !i || visible_(L[i - 1], q))) { P.length = 0; P.push(...L); } }      // 2026-12-27 — un point sur quatre suffit pour tendre la corde : seize fois moins de regards, sinon l'image s'arrêtait 40 ms quand on parlait à Barnabé
  const R = [P[0]]; for (let i = 0; i < P.length - 1;) { let j = P.length - 1; while (j > i + 1 && !visible_(P[i], P[j])) j--; R.push(P[j]); i = j; } return R.map((q) => [q[0], q[1] + dy]);
}
const ecart = (a, b) => (Math.abs(a[1] - b[1]) > 150 ? 0 : Math.hypot(b[0] - a[0], b[1] - a[1]));      // changer d'étage ne compte pas : c'est le même point
export const longueur = (P) => P.reduce((s, p, i) => (i ? s + ecart(P[i - 1], p) : 0), 0);
/* Où l'on est après `s` cases sur ce chemin, et vers où l'on regarde. */
export function sur(P, s) { for (let i = 1; i < P.length; i++) { const [ax, ay] = P[i - 1], [bx, by] = P[i], d = ecart(P[i - 1], P[i]); if (!d && i < P.length - 1) continue; if (s <= d || i === P.length - 1) { const k = d ? Math.min(1, s / d) : 1; return { x: ax + (bx - ax) * k, y: ay + (by - ay) * k, a: Math.atan2(by - ay, bx - ax), fini: s >= d && i === P.length - 1 }; } s -= d; } return { x: P[0][0], y: P[0][1], a: 0, fini: true }; }

/* ── LES GENS À LEUR POSTE, ET LES ENDROITS OÙ L'ON AGIT ── */
export const LEONIE = (() => { const [x, y] = polaire(13.86, 50 * RAD); return { x, y }; })();
export const GEOMETRE = { x: 10.7, y: 70.6 }, HUISSIER = { x: 41.4, y: 106.4 }, HUISSIER_PENDULE = (() => { const [x, y] = polaire(13.25, PENDULE.a); return { x, y }; })(), SERVEUSE = { x: 20.2, y: 45.3 };
/* Où l'on se tient pour faire la chose : l'invite, le chevron de la quête et l'huissier qui guide lisent la MÊME table. */
const [cx, cy] = polaire(12.05, 47 * RAD), [tx, ty] = polaire(13.0, TABLEAU.a);
export const LIEUX = {
  accueil: { x: cx, y: cy, r: 1.8 }, cours: { x: tx, y: ty, r: 1.7 }, maquette: { x: MAQUETTE.x, y: MAQUETTE.y + 3.0, r: 1.5 }, maire: { x: PORTE_MAIRE.x, y: PORTE_MAIRE.y + 1.0, r: 2.4 },
  mariages: { x: 10.75, y: 88.6, r: 1.5 }, conseil: { x: 65.25, y: 88.6, r: 1.5 }, plans: { x: 10.7, y: 74.4, r: 1.5 }, archives: { x: 60, y: 72.4, r: 1.5 }, jardin: { x: 38, y: 47.3, r: 1.5 }, cafe: { x: 22.8, y: 45.3, r: 1.5 }, sortie: { x: SORTIE.x, y: SORTIE.y - 1.2, r: 1.2 },
};
/* S'asseoir : la place, et vers où l'on regarde (0 au sud, 1 au nord, 2 à l'ouest, 3 à l'est, comme les personnages). `libre` : la place compte-t-elle dans la collision de la marche ? non : on s'assoit, on se relève où l'on était. */
export const SIEGES = [
  ...BANCS_HALL.flatMap((a) => [-0.034, 0.034].map((d) => { const [x, y] = polaire(HALL.r - 0.46, a + d); return { x, y, dir: Math.cos(a) < 0 ? 3 : 2, z: 0.52 }; })),
  ...FAUTEUILS.map((f) => ({ x: f.x, y: f.y, dir: 0, z: 0.5 + ESTRADE.z })), ...FAUTEUILS_C.map((f) => ({ x: f.x, y: f.y, dir: 0, z: 0.5 + ESTRADE_C.z })), ...CHAISES.map((c) => ({ x: c.x, y: c.y, dir: 1, z: 0.5 })), ...PUPITRES.map((c) => ({ x: c.x, y: c.y, dir: 1, z: 0.5 })),
  ...BANCS_PUBLIC.flatMap((b) => [0.9, 2.7, 4.5].map((d) => ({ x: b.x + d, y: b.y + 0.3, dir: 1, z: 0.5 }))),
  ...GUERIDONS.flatMap((g) => [-1, 1].map((s) => ({ x: g.x + s * 0.95, y: g.y, dir: s < 0 ? 3 : 2, z: 0.5 }))), ...ECHECS.flatMap((g) => [-1, 1].map((s) => ({ x: g.x, y: g.y + s * 0.95, dir: s < 0 ? 0 : 1, z: 0.5, echecs: 1 }))), ...TRANSATS.map((c) => ({ x: c.x, y: c.y + 0.1, dir: 0, z: 0.4 })),
  ...BANCS_JARDIN.flatMap((b) => [-0.5, 0.5].map((d) => ({ x: b.x, y: b.y + d, dir: b.dir, z: 0.5 }))), ...SOFAS.flatMap((c) => [-0.6, 0.6].map((d) => ({ x: c.x + d, y: c.y, dir: 0, z: 0.48 }))),
  ...BANCS_ANTE.flatMap((b) => [-0.45, 0.45].map((d) => ({ x: b.x, y: b.y + d, dir: 3, z: 0.52 }))), ...BANCS_ANTE_E.flatMap((b) => [-0.45, 0.45].map((d) => ({ x: b.x, y: b.y + d, dir: 2, z: 0.52 }))), ...SALON.sofas.flatMap((c) => [-0.6, 0.6].map((d) => ({ x: c.x + d, y: c.y, dir: c.dir, z: 0.48 }))), ...SALON.fauteuils.map((c) => ({ x: c.x, y: c.y, dir: c.dir, z: 0.48 })),
];
/* Le soleil par l'oculus : le centre du disque de lumière au sol, et sa force ; il fait le tour du hall entre le lever et le coucher (`min` : la minute du jour). À midi, il est sur la maquette. */
export function disque(min, lever, coucher) { const u = (min - lever) / Math.max(1, coucher - lever); if (u <= 0.04 || u >= 0.96) return null; const v = 2 * u - 1; return { x: HALL.x + v * 11.4, y: HALL.y - 0.4 - 5 * (v * v), r: HALL.r * 0.19, k: Math.min(1, (1 - Math.abs(v)) * 3.2) }; }
/* 2026-12-28 — LEVER LES YEUX PARTOUT : le bâtiment en vrai volume, LIEU PAR LIEU. Pour chacun : `d` son décor (la lumière), `b` son étendue au sol [x, largeur, y, profondeur], `z` son sol, `y` les points d'où Blender l'a peint, `e` la force du jour qui tombe du plafond.
   ⚠️ L'étage est ici à sa vraie place (y sans les 200 cases du plan, z de 8,2) : `oeilDe` fait le passage. Les images portent le rang du point dans la liste entière (`YEUX`). */
const PT = (z, L) => L.map(([x, y, h = 0]) => [x, y, +(z + h + 1.95).toFixed(3)]), rose = (L) => L.map(([r, a]) => polaire(r, a * RAD).map((v) => +v.toFixed(2)));
export const REGARDS = {
  hall: { d: "hall", b: [23.5, 29, 83.5, 40], z: 0, y: PT(0, [...rose([[12.4, 90], [12.4, 0], [12.4, 180], [12.2, 270], [7.2, 90], [7.4, 0], [7.4, 180], [7.2, 270], [10, 45], [10, 135], [10, 225], [10, 315]]), [38, 118.6]]) },
  mariages: { d: "hall", b: [1, 19.5, 81.5, 33], z: 0, y: PT(0, [[5.5, 86.2], [16, 86.2], [10.75, 91], [5, 99], [16.5, 98], [10.75, 106.5], [10.75, 112.8]]) },
  conseil: { d: "hall", b: [55.5, 19.5, 81.5, 33], z: 0, y: PT(0, [[60, 86.2], [70.5, 86.2], [65.25, 91], [59.5, 98], [71, 98.5], [65.25, 104.5], [65.25, 112.8]]) },
  escalier: { d: "escalier", b: [22, 32, 63.5, 17], z: 0, e: 0.4, n: 0.8, h: 14.4, y: PT(0, [[38, 79.2], [26, 76.5], [50, 76.5], [38, 67.6, E_.mi], [24.6, 66], [51.4, 66]]) },
  jardin: { d: "jardin", b: [19.5, 37, 17, 45], z: 0, y: PT(0, [[38, 20.4], [25.6, 20], [50.4, 20], [33.8, 34], [42.2, 34], [33.2, 44.6], [43, 43.2], [38, 53.6], [28.6, 52.4], [47.5, 55.8], [22, 38], [54, 36.4], [21.8, 52.6], [54.2, 53], [38, 59.8]]) },
  galerie: { d: "galerie", b: [19.5, 37, 17, 45], z: Z.etage, y: PT(Z.etage, [[38, 18.6], [21.6, 19], [54.4, 19], [21.6, 30], [54.4, 30], [21.6, 42], [54.4, 42], [21.6, 55], [54.4, 55], [38, 60]]) },
  palier: { d: "palier", b: [22, 32, 63.5, 17], z: Z.etage, e: 0.4, y: PT(Z.etage, [[25, 65.8], [51, 65.8], [24.4, 75], [51.6, 75]]) },
  balcon: { d: "balcon", b: [23.5, 29, 83.5, 29], z: Z.etage, e: 0.45, h: 11, n: 1.5, y: PT(Z.etage, [[38, 85], [27.6, 90.6], [48.4, 90.6], [25.4, 101], [50.6, 101], [32, 109.4], [44, 109.4]]) },
  plans: { d: "escalier", b: [1, 20, 63.5, 17], z: 0, e: 0.7, y: PT(0, [[10.7, 75.6], [4, 67], [17.6, 67.4], [5, 77.4], [16.6, 78.2]]) },
  archives: { d: "escalier", b: [55, 20, 63.5, 17], z: 0, y: PT(0, [[58.8, 72.2], [65, 73.6], [71.6, 72], [65, 78.6], [58, 78.4], [69, 67.2]]) },      // le dernier (2026-12-28) : l’allée du fond, entre deux rayonnages, que personne ne voyait
  attente: { d: "attente", b: [1, 20, 63.5, 17], z: Z.etage, y: PT(Z.etage, [[10, 66.4], [10, 72.4], [4.6, 76.4], [16.2, 77.6], [17, 68], [4, 68]]) },
  volees: { de: "escalier", d: "escalier", b: [22, 32, 63.5, 17], z: 0, e: 0.4, n: 0.8, h: 14.4, y: PT(0, [[30.4, 65.8, 6.7], [45.6, 65.8, 6.7]]) },      // 2026-12-29 : à mi-hauteur des deux volées de côté, pour le tapis des marches. `de` : pas un lieu, deux points de vue de plus pour l'escalier et le palier ; ⚠️ à la FIN, pour ne décaler aucun numéro
};
export const YEUX = Object.values(REGARDS).flatMap((r) => r.y);
/* Le lieu où l'on lève les yeux (le vestibule se voit avec la rotonde), et d'où : un point du plan rendu à sa vraie place. */
export const regardDe = (x, y) => { const s = salleDe(x, y); return s === "vestibule" ? "hall" : REGARDS[s] ? s : "hall"; };
export const oeilDe = (x, y, h = 1.95) => [x, y > 150 ? y - ETAGE : y, (y > 150 ? Z.etage : solA(x, y)) + h];
/* 2026-12-29 — LES SEUILS : où l'on passe d'un lieu à l'autre. { lieu : [[x, y, le lieu d'à côté], …] }, `x, y` juste après la porte. La vue en 3D prépare d'avance la salle qu'il y a derrière (mairieYeux.js). Calculé une fois, une dizaine de millièmes de seconde. */
let SE = null; export const seuils = () => { if (SE) return SE; SE = {}; const met = (c, x, y, v) => (SE[c] || (SE[c] = [])).push([x, y, v]), P = 0.5;
  for (const e of [0, ETAGE]) for (let y = 0; y < 130; y += P) for (let x = 0; x < W; x += P) { const c = regardDe(x, y + e); for (const [i, j] of [[P, 0], [0, P]]) { const v = regardDe(x + i, y + j + e); if (v !== c && libre(x, y + e) && libre(x + i, y + j + e)) { met(c, x + i, y + j + e, v); met(v, x, y + e, c); } } }
  for (const s of [-1, 1]) { met("escalier", 38 + s * 11.4, 65.8 + ETAGE, "palier"); met("palier", 38 + s * 10.4, 65.8, "escalier"); } return SE; };
export const dansLeHall = (x, y) => y < 150 && Math.hypot(x - HALL.x, y - HALL.y) < HALL.r - 0.55;
/* Où le pas s'étouffe : les tapis. */
export const TAPIS = [R(36.5, 103.2, 3, 21), R(9.75, 86.3, 2, 27.5), R(64.25, 86.3, 2, 27.5), R(11, 97.2, 10, 1.6), R(55, 97.2, 9.5, 1.6), ESTRADE, ESTRADE_C, R(5.7, 69, 10, 7), R(55.9, 66.4, 5.8, 5.2), R(36.1, 63.5, 3.8, 14.3), R(27.1, 64.7, 21.8, 2.2), R(22.9, 63.6, 3.2, 16), R(49.9, 63.6, 3.2, 16), R(20.7, 218, 1.8, 43), R(53.5, 218, 1.8, 43), R(20.7, 218, 34.6, 1.8), R(20.7, 259.2, 34.6, 1.8), R(23.4, 263.6, 2.2, 28), R(50.4, 263.6, 2.2, 28), R(5.4, 269.4, 9.2, 8.5)];
export const surTapis = (x, y) => TAPIS.some((t) => dansR(t, x, y, 0));
