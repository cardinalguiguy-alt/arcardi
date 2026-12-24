/* =============================================================================
   bains.js — L'INTÉRIEUR DE LA PISCINE MUNICIPALE (2026-12-22), PUR : LE PLAN, L'EAU, LA COURSE, LES PLONGEONS, LE TOBOGGAN, LES BAIGNEURS.
   -----------------------------------------------------------------------------
   La zone « bains » : une grande nef (bassin de cinquante mètres, fosse à plongeon), et au sud, derrière une cloison de verre, les thermes,
   le hall et le lagon. Une case = une case de la ville ; x vers l'est, y vers le sud, `z` la hauteur au-dessus des plages (en cases).
   LE DÉCOR EST UN RENDU (`tools/blender/bains.py`), qui LIT CE PLAN (`node tools/bains-plan.mjs`) : une seule écriture des cotes.
   ⚠️ CE QUI SE DÉDUIT NE CIRCULE PAS : être dans l'eau, à quelle profondeur, dans quelle salle, se lit dans (x, y). Seuls voyagent, dans le
   paquet de position qui part déjà : le maillot (la fin de `look`) et un geste en cours (`ba`, voir `GESTES`).
   ⚠️ LES HABITUÉS SONT DÉDUITS DE L'HEURE RÉELLE : les mêmes chez tous, aucun message.
   RIEN ICI NE DONNE NI NE COÛTE, à une exception voulue (2026-12-24) : au grand chantier des thermes, les pierres chaudes rendent de l'énergie, une
   fois par jour, après le tour complet (`PP.reposer`, l'hôte arbitre). L'or des entrées, lui, tombe à la caisse commune au tour de jour.
   ⚠️ `V` (la VARIANTE, `variante`) dit ce que les habitants ont signé chez le maire : ce qui est encore en travaux, l'équipement, le monde qu'il y a.
   Sans `V`, tout est ouvert et rien n'est en plus : c'est la piscine du 2026-12-22, et les bancs s'y tiennent.
   ========================================================================== */
export const W = 50, H = 35;
export const BASSIN = { x: 6, y: 9, w: 25, h: 9, prof: 1.1 }, LIGNES = 6;                 // vingt-cinq cases = cinquante mètres
export const FOSSE = { x: 35, y: 9, w: 10, h: 9, prof: 2.4 };
export const LAGON = [[41.0, 29.6, 6.3, 3.3], [36.4, 30.6, 3.4, 2.3]], ILE = [42.8, 29.2, 1.6, 0.85], JACUZZI = [34.3, 25.9, 1.75, 1.25];   // [centre, rayons]
export const FROID = { x: 2.6, y: 30.2, w: 5.4, h: 2.7, prof: 1.0 };
export const CLOISON = { y: 22, h: 2.2, portes: [[7.5, 10.5], [21.5, 26.0], [37.5, 40.5]] };   // la cloison de verre, percée de trois passages
export const REFENDS = [{ x: 16, porte: [28, 30.4] }, { x: 31, porte: [28, 30.4] }], EP = 0.6;   // les deux murs nord-sud du bas
export const SAUNA = { x: 1.6, y: 24.0, w: 5.4, h: 4.2, porte: [3.4, 5.2] }, HAMMAM = { x: 9.0, y: 24.0, w: 6.2, h: 4.2, porte: [11.2, 13.0] };
export const PORTE = { x0: 22, x1: 25.4, y: 34.2 }, ENTREE = { x: 23.7, y: 32.9 };
export const COMPTOIR = { x: 17.6, y: 26.4, w: 4.6, h: 0.9 }, CABINES = { x: 26.2, y: 23.6, w: 4.6, h: 1.4 };
export const CHAISE = { x: 32.4, y: 13.0, w: 1.2, h: 1.0, z: 1.75 };                        // le maître-nageur
export const TOUR = { x: 36.0, y: 5.6, w: 8.0, h: 2.6 };
/* Les plongeoirs : le pied de l'échelle (où l'on appuie), le bout de la planche (d'où l'on part) et sa hauteur. */
export const PLONGEOIRS = [
  { id: 0, nom: "1", x: 36.9, pied: 8.55, bout: 9.7, z: 0.7 },
  { id: 1, nom: "5", x: 40.0, pied: 8.55, bout: 9.9, z: 4.3 },
  { id: 2, nom: "3", x: 43.1, pied: 8.55, bout: 9.8, z: 2.4 },
];
export const TOBO = { x: 45.9, y: 25.6, haut: [47.6, 23.9], z: 3.1, sortie: [46.6, 28.2] };   // le pied des marches, le départ, l'arrivée dans le lagon
export const PLOTS = Array.from({ length: LIGNES }, (_, k) => ({ x: BASSIN.x - 0.55, y: BASSIN.y + (k + 0.5) * BASSIN.h / LIGNES, z: 0.45 }));
export const PALMIERS = [[33.0, 32.9, 3.4], [47.9, 32.6, 3.9], [42.9, 28.95, 3.1], [38.6, 25.3, 3.6], [17.6, 32.6, 2.7], [30.1, 32.6, 2.7], [2.2, 7.0, 3.3], [47.6, 7.4, 3.6]];
export const TRANSATS = [[9, 19.35], [12.2, 19.35], [15.4, 19.35], [27.6, 19.35], [36.2, 19.35], [39.4, 19.35], [42.6, 19.35]];
export const BANCS = [[17.4, 29.2], [29.8, 29.2]], FANIONS = [9.2, 27.8];                     // les bancs du hall ; les fils de fanions du dos crawlé
export const TABLEAU = { x: 12.9, y: 0.7, w: 9.0, h: 2.6 };                                  // le tableau des records, au mur du nord (en cases d'écran)

