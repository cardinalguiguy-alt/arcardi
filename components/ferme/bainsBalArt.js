/* =============================================================================
   bainsBalArt.js — LE BAL DE LA TERRASSE : CE QUI SE PEINT (2026-12-24).
   -----------------------------------------------------------------------------
   Le parquet, le gramophone, le lustre, les cordons et les dalles de verre sont des images de Blender (`t_*`, `bains_etages.py`). Ici, tout ce qui vit : les couples
   et leurs robes, les feux de la piste, la boule à facettes, les fils (perles, fanions, lampions), les flèches des pas.
   ========================================================================== */
import * as ET from "./bainsEtages";
import * as BA from "./bainsArt";
import * as L from "./bainsBal";
import { CADRES } from "./bainsCadres";
const T = 16, TAU = Math.PI * 2, clamp = (v, a, b) => (v < a ? a : v > b ? b : v), ease = (u) => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); }, d2 = (v) => Math.round(v * 2) / 2;
const h2 = (x, y) => { let h = Math.imul(x | 0, 0x27d4eb2d) ^ Math.imul((y | 0) + 0x165667b1, 0x85ebca77); h ^= h >>> 15; h = Math.imul(h, 0x2c1b3c6d); return ((h ^ (h >>> 13)) >>> 0) / 4294967296; };
const P = (ctx, x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(d2(x), d2(y), w, h); }, R = ET.PISTE, [CX, CY] = L.CENTRE;
const teinte = (hex, k) => { const n = parseInt(hex.slice(1), 16), q = (v) => clamp(Math.round(k < 1 ? v * k : v + (255 - v) * (k - 1)), 0, 255); return `rgb(${q(n >> 16)},${q((n >> 8) & 255)},${q(n & 255)})`; };

