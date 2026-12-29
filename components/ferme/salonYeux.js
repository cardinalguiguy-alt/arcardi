/* =============================================================================
   salonYeux.js — CHEZ FROUFROU, PAR SES YEUX (2026-12-29)
   -----------------------------------------------------------------------------
   La salle en vrai volume, vue d'où l'on est, avec le moteur de la cathédrale (`nefArt.creerRegard`, `nefMonde.js`) ; le modèle est `mairieYeux.js`.
   CE QUI EST NEUF : LES GLACES SONT DE VRAIES GLACES (`nefMiroir.js`). On s'y voit, habillé et coiffé, avec Froufrou qui travaille derrière soi et les autres dans la salle.
   LA SÉANCE CONTINUE DEDANS. La vue ne prend pas la place de ce qu'on fait (`S.act`, `S.s`) : elle est à côté (`S.yeux`). Assis au poste, couché au bac, sous le casque : l'œil va où va le corps, et le regard se tourne vers ce qu'il y a à voir, tant qu'on ne tire pas l'image soi-même.
   ⚠️ LE TOUR DU FAUTEUIL N'EST PAS CELUI DE LA VUE DU DESSUS : un tour et demi en deux secondes, vu de l'intérieur, donne la nausée, et finit dos à la glace au moment du dévoilement. Ici Froufrou fait pivoter le siège d'un côté puis de l'autre, pour montrer les deux profils, et le regard reste sur la glace. Chez les autres, rien ne change.
   CE QUI SE POSE EN VOLUME (`mobilier`, sa-monde.json) : les fauteuils, la cape, la serviette, la mousse, les papillotes, les ciseaux, Pompon. Leurs places se lisent sur les figures de l'image d'avant (`FIG`, rempli par `decor`) : une tête qui se penche emporte sa serviette.
   Ce que Blender a peint : `tools/blender/salon_yeux.py`, `tools/build-mairie-yeux.py … salon`. Interrupteur : `salonYeux` (AJOUTS, FermeGame.js).
   ========================================================================== */
import * as M from "./salon";
import * as A from "./nefArt";
import * as FC from "./fermeConstants";
import { habilleur } from "./mairieYeux";
import { leger3d } from "./qualite3d";
const TAU = Math.PI * 2, clamp = (v, a, b) => (v < a ? a : v > b ? b : v), doux = (u) => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); }, mel = (a, b, k) => a + (b - a) * k, tour = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const CAP = [Math.PI / 2, -Math.PI / 2, Math.PI, 0], capDe = (l) => { const c = Math.cos(l), s = Math.sin(l); return Math.abs(c) >= Math.abs(s) ? (c > 0 ? 3 : 2) : s > 0 ? 0 : 1; }, graine = (id) => { let n = 0; for (const c of String(id)) n = (n * 31 + c.charCodeAt(0)) % 997; return n / 100; };
/* Les hauteurs de l'œil : celles des figures (`H`, nefFigures.js), pour que notre regard rencontre le nôtre dans la glace. */
const DEBOUT = 1.80, ASSIS = 1.58, GLACE = M.SALLE.y + 0.128, NORD = -Math.PI / 2, PENCHE = -0.9;
const { ASSIS: OU, lieuDe, placeCoiffeur } = M, alea = (i) => { const q = Math.sin(i * 127.1 + 311.7) * 43758.5453; return q - Math.floor(q); };
const lin = (c) => [1, 3, 5].map((i) => { const v = parseInt(c.slice(i, i + 2), 16) / 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }), rgb1 = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16) / 255);
/* Des axes : debout, tourné vers `f` (le devant est +y du maillage), comme les figures. */
const axes = (f, k = 1) => ({ A: [Math.sin(f) * k, -Math.cos(f) * k, 0], B: [Math.cos(f) * k, Math.sin(f) * k, 0], C: [0, 0, k] });
const plus = (p, q, k = 1) => [p[0] + q[0] * k, p[1] + q[1] * k, p[2] + q[2] * k], fois = (p, k) => [p[0] * k, p[1] * k, p[2] * k], unit = (p) => { const l = Math.hypot(...p) || 1; return [p[0] / l, p[1] / l, p[2] / l]; }, croix = (p, q) => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]];

