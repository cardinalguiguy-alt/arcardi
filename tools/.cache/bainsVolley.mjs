/* =============================================================================
   bainsVolley.js — LE VOLLEY DE LA PLAGE (2026-12-24), PUR : LE TERRAIN, LE BALLON, LES QUATRE JOUEURS, LE SCORE.
   -----------------------------------------------------------------------------
   Deux contre deux, premier à 7 (deux points d'écart, 9 au plus). Le filet court d'ouest en est : une équipe au sud (0, près de nous), une au nord (1).
   LE BALLON NE VOLE PAS, IL RÉCITE : chaque touche fixe un arc { de, vers, haut, duree } et le ballon le parcourt ; deux clients qui ont le même arc voient
   le même ballon. Une équipe a trois touches ; la première monte vers le filet pour le partenaire, la deuxième (ou la troisième) passe de l'autre côté.
   OÙ JE COMPTE : être sous le ballon quand il arrive (`PORTEE`) suffit à le remonter ; appuyer AU BON MOMENT (`JUSTE`) frappe fort, là où je pousse.
   ⚠️ QUI JUGE QUOI (à plusieurs) : celui qui a lancé la partie est l'arbitre : il tient le score, les remplaçants et les arcs. Mais un humain juge SES touches
   chez lui, là où il voit son ballon, et l'annonce. Un message par touche, jamais plus.
   ========================================================================== */
import { VOLLEY as V } from "./bainsEtages.mjs";
export const PORTEE = 1.25, JUSTE = 0.17, MAIN = 1.35, BUT = 7, PLAFOND = 9, VIT = 4.3;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), MX = (V.x0 + V.x1) / 2, L = V.y1 - V.filet;
/* Les remplaçants ratent : un peu toujours, davantage sur une attaque, et de plus en plus quand l'échange s'étire. Réglé sur deux cents parties simulées (2026-12-24) :
   des échanges de six à huit touches, une partie de trois minutes. */
