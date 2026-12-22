/* =============================================================================
   verify-vallee.mjs — ON CIRCULE VRAIMENT DANS VALLEY TOWN ? (zip 426)
   -----------------------------------------------------------------------------
   ⚠️ CE BANC N'EXISTAIT PAS. Le contexte du 425 affirmait qu'il tournait avec
   74 contrôles ; il n'y avait pas de fichier. C'est exactement le défaut que
   CLAUDE.md décrit lui-même (« un stub qui retombe sur une valeur raisonnable
   ment mieux qu'un stub qui plante ») appliqué à un OUTIL : un banc imaginaire
   rassure sans rien vérifier, et fait passer pour testé ce qui ne l'est pas.

   Ce qu'il contrôle, et pourquoi ces contrôles-là :

   1. LA CIRCULATION, par parcours réel depuis la descente du train. Il applique
      la MÊME règle que le jeu — obstacles + « pas plus de TOWN_STEP_MAX de
      dénivelé d'un pas » — et rien d'autre : le saut ne sert qu'à DESCENDRE, il
      ne peut donc pas rendre accessible ce que la marche n'atteint pas.
   2. LES MURS INVISIBLES : toute case bloquante doit être expliquée par quelque
      chose que le rendu dessine. C'est le contrôle que le 425 réclame
      explicitement, après ses six cents haies invisibles.
   3. LE TRIBUNAL, dedans : chaque pièce atteignable par sa porte, chaque
      escalier apparié, chaque cellule ouverte par sa grille.

   ⚠️ IL IMPORTE LE VRAI MOTEUR. Les autres bancs lisent le texte source ; ici
   ça n'aurait aucun sens — on veut le monde tel qu'il sort du générateur. Les
   deux fichiers sont recopiés dans un dossier temporaire avec l'extension
   ajoutée à l'import (Node ESM refuse « ./fermeConstants » sans « .js »), ce
   qui évite de toucher au code du jeu pour faire plaisir à un outil.

   Usage : node tools/verify-vallee.mjs
   ========================================================================== */
import fs from "fs";
import os from "os";
import path from "path";
import { fileURLToPath, pathToFileURL } from "url";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const SRC = path.join(ROOT, "components", "ferme");
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "vallee-"));
/* ⚠️⚠️ ZIP 440 — LES DÉPENDANCES SE SUIVENT, ELLES NE SE NOMMENT PLUS. Ce banc
   recopiait les DEUX fichiers qu'il connaissait ; le jour où `fermeConstants.js`
   a importé `planche.js` (les tailles de sprite, dont la portée d'un pont se
   déduit), il a jeté un `ERR_MODULE_NOT_FOUND` pour un fichier dont il n'a rien
   à savoir. `tools/lib-canvas.mjs` avait déjà rencontré exactement ça au 439 et
   l'avait réglé de cette façon-là ; ce banc-ci n'en avait pas profité parce
   qu'il ne passe pas par `loadFerme` (il n'a pas besoin de faux canevas). On
   recopie donc de proche en proche, comme là-bas. */
const copied = new Set();
const copy = (n) => {
  if (copied.has(n)) return;
  copied.add(n);
  const src = fs.readFileSync(path.join(SRC, n + ".js"), "utf8");
  fs.writeFileSync(path.join(tmp, n + ".js"), src.replace(/from "\.\/([A-Za-z0-9_]+)"/g, 'from "./$1.js"'));
  for (const m of src.matchAll(/from "\.\/([A-Za-z0-9_]+)"/g)) copy(m[1]);
};
copy("fermeEngine");

const C = await import(pathToFileURL(path.join(tmp, "fermeConstants.js")).href);
const E = await import(pathToFileURL(path.join(tmp, "fermeEngine.js")).href);
const PT = await import(pathToFileURL(path.join(tmp, "patin.js")).href);   // 2026-11-12 : les suppléments du matériel, lus et non recopiés

let fails = 0, total = 0;
const ok = (n, c, x) => { total++; console.log(`${c ? "  OK  " : "ÉCHEC "} ${n}${x ? "  —  " + x : ""}`); if (!c) fails++; };
const section = (t) => console.log(`\n=== ${t} ===\n`);

/* ═══════════════════════════════════════════════════════════════════════════
   VALLEY TOWN
   ═══════════════════════════════════════════════════════════════════════════ */
section("Valley Town — la carte sort-elle complète ?");
const tw = E.generateTownWorld();
const W = tw.w, H = tw.h, idx = (x, y) => y * W + x;
ok("dimensions", W === C.TOWN_MAP_W && H === C.TOWN_MAP_H, `${W}×${H}`);
for (const k of ["ground", "objects", "elev", "solid", "props", "hedge"]) {
  ok(`le monde porte « ${k} »`, tw[k] !== undefined && (tw[k].length !== undefined || typeof tw[k] === "object"));
}
ok("les tableaux font tous W×H", [tw.ground.length, tw.objects.length, tw.elev.length, tw.solid.length, tw.hedge.length].every(l => l === W * H));

/* ---------------------------------------------------------------------------
   LE PARCOURS. Même règle que canStandTown : quatre points de la boîte du
   personnage, obstacles ET dénivelé. On raisonne en CASES (le joueur occupe
   ~0,6 case de large) : une case est praticable si elle-même est libre, et on
   ne passe d'une case à l'autre que si le dénivelé tient sous TOWN_STEP_MAX.
   --------------------------------------------------------------------------- */
const railBlocked = (x, y) => x <= C.TOWN_RAIL_X + 1 && !(y >= C.TOWN_PLATFORM.y && y < C.TOWN_PLATFORM.y + C.TOWN_PLATFORM.h);
function walkable(x, y) {
  if (x < 0 || y < 0 || x >= W || y >= H) return false;
  if (railBlocked(x, y)) return false;
  const i = idx(x, y);
  /* ⚠️⚠️ HORS-ZIP 2026-09-02 — LA VÉGÉTATION BASSE SE TRAVERSE, ET CE BANC DOIT
     LE SAVOIR AVANT TOUT LE MONDE. `soft` est dérivée par le générateur (voir
     sa passe finale) ; `blockedTown` (le jeu) et `townNav` (le moteur) la lisent
     tous les deux. Un banc qui garderait l'ancienne règle mesurerait un autre
     programme (§10) : il l'a d'ailleurs fait pendant dix minutes ce jour-là — le
     pathfinder du moteur traversait une touffe d'herbe de la rive que ce banc
     refusait, et il rendait « bloqué en (137.2,154.1) » sur quatre trajets,
     c'est-à-dire un diagnostic entièrement faux sur du code juste. */
  if (tw.solid[i] && !(tw.soft && tw.soft[i])) return false;
  if (tw.ground[i] === C.G_WATER) return false;
  const o = tw.objects[i];
  return !(o === C.O_TREE || o === C.O_TREE2 || o === C.O_STUMP);
}
const seen = new Uint8Array(W * H);
/* 2026-09-27 (nuit) — SOUS LE GRAND ESCALIER, UNE CASE A DEUX SOLS (la chaussée,
   la marche) : le parcours visite des (case, niveau), sinon avoir longé le pont
   par la chaussée « fermerait » les marches qui l'enjambent. `seenDeck` retient
   le niveau du tablier ; `seen` reste la réponse par case. */
const seenDeck = new Uint8Array(W * H);
{
  const sx = Math.round(C.TOWN_SPAWN.x), sy = Math.round(C.TOWN_SPAWN.y);
  ok("la case d'arrivée du train est libre", walkable(sx, sy), `(${sx},${sy})`);
  const q = [[sx, sy, 0]]; seen[idx(sx, sy)] = 1;
  while (q.length) {
    const [x, y, deckLv] = q.pop();
    const e0 = deckLv ? tw.deck[idx(x, y)] : tw.elev[idx(x, y)];
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = x + dx, ny = y + dy;
      if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue;
      if (!walkable(nx, ny)) continue;
      const j = idx(nx, ny);
      // falaise : on ne grimpe pas (au niveau du sol, puis, s'il existe, du tablier)
      if (!seen[j] && Math.abs(tw.elev[j] - e0) <= C.TOWN_STEP_MAX) { seen[j] = 1; q.push([nx, ny, 0]); }
      if (tw.deck && tw.deck[j] >= 0 && !seenDeck[j] && Math.abs(tw.deck[j] - e0) <= C.TOWN_STEP_MAX) { seenDeck[j] = 1; seen[j] = 1; q.push([nx, ny, 1]); }
    }
  }
}
const reach = (x, y) => x >= 0 && y >= 0 && x < W && y < H && !!seen[idx(x, y)];

section("Valley Town — circulation");
let freeTiles = 0, reached = 0;
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (walkable(x, y)) { freeTiles++; if (seen[idx(x, y)]) reached++; }
const pct = (100 * reached / freeTiles);
// ⚠️ PAS 100 % ATTENDUS, ET C'EST NORMAL : l'intérieur des jardins clos et des
// enclos n'a qu'une entrée, mais surtout les rebords de la terrasse laissent des
// poches qu'on n'atteint QUE par le saut (qui ne descend que). Un seuil trop
// strict rendrait le banc inutilisable ; trop lâche, il ne verrait plus une
// ville coupée en deux.
ok("au moins 92 % des cases libres sont atteignables à pied", pct >= 92, `${pct.toFixed(1)} % (${reached}/${freeTiles})`);

// Les rues : une avenue coupée est le pire défaut possible.
// PHASE 7 (2026-09-27) : une rue est un tracé de `TOWN_ROADS` ; on lit SES cases
// (celles que le générateur a pavées), plus des rangées ou des colonnes entières.
for (const r of C.TOWN_ROADS) {
  let bad = 0, tot = 0; const lost = [];
  for (const [x, y] of C.townRoadCells(r)) {
    if (x < 0 || y < 0 || x >= W || y >= H) continue;
    const i = idx(x, y);
    // la RUE : ses cases pavées en rue (une case de place ou de parvis où elle
    // débouche appartient à la place, avec son mobilier)
    if (tw.ground[i] === C.G_PATH) { tot++; if (!seen[i]) { bad++; if (lost.length < 8) lost.push(`(${x},${y})`); } }
  }
  ok(`rue « ${r.id} » entièrement atteignable`, tot > 0 && bad === 0, `${tot} cases pavées, ${bad} isolées ${lost.join(" ")}`);
}
const ROAD_CELL = new Uint8Array(W * H);
for (const r of C.TOWN_ROADS) for (const [x, y] of C.townRoadCells(r)) if (x >= 0 && y >= 0 && x < W && y < H) ROAD_CELL[idx(x, y)] = 1;
const ALL_HOUSES = C.townAllHouses();

// Les portes de maison : chacune doit s'atteindre (c'est là qu'on dort).
{
  let bad = [];
  for (let hi = 0; hi < ALL_HOUSES.length; hi++) {
    const h = ALL_HOUSES[hi];
    const dx = h.x + 2, dy = h.y + C.TOWN_HOUSE_H;
    if (!reach(dx, dy) && !reach(dx + 1, dy)) bad.push(`#${hi}(${h.x},${h.y})`);
  }
  ok(`les ${ALL_HOUSES.length} portes de maison sont accessibles (${C.TOWN_HOUSES.length} parcelles + ${C.TOWN_TOWNHOUSES.length} maisons de ville)`, bad.length === 0, bad.join(" "));
  /* 2026-09-26 (phase 6a) — la maison hantée n'a pas de propriétaire, mais on
     doit pouvoir aller jusqu'à sa porte : son allée envahie traverse le bois. */
  const R = C.TOWN_RUIN, rx = R.x + 2, ry = R.y + C.TOWN_HOUSE_H;
  ok("la porte de la maison hantée est accessible", reach(rx, ry) || reach(rx + 1, ry), `(${rx},${ry})`);
}
/* 2026-09-26 (phase 6a) — LES MAISONS PEINTES. La collision d'une parcelle vient
   de sa LARGEUR, jamais du modèle choisi avec R, sinon changer de façade ferait
   passer à travers un mur (ou buter sur du vide). Et l'emprise doit être
   exactement ce que le générateur a posé.
   ⚠️ 2026-09-27 — chaque maison à l'échelle de SA porte : N1 et N2 n'ont plus la
   même emprise (2..6 et 1..6). La largeur prend la RÉUNION (`townHouseSizeFoot`) :
   aucun mur ne peut donc déborder de l'emprise de sa largeur (par construction,
   rien à contrôler). Ce qui peut casser, c'est l'inverse — un modèle plus étroit
   que la réunion, à côté duquel on buterait sur de l'air : chacun doit couvrir
   au moins 30 % de chaque case de l'emprise de sa largeur. (Falsifié le jour de
   son écriture : le mur de N1 rétréci de 60 px à gauche → « n1 case 1 (1 %) ».) */
{
  const cover = (sp, c) => Math.max(0, Math.min(sp.R, c + 1) - Math.max(sp.L, c));
  for (const size of C.TOWN_HOUSE_SIZES) {
    const sf = C.townHouseSizeFoot(size), models = C.townHouseModelsOf(size);
    const own = models.map(k => { const f = C.townHouseModelFoot(C.TOWN_HOUSE_MODELS[k]); return `${k} ${f.dx}..${f.dx + f.w - 1}`; });
    const thin = [];
    for (const k of models) {
      const sp = C.townHouseWallSpan(C.TOWN_HOUSE_MODELS[k]);
      for (let c = sf.dx; c < sf.dx + sf.w; c++) if (cover(sp, c) < 0.3) thin.push(`${k} case ${c} (${Math.round(cover(sp, c) * 100)} %)`);
    }
    ok(`largeur « ${size} » : emprise ${sf.dx}..${sf.dx + sf.w - 1}, chaque modèle en couvre ≥ 30 % de chaque case`, models.length > 0 && thin.length === 0,
       `${own.join(" · ")} ; ${thin.join(" · ") || `${models.length * sf.w} cases lues`}`);
  }
  /* 2026-09-27 (phase 6b) — LES COMMERCES PEINTS. Le rectangle reste le LIEU ;
     ce qui bloque est le MUR à l'échelle de la porte (`townShopFoot`). Deux
     choses à tenir : le mur ne sort pas du rectangle de plus d'une demi-case
     (au-delà, rien ne le rendrait plein — on traverserait un mur peint), et la
     carte bloque exactement ses colonnes, pas une de plus (pas de mur invisible
     sur le pavé libéré). Falsifiés le jour de leur écriture, chacun sur SON
     défaut : la porte de la Maison Garfield déplacée de 100 px dans l'image →
     « mur 120.39..125.92 » ; la passe finale du générateur coupée → « (127,12)
     plein (128,12) plein… ». ⚠️ Le second ne voit pas le premier défaut : le
     banc et le générateur lisent la même emprise — il tient le GÉNÉRATEUR. */
  for (const [mk, m] of Object.entries(C.TOWN_SHOP_MODELS)) {
    const b = C.townShopSite(m), sp = C.townShopWallSpan(m), f = C.townShopFoot(m);
    ok(`commerce « ${mk} » : son mur peint tient dans son rectangle`, sp.L >= b.x - 0.5 && sp.R <= b.x + b.w + 0.5,
       `mur ${sp.L.toFixed(2)}..${sp.R.toFixed(2)}, rectangle ${b.x}..${b.x + b.w}`);
    const wrong = [];
    for (let y = b.y; y < b.y + b.h; y++) for (let x = b.x; x < b.x + b.w; x++) {
      const want = x >= f.x && x < f.x + f.w;
      if (!!tw.solid[idx(x, y)] !== want) wrong.push(`(${x},${y}) ${want ? "libre" : "plein"}`);
    }
    ok(`commerce « ${mk} » : la carte bloque ses ${f.w} colonnes de mur et libère les ${b.w - f.w} autres`, wrong.length === 0,
       wrong.slice(0, 6).join(" ") || `${b.w * b.h} cases lues`);
  }
  /* 2026-09-27 — LES ÉTAPES DE LA MAISON GARFIELD (`C.garfieldStage`) : neutre
     sans Carla ; deux jours de travaux depuis `sinceDay` ; puis ouverte ses jours
     de service, fermée les autres ; aboutie d'emblée pour une résidente d'avant
     (sans `sinceDay`). Et chaque étape a son image, au même cadre. Falsifié le
     jour de son écriture : `<` changé en `<=` dans `garfieldStage` → « travaux travaux travaux… ». */
  {
    const ro = C.VISITOR_ROSTER.find(r => r.rid === C.CARLA_RID);
    const sd = (d) => E.isShopDay(ro, d);
    const got = [], want = [];
    for (let d = 10; d < 20; d++) {
      got.push(C.garfieldStage(true, 10, d, sd));
      want.push(d < 10 + C.CARLA_SHOP_WORKS_DAYS ? "travaux" : sd(d) ? "ouverte" : "fermee");
    }
    const old = C.garfieldStage(true, undefined, 12, sd);
    ok("Maison Garfield : neutre sans Carla, deux jours de travaux, puis ouverte ou fermée selon son jour de service",
       C.garfieldStage(false, 10, 11, sd) === "neutre" && got.join() === want.join() && old !== "travaux" && C.CARLA_SHOP_WORKS_DAYS === 2,
       got.join(" "));
    const firstOpen = got.indexOf("ouverte");
    ok("Maison Garfield : « ouverture dans N jours » tombe sur le premier jour ouvert", C.garfieldDaysToOpen(10, 10, sd) === firstOpen,
       `${C.garfieldDaysToOpen(10, 10, sd)} contre ${firstOpen}`);
    const G = C.TOWN_SHOP_MODELS.garfield, vks = ["simple", "fermee", "neutre", "travaux"];
    ok("Maison Garfield : chaque étape a son image, au même cadre", vks.every(v => G.variants[v] && C.TOWN_BITMAPS[C.townPaintedBitmapKey("garfield", v)]
       && G.variants[v].crop.join() === G.variants.simple.crop.join()), vks.map(v => `${v} ${G.variants[v] ? G.variants[v].src : "—"}`).join(" · "));
  }
  let bad = [], cells = 0;
  for (const h of [...ALL_HOUSES, C.TOWN_RUIN]) {
    const f = C.townHouseFoot(h);
    for (let y = f.y; y < f.y + f.h; y++) for (let x = f.x; x < f.x + f.w; x++) { cells++; if (!tw.solid[idx(x, y)]) bad.push(`(${x},${y})`); }
    // la porte (x+3) tombe DANS l'emprise, sinon l'image n'est pas calée sur l'allée
    if (!(h.x + C.TOWN_HOUSE_W / 2 > f.x && h.x + C.TOWN_HOUSE_W / 2 < f.x + f.w)) bad.push(`porte hors emprise (${h.x},${h.y})`);
  }
  ok("chaque emprise de maison peinte est solide sur la carte", bad.length === 0, `${cells} cases lues ; ${bad.slice(0, 8).join(" ")}`);
  const sizes = {}, looks = {};
  for (const h of ALL_HOUSES) {
    sizes[C.townHouseSize(h)] = (sizes[C.townHouseSize(h)] || 0) + 1;
    const l = C.townHouseLook(h, 0), k = `${l.model}/${l.variant}`;
    looks[k] = (looks[k] || 0) + 1;
    if (!C.TOWN_BITMAPS[C.townHouseBitmapKey(l.model, l.variant)]) bad.push(`image absente ${k}`);
  }
  ok("chaque parcelle a une image pour sa largeur et son quartier", bad.length === 0,
     `${Object.entries(sizes).map(([k, v]) => `${v} ${k}`).join(", ")} · ${Object.entries(looks).map(([k, v]) => `${v}× ${k}`).join(", ")}`);
}
// Les repères que le joueur DOIT pouvoir atteindre.
const spots = [
  ["le parvis du tribunal", C.TOWN_COURT.x + Math.floor(C.TOWN_COURT.w / 2), C.TOWN_COURT.y + C.TOWN_COURT.h + 1],
  ["le parvis de la mairie", C.TOWN_HALL.x + Math.floor(C.TOWN_HALL.w / 2), C.TOWN_HALL.y + C.TOWN_HALL.h + 1],
  ["le parvis de l'église", C.TOWN_CHURCH.x + Math.floor(C.TOWN_CHURCH.w / 2), C.TOWN_CHURCH.y + C.TOWN_CHURCH.h + 1],
  ["la fontaine", C.TOWN_FOUNTAIN.x, C.TOWN_FOUNTAIN.y + 3],
  ["le belvédère", C.TOWN_BELVEDERE.x + Math.floor(C.TOWN_BELVEDERE.w / 2), C.TOWN_BELVEDERE.y + C.TOWN_BELVEDERE.h - 3],
  ["le champ de foire", C.TOWN_MARKET.x + Math.floor(C.TOWN_MARKET.w / 2), C.TOWN_MARKET.y + Math.floor(C.TOWN_MARKET.h / 2)],
  ["le verger", C.TOWN_ORCHARD.x + 2, C.TOWN_ORCHARD.y + Math.floor(C.TOWN_ORCHARD.h / 2)],
  ["le parc", C.TOWN_PARK.x + Math.floor(C.TOWN_PARK.w / 2), C.TOWN_PARK.y + Math.floor(C.TOWN_PARK.h / 2) + 3],
  ["le cimetière", C.TOWN_CEMETERY.x + Math.floor(C.TOWN_CEMETERY.w / 2), C.TOWN_CEMETERY.y + Math.floor(C.TOWN_CEMETERY.h / 2)],
  ["la promenade du lac", C.TOWN_PIER.x, C.TOWN_LAKE.y - 1],
  ["le bout du ponton", C.TOWN_PIER.x + 1, C.TOWN_PIER.y + C.TOWN_PIER.h - 1],
  ["le kiosque à musique (son pied)", C.TOWN_KIOSK.x + 1, C.TOWN_KIOSK.y + 3],
  ["le quartier des artisans", C.TOWN_ARTISANS.x + 8, C.TOWN_ARTISANS.y + 40],
  // Zip 427 — les nouveautés. La porte d'un commerce inaccessible, c'est une
  // fonctionnalité entière (la garde-robe) qu'aucune erreur ne signalerait.
  ["la porte de la Maison Garfield", C.TOWN_BOUTIQUE.x + Math.floor(C.TOWN_BOUTIQUE.w / 2), C.TOWN_BOUTIQUE.y + C.TOWN_BOUTIQUE.h + 1],
  ["la porte du salon de coiffure", C.TOWN_SALON.x + Math.floor(C.TOWN_SALON.w / 2), C.TOWN_SALON.y + C.TOWN_SALON.h + 1],
  ["le devant de la gare", C.TOWN_STATION.x + 1, C.TOWN_STATION.y + C.TOWN_STATION.h + 1],
];
for (const [name, x, y] of spots) ok(`${name} est accessible`, reach(x, y), `(${x},${y})`);

section("Valley Town — aucun mur invisible");
/* ⚠️ TOUTE CASE BLOQUANTE DOIT ÊTRE DESSINÉE PAR QUELQU'UN. C'est le contrôle
   que le 425 demande de garder, mot pour mot. On construit donc l'ensemble de
   ce que le rendu peint, et on lui soustrait les cases solides. */
const explained = new Uint8Array(W * H);
const mark = (x, y) => { if (x >= 0 && y >= 0 && x < W && y < H) explained[idx(x, y)] = 1; };
const markRect = (r, w2, h2) => { for (let y = r.y; y < r.y + (h2 ?? r.h); y++) for (let x = r.x; x < r.x + (w2 ?? r.w); x++) mark(x, y); };
for (let i = 0; i < W * H; i++) {
  if (tw.hedge[i]) explained[i] = 1;
  if (tw.objects[i] === C.O_TREE || tw.objects[i] === C.O_TREE2 || tw.objects[i] === C.O_STUMP) explained[i] = 1;
  if (tw.ground[i] === C.G_WATER) explained[i] = 1;
}
/* 2026-09-28 (phase 7b) — les potagers des jardins ouverts : bloquants, et peints
   (`drawTownPlot`, clotures.js). */
for (const pt of tw.plots || []) markRect(pt);
/* ⚠️ ZIP 427 — LES TROIS BÂTIMENTS NOUVEAUX ENTRENT ICI, ET LE BANC LES A
   RÉCLAMÉS TOUT SEUL : au premier lancement après leur ajout au générateur, il a
   sorti 80 cases bloquantes orphelines — les emprises de la boutique, du salon
   et de la gare, bloquantes et pas encore rendues. C'est exactement le défaut
   des six cents haies du 425, attrapé cette fois AVANT d'aller en jeu. */
