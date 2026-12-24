/* =============================================================================
   piscineArt.js — CE QUI SE DESSINE AUTOUR DE LA PISCINE (2026-12-22) : le sol du chantier, le parvis en vagues, la grande affiche,
   l'horloge de la tour. Le bâtiment est une image (`TOWN_BITMAPS.piscine1` … `piscine6`), les engins sont des volumes (`enginsArt.js`).
   `piscine.js` dit où et quand. ⚠️ Rien ici ne lit l'heure ni le réseau : tout arrive en paramètre. Se regarde en jeu (menu dev, étape forcée).
   ========================================================================== */
import * as PI from "./piscine";
import * as PF from "./pixelFont";

const T = 16;
const hash = (x, y, s) => { let h = Math.imul(x | 0, 0x27d4eb2d) ^ Math.imul((y | 0) + 0x165667b1, 0x85ebca77) ^ Math.imul(s | 0, 0xc2b2ae3d); h ^= h >>> 15; h = Math.imul(h, 0x2c1b3c6d); return ((h ^ (h >>> 13)) >>> 0) / 4294967296; };
const lisse = (t) => t * t * (3 - 2 * t);
const bruit = (x, y, s) => { const X = Math.floor(x), Y = Math.floor(y), u = lisse(x - X), v = lisse(y - Y), a = hash(X, Y, s), b = hash(X + 1, Y, s), c = hash(X, Y + 1, s), d = hash(X + 1, Y + 1, s); return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; };

/* ── LE SOL ───────────────────────────────────────────────────────────────
   Cuit dans les blocs du sol (`paintTownGroundTile`), sous la neige et la pluie. Un canevas par étape, en px d'art : la zone du chantier et
   le parvis jusqu'à la rue. */
const SX = PI.SITE.x, SY = PI.SITE.y - 1, SW = PI.SITE.w, SH = PI.PARVIS.y + PI.PARVIS.h - SY;
const PISTE = { x0: 214.4, x1: 217.6 };                                     // la piste des camions, du portail à la rue
const TERRE = [[92, 64, 42], [107, 76, 50], [122, 88, 59], [139, 103, 71]], GRAVIER = [[158, 146, 122], [176, 163, 137], [192, 179, 152], [206, 194, 168]], TERREAU = [[84, 63, 44], [96, 73, 50], [107, 82, 57], [118, 93, 66]];
const SOLS = new Map();
export function solCanvas(etape, mk) {
  const cle = Math.max(1, Math.min(6, etape)); if (SOLS.has(cle)) return SOLS.get(cle);
  const W = SW * T, H = SH * T, c = mk(W, H), g = c.getContext("2d"), im = g.createImageData(W, H), D = im.data, P = PI.PARVIS, S = PI.SITE;
  const met = (o, q, a = 255) => { D[o] = q[0]; D[o + 1] = q[1]; D[o + 2] = q[2]; D[o + 3] = a; };
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const o = (j * W + i) * 4, x = SX + (i + 0.5) / T, y = SY + (j + 0.5) / T;
    if (cle >= 5 && x >= P.x && x < P.x + P.w && y >= P.y && y < P.y + P.h) { met(o, mosaique(i - (P.x - SX) * T, j - (P.y - SY) * T, P.w * T, P.h * T)); continue; }
    if (cle >= 6) continue;
    // la terre : tout l'enclos, un bord rongé par l'herbe ; dehors, la piste des camions jusqu'à la rue
    const b = Math.min(x - S.x, S.x + S.w - x, y - S.y, S.y + S.h - y), r = bruit(x * 1.3, y * 1.3, 5) * 0.9 + bruit(x * 4, y * 4, 6) * 0.4;
    const piste = y >= S.y + S.h - 0.6 ? Math.min(x - PISTE.x0, PISTE.x1 - x) + 0.5 : -9;
    if (Math.max(b, piste) < r - 0.35) continue;
    const n = bruit(x * 0.8, y * 0.8, 1) * 0.5 + bruit(x * 2.6, y * 2.6, 2) * 0.32 + hash(i, j, 3) * 0.18;
    const route = cle >= 2 && (piste > -1 || (y > 28.2 + Math.sin(x * 0.7) * 0.2 && y < 30.1 + Math.sin(x * 0.5 + 2) * 0.2));
    const pal = route ? GRAVIER : cle === 5 ? TERREAU : TERRE; let q = pal[Math.min(3, Math.floor(n * 4.6 - 0.3 < 0 ? 0 : n * 4.6 - 0.3))];
    // les traces de chenilles et de pneus : deux bandes de crampons
    const ty = y - 29.1, tx = x - (PISTE.x0 + PISTE.x1) / 2, bande = (v) => Math.abs(Math.abs(v) - 0.55) < 0.2;
    if ((bande(ty + Math.sin(x * 0.35) * 0.25) && x < PISTE.x1 && y < 30.4 && (i + (j & 1)) % 4 < 2) || (piste > -1 && bande(tx) && (j + (i & 1)) % 4 < 2)) q = q.map((v) => v * 0.8);
    if (hash(i >> 1, j >> 1, 9) > 0.988) q = hash(i >> 1, j >> 1, 10) > 0.5 ? [186, 176, 158] : [70, 52, 38];                     // des cailloux
    if (cle === 5 && hash(i, j >> 1, 12) > 0.93 - 0.1 * bruit(x, y, 13)) q = [112 + 30 * hash(i, j, 14), 158, 74];                    // le gazon semé qui lève
    met(o, q);
  }
  g.putImageData(im, 0, 0); SOLS.set(cle, c); return c;
}
/* LE PARVIS : le pavé portugais des bords de mer, en crème et bleu-vert — des vagues qui montent de la rue vers la porte, un filet d'or, et au
   milieu un médaillon : une rose des vents dans des ronds dans l'eau. Une tesselle fait trois pixels. */
