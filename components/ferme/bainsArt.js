/* =============================================================================
   bainsArt.js — L'EAU, LES NAGEURS ET LE TOBOGGAN DES BAINS MUNICIPAUX (2026-12-22)
   -----------------------------------------------------------------------------
   Le décor est un rendu (`tools/blender/bains.py`), posé pièce par pièce ; tout ce qui BOUGE est ici : la lumière au fond des bassins,
   les reflets des baies, les ronds dans l'eau, les gouttes, la vapeur, les corps dans l'eau (debout, au crawl, en l'air), l'intérieur du
   toboggan, le tableau des records et l'horloge.
   REPÈRE : le contexte est déjà à l'échelle du monde (16 px d'art par case) ; un point (x, y, z) se voit en (x, y − z).
   ⚠️ AUCUNE RÈGLE DE JEU ICI (`bains.js`), aucun message : ce fichier peint ce qu'on lui donne.
   ⚠️ LES CORPS SONT LA FEUILLE DU PERSONNAGE, découpée et tournée : la coupe, la peau et le maillot de chacun restent les siens.
   ========================================================================== */
import { imageTenace } from "./bitmapAssets";
import { dansTube as tubeHD } from "./bainsTube";
import * as B from "./bains";
import { CADRES, CRANS } from "./bainsCadres";

const T = 16, TAU = Math.PI * 2;
const h2 = (x, y) => { let h = Math.imul(x | 0, 0x27d4eb2d) ^ Math.imul((y | 0) + 0x165667b1, 0x85ebca77); h ^= h >>> 15; h = Math.imul(h, 0x2c1b3c6d); return ((h ^ (h >>> 13)) >>> 0) / 4294967296; };
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const toile = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; };

/* ── LES IMAGES DU DÉCOR ──────────────────────────────────────────────────
   Une image par pièce, par cran de zoom, de jour et de nuit ; la nuit ne se charge qu'à la tombée du jour. */
const IMG = new Map(); let PAL = "";
/* 2026-12-24 — la couleur signée chez le maire : un dossier d'images par couleur, aucun pour celle d'origine. */
export const couleur = (pal) => { PAL = pal || ""; }, pal = () => PAL;
const COMMUN = /^[ets]_/;   // l'étage, le toit, la serre : les mêmes images pour les trois couleurs
const cleDe = (nom, nuit, z) => `${PAL && !COMMUN.test(nom) ? PAL + "/" : ""}${nom}-${nuit ? "nuit" : "jour"}-z${z}`;
function image(nom, nuit, z) {
  const k = cleDe(nom, nuit, z); let i = IMG.get(k);
  if (!i) { i = imageTenace(`/town/bains/${k}.png`); IMG.set(k, i); }   // 2026-12-25 : manquée, elle se redemande (`bitmapAssets.js`)
  return i;
}
const pret = (i) => i.complete && i.naturalWidth > 0;
export const cranDe = (zoom) => CRANS.find((z) => z >= zoom - 0.01) || CRANS[CRANS.length - 1];
/* Ce qu'on voit est-il là pour ce cran ? (appeler déclenche le chargement). ⚠️ Lot 2 : la salle a triplé ; on ne charge que la vue, et on PRÉPARE ce qui est à
   quatorze cases autour : décodées toutes ensemble, ses images pesaient quatre cents mégaoctets, plus qu'un iPad n'en donne à une page. */
export const estLa = (nom) => !nom.startsWith("seau");
const touche = (c, v, m) => c.x < v.x1 + m && c.x + c.w > v.x0 - m && c.y < v.y1 + m && c.y + c.h > v.y0 - m;
export function charger(zoom, nk, vue) {
  const z = cranDe(zoom); let ok = true;
  for (const [n, c] of Object.entries(CADRES)) { const vu = touche(c, vue, 0.5); if (!vu && !touche(c, vue, 14)) continue; for (const nuit of nk < 0.01 ? [false] : nk > 0.99 ? [true] : [false, true]) if (!pret(image(n, nuit, z)) && vu && !n.startsWith("seau")) ok = false; } return ok;
}
/* Un rectangle du fond (en cases), à deux pixels par pixel d'art : la matière que l'eau regarde (`bainsEau.js`). */
export function morceau(nuit, x, y, w, h) {
  const L = Object.entries(CADRES).filter(([n, c]) => c.tri == null && touche(c, { x0: x, y0: y, x1: x + w, y1: y + h }, 0)), I = L.map(([n]) => image(n, nuit, 2)); if (!I.every(pret)) return null;
  const c = toile(w * 32, h * 32), g = c.getContext("2d", { willReadFrequently: true }); L.forEach(([, q], i) => g.drawImage(I[i], (q.x - x) * 32, (q.y - y) * 32)); return c;
}
export function piece(ctx, nom, zoom, nk) {
  const c = CADRES[nom], z = cranDe(zoom), net = Math.abs(z - zoom) < 0.01, S = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = !net;
  const pose = (nuit, a) => { let i = image(nom, nuit, z); if (!pret(i)) { const q = CRANS.map((v) => IMG.get(cleDe(nom, nuit, v))).find((v) => v && pret(v)); if (!q) return; i = q; } const g = ctx.globalAlpha; ctx.globalAlpha = g * a; ctx.drawImage(i, c.x * T, c.y * T, c.w * T, c.h * T); ctx.globalAlpha = g; };
  if (nk < 0.99) pose(false, 1); if (nk > 0.01) pose(true, nk);
  ctx.imageSmoothingEnabled = S;
}

/* 2026-12-30 — LA CAPSULE du grand toboggan, `z` cases au-dessus de la plateforme ; `qui` peint son passager, entre le plancher et le verre. Le dôme repasse devant sa tête. */
export function capsule(ctx, x, y, z, zoom, nk, qui) {
  ctx.save(); ctx.translate(0, -z * T); piece(ctx, "capsule", zoom, nk);
  if (qui) {
    ctx.save(); ctx.translate(0, -B.TOBO.z * T); qui(); ctx.restore();
    ctx.save(); ctx.beginPath(); ctx.ellipse(x * T, (y - B.TOBO.z - 2.0) * T, 0.94 * T, 0.92 * T, 0, 0, Math.PI * 2); ctx.clip(); piece(ctx, "capsule", zoom, nk); ctx.restore();
    ctx.save(); ctx.beginPath(); ctx.rect((x - 0.72) * T, (y - B.TOBO.z - 1.08) * T, 1.44 * T, 1.45 * T); ctx.clip(); ctx.fillStyle = `rgba(235,252,255,${0.26 - 0.10 * nk})`;      // le verre passe devant : deux reflets en biais
    for (const [a, l] of [[-0.55, 0.24], [-0.16, 0.09]]) { ctx.beginPath(); ctx.moveTo((x + a + 0.5) * T, (y - B.TOBO.z - 1.1) * T); ctx.lineTo((x + a + 0.5 + l) * T, (y - B.TOBO.z - 1.1) * T); ctx.lineTo((x + a - 0.3 + l) * T, (y - B.TOBO.z + 0.4) * T); ctx.lineTo((x + a - 0.3) * T, (y - B.TOBO.z + 0.4) * T); ctx.fill(); } ctx.restore();
  }
  ctx.restore();
}

/* 2026-12-24 — LA PLANCHE PLIE. Son image est une photo : on la peint par colonnes d'un pixel d'art, d'autant plus bas qu'on est près du bout (`fl` : la flèche au bout, en cases, vers le bas). */
export function planche(ctx, nom, zoom, nk, pl, fl) {
  if (Math.abs(fl) < 0.012) return piece(ctx, nom, zoom, nk); const c = CADRES[nom], z = cranDe(zoom), xa = pl.bout + 3.6, n = Math.round((xa - c.x) * T), S = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = false;
  for (const [nuit, k] of nk < 0.01 ? [[false, 1]] : nk > 0.99 ? [[true, 1]] : [[false, 1], [true, nk]]) { const i = image(nom, nuit, z); if (!pret(i)) continue; const e = i.width / (c.w * T), g = ctx.globalAlpha; ctx.globalAlpha = g * k; for (let q = 0; q < n; q++) { const u = 1 - (q + 0.5) / n; ctx.drawImage(i, q * e, 0, e, i.height, c.x * T + q, c.y * T + Math.round(fl * u * u * T * z) / z, 1, c.h * T); } ctx.drawImage(i, n * e, 0, i.width - n * e, i.height, c.x * T + n, c.y * T, c.w * T - n, c.h * T); ctx.globalAlpha = g; }
  ctx.imageSmoothingEnabled = S;
}

/* ── L'EAU ────────────────────────────────────────────────────────────────
   Les caustiques : le filet de lumière au fond d'un bassin. Une tuile de quatre cases qui se répète dans l'espace ET dans le temps (24
   images ; les cinq vitesses sont des entiers, la boucle se referme), à deux tons francs, au demi-pixel d'art. Deux images par image de jeu
   à la première visite : rien ne saute. */
const NC = 24, LC = 128; let CAU = 0, PLANCHE = null;
export function preparerEau(n = 2) {
  if (!PLANCHE) PLANCHE = toile(LC * 6, LC * 4);
  while (n-- > 0 && CAU < NC) {
    const f = CAU, th = (f / NC) * TAU, g = PLANCHE.getContext("2d"), im = g.createImageData(LC, LC), V = [-3, -2, -1, 1, 2];
    for (let y = 0; y < LC; y++) for (let x = 0; x < LC; x++) {
      const px = (x / LC) * TAU - 250, py = (y / LC) * TAU - 250; let i = px, j = py, s = 1;
      for (const v of V) { const t = v * th + 1.7 * v; const a = px + Math.cos(t - i) + Math.sin(t + j), b = py + Math.sin(t - j) + Math.cos(t + i); i = a; j = b; s += 1 / Math.hypot(px / (Math.sin(i + t) / 0.005), py / (Math.cos(j + t) / 0.005)); }
      const q = Math.pow(Math.abs(1.17 - Math.pow(s / V.length, 1.4)), 8), o = (y * LC + x) * 4;
      const a = q > 0.62 ? 235 : q > 0.40 ? 120 : q > 0.27 ? 42 : 0; im.data[o] = 214; im.data[o + 1] = 255; im.data[o + 2] = 246; im.data[o + 3] = a;
    }
    g.putImageData(im, (f % 6) * LC, Math.floor(f / 6) * LC); CAU++;
  }
  return CAU >= NC;
}
/* Le filet couvre la boîte `R` (cases), tuile par tuile, depuis UNE planche. ⚠️ Pas de `createPattern` ici : vingt-quatre motifs qui se relaient
   faisaient sauter une image toutes les 0,6 s (mesuré sur M4 à ×2 : jusqu'à 130 ms bloquées dans `fillRect`). En « lighter », deux bords de tuile à
   demi couverts s'additionnent juste : aucune couture, même entre deux pixels. */
function filet(ctx, k, dx, dy, ech, a, R) {
  if (!CAU) return; const f = ((k % CAU) + CAU) % CAU, sx = (f % 6) * LC, sy = Math.floor(f / 6) * LC, L = LC * 0.5 * ech, S = ctx.imageSmoothingEnabled;
  ctx.globalAlpha = a; ctx.globalCompositeOperation = "lighter"; ctx.imageSmoothingEnabled = false;
  for (let y = dy + Math.floor((R[1] * T - dy) / L) * L; y < R[3] * T; y += L) for (let x = dx + Math.floor((R[0] * T - dx) / L) * L; x < R[2] * T; x += L) ctx.drawImage(PLANCHE, sx, sy, LC, LC, x, y, L, L);
  ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over"; ctx.imageSmoothingEnabled = S;
}
/* Le contour d'un bassin, à fleur d'eau. */
function contour(ctx, id) {
  const R = id === "bassin" ? B.BASSIN : id === "fosse" ? B.FOSSE : id === "froid" ? B.FROID : null; ctx.beginPath();
  if (R) { ctx.rect(R.x * T, R.y * T, R.w * T, R.h * T); return; }
  const el = (E, k = 1) => { ctx.moveTo((E[0] + E[2] * k) * T, E[1] * T); ctx.ellipse(E[0] * T, E[1] * T, E[2] * k * T, E[3] * k * T, 0, 0, TAU); };
  if (id === "jacuzzi") el(B.JACUZZI); else for (const E of B.LAGON) el(E);
}
const BOITES = { bassin: [B.BASSIN.x, B.BASSIN.y, B.BASSIN.x + B.BASSIN.w, B.BASSIN.y + B.BASSIN.h], fosse: [B.FOSSE.x, B.FOSSE.y, B.FOSSE.x + B.FOSSE.w, B.FOSSE.y + B.FOSSE.h], froid: [B.FROID.x, B.FROID.y, B.FROID.x + B.FROID.w, B.FROID.y + B.FROID.h],
  lagon: [Math.min(...B.LAGON.map((e) => e[0] - e[2])), Math.min(...B.LAGON.map((e) => e[1] - e[3])), Math.max(...B.LAGON.map((e) => e[0] + e[2])), Math.max(...B.LAGON.map((e) => e[1] + e[3]))], jacuzzi: [B.JACUZZI[0] - B.JACUZZI[2], B.JACUZZI[1] - B.JACUZZI[3], B.JACUZZI[0] + B.JACUZZI[2], B.JACUZZI[1] + B.JACUZZI[3]] };
