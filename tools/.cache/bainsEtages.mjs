/* =============================================================================
   bainsEtages.js — L'ÉTAGE, LE TOIT ET LA SERRE DE LA PISCINE (2026-12-24, lot 2), PUR : LEURS PLANS, LEURS SIÈGES, LEUR EAU, LEURS GENS.
   -----------------------------------------------------------------------------
   Guillaume : « un étage éventuellement, + un rooftop », « espace tropical balade à l'arrière de la piscine », « ajouter du sable », « beach volley »,
   « massages, ascenseur pour atteindre autre chose ? », et à ma question « vus de la rue ou visitables ? » : « oui, se visiteront. Soigner tout ça. »
   ⚠️ UN NIVEAU = UN MORCEAU DE L'AXE `y` : l'étage commence à 100, le toit à 200, la serre à 300. L'étage de quelqu'un se lit dans sa position (CLAUDE.md
   §3 : ce qui se déduit ne se diffuse pas) ; aucun champ neuf, aucune collision entre deux étages, la même boucle de jeu pour tous.
   ⚠️ `bains.js` importe ce fichier, jamais l'inverse. Le rendu (`tools/blender/bains_etages.py`) lit le même plan (`node tools/bains-plan.mjs`).
   ========================================================================== */
export const Y1 = 100, Y2 = 200, Y3 = 300;
export const ETAGE = { id: "etage", y0: Y1, W: 48, H: 30, MUR: 6 }, TOIT = { id: "toit", y0: Y2, W: 48, H: 32, MUR: 6 }, JARDIN = { id: "serre", y0: Y3, W: 68, H: 46, MUR: 7 };

/* ── L'ÉTAGE : à l'ouest les massages, au milieu le salon aux aquariums, à l'est la chambre des étoiles ── */
export const ASC1 = { x: 22.2, y: Y1 + 4.6, w: 3.4, h: 1.5 }, REFENDS1 = [{ x: 15, porte: [Y1 + 15.6, Y1 + 19.2] }, { x: 32.4, porte: [Y1 + 15.6, Y1 + 19.2] }];
export const TABLES = [[2.7, Y1 + 9.2], [7.0, Y1 + 9.2], [11.3, Y1 + 9.2]], TABLE = { w: 1.2, h: 2.3, z: 0.62 };        // la tête au nord
export const PARAVENTS = [[5.25, Y1 + 8.2, 4.0], [9.55, Y1 + 8.2, 4.0]], BAMBOU = [3.4, Y1 + 21.4];              // les paravents ; la fontaine de bambou qui bascule
export const AQUARIUMS = [{ x: 16.5, w: 5.0 }, { x: 26.3, w: 5.4 }], AQUA = { bas: 0.7, haut: 3.6 };              // dans le mur du nord : les poissons sont peints par le jeu
export const ROTONDE = [24.0, Y1 + 14.6, 3.5, 2.5], TISANERIE = { x: 19.6, y: Y1 + 23.4, w: 8.8, h: 1.2 };
export const ETOILES = [40.4, Y1 + 17.4, 5.8, 4.2];
/* ── LE TOIT : un pont de paquebot, en plein air ── */
export const CABANE = { x: 2.8, y: Y2 + 6.6, w: 5.2, h: 2.4 }, CHEMINEE = [12.4, Y2 + 10.2, 1.5], BASSIN_T = { x0: 19.5, x1: 32.5, y: Y2 + 17.2, r: 4.4 };
export const BAR = { x: 38.4, y: Y2 + 9.6, w: 7.0, h: 1.2 }, LONGUEVUE = [26.0, Y2 + 8.3], BARRE = [43.6, Y2 + 24.4];
export const MATS_T = [[13.6, Y2 + 12.6], [13.6, Y2 + 23.4], [38.0, Y2 + 13.6], [38.0, Y2 + 23.4]], HAUT_T = 4.6, FILS_T = [[0, 2], [1, 3], [0, 1], [2, 3]];   // les guirlandes : d'un mât à l'autre
/* 2026-12-24 (Guillaume : « ajouter des choses à faire sur le rooftop, une piste de danse ? », puis « très belle, évoquer les danses de salon », puis « selon les soirées, peut être une
   piste disco ou autre ») — à l'est, un parquet marqueté, un gramophone et un lustre ; LE DISQUE DÉCIDE DU DÉCOR (`bainsBal.js`). Au sud-ouest, les palets des paquebots (`bainsPalets.js`). */
