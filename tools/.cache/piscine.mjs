/* =============================================================================
   piscine.js — LA PISCINE MUNICIPALE (2026-12-22), PUR : LE LIEU, LE CALENDRIER, L'ÉQUIPE, LA GRUE.
   -----------------------------------------------------------------------------
   docs/PROJETS.md §5 (Guillaume, 2026-10-06 : un centre aquatique permanent au nord-est, façade années 30) ; le 2026-12-22 : « tu peux
   être inventif pour la piscine. Annonce la construction de la piscine. »

   LE CHANTIER SE VOIT, EN JOURS RÉELS. Dix jours, cinq étapes, puis on ouvre : d'une soirée à l'autre, le bâtiment a poussé. C'est une
   raison de revenir, et c'est la même pour tous.
   ⚠️ RIEN NE CIRCULE ET RIEN NE SE SAUVEGARDE : l'étape se déduit de l'HEURE (`etapeA`), comme le chantier de la place (`chantier.js`).
   Une ferme créée après l'ouverture a sa piscine, c'est tout. ⚠️ Donc une horloge d'ordinateur fausse montre une autre étape : sans
   conséquence, la collision est celle d'un chantier fermé du premier au dernier jour (`fermeEngine.townSeasonWorld`, `site`).
   ⚠️ L'OUVERTURE EST UN INSTANT UNIQUE (le vendredi 1er janvier 2027, 10 h à Paris) : 17 h à Hong Kong, 20 h à Sydney — l'heure à laquelle
   les amis de Guillaume peuvent tous y être.

   LES COTES : le modèle (`tools/blender/piscine.py`) est en cases, l'origine au coin sud-ouest du mur, y vers le FOND. `versVille` traduit.
   `tools/verify-piscine.mjs` tient tout cela.
   ========================================================================== */
import * as CH from "./chantier.mjs";

export const JOUR = 24 * 3600 * 1000;
export const CALENDRIER = { annonce: Date.UTC(2026, 11, 22, 8), ouverture: Date.UTC(2027, 0, 1, 9) };
/* Le début de chaque étape, en jours depuis l'annonce. 1 la fouille, 2 l'ossature, 3 les murs, 4 la façade et le verre, 5 les finitions. */
export const ETAPES = [0, 2, 4, 6, 8];
export const OUVERTE = 6;

/* ── LE LIEU ──────────────────────────────────────────────────────────────
   La prairie du nord-est, au-dessus de la rue du nord. `SUD` : la rangée du pied du mur. */
export const LIEU = { x: 191, y: 21, w: 26, h: 6 };                    // l'emprise, en cases de la ville
export const SUD = LIEU.y + LIEU.h;                                    // 27 : la façade regarde le sud
export const TUBE = { x: 217, y: 23, w: 3, h: 5 };                     // le toboggan qui sort du mur est, ses poteaux
export const SITE = { x: 188, y: 19, w: 34, h: 12 };                   // ce que ferme la palissade (rangées 19 à 30)
export const ZONE_VUE = { x: 194, y: 24, w: 22, h: 8 };                  // d'où l'on recule la vue pour l'embrasser
export const PARVIS = { x: 196, y: 27, w: 12, h: 8 };                  // le tapis de vagues, de la porte à la rue
export const PORTE = { x: 200, y: 25, w: 4, h: 2 };                    // au format de `nearCivicDoor`
export const PANNEAU = { x: 206.0, y: 32.2 };                          // le grand panneau, son coin ouest, au pied (il regarde la rue)
export const CABANE = { x: 218.1, y: 28.6 };                             // le coin sud-ouest de la cabane bleue : on y déjeune
export const TOUPIE = { x: 202.9, y: 29.9 };                             // la bétonnière, pendant l'ossature et les murs
export const versVille = (x, y) => [LIEU.x + x, SUD - y];
export const dansSite = (x, y) => x >= SITE.x && x < SITE.x + SITE.w && y >= SITE.y && y < SITE.y + SITE.h;

