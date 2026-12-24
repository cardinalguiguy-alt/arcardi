/* =============================================================================
   bainsGym.js — LA GYM DANS L'EAU (2026-12-24), PUR : LE COURS, SES GESTES, LA NOTE.
   -----------------------------------------------------------------------------
   Guillaume : « une activité de Zumba dans l'eau ? Avec animateur beauf ? » Le voici : Jean-Mi, short à fleurs, micro-casque, sifflet, au bord du lagon.
   ⚠️ LE COURS SE LIT SUR L'HORLOGE RÉELLE (`coursA(Date.now() / 1000)`) : le même chez tous, à l'écart d'horloge près, et rien ne circule. La NOTE, elle, ne
   compare que mes appuis à MON horloge : un ordinateur en avance de deux secondes danse deux secondes plus tôt, et aussi juste.
   ⚠️ LA CHORÉGRAPHIE EST TIRÉE DU NUMÉRO DU COURS : Jean-Mi, les habitués et les amis font tous le même geste au même temps, sans message.
   ========================================================================== */
export const GYM = { T: 240, debut: 14, temps: 60 / 118, mesures: 36 };          // un cours toutes les quatre minutes ; 118 battements par minute
GYM.pas = GYM.temps * 4; GYM.fin = GYM.debut + GYM.mesures * GYM.pas;              // un geste par mesure de quatre temps : 36 gestes, 73 secondes
export const GESTES = ["gauche", "droite", "haut", "bas"];
const h = (a, b) => { let v = Math.imul(a + 11, 0x27d4eb2d) ^ Math.imul(b + 7, 0x165667b1); v ^= v >>> 15; v = Math.imul(v, 0x2c1b3c6d); return (v ^ (v >>> 13)) >>> 0; };
/* Le geste de la mesure `m` du cours `n`. Par phrases de quatre mesures : deux gestes qui alternent, puis une surprise ; la dernière phrase va deux fois plus vite. */
export function gesteDe(n, m) { const p = m >> 2, a = h(n, p) % 4, b = (a + 1 + h(n, p + 50) % 3) % 4, q = m & 3; return q === 0 || q === 2 ? a : q === 1 ? b : h(n, m + 200) % 4; }
/* Où en est le cours à l'instant `s` (secondes réelles). `phase` : "repos", "appel" (il rassemble), "cours", "salut". */
export function coursA(s) {
  const n = Math.floor(s / GYM.T), u = s - n * GYM.T; if (u >= GYM.fin + 5) return { phase: "repos", n, dans: GYM.T - u }; if (u < GYM.debut) return { phase: "appel", n, dans: GYM.debut - u }; if (u >= GYM.fin) return { phase: "salut", n, u: u - GYM.fin };
  const v = (u - GYM.debut) / GYM.pas, m = Math.floor(v); return { phase: "cours", n, m, u: v - m, g: gesteDe(n, m), suite: m + 1 < GYM.mesures ? gesteDe(n, m + 1) : -1, temps: (u - GYM.debut) / GYM.temps, reste: GYM.mesures - m };
}
/* La pose d'un danseur : [décalage de côté, hauteur, bras gauche, bras droit] ; bras : 0 le long du corps, 1 à l'horizontale, 2 en l'air. */
export function pose(c, retard = 0) {
  if (!c || c.phase !== "cours") return c && c.phase === "salut" ? [0, Math.abs(Math.sin(c.u * 6)) * 0.12, 2, 2] : [0, 0, 0, 0];
  const t = Math.max(0, c.temps - retard), b = Math.abs(Math.sin(t * Math.PI)), k = Math.min(1, c.u * 5), g = c.g; return g === 0 ? [-0.34 * k * (0.6 + 0.4 * b), 0.05 * b, 2, 1] : g === 1 ? [0.34 * k * (0.6 + 0.4 * b), 0.05 * b, 1, 2] : g === 2 ? [0, 0.16 * b, 2, 2] : [0, -0.14 * b, 1, 1];
}
/* MA PARTIE : `q` = { n, note: mesures déjà jugées, juste, vu }. Un appui compte pour la mesure en cours s'il vient dans ses premiers 80 %, ou pour la suivante s'il
   la devance d'un cheveu : en musique, on part un peu avant. Rend "juste", "rate", ou null (déjà jugée). */
