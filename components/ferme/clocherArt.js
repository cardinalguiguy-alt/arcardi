/* =============================================================================
   clocherArt.js — PEINDRE LA CHAMBRE DES CLOCHES (2026-12-25)
   -----------------------------------------------------------------------------
   Le décor est un rendu (`tools/blender/clocher.py`, `tools/build-clocher.py`), posé pièce par pièce par `nefArt.js` sous le préfixe `cl-` ; ici, ce qui BOUGE : les cloches et
   leurs roues, les battants, les cordes et leur poignée de laine, le balancier et les rouages, les pigeons, la chouette, le jour qui passe entre les abat-sons, et la vallée
   derrière la tour.
   ⚠️ UNE CLOCHE A VINGT-NEUF IMAGES, de six en six degrés, chacune rendue dans la lumière de la pièce ; entre deux, on tourne l'image de trois degrés au plus : le reflet reste
   à sa place, la cloche tourne dessous. Tourner une seule image ferait tourner sa lumière avec elle.
   ⚠️ AUCUNE RÈGLE DE JEU ICI (`clocher.js`, `clocherJeu.js`), aucun message.
   ========================================================================== */
import * as K from "./clocher";
import { CADRES } from "./clocherCadres";
import { image, piece, charger, flamme, AILLEURS } from "./nefArt";
export { piece };
const T = 16, TAU = Math.PI * 2, clamp = (v, a, b) => (v < a ? a : v > b ? b : v), pret = (i) => i.complete && i.naturalWidth > 0, h1 = (n) => { let h = Math.imul(n | 0, 0x27d4eb2d) ^ 0x165667b1; h ^= h >>> 15; h = Math.imul(h, 0x2c1b3c6d); return ((h ^ (h >>> 13)) >>> 0) / 4294967296; };
const planche = (i, p, z) => image(`cl-cloche${i}-${p}-z${z > 2 ? 4 : 2}`), passes = (nk) => (nk < 0.01 ? ["jour"] : nk > 0.99 ? ["nuit"] : ["jour", "nuit"]);
/* Comme `nefArt.charger` : 2 quand tout est là et net, 1 quand on peut déjà ouvrir. Les cloches comptent : sans elles, la chambre est vide. */
export function prete(zoom, nk, vue) { const la = charger(zoom, nk, vue, AILLEURS); const P = passes(nk), z = zoom; let q = 2; for (let i = 0; i < 3; i++) for (const p of P) { const a = planche(i, p, 2), b = planche(i, p, z); if (!pret(a) && !pret(b)) q = Math.min(q, 0.7); else if (!pret(b)) q = Math.min(q, 1); } return Math.min(la, q); }
export const fond = (ctx, zoom, nk) => piece(ctx, "cl-fond", zoom, nk);
export function debout(D, ctx, zoom, nk) { for (const [n, c] of Object.entries(CADRES)) if (c.tri && !/^(roue|cloche|pigeon|chouette)/.test(n)) D.push({ y: c.tri, fn: () => piece(ctx, "cl-" + n, zoom, nk) }); }