/* L'EAU DE SECOURS (l'appareil n'a pas WebGL) : l'ancienne, deux fois plus lente. L'eau de tous les jours est dans `bainsEau.js`. */
export function eau(ctx, now, vue, nk, soleil) {
  const k = Math.floor(now / 190), jour = 1 - nk; preparerEau(1);
  for (const id of Object.keys(BOITES)) {
    const [x0, y0, x1, y1] = BOITES[id]; if (x1 < vue.x0 || x0 > vue.x1 || y1 < vue.y0 || y0 > vue.y1) continue;
    ctx.save(); contour(ctx, id); ctx.clip(); const f = id === "fosse" ? 0.55 : 1, a = (0.13 + 0.23 * soleil * jour + 0.15 * nk) * f, vu = [Math.max(x0, vue.x0), Math.max(y0, vue.y0), Math.min(x1, vue.x1), Math.min(y1, vue.y1)];
    filet(ctx, k, 5, 9, id === "fosse" ? 1.9 : 1.5, a, vu); ctx.fillStyle = nk > 0.5 ? "#a9f7ee" : "#ffffff"; const N = Math.round((x1 - x0) * (y1 - y0) * 0.25);
    for (let i = 0; i < N; i++) { const per = 3600 + h2(i, 3) * 2600, u = ((now + h2(i, 9) * per) % per) / per, g = Math.floor((now + h2(i, 9) * per) / per), x = x0 + h2(i, g) * (x1 - x0), y = y0 + h2(g, i + 40) * (y1 - y0), s = Math.sin(u * Math.PI); if (x < vue.x0 || x > vue.x1 || y < vue.y0 || y > vue.y1) continue; ctx.globalAlpha = s * (0.3 + 0.3 * h2(i, 5)); const w = (1.5 + 4.5 * h2(i, 7)) * s; ctx.fillRect(Math.round((x * T - w / 2) * 2) / 2, Math.round(y * T * 2) / 2, w, 0.5); }
    ctx.globalAlpha = 1; ctx.restore();
  }
}
/* Les bulles du bain bouillonnant : par-dessus l'eau, quelle qu'elle soit. */
export function bulles(ctx, now) { const [x, y, a, b] = B.JACUZZI; ctx.fillStyle = "#f4fffd"; for (let i = 0; i < 150; i++) { const v = now / 900 + h2(i, 1), u = v % 1, a2 = h2(i, 2) * TAU, r = Math.sqrt(h2(i, Math.floor(v))) * 0.80; ctx.globalAlpha = (1 - u) * 0.7; const s = 0.6 + u * 1.9; ctx.fillRect(Math.round((x + Math.cos(a2) * r * a) * T * 2) / 2, Math.round((y + Math.sin(a2) * r * b) * T * 2) / 2, s, s * 0.7); } ctx.globalAlpha = 1; }

/* La nuit, les bassins éclairent la salle : une lueur d'eau qui déborde sur le carrelage et respire avec les vagues. Peinte une fois, petite (4 px par
   case), floue, puis étirée ; ajoutée au sol avant les corps. `nk` : la nuit, 0 à 1. */
let LUEUR = null;
export function lueur(ctx, now, nk) {
  if (nk < 0.05) return;
  if (!LUEUR) { const z = 4; LUEUR = toile(B.W * z, B.H * z); const g = LUEUR.getContext("2d"); g.filter = "blur(7px)"; g.scale(z / T, z / T); for (const [id, c] of [["bassin", "#2fd0dc"], ["fosse", "#2a86ff"], ["lagon", "#3fe6c4"], ["jacuzzi", "#5ff0dc"], ["froid", "#4aa8ff"]]) { contour(g, id); g.fillStyle = c; g.fill(); if (id === "jacuzzi") g.fill(); } g.filter = "none"; g.globalCompositeOperation = "destination-out"; for (const id of Object.keys(BOITES)) { contour(g, id); g.fill(); } }   // l'eau elle-même est déjà peinte éclairée
  const S = ctx.imageSmoothingEnabled; ctx.save(); ctx.globalCompositeOperation = "lighter"; ctx.globalAlpha = nk * (0.62 + 0.05 * Math.sin(now / 900) + 0.03 * Math.sin(now / 370)); ctx.imageSmoothingEnabled = true; ctx.drawImage(LUEUR, 0, 0, B.W * T, B.H * T); ctx.restore(); ctx.imageSmoothingEnabled = S;
}

/* ── LES EFFETS : RONDS, GOUTTES, ÉCUME, TRACES DE PAS, VAPEUR ─────────────── */
export function creerEffets() { return { ronds: [], gouttes: [], ecume: [], pas: [], sable: [], vap: [], couronnes: [], impacts: [] }; }
const pousse = (L, o, max) => { L.push(o); if (L.length > max) L.splice(0, L.length - max); };
export const rond = (F, x, y, k = 1, now = performance.now()) => pousse(F.ronds, { x, y, k, t: now }, 60);
/* `F.mousse(x, y, k, r)` : l'écume de l'eau simulée (`BE.mousser`) ; sans carte graphique, les petits carrés d'avant. */
export const ecume = (F, x, y, k = 1, now = performance.now()) => (F.vraie && F.mousse ? F.mousse(x, y, 0.5 * k, 0.30 + 0.12 * k) : pousse(F.ecume, { x, y, k, t: now, g: Math.random() * 99 | 0 }, 140));
export const goutte = (F, x, y, z, vx, vy, vz) => pousse(F.gouttes, { x, y, z, vx, vy, vz, g: Math.random() }, 520);
/* Une gerbe : `k` de 0,3 (une main) à 2 (un plat du plongeoir). 2026-12-24 — refaite : une COURONNE d'eau qui s'ouvre et retombe (`F.couronnes`), les gouttes que ses pointes lâchent,
   puis le jet qui remonte du trou, comme dans l'eau. */
export function gerbe(F, x, y, k, now = performance.now()) {
  pousse(F.couronnes, { x, y, k, t: now, g: Math.random() * 97 | 0, jet: 0 }, 14);
  const n = Math.round(8 + 26 * k); for (let i = 0; i < n; i++) { const a = Math.random() * TAU, v = (0.5 + 0.8 * Math.random()) * (0.6 + 0.8 * k); goutte(F, x + Math.cos(a) * 0.32 * k, y + Math.sin(a) * 0.20 * k, 0.1, Math.cos(a) * v, Math.sin(a) * v * 0.55, (1.9 + Math.random() * 2.3) * Math.sqrt(k) * 1.45); }
  for (let i = 0; i < 3; i++) rond(F, x, y, (0.7 + i * 0.5) * k, now + i * 130); if (F.vraie && F.mousse) F.mousse(x, y, 1.1, 0.35 + 0.35 * k); else for (let i = 0; i < 5 * k; i++) ecume(F, x + (Math.random() - 0.5) * k, y + (Math.random() - 0.5) * 0.6 * k, 1 + k, now);
}
export function trace(F, x, y, dir, now = performance.now()) { pousse(F.pas, { x, y, dir, t: now }, 160); }
/* 2026-12-27 — LES PAS DANS LE SABLE (Guillaume : « et les traces de pieds sur le sable de la greenhouse »). C'étaient les pas mouillés du carrelage, deux petits rectangles gris. Ici un pied nu : le talon, la plante, cinq orteils, creusés dans le
   sable : le fond dans l'ombre du bord nord-ouest, d'où vient le jour, un bourrelet clair de l'autre côté. Dessinés une fois, vingt-quatre directions par pied, sur UNE planche ; une trace coûte un `drawImage`. */
const DIR_S = 24, COTE_S = 64, ART_S = 8.6, PIED_S = 1.42; let planS = null;
function planSable() {
  if (planS) return planS; const c = document.createElement("canvas"); c.width = DIR_S * COTE_S; c.height = 2 * COTE_S; const g = c.getContext("2d"), k = COTE_S / ART_S * PIED_S;
  const pied = (a, s, dx, dy, gros) => { g.save(); g.translate(COTE_S / 2 + dx * k, COTE_S / 2 + dy * k); g.rotate(a); g.scale(k, k * s); g.beginPath(); const o = (x, y, rx, ry, r = 0) => { g.moveTo(x + (rx + gros) * Math.cos(r), y + (rx + gros) * Math.sin(r)); g.ellipse(x, y, rx + gros, ry + gros, r, 0, TAU); };
    o(-1.15, 0, 0.62, 0.52); o(-0.35, 0.22, 0.75, 0.30); o(0.62, 0.02, 0.72, 0.68, 0.12); [[1.52, -0.42, 0.27], [1.62, -0.06, 0.20], [1.54, 0.22, 0.18], [1.38, 0.46, 0.16], [1.16, 0.66, 0.14]].forEach(([x, y, r]) => o(x, y, r, r)); g.fill("nonzero"); g.restore(); };
  for (let s = 0; s < 2; s++) for (let i = 0; i < DIR_S; i++) { const a = i / DIR_S * TAU, m = s ? 1 : -1; g.save(); g.beginPath(); g.rect(i * COTE_S, s * COTE_S, COTE_S, COTE_S); g.clip(); g.translate(i * COTE_S, s * COTE_S);
    g.fillStyle = "rgba(255,253,238,0.85)"; pied(a, m, 0.24, 0.26, 0.12); g.fillStyle = "rgba(164,120,62,0.85)"; pied(a, m, 0, 0, 0.02); g.globalCompositeOperation = "source-atop"; g.fillStyle = "rgba(218,182,118,0.92)"; pied(a, m, 0.22, 0.24, -0.02); g.globalCompositeOperation = "source-over"; g.restore(); }
  return (planS = c);
}
export function pasSable(F, x, y, a, cote, vie = 48000, now = performance.now()) { pousse(F.sable, { x, y, i: ((Math.round(a / TAU * DIR_S) % DIR_S) + DIR_S) % DIR_S, s: cote ? 1 : 0, t: now, vie }, 420); }
function sables(ctx, F, now) {
  if (!F.sable.length) return; F.sable = F.sable.filter((p) => now - p.t < p.vie); const P = planSable(), av = ctx.globalAlpha;
  for (const p of F.sable) { const u = (now - p.t) / p.vie; ctx.globalAlpha = av * Math.min(1, (1 - u) * 1.7) * 0.92; ctx.drawImage(P, p.i * COTE_S, p.s * COTE_S, COTE_S, COTE_S, p.x * T - ART_S / 2, p.y * T - ART_S / 2, ART_S, ART_S); } ctx.globalAlpha = av;
}
/* Ce qui est à plat, sous les corps : les pas mouillés sur le carrelage, les ronds et l'écume sur l'eau. */
export function effetsBas(ctx, F, now, vraie) {   // `vraie` : l'eau simulée fait elle-même ses ronds
  sables(ctx, F, now); F.pas = F.pas.filter((p) => now - p.t < 14000);
  for (const p of F.pas) { const u = (now - p.t) / 14000; ctx.fillStyle = `rgba(52,72,84,${(0.30 * (1 - u)).toFixed(3)})`; const X = p.x * T, Y = p.y * T, v = p.dir < 2; ctx.fillRect(X - (v ? 0.75 : 1.25), Y - (v ? 1.25 : 0.75), v ? 1.5 : 2.5, v ? 2.5 : 1.5); ctx.fillRect(X - 1.5, Y - 0.5 - (v ? 2 : 0), 1, 0.5); }
  F.ronds = F.ronds.filter((r) => now - r.t < 1500);
  if (!vraie) for (const r of F.ronds) { const u = (now - r.t) / 1500; if (u < 0 || !B.eauA(r.x, r.y)) continue; const R = (2 + 15 * u) * r.k; for (const [d, c, a] of [[0, "255,255,255", 0.62], [-1.4, "20,86,110", 0.20]]) { if (R + d < 1) continue; ctx.strokeStyle = `rgba(${c},${(a * (1 - u)).toFixed(3)})`; ctx.lineWidth = 0.75; ctx.beginPath(); ctx.ellipse(r.x * T, r.y * T, R + d, (R + d) * 0.52, 0, 0, TAU); ctx.stroke(); } }
  F.ecume = F.ecume.filter((e) => now - e.t < 1100);
  for (const e of F.ecume) { const u = (now - e.t) / 1100; if (!B.eauA(e.x, e.y)) continue; ctx.fillStyle = `rgba(240,255,252,${(0.72 * (1 - u)).toFixed(3)})`; for (let i = 0; i < 6; i++) if (h2(i, e.g) > u) ctx.fillRect(Math.round((e.x * T + (h2(i, e.g + 1) - 0.5) * 9 * e.k * (0.5 + u)) * 2) / 2, Math.round((e.y * T + (h2(i, e.g + 2) - 0.5) * 5 * e.k * (0.5 + u)) * 2) / 2, 1 + (1 - u), 0.75); }
}
/* Une poignée de papiers (le podium) : ils montent, ralentissent, puis volettent jusqu'au sol. */
export function confettis(F, x, y, z, now = performance.now()) { const C = ["#d9483b", "#f3c04a", "#2f9190", "#f7efd8", "#23508a", "#ef8fa6"]; for (let i = 0; i < 90; i++) { const a = Math.random() * TAU, v = 0.5 + Math.random() * 2.2; pousse(F.gouttes, { x, y: y + 0.3, z: z + 1.2, vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.35, vz: 3 + Math.random() * 4.5, t: now, g: Math.random(), c: C[i % C.length] }, 420); } }
export function gouttesPas(F, dt) { for (const g of F.gouttes) { g.x += g.vx * dt; g.y += g.vy * dt; g.z += g.vz * dt; if (g.c) { g.vz = Math.max(g.vz - 7 * dt, -0.95); g.vx *= Math.exp(-dt * 1.6); g.x += Math.sin(g.z * 5 + g.g * 40) * dt * 0.5; } else g.vz -= 9.5 * dt; }
  const now = performance.now(); F.gouttes = F.gouttes.filter((g) => { if (g.z > -0.05) return true; if (!g.c && B.eauA(g.x, g.y)) { pousse(F.impacts, { x: g.x, y: g.y, t: now, k: 0.6 + g.g * 0.8 }, 90); if (F.vraie && F.mousse && g.g > 0.55) F.mousse(g.x, g.y, 0.16, 0.2); } return false; });
  // la couronne nourrit l'écume là où elle retombe ; un peu plus tard, le jet du milieu lâche ses gouttes
  F.couronnes = F.couronnes.filter((c) => { const u = (now - c.t) / (420 + 160 * c.k); if (u > 0.45 && !c.jet && c.k > 0.35) { c.jet = 1; for (let i = 0; i < 4 + 9 * c.k; i++) goutte(F, c.x + (Math.random() - 0.5) * 0.12, c.y, 0.3 + Math.random() * 0.5, (Math.random() - 0.5) * 0.9, (Math.random() - 0.5) * 0.4, (2.2 + 2.4 * Math.random()) * Math.sqrt(c.k)); }
    if (u > 0.55 && u < 1 && F.vraie && F.mousse) { const R = rayonC(c, u); for (let i = 0; i < 3; i++) { const a = Math.random() * TAU; F.mousse(c.x + Math.cos(a) * R, c.y + Math.sin(a) * R * 0.72, 0.9 * dt * 9, 0.26); } } return u < 1.9; }); }
