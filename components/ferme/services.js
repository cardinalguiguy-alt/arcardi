/* =============================================================================
   services.js — LES SERVICES : des missions de quartier façon GTA, sans violence (2026-11-22, lot 1). PUR.
   -----------------------------------------------------------------------------
   Guillaume : « inspire-toi des missions mineures dans des jeux GTA (sans violence) : aider untel à faire ceci ou cela, apporter quelque
   chose à quelqu'un pour obtenir un contact ». Conception et décisions : `docs/PROJETS.md` §15. Le patron est celui de `quete.js` : une
   TABLE de missions, un état PARTAGÉ (`shared.services`, sauvegardé dans le JSON — aucune migration), des RÉSOLVEURS PURS que l'hôte
   appelle pour chaque geste (`req` « service ») et qu'un banc peut jouer (`tools/verify-services.mjs`).
   · LE FIL DU LOT 1 : trois boulistes, trois genres de mission, chaque fin ouvre le contact suivant —
     Mireille (COURSIER : deux affiches à coller) → Fernand (TROUVER : dégager une borne à la ferme) → Toinou (LIVRER : deux poissons).
   · PARTAGÉ : une mission acceptée par l'un se fait à deux ; la paie va à la caisse commune ; à deux, la borne se dégage deux fois plus
     vite (chacun ses coups de pelle) — JAMAIS une serrure à deux (QUETE §17).
   · UNE SEULE MISSION EN COURS À LA FOIS (pour la ferme) : c'est un fil qu'on suit ensemble, pas une liste de corvées.
   ⚠️ Les TEXTES vivent dans fermeStrings.js (`L.services`), sous les mêmes identifiants ; ici, rien que des règles.
   ========================================================================== */

/* LA TABLE. `giver` : l'identifiant du bouliste (boulistes.js) ; `needs` : la mission à finir d'abord ; `pay` : l'or à la caisse
   commune ; `steps` : les étapes, dans l'ordre ; `contact` : le donneur qu'on rencontre en la finissant (null : fin du fil). */
/* 2026-11-22 (lot 2) — Guillaume : « sois inventif, pas de missions trop bavardes, simples à comprendre, belles ; des récompenses à
   gagner, des cadeaux (pas de l'or seulement, mais un peu quand même) ». Chaque mission donne donc un CADEAU (`gift` : une décoration
   du catalogue, `C.UNIQUE_DECORATIONS`, posée dans le sac de celui qui rend compte — elle se pose ensuite à la main, chez soi) et un peu
   d'or ; chaque mission du lot 2 laisse une trace BELLE dans le monde (`visit` : des lieux marqués d'un cercle au sol, qu'un geste
   change — un lampion s'allume, un jalon se plante, une bouteille quitte l'eau). */
export const SERVICES = {
  affiche: {
    giver: "pnj:mireille", needs: null, pay: 60, gift: "f_tulips", contact: "pnj:fernand",
    steps: [{ kind: "post", places: ["news", "station"] }, { kind: "return" }],
  },
  borne: {
    giver: "pnj:fernand", needs: "affiche", pay: 80, gift: "sunwheel", contact: "pnj:toinou",
    steps: [{ kind: "dig", place: "borne", work: 12 }, { kind: "return" }],
  },
  soupe: {
    giver: "pnj:toinou", needs: "borne", pay: 80, gift: "gnome", contact: "pnj:mireille",
    steps: [{ kind: "deliver", item: "fish", n: 2 }],
  },
  // ── LOT 2 ──
  lampions: {   // à la tombée du jour, trois lampions autour du boulodrome ; le club joue sous leur lumière (ils brillent jusqu'au matin)
    giver: "pnj:mireille", needs: "soupe", pay: 50, gift: "f_peony", contact: "pnj:fernand",
    steps: [{ kind: "visit", spots: ["lamp1", "lamp2", "lamp3"], from: 18 }, { kind: "return" }],
  },
  jalons: {     // trois jalons rouge et blanc plantés dans le pré de la ferme, pour le nouveau cadastre ; ils restent
    giver: "pnj:fernand", needs: "lampions", pay: 70, gift: "fountain", contact: "pnj:toinou",
    steps: [{ kind: "visit", spots: ["stake1", "stake2", "stake3"] }, { kind: "return" }],
  },
  bouteille: {  // une bouteille flotte dans la rivière depuis des jours ; dedans, un mot de Josette
    giver: "pnj:toinou", needs: "jalons", pay: 60, gift: "f_daisies", contact: null,
    steps: [{ kind: "visit", spots: ["bottle"] }, { kind: "return" }],
  },
};
export const ORDER = ["affiche", "borne", "soupe", "lampions", "jalons", "bouteille"];