export const PISTE = { x: 39.0, y: Y2 + 14.9, w: 7.7, h: 6.6, nx: 7, ny: 6 }, GRAMO = { x: 45.3, y: Y2 + 13.3, w: 1.5, h: 0.8 }, CORDON = [39.1, 40.95, 42.8, 44.65].map((x) => [x, Y2 + 14.25]), MATS_B = [[47.05, Y2 + 12.9], [47.05, Y2 + 22.4]], LUSTRE = [42.85, Y2 + 18.2, 3.9];
export const PALETS = { x: 2.2, y: Y2 + 21.8, w: 11.0, h: 1.9 }, RATELIER = { x: 2.4, y: Y2 + 20.95, w: 2.0, h: 0.35 };
export const TRANSATS_T = [[4.0, Y2 + 16.4], [4.0, Y2 + 19.2], [15.4, Y2 + 27.2], [19.4, Y2 + 27.2], [23.4, Y2 + 27.2], [27.4, Y2 + 27.2], [31.4, Y2 + 27.2]];
export const PARASOLS_T = [[17.9, Y2 + 26.5], [25.9, Y2 + 26.5], [3.2, Y2 + 17.7]];
/* ── LA SERRE : à l'ouest le sentier, l'étang, la cascade et ce qu'il y a derrière ; à l'est la plage, la crique aux vagues, le terrain de volley ── */
export const PORTE_S = { x0: 32, x1: 36, y: Y3 + 45.1 };
export const ETANG = [[12.6, Y3 + 14.6, 6.4, 3.7], [20.4, Y3 + 17.6, 4.2, 2.5]], PONT = { x: 16.7, y: Y3 + 9.6, w: 2.3, h: 11.4 };
export const GROTTE = { x: 7.6, y: Y3 + 7.2, w: 9.2, h: 2.1 }, CASCADE = { x: 9.0, w: 5.0, y: Y3 + 9.4, z: 5.4 };     // on passe DERRIÈRE la cascade, par le pont
export const SENTIER = [[34, Y3 + 44], [32, Y3 + 39], [26, Y3 + 35.5], [17, Y3 + 37.5], [9, Y3 + 38.5], [4.6, Y3 + 33.5], [6.0, Y3 + 27.5], [12.5, Y3 + 25.5], [17.4, Y3 + 23], [17.9, Y3 + 16], [17.8, Y3 + 9.4], [11.6, Y3 + 8.6]], SENTIER2 = [[32, Y3 + 39], [37.5, Y3 + 35.5], [41, Y3 + 32]], SENTIER3 = [[17.4, Y3 + 23], [25, Y3 + 24.5], [30, Y3 + 28], [32, Y3 + 34], [32, Y3 + 39]];
/* 2026-12-24 (Guillaume : « il faut qu'elle soit dense ») — la forêt touche les sentiers : douze massifs au lieu de six îlots dans une pelouse. Des ellipses, toujours : un massif
   n'a qu'une ligne de tri, et un contour creux laisserait passer un marcheur du mauvais côté. ⚠️ Vue à 45° : une palme de hauteur h couvre h cases au nord d'elle. Celles-ci
   sont placées pour que leur houppier tombe sur un massif, jamais sur le sentier. */