for (const b of [C.TOWN_CHURCH, C.TOWN_HALL, C.TOWN_COURT, C.TOWN_BOUTIQUE, C.TOWN_SALON, C.TOWN_STATION]) markRect(b);
/* ⚠️⚠️ 2026-09-22 bis — LE TRIBUNAL EST PLUS LARGE QUE SON EMPRISE, ET CE BANC
   L'A RÉCLAMÉ TOUT SEUL : 24 cases bloquantes orphelines au premier lancement
   après l'élargissement, exactement comme les trois bâtiments du 427 ci-dessus.
   Ce ne sont pas des murs invisibles — ce sont les deux AILES du sprite, qui
   débordent de 2,5 cases de chaque côté de `TOWN_COURT` et qu'on traversait
   jusqu'ici faute de sol solide dessous (signalé en jeu par Guillaume).
   ⚠️ ON MARQUE L'EMPRISE DÉRIVÉE DU SPRITE (`TOWN_COURT_COLL`), PAS UN
   RECTANGLE RECOPIÉ : si le dessin change, le banc suit le même nombre que le
   générateur et que le rendu — sinon il redeviendrait l'accusateur d'un défaut
   qui n'existe plus, ou le complice d'un qui apparaît. */
for (let y = C.TOWN_COURT.y; y <= C.TOWN_COURT_WING_ROW; y++)
  for (let x = C.TOWN_COURT_COLL.x0; x <= C.TOWN_COURT_COLL.x1; x++) mark(x, y);
/* ⚠️⚠️ 2026-09-22 ter — LES RAMPES, SOUS LA MÊME RANGÉE DES AILES : ce banc
   les a réclamées tout seul aussi (deux cases orphelines au premier lancement
   après le correctif « les rampes ne sont pas solides », Guillaume, en jeu).
   Même règle qu'au-dessus : on marque ce que `courtStairSpan` et
   `TOWN_COURT_RAMP_MARGIN` disent solide, jamais un rectangle recopié —
   sinon ce contrôle redevient l'accusateur d'un défaut qui n'existe plus le
   jour où la volée change de forme. */
for (let y = C.TOWN_COURT_WING_ROW + 1; y <= C.TOWN_COURT.y + C.TOWN_COURT.h - 1; y++) {
  const span = C.courtStairSpan(y);
  if (!span) continue;
  for (let k = 1; k <= C.TOWN_COURT_RAMP_MARGIN; k++) { mark(span.x0 - k, y); mark(span.x1 + k, y); }
}
// 2026-09-26 (phase 6a) : l'emprise du mur PEINT (celle que pose le générateur), ruine comprise.
for (const h of [...C.townAllHouses(), C.TOWN_RUIN]) { const f = C.townHouseFoot(h); markRect({ x: f.x, y: f.y }, f.w, f.h); }
for (const p of tw.props) mark(p.x, p.y);
/* Les garde-corps du grand escalier (2026-09-27) : leur dessin est dans `props`
   (déjà marqué juste au-dessus) ; on marque AUSSI leurs rectangles de collision,
   et `render-escaliers` vérifie case par case que les deux coïncident. */
for (const r of C.TOWN_RAILS || []) markRect(r);
markRect({ x: C.TOWN_KIOSK.x, y: C.TOWN_KIOSK.y }, 3, 3);
markRect({ x: C.TOWN_MONUMENT_FOOT.x, y: C.TOWN_MONUMENT_FOOT.y }, C.TOWN_MONUMENT_FOOT.w, C.TOWN_MONUMENT_FOOT.h);   // 2026-10-04 (nuit) : l'enclos de l'obélisque
/* 2026-10-04 — LE CHALET DES PATINS : son emprise LUE SUR LE MONDE (`E.townSkateChalet`,
   le décor que le générateur a posé), comme la coque du chantier naval ci-dessous —
   le générateur choisit son emplacement parmi plusieurs, une constante recopiée ici
   accuserait la mauvaise place. Ce contrôle l'a réclamé au premier lancement. */
{ const ch = E.townSkateChalet(tw); if (ch) markRect({ x: ch.x, y: ch.y }, ch.w, ch.h); }
/* ⚠️⚠️ ZIP 450 — LA COQUE DU CHANTIER NAVAL, ET ELLE SE LIT SUR LE MONDE, PAS SUR
   UNE ANCRE. `tw.shipX/shipY` est la valeur que le GÉNÉRATEUR a posée et que le
   rendu dessinera : le banc lit donc exactement la même chose que les deux autres.
   Reprendre `C.STAR_SHIP_X` ici aurait rejoué le balayage à côté du vrai — c'est
   la seconde liste que ce contrôle existe précisément pour attraper, et elle
   n'aurait rien levé tant que la spirale tombe au même endroit.
   ⚠️ Ce contrôle a servi DÈS LE PREMIER LANCEMENT : douze cases bloquantes
   orphelines, exactement comme les trois bâtiments du 427. */
/* 2026-12-22 — LA PISCINE : son emprise et les quatre pieds du toboggan, LUS SUR LE MONDE (`tw.pool`, posé par le générateur). */
if (tw.pool) for (const r of tw.pool.solides) markRect(r);
if (tw.shipX)
  markRect({ x: tw.shipX - (C.STAR_SHIP_BLOCK_W >> 1), y: tw.shipY - C.STAR_SHIP_BLOCK_H + 1 },
           C.STAR_SHIP_BLOCK_W, C.STAR_SHIP_BLOCK_H);
{
  const orphans = [];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = idx(x, y);
    if (tw.solid[i] && !explained[i]) orphans.push(`(${x},${y})`);
  }
  ok("aucune case bloquante n'est invisible", orphans.length === 0, orphans.slice(0, 12).join(" ") + (orphans.length > 12 ? ` … ${orphans.length} au total` : ""));
}
{
  // L'inverse : un décor dessiné qui ne bloque pas. On ne teste que les props
  // massifs (un lampadaire traversable est un défaut, pas une tolérance).
  /* ⚠️⚠️ ZIP 439 — DEUX EXCEPTIONS SONT ENTRÉES ICI, ET IL FAUT DIRE POURQUOI,
     parce que desserrer un contrôle est le geste qui tue un banc (§10).
       * `archBridge` — un PONT qui bloque n'est pas un pont. Son tablier est
         du G_BRIDGE, exactement comme le ponton du 437, et le décor n'est que
         son garde-corps. C'est le seul objet du jeu dont la traversabilité est
         la raison d'être.
       * `lily` et `reedsWater` — mêmes que `stepStones` : ils flottent.
       * `stepStones` — ils sont posés SUR l'eau, qui est déjà infranchissable.
         Les marquer solides ne changerait rien au jeu et rendrait leur case
         « bloquante sans raison visible », c'est-à-dire qu'ils échoueraient au
         contrôle PRÉCÉDENT à la place de celui-ci.
     Le reste de la règle est intact : tout autre décor doit bloquer. Ce qu'on
     a écarté, ce n'est pas la mesure, c'est deux objets dont on peut nommer la
     raison — le contraire de ce qui s'est passé au 434 avec le seuil du taxi. */
  const WALKABLE = new Set(["kiosk", "archBridge", "stepStones", "lily", "reedsWater"]);
  /* 2026-09-27 (nuit) — et la rampe du grand escalier AU-DESSUS DE LA CHAUSSÉE :
     on passe DESSOUS (c'est le pont), et le dénivelé de 0,78 retient le marcheur
     de la volée — `verify-collision` §4 bis le vérifie par poussées latérales. */
  const overhead = (p) => p.kind === "stairRail" && C.townOverpassCell(p.x, p.y);
  /* 2026-09-29 (phase 7b) — et les dalles de l'allée de la maison hantée
     (`flatStone` marquées `ruin`) : elles SONT le sol de l'allée, on marche
     dessus. Seulement elles — une `flatStone` posée ailleurs reste un décor.
     Et le PORTAIL de la même allée (`ruinGate`, planche 3, 2026-09-29) : ouvert, un
     vantail pendant sur sa charnière brisée — l'allée est le seul chemin jusqu'à la
     porte, il ne peut pas la fermer. Même marque `ruin`, même raison. */
  const paving = (p) => (p.kind === "flatStone" || p.kind === "ruinGate") && p.ruin;
  const ghosts = tw.props.filter(p => !WALKABLE.has(p.kind) && !overhead(p) && !paving(p) && !tw.solid[idx(p.x, p.y)]);
  ok("aucun décor n'est traversable", ghosts.length === 0, ghosts.slice(0, 8).map(p => `${p.kind}(${p.x},${p.y})`).join(" "));
}

section("Valley Town — géométrie");
{
  // Aucun bâtiment ne doit mordre sur une rue, un escalier, ou deux altitudes.
  const bad = [];
  const allB = [
    ...[C.TOWN_CHURCH, C.TOWN_HALL, C.TOWN_COURT, C.TOWN_BOUTIQUE, C.TOWN_SALON, C.TOWN_STATION]
      .map((b, k) => [["église", "mairie", "tribunal", "boutique", "salon", "gare"][k], b]),
    ...ALL_HOUSES.map((h, k) => [`maison#${k}`, C.townHouseFoot(h)]),
    ["maison hantée", C.townHouseFoot(C.TOWN_RUIN)],
  ];
  /* ⚠️⚠️ 2026-09-21 — UNE EXCEPTION NOMMÉE, MÊME FAMILLE QUE `WALKABLE`
     JUSTE AU-DESSUS : desserrer un contrôle sans dire pourquoi est le geste
     qui le tue (§10 CLAUDE.md). La mairie est désormais posée SUR l'axe de la
     rue x=92 — demande explicite de Guillaume : « aligné, dans l'axe de la
     fontaine », qui est sur cette même colonne. Ce test lit les coordonnées
     BRUTES de la rue, pas le sol réellement peint : il ne peut pas savoir que
     `surface()` (fermeEngine.js) ne texture le pavé de rue QUE sur ce qui est
     encore `G_PATH` — exactement le mécanisme qui empêche déjà la Grand-Place
     de se faire traverser par cette même rue, un peu plus au sud. Un bâtiment
     qui *mange* une rue pour en faire son parvis n'est pas le bogue que ce
     test cherchait (un bâtiment posé PAR ACCIDENT en travers d'une rue) — seul
     l'hôtel de ville a cette raison nommée ; les cinq autres bâtiments et
     toutes les maisons restent tenus au mot. */
  const STREET_OK = new Set(["mairie"]);
  /* ⚠️⚠️ 2026-09-22 — MÊME FAMILLE QUE `STREET_OK` CI-DESSUS, MÊME RAISON
     D'ÊTRE : une exception NOMMÉE, jamais un seuil desserré en silence (§10
     CLAUDE.md). Le tribunal porte désormais un vrai petit perron en paliers
     (`TOWN_COURT_STEP_ROWS`, fermeConstants.js) — trois marches, chacune de
     `TOWN_COURT_STEP_RISE` (dérivée du sprite, 2026-09-22 bis : surtout pas un
     nombre recopié ici, il a déjà changé une fois et ce commentaire l'avait
     gardé faux), donc « deux altitudes » dans son emprise EST le but, pas un
     bâtiment posé par accident à cheval sur une falaise. Le test se refait
     précis plutôt que de renoncer à ce qu'il cherchait : il exige que le
     tribunal ne porte QUE les paliers attendus (une valeur par rangée, un pas
     borné par TOWN_STEP_MAX), sinon il continue d'accuser un vrai défaut. */
  const MIXED_OK = new Set(["tribunal"]);
  for (const [name, b] of allB) {
    let e0 = null, mixed = false, onStreet = false, onStair = false;
    const elevs = new Set();
    for (let y = b.y; y < b.y + b.h; y++) for (let x = b.x; x < b.x + b.w; x++) {
      const i = idx(x, y);
      elevs.add(tw.elev[i]);
      if (e0 === null) e0 = tw.elev[i]; else if (Math.abs(tw.elev[i] - e0) > 0.001) mixed = true;
      if (tw.ground[i] === C.G_TOWN_STAIR) onStair = true;
      if (ROAD_CELL[i] && tw.ground[i] === C.G_PATH) onStreet = true;
    }
    if (onStreet && STREET_OK.has(name)) onStreet = false;
    if (mixed && MIXED_OK.has(name)) {
      const sorted = [...elevs].sort((a, z) => a - z);
      const stepsOk = sorted.length === C.TOWN_COURT_STEP_ROWS + 1
        && sorted.every((v, k) => k === 0 || v - sorted[k - 1] <= C.TOWN_STEP_MAX + 0.001);
      if (stepsOk) mixed = false;
    }
    if (mixed || onStreet || onStair) bad.push(`${name}${mixed ? " (2 altitudes)" : ""}${onStreet ? " (sur une rue)" : ""}${onStair ? " (sur un escalier)" : ""}`);
  }
  ok("aucun bâtiment sur une rue, un escalier ou à cheval sur deux altitudes", bad.length === 0, bad.join(" · "));
}

/* ╔═════════════════════════════════════════════════════════════════════════════
   ║ 2026-09-22 bis — LE PERRON DU TRIBUNAL, MESURÉ CONTRE SON DESSIN.
   ║ ─────────────────────────────────────────────────────────────────────────────
   ║ ⚠️⚠️ CES CONTRÔLES EXISTENT PARCE QUE SIX BANCS AU VERT N'AVAIENT RIEN VU DE
   ║ CE QUE GUILLAUME A TROUVÉ EN VINGT MINUTES DE JEU : on traversait les ailes,
   ║ on butait deux rangées sous la porte, l'escalier ne « se ressentait » pas.
   ║ Aucun d'eux ne mesurait la seule chose qui compte ici — l'ACCORD entre ce
   ║ que le sprite montre et ce que la grille fait (§10 CLAUDE.md, « un banc
   ║ protège de ce qu'on a déjà compris »). Ils comparent donc systématiquement
   ║ la collision aux repères mesurés du PNG (TOWN_COURT_SPRITE), jamais à des
   ║ nombres recopiés : c'est la seule écriture qui reste vraie si le dessin
   ║ change.
   ╚═════════════════════════════════════════════════════════════════════════════ */
section("Valley Town — le perron du tribunal");
{
  const b = C.TOWN_COURT, K = C.TOWN_COURT_COLL, S = C.TOWN_COURT_SPRITE;
  const landing = b.y + b.h - C.TOWN_COURT_STEP_ROWS;      // la rangée du palier
  const apron = tw.elev[idx(b.x + (b.w >> 1), b.y + b.h)];
  const k = (S.disp / S.iw) * S.grow;

  ok("la marche tient sous TOWN_STEP_MAX", C.TOWN_COURT_STEP_RISE > 0 && C.TOWN_COURT_STEP_RISE <= C.TOWN_STEP_MAX,
     `${C.TOWN_COURT_STEP_RISE.toFixed(4)} ≤ ${C.TOWN_STEP_MAX}`);

  /* ⚠️ LE CONTRÔLE QUI TIENT LE SYMPTÔME DE GUILLAUME (« la collision doit
     opérer quand le perso est face à la porte, pas en dessous »). Le joueur
     debout au bord nord du palier doit avoir les pieds EXACTEMENT au niveau du
     seuil peint. Un écart d'une case ici, c'est un joueur qui bute sous la
     porte — et c'est invisible partout ailleurs. */
  const feetAtLanding = landing * C.TILE - tw.elev[idx(b.x + (b.w >> 1), landing)] * C.TOWN_ELEV_PX;
  const paintedSill = (b.y + b.h) * C.TILE - apron * C.TOWN_ELEV_PX + (S.iyLanding - S.iyFoot) * k;
  ok("le palier tombe sur le seuil peint", Math.abs(feetAtLanding - paintedSill) < 1,
     `pieds ${feetAtLanding.toFixed(1)} px · seuil ${paintedSill.toFixed(1)} px`);

  // On monte VRAIMENT jusque-là : sans ça, tout le reste est décoratif.
  const spanTop = C.courtStairSpan(landing);
  let unreachable = [];
  for (let x = spanTop.x0; x <= spanTop.x1; x++) if (!reach(x, landing)) unreachable.push(`(${x},${landing})`);
  ok("tout le palier s'atteint à pied depuis le parvis", unreachable.length === 0, unreachable.join(" ") || `${spanTop.x1 - spanTop.x0 + 1} cases`);

  // Et on s'y trouve devant la porte, au sens exact de nearCivicDoor.
  {
    const doorX = b.x + b.w / 2, doorY = b.y + b.h - C.TOWN_COURT_STEP_ROWS + 0.5;
    const mid = (spanTop.x0 + spanTop.x1) >> 1;
    ok("le palier est dans la zone de la porte (E)",
       Math.abs(mid + 0.5 - doorX) <= b.w / 2 && Math.abs(landing - doorY) <= 1.6,
       `depuis (${mid},${landing}) vers (${doorX},${doorY})`);
  }

  /* ⚠️ LE CONTRÔLE DE LA TRAVERSÉE LATÉRALE. Tout ce que le sprite peint en
     pierre — c'est-à-dire l'emprise du corps moins la volée — doit bloquer. */
  let holes = [];
  for (let y = b.y; y <= C.TOWN_COURT_WING_ROW; y++) {
    const span = C.courtStairSpan(y);
    for (let x = K.x0; x <= K.x1; x++) {
      if (span && x >= span.x0 && x <= span.x1) continue;
      if (!tw.solid[idx(x, y)]) holes.push(`(${x},${y})`);
    }
  }
  ok("les flancs du tribunal bloquent sur toute la largeur du dessin", holes.length === 0,
     holes.slice(0, 10).join(" ") || `x=${K.x0}..${K.x1}, y=${b.y}..${C.TOWN_COURT_WING_ROW}`);

  // La volée est un TRAPÈZE : elle rétrécit en montant, comme ses balustrades.
  {
    const w = [];
    for (let y = b.y + b.h - 1; y >= landing; y--) { const s = C.courtStairSpan(y); w.push(s.x1 - s.x0 + 1); }
    ok("la volée rétrécit à chaque marche", w.every((v, i) => i === 0 || v < w[i - 1]), w.join(" → ") + " cases");
  }

  // Chaque marche porte l'altitude dérivée du dessin, et elle seule.
  {
    let wrong = [];
    for (let y = b.y + b.h - 1; y >= landing; y--) {
      const s = C.courtStairSpan(y), want = C.courtStepElev(y, apron);
      for (let x = s.x0; x <= s.x1; x++) if (Math.abs(tw.elev[idx(x, y)] - want) > 0.001) wrong.push(`(${x},${y})`);
    }
    ok("chaque marche porte l'altitude dérivée du sprite", wrong.length === 0, wrong.slice(0, 8).join(" ") || "3 rangées");
  }

  /* ⚠️ ET L'INVERSE, qui est le défaut qu'on vient de corriger : AUCUNE case
     hors de la volée ne doit avoir gagné une altitude de perron. C'est elle qui
     faisait monter le joueur dans le soubassement des ailes. */
  {
    let stray = [];
    for (let y = b.y; y <= b.y + b.h; y++) {
      const s = C.courtStairSpan(y);
      for (let x = K.x0; x <= K.x1; x++) {
        if (s && x >= s.x0 && x <= s.x1) continue;
        if (Math.abs(tw.elev[idx(x, y)] - apron) > 0.001) stray.push(`(${x},${y})`);
      }
    }
    ok("aucune altitude de perron hors de la volée", stray.length === 0, stray.slice(0, 8).join(" ") || `parvis à ${apron}`);
  }
}
/* ╔═════════════════════════════════════════════════════════════════════════════
   ║ ZIP 450 — LE CHANTIER NAVAL. TROIS CONTRÔLES, ET LE DEUXIÈME EST CELUI DU 444.
   ╚═════════════════════════════════════════════════════════════════════════════
   ⚠️⚠️ « IL EST PLACÉ » NE VEUT PAS DIRE « ON PEUT Y ALLER ». C'est la leçon la
   plus chère du dépôt (§25 du README : *les bancs mesuraient tous la bonne chose,
   aucun ne mesurait l'ARRIVÉE*, cinq lieux inatteignables), et un objet qui BLOQUE
   six cases est exactement le genre de chose qui s'enferme lui-même dans une anse.
   ⚠️ Et « au bord de l'eau » est la condition qui distingue un chantier naval d'une
   épave posée dans un pré : elle est dans le balayage du générateur, elle doit être
   dans le banc, sinon rien ne dit qu'elle a marché. */
{
  ok("le chantier naval a trouvé sa cale", !!tw.shipX, `(${tw.shipX},${tw.shipY})`);
  if (tw.shipX) {
    /* ⚠️ ON APPROCHE PAR LA PROMENADE, C'EST-À-DIRE PAR LE NORD. Le premier jet
       testait la case au SUD de la coque : c'est le LAC, et il a fallu que la proue
       arrive vraiment au bord de l'eau pour que ce contrôle devienne faux. *Une
       position d'approche se dérive du côté par lequel on vient, jamais d'un « juste
       à côté » qui a l'air symétrique.* */
    ok("…et on peut y arriver à pied depuis la gare", reach(tw.shipX, tw.shipY - C.STAR_SHIP_BLOCK_H),
       `(${tw.shipX},${tw.shipY - C.STAR_SHIP_BLOCK_H})`);
    /* ⚠️⚠️ ON MESURE LA DISTANCE À L'EAU, PAS SA PRÉSENCE — ET C'EST L'ÉCRAN QUI A
       CORRIGÉ CE CONTRÔLE. Le premier jet comptait les cases d'eau dans un
       rectangle au sud : il en trouvait 36, il annonçait « bien au bord de l'eau »,
       et le navire était posé sur l'herbe haute avec la promenade et son muret
       entre lui et le lac. *Compter ce qui existe quelque part n'est pas mesurer une
       distance*, et c'est la même faute que le « il y a bien une sortie » du 439
       pendant que la touche E ne sortait pas.
       ⚠️ Le plafond est lu dans `C.STAR_SHIP_WATER_MAX`, la valeur même que le
       générateur applique : deux écritures auraient laissé le banc valider un
       placement que le moteur refuse, ou l'inverse. */
    let dist = 99;
    for (let dy = 0; dy <= 10; dy++) for (let dx = -6; dx <= 6; dx++) {
      const nx = tw.shipX + dx, ny = tw.shipY + dy;
      if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue;
      if (tw.ground[idx(nx, ny)] === C.G_WATER) dist = Math.min(dist, dy);
    }
    ok("…et sa proue est vraiment au bord de l'eau", dist <= C.STAR_SHIP_WATER_MAX,
       `${dist} case(s) jusqu'à l'eau, plafond ${C.STAR_SHIP_WATER_MAX}`);
    /* ⚠️⚠️ ET IL NE COUPE PAS LA PROMENADE — ET LA BONNE FORMULATION A DEMANDÉ DEUX
       ESSAIS. Le premier contrôle disait « aucune case de chemin sous la coque » :
       c'est une règle de MATIÈRE, et elle est fausse ici, puisque la rive du lac est
       un quai de pierre sur toute sa longueur et qu'un chantier naval s'y hale.
       ⚠️ Ce qu'on veut protéger n'est pas le revêtement, c'est le PASSAGE : la
       rangée juste derrière la coque doit rester franchissable sur toute la largeur
       du navire. C'est la différence entre décrire un décor et décrire un jeu. */
    let free = 0;
    for (let dx = -(C.STAR_SHIP_BLOCK_W >> 1) - 1; dx <= (C.STAR_SHIP_BLOCK_W >> 1); dx++) {
      const nx = tw.shipX + dx, ny = tw.shipY - C.STAR_SHIP_BLOCK_H;
      if (nx >= 0 && ny >= 0 && nx < W && ny < H && walkable(nx, ny)) free++;
    }
    ok("…et la promenade reste franchissable derrière lui", free >= C.STAR_SHIP_BLOCK_W,
       `${free} case(s) libres sur ${C.STAR_SHIP_BLOCK_W + 1} lues, juste derrière la coque`);
    /* ⚠️ L'EMPRISE QUI BLOQUE EST PLUS PETITE QUE CE QU'ON PEINT (441) : mesuré ici
       aussi, parce que c'est ici qu'on connaît la carte. Le navire couvre neuf
       cases de large et n'en bloque que six : on doit pouvoir passer DERRIÈRE. */
    let behind = 0;
    for (let dx = -(C.STAR_SHIP_DRAW_W >> 1); dx <= (C.STAR_SHIP_DRAW_W >> 1); dx++) {
      const nx = tw.shipX + dx, ny = tw.shipY - C.STAR_SHIP_BLOCK_H;
      if (nx >= 0 && ny >= 0 && nx < W && ny < H && walkable(nx, ny)) behind++;
    }
    ok("…et on passe derrière lui sans le contourner", behind >= 5,
       `${behind} case(s) praticables au nord de la coque`);
  }
}
{
  /* 2026-10-05 (nuit) — LA PROFONDEUR DU PERRON S'ARRÊTE AU MUR NORD DU PALAIS. `courtDepthFrac` tenait le palier
     au plus petit… et toute la bande de `K` jusqu'au bord nord de la carte avec lui (la route y = 35 rendait le
     joueur aux deux tiers, vu en jeu). Falsifié : sans la borne nord, le deuxième rougit (0,500 en (60,0) — la vitesse). */
  const b = C.TOWN_COURT, K = C.TOWN_COURT_COLL, cx = (K.x0 + K.x1) / 2 + 0.5;
  // le seuil réel, devant la porte : une demi-case au-delà de la dernière rangée de marches (t ≈ 1)
  const top = C.courtDepthScale(cx, b.y + b.h - C.TOWN_COURT_STEP_ROWS - 0.5);
  ok("le palier reste au plus petit", top < 0.7, `facteur ${top.toFixed(3)} au seuil de la porte`);
  let worst = 1, at = "";
  for (let y = 0; y < b.y - 1; y++) for (let x = K.x0 - 2; x <= K.x1 + 2; x++) {
    const k = C.courtDepthScale(x + 0.5, y + 0.5), v = C.courtStairSlowMul(x + 0.5, y + 0.5);
    if (Math.min(k, v) < worst) { worst = Math.min(k, v); at = `(${x},${y})`; }
  }
  ok("derrière le palais (au nord du corps), taille et vitesse pleines", worst === 1, worst === 1 ? "partout 1" : `${worst.toFixed(3)} en ${at}`);
  // le long de la bande latérale de fondu, du parvis jusque derrière : aucun saut de plus d'un dixième par quart de case
  let jump = 0, jat = "";
  for (const x of [K.x0 - 0.5, K.x1 + 0.5]) {
    let prev = C.courtDepthScale(x, b.y + b.h + 1);
    for (let y = b.y + b.h + 1; y >= b.y - 3; y -= 0.25) {
      const k = C.courtDepthScale(x, y);
      if (Math.abs(k - prev) > jump) { jump = Math.abs(k - prev); jat = `x=${x}, y=${y}`; }
      prev = k;
    }
  }
  ok("en longeant le flanc jusque derrière, la taille se fond (aucun saut)", jump <= 0.1, `saut max ${jump.toFixed(3)} (${jat})`);
}
{
  // Des rebords sautables doivent exister, sinon la mécanique est morte.
  let ledges = 0;
  for (let y = 1; y < H - 3; y++) for (let x = 1; x < W - 1; x++) {
    const e0 = tw.elev[idx(x, y)], e1 = tw.elev[idx(x, y + 1)];
    if (e0 - e1 >= C.TOWN_JUMP_MIN_DROP && walkable(x, y) && walkable(x, y + 2)) ledges++;
  }
  ok("des rebords sautables existent", ledges > 20, `${ledges} rebords`);
}
{
  // Les escaliers doivent réellement monter par pas < TOWN_STEP_MAX.
  const bad = [];
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
    if (tw.ground[idx(x, y)] !== C.G_TOWN_STAIR) continue;
    const e0 = tw.elev[idx(x, y)];
    let any = false;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      if (Math.abs(tw.elev[idx(x + dx, y + dy)] - e0) <= C.TOWN_STEP_MAX && walkable(x + dx, y + dy)) any = true;
    }
    if (!any) bad.push(`(${x},${y})`);
  }
  ok("aucune marche isolée", bad.length === 0, bad.slice(0, 8).join(" "));
}
{
  /* ⚠️⚠️ ZIP 447 — ON BALAIE LA VOLÉE ENTIÈRE AU LIEU DE SONDER TROIS COINS, et
     c'est un RESSERREMENT, pas une tolérance. L'ancien test prenait le coin
     haut-gauche, le coin bas-droit et le coin bas-gauche : trois points qui
     supposaient tous que les BORDS d'une volée soient praticables. Depuis que
     les rampes sont posées sur les colonnes extérieures (elles doivent l'être
     pour monter avec la volée), ces trois points sont solides et le banc
     déclarait « isolée » une volée qu'on gravit très bien — un faux négatif.
     Balayer toutes les cases répond à la question qu'on pose vraiment (« peut-on
     entrer dans cette volée ? ») et couvre STRICTEMENT plus de cas que trois
     sondes : une volée dont seuls les coins seraient atteignables passait
     avant, elle ne passe plus. */
  const stairsReached = [];
  for (const st of C.TOWN_STAIRS) {
    let vu = false;
    for (let k = 0; k < st.len && !vu; k++) for (let w2 = 0; w2 < st.w && !vu; w2++) {
      const sx = st.dir === "e" ? st.x + k : st.x + w2;
      const sy = st.dir === "e" ? st.y + w2 : st.y + k;
      if (reach(sx, sy)) vu = true;
    }
    stairsReached.push(vu);
  }
  ok(`les ${C.TOWN_STAIRS.length} volées sont atteignables`, stairsReached.every(Boolean), stairsReached.map((b, i) => `#${i}:${b ? "ok" : "isolée"}`).join(" "));
}
{
  // Le lac ne doit pas avoir noyé une rue.
  let drowned = 0;
  for (let i = 0; i < W * H; i++) if (ROAD_CELL[i] && tw.ground[i] === C.G_WATER) drowned++;
  ok("aucune avenue n'est sous l'eau", drowned === 0, `${drowned} cases`);
}

