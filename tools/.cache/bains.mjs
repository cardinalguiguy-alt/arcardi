/* =============================================================================
   bains.js — L'INTÉRIEUR DE LA PISCINE MUNICIPALE (2026-12-22), PUR : LE PLAN, L'EAU, LA COURSE, LES PLONGEONS, LE TOBOGGAN, LES BAIGNEURS.
   -----------------------------------------------------------------------------
   La zone « bains » : une grande nef (bassin de cinquante mètres, fosse à plongeon), et au sud, derrière une cloison de verre, les thermes,
   le hall et le lagon. Une case = une case de la ville ; x vers l'est, y vers le sud, `z` la hauteur au-dessus des plages (en cases).
   LE DÉCOR EST UN RENDU (`tools/blender/bains.py`), qui LIT CE PLAN (`node tools/bains-plan.mjs`) : une seule écriture des cotes.
   ⚠️ CE QUI SE DÉDUIT NE CIRCULE PAS : être dans l'eau, à quelle profondeur, dans quelle salle, se lit dans (x, y). Seuls voyagent, dans le
   paquet de position qui part déjà : le maillot (la fin de `look`) et un geste en cours (`ba`, voir `GESTES`).
   ⚠️ LES HABITUÉS SONT DÉDUITS DE L'HEURE RÉELLE : les mêmes chez tous, aucun message.
   CE QUI SE GAGNE ET SE PERD ICI (lot 2) : la forme et la performance (`CORPS`), l'or des maillots qu'on achète, et l'énergie des pierres chaudes, une
   fois par jour, après le tour complet (`PP.reposer`). L'hôte arbitre les trois. L'or des entrées tombe à la caisse commune au tour de jour.
   ⚠️ `V` (la VARIANTE, `variante`) dit ce que les habitants ont choisi : le nom, les couleurs, la nuit, l'entrée. Il n'y a plus qu'UNE piscine, complète.
   ========================================================================== */
import * as ET from "./bainsEtages.mjs";
/* 2026-12-24 (lot 2) — LA GRANDE PISCINE. Guillaume : « agrandissement ×2 de tout ce qui existe déjà sauf sauna, hammam et bain froid ». Ce qui est
   doublé, ce sont les BASSINS et les équipements ; les plages gardent leur largeur : à cinq cases par seconde, et sans courir au bord de l'eau, des
   allées doublées auraient fait vingt secondes de marche entre deux jeux. Une case vaut donc UN MÈTRE dans le grand bassin (elle en valait deux).
   Les plongeoirs sont À DROITE de la fosse et plongent vers l'ouest : on grimpe et on tourne DE PROFIL (sa demande). */
export const W = 94, H = 55, MUR = 7;                                  // `MUR` : la hauteur du mur du nord ; le sol commence à sa rangée
export const BASSIN = { x: 7, y: 12, w: 50, h: 18, prof: 1.1 }, LIGNES = 8;
export const FOSSE = { x: 63, y: 12, w: 17, h: 18, prof: 2.4 };
export const LAGON = [[73, 47, 12.6, 6.0], [61.5, 48.4, 6.8, 4.2]], ILE = [76.6, 46.2, 3.2, 1.7], JACUZZI = [53.4, 41.2, 3.5, 2.5];   // [centre, rayons]
export const FROID = { x: 2.6, y: 45.6, w: 5.4, h: 2.7, prof: 1.0 };
export const PEDILUVE = { x: 29.6, y: 33.3, w: 4.8, h: 1.9, prof: 0.12 };   // on se rince les pieds entre le hall et les bassins
export const CLOISON = { y: 36, h: 2.6, portes: [[7.4, 10.4], [29.0, 35.0], [61.0, 66.0]] };   // la cloison de verre, percée de trois passages
export const REFENDS = [{ x: 17, porte: [43.6, 46.8] }, { x: 47, porte: [45.2, 48.6] }], EP = 0.6;   // les deux murs nord-sud du bas
export const SAUNA = { x: 1.6, y: 38.2, w: 5.4, h: 4.2, porte: [3.4, 5.2] }, HAMMAM = { x: 9.6, y: 38.2, w: 6.2, h: 4.2, porte: [11.8, 13.6] };
export const PORTE = { x0: 30.4, x1: 34.6, y: 54.2 }, ENTREE = { x: 32.5, y: 52.9 };
export const COMPTOIR = { x: 20.6, y: 44.6, w: 8.4, h: 1.3 }, CABINES = { x: 37.6, y: 37.4, w: 8.8, h: 1.5, n: 6 };
export const CASIERS = { x: 38.0, y: 42.2, w: 8.0, h: 0.8, n: 12, haut: 2.0 }, BOUTIQUE = { x: 38.2, y: 48.2, w: 7.4, h: 1.2 };
export const ASCENSEUR = { x: 19.6, y: 36.6, w: 3.4, h: 1.5 };
export const CHAISE = { x: 59.4, y: 20.0, w: 1.2, h: 1.0, z: 2.2 };                         // le maître-nageur, entre les deux bassins
/* Les plongeoirs, vers l'ouest : `y` leur rangée, `ech` l'échelle (au pied de laquelle on appuie, face au nord), `base` où l'on arrive en haut, `bout`
   d'où l'on part, `z` la hauteur, `d` ce que la hauteur vaut aux juges. `large` : la profondeur de la planche. */
export const PLONGEOIRS = [
  { id: 0, nom: "1", y: 28.2, ech: 84.4, base: 83.6, bout: 78.6, z: 0.9, d: 0.2, large: 0.8, souple: 1 },
  { id: 1, nom: "3", y: 24.6, ech: 84.8, base: 84.0, bout: 78.4, z: 2.6, d: 0.6, large: 1.0, souple: 1 },
  { id: 2, nom: "5", y: 20.6, ech: 85.4, base: 84.6, bout: 78.1, z: 4.4, d: 1.0, large: 2.0 },
  { id: 3, nom: "10", y: 15.4, ech: 86.0, base: 85.2, bout: 77.7, z: 7.6, d: 1.2, large: 2.4 },
];
/* Le pied des marches, le départ, l'arrivée dans le lagon. 2026-12-24 (Guillaume : « le début doit s'orienter vers le haut, pour évoquer que le parcours sera long ») 2026-12-30 : on part du TOIT.
   `haut` : la plateforme ; `capsule` : l'axe de l'ascenseur de verre qui y mène ; `basse` : le tube revient par le mur de l'est et rend au lagon. [x, y, hauteur] ; Blender (`tuyau`, tools/blender/bains.py)
   les modèle, le jeu y fait courir l'eau. */
export const TOBO = { x: 80.6, y: 41.3, haut: [87.4, 40.2], capsule: [88.1, 40.2], z: 5.0, sortie: [84.0, 45.2], basse: [[95.4, 43.0, 4.5], [91.8, 43.8, 3.5], [88.2, 44.9, 1.45], [84.7, 45.2, 0.82]] };
export const PANNEAU = { x: 85.62, y: 41.9, w: 5.2, h: 2.75, z: 1.55 };   // sous la plateforme : le plan du parcours (`BA.panneau`)
export const ESTRADE = 0.25;                                            // le caillebotis derrière chaque comptoir : on voit le buste de qui le tient, pas seulement ses cheveux
export const PLOTS = Array.from({ length: LIGNES }, (_, k) => ({ x: BASSIN.x - 0.6, y: BASSIN.y + (k + 0.5) * BASSIN.h / LIGNES, z: 0.55 }));
export const PALMIERS = [[49.0, 53.4, 4.4], [92.0, 53.2, 5.2], [77.2, 45.9, 4.6], [70.0, 38.6, 4.8], [18.6, 53.4, 3.4], [46.0, 53.4, 3.4], [3.0, 9.0, 4.4], [64.6, 9.0, 4.2], [91.6, 9.2, 4.6], [3.0, 34.4, 3.6], [57.6, 34.2, 3.6], [27.2, 38.0, 3.4], [91.8, 48.6, 4.4], [2.2, 53.2, 3.2]];
export const TRANSATS = [[9, 32.9], [12.6, 32.9], [16.2, 32.9], [19.8, 32.9], [23.4, 32.9], [38.4, 32.9], [42, 32.9], [45.6, 32.9], [49.2, 32.9], [66, 32.9], [69.6, 32.9], [73.2, 32.9], [76.8, 32.9], [6.6, 52.4], [10.2, 52.4], [87.6, 51.4], [87.6, 49.4]];
export const BANCS = [[18.3, 48.6], [45.6, 40.0]], FANIONS = [12, 52];                       // les bancs du hall ; les fils de fanions du dos crawlé
export const TABLEAU = { x: 21.0, y: 0.8, w: 18.0, h: 4.6 };                                 // le tableau des records, au mur du nord (en cases d'écran)
export const HORLOGE = { x: 45.2, z: 4.0, r: 1.7 }, SERRE = { x0: 58.2, x1: 62.2 };   // l'horloge ; la porte de verre qui mène à la serre
/* Les baies du mur du nord, coin gauche : la même liste pour le rendu Blender et pour ce que le jeu peint derrière la vitre. */
export const BAIE = { w: 3.9, bas: 1.5, haut: 4.5, arc: 1.2, pas: 4.8 }, BAIES = Array.from({ length: 19 }, (_, k) => 1.7 + BAIE.pas * k).filter((x) => x < W - BAIE.w - 0.8 && !(x + BAIE.w > TABLEAU.x - 0.4 && x < TABLEAU.x + TABLEAU.w + 0.4) && Math.abs(x + BAIE.w / 2 - HORLOGE.x) > BAIE.w / 2 + HORLOGE.r - 0.1 && !(x + BAIE.w > SERRE.x0 - 0.3 && x < SERRE.x1 + 0.3));
/* La scène de la gym dans l'eau, au bord du petit lagon : l'animateur y danse face au sud, on le suit depuis l'eau. */
export const SCENE = { x: 59.6, y: 42.0, w: 3.8, h: 1.5, z: 0.35 };

