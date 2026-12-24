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
export const ANCRES = { horloge: [1016 / 2480, 780.8 / 1760, 49.6 / 2480], cheminee: [748.8 / 2480, 364 / 1760] };
export function drawAiguilles(ctx, r, min) {
  const cx = r.left + ANCRES.horloge[0] * r.dw, cy = r.top + ANCRES.horloge[1] * r.dh, R = ANCRES.horloge[2] * r.dw, u = r.dw / 496;
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.lineCap = "round"; ctx.strokeStyle = "#1c2f38";
  for (const [a, l, w] of [[(min / 720) * 2 * Math.PI, 0.52, 1.1], [(min / 60) * 2 * Math.PI, 0.80, 0.7]]) { ctx.lineWidth = Math.max(1, w * u); ctx.beginPath(); ctx.moveTo(cx - Math.sin(a) * R * 0.14, cy + Math.cos(a) * R * 0.14); ctx.lineTo(cx + Math.sin(a) * R * l, cy - Math.cos(a) * R * l); ctx.stroke(); }
  ctx.fillStyle = "#d9a23c"; ctx.beginPath(); ctx.arc(cx, cy, Math.max(1, 1.1 * u), 0, 7); ctx.fill(); ctx.restore();
}

/* ── LES GUIRLANDES DE LA TERRASSE (2026-12-24, lot 2) ────────────────────
   Quatre fils entre les mâts du modèle (`tools/blender/piscine.py`, `terrasse`). ⚠️ Pas `BA.drawGuinguette` : celle-là est une image cuite, elle ne bouge
   pas, et « guirlandes qui doivent pas être fixes mais s'animer en oscillant naturellement ». Le fil se balance d'un bloc (une période lente, le milieu plus
   que les bouts), un frisson court par-dessus. `lx, sud` : le coin du bâtiment, en cases de la ville. `bulbes` : où déclarer les verres allumés. */
