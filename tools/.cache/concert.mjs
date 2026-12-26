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
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), mel = (a, b, k) => a + (b - a) * k, doux = (u) => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); };

/* ── QUAND ── ⚠️ UN SEUL CHIFFRE POUR L'HEURE : `DEBUT`. Les portes, l'affiche, les phrases de sœur Marthe et la séance qui saute s'en déduisent.
   Guillaume, le 2026-12-26 : « pas à 19 h, ce sera plus tôt », puis « gardons 17 h ». ⚠️ Au plus tard 17 h 45 : le second morceau dure 6 h 45 du jeu, et le jour change à 2 h. */
export const DEBUT = 17 * 60, SEC_MIN = 0.8, TOUS_LES = 3, DECALE = 2, PROGRAMME = ["himmel", "ach"];
export const jourDeConcert = (jour) => (((jour | 0) % TOUS_LES) + TOUS_LES) % TOUS_LES === DECALE;
export const dansJours = (jour) => { for (let i = 0; i < TOUS_LES; i++) if (jourDeConcert(jour + i)) return i; return 0; };      // 0 : aujourd'hui
export const seconde = (min) => (min - DEBUT) * SEC_MIN, minuteDe = (s) => DEBUT + s / SEC_MIN;
/* En secondes : les portes, puis l'entrée des musiciens. */
/* 2026-12-26 — `REPOS` : maître Aurélien se tait cinq minutes RÉELLES avant la première note (Guillaume). `ANNONCE` : le compte à rebours s'affiche partout, et la troupe commence à monter l'estrade. */
export const REPOS = -300, ANNONCE = -180;
export const PORTES = -72, ENTREE = -37, ECART = 1.2;      // `ECART` : à combien de cases du bord de l'estrade les joueurs s'arrêtent, de l'entrée des musiciens à leur départ (nef.js)

/* ── QUI, OÙ ── une troupe invitée, maître Aurélien au petit orgue, huit enfants du village (ses réponses du 2026-12-26). `p` : la place sur l'estrade ; `z` : au-dessus du plancher (le gradin) ; `f` : vers où, en radians ; `dir` : la même chose
   pour le dessin ; `joue` : sa partie dans la partition ; `par` : par où il gagne sa place, une fois monté ; `h` : son habit (concertArt.js).
   ⚠️ LES INSTRUMENTS AU NORD, LES VOIX AU SUD. Les instruments sont tournés vers le sud-ouest : vus du dessus ils nous font face, l'archet va et vient de gauche à droite et la flûte, qui part vers leur droite, se voit en entier. Tourné droit
   vers le public, un violiste aurait son archet dans la profondeur : on ne le verrait pas bouger. C'est aussi ce que cadrent les deux vues proches qu'il a choisies. */