/* Où l'on s'assoit : `t` "banc", "eau" (dans le bain bouillonnant) ou "transat" ; `z` la hauteur de l'assise. Le numéro voyage. */
export const SIEGES = [
  { t: "eau", x: 34.4, y: 26.6, dir: 0 }, { t: "eau", x: 35.35, y: 26.05, dir: 2 }, { t: "banc", x: 2.9, y: 25.25, z: 0.38, dir: 0 }, { t: "banc", x: 4.5, y: 25.25, z: 0.38, dir: 0 },
  { t: "banc", x: 10.7, y: 24.95, z: 0.5, dir: 0 }, { t: "banc", x: 13.5, y: 24.95, z: 0.5, dir: 0 }, ...BANCS.map(([x, y], k) => ({ t: "banc", x: x + 0.42, y: y + 1.0, z: 0.44, dir: k ? 2 : 3 })),
  ...TRANSATS.map(([x, y]) => ({ t: "transat", x: x + 0.75, y: y - 0.42, z: 0, dir: 0 })),
];
/* ── CE QUE LES HABITANTS EN ONT FAIT (2026-12-24, `piscineProjet.js`) ─────
   `thermes`, `tour`, `tobo` : encore EN TRAVAUX. `equip` : "sport" (le podium), "famille" (le seau), "thermes" (les pierres chaudes) ou null. */
export const TOUT = { thermes: false, tour: false, tobo: false, equip: null, vocation: null, prix: 0, nuit: true, pal: "", nom: "" };
export function variante(e) { if (!e || !e.ouverte) return TOUT; const f = new Set(e.fermes || []); return { thermes: f.has("thermes"), tour: f.has("tour"), tobo: f.has("tobo"), equip: e.equip || null, vocation: e.vocation || null, prix: e.prix | 0, nuit: e.nuit !== false, pal: e.pal || "", nom: e.nom || "" }; }
export const PODIUM = { x: 15.7, y: 5.6, w: 3.74, h: 1.35, colonnes: [[15.0, 6.2], [20.15, 6.2]] };
export const PORTIQUE = { poteaux: [[38.45, 29.0], [41.05, 29.0]] };
export const PIERRES = { dalles: [[9.35, 30.0, 2.4, 1.2], [12.55, 30.0, 2.4, 1.2]], lanternes: [[8.95, 29.5], [12.15, 29.45], [15.3, 29.75], [12.15, 31.6]] };
/* ⚠️ À LA SUITE, jamais au milieu : le numéro d'un siège VOYAGE (`ba`), et deux habitués s'assoient par numéro. `py` : d'où l'on s'en approche. */
const NB_SIEGES = SIEGES.length;
SIEGES.push({ t: "podium", x: 17.57, y: 6.35, z: 1.18, dir: 0 }, { t: "podium", x: 16.32, y: 6.35, z: 0.86, dir: 0 }, { t: "podium", x: 18.82, y: 6.35, z: 0.62, dir: 0 },
  { t: "pierre", x: 10.5, y: 29.97, py: 31.0, z: 0.5, dir: 0 }, { t: "pierre", x: 13.65, y: 29.97, py: 31.0, z: 0.5, dir: 0 });
