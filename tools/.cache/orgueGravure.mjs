/* =============================================================================
   orgueGravure.js — LA PARTITION SUR LE PUPITRE (2026-12-25) : une vraie gravure, trois portées, calculée ici.
   `graver(P, l, h)` (pur) met une pièce en pages, dans une unité qui est l'INTERLIGNE ; `peindrePage` la dessine à l'encre. Aucune police de
   musique : clés, silences, altérations sont des tracés d'ici (à plume large : une épaisseur par point), donc identiques partout.
   ⚠️ Elle grave ce qu'on lui donne : une pièce MIDI n'a ni voix ni orthographe, on les déduit (l'armure choisit entre dièse et bémol, la plus
   haute voix porte ses hampes en l'air). Un MusicXML bien fait se lit bien mieux.
   ========================================================================== */
import { barres } from "./orguePartition.mjs";
const ECART = 10.2, VAL = [4, 3, 2, 1.5, 1, 0.75, 0.5, 0.375, 0.25, 0.1875, 0.125, 0.0625], TRI = [4 / 3, 2 / 3, 1 / 3, 1 / 6, 1 / 12];
const armure = (P, t) => { let f = 0; for (const [a, b] of P.tons) if (a <= t + 1) f = b; return f; }, metre = (P, t) => { let r = P.mesures[0]; for (const m of P.mesures) if (m[0] <= t + 1) r = m; return r; };
/* L'ORTHOGRAPHE. Un MIDI dit la touche, pas la note : la même est do dièse ou ré bémol. On range les notes sur la ligne des quintes (…mi♭ si♭ fa do sol ré la mi si fa♯ do♯…,
   do = 0) : celles de l'armure gardent leur nom ; une note étrangère prend le nom le plus proche de ce qui sonne autour d'elle (un temps avant, un temps après), et penche du
   côté où elle va : un dièse monte d'un demi-ton, un bémol en descend. Une pièce `ecrit` garde les noms de sa partition (`n.q`). ⚠️ Avant (2026-12-25), une seule fenêtre de douze quintes autour de l'armure : la sensible de la
   dominante, en mineur, sortait en bémol (ré♭ dans la « Petite » fugue en sol mineur, sol♭ dans l'Adagio en ut mineur). */
const quintes = (k, a, b) => { const R = []; for (let i = a; i <= b; i++) if ((((i * 7) % 12) + 12) % 12 === k % 12) R.push(i); return R; };
export function orthographe(P) {
  const N = P.notes, O = new Array(N.length), Q = P.ppq, F = N.map((n) => armure(P, n.t)); N.forEach((n, i) => { if (n.q != null) { O[i] = { q: n.q, sur: true }; return; } const d = quintes(n.k, F[i] - 1, F[i] + 5); O[i] = { q: d.length ? d[0] : quintes(n.k, F[i] - 3, F[i] + 8)[0], sur: d.length > 0 }; }); const R = O.map((o) => o.q);
  let a = 0; for (let i = 0; i < N.length; i++) {
    const n = N[i], f = F[i]; if (O[i].sur) continue; while (a < N.length && N[a].t < n.t - 4 * Q) a++; let s = 0, c = 0; for (let j = a; j < N.length && N[j].t <= n.t + Math.max(Q, n.d * 0.9); j++) if (N[j].t + N[j].d > n.t - Q && (N[j].k - n.k) % 12) { const w = O[j].sur ? 1 : 0.6; s += R[j] * w; c += w; }
    let va = 0, poids = 0; for (let j = i + 1; j < N.length && N[j].t < n.t + n.d + 5 * Q; j++) { const m = N[j]; if (m.p !== n.p || m.t < n.t + n.d * 0.5) continue; const voisin = (m.v || 0) === (n.v || 0) && m.t <= n.t + n.d + Q / 8; if (Math.abs(m.k - n.k) === 1) { va = m.k - n.k; poids = voisin ? 3.5 : m.t < n.t + n.d + Q ? 2 : 1.2; break; } }
    const centre = c ? 0.75 * s / c + 0.25 * (f + 2.5) : f + 2.5; let best = 1e9; for (const q of quintes(n.k, f - 6, f + 11)) { const e = Math.abs(q - centre) - (va > 0 && q > f + 5 ? poids : va < 0 && q < f - 1 ? poids : 0); if (e < best) { best = e; R[i] = q; } }
  }
  /* Dans une même mesure, une même touche ne porte pas deux noms : le plus fréquent l'emporte. */
  const B = barres(P), V = new Map(); let b = 0; const cle = N.map((n) => { while (b + 1 < B.length && n.t >= B[b + 1] - 1) b++; return b * 12 + n.k % 12; }); N.forEach((n, i) => { if (O[i].sur) return; if (!V.has(cle[i])) V.set(cle[i], new Map()); const m = V.get(cle[i]); m.set(R[i], (m.get(R[i]) || 0) + n.d); }); N.forEach((n, i) => { if (!O[i].sur) R[i] = [...V.get(cle[i])].reduce((x, y) => (y[1] > x[1] ? y : x))[0]; });
  return R;
}
/* Le nom d'une touche `k` rangée à la quinte `n` : la ligne, l'altération, le pas (sept par octave). */
export function epeler(k, n) { const a = Math.floor((n + 1) / 7), l = [3, 0, 4, 1, 5, 2, 6][(((n + 1) % 7) + 7) % 7]; return { l, a, pas: 7 * (Math.floor((k - a) / 12) - 1) + l }; }
const altArmure = (l, f) => { const O = [3, 0, 4, 1, 5, 2, 6]; return f > 0 ? (O.indexOf(l) < f ? 1 : 0) : f < 0 ? (O.indexOf(l) >= 7 + f ? -1 : 0) : 0; };
const posY = (pas, cle) => 4 - (pas - (cle === "sol" ? 30 : 18)) / 2;
function valeur(q) { let b = null, e = 9; for (const v of VAL) { const x = Math.abs(v - q) / v; if (x < e) { e = x; b = { v, tri: false }; } } for (const v of TRI) { const x = Math.abs(v - q) / v; if (x < 0.03 && x < e - 0.02) { e = x; b = { v, tri: true }; } } return b; }
const forme = (v, tri) => { const w = tri ? v * 1.5 : v, base = [4, 2, 1, 0.5, 0.25, 0.125, 0.0625].find((x) => x <= w + 1e-6) || 0.0625; return { base, point: Math.abs(w / base - 1.5) < 0.01 ? 1 : 0, crochets: base >= 1 ? 0 : Math.round(Math.log2(1 / base)) }; };