/* ── DERRIÈRE LA TOUR ── on regarde vers le nord : la forêt, les collines, l'autre tour ; la ville est derrière nous, et l'on va la voir au balcon. Elle glisse un peu quand la caméra bouge. */
/* 2026-12-29 — L'HIVER SANS NEIGE : la vallée était blanche quand la ville, dessous, ne l'était pas. `neige` : ce qui tient au sol en ville, 0 à 1 (l'inconnu compte pour de la neige, comme avant). */
export const lointain = (saison, neige = 1) => (saison === "winter" ? (neige > 0.15 ? "hiver" : "gele") : saison === "autumn" ? "automne" : "ete");
export function vallee(ctx, W, H, cam, nk, saison, neige) {
  const L = lointain(saison, neige); let fait = false; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.imageSmoothingEnabled = true;
  for (const [p, a] of [["jour", 1], ["nuit", nk]]) {
    if (p === "nuit" && nk < 0.01) continue; const im = image(`cl-loin-${L}-${p}`); if (!pret(im)) continue; const ch = clamp(W / H * 0.72, 0.62, 1.75), sw = ch / TAU * im.width, sh = sw * H / W, cx = (0.25 + (cam.x + cam.vw / 2 - 110 * T) / T * 0.0022) * im.width, y0 = clamp(0.478 * im.height - sh * 0.5 + (cam.y + cam.vh / 2 - 33 * T) / T * 5, 0, im.height - sh);
    ctx.globalAlpha = fait ? a : 1; ctx.drawImage(im, cx - sw / 2, y0, sw, sh, 0, 0, W, H); fait = true;
  }
  ctx.globalAlpha = 1; if (fait) { const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, `rgba(18,12,30,${0.10 + 0.10 * nk})`); g.addColorStop(1, `rgba(18,12,30,${0.34 + 0.2 * nk})`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); } ctx.restore(); return fait;
}
/* L'ombre que la chambre pose sur la vallée : elle la détache. */
export function socle(ctx) { const x = 100.7 * T, w = 18.6 * T, y = 18.6 * T, h = 28.2 * T; ctx.save(); ctx.shadowColor = "rgba(8,4,14,.75)"; ctx.shadowBlur = 70; ctx.fillStyle = "#171017"; ctx.fillRect(x + 3, y + 6, w - 6, h - 6); ctx.restore(); }
/* La pluie et la neige, des deux côtés de la tour ; il ne pleut pas dans la chambre. */
export function meteo(ctx, W, H, x0, x1, pluie, neige, now) {
  const n = Math.round(150 * Math.max(pluie, neige)); if (n < 4) return; ctx.setTransform(1, 0, 0, 1, 0, 0); const gel = neige > pluie, e = Math.max(1, H / 700); ctx.fillStyle = gel ? "rgba(255,255,255,.85)" : "rgba(196,214,240,.42)";
  for (let i = 0; i < n; i++) { const v = gel ? 0.06 + 0.05 * h1(i + 9) : 0.9 + 0.5 * h1(i + 9), x = ((h1(i) * W + (gel ? Math.sin(now / 1700 + i) * 14 : -now * v * 0.18)) % W + W) % W, y = ((h1(i + 400) * H + now * v) % H); if (x > x0 && x < x1) continue; if (gel) ctx.fillRect(x, y, 2.4 * e, 2.4 * e); else ctx.fillRect(x, y, e, 15 * e); }
}