/* ═══════════════════════════════════════════════════════════════════════════
   LE TRIBUNAL, DEDANS
   ═══════════════════════════════════════════════════════════════════════════ */
section("Tribunal — le bâtiment sort-il complet ?");
const cw = E.generateCourtWorld();
ok("dimensions", cw.w === C.COURT_MAP_W && cw.h === C.COURT_MAP_H, `${cw.w}×${cw.h}`);
ok("une porte par pièce au minimum", cw.doors.length >= C.COURT_ROOMS.length, `${cw.doors.length} portes pour ${C.COURT_ROOMS.length} pièces`);
ok("chaque pièce a un libellé de porte disponible", C.COURT_ROOMS.every(r => cw.doors.some(d => d.room === r.key)));
{
  const groups = E.courtDoorGroups(cw.doors);
  const widened = groups.every(g => {
    const cy = (g.y0 + g.y1 + 1) / 2;
    return E.courtDoorLabelAt(groups, g.floor, g.x - E.COURT_DOOR_LABEL_PAD * 0.75, cy) === g
      && E.courtDoorLabelAt(groups, g.floor, g.x + 1 + E.COURT_DOOR_LABEL_PAD * 0.75, cy) === g;
  });
  ok("la zone de survol déborde de chaque côté des portes", widened,
     `${groups.length} ouvertures · marge ${E.COURT_DOOR_LABEL_PAD} case`);
  const lone = [{ floor: 0, room: "test", x: 10, y0: 10, y1: 11 }];
  ok("la zone de survol reste bornée", E.courtDoorLabelAt(lone, 0, 10 - E.COURT_DOOR_LABEL_PAD - 0.01, 11) === null);
  const overlap = [{ floor: 0, room: "a", x: 10, y0: 10, y1: 11 }, { floor: 0, room: "b", x: 12, y0: 10, y1: 11 }];
  ok("deux zones qui se touchent choisissent la porte la plus proche", E.courtDoorLabelAt(overlap, 0, 11.6, 11)?.room === "b");
}
{
  const dup = C.COURT_ROOMS.map(r => r.key).filter((k, i, a) => a.indexOf(k) !== i);
  ok("aucune clé de pièce en double", dup.length === 0, dup.join(" "));
}
{
  // Les pièces ne doivent pas déborder du niveau ni empiéter sur le couloir.
  const bad = [];
  for (const r of C.COURT_ROOMS) {
    if (r.x < 0 || r.y < 0 || r.x + r.w > C.COURT_FLOOR_W || r.y + r.h > C.COURT_FLOOR_H) bad.push(`${r.key} déborde`);
    const overlapsCorridor = r.x + r.w - 1 > C.COURT_CORRIDOR.x && r.x < C.COURT_CORRIDOR.x + C.COURT_CORRIDOR.w - 1;
    if (overlapsCorridor) bad.push(`${r.key} mord le couloir`);
  }
  ok("les pièces tiennent dans leur niveau", bad.length === 0, bad.join(" · "));
}

section("Tribunal — circulation, niveau par niveau");
const cidx = (x, y) => y * cw.w + x;
const cWalk = (x, y) => x >= 0 && y >= 0 && x < cw.w && y < cw.h && !cw.solid[cidx(x, y)];
function floodCourt(sx, sy) {
  const vis = new Uint8Array(cw.w * cw.h);
  if (!cWalk(sx, sy)) return vis;
  const q = [[sx, sy]]; vis[cidx(sx, sy)] = 1;
  while (q.length) {
    const [x, y] = q.pop();
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = x + dx, ny = y + dy;
      if (!cWalk(nx, ny) || vis[cidx(nx, ny)]) continue;
      // ⚠️ ON NE FRANCHIT PAS LE VIDE ENTRE DEUX NIVEAUX : ils sont empilés dans
      // la même grille, séparés par COURT_FLOOR_GAP rangées de CT_VOID — qui
      // sont solides, donc le parcours s'arrête tout seul. Ce commentaire existe
      // parce que c'est le piège n°1 de la grille unique.
      vis[cidx(nx, ny)] = 1; q.push([nx, ny]);
    }
  }
  return vis;
}
for (let f = 0; f < C.COURT_FLOORS.length; f++) {
  const y0 = E.courtFloorY0(f);
  /* ⚠️⚠️ ZIP 441 — ON PART D'OÙ L'ON ARRIVE VRAIMENT, ET C'EST DÉRIVÉ. Jusqu'ici
     ce banc partait du milieu du couloir central, ce qui marchait parce que les
     cinq niveaux du tribunal et de la mairie remplissent tous la grille. La nef
     de l'église est plus étroite et sa TRIBUNE n'est qu'une bande au-dessus du
     narthex : le point de départ y tombait dans le vide, et le banc annonçait
     « 0,0 % (0/103) » — un échec, donc lisible, mais pour la mauvaise raison.
     Le départ juste est celui du JEU : le seuil pour un rez-de-chaussée, le
     palier de la cage pour tout autre niveau. Rien à écrire, tout se déduit de
     COURT_BUILDINGS et COURT_STAIRWELLS. */
  const fl = C.COURT_FLOORS[f];
  const bl = C.COURT_BUILDINGS[fl.bld] || C.COURT_BUILDINGS.court;
  let sx, sy;
  if (bl.ground === f) { sx = Math.floor(bl.spawn.x); sy = y0 + Math.floor(bl.spawn.y); }
  else {
    const sw = C.COURT_STAIRWELLS.find((s) => s.a === f || s.b === f);
    sx = sw.x; sy = y0 + sw.y;
  }
  const vis = floodCourt(sx, sy);
  let free = 0, seenN = 0;
  for (let y = y0; y < y0 + C.COURT_FLOOR_H; y++) for (let x = 0; x < cw.w; x++) {
    if (cWalk(x, y)) { free++; if (vis[cidx(x, y)]) seenN++; }
  }
  const p = 100 * seenN / free;
  ok(`niveau « ${C.COURT_FLOORS[f].key} » : tout est atteignable depuis l'arrivée`, p >= 99.9, `${p.toFixed(1)} % (${seenN}/${free}), départ (${sx},${sy - y0})`);
  for (const r of C.COURT_ROOMS) {
    if (r.floor !== f) continue;
    // L'intérieur de la pièce, au coin le plus éloigné de la porte : si LUI est
    // atteint, la pièce est traversable et sa porte est percée.
    let inside = 0, got = 0;
    for (let y = y0 + r.y + 1; y < y0 + r.y + r.h - 1; y++) for (let x = r.x + 1; x < r.x + r.w - 1; x++) {
      if (!cWalk(x, y)) continue;
      inside++; if (vis[cidx(x, y)]) got++;
    }
    ok(`  ${r.key} : ${got}/${inside} cases libres atteintes`, inside > 0 && got === inside);
  }
}
{
  /* LES CAGES D'ESCALIER. ⚠️ C'EST LE CONTRÔLE QUI A FAIT REFAIRE LA STRUCTURE :
     avec deux volées orientées, la montée arrivait sur la volée descendante de
     l'étage — donc dans un mur. On vérifie donc les DEUX bouts de chaque cage :
     la volée existe, elle est praticable, et son sens correspond aux altitudes. */
  const bad = [];
  for (const sw of C.COURT_STAIRWELLS) {
    for (const [from, to] of [[sw.a, sw.b], [sw.b, sw.a]]) {
      const y = E.courtFloorY0(from) + sw.y;
      const t = cw.tile[cidx(sw.x, y)];
      const wantUp = C.COURT_FLOORS[to].alt > C.COURT_FLOORS[from].alt;
      if (t !== (wantUp ? C.CT_STAIR_UP : C.CT_STAIR_DOWN)) bad.push(`${C.COURT_FLOORS[from].key}→${C.COURT_FLOORS[to].key} : volée absente ou à l'envers`);
      if (cw.solid[cidx(sw.x, y)]) bad.push(`${C.COURT_FLOORS[from].key} : volée bloquée`);
    }
  }
  ok("les cages d'escalier relient bien leurs deux niveaux", bad.length === 0, bad.join(" · "));
  // Toutes les pièces doivent être joignables : une cage manquante isolerait un
  // étage entier, et le parcours par niveau ci-dessus ne le verrait PAS (il part
  // du couloir de chaque niveau, justement).
  /* ⚠️⚠️ ZIP 438 — « RELIÉ AU REZ-DE-CHAUSSÉE » VEUT DIRE « CELUI DE SON
     BÂTIMENT ». Écrit `new Set([0])`, ce contrôle affirmait que TOUS les niveaux
     de la carte se rejoignent — c'était vrai tant qu'il n'y avait qu'un
     bâtiment, et c'est devenu FAUX le jour où la mairie a pris deux niveaux de
     plus dans la même grille : ses étages ne communiquent pas avec le sous-sol
     du tribunal, et c'est heureux. Le contrôle aurait poussé à percer un
     couloir entre deux bâtiments pour se taire. On vérifie donc, bâtiment par
     bâtiment, que chacun de ses niveaux est joignable depuis SON seuil — ce qui
     est la vraie question : peut-on ressortir de là où l'on est monté ? */
  const orphans = [];
  for (const [bk, bd] of Object.entries(C.COURT_BUILDINGS)) {
    const linked = new Set([bd.ground]);
    for (let k = 0; k < C.COURT_FLOORS.length; k++) {
      for (const sw of C.COURT_STAIRWELLS) {
        if (linked.has(sw.a)) linked.add(sw.b);
        if (linked.has(sw.b)) linked.add(sw.a);
      }
    }
    for (const f of bd.floors) if (!linked.has(f)) orphans.push(`${bk}/${C.COURT_FLOORS[f].key}`);
    // ... et qu'aucun escalier ne franchit la frontière entre deux bâtiments :
    // deux immeubles reliés par une cage seraient un seul immeuble.
    for (const sw of C.COURT_STAIRWELLS) {
      if (C.COURT_FLOORS[sw.a].bld !== C.COURT_FLOORS[sw.b].bld) orphans.push(`cage ${sw.a}↔${sw.b} traverse deux bâtiments`);
    }
  }
  ok("chaque niveau est relié au seuil de SON bâtiment", orphans.length === 0, orphans.length ? orphans.join(" · ") : `${C.COURT_FLOORS.length} niveaux, ${Object.keys(C.COURT_BUILDINGS).length} bâtiments`);
  ok("le panneau d'affichage existe", cw.props.some(p => p.kind === "board"));
}
{
  // Le seuil : deux cases, traversables, au rez-de-chaussée.
  const t1 = cw.tile[cidx(C.COURT_ENTRY.x, C.COURT_ENTRY.y)], t2 = cw.tile[cidx(C.COURT_ENTRY.x + 1, C.COURT_ENTRY.y)];
  ok("le seuil est percé et traversable", t1 === C.CT_EXIT && t2 === C.CT_EXIT && cWalk(C.COURT_ENTRY.x, C.COURT_ENTRY.y));
  ok("on entre sur une case libre", cWalk(Math.floor(C.COURT_SPAWN.x), Math.floor(C.COURT_SPAWN.y)));
}
{
  // ⚠️ AUCUN MEUBLE DANS UNE PORTE. Un bureau posé sur une porte donne une
  // pièce murée, et c'est invisible tant qu'on ne va pas à cette porte-là.
  const doorSet = new Set(cw.doors.map(d => `${d.x},${d.y}`));
  const blockers = cw.props.filter(p => doorSet.has(`${p.x},${p.y}`));
  ok("aucun meuble ne bouche une porte", blockers.length === 0, blockers.map(p => `${p.kind}(${p.x},${p.y})`).join(" "));
  const stairProps = cw.props.filter(p => {
    const t = cw.tile[cidx(p.x, p.y)];
    return t === C.CT_STAIR_UP || t === C.CT_STAIR_DOWN || t === C.CT_EXIT;
  });
  ok("aucun meuble sur un escalier ni sur le seuil", stairProps.length === 0, stairProps.map(p => `${p.kind}(${p.x},${p.y})`).join(" "));
}
{
  // Les cellules : chacune doit s'ouvrir. Une cellule fermée est un décor —
  // sauf qu'ici on peut s'y enfermer, ce qui serait bien pire.
  const cells = C.COURT_ROOMS.find(r => r.key === "cells");
  const y0 = E.courtFloorY0(cells.floor);
  const vis = floodCourt(Math.floor(C.COURT_CORRIDOR.x + C.COURT_CORRIDOR.w / 2), y0 + Math.floor(C.COURT_FLOOR_H / 2));
  let bars = 0, cellDoors = 0;
  for (let y = y0 + cells.y; y < y0 + cells.y + cells.h; y++) for (let x = cells.x; x < cells.x + cells.w; x++) {
    if (cw.tile[cidx(x, y)] === C.CT_BARS) bars++;
    if (cw.tile[cidx(x, y)] === C.CT_DOOR && vis[cidx(x, y)]) cellDoors++;
  }
  ok("les cellules ont leurs grilles", bars >= 9, `${bars} cases de grille`);
  ok("chaque cellule s'ouvre (3 portes atteintes)", cellDoors >= 3, `${cellDoors} portes de cellule atteintes`);
}
{
  const orphans = [];
  for (let y = 0; y < cw.h; y++) for (let x = 0; x < cw.w; x++) {
    const i = cidx(x, y), t = cw.tile[i];
    if (!cw.solid[i]) continue;
    const drawn = t === C.CT_WALL || t === C.CT_WINDOW || t === C.CT_BARS || t === C.CT_VOID
      || cw.props.some(p => p.x === x && p.y === y);
    if (!drawn) orphans.push(`(${x},${y})=${t}`);
  }
  ok("aucune case bloquante invisible dans le bâtiment", orphans.length === 0, orphans.slice(0, 10).join(" "));
}

/* ═══════════════════════════════════════════════════════════════════════════
   LA COUPE DES ARBRES EN VILLE (426)
   ───────────────────────────────────────────────────────────────────────────
   ⚠️ LE CONTRÔLE QUI COMPTE N'EST PAS « ÇA COUPE » MAIS « ÇA NE TOUCHE PAS LA
   CARTE ». La ville est un singleton de module partagé par tous les remontages
   de l'onglet : si `resolveTownChop` écrivait dans `tw.objects`, les arbres
   coupés fuiteraient d'une ferme à l'autre — et personne ne relierait jamais
   « ma ville neuve est déboisée » à « j'ai coupé du bois sur l'autre code ».
   ═══════════════════════════════════════════════════════════════════════════ */
/* ═══════════════════════════════════════════════════════════════════════════
   ZIP 427 — VALLEY TOWN HABITÉE.
   ───────────────────────────────────────────────────────────────────────────
   ⚠️ CE QU'ON VÉRIFIE ICI N'EST PAS « LES RÉSIDENTS SE BALADENT » (personne ne
   peut le vérifier hors du jeu), MAIS LES DEUX CHOSES QUI, SI ELLES SONT
   FAUSSES, NE LÈVENT AUCUNE ERREUR ET NE SE VOIENT PAS :
     1. un ENDROIT où l'on envoie un résident et où il ne peut pas se tenir —
        il s'y colle, il abandonne au bout de 2,4 s, et on croit juste que les
        PNJ sont mous ;
     2. un ITINÉRAIRE d'escalier qui n'arrive pas — c'est-à-dire AUCUN résident
        ne monte jamais en Haute-Ville, ce qui a exactement l'air d'un choix.
   C'est la même famille que « la montée arrivait dans un mur » du 426.
   ═══════════════════════════════════════════════════════════════════════════ */
