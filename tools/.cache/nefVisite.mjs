/* =============================================================================
   nefVisite.js — LES GENS DE LA CATHÉDRALE, ET LA VISITE DE SŒUR MARTHE (2026-12-25)
   -----------------------------------------------------------------------------
   Demandé par Guillaume : « pareil pour la visite de l'église par une sœur » (une religieuse ; les sept sœurs de la quête sont sur les portraits).
   Pur : où marche la guide et où sont les habitués se DÉDUIT de l'heure, chez chacun ; seule l'étape voyage (l'arbitre est celui de la piscine, `bainsVisite.js`).
   Les phrases sont dans `fermeStrings.js` (`nef.visite`), le jeu dans `nefJeu.js`.
   ========================================================================== */
import * as V from "./bainsVisite.mjs";
import * as N from "./nef.mjs";
export const APPEL = V.APPEL, PATIENCE = V.PATIENCE, MAX = V.MAX, ALLURE = 4.2, duree = V.duree, phrases = V.phrases, tire = V.tire;   // elle marche un peu moins vite que l'hôtesse de la piscine
/* Sa place, près de l'entrée ; les étapes : `p` où elle s'arrête, `dir` où elle regarde (0 vers nous, 1 le mur du fond, 2 l'ouest, 3 l'est), `voir` ce que la caméra montre ([x, y, demi-hauteur], déjà projeté). */
export const SEUIL = [8.3, 45.6];
/* 2026-12-25 — `vu` : ce qu'elle montre, en vrai ([x, y, hauteur]), pour qui la suit par ses propres yeux (V) ; `p3` : où il se met alors, si la place d'habitude est sous ce qu'il faut voir (l'orgue avance au-dessus du bas-côté). */
export const ETAPES = [
  /* 2026-12-25 — dans l'ordre où l'on avance depuis le grand portail : l'eau du baptême à l'entrée, le labyrinthe, le bas-côté, l'orgue, la nef, puis la rose à la croisée.
     Devant l'orgue et la rose, on se tient près du mur : ce qui est haut et ceux qui écoutent tiennent alors dans la même image, même sur un écran d'iPad. */
  { id: "fonts", vu: [6, 33.9, 1], p: [8.7, 34.5], dir: 2, voir: [7.6, 30] }, { id: "laby", vu: [15, 42, 0.4], p: [21.7, 42.1], dir: 2, voir: [16, 40] }, { id: "vitraux", vu: [18, 31.5, 6], p: [18.0, 33.8], dir: 1, voir: [18, 28] }, { id: "portraits", vu: [30, 31.5, 2.2], p: [30.0, 33.6], dir: 1, voir: [30, 28.5] },
  { id: "orgue", p3: [31.5, 42], vu: [36, 37, 15], p: [36.0, 36.5], dir: 1, voir: [36, 23, 7] }, { id: "nef", vu: [3, 42, 11], p: [43.8, 42.1], dir: 2, voir: [36, 23, 6] }, { id: "rose", vu: [50.5, 28, 19], p: [50.5, 38.5], dir: 1, voir: [50.5, 9, 6.2] }, { id: "horloge", vu: [50.5, 28, 5.6], p: [50.5, 32.0], dir: 1, voir: [50.5, 23.5, 6] },
  { id: "choeur", vu: [68.2, 42, 3], p: [61.4, 42.0], dir: 3, voir: [65, 38] }, { id: "cierges", vu: [46.7, 32.2, 1.3], p: [48.2, 34.6], dir: 1, voir: [48, 32] },
];
/* 2026-12-26 — un jour de concert, l'estrade tient la croisée : pour la rose, elle s'arrête une case plus près du mur. */
const ROSE_CONCERT = [50.5, 37.0], placeDe = (i) => (N.estradePosee() && ETAPES[i].id === "rose" ? ROSE_CONCERT : ETAPES[i].p);
export const FIN = ETAPES.length, etapeNo = (id) => ETAPES.findIndex((e) => e.id === id), arret = (i) => (i < 0 || i >= FIN ? SEUIL : placeDe(i));
export const arbitrer = (v, q, id, ici) => V.arbitrer(v, q, id, ici, FIN), lireVisite = (q) => V.lireVisite(q, FIN), vivante = (v, ici) => V.vivante(v, ici, FIN);
const AUTOUR = { 0: [[-1.4, 1.0], [1.4, 1.1], [0, 1.8], [-2.5, 1.7], [2.5, 1.8], [-1.2, 2.5]], 1: [[-1.3, 1.0], [1.3, 1.1], [0, 1.7], [-2.4, 1.5], [2.4, 1.6], [-1.1, 2.4]], 2: [[1.6, -0.5], [1.5, 0.6], [2.8, 0.0], [2.9, -0.6], [2.8, 0.6], [4.1, 0]], 3: [[-1.6, -0.6], [-1.5, 0.7], [-2.8, 0], [-3.0, -0.8], [-2.9, 0.9], [-4.1, 0.1]] };
/* Pour qui la suit par ses propres yeux : un peu en retrait et de côté, elle à gauche ou à droite de ce qu'elle montre, jamais devant. */
export function place3(i, r) {
  const e = { ...ETAPES[i], p: placeDe(i) }; if (e.p3) return [e.p3[0] - 0.9 * r, e.p3[1]]; const l = Math.hypot(e.vu[0] - e.p[0], e.vu[1] - e.p[1]) || 1, ux = (e.vu[0] - e.p[0]) / l, uy = (e.vu[1] - e.p[1]) / l;
  /* ⚠️ une place libre ne suffit pas : à deux, le second se tenait derrière un pilier. Il faut que rien n'arrête le regard, ni vers elle, ni vers ce qu'elle montre (jusqu'à une case et demie : l'objet lui-même tient de la place). */
  const voit = (x, y, X, Y, reste) => { const d = Math.hypot(X - x, Y - y), n = Math.ceil(d / 0.3); for (let q = 1; q < n; q++) { const u = q / n; if (d * (1 - u) < reste) break; if (!N.voir(x + (X - x) * u, y + (Y - y) * u)) return false; } return true; };
  for (const k of [1, 0.8, 1.3, 0.6]) for (const [s, c] of r % 2 ? [[-1, 1.25], [1, 2.3], [-1, 2.3], [0.2, 1.25]] : [[1, 1.25], [-1, 1.25], [1, 2.3], [0.2, 1.25]]) { const a = (2 + 0.45 * r) * k, x = e.p[0] - ux * a - uy * c * s, y = e.p[1] - uy * a + ux * c * s; if (N.libre(x, y) && voit(x, y, e.p[0], e.p[1], 0.4) && voit(x, y, e.vu[0], e.vu[1], 1.5)) return [x, y]; } return place(i, r);
}
export function place(i, r) { const e = { ...ETAPES[i], p: placeDe(i) }, o = AUTOUR[e.dir][r % MAX]; for (const k of [1, 0.8, 0.6, 0.45, 0.3]) { const x = e.p[0] + o[0] * k, y = e.p[1] + o[1] * k; if (N.libre(x, y)) return [x, y]; } return e.p; }

