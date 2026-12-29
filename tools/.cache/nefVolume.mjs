/* =============================================================================
   nefVolume.js — LE VOLUME D'UN LIEU, LU (sorti de nefMonde.js le 2026-12-29)
   -----------------------------------------------------------------------------
   Guillaume, dans l'hôtel de ville : « saccades à l'entrée dans les salles ». Une grande salle pèse jusqu'à neuf mégaoctets, et sa lecture (`JSON.parse`) se fait d'un bloc : elle arrêtait l'image. Tout ce qui se
   calcule sans carte graphique est donc ici, pur, et se fait sur un fil à part (`nefVolume.worker.js`) ; sans ce fil, nefMonde.js le fait encore lui-même, par tranches.
   ========================================================================== */
import { natureDe } from "./nefEffets.mjs";
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

/* ── LE VOLUME ── les moules, posés. Rend ses sommets par morceaux d'une douzaine de cases (`lots`), pour ne pas dessiner ce qu'on a dans le dos. */
export function* lireVolume(J) {
  const { V, T, M, P, lots, mats, pas, H } = J, moules = []; let iv = 0, it = 0; const s2 = (c) => Math.round(255 * Math.sqrt(clamp(c, 0, 1)));
  for (const [nv, nt, m, lisse] of lots) {
    const v = new Float32Array(nv * 3), t = new Uint32Array(nt * 3); for (let k = 0; k < 3; k++) { let a = 0; for (let i = 0; i < nv; i++) { a += V[k][iv + i]; v[i * 3 + k] = a / pas; } } { let a = 0; for (let i = 0; i < nt * 3; i++) { a += T[it + i]; t[i] = a; } } iv += nv; it += nt * 3;
    let nor = null; if (lisse) { nor = new Float32Array(nv * 3); for (let i = 0; i < nt; i++) { const n = face(v, t, i); for (let q = 0; q < 3; q++) for (let k = 0; k < 3; k++) nor[t[i * 3 + q] * 3 + k] += n[k]; } } moules.push({ v, t, nt, nor, c: mats[m].map(s2), na: nv === 4 && J.verres && J.verres[J.noms[m]] ? 255 : natureDe(J.noms && J.noms[m]) * 51, verre: nv === 4 && J.verres ? J.verres[J.noms[m]] : null }); if (moules.length % 200 === 0) yield;
  }
  /* où tombe chaque pose, puis on range par morceaux */
  const poses = []; for (let i = 0; i < P.length; i += 2) { const q = moules[P[i]], m = M[P[i + 1]], x = m[0] * q.v[0] + m[1] * q.v[1] + m[2] * q.v[2] + m[3]; poses.push([q, m, x]); } poses.sort((a, b) => a[2] - b[2]);
  const total = poses.reduce((s, p) => s + p[0].nt * 3, 0), B = new ArrayBuffer(total * 20), f = new Float32Array(B), o = new Int8Array(B), u = new Uint8Array(B), L = [], G = []; let n = 0, lot = null, k0 = 0;
  for (const [q, m, x] of poses) {
    if (!lot || x > lot.x1) { lot = { de: n, n: 0, x1: x + 9, min: [1e9, 1e9, 1e9], max: [-1e9, -1e9, -1e9] }; L.push(lot); } const { v, t, nor, c, nt } = q, det = m[0] * (m[5] * m[10] - m[6] * m[9]) - m[1] * (m[4] * m[10] - m[6] * m[8]) + m[2] * (m[4] * m[9] - m[5] * m[8]), sg = det < 0 ? -1 : 1;
    if (q.verre) { const [u0, v0, u1, v1] = q.verre, s = [[u0, v1], [u1, v1], [u1, v0], [u0, v0]].map(([a, b], i) => { const X = v[i * 3], Y = v[i * 3 + 1], Z = v[i * 3 + 2]; return [m[0] * X + m[1] * Y + m[2] * Z + m[3], H - (m[4] * X + m[5] * Y + m[6] * Z + m[7]), m[8] * X + m[9] * Y + m[10] * Z + m[11], a, b]; }); for (const i of [0, 1, 2, 0, 2, 3]) G.push(...s[i]); }      // un vitrail : ses quatre coins, et sa place dans la planche
    for (let i = 0; i < nt; i++) {
      const fn = nor ? null : face(v, t, i); for (let a = 0; a < 3; a++) {
        const j = t[i * 3 + a] * 3, X = v[j], Y = v[j + 1], Z = v[j + 2], wx = m[0] * X + m[1] * Y + m[2] * Z + m[3], wy = H - (m[4] * X + m[5] * Y + m[6] * Z + m[7]), wz = m[8] * X + m[9] * Y + m[10] * Z + m[11], N = fn || [nor[j], nor[j + 1], nor[j + 2]]; let nx = m[0] * N[0] + m[1] * N[1] + m[2] * N[2], ny = -(m[4] * N[0] + m[5] * N[1] + m[6] * N[2]), nz = m[8] * N[0] + m[9] * N[1] + m[10] * N[2]; const l = (Math.hypot(nx, ny, nz) || 1) * sg;
        f[n * 5] = wx; f[n * 5 + 1] = wy; f[n * 5 + 2] = wz; o[n * 20 + 12] = Math.round(nx / l * 127); o[n * 20 + 13] = Math.round(ny / l * 127); o[n * 20 + 14] = Math.round(nz / l * 127); u[n * 20 + 16] = c[0]; u[n * 20 + 17] = c[1]; u[n * 20 + 18] = c[2]; u[n * 20 + 19] = q.na;      // sa nature : pierre, bois, métal, étoffe (le grain de nefEffets.js)
       
        if (wx < lot.min[0]) lot.min[0] = wx; if (wy < lot.min[1]) lot.min[1] = wy; if (wz < lot.min[2]) lot.min[2] = wz; if (wx > lot.max[0]) lot.max[0] = wx; if (wy > lot.max[1]) lot.max[1] = wy; if (wz > lot.max[2]) lot.max[2] = wz; n++;
      }
    } lot.n = n - lot.de; if (n - k0 > 24000) { k0 = n; yield; }
  }
  return { B, n, lots: L, G: new Float32Array(G) };
}
/* ⚠️ Un triangle de Blender tourne dans le sens direct : sa normale sort par ce produit-là, dans SON repère (droit) ; on ne la retourne qu'après l'avoir menée dans le nôtre. */
function face(v, t, i) { const a = t[i * 3] * 3, b = t[i * 3 + 1] * 3, c = t[i * 3 + 2] * 3, ux = v[b] - v[a], uy = v[b + 1] - v[a + 1], uz = v[b + 2] - v[a + 2], wx = v[c] - v[a], wy = v[c + 1] - v[a + 1], wz = v[c + 2] - v[a + 2]; return [uy * wz - uz * wy, uz * wx - ux * wz, ux * wy - uy * wx]; }
/* Les points de vue à qui demander, d'ici : les quatre meilleurs, le premier d'abord (calculés par Blender, `meilleurs`). */
export function choixA(J, x, y) { const c = J.choix, i = clamp(Math.round((x - c.x0) / c.pas), 0, c.nx - 1), j = clamp(Math.round((y - c.y0) / c.pas), 0, c.ny - 1), k = (j * c.nx + i) * 4; return c.c.slice(k, k + 4); }