const O = Math.PI, SO = Math.PI * 0.72, NORD = [[53.9, 42.7], [53.9, 40.4]];
const debout = (id, quoi, joue, p, h, par = NORD) => ({ id, quoi, joue, p, h, par, dir: 0, f: SO }), assis = (id, quoi, joue, p, h, par) => ({ ...debout(id, quoi, joue, p, h, par), assis: true });
/* 2026-12-26 — huit chanteurs au chœur (« ajouter deux chanteurs ») : deux rangs de quatre, le second décalé d'un tiers de pas et plus haut, pour que chaque visage passe entre deux épaules. */
const choeur = (grand) => [...[43.22, 43.94, 44.66, 45.38].map((y) => [51.95, y]), ...[42.96, 43.68, 44.40, 45.12].map((y) => [52.80, y])].map((p, i) => ({ id: (grand ? "voix" : "enfant") + i, quoi: "choriste", grand, joue: "choeur", p, z: i < 4 ? 0.22 : 0.48, dir: 2, f: O, n: i, h: "choeur" + i, par: [[53.55, p[1]]] }));
/* LE MOBILIER (modelé par tools/blender/concert.py, d'après ces chiffres). Un pupitre : où il est, vers où il est tourné. Un candélabre : cinq cierges, le premier au milieu (`MECHES`, en cases, depuis son pied). */
export const POSITIF = { x: 51.75, y: 41.05, w: 1.05, h: 1.75, z: 1.42 }, GRADIN = { x: 51.55, y: 42.82, w: 1.70, h: 2.74, z: [0.22, 0.48] }, PUPITRES = [{ x: 48.25, y: 41.30, f: SO - O }, { x: 50.26, y: 40.95, f: SO - O }], CANDELABRES = [[48.0625, 38.875], [48.0625, 45.3125], [53.9375, 38.875], [53.9375, 45.3125]], TABOURET = { x: 53.40, y: 41.95 }, CHAISE = { x: 49.08, y: 40.35 };
export const MECHES = [[0, 0, 1.98], [0.30, 0, 1.74], [-0.30, 0, 1.74], [0, 0.30, 1.74], [0, -0.30, 1.74]];
/* `meubles` : [image, x, y] ; le pied de chacun. Un pupitre a en plus [x, y, hauteur] dans la vue en 3D : vu du premier rang, à sa place du dessus, il cachait la viole ; pour qui joue assis, il est plus bas. L'estrade et les candélabres sont là tous les soirs. */
export const MORCEAUX = {
  /* 2026-12-26 — trois barytons à l'unisson : « au moins deux ou trois, par cohérence avec le mp3 où on entend clairement plusieurs chanteurs » (Guillaume). En arc, tournés un peu l'un vers l'autre. */
  himmel: { fichier: "himmel-reisse", titre: "Himmel reiße, Welt erbebe", auteur: "J. S. Bach", cat: "BWV 245a", meneur: "viole", meubles: [["chaise", 49.08, 40.35], ["pup0", 48.25, 41.30, [48.99, 41.42, 0.74]], ["pup1", 50.26, 40.95], ["positif", 51.75, 42.80], ["tabouret", 53.40, 41.70]],
    troupe: [{ id: "aurelien", quoi: "positif", joue: "positif", p: [53.35, 41.95], dir: 2, f: O, assis: true, h: "aurelien", par: [[53.9, 42.6]] }, assis("viole", "viole", "basse", [49.08, 40.50], "bleu"), debout("flute1", "flute", "flute1", [50.30, 39.40], "vert"), debout("flute2", "flute", "flute2", [51.50, 39.65], "rose"),
      ...[["pourpre", 49.25, 42.55, -0.16], ["marine", 48.98, 43.55, 0], ["gris", 49.25, 44.55, 0.16]].map(([h, x, y, a], i) => ({ id: "baryton" + (i || ""), quoi: "chant", joue: "baryton", p: [x, y], dir: 2, f: O + a, n: i, h, par: i < 2 ? [[53.9, 42.85], [50.6, 42.85]] : [[53.9, 42.85], [50.9, 42.85], [50.6, y]] })), ...choeur(false)] },
  /* Son orchestration : la flûte et le hautbois 2 se doublent, le basson, la viole, les violoncelles et la contrebasse tiennent la même basse ; mezzo et ténors chantent à l'unisson. Pas de petit orgue : maître Aurélien écoute, au deuxième rang. */
  ach: { fichier: "ach-windet", titre: "Ach, windet euch nicht so, geplagte Seelen", auteur: "J. S. Bach", cat: "BWV 245c", meneur: "viole", aurelien: true, vues: { voix: { o: [45.6, 44.55, 2.25], v: [51.9, 43.75, 1.74], c: 0.54 }, cordes: { o: [46.5, 42.75, 3.05], v: [51.1, 40.62, 1.50], c: 0.56 } },
    meubles: [["chaise", 48.81, 40.70], ["chaise", 50.02, 40.70], ["chaise", 51.23, 40.85], ["chaise", 52.44, 40.85], ["chaise", 48.87, 42.55], ["chaise", 50.13, 42.55], ["pup1", 49.47, 41.55, [49.56, 41.67, 0.74]], ["pup1", 51.89, 41.75, [51.89, 41.90, 0.74]], ["pup1", 48.59, 43.70, [49.14, 43.57, 0.74]]],
    troupe: [assis("viole", "viole", "basse", [51.23, 41.00], "bleu", [[53.9, 42.45], [51.73, 42.35]]), assis("alto1", "alto", "altos", [48.81, 40.85], "vert", [[53.9, 42.45], [50.68, 42.05]]), assis("alto2", "alto", "altos", [50.02, 40.85], "rose", [[53.9, 42.45], [50.68, 42.05]]), debout("flute1", "flute", "flute1", [49.80, 39.40], "gris"),
      debout("hautbois1", "hautbois", "hautbois", [51.06, 39.40], "pourpre"), debout("hautbois2", "hautbois", "flute1", [52.28, 39.45], "ocre"), assis("cello1", "violoncelle", "basse", [52.44, 41.00], "ocre", [[53.9, 42.45], [53.1, 42.25]]), { ...debout("contrebasse", "contrebasse", "basse", [53.48, 40.15], "gris"), par: [[53.9, 42.45], [53.75, 41.4]] },
      assis("basson", "basson", "basse", [48.87, 42.70], "gris", [[53.9, 42.45], [50.57, 42.25]]), assis("clarinette", "clarinette", "choeur", [50.13, 42.70], "vert", [[53.9, 42.45], [50.79, 42.25]]), ...choeur(true)] },
};
/* LES TROIS VUES (ses réponses du 2026-12-26 : « le premier rang », puis « les chanteurs » et « la viole et les flûtes »). Toutes trois depuis la salle, devant le premier rang : la vue s'approche en serrant l'image, elle ne monte pas sur
   l'estrade. `o` : l'œil ; `v` : ce qu'il regarde ; `c` : l'ouverture, en part de l'ouverture ordinaire. `ach` a sa rangée d'altos et de violoncelles : la troisième vue y est plus large. */
