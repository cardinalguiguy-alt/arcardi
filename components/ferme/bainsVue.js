/* =============================================================================
   bainsVue.js — LA VUE DU TOIT DE LA PISCINE (2026-12-24, lot 2) : LA VALLÉE, ET LA LONGUE-VUE QUI LA FOUILLE.
   -----------------------------------------------------------------------------
   UN SEUL TABLEAU, DEUX USAGES : la bande derrière le bastingage et ce qu'on voit dans la longue-vue sont la même peinture (3072 × 384 px, quatre par pixel
   d'art) ; ce qu'on devine au loin du pont se retrouve, à sa place, dans l'oculaire. La terre est peinte par `bainsVallee.js` avec les vraies façades de la
   ville et les pinceaux du voyage en train ; ici, l'heure et la météo du jeu (le tableau est recomposé quand le ciel a changé, jamais à chaque image) et tout
   ce qui bouge, dans le même repère (`vivant`) : le train qu'on a pris, la montgolfière, les ailes du moulin, les passants — et les amis qui sont en ville.
   ⚠️ LA PEINTURE PREND PRÈS D'UNE SECONDE : `preparerVue` l'étale (quelques millisecondes par image) dès l'entrée aux bains. Pas prête : le ciel seul.
   ⚠️ LES TROUVAILLES (`TRESORS`) sont des points du tableau : la longue-vue les reconnaît quand elles restent au centre ; le carnet est au joueur (localStorage).
   ========================================================================== */
import * as VA from "./bainsVallee";
import { ailes, ballon, vache } from "./trainArt";
import { borne as bo, trame } from "./trainPays";
import { arrivees, habillee, photo } from "./facades";
const TAU = Math.PI * 2, LP = VA.LP, HP = VA.HP, VIADUC = VA.VIADUC, MOULIN = VA.MOULIN;
const h2 = (x, y) => { let h = Math.imul(x | 0, 0x27d4eb2d) ^ Math.imul((y | 0) + 0x165667b1, 0x85ebca77); h ^= h >>> 15; h = Math.imul(h, 0x2c1b3c6d); return ((h ^ (h >>> 13)) >>> 0) / 4294967296; };
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), toile = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; };
const rvb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), mel = (a, b, k) => { const p = rvb(a), q = rvb(b); return "#" + p.map((v, i) => Math.round(v + (q[i] - v) * clamp(k, 0, 1)).toString(16).padStart(2, "0")).join(""); };
const enToile = (b) => { const c = toile(b.w, b.h); c.getContext("2d").putImageData(new ImageData(b.d, b.w, b.h), 0, 0); return c; };
/* Des repères sur les façades : un point de l'image du jeu (px de `-z1`), porté dans le tableau. */
const sur = (nom, larg, haut, px, py) => { const [, X, Y, k] = VA.MONUMENTS.find((m) => m[0] === nom); return [X + (px - larg / 2) * k, Y - (haut - py) * k]; };
const HORLOGE = sur("townhall", 211, 190, 104.5, 80), FENETRE = sur("townhall", 211, 190, 165, 128), CLOCHES = [sur("eglise", 317, 302, 101, 124), sur("eglise", 317, 302, 213, 124)], PECHEUR = [2444, 270], VACHE = [2836, 306];
/* Où regarder : [x, y] fixe, ou une fonction de l'instant (ms) ; rend null quand il n'y est pas. */
const trainX = (now) => { const u = ((now / 1000) % 95) / 30; return u > 1 ? null : VIADUC.x0 - 90 + u * (VIADUC.x1 - VIADUC.x0 + 520); }, ballonA = (now) => { const u = ((now / 1000) % 210) / 210; return [2950 - u * 2900, 64 + 15 * Math.sin(u * 9) + 6 * Math.sin(now / 2300)]; };   // toujours au-dessus des flèches
export const TRESORS = [
  { id: "cloches", p: () => [(CLOCHES[0][0] + CLOCHES[1][0]) / 2, CLOCHES[0][1]], d: 44 }, { id: "maire", p: () => [FENETRE[0], FENETRE[1]] }, { id: "train", p: (n) => { const x = trainX(n); return x == null || x < VIADUC.x0 + 40 || x > VIADUC.x1 ? null : [x - 60, VIADUC.y - 16]; } },
  { id: "ballon", p: (n) => ballonA(n) }, { id: "pecheur", p: () => PECHEUR }, { id: "vache", p: () => VACHE }, { id: "moulin", p: () => [MOULIN.x, MOULIN.y + 6] },
];

