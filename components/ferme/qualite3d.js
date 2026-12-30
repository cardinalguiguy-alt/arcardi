/* =============================================================================
   qualite3d.js — LA QUALITÉ DE LA VUE EN 3D, AU CHOIX DU JOUEUR (2026-12-28)
   -----------------------------------------------------------------------------
   Demandé par Guillaume, sur le modèle du labyrinthe. Vaut pour toutes les vues en 3D : cathédrale, chambre des cloches, crypte, hôtel de ville. Rangé sur l'appareil, jamais envoyé.
     auto    : un ordinateur a tout ; un écran tactile a la version allégée d'avant ce réglage (moins de points de vue à la fois, vitraux et ombres plus petits).
     legere  : en plus, les images de décor à moitié de leur côté (quatre fois moins de mémoire) et une toile plus petite.
     haute   : tout, même sur une tablette.
   ⚠️ La taille des textures et les programmes graphiques se décident à la CRÉATION de la scène : `n` change à chaque choix, et `nefArt.creerRegard` refait alors sa scène.
   ========================================================================== */
export const NIVEAUX = ["auto", "legere", "haute"];
const CLE = "ferme_vue3d_qualite", tactile = () => typeof window !== "undefined" && !!window.matchMedia && window.matchMedia("(pointer: coarse)").matches;
const Q = { v: null, n: 0 };
export const qualite3d = () => { if (Q.v == null) { Q.v = "auto"; try { const v = window.localStorage.getItem(CLE); if (NIVEAUX.includes(v)) Q.v = v; } catch (e) { /* navigation privée */ } } return Q.v; };
export const regler3d = (v) => { if (!NIVEAUX.includes(v) || v === qualite3d()) return; Q.v = v; Q.n++; try { window.localStorage.setItem(CLE, v); } catch (e) { /* navigation privée : le choix tient jusqu'à la fermeture */ } };
export const suivant3d = () => regler3d(NIVEAUX[(NIVEAUX.indexOf(qualite3d()) + 1) % NIVEAUX.length]);
export const essai3d = () => Q.n;
export const leger3d = () => { const v = qualite3d(); return v === "legere" || (v === "auto" && tactile()); };
export const petit3d = () => qualite3d() === "legere";
/* 2026-12-30 — TRENTE IMAGES PAR SECONDE, AU CHOIX (Guillaume : « possible de setup un 30 fps sur toggle dans les paramètres pour les 3D ? »). Éteint par défaut ; vaut pour les vues en 3D seulement, la ville
   vue du dessus garde toutes ses images. Une vue en 3D se signale quand elle se peint (`peint3d`) ; la boucle du jeu saute alors une image sur deux (sur un écran à 120 : trois sur quatre).
   ⚠️ 29 ms et non 33 : à 60 images, deux images font 33,3 ms à un poil près, et un seuil juste tomberait une fois sur deux à trois images (20 par seconde).
   ⚠️ CE QUI S'ADAPTE À LA LENTEUR DOIT LE SAVOIR, sinon le jeu se croit à la peine et baisse sa finesse : `perfTick` (FermeGame.js), `dansTube` (bainsTube.js), `guette` (mairieYeux.js). */
const CLE30 = "ferme_vue3d_30"; let T30 = null, vu = -1e9;
export const trente3d = () => { if (T30 == null) { T30 = false; try { T30 = window.localStorage.getItem(CLE30) === "1"; } catch (e) { /* navigation privée */ } } return T30; };
export const basculer30 = () => { T30 = !trente3d(); try { window.localStorage.setItem(CLE30, T30 ? "1" : "0"); } catch (e) { /* tient jusqu'à la fermeture */ } return T30; };
export const peint3d = () => { vu = performance.now(); };
export const bride3d = (now) => trente3d() && now - vu < 250;
export const sauter3d = (depuis, now) => bride3d(now) && depuis < 29;