section("Valley Town habitée — les endroits où l'on vit");
const spotList = E.townSpots(tw);
ok("la ville a des endroits où s'arrêter", spotList.length > 20, `${spotList.length} endroits`);
{
  const kinds = new Set(spotList.map(s2 => s2.act));
  // Chaque famille d'activité doit exister quelque part, sinon la moitié des
  // répliques écrites ne sortira jamais — et rien ne le dira.
  const want = ["sit", "fountain", "kiosk", "stall", "well", "grave", "pier", "view", "window", "board", "statue", "pray"];
  const missing = want.filter(k => !kinds.has(k));
  ok("chaque activité a au moins un endroit", missing.length === 0, missing.join(" "));
}
{
  const bad = spotList.filter(s2 => !walkable(s2.x, s2.y));
  ok("aucun endroit n'est sur une case bloquée", bad.length === 0, bad.slice(0, 8).map(s2 => `${s2.act}(${s2.x},${s2.y})`).join(" "));
}
{
  /* ⚠️⚠️ ZIP 428 — LA VILLE EST-ELLE HABITÉE PARTOUT, OU SEULEMENT LÀ OÙ LE
     GÉNÉRATEUR A POSÉ DU MOBILIER ? C'est le contrôle qui manquait au 427, et
     son absence se voyait : sur 48 blocs ouverts de 28×28, TRENTE-TROIS
     n'avaient aucun endroit de vie. Le verger, le lac, les artisans, la foire,
     le parc et toutes les avenues étaient du décor traversé, jamais habité.
     Rien ne le disait, parce que ce n'est un défaut d'AUCUNE ligne de code :
     c'est un défaut de la SOMME, et seule une mesure agrégée le voit. */
  const cell = 28;
  const grid = new Map();
  for (const s2 of spotList) grid.set(`${Math.floor(s2.x / cell)},${Math.floor(s2.y / cell)}`, true);
  /* ⚠️⚠️ ON NE COMPTE QUE LES BLOCS BÂTIS, ET CETTE DÉFINITION EST LE CŒUR DU
     CONTRÔLE. Premier jet : « tout bloc praticable doit avoir un endroit de
     vie ». Il en trouvait dix-huit vides — et en les regardant, ils sont tous
     de la PELOUSE NUE. Valley Town occupe une fraction de sa carte de 224×168 ;
     le reste est de la prairie que personne n'a encore aménagée (c'est écrit
     noir sur blanc dans CLAUDE.md §13 : « que met-on dans le sud-est ? »). Y
     poser des endroits pour verdir un compteur, c'est fabriquer des résidents
     qui vont contempler un champ vide — du remplissage, exactement ce que ce
     projet refuse.
     Un bloc est donc un QUARTIER s'il porte de l'aménagement : au moins 15 %
     de ses cases praticables ne sont pas de l'herbe (dallage, chemin, parvis).
     Ce que le contrôle dit alors est ce qu'on veut vraiment savoir : « tout
     endroit que quelqu'un a construit a-t-il une raison qu'on y aille ? » */
  /* ⚠️⚠️ ZIP 440 — UNE TROISIÈME CATÉGORIE : LE BOIS, HORS COMPTE LUI AUSSI, ET
     LA RAISON VAUT D'ÊTRE ÉCRITE. Le sentier de la rive est traverse le coin
     sud-est ; il y apporte assez de gravier pour faire passer son bloc au-dessus
     du seuil de 15 %, et le contrôle a réclamé « une raison qu'on y aille » —
     alors que la raison de ce chemin-là est justement qu'il n'en a pas : « dans
     le narratif c'est pas une zone très fréquentée, ça doit être un peu
     sauvage » (Guillaume, 440). Le seuil n'était pas faux, sa CATÉGORIE l'était :
     il ne connaît que « bâti » et « prairie », et une forêt n'est ni l'un ni
     l'autre. Un chemin qui TRAVERSE n'est pas un quartier, et un bois traversé
     encore moins.
     ⚠️ Le défaut sous-jacent est plus général et vaut d'être nommé : le seuil
     mesure `pavé / praticable`, or les arbres retirent du praticable. Planter
     une forêt AUGMENTE donc le taux d'aménagement d'un bloc sans y construire
     quoi que ce soit. C'est le « seuil absolu sur une grandeur qui dépend du
     décor » du 439, en plus retors — ici c'est le DÉNOMINATEUR qui bouge.
     ⚠️ Le critère appelle `E.townWoodDepth`, il ne la refait pas : le champ vit
     dans le moteur exprès depuis ce zip (voir la note de `townWoodDepth`). */
  let built = 0, meadow = 0, wild = 0; const dead = [];
  for (let by = 0; by * cell < H; by++) for (let bx = 0; bx * cell < W; bx++) {
    let free = 0, paved = 0, under = 0, tot = 0;
    for (let y = by * cell; y < Math.min(H, (by + 1) * cell); y++)
      for (let x = bx * cell; x < Math.min(W, (bx + 1) * cell); x++) {
        tot++;
        if (E.townWoodDepth(x, y) > 0) under++;
        if (!walkable(x, y)) continue;
        free++;
        if (tw.ground[idx(x, y)] !== C.G_GRASS) paved++;
      }
    if (free <= cell * cell / 4) continue;
    if (under >= tot * 0.15) { wild++; continue; }
    if (paved < free * 0.15) { meadow++; continue; }
    built++; if (!grid.has(`${bx},${by}`)) dead.push(`${bx},${by}`);
  }
  ok(`chaque quartier bâti a une raison qu'on y aille (${built - dead.length}/${built})`,
     dead.length === 0, (dead.length ? `blocs bâtis sans endroit : ${dead.join(" ")} · ` : "")
     + `${meadow} blocs de prairie non aménagée et ${wild} de bois, hors compte`);
  /* ⚠️ ET LA RÉPARTITION COMPTE AUTANT QUE LA COUVERTURE. Le tirage d'une
     destination est uniforme sur cette liste : une famille d'endroits
     sur-représentée devient l'endroit où tout le monde va. Au 427, seize des
     soixante et un endroits étaient des TOMBES — un quart de la vie sociale de
     Valley Town se passait au cimetière, sans que ce soit l'intention de
     personne. */
  /* ⚠️ ON COMPTE LES DESTINATIONS, PAS LES POINTS — et la nuance est arrivée
     avec les bancs à trois places (429). Trois places sur le MÊME banc, c'est
     un seul endroit où aller : les compter trois fois faisait mécaniquement
     passer « sit » à 36 % et rougir le contrôle sur un changement qui, lui,
     était bon. Un déséquilibre de VARIÉTÉ se mesure en lieux distincts. */
  const byAct = new Map(), seen2 = new Set();
  for (const s2 of spotList) {
    const key = s2.act === "sit" ? `sit@${s2.bx},${s2.by}` : `${s2.act}@${s2.x},${s2.y}`;
    if (seen2.has(key)) continue;
    seen2.add(key);
    byAct.set(s2.act, (byAct.get(s2.act) || 0) + 1);
  }
  const dests = seen2.size;
  const worst = [...byAct.entries()].sort((a2, b2) => b2[1] - a2[1])[0];
  ok("aucune activité n'écrase toutes les autres", worst[1] <= dests * 0.2,
     `la plus fréquente : ${worst[0]} ${worst[1]}/${dests} destinations (${(100 * worst[1] / dests).toFixed(0)} %)`);
}
{
  const bad = spotList.filter(s2 => !seen[idx(s2.x, s2.y)]);
  ok("tous les endroits sont ATTEIGNABLES depuis la gare", bad.length === 0, bad.slice(0, 8).map(s2 => `${s2.act}(${s2.x},${s2.y})`).join(" "));
}
{
  /* Une assise doit désigner un VRAI banc, ADJACENT à la case où l'on se tient.
     ⚠️ « Juste au nord » était la règle du 427, et elle rendait inutilisables
     les trois bancs de la promenade du lac (dont le sud est l'eau) — voir
     E.townSpots. On vérifie donc l'adjacence, pas une direction. */
  /* ⚠️ ZIP 429 — LE CRITÈRE EST « À PORTÉE DU BANC », plus « collé au banc ».
     Une place est un DÉCALAGE le long d'un sprite de 40 px : on rejoint la
     place de gauche par la case de gauche, qui n'est plus adjacente à la case
     du banc. Ce qu'il faut vraiment garantir, c'est qu'on ne s'assoit pas sur
     un banc situé à l'autre bout de la rue. */
  const bad = (spotList.filter(s2 => s2.act === "sit")).filter(s2 => {
    if (s2.bx === undefined || s2.seat === undefined) return true;
    if (Math.abs(s2.bx - s2.x) > 2 || Math.abs(s2.by - s2.y) > 1) return true;
    return !tw.props.some(pr => pr.kind === "bench" && pr.x === s2.bx && pr.y === s2.by);
  });
  ok("chaque assise correspond à un vrai banc, à portée", bad.length === 0, bad.slice(0, 6).map(s2 => `(${s2.x},${s2.y})`).join(" "));
  {
    // ⚠️ ET DEUX PLACES DU MÊME BANC NE PARTAGENT PAS LEUR POINT D'ATTENTE :
    // sinon deux résidents visent la même case, s'y poussent, et l'un des deux
    // « s'assoit » sur la place de l'autre. Silencieux, et très visible.
    const seen3 = new Set(); const dup = [];
    for (const s2 of spotList) {
      if (s2.act !== "sit") continue;
      const k = `${s2.x},${s2.y}`;
      if (seen3.has(k)) dup.push(k); else seen3.add(k);
    }
    ok("deux places d'un banc ne se marchent pas dessus", dup.length === 0, dup.slice(0, 6).join(" "));
  }
  /* ⚠️ ET TOUS LES BANCS DE LA VILLE DOIVENT ÊTRE ASSIABLES. C'est le contrôle
     que le 427 n'avait pas : il vérifiait que chaque assise a un banc, jamais
     que chaque banc a une assise. Trois bancs morts au bord du lac ont vécu un
     zip entier dans cet angle. */
  const benches = tw.props.filter(pr => pr.kind === "bench");
  const seated = new Set(spotList.filter(s2 => s2.act === "sit").map(s2 => `${s2.bx},${s2.by}`));
  const orphan = benches.filter(pr => !seated.has(`${pr.x},${pr.y}`));
  ok(`les ${benches.length} bancs de la ville sont tous assiables`, orphan.length === 0,
     orphan.slice(0, 6).map(pr => `(${pr.x},${pr.y})`).join(" "));
}
{
  /* ⚠️ AUCUN MEUBLE DEVANT UNE PORTE DE COMMERCE — la version « ville » du
     garde-fou du tribunal (426), où les colonnes du couloir muraient six pièces
     sur dix-sept. Les portes sont au MILIEU de la façade sud (c'est ce que
     suppose nearCivicDoor) : on vérifie les trois cases devant chacune. */
  /* ⚠️ 2026-09-27 : la porte PEINTE d'un commerce n'est plus forcément au milieu
     (la Maison Garfield remplit son rectangle, sa porte vitrée tombe en x+5,8) :
     on vérifie devant ELLE — les cases sous son cadre, ± une. */
  const bad = [];
  const shopOf = (b) => Object.values(C.TOWN_SHOP_MODELS).find(m => C.townShopSite(m) === b);
  for (const [name, b] of [["boutique", C.TOWN_BOUTIQUE], ["salon", C.TOWN_SALON], ["tribunal", C.TOWN_COURT], ["gare", C.TOWN_STATION]]) {
    const sm = shopOf(b);
    const dx = sm ? Math.floor(C.townShopDoorX(sm)) : b.x + Math.floor(b.w / 2);
    for (let k = -1; k <= 1; k++) for (let dy = 1; dy <= 2; dy++) {
      if (!walkable(dx + k, b.y + b.h + dy - 1)) bad.push(`${name}(${dx + k},${b.y + b.h + dy - 1})`);
    }
  }
  ok("aucun meuble ne bouche l'entrée d'un commerce", bad.length === 0, bad.slice(0, 8).join(" "));
}

section("Valley Town habitée — LA NAVIGATION, MESURÉE EN MARCHANT");
/* ═══════════════════════════════════════════════════════════════════════════
   ⚠️⚠️ ZIP 428 — CE CHAPITRE A REMPLACÉ « LES ITINÉRAIRES D'ESCALIER », ET LE
   REMPLACEMENT EST LA LEÇON. Le 427 vérifiait ici que `townStairRoute`
   produisait des paliers praticables — ce qui était VRAI, et qui n'a jamais
   empêché quatre trajets sur cinq d'échouer. Le banc contrôlait la seule chose
   qui marchait déjà.
   Ce qu'il faut contrôler, c'est CE QU'ON PROMET AU JOUEUR : « les résidents se
   déplacent en ville ». Donc on ne vérifie plus une table intermédiaire, on
   REJOUE LE DÉPLACEMENT — le vrai suiveur, la vraie boîte de collision, la
   vraie règle de dénivelé, à 60 images par seconde — et on compte les arrivées.
   ⚠️ Et c'est la seule forme de contrôle qui aurait attrapé le défaut du 427 :
   aucune assertion sur une structure de données ne pouvait le voir.
   ═══════════════════════════════════════════════════════════════════════════ */
const elevAt = (x, y) => tw.elev[idx(Math.round(x), Math.round(y))];
{
  const nav = E.townNav(tw);
  ok("la grille de navigation sort du moteur", !!nav && nav.walk.length === W * H);
  /* Les POCHES. La ville doit en avoir UNE qui contient tout ce qui compte :
     une seconde poche habitable serait une partie de la ville où l'on ne peut
     ni entrer ni sortir, et personne ne le verrait avant d'y aller. */
  const sizes = new Map();
  for (let i = 0; i < nav.comp.length; i++) if (nav.comp[i] >= 0) sizes.set(nav.comp[i], (sizes.get(nav.comp[i]) || 0) + 1);
  const ranked = [...sizes.entries()].sort((p, q) => q[1] - p[1]);
  const strays = ranked.slice(1).filter(([, n]) => n > 8);
  ok("la ville tient dans une seule poche praticable", strays.length === 0,
     `principale ${ranked[0][1]} cases` + (strays.length ? ` · îlots : ${strays.map(([, n]) => n).join(",")}` : ""));
  const spawnComp = nav.comp[idx(Math.round(C.TOWN_SPAWN.x), Math.round(C.TOWN_SPAWN.y))];
  ok("le quai est dans la poche principale", spawnComp === ranked[0][0]);
}
/* ---- LE VRAI SUIVEUR, RECOPIÉ DEPUIS townResidentRoam ----------------------
   ⚠️ C'EST UNE DUPLICATION, ELLE EST ASSUMÉE, ET ELLE EST SIGNALÉE. Le suiveur
   vit dans le composant React, donc il n'est pas importable. La recopier, c'est
   accepter qu'elle puisse diverger — mais un banc qui simulerait un déplacement
   IDÉALISÉ ne vaudrait rien : il validerait des chemins que le jeu ne parcourt
   pas, c'est-à-dire exactement le stub menteur du §10. Les trois lignes qui
   comptent (boîte de collision, dénivelé relu par axe, recalage sur le point de
   passage) sont donc ici mot pour mot. */
function elevBox(x, y) {
  const fx = Math.floor(x), fy = Math.floor(y);
  if (fx < 0 || fy < 0 || fx >= W || fy >= H) return 0;
  return tw.elev[idx(fx, fy)];
}
/* ⚠️⚠️ 2026-09-01 — LA SEMELLE VIENT DE `C.bodyPoints`, ELLE N'EST PLUS
   RECOPIÉE ICI. Ce banc portait sa propre copie de `[x ± 0,3] × [y … y+0,35]` :
   elle était juste, elle était la septième, et le jour où le jeu a corrigé la
   sienne elle serait devenue le banc qui mesure un autre programme (§10). */
function canStandSim(x, y, fromE) {
  for (const [px, py] of C.bodyPoints(x, y)) {
    const fx = Math.floor(px), fy = Math.floor(py);
    if (fx < 0 || fy < 0 || fx >= W || fy >= H) return false;
    if (!walkable(fx, fy)) return false;
    if (fromE !== undefined && Math.abs(E.townLevelE(tw, fx, fy, fromE) - fromE) > C.TOWN_STEP_MAX) return false;
  }
  return true;
}
/* 2026-09-27 (nuit) — le NIVEAU du marcheur (grand escalier), suivi pas à pas
   comme dans le jeu (`townLvl`, FermeGame.js). */
const lvlOf = (x, y, ref) => E.townLevelE(tw, Math.floor(C.footX(x)), Math.floor(C.footY(y)), ref);
// Combien d'images passées SUR la marche du pont, et SOUS elle (sur la chaussée).
const bridgeUse = { over: 0, under: 0 };
function walkTo(from, sp) {
  let lv = lvlOf(from.x, from.y, from.e);
  let legs = E.townFindPath(tw, from.x, from.y, sp.x, sp.y, undefined, lv);
  if (!legs || !legs.length) return { ok: false, why: "aucun chemin" };
  let x = from.x, y = from.y, li = 0, stuck = 0, t = 0, tries = 0;
  const DT = 1 / 60, speed = C.VISITOR_SPEED * 0.7 * 0.9;
  while (t < 240) {
    const tgt = legs[li];
    const dx = tgt.x - x, dy = tgt.y - y, d = Math.hypot(dx, dy);
    if (d < C.TOWN_WP_ARRIVE) {           // recalage : voir townResidentRoam
      x = tgt.x; y = tgt.y; li++;
      if (li >= legs.length) return { ok: true, t, wp: legs.length };
      continue;
    }
    const s = speed * DT, ux = dx / d, uy = dy / d;
    // Les deux conditions de townResidentRoam (428) : la boîte est valide vue
    // de la position PRÉCÉDENTE, et valide vue D'ELLE-MÊME.
    const e0 = lvlOf(x, y, lv);
    const canGo = (px, py) => canStandSim(px, py, e0) && canStandSim(px, py, lvlOf(px, py, e0));
    const wasX = x, wasY = y;
    const nx = x + ux * s;
    if (canGo(nx, y)) x = nx;
    const ny = y + uy * s;
    if (canGo(x, ny)) y = ny;
    // Le rattrapage en diagonale : voir la note de townResidentRoam (428).
    if (x === wasX && y === wasY && canGo(nx, ny)) { x = nx; y = ny; }
    lv = lvlOf(x, y, e0);
    if (C.townOverpassCell(Math.floor(C.footX(x)), Math.floor(C.footY(y)))) { if (lv > 0.5) bridgeUse.over++; else bridgeUse.under++; }
    /* ⚠️ « AVANCER » SE MESURE (2026-09-01) : voir la note du même nom dans
       townResidentRoam. Un pas nul sur un axe rendait `moved` vrai et le garde
       anti-blocage ne se déclenchait jamais — le banc rendait « jamais arrivé »
       là où il aurait dû rendre « bloqué », c'est-à-dire un diagnostic faux. */
    const moved = Math.abs(x - wasX) + Math.abs(y - wasY) > s * 0.01;
    if (!moved) {
      stuck += DT;
      // Le recalcul du garde anti-blocage, borné comme dans le jeu.
      if (stuck > 1.2 && tries < C.TOWN_REPATH_TRIES) {
        tries++; stuck = 0;
        const again = E.townFindPath(tw, x, y, sp.x, sp.y, undefined, lv);
        if (again && again.length) { legs = again; li = 0; continue; }
      }
      if (stuck > 2.4) return { ok: false, why: `bloqué en (${x.toFixed(1)},${y.toFixed(1)}) vers ${sp.act}(${sp.x},${sp.y})` };
    } else stuck = 0;
    t += DT;
  }
  return { ok: false, why: "jamais arrivé" };
}
{
  /* ⚠️⚠️ LE CONTRÔLE QUI COMPTE, ET IL EST EXHAUSTIF : chaque endroit vers
     chaque autre. C'est ~3 700 trajets rejoués image par image, quelques
     secondes de calcul, et c'est le prix d'une réponse qui n'est pas un
     échantillon. Le 427 aurait affiché 24 % ici. */
  const spawn = { x: C.TOWN_SPAWN.x, y: C.TOWN_SPAWN.y };
  let done = 0, tot = 0; const why = [];
  for (const sp of spotList) { tot++; const r = walkTo(spawn, sp); if (r.ok) done++; else why.push(r.why); }
  ok(`depuis le quai, on atteint les ${tot} endroits`, done === tot, `${done}/${tot}` + (why.length ? " · " + why.slice(0, 3).join(" · ") : ""));
  let d2 = 0, t2 = 0; const why2 = []; const wps = [];
  for (const a2 of spotList) for (const b2 of spotList) {
    if (a2 === b2) continue;
    t2++; const r = walkTo(a2, b2);
    /* ⚠️ UN ÉCHEC DOIT DIRE D'OÙ À OÙ (2026-09-01). « jamais arrivé » trois fois
       de suite sur 21 170 trajets ne se cherche pas : il faut la paire. */
    if (r.ok) { d2++; wps.push(r.wp); }
    else if (why2.length < 4) why2.push(`${a2.act}(${a2.x},${a2.y})→${b2.act}(${b2.x},${b2.y}) : ${r.why}`);
  }
  const rate = 100 * d2 / t2;
  /* ⚠️ LE SEUIL EST À 100 %, ET C'EST DÉLIBÉRÉ. Il a été tenu par cinq
     corrections successives au 428, chacune trouvée PAR CE CONTRÔLE et par
     aucun autre : l'heuristique inconsistante, le tas qui débordait en silence,
     l'altitude de référence décalée d'un échantillon, la réduction qui pouvait
     ne plus avancer, et la position dont on ne peut plus repartir. Aucune n'a
     jamais levé la moindre erreur. Descendre le seuil « pour laisser du bruit »
     reviendrait à s'interdire de les revoir : à 24 % (le taux du 427) comme à
     99 %, ce banc dirait OK. Le taux est soit parfait, soit à comprendre. */
  ok(`d'un endroit à un autre : ${rate.toFixed(1)} % d'arrivées`, d2 === t2, `${d2}/${t2}` + (why2.length ? " · " + why2.join(" · ") : ""));
  wps.sort((p, q) => p - q);
  /* ⚠️ LE NOMBRE DE POINTS DE PASSAGE EST UN CONTRÔLE RÉSEAU, PAS ESTHÉTIQUE.
     Un chemin rendu case par case tiendrait dans le même message (la taille
     n'est pas facturée, §3) mais donnerait un PNJ qui zigzague de centre de
     case en centre de case chez l'invité, qui rejoue la ligne brisée telle
     quelle. Si ce chiffre explose, c'est que la réduction ne réduit plus. */
  ok("les chemins sont réduits à quelques points de passage", wps[wps.length - 1] <= 30,
     `médiane ${wps[wps.length >> 1]}, max ${wps[wps.length - 1]}`);
}
{
  /* 2026-09-27 (nuit) — LE PONT DU GRAND ESCALIER SERT DANS LES DEUX SENS : sur
     tous les trajets rejoués ci-dessus, des habitants passent SUR la marche qui
     enjambe le boulevard (on monte à l'église) et d'autres DESSOUS (on longe le
     boulevard). Si l'un des deux comptes tombait à zéro, le pont serait devenu,
     pour la navigation, un mur ou un trou — sans une erreur. */
  ok("les habitants passent sur le pont du grand escalier ET dessous", bridgeUse.over > 0 && bridgeUse.under > 0,
     `${bridgeUse.over} images sur la marche, ${bridgeUse.under} sur la chaussée dessous`);
}
{
  // Les endroits EN HAUTEUR gardent leur contrôle propre : c'est le seul dont
  // l'échec est parfaitement silencieux (« personne ne monte jamais » a l'air
  // d'un choix de conception, pas d'un bogue). Il ne teste plus une table
  // d'itinéraires, il fait monter quelqu'un.
  const spawn = { x: C.TOWN_SPAWN.x, y: C.TOWN_SPAWN.y };
  const highSpots = spotList.filter(s2 => elevAt(s2.x, s2.y) > 0.01);
  ok("il y a bien des endroits en hauteur", highSpots.length > 0, `${highSpots.length}`);
  const bad = highSpots.filter(sp => !walkTo(spawn, sp).ok);
  ok(`on monte réellement vers les ${highSpots.length} endroits en hauteur`, bad.length === 0,
     bad.slice(0, 5).map(s2 => `${s2.act}(${s2.x},${s2.y})`).join(" · "));
}
{
  // Les paliers d'escalier restent contrôlés pour eux-mêmes : ils sont le seul
  // endroit où la carte peut rendre la Haute-Ville inaccessible d'un coup.
  const bad = [];
  for (const st of C.TOWN_STAIRS) {
    const cx = st.dir === "e" ? st.x - 1 : st.x + ((st.w - 1) >> 1);
    const cy = st.dir === "e" ? st.y + ((st.w - 1) >> 1) : st.y + st.len;
    const hx = st.dir === "e" ? st.x + st.len : st.x + ((st.w - 1) >> 1);
    const hy = st.dir === "e" ? st.y + ((st.w - 1) >> 1) : st.y - 1;
    for (const [tag, x, y, want] of [["bas", cx, cy, st.from], ["haut", hx, hy, st.to]]) {
      if (!walkable(x, y)) bad.push(`${tag}(${x},${y}) bloqué`);
      else if (Math.abs(tw.elev[idx(x, y)] - want) > 0.01) bad.push(`${tag}(${x},${y}) alt ${tw.elev[idx(x, y)]}≠${want}`);
    }
  }
  ok("chaque volée a deux paliers libres, à la bonne altitude", bad.length === 0, bad.join(" · "));
}

