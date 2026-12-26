/* =============================================================================
   concert.js — LE CONCERT DANS LA CATHÉDRALE : QUAND, QUOI, QUI, OÙ, ET CHAQUE GESTE (2026-12-26). Fiche : docs/chantiers/concert.md.
   -----------------------------------------------------------------------------
   Guillaume a transcrit deux airs de Bach, tous deux de la Passion selon saint Jean dans sa version de 1725. Un soir sur trois, une troupe en joue un dans la croisée, et le village vient l'écouter ; les deux airs alternent.
   Pur : aucun dessin, aucun son, AUCUN MESSAGE. Tout se DÉDUIT du jour et de l'heure du jeu, chacun chez soi, comme maître Aurélien (`organisteA`).
   LE TEMPS : `seconde(min)`, les secondes depuis le début de la musique (négatives avant). Une minute du jeu dure 0,8 s.
   LES GESTES viennent du MIDI des partitions (`concertGestes.js`, fabriqué par tools/build-concert.py) : un coup d'archet par attaque, un souffle avant chaque phrase. Rien au hasard.
   REPÈRE : celui de `nef.js`. Le public est à l'ouest de l'estrade : jouer « vers le public », c'est regarder l'ouest (`dir` 2, f = π).
   UN MORCEAU DE PLUS : une entrée dans `MORCEAUX` (build-concert.py, puis ici) ; tout le reste s'en déduit, et `verify-concert` passe sur chacun.
   ========================================================================== */
import * as N from "./nef.mjs";
import * as V from "./nefVisite.mjs";
import { PARTITIONS, SIGNES } from "./concertGestes.mjs";
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), doux = (u) => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); };

/* ── QUAND ── ⚠️ UN SEUL CHIFFRE POUR L'HEURE : `DEBUT`. Les portes, l'affiche, les phrases de sœur Marthe et la séance qui saute s'en déduisent.
   Guillaume, le 2026-12-26 : « pas à 19 h, ce sera plus tôt », puis « gardons 17 h ». ⚠️ Au plus tard 17 h 45 : le second morceau dure 6 h 45 du jeu, et le jour change à 2 h. */
export const DEBUT = 17 * 60, SEC_MIN = 0.8, TOUS_LES = 3, DECALE = 2, PROGRAMME = ["himmel", "ach"];
export const jourDeConcert = (jour) => (((jour | 0) % TOUS_LES) + TOUS_LES) % TOUS_LES === DECALE;
export const dansJours = (jour) => { for (let i = 0; i < TOUS_LES; i++) if (jourDeConcert(jour + i)) return i; return 0; };      // 0 : aujourd'hui
export const seconde = (min) => (min - DEBUT) * SEC_MIN, minuteDe = (s) => DEBUT + s / SEC_MIN;
/* En secondes : les portes, puis l'entrée des musiciens. */
export const PORTES = -72, ENTREE = -37, ECART = 1.2;      // `ECART` : à combien de cases du bord de l'estrade les joueurs s'arrêtent, de l'entrée des musiciens à leur départ (nef.js)

/* ── QUI, OÙ ── une troupe invitée, maître Aurélien au petit orgue, six enfants du village (ses réponses du 2026-12-26). `p` : la place sur l'estrade ; `z` : au-dessus du plancher (le gradin) ; `f` : vers où, en radians ; `dir` : la même chose
   pour le dessin ; `joue` : sa partie dans la partition ; `par` : par où il gagne sa place, une fois monté ; `h` : son habit (concertArt.js).
   ⚠️ LES INSTRUMENTS AU NORD, LES VOIX AU SUD. Les instruments sont tournés vers le sud-ouest : vus du dessus ils nous font face, l'archet va et vient de gauche à droite et la flûte, qui part vers leur droite, se voit en entier. Tourné droit
   vers le public, un violiste aurait son archet dans la profondeur : on ne le verrait pas bouger. C'est aussi ce que cadrent les deux vues proches qu'il a choisies. */