export function graver(P, l, h) {
  const nS = P.parties.length > 2 || P.notes.some((n) => n.p === 2) ? 3 : 2, B = barres(P), Q = P.ppq, OR = orthographe(P), M = [], G = Array.from({ length: nS }, () => []);
  /* 1. Les voix. Celles du fichier si elles existent, rangées de haut en bas ; sinon une note qui en croise une autre plus longue va dessous. */
  for (let p = 0; p < nS; p++) {
    const N = P.notes.map((n, i) => ({ ...n, i })).filter((n) => n.p === p), avec = N.some((n) => n.v); if (avec) { const moy = {}; for (const n of N) { const q = (moy[n.v || 0] = moy[n.v || 0] || [0, 0]); q[0] += n.k; q[1]++; } const O = Object.keys(moy).sort((a, b) => moy[b][0] / moy[b][1] - moy[a][0] / moy[a][1]).map(Number); for (const n of N) n.r = Math.min(3, O.indexOf(n.v || 0)); }
    else { const fin = [0, 0, 0]; const T = new Map(); for (const n of N) { if (!T.has(n.t)) T.set(n.t, []); T.get(n.t).push(n); } for (const [t, L] of [...T].sort((a, b) => a[0] - b[0])) { L.sort((a, b) => b.k - a.k); const grp = []; for (const n of L) { const g = grp.find((x) => Math.abs(x[0].d - n.d) < Q / 16); if (g) g.push(n); else grp.push([n]); } grp.forEach((g, i) => { let r = i; while (r < 2 && fin[r] > t + Q / 16) r++; r = Math.min(2, r); for (const n of g) n.r = r; fin[r] = Math.max(fin[r], t + Math.max(...g.map((x) => x.d))); }); } }
    G[p] = N;
  }
  /* 2. Mesure par mesure : des accords (départ, voix), leurs valeurs, coupées et liées aux barres. */
  for (let m = 0; m < B.length - 1; m++) {
    const a = B[m], b = B[m + 1], f = armure(P, a), S = [];
    for (let p = 0; p < nS; p++) {
      const parV = new Map(); for (const n of G[p]) { if (n.t >= b - 1 || n.t + n.d <= a + Q / 24) continue; const t = Math.max(a, n.t), d = Math.min(b, n.t + n.d) - t; if (d < Q / 24 && n.t < a) continue; const c = n.r * 1e7 + Math.round(t - a); if (!parV.has(c)) parV.set(c, { r: n.r, t, d: 0, n: [] }); const C = parV.get(c); C.d = Math.max(C.d, d); C.n.push({ k: n.k, i: n.i, avant: n.t < a - 1, apres: n.t + n.d > b + Q / 24, o: n.t >= a - 1 ? n.o : null }); }
      const L = [...parV.values()].sort((x, y) => x.r - y.r || x.t - y.t); L.forEach((C, i) => { const s = L[i + 1] && L[i + 1].r === C.r ? L[i + 1].t : b, ec = s - C.t; let d = C.d; if (d > ec || (d > ec * 0.55 && !(P.ecrit && ec - d > Q / 8))) d = ec; C.val = valeur(d / Q); C.forme = forme(C.val.v, C.val.tri); }); 
      /* 2026-12-25 : dans une pièce `ecrit`, une durée qui ne tient pas dans un seul signe (une blanche et une croche) s'écrit en deux notes liées, jamais arrondie. */
      if (P.ecrit) for (let i = 0; i < L.length; i++) { const C = L[i], s = L[i + 1] && L[i + 1].r === C.r ? L[i + 1].t : b, d = Math.min(C.d, s - C.t); if (Math.abs(C.val.v * Q - d) < Q / 32) continue;
        const u = (C.t - a) % Q, d1 = u > 1 ? Q - u : Math.max(...VAL.filter((v) => v * Q <= d + 1)) * Q, d2 = d - d1; if (d2 < Q / 8) continue; C.val = valeur(d1 / Q); C.forme = forme(C.val.v, false);
        const D = { r: C.r, t: C.t + d1, d: d2, val: valeur(d2 / Q), n: C.n.map((n) => ({ k: n.k, i: n.i, avant: true, apres: n.apres, o: null })) }; D.forme = forme(D.val.v, false); for (const n of C.n) { n.apres = false; n.lie = D.t; } L.splice(i + 1, 0, D); }
      S.push(L);
    }
    const T = new Set([a]); for (const L of S) for (const C of L) T.add(Math.round(C.t)); const cols = [...T].sort((x, y) => x - y), acc = {}, col = {};
    /* les altérations accidentelles : par portée et par mesure */
    S.forEach((L, p) => { const vu = new Map(); for (const C of [...L].sort((x, y) => x.t - y.t)) for (const n of C.n) { const e = epeler(n.k, OR[n.i]); n.e = e; const at = vu.has(e.pas) ? vu.get(e.pas) : altArmure(e.l, f); if (e.a !== at && !n.avant) { n.alt = e.a; const u = Math.round(C.t), J = (col[p + ":" + u] = col[p + ":" + u] || []); let c = 0; while (J.some((q) => q.c === c && Math.abs(q.pas - e.pas) < 5 && q.pas !== e.pas)) c++; J.push({ c, pas: e.pas }); n.col = c; acc[u] = Math.max(acc[u] || 0, c + 1); } if (!n.avant) vu.set(e.pas, e.a); } C0(L); });
    const W = cols.map((t, i) => { const dt = ((i + 1 < cols.length ? cols[i + 1] : b) - t) / Q; return Math.max(1.75, 3.9 * Math.pow(dt, 0.52)) + 0.9 * (acc[i + 1 < cols.length ? cols[i + 1] : -1] || 0); });
    M.push({ a, b, f, S, cols, W, l: 1.7 + 0.9 * (acc[cols[0]] || 0) + W.reduce((x, y) => x + y, 0), met: metre(P, a) });
  }
  function C0(L) { return L; }
  /* 3. Les systèmes : on remplit la ligne, puis on justifie. */
  const lig = [], tete = (f, prem) => 3.6 + Math.abs(f) * 0.95 + (prem ? 2.4 : 0) + 0.6; let i = 0;
  while (i < M.length) { const larg = l - 4.6 - tete(M[i].f, i === 0 || M[i].met !== M[i - 1].met); let j = i, w = 0; while (j < M.length && (j === i || w + M[j].l <= larg * 1.06) && j - i < 8) { w += M[j].l; j++; } lig.push([i, j, larg / w]); i = j; }
  if (lig.length > 1) { const d = lig[lig.length - 1]; if (d[2] > 1.7) d[2] = 1.35; } else if (lig[0][2] > 1.7) lig[0][2] = 1.5;
  const hS = (nS - 1) * ECART + 4, marge = 5.2, pas = hS + marge * 1.42, parPage = Math.max(1, Math.floor((h - marge * 0.9) / pas)), TITRE = 8.5, par0 = Math.max(1, Math.floor((h - marge * 0.9 - TITRE) / pas)), pages = [], systemes = [];
  lig.forEach(([de, a, k], s) => {
    const pg = s < par0 ? 0 : 1 + Math.floor((s - par0) / parPage), rang = s < par0 ? s : (s - par0) % parPage; if (!pages[pg]) pages[pg] = { systemes: [] }; const y0 = pg ? marge + rang * ((h - marge * 0.4) / parPage) : marge + TITRE + rang * ((h - marge * 0.4 - TITRE) / par0), f = M[de].f, prem = de === 0 || M[de].met !== M[de - 1].met, Z = { y: y0, x0: 2.6, nS, cles: [], f, met: prem ? M[de].met : null, barres: [], cols: [], tetes: [], hampes: [], poutres: [], crochets: [], silences: [], liaisons: [], lignes: [], num: de + (P.levee ? 0 : 1), page: pg };
    for (let p = 0; p < nS; p++) { let s1 = 0, n1 = 0, bas = 200, ht = 0; for (let m = de; m < a; m++) for (const C of M[m].S[p]) for (const n of C.n) { s1 += n.k; n1++; bas = Math.min(bas, n.k); ht = Math.max(ht, n.k); } const mo = n1 ? s1 / n1 : p ? 48 : 72; Z.cles.push(p === 2 ? "fa" : p === 0 ? (mo < 56 ? "fa" : "sol") : mo > 62.5 ? "sol" : "fa"); }
    let x = Z.x0 + tete(f, prem); const xc = [];
    for (let m = de; m < a; m++) {
      const Me = M[m], x1 = x; x += (1.7 + (Me.l - 1.7 - Me.W.reduce((u, v) => u + v, 0))) * k; Me.cols.forEach((t, c) => { xc.push([t, x]); Z.cols.push([t, x]); x += Me.W[c] * k; }); Z.barres.push({ x, m, fin: m === M.length - 1 }); void x1;
      const X = (t) => { const q = Me.cols.indexOf(Math.round(t)); return q < 0 ? x1 : Z.cols[Z.cols.length - Me.cols.length + q][1]; };
      Me.S.forEach((L, p) => {
        const cle = Z.cles[p], yp = p * ECART, voix = new Set(L.map((C) => C.r)), seul = voix.size < 2, r0 = Math.min(...voix), pose = []; if (!L.length) { Z.silences.push({ x: (Z.cols[Z.cols.length - Me.cols.length][1] + x) / 2 - 0.6, y: yp, b: 4, mes: 1 }); return; }
        if (seul) { let t = Me.a; for (const C of L) { if (C.t - t > Q / 12) silence(t, C.t); t = C.t + C.val.v * Q; } if (Me.b - t > Q / 12) silence(t, Me.b); }
        function silence(u, v) { let d = (v - u) / Q, t = u, g = 0; while (d > 0.05 && g++ < 6) { const w = [4, 2, 1, 0.5, 0.25, 0.125].find((q) => q <= d + 0.02) || 0.125; const c = Me.cols.findIndex((q) => q >= t - 1), xa = c < 0 ? x - 2 : Z.cols[Z.cols.length - Me.cols.length + c][1], nx = c < 0 || c + 1 >= Me.cols.length ? x : Z.cols[Z.cols.length - Me.cols.length + c + 1][1]; Z.silences.push({ x: t === u ? xa : (xa + nx) / 2, y: yp, b: w }); t += w * Q; d -= w; } }
        /* les groupes de poutres : dans un même temps, une même voix */
        const temps = Me.met[2] === 8 && Me.met[1] % 3 === 0 ? Q * 1.5 : Q * 4 / Me.met[2] < Q ? Q : Q * 4 / Me.met[2], grp = []; for (const C of L) { if (!C.forme.crochets) { grp.push([C]); continue; } const g = grp[grp.length - 1], z = g && g[g.length - 1]; if (z && z.r === C.r && z.forme.crochets && Math.floor((z.t - Me.a + 1) / temps) === Math.floor((C.t - Me.a + 1) / temps) && C.t - (z.t + z.val.v * Q) < Q / 8) g.push(C); else grp.push([C]); }
        for (const g of grp) {
          const ys = g.flatMap((C) => C.n.map((n) => posY(n.e.pas, cle))), my = ys.reduce((u, v) => u + v, 0) / ys.length, haut = seul ? my > 2.01 : g[0].r === r0, H = [];
          for (const C of g) {
            /* 2026-12-25 : où poser cet accord à côté de ceux des autres voix, au même instant. Une tête ne se partage que si les deux voix ont la même valeur ; sinon, la seconde
               s'écarte d'une largeur de tête (à droite, puis à gauche), comme en gravure. Avant, une noire sous une blanche la remplissait. */
            const PA = C.n.map((n) => n.e.pas), bs = Math.min(...PA), ht = Math.max(...PA), moi = { t: C.t, PA, bs, ht, haut, b: C.forme.base, pt: C.forme.point, cr: C.forme.crochets, dx: 0 };
            const heurte = (dx) => pose.some((D) => { const e = Math.abs(D.dx - dx); if (D.t !== C.t || e > 1.1) return false; const meme = D.b === moi.b && D.pt === moi.pt && D.cr === moi.cr; if (PA.some((u) => D.PA.some((v) => Math.abs(u - v) === 1 || (u === v && !(meme && e < 0.1))))) return true;
              if (D.b < 4 && moi.b < 4) { if (D.haut === haut) return !meme; const m = haut ? moi : D, d = haut ? D : moi; return m.bs < d.ht; } return false; });
            moi.dx = [0, 1.22, -1.22, 2.44].find((dx) => !heurte(dx)) ?? 0; pose.push(moi); const cx0 = X(C.t), cx = cx0 + moi.dx, Y = C.n.map((n) => posY(n.e.pas, cle)).sort((u, v) => u - v), T = [...C.n].sort((u, v) => v.e.pas - u.e.pas); let dec = 0; T.forEach((n, q) => { const y = posY(n.e.pas, cle), serre = q && T[q - 1].e.pas - n.e.pas === 1 && !T[q - 1].dx; n.dx = serre ? 1 : 0; dec = Math.max(dec, n.dx);
              Z.tetes.push({ x: cx + (n.dx ? (haut ? 1.18 : -1.18) : 0), y: yp + y, b: C.forme.base, pt: C.forme.point, alt: n.alt, i: n.i, o: n.o, t: C.t, p, haut, xa: cx0 + Math.min(0, moi.dx) - 0.95 * (n.col || 0) }); for (let z = -1; z >= y - 0.01; z--) Z.lignes.push([cx - 0.95, yp + z, 1.9]); for (let z = 5; z <= y + 0.01; z++) Z.lignes.push([cx - 0.95, yp + z, 1.9]);
              if (n.lie != null) Z.liaisons.push({ x: cx, y: yp + y, sens: haut ? 1 : -1, av: false, ap: true, xf: X(n.lie) - 0.8 }); if (n.apres || (n.avant && C.t < Me.a + 1)) Z.liaisons.push({ x: cx, y: yp + y, sens: haut ? 1 : -1, av: n.avant && C.t < Me.a + 1, ap: n.apres, xf: x }); });
            if (C.forme.base < 4) { const xh = cx + (haut ? 0.58 : -0.58), pres = haut ? Y[Y.length - 1] : Y[0], loin = haut ? Y[0] : Y[Y.length - 1]; H.push({ x: xh, y1: yp + pres, y2: yp + (haut ? Math.min(loin - 3.4, 2) : Math.max(loin + 3.4, 2)), C, haut }); }
          }
          if (g.length > 1) { const a0 = H[0], b0 = H[H.length - 1]; let pente = (b0.y2 - a0.y2) / Math.max(1, b0.x - a0.x); pente = Math.max(-0.16, Math.min(0.16, pente)); let y = a0.y2; for (const q of H) { const need = q.y2 - pente * (q.x - a0.x); y = haut ? Math.min(y, need) : Math.max(y, need); } for (const q of H) q.y2 = y + pente * (q.x - a0.x);
            const nv = Math.max(...g.map((C) => C.forme.crochets)); for (let n = 1; n <= nv; n++) { const dy = (n - 1) * 0.78 * (haut ? 1 : -1); let u = -1; H.forEach((q, z) => { const ok = g[z].forme.crochets >= n; if (ok && u < 0) u = z; if (u >= 0 && (!ok || z === H.length - 1)) { const fin = ok ? z : z - 1; const s0 = H[u], s1 = H[fin]; if (u === fin) { const cote = u > 0 ? -1 : 1; Z.poutres.push([s0.x, s0.y2 + dy, s0.x + cote * 1.15, s0.y2 + dy + pente * cote * 1.15, haut]); } else Z.poutres.push([s0.x, s0.y2 + dy, s1.x, s1.y2 + dy, haut]); u = -1; } }); } if (g[0].val.tri) Z.poutres.push(["3", (H[0].x + H[H.length - 1].x) / 2, (H[0].y2 + H[H.length - 1].y2) / 2 + (haut ? -0.9 : 1.6)]); }
          else if (H[0] && g[0].forme.crochets) Z.crochets.push({ x: H[0].x, y: H[0].y2, n: g[0].forme.crochets, haut });
          for (const q of H) Z.hampes.push([q.x, q.y1, q.y2]);
        }
      });
    }
    Z.x1 = x; Z.t0 = M[de].a; Z.t1 = M[a - 1].b; pages[pg].systemes.push(Z); systemes.push(Z);
  });
  return { l, h, nS, pages, systemes, ou: (t) => { let s = systemes.findIndex((z) => t < z.t1 - 0.5); if (s < 0) s = systemes.length - 1; const z = systemes[s], C = z.cols; let c = 0; while (c + 1 < C.length && C[c + 1][0] <= t) c++; const [ta, xa] = C[c], [tb, xb] = C[c + 1] || [z.t1, z.x1]; return { page: z.page, s, z, x: xa + (xb - xa) * Math.max(0, Math.min(1, (t - ta) / Math.max(1, tb - ta))) }; } };
}