const rayonC = (c, u) => (0.16 + 0.62 * Math.sqrt(c.k)) * (0.35 + 0.65 * Math.min(1, u * 1.15));
/* La couronne : des langues d'eau en rond, chacune sa hauteur, penchées vers le dehors ; celles du fond d'abord. Puis le jet. Peintes en rangées d'un demi-pixel d'art, comme l'eau. */
function couronne(ctx, c, now) {
  const D = 420 + 160 * c.k, u = (now - c.t) / D; if (u < 0) return; const px = (x, y, w, h = 0.5) => ctx.fillRect(Math.round((x - w / 2) * 2) / 2, Math.round(y * 2) / 2, Math.max(0.5, Math.round(w * 2) / 2), h);
  if (u < 1) { const n = Math.round(9 + 7 * c.k), R = rayonC(c, u) * T, H = (5 + 15 * Math.sqrt(c.k)) * 4 * u * (1 - u); for (let q = 0; q < n; q++) { const a = -Math.PI / 2 + (q % 2 ? 1 : -1) * Math.ceil(q / 2) * (TAU / n) + (h2(q, c.g) - 0.5) * 0.3, X = c.x * T + Math.cos(a) * R, Y = c.y * T + Math.sin(a) * R * 0.62, h = H * (0.45 + 0.75 * h2(q + 3, c.g)), w = (1.6 + 2.2 * c.k) * (0.7 + 0.6 * h2(q, c.g + 5)), fond = Math.sin(a) < -0.2;
      for (let j = 0; j < h; j += 0.5) { const v = j / h, L = w * Math.pow(1 - v, 0.75), dx = Math.cos(a) * v * v * (2 + 3.5 * c.k) + Math.sin(j * 0.9 + q * 2) * 0.35; ctx.globalAlpha = (fond ? 0.42 : 0.62) * (1 - 0.35 * v) * Math.min(1, (1 - u) * 3); ctx.fillStyle = fond ? "#b9e9ee" : "#d3f5f5"; px(X + dx, Y - j, L); ctx.globalAlpha *= 1.3; ctx.fillStyle = "#ffffff"; px(X + dx - L * 0.32, Y - j, L * 0.30); } } }
  const v = (u - 0.45) / 1.15; if (v > 0 && v < 1 && c.k > 0.35) { const h = (7 + 13 * Math.sqrt(c.k)) * 4 * v * (1 - v), X = c.x * T, Y = c.y * T; for (let j = 0; j < h; j += 0.5) { const z = j / h, L = (1.3 + 1.7 * c.k) * (1 - 0.72 * z) * (0.85 + 0.25 * Math.sin(j * 1.4 + now / 45)); ctx.globalAlpha = 0.72 * (1 - 0.4 * z); ctx.fillStyle = "#c6f0f2"; px(X + Math.sin(j * 0.5 + c.g) * 0.4, Y - j, L); ctx.fillStyle = "#ffffff"; px(X - L * 0.25 + Math.sin(j * 0.5 + c.g) * 0.4, Y - j, L * 0.38); } }
  ctx.globalAlpha = 1;
}
/* LE SILLAGE : `L`, les points par où le corps est passé ({ x, y, c : le cap, v : l'allure, t }). Deux lames en V, qui s'écartent d'autant qu'on est passé il y a longtemps, claires dessus et
   sombres derrière, rompues ; entre elles, deux ou trois rides en travers, presque rien. ⚠️ L'eau simulée ne sait pas le faire : ses ondes vont plus vite que le nageur, elle n'en tirait que des ronds. */
const VIE_S = 2000;
export function sillage(ctx, L, now, nk) {
  while (L.length && now - L[0].t > VIE_S) L.shift(); if (L.length < 2) return; const clair = nk > 0.5 ? "#a9dcea" : "#f2fffd", sombre = nk > 0.5 ? "#06304a" : "#1c6f86", a0 = ctx.globalAlpha;
  const pt = (q, s) => { const e = (now - q.t) / 1000, l = q.l + q.v * 0.36 * e / (1 + 0.28 * e); return [(q.x - Math.sin(q.c) * l * s) * T, (q.y + Math.cos(q.c) * l * s) * T]; };
  for (const s of [-1, 1]) for (let i = L.length - 1; i > 0; i--) { const p = L[i], q = L[i - 1]; if (p.saut) continue; const [x0, y0] = pt(p, s), [x1, y1] = pt(q, s), d = Math.hypot(x1 - x0, y1 - y0); if (d > 24) continue; const u = (now - q.t) / VIE_S, k = Math.pow(1 - u, 1.4) * Math.min(1, p.v / 1.5), n = Math.max(1, Math.ceil(d / 0.75)); if (k < 0.03) continue;
    for (let j = 0; j < n; j++) { const f = j / n, X = x0 + (x1 - x0) * f, Y = y0 + (y1 - y0) * f, g = h2(p.n * 7 + j, s + 2); if (g < 0.12 + 0.62 * u) continue; const w = 1.5 - 0.8 * u; ctx.globalAlpha = a0 * k * 0.34; ctx.fillStyle = sombre; ctx.fillRect(Math.round((X + Math.sin(p.c) * s * 1.2) * 2) / 2 - 0.5, Math.round((Y - Math.cos(p.c) * s * 1.2) * 2) / 2, 1, 0.75); ctx.globalAlpha = a0 * k * (0.45 + 0.45 * g); ctx.fillStyle = clair; ctx.fillRect(Math.round((X - w / 2) * 2) / 2, Math.round((Y - w / 4) * 2) / 2, w, 0.5 + 0.25 * (1 - u)); } }
  ctx.fillStyle = clair; for (let i = L.length - 5; i > 0; i--) { const p = L[i]; if (p.n % 5 || p.v < 0.9) continue; const u = (now - p.t) / VIE_S, [xa, ya] = pt(p, -1), [xb, yb] = pt(p, 1), cr = 3.2; ctx.globalAlpha = a0 * 0.26 * Math.pow(1 - u, 1.2); for (let j = 1; j < 14; j++) { const f = j / 14, m = 4 * f * (1 - f); if (h2(p.n, j) < 0.25 + 0.5 * u) continue; ctx.fillRect(Math.round((xa + (xb - xa) * f - Math.cos(p.c) * m * cr) * 2) / 2, Math.round((ya + (yb - ya) * f - Math.sin(p.c) * m * cr) * 2) / 2, 1.5, 0.5); } }
  ctx.globalAlpha = a0;
}
/* Une goutte est un trait : sa tête, et la traîne de sa vitesse ; dessous, son ombre sur l'eau. Où elle tombe, un rond d'un pixel s'ouvre et s'éteint. */
export function effetsHaut(ctx, F, now = performance.now()) {
  F.impacts = F.impacts.filter((i) => now - i.t < 380); for (const i of F.impacts) { const u = (now - i.t) / 380, r = (0.8 + 2.6 * u) * i.k; ctx.globalAlpha = 0.8 * (1 - u); ctx.fillStyle = "#f2fffd"; const X = i.x * T, Y = i.y * T; ctx.fillRect(Math.round((X - r) * 2) / 2 - 0.5, Math.round(Y * 2) / 2, 1, 0.5); ctx.fillRect(Math.round((X + r) * 2) / 2 - 0.5, Math.round(Y * 2) / 2, 1, 0.5); ctx.fillRect(Math.round((X - r * 0.6) * 2) / 2, Math.round((Y + r * 0.5) * 2) / 2, r * 1.2, 0.5); if (u < 0.35) ctx.fillRect(Math.round(X * 2) / 2 - 0.25, Math.round((Y - 1.5) * 2) / 2, 0.5, 1.5); } ctx.globalAlpha = 1;
  for (const c of F.couronnes) couronne(ctx, c, now);
  for (const g of F.gouttes) { if (g.c) { ctx.fillStyle = g.c; const e = Math.abs(Math.sin(g.z * 7 + g.g * 30)); ctx.fillRect(Math.round(g.x * T * 2) / 2, Math.round((g.y - g.z) * T * 2) / 2, 0.5 + 1.5 * e, 1); continue; }
    const s = g.g > 0.8 ? 1.5 : g.g > 0.35 ? 1 : 0.5, X = g.x * T, Y = (g.y - g.z) * T; if (g.z > 0.25 && s > 0.5) { ctx.fillStyle = "rgba(6,52,80,0.16)"; ctx.fillRect(Math.round(X * 2) / 2, Math.round(g.y * T * 2) / 2, s, 0.5); }
    ctx.fillStyle = "rgba(150,228,234,0.60)"; for (let j = 1; j <= 3; j++) ctx.fillRect(Math.round((X - g.vx * j * 0.16) * 2) / 2, Math.round((Y - (g.vy - g.vz) * j * 0.16) * 2) / 2, Math.max(0.5, s - 0.5), Math.max(0.5, s - 0.5)); ctx.fillStyle = "#f6fffe"; ctx.fillRect(Math.round(X * 2) / 2, Math.round(Y * 2) / 2, s, s); }
}
/* La vapeur : de grosses bouffées au pochoir qui montent et se défont ; `k` : leur force. Peinte par-dessus les corps. */
export function vapeur(ctx, now, x0, y0, x1, y1, k, nk) {
  ctx.fillStyle = nk > 0.5 ? "#cfd6f4" : "#ffffff"; const N = Math.round((x1 - x0) * 3.2);
  for (let i = 0; i < N; i++) { const per = 4200 + 2600 * h2(i, 1), u = ((now + h2(i, 2) * per) % per) / per, g = Math.floor((now + h2(i, 2) * per) / per), x = x0 + h2(i, g) * (x1 - x0) + Math.sin(now / 1900 + i) * 0.3, y = y1 - h2(g, i) * (y1 - y0) * 0.8 - u * 1.6, r = 3 + 8 * u;
    ctx.globalAlpha = k * Math.sin(u * Math.PI) * 0.17; for (const [dx, dy, q] of [[0, 0, 1], [-0.8, 0.2, 0.7], [0.75, -0.15, 0.75], [0.1, -0.7, 0.6]]) { const R = r * q, X = x * T + dx * r, Y = y * T + dy * r; for (let j = -Math.round(R); j <= R; j += 1.5) { const w = Math.sqrt(Math.max(0, R * R - j * j)); ctx.fillRect(Math.round(X - w), Y + j * 0.8, Math.round(w * 2), 1.5); } } }
  ctx.globalAlpha = 1;
}
/* Les rais du soleil sous la charpente : de larges bandes en biais, et la poussière qui y danse. */
export function rais(ctx, now, vue, k) {
  if (k < 0.03) return; ctx.save(); ctx.globalCompositeOperation = "lighter";
  for (let n = -2; n < B.W / 4.8; n++) { const x = n * 4.8 + 1.7, w = 1.5 + 0.5 * Math.sin(n * 2.3); if (x > vue.x1 + 2 || x + w + 14 < vue.x0) continue; ctx.globalAlpha = k * (0.045 + 0.02 * Math.sin(now / 3100 + n * 1.7)); ctx.fillStyle = "#ffe9b0"; ctx.beginPath(); ctx.moveTo(x * T, 0.2 * T); ctx.lineTo((x + w) * T, 0.2 * T); ctx.lineTo((x + w + 14) * T, 35.4 * T); ctx.lineTo((x + 14 - 1.2) * T, 35.4 * T); ctx.fill(); }
  ctx.fillStyle = "#fff4cf"; for (let i = 0; i < 150; i++) { const x = (h2(i, 1) * B.W + now / 9000 * (0.4 + h2(i, 4))) % B.W, y = (h2(i, 2) * 34 + Math.sin(now / 2600 + i) * 0.6 + 34) % 34; ctx.globalAlpha = k * 0.4 * (0.5 + 0.5 * Math.sin(now / 900 + i * 3)); ctx.fillRect(x * T, y * T, 0.5, 0.5); }
  ctx.restore();
}