const O = Math.PI, SO = Math.PI * 0.72, NORD = [[53.9, 42.7], [53.9, 40.4]];
const debout = (id, quoi, joue, p, h, par = NORD) => ({ id, quoi, joue, p, h, par, dir: 0, f: SO }), assis = (id, quoi, joue, p, h, par) => ({ ...debout(id, quoi, joue, p, h, par), assis: true });
const choeur = (grand) => [[51.95, 43.55], [51.95, 44.30], [51.95, 45.05], [52.80, 43.75], [52.80, 44.50], [52.80, 45.25]].map((p, i) => ({ id: (grand ? "voix" : "enfant") + i, quoi: "choriste", grand, joue: "choeur", p, z: i < 3 ? 0.22 : 0.48, dir: 2, f: O, n: i, h: "choeur" + i, par: [[53.55, p[1]]] }));
/* LE MOBILIER (modelé par tools/blender/concert.py, d'après ces chiffres). Un pupitre : où il est, vers où il est tourné. Un candélabre : cinq cierges, le premier au milieu (`MECHES`, en cases, depuis son pied). */
export const POSITIF = { x: 51.75, y: 41.05, w: 1.05, h: 1.75, z: 1.42 }, GRADIN = { x: 51.55, y: 43.15, w: 1.70, h: 2.40, z: [0.22, 0.48] }, PUPITRES = [{ x: 48.80, y: 41.40, f: SO - O }, { x: 50.62, y: 41.05, f: SO - O }], CANDELABRES = [[48.625, 39.0], [48.625, 45.25], [53.9375, 39.0], [53.9375, 45.25]], TABOURET = { x: 53.40, y: 41.95 }, CHAISE = { x: 49.55, y: 40.45 };
export const MECHES = [[0, 0, 1.98], [0.30, 0, 1.74], [-0.30, 0, 1.74], [0, 0.30, 1.74], [0, -0.30, 1.74]];
/* `meubles` : [image, x, y] ; le pied de chacun. Un pupitre a en plus [x, y, hauteur] dans la vue en 3D : vu du premier rang, à sa place du dessus, il cachait la viole ; pour qui joue assis, il est plus bas. L'estrade et les candélabres sont là tous les soirs. */
export const MORCEAUX = {
  himmel: { fichier: "himmel-reisse", titre: "Himmel reiße, Welt erbebe", auteur: "J. S. Bach", cat: "BWV 245a", meneur: "viole", meubles: [["chaise", 49.55, 40.45], ["pup0", 48.80, 41.40, [49.46, 41.52, 0.74]], ["pup1", 50.62, 41.05], ["positif", 51.75, 42.80], ["tabouret", 53.40, 41.70]],
    troupe: [{ id: "aurelien", quoi: "positif", joue: "positif", p: [53.35, 41.95], dir: 2, f: O, assis: true, h: "aurelien", par: [[53.9, 42.6]] }, assis("viole", "viole", "basse", [49.55, 40.60], "bleu"), debout("flute1", "flute", "flute1", [50.65, 39.50], "vert"), debout("flute2", "flute", "flute2", [51.75, 39.75], "rose"),
      { id: "baryton", quoi: "chant", joue: "baryton", p: [49.35, 43.00], dir: 2, f: O, h: "pourpre", par: [[53.9, 42.95], [51.3, 42.95]] }, ...choeur(false)] },
  /* Son orchestration : la flûte et le hautbois 2 se doublent, le basson, la viole, les violoncelles et la contrebasse tiennent la même basse ; mezzo et ténors chantent à l'unisson. Pas de petit orgue : maître Aurélien écoute, au deuxième rang. */
  ach: { fichier: "ach-windet", titre: "Ach, windet euch nicht so, geplagte Seelen", auteur: "J. S. Bach", cat: "BWV 245c", meneur: "viole", aurelien: true, vues: { voix: { o: [45.6, 44.55, 2.25], v: [51.9, 43.75, 1.74], c: 0.54 }, cordes: { o: [46.5, 42.75, 3.05], v: [51.1, 40.62, 1.50], c: 0.56 } },
    meubles: [["chaise", 49.30, 40.75], ["chaise", 50.40, 40.75], ["chaise", 51.50, 40.90], ["chaise", 52.60, 40.90], ["chaise", 49.35, 42.60], ["chaise", 50.50, 42.60], ["pup1", 49.90, 41.60, [49.98, 41.72, 0.74]], ["pup1", 52.10, 41.80, [52.10, 41.95, 0.74]], ["pup1", 49.10, 43.75, [49.60, 43.62, 0.74]]],
    troupe: [assis("viole", "viole", "basse", [51.50, 41.05], "bleu", [[53.9, 42.45], [51.95, 42.35]]), assis("alto1", "alto", "altos", [49.30, 40.90], "vert", [[53.9, 42.45], [51.0, 42.05]]), assis("alto2", "alto", "altos", [50.40, 40.90], "rose", [[53.9, 42.45], [51.0, 42.05]]), debout("flute1", "flute", "flute1", [50.20, 39.45], "gris"),
      debout("hautbois1", "hautbois", "hautbois", [51.35, 39.45], "pourpre"), debout("hautbois2", "hautbois", "flute1", [52.45, 39.50], "ocre"), assis("cello1", "violoncelle", "basse", [52.60, 41.05], "ocre", [[53.9, 42.45], [53.1, 42.25]]), { ...debout("contrebasse", "contrebasse", "basse", [53.55, 40.20], "gris"), par: [[53.9, 42.45], [53.75, 41.4]] },
      assis("basson", "basson", "basse", [49.35, 42.75], "gris", [[53.9, 42.45], [50.9, 42.25]]), assis("clarinette", "clarinette", "choeur", [50.50, 42.75], "vert", [[53.9, 42.45], [51.1, 42.25]]), ...choeur(true)] },
};
/* LES TROIS VUES (ses réponses du 2026-12-26 : « le premier rang », puis « les chanteurs » et « la viole et les flûtes »). Toutes trois depuis la salle, devant le premier rang : la vue s'approche en serrant l'image, elle ne monte pas sur
   l'estrade. `o` : l'œil ; `v` : ce qu'il regarde ; `c` : l'ouverture, en part de l'ouverture ordinaire. `ach` a sa rangée d'altos et de violoncelles : la troisième vue y est plus large. */
