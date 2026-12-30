/* =============================================================================
   salon.js — CHEZ FROUFROU, DEDANS : LE PLAN (2026-12-28)
   -----------------------------------------------------------------------------
   Une seule salle, vue d'un seul coup d'œil. Fiche, références et cotes : `docs/chantiers/garfield-salon.md`. Le jeu : `salonJeu.js` ; le dessin : `salonArt.js` ; les images : `tools/blender/salon.py`.
   REPÈRE : des cases (0,82 m), le nord en haut. Un point se voit en (x, y − z). La façade dit où sont les choses : par ses deux vitrines, la rue voit deux fauteuils devant deux miroirs à pans. Ils sont donc au mur du FOND, et leurs glaces nous font face.
   Tout ce qui suit est exporté à Blender par `tools/mairie-plan.mjs <dossier> salon` : une cote ne s'écrit qu'ici.
   ========================================================================== */
import { creerChemins } from "./chemins.mjs";
const R = (x, y, w, h) => ({ x, y, w, h });
export const W = 24, H = 20, Z = { mur: 5, coupe: 0.62, lambris: 1.0 };
export const SALLE = R(2, 6, 20, 12);
/* La porte sur la rue ; on arrive sur le paillasson. */
export const SORTIE = { x: 12, y: 18, l: 2.4 }, ARRIVEE = { x: 12, y: 17.3 };
/* LES DEUX POSTES : le fauteuil (blanc et nickel, il tourne), sa console de marbre et sa glace. ⚠️ Vue de haut, une glace montre ce qui est BAS : pour qu'un visage y tienne, il faut (distance au mur + hauteur de la tête) < z1. D'où un fauteuil à 2,4 cases du mur et une glace qui monte à 4,35. `miroir` : la glace, sur le mur du fond (z0, z1 : du bas au haut du verre). */
export const POSTES = [8, 16].map((x) => ({ x, y: 8.4, dir: 1, console: R(x - 1.7, 6, 3.4, 0.72), miroir: { x, l: 2.5, z0: 1.18, z1: 4.35 }, coiffeur: { x: x + 0.95, y: 8.95 } }));
/* Le verre d'une glace, à pans comme celles de la façade : étroit en bas, large en haut, les coins du haut abattus. [écart au milieu, hauteur] */
for (const p of POSTES) { const { l, z0, z1 } = p.miroir; p.miroir.pts = [[-0.36 * l, z0], [0.36 * l, z0], [0.5 * l, z1 - 0.62], [0.33 * l, z1], [-0.33 * l, z1], [-0.5 * l, z1 - 0.62]]; }
/* LES BACS, au mur de l'ouest : on s'y couche, la tête à l'ouest. */
export const BACS = [10.6, 13.5].map((y) => ({ x: 4.05, y, dir: 3, cuve: R(2, y - 0.62, 1.15, 1.24), siege: R(3.15, y - 0.42, 1.75, 0.84), coiffeur: { x: 3.6, y: y + 0.98 } }));
/* LES CASQUES, au mur de l'est, tournés vers la salle. */
export const CASQUES = [10.2, 12.4, 14.6].map((y) => ({ x: 20.85, y, dir: 2, siege: R(20.35, y - 0.5, 1.65, 1.0) }));
/* Le mur des teintures : les douze flacons de `HAIR_DYES`, dans leur ordre. */
export const FLACONS = R(10.35, 6, 3.3, 0.5);
export const ESCALIER = R(18.5, 6, 3.5, 1.7), CORDON = { x: 18.3, y: 6.9 };
export const RIDEAU = { x: 3.5, y: 6.75, l: 2.0 };      // l'arrière-boutique : l'apprentie y passe
export const COMPTOIR = R(14.9, 15.35, 3.3, 0.85), CAISSE = { x: 16.5, y: 14.95 };
export const BANQUETTE = R(4.7, 16.95, 4.2, 0.95), GAZETTES = { x: 6.8, y: 15.75, r: 0.42 };
export const PLANTES = [[2.85, 16.95], [21.15, 16.95], [5.55, 6.6]].map(([x, y]) => ({ x, y, r: 0.42 }));
export const PATERE = { x: 9.75, y: 17.45, r: 0.24 };
export const COUSSIN = { x: 14.2, y: 17.3, r: 0.44 };      // Pompon, le caniche, à la porte
export const SOLEIL = { x: 12, y: 12.35, r: 3.1 };          // la mosaïque
/* Où l'on s'assied sans être client : la banquette (dos à la rue ? non : on regarde la salle, donc le nord). */
export const SIEGES = [5.5, 6.8, 8.1].map((x) => ({ x, y: 17.35, dir: 1, z: 0.5, k: "banquette" }));
/* 2026-12-29 — LA VUE PAR SES YEUX (`salonYeux.js`) : l'étendue de la salle, et les points d'où Blender l'a peinte (`tools/blender/salon_yeux.py`). */
export const REGARD = { d: "salle", b: [2, 20, 6, 12], z: 0, y: [[12, 11.5], [5.7, 8.3], [18.2, 9.3], [6.0, 15.1], [18.7, 13.6], [10.7, 16.3], [12, 7.7], [16.6, 16.8]].map(([x, y]) => [x, y, 1.95]).concat([[8, 8.4, 1.58], [16, 8.4, 1.58]]) };      // les deux derniers : l'œil de qui est assis devant la glace, la place la plus regardée du salon
/* Où se tient qui. */
export const LIEUX = { poste0: POSTES[0].coiffeur, poste1: POSTES[1].coiffeur, bac0: BACS[0].coiffeur, bac1: BACS[1].coiffeur, flacons: { x: 12, y: 7.15 }, caisse: CAISSE, rideau: RIDEAU, centre: { x: 12, y: 11.2 }, casques: { x: 19.55, y: 12.4 }, client: { x: 16.5, y: 16.75 } };