/* ── LES CORPS ────────────────────────────────────────────────────────────
   `F` : { f (la feuille), k (1 ou 2 px par pixel d'art), nf } ; la rangée 1 est le DOS : couchée, tournée vers le cap, c'est un nageur vu d'en
   haut. La peau se lit une fois sur la feuille, pour peindre des bras qui bougent. */
const PEAU = new WeakMap();
export function peau(F) {
  let p = PEAU.get(F.f); if (p) return p; p = ["#eec39a", "#c9966e"];
  try { const d = F.f.getContext("2d").getImageData(8 * F.k, 7 * F.k, 1, 1).data; if (d[3] > 200) { const q = (m) => `rgb(${d[0] * m | 0},${d[1] * m | 0},${d[2] * m | 0})`; p = [q(1), q(0.80)]; } } catch {}
  PEAU.set(F.f, p); return p;
}
export const bout = (ctx, F, rang, im, sx, sy, sw, sh, dx, dy, dw = sw, dh = sh) => ctx.drawImage(F.f, (im * 16 + sx) * F.k, (rang * 24 + sy) * F.k, sw * F.k, sh * F.k, dx, dy, dw, dh);
/* Un membre : un trait de deux pixels, l'épaule à la main, sans lissage visible. */
export function bras(ctx, x0, y0, x1, y1, coul, w = 2) { const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.5)); ctx.fillStyle = coul; for (let i = 0; i <= n; i++) { const u = i / n; ctx.fillRect(Math.round((x0 + (x1 - x0) * u - w / 2) * 2) / 2, Math.round((y0 + (y1 - y0) * u - w / 2) * 2) / 2, w, w); } }

/* AU CRAWL. `ph` compte les mains qui entrent dans l'eau (une par unité) ; `cap` : 0 vers l'est, π/2 vers le sud. */
export function nageur(ctx, F, x, y, cap, ph, now, o = {}) {
  const X = x * T, Y = y * T, [P0, P1] = peau(F), roulis = Math.sin(ph * Math.PI) * 0.12, a0 = ctx.globalAlpha, S = ctx.imageSmoothingEnabled;
  // l'ombre au fond du bassin
  ctx.save(); ctx.translate(X + 3, Y + 8); ctx.rotate(cap); ctx.fillStyle = "rgba(6,46,74,0.20)"; ctx.beginPath(); ctx.ellipse(0, 0, 11, 4, 0, 0, TAU); ctx.fill(); ctx.restore();
  ctx.save(); ctx.imageSmoothingEnabled = false; ctx.translate(X, Y); ctx.rotate(cap + Math.PI / 2 + roulis * 0.5);
  // les jambes battent sous la surface
  for (const s of [0, 1]) { const b = Math.sin(now / 62 + s * Math.PI) * 1.1; ctx.globalAlpha = a0 * 0.52; bout(ctx, F, 1, 0, s ? 8 : 5, 16.5, 3, 7.5, (s ? 0 : -3) + (s ? 0.3 : -0.3), 3.5, 3, 7.5 + b); }
  // un bras tire dessous, l'autre revient par-dessus ; la main entre devant à chaque unité de `ph`
  const B1 = [0, 1].map((s) => { const u = ((ph / 2 + s * 0.5) % 1 + 1) % 1, c = Math.cos(u * TAU), si = Math.sin(u * TAU), cote = s ? 1 : -1, hors = si < 0; return { hors, x0: cote * 3.2, y0: -5.4, x1: cote * (3.0 + (hors ? 3.4 : 1.4) * Math.abs(si)), y1: -5.4 - c * 8.2, u }; });
  for (const b of B1) if (!b.hors) { ctx.globalAlpha = a0 * 0.45; bras(ctx, b.x0, b.y0, b.x1, b.y1, P1); }
  ctx.globalAlpha = a0 * 0.92; bout(ctx, F, 1, 0, 4.5, 10, 7, 7, -3.5, -6.5); ctx.globalAlpha = a0; ctx.fillStyle = "rgba(47,175,190,0.30)"; ctx.fillRect(-3.5, -1.5, 7, 2.5);
  bout(ctx, F, 1, 0, 2, 0, 12, 10.5, -6 + roulis * 4, -15.5);
  for (const b of B1) if (b.hors) { const mx = (b.x0 + b.x1) / 2 + Math.sign(b.x0) * 1.4, my = (b.y0 + b.y1) / 2; bras(ctx, b.x0, b.y0, mx, my, P0); bras(ctx, mx, my, b.x1, b.y1, P0); ctx.fillStyle = "rgba(255,255,255,0.8)"; ctx.fillRect(b.x1 - 0.5, b.y1 - 0.5, 1, 1); }
  // l'eau se bombe devant le crâne : une lame courte, brillante, collée à la tête (le reste du sillage et l'écume des pieds : `sillage`, `F.mousse`)
  for (let i = -5; i <= 5; i++) { const f = i / 5, w = Math.sin(now / 130 + i * 1.7) * 0.4; ctx.globalAlpha = a0 * (0.85 - 0.55 * Math.abs(f)); ctx.fillStyle = "#f6fffe"; ctx.fillRect(i * 1.15 - 0.6, -16.4 + f * f * 5.2 + w, 1.25, 0.75); if (Math.abs(i) < 5) { ctx.globalAlpha = a0 * 0.30; ctx.fillStyle = "#125a74"; ctx.fillRect(i * 1.15 - 0.6, -17.3 + f * f * 5.2 + w, 1.25, 0.5); } }
  ctx.restore(); ctx.imageSmoothingEnabled = S; ctx.globalAlpha = a0; void o;
}
/* DEBOUT DANS L'EAU : le corps s'enfonce de `sink` px d'art ; sous la ligne d'eau, il pâlit et ondule. */
export function dansEau(ctx, F, x, y, dir, im, sink, now, o = {}) {
  const X = Math.round(x * T), Yl = Math.round(y * T), bob = Math.sin(now / 640 + x * 3) * 0.6, haut = Yl - 24 + sink + bob, rang = dir === 0 ? 0 : dir === 1 ? 1 : 2, S = ctx.imageSmoothingEnabled, a0 = ctx.globalAlpha, vis = 24 - sink - bob;
  ctx.save(); ctx.imageSmoothingEnabled = false; ctx.translate(X, 0); if (dir === 2) ctx.scale(-1, 1);
  ctx.globalAlpha = a0 * 0.40; for (let s = 0; s < sink; s += 2) bout(ctx, F, rang, im, 0, vis + s, 16, Math.min(2, 24 - vis - s), -8 + Math.sin(now / 210 + s * 0.9) * (0.5 + s * 0.09), Yl + s * 0.72, 16, 1.6);
  ctx.globalAlpha = a0; bout(ctx, F, rang, im, 0, 0, 16, vis, -8, haut, 16, vis);
  ctx.restore(); ctx.imageSmoothingEnabled = S;
  if (o.bouee) return;
  // la ligne d'eau : l'ourlet que l'eau fait en montant contre le corps, vu de face, rompu ; et une ride lente qui s'en écarte. Avant : un anneau de quatorze points tout autour, un cerceau.
  for (let i = -6; i <= 6; i++) { const f = i / 6, g = Math.sin(now / 260 + i * 2.1 + x * 9); if (g < -0.72) continue; ctx.fillStyle = `rgba(246,255,253,${(0.88 - 0.45 * Math.abs(f)).toFixed(2)})`; ctx.fillRect(Math.round((X + i * 0.92) * 2) / 2 - 0.5, Math.round((Yl + 1.4 - f * f * 2.0) * 2) / 2, 1, 0.5); }
  { const u = ((now / 2300 + x * 0.37 + y * 0.61) % 1 + 1) % 1, r = 6.5 + 7 * u; ctx.fillStyle = `rgba(236,255,252,${(0.34 * (1 - u) * Math.min(1, u * 6)).toFixed(3)})`; for (let i = 0; i < 26; i++) { const a = (i / 26) * TAU; if (h2(i, Math.floor(now / 2300 + x * 0.37 + y * 0.61)) < 0.34 + 0.4 * u || Math.sin(a) < -0.75) continue; ctx.fillRect(Math.round((X + Math.cos(a) * r) * 2) / 2 - 0.75, Math.round((Yl + 0.5 + Math.sin(a) * r * 0.42) * 2) / 2, 1.5, 0.5); } }
  ctx.fillStyle = "rgba(12,84,104,0.22)"; ctx.fillRect(X - 5, Yl + 0.75, 10, 0.75);
}
/* La bouée : l'arrière avant le corps, l'avant après. */
export function bouee(ctx, x, y, now, devant) {
  const X = x * T, Y = y * T + Math.sin(now / 640 + x * 3) * 0.6 - 1, t = now / 5200;
  for (let i = 0; i < 40; i++) { const a = (i / 40) * TAU, s = Math.sin(a); if (devant ? s < 0 : s >= 0) continue; const q = Math.floor(((a + t) / TAU) * 8) & 1; for (const [r, d, c] of [[9.5, 0, q ? "#c23b2c" : "#dfd6c2"], [8.7, -1.2, q ? "#e8604a" : "#fffaf0"]]) { ctx.fillStyle = c; ctx.fillRect(Math.round((X + Math.cos(a) * r) * 2) / 2 - 1.5, Math.round((Y + s * r * 0.5 + d) * 2) / 2 - 1.25, 3, 2.75); } }
}
/* EN L'AIR : `a` en tours (0 les pieds en bas, ½ la tête) ; groupé, le corps se ramasse. (x, y) sous le plongeur, z sa hauteur. */
export function plongeur(ctx, F, x, y, z, a, tenu, cote = 1) {
  const S = ctx.imageSmoothingEnabled, [P0, P1] = peau(F); ctx.save(); ctx.imageSmoothingEnabled = false; ctx.translate(x * T, (y - z) * T - 9); ctx.scale(cote, 1); ctx.rotate(a * TAU);
  if (tenu) { bout(ctx, F, 2, 0, 3, 10, 10, 13, -4, -2, 9, 8); bout(ctx, F, 2, 0, 2, 0, 12, 10, -6.5, -9.5); bras(ctx, 0, 1, 5, 4.5, P0); bras(ctx, 5, 4.5, 1, 6, P1); }
  else { bout(ctx, F, 2, 0, 0, 0, 16, 24, -8, -12); if (a > 0.12) { bras(ctx, -0.5, -4, 0.5, -17, P0); bras(ctx, 1.5, -4, 2, -17, P1); } else { bras(ctx, -1, -1, -7, -4, P0); bras(ctx, 1, -1, 7, -4, P0); } }
  ctx.restore(); ctx.imageSmoothingEnabled = S;
}
export function ombreEau(ctx, x, y, z) { const r = 7 / (1 + z * 0.35); ctx.fillStyle = `rgba(5,44,70,${(0.30 / (1 + z * 0.3)).toFixed(3)})`; ctx.beginPath(); ctx.ellipse(x * T, y * T, r, r * 0.45, 0, 0, TAU); ctx.fill(); }
/* Une silhouette sous l'eau : après l'entrée, avant de remonter (`u` de 0 à 1). */
/* AU BORD (2026-12-24 : « animation de sortie de piscine, un peu plus lente ») : les mains sur la margelle, on s'enfonce pour prendre l'élan, on pousse, un genou, on se
   redresse en ruisselant. `u` de 0 à 1 ; `sink` : la profondeur d'où l'on part. */
