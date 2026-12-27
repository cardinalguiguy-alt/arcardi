/*
 * 2026-09-07 (retour de Guillaume sur OpenTopoMap : « je veux voir les
 * labels, noms de pays, capitales, villes, rues, frontières, numéros de
 * route ») — remplace le style raster OpenTopoMap par un style MapLibre
 * VECTORIEL écrit à la main sur les tuiles OpenMapTiles de
 * tiles.openstreetmap.us (gratuit, sans compte ni clé — le même service
 * public qu'utilise le projet OpenStreetMap Americana pour ses propres
 * panneaux routiers, voir shieldLayer.js). ⚠️ Fournisseur DIFFÉRENT
 * d'OpenFreeMap (déjà utilisé pour la ferme) : même famille de service
 * (association à but non lucratif, gratuit pour un usage non commercial à
 * faible volume), mais un point de dépendance de plus, assumé.
 *
 * ⚠️ Piège vérifié en construisant ce fichier (2026-09-07) : le champ
 * "capital" du schéma OpenMapTiles n'est pas un booléen — 2 = capitale
 * nationale, 3/4/5/6 = diverses capitales régionales/d'État selon les pays.
 * Un simple `["has","capital"]` aurait mis en gras des préfectures.
 */
export const GUESS_MAP_SOURCE_ID = "ot-omt";

const OMT_TILES_URL = "https://tiles.openstreetmap.us/vector/openmaptiles.json";
export const GUESS_MAP_GLYPHS_URL = "https://tiles.openstreetmap.us/fonts/{fontstack}/{range}.pbf";
export const GUESS_MAP_SPRITE_URL = "/ousthat/shields/sprite";

export const GUESS_MAP_ATTRIBUTION = 'Données : © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> contributeurs · Tuiles : <a href="https://openstreetmap.us/our-work/tileservice/" target="_blank" rel="noopener">OpenStreetMap US</a> · Panneaux : <a href="https://americanamap.org" target="_blank" rel="noopener">OpenStreetMap Americana</a> (CC0)';

// Nom affiché = la langue DU JEU si connue, sinon la forme latine que le pays
// lui-même utilise (évite le cyrillique/CJK/arabe injouable sans les polices
// dédiées — voir shieldLayer.js), sinon le nom natif brut.
// 2026-12-27 : c'était toujours name:fr, même jeu en anglais. En français,
// l'anglais reste le premier repli ; en anglais, le français n'en est PAS un
// (une rue sans name:en montrerait sa traduction française plutôt que son nom).
export function labelText(lang) {
  const names = lang === "en" ? ["name:en"] : ["name:fr", "name:en"];
  return ["coalesce", ...[...names, "name:latin", "name"].map((field) => ["get", field])];
}

// Un changement de langue en cours de partie réécrit les seules couches de
// noms : recharger tout le style effacerait les lignes de la révélation et les
// panneaux déjà dessinés. Les couches se reconnaissent à leur `coalesce` (les
// panneaux routiers sont en `format`), sans liste à tenir à la main.
export function applyLabelLanguage(map, lang) {
  for (const layer of map.getStyle()?.layers || []) {
    if (layer.layout?.["text-field"]?.[0] === "coalesce") map.setLayoutProperty(layer.id, "text-field", labelText(lang));
  }
}

