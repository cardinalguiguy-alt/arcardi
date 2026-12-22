/* =============================================================================
   enginsArt.js — LA GRUE À TOUR ET LA PELLETEUSE DU CHANTIER DE LA PISCINE (2026-12-22)
   Des volumes de `petit3d.js`, donc sans une image : la flèche tourne et la pelle creuse à la cadence de l'écran. Où en est chaque engin :
   `piscine.js` (`grueA`, `pelleA`). Cases de la ville, y vers le sud. Se regarde en jeu (menu dev, étape forcée).
   ========================================================================== */
import { Volumes, pose, tourne, leve, roule, fois, point, ID3 } from "./petit3d";
import * as PI from "./piscine";
const JAUNE = "#edb52c", ORANGE = "#e07b28", ACIER = "#8d99a1", SOMBRE = "#3c3f46", CREME = "#f3ead2", VERT = "#2f9190", ROUGE = "#d23a2e";
const V = new Volumes();

/* Le mât : quatre montants, des croisillons, une section sur deux plus claire. Rien n'y bouge (l'appelant le cuit). */
export function drawGrueMat(ctx, T, zoom) {
  const G = PI.GRUE, r = 0.42, P = [[-r, r], [r, r], [r, -r], [-r, -r]].map(([x, y]) => [G.x + x, G.y + y]), pas = 1.3, n = Math.floor(G.h / pas);
  V.boite(ID3, G.x - 1.1, G.y - 1.1, 0, 2.2, 2.2, 0.42, "#b9b2a4"); for (const [x, y] of [[-0.8, 0.8], [0.8, 0.8], [0.8, -0.8], [-0.8, -0.8]]) V.boite(ID3, G.x + x - 0.28, G.y + y - 0.28, 0.42, 0.56, 0.56, 0.4, "#9c958a");
  const av = [], ar = [];
  for (let k = 0; k < n; k++) {
    const z0 = 0.42 + k * pas, z1 = z0 + pas;
    for (let i = 0; i < 4; i++) {
      const a = P[i], b = P[(i + 1) % 4], L = i === 2 ? ar : av, s = k % 2 ? [a, b] : [b, a];
      (i > 1 ? ar : av).push([[a[0], a[1], z0], [a[0], a[1], z1], 0.075, JAUNE]); L.push([[a[0], a[1], z1], [b[0], b[1], z1], 0.045, JAUNE], [[s[0][0], s[0][1], z0], [s[1][0], s[1][1], z1], 0.04, JAUNE]);
    }
  }
  V.treillis(ar, { avance: 4 }).treillis(av, { avance: 9 });
  V.peindre(ctx, T, zoom);
}
const MATS = new Map();
/* Le même, cuit une fois par cran (rien n'y bouge) : { im, x, y } en px d'art, à poser à la taille im / zoom. */
export function grueMatCuit(T, zoom, mk) {
  let q = MATS.get(zoom);
  if (!q) { const w = 2.8 * T, h = (PI.GRUE.h + 3.4) * T, im = mk(Math.ceil(w * zoom), Math.ceil(h * zoom)), g = im.getContext("2d"), x = Math.round((PI.GRUE.x - 1.4) * T), y = Math.round((PI.GRUE.y + 1.7) * T - h); g.setTransform(zoom, 0, 0, zoom, -x * zoom, -y * zoom); drawGrueMat(g, T, zoom); q = { im, x, y, w: im.width / zoom, h: im.height / zoom }; if (MATS.size > 4) MATS.clear(); MATS.set(zoom, q); }
  return q;
}
/* Le haut : la couronne, la cabine, la flèche (triangulée), la contre-flèche et son lest, les haubans, le chariot, le câble, la charge. */
export function drawGrueHaut(ctx, T, zoom, g, sec, nuit) {
  const G = PI.GRUE, h = G.h, M = fois(pose(G.x, G.y, h), tourne(g.a)), p = (x, y, z) => point(M, [x, y, z]), L = G.fleche, C = G.contre;
  V.boite(M, -0.55, -0.55, -0.3, 1.1, 1.1, 0.35, ACIER);
  V.boite(M, 0.1, 0.5, -0.1, 0.95, 0.62, 0.95, CREME); V.boite(M, 0.98, 0.56, 0.2, 0.1, 0.5, 0.55, "#6fb9cf"); V.boite(M, 0.25, 1.06, 0.2, 0.65, 0.09, 0.5, "#6fb9cf");
  const pas = 1.0, w = 0.36, H = 0.62, n = Math.round(L / pas);
  const F = [];
  for (let k = 0; k < n; k++) {
    const a = 0.5 + k * pas, b = a + pas, H1 = H * (1 - (k / n) * 0.45), H2 = H * (1 - ((k + 1) / n) * 0.45), c = k % 6 === 5 ? ROUGE : JAUNE;
    for (const s of [-w, w]) F.push([p(a, s, 0), p(b, s, 0), 0.055, c], [p(a, s, 0), p(a + pas / 2, 0, H1), 0.03, c], [p(b, s, 0), p(a + pas / 2, 0, H2), 0.03, c]);
    F.push([p(b, -w, 0), p(b, w, 0), 0.03, c]); if (k) F.push([p(a - pas / 2, 0, H1), p(a + pas / 2, 0, H2), 0.055, c]);
  }
  for (const s of [-w, w]) F.push([p(-0.4, s, 0), p(-C, s, 0), 0.06, JAUNE]); for (let x = 1; x < C; x++) F.push([p(-x, -w, 0), p(-x, w, 0), 0.035, JAUNE]);
  V.treillis(F, { avance: -2 });
  V.boite(M, -C, -0.5, -0.75, 0.55, 1.0, 1.15, "#a9a297"); V.boite(M, -C + 0.62, -0.5, -0.75, 0.55, 1.0, 1.15, "#b5aea2");
  V.boite(M, -C + 1.5, -0.3, 0.05, 0.9, 0.6, 0.45, ORANGE);
  const t = [0, 0, 2.5]; for (const s of [-0.36, 0.36]) { V.barre(p(-0.36, s, 0), p(...t), 0.055, JAUNE); V.barre(p(0.36, s, 0), p(...t), 0.055, JAUNE); }
  for (const x of [L * 0.42, L * 0.8]) V.barre(p(...t), p(x, 0, H * 0.7), 0.02, "#4b4f57", { fin: true }); V.barre(p(...t), p(-C + 0.5, 0, 0.3), 0.02, "#4b4f57", { fin: true });
  V.boite(M, g.r - 0.35, -0.42, -0.2, 0.7, 0.84, 0.16, SOMBRE);
  V.peindre(ctx, T, zoom);
  // le crochet pend du chariot, la charge se balance avec lui ; `balance` : le retard sur la flèche, en cases, perpendiculaire à elle
  const c = p(g.r, 0, -0.2), bx = -Math.sin(g.a) * g.balance, by = Math.cos(g.a) * g.balance, k = [c[0] + bx, c[1] + by, g.z];
  for (const s of [-0.09, 0.09]) V.barre([c[0] + s, c[1], c[2]], [k[0] + s, k[1], k[2] + 0.45], 0.012, "#33363d", { fin: true });
  V.boite(pose(k[0], k[1], k[2] + 0.2), -0.16, -0.12, 0, 0.32, 0.24, 0.3, ROUGE); if (g.charge) drawCharge(g.charge, k, g.a + 0.5 + g.balance * 0.3, sec); V.peindre(ctx, T, zoom);
  if (nuit > 0.02 && Math.floor(sec * 0.75) % 2 === 0) for (const q of [p(...t), p(L + 0.3, 0, 0.3)]) { const x = q[0] * T, y = (q[1] - q[2]) * T; ctx.fillStyle = "rgba(255,60,40,0.28)"; ctx.beginPath(); ctx.arc(x, y, 5, 0, 7); ctx.fill(); ctx.fillStyle = "#ff5a44"; ctx.beginPath(); ctx.arc(x, y, 1.3, 0, 7); ctx.fill(); }
  return { x: k[0], y: k[1], z: k[2] };
}
function drawCharge(quoi, k, a, sec) {
  const M = fois(pose(k[0], k[1], k[2] - 0.9), tourne(a)), q = (x, y, z) => point(M, [x, y, z]), e = (x, y, z) => V.barre([k[0], k[1], k[2] + 0.2], q(x, y, z), 0.012, "#33363d", { fin: true });
  if (quoi === "poutre") { V.boite(M, -1.7, -0.14, 0, 3.4, 0.28, 0.08, ORANGE); V.boite(M, -1.7, -0.04, 0.08, 3.4, 0.08, 0.2, ORANGE); V.boite(M, -1.7, -0.14, 0.28, 3.4, 0.28, 0.08, ORANGE); e(-1.0, 0, 0.36); e(1.0, 0, 0.36); }
  else if (quoi === "benne") { for (const s of [0, 1]) V.boite(M, -0.42 + s * 0.06, -0.42 + s * 0.06, 0.45 - s * 0.35, 0.84 - s * 0.12, 0.84 - s * 0.12, 0.45, s ? ACIER : "#a7b2b9"); e(-0.38, 0, 0.9); e(0.38, 0, 0.9); }
  else if (quoi === "palette") { V.boite(M, -0.6, -0.45, 0, 1.2, 0.9, 0.12, "#c79e62"); for (let z = 0; z < 3; z++) for (let i = 0; i < 3; i++) V.boite(M, -0.54 + i * 0.36, -0.4, 0.12 + z * 0.2, 0.34, 0.8, 0.19, z % 2 === i % 2 ? "#c26f50" : "#b5634a"); e(-0.55, 0, 0.7); e(0.55, 0, 0.7); }
  else if (quoi === "verre") { V.boite(M, -1.0, -0.05, -0.5, 2.0, 0.1, 1.5, "#9fdce0", { a: 0.82 }); V.boite(M, -1.05, -0.07, 0.95, 2.1, 0.14, 0.1, CREME); V.boite(M, -1.05, -0.07, -0.55, 2.1, 0.14, 0.1, CREME); e(-0.8, 0, 1.05); e(0.8, 0, 1.05); }
  else if (quoi === "arc") { let p0 = null; for (let i = 0; i <= 10; i++) { const u = i / 10, t = q(-1.6 + 3.2 * u, 0, 0.75 * Math.sin(Math.PI * u) - 0.1); if (p0) V.barre(p0, t, 0.07, "#b4512e"); p0 = t; } e(-0.8, 0, 0.42); e(0.8, 0, 0.42); }
  else { for (let i = 0; i < 4; i++) V.boite(M, -1.2, -0.3 + i * 0.15, (i % 2) * 0.09, 2.4, 0.14, 0.09, i % 2 ? "#d9b27a" : "#c79e62"); e(-0.8, 0, 0.18); e(0.8, 0, 0.18); }
  void sec;
}
/* LA PELLETEUSE : `u` de 0 à 1 dans son cycle. Elle creuse (la flèche s'allonge, le godet mord, tout remonte), pivote d'un quart de tour,
   vide sur le tas, revient. Chaque articulation suit ses propres clés, lissées : aucun mouvement ne démarre ni ne s'arrête net. */
