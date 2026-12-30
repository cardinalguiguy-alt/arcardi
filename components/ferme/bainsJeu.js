/* =============================================================================
   bainsJeu.js — ÊTRE AUX BAINS : MES GESTES, CEUX DES AUTRES, ET L'IMAGE (2026-12-22)
   -----------------------------------------------------------------------------
   Le jeu (FermeGame.js) ouvre la zone « bains », lui passe la main (`update`, `frame`, `touche`, `E`), et n'en sait pas davantage. Les règles
   sont dans `bains.js` (pur), les peintures dans `bainsArt.js`, les sons dans `sonBains.js`, l'écran dans `BainsHud.js`.
   MES GESTES (`S.act`) : { k: "course" | "monte" | "haut" | "vol" | "coule" | "assis" | "grimpe" | "tube" | "cabine" | "casier" | "bord" }, ou rien : on
   marche, on nage.
   2026-12-24 (lot 2) — MON LINGE (`S.linge`) : "habille", puis "casier" (en maillot), "bras" (en maillot, le linge rapporté), "habille" de nouveau. Rien
   d'autre ne dit si l'on est en maillot (`nu`). L'eau est une vraie surface (`bainsEau.js`) : chacun la simule chez soi, d'après les positions.
   L'ÉTAGE, LE TOIT, LA SERRE et leurs activités sont dans `bainsLieux.js` (`X`), appelé ici aux bons moments.
   ⚠️ RIEN NE CIRCULE DE PLUS que le paquet de position : le maillot au bout de `look`, le geste dans `ba` (`pub`) et sa clé (`cle`) quand il
   change. Nager, s'éclabousser, laisser des traces de pas se DÉDUISENT de la position, chez chacun (`suivre`).
   ⚠️ LES DATES REÇUES SONT CELLES DE LA RÉCEPTION ; un plongeon reçu est REJOUÉ ici (`pasPlongeon`), jamais échantillonné.
   ========================================================================== */
import * as ET from "./bainsEtages";      // 2026-12-27 — le sable
import * as B from "./bains";
import * as BA from "./bainsArt";
import * as BE from "./bainsEau";
import * as LA from "./bainsLieuxArt";
import { creerLieux } from "./bainsLieux";
import * as BP from "./bainsPanneau";
import { creerDefis } from "./bainsDefiJeu";
import * as VU from "./bainsVue";
import { preparer, preparerVille, chauffer, dansCapsule } from "./bainsTube";
import { CADRES } from "./bainsCadres";
import { bainsSon, bainsAmbiance, bainsSilence } from "./sonBains";

const T = 16, lireN = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch { return d; } }, garder = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
const ease = (u) => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); };

