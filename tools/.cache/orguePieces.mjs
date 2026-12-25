/* =============================================================================
   orguePieces.js — LE CAHIER DE L'ORGANISTE (2026-12-25) : les pièces livrées avec le jeu, toutes du domaine public.
   ⚠️ RECOPIÉES DE MÉMOIRE, dans la petite écriture de `orguePartition.js` ; le banc vérifie que chaque mesure est pleine et que tout tient dans
   l'étendue de l'orgue, pas qu'une note est la bonne : c'est à Guillaume de les relire. Les siennes s'ajoutent en fichiers (MIDI, MusicXML).
   Rien n'est annoncé « complet » qui ne le soit pas (`note`).
   ========================================================================== */
import { piece } from "./orguePartition.mjs";
const DEUX = [{ nom: "md", plan: 1 }, { nom: "mg", plan: 1 }], TROIS = [{ nom: "md", plan: 1 }, { nom: "mg", plan: 0 }, { nom: "ped", plan: 3 }];

/* ── J.-S. BACH, Prélude en ut majeur (Clavier bien tempéré, I) : trente-cinq mesures d'accords brisés. Chaque accord, de bas en haut. */
const UT = ["c4 e4 g4 c5 e5", "c4 d4 a4 d5 f5", "b3 d4 g4 d5 f5", "c4 e4 g4 c5 e5", "c4 e4 a4 e5 a5", "c4 d4 f#4 a4 d5", "b3 d4 g4 d5 g5", "b3 c4 e4 g4 c5", "a3 c4 e4 g4 c5", "d3 a3 d4 f#4 c5", "g3 b3 d4 g4 b4", "g3 bb3 e4 g4 c#5",
  "f3 a3 d4 a4 d5", "f3 ab3 d4 f4 b4", "e3 g3 c4 g4 c5", "e3 f3 a3 c4 f4", "d3 f3 a3 c4 f4", "g2 d3 g3 b3 f4", "c3 e3 g3 c4 e4", "c3 g3 bb3 c4 e4", "f2 f3 a3 c4 e4", "f#2 c3 a3 c4 eb4", "ab2 f3 b3 c4 d4", "g2 f3 g3 b3 d4", "g2 e3 g3 c4 e4", "g2 d3 g3 c4 f4",
  "g2 d3 g3 b3 f4", "g2 eb3 a3 c4 f#4", "g2 e3 g3 c4 g4", "g2 d3 g3 c4 f4", "g2 d3 g3 b3 f4", "c2 c3 g3 bb3 e4"].map((s) => s.split(" "));
const utD = UT.map(([, , c, d, e]) => { const q = `r:8 ${c}:16 ${d} ${e} ${c} ${d} ${e}`; return `${q} ${q} |`; }).join(" ") + " r:8 f3:16 a3 c4 f4 c4 a3 c4 a3 f3 a3 f3 d3 f3 d3 | r:8 g4:16 b4 d5 f5 d5 b4 d5 b4 g4 b4 d4 f4 e4 d4 | <e4 g4 c5>:1 |";
const utB = UT.map(([a]) => `${a}:2 ${a} |`).join(" ") + " c2:1 | c2:1 | c2:1 |", utT = UT.map(([, b]) => `r:16 ${b}:8. ~ ${b}:4 r:16 ${b}:8. ~ ${b}:4 |`).join(" ") + " r:16 c3:8. ~ c3:2. | r:16 b2:8. ~ b2:2. | c3:1 |";

