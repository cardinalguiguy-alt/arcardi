/* =============================================================================
   prediction.js — LES GESTES IMMÉDIATS DE L'INVITÉ (2026-12-22), PUR.
   -----------------------------------------------------------------------------
   L'hôte est l'autorité (noyau §3) : l'invité demande, l'hôte tranche, l'invité voit. D'Australie, un coup de houe se voyait donc un
   aller-retour plus tard (0,3 s et plus). Ici, l'invité joue CHEZ LUI le même résolveur que l'hôte (`E.resolveAct`), tout de suite, et
   l'hôte confirme ou défait.

   ⚠️⚠️ RIEN N'EST COMPTÉ DEUX FOIS, ET C'EST PAR CONSTRUCTION : on ne prédit que LA CASE (son sol, son objet, sa culture) et les éclats du
   geste. L'or, l'énergie, les graines, les récoltes ne sont jamais écrits ici : ils arrivent de l'hôte en valeurs ABSOLUES (`farmer`), pas
   en différences. La copie du fermier qui sert au calcul est jetée après.

   ⚠️ CHAQUE CASE PRÉDITE GARDE SA VÉRITÉ (`base`) : ce que l'hôte en a dit en dernier. Tant qu'un geste y attend sa réponse, les nouvelles
   de l'hôte vont dans `base` et pas à l'écran — sinon la réponse au premier coup effacerait le deuxième pendant un instant. Quand plus
   rien n'attend, la case prend `base` : un geste refusé se défait donc tout seul, sans cas particulier.
   ⚠️ LA RÉPONSE PORTE LE NUMÉRO DU GESTE (`ack`), même pour un refus. Sans réponse au bout de `ATTENTE_MS` (message perdu), on rend la case
   et on demande à l'hôte ce qu'il en est (`cellAsk`) : un message perdu désynchronisait une case jusqu'au rechargement.
   ⚠️ NE SONT PRÉDITS QUE LES GESTES D'UNE SEULE CASE. Les tirages au sort (gemme, or du rocher) restent à l'hôte : leurs éclats sont retirés
   ici et joués à sa réponse.
   ========================================================================== */
import * as C from "./fermeConstants.mjs";
import * as E from "./fermeEngine.mjs";

export const PREDITS = new Set(["till", "water", "plant", "harvest", "chop", "mine", "scythe"]);
const ECLATS = new Set(["till", "water", "harvest", "chop", "treedown", "mine", "rockdown", "trim"]);   // le reste (gem, gold) est un tirage
export const ATTENTE_MS = 4000;

export function makePrediction() { return { w: null, n: 0, file: [], cases: new Map() }; }
const cropCopy = (c) => (c ? { t: c.t, n: c.n || 1, bankedMs: c.bankedMs || 0, wateredAt: c.wateredAt || null } : null);
const lire = (w, i) => ({ g: w.ground[i], o: w.objects[i], hp: w.objHp.has(i) ? w.objHp.get(i) : null, c: cropCopy(w.crops.get(i)) });
function ecrire(w, i, s) {
  w.ground[i] = s.g; w.objects[i] = s.o;
  if (s.hp == null) w.objHp.delete(i); else w.objHp.set(i, s.hp);
  if (s.c) w.crops.set(i, cropCopy(s.c)); else w.crops.delete(i);
}
const memeMonde = (P, w) => { if (P.w !== w) { P.w = w; P.file = []; P.cases = new Map(); } };   // un instantané a refait le monde : on repart de lui

/* Le geste, joué ici. `moi` : { energy, tools, inv } (ce que l'hôte en a dit en dernier). Rend { n, fx, i } ou `null` si rien ne change (la
   requête part quand même : c'est l'hôte qui explique pourquoi). */