export const siegePres = (x, y, pris = null, V = TOUT) => { let m = -1, d = 1.25; SIEGES.forEach((s, i) => { if (s.t === "podium" || (s.t === "pierre" && (V.equip !== "thermes" || V.thermes))) return; const q = Math.hypot(s.x - x, ((s.py || s.y) - y) * 0.9); if (q < d && !(pris && pris.has(i))) { d = q; m = i; } }); return m; };
/* La marche du podium pour un rang (1 à 3) au tableau du cent mètres ; `podiumPres` : assez près pour y monter. */
export const marchePodium = (rang) => NB_SIEGES + rang - 1;
export const podiumPres = (x, y, V = TOUT) => V.equip === "sport" && x > PODIUM.x - 0.3 && x < PODIUM.x + PODIUM.w + 0.3 && y > PODIUM.y && y < PODIUM.y + PODIUM.h + 1.4;

/* ── LE SEAU ──────────────────────────────────────────────────────────────
   Quarante-huit secondes RÉELLES : le même chez tous, sans message. Il se remplit, il tremble, il bascule, il se relève. `im` : l'image (0 droit,
   6 renversé) ; `verse` : 0 à 1, ce qui tombe encore. */
export const SEAU = { T: 48, plein: 40, bascule: 43, fini: 46.2, x: 39.75, y: 30.15, rx: 1.5, ry: 0.85 };
export function seauA(s) {
  const u = ((s % SEAU.T) + SEAU.T) % SEAU.T; if (u < SEAU.bascule) return { u, im: 0, verse: 0, tremble: u < SEAU.plein ? 0 : (u - SEAU.plein) / (SEAU.bascule - SEAU.plein), remplit: true };
  const k = (u - SEAU.bascule) / 0.9; if (u < SEAU.fini) return { u, im: Math.min(6, Math.floor(k * k * 7)), verse: k < 0.72 ? 0 : Math.min(1, (SEAU.fini - u) / 1.1), tremble: 0, remplit: false };
  const v = (u - SEAU.fini) / (SEAU.T - SEAU.fini); return { u, im: Math.max(0, Math.round(6 * (1 - v) * (1 - v))), verse: 0, tremble: 0, remplit: true };
}
export const sousLeSeau = (x, y) => ((x - SEAU.x) / SEAU.rx) ** 2 + ((y - SEAU.y) / SEAU.ry) ** 2 < 1;

const dansR = (R, x, y, e = 0) => x >= R.x - e && x < R.x + R.w + e && y >= R.y - e && y < R.y + R.h + e;
const dansE = (E, x, y, k = 1) => ((x - E[0]) / (E[2] * k)) ** 2 + ((y - E[1]) / (E[3] * k)) ** 2 < 1;
/* L'eau sous un pied : { id, prof } ou null. */
export function eauA(x, y) {
  if (dansR(BASSIN, x, y)) return { id: "bassin", prof: 1.1 };
  if (dansR(FOSSE, x, y)) return { id: "fosse", prof: 2.4 };
  if (dansR(FROID, x, y)) return { id: "froid", prof: 1.0 };
  if (dansE(JACUZZI, x, y)) return { id: "jacuzzi", prof: 0.7 };
  if (LAGON.some((E) => dansE(E, x, y)) && !dansE(ILE, x, y)) return { id: "lagon", prof: 0.9 };
  return null;
}
export function salleA(x, y) { return y < CLOISON.y ? "nef" : x < REFENDS[0].x + EP / 2 ? (dansR(SAUNA, x, y) ? "sauna" : dansR(HAMMAM, x, y) ? "hammam" : "thermes") : x < REFENDS[1].x + EP / 2 ? "hall" : "lagon"; }