section("Valley Town — le marché du champ de foire (430)");
{
  /* ⚠️⚠️ CE QU'ON VÉRIFIE ICI EST LA SEULE CHOSE QUI PUISSE CASSER EN SILENCE :
     que le cours soit une PURE FONCTION DU JOUR. Tout le reste du marché
     (l'or, les stocks) est arbitré par l'hôte et se voit tout de suite si
     c'est faux. Le cours, lui, est calculé SÉPARÉMENT chez chaque joueur — si
     deux clients ne trouvaient pas le même chiffre, chacun aurait un écran
     parfaitement cohérent avec lui-même et ils se disputeraient sur le prix du
     blé sans qu'aucune erreur ne soit levée. C'est le défaut le plus cher
     possible pour un jeu à deux, et le moins visible. */
  let stable = true, inRange = true, floored = true;
  for (let day = 1; day <= 400; day++) {
    for (const fam of E.MARKET_FAMILIES) {
      const a = E.marketRate(day, fam), b = E.marketRate(day, fam);
      if (a !== b) stable = false;                       // déterminisme strict
      if (a < 1 || a > 1 + C.MARKET_SPREAD + 0.001) inRange = false;
    }
  }
  ok("le cours est déterministe (même jour, même famille, même prix)", stable);
  /* ══════════════════════════════════════════════════════════════════════════
     ZIP 444 — LE COURS EST BIT À BIT CELUI DU 430, ET CE CONTRÔLE A DÉMÉNAGÉ.
     ──────────────────────────────────────────────────────────────────────────
     ⚠️⚠️ IL VIVAIT DANS `verify-enquete.mjs`, QUI A ÉTÉ SUPPRIMÉ AVEC L'ENQUÊTE
     — ET IL NE PROTÉGEAIT PAS L'ENQUÊTE, IL PROTÉGEAIT LE MARCHÉ. Le 442 l'avait
     écrit parce qu'il ajoutait un troisième argument à `marketRate` ; le 444 a
     retiré cet argument, ce qui est exactement le moment où l'on casse quelque
     chose sans s'en apercevoir. Le laisser mourir avec son banc aurait été le
     défaut nommé en tête de `CLAUDE.md` : *un banc qui disparaît emporte la
     grandeur qu'il mesurait, et personne ne s'en aperçoit puisque plus personne
     ne la mesure.* On déplace ce qui protège le code qui reste.
     ⚠️ LA FORMULE DE RÉFÉRENCE EST RÉÉCRITE ICI, À LA MAIN, ET C'EST LE POINT :
     *on ne mesure pas un trajet avec l'outil qui l'a produit* (verify-taxi,
     433). Si `marketRate` dérive, cette copie-ci ne dérivera pas avec elle. */
  {
    const span = Math.round(C.MARKET_SPREAD * 100);
    const ref430 = (day, fi) => {
      const h = E.marketHash(day, fi);
      let pct = h % (span + 1);
      if (E.isMarketDay(day)) pct = Math.max(pct, span - (h % Math.max(1, Math.round(span / 3))));
      return 1 + pct / 100;
    };
    let diff = 0, n = 0;
    for (let d = 1; d <= 1000; d++) for (let fi = 0; fi < E.MARKET_FAMILIES.length; fi++) {
      n++;
      if (Math.abs(E.marketRate(d, E.MARKET_FAMILIES[fi]) - ref430(d, fi)) > 1e-9) diff++;
    }
    ok(`⚠️⚠️ le cours est BIT À BIT celui du 430 (${n} couples jour × famille)`, diff === 0);
    /* ⚠️ ET AUCUNE QUÊTE NE PEUT PLUS LE DÉPLACER. `marketRate` et `marketApply`
       ne prennent plus de troisième argument : un appelant qui en passerait un
       serait ignoré en silence, ce qui est pire que refusé. On vérifie donc que
       l'argument surnuméraire ne CHANGE RIEN — c'est la seule façon de dire
       « cette porte est bien murée » plutôt que « on ne l'ouvre plus ». */
    let ignored = true;
    for (let d = 1; d <= 200; d++) for (const f of E.MARKET_FAMILIES)
      if (E.marketRate(d, f, { lo: -0.5, mult: 2 }) !== E.marketRate(d, f)) ignored = false;
    ok("⚠️ un modificateur passé à `marketRate` ne peut RIEN déplacer", ignored);
    ok("⚠️ le plancher « jamais moins qu'au bac » tient sans argument",
       E.marketApply(100, 0.2) === 100 && E.marketApply(100, 1.3) === 130);
  }

  ok(`le cours reste dans [0 ; +${Math.round(C.MARKET_SPREAD * 100)} %]`, inRange);
  /* ⚠️ LE PLANCHER EST UNE PROMESSE FAITE AU JOUEUR, pas une conséquence : le
     texte du marché dit « jamais moins que le bac ». Un arrondi malheureux sur
     un article à 3 or suffirait à en faire un mensonge. */
  for (let day = 1; day <= 200; day++) {
    for (const [item, base] of [["crop", 3], ["berry", 1], ["wood", 2], ["fish", 7], ["product", 125]]) {
      if (E.marketPrice(day, item, base) < base) floored = false;
    }
  }
  ok("le marché ne paie JAMAIS moins que le bac de la ferme", floored);
  {
    // Le jour de marché doit exister, revenir régulièrement, et payer mieux
    // qu'un jour ordinaire EN MOYENNE — sans quoi l'événement n'en est pas un.
    let mdays = 0, sumM = 0, sumN = 0, nN = 0;
    for (let day = 1; day <= 700; day++) {
      const r = E.MARKET_FAMILIES.reduce((a2, f2) => a2 + E.marketRate(day, f2), 0) / E.MARKET_FAMILIES.length;
      if (E.isMarketDay(day)) { mdays++; sumM += r; } else { sumN += r; nN++; }
    }
    ok("il y a bien un jour de marché par semaine", mdays === Math.floor(700 / C.MARKET_DAY_EVERY), `${mdays} sur 700 jours`);
    ok("un jour de marché paie mieux qu'un jour ordinaire", sumM / mdays > sumN / nN,
       `${((sumM / mdays - 1) * 100).toFixed(1)} % contre ${((sumN / nN - 1) * 100).toFixed(1)} %`);
  }
  {
    /* ⚠️ TOUT CE QUI SE VEND AU BAC DOIT SE VENDRE AU MARCHÉ. Une famille
       oubliée dans `marketFamilyOf` ne lève rien : elle se vend simplement au
       prix de la ferme, en ville, pour toujours — et le joueur conclut que le
       marché « ne marche pas pour le poisson ». */
    const sellable = ["crop", "fish", "sea", "product", "berry", "fruit", "wood", "stone"];
    const orphan = sellable.filter(i2 => !E.marketFamilyOf(i2));
    ok("chaque article vendable au bac a une famille au marché", orphan.length === 0, orphan.join(" "));
  }
  {
    // Le champ de foire doit être ATTEIGNABLE et sa zone de vente praticable :
    // un marché où l'on ne peut pas se tenir est un menu qui ne s'ouvre jamais.
    const mk = C.TOWN_MARKET;
    const cx2 = mk.x + (mk.w >> 1), cy2 = mk.y + (mk.h >> 1);
    ok("on atteint le centre du champ de foire depuis la gare", !!seen[idx(cx2, cy2)], `(${cx2},${cy2})`);
    const stalls = tw.props.filter(pr => pr.kind === "stall");
    ok("le champ de foire a bien ses étals", stalls.length >= 6, `${stalls.length} étals`);
    /* ⚠️⚠️ ZIP 431 — LA ZONE AVANT LES DISTANCES, ET CE CONTRÔLE VAUT PLUS QUE
       TOUS LES AUTRES DE CETTE SECTION. Le champ de foire occupe x∈[34;68],
       y∈[70;104] en coordonnées de VILLE. La ferme fait 180×140 : ces mêmes
       coordonnées existent chez elle, au milieu des champs. Tant que
       `atMarket` ne lisait que px/py, un fermier planté au bon endroit de son
       pré passait le contrôle « je suis au marché » — et depuis ce zip, ce
       contrôle est la SEULE chose qui interdit de vendre depuis la ferme.
       C'est le piège des deux cartes (§4 de CLAUDE.md) dans sa forme la plus
       chère, et il ne lève évidemment aucune erreur. */
    const inside = { px: cx2, py: cy2 };
    ok("on vend au centre du champ de foire", E.atMarket({ ...inside, pz: "town" }));
    ok("⚠️ la MÊME position, mais à la ferme, ne vend pas", !E.atMarket({ ...inside, pz: "farm" }));
    ok("une requête sans zone est refusée (échec fermé)", !E.atMarket(inside));
    ok("hors du champ de foire, on ne vend pas", !E.atMarket({ px: C.TOWN_SPAWN.x, py: C.TOWN_SPAWN.y, pz: "town" }));
    /* ⚠️ CHAQUE MÉTIER D'ÉTAL DOIT AVOIR SON SPRITE. Le générateur distribue
       des indices dans TOWN_STALL_TRADES ; un rendu qui modulerait sur une
       autre longueur poserait des cases SOLIDES SANS DESSIN — un mur invisible,
       le défaut du 425, recréé par une constante recopiée. */
    ok("aucun étal ne sort de la table des métiers",
       stalls.every(pr => (pr.v | 0) >= 0 && (pr.v | 0) < C.TOWN_STALL_TRADES.length),
       `${C.TOWN_STALL_TRADES.length} métiers`);
    ok("deux étals voisins ne font pas le même métier", (() => {
      const rows = {};
      for (const s2 of stalls) (rows[s2.y] = rows[s2.y] || []).push(s2);
      for (const list of Object.values(rows)) {
        list.sort((a, b) => a.x - b.x);
        for (let k = 0; k + 1 < list.length; k++) if (list[k].v === list[k + 1].v) return false;
      }
      return true;
    })());
    /* L'arche : DEUX poteaux solides, et on passe ENTRE eux. Un seul prop
       (donc une seule case) serait un portique infranchissable ; zéro case
       solide serait un décor traversable, que le contrôle du dessus refuse. */
    const arch = tw.props.filter(pr => pr.kind === "marketArch");
    ok("l'arche du marché a ses deux poteaux", arch.length === 2, `${arch.length}`);
    ok("on passe sous l'arche", arch.length === 2 && (() => {
      const [a, b] = arch.sort((p, q) => p.x - q.x);
      if (a.y !== b.y || b.x - a.x < 2) return false;
      for (let x = a.x + 1; x < b.x; x++) if (tw.solid[idx(x, a.y)]) return false;
      return true;
    })());
  }
  {
    /* ⚠️⚠️ ZIP 431 — TOUT CE QUI SE VEND DOIT ÊTRE VENDABLE AU MARCHÉ, parce
       que c'est devenu le SEUL guichet. Un article oublié dans `marketFamilyOf`
       ne lève rien : il se vend simplement au prix de la ferme, pour toujours,
       et le joueur conclut que « le marché ne marche pas pour la farine ». */
    const sellable = ["crop", "fish", "sea", "product", "berry", "fruit", "wood", "stone",
                      "gem", "flour", "sugar", "commonFish", "commonAnimal", "craft",
                      "orchardFruit", "fruitProduct"];
    const orphan = sellable.filter(i2 => !E.marketFamilyOf(i2));
    ok("les seize sortes de marchandise ont une famille au marché", orphan.length === 0, orphan.join(" "));
    ok("la bijouterie n'a délibérément PAS de cote", E.marketFamilyOf("jewelry") === null);
    /* ⚠️ LE PRIX D'UN PRODUIT D'ARTISAN N'A QU'UN SEUL BARÈME depuis le 431 : il
       était écrit dans la requête `sellCraft` (donc invisible du marché). */
    const sh = { crafts: {} };
    const noPrice = E.CRAFT_SELL_ITEMS.filter(k => !(E.craftSellPrice(sh, k) > 0));
    ok("chaque produit d'artisan a un prix", noPrice.length === 0, noPrice.join(" "));
    /* ⚠️ LE VERROU DE VENTE EST UNE LISTE, ET ELLE DOIT COUVRIR LES ANCIENNES
       REQUÊTES. Retirer les boutons de la ferme ne suffit pas : un onglet resté
       ouvert sur la version d'avant enverrait toujours `sell`. */
    for (const k of ["sell", "sellCraft", "sellFruit", "sellFruitProduct", "sellJewelry"]) {
      ok(`« ${k} » est bien traitée comme une vente de produit`, E.isProduceSale({ kind: k }));
    }
    /* ⚠️ ET CELLES QUI DOIVENT RESTER POSSIBLES À LA FERME : vendre à un
       visiteur qui frappe à la porte, c'est rendre service, pas écouler une
       récolte — c'est la seule vente que Guillaume a demandé de garder. */
    for (const k of ["visitorDeal", "visitorSwap", "sellAnimal", "sellDecor"]) {
      ok(`« ${k} » reste possible à la ferme`, !E.isProduceSale({ kind: k }));
    }
  }
  {
    /* ═══════════════════════════════════════════════════════════════════════
       ZIP 431 — ON VEND POUR DE VRAI, ET L'OR ARRIVE.
       ⚠️⚠️ C'EST LE SEUL CONTRÔLE DE CETTE SECTION QUI PORTE SUR DE L'ARGENT,
       et c'est la demande explicite de Guillaume : « attention de ne pas casser
       la mécanique de vente par ces changements (l'argent doit bien être
       récupéré et les opérations sauvegardées) ». Tout le reste de ce fichier
       vérifie des règles ; ici on JOUE la vente et on compte les pièces.
       ⚠️ Le piège que ça attrape est le double crédit : trois résolveurs
       (vergers, produits aux fruits, bijouterie) créditent `shared.money`
       eux-mêmes, les autres renvoient un `moneyDelta` que l'hôte applique. Se
       tromper de famille paierait la vente deux fois — sans erreur, sans trace,
       et l'or est partagé. */
    const mk = C.TOWN_MARKET;
    const HERE = { px: mk.x + (mk.w >> 1), py: mk.y + (mk.h >> 1), pz: "town" };
    const day = 3;
    const mkFarmer = () => {
      const f = E.newFarmer("t1", "Test", "f", 0);
      E.normalizeFarmer(f);
      f.inv.crops[0] = 10; f.inv.wood = 7;
      f.inv.fruits = { strawberry: 13 };
      return f;
    };
    const mkShared = () => ({
      money: 0, totalEarned: 0, gems: C.GEMS.map(() => 0), flour: 4, sugar: 0,
      craftStock: { ...E.newCraftStock(), honey: 3 }, crafts: E.newCrafts(),
      gregStock: { wood: 0, stone: 0, fertilizer: 0, gold: 0, fish: C.FISH.map(() => 0), animals: C.ANIMALS.map(() => 0) },
      station: E.newStationState(),
    });
    /* Une vente = ce que l'hôte applique. On refait ici EXACTEMENT ce que fait
       la branche `townSell` de FermeGame : `s.money += r.moneyDelta`. Si les
       deux divergent un jour, c'est ce contrôle qui ment — d'où la note. */
    const play = (f, s, m) => {
      const r = E.resolveTownSell(f, { ...HERE, ...m }, day, s);
      s.money += r.moneyDelta; s.totalEarned += r.earnedDelta;
      return r;
    };
    {
      const f = mkFarmer(), s = mkShared();
      const r = play(f, s, { item: "crop", crop: 0, n: 4 });
      const unit = E.marketPrice(day, "crop", C.CROPS[0].sell);
      ok("vendre 4 récoltes retire 4 récoltes", f.inv.crops[0] === 6, `${f.inv.crops[0]} restantes`);
      ok("... et crédite exactement le prix du jour", s.money === 4 * unit, `${s.money} or pour 4 × ${unit}`);
      ok("... et compte dans le total gagné", s.totalEarned === s.money);
      ok("... et le gain annoncé est celui payé", r.gain === s.money);
    }
    {
      // Le PANIER : une requête, plusieurs lignes, un seul total.
      const f = mkFarmer(), s = mkShared();
      const r = play(f, s, { lines: [
        { item: "crop", crop: 0, n: 2 },
        { item: "wood", n: 3 },
        { item: "flour", n: 2 },
        { item: "gem", gem: 0, n: 9 },              // stock nul : la ligne ne rapporte rien
      ] });
      const want = 2 * E.marketPrice(day, "crop", C.CROPS[0].sell)
                 + 3 * E.marketPrice(day, "wood", C.WOOD_SELL)
                 + 2 * E.marketPrice(day, "flour", C.FLOUR_SELL);
      ok("le panier vend toutes ses lignes en une requête", s.money === want, `${s.money} attendu ${want}`);
      ok("... et retire chaque stock", f.inv.crops[0] === 8 && f.inv.wood === 4 && s.flour === 2,
         `blé ${f.inv.crops[0]} · bois ${f.inv.wood} · farine ${s.flour}`);
      ok("... et une ligne à stock nul ne casse pas le panier", r.gain === want);
    }
    {
      /* ⚠️ LE DOUBLE CRÉDIT, contrôlé de front. `resolveSellFruit` crédite
         `shared.money` lui-même : si `resolveTownSell` renvoyait AUSSI le total,
         la barquette serait payée deux fois. */
      const f = mkFarmer(), s = mkShared();
      play(f, s, { item: "orchardFruit", fruit: "strawberry", punnet: true, n: 2 });
      const base = 2 * C.punnetPrice("strawberry");
      const want = Math.max(base, Math.ceil(base * E.marketRate(day, "crop")));
      ok("une barquette de verger n'est PAS payée deux fois", s.money === want, `${s.money} attendu ${want}`);
      ok("... et elle coûte bien six fruits pièce", (f.inv.fruits.strawberry | 0) === 13 - 2 * C.PUNNET_SIZE,
         `${f.inv.fruits.strawberry} restants`);
      ok("... et la barquette rapporte plus que six fruits vendus un par un",
         C.punnetPrice("strawberry") > 6 * C.fruitSpec("strawberry").sell);
    }
    {
      const f = mkFarmer(), s = mkShared();
      play(f, s, { item: "craft", craft: "honey", n: 2 });
      const want = 2 * E.marketPrice(day, "craft", E.craftSellPrice(s, "honey"));
      ok("un produit d'artisan se vend au marché", s.money === want, `${s.money} attendu ${want}`);
      ok("... et sort de la réserve commune", (s.craftStock.honey | 0) === 1);
    }
    {
      /* ⚠️ LE REFUS EST LA MOITIÉ DE LA MÉCANIQUE : la vente ne doit RIEN
         changer quand on n'est pas au marché — ni l'or, ni le stock. Un refus
         qui retirerait quand même la marchandise serait le pire bogue possible. */
      const f = mkFarmer(), s = mkShared();
      const r = play(f, s, { item: "crop", crop: 0, n: 4, pz: "farm" });
      ok("depuis la ferme, la vente est refusée", r.toast === "farMarket", r.toast || "aucun message");
      ok("... et RIEN n'a bougé", s.money === 0 && f.inv.crops[0] === 10, `${s.money} or · ${f.inv.crops[0]} blé`);
    }
    {
      // Le plancher, joué : au pire on touche le prix du bac, jamais moins.
      let under = 0;
      for (let d = 1; d <= 120; d++) {
        const f = mkFarmer(), s = mkShared();
        play(f, s, { item: "crop", crop: 0, n: 1 });
        if (s.money < C.CROPS[0].sell) under++;
      }
      ok("sur 120 jours, jamais moins que le bac de la ferme", under === 0, `${under} jours sous le prix`);
    }
  }
}

/* ═══════════════════════════════════════════════════════════════════════════
   2026-10-06 — LE MARCHÉ DE TROIS SAISONS (`E.townMarketWorld`) : le marché ne revient plus au champ de foire ;
   hors hiver il est dans la prairie du nord, sans le froid (ni coin du feu, ni patinoire), et l'ancienne place
   est un dallage entièrement vide.
   ═══════════════════════════════════════════════════════════════════════════ */
section("Valley Town — le marché de trois saisons (hors hiver)");
{
  const mw = E.townMarketWorld(tw), ww0 = E.townWinterWorld(tw), MK = C.TOWN_MARKET, WM = C.TOWN_WINTER_MARKET;
  const inR = (p, r) => p.x >= r.x && p.y >= r.y && p.x < r.x + r.w && p.y < r.y + r.h;
  const PACKED = ["stall", "marketArch", "townWell", "crate", "barrel", "sacks", "flowerCart"];
  ok("le monde du marché est un AUTRE objet que le brut et que l'hiver, et il est mis en cache", mw && mw !== tw && mw !== ww0 && !mw.winter && mw.base === tw && E.townMarketWorld(tw) === mw);
  ok("un monde dérivé redonne son jumeau (jamais un dérivé de dérivé) ; `townSeasonWorld` aiguille les deux", E.townMarketWorld(ww0) === mw && E.townWinterWorld(mw) === ww0 && E.townSeasonWorld(tw, false) === mw && E.townSeasonWorld(tw, true) === ww0);
  ok("rien de prévu n'a été sauté", mw.layerSkipped.length === 0, mw.layerSkipped.join(" ") || "0 saut");
  ok("le rectangle du marché est la prairie, pas le champ de foire", E.townMarketRect(mw) === WM && E.townMarketRect(ww0) === WM && E.townMarketRect(tw) === MK);
  const stalls = mw.props.filter((p) => p.kind === "stall");
  ok("neuf étals, tous dans la prairie, les mêmes qu'en hiver", stalls.length === 9 && stalls.every((p) => inR(p, WM)) && stalls.every((p) => ww0.props.some((q) => q.kind === "stall" && q.x === p.x && q.y === p.y && q.v === p.v)), `${stalls.length} étals`);
  const left = mw.props.filter((p) => inR(p, MK) && PACKED.includes(p.kind));
  ok("l'ancienne place est vide : ni étal, ni arche, ni puits, ni caisses", left.length === 0, left.map((p) => p.kind + "@" + p.x + "," + p.y).join(" ") || "rien");
  ok("…et l'arche et le puits du champ de foire existent bien dans le monde brut (le calque les retire)", tw.props.some((p) => p.kind === "townWell" && inR(p, MK)) && tw.props.some((p) => p.kind === "marketArch" && inR(p, MK)));
  ok("pas de patinoire hors hiver : ni glace, ni bande, ni portillons, ni guirlandes", !mw.rink && !mw.rinkBand && !mw.rinkGate && !mw.rinkGarlands);
  ok("…ni son décor : bande, mâts, chalet des patins", !mw.props.some((p) => p.kind === "rinkBoards" || p.kind === "rinkPole" || (p.kind === "skateChalet" && p.rink)));
  ok("…et l'hiver, lui, les a", !!ww0.rink && ww0.props.some((p) => p.kind === "rinkBoards") && ww0.props.some((p) => p.kind === "rinkPole") && ww0.props.some((p) => p.kind === "skateChalet" && p.rink));
  const fireMk = mw.props.filter((p) => (p.kind === "brazier" || p.kind === "woodpileAxe") && inR(p, WM));
  ok("pas de coin du feu hors hiver (ni brasero, ni tas de bois dans la prairie)", fireMk.length === 0, fireMk.map((p) => p.kind).join(" ") || "rien");
  ok("…le banc du bout de l'allée reste, les lanternes de potence aussi", mw.props.some((p) => p.kind === "bench" && inR(p, WM)) && mw.props.filter((p) => p.kind === "hangLamp" && inR(p, WM)).length === 3);
  ok("…et l'hiver garde son coin du feu", ww0.props.some((p) => p.kind === "brazier" && inR(p, WM)) && ww0.props.some((p) => p.kind === "woodpileAxe" && inR(p, WM)));
  // l'ancienne place : aucune case solide neuve, aucun mur invisible
  let freed = 0, ghost = [];
  for (let i = 0; i < W * H; i++) {
    if (mw.solid[i] && !tw.solid[i] && !mw.props.some((p) => p.y * W + p.x === i)) ghost.push(`(${i % W},${(i / W) | 0})`);
    if (!mw.solid[i] && tw.solid[i]) freed++;
  }
  ok("aucune case solide neuve sans son décor (pas de mur invisible)", ghost.length === 0, ghost.slice(0, 6).join(" ") || "0");
  const packedN = tw.props.filter((p) => inR(p, MK) && PACKED.includes(p.kind)).length;
  // 2026-10-12 : le chalet du lac ne survit pas à l'hiver — son emprise entière (4×2) est rendue avec les décors remballés
  const lakeChalets = tw.props.filter((p) => p.kind === "skateChalet" && !p.rink).length;
  ok("…le chalet du lac a disparu hors hiver (ni décor, ni emprise)", lakeChalets === 0 || !mw.props.some((p) => p.kind === "skateChalet" && !p.rink));
  ok("les cases rendues à l'ancienne place sont celles des décors remballés (et du chalet du lac)", freed === packedN + lakeChalets * C.TOWN_SKATE_CHALET_W * C.TOWN_SKATE_CHALET_H, `${freed} cases, ${packedN} décors, ${lakeChalets} chalet`);
  // le parcours, depuis la descente du train
  const seenM = new Uint8Array(W * H);
  const walkM = (x, y) => {
    if (x < 0 || y < 0 || x >= W || y >= H || railBlocked(x, y)) return false;
    const i = idx(x, y);
    if (mw.solid[i] && !(mw.soft && mw.soft[i])) return false;
    if (mw.ground[i] === C.G_WATER) return false;
    const o = mw.objects[i];
    return !(o === C.O_TREE || o === C.O_TREE2 || o === C.O_STUMP);
  };
  {
    const sx = Math.round(C.TOWN_SPAWN.x), sy = Math.round(C.TOWN_SPAWN.y), q = [[sx, sy]]; seenM[idx(sx, sy)] = 1;
    while (q.length) {
      const [x, y] = q.pop(), e0 = mw.elev[idx(x, y)];
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = x + dx, ny = y + dy;
        if (!walkM(nx, ny) || seenM[idx(nx, ny)] || Math.abs(mw.elev[idx(nx, ny)] - e0) > C.TOWN_STEP_MAX) continue;
        seenM[idx(nx, ny)] = 1; q.push([nx, ny]);
      }
    }
  }
  const reachM = (x, y) => x >= 0 && y >= 0 && x < W && y < H && !!seenM[idx(x, y)];
  const front = stalls.filter((p) => !reachM(p.x, p.y + 1) && !reachM(p.x, p.y - 1));
  ok("chaque étal s'atteint à pied depuis le quai (devant ou derrière)", front.length === 0, front.map((p) => p.x + "," + p.y).join(" ") || `${stalls.length}/${stalls.length}`);
  ok("l'ancienne place s'atteint (un dallage vide, pas un enclos)", reachM(MK.x + (MK.w >> 1), MK.y + (MK.h >> 1)));
  const lostM = []; for (let i = 0; i < W * H; i++) if (seen[i] && !seenM[i] && !mw.solid[i]) lostM.push(`(${i % W},${(i / W) | 0})`);
  ok("le calque ne ferme aucune case qu'on atteignait dans le monde brut", lostM.length === 0, lostM.slice(0, 6).join(" ") || "0");
  // la vente : la prairie, en toute saison, et plus l'ancienne place
  const AX = C.TOWN_WINTER_MARKET_AX, AXIS = C.TOWN_WINTER_MARKET_AXIS;
  const at = (x, y, w) => E.atMarket({ px: x, py: y, pz: "town" }, w);
  ok("on vend dans l'allée du marché et devant ses étals", at(AX, AXIS, mw) && stalls.every((p) => at(p.x, p.y + 1, mw)));
  ok("…et plus au milieu de l'ancienne place", !at(MK.x + MK.w / 2, MK.y + MK.h / 2, mw));
  // le caillebotis : identique en hiver (sauf la case du brasero, qui y porte ses planches de toute façon)
  let dn = 0, dbad = [], dw = 0;
  for (let i = 0; i < W * H; i++) { if (mw.duck[i]) { dn++; if (mw.solid[i] || mw.ground[i] !== C.G_GRASS || mw.objects[i] !== C.O_NONE) dbad.push(`(${i % W},${(i / W) | 0})`); } if (ww0.duck[i]) dw++; }
  ok("le caillebotis est le même hors hiver (mêmes planches, sur l'herbe libre, aucune sous un décor)", dn === dw && dn > 100 && dbad.length === 0, `${dn} cases / ${dw} l'hiver${dbad.length ? " ; fautives : " + dbad.slice(0, 5).join(" ") : ""}`);
}

