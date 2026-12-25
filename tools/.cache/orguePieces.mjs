/* =============================================================================
   orguePieces.js — LE CAHIER DE L'ORGANISTE (2026-12-25) : les pièces livrées avec le jeu, toutes du domaine public.
   ⚠️ RECOPIÉES DE MÉMOIRE, dans la petite écriture de `orguePartition.js` ; le banc vérifie que chaque mesure est pleine et que tout tient dans
   l'étendue de l'orgue, pas qu'une note est la bonne : c'est à Guillaume de les relire. Les siennes s'ajoutent en fichiers (MIDI, MusicXML).
   Rien n'est annoncé « complet » qui ne le soit pas (`note`).
   2026-12-25, plus tard — LA LISTE DE GUILLAUME (BWV 578, 577, 525, 526, puis 849) : gravée, elle, d'après une source (`orguePiecesBach.js`, en-tête), et dépliée au
   premier regard seulement (15 200 notes). LA MARSEILLAISE : l'air est celui d'aujourd'hui, vérifié mesure par mesure sur un fichier CC0 de Wikimedia
   Commons (« Allons, enfants de la patrie », P. Gerloff) ; l'harmonie et la mise à l'orgue sont écrites ici, pour le grand jeu et les deux pieds.
   ========================================================================== */
import { piece, PPQ } from "./orguePartition.mjs";
import { BACH } from "./orguePiecesBach.mjs";
const DEUX = [{ nom: "md", plan: 1 }, { nom: "mg", plan: 1 }], PLENUM = [...DEUX, { nom: "ped", plan: 3 }], TROIS = [{ nom: "md", plan: 1 }, { nom: "mg", plan: 0 }, { nom: "ped", plan: 3 }];

/* ── J.-S. BACH, Prélude en ut majeur (Clavier bien tempéré, I) : trente-cinq mesures d'accords brisés. Chaque accord, de bas en haut. */
const UT = ["c4 e4 g4 c5 e5", "c4 d4 a4 d5 f5", "b3 d4 g4 d5 f5", "c4 e4 g4 c5 e5", "c4 e4 a4 e5 a5", "c4 d4 f#4 a4 d5", "b3 d4 g4 d5 g5", "b3 c4 e4 g4 c5", "a3 c4 e4 g4 c5", "d3 a3 d4 f#4 c5", "g3 b3 d4 g4 b4", "g3 bb3 e4 g4 c#5",
  "f3 a3 d4 a4 d5", "f3 ab3 d4 f4 b4", "e3 g3 c4 g4 c5", "e3 f3 a3 c4 f4", "d3 f3 a3 c4 f4", "g2 d3 g3 b3 f4", "c3 e3 g3 c4 e4", "c3 g3 bb3 c4 e4", "f2 f3 a3 c4 e4", "f#2 c3 a3 c4 eb4", "ab2 f3 b3 c4 d4", "g2 f3 g3 b3 d4", "g2 e3 g3 c4 e4", "g2 d3 g3 c4 f4",
  "g2 d3 g3 b3 f4", "g2 eb3 a3 c4 f#4", "g2 e3 g3 c4 g4", "g2 d3 g3 c4 f4", "g2 d3 g3 b3 f4", "c2 c3 g3 bb3 e4"].map((s) => s.split(" "));
const utD = UT.map(([, , c, d, e]) => { const q = `r:8 ${c}:16 ${d} ${e} ${c} ${d} ${e}`; return `${q} ${q} |`; }).join(" ") + " r:8 f3:16 a3 c4 f4 c4 a3 c4 a3 f3 a3 f3 d3 f3 d3 | r:8 g4:16 b4 d5 f5 d5 b4 d5 b4 g4 b4 d4 f4 e4 d4 | <e4 g4 c5>:1 |";
const utB = UT.map(([a]) => `${a}:2 ${a} |`).join(" ") + " c2:1 | c2:1 | c2:1 |", utT = UT.map(([, b]) => `r:16 ${b}:8. ~ ${b}:4 r:16 ${b}:8. ~ ${b}:4 |`).join(" ") + " r:16 c3:8. ~ c3:2. | r:16 b2:8. ~ b2:2. | c3:1 |";