/* Un point est-il plein ? `x, y` : le pied. Les murs, puis le mobilier ; l'eau n'arrête personne. */
const PLEINS = [
  { x: COMPTOIR.x, y: COMPTOIR.y, w: COMPTOIR.w, h: COMPTOIR.h }, { x: CABINES.x, y: CABINES.y - 1.4, w: CABINES.w, h: CABINES.h + 1.2 }, CHAISE,
  { x: TOUR.x, y: TOUR.y, w: 0.5, h: 2.6 }, { x: 39.0, y: TOUR.y, w: 2.0, h: 2.6 }, { x: TOUR.x + 7.5, y: TOUR.y, w: 0.5, h: 2.6 },
  { x: 46.4, y: 22.4, w: 2.8, h: 2.7 }, ...TRANSATS.map(([x, y]) => ({ x, y: y - 0.45, w: 1.9, h: 0.85 })),
  ...BANCS.map(([x, y]) => ({ x, y, w: 0.8, h: 2.4 })), { x: 1.0, y: 11.0, w: 0.9, h: 3.2 }, { x: 1.0, y: 15.4, w: 0.9, h: 1.7 },   // les planches, les bouées
];
/* Ce que les travaux barrent et ce que l'équipement encombre. ⚠️ Les barrières tiennent dans la PORTE, pas dans la salle : on ne peut pas être dedans. */
function pleinPlus(x, y, V) {
  if (V.thermes) { const [a, b] = CLOISON.portes[0], r = REFENDS[0]; if (y > CLOISON.y - 0.35 && y < CLOISON.y + 0.6 && x > a - 0.1 && x < b + 0.1) return true; if (y > r.porte[0] - 0.2 && y < r.porte[1] + 0.2 && x > r.x - 0.3 && x < r.x + EP + 0.35) return true; }
  if (V.tour && x > 35.1 && x < 44.9 && y < 8.72) return true;
  if (V.tobo && x > 44.0 && y > CLOISON.y && y < 25.75) return true;
  if (V.equip === "sport") { if (dansR(PODIUM, x, y, 0.05)) return true; for (const [px, py] of PODIUM.colonnes) if (Math.hypot(x - px, y - py) < 0.42) return true; }
  if (V.equip === "famille") for (const [px, py] of PORTIQUE.poteaux) if (Math.hypot(x - px, y - py) < 0.30) return true;
  if (V.equip === "thermes" && !V.thermes) { for (const [a, b, w, h] of PIERRES.dalles) if (x > a - 0.05 && x < a + w + 0.05 && y > b - 0.05 && y < b + h + 0.05) return true; for (const [px, py] of PIERRES.lanternes) if (Math.hypot(x - px, y - py) < 0.30) return true; }
  return false;
}
/* Devant une barrière : de quoi dire pourquoi c'est fermé. */
export const travauxPres = (x, y, V = TOUT) => (V.tour && x > 33.9 && x < 46.1 && y < 9 && y > 4.6) || (V.tobo && x > 43.4 && y > 25.2 && y < 27) || (V.thermes && ((x > 6.8 && x < 11.2 && y > 20.7 && y < CLOISON.y) || (x > 16.4 && x < 17.8 && y > 27.4 && y < 31)));
export function plein(x, y, V = TOUT) {
  if (V !== TOUT && pleinPlus(x, y, V)) return true;
  if (x < 1.15 || x > W - 1.15 || y < 5.35) return true;
  if (y > PORTE.y - 0.35 && !(x > PORTE.x0 + 0.1 && x < PORTE.x1 - 0.1 && y < PORTE.y + 0.5)) return true;
  if (y > CLOISON.y - 0.35 && y < CLOISON.y + 0.25 && !CLOISON.portes.some(([a, b]) => x > a + 0.25 && x < b - 0.25)) return true;
  if (y > CLOISON.y) for (const r of REFENDS) if (x > r.x - 0.25 && x < r.x + EP + 0.25 && !(y > r.porte[0] + 0.15 && y < r.porte[1] - 0.1)) return true;
  for (const S of [SAUNA, HAMMAM]) if (dansR(S, x, y, 0.2)) {       // des murets : on entre par le sud
    const bord = x < S.x + 0.2 || x > S.x + S.w - 0.2 || y < S.y + 0.9 || y > S.y + S.h - 0.2;
    if (bord && !(y > S.y + S.h - 0.3 && x > S.porte[0] + 0.2 && x < S.porte[1] - 0.2)) return true;
  }
  for (const R of PLEINS) if (dansR(R, x, y, 0.05)) return true;
  for (const [px, py] of PALMIERS) if (Math.hypot(x - px, (y - py) * 1.3) < 0.42) return true;
  return dansE(ILE, x, y, 0.55);
}
/* La hauteur du sol : les plots de départ. */
export const plotPres = (x, y) => PLOTS.findIndex((p) => Math.abs(p.x - x) < 1.1 && Math.abs(p.y - y) < BASSIN.h / LIGNES / 2);
export const plongeoirPres = (x, y, V = TOUT) => V.tour ? null : PLONGEOIRS.find((p) => Math.abs(p.x - x) < 0.8 && Math.abs(p.pied - y) < 0.75) || null;
export const toboPres = (x, y, V = TOUT) => !V.tobo && Math.hypot(TOBO.x - x, TOBO.y - y) < 1.25;
export const cabinePres = (x, y) => x > CABINES.x - 0.3 && x < CABINES.x + CABINES.w + 0.3 && Math.abs(y - CABINES.y - 1.7) < 1.2;
export const sortiePres = (x, y) => x > PORTE.x0 - 0.3 && x < PORTE.x1 + 0.3 && y > PORTE.y - 1.5;
export const caissePres = (x, y) => x > COMPTOIR.x - 0.4 && x < COMPTOIR.x + COMPTOIR.w + 0.4 && y > COMPTOIR.y + 0.8 && y < COMPTOIR.y + 2.2;
export const PASSAGES = () => ({ W, H, BASSIN, LIGNES, FOSSE, LAGON, ILE, JACUZZI, FROID, CLOISON, REFENDS, EP, SAUNA, HAMMAM, PORTE, COMPTOIR, CABINES, CHAISE, TOUR, PLONGEOIRS, TOBO, PLOTS, PALMIERS, TRANSATS, BANCS, FANIONS, TABLEAU });

