/* =============================================================================
   bainsBal.js — LE BAL DE LA TERRASSE : LES RÈGLES (2026-12-24). Pur : ni image, ni son.
   -----------------------------------------------------------------------------
   Guillaume : « ajouter des choses à faire sur le rooftop, une piste de danse ? », « elle doit être très belle et évoquer les danses de salon », « selon les
   soirées, peut être une piste disco ou autre ».
   LE PRINCIPE : tout le monde danse LA MÊME chorégraphie, en formation, comme au ballet. Elle se déduit du disque et du temps écoulé depuis qu'il tourne
   (`cheminDe`) : personne ne se rentre dedans, et la place de chacun ne voyage jamais. Ce qui se joue, c'est la GRÂCE : la flèche du prochain pas, en mesure.
   LE DISQUE DÉCIDE DU DÉCOR : valse et tango au bal, cha-cha-cha aux fanions, java aux lampions, disco sur les dalles de verre. De jour, le bal ; à partir
   de 19 h, la soirée du jour (quatre, à tour de rôle) ; le disque choisi au gramophone passe avant (`CHOIX.fois` tours, puis la soirée reprend).
   ⚠️ RÉSEAU : `t0` est daté par CHAQUE client à la réception du choix ; sans choix, il vient de sa propre horloge. Rien n'est comparé d'un client à l'autre.
   ========================================================================== */
import { PISTE, LUSTRE } from "./bainsEtages.mjs";
/* `bpm`, `temps` (par mesure), `pas` (les temps où l'on pose le pied ; un tableau = la même flèche plusieurs fois), `cote` (la longueur d'un pas, en cases),
   `mes` (mesures par phrase), `phr` (phrases par disque), `duree` (ce que dure un pas, en temps), `duo` : on s'y tient à deux. */
export const DANSES = [
  { id: "valse", bpm: 96, temps: 3, pas: [0], cote: 0.95, mes: 16, phr: 2, duree: 2.1, duo: true, decor: "bal" },
  { id: "tango", bpm: 122, temps: 8, pas: [0, 2, 4, 5, 6], cote: 0.82, mes: 4, phr: 4, duree: 0.62, duo: true, decor: "bal" },
  { id: "chacha", bpm: 112, temps: 4, pas: [0, 1, [2, 2.5, 3]], cote: 0.46, mes: 8, phr: 4, duree: 0.5, duo: true, decor: "latino" },
  { id: "java", bpm: 172, temps: 3, pas: [0], cote: 0.62, mes: 16, phr: 4, duree: 2.0, duo: true, decor: "guinguette" },
  { id: "disco", bpm: 118, temps: 4, pas: [0, 2], cote: 1.1, mes: 8, phr: 4, duree: 0.8, duo: false, decor: "disco" },
];
export const SOIREES = [{ id: "bal", d: [0, 1] }, { id: "disco", d: [4] }, { id: "latino", d: [2, 1] }, { id: "guinguette", d: [3, 0] }], JOUR = [0, 1], SOIR = 19 * 60, PAUSE = 8, CHOIX = { fois: 3 };
export const duree = (d) => DANSES[d].phr * DANSES[d].mes * DANSES[d].temps * 60 / DANSES[d].bpm;
export const soiree = (jour, min) => (min >= SOIR ? SOIREES[(((jour | 0) % 4) + 4) % 4] : null);
/* Le disque qui tourne. `s` : l'heure d'ici, en secondes ; `choix` : { d, t0 } ou null. Rend { d, n (son numéro : il change à chaque disque), t (secondes ; négatif : on change de
   disque), D, decor, choix }. */
export function disqueA(s, jour, min, choix = null) {
  const S = soiree(jour, min), fin = (d, n, t, c) => ({ d, n, t: t - PAUSE, D: duree(d), decor: c ? DANSES[d].decor : S ? S.id : "bal", choix: !!c });
  if (choix) { const L = duree(choix.d) + PAUSE, u = s - choix.t0 + PAUSE - 2.2; if (u >= 0 && u < L * CHOIX.fois) return fin(choix.d, 1e6 + Math.floor(choix.t0) % 1e6 * 10 + Math.floor(u / L), u % L, true); }
  const L = S ? S.d : JOUR, tot = L.reduce((a, d) => a + duree(d) + PAUSE, 0); let u = ((s % tot) + tot) % tot, i = 0; while (i < L.length - 1 && u >= duree(L[i]) + PAUSE) { u -= duree(L[i]) + PAUSE; i++; } return fin(L[i], Math.floor(s / tot) * L.length + i, u, false);
}
const hasard = (g) => { let a = g | 0; return () => { a = Math.imul(a ^ (a >>> 15), 0x2c1b3c6d) + 0x6d2b79f5 | 0; let h = Math.imul(a ^ (a >>> 13), 0x297a2d39); h ^= h >>> 16; return (h >>> 0) / 4294967296; }; };
/* Les flèches : gauche, droite, haut, bas (l'ordre des touches de la gym). */
export const DIRS = [[-1, 0], [1, 0], [0, -1], [0, 1]], BORD = [1.25, 1.55];
const memo = new Map();
/* La chorégraphie d'un disque : { T: l'instant de chaque pas, dir: sa flèche, x, y: où l'on est APRÈS le pas k (x[0] : au départ) }. Chaque phrase va, puis revient par
   les pas contraires : on repasse au départ, la piste ne se quitte jamais. */
