/* clocher-plan.mjs — CE QUE LA CHAMBRE DES CLOCHES DIT À BLENDER (2026-12-25) : son plan (`components/ferme/clocher.js`) et la VRAIE Valley Town, vue du clocher.
   La ville se lit dans le jeu (`generateTownWorld`, `townPlanBuildings`, `buildTownPlan`) : qu'une maison bouge, on relance, et elle bouge aussi sous les fenêtres.
   Usage : node tools/clocher-plan.mjs <dossier>      → clocher.json, ville.json, ville-sol.png */
import { writeFileSync } from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url"; import { installFakeDOM, writePNG, loadFerme } from "./lib-canvas.mjs";
const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), ".."), D = process.argv[2]; installFakeDOM();
const { clocher: K, fermeConstants: C, fermeEngine: E, planVille: P } = await loadFerme(ROOT, ["clocher", "fermeConstants", "fermeEngine", "planVille"]);
const o = {}; for (const [k, v] of Object.entries(K)) if (typeof v !== "function") o[k] = v; writeFileSync(path.join(D, "clocher.json"), JSON.stringify(o));
const w = E.generateTownWorld(), cv = P.buildTownPlan(w); cv.getContext("2d"); writePNG(path.join(D, "ville-sol.png"), cv.__px, cv.width, cv.height);
const arbres = [], lampes = [], haut = []; for (let i = 0; i < w.w * w.h; i++) { const q = w.objects[i]; if (q === C.O_TREE || q === C.O_TREE2) arbres.push([i % w.w + 0.5, Math.floor(i / w.w) + 0.9, q === C.O_TREE ? 0 : 1]); }
for (const p of w.props) if (/^lamp|lantern|lampPost/.test(p.kind)) lampes.push([p.x + 0.5, p.y + 0.9]);
const elev = w.elev || w.level || null; if (elev) for (let y = 0; y < w.h; y += 2) for (let x = 0; x < w.w; x += 2) haut.push(elev[y * w.w + x]);
writeFileSync(path.join(D, "ville.json"), JSON.stringify({ w: w.w, h: w.h, eglise: C.TOWN_CHURCH, bat: P.townPlanBuildings(w).map(({ kind, x, y, w: l, h, roof, wall, dist }) => ({ kind, x, y, w: l, h, roof, wall, dist })), arbres, lampes, haut }));
console.log("ville", w.w, w.h, "arbres", arbres.length, "lampes", lampes.length, "relief", haut.length ? [Math.min(...haut), Math.max(...haut)] : "aucun", "genres", [...new Set(w.props.map((p) => p.kind))].filter((k) => /lam|lant/i.test(k)).join(), Object.keys(w).join(" "));