/* ── LA COURSE ────────────────────────────────────────────────────────────
   Cent mètres : un aller, un virage, un retour. UN SEUL GESTE (E, espace ou le doigt), au rythme du crawl : la main entre dans l'eau, on
   appuie. `phase` avance à la cadence ; juste sur le temps, la vitesse monte ; à contretemps, elle retombe ; ne rien faire, on avance quand
   même. Le virage : un appui dans la dernière case avant le mur donne une vraie poussée. Pas de temps fixe côté réseau : chacun nage chez
   soi et envoie son TEMPS ; l'hôte tient le tableau. */
export const COURSE = { decompte: 3.2, vMin: 1.55, vMax: 3.05, cadence: 1.12, juste: 0.13, bon: 0.24, virage: 1.5, longueur: BASSIN.w - 0.9 };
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
export function posCourse(c) { const L = COURSE.longueur, a = c.d <= L ? c.d : 2 * L - c.d; return { x: BASSIN.x + 0.45 + a, y: PLOTS[c.ligne].y, dir: c.longueur ? 2 : 3 }; }
export const chrono = (s) => { const m = Math.floor(s / 60), r = s - m * 60; return (m ? m + ":" + (r < 10 ? "0" : "") : "") + r.toFixed(2); };

/* ── LES PLONGEONS ────────────────────────────────────────────────────────
   Un bouton : appuyer saute, tenir groupe (on tourne vite), lâcher s'ouvre (on tourne à peine). Entrer droit, la tête ou les pieds. */
export const PLONGEON = { g: 10.5, saut: 3.6, vite: 2.55, lent: 0.22, elan: 0.18 };
export function departPlongeon(p) { return { p, t: 0, a: 0, z: p.z, vz: PLONGEON.saut + p.id * 0.0, y: p.bout, tenu: false, tours: 0, fin: 0, note: null }; }
export function pasPlongeon(s, dt, tenu) {
  if (s.fin) return null;
  s.t += dt; s.tenu = tenu && s.t > 0.10; s.vz -= PLONGEON.g * dt; s.z += s.vz * dt; s.y += dt * 1.15;
  s.a += dt * (s.tenu ? PLONGEON.vite : s.a > 0.05 ? PLONGEON.lent : 0);   // sans grouper, on tombe droit, les pieds devant
  if (s.z <= -0.15) { s.fin = s.t; s.note = notePlongeon(s); return "eau"; }
  return null;
}
/* La note : la hauteur, les demi-tours, et surtout l'entrée. `ecart` : à quelle fraction de demi-tour on est d'être droit (0 droit, 1 à plat). */
export function notePlongeon(s) {
  const demi = Math.round(s.a * 2), ecart = Math.min(1, Math.abs(s.a * 2 - demi) * 2), propre = 1 - ecart;
  const base = 1.6 + Math.min(5.4, demi * 1.35) + s.p.z * 0.42, total = Math.max(0.5, Math.min(10, base * (0.35 + 0.65 * propre) + (propre > 0.80 ? 1.2 : 0)));
  const j = [-0.5, 0, 0.5].map((d, i) => Math.max(0, Math.min(10, Math.round((total + d * (0.4 + ((demi + i) % 2) * 0.6)) * 2) / 2)));
  return { demi, ecart, tete: demi % 2 === 1, plat: ecart > 0.62, juges: j, total: Math.round((j[0] + j[1] + j[2]) / 3 * 10) / 10, gerbe: 0.35 + ecart * 1.1 + s.p.z * 0.10 };
}

