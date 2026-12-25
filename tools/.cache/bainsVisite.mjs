/* =============================================================================
   bainsVisite.js — LA VISITE GUIDÉE DE LA PISCINE, PURE : LE PARCOURS, OÙ EST LA GUIDE À CET INSTANT, ET CE QUE L'HÔTE ACCEPTE (2026-12-24).
   -----------------------------------------------------------------------------
   Guillaume : « je veux pouvoir demander à la femme de l'accueil une visite (seul ou à plusieurs) de la piscine ».
   L'hôtesse quitte son comptoir, un fanion à la main, et mène le tour des quatre niveaux : elle marche, s'arrête, raconte, attend qui traîne, prend la photo, redescend.
   ⚠️ CE QUI VOYAGE EST UN NUMÉRO D'ÉTAPE, une douzaine de messages pour toute la visite. Où elle est, ce qu'elle dit, quand l'ascenseur s'ouvre : chacun le DÉDUIT du
      temps écoulé depuis qu'IL a reçu l'étape (aucune horloge ne traverse, CLAUDE.md §3).
   ⚠️ QUI FAIT AVANCER : le premier visiteur encore dans les murs (`premier`), jamais « celui qui a demandé » : s'il part, la visite continue sans lui. L'hôte n'accepte
      « la suite de l'étape 4 » que s'il en est à l'étape 4 : deux demandes en même temps n'en sautent pas une.
   Le jeu (parler, suivre, dessiner) est dans `bainsVisiteJeu.js` ; les phrases dans `fermeStrings.js` (`bains.visite`).
   ========================================================================== */
import * as B from "./bains.mjs";
import * as ET from "./bainsEtages.mjs";
const Y1 = ET.Y1, Y2 = ET.Y2, Y3 = ET.Y3;
export const ALLURE = 4.8, APPEL = 20, PATIENCE = 22, MAX = 6;          // cases par seconde (on la suit sans courir) ; secondes d'appel ; secondes d'attente d'un retardataire
/* Les étapes : `p` où elle s'arrête, `dir` où elle regarde, `places` où l'on se tient (par rang), `file` : on reste derrière elle, à la queue leu leu. */
const AUTOUR = [[-1.5, 1.1], [1.5, 1.2], [0, 1.9], [-2.7, 1.9], [2.7, 2.0], [-1.3, 2.7]];
export const ETAPES = [
  { id: "hall", p: [26.0, 47.4], dir: 0 }, { id: "thermes", p: [11.2, 44.0], dir: 0 }, { id: "bassin", p: [32.0, 31.0], dir: 0 }, { id: "plongeoirs", p: [74.6, 31.0], dir: 0 },
  { id: "tobo", p: [78.4, 39.4], dir: 2, places: [[-1.7, -0.5], [-1.6, 0.8], [-2.9, 0.1], [-3.0, -1.0], [-2.9, 1.1], [-4.2, 0.2]] }, { id: "lagon", p: [63.4, 38.0], dir: 0, places: [[1.4, 0.8], [-1.5, -0.3], [2.6, 0.2], [1.2, 1.9], [-2.8, -0.2], [2.5, 1.5]] },
  { id: "serre", p: [17.85, Y3 + 13.4], dir: 0, file: true }, { id: "plage", p: [47.4, Y3 + 25.2], dir: 0 }, { id: "etage", p: [24.0, Y1 + 26.2], dir: 0, places: [[-1.5, 0.5], [1.5, 0.5], [-2.8, 0.9], [2.8, 0.9], [-4.1, 0.6], [4.1, 0.6]] },
  { id: "etoiles", p: [35.0, Y1 + 21.9], dir: 0 }, { id: "toit", p: [23.4, Y2 + 8.4], dir: 0 },
  { id: "photo", p: [31.0, Y2 + 11.6], dir: 1, places: [[-0.65, -4.0], [0.65, -4.0], [-1.95, -4.0], [1.95, -4.0], [-3.25, -4.0], [3.25, -4.0]] },
];
export const N = ETAPES.length, COMPTOIR = [B.PERSONNEL[0].x, B.PERSONNEL[0].y];
export const etapeNo = (id) => ETAPES.findIndex((e) => e.id === id), arret = (i) => (i < 0 || i >= N ? COMPTOIR : ETAPES[i].p);
/* Une place, par rang, à une étape ; une place prise dans un mur ou dans l'eau se rapproche de la guide. */
export function place(i, r) { const e = ETAPES[i], o = (e.places || AUTOUR)[r % MAX]; for (const k of [1, 0.8, 0.6, 0.4, 0.2]) { const x = e.p[0] + o[0] * k, y = e.p[1] + o[1] * k; if (!B.plein(x, y) && !B.eauA(x, y)) return [x, y]; } return e.p; }