/* ── LE CALENDRIER ─────────────────────────────────────────────────────── */
export function etapeA(ms) {
  if (ms >= CALENDRIER.ouverture) return OUVERTE;
  const j = (ms - CALENDRIER.annonce) / JOUR;
  let e = 1; for (let k = 0; k < ETAPES.length; k++) if (j >= ETAPES[k]) e = k + 1;
  return e;
}
/* Ce qui reste avant l'ouverture : des jours, des heures, des minutes entiers (tous à zéro une fois ouverte). */
export function resteA(ms) {
  const r = Math.max(0, CALENDRIER.ouverture - ms), m = Math.ceil(r / 60000);
  return { ms: r, j: Math.floor(m / 1440), h: Math.floor(m / 60) % 24, m: m % 60 };
}
/* Le compte des dodos : 0 le jour même (à l'heure de Paris), 1 la veille… */
export function dodosA(ms) {
  const d = (t) => Math.floor((t + CH.parisOffsetMin(t) * 60000) / JOUR);
  return Math.max(0, d(CALENDRIER.ouverture) - d(ms));
}
/* La part faite, de 0 à 1 (la barre de l'affiche). */
export const avance = (ms) => Math.max(0, Math.min(1, (ms - CALENDRIER.annonce) / (CALENDRIER.ouverture - CALENDRIER.annonce)));
/* La semaine d'inauguration : les fanions sont encore là. */
export const inauguration = (ms) => ms >= CALENDRIER.ouverture && ms < CALENDRIER.ouverture + 9 * JOUR;

/* ── L'ÉQUIPE ─────────────────────────────────────────────────────────────
   Celle de la place (`CH.CREW` ; Guillaume, 2026-10-11 : « ces ouvriers serviront ailleurs dans VT »). Elle travaille aux heures du JEU
   (7 h 30 – 18 h 30, la pause de midi) : à l'heure réelle, un ami du soir ne l'aurait jamais vue.
   Une boucle par ouvrier et par étape : des postes `[x, y, z, geste, secondes, regard]` en cases du MODÈLE ; il marche de l'un à
   l'autre, et change de hauteur par une échelle (tout droit, au même endroit). `z` : le plancher d'échafaudage, la dalle, le fond. */
