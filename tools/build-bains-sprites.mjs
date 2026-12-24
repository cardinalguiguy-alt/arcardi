/* =============================================================================
   build-bains-sprites.mjs — LES IMAGES DE L'INTÉRIEUR DE LA PISCINE, CRAN PAR CRAN (2026-12-22)
   Des rendus de `tools/blender/bains.py` (mis en couleur par `piscine_image.py … bains`) aux images du jeu : chaque pièce est rognée à ce
   qu'elle montre, calée sur la grille d'art, puis ramenée à chaque cran de zoom ; le fond est découpé en quatre (une image de moins de 4 Mpx
   par tuile, une palette par tuile). Écrit aussi `components/ferme/bainsCadres.js` : où se pose chaque image, et à quelle ligne elle se trie.
   Usage : node tools/build-bains-sprites.mjs <dossier des rendus> [pièces]
   2026-12-24 — une couleur du maire : `PISCINE_COULEUR=corail`, comme au rendu ; ses images vont dans `bains/corail/`, les cadres ne changent pas (même modèle).
   Une pièce absente du dossier garde ses images et son cadre : on ne rend que ce qui a changé.
   ========================================================================== */
import { existsSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { PNG } from "pngjs";
import { loadFerme } from "./lib-canvas.mjs";
import { resample, planesToPng } from "./lib-mip.mjs";
import { png8 } from "./lib-png8.mjs";
const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), ".."), DIR = process.argv[2], SEULES = process.argv[3] ? process.argv[3].split(",") : null;
const PAL = process.env.PISCINE_COULEUR || "", { bains: B, bainsCadres: DEJA } = await loadFerme(ROOT, ["bains", "bainsCadres"]), CRANS = [1, 2, 3, 4, 5], OUT = path.join(ROOT, "public/town/bains", PAL); mkdirSync(OUT, { recursive: true });
/* La ligne de tri de chaque pièce : là où elle touche le sol, au plus près de nous (en cases, vers le sud). `null` : le fond, peint d'abord. */
const TRI = { cloison: B.CLOISON.y + 0.1, nord0: B.CLOISON.y + 0.15, nord1: B.CLOISON.y + 0.15, refend0: B.REFENDS[0].porte[1], refend1: B.REFENDS[1].porte[1], sud: B.H, tour: B.TOUR.y + B.TOUR.h, chaise: B.CHAISE.y + B.CHAISE.h,
  comptoir: B.COMPTOIR.y + B.COMPTOIR.h, cabines: B.CABINES.y + B.CABINES.h, tobo: 25.05, murets: B.SAUNA.y + B.SAUNA.h, fanions: B.BASSIN.y + B.BASSIN.h + 0.8 };
B.PALMIERS.forEach(([, y], k) => { TRI["palmier" + k] = y; });
// 2026-12-24 — ce qui n'est pas là tous les jours : les barrières et les bâches d'une partie en travaux, l'équipement de la vocation
Object.assign(TRI, { travPorte: 22.4, travRefend: 30.45, travThermes: 33, travTour: 8.65, travTobo: 25.35, podium: 6.95, portique: 29, pierres: 31.1 }); for (let k = 0; k < 7; k++) TRI["seau" + k] = 29.1;
const lire = (f) => PNG.sync.read(readFileSync(path.join(DIR, f)));
const cadres = { ...DEJA.CADRES }; let total = 0; const poids = {};
for (const nom of ["fond", ...Object.keys(TRI)]) {
  if (!existsSync(path.join(DIR, `jour-${nom}.png`))) continue;
  const jour = lire(`jour-${nom}.png`), nuit = lire(`nuit-${nom}.png`), k = jour.width / B.W, art = k / 16; let R;
  if (nom === "fond") R = [0, 1, 2, 3].map((i) => ["fond" + i, (i % 2) * 25, i < 2 ? 0 : 17, 25, i < 2 ? 17 : 18]);
  else {
    let x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1; for (let y = 0; y < jour.height; y++) for (let x = 0; x < jour.width; x++) if (jour.data[(y * jour.width + x) * 4 + 3] > 6) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    const bas = (v) => Math.floor(v / art - 1), haut = (v) => Math.ceil((v + 1) / art + 1), a = [Math.max(0, bas(x0)), Math.max(0, bas(y0)), Math.min(B.W * 16, haut(x1)), Math.min(B.H * 16, haut(y1))]; R = [[nom, a[0] / 16, a[1] / 16, (a[2] - a[0]) / 16, (a[3] - a[1]) / 16]];
  }
  for (const [n, x, y, w, h] of R) {
    cadres[n] = { x, y, w, h, tri: nom === "fond" ? null : Math.round(TRI[nom] * 100) / 100 }; if (SEULES && !SEULES.includes(nom)) continue;
    for (const [passe, im] of [["jour", jour], ["nuit", nuit]]) {
      const X = Math.round(x * k), Y = Math.round(y * k), LW = Math.round(w * k), LH = Math.round(h * k), P = [0, 1, 2, 3].map(() => new Float32Array(LW * LH));
      for (let j = 0; j < LH; j++) for (let i = 0; i < LW; i++) { const o = ((j + Y) * im.width + i + X) * 4, q = j * LW + i, al = im.data[o + 3] / 255; for (let c = 0; c < 3; c++) P[c][q] = im.data[o + c] * al; P[3][q] = al; }
      for (const z of CRANS) { const mw = Math.round(w * 16 * z), mh = Math.round(h * 16 * z), S = planesToPng(z === art ? P : resample(P, LW, LH, mw, mh), mw, mh), b = png8(S.data, mw, mh); writeFileSync(path.join(OUT, `${n}-${passe}-z${z}.png`), b); total += b.length; poids[z] = (poids[z] || 0) + b.length; }
    }
  }
}
if (!PAL) writeFileSync(path.join(ROOT, "components/ferme/bainsCadres.js"), `/* ÉCRIT PAR tools/build-bains-sprites.mjs — ne pas modifier à la main. Où se pose chaque image des bains (en cases, coin nord-ouest) et sa ligne
   de tri (\`null\` : le fond). Les images : public/town/bains/[<couleur>/]<pièce>-<jour|nuit>-z<cran>.png */
export const CRANS = ${JSON.stringify(CRANS)};
export const CADRES = {
${Object.entries(cadres).map(([n, c]) => `  ${n}: ${JSON.stringify(c).replace(/"/g, "").replace(/([:,])/g, "$1 ")},`).join("\n")}
};
`);
console.log("total", (total / 1048576).toFixed(1), "Mo ; par cran, jour et nuit :", Object.entries(poids).map(([z, v]) => `z${z} ${(v / 1048576).toFixed(2)}`).join(" "));