/* ── LES MEUBLES ── une chaise en sommets { P, N, U, M } comme les figurines (dix nombres), teints dans une petite planche de bois et de paille. */
export const LISSE = /^(bronze|fer|laiton|plomb|laine|plume|col|bec|oeil|effraie|etain|or$|cire|blanc|noir|tapis|p_)/;
const METAL = /^(bronze|fer|laiton|plomb|etain|or$)/;
export function meubles(J) {
  const mats = []; for (const L of Object.values(J.mobilier)) for (const p of L) if (!mats.some((q) => q.m === p.m)) mats.push({ m: p.m, c: p.c }); const nb = mats.length, R = {};
  for (const [nom, L] of Object.entries(J.mobilier)) {
    const S = []; for (const p of L) {
      const v = p.v.map((q) => q / 1000), large = v.reduce((a, q, i) => (i % 3 ? a : Math.max(a, Math.abs(q))), 0), cime = v.reduce((a, q, i) => (i % 3 === 2 ? Math.max(a, q) : a), -99), k = mats.findIndex((q) => q.m === p.m), nor = p.l ? new Float32Array(v.length) : null, n3 = (i) => { const [a, b, c] = face(v, p.t, i); return [a, b, c].map((q) => -q); };   /* ⚠️ ici les sommets sont DÉJÀ dans notre repère gauche : le produit vectoriel y rentre dans l'objet */
      if (nor) for (let i = 0; i < p.t.length / 3; i++) { const n = n3(i); for (let a = 0; a < 3; a++) for (let q = 0; q < 3; q++) nor[p.t[i * 3 + a] * 3 + q] += n[q]; }
      for (let i = 0; i < p.t.length / 3; i++) { const fn = n3(i), ax = Math.abs(fn[0]) > Math.abs(fn[1]) ? (Math.abs(fn[0]) > Math.abs(fn[2]) ? 0 : 2) : Math.abs(fn[1]) > Math.abs(fn[2]) ? 1 : 2; for (let a = 0; a < 3; a++) { const j = p.t[i * 3 + a] * 3, N = nor ? [nor[j], nor[j + 1], nor[j + 2]] : fn, l = Math.hypot(...N) || 1, x = v[j], y = v[j + 1], z = v[j + 2], s = ax === 2 ? x + 0.6 : z * 0.6 + 0.05, r = ax === 0 ? y + 0.5 : ax === 1 ? x + 0.5 : y + 0.5; S.push(x, y, z, N[0] / l, N[1] / l, N[2] / l, (k + 0.04 + 0.92 * clamp(r, 0, 1)) / nb, clamp(s, 0.02, 0.98), /^(bronze|etain)/.test(p.m) ? 4 : METAL.test(p.m) ? 3 : 2, /^bronze/.test(p.m) ? (N[0] * x + N[1] * y < -0.02 * l ? 0.34 : Math.abs(N[2]) / l > 0.5 && Math.hypot(x, y) < 0.7 * large && z < cime - 0.09 * large ? 0.14 : 1) : METAL.test(p.m) ? 1 : (0.62 + 0.38 * clamp(z / 0.75, 0, 1)) * (N[2] / l < -0.5 ? 0.55 : 1)); } }
    } R[nom] = new Float32Array(S);
  } return { R, mats };
}
/* D'une traite, pour le fil à part : ce que nefMonde.js attend (`lu`). */
export function toutLire(J) { const g = lireVolume(J); let r = g.next(); while (!r.done) r = g.next(); return { lu: true, version: J.version || "", choix: J.choix, feux: J.feux || null, ...r.value, meubles: meubles(J) }; }