function mosaique(i, j, W, H) {
  const tx = Math.floor(i / 3), ty = Math.floor(j / 3), x = tx * 3 + 1.5, y = ty * 3 + 1.5, joint = i % 3 === 2 || j % 3 === 2, k = 0.92 + 0.14 * hash(tx, ty, 21), m = Math.min(x, W - x, y, H - y);
  const creme = [226, 214, 188], eau = [74, 142, 144], fonce = [42, 96, 106], or = [201, 154, 66]; let q;
  const dx = x - W / 2, dy = y - H * 0.55, d = Math.hypot(dx, dy), a = Math.atan2(dy, dx);
  if (m < 4) q = fonce; else if (m < 7) q = or; else if (m < 11) q = creme;
  else if (d < 33) {
    const et = (n, r0, r1, t) => { const s = Math.abs(((((a + t) / (2 * Math.PI)) * n) % 1 + 1) % 1 - 0.5) * 2; return d < r1 + (r0 - r1) * s; };
    q = d > 30 ? or : d > 27 ? fonce : et(4, 26, 5, Math.PI / 4) ? (((a + 7) % (Math.PI / 2)) > Math.PI / 4 ? or : [226, 184, 96]) : et(4, 17, 5, 0) ? fonce : Math.floor(d / 4) % 2 ? eau : creme;
  } else { const f = (y + 7 * Math.sin((x / 48) * 2 * Math.PI)) / 14; q = ((f % 1) + 1) % 1 < 0.5 ? creme : eau; }
  return q.map((v) => v * (joint ? 0.80 : k));
}
export function drawSolTile(ctx, x, y, px, py, etape, mk) {
  if (x < SX || y < SY || x >= SX + SW || y >= SY + SH) return;
  ctx.drawImage(solCanvas(etape, mk), (x - SX) * T, (y - SY) * T, T, T, px, py, T, T);
}

/* ── L'HORLOGE DE LA TOUR ─────────────────────────────────────────────────
   Le cadran est dans l'image (ses repères dans `ancres-6.json`, 80 px par case) ; ses aiguilles donnent l'heure du jeu. */
export const ANCRES = { horloge: [1016 / 2480, 588.8 / 1360, 49.6 / 2480], cheminee: [748.8 / 2480, 128 / 1360] };
export function drawAiguilles(ctx, r, min) {
  const cx = r.left + ANCRES.horloge[0] * r.dw, cy = r.top + ANCRES.horloge[1] * r.dh, R = ANCRES.horloge[2] * r.dw, u = r.dw / 496;
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.lineCap = "round"; ctx.strokeStyle = "#1c2f38";
  for (const [a, l, w] of [[(min / 720) * 2 * Math.PI, 0.52, 1.1], [(min / 60) * 2 * Math.PI, 0.80, 0.7]]) { ctx.lineWidth = Math.max(1, w * u); ctx.beginPath(); ctx.moveTo(cx - Math.sin(a) * R * 0.14, cy + Math.cos(a) * R * 0.14); ctx.lineTo(cx + Math.sin(a) * R * l, cy - Math.cos(a) * R * l); ctx.stroke(); }
  ctx.fillStyle = "#d9a23c"; ctx.beginPath(); ctx.arc(cx, cy, Math.max(1, 1.1 * u), 0, 7); ctx.fill(); ctx.restore();
}