/* ── MARCHER ── */
const R0 = 0.28, dansR = (r, x, y, m) => x > r.x - m && x < r.x + r.w + m && y > r.y - m && y < r.y + r.h + m;
export const BLOCS = [...POSTES.map((p) => p.console), ...BACS.flatMap((b) => [b.cuve, b.siege]), ...CASQUES.map((c) => c.siege), FLACONS, ESCALIER, COMPTOIR, BANQUETTE];
export const RONDS = [...POSTES.map((p) => ({ x: p.x, y: p.y, r: 0.52 })), GAZETTES, ...PLANTES, PATERE, COUSSIN];
export function libre(x, y) {
  const m = R0 * 0.8; if (x < SALLE.x + m || x > SALLE.x + SALLE.w - m || y < SALLE.y + 0.42 || y > SALLE.y + SALLE.h - 0.12) return false;
  for (const b of BLOCS) if (dansR(b, x, y, m)) return false; for (const p of RONDS) if (Math.hypot(x - p.x, y - p.y) < p.r + m) return false; return true;
}
/* Un pas : on glisse le long de ce qui bloque, et l'on contourne un coin sans s'y arrêter (`pas`, mairie.js). */
const BIAIS = [0.5, -0.5, 0.95, -0.95, 1.3, -1.3].map((a) => [Math.cos(a), Math.sin(a)]);
export function pas(x, y, dx, dy) {
  const n = Math.max(1, Math.ceil(Math.hypot(dx, dy) / 0.12)); dx /= n; dy /= n;
  for (let i = 0; i < n; i++) {
    if (libre(x + dx, y + dy)) { x += dx; y += dy; continue; } let ok = false;
    for (const [c, s] of BIAIS) { const ex = (dx * c - dy * s) * c, ey = (dx * s + dy * c) * c; if (libre(x + ex, y + ey) && libre(x + ex * 2.5, y + ey * 2.5)) { x += ex; y += ey; ok = true; break; } }
    if (!ok) break;
  } return [x, y];
}
export const chemin = creerChemins({ w: W, h: H, libre });

