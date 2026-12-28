/* =============================================================================
   crypte.js — LA CRYPTE SOUS LA CATHÉDRALE : SON PLAN ET SES RÈGLES (2026-12-28)
   -----------------------------------------------------------------------------
   Pur : aucun dessin, aucun réseau. Le même plan sert à Blender (`tools/crypte-plan.mjs` → `tools/blender/crypte.py`), à la collision et au jeu (`crypteJeu.js`). L'histoire et les choix de Guillaume : docs/chantiers/crypte.md.
   REPÈRE : celui de la cathédrale (`nef.js`), et la MÊME zone (`nef`), encore plus loin à droite (x de 140 à 166) : comme la chambre des cloches (`clocher.js`), tout ce qui marche dans l'église marche ici, et l'endroit
   où l'on est se lit dans x (`enBas`). La salle est cotée en MÈTRES dans Blender (x vers le fond, y vers la gauche) ; `M` cases par mètre : l'œil est à 1,60 m, comme en haut (1,95 case). `X`, `Y` passent de l'un à l'autre.
   ⚠️ LE SOL N'EST PAS PLAT (« le sol est trop plat et préparé pour être une bonne crypte ») : `sol(x, y)` rend la hauteur sous les pieds ; elle se déduit de la place, elle ne se diffuse pas.
   ========================================================================== */
export const M = 1.22, X0 = 140, YC = 30, H = 58.5, X = (m) => X0 + m * M, Y = (m) => YC - m * M, enBas = (x) => x > 130, OEIL = 1.95;
/* ── LE PLAN, EN MÈTRES (les chiffres de crypte.py) ── */
export const LX = 21, LY = 7.5, XS = [0, 3, 6, 9, 12, 15, 18, 21], YS = [-7.5, -4.5, -1.5, 1.5, 4.5, 7.5], FONDS = [[9, 1.5], [9, -4.5], [15, 4.5]], COL = XS.slice(1, -1).flatMap((x) => YS.slice(1, -1).map((y) => [x, y])).filter(([x, y]) => !FONDS.some(([a, b]) => a === x && b === y));
export const FOSSES = [[4.05, 7.95, -0.95, 0.95, -1.20], [10.2, 13.9, 2.15, 3.85, -1.75]], MARCHES = [15.2, 15.62, 16.04], ES = 7.5, PO = 13.5, NICHES = [1.5, 4.5, 7.5, 10.5];
export const RO = [13.5, -13.1], RR = 4.4, ZR = -1.36, BASSIN = 1.30, RC = 2.40, COLR = [0, 1, 2, 3, 4, 5, 6, 7].map((k) => [RO[0] + RC * Math.cos((k + 0.5) * Math.PI / 4), RO[1] + RC * Math.sin((k + 0.5) * Math.PI / 4)]);
/* La passerelle de planches enjambe la seconde fosse : on passe DESSUS, elle n'est pas un trou. */
export const PASSERELLE = [11.24, 12.16, 1.75, 4.25];
/* D'où Blender a peint la salle (mètres, puis cases). Une case de voûte sur deux, en damier : chaque face d'une colonne est vue de deux côtés ; puis la rotonde (le milieu de l'eau, quatre coins), son escalier, l'escalier d'entrée. */
export const niveauM = (x, y) => { if (y < -LY - 0.3) { const n = Math.floor((-y - LY - 0.72 + 0.15) / 0.29); return Math.max(ZR, -0.17 * clamp(n + 1, 0, 8)); } if (y > LY + 0.24) return clamp(Math.floor((y - LY - 0.24) / 0.30) + 1, 0, 12) * 0.185 + 0.015; return -0.17 * MARCHES.filter((q) => x > q).length; };
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
export const YEUX_M = [...[0, 1, 2, 3, 4, 5, 6].flatMap((i) => [0, 1, 2, 3, 4].filter((j) => (i + j) % 2 === 0).map((j) => [1.5 + 3 * i, -6 + 3 * j])).map(([x, y]) => [x, y, 1.6 + niveauM(x, y)]), [RO[0], RO[1], ZR + 1.6], ...[0.25, 0.75, 1.25, 1.75].map((a) => [RO[0] + 3.35 * Math.cos(a * Math.PI), RO[1] + 3.35 * Math.sin(a * Math.PI), ZR + 1.6]), [PO, -8.75, 0.95], [ES, 9.0, 2.35]];
export const YEUX = YEUX_M.map(([x, y, z]) => [X(x), Y(y), z * M]);

