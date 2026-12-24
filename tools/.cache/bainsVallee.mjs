/* =============================================================================
   bainsVallee.js — LA VALLÉE VUE DU TOIT DE LA PISCINE, PEINTE (2026-12-24). Des pixels, sans canevas : se regarde avec `tools/render-vallee.mjs`.
   -----------------------------------------------------------------------------
   Guillaume, 2026-12-24 : « les longues-vues pas cohérentes ». La première vue inventait une ville : un clocher seul, un beffroi, un tribunal à coupole
   verte, des toits rouges. Aucun n'existe à Valley Town, et la longue-vue ne servait qu'à le constater de plus près. Désormais :
   · LES BÂTIMENTS SONT CEUX DU JEU (`facades.js` : les images mêmes de la ville, réduites à leur distance), et rien n'y dépasse qui n'existe ;
   · ILS SONT DANS L'ORDRE où on les verrait d'ici (`CAP`) : d'ouest en est, la mairie, le tribunal, la cathédrale (la plus proche, donc la plus haute), la
     Maison Garfield, le salon ; `versTableau` range de la même façon quiconque se promène en ville ;
   · LA CAMPAGNE EST CELLE DU TRAIN : mêmes pinceaux (`trainPays.js`), mêmes champs, mêmes arbres, même pierre du viaduc.
   Un tableau vaut pour une saison et une neige ; l'heure se pose par-dessus (`bainsVue.tableauVue`). ⚠️ Générateur : près d'une seconde de calcul, à étaler.
   ========================================================================== */
import { BOIS, CHAMPS, FEUILLE, NEIGE, PIERRE, R5, arbre, borne, eau, feu, grain, hach, hex, image, liss, mele, neigeIci, onde, pose, pt, rect, reduite, solHerbe, ton, trait } from "./trainPays.mjs";
import { BAIE, CONVOI, H as HT, loco, roue, tender, voiture, voitureFond, wagon } from "./trainArt.mjs";
import * as PI from "./piscine.mjs";
import { TOWN_BOUTIQUE, TOWN_CHURCH, TOWN_COURT, TOWN_HALL, TOWN_SALON } from "./fermeConstants.mjs";

export const LP = 3072, HP = 384, RUE = 345;                            // la rue du bas, où l'on voit passer les gens
export const VIADUC = { x0: 1330, x1: 2190, y: 246, n: 11 }, MOULIN = { x: 1766, y: 200, h: 58 }, LAC = { x: 2404, y: 273, a: 200, b: 23 };
/* Les monuments : l'image, son milieu, son pied, sa réduction (ce qui est plus loin est plus petit), sa brume. */
export const MONUMENTS = [["townhall", 232, 304, 0.54, 0.10], ["courthouse", 522, 302, 0.52, 0.12], ["eglise", 846, 310, 0.66, 0.05]];
export const ECHOPPES = [["boutique-garfield-simple", 1030, 334, 0.60, 0], ["boutique-salon-simple", 1142, 334, 0.60, 0]];
const MAISONS = ["n1-riche", "s1-enrichie", "s3-riche", "n2-riche", "s4-riche", "s2-simple", "s1-riche", "n1-simple", "s3-simple", "s4-enrichie", "n2-simple", "s3-enrichie", "s4-simple", "s1-simple"].map((n) => "maison-" + n);
export const NOMS = [...MONUMENTS, ...ECHOPPES].map((q) => q[0]).concat(MAISONS);
/* Les images à demander avant de peindre. */
export const besoins = (neige) => [...NOMS.map((n) => n + "-day"), ...NOMS.map((n) => n + "-glow"), ...(neige ? NOMS.map((n) => n + "-snowh") : [])];

/* ── D'UN POINT DE LA VILLE À SA PLACE DANS LE TABLEAU ── par le cap, vu du toit (degrés au nord de l'ouest). Les bornes sont les monuments eux-mêmes : déplacer
   l'un d'eux dans `fermeConstants.js` déplace le promeneur avec lui. */