/* ── LES CLOCHES ── */
const PASD = 6 * Math.PI / 180;
export function cloche(ctx, i, a, zoom, nk) {
  const c = CADRES["cloche" + i], q = K.CLOCHES[i], k = clamp(Math.round(a / PASD) + 14, 0, 28), r = a - (k - 14) * PASD, X = q.x * T, Y = (q.y - q.z) * T, S = ctx.imageSmoothingEnabled; ctx.save(); ctx.imageSmoothingEnabled = Math.abs(r) > 1e-4 || zoom % 1 !== 0; if (Math.abs(r) > 1e-4) { ctx.translate(X, Y); ctx.rotate(r); ctx.translate(-X, -Y); }
  for (const p of passes(nk)) { let im = planche(i, p, zoom); if (!pret(im)) im = planche(i, p, zoom > 2 ? 2 : 4); if (!pret(im)) continue; const w = im.width / 8, h = im.height / 4; ctx.globalAlpha = p === "nuit" && nk < 0.99 ? nk : 1; ctx.drawImage(im, (k % 8) * w, Math.floor(k / 8) * h, w, h, c.x * T, c.y * T, c.w * T, c.h * T); }
  ctx.restore(); ctx.imageSmoothingEnabled = S;
}
/* Le battant dépasse sous la lèvre quand la cloche se renverse : une tige et sa boule, dans l'ombre de la robe. */
export function battant(ctx, i, a, b, nk) {
  const q = K.CLOCHES[i], X = q.x * T, Y = (q.y - q.z) * T, l0 = K.MOUTON * T, sx = X - Math.sin(a) * l0, sy = Y + Math.cos(a) * l0, L = 1.44 * q.r * T, x = sx - Math.sin(b) * L, y = sy + Math.cos(b) * L, e = q.r * T, o = nk > 0.5 ? ["#1a1412", "#4a3c34"] : ["#2a2220", "#6d5d52"];
  ctx.lineCap = "round"; ctx.strokeStyle = o[0]; ctx.lineWidth = 0.11 * e; ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(x - Math.sin(b) * 0.26 * e, y + Math.cos(b) * 0.26 * e); ctx.stroke(); ctx.fillStyle = o[0]; ctx.beginPath(); ctx.arc(x, y, 0.165 * e, 0, TAU); ctx.fill(); ctx.fillStyle = o[1]; ctx.beginPath(); ctx.arc(x - 0.04 * e, y - 0.05 * e, 0.075 * e, 0, TAU); ctx.fill();
}
export function roue(ctx, i, a, zoom, nk) { const q = K.CLOCHES[i], X = q.x * T, Y = (K.ROUE_Y - q.z) * T; ctx.save(); if (Math.abs(a) > 1e-4) { ctx.translate(X, Y); ctx.rotate(a); ctx.translate(-X, -Y); } piece(ctx, "cl-roue" + i, zoom, nk, 0, 0, null, Math.abs(a) > 1e-4); ctx.restore(); }
/* La corde : elle pend de la roue, avec sa poignée de laine rouge et crème (les sonneurs l'appellent la « laine ») ; `h` : de combien elle est montée. `vers` : la main qui la tient l'écarte à peine. */
export function corde(ctx, i, h, now, vif, nk) {
  const q = K.CORDES[i], c = K.CLOCHES[i], X = q.x * T, haut = (q.y - c.z) * T, y = (q.y - K.POIGNEE - h) * T, fin = Math.min((q.y - 0.02) * T, y + 1.0 * T), osc = Math.sin(now / 340 + i * 2) * (0.25 + 1.5 * vif), S = nk > 0.5; ctx.lineCap = "round";
  const trace = (l, s) => { ctx.strokeStyle = s; ctx.lineWidth = l; ctx.beginPath(); ctx.moveTo(X, haut); ctx.quadraticCurveTo(X + osc, (haut + y) / 2, X, y); ctx.lineTo(X, y + 9); ctx.quadraticCurveTo(X - osc * 0.7, (y + 9 + fin) / 2, X + osc * 0.4, fin); ctx.stroke(); }; trace(1.7, S ? "#3a2b1c" : "#6b5330"); trace(0.95, S ? "#9a7f52" : "#dcc28c");
  for (let k = 0; k < 6; k++) { ctx.fillStyle = k % 2 ? (S ? "#a99c85" : "#f3e8d0") : S ? "#7c2628" : "#c43d3d"; ctx.fillRect(X - 1.35, y + k * 1.6, 2.7, 1.62); } ctx.fillStyle = "rgba(255,255,255,.22)"; ctx.fillRect(X - 1.35, y, 0.8, 9.6); ctx.fillStyle = "rgba(30,10,10,.25)"; ctx.fillRect(X + 0.7, y, 0.65, 9.6);
  if (h < -0.45) { ctx.strokeStyle = S ? "#9a7f52" : "#d0b47c"; ctx.lineWidth = 1; ctx.beginPath(); ctx.ellipse(X + 1.2, (q.y + 0.04) * T, 2.6 + -h * 1.6, 1.1, 0, 0, TAU); ctx.stroke(); }      // le mou se love par terre quand la corde est en bas
}
/* La poussière qui tombe de la charpente à chaque coup un peu fort. */
export function poudre(ctx, P, now) { for (const p of P) { const u = (now - p.t) / p.d; if (u < 0 || u > 1) continue; ctx.globalAlpha = 0.5 * Math.sin(Math.min(1, u * 1.2) * Math.PI) * p.k; ctx.fillStyle = "#f2e3c2"; const s = 0.7 + p.s; ctx.fillRect((p.x + Math.sin(now / 700 + p.g) * 0.12) * T, (p.y + u * u * 5.2) * T, s, s); } ctx.globalAlpha = 1; }

