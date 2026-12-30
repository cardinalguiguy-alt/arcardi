/* =============================================================================
   garfieldArt.js — LA MAISON GARFIELD : CE QUI SE PEINT (2026-12-30)
   -----------------------------------------------------------------------------
   Les images viennent de Blender (`tools/blender/garfield.py`, `tools/build-garfield.py`) et se chargent comme celles de la mairie (`nefArt.js`, préfixe `ga-`). Ici, ce qui bouge : le volant, l'article qui voyage sur la tringle, le rideau de velours, les reflets, le mannequin de la vitrine, Bobine le chat.
   ⚠️ LE RIDEAU N'EST PAS REDESSINÉ : ses deux moitiés sont l'image du fond, serrée vers les bords ; le velours est donc le même, ouvert ou fermé.
   ⚠️ LES GLACES SONT VRAIES : Blender n'y a mis que la salle vide, le jeu y peint les gens, retournés (`refletDe`, garfield.js).
   ========================================================================== */
import * as A from "./nefArt";
import * as M from "./garfield";
const T = 16, TAU = Math.PI * 2, clamp = (v, a, b) => (v < a ? a : v > b ? b : v), frac = (v) => v - Math.floor(v), alea = (n) => frac(Math.sin(n * 127.1 + 11.7) * 43758.5453), doux = (u) => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); };
export const TABLE = A.DU_GARFIELD;
export const charger = (zm, nk, vue, tout) => { if (tout) { const la = A.charger(zm, nk, vue, TABLE, true); return la < 1 ? la : A.charger(zm, nk, vue, TABLE); } return A.charger(zm, nk, vue, TABLE); };
export const prechauffer = (nk, zoom) => A.prechauffer(nk, zoom, TABLE);
/* Le fond, puis le bout des deux murs de côté : Blender y laisse des taches, sous l'arrière-plan des murs coupés. */
export const fond = (ctx, zm, nk) => { A.piece(ctx, "ga-fond", zm, nk); const c = [81, 56, 42].map((v, i) => Math.round(v + ([50, 33, 23][i] - v) * nk)); ctx.fillStyle = `rgb(${c.join()})`; for (const x of [1.6875, 22]) ctx.fillRect(x * T, 0, 0.3125 * T, 5.6875 * T); };
/* `tri` : la ligne où l'objet touche le sol ; 0 : le jeu le pose lui-même. */
export function debout(D, ctx, zm, nk) { for (const [n, c] of Object.entries(TABLE)) if (c.tri > 0) D.push({ y: c.tri, fn: () => A.piece(ctx, n, zm, nk) }); }
const cale = (v, zm) => Math.round(v * T * zm) / (T * zm);      // au pixel d'écran : sinon l'image se lisse et bave
/* Un article à son crochet, en (x, y − z). */
export const article = (ctx, zm, nk, id, x, yz) => A.piece(ctx, "ga-v_" + id, zm, nk, cale(x - 12, zm), cale(yz - 8, zm));
/* Le volant de laiton : six images pour un sixième de tour (il a six rayons), et la poignée par-dessus. */
export function volant(ctx, zm, nk, a) {
  const k = ((Math.floor(frac(a / (TAU / 6)) * 6) % 6) + 6) % 6; A.piece(ctx, "ga-volant" + k, zm, nk); const m = M.MACHINE, x = (m.x + Math.cos(a) * m.r * 0.93) * T, y = (m.y + 0.3 - m.z + Math.sin(a) * m.r * 0.93) * T; ctx.fillStyle = "#4a2d18"; ctx.fillRect(x - 0.9, y - 0.9, 1.8, 2.2); ctx.fillStyle = "#b98348"; ctx.fillRect(x - 0.9, y - 0.9, 1.8, 1); ctx.fillStyle = "#e6bd84"; ctx.fillRect(x - 0.6, y - 0.8, 0.7, 0.5);
}
/* La glace `i` : `dedans` peint ce qui s'y reflète, puis un voile d'argent et un éclat. */
export function glace(ctx, i, nk, dedans) {
  const { a, b, z0, z1 } = M.GLACES[i], P = [[a[0], a[1] - z0], [b[0], b[1] - z0], [b[0], b[1] - z1 + 0.12], ...(i === 1 ? [[10.5, 1.76], [10, 1.7], [9.5, 1.76]] : []), [a[0], a[1] - z1 + 0.12]]; ctx.save(); ctx.beginPath(); P.forEach(([x, y], k) => { const cx = (a[0] + b[0]) / 2; ctx[k ? "lineTo" : "moveTo"]((cx + (x - cx) * 0.95) * T, y * T); }); ctx.closePath(); ctx.clip(); dedans();
  const g = (a[0] + b[0]) / 2; ctx.fillStyle = `rgba(214,226,220,${0.10 - 0.04 * nk})`; ctx.fillRect((g - 2) * T, 0, 4 * T, 8 * T); ctx.fillStyle = `rgba(255,252,240,${0.10 - 0.04 * nk})`; for (const [d, l] of [[-0.7, 0.26], [-0.34, 0.09]]) { ctx.beginPath(); ctx.moveTo((g + d) * T, 6.6 * T); ctx.lineTo((g + d + l) * T, 6.6 * T); ctx.lineTo((g + d + l + 1.2) * T, 1.4 * T); ctx.lineTo((g + d + 1.2) * T, 1.4 * T); ctx.fill(); } ctx.restore();
}
/* LE RIDEAU. `k` : 0 fermé, 1 ouvert ; `bosse` : on s'habille derrière ; `dedans` : qui passe la porte. */
export function rideau(ctx, zm, nk, k, bosse, t, dedans) {
  const c = M.RIDEAU, x0 = c.x - c.l / 2 + 0.02, x1 = c.x + c.l / 2 - 0.02, y0 = 2.98, y1 = 6.14; if (k < 0.004 && !bosse) return; ctx.save(); ctx.beginPath(); ctx.rect(x0 * T, y0 * T, (x1 - x0) * T, (y1 - y0) * T); ctx.clip();
  const g = ctx.createRadialGradient(c.x * T, 3.7 * T, 2, c.x * T, 4.2 * T, 2.6 * T); g.addColorStop(0, "#8a5a34"); g.addColorStop(0.45, "#4b2c1f"); g.addColorStop(1, "#1d1212"); ctx.fillStyle = g; ctx.fillRect(x0 * T, y0 * T, (x1 - x0) * T, (y1 - y0) * T); ctx.fillStyle = "#6d4523"; ctx.fillRect(x0 * T, 5.72 * T, (x1 - x0) * T, 0.42 * T); ctx.fillStyle = "#c79a45"; for (const d of [-0.62, 0.62]) { ctx.fillRect((c.x + d) * T - 1.5, 3.72 * T, 3, 0.75); ctx.fillRect((c.x + d) * T - 0.4, 3.72 * T, 0.8, 2.6); }
  if (dedans) dedans();
  for (const s of [-1, 1]) { const o = s < 0 ? x0 : x1, b = bosse ? 0.03 + 0.05 * Math.abs(Math.sin(t / 170 + s)) + 0.03 * Math.sin(t / 91) : 0, e = 1 - Math.min(0.78, 0.78 * doux(k) + b); ctx.save(); ctx.beginPath(); ctx.rect((s < 0 ? x0 : x1 - (x1 - c.x) * e) * T, y0 * T, (c.x - x0) * e * T, (y1 - y0) * T); ctx.clip(); ctx.translate(o * T, 0); ctx.scale(e, 1); ctx.translate(-o * T + (bosse ? Math.sin(t / 130 + s) * 0.5 : 0), 0); A.piece(ctx, "ga-fond", zm, nk, 0, 0, s < 0 ? [x0 - 0.1, c.x] : [c.x, x1 + 0.1], true); ctx.restore(); }
  ctx.restore();
}
const px = (g, c, x, y, w, h) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
/* Le vieux vêtement qui vole par-dessus la tringle du rideau, et ne retombe pas. */
export function volee(g, u, c) { if (u <= 0 || u >= 1) return; const x = (M.RIDEAU.x + 0.1 + 0.9 * u) * T, y = (2.95 - 1.5 * Math.sin(u * Math.PI)) * T; g.save(); g.globalAlpha *= Math.min(1, (1 - u) * 5); g.translate(x, y); g.rotate(u * 5); px(g, c, -3, -2, 6, 4); px(g, c, -5, -2, 2.5, 1.6); px(g, c, 2.5, -2, 2.5, 1.6); px(g, "rgba(255,255,255,.35)", -2.5, -1.7, 2, 0.6); g.restore(); }
export function etincelles(g, x, y, t, n = 9) { for (let i = 0; i < n; i++) { const q = frac(t / 1500 + alea(i)), a = alea(i + 5) * TAU, r = 7 + 8 * alea(i + 60), s = Math.sin(q * Math.PI) * 1.7, X = x + Math.cos(a) * r, Y = y + Math.sin(a) * r * 0.9 - 4 * q; px(g, i % 2 ? "#ffe2a0" : "#ffffff", X - s, Y - 0.25, s * 2, 0.5); px(g, i % 2 ? "#ffe2a0" : "#ffffff", X - 0.25, Y - s, 0.5, s * 2); } }
/* L'étiquette de laiton de l'étalage qu'on regarde : un petit losange qui respire au-dessus. */
export function repere(g, x, y, t) { const s = 1.5 + 0.35 * Math.sin(t / 260); g.save(); g.translate(x * T, y * T + Math.sin(t / 420) * 0.7); g.rotate(Math.PI / 4); px(g, "#5a3a12", -s - 0.4, -s - 0.4, 2 * s + 0.8, 2 * s + 0.8); px(g, "#f0c45c", -s, -s, 2 * s, 2 * s); px(g, "#fff0c0", -s, -s, s, s); g.restore(); }
/* Des pièces d'or qui sautent dans la caisse. */
export function monnaie(g, x, y, u) { for (let i = 0; i < 6; i++) { const q = u * 1.5 - i * 0.08; if (q <= 0 || q >= 1) continue; const X = x + (i - 2.5) * 2.2 * (1 - q), Y = y - Math.sin(q * Math.PI) * 13 + q * 3, l = Math.abs(Math.cos(q * 9 + i)) * 1.4 + 0.3; px(g, "#8a5a18", X - l - 0.3, Y - 1.7, 2 * l + 0.6, 3.4); px(g, "#f3c552", X - l, Y - 1.4, 2 * l, 2.8); } }
/* ── BOBINE, le chat de la vitrine ── gris fumé, une bobine de fil pour oreiller. `e` : { joie, dort, regarde } */
export function bobine(g, x, y, t, e) {
  const B = "#7d828c", O = "#5f646f", C = "#a5aab3", s = e.regarde || 1, r = Math.sin(t / 950) * 0.25; x = Math.round(x * 2) / 2; y = Math.round(y * 2) / 2; const o = (X, Y, a, b, c) => { for (let j = -b; j <= b; j += 0.5) { const l = Math.round(2 * a * Math.sqrt(Math.max(0, 1 - (j / b) ** 2))) / 2; px(g, c, X - l, Y + j, 2 * l, 0.5); } };
  px(g, "rgba(20,12,16,.28)", x - 6, y - 0.5, 12, 1.5); o(x, y - 2.6 - r, 5.6, 2.9 + r, O); o(x - s * 0.3, y - 3 - r, 5, 2.5, B); for (let i = -2; i <= 1; i++) px(g, O, x + i * 1.9 - 0.25, y - 5.2 - r + Math.abs(i) * 0.3, 0.75, 2);
  const q = e.joie ? Math.sin(t / 150) * 1.2 : Math.sin(t / 1300) * 0.5; for (let i = 0; i < 9; i++) px(g, i > 6 ? C : O, x - s * (5.2 - i * 0.85), y - 0.9 + (i > 5 ? q * (i - 5) * 0.25 : 0), 1.25, 1.25);
  const hx = x + s * 4, hy = y - (e.dort ? 2.6 : 5); if (!e.dort) o(x + s * 3, y - 3.6, 2.4, 2.4, B); o(hx, hy, 2.6, 2.1, B); for (const d of [-1.7, 1]) { px(g, O, hx + d, hy - 3, 1, 1.25); px(g, "#c98f95", hx + d + 0.25, hy - 2.5, 0.5, 0.5); } px(g, C, hx - 1 + s * 0.6, hy + 0.4, 2, 1.1); px(g, "#c98f95", hx - 0.25 + s * 0.6, hy + 0.3, 0.6, 0.4);
  const clin = e.dort || e.joie || Math.floor(t / 170) % 23 === 0; for (const d of [-1.5, 0.75]) clin ? px(g, "#33363d", hx + d + s * 0.4, hy - 0.2, 1, 0.35) : (px(g, "#e8c552", hx + d + s * 0.4, hy - 0.6, 0.9, 0.9), px(g, "#20232a", hx + d + 0.3 + s * 0.4, hy - 0.6, 0.35, 0.9));
  if (e.dort) for (let i = 0; i < 2; i++) { const u = frac(t / 3200 + i / 2); g.globalAlpha = Math.min(1, u * 4) * (1 - u); const X = hx + 2 + u * 3, Y = hy - 4 - u * 7, l = 1.2 + u; px(g, "#fff4dc", X, Y, l, 0.4); px(g, "#fff4dc", X + l * 0.35, Y + l * 0.45, 0.5, 0.5); px(g, "#fff4dc", X, Y + l, l, 0.4); } g.globalAlpha = 1;
}
export function coeurs(g, x, y, t) { for (let i = 0; i < 4; i++) { const q = frac(t / 1500 + i / 4), X = x + Math.sin(q * 5 + i * 1.7) * 3 + (i - 1.5) * 1.6, Y = y - q * 12; g.globalAlpha = Math.min(1, q * 6) * (1 - q); const c = "#e2557f"; px(g, c, X - 1.5, Y, 1.25, 1); px(g, c, X + 0.25, Y, 1.25, 1); px(g, c, X - 1.5, Y + 0.75, 3, 0.75); px(g, c, X - 0.9, Y + 1.5, 1.8, 0.6); px(g, c, X - 0.3, Y + 2.1, 0.6, 0.5); } g.globalAlpha = 1; }
/* L'écran d'attente : des cintres sur la tringle, qui s'habillent un à un. */
const TEINTES = ["#c0304a", "#3f56a8", "#4d8a5c", "#e8dcc0", "#8a4a80", "#2f93a4", "#e79ab4"];
export function cintres(g, X, Y, R, u, t) {
  const N = 7, l = R * 2.9; g.save(); g.translate(X, Y - R * 0.25); const h = g.createRadialGradient(0, 0, R * 0.1, 0, 0, R * 1.9); h.addColorStop(0, `rgba(222,172,92,${0.20 * u})`); h.addColorStop(1, "rgba(222,172,92,0)"); g.fillStyle = h; g.fillRect(-R * 2, -R * 2, R * 4, R * 4); g.strokeStyle = "#d6a64a"; g.lineCap = "round"; g.lineWidth = R * 0.045; g.beginPath(); g.moveTo(-l / 2, 0); g.lineTo(l / 2, 0); g.stroke();
  for (let i = 0; i < N; i++) { const k = doux((u * (N + 1.5) - i) / 1.5), x = -l / 2 + l * (i + 0.5) / N, w = R * 0.15, d = Math.sin(t / 520 + i * 0.8) * 0.05 * (0.4 + k); g.save(); g.translate(x, 0); g.rotate(d); g.strokeStyle = "#d6a64a"; g.lineWidth = R * 0.022; g.beginPath(); g.arc(0, R * 0.02, R * 0.05, Math.PI, Math.PI * 2.4); g.moveTo(0, R * 0.07); g.lineTo(0, R * 0.14); g.moveTo(-w, R * 0.26); g.lineTo(0, R * 0.14); g.lineTo(w, R * 0.26); g.stroke();
    if (k > 0) { g.globalAlpha = k; g.fillStyle = TEINTES[i]; const b = R * (i % 2 ? 0.78 : 0.96) * (0.8 + 0.2 * k), j = w * (i % 3 === 1 ? 1.1 : 1.45); g.beginPath(); g.moveTo(-w * 0.95, R * 0.25); g.quadraticCurveTo(0, R * 0.34, w * 0.95, R * 0.25); g.lineTo(w * 0.62, R * 0.50); g.quadraticCurveTo(j, b * 0.8, j, b); g.quadraticCurveTo(0, b + R * 0.06, -j, b); g.quadraticCurveTo(-j, b * 0.8, -w * 0.62, R * 0.50); g.closePath(); g.fill(); g.fillStyle = "rgba(255,240,205,.7)"; g.fillRect(-w * 0.62, R * 0.49, w * 1.24, R * 0.02); } g.restore(); } g.restore();
}
