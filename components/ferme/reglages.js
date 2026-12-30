/* =============================================================================
   reglages.js — LES PRÉFÉRENCES DU JOUEUR (2026-12-30), lues par le jeu, changées par la fenêtre ⚙️ (ParamMenu.js).
   Rangées sur l'appareil, jamais envoyées : on peut avoir la manette à droite sur l'iPad et rien changer sur le Mac.
   ⚠️ Vivent ailleurs, avec leur propre clé : la vue en 3D et ses 30 images (qualite3d.js), les messages défilants (avis.js), le zoom (FermeGame.js),
   le son et son volume (lib/sfx.js) et la musique (lib/ambience.js), partagés avec tout Arcardi.
   ========================================================================== */
const CLE = "ferme_reglages";
export const CHOIX = {
  noms: ["tous", "joueurs", "aucun"],          // au-dessus des têtes : tout le monde, les joueurs sans les habitants, personne
  eclairs: ["francs", "doux"],                 // « doux » : l'orage gronde, le ciel ne claque presque plus
  main: ["gauche", "droite"],                  // le côté de la manette tactile
  boutons: ["normaux", "grands"],              // les commandes au doigt
  compteur: [false, true],
};
export const DEFAUT = Object.fromEntries(Object.entries(CHOIX).map(([k, v]) => [k, v[0]]));
const R = { ...DEFAUT }; let lu = false;
const poser = () => { if (typeof document === "undefined") return; const d = document.documentElement.dataset; d.fermeMain = R.main; d.fermeBoutons = R.boutons; };      // le CSS des commandes tactiles s'y accroche
export function lireReglages() {
  if (!lu && typeof window !== "undefined") {
    lu = true;
    try { const s = JSON.parse(window.localStorage.getItem(CLE)) || {}; for (const k in CHOIX) if (CHOIX[k].includes(s[k])) R[k] = s[k]; } catch (e) { /* navigation privée : les valeurs de départ */ }
    poser();
  }
  return { ...R };
}
export const reglage = (k) => R[k];
export function regler(k, v) {
  if (CHOIX[k] && CHOIX[k].includes(v)) { R[k] = v; poser(); try { window.localStorage.setItem(CLE, JSON.stringify(R)); } catch (e) { /* tient jusqu'à la fermeture */ } }
  return { ...R };
}