/* ── LE TRAJET ── d'un point à un autre, étages compris : on marche, on prend l'ascenseur ou la porte de la serre, on marche. */
export const suivant = (de, a) => (de === a ? null : de === "serre" ? "rdc" : a === "serre" && de !== "rdc" ? "rdc" : a);
export const passage = (de, vers) => { const asc = de !== "serre" && vers !== "serre", q = (n) => (asc ? B.ARRETS[n] : { seuil: B.PORTES[n].fond, devant: B.PORTES[n].avant }); return { asc, a: q(de), b: q(vers), T: asc ? B.TR.dehors : B.TP.fin }; };
const marche = (a, b) => { const P = Math.hypot(a[0] - b[0], a[1] - b[1]) < 0.05 ? [a, b] : B.cheminVers(a[0], a[1], b[0], b[1], true), L = []; let d = 0; for (let i = 1; i < P.length; i++) { const l = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); if (l > 1e-6) { L.push({ a: P[i - 1], b: P[i], d0: d, l }); d += l; } } return { k: "marche", L, d, T: d / ALLURE, vide: !P.length }; };
export function trajet(a, b) { const S = []; let p = a, n = B.niveauA(a[1]).id; const m = B.niveauA(b[1]).id; for (let v; (v = suivant(n, m)); n = v) { const q = passage(n, v); S.push(marche(p, q.a.devant), { k: "passe", ...q, de: n, vers: v }); p = q.b.devant; } S.push(marche(p, b)); let t = 0; for (const s of S) { s.t0 = t; t += s.T; } return { S, T: t, d: S.reduce((q, s) => q + (s.d || 0), 0) }; }
const MEMO = new Map(); export const leg = (de, i) => { const c = de + ">" + i; if (!MEMO.has(c)) MEMO.set(c, trajet(arret(de), arret(i))); return MEMO.get(c); };
/* Où elle est, `t` secondes après avoir quitté l'arrêt `de` pour l'arrêt `i` : { x, y, dir, moving, la (arrivée), passe: { t, la, asc, de, vers } }. */
export function guideA(de, i, t) {
  const fin = (d) => { const [x, y] = arret(i); return { x, y, dir: d, moving: false, la: true, passe: null }; }, dirFin = i < 0 || i >= N ? 0 : ETAPES[i].dir; if (i < 0) return fin(0); const T = leg(de, i); if (t >= T.T) return fin(dirFin); t = Math.max(0, t);
  const s = T.S.find((q) => t < q.t0 + q.T) || T.S[T.S.length - 1], u = t - s.t0;
  if (s.k === "marche") { const d = u * ALLURE, g = s.L.find((q) => d < q.d0 + q.l) || s.L[s.L.length - 1]; if (!g) return fin(dirFin); const k = Math.min(1, (d - g.d0) / g.l), dx = g.b[0] - g.a[0], dy = g.b[1] - g.a[1]; return { x: g.a[0] + dx * k, y: g.a[1] + dy * k, dir: Math.abs(dx) > Math.abs(dy) * 0.8 ? (dx > 0 ? 3 : 2) : dy > 0 ? 0 : 1, moving: true, la: false, passe: null }; }
  const q = s.asc ? B.TR : { entre: 0, dedans: 0.6, bascule: B.TP.bascule, sort: B.TP.bascule, dehors: B.TP.fin }, la = u >= q.bascule, k = la ? Math.max(0, Math.min(1, (u - q.sort) / (q.dehors - q.sort))) : Math.max(0, Math.min(1, (u - q.entre) / (q.dedans - q.entre))), [a, b] = la ? [s.b.seuil, s.b.devant] : [s.a.devant, s.a.seuil];
  return { x: a[0] + (b[0] - a[0]) * k, y: a[1] + (b[1] - a[1]) * k, dir: la ? (s.vers === "serre" ? 1 : 0) : s.asc && k >= 1 ? 0 : s.de === "serre" ? 0 : 1, moving: k > 0 && k < 1, la: false, passe: { t: u, la, asc: s.asc, de: s.de, vers: s.vers } };
}