/* ── LOT 3 (2026-11-22) — LES PETITES DEMANDES DU SOIR ─────────────────────────────────────────────────────────────────────────────
   Le §0 de PROJETS : « une raison de jouer ensemble chaque soir ». Une fois l'affiche de Mireille rendue, UN bouliste par jour (il tourne :
   le numéro du jour), une demande d'une phrase qui relie la ferme à la ville — des poissons pour la marmite de Toinou, des légumes pour la
   buvette de Mireille, du bois ou des pierres pour le terrain de Fernand ; un peu d'or et UNE FLEUR EN POT, différente selon le jour (seize
   à collectionner). La même pour les deux joueurs (une pure fonction du jour). Une mission du fil passe toujours avant. */
export const DAILY = {
  "pnj:toinou": { item: "fish", n: [1, 2], pay: 30 },
  "pnj:mireille": { item: "crop", n: [3, 4], pay: 30 },
  "pnj:fernand": { item: "wood", alt: "stone", n: [4, 6], altN: [3, 5], pay: 35 },
};
export const DAILY_GIVERS = ["pnj:toinou", "pnj:mireille", "pnj:fernand"];
export const FLOWERS = ["f_tulips", "f_roses", "f_sunflower", "f_daisies", "f_lavender", "f_orchid", "f_daffodils", "f_hyacinth", "f_peony",
  "f_hydrangea", "f_pansies", "f_geranium", "f_carnations", "f_iris", "f_poppies", "f_cactus"];
const hday = (d) => { let h = (Math.imul(d | 0, 0x9e3779b1) ^ 0x5bd1e995) >>> 0; h = Math.imul(h ^ (h >>> 15), 0x85ebca6b) >>> 0; return (h ^ (h >>> 13)) >>> 0; };
/* La demande du jour `day` : une mission à une étape (livrer), identifiée « jour:N ». */
export function dailyOf(day) {
  const d = day | 0, g = DAILY_GIVERS[((d % 3) + 3) % 3], D = DAILY[g], h = hday(d);
  const alt = !!(D.alt && (h & 1)), item = alt ? D.alt : D.item, [a, b] = alt ? D.altN : D.n;
  const n = a + ((h >>> 3) % (b - a + 1));
  return { id: "jour:" + d, day: d, giver: g, needs: "affiche", pay: D.pay, gift: FLOWERS[(h >>> 7) % FLOWERS.length], contact: null, daily: true, item, n,
    steps: [{ kind: "deliver", item, n }] };
}
/* La fiche d'une mission, du fil ou du jour. */
export function spec(id) {
  if (SERVICES[id]) return SERVICES[id];
  const m = /^jour:(-?\d+)$/.exec(String(id || ""));
  return m ? dailyOf(+m[1]) : null;
}
export const DIG_GAP_MS = 220;   // un coup de pelle par joueur toutes les 0,22 s au plus (l'hôte le tient : pas de pelle à la milliseconde)
/* Où se trouvent les lieux des missions. `news` : le tableau des nouvelles de la place (Valley Town) ; `station` : le quai de la
   gare de la ferme ; `borne` : la borne de Fernand, au bord de la rivière de la ferme. La position exacte se lit dans le jeu
   (FermeGame.js, `serviceSpotOf`) : ici, seulement la carte. */
export const PLACES = { news: "town", station: "farm", borne: "farm", lamp1: "town", lamp2: "town", lamp3: "town", stake1: "farm", stake2: "farm", stake3: "farm", bottle: "farm" };