/* ── LE TOBOGGAN ──────────────────────────────────────────────────────────
   Vu de l'intérieur. Le tube serpente (`courbe`) ; le corps monte dans les virages ; se pencher du bon côté garde la vitesse. `s` : l'abscisse, en mètres. */
export const TUBE = { long: 92, v0: 7, vMax: 17 };
export const courbe = (s) => 0.9 * Math.sin(s * 0.085) + 0.65 * Math.sin(s * 0.047 + 1.3) + 0.25 * Math.sin(s * 0.19 + 0.4);
export const pente = (s) => 0.55 + 0.35 * Math.sin(s * 0.06 + 2.2);
export function departTube() { return { s: 0, v: TUBE.v0, a: 0, va: 0, t: 0, fin: 0, tours: 0 }; }
/* Où court le filet d'eau dans le tube (0 en bas, positif vers la droite) : il monte à l'extérieur du virage, et c'est là qu'on glisse le mieux. */
export const filet = (s, v) => -Math.atan(courbe(s) * v * v * 0.0050);
/* Réglé par simulation (2026-12-22, `verify-bains`) : ne rien faire 13 s, se pencher avec un quart de seconde de retard 9 s, parfait 8,75 s. */
export function pasTube(q, dt, appui) {                            // `appui` : −1, 0 ou 1
  if (q.fin) return null;
  q.t += dt; const c = courbe(q.s), f = -c * q.v * q.v * 0.030;      // la force du virage pousse vers l'extérieur, plus haut que l'eau
  q.va += (f * 2.5 + appui * 7 - Math.sin(q.a) * 6 - q.va * 5 - (Math.abs(q.a) > 1.5 ? Math.sign(q.a) * (Math.abs(q.a) - 1.5) * 90 : 0)) * dt; q.a += q.va * dt;
  q.juste = Math.abs(q.a - filet(q.s, q.v));                       // l'écart à l'eau : hors du filet, on frotte
  q.v += (pente(q.s) * 5.2 - 0.17 * q.v - Math.min(1.5, Math.max(0, q.juste - 0.22)) * 4.4) * dt; q.v = Math.max(4.5, Math.min(TUBE.vMax, q.v)); q.s += q.v * dt;
  if (q.s >= TUBE.long) { q.fin = q.t; return "eau"; }
  return null;
}

/* ── LES THERMES ──────────────────────────────────────────────────────────
   Chaud, vapeur, froid : trois jauges locales, qui ne servent qu'à se voir (les joues, la buée, la chair de poule). Le tour complet s'écrit. */
export const THERMES = { sauna: 14, hammam: 14, froid: 4 };
export function pasThermes(t, dt, salle, eau) {
  const q = t || { chaud: 0, froid: 0, fait: {} }, dansChaud = salle === "sauna" || salle === "hammam" || eau === "jacuzzi";
  q.chaud = Math.max(0, Math.min(1, q.chaud + dt * (dansChaud ? 1 / 12 : eau === "froid" ? -0.8 : -1 / 40)));
  q.froid = Math.max(0, Math.min(1, q.froid + dt * (eau === "froid" ? 0.7 : -0.35)));
  let ev = null; const lieu = salle === "sauna" || salle === "hammam" ? salle : eau === "froid" ? "froid" : null;
  if (lieu) { q.fait[lieu] = (q.fait[lieu] || 0) + dt; if (["sauna", "hammam", "froid"].every((k) => (q.fait[k] || 0) >= THERMES[k])) { q.fait = {}; ev = "tour"; } else if (q.fait[lieu] >= THERMES[lieu] && q.fait[lieu] - dt < THERMES[lieu]) ev = lieu; }
  q.ev = ev; return q;
}

/* ── LES HABITUÉS ─────────────────────────────────────────────────────────
   `s` : la seconde du jour réel. Deux longueurs de crawl, une bouée au lagon, un bain bouillonnant, un lecteur sur transat ; le soir, moins. */
