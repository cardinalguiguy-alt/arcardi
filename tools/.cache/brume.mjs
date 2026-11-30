/* =============================================================================
   brume.js — LA BRUME DU MATIN SUR LA FERME (2026-11-22), PUR.
   -----------------------------------------------------------------------------
   Guillaume, en me laissant la main : « je veux être bluffé par la beauté ». Certains matins, après une nuit claire et sans vent, une
   nappe de brume rampe sur l'étang, la rivière et les prés : l'eau fume, les champs sont blancs à hauteur de cheville, la maison, les
   arbres et les clôtures en sortent comme d'un lait — puis le soleil la mange, d'abord en lambeaux, et à neuf heures il n'en reste rien.
   · QUEL MATIN : un tirage par JOUR (`CHANCE`, par saison — l'automne surtout ; l'été, rarement, et alors surtout sur l'eau), pas de
     vent (le vent la déchire), une aube CLAIRE (comme la gelée et la rosée : c'est le ciel de l'aube qui compte), ni pluie, ni neige qui
     tombe, ni neige au sol. Son épaisseur varie d'un matin à l'autre (le même tirage). Deux joueurs voient la même : rien ne circule (§3).
   · OÙ : un champ de bruit lent (deux octaves, qui DÉRIVE de quelques pixels par seconde) que le terrain module — dense sur l'eau et
     à ses abords (l'eau fume), moyen sur les prés, mince sur les chemins. Les tas, les bancs, les rives naissent du bruit, pas d'un
     dessin : aucun matin ne ressemble au précédent.
   · COMMENT ELLE SE DESSINE : au PIXEL D'ART, en QUATRE NIVEAUX tramés par une matrice de Bayer 4 × 4 (DESSIN.md : jamais un dégradé
     continu, jamais un pixel tiré au hasard à chaque image) ; un blanc froid à peine bleuté, que le voile du jour (lumiere.js) colore
     ensuite comme tout le reste — rose et or au lever, gris sous un ciel voilé. Elle se pose APRÈS le sol et AVANT tout ce qui se
     dresse : les arbres, les bâtiments, les gens en émergent.
   · QUAND ELLE PART : pleine jusqu'à une demi-heure après le lever du soleil (jamais avant 7 h), puis elle se dissout en une heure trois
     quarts : le seuil monte, les nappes minces partent les premières, les plus épaisses (sur l'eau) en dernier.
   ⚠️ AUCUNE HORLOGE LUE ICI : l'appelant passe l'heure de jeu, le temps réel (s) pour la dérive, le jour et le ciel.
   Désactivable : menu dev, « Ajouts de la nuit du 21 novembre » (`AJOUTS.mist`, FermeGame.js). Banc : `tools/verify-brume.mjs`.
   ========================================================================== */

export const BRUME = {
  CHANCE: { autumn: 0.6, spring: 0.42, summer: 0.22, winter: 0.3 },   // la part des matins de brume, par saison
  FULL_AFTER_RISE: 0.5, MIN_FULL: 7, DISSOLVE: 1.75,                   // heures de jeu
  WIND_MAX: 0.35,               // au-delà, le vent la déchire
  CELL: 4,                      // la maille du champ (px d'art) : la trame interpole entre les mailles
  DRIFT: [1.1, 0.25],           // px d'art par seconde réelle : elle rampe, à peine
  SCALE: [58, 40],              // la taille des nappes (px d'art), plus larges que hautes (on les voit de haut, couchées)
  ALPHA: [0, 0.15, 0.28, 0.42], // les quatre niveaux
  RGB: [232, 238, 244],
};
const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
const smooth = (a, b, x) => { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); };
function hash32(a, b) {
  let h = (Math.imul(a | 0, 0x27d4eb2d) ^ Math.imul(b | 0, 0x165667b1)) >>> 0;
  h = Math.imul(h ^ (h >>> 15), 0x85ebca6b) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35) >>> 0;
  return (h ^ (h >>> 16)) >>> 0;
}
const u01 = (h) => (h >>> 8) / 16777216;

/* LA BRUME DE CE MATIN (0..1). `day` le numéro du jour, `hour` l'heure de jeu, `sunrise` le lever, `tag` la saison, `W` le ciel de
   l'instant, `Wdawn` celui de l'aube, `snowCm` la neige au sol, `seed` la graine du monde. */
