"use client";
/* =============================================================================
   crypteJeu.js — LA CRYPTE, EN JEU (2026-12-28) : le jour on visite ; la nuit on n'a que sa lampe.
   -----------------------------------------------------------------------------
   Guillaume : « la journée la crypte serait éclairée, seulement la nuit la crypte serait fermée au public mais possibilité de forcer le passage en 3D discrètement si Marthe ne regarde pas. À ce moment-là on n'a que notre lampe torche et possibilité de tomber sur des ombres chelous.
   Pas de gros screamer mais une ambiance un peu angoissante. […] Un bouton E permettra de remonter en courant, à partir de la 3D. »
   `creerCrypte(h, X)` : une dépendance de la cathédrale (`nefJeu.js`), même zone, plus loin sur l'axe x (`crypte.js`) ; `X` : ce que la nef prête.
   · LA GRILLE. Le jour, E. La nuit, seulement par ses yeux (V), et si sœur Marthe ne regarde pas : deux secondes et demie à pousser, elle grince. Prise sur le fait, elle dit que c'est fermé, et rien d'autre.
   · LA NUIT QUI TOMBE PENDANT QU'ON EST EN BAS : les lampes claquent, une seconde et demie de noir (les images de nuit arrivent), la torche s'allume. À l'aube, l'inverse.
   · CE QUI INQUIÈTE : un tirage par occasion, vingt à cinquante secondes entre deux. Une ombre passe dans le faisceau, sans personne pour la faire ; la lampe hésite ; un pas de trop, après les nôtres ; des cailloux du côté de la brèche ; une niche allumée, qui s'éteint quand on approche.
     ⚠️ JAMAIS : un cri, une image qui saute au visage, une poursuite, une perte. L'ombre n'est jamais à moins de deux cases et demie, et elle s'en va d'elle-même. Chacun a les siennes : « tu l'as vue ? » n'a pas de réponse.
   · REMONTER EN COURANT : le chemin se choisit UNE fois, au départ (recalculé en route, il hésitait entre deux travées : essai du 27).
   RIEN DE NEUF NE VOYAGE : la lampe d'un ami se déduit de sa place et de son cap. Rien n'est sauvegardé. Interrupteurs (AJOUTS, FermeGame.js) : `nefCrypte`, coupé, la grille n'est pas là ; `nefOmbres`, coupé, la nuit est seulement sombre.
   ========================================================================== */
import * as K from "./crypte";
import * as B from "./crypteArt";
import { remous } from "./crypteEau";
import { POSES } from "./crypteCadres";
import { crypteSon as son, crypteFond, crypteSilence } from "./sonCrypte";
const T = 16, TAU = Math.PI * 2, clamp = (v, a, b) => (v < a ? a : v > b ? b : v), doux = (u) => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); }, tour = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const CAP = [Math.PI / 2, -Math.PI / 2, Math.PI, 0], FORCER = 2500, FUITE = 7.4, entre = (a, b) => a + Math.random() * (b - a);
/* Ce qu'on regarde, pour la vue en 3D (`nefGestes.choisir`). Une fosse ou l'eau ne se marche pas : rien n'y arrête le regard. */
const CIBLES = K.TROUVAILLES.map((q) => ({ k: "cr_" + q.id, id: q.id, a: q.p, l: q.id === "source" ? 1.4 : 0.55, z0: q.p[2] - 0.6, z1: q.p[2] + 0.7, r: q.d + 0.5, angle: 0.62, point: true, libre: () => true }));
const MARCHE = { k: "crRemonter", a: [K.PIED.x, K.Y(9.4), 2.2], l: 0.9, z0: 0.2, z1: 3.6, r: 4.2, angle: 0.5, libre: () => true };