export const VUES = { rang: { o: [44.5, 42.1, 2.05], v: [51.0, 42.05, 1.60], c: 0.84 }, voix: { o: [44.9, 44.9, 2.85], v: [50.8, 43.75, 1.62], c: 0.62 }, cordes: { o: [45.4, 42.9, 2.75], v: [49.85, 40.02, 1.62], c: 0.54 } };      // de biais pour les chanteurs, et de plus haut depuis qu'ils sont trois, sinon les barytons cachent les enfants ; d'un peu plus haut pour la viole, sinon sa tête cache une flûte
/* LE PUBLIC : quatre habitués quittent ce qu'ils faisaient, onze gens de la ville entrent par le grand portail. `siege` : leur chaise ; le premier rang reste presque libre, il est pour les joueurs. L'homme qui dort (`dort`) dort aussi pendant le concert. */
const place = (rang, col) => rang * 8 + col;
export const HABITUES = [{ id: "eulalie", siege: place(11, 5) }, { id: "theodore", siege: place(9, 7) }, { id: "priere", siege: 34 }, { id: "touriste", siege: place(10, 2) }];
export const PUBLIC = [
  { id: "ville0", g: "f", o: 4, l: "^490", siege: place(12, 6) }, { id: "ville1", g: "m", o: 7, l: "^881", siege: place(12, 7) }, { id: "ville2", g: "f", o: 6, l: "^230", siege: place(11, 1) }, { id: "ville3", g: "m", o: 0, l: "^350", siege: place(11, 2) },
  { id: "ville4", g: "f", o: 2, l: "^670", siege: place(10, 4) }, { id: "ville5", g: "m", o: 3, l: "^120", siege: place(10, 6) }, { id: "ville6", g: "f", o: 7, l: "^510", siege: place(9, 3) }, { id: "ville7", g: "m", o: 1, l: "^740", siege: place(9, 4) },
  { id: "ville8", g: "f", o: 3, l: "~4^320", siege: place(11, 6) }, { id: "ville9", g: "m", o: 5, l: "~4^821", siege: place(11, 7) }, { id: "ville10", g: "f", o: 1, l: "^480", siege: place(10, 1) },      // 2026-12-26, Guillaume : « deux ou trois de plus », un couple et une dame seule
];
export const SIEGES = new Set([...HABITUES, ...PUBLIC].map((q) => q.siege));