export const MASSIFS = [[14.6, Y3 + 31.2, 6.8, 4.2], [28.2, Y3 + 11.6, 5.6, 3.7], [2.6, Y3 + 19.0, 3.2, 6.6], [21.4, Y3 + 41.3, 7.6, 2.9], [30.4, Y3 + 20.0, 4.2, 4.0], [7.0, Y3 + 43.3, 6.0, 1.7], [22.6, Y3 + 31.8, 5.4, 3.2], [10.6, Y3 + 21.6, 4.4, 2.1], [35.4, Y3 + 28.2, 2.4, 2.6], [38.2, Y3 + 41.4, 2.4, 2.4], [36.0, Y3 + 10.0, 2.4, 2.2], [1.8, Y3 + 32.4, 1.5, 4.9]];
export const FICUS = [18.4, Y3 + 33.0];                               // le grand figuier, au milieu de la boucle
export const PALMES = [[11.4, Y3 + 33.6, 5.8], [24.4, Y3 + 33.4, 4.6], [26.2, Y3 + 13.2, 6.2], [30.8, Y3 + 11.8, 4.8], [2.4, Y3 + 18.6, 5.4], [23.6, Y3 + 43.2, 3.6], [30.8, Y3 + 21.4, 5.2], [38.8, Y3 + 9.6, 5.4], [65.4, Y3 + 22.6, 5.8], [38.6, Y3 + 42.0, 4.4], [64.8, Y3 + 42.9, 5.2]];
export const PAILLOTE = { x: 41.4, y: Y3 + 36.0, w: 4.4, h: 1.9 };     // l'échoppe aux paréos (un décor pour l'instant : porter un pagne est remis à plus tard, `docs/PROJETS.md` §5 bis)
export const PIROGUE = [43.9, Y3 + 42.3, 2.3, 0.75], SURFS = { x: 63.6, y: Y3 + 31.4, w: 3.0, h: 0.6 }, TORCHES = [[46.3, Y3 + 27.2], [60.9, Y3 + 27.2], [46.3, Y3 + 42.4], [60.9, Y3 + 42.4], [40.9, Y3 + 38.2], [46.3, Y3 + 38.2]];
export const CRIQUE = [[54.0, Y3 + 14.0, 11.6, 5.6], [44.4, Y3 + 15.4, 5.6, 4.0]], PLAGE_S = { x: 52, y: Y3 + 17.6, l: 13.5 };
/* Le filet court d'ouest en est, face à nous : dans l'autre sens, cette vue l'aurait montré par la tranche. `filet` : sa rangée. */
export const VOLLEY = { x0: 47.5, x1: 59.5, y0: Y3 + 27.6, y1: Y3 + 41.6, filet: Y3 + 34.6, haut: 1.9 };
export const TRANSATS_S = [[41.2, Y3 + 23.4], [45.6, Y3 + 23.4], [59.0, Y3 + 23.4]], PARASOLS_S = [[44.1, Y3 + 22.7], [61.7, Y3 + 22.7]], CHATEAU = [50.6, Y3 + 23.6];
export const BANCS_S = [[23.0, Y3 + 27.0], [9.4, Y3 + 41.0]], PERCHOIRS = [[24.2, Y3 + 20.2, 1.5], [36.6, Y3 + 31.4, 1.7]];     // [x, y, hauteur] : les perroquets
export const PORTE_RDC = { x: 60.2, y: 8.1 };                          // la porte de verre du rez-de-chaussée (`B.SERRE`), vue de dedans