export const PIECES = [
  piece({ id: "bwv846", titre: "Prélude en ut majeur", auteur: "J.-S. Bach", cat: "BWV 846", reg: "fonds", mesure: [4, 4], ton: 0, tempos: [[0, 66], [128, 60], [136, 46]], parties: DEUX, voix: [[0, 0, utD], [1, 1, utB], [1, 0, utT]] }),
  piece({ id: "bwv582", titre: "Passacaille en ut mineur", auteur: "J.-S. Bach", cat: "BWV 582", note: "theme", reg: "organo", mesure: [3, 4], levee: 1, ton: -3, tempo: 76, parties: TROIS, voix: [[2, 0, "c3:4"], [2, 0, "g3:2 eb3:4 | f3:2 g3:4 | ab3:2 f3:4 | g3:2 d3:4 | eb3:2 b2:4 | c3:2 f2:4 | g2:2. | c2:2. |", 1]] }),
  piece({ id: "bwv565", titre: "Toccata en ré mineur", auteur: "J.-S. Bach", cat: "BWV 565", note: "incipit", reg: "organo", mesure: [4, 4], ton: -1, tempos: [[0, 44], [8, 40]], parties: TROIS,
    voix: [[0, 0, "a5:32 g5 a5:4 ~ a5:16 r:8 g5:32 f5 e5 d5 c#5:16. ~ c#5:32 d5:8 r:8 | r:16 r:32 a4:32 g4 a4:8 ~ a4:16 r:16 r:32 e4:16 f4 c#4 d4:4 r:8 | r:1 | r:1 | <f#4 a4 d5>:1 |"], [1, 0, "a4:32 g4 a4:4 ~ a4:16 r:8 g4:32 f4 e4 d4 c#4:16. ~ c#4:32 d4:8 r:8 | r:16 r:32 a3:32 g3 a3:8 ~ a3:16 r:16 r:32 e3:16 f3 c#3 d3:4 r:8 | a3:32 g3 a3:4 ~ a3:16 r:8 g3:32 f3 e3 d3 c#3:16. ~ c#3:32 d3:8 r:8 | r:1 | <a3 d4>:1 |"],
      [1, 1, "r:1 | r:1 | r:1 | r:4 c#3:2. ~ | d3:1 |"], [1, 2, "r:1 | r:1 | r:1 | r:4 r:8 e3:2 ~ e3:8 | r:1 |"], [1, 3, "r:1 | r:1 | r:1 | r:2 g3:2 | f#3:1 |"], [0, 1, "r:1 | r:1 | r:1 | r:2 r:8 bb3:4. ~ | r:1 |"], [0, 2, "r:1 | r:1 | r:1 | r:2. c#4:4 | r:1 |"], [0, 3, "r:1 | r:1 | r:1 | r:2. r:8 e4:8 | r:1 |"], [2, 0, "r:1 | r:1 | r:1 | d2:1 ~ | d2:1 |"]] }),
  piece({ id: "canon", titre: "Canon en ré", auteur: "J. Pachelbel", cat: "P. 37", note: "debut", reg: "cornet", mesure: [4, 4], ton: 2, tempo: 60, parties: TROIS,
    voix: [[0, 0, "r:1 | r:1 | f#5:4 e5 d5 c#5 | b4 a4 b4 c#5 | d5 c#5 b4 a4 | g4 f#4 g4 e4 | d5:8 f#5 a5 g5 f#5 d5 f#5 e5 | d5 b4 d5 a5 g5 b5 a5 g5 | f#5:4 r:4 r:2 | r:1 | <f#4 a4 d5>:1 |"], [0, 1, "r:1 | r:1 | r:1 | r:1 | f#4:4 e4 d4 c#4 | b3 a3 b3 c#4 | d4 c#4 b3 a3 | g3 f#3 g3 e3 | d4:8 f#4 a4 g4 f#4 d4 f#4 e4 | d4 b3 d4 a4 g4 b4 a4 g4 | r:1 |"],
      [1, 0, "r:1 | r:1 | r:1 | r:1 | r:1 | r:1 | f#4:4 e4 d4 c#4 | b3 a3 b3 c#4 | d4 c#4 b3 a3 | g3 f#3 g3 e3 | <a3 d3>:1 |"], [2, 0, "d3:4 a2 b2 f#2 | g2 d2 g2 a2 | ".repeat(5) + "d2:1 |"]] }),
  piece({ id: "anh114", titre: "Menuet en sol majeur", auteur: "C. Petzold", cat: "BWV Anh. 114", reg: "trio", mesure: [3, 4], ton: 1, tempo: 116, parties: DEUX,
    voix: [[0, 0, "d5:4 g4:8 a4 b4 c5 | d5:4 g4 g4 | e5:4 c5:8 d5 e5 f#5 | g5:4 g4 g4 | c5:4 d5:8 c5 b4 a4 | b4:4 c5:8 b4 a4 g4 | f#4:4 g4:8 a4 b4 g4 | a4:2. | d5:4 g4:8 a4 b4 c5 | d5:4 g4 g4 | e5:4 c5:8 d5 e5 f#5 | g5:4 g4 g4 | c5:4 d5:8 c5 b4 a4 | b4:4 c5:8 b4 a4 g4 | a4:4 b4:8 a4 g4 f#4 | g4:2. | b5:4 g5:8 a5 b5 g5 | a5:4 d5:8 e5 f#5 d5 | g5:4 e5:8 f#5 g5 d5 | c#5:4 b4:8 c#5 a4:4 | a4:8 b4 c#5 d5 e5 f#5 | g5:4 f#5 e5 | f#5 a4 c#5 | d5:2. | d5:4 g4:8 f#4 g4:4 | e5:4 g4:8 f#4 g4:4 | d5 c5 b4 | a4:8 g4 f#4 g4 a4:4 | d4:8 e4 f#4 g4 a4 b4 | c5:4 b4 a4 | b4:8 d5 g4:4 f#4 | g4:2. |"],
      [1, 0, "<g3 b3 d4>:2 a3:4 | b3:2. | c4 | b3 | a3 | g3 | d4:4 b3 g3 | d4 d3:8 c4 b3 a3 | b3:2 a3:4 | g3 b3 g3 | c4:2. | b3:4 c4:8 b3 a3 g3 | a3:2 f#3:4 | g3:2 b3:4 | c4 d4 d3 | g3:2 g2:4 | g3:2. | f#3 | e3:4 g3 e3 | a3:2 a2:4 | a3:2. | b3:4 d4 c#4 | d4 f#3 a3 | d4 d3 c4 | r b3 b3 | r c4 c4 | b3 a3 g3 | d4:2 r:4 | d3:2 f#3:4 | e3 g3 f#3 | g3 b2 d3 | g3 d3 g2 |"]] }),
];
export const pieceDe = (id) => PIECES.find((p) => p.id === id) || null;
