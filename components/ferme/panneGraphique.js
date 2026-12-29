/* ╔══════════════════════════════════════════════════════════════════════════
   ║ 2026-12-29 — LA CARTE GRAPHIQUE A LÂCHÉ : la ville perdait ses dessins, pour toujours.
   ╚══════════════════════════════════════════════════════════════════════════
   Trouvé à l'audit général. Quand la carte graphique redémarre (tablette qui dort, mémoire pleine), le navigateur VIDE tous les
   canevas 2D. L'écran du jeu se repeint à chaque image ; les centaines de dessins cuits UNE fois (sol, arbres, personnages,
   icônes) restent transparents : une ville verte, avec trois maisons. Aucune erreur nulle part.

   HYPOTHÈSE ÉCARTÉE : tout recuire en place. Les caches vivent dans une quarantaine de modules, dont beaucoup sans vidage ; en
   oublier un seul laisse un trou à l'écran. Recharger la page repart d'un état sûr, et le jeu sait déjà revenir où l'on était
   (`lastPosOf`, `savedStartPos`).

   COMMENT ON LE SAIT : un canevas TÉMOIN, peint en rouge, perdu en même temps que les autres. On le regarde quand le navigateur
   annonce la perte (`contextrestored`, Chrome) et au retour sur l'onglet (Safari ne l'annonce pas toujours).
   ⚠️ 300 px de côté : trop petit, un canevas reste en mémoire ordinaire, et ne perd jamais rien.
   ⚠️ Relu À TRAVERS un second canevas (`willReadFrequently`) : relu directement, Chrome finit par le ranger en mémoire
   ordinaire, et le témoin ne témoigne plus.
   ⚠️ JAMAIS EN BOUCLE : une panne moins de trois minutes après la précédente laisse un bouton, le joueur décide. */
const CLE = "ferme_panne_graphique", ECART = 180000;

/* Peut-on recharger seul ? Pur, pour le banc. `avant` : l'instant de la dernière relance (ou rien). */
export function seulOuPas(avant, maintenant) { return !(Number.isFinite(avant) && avant > 0 && maintenant - avant < ECART && maintenant >= avant); }

export function surveillerPanne(prevenir) {
  if (typeof document === "undefined") return () => {};
  const T = document.createElement("canvas"), R = document.createElement("canvas"); T.width = T.height = 300; R.width = R.height = 1;
  const g = T.getContext("2d"), r = R.getContext("2d", { willReadFrequently: true });
  if (!g || !r) return () => {};
  g.fillStyle = "#f00"; g.fillRect(0, 0, 300, 300);
  const intact = () => { try { r.clearRect(0, 0, 1, 1); r.drawImage(T, 150, 150, 1, 1, 0, 0, 1, 1); return r.getImageData(0, 0, 1, 1).data[3] > 200; } catch (e) { return true; } };
  if (!intact()) return () => {};   // un navigateur qui brouille la lecture des images : mieux vaut ne rien surveiller que se tromper
  let dit = false, m = 0;
  const voir = () => { clearTimeout(m); m = setTimeout(() => { if (dit || document.visibilityState === "hidden" || intact()) return; dit = true; let avant = 0; try { avant = +window.sessionStorage.getItem(CLE); } catch (e) {} prevenir(seulOuPas(avant, Date.now())); }, 400); };
  const vu = () => { if (document.visibilityState !== "hidden") voir(); };
  T.addEventListener("contextrestored", voir); document.addEventListener("visibilitychange", vu); window.addEventListener("pageshow", vu);
  return () => { clearTimeout(m); T.removeEventListener("contextrestored", voir); document.removeEventListener("visibilitychange", vu); window.removeEventListener("pageshow", vu); };
}

export function relancer() { try { window.sessionStorage.setItem(CLE, String(Date.now())); } catch (e) {} window.location.reload(); }
