/* =============================================================================
   mairie.js — L'HÔTEL DE VILLE, DEDANS : SON PLAN ET SES RÈGLES (2026-12-27)
   -----------------------------------------------------------------------------
   Pur : aucun dessin, aucun réseau. Le même plan sert à Blender (`tools/mairie-plan.mjs` → `tools/blender/mairie.py`), à la collision, aux chemins des employés et au jeu (`mairieJeu.js`).
   REPÈRE : celui de la cathédrale (`nef.js`) : une case = 16 px d'art, x vers l'est, y vers le sud (vers nous), z vers le haut ; un point se voit en (x, y − z).
   LE PARTI : la façade porte un lanterneau vert au milieu du toit ; dessous, il y a donc une ROTONDE, d'après celle de l'hôtel de ville de Dublin : huit colonnes cannelées, comme les huit pans du lanterneau,
   en cercle, un couloir rond derrière elles, une coupole à caissons percée d'un oculus. Au centre, la ville en miniature. On entre par le sud, comme sur la façade.
   ⚠️ L'ANTICHAMBRE EST DERRIÈRE LE MUR DU NORD, haut de près de huit cases : vu du dessus, il la cache. Une pièce ne se peint donc que si l'on y est (`voisines`) ; le hall et les deux salles, eux, se voient ensemble.
   La fiche, les références et ce qui reste : `docs/chantiers/mairie.md`. Le banc : `tools/verify-mairie.mjs`.
   ========================================================================== */
export const W = 44, H = 41, HALL = { x: 22, y: 26, r: 9, rc: 6.3 };
const RAD = Math.PI / 180, PI = Math.PI;
export const polaire = (r, a) => [HALL.x + r * Math.cos(a), HALL.y - r * Math.sin(a)];
/* Les hauteurs : les lambris, le haut des colonnes, l'entablement, le plafond du couloir rond, la naissance de la coupole, son oculus. */
export const Z = { lambris: 2.6, colonne: 7.3, entable: 8.2, mur: 7.7, coupole: 9.6, oculus: 1.7, coupe: 1.05, salle: 5.6 };
/* Huit colonnes ; aucune dans les quatre axes, où sont les portes. L'angle : 0 à l'est, un quart de tour au nord. ⚠️ Douze, comme à Dublin, cachaient le comptoir et le tableau ; et
   l'anneau qu'elles portent couvre, vu du dessus, ce qui est plus haut que 4 cases sur le mur du nord : on n'y accroche rien d'utile. */
export const COLONNES = Array.from({ length: 8 }, (_, i) => { const a = (22.5 + 45 * i) * RAD; return { a, x: HALL.x + HALL.rc * Math.cos(a), y: HALL.y - HALL.rc * Math.sin(a), r: 0.5, sud: Math.sin(a) < 0 }; });
export const SOCLE = 0.775;      // le demi-côté du socle carré (r × 1,55, `colonne`, mairie.py) : c'est lui qui arrête le pas, pas le fût (leçon des piliers de la cathédrale)
export const PORTES = [{ id: "mariages", a: PI, l: 3.2 }, { id: "maire", a: PI / 2, l: 3.2 }, { id: "plans", a: 0, l: 3.2 }, { id: "sortie", a: -PI / 2, l: 3.6 }];

/* ── LES PIÈCES ── le sol de chacune ; les passages sont les épaisseurs de mur entre elles. */
export const SALLES = {
  vestibule: { x: 19.2, y: 35.2, w: 5.6, h: 4.9 },
  mariages: { x: 0.6, y: 18, w: 11.8, h: 15.8 },
  plans: { x: 31.6, y: 18, w: 11.8, h: 15.8 },
  antichambre: { x: 15.4, y: 7, w: 13.2, h: 9.3 },
};
export const PASSAGES = [{ x: 12.2, y: 24.4, w: 1.6, h: 3.2 }, { x: 30.2, y: 24.4, w: 1.6, h: 3.2 }, { x: 20.4, y: 16, w: 3.2, h: 1.8 }, { x: 20.2, y: 34.3, w: 3.6, h: 1.2 }];
export const SORTIE = { x: 22, y: 40.1, l: 3.0 }, ARRIVEE = { x: 22, y: 38.9 };
export function salleDe(x, y) { if (y < 17) return "antichambre"; if (y > 35.1) return "vestibule"; if (x < 12.8) return "mariages"; if (x > 31.2) return "plans"; return "hall"; }
/* Ce qui se peint avec la pièce où l'on est. */
export const voisines = (s) => (s === "antichambre" ? ["antichambre"] : ["hall", "vestibule", "mariages", "plans"]);