export const VUES = { rang: { o: [44.7, 42.1, 1.95], v: [51.2, 42.05, 1.62], c: 0.80 }, voix: { o: [45.6, 44.55, 2.05], v: [51.4, 43.62, 1.66], c: 0.56 }, cordes: { o: [45.9, 42.9, 2.75], v: [50.35, 40.12, 1.62], c: 0.50 } };      // de biais pour les chanteurs, sinon le baryton cache les enfants ; d'un peu plus haut pour la viole, sinon sa tête cache une flûte
/* LE PUBLIC : quatre habitués quittent ce qu'ils faisaient, huit gens de la ville entrent par le grand portail. `siege` : leur chaise ; le premier rang reste presque libre, il est pour les joueurs. L'homme qui dort (`dort`) dort aussi pendant le concert. */
const place = (rang, col) => rang * 8 + col;
export const HABITUES = [{ id: "eulalie", siege: place(11, 5) }, { id: "theodore", siege: place(9, 7) }, { id: "priere", siege: 34 }, { id: "touriste", siege: place(10, 2) }];
export const PUBLIC = [
  { id: "ville0", g: "f", o: 4, l: "^490", siege: place(12, 6) }, { id: "ville1", g: "m", o: 7, l: "^881", siege: place(12, 7) }, { id: "ville2", g: "f", o: 6, l: "^230", siege: place(11, 1) }, { id: "ville3", g: "m", o: 0, l: "^350", siege: place(11, 2) },
  { id: "ville4", g: "f", o: 2, l: "^670", siege: place(10, 4) }, { id: "ville5", g: "m", o: 3, l: "^120", siege: place(10, 6) }, { id: "ville6", g: "f", o: 7, l: "^510", siege: place(9, 3) }, { id: "ville7", g: "m", o: 1, l: "^740", siege: place(9, 4) },
];
export const SIEGES = new Set([...HABITUES, ...PUBLIC].map((q) => q.siege));

