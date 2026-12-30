/* =============================================================================
   build-bains-sprites.mjs — LES IMAGES DE L'INTÉRIEUR DE LA PISCINE, CRAN PAR CRAN (2026-12-22)
   Des rendus de `tools/blender/bains.py` (mis en couleur par `piscine_image.py … bains`) aux images du jeu : chaque pièce est rognée à ce
   qu'elle montre, calée sur la grille d'art, puis ramenée à chaque cran de zoom ; le fond est découpé en quatre (une image de moins de 4 Mpx
   par tuile, une palette par tuile). Écrit aussi `components/ferme/bainsCadres.js` : où se pose chaque image, et à quelle ligne elle se trie.
   Usage : node tools/build-bains-sprites.mjs <dossier des rendus> [pièces]
   2026-12-24 — une couleur du maire : `PISCINE_COULEUR=corail`, comme au rendu ; ses images vont dans `bains/corail/`, les cadres ne changent pas (même modèle).
   Une pièce absente du dossier garde ses images et son cadre : on ne rend que ce qui a changé.
   2026-12-24 — L'ÉTAGE, LE TOIT ET LA SERRE (`tools/blender/bains_etages.py`) passent par ici aussi : `cadres-rendu.json` y donne `y0` (où le niveau commence sur
   l'axe des ordonnées) et `prefixe` (e_, t_, s_). Leurs images valent pour les trois couleurs : elles restent à la racine du dossier.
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
const bas = (R) => R.y + R.h, TRI = { cloison: B.CLOISON.y + 0.1, nord0: B.CLOISON.y + 0.15, nord1: B.CLOISON.y + 0.15, refend0: B.REFENDS[0].porte[1], refend1: B.REFENDS[1].porte[1], sud: B.H, chaise: bas(B.CHAISE), comptoir: bas(B.COMPTOIR), cabines: bas(B.CABINES),
  casiers: bas(B.CASIERS), boutique: bas(B.BOUTIQUE), portant: 46.9, ascenseur: bas(B.ASCENSEUR), scene: bas(B.SCENE), tobo: 41.85, capsule: 41.87, glisse: 46.05, mats: B.BASSIN.y + B.BASSIN.h + 1.35, murets: bas(B.SAUNA), podium: bas(B.PODIUM), portique: B.SEAU.axe, pierres: B.PIERRES.dalles[0][1] + 1.1 };
/* Les trois niveaux : à quelle ligne se trie chaque pièce (mêmes règles : là où elle touche le sol, au plus près de nous). */
{ const P = B.PASSAGES(), I = (pre, o) => { for (const [n, v] of Object.entries(o)) TRI[pre + n] = v; }, K = (pre, n, L, f) => L.forEach((q, k) => { TRI[pre + n + k] = f(q, k); });
  I("e_", { rotonde: P.ROTONDE[1] - 2.2, basse: P.ROTONDE[1] + 0.95, tisanerie: bas(P.TISANERIE), fontaine: P.BAMBOU[1] + 0.75, asc: bas(P.ASC1), sud: P.Y1 + P.ETAGE.H }); K("e_", "table", P.TABLES, (q) => q[1] + P.TABLE.h); K("e_", "paravent", P.PARAVENTS, (q) => q[1] + q[2]); K("e_", "nord", P.REFENDS1, (q) => q.porte[0]); K("e_", "refend", P.REFENDS1, (q) => q.porte[1]); [8, 8, 27.2, 27.2, 27.4].forEach((y, k) => { TRI["e_plante" + k] = P.Y1 + y; });
  I("t_", { nord: P.Y2 + P.TOIT.MUR + 0.4, sud: P.Y2 + P.TOIT.H, cabane: bas(P.CABANE), cheminee: P.CHEMINEE[1] + 1.0, bar: bas(P.BAR), barfond: P.BAR.y - 1.9, tabourets: P.BAR.y + 2.3, longuevue: P.LONGUEVUE[1], barre: P.BARRE[1] + 0.1, gramo: bas(P.GRAMO), ratelier: bas(P.RATELIER) + 0.05, cordon: P.CORDON[0][1], lustre: P.LUSTRE[1], disco: P.PISTE.y }); K("t_", "matb", P.MATS_B, (q) => q[1]); K("t_", "mat", P.MATS_T, (q) => q[1]); K("t_", "parasol", P.PARASOLS_T, (q) => q[1]);
  I("s_", { roche: P.CASCADE.y, filet: P.VOLLEY.filet, chateau: P.CHATEAU[1] + 0.45, sud: P.Y3 + P.JARDIN.H, nord: P.Y3 + P.JARDIN.MUR + 0.2, paillote: bas(P.PAILLOTE), pirogue: P.PIROGUE[1] + 0.4, surfs: bas(P.SURFS), ficus: P.FICUS[1] + 0.3 }); K("s_", "torche", P.TORCHES, (q) => q[1]); K("s_", "massif", P.MASSIFS, (q) => q[1] + q[3] * 0.35); K("s_", "palme", P.PALMES, (q) => q[1] + 0.1); K("s_", "parasol", P.PARASOLS_S, (q) => q[1]); K("s_", "perchoir", P.PERCHOIRS, (q) => q[1]); }