export function sortie(ctx, F, x, y, dir, u, sink, now) {
  const e = (a, b) => { const v = clamp((u - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); }, s = Math.max(0, (sink + 2.2 * Math.sin(Math.PI * clamp(u / 0.30, 0, 1))) * (1 - e(0.28, 0.72))), genou = Math.sin(Math.PI * clamp((u - 0.55) / 0.4, 0, 1)) * 2.4, [P0] = peau(F);
  if (s > 1) { dansEau(ctx, F, x, y, dir, 0, s, now); const X = x * T, Y = y * T - 24 + s; ctx.save(); const q = dir === 0 ? 5 : dir === 1 ? -4 : 0, c = dir === 2 ? -1 : dir === 3 ? 1 : 0, bord = 1 - e(0.30, 0.66); if (bord > 0.05) for (const k of [-1, 1]) bras(ctx, X + (c ? c * 3 : k * 4.5), Y + 12.5 + (c ? k : 0), X + (c ? c * (5 + 4 * bord) : k * 5.5), Y + 13 + (c ? k * 2 + 1 : q * bord + 2), P0); ctx.restore(); }
  else { const S = ctx.imageSmoothingEnabled, rang = dir === 0 ? 0 : dir === 1 ? 1 : 2; ctx.save(); ctx.imageSmoothingEnabled = false; ctx.translate(Math.round(x * T), Math.round(y * T)); if (dir === 2) ctx.scale(-1, 1); bout(ctx, F, rang, 1, 0, 16, 16, 8, -8, -8); bout(ctx, F, rang, 1, 0, 0, 16, 17, -8, -24 + genou, 16, 17); ctx.restore(); ctx.imageSmoothingEnabled = S; }
  ctx.fillStyle = "#dffcfb"; for (let i = 0; i < 12; i++) { const v = (now / 380 + h2(i, 3)) % 1; ctx.globalAlpha = (1 - v) * 0.85 * e(0.2, 0.4); ctx.fillRect(Math.round((x * T - 5 + h2(i, 5) * 10) * 2) / 2, Math.round((y * T - 15 + v * v * 15) * 2) / 2, 0.75, 1.5); } ctx.globalAlpha = 1;
}
/* À L'ÉCHELLE d'un plongeoir, de dos : la main gauche avec le pied droit, un barreau à la fois. `ph` compte les barreaux. */
export function grimpeur(ctx, F, x, y, z, ph) {
  const S = ctx.imageSmoothingEnabled, [P0, P1] = peau(F), v = ph - Math.floor(ph), pair = Math.floor(ph) & 1, k = v * v * (3 - 2 * v), a = pair ? k : 1 - k, b = 1 - a; ctx.save(); ctx.imageSmoothingEnabled = false; ctx.translate(Math.round(x * T * 2) / 2 + (a - 0.5) * 1.1, Math.round((y - z) * T * 2) / 2);
  bout(ctx, F, 1, 0, 4, 17, 4, 7, -4.5, -7.5 - a * 3.2, 4, 7 - a * 1.2); bout(ctx, F, 1, 0, 8, 17, 4, 7, 0.5, -7.5 - b * 3.2, 4, 7 - b * 1.2);
  bout(ctx, F, 1, 0, 3, 9, 10, 9, -5, -15.5); bras(ctx, -4.6, -13, -5.4, -17.5 - b * 5, P0); bras(ctx, 4.6, -13, 5.4, -17.5 - a * 5, P1); bout(ctx, F, 1, 0, 1, 0, 14, 11, -7, -24.5); ctx.restore(); ctx.imageSmoothingEnabled = S;
}
export function sousEau(ctx, F, x, y, u, cap) { ctx.save(); ctx.imageSmoothingEnabled = false; ctx.globalAlpha = 0.42 * Math.min(1, u * 5) * (0.55 + 0.45 * u); ctx.translate(x * T, y * T + 9 * (1 - u)); ctx.rotate(cap + Math.PI / 2); ctx.scale(0.82 + 0.18 * u, 0.82 + 0.18 * u); bout(ctx, F, 1, 0, 0, 0, 16, 24, -8, -12); ctx.restore(); }
/* Allongé sur un transat : la feuille couchée, la tête au dossier. */
export function couche(ctx, F, x, y, gauche = false) { const S = ctx.imageSmoothingEnabled; ctx.save(); ctx.imageSmoothingEnabled = false; ctx.translate(x * T, y * T); ctx.rotate(gauche ? -Math.PI / 2 : Math.PI / 2);   // `gauche` : la tête de ce côté (l'oreiller des pierres chaudes)
  bout(ctx, F, 0, 0, 2, 0, 12, 10, -6, -13); bout(ctx, F, 0, 0, 2, 10, 12, 14, -6, -3, 12, 15); ctx.restore(); ctx.imageSmoothingEnabled = S; }

/* ── LE MUR DU NORD : le ciel derrière les baies, l'horloge, le tableau ────── */
const BAIES = B.BAIES;   // la même liste que le rendu
export function mur(ctx, now, min, nk, meteo) {
  // la pluie coule sur les carreaux, la neige y passe ; le couchant les dore
  const y0 = B.MUR - B.BAIE.haut - B.BAIE.arc, y1 = B.MUR - B.BAIE.bas, dore = clamp(1 - Math.abs(min - 1140) / 90, 0, 1);
  for (const x of BAIES) {
    if (dore > 0.02) { ctx.globalAlpha = 0.34 * dore; ctx.fillStyle = "#ff9a4a"; ctx.fillRect(x * T, y0 * T + 12, B.BAIE.w * T, (y1 - y0) * T - 12); ctx.globalAlpha = 1; }
    if (meteo.pluie > 0.05) { ctx.fillStyle = nk > 0.5 ? "#8fa8d8" : "#eefaff"; for (let i = 0; i < 34 * meteo.pluie; i++) { const u = (now / (900 + 900 * h2(i, x)) + h2(i, x * 9)) % 1; ctx.globalAlpha = 0.55 * (1 - u * 0.6); ctx.fillRect(Math.round((x + 0.1 + h2(i, x * 3) * (B.BAIE.w - 0.25)) * T * 2) / 2, (y0 + 0.4 + u * (y1 - y0 - 0.6)) * T, 0.5, 3 + 3 * h2(i, 8)); } }
    if (meteo.neige > 0.05) { ctx.fillStyle = "#ffffff"; for (let i = 0; i < 36 * meteo.neige; i++) { const u = (now / (4200 + 2600 * h2(i, x)) + h2(i, x * 9)) % 1; ctx.globalAlpha = 0.85; ctx.fillRect((x + 0.15 + ((h2(i, x * 3) + Math.sin(now / 1500 + i) * 0.05 + 1) % 1) * (B.BAIE.w - 0.3)) * T, (y0 + 0.4 + u * (y1 - y0 - 0.5)) * T, 1, 1); } }
    ctx.globalAlpha = 1;
  }
  // l'horloge : l'heure du jeu
  const cx = B.HORLOGE.x * T, cy = (B.MUR - B.HORLOGE.z) * T + 0.5; for (const [u, l, w, c] of [[min / 720, 13, 2.5, "#2b2622"], [min / 60, 20, 1.5, "#2b2622"], [now / 60000, 21, 0.75, "#c23b2c"]]) { const a = u * TAU; ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(cx - Math.sin(a) * 2, cy + Math.cos(a) * 2); ctx.lineTo(cx + Math.sin(a) * l, cy - Math.cos(a) * l); ctx.stroke(); }
  ctx.fillStyle = "#e0a63c"; ctx.fillRect(cx - 1.5, cy - 1.5, 3, 3);
}
export function tableau(ctx, rec, L, moi) {
  const R = B.TABLEAU, x0 = R.x * T, y0 = R.y * T, w = (R.w * T) / 3; ctx.textBaseline = "alphabetic";
  B.EPREUVES.forEach((e, i) => {
    const x = x0 + i * w; if (i) { ctx.fillStyle = "rgba(224,166,60,0.45)"; ctx.fillRect(x, y0 + 6, 0.75, R.h * T - 12); }
    ctx.textAlign = "center"; ctx.font = "bold 9px monospace"; ctx.fillStyle = "#f0c35c"; ctx.fillText(L.epreuve[e], x + w / 2, y0 + 12.5);
    const t = (rec && rec[e]) || []; ctx.font = "8px monospace";
    for (let k = 0; k < 5; k++) { const q = t[k], y = y0 + 24.5 + k * 10.5; ctx.fillStyle = !q ? "rgba(240,234,214,0.30)" : q.id === moi ? "#8ff0dc" : "#f4eedc"; ctx.textAlign = "left"; ctx.fillText(q ? `${k + 1} ${q.n.slice(0, 9)}` : `${k + 1} ······`, x + 5, y); if (q) { ctx.textAlign = "right"; ctx.fillText(e === "plongeon" ? q.v.toFixed(1) : B.chrono(q.v), x + w - 5, y); } }
  });
  ctx.textAlign = "left";
}

/* ── LE RYTHME DE LA COURSE : un cercle se referme sur la main qui entre ───── */
export function rythme(ctx, x, y, dir, c, now) {
  const s = dir === 2 ? -1 : 1, X = (x + s * 1.0) * T, Y = y * T, u = c.phase - Math.floor(c.phase), reste = 1 - u, pres = Math.min(u, reste), or = pres < B.COURSE.juste;
  ctx.lineWidth = 1.5; ctx.strokeStyle = or ? "#ffd25a" : "rgba(255,255,255,0.9)"; ctx.beginPath(); ctx.arc(X, Y, 5, 0, TAU); ctx.stroke();
  ctx.globalAlpha = 0.25 + 0.75 * u; ctx.strokeStyle = or ? "#ffd25a" : "#fff"; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(X, Y, 5 + 13 * reste, 0, TAU); ctx.stroke(); ctx.globalAlpha = 1;
  const v = c.t - c.noteT; if (c.note && v < 0.55) { const col = { juste: "#ffd25a", bon: "#bff5e6", rate: "#ff9a84", virage: "#8ff0dc" }[c.note]; ctx.strokeStyle = col; ctx.globalAlpha = 1 - v / 0.55; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(X, Y, 5 + v * 26, 0, TAU); ctx.stroke(); ctx.globalAlpha = 1; }
}

/* LE REBOND : un cercle se referme sur le bout de la planche ; il la touche quand il faut appuyer. Quatre lattes au bout comptent les crans, le mot du dernier appui s'envole. */
export function cible(ctx, s, now, eu, euT) {
  const p = s.p, X = (p.bout + 0.1) * T, Y = (p.y - p.z) * T, d = s.c < 0 ? s.tomb + 0.05 - s.t : s.t0 + 0.05 - s.t, pres = Math.abs(d) < B.REBOND.bon, or = Math.abs(d) < B.REBOND.juste;
  const el = (r, c, w, a) => { ctx.globalAlpha = a; ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.ellipse(X, Y, r, r * 0.5, 0, 0, TAU); ctx.stroke(); };
  el(9, or ? "#ffd25a" : pres ? "#bff5e6" : "rgba(255,255,255,0.75)", 1.25, 0.95); if (d > 0) el(9 + 34 * d, or ? "#ffd25a" : "#ffffff", 1, 0.25 + 0.7 * Math.max(0, 1 - d)); const v = (now - (euT || -1e9)) / 520; if (v < 1) el(9 + 20 * v, { juste: "#ffd25a", bond: "#bff5e6", rate: "#ff9a84", mou: "#ffffff" }[eu] || "#fff", 1.5, (1 - v) * (eu === "mou" ? 0.3 : 1));
  for (let i = 0; i < B.REBOND.max; i++) { const x = X - 17, y = Y + 4 - i * 4.5, plein = i < s.n; ctx.globalAlpha = plein ? 1 : 0.55; ctx.fillStyle = "#0c2c34"; ctx.fillRect(x - 4.5, y - 0.5, 9, 3.5); ctx.fillStyle = plein ? ["#8ff0dc", "#bff5a0", "#ffd25a", "#ff9a5a"][i] : "#3f6570"; ctx.fillRect(x - 4, y, 8, 2.5); }
  ctx.globalAlpha = 1;
}
/* EN L'AIR : une couronne autour du corps, ses deux portes (la tête en bas, la tête en haut), et l'aiguille du corps. Dans une porte et déplié : on entrera droit. */
export function cadran(ctx, s, now) {
  if (s.a < 0.05 || s.fin) return; const X = s.x * T, Y = (s.y - s.z) * T - 9, r = 17, e = Math.abs(((s.a * 2 + 0.5) % 1) - 0.5), bon = e < 0.16; ctx.lineCap = "butt"; const arc = (a0, a1, c, w, k) => { ctx.globalAlpha = k; ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.arc(X, Y, r, a0, a1); ctx.stroke(); };
  arc(0, TAU, "#ffffff", 0.75, 0.30); for (const q of [-Math.PI / 2, Math.PI / 2]) arc(q - 0.38, q + 0.38, bon && !s.tenu ? "#ffd25a" : "#8ff0dc", 2.25, 0.95);
  const an = s.a * TAU * -1 - Math.PI / 2; ctx.globalAlpha = 1; for (const q of [0, Math.PI]) { ctx.fillStyle = q ? "#ffffff" : bon ? "#ffd25a" : "#ff9a84"; ctx.beginPath(); ctx.arc(X + Math.cos(an + q) * r, Y + Math.sin(an + q) * r, q ? 1.25 : 2.25, 0, TAU); ctx.fill(); } void now;
}

/* ── DANS LE TOBOGGAN ─────────────────────────────────────────────────────
   Peint petit (un pixel pour quatre), puis agrandi sans lissage : le même grain que le monde. La caméra est couchée sur le dos : on voit ses
   pieds, le tube qui tourne, l'eau qui file, et le jour qui passe dans les tronçons de verre. */
let TB = null;
const RAMPE = (L) => L.map((h) => [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4), 16)]);
const RESINE = RAMPE(["3a1a10", "6a3014", "9a4c18", "c67022", "e6962e", "f7ba4c", "ffdc84", "fff2c0"]), CORAIL = RAMPE(["3c1010", "6e1c1a", "a02e24", "cc4a34", "e8704e", "f79c74", "ffc8a2", "ffe8d0"]), CREME = RAMPE(["4a3424", "7c6040", "ac8c60", "d2b884", "ebd8aa", "f8ecca", "fff8e4", "ffffff"]),
  NUITEE = RAMPE(["070a1c", "0c1230", "121a44", "1a265c", "253678", "36509a", "5078bc", "8cb4e0"]), ONDE = RAMPE(["0c4456", "14667a", "1f8c9c", "36b2ba", "6cd2d0", "a8ece2", "dcfcf4", "ffffff"]), CIEL_J = RAMPE(["4a9cd0", "5cace0", "74bce8", "90cef0", "b0def4", "cceaf6", "e6f5f8", "ffffff"]), CIEL_N = RAMPE(["0a1030", "0e163c", "141e4a", "1c2a5a", "28386c", "3c4c80", "60709c", "b0bcd8"]);