export const HEURES = { debut: 450, fin: 1110, midi0: 720, midi1: 780 };
export const auTravail = (min) => min >= HEURES.debut && min < HEURES.fin && !(min >= HEURES.midi0 && min < HEURES.midi1);
export const aLaPause = (min) => min >= HEURES.midi0 && min < HEURES.midi1;
const MARCHE = 1.7, PORTE_V = 1.2, ECHELLE = 0.9;
const P = (x, y, z, act, s, dir = 0) => ({ x, y, z, act, s, dir });
const POSTES = {
  1: {
    chef: [P(23.2, -2.4, 0, "point", 7, 1), P(14.0, -2.5, 0, "stand", 5, 1), P(9.6, -2.4, 0, "point", 6, 1)],
    p1: [P(18.4, 2.6, -1.5, "squeegee", 9, 3), P(15.6, 2.2, -1.5, "squeegee", 7, 2)],
    p2: [P(7.0, 2.6, -1.5, "squeegee", 8, 2), P(9.6, 2.2, -1.5, "stand", 3, 0), P(4.6, 2.4, -1.5, "squeegee", 7, 2)],
    p3: [P(0.6, -2.3, 0, "stand", 2, 3), P(10.6, -1.5, 0, "fence", 5, 1), P(12.0, -1.5, 0, "screw", 6, 1)],
  },
  2: {
    chef: [P(13.8, -1.5, 0, "point", 7, 1), P(19.0, -1.5, 0, "stand", 4, 1), P(5.2, -1.5, 0, "point", 6, 1)],
    s1: [P(3.6, 1.0, 2.69, "weld", 9, 3), P(6.3, 1.0, 2.69, "weld", 8, 3), P(5.0, 2.6, 2.69, "stand", 3, 0)],
    s2: [P(16.4, 0.9, 0.35, "weld", 9, 3), P(19.2, 0.9, 0.35, "weld", 7, 2)],
    p1: [P(1.6, -2.0, 0, "stand", 2, 1), P(9.4, -1.9, 0, "stand", 3, 1)],
    p3: [P(10.0, -1.3, 0, "screw", 9, 1), P(11.8, -0.9, 0.35, "stand", 3, 0), P(12.4, -1.3, 0, "screw", 6, 1)],
    p4: [P(22.0, 0.9, 0.35, "stand", 3, 0), P(24.6, 1.1, 0.35, "screw", 7, 1), P(20.8, 1.0, 0.35, "point", 3, 2)],
  },
  3: {
    chef: [P(7.6, -1.95, 0, "point", 7, 1), P(15.6, -1.95, 0, "point", 6, 1)],
    s1: [P(20.6, -0.8, 3.06, "weld", 9, 3), P(24.6, -0.8, 3.06, "weld", 8, 2)],
    s2: [P(2.4, 0.9, 4.7, "stand", 3, 0), P(6.6, 1.3, 4.7, "weld", 8, 3), P(4.6, 2.6, 4.7, "weld", 6, 2)],
    p1: [P(10.0, -1.2, 3.06, "screw", 7, 1), P(12.4, -1.2, 3.06, "stand", 3, 1), P(11.2, -1.2, 3.06, "screw", 5, 1)],
    p2: [P(10.4, -1.2, 4.56, "screw", 6, 1), P(12.8, -1.2, 4.56, "point", 3, 2)],
    p3: [P(1.6, -2.0, 0, "stand", 2, 1), P(8.2, -2.0, 0, "stand", 3, 1)],
    p4: [P(21.6, -0.8, 1.56, "stand", 3, 1), P(24.8, -0.8, 1.56, "screw", 7, 1)],
  },
  4: {
    chef: [P(7.4, -2.3, 0, "point", 8, 1), P(17.4, -2.4, 0, "stand", 4, 1)],
    s1: [P(22.4, -0.8, 3.06, "screw", 8, 1), P(25.0, -0.8, 3.06, "stand", 3, 0)],
    p1: [P(9.3, -1.2, 4.56, "screw", 7, 3), P(9.3, -1.2, 3.06, "screw", 6, 3)],
    p2: [P(13.1, -1.2, 4.56, "screw", 6, 2), P(13.1, -1.2, 6.06, "point", 4, 2)],
    p3: [P(3.0, 2.0, 5.42, "squeegee", 7, 3), P(5.6, 2.4, 5.42, "squeegee", 7, 2)],
    p4: [P(17.6, -2.0, 0, "stand", 2, 1), P(20.8, -2.0, 0, "fence", 4, 1)],
  },
  5: {
    chef: [P(9.4, -2.6, 0, "stand", 6, 1), P(13.6, -2.6, 0, "point", 6, 1)],
    p1: [P(10.4, -2.45, 0, "squeegee", 8, 3), P(12.6, -2.45, 0, "squeegee", 8, 2)],
    p2: [P(1.8, -1.0, 0, "squeegee", 7, 3), P(6.4, -0.9, 0, "squeegee", 7, 2)],
    p3: [P(19.4, -0.9, 0, "screw", 6, 1), P(22.8, -0.9, 0, "stand", 4, 1)],
    s2: [P(16.5, -0.75, 1.5, "fence", 9, 1), P(16.5, -0.75, 0.75, "fence", 6, 1)],
  },
};
/* Les porteurs : à deux, une plaque entre eux, le long du chantier (`carry` suit le même trajet, décalé de deux cases). */
const PORTEURS = { 2: ["p2", "c1", -1.75, 3.0, 20.0], 3: ["c1", "chef2", -2.0, 2.0, 17.5], 4: ["c1", "s2", -1.95, 2.5, 7.2] };

function dureeEntre(a, b) { return Math.abs(b.x - a.x) + Math.abs(b.y - a.y) < 0.01 ? Math.abs(b.z - a.z) / ECHELLE : Math.hypot(b.x - a.x, b.y - a.y) / MARCHE; }
const FILMS = new Map();
function filmDe(etape, id) {
  const k = etape + ":" + id; if (FILMS.has(k)) return FILMS.get(k);
  const p = POSTES[etape] && POSTES[etape][id]; let f = null;
  if (p) { f = { seg: [], T: 0 }; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length]; f.seg.push({ t0: f.T, t1: (f.T += a.s), a, b: a, act: a.act }); const d = dureeEntre(a, b); if (d > 0) f.seg.push({ t0: f.T, t1: (f.T += d), a, b, act: a.z !== b.z ? "echelle" : "walk" }); } }
  FILMS.set(k, f); return f;
}
/* Où est l'ouvrier `id` à la seconde `s` : { x, y, z, dir, act, moving, phase } en cases de la VILLE (z : hauteur, en cases), ou null.
   `min` : la minute du jeu. À midi, l'équipe déjeune devant la cabane ; le soir, le chantier est vide. */