/* La maquette : toute Valley Town (224 cases sur 168) au quarantième. `versMaquette` dit où planter le drapeau d'un joueur. */
export const MAQUETTE = { x: HALL.x, y: HALL.y, l: 5.6, p: 4.2, z: 0.98, ech: 1 / 40, bord: 0.3 };
export const versMaquette = (tx, ty) => [MAQUETTE.x - MAQUETTE.l / 2 + tx * MAQUETTE.ech, MAQUETTE.y - MAQUETTE.p / 2 + ty * MAQUETTE.ech];
/* Le comptoir de Léonie suit le mur rond, au nord-est ; le tableau des cours lui fait pendant au nord-ouest, la pendule que l'huissier remonte est à côté d'elle. ⚠️ 1,08 de haut : à 1,4, on ne voyait d'elle que ses cheveux. */
export const COMPTOIR = { r0: 7.15, r1: 7.85, a0: 43 * RAD, a1: 67 * RAD, z: 1.08 }, TABLEAU = { a: 119.5 * RAD, l: 2.9, z0: 1.3, z1: 3.6 }, PENDULE = { a: 33 * RAD };
export const BANCS_HALL = [142, 205, 335].map((d) => d * RAD), PLANTES_HALL = [72, 104, 161, 15, 222, 318].map((d) => d * RAD);

/* ── LA SALLE DES MARIAGES ET DU CONSEIL ── d'après celle de Sèvres : une estrade, une longue table, un médaillon, des chaises en deux blocs et leur allée. */
export const ESTRADE = { x: 2.1, y: 18, w: 8.8, h: 3.9, z: 0.24 }, TABLE_CONSEIL = { x: 3.3, y: 20.1, w: 6.4, h: 0.95, z: 0.78 };
export const FAUTEUILS = [4.3, 6.5, 8.7].map((x) => ({ x, y: 19.55 }));
export const CHAISES = [26.6, 28.1, 29.6, 31.1].flatMap((y) => [2.3, 3.4, 4.5, 8.0, 9.1, 10.2].map((x) => ({ x, y })));
/* ── LA SALLE DES PLANS ── cadastre, géomètre et archives en une pièce. */
export const TABLE_PLANS = { x: 35.6, y: 24.3, w: 4.6, h: 1.9, z: 0.82 }, CASIERS = { x: 32.2, y: 18, w: 6.6, h: 0.75, z: 3.6 }, ECHELLE = { x: 34.6 }, PLAN_MURAL = { x: 41.1, l: 3.6, z0: 1.2, z1: 3.9 };
export const TIROIRS = [{ x: 42.3, y: 21.4, w: 1.0, h: 2.6 }, { x: 42.3, y: 24.6, w: 1.0, h: 2.6 }], PUPITRE = { x: 37.4, y: 30.4, w: 2.2, h: 0.9 }, GLOBE = { x: 33.0, y: 31.6, r: 0.5 };
/* ── L'ANTICHAMBRE ── on y attend son rendez-vous ; la grande porte capitonnée est celle du maire. */
export const PORTE_MAIRE = { x: 22, y: 7, l: 2.6 }, BUREAU_HUISSIER = { x: 25.0, y: 8.9, w: 2.0, h: 0.85, z: 0.8 }, BANCS_ANTE = [{ x: 16.2, y: 11.2 }, { x: 16.2, y: 13.8 }, { x: 27.8, y: 11.2 }, { x: 27.8, y: 13.8 }];

