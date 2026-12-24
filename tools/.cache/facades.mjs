/* =============================================================================
   facades.js — LES VRAIES FAÇADES DE VALLEY TOWN, LUES EN PIXELS (2026-12-24).
   -----------------------------------------------------------------------------
   Le voyage en train et la vue du toit de la piscine montrent la ville de loin. Peinte à part, chacun aurait eu la sienne ; et une ville inventée ne se
   reconnaît pas (Guillaume, 2026-12-24 : « les longues-vues pas cohérentes »). Ici, les images mêmes du jeu (`public/town/<nom>-<état>-z1.png`), lues une
   fois pour toutes en tableaux de pixels : chaque paysage les réduit à sa distance.
   ⚠️ Une image qui ne vient pas n'arrête rien : `fait` passe à vrai, `b` reste nul, et le paysage se passe de ce bâtiment.
   ========================================================================== */
import { pose } from "./trainPays.mjs";
const VUES = new Map();
export function photo(nom) {
  let p = VUES.get(nom); if (p) return p; p = { b: null, fait: false }; VUES.set(nom, p); const im = new Image();
  im.onload = () => { try { const c = document.createElement("canvas"); c.width = im.width; c.height = im.height; const g = c.getContext("2d", { willReadFrequently: true }); g.drawImage(im, 0, 0); p.b = { w: im.width, h: im.height, d: g.getImageData(0, 0, im.width, im.height).data }; } catch (e) { /* illisible : le paysage se passe de ce bâtiment */ } p.fait = true; };
  im.onerror = () => { p.fait = true; }; im.src = "/town/" + nom + "-z1.png"; return p;
}
/* Une façade en habit de saison : le jour, et la neige de ses toits par-dessus. */
export function habillee(nom, neige) {
  const j = photo(nom + "-day").b; if (!j) return null; const s = neige && photo(nom + "-snowh").b; if (!s || s.w !== j.w) return j; const r = { w: j.w, h: j.h, d: new Uint8ClampedArray(j.d) }; pose(r, s, 0, 0); return r;
}
/* Toutes ces images-là sont-elles arrivées (ou perdues) ? Les demande au premier appel. */
export const arrivees = (noms) => noms.map(photo).every((p) => p.fait);