const capDe = (x, y) => Math.atan2(PI.SUD - 4 - y, PI.LIEU.x + PI.LIEU.w / 2 - x) * 180 / Math.PI, mil = (q) => [q.x + q.w / 2, q.y + q.h];
export const CAP = [[-90, 30], [-30, 150], [capDe(...mil(TOWN_HALL)), 232], [capDe(...mil(TOWN_COURT)), 522], [capDe(...mil(TOWN_CHURCH)), 846], [capDe(...mil(TOWN_BOUTIQUE)), 1030], [capDe(...mil(TOWN_SALON)), 1142], [32, 1226]];
export function versTableau(x, y) {
  const c = capDe(x, y); let i = 1; while (i < CAP.length - 1 && c > CAP[i][0]) i++; const [a, X] = CAP[i - 1], [b, Y] = CAP[i]; return X + (Y - X) * borne((c - a) / Math.max(0.01, b - a));
}

const LUM0 = { bas: [206, 234, 244], haut: [92, 158, 206] }, BRUME = [196, 218, 232], EPINE = R5("#1f4438", "#2b5b47", "#3c7357", "#5a8f6c");
const voile = (s, k, c = BRUME) => { if (!k) return s; const r = image(s.w, s.h); for (let i = 0; i < s.d.length; i += 4) { for (let j = 0; j < 3; j++) r.d[i + j] = s.d[i + j] + (c[j] - s.d[i + j]) * k; r.d[i + 3] = s.d[i + 3]; } return r; };

