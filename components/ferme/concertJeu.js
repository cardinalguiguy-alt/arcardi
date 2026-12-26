/* =============================================================================
   concertJeu.js — LA SOIRÉE DE CONCERT, EN JEU (2026-12-26) : l'estrade, la troupe, le public, le son, et l'annonce partout dans le monde. Fiche : docs/chantiers/concert.md.
   -----------------------------------------------------------------------------
   `creerConcert(h, J)` : même contrat que la nef (`nefJeu.js`), qui l'appelle. Les règles : `concert.js` ; le dessin : `concertArt.js` ; le son : `sonConcert.js`.
   · RIEN NE VOYAGE : l'heure du jeu suffit (`h.ambiance().minf`, la minute AVEC ses décimales : `min` est arrondie, un archet n'avance pas par pas de 0,8 s).
   · L'IMAGE SUIT LE SON : `seconde()` ajoute l'écart mesuré par `sonConcert`. Sans son, elle suit l'heure.
   · L'ANNONCE (`annonce`) : un compte à rebours pour tout le monde, trois minutes réelles avant la première note, où qu'on soit (Guillaume, le 2026-12-26 : « pour avoir le temps de se rendre à l'église »). Le train et la marche prennent moins de deux minutes.
   · L'ESSAI DU MENU DEV (`FORCE`) : une soirée tout de suite, à l'heure qu'on veut. Il se compte en secondes réelles, sans toucher ni à l'heure ni au jour du salon ; il part de l'hôte, en un message, pour que tous les présents la vivent ensemble. Il est annoncé
     à l'écran tant qu'il dure, avec son bouton pour l'arrêter (docs/PIEGES.md, « un forçage du menu dev est une dette »).
   Interrupteur : `concert` (`AJOUTS`).
   ========================================================================== */
import * as N from "./nef";
import * as G from "./nefVisite";
import * as A from "./nefArt";
import * as K from "./concert";
import * as CA from "./concertArt";
import { claque, creerVolume } from "./concertVolume";
import { nefSon } from "./sonNef";
import { claquer, ecartConcert, etatConcert, jouerConcert, preparerConcert, taireConcert } from "./sonConcert";
const T = 16, clamp = (v, a, b) => (v < a ? a : v > b ? b : v), CX_ = (C) => [C.footX(0), C.footY(0)];
/* L'annonce commence là ; l'orgue se ferme un peu avant les portes. */
export const ANNONCE = -180, FERME = K.PORTES - 6;

/* ── L'ESSAI ── hors du jeu, qui se remonte quand on devient l'hôte. `depart` : à quelle seconde on commence. */
const FORCE = { v: null };
export function essai(q) { FORCE.v = q && K.MORCEAUX[q.nom] ? { nom: q.nom, t0: performance.now() - (+q.s || 0) * 1000 } : null; }
export const essaiEnCours = () => (FORCE.v ? { nom: FORCE.v.nom, s: (performance.now() - FORCE.v.t0) / 1000 } : null);