/* ── CE QU'ELLE DIT ── le temps de lire ; une phrase est un texte ou une fonction de ce qu'on sait de cette piscine-ci (`D`). */
export const duree = (txt) => 1.9 + txt.length * 0.050;
/* 2026-12-25 — un mot avec les habitants : `tire` rend la même chance chez tous (la visite, la personne), une fois pour toute la visite. */
export const tire = (n, id) => { let h = Math.imul(n | 0, 0x27d4eb2d) ^ 0x165667b1; for (const c of String(id)) h = Math.imul(h ^ c.charCodeAt(0), 0x85ebca77); h ^= h >>> 13; return (h >>> 0) / 4294967296; };
/* Les phrases d'une étape : du texte (c'est elle), ou { qui, txt } (on lui répond). `D.la(id)` : cette personne est-elle là ? */
export const phrases = (L, id, D) => ((L.etapes || {})[id] || []).flatMap((p) => { const v = typeof p === "function" ? p(D) : p; if (!v) return []; if (typeof v === "string") return [v]; if (!D.la || !D.la(v.a) || tire(D.visite, v.a) >= (v.p || 0.55)) return []; return [v.dit, { qui: v.a, txt: v.rep }, ...(v.suite ? [v.suite] : [])]; });

/* ── L'ARBITRE ── côté hôte. `v` : la visite en cours ou null ; `ici` : les numéros de qui est dans les murs. Rend la visite nouvelle, ou undefined si rien ne change. */
export const vivante = (v, ici, fin = N) => !!(v && v.i < fin && v.qui.some((q) => ici.includes(q)));
/* 2026-12-25 — `fin` : le nombre d'étapes ; sœur Marthe fait visiter la cathédrale avec le même arbitre (`nefVisite.js`). */
export function arbitrer(v, q, id, ici, fin = N) {
  id = String(id); const en = vivante(v, ici, fin); if (!ici.includes(id) && q.quoi !== "quitter") return undefined;
  if (q.quoi === "joindre" || (q.quoi === "demande" && en)) return !en || v.seul || v.qui.includes(id) || v.qui.length >= MAX ? undefined : { ...v, qui: [...v.qui, id] };
  if (q.quoi === "demande") return { n: (v ? v.n : 0) + 1, chef: id, qui: [id], i: -1, de: -1, seul: !!q.seul };
  if (!v || v.i >= fin || !v.qui.includes(id)) return undefined;
  if (q.quoi === "suite") { if ((q.i | 0) !== v.i) return undefined; return { ...v, qui: v.qui.filter((p) => ici.includes(p)), i: v.i + 1, de: v.i }; }
  if (q.quoi === "quitter") { const qui = v.qui.filter((p) => p !== id); return qui.length ? { ...v, qui, chef: v.chef === id ? qui[0] : v.chef } : { ...v, qui, i: fin, de: v.i }; }
  return undefined;
}
/* Ce qu'un client croit avoir reçu : propre, ou null. */
export function lireVisite(q, fin = N) { if (!q || typeof q !== "object" || !Array.isArray(q.qui)) return null; const i = Math.max(-1, Math.min(fin, q.i | 0)); return { n: q.n | 0, chef: String(q.chef), qui: q.qui.slice(0, MAX).map(String), i, de: Math.max(-1, Math.min(fin - 1, q.de | 0)), seul: !!q.seul }; }
