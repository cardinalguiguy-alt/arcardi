/* chemins.js — LE PLUS COURT CHEMIN DANS UNE SALLE (2026-12-28), pour les intérieurs à venir (le salon, la boutique, le tribunal). La mairie et la cathédrale gardent les leurs.
   Une grille d'une demi-case, puis la corde tendue : jamais de téléportation, jamais à travers un meuble. `libre(x, y)` : peut-on s'y tenir ? */
export const longueur = (P) => { let l = 0; for (let i = 1; i < P.length; i++) l += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); return l; };
/* Où l'on est après `s` cases : { x, y, a : le cap }. */
export function sur(P, s) {
  for (let i = 1; i < P.length; i++) { const dx = P[i][0] - P[i - 1][0], dy = P[i][1] - P[i - 1][1], d = Math.hypot(dx, dy); if (s <= d || i === P.length - 1) { const u = d ? Math.min(1, Math.max(0, s / d)) : 1; return { x: P[i - 1][0] + dx * u, y: P[i - 1][1] + dy * u, a: Math.atan2(dy, dx) }; } s -= d; }
  return { x: P[0][0], y: P[0][1], a: 0 };
}
export function creerChemins({ w, h, libre, g = 0.4, marge = 0.1 }) {
  const NX = Math.ceil(w / g) + 1, NY = Math.ceil(h / g) + 1; let G = null;
  const large = (x, y) => libre(x, y) && libre(x + marge, y) && libre(x - marge, y) && libre(x, y + marge) && libre(x, y - marge);
  const grille = () => G || (G = Uint8Array.from({ length: NX * NY }, (_, i) => (large((i % NX) * g, ((i / NX) | 0) * g) ? 1 : 0)));
  const visible = (a, b) => { const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.1); for (let i = 1; i < n; i++) if (!large(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n)) return false; return true; };
  const proche = (x, y) => { const q = grille(); let m = -1, md = 1e9; const u0 = Math.round(x / g), v0 = Math.round(y / g); for (let j = -5; j <= 5; j++) for (let i = -5; i <= 5; i++) { const u = u0 + i, v = v0 + j; if (u < 0 || v < 0 || u >= NX || v >= NY || !q[v * NX + u]) continue; const d = Math.hypot(u * g - x, v * g - y); if (d < md) { md = d; m = v * NX + u; } } return m; };
  return (de, vers) => {
    if (visible(de, vers)) return [de, vers]; const q = grille(), s = proche(...de), t = proche(...vers); if (s < 0 || t < 0) return null;
    const cout = new Float32Array(NX * NY).fill(1e9), pere = new Int32Array(NX * NY).fill(-1), vu = new Uint8Array(NX * NY), O = [s]; cout[s] = 0; const h_ = (i) => Math.hypot((i % NX) - (t % NX), ((i / NX) | 0) - ((t / NX) | 0));
    while (O.length) { let m = 0; for (let i = 1; i < O.length; i++) if (cout[O[i]] + h_(O[i]) < cout[O[m]] + h_(O[m])) m = i; const c = O.splice(m, 1)[0]; if (c === t) break; if (vu[c]) continue; vu[c] = 1; const cx = c % NX, cy = (c / NX) | 0;
      for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { if (!i && !j) continue; const u = cx + i, v = cy + j, n = v * NX + u; if (u < 0 || v < 0 || u >= NX || v >= NY || !q[n] || (i && j && (!q[cy * NX + u] || !q[v * NX + cx]))) continue; const k = cout[c] + (i && j ? 1.4142 : 1); if (k < cout[n] - 1e-4) { cout[n] = k; pere[n] = c; O.push(n); } } }
    if (pere[t] < 0 && t !== s) return null; const P = [vers]; for (let i = t; i >= 0; i = pere[i]) P.push([(i % NX) * g, ((i / NX) | 0) * g]); P.push(de); P.reverse();
    const R = [P[0]]; for (let i = 0; i < P.length - 1;) { let j = P.length - 1; while (j > i + 1 && !visible(P[i], P[j])) j--; R.push(P[j]); i = j; } return R;
  };
}