/* ── À LA PLUME : une ligne dont l'épaisseur change (clés, silences, paraphes). */
function plume(g, P, x, y, e) {
  const n = 8, L = [], R = []; const cr = (a, b, c, d, u) => 0.5 * (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (3 * b - a - 3 * c + d) * u * u * u), Q = [];
  for (let i = 0; i < P.length - 1; i++) { const a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(P.length - 1, i + 2)]; for (let j = 0; j < n; j++) { const u = j / n; Q.push([0, 1, 2].map((k) => cr(a[k], b[k], c[k], d[k], u))); } } Q.push(P[P.length - 1]);
  Q.forEach((q, i) => { const a = Q[Math.max(0, i - 1)], b = Q[Math.min(Q.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1, w = Math.max(0.03, q[2]) / 2; L.push([q[0] - dy / d * w, q[1] + dx / d * w]); R.push([q[0] + dy / d * w, q[1] - dx / d * w]); });
  g.beginPath(); [...L, ...R.reverse()].forEach(([a, b], i) => (i ? g.lineTo(x + a * e, y - b * e) : g.moveTo(x + a * e, y - b * e))); g.closePath(); g.fill();
}
const rond = (g, x, y, r) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
const SOL = [[0.12, -0.42, 0.08], [-0.42, -0.12, 0.2], [-0.32, 0.52, 0.26], [0.3, 0.8, 0.24], [1.02, 0.32, 0.36], [0.98, -0.55, 0.36], [0.2, -1.02, 0.2], [-0.85, -0.8, 0.26], [-1.32, 0.15, 0.36], [-1.0, 1.25, 0.34], [-0.15, 2.2, 0.28], [0.58, 3.15, 0.3], [0.66, 4.0, 0.2], [0.36, 4.5, 0.07], [0.0, 4.0, 0.12], [-0.1, 3.0, 0.16], [0.14, 1.0, 0.16], [0.44, -1.3, 0.16], [0.42, -2.15, 0.17], [-0.05, -2.6, 0.13], [-0.5, -2.35, 0.12]];
const FA = [[-0.88, 0.02, 0.1], [-0.78, 0.6, 0.12], [-0.1, 0.99, 0.18], [0.72, 0.72, 0.36], [0.92, -0.1, 0.46], [0.55, -1.15, 0.32], [-0.3, -2.0, 0.16], [-1.05, -2.45, 0.05]];
const SOUPIR = [[-0.22, 1.45, 0.05], [0.12, 0.98, 0.32], [0.3, 0.66, 0.4], [-0.08, 0.28, 0.24], [-0.16, 0.08, 0.3], [0.2, -0.42, 0.24], [0.36, -0.72, 0.05]], SOUPIR2 = [[0.34, -0.72, 0.05], [-0.18, -0.5, 0.26], [-0.36, -0.86, 0.26], [0.02, -1.42, 0.05]];
function cleDe(g, c, x, y, e) { if (c === "sol") { plume(g, SOL, x, y + 3 * e, e); rond(g, x - 0.42 * e, y + 5.05 * e, 0.25 * e); } else { plume(g, FA, x, y + 1 * e, e); rond(g, x - 0.72 * e, y + 1.02 * e, 0.27 * e); rond(g, x + 1.45 * e, y + 0.5 * e, 0.17 * e); rond(g, x + 1.45 * e, y + 1.5 * e, 0.17 * e); } }
function alter(g, a, x, y, e) {
  if (a === 2) { g.lineWidth = 0.15 * e; g.beginPath(); for (const s of [1, -1]) { g.moveTo(x - 0.36 * e, y - 0.36 * s * e); g.lineTo(x + 0.36 * e, y + 0.36 * s * e); } g.stroke(); for (const u of [1, -1]) for (const v of [1, -1]) g.fillRect(x + u * 0.4 * e - 0.17 * e, y + v * 0.4 * e - 0.17 * e, 0.34 * e, 0.34 * e); return; }
  if (a === -2) { alter(g, -1, x - 0.42 * e, y, e); alter(g, -1, x + 0.3 * e, y, e); return; }
  if (a > 0) { g.lineWidth = 0.11 * e; g.beginPath(); for (const q of [-0.19, 0.19]) { g.moveTo(x + q * e, y - (1.25 - q * 0.5) * e); g.lineTo(x + q * e, y + (1.25 + q * 0.5) * e); } g.stroke(); g.beginPath(); for (const q of [-0.38, 0.38]) { g.moveTo(x - 0.45 * e, y + (q + 0.31) * e); g.lineTo(x + 0.45 * e, y + (q + 0.02) * e); g.lineTo(x + 0.45 * e, y + (q - 0.3) * e); g.lineTo(x - 0.45 * e, y + (q - 0.01) * e); g.closePath(); } g.fill(); }
  else if (a < 0) plume(g, [[-0.3, 1.75, 0.11], [-0.3, 0.4, 0.11], [-0.29, -0.62, 0.12], [0.05, -0.33, 0.12], [0.36, 0.1, 0.24], [0.2, 0.46, 0.2], [-0.24, 0.2, 0.08]], x, y, e);
  else { g.lineWidth = 0.11 * e; g.beginPath(); g.moveTo(x - 0.26 * e, y - 1.35 * e); g.lineTo(x - 0.26 * e, y + 0.72 * e); g.moveTo(x + 0.26 * e, y - 0.72 * e); g.lineTo(x + 0.26 * e, y + 1.35 * e); g.stroke(); g.beginPath(); for (const q of [-0.5, 0.42]) { g.moveTo(x - 0.3 * e, y + (q + 0.26) * e); g.lineTo(x + 0.3 * e, y + (q + 0.08) * e); g.lineTo(x + 0.3 * e, y + (q - 0.2) * e); g.lineTo(x - 0.3 * e, y + (q - 0.02) * e); g.closePath(); } g.fill(); }
}
export function tete(g, x, y, b, e) {
  g.save(); g.translate(x, y); g.rotate(-0.36); g.beginPath(); if (b >= 4) { g.rotate(0.36); g.ellipse(0, 0, 0.82 * e, 0.5 * e, 0, 0, 7); g.moveTo(0.34 * e, 0.12 * e); g.ellipse(0, 0, 0.32 * e, 0.42 * e, -0.5, 0, 7); g.fill("evenodd"); } else { g.ellipse(0, 0, 0.66 * e, 0.45 * e, 0, 0, 7); if (b >= 2) { g.moveTo(0.52 * e, 0); g.ellipse(0, 0, 0.54 * e, 0.24 * e, 0, 0, 7); g.fill("evenodd"); } else g.fill(); } g.restore();
}
/* Une page entière. `e` : l'interligne en pixels ; le contexte est placé au coin de la page. `encre` : la couleur. */
export function peindrePage(g, G, n, e, encre = "#22160d", num = true, titre = null) {
  const pg = G.pages[n]; if (!pg) return; g.save(); g.fillStyle = g.strokeStyle = encre; if (!n && titre) { g.textAlign = "center"; g.textBaseline = "alphabetic"; g.font = `${4.1 * e}px Baskerville, "Times New Roman", serif`; g.fillText(titre.titre, G.l / 2 * e, 5.6 * e, (G.l - 6) * e); g.font = `italic ${2.3 * e}px Baskerville, "Times New Roman", serif`; g.fillText([titre.auteur, titre.cat].filter(Boolean).join(", "), G.l / 2 * e, 9 * e, (G.l - 6) * e); } g.lineCap = "butt"; const DI = [0, 1.5, -0.5, 1, 2.5, 0.5, 2], BE = [2, 0.5, 2.5, 1, 3, 1.5, 3.5];
  for (const Z of pg.systemes) {
    const Y = Z.y * e, X0 = Z.x0 * e, X1 = Z.x1 * e, bas = Y + ((Z.nS - 1) * ECART + 4) * e; g.lineWidth = Math.max(0.6, 0.085 * e);
    for (let p = 0; p < Z.nS; p++) for (let i = 0; i < 5; i++) { const y = Y + (p * ECART + i) * e; g.beginPath(); g.moveTo(X0, y); g.lineTo(X1, y); g.stroke(); }
    g.lineWidth = Math.max(0.8, 0.13 * e); g.beginPath(); g.moveTo(X0, Y); g.lineTo(X0, bas); g.stroke();
    { const h = (ECART + 4) * e, x = X0 - 0.35 * e; g.beginPath(); for (const s of [1, -1]) { const y0 = s > 0 ? Y : Y + h, m = Y + h / 2; g.moveTo(x, y0); g.bezierCurveTo(x - 1.5 * e, y0 + s * h * 0.16, x + 0.1 * e, y0 + s * h * 0.36, x - 1.15 * e, m); g.bezierCurveTo(x - 0.35 * e, y0 + s * h * 0.34, x - 1.9 * e, y0 + s * h * 0.14, x, y0); } g.fill(); }      // l'accolade des mains
    for (let p = 0; p < Z.nS; p++) { const y = Y + p * ECART * e; cleDe(g, Z.cles[p], X0 + 1.9 * e, y, e); const N = Math.abs(Z.f), T = Z.f > 0 ? DI : BE; for (let i = 0; i < N; i++) alter(g, Z.f > 0 ? 1 : -1, X0 + (3.7 + i * 0.95) * e, y + (T[i] + (Z.cles[p] === "fa" ? 1 : 0)) * e, e); if (Z.met) { g.font = `700 ${2.55 * e}px "Bodoni 72", Didot, "Times New Roman", serif`; g.textAlign = "center"; g.textBaseline = "middle"; const x = X0 + (4.6 + N * 0.95) * e; g.fillText(Z.met[1], x, y + 1.08 * e); g.fillText(Z.met[2], x, y + 3.08 * e); } }
    if (num && Z.num > 1) { g.font = `italic ${1.7 * e}px Georgia, serif`; g.textAlign = "left"; g.textBaseline = "alphabetic"; g.fillText(Z.num, X0, Y - 1.1 * e); }
    for (const b of Z.barres) { const x = b.x * e; g.lineWidth = Math.max(0.7, 0.13 * e); for (const [a, c] of [[0, ECART + 4], ...(Z.nS > 2 ? [[2 * ECART, 2 * ECART + 4]] : [])]) { g.beginPath(); if (b.fin) { g.moveTo(x - 0.85 * e, Y + a * e); g.lineTo(x - 0.85 * e, Y + c * e); } else { g.moveTo(x, Y + a * e); g.lineTo(x, Y + c * e); } g.stroke(); if (b.fin) g.fillRect(x - 0.45 * e, Y + a * e, 0.45 * e, (c - a) * e); } }
    g.lineWidth = Math.max(0.7, 0.13 * e); for (const [x, y, w] of Z.lignes) { g.beginPath(); g.moveTo(x * e, Y + y * e); g.lineTo((x + w) * e, Y + y * e); g.stroke(); }
    g.lineWidth = Math.max(0.7, 0.12 * e); for (const [x, a, b] of Z.hampes) { g.beginPath(); g.moveTo(x * e, Y + a * e); g.lineTo(x * e, Y + b * e); g.stroke(); }
    for (const q of Z.poutres) { if (q[0] === "3") { g.font = `italic 700 ${1.5 * e}px Georgia, serif`; g.textAlign = "center"; g.textBaseline = "alphabetic"; g.fillText("3", q[1] * e, Y + q[2] * e); continue; } const [a, b, c, d, ht] = q, k = (ht ? 1 : -1) * 0.5 * e; g.beginPath(); g.moveTo(a * e - 0.05 * e, Y + b * e); g.lineTo(c * e + 0.05 * e, Y + d * e); g.lineTo(c * e + 0.05 * e, Y + d * e + k); g.lineTo(a * e - 0.05 * e, Y + b * e + k); g.closePath(); g.fill(); }
    for (const c of Z.crochets) for (let i = 0; i < c.n; i++) { const s = c.haut ? 1 : -1, x = c.x * e, y = Y + (c.y + s * i * 0.8) * e; g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + 0.1 * e, y + s * 0.9 * e, x + 1.35 * e, y + s * 1.2 * e, x + 0.85 * e, y + s * 2.7 * e); g.bezierCurveTo(x + 1.05 * e, y + s * 1.7 * e, x + 0.4 * e, y + s * 1.3 * e, x, y + s * 0.95 * e); g.closePath(); g.fill(); }
    for (const s of Z.silences) { const x = s.x * e, y = Y + s.y * e; if (s.b >= 4) g.fillRect(x - 0.6 * e, y + e, 1.2 * e, 0.55 * e); else if (s.b === 2) g.fillRect(x - 0.6 * e, y + 1.45 * e, 1.2 * e, 0.55 * e); else if (s.b === 1) { plume(g, SOUPIR, x, y + 2 * e, e); plume(g, SOUPIR2, x, y + 2 * e, e); } else { const n = Math.round(Math.log2(1 / s.b)); for (let i = 0; i < n; i++) { rond(g, x - (0.28 + i * 0.16) * e, y + (1.55 + i * 0.95) * e, 0.21 * e); plume(g, [[-0.28 - i * 0.16, -1.68 - i * 0.95, 0.12], [0.02 - i * 0.16, -1.78 - i * 0.95, 0.12], [0.42 - i * 0.2, -1.42 - i * 0.95, 0.05]], x, y, e); } g.lineWidth = 0.12 * e; g.beginPath(); g.moveTo(x + 0.42 * e, y + 1.38 * e); g.lineTo(x - (0.02 + n * 0.12) * e, y + (2.3 + n * 0.85) * e); g.stroke(); } }
    for (const l of Z.liaisons) { const y = Y + (l.y + l.sens * 0.75) * e; for (const [a, b] of [...(l.av ? [[l.x - 2.4, l.x - 0.6]] : []), ...(l.ap ? [[l.x + 0.7, Math.max(l.x + 2.2, l.xf + 0.2)]] : [])]) { const m = (a + b) / 2 * e, h = l.sens * Math.min(1.1, 0.5 + (b - a) * 0.09) * e; g.beginPath(); g.moveTo(a * e, y); g.quadraticCurveTo(m, y + h * 1.7, b * e, y); g.quadraticCurveTo(m, y + h * 1.2, a * e, y); g.fill(); } }
    for (const t of Z.tetes) { const x = t.x * e, y = Y + t.y * e; tete(g, x, y, t.b, e); if (t.alt != null) alter(g, t.alt, (t.xa - 1.35) * e, y, e); if (t.pt) rond(g, x + 1.1 * e, y + (Math.abs(t.y % 1) < 0.1 ? -0.45 * e : 0), 0.2 * e); if (t.o) { const yo = Math.min(Y + (t.p * ECART - 1.4) * e, y - 1.6 * e) - (t.haut ? 2.6 * e : 0); if (t.o === "t") { g.font = `italic 700 ${2 * e}px Georgia, serif`; g.textAlign = "center"; g.textBaseline = "alphabetic"; g.fillText("tr", x, yo); } else { plume(g, [[-0.95, -0.2, 0.1], [-0.5, 0.25, 0.34], [0, -0.2, 0.2], [0.5, 0.25, 0.34], [0.95, -0.2, 0.1]], x, yo, e); if (t.o === "m") { g.lineWidth = 0.12 * e; g.beginPath(); g.moveTo(x, yo - 0.8 * e); g.lineTo(x, yo + 0.8 * e); g.stroke(); } } } }
  }
  g.restore();
}