/* ── LA COLLISION ── un point (les pieds) et sa marge. */
const R0 = 0.28, dansR = (R, x, y, m) => x > R.x - m && x < R.x + R.w + m && y > R.y - m && y < R.y + R.h + m, tour = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const dansArc = (q, x, y, m) => { const dx = x - HALL.x, dy = HALL.y - y, r = Math.hypot(dx, dy); if (r < q.r0 - m || r > q.r1 + m) return false; const c = (q.a0 + q.a1) / 2; return Math.abs(tour(Math.atan2(dy, dx) - c)) < (q.a1 - q.a0) / 2 + m / r; };
const arcDe = (a, l, p) => ({ r0: HALL.r - 0.1 - p, r1: HALL.r + 1, a0: a - l / 2 / HALL.r, a1: a + l / 2 / HALL.r });      // un meuble adossé au mur rond
export const ARCS = [{ ...COMPTOIR, r1: HALL.r + 1 }, arcDe(PENDULE.a, 1.0, 0.55), ...BANCS_HALL.map((a) => arcDe(a, 2.0, 0.62))];
const pot = (x, y) => ({ x, y, r: 0.48 });
export const RONDS = [...PLANTES_HALL.map((a) => pot(...polaire(HALL.r - 0.75, a))), GLOBE, pot(1.3, 33.0), pot(11.7, 33.0), pot(1.3, 18.8), pot(11.7, 18.8), pot(42.7, 33.0), pot(32.3, 19.5), pot(16.1, 7.8), pot(27.9, 7.8), pot(16.1, 15.6), pot(27.9, 15.6), pot(19.8, 35.9)];
const SIEGE = (c) => ({ x: c.x - 0.34, y: c.y - 0.34, w: 0.68, h: 0.68 });
export const PORTE_PARAPLUIES = { x: 24.3, y: 36.0, r: 0.28 };
export const BLOCS = [{ x: MAQUETTE.x - MAQUETTE.l / 2 - 0.3, y: MAQUETTE.y - MAQUETTE.p / 2 - 0.3, w: MAQUETTE.l + 0.6, h: MAQUETTE.p + 0.6 }, TABLE_CONSEIL, ...FAUTEUILS.map(SIEGE), TABLE_PLANS, CASIERS, ...TIROIRS, PUPITRE, BUREAU_HUISSIER, ...BANCS_ANTE.map((b) => ({ x: b.x - 0.35, y: b.y - 0.95, w: 0.7, h: 1.9 }))];
const CH = CHAISES.map(SIEGE);
export function dedans(x, y, m = R0) {
  if (Math.hypot(x - HALL.x, y - HALL.y) < HALL.r - 0.24 - m) return true;
  for (const s of Object.values(SALLES)) if (x > s.x + m && x < s.x + s.w - m && y > s.y + m && y < s.y + s.h - (s === SALLES.vestibule ? 0 : m)) return true;
  for (const p of PASSAGES) { const cote = p.w < 2; if (cote ? y > p.y + 0.1 + m && y < p.y + p.h - 0.1 - m && x > p.x - 0.6 && x < p.x + p.w + 0.6 : x > p.x + 0.1 + m && x < p.x + p.w - 0.1 - m && y > p.y - 0.6 && y < p.y + p.h + 0.6) return true; }
  return false;
}
export function libre(x, y, chaises = true) {
  if (!dedans(x, y)) return false; const m = R0 * 0.8;
  for (const c of COLONNES) if (Math.abs(x - c.x) < SOCLE + m && Math.abs(y - c.y) < SOCLE + m) return false;
  for (const q of ARCS) if (dansArc(q, x, y, m)) return false; for (const p of RONDS) if (Math.hypot(x - p.x, y - p.y) < p.r + m) return false; if (Math.hypot(x - PORTE_PARAPLUIES.x, y - PORTE_PARAPLUIES.y) < PORTE_PARAPLUIES.r + m) return false;
  for (const b of BLOCS) if (dansR(b, x, y, m)) return false; if (chaises) for (const b of CH) if (dansR(b, x, y, 0.12)) return false; return true;
}
/* La hauteur du sol : l'estrade se monte, une marche. */
export const solA = (x, y) => (dansR(ESTRADE, x, y, 0) ? ESTRADE.z : 0);
/* Un pas : on glisse le long de ce qui bloque, et on contourne un coin sans s'y arrêter (`pas`, nef.js ; ici les murs sont ronds : on essaie aussi de biais, des deux côtés). */
const BIAIS = [0.5, -0.5, 0.95, -0.95, 1.3, -1.3].map((a) => [Math.cos(a), Math.sin(a)]);
export function pas(x, y, dx, dy) {
  const n = Math.max(1, Math.ceil(Math.hypot(dx, dy) / 0.12)); dx /= n; dy /= n;
  for (let i = 0; i < n; i++) {
    if (libre(x + dx, y + dy)) { x += dx; y += dy; continue; } let ok = false;
    for (const [c, s] of BIAIS) { const ex = (dx * c - dy * s) * c, ey = (dx * s + dy * c) * c; if (libre(x + ex, y + ey) && libre(x + ex * 2.5, y + ey * 2.5)) { x += ex; y += ey; ok = true; break; } }
    if (!ok) break;
  } return [x, y];
}