/* ── LA GRANDE AFFICHE ────────────────────────────────────────────────────
   Une affiche de bains de mer : le soleil en rayons, le bâtiment, les vagues, la date. La même au bord du chantier, dans la rue et en grand
   à l'écran (`PiscineAnnonce.js`). `tx` : { titre, sous, date, badge } ; `im` : l'image du bâtiment fini. */
export function drawAffiche(ctx, x, y, w, h, tx, im, panneau) {      // `panneau` : les réflecteurs pendent sur le haut de l'affiche
  ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
  const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, "#f8c765"); g.addColorStop(0.55, "#fbe3a8"); g.addColorStop(1, "#fdf2d2"); ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
  const cx = x + w * 0.44, cy = y + h * 0.80, R = Math.hypot(w, h); ctx.fillStyle = "rgba(240,142,58,0.42)";
  for (let k = 0; k < 18; k++) { const a = Math.PI + (k / 18) * Math.PI + 0.03; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(a) * R, cy + Math.sin(a) * R); ctx.lineTo(cx + Math.cos(a + Math.PI / 36) * R, cy + Math.sin(a + Math.PI / 36) * R); ctx.fill(); }
  if (im && (im.naturalWidth || im.width)) { const bw = w * (panneau ? 0.70 : 0.74), bh = bw * 272 / 496, s = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = "high"; ctx.drawImage(im, x + w * 0.045, y + h * 0.90 - bh, bw, bh); ctx.imageSmoothingEnabled = s; }
  for (const [k, c] of [[0, "#5fb9b4"], [1, "#2f9190"], [2, "#1d6470"]]) { ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(x, y + h); for (let i = 0; i <= 48; i++) ctx.lineTo(x + (w * i) / 48, y + h * (0.835 + k * 0.05) + Math.sin(i * 0.78 + k * 2.1) * h * 0.016); ctx.lineTo(x + w, y + h); ctx.fill(); }
  const texte = (t, X, Y, l, coul, ombre, hMax) => { const s = Math.max(1, Math.min(Math.floor(l / Math.max(1, PF.pixelTextWidth(t))), hMax ? Math.floor(hMax / 7) : 1e9));   // `hMax` (2026-12-24) : le nom est libre, un nom court sortait par le haut
     PF.drawPixelText(ctx, mkAffiche, t, X, Y, s, coul, ombre); return s; };
  // le titre, sous les réflecteurs du panneau (ils pendent sur le haut de l'affiche), cerné de crème : il passe devant la cheminée
  if (!panneau) texte(tx.titre, x + w * 0.5, y + h * 0.155, w * 0.90, "#b52a22", "#fff3cf", h * 0.145);
  else { const s = Math.max(1, Math.min(Math.floor((w * 0.96) / Math.max(1, PF.pixelTextWidth(tx.titre))), Math.floor((h * 0.17) / 7))), Y = y + h * 0.265; for (const [i, j] of [[-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [1, -1], [-1, 1], [1, 1]]) PF.drawPixelText(ctx, mkAffiche, tx.titre, x + w * 0.5 + i * s, Y + j * s, s, "#fff3cf", "#fff3cf"); PF.drawPixelText(ctx, mkAffiche, tx.titre, x + w * 0.5, Y, s, "#b52a22", "#fff3cf"); }
  texte(tx.date, x + w * 0.5, y + h * 0.965, w * 0.90, "#fff6dc", "#123f4a");
  if (tx.badge) { const bx = x + w * 0.87, by = y + h * 0.56, r = h * 0.185; ctx.fillStyle = "#b52a22"; ctx.beginPath(); for (let k = 0; k <= 40; k++) { const a = (k / 40) * 2 * Math.PI, q = r * (k % 2 ? 1.0 : 1.12); ctx.lineTo(bx + Math.cos(a) * q, by + Math.sin(a) * q); } ctx.fill(); ctx.fillStyle = "#d8392d"; ctx.beginPath(); ctx.arc(bx, by, r * 0.90, 0, 7); ctx.fill(); texte(tx.badge, bx, by + r * 0.24, r * 1.6, "#fff6dc", "#7d1814"); }
  ctx.restore();
}
const mkAffiche = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; };
/* L'affiche du panneau de chantier, gardée tant que rien n'y change ; en px d'écran, posée en `multiply` : les réflecteurs peints et leurs
   ombres restent devant. Le cadre de papier, en fractions de l'image `piscinePanneau`. */