/* Où l'on s'assoit : `t` "banc", "eau" (dans le bain bouillonnant) ou "transat" ; `z` la hauteur de l'assise. Le numéro voyage. */
export const SIEGES = [
  { t: "eau", x: 51.4, y: 41.9, dir: 0 }, { t: "eau", x: 53.4, y: 42.7, dir: 0 }, { t: "eau", x: 55.4, y: 41.9, dir: 2 }, { t: "eau", x: 53.4, y: 40.0, dir: 0 },
  { t: "banc", x: 2.9, y: 39.45, z: 0.38, dir: 0 }, { t: "banc", x: 4.5, y: 39.45, z: 0.38, dir: 0 }, { t: "banc", x: 11.3, y: 39.15, z: 0.5, dir: 0 }, { t: "banc", x: 14.1, y: 39.15, z: 0.5, dir: 0 },
  ...BANCS.flatMap(([x, y], k) => [0.7, 1.7].map((d) => ({ t: "banc", x: x + 0.42, y: y + d, z: 0.44, dir: k ? 2 : 3 }))),
  ...TRANSATS.map(([x, y]) => ({ t: "transat", x: x + 0.75, y: y - 0.42, z: 0, dir: 0 })),
];
/* ── CE QUE LES HABITANTS EN ONT FAIT (`piscineProjet.js`) ─────
   Lot 2 : une seule piscine, tout y est (le podium, le seau, les pierres chaudes). `nuit` : ouverte la nuit ; `nom`, `pal` : ce qu'ils ont choisi. */
export const TOUT = { nuit: true, pal: "", nom: "", prix: 0 };
export function variante(e) { return !e || !e.ouverte ? TOUT : { nuit: e.nuit !== false, pal: e.pal || "", nom: e.nom || "", prix: e.prix | 0 }; }
export const PODIUM = { x: 43.4, y: 7.7, w: 3.74, h: 1.35, colonnes: [[42.7, 8.3], [47.85, 8.3]] };
export const PORTIQUE = { poteaux: [[65.4, 45.4], [70.2, 45.4]], z: 5.6 };
export const PIERRES = { dalles: [[9.8, 49.0, 2.4, 1.2], [13.0, 49.0, 2.4, 1.2]], lanternes: [[9.4, 48.5], [12.6, 48.45], [15.75, 48.75], [12.6, 50.6]] };
/* ⚠️ À LA SUITE, jamais au milieu : le numéro d'un siège VOYAGE (`ba`). `py` : d'où l'on s'en approche. */
const NB_SIEGES = SIEGES.length;
SIEGES.push({ t: "podium", x: PODIUM.x + 1.87, y: PODIUM.y + 0.75, z: 1.18, dir: 0 }, { t: "podium", x: PODIUM.x + 0.62, y: PODIUM.y + 0.75, z: 0.86, dir: 0 }, { t: "podium", x: PODIUM.x + 3.12, y: PODIUM.y + 0.75, z: 0.62, dir: 0 },
  ...PIERRES.dalles.map(([x, y]) => ({ t: "pierre", x: x + 1.1, y: y - 0.03, py: y + 1.0, z: 0.5, dir: 0 })));
/* 2026-12-24 — les sièges de l'étage, du toit et de la serre, à la suite encore. */
export const SIEGE2 = SIEGES.length; SIEGES.push(...ET.SIEGES2);
/* Le n-ième siège d'une sorte : les habitués s'assoient par nom, jamais par un numéro écrit à la main (il bougeait à chaque banc ajouté). */
export const siege = (t, n) => { let k = -1; return SIEGES.findIndex((s) => s.t === t && ++k === n); };
export const siegePres = (x, y, pris = null) => { let m = -1, d = 1.25; SIEGES.forEach((s, i) => { if (s.t === "podium") return; const q = Math.hypot(s.x - x, ((s.py || s.y) - y) * 0.9); if (q < d && !(pris && pris.has(i))) { d = q; m = i; } }); return m; };
/* La marche du podium pour un rang (1 à 3) au tableau du cent mètres ; `podiumPres` : assez près pour y monter. */
export const marchePodium = (rang) => NB_SIEGES + rang - 1;
export const podiumPres = (x, y) => x > PODIUM.x - 0.3 && x < PODIUM.x + PODIUM.w + 0.3 && y > PODIUM.y && y < PODIUM.y + PODIUM.h + 1.4;

/* ── LE SEAU ──────────────────────────────────────────────────────────────
   Quarante-huit secondes RÉELLES : le même chez tous, sans message. Il se remplit, il tremble, il bascule, il se relève. `im` : l'image (0 droit,
   6 renversé) ; `verse` : 0 à 1, ce qui tombe encore. */
export const SEAU = { T: 48, plein: 40, bascule: 43, fini: 46.2, x: 67.8, y: 47.2, rx: 2.7, ry: 1.5, axe: 45.4 };
export function seauA(s) {
  const u = ((s % SEAU.T) + SEAU.T) % SEAU.T; if (u < SEAU.bascule) return { u, im: 0, verse: 0, tremble: u < SEAU.plein ? 0 : (u - SEAU.plein) / (SEAU.bascule - SEAU.plein), remplit: true };
  const k = (u - SEAU.bascule) / 0.9; if (u < SEAU.fini) return { u, im: Math.min(6, Math.floor(k * k * 7)), verse: k < 0.72 ? 0 : Math.min(1, (SEAU.fini - u) / 1.1), tremble: 0, remplit: false };
  const v = (u - SEAU.fini) / (SEAU.T - SEAU.fini); return { u, im: Math.max(0, Math.round(6 * (1 - v) * (1 - v))), verse: 0, tremble: 0, remplit: true };
}
export const sousLeSeau = (x, y) => ((x - SEAU.x) / SEAU.rx) ** 2 + ((y - SEAU.y) / SEAU.ry) ** 2 < 1;

const dansR = (R, x, y, e = 0) => x >= R.x - e && x < R.x + R.w + e && y >= R.y - e && y < R.y + R.h + e;
const dansE = (E, x, y, k = 1) => ((x - E[0]) / (E[2] * k)) ** 2 + ((y - E[1]) / (E[3] * k)) ** 2 < 1;
/* L'eau sous un pied : { id, prof } ou null. Le pédiluve n'est PAS de l'eau où l'on nage : `pediluve`. */
export function eauA(x, y) {
  if (y > 90) return ET.eauA(x, y);
  if (dansR(BASSIN, x, y)) return { id: "bassin", prof: 1.1 };
  if (dansR(FOSSE, x, y)) return { id: "fosse", prof: 2.4 };
  if (dansR(FROID, x, y)) return { id: "froid", prof: 1.0 };
  if (dansE(JACUZZI, x, y)) return { id: "jacuzzi", prof: 0.7 };
  if (LAGON.some((E) => dansE(E, x, y)) && !dansE(ILE, x, y)) return { id: "lagon", prof: 0.9 };
  return null;
}
/* Les niveaux de la piscine partagent la zone : chacun a son morceau de l'axe `y` (rien à envoyer, l'étage se lit dans la position). */
export const NIVEAUX = [{ id: "rdc", y0: 0, W, H, MUR }, ET.ETAGE, ET.TOIT, ET.JARDIN];
export const niveauA = (y) => { for (let i = NIVEAUX.length - 1; i > 0; i--) if (y >= NIVEAUX[i].y0) return NIVEAUX[i]; return NIVEAUX[0]; };
/* Jusqu'où l'eau monte sur un corps debout (en pixels d'art, sur 24). La plage du lagon descend en pente : on y entre en marchant. */
export const EAUX = { bassin: 13, fosse: 14, lagon: 9.5, froid: 13, jacuzzi: 10, ...ET.EAUX }, PLAGE = { x: 75, y: 51.2, l: 6.5 };
export const surPlage = (x, y) => (y > 90 ? ET.surPlage(x, y) : y > PLAGE.y - 1.6 && Math.abs(x - PLAGE.x) < PLAGE.l);
export function enfonce(x, y) {
  if (y > 90) return ET.enfonce(x, y);
  const e = eauA(x, y); if (!e) return 0; if (e.id !== "lagon" || !surPlage(x, y)) return EAUX[e.id] || 11; let d = 0; for (const E of LAGON) { const q = Math.hypot((x - E[0]) / E[2], (y - E[1]) / E[3]); if (q < 1) d = Math.max(d, (1 - q) * E[3]); }
  const b = Math.min(1, (y - PLAGE.y + 1.6) / 1.6, (PLAGE.l - Math.abs(x - PLAGE.x)) / 1.4); return EAUX.lagon * (1 - b) + b * Math.min(EAUX.lagon, 1 + d * 4.2);
}
export const pediluve = (x, y) => dansR(PEDILUVE, x, y);
export const PROFOND = { bassin: true, fosse: true, pont: true };
/* 2026-12-24 — LE RECUL DE LA CAMÉRA, PAR LIEU (Guillaume : « le niveau de zoom est trop resserré, peut-être l'adapter selon les zones du complexe, pour le rendre plus
   impressionnant »). En cases à voir d'un bord à l'autre : la grande salle se découvre en entier, le sauna reste une petite pièce. On en tire un cran ENTIER, le plus grand
   qui montre au moins ça : à un cran fractionnaire, les pixels du dessin seraient inégaux. Jamais sous 2 (sur un téléphone, on ne se verrait plus). */
