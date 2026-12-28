/* =============================================================================
   clocher.js — LA CHAMBRE DES CLOCHES : SON PLAN, SA PHYSIQUE ET SES RÈGLES (2026-12-25)
   -----------------------------------------------------------------------------
   Guillaume : « travailler sur la salle de la cloche, qui doit être au niveau du reste ». Pur : aucun dessin, aucun réseau. Le même plan sert à Blender
   (`tools/clocher-plan.mjs` → `tools/blender/clocher.py`), à la collision et au jeu (`clocherJeu.js`).
   REPÈRE : celui de la cathédrale (`nef.js`), et la MÊME zone (`nef`), loin à droite de l'église (x de 100 à 120). Les amis, la caméra, les bulles, la vue en 3D et l'orgue
   qu'on entend marchent donc ici sans rien ajouter au réseau : l'endroit où l'on est se lit dans x (`enHaut`).
   LE PARTI, d'après de vrais beffrois (Lausanne, Orléans, Rouen) : une grande charpente de chêne qui porte les cloches SANS toucher les murs du haut (sinon le balancement
   les fendrait), des cloches sous un « mouton » de bois, une grande roue et sa corde, des baies garnies d'abat-sons. L'essieu court vers nous : la cloche se balance dans le
   plan de l'image. Trois cloches qui donnent mi, sol, la : le motif du Te Deum.
   ========================================================================== */
export const X0 = 100, H = 58.5, SALLE = { x0: 102, x1: 118, y0: 34, y1: 45, haut: 14 }, enHaut = (x) => x > 90 && x < 130;
export const ESCALIER = { x: 103.75, y: 43.15, r: 1.05 }, ARRIVEE = { x: 105.5, y: 43.3 };
/* Les baies : trois par grand mur, deux par petit côté. Celles du milieu, au nord et au sud, s'ouvrent jusqu'en bas (une balustrade) ; les autres ont leurs abat-sons. */
export const BAIES = { x: [105.2, 110, 114.8], y: [37, 42], l: 2.7, z0: 2.7, zi: 8.4, za: 10.4, libre: 1.0 }, BALCON = { x: 110, y: 44.35 };
export const CHARPENTE = { x: [102.75, 107.35, 112.65, 117.25], yn: 36.5, ys: 42.6, z: 10.3, ep: 0.46 };
/* Les cloches : l'essieu en (x, y, z) ; `r` le rayon de la lèvre, `roue` celui de la roue ; `f` la note de frappe ; `sens` le côté où tombe la corde. */
export const CLOCHES = [
  { id: "aurore", x: 110, y: 39.35, z: 10.78, r: 1.28, roue: 1.62, f: 164.81, g: 5.2, sens: 1 },
  { id: "josephe", x: 104.95, y: 39.35, z: 10.78, r: 1.0, roue: 1.3, f: 196.0, g: 6.7, sens: 1 },
  { id: "luce", x: 114.95, y: 39.35, z: 10.78, r: 0.84, roue: 1.1, f: 220.0, g: 8.2, sens: -1 },
], MOUTON = 0.36, FORME = 1.62;           // de l'essieu au cerveau de la cloche ; sa hauteur, en rayons
export const hauteurCloche = (c) => c.r * FORME, ROUE_Y = 37.35, POIGNEE = 1.32;
export const CORDES = CLOCHES.map((c) => ({ x: c.x + c.sens * c.roue, y: ROUE_Y }));                 // où pend la corde
export const SONNEUR = CORDES.map((q) => ({ x: q.x, y: q.y + 0.34 }));                             // où se tient celui qui sonne : devant, tourné vers nous
export const LANTERNES = [{ x: 106.6, y: 39.6, z: 4.1 }, { x: 113.4, y: 39.6, z: 4.1 }], MECANISME = { x: 115.75, y: 35.45, w: 1.7, h: 1.05, z: 2.3 }, TABLEAU = { x: 105.2, y: 34.4, z: 0.70 }, NID = { x: 112.62, y: 34.6, z: 11.55 }, CHOUETTE = { x: 116.85, y: 36.5, z: 10.42 };
/* Où se posent les pigeons : (x, y, z, sens). Sur la charpente, sur la balustrade, par terre. */
export const PERCHOIRS = [[106.75, 36.5, 10.42, 1], [107.4, 36.5, 10.42, -1], [113.1, 36.5, 10.42, 1], [109.3, 34.35, 1.18, 1], [110.9, 34.35, 1.18, -1], [108.9, 42.9, 0, 1], [112.4, 40.6, 0, -1]];
export const YEUX = [[110, 43.3], [105.6, 40.2], [114.6, 40.2], [110, 36.4], [106.4, 43.4], [115.9, 43.2]].map(([x, y]) => [x, y, 1.95]);