const RATE = { base: 0.03, attaque: 0.30 };
/* La place d'attente d'un joueur : équipe 0 au sud, 1 au nord ; rang 0 devant (près du filet), 1 derrière. */
export const place = (eq, rang) => ({ x: MX + (rang ? -2.2 : 2.2) * (eq ? -1 : 1), y: V.filet + (eq ? -1 : 1) * (rang ? 4.7 : 2.6) });
export const cote = (y) => (y > V.filet ? 0 : 1);
const dedans = (x, y) => x > V.x0 - 0.1 && x < V.x1 + 0.1 && y > V.y0 - 0.1 && y < V.y1 + 0.1;
/* `joueurs` : quatre { id (un humain) ou bot (son nom), eq, rang }. */
export function creerMatch(joueurs, h = Math.random) {
  return { J: joueurs.map((j) => ({ ...j, ...place(j.eq, j.rang), px: 0, moving: false, dir: j.eq ? 0 : 1, saut: 0 })), pts: [0, 0], sert: 0, tour: 0, phase: "service", t: 0, arc: null, n: 0, eq: 0, touches: 0, der: -1, but: -1, h, touchesDe: {}, echange: 0 };
}
export function ballon(a, t) { const u = clamp(t / a.d, 0, 1.25), k = 4 * a.h * u * (1 - u); return { x: a.x0 + (a.x1 - a.x0) * u, y: a.y0 + (a.y1 - a.y0) * u, z: Math.max(0, a.z0 + (a.z1 - a.z0) * u + k), u }; }
/* Un arc de (x0, y0) à (x1, y1) : assez haut pour passer le filet s'il le traverse, et la durée qui va avec la hauteur (la chute, au ralenti de la plage). */
export function arcVers(x0, y0, z0, x1, y1, force) {
  const traverse = (y0 - V.filet) * (y1 - V.filet) < 0, d = Math.hypot(x1 - x0, y1 - y0); let h = traverse ? 2.6 - 1.5 * force : 2.7 - 0.6 * force; const dur = (0.74 + 0.30 * Math.sqrt(h) + d * 0.035) * (1 - 0.30 * force);
  if (traverse) { const u = clamp((V.filet - y0) / (y1 - y0), 0.05, 0.95); for (let i = 0; i < 20 && z0 + (MAIN - z0) * u + 4 * h * u * (1 - u) < V.haut + 0.45; i++) h += 0.12; }
  return { x0, y0, z0, x1, y1, z1: MAIN, h, d: dur, f: force };
}
const libre = (M, eq, h) => ({ x: V.x0 + 1.0 + h() * (V.x1 - V.x0 - 2.0), y: eq === 0 ? V.filet + 1.6 + h() * (L - 2.3) : V.filet - 1.6 - h() * (L - 2.3) });
/* Qui va chercher ce ballon ? Dans l'équipe d'arrivée, le plus proche du point de chute, jamais celui qui vient de toucher ; un humain a la priorité quand c'est presque égal. */
export function receveur(M, a, eq) { let m = -1, d = 1e9; M.J.forEach((j, i) => { if (j.eq !== eq || i === M.der) return; const q = Math.hypot(j.x - a.x1, j.y - a.y1) - (j.bot ? 0 : 1.2); if (q < d) { d = q; m = i; } }); return m; }
function lancer(M, i, vx, vy, force) {
  const j = M.J[i], z = M.phase === "service" ? 1.5 : MAIN + (force > 0.6 ? 0.5 : 0), a = arcVers(j.x, j.y, z, vx, vy, force); M.arc = a; M.t = 0; M.n++; M.der = i; const eq = cote(vy); if (eq !== j.eq) { M.touches = 0; M.der = -1; } else M.touches++; M.eq = eq; M.phase = "jeu"; j.saut = force > 0.6 ? 1 : 0.4; M.touchesDe[i] = (M.touchesDe[i] || 0) + 1; M.echange++; M.but = receveur(M, a, eq); M.vise = null; return { k: "touche", i, force };
}
/* Le service : au joueur dont c'est le tour. `vise` : −1, 0, 1 (gauche, tout droit, droite). */
export const serveur = (M) => M.J.findIndex((j) => j.eq === M.sert && j.rang === (M.tour >> 1) % 2);
export function servir(M, vise = null, force = 0.2) { const i = serveur(M), j = M.J[i], o = 1 - j.eq, p = libre(M, o, M.h); if (vise != null) p.x = clamp(MX + vise * 4.4 + (M.h() - 0.5), V.x0 + 0.6, V.x1 - 0.6); return lancer(M, i, p.x, p.y, force); }
/* Une touche du joueur `i` : `q` = { juste (0 à 1 : la justesse), vx, vy (où il pousse) } ; un ballon seulement remonté va au partenaire, ou de l'autre côté au dernier contact. */
export function toucher(M, i, q) {
  const j = M.J[i], sud = j.eq === 0 ? 1 : -1, der = M.touches >= 2, attaque = q.juste > 0.45 && (M.touches >= 1 || q.attaque) || der;
  if (!attaque) { const p = M.J.findIndex((o, k) => o.eq === j.eq && k !== i), o = M.J[p]; return lancer(M, i, clamp((o.x + MX) / 2 + (M.h() - 0.5) * 1.6, V.x0 + 1, V.x1 - 1), V.filet + sud * (1.7 + M.h() * 0.9), 0); }
  const f = der && q.juste <= 0.45 ? 0.12 : 0.35 + 0.65 * q.juste, x = q.vx == null ? V.x0 + 1 + M.h() * (V.x1 - V.x0 - 2) : clamp(MX + q.vx * 4.9 + (M.h() - 0.5) * (1.6 - q.juste), V.x0 + 0.35, V.x1 - 0.35), y = V.filet - sud * (q.vy == null ? 1.8 + M.h() * (L - 2.4) : clamp(3.7 - sud * q.vy * 2.4 + (M.h() - 0.5) * 1.2, 1.3, L - 0.4));
  return lancer(M, i, x, y, f);
}
function point(M, eq, pourquoi) { M.pts[eq]++; if (M.sert !== eq) { M.sert = eq; M.tour++; } M.phase = "point"; M.t = 0; M.echangeFin = M.echange; M.echange = 0; const [a, b] = M.pts, fini = (Math.max(a, b) >= BUT && Math.abs(a - b) >= 2) || Math.max(a, b) >= PLAFOND; if (fini) M.phase = "fin"; return { k: fini ? "fin" : "point", eq, pourquoi }; }
/* UN PAS (chez l'arbitre). `humains(i)` rend { x, y } d'un humain ; ses touches arrivent par `toucher`, appelée du dehors, et `attend` dit s'il a encore le droit d'en envoyer une.
   Rend la liste de ce qui s'est passé. ⚠️ `M.suit` : on n'est pas l'arbitre ; les remplaçants marchent et le ballon vole, mais rien ne se décide ici. */