/* ── L'HORLOGE DE LA TOUR ── le balancier bat la seconde, la petite roue avance d'une dent, la grande suit. Peint par-dessus la cage rendue par Blender. */
/* Une roue de laiton : la denture et les rayons d'un seul tracé, percé (on voit la cage au travers), l'épaisseur en dessous, un lustre qui ne tourne pas avec elle. */
const roueDe = (n, R, bras) => { const p = new Path2D(), w = TAU / n; for (let k = 0; k < n; k++) { const b = k * w; for (const [u, r] of [[0, 1], [0.14, 1.13], [0.40, 1.13], [0.54, 1]]) p.lineTo(R * r * Math.cos(b + u * w), R * r * Math.sin(b + u * w)); } p.closePath(); for (let k = 0; k < bras; k++) { const a0 = (k + 0.13) / bras * TAU, a1 = (k + 0.87) / bras * TAU; p.moveTo(R * 0.78 * Math.cos(a0), R * 0.78 * Math.sin(a0)); p.arc(0, 0, R * 0.78, a0, a1); p.lineTo(R * 0.27 * Math.cos(a1 - 0.18), R * 0.27 * Math.sin(a1 - 0.18)); p.arc(0, 0, R * 0.27, a1 - 0.18, a0 + 0.18, true); p.closePath(); } return p; };
const ROUES = [[-0.30, 1.42, 0.36, 36, 5], [0.27, 1.62, 0.21, 20, 4], [0.33, 1.10, 0.27, 26, 5]].map(([x, z, r, n, b]) => ({ x, z, R: r * T, n, b, p: null }));
export function rouages(ctx, now, min, nk) {
  const M = K.MECANISME, X = M.x * T, Y = (M.y - 0.02) * T, s = now / 1000, bal = Math.sin(s * Math.PI) * 0.20, cran = Math.floor(s) + clamp((s % 1) * 9, 0, 1), n = nk > 0.5, tour = [min / 60 * TAU, -cran * TAU / 20, cran * TAU / 60], C = n ? ["#4b3717", "#e0b763", "#8a6930", "#5d4520"] : ["#6b4c1d", "#ffe9a6", "#d2a047", "#94692a"];
  /* le balancier passe derrière les roues : une tige, une lentille bombée */
  ctx.save(); ctx.translate(X + 0.02 * T, Y - 2.02 * T); ctx.rotate(bal); ctx.strokeStyle = n ? "#2b2019" : "#4c3521"; ctx.lineWidth = 0.7; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 1.38 * T); ctx.stroke(); const l = ctx.createRadialGradient(-1, 1.42 * T - 1.1, 0.2, 0, 1.42 * T, 3.1); l.addColorStop(0, C[1]); l.addColorStop(0.45, C[2]); l.addColorStop(1, C[0]); ctx.fillStyle = l; ctx.beginPath(); ctx.arc(0, 1.42 * T, 3, 0, TAU); ctx.fill(); ctx.restore();
  ROUES.forEach((q, i) => { const cx = X + q.x * T, cy = Y - q.z * T, R = q.R; q.p ||= roueDe(q.n, R, q.b); ctx.save(); ctx.translate(cx, cy + R * 0.07); ctx.rotate(tour[i]); ctx.fillStyle = C[0]; ctx.fill(q.p, "evenodd"); ctx.restore(); ctx.save(); ctx.translate(cx, cy);
    const g = C[1]; ctx.save(); ctx.rotate(tour[i]); const u = -tour[i], h2 = ctx.createLinearGradient(-R * Math.cos(u + 0.785) * 1.4, -R * Math.sin(u + 0.785) * 1.4, R * Math.cos(u + 0.785) * 1.4, R * Math.sin(u + 0.785) * 1.4); h2.addColorStop(0, C[1]); h2.addColorStop(0.36, C[2]); h2.addColorStop(0.56, C[1]); h2.addColorStop(1, C[3]); ctx.fillStyle = h2; ctx.fill(q.p, "evenodd"); ctx.strokeStyle = C[0]; ctx.lineWidth = R * 0.02; ctx.stroke(q.p); ctx.restore();
    ctx.strokeStyle = C[3]; ctx.lineWidth = R * 0.03; ctx.beginPath(); ctx.arc(0, 0, R * 0.90, 0, TAU); ctx.stroke(); ctx.fillStyle = C[3]; ctx.beginPath(); ctx.arc(0, 0, R * 0.17, 0, TAU); ctx.fill(); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(-R * 0.02, -R * 0.03, R * 0.12, 0, TAU); ctx.fill(); ctx.restore(); });
}
/* L'horloge regardée de près : son rendu en grand (`cl-horloge`), à défaut la pièce de la chambre. */
export const cadreHorloge = AILLEURS["cl-mecanisme"];
export function horloge(ctx, nk) { const c = AILLEURS["cl-mecanisme"], j = image("cl-horloge-jour"), n = nk > 0.5 ? image("cl-horloge-nuit") : null, i = n && pret(n) ? n : pret(j) ? j : null; if (!i) { piece(ctx, "cl-mecanisme", 4, nk, 0, 0, null, true); return; } const S = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = !0; ctx.imageSmoothingQuality = "medium"; ctx.drawImage(i, c.x * T, c.y * T, c.w * T, c.h * T); ctx.imageSmoothingEnabled = S; }
/* Le marteau de l'heure, au bout d'un bras fixé au poteau : il se lève, il tombe sur le bord d'Aurore, il se range. `u` : secondes depuis le coup (négatif avant) ; `range` : la cloche se balance, il s'écarte. */
export function marteau(ctx, u, range, nk) {
  const q = K.CLOCHES[0], px = (K.CHARPENTE.x[2] - 0.30) * T, py = (q.y - q.z + K.MOUTON + 1.62 * q.r - 0.78) * T, L = 1.0 * T, repos = 0.46, a = range ? 1.25 : u < -0.6 ? repos : u < 0 ? repos + 0.75 * (1 - (u * u) / 0.36) : u < 0.06 ? 0.30 : repos - 0.16 * Math.max(0, 1 - (u - 0.06) / 0.5), n = nk > 0.5, x = px - Math.cos(a - 0.55) * L, y = py + Math.sin(1.35 - a * 0.9) * L * 0.75;
  ctx.fillStyle = n ? "#241d1b" : "#3a312d"; ctx.fillRect(px - 1.4, py - 2.2, 5.4, 4.4); ctx.strokeStyle = n ? "#2b2421" : "#4a403b"; ctx.lineWidth = 1.3; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(x, y); ctx.stroke(); ctx.save(); ctx.translate(x, y); ctx.rotate(0.25 - a * 0.3); ctx.fillStyle = n ? "#38302c" : "#5b4f48"; ctx.fillRect(-3.1, -1.9, 5.2, 3.9); ctx.fillStyle = "rgba(255,240,220,.28)"; ctx.fillRect(-3.1, -1.9, 5.2, 0.9); ctx.fillStyle = n ? "#6d5427" : "#a8843f"; ctx.fillRect(-3.9, -1.4, 0.9, 2.9); ctx.restore(); ctx.fillStyle = n ? "#6d5427" : "#a8843f"; ctx.beginPath(); ctx.arc(px, py, 1.0, 0, TAU); ctx.fill();
}

