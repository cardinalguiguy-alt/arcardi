/* =============================================================================
   sableVolley.js — LE TERRAIN DE VOLLEY SE LABOURE À MESURE QU'ON JOUE (2026-12-27)
   -----------------------------------------------------------------------------
   Guillaume : « pour les traces sur le sable, ça doit être moins lisse à mesure qu'on joue au volley-ball ».
   UN VRAI RELIEF, pas des images posées : une grille de hauteurs couvre le terrain. Un appui creuse et pousse un bourrelet, plus fort derrière le pied ; un second appui au même endroit mord dans le premier. La lumière (le jour vient du
   nord-ouest, comme sur `planSable`, bainsArt.js) se calcule sur la pente, et seulement là où l'on vient d'appuyer : trois mille points par pas.
   Rien sur le réseau : les quatre joueurs et le ballon du match suffisent, chacun laboure chez soi. Après le match, le sable reste comme on l'a laissé deux minutes, puis s'aplanit.
   ========================================================================== */
import { VOLLEY as V } from "./bainsEtages";
const T = 16, RES = 40, X0 = V.x0 - 1.2, Y0 = V.y0 - 1.0, LX = Math.round((V.x1 - V.x0 + 2.4) * RES), LY = Math.round((V.y1 - V.y0 + 2.0) * RES);      // RES : des points par case
export const dansTerrain = (x, y) => x > X0 + 0.5 && x < X0 + LX / RES - 0.5 && y > Y0 + 0.5 && y < Y0 + LY / RES - 0.5;
const bruit = (i, j) => { let h = Math.imul(i, 374761393) + Math.imul(j, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
/* Sur la corde, rien ne se peint : elle est tendue au-dessus du sable. */
const corde = (x, y) => { const dx = Math.min(Math.abs(x - V.x0), Math.abs(x - V.x1)), dy = Math.min(Math.abs(y - V.y0), Math.abs(y - V.y1)), m = 0.15; return (dx < m && y > V.y0 - m && y < V.y1 + m) || (dy < m && x > V.x0 - m && x < V.x1 + m); };

export function creerSable(toile = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; }) {
  let H = null, c = null, g = null, n = 0; const J = [];
  const ouvrir = () => { H = new Float32Array(LX * LY); c = toile(LX, LY); g = c.getContext("2d"); };
  /* Un appui en (x, y), tourné vers `a`. `L`, `l` : ses demi-longueurs ; `f` : sa profondeur. */
  function appuyer(x, y, a, L, l, f) {
    if (!H) ouvrir(); const cx = (x - X0) * RES, cy = (y - Y0) * RES, R = Math.ceil(Math.max(L, l) * 2.1 * RES), co = Math.cos(a), si = Math.sin(a), x0 = Math.max(1, Math.floor(cx - R)), x1 = Math.min(LX - 2, Math.ceil(cx + R)), y0 = Math.max(1, Math.floor(cy - R)), y1 = Math.min(LY - 2, Math.ceil(cy + R)); if (x1 <= x0 || y1 <= y0) return; n++;
    const p1 = bruit(n, 1) * 6.28, p2 = bruit(n, 2) * 6.28;
    for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) {
      const dx = (i - cx) / RES, dy = (j - cy) / RES, u = dx * co + dy * si, v = -dx * si + dy * co, t = Math.atan2(v / l, u / L), d = Math.hypot(u / L, v / l) * (1 + 0.10 * Math.sin(3 * t + p1) + 0.07 * Math.sin(5 * t + p2)); if (d > 2) continue; const k = j * LX + i, ar = u < 0 ? 1.45 : 0.75;      // le sable part derrière le pied
      H[k] = Math.max(-1.6, Math.min(1.3, d < 1 ? H[k] * 0.55 - f * (1 - d * d * d) : H[k] * (0.72 + 0.14 * d) + f * 0.62 * ar * Math.sin(Math.PI * Math.min(1, d - 1)) * (0.8 + 0.4 * bruit(i >> 1, j >> 1))));
    }
    peindre(x0, y0, x1, y1);
  }
  function peindre(x0, y0, x1, y1) {
    x0 = Math.max(1, x0 - 1); y0 = Math.max(1, y0 - 1); x1 = Math.min(LX - 2, x1 + 1); y1 = Math.min(LY - 2, y1 + 1); const w = x1 - x0 + 1, h = y1 - y0 + 1, im = g.createImageData(w, h), D = im.data;
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const X = x0 + i, Y = y0 + j, k = Y * LX + X, s = (H[k + 1] - H[k - 1] + H[k + LX] - H[k - LX]) * 2.3 + H[k] * 0.30 + (Math.abs(H[k]) > 0.03 ? (bruit(X, Y) - 0.5) * 0.10 : 0), q = (j * w + i) * 4; if (Math.abs(s) < 0.02 || corde(X0 + X / RES, Y0 + Y / RES)) continue;
      const m = Math.min(1, X / 24, Y / 24, (LX - X) / 24, (LY - Y) / 24); if (s < 0) { D[q] = 158; D[q + 1] = 112; D[q + 2] = 56; D[q + 3] = Math.min(0.62, -s * 0.72) * 255 * m; } else { D[q] = 255; D[q + 1] = 253; D[q + 2] = 236; D[q + 3] = Math.min(0.80, s * 0.95) * 255 * m; }
    }
    g.putImageData(im, x0, y0);
  }
  /* Le match : les pas des quatre joueurs, ce qu'ils soulèvent en retombant, et l'endroit où le ballon tombe. */
  let point = -1, fin = 0, phase = "";
  function pas(M, now) {
    fin = now; M.J.forEach((j, i) => {
      const q = J[i] || (J[i] = { x: j.x, y: j.y, s: 0, c: 0, t: now, a: j.eq ? Math.PI / 2 : -Math.PI / 2 }), dx = j.x - q.x, dy = j.y - q.y, d = Math.hypot(dx, dy); if (d > 2) { q.x = j.x; q.y = j.y; q.t = now; return; }
      const pose = (a, f, L = 0.20, l = 0.105) => { q.c ^= 1; const b = (k) => bruit(n, 10 + k) - 0.5, s = (q.c ? 0.15 : -0.15) + b(1) * 0.30, e = b(2) * 0.26; appuyer(j.x - Math.sin(a) * s + Math.cos(a) * e, j.y + Math.cos(a) * s + Math.sin(a) * e, a + (q.c ? 0.14 : -0.14) + b(3) * 0.8, L * (1 + b(4) * 0.5), l * (1 + b(5) * 0.6), f * (1 + b(6) * 0.9)); };      // un pas n'est jamais le précédent : réguliers, ils traçaient des rails
      if (d > 0.44 + 0.26 * bruit(n, 20 + i)) { const v = d / Math.max(0.05, (now - q.t) / 1000); q.a = Math.atan2(dy, dx); pose(q.a, 0.42 + Math.min(0.40, v * 0.09), 0.19 + Math.min(0.10, v * 0.02)); q.x = j.x; q.y = j.y; q.t = now; }
      else if (now - q.t > 1500 + 900 * bruit(i, Math.floor(q.t))) { pose(q.a + (bruit(i, n) - 0.5) * 1.2, 0.34, 0.17); q.t = now; }                       // sur place, on piétine
      if (q.s > 0.12 && j.saut <= 0.12) { pose(q.a, 0.95, 0.23, 0.14); pose(q.a, 0.95, 0.23, 0.14); } q.s = j.saut;                                     // retomber d'un saut : les deux pieds, profonds
    });
    if (M.phase === "point" && phase !== "point" && M.arc && point !== M.n) { point = M.n; if (dansTerrain(M.arc.x1, M.arc.y1)) appuyer(M.arc.x1, M.arc.y1, 0, 0.22, 0.20, 0.85); } phase = M.phase;
  }
  function dessiner(ctx, now) {
    if (!c) return; const u = (now - fin - 120000) / 60000; if (u >= 1) { H = c = g = null; J.length = 0; return; } const av = ctx.globalAlpha, li = ctx.imageSmoothingEnabled, net = Math.abs(ctx.getTransform().a * T - RES) < 0.01; ctx.imageSmoothingEnabled = !net;      /* comme `piece` (bainsArt.js) : net quand un point du relief fait un point d'écran, lissé sinon */ if (u > 0) ctx.globalAlpha = av * (1 - u); ctx.drawImage(c, X0 * T, Y0 * T, LX / RES * T, LY / RES * T); ctx.globalAlpha = av; ctx.imageSmoothingEnabled = li;
  }
  return { pas, dessiner, appuyer, jeu: (now) => now - fin < 400, rugueux: () => { if (!H) return 0; let s = 0; for (let k = 0; k < H.length; k += 7) s += Math.abs(H[k]); return s / (H.length / 7); } };
}