/* ── LES DANSEURS ────────────────────────────────────────────────────────── */
/* L'ombre, au sol, même quand le corps monte. */
export const ombre = (ctx, x, y, k = 1) => { ctx.fillStyle = "rgba(24,14,10,0.30)"; ctx.beginPath(); ctx.ellipse(x, y, 5.4 * k, 2.1 * k, 0, 0, TAU); ctx.fill(); };
/* Une robe longue par-dessus la feuille : la jupe s'ouvre avec la vitesse du tour, ses plis défilent, l'ourlet doré ondule. `dir` : 0 face, 1 dos, 2 et 3 profils. */
export function robe(ctx, X, Y, dir, c, dore, ouvre, phase) {
  const haut = Y - 10, bas = Y - 0.5, w0 = dir > 1 ? 2.75 : 3.5, w1 = (dir > 1 ? 4.75 : 5.5) + 4.0 * ouvre, n = Math.round((bas - haut) * 2), clair = teinte(c, 1.28), sombre = teinte(c, 0.68), fil = teinte(c, 0.46);
  P(ctx, X - w0, Y - 13.5, w0 * 2, 4, c); P(ctx, X - w0, Y - 13.5, 1, 4, clair); P(ctx, X + w0 - 1, Y - 13.5, 1, 4, sombre); P(ctx, X - w0, Y - 10.25, w0 * 2, 1, dore);   // le corsage et la ceinture
  for (let i = 0; i < n; i++) {
    const u = i / (n - 1), w = w0 + (w1 - w0) * Math.pow(u, 0.8), y = haut + i / 2, dx = Math.sin(phase * 1.0 + u * 1.6) * 1.1 * u * (0.4 + ouvre), a = d2(X - w + dx), b = d2(X + w + dx); if (b <= a) continue; ctx.fillStyle = c; ctx.fillRect(a, y, b - a, 0.5);
    for (let q = 0; q < 6; q++) { const v = ((q / 6 + phase / TAU * 0.5) % 1 + 1) % 1, z = Math.cos(v * Math.PI) * w, l = 0.5 + 0.9 * u; if (Math.abs(z) + l > w) continue; ctx.fillStyle = q % 2 ? sombre : clair; ctx.fillRect(d2(X + dx + z), y, d2(l) || 0.5, 0.5); }
    ctx.fillStyle = fil; ctx.fillRect(a - 0.5, y, 0.5, 0.5); ctx.fillRect(b, y, 0.5, 0.5);
  }
  for (let i = 0; i <= w1 * 4; i++) { const x = X - w1 + i / 2 + Math.sin(phase + 1.6) * 1.1 * (0.4 + ouvre), y = bas + Math.sin(i * 0.8 + phase * 2) * 0.5 * (0.4 + ouvre) - Math.abs(i / (w1 * 4) - 0.5) * 1.6; P(ctx, x, y - 0.5, 0.5, 1, dore); }
}
/* L'habit : un nœud papillon, un plastron, deux basques qui volent au tour. */
export function habit(ctx, X, Y, dir, c, ouvre) {
  const s = teinte(c, 0.62), l = teinte(c, 1.22); if (dir === 0) { P(ctx, X - 1.25, Y - 13.25, 2.5, 4, "#f7f2e6"); P(ctx, X - 1.5, Y - 13.5, 3, 1, "#14131a"); P(ctx, X - 3.5, Y - 13, 2.25, 4.5, c); P(ctx, X + 1.25, Y - 13, 2.25, 4.5, c); P(ctx, X - 1.75, Y - 12.5, 0.5, 3.5, l); P(ctx, X + 1.25, Y - 12.5, 0.5, 3.5, l); P(ctx, X + 2, Y - 12, 1, 1, "#d9364a"); return; }
  if (dir === 1) { P(ctx, X - 3.5, Y - 13.5, 7, 5.5, c); for (const k of [-1, 1]) for (let i = 0; i < 9; i++) P(ctx, X + k * (1.9 + i * 0.16 * (0.4 + ouvre)) - 1.25, Y - 8 + i * 0.5, 2.5 - i * 0.18, 0.5, i > 6 ? s : c); P(ctx, X - 0.25, Y - 13, 0.5, 5, s); return; }
  const k = dir === 3 ? -1 : 1; P(ctx, X - 2.5, Y - 13.25, 5, 5, c); P(ctx, X - k * 2.5 - (k < 0 ? 0 : 0) - 0.5, Y - 13, 1, 4, "#f7f2e6"); for (let i = 0; i < 9; i++) P(ctx, X + k * (2 + i * 0.22 * (0.4 + ouvre)) - 1, Y - 8.5 + i * 0.5, 2, 0.5, i > 6 ? s : c);
}
const versDir = (vx, vy) => (Math.abs(vx) > 0.5 ? (vx > 0 ? 3 : 2) : vy > 0 ? 0 : 1);
/* Un corps qui danse : sa feuille (l'image de marche `im`), sa tenue de scène, plié ou monté, penché de `pench` radians autour de ses pieds. `t` : { robe, dore, habit } ou rien. */
function corps(ctx, F, X, Y, dir, im, t, ouvre, phase, plie, pench, g, d) {
  const S = ctx.imageSmoothingEnabled; ctx.save(); if (pench) { ctx.translate(X, Y); ctx.rotate(pench); ctx.translate(-X, -Y); } ctx.imageSmoothingEnabled = false; const x = d2(X), y = d2(Y) - 24 + plie, x0 = g ? 4.5 : 0, x1 = d ? 11.5 : 16;
  if (dir < 2) { BA.bout(ctx, F, dir, im, 0, 0, 16, 10.5, x - 8, y, 16, 10.5); BA.bout(ctx, F, dir, im, x0, 10.5, x1 - x0, 7.5, x - 8 + x0, y + 10.5, x1 - x0, 7.5); BA.bout(ctx, F, dir, im, 0, 18, 16, 6, x - 8, y + 18, 16, 6 - plie); } else { ctx.save(); if (dir === 2) { ctx.translate(2 * x, 0); ctx.scale(-1, 1); } BA.bout(ctx, F, 2, im, 0, 0, 16, 24, x - 8, y, 16, 24 - plie); ctx.restore(); }   // la feuille n'a qu'un profil, tourné vers la droite
  ctx.imageSmoothingEnabled = S; if (t && t.robe) robe(ctx, x, Y + plie * 0.4, dir, t.robe, t.dore, ouvre, phase); if (t && t.habit) habit(ctx, x, Y + plie * 0.6, dir, t.habit, ouvre); ctx.restore();
}
const manche = (ctx, x0, y0, x1, y1, t, F) => { const [P0, P1] = BA.peau(F), c = t && t.habit ? t.habit : P0, o = t && t.habit ? teinte(t.habit, 0.6) : P1; BA.bras(ctx, x0, y0 + 0.5, x1, y1 + 0.5, o, 2); BA.bras(ctx, x0, y0, x1, y1, c, 1.5); P(ctx, x1 - 0.75, y1 - 0.75, 1.75, 1.75, P0); };
/* LE COUPLE. `A`, `B` : { F, im, t } ; (x, y) : le milieu, en cases ; `e` : l'étreinte (`L.etreinte`) ; `vite` : la vitesse du tour (0 à 1). */
export function couple(ctx, A, B, x, y, e, vite, phase, salut = 0) {
  const c = Math.cos(e.an), s = Math.sin(e.an), dx = c * e.ecart * T, dy = s * e.ecart * L.APLAT * T, X = x * T, Y = y * T, mont = e.haut * T, plie = salut * 2.5, camb = e.cambre || 0; ombre(ctx, X - dx, Y - dy); ombre(ctx, X + dx, Y + dy);
  const dA = versDir(c, s), t4 = [3, 0, 2, 1], base = t4.indexOf(versDir(-c, -s)), dB = e.tour > 0.02 && e.tour < 0.98 ? t4[(base + Math.floor(e.tour * 4 + 0.5)) % 4] : versDir(-c, -s), cote = dA > 1 ? (dA === 3 ? 1 : -1) : 0;
  // les mains jointes, tendues de côté ; au tour sous le bras, au-dessus de la tête ; au salut, basses
  const px = -s, py = c * 0.62, larg = salut ? 4 : 9.5, hx = e.tour > 0.02 && e.tour < 0.98 ? X + dx * 0.7 : X + px * larg * (py < 0 ? 1 : 1) + (cote ? cote * 2.5 : 0), hy = e.tour > 0.02 && e.tour < 0.98 ? Y + dy - 27 : Y + py * larg - 13.5 - mont + (salut ? 3 : 0), derriere = py < 0 && !(e.tour > 0.02 && e.tour < 0.98);
  const ax = X - dx, ay = Y - dy - mont, bx = X + dx, by = Y + dy - mont, un = () => corps(ctx, A.F, ax, ay, dA, A.im, A.t, vite, phase, plie, camb * 0.20 * cote, true, true), deux = () => corps(ctx, B.F, bx, by, dB, B.im, B.t, vite, phase, plie, camb * 0.62 * cote, true, true);
  const mains = () => { manche(ctx, ax + px * 3 + cote * 1.5, ay - 12.5, hx, hy, A.t, A.F); manche(ctx, bx + camb * cote * 7 + px * 3 - cote * 1.5, by - 12.5 + camb * 2, hx + 0.5, hy - 0.5, B.t, B.F); }, etreint = () => { if (e.tour > 0.02 && e.tour < 0.98 || salut > 0.2) return; manche(ctx, ax - px * 3 + cote * 1.5, ay - 12, bx - px * 2.5 + camb * cote * 5, by - 10.5, A.t, A.F); manche(ctx, bx - px * 3 - cote * 1.5 + camb * cote * 6, by - 12.5, ax - px * 3, ay - 13, B.t, B.F); };
  if (derriere) mains(); if (dy >= 0) { un(); if (!derriere && dA === 0) { etreint(); deux(); } else { deux(); etreint(); } } else { deux(); if (dB === 0) { etreint(); un(); } else { un(); etreint(); } } if (!derriere) mains();
}
/* SEUL, au disco. `g` : la figure (0 le doigt au ciel, 1 le moulinet, 2 les vagues, 3 le tour) ; `bat` : les temps. */
export function seul(ctx, F, x, y, im, t, bat, g, dirBase = 0) {
  const X = x * T, Y = y * T, p = Math.floor(bat), u = bat - p, coup = Math.sin(Math.min(1, u * 1.6) * Math.PI), pair = (p & 1) === 0, dir = g === 3 ? [0, 2, 1, 3][Math.floor(((bat % 2) + 2) % 2 * 2) % 4] : dirBase, hanche = (pair ? 1 : -1) * 1.1 * coup, [P0, P1] = BA.peau(F); ombre(ctx, X, Y);
  const plie = 1.6 * (1 - coup), Xc = X + hanche; corps(ctx, F, Xc, Y, dir, im, t, g === 3 ? 0.9 : 0.25, bat * 1.6, plie, 0, g !== 3, g !== 3); const h = Y - 12 + plie, un = (k, bx, by, vx, vy) => { for (const [c, w, o] of t && t.habit ? [[teinte(t.habit, 0.6), 2, 0.25], [t.habit, 1.5, -0.25]] : [[P1, 2, 0.25], [P0, 1.5, -0.25]]) { BA.bras(ctx, Xc + k * 3.5, h + o, Xc + bx, h + by + o, c, w); BA.bras(ctx, Xc + bx, h + by + o, Xc + vx, h + vy + o, c, w); } P(ctx, Xc + vx - 0.75, h + vy - 0.75, 1.75, 1.75, P0); }, e = ease(Math.min(1, u * 3)), va = (a, b) => a + (b - a) * e;
  if (g === 0) { const [a, b] = pair ? [[-4, 5], [9.5, -11]] : [[9.5, -11], [-4, 5]], vx = va(a[0], b[0]), vy = va(a[1], b[1]); un(-1, -7, 1.5, -4, 4.5); un(1, 3.5 + (vx - 3.5) * 0.5 + 0.8, vy * 0.45, vx, vy); }
  else if (g === 1) { const a = bat * TAU; un(-1, -6.5, 1.5, -1.5 + Math.cos(a) * 2, 2 + Math.sin(a) * 2.4); un(1, 6.5, 1.5, 1.5 - Math.cos(a) * 2, 2 - Math.sin(a) * 2.4); }
  else if (g === 2) { const v = Math.sin(bat * Math.PI) * 2.6; un(-1, -6.5, -3 + v * 0.3, -6 + v, -10.5); un(1, 6.5, -3 - v * 0.3, 6 + v, -10.5); }
  else if (dir < 2) { un(-1, -6.5, -0.5, -10, -1.5); un(1, 6.5, -0.5, 10, -1.5); } else un(dir === 3 ? 1 : -1, (dir === 3 ? 1 : -1) * 6, -1, (dir === 3 ? 1 : -1) * 9, -2);
}
/* Qui rejoint sa place, à pied, dans sa tenue de scène ; et qui invite, la main tendue. */
export function marcheur(ctx, F, x, y, dir, im, t, pas) { ombre(ctx, x * T, y * T); corps(ctx, F, x * T, y * T, dir, im, t, 0.12, pas * 0.8, 0, 0, false, false); }
export function mainTendue(ctx, x, y, dir, F) { const X = x * T, Y = y * T - 12, k = dir === 2 ? -1 : 1, u = Math.sin(performance.now() / 380) * 0.5; manche(ctx, X + k * 3, Y, X + k * 9.5, Y + 0.5 + u, null, F); }
/* Il pleut sur le bal : on ne s'arrête pas, on ouvre un parapluie. */
export function parapluie(ctx, x, y, now) {
  const X = x * T, Y = y * T - 34 + Math.sin(now / 700) * 0.5; P(ctx, X - 0.25, Y, 0.75, 20, "#5a4632"); for (let i = 0; i < 8; i++) { const a = Math.PI + i / 8 * Math.PI, b = Math.PI + (i + 1) / 8 * Math.PI; ctx.fillStyle = i & 1 ? "#f3ead6" : "#b3202f"; ctx.beginPath(); ctx.moveTo(X, Y - 7); ctx.lineTo(X + Math.cos(a) * 14, Y + Math.sin(a) * 6.5 + 2); ctx.lineTo(X + Math.cos(b) * 14, Y + Math.sin(b) * 6.5 + 2); ctx.closePath(); ctx.fill(); ctx.beginPath(); ctx.ellipse(X + (Math.cos(a) + Math.cos(b)) * 7, Y + 2, Math.abs(Math.cos(b) - Math.cos(a)) * 7, 1.6, 0, 0, Math.PI); ctx.fill(); } P(ctx, X - 0.5, Y - 9, 1.25, 2.5, "#e8b84a");
}

