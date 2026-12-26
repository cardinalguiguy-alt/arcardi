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
import { claquer, preparerMains, ecartConcert, etatConcert, jouerConcert, preparerConcert, taireConcert } from "./sonConcert";
const T = 16, clamp = (v, a, b) => (v < a ? a : v > b ? b : v), CX_ = (C) => [C.footX(0), C.footY(0)];
/* L'annonce commence là ; l'orgue se ferme aux joueurs un peu avant les portes ; maître Aurélien, lui, se tait bien plus tôt (`K.REPOS`). */
export { ANNONCE } from "./concert";
const ANNONCE = K.ANNONCE, FERME = K.PORTES - 6;

/* ── L'ESSAI ── hors du jeu, qui se remonte quand on devient l'hôte. `depart` : à quelle seconde on commence. */
const FORCE = { v: null };
export function essai(q) { FORCE.v = q && K.MORCEAUX[q.nom] ? { nom: q.nom, t0: performance.now() - (+q.s || 0) * 1000 } : null; }
export const essaiEnCours = () => (FORCE.v ? { nom: FORCE.v.nom, s: (performance.now() - FORCE.v.t0) / 1000 } : null);

export function creerConcert(h, J) {
  const { S, moi, pied, dit } = J, [CX, FY] = CX_(h.C), M = { t: -1e9, r: null, sonT: 0, clapT: 0, de: {}, cle: "", mots: {} }, L = () => h.L().concert, permis = () => !h.ajout || h.ajout("concert") !== false;
  /* La soirée en cours : { Q : le morceau et ses règles, s : la seconde, k : le moment } ou null. Lue vingt fois par image : gardée une milliseconde. */
  function soir() {
    const now = performance.now(); if (now - M.t < 1) return M.r; M.t = now; M.r = null; if (!permis()) return null; const F = essaiEnCours(); if (F) { const Q = K.soireeDe(F.nom); if (F.s > Q.range + 2) FORCE.v = null; else return (M.r = { Q, s: F.s, k: Q.momentA(F.s), cle: "essai" + FORCE.v.t0, essai: true }); }
    const j = h.jour(); if (!K.jourDeConcert(j)) return null; const a = h.ambiance(), Q = K.soireeDu(j), s = K.seconde(a.minf == null ? a.min : a.minf); return (M.r = { Q, s, k: Q.momentA(s), cle: "jour" + j });
  }
  const entre = (a, b) => { const q = soir(); return !!q && q.s >= a && q.s < (typeof b === "function" ? b(q.Q) : b); }, seconde = () => { const q = soir(); return q ? q.s + ecartConcert() : 0; };
  /* ce que le reste de l'église doit savoir */
  const ferme = () => entre(FERME, (Q) => Q.FINI), repos = () => entre(K.REPOS, (Q) => Q.FINI), limite = () => { const q = soir(); return q && !q.essai ? K.minuteDe(K.REPOS) : Infinity; }, joue = () => entre(-6, (Q) => Q.APPLAUDIT[1]), ouvert = () => entre(K.PORTES, (Q) => Q.FINI), avant = () => { const q = soir(); return q && q.s < K.REPOS ? K.REPOS - q.s : repos() ? 0 : Infinity; }, monte = () => { const q = soir(); return q && q.Q.installe(q.s) ? q : null; }, sieges = () => (entre(K.PORTES - 2, (Q) => Q.DEPART + 4) ? K.SIEGES : null);
  /* les trois vues : tant qu'il y a quelqu'un à regarder sur l'estrade */
  const enScene = () => entre(K.ENTREE + 14, (Q) => Q.DEPART + 3), vue = (k) => { const q = soir(), v = K.VUES[k]; return q && q.Q.vues && q.Q.vues[k] ? { ...v, ...q.Q.vues[k] } : v; };
  const HAB = new Map(K.HABITUES.map((q, i) => [q.id, i])), pris = (id) => { const i = HAB.get(id), q = soir(); return i != null && !!q && q.s >= K.quitte(i); };
  /* D'où part un habitué : là où il en était à l'instant où il s'en va. Chacun le retrouve chez soi, même arrivé après. */
  function dOu(q, i, s) { const S_ = soir(), c = S_.cle + q.id; if (M.de[c] === undefined) { const e = G.GENS.find((g) => g.id === q.id), av = s - K.quitte(i), min = h.ambiance().min - av / K.SEC_MIN; if (Object.keys(M.de).length > 40) M.de = {}; if (!e || !G.gensLa(clamp(min, 361, 1559)).includes(e)) M.de[c] = null; else { const g = G.gensA(e, Date.now() / 1000 - av, !h.ajout || h.ajout("nefVie") !== false); M.de[c] = g.dehors ? null : [g.x, g.y, g.dir]; } } return M.de[c]; }
  /* LE PUBLIC, à cet instant : { q, p, r }. La chaise qu'un joueur occupe reste à lui : l'auditeur qui la voulait ne vient pas. */
  function public_() {
    const q = soir(), R = []; if (!q || q.s < K.PORTES || q.s > q.Q.FINI) return R; const assis = J.assisSur(), s = q.s, met = (e, r) => { if (r && !assis.has(e.siege)) R.push({ q: e, r, p: { id: "nef:" + e.id, gender: e.g, outfit: e.o, x: r.x - CX, y: r.y - FY, dir: r.dir, moving: !!r.moving, animT: Date.now() / 1000 * 9, look: e.l || "" } }); };
    K.HABITUES.forEach((e, i) => { if (s < K.quitte(i)) return; const g = G.GENS.find((x) => x.id === e.id); met({ ...e, g: g.g, o: g.o }, q.Q.auditeurA(e, i, s, dOu(e, i, s))); }); K.PUBLIC.forEach((e, i) => met(e, q.Q.auditeurA(e, i, s, null))); return R;
  }
  /* LA TROUPE, à cet instant : { q, p : où, g : son geste ou null } */
  /* Ceux qui montent et remportent l'estrade en sont aussi : `porte`, ce qu'ils ont dans les bras. */
  function troupe() { const q = soir(), R = []; if (!q) return R; if (!h.ajout || h.ajout("concertPorteurs") !== false) for (const e of q.Q.porteurs(q.s)) R.push({ q: { ...e.q, quoi: "porteur", assis: false }, p: e.p, g: null, porte: e.porte }); if (q.s < K.ENTREE || q.s > q.Q.FINI) return R; const s = seconde(); for (const m of q.Q.troupe) { const p = q.Q.musicienA(m, s); if (p) R.push({ q: m, p, g: p.moving ? null : q.Q.gesteDe(m, s) }); } return R; }

  const lisse = (u) => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); };
  /* ── L'IMAGE, VUE DU DESSUS ── */
  const TABLE = Object.fromEntries(Object.entries(A.DU_CONCERT).map(([n, c]) => [n, { ...c, x: 47.6, y: 36.2, w: 7.4, h: 9.7 }])), REF = { chaise: [K.CHAISE.x, K.CHAISE.y], pup0: [K.PUPITRES[0].x, K.PUPITRES[0].y], pup1: [K.PUPITRES[1].x, K.PUPITRES[1].y], candelabre: K.CANDELABRES[0], positif: [51.75, 42.80], tabouret: [53.40, 41.70] }, cale = (v) => Math.round(v * T) / T;
  const charger = (zm, nk, vue) => { const q = soir(); if (q && q.s > K.REPOS && q.s < q.Q.range + 2) A.charger(zm, nk, vue, TABLE); };
  /* 2026-12-26 — l'ombre de contact de chaque meuble, posée avec lui : l'image de l'estrade est calculée vide. */
  const OMBRE = { chaise: [0.46, 0.40, -0.02, 0.42], pup0: [0.36, 0.26, 0, 0.34], pup1: [0.36, 0.26, 0, 0.34], candelabre: [0.32, 0.22, 0, 0.40], tabouret: [0.40, 0.42, 0, 0.40] };
  function ombres(ctx, q) {
    const une = (x, y, l, h, f) => { ctx.save(); ctx.translate(x * T, (y - N.ESTRADE.z) * T); ctx.scale(l * T, h * T); const g = ctx.createRadialGradient(0, 0, 0.15, 0, 0, 1); g.addColorStop(0, `rgba(28,14,8,${f})`); g.addColorStop(0.55, `rgba(28,14,8,${f * 0.55})`); g.addColorStop(1, "rgba(28,14,8,0)"); ctx.fillStyle = g; ctx.fillRect(-1, -1, 2, 2); ctx.restore(); };
    q.Q.meubles.forEach(([n, x, y], i) => { if (!q.Q.estLa("m" + i, q.s)) return; const o = OMBRE[n]; if (o) une(x, y + o[2], o[0], o[1], o[3]); else if (n === "positif") une(K.POSITIF.x + K.POSITIF.w / 2, K.POSITIF.y + K.POSITIF.h / 2, K.POSITIF.w * 0.86, K.POSITIF.h * 0.66, 0.6); }); K.CANDELABRES.forEach(([x, y], i) => { const o = OMBRE.candelabre; if (q.Q.estLa("c" + i, q.s)) une(x, y, o[0], o[1], o[3]); });
  }
  /* 2026-12-26 — le plancher vient panneau par panneau, d'ouest en est : on peint la tranche de l'image qui est là. */
  function fond(ctx, zm, nk, vue) { const q = monte(); if (!q || vue.x1 < 47 || vue.x0 > 55.5) return; const P = q.Q.panneaux(q.s), n = P.filter(Boolean).length; if (!n) return; const de = q.s - q.Q.poseA("p" + (P.length - 1)) - 0.45, tapis = n < P.length ? 0 : clamp(de / 1.1, 0, 1); if (tapis < 1) A.piece(ctx, "co-nu", zm, nk, 0, 0, n < P.length ? [N.ESTRADE.x - 1, cale(N.ESTRADE.x + N.ESTRADE.w * n / P.length)] : undefined); if (tapis > 0) A.piece(ctx, "co-estrade", zm, nk, 0, 0, tapis < 1 ? [N.ESTRADE.x - 1, cale(48.4 + 2.8 * lisse(tapis))] : undefined); if (n === P.length) ombres(ctx, q); }      /* le plancher d'abord, nu ; puis ils déroulent le tapis, d'ouest en est */
  /* Ce qu'un porteur a dans les bras. Les images ont été calculées sur l'estrade : au sol, on les descend d'autant ; le petit orgue roule, le reste se porte. */
  function fardeau(ctx, t, zm, nk) {
    const { k } = t.porte, p = t.p, [ax, ay] = [[0, 0.30], [0, -0.30], [-0.42, 0.06], [0.42, 0.06]][p.dir | 0], roule = k === "positif", x = p.x + ax * (roule ? 2.4 : 1), y = p.y + ay * (roule ? 2 : 1), z = p.z + (roule ? 0 : 0.30);
    if (k === "panneau") { const X = cale(p.x - 0.95) * T, Y = cale(p.y + ay * 0.5 - p.z - 1.05) * T; ctx.fillStyle = "#5d3f22"; ctx.fillRect(X, Y, 30, 6); ctx.fillStyle = "#b98652"; ctx.fillRect(X, Y, 30, 4); ctx.fillStyle = "#d3a36c"; ctx.fillRect(X, Y, 30, 1); ctx.fillStyle = "#8a6136"; for (const a of [9, 20]) ctx.fillRect(X + a, Y + 1, 1, 3); return; }
    if (K.GRANDS.includes(k)) { CA.pose(ctx, { quoi: k, p: [x, y], z: z - N.ESTRADE.z }); return; } const r = REF[k]; if (r) A.piece(ctx, "co-" + k, zm, nk, cale(x - r[0]), cale(y - r[1] + N.ESTRADE.z - z));
  }
  function scene(D, ctx, zm, nk, vue, now) {
    const q = soir(); if (!q || vue.x1 < 28 || vue.x0 > 56) return; const s = q.s, la_ = (id) => q.Q.estLa(id, s), meuble = (n, x, y, tri = y) => D.push({ y: tri, fn: () => A.piece(ctx, "co-" + n, zm, nk, cale(x - REF[n][0]), cale(y - REF[n][1])) }); q.Q.meubles.forEach(([n, x, y], i) => { if (la_("m" + i)) meuble(n, x, y, n === "chaise" ? y + 0.02 : y); });
    const feu = q.Q.eclat(s); K.CANDELABRES.forEach(([x, y], i) => { if (!la_("c" + i)) return; meuble("candelabre", x, y); if (feu > 0.02) D.push({ y: y + 0.01, fn: () => K.MECHES.forEach(([a, b, z], n) => A.flamme(ctx, x + a, y + b - z - N.ESTRADE.z, i * 7 + n + 50, now, nk, feu)) }); });
    const T_ = troupe(), la = new Set(T_.filter((t) => t.g).map((t) => t.q.id)); for (const t of T_) { D.push({ y: t.p.y + (t.p.pose === "assis" ? 0.16 : 0.03), fn: () => CA.musicien(ctx, t.q, t.p, t.g, now) }); if (t.porte && t.p.a > 0.5) D.push({ y: t.p.y + (t.p.dir === 1 ? -0.02 : 0.05), fn: () => fardeau(ctx, t, zm, nk) }); } for (const m of q.Q.troupe) if (CA.GRANDS.includes(m.quoi) && !la.has(m.id) && la_("i:" + m.id)) D.push({ y: m.p[1] + 0.1, fn: () => CA.pose(ctx, m) });
    const k = q.Q.applaudit(q.s); for (const e of public_()) D.push(e.r.siege != null ? assis(e, k, ctx, now) : { y: e.r.y, fn: () => { ctx.globalAlpha = e.r.a; h.perso(e.p, false); ctx.globalAlpha = 1; } });
  }
  /* Assis, puis les mains qui claquent, chacun à son rythme. */
  function assis(e, k, ctx, now) { const n = e.r.siege, f = 3.1 + (n % 5) * 0.28; return J.corps(e.p, { ne: ["a", n], l: e.p.look, nom: false, mains: k < 0.05 ? -1 : Math.round(Math.abs(Math.sin(now / 1000 * f * Math.PI + n)) * 1.6 * k * 2) / 2 }, now); }

  /* ── L'IMAGE, DANS LA VUE EN 3D ── (`concertVolume.js`). `add` : celui de `nefJeu.figures`, pour les gens de la ville ; la troupe a ses figurines à elle. */
  const VO = creerVolume({ soir, seconde, troupe }), CAP = [Math.PI / 2, -Math.PI / 2, Math.PI, 0];
  function figures(add, now, graine) {
    const q = soir(); if (!q) return []; const k = q.Q.applaudit(q.s);
    for (const e of public_()) { const r = e.r, c = r.siege != null && N.CHAISES[r.siege]; if (c) { const leve = Math.max(1 - lisse(r.depuis == null ? 1 : r.depuis / 1.1), lisse(1 - (r.reste == null ? 9 : r.reste) / 1.1)); add(e.p.id, e.p, e.p.look, c.x, c.y, 0, 0, "assis", "", { leger: true, leve, vif: leve > 0.01 && leve < 0.99, ...(k > 0.05 && leve < 0.01 ? claque(r.siege, k, now) : {}) }); } else add(e.p.id, e.p, e.p.look, r.x, r.y, 0, CAP[r.dir | 0], r.moving ? "marche" : "debout", "", { vit: 1, leger: true }); }
    return VO.gens(now, (d) => CAP[d | 0], graine);
  }
  const volume = () => { const q = soir(); return q && q.s > K.REPOS && q.s < q.Q.range + 2 ? VO : null; };

  /* ── LE SON ── d'où l'on écoute : sous les bas-côtés et dans le chœur la musique s'assourdit, dehors on n'en a que le fond. */
  function ouSuisJe() { const m = moi(); if (!m) return ["loin", 0]; if (m.zone === "court") return h.auClocher(m) ? ["clocher", 1] : ["loin", 0]; if (m.zone === "town") { const k = h.parvis(m); return k > 0 ? ["parvis", k] : ["loin", 0]; } if (m.zone !== "nef") return ["loin", 0]; if (J.haut()) return ["clocher", 1]; const [x, y] = pied(m), k = clamp(1.12 - Math.hypot(x - 50, y - 42) / 62, 0.45, 1); return x > 56.5 ? ["choeur", k] : y < 35.2 || y > 48.8 ? ["bascote", k] : ["nef", k]; }
  function entendre(now) { const q = soir(); if (!q) { if (M.son) { M.son = false; taireConcert(); } return; } if (now - M.sonT > 240) { M.sonT = now; const [ou, k] = ouSuisJe(); M.ou = [ou, k]; if (q.s > K.PORTES - 20 && q.s < q.Q.fin && ou !== "loin") preparerConcert(q.Q.fichier); if (q.s > q.Q.fin - 20 && q.s < q.Q.fin && ou !== "loin") preparerMains(); if (q.s > -1 && q.s < q.Q.fin + 1.4) { M.son = true; jouerConcert(q.Q.fichier, q.Q.fin, q.s, ou, k); } else if (M.son) { M.son = false; taireConcert(); } } const c = q.Q.applaudit(q.s); if (c > 0 && now - M.clapT > 100 && M.ou && M.ou[0] !== "loin") { M.clapT = now; claquer(c, M.ou[1] * ({ parvis: 0.10, clocher: 0.10, bascote: 0.8 }[M.ou[0]] || 1), 12 + [...h.players().values()].filter((p) => p.zone === "nef").length); } }

  /* À chaque image de la boucle, où que l'on soit : l'estrade est posée ou non pour tout le monde (les pas des autres s'y calent), et le son suit. */
  function tic(now) {
    const q = soir(), pose_ = !!q && q.Q.panneaux(q.s)[0]; if (N.estradePosee() !== pose_) N.poserEstrade(pose_); N.poserEcart(q && q.s > K.ENTREE - 3 && q.s < q.Q.FINI ? K.ECART : 0); entendre(now);
    /* On l'entend se monter : du bois sur du bois, chaque fois qu'une chose est posée ou reprise. */
    if (q && q.Q.installe(q.s)) { const n = q.Q.choses.reduce((a, c) => a + (q.Q.estLa(c.id, q.s) ? 1 : 0), 0), m = moi(); if (M.nb != null && n !== M.nb && m && m.zone === "nef" && !J.haut()) { const [x, y] = pied(m); nefSon(n > M.nb ? "bois" : "genou", 0.9 + (n % 4) * 0.08, clamp(1.1 - Math.hypot(x - 51, y - 42) / 34, 0.12, 0.9)); } M.nb = n; } else M.nb = null;
    /* La cloche, au loin : quand l'annonce s'affiche, puis à la première note pour qui n'est pas à portée de la musique. */
    if (q) { const av = M.sV, s = q.s; M.sV = s; if (av != null && s > av && s - av < 2) { const loin = !M.ou || M.ou[0] === "loin"; if (av < ANNONCE + 0.5 && s >= ANNONCE + 0.5) { nefSon("heure", 1, loin ? 0.35 : 0.6); if (moi() && moi().zone === "nef" && !J.haut()) dit("marthe", L().marthe.monte); } if (av < 0 && s >= 0 && loin) nefSon("heure", 1, 0.35); } } else M.sV = null;
    const k = q ? q.k : null, c = q ? q.cle : ""; if (M.cle !== c) { M.cle = c; M.k = k; return; } if (M.k !== k) { M.k = k; const nef = moi() && moi().zone === "nef" && !J.haut(); if (nef && k === "portes") dit("marthe", L().marthe.portes); else if (nef && k === "bravo") setTimeout(() => dit("marthe", L().marthe.bravo), 9000); }
  }
  /* L'ANNONCE : ce que l'écran affiche partout. `dans` : les secondes réelles qui restent. */
  function annonce() {
    const q = soir(); if (!q) return null; const m = moi(), ici = !!m && m.zone === "nef", o = { titre: q.Q.titre, auteur: q.Q.auteur, cat: q.Q.cat, ici, essai: !!q.essai };
    if (q.s < ANNONCE) return q.essai ? { ...o, k: "bientot", dans: Math.ceil(-q.s) } : null; if (q.s < 0) return { ...o, k: q.s < K.PORTES ? "bientot" : "portes", dans: Math.ceil(-q.s) }; if (q.s < q.Q.fin) return { ...o, k: q.s < 9 ? "commence" : "joue", dans: Math.ceil(q.Q.fin - q.s), part: Math.round(q.s / q.Q.fin * 100) }; return q.essai ? { ...o, k: "fini" } : null;
  }
  /* Ce que sœur Marthe en dit, quel que soit le jour. */
  const parole = () => { const j = h.jour(), q = soir(), d = K.dansJours(j), Q = q ? q.Q : K.soireeDu(j), P = L().marthe; if (!permis()) return null; if (q && q.s >= 0) { const n = K.soireeDu(j + 1); return q.s < q.Q.fin ? P.chut : P.apres(n.titre, K.dansJours(j + 1) + 1); } return P.quand(d, Math.floor(K.DEBUT / 60), Q.titre, Q.grand, Q.troupe.length); };
  return { soir, seconde, ferme, repos, limite, monte, joue, ouvert, avant, sieges, enScene, vue, pris, public_, troupe, charger, fond, scene, figures, volume, VO, essai, tic, annonce, parole, etat: () => { const q = soir(); return { ...(q ? { s: q.s, k: q.k, nom: q.Q.nom } : {}), son: etatConcert(), ou: M.ou }; } };
}
