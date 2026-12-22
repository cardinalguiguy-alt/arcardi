/* =============================================================================
   petit3d.js — DE PETITS VOLUMES DESSINÉS À CHAQUE IMAGE (2026-12-22), PUR (un contexte 2D, rien d'autre).
   -----------------------------------------------------------------------------
   Une grue qui tourne, une pelleteuse qui creuse : en images, douze poses font un diaporama, et cent pèsent des mégaoctets. Ici, une
   machine est une poignée de boîtes et de barres qu'on pose, qu'on fait tourner et qu'on peint, à la cadence de l'écran.
   LA PROJECTION EST CELLE DU JEU (et de `tools/blender/piscine.py`) : un point (x, y, z), en cases, y vers le SUD et z vers le haut, se voit
   en (x, y − z). L'œil est donc au sud et en haut : est visible toute face dont la normale a ny + nz > 0, est devant ce qui a y + z grand.
   ⚠️ LE TRI SE FAIT PAR FACE, sur son milieu : juste pour des volumes trapus qui ne se traversent pas. Une longue barre qui passe devant
   ET derrière une boîte doit être coupée en deux par l'appelant.
   ========================================================================== */

/* Une transformation : [a, b, c, tx, d, e, f, ty, g, h, i, tz] (trois lignes de quatre). */
export const ID3 = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0];
export const pose = (x, y, z) => [1, 0, 0, x, 0, 1, 0, y, 0, 0, 1, z];
export const tourne = (a) => { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, 0, s, c, 0, 0, 0, 0, 1, 0]; };       // autour de la verticale (x vers y)
export const leve = (a) => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0]; };         // le bout de l'axe x monte
export const roule = (a) => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, 0, c, -s, 0, 0, s, c, 0]; };        // autour de l'axe x
export function fois(...L) {
  return L.reduce((A, B) => { const R = new Array(12); for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) R[i * 4 + j] = A[i * 4] * B[j] + A[i * 4 + 1] * B[4 + j] + A[i * 4 + 2] * B[8 + j] + (j === 3 ? A[i * 4 + 3] : 0); return R; });
}
export const point = (M, p) => [M[0] * p[0] + M[1] * p[1] + M[2] * p[2] + M[3], M[4] * p[0] + M[5] * p[1] + M[6] * p[2] + M[7], M[8] * p[0] + M[9] * p[1] + M[10] * p[2] + M[11]];

/* La couleur sous le soleil du jeu (du nord-ouest, haut) : trois paliers, comme les images peintes. */
const SOLEIL = [-0.42, -0.30, 0.86], CC = new Map();
export function teinte(hex, k) {
  const q = Math.round(k * 20), c = hex + q; let v = CC.get(c);
  if (!v) { const n = parseInt(hex.slice(1), 16), f = q / 20, g = (u, froid) => Math.max(0, Math.min(255, Math.round(f <= 1 ? u * f + (1 - f) * froid : u + (255 - u) * (f - 1)))); v = `rgb(${g(n >> 16, 18)},${g((n >> 8) & 255, 22)},${g(n & 255, 46)})`; CC.set(c, v); }
  return v;
}
const lum = (n) => { const d = n[0] * SOLEIL[0] + n[1] * SOLEIL[1] + n[2] * SOLEIL[2]; return d > 0.6 ? 1.06 : d > 0.15 ? 0.90 : d > -0.35 ? 0.74 : 0.58; };

