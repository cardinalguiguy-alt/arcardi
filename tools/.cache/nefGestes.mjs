/* =============================================================================
   nefGestes.js — CE QU'ON PEUT FAIRE DEPUIS LA VUE EN 3D, CHOISI PAR LE REGARD (2026-12-26)
   -----------------------------------------------------------------------------
   Guillaume : « les actions doivent pouvoir être déclenchées en 3D ». Vues du dessus, elles se choisissent par la distance (`pres`, nefJeu.js et clocherJeu.js) : le plus proche gagne.
   Par ses propres yeux, on montre du regard : la même liste d'actions, choisie par ce qu'on a EN FACE. Pur : aucun dessin, aucun réseau ; `nefJeu.js` fait le geste.
   UNE CIBLE : { k : l'action (la clé de l'invite), a : [x, y, z] ce qu'on regarde, l : sa demi-largeur, z0, z1 : sa hauteur, r : d'où l'on peut agir, en cases depuis les pieds,
     angle : ce que le regard peut manquer (35° d'ordinaire), si(x, y) : de quel côté il faut être, point : un point de lumière la montre dans l'image, … : ce que l'action attend }.
   ⚠️ LE NIVEAU DES YEUX COMPTE COMME « REGARDER » pour ce qui est posé par terre (`z1` monte jusqu'aux yeux) : personne ne baisse la tête pour s'asseoir. Ce qui est en hauteur (les
   vitraux, la rose) demande au contraire qu'on lève les yeux, et de viser juste : sinon le vitrail volait l'action au portrait qui est dessous.
   ========================================================================== */
import * as N from "./nef.mjs";
import * as K from "./clocher.mjs";
import { GRILLE } from "./crypte.mjs";
export const YEUX_Z = 1.95, ANGLE = 35 * Math.PI / 180;
const tour = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const sol = (k, x, y, r, l, haut, o = {}) => ({ k, a: [x, y, Math.min(haut, 1.5)], l, z0: 0.2, z1: Math.max(YEUX_Z, haut), r, point: true, ...o });

/* ── LA NEF ── ce qui ne bouge pas. */
export const NEF = [
  { k: "nefSortir", a: [N.PORTE.x, N.PORTE.y, 1.7], l: 1.7, z0: 0, z1: 6, r: 3.4 },
  sol("nefOrgue", N.ORGUE.porte.x, N.COTES.n + 0.2, 2.6, 0.55, 2.4), sol("nefClocher", N.CLOCHER.x, N.COTES.n + 0.2, 2.6, 0.55, 2.4),
  sol("nefCrypte", GRILLE.x, GRILLE.y + 0.2, 3.3, 0.6, 2.2), sol("nefGrille", GRILLE.x, GRILLE.y + 0.2, 3.3, 0.6, 2.2),
  sol("nefCierge", N.BRULOIR.x + N.BRULOIR.w / 2, N.BRULOIR.y + N.BRULOIR.h / 2, 2.8, 1.0, 1.35), sol("nefFonts", N.FONTS.x, N.FONTS.y, 2.5, 0.7, 1.0), sol("nefLutrin", N.LUTRIN.x, N.LUTRIN.y, 2.4, 0.4, 1.4),
  { k: "nefHorloge", a: [N.HORLOGE.x, N.HORLOGE.y + 1.7, N.HORLOGE.cadran.z], l: 2.0, z0: 1.0, z1: N.HORLOGE.h, r: 6.5, angle: 0.30 },
  /* la rose, d'où qu'on soit dans la croisée : il suffit de lever la tête vers elle */
  { k: "nefRose", a: [N.ROSE.x, N.HORLOGE.y, N.ROSE.z], l: N.ROSE.r * 0.8, z0: N.ROSE.z - 4, z1: N.ROSE.z + 4, r: 27, angle: 0.12, si: (x, y) => x > N.CROISEE.x0 + 0.5 && x < N.CROISEE.x1 - 0.5 && y > 34 },
  ...N.TABLEAUX.map((t) => ({ k: "nefPortrait", a: [t.x, t.y + 0.16, t.z], l: t.w / 2, z0: t.z - t.h / 2, z1: t.z + t.h / 2, r: 3.4, i: t.i, v: t.k })),
  /* les vitraux des deux bas-côtés ; du dessus, on ne voit que ceux du nord */
  ...N.VITRAUX.map((v) => ({ k: "nefVitrail", a: [v.x, N.COTES.n, (v.z0 + v.z1) / 2], l: v.l / 2, z0: v.z0 + 0.4, z1: v.z1, r: 5.6, angle: 0.16, v: v.k, si: (x, y) => y < N.VAISSEAU.n + 0.6 })),
  ...N.VITRAUX.map((v) => ({ k: "nefVitrail", a: [v.x, N.COTES.s, (v.z0 + v.z1) / 2], l: v.l / 2, z0: v.z0 + 0.4, z1: v.z1, r: 5.6, angle: 0.16, v: N.AU_SUD(v.k), si: (x, y) => y > N.VAISSEAU.s - 0.6 })),
  ...N.SCENES.map((s, n) => ({ k: "nefCloture", a: [s.x, N.CLOTURE[0].y, 1.6], l: s.l * 0.42, z0: 0.6, z1: 3, r: 2.7, n, si: (x, y) => y < N.CLOTURE[0].y })),
  /* 2026-12-26 — les statues à fiche : celles d'en haut demandent qu'on lève les yeux, et de viser juste (`angle`), comme les vitraux ; celles de l'entrée sont à hauteur d'homme */
  ...N.STATUES.map((s, n) => ({ k: "nefStatue", a: [s.x, s.y, s.z + s.h * 0.55], l: 0.45, z0: s.z + 0.2, z1: s.z + s.h, r: s.z > 5 ? 11 : s.z > 2.5 ? 9 : 4.6, angle: 0.14, n, libre: s.z >= 2 ? N.leve : null, si: (x, y) => (x - s.x) * s.n[0] + (y - s.y) * s.n[1] > 0.4 })),
  { k: "nefLaby", a: [N.LABY.x - N.LABY.r + 1.1, N.LABY.y, 0.05], l: 0.7, z0: 0, z1: 1.2, r: 3.2, angle: 0.5, point: true, si: (x, y) => x < N.LABY.x - N.LABY.r + 0.5 && Math.abs(y - N.LABY.y) < 1.5 },
  ...N.PRIE.map((p, i) => sol("nefPrier", p.x, p.y, 2.2, 0.35, 1.0, { i, si: (x) => x < p.x + 0.1 })), ...N.SIEGES.map((c, i) => sol("nefAsseoir", c.x, c.y, 2.3, 0.3, 1.15, { i })),
];
/* ── LA CHAMBRE DES CLOCHES ── les deux balcons : on y va, puis on regarde dehors ; arrivé, il n'y a plus rien à proposer. */
export const CLOCHER = [
  sol("clDescendre", K.ESCALIER.x, K.ESCALIER.y, 2.9, 0.9, 0.5), ...K.CORDES.map((c, i) => sol("clSonner", c.x, c.y, 2.7, 0.22, K.POIGNEE, { i, z1: 6 })),
  { k: "clBalcon", a: [K.BALCON.x, K.SALLE.y1, 1.6], l: 1.1, z0: 0.6, z1: K.BAIES.za, r: 4.4, ou: [K.BALCON.x, K.BALCON.y], cap: Math.PI / 2, si: (x, y) => Math.hypot(x - K.BALCON.x, y - K.BALCON.y) > 0.6 },
  { k: "clBalconNord", a: [K.BALCON.x, K.SALLE.y0, 1.6], l: 1.1, z0: 0.6, z1: K.BAIES.za, r: 4.4, ou: [K.BALCON.x, 35.0], cap: -Math.PI / 2, si: (x, y) => Math.hypot(x - K.BALCON.x, y - 35.0) > 0.6 },
  { k: "clPlanche", a: [K.TABLEAU.x, K.TABLEAU.y, 1.75], l: 0.65, z0: 0.6, z1: 2.9, r: 2.9 }, { k: "clHorloge", a: [K.MECANISME.x, K.MECANISME.y + K.MECANISME.h / 2, 1.4], l: K.MECANISME.w / 2, z0: 0.4, z1: 2.9, r: 2.9 },
];

