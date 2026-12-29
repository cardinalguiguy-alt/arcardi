/* nefVolume.worker.js — lit le volume d'un lieu en 3D hors du fil du jeu (2026-12-29). Reçoit { id, b : le fichier } ; rend { id, j : `toutLire` } ou { id, erreur }.
   Ouvert par `new Worker(new URL("./nefVolume.worker.js", import.meta.url))` dans FermeGame.js (forme que Next reconnaît), une fois, au premier lieu en 3D. */
import { toutLire } from "./nefVolume";
self.onmessage = async (e) => { const { id, b } = e.data; try { const j = toutLire(JSON.parse(await b.text())); self.postMessage({ id, j }, [j.B, j.G.buffer, ...Object.values(j.meubles.R).map((a) => a.buffer)]); } catch (x) { self.postMessage({ id, erreur: String(x) }); } };
