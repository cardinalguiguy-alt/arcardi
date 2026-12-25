#!/usr/bin/env node
/* =============================================================================
   harmoniser-orgue.mjs — L'HARMONISATION DE L'ORGUE, CALCULÉE (2026-12-25)
   Un facteur d'orgues écoute chaque tuyau et le règle. Ici : chaque jeu est joué seul dans le vrai processeur (`public/orgue/tuyaux.js`), sa force est mesurée comme l'oreille l'entend (bandes critiques, seuil de l'oreille), et corrigée
   jusqu'à atteindre ce que demande `JEUX[].son` (`components/ferme/orgue.js`). Écrit `components/ferme/orgueHarmonie.js`.
   USAGE : node tools/harmoniser-orgue.mjs            (calcule et écrit, quelques secondes)
           node tools/harmoniser-orgue.mjs --verifie  (mesure seulement ; sort en erreur si un jeu s'écarte de plus de trois phones)
   ========================================================================== */
import { Worker, isMainThread, parentPort, workerData } from "node:worker_threads"; import fs from "node:fs"; import vm from "node:vm"; import path from "node:path"; import { fileURLToPath } from "node:url";
const ICI = fileURLToPath(import.meta.url), ROOT = path.resolve(path.dirname(ICI), ".."), sr = 48000, NF = 8192, PAS = 0.25, NB = Math.round(40 / PAS);
const erb = (f) => 21.4 * Math.log10(1 + 0.00437 * f), seuil = (f) => { const k = f / 1000; return 3.64 * Math.pow(k, -0.8) - 6.5 * Math.exp(-0.6 * (k - 3.3) ** 2) + 0.001 * k ** 4; };
function fft(r, m) { const n = r.length; for (let i = 1, j = 0; i < n; i++) { let b = n >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; if (i < j) [r[i], r[j]] = [r[j], r[i]]; } for (let l = 2; l <= n; l <<= 1) { const w = -2 * Math.PI / l, h = l / 2, C = [], S = []; for (let k = 0; k < h; k++) { C.push(Math.cos(w * k)); S.push(Math.sin(w * k)); } for (let i = 0; i < n; i += l) for (let k = 0; k < h; k++) { const a = i + k, b = a + h, x = r[b] * C[k] - m[b] * S[k], y = r[b] * S[k] + m[b] * C[k]; r[b] = r[a] - x; m[b] = m[a] - y; r[a] += x; m[a] += y; } } }
const SEUIL = Array.from({ length: NB }, (_, b) => 1.5 * Math.pow(10, seuil((Math.pow(10, (b + 0.5) * PAS / 21.4) - 1) / 0.00437) / 10)), SEUIL27 = SEUIL.map((t) => Math.pow(t, 0.27));
/* Ce qu'un jeu envoie dans chaque bande de l'oreille sur une touche. L'écart propre à chaque tuyau (son âge, sa main) est mis à zéro : on règle le jeu, pas ce tuyau-là. Un seul orgue par jeu : le fabriquer coûte plus cher que le jouer. */
export function atelier(DSP, jeu) {
  const o = new DSP.Orgue(sr, [jeu]), Q = [0, 1, 2, 3].map(() => [new Float32Array(128), new Float32Array(128)]); o.force[0].fill(1); o.jeu(0, true);
  return (k) => {
    o.touche(jeu.div, k, true); const X = new Float64Array(NF), M = new Float64Array(NF); let p = 0; for (let b = 0; b < 40 + NF / 128; b++) { for (const q of Q) for (const x of q) x.fill(0); o.rend(Q, 128); if (b >= 40) for (let i = 0; i < 128; i++, p++) X[p] = (Q[jeu.div][0][i] + Q[jeu.div][1][i]) * (0.5 - 0.5 * Math.cos(2 * Math.PI * p / NF)); }
    o.touche(jeu.div, k, false); while (o.n) o.retire(o.n - 1); fft(X, M); const B = new Float64Array(NB); for (let i = 2; i < NF / 2; i++) { const u = erb(i * sr / NF) / PAS - 0.5, b = Math.floor(u), f = u - b, e = (X[i] * X[i] + M[i] * M[i]) * 4; if (b >= 0 && b + 1 < NB) { B[b] += e * (1 - f); B[b + 1] += e * f; } } return etale(B);
  };
}
/* L'oreille étale chaque son sur ses voisins (moins vers le grave que vers l'aigu). ⚠️ Sans cela, un partiel tombé à cheval sur deux bandes comptait sept phones de trop. */
const GRAVE = Array.from({ length: NB }, (_, d) => Math.pow(10, -2.4 * d * PAS)), AIGU = Array.from({ length: NB }, (_, d) => Math.pow(10, -1.1 * d * PAS));
function etale(B) { const R = new Float64Array(NB); for (let i = 0; i < NB; i++) if (B[i] > 0) for (let b = Math.max(0, i - 24); b < Math.min(NB, i + 56); b++) R[b] += B[i] * (b < i ? GRAVE[i - b] : AIGU[b - i]); return R; }
/* La force entendue, en phones, `db` décibels plus haut. */
export function sonie(B, db = 0) { const g = Math.pow(10, db / 10); let L = 0; for (let b = 4; b < NB; b++) L += (Math.pow(B[b] * g + SEUIL[b], 0.27) - SEUIL27[b]) * PAS; return 10 * Math.log2(Math.max(1e-6, L)); }
export const cible = (j, k) => { const [a, b, c] = j.son, m = j.div === 3 ? 50 : 60, h = j.div === 3 ? 14 : 24; return k <= m ? a + (b - a) * (k - 36) / h : b + (c - b) * (k - m) / h; };
export function moteur() { const g = { console, Math }; vm.createContext(g); vm.runInContext(fs.readFileSync(path.join(ROOT, "public/orgue/tuyaux.js"), "utf8"), g); return g.OrgueDSP; }
export const jouable = (j, k) => k >= (j.de || 0);
if (!isMainThread) {
  const D = moteur(), R = {}; for (const j of workerData.jeux) {
    const P = workerData.paliers[j.div === 3 ? 1 : 0], joue = atelier(D, workerData.verifie ? j : { ...j, h: [0, 0, 0, 0, 0] }); if (workerData.verifie) { R[j.id] = [36, 41, 48, 54, 60, 66, 72, 78, 84].filter((k) => jouable(j, k) && k <= (j.div === 3 ? 64 : 88)).map((k) => [k, sonie(joue(k)) - cible(j, k)]); continue; }
    R[j.id] = P.map((k) => { const kk = Math.max(k, j.de || 0), B = joue(kk), but = cible(j, kk); let a = -40, b = 26; for (let i = 0; i < 20; i++) { const m = (a + b) / 2; if (sonie(B, m) < but) a = m; else b = m; } return Math.round(a * 10) / 10; });
  } parentPort.postMessage(R);
} else if (process.argv[1] && path.resolve(process.argv[1]) === ICI) {
  const { loadFerme, installFakeDOM } = await import("./lib-canvas.mjs"); installFakeDOM(); const { orgue: O } = await loadFerme(ROOT, ["orgue"]), verifie = process.argv.includes("--verifie"), n = 4;
  const R = Object.assign({}, ...(await Promise.all(Array.from({ length: n }, (_, i) => new Promise((ok, non) => { const w = new Worker(ICI, { workerData: { verifie, paliers: O.PALIERS, jeux: O.JEUX.filter((_, k) => k % n === i) } }); w.on("message", ok); w.on("error", non); }))))); let pire = 0;
  if (verifie) { for (const j of O.JEUX) { const m = R[j.id].reduce((a, [k, e]) => (Math.abs(e) > Math.abs(a[1]) ? [k, e] : a), [0, 0]); if (Math.abs(m[1]) > Math.abs(pire)) pire = m[1]; if (Math.abs(m[1]) > 2 || process.argv.includes("--tout")) console.log(j.id.padEnd(13), R[j.id].map(([k, e]) => `${k}:${e.toFixed(1)}`).join("  ")); } console.log("le plus grand écart :", pire.toFixed(1), "phones"); process.exit(Math.abs(pire) > 3 ? 1 : 0); }
  const lignes = O.JEUX.map((j) => `  ${j.id}: [${R[j.id].join(", ")}],`).join("\n");
  fs.writeFileSync(path.join(ROOT, "components/ferme/orgueHarmonie.js"), `/* orgueHarmonie.js — ⚠️ FICHIER FABRIQUÉ par \`node tools/harmoniser-orgue.mjs\` (2026-12-25) : on règle \`son\` dans \`orgue.js\`, puis on le relance.\n   Pour chaque jeu, la correction en décibels aux cinq touches de \`PALIERS\`. */\nexport const HARMONIE = {\n${lignes}\n};\n`); console.log(lignes);
}
