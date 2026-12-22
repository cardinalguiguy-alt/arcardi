// Écrit le plan des bains (`components/ferme/bains.js`) en JSON, pour `tools/blender/bains.py` : une seule écriture des cotes. Usage : node tools/bains-plan.mjs <fichier>
import { writeFileSync } from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url"; import { loadFerme } from "./lib-canvas.mjs";
const { bains } = await loadFerme(path.join(path.dirname(fileURLToPath(import.meta.url)), ".."), ["bains"]); writeFileSync(process.argv[2], JSON.stringify(bains.PASSAGES())); console.log("plan écrit");