/* ── LA TERRE ── une par saison et par neige ; on ne garde que la dernière. ⚠️ WebKit compte les canevas : l'ancienne est réduite à rien tout de suite. */
let TERRE = null, CHANTIER = null; const cleT = (saison, neige) => saison + (neige ? "|n" : "");
export function preparerVue(amb, saison, ms = 5) {
  const neige = (amb.sol || 0) > 0.8, cle = cleT(saison, neige); if (TERRE && TERRE.cle === cle) return true; if (!arrivees(VA.besoins(neige))) return false;
  if (!CHANTIER || CHANTIER.cle !== cle) { const memo = new Map(), res = { facade: (n) => { if (!memo.has(n)) memo.set(n, habillee(n, neige)); return memo.get(n); }, lueur: (n) => photo(n + "-glow").b }; CHANTIER = { cle, it: VA.peindreVallee(saison, neige, res) }; }
  const fin = performance.now() + ms; do { const r = CHANTIER.it.next(); if (!r.done) continue; const t = VA.petitTrain(saison, neige); if (TERRE) for (const k of ["c", "l"]) TERRE[k].width = TERRE[k].height = 0;
    TERRE = { cle, c: enToile(r.value.b), l: enToile(r.value.l), fumees: r.value.fumees, lampes: r.value.lampes, nez: t.nez, jour: { train: enToile(t.b), feux: enToile(t.l), ballon: enToile(ballon()), ailes: ailes(10).map(enToile), vache: [vache(0), vache(1)].map(enToile) }, vif: null }; CHANTIER = null; CLE = ""; return true; } while (performance.now() < fin); return false;
}
/* Les nuages : des cumulus plats dessous, en paliers tramés, comme ceux du train. Leur forme est fixe ; leurs deux couleurs suivent l'heure. */
const FORMES = Array.from({ length: 6 }, (_, i) => { const w = 130 + Math.floor(h2(i, 1) * 130), h = 34 + Math.floor(h2(i, 2) * 26), k = new Float32Array(w * (h + 6)), bl = Array.from({ length: 13 }, (_, q) => { const u = (q + 0.5) / 13, r = h * (0.28 + 0.36 * Math.sin(Math.PI * u) * (0.6 + 0.4 * h2(i * 20 + q, 3))); return [u * (w - 2 * r) + r, h - r * (0.75 + 0.5 * h2(i * 20 + q, 4)), r]; }); for (let y = 0; y < h - 1; y++) for (let x = 0; x < w; x++) { let m = 0; for (const [X, Y, r] of bl) { const d = Math.hypot(x - X, (y - Y) * 1.12) / r; if (d < 1) m = Math.max(m, 0.62 - ((x - X) * 0.25 + (y - Y) * 0.8) / r * 0.5); } if (m) k[y * w + x] = 0.02 + bo(Math.round((m + (trame(x, y) - 0.5) * 0.13) * 5) / 5); } return { w, h: h + 6, k }; });
const NUES = [];