B.PALMIERS.forEach(([, y], k) => { TRI["palmier" + k] = y; }); B.PLONGEOIRS.forEach((p, k) => { TRI["plongeoir" + k] = p.y + p.large / 2; }); for (let k = 0; k < 7; k++) TRI["seau" + k] = B.SEAU.axe + 0.1;
/* 2026-12-24 (lot 2) — chaque rendu ne montre que SON rectangle (`cadres-rendu.json`, écrit par `bains.py`) ; le fond est en douze dalles, une case de marge autour. */
const J = JSON.parse(readFileSync(path.join(DIR, "cadres-rendu.json"), "utf8"));
const lire = (f) => PNG.sync.read(readFileSync(path.join(DIR, f)));
const Y0 = J.y0 || 0, PRE = J.prefixe || "", estFond = (n) => /^([ets]_)?fond\d+$/.test(n), duNiveau = (n) => (/^[ets]_/.test(n) ? n.slice(0, 2) : "") === PRE;
if (PRE && PAL) throw new Error("l'étage, le toit et la serre n'ont qu'une couleur : relancer sans PISCINE_COULEUR");
/* On ne réécrit que les cadres du niveau rendu : ceux des autres sont gardés tels quels. */
const cadres = PAL ? { ...DEJA.CADRES } : Object.fromEntries(Object.entries(DEJA.CADRES).filter(([n]) => !duNiveau(n))); let total = 0; const poids = {};
for (const nom of Object.keys(J.cadres)) {
  if (!existsSync(path.join(DIR, `jour-${nom}.png`))) { if (DEJA.CADRES[nom]) cadres[nom] = DEJA.CADRES[nom]; else console.log("manque", nom); continue; }
  const jour = lire(`jour-${nom}.png`), aNuit = existsSync(path.join(DIR, `nuit-${nom}.png`)), nuit = aNuit ? lire(`nuit-${nom}.png`) : jour, k = J.PPC, art = k / 16, [cx, , , v1] = J.cadres[nom], cy = Y0 + J.H - v1; let R;   // (cx, cy) : le coin nord-ouest du rendu, en cases
  if (estFond(nom)) { const [x0, y0, x1, y1] = J.dalles[+nom.slice(PRE.length + 4)]; R = [x0, Y0 + y0, x1 - x0, y1 - y0]; }
  else {
    let x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1; for (let y = 0; y < jour.height; y++) for (let x = 0; x < jour.width; x++) if (jour.data[(y * jour.width + x) * 4 + 3] > 6) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    const inf = (v) => Math.floor(v / art - 1), sup = (v) => Math.ceil((v + 1) / art + 1), q = [Math.max(0, inf(x0)), Math.max(0, inf(y0)), Math.min(jour.width / art, sup(x1)), Math.min(jour.height / art, sup(y1))]; R = [cx + q[0] / 16, cy + q[1] / 16, (q[2] - q[0]) / 16, (q[3] - q[1]) / 16];
  }
  const [x, y, w, h] = R, tri = estFond(nom) ? null : TRI[nom]; if (tri === undefined) throw new Error("ligne de tri inconnue : " + nom);
  cadres[nom] = { x, y, w, h, tri: tri === null ? null : Math.round(tri * 100) / 100 }; if (SEULES && !SEULES.includes(nom)) continue;
  for (const [passe, im] of aNuit ? [["jour", jour], ["nuit", nuit]] : [["jour", jour]]) {
    const X = Math.round((x - cx) * k), Y = Math.round((y - cy) * k), LW = Math.round(w * k), LH = Math.round(h * k), P = [0, 1, 2, 3].map(() => new Float32Array(LW * LH));
    for (let j = 0; j < LH; j++) for (let i = 0; i < LW; i++) { const o = ((j + Y) * im.width + i + X) * 4, q = j * LW + i, al = im.data[o + 3] / 255; for (let c = 0; c < 3; c++) P[c][q] = im.data[o + c] * al; P[3][q] = al; }
    for (const z of CRANS) { const mw = Math.round(w * 16 * z), mh = Math.round(h * 16 * z), S = planesToPng(z === art ? P : resample(P, LW, LH, mw, mh), mw, mh), b = png8(S.data, mw, mh); writeFileSync(path.join(OUT, `${nom}-${passe}-z${z}.png`), b); total += b.length; poids[z] = (poids[z] || 0) + b.length; }
  }
}
if (!PAL) writeFileSync(path.join(ROOT, "components/ferme/bainsCadres.js"), `/* ÉCRIT PAR tools/build-bains-sprites.mjs — ne pas modifier à la main. Où se pose chaque image des bains (en cases, coin nord-ouest) et sa ligne
   de tri (\`null\` : le fond). Les images : public/town/bains/[<couleur>/]<pièce>-<jour|nuit>-z<cran>.png */
export const CRANS = ${JSON.stringify(CRANS)}, DALLES = ${PRE ? DEJA.DALLES : J.dalles.length};
export const CADRES = {
${Object.entries(cadres).map(([n, c]) => `  ${n}: ${JSON.stringify(c).replace(/"/g, "").replace(/([:,])/g, "$1 ")},`).join("\n")}
};
`);
console.log("total", (total / 1048576).toFixed(1), "Mo ; par cran, jour et nuit :", Object.entries(poids).map(([z, v]) => `z${z} ${(v / 1048576).toFixed(2)}`).join(" "));