/* ── LES CHEMINS DES EMPLOYÉS ── le plus court, sur une grille d'une demi-case, puis tendu : jamais de téléportation, jamais à travers un meuble. */
const G = 0.4, NX = Math.ceil(W / G), NY = Math.ceil(H / G); let GRILLE = null;
const large = (x, y) => libre(x, y) && libre(x + 0.12, y) && libre(x - 0.12, y) && libre(x, y + 0.12) && libre(x, y - 0.12);
const grille = () => GRILLE || (GRILLE = Uint8Array.from({ length: NX * NY }, (_, i) => (large((i % NX) * G, ((i / NX) | 0) * G) ? 1 : 0)));
const visible = (a, b) => { const d = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.ceil(d / 0.1); for (const [o, pas] of [[4, 8], [1, 1]]) for (let i = o; i < n; i += pas) if (!large(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n)) return false; return true; };      // à grands pas d'abord : un mur en travers se trouve tout de suite
function proche(x, y) { const g = grille(); let m = -1, md = 9; for (let j = -4; j <= 4; j++) for (let i = -4; i <= 4; i++) { const u = Math.round(x / G) + i, v = Math.round(y / G) + j; if (u < 0 || v < 0 || u >= NX || v >= NY || !g[v * NX + u]) continue; const d = Math.hypot(u * G - x, v * G - y); if (d < md) { md = d; m = v * NX + u; } } return m; }
export const preparerChemins = () => { grille(); };      // quarante millièmes de seconde, une seule fois : pendant l'attente de l'entrée
export function chemin(de, vers) {
  if (visible(de, vers)) return [de, vers]; const g = grille(), s = proche(...de), t = proche(...vers); if (s < 0 || t < 0) return null;
  const cout = new Float32Array(NX * NY).fill(1e9), pere = new Int32Array(NX * NY).fill(-1), seaux = [[s]]; cout[s] = 0; let fait = 0; const h = (i) => Math.hypot((i % NX) - (t % NX), ((i / NX) | 0) - ((t / NX) | 0));
  for (let k = 0; k < seaux.length; k++) for (let q; seaux[k] && (q = seaux[k].pop()) != null;) {
    if (q === t) { fait = 1; k = 1e9; break; } const qx = q % NX, qy = (q / NX) | 0;
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { if (!i && !j) continue; const u = qx + i, v = qy + j, n = v * NX + u; if (u < 0 || v < 0 || u >= NX || v >= NY || !g[n] || (i && j && (!g[qy * NX + u] || !g[v * NX + qx]))) continue; const c = cout[q] + (i && j ? 1.4142 : 1); if (c < cout[n] - 1e-4) { cout[n] = c; pere[n] = q; const b = Math.max(k, Math.round((c + h(n)) * 2)); (seaux[b] || (seaux[b] = [])).push(n); } }
  }
  if (!fait) return null; const P = [vers]; for (let i = t; i >= 0; i = pere[i]) P.push([(i % NX) * G, ((i / NX) | 0) * G]); P.push(de); P.reverse(); { const n = P.length - 1, L = P.filter((_, i) => i === 0 || i === n || i === 1 || i === n - 1 || i % 4 === 0); if (L.every((q, i) => !i || visible(L[i - 1], q))) { P.length = 0; P.push(...L); } }      // 2026-12-27 — un point sur quatre suffit pour tendre la corde : seize fois moins de regards, sinon l'image s'arrêtait 40 ms quand on parlait à Barnabé
  const R = [P[0]]; for (let i = 0; i < P.length - 1;) { let j = P.length - 1; while (j > i + 1 && !visible(P[i], P[j])) j--; R.push(P[j]); i = j; } return R;
}
export const longueur = (P) => P.reduce((s, p, i) => (i ? s + Math.hypot(p[0] - P[i - 1][0], p[1] - P[i - 1][1]) : 0), 0);
/* Où l'on est après `s` cases sur ce chemin, et vers où l'on regarde. */
export function sur(P, s) { for (let i = 1; i < P.length; i++) { const [ax, ay] = P[i - 1], [bx, by] = P[i], d = Math.hypot(bx - ax, by - ay); if (s <= d || i === P.length - 1) { const k = d ? Math.min(1, s / d) : 1; return { x: ax + (bx - ax) * k, y: ay + (by - ay) * k, a: Math.atan2(by - ay, bx - ax), fini: s >= d && i === P.length - 1 }; } s -= d; } return { x: P[0][0], y: P[0][1], a: 0, fini: true }; }