const MATS_PONT = [[0.75, 1.9], [0.75, 4.9], [6.5, 4.9], [8.3, 1.0]], Z_PONT = 5.3 + 2.05 + 0.14 + 1.96, TEINTES_PONT = ["#ffd98a", "#ffb870", "#ff9a86", "#ffe9b8"];
export function guirlandesPont(ctx, lx, sud, now, nuit, vent, bulbes) {
  const p = MATS_PONT.map(([x, y]) => [(lx + x) * T, (sud - y - Z_PONT) * T]);
  p.forEach((a, k) => {
    const b = p[(k + 1) % 4], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(4, Math.round(L / 9)), V = 1 + vent * 1.6;
    const pt = (u) => { const s = 4 * u * (1 - u); return [a[0] + (b[0] - a[0]) * u + (Math.sin(now / 1500 + k * 2 + u * 2.1) * 1.7 + Math.sin(now / 610 + u * 7 + k) * 0.6) * s * V, a[1] + (b[1] - a[1]) * u + (L * 0.10 + Math.sin(now / 900 + u * 5 + k) * 0.6 * V) * s]; };
    ctx.strokeStyle = nuit > 0.5 ? "#1c2238" : "#3f382f"; ctx.lineWidth = 0.75; ctx.beginPath(); for (let i = 0; i <= 16; i++) { const [x, y] = pt(i / 16); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke();
    for (let i = 1; i < n; i++) { const [x, y] = pt(i / n), c = TEINTES_PONT[(i + k) % 4], f = 0.9 + 0.1 * Math.sin(now / 240 + i * 5.3 + k); ctx.fillStyle = "#33291f"; ctx.fillRect(x - 0.5, y, 1, 1); ctx.fillStyle = nuit > 0.25 ? c : "#fff3d6"; ctx.fillRect(x - 1, y + 1, 2, 2); if (nuit > 0.05 && bulbes) bulbes.push({ x: x - 0.5, y: y + 1, k: 0.85 * f }); }
  });
}

/* ── LA GRANDE AFFICHE ────────────────────────────────────────────────────
   2026-12-24 (lot 2), Guillaume : « annonce plus belle et soignée ». Une réclame de bains de mer de 1930 : le disque du soleil en anneaux, les montagnes
   de la vallée, le bâtiment et son reflet, les vagues en écailles, une plongeuse, les lettres droites et larges, le cadre à gradins. La même au bord du
   chantier (`panneau`, petite : des lettres en pixels, sans cadre ni plongeuse) et en grand à l'écran (`PiscineAnnonce.js`).
   `tx` : { titre, sur, date, badge } ; `im` : l'image du bâtiment fini. */
const DECO = '"Futura", "Century Gothic", "Trebuchet MS", sans-serif';
export function drawAffiche(ctx, x, y, w, h, tx, im, panneau) {      // `panneau` : les réflecteurs pendent sur le haut de l'affiche
  ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip(); const u = h / 686, TAU = Math.PI * 2, X = (v) => x + v * w, Y = (v) => y + v * h;
  // le ciel, du bleu profond au crème, et le soleil : un disque, quatre anneaux, des rayons qui s'effilent
  const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, panneau ? "#3fa6a8" : "#17596a"); g.addColorStop(0.34, "#3fa3a4"); g.addColorStop(0.62, "#f3cf86"); g.addColorStop(0.8, "#fbe8b8"); ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
  const cx = X(0.60), cy = Y(0.58), R = h * 0.36; for (let k = 0; k < 28; k++) { const a = (k / 28) * TAU + 0.05, L = R * (k % 2 ? 3.2 : 2.3); ctx.fillStyle = k % 2 ? "rgba(255,236,178,0.16)" : "rgba(255,214,130,0.22)"; ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * R, cy + Math.sin(a) * R); ctx.lineTo(cx + Math.cos(a - 0.05) * L, cy + Math.sin(a - 0.05) * L); ctx.lineTo(cx + Math.cos(a + 0.05) * L, cy + Math.sin(a + 0.05) * L); ctx.fill(); }
  for (const [r, c] of [[1.30, "rgba(255,226,150,0.35)"], [1.15, "rgba(255,205,112,0.55)"], [1.0, "#f7a94a"], [0.84, "#fbc35e"], [0.66, "#fdd988"]]) { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(cx, cy, R * r, 0, TAU); ctx.fill(); }
  // les montagnes : trois plans, l'arête éclairée du côté du soleil
  for (const [k, c, lum] of [[0, "#7fb3b2", "#a9cfc6"], [1, "#4b8f94", "#74b0ab"], [2, "#2c6b74", "#3d8287"]]) {
    const n = 7 + k * 2, y0 = 0.80, S = []; for (let i = 0; i <= n; i++) S.push([i / n + (hash(i, k, 11) - 0.5) * 0.07, y0 - (0.27 - k * 0.07) * (0.45 + 0.55 * hash(i, k, 12)) * (i % 2 ? 1 : 0.42)]);
    ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(X(-0.02), Y(1)); for (const [a, b] of S) ctx.lineTo(X(a), Y(b)); ctx.lineTo(X(1.02), Y(1)); ctx.fill(); ctx.fillStyle = lum; for (let i = 1; i < n; i += 2) { const [a, b] = S[i], q = a < 0.6 ? S[i + 1] : S[i - 1]; ctx.beginPath(); ctx.moveTo(X(a), Y(b)); ctx.lineTo(X(q[0]), Y(q[1])); ctx.lineTo(X(a + (q[0] - a) * 0.30), Y(q[1] + 0.02)); ctx.fill(); }
  }
  // l'eau, puis le bâtiment et son reflet, découpé en lames qui ondulent
  const eau = Y(0.80), e = ctx.createLinearGradient(0, eau, 0, y + h); e.addColorStop(0, "#3fb3b0"); e.addColorStop(1, "#0f4a58"); ctx.fillStyle = e; ctx.fillRect(x, eau, w, h);
  if (im && (im.naturalWidth || im.width)) {
    const iw = im.naturalWidth || im.width, ih = im.naturalHeight || im.height, bw = w * (panneau ? 0.60 : 0.55), bh = (bw * ih) / iw, bx = X(panneau ? 0.21 : 0.33), pied = 0.115 * bh, s = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = "high";
    ctx.save(); ctx.globalAlpha = 0.34; const L = Math.max(2, h / 90); for (let d = 0; d < h * 0.2; d += L) { const sy = ih * (1 - pied / bh) - (d / bh) * ih * 1.5; if (sy < L) break; ctx.drawImage(im, 0, sy - 2, iw, Math.max(1, (L / bh) * ih * 1.5), bx + Math.sin(d / (h * 0.012)) * w * 0.0035 * (1 + d / (h * 0.08)), eau + d, bw, L); } ctx.restore();
    ctx.drawImage(im, bx, eau + h * 0.012 - bh + pied, bw, bh); ctx.imageSmoothingEnabled = s;
  }
  // les vagues en écailles, trois rangs, un liseré d'écume
  for (let k = 0; k < 3; k++) { const r = w * (0.040 + 0.010 * k), y0 = Y(0.880 + 0.034 * k); for (let i = -1; i * r * 1.72 < w + r * 2; i++) { const a = x + i * r * 1.72 + (k % 2) * r * 0.86; for (const [q, c] of [[1, ["#2f9c9d", "#1e7a84", "#125564"][k]], [0.74, ["#49b6b2", "#2f929a", "#1b6976"][k]], [0.46, ["#6fcbc2", "#46a9ac", "#27808b"][k]]]) { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(a, y0 + r * 0.55, r * q, Math.PI, TAU); ctx.fill(); } ctx.strokeStyle = "rgba(253,246,224,0.85)"; ctx.lineWidth = Math.max(1, 2.2 * u); ctx.beginPath(); ctx.arc(a, y0 + r * 0.55, r, Math.PI * 1.06, Math.PI * 1.94); ctx.stroke(); } }
  ctx.fillStyle = "#0f4a58"; ctx.fillRect(x, Y(panneau ? 0.875 : 0.905), w, h);
  if (!panneau) { mouettes(ctx, X, Y, u); plongeuse(ctx, X(0.195), Y(0.565), h * 0.40); }
  const pix = (s0, a, b, l, hMax, coul, ombre) => { const s = Math.max(1, Math.min(Math.floor(l / Math.max(1, PF.pixelTextWidth(s0))), Math.floor(hMax / 7))); for (const [i, j] of [[-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [1, -1], [-1, 1], [1, 1]]) PF.drawPixelText(ctx, mkAffiche, s0, a + i * s, b + j * s, s, ombre, ombre); PF.drawPixelText(ctx, mkAffiche, s0, a, b, s, coul, ombre); };
  // les lettres : larges et espacées ; un nom libre se resserre jusqu'à tenir (`l`), une ombre d'or le décolle du ciel
  const lettre = (s0, a, b, taille, l, coul, ombre, esp) => { let s = taille; const mes = () => { ctx.font = `700 ${s}px ${DECO}`; let v = 0; for (const c of s0) v += ctx.measureText(c).width + s * esp; return v - s * esp; }; let v = mes(); if (v > l) { s *= l / v; v = mes(); } ctx.textAlign = "left"; ctx.textBaseline = "alphabetic"; for (const [d, c] of ombre ? [[s * 0.055, ombre], [0, coul]] : [[0, coul]]) { let q = a - v / 2; ctx.fillStyle = c; for (const ch of s0) { ctx.fillText(ch, q + d, b + d); q += ctx.measureText(ch).width + s * esp; } } return [v, s]; };
  if (panneau) { let date = tx.date; while (PF.pixelTextWidth(date) > w * 0.94 && date.includes(" ")) date = date.slice(date.indexOf(" ") + 1);   // 2026-12-24 — vu de loin (cran 1), un pixel par point ne suffit plus : « DANS 2 JOURS » plutôt qu'une phrase coupée des deux bouts
    pix(tx.titre, X(0.5), Y(0.285), w * 0.95, h * 0.16, "#fff6dc", "#123f4a"); pix(date, X(0.5), Y(0.965), w * 0.92, h * 0.075, "#ffe9b0", "#0b3440"); }
  else {
    if (tx.sur) lettre(tx.sur, X(0.5), Y(0.098), 23 * u, w * 0.7, "#f8d58a", null, 0.42);
    const [v, s] = lettre(tx.titre, X(0.5), Y(0.225), 88 * u, w * 0.86, "#fff6dc", "#c9822e", 0.06);
    for (const q of [-1, 1]) { const a = X(0.5) + q * (v / 2 + s * 0.1), b = X(0.5) + q * w * 0.45; if (q * (b - a) > 60 * u) { ctx.fillStyle = "#f8d58a"; for (const d of [0.30, 0.42]) ctx.fillRect(Math.min(a + q * 10 * u, b), Y(0.225) - s * d, Math.abs(b - a) - 10 * u, 2.4 * u); } }
    lettre(tx.date, X(0.5), Y(0.951), 27 * u, w * 0.8, "#ffe9b0", null, 0.30);
  }
  if (tx.badge) { const bx = X(0.885), by = Y(panneau ? 0.58 : 0.47), r = h * (panneau ? 0.17 : 0.105); ctx.fillStyle = "#8e1f1a"; ctx.beginPath(); for (let k = 0; k <= 48; k++) { const a = (k / 48) * TAU, q = r * (k % 2 ? 1.02 : 1.16); ctx.lineTo(bx + Math.cos(a) * q, by + Math.sin(a) * q + 3 * u); } ctx.fill(); ctx.fillStyle = "#d8392d"; ctx.beginPath(); for (let k = 0; k <= 48; k++) { const a = (k / 48) * TAU, q = r * (k % 2 ? 1.0 : 1.13); ctx.lineTo(bx + Math.cos(a) * q, by + Math.sin(a) * q); } ctx.fill(); ctx.strokeStyle = "#ffe0a0"; ctx.lineWidth = Math.max(1, 2.5 * u); ctx.beginPath(); ctx.arc(bx, by, r * 0.82, 0, TAU); ctx.stroke(); if (panneau) pix(tx.badge, bx, by + r * 0.3, r * 1.5, r * 0.8, "#fff6dc", "#8e1f1a"); else lettre(tx.badge, bx, by + r * 0.24, r * 0.72, r * 1.4, "#fff6dc", "#8e1f1a", 0.02); }
  if (!panneau) {      // le cadre : la marge de papier, deux filets, un éventail à gradins dans chaque coin
    const m = 17 * u; ctx.strokeStyle = "#fdf3d6"; ctx.lineWidth = m * 2; ctx.strokeRect(x, y, w, h); ctx.strokeStyle = "#c9822e"; ctx.lineWidth = 2.6 * u; ctx.strokeRect(x + m + 5 * u, y + m + 5 * u, w - 2 * m - 10 * u, h - 2 * m - 10 * u); ctx.strokeStyle = "#123f4a"; ctx.lineWidth = 1.6 * u; ctx.strokeRect(x + m * 0.55, y + m * 0.55, w - m * 1.1, h - m * 1.1);
    for (const [a, b, p, q] of [[x, y, 1, 1], [x + w, y, -1, 1], [x, y + h, 1, -1], [x + w, y + h, -1, -1]]) { ctx.save(); ctx.translate(a, b); ctx.scale(p, q); ctx.fillStyle = "#fdf3d6"; for (const [l, k] of [[74, 26], [58, 42], [42, 58], [26, 74]]) ctx.fillRect(0, 0, l * u, k * u); ctx.fillStyle = "#c9822e"; for (let i = 0; i < 5; i++) { const n = (i + 0.5) / 5 * (Math.PI / 2); ctx.beginPath(); ctx.moveTo(12 * u, 12 * u); ctx.arc(12 * u, 12 * u, 42 * u, n - 0.09, n + 0.09); ctx.fill(); } ctx.fillStyle = "#123f4a"; ctx.beginPath(); ctx.arc(12 * u, 12 * u, 11 * u, 0, TAU); ctx.fill(); ctx.restore(); }
  }
  ctx.restore();
}
function mouettes(ctx, X, Y, u) { ctx.strokeStyle = "#fff6dc"; ctx.lineCap = "round"; for (const [a, b, s, r] of [[0.36, 0.36, 24, -0.1], [0.41, 0.31, 16, 0.12], [0.80, 0.33, 18, 0.08]]) { ctx.save(); ctx.translate(X(a), Y(b)); ctx.rotate(r); ctx.lineWidth = 3.4 * u; ctx.beginPath(); ctx.moveTo(-s * u, -s * 0.28 * u); ctx.quadraticCurveTo(-s * 0.45 * u, -s * 0.62 * u, 0, 0); ctx.quadraticCurveTo(s * 0.45 * u, -s * 0.62 * u, s * u, -s * 0.28 * u); ctx.stroke(); ctx.restore(); } }
/* La plongeuse : un corps d'un seul trait, l'arc d'un saut de l'ange. Chaque membre est une ligne qui a une épaisseur en chacun de ses points ; deux tons, l'ombre
   du côté opposé au soleil. `L` : sa longueur, des mains aux pieds. */
