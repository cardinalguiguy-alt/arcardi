/* verify-panne.mjs — LA CARTE GRAPHIQUE A LÂCHÉ (`components/ferme/panneGraphique.js`, 2026-12-29).
   Deux fautes à ne jamais laisser passer : recharger la page de quelqu'un pour rien, et la recharger en boucle. Faux navigateur : un canevas ne garde qu'un pixel. */
import { readFileSync } from "node:fs";
const P = await import("data:text/javascript;base64," + readFileSync(new URL("../components/ferme/panneGraphique.js", import.meta.url)).toString("base64"));
let ko = 0, ok = 0; const dit = (n, v) => { if (v) ok++; else { ko++; console.log("❌", n); } };
const N = 1e12; dit("première panne : seul", P.seulOuPas(0, N)); dit("mémoire illisible : seul", P.seulOuPas(NaN, N)); dit("deux pannes en une minute : le bouton", !P.seulOuPas(N - 6e4, N)); dit("une heure après : seul", P.seulOuPas(N - 36e5, N)); dit("horloge reculée : seul", P.seulOuPas(N + 5, N));
const monde = ({ brouille = false, avant = null } = {}) => {
  const E = new Map(), sur = (o) => ({ addEventListener: (t, f) => E.set(o + t, f), removeEventListener: (t) => E.delete(o + t) }), T = [], S = new Map(avant ? [["ferme_panne_graphique", avant]] : []);
  globalThis.document = { ...sur("d:"), visibilityState: "visible", createElement: () => { const c = { ...sur("c" + T.length + ":"), a: 0 }; T.push(c); c.getContext = () => ({ fillRect() { c.a = 255; }, clearRect() { c.a = 0; }, drawImage(i) { c.a = i.a; }, getImageData: () => ({ data: [255, 0, 0, brouille ? 0 : c.a] }) }); return c; } };
  globalThis.window = { ...sur("w:"), sessionStorage: { getItem: (k) => S.get(k) ?? null, setItem: (k, v) => S.set(k, v) } };
  return { E, T };
};
const attend = () => new Promise((r) => setTimeout(r, 460));
{ const { E, T } = monde(), R = [], fin = P.surveillerPanne((s) => R.push(s)); dit("un témoin assez grand pour vivre sur la carte graphique", T[0].width >= 256 && T[0].height >= 256);
  E.get("d:visibilitychange")(); await attend(); dit("retour sur l'onglet, rien de perdu : silence", R.length === 0);
  T[0].a = 0; document.visibilityState = "hidden"; E.get("c0:contextrestored")(); await attend(); dit("onglet caché : on attend", R.length === 0);
  document.visibilityState = "visible"; E.get("d:visibilitychange")(); await attend(); dit("perdu, au retour : dit une fois, seul", R.length === 1 && R[0] === true);
  E.get("w:pageshow")(); await attend(); dit("jamais deux fois", R.length === 1); fin(); dit("tout est débranché", E.size === 0); }
{ const { E, T } = monde({ avant: String(Date.now() - 2e4) }), R = []; P.surveillerPanne((s) => R.push(s)); T[0].a = 0; E.get("c0:contextrestored")(); await attend(); dit("seconde panne rapprochée : le bouton", R[0] === false); }
{ const { E } = monde({ brouille: true }), R = []; P.surveillerPanne((s) => R.push(s)); dit("un navigateur qui brouille la lecture n'est pas surveillé", E.size === 0 && !R.length); }
console.log(ko ? `❌ ${ko} contrôle(s) en échec` : `✅ Tous les contrôles passent. (${ok} verts)`); process.exit(ko ? 1 : 0);