/* ── LE CHEMIN ── de proche en proche sur une grille d'une demi-case, puis tendu : on ne marche pas en escalier. */
const G = 0.5, GW = N.W / G, GH = Math.ceil(N.H / G); let LIB = null;
let VU = 0; const frais = () => { if (VU !== N.chantier()) { VU = N.chantier(); LIB = null; MEMO.clear(); BOUCLE.clear(); } };      // l'estrade posée ou ôtée : tous les chemins se refont
const grille = () => { frais(); if (LIB) return LIB; LIB = new Uint8Array(GW * GH); for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) LIB[j * GW + i] = N.libre((i + 0.5) * G, (j + 0.5) * G) ? 1 : 0; return LIB; };
const droit = (p, q) => { const d = Math.hypot(q[0] - p[0], q[1] - p[1]), m = Math.ceil(d / 0.04); for (let i = 1; i < m; i++) if (!N.libre(p[0] + (q[0] - p[0]) * i / m, p[1] + (q[1] - p[1]) * i / m)) return false; return true; };
export function chemin(x, y, bx, by) {
  if (droit([x, y], [bx, by])) return [[x, y], [bx, by]]; const L = grille(), pres = (px, py) => { let m = -1, d = 9; const ci = Math.floor(px / G), cj = Math.floor(py / G); for (let j = Math.max(0, cj - 5); j <= Math.min(GH - 1, cj + 5); j++) for (let i = Math.max(0, ci - 5); i <= Math.min(GW - 1, ci + 5); i++) if (L[j * GW + i]) { const q = Math.hypot((i + 0.5) * G - px, (j + 0.5) * G - py); if (q < d) { d = q; m = j * GW + i; } } return m; };
  const a = pres(x, y), b = pres(bx, by); if (a < 0 || b < 0) return [[x, y], [bx, by]]; const av = new Int32Array(GW * GH).fill(-1), F = [a]; av[a] = a;
  for (let k = 0; k < F.length && av[b] < 0; k++) { const c = F[k], i = c % GW, j = (c - i) / GW; for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]]) { const e = c + di + dj * GW; if (i + di < 0 || i + di >= GW || j + dj < 0 || j + dj >= GH || av[e] >= 0 || !L[e]) continue; if (di && dj && (!L[c + di] || !L[c + dj * GW])) continue; av[e] = c; F.push(e); } }
  if (av[b] < 0) return [[x, y], [bx, by]]; const P = []; for (let c = b; ; c = av[c]) { P.push([(c % GW + 0.5) * G, (Math.floor(c / GW) + 0.5) * G]); if (c === a) break; } P.reverse(); P[0] = [x, y]; P[P.length - 1] = [bx, by];
  const R = [P[0]]; for (let i = 0; i < P.length - 1;) { let j = Math.min(P.length - 1, i + 60); while (j > i + 1 && !droit(P[i], P[j])) j--; R.push(P[j]); i = j; } return R;
}
export const suite = (P) => { const L = []; let d = 0; for (let i = 1; i < P.length; i++) { const l = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); if (l > 1e-6) { L.push({ a: P[i - 1], b: P[i], d0: d, l }); d += l; } } return { L, d }; };
export const sur = (T, d) => { const g = T.L.find((q) => d < q.d0 + q.l) || T.L[T.L.length - 1], k = Math.min(1, (d - g.d0) / g.l), dx = g.b[0] - g.a[0], dy = g.b[1] - g.a[1]; return { x: g.a[0] + dx * k, y: g.a[1] + dy * k, dir: Math.abs(dx) > Math.abs(dy) * 0.8 ? (dx > 0 ? 3 : 2) : dy > 0 ? 0 : 1, moving: true }; };
const MEMO = new Map(); export const leg = (de, i) => { frais(); const c = de + ">" + i; if (!MEMO.has(c)) { const a = arret(de), b = arret(i), T = suite(chemin(a[0], a[1], b[0], b[1])); T.T = T.d / ALLURE; MEMO.set(c, T); } return MEMO.get(c); };
/* Où elle est, `t` secondes après avoir quitté l'arrêt `de` pour l'arrêt `i`. */
export function guideA(de, i, t) { const fin = () => { const [x, y] = arret(i); return { x, y, dir: i < 0 || i >= FIN ? 0 : ETAPES[i].dir, moving: false, la: true }; }; if (i < 0) return fin(); const T = leg(de, i); if (t >= T.T || !T.L.length) return fin(); return { ...sur(T, Math.max(0, t) * ALLURE), la: false }; }