export function ouvrierA(etape, id, s, min) {
  const n = CH.CREW.findIndex((c) => c.id === id); if (n < 0 || etape >= OUVERTE) return null;
  if (aLaPause(min)) { const x = CABANE.x - 1.4 + (n % 4) * 1.15, y = CABANE.y + 0.55 + (n % 2) * 0.25; return n < 4 ? { x, y, z: 0, dir: [3, 0, 0, 2][n], act: "stand", moving: false, phase: s } : null; }
  if (!auTravail(min)) return null;
  const q = PORTEURS[etape];
  if (q && (id === q[0] || id === q[1])) {
    const L = q[4] - q[3], T = (2 * L) / PORTE_V + 6, u = (s + etape * 7) % T, va = L / PORTE_V; let d, moving = true, dir = 3;
    if (u < va) d = u * PORTE_V; else if (u < va + 3) { d = L; moving = false; } else if (u < 2 * va + 3) { d = L - (u - va - 3) * PORTE_V; dir = 2; } else { d = 0; moving = false; }
    const [x, y] = versVille(q[3] + d + (id === q[1] ? 1.9 : 0), q[2]);
    return { x, y, z: 0, dir, act: "carry", moving, phase: s, with: id === q[0] ? q[1] : q[0] };
  }
  const f = filmDe(etape, id); if (!f) return null;
  const t = (s + n * 3.7) % f.T, g = f.seg.find((z) => t < z.t1) || f.seg[f.seg.length - 1], u = g.t1 > g.t0 ? (t - g.t0) / (g.t1 - g.t0) : 0, m = g.act === "walk" || g.act === "echelle";
  const X = g.a.x + (g.b.x - g.a.x) * u, Y = g.a.y + (g.b.y - g.a.y) * u, Z = g.a.z + (g.b.z - g.a.z) * u, [x, y] = versVille(X, Y);
  const dx = g.b.x - g.a.x, dy = g.b.y - g.a.y, dir = !m ? g.a.dir : g.act === "echelle" ? 1 : Math.abs(dx) >= Math.abs(dy) ? (dx > 0 ? 3 : 2) : dy > 0 ? 1 : 0;
  return { x, y, z: Z, dir, act: g.act === "echelle" ? "walk" : g.act, moving: m, phase: s + n };
}
export const equipe = (etape) => CH.CREW.filter((c) => (POSTES[etape] && POSTES[etape][c.id]) || (PORTEURS[etape] && PORTEURS[etape].includes(c.id)));

/* ── LA GRUE À TOUR ───────────────────────────────────────────────────────
   Un mât à l'ouest, une flèche de dix-huit cases qui passe par-dessus le toit. Un tour de travail dure quarante-huit secondes : prendre,
   lever, tourner, poser, revenir à vide. La nuit elle est en girouette. Pas de grue pour les finitions : on l'a démontée. */