// 2026-12-22 (audit, W-01) — LE RÉSEAU COMPLET, DU SENTIER À L'AUTOROUTE. La carte
// ne dessinait que motorway → tertiary : Lyon était vide au zoom 15 alors que
// l'aide dit « Zoomez jusqu'au carrefour ». Tout était déjà dans les tuiles
// téléchargées (lu dans de vraies tuiles : 261 rues « minor » et 125 « service »
// dans la seule tuile z14 du centre de Lyon) ; rien de plus ne transite.
//
// Rangé du plus PETIT au plus GRAND calibre : MapLibre peint dans l'ordre du
// tableau, donc une avenue passe par-dessus la ruelle qui la rejoint.
// ⚠️ Tous les CONTOURS d'abord, tous les REMPLISSAGES ensuite (voir roadLayers) :
// contour et remplissage alternés classe par classe, comme avant, barraient
// chaque croisement d'un trait — c'est-à-dire exactement là où on pose son point.
//
// `from` = premier zoom affiché : celui des tuiles pour les grandes classes
// (inchangé), et pour les petites celui où elles deviennent utiles sans noircir
// une vue de ville. `casing`/`fill` = largeur en px à `from`, au zoom 16 et au
// zoom 19. Les deux premières valeurs des cinq grandes classes n'ont pas bougé :
// aux petits zooms, la carte est celle d'avant. ⚠️ Le troisième palier manquait :
// figées à 16, les avenues restaient à 6 px au zoom 19, entre des immeubles à
// l'échelle — un fil, pas une rue.
const ROADS = [
  { cls: "service", from: 14, casing: [0.8, 4, 14], fill: [0.4, 2.8, 12], casingColor: "#cdc2aa", fillColor: "#ffffff" },
  { cls: "minor", from: 12.5, casing: [0.5, 6, 24], fill: [0.2, 4.6, 21], casingColor: "#bfb296", fillColor: "#ffffff" },
  { cls: "tertiary", from: 11, casing: [0.9, 6, 28], fill: [0.5, 4.2, 24.5], casingColor: "#c9c2ab", fillColor: "#ffffff" },
  { cls: "secondary", from: 9, casing: [0.9, 6, 30], fill: [0.5, 4.2, 26], casingColor: "#c9b98a", fillColor: "#fdf3c8" },
  { cls: "primary", from: 7, casing: [0.9, 6, 32], fill: [0.5, 4.2, 28], casingColor: "#d9a94f", fillColor: "#f7d98a" },
  { cls: "trunk", from: 4, casing: [0.9, 6, 32], fill: [0.5, 4.2, 28], casingColor: "#c98a4a", fillColor: "#f0bd77" },
  { cls: "motorway", from: 3, casing: [1.4, 9, 36], fill: [0.9, 6.5, 31], casingColor: "#c0703f", fillColor: "#e8a26a" },
];
export const MINOR_ROAD_CLASSES = ["minor", "service", "track", "path"];

const roadWidth = (from, [start, mid, end]) => ["interpolate", ["linear"], ["zoom"], from, start, 16, mid, 19, end];

function roadLayer(kind, road) {
  const isCasing = kind === "casing";
  return {
    id: `ot-road-${kind}-${road.cls}`,
    type: "line",
    source: GUESS_MAP_SOURCE_ID,
    "source-layer": "transportation",
    minzoom: road.from,
    filter: ["==", ["get", "class"], road.cls],
    layout: { "line-cap": "round", "line-join": "round" },
    paint: {
      "line-color": isCasing ? road.casingColor : road.fillColor,
      "line-width": roadWidth(road.from, isCasing ? road.casing : road.fill),
    },
  };
}

// ⚠️ Lu dans les tuiles, pas supposé : une RUE PIÉTONNE (rue de la République,
// passage des Imprimeurs…) est rangée dans la classe `path`, sous-classe
// `pedestrian` — avec les escaliers et les trottoirs. Dessinée comme un sentier,
// elle disparaissait des centres-villes ; elle a donc son propre ruban, et ses
// places (les mêmes données, en polygones) leur propre aplat. Les autres chemins
// restent un fin pointillé. Les couloirs de métro (`brunnel: tunnel`) sont exclus :
// personne n'y pose de point et ils brouillent la surface.
const GREEN_SUBCLASSES = ["park", "garden", "recreation_ground", "golf_course", "village_green", "allotments", "grass", "flowerbed"];
const IS_PATH = ["==", ["get", "class"], "path"];
const IS_PEDESTRIAN = ["==", ["get", "subclass"], "pedestrian"];
const IS_LINE = ["==", ["geometry-type"], "LineString"];
const IS_POLYGON = ["==", ["geometry-type"], "Polygon"];
const NOT_TUNNEL = ["!=", ["get", "brunnel"], "tunnel"];