const dansR = (R, x, y, e = 0) => x >= R.x - e && x < R.x + R.w + e && y >= R.y - e && y < R.y + R.h + e;
export const dansE = (E, x, y, k = 1) => ((x - E[0]) / (E[2] * k)) ** 2 + ((y - E[1]) / (E[3] * k)) ** 2 < 1;
const capsule = (B, x, y) => Math.hypot(x - Math.max(B.x0, Math.min(B.x1, x)), y - B.y) - B.r;
export function eauA(x, y) {
  if (y < Y2) return dansE(ETOILES, x, y) ? { id: "etoiles", prof: 0.8 } : null;
  if (y < Y3) return capsule(BASSIN_T, x, y) < 0 ? { id: "pont", prof: 1.0 } : null;
  if (CRIQUE.some((E) => dansE(E, x, y))) return { id: "crique", prof: 1.0 };
  return ETANG.some((E) => dansE(E, x, y)) && !dansR(PONT, x, y) ? { id: "etang", prof: 0.5 } : null;
}
export const EAUX = { etoiles: 10, pont: 11, crique: 11, etang: 7 };
/* 2026-12-27 — LE SABLE SEC DE LA SERRE : là où les pas s'impriment. La lisière est celle de `lisiere` (tools/blender/bains_etages.py) : la même courbe, un peu en retrait. L'eau se demande à part (`eauA`). */
export const surSable = (x, y) => { const v = y - Y3; return v > 8 && v < JARDIN.H - 1 && x < 66.6 && x > 38.9 + 1.15 * Math.sin(v * 0.21 + 0.8) + 0.55 * Math.sin(v * 0.47 + 2.0) && !(x > PAILLOTE.x - 0.2 && x < PAILLOTE.x + PAILLOTE.w + 0.2 && y > PAILLOTE.y - 0.2 && y < PAILLOTE.y + PAILLOTE.h + 0.2) && !surCorde(x, y); };
/* les cordes tendues du terrain : on les enjambe, on ne s'imprime pas dessus */
const surCorde = (x, y) => { const V = VOLLEY, m = 0.42, dx = Math.min(Math.abs(x - V.x0), Math.abs(x - V.x1)), dy = Math.min(Math.abs(y - V.y0), Math.abs(y - V.y1)); return (dx < m && y > V.y0 - m && y < V.y1 + m) || (dy < m && x > V.x0 - m && x < V.x1 + m); };
export const surPlage = (x, y) => y > PLAGE_S.y - 1.8 && y < Y3 + 24 && Math.abs(x - PLAGE_S.x) < PLAGE_S.l;
export function enfonce(x, y) {
  const e = eauA(x, y); if (!e) return 0; if (e.id !== "crique") return EAUX[e.id]; let d = 0; for (const E of CRIQUE) { const q = Math.hypot((x - E[0]) / E[2], (y - E[1]) / E[3]); if (q < 1) d = Math.max(d, (1 - q) * E[3]); }
  const b = Math.max(0, Math.min(1, (y - PLAGE_S.y + 1.8) / 1.8)); return EAUX.crique * (1 - b) + b * Math.min(EAUX.crique, 1 + d * 3.4);
}
export function distEau(x, y) {
  if (y >= Y2 && y < Y3) return Math.max(0, capsule(BASSIN_T, x, y)); const L = y < Y2 ? [ETOILES] : CRIQUE; let d = 99; for (const E of L) { const q = Math.hypot((x - E[0]) / E[2], (y - E[1]) / E[3]); d = Math.min(d, q <= 1 ? 0 : (q - 1) * Math.min(E[2], E[3])); } return d;
}
export const salleA = (x, y) => (y < Y2 ? (x < 15.3 ? "massages" : x > 32.7 ? "etoiles" : "salon") : y < Y3 ? "toit" : dansR(GROTTE, x, y, 0.3) ? "grotte" : x < 37 ? "serre" : "plage");