/* ── LES OISEAUX ── posés : l'image de Blender ; en vol : les ailes du pigeon de la place (`fauneArt.js`), que le jeu prête. `p` : { x, y, z, s (vers où), vol, pic, nez }. */
export function pigeon(ctx, p, zoom, nk, now, faune) {
  const X = p.x * T, Y = (p.y - p.z) * T; if (p.vol) { const F = faune && faune.pigeon; if (!F) return; const im = p.plane ? F.glide : [F.down, F.mid, F.up, F.mid][Math.floor(now / 62 + p.g) % 4]; if (!im) return; const W = im.width, H = im.height, g = im.ground || H / 2; ctx.save(); ctx.translate(X, Y); if (p.s < 0) ctx.scale(-1, 1); ctx.drawImage(im, -W / 2, -g, W, H); ctx.restore(); return; }
  const c = CADRES.pigeon, w = c.w, tete = p.pic > 0 ? 0.5 : 0; ctx.save(); ctx.translate(X, Y); if (p.s < 0) ctx.scale(-1, 1); if (tete) ctx.rotate(0.34 * Math.sin(Math.min(1, p.pic) * Math.PI)); else if (p.nez) ctx.translate(0, -0.4 * Math.abs(Math.sin(now / 160))); ctx.translate(-(c.x + w / 2) * T, -(c.y + c.h - 0.03) * T); piece(ctx, "cl-pigeon", zoom, nk, 0, 0, null, true); ctx.restore();
}
/* La chouette : le jour elle dort, la nuit elle regarde ; elle penche la tête quand on la fixe. */
export function chouette(ctx, zoom, nk, now, eveil, penche) {
  const q = K.CHOUETTE, c = CADRES.chouette, X = q.x * T, Y = (q.y - q.z) * T, cx = c.x + c.w / 2, by = c.y + c.h; ctx.save(); ctx.translate(X, Y + (eveil ? 0 : 0.5 + 0.3 * Math.sin(now / 1400))); if (penche) ctx.rotate(penche); ctx.translate(-cx * T, -by * T); piece(ctx, "cl-chouette", zoom, nk, 0, 0, null, true); ctx.restore();
  if (!eveil || now % 5200 < 150) { ctx.save(); ctx.translate(X, Y); if (penche) ctx.rotate(penche); ctx.strokeStyle = "#7a6248"; ctx.fillStyle = nk > 0.5 ? "#b9ad9a" : "#efe6d4"; for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(s * 1.55, -12.55, 1.15, 0, TAU); ctx.fill(); ctx.lineWidth = 0.5; ctx.beginPath(); ctx.arc(s * 1.55, -12.8, 0.95, 0.15, Math.PI - 0.15); ctx.stroke(); } ctx.restore(); }
}