/* ── LES GENS À LEUR POSTE, ET LES ENDROITS OÙ L'ON AGIT ── */
export const LEONIE = (() => { const [x, y] = polaire(8.36, 55 * RAD); return { x, y }; })();
export const GEOMETRE = { x: 37.9, y: 23.75 }, HUISSIER = { x: 24.9, y: 33.0 }, HUISSIER_PENDULE = (() => { const [x, y] = polaire(7.75, PENDULE.a); return { x, y }; })();
/* Où l'on se tient pour faire la chose : l'invite, le chevron de la quête et l'huissier qui guide lisent la MÊME table. */
const [cx, cy] = polaire(6.62, 55 * RAD), [tx, ty] = polaire(7.5, TABLEAU.a);
export const LIEUX = {
  accueil: { x: cx, y: cy, r: 1.7 }, cours: { x: tx, y: ty, r: 1.6 }, maquette: { x: MAQUETTE.x, y: MAQUETTE.y + 3.0, r: 1.5 }, maire: { x: PORTE_MAIRE.x, y: PORTE_MAIRE.y + 1.0, r: 1.4 },
  conseil: { x: 6.5, y: 23.0, r: 1.5 }, plans: { x: 37.9, y: 27.0, r: 1.5 }, sortie: { x: SORTIE.x, y: SORTIE.y - 1.2, r: 1.2 },
};
/* S'asseoir : la place, et vers où l'on regarde (0 au sud, 1 au nord, 2 à l'ouest, 3 à l'est, comme les personnages). */
export const SIEGES = [
  ...BANCS_HALL.flatMap((a) => [-0.055, 0.055].map((d) => { const [x, y] = polaire(HALL.r - 0.46, a + d); return { x, y, dir: Math.cos(a) < 0 ? 3 : 2, z: 0.52 }; })),
  ...FAUTEUILS.map((f) => ({ x: f.x, y: f.y, dir: 0, z: 0.5 + ESTRADE.z })), ...CHAISES.map((c) => ({ x: c.x, y: c.y, dir: 1, z: 0.5 })),
  ...BANCS_ANTE.flatMap((b) => [-0.45, 0.45].map((d) => ({ x: b.x, y: b.y + d, dir: b.x < 22 ? 3 : 2, z: 0.52 }))),
];
/* Le soleil par l'oculus : le centre du disque de lumière au sol, et sa force ; il fait le tour du hall entre le lever et le coucher (`min` : la minute du jour). À midi, il est sur la maquette. */
export function disque(min, lever, coucher) { const u = (min - lever) / Math.max(1, coucher - lever); if (u <= 0.04 || u >= 0.96) return null; const v = 2 * u - 1; return { x: HALL.x + v * 7.2, y: HALL.y - 0.4 - 3.4 * (v * v), r: HALL.r * 0.19, k: Math.min(1, (1 - Math.abs(v)) * 3.2) }; }
/* 2026-12-27 — LEVER LES YEUX SOUS LA COUPOLE : d'où Blender a peint le hall (`tools/blender/mairie_yeux.py`), et jusqu'où l'on y marche. Les autres pièces n'ont ni plafond ni mur du sud : la vue en 3D reste dans la rotonde. */
export const YEUX = [[4.6, 90], [4.7, 0], [4.7, 180], [4.6, 270], [7.55, 90], [7.7, 0], [7.7, 180], [7.6, 270], [6.4, 45], [6.4, 135], [6.4, 225], [6.4, 315]].map(([r, a]) => [...polaire(r, a * RAD), 1.95].map((v) => +v.toFixed(3)));
export const dansLeHall = (x, y) => Math.hypot(x - HALL.x, y - HALL.y) < HALL.r - 0.55;
/* Le pas, quand on regarde par ses yeux : comme d'habitude, mais les portes du hall arrêtent. */
export function pasHall(x, y, dx, dy) { const [nx, ny] = pas(x, y, dx, dy); if (dansLeHall(nx, ny)) return [nx, ny]; const d = Math.hypot(nx - HALL.x, ny - HALL.y), k = (HALL.r - 0.56) / d, p = [HALL.x + (nx - HALL.x) * k, HALL.y + (ny - HALL.y) * k]; return Math.hypot(x - HALL.x, y - HALL.y) < d || libre(...p) ? (libre(...p) ? p : [x, y]) : [x, y]; }