/* ── LES PAS ─────────────────────────────────────────────────────────────── */
/* Les empreintes d'une leçon de danse, au sol : où l'on sera après le prochain pas. */
export function empreintes(ctx, x, y, dir, a, or) {
  ctx.save(); ctx.translate(x * T, y * T); ctx.rotate([-Math.PI / 2, Math.PI / 2, 0, Math.PI][dir]); ctx.globalAlpha *= a; for (const k of [-1, 1]) { ctx.fillStyle = or ? "#ffe08a" : "#fff6e0"; ctx.beginPath(); ctx.ellipse(k * 2.6, -1.8 - (k > 0 ? 1 : 0), 1.5, 2.7, k * 0.12, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.ellipse(k * 2.4, 2.4 - (k > 0 ? 1 : 0), 1.1, 1.3, 0, 0, TAU); ctx.fill(); } ctx.restore();
}
const PLACES = [[-24, -11], [24, -11], [0, -43], [0, 9]], ANG = [Math.PI, 0, -Math.PI / 2, Math.PI / 2];
/* La flèche du prochain pas, à côté du couple : un anneau se referme sur elle, et la touche au moment de la faire. `reste` : secondes avant le pas ; `v` : sur combien de temps on la voit venir. */
export function fleche(ctx, x, y, dir, reste, v, zm) {
  const [dx, dy] = PLACES[dir], u = clamp(1 - reste / v, 0, 1), X = x * T + dx, Y = y * T + dy, a = ease(u * 4), chaud = Math.abs(reste) < L.GRACE.juste, S = 1 + (chaud ? 0.16 : 0); ctx.save(); ctx.globalAlpha *= a; ctx.lineWidth = 1.25; ctx.strokeStyle = chaud ? "#fff3c0" : "rgba(255,226,150,0.85)"; ctx.beginPath(); ctx.arc(X, Y, 7.5 + 13 * clamp(reste / v, 0, 1), 0, TAU); ctx.stroke();
  ctx.fillStyle = "rgba(40,18,14,0.78)"; ctx.beginPath(); ctx.arc(X, Y, 7 * S, 0, TAU); ctx.fill(); ctx.strokeStyle = "#e8b84a"; ctx.lineWidth = 0.75; ctx.stroke(); ctx.translate(X, Y); ctx.rotate(ANG[dir]); ctx.scale(S, S); ctx.fillStyle = chaud ? "#ffffff" : "#ffe08a"; ctx.beginPath(); ctx.moveTo(4.4, 0); ctx.lineTo(-0.4, -4); ctx.lineTo(-0.4, -1.5); ctx.lineTo(-4.2, -1.5); ctx.lineTo(-4.2, 1.5); ctx.lineTo(-0.4, 1.5); ctx.lineTo(-0.4, 4); ctx.closePath(); ctx.fill(); ctx.restore(); void zm;
}
/* Celle d'après, toute petite. */
export const suivante = (ctx, x, y, dir) => { const [dx, dy] = PLACES[dir]; ctx.save(); ctx.translate(x * T + dx, y * T + dy); ctx.rotate(ANG[dir]); ctx.globalAlpha *= 0.5; ctx.fillStyle = "#ffe8b0"; ctx.beginPath(); ctx.moveTo(2.6, 0); ctx.lineTo(-1.6, -2.4); ctx.lineTo(-1.6, 2.4); ctx.closePath(); ctx.fill(); ctx.restore(); };
/* L'éclat d'une flèche jouée : `r` "juste", "bien", "pied", "manque" ; `u` de 0 à 1. */
export function eclat(ctx, x, y, dir, r, u) {
  const [dx, dy] = PLACES[dir], X = x * T + dx, Y = y * T + dy; ctx.save(); ctx.globalAlpha *= 1 - u; const c = r === "juste" ? "#ffe08a" : r === "bien" ? "#bff0dc" : "#ff8a78"; ctx.strokeStyle = c; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(X, Y, 7 + 9 * ease(u), 0, TAU); ctx.stroke(); if (r === "juste" || r === "bien") for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + 0.3, q = 8 + 13 * ease(u); P(ctx, X + Math.cos(a) * q - 0.75, Y + Math.sin(a) * q - 0.75, 1.5, 1.5, i & 1 ? "#ffffff" : c); } ctx.restore();
}