export function buildGuessMapStyle(shieldLayer, lang = "fr") {
  const names = labelText(lang);
  return {
    version: 8,
    glyphs: GUESS_MAP_GLYPHS_URL,
    sprite: GUESS_MAP_SPRITE_URL,
    sources: {
      [GUESS_MAP_SOURCE_ID]: {
        type: "vector",
        url: OMT_TILES_URL,
        attribution: GUESS_MAP_ATTRIBUTION,
      },
    },
    layers: [
      { id: "ot-bg", type: "background", paint: { "background-color": "#f4f1e9" } },
      {
        id: "ot-landcover-wood",
        type: "fill",
        source: GUESS_MAP_SOURCE_ID,
        "source-layer": "landcover",
        filter: ["==", ["get", "class"], "wood"],
        paint: { "fill-color": "#d7e4c8", "fill-opacity": 0.7 },
      },
      {
        id: "ot-landcover-ice",
        type: "fill",
        source: GUESS_MAP_SOURCE_ID,
        "source-layer": "landcover",
        filter: ["==", ["get", "class"], "ice"],
        paint: { "fill-color": "#f7fbff" },
      },
      // Parcs, jardins et pelouses. ⚠️ Ils sont dans `landcover` (class grass) et
      // PAS dans la couche `park`, qui porte les aires protégées : à Lyon, son
      // unique polygone est le « Site historique » de l'UNESCO, la moitié de la
      // ville — peinte en vert, la carte mentait. À partir du zoom 11 : plus loin,
      // la même classe porte les prairies de toute une région, et la carte
      // d'ensemble doit rester celle d'avant.
      {
        id: "ot-green",
        type: "fill",
        source: GUESS_MAP_SOURCE_ID,
        "source-layer": "landcover",
        minzoom: 11,
        filter: ["all", ["==", ["get", "class"], "grass"], ["in", ["get", "subclass"], ["literal", GREEN_SUBCLASSES]]],
        paint: {
          "fill-color": ["match", ["get", "subclass"], ["grass", "flowerbed"], "#dde8cc", "#cfe3b9"],
          "fill-opacity": ["interpolate", ["linear"], ["zoom"], 11, 0, 12.5, 0.9],
        },
      },
      {
        id: "ot-water",
        type: "fill",
        source: GUESS_MAP_SOURCE_ID,
        "source-layer": "water",
        paint: { "fill-color": "#a9cfe6" },
      },
      {
        id: "ot-waterway",
        type: "line",
        source: GUESS_MAP_SOURCE_ID,
        "source-layer": "waterway",
        paint: { "line-color": "#a9cfe6", "line-width": ["interpolate", ["linear"], ["zoom"], 8, 0.6, 14, 2] },
      },
      // Bâtiments : à l'échelle, ils disent la forme du pâté de maisons et donc
      // lequel des quatre coins d'un carrefour on regarde. Fondu d'entrée :
      // absents des tuiles avant le zoom 14, ils surgiraient d'un bloc.
      {
        id: "ot-building",
        type: "fill",
        source: GUESS_MAP_SOURCE_ID,
        "source-layer": "building",
        minzoom: 14,
        paint: {
          "fill-color": "#e4dccd",
          "fill-outline-color": "#cfc4b0",
          "fill-opacity": ["interpolate", ["linear"], ["zoom"], 14, 0, 15, 0.9],
        },
      },
      // Places et esplanades piétonnes (polygones de la classe `path`).
      {
        id: "ot-pedestrian-area",
        type: "fill",
        source: GUESS_MAP_SOURCE_ID,
        "source-layer": "transportation",
        minzoom: 14,
        filter: ["all", IS_POLYGON, IS_PATH, IS_PEDESTRIAN, NOT_TUNNEL],
        paint: { "fill-color": "#fbf7ee", "fill-opacity": ["interpolate", ["linear"], ["zoom"], 14, 0, 15, 1] },
      },
      {
        id: "ot-road-path",
        type: "line",
        source: GUESS_MAP_SOURCE_ID,
        "source-layer": "transportation",
        minzoom: 15,
        filter: ["all", IS_LINE, IS_PATH, ["!", IS_PEDESTRIAN], NOT_TUNNEL],
        layout: { "line-cap": "butt", "line-join": "round" },
        paint: {
          "line-color": "#b39d78",
          "line-width": ["interpolate", ["linear"], ["zoom"], 15, 0.7, 19, 2.4],
          "line-dasharray": [2, 1.4],
        },
      },
      // Pistes de campagne : en Australie ou en Mongolie, c'est LA route du
      // panorama — d'où un trait dès le zoom 13, avant les rues de service.
      {
        id: "ot-road-track",
        type: "line",
        source: GUESS_MAP_SOURCE_ID,
        "source-layer": "transportation",
        minzoom: 13,
        filter: ["==", ["get", "class"], "track"],
        layout: { "line-cap": "butt", "line-join": "round" },
        paint: {
          "line-color": "#a98f63",
          "line-width": ["interpolate", ["linear"], ["zoom"], 13, 0.7, 16, 1.8, 19, 5],
          "line-dasharray": [4, 1.6],
        },
      },
      {
        id: "ot-road-casing-pedestrian",
        type: "line",
        source: GUESS_MAP_SOURCE_ID,
        "source-layer": "transportation",
        minzoom: 14,
        filter: ["all", IS_LINE, IS_PATH, IS_PEDESTRIAN, NOT_TUNNEL],
        layout: { "line-cap": "round", "line-join": "round" },
        paint: { "line-color": "#c6ba9f", "line-width": roadWidth(14, [0.8, 4.6, 17]) },
      },
      ...ROADS.map((road) => roadLayer("casing", road)),
      {
        id: "ot-road-fill-pedestrian",
        type: "line",
        source: GUESS_MAP_SOURCE_ID,
        "source-layer": "transportation",
        minzoom: 14,
        filter: ["all", IS_LINE, IS_PATH, IS_PEDESTRIAN, NOT_TUNNEL],
        layout: { "line-cap": "round", "line-join": "round" },
        paint: { "line-color": "#fbf7ee", "line-width": roadWidth(14, [0.4, 3.4, 14.5]) },
      },
      ...ROADS.map((road) => roadLayer("fill", road)),
      {
        id: "ot-boundary-state",
        type: "line",
        source: GUESS_MAP_SOURCE_ID,
        "source-layer": "boundary",
        minzoom: 4,
        filter: ["==", ["get", "admin_level"], 4],
        paint: { "line-color": "#b9ab8c", "line-width": 0.7, "line-dasharray": [2, 2] },
      },
      {
        id: "ot-boundary-country",
        type: "line",
        source: GUESS_MAP_SOURCE_ID,
        "source-layer": "boundary",
        filter: ["==", ["get", "admin_level"], 2],
        layout: { "line-join": "round" },
        paint: {
          "line-color": "#8a6d4f",
          "line-width": ["interpolate", ["linear"], ["zoom"], 0, 0.6, 6, 1.4, 12, 2.4],
          "line-dasharray": ["step", ["zoom"], ["literal", [1]], 3, ["literal", [4, 2]]],
        },
      },
      // Noms des petites rues : SOUS ceux des grandes dans ce tableau, donc
      // placés après eux par MapLibre (qui sert les couches du haut d'abord) —
      // quand la place manque, c'est la ruelle qui se tait.
      {
        id: "ot-road-name-minor",
        type: "symbol",
        source: GUESS_MAP_SOURCE_ID,
        "source-layer": "transportation_name",
        minzoom: 14.5,
        filter: ["all", ["!", ["has", "route_1_ref"]], IS_LINE, ["in", ["get", "class"], ["literal", MINOR_ROAD_CLASSES]]],
        layout: {
          "text-field": names,
          "text-font": ["Noto Sans Regular"],
          "text-size": ["interpolate", ["linear"], ["zoom"], 14.5, 12, 17, 13, 19, 15],
          "symbol-placement": "line",
          "text-pitch-alignment": "viewport",
          "text-rotation-alignment": "map",
        },
        paint: { "text-color": "#6b5c46", "text-halo-color": "#fbf8f1", "text-halo-width": 1.3 },
      },
      {
        id: "ot-road-name",
        type: "symbol",
        source: GUESS_MAP_SOURCE_ID,
        "source-layer": "transportation_name",
        minzoom: 11,
        filter: ["all", ["!", ["has", "route_1_ref"]], ["in", ["get", "class"], ["literal", ["motorway", "trunk", "primary", "secondary", "tertiary"]]]],
        layout: {
          "text-field": names,
          "text-font": ["Noto Sans Regular"],
          "text-size": ["interpolate", ["linear"], ["zoom"], 16, 12, 19, 15],
          "symbol-placement": "line",
          "text-pitch-alignment": "viewport",
          "text-rotation-alignment": "map",
        },
        paint: { "text-color": "#5b4c36", "text-halo-color": "#f4f1e9", "text-halo-width": 1.2 },
      },
      // Noms des parcs : des points de la couche `poi` (les polygones de
      // `landcover` n'ont pas de nom). `rank` classe par importance dans chaque
      // secteur : d'abord les grands, tous à partir du zoom 16.
      {
        id: "ot-park-name",
        type: "symbol",
        source: GUESS_MAP_SOURCE_ID,
        "source-layer": "poi",
        minzoom: 14,
        filter: ["all", ["==", ["get", "class"], "park"], ["has", "name"], ["<=", ["get", "rank"], ["step", ["zoom"], 7, 15, 12, 16, 100]]],
        layout: {
          "text-field": names,
          "text-font": ["Noto Sans Regular"],
          "text-size": ["interpolate", ["linear"], ["zoom"], 14, 12, 18, 14],
          "text-max-width": 8,
        },
        paint: { "text-color": "#3f6b3a", "text-halo-color": "#f4f1e9", "text-halo-width": 1.3 },
      },
      // Numéros de route : au-dessus du ruban de la route et de son nom,
      // sous les libellés de lieux.
      shieldLayer,
      {
        id: "ot-place-town",
        type: "symbol",
        source: GUESS_MAP_SOURCE_ID,
        "source-layer": "place",
        minzoom: 8,
        filter: ["in", ["get", "class"], ["literal", ["town", "village"]]],
        layout: {
          "text-field": names,
          "text-font": ["Noto Sans Regular"],
          "text-size": ["interpolate", ["linear"], ["zoom"], 8, 12, 14, 14],
        },
        paint: { "text-color": "#3a2f21", "text-halo-color": "#f4f1e9", "text-halo-width": 1.3 },
      },
      {
        id: "ot-place-city",
        type: "symbol",
        source: GUESS_MAP_SOURCE_ID,
        "source-layer": "place",
        minzoom: 3,
        filter: ["all", ["==", ["get", "class"], "city"], ["any", ["!", ["has", "capital"]], [">", ["get", "capital"], 2]]],
        layout: {
          "text-field": names,
          "text-font": ["Noto Sans Bold"],
          "text-size": ["interpolate", ["linear"], ["zoom"], 3, 12, 8, 13, 14, 16],
        },
        paint: { "text-color": "#2c2416", "text-halo-color": "#f4f1e9", "text-halo-width": 1.4 },
      },
      // Capitale nationale (capital=2) : point plein + libellé toujours en
      // gras, visible dès le zoom monde — c'est l'info que Guillaume a
      // nommée explicitement.
      {
        id: "ot-place-capital-dot",
        type: "circle",
        source: GUESS_MAP_SOURCE_ID,
        "source-layer": "place",
        filter: ["all", ["==", ["get", "class"], "city"], ["==", ["get", "capital"], 2]],
        paint: { "circle-radius": 3.5, "circle-color": "#8a2f1f", "circle-stroke-color": "#f4f1e9", "circle-stroke-width": 1.2 },
      },
      {
        id: "ot-place-capital",
        type: "symbol",
        source: GUESS_MAP_SOURCE_ID,
        "source-layer": "place",
        filter: ["all", ["==", ["get", "class"], "city"], ["==", ["get", "capital"], 2]],
        layout: {
          "text-field": names,
          "text-font": ["Noto Sans Bold"],
          "text-size": ["interpolate", ["linear"], ["zoom"], 1, 12, 6, 14, 14, 17],
          "text-offset": [0, 0.9],
          "text-anchor": "top",
        },
        paint: { "text-color": "#5c1c10", "text-halo-color": "#f4f1e9", "text-halo-width": 1.5 },
      },
      {
        id: "ot-place-country",
        type: "symbol",
        source: GUESS_MAP_SOURCE_ID,
        "source-layer": "place",
        maxzoom: 7,
        filter: ["==", ["get", "class"], "country"],
        layout: {
          "text-field": names,
          "text-font": ["Noto Sans Bold"],
          "text-transform": "uppercase",
          "text-letter-spacing": 0.08,
          "text-size": ["interpolate", ["linear"], ["zoom"], 0, 12, 3, 13, 6, 16],
        },
        paint: { "text-color": "#3a2f21", "text-halo-color": "#f4f1e9", "text-halo-width": 1.4 },
      },
    ],
  };
}