/* `res` : { facade(nom), lueur(nom) }, des images en pixels ou null. Rend { b (le jour), l (les lumières de la nuit), fumees : [[x, y], …], lampes }. */
export function* peindreVallee(saison, neige, res) {
  const S = saison, hiver = S === "winter", sol = neige ? 0.92 : 0, amb = { saison: S, sol }, b = image(LP, HP), l = image(LP, HP), out = { b, l, fumees: [], lampes: [] };
  const forets = {}, essence = (g, h, i) => { const k = g + h + "|" + i; return forets[k] || (forets[k] = arbre(g, h, 17 + i * 37 + h, S, sol)); };
  /* Poser devant : ce qui passe devant une fenêtre allumée l'éteint. */
  const devant = (s, x, y) => { x = Math.round(x); y = Math.round(y); pose(b, s, x, y); for (let j = Math.max(0, -y); j < Math.min(s.h, HP - y); j++) for (let i = Math.max(0, -x); i < Math.min(s.w, LP - x); i++) if (s.d[(j * s.w + i) * 4 + 3] > 128) l.d[((j + y) * LP + i + x) * 4 + 3] = 0; };
  const plante = (g, h, i, x, y) => { const s = essence(g, h, i); devant(s, x - s.w / 2, y - s.h + 2); };

  /* LES MONTAGNES : deux chaînes, arêtes éclairées de l'ouest, la neige sur les hauteurs. */
  for (let x = 0; x < LP; x++) {
    for (const [m, amp, per, y1, hz] of [[0, 142, 236, 212, 0.46], [1, 92, 148, 220, 0.24]]) {
      const gros = (q) => amp * 0.72 * Math.abs(onde(q, per, 5 + m) * 2 - 1) + onde(q, 31, 8 + m) * 15, lisse = (q) => gros(q + 9) - gros(q - 9);   // ⚠️ la pente se lit sur le GROS relief : sur le détail, elle changeait de signe à chaque caillou, et la neige se rayait de haut en bas
      const cr = (q) => amp * (0.28 + 0.72 * Math.abs(onde(q, per, 5 + m) * 2 - 1)) + onde(q, 31, 8 + m) * 15 + onde(q, 9, 9 + m) * 5, H = cr(x), pente = lisse(x), cl = 0.51 + 0.23 * borne(pente / 9, -1, 1), y0 = y1 - H;
      for (let y = Math.max(0, y0 | 0); y < 238; y++) { const pr = y - y0, ar = grain(x + pr * borne(pente / 6, -0.8, 0.8), pr, 17, 27, 11 + m), k = cl + (ar - 0.5) * 0.75, nv = pr < (neige || hiver ? 78 : 27) * (0.45 + ar) * borne((H / amp - 0.36) / 0.22); pt(b, x, y, mele(nv ? ton(NEIGE, k + 0.16, x, y) : ton([[72, 84, 112], [92, 104, 130], [116, 126, 146], [142, 148, 160]], k, x, y), BRUME, hz)); }
    }
    if (x % 24 === 23) yield;
  }
  /* LES SAPINS du pied des monts, rang par rang. */
  const fo = (x) => 220 - onde(x, 260, 11) * 36 - onde(x, 62, 12) * 10;
  for (let r = 0; r < 6; r++) { for (let i = 0; i < LP / 7 + 2; i++) { const X = i * 7 + (r & 1) * 3 + hach(i, r, 13) * 3, h = 11 + Math.floor(hach(i, r, 14) * 9), y = fo(X) + r * 8 + hach(i, r, 15) * 3; for (let j = 0; j < h; j++) { const w = 0.5 + j * 0.30 * (0.75 + 0.25 * ((j >> 1) & 1)); for (let q = -w; q <= w; q++) { const c = sol && q < w * 0.3 && (j & 3) < 2 ? NEIGE[2] : ton(EPINE, 0.62 - q / w * 0.30 - j / h * 0.15 + (hach(i, r, 16) - 0.5) * 0.3, X + q | 0, y + j); pt(b, X + q, y - h + j, mele(c, BRUME, 0.34 - r * 0.045)); } } if (i % 60 === 59) yield; } }

  /* LES COLLINES ET LEURS CHAMPS : le damier du train, à cette échelle. */
  const hc = (x) => 240 - onde(x, 330, 21) * 25 - onde(x, 70, 22) * 7, C = CHAMPS[S].map(hex);
  for (let x = 0; x < LP; x++) {
    const y0 = hc(x); for (let y = y0 | 0; y < HP; y++) {
      const pr = y - y0, u = x + pr * 1.5 + onde(x, 110, 24) * 26, rg = Math.floor(Math.pow(pr, 0.8) / 6.5), larg = 46 + rg * 12, dec = hach(rg, 1, 25) * 90, cel = Math.floor((u + dec) / larg), bord = Math.floor((u - 2 + dec) / larg) !== cel || Math.floor(Math.pow(Math.max(0, pr - 1.8), 0.8) / 6.5) !== rg, c = C[Math.floor(hach(cel, rg, 26) * C.length)], v = (Math.floor((u + pr * (hach(cel, rg, 27) < 0.5 ? 0.8 : -1.1)) / 3) & 1) * 12 + (hach(x, y, 28) - 0.5) * 12;
      let q = bord ? [62, 92, 54] : [c[0] - v, c[1] - v, c[2] - v]; if (sol && !bord && neigeIci(x, y * 2, sol, 28)) q = ton(NEIGE, 0.80 - pr / 260 + (grain(x, y, 40, 6, 29) - 0.5) * 0.3, x, y); pt(b, x, y, mele(pr < 1.5 ? mele(q, [255, 255, 240], 0.3) : q, BRUME, Math.max(0, 0.20 - pr / 260)));
    } if (x % 24 === 23) yield;
  }

  /* LE LAC, LA RIVIÈRE qui en sort et passe sous le viaduc, leurs berges. */
  const ry = (x) => 326 + 7 * Math.sin(x / 88) + 4 * Math.sin(x / 31) - 38 * liss(borne((x - 2070) / 170));
  for (let x = 1226; x < 2660; x++) {
    const u = (x - LAC.x) / LAC.a, dans = Math.abs(u) < 1, he = dans ? LAC.b * Math.sqrt(1 - u * u) * (0.92 + 0.10 * onde(x, 26, 61)) : 0, riv = x < 2290 ? 10 + 3 * onde(x, 40, 62) : 0;
    for (const [c, r] of [[ry(x), riv], [LAC.y, he]]) { if (r < 1) continue; const y0 = Math.floor(c - r), y1 = Math.ceil(c + r); for (let k = 1; k <= 4; k++) { pt(b, x, y0 - k, sol ? NEIGE[3] : ton(PIERRE, 0.62 - k * 0.08, x, y0 - k), k > 2 ? 0.55 : 1); pt(b, x, y1 + k - 1, sol ? NEIGE[2] : ton(PIERRE, 0.75 - k * 0.1, x, y1 + k), k > 2 ? 0.55 : 1); } }
    for (const [c, r] of [[ry(x), riv], [LAC.y, he]]) { if (r < 1) continue; const y0 = Math.floor(c - r), y1 = Math.ceil(c + r); if (hiver && neige) { for (let y = y0; y < y1; y++) pt(b, x, y, ton(R5("#9cc4d8", "#b8d8e6", "#d4e8f0", "#ecf6fa"), 0.6 + (grain(x, y * 3, 30, 5, 63) - 0.5) * 0.9, x, y)); } else { eau(b, x, y0, y1, LUM0, 63); pt(b, x, y0, [240, 252, 255]); } }
    if (x % 60 === 59) yield;
  }
  for (let i = 0; i < 130; i++) { const a = hach(i, 1, 64) * 6.283, x = LAC.x + Math.cos(a) * LAC.a * 0.985, y = LAC.y + Math.sin(a) * LAC.b * 1.04, n = 4 + hach(i, 2, 64) * 6; if (Math.abs(x - 2470) < 26) continue; for (let k = 0; k < n; k++) { pt(b, x, y - k, sol ? BOIS[4] : k > n - 3 ? BOIS[2] : [96, 128, 66]); } }   // les roseaux
  { rect(b, 2462, LAC.y + 12, 6, 15, BOIS[3]); rect(b, 2467, LAC.y + 12, 1, 15, BOIS[1]); for (let k = 0; k < 15; k += 3) rect(b, 2462, LAC.y + 12 + k, 6, 1, BOIS[2]); }   // le ponton du pêcheur

  /* LES ARBRES DE LA CAMPAGNE, du fond vers nous. */
  { const A = []; for (let i = 0; i < 330; i++) { const x = 1236 + hach(i, 1, 70) * (LP - 1236), pr = Math.pow(hach(i, 2, 70), 1.3) * 104, y = hc(x) + 5 + pr; if (Math.abs(y - ry(x)) < 16 + pr * 0.1 && x < 2290 || Math.hypot((x - LAC.x) / (LAC.a + 14), (y - LAC.y) / (LAC.b + 10)) < 1 || (y > LAC.y && y < LAC.y + 52 && Math.abs(x - LAC.x) < 150) || (Math.abs(x - MOULIN.x) < 34 && y < 290) || (x > 2676 && x < 2990 && y < 352)) continue; const g = hach(i, 3, 70); A.push([x, y, 16 + Math.round((pr * 0.34 + hach(i, 4, 70) * 12) / 5) * 5, g < 0.24 ? "sapin" : g < 0.34 ? "peuplier" : g < 0.50 ? "pommier" : "chene", i % 3]); }
    A.sort((p, q) => p[1] - q[1]); let n = 0; for (const [x, y, h, g, i] of A) if (y < 300) { plante(g, h, i, x, y); if (++n % 6 === 0) yield; } out.pres = A.filter((q) => q[1] >= 300); }

  /* LE MOULIN (ses ailes tournent : `bainsVue.vivant`). */
  { const { x, y, h } = MOULIN; for (let j = 0; j < h; j++) { const w = 12 + j * 0.20; for (let i = -w; i <= w; i++) { const as = Math.floor(j / 4), bl = Math.floor((i + 40 + (as & 1) * 4) / 8), jo = j % 4 === 0 || (((i + 40 + (as & 1) * 4) % 8) | 0) === 0; pt(b, x + i, y + j, ton(PIERRE, 0.92 - (i / w + 1) * 0.26 - (jo ? 0.16 : 0) + (hach(bl, as, 71) - 0.5) * 0.16, i | 0, j)); } } for (let j = 0; j < 17; j++) { const w = 1 + Math.sqrt(1 - (1 - j / 17) ** 2) * 13; for (let i = -w; i <= w; i++) pt(b, x + i, y - 16 + j, sol ? ton(NEIGE, 0.8 - i / w * 0.3, i | 0, j) : ton(R5("#5a2a22", "#7c3a2c", "#a04e38", "#c06a4a"), 0.72 - i / w * 0.34 - (j % 4 === 0 ? 0.2 : 0), i | 0, j)); }
    rect(b, x - 5, y + h - 17, 10, 17, BOIS[1]); rect(b, x - 4, y + h - 16, 8, 16, BOIS[3]); rect(b, x, y + h - 16, 1, 16, BOIS[1]); for (const [i, j] of [[-7, 18], [4, 30]]) { rect(b, x + i, y + j, 6, 8, "#f3ead0"); rect(b, x + i + 1, y + j + 1, 4, 6, "#40566c"); rect(l, x + i + 1, y + j + 1, 4, 6, [255, 206, 120]); } for (let i = -20; i <= 20; i++) { pt(b, x + i, y + 40, BOIS[3]); if (i % 4 === 0) rect(b, x + i, y + 34, 1, 6, BOIS[2]); pt(b, x + i, y + 34, BOIS[4]); } out.fumees.push([x + 60, y + 40]); yield; }

  /* LA FERME DU BOUT DU MONDE : la grange rouge, le silo, la chaumière du jeu, la clôture. */
  { const x = 2708, y = 294, r = R5("#5c1f1a", "#8a3226", "#ad4632", "#cc6246"); for (let j = 0; j < 38; j++) for (let i = 0; i < 70; i++) pt(b, x + i, y - j, ton(r, 0.74 - i / 170 - (i % 5 === 0 ? 0.3 : 0) + (hach(i, j >> 2, 72) - 0.5) * 0.14, i, j)); for (let j = 0; j < 26; j++) { const a = j < 11 ? j * 0.7 : 8 + (j - 11) * 1.9; for (let i = a - 4; i < 74 - a; i++) pt(b, x + i, y - 38 - j, sol ? ton(NEIGE, 0.85 - j / 60, i | 0, j) : ton(R5("#463a38", "#5e4e48", "#7a665a", "#98826e"), 0.72 - (j % 4 === 0 ? 0.25 : 0) - i / 200, i | 0, j)); }
    rect(b, x + 22, y - 26, 26, 27, "#efe6d2"); rect(b, x + 24, y - 24, 22, 25, r[1]); trait(b, x + 24, y - 24, x + 45, y, "#efe6d2", 2); trait(b, x + 45, y - 24, x + 24, y, "#efe6d2", 2); rect(b, x + 30, y - 50, 10, 10, "#efe6d2"); rect(b, x + 32, y - 48, 6, 7, "#33404c"); rect(l, x + 32, y - 48, 6, 7, [255, 206, 120]);
    for (let j = 0; j < 64; j++) for (let i = 0; i < 19; i++) pt(b, x + 76 + i, y - j, ton(R5("#77858e", "#98a6ae", "#bcc8ce", "#dde6ea"), 0.95 - i / 24 - (j % 8 === 0 ? 0.2 : 0), i, j)); for (let j = 0; j < 9; j++) { const w = Math.sqrt(1 - (1 - j / 9) ** 2) * 10; for (let i = -w; i <= w; i++) pt(b, x + 85 + i, y - 73 + j, ton(R5("#6a7882", "#8d9ba4", "#b4c0c6"), 0.8 - i / 24, i | 0, j)); }
    const c = res.facade("maison-s2-simple"); if (c) { const s = reduite(c, 0.46), gl = res.lueur("maison-s2-simple"); devant(s, x + 176, y - s.h + 4); if (gl) pose(l, reduite(gl, 0.46), x + 176, y - s.h + 4); out.fumees.push([x + 176 + s.w * 0.74, y - s.h + 4]); } for (let i = 0; i < 262; i++) { const X = x + 20 + i, Y = y + 22 + Math.round(onde(i, 60, 73) * 4); if (i % 11 < 2) rect(b, X, Y - 9, 1, 11, "#efe6d2"); pt(b, X, Y - 7, [236, 226, 204]); pt(b, X, Y - 3, [204, 192, 166]); } yield; }

  /* LE VIADUC : onze arches de pierre blonde, leurs assises ; à chaque bout, la colline le reprend. */
  { const { x0, x1, y, n } = VIADUC, po = (x1 - x0) / n, R = po / 2 - 8;
    for (let X = x0 - 64; X < x1 + 64; X++) { const u = (((X - x0) % po) + po) % po - po / 2, arche = X > x0 && X < x1; for (let Y = y; Y < y + 78; Y++) { const j = Y - y, q = j - 15; if (arche && Math.abs(u) < R && q > 0 && (q > R || Math.hypot(u, R - q) < R)) continue; if (!arche && j > 18) break; const as = Math.floor(j / 4), dx = (as & 1) * 5, jo = j > 5 && (j % 4 === 0 || ((X + dx) % 10) === 0), arc = arche && Math.abs(u) < R + 3 && q > -4 && Math.hypot(u, Math.min(0, q - R)) < R + 3.5, pile = arche && Math.abs(u) >= R; let v = 0.66 + (hach(Math.floor((X + dx) / 10), as, 74) - 0.5) * 0.26 - (jo ? 0.20 : 0) + (arc ? 0.20 : 0); if (pile && u < 0 && q > 0) v -= 0.22; if (j < 2) v = 1; else if (j < 5) v = 0.5; else if (j < 7) v = 0.28; if (j > 66) v -= 0.12; pt(b, X, Y, sol && j < 2 ? NEIGE[3] : ton(PIERRE, v, X, Y)); l.d[(Y * LP + X) * 4 + 3] = 0; } if (X % 12 < 1) rect(b, X, y - 5, 1, 5, "#4a4038"); pt(b, X, y - 5, [74, 64, 56]); if (X % 40 === 0) yield; }
    for (const [cx, s] of [[x0 - 98, 1], [x1 + 98, -1]]) { for (let i = -64; i <= 46; i++) { const X = cx + i * s, t = borne((i + 64) / 110), H = 64 * liss(borne(t * 1.5)) * (1 - 0.30 * liss(borne((t - 0.6) / 0.4))) + onde(X, 12, 75) * 5 * borne(t * 5), y0 = y + 26 - H, y9 = y + 26 + 20 * Math.sin(Math.PI * borne(t * 0.9 + 0.02)); for (let Y = y0 | 0; Y < y9; Y++) { const pr = Y - y0; if (i > 34 && Y > y - 44) { const as = Math.floor(Y / 4); pt(b, X, Y, ton(PIERRE, 0.70 - (Y % 4 === 0 ? 0.2 : 0) + (hach(Math.floor(X / 7), as, 76) - 0.5) * 0.3 - (i > 43 ? 0.3 : 0), X, Y)); } else pt(b, X, Y, sol ? ton(NEIGE, 0.85 - pr / 120, X, Y) : ton(S === "autumn" ? R5("#665f2f", "#80753a", "#9b8b45", "#b7a356") : R5("#3f6f36", "#548a3d", "#6ea34a", "#8bbb5a"), 0.72 - pr / 110 + (grain(X, Y, 14, 5, 77) - 0.5) * 0.5, X, Y)); } } for (let k = 0; k < 5; k++) plante(k % 2 ? "sapin" : "chene", 26 + k * 5, k % 3, cx + (-46 + k * 17) * s, y + 10 + (k % 3) * 9); } yield; }
  for (const [x, y, h, g, i] of out.pres) if (x > 1250) plante(g, h, i, x, y); delete out.pres; yield;

  /* LA VILLE : le pré où elle est posée, trois rangs de maisons, ses monuments sur leurs places, ses échoppes, la rue. */
  for (let x = 0; x < 1340; x++) { solHerbe(b, x, 266 + onde(x, 90, 80) * 6 + 124 * liss(borne((x - 1190) / 150)), HP, amb, 81, 0.8); if (x % 60 === 59) yield; }
  const bati = (nom, x, y, k, br, fume) => { const f = res.facade(nom); if (!f) return; const s = voile(reduite(f, k), br), X = Math.round(x - s.w / 2), Y = Math.round(y - s.h), gl = res.lueur(nom); devant(s, X, Y); if (gl) pose(l, reduite(gl, k), X, Y); if (fume) { let i = 3; while (i < s.d.length && s.d[i] < 200) i += 4; const p = (i - 3) / 4; out.fumees.push([X + (p % s.w) + 1, Y + Math.floor(p / s.w)]); } };
  const libre = (x, m, tous) => [...MONUMENTS, ...(tous ? ECHOPPES : [])].every(([n, X, , k]) => { const f = res.facade(n); return Math.abs(x - X) > (f ? f.w * k / 2 : 60) * m + 26; });
  const rang = (r, y, k, pas, br, marge) => { const q = []; for (let i = 0; i < 1226 / pas; i++) { const x = 34 + i * pas + (hach(i, r, 82) - 0.5) * pas * 0.24; if (x < 1212 && libre(x, marge, r === 2)) q.push([x, i]); } return q.map(([x, i]) => () => { if (hach(i, r, 84) > 0.45) plante(hach(i, r, 85) < 0.3 ? "peuplier" : "chene", 20 + r * 6 + Math.floor(hach(i, r, 86) * 3) * 4, i % 3, x + pas * 0.5, y - 2); bati(MAISONS[(i * 5 + r * 3 + 2) % MAISONS.length], x, y + (hach(i, r, 87) - 0.5) * 5, k, br, hach(i, r, 88) > 0.55); }); };
  for (const f of rang(0, 284, 0.36, 47, 0.24, 0.1)) { f(); yield; } for (const m of MONUMENTS) { bati(...m, false); yield; }
  for (const [n, X, y, k] of MONUMENTS) { const f = res.facade(n), w = (f ? f.w * k : 120) / 2; for (let x = X - w - 10; x < X + w + 10; x++) for (let Y = y - 1; Y < 334; Y++) { const e = Math.abs(x - X) / (w + 10), u = Math.floor((x - X) * (1 - (Y - y) / 160) / 7 + 90), v = Math.floor((Y - y) / 4); if (e > 0.93 + (hach(x | 0, Y, 89) - 0.5) * 0.1) continue; pt(b, x, Y, sol ? ton(NEIGE, 0.7 + (grain(x, Y, 20, 4, 90) - 0.5) * 0.4, x | 0, Y) : ton(PIERRE, 0.62 + (hach(u, v, 91) - 0.5) * 0.26 - ((Y - y) % 4 === 0 ? 0.12 : 0), x | 0, Y)); } for (const s of [-1, 1]) for (const [d, h] of [[w + 2, 34], [w * 0.74, 27]]) plante("chene", h, (d | 0) % 3, X + s * d, 330 - (h === 34 ? 12 : 0)); }   // chacun a sa place dallée, et ses quatre arbres
  yield; for (const f of rang(1, 308, 0.46, 52, 0.10, 0.82)) { f(); yield; } for (const f of rang(2, 335, 0.58, 76, 0, 0.80)) { f(); yield; } for (const m of ECHOPPES) bati(...m, false);
  for (let x = 0; x < 1262; x++) { const fin = borne((1246 - x) / 40); for (let y = 334; y < 353; y++) { if (hach(x, y, 92) > fin * 1.4) continue; const j = y - 334, v = Math.floor(j / 4), u = Math.floor((x + (v & 1) * 4) / 8); pt(b, x, y, sol && grain(x, y, 22, 4, 93) > 0.42 ? ton(NEIGE, 0.62, x, y) : j < 2 ? PIERRE[4] : j < 3 ? PIERRE[1] : ton(R5("#6a6672", "#827d88", "#9a949c", "#b2acb0"), 0.60 + (hach(u, v, 94) - 0.5) * 0.45 - (j % 4 === 3 || (x + (v & 1) * 4) % 8 === 0 ? 0.2 : 0), x, y)); } }
  for (let x = 62; x < 1230; x += 97) { rect(b, x, 318, 2, 24, "#2a3230"); rect(b, x - 2, 312, 6, 7, "#2a3230"); rect(b, x - 1, 313, 4, 5, "#d8b86a"); feu(l, x - 1, 313, 4, 5); out.lampes.push([x + 1, 316]); } yield;

  for (let k = 0; k < 9; k++) plante(k % 3 ? "chene" : "sapin", 28 + (k % 4) * 6, k % 3, 1216 + k * 13 + hach(k, 1, 96) * 8, 330 + (k % 3) * 12 + k * 2);   // la rue s'en va sous les arbres
  /* LES CIMES tout près, au pied de la piscine : elles bordent le tableau en bas. */
  for (let i = 0; i < 74; i++) { const h = [64, 76, 88][Math.floor(hach(i, 1, 95) * 3)], x = i * 42.5 + hach(i, 2, 95) * 22, g = hach(i, 3, 95) < 0.16 ? "sapin" : "chene"; plante(g, h, i % 3, x, (g === "sapin" ? 352 : 358) + h * 1.04 + hach(i, 4, 95) * 8); if (i % 4 === 3) yield; }
  return out;
}

