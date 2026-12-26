/* =============================================================================
   nefVie.js — UN PEU DE VIE DANS LA CATHÉDRALE (2026-12-26)
   -----------------------------------------------------------------------------
   Guillaume : « ajouter un peu de vie dans l'église, des déplacements, pas seulement des positions fixes. des genuflexions occasionnelles. Pas trop de monde, toujours très calme, mais marthe peut bouger, d'autres
   soeurs peuvent parfois se montrer (rarement). »
   · SŒUR MARTHE fait sa ronde : l'eau du bénitier, une génuflexion dans l'allée, une chaise remise droite, et elle revient. Elle passe plus de la moitié du temps à sa place : c'est là qu'on la cherche.
   · DEUX HABITUÉES se lèvent (`TOURS.eulalie`, `TOURS.priere`, nefVisite.js) : personne n'est ajouté, l'église reste aussi calme.
   · D'AUTRES SŒURS, par le portail du sud : trois occasions par jour, prises un peu plus d'une fois sur trois. Un quart d'heure de jeu réel passe en moyenne entre deux, et jamais le jour d'un concert une fois la matinée finie.
   LA GÉNUFLEXION (Présentation générale du Missel romain, 274) : le genou droit jusqu'à terre, devant le Saint-Sacrement ; donc toujours tournés vers l'autel (l'est), dans l'axe, ou en quittant son rang.
   Pur : tout se DÉDUIT de l'heure et du jour, la même chez tous ; aucun message (CLAUDE.md §3). Interrupteur : `AJOUTS.nefVie`.
   ========================================================================== */
import * as N from "./nef.mjs";
import * as V from "./nefVisite.mjs";
const lisse = (u) => { const t = u < 0 ? 0 : u > 1 ? 1 : u; return t * t * (3 - 2 * t); };

/* ── LE GESTE ── de 0 (debout) à 1 (le genou à terre), `t` secondes après l'avoir commencé. On descend, on reste le temps d'une phrase, on se relève un peu plus lentement. */
export const FLEXION = V.FLEXION, flexion = (t) => lisse(t / 1.0) * (1 - lisse((t - 2.5) / 1.2));

/* ── LA RONDE DE SŒUR MARTHE ── `s` : la seconde réelle. */
const RONDE = { id: "marthe", vie: "marthe", v: 1.7 };
export const rondeA = (s) => V.gensA(RONDE, s, true);

/* ── LES AUTRES SŒURS ── `S` : les minutes du jeu où l'une peut entrer ; `q` : qui (l'habit : 1 une sœur, 2 une novice au voile blanc). */
export const HEURES = [480, 742, 1112], CHANCE = 0.38, ALLURE = 1.9, ENTREE = [50.5, 56.2], SOEURS = [{ id: "soeur1", habit: 1 }, { id: "soeur2", habit: 2 }];
const E = 57.0;      // dans l'axe, à l'entrée du chœur, passé l'estrade des soirs de concert
/* Ce qu'elles viennent faire : [x, y, secondes, où elle regarde, geste], par sœur. */
export const VENUES = [
  { id: "autel", par: [[[E, 42.8, FLEXION, 3, "genou"], [67.4, 41.2, 15, 3, "range"], [67.6, 39.6, 9, 3, "range"], [E, 41.2, FLEXION, 3, "genou"]]] },
  { id: "cierges", par: [[[E, 42.8, FLEXION, 3, "genou"], [47.3, 33.6, 20, 1, "range"], [54.4, 31.5, 12, 1, "prie"]]] },
  { id: "office", par: [[[E, 42.2, FLEXION, 3, "genou"], [60.4, 38.7, 46, 0, "prie"], [E, 42.0, FLEXION, 3, "genou"]], [[E - 0.9, 43.0, FLEXION, 3, "genou"], [61.7, 38.7, 46, 0, "prie"], [E - 0.9, 42.8, FLEXION, 3, "genou"]]] },
];
const MEMO = new Map(); let VU = -1;
/* Le trajet d'une sœur : de la porte, d'arrêt en arrêt, et retour à la porte. */
function trajet(v, r) {
  if (VU !== N.chantier()) { VU = N.chantier(); MEMO.clear(); } const c = v.id + r; if (MEMO.has(c)) return MEMO.get(c);
  const L = []; let p = ENTREE, t = r * 1.3; for (const a of [...v.par[r], [...ENTREE, 0, 0]]) { const m = V.suite(V.chemin(p[0], p[1], a[0], a[1])), t1 = t + m.d / ALLURE; L.push({ a, m, t0: t, t1, t2: t1 + a[2] }); t = t1 + a[2]; p = a; } const o = { L, T: t }; MEMO.set(c, o); return o;
}
export const dureeVenue = (v) => Math.max(...v.par.map((_, r) => trajet(v, r).T));
/* La venue en cours : { v, t : les secondes depuis qu'elle est entrée, no } ou null. `limite` : la minute après laquelle plus personne ne vient (un jour de concert). `secMin` : les secondes réelles d'une minute du jeu. */
export function venueA(min, jour, secMin, limite = Infinity) {
  for (let i = HEURES.length - 1; i >= 0; i--) if (min >= HEURES[i]) { const no = jour * HEURES.length + i; if (V.tire(no, "soeurs") >= CHANCE) return null; const v = VENUES[Math.floor(V.tire(no, "venue") * VENUES.length) % VENUES.length], t = (min - HEURES[i]) * secMin, T = dureeVenue(v); return t < T && HEURES[i] + T / secMin < limite ? { v, t, no } : null; }
  return null;
}
/* Où elles sont : { id, habit, x, y, dir, moving, geste, gt : depuis combien de secondes elle le fait, a : de 0 à 1 dans l'embrasure de la porte }. */
export function soeursA(min, jour, secMin, limite) {
  const q = venueA(min, jour, secMin, limite); if (!q) return []; const R = [];
  for (let r = 0; r < q.v.par.length; r++) {
    const { L, T } = trajet(q.v, r), t = q.t; if (t < L[0].t0 || t >= T) continue; const k = L.findIndex((e) => t < e.t2), e = L[k], de = SOEURS[(q.no + r) % SOEURS.length], a = Math.min(1, (t - L[0].t0) * ALLURE / 1.2, (T - t) * ALLURE / 1.2);
    if (t < e.t1 && e.m.L.length) R.push({ ...de, ...V.sur(e.m, (t - e.t0) * ALLURE), geste: "", gt: 0, a, no: q.no }); else R.push({ ...de, x: e.a[0], y: e.a[1], dir: e.a[3], moving: false, geste: e.a[4] || "", gt: t - e.t1, a, no: q.no });
  } return R;
}
