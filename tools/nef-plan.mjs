/* nef-plan.mjs — LE PLAN DE LA CATHÉDRALE, DIT À BLENDER (2026-12-25). Usage : node tools/nef-plan.mjs <dossier>/plan.json */
import { writeFileSync } from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url"; import { loadFerme } from "./lib-canvas.mjs";
const { nef: N } = await loadFerme(path.join(path.dirname(fileURLToPath(import.meta.url)), ".."), ["nef"]), o = {}; for (const [k, v] of Object.entries(N)) if (typeof v !== "function") o[k] = v;
o.ABSIDE_r = N.polyAbside(N.ABSIDE.r); o.ABSIDE_R = N.polyAbside(N.ABSIDE.R); o.FIL = N.fil().map(([x, y]) => [+x.toFixed(3), +y.toFixed(3)]); o.SOLEILS = N.HEURES.map(N.soleil); writeFileSync(process.argv[2], JSON.stringify(o)); console.log("voie :", N.voie().length, "quarts, longueur", N.longueurFil().toFixed(1));