/* ── LA COLLISION ── */
const R0 = 0.28, BLOCS = [{ x: TABLEAU.x - 0.7, y: 34, w: 1.4, h: 0.75 }, { x: MECANISME.x - MECANISME.w / 2, y: 34, w: MECANISME.w, h: MECANISME.y + MECANISME.h / 2 - 34 }], POTEAUX = CHARPENTE.x.flatMap((x) => [[x, CHARPENTE.yn], [x, CHARPENTE.ys]]);
export function libre(x, y) {
  if (x < SALLE.x0 + 0.1 + R0 || x > SALLE.x1 - 0.1 - R0 || y < SALLE.y0 + 0.62 + R0 || y > SALLE.y1 - 0.3 - R0) return false;
  for (const [a, b] of POTEAUX) if (Math.abs(x - a) < 0.3 + R0 * 0.75 && Math.abs(y - b) < 0.3 + R0 * 0.6) return false;
  for (const b of BLOCS) if (x > b.x - R0 * 0.8 && x < b.x + b.w + R0 * 0.8 && y > b.y - R0 * 0.8 && y < b.y + b.h + R0 * 0.8) return false;
  const e = Math.hypot(x - ESCALIER.x, y - ESCALIER.y); return !(e < ESCALIER.r + 0.12 + R0 * 0.8 && !(x > ESCALIER.x + 0.2 && Math.abs(y - ESCALIER.y) < 0.62));   // la rampe de l'escalier, ouverte vers l'est
}
export function pas(x, y, dx, dy) {
  const n = Math.max(1, Math.ceil(Math.hypot(dx, dy) / 0.12)); dx /= n; dy /= n;
  for (let i = 0; i < n; i++) {
    if (libre(x + dx, y + dy)) { x += dx; y += dy; continue; } if (dx && libre(x + dx, y)) { x += dx; continue; } if (dy && libre(x, y + dy)) { y += dy; continue; }
    const v = Math.hypot(dx, dy); let ok = false; for (const s of [1, -1]) { const ex = dy ? s * v * 0.8 : 0, ey = dx ? s * v * 0.8 : 0; if (libre(x + ex, y + ey) && libre(x + ex * 4 + dx * 2, y + ey * 4 + dy * 2)) { x += ex; y += ey; ok = true; break; } } if (!ok) break;
  } return [x, y];
}

/* ── LA CLOCHE QUI SE BALANCE ── deux pendules, l'un dans l'autre : la cloche (`a`, `w`) et son battant (`b`, `v`), en radians, comptés depuis la verticale. Le battant est retenu par la
   lèvre à `BUTEE` de l'axe de la cloche ; il la rattrape, la frappe et rebondit : c'est de là que vient le rythme, jamais d'un métronome. Une petite cloche va plus vite qu'une grande (`g`).
   ⚠️ Un pas FIXE (`PAS`) : chacun refait le même mouvement chez soi, à partir du même coup de corde ; rien d'autre ne voyage. */
