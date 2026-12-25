/* 2026-12-25 — LE DALLAGE DE LA PLACE, FABRIQUÉ SUR UN FIL À PART. Reçoit la liste des tuiles (pixels et pierres), rend chaque cran dès qu'il est prêt. Toute la fabrication est dans `solHD.js` (`fabriquer`) ;
   ouvert par `new Worker(new URL("./solHD.worker.js", import.meta.url))` (forme que Next reconnaît, comme `components/chess/engine.worker.js`), une fois, au chargement de la ferme. */
import { fabriquer } from "./solHD";
self.onmessage = ({ data: L }) => {
  const t0 = performance.now(); for (const q of L) fabriquer(q, (zi, n, px) => self.postMessage({ cle: q.key + zi, n, px }, [px.buffer]));
  self.postMessage({ fin: true, ms: performance.now() - t0 });
};