export const CADRAGE = { nef: 46, lagon: 44, hall: 34, thermes: 26, sauna: 20, hammam: 20, massages: 26, salon: 34, etoiles: 30, toit: 46, serre: 46, plage: 46, grotte: 24 };
// `lignes` (la gym) : on s'approche tant que ces lignes-là tiennent en hauteur, pour lire les gestes.
export function cranA(w, h, x, y, lignes = 0) { if (lignes) return Math.max(2, Math.min(w >= 2400 ? 5 : 4, Math.floor(Math.min(w / (16 * 24), h / (16 * lignes))))); const c = CADRAGE[salleA(x, y)] || 34; return Math.max(2, Math.min(w >= 2400 ? 4 : 3, Math.floor(Math.min(w / (16 * c), h / (16 * c * 0.50))))); }
export function salleA(x, y) { return y > 90 ? ET.salleA(x, y) : y < CLOISON.y ? "nef" : x < REFENDS[0].x + EP / 2 ? (dansR(SAUNA, x, y) ? "sauna" : dansR(HAMMAM, x, y) ? "hammam" : "thermes") : x < REFENDS[1].x + EP / 2 ? "hall" : "lagon"; }

/* ── LE HALL, SEUL ENDROIT OÙ L'ON EST HABILLÉ (lot 2) ────────────────────
   Guillaume : « impossible d'entrer dans l'espace sans maillot », « au bord du hall, avec un message expliquant que l'accès est refusé pour des raisons
   d'hygiène ». Les trois passages du hall sont des murs pour qui n'est pas en maillot ; `refusPres` : on vient de s'y heurter. */
export const horsHall = (x, y) => y < CLOISON.y + 0.45 || x < REFENDS[0].x + EP + 0.4 || x > REFENDS[1].x - 0.4;
export const refusPres = (x, y) => salleA(x, y) === "hall" && ((y < CLOISON.y + 1.2 && x > CLOISON.portes[1][0] - 0.2 && x < CLOISON.portes[1][1] + 0.2) || (x < REFENDS[0].x + EP + 1.1 && y > REFENDS[0].porte[0] - 0.3 && y < REFENDS[0].porte[1] + 0.3) || (x > REFENDS[1].x - 1.1 && y > REFENDS[1].porte[0] - 0.3 && y < REFENDS[1].porte[1] + 0.3));

/* ── ON NE COURT PAS AU BORD DE L'EAU (lot 2) ─────────────────────────────
   « La course est bloquée aux abords de la piscine » : à moins de `BORD` cases d'un bassin, la touche de course ne fait plus rien (elle sifflait seulement). */
export const BORD = 5.5;
export function distEau(x, y) {
  if (y > 90) return ET.distEau(x, y);
  let d = 99; for (const R of [BASSIN, FOSSE, FROID]) d = Math.min(d, Math.hypot(Math.max(R.x - x, 0, x - R.x - R.w), Math.max(R.y - y, 0, y - R.y - R.h)));
  for (const E of [...LAGON, JACUZZI]) { const q = Math.hypot((x - E[0]) / E[2], (y - E[1]) / E[3]); d = Math.min(d, q <= 1 ? 0 : (q - 1) * Math.min(E[2], E[3])); } return d;
}
export const courseInterdite = (x, y) => distEau(x, y) < BORD;

/* ── LES LIGNES D'EAU (lot 2) ─────────────────────────────────────────────
   Sept cordes de flotteurs, d'ouest en est. On les traverse, en ralentissant : `cordeA` rend la corde qu'on a sur le ventre (ou −1). */
export const CORDES = Array.from({ length: LIGNES - 1 }, (_, k) => BASSIN.y + (k + 1) * BASSIN.h / LIGNES), CORDE = { large: 0.42, frein: 0.30 };
export const cordeA = (x, y) => (x > BASSIN.x && x < BASSIN.x + BASSIN.w ? CORDES.findIndex((c) => Math.abs(c - y) < CORDE.large) : -1);

/* Un point est-il plein ? `x, y` : le pied. Les murs, puis le mobilier ; l'eau n'arrête personne. */
const PLEINS = [
  { x: COMPTOIR.x, y: COMPTOIR.y, w: COMPTOIR.w, h: COMPTOIR.h }, { x: 38.4, y: 46.5, w: 7.0, h: 0.5 },   // le comptoir ; le portant de la boutique
  { x: CABINES.x, y: CABINES.y - 1.4, w: CABINES.w, h: CABINES.h + 1.2 }, CASIERS, BOUTIQUE, { x: ASCENSEUR.x, y: ASCENSEUR.y - 0.8, w: ASCENSEUR.w, h: ASCENSEUR.h + 0.7 }, CHAISE,
  ...PLONGEOIRS.map((p) => ({ x: p.base - 0.9, y: p.y - p.large / 2, w: 2.6, h: p.large })),           // les tours : l'échelle est sur leur face sud
  { x: 85.2, y: 37.2, w: 6.4, h: 4.6 }, { x: 81.0, y: 39.7, w: 4.4, h: 1.0 }, SCENE, ...TRANSATS.map(([x, y]) => ({ x, y: y - 0.45, w: 1.9, h: 0.85 })),
  ...BANCS.map(([x, y]) => ({ x, y, w: 0.8, h: 2.4 })), { x: 1.0, y: 15.0, w: 0.9, h: 3.2 }, { x: 1.0, y: 19.4, w: 0.9, h: 1.7 }, PODIUM,   // les planches, les bouées
  ...PIERRES.dalles.map(([x, y, w, h]) => ({ x, y, w, h })),
];
const RONDS = [...PALMIERS.map(([x, y]) => [x, y, 0.5]), ...PODIUM.colonnes.map(([x, y]) => [x, y, 0.42]), ...PORTIQUE.poteaux.map(([x, y]) => [x, y, 0.36]), ...PIERRES.lanternes.map(([x, y]) => [x, y, 0.30])];
/* `nu` : en maillot. Habillé, les portes du hall sont closes. */
export function plein(x, y, V = TOUT, nu = true) {
  if (y > 90) return !nu || ET.plein(x, y);                           // là-haut, et dans la serre : en maillot seulement
  if (x < 1.15 || x > W - 1.15 || y < MUR + 0.35) return true;
  if (!nu && horsHall(x, y)) return true;
  if (y > PORTE.y - 0.35 && !(x > PORTE.x0 + 0.1 && x < PORTE.x1 - 0.1 && y < PORTE.y + 0.5)) return true;
  if (y > CLOISON.y - 0.35 && y < CLOISON.y + 0.25 && !CLOISON.portes.some(([a, b]) => x > a + 0.25 && x < b - 0.25)) return true;
  if (y > CLOISON.y) for (const r of REFENDS) if (x > r.x - 0.25 && x < r.x + EP + 0.25 && !(y > r.porte[0] + 0.15 && y < r.porte[1] - 0.1)) return true;
  for (const S of [SAUNA, HAMMAM]) if (dansR(S, x, y, 0.2)) {       // des murets : on entre par le sud
    const bord = x < S.x + 0.2 || x > S.x + S.w - 0.2 || y < S.y + 0.9 || y > S.y + S.h - 0.2;
    if (bord && !(y > S.y + S.h - 0.3 && x > S.porte[0] + 0.2 && x < S.porte[1] - 0.2)) return true;
  }
  for (const R of PLEINS) if (dansR(R, x, y, 0.05)) return true;
  for (const [px, py, r] of RONDS) if (Math.hypot(x - px, (y - py) * 1.3) < r) return true;
  return dansE(ILE, x, y, 0.7) || tuyauA(x, y);
}
/* 2026-12-24 — LE BAS DU TOBOGGAN EST PLEIN (capture de Guillaume : on s'y promenait, debout sur le tube). Là où il touche presque le sol, on le contourne ; à l'est, il est assez haut
   pour qu'on passe dessous. Le dessous de la plateforme est fermé par son panneau. */
