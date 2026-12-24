/* =============================================================================
   bainsPalets.js — LE JEU DE PALETS DES PAQUEBOTS, SUR LA TERRASSE : LES RÈGLES (2026-12-24). Pur : ni image, ni son.
   -----------------------------------------------------------------------------
   Quatre palets chacun, poussés à la queue depuis la ligne ; ils s'arrêtent dans le triangle (10, 8, 7) ou au-delà (moins 10), et se chassent les uns les autres. On
   compte à la fin : un palet délogé perd ses points. Seul, contre son record ; à deux, chacun son tour.
   ⚠️ DÉTERMINISTE : pas fixe, et rien que + - × / et la racine (un sinus peut différer d'un navigateur à l'autre). Chaque tir voyage avec la place des palets AVANT lui, au
   centième : qui a perdu un message, ou arrive en route, retombe juste.
   ========================================================================== */
import { PALETS as A } from "./bainsEtages.mjs";
export const NB = 4, RAYON = 0.21, PAS = 1 / 120, FREIN = 2.6, FORCE = { min: 2.6, max: 7.4 }, LIGNE = A.x + 1.7, DEPART = A.x + 1.46, JOUEUR = A.x + 0.55, ANGLE = 0.16, MILIEU = A.y + A.h / 2;
export const X = [4.9, 3.5, 2.2, 0.9].map((q) => A.x + A.w - q), demi = A.h / 2 - 0.12;
export const bord = (x) => demi * (x - X[0]) / (X[2] - X[0]);
/* Les cases peintes : leur valeur et où l'écrire. */
export const CASES = [[10, X[1] - 0.40, 0], [8, (X[1] + X[2]) / 2 + 0.06, -0.33], [8, (X[1] + X[2]) / 2 + 0.06, 0.33], [7, (X[2] + X[3]) / 2, -0.40], [7, (X[2] + X[3]) / 2, 0.40], [-10, X[3] + 0.45, 0]];
export function vaut(p) { if (p.hors) return 0; const d = Math.abs(p.y - MILIEU); return p.x >= X[3] ? -10 : p.x >= X[2] ? (d <= demi ? 7 : 0) : p.x >= X[1] ? (d <= bord(p.x) ? 8 : 0) : p.x >= X[0] ? (d <= bord(p.x) + 0.05 ? 10 : 0) : 0; }
export const total = (L, c) => L.reduce((s, p) => s + (p.c === c ? vaut(p) : 0), 0);
export const bouge = (L) => L.some((p) => p.vx || p.vy);
const r2 = (v) => Math.round(v * 100) / 100;
/* La place des palets, en entiers (x, y, camp) ; et l'inverse. Les sortis ne voyagent pas : ils ne valent plus rien. */
export const emballer = (L) => L.filter((p) => !p.hors).flatMap((p) => [Math.round(p.x * 100), Math.round(p.y * 100), p.c]);
export function deballer(t) { const L = []; if (!Array.isArray(t)) return L; for (let i = 0; i + 2 < t.length && L.length < NB * 2; i += 3) if ([t[i], t[i + 1]].every(Number.isFinite)) L.push({ x: t[i] / 100, y: t[i + 1] / 100, c: t[i + 2] ? 1 : 0, vx: 0, vy: 0 }); return L; }
/* Un tir : `y` (la place sur la ligne), `v` (la vitesse), `a` (la pente : -ANGLE à ANGLE), `c` (le camp). */
export function tirer(L, y, v, a, c) { const q = Math.sqrt(1 + a * a); L.push({ x: DEPART, y: r2(y), vx: v / q, vy: v * a / q, c }); return L; }
/* Un pas de temps. Rend les chocs : [{ x, y, k }]. */
export function pas(L) {
  const o = []; for (const p of L) { if (!p.vx && !p.vy) continue; const v = Math.sqrt(p.vx * p.vx + p.vy * p.vy), w = v - FREIN * PAS; if (w <= 0) { p.vx = p.vy = 0; continue; } p.vx *= w / v; p.vy *= w / v; p.x += p.vx * PAS; p.y += p.vy * PAS; if (!p.hors && (p.x > A.x + A.w + 0.02 || p.y < A.y - 0.02 || p.y > A.y + A.h + 0.02 || p.x < A.x - 0.02)) p.hors = true; }
  for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) { const a = L[i], b = L[j]; if (a.hors || b.hors) continue; const dx = b.x - a.x, dy = b.y - a.y, d2 = dx * dx + dy * dy, D = 2 * RAYON; if (d2 >= D * D || d2 === 0) continue; const d = Math.sqrt(d2), nx = dx / d, ny = dy / d, m = (D - d) / 2; a.x -= nx * m; a.y -= ny * m; b.x += nx * m; b.y += ny * m; const vn = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny; if (vn <= 0) continue; const k = vn * 0.96; a.vx -= k * nx; a.vy -= k * ny; b.vx += k * nx; b.vy += k * ny; o.push({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, k: vn }); }
  return o;
}
/* La force : l'aiguille monte et redescend tant qu'on tient (0 à 1). */
export const jauge = (t) => { const u = (t / 1.15) % 2; return u < 1 ? u : 2 - u; }, force = (u) => FORCE.min + (FORCE.max - FORCE.min) * u;
/* À deux : l'aîné (celui qui a ouvert la partie) joue tant qu'il n'a pas plus tiré que l'autre. */
export const tour = (nA, nB) => (nA <= nB ? 0 : 1);
