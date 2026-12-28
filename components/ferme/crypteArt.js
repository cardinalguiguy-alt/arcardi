/* =============================================================================
   crypteArt.js — LA CRYPTE VUE DU DESSUS (2026-12-28) : l'image de Blender, ce qui se tient debout devant les gens, les flammes des niches ; la nuit, le noir et les faisceaux.
   -----------------------------------------------------------------------------
   Un point (x, y, z) se voit en (x, y − z), comme partout dans le jeu. L'image entière sert de sol et de murs (`cr-dessus`) ; les colonnes, les piles, les tombeaux et les cordes sont repeints par-dessus qui passe derrière eux (`cr-debout`, découpé par `tools/build-crypte.py` : à qui appartient chaque point, Blender le dit).
   LA NUIT : la même image sous un voile noir, percé par les lampes ; derrière chaque colonne éclairée, son ombre.
   ========================================================================== */
import * as K from "./crypte";
import { image } from "./nefArt";
import { CADRE, DEBOUT } from "./crypteCadres";
const T = 16, pret = (i) => !!i && i.complete && i.naturalWidth > 0, clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
export const BORNES = CADRE, preparer = () => { image("cr-dessus"); image("cr-debout"); }, prete = () => (pret(image("cr-dessus")) && pret(image("cr-debout")) ? 2 : 0);
export function fond(ctx, vue) {
  const i = image("cr-dessus"); if (!pret(i)) return; const c = CADRE, x0 = clamp(vue.x0, c.x, c.x + c.w), x1 = clamp(vue.x1, c.x, c.x + c.w), y0 = clamp(vue.y0, c.y, c.y + c.h), y1 = clamp(vue.y1, c.y, c.y + c.h); if (x1 <= x0 || y1 <= y0) return;
  const kx = i.naturalWidth / c.w, ky = i.naturalHeight / c.h; ctx.imageSmoothingEnabled = true; ctx.drawImage(i, (x0 - c.x) * kx, (y0 - c.y) * ky, (x1 - x0) * kx, (y1 - y0) * ky, x0 * T, y0 * T, (x1 - x0) * T, (y1 - y0) * T); ctx.imageSmoothingEnabled = false;
}
/* [où dans la planche (px) : sx, sy, w, h ; où dans la salle (cases) : x, y ; sa ligne de tri]. */
export function debout(D, ctx, vue) {
  const i = image("cr-debout"); if (!pret(i)) return; const p = CADRE.ppc; for (const [sx, sy, w, h, x, y, tri] of DEBOUT) if (x + w / p > vue.x0 && x < vue.x1 && y + h / p > vue.y0 && y < vue.y1) D.push({ y: tri, fn: () => { ctx.imageSmoothingEnabled = true; ctx.drawImage(i, sx, sy, w, h, x * T, y * T, w / p * T, h / p * T); ctx.imageSmoothingEnabled = false; } });
}
/* Le jour : les lampes à huile des niches respirent. */
export function lueurs(ctx, now, vue) { const [cy, cz] = [K.Y(-K.LY - 0.55), 0.72 * K.M]; ctx.save(); ctx.globalCompositeOperation = "lighter"; K.NICHES.forEach((n, i) => { const x = K.X(n), y = cy - cz; if (x < vue.x0 - 3 || x > vue.x1 + 3) return; const k = 0.75 + 0.25 * Math.sin(now / 190 + i * 2) * Math.sin(now / 77 + i), g = ctx.createRadialGradient(x * T, y * T, 0, x * T, y * T, 2.2 * T); g.addColorStop(0, `rgba(255,160,70,${0.24 * k})`); g.addColorStop(1, "rgba(255,120,40,0)"); ctx.fillStyle = g; ctx.fillRect((x - 2.3) * T, (y - 2.3) * T, 4.6 * T, 4.6 * T); ctx.fillStyle = `rgba(255,214,130,${0.9 * k})`; ctx.beginPath(); ctx.ellipse(x * T, y * T, 0.6, 1.3 + 0.3 * k, 0, 0, 7); ctx.fill(); }); ctx.restore(); }
/* LA NUIT. `L` : les lampes [{ x, y (au sol, vus à l'écran), z, a : leur cap, k, ombres }] ; `noir` : combien il fait noir. La toile du noir est à moitié taille : ses bords sont doux de toute façon. */
let toile = null;
const PILIERS = [...K.COL.map((q) => [...q, 0.36]), ...K.FONDS.map((q) => [...q, 0.98]), ...K.COLR.map((q) => [...q, 0.34])].map(([x, y, r]) => ({ x: K.X(x), y: K.Y(y), r: r * K.M, z: K.sol(K.X(x), K.Y(y)) }));
export function noir(ctx, cam, zm, L, k, lune) {
  const W = ctx.canvas.width, H = ctx.canvas.height, e = 0.5, w = Math.ceil(W * e), h = Math.ceil(H * e); if (!toile) toile = document.createElement("canvas"); if (toile.width !== w || toile.height !== h) { toile.width = w; toile.height = h; }
  const g = toile.getContext("2d"), q = T * zm * e; g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = "copy"; g.fillStyle = `rgba(4,5,11,${0.955 * k})`; g.fillRect(0, 0, w, h); g.setTransform(q, 0, 0, q, -cam.x * zm * e, -cam.y * zm * e);
  const perce = (x, y, r, a) => { const d = g.createRadialGradient(x, y, 0, x, y, r); d.addColorStop(0, `rgba(0,0,0,${a})`); d.addColorStop(0.45, `rgba(0,0,0,${a * 0.42})`); d.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = d; };
  for (const l of L) if (l.k > 0.01) {
    g.globalCompositeOperation = "destination-out"; for (const [o, a] of [[0.66, 0.10], [0.54, 0.15], [0.43, 0.22], [0.33, 0.34], [0.24, 0.38], [0.15, 0.46]]) { perce(l.x, l.y, 9.5, a * l.k); g.beginPath(); g.moveTo(l.x, l.y); g.arc(l.x, l.y, 9.5, l.a - o, l.a + o); g.closePath(); g.fill(); }
    perce(l.x, l.y - 0.5, 1.9, 0.62 * l.k); g.fillRect(l.x - 2, l.y - 2.5, 4, 4); if (!l.ombres) continue;
    for (const p of PILIERS) { const dx = p.x - l.x, dy = p.y - p.z - l.y, d = Math.hypot(dx, dy), a = Math.atan2(dy, dx), v = Math.abs(Math.atan2(Math.sin(a - l.a), Math.cos(a - l.a))); if (d > 8.5 || d < p.r * 1.1 || v > 0.75) continue; const s = Math.asin(Math.min(0.95, p.r / d)), P = (b, r) => [l.x + Math.cos(b) * r, l.y + Math.sin(b) * r]; g.globalCompositeOperation = "source-over"; const G = g.createRadialGradient(l.x, l.y, d, l.x, l.y, 10); G.addColorStop(0, `rgba(4,5,11,${0.80 * k})`); G.addColorStop(1, `rgba(4,5,11,${0.55 * k})`); g.fillStyle = G; g.beginPath(); g.moveTo(...P(a - s, d)); g.lineTo(...P(a - s * 1.08, 11)); g.lineTo(...P(a + s * 1.08, 11)); g.lineTo(...P(a + s, d)); g.closePath(); g.fill();
      if (dy < 0) { g.globalCompositeOperation = "destination-out"; const f = clamp(1 - v / 0.62, 0, 1) * clamp(1.15 - d / 9.5, 0, 1) * l.k; g.fillStyle = `rgba(0,0,0,${0.62 * f})`; g.fillRect(p.x - p.r, p.y - p.z - 2.5, p.r * 2, 2.6); } }      /* le fût éclairé de face, devant sa propre ombre */
  }
  if (lune > 0) { g.globalCompositeOperation = "destination-out"; for (const [x, y, r, a] of [[K.X(K.RO[0]), K.Y(K.RO[1]) - K.ZR * K.M, 3.0, 0.50], [K.X(K.ES), K.Y(K.LY + 1.4) - 1.0, 2.2, 0.30]]) { perce(x, y, r, a * lune); g.fillRect(x - r, y - r, r * 2, r * 2); } }
  g.globalCompositeOperation = "source-over"; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.imageSmoothingEnabled = true; ctx.drawImage(toile, 0, 0, w, h, 0, 0, w / e, h / e); ctx.restore();
}