const CLES = [ // u, cap, flèche, balancier, godet (radians)
  [0.00, -1.62, 0.62, -1.75, -0.9], [0.12, -1.62, 0.16, -1.05, -0.1], [0.22, -1.62, 0.10, -1.55, -1.1], [0.32, -1.62, 0.22, -2.05, -2.0], [0.42, -1.62, 0.78, -2.10, -2.2],
  [0.60, -0.10, 0.80, -1.75, -2.2], [0.66, -0.08, 0.76, -1.45, -1.5], [0.74, -0.08, 0.76, -1.35, 0.25], [0.82, -0.08, 0.80, -1.50, 0.1], [1.00, -1.62, 0.62, -1.75, -0.9]];
export function pellePose(u) { let i = 0; while (i < CLES.length - 2 && u >= CLES[i + 1][0]) i++; const a = CLES[i], b = CLES[i + 1], t = (u - a[0]) / (b[0] - a[0]), s = t * t * (3 - 2 * t); return a.slice(1).map((v, k) => v + (b[k + 1] - v) * s); }
export function drawPelleteuse(ctx, T, zoom, x, y, u, marche, sec) {
  const [cap, f, b, g] = pellePose(u), S = pose(x, y, marche ? 0.012 * Math.sin(sec * 34) : 0);
  for (const s of [-0.95, 0.55]) { V.profil(S, [[-1.15, 0.12], [-0.95, 0], [0.95, 0], [1.15, 0.12], [1.18, 0.36], [0.98, 0.52], [-0.98, 0.52], [-1.18, 0.36]], s, 0.42, SOMBRE); if (s > 0) for (let k = 0; k < 4; k++) V.roue(S, -0.78 + k * 0.52, s + 0.43, 0.25, 0.17, "#73767d", { avance: 0.2 }); }
  V.boite(S, -0.5, -0.5, 0.3, 1.0, 1.0, 0.28, ACIER);
  const M = fois(S, pose(0, 0, 0.58), tourne(cap));
  V.boite(M, -1.25, -0.72, 0, 2.1, 1.44, 0.3, JAUNE); V.boite(M, -1.35, -0.72, 0.1, 0.75, 1.44, 0.72, JAUNE); V.boite(M, -1.42, -0.66, 0.05, 0.16, 1.32, 0.6, SOMBRE);
  V.boite(M, -0.15, -0.70, 0.3, 0.92, 0.66, 0.98, JAUNE); V.boite(M, 0.75, -0.63, 0.5, 0.05, 0.52, 0.66, "#8fd0de", { avance: 0.05 }); V.boite(M, -0.05, -0.74, 0.55, 0.7, 0.05, 0.6, "#8fd0de", { avance: 0.05 }); V.boite(M, -0.05, -0.07, 0.55, 0.7, 0.05, 0.6, "#8fd0de", { avance: 0.05 }); V.boite(M, -0.2, -0.74, 1.28, 1.02, 0.74, 0.08, CREME);
  V.boite(M, -0.95, 0.35, 0.82, 0.12, 0.12, 0.32, SOMBRE);
  // la flèche coudée, le balancier, le godet, les vérins
  const F = fois(M, pose(0.55, 0.22, 0.35), leve(f)); V.profil(F, [[0, -0.13], [1.35, 0.42], [2.75, 0.16], [2.75, -0.02], [1.35, 0.12], [0.1, -0.2]], -0.13, 0.26, JAUNE, { avance: 0.4 });
  const B = fois(F, pose(2.7, 0, 0.06), leve(b)); V.profil(B, [[-0.45, 0.02], [-0.1, 0.17], [1.5, 0.08], [1.5, -0.06], [0, -0.12]], -0.1, 0.2, JAUNE, { avance: 0.7 });
  const D = fois(B, pose(1.46, 0, 0), leve(g)); V.profil(D, [[-0.08, 0.10], [0.42, 0.16], [0.66, -0.12], [0.62, -0.42], [0.30, -0.56], [-0.06, -0.12]], -0.3, 0.6, SOMBRE, { avance: 0.9 });
  const pt = (Q, X, Y, Z) => point(Q, [X, Y, Z]); V.barre(pt(M, 0.7, 0.22, 0.15), pt(F, 1.2, 0, 0.12), 0.06, ACIER, { avance: 0.5 }); V.barre(pt(F, 1.45, 0, 0.42), pt(B, -0.4, 0, 0.04), 0.05, ACIER, { avance: 0.8 });
  const plein = u > 0.26 && u < 0.72; if (plein) V.boite(D, 0.0, -0.26, -0.3, 0.5, 0.52, 0.36, "#6f4e34", { avance: 1.0 });
  V.peindre(ctx, T, zoom);
  if (u > 0.68 && u < 0.80) { const o = pt(D, 0.4, 0, -0.3), t = (u - 0.68) / 0.12; for (let k = 0; k < 16; k++) { const h1 = ((k * 73) % 17) / 17, h2 = ((k * 41) % 13) / 13, z = Math.max(0, o[2] - ((t * 1.6 - h1 * 0.5) ** 2) * 5); if (t * 1.6 < h1 * 0.5) continue; ctx.fillStyle = k % 3 ? "#6f4e34" : "#8d6747"; ctx.fillRect((o[0] + (h2 - 0.5) * 0.7) * T, (o[1] + (h1 - 0.5) * 0.4 - z) * T, 1.6, 1.6); } }
}
/* La toupie à béton : elle coule la dalle et les murs (étapes 2 et 3). `d` : sa rotation (radians). */
export function drawToupie(ctx, T, zoom, x, y, d) {
  const S = pose(x, y, 0);
  for (const X of [-1.7, -0.95, 1.35]) { V.roue(S, X, 0.62, 0.36, 0.36, "#2f3136", { avance: 0.25 }); V.roue(S, X, 0.64, 0.36, 0.16, "#aab2b8", { avance: 0.3 }); }
  V.boite(S, -2.2, -0.55, 0.42, 4.2, 1.1, 0.22, SOMBRE); V.boite(S, 1.0, -0.62, 0.55, 1.15, 1.24, 1.25, VERT); V.boite(S, 1.28, 0.6, 1.08, 0.62, 0.05, 0.5, "#8fd0de", { avance: 0.05 }); V.boite(S, 2.13, -0.5, 1.05, 0.05, 1.0, 0.55, "#8fd0de"); V.boite(S, 0.96, -0.66, 1.78, 1.24, 1.32, 0.09, CREME);
  // la cuve : un tonneau penché, ses bandes tournent
  /* La cuve est ronde : sept anneaux, deux bandes en hélice, et une seconde peau sombre un peu plus large DERRIÈRE qui fait le trait du contour
     (un trait par face dessinait un ballon à facettes). */
  const Q = fois(S, pose(-0.72, 0, 1.72), leve(-0.22)), N = 20, R = [[-1.35, 0.34], [-1.05, 0.58], [-0.6, 0.77], [0, 0.85], [0.5, 0.80], [0.95, 0.64], [1.25, 0.46]], q = (r, a, e) => point(Q, [r[0] * (e ? 1.03 : 1), (r[1] + e) * Math.cos(a), (r[1] + e) * Math.sin(a)]);
  for (let j = 0; j < 6; j++) for (let k = 0; k < N; k++) { const a0 = (k / N) * 2 * Math.PI + d, a1 = ((k + 1) / N) * 2 * Math.PI + d;
    V.face([q(R[j], a1, 0.055), q(R[j + 1], a1, 0.055), q(R[j + 1], a0, 0.055), q(R[j], a0, 0.055)], "#33271f", { sansTrait: true, plat: true, avance: 0.4 });
    V.face([q(R[j], a1, 0), q(R[j + 1], a1, 0), q(R[j + 1], a0, 0), q(R[j], a0, 0)], (k * 2 + j * 3) % N < 6 ? ROUGE : CREME, { sansTrait: true, avance: 0.8 }); }
  V.boite(fois(S, pose(-2.2, 0, 1.2), leve(0.5)), -0.7, -0.14, 0, 0.75, 0.28, 0.08, ACIER); V.peindre(ctx, T, zoom);
}