/* ── LES HABITUÉS ── `s` : la seconde réelle, la même chez tous. Ils ne prennent la place de personne : leur chaise se libère si un joueur la veut (`nefJeu.js`). */
export const GENS = [
  { id: "eulalie", g: "f", o: 3, x: 49.35, y: 33.5, dir: 2, vie: "eulalie", v: 1.2 }, { id: "theodore", g: "m", o: 5, tour: "balai", v: 1.0 }, { id: "priere", g: "f", o: 1, siege: 34, vie: "priere", v: 1.5 }, { id: "dort", g: "m", o: 2, siege: 9 }, { id: "touriste", g: "m", o: 7, tour: "vitraux", v: 1.5 },
];
/* Le balai du sacristain, et le visiteur qui cherche quelque chose dans les vitraux (le petit chien : `VITRAIL_CHIEN`). [x, y, secondes d'arrêt, où il regarde, son geste, par où l'on y arrive et en repart (un rang de chaises)] */
/* 2026-12-26 — UN PEU DE VIE (`nefVie.js`, `AJOUTS.nefVie`) : Eulalie va de ses cierges à la Vierge, et s'agenouille un instant devant l'autel en revenant ; celle qui prie quitte sa chaise, sort, revient ; sœur Marthe fait sa ronde.
   ⚠️ Le bénitier se prend par l'ouest de la pile (x < 7,5) : derrière elle, sœur Marthe disparaissait dix secondes.
   Gestes : "genou" la génuflexion, "prie" les mains jointes, "range" les deux mains à l'ouvrage, "siege" sur sa chaise, "dehors" passée la porte. */