export function cheminDe(d, n) {
  const cle = d + ":" + n; if (memo.has(cle)) return memo.get(cle); const D = DANSES[d], r = hasard((n + 1) * 7919 + d * 104729), T = [], dir = [], x = [0], y = [0], b = 60 / D.bpm, mx = Math.floor(BORD[0] / D.cote + 0.02), my = Math.floor(BORD[1] / D.cote + 0.02);
  for (let p = 0; p < D.phr; p++) {
    let G = null; for (let essai = 0; essai < 60 && !G; essai++) {
      const L = []; let X = 0, Y = 0, der = -1, ok = true; for (let m = 0; m < D.mes / 2 && ok; m++) for (const q of D.pas) { const nb = Array.isArray(q) ? q.length : 1, C = [0, 1, 2, 3].filter((k) => { const a = X + DIRS[k][0] * nb, c = Y + DIRS[k][1] * nb; return Math.abs(a) <= mx && Math.abs(c) <= my && !(k === der && r() < 0.55); }); if (!C.length) { ok = false; break; } const k = C[Math.floor(r() * C.length)]; der = k; X += DIRS[k][0] * nb; Y += DIRS[k][1] * nb; L.push(k); }
      if (!ok) continue; let a = X, c = Y, i = 0, bien = true; for (let m = 0; m < D.mes / 2; m++) for (const q of D.pas) { const nb = Array.isArray(q) ? q.length : 1, k = L[i++] ^ 1; a += DIRS[k][0] * nb; c += DIRS[k][1] * nb; if (Math.abs(a) > mx || Math.abs(c) > my) bien = false; } if (bien) G = [...L, ...L.map((k) => k ^ 1)];
    }
    if (!G) { G = []; for (let m = 0; m < D.mes; m++) D.pas.forEach((_, i) => G.push((m + i) & 1)); }       // jamais vu : un pas à gauche, un pas à droite
    let i = 0; for (let m = 0; m < D.mes; m++) for (const q of D.pas) { const k = G[i++]; for (const t of Array.isArray(q) ? q : [q]) { T.push(((p * D.mes + m) * D.temps + t) * b); dir.push(k); x.push(x[x.length - 1] + DIRS[k][0] * D.cote); y.push(y[y.length - 1] + DIRS[k][1] * D.cote); } }
  }
  const c = { T, dir, x, y, n: T.length }; if (memo.size > 12) memo.clear(); memo.set(cle, c); return c;
}
const lisse = (u) => (u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u));
/* Où en est la formation, `t` secondes après le début du disque. Rend { x, y, k (le dernier pas commencé, -1 avant), u (son avancement), bat (les temps écoulés), mes, dans }. */
export function placeA(q) {
  const D = DANSES[q.d], c = cheminDe(q.d, q.n), b = 60 / D.bpm, av = 0.10; let k = -1; if (q.t > -av) { let a = 0, z = c.n - 1; while (a <= z) { const m = (a + z) >> 1; if (c.T[m] - av <= q.t) { k = m; a = m + 1; } else z = m - 1; } }
  const u = k < 0 ? 0 : (q.t - c.T[k] + av) / (D.duree * b), e = D.id === "tango" ? lisse(Math.min(1, u * 1.25)) : lisse(u), bat = q.t / b; return { x: k < 0 ? 0 : c.x[k] + (c.x[k + 1] - c.x[k]) * e, y: k < 0 ? 0 : c.y[k] + (c.y[k + 1] - c.y[k]) * e, k, u: Math.min(1, Math.max(0, u)), bat, mes: Math.floor(bat / D.temps), dans: ((bat % D.temps) + D.temps) % D.temps, c };
}
/* Les places de la formation : les couples ; seuls, au disco (une dalle sur deux). */
export const CENTRE = [LUSTRE[0], LUSTRE[1]], COUPLES = [[0, -1.0], [-2.05, 0.75], [2.05, 0.75]], SEULS = [[0, -0.55], [-2.2, -0.55], [2.2, -0.55], [-2.2, 1.65], [2.2, 1.65], [0, 1.65]];
export const placeDuo = (P, i) => [CENTRE[0] + COUPLES[i][0] + P.x, CENTRE[1] + COUPLES[i][1] + P.y], placeSeul = (P, i) => [CENTRE[0] + SEULS[i][0] + P.x, CENTRE[1] + SEULS[i][1] + P.y];
/* De haut en bas, l'écart se voit moins : on l'ouvre un peu, sinon celui de derrière disparaît derrière l'autre. */
export const APLAT = 0.86;
/* L'étreinte : l'angle du couple (0 : A à gauche, B à droite), l'écart, la montée ; `tour` : B passe sous le bras (0 à 1). */
export function etreinte(d, P) {
  const D = DANSES[d], m = P.mes, u = P.dans / D.temps, s = (v) => lisse(v), pi = Math.PI; if (P.bat < 0) return { an: 0, ecart: 0.46, haut: 0, tour: 0 };
  if (D.id === "valse") return { an: pi * (m + s(u * 1.05)) + 0.10 * Math.sin(u * pi * 2), ecart: 0.42, haut: 0.13 * Math.max(0, Math.sin((u - 0.12) * pi * 1.1)), tour: 0 };
  if (D.id === "java") return { an: pi * (m + s(u)), ecart: 0.38, haut: 0.07 * Math.abs(Math.sin(u * pi)), tour: 0 };
  if (D.id === "tango") { const v = s((P.dans - 6) / 0.8); return { an: pi * (m + v), ecart: 0.40, haut: 0, tour: 0, cambre: m % 4 === 3 ? s((P.dans - 6.2) / 0.7) : 0 }; }
  const t = m % 4 === 3 ? s((P.dans - 1.8) / 1.7) : 0; return { an: 0.30 * Math.sin(P.bat * pi / 2) + pi * Math.floor((m + 1) / 8), ecart: 0.52 + 0.06 * Math.sin(P.bat * pi), haut: 0.03 * Math.abs(Math.sin(P.bat * pi)), tour: t };
}
/* MA GRÂCE. `depart` : à partir de quel pas on me compte (le premier qui laisse le temps de le voir venir). */
export const GRACE = { tot: 0.27, juste: 0.115, avant: 1.0 };
export const rejoindre = (q) => { const c = cheminDe(q.d, q.n); let k = c.T.findIndex((t) => t > q.t + GRACE.avant); return { n: q.n, d: q.d, k0: k < 0 ? c.n : k, k: k < 0 ? c.n : k, note: 0, vu: 0, juste: 0, suite: 0, max: 0, der: null }; };
/* Une flèche : rend "juste", "bien", "pied" (la mauvaise : on lui marche dessus) ou null (rien à faire à cet instant). */
export function flecher(g, q, dir) {
  const c = cheminDe(q.d, q.n); if (g.n !== q.n || g.k >= c.n) return null; const e = q.t - c.T[g.k]; if (Math.abs(e) > GRACE.tot) return null; const bon = c.dir[g.k] === dir, r = !bon ? "pied" : Math.abs(e) < GRACE.juste ? "juste" : "bien"; return compter(g, r);
}
function compter(g, r) { g.k++; g.vu++; g.note += r === "juste" ? 1 : r === "bien" ? 0.72 : 0; if (r === "juste" || r === "bien") { g.juste++; g.suite++; g.max = Math.max(g.max, g.suite); } else g.suite = 0; g.der = r; return r; }
/* Le temps passe : un pas oublié. Rend "manque" ou null. */
export function passe(g, q) { const c = cheminDe(q.d, q.n); if (g.n !== q.n || g.k >= c.n || q.t < c.T[g.k] + GRACE.tot) return null; return compter(g, "manque"); }
export const bulletin = (g) => ({ note: g.vu ? Math.round(100 * g.note / g.vu) / 10 : 0, juste: g.juste, sur: g.vu, max: g.max, compte: g.vu >= 10 });
export const mention = (v) => (v >= 9.2 ? 0 : v >= 7.5 ? 1 : v >= 5 ? 2 : 3);
/* Les deux professeurs, qui n'arrêtent jamais ; et le couple des soirs. `t` : la teinte de leur tenue de scène. */
export const PROFS = [{ id: "rosalinde", g: "f", o: 3, robe: "#a3203c", dore: "#ffd27a" }, { id: "firmin", g: "m", o: 0, habit: "#23222c" }], INVITES = [{ id: "bal-a", g: "f", o: 6, robe: "#2b6f8f", dore: "#dff2f4" }, { id: "bal-b", g: "m", o: 4, habit: "#5a3a2a" }];
export const ATTENTE = [[44.75, PISTE.y - 0.30], [46.35, PISTE.y - 0.30]];               // à côté du gramophone, quand on leur a pris leur cavalier
export const surPiste = (x, y, e = 0.6) => x > PISTE.x - e && x < PISTE.x + PISTE.w + e && y > PISTE.y - e * 0.6 && y < PISTE.y + PISTE.h + e;