export function creerCrypte(h, X) {
  const { ctx } = h, { S, moi, pied, place } = X, L = () => h.L().crypte, Q = { nuit: null, bas: -1e9, k: 0, vac: 1, ev: null, prochain: 0, l: 0, tg: 0, cap: 0, corps: null, niche: -1, fuite: null, sonT: 0, goutte: 0, zs: 0 };
  const ici = () => { const m = moi(); return !!m && m.zone === "nef" && K.enBas(pied(m)[0]); }, nuitDehors = () => h.ambiance().nuit > 0.5, yeux = () => (S.act && S.act.k === "yeux" ? S.act : null), cote = (x, y) => { const [a, b] = pied(moi()), v = yeux(); return v ? clamp(Math.sin(tour(Math.atan2(y - b, x - a) - X.R().lacet)), -1, 1) * 0.8 : clamp((x - a) / 9, -0.8, 0.8); };

  /* ── LA GRILLE, DANS L'ÉGLISE ── */
  function vue() {      // sœur Marthe nous voit-elle ? Dans son regard, à moins de quinze cases, sans pile entre nous ; tout près, elle nous sent venir
    const g = X.marthe(), [x, y] = pied(moi()), dx = x - g.x, dy = y - g.y, d = Math.hypot(dx, dy); if (d > 15) return false; if (d > 2.2 && Math.abs(tour(Math.atan2(dy, dx) - CAP[g.dir | 0])) > 0.95) return false; for (let i = 1; i < d * 4; i++) { const u = i / (d * 4); if (!X.voir(g.x + dx * u, g.y + dy * u)) return false; } return true;
  }
  function grille() {      // E devant la grille
    const now = performance.now(); if (!nuitDehors()) { son("grille", 0.6); X.descendre(); return; } if (S.force) return; if (!yeux()) { h.toast(L().ferme); son("cede", 0.4); return; } if (vue()) { X.dit("marthe", L().marthe[Math.floor(now / 1000) % L().marthe.length]); return; }
    S.force = { t: now, s: 0, p: pied(moi()) };
  }
  function forcer(now) {      // à chaque image, dans l'église
    const f = S.force; if (!f) return; const [x, y] = pied(moi()), a = yeux(); if (!a || a.fin || Math.hypot(x - f.p[0], y - f.p[1]) > 0.35) { S.force = null; return; } if (vue()) { S.force = null; X.dit("marthe", L().prise); return; }
    if (now - f.t > f.s * 850) { f.s++; son("grille", 0.8); } if (now - f.t > FORCER) { S.force = null; son("cede", 1); X.descendre(); }
  }

  /* ── ARRIVER, REPARTIR ── */
  function entrer() { const m = moi(), now = performance.now(); place(K.ARRIVEE.x, K.ARRIVEE.y); m.dir = 0; m.moving = false; Q.nuit = nuitDehors(); K.fermer(Q.nuit); Object.assign(Q, { bas: -1e9, k: 0, k0: now + 900, ev: null, prochain: now + entre(16000, 26000), corps: null, niche: -1, fuite: null, l: Math.PI / 2, tg: -0.1, fiche: null, zs: K.sol(K.ARRIVEE.x, K.ARRIVEE.y) }); B.preparer(); if (!Q.vu || Q.vuN !== Q.nuit) { Q.vu = true; Q.vuN = Q.nuit; setTimeout(() => { if (ici()) h.toast(Q.nuit ? L().bienvenueNuit : L().bienvenue, true); }, 2100); } }
  const quitter = () => { crypteSilence(); Q.fuite = Q.ev = Q.corps = Q.fiche = null; };
  /* Le plus court chemin jusqu'à l'escalier, sur une grille d'un quart de case, puis tendu comme un fil. */
  function chemin(x, y) {
    const p = 0.25, c = (a, b) => a * 4096 + b, i0 = Math.round(x / p), j0 = Math.round(y / p), i1 = Math.round(K.ARRIVEE.x / p), j1 = Math.round((K.SORTIE + 0.2) / p), D = new Map([[c(i0, j0), -1]]), F = [[i0, j0]]; let ok = false;
    for (let n = 0; n < F.length && !ok; n++) { const [i, j] = F[n]; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) { const k = c(i + a, j + b); if (D.has(k) || !K.libre((i + a) * p, (j + b) * p) || (a && b && (!K.libre((i + a) * p, j * p) || !K.libre(i * p, (j + b) * p)))) continue; D.set(k, c(i, j)); F.push([i + a, j + b]); if (i + a === i1 && j + b === j1) { ok = true; break; } } }
    if (!ok) return null; const P = []; let k = c(i1, j1); while (k !== -1) { P.unshift([Math.floor(k / 4096) * p, (k % 4096) * p]); k = D.get(k); } const droit = (a, b) => { const d = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.ceil(d / 0.12); for (let i = 1; i < n; i++) if (!K.libre(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n)) return false; return true; };
    const R = [[x, y]]; let i = 0; while (i < P.length - 1) { let j = P.length - 1; while (j > i + 1 && !droit(R[R.length - 1], P[j])) j--; R.push(P[j]); i = j; } return R;
  }
  function fuir() { if (Q.fuite || !yeux()) return; const [x, y] = pied(moi()), P = chemin(x, y); if (!P) { X.remonter(); return; } Q.fuite = { P, i: 1, t: performance.now(), v: 1.5, d: 0, der: 0 }; Q.fiche = null; Q.corps = null; Q.ev = null; X.poste(); }
  function courir(dt, now) {      // on court tout seul ; le regard va devant, la lampe danse, et quelque chose court un peu après nous (l'écho, sans doute)
    const f = Q.fuite, a = yeux(), m = moi(); if (!a) { Q.fuite = null; return; } f.v += (FUITE - f.v) * Math.min(1, dt * 2.6); let r = f.v * dt, [x, y] = pied(m); while (r > 0 && f.i < f.P.length) { const [a1, b1] = f.P[f.i], d = Math.hypot(a1 - x, b1 - y); if (d <= r) { x = a1; y = b1; r -= d; f.i++; } else { x += (a1 - x) / d * r; y += (b1 - y) / d * r; r = 0; } }
    const vx = f.P[Math.min(f.i, f.P.length - 1)], R = X.R(), cap = Math.atan2(vx[1] - y, vx[0] - x); if (Math.hypot(vx[0] - x, vx[1] - y) > 0.15) R.lacet = tour(R.lacet + tour(cap - R.lacet) * Math.min(1, dt * 6.5)); R.tang += (0.02 - R.tang) * Math.min(1, dt * 3); place(x, y); m.moving = true; m.dir = X.capDe(R.lacet); m.vx = Math.cos(cap) * f.v; m.vy = Math.sin(cap) * f.v; m.animT = (m.animT || 0) + dt * 13;
    f.d += f.v * dt; if (f.d > 1.35) { f.d = 0; f.n = (f.n || 0) + 1; son("pas", 1.1, f.n % 2 ? 0.2 : -0.2); if (f.n % 3 === 0) son("haleine", 0.9); if (Q.nuit && f.n > 2) setTimeout(() => ici() && son("loinpas", 0.55 + 0.05 * f.n, 0), 210); } X.tete(a, m, x, y, f.v, dt); if (f.i >= f.P.length || now - f.t > 15000) { Q.fuite = null; m.moving = false; X.remonter(true); if (Q.nuit) setTimeout(() => { const g = X.marthe(), [a, b] = pied(moi()); if (!ici() && Math.hypot(g.x - a, g.y - b) < 13) X.dit("marthe", L().pale); }, 4200); }
  }

  /* ── CE QUE E FERAIT ICI ── */
  function pres() { const [x, y] = pied(moi()), P = []; if (Q.fuite) return null; if (Math.abs(x - K.PIED.x) < 1.1 && y < K.PIED.y + 0.6) P.push({ k: "crRemonter", d: 0.4 }); for (const q of K.TROUVAILLES) { const d = Math.hypot(q.p[0] - x, q.p[1] - y); if (d < q.d) P.push({ k: "cr_" + q.id, id: q.id, d: d / q.d }); } P.sort((a, b) => a.d - b.d); return P[0] || null; }
  const enFace = (choisir) => (Q.fuite ? null : Q.nuit ? { k: "crFuir", a: MARCHE.a } : Q.fiche ? null : choisir([MARCHE, ...CIBLES]));
  function E(q) {
    if (Q.fuite) return true; if (Q.fiche) { Q.fiche = null; return true; } if (!q) return false; if (q.k === "crRemonter") { X.remonter(); return true; } if (q.k === "crFuir") { fuir(); return true; } const c = CIBLES.find((a) => a.k === q.k); if (!c) return false; const [x, y] = pied(moi()), cap = Math.atan2(c.a[1] - y, c.a[0] - x);
    if (!yeux()) { if (!X.regarder(cap)) return true; } else X.tourner(c); Q.fiche = { id: c.id, t: performance.now(), p: [x, y] }; son("torche", 0.4); return true;
  }
  const fermerFiche = () => { if (!Q.fiche) return false; Q.fiche = null; return true; };

  /* ── CE QUI INQUIÈTE ── */
  const TIRAGE = [["ombre", 4], ["ombre", 3], ["lampe", 3], ["pas", 3], ["cailloux", 2], ["souffle", 2], ["niche", 2], ["pierre", 1]];
  function tirer(now) { const v = yeux(), P = TIRAGE.filter(([k]) => k !== Q.der && (k !== "ombre" || (v && v.u >= 1)) && (k !== "niche" || Q.niche < 0)); let r = Math.random() * P.reduce((s, q) => s + q[1], 0); for (const [k, p] of P) { r -= p; if (r <= 0) { Q.der = k; lancer(k, now); return; } } }
  function lancer(k, now) {
    const [x, y] = pied(moi()); if (k === "ombre") { if (!passage(now)) lancer("cailloux", now); return; }
    if (k === "lampe") { Q.ev = { k, t: now, d: 1500, suite: Math.random() < 0.5 }; son("gresille", 1); return; }
    if (k === "pas") { const a = Math.random() * TAU, n = 2 + (Math.random() * 3 | 0); for (let i = 0; i < n; i++) setTimeout(() => ici() && son("loinpas", 0.75, cote(x + Math.cos(a) * (7 - i), y + Math.sin(a) * (7 - i))), i * 560); return; }
    if (k === "niche") { const L_ = K.NICHES.map((n, i) => [i, Math.hypot(K.X(n) - x, K.Y(-K.LY) - y)]).filter((q) => q[1] > 6).sort((a, b) => a[1] - b[1]); if (L_.length) { Q.niche = L_[0][0]; Q.nicheT = now; Q.nicheK = 0; son("goutte", 0.5, cote(K.X(K.NICHES[Q.niche]), K.Y(-K.LY))); } return; }
    if (k === "souffle" || k === "cailloux") son(k, 1, cote(K.X(K.BRECHE[0]), K.Y(K.BRECHE[1]))); else son(k, 1, entre(-0.7, 0.7));
  }
  /* L'ombre sans personne : elle entre dans le faisceau par un côté, le traverse, parfois s'arrête un instant, et sort par l'autre. Il lui faut la place de passer, et un mur derrière pour qu'on la voie. */
  function passage(now) {
    const v = yeux(); if (!v) return false; const [ox, oy] = v.vue.o, l = X.R().lacet, c = Math.cos(l), s = Math.sin(l); let mur = 0; for (let d = 1; d < 13; d += 0.25) if (!K.regard(ox + c * d, oy + s * d)) { mur = d; break; } if (!mur || mur < 4) return false;
    for (const f of [0.52, 0.42, 0.62]) { const d = clamp(mur * f, 2.6, 5.2), w = d * 0.62 + 0.5, k = Math.random() < 0.5 ? 1 : -1, P = (u) => [ox + c * d - s * u * w * k, oy + s * d + c * u * w * k]; let lib = 0; for (let i = 0; i <= 12; i++) if (K.regard(...P(-1 + i / 6))) lib++; if (lib < 9) continue; const a = P(-1), b = P(1); Q.ev = { k: "ombre", t: now, a, b, d: 2 * w / 1.15 * 1000, arret: Math.random() < 0.55 ? entre(700, 1300) : 0, f: Math.atan2(b[1] - a[1], b[0] - a[0]) }; setTimeout(() => ici() && son("loinpas", 0.35, cote(...a)), 250); return true; } return false;
  }
  function inquieter(dt, now) {
    if (!Q.nuit || Q.fuite || Q.k < 0.9) { Q.vac = 1; if (Q.fuite) Q.corps = null; return; } const e = Q.ev; Q.vac = 1; if (!e) { if (now > Q.prochain && !h.bloque() && (!h.ajout || h.ajout("nefOmbres") !== false)) { Q.prochain = now + entre(20000, 50000); tirer(now); } }
    else if (e.k === "lampe") { const u = (now - e.t) / e.d; Q.vac = u < 0.75 ? (Math.sin(now / 21) * Math.sin(now / 57) > 0.12 ? 0.75 : 0.06) : u < 0.9 ? 0.02 : 1; if (e.suite && u > 0.76 && !Q.corps) { const v = yeux(); if (v) { const l = X.R().lacet + (Math.random() < 0.5 ? 0.13 : -0.13), d = 3.6, x = v.vue.o[0] + Math.cos(l) * d, y = v.vue.o[1] + Math.sin(l) * d; if (K.regard(x, y)) Q.corps = { x, y, z: K.sol(x, y), f: l + Math.PI, h: 1.02, pli: 0.2 }; } e.suite = false; e.d2 = 1050; } if (u >= 1 && now - e.t > e.d + (e.d2 || 0)) { if (Q.corps) son("souffle", 0.5, 0); Q.corps = null; Q.ev = null; } }      /* la lampe revient, et quelque chose était debout dans la lumière : une seconde, plus rien */
    else if (e.k === "ombre") { let t = now - e.t; const mi = e.d * 0.46; if (e.arret && t > mi) t = Math.max(mi, t - e.arret); const u = t / e.d, v = yeux(); if (u >= 1 || !v) { Q.corps = null; Q.ev = null; } else { const x = e.a[0] + (e.b[0] - e.a[0]) * u, y = e.a[1] + (e.b[1] - e.a[1]) * u, pose = e.arret && now - e.t > mi && now - e.t < mi + e.arret; if (Math.hypot(x - v.vue.o[0], y - v.vue.o[1]) < 2.1) { Q.corps = null; Q.ev = null; return; } e.w = (e.w || 0) + (((pose ? 1 : 0) - (e.w || 0)) * Math.min(1, dt * 3)); Q.corps = { x, y, z: K.sol(x, y) + Math.abs(Math.sin(now / 330)) * 0.03 * (1 - e.w), f: e.f + tour(Math.atan2(v.vue.o[1] - y, v.vue.o[0] - x) - e.f) * doux(e.w), h: 1.03, pli: 0.25 + 0.06 * Math.sin(now / 500) }; } }
    if (Q.niche >= 0) { const n = K.NICHES[Q.niche], [x, y] = pied(moi()), d = Math.hypot(K.X(n) - x, K.Y(-K.LY) - y); Q.nicheK += ((d < 4.6 || now - Q.nicheT > 60000 ? 0 : 1) - Q.nicheK) * Math.min(1, dt * (d < 4.6 ? 14 : 1.2)); if (d < 4.6 && Q.nicheK < 0.05) { Q.niche = -1; son("souffle", 0.35, cote(K.X(n), K.Y(-K.LY))); } else if (now - Q.nicheT > 61000 && Q.nicheK < 0.05) Q.niche = -1; }
  }

  /* ── À CHAQUE IMAGE, EN BAS ── rend le noir à poser sur l'écran, de 0 à 1. */
  function pas(dt, now) {
    const m = moi(), [x, y] = pied(m), v = yeux(), n = nuitDehors(); if (Q.nuit == null) { Q.nuit = n; K.fermer(n); Q.k0 = now; Q.prochain = now + 20000; }
    if (n !== Q.veut) { if (Q.veut != null && Q.nuit !== n) { Q.bas = now; son("clac", 1); } Q.veut = n; } if (Q.nuit !== n && now - Q.bas > 420) { Q.nuit = n; K.fermer(n); Q.k = 0; Q.k0 = now + 1500; Q.ev = Q.corps = Q.fiche = null; Q.niche = -1; Q.prochain = now + entre(16000, 26000); h.toast(n ? L().nuitTombe : L().jourVient, true); }
    if (Q.nuit) { if (!Q.k && now > Q.k0) son("torche", 1); if (now > Q.k0) Q.k = Math.min(1, Q.k + dt * 5); } if (Q.fiche && (Q.nuit || Math.hypot(x - Q.fiche.p[0], y - Q.fiche.p[1]) > 1.1 || !v)) Q.fiche = null;
    if (Q.fuite) courir(dt, now); inquieter(dt, now); Q.zs += (K.sol(x, y) - Q.zs) * Math.min(1, dt * 12);
    if (now - Q.sonT > 600) { Q.sonT = now; const e = Math.hypot(x - K.X(K.RO[0]), y - K.Y(K.RO[1])), b = Math.hypot(x - K.X(K.BRECHE[0]), y - K.Y(K.BRECHE[1])); crypteFond(clamp(1.1 - e / 11, 0.05, 1), clamp(1.15 - b / 13, 0.10, 1) * (Q.nuit ? 1 : 0.35)); } if (now > Q.goutte) { if (Q.goutte) son("goutte", entre(0.4, 1), cote(K.X(K.RO[0]) + entre(-3, 3), K.Y(K.RO[1]))); Q.goutte = now + entre(3500, 11000); }
    const c = v ? X.R().lacet : CAP[m.dir | 0]; Q.cap = tour(Q.cap + tour(c - Q.cap) * Math.min(1, dt * 7)); if (Q.nuit) { const d = K.aLaCorde(x, y); if (d < 0.1 && now - (Q.cordeT || 0) > 900) { Q.cordeT = now; son("corde", 1); } }      // enjamber une corde s'entend
    if (Q.nuit === n) return 0; return doux((now - Q.bas) / 260);
  }
  /* Rallumer attend les images : celles de la nuit ne sont que la pierre nue, vues en plein jour elles seraient blanches. Douze secondes au plus. */
  const noirDe = (now) => (Q.bas > 0 && Q.nuit === Q.veut && now - Q.bas < 12000 && !X.images(Q.nuit) ? ((Q.k0 = Math.max(Q.k0, now + 200)), 1) : Q.nuit !== Q.veut && Q.veut != null ? doux((now - Q.bas) / 260) : Q.k0 && now - Q.k0 < 600 && Q.bas > 0 ? 1 - doux((now - Q.k0 + 200) / 700) : 0);

  /* ── LA LAMPE, POUR LA VUE EN 3D ── dans la main droite, plus bas que l'œil ; elle suit le regard avec un temps de retard. `F` : les gens qu'on voit, ils font de l'ombre aussi. */
  let lT = 0;
  function lampe(o, R, now, F) {
    if (!Q.nuit) return null; const dt = Math.min(0.1, (now - lT) / 1000), f = Math.min(1, dt * 9), co = Q.fuite ? 2.6 : 1; if (now - lT > 600) { Q.l = R.lacet; Q.tg = R.tang; } lT = now; Q.l = tour(Q.l + tour(R.lacet - Q.l) * f); Q.tg += (R.tang - 0.03 - Q.tg) * f;
    const l = Q.l + (Math.sin(now / 1300) * 0.011 + Math.sin(now / 470) * 0.005) * co, t = Q.tg + (Math.sin(now / 980) * 0.009 + Math.abs(Math.sin((S.pasV || 0) * Math.PI / 1.15)) * 0.030 * (S.pasK || 0)) * co, c = Math.cos(l), s = Math.sin(l); let p = [o[0] - s * 0.26 + c * 0.10, o[1] + c * 0.26 + s * 0.10]; if (!K.regard(...p)) p = [o[0], o[1]]; const z = o[2] - 0.52, D = 8, b = [o[0] + c * Math.cos(t) * D - p[0], o[1] + s * Math.cos(t) * D - p[1], o[2] + Math.sin(t) * D - z], n = Math.hypot(...b);
    const amis = F.filter((q) => q.torche).map((q) => ({ o: [q.x + Math.cos(q.f) * 0.35, q.y + Math.sin(q.f) * 0.35, q.z + 1.35], d: [Math.cos(q.f) * 0.985, Math.sin(q.f) * 0.985, -0.17], k: 0.85, e: Math.hypot(q.x - o[0], q.y - o[1]) })).sort((a, d) => a.e - d.e); if (Q.niche >= 0 && Q.nicheK > 0.03) amis.unshift({ o: [K.X(K.NICHES[Q.niche]), K.Y(-K.LY - 0.45), 0.95], d: [0, -1, 0.05], k: 0.32 * Q.nicheK * (0.85 + 0.15 * Math.sin(now / 90) * Math.sin(now / 37)) });
    return { o: [...p, z], d: b.map((q) => q / n), k: Q.k * Q.vac * (0.985 + 0.015 * Math.sin(now / 60)), amis: amis.slice(0, 2), corps: [...F.filter((q) => Math.hypot(q.x - o[0], q.y - o[1]) < 14).slice(0, 5).map((q) => ({ x: q.x, y: q.y, z: q.z, f: q.f, h: 0.98 })), ...(Q.corps ? [Q.corps] : [])] };
  }
  /* Les petites flammes de la vue en 3D : le jour, les lampes à huile des niches ; la nuit, celle qui n'aurait pas dû être allumée. */
  const feux = () => K.NICHES.map((n, i) => [K.X(n), K.Y(-K.LY - 0.55), 0.70 * K.M, 0.022, 0.05, i + 5, Q.nuit ? (i === Q.niche ? Q.nicheK : 0) : 1]).filter((q) => q[6] > 0.03);

  /* ── VUE DU DESSUS ── */
  function scene(D, vue_, now) { B.fond(ctx, vue_); remous(ctx, now, vue_); B.debout(D, ctx, vue_); }
  function apres(cam, zm, vue_, now, autres) {
    if (!Q.nuit) { B.lueurs(ctx, now, vue_); return; } const [x, y] = pied(moi()), A = [{ x, y: y - Q.zs - 0.35, a: Q.cap + Math.sin(now / 1100) * 0.02, k: Q.k * Q.vac, ombres: true }]; for (const p of autres) { const [a, b] = pied(p); A.push({ x: a, y: b - K.sol(a, b) - 0.35, a: CAP[p.dir | 0], k: 0.9 }); } B.noir(ctx, cam, zm, A, 1, 1);
  }
  /* L'anneau qui se remplit pendant qu'on force la grille. */
  function effort(W, H, now) { const f = S.force; if (!f) return; const u = clamp((now - f.t) / FORCER, 0, 1), r = clamp(H / 28, 18, 40), x = W / 2, y = H * 0.62; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.lineCap = "round"; ctx.lineWidth = r * 0.22; ctx.strokeStyle = "rgba(20,12,10,.55)"; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.stroke(); ctx.strokeStyle = "#e9c98a"; ctx.beginPath(); ctx.arc(x, y, r, -Math.PI / 2, -Math.PI / 2 + TAU * u); ctx.stroke(); ctx.lineCap = "butt"; }
  function vm(o) { o.crypte = Q.nuit ? "nuit" : "jour"; o.tour = true; if (Q.fiche) o.fiche = Q.fiche.id; if (Q.fuite) { o.fuite = true; delete o.geste; } return o; }
  return { Q, ici, vue, grille, forcer, entrer, quitter, fuir, pres, enFace, E, fermerFiche, pas, noirDe, lampe, feux, scene, apres, effort, vm, nuit: () => !!Q.nuit, prete: () => B.prete(), sol: K.sol, mobiles: () => POSES, essai: (k) => lancer(k, performance.now()) };
}
