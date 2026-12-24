/* =============================================================================
   train.js — LE VOYAGE EN TRAIN ENTRE LA FERME ET VALLEY TOWN : LES RÈGLES (2026-12-24). Pur : ni canevas, ni réseau.
   -----------------------------------------------------------------------------
   Guillaume : « commence par le train », « on veut une belle animation » (l'inspiration : le train de Sonic Adventure, qui relie VRAIMENT
   deux lieux). Avant, 1,8 s de fondu au noir : on était arrivé sans être parti.
   UNE SEULE LIGNE, PARCOURUE DANS LES DEUX SENS. `s` est la distance le long de la voie (en unités de dessin, voir trainArt.js), 0 au quai de
   la ferme, `LONG` à celui de la ville. Le pays traversé est une fonction de `s` : on revient donc par où l'on est venu.
   ⚠️ RIEN NE CIRCULE DE PLUS que le paquet de position : la zone « train », et `tr` = [sens, âge en ms] (`pub`). Une DURÉE, datée à la
   réception (CLAUDE.md §3), jamais une heure : deux voyageurs partis ensemble se voient côte à côte et arrivent ensemble.
   ========================================================================== */

/* V : la vitesse de croisière, en unités par seconde (une personne fait 48 unités : ~12 m/s, un petit train de campagne).
   ACC, FREIN : la durée du démarrage et du freinage. ARRET : le train à quai avant de partir, et après être arrivé. */
export const TRAIN = { V: 340, ACC: 3.4, FREIN: 3.2, QUAI: 0.9, ARRET: 0.55, ROULE: 10.6, REJOINT: 4.2, PLACES: 3 };
export const DUREE = TRAIN.QUAI + TRAIN.ROULE + TRAIN.ARRET;
/* La vitesse s'installe et tombe en `smoothstep` : son intégrale sur la rampe vaut la moitié de V × durée. */
export const LONG = TRAIN.V * (TRAIN.ROULE - (TRAIN.ACC + TRAIN.FREIN) / 2);

const borne = (u) => (u < 0 ? 0 : u > 1 ? 1 : u);
const pas = (u) => { u = borne(u); return u * u * (3 - 2 * u); };
const aire = (u) => { u = borne(u); return u * u * u - u * u * u * u / 2; };   // ∫ smoothstep de 0 à u (1/2 en u = 1)

/* Où en est le train `t` secondes après le début de la scène : { d (parcouru), v (0 à 1), a (l'élan : + démarre, − freine) }. */
export function marche(t) {
  const { V, ACC, FREIN, QUAI, ROULE } = TRAIN, r = Math.max(0, Math.min(ROULE, t - QUAI)), fin = ROULE - FREIN;
  if (r <= ACC) return { d: V * ACC * aire(r / ACC), v: pas(r / ACC), a: r > 0 ? 6 * (r / ACC) * (1 - r / ACC) / ACC : 0 };
  const d1 = V * ACC / 2;
  if (r <= fin) return { d: d1 + V * (r - ACC), v: 1, a: 0 };
  const u = (r - fin) / FREIN;
  return { d: d1 + V * (fin - ACC) + V * FREIN * (u - aire(u)), v: 1 - pas(u), a: t - QUAI >= ROULE ? 0 : -6 * u * (1 - u) / FREIN };
}
/* La position sur la ligne : la même voie, à l'endroit ou à l'envers. `sens` : 1 vers la ville, −1 vers la ferme. */
export const lieu = (t, sens) => { const { d } = marche(t); return sens > 0 ? d : LONG - d; };

/* ── LE PAYS TRAVERSÉ (en `s`) ── */
export const PAYS = {
  ferme: [-700, 330], prairie: [330, 690], fleuve: [760, 1290], bois: [1500, 2010], coteaux: [2010, 2330], ville: [2330, 3300],
};
export const FLEUVE = { x: (PAYS.fleuve[0] + PAYS.fleuve[1]) / 2, w: PAYS.fleuve[1] - PAYS.fleuve[0] };
/* La force d'un lieu à la distance `s` (0 à 1), avec une lisière : le bruit du viaduc, l'ombre du bois. */
export function force(nom, s, lisiere = 90) { const [a, b] = PAYS[nom]; return pas((s - a) / lisiere + 0.5) * pas((b - s) / lisiere + 0.5); }

/* La caméra se lève au passage du viaduc : on voit le vide sous l'arche, et l'eau. En unités ; les plans lointains bougent moins. */
export const LEVE = 46;
export const leve = (s) => LEVE * force("fleuve", s, 330);

/* ── VOYAGER À PLUSIEURS ── */
export const pub = (sens, age) => [sens > 0 ? 1 : 0, Math.max(0, Math.round(age * 1000))];
export function lire(tr) {
  if (!Array.isArray(tr) || tr.length < 2) return null; const age = +tr[1];
  return Number.isFinite(age) && age >= 0 && age < 120000 ? { sens: tr[0] ? 1 : -1, age: age / 1000 } : null;
}
/* Je monte. Si quelqu'un vient de partir dans le même sens, je monte dans SON train : la scène commence où en est la sienne. */
export function embarque(sens, autres) {
  let age = 0;
  for (const o of autres) if (o && o.sens === sens && o.age < TRAIN.REJOINT && o.age > age) age = o.age;
  return age;
}
/* Les places, de gauche à droite de l'image, stables chez tous : l'ordre des identifiants. Au plus `PLACES` têtes à la grande vitre. */
export function places(ids) { return [...new Set(ids)].sort().slice(0, TRAIN.PLACES); }