export const PAS = 1 / 240, BUTEE = 0.36, AMPLI = 1.36, FROTTE = 0.085;
export const neuve = () => ({ a: 0, w: 0, b: 0, v: 0, reste: 0, frappe: 0 });
/* ⚠️ `s.frappe` : depuis combien de temps le battant n'a pas sonné. À grande volée il rebondit et retouche le bord un quart de seconde après : ça s'entendait comme un raté. Le rebond reste dans le mouvement, il ne sonne plus. */
/* `frappe(force, t)` à chaque coup : la force, de 0 à 1, et l'instant, en secondes depuis le début de ce pas (en ville on ne calcule que quatre fois par seconde : le rythme doit rester juste). Rend vrai tant que quelque chose bouge. */
export function balance(s, c, dt, frappe) {
  s.reste += Math.min(dt, 0.3); let bouge = false, t = 0;
  while (s.reste >= PAS) {
    s.reste -= PAS; t += PAS; s.frappe += PAS; s.w += (-c.g * Math.sin(s.a) - FROTTE * s.w * (Math.abs(s.a) < 0.05 ? 2.4 : 1)) * PAS; s.a += s.w * PAS; s.v += (-c.g * 1.9 * Math.sin(s.b) - 0.10 * s.v) * PAS; s.b += s.v * PAS; const e = s.b - s.a;
    if (Math.abs(e) > BUTEE) { const k = Math.sign(e), choc = (s.v - s.w) * k; s.b = s.a + k * BUTEE; if (choc > 0) { s.v = s.w - (s.v - s.w) * 0.22; if (choc > 0.55 && frappe && s.frappe > 0.5) { s.frappe = 0; frappe(Math.min(1, (choc - 0.35) / 3.4), t); } s.w += k * choc * 0.004; } }
  }
  if (Math.abs(s.a) > 0.004 || Math.abs(s.w) > 0.01 || Math.abs(s.b) > 0.004 || Math.abs(s.v) > 0.01) bouge = true; else { s.a = s.w = s.b = s.v = 0; } return bouge;
}
export const energie = (s, c) => s.w * s.w / 2 + c.g * (1 - Math.cos(s.a)), amplitude = (s, c) => Math.acos(Math.max(-1, 1 - energie(s, c) / c.g));
/* LE COUP DE CORDE. La corde descend quand la cloche tourne vers elle (`w` du signe de `sens`) : tirer là l'emmène plus haut ; tirer quand elle remonte la retient. À l'arrêt, on la met en branle.
   On ajoute de l'ÉLAN, moins près du bout : personne ne la fait passer par-dessus. Rend ce qu'a valu le geste, de −1 (à contretemps) à 1 (juste). */
export function tire(s, c, force = 1) {
  const sg = c.sens, amp = amplitude(s, c), lent = Math.abs(s.a) < 0.09 && Math.abs(s.w) < 0.25; if (lent) { s.w += sg * Math.sqrt(c.g) * 0.36 * force; return 1; }
  const u = s.w * sg / Math.max(0.2, Math.sqrt(2 * energie(s, c))), k = u > -0.10 ? Math.min(1, 0.72 + 0.4 * u) : u < -0.35 ? -0.55 : 0.10, place = Math.max(0, 1 - amp / AMPLI);
  if (k > 0) { const vis = Math.min(AMPLI, amp + (0.07 + 0.25 * place) * k * force * (amp < AMPLI ? 1 : 0)), E1 = c.g * (1 - Math.cos(vis)), w2 = 2 * Math.max(0, E1 - c.g * (1 - Math.cos(s.a))); s.w = Math.sign(s.w || sg) * Math.sqrt(w2); } else s.w *= 0.72; return k;
}
/* Ce que la corde a descendu ou remonté, en cases (positif : vers le haut). */
export const corde = (s, c) => -s.a * c.sens * c.roue * 0.62;
/* D'ici, qu'entend-on des cloches ? De 0 à 1, puis la coupure des aigus en hertz. `ville` : la distance au clocher, en cases. */
export const OUIE = { clocher: [1, 9000], nef: [0.16, 900], console: [0.07, 700], ville: (d) => [0.20 * Math.max(0, 1 - d / 150) ** 1.6, 1500 - 6 * Math.min(150, d)] };
/* Les coups de l'heure : trois à midi et à minuit, deux à six heures, un sinon (comme l'horloge de la nef, `nefJeu.js`). */
export const coupsDe = (h) => (h % 12 === 0 ? 3 : h % 6 === 0 ? 2 : 1);