/* ── LA PISTE ────────────────────────────────────────────────────────────── */
/* Le bal, la nuit : la lumière des bougies respire sur le parquet, et les pampilles y jettent leurs éclats. */
export function feuxBal(ctx, now, nk, k) {
  if (k < 0.01) return; ctx.save(); ctx.beginPath(); ctx.rect((R.x - 2.2) * T, (R.y - 1.2) * T, (R.w + 4) * T, (R.h + 2.6) * T); ctx.clip(); ctx.globalCompositeOperation = "lighter"; const a = k * nk * (0.30 + 0.03 * Math.sin(now / 340) + 0.02 * Math.sin(now / 127));
  if (a > 0.01) { ctx.translate(CX * T, CY * T); ctx.scale(1, 0.8); const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 84); g.addColorStop(0, `rgba(255,190,104,${a.toFixed(3)})`); g.addColorStop(0.6, `rgba(255,150,70,${(a * 0.4).toFixed(3)})`); g.addColorStop(1, "rgba(255,130,60,0)"); ctx.fillStyle = g; ctx.fillRect(-90, -90, 180, 180); ctx.setTransform(ctx.getTransform().scale(1, 1.25)); }
  for (let i = 0; i < 26; i++) { const an = h2(i, 3) * TAU + now / 9000 * (i & 1 ? 1 : -1), r = (14 + 52 * h2(i, 7)), x = Math.cos(an) * r, y = Math.sin(an) * r * 0.78, v = 0.5 + 0.5 * Math.sin(now / 420 + i * 2.1); if (a <= 0.01) break; ctx.globalAlpha = k * nk * 0.34 * v; ctx.fillStyle = "#ffe9b8"; ctx.beginPath(); ctx.ellipse(x, y, 1.7, 0.8, an, 0, TAU); ctx.fill(); } ctx.restore();
}
/* LES DALLES DE VERRE. Elles se posent sur le parquet du centre vers les bords (`k` de 0 à 1), puis s'allument en mesure : quatre figures, deux mesures chacune ; sous un danseur, la dalle
   blanchit. `sous` : les pieds de chacun ; `but` : [i, j], la dalle de mon prochain pas. */