export const PAPIER = { x: 0.56 / 6.8, y: 0.86 / 5.2, w: 5.68 / 6.8, h: 3.04 / 5.2 };
const AFFICHES = new Map();
export function afficheCanvas(cle, w, h, tx, im) {
  const k = `${cle}|${w}|${h}|${tx.titre}|${tx.date}|${tx.badge}|${im ? 1 : 0}`; let c = AFFICHES.get(k);
  if (!c) { if (AFFICHES.size > 6) AFFICHES.clear(); c = mkAffiche(w, h); drawAffiche(c.getContext("2d"), 0, 0, w, h, tx, im, true); AFFICHES.set(k, c); }
  return c;
}

/* ── L'ŒIL AU HUBLOT ──────────────────────────────────────────────────────
   Tout l'écran sauf un disque devient la planche ; un cercle de laiton, ses huit vis, un reflet. `k` de 0 à 1 : le visage s'approche. */
export function drawHublot(ctx, w, h, k, rMax) {      // `rMax` : au-delà, le disque montrerait la clôture qu'on vient de traverser
  const mn = Math.min(w, h), R0 = Math.max(mn * 0.30, Math.min(mn * 0.44, rMax || 1e9)), R = R0 + (1 - k) * Math.hypot(w, h) * 0.75, cx = w / 2, cy = h / 2, e = R0 * 0.085;
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = "#d9cba8"; ctx.beginPath(); ctx.rect(0, 0, w, h); ctx.arc(cx, cy, R, 0, 2 * Math.PI, true); ctx.fill();
  ctx.save(); ctx.beginPath(); ctx.rect(0, 0, w, h); ctx.arc(cx, cy, R, 0, 2 * Math.PI, true); ctx.clip(); const p = R0 * 0.32; for (let x = cx % p; x < w; x += p) { ctx.fillStyle = "rgba(90,70,44,0.45)"; ctx.fillRect(x, 0, 3, h); ctx.fillStyle = "rgba(255,248,226,0.35)"; ctx.fillRect(x + 3, 0, 2, h); } ctx.restore();
  const cercle = (r, l, c) => { ctx.lineWidth = l; ctx.strokeStyle = c; ctx.beginPath(); ctx.arc(cx, cy, r, 0, 2 * Math.PI); ctx.stroke(); };
  cercle(R + e * 0.5, e * 1.25, "#3a2a14"); cercle(R + e * 0.5, e, "#c48f35"); cercle(R + e * 0.78, e * 0.22, "#f0cf7f"); cercle(R + e * 0.12, e * 0.2, "#7d5718");
  for (let i = 0; i < 8; i++) { const a = (i / 8) * 2 * Math.PI + 0.39, x = cx + Math.cos(a) * (R + e * 0.5), y = cy + Math.sin(a) * (R + e * 0.5); ctx.fillStyle = "#5e4114"; ctx.beginPath(); ctx.arc(x, y, e * 0.24, 0, 7); ctx.fill(); ctx.strokeStyle = "#f0cf7f"; ctx.lineWidth = e * 0.07; ctx.beginPath(); ctx.moveTo(x - e * 0.14, y - e * 0.1); ctx.lineTo(x + e * 0.14, y + e * 0.1); ctx.stroke(); }
  const g = ctx.createRadialGradient(cx, cy, R * 0.72, cx, cy, R); g.addColorStop(0, "rgba(20,16,30,0)"); g.addColorStop(1, "rgba(20,16,30,0.5)"); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,0.20)"; ctx.lineWidth = R * 0.05; ctx.lineCap = "round"; ctx.beginPath(); ctx.arc(cx, cy, R * 0.9, -2.7, -2.0); ctx.stroke(); ctx.restore();
}

/* ── 2026-12-24 — LA PRAIRIE, TANT QUE RIEN N'EST DÉCIDÉ ──────────────────
   L'écriteau planté au bord de la rue : deux pieux, une planche, une feuille épinglée où l'on a esquissé le paquebot ; le vent en soulève le coin.
   `x, y` : le pied, en px d'art ; `t` : les secondes ; `vent` de 0 à 1. */