export class Volumes {
  constructor() { this.f = []; }
  /* Une boîte [x0, y0, z0] + [w, d, h], dans le repère `M`. */
  boite(M, x, y, z, w, d, h, coul, o) {
    const P = []; for (let k = 0; k < 8; k++) P.push(point(M, [x + (k & 1 ? w : 0), y + (k & 2 ? d : 0), z + (k & 4 ? h : 0)]));
    for (const [a, b, c, e] of [[4, 5, 7, 6], [2, 3, 1, 0], [6, 7, 3, 2], [0, 1, 5, 4], [5, 1, 3, 7], [4, 6, 2, 0]]) this.face([P[a], P[b], P[c], P[e]], coul, o);
    return this;
  }
  /* Une face plane, sens direct vue de l'extérieur (seules celles qui regardent l'œil se peignent). */
  face(p, coul, o) {
    const u = [p[1][0] - p[0][0], p[1][1] - p[0][1], p[1][2] - p[0][2]], v = [p[2][0] - p[0][0], p[2][1] - p[0][1], p[2][2] - p[0][2]];
    let n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; const l = Math.hypot(n[0], n[1], n[2]) || 1; n = [n[0] / l, n[1] / l, n[2] / l];
    if (!(o && o.double) && n[1] + n[2] <= 1e-4) return this;
    let k = 0; for (const q of p) k += q[1] + q[2];
    this.f.push({ k: k / p.length + ((o && o.avance) || 0), p, c: o && o.plat ? coul : teinte(coul, lum(n)), a: (o && o.a) || 1, trait: !(o && o.sansTrait) }); return this;
  }
  /* Un prisme : un profil [(x, z)…] dans le plan de la machine, épais de `d` autour de y. */
  profil(M, pts, y, d, coul, o) {
    const A = pts.map((q) => point(M, [q[0], y, q[1]])), B = pts.map((q) => point(M, [q[0], y + d, q[1]])), n = pts.length;
    this.face([...A].reverse(), coul, o); this.face(B, coul, o); this.face(A, coul, o); this.face([...B].reverse(), coul, o);
    for (let i = 0; i < n; i++) { const j = (i + 1) % n; this.face([A[i], A[j], B[j], B[i]], coul, o); this.face([B[i], B[j], A[j], A[i]], coul, o); }
    return this;
  }
  /* Une barre ronde de a à b (déjà dans le repère du monde), de rayon r. */
  barre(a, b, r, coul, o) { this.f.push({ k: (a[1] + a[2] + b[1] + b[2]) / 2 + ((o && o.avance) || 0), a, b, r, c: teinte(coul, 0.94), h: teinte(coul, 1.25), s: 1, fin: o && o.fin }); return this; }
  /* Un treillis : des barres [a, b, rayon, couleur] peintes ENSEMBLE — tous les traits sombres, puis toutes les couleurs. Aucune barre n'y
     cerne sa voisine, et deux cents barres coûtent une dizaine de tracés au lieu de quatre cents. */
  treillis(L, o) { let k = 0; for (const [a, b] of L) k += (a[1] + a[2] + b[1] + b[2]) / 2; this.f.push({ k: k / Math.max(1, L.length) + ((o && o.avance) || 0), L }); return this; }
  /* Un disque face au ciel, ou une roue (l'axe `y`) vue de face. */
  roue(M, x, y, z, r, coul, o) { const N = 14, p = []; for (let k = 0; k < N; k++) { const t = (k / N) * 2 * Math.PI; p.push(point(M, [x + r * Math.cos(t), y, z + r * Math.sin(t)])); } return this.face(p, coul, { ...(o || {}), double: true }); }
  /* Peindre : `T` px d'art par case, `zoom` px d'écran par px d'art (l'épaisseur du trait). */
  peindre(ctx, T, zoom) {
    const e = Math.max(0.34, 0.95 / zoom), noir = "#241f22", X = (q) => q[0] * T, Y = (q) => (q[1] - q[2]) * T;
    this.f.sort((a, b) => a.k - b.k); ctx.save(); ctx.lineJoin = "round"; ctx.lineCap = "round";
    for (const f of this.f) {
      if (f.L) {
        const W = new Map(); for (const q of f.L) { const c = q[2] + q[3]; let v = W.get(c); if (!v) W.set(c, v = { r: q[2], c: teinte(q[3], 0.96), l: [] }); v.l.push(q); }
        const trace = (l) => { ctx.beginPath(); for (const [a, b] of l) { ctx.moveTo(X(a), Y(a)); ctx.lineTo(X(b), Y(b)); } };
        for (const v of W.values()) { trace(v.l); ctx.strokeStyle = noir; ctx.lineWidth = v.r * 2 * T + e * 1.7; ctx.stroke(); }
        for (const v of W.values()) { trace(v.l); ctx.strokeStyle = v.c; ctx.lineWidth = v.r * 2 * T; ctx.stroke(); }
        continue;
      }
      if (f.s) {
        const x0 = X(f.a), y0 = Y(f.a), x1 = X(f.b), y1 = Y(f.b), w = Math.max(0.5, f.r * 2 * T);
        ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); if (!f.fin) { ctx.strokeStyle = noir; ctx.lineWidth = w + e * 1.7; ctx.stroke(); }
        ctx.strokeStyle = f.c; ctx.lineWidth = w; ctx.stroke();
        if (w * zoom >= 3) { ctx.beginPath(); ctx.moveTo(x0 - w * 0.22, y0 - w * 0.22); ctx.lineTo(x1 - w * 0.22, y1 - w * 0.22); ctx.strokeStyle = f.h; ctx.lineWidth = w * 0.3; ctx.stroke(); }
        continue;
      }
      ctx.globalAlpha = f.a; ctx.beginPath(); f.p.forEach((q, i) => (i ? ctx.lineTo(X(q), Y(q)) : ctx.moveTo(X(q), Y(q)))); ctx.closePath(); ctx.fillStyle = f.c; ctx.fill();
      ctx.lineWidth = e; ctx.strokeStyle = f.trait ? noir : f.c; ctx.stroke(); ctx.globalAlpha = 1;
    }
    ctx.restore(); this.f.length = 0; return this;
  }
}