/* ── LEURS PAS ── un chemin une fois calculé, puis on lit où ils en sont. Les musiciens viennent du portail du bras sud, montent par l'arrière de l'estrade ; le public entre par le grand portail. */
/* Ceux dont l'instrument reste sur l'estrade : posé contre leur chaise, puis tenu. */
export const GRANDS = ["viole", "violoncelle", "contrebasse", "basson", "clarinette"];
export const PORTE_TROUPE = [50.5, 56.2], PORTE_PUBLIC = [N.PORTE.x - 0.6, N.PORTE.y + 0.3], PIED = [55.05, 43.0], VIT = 2.7;
const MEMO = new Map(); let VU = -1; const garde = (cle, f) => { if (VU !== N.chantier()) { VU = N.chantier(); MEMO.clear(); } let r = MEMO.get(cle); if (!r) { if (MEMO.size > 200) MEMO.clear(); MEMO.set(cle, (r = f())); } return r; };
const NIV = (x, y) => (x > N.ESTRADE.x && x < N.ESTRADE.x + N.ESTRADE.w && y > N.ESTRADE.y && y < N.ESTRADE.y + N.ESTRADE.h ? N.ESTRADE.z : 0);
const versSiege = (cle, de, siege) => garde(cle, () => { const c = N.CHAISES[siege], S = V.chemin(de[0], de[1], c.x + 0.80, c.y); return V.suite([...S, [c.x + 0.80, c.y], [c.x, c.y]]); });
const recule = (T, d) => { const q = V.sur(T, Math.max(0, T.d - d)); return { ...q, dir: [1, 0, 3, 2][q.dir] }; };
/* Du portail du sud au pied de l'estrade, entre elle et la pile. ⚠️ Le chemin contourne son emprise même avant qu'elle soit là : il ne doit pas changer quand elle se pose, quelqu'un est en train de le suivre. */
const route = () => garde("route", () => [...V.chemin(...PORTE_TROUPE, 54.3, 48.2), [54.35, 47.2], [55.05, 46.3], PIED]);
/* L'archet : une note longue prend tout l'archet, une double croche un quart. */
const large = (d) => clamp(0.29 + d * 0.62, 0.34, 0.94);      // 2026-12-26 — un tiers de mèche au moins : les doubles croches ne bougeaient que d'une main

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
    const P = partie(p), B = bouts(p), i = rangA(P, s), r = (o) => (envers ? { ...o, u: 1 - o.u, sens: 1 - o.sens } : o); if (i < 0) return r({ u: B.d[0], joue: false, sens: P.h[0], vit: 0, i, air: 0 }); const d = Math.max(0.05, P.b[i] - P.a[i]), k = clamp((s - P.a[i]) / (d > 0.3 ? d * 0.90 : d), 0, 1), e = 1 - Math.pow(1 - k, mel(1.75, 1.18, clamp((d - 0.4) / 1.2, 0, 1)));      /* 2026-12-26, « moins mous » : le coup MORD d'emblée, puis se retient, et change de sens d'un coup sec ; il démarrait et finissait en douceur, comme un balancier. Une longue reste égale ; détachée, l'archet s'arrête un rien avant la suivante */
    let u = B.d[i] + (B.f[i] - B.d[i]) * e, air = 0;
    if (i + 1 < P.n && Math.abs(B.d[i + 1] - B.f[i]) > 0.01) { const L = Math.max(0.12, P.a[i + 1] - P.b[i]), t0 = P.a[i + 1] - Math.min(0.5, L); if (s > t0) { const q = doux((s - t0) / (P.a[i + 1] - t0)); u += (B.d[i + 1] - u) * q; air = Math.sin(Math.PI * q); } }
    return r({ u, joue: s < P.b[i] + 0.03, sens: P.h[i], vit: k < 1 ? Math.abs(B.f[i] - B.d[i]) / d : 0, i, air });
  }
  /* La main gauche descend le manche quand la note monte : 0 au sillet, 1 au bas de la touche ; elle glisse en un dixième de seconde, un peu avant la note. */
  function manche(p, s) { const P = partie(p), i = rangA(P, s + 0.06), f = (j) => { const h = P.h[clamp(j, 0, P.n - 1)] - P.bas; return clamp((h % 7) / 11 + (h / Math.max(1, P.haut - P.bas)) * 0.42, 0, 1); }; if (i < 0) return f(0); const k = doux((s + 0.06 - P.a[i]) / 0.12); return f(i - 1) + (f(i) - f(i - 1)) * k; }

  /* ── LE CORPS QUI SUIT ── 2026-12-26, Guillaume : « plus réalistes, et moins mous », puis « les faire bouger un tout petit peu plus, ils ne doivent pas être que des pierres qui ouvrent la bouche ». `elan` : l'inspiration avant une phrase (tout le pupitre prend
     l'air ensemble), relâchée dès la première note ; `arc` : la phrase qui enfle et retombe ; `coup` : l'appui d'une note qui compte, sept centièmes de seconde après l'attaque ; `hs` : la hauteur, sans saut d'une note à l'autre. */
  function phrase(p, s) { let elan = 0, arc = 0; for (const [a, b] of phrases(p, 0.9)) { if (s < a - 0.65) break; if (s < a) elan = Math.pow(Math.sin(Math.PI / 2 * (s - a + 0.65) / 0.65), 2); else if (s < a + 0.35) elan = 1 - doux((s - a) / 0.35); else elan = 0; arc = s >= a && s <= b ? Math.sin(Math.PI * (s - a) / (b - a)) * clamp((b - a) / 2.5, 0.2, 1) : 0; } return { elan, arc }; }
  function coup(p, s) { const P = partie(p), i = rangA(P, s); if (i < 0) return 0; const f = clamp((P.b[i] - P.a[i] - 0.18) * 1.5 + (i && P.a[i] - P.b[i - 1] < 0.1 ? 0 : 0.45), 0, 1), x = (s - P.a[i]) / 0.075; return f * x * Math.exp(1 - x); }
  function hs(p, s) { const P = partie(p), i = rangA(P, s + 0.04), f = (j) => (P.h[clamp(j, 0, P.n - 1)] - P.bas) / Math.max(1, P.haut - P.bas); if (i < 0) return f(0); return f(i - 1) + (f(i) - f(i - 1)) * doux((s + 0.04 - P.a[i]) / 0.10); }
  /* De combien le corps penche, pieds au sol : [de côté (sa droite est négative), en avant, vers le haut], en cases par case de haut. Peu de chose : un traversiste ne bat pas la mesure du corps (Hotteterre, Principes de la flûte, 1707). */
  function penche(q, s, o) {
    const f = coup(q.joue, s), { elan, arc } = phrase(q.joue, s), n = [...q.id].reduce((v, c) => v + c.charCodeAt(0), 0), va = (per, k = 1) => Math.sin(s * 2 * Math.PI / per + n * k), h = o.hs = hs(q.joue, s), t = (1 - (o.salut || 0)) * (s < fin + 1 ? 1 : 0), R = (a, b, c) => [a * t, b * t, c * t]; o.elan = elan; o.arc = arc; o.coup = f;
    if (o.u != null) { const w = (o.u - 0.5) * (o.prete == null ? 1 : o.prete), k = q.quoi === "alto" ? 0.7 : 1; o.va = R(w * 0.040 * k + 0.007 * va(7.1), 0.016 * arc + 0.024 * f - 0.014 * elan, 0.008 * elan); }
    else if (q.quoi === "positif") o.va = R((0.5 - h) * 0.060 + 0.006 * va(6.4), 0.014 * arc + 0.018 * f - 0.010 * elan, 0.007 * elan); else if (q.quoi === "chant" || q.quoi === "choriste") o.va = R(0.015 * va(5.3 + (n % 5) * 0.42), 0.015 * arc - 0.015 * elan + 0.007 * f, 0.015 * elan); else o.va = R(0.013 * va(6.3) + 0.009 * arc * va(9.7, 0.6), 0.016 * arc - 0.018 * elan + 0.010 * f, 0.013 * elan); return o;
  }

  /* du portail du sud à sa place : au sol jusqu'au pied de l'estrade, puis par `par` */
  const aller = (q) => garde(nom + q.id, () => V.suite([...route(), ...q.par, q.p])), pas = 24 / T.length;
  /* Où est ce musicien à la seconde `s` : { x, y, z, dir, f, moving, pose, a (0 à 1 : il passe la porte) } ou null. Les choristes sortent les premiers, ils sont au bord. */
  function musicienA(q, s) {
    const C = aller(q), n = ordre.get(q.id), t0 = ENTREE + n * Math.min(1.35, pas), t1 = DEPART + (n >= nc ? n - nc : T.length - nc + n) * Math.min(1.1, pas); if (s < t0 || s > t1 + C.d / VIT) return null; const va = s < t0 + C.d / VIT, part = s > t1;
    if (!va && !part) return { depuis: s - t0 - C.d / VIT, x: q.p[0], y: q.p[1], z: N.ESTRADE.z + (q.z || 0), dir: q.dir, f: q.f, moving: false, pose: q.assis && salut(s) < 0.02 && !(s > APPLAUDIT[0] + 0.8) ? "assis" : "debout", a: 1 };
    const d = va ? (s - t0) * VIT : (s - t1) * VIT, r = va ? V.sur(C, d) : recule(C, d), bord = va ? d : C.d - d; return { ...r, f: null, z: NIV(r.x, r.y) + (q.z || 0) * clamp(1 - Math.hypot(r.x - q.p[0], r.y - q.p[1]) / 0.7, 0, 1), moving: true, pose: "marche", a: clamp(bord / 1.2, 0, 1) };
  }
  /* Un auditeur. `de` : d'où part l'habitué, [x, y, dir] à la seconde `quitte(i)` ; sans lui, le grand portail. */
  function auditeurA(q, i, s, de) {
    const D = de || PORTE_PUBLIC, t0 = de ? quitte(i) : PORTES + 4 + i * 3.6, c = N.CHAISES[q.siege], la = { x: c.x, y: c.y, dir: 3, siege: q.siege, moving: false, a: 1 }, v = VIT * 0.95, t1 = DEPART + 5 + ((q.siege * 7) % 11) * 1.0;
    if (s > t1) { const S = garde("s" + q.siege, () => V.suite([[c.x, c.y], [c.x + 0.80, c.y], ...V.chemin(c.x + 0.80, c.y, ...PORTE_PUBLIC)])), d = (s - t1) * v; return d > S.d ? null : { ...V.sur(S, d), a: clamp((S.d - d) / 1.2, 0, 1) }; } la.reste = t1 - s; la.depuis = 9; if (de && Math.hypot(de[0] - c.x, de[1] - c.y) < 0.1) return la;
    if (s < t0) return de ? { x: D[0], y: D[1], dir: de[2] == null ? 3 : de[2], moving: false, a: 1 } : null; const C = versSiege("p" + q.id + (de ? "|" + de[0].toFixed(1) + "," + de[1].toFixed(1) : ""), D, q.siege), d = (s - t0) * v; if (d >= C.d) return { ...la, depuis: (d - C.d) / v }; return { ...V.sur(C, d), a: de ? 1 : clamp(d / 1.2, 0, 1) };
  }

  /* ── LE MONTAGE ── 2026-12-26, Guillaume : « les installations musicales doivent pas être là en permanence, seulement de temps en temps ». La troupe monte elle-même son estrade, à l'annonce : quatre d'entre eux vont et viennent du portail du sud, le plancher
     d'abord (quatre panneaux), puis les candélabres, les chaises, les pupitres, les instruments. Après le concert ils remportent tout, deux choses par voyage. Rien n'apparaît tout seul : une chose est là depuis l'instant où quelqu'un l'a posée.
     `choses` : { id, k : quoi, x, y }. `m0`… suit `meubles`, `c0`… les candélabres, `i:viole`… les grands instruments, `p0`… les panneaux, d'ouest en est. */
  const E_ = N.ESTRADE, PAN = 4, choses = [...Array.from({ length: PAN }, (_, i) => ({ id: "p" + i, k: "panneau", x: E_.x + E_.w * (i + 0.5) / PAN, y: 43 })), ...CANDELABRES.map(([x, y], i) => ({ id: "c" + i, k: "candelabre", x, y })), ...M.meubles.map(([k, x, y], i) => ({ id: "m" + i, k, x, y })), ...T.filter((q) => GRANDS.includes(q.quoi)).map((q) => ({ id: "i:" + q.id, k: q.quoi, x: q.p[0], y: q.p[1], de: q }))];
  const PORTEURS = T.filter((q) => !["choriste", "positif"].includes(q.quoi)).slice(0, 4), POSE = 0.9, ORDRE = (k) => (k === "panneau" ? 0 : k === "candelabre" ? 1 : GRANDS.includes(k) ? 3 : 2), VP = VIT * 1.12;
  /* Un voyage : du portail à l'estrade, d'une chose à l'autre, et retour. */
  const voyage = (L) => garde(nom + "v" + L.map((q) => q.id).join(), () => { const S = route(), P = [...S], d = []; for (const q of L) { P.push([Math.min(q.x + 0.5, 54.0), q.y + 0.12]); d.push(V.suite(P).d); } return { ...V.suite([...P, ...[...S].reverse()]), arrets: d }; });
  let PLAN = null; function plan() {
    const vu = N.chantier(); if (PLAN && PLAN.vu === vu) return PLAN; const L = [...choses].sort((a, b) => ORDRE(a.k) - ORDRE(b.k) || a.x - b.x), R = { vu, V: [], pose: {}, ote: {} };
    const sorti = (q) => { const n = ordre.get(q.id); return DEPART + (n >= nc ? n - nc : T.length - nc + n) * Math.min(1.1, pas) + aller(q).d / VIT + 1; }, libre_ = PORTEURS.map((q, i) => ANNONCE + 2 + i * 1.4), tour = (LL, sens, pas_avant = -1e9) => {  let fin_ = 0; LL.forEach((L_, n) => { const p = n % PORTEURS.length, C = voyage(L_), t0 = Math.max(libre_[p], pas_avant - C.arrets[0] / VP); L_.forEach((q, i) => { R[sens > 0 ? "pose" : "ote"][q.id] = t0 + C.arrets[i] / VP + (i + 0.5) * POSE; }); const f = t0 + C.d / VP + L_.length * POSE; R.V.push({ q: PORTEURS[p], C, L: L_, t0, f, sens }); libre_[p] = f + 0.7; fin_ = Math.max(fin_, f); }); return fin_; };
    tour(L.map((q) => [q]), 1); R.monte = Math.max(...libre_) - 0.7; PORTEURS.forEach((q, i) => { libre_[i] = Math.max(DEPART + 13 + i * 1.4, sorti(q)); });      /* il est d'abord sorti avec les autres */ const D = [...L].reverse(), pans = D.filter((q) => q.k === "panneau"), au = D.filter((q) => q.k !== "panneau"), par2 = []; for (let i = 0; i < au.length; i += 2) par2.push(au.slice(i, i + 2)); tour(par2, -1); R.range = tour(pans.map((q) => [q]), -1, Math.max(...au.map((q) => R.ote[q.id])) + 0.6);      /* le plancher en dernier */ return (PLAN = R);
  }
  /* Une chose est-elle là, à cet instant ? */
  const estLa = (id, s) => { const P = plan(); return s >= P.pose[id] && s < P.ote[id]; }, panneaux = (s) => Array.from({ length: PAN }, (_, i) => estLa("p" + i, s)), installe = (s) => s >= ANNONCE && s < plan().range + 1, eclat = (s) => clamp((s - PORTES + 30) / 20, 0, 1) * clamp((DEPART + 16 - s) / 5, 0, 1);      // `eclat` : les bougies, allumées avant les portes, soufflées avant qu'on remporte les candélabres
  /* Ceux qui portent : { q : le musicien, p : où il en est, porte : ce qu'il a dans les bras }. */
  function porteurs(s) {
    const R = [], P = plan(); if (!installe(s)) return R; for (const v of P.V) { if (s < v.t0 || s > v.f) continue; let t = s - v.t0, d = 0, arret = false, faits = 0; for (const a of v.C.arrets) { const u = a / VP + faits * POSE; if (t < u) break; if (t < u + POSE) { d = a; arret = true; break; } faits++; } if (!arret) d = (t - faits * POSE) * VP;
      const r = V.sur(v.C, clamp(d, 0, v.C.d - 1e-6)), ici = r.x > E_.x && r.x < E_.x + E_.w && r.y > E_.y && r.y < E_.y + E_.h, la = ici && panneaux(s)[clamp(Math.floor((r.x - E_.x) / E_.w * PAN), 0, PAN - 1)]; R.push({ q: v.q, p: { ...r, z: la ? E_.z : 0, f: null, moving: !arret, pose: arret ? "debout" : "marche", a: clamp(Math.min(d, v.C.d - d) / 1.2, 0, 1) }, porte: v.L.filter((q) => (v.sens > 0 ? s < P.pose[q.id] : s >= P.ote[q.id])).slice(-1)[0] || null }); } return R;
  }

  /* ── CE QU'ILS FONT ── à l'instant `s` de la musique. Rend ce que le dessin et la vue en 3D lisent tous les deux. */
  const debut = Math.min(...Object.keys(PA.parties).map((p) => partie(p).a[0]));
  const gesteDe = (q, s) => penche(q, q.quoi === "choriste" ? s - q.n * 0.03 : s, geste(q, s));
  function geste(q, s) {
    if (["viole", "alto", "violoncelle", "contrebasse"].includes(q.quoi)) { const a = archet("archet_" + q.joue, s, q.quoi !== "viole"); return { ...a, main: manche(q.joue, s), prete: leve(q.joue, s, 3, 1.1, 7), salut: salut(s), tete: q.id === M.meneur && s > debut - 1.2 && s < debut + 0.6 ? Math.sin(Math.PI * clamp((s - debut + 1.2) / 1.5, 0, 1)) : 0 }; }      // pas de chef : la viole donne le départ d'un signe de tête, un temps avant la première note
    if (q.quoi === "positif") { const v = voix(q.joue, s); return { ...v, prete: leve(q.joue, s, 1.2, 0.7, 4), salut: salut(s) }; }
    if (q.quoi === "chant") { const v = voix(q.joue, s, 0.5); return { ...v, bouche: v.son ? 0.55 + 0.45 * v.h : v.souffle * 0.6, livre: leve(q.joue, s, 1.4, 0.7, 4), salut: salut(s) }; }
    if (q.quoi === "choriste") { const v = voix(q.joue, s, 0.92); return { ...v, bouche: v.son ? (v.depuis < 0.12 ? 0.5 : 0.85) : v.souffle * 0.7, livre: leve(q.joue, s + q.n * 0.035, 1.9, 0.9), salut: salut(s - q.n * 0.06) }; }      // les huit ne lèvent pas leur livre au même dixième de seconde
    const v = voix(q.joue, s); return { ...v, prete: leve(q.joue, s, 1.6, 0.7, 5), doigts: v.son ? v.i : -1, salut: salut(s) };
  }
  const momentA = (s) => (s < PORTES ? "avant" : s < 0 ? "portes" : s < APPLAUDIT[0] ? "musique" : s < DEPART ? "bravo" : s < FINI ? "depart" : "apres");
  return (SOIREES[nom] = { ...M, nom, fin, debut, APPLAUDIT, DEPART, FINI, applaudit, salut, partie, voix, phrases, leve, archet, manche, musicienA, auditeurA, gesteDe, momentA, choses, estLa, poseA: (id) => plan().pose[id], oteA: (id) => plan().ote[id], panneaux, installe, eclat, porteurs, get monte() { return plan().monte; }, get range() { return plan().range; } });
}
/* L'instant où l'habitué numéro `i` laisse ce qu'il faisait. */
export const quitte = (i) => PORTES + 6 + i * 3;
/* La soirée de ce jour, ou de la prochaine fois : les morceaux alternent. */
export const soireeDu = (jour) => { const j = (jour | 0) + dansJours(jour | 0), n = Math.floor((j - DECALE) / TOUS_LES), k = PROGRAMME.length; return soireeDe(PROGRAMME[((n % k) + k) % k]); };
/* Où en est la soirée : null (pas de concert aujourd'hui), "avant" (l'église vit sa vie ; l'estrade se monte à l'annonce), "portes", "musique", "bravo", "depart", "apres". */
export const moment = (jour, min) => (jourDeConcert(jour) ? soireeDu(jour).momentA(seconde(min)) : null);