/* ── LE PETIT TRAIN ── celui du voyage, réduit d'une pièce : le même qu'on a pris. Rend { b, l } (le jour ; ses fenêtres et son fanal, la nuit). */
export function petitTrain(saison, neige) {
  const w = CONVOI.loco.x + CONVOI.loco.w - CONVOI.wagon.x + CONVOI.voiture.w + 6, b = image(w, HT), l = image(w, HT), K = 0.29; let x = 0; const R1 = roue(9, 1, 5, R5("#17191d", "#2b2f36", "#474d57", "#6d7480")), R2 = roue(17, 1, 10, R5("#5c1512", "#8f2a22", "#bb4232", "#dc6a52"));
  const met = (s, l0, roues, R, r) => { pose(b, s, x, 0); for (const q of roues) pose(b, R[0], x + q - r - 1, HT - 2 - 2 * r); x += l0 + 6; };
  met(wagon(saison, true, neige), CONVOI.wagon.w - 4, [20, 44, 112, 136], R1, 9);
  for (let k = 0; k < 2; k++) { pose(b, voitureFond(), x, 0); for (let i = 8; i < CONVOI.voiture.w - 8; i++) for (let y = BAIE.y; y < BAIE.y + BAIE.h - 6; y++) if (i % 34 < 26 || (i > BAIE.x && i < BAIE.x + BAIE.w)) pt(l, x + i, y, [255, 212, 132], 0.85); met(voiture(neige), CONVOI.voiture.w - 4, [30, 62, 240, 272], R1, 10); }
  met(tender(neige), CONVOI.tender.w - 4, [12, 32, 64, 84], R1, 9); const xl = x; met(loco(), CONVOI.loco.w, [26, 172], R1, 9); for (const q of [66, 104, 142]) pose(b, R2[0], xl + q - 18, HT - 36); rect(l, xl + 192, 26, 12, 12, [255, 240, 190]);
  return { b: reduite(b, K), l: reduite(l, K), nez: Math.round((xl + 150) * K) };
}