export function pas(M, dt, humains, attend) {
  const ev = []; M.t += dt; M.J.forEach((j, i) => { j.saut = Math.max(0, j.saut - dt * 2.4); if (!j.bot) { const p = humains(i); if (p) { j.x = p.x; j.y = p.y; } } });
  const va = (j, x, y, v) => { const d = Math.hypot(x - j.x, y - j.y); if (d < 0.05) { j.moving = false; return; } const p = Math.min(d, v * dt), nx = j.x + (x - j.x) / d * p, ny = j.y + (y - j.y) / d * p; j.dir = Math.abs(x - j.x) > Math.abs(y - j.y) ? (x > j.x ? 3 : 2) : y > j.y ? 0 : 1; j.x = nx; j.y = j.eq === 0 ? Math.max(V.filet + 0.7, ny) : Math.min(V.filet - 0.7, ny); j.moving = true; };
  if (M.phase === "service") { const s = serveur(M); M.J.forEach((j, i) => { if (!j.bot) return; const p = i === s ? { x: MX + (j.eq ? 1.5 : -1.5), y: j.eq ? V.y0 + 0.9 : V.y1 - 0.9 } : place(j.eq, j.rang); va(j, p.x, p.y, 3); if (!j.moving) j.dir = j.eq ? 0 : 1; }); if (M.suit) return ev; if (M.J[s].bot && M.t > 1.7) ev.push(servir(M)); else if (!M.J[s].bot && M.t > 9) ev.push(servir(M)); return ev; }
  if (M.phase === "point") { M.J.forEach((j) => { j.moving = false; }); if (M.t > 1.9 && !M.suit) { M.phase = "service"; M.t = 0; M.arc = null; M.der = -1; M.touches = 0; } return ev; }
  if (M.phase === "fin") { M.J.forEach((j) => { j.moving = false; }); return ev; }
  const a = M.arc; M.J.forEach((j, i) => { if (!j.bot) return; if (i === M.but) va(j, a.x1, a.y1 + (j.eq ? -0.15 : 0.15), VIT); else { const p = place(j.eq, j.eq === M.eq ? 0 : j.rang); va(j, p.x, p.y, 2.6); if (!j.moving) j.dir = j.eq ? 0 : 1; } });
  if (M.t >= a.d && !M.suit) {
    const i = M.but, j = M.J[i], hors = !dedans(a.x1, a.y1);
    if (j && j.bot) { const d = Math.hypot(j.x - a.x1, j.y - a.y1), rate = RATE.base + (M.touches === 0 && M.echange > 1 ? RATE.attaque * (0.3 + (a.f || 0)) : 0) + Math.min(0.15, M.echange * 0.008); const jete = M.jete === M.n; M.jete = M.n;   // un seul tirage par ballon : retiré à chaque image, il finissait toujours par réussir
      if (!jete && !hors && d < 1.0 && M.h() > rate) { ev.push(toucher(M, i, { juste: M.touches >= 1 ? 0.35 + M.h() * 0.65 : 0 })); return ev; } }
    if (j && !j.bot && attend && attend(i, M.t - a.d)) return ev;                         // sa touche est peut-être en route
    if (M.t > a.d + 0.12) { const eq = hors ? (M.der >= 0 ? 1 - M.J[M.der].eq : M.eq) : 1 - M.eq; ev.push(point(M, eq, hors ? "dehors" : "sable")); M.sable = { x: a.x1, y: a.y1 }; }
  }
  return ev;
}
/* Ma touche, jugée chez moi : suis-je dessous, et à quel point mon appui est-il juste ? `ecart` : secondes entre l'appui et l'arrivée du ballon (null : pas d'appui). */
export function juger(a, x, y, ecart) { const d = Math.hypot(x - a.x1, y - a.y1); if (d > PORTEE) return null; const p = ecart == null ? 0 : clamp(1 - Math.max(0, Math.abs(ecart) - 0.05) / JUSTE, 0, 1); return { juste: p * (1 - 0.25 * d / PORTEE), d }; }
/* Ce qui voyage : l'état entier, arrondi (une centaine d'octets), à chaque touche. */
export const emballer = (M) => ({ J: M.J.map((j) => [j.id || "", j.bot || "", j.eq, j.rang, Math.round(j.x * 50) / 50, Math.round(j.y * 50) / 50]), p: M.pts, s: M.sert, w: M.tour, f: M.phase, a: M.arc && [M.arc.x0, M.arc.y0, M.arc.z0, M.arc.x1, M.arc.y1, M.arc.z1, M.arc.h, M.arc.d].map((v) => Math.round(v * 100) / 100), n: M.n, e: M.eq, t: M.touches, d: M.der, b: M.but, x: M.echange });
export function deballer(p, vieux) {
  if (!p || !Array.isArray(p.J) || p.J.length !== 4) return null; const a = p.a; const M = { J: p.J.map((q, i) => ({ id: q[0] || null, bot: q[1] || null, eq: q[2] ? 1 : 0, rang: q[3] ? 1 : 0, x: +q[4] || 0, y: +q[5] || 0, dir: q[2] ? 0 : 1, saut: 0, moving: false, ...(vieux ? { vx: vieux.J[i].x, vy: vieux.J[i].y } : {}) })), pts: [p.p[0] | 0, p.p[1] | 0], sert: p.s ? 1 : 0, tour: p.w | 0, phase: String(p.f), t: 0, arc: a && { x0: a[0], y0: a[1], z0: a[2], x1: a[3], y1: a[4], z1: a[5], h: a[6], d: Math.max(0.2, a[7]) }, n: p.n | 0, eq: p.e ? 1 : 0, touches: p.t | 0, der: p.d == null ? -1 : p.d | 0, but: p.b == null ? -1 : p.b | 0, echange: p.x | 0, touchesDe: {}, h: Math.random }; if (M.phase !== "service" && !M.arc) return null; return M;
}