/* ═══════════════════════════════════════════════════════════════════════════
   2026-10-05 (nuit) — LE MARCHÉ D'HIVER (`E.townWinterWorld`) : l'hiver, l'esplanade se
   vide (elle deviendra la patinoire) et le marché s'installe dans la prairie du nord.
   ═══════════════════════════════════════════════════════════════════════════ */
section("Valley Town — le marché d'hiver, dans la prairie");
{
  const ww = E.townWinterWorld(tw), MK = C.TOWN_MARKET, WM = C.TOWN_WINTER_MARKET;
  const inR = (p, r) => p.x >= r.x && p.y >= r.y && p.x < r.x + r.w && p.y < r.y + r.h;
  ok("le monde d'hiver est un AUTRE objet (les caches indexés par la carte se reconstruisent)", ww && ww !== tw && ww.winter === true && E.townWinterWorld(tw) === ww);
  ok("rien de prévu n'a été sauté (chaque case du calque était de l'herbe libre)", ww.layerSkipped.length === 0, ww.layerSkipped.join(" ") || "0 saut");
  const sumStalls = tw.props.filter((p) => p.kind === "stall"), winStalls = ww.props.filter((p) => p.kind === "stall");
  ok("l'été ne bouge pas d'un étal (le monde d'été reste celui du générateur)", sumStalls.length === 10 && sumStalls.every((p) => inR(p, MK)), `${sumStalls.length} étals au champ de foire`);
  ok("l'hiver, neuf étals, tous dans la prairie", winStalls.length === 9 && winStalls.every((p) => inR(p, WM)), `${winStalls.length} étals`);
  const left = ww.props.filter((p) => inR(p, MK) && ["stall", "marketArch", "townWell", "crate", "barrel", "sacks", "flowerCart"].includes(p.kind));
  ok("l'esplanade est vide l'hiver (elle sera la patinoire)", left.length === 0, left.map((p) => p.kind + "@" + p.x + "," + p.y).join(" ") || "rien");
  let freed = 0, ghost = [];
  const RK = C.TOWN_RINK, onRing = (i) => { const x = i % W, y = (i / W) | 0; return x >= RK.x0 - 1 && x <= RK.x1 + 1 && y >= RK.y0 - 1 && y <= RK.y1 + 1 && !ww.rink[i]; };
  const chal = ww.props.filter((p) => p.kind === "skateChalet" && p.rink).map((p) => ({ x: p.x - (C.TOWN_SKATE_CHALET_W >> 1), y: p.y - C.TOWN_SKATE_CHALET_H + 1 }));
  const inChalet = (i) => { const x = i % W, y = (i / W) | 0; return chal.some((c) => x >= c.x && x < c.x + C.TOWN_SKATE_CHALET_W && y >= c.y && y < c.y + C.TOWN_SKATE_CHALET_H); };
  for (let i = 0; i < W * H; i++) {
    // (la bande de la patinoire et l'emprise du chalet sont solides sans décor par case : ils sont dessinés d'un tenant)
    if (ww.solid[i] && !tw.solid[i] && !onRing(i) && !inChalet(i) && !ww.props.some((p) => p.y * W + p.x === i)) ghost.push(`(${i % W},${(i / W) | 0})`);
    if (!ww.solid[i] && tw.solid[i]) freed++;
  }
  ok("aucune case solide neuve sans son décor (pas de mur invisible)", ghost.length === 0, ghost.slice(0, 6).join(" ") || "0");
  // (un décor remballé posé sur l'anneau de la bande — les poteaux de l'arche d'été — y redevient solide : la bande)
  const packedFree = tw.props.filter((p) => inR(p, MK) && ["stall", "marketArch", "townWell", "crate", "barrel", "sacks", "flowerCart"].includes(p.kind) && !onRing(p.y * W + p.x)).length;
  ok("les cases rendues au champ de foire sont celles des décors remballés (hors bande de la patinoire)", freed === packedFree, `${freed} cases, ${packedFree} décors`);
  // le parcours, dans le monde d'hiver, depuis le quai (mêmes règles que la circulation plus haut)
  const seenW = new Uint8Array(W * H);
  const walkW = (x, y) => {
    if (x < 0 || y < 0 || x >= W || y >= H || railBlocked(x, y)) return false;
    const i = idx(x, y);
    if (ww.solid[i] && !(ww.soft && ww.soft[i])) return false;
    if (ww.ground[i] === C.G_WATER) return false;
    const o = ww.objects[i];
    return !(o === C.O_TREE || o === C.O_TREE2 || o === C.O_STUMP);
  };
  {
    const sx = Math.round(C.TOWN_SPAWN.x), sy = Math.round(C.TOWN_SPAWN.y), q = [[sx, sy]]; seenW[idx(sx, sy)] = 1;
    while (q.length) {
      const [x, y] = q.pop(), e0 = ww.elev[idx(x, y)];
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = x + dx, ny = y + dy;
        if (!walkW(nx, ny) || seenW[idx(nx, ny)] || Math.abs(ww.elev[idx(nx, ny)] - e0) > C.TOWN_STEP_MAX) continue;
        seenW[idx(nx, ny)] = 1; q.push([nx, ny]);
      }
    }
  }
  const reachW = (x, y) => x >= 0 && y >= 0 && x < W && y < H && !!seenW[idx(x, y)];
  const front = winStalls.filter((p) => !reachW(p.x, p.y + 1) && !reachW(p.x, p.y - 1));
  ok("chaque étal d'hiver s'atteint à pied depuis le quai (devant ou derrière)", front.length === 0, front.map((p) => p.x + "," + p.y).join(" ") || `${winStalls.length}/${winStalls.length}`);
  ok("l'esplanade vide s'atteint l'hiver (la glace, par les portillons)", reachW(MK.x + (MK.w >> 1), MK.y + (MK.h >> 1)));
  const lostW = []; for (let i = 0; i < W * H; i++) if (seen[i] && !seenW[i] && !ww.solid[i]) lostW.push(`(${i % W},${(i / W) | 0})`);
  ok("le calque ne ferme aucune case qu'on atteignait l'été (hors ses propres décors)", lostW.length === 0, lostW.slice(0, 6).join(" ") || "0");
  // la vente : le marché de la saison, et seulement lui
  const AX = C.TOWN_WINTER_MARKET_AX, AXIS = C.TOWN_WINTER_MARKET_AXIS;
  const at = (x, y, w) => E.atMarket({ px: x, py: y, pz: "town" }, w);
  ok("on vend l'hiver dans l'allée du marché d'hiver", at(AX, AXIS, ww) && winStalls.every((p) => at(p.x, p.y + 1, ww)));
  ok("…et plus au milieu de la patinoire", !at(MK.x + MK.w / 2, MK.y + MK.h / 2, ww));
  ok("l'été, la règle est celle du 431 (le champ de foire, pas la prairie)", at(MK.x + MK.w / 2, MK.y + MK.h / 2, tw) && !at(AX, AXIS, tw) && at(MK.x + MK.w / 2, MK.y + MK.h / 2));
  // le caillebotis : posé sur l'herbe libre, d'un seul tenant de l'arche à l'escalier
  let dn = 0, dbad = [];
  const brazierAt = new Set(ww.props.filter((p) => p.kind === "brazier").map((p) => p.y * W + p.x));
  for (let i = 0; i < W * H; i++) if (ww.duck[i]) { dn++; if ((ww.solid[i] && !brazierAt.has(i)) || ww.ground[i] !== C.G_GRASS || ww.objects[i] !== C.O_NONE) dbad.push(`(${i % W},${(i / W) | 0})`); }
  ok("le caillebotis ne pose que sur l'herbe libre (et sous le brasero, sur sa dalle)", dn > 100 && dbad.length === 0, `${dn} cases${dbad.length ? " ; fautives : " + dbad.slice(0, 5).join(" ") : ""}`);
  {
    const s0 = idx(AX, C.TOWN_WINTER_MARKET_ARCH_Y + 2), seenD = new Uint8Array(W * H), st = [s0]; seenD[s0] = 1;
    while (st.length) { const i = st.pop(), x = i % W, y = (i / W) | 0; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const j = idx(x + dx, y + dy); if (ww.duck[j] && !seenD[j]) { seenD[j] = 1; st.push(j); } } }
    const sx = C.TOWN_WINTER_MARKET_STAIR_X, stairOk = [AXIS - 3, AXIS - 2, AXIS - 1].some((y) => seenD[idx(sx, y)]);
    ok("un seul caillebotis, de l'arche au pied de l'escalier ouest", ww.duck[s0] && stairOk && [...seenD].filter(Boolean).length === dn);
    ok("le pied de l'escalier touche une marche (le caillebotis y mène vraiment)", [AXIS - 3, AXIS - 2, AXIS - 1].some((y) => ww.ground[idx(sx + 1, y)] === C.G_TOWN_STAIR));
  }
  {
    // l'allée reste DÉGAGÉE : aucun étal de la rangée sud ne dessine sur le caillebotis (son faîte tombe sous les planches)
    const T2 = C.TILE, topS = (AXIS + C.TOWN_WINTER_MARKET_SOUTH + 1) * T2 - C.TOWN_STALL_SPRITE.h;
    ok("les étals sud ne couvrent pas l'allée (leur faîte est au sud du caillebotis)", topS >= (AXIS + 2) * T2 - 2, `faîte à ${(topS / T2).toFixed(2)} case, allée jusqu'à ${AXIS + 2}`);
  }
  ok("un brasero au coin du feu, posé sur le caillebotis", ww.props.some((p) => p.kind === "brazier" && ww.duck[idx(p.x, p.y)]));
  /* 2026-10-05 (nuit) — LA PATINOIRE (`TOWN_RINK`) : la glace, la bande, les portillons, les mâts, le chalet. */
  {
    let ice = 0, figure = 0;
    for (let y = RK.y0 - 1; y <= RK.y1 + 1; y++) for (let x = RK.x0 - 1; x <= RK.x1 + 1; x++) {
      const i = idx(x, y), inside = C.rinkInside(x + 0.5, y + 0.5);
      if (ww.rink[i]) ice++;
      if (!!ww.rink[i] !== inside || (inside && ww.solid[i])) figure++;
    }
    ok("la glace est la figure de la collision (rectangle arrondi), et rien de solide dessus", ice > 300 && figure === 0, `${ice} cases de glace, ${figure} écart(s)`);
    // la bande est FERMÉE : depuis la glace, on ne sort que par un portillon
    const seenI = new Uint8Array(W * H), st = [idx(RK.x0 + 5, RK.y0 + 5)], exits = new Set();
    seenI[st[0]] = 1;
    while (st.length) {
      const i = st.pop(), x = i % W, y = (i / W) | 0;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const j = idx(x + dx, y + dy);
        if (seenI[j]) continue;
        if (ww.rink[j]) { seenI[j] = 1; st.push(j); }
        else if (!ww.solid[j]) exits.add(j);
      }
    }
    const notGate = [...exits].filter((j) => !ww.rinkGate[j]);
    ok("la bande est fermée : on ne quitte la glace que par un portillon", notGate.length === 0 && exits.size > 0, `${exits.size} sortie(s)${notGate.length ? " ; hors portillon : " + notGate.slice(0, 4).map((j) => `(${j % W},${(j / W) | 0})`).join(" ") : ""}`);
    const gates = C.TOWN_RINK_GATES.map((g) => g.side);
    const gateReach = gates.every((sd) => { for (let i = 0; i < W * H; i++) if (ww.rinkGate[i] && seenW[i]) { const x = i % W, y = (i / W) | 0; if ((sd === "n" && y === RK.y0 - 1) || (sd === "s" && y === RK.y1 + 1) || (sd === "e" && x === RK.x1 + 1) || (sd === "w" && x === RK.x0 - 1)) return true; } return false; });
    ok("chaque portillon s'atteint à pied depuis le quai", gateReach, gates.join(", "));
    const poles = ww.props.filter((p) => p.kind === "rinkPole").length;
    ok("six mâts et trois guirlandes au-dessus de la glace", poles === 6 && ww.rinkGarlands.length === 3, `${poles} mâts, ${ww.rinkGarlands.length} fils`);
    const ch = chal[0];
    ok("le chalet de la patinoire est posé et s'atteint (son comptoir, au sud)", !!ch && [0, 1, 2, 3].some((dx) => reachW(ch.x + dx, ch.y + C.TOWN_SKATE_CHALET_H)), ch ? `(${ch.x},${ch.y})` : "absent");
    ok("le chalet du lac reste (deux chalets l'hiver)", ww.props.filter((p) => p.kind === "skateChalet").length === 2);
    /* 2026-10-05 (nuit, fin quater) — LE CHALET EST COLLÉ À LA PATINOIRE : à moins de trois cases du portillon est (premier jet :
       cinq cases et une allée entre les deux, planté dans l'herbe), et il laisse libre le passage du portillon. */
    const gE = C.TOWN_RINK_GATES.find((g) => g.side === "e"), gx = RK.x1 + 1.5;
    const dToGate = ch ? Math.max(0, Math.max(ch.x - gx, gx - (ch.x + C.TOWN_SKATE_CHALET_W))) + Math.max(0, Math.max(ch.y - (gE.b + 1), gE.a - (ch.y + C.TOWN_SKATE_CHALET_H))) : 99;
    ok("le chalet de la patinoire est à moins de trois cases de son portillon", dToGate < 3, `${dToGate.toFixed(1)} case(s)`);
    ok("… et les deux rangées du portillon restent libres devant lui", ch && !(ch.y <= gE.b && ch.y + C.TOWN_SKATE_CHALET_H - 1 >= gE.a) && !ww.solid[idx(RK.x1 + 2, gE.a)] && !ww.solid[idx(RK.x1 + 2, gE.b)]);
    const brz = ww.props.filter((p) => p.kind === "brazier" && p.x >= RK.x0 - 3 && p.x <= RK.x1 + 3 && p.y >= RK.y0 - 3 && p.y <= RK.y1 + 3);   // (celui du marché d'hiver est ailleurs)
    ok("quatre braseros gardent les portillons nord et sud, hors du passage", brz.length === 4 && brz.every((b) => !C.TOWN_RINK_GATES.some((g) => (g.side === "n" || g.side === "s") && b.x >= g.a && b.x <= g.b)), `${brz.length} braseros`);
    /* LA BANDE SE LIT AU POINT (`C.rinkBandSolid`) : elle est pleine sur sa propre épaisseur, libre dehors comme dedans, ouverte
       aux portillons, et les quatre coins arrondis ne laissent ni trou ni mur invisible. */
    {
      const T4 = 0.25, bad = { hole: [], wall: [], gate: [] };
      // 1. le long du bord de la glace, hors portillons : plein à mi-épaisseur
      for (let a = 0; a < Math.PI * 2; a += 0.011) {
        // un point sur le contour exact : on part du centre et on cherche le bord par dichotomie le long du rayon
        const cx0 = (RK.x0 + RK.x1 + 1) / 2, cy0 = (RK.y0 + RK.y1 + 1) / 2, dxr = Math.cos(a), dyr = Math.sin(a);
        let lo = 0, hi = 40; for (let k = 0; k < 40; k++) { const m = (lo + hi) / 2; if (C.rinkSignedDist(cx0 + dxr * m, cy0 + dyr * m) < 0) lo = m; else hi = m; }
        const bx = cx0 + dxr * lo, by = cy0 + dyr * lo;
        // (les 0,2 case de part et d'autre d'un portillon sont ses poteaux : on ne les juge pas)
        const gm = (g, v, lo, hi) => v >= lo + 0.2 && v < hi - 0.2, gedge = (g, v, lo, hi) => (v >= lo - 0.2 && v < lo + 0.2) || (v >= hi - 0.2 && v < hi + 0.2);
        const gk = C.TOWN_RINK_GATES.map((g) => g.side === "n" ? [Math.abs(by - RK.y0) < 0.5, bx, g.a, g.b + 1] : g.side === "s" ? [Math.abs(by - (RK.y1 + 1)) < 0.5, bx, g.a, g.b + 1] : g.side === "e" ? [Math.abs(bx - (RK.x1 + 1)) < 0.5, by, g.a, g.b + 1] : [Math.abs(bx - RK.x0) < 0.5, by, g.a, g.b + 1]);
        const inGate = gk.some(([on, v, lo, hi]) => on && gm(0, v, lo, hi)), onPost = gk.some(([on, v, lo, hi]) => on && gedge(0, v, lo, hi));
        const px = bx + dxr * 0.15, py = by + dyr * 0.15;
        if (onPost) continue;
        if (inGate) { if (C.rinkBandSolid(px, py)) bad.gate.push(`(${px.toFixed(1)},${py.toFixed(1)})`); }
        else if (!C.rinkBandSolid(px, py)) bad.hole.push(`(${px.toFixed(1)},${py.toFixed(1)})`);
        // à une tuile au-delà, ni mur invisible ni planche
        const qx = bx + dxr * 0.75, qy = by + dyr * 0.75;
        if (C.rinkBandSolid(qx, qy)) bad.wall.push(`(${qx.toFixed(1)},${qy.toFixed(1)})`);
        // à une demi-tuile en deçà, la glace est libre
        const ix = bx - dxr * 0.5, iy = by - dyr * 0.5;
        if (C.rinkBandSolid(ix, iy)) bad.wall.push(`ice(${ix.toFixed(1)},${iy.toFixed(1)})`);
      }
      ok("la bande est pleine sur son épaisseur, tout le tour, hors portillons (aucun trou aux coins)", bad.hole.length === 0, bad.hole.slice(0, 3).join(" "));
      ok("elle ne laisse aucun mur invisible : libre à trois quarts de case au-delà, et sur la glace", bad.wall.length === 0, bad.wall.slice(0, 3).join(" "));
      ok("elle est ouverte aux portillons (le trou est la largeur du passage)", bad.gate.length === 0, bad.gate.slice(0, 3).join(" "));
      ok("un coin arrondi : le sol HORS de la glace dans la case d'angle n'est plus dans la bande", !C.rinkBandSolid(RK.x0 + 0.05, RK.y0 + 0.05) && C.rinkSignedDist(RK.x0 + 0.05, RK.y0 + 0.05) > 0.5);
      ok("toutes les cases du dallage de la patinoire se lisent au point (`rinkBand`)", (() => { for (let y = RK.y0 - 1; y <= RK.y1 + 1; y++) for (let x = RK.x0 - 1; x <= RK.x1 + 1; x++) if (!ww.rinkBand[idx(x, y)]) return false; return true; })());
      ok("les résidents gardent la case entière (`solid` plein sur l'anneau)", ww.solid[idx(RK.x0 - 1, RK.y0 + 8)] === 1 && ww.solid[idx(RK.x1 + 1, RK.y0 + 8)] === 1);
    }
  }
}