/* Ce que vaut une cible, vue des pieds (x, y), des yeux à `oz`, le regard tourné vers `lacet` et `tang` : 0 en plein dessus et tout près ; null quand elle n'est pas à portée ou pas en face. */
export function note(c, x, y, oz, lacet, tang) {
  const dx = c.a[0] - x, dy = c.a[1] - y; if (Math.abs(dx) > c.r || Math.abs(dy) > c.r) return null; const d = Math.hypot(dx, dy); if (d > c.r || (c.si && !c.si(x, y))) return null;
  const D = Math.max(d, 0.6), cote = d < 0.3 ? 0 : Math.max(0, Math.abs(tour(Math.atan2(dy, dx) - lacet)) - Math.atan2(c.l, D)), hi = Math.atan2(c.z1 - oz, D), lo = Math.atan2(c.z0 - oz, D), haut = tang > hi ? tang - hi : tang < lo ? lo - tang : 0, e = Math.hypot(cote, haut); if (e > (c.angle || ANGLE)) return null;
  /* le milieu départage deux chaises voisines, que leur largeur met toutes les deux à zéro */ const milieu = d < 0.3 ? 0 : Math.min(1, Math.abs(tour(Math.atan2(dy, dx) - lacet))); return e / (c.angle || ANGLE) + 0.35 * d / c.r + 0.30 * milieu;
}
/* Rien entre les pieds et la cible : une pile, un poteau, une stalle. `libre` compte la carrure d'un marcheur, plus large que le regard : on n'est arrêté qu'au bout d'un demi-mètre de plein.
   Le dernier mètre ne compte pas (la cible est elle-même contre un mur). */
export function vue(c, x, y, libre) {
  const dx = c.a[0] - x, dy = c.a[1] - y, d = Math.hypot(dx, dy), n = Math.floor((Math.min(d, 6) - 0.95) / 0.12); let plein = 0; for (let i = 1; i <= n; i++) { const u = i * 0.12 / d; if (libre(x + dx * u, y + dy * u)) plein = 0; else if (++plein > 4) return false; } return true;
}
/* L'action qu'on a en face, ou null. `prise(c)` : la place est occupée. `avant` : celle de l'image d'avant, un peu favorisée, sinon l'invite sautait d'une chaise à l'autre au moindre mouvement. */
export function choisir(L, x, y, oz, lacet, tang, { libre = null, prise = null, avant = null } = {}) {
  const Q = []; for (const c of L) { const v = note(c, x, y, oz, lacet, tang); if (v != null && !(prise && prise(c))) Q.push([v - (c === avant ? 0.14 : 0), c]); } Q.sort((p, q) => p[0] - q[0]); for (const [, c] of Q) if (!libre || vue(c, x, y, c.libre || libre)) return c; return null;
}