export const FLEXION = 3.8;
export const TOURS = {
  balai: [[12, 50.2, 6, 3], [25.5, 50.2, 5, 2], [39, 50.2, 6, 3], [48, 47.6, 5, 0], [39, 50.2, 0, 2], [25.5, 50.2, 0, 2]], vitraux: [[12, 33.6, 9, 1], [24, 33.6, 12, 1], [30.9, 33.9, 7, 1], [41.2, 33.6, 9, 1], [24, 33.9, 6, 1]],
  eulalie: [[49.35, 33.5, 62, 2, "cierge"], [54.4, 31.5, 34, 1, "prie"], [56.4, 41.2, FLEXION, 3, "genou"]],
  priere: [[N.CHAISES[34].x, N.CHAISES[34].y, 170, 3, "siege", [N.CHAISES[34].x + 0.8, N.CHAISES[34].y]], [32.6, 42.0, FLEXION, 3, "genou"], [N.PORTE.x - 0.6, N.PORTE.y + 0.3, 48, 3, "dehors"], [7.2, 34.9, 3, 2, "range"], [28.6, 42.0, FLEXION, 3, "genou"]],
  /* 2026-12-28 : un œil sur la grille de la crypte, au bout du bas-côté. Sans ce détour elle ne la voyait JAMAIS (mesuré sur une heure de ronde), et la forcer « si elle ne regarde pas » ne demandait rien. */
  marthe: [[8.3, 45.6, 124, 0], [7.4, 34.4, 10, 2, "range"], [22.7, 42.0, FLEXION, 3, "genou"], [23.2, 46.9, 9, 3, "range"], [45.6, 33.5, 9, 1]],
};
const BOUCLE = new Map();
function boucle(nom, v) { frais(); if (BOUCLE.has(nom)) return BOUCLE.get(nom); let T = 0; const P = TOURS[nom], S = P.map((p, i) => { const q = P[(i + 1) % P.length], a = p[5] || p, z = q[5] || q, C = chemin(a[0], a[1], z[0], z[1]), c = suite([...(p[5] ? [[p[0], p[1]]] : []), ...C, ...(q[5] ? [[q[0], q[1]]] : [])]), r = { p, c, a: T, b: T + p[2], f: T + p[2] + c.d / v }; T = r.f; return r; }); const o = { S, T }; BOUCLE.set(nom, o); return o; }
/* `vie` : ils vont et viennent ; sinon, comme avant, chacun à sa place. Rend aussi `geste`, `gt` (depuis combien de secondes) et `a` (de 0 à 1 dans l'embrasure du portail). */
export function gensA(e, s, vie = false) {
  const nom = (vie && e.vie) || e.tour; if (!nom) { if (e.siege != null) { const c = N.CHAISES[e.siege]; return { x: c.x, y: c.y, dir: 3, siege: e.siege, moving: false }; } return { x: e.x, y: e.y, dir: e.dir, moving: false }; }
  const { S, T } = boucle(nom, e.v), u = ((s % T) + T) % T, i = Math.max(0, S.findIndex((q) => u < q.f)), g = S[i]; if (u < g.b || !g.c.L.length) { const p = g.p, r = { x: p[0], y: p[1], dir: p[3], moving: false, arret: true, geste: p[4] || "", gt: u - g.a, reste: g.b - u }; if (p[4] === "siege") r.siege = e.siege; if (p[4] === "dehors") { r.dehors = true; r.a = 0; } return r; }
  const d = (u - g.b) * e.v, r = sur(g.c, d); if (g.p[4] === "dehors") r.a = Math.min(1, d / 1.2); else if (S[(i + 1) % S.length].p[4] === "dehors") r.a = Math.min(1, (g.c.d - d) / 1.2); return r;
}
/* Qui est là à cette minute du jeu : la nuit, l'église reste ouverte et presque vide (Eulalie y reste tard). */
export const gensLa = (min) => (min >= 450 && min < 1230 ? GENS : min >= 1230 && min < 1380 ? GENS.filter((e) => e.id === "eulalie" || e.id === "dort") : []);
/* L'ORGANISTE, maître Aurélien, répète le matin et en fin d'après-midi, un programme différent à chaque fois (Guillaume, 2026-12-25 : sa liste de Bach « jouée parfois dans
   l'église », La Marseillaise « ça tourne »). Dix séances, donc cinq jours, avant de réentendre la même ; tout le cahier y passe.
   ⚠️ Une minute du jeu dure 0,8 seconde (`secMin`) : une séance ne se mesure pas en heures du village. Il commence à l'heure dite et joue son programme JUSQU'AU BOUT ; le plus
   long (l'Adagio de la première sonate, six minutes) est un soir : il finit bien avant l'aube, sans mordre sur la séance d'après (`verify-nef`).
   Tout se déduit de l'heure et du jour : chacun l'entend chez soi au même endroit du même morceau, sans un message. */
