/* =============================================================================
   mairieJardin.js — CE QUI VIT DANS LE JARDIN DE L'HÔTEL DE VILLE (2026-12-28) : les carpes, le jet d'eau, les tasses qui fument
   -----------------------------------------------------------------------------
   Le décor est peint par Blender (`tools/blender/hdv_jardin.py`) ; ici, seulement ce qui bouge. Tout se déduit de l'horloge : rien ne voyage sur le réseau. Le plan : `mairie.js` ; le jeu : `mairieJeu.js`.
   ========================================================================== */
import * as M from "./mairie";
const T = 16, TAU = Math.PI * 2, clamp = (v, a, b) => (v < a ? a : v > b ? b : v), doux = (u) => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); }, frac = (v) => v - Math.floor(v), alea = (n) => frac(Math.sin(n * 127.1 + 11.7) * 43758.5453);
/* Les carpes : [corps, taches, taille]. Lentes, et petites au bord d'un bassin de sept mètres. */
const KOI = [["#f08a2c", null, 1], ["#fbf4ea", "#e4572e", 1.12], ["#fbf4ea", "#2c2a30", 0.94], ["#f2b63c", null, 0.86], ["#e4572e", "#fbf4ea", 1.05], ["#fbf4ea", "#f08a2c", 0.9], ["#3a3f4c", "#d8c08a", 1], ["#f08a2c", "#fbf4ea", 0.8]];
/* Où nage la carpe `i` : une ronde ondulée entre la vasque et la margelle. `appel` : { x, y, k } — on a jeté du pain, elles viennent (k de 0 à 1). */
export function nage(i, t, appel) {
  const B = M.JARDIN, sens = i % 3 ? 1 : -1, a = i * 0.83 + sens * t * (0.10 + 0.035 * alea(i + 3)) + 0.5 * Math.sin(t * 0.13 + i), r = 2.55 + 0.75 * Math.sin(t * 0.21 + i * 1.7) + 0.25 * Math.sin(t * 0.53 + i); let x = B.x + r * Math.cos(a), y = B.y + r * Math.sin(a);
  if (appel && appel.k > 0) { const b = i * TAU / KOI.length + t * 0.5, q = 0.42 + 0.22 * Math.sin(t * 2.3 + i * 2), k = doux(appel.k * 1.6 - i * 0.075); x += (appel.x + q * Math.cos(b) - x) * k; y += (appel.y + q * 0.8 * Math.sin(b) - y) * k; }
  return [x, y];
}
export function carpes(ctx, now, nk, appel) {
  const t = now / 1000; ctx.save(); ctx.beginPath(); ctx.ellipse(M.JARDIN.x * T, (M.JARDIN.y - 0.3) * T, (M.EAU.r - 0.12) * T, (M.EAU.r - 0.12) * T, 0, 0, TAU); ctx.clip();
  KOI.forEach(([c, tache, k], i) => { const [x, y] = nage(i, t, appel), [x1, y1] = nage(i, t + 0.12, appel), a = Math.atan2(y1 - y, x1 - x), L = 5.6 * k, w = Math.sin(t * (appel && appel.k > 0.2 ? 9 : 4.6) + i * 2); ctx.save(); ctx.translate(x * T, (y - 0.3) * T); ctx.rotate(a);
    ctx.fillStyle = "rgba(6,40,48,.28)"; ctx.beginPath(); ctx.ellipse(1, 2.2, L * 0.9, L * 0.3, 0, 0, TAU); ctx.fill(); ctx.globalAlpha = 0.90 - 0.30 * nk;
    const corps = () => { ctx.beginPath(); ctx.moveTo(L, 0); ctx.bezierCurveTo(L * 0.7, -L * 0.36, -L * 0.2, -L * 0.34, -L * 0.8, w * 0.5); ctx.bezierCurveTo(-L * 0.2, L * 0.34, L * 0.7, L * 0.36, L, 0); }; ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(-L * 0.7, w * 0.4); ctx.quadraticCurveTo(-L * 1.2, w * 1.4 - 1.5, -L * 1.5, w * 1.8 - 2); ctx.quadraticCurveTo(-L * 1.15, w * 1.2, -L * 1.5, w * 1.8 + 2); ctx.quadraticCurveTo(-L * 1.2, w * 1.4 + 1.5, -L * 0.7, w * 0.4); ctx.fill(); for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(L * 0.35, s * L * 0.2); ctx.lineTo(-L * 0.05, s * (L * 0.52 + 0.4 * w * s)); ctx.lineTo(L * 0.05, s * L * 0.2); ctx.fill(); }
    corps(); ctx.fill(); if (tache) { ctx.save(); corps(); ctx.clip(); ctx.fillStyle = tache; for (const [u, v, r] of [[0.45, -0.06, 0.22], [-0.05, 0.10, 0.20], [-0.45, -0.04, 0.13]]) { ctx.beginPath(); ctx.ellipse(u * L, v * L, r * L * 1.2, r * L, i, 0, TAU); ctx.fill(); } ctx.restore(); } ctx.fillStyle = "rgba(255,255,255,.28)"; ctx.fillRect(-L * 0.3, -L * 0.1, L * 0.9, 0.5); ctx.restore(); });
  ctx.restore();
}
/* L'eau qui retombe : du jet, de la petite vasque dans la grande, de la grande dans le bassin ; et les ronds qu'elle y fait. */
export function ronds(ctx, now, nk, appel) {
  const t = now / 1000, cx = M.JARDIN.x * T, cy = (M.JARDIN.y - 0.3) * T; ctx.save(); ctx.lineWidth = 0.6;
  for (let i = 0; i < 6; i++) { const u = frac(t / 2.6 + i / 6), r = (1.3 + 2.6 * u) * T; ctx.strokeStyle = `rgba(235,255,255,${(0.34 * (1 - u) * (1 - 0.45 * nk)).toFixed(3)})`; ctx.beginPath(); ctx.arc(cx, cy, r, 0, TAU); ctx.stroke(); }
  if (appel && appel.k > 0.05) for (let i = 0; i < 4; i++) { const u = frac(t / 1.1 + i / 4), a = i * 1.7; ctx.strokeStyle = `rgba(245,255,255,${(0.5 * (1 - u) * appel.k).toFixed(3)})`; ctx.beginPath(); ctx.arc((appel.x + 0.35 * Math.cos(a)) * T, (appel.y - 0.3 + 0.3 * Math.sin(a)) * T, 1 + 7 * u, 0, TAU); ctx.stroke(); }
  ctx.restore();
}
export function jet(ctx, now, nk) {
  const t = now / 1000, X = M.JARDIN.x, Y = M.JARDIN.y, c = nk > 0.5 ? "190,240,255" : "255,255,255"; ctx.save(); ctx.lineCap = "round";
  const chute = (n, r0, z0, r1, z1, h, d, l, al) => { for (let i = 0; i < n; i++) { const a = i * TAU / n + 0.2, k = alea(i * 7 + n); for (let j = 0; j < 2; j++) { const u = frac(t / d + k + j / 2), f = (v) => { const r = r0 + (r1 - r0) * v, z = z0 + (z1 - z0) * v * v + h * 4 * v * (1 - v); return [(X + r * Math.cos(a)) * T, (Y + r * Math.sin(a) - z) * T]; }, [x, y] = f(u), [x1, y1] = f(Math.max(0, u - 0.10)); ctx.strokeStyle = `rgba(${c},${(al * (0.5 + 0.5 * alea(i + j * 13))).toFixed(3)})`; ctx.lineWidth = l; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x, y); ctx.stroke(); } } };
  chute(10, 0.03, 2.55, 0.5, 2.34, 0.62, 0.95, 0.7, 0.85); chute(18, 0.62, 2.30, 0.92, 1.56, 0.02, 0.62, 0.6, 0.7); chute(34, 1.28, 1.54, 1.72, 0.32, 0.03, 0.85, 0.6, 0.6); ctx.restore();
}
/* Les mêmes, pour la vue en 3D (`mairieYeux.js`) : la surface du bassin, vue d'aplomb, sur une toile ; et chaque goutte, du haut de son trait à son bas, en cases. */
let BA = null, baT = 0;
export function bassin(now, nk, appel) {
  if (!BA) { BA = document.createElement("canvas"); BA.width = BA.height = 512; } if (now - baT < 30) return [BA, baT]; baT = now; const g = BA.getContext("2d"), k = 512 / (2 * M.EAU.r * T); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 512, 512); g.setTransform(k, 0, 0, k, -(M.JARDIN.x - M.EAU.r) * T * k, -(M.JARDIN.y - 0.3 - M.EAU.r) * T * k); carpes(g, now, nk, appel); ronds(g, now, nk, appel); return [BA, baT];
}
export function gouttes(now) {
  const t = now / 1000, L = []; for (const [n, r0, z0, r1, z1, h, d, l] of [[10, 0.03, 2.55, 0.5, 2.34, 0.62, 0.95, 0.020], [18, 0.62, 2.30, 0.92, 1.56, 0.02, 0.62, 0.014], [34, 1.28, 1.54, 1.72, 0.32, 0.03, 0.85, 0.014]]) for (let i = 0; i < n; i++) { const a = i * TAU / n + 0.2, q = alea(i * 7 + n); for (let j = 0; j < 3; j++) { const u = frac(t / d + q + j / 3), f = (v) => { const r = r0 + (r1 - r0) * v; return [M.JARDIN.x + r * Math.cos(a), M.JARDIN.y + r * Math.sin(a), z0 + (z1 - z0) * v * v + h * 4 * v * (1 - v)]; }; L.push([f(Math.max(0, u - 0.13)), f(u), l]); } }
  return L;
}
/* La tasse que Ninon a apportée : elle fume au bord de la table. */
export function tasse(ctx, now, x, y, age) {
  const t = now / 1000, a = clamp(age / 0.4, 0, 1), X = x * T, Y = (y - 0.82) * T; ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = "#fbf6ea"; ctx.beginPath(); ctx.ellipse(X, Y, 2.3, 1.3, 0, 0, TAU); ctx.fill(); ctx.fillRect(X - 1.4, Y - 2.2, 2.8, 2.2); ctx.fillStyle = "#6b3f22"; ctx.beginPath(); ctx.ellipse(X, Y - 2.2, 1.4, 0.7, 0, 0, TAU); ctx.fill();
  for (let i = 0; i < 3; i++) { const u = frac(t / 2.4 + i / 3); ctx.fillStyle = `rgba(255,255,255,${(0.42 * Math.sin(Math.PI * u) * a).toFixed(3)})`; ctx.beginPath(); ctx.arc(X + 1.1 * Math.sin(t * 1.4 + i * 2 + u * 3), Y - 3 - 7 * u, 0.6 + 0.9 * u, 0, TAU); ctx.fill(); } ctx.restore();
}
/* Le colimaçon de fonte : où l'on est après la part `u` de la montée. Rend [x, y, z, le côté où l'on regarde]. ⚠️ Les mêmes tours que `vis` (hdv_jardin.py). */
export function surVis(u) {
  const V = M.VIS, Z = M.Z.etage, d = 0.10, bas = M.VIS.bas, haut = [V.haut[0], V.haut[1] - M.ETAGE], pt = (v) => { const a = Math.PI + TAU * 1.5 * v, r = 0.86; return [V.x + r * Math.cos(a), V.y - r * Math.sin(a), Z * v]; }, L = (p, q, k) => p.map((c, i) => c + (q[i] - c) * k);
  const f = (w) => (w < d ? L([...bas, 0], pt(0), w / d) : w > 1 - d ? L(pt(1), [...haut, Z], (w - 1 + d) / d) : pt((w - d) / (1 - 2 * d))); const p = f(clamp(u, 0, 1)), q = f(clamp(u + 0.01, 0, 1)), dx = q[0] - p[0], dy = q[1] - p[1]; return [...p, Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 3 : 2) : dy > 0 ? 0 : 1];
}