/* ── LE JOUR ENTRE LES ABAT-SONS ── des lames de soleil, du sud-ouest vers le plancher, et la poussière dedans. */
export function rais(ctx, k, now, min) {
  if (k < 0.04) return; const o = ctx.globalCompositeOperation, pen = clamp((13 * 60 - min) / 420, -1, 1) * 3.2; ctx.save(); ctx.globalCompositeOperation = "lighter";
  for (const [i, bx] of K.BAIES.x.entries()) for (let j = 0; j < (i === 1 ? 1 : 3); j++) { const l = i === 1 ? 2.0 : 0.42, x0 = (bx - 0.95 + (i === 1 ? 0 : j * 0.72)) * T, y0 = (34.2 - (i === 1 ? 8.4 : 8.0 - j * 1.5)) * T, y1 = (i === 1 ? 41.4 : 38.4 + j * 0.9) * T, x1 = x0 + pen * T * (1 + 0.1 * j), v = 0.85 + 0.15 * Math.sin(now / 2600 + i * 2 + j), g = ctx.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, `rgba(255,226,168,${(0.17 * k * v).toFixed(3)})`); g.addColorStop(1, "rgba(255,210,140,0)"); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x0 + l * T, y0); ctx.lineTo(x1 + l * T * 1.5, y1); ctx.lineTo(x1, y1); ctx.closePath(); ctx.fill(); }
  ctx.fillStyle = "#ffe9bd"; for (let i = 0; i < 46; i++) { const x = 102.6 + ((h1(i) * 15 + now / 21000 * (0.4 + h1(i + 50))) % 15), y = 22 + ((h1(i + 90) * 21 + now / 26000 * (0.3 + h1(i + 7))) % 21); ctx.globalAlpha = clamp((0.16 + 0.34 * k) * (0.5 + 0.5 * Math.sin(now / 900 + i * 7)), 0, 1); ctx.fillRect(x * T, y * T, 0.8, 0.8); } ctx.restore(); ctx.globalCompositeOperation = o;
}
export function lanternes(D, ctx, now, nk) { K.LANTERNES.forEach((q, i) => D.push({ y: q.y + 0.1, fn: () => flamme(ctx, q.x, q.y - q.z - 0.16, i + 31, now, nk, 0.95) })); }