/* ── LEURS PAS ── un chemin une fois calculé, puis on lit où ils en sont. Les musiciens viennent du portail du bras sud, montent par l'arrière de l'estrade ; le public entre par le grand portail. */
export const PORTE_TROUPE = [50.5, 56.2], PORTE_PUBLIC = [N.PORTE.x - 0.6, N.PORTE.y + 0.3], PIED = [55.05, 43.0], VIT = 2.7;
const MEMO = new Map(); let VU = -1; const garde = (cle, f) => { if (VU !== N.chantier()) { VU = N.chantier(); MEMO.clear(); } let r = MEMO.get(cle); if (!r) { if (MEMO.size > 200) MEMO.clear(); MEMO.set(cle, (r = f())); } return r; };
const NIV = (x, y) => (x > N.ESTRADE.x && x < N.ESTRADE.x + N.ESTRADE.w && y > N.ESTRADE.y && y < N.ESTRADE.y + N.ESTRADE.h ? N.ESTRADE.z : 0);
const versSiege = (cle, de, siege) => garde(cle, () => { const c = N.CHAISES[siege], S = V.chemin(de[0], de[1], c.x + 0.80, c.y); return V.suite([...S, [c.x + 0.80, c.y], [c.x, c.y]]); });
const recule = (T, d) => { const q = V.sur(T, Math.max(0, T.d - d)); return { ...q, dir: [1, 0, 3, 2][q.dir] }; };
/* L'archet : une note longue prend tout l'archet, une double croche un quart. */
const large = (d) => clamp(0.20 + d * 0.62, 0.22, 0.94);