const ECR = { w: 26, h: 27 };
export function drawEcriteau(ctx, x, y, t, vent, neige) {
  const X = Math.round(x), Y = Math.round(y - ECR.h), r = (c, a, b, w, h) => { ctx.fillStyle = c; ctx.fillRect(X + a, Y + b, w, h); };
  r("rgba(20,26,14,0.30)", 1, 26, 25, 2);
  for (const a of [3, 21]) { r("#4a2f1c", a - 1, 3, 4, 24); r("#8a5c36", a, 4, 2, 22); r("#a87546", a, 4, 1, 21); r("#c08a56", a - 0, 3, 2, 1); }
  r("#4a2f1c", 0, 5, 26, 15); r("#9a6a40", 1, 6, 24, 13); r("#b07d4d", 1, 6, 24, 1); r("#83562f", 1, 12, 24, 1); r("#83562f", 1, 18, 24, 1); r("#7a4e2a", 6, 8, 3, 1); r("#7a4e2a", 17, 15, 4, 1);
  // la feuille : le papier, l'esquisse (la coque, la tour, la verrière), la punaise rouge
  r("#cfc2a0", 5, 8, 17, 11); r("#f7efd8", 5, 7, 16, 11); r("#7fa7a6", 6, 14, 14, 1); r("#3d7f86", 7, 11, 5, 3); r("#e9dcbb", 7, 12, 5, 1); r("#3d7f86", 12, 9, 2, 5); r("#8fc3c4", 14, 11, 5, 3); r("#3d7f86", 14, 11, 5, 1); r("#d8702c", 19, 12, 1, 2); r("#b9a987", 7, 16, 9, 1); r("#c0392b", 12, 7, 2, 1); r("#e8604e", 12, 6, 1, 1);
  const c = Math.round((0.5 + 0.5 * Math.sin(t * 5.1)) * 2.4 * vent); if (c > 0) { r("#9a6a40", 21 - c, 18 - c, c, c); r("#e2d6b4", 20 - c, 17 - c, c, 1); }
  if (neige) { r("#f3f7fb", 0, 3, 26, 2); r("#dbe6f0", 1, 5, 24, 1); }
}
/* L'écriteau en grand : trois maquettes épinglées sur la planche, une par couleur. */
export function drawTroisMaquettes(g, w, h, ims) {
  g.save(); const f = g.createLinearGradient(0, 0, 0, h); f.addColorStop(0, "#a5744a"); f.addColorStop(1, "#83562f"); g.fillStyle = f; g.fillRect(0, 0, w, h);
  for (let k = 0; k < 5; k++) { const y = (k * h) / 5; g.fillStyle = "rgba(52,30,14,.55)"; g.fillRect(0, y, w, 5); g.fillStyle = "rgba(255,226,180,.16)"; g.fillRect(0, y + 5, w, 4); for (let i = 0; i < 9; i++) { g.strokeStyle = `rgba(66,38,18,${0.10 + 0.10 * hash(i, k, 3)})`; g.lineWidth = 2 + 3 * hash(i, k, 4); g.beginPath(); const y0 = y + 14 + hash(i, k, 5) * (h / 5 - 22); g.moveTo(0, y0); for (let x = 0; x <= w; x += 60) g.lineTo(x, y0 + Math.sin(x * 0.006 + k * 2 + i) * 7); g.stroke(); } }
  const P = [[0.215, 0.53, -0.055], [0.785, 0.54, 0.05], [0.5, 0.46, 0.012]], C = [["#cfe9f2", "#f8e6bd"], ["#ffd9c4", "#fdeccb"], ["#23365f", "#6f86ad"]], ordre = [0, 2, 1];
  for (let k = 0; k < 3; k++) {
    const i = ordre[k], im = ims[i], [px, py, a] = P[k], W = w * 0.40, H = W * 0.64; g.save(); g.translate(px * w, py * h); g.rotate(a); g.shadowColor = "rgba(30,16,6,.55)"; g.shadowBlur = 26; g.shadowOffsetY = 12; g.fillStyle = "#fffaf0"; g.fillRect(-W / 2, -H / 2, W, H); g.shadowColor = "transparent";
    const m = 14, q = g.createLinearGradient(0, -H / 2, 0, H / 2); q.addColorStop(0, C[i][0]); q.addColorStop(1, C[i][1]); g.fillStyle = q; g.fillRect(-W / 2 + m, -H / 2 + m, W - 2 * m, H - 2 * m); g.fillStyle = "#7fae5c"; g.fillRect(-W / 2 + m, H * 0.30, W - 2 * m, H / 2 - m - H * 0.30);
    if (im && im.complete && im.naturalWidth) { const bw = W * 0.86, bh = (bw * im.naturalHeight) / im.naturalWidth; g.imageSmoothingEnabled = true; g.imageSmoothingQuality = "high"; g.drawImage(im, -bw / 2, H * 0.40 - bh, bw, bh); }
    g.fillStyle = "rgba(60,20,12,.35)"; g.beginPath(); g.arc(4, -H / 2 + 9, 11, 0, 7); g.fill(); g.fillStyle = "#c0392b"; g.beginPath(); g.arc(0, -H / 2 + 3, 12, 0, 7); g.fill(); g.fillStyle = "#ee8272"; g.beginPath(); g.arc(-4, -H / 2 - 1, 4, 0, 7); g.fill(); g.restore();
  }
  g.restore();
}