/* ── DES TOILES DANS L'ESPACE ── un quadrilatère, une petite image, une teinte. */
const VS = "attribute vec3 P;attribute vec2 U;uniform mat4 V;uniform vec3 o;varying vec2 u;void main(){u=U;gl_Position=V*vec4(P-o,1.);}";
const FT = "precision mediump float;varying vec2 u;uniform sampler2D t;uniform vec4 k;void main(){vec4 c=texture2D(t,u)*k;if(c.a<.02)discard;gl_FragColor=c;}";
const toileDe = (w, h, f) => { const c = document.createElement("canvas"); c.width = w; c.height = h; f(c.getContext("2d")); return c; };
const DESSINS = {
  nuage: () => toileDe(64, 64, (g) => { const d = g.createRadialGradient(32, 32, 0, 32, 32, 32); d.addColorStop(0, "rgba(255,255,255,.95)"); d.addColorStop(0.45, "rgba(255,255,255,.6)"); d.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = d; g.fillRect(0, 0, 64, 64); }),
  etoile: () => toileDe(64, 64, (g) => { g.fillStyle = "#ffffff"; g.beginPath(); for (let i = 0; i < 8; i++) { const a = i * TAU / 8, r = i % 2 ? 5 : 30; g.lineTo(32 + Math.cos(a) * r, 32 + Math.sin(a) * r); } g.fill(); }),
  coeur: () => toileDe(64, 64, (g) => { g.fillStyle = "#ffffff"; g.beginPath(); g.moveTo(32, 56); g.bezierCurveTo(4, 36, 6, 10, 20, 10); g.bezierCurveTo(28, 10, 32, 18, 32, 22); g.bezierCurveTo(32, 18, 36, 10, 44, 10); g.bezierCurveTo(58, 10, 60, 36, 32, 56); g.fill(); }),
  meche: () => toileDe(64, 32, (g) => { g.lineCap = "round"; for (let i = 0; i < 9; i++) { const v = 200 + (i * 37) % 55; g.strokeStyle = `rgb(${v},${v},${v})`; g.lineWidth = 2.6; g.beginPath(); g.moveTo(5 + (i % 3) * 2, 7 + i * 2); g.quadraticCurveTo(32, 2 + i * 2.6, 58 - (i % 4) * 2, 12 + i * 1.6); g.stroke(); } }),
  bulle: () => toileDe(64, 64, (g) => { const d = g.createRadialGradient(32, 32, 18, 32, 32, 30); d.addColorStop(0, "rgba(255,255,255,.06)"); d.addColorStop(0.8, "rgba(214,236,255,.34)"); d.addColorStop(0.93, "rgba(255,226,246,.85)"); d.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = d; g.beginPath(); g.arc(32, 32, 30, 0, 7); g.fill(); g.fillStyle = "rgba(255,255,255,.95)"; g.beginPath(); g.ellipse(22, 20, 6, 3.6, -0.7, 0, 7); g.fill(); }),
  larme: () => toileDe(32, 32, (g) => { g.fillStyle = "#ffffff"; g.beginPath(); g.moveTo(16, 3); g.quadraticCurveTo(27, 18, 16, 28); g.quadraticCurveTo(5, 18, 16, 3); g.fill(); }),
  /* le drap de la surprise : une étoffe rose à plis d'orgue, sa frange d'or */
  drap: () => toileDe(1024, 1024, (g) => { for (let x = 0; x < 1024; x++) { const f = x / 1024, p = Math.sin(f * TAU * 13 + Math.sin(f * 24) * 0.7) * 0.8 + 0.2 * Math.sin(f * TAU * 31), l = 0.82 + 0.18 * p, b = 962 + 5 * p; g.fillStyle = `rgb(${Math.round(236 * l)},${Math.round(148 * l)},${Math.round(176 * l)})`; g.fillRect(x, 0, 1, b); g.fillStyle = `rgb(${Math.round(226 * l)},${Math.round(176 * l)},${Math.round(84 * l)})`; g.fillRect(x, b - 12, 1, 14); if (x % 7 < 5) { const o = 0.75 + 0.25 * Math.sin((x % 7) / 5 * Math.PI); g.fillStyle = `rgb(${Math.round(232 * l * o)},${Math.round(184 * l * o)},${Math.round(90 * l * o)})`; g.fillRect(x, b + 2, 1, 38 + 4 * Math.sin(x)); } } const d = g.createLinearGradient(0, 0, 0, 200); d.addColorStop(0, "rgba(90,30,60,.5)"); d.addColorStop(1, "rgba(90,30,60,0)"); g.fillStyle = d; g.fillRect(0, 0, 1024, 200); }),
  aiguille: () => toileDe(16, 64, (g) => { g.fillStyle = "#1c2440"; g.beginPath(); g.moveTo(8, 0); g.lineTo(12, 22); g.lineTo(10, 64); g.lineTo(6, 64); g.lineTo(4, 22); g.fill(); }),
};
function creerToiles() {
  let G = null, p = null, b = null; const T = new Map();
  const quad = (a, b_, c, d) => [...a, 0, 0, ...b_, 1, 0, ...c, 1, 1, ...a, 0, 0, ...c, 1, 1, ...d, 0, 1];
  return { quad, ouvre(X) { const gl = X.gl; if (G !== gl) { G = gl; T.clear(); p = X.prog(VS, FT); b = gl.createBuffer(); } return !!p; },
    /* `S` : des quadrilatères ; `k` : [r, v, b, opacité] ; `partout` : même derrière la glace (la profondeur ne compte plus) */
    pose(X, nom, S, k, partout = false) {
      if (!S.length) return; const gl = X.gl; let t = T.get(nom); if (!t) { t = gl.createTexture(); T.set(nom, t); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, DESSINS[nom]()); for (const [q, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, q, v); }
      gl.useProgram(p.P); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(S), gl.DYNAMIC_DRAW); X.eteindre(); gl.enableVertexAttribArray(p.A.P); gl.vertexAttribPointer(p.A.P, 3, gl.FLOAT, false, 20, 0); gl.enableVertexAttribArray(p.A.U); gl.vertexAttribPointer(p.A.U, 2, gl.FLOAT, false, 20, 12); gl.uniformMatrix4fv(p.U.V, false, X.M); gl.uniform3fv(p.U.o, X.V.o); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(p.U.t, 0); gl.uniform4f(p.U.k, ...k);
      if (partout) gl.disable(gl.DEPTH_TEST); gl.drawArrays(gl.TRIANGLES, 0, S.length / 5); if (partout) gl.enable(gl.DEPTH_TEST);
    } };
}

