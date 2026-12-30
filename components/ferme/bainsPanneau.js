/* =============================================================================
   bainsPanneau.js — LE GRAND TOBOGGAN VU DE LA SALLE : LE PLAN DE SON PARCOURS, ET L'EAU QUI FILE DANS SES TRONÇONS DE VERRE (2026-12-24).
   -----------------------------------------------------------------------------
   Guillaume : « la manière dont le toboggan est peint n'est pas suffisamment évocatrice du magnifique parcours extérieur qu'on fait dans le grand toboggan. »
   · LE PANNEAU, sous la plateforme (`B.PANNEAU`) : une plaque émaillée, la façade, la vallée, et le tube qui sort, tourne deux fois au-dessus des arbres et revient. Une
     lumière y refait la descente, sans fin.
   · L'EAU : les tuyaux sont rendus par Blender (`tuyau`, tools/blender/bains.py) ; ici on ne fait courir que des filets d'eau, dans les tronçons de verre. ⚠️ Les longueurs
     (2,7 de résine, 1,55 de verre) et le lissage sont ceux de `tuyau` : les changer d'un côté sans l'autre met l'eau dans la résine.
   · Quand un ami est dans le tube, son ombre passe derrière le verre.
   ========================================================================== */
import * as B from "./bains";
const T = 16, TAU = Math.PI * 2, RESINE = { "": ["#e8a52a", "#ffd47a", "#a8650f"], corail: ["#ee7f92", "#ffc2cc", "#b34a62"], minuit: ["#d23c34", "#ff9a8a", "#86201c"] };
/* Le même lissage que `lisse` (piscine.py) : Catmull-Rom, `n` pas par segment. */
function lisse(P, n) { const o = []; for (let i = 0; i < P.length - 1; i++) { const a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(P.length - 1, i + 2)]; for (let k = 0; k < n; k++) { const t = k / n, t2 = t * t, t3 = t2 * t; o.push(b.map((_, j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3))); } } o.push(P[P.length - 1]); return o; }