export function tuyauA(x, y) {
  if (x > 85.2 && x < 91.6 && y > 37.7 && y < 42.0) return true; const P = TOBO.basse; if (x < TOBO.sortie[0] - 0.2 || x > 95) return false;
  for (let i = P.length - 1; i > 0; i--) { const a = P[i], b = P[i - 1]; if (x > b[0]) continue; const u = Math.max(0, (x - a[0]) / (b[0] - a[0])), z = a[2] + (b[2] - a[2]) * u; return z < 2.45 && Math.abs(y - a[1] - (b[1] - a[1]) * u) < 0.95; } return false;
}
/* La hauteur du sol : les plots de départ. */
export const plotPres = (x, y) => PLOTS.findIndex((p) => Math.abs(p.x - x) < 1.1 && Math.abs(p.y - y) < BASSIN.h / LIGNES / 2);
export const plongeoirPres = (x, y) => PLONGEOIRS.find((p) => Math.abs(p.ech - x) < 0.9 && Math.abs(p.y + p.large / 2 + 0.6 - y) < 0.8) || null;
export const toboPres = (x, y) => Math.hypot(TOBO.x - x, TOBO.y - y) < 1.35;
export const cabinePres = (x, y) => x > CABINES.x - 0.3 && x < CABINES.x + CABINES.w + 0.3 && Math.abs(y - CABINES.y - 1.7) < 1.2;
export const casierPres = (x, y) => x > CASIERS.x - 0.4 && x < CASIERS.x + CASIERS.w + 0.4 && y > CASIERS.y + CASIERS.h && y < CASIERS.y + CASIERS.h + 1.7;
export const boutiquePres = (x, y) => x > BOUTIQUE.x - 0.4 && x < BOUTIQUE.x + BOUTIQUE.w + 0.4 && y > BOUTIQUE.y + BOUTIQUE.h && y < BOUTIQUE.y + BOUTIQUE.h + 1.5;
export const ascenseurPres = (x, y) => x > ASCENSEUR.x - 0.2 && x < ASCENSEUR.x + ASCENSEUR.w + 0.2 && y > ASCENSEUR.y + 1.2 && y < ASCENSEUR.y + 3.0;
export const sortiePres = (x, y) => x > PORTE.x0 - 0.3 && x < PORTE.x1 + 0.3 && y > PORTE.y - 1.5 && y < 90;   // `y < 90` : la porte de la serre tombe au même `x`
export const caissePres = (x, y) => x > COMPTOIR.x - 0.4 && x < COMPTOIR.x + COMPTOIR.w + 0.4 && y > COMPTOIR.y + COMPTOIR.h && y < COMPTOIR.y + COMPTOIR.h + 1.5;
/* Où aller, quand on demande son chemin à l'hôtesse : le point qu'une flèche au sol vous montre. */
export const LIEUX = { bassin: [32, 31.4], plongeoirs: [85.4, 23.0], tobo: [80.6, 41.6], lagon: [63.5, 41.0], thermes: [8.6, 44.0], cabines: [42, 39.6], casiers: [42, 43.9], boutique: [42, 50.3], sortie: [32.5, 53.0], ascenseur: [21.3, 38.8], serre: [60.2, 8.9], massages: [21.3, 38.8], etoiles: [21.3, 38.8], toit: [21.3, 38.8] };
/* Par où passer : un parcours en largeur sur les cases, puis on tend le fil (les coudes inutiles tombent). `nu` : en maillot. Rend une liste de points, ou []. */
const PAS_C = [0.25, 0.5, 0.75];
export function cheminVers(x, y, bx, by, nu = true) {
  const n0 = niveauA(y), Y0 = n0.y0, w = n0.W, h = n0.H, lib = new Uint8Array(w * h), prev = new Int32Array(w * h).fill(-1), k = (i, j) => j * w + i; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) lib[k(i, j)] = plein(i + 0.5, Y0 + j + 0.5, TOUT, nu) ? 0 : eauA(i + 0.5, Y0 + j + 0.5) ? 2 : 1;
  const pres = (px, py) => { let m = -1, d = 9; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (lib[k(i, j)]) { const q = Math.hypot(i + 0.5 - px, Y0 + j + 0.5 - py); if (q < d) { d = q; m = k(i, j); } } return m; }, a = pres(x, y), b = pres(bx, by); if (a < 0 || b < 0) return [];
  const F = [a]; prev[a] = a; for (let q = 0; q < F.length && prev[b] < 0; q++) { const c = F[q], i = c % w, j = (c - i) / w; for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const e = k(i + di, j + dj); if (i + di < 0 || i + di >= w || j + dj < 0 || j + dj >= h || prev[e] >= 0 || lib[e] !== 1 && e !== b && lib[c] !== 2) continue; if (!lib[e] || PAS_C.some((u) => plein(i + 0.5 + di * u, Y0 + j + 0.5 + dj * u, TOUT, nu))) continue; prev[e] = c; F.push(e);   /* ⚠️ entre les deux cases aussi, et pas qu'au milieu : la rambarde du pont (0,3 case) passait à côté, le chemin la traversait et l'on restait collé (2026-12-24) */ } }
  if (prev[b] < 0) return []; const P = []; for (let c = b; ; c = prev[c]) { P.push([c % w + 0.5, Y0 + Math.floor(c / w) + 0.5]); if (c === a) break; } P.reverse(); P[0] = [x, y]; P[P.length - 1] = [bx, by];
  const droit = (p, q) => { const d = Math.hypot(q[0] - p[0], q[1] - p[1]), m = Math.ceil(d / 0.15); for (let i = 1; i < m; i++) { const u = i / m, X = p[0] + (q[0] - p[0]) * u, Yy = p[1] + (q[1] - p[1]) * u; if (plein(X, Yy, TOUT, nu) || eauA(X, Yy)) return false; } return true; };
  const R = [P[0]]; for (let i = 0; i < P.length - 1;) { let j = Math.min(P.length - 1, i + 40); while (j > i + 1 && !droit(P[i], P[j])) j--; R.push(P[j]); i = j; } return R;
}
/* Les portes vers les autres niveaux. */
export const serrePres = (x, y) => x > SERRE.x0 + 0.1 && x < SERRE.x1 - 0.1 && y < MUR + 1.9;
/* Le trajet d'un niveau à l'autre, en secondes : `TR` l'ascenseur (les portes s'ouvrent, on entre, elles se ferment, noir, on change d'étage, elles s'ouvrent, on
   sort), `TP` la porte de verre de la serre ; et de part et d'autre de cette porte. */
export const TR = { entre: 0.45, dedans: 1.0, clos: 1.45, noir: 1.55, bascule: 2.25, ouvre: 2.6, sort: 3.0, dehors: 3.6, fin: 3.7 }, TP = { entre: 0, bascule: 0.75, fin: 1.35 };
export const PORTES = { rdc: { avant: [60.2, 8.2], fond: [60.2, 7.55] }, serre: { avant: [34, ET.Y3 + 43.0], fond: [34, ET.Y3 + 44.5] } };
export const ARRETS = { rdc: { seuil: [21.3, 37.95], devant: [21.3, 39.3] }, ...ET.ARRETS };
export const PASSAGES = () => ({ ...ET.PASSAGES2(), W, H, MUR, BASSIN, LIGNES, FOSSE, LAGON, ILE, JACUZZI, FROID, PEDILUVE, CLOISON, REFENDS, EP, SAUNA, HAMMAM, PORTE, COMPTOIR, CABINES, CASIERS, BOUTIQUE, ASCENSEUR, CHAISE, PLONGEOIRS, TOBO, PLOTS, PALMIERS, TRANSATS, BANCS, FANIONS, TABLEAU, HORLOGE, SERRE, BAIE, BAIES, SCENE, PODIUM, PORTIQUE, PIERRES, SEAU });

/* ── LA COURSE ────────────────────────────────────────────────────────────
   Cent mètres : un aller, un virage, un retour. UN SEUL GESTE (E, espace ou le doigt), au rythme du crawl : la main entre dans l'eau, on
   appuie. `phase` avance à la cadence ; juste sur le temps, la vitesse monte ; à contretemps, elle retombe ; ne rien faire, on avance quand
   même. Le virage : un appui dans la dernière case avant le mur donne une vraie poussée. Pas de temps fixe côté réseau : chacun nage chez
   soi et envoie son TEMPS ; l'hôte tient le tableau. */
export const COURSE = { decompte: 3.2, vMin: 1.55, vMax: 3.05, cadence: 1.12, juste: 0.13, bon: 0.24, virage: 1.5, longueur: 24.1 };
/* ⚠️ Lot 2 : le bassin a doublé, PAS la course. `d` et `longueur` restent dans l'unité d'origine (24,1 par longueur) : même durée, mêmes records, même
   trace du recordman. `ECH_C` : les cases du plan par unité de course ; le nageur va deux fois plus vite à l'écran. */
export const ECH_C = (BASSIN.w - 1.0) / COURSE.longueur;
export function departCourse(ligne) { return { ligne, t: -COURSE.decompte, d: 0, v: 0, phase: 0, k: 0.35, longueur: 0, note: null, noteT: -9, coup: -1, virage: 0, fin: 0, coups: 0, justes: 0 }; }
/* Un pas (au pas fixe de l'appelant, ou à `dt`) ; `appui` : la touche vient d'être enfoncée. Rend l'événement : "top", "juste", "bon", "rate", "virage", "mur", "fin" ou null. */
export function pasCourse(c, dt, appui) {
  if (c.fin) return null;
  const avant = c.t; c.t += dt; let ev = null;
  if (c.t < 0) { if (Math.floor(-avant) !== Math.floor(-c.t) && avant < -0.05) ev = "bip"; return ev; }
  if (avant < 0) { ev = "top"; c.v = 3.4; }
  const L = COURSE.longueur, reste = L - (c.d - c.longueur * L);
  const f0 = c.phase; c.phase += dt * COURSE.cadence * (0.86 + 0.28 * c.k);
  const auTemps = Math.abs(c.phase - Math.round(c.phase));
  if (appui) {
    if (reste < COURSE.virage && c.longueur === 0 && !c.virage) { c.virage = 1 - reste / COURSE.virage * 0.6; c.note = "virage"; c.noteT = c.t; ev = "virage"; }
    else { const n = Math.round(c.phase); c.coups++;
      if (n === c.coup) { c.k = Math.max(0, c.k - 0.10); c.note = "rate"; ev = "rate"; }
      else { c.coup = n; if (auTemps < COURSE.juste) { c.k = Math.min(1, c.k + 0.17); c.justes++; c.note = "juste"; ev = "juste"; } else if (auTemps < COURSE.bon) { c.k = Math.min(1, c.k + 0.105); c.note = "bon"; ev = "bon"; } else { c.k = Math.max(0, c.k - 0.14); c.note = "rate"; ev = "rate"; } }
      c.noteT = c.t; }
  }
  c.k = Math.max(0, c.k - dt * 0.085);
  // le crawl tire par à-coups : la vitesse suit la force, avec une petite vague à chaque bras
  const but = (COURSE.vMin + (COURSE.vMax - COURSE.vMin) * c.k) * (1 + 0.10 * Math.cos(c.phase * 2 * Math.PI)); c.v += (but - c.v) * Math.min(1, dt * 1.9);
  c.d += c.v * dt; void f0;
  if (c.longueur === 0 && c.d >= L) { c.longueur = 1; c.d = L; c.v = 2.0 + 1.9 * c.virage; c.coup = -1; c.phase = 0.5; return "mur"; }
  if (c.d >= 2 * L) { c.d = 2 * L; c.fin = c.t; return "fin"; }
  return ev;
}
/* À plusieurs : [[id, plot voulu], …] → { id: couloir }, un nageur par couloir. L'ordre des identifiants décide : chacun trouve le même partage chez soi. */
export function couloirs(L) { const r = {}, pris = new Set(); for (const [i, v] of L.filter((q) => q[1] >= 0).sort((p, q) => (p[0] < q[0] ? -1 : 1))) for (let k = 0; k < 2 * LIGNES; k++) { const l = v + (k % 2 ? (k + 1) / 2 : -k / 2); if (l >= 0 && l < LIGNES && !pris.has(l)) { pris.add(l); r[i] = l; break; } } return r; }
/* Où est le nageur : la case de son pied, son sens (3 vers l'est, 2 vers l'ouest). */
export function posCourse(c) { const L = COURSE.longueur, a = c.d <= L ? c.d : 2 * L - c.d; return { x: BASSIN.x + 0.5 + a * ECH_C, y: PLOTS[c.ligne].y, dir: c.longueur ? 2 : 3 }; }
export const chrono = (s) => { const m = Math.floor(s / 60), r = s - m * 60; return (m ? m + ":" + (r < 10 ? "0" : "") : "") + r.toFixed(2); };