/* Où l'on s'assoit ou s'allonge : à la suite des sièges du rez-de-chaussée (le numéro voyage). */
export const SIEGES2 = [
  ...TABLES.map(([x, y]) => ({ t: "massage", x: x + 0.6, y: y + 1.15, py: y + 2.9, z: TABLE.z, dir: 0 })),
  ...[[-2.7, 0.2, 3], [2.7, 0.2, 2], [-1.2, -1.75, 0], [1.2, -1.75, 0]].map(([dx, dy, dir]) => ({ t: "banc", x: ROTONDE[0] + dx, y: ROTONDE[1] + dy, z: 0.42, dir })),
  ...[[-2.5, -1.6], [2.4, -1.7], [-2.3, 1.7], [2.5, 1.6]].map(([dx, dy]) => ({ t: "flotte", x: ETOILES[0] + dx, y: ETOILES[1] + dy, z: 0, dir: 0 })),
  ...[1.2, 3.5, 5.8].map((d) => ({ t: "banc", x: BAR.x + d, y: BAR.y + 2.35, z: 0.66, dir: 1 })),
  ...[...TRANSATS_T, ...TRANSATS_S].map(([x, y]) => ({ t: "transat", x: x + 0.75, y: y - 0.42, z: 0, dir: 0 })),
  ...BANCS_S.flatMap(([x, y]) => [0.6, 1.8].map((d) => ({ t: "banc", x: x + d, y: y + 0.42, z: 0.44, dir: 0 }))),
  { t: "banc", x: 12.6, y: Y3 + 8.25, z: 0.42, dir: 0 }, { t: "banc", x: 14.0, y: Y3 + 8.25, z: 0.42, dir: 0 },     // dans la grotte, derrière l'eau
];
/* Les pleins, par niveau. */
const PLEINS = {
  etage: [{ x: ASC1.x, y: Y1 + 3, w: ASC1.w, h: 3.2 }, TISANERIE, ...TABLES.map(([x, y]) => ({ x, y, w: TABLE.w, h: TABLE.h })), ...PARAVENTS.map(([x, y, h]) => ({ x: x - 0.1, y, w: 0.3, h })), { x: 1.0, y: Y1 + 14.2, w: 0.9, h: 3.4 }, { x: BAMBOU[0] - 1.3, y: BAMBOU[1] - 0.7, w: 2.6, h: 1.5 }, { x: 29.6, y: Y1 + 26.6, w: 1.4, h: 1.2 }, { x: 16.6, y: Y1 + 26.6, w: 1.4, h: 1.2 }],
  toit: [CABANE, BAR, GRAMO, RATELIER, { x: CORDON[0][0] - 0.1, y: CORDON[0][1] - 0.1, w: CORDON[3][0] - CORDON[0][0] + 0.2, h: 0.2 }, { x: BAR.x - 0.2, y: BAR.y - 2.6, w: BAR.w + 1.6, h: 0.7 }, ...TRANSATS_T.map(([x, y]) => ({ x, y: y - 0.45, w: 1.9, h: 0.85 }))],
  serre: [...TRANSATS_S.map(([x, y]) => ({ x, y: y - 0.45, w: 1.9, h: 0.85 })), ...BANCS_S.map(([x, y]) => ({ x, y, w: 2.4, h: 0.7 })), { x: 1, y: Y3 + 7, w: 6.4, h: 2.7 }, { x: 19.2, y: Y3 + 7, w: 3.4, h: 2.0 }, PAILLOTE, SURFS],
};
const RONDS = { etage: [[17.2, Y1 + 8.0, 0.5], [30.8, Y1 + 8.0, 0.5], [13.6, Y1 + 27.4, 0.5]], toit: [[CHEMINEE[0], CHEMINEE[1], 1.5], ...MATS_T.map(([x, y]) => [x, y, 0.3]), ...PARASOLS_T.map(([x, y]) => [x, y, 0.25]), [LONGUEVUE[0], LONGUEVUE[1], 0.4], [BARRE[0], BARRE[1], 0.6]], serre: [...PALMES.map(([x, y]) => [x, y, 0.5]), ...PARASOLS_S.map(([x, y]) => [x, y, 0.25]), ...PERCHOIRS.map(([x, y]) => [x, y, 0.35]), ...TORCHES.map(([x, y]) => [x, y, 0.2]), [CHATEAU[0], CHATEAU[1], 0.9], [VOLLEY.x0 - 0.5, VOLLEY.filet, 0.25], [VOLLEY.x1 + 0.5, VOLLEY.filet, 0.25]] };
export function plein(x, y) {
  const N = y < Y2 ? ETAGE : y < Y3 ? TOIT : JARDIN, v = y - N.y0; if (x < 1.05 || x > N.W - 1.05 || v < N.MUR + (N === TOIT ? 0.9 : 0.35)) return true;
  if (N === JARDIN) { if (v > 44.6 && !(x > PORTE_S.x0 + 0.1 && x < PORTE_S.x1 - 0.1 && v < 45.4)) return true; } else if (v > N.H - 1.4) return true;
  if (N === ETAGE) { for (const r of REFENDS1) if (x > r.x - 0.25 && x < r.x + 0.85 && !(y > r.porte[0] + 0.15 && y < r.porte[1] - 0.1)) return true; const e = Math.hypot((x - ROTONDE[0]) / ROTONDE[2], (y - ROTONDE[1]) / ROTONDE[3]); if (e > 0.62 && e < 1.02 && y < ROTONDE[1] + 1.1 || e < 0.30) return true; }
  if (N === TOIT && y < BAR.y + 0.1 && x > BAR.x - 0.2) return true;     // derrière le bar : le barman seul
  if (N === JARDIN) { const e = eauA(x, y); if (e && e.id === "etang") return true; if (dansR({ x: PONT.x, y: PONT.y, w: 0.3, h: PONT.h }, x, y) || dansR({ x: PONT.x + PONT.w - 0.3, y: PONT.y, w: 0.3, h: PONT.h }, x, y)) return true; if (MASSIFS.some((E) => dansE(E, x, y)) || dansE(PIROGUE, x, y)) return true; if (y < Y3 + 9.5 && x < 16.6 && !dansR(GROTTE, x, y)) return true; if (y < Y3 + 10.6 && x > 7 && x < 16.6 && y > GROTTE.y + GROTTE.h) return true; if (y > VOLLEY.filet - 0.22 && y < VOLLEY.filet + 0.16 && x > VOLLEY.x0 - 0.5 && x < VOLLEY.x1 + 0.5) return true; }
  for (const R of PLEINS[N.id]) if (dansR(R, x, y, 0.05)) return true;
  for (const [px, py, r] of RONDS[N.id]) if (Math.hypot(x - px, (y - py) * 1.3) < r) return true; return false;
}
const pres = (P, x, y, d) => Math.hypot(x - P[0], y - P[1]) < d;
/* Ce qu'on peut faire là où l'on est (hors des sièges) : le nom de l'invite, ou null. */
export function faireA(x, y) {
  if (y < Y2) return x > ASC1.x - 0.2 && x < ASC1.x + ASC1.w + 0.2 && y < Y1 + 7.9 ? "ascenseur" : x > TISANERIE.x - 0.4 && x < TISANERIE.x + TISANERIE.w + 0.4 && y > TISANERIE.y + TISANERIE.h && y < TISANERIE.y + TISANERIE.h + 1.5 ? "tisane" : null;
  if (y < Y3) return x > CABANE.x + 0.6 && x < CABANE.x + CABANE.w - 0.6 && y > CABANE.y + CABANE.h && y < CABANE.y + CABANE.h + 1.6 ? "ascenseur" : pres(LONGUEVUE, x, y, 1.4) ? "longuevue" : pres(BARRE, x, y, 1.5) ? "corne" : x > BAR.x - 0.3 && x < BAR.x + BAR.w + 0.3 && y > BAR.y + BAR.h && y < BAR.y + BAR.h + 1.5 ? "bar" : null;
  return x > PORTE_S.x0 - 0.2 && x < PORTE_S.x1 + 0.2 && y > PORTE_S.y - 1.6 ? "porte" : PERCHOIRS.some((p) => pres(p, x, y, 1.7)) ? "perroquet" : pres(CHATEAU, x, y, 1.8) ? "chateau" : x > VOLLEY.x0 - 0.5 && x < VOLLEY.x1 + 0.5 && y > VOLLEY.y0 - 0.5 && y < VOLLEY.y1 + 0.5 ? "volley" : null;
}
/* L'ascenseur : où l'on entre, où l'on sort, à chaque arrêt. `seuil` : dans la cabine ; `devant` : une fois sorti. */
export const ARRETS = { etage: { seuil: [23.9, Y1 + 6.05], devant: [23.9, Y1 + 7.5] }, toit: { seuil: [5.4, Y2 + 9.0], devant: [5.4, Y2 + 10.4] } };