export const GRUE = { x: LIEU.x - 1.7, y: SUD + 1.7, h: 15.6, fleche: 21, contre: 4.6, T: 48 };
const CHARGES = {
  1: [["benne", [3.2, -1.2], [2.2, 0.6, 0.4]], ["planches", [5.0, -1.6], [12.0, 0.6, 0.3]]],
  2: [["poutre", [5.6, -1.4], [17.0, 1.4, 3.6]], ["benne", [2.0, -1.5], [6.0, 2.0, 3.2]], ["poutre", [5.6, -1.4], [11.2, 0.6, 4.4]]],
  3: [["palette", [2.0, -1.4], [5.6, 2.2, 5.0]], ["arc", [15.0, -1.6], [18.0, 2.0, 6.2]], ["palette", [2.0, -1.4], [11.2, 0.8, 6.6]]],
  4: [["verre", [15.4, -1.4], [18.4, 2.2, 7.4]], ["verre", [16.8, -1.4], [15.6, 2.0, 7.2]]],
};
const lisse = (u) => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); };
export function grueA(etape, s, min) {
  if (!CHARGES[etape]) return null;
  if (!auTravail(min)) return { a: -0.35 + 0.22 * Math.sin(s / 41) + 0.09 * Math.sin(s / 13), r: 5, z: GRUE.h - 2.2, charge: null, balance: 0, nuit: true };
  const L = CHARGES[etape], k = Math.floor(s / GRUE.T), [quoi, de, vers] = L[k % L.length], pre = L[(k + L.length - 1) % L.length][2], t = (s % GRUE.T) / GRUE.T;
  const pol = (x, y) => { const [vx, vy] = versVille(x, y), dx = vx - GRUE.x, dy = vy - GRUE.y; return { a: Math.atan2(dy, dx), r: Math.hypot(dx, dy) }; };
  const A = pol(...pre), B = pol(...de), D = pol(vers[0], vers[1]), haut = Math.max(9.4, vers[2] + 3.4), entre = (p, q, u) => ({ a: p.a + (q.a - p.a) * u, r: p.r + (q.r - p.r) * u });
  let g, z, tient = false;
  if (t < 0.10) { g = A; z = pre[2] + 0.9 + (haut - pre[2] - 0.9) * lisse(t / 0.10); }
  else if (t < 0.28) { g = entre(A, B, lisse((t - 0.10) / 0.18)); z = haut; }
  else if (t < 0.38) { g = B; z = haut + (1.0 - haut) * lisse((t - 0.28) / 0.10); }
  else if (t < 0.44) { g = B; z = 1.0; tient = t > 0.41; }
  else if (t < 0.56) { g = B; z = 1.0 + (haut - 1.0) * lisse((t - 0.44) / 0.12); tient = true; }
  else if (t < 0.80) { g = entre(B, D, lisse((t - 0.56) / 0.24)); z = haut; tient = true; }
  else if (t < 0.94) { g = D; z = haut + (vers[2] + 0.9 - haut) * lisse((t - 0.80) / 0.14); tient = true; }
  else { g = D; z = vers[2] + 0.9; tient = t < 0.97; }
  // la charge traîne derrière la flèche, puis se balance et s'amortit (un pendule de trois secondes)
  const vire = t >= 0.56 && t < 0.80 ? Math.sin(((t - 0.56) / 0.24) * Math.PI) : 0, apres = t >= 0.80 && t < 0.94 ? Math.exp(-(t - 0.80) * 24) : 0;
  return { a: g.a, r: g.r, z, charge: tient ? quoi : null, balance: (vire * -0.5 + apres * Math.sin((t - 0.80) * GRUE.T * 2.1) * 0.5) * Math.sign(D.a - B.a || 1), nuit: false, bouge: t < 0.38 || (t >= 0.44 && t < 0.94) };
}

/* ── LA PELLETEUSE (la fouille) ───────────────────────────────────────────
   Elle creuse au nord, pivote, vide à l'est : quatorze secondes par godet (`enginsArt.pellePose`). Le soir, elle dort bras posé. */
export const PELLE = { x: LIEU.x + 21.6, y: SUD + 0.1, T: 14 };
export function pelleA(etape, s, min) {
  if (etape !== 1) return null;
  return auTravail(min) ? { u: (s % PELLE.T) / PELLE.T, marche: true } : { u: 0.1, marche: false };
}

/* ── LA PALISSADE ─────────────────────────────────────────────────────────
   Des panneaux de deux cases sur les trois côtés qu'on voit, un hublot sur trois, le portail des camions à l'est. */
export function palissade() {
  const L = [], y = SITE.y + SITE.h - 0.35, x1 = SITE.x + SITE.w;
  for (let x = SITE.x, k = 0; x < x1; k++) { if (x === SITE.x + 26) { L.push({ x, y, t: "portail" }); x += 4; continue; } L.push({ x, y, t: k % 3 === 1 ? "hublot" : "plein" }); x += 2; }
  for (let yy = SITE.y; yy < SITE.y + SITE.h - 1; yy += 2) { L.push({ x: SITE.x, y: yy + 2, t: "cote" }); L.push({ x: x1 - 0.07, y: yy + 2, t: "cote" }); }
  return L;
}
export const PALISSADE = palissade();
export const hublotPres = (x, y) => { let b = null, d = 1.5; for (const p of PALISSADE) if (p.t === "hublot") { const e = Math.hypot(p.x + 1 - x, p.y + 0.6 - y); if (e < d) { d = e; b = p; } } return b; };
export const panneauPres = (x, y) => Math.abs(x - (PANNEAU.x + 3)) <= 3.2 && y > PANNEAU.y - 0.4 && y < PANNEAU.y + 2.2;