export function creerBains(h) {
  const { C, ctx, canvas } = h, CX = C.footX(0), FY = C.footY(0), F = BA.creerEffets(), mem = new Map();
  const S = { act: null, vib: {}, linge: "habille", code: lireN("arcardi_maillot2", ""), plus: lireN("arcardi_maillot_plus", 0) | 0, choix: null, fin: null, guet: null, guetT: -1e9, caisse: null, siffle: -1e9, th: null, cam: null, voile: 1, autres: null, sonT: 0, ecart: {}, V: B.TOUT, tour: false, douche: 0, seauU: 0, ferme: 0,
    long: { mur: null, n: 0 }, corps: { f: 0, p: 0 }, corpsT: 0, gains: [], guide: null, refus: -1e9, cordon: 1, brille: [], cab: {}, dehors: 0, dit: {}, objet: null, vol: null, noir: 0 };
  if (h.avant) Object.assign(S, h.avant.S);
  /* 2026-12-24 — les records repartent de zéro (`B.ERE`) : mes meilleurs temps à moi aussi, et le fantôme qui nageait à côté. Mis de côté sous `…_avant`, pas détruits. */
  if (lireN("arcardi_bains_ere", 1) !== B.ERE) { for (const k of ["course", "fantome", "tube"]) { const c = "arcardi_bains_" + k, v = lireN(c, null); if (v != null) { garder(c + "_avant", v); try { localStorage.removeItem(c); } catch {} } } garder("arcardi_bains_ere", B.ERE); }
  { const c = "arcardi_bains_tube", v = lireN(c, null); if (v != null && v < 10.5) { garder(c + "_court", v); try { localStorage.removeItem(c); } catch {} } }      // 2026-12-27 — mon meilleur temps sur l'ancienne descente, plus courte : mis de côté, pas détruit
  const EAUX = BE.creerSurfaces(), CORDES = BE.creerCordes(); let nageurs = [];
  /* 2026-12-24 — ce que les habitants ont signé (`B.variante`) : relu à chaque pas, le même objet tant que rien ne change. */
  let cleV = ""; const relit = () => { const e = h.etat ? h.etat() : null, k = e ? [e.ouverte, e.prix, e.nuit, e.pal, e.nom].join("|") : ""; if (k !== cleV) { cleV = k; S.V = e ? B.variante(e) : B.TOUT; BA.couleur(S.V.pal); } return S.V; };
  const nu = () => S.linge !== "habille";
  /* Le maillot que je porte : celui que j'ai choisi s'il est à moi, sinon celui des objets trouvés. */
  const avoir = () => B.possede(h.records(), moi().id), aMoi = (c) => c === "0" || c === "a" || avoir().codes.includes(c), code = () => (S.code && aMoi(S.code) ? S.code : moi().gender === "f" ? "a" : "0"), plusDe = () => S.plus & avoir().plus;
  F.mousse = (x, y, k, r) => BE.mousser(EAUX, x, y, k, r);
  const seau = B.SEAU, eclab = (x, y, k, now) => { BA.gerbe(F, x, y, k, now); BE.pousser(EAUX, x, y, -0.55 * Math.min(1.6, k), 0.45 + 0.42 * k); BE.souffle(CORDES, 0.25 * k); }, onde = (x, y, k) => BE.pousser(EAUX, x, y, -0.16 * k, 0.45);
  const fait = (quoi) => h.demande({ kind: "bains", act: "corps", quoi }), parle = (txt, qui = "caisse") => { S[qui] = { t: performance.now(), txt }; };
  const moi = () => h.me(), pied = (p) => [p.x + CX, p.y + FY], place = (x, y) => { const m = moi(); m.x = x - CX; m.y = y - FY; };
  const loin = (x, y) => { const [a, b] = pied(moi()); return Math.max(0, 1 - Math.hypot(a - x, b - y) / 22); };
  const son = (n, k, x, y) => bainsSon(n, k, x == null ? 1 : loin(x, y));
  const autres = () => [...h.players().values()].filter((p) => p.zone === "bains" && !p.sleeping);
  const dire = (cle, attente = 0) => { const now = performance.now(); if (now - S.guetT < attente) return; const L = h.L(), v = L.guet[cle]; S.guet = { t: now, txt: Array.isArray(v) ? v[Math.floor(Math.random() * v.length)] : v }; S.guetT = now; };

  /* ── ENTRER, SORTIR ── */
  /* On revient de la rue en maillot (`dehors`) : le linge n'a pas bougé du casier. */
  function entrer() {
    S.prete = false; S.photo = null; S.cr = null; S.cr0 = null; relit(); const garde = S.dehors && S.linge !== "habille" ? S.linge : "habille", raccompagne = S.dehors && garde !== "habille"; Object.assign(S, { tour: false, ferme: 0, douche: 0, act: null, linge: garde, dehors: 0, choix: null, fin: null, guet: null, caisse: null, th: null, cam: null, voile: 1, guide: null, gains: [], cordon: garde === "habille" ? 1 : 0, long: { mur: null, n: 0 }, objet: null, vol: null, noir: 0 }); mem.clear(); X.Z.vu = {};
    preparerVille(h.ville, BA.pal()); chauffer();      // 2026-12-30 : la ville se dresse SOUS LE NOIR de l'entrée. Pendant les marches du toboggan, elle gelait l'image une demi-seconde
    const m = moi(); m.zone = "bains"; place(B.ENTREE.x, B.ENTREE.y); m.dir = 1; m.moving = false; m.vx = m.vy = 0; const L = h.L(); setTimeout(() => { if (moi().zone === "bains") parle(raccompagne ? L.accueilMaillot : L.accueil[Math.floor(Math.random() * L.accueil.length)]); }, 900);
  }
  /* Sortir en maillot, c'est permis : la ville, elle, ne l'entend pas ainsi (`reste`). À la fermeture (`rhabille`), on nous rend notre linge. */
  function sortir(rhabille) { X.VI.sortir(); DF.finir(); if (S.vol) X.act("volleyFin"); S.vol = null; S.objet = null; S.noir = 0; S.act = null; S.choix = null; S.fin = null; S.guide = null; mem.clear(); bainsSilence(); if (rhabille || S.ferme) S.linge = "habille"; S.dehors = nu() ? performance.now() : 0; }
  /* Dehors en maillot : les secondes qu'il reste avant qu'on nous raccompagne ; null si tout va bien. */
  const reste = () => (S.dehors && nu() ? Math.max(0, B.DEHORS - (performance.now() - S.dehors) / 1000) : null);

  /* ── CE QUE LES AUTRES REÇOIVENT ── */
  function pub() {
    const a = S.act; if (!a) return S.objet ? (S.prete && !nu() ? ["o", S.objet.q, 1] : ["o", S.objet.q]) : S.linge === "bras" ? ["l"] : S.prete && !nu() ? ["f"] : null; const x = X.pub(a); if (x) return x; const r = (v) => Math.round(v * 100) / 100;
    if (a.k === "course") { const d = DF.pub(a); return a.c.t > 0.5 ? (d ? ["c", 0, ...d] : ["c"]) : d ? ["d", a.c.ligne, ...d] : ["d", a.c.ligne]; } if (a.k === "monte" || a.k === "haut") return a.sens < 0 ? ["h", a.p.id, 1] : ["h", a.p.id];
    if (a.k === "cabine") return ["k", a.n]; if (a.k === "casier") return ["q", a.n]; if (a.k === "bord") return ["e", Math.round(a.sink)];
    if (a.k === "rebond") return ["r", a.p.id, a.s.n, a.s.bonds % 100]; if (a.k === "vol") return ["p", a.s.p.id, r(a.s.z), r(a.s.vz), r(a.s.a), a.s.tenu ? 1 : 0]; if (a.k === "coule") return a.lance ? ["s", 1] : ["s"]; if (a.k === "assis") return S.objet ? ["a", a.i, S.objet.q] : ["a", a.i]; return a.k === "tube" ? ["t"] : a.k === "capsule" ? ["g", 1] : ["g"];
  }
  const cle = () => { const a = S.act; return (nu() ? S.linge[0] + code() + plusDe() : S.prete ? "f" : "") + (S.objet ? "o" + S.objet.q : "") + (a ? a.k + (a.sens < 0 ? "-" : "") + (a.la ? "b" : "") + (a.k === "vol" ? (a.s.tenu ? 1 : 0) : a.k === "rebond" ? a.s.bonds : a.k === "assis" ? a.i : a.k === "course" ? (a.c.t > 0.5 ? 1 : 0) : "") : ""); };
  const look = (l) => (nu() ? B.avecMaillot(l, code(), plusDe()) : l);
  // les places prises : par les autres joueurs, et par les habitués qui s'y tiennent à cette heure
  const mouille = () => { const q = h.ambiance(); return q.pluie > 0.04 || q.neige > 0.14 || q.sol > 1; };
  const prisSieges = () => { const s = Date.now() / 1000, r = new Set(autres().filter((p) => p.ba && p.ba[0] === "a").map((p) => p.ba[1] | 0)); for (const q of B.habituesA(h.ambiance().min, S.V, mouille())) { const e = B.habitueA(q, s); B.SIEGES.forEach((z, i) => { if (Math.hypot(z.x - e.x, z.y - e.y) < 0.9) r.add(i); }); } return r; };

  /* ── LA TOUCHE E : l'invite et le geste lisent la même liste ── */
  /* 2026-12-24 — en surchaussures (`S.prete`, la visite guidée), on circule, on boit, on regarde ; ce qui mouille ou se chausse nu-pieds attend le maillot. */
  const PRETES = new Set(["bainsSortie", "bainsCabine", "bainsBoutique", "bainsCaisse", "bainsAscenseur", "bainsSerre", "bainsSerreSort", "bainsTisane", "bainsBar", "bainsTchin", "bainsLunette", "bainsCorne", "bainsPerroquet", "bainsAssoir", "bainsLever"]);
  const pres = () => { const q = presTout(); return q && S.prete && !nu() && !PRETES.has(q.k) ? null : q; };
  function presTout() {
    const a = S.act, [x, y] = pied(moi()), eau = B.eauA(x, y); if (S.choix) return null;
    const z = X.pres(x, y, eau); if (z) return z; if (a) return a.k === "assis" ? { k: "bainsLever" } : null; const V = S.V;
    if (B.sortiePres(x, y)) return { k: nu() ? "bainsSortieNu" : "bainsSortie" };
    if (!eau) {
      if (B.cabinePres(x, y)) return { k: !nu() ? "bainsCabine" : S.linge === "bras" ? "bainsRhabille" : "bainsChoix", n: cabineLibre(x) };
      if (nu() && B.casierPres(x, y)) return { k: S.linge === "bras" ? "bainsRange" : "bainsCasier" };
      if (B.boutiquePres(x, y)) return { k: "bainsBoutique" };
      if (B.caissePres(x, y)) return { k: "bainsCaisse" };
      const p = B.plongeoirPres(x, y); if (p) return { k: "bainsPlonge" + p.nom, p };
      if (B.toboPres(x, y)) return { k: "bainsTobo" };
      if (B.podiumPres(x, y)) return { k: "bainsPodium" };
      const l = B.plotPres(x, y); if (l >= 0) return { k: rivaux().length ? "bainsDuel" : DF.offert() ? "bainsDefi" : "bainsCourse", l };
    }
    const i = B.siegePres(x, y, prisSieges(), V); if (i >= 0 && (!eau || B.SIEGES[i].t === "eau")) return { k: { transat: "bainsTransat", pierre: "bainsPierre" }[B.SIEGES[i].t] || "bainsAssoir", i };
    return null;
  }
  const rivaux = () => autres().filter((p) => !p.ba && B.plotPres(...pied(p)) >= 0);
  /* La cabine devant soi, ou la plus proche qui est libre (un autre joueur s'y change peut-être). */
  function cabineLibre(x) { const C2 = B.CABINES, l = C2.w / C2.n, pris = new Set(autres().filter((p) => p.ba && p.ba[0] === "k").map((p) => p.ba[1] | 0)), n0 = Math.max(0, Math.min(C2.n - 1, Math.floor((x - C2.x) / l))); let m = n0, d = 99; for (let n = 0; n < C2.n; n++) if (!pris.has(n) && Math.abs(n - n0) < d) { d = Math.abs(n - n0); m = n; } return m; }
  function E() {
    if (S.fin && performance.now() - S.fin.t > 900) S.fin = null; const q = pres();   /* on tapait encore le rythme en touchant le mur : le tableau se fermait avant d'être lu */ if (!q) return !!S.act; if (X.E(q)) return true; const m = moi(), L = h.L();
    if (q.k === "bainsSortie" || q.k === "bainsSortieNu") h.quitter(); else if (q.k === "bainsLever") lever();
    else if (q.n != null) { const C2 = B.CABINES; S.act = { k: "cabine", n: q.n, t: 0, pas: "entre", quoi: q.k === "bainsRhabille" ? "rhabille" : "choix", de: pied(m), en: [C2.x + (q.n + 0.5) * C2.w / C2.n, C2.y + C2.h - 0.28] }; h.poste(); }
    else if (q.k === "bainsCasier" || q.k === "bainsRange") { S.act = { k: "casier", n: B.casierDe(m.id), t: 0, vers: q.k === "bainsCasier" ? "bras" : "casier", de: pied(m) }; h.poste(); }
    else if (q.k === "bainsBoutique") { S.choix = "boutique"; dit("vendeur", L.vendeur); } else if (q.k === "bainsCaisse") { S.choix = "hotesse"; if (!X.VI.partie()) dit("caisse", L.caisse); }
    else if (q.k === "bainsPodium") podium();
    else if (q.p) { S.act = { k: "monte", p: q.p, t: 0, sens: 1, de: pied(m) }; m.dir = 1; h.poste(); }
    else if (q.k === "bainsTobo") { preparer(); S.act = { k: "grimpe", t: 0, de: pied(m) }; h.poste(); }
    else if (q.k === "bainsDefi") DF.relever(q.l); else if (q.k === "bainsCourse") course(q.l); else if (q.k === "bainsDuel") h.demande({ kind: "bains", act: "top", ids: [m.id, ...rivaux().map((p) => p.id)] });
    else if (q.i != null) { S.act = { k: "assis", i: q.i, depuis: [m.x, m.y] }; const s = B.SIEGES[q.i]; if (s.t === "pierre" && !S.tour) h.toast(h.repos && h.repos() ? L.reposDeja : L.reposNon); place(s.x, s.y); m.dir = s.dir; m.moving = false; m.vx = m.vy = 0; h.poste(); }
    return true;
  }
  /* Une phrase d'une liste, jamais deux fois la même de suite. */
  function dit(qui, L) { let v; do v = L[Math.floor(Math.random() * L.length)]; while (L.length > 1 && v === S.dit[qui]); S.dit[qui] = v; parle(v, qui); }
  /* Le podium est au tableau du cent mètres : on monte sur SA marche, personne d'autre n'y monte. */
  function podium() {
    const m = moi(), L = h.records() && h.records().course || [], r = L.findIndex((q) => String(q.id) === String(m.id)) + 1; if (!r || r > 3) { h.toast(h.L().podiumNon); return; }
    S.act = { k: "assis", i: B.marchePodium(r), depuis: [m.x, m.y] }; const s = B.SIEGES[S.act.i]; place(s.x, s.y); m.dir = 0; m.moving = false; m.vx = m.vy = 0; h.toast(h.L().podium(r)); son("bravo"); h.poste();
  }
  function lever() { const a = S.act; if (!a || a.k !== "assis") return; const m = moi(); m.x = a.depuis[0]; m.y = a.depuis[1]; S.act = null; h.poste(); }
  function course(ligne, duel) { const m = moi(); S.fin = null; S.guide = null; S.act = { k: "course", c: B.departCourse(ligne), duel: duel || null, trace: [], fant: lireN("arcardi_bains_fantome", null) }; place(B.PLOTS[ligne].x, B.PLOTS[ligne].y); m.dir = 3; m.moving = false; son("sifflet"); h.poste(); }
  /* L'hôte a donné le départ d'une course à plusieurs. */
  function top(ids) { const m = moi(); if (m.zone !== "bains" || !ids.includes(m.id) || S.act) return; const [x, y] = pied(m), l = B.plotPres(x, y); if (l < 0 || !nu()) return;
    /* 2026-12-24 — deux amis sur le même plot nageaient l'un dans l'autre : chacun refait le même partage (`B.couloirs`), le second prend le couloir libre voisin. */
    const C2 = B.couloirs(ids.map((i) => [String(i), i === m.id ? l : (() => { const p = h.players().get(i); return p ? B.plotPres(...pied(p)) : -1; })()]));
    course(C2[String(m.id)] ?? l, ids.filter((i) => i !== m.id)); }

  /* On quitte la planche : `n`, l'élan pris en rebondissant. */
  function partir(p, n) { S.act = { k: "vol", s: B.departPlongeon(p, n) }; S.vib[p.id] = { t: performance.now(), k: 0.10 + 0.05 * n }; son("planche", 0.8 + 0.12 * n); h.poste(); }

  /* ── LE BOUTON (E, espace, ou le doigt) pendant un geste ; `bas` : enfoncé ── */
  function appui(bas) {
    const a = S.act; if (!a) return; S.tenu = bas;
    if (!bas) return;
    if (a.k === "course") a.appui = true; else if (a.k === "capsule") { if (a.t > B.CAPSULE.portes && a.t < B.CAPSULE.fin - 0.4) a.passe = true; } else if (a.k === "rebond") B.appuiRebond(a.s); else if (a.k === "haut" && a.t > 0.35 && !a.va && !a.retour) { a.va = true; son("pied"); }
  }
  function touche(code, bas, rep) {   // ⚠️ `code` est ici la touche, pas le maillot
    if (S.choix && bas && code === "Escape") { fermer(); return true; }
    if (!S.choix && X.touche(code, bas, rep)) return true;
    if (bas && code === "Escape" && !S.act && DF.refuser()) return true;
    const a = S.act; if (!a || ["assis", "cabine", "casier", "bord", "passe", "lunette", "barre", "chateau", "gym"].includes(a.k)) return false; const act = code === "KeyE" || code === "Space";
    if (act) { if (!rep) appui(bas); return true; }
    if (bas && code === "Escape") { abandon(); return true; }
    return false;
  }
  function abandon() { const a = S.act; if (!a) return; if (a.k === "course") { S.act = null; h.poste(); } else if (a.k === "rebond") a.fini = true; else if (a.k === "haut") a.retour = true; else if (a.k === "monte") { a.sens = -1; h.poste(); } else if (a.k === "assis") lever(); }   // on redescend, un barreau après l'autre
  /* Fermer un panneau. Dans la cabine, c'est ce qui fait ressortir : on s'est changé. */
  function fermer(sans) { const a = S.act, c = S.choix; S.choix = null; if (c === "cabine" && a && a.k === "cabine") { a.pas = "change"; a.t = sans ? 0.7 : 0; a.sans = !!sans; } }

  /* ── UN PAS DE TEMPS ── */
  function update(dt) {
    dt = Math.min(dt, 0.05); relit(); const m = moi(), a = S.act, keys = h.keys(), bloque = h.bloque() || !!S.choix, now = performance.now(); let dx = 0, dy = 0;
    if (!bloque) { if (keys.ArrowUp || keys.KeyW || keys.KeyZ) dy--; if (keys.ArrowDown || keys.KeyS) dy++; if (keys.ArrowLeft || keys.KeyA || keys.KeyQ) dx--; if (keys.ArrowRight || keys.KeyD) dx++; }
    DF.pas(dt, now); S.pousse = [dx, dy]; const fixe = () => { m.moving = false; m.animT = 0; m.vx = m.vy = 0; };
    /* 2026-12-27 — LE POUCE ENCORE POSÉ QUAND LE GESTE CHANGE : la couche tactile quitte l'écran, son « lâché » n'arrive jamais. La direction au doigt
       (`S.tx` : toboggan, planche) et l'appui tombent donc avec le geste qui les lisait : la longue-vue dérivait toute seule avec la direction restée. */
    if (!a || (a.k !== "tube" && a.k !== "haut")) S.tx = 0; if (!a || a.k === "coule") S.tenu = false;
    if (a && X.geste(a, dt, dx, dy, now, fixe)) { /* un geste de l'étage, du toit ou de la serre */ }
    else if (a && a.k === "course") {
      const c = a.c, ev = B.pasCourse(c, dt, !!a.appui); a.appui = false;
      if (ev === "bip") son("bip"); else if (ev === "top") { son("top"); son("planche"); h.poste(); } else if (ev === "juste") son("juste"); else if (ev === "rate") son("rate"); else if (ev === "mur") { son("plouf", 0.6); eclab(B.BASSIN.x + B.BASSIN.w - 0.5, B.PLOTS[c.ligne].y, 0.5, now); }
      if (c.t >= 0) { const q = B.posCourse(c); place(q.x, q.y); m.dir = q.dir; m.moving = true; m.vx = c.v * B.ECH_C * (q.dir === 2 ? -1 : 1); m.vy = 0; if (!a.pl && c.t > 0.42) { a.pl = 1; son("plouf", 0.8); eclab(q.x, q.y, 0.8, now); } if (c.t > a.trace.length * 0.5) a.trace.push(Math.round(c.d * 100) / 100); }
      else { fixe(); if (dx || dy) { S.act = null; h.poste(); } }
      if (ev === "fin") finCourse(a);
    } else if (a && a.k === "monte") {      // l'échelle : on se cale devant, puis un barreau après l'autre (`BA.grimpeur`)
      const d = B.dureeEchelle(a.p), av = a.t; a.t = Math.max(0, Math.min(1, a.t + a.sens * dt / d * (a.sens < 0 ? 1.7 : 1))); a.z = a.p.z * Math.min(1, Math.max(0, (a.t * d - 0.3) / (d - 0.3))); const u = ease(Math.min(1, a.t * d / 0.3)), py = a.p.y + a.p.large / 2 + 0.16; place(a.de[0] + (a.p.ech - a.de[0]) * u, a.de[1] + (py - a.de[1]) * u); m.dir = 1; m.moving = a.z <= 0; m.animT = (m.animT || 0) + dt * 9; m.vx = m.vy = 0; if (Math.floor(a.z / 0.32) !== Math.floor((a.zv || 0) / 0.32)) son("pied"); a.zv = a.z; void av;
      if (a.sens > 0 && a.t >= 1) { S.act = { k: "haut", p: a.p, x: a.p.ech, t: 0, de: a.de, sens: 1 }; m.dir = 2; } else if (a.sens < 0 && a.t <= 0) { S.act = null; m.moving = false; h.poste(); }
    } else if (a && a.k === "haut") {       // en haut, de profil : gauche et droite pour marcher sur la planche, E pour l'élan, bas pour redescendre
      a.t += dt; fixe(); const p = a.p, u = ease(Math.min(1, a.t / 0.35)), va = (s, v) => { a.x = Math.max(p.bout + 0.1, Math.min(p.ech, a.x + s * v * dt)); m.dir = s < 0 ? 2 : 3; m.moving = true; m.animT = (m.animT || 0) + dt * (v > 3 ? 12 : 8); };
      if (a.va) va(-1, 4.8); else if (a.retour) { va(1, 3.4); if (a.x >= p.ech - 0.02) { S.act = { k: "monte", p, t: 1, sens: -1, de: a.de }; h.poste(); return; } } else if ((dx || S.tx) < 0 && a.t > 0.35) va(-1, 2.6); else if ((dx || S.tx) > 0) va(1, 2.6); else if (dy > 0 || dy < 0) { if (a.t > 0.6) a.retour = true; }
      a.fl = (p.z <= 3 ? 1 : 0.15) * Math.max(0, 1 - (a.x - p.bout) / 3.4); place(a.x, p.y + (p.large / 2 + 0.16) * (1 - u)); if (a.va && a.x <= p.bout + 0.11) { if (p.souple) { S.act = { k: "rebond", p, de: a.de, s: B.departRebond(p, 1) }; son("planche"); h.poste(); } else partir(p, 0); }
    } else if (a && a.k === "rebond") {     // la planche plie et renvoie (`B.pasRebond`) : en rythme on monte, appuyé quand elle plie on part
      const s = a.s; fixe(); m.dir = 2; place(a.p.bout + 0.1, a.p.y); let ev = null; for (let r = dt; r > 0 && !ev; r -= 1 / 120) ev = B.pasRebond(s, Math.min(r, 1 / 120), !!S.tenu);
      if (ev === "plonge") partir(a.p, s.n); else if (ev === "repos" || (ev && a.fini)) { S.act = { k: "haut", p: a.p, x: a.p.bout + 0.1, t: 1, de: a.de, sens: 1 }; h.poste(); }
      else if (ev) { a.eu = ev; a.euT = now; son("planche", 0.5 + 0.14 * s.n); if (ev === "juste" || ev === "bond") son("juste", 0.35 + 0.12 * s.n); else if (ev === "rate") son("rate", 0.5); if (s.n === B.REBOND.max && ev === "juste" && !a.haut) { a.haut = true; dire("bravo"); } h.poste(); }
    } else if (a && a.k === "vol") {
      const s = a.s, avant = s.tenu; fixe(); m.dir = 2; let ev = null; for (let r = dt; r > 0 && !ev; r -= 1 / 120) ev = B.pasPlongeon(s, Math.min(r, 1 / 120), !!S.tenu); place(s.x, s.y); if (avant !== s.tenu) h.poste();
      if (ev) { const n = s.note; eclab(s.x, s.y, n.gerbe, now); son("plouf", n.gerbe); S.act = { k: "coule", t: 0, d: n.plat ? 0.6 : 1.1 }; S.fin = { k: "note", t: now, note: n, h: s.p.nom }; dire(n.plat ? "plat" : n.total >= 8 ? "bravo" : "plongeon"); if (n.total >= 8) setTimeout(() => son("bravo"), 1500); if (n.plat && s.p.z > 4) fait("plat"); h.demande({ kind: "bains", act: "note", e: "plongeon", v: n.total }); h.poste(); }
    } else if (a && a.k === "coule") {
      const av = a.t; a.t += dt; const u = Math.min(1, a.t / a.d); fixe(); m.dir = 2;
      if (a.lance) { const q = B.lance(u); a.cap = q.cap; a.vite = q.vite; place(q.x, q.y); for (const [t, k] of [[0.16, 1.5], [0.36, 1.15], [0.62, 0.8]]) if (av < t && a.t >= t) { eclab(q.x, q.y, k, now); son("plouf", k * 0.6); } if (Math.floor(av * 14) !== Math.floor(a.t * 14)) { onde(q.x, q.y, 1.2 * q.vite + 0.3); BA.ecume(F, q.x, q.y, 0.9 * q.vite + 0.2, now); } }      // il ricoche, et sa traîne se referme derrière lui
      else m.x -= dt * 2.6 * (1 - u);
      if (u >= 1) { S.act = null; const [x, y] = pied(m); BA.rond(F, x, y, 1.2, now); onde(x, y, 1.6); son("main"); h.poste(); }
    } else if (a && a.k === "grimpe") {     // les marches du toboggan, de profil, puis la plateforme jusqu'à la bouche
      if (!a.ville && a.t > 0.12) { a.ville = true; preparerVille(h.ville, BA.pal()); }      // d'ordinaire déjà faite à l'entrée : seulement si la saison a tourné depuis
      const av = a.t; a.t += dt; const q = B.escalierTobo(a.t), k = Math.min(1, a.t / 0.3); place(a.de[0] * (1 - k) + q.x * k, a.de[1] * (1 - k) + q.y * k); m.dir = 3; m.moving = true; m.animT = (m.animT || 0) + dt * 9; m.vx = m.vy = 0; if (Math.floor(a.t * 4) !== Math.floor(av * 4)) son("pied");
      if (q.fin) { S.act = { k: "capsule", t: 0 }; m.dir = 0; son("porte"); fixe(); h.poste(); }
    } else if (a && a.k === "capsule") {    // LA CAPSULE (2026-12-30) : de la plateforme au départ du tube, sur le toit
      fixe(); const av = a.t; a.t += dt; const K = B.CAPSULE, top = (t) => av < t && a.t >= t, T0 = K.yeux; m.dir = 0;
      if (top(K.portes)) son("ascenseur"); if (top(T0 + 0.30)) son("facade", 0.5); if (top(T0 + 3.45)) { son("ding"); son("porte", 0.7); } if (top(T0 + 3.9)) son("bip"); if (top(T0 + 4.3)) son("pied"); if (top(T0 + 4.6)) son("main");
      if (a.passe || a.t >= K.fin || a.sans) { S.fondu = a.t > T0 && !a.sans ? now : 0; if (a.passe) { S.voile = 1; S.blanc = false; S.fondu = 0; } S.act = { k: "tube", q: B.departTube(), t0: now }; h.poste(); }
    } else if (a && a.k === "cabine") seChanger(a, dt, now);
    else if (a && a.k === "casier") {       // sa porte s'ouvre, on prend (ou on range) son linge, elle claque
      const C2 = B.CASIERS, x = C2.x + (a.n + 0.5) * C2.w / C2.n, y = C2.y + C2.h + 0.42, d = Math.max(0.05, Math.hypot(x - a.de[0], y - a.de[1]) / 3.6), av = a.t; a.t += dt; const u = Math.min(1, a.t / d); place(a.de[0] + (x - a.de[0]) * u, a.de[1] + (y - a.de[1]) * u); m.moving = u < 1; m.dir = u < 1 ? (Math.abs(x - a.de[0]) > Math.abs(y - a.de[1]) ? (x > a.de[0] ? 3 : 2) : 1) : 1; m.animT = m.moving ? (m.animT || 0) + dt * 9 : 0; m.vx = m.vy = 0; const w = a.t - d; a.u = w < 0 ? 0 : w < 0.28 ? ease(w / 0.28) : w < 0.95 ? 1 : 1 - ease((w - 0.95) / 0.22);
      if (av - d < 0 && w >= 0) son("casier"); if (av - d < 0.6 && w >= 0.6) { S.linge = a.vers; son("tissu"); h.poste(); } if (av - d < 1.15 && w >= 1.15) { son("casier", 0.7); S.act = null; m.dir = 0; h.toast(a.vers === "bras" ? h.L().lingePris : h.L().lingeRange(a.n + 1)); h.poste(); }
    } else if (a && a.k === "bord") {       // on se hisse sur la margelle (`BA.sortie`)
      a.t += dt / a.d; const u = Math.min(1, a.t), v = ease((u - 0.30) / 0.60); place(a.de[0] + (a.en[0] - a.de[0]) * v, a.de[1] + (a.en[1] - a.de[1]) * v); fixe(); if (!a.pl && u > 0.22) { a.pl = 1; son("main"); onde(a.de[0], a.de[1], 2); BA.ecume(F, a.de[0], a.de[1], 1, now); } if (u >= 1) { S.act = null; h.poste(); }
    } else if (a && a.k === "tube") {
      fixe(); const c = S.tx || dx, av = a.q.s; let ev = null; for (let r = dt; r > 0 && !ev; r -= 1 / 90) ev = B.pasTube(a.q, Math.min(r, 1 / 90), c);
      if (av < B.TUBE.mur && a.q.s >= B.TUBE.mur) son("facade"); else if (Math.floor(av / 6) !== Math.floor(a.q.s / 6)) son("joint", 0.35 + 0.65 * a.q.v / B.TUBE.vMax, null, null);
      if (ev) { const [x, y] = B.TOBO.sortie; S.act = { k: "coule", t: 0, d: B.LANCE.d, lance: true }; place(...B.LANCE.p[0]); S.cam = null; eclab(x - 0.7, y + 0.3, 2.3, now); eclab(x - 1.5, y + 0.8, 1.6, now); son("plouf", 2); const v = Math.round(a.q.fin * 100) / 100, r = lireN("arcardi_bains_tube", null); if (r == null || v < r) garder("arcardi_bains_tube", v); S.fin = { k: "tube", t: now, v, rec: r }; h.demande({ kind: "bains", act: "note", e: "tube", v }); S.voile = 0.75; S.blanc = true; h.poste(); }
    } else if (a && a.k === "assis") {
      fixe(); if (dx || dy) lever(); else if (B.SIEGES[a.i].t === "pierre" && S.tour) { a.t = (a.t || 0) + dt; if (a.t > 3.2) { S.tour = false; h.demande({ kind: "piscine", act: "repos" }); } }   // l'hôte sait si c'est déjà fait aujourd'hui
    }
    else if (!X.VI.suivre(dt, dx, dy, now)) marcher(dt, dx, dy, bloque);
    // les thermes : ce que je ressens, visible ; ce que le corps y gagne ou y perd, l'hôte le compte (`B.FAITS`)
    { const [x, y] = pied(m), e = B.eauA(x, y), salle = B.salleA(x, y); S.th = B.pasThermes(S.th, dt, nu() ? salle : null, e && e.id); const ev = S.th.ev;
      if (ev) { const L = h.L(); if (ev === "trop") { fait("trop"); if (now - (S.tropT || -1e9) > 9000) { S.tropT = now; h.toast(L.trop[S.th.lieu] || L.trop.sauna); } } else { h.toast(L.thermes[ev]); fait(ev === "tour" ? "tour" : "etape"); if (ev === "tour") { son("bravo"); S.tour = true; h.toast(L.tourPierre); } } }
      if (!a && B.pasLongueurs(S.long, x, y)) { fait("longueur"); if (S.long.n % 10 === 0) { h.toast(h.L().longueurs(S.long.n, S.long.n * 50)); son("bravo", 0.6); } else son("juste", 0.6); } }
    if (now - S.corpsT > 400) { S.corpsT = now; S.corps = B.corpsDe(h.records(), m.id, h.jour()); }
    S.cordon = Math.max(0, Math.min(1, S.cordon + (nu() || S.prete ? -dt : dt) * 2.2)); guider(now);
    if (B.niveauA(pied(m)[1]).id === "rdc") arrosage(now, dt); X.pas(dt, now); fermeture(now);
    for (const p of autres()) if (p.ba && p.ba[0] === "p" && p.baS && !p.baS.fin) for (let r = dt; r > 0; r -= 1 / 120) if (B.pasPlongeon(p.baS, Math.min(r, 1 / 120), !!p.ba[5])) { eclab(p.baS.x, p.baS.y, p.baS.note.gerbe, now); son("plouf", p.baS.note.gerbe, p.baS.x, p.baS.y); break; }
    BA.gouttesPas(F, dt); if (S.fin && now - S.fin.t > (S.fin.k === "note" ? 5200 : 6500)) S.fin = null;
    S.sonT -= dt; if (S.sonT <= 0) { S.sonT = 0.12; const q = S.act && S.act.k === "tube" ? S.act.q : null; bainsAmbiance(1, q ? q.v : 0, q ? B.eauTube(q.s) : 0); }
    h.position();
  }
  /* Le seau (`B.seauA`) : le même instant chez tous. Dessous, on est trempé : l'image tressaute, le visage aussi. */
  function arrosage(now) {
    const q = B.seauA(Date.now() / 1000), av = S.seauU, m = moi(), [x, y] = pied(m); S.seauU = q.u;
    if (av < B.SEAU.plein && q.u >= B.SEAU.plein && q.u - av < 2) son("bois", 1, B.SEAU.x, B.SEAU.y);
    if (av < B.SEAU.bascule + 0.4 && q.u >= B.SEAU.bascule + 0.4 && q.u - av < 2) son("seau", 1, B.SEAU.x, B.SEAU.y);
    if (av < B.SEAU.bascule + 0.95 && q.u >= B.SEAU.bascule + 0.95 && q.u - av < 2) { eclab(seau.x, seau.y, 1.9, now); for (const [ax, ay] of [[-1.5, 0.2], [1.4, -0.3], [0.3, 0.8]]) eclab(seau.x + ax, seau.y + ay, 0.9, now); for (let i = 0; i < 4; i++) BA.rond(F, B.SEAU.x, B.SEAU.y, 1.4 + i * 0.7, now + i * 170); }
    if (q.verse > 0.25 && q.u > B.SEAU.bascule + 0.9 && B.sousLeSeau(x, y) && now - S.douche > 5000 && !S.act) { S.douche = now; h.toast(h.L().douche[Math.floor(Math.random() * h.L().douche.length)], true); }
  }
  /* « Ouverte de 7 h à 22 h » : le maître-nageur siffle, on a quelques secondes pour sortir, puis on est raccompagné. */
  function fermeture(now) {
    if (!h.ouvert || h.ouvert()) { S.ferme = 0; return; }
    if (!S.ferme) { S.ferme = now; dire("ferme"); son("sifflet", 2); h.toast(h.L().fermeture); return; }
    if (now - S.ferme > 9000 && !(S.act && ["vol", "coule", "tube", "grimpe", "capsule", "course", "passe"].includes(S.act.k))) { S.ferme = now + 1e6; S.choix = null; if (S.act && S.act.k === "assis") lever(); S.act = null; h.quitter(); }
  }
  /* SE CHANGER : on entre dans la cabine, le rideau se tire, il remue, il se rouvre. Le panneau du choix s'ouvre rideau tiré. */
  function seChanger(a, dt, now) {
    const m = moi(), av = a.t; a.t += dt; m.vx = m.vy = 0; const va = (p, q, u) => { place(p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u); m.moving = u < 1; m.animT = m.moving ? (m.animT || 0) + dt * 9 : 0; };
    if (a.pas === "entre") { const D = 0.45; m.dir = 1; va(a.de, a.en, Math.min(1, a.t / D)); a.u = ease((a.t - D) / 0.32); if (av < D && a.t >= D) son("rideau"); if (a.t > D + 0.4) { m.dir = 0; a.t = 0; if (a.quoi === "choix") { a.pas = "choix"; S.choix = "cabine"; } else a.pas = "change"; } }
    else if (a.pas === "choix") { a.u = 1; if (S.choix !== "cabine") { a.pas = "change"; a.t = 0; } }
    else if (a.pas === "change") { a.u = 1; a.bouge = a.t < 1.0; if (av < 0.25 && a.t >= 0.25) son("tissu"); if (av < 0.7 && a.t >= 0.7) { son("tissu"); if (a.quoi === "rhabille") S.linge = "habille"; else if (!a.sans && !nu()) { S.linge = "casier"; a.neuf = true; } h.poste(); } if (a.t > 1.1) { a.pas = "sort"; a.t = 0; son("rideau"); } }
    else { a.u = 1 - ease(a.t / 0.32); m.dir = 0; const u = Math.max(0, Math.min(1, (a.t - 0.22) / 0.45)); va(a.en, [a.en[0], a.en[1] + 1.45], u); if (u >= 1) { S.act = null; m.moving = false; const L = h.L(); if (a.neuf) h.toast(L.lingeRange(B.casierDe(m.id) + 1)); else if (a.quoi === "rhabille") h.toast(L.rhabille); h.poste(); } }
    void now;
  }
  /* « Accès refusé pour des raisons d'hygiène » : le cordon tremble, l'hôtesse le dit, et un message l'écrit. */
  function refuser(now) { if (now - S.refus < 3800) return; S.refus = now; son("rate"); const L = h.L(); parle(L.refus); h.toast(L.refusToast); if (!S.guide) aller("cabines"); }
  /* Montrer le chemin : une goutte d'or tous les pas, recalculées tant qu'on marche. */
  function aller(ou) { if (!B.LIEUX[ou]) return; S.guide = { ou, t: 0, P: null }; }
  function guider(now) {
    const g = S.guide; if (!g) return; const [x, y] = pied(moi()), [bx, by] = B.LIEUX[g.ou]; if (Math.hypot(x - bx, y - by) < 1.9) { S.guide = null; son("juste"); return; }
    if (now - g.t > 700 && (!g.de || Math.hypot(x - g.de[0], y - g.de[1]) > 0.7)) { g.t = now; g.de = [x, y]; g.P = B.cheminVers(x, y, bx, by, true); if (!g.P.length) S.guide = null; }
  }
  function marcher(dt, dx, dy, bloque) {
    const m = moi(), [x, y] = pied(m), e = B.eauA(x, y), profond = e && B.PROFOND[e.id], NU = nu() || !!S.prete, sec = (a, b) => nu() || !B.eauA(a, b), keys = h.keys(), veut = !bloque && !!(keys.ShiftLeft || keys.ShiftRight), bouge = !!(dx || dy);
    /* 2026-12-24 — « Tab ne doit pas accélérer la nage, la course est bloquée aux abords de la piscine » : la touche de course n'est même plus LUE dans l'eau ni près
       d'elle, donc elle n'y coûte plus d'énergie non plus. */
    const interdit = !e && B.courseInterdite(x, y), court = !e && !interdit && h.court(dt, bloque || !bouge), V = S.V; let v = C.PLAYER_SPEED * (court ? C.RUN_SPEED_MULT * B.vitesseCourse(S.corps) : 1), vy = 1;
    if (e) { v = C.PLAYER_SPEED * (profond ? 0.55 : 0.44) * B.vitesseNage(S.corps); const c = e.id === "bassin" ? B.cordeA(x, y) : -1; if (c >= 0 && dy) { vy = B.CORDE.frein; if (now0() - (S.cordeT || 0) > 900) { S.cordeT = now0(); son("boudin", 1); } } }   // une ligne d'eau sur le ventre : on la pousse, et on n'avance presque plus
    if (bouge) {
      const n = Math.hypot(dx, dy); dx /= n; dy /= n;
      // dans l'eau, on glisse : la vitesse s'installe et retombe
      if (e) { m.vx = (m.vx || 0) + (dx * v - (m.vx || 0)) * Math.min(1, dt * 5); m.vy = (m.vy || 0) + (dy * v * vy - (m.vy || 0)) * Math.min(1, dt * (vy < 1 ? 14 : 5)); } else { m.vx = dx * v; m.vy = dy * v; }
      if (dx < -0.01) m.dir = 2; else if (dx > 0.01) m.dir = 3; else m.dir = dy < 0 ? 1 : 0;
    } else if (e && Math.hypot(m.vx || 0, m.vy || 0) > 0.25) { const f = Math.exp(-dt * 3.2); m.vx *= f; m.vy *= f; } else { m.vx = m.vy = 0; }
    const coince = B.plein(x, y, V, NU), nx = m.x + m.vx * dt, ny = m.y + (m.vy + (e ? X.courant(x, y, dy) : 0)) * dt; if (e && !B.surPlage(x, y) && bouge && auBord(m, e, x, y, nx + CX, ny + FY, dx, dy)) return;
    if (coince || !B.plein(nx + CX, y, V, NU) && sec(nx + CX, y)) m.x = nx; else m.vx = 0; if (coince || !B.plein(m.x + CX, ny + FY, V, NU) && sec(m.x + CX, ny + FY)) m.y = ny; else m.vy = 0;
    if (!NU && bouge && B.refusPres(x, y) && (B.plein(x + dx * 0.35, y, V, false) && !B.plein(x + dx * 0.35, y, V, true) || B.plein(x, y + dy * 0.35, V, false) && !B.plein(x, y + dy * 0.35, V, true))) refuser(performance.now());
    m.moving = bouge || Math.hypot(m.vx, m.vy) > 0.25; m.animT = m.moving ? (m.animT || 0) + dt * (e ? 5 : court ? 13 : 9) : 0;
    // qui essaie de courir au bord de l'eau s'entend rappeler à l'ordre, une fois par demi-minute
    S.course = veut && bouge && interdit && y < B.CLOISON.y ? (S.course || 0) + dt : 0; if (S.course > 0.6 && performance.now() - S.siffle > 30000) { S.siffle = performance.now(); dire("court"); son("sifflet", 2, B.CHAISE.x, B.CHAISE.y); }
  }
  const now0 = () => performance.now();
  /* Arrivé au mur d'un bassin en poussant vers lui : on ne passe plus d'un coup sur le carrelage, on se hisse. */
  function auBord(m, e, x, y, nx, ny, dx, dy) {
    const hors = (a, b) => !B.eauA(a, b), sx = dx && hors(nx + Math.sign(dx) * 0.12, y) ? Math.sign(dx) : 0, sy = !sx && dy && hors(x, ny + Math.sign(dy) * 0.12) ? Math.sign(dy) : 0; if (!sx && !sy) return false;
    const en = [x + sx * 0.95, y + sy * 0.85]; if (B.plein(en[0], en[1], S.V, true) || B.eauA(en[0], en[1])) return false;
    const L = { bassin: 0.95, fosse: 1.0, froid: 0.8, jacuzzi: 0.7, lagon: 0.6, etoiles: 0.8, pont: 0.95, crique: 0.7, etang: 0.55 }[e.id] || 0.8; m.dir = sx ? (sx > 0 ? 3 : 2) : sy > 0 ? 0 : 1; S.act = { k: "bord", t: 0, d: L, de: [x, y], en, sink: B.EAUX[e.id] || 11 }; h.poste(); return true;
  }
  function finCourse(a) {
    const m = moi(), c = a.c, v = Math.round(c.fin * 100) / 100, r = lireN("arcardi_bains_course", null), mieux = r == null || v < r; if (mieux) { garder("arcardi_bains_course", v); garder("arcardi_bains_fantome", a.trace); son("bravo"); }
    S.act = null; m.moving = false; m.vx = 0.5; S.fin = { k: "course", t: performance.now(), v, rec: r, juste: c.justes, coups: c.coups, duel: a.duel }; son("sifflet"); fait("course"); h.demande({ kind: "bains", act: "note", e: "course", v, nage: { g: m.gender, o: m.outfit | 0, d: a.trace.map((q) => Math.round(q * 10)) } }); h.poste();   // la nage part avec le temps : si c'est le record, il nagera à côté des autres
  }
  /* L'hôte a compté : ce que mon corps vient de gagner ou de perdre, qui monte au-dessus de ma tête ; ce que la boutique a vendu. */
  function gagne(q) { if (!q || String(q.id) !== String(moi().id)) return; const L = h.L(), now = performance.now(); for (const [k, v] of [["forme", q.df | 0], ["perf", q.dp | 0]]) if (v) S.gains.push({ t: now + (k === "perf" && q.df ? 260 : 0), txt: `${v > 0 ? "+" : "-"}${Math.abs(v)} ${L.corps[k]}`, c: v < 0 ? "#ff9a86" : k === "forme" ? "#9ff0c4" : "#ffd77a" }); S.corpsT = 0; S.bat = now; }
  function vendu(q) { if (!q || String(q.id) !== String(moi().id)) return; const L = h.L(); if (q.non) { parle(L.vendeurNon[q.non] || L.vendeurNon.cher, "vendeur"); return; } son("caisse"); dit("vendeur", L.vendeurMerci); if (B.PLUS[q.quoi]) mettre("plus", B.PLUS[q.quoi].bit, true); else mettre("code", q.quoi); }
  function mettre(k, v, oui) { if (k === "code") { S.code = String(v); garder("arcardi_maillot2", S.code); } else { S.plus = oui ? S.plus | v : S.plus ^ v; garder("arcardi_maillot_plus", S.plus); } if (nu()) h.poste(); }
  /* Un résultat annoncé par l'hôte (le mien ou celui d'un autre). */
  function resultat(r) { if (moi().zone !== "bains" || !r) return; if (r.id !== moi().id) { h.toast(h.L().autre(r.n, r.e, r.e === "plongeon" ? r.v.toFixed(1) : B.chrono(r.v))); S.autres = { ...r, t: performance.now() }; } if (r.rang === 1) son("bravo"); }

  /* 2026-12-24 — LE SILLAGE DE QUI NAGE (« trop cheap »). La main qui entre jette quelques gouttes devant elle ; le bras qui revient s'égoutte le long de son arc ; les pieds font bouillir l'eau et
     lancent des gouttes en arrière, d'autant plus qu'on va vite. Le chemin suivi (`q.tr`) porte les deux lames du V. En eau basse, on ne fait que pousser l'eau devant soi. */
  function mainDansLEau(X, Y, q, sp) { const f = Math.min(1, sp / 2.6), n = 2 + Math.round(5 * f); F.mousse(X, Y, 0.35 + 0.45 * f, 0.26); for (let i = 0; i < n; i++) { const a = q.cap + (Math.random() - 0.5) * 2.2, v = 0.4 + Math.random() * (0.5 + 0.7 * f); BA.goutte(F, X, Y, 0.05, Math.cos(a) * v, Math.sin(a) * v * 0.7, 0.9 + Math.random() * (0.7 + 0.8 * f)); } }
  function bouillon(q, x, y, sp, nage, dt, now) {
    const cx = Math.cos(q.cap), cy = Math.sin(q.cap), f = Math.min(1, sp / 2.6), L = q.tr || (q.tr = []), d = L[L.length - 1]; if (!d || Math.hypot(x - d.x, y - d.y) > 0.16) L.push({ x: x + cx * (nage ? 0.72 : 0.1), y: y + cy * (nage ? 0.72 : 0.1), c: q.cap, v: sp * (nage ? 1 : 0.75), l: nage ? 0.16 : 0.30, t: now, n: (q.tn = (q.tn || 0) + 1), saut: !d || Math.hypot(x - d.x, y - d.y) > 1.2 }); if (L.length > 90) L.shift();
    if (!nage) { if (Math.random() < dt * 5 * f) F.mousse(x + cx * 0.35 + (Math.random() - 0.5) * 0.4, y + cy * 0.25, 0.30, 0.24); return; }
    const px = x - cx * 0.72, py = y - cy * 0.72; F.mousse(px + (Math.random() - 0.5) * 0.34, py + (Math.random() - 0.5) * 0.34, (1.6 + 5.2 * f) * dt, 0.30 + 0.08 * f);
    if (Math.random() < dt * (3 + 24 * f * f)) { const a = q.cap + Math.PI + (Math.random() - 0.5) * 2.0, v = 0.3 + Math.random() * 0.8; BA.goutte(F, px + (Math.random() - 0.5) * 0.3, py + (Math.random() - 0.5) * 0.3, 0.05, Math.cos(a) * v, Math.sin(a) * v * 0.7, 0.8 + Math.random() * (0.6 + 1.5 * f)); }
    for (const s of [0, 1]) { const u = ((q.ph / 2 + s * 0.5) % 1 + 1) % 1, si = Math.sin(u * Math.PI * 2); if (si > -0.25 || Math.random() > dt * 9) continue; const lx = (s ? 1 : -1) * (3 + 3.4 * -si) / T, ly = (-5.4 - Math.cos(u * Math.PI * 2) * 8.2) / T, r = q.cap + Math.PI / 2; BA.goutte(F, x + lx * Math.cos(r) - ly * Math.sin(r), y + lx * Math.sin(r) + ly * Math.cos(r), 0.22 * -si + 0.05, cx * sp * 0.5, cy * sp * 0.5, 0.1); }
  }
  /* ── CE QUI SE DÉDUIT D'UN CORPS QUI BOUGE : l'entrée dans l'eau, le sillage, les mains, les pas mouillés ── */
  function suivre(id, x, y, dir, bouge, dt, now) {
    let q = mem.get(id); if (!q) { q = { x, y, eau: null, t: -1e9, cap: 0, ph: 0, sec: 99, pas: 0, main: 0, vu: now }; const e0 = B.eauA(x, y); q.eau = e0 && e0.id; mem.set(id, q); }
    const e = B.eauA(x, y), id2 = e ? e.id : null, vx = x - q.x, vy = y - q.y, d = Math.hypot(vx, vy); q.vu = now;
    if (id2 !== q.eau && d < 2) { q.t = now; q.entre = !!id2 && !q.eau; if (q.entre) { if (!B.surPlage(x, y)) { const k = B.PROFOND[id2] ? 0.75 : 0.4; eclab(x, y, k, now); son("plouf", k, x, y); } else q.entre = false; } else if (!id2) { BA.rond(F, q.x, q.y, 1, now); q.sec = 0; } }
    q.eau = id2; if (d > 0.002) { const c = Math.atan2(vy, vx); let dc = c - q.cap; dc -= Math.round(dc / (Math.PI * 2)) * Math.PI * 2; q.cap += dc * Math.min(1, dt * 9); }
    if (id2) { const sp = Math.min(3.2, d / Math.max(dt, 0.004)); BE.pousser(EAUX, x + Math.cos(q.cap) * 0.35, y + Math.sin(q.cap) * 0.35, -0.005 * sp * dt * 60, 0.5); if (id2 === "bassin") nageurs.push({ x, y, vy: vy / Math.max(dt, 0.004) }); if (!bouge) BE.pousser(EAUX, x, y, Math.sin(now / 330 + x * 7) * 0.006 * dt * 60, 0.5); if (bouge) { q.ph += dt * (1.3 + Math.min(1.3, d / Math.max(dt, 0.001) * 0.32)); if (Math.floor(q.ph) !== q.main) { q.main = Math.floor(q.ph); { const X = x + Math.cos(q.cap) * 0.8, Y = y + Math.sin(q.cap) * 0.8; BA.rond(F, X, Y, 0.35, now); onde(X, Y, 0.35); if (B.PROFOND[id2]) mainDansLEau(X, Y, q, sp); } if (id2 !== "lagon") son("main", 0.8, x, y); } bouillon(q, x, y, sp, B.PROFOND[id2], dt, now); } else if (Math.random() < dt * 0.7) BA.rond(F, x, y, 0.8, now); }
    else { if (B.pediluve(x, y)) { q.sec = 0; if (q.pas + d > 0.42) { BA.rond(F, x, y, 0.4, now); BA.ecume(F, x, y, 0.5, now); son("main", 0.4, x, y); } } q.sec += dt; q.pas += d;
      /* 2026-12-27 — le sable garde les pas de chacun, sec ou mouillé. La direction est celle du pas entier, d'une trace à l'autre. Au ras des vagues, la mer les reprend quatre fois plus vite. */
      if (y > 300 && ET.surSable(x, y)) { if (q.sx == null || Math.hypot(x - q.sx, y - q.sy) > 1.5) { q.sx = x; q.sy = y; } const sx = x - q.sx, sy = y - q.sy; if (Math.hypot(sx, sy) > 0.52) { const a = Math.atan2(sy, sx), s = (q.cote = !q.cote) ? 0.15 : -0.15; if (!F.laboure || !F.laboure(x, y, now)) BA.pasSable(F, x - Math.sin(a) * s, y + Math.cos(a) * s, a, q.cote, B.surPlage(x, y) ? 12000 : 48000, now); q.sx = x; q.sy = y; } }
      else if (q.sec < 11 && q.pas > 0.42) { q.pas = 0; q.cote = !q.cote; const a = q.cote ? 0.09 : -0.09; BA.trace(F, x + (dir < 2 ? a : 0), y + (dir < 2 ? 0 : a), dir, now); } }
    q.x = x; q.y = y; return q;
  }
  const feuille = (p, l, expr) => { const sp = h.sprites(), f = h.fin() && sp.getCharHD ? sp.getCharHD(p.gender, p.outfit, l, false, expr || "neutre", null) : null; return f ? { f, k: f.__hdK || 1 } : { f: sp.getChar(p.gender, p.outfit, false, false, false, false, false, false, l), k: 1 }; };
  const poupee = (q, r, l) => ({ id: "bains:" + q.id, gender: q.g, outfit: q.o, x: r.x - CX, y: r.y - FY, dir: r.dir, moving: !!(r.moving || r.nage), animT: Date.now() / 1000 * 9, look: l });
  const imMarche = (Fe, p) => (!p.moving ? 0 : Fe.k === 2 ? 1 + Math.floor(((p.animT || 0) % 4) * 2) : Math.floor((p.animT || 0) % 4));

  /* Un corps, où qu'il soit. `o` : { l (look), ba, soi } */
  function corps(p, o, dt, now) {
    const [x, y] = pied(p), ba = o.ba, k = ba ? ba[0] : null; if (k === "t") { p.tube = true; return null; }
    /* ⚠️ L'ARRIVÉE D'UN AUTRE : son `s` (« sous l'eau ») peut arriver avant que le vol rejoué ici ait touché l'eau. La gerbe est alors donnée par ce
       message, et le vol s'arrête : sinon il restait en suspens, et se posait au premier instant du plongeon SUIVANT. */
    if (!o.soi && k !== "p" && p.baS) { if (k === "s" && !p.baS.fin) { const n = B.notePlongeon(p.baS); eclab(x, y, n.gerbe, now); son("plouf", n.gerbe, x, y); } p.baS = null; }
    if (!o.soi && p.tube) { if (k === "s") { eclab(x, y, 2.2, now); son("plouf", 2, x, y); } p.tube = false; }
    // en l'air (la planche, le vol, l'escalier du toboggan, le saut du plot), on n'éclabousse rien : la gerbe est celle de l'arrivée
    const depuis = (n) => { const c = "d_" + n; if (q0.geste !== k + (ba && ba[2] || "")) { q0.geste = k + (ba && ba[2] || ""); q0[c] = now; } return (now - (q0[c] || now)) / 1000; }, q0 = p.gst || (p.gst = {}); if (!k) q0.geste = null;   // depuis combien de temps ce geste (pour les autres : daté à la réception)
    const haut = k === "h" || k === "r" || k === "p" || k === "g" || k === "s" || k === "d" || !!(o.c && o.c.t < 0.95); if (haut) { const z = mem.get(p.id); if (z) { z.x = x; z.y = y; z.eau = "bassin"; z.vu = now; z.entre = false; } }
    const q = haut && mem.get(p.id) ? mem.get(p.id) : suivre(p.id, x, y, p.dir, p.moving, dt, now), eau = B.eauA(x, y);
    const nom = (yy) => { if (o.nom !== false) h.nom(p, o.soi, x * T, yy); }, F1 = () => feuille(p, o.l, (eau && eau.id === "froid") || (o.soi && now - S.douche < 1600) ? "surprise" : k === "a" && eau ? "joie" : null);
    { const z = X.corps(p, o, k, ba, x, y, eau, dt, now, F1, nom, depuis); if (z) return z; }
    if (k !== "a" && q.podium) q.podium = 0;
    if (k === "a" && B.SIEGES[ba[1]] && B.SIEGES[ba[1]].t === "podium") { const s = B.SIEGES[ba[1]]; if (!q.podium) { q.podium = now; BA.confettis(F, s.x, B.PODIUM.y + B.PODIUM.h, s.z, now); }
      const saute = Math.abs(Math.sin((now - q.podium) / 190)) * 4 * Math.max(0, 1 - (now - q.podium) / 1500); return { y: B.PODIUM.y + B.PODIUM.h + 0.02, fn: () => { ctx.save(); ctx.translate(0, -s.z * T - saute); h.perso(p, o.soi); ctx.restore(); } }; }
    if (k === "a" && B.SIEGES[ba[1]] && B.SIEGES[ba[1]].t === "pierre") { const s = B.SIEGES[ba[1]]; return { y: s.py + 0.14, fn: () => { BA.couche(ctx, F1(), s.x, s.y, true); nom(s.y * T - 12); } }; }
    if (k === "a") { const s = B.SIEGES[ba[1]]; if (s) return { y: s.t === "transat" ? s.y + 1.0 : s.y + 0.05, fn: () => { if (s.t === "eau") BA.dansEau(ctx, F1(), s.x, s.y - vague(s.x, s.y, now), s.dir, 0, 10, now); else if (s.t === "transat") BA.couche(ctx, F1(), s.x, s.y); else if (s.dir > 1) h.assisDeCote(p, o.l, s.x * T + (s.dir === 3 ? -7 : -9), (s.y - s.z) * T - 15, -1, s.dir === 2); else h.assis(p, o.l, s.x * T - 8, (s.y - s.z) * T - 15, s.dir); if (ba[2]) LA.objet(ctx, s.x, s.y - (s.t === "banc" ? s.z * 0.6 : 0.3), s.dir, ba[2], now); nom(s.t === "banc" ? (s.y - s.z) * T - 28 : s.y * T - (s.t === "eau" ? 25 : 14)); } }; }
    /* Sur la planche qui renvoie. Chez soi, l'état du jeu ; chez les autres, le bond se rejoue à partir du cran reçu (un message par rebond, daté à la réception). */
    if (k === "r") { const pl = B.PLONGEOIRS[ba[1]] || B.PLONGEOIRS[0], R = B.REBOND; let z, c = -1, n = ba[2] | 0; if (o.soi) { z = S.act.s.z; c = S.act.s.c; } else { if (q0.bond !== ba[3]) { q0.bond = ba[3]; q0.bondT = now; if (ba[3]) { S.vib[pl.id] = { t: now, k: 0.05 + 0.03 * n }; son("planche", 0.5 + 0.14 * n, x, y); } } const t = (now - q0.bondT) / 1000, D = ba[3] ? 2 * R.v[n] / B.PLONGEON.g : 0; c = t < D ? -1 : Math.min(1, (t - D) / R.plie); z = c < 0 ? R.v[n] * t - B.PLONGEON.g / 2 * t * t : -(0.10 + 0.075 * n) * Math.sin(c * Math.PI); }
      if (o.soi && S.act.s.bonds !== q0.vu) { q0.vu = S.act.s.bonds; if (q0.vu) S.vib[pl.id] = { t: now, k: 0.05 + 0.03 * n }; } if (c >= 0) S.vib[pl.id] = { fl: -z }; const X = pl.bout + 0.1;
      return { y: pl.y + pl.large / 2 + 0.02, fn: () => { if (z > 0.05) { ctx.fillStyle = `rgba(20,40,50,${(0.26 / (1 + z)).toFixed(3)})`; ctx.beginPath(); ctx.ellipse(X * T, (pl.y - pl.z) * T, 6 / (1 + z * 0.4), 2.4 / (1 + z * 0.4), 0, 0, Math.PI * 2); ctx.fill(); } if (z > 0.12) BA.plongeur(ctx, F1(), X, pl.y, pl.z + z + 0.19, 0, false, -1); else { const e = c >= 0 ? 1 - 0.13 * Math.sin(c * Math.PI) : 1; ctx.save(); ctx.translate(0, (pl.y - pl.z - z) * T); ctx.scale(1, e); ctx.translate(0, -pl.y * T); h.perso(p, o.soi); ctx.restore(); } nom((pl.y - pl.z - Math.max(0, z)) * T - 28); } }; }
 if (k === "h") { const pl = B.PLONGEOIRS[ba[1]] || B.PLONGEOIRS[0], d = B.dureeEchelle(pl), surP = x < pl.ech - 0.22, t0 = depuis("h"), u = o.soi ? null : Math.max(0, Math.min(1, ((ba[2] ? d / 1.7 - t0 : t0) - 0.3) / (d - 0.3))), a = S.act, monte = o.soi ? a.k === "monte" : !surP && u < 1, z = o.soi ? (monte ? a.z || 0 : pl.z) : surP ? pl.z : pl.z * u, fl = o.soi && !monte ? (a.fl || 0) * (0.10 + 0.05 * Math.sin(now / 90)) : 0;
      if (monte && z > 0.02) return { y: pl.y + pl.large / 2 + 0.2, fn: () => { BA.grimpeur(ctx, F1(), x, y, z, z / 0.32); nom((y - z) * T - 27); } };
      return { y: pl.y + pl.large / 2 + 0.02, fn: () => { ctx.save(); ctx.translate(0, (fl - z) * T); h.perso(p, o.soi); ctx.restore(); if (z > 0.5) BA.rambarde(ctx, pl, h.ambiance().nuit); } }; }
    if (k === "g" && ba[1]) { const [hx, hy] = B.TOBO.capsule, z = B.zCapsule(o.soi ? S.act.t : depuis("g")); S.capV = now; return { y: 41.9, fn: () => BA.capsule(ctx, hx, hy, z, h.zoom(), h.ambiance().nuit, () => h.perso(p, o.soi)) }; }
    if (k === "g") { const z = o.soi ? B.escalierTobo(S.act.t).z : Math.max(0, Math.min(1, (x - B.TOBO.x - 0.3) / 4.3)) * B.TOBO.z; return { y: 41.9, fn: () => { ctx.save(); ctx.translate(0, -z * T); h.perso(p, o.soi); ctx.restore(); } }; }
    if (k === "p") { const s = o.vol; if (s) return { y: s.p.y + 3.2, fn: () => { if (B.eauA(s.x, s.y)) BA.ombreEau(ctx, s.x, s.y, s.z); BA.plongeur(ctx, F1(), s.x, s.y, s.z, s.a, s.tenu, -1); } }; }
    if (k === "s" && ba[1]) { const cap = o.soi ? S.act.cap || 2.2 : Math.max(0, 1 - depuis("s") / 1.2) * -0.9 + Math.PI, v = o.soi ? S.act.vite : Math.max(0, 1 - depuis("s") / B.LANCE.d); if (!o.soi && now - (q0.ec || 0) > 90) { q0.ec = now; BA.ecume(F, x, y, 0.9 * v + 0.2, now); onde(x, y, 1.2 * v + 0.3); } return { y, fn: () => { ctx.save(); ctx.translate(0, -Math.abs(Math.sin((1 - v) * 9)) * 9 * v * v); BA.nageur(ctx, F1(), x, y, cap, 0.2, now); ctx.restore(); } }; }      // jailli du tube : il ricoche sur l'eau
    if (k === "s") return { y: y - 0.3, fn: () => BA.sousEau(ctx, F1(), x, y, Math.min(1, (S.act && o.soi ? S.act.t / S.act.d : 0.6)), Math.PI) };
    if (k === "k") return { y: B.CABINES.y + B.CABINES.h + 0.02, fn: () => h.perso(p, o.soi) };
    if (k === "e") { const u = o.soi ? S.act.t : Math.min(1, depuis("e") / 0.95); q.sec = 0; return { y: y + 0.05, fn: () => { BA.sortie(ctx, F1(), x, y, p.dir, Math.min(1, u), ba[1] || 12, now); nom(y * T - 25 + (ba[1] || 12) * (1 - u)); } }; }
    if (k === "q") { const u = o.soi ? S.act.u || 0 : depuis("q") > 1.2 ? 0 : 1; return { y, fn: () => { BA.casier(ctx, ba[1] | 0, u, h.ambiance().nuit); h.perso(p, o.soi); } }; }
    if (o.c) { const c = o.c, pl = B.PLOTS[c.ligne]; if (c.t < 0) return { y, fn: () => { ctx.save(); ctx.translate(0, -pl.z * T); h.perso(p, o.soi); ctx.restore(); } };
      if (c.t < 0.44) { const u = c.t / 0.44, X = pl.x + (x - pl.x) * u; return { y: y + 0.5, fn: () => { BA.ombreEau(ctx, X, pl.y, 0.5); BA.plongeur(ctx, F1(), X, pl.y + 0.4, 0.45 + 1.5 * u - 2.1 * u * u, 0.14 + 0.15 * u, false); } }; }
      if (c.t < 0.95) return { y, fn: () => BA.sousEau(ctx, F1(), x, y, (c.t - 0.44) / 0.5, 0) };
      return { y, fn: () => { BA.nageur(ctx, F1(), x, y, c.longueur ? Math.PI : 0, c.phase, now); nom(y * T - 16); } }; }
    if (k === "d") return { y, fn: () => { ctx.save(); ctx.translate(0, -0.45 * T); h.perso(p, o.soi); ctx.restore(); } };
    if (eau) {
      const ent = (now - q.t) / 300; if (q.entre && ent < 1 && k !== "c") return { y, fn: () => { ctx.save(); ctx.translate(0, -Math.sin(ent * Math.PI) * 7); ctx.globalAlpha = 1; h.perso(p, o.soi); ctx.restore(); } };
      const profond = B.PROFOND[eau.id], sink = B.enfonce(x, y), Y = y - vague(x, y, now);
      if (profond && (p.moving || k === "c")) return { y, fn: () => { BA.nageur(ctx, F1(), x, Y, q.cap, q.ph, now); nom(y * T - 16); } };
      return { y, fn: () => { const Fe = F1(); if (o.bouee) BA.bouee(ctx, x, Y, now, false); BA.dansEau(ctx, Fe, x, Y, p.dir, profond ? 0 : imMarche(Fe, p), sink, now, { bouee: o.bouee }); if (o.bouee) BA.bouee(ctx, x, Y, now, true); nom(y * T - 24 + sink - 6); } };
    }
    return { y, fn: () => { const saut = (o.soi ? X.enSaut() : 0) || X.VI.saut(p, o.soi, now); if (saut) { ctx.save(); ctx.translate(0, -saut); } h.perso(p, o.soi); if (o.soi ? S.prete && !nu() : k === "f" || (k === "o" && ba[2])) LA.surchausses(ctx, x, y, p.dir, p.moving, p.animT || 0); if (saut) ctx.restore(); if (k === "o") LA.objet(ctx, x, y, p.dir, ba[1] || "t", now); if (k === "l") { const q2 = (C.OUTFITS || [])[p.outfit | 0] || {}; BA.linge(ctx, x, y, p.dir, [q2.shirt || "#c8553d", q2.pants || "#3b5b8c"]); } } };
  }
  const vague = (x, y, now) => BE.hauteur(EAUX, x, y, now) * 0.24;   // de combien la vague porte un corps, en cases

  /* De combien la planche `i` plie, en cases : sous les pieds, ce que dit le rebond ; lâchée, elle vibre et se tait. */
  function fleche(i, now) { const v = S.vib[i]; if (!v) return 0; if (v.fl != null) { const f = v.fl; v.fl = null; v.t = now; v.k = 0.02; return f; } const t = (now - v.t) / 1000; if (t > 1.4) { S.vib[i] = null; return 0; } return -v.k * Math.exp(-t * 3.6) * Math.sin(t * 34); }

  /* ── L'IMAGE ── */
  /* Le cran de la caméra (`B.cranA`), et le passage de l'un à l'autre : un peu plus d'une seconde, en douceur, fini sur un cran entier. On attend un tiers de seconde dans
     le lieu suivant avant de bouger (planté dans une porte, l'image n'hésite pas) ; d'un étage à l'autre c'est net, on est dans le noir. `manuel` : le cran des réglages ;
     changé ici, à la molette ou aux boutons, c'est lui qui commande jusqu'à la sortie. */
  function cran(manuel) {
    const now = performance.now(), [x, y] = pied(moi()), n = B.niveauA(y).id, q = S.cr; if (S.cr0 == null) S.cr0 = manuel; const veut = manuel !== S.cr0 || (h.ajout && h.ajout("poolZoom") === false) ? manuel : B.cranA(canvas.width, canvas.height, x, y, S.act && (S.act.k === "gym" ? 14.6 : S.act.k === "bal" && !S.act.attend || S.act.k === "palets" ? 13.6 : 0));
    if (!q || q.n !== n) { S.cr = { n, de: veut, a: veut, v: veut, t: now, vu: veut, vt: now }; return veut; }
    if (veut !== q.vu) { q.vu = veut; q.vt = now; } if (q.a !== q.vu && now - q.vt > 330) { q.de = q.v; q.a = q.vu; q.t = now; } const u = Math.min(1, (now - q.t) / 1150); return (q.v = u >= 1 ? q.a : q.de + (q.a - q.de) * u * u * (3 - 2 * u));
  }
  function camera(zm, dt) {
    const m = moi(), [x, y] = pied(m), vw = canvas.width / zm, vh = canvas.height / zm, a = S.act, N = B.niveauA(y); let z = 0; if (a) z = a.k === "vol" ? a.s.z : a.k === "rebond" ? a.p.z + Math.max(0, a.s.z) * 0.7 : a.k === "haut" ? a.p.z : a.k === "monte" ? a.z || 0 : a.k === "grimpe" ? B.escalierTobo(a.t).z : a.k === "capsule" ? B.TOBO.z + B.zCapsule(a.t) : 0;
    let [bx, by] = X.vise(x * T + (a && a.k === "course" ? (m.dir === 2 ? -1 : 1) * 2.2 * T : a && (a.k === "haut" || a.k === "vol" || a.k === "rebond") ? -2.4 * T : 0), (y - z * 0.62) * T - 8); if (S.vol && S.vol.moi >= 0) by = Math.max(by, y * T - vh * 0.24);   // un écran bas : le joueur du sud passait sous la barre d'outils
    [bx, by] = DF.vise(bx, by); if (!S.cam || S.cam[2] !== N.id) S.cam = [bx, by, N.id]; const f = Math.min(1, dt * (a && a.k === "vol" ? 7 : 9)); S.cam[0] += (bx - S.cam[0]) * f; S.cam[1] += (by - S.cam[1]) * f;
    const borne = (c, v, L) => (L <= v ? (L - v) / 2 : Math.max(0, Math.min(L - v, c - v / 2))), Y0 = N.y0 * T; return { x: borne(S.cam[0], vw, N.W * T), y: Y0 + borne(S.cam[1] - Y0, vh, N.H * T + 96 / zm), vw, vh };
  }
  function frame(now, dt) {
    dt = Math.min(dt, 0.05); const m = moi(), zm = h.zoom(), a = S.act, amb = h.ambiance(), nk = amb.nuit, L = h.L(), monLook = look(h.look(m.id));
    VU.preparerVue(amb, h.saison(), 4);   // la vallée du toit se peint dès le hall, quelques millisecondes par image
    if (a && a.k === "tube") { BA.dansTube(ctx, canvas.width, canvas.height, a.q, now, nk, { ...feuille(m, monLook), g: m.gender }, B.lookMaillot(monLook), amb);
      if (S.fondu) { const u = 1 - (now - S.fondu) / 320; if (u > 0 && S.photoC) { ctx.globalAlpha = u; ctx.drawImage(S.photoC, 0, 0, canvas.width, canvas.height); ctx.globalAlpha = 1; } else { S.fondu = 0; S.photoC = null; } }      // la cabine fond dans le tube : même endroit, même regard
      voile(dt, true); h.invite(null); return; }
    const vueC = a && a.k === "capsule" && a.t > B.CAPSULE.yeux ? a.t - B.CAPSULE.yeux : -1, parLesYeux = (al) => { const ok = dansCapsule(ctx, canvas.width, canvas.height, vueC, now, nk, { amb, coul: BA.pal() }, al); if (!ok) a.sans = true; return ok; };      // sans carte graphique : le tube tout de suite
    if (vueC >= B.CAPSULE.fondu && parLesYeux(1)) { if (vueC > B.CAPSULE.vue - 0.2) { const p = S.photoC || (S.photoC = document.createElement("canvas")); p.width = Math.round(canvas.width / 2); p.height = Math.round(canvas.height / 2); p.getContext("2d").drawImage(canvas, 0, 0, p.width, p.height); } voile(dt, true); h.invite(null); return; }
    if (X.plein(now, amb)) { voile(dt, true); h.invite(null); return; }
    const V = relit(), N = X.niveau(), R = N === "rdc", cam = camera(zm, dt), ok = BA.charger(zm, nk, { x0: cam.x / T, y0: cam.y / T, x1: (cam.x + cam.vw) / T, y1: (cam.y + cam.vh) / T }); if (now - S.douche < 420) { const k = 1 - (now - S.douche) / 420; cam.x += Math.sin(now / 17) * 2.2 * k; cam.y += Math.sin(now / 13) * 2.8 * k; } 
    const monde = () => { ctx.setTransform(zm, 0, 0, zm, -Math.round(cam.x * zm), -Math.round(cam.y * zm)); ctx.imageSmoothingEnabled = false; }; monde(); ctx.fillStyle = "#0b2229"; ctx.fillRect(cam.x - T, cam.y - T, cam.vw + 2 * T, cam.vh + 2 * T);
    const vue = { x0: cam.x / T, y0: cam.y / T, x1: (cam.x + cam.vw) / T, y1: (cam.y + cam.vh) / T }, visible = (c) => c.x < vue.x1 && c.x + c.w > vue.x0 && c.y < vue.y1 && c.y + c.h > vue.y0; S.vue = vue;
    for (const [n, c] of Object.entries(CADRES)) if (c.tri == null && visible(c)) BA.piece(ctx, n, zm, nk);
    if (vue.y0 < B.MUR) { BA.mur(ctx, now, amb.min, nk, amb); BA.tableau(ctx, h.records(), L, m.id); }
    X.fond(now, dt, vue, amb, N);
    BE.avancer(EAUX, dt, vue); BE.avancerCordes(CORDES, EAUX, dt, nageurs, now); nageurs = [];
    if (R) BA.lueur(ctx, now, nk); const vraie = BE.peindre(ctx, EAUX, now, vue, { cle: V.pal, fournit: BA.morceau, nuit: nk, soleil: amb.soleil, pluie: N === "toit" ? amb.pluie : 0 }); if (!vraie) BA.eau(ctx, now, vue, nk, amb.soleil);
    if (R && vue.x1 > 49 && vue.x0 < 58 && vue.y1 > 38) BA.bulles(ctx, now); BA.brille(ctx, S.brille, now); F.vraie = vraie; BA.effetsBas(ctx, F, now, vraie); for (const q of mem.values()) if (q.tr && q.tr.length && now - q.vu < 2200) BA.sillage(ctx, q.tr, now, nk); X.sol(now, dt, vue, amb, N); if (S.guide && S.guide.P) BA.chemin(ctx, S.guide.P, now);
    const D = []; for (const [n, c] of Object.entries(CADRES)) if (c.tri != null && visible(c) && BA.estLa(n) && n !== "t_lustre" && n !== "t_disco" && n !== "capsule") D.push({ y: c.tri, fn: () => (n === "plongeoir0" || n === "plongeoir1" ? BA.planche(ctx, n, zm, nk, B.PLONGEOIRS[+n[9]], fleche(+n[9], now)) : n === "s_roche" ? X.roche(() => BA.piece(ctx, n, zm, nk)) : BA.piece(ctx, n, zm, nk)) });
    if (vue.y0 < B.BASSIN.y + B.BASSIN.h && vue.x0 < B.BASSIN.x + B.BASSIN.w) { B.CORDES.forEach((y, k) => { if (y > vue.y0 - 1 && y < vue.y1 + 1) D.push({ y, fn: () => BE.dessinerLigne(ctx, CORDES, k, EAUX, now, vue.x0, vue.x1, nk) }); }); B.FANIONS.forEach((x, k) => { if (x > vue.x0 - 2 && x < vue.x1 + 2) D.push({ y: B.BASSIN.y + B.BASSIN.h + 1.36, fn: () => BE.dessinerFanions(ctx, CORDES, k) }); }); }
    if (R && vue.x1 > 64 && vue.x0 < 72 && vue.y1 > 36) { const q = B.seauA(Date.now() / 1000); D.push({ y: seau.axe + 0.1, fn: () => BA.seau(ctx, q, zm, nk, now) }); if (q.verse > 0) D.push({ y: seau.y + 0.8, fn: () => BA.nappe(ctx, q, now, nk) }); }
    if (R && vue.x1 > 79) {                 // le grand toboggan : le plan de son parcours, l'eau dans le verre, l'ombre de qui descend
      const gens = autres().filter((p) => p.ba && p.ba[0] === "t").map((p) => { if (!p.tubeT) p.tubeT = now; return (now - p.tubeT) / 1000; }); for (const p of autres()) if (p.tubeT && !(p.ba && p.ba[0] === "t")) p.tubeT = 0;
      D.push({ y: 41.84, fn: () => BP.panneau(ctx, zm, nk, now, BA.pal(), L.planTobo) }, { y: 46.06, fn: () => BP.eauDuTube(ctx, "basse", now, nk, gens) });
      if (now - (S.capV || 0) > 120 && BA.estLa("capsule")) { S.capZ = Math.max(0, (S.capZ == null ? 0 : S.capZ) - dt * Math.min(7, 1.2 + 3 * (S.capZ || 0))); D.push({ y: 41.87, fn: () => BA.capsule(ctx, B.TOBO.capsule[0], B.TOBO.capsule[1], S.capZ, zm, nk) }); } else S.capZ = B.CAPSULE.haut; }      // vide, elle redescend attendre le suivant
   
    if (R && vue.x0 < 17 && vue.y1 > 46) D.push({ y: B.PIERRES.dalles[0][1] + 1.12, fn: () => BA.braises(ctx, now, nk) });
    // le hall : les trois cordons, les cabines occupées (ou qu'on approche)
    if (R && vue.x1 > 17 && vue.x0 < 48 && vue.y1 > 35) { const c = now - S.refus < 500 ? 1 - (now - S.refus) / 500 : 0, u = S.cordon; for (const [x0, y0, x1, y1] of [[29.35, 36.75, 34.65, 36.75], [18.1, 43.9, 18.1, 46.7], [46.45, 45.45, 46.45, 48.5]]) D.push({ y: Math.max(y0, y1) + 0.02, fn: () => BA.cordon(ctx, x0, y0, x1, y1, u, now, c) });
      const C2 = B.CABINES, [mx, my] = pied(m), devant = !a && B.cabinePres(mx, my) ? cabineLibre(mx) : -1, dedans = new Map(autres().filter((p) => p.ba && p.ba[0] === "k").map((p) => [p.ba[1] | 0, 1])); if (a && a.k === "cabine") dedans.set(a.n, 2);
      for (let n = 0; n < C2.n; n++) { const q = S.cab[n] || (S.cab[n] = { u: n === 1 ? 0 : 1, t: 0 }), la = dedans.get(n); if (la === 2) q.u = a.u || 0; else { q.t = la ? q.t + dt : 0; const but = la ? (q.t > 0.45 ? 1 : 0) : n === devant || n === 1 ? 0 : 1; q.u += Math.max(-dt / 0.32, Math.min(dt / 0.32, but - q.u)); } if (n === 1 ? q.u < 0.02 && !la : q.u > 0.98 && !la) continue; const y = C2.y + C2.h; D.push({ y: y + 0.01, fn: () => BA.cabine(ctx, n, q.u, false, zm, nk, now, 0) }, { y: y + 0.03, fn: () => BA.cabine(ctx, n, q.u, la === 1 || (la === 2 && a.bouge), zm, nk, now, 1) }); } }
    const s = Date.now() / 1000, pousser = (d) => d && D.push(d); X.pieces(D, now, dt, vue, amb, N, zm);
    const pris = new Set(autres().filter((p) => p.ba && (p.ba[0] === "c" || p.ba[0] === "d")).map((p) => Math.round((p.y + FY - B.PLOTS[0].y) / (B.PLOTS[1].y - B.PLOTS[0].y)))); if (a && a.k === "course") pris.add(a.c.ligne);
    for (const q of B.habituesA(amb.min, V, mouille())) { let r = B.habitueA(q, s); if (B.niveauA(r.y).id !== N) continue;
      if (q.act === "nage") { let l = q.ligne; for (const d of [0, 1, -1, 2, -2, 3, -3, 4, -4, 5, -5]) { const k = q.ligne + d; if (k >= 0 && k < B.LIGNES && !pris.has(k)) { l = k; break; } } pris.add(l); const v = B.PLOTS[l].y - B.PLOTS[q.ligne].y, e = S.ecart[q.id] || 0; S.ecart[q.id] = Math.abs(v - e) < 0.01 ? v : e + (v - e) * Math.min(1, dt * 1.6); r = { ...r, y: r.y + S.ecart[q.id] }; }
      const l = B.avecMaillot("", q.m, q.act === "nage" ? 3 : 0), p = poupee(q, r, l); pousser(corps(p, { l, ba: r.siege != null ? ["a", r.siege] : null, soi: false, bouee: r.bouee, nom: false }, dt, now)); }
    if (R) { const [q, g, d] = B.PERSONNEL; for (const e of [q, d]) { if (e === q && X.VI.partie()) continue; const p = poupee(e, e, ""); pousser({ y: e.y, fn: () => { ctx.save(); ctx.translate(0, -B.ESTRADE * T); h.perso(p, false); ctx.restore(); } }); }
      for (const e of B.MENAGE) { const r = B.tourA(e.id, s, 0.9), p = poupee(e, r, ""), b = S.brille[S.brille.length - 1]; if (r.moving && !(S.brille.some((z) => Math.hypot(z.x - r.x, z.y - r.y) < 0.7))) { S.brille.push({ x: r.x, y: r.y, t: now }); if (S.brille.length > 80) S.brille.shift(); } void b; pousser({ y: r.y, fn: () => { h.perso(p, false); BA.balai(ctx, r.x, r.y, r.moving ? r.dir : 3, now + (e.id === "menage2" ? 900 : 0), !r.moving); } }); } const l = "!1", pg = poupee(g, g, l); pousser({ y: g.y + 0.06, fn: () => h.assis(pg, l, g.x * T - 8, (g.y - g.z) * T - 15, 0) }); }
    for (const p of autres()) { if (Math.abs(p.ty - p.y) > 40) { p.x = p.tx; p.y = p.ty; mem.delete(p.id); }   // il vient de changer d'étage : on ne le fait pas glisser à travers les cent rangées
      h.avance(p, dt); if (B.niveauA(pied(p)[1]).id !== N) { if (p.ba && p.ba[0] === "t") p.tube = true; continue; } const v = p.ba && p.ba[0] === "p" ? (p.baS && p.baS.src === p.ba ? p.baS : recu(p)) : null; pousser(corps(p, { l: p.look || "", ba: p.ba, vol: v }, dt, now)); }
    // 2026-12-24 — le record de la ville nage à côté de vous (l'équipement « nager pour de vrai »), deux couloirs plus loin, son nom sur lui
    { const f = a && a.k === "course" && a.c.t > 0.5 && (h.records() || {}).fant; if (f && String(f.id) !== String(m.id)) { const i = a.c.t / 0.5, j = Math.floor(i), d0 = f.d[j], d1 = f.d[j + 1] == null ? d0 : f.d[j + 1]; if (d0 != null) { const g = B.posCourse({ ligne: a.c.ligne > 2 ? a.c.ligne - 2 : a.c.ligne + 2, d: (d0 + (d1 - d0) * (i - j)) / 10 }), pf = { id: "bains:record", name: L.recordDe((h.records().course[0] || {}).n || "?"), gender: f.g, outfit: f.o }; D.push({ y: g.y, fn: () => { ctx.globalAlpha = 0.5; BA.nageur(ctx, feuille(pf, B.avecMaillot("", 3)), g.x, g.y, g.dir === 2 ? Math.PI : 0, a.c.t * 1.25, now); ctx.globalAlpha = 1; h.nom(pf, false, g.x * T, g.y * T - 16); } }); } } }
    // mon record nage dans le couloir d'à côté
    if (a && a.k === "course" && a.fant && a.c.t > 0.5) { const i = a.c.t / 0.5, j = Math.floor(i), f = a.fant, d = f[j] == null ? null : f[j] + ((f[j + 1] == null ? f[j] : f[j + 1]) - f[j]) * (i - j); if (d != null) { const g = B.posCourse({ ligne: a.c.ligne ? a.c.ligne - 1 : 1, d }); D.push({ y: g.y, fn: () => { ctx.globalAlpha = 0.38; BA.nageur(ctx, feuille(m, monLook), g.x, g.y, g.dir === 2 ? Math.PI : 0, a.c.t * 1.2, now); ctx.globalAlpha = 1; } }); } }
    const pm = { ...m, look: monLook }; pousser(corps(pm, { l: monLook, ba: pub(), soi: true, c: a && a.k === "course" ? a.c : null, vol: a && a.k === "vol" ? a.s : null }, dt, now));
    if (R) DF.pieces(pousser, dt, now);
    D.sort((p, q) => p.y - q.y); h.noms.ouvrir(); for (const d of D) { try { d.fn(); } catch (e) { console.error("[BAINS] dessin ignoré", e); } }
    BA.effetsHaut(ctx, F); X.haut(now, dt, vue, amb, N); if (R && vue.x0 < 17 && vue.y1 > 46) { const [p, q] = B.PIERRES.dalles; BA.vapeur(ctx, now, p[0], p[1] - 0.8, q[0] + q[2], p[1] + 0.2, 0.55, nk); } if (vue.y0 < 36) BA.rais(ctx, now, vue, amb.soleil * (1 - nk));
    if (R && vue.x0 < 17 && vue.y1 > 36) { BA.vapeur(ctx, now, B.HAMMAM.x + 0.3, B.HAMMAM.y + 0.4, B.HAMMAM.x + B.HAMMAM.w - 0.3, B.HAMMAM.y + B.HAMMAM.h, 1.5, nk); BA.vapeur(ctx, now, B.SAUNA.x + 3, B.SAUNA.y, B.SAUNA.x + 5, B.SAUNA.y + 1.2, 0.5, nk); } if (R && vue.x1 > 49 && vue.x0 < 58 && vue.y1 > 37) { const [x, y, q, r] = B.JACUZZI; BA.vapeur(ctx, now, x - q * 0.8, y - r, x + q * 0.8, y + r * 0.8, 0.8, nk); }
    X.VI.tirage({ x: cam.x, y: cam.y, zm }); h.noms.fermer(); monde();
    if (a && a.k === "rebond") BA.cible(ctx, a.s, now, a.eu, a.euT); else if (a && a.k === "vol") BA.cadran(ctx, a.s, now); if (a && a.k === "course" && a.c.t > 0.95) { const [x, y] = pied(m); BA.rythme(ctx, x, y, m.dir, a.c, now); }
    const ecrit = (d) => Math.ceil((now - d.t) / 22);   // la bulle s'écrit lettre après lettre
    if (S.guet && now - S.guet.t < 3800) h.bulle(S.guet.txt, (B.CHAISE.x + 0.6) * T, (B.CHAISE.y - 1.9) * T, ecrit(S.guet)); for (const [k, i] of [["caisse", 0], ["vendeur", 2]]) { const q = S[k], p = (k === "caisse" && X.VI.partie()) || B.PERSONNEL[i]; if (q && B.niveauA(p.y).id === N && now - q.t < 3200 + q.txt.length * 45) h.bulle(q.txt, p.x * T, (p.y - (p === B.PERSONNEL[i] ? 1.95 : 2.35)) * T, ecrit(q)); }
    if (R) DF.bulles(now);
    { const [x, y] = pied(m); S.gains = S.gains.filter((q) => q.t > now || BA.gain(ctx, q, x, y, now, h.texte)); }
    // la chaleur aux joues, le froid qui saisit : un voile léger au bord de l'image
    { const t = S.th || { chaud: 0, froid: 0 }, bord = (c, k) => { if (k < 0.02) return; const g = ctx.createRadialGradient(canvas.width / 2, canvas.height / 2, Math.min(canvas.width, canvas.height) * 0.35, canvas.width / 2, canvas.height / 2, Math.hypot(canvas.width, canvas.height) * 0.55); g.addColorStop(0, `rgba(${c},0)`); g.addColorStop(1, `rgba(${c},${k.toFixed(3)})`); ctx.fillStyle = g; ctx.fillRect(0, 0, canvas.width, canvas.height); }; ctx.setTransform(1, 0, 0, 1, 0, 0); bord("6,14,20", 0.20 + 0.10 * nk); bord("255,120,60", t.chaud * 0.22); bord("150,220,255", Math.max(t.froid * 0.45, 0.75 * Math.max(0, 1 - (now - S.douche) / 900))); }
    X.ecran(now); if (ok) voile(dt, true); else voile(dt, false);
    const q = pres(); h.invite(q ? q.k : null); for (const [k, v] of mem) if (now - v.vu > 4000) mem.delete(k);
  }
  function voile(dt, ouvre) { S.voile = Math.max(0, Math.min(1, S.voile + (ouvre ? -dt * 2.6 : dt * 4))); if (S.voile <= 0) S.blanc = false; if (S.voile > 0) { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = S.voile; ctx.fillStyle = S.blanc ? "#f0fffd" : "#0b2229"; ctx.fillRect(0, 0, canvas.width, canvas.height); ctx.globalAlpha = 1; } if (S.noir > 0) { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = Math.min(1, S.noir); ctx.fillStyle = "#0b2229"; ctx.fillRect(0, 0, canvas.width, canvas.height); ctx.globalAlpha = 1; } }
  /* Le plongeon d'un autre : reconstruit à la réception, puis avancé ici. */
  function recu(p) { const b = p.ba, s = B.departPlongeon(B.PLONGEOIRS[b[1]] || B.PLONGEOIRS[0]), avant = p.baS; s.z = +b[2] || 0; s.vz = +b[3] || 0; s.a = +b[4] || 0; s.tenu = !!b[5]; s.t = 0.2; s.x = avant && !avant.fin ? avant.x : s.p.bout; s.src = b; p.baS = s; return s; }

  /* ── L'ÉCRAN ── */
  function vm() {
    const m = moi(); if (!m) return null; if (m.zone !== "bains") { const r = reste(); return r == null ? null : { dehors: Math.ceil(r) }; } const a = S.act, now = performance.now(), o = { act: a ? a.k : null, choix: S.choix, code: code(), plus: S.plus, linge: S.linge, casier: B.casierDe(m.id) + 1, avoir: S.choix ? avoir() : null, or: S.choix === "boutique" ? h.or() : 0, corps: S.corps, bat: S.bat || 0, risque: S.th && nu() ? S.th.risque : 0, lieu: S.th && S.th.lieu, longueurs: S.long.mur ? S.long.n : 0, guide: S.guide ? S.guide.ou : null, fin: S.fin ? { ...S.fin, age: now - S.fin.t } : null, th: S.th && !a ? { ...S.th.fait } : null, salle: B.salleA(...pied(m)) };
    if (a && a.k === "course") Object.assign(o, { t: a.c.t, d: Math.min(100, a.c.d / (2 * B.COURSE.longueur) * 100), force: a.c.k, note: a.c.t - a.c.noteT < 0.7 ? a.c.note : null, vire: a.c.longueur === 0 && B.COURSE.longueur - a.c.d < B.COURSE.virage && !a.c.virage, rec: lireN("arcardi_bains_course", null), duel: (a.duel || []).map((id) => { const p = h.players().get(id); return p ? { n: p.name, x: p.x } : null; }).filter(Boolean) });
    if (a && a.k === "tube") Object.assign(o, { t: a.q.t, v: a.q.v * 3.6, s: a.q.s / B.TUBE.long, penche: a.q.a, vire: B.courbe(a.q.s + 3.5), juste: a.q.juste < 0.3, rec: lireN("arcardi_bains_tube", null) });
    if (a && a.k === "capsule") o.t = a.t;
    if (a && a.k === "rebond") Object.assign(o, { h: a.p.nom, cran: a.s.n, eu: now - (a.euT || -1e9) < 700 ? a.eu : null }); if (a && (a.k === "haut" || a.k === "monte" || a.k === "vol")) Object.assign(o, { h: a.k === "vol" ? a.s.p.nom : a.p.nom, tours: a.k === "vol" ? a.s.a : 0 }); DF.vm(o); return X.vm(o, now);
  }
  function act(k, v) {
    if (X.act(k, v)) return; if (k === "defiNon") DF.refuser(); else if (k === "bas") appui(true); else if (k === "haut") appui(false); else if (k === "pencher") S.tx = v; else if (k === "quitter") abandon(); else if (k === "fermer") { if (S.choix) fermer(v); else S.fin = null; }
    else if (k === "maillot") mettre("code", v); else if (k === "plus") mettre("plus", v | 0); else if (k === "acheter") h.demande({ kind: "bains", act: "achat", quoi: String(v) });
    else if (k === "aller") { S.choix = null; aller(v); parle(h.L().chemins[v] || h.L().chemins.tout); } else if (k === "demander") { const r = h.L().reponses[v]; if (r) { S.choix = null; parle(typeof r === "function" ? r(S.V) : r); } }
  }
  const X = creerLieux({ h, ctx, canvas, S, EAUX, F, moi, pied, place, nu, son, loin, fait, autres, corpsDe: corps, feuille, poupee, imMarche, onde, eclab, lever, refuser, pris: prisSieges, monLook: () => look(h.look(moi().id)), oublie: () => mem.clear() });
  const DF = creerDefis({ h, S, F, moi, pied, nu, fait, autres, corpsDe: corps, course, eclab, VI: X.VI });
  return { entrer, sortir, update, frame, touche, E, pub, cle, look, top, resultat, gagne, vendu, reste, nu, vm, act, S, F, volley: X.volleyRecu, visite: X.VI.recu, defis: DF, bal: X.BL, palets: X.PT, cran, occupe: () => !!(S.act && S.act.k !== "assis") || !!S.choix || !!(S.vol && S.vol.moi >= 0) };
}