function plongeuse(ctx, x, y, L) {
  const membre = (P, c) => { const pt = (t) => { const n = P.length - 1, i = Math.min(n - 1, Math.floor(t * n)), f = t * n - i, q = [P[Math.max(0, i - 1)], P[i], P[i + 1], P[Math.min(n, i + 2)]]; return [0, 1, 2].map((k) => { const [a, b, d, e] = q.map((v) => v[k]); return 0.5 * (2 * b + (d - a) * f + (2 * a - 5 * b + 4 * d - e) * f * f + (3 * b - a - 3 * d + e) * f * f * f); }); }; const G = [], D = []; for (let i = 0; i <= 40; i++) { const t = i / 40, a = pt(t), b = pt(Math.min(1, t + 0.02)), z = pt(Math.max(0, t - 0.02)), dx = b[0] - z[0], dy = b[1] - z[1], n = Math.hypot(dx, dy) || 1; G.push([a[0] - (dy / n) * a[2], a[1] + (dx / n) * a[2]]); D.push([a[0] + (dy / n) * a[2], a[1] - (dx / n) * a[2]]); } ctx.fillStyle = c; ctx.beginPath(); [...G, ...D.reverse()].forEach(([a, b], i) => (i ? ctx.lineTo(a, b) : ctx.moveTo(a, b))); ctx.fill(); };
  ctx.save(); ctx.translate(x, y); ctx.scale(L / 100, L / 100);
  // de la pointe des pieds (en haut à gauche) aux mains (en bas à droite) : le corps cambré
  const peau = "#f2b98a", ombre = "#cf8a5c", rouge = "#d8392d", rougeO = "#9d211b";
  membre([[-34, -50, 1.0], [-30, -40, 2.4], [-26, -28, 2.7], [-20, -14, 4.2], [-15, -4, 5.2]], ombre); membre([[-29, -53, 1.0], [-26, -42, 2.5], [-22, -30, 2.8], [-16, -15, 4.4], [-11, -4, 5.4]], peau);      // les jambes
  membre([[14, 23, 2.4], [6, 36, 1.9], [-5, 45, 1.2], [-9, 48, 1.0]], ombre);                                                                                             // le bras du fond, ouvert
  membre([[-13.5, -8, 6.0], [-9, 1, 5.8], [-3, 9, 4.6], [4, 17, 5.6], [11, 23, 5.0]], rougeO); membre([[-12, -8.5, 5.0], [-7.4, 0, 4.8], [-1.4, 8, 3.7], [5.4, 15.6, 4.6], [12, 21.4, 3.6]], rouge);     // le maillot
  membre([[-13, -1.5, 0.7], [-6, 5, 0.7], [-1, 4, 0.7]], "#fff6dc");                                                                                                      // la ceinture blanche
  membre([[10, 21, 3.4], [15, 26, 2.6], [18, 28, 2.4]], peau); ctx.fillStyle = peau; ctx.beginPath(); ctx.ellipse(21.5, 30.5, 5.4, 4.6, 0.7, 0, 7); ctx.fill();                // le cou, la tête
  ctx.fillStyle = "#fff6dc"; ctx.beginPath(); ctx.ellipse(20.2, 29.4, 5.9, 5.1, 0.7, Math.PI * 0.72, Math.PI * 1.86); ctx.fill(); ctx.fillStyle = "#17596a"; ctx.beginPath(); ctx.arc(24.3, 31.6, 0.7, 0, 7); ctx.fill();   // le bonnet, l'œil
  membre([[13, 20, 2.8], [24, 18, 2.2], [35, 21, 1.7], [44, 26, 1.1], [48, 28.5, 0.9]], peau);                                                                            // le bras du devant
  ctx.strokeStyle = "rgba(255,246,220,0.75)"; ctx.lineWidth = 0.9; ctx.lineCap = "round"; for (const [a, b, l] of [[-42, -58, 14], [-36, -62, 10], [-46, -48, 9]]) { ctx.beginPath(); ctx.moveTo(a, b); ctx.lineTo(a - l * 0.42, b - l); ctx.stroke(); }      // l'élan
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