export const HABITUES = [
  { id: "ligne2", g: "m", o: 4, m: 1, act: "nage", ligne: 1, v: 1.35 }, { id: "ligne5", g: "f", o: 2, m: 3, act: "nage", ligne: 4, v: 1.62 },
  { id: "bouee", g: "f", o: 5, m: 2, act: "bouee" }, { id: "bain", g: "m", o: 7, m: 4, act: "assis", x: 33.4, y: 25.65, dir: 3 },
  { id: "lecture", g: "f", o: 1, m: 0, act: "siege", siege: 11 }, { id: "vapeur", g: "m", o: 2, m: 5, act: "siege", siege: 5 },   // sur un transat ; au hammam
  { id: "marche", g: "m", o: 3, m: 2, act: "marche" },
];
/* 2026-12-24 — la vocation amène du monde : des nageurs, des bouées, ou des frileux. */
export const HABITUES_PLUS = {
  sport: [{ id: "ligne1", g: "f", o: 6, m: 0, act: "nage", ligne: 0, v: 1.78 }, { id: "ligne6", g: "m", o: 1, m: 4, act: "nage", ligne: 5, v: 1.52 }],
  famille: [{ id: "bouee2", g: "m", o: 3, m: 5, act: "bouee", dec: 2.1 }, { id: "bouee3", g: "f", o: 0, m: 3, act: "bouee", dec: 4.2 }],
  thermes: [{ id: "bain2", g: "f", o: 3, m: 1, act: "siege", siege: 1 }, { id: "sauna2", g: "m", o: 5, m: 0, act: "siege", siege: 3 }],
};
export const PERSONNEL = [{ id: "caisse", g: "f", o: 6, x: 19.9, y: 26.0, dir: 0 }, { id: "guet", g: "m", o: 0, x: CHAISE.x + 0.6, y: CHAISE.y + 0.95, z: CHAISE.z, dir: 0 }];
export function habitueA(h, s) {
  if (h.act === "nage") { const L = BASSIN.w - 1.4, T = 2 * L / h.v + 5, u = (s + h.ligne * 13.7) % T, va = L / h.v; const y = PLOTS[h.ligne].y;
    if (u < va) return { x: BASSIN.x + 0.7 + u * h.v, y, dir: 3, nage: true, ph: s * 1.05 }; if (u < va + 2.5) return { x: BASSIN.x + 0.7 + L, y, dir: 0, eau: true, ph: s };
    if (u < 2 * va + 2.5) return { x: BASSIN.x + 0.7 + L - (u - va - 2.5) * h.v, y, dir: 2, nage: true, ph: s * 1.05 }; return { x: BASSIN.x + 0.7, y, dir: 0, eau: true, ph: s }; }
  if (h.act === "bouee") { const a = s / 23 + (h.dec || 0); return { x: 39.6 + 3.0 * Math.cos(a) + 0.5 * Math.sin(s / 7), y: 31.2 + 0.75 * Math.sin(a * 1.3), dir: 0, bouee: true, ph: s }; }
  if (h.act === "marche") {                                          // le tour des plages, avec des arrêts au bord
    const P = [[33.0, 20.6, 6], [31.8, 16.6, 0], [31.8, 8.0, 5], [20.0, 7.6, 7], [4.4, 7.8, 3], [4.2, 20.6, 6], [18.0, 20.6, 4]], V = 1.5; let T = 0; const seg = P.map((p, i) => { const q = P[(i + 1) % P.length], d = Math.hypot(q[0] - p[0], q[1] - p[1]) / V, r = { p, q, a: T, b: T + p[2], c: T + p[2] + d }; T = r.c; return r; });
    const u = s % T, g = seg.find((r) => u < r.c); if (u < g.b) return { x: g.p[0], y: g.p[1], dir: g.p[1] < 9 ? 0 : g.p[1] > 18 ? 1 : 3, ph: s };
    const k = (u - g.b) / Math.max(1e-6, g.c - g.b), dx = g.q[0] - g.p[0], dy = g.q[1] - g.p[1]; return { x: g.p[0] + dx * k, y: g.p[1] + dy * k, dir: Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 3 : 2) : dy > 0 ? 0 : 1, moving: true, ph: s }; }
  if (h.act === "siege") { const z = SIEGES[h.siege]; return { x: z.x, y: z.y, dir: z.dir, siege: h.siege, ph: s }; }
  return { x: h.x, y: h.y, dir: h.dir, eau: true, ph: s };
}
/* Qui est là à cette minute du jeu : les habitués partent à 22 h ; les joueurs, eux, restent la nuit si le dossier le dit (`nuit`, `PP.porteOuverte`). */
const PARTENT = ["marche", "lecture", "ligne2"];                       // ceux qu'une entrée payante décourage, dans l'ordre
export function habituesA(min, V = TOUT) {
  let L = V.vocation ? [...HABITUES, ...HABITUES_PLUS[V.vocation]] : HABITUES;
  L = min >= 480 && min < 1200 ? L : min >= 1200 && min < 1320 ? L.filter((h) => h.act !== "marche" && h.id !== "ligne2") : min >= 390 && min < 480 ? HABITUES.slice(0, 2) : [];
  if (V.thermes) L = L.filter((h) => !(h.act === "siege" && SIEGES[h.siege].x < REFENDS[0].x && SIEGES[h.siege].y > CLOISON.y));
  const n = V.prix >= 5 ? 3 : V.prix ? 1 : 0; return n ? L.filter((h) => PARTENT.indexOf(h.id) < 0 || PARTENT.indexOf(h.id) >= n) : L;
}

