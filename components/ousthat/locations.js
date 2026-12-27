/*
 * Le catalogue de panoramas, réparti en CARTES nommées (maps.js — 2026-09-06,
 * voir ce fichier pour ajouter une carte future). « Beautiful World » reste
 * la seule à ce jour et couvre tout le stock historique : 38 panoramas
 * WorldGuessr (MIT, révision ef88928c) et la carte personnelle que Guillaume
 * a construite dans l'éditeur GeoGuessr, ~1500 lieux après déduplication.
 * Provenance et licences complètes : ./THIRD_PARTY_NOTICES.md.
 *
 * ⚠️ panoId peut être null : la plupart des lieux GeoGuessr n'en ont pas non
 * plus, et streetViewUrl (StreetViewFrame.js) résout alors le panorama au vol
 * depuis lat/lng. ⚠️ country peut être null (rattachement pays hors ligne,
 * point-dans-polygone, voir import-locations.mjs/import-map.mjs) : ces lieux
 * restent utilisables en Pinpoint, jamais tirés en mode Pays —
 * locationOrder(seed, "country") filtre sur ce champ, locationOrder(seed,
 * "pinpoint") ne filtre rien.
 *
 * ⚠️ Aucune vérification programmatique ne peut confirmer qu'un panoId est
 * encore servi par Google sans une API facturée (voir README.md) — un
 * panorama mort se signale en jeu (bouton « signaler »), pas au chargement.
 */

import { MAPS, MAP_BY_ID } from "./maps";
import { COUNTRY_BY_CODE } from "./countries";

export { MAPS, MAP_BY_ID } from "./maps";

// Union de toutes les cartes enregistrées. Un id de lieu reste unique ENTRE
// cartes (préfixe imposé par tools/import-map.mjs) : hostResolve retrouve
// donc la cible via LOCATION_BY_ID quelle que soit la carte qui a servi à
// construire locationOrder.
export const LOCATIONS = MAPS.flatMap((map) => map.locations);

export const LOCATION_BY_ID = Object.freeze(Object.fromEntries(LOCATIONS.map((location) => [location.id, location])));

// Compatibilité des appelants historiques : le catalogue complet et les noms
// vivent dans countries.js, locations.js ne décrit que les panoramas.
export { countryFlag } from "./countries";

function hashSeed(seed) {
  let h = 2166136261;
  for (const char of String(seed)) {
    h ^= char.charCodeAt(0);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function seededRandom(seed) {
  let x = hashSeed(seed) || 1;
  return () => {
    x ^= x << 13; x ^= x >>> 17; x ^= x << 5;
    return (x >>> 0) / 4294967296;
  };
}

// 2026-12-27 — LIEUX RETIRÉS DU TIRAGE. gg-0352 (ouest de la Chine) : son
// panorama est noir, une manche entière sans image. Il reste dans le catalogue
// (LOCATION_BY_ID le connaît toujours), il n'est seulement plus tiré. Ici et
// pas dans locationsData.js, qui est généré. ⚠️ AJOUTER À LA FIN de la liste,
// et ne jamais filtrer le stock AVANT le mélange : voir withoutRetired.
export const RETIRED_LOCATION_IDS = Object.freeze(["gg-0352"]);

// Le tirage n'est pas diffusé : chaque client le recalcule depuis la graine, et
// l'état partagé n'en porte que la position (locationCursor). Retirer un lieu
// avant le mélange changerait TOUT l'ordre ; le retirer en resserrant la liste
// décalerait tout ce qui le suit. Deux onglets de versions différentes (partie
// en cours pendant une mise en ligne, partie sauvegardée) verraient alors deux
// panoramas différents à chaque manche. Le dernier lieu du tirage prend donc la
// place du retiré : toutes les autres positions restent les mêmes.
export function withoutRetired(ids, retired = RETIRED_LOCATION_IDS) {
  const order = ids.slice();
  for (const id of retired) {
    const index = order.indexOf(id);
    if (index < 0) continue;
    const last = order.pop();
    if (index < order.length) order[index] = last;
  }
  return order;
}

// Ce qu'une carte peut réellement tirer (le compte affiché aux réglages).
export function playableCount(map) {
  return map.locations.length - map.locations.filter((location) => RETIRED_LOCATION_IDS.includes(location.id)).length;
}

// mode "country" ne tire que les lieux rattachés à un pays du vocabulaire
// GeoGuessr Explorer (countries.js) — un tiers du stock reste Pinpoint seul.
// mode "pinpoint" (par défaut) tire dans tout le stock, pays ou non.
// mapId (2026-09-06) restreint le tirage à UNE carte de maps.js — un id
// inconnu retombe sur la carte par défaut plutôt que de planter.
export function locationOrder(seed, mode = "pinpoint", mapId = "beautiful-world") {
  const base = (MAP_BY_ID[mapId] || MAP_BY_ID["beautiful-world"]).locations;
  const pool = mode === "country" ? base.filter((location) => COUNTRY_BY_CODE[location.country]) : base;
  const ids = pool.map((location) => location.id);
  const random = seededRandom(seed);
  for (let i = ids.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [ids[i], ids[j]] = [ids[j], ids[i]];
  }
  return withoutRetired(ids);
}

// B6 (audit 2026-09-19) : « Devinez le pays » n'a de sens que si le tirage
// Pays de la carte contient au moins DEUX pays. L'Australie en contient un :
// 29 896 lieux AU et 271 sans pays, donc la réponse était toujours
// « Australie », et la partie démarrait quand même (locationOrder n'était pas
// vide). Dérivé des DONNÉES, jamais d'une liste de cartes écrite à la main :
// une carte future mono-pays sera écartée sans qu'on y pense. Même repli que
// locationOrder pour un id inconnu. Mémoïsé : 30 000 lieux, parcourus une fois
// par carte et par session, s'arrête au deuxième pays trouvé.
const countryModeByMap = new Map();
export function countryModeAvailable(mapId) {
  const map = MAP_BY_ID[mapId] || MAP_BY_ID["beautiful-world"];
  if (!countryModeByMap.has(map.id)) {
    const countries = new Set();
    for (const location of map.locations) {
      if (COUNTRY_BY_CODE[location.country]) countries.add(location.country);
      if (countries.size >= 2) break;
    }
    countryModeByMap.set(map.id, countries.size >= 2);
  }
  return countryModeByMap.get(map.id);
}

// Audit 2026-09-11 (P0) : sur l'Australie, locationOrder tire dans 30 167
// identifiants — 533 008 octets en JSON, au-dessus de la limite de broadcast
// Supabase Free (256 Ko). Le tirage est une fonction PURE de (seed, mode,
// mapId), tous trois déjà présents dans l'état partagé (matchId, config.mode,
// config.mapId) : chaque client le recalcule localement au lieu de le
// recevoir — ce qui se déduit ne se diffuse pas (CLAUDE.md §3). Mémoïsé à une
// seule entrée : une partie en cours ne change jamais de seed une fois
// lancée, donc un seul calcul de tirage sert tout le match.
let cachedOrder = null;
export function orderForMatch(matchId, mode, mapId) {
  if (!matchId) return [];
  const key = `${matchId}|${mode}|${mapId}`;
  if (cachedOrder?.key !== key) cachedOrder = { key, order: locationOrder(matchId, mode, mapId) };
  return cachedOrder.order;
}