/* ── LES PLONGEONS ────────────────────────────────────────────────────────
   Un bouton : appuyer saute, tenir groupe (on tourne vite), lâcher s'ouvre (on tourne à peine). Entrer droit, la tête ou les pieds. */
/* Combien de temps pour l'échelle : un barreau toutes les demi-secondes. */
export const dureeEchelle = (p) => 0.5 + p.z * 0.62;
/* Le chemin du toboggan : au pied, l'escalier, la plateforme. `t` en secondes ; rend { x, y, z, fin }. */
export function escalierTobo(t) { const [hx, hy] = TOBO.haut, k = (a, b) => Math.max(0, Math.min(1, (t - a) / (b - a))), u = k(0, 0.35), v = k(0.35, 2.75), w = k(2.75, 3.35); return { x: TOBO.x + 0.3 * u + 4.3 * v + (hx + 0.7 - 85.2) * w, y: TOBO.y + (hy - TOBO.y) * u, z: TOBO.z * v, fin: t >= 3.35 }; }
/* LA CAPSULE (2026-12-30), après l'escalier : on y entre, les portes, elle s'élève dans la halle (`leve`), puis on voit par ses propres yeux (`yeux`) la verrière, la ville, la cabine, la bouche du tube.
   `z` : sa hauteur au-dessus de la plateforme, vue de la halle. Se passe d'un appui, dès que les portes sont closes. */
export const CAPSULE = { portes: 0.45, yeux: 1.75, fondu: 0.35, vue: 4.85, haut: 11 }; CAPSULE.fin = CAPSULE.yeux + CAPSULE.vue;
export const zCapsule = (t) => { const u = Math.max(0, t - CAPSULE.portes); return Math.min(CAPSULE.haut, 1.9 * u * u + 0.9 * u); };
/* L'ARRIVÉE DANS LE LAGON (2026-12-30, Guillaume : « l'arrivée trop lente = underwhelming ») : on jaillit du tube et on file sur l'eau, en courbe, au sud de l'îlot. `u` de 0 à 1. */
export const LANCE = { d: 1.75, p: [[83.3, 45.5], [80.2, 49.6], [73.2, 50.2]] };
export const lance = (u) => { const v = 1 - Math.pow(1 - Math.max(0, Math.min(1, u)), 2.3), [a, b, c] = LANCE.p, w = 1 - v, f = (i) => w * w * a[i] + 2 * v * w * b[i] + v * v * c[i], g = (i) => 2 * w * (b[i] - a[i]) + 2 * v * (c[i] - b[i]); return { x: f(0), y: f(1), cap: Math.atan2(g(1), g(0)), vite: 1 - v }; };
export const PLONGEON = { g: 10.5, saut: 3.6, vite: 2.55, lent: 0.22, elan: 0.18, droit: 0.32, marge: 0.15 };
/* 2026-12-24 (Guillaume : « rendre les plongeons plus faciles et permettre aux petits plongeoirs de rebondir. Sauter en rythme permettrait donc de prendre de la hauteur. + arcade »)
   · PLUS FACILE : dès qu'on lâche, le corps s'ouvre et va de lui-même vers le demi-tour le plus proche (`droit`, en tours par seconde), et l'eau pardonne un petit écart (`marge`). Le jeu
     n'est plus de viser le centième, c'est d'oser un demi-tour de plus. Mesuré avec un joueur qui rate son geste d'un dixième de seconde : aux 3 mètres, un plongeon sur deux était
     sous 5 sur 10 ; un sur sept maintenant. La note demande en échange plus de demi-tours.
   · LE REBOND (planches de 1 et 3 mètres, `souple`) : la planche plie, renvoie ; un appui au moment où elle plie fait gagner un cran, quatre au plus ; à côté, on en perd un. Garder appuyé
     pendant qu'elle plie : on part. Un seul bouton, donc le même geste au doigt. ⚠️ Un appui trop tôt compte comme raté : marteler ne monte pas. */
export const REBOND = { plie: 0.20, juste: 0.085, bon: 0.19, max: 4, tenir: 0.17, cran: 0.8, note: 0.3, v: [2.5, 3.4, 4.3, 5.1, 5.8] };
/* `c` : où en est la planche qui plie (0 à 1), ou −1 en l'air ; `z` : la hauteur au-dessus d'elle, négative quand elle plie ; `appui` : l'instant du dernier appui. */
export function departRebond(p, n = 0) { return { p, n, t: 0, c: 0, z: 0, vz: 0, t0: 0, appui: -9, tenuT: -1, tomb: 0, tot: false, sans: 0, bonds: 0, eu: null }; }
export const appuiRebond = (s) => { if (s.c < 0 && s.t < s.tomb + 0.05 - REBOND.bon) s.tot = true; s.appui = s.t; };   // `tomb` : quand on retombera sur la planche
/* Rend « bond » (reparti plus haut), « juste » (pile), « rate », « mou » (sans appui), « plonge », « repos » (la planche s'est tue), ou null. */
export function pasRebond(s, dt, tenu) {
  s.t += dt; s.tenuT = tenu ? (s.tenuT < 0 ? s.t : s.tenuT) : -1;
  if (s.c < 0) { s.vz -= PLONGEON.g * dt; s.z += s.vz * dt; if (s.z <= 0 && s.vz < 0) { s.c = 0; s.z = 0; s.t0 = s.t; } return null; }
  s.c = Math.min(1, s.c + dt / REBOND.plie); s.z = -(0.10 + 0.075 * s.n) * Math.sin(s.c * Math.PI); if (s.c < 1) return null;
  if (s.tenuT >= 0 && s.t - s.tenuT >= REBOND.tenir) return "plonge";
  const e = Math.abs(s.appui - s.t0 - 0.05), v = s.tot ? "rate" : e <= REBOND.juste ? "juste" : e <= REBOND.bon ? "bond" : s.appui > s.t0 - 0.5 ? "rate" : "mou";
  if (v === "juste" || v === "bond") { s.n = Math.min(REBOND.max, s.n + 1); s.sans = 0; } else { s.n = Math.max(0, s.n - 1); s.sans++; if (s.sans > 3 || (s.sans > 1 && !s.n)) return "repos"; }
  s.bonds++; s.tot = false; s.c = -1; s.z = 0; s.vz = REBOND.v[s.n]; s.tomb = s.t + 2 * s.vz / PLONGEON.g; s.eu = v; return v;
}
export function departPlongeon(p, n = 0) { return { p, n, t: 0, a: 0, z: p.z, vz: PLONGEON.saut + n * REBOND.cran, x: p.bout, y: p.y, tenu: false, tours: 0, fin: 0, note: null }; }
export function pasPlongeon(s, dt, tenu) {
  if (s.fin) return null;
  s.t += dt; s.tenu = tenu && s.t > 0.10; s.vz -= PLONGEON.g * dt; s.z += s.vz * dt; s.x -= dt * 1.25;
  if (s.tenu) s.a += dt * PLONGEON.vite; else if (s.a > 0.05) { const d = Math.max(1, Math.round(s.a * 2)) / 2 - s.a; s.a += Math.sign(d) * Math.min(Math.abs(d), PLONGEON.droit * dt); }   // sans grouper, on tombe droit, les pieds devant
  if (s.z <= -0.15) { s.fin = s.t; s.note = notePlongeon(s); return "eau"; }
  return null;
}
/* La note : la hauteur, les demi-tours, et surtout l'entrée. `ecart` : à quelle fraction de demi-tour on est d'être droit (0 droit, 1 à plat). */
export function notePlongeon(s) {
  const demi = Math.round(s.a * 2), ecart = Math.max(0, Math.min(1, Math.abs(s.a * 2 - demi) * 2) - PLONGEON.marge) / (1 - PLONGEON.marge), propre = 1 - ecart;
  const base = 1.6 + Math.min(6.6, demi * 1.15) + s.p.d + (s.n || 0) * REBOND.note, total = Math.max(0.5, Math.min(10, base * (0.35 + 0.65 * propre) + (propre > 0.80 ? 1.2 : 0)));
  const j = [-0.5, 0, 0.5].map((d, i) => Math.max(0, Math.min(10, Math.round((total + d * (0.4 + ((demi + i) % 2) * 0.6)) * 2) / 2)));
  return { demi, ecart, bonds: s.n || 0, tete: demi % 2 === 1, plat: ecart > 0.62, juges: j, total: Math.round((j[0] + j[1] + j[2]) / 3 * 10) / 10, gerbe: 0.35 + ecart * 1.1 + Math.min(0.7, s.p.z * 0.10) };
}