/* ── LE PANNEAU ── */
const PW = B.PANNEAU.w * T, PH = B.PANNEAU.h * T;
// le parcours, en pixels de panneau : la plateforme, la montée, la sortie par la façade, deux boucles dehors, le retour, le lagon
const PARCOURS = lisse([[9, 24], [15, 22], [22, 17.5], [31, 14], [40, 12], [50, 10], [60, 11], [68, 15], [70, 21], [64, 25], [56, 23], [54, 17.5], [60, 14.5], [69, 17], [75, 24], [71, 31], [61, 32], [51, 31], [41, 32], [31, 34], [22, 36.5]], 8), CUM = (() => { const L = [0]; for (let i = 1; i < PARCOURS.length; i++) L.push(L[i - 1] + Math.hypot(PARCOURS[i][0] - PARCOURS[i - 1][0], PARCOURS[i][1] - PARCOURS[i - 1][1])); return L; })();
const auPlan = (u) => { const s = Math.max(0, Math.min(1, u)) * CUM[CUM.length - 1]; let i = CUM.findIndex((v) => v >= s); if (i < 1) i = 1; const k = (s - CUM[i - 1]) / Math.max(1e-6, CUM[i] - CUM[i - 1]), a = PARCOURS[i - 1], b = PARCOURS[i]; return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]; };
const PLAN = new Map();
function peindrePlan(z, pal, mots) {
  const cle = z + pal + mots[0], v = PLAN.get(cle); if (v) return v; const c = document.createElement("canvas"); c.width = Math.round(PW * z); c.height = Math.round(PH * z); const g = c.getContext("2d"), [R0, R1, R2] = RESINE[pal] || RESINE[""]; g.scale(c.width / PW, c.height / PH);
  const rr = (x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
  g.fillStyle = "#5d3c1c"; rr(0, 0, PW, PH, 2.5); g.fill(); g.fillStyle = "#c98f35"; rr(0.6, 0.6, PW - 1.2, PH - 1.2, 2.2); g.fill(); g.fillStyle = "#f3cf72"; rr(0.6, 0.6, PW - 1.2, 1, 0.6); g.fill(); g.save(); rr(2, 2, PW - 4, PH - 4, 1.4); g.clip();
  const ciel = g.createLinearGradient(0, 0, 0, PH); ciel.addColorStop(0, "#1d6f86"); ciel.addColorStop(0.55, "#7cc6c0"); ciel.addColorStop(1, "#f6e2b0"); g.fillStyle = ciel; g.fillRect(0, 0, PW, PH); g.fillStyle = "#fff2c4"; g.beginPath(); g.arc(75, 9, 3.4, 0, TAU); g.fill();
  for (const [y, h, k, col] of [[27, 5, 0.09, "#5a9f94"], [31, 4, 0.13, "#3f8a5e"], [35, 3, 0.2, "#2f6f49"]]) { g.fillStyle = col; g.beginPath(); g.moveTo(0, PH); for (let x = 0; x <= PW; x += 2) g.lineTo(x, y + Math.sin(x * k + y) * h * 0.5 + Math.sin(x * k * 2.3) * h * 0.25); g.lineTo(PW, PH); g.fill(); }
  for (const [x, y, s] of [[49, 38, 1.1], [57, 39.5, 1.3], [66, 38.5, 1.2], [75, 39.5, 1.4], [80, 37, 1]]) { g.fillStyle = "#1f5138"; g.beginPath(); g.moveTo(x - 3 * s, y); g.lineTo(x, y - 8 * s); g.lineTo(x + 3 * s, y); g.fill(); g.fillStyle = "#3b7f52"; g.beginPath(); g.moveTo(x - 2.4 * s, y - 1); g.lineTo(x, y - 8 * s); g.lineTo(x, y - 1); g.fill(); }
  // la salle, en coupe : le mur de l'est, trois baies, le lagon
  g.fillStyle = "#f7ecd0"; g.fillRect(2, 11, 38, 32); g.fillStyle = "#1f7f7c"; g.beginPath(); g.moveTo(2, 11.5); g.lineTo(42, 11.5); g.lineTo(42, 9.5); g.quadraticCurveTo(21, 3.5, 2, 9.5); g.fill(); g.fillStyle = "#e0a63c"; g.fillRect(2, 11.2, 40, 0.8); g.fillStyle = "#d9c79c"; g.fillRect(38.6, 12, 2, 30);
  for (const x of [6, 17, 28]) { g.fillStyle = "#bfe3df"; g.beginPath(); g.moveTo(x, 27); g.lineTo(x, 18); g.arc(x + 3.8, 18, 3.8, Math.PI, 0); g.lineTo(x + 7.6, 27); g.fill(); g.strokeStyle = "#c98f35"; g.lineWidth = 0.6; g.stroke(); }
  g.fillStyle = "#1f8f8a"; g.beginPath(); g.ellipse(17, 38.5, 13, 3.6, 0, 0, TAU); g.fill(); g.fillStyle = "#5fe0dc"; g.beginPath(); g.ellipse(17, 38.2, 11.8, 2.7, 0, 0, TAU); g.fill(); g.strokeStyle = "#ffffff"; g.lineWidth = 0.5; for (const [x, y, w] of [[12, 38, 3], [21, 39, 3.5], [16, 37, 2]]) { g.beginPath(); g.moveTo(x - w / 2, y); g.quadraticCurveTo(x, y - 0.9, x + w / 2, y); g.stroke(); }
  g.fillStyle = "#1f7f7c"; g.fillRect(5, 25.4, 9, 1.4); g.fillRect(6, 26, 1, 10); g.fillRect(12, 26, 1, 10);   // la plateforme
  // le tube : l'ombre, le cerne, la résine, le reflet ; il passe devant et derrière lui-même, on le peint donc morceau par morceau
  const n = PARCOURS.length - 1, tr = (a, b, w, col, dx = 0, dy = 0, cap = "round") => { g.strokeStyle = col; g.lineWidth = w; g.lineCap = cap; g.lineJoin = "round"; g.beginPath(); for (let i = a; i <= b; i++) g[i === a ? "moveTo" : "lineTo"](PARCOURS[i][0] + dx, PARCOURS[i][1] + dy); g.stroke(); };
  tr(40, n - 24, 3.6, "rgba(20,60,50,0.22)", 0.8, 3.2); for (let a = 0; a < n; a += 10) { const b = Math.min(n, a + 11); tr(a, b, 5.4, "#3a2410", 0, 0, a ? "butt" : "round"); tr(a, b, 4.1, R0, 0, 0, a ? "butt" : "round"); tr(a, b, 1.2, R2, 0, 1.4, "butt"); tr(a, b, 0.9, R1, 0, -1.05, "butt"); }
  for (let a = 14; a < n - 6; a += 26) tr(a, a + 5, 3.7, "#bfeaf4", 0, 0, "butt"), tr(a, a + 5, 1.1, "#4fb6e0", 0, 1, "butt");
  g.fillStyle = "rgba(8,38,46,0.82)"; rr(44, 3.4, 26, 0.1, 0); g.font = "800 5.4px Futura, 'Century Gothic', 'Trebuchet MS', sans-serif"; g.textBaseline = "middle"; g.textAlign = "left"; const l = g.measureText(mots[0]).width; rr(3.6, 2.8, l + 5, 7.2, 1.8); g.fillStyle = "#0c2c34"; g.fill(); g.fillStyle = "#ffd25a"; g.fillText(mots[0], 6.1, 6.6);
  g.font = "700 4.2px Futura, 'Century Gothic', 'Trebuchet MS', sans-serif"; const w2 = g.measureText(mots[1]).width; g.fillStyle = "#0c2c34"; rr(PW - w2 - 17, PH - 9.4, w2 + 5, 6, 1.6); g.fill(); g.fillStyle = "#fff6dc"; g.fillText(mots[1], PW - w2 - 14.5, PH - 6.2);
  g.restore(); g.fillStyle = "rgba(255,255,255,0.13)"; g.beginPath(); g.moveTo(8, 2); g.lineTo(26, 2); g.lineTo(12, PH - 2); g.lineTo(2, PH - 2); g.lineTo(2, 20); g.fill();   // l'émail qui brille
  if (PLAN.size > 6) PLAN.clear(); PLAN.set(cle, c); return c;
}
export function panneau(ctx, zm, nk, now, pal, mots) {
  const R = B.PANNEAU, x = R.x * T, y = (R.y - R.z - R.h) * T, S = ctx.imageSmoothingEnabled; ctx.fillStyle = "rgba(20,30,36,0.24)"; ctx.fillRect(x + 7, R.y * T - 8, PW - 4, 7);   // son ombre sur le sol, entre les poteaux
  for (const q of [6, PW - 8]) { ctx.fillStyle = "#6f7c82"; ctx.fillRect(x + q, y + PH - 1, 2, R.z * T + 1); ctx.fillStyle = "#aab6ba"; ctx.fillRect(x + q, y + PH - 1, 0.6, R.z * T + 1); }
  const c = peindrePlan(Math.max(2, Math.ceil(zm - 0.01)), pal, mots); ctx.imageSmoothingEnabled = Math.abs(zm - Math.round(zm)) > 0.01; ctx.drawImage(c, x, y, PW, PH); ctx.imageSmoothingEnabled = S; if (nk > 0.01) { ctx.fillStyle = `rgba(10,18,46,${(0.42 * nk).toFixed(3)})`; ctx.fillRect(x, y, PW, PH); }
  const u = (now / 6800) % 1.25; if (u < 1) for (let i = 0; i < 9; i++) { const v = u - i * 0.011; if (v < 0) break; const [px, py] = auPlan(v), r = 1.7 - i * 0.16; ctx.globalAlpha = 1 - i / 9; ctx.fillStyle = i ? "#fff2b8" : "#ffffff"; ctx.beginPath(); ctx.arc(x + px, y + py, r, 0, TAU); ctx.fill(); } ctx.globalAlpha = 1;
}

/* ── L'EAU DANS LE VERRE ── */
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], norme = (a) => { const l = Math.hypot(...a) || 1; return a.map((v) => v / l); }, crois = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
function suite(P0) {                                                    // en repère de Blender : y vers le nord, z vers le haut ; rendu à l'écran : (x, −y − z)
  const P = lisse(P0.map((q) => [q[0], -q[1], q[2]]), 9), D = [0]; for (let i = 1; i < P.length; i++) D.push(D[i - 1] + Math.hypot(...sub(P[i], P[i - 1]))); const L = D[D.length - 1], verre = []; for (let s = 0, k = 0; s < L - 0.05; k++) { let e = Math.min(L, s + (k % 2 ? 1.55 : 2.7)); if (L - e < 0.9) e = L; if (k % 2) verre.push([s, e]); s = e; }
  const au = (s) => { let i = D.findIndex((v) => v > s); if (i < 1) i = D.length - 1; const a = P[i - 1], b = P[i], d = norme(sub(b, a)), u = norme(crois(d, [0, 0, 1])), v = crois(u, d), k = (s - D[i - 1]) / Math.max(1e-6, D[i] - D[i - 1]); return { p: a.map((q, j) => q + (b[j] - q) * k), u, v }; }; return { L, verre, au };
}
let SUITES = null;
const pose = (q, lat, bas) => { const x = q.p.map((v, j) => v + q.u[j] * lat - q.v[j] * bas); return [x[0] * T, (-x[1] - x[2]) * T]; };
/* `quoi` : "basse", le retour au lagon ; `gens` : pour chaque ami dans le tube, depuis combien de secondes. */
export function eauDuTube(ctx, quoi, now, nk, gens = []) {
  if (!SUITES) SUITES = { basse: suite(B.TOBO.basse) }; const S = SUITES[quoi], V = 9; ctx.lineCap = "round";
  for (const [a, b] of S.verre) {
    for (let i = 0; i < 7; i++) { const s = (now / 1000 * V * (0.8 + 0.06 * i) + i * 0.91) % (b - a + 0.5), s0 = Math.max(a, a + s - 0.5), s1 = Math.min(b, a + s); if (s1 - s0 < 0.05) continue; const lat = ((i * 5) % 7 - 3) * 0.13, [x0, y0] = pose(S.au(s0), lat, 0.72), [x1, y1] = pose(S.au(s1), lat, 0.72); ctx.strokeStyle = `rgba(${nk > 0.5 ? "190,240,255" : "255,255,255"},${0.45 + 0.1 * (i % 4)})`; ctx.lineWidth = i % 3 ? 0.75 : 1.25; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); }
    for (const t of gens) { const s = (B.partTube(t) * B.TUBE.long - (B.TUBE.long - 18)) / 18 * S.L;      // un ami revient : son ombre passe dans le verre juste avant qu'il jaillisse
      if (s < a - 0.8 || s > b + 0.8) continue; const c0 = Math.max(a, s - 0.7), c1 = Math.min(b, s + 0.7); if (c1 <= c0) continue; const [x0, y0] = pose(S.au(c0), 0, 0.35), [x1, y1] = pose(S.au(c1), 0, 0.35); ctx.strokeStyle = "rgba(30,22,34,0.62)"; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); }
  }
  ctx.lineCap = "butt";
}