/* ── CE QUI ARRÊTE ── en mètres. Un marcheur est un rond de 23 cm : les passages entre les tombeaux sont étroits, on ne doit jamais s'y coincer (`verify-crypte`). */
const R0 = 0.23, FD = 1.02;      /* 2026-12-28 : la demi-largeur des trois piles, relevée sur le volume (0,57 au premier essai : on entrait dans la pierre) */
/* Les tombeaux de crypte.py : [x, y, angle, longueur, largeur]. `VIEUX` : les plus anciens, taillés en chevrons. */
export const TOMBES = [[17.6, -6.45, 0, 2.22, 0.9], [19.9, -5.9, -0.9, 1.82, 0.9], [2.55, 3.35, 0, 2.22, 0.88], [19.1, 3.4, 0, 2.22, 0.9]];
export const VIEUX = [[1.3, -6.85, 0.04], [3.95, -6.8, -0.05], [17.2, 6.75, 0.03], [19.7, 6.7, -0.04], [2.2, 6.75, 0], [4.6, 6.8, 0.06], [11.6, 6.75, -0.03], [20.2, 1.9, 1.5], [16.49, -10.68, -0.89], [10.51, -10.68, 0.89]].map((q) => [...q, 2.05, 0.80]);
const BOITES = [...TOMBES, ...VIEUX, [14.52, 6.72, 0, 1.45, 0.42]].map(([x, y, a, l, w]) => ({ x, y, c: Math.cos(a), s: Math.sin(a), l: l / 2, w: w / 2 }));
/* Les cordes : on les longe le jour. La nuit, personne ne nous voit les enjamber. */
export const CORDES = [[[3.72, -1.18], [5.1, -1.2], [6.6, -1.2], [8.25, -1.18]], [[3.72, 1.18], [5.1, 1.2], [6.6, 1.2]], [[3.72, -1.18], [3.70, 0], [3.72, 1.18]], [[16.5, -5.0], [17.7, -5.05], [19.0, -5.0], [20.4, -5.05]], [[9.9, 1.95], [11.2, 1.92]], [[12.5, 1.92], [14.2, 1.95], [14.2, 4.05], [12.5, 4.08]], [[11.2, 4.08], [9.9, 4.05]]];
const SEG = CORDES.flatMap((P) => P.slice(1).map((b, i) => [...P[i], ...b]));
const auSeg = (x, y, [ax, ay, bx, by]) => { const dx = bx - ax, dy = by - ay, u = clamp(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy), 0, 1); return Math.hypot(x - ax - dx * u, y - ay - dy * u); };
export const aLaCorde = (x, y) => { const a = (x - X0) / M, b = (YC - y) / M; let d = 9; for (const s of SEG) d = Math.min(d, auSeg(a, b, s)); return d; };
/* L'éboulement, au bout : les pierres arrêtent, le boyau noir continue derrière. Un jour, on le dégagera. */
export const EBOULIS = [21, 0, 1.55, 1.75], BRECHE = [21.1, 0];
/* Est-on DANS quelque chose ? (en mètres ; `m` : la carrure) Trois pièces : la salle, l'escalier d'entrée, la rotonde et ses marches. */
const salle = (x, y, m) => x > -0.36 + m && x < LX - 0.06 - m && Math.abs(y) < LY - 0.06 - m, escalier = (x, y, m) => Math.abs(x - ES) < 0.76 - m && y > LY - 0.6 && y < 11.2, marches = (x, y, m) => Math.abs(x - PO) < 0.78 - m && y < -LY + 0.6 && y > -9.9, rotonde = (x, y, m) => Math.hypot(x - RO[0], y - RO[1]) < RR - 0.02 - m && y < -8.9;
export function libreM(x, y, nuit = false, m = R0) {
  if (!(salle(x, y, m) || escalier(x, y, m) || marches(x, y, m) || rotonde(x, y, m))) return false; const h = Math.hypot;
  if (y > -LY) { for (const [a, b] of COL) if (h(x - a, y - b) < 0.34 + m * 0.6) return false; for (const [a, b] of FONDS) if (Math.max(Math.abs(x - a), Math.abs(y - b)) < FD - 0.04 + m * 0.9) return false;
    FOSSES: for (const [x0, x1, y0, y1] of FOSSES) if (x > x0 - m * 0.5 && x < x1 + m * 0.5 && y > y0 - m * 0.5 && y < y1 + m * 0.5) { const [a, b, c, d] = PASSERELLE; if (x > a + 0.08 && x < b - 0.08 && y > c && y < d) continue FOSSES; return false; }
    const e = (x - EBOULIS[0]) / EBOULIS[2], f = (y - EBOULIS[1]) / EBOULIS[3]; if (e * e + f * f < 1) return false; if (!nuit) for (const s of SEG) if (auSeg(x, y, s) < 0.05 + m * 0.4) return false; }      /* un chandelier laisse passer une épaule : au bout de la passerelle, il n'y a que 45 cm entre la corde et la colonne */
  else { for (const [a, b] of COLR) if (h(x - a, y - b) < 0.34 + m) return false; if (h(x - RO[0], y - RO[1]) < BASSIN + 0.40 + m) return false; }
  for (const b of BOITES) { const dx = x - b.x, dy = y - b.y, u = Math.abs(dx * b.c + dy * b.s) - b.l, v = Math.abs(-dx * b.s + dy * b.c) - b.w; if (h(Math.max(u, 0), Math.max(v, 0)) < m * 0.8) return false; } return true;
}
/* ── EN CASES, POUR LE JEU ── */
const mx = (x) => (x - X0) / M, my = (y) => (YC - y) / M;
let NUIT = false; export const fermer = (n) => { NUIT = !!n; };      // la nuit, les cordes ne nous arrêtent plus
export const libre = (x, y) => libreM(mx(x), my(y), NUIT), regard = (x, y) => libreM(mx(x), my(y), true, 0.02), sol = (x, y) => { const a = mx(x), b = my(y); return (Math.hypot(a - RO[0], b - RO[1]) < RR && b < -9.9 ? ZR : niveauM(a, b)) * M; };
export function pas(x, y, dx, dy) {
  if (!libre(x, y)) { let b = null, d = 9; for (let r = 0.1; r < 1.6 && !b; r += 0.1) for (let k = 0; k < 16; k++) { const nx = x + Math.cos(k * Math.PI / 8) * r, ny = y + Math.sin(k * Math.PI / 8) * r; if (libre(nx, ny) && r < d) { b = [nx, ny]; d = r; } } if (b) return [x + (b[0] - x) * 0.3, y + (b[1] - y) * 0.3]; }      // l'aube remet les cordes : on était derrière, on en sort
  const n = Math.max(1, Math.ceil(Math.hypot(dx, dy) / 0.08)); dx /= n; dy /= n;
  for (let i = 0; i < n; i++) {
    if (libre(x + dx, y + dy)) { x += dx; y += dy; continue; } if (Math.abs(dx) > 1e-4 && libre(x + dx, y)) { x += dx; continue; } if (Math.abs(dy) > 1e-4 && libre(x, y + dy)) { y += dy; continue; }
    const v = Math.hypot(dx, dy) || 1, ux = dx / v, uy = dy / v; let ok = false; for (const a of [0.5, -0.5, 0.95, -0.95, 1.35, -1.35]) { const c = Math.cos(a), s = Math.sin(a), ex = (ux * c - uy * s) * v * 0.8, ey = (ux * s + uy * c) * v * 0.8; if (libre(x + ex, y + ey) && libre(x + ex * 3, y + ey * 3)) { x += ex; y += ey; ok = true; break; } } if (!ok) break;
  } return [x, y];
}
/* ── OÙ L'ON ARRIVE, OÙ L'ON REPART ── au milieu des marches ; en les remontant, on sort. */
export const ARRIVEE = { x: X(ES), y: Y(8.75) }, SORTIE = Y(10.1), PIED = { x: X(ES), y: Y(6.9) };
/* La grille, dans l'église : contre le mur du fond du bras nord, à gauche de la grande horloge. `v` : d'où l'on pousse. */
export const GRILLE = { x: 47.05, y: 28.55, l: 1.16, h: 2.30 };
/* ── CE QU'ON Y TROUVE ── en mètres : où l'on se tient à peu près, ce qu'on regarde [x, y, z], de combien on s'approche. Chaque chose a sa fiche (fermeStrings.js, `crypte.fiches`). */
export const TROUVAILLES = [
  { id: "mosaique", a: [6.9, 0, -0.9], r: 2.1 }, { id: "chauffage", a: [12.6, 3, -1.2], r: 1.9 }, { id: "oiseaux", a: [9.78, 7.45, 1.34], r: 1.7 }, { id: "poisson", a: [3.0, -7.45, 1.30], r: 1.9 }, { id: "chrisme", a: [20.95, 4.62, 1.30], r: 2.0 },
  { id: "tombeau", a: [2.55, 3.35, 0.75], r: 1.6 }, { id: "rinceaux", a: [17.9, -6.3, 0.7], r: 2.1 }, { id: "source", a: [RO[0], RO[1], ZR + 0.25], r: 2.9 }, { id: "breche", a: [20.7, 0, 0.35], r: 2.4 }, { id: "fondations", a: [9, 1.5, 1.4], r: 1.9 },
].map((q) => ({ ...q, p: [X(q.a[0]), Y(q.a[1]), q.a[2] * M], d: q.r * M }));