/* ── LE TABLEAU : le ciel de l'heure, la terre à cette lumière, les fenêtres allumées ── */
let VUE = null, CLE = "", TMP = null;
/* ⚠️ DEUX TOILES, LE CIEL ET LA TERRE, et les nuages entre les deux : peints par-dessus le tout, ils passaient devant les flèches de la cathédrale. */
function tableauVue(amb, saison) {
  preparerVue(amb, saison); const m = amb.min, nk = amb.nuit, sol = clamp(amb.soleil, 0, 1), k = [Math.floor(m / 12), Math.round(nk * 12), Math.round(sol * 5), TERRE ? TERRE.cle : ""].join("|"); if (k === CLE && VUE) return; CLE = k; if (!VUE) { VUE = toile(LP, HP); TMP = toile(LP, HP); }
  const soir = clamp(1 - Math.abs(m - 1140) / 110, 0, 1) * (0.35 + 0.65 * sol), aube = clamp(1 - Math.abs(m - 390) / 90, 0, 1) * (0.35 + 0.65 * sol), g = VUE.getContext("2d"), gris = 1 - sol; let haut = mel("#4a9fe0", "#8b99a8", gris * 0.9), bas = mel("#d2f0fb", "#c9d2d8", gris * 0.9);
  haut = mel(haut, "#5a4fa8", soir * 0.9); bas = mel(bas, "#ff9a5c", soir); haut = mel(haut, "#6f7fc0", aube * 0.7); bas = mel(bas, "#ffc9b0", aube * 0.9); haut = mel(haut, "#080e2c", nk); bas = mel(bas, "#27346e", nk * (1 - soir * 0.35));
  for (let y = 0; y < 260; y += 2) { g.fillStyle = mel(haut, bas, Math.pow(Math.floor((y / 260) * 22) / 21, 1.25)); g.fillRect(0, y, LP, 2); } g.fillStyle = bas; g.fillRect(0, 260, LP, HP - 260);
  // le couchant est à l'ouest (à gauche), l'aube à l'est
  for (const [a, x, c] of [[soir, 0, "255,150,70"], [aube, LP, "255,190,140"]]) if (a > 0.03) { const q = g.createRadialGradient(x, 236, 20, x, 236, 1300); q.addColorStop(0, `rgba(${c},${(0.75 * a).toFixed(2)})`); q.addColorStop(1, `rgba(${c},0)`); g.fillStyle = q; g.fillRect(0, 0, LP, 260); }
  if (nk > 0.3) { for (let i = 0; i < 520; i++) { const y = 230 * h2(i, 91) ** 1.4; g.fillStyle = `rgba(255,250,232,${(nk * sol * (0.35 + 0.65 * h2(i, 92)) + 0.02).toFixed(2)})`; const s = h2(i, 93) > 0.93 ? 3 : h2(i, 94) > 0.6 ? 2 : 1; g.fillRect(Math.round(LP * h2(i, 90)), Math.round(y), s, s); } g.fillStyle = `rgba(255,246,214,${(nk * (0.35 + 0.65 * sol)).toFixed(2)})`; for (let j = -20; j <= 20; j++) { const w = Math.sqrt(400 - j * j), o = Math.sqrt(Math.max(0, 324 - (j - 5) ** 2)); g.fillRect(1500 - w, 66 + j, 2 * w, 1); if (o) { g.save(); g.fillStyle = mel(haut, bas, 0.12); g.fillRect(1510 - o, 66 + j, 2 * o, 1); g.restore(); } } }
  /* La même lumière pour tout ce qui est peint au jour : la terre, et ce qui s'y promène. */
  const eclaire = (t, w, h) => { t.globalCompositeOperation = "source-atop"; const teinte = (c, a) => { if (a > 0.01) { t.globalAlpha = a; t.fillStyle = c; t.fillRect(0, 0, w, h); t.globalAlpha = 1; } }; teinte("#7d8a96", gris * 0.34 * (1 - nk)); teinte("#ff8a4a", soir * 0.20 * (1 - nk * 0.6)); teinte("#4a2f7a", soir * 0.16); teinte("#ffc0a0", aube * 0.22); teinte("#0f1740", nk * 0.76); t.globalCompositeOperation = "source-over"; };
  { const cl = rvb(mel(mel(mel("#ffffff", bas, 0.16 + 0.3 * soir), "#98a3b0", gris * 0.8), haut, nk * 0.72)), om = rvb(mel(mel(mel(haut, bas, 0.62), "#78828f", 0.14), "#5c6676", gris * 0.75)); FORMES.forEach((F, i) => { const im = new ImageData(F.w, F.h); for (let p = 0; p < F.k.length; p++) if (F.k[p]) { for (let c = 0; c < 3; c++) im.data[p * 4 + c] = om[c] + (cl[c] - om[c]) * F.k[p]; im.data[p * 4 + 3] = 255; } const c = NUES[i] || (NUES[i] = toile(F.w, F.h)); c.getContext("2d").putImageData(im, 0, 0); }); }
  if (!TERRE) return; const t = TMP.getContext("2d"); t.clearRect(0, 0, LP, HP); t.drawImage(TERRE.c, 0, 0); eclaire(t, LP, HP);
  { const z = t.createLinearGradient(0, 90, 0, 262), b = rvb(bas).join(","); z.addColorStop(0, `rgba(${b},1)`); z.addColorStop(1, `rgba(${b},0)`); t.globalCompositeOperation = "source-atop"; t.globalAlpha = 0.26 + 0.2 * gris; t.fillStyle = z; t.fillRect(0, 0, LP, 262); t.globalAlpha = 1; t.globalCompositeOperation = "source-over"; }   // l'air entre nous et les montagnes
  if (nk > 0.02) { t.globalCompositeOperation = "lighter"; t.globalAlpha = Math.min(1, nk * 1.1); t.drawImage(TERRE.l, 0, 0); t.globalAlpha = 1; for (const [x, y] of TERRE.lampes) { const q = t.createRadialGradient(x, y, 1, x, y, 34); q.addColorStop(0, `rgba(255,190,100,${(0.42 * nk).toFixed(2)})`); q.addColorStop(1, "rgba(255,190,100,0)"); t.fillStyle = q; t.fillRect(x - 34, y - 34, 68, 68); } t.globalCompositeOperation = "source-over"; }
  const vif = TERRE.vif || (TERRE.vif = {}), J = TERRE.jour, refait = (d, s) => { d.width = s.width; d.height = s.height; const q = d.getContext("2d"); q.drawImage(s, 0, 0); eclaire(q, s.width, s.height); return d; };
  for (const n of ["train", "ballon"]) vif[n] = refait(vif[n] || toile(1, 1), J[n]); for (const n of ["ailes", "vache"]) vif[n] = J[n].map((s, i) => refait((vif[n] && vif[n][i]) || toile(1, 1), s));
}