/* ── REGARDER DE PRÈS ── la planche des sonneurs : du bois, des noms gravés (les mots sont peints ici, ils sont dans la matière). */
export function plaque(ctx, X, cy, h, lignes, titre) {
  const w = Math.min(h * 1.28, ctx.canvas.width * 0.92), x = X - w / 2, y = cy - h / 2, e = h / 100; let g = ctx.createLinearGradient(x, y, x, y + h); g.addColorStop(0, "#8a5a33"); g.addColorStop(0.5, "#75482a"); g.addColorStop(1, "#5c361f"); ctx.fillStyle = "#24140d"; ctx.fillRect(x - 3 * e, y - 3 * e, w + 6 * e, h + 6 * e); ctx.fillStyle = g; ctx.fillRect(x, y, w, h); for (let k = 0; k < 70; k++) { const yy = y + h1(k) * h; ctx.strokeStyle = `rgba(${k % 3 ? "36,18,8" : "214,160,104"},${(0.05 + 0.10 * h1(k + 5)).toFixed(3)})`; ctx.lineWidth = (0.2 + 0.7 * h1(k + 11)) * e; ctx.beginPath(); ctx.moveTo(x, yy); ctx.bezierCurveTo(x + w * 0.3, yy + 1.6 * e * (h1(k + 2) - 0.5), x + w * 0.6, yy + 1.6 * e * (h1(k + 3) - 0.5), x + w, yy); ctx.stroke(); } for (let k = 1; k < 4; k++) { ctx.fillStyle = "rgba(28,13,6,.55)"; ctx.fillRect(x, y + h * k / 4, w, 0.5 * e); ctx.fillStyle = "rgba(255,205,150,.12)"; ctx.fillRect(x, y + h * k / 4 + 0.5 * e, w, 0.35 * e); }
  for (const [a, b] of [[4, 4], [w / e - 4, 4], [4, 96], [w / e - 4, 96]]) { ctx.fillStyle = "#1d1512"; ctx.beginPath(); ctx.arc(x + a * e, y + b * e, 1.3 * e, 0, TAU); ctx.fill(); ctx.fillStyle = "#8d7f72"; ctx.beginPath(); ctx.arc(x + (a - 0.4) * e, y + (b - 0.4) * e, 0.5 * e, 0, TAU); ctx.fill(); }
  const grave = (t, xx, yy, s, al, fin) => { let q = s * e; ctx.textAlign = al; do { ctx.font = `${fin ? "" : "600 "}${q}px Georgia, "Times New Roman", serif`; q *= 0.95; } while (ctx.measureText(t).width > w * 0.90 && q > 5); ctx.fillStyle = "rgba(255,210,158,.30)"; ctx.fillText(t, xx, yy + 0.32 * e); ctx.fillStyle = "#2a1408"; ctx.fillText(t, xx, yy); }; ctx.textBaseline = "middle"; grave(titre, X, y + 12 * e, 7.4, "center"); const n = lignes.length, pas = 76 / n; lignes.forEach((t, i) => grave(t, X, y + (21 + pas * (i + 0.5)) * e, Math.min(5.4, pas * 0.60), "center", true)); ctx.textBaseline = "alphabetic"; ctx.textAlign = "start";
}
/* La vue du balcon, à plat : le repli quand la vue en 3D ne vient pas. */
export function auBalcon(ctx, W, H, nk, saison, u, neige) { const L = lointain(saison, neige), im = image(`cl-loin-${L}-${nk > 0.5 ? "nuit" : "jour"}`); if (!pret(im)) return; const sw = clamp(W / H * 0.85, 0.6, 1.9) / TAU * im.width, sh = sw * H / W, x = (0.75 + 0.012 * Math.sin(u / 9000)) * im.width - sw / 2; ctx.drawImage(im, x, clamp(0.53 * im.height - sh / 2, 0, im.height - sh), sw, sh, 0, 0, W, H); }