/* Ce que traverse le tube, en mètres : des hublots, du verre, une torsade, la nuit étoilée, du verre encore, puis les hublots de l'arrivée. */
/* 2026-12-24 — la résine du tube, ses rayures et sa pénombre suivent la couleur du bâtiment. */
const ROSE = RAMPE(["3a1020", "6e2038", "a03450", "cc5470", "e87a90", "f7a0ae", "ffc8cc", "ffe8e4"]), ROUGE = RAMPE(["2c0808", "5a1010", "8a1a18", "b52a22", "d8483a", "ee7460", "ffaa94", "ffe0d0"]), MENTHE = RAMPE(["0c3a34", "14584c", "24806c", "44a88e", "74caae", "a4e4cc", "ccf6e4", "f0fff8"]), MARINE = RAMPE(["0a1230", "12204c", "1c326e", "2a4a94", "4068b4", "6a90d0", "a0bce8", "dce8fa"]);
const TEINTES = { "": [RESINE, CORAIL, [76, 36, 0]], corail: [ROSE, MENTHE, [70, 18, 30]], minuit: [ROUGE, MARINE, [70, 14, 6]] };
const TRONCONS = [[16, "hublots"], [29, "verre"], [45, "torsade"], [61, "etoiles"], [73, "verre"], [999, "hublots"]];
/* ⚠️ 2026-12-22 — UN PIXEL, UN RAYON : chaque pixel (un pour quatre à l'écran) avance dans le tube courbe jusqu'à toucher la paroi, puis lit sa matière
   (l'angle, les mètres parcourus). Le premier essai, en facettes, avait l'air d'un entonnoir de papier. Se regarde en jeu ; mesuré le 2026-12-22 sur M4 à ×2 : 6,7 ms par image.
   ⚠️ L'EAU MONTE À L'EXTÉRIEUR DU VIRAGE (`B.filet`), et c'est là que l'on va le plus vite : ce qu'on voit devant soi EST la règle. */