/* Le fond, dans le repère du tableau : le ciel, ses nuages (plus nombreux quand le temps se couvre), la terre. */
export function fondVue(g, now, amb, saison, vu) {
  tableauVue(amb, saison); g.drawImage(VUE, 0, 0); const s = now / 1000, nb = Math.round(6 + 12 * (1 - clamp(amb.soleil, 0, 1)));
  for (let k = 0; k < nb; k++) { const L = LP + 700, x = ((h2(k, 101) * L + s * (3 + 4 * h2(k, 102))) % L) - 350, c = NUES[k % NUES.length]; if (c && x > vu[0] - 300 && x < vu[1] + 300) g.drawImage(c, Math.round(x - c.width / 2), Math.round(6 + 92 * h2(k, 103))); } if (TERRE) g.drawImage(TMP, 0, 0);
}
/* Un passant sous la lumière du moment. ⚠️ Pas de `ctx.filter` : Safari ne le connaît pas, et les promeneurs y brilleraient dans la nuit. */
let PASS = null; const passant = (F, im, rang, nk) => { const w = 16 * F.k, h = 24 * F.k; if (!PASS) PASS = toile(32, 48); if (PASS.width !== w) { PASS.width = w; PASS.height = h; } const q = PASS.getContext("2d"); q.clearRect(0, 0, w, h); q.globalCompositeOperation = "source-over"; q.drawImage(F.f, im * w, rang * h, w, h, 0, 0, w, h); if (nk > 0.05) { q.globalCompositeOperation = "source-atop"; q.globalAlpha = 0.5 * nk; q.fillStyle = "#0f1740"; q.fillRect(0, 0, w, h); q.globalAlpha = 1; } return PASS; };

/* ── CE QUI BOUGE, dans le repère du tableau ── `vu` : [x0, x1], ce qu'on regarde ; `gens` : qui passe dans la rue du bas (`{ x, dir, f, k, im }`, une feuille de
   personnage et son pas), au jour ; ils prennent ici la nuit. */