section("Valley Town habitée — la famille et la garde-robe");
{
  const bad = [];
  for (const [rid, fam] of Object.entries(C.RESIDENT_FAMILY)) {
    const ro = C.VISITOR_ROSTER.find(r => r.rid === Number(rid));
    if (!ro) { bad.push(`rid ${rid} inconnu du roster`); continue; }
    for (const g of fam) {
      if (!g.name || !g.rel) bad.push(`${ro.name}: membre incomplet`);
      if (g.gender !== "m" && g.gender !== "f") bad.push(`${ro.name}/${g.name}: genre`);
      if (!(g.outfit >= 0 && g.outfit < C.OUTFITS.length)) bad.push(`${ro.name}/${g.name}: outfit hors catalogue`);
    }
  }
  ok("chaque famille est rattachée à un résident réel et complète", bad.length === 0, bad.slice(0, 6).join(" · "));
  ok("Carla sort toujours accompagnée", C.ALWAYS_GUEST_RIDS.includes(C.CARLA_RID) && (C.RESIDENT_FAMILY[C.CARLA_RID] || []).length > 0);
  const carla = C.VISITOR_ROSTER.find(r => r.rid === C.CARLA_RID);
  ok("Carla est recrutable (elle a un skill et plus de noStay)", !!carla && !!carla.skill && !carla.noStay);
  /* ⚠️⚠️ ZIP 430 — SON STATUT EST VÉRIFIÉ, PAS SUPPOSÉ. Le commentaire qui la
     décrivait dans fermeConstants.js est resté FAUX pendant trois zips (il
     annonçait encore `noStay` et `chatOnly` alors que le 427 les avait
     retirés) : la seule chose qui ne ment pas sur un statut, c'est un contrôle
     qui le lit. */
  ok("Carla n'a plus AUCUN des deux verrous du 376", !!carla && !carla.noStay && !carla.chatOnly);
  ok("on ne peut pas la virer", !!carla && carla.noKick === true);
  ok("elle travaille deux jours par semaine", !!carla && Array.isArray(carla.weeklyShift) && carla.weeklyShift.length === 2
    && carla.weeklyShift.every(d => C.CARLA_WORK_DAYS.includes(d)));
  {
    // Les deux jours de service doivent exister une fois par semaine chacun,
    // et TOMBER UN AUTRE JOUR QUE LE MARCHÉ : sinon la semaine perd un de ses
    // rendez-vous au lieu d'en gagner un.
    let n = 0, clash = 0;
    for (let day = 1; day <= 700; day++) {
      if (E.isShopDay(carla, day)) { n++; if (E.isMarketDay(day)) clash++; }
    }
    ok("sa boutique ouvre deux jours sur sept", n === 200, `${n} jours sur 700`);
    ok("aucun de ses deux jours de service ne tombe le jour de marché", clash === 0, `${clash} collisions`);
    // Et un résident ORDINAIRE travaille toujours tous les jours : le drapeau
    // ne doit pas fuir sur les autres.
    const greg = C.VISITOR_ROSTER.find(r2 => r2.skill === "lumberjack");
    ok("un résident ordinaire travaille tous les jours", !!greg && [1, 2, 3, 4, 5, 6, 7].every(d => E.isShopDay(greg, d)));
  }
  ok("son métier n'exige aucun atelier de ferme", C.SKILL_BUILDING[carla.skill] === null);
}
{
  /* ⚠️ L'ENCODAGE DE LA TENUE FAIT L'ALLER-RETOUR, ou un chapeau acheté ne se
     verra pas chez l'autre joueur — et c'est le genre de défaut qu'on ne trouve
     qu'en jouant à deux, donc rarement. */
  const bad = [];
  for (const slot of C.WARDROBE_SLOTS) {
    const cat = C.wardrobeCatalog(slot);
    if (!cat || !cat.length) { bad.push(`${slot}: catalogue vide`); continue; }
    if (cat.length > 9) bad.push(`${slot}: ${cat.length} articles, l'encodage n'en tient que 9`);
    for (const it of cat) {
      if (!it.name || !it.nameEn) bad.push(`${slot}/${it.id}: nom manquant`);
      if (!(it.price > 0)) bad.push(`${slot}/${it.id}: prix`);
    }
  }
  ok("les quatre rayons tiennent dans l'encodage à un chiffre", bad.length === 0, bad.join(" · "));
  ok("rien porté = aucune chaîne", C.wardrobeLook({ hat: 0, scarf: 0, outfit: 0, tint: 0 }) === null);
  ok("rien du tout = aucune chaîne", C.wardrobeLook(null) === null);
  const enc = C.wardrobeLook({ hat: 3, scarf: 1, outfit: 5, tint: 8 });
  ok("la tenue s'encode en cinq caractères", enc === "w3158", enc);
  ok("les articles de la Maison Garfield sont CHERS", C.WARDROBE_HATS.every(h => h.price >= 1000), "min " + Math.min(...C.WARDROBE_HATS.map(h => h.price)));
}
{
  ok("le plafond de résidents est bien passé à 20", C.MAX_RESIDENTS === 20, String(C.MAX_RESIDENTS));
  ok("moins de résidents en ville que de résidents tout court", C.TOWN_VISITORS_MAX < C.MAX_RESIDENTS, `${C.TOWN_VISITORS_MAX} / ${C.MAX_RESIDENTS}`);
  ok("un séjour dure moins longtemps que sa borne haute", C.TOWN_TRIP_MIN_MS < C.TOWN_TRIP_MAX_MS);
  // Les durées d'activité doivent être ordonnées, sinon `min + rnd*(max-min)`
  // rendrait une durée NÉGATIVE et l'activité se terminerait immédiatement —
  // un PNJ qui arrive quelque part et repart aussitôt, sans erreur.
  const bad = Object.entries(C.TOWN_ACTS).filter(([, v]) => !(v.ms[0] > 0 && v.ms[1] >= v.ms[0]));
  ok("chaque activité a une durée ordonnée et positive", bad.length === 0, bad.map(([k]) => k).join(" "));
}

section("Valley Town — couper du bois");
{
  // Un fermier de banc, au format de newFarmer.
  const f = E.newFarmer("bench", "Banc", "m", 0);
  f.tools.axe = 1; f.energy = 100;
  // Une case d'arbre, prise sur la carte.
  let ti = -1;
  for (let i = 0; i < W * H && ti < 0; i++) if (tw.objects[i] === C.O_TREE || tw.objects[i] === C.O_TREE2) ti = i;
  ok("la ville a des arbres", ti >= 0);
  const objBefore = tw.objects[ti];
  const chop = {};
  const now = 1000000;
  let hits = 0, wood = 0;
  for (let k = 0; k < 12; k++) {
    const r = E.resolveTownChop(chop, tw, f, ti, now);
    if (!r.changed) break;
    hits++; wood += r.wood;
    if (r.felled) break;
  }
  ok("l'arbre tombe en plusieurs coups", hits === C.TREE_HP, `${hits} coups pour TREE_HP=${C.TREE_HP}`);
  ok("il rapporte du bois", wood > 0 && f.inv.wood === wood, `${wood} bois`);
  ok("l'énergie a été dépensée", f.energy < 100, `${f.energy}`);
  ok("⚠️ la carte de la ville n'a PAS été mutée", tw.objects[ti] === objBefore);
  ok("l'arbre est marqué en repousse", !!(chop[ti] && chop[ti].r));
  ok("il ne compte plus comme debout", E.townTreeStanding(tw, chop, ti) === false);
  ok("on ne peut pas recouper une souche", E.resolveTownChop(chop, tw, f, ti, now).changed === false);
  // La repousse.
  ok("il ne repousse pas avant l'heure", E.townTreeRegrow(chop, now + C.TOWN_TREE_REGROW_MS - 1).length === 0);
  const back = E.townTreeRegrow(chop, now + C.TOWN_TREE_REGROW_MS);
  ok("il repousse à l'heure dite", back.length === 1 && back[0] === ti);
  ok("le dictionnaire redescend à vide", Object.keys(chop).length === 0);
  ok("et l'arbre est de nouveau debout", E.townTreeStanding(tw, chop, ti) === true);
  // Épuisement : un fermier à plat ne coupe pas.
  const f2 = E.newFarmer("bench2", "Banc2", "m", 0); f2.energy = 0;
  const r2 = E.resolveTownChop({}, tw, f2, ti, now);
  ok("sans énergie, rien ne se passe", r2.changed === false && r2.toast === "tired");
}

/* ═══════════════════════════════════════════════════════════════════════════
   ZIP 439 — LES ÉLECTIONS MUNICIPALES.
   ───────────────────────────────────────────────────────────────────────────
   ⚠️⚠️ CE QU'ON MESURE ICI N'EST PAS « le maire change tous les trente jours »
   (ça, c'est une division), C'EST QU'UN JOUEUR NE PEUT PAS TRUQUER LE SCRUTIN.
   Le maire est tiré dans un vivier FIXE et les résidents ne peuvent qu'effriter
   l'écart, jamais le renverser : sans ce contrôle, il suffirait qu'un futur
   réglage rapproche les scores pour que « accueillir un résident » devienne un
   bouton pour changer de maire — et personne ne s'en apercevrait, parce que
   rien ne planterait.
   ═══════════════════════════════════════════════════════════════════════════ */
console.log("\n=== Valley Town — les élections municipales ===\n");
{
  const mk = (n, seed) => Array.from({ length: n }, (_, k) => ({ rid: seed * 37 + k, name: "R" + k }));
  ok("le mandat dure ce qu'il annonce",
     E.mayorTermOf(0) === 0 && E.mayorTermOf(C.MAYOR_TERM_DAYS) === 1 && E.mayorTermOf(C.MAYOR_TERM_DAYS * 3 + 5) === 3,
     `${C.MAYOR_TERM_DAYS} jours`);
  ok("le scrutin tombe le jour du changement de mandat",
     E.isElectionDay(C.MAYOR_TERM_DAYS) && !E.isElectionDay(C.MAYOR_TERM_DAYS + 1) && !E.isElectionDay(0));
  // Le maire ne bouge pas D'UN JOUR à l'autre à l'intérieur d'un mandat.
  let stable = true;
  for (let t = 0; t < 40; t++) {
    const a = E.mayorOf(t * C.MAYOR_TERM_DAYS).key;
    for (let d = 1; d < C.MAYOR_TERM_DAYS; d++) if (E.mayorOf(t * C.MAYOR_TERM_DAYS + d).key !== a) stable = false;
  }
  ok("⚠️ le maire ne change pas EN COURS de mandat", stable, "40 mandats balayés");
  // Il change quand même de temps en temps : un maire à vie serait une constante.
  const seen = new Set();
  for (let t = 0; t < 60; t++) seen.add(E.mayorOf(t * C.MAYOR_TERM_DAYS).key);
  ok("…mais il change d'un mandat à l'autre", seen.size >= 3, `${seen.size} maires différents sur 60 mandats`);
  /* ⚠️⚠️⚠️ L'EXPLOIT : FAIRE TOURNER SA POPULATION POUR CHANGER DE MAIRE.
     On rejoue 3 000 jours × cinq compositions de ferme et on exige que le
     vainqueur ne bouge JAMAIS. C'est le contrôle qui protège la conception, pas
     le code : il échouera le jour où quelqu'un croira bien faire en donnant du
     poids aux résidents. */
  let flips = 0, minGap = Infinity, counted = 0;
  for (let d = 1; d < 3000; d += 7) {
    const ref = E.mayorOf(d).key;
    for (const n of [0, 1, 5, 12, C.MAX_RESIDENTS]) {
      const b = E.mayorBallot(d, mk(n, d));
      if (b.winner.key !== ref || b.rows[0].key !== ref) flips++;
      minGap = Math.min(minGap, b.rows[0].votes - b.rows[1].votes);
      counted += b.rows.reduce((a2, r) => a2 + r.mine.length, 0);
    }
  }
  ok("⚠️ la composition de la ferme ne renverse JAMAIS le scrutin", flips === 0,
     `${flips} bulletin(s) retourné(s) sur 2145`);
  ok("…et l'écart reste positif même à population maximale", minGap > 0, `écart minimal : ${minGap} voix`);
  ok("…alors que les résidents votent VRAIMENT (leurs voix sont comptées)", counted > 0,
     `${counted} bulletins de résidents dépouillés`);
  // Un résident vote toujours pareil dans un mandat donné : son bulletin tient
  // à SON identité, pas à sa place dans la liste ni à l'instant où on demande.
  const rs = mk(6, 3);
  const b1 = E.mayorBallot(100, rs), b2 = E.mayorBallot(100, rs.slice().reverse());
  const key = (b) => b.rows.map(r => r.key + ":" + r.votes).sort().join("|");
  ok("⚠️ trier la liste des résidents ne change pas le dépouillement", key(b1) === key(b2));
  // Le rendez-vous chez le maire est dans le mandat, et jamais dans le passé.
  let past = 0, far = 0;
  for (let d = 1; d < 2000; d++) {
    const a = E.mayorAudienceDay(d);
    if (a < d) past++;
    if (a - d > C.MAYOR_AUDIENCE_EVERY) far++;
  }
  ok("le maire ne reçoit jamais dans le passé", past === 0, `${past} rendez-vous périmé(s)`);
  ok("…ni dans plus d'une semaine", far === 0, `${far} rendez-vous trop lointain(s)`);
}

/* ⚠️ ZIP 439 — LE PONT : L'ARC EST UNE GRANDEUR DE DESSIN. `render-parc.mjs` le
   mesure en détail ; ici on ne garde que l'invariant qui casserait le JEU — si
   la flèche entrait dans `tw.elev`, `canStandTown` refuserait le pas et les deux
   ponts deviendraient infranchissables. Le contrôle de circulation ci-dessus ne
   le verrait pas forcément (il y a d'autres chemins), donc on le dit ici. */
{
  const arch = E.townArchRise(tw);
  let raised = 0, dirty = 0;
  for (let i = 0; i < arch.length; i++) if (arch[i]) { raised++; if (tw.elev[i] !== 0) dirty++; }
  ok("le dos d'âne des ponts existe", raised > 0, `${raised} cases de tablier montées`);
  ok("⚠️ …et il ne touche PAS l'altitude de collision", dirty === 0, `${dirty} case(s) polluée(s)`);
}

/* ═══════════════════════════════════════════════════════════════════════════
   2026-08-31 — LE FLEUVE ET SA PASSE : LE NAVIRE PEUT-IL SORTIR ?
   ───────────────────────────────────────────────────────────────────────────
   Décision de Guillaume : le lac devient « une sorte de fleuve qui mène à une
   sortie, par la droite », d'où le navire s'en ira sur un fondu enchaîné.
   ⚠️⚠️ LA GRANDEUR QUI COMPTE N'EST DONC PAS « Y A-T-IL DE L'EAU », C'EST
   « PEUT-ON ALLER D'ICI À LÀ-BAS PAR L'EAU ». C'est la leçon du 444, la plus
   chère du dépôt : six bancs au vert n'ont pas vu cinq lieux devenus
   INATTEIGNABLES, parce qu'aucun ne mesurait l'ARRIVÉE. Un chenal coupé d'une
   seule case diagonale a exactement la même tête qu'un chenal ouvert sur une
   image, et rend la fin de la quête injouable.
   ⚠️ On mesure donc une CONNEXITÉ à quatre voisins depuis la cale du navire —
   la vraie, celle que le générateur a posée sur `tw.shipX`/`shipY` — jusqu'au
   bord est de la carte. Pas une largeur, pas une moyenne : un chemin.
   ═══════════════════════════════════════════════════════════════════════════ */
section("Valley Town — le fleuve, la passe, et la sortie du navire");
{
  const lk = C.TOWN_LAKE;
  const rows = (x) => { let n = 0; for (let y = lk.y; y < H; y++) if (tw.ground[idx(x, y)] === C.G_WATER) n++; return n; };

  /* 1. le chenal ne se ferme jamais — c'est l'invariant que `TOWN_RIVER_MIN`
     promet, et il se balaie colonne par colonne, pas sur un échantillon. */
  const thin = [];
  for (let x = C.TOWN_RIVER_X; x < W; x++) if (rows(x) < C.TOWN_RIVER_MIN) thin.push(`${x}:${rows(x)}`);
  ok("le chenal ne se referme jamais entre le bassin et le bord de la carte",
     thin.length === 0, thin.length ? thin.slice(0, 6).join(" ") : `${W - C.TOWN_RIVER_X} colonnes, minimum ${C.TOWN_RIVER_MIN} rangées`);

  /* 2. il sort VRAIMENT de la carte : sans ça le fleuve est un cul-de-sac, et
     le fondu enchaîné partirait d'une impasse. */
  ok("le fleuve touche le bord est du monde", rows(W - 1) >= C.TOWN_RIVER_MIN, `${rows(W - 1)} rangées en x=${W - 1}`);

  /* 3. la passe est un vrai GOULET. ⚠️ Un rétrécissement qu'on ne voit pas
     s'ouvrir et se refermer n'est pas une passe, c'est une rive : on exige donc
     un RAPPORT au bassin, pas une largeur absolue — une largeur absolue serait
     un second réglage à côté de `TOWN_RIVER_NECK_PINCH` (§8). */
  let neckW = 99, neckAt = -1;
  for (let x = C.TOWN_RIVER_X; x < W; x++) { const r = rows(x); if (r < neckW) { neckW = r; neckAt = x; } }
  /* ⚠️ LA RÉFÉRENCE EST LA MÉDIANE DU BASSIN, PAS LA COLONNE DU PONTON : le
     ponton est en BOIS, il mange ses propres rangées d'eau, et mesurer le
     bassin dessus rendait « 2 rangées » pour une nappe qui en fait dix. Un
     banc qui prend son témoin sur l'objet qu'il ne mesure pas se trompe de
     grandeur sans jamais le dire. */
  const basinCols = [];
  for (let x = lk.x + 4; x < C.TOWN_RIVER_X - 8; x++) basinCols.push(rows(x));
  basinCols.sort((a, b) => a - b);
  const basin = basinCols[basinCols.length >> 1];
  ok("la passe est un goulet, pas un simple rétrécissement", neckW <= basin * 0.55,
     `${neckW} rangées au plus étroit contre ${basin} dans le bassin`);
  ok("…et le goulet est bien là où la table le place", Math.abs(neckAt - C.TOWN_RIVER_NECK_X) <= C.TOWN_RIVER_NECK_HALF,
     `plus étroit en x=${neckAt}, passe annoncée en x=${C.TOWN_RIVER_NECK_X}`);

  /* 4. ⚠️⚠️ L'ARRIVÉE. De la cale au large, par l'eau, à quatre voisins. */
  const start = [];
  for (let y = lk.y; y < H; y++) for (let dx = -3; dx <= 3; dx++) {
    const x = tw.shipX + dx;
    if (x >= 0 && x < W && tw.ground[idx(x, y)] === C.G_WATER) start.push(idx(x, y));
  }
  const seen = new Uint8Array(W * H);
  const stack = [];
  for (const i of start) if (!seen[i]) { seen[i] = 1; stack.push(i); }
  let out = false;
  while (stack.length) {
    const i = stack.pop(), x = i % W, y = (i / W) | 0;
    if (x === W - 1) out = true;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = x + dx, ny = y + dy;
      if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue;
      const j = ny * W + nx;
      if (seen[j] || tw.ground[j] !== C.G_WATER) continue;
      seen[j] = 1; stack.push(j);
    }
  }
  ok("⚠️⚠️ LE NAVIRE PEUT SORTIR : de sa cale au bord est, par l'eau, sans diagonale",
     start.length > 0 && out, start.length ? (out ? "chenal continu" : "chenal COUPÉ") : "aucune eau devant la cale");

  /* 5. et on peut aller la REGARDER : la rive nord du goulet est dans la poche
     praticable de la ville. Une passe qu'on ne peut pas atteindre à pied est un
     décor de fond, et le §17.5 en fait un lieu qu'on arpente. */
  const nav2 = E.townNav(tw);
  const main = (() => {
    const sz = new Map();
    for (let i = 0; i < nav2.comp.length; i++) if (nav2.comp[i] >= 0) sz.set(nav2.comp[i], (sz.get(nav2.comp[i]) || 0) + 1);
    return [...sz.entries()].sort((a, b) => b[1] - a[1])[0][0];
  })();
  let reach = 0;
  for (let x = C.TOWN_RIVER_NECK_X - 4; x <= C.TOWN_RIVER_NECK_X + 4; x++) {
    for (let y = lk.y; y < H; y++) {
      if (tw.ground[idx(x, y)] === C.G_WATER) break;
      if (nav2.comp[idx(x, y)] === main) { reach++; break; }
    }
  }
  ok("on peut marcher jusqu'à la passe depuis la ville", reach >= 7, `${reach}/9 colonnes du goulet abordables`);
}

/* ═══════════════════════════════════════════════════════════════════════════
   2026-08-31 — ON MONTE DANS LE BATEAU : LA MÉCANIQUE, JOUÉE
   ───────────────────────────────────────────────────────────────────────────
   ⚠️⚠️⚠️ CE CHAPITRE NE RELIT PAS UNE TABLE, IL PILOTE. C'est la leçon du 480
   (`verify-maire`, le premier banc du dépôt qui JOUE) et celle du 459
   (`render-etoile` §7, qui a trouvé **219 départs bloqués sur 317** dans le
   cratère avant que l'écran ne le voie). Un véhicule ne se vérifie pas en
   relisant ses constantes : trois nombres justes séparément peuvent faire un
   bateau qui ne passe pas la passe, ou qui reste collé à la berge pour
   toujours — et ces deux défauts-là ne se voient qu'en tenant la barre.
   ⚠️ On rejoue avec la VRAIE carte et le VRAI résolveur (`E.boatStep`), jamais
   avec un chenal inventé pour l'occasion : c'est la leçon du 469, *un banc qui
   invente ses données mesure un jeu que personne ne joue*.
   ═══════════════════════════════════════════════════════════════════════════ */
section("Valley Town — LA BARQUE : la mécanique, tenue à la barre");
{
  const floats = (x, y, a) => E.boatCanFloat(tw, x, y, a);
  const moor = E.boatMooring(tw);
  ok("le poste d'amarrage existe, et la coque y flotte en entier",
     !!moor && floats(moor.x, moor.y, 0), moor ? `x=${moor.x.toFixed(1)} y=${moor.y.toFixed(1)}` : "aucun");

  /* ---- 1. ON NE SE DÉPLACE JAMAIS DE CÔTÉ. C'est la règle qui sépare un
     bateau d'un fermier avec une coque peinte autour, et elle se BALAIE : un
     contrôle de cas ne vaut pas un invariant (449). ---- */
  {
    let worst = 0;
    for (let a = 0; a < 16; a++) for (let c = 0; c < 16; c++) {
      const b = E.boatNew(0, 0, (a / 16) * Math.PI * 2);
      b.spd = 3.0;
      const ang0 = b.ang;
      const ix = Math.cos((c / 16) * Math.PI * 2), iy = Math.sin((c / 16) * Math.PI * 2);
      const x0 = b.x, y0 = b.y;
      E.boatStep(b, ix, iy, 1 / 60, () => true);
      /* la composante du pas PERPENDICULAIRE au cap de départ. Elle n'est pas
         nulle (la coque a tourné pendant le pas), mais elle doit rester
         négligeable devant le pas lui-même — sinon on glisse en crabe. */
      const dx = b.x - x0, dy = b.y - y0;
      const side = Math.abs(-Math.sin(ang0) * dx + Math.cos(ang0) * dy);
      const step = Math.hypot(dx, dy) || 1e-9;
      worst = Math.max(worst, side / step);
    }
    ok("⚠️ la coque n'avance jamais en crabe (256 caps × commandes)", worst < 0.06,
       `dérive latérale maximale ${(worst * 100).toFixed(1)} % du pas`);
  }

  /* ---- 2. L'ERRE EXISTE, ET ELLE FINIT. Un bateau qui s'arrête net est un
     fermier ; un bateau qui n'a pas de frein est un bug. ---- */
  {
    const b = E.boatNew(0, 0, 0); b.spd = C.BOAT_SPEED;
    let dist = 0, t = 0;
    while (b.spd > 0.02 && t < 20) { const x0 = b.x; E.boatStep(b, 0, 0, 1 / 60, () => true); dist += Math.abs(b.x - x0); t += 1 / 60; }
    ok("commande lâchée, il continue sur son erre", dist > 3 && dist < 20, `${dist.toFixed(1)} cases avant l'arrêt`);
    ok("…et il finit par s'arrêter", b.spd <= 0.02 && t < 20, `en ${t.toFixed(1)} s`);
  }

  /* ---- 3. ⚠️⚠️ ON SE DÉGAGE TOUJOURS D'UNE BERGE. C'est très exactement le
     défaut du 459 : une mécanique juste dans son principe qui laisse le joueur
     collé une fois sur trois. On balaie toute la longueur du fleuve, quatre
     caps, coque poussée contre la rive nord — et on exige que le pilote sorte
     en moins de quatre secondes en donnant l'ordre le plus bête qui soit
     (« va au sud-est »). ---- */
  {
    let tried = 0, stuck = [];
    for (let x = C.TOWN_RIVER_X + 2; x < W - 4; x += 3) {
      // la première rangée d'eau de cette colonne : on s'y colle
      let top = null;
      for (let y = C.TOWN_LAKE.y; y < H; y++) if (tw.ground[idx(x, y)] === C.G_WATER) { top = y; break; }
      if (top === null) continue;
      for (let a = 0; a < 4; a++) {
        const b = E.boatNew(x + 0.5, top + 0.9, (a / 4) * Math.PI * 2);
        if (!floats(b.x, b.y, b.ang)) continue;      // pas assez d'eau ici pour s'y mettre
        tried++;
        const y0 = b.y;
        let free = false;
        for (let k = 0; k < 240 && !free; k++) {
          E.boatStep(b, 0.7, 0.7, 1 / 60, floats);   // « vers le sud-est », rien de plus
          if (b.y - y0 > 0.8 || b.x - x > 3) free = true;
        }
        if (!free) stuck.push(`x${x}/c${a}`);
      }
    }
    ok("⚠️⚠️ on se dégage TOUJOURS de la berge, quel que soit le cap", stuck.length === 0,
       `${tried - stuck.length}/${tried} départs dégagés` + (stuck.length ? ` · collés : ${stuck.slice(0, 6).join(" ")}` : ""));
  }

  /* ---- 4. ⚠️⚠️⚠️ L'ARRIVÉE : ON SORT DU MONDE EN BATEAU. Le §fleuve mesure que
     l'EAU est continue ; ça ne dit rien de la COQUE, qui a une longueur et un
     rayon de giration. Un chenal de quatre rangées peut être parfaitement
     connexe et infranchissable pour un bateau de deux cases. C'est la leçon du
     444 appliquée au véhicule : *aucun banc ne mesurait l'ARRIVÉE.* ---- */
  {
    const b = E.boatNew(moor.x, moor.y, 0);
    /* un pilote bête, et c'est volontaire : il vise un point six cases devant,
       au milieu de l'eau de cette colonne. Si un pilote bête passe, un joueur
       passe ; si le banc devait piloter finement, la passe serait trop dure. */
    const aim = (x) => {
      const cx = Math.min(W - 1, Math.round(x) + 6);
      let a = null, bq = null;
      for (let y = C.TOWN_LAKE.y; y < H; y++) {
        if (tw.ground[idx(cx, y)] === C.G_WATER) { if (a === null) a = y; bq = y; }
      }
      return a === null ? null : { x: cx + 0.5, y: (a + bq) / 2 + 0.5 };
    };
    let out = false, t = 0, hits = 0;
    let minRoom = 99;
    while (t < 90 && !out) {
      const g = aim(b.x);
      let ix = 1, iy = 0;
      if (g) { const dx = g.x - b.x, dy = g.y - b.y, l = Math.hypot(dx, dy) || 1; ix = dx / l; iy = dy / l; }
      const r = E.boatStep(b, ix, iy, 1 / 60, floats);
      if (r.hit) hits++;
      t += 1 / 60;
      if (b.x >= W - 1.5) out = true;
      minRoom = Math.min(minRoom, b.x);
    }
    ok("⚠️⚠️⚠️ LE BATEAU SORT DU MONDE : du poste d'amarrage au bord est, à la barre",
       out, out ? `${t.toFixed(1)} s de navigation, ${hits} touchette(s) de berge`
                : `bloqué en x=${b.x.toFixed(1)} après ${t.toFixed(0)} s`);
    void minRoom;
  }

  /* ---- 5. LES QUATRE VUES, ET LEURS BASCULES. `boatDir` est lue par le jeu ET
     par le banc de rendu : deux conversions du même angle divergeraient d'un
     quart de tour sur les diagonales, et personne ne le verrait avant d'y être. */
  {
    const seen = new Set();
    for (let k = 0; k < 64; k++) seen.add(E.boatDir((k / 64) * Math.PI * 2));
    ok("les quatre orientations sont toutes atteintes", seen.size === 4, `${seen.size} vues`);
    ok("est / sud / ouest / nord tombent bien où on les attend",
       E.boatDir(0) === 3 && E.boatDir(Math.PI / 2) === 0 && E.boatDir(Math.PI) === 2 && E.boatDir(-Math.PI / 2) === 1);
  }

  /* ---- 6. LA COQUE NE TRAVERSE JAMAIS LA TERRE. Invariant sur tout un
     parcours, pas sur un instant : c'est le seul moyen de voir un pas qui
     saute par-dessus une pointe de berge à pleine vitesse. ---- */
  {
    const b = E.boatNew(moor.x, moor.y, 0);
    let bad = 0;
    for (let k = 0; k < 5400; k++) {
      const a = (k * 0.017) % (Math.PI * 2);
      E.boatStep(b, Math.cos(a), Math.sin(a), 1 / 60, floats);
      if (!floats(b.x, b.y, b.ang)) bad++;
    }
    ok("⚠️ la coque reste sur l'eau pendant 90 s de barre au hasard", bad === 0, `${bad} image(s) à terre`);
  }
}