export const REPETE = [570, 1005], PAUSE = 8;
export const PROGRAMMES = [["canon", "bwv578"], ["bwv525b"], ["rouget", "bwv577"], ["bwv526a"], ["bwv565", "bwv525a"], ["bwv526b", "rouget"], ["bwv582", "bwv846", "anh114"], ["bwv525c"], ["bwv849"], ["bwv526c"]];
/* `duree(id)` en secondes. Rend { no : le numéro de ce morceau-là, ce jour-là ; id ; s : les secondes depuis qu'il l'a commencé, la pause d'après comprise } ou null. */
/* `limite` (2026-12-26) : la minute où l'orgue doit s'être tu, un jour de concert (`REPOS`, concert.js). Il ne commence pas ce qu'il ne pourrait pas finir : jamais une pièce coupée. Son programme ne se décale pas, tout le cahier passe encore (`verify-concert`). */
export function organisteA(min, jour, secMin, duree, limite = Infinity) {
  for (let i = REPETE.length - 1; i >= 0; i--) if (min >= REPETE[i]) { if (REPETE[i] >= limite) return null; const n = jour * REPETE.length + i, L = PROGRAMMES[((n % PROGRAMMES.length) + PROGRAMMES.length) % PROGRAMMES.length]; let s = (min - REPETE[i]) * secMin, reste = (limite - REPETE[i]) * secMin; for (let k = 0; k < L.length; k++) { const d = duree(L[k]) + (k < L.length - 1 ? PAUSE : 2); if (duree(L[k]) > reste) return null; reste -= d; if (s < d) return { no: n * 10 + k, id: L[k], s }; s -= d; } return null; }
  return null;
}
/* LA PIÈCE QU'ON LUI DEMANDE (Guillaume, 2026-12-25 : « on doit pouvoir demander au maître de chapelle de changer de pièce »). L'hôte tranche : une pièce de son cahier, et pas deux demandes en cinq secondes
   (deux amis qui cliquent ensemble : la première compte). Il n'envoie qu'un nom de pièce ; chacun la date à la réception. `horloge` : celle de l'hôte, en ms, qui ne voyage pas. Rend { id, t } ou null. */
export const TOURNE = 2.6, demanderPiece = (v, id, horloge) => (!PROGRAMMES.flat().includes(id) || (v && horloge - v.t < 5000) ? null : { id, t: horloge });
/* Où il en est : { id, s : les secondes jouées (négatives pendant qu'il tourne ses pages) }, ou null quand elle est finie. `depuis` en secondes. */
export const demandee = (v, depuis, duree) => (v && depuis < TOURNE + duree(v.id) + 2 ? { no: "d" + v.id + v.n, id: v.id, s: depuis - TOURNE } : null);
export const VITRAIL_CHIEN = 3;