export function vivant(g, now, amb, vu, gens) {
  if (!TERRE || !TERRE.vif || !TERRE.vif.train) return; const V = TERRE.vif, nk = amb.nuit, sol = clamp(amb.soleil, 0, 1), s = now / 1000, R = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.max(1, Math.round(w)), Math.max(1, Math.round(h))); }, dans = (x, m = 80) => x > vu[0] - m && x < vu[1] + m, im = (c, x, y) => g.drawImage(c, Math.round(x), Math.round(y)), N = (c, k = 0.70) => mel(c, "#141a38", nk * k);
  // la montgolfière ; la nuit, sa flamme l'éclaire du dedans
  { const [x, y] = ballonA(now); if (dans(x)) { im(V.ballon, x - 23, y - 22); if (nk > 0.4 && Math.sin(s * 1.7) > 0.3) { g.globalCompositeOperation = "lighter"; const q = g.createRadialGradient(x, y + 14, 2, x, y + 4, 26); q.addColorStop(0, "rgba(255,170,70,0.75)"); q.addColorStop(1, "rgba(255,120,40,0)"); g.fillStyle = q; g.fillRect(x - 23, y - 22, 46, 48); g.globalCompositeOperation = "source-over"; R(x - 2, y + 25, 4, 6, "#ffd060"); } } }
  // les ailes du moulin
  if (dans(MOULIN.x)) { const n = V.ailes.length, i = Math.floor(s * 0.42 / (Math.PI / 2) * n) % n; im(V.ailes[i], MOULIN.x - 32, MOULIN.y - 36); }
  // le train du voyage, sur le viaduc ; il sort d'une colline et rentre dans l'autre
  { const x = trainX(now); if (x != null && dans(x, 420)) { const X = Math.round(x) - TERRE.nez, y = VIADUC.y - V.train.height; g.save(); g.beginPath(); g.rect(VIADUC.x0 - 62, 0, VIADUC.x1 - VIADUC.x0 + 124, HP); g.clip(); im(V.train, X, y + 1); if (nk > 0.1) { g.globalCompositeOperation = "lighter"; g.globalAlpha = nk; im(TERRE.jour.feux, X, y + 1); g.globalAlpha = 1; g.globalCompositeOperation = "source-over"; }
    for (let i = 0; i < 18; i++) { const v = (s * 1.6 + i) % 18, q = Math.floor(s * 1.6 + i) % 97, r = 3 + v * 0.85, px = x + 2 - v * 14, py = y - 1 - v * 2.4 - h2(q, 1) * 5; g.globalAlpha = 0.80 * (1 - v / 18); g.fillStyle = N(i % 3 ? "#f4f2ee" : "#d8d8dc", 0.6); g.beginPath(); g.arc(Math.round(px), Math.round(py), r, 0, TAU); g.fill(); } g.globalAlpha = 1; g.restore(); } }
  // le pêcheur sur le lac ; la vache qui broute, et qui nous regarde
  if (dans(PECHEUR[0])) { const X = PECHEUR[0] - 16, y = PECHEUR[1] + Math.sin(s * 0.9) * 1.2; if (!(amb.sol > 0.8)) { R(X, y, 32, 5, N("#8a4a2c")); R(X + 1, y, 30, 1, N("#c08a56")); R(X + 3, y + 5, 26, 2, N("#5f3220")); } R(X + 12, y - 9, 6, 9, N("#c9a23a")); R(X + 16, y - 9, 2, 9, N("#94742a")); R(X + 12, y - 14, 6, 5, N("#eec39a")); R(X + 9, y - 16, 12, 2, N("#d8b45c")); R(X + 12, y - 18, 6, 2, N("#c09a48")); g.strokeStyle = N("#5a4630"); g.lineWidth = 1; g.beginPath(); g.moveTo(X + 18, y - 6); g.lineTo(X + 36, y - 17); g.lineTo(X + 40, y + 4 + Math.sin(s * 2) * 1.5); g.stroke(); R(X + 39, y + 4 + Math.sin(s * 2) * 1.5, 3, 2, "#e84a3a"); if (nk > 0.4) R(X - 2, y - 5, 4, 5, "#ffd070"); }
  if (dans(VACHE[0])) { const c = V.vache[Math.sin(s / 2.1) + Math.sin(s / 0.9) > 0.6 ? 1 : 0]; g.drawImage(c, VACHE[0] - 15, VACHE[1] - 12, 31, 21); }
  // les fumées des toits ; les oiseaux ; une étoile filante
  for (const [k, [x, y]] of TERRE.fumees.entries()) { if (!dans(x)) continue; for (let i = 0; i < 7; i++) { const v = (s * 0.5 + i + k * 0.37) % 7; g.globalAlpha = 0.42 * (1 - v / 7); R(x + v * 3.4 + Math.sin(v + s * 0.4 + k) * 2, y - 2 - v * 7, 2 + v * 1.2, 2 + v * 0.9, nk > 0.5 ? "#8a94b8" : "#f4f2ee"); } } g.globalAlpha = 1;
  if (nk < 0.6) for (let k = 0; k < 7; k++) { const v = (s * 11 + 60 * k * (k & 1 ? 1 : 0.7)) % (LP + 200) - 100, y = 120 + 20 * Math.sin(s * 0.3) + Math.abs(k - 3) * 7, b = Math.sin(s * 7 + k) > 0 ? 3 : -1, x = v + Math.abs(k - 3) * -13; if (dans(x)) { R(x - 5, y - b, 4, 2, "#39424e"); R(x - 1, y, 3, 2, "#39424e"); R(x + 2, y - b, 4, 2, "#39424e"); } }
  if (nk > 0.6 && sol > 0.4) { const v = (s % 37) / 0.9, q = Math.floor(s / 37); if (v < 1) { const x = 300 + 2400 * h2(q, 7), y = 20 + 60 * h2(q, 8); for (let i = 0; i < 26; i++) { g.globalAlpha = (1 - i / 26) * Math.sin(v * Math.PI); R(x + (v * 190 - i * 5), y + (v * 60 - i * 1.6), 4, 2, "#fffbe8"); } g.globalAlpha = 1; } }
  // l'horloge de la mairie : l'heure du jeu ; les cloches de la cathédrale, qui se balancent aux premières minutes de chaque heure
  if (dans(HORLOGE[0])) for (const [u, l] of [[amb.min / 720, 2.4], [amb.min / 60, 3.8]]) { const a = u * TAU; g.strokeStyle = "#2b2622"; g.lineWidth = 1; g.beginPath(); g.moveTo(HORLOGE[0], HORLOGE[1]); g.lineTo(HORLOGE[0] + Math.sin(a) * l, HORLOGE[1] - Math.cos(a) * l); g.stroke(); }
  { const v = amb.min % 60; if (v < 9) for (const [i, [x, y]] of CLOCHES.entries()) if (dans(x)) { const a = Math.sin(s * 5.2 + i * 1.7) * 4 * Math.min(1, (9 - v) / 3); R(x - 5, y - 9, 10, 15, "#2a1d1c"); R(x + a - 1, y - 8, 2, 3, "#8a6a2c"); R(x + a - 3, y - 5, 6, 6, N("#e0b04a", 0.4)); R(x + a - 4, y + 1, 8, 2, N("#c08a34", 0.4)); R(x - a * 0.6 - 1, y + 3, 2, 2, "#5a4420"); } }
  // le maire, à sa fenêtre : il regarde la piscine, prend ses jumelles, et fait coucou
  if (dans(FENETRE[0], 30)) { const X = Math.round(FENETRE[0]) - 5, Y = Math.round(FENETRE[1]) - 7, c = Math.sin(s * 5) > 0 ? 0 : 2; R(X, Y, 10, 16, nk > 0.4 ? "#ffd68a" : "#46586a"); const u = Math.floor(s / 3.5) % 3, P2 = "#eec39a", o2 = "#c99470"; R(X + 1, Y + 11, 8, 5, "#3a4460"); R(X + 4, Y + 11, 2, 1, "#f4f0e6"); R(X + 4, Y + 12, 2, 4, "#c23b2c"); R(X + 2, Y + 4, 6, 6, P2); R(X + 3, Y + 10, 4, 1, o2); R(X + 2, Y + 2, 6, 2, "#c9c5bc"); R(X + 1, Y + 3, 1, 4, "#a9a59c"); R(X + 8, Y + 3, 1, 4, "#a9a59c"); R(X + 3, Y + 8, 4, 1, "#a9a59c");
    if (u === 1) { R(X + 2, Y + 5, 3, 3, "#2a2a32"); R(X + 5, Y + 5, 3, 3, "#2a2a32"); R(X + 3, Y + 6, 1, 1, "#9fd0e8"); R(X + 6, Y + 6, 1, 1, "#9fd0e8"); R(X + 1, Y + 7, 1, 4, "#3a4460"); R(X + 8, Y + 7, 1, 4, "#3a4460"); } else { R(X + 3, Y + 6, 1, 1, "#2a1d1c"); R(X + 6, Y + 6, 1, 1, "#2a1d1c"); if (u === 2) { R(X + 8, Y + 7 - c, 2, 5 + c, "#3a4460"); R(X + 8, Y + 4 - c, 2, 3, P2); } } }
  // la rue du bas : les passants, et les amis qui sont vraiment en ville
  for (const p of gens || []) { if (!dans(p.x, 20)) continue; const e = 0.62, w = 16 * e, h = 24 * e, F = p.f, y = VA.RUE - h + 2, rang = p.dir === 1 ? 1 : p.dir === 0 ? 0 : 2; g.fillStyle = "rgba(20,18,30,0.28)"; g.fillRect(Math.round(p.x - 4), Math.round(VA.RUE + 1), 9, 2); const S = g.imageSmoothingEnabled; g.imageSmoothingEnabled = true; g.save(); g.translate(p.x, y); if (p.dir === 2) g.scale(-1, 1); g.drawImage(passant(F, p.im, rang, nk), -w / 2, 0, w, h); g.restore(); g.imageSmoothingEnabled = S; }
}

