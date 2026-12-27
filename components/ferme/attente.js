/* =============================================================================
   attente.js — L'ÉCRAN D'ATTENTE DES GRANDS LIEUX (2026-12-27)
   -----------------------------------------------------------------------------
   Guillaume, devant « The cathedral is loading… » : « est un peu cheap ». Le lieu se dessine pendant qu'il arrive : une rosace dont les verres s'allument un à un (la cathédrale), une coupole vue d'en dessous dont les caissons se dorent (la mairie).
   Chaque verre allumé est une VRAIE part de ce qui est arrivé (`u`, de 0 à 1), jamais une animation qui fait semblant.
   Pur dessin, en pixels d'écran ; rien n'est chargé pour le peindre : c'est justement l'écran de quand rien n'est là.
   ========================================================================== */
const TAU = Math.PI * 2, clamp = (v, a, b) => (v < a ? a : v > b ? b : v), doux = (u) => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); };
const VERRES = ["#2f5fc4", "#b3273a", "#2c8a6a", "#d99a2b", "#6b3fa8", "#2f7fc0", "#c4472c", "#3a9a55"];
const melange = (c, k) => { const n = parseInt(c.slice(1), 16), f = (d) => Math.round(((n >> d) & 255) * k + [16, 8, 0].indexOf(d) * 0 + 14 * (1 - k)); return `rgb(${f(16)},${f(8)},${f(0) + Math.round(8 * (1 - k))})`; };
/* Un verre : sa forme, sa couleur, et de combien il est allumé ; allumé, il a un cœur plus clair, comme un verre épais. */
function verre(g, trace, c, k, cx, cy, r) { g.beginPath(); trace(); g.fillStyle = melange(c, 0.16 + 0.84 * k); g.fill(); if (k > 0.02) { const d = g.createRadialGradient(cx, cy, 0, cx, cy, r); d.addColorStop(0, `rgba(255,240,205,${0.55 * k})`); d.addColorStop(1, "rgba(255,240,205,0)"); g.fillStyle = d; g.fill(); } }
/* Dans l'ordre où ils s'allument : du cœur vers le bord, un tour après l'autre. `k(i)` : la part du i-ème sur `n`. */
const part = (u, i, n) => doux((u * (n + 1.5) - i) / 1.5);
export function rosace(g, X, Y, R, u, t) {
  const n1 = 12, n2 = 12, n = 1 + n1 + n2 * 2; g.save(); g.translate(X, Y); g.lineJoin = "round";
  const lueur = g.createRadialGradient(0, 0, R * 0.2, 0, 0, R * 1.9); lueur.addColorStop(0, `rgba(120,110,190,${0.20 * u})`); lueur.addColorStop(1, "rgba(120,110,190,0)"); g.fillStyle = lueur; g.fillRect(-R * 2, -R * 2, R * 4, R * 4);
  g.beginPath(); g.arc(0, 0, R, 0, TAU); g.fillStyle = "#1b151d"; g.fill();
  for (let i = 0; i < n2; i++) {                            // au bord : des quatre-feuilles, et entre elles des écoinçons
    const a = TAU * (i + 0.5) / n2 - TAU / 4, r = R * 0.815, x = r * Math.cos(a), y = r * Math.sin(a), q = R * 0.135, k = part(u, 1 + n1 + i, n), v = 0.94 + 0.06 * Math.sin(t / 700 + i * 2.1);
    verre(g, () => { for (let j = 0; j < 4; j++) { const b = a + TAU * j / 4; g.moveTo(x + q * 0.52 * Math.cos(b) + q * 0.56, y + q * 0.52 * Math.sin(b)); g.arc(x + q * 0.52 * Math.cos(b), y + q * 0.52 * Math.sin(b), q * 0.56, 0, TAU); } }, VERRES[(i * 3 + 1) % 8], k * v, x, y, q * 1.2);
    const b = TAU * i / n2 - TAU / 4, s = R * 0.90; verre(g, () => g.arc(s * Math.cos(b), s * Math.sin(b), R * 0.046, 0, TAU), VERRES[(i * 5 + 3) % 8], part(u, 1 + n1 + n2 + i, n), s * Math.cos(b), s * Math.sin(b), R * 0.05);
  }
  for (let i = 0; i < n1; i++) {                            // les pétales
    const a = TAU * i / n1 - TAU / 4, l = TAU / n1 * 0.40, r0 = R * 0.255, r1 = R * 0.535, v = 0.94 + 0.06 * Math.sin(t / 900 + i * 1.3), xm = R * 0.50 * Math.cos(a), ym = R * 0.50 * Math.sin(a);
    verre(g, () => { g.moveTo(r0 * Math.cos(a - l * 0.7), r0 * Math.sin(a - l * 0.7)); g.lineTo(r1 * Math.cos(a - l), r1 * Math.sin(a - l)); g.arc(r1 * Math.cos(a) * Math.cos(l), r1 * Math.sin(a) * Math.cos(l), r1 * Math.sin(l), a - TAU / 4, a + TAU / 4); g.lineTo(r0 * Math.cos(a + l * 0.7), r0 * Math.sin(a + l * 0.7)); g.closePath(); }, VERRES[(i * 5) % 8], part(u, 1 + i, n) * v, xm, ym, R * 0.20);
  }
  verre(g, () => { for (let j = 0; j < 6; j++) { const b = TAU * j / 6; g.moveTo(R * 0.10 * Math.cos(b) + R * 0.075, R * 0.10 * Math.sin(b)); g.arc(R * 0.10 * Math.cos(b), R * 0.10 * Math.sin(b), R * 0.075, 0, TAU); } g.moveTo(R * 0.08, 0); g.arc(0, 0, R * 0.08, 0, TAU); }, "#d99a2b", part(u, 0, n), 0, 0, R * 0.2);
  g.strokeStyle = "#6d6272"; for (const [r, w] of [[1, 0.030], [0.965, 0.008], [0.655, 0.014], [0.215, 0.016]]) { g.lineWidth = R * w; g.beginPath(); g.arc(0, 0, R * r, 0, TAU); g.stroke(); }
  g.restore();
}
/* La coupole de la mairie, vue d'en dessous : quatre rangs de caissons qui se dorent, puis l'oculus où le jour se lève. */
export function coupole(g, X, Y, R, u, t) {
  const N = 16, C = [[0.98, 0.79], [0.77, 0.62], [0.60, 0.48], [0.465, 0.375]], n = N * C.length + 1; g.save(); g.translate(X, Y);
  const l = g.createRadialGradient(0, 0, R * 0.1, 0, 0, R * 1.8); l.addColorStop(0, `rgba(210,190,130,${0.18 * u})`); l.addColorStop(1, "rgba(210,190,130,0)"); g.fillStyle = l; g.fillRect(-R * 2, -R * 2, R * 4, R * 4); g.beginPath(); g.arc(0, 0, R * 1.02, 0, TAU); g.fillStyle = "#cdbf9f"; g.globalAlpha = 0.16 + 0.50 * u; g.fill(); g.globalAlpha = 1;
  C.forEach(([r1, r0], j) => { for (let i = 0; i < N; i++) { const a = TAU * i / N - TAU / 4, d = TAU / N * 0.40, k = part(u, j * N + i, n), m = (r0 + r1) / 2 * R, x = m * Math.cos(a), y = m * Math.sin(a); g.beginPath(); g.arc(0, 0, r1 * R, a - d, a + d); g.arc(0, 0, r0 * R, a + d, a - d, true); g.closePath(); g.fillStyle = melange("#3c6d58", 0.22 + 0.78 * k); g.fill(); g.beginPath(); g.arc(x, y, (r1 - r0) * R * 0.22, 0, TAU); g.fillStyle = melange("#e8b54e", 0.14 + 0.86 * k * (0.94 + 0.06 * Math.sin(t / 600 + i))); g.fill(); } });
  const o = g.createRadialGradient(0, 0, 0, 0, 0, R * 0.32), k = part(u, n - 1, n), c = 0.25 + 0.75 * k; o.addColorStop(0, `rgba(${Math.round(236 * c)},${Math.round(240 * c)},${Math.round(250 * c)},1)`); o.addColorStop(1, `rgba(${Math.round(160 * c)},${Math.round(190 * c)},${Math.round(224 * c)},1)`); g.beginPath(); g.arc(0, 0, R * 0.32, 0, TAU); g.fillStyle = o; g.fill();
  g.strokeStyle = "#8a6a30"; g.lineWidth = R * 0.03; g.stroke(); g.lineWidth = R * 0.008; g.beginPath(); for (let i = 0; i < 8; i++) { g.moveTo(0, 0); g.lineTo(R * 0.31 * Math.cos(TAU * i / 8), R * 0.31 * Math.sin(TAU * i / 8)); } g.stroke(); g.restore();
}
/* L'écran entier. `m` : { dessin, titre, mots : quelques phrases, une seule à la fois }. `a` : son opacité ; `depuis` : depuis combien de millisecondes il est là. */
export function peindreAttente(g, W, H, m, u, depuis, a) {
  if (a <= 0.003) return; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = a; const d = g.createRadialGradient(W / 2, H * 0.42, 0, W / 2, H * 0.42, Math.hypot(W, H) * 0.6); d.addColorStop(0, "#1c1520"); d.addColorStop(1, "#0a070c"); g.fillStyle = d; g.fillRect(0, 0, W, H);
  /* le dessin et ses mots n'apparaissent qu'au bout d'un tiers de seconde : quand tout est déjà là, on ne voit qu'un fondu */
  const v = doux((depuis - 320) / 380); if (v > 0) { g.globalAlpha = a * v; const e = Math.min(W, H), R = e * (W > H ? 0.25 : 0.29), Y = H * 0.41, bas = Y + R * 1.18; m.dessin(g, W / 2, Y, R, clamp(u, 0, 1), depuis);
    g.textAlign = "center"; g.textBaseline = "alphabetic"; const f = Math.round(clamp(e / 24, 15, 40)); g.fillStyle = "#ead9ae"; g.font = `${f}px Georgia, "Times New Roman", serif`; if ("letterSpacing" in g) g.letterSpacing = `${(f * 0.06).toFixed(1)}px`; g.fillText(m.titre, W / 2, bas + f * 1.25); if ("letterSpacing" in g) g.letterSpacing = "0px";
    const l = Math.min(W * 0.5, R * 1.7), y = bas + f * 1.85; g.fillStyle = "rgba(234,217,174,.20)"; g.fillRect(W / 2 - l / 2, y, l, Math.max(1, e / 500)); g.fillStyle = "#d9a94a"; g.fillRect(W / 2 - l / 2, y, l * clamp(u, 0, 1), Math.max(1, e / 500));
    if (m.mots && m.mots.length) { const T = 4200, i = Math.floor(depuis / T), q = (depuis % T) / T, p = doux(q / 0.12) * (1 - doux((q - 0.90) / 0.10)), h = Math.round(f * 0.62); g.globalAlpha = a * v * p * 0.85; g.fillStyle = "#c9bca4"; g.font = `italic ${h}px Georgia, "Times New Roman", serif`; const txt = m.mots[(i + (m.k | 0)) % m.mots.length], L = []; let li = ""; for (const w of txt.split(" ")) { const z = li ? li + " " + w : w; if (g.measureText(z).width > W * 0.86 && li) { L.push(li); li = w; } else li = z; } L.push(li); L.forEach((x, j) => g.fillText(x, W / 2, y + h * (2.2 + j * 1.4))); }
  } g.restore();
}