/* ── CE QUI VOYAGE ET CE QUI RESTE ────────────────────────────────────────
   Le geste : ["c", d, phase] la course, ["p", z, angle, groupé] le plongeon, ["t"] dans le tube. Le maillot : `!n` au bout de `look`. */
export const MAILLOTS = [{ id: "marine", c: "#21406e", d: "#f3ead2" }, { id: "corail", c: "#d9483b", d: "#fbe9c6" }, { id: "raye", c: "#f2ead6", d: "#23508a", raye: true }, { id: "canari", c: "#eeb52e", d: "#7a3d1c" }, { id: "sapin", c: "#1f7f86", d: "#f0a63c" }, { id: "pois", c: "#7b3f8c", d: "#fbe3ee", pois: true }];
export const lookMaillot = (look) => { const m = typeof look === "string" ? /!(\d)$/.exec(look) : null; return m ? MAILLOTS[+m[1] % MAILLOTS.length] : null; };
export const avecMaillot = (look, n) => (look || "").replace(/!\d$/, "") + "!" + (n | 0) % MAILLOTS.length;
/* Les records, dans l'état partagé (`shared.bains`) : trois tableaux de cinq, un seul résultat par joueur, le meilleur. */
export const EPREUVES = ["course", "plongeon", "tube"], mieux = (e, a, b) => (e === "plongeon" ? a > b : a < b);
export function migrerBains(b) {
  const r = {}; for (const e of EPREUVES) r[e] = (Array.isArray(b && b[e]) ? b[e] : []).filter((q) => q && q.id != null && Number.isFinite(q.v)).map((q) => ({ id: String(q.id), n: String(q.n || "?").slice(0, 16), v: +q.v })).slice(0, 5);
  const f = b && b.fant; if (f && r.course[0] && r.course[0].id === String(f.id) && Array.isArray(f.d)) r.fant = { id: String(f.id), g: f.g === "f" ? "f" : "m", o: f.o | 0, d: tracePropre(f.d) };   // 2026-12-24 — la nage du recordman, pour nager à côté
  return r;
}
/* Le parcours d'une course : la distance toutes les demi-secondes, en dixièmes de case (des entiers : trois cents octets). */
export const tracePropre = (d) => (Array.isArray(d) ? d.slice(0, 250).map((v) => Math.max(0, Math.min(520, Math.round(+v) || 0))) : []);
export const plausible = (e, v) => Number.isFinite(v) && (e === "course" ? v > 14 && v < 120 : e === "plongeon" ? v >= 0 && v <= 10 : e === "tube" ? v > 4 && v < 40 : false);
export function inscrire(b, e, id, n, v, nage = null) {
  const t = migrerBains(b); if (!EPREUVES.includes(e) || !plausible(e, v)) return { b: t, rang: 0 };
  const moi = t[e].find((q) => q.id === String(id)); if (moi && !mieux(e, v, moi.v)) return { b: t, rang: 0 };
  t[e] = [...t[e].filter((q) => q.id !== String(id)), { id: String(id), n: String(n || "?").slice(0, 16), v: Math.round(v * 100) / 100 }].sort((x, y) => (mieux(e, x.v, y.v) ? -1 : 1)).slice(0, 5);
  const rang = t[e].findIndex((q) => q.id === String(id)) + 1;
  if (e === "course" && rang === 1) { if (nage && Array.isArray(nage.d) && nage.d.length > 8) t.fant = { id: String(id), g: nage.g === "f" ? "f" : "m", o: nage.o | 0, d: tracePropre(nage.d) }; else delete t.fant; }
  return { b: t, rang };
}