export function dansTube(ctx, W, H, q, now, nk, F, mail, amb = {}) {
  if (tubeHD(ctx, W, H, q, now, nk, { peau: peau(F)[0], mail, coul: PAL, amb })) return;   // 2026-12-24 — la carte graphique, à chaque pixel (`bainsTube.js`) ; la suite ne sert plus que sans WebGL
  const K = Math.max(2, Math.round(Math.max(W / 400, H / 230))), w = Math.ceil(W / K), h = Math.ceil(H / K); if (!TB || TB.width !== w || TB.height !== h) { TB = toile(w, h); TB.d = null; }
  const g = TB.getContext("2d"); g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = false; g.globalAlpha = 1; if (!TB.d) { TB.d = g.createImageData(w, h); TB.p = new Uint32Array(TB.d.data.buffer); }
  const R = 1.55, s0 = q.s, D = [0.35]; while (D[D.length - 1] < 42) D.push(D[D.length - 1] * 1.17 + 0.05); const n = D.length, CX = new Float32Array(n), CY = new Float32Array(n), EAU = new Float32Array(n);
  { let hx = 0, hy = 0, x = 0, y = 0, d = 0, i = 0; const e = 0.25; while (i < n) { while (i < n && D[i] <= d + e) { CX[i] = x + hx * (D[i] - d); CY[i] = y + hy * (D[i] - d); EAU[i] = B.filet(s0 + D[i], q.v); i++; } hx += B.courbe(s0 + d) * 0.055 * e; hy += (0.5 - B.pente(s0 + d)) * 0.035 * e; x += hx * e; y += hy * e; d += e; } }
  const ex = Math.sin(q.a) * (R - 0.92), ey = Math.cos(q.a) * (R - 0.92), roule = q.a * 0.62 + Math.sin(now / 47) * 0.0028 * q.v / 10, co = Math.cos(roule), si = Math.sin(roule), f = h * 0.60, my = h * 0.51 + Math.sin(now / 61) * 0.35 * q.v / 10, fin = clamp((s0 - (B.TUBE.long - 30)) / 30, 0, 1), jour = 1 - nk, P = TB.p, t = now / 1000;
  const [PAROI, RAYURE, PAR] = TEINTES[PAL] || TEINTES[""];
  const brume = fin > 0 ? [60 + 180 * fin, 40 + 212 * fin, 20 + 228 * fin] : [(PAR[0] + 16) * jour + 16, (PAR[1] + 10) * jour + 10, (PAR[2] + 16) * jour + 16], neige = (amb.neige || 0) > 0.1, vent = t * 0.8;
  for (let py = 0; py < h; py++) for (let px = 0; px < w; px++) {
    const a0 = (px - w / 2) / f, b0 = (py - my) / f, u = a0 * co + b0 * si, v = b0 * co - a0 * si; let k = 0, r0 = 0, x = 0, y = 0, rr = 0;
    for (; k < n; k++) { x = ex + u * D[k] - CX[k]; y = ey + v * D[k] - CY[k]; rr = Math.sqrt(x * x + y * y); if (rr >= R) break; r0 = rr; }
    let r, V, b; const dith = 0.20 + ((px & 1) ^ (py & 1) ? 0.22 : 0) + (py & 1 ? 0.11 : 0);   // la trame ne se voit qu'aux passages d'un ton à l'autre
    if (k >= n) { r = brume[0]; V = brume[1]; b = brume[2]; }
    else {
      let z = D[k], eauA = EAU[k]; if (k > 0) { const m = (R - r0) / (rr - r0 || 1); z = D[k - 1] + (D[k] - D[k - 1]) * m; x = ex + u * z - (CX[k - 1] + (CX[k] - CX[k - 1]) * m); y = ey + v * z - (CY[k - 1] + (CY[k] - CY[k - 1]) * m); }
      const S = s0 + z, haut = -y / R, cote = x / R; let sec = "hublots", de = 0; for (const T0 of TRONCONS) { if (S < T0[0]) { sec = T0[1]; break; } de = T0[0]; }
      const seuil = S - de < 0.35, lampe = nk > 0.2 ? Math.exp(-Math.pow(((S + 4) % 8) - 4, 2) * 0.6) * nk : 0; let L = jour * (0.36 + 0.44 * Math.max(0, haut) + 0.07 * cote) + nk * 0.20 + lampe * 0.42 + (haut > 0.42 && haut < 0.60 && cote > 0 ? 0.13 : 0), rampe = PAROI, plus = 0;
      // la paroi
      const joint = S % 3; if (joint < 0.10 && z < 24) L -= 0.24; else if (joint < 0.20 && z < 18) L += 0.16;
      if (sec === "torsade") { const th = Math.atan2(cote, haut) / TAU, q0 = (th * 2 + S / 9 + 40) % 1; if (q0 < 0.17) rampe = RAYURE; else if (q0 < 0.23 || q0 > 0.94) rampe = CREME; }
      else if (sec === "etoiles") { rampe = NUITEE; L = 0.30 + 0.25 * Math.max(0, haut) + L * 0.12; const ga = Math.floor(Math.atan2(cote, haut) * 9), gs = Math.floor(S * 2.6), e = h2(ga * 7 + 3, gs); if (e > 0.93) { const fx = Math.atan2(cote, haut) * 9 - ga - 0.5, fy = S * 2.6 - gs - 0.5; if (fx * fx + fy * fy < 0.05 + z * 0.004) plus = (0.55 + 0.45 * Math.sin(t * 4 + e * 900)) * 220; } if ((S % 4) < 0.16) { rampe = ONDE; L = 0.62 + 0.2 * Math.sin(S * 3 + t * 5); } }
      else if (sec === "hublots") { const th = Math.atan2(Math.abs(cote), haut), dx = (th - 1.02) * R, dy = ((S + (cote > 0 ? 2 : 0)) % 4) - 2, d2 = dx * dx + dy * dy; if (d2 < 0.30) { rampe = jour > 0.5 ? CIEL_J : CIEL_N; L = 0.45 + 0.35 * (dy + 0.5) + 0.2 * jour; } else if (d2 < 0.42) { rampe = CREME; L = 0.45 + 0.3 * jour + dy * 0.2; } else if (d2 < 0.55) L -= 0.10; }
      else if (sec === "verre" && haut > -0.30) {   // dehors : le ciel, les toits, la neige ; des cerclages de laiton
        const an = Math.atan2(cote, haut), toits = 0.02 + 0.13 * h2(Math.floor(S * 0.5 - z * 0.2 + (cote > 0 ? 50 : 0)), 5); if ((S % 2) < 0.14) { rampe = PAROI; L = 0.55 + 0.3 * jour * haut; } else if (Math.abs(haut) < 0.02 + 0.004 * z) { rampe = CREME; L = 0.7; }
        else if (haut < toits) { rampe = neige && haut > toits - 0.045 ? CREME : NUITEE; L = neige && haut > toits - 0.045 ? 0.85 - nk * 0.35 : 0.22 + 0.2 * jour; } else { rampe = jour > 0.5 ? CIEL_J : CIEL_N; L = 0.18 + 0.62 * (1 - haut) + (h2(Math.floor(an * 5 + S * 0.10), 8) > 0.72 && haut > 0.3 ? 0.18 : 0) * jour; if (haut > 0.80 && cote > -0.2 && cote < 0.05) L += 0.2;
          if (neige && h2(Math.floor(an * 16 + vent), Math.floor(S * 3 + t * 9)) > 0.90) plus = 120; else if (nk > 0.5 && h2(Math.floor(an * 22), Math.floor(S * 1.2)) > 0.95) plus = 150; } }
      if (seuil && sec !== "verre") { rampe = CREME; L = 0.35 + 0.3 * jour + 0.25 * haut; }
      // le filet d'eau : il monte à l'extérieur du virage
      const ang = Math.atan2(x, y); let de2 = ang - eauA; de2 -= Math.round(de2 / TAU) * TAU; const lar = 0.52 + 0.07 * Math.sin(S * 1.9 + t * 3) + 0.05 * Math.sin(S * 4.3 - t * 5), ad = Math.abs(de2);
      if (ad < lar) { rampe = ONDE; const bord = lar - ad, vag = h2(Math.floor(de2 * 11), Math.floor(S * 1.5 + t * 2.2)), brin = h2(Math.floor(de2 * 17) + 90, Math.floor(S * 0.7 + t * 1.1)); L = 0.34 + 0.20 * jour + lampe * 0.2 + (bord < 0.07 ? 0.34 : 0) + (vag > 0.80 ? 0.20 : 0) + (brin > 0.90 ? 0.30 : 0) - (brin < 0.12 ? 0.10 : 0); plus = 0; }
      else if (ad < lar + 0.12) L -= 0.10;   // la paroi mouillée
      let c = L * 7 + dith - 0.35; c = c < 0 ? 0 : c > 7 ? 7 : c | 0; const Q = rampe[c]; let br = z / 38; br = br * br * 0.92; if (br > 0.95) br = 0.95; br = Math.floor(br * 14 + dith) / 14;
      r = Q[0] + plus; V = Q[1] + plus; b = Q[2] + plus; r += (brume[0] - r) * br; V += (brume[1] - V) * br; b += (brume[2] - b) * br;
    }
    P[py * w + px] = 0xff000000 | ((b > 255 ? 255 : b) << 16) | ((V > 255 ? 255 : V) << 8) | (r > 255 ? 255 : r);
  }
  g.putImageData(TB.d, 0, 0);
  const dansLeau = 1 - clamp(Math.abs(q.a - B.filet(s0, q.v)) / 0.75, 0, 1), pench = (q.va || 0) * 0.012, cx = w / 2 + Math.sin(q.a * 0.38) * h * 0.10, e = h / 200;
  // l'eau que les talons soulèvent, tant qu'on est dans le filet
  g.fillStyle = "#f2fffd"; for (let i = 0; i < (4 + q.v * 4.5) * dansLeau; i++) { const u = (now / (240 + 200 * h2(i, 1)) + h2(i, 2)) % 1, c = i & 1 ? 1 : -1; g.globalAlpha = (1 - u) * 0.95; const X = cx + c * e * (15 + 58 * u * (0.4 + h2(i, 4))), Y = h * 0.735 - Math.sin(u * 2.6) * e * 34 * h2(i, 5) + u * e * 30; const k = u < 0.4 ? 2 : 1; g.fillRect(X | 0, Y | 0, k, k); } g.globalAlpha = 1;
  // mes jambes : cuisses au bord de l'image, genoux, tibias, et les pieds devant, orteils en l'air
  const [P0, P1] = peau(F), somb = "#4a2418", forme = (pts, c) => { g.fillStyle = c; g.beginPath(); pts.forEach(([X, Y], i) => (i ? g.lineTo(X, Y) : g.moveTo(X, Y))); g.closePath(); g.fill(); }, boule = (X, Y, a, b, c) => { g.fillStyle = c; g.beginPath(); g.ellipse(X, Y, a, b, 0, 0, TAU); g.fill(); };
  for (const c of [-1, 1]) {
    const tr = Math.sin(now / 90 + c * 2) * 0.5 * e, fx = cx + c * 10.5 * e + pench * 40 * e, fy = h * 0.70 + tr, kx = cx + c * 17 * e, ky = h * 0.865 + tr * 0.5, bx = cx + c * 33 * e, by = h + 4;
    const bord = (o, col) => { forme([[fx - (5.2 + o) * e, fy], [fx + (5.2 + o) * e, fy], [kx + (9 + o) * e, ky], [kx - (8.5 + o) * e, ky]], col); forme([[kx - (9 + o) * e, ky - 2 * e], [kx + (9.4 + o) * e, ky - 2 * e], [bx + (15 + o) * e, by], [bx - (15 + o) * e, by]], col); boule(kx, ky - e, (9.4 + o) * e, (6.6 + o) * e, col); };
    bord(1.1, somb); bord(0, P0); forme([[fx + c * 1.6 * e, fy], [fx + c * 5.2 * e, fy], [kx + c * 9 * e, ky], [kx + c * 4.5 * e, ky]], P1); forme([[kx + c * 4.5 * e, ky], [kx + c * 9.4 * e, ky], [bx + c * 15 * e, by], [bx + c * 7 * e, by]], P1); boule(kx - c * 1.5 * e, ky - 2.6 * e, 4.6 * e, 2.4 * e, "#ffe2c0");
    // le short, ou rien si c'est un maillot une pièce
    if (mail && F.g !== "f") { forme([[bx - 17 * e, by], [bx + 17 * e, by], [bx + (c > 0 ? 13 : 9) * e - c * 3 * e, h * 0.955], [bx - (c > 0 ? 9 : 13) * e - c * 3 * e, h * 0.955]], mail.c); g.fillStyle = mail.d; g.fillRect((bx - 13 * e - c * 3 * e) | 0, (h * 0.955) | 0, (26 * e) | 0, Math.max(1, (1.6 * e) | 0)); }
    // le pied : le dessus, la plante dans l'ombre, cinq orteils du gros (dedans) au petit (dehors)
    const py = fy - 6.5 * e; boule(fx, py, 7.6 * e, 9.6 * e, somb); boule(fx, py, 6.5 * e, 8.6 * e, P0); boule(fx + c * 2.6 * e, py + 1.5 * e, 3.6 * e, 6.6 * e, P1);
    [[-4.3, -9.2, 2.9], [-0.7, -10.2, 2.0], [2.2, -9.4, 1.8], [4.6, -8.0, 1.6], [6.5, -6.0, 1.4]].forEach(([X, Y, rr]) => { boule(fx + c * X * e, py + Y * e, (rr + 0.9) * e, (rr + 1.0) * e, somb); boule(fx + c * X * e, py + Y * e, rr * e, (rr + 0.2) * e, P0); g.fillStyle = "#ffeede"; g.fillRect((fx + c * X * e - 0.6 * e) | 0, (py + (Y - rr * 0.55) * e) | 0, Math.max(1, (rr * 0.8 * e) | 0), 1); });
  }
  // le vent de la vitesse, aux bords
  if (q.v > 10) { g.fillStyle = "#ffffff"; for (let i = 0; i < (q.v - 10) * 5; i++) { const u = (now / 330 + h2(i, 11)) % 1, a = h2(i, Math.floor(now / 330 + h2(i, 11))) * TAU, r1 = h * (0.45 + 0.6 * u); g.globalAlpha = 0.10 + 0.22 * u; const X = w / 2 + Math.cos(a) * r1 * 1.4, Y = my + Math.sin(a) * r1; for (let k = 0; k < 3 + 7 * u; k++) g.fillRect((X + Math.cos(a) * k * 1.4) | 0, (Y + Math.sin(a) * k) | 0, 1, 1); } g.globalAlpha = 1; }
  const lisse = ctx.imageSmoothingEnabled; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.imageSmoothingEnabled = false; ctx.drawImage(TB, 0, 0, w * K, h * K); ctx.imageSmoothingEnabled = lisse;
  if (fin > 0.86) { ctx.globalAlpha = (fin - 0.86) / 0.14; ctx.fillStyle = "#f0fffd"; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
}

/* ── 2026-12-24 — L'ÉQUIPEMENT DE LA VOCATION ─────────────────────────────
   Le seau du lagon, les pierres chaudes des thermes : ce qui bouge par-dessus leurs images. */
/* Les braises sous les pierres et la lumière des lanternes, la nuit. */
export function braises(ctx, now, nk) {
  ctx.save(); ctx.globalCompositeOperation = "lighter"; for (const [i, [x, y]] of B.PIERRES.lanternes.entries()) { const f = 0.75 + 0.25 * Math.sin(now / 170 + i * 2.1) * Math.sin(now / 71 + i), g = ctx.createRadialGradient(x * T, (y - 0.7) * T, 0, x * T, (y - 0.7) * T, 26); g.addColorStop(0, `rgba(255,190,96,${((0.10 + 0.30 * nk) * f).toFixed(3)})`); g.addColorStop(1, "rgba(255,150,60,0)"); ctx.fillStyle = g; ctx.fillRect((x - 1.8) * T, (y - 2.5) * T, 3.6 * T, 3.6 * T); }
  for (const [x, y, w] of B.PIERRES.dalles) for (let i = 0; i < 9; i++) { ctx.globalAlpha = (0.25 + 0.30 * Math.sin(now / 260 + i * 1.7 + x)) * 0.8; ctx.fillStyle = i % 3 ? "#ff8a3a" : "#ffd27a"; ctx.fillRect((x + 0.2 + (i / 9) * (w - 0.3)) * T, (y + 1.17) * T, 2, 0.75); } ctx.restore();
}
/* Le seau : le filet qui le remplit, le bois qui tremble, la nappe d'eau qui tombe d'un bloc et s'écrase. `q` : `B.seauA`. */
export function seau(ctx, q, zoom, nk, now) {
  if (q.remplit) { const ax = (B.SEAU.x - 0.12) * T, y0 = (B.SEAU.axe - B.PORTIQUE.z - 2.19) * T, y1 = (B.SEAU.axe - B.PORTIQUE.z - 0.36) * T; ctx.fillStyle = nk > 0.5 ? "#7fdbe0" : "#a9f1ee"; ctx.fillRect(ax, y0, 2.5, y1 - y0); ctx.fillStyle = "#ffffff"; for (let i = 0; i < 4; i++) ctx.fillRect(ax + (i & 1) * 1.5, y0 + ((now / 26 + i * 7.3) % (y1 - y0)), 0.75, 3); }
  ctx.save(); if (q.tremble > 0) ctx.translate(Math.sin(now / 23) * 0.9 * q.tremble, Math.abs(Math.sin(now / 31)) * 0.5 * q.tremble); piece(ctx, "seau" + q.im, zoom, nk); ctx.restore();
  if (q.tremble > 0.15) { ctx.fillStyle = "#c9fbf6"; for (let i = 0; i < 6; i++) { const u = (now / 420 + h2(i, 4)) % 1; ctx.globalAlpha = (1 - u) * q.tremble; ctx.fillRect((B.SEAU.x - 1 + h2(i, 5) * 2) * T, (B.SEAU.axe - B.PORTIQUE.z - 0.9 + u * 6 * u) * T, 1, 1.5); } ctx.globalAlpha = 1; }
}
export function nappe(ctx, q, now, nk) {
  if (!(q.verse > 0)) return; const x = B.SEAU.x * T, y0 = (B.SEAU.axe - B.PORTIQUE.z + 1.42) * T, y1 = (B.SEAU.y + 0.1) * T, tete = clamp((q.u - B.SEAU.bascule - 0.65) / 0.28, 0, 1), bas = y0 + (y1 - y0) * tete * tete, l = (0.55 + 0.45 * q.verse) * 1.78, TON = nk > 0.5 ? ["#2c8fa4", "#5cc4ce", "#c4f4f2"] : ["#4fbcc8", "#8fe6e6", "#ffffff"];
  for (let k = 0; k < 3; k++) { ctx.fillStyle = TON[k]; ctx.globalAlpha = [0.80, 0.85, 0.92][k] * Math.min(1, q.verse * 1.6);
    if (k === 0) { ctx.beginPath(); ctx.moveTo(x - 9 * l, y0); for (let i = 0; i <= 10; i++) { const u = i / 10; ctx.lineTo(x - (9 + 7 * u * u) * l + Math.sin(now / 40 + i * 1.3) * 1.1, y0 + (bas - y0) * u); } for (let i = 10; i >= 0; i--) { const u = i / 10; ctx.lineTo(x + (9 + 7 * u * u) * l + Math.sin(now / 37 + i * 1.7) * 1.1, y0 + (bas - y0) * u); } ctx.fill(); }
    else for (let i = 0; i < (k === 1 ? 22 : 13); i++) { const u = (now / (150 + 90 * h2(i, k)) + h2(i, 11 + k)) % 1, X = x + (h2(i, 20 + k) * 2 - 1) * (8.5 + 6.5 * u * u) * l, Y = y0 + (bas - y0) * u, L = 4 + 9 * h2(i, 30 + k); if (Y > bas) continue; ctx.fillRect(Math.round(X * 2) / 2, Math.round(Y * 2) / 2, k === 1 ? 2 : 1, Math.min(L, bas - Y)); } }
  if (tete >= 1) { ctx.fillStyle = "#f4fffd"; for (let i = 0; i < 90; i++) { const a = h2(i, 41) * TAU, u = (now / 260 + h2(i, 42)) % 1, r = (0.30 + 1.05 * u) * T * 2.6; ctx.globalAlpha = (1 - u) * Math.min(1, 1.6 * q.verse); ctx.fillRect(Math.round((x + Math.cos(a) * r) * 2) / 2, Math.round((y1 + Math.sin(a) * r * 0.5 - Math.sin(u * Math.PI) * 7 * h2(i, 43)) * 2) / 2, 1.5 + (1 - u) * 1.5, 1.25); } }
  ctx.globalAlpha = 1;
}

/* ── 2026-12-24 (lot 2) — LA CABINE, LES CASIERS, LE CORDON, LE CHEMIN ─────
   La cabine ouverte et le rideau fermé viennent de l'image de Blender : la deuxième est ouverte, les autres fermées. On recopie donc l'une ou l'autre dans
   celle qu'on veut, et le rideau glisse. `u` : 0 ouvert, 1 tiré ; `bouge` : quelqu'un se change derrière. */
export function cabine(ctx, k, u, bouge, zoom, nk, now, part) {   // `part` 0 : l'intérieur, 1 : le rideau (qui se change est peint entre les deux)
  const c = CADRES.cabines; if (!c) return; const C = B.CABINES, l = C.w / C.n, z = cranDe(zoom), im = image("cabines", nk > 0.5, z); if (!pret(im)) return; const e = im.naturalWidth / c.w, y0 = C.y + C.h - 2.30, h = 2.06, bout = (src, x, w, W) => ctx.drawImage(im, (C.x + src * l + 0.06 - c.x) * e, (y0 - c.y) * e, w * e, h * e, x * T, y0 * T, W * T, h * T);
  const X = C.x + k * l + 0.06, L = l - 0.12, S = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = false; if (part === 0) { bout(1, X, L, L); ctx.imageSmoothingEnabled = S; return; } const v = 0.24 + 0.76 * u, o = bouge ? Math.sin(now / 90) * 0.02 + Math.sin(now / 37) * 0.012 : 0; bout(k === 1 ? 3 : k, X, L, L * Math.min(1, v + o)); ctx.imageSmoothingEnabled = S;
}
/* Le linge plié, sur les bras de qui le rapporte (de face et de profil ; de dos, on ne le voit pas). */
export function linge(ctx, x, y, dir, coul) { if (dir === 1) return; const X = Math.round(x * T) + (dir === 3 ? 3 : dir === 2 ? -9 : -4), Y = Math.round(y * T) - 12, w = dir === 0 ? 8 : 6; for (const [c, dy, h] of [[coul[1], 2, 2], [coul[0], 0, 2], ["#f3ead2", -1, 1]]) { ctx.fillStyle = c; ctx.fillRect(X, Y + dy, w, h); } ctx.fillStyle = "rgba(20,30,40,0.25)"; ctx.fillRect(X, Y + 3.5, w, 0.5); }
/* La porte du casier qui s'ouvre : `u` de 0 à 1. */
export function casier(ctx, n, u, nk) { const C = B.CASIERS, l = C.w / C.n, x = (C.x + n * l + 0.035) * T, y = (C.y + C.h - C.haut + 0.1) * T, w = (l - 0.07) * T, h = (C.haut - 0.3) * T, k = nk > 0.5 ? 0.62 : 1; if (u <= 0.02) return; ctx.fillStyle = `rgb(${Math.round(24 * k)},${Math.round(36 * k)},${Math.round(44 * k)})`; ctx.fillRect(x, y, w, h); ctx.fillStyle = nk > 0.5 ? "#8a7a55" : "#d9c79a"; ctx.fillRect(x + 1, y + h * 0.42, w - 2, 1); ctx.fillStyle = nk > 0.5 ? "#a5453a" : "#e0705c"; ctx.fillRect(x + 2, y + h * 0.42 - 3, w - 4, 3);
  const W = w * (1 - 0.72 * u); ctx.fillStyle = nk > 0.5 ? "#1c5b60" : "#2f9a98"; ctx.fillRect(x - w * 0.10 * u, y, W, h); ctx.fillStyle = "rgba(255,255,255,0.35)"; ctx.fillRect(x - w * 0.10 * u, y, 0.5, h); }
/* LE CORDON : un velours rouge entre deux poteaux d'or, en travers des passages du hall, pour qui n'est pas en maillot. `u` : 1 tendu, 0 décroché (il pend au
   premier poteau). `choc` : quelqu'un vient de s'y heurter. */
export function cordon(ctx, x0, y0, x1, y1, u, now, choc = 0) {
  const P = (x, y) => { ctx.fillStyle = "rgba(16,30,42,0.28)"; ctx.beginPath(); ctx.ellipse(x * T, y * T, 3.4, 1.5, 0, 0, TAU); ctx.fill(); ctx.fillStyle = "#8a6420"; ctx.fillRect(x * T - 2.5, y * T - 1.5, 5, 2); ctx.fillStyle = "#c9962e"; ctx.fillRect(x * T - 1, y * T - 15, 2, 14); ctx.fillStyle = "#f4d98a"; ctx.fillRect(x * T - 1, y * T - 15, 0.5, 14); ctx.fillStyle = "#e8bc55"; ctx.fillRect(x * T - 2, y * T - 17, 4, 2.5); };
  P(x0, y0); P(x1, y1); const e = u * u * (3 - 2 * u), ax = x0 * T, ay = y0 * T - 13.5, bx = ax + 2.2 + (x1 * T - ax - 2.2) * e, by = y0 * T - 2 + (y1 * T - 13.5 - y0 * T + 2) * e, bas = 4 + 10 * (e * (1 - e)) + Math.sin(now / 900) * 0.4 + choc * Math.sin(now / 45) * 2.2, n = 16;
  ctx.lineCap = "round"; for (const [c, w, d] of [["#5c1420", 2.6, 0.6], ["#b3283a", 1.8, 0], ["#e0596a", 0.6, -0.6]]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); for (let i = 0; i <= n; i++) { const v = i / n, X = ax + (bx - ax) * v, Y = ay + (by - ay) * v + bas * (0.25 + 0.75 * e) * 4 * v * (1 - v) + d; i ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y); } ctx.stroke(); } ctx.lineCap = "butt";
}
/* LE CHEMIN que l'hôtesse vous montre : des gouttes d'or au sol, qui avancent vers le but. `P` : les cases à suivre. */
export function chemin(ctx, P, now) {
  if (!P || P.length < 2) return; const t = now / 1000, k = 1.35; let s = 0; for (let i = 1; i < P.length; i++) { const [xa, ya] = P[i - 1], [xb, yb] = P[i], d = Math.hypot(xb - xa, yb - ya); for (let q = Math.ceil(s / k) * k; q < s + d; q += k) { const v = (q - s) / d, x = xa + (xb - xa) * v, y = ya + (yb - ya) * v, o = 0.5 + 0.5 * Math.sin(t * 5 - q * 0.9); ctx.globalAlpha = 0.35 + 0.6 * o; ctx.fillStyle = "#8a5f16"; ctx.beginPath(); ctx.ellipse(x * T, y * T + 0.75, 2.4 + o, 1.3 + o * 0.5, 0, 0, TAU); ctx.fill(); ctx.fillStyle = "#ffd77a"; ctx.beginPath(); ctx.ellipse(x * T, y * T, 2.2 + o, 1.2 + o * 0.5, 0, 0, TAU); ctx.fill(); } s += d; }
  const [x, y] = P[P.length - 1], h = Math.abs(Math.sin(t * 3)) * 4; ctx.globalAlpha = 1; ctx.fillStyle = "#8a5f16"; ctx.beginPath(); ctx.moveTo(x * T - 5, y * T - 15 - h); ctx.lineTo(x * T + 5, y * T - 15 - h); ctx.lineTo(x * T, y * T - 7 - h); ctx.fill(); ctx.fillStyle = "#ffd77a"; ctx.beginPath(); ctx.moveTo(x * T - 4, y * T - 15.5 - h); ctx.lineTo(x * T + 4, y * T - 15.5 - h); ctx.lineTo(x * T, y * T - 9 - h); ctx.fill();
}
/* LE MÉNAGE : le balai qui va et vient, le seau à côté ; derrière, le carreau brille un moment (`brille`, posé dans les traces). */
export function balai(ctx, x, y, dir, now, frotte) { const X = Math.round(x * T), Y = Math.round(y * T), s = frotte ? Math.sin(now / 170) * 5 : 0, d = dir === 2 ? -1 : 1, bx = X + d * 8 + s, by = Y + 2; ctx.lineCap = "round"; ctx.strokeStyle = "#7a5530"; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(X + d * 4, Y - 14); ctx.lineTo(bx, by); ctx.stroke(); ctx.fillStyle = "#e9e4d2"; ctx.fillRect(bx - 4, by - 1.5, 8, 3); ctx.fillStyle = "#b8b29c"; for (let i = 0; i < 4; i++) ctx.fillRect(bx - 4 + i * 2 + 1, by - 0.5, 0.5, 2); if (frotte) { ctx.fillStyle = "#3f9fb0"; ctx.fillRect(X - d * 11 - 3, Y - 5, 6, 6); ctx.fillStyle = "#8fe0e4"; ctx.fillRect(X - d * 11 - 2.5, Y - 5, 5, 1.5); } }
export function brille(ctx, L, now) { for (const q of L) { const u = (now - q.t) / 14000; if (u >= 1) continue; ctx.fillStyle = "#dffaff"; for (let k = 0; k < 6; k++) { ctx.globalAlpha = (0.05 + 0.045 * ((k * 7 + (q.x * 3 | 0)) % 3)) * (1 - u); const r = 0.62 * Math.sqrt(1 - ((k - 2.5) / 3.4) ** 2); ctx.fillRect(Math.round((q.x - r) * T * 2) / 2, Math.round((q.y - 0.36 + k * 0.12) * T * 2) / 2, r * 2 * T, 0.12 * T); } const s = (now / 1400 + q.x) % 3; if (s < 0.4) { ctx.globalAlpha = Math.sin((s / 0.4) * Math.PI) * (1 - u); ctx.fillStyle = "#ffffff"; ctx.fillRect(q.x * T - 2, q.y * T, 4, 0.5); ctx.fillRect(q.x * T - 0.25, q.y * T - 2, 0.5, 4); } } ctx.globalAlpha = 1; }
/* Le garde-corps du sud d'un plongeoir, repeint DEVANT qui marche dessus. */
export function rambarde(ctx, p, nk = 0) { const fonce = nk > 0.5 ? "#4a3414" : "#8a6420", clair = nk > 0.5 ? "#94691f" : "#d9a63c"; const x1 = p.ech - 0.3, x0 = p.bout + (p.z > 3 ? 1.6 : 3.0), y = p.y + p.large / 2 - 0.05 - p.z; ctx.fillStyle = fonce; for (const h of [0.82, 0.44]) ctx.fillRect(x0 * T, (y - h) * T + 0.5, (x1 - x0) * T, 0.75); ctx.fillStyle = clair; for (const h of [0.82, 0.44]) ctx.fillRect(x0 * T, (y - h) * T - 0.25, (x1 - x0) * T, 0.75); const m = Math.max(2, Math.round((x1 - x0) / 1.5)); for (let i = 0; i <= m; i++) ctx.fillRect((x0 + (x1 - x0) * i / m) * T - 0.5, (y - 0.82) * T, 1, 0.82 * T); }
/* « +3 forme » : le gain qui monte au-dessus de la tête. */
export function gain(ctx, q, x, y, now, ecrire) { const u = (now - q.t) / 1900; if (u >= 1) return false; ctx.globalAlpha = Math.min(1, (1 - u) * 3); ecrire(q.txt, x * T, y * T - 34 - 14 * (1 - (1 - u) ** 3), q.c); ctx.globalAlpha = 1; return true; }