export const rejoindre = (c) => ({ n: c.n, fait: {}, juste: 0, vu: 0, serie: 0, max: 0 });
export function appuyer(q, c, g) {
  if (!c || c.phase !== "cours" || c.n !== q.n) return null; let m = c.m, but = c.g; if (c.u > 0.86 && c.suite >= 0) { m = c.m + 1; but = c.suite; } if (q.fait[m]) return null; q.fait[m] = 1; q.vu++;
  if (g === but) { q.juste++; q.serie++; q.max = Math.max(q.max, q.serie); return "juste"; } q.serie = 0; return "rate";
}
/* LE FLEXING PRO MAX (2026-12-24, demande de Guillaume : « permettant de faire une combinaison breakdance dans l'eau en soliste vers la fin de la séquence »). Deux mesures avant, Jean-Mi
   l'annonce : qui danse peut le prendre (E, ou le gros bouton) ou l'ignorer. Pendant six mesures, douze flèches, deux fois plus vite que la chorégraphie, et quatre figures qui
   s'enchaînent : l'appui sur les mains, la vrille, la toupie sur la tête, la pose. Deux ratés de suite : on boit la tasse et on retrouve le groupe, sans rien perdre. */
export const SOLO = { offre: 24, de: 27, a: 33, n: 12, figures: ["appui", "vrille", "toupie", "pose"], des: [0, 3, 6, 10] };
export const gesteSolo = (n, i) => (h(n, 400 + i) + (h(n, 399 + i) % 4 === h(n, 400 + i) % 4 && i % 3 ? 1 : 0)) % 4;
/* Où en est le solo du cours : null hors de sa fenêtre ; `avant` : les temps qui restent avant qu'il parte ; `i` la flèche, `u` où l'on en est (0 à 1), `fig` la figure (0 à 3). */
export function soloA(c) {
  if (!c || c.phase !== "cours" || c.m < SOLO.offre || c.m >= SOLO.a) return null; if (c.m < SOLO.de) return { avant: (SOLO.de - c.m - c.u) * 4, i: -1, u: 0, v: -(SOLO.de - c.m - c.u) * 2, fig: -1 };
  const v = (c.m + c.u - SOLO.de) * 2, i = Math.min(SOLO.n - 1, Math.floor(v)); let fig = 0; SOLO.des.forEach((d, k) => { if (i >= d) fig = k; }); return { avant: 0, i, u: v - i, v, fig };
}
export const departSolo = () => ({ fait: {}, juste: 0, suite: 0, rates: 0, vu: -1, fin: null });
/* Un pas du solo : les flèches passées sans appui comptent pour ratées. Rend "tombe" (deux de suite), "fini", ou null. */
export function pasSolo(z, c) {
  if (z.fin) return null; const w = soloA(c); if (!w) return (z.fin = z.juste >= SOLO.n - 3 ? "max" : "fini"); if (w.i < 0) return null;
  while (z.vu < w.i - 1) { z.vu++; if (!z.fait[z.vu]) { z.rates++; z.suite = 0; } } if (z.rates >= 2) return (z.fin = "tombe"); return null;
}
export function appuyerSolo(z, c, g) {
  const w = soloA(c); if (!w || z.fin || w.v < -0.3) return null; let i = Math.max(0, w.i); if (w.i >= 0 && w.u > 0.78 && w.i + 1 < SOLO.n) i++; if (z.fait[i]) return null; z.fait[i] = 1;
  if (g === gesteSolo(c.n, i)) { z.juste++; z.suite++; z.rates = 0; return "juste"; } z.rates++; z.suite = 0; return "rate";
}
/* Le bulletin : sur ce qu'on a eu le temps de danser (on peut arriver en cours de route), et assez pour que ça compte. */
export const bulletin = (q, depuis) => { const n = Math.max(1, GYM.mesures - depuis); return { juste: q.juste, sur: n, part: q.juste / n, compte: n >= 10 && q.juste / n >= 0.55 }; };
