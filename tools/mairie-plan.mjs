/* mairie-plan.mjs — LE PLAN DE L'HÔTEL DE VILLE ET LA VRAIE VALLEY TOWN, POUR SA MAQUETTE, DITS À BLENDER (2026-12-27)
   Usage : node tools/mairie-plan.mjs <dossier>      → plan.json ; puis node tools/clocher-plan.mjs <dossier> → ville.json et ville-sol.png */
import { writeFileSync } from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url"; import { loadFerme } from "./lib-canvas.mjs";
const NOM = process.argv[3] || "mairie", M = (await loadFerme(path.join(path.dirname(fileURLToPath(import.meta.url)), ".."), [NOM]))[NOM], o = {}; for (const [k, v] of Object.entries(M)) if (typeof v !== "function") o[k] = v;
writeFileSync(path.join(process.argv[2], "plan.json"), JSON.stringify(o)); console.log("mairie :", o.COLONNES.length, "colonnes,", o.PORTES.length, "portes");