export const blank = () => ({ done: {}, active: null, borne: false, posters: {}, marks: {} });
export function norm(st) {
  const s = st && typeof st === "object" ? st : blank();
  if (!s.done || typeof s.done !== "object") s.done = {};
  if (!s.posters || typeof s.posters !== "object") s.posters = {};
  if (!s.marks || typeof s.marks !== "object") s.marks = {};   // lot 2 : ce que les gestes ont changé dans le monde (lieu → jour)
  if (s.active && !spec(s.active.id)) s.active = null;
  s.borne = !!s.borne;
  return s;
}

/* La mission que `giver` propose maintenant (son identifiant), ou null : la première de la table qui est la sienne, pas encore faite,
   dont la précédente est faite — et seulement si rien n'est en cours. */
export function offerOf(st, giver, day) {
  const s = norm(st);
  if (s.active) return null;
  for (const id of ORDER) {
    const m = SERVICES[id];
    if (m.giver !== giver || s.done[id]) continue;
    if (m.needs && !s.done[m.needs]) return null;   // sa prochaine mission du fil attend : rien d'autre ne passe avant
    return id;
  }
  // le fil de ce donneur est fini (ou il n'en a plus pour l'instant) : la demande du soir, si c'est son jour
  if (day != null && s.done.affiche) {
    const dl = dailyOf(day);
    if (dl.giver === giver && !s.done[dl.id]) return dl.id;
  }
  return null;
}
/* L'étape en cours ({ kind, … } de la table), ou null. */
export function stepOf(st) {
  const s = norm(st);
  if (!s.active) return null;
  return spec(s.active.id).steps[s.active.step] || null;
}
/* Ce donneur attend-il qu'on revienne le voir (une étape « return », ou une livraison) ? */
export function awaits(st, giver) {
  const s = norm(st), k = stepOf(s);
  return !!(k && spec(s.active.id).giver === giver && (k.kind === "return" || k.kind === "deliver"));
}
/* Ce que le bandeau affiche : { id, kind, place, places (restants), have, need } ou null. */
export function objective(st) {
  const s = norm(st), k = stepOf(s);
  if (!k) return null;
  const a = s.active, base = { id: a.id, kind: k.kind, giver: spec(a.id).giver };
  if (k.kind === "post") return { ...base, places: k.places.filter((p) => !(a.posted && a.posted[p])), have: k.places.filter((p) => a.posted && a.posted[p]).length, need: k.places.length };
  if (k.kind === "dig") return { ...base, place: k.place, have: a.work | 0, need: k.work };
  if (k.kind === "deliver") return { ...base, item: k.item, have: a.given | 0, need: k.n };
  if (k.kind === "visit") return { ...base, spots: k.spots.filter((p) => !(a.posted && a.posted[p])), have: k.spots.filter((p) => a.posted && a.posted[p]).length, need: k.spots.length, from: k.from || 0 };
  return base;
}

/* LE RÉSOLVEUR (côté hôte). `act` : { act: "accept" | "drop" | "post" | "dig" | "turnin", id, place, giver } ; `ctx` : { day, inv (le
   sac du fermier qui agit : on y prend les poissons), by (son identifiant), now (ms, horloge de l'hôte), lastDig (Map : by → instant) }.
   Rend { ok, pay, contact, done (id fini), chat: { key, n }, invChanged } — `chat` dit ce qu'on annonce à tous. Ne lève jamais. */
