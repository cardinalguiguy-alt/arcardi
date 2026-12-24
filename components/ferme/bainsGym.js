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
/* Le bulletin : sur ce qu'on a eu le temps de danser (on peut arriver en cours de route), et assez pour que ça compte. */
export const bulletin = (q, depuis) => { const n = Math.max(1, GYM.mesures - depuis); return { juste: q.juste, sur: n, part: q.juste / n, compte: n >= 10 && q.juste / n >= 0.55 }; };