export function brumeOf(day, hour, sunrise, tag, W, Wdawn, snowCm, seed = 0) {
  if (!W || !(hour >= 4 && hour < 13)) return 0;
  if ((W.rain || 0) > 0.05 || (W.snow || 0) > 0.05 || (W.hail || 0) > 0.05 || (snowCm || 0) > 0.3) return 0;
  const h = hash32((day | 0) * 7919 + 13, seed | 0);
  if (u01(h) >= (BRUME.CHANCE[tag] == null ? 0.4 : BRUME.CHANCE[tag])) return 0;
  const sky = Wdawn || W;
  const clear = clamp01(1 - 1.6 * (sky.dark || 0)), calm = clamp01(1 - (W.wind || 0) / BRUME.WIND_MAX);
  if (clear <= 0 || calm <= 0) return 0;
  const thick = 0.6 + 0.4 * u01(hash32(h, 3));                       // l'épaisseur de ce matin
  const t0 = Math.max((sunrise || 6) + BRUME.FULL_AFTER_RISE, BRUME.MIN_FULL);
  const left = hour <= t0 ? 1 : 1 - smooth(0, 1, (hour - t0) / BRUME.DISSOLVE);
  return thick * Math.min(clear, calm) * left;
}

/* Le bruit de valeur lissé (une maille de 1), deux octaves, dans [0, 1]. */
function vnoise(x, y, s) {
  const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
  const sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy);
  const r = (a, b) => u01(hash32(a * 374761393 + b * 668265263, s));
  const a = r(xi, yi), b = r(xi + 1, yi), c = r(xi, yi + 1), d = r(xi + 1, yi + 1);
  return a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy;
}
/* LE CHAMP (0..1) au pixel d'art (`wx`, `wy`), au temps `t` (s) : deux octaves qui dérivent à des vitesses différentes (les nappes se
   défont et se refont en avançant, au lieu de glisser d'un bloc). */
export function fieldAt(wx, wy, t, seed = 0) {
  const [sx, sy] = BRUME.SCALE, [dx, dy] = BRUME.DRIFT;
  const a = vnoise((wx - dx * t) / sx, (wy - dy * t) / sy, seed + 101);
  const b = vnoise((wx - dx * 1.7 * t) / (sx * 0.45), (wy + dy * 0.6 * t) / (sy * 0.45), seed + 202);
  return a * 0.68 + b * 0.32;
}

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
/* LA NAPPE : remplit `out` (w × h × 4, px d'art) pour le rectangle du monde qui commence à (`x0`, `y0`) (px d'art, multiples de CELL),
   à la force `k` (0..1), au temps `t`. `biasAt(tx, ty)` : ce que le terrain de la case AJOUTE au champ (l'eau +0,25, ses abords un
   peu, les prés 0, les chemins −0,15). ⚠️ Un premier jet en faisait la MOITIÉ du mélange : l'eau passait tout entière au palier le plus
   épais — un voile uniforme, une rivière délavée au lieu d'une rivière qui fume (vu en jeu). En décalage d'un bruit contrasté, la
   brume garde ses trouées partout, plus rares sur l'eau. Rend le nombre de pixels posés. */
export function rasterize(out, w, h, x0, y0, k, t, biasAt, seed = 0) {
  out.fill(0);
  if (!(k > 0.01)) return 0;
  const C = BRUME.CELL, gw = Math.ceil(w / C) + 2, gh = Math.ceil(h / C) + 2, T = 16;
  const g = new Float32Array(gw * gh);
  // le seuil monte quand la brume part : les nappes minces s'en vont les premières
  // une bande LARGE entre « rien » et « épais » : la nappe garde ses paliers à l'intérieur (une bande étroite la saturait en aplat — vu en jeu)
  const lo = 0.8 - 0.5 * k, hi = lo + 0.62;
  for (let j = 0; j < gh; j++) for (let i = 0; i < gw; i++) {
    const wx = x0 + i * C, wy = y0 + j * C;
    const n = (fieldAt(wx, wy, t, seed) - 0.5) * 1.7 + 0.5;          // contrasté : des nappes et des trouées franches
    g[j * gw + i] = smooth(lo, hi, n + biasAt(Math.floor(wx / T), Math.floor(wy / T)));
  }
  const [R, G, B] = BRUME.RGB, A = BRUME.ALPHA;
  let n = 0;
  for (let y = 0; y < h; y++) {
    const gy = y / C, j = Math.floor(gy), fy = gy - j;
    for (let x = 0; x < w; x++) {
      const gx = x / C, i = Math.floor(gx), fx = gx - i;
      const p = j * gw + i;
      const v = (g[p] * (1 - fx) + g[p + 1] * fx) * (1 - fy) + (g[p + gw] * (1 - fx) + g[p + gw + 1] * fx) * fy;
      if (v <= 0.001) continue;
      // trois paliers, tramés : le pixel monte au palier supérieur si sa part dépasse son seuil de Bayer (calé au MONDE : la trame ne
      // glisse pas quand la caméra bouge)
      const lv = Math.min(3, Math.floor(v * 3 + BAYER[(((y0 + y) & 3) << 2) | ((x0 + x) & 3)]));
      if (!lv) continue;
      const q = (y * w + x) * 4;
      out[q] = R; out[q + 1] = G; out[q + 2] = B; out[q + 3] = Math.round(255 * A[lv]);
      n++;
    }
  }
  return n;
}