/* ── LES GENS ── */
export const PERSONNEL2 = [
  ...TABLES.map(([x, y], k) => ({ id: "masseur" + k, g: k === 1 ? "m" : "f", o: [6, 1, 4][k], x: x + 1.75, y: y + 1.5, dir: 2, masse: k })),
  { id: "tisane", g: "f", o: 5, x: 24.0, y: TISANERIE.y - 0.15, dir: 0 }, { id: "barman", g: "m", o: 7, x: BAR.x + 3.4, y: BAR.y - 0.15, dir: 0 },
];
const S0 = (t, n) => { let k = -1; return SIEGES2.findIndex((s) => s.t === t && ++k === n); };
/* Des habitués, par siège (numéro DANS `SIEGES2` : `bains.js` ajoute le décalage). */
export const HABITUES2 = [
  { id: "masse1", g: "m", o: 2, m: "5", s: S0("massage", 1) }, { id: "salon1", g: "f", o: 3, m: "g", s: S0("banc", 2) }, { id: "flotte1", g: "f", o: 1, m: "j", s: S0("flotte", 3) },
  { id: "bar1", g: "m", o: 4, m: "6", s: S0("banc", 6) }, { id: "toit1", g: "f", o: 6, m: "f", s: S0("transat", 3) }, { id: "toit2", g: "m", o: 0, m: "9", s: S0("transat", 5) }, { id: "plage1", g: "f", o: 2, m: "i", s: S0("transat", 9) },
];

/* ── LES VAGUES DE LA CRIQUE ─────────────────────────────────────────────
   Quarante secondes RÉELLES : vingt-deux de calme, dix-huit de houle, les mêmes chez tous. `k` : la force, 0 à 1. */