export function creerConcert(h, J) {
  const { S, moi, pied, dit } = J, [CX, FY] = CX_(h.C), M = { t: -1e9, r: null, sonT: 0, clapT: 0, de: {}, cle: "", mots: {} }, L = () => h.L().concert, permis = () => !h.ajout || h.ajout("concert") !== false;
  /* La soirée en cours : { Q : le morceau et ses règles, s : la seconde, k : le moment } ou null. Lue vingt fois par image : gardée une milliseconde. */
  function soir() {
    const now = performance.now(); if (now - M.t < 1) return M.r; M.t = now; M.r = null; if (!permis()) return null; const F = essaiEnCours(); if (F) { const Q = K.soireeDe(F.nom); if (F.s > Q.FINI + 4) FORCE.v = null; else return (M.r = { Q, s: F.s, k: Q.momentA(F.s), cle: "essai" + FORCE.v.t0, essai: true }); }
    const j = h.jour(); if (!K.jourDeConcert(j)) return null; const a = h.ambiance(), Q = K.soireeDu(j), s = K.seconde(a.minf == null ? a.min : a.minf); return (M.r = { Q, s, k: Q.momentA(s), cle: "jour" + j });
  }
  const entre = (a, b) => { const q = soir(); return !!q && q.s >= a && q.s < (typeof b === "function" ? b(q.Q) : b); }, seconde = () => { const q = soir(); return q ? q.s + ecartConcert() : 0; };
  /* ce que le reste de l'église doit savoir */
  const ferme = () => entre(FERME, (Q) => Q.FINI), joue = () => entre(-6, (Q) => Q.APPLAUDIT[1]), ouvert = () => entre(K.PORTES, (Q) => Q.FINI), avant = () => { const q = soir(); return q && q.s < FERME ? FERME - q.s : Infinity; }, sieges = () => (entre(K.PORTES - 2, (Q) => Q.DEPART + 4) ? K.SIEGES : null);
  /* les trois vues : tant qu'il y a quelqu'un à regarder sur l'estrade */
  const enScene = () => entre(K.ENTREE + 14, (Q) => Q.DEPART + 3), vue = (k) => { const q = soir(), v = K.VUES[k]; return q && q.Q.vues && q.Q.vues[k] ? { ...v, ...q.Q.vues[k] } : v; };
  const HAB = new Map(K.HABITUES.map((q, i) => [q.id, i])), pris = (id) => { const i = HAB.get(id), q = soir(); return i != null && !!q && q.s >= K.quitte(i); };
  /* D'où part un habitué : là où il en était à l'instant où il s'en va. Chacun le retrouve chez soi, même arrivé après. */
  function dOu(q, i, s) { const S_ = soir(), c = S_.cle + q.id; if (M.de[c] === undefined) { const e = G.GENS.find((g) => g.id === q.id), av = s - K.quitte(i), min = h.ambiance().min - av / K.SEC_MIN; if (Object.keys(M.de).length > 40) M.de = {}; if (!e || !G.gensLa(clamp(min, 361, 1559)).includes(e)) M.de[c] = null; else { const g = G.gensA(e, Date.now() / 1000 - av); M.de[c] = [g.x, g.y, g.dir]; } } return M.de[c]; }
  /* LE PUBLIC, à cet instant : { q, p, r }. La chaise qu'un joueur occupe reste à lui : l'auditeur qui la voulait ne vient pas. */
  function public_() {
    const q = soir(), R = []; if (!q || q.s < K.PORTES || q.s > q.Q.FINI) return R; const assis = J.assisSur(), s = q.s, met = (e, r) => { if (r && !assis.has(e.siege)) R.push({ q: e, r, p: { id: "nef:" + e.id, gender: e.g, outfit: e.o, x: r.x - CX, y: r.y - FY, dir: r.dir, moving: !!r.moving, animT: Date.now() / 1000 * 9, look: e.l || "" } }); };
    K.HABITUES.forEach((e, i) => { if (s < K.quitte(i)) return; const g = G.GENS.find((x) => x.id === e.id); met({ ...e, g: g.g, o: g.o }, q.Q.auditeurA(e, i, s, dOu(e, i, s))); }); K.PUBLIC.forEach((e, i) => met(e, q.Q.auditeurA(e, i, s, null))); return R;
  }
  /* LA TROUPE, à cet instant : { q, p : où, g : son geste ou null } */
  function troupe() { const q = soir(), R = []; if (!q || q.s < K.ENTREE || q.s > q.Q.FINI) return R; const s = seconde(); for (const m of q.Q.troupe) { const p = q.Q.musicienA(m, s); if (p) R.push({ q: m, p, g: p.moving ? null : q.Q.gesteDe(m, s) }); } return R; }

  /* ── L'IMAGE, VUE DU DESSUS ── */
  const TABLE = Object.fromEntries(Object.entries(A.DU_CONCERT).map(([n, c]) => [n, { ...c, x: 48.2, y: 36.4, w: 6.8, h: 9.3 }])), REF = { chaise: [49.55, 40.45], pup0: [48.80, 41.40], pup1: [50.62, 41.05], candelabre: K.CANDELABRES[0], positif: [51.75, 42.80], tabouret: [53.40, 41.70] }, cale = (v) => Math.round(v * T) / T;
  const charger = (zm, nk, vue) => { if (soir()) A.charger(zm, nk, vue, TABLE); }, fond = (ctx, zm, nk, vue) => { if (soir() && vue.x1 > 48 && vue.x0 < 55) A.piece(ctx, "co-estrade", zm, nk); };
  function scene(D, ctx, zm, nk, vue, now) {
    const q = soir(); if (!q || vue.x1 < 28 || vue.x0 > 56) return; const meuble = (n, x, y, tri = y) => D.push({ y: tri, fn: () => A.piece(ctx, "co-" + n, zm, nk, cale(x - REF[n][0]), cale(y - REF[n][1])) }); for (const [n, x, y] of q.Q.meubles) meuble(n, x, y, n === "chaise" ? y + 0.02 : y);
    const feu = clamp((q.s - K.PORTES + 30) / 20, 0, 1) * clamp((q.Q.FINI + 2 - q.s) / 6, 0, 1); K.CANDELABRES.forEach(([x, y], i) => { meuble("candelabre", x, y); if (feu > 0.02) D.push({ y: y + 0.01, fn: () => K.MECHES.forEach(([a, b, z], n) => A.flamme(ctx, x + a, y + b - z - N.ESTRADE.z, i * 7 + n + 50, now, nk, feu)) }); });
    const T_ = troupe(), la = new Set(T_.filter((t) => t.g).map((t) => t.q.id)); for (const t of T_) D.push({ y: t.p.y + (t.p.pose === "assis" ? 0.16 : 0.03), fn: () => CA.musicien(ctx, t.q, t.p, t.g, now) }); for (const m of q.Q.troupe) if (CA.GRANDS.includes(m.quoi) && !la.has(m.id)) D.push({ y: m.p[1] + 0.1, fn: () => CA.pose(ctx, m) });
    const k = q.Q.applaudit(q.s); for (const e of public_()) D.push(e.r.siege != null ? assis(e, k, ctx, now) : { y: e.r.y, fn: () => { ctx.globalAlpha = e.r.a; h.perso(e.p, false); ctx.globalAlpha = 1; } });
  }
  /* Assis, puis les mains qui claquent, chacun à son rythme. */
  function assis(e, k, ctx, now) { const c = J.corps(e.p, { ne: ["a", e.r.siege], l: e.p.look, nom: false }, now); if (!c || k < 0.05) return c; const n = e.r.siege, f = 3.1 + (n % 5) * 0.28, u = Math.abs(Math.sin(now / 1000 * f * Math.PI + n)), g = Math.round(u * 2.4 * k * 2) / 2, x = N.CHAISES[n].x * T + 4.5, y = (N.CHAISES[n].y - 0.34) * T - 5; return { y: c.y, fn: () => { c.fn(); ctx.fillStyle = "#f0c8a0"; ctx.fillRect(x, y - 1 - g, 2, 1.5); ctx.fillStyle = "#d9a77c"; ctx.fillRect(x, y + 0.5 + g, 2, 1.5); } }; }

  /* ── L'IMAGE, DANS LA VUE EN 3D ── (`concertVolume.js`). `add` : celui de `nefJeu.figures`, pour les gens de la ville ; la troupe a ses figurines à elle. */
  const VO = creerVolume({ soir, seconde, troupe }), CAP = [Math.PI / 2, -Math.PI / 2, Math.PI, 0];
  function figures(add, now, graine) {
    const q = soir(); if (!q) return []; const k = q.Q.applaudit(q.s), lisse = (u) => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); };
    for (const e of public_()) { const r = e.r, c = r.siege != null && N.CHAISES[r.siege]; if (c) { const leve = Math.max(1 - lisse(r.depuis == null ? 1 : r.depuis / 1.1), lisse(1 - (r.reste == null ? 9 : r.reste) / 1.1)); add(e.p.id, e.p, e.p.look, c.x, c.y, 0, 0, "assis", "", { leger: true, leve, vif: leve > 0.01 && leve < 0.99, ...(k > 0.05 && leve < 0.01 ? claque(r.siege, k, now) : {}) }); } else add(e.p.id, e.p, e.p.look, r.x, r.y, 0, CAP[r.dir | 0], r.moving ? "marche" : "debout", "", { vit: 1, leger: true }); }
    return VO.gens(now, (d) => CAP[d | 0], graine);
  }
  const volume = () => (soir() ? VO : null);

  /* ── LE SON ── d'où l'on écoute : sous les bas-côtés et dans le chœur la musique s'assourdit, dehors on n'en a que le fond. */
  function ouSuisJe() { const m = moi(); if (!m) return ["loin", 0]; if (m.zone === "court") return h.auClocher(m) ? ["clocher", 1] : ["loin", 0]; if (m.zone === "town") { const k = h.parvis(m); return k > 0 ? ["parvis", k] : ["loin", 0]; } if (m.zone !== "nef") return ["loin", 0]; if (J.haut()) return ["clocher", 1]; const [x, y] = pied(m), k = clamp(1.12 - Math.hypot(x - 50, y - 42) / 62, 0.45, 1); return x > 56.5 ? ["choeur", k] : y < 35.2 || y > 48.8 ? ["bascote", k] : ["nef", k]; }
  function entendre(now) { const q = soir(); if (!q) { if (M.son) { M.son = false; taireConcert(); } return; } if (now - M.sonT > 240) { M.sonT = now; const [ou, k] = ouSuisJe(); M.ou = [ou, k]; if (q.s > K.PORTES - 20 && q.s < q.Q.fin && ou !== "loin") preparerConcert(q.Q.fichier); if (q.s > -1 && q.s < q.Q.fin + 1.4) { M.son = true; jouerConcert(q.Q.fichier, q.Q.fin, q.s, ou, k); } else if (M.son) { M.son = false; taireConcert(); } } const c = q.Q.applaudit(q.s); if (c > 0 && now - M.clapT > 100 && M.ou && M.ou[0] !== "loin") { M.clapT = now; claquer(c, M.ou[1] * ({ parvis: 0.10, clocher: 0.10, bascote: 0.8 }[M.ou[0]] || 1), 13, q.Q.fichier); } }

  /* À chaque image de la boucle, où que l'on soit : l'estrade est posée ou non pour tout le monde (les pas des autres s'y calent), et le son suit. */
  function tic(now) {
    const q = soir(); if (N.estradePosee() !== !!q) N.poserEstrade(!!q); N.poserEcart(q && q.s > K.ENTREE - 3 && q.s < q.Q.FINI ? K.ECART : 0); entendre(now);
    /* La cloche, au loin : quand l'annonce s'affiche, puis à la première note pour qui n'est pas à portée de la musique. */
    if (q) { const av = M.sV, s = q.s; M.sV = s; if (av != null && s > av && s - av < 2) { const loin = !M.ou || M.ou[0] === "loin"; if (av < ANNONCE + 0.5 && s >= ANNONCE + 0.5) nefSon("heure", 1, loin ? 0.35 : 0.6); if (av < 0 && s >= 0 && loin) nefSon("heure", 1, 0.35); } } else M.sV = null;
    const k = q ? q.k : null, c = q ? q.cle : ""; if (M.cle !== c) { M.cle = c; M.k = k; return; } if (M.k !== k) { M.k = k; const nef = moi() && moi().zone === "nef" && !J.haut(); if (nef && k === "portes") dit("marthe", L().marthe.portes); else if (nef && k === "bravo") setTimeout(() => dit("marthe", L().marthe.bravo), 9000); }
  }
  /* L'ANNONCE : ce que l'écran affiche partout. `dans` : les secondes réelles qui restent. */
  function annonce() {
    const q = soir(); if (!q) return null; const m = moi(), ici = !!m && m.zone === "nef", o = { titre: q.Q.titre, auteur: q.Q.auteur, cat: q.Q.cat, ici, essai: !!q.essai };
    if (q.s < ANNONCE) return q.essai ? { ...o, k: "bientot", dans: Math.ceil(-q.s) } : null; if (q.s < 0) return { ...o, k: q.s < K.PORTES ? "bientot" : "portes", dans: Math.ceil(-q.s) }; if (q.s < q.Q.fin) return { ...o, k: q.s < 9 ? "commence" : "joue", dans: Math.ceil(q.Q.fin - q.s), part: Math.round(q.s / q.Q.fin * 100) }; return q.essai ? { ...o, k: "fini" } : null;
  }
  /* Ce que sœur Marthe en dit, quel que soit le jour. */
  const parole = () => { const j = h.jour(), q = soir(), d = K.dansJours(j), Q = q ? q.Q : K.soireeDu(j), P = L().marthe; if (!permis()) return null; if (q && q.s >= 0) { const n = K.soireeDu(j + 1); return q.s < q.Q.fin ? P.chut : P.apres(n.titre, K.dansJours(j + 1) + 1); } return P.quand(d, Math.floor(K.DEBUT / 60), Q.titre, Q.grand, Q.troupe.length); };
  return { soir, seconde, ferme, joue, ouvert, avant, sieges, enScene, vue, pris, public_, troupe, charger, fond, scene, figures, volume, VO, essai, tic, annonce, parole, etat: () => { const q = soir(); return { ...(q ? { s: q.s, k: q.k, nom: q.Q.nom } : {}), son: etatConcert(), ou: M.ou }; } };
}
