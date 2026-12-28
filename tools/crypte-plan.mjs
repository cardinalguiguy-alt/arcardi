/* crypte-plan.mjs — CE QUE LA CRYPTE DIT À BLENDER (2026-12-28) : son plan (`components/ferme/crypte.js`). Usage : node tools/crypte-plan.mjs <dossier>      → crypte.json */
import { writeFileSync } from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url"; import { installFakeDOM, loadFerme } from "./lib-canvas.mjs";
const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), ".."), D = process.argv[2]; installFakeDOM();
const { crypte: K } = await loadFerme(ROOT, ["crypte"]), o = {}; for (const [k, v] of Object.entries(K)) if (typeof v !== "function") o[k] = v; writeFileSync(path.join(D, "crypte.json"), JSON.stringify(o)); console.log("crypte.json", K.YEUX_M.length, "yeux");