const COUL = [[255, 74, 140], [60, 200, 255], [255, 196, 60], [140, 96, 255], [80, 236, 160], [255, 122, 60]];
export function dalles(ctx, zm, nk, k, q, Pl, sous, but, now) {
  if (k < 0.005) return; const c = CADRES.t_disco; if (!c) return; const a = R.w / R.nx, b = R.h / R.ny, vu = (i, j) => clamp((k * 1.45 - Math.hypot(i - 3, (j - 2.5) * 1.1) * 0.12) * 5, 0, 1);
  ctx.save(); ctx.beginPath(); for (let i = 0; i < R.nx; i++) for (let j = 0; j < R.ny; j++) { const v = vu(i, j); if (v <= 0) continue; const w = a * v * T, h = b * v * T, g = i === 0 && v >= 1 ? 4 : 0, d = i === R.nx - 1 && v >= 1 ? 4 : 0, n = j === 0 && v >= 1 ? 4 : 0, s = j === R.ny - 1 && v >= 1 ? 4 : 0; ctx.rect((R.x + (i + 0.5) * a) * T - w / 2 - g, (R.y + (j + 0.5) * b) * T - h / 2 - n, w + g + d, h + n + s); } ctx.clip(); BA.piece(ctx, "t_disco", zm, nk); ctx.restore();
  const bat = Pl.bat, p = Math.floor(bat), u = bat - p, puls = 0.55 + 0.45 * Math.exp(-u * 3.2), fig = Math.floor(Math.max(0, Pl.mes) / 2) % 4, tourne = q.t > 0; ctx.save();
  for (let i = 0; i < R.nx; i++) for (let j = 0; j < R.ny; j++) {
    const v = vu(i, j); if (v < 0.5) continue; const x = (R.x + i * a) * T + 1.25, y = (R.y + j * b) * T + 0.25, w = a * T - 2.5, h = b * T - 2.5; let n = 0, f = 1; const r = Math.hypot(i - 3, j - 2.5);
    if (!tourne) { n = (i * 2 + j * 3) % 6; f = 0.35 + 0.25 * Math.sin(now / 700 + i + j); } else if (fig === 0) { n = ((i + j + p) % 6 + 6) % 6; f = (i + j + p) & 1 ? puls : 0.30; } else if (fig === 1) { n = ((Math.floor(r) - p) % 6 + 6) % 6; f = 0.35 + 0.65 * Math.exp(-Math.abs(r - (bat % 4) * 1.3) * 1.3); } else if (fig === 2) { n = ((Math.floor(i / 2) + p) % 6 + 6) % 6; f = ((i + p) & 1) ? puls : 0.42; } else { n = ((h2(i * 7 + p, j) * 6) | 0) % 6; f = 0.25 + 0.75 * puls * h2(i + p * 3, j + 5); }
    let [cr, cg, cb] = COUL[n]; const des = sous.some(([sx, sy]) => sx >= R.x + i * a && sx < R.x + (i + 1) * a && sy >= R.y + j * b && sy < R.y + (j + 1) * b); if (des) { cr = cg = cb = 255; f = 0.85; } const bu = but && but[0] === i && but[1] === j; if (bu) { cr = 255; cg = 214; cb = 90; f = 1; } const al = v * f * (0.50 + 0.35 * nk);
    ctx.globalCompositeOperation = "source-over"; ctx.fillStyle = `rgba(${cr},${cg},${cb},${al.toFixed(3)})`; ctx.fillRect(x, y, w, h); ctx.fillStyle = `rgba(255,255,255,${(al * 0.42).toFixed(3)})`; ctx.fillRect(x + 1.5, y + 1.5, w - 3, 1); ctx.fillRect(x + 1.5, y + 1.5, 1, h - 5); ctx.fillStyle = `rgba(0,0,0,${(0.22 * v).toFixed(3)})`; ctx.fillRect(x, y + h - 1, w, 1); if (bu) { ctx.strokeStyle = "#fff6cf"; ctx.lineWidth = 1.25; ctx.strokeRect(x + 1, y + 1, w - 2, h - 2); }
  }
  // la lueur de la piste, qui déborde sur le pont
  ctx.globalCompositeOperation = "lighter"; const [cr, cg, cb] = COUL[((p % 6) + 6) % 6], g = ctx.createRadialGradient(0, 0, 20, 0, 0, 104), l = (0.05 + 0.26 * nk) * k * (tourne ? 0.6 + 0.4 * puls : 0.4); g.addColorStop(0, `rgba(${cr},${cg},${cb},${l.toFixed(3)})`); g.addColorStop(1, `rgba(${cr},${cg},${cb},0)`); ctx.translate(CX * T, CY * T); ctx.scale(1, 0.85); ctx.fillStyle = g; ctx.fillRect(-104, -104, 208, 208); ctx.restore();
}
/* Les éclats de la boule, qui font le tour du pont. */
export function eclatsBoule(ctx, now, nk, k) {
  if (k < 0.02) return; ctx.save(); ctx.beginPath(); ctx.rect((R.x - 6.2) * T, (R.y - 3.6) * T, (R.w + 6.6) * T, (R.h + 8) * T); ctx.clip(); ctx.globalCompositeOperation = "lighter"; const C = ["#ffd0ea", "#c8ecff", "#fff0c0", "#d8ccff"]; for (let i = 0; i < 64; i++) { const c = i % 4, an = (i / 64) * TAU * 5 + now / 5200, r = 26 + (i % 8) * 17; ctx.globalAlpha = k * (0.12 + 0.42 * nk) * (0.7 + 0.3 * Math.sin(now / 200 + i)); ctx.fillStyle = C[c]; ctx.save(); ctx.translate(CX * T + Math.cos(an) * r, CY * T + Math.sin(an) * r * 0.72); ctx.rotate(an); ctx.fillRect(-1.2, -1.9, 2.4 + r * 0.006, 3.8); ctx.restore(); } ctx.restore();
}

