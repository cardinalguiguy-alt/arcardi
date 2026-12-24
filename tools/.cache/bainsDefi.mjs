/* =============================================================================
   bainsDefi.js — LES DÉFIS DES HABITUÉS, PUR : QUI, QUAND, ET CE QU'ILS VALENT (2026-12-24).
   -----------------------------------------------------------------------------
   Guillaume : « se faire défier par des plongeurs et nageurs parfois, pas tout le temps. »
   Cinq habitués. Trois viennent se mettre sur le plot d'à côté et proposent un cent mètres ; deux montent au plongeoir, plongent, et attendent dans l'eau qu'on fasse mieux.
   ⚠️ PARFOIS : ON TIRE UNE FOIS PAR OCCASION (la fin d'une course, la fin d'un plongeon, l'arrivée au bord), jamais à chaque image : un tirage relancé finit toujours par
      réussir (docs/PIEGES.md). Et quatre minutes au moins entre deux propositions, dix après un refus.
   ⚠️ ILS JOUENT À NOTRE NIVEAU, PAS CONTRE NOUS : le temps ou la note qu'ils feront est décidé AVANT le départ, autour de notre propre record. Rien ne change en route : un
      adversaire qui ralentit parce qu'on est derrière, ça se sent, et ça gâche la victoire.
   Le jeu (marcher, nager, plonger, parler) est dans `bainsDefiJeu.js` ; les phrases dans `fermeStrings.js` (`bains.defi`).
   ========================================================================== */
import * as B from "./bains.mjs";
/* `k` : la discipline. Le nageur : `a`, son allure (positif, il part trop vite ; négatif, il finit fort). Le plongeur : `p`, sa planche ; `n`, l'élan qu'il prend. `m`, `plus` : maillot, lunettes et bonnet. */
export const ADVERSAIRES = [
  { id: "paulette", nom: "Paulette", k: "course", g: "f", o: 7, m: "g", plus: 3, a: -0.05 }, { id: "enzo", nom: "Enzo", k: "course", g: "m", o: 4, m: "2", plus: 1, a: 0.07 }, { id: "naima", nom: "Naïma", k: "course", g: "f", o: 3, m: "c", plus: 3, a: 0.015 },
  { id: "gaspard", nom: "Gaspard", k: "plongeon", g: "m", o: 6, m: "9", plus: 0, p: 1, n: 2 }, { id: "colombe", nom: "Colombe", k: "plongeon", g: "f", o: 2, m: "e", plus: 0, p: 2, n: 0 },
];
/* `chance` : par occasion. `entre`, `refus` : secondes réelles entre deux propositions. `patience` : ce qu'il attend sur son plot ; `atoi` : le temps qu'on a pour plonger à son tour. */
export const DEFI = { chance: { course: 0.45, note: 0.35, bord: 0.30 }, entre: 240, refus: 600, patience: 45, atoi: 90, marche: 3.4, nage: 2.7 };
/* Le défi que cette occasion apporte, ou null. `r1`, `r2` : deux tirages ; `dernier` : qui est venu la dernière fois (jamais deux fois de suite le même). */
export function tirer(occasion, k, r1, r2, dernier) { if (r1 >= (DEFI.chance[occasion] || 0)) return null; const L = ADVERSAIRES.filter((q) => q.k === k && q.id !== dernier); return L[Math.floor(r2 * L.length) % L.length] || null; }
/* Son temps, décidé d'avance : entre 4 % plus vite et 6 % moins vite que mon record ; sans record, un temps de bon dimanche. */
export const tempsVise = (rec, r) => Math.max(16.5, Math.min(34, (rec || 25) * (0.96 + 0.10 * r)));
export const noteVisee = (rec, r) => Math.max(5, Math.min(9.4, (rec || 7) - 1.6 + 1.9 * r));
/* Où il en est, `t` secondes après le départ, pour un temps total `T` : la même forme que ma course (`B.departCourse`), pour que le même dessin le nage. */
export function nageDe(c, t, T, a) {
  const D = 2 * B.COURSE.longueur, u = Math.max(0, Math.min(1, t / T)); c.t = t; c.d = D * (u + a * Math.sin(Math.PI * u)); c.longueur = c.d > B.COURSE.longueur ? 1 : 0; c.phase = Math.max(0, t) * B.COURSE.cadence * (1.02 + a * 2.2 * Math.cos(Math.PI * u)); return c;
}
/* Combien de temps il doit rester groupé, depuis la planche `p` avec l'élan `n`, pour une note au plus près de `vise` : on essaie, on garde le meilleur. Rend { lache, note }. */
export function tenir(p, n, vise) {
  let m = { lache: 0.4, note: 0, e: 99 }; for (let l = 0.2; l < 2.4; l += 0.02) { const s = B.departPlongeon(p, n); while (!s.fin) B.pasPlongeon(s, 1 / 90, s.t < l); const e = Math.abs(s.note.total - vise) + (s.note.plat ? 4 : 0) + 0.2 * Math.max(0, 2 - s.note.demi); if (e < m.e) m = { lache: l, note: s.note.total, e }; } return m;
}