/* ══ UNE SOIRÉE ══ tout ce qui dépend du morceau. Faite une fois. */
const SOIREES = {};
export function soireeDe(nom) {
  if (SOIREES[nom]) return SOIREES[nom]; const M = MORCEAUX[nom], PA = PARTITIONS[nom], T = M.troupe, ordre = new Map(T.map((q, i) => [q.id, i])), nc = T.findIndex((q) => q.quoi === "choriste");
  /* La dernière note, un silence, les applaudissements ; on salue deux fois ; on s'en va. */
  const fin = PA.fin, APPLAUDIT = [fin + 2.6, fin + 19], SALUTS = [[fin + 4.6, fin + 8.2], [fin + 12, fin + 15.2]], DEPART = fin + 21, FINI = fin + 66;
  const applaudit = (s) => (s < APPLAUDIT[0] || s > APPLAUDIT[1] ? 0 : Math.min(1, (s - APPLAUDIT[0]) / 1.2, (APPLAUDIT[1] - s) / 5)), salut = (s) => { let k = 0; for (const [a, b] of SALUTS) if (s > a && s < b) k = Math.sin(Math.PI * doux((s - a) / (b - a))); return k; };

  /* ── LES PARTIES ── relues une fois : { a, b, h } en tableaux. */
  const LU = {}; function partie(p) {
    if (LU[p]) return LU[p]; const c = PA.parties[p], B = SIGNES.length, v = (i) => SIGNES.indexOf(c[i]), n = c.length / 5, a = new Float32Array(n), b = new Float32Array(n), h = new Uint8Array(n); let t = 0;
    for (let i = 0; i < n; i++) { t += v(i * 5) * B + v(i * 5 + 1); a[i] = t / 100; b[i] = (t + v(i * 5 + 2) * B + v(i * 5 + 3)) / 100; h[i] = v(i * 5 + 4); } return (LU[p] = { n, a, b, h, bas: h.reduce((x, y) => Math.min(x, y), 99), haut: h.reduce((x, y) => Math.max(x, y), 0) });
  }
  /* L'indice de la dernière note commencée à l'instant `s` (−1 : aucune). */
  const rangA = (P, s) => { let lo = -1, hi = P.n; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (P.a[m] <= s) lo = m; else hi = m; } return lo; };
  /* Une voix ou un vent : `son` (il sonne), `h` (hauteur de 0 à 1 dans SA partie), `souffle` (il prend l'air, de 0 à 1, juste avant de reprendre), `dans` (les secondes avant la prochaine note), `i`. */
  function voix(p, s, air = 0.42) {
    const P = partie(p), i = rangA(P, s), son = i >= 0 && s < P.b[i], dans = i + 1 < P.n ? P.a[i + 1] - s : 1e9, trou = i + 1 < P.n ? P.a[i + 1] - (i >= 0 ? P.b[i] : -9) : 0;
    return { son, i, h: i < 0 ? 0.5 : (P.h[i] - P.bas) / Math.max(1, P.haut - P.bas), depuis: i < 0 ? 1e9 : s - P.a[i], dans, souffle: !son && trou > 0.25 && dans < air ? Math.sin(Math.PI * clamp(1 - dans / air, 0, 1)) : 0 };
  }
  /* Une phrase : des notes que moins de `trou` secondes séparent. */
  const PH = {}; const phrases = (p, trou = 1.6) => { const c = p + trou; if (PH[c]) return PH[c]; const P = partie(p), R = []; for (let i = 0; i < P.n; i++) { const q = R[R.length - 1]; if (q && P.a[i] - q[1] < trou) q[1] = Math.max(q[1], P.b[i]); else R.push([P.a[i], P.b[i]]); } return (PH[c] = R); };
  /* Levé pour une phrase, baissé après : le livre d'un chanteur, la flûte aux lèvres. `avant` : combien de secondes d'avance, `mvt` : la durée du geste. */
  const leve = (p, s, avant = 1.5, mvt = 0.8, trou = 1.6) => { let k = 0; for (const [a, b] of phrases(p, trou)) { if (s < a - avant || s > b + 0.5 + mvt) continue; k = Math.max(k, Math.min(doux((s - a + avant) / mvt), doux((b + 0.5 + mvt - s) / mvt))); } return k; };

  /* ── L'ARCHET ── `u` : où la corde touche la mèche, 0 au talon, 1 à la pointe. Le POUSSÉ va de la pointe au talon ; à la viole il tombe sur le premier temps, à l'alto et au violoncelle c'est l'inverse (`envers`). Les bouts des coups se raccordent :
     l'archet ne saute pas. Deux coups de suite du même côté (après un silence) : il revient par l'air. `vit` : sa vitesse, pour l'épaule. */
  const BO = {}; function bouts(p) { if (BO[p]) return BO[p]; const P = partie(p), n = P.n, d = new Float32Array(n), f = new Float32Array(n); for (let k = 0; k < n; k++) { const L = large(P.b[k] - P.a[k]), M_ = k + 1 < n ? large(P.b[k + 1] - P.a[k + 1]) : L, A = (L + M_) / 4; f[k] = P.h[k] ? 0.5 - A : 0.5 + A; d[k] = k && P.h[k] !== P.h[k - 1] ? f[k - 1] : P.h[k] ? 0.5 + L / 2 : 0.5 - L / 2; } return (BO[p] = { d, f }); }
  function archet(p, s, envers = false) {
    const P = partie(p), B = bouts(p), i = rangA(P, s), r = (o) => (envers ? { ...o, u: 1 - o.u, sens: 1 - o.sens } : o); if (i < 0) return r({ u: B.d[0], joue: false, sens: P.h[0], vit: 0, i, air: 0 }); const d = Math.max(0.05, P.b[i] - P.a[i]), k = clamp((s - P.a[i]) / d, 0, 1), e = 0.45 * k + 0.55 * doux(k); let u = B.d[i] + (B.f[i] - B.d[i]) * e, air = 0;
    if (i + 1 < P.n && Math.abs(B.d[i + 1] - B.f[i]) > 0.01) { const L = Math.max(0.12, P.a[i + 1] - P.b[i]), t0 = P.a[i + 1] - Math.min(0.5, L); if (s > t0) { const q = doux((s - t0) / (P.a[i + 1] - t0)); u += (B.d[i + 1] - u) * q; air = Math.sin(Math.PI * q); } }
    return r({ u, joue: s < P.b[i] + 0.03, sens: P.h[i], vit: k < 1 ? Math.abs(B.f[i] - B.d[i]) / d : 0, i, air });
  }
  /* La main gauche descend le manche quand la note monte : 0 au sillet, 1 au bas de la touche ; elle glisse en un dixième de seconde, un peu avant la note. */
  function manche(p, s) { const P = partie(p), i = rangA(P, s + 0.06), f = (j) => { const h = P.h[clamp(j, 0, P.n - 1)] - P.bas; return clamp((h % 7) / 11 + (h / Math.max(1, P.haut - P.bas)) * 0.42, 0, 1); }; if (i < 0) return f(0); const k = doux((s + 0.06 - P.a[i]) / 0.12); return f(i - 1) + (f(i) - f(i - 1)) * k; }

  /* du portail du sud à sa place : au sol jusqu'au pied de l'estrade, puis par `par` */
  const aller = (q) => garde(nom + q.id, () => V.suite([...V.chemin(...PORTE_TROUPE, ...PIED), ...q.par, q.p])), pas = 24 / T.length;
  /* Où est ce musicien à la seconde `s` : { x, y, z, dir, f, moving, pose, a (0 à 1 : il passe la porte) } ou null. Les choristes sortent les premiers, ils sont au bord. */
  function musicienA(q, s) {
    const C = aller(q), n = ordre.get(q.id), t0 = ENTREE + n * Math.min(1.35, pas), t1 = DEPART + (n >= nc ? n - nc : T.length - nc + n) * Math.min(1.1, pas); if (s < t0 || s > t1 + C.d / VIT) return null; const va = s < t0 + C.d / VIT, part = s > t1;
    if (!va && !part) return { depuis: s - t0 - C.d / VIT, x: q.p[0], y: q.p[1], z: N.ESTRADE.z + (q.z || 0), dir: q.dir, f: q.f, moving: false, pose: q.assis && salut(s) < 0.02 && !(s > APPLAUDIT[0] + 0.8) ? "assis" : "debout", a: 1 };
    const d = va ? (s - t0) * VIT : (s - t1) * VIT, r = va ? V.sur(C, d) : recule(C, d), bord = va ? d : C.d - d; return { ...r, f: null, z: NIV(r.x, r.y) + (q.z || 0) * clamp(1 - Math.hypot(r.x - q.p[0], r.y - q.p[1]) / 0.7, 0, 1), moving: true, pose: "marche", a: clamp(bord / 1.2, 0, 1) };
  }
  /* Un auditeur. `de` : d'où part l'habitué, [x, y, dir] à la seconde `quitte(i)` ; sans lui, le grand portail. */
  function auditeurA(q, i, s, de) {
    const D = de || PORTE_PUBLIC, t0 = de ? quitte(i) : PORTES + 4 + i * 5.2, c = N.CHAISES[q.siege], la = { x: c.x, y: c.y, dir: 3, siege: q.siege, moving: false, a: 1 }, v = VIT * 0.95, t1 = DEPART + 5 + ((q.siege * 7) % 11) * 1.0;
    if (s > t1) { const S = garde("s" + q.siege, () => V.suite([[c.x, c.y], [c.x + 0.80, c.y], ...V.chemin(c.x + 0.80, c.y, ...PORTE_PUBLIC)])), d = (s - t1) * v; return d > S.d ? null : { ...V.sur(S, d), a: clamp((S.d - d) / 1.2, 0, 1) }; } la.reste = t1 - s; la.depuis = 9; if (de && Math.hypot(de[0] - c.x, de[1] - c.y) < 0.1) return la;
    if (s < t0) return de ? { x: D[0], y: D[1], dir: de[2] == null ? 3 : de[2], moving: false, a: 1 } : null; const C = versSiege("p" + q.id + (de ? "|" + de[0].toFixed(1) + "," + de[1].toFixed(1) : ""), D, q.siege), d = (s - t0) * v; if (d >= C.d) return { ...la, depuis: (d - C.d) / v }; return { ...V.sur(C, d), a: de ? 1 : clamp(d / 1.2, 0, 1) };
  }

  /* ── CE QU'ILS FONT ── à l'instant `s` de la musique. Rend ce que le dessin et la vue en 3D lisent tous les deux. */
  const debut = Math.min(...Object.keys(PA.parties).map((p) => partie(p).a[0]));
  function gesteDe(q, s) {
    if (["viole", "alto", "violoncelle", "contrebasse"].includes(q.quoi)) { const a = archet("archet_" + q.joue, s, q.quoi !== "viole"); return { ...a, main: manche(q.joue, s), prete: leve(q.joue, s, 3, 1.1, 7), salut: salut(s), tete: q.id === M.meneur && s > debut - 1.2 && s < debut + 0.6 ? Math.sin(Math.PI * clamp((s - debut + 1.2) / 1.5, 0, 1)) : 0 }; }      // pas de chef : la viole donne le départ d'un signe de tête, un temps avant la première note
    if (q.quoi === "positif") { const v = voix(q.joue, s); return { ...v, prete: leve(q.joue, s, 1.2, 0.7, 4), salut: salut(s) }; }
    if (q.quoi === "chant") { const v = voix(q.joue, s, 0.5); return { ...v, bouche: v.son ? 0.55 + 0.45 * v.h : v.souffle * 0.6, livre: leve(q.joue, s, 1.4, 0.7, 4), salut: salut(s) }; }
    if (q.quoi === "choriste") { const v = voix(q.joue, s, 0.92); return { ...v, bouche: v.son ? (v.depuis < 0.12 ? 0.5 : 0.85) : v.souffle * 0.7, livre: leve(q.joue, s + q.n * 0.035, 1.9, 0.9), salut: salut(s - q.n * 0.06) }; }      // les six ne lèvent pas leur livre au même dixième de seconde
    const v = voix(q.joue, s); return { ...v, prete: leve(q.joue, s, 1.6, 0.7, 5), doigts: v.son ? v.i : -1, salut: salut(s) };
  }
  const momentA = (s) => (s < PORTES ? "avant" : s < 0 ? "portes" : s < APPLAUDIT[0] ? "musique" : s < DEPART ? "bravo" : s < FINI ? "depart" : "apres");
  return (SOIREES[nom] = { ...M, nom, fin, debut, APPLAUDIT, DEPART, FINI, applaudit, salut, partie, voix, phrases, leve, archet, manche, musicienA, auditeurA, gesteDe, momentA });
}
/* L'instant où l'habitué numéro `i` laisse ce qu'il faisait. */
export const quitte = (i) => PORTES + 6 + i * 3;
/* La soirée de ce jour, ou de la prochaine fois : les morceaux alternent. */
export const soireeDu = (jour) => { const j = (jour | 0) + dansJours(jour | 0), n = Math.floor((j - DECALE) / TOUS_LES), k = PROGRAMME.length; return soireeDe(PROGRAMME[((n % k) + k) % k]); };
/* Où en est la soirée : null (pas de concert aujourd'hui), "avant" (l'estrade est prête, l'église vit sa vie), "portes", "musique", "bravo", "depart", "apres". */
export const moment = (jour, min) => (jourDeConcert(jour) ? soireeDu(jour).momentA(seconde(min)) : null);