/* ── LES MIROIRS, VUS DU DESSUS ── une glace debout sur le mur du fond (y = 6) nous fait face. Ce qui se tient en (x, y) s'y reflète à la profondeur 6 − (y − 6) : aussi loin derrière le mur que nous devant. À l'écran, son pied tombe donc plus HAUT que le mur, de la même distance ; et de dos dans la salle, on est de face dans la glace.
   Rend où peindre le reflet (en cases de l'écran), ou null si la glace ne le montre pas. */
export const refletDe = (x, y) => (y < 6 || y > 12 ? null : { x, y: 12 - y });
export const dirReflet = (d) => (d === 1 ? 0 : d === 0 ? 1 : d);
/* 2026-12-30 — Qui marche est peint RETOURNÉ dans la glace (`scale(-1, 1)`, pour la raie et la mèche) : on échange donc gauche et droite, sinon il y marche à reculons. Les fauteuils, peints sans retournement, gardent `dirReflet`. */
export const dirRefletRetourne = (d) => (d === 2 ? 3 : d === 3 ? 2 : dirReflet(d));

/* ── LA SÉANCE ── pure : la durée de chaque étape, en secondes, d'après ce qui change. On marche entre les lieux ; ces durées-là s'ajoutent. */
export const ETAPES = { cape: 2.4, bain: 6.5, coupe: 8, barbe: 3.2, couleur: 5.5, casque: 5, voile: 1.2, tour: 1.7, fin: 2.6 };
export function seance(avant, apres) {
  const coupe = avant.c !== apres.c, teint = avant.d !== apres.d, barbe = avant.b !== apres.b, E = [["poste", "cape"], ["bac", "bain"]];
  if (coupe || !(teint || barbe)) E.push(["poste", "coupe"]); if (barbe) E.push(["poste", "barbe"]); if (teint) E.push(["poste", "couleur"], ["casque", "casque"]);
  E.push(["poste", "voile"], ["poste", "tour"], ["poste", "fin"]); return E.map(([ou, k]) => ({ ou, k, d: ETAPES[k] }));
}

/* ── QUI SE TIENT OÙ ── */
/* Où l'on se tient pour s'asseoir, et où l'on est une fois assis. */
export const PRES = { poste: POSTES.map((p) => [p.x, 9.42]), bac: BACS.map((b) => [5.45, b.y]), casque: CASQUES.map((c) => [19.75, c.y]) };
export const ASSIS = { poste: POSTES.map((p) => [p.x, p.y]), bac: BACS.map((b) => [b.x, b.y]), casque: CASQUES.map((c) => [c.x, c.y]) };
/* Le bac et le casque d'un poste. */
export const lieuDe = (ou, poste) => (ou === "casque" ? 2 - poste : poste);
/* Où se tient qui coiffe, à cette étape (`u` : où elle en est). */
export function placeCoiffeur(ou, k, poste, u) {
  const p = POSTES[poste]; if (ou === "bac") return { ...BACS[poste].coiffeur, dir: 1 }; if (ou === "casque") return { x: 19.45, y: CASQUES[2 - poste].y - 0.95, dir: 3 };
  if (k === "tour" || k === "fin") return { x: p.x + 1.25, y: 9.35, dir: 2 }; const g = k === "coupe" && u > 0.5; return { x: p.x + (g ? -1.15 : 1.15), y: 8.9, dir: g ? 3 : 2 };
}
/* Les habitués : [id, genre, tenue, sa coiffure, sous le casque ou sur la banquette, de, à] (minutes du jour ; le salon ouvre de 9 h à 19 h). */
export const HABITUES = [["s_colombe", "f", 3, { c: 3, d: 9, b: 0 }, "casque", 545, 860], ["s_augustin", "m", 5, { c: 0, d: 8, b: 2 }, "casque", 880, 1135], ["s_rosalie", "f", 9, { c: 5, d: 10, b: 0 }, 0, 600, 980], ["s_hector", "m", 11, { c: 0, d: 2, b: 1 }, 2, 720, 1090]];