/* ── LA LONGUE-VUE ─────────────────────────────────────────────────────────
   Q : { x, y, vx, vy (dans le tableau), k (l'œil s'ouvre, 0 à 1), vu: { id: secondes au centre } }. `carnet` : ce qu'on a déjà trouvé. */
export const ouvrirLunette = () => ({ x: 640 + 1700 * Math.random(), y: 190, vx: 0, vy: 0, k: 0, vise: null, t: 0, neuf: null });
export function pasLunette(q, dt, dx, dy, now, carnet, gens) {
  q.k = Math.min(1, q.k + dt * 2.2); q.vx += (dx * 330 - q.vx) * Math.min(1, dt * 3.2); q.vy += (dy * 190 - q.vy) * Math.min(1, dt * 3.2); q.x = clamp(q.x + q.vx * dt, 150, LP - 150); q.y = clamp(q.y + q.vy * dt, 84, 300);
  let m = null, d = 1; for (const t of TRESORS) { const p = t.p(now); if (!p) continue; const e = Math.hypot(p[0] - q.x, (p[1] - q.y) * 1.2) / (t.d || 34); if (e < d) { d = e; m = t.id; } } q.ami = null; let da = 46; for (const p of gens || []) if (p.nom) { const e = Math.hypot(p.x - q.x, (VA.RUE - 8 - q.y) * 0.8); if (e < da) { da = e; q.ami = p.nom; } } q.t = m && m === q.vise ? q.t + dt : 0; q.vise = m; if (m && q.t > 0.7 && !carnet.includes(m)) { q.neuf = m; return m; } return null;
}
/* 2026-12-27 — AU DOIGT, ON TIRE LE PAYSAGE (`dx`, `dy` : pixels d'écran), sans élan : ce qu'on tient au centre y reste. `PAS` : points du tableau par pixel
   de doigt, le même debout et couché (réglé sur l'image, l'écran debout demandait 6 900 px de glissé d'un bout à l'autre ; ici 4 200, des deux façons). */
