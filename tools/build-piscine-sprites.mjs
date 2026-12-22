/* =============================================================================
   build-piscine-sprites.mjs — LES IMAGES DE LA PISCINE MUNICIPALE, CRAN PAR CRAN (2026-12-22)
   Des rendus de `tools/blender/piscine.py` (mis en couleur par `piscine_image.py`) aux images du jeu : une par étape du chantier et par cran
   de zoom, et leurs calques de neige (légère, épaisse), de pluie et de nuit. Les cadres et les noms viennent de `TOWN_BITMAPS`.
   ⚠️ LA NEIGE FOND SUR LA VERRIÈRE : la halle est chauffée. Elle tient sur le pont, la tour, l'attique, les tas de terre.
   Usage : node tools/build-piscine-sprites.mjs <dossier des rendus> [clés, ex. piscine6,piscinePanneau]
   ========================================================================== */
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { PNG } from "pngjs";
import { loadFerme } from "./lib-canvas.mjs";
import { resample, planesToPng } from "./lib-mip.mjs";
import { png8 } from "./lib-png8.mjs";
const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const { fermeConstants: C } = await loadFerme(ROOT, ["fermeConstants"]);
const DIR = process.argv[2], CLES = process.argv[3] ? process.argv[3].split(",") : null;
const plans = (f) => { const p = PNG.sync.read(readFileSync(path.join(DIR, f))), n = p.width * p.height, P = [0, 1, 2, 3].map(() => new Float32Array(n)); for (let i = 0; i < n; i++) { const a = p.data[i * 4 + 3] / 255; for (let c = 0; c < 3; c++) P[c][i] = p.data[i * 4 + c] * a; P[3][i] = a; } return { P, w: p.width, h: p.height }; };
const hash = (x, y) => { let h = Math.imul(x, 0x27d4eb2d) ^ Math.imul(y + 0x165667b1, 0x85ebca77); h ^= h >>> 15; h = Math.imul(h, 0x2c1b3c6d); return ((h ^ (h >>> 13)) >>> 0) / 4294967296; };
const bruit = (x, y) => { const X = Math.floor(x), Y = Math.floor(y), u = x - X, v = y - Y, s = (t) => t * t * (3 - 2 * t), a = hash(X, Y), b = hash(X + 1, Y), c = hash(X, Y + 1), d = hash(X + 1, Y + 1); return (a + (b - a) * s(u)) + ((c + (d - c) * s(u)) - (a + (b - a) * s(u))) * s(v); };
let total = 0; const ecrit = (u, png) => { const b = png8(png.data, png.width, png.height); total += b.length; writeFileSync(path.join(ROOT, "public", u), b); return b.length; };
for (const [cle, b] of Object.entries(C.TOWN_BITMAPS)) {
  if (!b.pool || (CLES && !CLES.includes(cle))) continue;
  const jour = plans(`jour-${b.pool}.png`), haut = b.snowL ? plans(`dessus-${b.pool}.png`) : null, nuit = b.glow ? plans(`lueur-${b.pool}.png`) : null, poids = [];
  for (const z of b.zooms) {
    const mip = C.townBitmapMip(b, z), J = planesToPng(resample(jour.P, jour.w, jour.h, mip.w, mip.h), mip.w, mip.h); poids.push(Math.round(ecrit(mip.day, J) / 1024));
    if (nuit && mip.glow) ecrit(mip.glow, planesToPng(resample(nuit.P, nuit.w, nuit.h, mip.w, mip.h), mip.w, mip.h));
    if (!haut) continue;
    const D = resample(haut.P, haut.w, haut.h, mip.w, mip.h)[3], L = new PNG({ width: mip.w, height: mip.h }), H = new PNG({ width: mip.w, height: mip.h }), M = new PNG({ width: mip.w, height: mip.h }), t = 16 * z, K = C.TOWN_POOL_VERRIERE, fini = PNG.sync.read(readFileSync(path.join(ROOT, "public", mip.day)));
    for (let y = 0; y < mip.h; y++) for (let x = 0; x < mip.w; x++) {
      const i = y * mip.w + x, o = i * 4, aJ = J.data[o + 3] / 255; if (aJ < 0.02) continue;
      const X = x / t + b.cadre[0], V = b.cadre[1] - y / t, verre = b.pool >= 3 && X > K[0] && X < K[1] && V > K[2] && V < K[3];
      const d = verre ? 0 : Math.max(0, Math.min(1, D[i])), lum = (J.data[o] * 0.3 + J.data[o + 1] * 0.59 + J.data[o + 2] * 0.11) / 255;
      // la neige garde le modelé de ce qu'elle couvre : au soleil blanche, à l'ombre bleue
      const s = 0.80 + 0.26 * lum, blanc = [Math.min(255, 238 * s + 8), Math.min(255, 243 * s + 8), Math.min(255, 252 * s + 8)];
      const n = bruit(X * 1.7, V * 1.7) * 0.6 + bruit(X * 5.1, V * 5.1) * 0.4, aL = d * (n > 0.52 ? 0.86 : n > 0.44 ? 0.45 : 0), aH = d * (0.93 + 0.05 * n);
      for (const [q, a] of [[L, aL], [H, aH]]) if (a * aJ > 0.01) { for (let c = 0; c < 3; c++) q.data[o + c] = blanc[c]; q.data[o + 3] = Math.round(a * aJ * 255); }
      const coulure = hash(Math.floor(X * 9), 7) > 0.86 ? 0.07 * (1 - ((V * 0.7) % 1)) : 0, aM = verre ? 0.05 : d > 0.5 ? 0.22 : 0.13 + coulure;
      M.data[o] = 16; M.data[o + 1] = 20; M.data[o + 2] = 28; M.data[o + 3] = fini.data[o + 3] < 8 ? 0 : Math.round(aM * aJ * 255);   // rien hors du bâtiment (`verify-nuages` §7) : l'image RELUE, sa palette arrondit les bords
    }
    ecrit(mip.snowL, L); ecrit(mip.snowH, H); ecrit(mip.wet, M);
  }
  console.log(cle.padEnd(18), "jour, Ko par cran :", poids.join(" "));
}
console.log("total", (total / 1048576).toFixed(1), "Mo");