/* ── LE TOBOGGAN ──────────────────────────────────────────────────────────
   Vu de l'intérieur. Le tube serpente (`courbe`) ; le corps monte dans les virages ; se pencher du bon côté garde la vitesse. `s` : l'abscisse, en mètres. */
/* 2026-12-27 — LA CHUTE. Guillaume : « améliorer grandement les sensations steep et speed, et la cohérence vers la fin. On rentre à nouveau à l'intérieur du complexe pour finir dans la piscine », puis « une plus grande accélération et une décélération progressive ».
   Avant : on partait déjà lancé (25 km/h), on plafonnait à 40, rien ne freinait. Le modèle : les toboggans à trappe (Kilimanjaro, Brésil : 60 degrés, 90 km/h). Le seuil (deux secondes au bord du vide), la chute, un replat où l'on tourne, une seconde chute dans le noir, la façade qu'on traverse
   (`mur`), et la ligne droite de la halle où l'eau s'accumule et freine (`eauTube`). */
const lis = (a, b, s) => { const u = Math.max(0, Math.min(1, (s - a) / (b - a))); return u * u * (3 - 2 * u); };
export const TUBE = { long: 178, v0: 1.6, vMax: 27, mur: 128 };
/* 2026-12-30 — L'ARRIVÉE LANCÉE. Guillaume : « et l'arrivée trop lente = underwhelming ». Mesuré : la halle prenait 5,7 s sur 15,8, et l'on finissait à 20 km/h. Maintenant un dernier plongeon
   dans la halle (`pente`, 134 à 176 m) rend la vitesse que le mur avait prise, l'eau ne freine presque plus, et l'on jaillit dans le lagon à plus de 70 km/h (bainsJeu.js, `lance`). */
export const eauTube = (s) => lis(160, 178, s);
export const courbe = (s) => (0.95 * Math.sin((s - 34) * 0.075) + 0.35 * Math.sin(s * 0.17)) * lis(34, 50, s) * (1 - lis(128, 146, s));
export const pente = (s) => 0.10 + 0.98 * lis(3, 11, s) - 0.80 * lis(30, 44, s) + 0.62 * lis(54, 64, s) - 0.72 * lis(84, 104, s) - 0.17 * lis(118, 130, s) + 0.55 * lis(134, 146, s) - 0.57 * lis(168, 178, s);      // en radians, positif vers le bas
export function departTube() { return { s: 0, v: TUBE.v0, a: 0, va: 0, t: 0, fin: 0, tours: 0 }; }
/* Où court le filet d'eau dans le tube (0 en bas, positif vers la droite) : il monte à l'extérieur du virage, et c'est là qu'on glisse le mieux. */
export const filet = (s, v) => -Math.atan(courbe(s) * v * v * 0.0042);
/* Réglé par simulation (`verify-bains`) : ne rien faire 13,3 s, regarder devant soi et se pencher avec un quart de seconde de retard 12,5 s, parfait 12,1 s (2026-12-30, l'arrivée lancée ; avant : 16,1, 14,6 et 13,8).
   ⚠️ À 80 km/h la gravité décide presque de tout : pour que le geste compte, l'eau monte bien plus haut que le corps ne va tout seul (0,0042 contre 0,003), et hors d'elle on frotte dès 0,24 radian. */
export function pasTube(q, dt, appui) {                            // `appui` : −1, 0 ou 1
  if (q.fin) return null;
  q.t += dt; const c = courbe(q.s), f = -c * q.v * q.v * 0.003;      // la force du virage pousse vers l'extérieur, plus haut que l'eau
  q.va += (f * 2.5 + appui * 9 - Math.sin(q.a) * 6 - q.va * 8 - (Math.abs(q.a) > 1.5 ? Math.sign(q.a) * (Math.abs(q.a) - 1.5) * 90 : 0)) * dt; q.a += q.va * dt;
  q.juste = Math.abs(q.a - filet(q.s, q.v));                       // l'écart à l'eau : hors du filet, on frotte
  q.v += (9.1 * Math.sin(pente(q.s)) - 0.45 - 0.0052 * q.v * q.v - Math.min(1.4, Math.max(0, q.juste - 0.24)) * 7 - eauTube(q.s) * 0.006 * q.v * q.v) * dt; q.v = Math.max(1.4 + 4.2 * lis(6, 20, q.s), Math.min(TUBE.vMax, q.v)); q.s += q.v * dt;
  if (q.s >= TUBE.long) { q.fin = q.t; return "eau"; }
  return null;
}
/* 2026-12-27 — la part du parcours faite au bout de `t` secondes par qui se laisse aller : l'ombre des autres dans les tronçons de verre file, puis ralentit, comme eux. */
let ALLURE = null;
export function partTube(t) {
  if (!ALLURE) { ALLURE = [0]; const q = departTube(); while (!q.fin && ALLURE.length < 400) { for (let i = 0; i < 9 && !q.fin; i++) pasTube(q, 1 / 90, 0); ALLURE.push(q.s / TUBE.long); } }
  const i = Math.max(0, t * 10), k = Math.floor(i); if (k + 1 >= ALLURE.length) return 1; return ALLURE[k] + (ALLURE[k + 1] - ALLURE[k]) * (i - k);
}

/* ── LES THERMES, ET LE CORPS (lot 2) ─────────────────────────────────────
   Chaud, vapeur, froid. Guillaume : « des points de forme avec les cycles de relaxation », « rester trop longtemps dans le froid doit faire chuter la
   forme, comme rester trop longtemps dans le sauna ». `THERMES` : ce qu'il faut pour que l'étape compte ; `TROP` : le séjour D'UNE TRAITE au-delà
   duquel on se fait du mal, toutes les `TROP.pas` secondes. Entre les deux, on est bien : c'est là qu'il faut sortir. */
export const THERMES = { sauna: 14, hammam: 14, froid: 4 }, TROP = { sauna: 32, hammam: 36, froid: 12, jacuzzi: 80, pas: 3 };
export function pasThermes(t, dt, salle, eau) {
  const q = t || { chaud: 0, froid: 0, fait: {}, lieu: null, sejour: 0 }, dansChaud = salle === "sauna" || salle === "hammam" || eau === "jacuzzi";
  q.chaud = Math.max(0, Math.min(1, q.chaud + dt * (dansChaud ? 1 / 12 : eau === "froid" ? -0.8 : -1 / 40)));
  q.froid = Math.max(0, Math.min(1, q.froid + dt * (eau === "froid" ? 0.7 : -0.35)));
  let ev = null; const lieu = salle === "sauna" || salle === "hammam" ? salle : eau === "froid" ? "froid" : null, ici = lieu || (eau === "jacuzzi" ? "jacuzzi" : null);
  if (lieu) { q.fait[lieu] = (q.fait[lieu] || 0) + dt; if (["sauna", "hammam", "froid"].every((k) => (q.fait[k] || 0) >= THERMES[k])) { q.fait = {}; ev = "tour"; } else if (q.fait[lieu] >= THERMES[lieu] && q.fait[lieu] - dt < THERMES[lieu]) ev = lieu; }
  const av = ici === q.lieu ? q.sejour : 0; q.lieu = ici; q.sejour = ici ? av + dt : 0;
  if (ici) { const n = (s) => (s < TROP[ici] ? -1 : Math.floor((s - TROP[ici]) / TROP.pas)); if (n(q.sejour) > n(av)) ev = "trop"; }   // le trop l'emporte : c'est ce qu'il faut entendre
  q.risque = ici ? Math.max(0, Math.min(1, (q.sejour - TROP[ici] * 0.6) / (TROP[ici] * 0.4))) : 0;   // 0 à 1 avant le trop : l'écran prévient
  q.ev = ev; return q;
}
/* LA FORME (0 à 100) vient du repos : sauna, hammam, froid, massage. LA PERFORMANCE (0 à 100) vient de l'effort : longueurs, courses, gym.
   À QUOI ÇA SERT, PARTOUT DANS LE JEU (il me l'a laissé trancher, 2026-12-24) : la forme épargne la fatigue (jusqu'à un geste sur quatre ne coûte aucune
   énergie, à la ferme comme en ville) ; la performance fait courir et nager plus vite. Ni l'une ni l'autre ne touche à l'or, aux
   récoltes ou aux temps de course : on vient se faire du bien, pas s'enrichir.
   Les deux retombent chaque jour de jeu, et un jour n'en donne qu'une part : une raison de revenir, jamais une corvée d'un soir. */