export function resolve(st, act, ctx) {
  const s = norm(st), a = act || {}, c = ctx || {};
  const fail = (why) => ({ ok: false, why });
  if (a.act === "accept") {
    const m = spec(a.id);
    if (!m || offerOf(s, m.giver, c.day) !== a.id) return fail("indisponible");
    s.active = { id: a.id, step: 0, posted: {}, work: 0, given: 0, by: c.by || null, day: c.day | 0 };
    return { ok: true, chat: { key: "accept", id: a.id } };
  }
  if (!s.active) return fail("rien");
  const m = spec(s.active.id), k = m.steps[s.active.step];
  if (a.act === "drop") {
    if (a.id !== s.active.id) return fail("autre");
    s.active = null;
    return { ok: true, chat: { key: "drop", id: a.id } };
  }
  const next = () => { s.active.step++; };
  if (a.act === "post") {
    if (!k || k.kind !== "post" || !k.places.includes(a.place) || s.active.posted[a.place]) return fail("pas ici");
    s.active.posted[a.place] = 1;
    s.posters[a.place] = c.day | 0;   // l'affiche RESTE au mur (le monde garde la trace)
    if (k.places.every((p) => s.active.posted[p])) next();
    return { ok: true, chat: { key: "post", id: s.active.id, place: a.place } };
  }
  if (a.act === "visit") {
    if (!k || k.kind !== "visit" || !k.spots.includes(a.place) || s.active.posted[a.place]) return fail("pas ici");
    if (k.from && !(c.hour >= k.from)) return fail("trop tôt");
    s.active.posted[a.place] = 1;
    s.marks[a.place] = c.day | 0;
    if (k.spots.every((p) => s.active.posted[p])) next();
    return { ok: true, chat: { key: "visit", id: s.active.id, place: a.place } };
  }
  if (a.act === "dig") {
    if (!k || k.kind !== "dig") return fail("pas ici");
    const last = c.lastDig && c.lastDig.get(c.by);
    if (last != null && c.now - last < DIG_GAP_MS) return fail("trop vite");
    if (c.lastDig) c.lastDig.set(c.by, c.now);
    s.active.work = (s.active.work | 0) + 1;
    if (s.active.work >= k.work) { s.borne = true; next(); return { ok: true, chat: { key: "dug", id: s.active.id } }; }
    return { ok: true };
  }
  if (a.act === "turnin") {
    if (!k || m.giver !== a.giver) return fail("pas lui");
    if (k.kind === "deliver") {
      const gave = takeFrom(c.inv, k.item, k.n - (s.active.given | 0));
      if (!gave) return fail("rien à donner");
      s.active.given = (s.active.given | 0) + gave;
      if (s.active.given < k.n) return { ok: true, invChanged: true, chat: { key: "gave", id: s.active.id, n: gave, item: k.item } };
      return { ...complete(s, c), invChanged: true };
    }
    if (k.kind === "return") return complete(s, c);
    return fail("pas encore");
  }
  return fail("geste inconnu");
}
/* Prend jusqu'à `want` unités de `item` dans le sac : poissons et légumes, les plus COMMUNS d'abord (l'indice 0 est le plus courant :
   on ne prend pas sa plus belle prise à qui rend service) ; bois et pierre, au compte. Rend combien on a pris. */
export function takeFrom(inv, item, want) {
  if (!inv || !(want > 0)) return 0;
  let gave = 0;
  if (item === "fish" || item === "crop") {
    const arr = inv[item === "fish" ? "fish" : "crops"];
    if (Array.isArray(arr)) for (let i = 0; i < arr.length && gave < want; i++) while (arr[i] > 0 && gave < want) { arr[i]--; gave++; }
    return gave;
  }
  const have = inv[item] | 0;
  gave = Math.min(have, want);
  inv[item] = have - gave;
  return gave;
}
/* Combien `inv` en a (pour l'interface : le bouton « Donner »). */
export function countOf(inv, item) {
  if (!inv) return 0;
  if (item === "fish" || item === "crop") { const arr = inv[item === "fish" ? "fish" : "crops"]; return Array.isArray(arr) ? arr.reduce((t, v) => t + (v | 0), 0) : 0; }
  return inv[item] | 0;
}
function complete(s, c) {
  const id = s.active.id, m = spec(id);
  s.done[id] = (c.day | 0) || 1;
  // les demandes du soir passées s'oublient au bout d'une semaine (l'état ne grossit pas d'une clé par jour pour toujours)
  for (const k of Object.keys(s.done)) if (/^jour:/.test(k) && (c.day | 0) - s.done[k] > 7) delete s.done[k];
  s.active = null;
  // le cadeau : une décoration dans le sac de celui qui rend compte (elle se pose à la main, chez soi)
  if (m.gift && c.inv) { if (!c.inv.decor || typeof c.inv.decor !== "object") c.inv.decor = {}; c.inv.decor[m.gift] = (c.inv.decor[m.gift] | 0) + 1; }
  return { ok: true, pay: m.pay, gift: m.gift || null, contact: m.contact, done: id, invChanged: !!(m.gift && c.inv), chat: { key: "done", id, n: m.pay } };
}