/* ═══ 2026-09-26 — LE CHAT QU'ON NOURRIT ET L'ÉPUISETTE (fermeEngine.js) ═══ */
{
  console.log("\n— Le lait des chats, l'épuisette, le carnet —");
  const mk = () => { const f = E.newFarmer("p1", "Test", "m", 0); E.normalizeFarmer(f); return f; };
  // Poser le champ, migrer, relire (§4 de CLAUDE.md) : un champ non déclaré s'effacerait ici.
  {
    const f = mk();
    f.inv.net = 1; f.inv.catMilk = { noir: { n: 2, last: 5, gift: 0 }, fantome: { n: 9 } };
    f.inv.netLog = { carp: 3, bfly: { paon: 2 } }; f.inv.netAt = 123;
    const g = JSON.parse(JSON.stringify(f)); E.normalizeFarmer(g); E.normalizeFarmer(g);
    ok("les champs de l'épuisette et du lait survivent à la migration", g.inv.net === 1 && g.inv.catMilk.noir.n === 2 && g.inv.netLog.carp === 3 && g.inv.netLog.bfly.paon === 2 && g.inv.netAt === 123,
      JSON.stringify({ net: g.inv.net, cat: g.inv.catMilk.noir, log: g.inv.netLog }));
    ok("un chat inconnu est retiré du lait (pas d'entrée fantôme)", !("fantome" in g.inv.catMilk));
    const old = mk(); delete old.inv.net; delete old.inv.catMilk; delete old.inv.netLog;
    E.normalizeFarmer(old);
    ok("un vieux fermier reçoit les champs neufs à zéro", old.inv.net === 0 && typeof old.inv.catMilk === "object" && old.inv.netLog.carp === 0);
  }
  // Le lait : un par jour et par chat, trois jours différents pour l'adoption.
  {
    const f = mk(); f.inv.products[4] = 1; f.inv.products[1] = 5;
    const r1 = E.resolveCatMilk(f, "roux", 1);
    ok("le premier lait se prend à la vache d'abord", r1.ok && f.inv.products[4] === 0 && f.inv.products[1] === 5);
    ok("le même jour, le même chat refuse", E.resolveCatMilk(f, "roux", 1).reason === "today" && f.inv.products[1] === 5);
    ok("un autre chat, le même jour, accepte", E.resolveCatMilk(f, "noir", 1).ok);
    E.resolveCatMilk(f, "roux", 2);
    ok("deux jours : pas encore fidèle", !E.catLoyal(f.inv, "roux"));
    const r3 = E.resolveCatMilk(f, "roux", 3);
    ok("trois jours différents : fidèle", r3.ok && r3.loyal && E.catLoyal(f.inv, "roux") && !E.catLoyal(f.inv, "noir"));
    const g = mk();
    ok("sans lait, aucun effet", E.resolveCatMilk(g, "roux", 1).reason === "noMilk" && !g.inv.catMilk.roux?.n);
    ok("un chat inconnu est refusé", E.resolveCatMilk(f, "tigre", 9).reason === "cat");
    // Le cadeau : fidèle seulement, une fois par jour et par chat.
    const fish0 = f.inv.fish[C.CAT_GIFT_FISH] | 0;
    ok("pas de cadeau d'un chat qui n'est pas fidèle", !E.resolveCatGift(f, "noir", 4, () => 0).ok);
    const gg = E.resolveCatGift(f, "roux", 4, () => 0);
    ok("le chat fidèle rapporte un gardon", gg.ok && gg.fish === C.CAT_GIFT_FISH && f.inv.fish[C.CAT_GIFT_FISH] === fish0 + 1);
    ok("une seule fois par jour, même si l'on redemande", !E.resolveCatGift(f, "roux", 4, () => 0).ok && f.inv.fish[C.CAT_GIFT_FISH] === fish0 + 1);
    const miss = E.resolveCatGift(f, "roux", 5, () => 0.99);
    ok("un jour sans cadeau consomme l'essai du jour", miss.ok && miss.fish == null && !E.resolveCatGift(f, "roux", 5, () => 0).ok);
    let got = 0; const h = mk(); h.inv.catMilk.tricolore = { n: 3, last: 0, gift: 0 };
    for (let d = 1; d <= 400; d++) if (E.resolveCatGift(h, "tricolore", d, Math.random).fish != null) got++;
    ok("un cadeau un jour sur deux environ", got > 160 && got < 240, `${got}/400`);
  }
  // L'épuisette : l'achat, le délai, le carnet.
  {
    const f = mk();
    ok("sans or, pas d'épuisette", E.resolveBuyNet(f, C.NET_PRICE - 1).reason === "noGold" && f.inv.net === 0);
    const b = E.resolveBuyNet(f, C.NET_PRICE);
    ok("l'achat coûte le prix affiché", b.ok && b.moneyDelta === -C.NET_PRICE && f.inv.net === 1);
    ok("on n'en achète pas deux", E.resolveBuyNet(f, 1e9).reason === "have");
    ok("sans épuisette, aucun coup", E.resolveNetCatch(mk(), "carp", null, 1e12, () => 0).reason === "noNet");
    const t0 = 1.78e12;
    const c1 = E.resolveNetCatch(f, "bfly", "paon", t0, () => 0);
    ok("un papillon attrapé entre au carnet, nouvelle espèce", c1.caught && c1.first && f.inv.netLog.bfly.paon === 1 && c1.species === 1);
    ok("le délai entre deux coups est tenu par l'hôte", E.resolveNetCatch(f, "bfly", "paon", t0 + 1000, () => 0).reason === "cooldown");
    const c2 = E.resolveNetCatch(f, "carp", null, t0 + C.NET_COOLDOWN_MS, () => 0);
    ok("une carpe attrapée se compte (et reste relâchée : rien d'autre ne change)", c2.caught && f.inv.netLog.carp === 1 && (f.inv.fish[0] | 0) === 0);
    ok("une espèce inventée est refusée", E.resolveNetCatch(f, "bfly", "dragon", t0 + 1e6, () => 0).reason === "kind");
    const miss = E.resolveNetCatch(f, "carp", null, t0 + 2e6, () => 0.99);
    ok("un coup raté ne compte rien", miss.ok && !miss.caught && f.inv.netLog.carp === 1);
  }
}

/* ═══════════════════════════════════════════════════════════════════════════
   2026-10-04 — LES PATINS ET LEUR CHALET.
   ─────────────────────────────────────────────────────────────────────────────
   Le chalet existe (une fois), son comptoir s'atteint À PIED depuis le quai du
   train (le parcours de ce banc, `seen`), et l'achat tient ses quatre refus :
   hors saison, loin du comptoir, sans or, déjà chaussé. Le pas sur la glace, lui,
   est joué par `verify-patin`.
   ═══════════════════════════════════════════════════════════════════════════ */
section("Valley Town — le chalet des patins");
{
  const chs = tw.props.filter((p) => p.kind === "skateChalet");
  ok("le chalet est posé, une seule fois", chs.length === 1, chs.map((p) => `(${p.x},${p.y})`).join(" "));
  const ch = E.townSkateChalet(tw);
  let reachN = 0;
  if (ch) for (let y = ch.y - 3; y <= ch.y + ch.h + 3; y++) for (let x = ch.x - 3; x <= ch.x + ch.w + 3; x++) {
    if (!reach(x, y)) continue;
    // la semelle au centre de la case, comme `C.tileAnchor` la pose
    if (E.townSkateChaletDist(tw, x + 0.5, y + 0.5) <= C.TOWN_SKATE_CHALET_REACH) reachN++;
  }
  ok("son comptoir s'atteint à pied depuis le quai", reachN > 0, `${reachN} cases à portée du comptoir`);
  const mkS = () => { const f = { inv: {}, tools: {} }; E.normalizeFarmer(f); return f; };
  const f = mkS();
  const NOW = 1_000_000;
  ok("un fermier neuf n'a pas de patins loués", E.skatesLeftMs(f.inv, NOW) === 0 && f.inv.skatesUntil === 0 && f.inv.skates === 0);
  ok("hors de l'hiver, le chalet ne loue rien", E.resolveRentSkates(f, 1e9, "autumn", true, NOW).reason === "closed" && f.inv.skatesUntil === 0);
  ok("loin du comptoir, rien", E.resolveRentSkates(f, 1e9, "winter", false, NOW).reason === "far" && f.inv.skatesUntil === 0);
  ok("sans or, pas de location", E.resolveRentSkates(f, C.SKATES_RENT_PRICE - 1, "winter", true, NOW).reason === "noGold" && f.inv.skatesUntil === 0);
  const b = E.resolveRentSkates(f, C.SKATES_RENT_PRICE, "winter", true, NOW);
  ok("la location coûte le prix affiché, bien moins que l'ancienne paire (450 or)", b.ok && b.moneyDelta === -C.SKATES_RENT_PRICE && C.SKATES_RENT_PRICE < 450, `${C.SKATES_RENT_PRICE} or`);
  ok("elle dure quinze minutes RÉELLES (2026-10-06 : patins, longues lames et combinaison ensemble)", f.inv.skatesUntil === NOW + 15 * 60 * 1000 && C.SKATES_RENT_MS === 900000 && E.skatesLeftMs(f.inv, NOW + 899999) === 1 && E.skatesLeftMs(f.inv, NOW + 900000) === 0);
  /* 2026-11-12 — ON RAPPORTE LES PATINS : la fin du temps ne les reprend plus (on tombait sur la glace) ; on les garde, en retard,
     jusqu'à les rendre au comptoir. */
  ok("à la fin du temps, on GARDE les patins (plus de chute), en retard", f.inv.skatesOut === 1 && E.skatesActive(f.inv, NOW + 900000) && E.skatesActive(f.inv, NOW + 9e6) && E.skatesOverdueMs(f.inv, NOW + 930000) === 30000 && E.skatesOverdueMs(f.inv, NOW + 1000) === 0);
  ok("le temps restant décroît, jamais négatif", E.skatesLeftMs(f.inv, NOW + 1000) === 899000 && E.skatesLeftMs(f.inv, NOW + 9e6) === 0);
  ok("on ne loue pas deux fois de suite (ni pendant, ni en retard)", E.resolveRentSkates(f, 1e9, "winter", true, NOW + 1000).reason === "have" && E.resolveRentSkates(f, 1e9, "winter", true, NOW + 1000000).reason === "have");
  ok("rendue au comptoir, on peut en reprendre une (elle repart de zéro)", (() => { const b = E.resolveReturnSkates(f, true, NOW + 930000); const r = E.resolveRentSkates(f, 1e9, "winter", true, NOW + 1000000); return b.ok && !b.late && b.banMs === 0 && r.ok && f.inv.skatesUntil === NOW + 1000000 + 900000; })());
  ok("une ancienne paire achetée (2026-10-04) est remise à zéro", (() => { const g = { inv: { skates: 1 }, tools: {} }; E.normalizeFarmer(g); return g.inv.skates === 0 && !E.skatesActive(g.inv, NOW); })());
  ok("les avertissements tombent dans la location (60 s puis 15 s avant la fin)", C.SKATES_WARN_MS < C.SKATES_RENT_MS && C.SKATES_WARN2_MS < C.SKATES_WARN_MS);
  /* 2026-10-05 (nuit, fin quater) — LE MATÉRIEL : le prix suit la paire et la combinaison, l'hôte NORMALISE le choix, le dernier
     choix reste dans le sac, et sans matériel demandé on loue comme avant. */
  {
    const g = mkS();
    ok("un fermier neuf a le patin ordinaire blanc sans combinaison", g.inv.skateKit && g.inv.skateKit.type === "classic" && g.inv.skateKit.suit === 0 && g.inv.skateKit.color === 0);
    const lowP = C.SKATES_RENT_PRICE + PT.SKATE_KITS.race.extra - 1;
    ok("des longues lames sans l'or suffisant : refus, rien de loué", E.resolveRentSkates(g, lowP, "winter", true, NOW, { type: "race" }).reason === "noGold" && g.inv.skatesUntil === 0);
    const r1 = E.resolveRentSkates(g, 1e9, "winter", true, NOW, { type: "race", suit: 1, color: 3 });
    const both = PT.SKATE_KITS.race.extra + PT.SKATE_SUIT.extra;
    ok("longues lames + combinaison : le prix de base + les deux suppléments", r1.ok && r1.moneyDelta === -(C.SKATES_RENT_PRICE + both) && r1.price === C.SKATES_RENT_PRICE + both, `${r1.price} or`);
    ok("le matériel triplé le 2026-11-12 : 180 / 360 / 495 or", C.SKATES_RENT_PRICE === 180 && C.SKATES_RENT_PRICE + PT.SKATE_KITS.race.extra === 360 && C.SKATES_RENT_PRICE + both === 495);
    ok("le choix reste dans le sac (couleur comprise), pour les autres et pour la prochaine location", g.inv.skateKit.type === "race" && g.inv.skateKit.suit === 1 && g.inv.skateKit.color === 3);
    const h = mkS(); const r2 = E.resolveRentSkates(h, 1e9, "winter", true, NOW, { type: "mégapatin", suit: "x", color: 99 });
    ok("un choix invalide est ramené au patin ordinaire blanc (l'hôte ne croit jamais le client)", r2.ok && h.inv.skateKit.type === "classic" && h.inv.skateKit.color === 0 && r2.price === C.SKATES_RENT_PRICE + PT.SKATE_SUIT.extra);
    const k = mkS(); k.inv.skateKit = { type: "race", suit: 0, color: 5 };
    const r3 = E.resolveRentSkates(k, 1e9, "winter", true, NOW);
    ok("sans matériel demandé, on reprend le dernier choix du sac", r3.ok && r3.price === C.SKATES_RENT_PRICE + PT.SKATE_KITS.race.extra && k.inv.skateKit.color === 5);
    /* ⚠️ L'HORODATAGE EN ms NE SE TRONQUE PAS (`| 0` le rendait négatif une moitié de chaque cycle de 49,7 jours) : on joue la
       location à une VRAIE heure d'horloge, et à une heure dont les 32 bits bas sont négatifs. */
    for (const real of [1791235991701, 1791235991701 + 2.2e9]) {
      const w = mkS(); const rr = E.resolveRentSkates(w, 1e9, "winter", true, real);
      ok(`une location à l'heure ${real} est active (32 bits ${(real | 0) < 0 ? "négatifs" : "positifs"})`, rr.ok && E.skatesActive(w.inv, real + 1000) && E.skatesLeftMs(w.inv, real + 1000) === C.SKATES_RENT_MS - 1000 && E.skatesLeftMs(w.inv, real + C.SKATES_RENT_MS) === 0 && E.skatesOverdueMs(w.inv, real + C.SKATES_RENT_MS + 5000) === 5000);
    }
    const m2 = { inv: { skateKit: { type: "race", suit: 1, color: 7 } }, tools: {} }; E.normalizeFarmer(m2);
    ok("un matériel déjà rangé survit à la normalisation du sac", m2.inv.skateKit.type === "race" && m2.inv.skateKit.suit === 1 && m2.inv.skateKit.color === 7);
  }
  /* 2026-11-12 — LE RETOUR AU STAND, LA PÉNALITÉ, L'INTERDICTION (réponses de Guillaume du 2026-11-12 : une minute de délai, la
     pénalité = le prix payé encore, l'interdiction 1 / 3 / 5 min selon les retards du jour de Paris, les patins seulement). */
  {
    const D = 20500, END = NOW + C.SKATES_RENT_MS;
    const g = mkS();
    ok("un sac neuf déclare les champs du retour (aucun reste d'une ancienne sauvegarde)", g.inv.skatesOut === 0 && g.inv.skatesPaid === 0 && g.inv.skatesFined === 0 && g.inv.skatesBanUntil === 0 && g.inv.skatesLateDay === -1 && g.inv.skatesLateN === 0);
    const r0 = E.resolveRentSkates(g, 1e9, "winter", true, NOW, { type: "race" });
    ok("louer pose la paire « dehors » et retient ce qu'elle a coûté", r0.ok && g.inv.skatesOut === 1 && g.inv.skatesPaid === r0.price && E.skatesPaidOf(g.inv) === r0.price);
    ok("pas de pénalité pendant la location, ni dans la minute qui suit la fin", !E.resolveSkatesLate(g, 1e9, NOW + 1000, D).ok && !E.resolveSkatesLate(g, 1e9, END + C.SKATES_GRACE_MS - 1, D).ok && g.inv.skatesFined === 0);
    ok("loin du comptoir, on ne rend rien (ni en retard, ni avant)", E.resolveReturnSkates(g, false, END + 1000).reason === "far" && E.resolveReturnSkates(g, false, END + 1000, { auto: true }).reason === "far" && g.inv.skatesOut === 1);
    const late = E.resolveSkatesLate(g, 1e9, END + C.SKATES_GRACE_MS, D);
    ok("une minute après la fin : la pénalité, le prix payé encore, une seule fois", late.ok && late.fine === r0.price && late.moneyDelta === -r0.price && g.inv.skatesFined === 1 && !E.resolveSkatesLate(g, 1e9, END + 9e5, D).ok, `${late.fine} or`);
    ok("pénalisé et sorti de la glace, le retour automatique est accepté hors du comptoir", (() => { const b = E.resolveReturnSkates(g, false, END + 70000, { auto: true }); return b.ok && b.late && b.banMs === C.SKATES_BAN_MS[0] && !E.skatesActive(g.inv, END + 70000); })());
    ok("puis une minute sans relouer, et la location reprend ensuite", E.resolveRentSkates(g, 1e9, "winter", true, END + 70000 + 59999).reason === "banned" && E.resolveRentSkates(g, 1e9, "winter", true, END + 70000 + 60000).ok);
    const bans = [];
    let t = END + 200000;
    for (let i = 0; i < 4; i++) {
      t += C.SKATES_RENT_MS + C.SKATES_GRACE_MS;
      E.resolveSkatesLate(g, 1e9, t, D);
      bans.push(E.resolveReturnSkates(g, true, t + 1).banMs);
      t += 6 * 60000;
      E.resolveRentSkates(g, 1e9, "winter", true, t);
    }
    ok("la récidive du jour : 3 min, puis 5, puis 5 (le premier retard du jour en valait 1)", bans[0] === 180000 && bans[1] === 300000 && bans[2] === 300000 && bans[3] === 300000, bans.map((b) => b / 60000).join(" / ") + " min");
    const tt = t + C.SKATES_RENT_MS + C.SKATES_GRACE_MS;
    E.resolveSkatesLate(g, 1e9, tt, D + 1);
    ok("le lendemain (Paris), le compteur repart : 1 min", E.resolveReturnSkates(g, true, tt + 1).banMs === 60000 && g.inv.skatesLateN === 1);
    const h = mkS(); E.resolveRentSkates(h, 1e9, "winter", true, NOW);
    const poor = E.resolveSkatesLate(h, 50, NOW + C.SKATES_RENT_MS + C.SKATES_GRACE_MS, D);
    ok("la pénalité ne rend jamais la caisse négative", poor.ok && poor.fine === 50 && poor.moneyDelta === -50);
    const k = mkS(); E.resolveRentSkates(k, 1e9, "winter", true, NOW);
    ok("rendue avant l'heure : rien à payer, pas d'interdiction", (() => { const b = E.resolveReturnSkates(k, true, NOW + 60000); return b.ok && b.early && !b.late && b.banMs === 0 && k.inv.skatesBanUntil === 0; })());
    const q = mkS(); E.resolveRentSkates(q, 1e9, "winter", true, NOW); E.resolveSkatesLate(q, 1e9, NOW + C.SKATES_RENT_MS + C.SKATES_GRACE_MS, D);
    ok("hors de l'hiver, la paire se rend seule, sans interdiction (plus de comptoir)", (() => { const b = E.resolveReturnSkates(q, false, NOW + 2e6, { closed: true }); return b.ok && !b.late && b.banMs === 0 && q.inv.skatesOut === 0; })());
    ok("rien à rendre : refusé", E.resolveReturnSkates(mkS(), true, NOW).reason === "none");
    const old = { inv: { skatesUntil: NOW + 1000 }, tools: {} }; E.normalizeFarmer(old);
    ok("une location d'AVANT (sans `skatesOut`) finit seule à l'heure, sans pénalité tombée du ciel", E.skatesActive(old.inv, NOW) && !E.skatesActive(old.inv, NOW + 1000) && E.skatesOverdueMs(old.inv, NOW + 9e5) === 0 && !E.resolveSkatesLate(old, 1e9, NOW + 9e5, D).ok);
  }
}

fs.rmSync(tmp, { recursive: true, force: true });
console.log(`\n${fails === 0 ? "✅" : "❌"} ${total - fails}/${total} contrôles passés.\n`);
process.exit(fails === 0 ? 0 : 1);