/* Ce qu'un joueur peut demander, et ce que l'hôte accorde (le reste est refusé). `pause` : secondes RÉELLES entre deux fois. */
export const FAITS = { etape: { f: 3, pause: 5 }, tour: { f: 14, pause: 20 }, trop: { f: -4, pause: 2 }, plat: { f: -3, pause: 2 }, longueur: { p: 2, pause: 7 }, course: { p: 6, pause: 15 }, gym: { p: 8, f: 2, pause: 25 }, massage: { f: 12, pause: 15 }, etoiles: { f: 10, pause: 20 }, volley: { p: 5, pause: 20 }, defi: { p: 5, f: 1, pause: 60 }, danse: { p: 5, f: 3, pause: 40 }, palets: { p: 2, f: 2, pause: 30 } };
export const CORPS = { max: 100, parJour: 45, baisse: 7, epargne: 0.25, course: 0.12, nage: 0.40 };
export function corpsDe(b, id, jour) {
  const q = (b && b.corps && b.corps[String(id)]) || null; if (!q) return { f: 0, p: 0, gf: 0, gp: 0, j: jour | 0 };
  const n = Math.max(0, (jour | 0) - (q.j | 0)), v = (x) => Math.max(0, Math.min(CORPS.max, +x || 0)), bas = (x) => Math.max(0, v(x) - CORPS.baisse * n); return { f: bas(q.f), p: bas(q.p), gf: n ? 0 : Math.max(0, +q.gf || 0), gp: n ? 0 : Math.max(0, +q.gp || 0), j: jour | 0 };
}
/* L'hôte seul : `d` = { f, p }, bornés. Rend { b, df, dp } (ce qui a vraiment bougé). */
export function bouger(b, id, jour, d) {
  const q = corpsDe(b, id, jour), un = (k, g) => { let v = Math.max(-20, Math.min(20, Math.round(+(d && d[k]) || 0))); if (v > 0) { v = Math.min(v, CORPS.parJour - q[g], CORPS.max - q[k]); v = Math.max(0, v); q[g] += v; } else v = -Math.min(-v, q[k]); q[k] += v; return v; };
  const df = un("f", "gf"), dp = un("p", "gp"); return { b: { ...(b || {}), corps: { ...((b && b.corps) || {}), [String(id)]: q } }, df, dp };
}
export const epargne = (c) => CORPS.epargne * Math.min(1, ((c && c.f) || 0) / CORPS.max), vitesseCourse = (c) => 1 + CORPS.course * Math.min(1, ((c && c.p) || 0) / CORPS.max), vitesseNage = (c) => 1 + CORPS.nage * Math.min(1, ((c && c.p) || 0) / CORPS.max);
/* LES LONGUEURS : d'un mur à l'autre du grand bassin, à la nage. Rend vrai quand une longueur vient d'être bouclée. */
export function pasLongueurs(q, x, y) {
  if (!(eauA(x, y) || {}).id || eauA(x, y).id !== "bassin") { q.mur = null; return false; }
  const ici = x < BASSIN.x + 1.2 ? "o" : x > BASSIN.x + BASSIN.w - 1.2 ? "e" : null; if (!ici || ici === q.mur) return false; const fait = !!q.mur; q.mur = ici; if (fait) q.n = (q.n | 0) + 1; return fait;
}

/* ── LES GENS ─────────────────────────────────────────────────────────────
   `s` : la seconde du jour réel. Des nageurs, des bouées, des frileux, un lecteur ; le soir, moins. */
export const HABITUES = [
  { id: "ligne2", g: "m", o: 4, m: "1", act: "nage", ligne: 1, v: 2.5 }, { id: "ligne5", g: "f", o: 2, m: "c", act: "nage", ligne: 4, v: 3.0 },
  { id: "bouee", g: "f", o: 5, m: "b", act: "bouee" }, { id: "bain", g: "m", o: 7, m: "4", act: "siege", siege: siege("eau", 0) },
  { id: "lecture", g: "f", o: 1, m: "a", act: "siege", siege: siege("transat", 6) }, { id: "vapeur", g: "m", o: 2, m: "5", act: "siege", siege: siege("banc", 3) },
  { id: "marche", g: "m", o: 3, m: "2", act: "marche" },
  { id: "ligne7", g: "f", o: 6, m: "g", act: "nage", ligne: 6, v: 3.3 }, { id: "bouee2", g: "m", o: 3, m: "6", act: "bouee", dec: 2.1 }, { id: "bouee3", g: "f", o: 0, m: "e", act: "bouee", dec: 4.2 },
  { id: "bain2", g: "f", o: 3, m: "d", act: "siege", siege: siege("eau", 2) }, { id: "sauna2", g: "m", o: 5, m: "3", act: "siege", siege: siege("banc", 0) }, { id: "sieste", g: "m", o: 6, m: "8", act: "siege", siege: siege("transat", 10) },
];
/* Le personnel. `habit` : en vêtements. Les deux agents de ménage font leur tour, seau et balai : le sol brille derrière eux, puis sèche. */
export const PERSONNEL = [{ id: "caisse", g: "f", o: 6, x: 24.8, y: 44.3, dir: 0 }, { id: "guet", g: "m", o: 0, x: CHAISE.x + 0.6, y: CHAISE.y + 0.95, z: CHAISE.z, dir: 0 }, { id: "vendeur", g: "m", o: 2, x: 41.9, y: 47.9, dir: 0 }];
const V_MARCHE = 1.5;
export const TOURS = {
  marche: [[58.2, 31.6, 6], [58.2, 10.4, 5], [33.0, 10.4, 7], [4.4, 10.4, 3], [4.4, 31.8, 6], [27.6, 31.8, 4]],
  menage1: [[29.9, 41.2, 3], [29.9, 52.0, 5], [36.8, 52.0, 4], [36.8, 45.6, 6], [36.8, 41.2, 3]], menage2: [[61.6, 31.8, 5], [61.6, 24.0, 4], [61.6, 10.6, 6], [81.6, 10.6, 5], [61.6, 10.6, 0]],
};
export const MENAGE = [{ id: "menage1", g: "f", o: 4 }, { id: "menage2", g: "m", o: 1 }];
export function tourA(nom, s, v = V_MARCHE) {
  const P = TOURS[nom]; let T = 0; const seg = P.map((p, i) => { const q = P[(i + 1) % P.length], d = Math.hypot(q[0] - p[0], q[1] - p[1]) / v, r = { p, q, b: T + p[2], c: T + p[2] + d }; T = r.c; return r; });
  const u = ((s % T) + T) % T, g = seg.find((r) => u < r.c) || seg[0]; if (u < g.b) return { x: g.p[0], y: g.p[1], dir: g.p[1] < 12 ? 0 : g.p[1] > 30 && g.p[1] < 36 ? 1 : 0, ph: s };
  const k = (u - g.b) / Math.max(1e-6, g.c - g.b), dx = g.q[0] - g.p[0], dy = g.q[1] - g.p[1]; return { x: g.p[0] + dx * k, y: g.p[1] + dy * k, dir: Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 3 : 2) : dy > 0 ? 0 : 1, moving: true, ph: s };
}
export function habitueA(h, s) {
  if (h.act === "nage") { const L = BASSIN.w - 1.4, T = 2 * L / h.v + 5, u = (s + h.ligne * 13.7) % T, va = L / h.v; const y = PLOTS[h.ligne].y;
    if (u < va) return { x: BASSIN.x + 0.7 + u * h.v, y, dir: 3, nage: true, ph: s * 1.05 }; if (u < va + 2.5) return { x: BASSIN.x + 0.7 + L, y, dir: 0, eau: true, ph: s };
    if (u < 2 * va + 2.5) return { x: BASSIN.x + 0.7 + L - (u - va - 2.5) * h.v, y, dir: 2, nage: true, ph: s * 1.05 }; return { x: BASSIN.x + 0.7, y, dir: 0, eau: true, ph: s }; }
  if (h.act === "bouee") { const a = s / 46 + (h.dec || 0); return { x: 71.5 + 7.6 * Math.cos(a) + 0.5 * Math.sin(s / 9), y: 50.0 + 1.5 * Math.sin(a * 2), dir: 0, bouee: true, ph: s }; }
  if (h.act === "marche") return tourA("marche", s);                 // le tour des plages, avec des arrêts au bord
  if (h.act === "siege") { const z = SIEGES[h.siege]; return { x: z.x, y: z.y, dir: z.dir, siege: h.siege, ph: s }; }
  return { x: h.x, y: h.y, dir: h.dir, eau: true, ph: s };
}
/* Qui est là à cette minute du jeu : les habitués partent à 22 h ; les joueurs, eux, restent la nuit si le dossier le dit (`nuit`, `PP.porteOuverte`). */
HABITUES.push(...ET.HABITUES2.map((h) => ({ ...h, act: "siege", siege: SIEGE2 + h.s })));
const PARTENT = ["marche", "lecture", "ligne2", "sieste"];             // ceux qu'une entrée payante décourage, dans l'ordre
const SOIR = ["marche", "ligne2", "sieste", "bouee2", "bouee3", "toit1", "toit2"], AU_SEC = ["toit1", "toit2", "bar1"];     // `AU_SEC` : ceux qui rentrent quand il pleut ou qu'il neige sur la terrasse
export function habituesA(min, V = TOUT, mouille = false) {
  const L0 = min >= 480 && min < 1200 ? HABITUES : min >= 1200 && min < 1320 ? HABITUES.filter((h) => !SOIR.includes(h.id)) : min >= 390 && min < 480 ? HABITUES.slice(0, 2) : [], L = mouille ? L0.filter((h) => !AU_SEC.includes(h.id)) : L0;
  const n = V.prix >= 5 ? 3 : V.prix ? 1 : 0; return n ? L.filter((h) => PARTENT.indexOf(h.id) < 0 || PARTENT.indexOf(h.id) >= n) : L;
}

/* ── CE QUI VOYAGE ET CE QUI RESTE ────────────────────────────────────────
   Le geste : ["c", d, phase] la course, ["p", z, angle, groupé] le plongeon, ["t"] dans le tube.
   Le maillot : `!` au bout de `look`, le modèle (un caractère) puis ce qu'on porte en plus (1 les lunettes, 2 le bonnet, 3 les deux).
   ⚠️ LOT 2 — LES MAILLOTS S'ACHÈTENT (« pas loués mais vendus »), hommes et femmes ont les leurs (« plus de choix H et F »). `coupe` : la forme peinte
   par `paintMaillot` (fermeArt.js) ; `m` : le motif. Le premier de chaque liste est aux OBJETS TROUVÉS : gratuit, et affreux — sans un sou, on nage. */