/* ── CE QUI PEND AU-DESSUS ───────────────────────────────────────────────── */
/* `PLUS` : le crochet monté d'un peu plus d'une demi-case. Vu en jeu : à la hauteur du rendu, le lustre passait devant la tête de qui danse au fond. */
const PLUS = 0.7, HAUT = ET.HAUT_T, NOEUD = [ET.LUSTRE[0], ET.LUSTRE[1] - ET.LUSTRE[2] - 0.72 - PLUS], tete = ([x, y]) => [x, y - HAUT];
const FILS = [[tete(ET.MATS_T[2]), tete(ET.MATS_B[0]), 0.7], [tete(ET.MATS_T[3]), tete(ET.MATS_B[1]), 0.8], [tete(ET.MATS_T[2]), NOEUD, 0.16], [tete(ET.MATS_B[0]), NOEUD, 0.16], [tete(ET.MATS_T[3]), NOEUD, 0.3], [tete(ET.MATS_B[1]), NOEUD, 0.3]];
const PAPIER = ["#ff4f7a", "#ffc83a", "#2fc0a8", "#ff8a3a", "#7a5cf0", "#3aa0f0"], LAMP = [["#ff6a4a", "#ffd0a0"], ["#ffc83a", "#fff0b8"], ["#7ac24a", "#e4f8b8"], ["#4ab0e0", "#d0f0ff"], ["#e86aa8", "#ffd8ea"]];
/* Les fils et ce qu'on y accroche. `D` : { bal, latino, guinguette, disco } de 0 à 1 : à chaque changement de soirée, les uns rentrent pendant que les autres se déplient. */
export function fils(ctx, now, nk, D, vent, bat) {
  FILS.forEach(([a, b, creux], k) => {
    const L2 = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(3, Math.round(L2 / (k < 2 ? 1.05 : 1.15))), pt = (u) => { const s = 4 * u * (1 - u), o = (Math.sin(now / 1500 + k * 2 + u * 2.1) * 0.10 + Math.sin(now / 610 + u * 7 + k) * 0.04) * s * (1 + vent * 1.6); return [(a[0] + (b[0] - a[0]) * u + o) * T, (a[1] + (b[1] - a[1]) * u + creux * s + o * 0.3) * T]; };
    ctx.strokeStyle = nk > 0.5 ? "#20283f" : "#4a4238"; ctx.lineWidth = 0.75; ctx.beginPath(); for (let i = 0; i <= 20; i++) { const [x, y] = pt(i / 20); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke();
    for (let i = 1; i < n; i++) {
      const [x, y] = pt(i / n), bal = Math.sin(now / 520 + i * 1.7 + k) * 0.12 * (1 + vent), f = 0.88 + 0.12 * Math.sin(now / 240 + i * 5.3 + k), lueur = (r, c, al) => { if (nk < 0.05) return; ctx.save(); ctx.globalCompositeOperation = "lighter"; const g = ctx.createRadialGradient(x, y + 4, 0, x, y + 4, r); g.addColorStop(0, `rgba(${c},${(al * nk * f).toFixed(3)})`); g.addColorStop(1, `rgba(${c},0)`); ctx.fillStyle = g; ctx.fillRect(x - r, y + 4 - r, r * 2, r * 2); ctx.restore(); };
      const e = (v) => ease(clamp(v * 1.6 - 0.6 * (i / n), 0, 1)), kb = e(D.bal || 0) || 0, kd = e(D.disco || 0), kl = e(D.latino || 0), kg = e(D.guinguette || 0);
      if (kb > 0.02) { P(ctx, x - 0.5, y, 1.25, 1.25, "#7a5a2a"); const r = 1.9 * kb; ctx.fillStyle = nk > 0.25 ? "#ffe2a6" : "#fbf2dc"; ctx.beginPath(); ctx.arc(x, y + 2.9, r, 0, TAU); ctx.fill(); P(ctx, x - 1, y + 1.75, 1, 1, "#ffffff"); lueur(12, "255,196,110", 0.36 * kb); }
      if (kd > 0.02) { const c = COUL[(((i + k + Math.floor(bat)) % 6) + 6) % 6]; P(ctx, x - 0.75, y, 1.5, 1.25, "#2a2a32"); P(ctx, x - 1.5, y + 1.25, 3 * kd, 3 * kd, `rgb(${c})`); lueur(13, c.join(), 0.42 * kd); }
      if (kl > 0.02 && k < 2) for (const q of [0, 0.5]) { const [X, Y] = q ? pt((i + 0.5) / n) : [x, y]; if (q && i === n - 1) continue; const c = PAPIER[(i * 2 + (q ? 1 : 0) + k * 3) % 6], h = 8 * kl; ctx.save(); ctx.translate(X, Y); ctx.transform(1, 0, bal * 1.4, 1, 0, 0); ctx.fillStyle = c; ctx.fillRect(-3.5, 0, 7, h - 1.5); for (let z = 0; z < 4; z++) { ctx.beginPath(); ctx.moveTo(-3.5 + z * 1.75, h - 1.5); ctx.lineTo(-2.6 + z * 1.75, h + 0.5); ctx.lineTo(-1.75 + z * 1.75, h - 1.5); ctx.fill(); } ctx.fillStyle = "rgba(20,14,30,0.42)"; if (kl > 0.8) { ctx.fillRect(-0.5, 1.5, 1, 1); ctx.fillRect(-2.5, 3, 1, 1.5); ctx.fillRect(1.5, 3, 1, 1.5); ctx.fillRect(-1, 3.5, 2, 1); ctx.fillRect(-0.5, 5, 1, 1); } ctx.restore(); }
      else if (kl > 0.02) { const c = PAPIER[(i + k) % 6]; P(ctx, x - 0.75, y, 1.5, 1.25, "#3a332c"); P(ctx, x - 1.25, y + 1.25, 2.5 * kl, 2.5 * kl, c); lueur(11, "255,170,90", 0.34 * kl); }
      if (kg > 0.02 && (k < 2 || i % 2)) { const [c, l] = LAMP[(i + k * 2) % 5], r = 4.1 * kg; ctx.save(); ctx.translate(x, y); ctx.rotate(bal * 0.8); P(ctx, -0.25, 0, 0.5, 1.5, "#4a4238"); P(ctx, -1.5, 1.25, 3, 0.75, "#4a3222"); ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(0, 1.75 + r * 0.95, r, r * 0.95, 0, 0, TAU); ctx.fill(); ctx.fillStyle = l; ctx.globalAlpha = 0.45 + 0.5 * nk; ctx.beginPath(); ctx.ellipse(0, 1.75 + r * 0.95, r * 0.5, r * 0.8, 0, 0, TAU); ctx.fill(); ctx.globalAlpha = 0.28; ctx.fillStyle = "#3a1c14"; for (let z = 1; z < 5; z++) { const v = 1.75 + r * 1.9 * z / 5, w = r * Math.sqrt(Math.max(0, 1 - Math.pow((v - 1.75 - r * 0.95) / (r * 0.95), 2))); ctx.fillRect(-w, v, w * 2, 0.5); } ctx.globalAlpha = 1; P(ctx, -1, 1.5 + r * 1.9, 2, 0.75, "#4a3222"); ctx.restore(); lueur(19, "255,176,96", 0.40 * kg); }
    }
  });
}
/* Le lustre (une image) et la boule (peinte) se relaient au même crochet : l'un remonte pendant que l'autre descend. `k` : la part de la boule. */
export function pendus(ctx, zm, now, nk, k) {
  const [x, y, z] = ET.LUSTRE, X = x * T, Y = (y - z - PLUS) * T, un = ease(clamp(1 - k * 2, 0, 1)), deux = ease(clamp(k * 2 - 1, 0, 1));
  if (un > 0.01) { ctx.save(); ctx.globalAlpha = un; ctx.translate(0, -(1 - un) * 34); ctx.save(); ctx.translate(0, -Math.round(PLUS * T)); BA.piece(ctx, "t_lustre", zm, nk); ctx.restore(); if (nk > 0.03) { ctx.globalCompositeOperation = "lighter"; const g = ctx.createRadialGradient(X, Y - 3, 0, X, Y - 3, 34); g.addColorStop(0, `rgba(255,206,128,${(0.40 * nk * un).toFixed(3)})`); g.addColorStop(1, "rgba(255,170,90,0)"); ctx.fillStyle = g; ctx.fillRect(X - 34, Y - 37, 68, 68); for (const [r, h, nb, dec] of [[0.80, 0.10, 8, 0], [0.44, 0.42, 5, 0.3]]) for (let i = 0; i < nb; i++) { const a = TAU * (i + dec) / nb, fx = X + Math.cos(a) * r * T, fy = Y - Math.sin(a) * r * T - (h + 0.27) * T, f = 1 + 0.14 * Math.sin(now / 90 + i * 2.3) + 0.08 * Math.sin(now / 47 + i * 5); const q = ctx.createRadialGradient(fx, fy, 0, fx, fy, 5.5 * f); q.addColorStop(0, `rgba(255,236,176,${(0.95 * nk).toFixed(3)})`); q.addColorStop(0.35, `rgba(255,186,92,${(0.5 * nk).toFixed(3)})`); q.addColorStop(1, "rgba(255,140,60,0)"); ctx.fillStyle = q; ctx.fillRect(fx - 7, fy - 7, 14, 14); } }
    ctx.globalCompositeOperation = "source-over"; for (let i = 0; i < 3; i++) { const p = Math.floor(now / 700 + i / 3), u = (now / 700 + i / 3) % 1, a = h2(p, i) * TAU, r = (h2(p, i + 5) > 0.5 ? 0.8 : 0.44) * T, sx = X + Math.cos(a) * r, sy = Y + Math.sin(a) * r, w = 2.6 * Math.sin(u * Math.PI); P(ctx, sx - w / 2, sy - 0.25, w, 0.5, "#ffffff"); P(ctx, sx - 0.25, sy - w / 2, 0.5, w, "#ffffff"); } ctx.restore(); }
  if (deux > 0.01) { const r = 10, by = Y - 2 - (1 - deux) * 34; ctx.save(); ctx.globalAlpha = deux; P(ctx, X - 0.25, by - r - 9, 0.75, 9.5, "#3a3a44"); P(ctx, X - 1.75, by - r - 1.5, 3.5, 2, "#8b949c"); for (let j = 0; j < 14; j++) { const v = -1 + (j + 0.5) / 7, w = Math.sqrt(1 - v * v), n = Math.max(4, Math.round(w * 16)); for (let i = 0; i < n * 2; i++) { const a = (i / (n * 2)) * TAU + now / 2600, c = Math.cos(a); if (c < 0.04) continue; const px = Math.sin(a) * w * r, e = clamp(0.32 + 0.42 * (c * 0.7 - v * 0.6 - Math.sin(a) * 0.45), 0, 1), id = h2(i, j), fl = Math.pow(Math.max(0, Math.sin(now / 260 + id * 40)), 14); const [cr, cg, cb] = COUL[(id * 6) | 0], m = 0.30; const q = (b, t) => Math.round(clamp((46 + 190 * e) * (1 - m) + (46 + 190 * e) * t / 255 * m * 1.5 + 200 * fl + b, 0, 255)); ctx.fillStyle = `rgb(${q(0, cr)},${q(6, cg)},${q(16, cb)})`; const wq = Math.max(0.5, w * r * TAU / (n * 2) * c - 0.12); ctx.fillRect(X + px - wq / 2, by + v * r - 0.62, wq, 1.24); } }
    if (nk > 0.05) { ctx.globalCompositeOperation = "lighter"; const g = ctx.createRadialGradient(X, by, 4, X, by, 30); g.addColorStop(0, `rgba(220,230,255,${(0.34 * nk * deux).toFixed(3)})`); g.addColorStop(1, "rgba(180,200,255,0)"); ctx.fillStyle = g; ctx.fillRect(X - 30, by - 30, 60, 60); } ctx.restore(); }
}
/* Les pétales qui tombent sur une belle danse. `L2` : { x, y, z, vx, a, c } en cases ; on les fait vivre et on les peint ici. */
export function petales(ctx, L2, dt, now) { for (let i = L2.length - 1; i >= 0; i--) { const p = L2[i]; p.z -= dt * 0.75; p.x += (p.vx + Math.sin(now / 480 + p.a) * 0.35) * dt; if (p.z <= 0) { p.sol = (p.sol || 0) + dt; p.z = 0; p.vx = 0; if (p.sol > 2.4) { L2.splice(i, 1); continue; } } const s = Math.sin(now / 260 + p.a * 3); ctx.globalAlpha = p.sol ? clamp(1 - (p.sol - 1.4), 0, 1) : 1; ctx.fillStyle = p.c; ctx.beginPath(); ctx.ellipse(p.x * T, (p.y - p.z) * T, 1.5, p.sol ? 0.8 : 0.4 + 0.8 * Math.abs(s), p.a + s * 0.5, 0, TAU); ctx.fill(); } ctx.globalAlpha = 1; }
/* Le disque tourne : son étiquette, et trois notes qui sortent du pavillon. */
export function gramo(ctx, now, q, D) {
  const x = (ET.GRAMO.x + 0.60) * T, y = (ET.GRAMO.y + 0.42 - 1.11) * T, a = now / 300; ctx.fillStyle = D.id === "disco" ? "#ff4a8c" : D.id === "tango" ? "#d9364a" : D.id === "valse" ? "#e8b84a" : D.id === "java" ? "#5aa84a" : "#ff8a3a"; ctx.beginPath(); ctx.ellipse(x, y, 1.9, 1.9, 0, 0, TAU); ctx.fill(); if (q.t > 0) { P(ctx, x + Math.cos(a) * 1.1 - 0.25, y + Math.sin(a) * 1.1 - 0.25, 0.75, 0.75, "#fff4d8"); ctx.strokeStyle = "rgba(255,255,255,0.35)"; ctx.lineWidth = 0.5; ctx.beginPath(); ctx.arc(x, y, 3.8, a, a + 0.8); ctx.stroke(); ctx.beginPath(); ctx.arc(x, y, 3.8, a + Math.PI, a + Math.PI + 0.8); ctx.stroke(); }
  if (q.t <= 0) return; for (let i = 0; i < 3; i++) { const u = (now / 2600 + i / 3) % 1, nx = (ET.GRAMO.x + 0.30) * T - u * 16 + Math.sin(u * 7 + i) * 3, ny = (ET.GRAMO.y - 1.7) * T - u * 20; ctx.save(); ctx.globalAlpha = Math.sin(u * Math.PI) * 0.9; P(ctx, nx - 0.5, ny - 0.5, 3, 2.5, "#3a2418"); P(ctx, nx, ny, 2, 1.5, "#ffe08a"); P(ctx, nx + 1.75, ny - 5, 0.75, 5.5, "#ffe08a"); if (i & 1) P(ctx, nx + 2.5, ny - 5, 1.75, 1, "#ffe08a"); ctx.restore(); }
}
