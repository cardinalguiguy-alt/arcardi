/* =============================================================================
   lib-png8.mjs — ÉCRIRE UN PNG À PALETTE (2026-12-22)
   La piscine est une image de 31 × 17 cases, en six étapes et cinq crans de zoom : en 32 bits, trente-cinq mégaoctets. Ses couleurs sont
   celles d'un dessin (des paliers, des traits) : 255 teintes suffisent, sans tramage. pngjs ne sait pas écrire de palette ; le format, si.
   Coupe médiane sur un histogramme de 5 bits par canal, puis quatre passes de recentrage. Les pixels de bord (alpha partiel) ont leur part
   de la palette : fondus dans les pleins, la silhouette gagnait un liseré.
   ========================================================================== */
import zlib from "node:zlib";
const CRC = new Int32Array(256).map((_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c; });
const crc = (b) => { let c = -1; for (const v of b) c = CRC[(c ^ v) & 255] ^ (c >>> 8); return (c ^ -1) >>> 0; };
const bloc = (t, d) => { const h = Buffer.alloc(8); h.writeUInt32BE(d.length, 0); h.write(t, 4, "latin1"); const e = Buffer.alloc(4); e.writeUInt32BE(crc(Buffer.concat([h.subarray(4), d])), 0); return Buffer.concat([h, d, e]); };

function palette(points, n) {           // points : [r, g, b, a, poids]
  let boites = [points];
  while (boites.length < n) {
    let bi = -1, bs = 0, ax = 0;
    boites.forEach((b, i) => { if (b.length < 2) return; for (let c = 0; c < 4; c++) { let lo = 1e9, hi = -1, w = 0; for (const p of b) { if (p[c] < lo) lo = p[c]; if (p[c] > hi) hi = p[c]; w += p[4]; } const s = (hi - lo) * Math.pow(w, 0.32); if (s > bs) { bs = s; bi = i; ax = c; } } });
    if (bi < 0) break;
    const b = boites[bi].sort((p, q) => p[ax] - q[ax]); let t = 0, moit = 0; for (const p of b) t += p[4];
    let k = 0; while (k < b.length - 1 && (moit += b[k][4]) < t / 2) k++;
    boites.splice(bi, 1, b.slice(0, Math.max(1, k)), b.slice(Math.max(1, k)));
  }
  const moy = (b) => { let w = 0; const s = [0, 0, 0, 0]; for (const p of b) { w += p[4]; for (let c = 0; c < 4; c++) s[c] += p[c] * p[4]; } return s.map((v) => v / Math.max(1e-9, w)); };
  let pal = boites.filter((b) => b.length).map(moy);
  for (let it = 0; it < 4; it++) { const g = pal.map(() => []); for (const p of points) g[proche(pal, p)].push(p); pal = pal.map((c, i) => (g[i].length ? moy(g[i]) : c)); }
  return pal.map((c) => c.map(Math.round));
}
function proche(pal, p) { let m = 1e12, k = 0; for (let i = 0; i < pal.length; i++) { const q = pal[i], a = q[0] - p[0], b = q[1] - p[1], c = q[2] - p[2], d = q[3] - p[3], e = 2 * a * a + 4 * b * b + 3 * c * c + 3 * d * d; if (e < m) { m = e; k = i; } } return k; }

/* `rgba` : octets, w × h. Rend un Buffer PNG (palette + tRNS). */
export function png8(rgba, w, h, couleurs = 255) {
  const H = new Map(); let bords = 0;
  for (let i = 0; i < w * h; i++) {
    const o = i * 4, a = rgba[o + 3]; if (a < 2) continue;
    const plein = a > 250, cle = (rgba[o] >> 3) | ((rgba[o + 1] >> 3) << 5) | ((rgba[o + 2] >> 3) << 10) | ((plein ? 15 : a >> 5) << 15);
    let v = H.get(cle); if (!v) { v = [0, 0, 0, 0, 0, plein]; H.set(cle, v); }
    v[0] += rgba[o]; v[1] += rgba[o + 1]; v[2] += rgba[o + 2]; v[3] += plein ? 255 : a; v[4]++; if (!plein) bords++;
  }
  const T = [...H.values()].map((v) => [v[0] / v[4], v[1] / v[4], v[2] / v[4], v[3] / v[4], v[4], v[5]]), pl = T.filter((v) => v[5]), bo = T.filter((v) => !v[5]);
  const nb = bo.length ? (pl.length ? Math.min(bo.length, Math.max(24, Math.round(couleurs * Math.min(0.85, bords / Math.max(1, w * h) * 6)))) : couleurs) : 0;
  const pp = pl.length ? palette(pl, couleurs - nb) : [], pb = nb ? palette(bo, nb) : [], pal = [[0, 0, 0, 0], ...pb, ...pp], memo = new Map(), nP = 1 + pb.length;
  for (const c of pp) c[3] = 255;
  const lig = Buffer.alloc((w + 1) * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const o = (y * w + x) * 4, a = rgba[o + 3]; if (a < 2) continue;
    const plein = a > 250, cle = rgba[o] | (rgba[o + 1] << 8) | (rgba[o + 2] << 16), m2 = plein ? cle : cle + (a + 1) * 16777216; let k = memo.get(m2);
    if (k === undefined) { k = plein && pp.length ? nP + proche(pp, [rgba[o], rgba[o + 1], rgba[o + 2], 255]) : 1 + proche(pb.length ? pb : pp, [rgba[o], rgba[o + 1], rgba[o + 2], a]); memo.set(m2, k); }
    lig[y * (w + 1) + 1 + x] = k;
  }
  const ih = Buffer.alloc(13); ih.writeUInt32BE(w, 0); ih.writeUInt32BE(h, 4); ih[8] = 8; ih[9] = 3;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), bloc("IHDR", ih), bloc("PLTE", Buffer.from(pal.flatMap((c) => c.slice(0, 3)))), bloc("tRNS", Buffer.from(pal.map((c) => c[3]))), bloc("IDAT", zlib.deflateSync(lig, { level: 9 })), bloc("IEND", Buffer.alloc(0))]);
}