export function houleA(s) { const u = ((s % 40) + 40) % 40; return u < 22 ? { k: 0, vient: Math.max(0, (u - 19) / 3) } : { k: Math.min(1, (u - 22) / 2.5, (40 - u) / 2.5), vient: 0 }; }
/* Le bambou de la fontaine : il se remplit sept secondes, bascule, claque, se relève. 0 : relevé, 1 : versé. */
export function bambouA(s) { const u = ((s % 8) + 8) % 8; return u < 6.6 ? 0.10 * Math.max(0, (u - 5.4) / 1.2) : u < 6.9 ? 0.1 + 0.9 * (u - 6.6) / 0.3 : u < 7.3 ? 1 : 1 - (u - 7.3) / 0.7; }

/* ── LA CHAMBRE DES ÉTOILES ──────────────────────────────────────────────
   On flotte sur le dos, dans le noir ; toutes les douze secondes réelles, une constellation se dessine au-dessus de l'eau : le ciel de Valley Town. Points
   en unités de −1 à 1, puis l'ordre du trait. */
export const CONSTELLATIONS = [
  { id: "vache", P: [[-0.8, 0.1], [-0.55, -0.25], [0.35, -0.3], [0.75, -0.05], [0.95, 0.15], [0.4, 0.15], [0.35, 0.6], [-0.5, 0.15], [-0.55, 0.6], [0.6, -0.4], [0.9, -0.38]], L: [0, 1, 2, 3, 4, 5, 6, 5, 7, 8, 7, 0, 1, 2, 9, 3, 10] },
  { id: "theiere", P: [[-0.45, -0.1], [0.4, -0.1], [0.5, 0.35], [-0.5, 0.35], [-0.95, -0.15], [0, -0.35], [0.85, 0.05], [0.8, 0.3]], L: [0, 5, 1, 6, 7, 2, 3, 4, 0, 1, 2] },
  { id: "dauphin", P: [[-0.95, 0.35], [-0.6, 0.05], [-0.15, -0.3], [0.1, -0.6], [0.3, -0.25], [0.7, 0], [0.98, 0.1], [0.55, 0.2], [0, 0.1], [-0.55, 0.3], [-0.9, 0.62]], L: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 0] },
  { id: "arrosoir", P: [[-0.2, -0.3], [0.5, -0.3], [0.5, 0.45], [-0.2, 0.45], [-0.75, -0.2], [-0.95, -0.35], [-0.85, 0], [0.15, -0.65], [0.85, -0.1], [0.5, 0.2]], L: [3, 4, 5, 6, 4, 3, 0, 7, 1, 8, 9, 2, 3, 0, 1, 2] },
  { id: "tracteur", P: [[-0.9, 0.05], [-0.1, 0.05], [-0.05, -0.55], [0.55, -0.55], [0.6, 0.05], [0.85, 0.4], [0.45, 0.65], [0.1, 0.4], [-0.55, 0.5], [-0.85, 0.35]], L: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 0, 1, 4, 7] },
];
export const cielA = (s) => { const n = Math.floor(s / 12), u = s / 12 - n; return { c: CONSTELLATIONS[((n % CONSTELLATIONS.length) + CONSTELLATIONS.length) % CONSTELLATIONS.length], trace: Math.min(1, u / 0.45), a: Math.min(1, u * 8, (1 - u) * 5), n }; };

export const PASSAGES2 = () => ({ Y1, Y2, Y3, ETAGE, TOIT, JARDIN, ASC1, REFENDS1, TABLES, TABLE, PARAVENTS, BAMBOU, AQUARIUMS, AQUA, ROTONDE, TISANERIE, ETOILES, CABANE, CHEMINEE, BASSIN_T, BAR, LONGUEVUE, BARRE, MATS_T, HAUT_T, PISTE, GRAMO, CORDON, MATS_B, LUSTRE, PALETS, RATELIER, TRANSATS_T, PARASOLS_T, PORTE_S, ETANG, PONT, GROTTE, CASCADE, SENTIER, SENTIER2, SENTIER3, MASSIFS, PALMES, FICUS, PAILLOTE, PIROGUE, SURFS, TORCHES, CRIQUE, PLAGE_S, VOLLEY, TRANSATS_S, PARASOLS_S, CHATEAU, BANCS_S, PERCHOIRS });