export function predire(P, w, moi, req, now) {
  memeMonde(P, w);
  if (!PREDITS.has(req.action) || !moi || !moi.inv || !moi.tools) return null;
  const x = req.x | 0, y = req.y | 0;
  if (x < 0 || y < 0 || x >= C.MAP_W || y >= C.MAP_H) return null;
  const i = E.idxOf(x, y), avant = lire(w, i);
  const f = JSON.parse(JSON.stringify({ energy: moi.energy, tools: moi.tools, inv: moi.inv }));
  f.x = req.px; f.y = req.py;
  // Ce que les gestes encore sans réponse ont déjà pris : sans cela, la dernière graine se planterait trois fois à l'écran.
  for (const g of P.file) { f.energy -= g.de; if (g.graine >= 0 && f.inv.seeds) f.inv.seeds[g.graine] = Math.max(0, (f.inv.seeds[g.graine] || 0) - 1); }
  const e0 = f.energy;
  const r = E.resolveAct(w, f, req);
  if (!r.invChanged && !r.fx.length && !r.tiles.length && !r.cropTiles.length) return null;
  if (!P.cases.has(i)) P.cases.set(i, { base: avant, sale: false });
  const fx = r.fx.filter((q) => ECLATS.has(q.k));
  const g = { n: ++P.n, i, t: now, apres: lire(w, i), fx: fx.map((q) => q.k), de: Math.max(0, e0 - f.energy), graine: req.action === "plant" && r.cropTiles.length ? req.seed | 0 : -1 };
  P.file.push(g);
  return { n: g.n, i, fx, tuile: r.tiles.length > 0 };
}
const poser = (P, i) => { if (P.file.some((g) => g.i === i)) return false; const k = P.cases.get(i); P.cases.delete(i); ecrire(P.w, i, k.base); return k.sale; };

/* Une nouvelle de l'hôte : rend ce qu'il reste à appliquer comme avant ({ tiles, crops, fx }) ; les cases en attente sont tenues ici.
   `demander` : les cases dont on n'est plus sûr (un refus au milieu d'une suite de gestes). */
export function recevoir(P, w, p, moiId) {
  memeMonde(P, w);
  const out = { tiles: p.tiles, crops: p.crops, fx: p.fx, demander: [], change: false };
  if (!P.cases.size) return out;
  const vues = new Set();
  if (p.tiles) out.tiles = p.tiles.filter((t) => {
    const k = P.cases.get(t.i); if (!k) return true;
    k.base.g = t.g; k.base.o = t.o; vues.add(t.i);
    // les mêmes règles que `applyDeltas` : pas d'objet, pas de vie ; une souche en a deux
    if (t.o === C.O_NONE) k.base.hp = null; else if (typeof t.hp === "number") k.base.hp = t.hp; else if (t.o === C.O_STUMP) k.base.hp = 2;
    return false;
  });
  if (p.crops) out.crops = p.crops.filter((c) => { const k = P.cases.get(c.i); if (!k) return true; k.base.c = cropCopy(c.c); vues.add(c.i); return false; });
  if (p.ack && p.ack.id === moiId) {
    const j = P.file.findIndex((g) => g.n === p.ack.n);
    if (j >= 0) {
      const g = P.file[j]; P.file.splice(j, 1);
      const k = P.cases.get(g.i);
      if (p.ack.ok) { if (k && !vues.has(g.i)) k.base = g.apres; }          // accepté sans nouvelle de la case (un coup de hache qui n'abat pas)
      else if (k && P.file.some((q) => q.i === g.i)) k.sale = true;          // refusé, d'autres gestes attendent sur la même case
      if (p.fx) { const deja = [...g.fx]; out.fx = p.fx.filter((q) => { const a = deja.indexOf(q.k); if (a < 0) return true; deja.splice(a, 1); return false; }); }
    }
  }
  for (const i of [...P.cases.keys()]) if (!P.file.some((g) => g.i === i)) { if (poser(P, i)) out.demander.push(i); out.change = true; }
  return out;
}
/* Les gestes restés sans réponse : la case est rendue, et à redemander. */
export function expirer(P, now) {
  if (!P.file.length || now - P.file[0].t < ATTENTE_MS) return [];
  const cases = new Set();
  P.file = P.file.filter((g) => { if (now - g.t < ATTENTE_MS) return true; cases.add(g.i); return false; });
  const l = [];
  for (const i of cases) { const k = P.cases.get(i); if (!k) continue; k.sale = true; if (!P.file.some((g) => g.i === i)) { poser(P, i); l.push(i); } }
  return l;
}