const M = (id, code, coupe, c, d, prix, m = null) => ({ id, code, coupe, c, d, prix, m });
export const MAILLOTS_H = [M("trouveH", "0", "slip", "#b08a4a", "#6f8f3c", 0, "losange"), M("marine", "1", "boxer", "#21406e", "#f3ead2", 40), M("corail", "2", "short", "#d9483b", "#fbe9c6", 60, "liseret"), M("raye", "3", "retro", "#f2ead6", "#23508a", 120, "raye"), M("canari", "4", "slip", "#eeb52e", "#7a3d1c", 40), M("sapin", "5", "short", "#1f7f86", "#f0a63c", 60, "liseret"),
  M("hawai", "6", "short", "#e2572f", "#ffe07a", 90, "fleurs"), M("course", "7", "jammer", "#14171f", "#38d0c8", 110, "bande"), M("leopard", "8", "slip", "#d9a24a", "#4a2a12", 150, "leopard"), M("carreaux", "9", "boxer", "#f4f0e4", "#c8402e", 75, "carreaux")];
export const MAILLOTS_F = [M("trouveF", "a", "une", "#b06a8a", "#8fae3c", 0, "losange"), M("nageuse", "b", "une", "#21406e", "#38d0c8", 40, "bande"), M("corailF", "c", "bikini", "#e0533f", "#fbe9c6", 60), M("pois", "d", "retro", "#7b3f8c", "#fbe3ee", 90, "pois"), M("rayeF", "e", "une", "#f2ead6", "#23508a", 70, "raye"), M("canariF", "f", "bikini", "#eeb52e", "#7a3d1c", 60, "liseret"),
  M("vague", "g", "dos", "#1f7f86", "#a8f0dc", 85, "bande"), M("jupette", "h", "jupette", "#d2486a", "#ffe3ec", 95, "pois"), M("tropique", "i", "une", "#153f3a", "#ff8a5c", 110, "fleurs"), M("or", "j", "bikini", "#c9962e", "#fff2b8", 160, "ecailles")];
export const MAILLOTS = [...MAILLOTS_H, ...MAILLOTS_F], PLUS = { lunettes: { bit: 1, prix: 35 }, bonnet: { bit: 2, prix: 25 } };
export const maillotsDe = (g) => (g === "f" ? MAILLOTS_F : MAILLOTS_H), parCode = (c) => MAILLOTS.find((m) => m.code === c) || null, RX_MAILLOT = /!([0-9a-j])([0-3])?$/;
export const lookMaillot = (look) => { const m = typeof look === "string" ? RX_MAILLOT.exec(look) : null; return m ? parCode(m[1]) : null; };
export const lookPlus = (look) => { const m = typeof look === "string" ? RX_MAILLOT.exec(look) : null; return m ? m[2] | 0 : 0; };
export const avecMaillot = (look, code, plus = 0) => (look || "").replace(RX_MAILLOT, "") + "!" + (parCode(String(code)) ? code : "0") + (plus ? plus & 3 : "");
export const sansMaillot = (look) => (look || "").replace(RX_MAILLOT, "");
/* CE QU'ON POSSÈDE (`shared.bains.vestiaire[id]` : une chaîne de codes, "+1" lunettes, "+2" bonnet). L'hôte vend. */
export const possede = (b, id) => { const s = String((b && b.vestiaire && b.vestiaire[String(id)]) || ""); return { codes: s.replace(/\+\d/g, ""), plus: (s.includes("+1") ? 1 : 0) | (s.includes("+2") ? 2 : 0) }; };
export function acheter(b, id, quoi, or) {
  const p = possede(b, id), art = PLUS[quoi] ? { prix: PLUS[quoi].prix, a: !!(p.plus & PLUS[quoi].bit) } : (() => { const m = parCode(String(quoi)); return m ? { prix: m.prix, a: p.codes.includes(m.code) } : null; })();
  if (!art) return { non: "rien" }; if (art.a) return { non: "deja" }; if (art.prix > or) return { non: "cher", prix: art.prix };
  const plus = p.plus | (PLUS[quoi] ? PLUS[quoi].bit : 0), codes = PLUS[quoi] ? p.codes : p.codes + quoi; return { prix: art.prix, b: { ...(b || {}), vestiaire: { ...((b && b.vestiaire) || {}), [String(id)]: codes + (plus & 1 ? "+1" : "") + (plus & 2 ? "+2" : "") } } };
}
/* ── LE LINGE (lot 2) ─────────────────────────────────────────────────────
   « Des casiers proches où on pourra aller récupérer son linge pour se rhabiller avant de sortir. » On se change en cabine, le linge part au casier ;
   pour s'habiller : le casier d'abord, la cabine ensuite. "habille" → "casier" (en maillot) → "bras" (en maillot, le linge sur les bras) → "habille".
   Dehors en maillot : `DEHORS` secondes pour rentrer, puis on est raccompagné. */
export const DEHORS = 20;
export const casierDe = (id) => { let h = 7; for (const c of String(id)) h = (Math.imul(h, 31) + c.charCodeAt(0)) >>> 0; return h % CASIERS.n; };
/* Les records, dans l'état partagé (`shared.bains`) : trois tableaux de cinq, un seul résultat par joueur, le meilleur. */
export const EPREUVES = ["course", "plongeon", "tube"], mieux = (e, a, b) => (e === "plongeon" ? a > b : a < b);
/* 2026-12-24 — L'ÈRE DES RECORDS (Guillaume : « supprimer les records précédents aussi »). Un tableau d'une ère passée repart de zéro ; les anciens temps ne sont pas détruits, ils
   attendent dans `avant`, que rien n'affiche : pour revenir en arrière, il suffit de les relire. Changer `ERE` vide les tableaux une fois de plus, partout, sans migration. */
export const ERE = 2;
export function migrerBains(b) {
  const r = { ere: ERE }, vieux = !!b && (b.ere | 0) !== ERE, propre = (e) => (Array.isArray(b && b[e]) ? b[e] : []).filter((q) => q && q.id != null && Number.isFinite(q.v)).map((q) => ({ id: String(q.id), n: String(q.n || "?").slice(0, 16), v: +q.v })).slice(0, 5); for (const e of EPREUVES) r[e] = vieux ? [] : propre(e);
  if (vieux && EPREUVES.some((e) => propre(e).length)) r.avant = Object.fromEntries(EPREUVES.map((e) => [e, propre(e)])); else if (b && b.avant && typeof b.avant === "object") r.avant = b.avant;
  /* 2026-12-27 — la descente est deux fois plus longue : un temps d'avant (moins de douze secondes) ne se battrait plus jamais. Il rejoint `avant`, comme à chaque ère, il n'est pas détruit ; les deux autres tableaux ne bougent pas. */
  const courts = r.tube.filter((q) => q.v < 12); if (courts.length) { r.tube = r.tube.filter((q) => q.v >= 12); r.avant = { ...(r.avant || {}), tube: [...(r.avant && Array.isArray(r.avant.tube) ? r.avant.tube : []), ...courts].slice(0, 10) }; }
  /* Lot 2 : le corps et le vestiaire passent par ici aussi — un champ oublié dans la migration s'effacerait au premier record inscrit. */
  for (const k of ["corps", "vestiaire"]) { const o = b && b[k]; if (o && typeof o === "object") { const v = {}; for (const [id, q] of Object.entries(o).slice(0, 24)) { if (k === "vestiaire" ? typeof q === "string" : q && typeof q === "object") v[id] = k === "vestiaire" ? q.slice(0, 40) : { f: Math.max(0, Math.min(100, +q.f || 0)), p: Math.max(0, Math.min(100, +q.p || 0)), gf: Math.max(0, +q.gf || 0), gp: Math.max(0, +q.gp || 0), j: q.j | 0 }; } if (Object.keys(v).length) r[k] = v; } }
  const f = b && b.fant; if (f && r.course[0] && r.course[0].id === String(f.id) && Array.isArray(f.d)) r.fant = { id: String(f.id), g: f.g === "f" ? "f" : "m", o: f.o | 0, d: tracePropre(f.d) };   // 2026-12-24 — la nage du recordman, pour nager à côté
  return r;
}
/* Le parcours d'une course : la distance toutes les demi-secondes, en dixièmes de case (des entiers : trois cents octets). */
export const tracePropre = (d) => (Array.isArray(d) ? d.slice(0, 250).map((v) => Math.max(0, Math.min(520, Math.round(+v) || 0))) : []);
export const plausible = (e, v) => Number.isFinite(v) && (e === "course" ? v > 14 && v < 120 : e === "plongeon" ? v >= 0 && v <= 10 : e === "tube" ? v >= 10.5 && v < 40 : false);
export function inscrire(b, e, id, n, v, nage = null) {
  const t = migrerBains(b); if (!EPREUVES.includes(e) || !plausible(e, v)) return { b: t, rang: 0 };
  const moi = t[e].find((q) => q.id === String(id)); if (moi && !mieux(e, v, moi.v)) return { b: t, rang: 0 };
  t[e] = [...t[e].filter((q) => q.id !== String(id)), { id: String(id), n: String(n || "?").slice(0, 16), v: Math.round(v * 100) / 100 }].sort((x, y) => (mieux(e, x.v, y.v) ? -1 : 1)).slice(0, 5);
  const rang = t[e].findIndex((q) => q.id === String(id)) + 1;
  if (e === "course" && rang === 1) { if (nage && Array.isArray(nage.d) && nage.d.length > 8) t.fant = { id: String(id), g: nage.g === "f" ? "f" : "m", o: nage.o | 0, d: tracePropre(nage.d) }; else delete t.fant; }
  return { b: t, rang };
}
