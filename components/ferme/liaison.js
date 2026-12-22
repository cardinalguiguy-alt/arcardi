/* =============================================================================
   liaison.js — LA LIAISON ENTRE JOUEURS : CE QU'ELLE VAUT, ET COMMENT ON LA MÉNAGE (2026-12-22), PUR.
   -----------------------------------------------------------------------------
   Guillaume : « je joue avec des gens en Asie et en Australie et le lag est un peu gênant ». Trois choses ici, sans un message de plus :

   1. LE DÉLAI SE MESURE DANS LE SIGNAL DE PRÉSENCE (`ping`, 20 s, FermeGame.js) qui partait déjà. Chaque signal porte l'heure de son
      émetteur (`t`), et pour chacun des autres l'heure de SON dernier signal et depuis combien de temps on l'a reçu (`e`). L'autre en
      déduit l'aller-retour : maintenant − t − attente. ⚠️ Aucune horloge ne se compare à une autre (noyau §3) : `t` revient chez celui
      qui l'a écrit, et seule une DURÉE est mesurée par l'autre.
   2. LE MEILLEUR HÔTE : le signal porte aussi les délais de son émetteur (`r`) ; chacun connaît donc tout le tableau. L'hôte est
      l'aller-retour obligé de chaque action : le mieux placé est celui dont la somme des délais vers les autres est la plus faible.
   3. LE LOT (`makeLot`) : les nouvelles des habitants (`PERIODIQUES`) attendent `LOT_MS` et partent ensemble, ou avec la première
      nouvelle urgente qui passe. Mesuré le 2026-11-01 : l'hôte envoyait 8,5 messages/s, dont 6,9 pour eux, et le plafond est de 10 — au
      delà, un message est jeté sans erreur. ⚠️ L'ORDRE EST GARDÉ : un lot est la LISTE des messages, rejouée telle quelle à l'arrivée
      (`applyLot`). Les fondre en un seul objet aurait fait passer tous les départs avant tous les arrêts.
   ========================================================================== */

/* ── 1. LE DÉLAI ────────────────────────────────────────────────────────── */
const GARDE = 5;   // on garde les cinq dernières mesures : la médiane ignore un à-coup isolé
export function makeLiaison(moi) { return { moi, hote: null, vus: new Map(), rtt: new Map(), table: new Map() }; }
/* Ce qu'on joint au signal : son heure, l'écho des autres, ses propres délais. */
export function pingPayload(L, now) {
  const e = {}, r = {};
  for (const [id, v] of L.vus) if (now - v.a < 90000) e[id] = [v.t, Math.round(now - v.a)];
  for (const id of L.rtt.keys()) { const d = delai(L, id); if (d != null) r[id] = d; }
  return { t: Math.round(now), e, r };
}
export function onPing(L, p, now) {
  if (!p || !p.id || p.id === L.moi) return;
  if (p.h) L.hote = p.id; else if (L.hote === p.id) L.hote = null;   // l'hôte se dit dans son signal ; il peut changer en cours de partie
  if (typeof p.t === "number") L.vus.set(p.id, { t: p.t, a: now });
  const m = p.e && p.e[L.moi];
  if (Array.isArray(m)) {
    const d = now - m[0] - m[1];
    if (d >= 0 && d < 10000) { const l = L.rtt.get(p.id) || []; l.push(d); if (l.length > GARDE) l.shift(); L.rtt.set(p.id, l); }
  }
  if (p.r) L.table.set(p.id, p.r);
}
export function oublie(L, id) { if (L.hote === id) L.hote = null; L.vus.delete(id); L.rtt.delete(id); L.table.delete(id); }
export function delai(L, id) {
  const l = L.rtt.get(id);
  if (!l || !l.length) return null;
  const s = [...l].sort((a, b) => a - b);
  return Math.round(s[Math.floor((s.length - 1) / 2)]);
}
/* « bonne », « correcte », « lente » : ce que l'aller-retour change au geste (au-delà d'un quart de seconde, on attend). */
export const qualite = (ms) => (ms == null ? null : ms < 120 ? "bonne" : ms < 260 ? "correcte" : "lente");

/* ── 2. LE MEILLEUR HÔTE ────────────────────────────────────────────────── */
function entre(L, a, b) {
  const de = (x, y) => (x === L.moi ? delai(L, y) : (L.table.get(x) || {})[y]);
  const u = de(a, b), v = de(b, a);
  return u == null ? (v == null ? null : v) : v == null ? u : (u + v) / 2;
}
/* Le délai moyen des autres si `h` était l'hôte ; null tant qu'une mesure manque. */
export function moyenneSi(L, h, ids) {
  let s = 0, n = 0;
  for (const x of ids) { if (x === h) continue; const d = entre(L, h, x); if (d == null) return null; s += d; n++; }
  return n ? s / n : null;
}
/* À deux, changer d'hôte ne change que CELUI qui attend, jamais le total : on ne conseille rien. À partir de trois, on conseille si le
   gain est franc (un quart et 50 ms) : proposer de tout déplacer pour dix millisecondes serait du bruit. */
export function meilleurHote(L, hote, ids) {
  if (ids.length < 3) return null;
  const act = moyenneSi(L, hote, ids);
  if (act == null) return null;
  let best = null;
  for (const id of ids) { const m = moyenneSi(L, id, ids); if (m != null && (!best || m < best.m)) best = { id, m }; }
  return best && best.id !== hote && act - best.m >= 50 && best.m <= act * 0.75 ? { id: best.id, avant: Math.round(act), apres: Math.round(best.m) } : null;
}

/* ── 3. LE LOT ──────────────────────────────────────────────────────────── */
export const LOT_MS = 350;
export const PERIODIQUES = new Set(["residentPaths", "residentStops", "visitorSim", "greg", "soan", "harald", "hostNow"]);
export const peutAttendre = (payload) => { const k = Object.keys(payload || {}); return k.length > 0 && k.every((x) => PERIODIQUES.has(x)); };
/* `envoie(payload)` émet pour de bon ; `minuterie(fn, ms)` : `setTimeout` (un banc fournit la sienne). Rend { passe, vide }.
   `passe(payload)` rend `null` si le message attend, sinon le payload à émettre maintenant (avec ce qui attendait DEVANT lui). */
export function makeLot(envoie, minuterie, ms = LOT_MS) {
  let file = [], arme = false;
  const prend = (dernier) => { const l = dernier ? [...file, dernier] : file; file = []; return l.length === 1 ? l[0] : { lot: l }; };
  const vide = () => { if (file.length) envoie(prend(null)); };
  return {
    passe(payload) {
      if (peutAttendre(payload)) { file.push(payload); if (!arme) { arme = true; minuterie(() => { arme = false; vide(); }, ms); } return null; }
      return file.length ? prend(payload) : payload;
    },
    vide,
    get attente() { return file.length; },
  };
}
/* À l'arrivée : chaque message du lot, dans l'ordre. Une nouvelle qui échoue n'emporte pas les suivantes. */
export function applyLot(p, applique, erreur) {
  if (!p || !Array.isArray(p.lot)) { applique(p); return; }
  for (const q of p.lot) { try { applique(q); } catch (e) { if (erreur) erreur(e); } }
}