/* `j` : ce que le jeu du salon prête (`salonJeu.js`). */
export function creerYeux(h, j) {
  const { S, moi, pied, place } = j, { canvas, ctx } = h, actif = () => !h.ajout || h.ajout("salonYeux") !== false;
  const LIEU = { nom: "sa", pre: "sa-", yeux: M.REGARD.y, grille: M.REGARD.b, lisse: true, mobiles: (reflet) => mobiles(reflet), ciel: () => null, air: null };
  const RG = A.creerRegard({ monde: actif(), lieu: LIEU }), R = RG.S, { planches, teint, vider } = habilleur(h), FIG = new Map(), T3 = creerToiles();
  const Y = { o: null, d: [0, 0, 0], but0: null, etat: "", vise: null, tireT: -1e9, lv: 0, av: 0, pasV: 0, pasK: 0, pasD: 0, face: null, k: {}, cn: 0, ch: 1.20, cht: 0 };
  const ouvert = () => !!S.yeux, possible = () => actif() && RG.possible(), peut = () => possible() && !S.yeux && S.voile < 0.3;

  /* ── OÙ EST MON CORPS ── le poste, le bac, le casque, la banquette, ou debout. */
  const ici = () => { const s = S.s, a = S.act; if (s) return s.la ? { ou: s.la, i: lieuDe(s.la, s.poste), k: s.E[Math.min(s.i, s.E.length - 1)].k } : { ou: "marche" }; if (a && a.k === "poste") return { ou: "poste", i: a.i, k: "" }; if (a && a.k === "assis") return { ou: "assis", i: a.i }; return { ou: "debout" }; };
  /* Le siège, vu de dedans : l'aller et retour des deux profils au lieu du tour et demi. */
  const angle = (i) => { const q = ici(); if (S.yeux && (S.s ? S.s.poste === i : S.act && S.act.k === "poste" && S.act.i === i)) { if (q.k !== "tour") return 0; const u = S.s.u; return 1.15 * Math.sin(TAU * u) * Math.sin(Math.PI * Math.min(1, u * 1.02)) ** 0.5; } return S.ang[i]; };
  function vise() {
    const q = ici(), [x, y] = pied(moi()); if (q.ou === "poste") return { o: [OU.poste[q.i][0], OU.poste[q.i][1], ASSIS], l: NORD, t: 0.0, ch: 0.80 }; if (q.ou === "bac") return { o: [3.36, M.BACS[q.i].y, 1.46], l: 0.55, t: 0.66 }; if (q.ou === "casque") return { o: [20.78, M.CASQUES[q.i].y, ASSIS], l: Math.PI, t: 0.02 }; if (q.ou === "assis") return { o: [M.SIEGES[q.i].x, 17.22, 1.50], l: NORD, t: 0.04 };
    return { o: [x, y, DEBOUT], l: null, t: 0.02 };
  }
  function ouvrir() { const m = moi(), v = vise(); S.yeux = { t: performance.now(), u: 0, fin: false, vue: { o: [...v.o], nom: "nef" } }; m.vx = m.vy = 0; R.lacet = v.l != null ? v.l : CAP[m.dir | 0]; R.tang = v.t; Object.assign(Y, { d: [0, 0, 0], but0: v.o, etat: cleDe(), vise: null, lv: 0, av: 0, pasK: 0, tireT: -1e9 }); }
  function fermer() { if (S.yeux && !S.yeux.fin) { S.yeux.fin = true; Y.lv = Y.av = 0; } }
  function clos() { S.yeux = null; S.cam = null; if (!S.act && !S.s) moi().dir = capDe(R.lacet); RG.lacher(); h.poste(); }
  const cleDe = () => { const q = ici(); return q.ou + (q.i == null ? "" : q.i); };
  const tirer = (dx, dy) => { if (!S.yeux) return; const k = R.champ / Math.max(300, canvas.clientHeight || 700); R.lacet = tour(R.lacet - dx * k); R.tang = clamp(R.tang + dy * k, -0.75, 1.45); Y.lv = 0; Y.vise = null; Y.tireT = performance.now(); };
  const regarde = (l, t = 0) => { Y.vise = { l, t }; };
  /* Chaque image : l'œil suit le corps. Un changement de place (s'asseoir, se lever) est un saut du corps : l'écart se résorbe en douceur, l'œil, lui, ne saute jamais. */
  function suivre(dt) {
    const y = S.yeux, now = performance.now(); if (!y) return; if (!y.fin && now - y.t > 700 && R.pret) y.u = Math.min(1, y.u + dt / 0.9); if (y.fin) { y.u = Math.max(0, y.u - dt / 0.5); if (y.u <= 0) { clos(); return; } }
    const v = vise(), p = Y.but0 || v.o, e = [0, 1, 2].map((i) => p[i] - v.o[i]); if (Math.hypot(...e) > 0.2) Y.d = plus(Y.d, e); else if (Math.abs(e[2]) > 0.02) Y.d[2] += e[2]; Y.but0 = v.o; Y.d = fois(Y.d, Math.exp(-dt * 3.4)); y.vue.o = plus(v.o, Y.d); y.vue.o[2] += Math.abs(Math.sin(Y.pasV * Math.PI / 1.15)) * 0.035 * Y.pasK;
    const c = cleDe(); if (c !== Y.etat) { Y.etat = c; if (v.l != null) Y.vise = { l: v.l, t: v.t }; } if (S.s && !S.s.la && now - Y.tireT > 2500) { const d = Math.hypot(e[0], e[1]); if (d > 0.004 && d < 0.2) Y.vise = { l: Math.atan2(-e[1], -e[0]), t: 0 }; Y.pasV += d; }
    Y.pasK += (((S.s && !S.s.la) || moi().moving ? 1 : 0) - Y.pasK) * Math.min(1, dt * 6);
    if (Y.vise) { const dl = tour(Y.vise.l - R.lacet), dt_ = Y.vise.t - R.tang, k = Math.min(1, dt * 3.2), mx = dt * 2.4; R.lacet = tour(R.lacet + clamp(dl * k, -mx, mx)); R.tang += clamp(dt_ * k, -mx, mx); if (Math.abs(dl) < 0.01 && Math.abs(dt_) < 0.01) Y.vise = null; }
  }
  /* Assis, ← → tournent la tête ; debout, ↑ ↓ avancent. Rend vrai s'il faut sortir. */
  function tourner(dt, dx) { Y.lv += (dx * 1.3 - Y.lv) * Math.min(1, dt * 6); if (Math.abs(Y.lv) > 0.01) { R.lacet = tour(R.lacet + Y.lv * dt); Y.vise = null; } }
  function marcher(dt, dx, dy) {
    const m = moi(), y = S.yeux; if (y.u < 0.6 || y.fin) dx = dy = 0; if (dx) Y.vise = null; const [x, y0] = pied(m), v = h.court() ? 5.4 : 3.0; Y.lv += (dx * 1.5 - Y.lv) * Math.min(1, dt * 7); Y.av += (-dy * (dy > 0 ? 0.6 : 1) * v - Y.av) * Math.min(1, dt * 7); R.lacet = tour(R.lacet + Y.lv * dt); const c = Math.cos(R.lacet), s = Math.sin(R.lacet), [nx, ny] = Math.abs(Y.av) > 0.03 ? M.pas(x, y0, c * Y.av * dt, s * Y.av * dt) : [x, y0], fait = Math.hypot(nx - x, ny - y0) / Math.max(dt, 0.001);
    place(nx, ny); m.dir = capDe(R.lacet); m.moving = fait > 0.3; m.vx = m.moving ? c * Y.av : 0; m.vy = m.moving ? s * Y.av : 0; m.animT = m.moving ? (m.animT || 0) + dt * 9 : 0; Y.pasV += fait * dt; if (m.moving) { S.entre = 0; Y.pasD += fait * dt; if (Y.pasD > 1.15) { Y.pasD = 0; j.pas(); } } return s * Y.av > 0.5 && ny > M.SORTIE.y - 0.4 && Math.abs(nx - M.SORTIE.x) < M.SORTIE.l / 2;
  }
  /* De ce qui est à portée, ce qu'on a en face. */
  function enFace(Q) { const y = S.yeux; if (!y || y.u < 1 || y.fin) return (Y.face = null); const [x, y0] = pied(moi()); let b = null, bs = 1; for (const q of Q) { const an = Math.abs(tour(Math.atan2(q.y - y0, q.x - x) - R.lacet)); if (an > 0.85) continue; const s = 0.45 * q.d + 0.55 * an / 0.85; if (s < bs) { bs = s; b = q; } } return (Y.face = b); }

  /* ── LES GENS ── */
  const COURT = 6, nue = (l) => { const c = (l || "").indexOf("^"), t = c < 0 ? "" : l.slice(c + 1, c + 4), d = c < 0 ? 0 : parseInt(t[1] || "0", 36) || 0, b = c < 0 ? 0 : parseInt(t[2] || "0", 36) || 0, n = FC.hairLook({ c: COURT, d, b }); return c < 0 ? (l || "") + n : l.slice(0, c) + n + l.slice(c + 4); };      // sous la serviette, des cheveux courts : les longs en sortaient
  const TOURNE = new Map(), capDoux = (id, cap, now) => { let q = TOURNE.get(id); if (!q || now - q.t > 1000) TOURNE.set(id, (q = { f: cap, t: now })); q.f = tour(q.f + tour(cap - q.f) * Math.min(1, (now - q.t) / 1000 * 6)); q.t = now; return q.f; };
  /* Ce qu'on a sur la tête : la même règle que vu du dessus (`dessusTete`). */
  const coiffe = (s) => { if (!s) return ""; const e = j.etapeDe(s.E, s.i), k = e.k, u = s.t > 0 ? s.u : 0; if (!s.la) return j.enServiette(s) ? "turban" : ""; if (k === "bain") return u > 0.06 && u < 0.93 ? "mousse" : ""; if (k === "coupe") return u > 0.93 ? "turban" : ""; if (k === "barbe") return "turban"; if (k === "voile") return u < 0.45 ? "turban" : ""; if (k === "couleur") return u > 0.1 ? "papillotes" : ""; if (k === "casque") return "papillotes"; return ""; };
  function corps(p, look, soi, now) {
    const s = j.seances().find((q) => (soi ? q.moi : !q.moi && q.id === p.id)), b = soi ? j.pub() : j.ma(p), poste = b && "pqc".includes(b[0]) ? b[1] : -1, la = s ? s.la : poste >= 0 ? "poste" : null, sur = coiffe(s), l = sur === "turban" ? nue(look) : look || "", id = soi ? "slmoi" : "sl" + p.id;
    const q = { id, moi: soi, cle: `${p.gender}|${p.outfit}|${l}`, p, l, femme: p.gender === "f", graine: soi ? 3 : graine(p.id), teint: teint(p, l), vit: 1, geste: "", z: 0, s, sur, la };
    if (la === "poste") { const [x, y] = OU.poste[poste]; Object.assign(q, { x, y, f: NORD + angle(poste) * TAU / 8, pose: "assis" }); } else if (la === "bac") { const c = M.BACS[lieuDe("bac", s.poste)]; Object.assign(q, { x: c.x - 0.2, y: c.y, f: 0, pose: "assis", pench: PENCHE, tete: [0, 0.9, 0], vif: false }); } else if (la === "casque") { const c = M.CASQUES[lieuDe("casque", s.poste)]; Object.assign(q, { x: c.x, y: c.y, f: Math.PI, pose: "assis" }); }
    else if (b && (b[0] === "a" || (b[0] === "o" && b[5] >= 0)) && !s) { const c = M.SIEGES[b[0] === "a" ? b[1] : b[5]]; Object.assign(q, { x: c.x, y: c.y, z: -0.10, f: NORD, pose: "assis" }); } else { const [x, y] = pied(p); Object.assign(q, { x, y, f: soi && !S.s ? R.lacet : capDoux(id, soi ? Math.atan2(p.vy || 0, p.vx || 0) || CAP[p.dir | 0] : CAP[p.dir | 0], now), pose: p.moving ? "marche" : "debout" }); }
    q.yeux = soi ? [clamp(-tour(R.lacet - q.f), -1.1, 1.1), clamp(R.tang, -0.4, 0.4)] : null; return q;      // notre reflet regarde où nous regardons : dans la glace, nos yeux se rencontrent
  }
  const versNous = (q, now, o) => { const dx = o[0] - q.x, dy = o[1] - q.y, v = tour(Math.atan2(dy, dx) - q.f), g = q.graine; return Math.hypot(dx, dy) < 5.5 && Math.abs(v) < 1.7 && Math.sin(now / 2900 + g * 5) > -0.55 ? [clamp(-v, -1.1, 1.1), 0.02] : [Math.sin(now / 3700 + g) * 0.24, 0.04 + 0.08 * Math.sin(now / 5300 + g * 3)]; };
  /* Froufrou et Lison au travail : plus près que vus du dessus (les bras ont une longueur), tournés vers la tête, les mains dessus. */
  function employe(id, G, g, outfit, look, now) {
    const s = j.seances().find((q) => q.la && (q.qui ? "lison" : "froufrou") === id), e = s ? j.etapeDe(s.E, s.i) : null, p = { id: "sl:" + id, gender: g, outfit }, w = !!(s && G.geste === e.k && !G.moving), mains_ = w && ["cape", "bain", "coupe", "barbe", "couleur", "voile"].includes(e.k), K = Y.k[id] || (Y.k[id] = { v: 0, t: now, x: G.x, y: G.y }), dt = Math.min(0.1, (now - K.t) / 1000); K.t = now; K.v += ((mains_ ? 1 : 0) - K.v) * Math.min(1, dt * 4); let tx = K.x, ty = K.y;
    if (mains_) { if (e.ou === "bac") { const b = M.BACS[lieuDe("bac", s.poste)]; tx = 3.72; ty = b.y + 0.92; } else { const c = M.POSTES[s.poste], k = G.x > c.x ? 1 : -1; tx = c.x + k * 0.76; ty = 8.62; } K.x = tx; K.y = ty; } else if (K.v < 0.02) { K.x = G.x; K.y = G.y; }
    const k = doux(K.v), x = mel(G.x, tx, k), y = mel(G.y, ty, k), q = { id: "sl" + id, cle: `${g}|${outfit}|${look}`, p, l: look, x, y, z: 0, pose: G.moving ? "marche" : "debout", geste: G.geste === "balai" ? "balai" : "", femme: g === "f", graine: id === "lison" ? 2.1 : 5.3, teint: teint(p, look), vit: 1 }, tete = !s ? null : s.moi && s.la === "bac" ? { c: [3.12, M.BACS[lieuDe("bac", s.poste)].y, 1.38] } : FIG.get(s.moi ? "slmoi" : "sl" + s.id);      // couché, notre figure n'est pas peinte : sa tête est dite ici
    q.f = capDoux(q.id, w && tete ? Math.atan2(tete.c[1] - y, tete.c[0] - x) : w ? Math.atan2(8.4 - y, M.POSTES[s.poste].x - x) : CAP[G.dir | 0], now);
    if (mains_ && tete) {      // la tête, dans le repère de qui coiffe : [à sa gauche, devant, en haut]
      const d = [tete.c[0] - x, tete.c[1] - y], F = [Math.cos(q.f), Math.sin(q.f)], px = d[0] * F[1] - d[1] * F[0], py = d[0] * F[0] + d[1] * F[1], z = tete.c[2], o1 = now / 540, o2 = now / 430, n = e.k, pr = Math.min(py - 0.24, 0.52), dv = Math.cos(q.f) < 0 ? -1 : 1; let a, b;      // `dv` : de quel côté est la glace ; la main qui tient l'outil est celle-là, pour qu'on le voie
      if (n === "coupe") { a = [px + dv * (0.34 + 0.04 * Math.sin(o1)), pr - 0.10 + 0.05 * Math.cos(o2), z + 0.20 + 0.07 * Math.sin(o2)]; b = [px - dv * 0.10, pr, z + 0.14 + 0.05 * Math.sin(o1 * 0.6)]; } else if (n === "bain") { const r = now / 150; a = [px + 0.13 + 0.05 * Math.cos(r), pr + 0.05 * Math.sin(r), z + 0.06]; b = [px - 0.13 - 0.05 * Math.cos(r + 1), pr + 0.05 * Math.sin(r + 1), z + 0.06]; } else if (n === "barbe" || n === "couleur") { const zz = n === "barbe" ? -0.16 : 0.12; a = [px + dv * (0.32 + 0.05 * Math.sin(now / 380)), pr - 0.08, z + zz + 0.06 * Math.cos(now / 260)]; b = [px - dv * 0.12, pr - 0.02, z + 0.04]; } else { const u = n === "cape" ? doux(s.u * 1.6) : 0.5; a = [px + 0.12 + 0.10 * u, pr - 0.02, mel(z + 0.05, z - 0.28, u)]; b = [px - 0.12 - 0.10 * u, pr - 0.02, mel(z + 0.05, z - 0.28, u)]; }
      const re = (i) => [(i ? 0.28 : -0.28), 0.08, 0.98]; const og = dv < 0 && ["coupe", "barbe", "couleur"].includes(n); q.outilM = og ? 0 : 1; q.mains = (og ? [a, b] : [b, a]).map((m, i) => { const r = re(i); return [mel(r[0], m[0], k), mel(r[1], m[1], k), mel(r[2], m[2], k)]; }); q.plis = [[-0.8, -0.4, -0.7], [0.8, -0.4, -0.7]]; q.vif = true; q.tete = [clamp(-tour(Math.atan2(d[1], d[0]) - q.f), -0.8, 0.8), clamp((z - 1.85) * 0.9, -0.5, 0.2), 0.08 * Math.sin(now / 1300)]; q.outil = n;
    } else if (G.geste === "fin") { const b = Math.sin(now / 190) * 0.05; q.mains = [[-0.30, 0.16, 1.93 + b], [0.30, 0.16, 1.93 - b]]; q.plis = [[-1, -0.2, -0.3], [1, -0.2, -0.3]]; q.vif = true; } else if (G.geste === "chante") { const b = Math.sin(now / 420); q.mains = [[-0.34, 0.28, 1.42 + 0.16 * b], [0.34, 0.28, 1.42 - 0.16 * b]]; q.vif = true; }
    if (!q.tete) q.yeux = versNous(q, now, S.yeux ? S.yeux.vue.o : [...pied(moi()), DEBOUT]); return q;
  }
  function figures(now, o) {
    const m = moi(), L = [corps(m, j.lookDe(m, true), true, now)]; if (S.fr) L.push(employe("froufrou", S.fr, "m", 0, "froufrou", now)); if (S.li) L.push(employe("lison", S.li, "f", 2, FC.hairLook({ c: 2, d: 3, b: 0 }), now));
    for (const v of j.habitues()) { const c = j.siegeHab(v), cs = v[4] === "casque", l = FC.hairLook(v[3]), p = { id: v[0], gender: v[1], outfit: v[2] }, q = { id: "sl" + v[0], cle: `${v[1]}|${v[2]}|${l}`, p, l, x: c.x, y: c.y, z: cs ? 0 : -0.10, f: cs ? Math.PI : NORD, pose: "assis", geste: "", femme: v[1] === "f", graine: graine(v[0]), teint: teint(p, l), vit: 1 }; q.yeux = versNous(q, now, o); L.push(q); }
    for (const p of j.autres()) { const q = corps(p, j.lookDe(p, false), false, now); if (!q.tete) q.yeux = versNous(q, now, o); L.push(q); } if (S.s && S.s.la === "bac") L.shift();      /* couché, on ne se voit dans aucune glace */ return L;
  }

  /* ── CE QUI SE POSE EN VOLUME ── */
  const teinte = (d) => (FC.HAIR_DYES[d] ? lin(FC.HAIR_DYES[d].col).map((v) => 0.12 + 0.95 * v) : null);
  function mobiles(reflet) {
    const L = [], now = performance.now(); for (let i = 0; i < 2; i++) { const p = M.POSTES[i], t = angle(i) * TAU / 8, c = Math.cos(t), s = Math.sin(t); L.push({ n: "fauteuil", O: [p.x, p.y, 0], A: [c, s, 0], B: [-s, c, 0], C: [0, 0, 1] }); }
    for (const f of FIG.values()) {
      if (now - f.t > 250) continue; const { q } = f, s = q.s; if (q.outil && f.mains) outils(L, f); if (!s || !s.la) { if (q.sur && (reflet || !q.moi)) L.push({ n: q.sur, O: q.sur === "papillotes" ? plus(f.T.O, f.T.C, 0.07) : f.T.O, A: f.T.A, B: f.T.B, C: f.T.C, ou: [q.x, q.y] }); continue; } const e = j.etapeDe(s.E, s.i), u = s.t > 0 ? s.u : 0;
      if (e.k === "bain") { if (reflet || !q.moi) { const a = PENCHE, c = Math.cos(a), sn = Math.sin(a), F = f.F, B = [F[0] * c, F[1] * c, -sn], C = [F[0] * sn, F[1] * sn, c], pv = [q.x - F[0] * 0.1, q.y - F[1] * 0.1, 0.8]; L.push({ n: "bavette", O: plus(plus(pv, B, 0.1), C, -0.8), A: f.A, B, C }); } }
      else if (e.k !== "fin") { const k = e.k === "cape" ? doux((u - 0.18) / 0.4) : 1; if (k > 0.02) { const l = mel(0.35, 1, k), z = 1.35 * (1 - k); L.push({ n: "cape", O: [q.x, q.y, z], A: fois(f.A, l), B: fois(f.F, l), C: [0, 0, k] }); } }
      if (q.sur && (reflet || !q.moi)) L.push({ n: q.sur, O: q.sur === "papillotes" ? plus(f.T.O, f.T.C, 0.07) : f.T.O, A: f.T.A, B: f.T.B, C: f.T.C, ou: [q.x, q.y] });
    }
    if (j.vie()) { const c = M.COUSSIN, [mx, my] = pied(moi()), d = Math.hypot(mx - c.x, my - c.y), joie = S.caresse && now - S.caresse < 2600, dort = !joie && d > 3.4, f = capDoux("pompon", dort ? 2.5 : Math.atan2(my - c.y, mx - c.x), now), corpsF = capDoux("pomponc", dort || Math.abs(tour(f - 2.2)) < 1.1 ? 2.2 : f, now), sa = joie ? Math.abs(Math.sin(now / 130)) * 0.09 : 0, res = 1 + 0.02 * Math.sin(now / (dort ? 900 : 420)); Y.cn += ((dort ? 1 : 0) - Y.cn) * 0.05; const n = Y.cn, z = 0.15 + sa, t = teinte(S.teinte), X = axes(corpsF), au = (a, b, e) => [c.x + X.A[0] * a + X.B[0] * b, c.y + X.A[1] * a + X.B[1] * b, z + e]; X.C = [0, 0, mel(1, 0.80, n) * res]; const O = [c.x, c.y, z];
      L.push({ n: "chien", O, ...X }, { n: "chien_l", O, ...X, t }); const H = axes(f), pi = mel(0.02 + (joie ? 0.10 * Math.sin(now / 110) : 0.04 * Math.sin(now / 1700)), 0.55, n), cp = Math.cos(pi), sp = Math.sin(pi), T = { A: H.A, B: [H.B[0] * cp, H.B[1] * cp, -sp], C: [H.B[0] * sp, H.B[1] * sp, cp] }, ot = au(0, 0.15, mel(0.45, 0.33, n) * res); L.push({ n: "chien_t", O: ot, ...T }, { n: "chien_tl", O: ot, ...T, t }); const w = corpsF + Math.sin(now / (joie ? 60 : 340)) * (joie ? 0.6 : 0.22) * (1 - n); L.push({ n: "chien_q", O: au(0, -0.19, mel(0.30, 0.22, n)), ...axes(w), t }); for (const e of L.slice(-5)) if (!e.t) delete e.t; }
    return L;
  }
  /* Les ciseaux s'ouvrent et se ferment au bout de la main ; le pinceau va et vient. */
  function outils(L, f) { const { q } = f, n = q.outil, now = performance.now(); if (n !== "coupe" && n !== "barbe" && n !== "couleur") return; const O = f.mains[q.outilM], tete = f.vise || plus(O, f.F), C = unit(plus(tete, O, -1)), A_ = unit(croix(C, [0, 0, 1])), B = croix(C, A_); if (n === "coupe") { const o = 0.08 + Math.abs(Math.sin(now / 95)) * 0.42; for (const s of [-1, 1]) { const c = Math.cos(o * s), z = Math.sin(o * s), A2 = plus(fois(A_, c * s), C, -z * s), C2 = plus(fois(C, c), A_, z); L.push({ n: "lame", O: plus(O, C, 0.05), A: fois(A2, 1.4), B: fois(B, 1.4), C: fois(C2, 1.4), ou: [q.x, q.y] }); } } else L.push({ n: "pinceau", O: plus(O, C, 0.04), A: fois(A_, 1.3), B: fois(B, 1.3), C: fois(C, 1.3), ou: [q.x, q.y] }); }

  /* ── PAR-DESSUS ── le drap, les aiguilles, les mèches, la poudre, les cœurs. */
  const drapDe = (i) => { const s = j.surprise(i); if (!s) return 1; const e = j.etapeDe(s.E, s.i).k; return ["tour", "fin"].includes(e) ? 1 : e === "voile" ? doux((s.u - 0.35) / 0.65) : 0; };
  function decor(X) {
    const { V, now } = X, o = V.o, gl = X.gl, nk = V.nuit, ref = !!V.reflet; for (const p of X.Q) { const e = p.e, f = FIG.get(p.q.id) || {}; Object.assign(f, { t: now, q: p.q, O: p.O, A: p.A, F: p.F, T: p.T, c: plus(p.T.O, p.T.C, 0.30), mains: e.mains && p.monde ? e.mains.map(p.monde) : null }); FIG.set(p.q.id, f); if (p.q.outil) { const s = j.seances().find((q) => q.la && (q.qui ? "sllison" : "slfroufrou") === p.q.id), v = s && FIG.get(s.moi ? "slmoi" : "sl" + s.id); f.vise = v ? v.c : null; } }
    if (!T3.ouvre(X)) { X.reprend(); return; } const cl = Math.cos(V.S.lacet), sl = Math.sin(V.S.lacet), st = Math.sin(V.S.tang), ht_ = [-st * cl, -st * sl, Math.cos(V.S.tang)], dr = [-sl, cl, 0], jour = 1 - 0.18 * nk;
    const face = (p, l, ht, a = 0) => { const c = Math.cos(a), s = Math.sin(a), u = plus(fois(dr, c * l), ht_, s * l), v = plus(fois(dr, -s * ht), ht_, c * ht); return T3.quad(plus(plus(p, u, -1), v), plus(plus(p, u), v), plus(plus(p, u), v, -1), plus(plus(p, u, -1), v, -1)); };
    if (!ref) {
      for (let i = 0; i < 2; i++) { const u = drapDe(i); if (u >= 1) continue; const g = M.POSTES[i].miroir, x0 = g.x - 1.56, x1 = g.x + 1.56, y = GLACE + 0.12, z1 = 4.52, z0 = mel(1.13, 4.2, u); T3.pose(X, "drap", T3.quad([x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0]), [jour, jour, jour, 1 - doux((u - 0.8) / 0.2)]); }
      const mn = h.ambiance().min, main = (a, l, w) => { const c = Math.cos(a), s = Math.sin(a), p = [12, M.SALLE.y + 0.157, 3.72], u = [c * w, 0, -s * w], v = [s, 0, c]; return T3.quad(plus(plus(p, v, l), u, -1), plus(plus(p, v, l), u), plus(plus(p, v, -l * 0.18), u), plus(plus(p, v, -l * 0.18), u, -1)); }; T3.pose(X, "aiguille", [...main((mn / 720) * TAU, 0.14, 0.022), ...main((mn / 60) * TAU, 0.215, 0.016)], [1, 1, 1, 1]);
    }
    gl.depthMask(false); const C = new Map(); for (const m of S.meches) { const c = Math.cos(m.a) * 0.13, s = Math.sin(m.a) * 0.13, q = [m.x, m.y, 0.012]; if (!C.has(m.c)) C.set(m.c, []); C.get(m.c).push(...T3.quad([q[0] - c + s * 0.5, q[1] - s - c * 0.5, q[2]], [q[0] + c + s * 0.5, q[1] + s - c * 0.5, q[2]], [q[0] + c - s * 0.5, q[1] + s + c * 0.5, q[2]], [q[0] - c - s * 0.5, q[1] - s + c * 0.5, q[2]])); }
    for (const s of j.seances()) if (s.la === "bac" && s.t > 0 && s.u > 0.08) {      // les bulles de savon montent du bac, devant les yeux de qui est couché
      const b = M.BACS[lieuDe("bac", s.poste)], Q = [], v = clamp(Math.min((s.u - 0.08) * 6, (1 - s.u) * 8), 0, 1); for (let i = 0; i < 16; i++) { const q = (now / (3600 + 1400 * alea(i)) + alea(i + 7)) % 1, l = (0.018 + 0.030 * alea(i + 20)) * Math.min(1, q * 7) * v; Q.push(...face([3.3 + (alea(i + 3) - 0.2) * 1.3 + 0.07 * Math.sin(now / 700 + i * 2), b.y + (alea(i + 11) - 0.5) * 1.3 + 0.06 * Math.cos(now / 900 + i), 1.25 + q * 1.7], l, l)); } T3.pose(X, "bulle", Q, [1, 1, 1, 0.9]);
    }
    for (const s of j.seances()) {
      if (!s.la || !(s.t > 0) || (s.moi && !ref)) continue; const f = FIG.get(s.moi ? "slmoi" : "sl" + s.id); if (!f) continue; const e = j.etapeDe(s.E, s.i), c = f.c, u = s.u;
      if (e.k === "coupe") { const cc = j.cheveux(s); if (!C.has(cc)) C.set(cc, []); for (let i = 0; i < 6; i++) { const q = (now / 900 + i / 6) % 1, k = Math.floor(now / 900 + i / 6) * 6 + i, a = alea(k) * TAU; C.get(cc).push(...face([c[0] + Math.cos(a) * 0.34, c[1] + Math.sin(a) * 0.34, c[2] + 0.1 - q * q * 1.3], 0.07, 0.035, q * 5 + i)); } }
      if (e.k === "voile") { const N = [[1, 0.95, 0.96], [0.97, 0.80, 0.86], [1, 0.92, 0.85]]; for (let k = 0; k < 3; k++) { const Q = []; for (let i = k; i < 24; i += 3) { const a = i * 2.4, r = 0.55 * alea(i) * doux(u * 1.6), l = (0.16 + 0.16 * alea(i + 30)) * (0.5 + doux(u * 1.6)); Q.push(...face([c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r, c[2] + (alea(i + 9) - 0.4) * 0.6 * doux(u * 1.5) + 0.2 * u], l, l)); } T3.pose(X, "nuage", Q, [...N[k], clamp(Math.min(u * 6, (1 - u) * 1.8), 0, 1) * 0.75]); } }
      if (e.k === "tour" || e.k === "fin") { const Q = []; for (let i = 0; i < 9; i++) { const q = (now / 1500 + alea(i)) % 1, a = alea(i + 5) * TAU, l = Math.sin(q * Math.PI) * 0.07; Q.push(...face([c[0] + Math.cos(a) * 0.5, c[1] + Math.sin(a) * 0.5, c[2] + (alea(i + 60) - 0.3) * 0.7 + 0.25 * q], l, l)); } T3.pose(X, "etoile", Q, [1, 0.91, 0.62, 1]); }
    }
    for (const [c, Q] of C) T3.pose(X, "meche", Q, [...rgb1(c).map((v) => v * jour), 1]);
    { const f = FIG.get("slfroufrou"); if (S.fr && S.fr.geste === "fin" && f && now - f.t < 250) { const Q = []; for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { const q = (now / 620 + i / 5) % 1; Q.push(...face(plus(plus(plus(f.T.O, f.T.C, 0.27 + 0.35 * Math.sin(q * 2.6) - q * 0.5), f.T.B, 0.27), f.T.A, s * (0.12 + q * 0.5)), 0.035, 0.045)); } T3.pose(X, "larme", Q, [0.70, 0.88, 0.97, 0.9]); } }
    if (S.caresse && now - S.caresse < 2600) { const c = M.COUSSIN, t = (now - S.caresse) / 1000, Q = []; for (let i = 0; i < 5; i++) { const q = clamp(t * 0.7 - i * 0.12, 0, 1); if (q > 0 && q < 1) { const l = 0.075 * Math.sin(q * Math.PI); Q.push(...face([c.x + Math.sin(i * 2.1 + q * 4) * 0.22, c.y + Math.cos(i * 2.1) * 0.12, 0.85 + q * 0.8], l, l)); } } T3.pose(X, "coeur", Q, [0.93, 0.36, 0.52, 1]); }
    gl.depthMask(true); X.reprend();
  }
  const glaces = () => { const o = S.yeux.vue.o, L = M.POSTES.map((p, i) => ({ p: [p.x, GLACE], n: [0, 1], l: p.miroir.l, z0: p.miroir.z0, z1: p.miroir.z1, pts: p.miroir.pts, i })).filter((g) => drapDe(g.i) > 0.02 && o[1] > GLACE + 0.05); if (leger3d() && L.length > 1) L.sort((a, b) => Math.abs(a.p[0] - o[0]) - Math.abs(b.p[0] - o[0])).pop(); return L; };      // une tablette ne peint que la plus proche ; l'autre garde l'image de Blender

  /* ── PEINDRE ── rend `true` quand la vue couvre tout : le dessus n'a plus à se peindre. */
  /* `heure` (la teinte de l'aube et du crépuscule, faite pour les vitraux de la cathédrale) rendait les lampes violettes : ici on ne garde que le fondu du jour à la nuit. */
  const part = () => { const amb = h.ambiance(); R.heure = null; return amb.heure ? amb.heure.f : amb.nuit > 0.5 ? 1 : 0; };
  const eveiller = () => { if (!possible() || S.yeux || S.s) return; const v = { o: vise().o, nom: "nef" }; RG.eveiller(v, part(), () => figures(performance.now(), v.o), planches); };
  function peindre(now) {
    const y = S.yeux, W = canvas.width, H = canvas.height, k = doux(y.u), nuit = part(), vue = y.vue; if (!possible()) { fermer(); if (!y.fin) return false; } LIEU.air = null; ctx.setTransform(1, 0, 0, 1, 0, 0); if (y.u <= 0 && !y.fin) { RG.appreter(vue, nuit, [], figures(now, vue.o), planches, 7); R.decor = decor; if (now - y.t > 700) y.u = 0.001; return false; }
    const ch = W < H ? 1.45 : vise().ch || 1.20; Y.ch += (ch - Y.ch) * Math.min(1, Math.max(0, now - Y.cht) / 1000 * 2.2); Y.cht = now; R.champ = Y.ch;      /* devant la glace on se penche vers son reflet : à champ large, on s'y voyait trop petit */
    R.effets = true; R.ciel = 0; R.feux = []; R.decor = decor; R.miroirs = glaces(); const sou = Math.sin(now / 2600) * 0.004; R.tang += sou; ctx.globalAlpha = k; const ok = RG.peindre(ctx, W, H, vue, nuit, [], figures(now, vue.o), planches, now); R.tang -= sou; ctx.globalAlpha = 1; if (!ok) { if (y.u > 0.02) y.u = 0.02; return false; }
    const g = ctx.createRadialGradient(W / 2, H * 0.48, Math.min(W, H) * 0.45, W / 2, H / 2, Math.hypot(W, H) * 0.56); g.addColorStop(0, "rgba(16,8,14,0)"); g.addColorStop(1, `rgba(16,8,14,${0.30 * k})`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    if (S.s && S.s.la && S.s.t > 0 && j.etapeDe(S.s.E, S.s.i).k === "voile") { const u = S.s.u; ctx.fillStyle = `rgba(255,240,245,${(0.94 * k * clamp(Math.min(u / 0.34, (1 - u) / 0.42), 0, 1)).toFixed(3)})`; ctx.fillRect(0, 0, W, H); }      // la poudre nous passe devant les yeux : quand elle retombe, c'est fait
    return y.u >= 1;
  }
  const projete = (x, y, z) => { const [l, t, d] = A.versAngles(S.yeux.vue.o, x, y, z), s = RG.projete(canvas.width, canvas.height, l, t); return s ? [s[0], s[1], d] : null; };
  /* Où poser une bulle : sur la personne ; dans la glace, si c'est là qu'on la voit ; sinon au bord, de son côté. */
  function bulle(x, y, z) { const W = canvas.width, dans = (s) => s && s[0] > W * 0.04 && s[0] < W * 0.96, a = projete(x, y, z); if (dans(a)) return a; const b = projete(x, 2 * GLACE - y, z); if (dans(b) && M.POSTES.some((p) => { const o = S.yeux.vue.o, t = (GLACE - o[1]) / (2 * GLACE - y - o[1]), q = o[0] + (x - o[0]) * t; return Math.abs(q - p.x) < 1.2; })) return b; const an = tour(Math.atan2(y - S.yeux.vue.o[1], x - S.yeux.vue.o[0]) - R.lacet); return [an < 0 ? 0 : W, canvas.height * 0.45]; }
  return { Y, R, RG, ouvert, possible, peut, ouvrir, fermer, tirer, regarde, suivre, tourner, marcher, enFace, eveiller, peindre, bulle, FIG, avance: () => RG.avance(), enAttente: () => ouvert() && !S.yeux.fin && !R.pret && performance.now() - S.yeux.t > 700, lacher: () => { S.yeux = null; RG.lacher(true); vider(); TOURNE.clear(); FIG.clear(); Y.k = {}; }, etat: () => ({ pret: R.pret, u: S.yeux && S.yeux.u, lacet: R.lacet, tang: R.tang, gens: R.gens, o: S.yeux && S.yeux.vue.o, face: Y.face && Y.face.k, ici: cleDe(), ...(RG.etat() || {}) }) };
}