/* Une pièce qu'on ne déplie qu'en l'ouvrant : le cahier n'a besoin que de son titre et de sa durée. */
function pliee(o) {
  const P = { id: o.id, titre: o.titre, en: o.en, auteur: o.auteur, cat: o.cat, note: "", reg: o.reg, levee: o.levee || 0, ecrit: !!o.ecrit, ppq: PPQ, tempos: [[0, o.tempo]], mesures: [[0, ...o.mesure]], tons: [[0, o.ton]], parties: ["plein", "fugue", "clair"].includes(o.reg) ? PLENUM : TROIS, fin: o.fin * PPQ }; let N = null;
  const ouvre = () => { if (!N) N = piece({ ...o, parties: P.parties }); return N; }; Object.defineProperty(P, "notes", { enumerable: true, get: () => ouvre().notes }); Object.defineProperty(P, "err", { get: () => ouvre().err }); return P;
}

/* ── LA MARSEILLAISE, un couplet et le refrain. Portées : l'air, ce que la main droite tient dessous, la main gauche, la pédale. ⚠️ Deux voix d'un même clavier ne se
   partagent jamais une touche : la première qui la lâche ferait taire l'autre. */
const MARS = {
  air: "g4:4 g a a | d5:4. b4:8 g:8. g:16 b:8. g:16 | e:4 c5:2 a4:8. f#:16 | g:2. g:8. a:16 | b:4 b b c5:8. b4:16 | b:4 a:2 a:8. b:16 | c5:4 c c d:8. c:16 | b4:2. d5:8. d:16 | d:4 b4:8. g:16 d5:4 b4:8. g:16 | d:2 ~ d:8. d:16 d:8. f#:16 | a:2 c5:4 a4:8. f#:16 | a:4 g f:2 | e:4 g:8. g:16 g:4 f#:8. g:16 | a:2 ~ a:4. a:8 | bb:4. bb:8 bb bb c5 d | a4:2. bb:8. a:16 | g:4. g:8 g bb a g | g:2 f#:4. ~ f#:16 d5:16 | "
    + "d5:2 ~ d:8 d b4:8. g:16 | a:2 ~ a:4 ~ a:8. d5:16 | d:2 ~ d:8 d b4:8. g:16 | a:2. d:4 | g:2. a:4 | b:1 | c5:2 d:4 e | a4:2. e5:4 | d:2 ~ d:8. b4:16 c5:8. a4:16 | g:2. r:4 | <d5 g>:1 |",
  dessous: "d4:4 d d d | g g d d | c e:2 d:4 | d:2. d:4 | g g g f# | g f#:2 f#:4 | <f# a> <f# a> <f# a> <f# a> | g:2. <g b>:4 | r:1 | r | f#:2 f#:4 d | d d d:2 | c:4 <c e> <c# e> d | <d f#>:2. r:4 | <d g>:2 <d g>:4 <d g> | <d f#>:2. <d g>:4 | eb:2 eb:4 eb | d:2 d:4. r:8 | "
    + "<g4 b>:2 <g b>:4 d | <d f#>:4 <d f#>:8. <d f#>:16 <d f#>:4 <d f#> | <g b>:2 <g b>:4 d | <d f#>:4 <d f#>:8. <d f#>:16 <d f#>:4 r | d:2. d:4 | <d g>:1 | <e g>:2 <d g>:4 <g c5> | <c4 e>:2. <a c5>:4 | <d4 g>:2. <d f#>:4 | <b3 d4>:2. r:4 | <g4 b>:1 |",
  gauche: "<g3 b>:4 <g b> <f# c4> <f#3 c4> | <b3 d4> <b3 d4> <g3 b> <g b> | <e g> <a c4>:2 <f#3 c4>:4 | <g3 b>:2. <g b>:4 | <b d4> <b3 d4> <b3 d4> <a3 d4> | <b3 d4> <a3 d4>:2 <a3 d4>:4 | <a3 d4> <a3 d4> <a3 d4> <a3 d4> | <g3 d4>:2. <b3 d4>:4 | d4:4 b3:8. g:16 d4:4 b3:8. g:16 | <f# a>:2. <f# a>:4 | <a d4>:2 <a3 d4>:4 <a3 c4> | <f#3 c4> <g3 b> <g b>:2 | <e g>:4 <e g> <e a> <f# a> | <f# a>:2. r:4 | <g bb>:2 <g bb>:4 <g bb> | <a c4>:2. <g3 bb>:4 | <g bb>:2 <g c4>:4 <a3 c4> | <g3 bb>:2 <a c4>:4. r:8 | "
    + "<g3 b d4>:2 <g3 b d4>:4 <g3 b> | <f# a>:4 <f# a>:8. <f# a>:16 <f# a>:4 <f# a> | <g b d4>:2 <g3 b d4>:4 <g3 b> | <f# a>:4 <f# a>:8. <f# a>:16 <f# a>:4 <f# c4> | <g3 b>:2. <a c4>:4 | <g3 b>:1 | <g c4>:2 <g3 b>:4 <g c4> | <e3 a>:2. <a c4>:4 | <g3 b>:2. <a c4>:4 | <d3 g>:2. r:4 | <d g b d4>:1 |",
  pieds: "g2:4 b d3 f#2 | g b g d3 | c3 a2:2 d3:4 | g2 d g:2 | g:4 b d3 d2 | g d3 a2 d | d3 f#2 a d3 | g2 d g r | g:2 g | d3:4 a2 d:2 | d d3:4 d2 | d3 g2 b:2 | c3:4 c c# d | d a2 d:2 | g g:4 bb | d3:2. g2:4 | eb3:2 c:4 c | d:2 d2:4. r:8 | "
    + "g2:4 b d3 g2 | d3 a2 d a | g b d3 g2 | d3 a2 f# d3 | g2 b d3 f#2 | g d b g | c3 e b2 c3 | a2 e a c3 | d:2. d2:4 | <g d3>:2. r:4 | <g2 g3>:1 |",
};
/* ⚠️ Aucun `id` d'ici ne commence par « m » : c'est la marque des partitions apportées par le joueur (`orgueJeu.ajouter`), qu'on peut retirer du cahier. */
export const PIECES = [
  piece({ id: "bwv846", titre: "Prélude en ut majeur", en: "Prelude in C major", auteur: "J.-S. Bach", cat: "BWV 846", reg: "fonds", mesure: [4, 4], ton: 0, tempos: [[0, 66], [128, 60], [136, 46]], parties: DEUX, voix: [[0, 0, utD], [1, 1, utB], [1, 0, utT]] }),
  piece({ id: "bwv582", titre: "Passacaille en ut mineur", en: "Passacaglia in C minor", auteur: "J.-S. Bach", cat: "BWV 582", note: "theme", reg: "organo", mesure: [3, 4], levee: 1, ton: -3, tempo: 76, parties: TROIS, voix: [[2, 0, "c3:4"], [2, 0, "g3:2 eb3:4 | f3:2 g3:4 | ab3:2 f3:4 | g3:2 d3:4 | eb3:2 b2:4 | c3:2 f2:4 | g2:2. | c2:2. |", 1]] }),
  piece({ id: "bwv565", titre: "Toccata en ré mineur", en: "Toccata in D minor", auteur: "J.-S. Bach", cat: "BWV 565", note: "incipit", reg: "organo", mesure: [4, 4], ton: -1, tempos: [[0, 44], [8, 40]], parties: TROIS,
    voix: [[0, 0, "a5:32 g5 a5:4 ~ a5:16 r:8 g5:32 f5 e5 d5 c#5:16. ~ c#5:32 d5:8 r:8 | r:16 r:32 a4:32 g4 a4:8 ~ a4:16 r:16 r:32 e4:16 f4 c#4 d4:4 r:8 | r:1 | r:1 | <f#4 a4 d5>:1 |"], [1, 0, "a4:32 g4 a4:4 ~ a4:16 r:8 g4:32 f4 e4 d4 c#4:16. ~ c#4:32 d4:8 r:8 | r:16 r:32 a3:32 g3 a3:8 ~ a3:16 r:16 r:32 e3:16 f3 c#3 d3:4 r:8 | a3:32 g3 a3:4 ~ a3:16 r:8 g3:32 f3 e3 d3 c#3:16. ~ c#3:32 d3:8 r:8 | r:1 | <a3 d4>:1 |"],
      [1, 1, "r:1 | r:1 | r:1 | r:4 c#3:2. ~ | d3:1 |"], [1, 2, "r:1 | r:1 | r:1 | r:4 r:8 e3:2 ~ e3:8 | r:1 |"], [1, 3, "r:1 | r:1 | r:1 | r:2 g3:2 | f#3:1 |"], [0, 1, "r:1 | r:1 | r:1 | r:2 r:8 bb3:4. ~ | r:1 |"], [0, 2, "r:1 | r:1 | r:1 | r:2. c#4:4 | r:1 |"], [0, 3, "r:1 | r:1 | r:1 | r:2. r:8 e4:8 | r:1 |"], [2, 0, "r:1 | r:1 | r:1 | d2:1 ~ | d2:1 |"]] }),
  piece({ id: "canon", titre: "Canon en ré", en: "Canon in D", auteur: "J. Pachelbel", cat: "P. 37", note: "debut", reg: "trio", mesure: [4, 4], ton: 2, tempo: 60, parties: TROIS,
    voix: [[0, 0, "r:1 | r:1 | f#5:4 e5 d5 c#5 | b4 a4 b4 c#5 | d5 c#5 b4 a4 | g4 f#4 g4 e4 | d5:8 f#5 a5 g5 f#5 d5 f#5 e5 | d5 b4 d5 a5 g5 b5 a5 g5 | f#5:4 r:4 r:2 | r:1 | <f#4 a4 d5>:1 |"], [0, 1, "r:1 | r:1 | r:1 | r:1 | f#4:4 e4 d4 c#4 | b3 a3 b3 c#4 | d4 c#4 b3 a3 | g3 f#3 g3 e3 | d4:8 f#4 a4 g4 f#4 d4 f#4 e4 | d4 b3 d4 a4 g4 b4 a4 g4 | r:1 |"],
      [1, 0, "r:1 | r:1 | r:1 | r:1 | r:1 | r:1 | f#4:4 e4 d4 c#4 | b3 a3 b3 c#4 | d4 c#4 b3 a3 | g3 f#3 g3 e3 | <a3 d3>:1 |"], [2, 0, "d3:4 a2 b2 f#2 | g2 d2 g2 a2 | ".repeat(5) + "d2:1 |"]] }),
  piece({ id: "anh114", titre: "Menuet en sol majeur", en: "Minuet in G major", auteur: "C. Petzold", cat: "BWV Anh. 114", reg: "trio", mesure: [3, 4], ton: 1, tempo: 116, parties: DEUX,
    voix: [[0, 0, "d5:4 g4:8 a4 b4 c5 | d5:4 g4 g4 | e5:4 c5:8 d5 e5 f#5 | g5:4 g4 g4 | c5:4 d5:8 c5 b4 a4 | b4:4 c5:8 b4 a4 g4 | f#4:4 g4:8 a4 b4 g4 | a4:2. | d5:4 g4:8 a4 b4 c5 | d5:4 g4 g4 | e5:4 c5:8 d5 e5 f#5 | g5:4 g4 g4 | c5:4 d5:8 c5 b4 a4 | b4:4 c5:8 b4 a4 g4 | a4:4 b4:8 a4 g4 f#4 | g4:2. | b5:4 g5:8 a5 b5 g5 | a5:4 d5:8 e5 f#5 d5 | g5:4 e5:8 f#5 g5 d5 | c#5:4 b4:8 c#5 a4:4 | a4:8 b4 c#5 d5 e5 f#5 | g5:4 f#5 e5 | f#5 a4 c#5 | d5:2. | d5:4 g4:8 f#4 g4:4 | e5:4 g4:8 f#4 g4:4 | d5 c5 b4 | a4:8 g4 f#4 g4 a4:4 | d4:8 e4 f#4 g4 a4 b4 | c5:4 b4 a4 | b4:8 d5 g4:4 f#4 | g4:2. |"],
      [1, 0, "<g3 b3 d4>:2 a3:4 | b3:2. | c4 | b3 | a3 | g3 | d4:4 b3 g3 | d4 d3:8 c4 b3 a3 | b3:2 a3:4 | g3 b3 g3 | c4:2. | b3:4 c4:8 b3 a3 g3 | a3:2 f#3:4 | g3:2 b3:4 | c4 d4 d3 | g3:2 g2:4 | g3:2. | f#3 | e3:4 g3 e3 | a3:2 a2:4 | a3:2. | b3:4 d4 c#4 | d4 f#3 a3 | d4 d3 c4 | r b3 b3 | r c4 c4 | b3 a3 g3 | d4:2 r:4 | d3:2 f#3:4 | e3 g3 f#3 | g3 b2 d3 | g3 d3 g2 |"]] }),
  piece({ id: "rouget", titre: "La Marseillaise", en: "La Marseillaise", auteur: "C.-J. Rouget de Lisle", cat: "1792", reg: "grand", mesure: [4, 4], levee: 1.25, ton: 1, tempos: [[0, 104], [105.25, 88], [108.25, 72], [113.25, 58]], parties: PLENUM,
    voix: [[0, 0, "d4:16 d:8. d:16"], [1, 0, "d3:16 d:8. d:16"], [0, 0, MARS.air, 1.25], [0, 1, MARS.dessous, 1.25], [1, 0, MARS.gauche, 1.25], [2, 0, MARS.pieds, 1.25]] }),
  ...BACH.map(pliee),
];
export const pieceDe = (id) => PIECES.find((p) => p.id === id) || null;
