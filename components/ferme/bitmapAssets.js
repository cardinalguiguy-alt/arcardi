// Pipeline C (§9 de CLAUDE.md) — chargeur/cache pour les sprites PNG
// importés (par opposition au canevas procédural de fermeArt.js). PREMIER
// USAGE : rien n'existait avant l'hôtel de ville de test (2026-09-02).
//
// Chargement asynchrone, mis en cache par URL. Tant qu'une image n'est pas
// prête, `loadBitmap` rend `null` — les appelants doivent tolérer ce cas
// exactement comme `drawCivic` tolère déjà `img` absent (fermeArt.js n'a
// jamais eu à gérer un sprite qui n'existe pas encore : le canevas
// procédural est toujours prêt de suite). Aucune replanification de rendu
// n'est nécessaire : la boucle de jeu tourne déjà en continu
// (`requestAnimationFrame`), donc l'image apparaît d'elle-même dès la frame
// suivant son chargement.
const cache = new Map();

/* 2026-12-25 — UNE IMAGE MANQUÉE SE REDEMANDE, PARTOUT (Guillaume : « écran noir dans l'église », puis « l'église n'est même plus là de
   l'extérieur », puis « même les maisons ont disparu »). Son Wi-Fi perdait des requêtes ; une image en échec n'était jamais redemandée : le
   bâtiment restait absent jusqu'au rechargement de la page. ⚠️ Même une image DÉJÀ dans le cache du navigateur échoue ainsi : le site
   la fait revérifier à chaque visite (`max-age=0, must-revalidate`), et c'est cette question-là qui se perd. D'où `force-cache` au premier
   essai : la copie gardée revient sans toucher au réseau. Ensuite 1, 2, puis 4 secondes entre deux essais, sans jamais renoncer. */
const attendre = (ms) => new Promise((r) => setTimeout(r, ms));
export async function chercherFichier(url, essais = Infinity) {
  for (let n = 0; ; n++) {
    try {
      const r = await fetch(url, n ? undefined : { cache: "force-cache" });
      if (!r.ok) throw new Error(url + " " + r.status);
      return await r.blob();
    } catch (e) {
      if (n === 0) console.warn("image manquée, redemandée :", url);
      if (n + 1 >= essais) throw e;
      await attendre(Math.min(4000, 1000 * 2 ** n));
    }
  }
}
/* Une `Image` qui finit toujours par venir : la voie normale d'abord, `chercherFichier` si elle échoue. L'appelant lit `naturalWidth`, ou écoute `load`. */
export function imageTenace(url, rang = null) {
  const im = new Image(); let repris = false;
  im.decoding = "async"; if (rang) im.fetchPriority = rang;      // 2026-12-27 — ⚠️ avant `src` : après, le navigateur a déjà rangé la demande
  im.addEventListener("error", () => {
    if (repris) return; repris = true;
    chercherFichier(url).then((b) => { const local = URL.createObjectURL(b); im.addEventListener("load", () => URL.revokeObjectURL(local), { once: true }); im.src = local; });
  });
  im.src = url;
  return im;
}

export function loadBitmap(url) {
  let entry = cache.get(url);
  if (entry) return entry.img;
  entry = { img: null, t: Date.now() };
  cache.set(url, entry);
  if (typeof window === "undefined") return null; // rendu serveur : rien à charger
  const im = imageTenace(url);
  im.addEventListener("load", () => { entry.img = im; });
  return null;
}

/* 2026-12-25 — demandée depuis plus de `ms` et toujours pas là ? (`screenBitmapPick` demande alors la plus petite taille, bien plus légère.) */
export function bitmapTarde(url, ms) {
  const entry = cache.get(url);
  return !!entry && !entry.img && Date.now() - entry.t > ms;
}

// 2026-09-25 (phase 1) — LIRE LE CACHE SANS CHARGER. Un monument `grid:
// "screen"` a une image par cran de zoom (cinq, jusqu'à 2 Mo pour la plus
// grande) : on ne télécharge que celle du cran courant, et pendant qu'elle
// arrive on dessine avec une image DÉJÀ chargée d'un autre cran. `loadBitmap`
// en boucle sur les cinq aurait tout téléchargé à la première image.
export function peekBitmap(url) {
  const entry = cache.get(url);
  return entry ? entry.img : null;
}