const PAS = 2 / 3;
export function glisserLunette(q, dx, dy) { q.x = clamp(q.x - dx * PAS, 150, LP - 150); q.y = clamp(q.y - dy * PAS, 84, 300); q.vx = q.vy = 0; }
let OEIL = null;
export function peindreLunette(ctx, W, H, q, now, amb, saison, gens) {
  const e = Math.max(2, Math.round(H / 230)), r = Math.min(W, H) * 0.46, w = Math.ceil(2 * r / e) + 2, h = w; if (!OEIL || OEIL.width !== w) OEIL = toile(w, h); const g = OEIL.getContext("2d"), x0 = Math.round(q.x + Math.sin(now / 900) * 1.6 - w / 2), y0 = Math.round(q.y + Math.sin(now / 1270) * 1.2 - h / 2); g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = false; g.fillStyle = "#0b1020"; g.fillRect(0, 0, w, h); g.setTransform(1, 0, 0, 1, -x0, -y0);
  fondVue(g, now, amb, saison, [x0, x0 + w]); if (y0 < 0) g.drawImage(VUE, 0, 0, LP, 2, 0, y0, LP, -y0); if (y0 + h > HP) g.drawImage(TERRE ? TMP : VUE, 0, HP - 2, LP, 2, 0, HP, LP, y0 + h - HP); vivant(g, now, amb, [x0, x0 + w], gens);
  if (amb.neige > 0.14) { g.fillStyle = "#ffffff"; for (let i = 0; i < 90; i++) g.fillRect(x0 + ((h2(i, 1) * w + now / 60 * (0.5 + h2(i, 3))) % w), y0 + ((h2(i, 2) * h + now / 28 * (0.6 + h2(i, 4))) % h), 2, 2); } if (amb.pluie > 0.05) { g.fillStyle = "rgba(210,230,255,0.45)"; for (let i = 0; i < 120 * amb.pluie; i++) g.fillRect(x0 + h2(i, 1) * w, y0 + ((h2(i, 2) * h + now / 2.4) % h), 1, 9); }
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.imageSmoothingEnabled = false; ctx.fillStyle = "#050a10"; ctx.fillRect(0, 0, W, H); const cx = W / 2, cy = H / 2, R = r * (0.2 + 0.8 * q.k * (2 - q.k)); ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.save(); ctx.clip(); ctx.drawImage(OEIL, Math.round(cx - w * e / 2), Math.round(cy - h * e / 2), w * e, h * e);
  const o = ctx.createRadialGradient(cx, cy, R * 0.72, cx, cy, R); o.addColorStop(0, "rgba(4,8,14,0)"); o.addColorStop(0.75, "rgba(4,8,14,0.35)"); o.addColorStop(1, "rgba(4,8,14,0.95)"); ctx.fillStyle = o; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 0.10; ctx.fillStyle = "#ffffff"; ctx.beginPath(); ctx.ellipse(cx - R * 0.35, cy - R * 0.5, R * 0.5, R * 0.16, -0.5, 0, TAU); ctx.fill(); ctx.globalAlpha = 1; ctx.restore();
  for (const [d, l, c] of [[4, 10, "#6a4a1c"], [1, 5, "#e0b054"], [9, 2, "#c08a34"]]) { ctx.strokeStyle = c; ctx.lineWidth = l * H / 700; ctx.beginPath(); ctx.arc(cx, cy, R + d * H / 700, 0, TAU); ctx.stroke(); }
  // le réticule, et l'anneau qui se referme quand on tient quelque chose
  ctx.strokeStyle = "rgba(255,240,205,0.55)"; ctx.lineWidth = Math.max(1, H / 700); for (const [a, b] of [[1, 0], [0, 1]]) for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(cx + a * s * R * 0.07, cy + b * s * R * 0.07); ctx.lineTo(cx + a * s * R * 0.13, cy + b * s * R * 0.13); ctx.stroke(); } if (q.vise) { ctx.strokeStyle = "#ffd25a"; ctx.lineWidth = 3 * H / 700; ctx.beginPath(); ctx.arc(cx, cy, R * 0.16, -Math.PI / 2, -Math.PI / 2 + TAU * Math.min(1, q.t / 0.7)); ctx.stroke(); }
  ctx.restore(); return { cx, cy, R };
}
