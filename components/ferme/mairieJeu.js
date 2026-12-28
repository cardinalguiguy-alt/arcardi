/* =============================================================================
   mairieJeu.js — L'HÔTEL DE VILLE, DEDANS : LE JEU (2026-12-27)
   -----------------------------------------------------------------------------
   Même contrat que la cathédrale (`creerNef`) : le jeu prête son dessin et son réseau (`h`), le module ne sait rien de son état. Le plan : `mairie.js` ; le dessin : `mairieArt.js` ; l'écran : `MairieHud.js`.
   LES GENS. Léonie au comptoir ; Barnabé, l'huissier, qui remonte la pendule à chaque heure et MARCHE devant qui lui demande son chemin ; Clémence, la géomètre, entre sa table et ses casiers ; deux ou trois habitants qui attendent.
   RÉSEAU : rien de neuf ne voyage. Les rondes se déduisent de l'heure du jeu, les mêmes chez tous. Suivre l'huissier tient dans le message de position qui part déjà (`pub` : ["h", le lieu, d'où il part]) : chacun rejoue la même marche.
   Le banc : `tools/verify-mairie.mjs`.
   ========================================================================== */
import * as M from "./mairie";
import * as A from "./mairieArt";
import { creerYeux } from "./mairieYeux";
import { nefSon, nefSilence } from "./sonNef";
import { peindreAttente, coupole } from "./attente";
const T = 16, clamp = (v, a, b) => (v < a ? a : v > b ? b : v), doux = (u) => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); };
const VITESSE = 4.4, COURSE = 6.4, HUIS_V = 3.5, PAS_V = 1.9, SEC_MIN = 0.8;      // `SEC_MIN` : les secondes réelles d'une minute du jeu
const dirDe = (dx, dy) => (Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 3 : 2) : dy > 0 ? 0 : 1);

/* ── LES RONDES ── pures : la minute du jour donne la place. `etapes` : [minute où l'on part, où l'on va, vers où l'on regarde, le geste une fois là]. Le trajet se marche, jamais de téléportation. */
export function creerRonde(cycle, etapes) {
  let P = null; const bati = () => P || (P = etapes.map((e, i) => { const de = etapes[(i + etapes.length - 1) % etapes.length][1], C = M.chemin([de.x, de.y], [e[1].x, e[1].y]) || [[e[1].x, e[1].y], [e[1].x, e[1].y]]; return { de: e[0], C, l: M.longueur(C), dir: e[2], geste: e[3] || "" }; }));
  return (min) => { const E = bati(), m = ((min % cycle) + cycle) % cycle; let i = E.length - 1; for (let k = 0; k < E.length; k++) if (m >= E[k].de) i = k; const e = E[i], s = ((m - e.de + cycle) % cycle) * SEC_MIN * PAS_V; if (s < e.l) { const p = M.sur(e.C, s); return { x: p.x, y: p.y, dir: dirDe(Math.cos(p.a), Math.sin(p.a)), moving: true, geste: "" }; } const f = e.C[e.C.length - 1]; return { x: f[0], y: f[1], dir: e.dir, moving: false, geste: e.geste }; };
}
const GEO_CASIERS = { x: 35.7, y: 19.45 }, GEO_TABLE_E = { x: 41.0, y: 25.2 };
export const RONDE_HUISSIER = creerRonde(60, [[4, M.HUISSIER, 2, ""], [50, M.HUISSIER_PENDULE, 3, "pendule"]]);
export const RONDE_GEOMETRE = creerRonde(90, [[0, M.GEOMETRE, 0, "trace"], [38, GEO_CASIERS, 1, "range"], [54, GEO_TABLE_E, 2, "trace"]]);
/* Qui attend, et quand : [id, genre, tenue, siège, de, à] (minutes du jour). Les sièges : `M.SIEGES`. */
export const VISITEURS = [["m_ada", "f", 4, 2, 540, 760], ["m_paul", "m", 5, 1, 660, 900], ["m_rose", "f", 9, 33, 600, 820], ["m_leon", "m", 11, 36, 820, 1080]];

/* L'habit de Barnabé, et les quatre portes du hall : [où elles sont, où l'on arrive derrière]. */
const LIVREE = "w0030", PORTES_HALL = [{ x: 22, y: 17.4, la: [22, 15.0], dir: 1 }, { x: 13.4, y: 26, la: [11.4, 26], dir: 2 }, { x: 30.6, y: 26, la: [32.6, 26], dir: 3 }, { x: 22, y: 34.7, la: [22, 36.4], dir: 0 }];
export function creerMairie(h) {
  const { C, ctx, canvas } = h, CX = C.footX(0), FY = C.footY(0), L = () => h.L();
  const S = { act: null, choix: null, cam: null, voile: 1, noir: 0, dit: {}, ante: false, guide: null, hu: null, zv: 0, zoomD: 0, immobile: 0, pasD: 0, attT: null, attU: 0, attend: 0, vuT: 0, entre: 0, heure: -1, leonie: 0, mot: 0, porteK: 0, tic: 0 };
  if (h.avant) Object.assign(S, h.avant.S);
  const moi = () => h.me(), pied = (p) => [p.x + CX, p.y + FY], place = (x, y) => { const m = moi(); m.x = x - CX; m.y = y - FY; }, autres = () => [...h.players().values()].filter((p) => p.zone === "mairie" && !p.sleeping), ma = (p) => (Array.isArray(p.ne) ? p.ne : null);
  const dit = (id, txt) => { S.dit[id] = { t: performance.now(), txt }; }, dure = (q) => 2600 + q.txt.length * 52, son = (n, k = 1, l = 1) => nefSon(n, k, l), actif = (k) => !h.ajout || h.ajout(k) !== false;
  const visiteurs = () => { const m = h.ambiance().min; return actif("mairieVie") ? VISITEURS.filter((v) => m >= v[4] && m < v[5]) : []; };
  A.cours.bat = () => { const m = moi(); if (m && m.zone === "mairie" && !S.ante) { const [x, y] = pied(m), d = Math.hypot(x - M.LIEUX.cours.x, y - M.LIEUX.cours.y); for (let i = 0; i < 9; i++) setTimeout(() => son("palette", 0.9 + 0.2 * Math.random(), clamp(1 - d / 14, 0, 1)), i * 130 + Math.random() * 60); } };

  /* ── ENTRER, SORTIR ── */
  function entrer() { M.preparerChemins();
    const m = moi(), now = performance.now(); Object.assign(S, { act: null, choix: null, cam: null, voile: 1, noir: 0, ante: false, guide: null, hu: null, zv: 0, dit: {}, attend: 0, attT: null, heure: null, entre: now, vuT: now }); m.zone = "mairie"; m.sitOn = null; m.seat = 0; place(M.ARRIVEE.x, M.ARRIVEE.y); m.dir = 1; m.moving = false; m.vx = m.vy = 0; son("porte", 1, 0.6);
    setTimeout(() => { if (moi().zone === "mairie") { const b = L().leonie, nk = h.ambiance().nuit > 0.5; dit("leonie", (nk ? b.soir : b.jour)[(S.mot++) % (nk ? b.soir : b.jour).length](moi().name || "")); } }, 1900);
  }
  function sortir() { S.act = S.choix = S.guide = null; YX.lacher(); S.dit = {}; nefSilence(); son("porte", 1, 0.6); }

  /* ── L'HUISSIER ── il suit sa ronde ; qui lui demande un lieu le voit y marcher, se retourner, attendre. `G` : { l : le lieu, P : le chemin, s : où il en est, par : qui le suit }. */
  const LIEUX_GUIDE = ["accueil", "cours", "maquette", "conseil", "plans", "maire"];
  const lance = (l, de, par) => { const q = M.LIEUX[l], P = q && M.chemin(de, [q.x, q.y]); return P ? { l, P, s: 0, long: Math.max(0.2, M.longueur(P) - 1.15), par, attend: false, fini: 0, de: [Math.round(de[0] * 10), Math.round(de[1] * 10)] } : null; };
  function guideDes(now) {      // le guide en cours : le mien, sinon celui d'un autre joueur, rejoué ici
    if (S.guide) return S.guide; const p = autres().find((q) => { const b = ma(q); return b && b[0] === "h" && LIEUX_GUIDE[b[1]]; }); if (!p) { S.autre = null; return null; } const b = ma(p), k = p.id + "|" + b.join(); if (!S.autre || S.autre.k !== k) { const g = lance(LIEUX_GUIDE[b[1]], [b[2] / 10, b[3] / 10], p.id); if (!g) return null; const [x, y] = pied(p); let m = 0, md = 1e9; for (let s = 0; s < g.long; s += 0.5) { const q = M.sur(g.P, s), d = Math.hypot(q.x - x, q.y - y); if (d < md) { md = d; m = s; } } g.s = m > 1 ? m : 0; S.autre = { k, g }; } void now; return S.autre.g;
  }
  function huissier(dt, now) {
    const base = RONDE_HUISSIER(h.ambiance().minf), H = S.hu || (S.hu = { ...base, animT: 0 }), g = guideDes(now), vers = (P, s) => { const p = M.sur(P, s); H.x = p.x; H.y = p.y; H.dir = dirDe(Math.cos(p.a), Math.sin(p.a)); };
    H.geste = ""; if (g) {
      S.retour = null; const p = String(g.par) === String(moi().id) ? moi() : h.players().get(g.par), [x, y] = p ? pied(p) : [H.x, H.y], d = Math.hypot(x - H.x, y - H.y); H.moving = false;
      if (g.s < g.long) { if (g.attend ? d < 2.4 : d > 4.6 && g.s > 0.4) { g.attend = !g.attend; if (g.attend && S.guide === g && now - (S.dit.firmin ? S.dit.firmin.t : 0) > 3500) dit("firmin", L().firmin.attend[(S.mot++) % L().firmin.attend.length]); } if (g.attend || now - g.t0 < 900) H.dir = dirDe(x - H.x, y - H.y); else { g.s = Math.min(g.long, g.s + HUIS_V * dt); vers(g.P, g.s); H.moving = true; } }
      else { if (!g.fini) { g.fini = now; if (S.guide === g) { dit("firmin", L().firmin.la[g.l]); h.poste(); } } H.dir = dirDe(x - H.x, y - H.y); if (now - g.fini > 7000 && S.guide === g) { S.guide = null; h.poste(); } }
    } else {
      const d = Math.hypot(base.x - H.x, base.y - H.y); if (!S.retour && d > 0.5) { const P = M.chemin([H.x, H.y], [base.x, base.y]); if (P) S.retour = { P, s: 0, l: M.longueur(P) }; else Object.assign(H, base); }
      if (S.retour) { const r = S.retour; r.s += PAS_V * 1.15 * dt; vers(r.P, r.s); H.moving = true; if (r.s >= r.l) S.retour = null; } else Object.assign(H, base);
    } H.animT = H.moving ? H.animT + dt * (g ? 8.5 : 6) : 0; return H;
  }
  function guider(l) { const H = S.hu || RONDE_HUISSIER(h.ambiance().minf), g = lance(l, [H.x, H.y], moi().id); S.choix = null; if (!g) return; g.t0 = performance.now(); S.guide = g; dit("firmin", L().firmin.part[(S.mot++) % L().firmin.part.length]); h.poste(); }

  /* ── CE QUE LES AUTRES REÇOIVENT ── */
  const pub = () => (S.act && S.act.i != null && S.act.k !== "maquette" ? ["a", S.act.i] : S.guide ? ["h", LIEUX_GUIDE.indexOf(S.guide.l), ...S.guide.de] : null), cle = () => (S.act && S.act.i != null && S.act.k !== "maquette" ? "a" + S.act.i : S.guide ? "h" + S.guide.l + S.guide.de.join() : "");

  /* ── LEVER LES YEUX (V) ── `mairieYeux.js`. Les gens du hall, tels qu'ils sont vus du dessus : la même place, le même geste. */
  const lumiereOculus = (amb) => { const [lv, cc] = h.soleil(), nk = amb.nuit; if (!actif("mairieSoleil")) return [null, 0, false]; if (nk < 0.5) return [M.disque(amb.minf, lv, cc), amb.soleil * (1 - nk), false]; const nuitL = 1440 - (cc - lv); return [M.disque((amb.minf - cc + 1440) % 1440, 0, nuitL), 0.95 * nk * (1 - 0.8 * clamp(Math.max(amb.pluie || 0, amb.neige || 0), 0, 1)), true]; };      // la nuit, la lune fait le même tour, plus pâle ; un ciel couvert l'éteint
  const parle = (id) => S.dit[id] && performance.now() - S.dit[id].t < dure(S.dit[id]);
  function gensHall() {
    const [mx, my] = pied(moi()), H = S.hu || RONDE_HUISSIER(h.ambiance().minf), L_ = M.LEONIE, Q = [{ id: "leonie", gender: "f", outfit: 2, look: "", ...L_, dir: 0, geste: "", vers: Math.hypot(mx - L_.x, my - L_.y) < 6 ? [mx, my] : null }, { id: "firmin", gender: "m", outfit: 7, look: LIVREE, x: H.x, y: H.y, dir: H.dir, moving: H.moving, vit: S.guide ? 1 : 0.8, geste: H.geste === "pendule" ? "range" : "", vers: parle("firmin") && !H.moving ? [mx, my] : null }];
    for (const v of visiteurs()) if (M.dansLeHall(M.SIEGES[v[3]].x, M.SIEGES[v[3]].y)) Q.push({ id: v[0], gender: v[1], outfit: v[2], look: "", siege: v[3] }); for (const p of autres()) { const [x, y] = pied(p), b = ma(p); Q.push({ id: p.id, gender: p.gender, outfit: p.outfit, look: p.look || "", x, y, dir: p.dir, moving: p.moving, siege: b && b[0] === "a" ? b[1] : null }); } return Q.filter((q) => q.siege == null || M.dansLeHall(M.SIEGES[q.siege].x, M.SIEGES[q.siege].y));
  }
  const YX = creerYeux(h, { S, moi, pied, place, gens: gensHall, son, rayon: () => { const [d, k, l] = lumiereOculus(h.ambiance()); return [d, d ? d.k * k : 0, l ? [0.60, 0.70, 1.0] : [1.0, 0.86, 0.58]]; } });

  /* ── CE QUE E FERAIT ICI ── */
  const prises = () => new Set([...autres().filter((p) => ma(p) && p.ne[0] === "a").map((p) => p.ne[1] | 0), ...visiteurs().map((v) => v[3])]);
  function pres() {
    const m = moi(), a = S.act; if (S.choix) return null; const vue = a && a.k === "yeux"; if (vue && a.i != null) return { k: "mvLever" }; if (a && !vue) return a.k === "assis" ? { k: "mvLever" } : { k: "mvQuitter" }; const [x, y] = pied(m), Q = [], add = (k, q, r, o) => { const d = Math.hypot(q.x - x, q.y - y); if (d < r * (vue ? 1.25 : 1)) Q.push({ k, d: d / r, x: q.x, y: q.y, ...o }); }, H = S.hu, G = RONDE_GEOMETRE(h.ambiance().minf);
    if (y > 38.7) add("mvSortir", M.SORTIE, 1.5); add("mvLeonie", M.LIEUX.accueil, M.LIEUX.accueil.r); add("mvCours", M.LIEUX.cours, M.LIEUX.cours.r); add("mvMaire", M.LIEUX.maire, M.LIEUX.maire.r); if (H && !(S.guide && !S.guide.fini)) add("mvHuissier", H, 1.7);
    { const Z = M.MAQUETTE, dx = Math.max(Math.abs(x - Z.x) - Z.l / 2 - 0.3, 0), dy = Math.max(Math.abs(y - Z.y) - Z.p / 2 - 0.3, 0), d = Math.hypot(dx, dy); if (d < (vue ? 1.5 : 0.8)) Q.push({ k: "mvMaquette", d: 0.35 + d * 0.5, x: Z.x, y: Z.y }); }
    if (Math.hypot(G.x - x, G.y - y) < 2.9) add("mvGeometre", G, 2.9); const P = prises(); for (const v of visiteurs()) add("mvVisiteur", M.SIEGES[v[3]], 1.2, { id: v[0] }); M.SIEGES.forEach((s, i) => { if (!P.has(i)) add("mvAsseoir", s, 1.05, { i }); }); if (vue) { PORTES_HALL.forEach((p, n) => add("mvPorte", p, 1.9, { n })); return YX.enFace(Q); } Q.sort((p, q) => p.d - q.d); return Q[0] || null;
  }
  function E() {
    if (S.choix) { S.choix = null; return; } const q = pres(); if (!q) return; const m = moi(), [x, y] = pied(m), now = performance.now(), face = (p) => { if (YX.ouvert()) { YX.glisser(null, Math.atan2(p.y - y, p.x - x), 0, 420); return; } m.dir = dirDe(p.x - x, p.y - y); m.moving = false; m.vx = m.vy = 0; m.animT = 0; };
    /* Dans la vue en 3D : les panneaux s'ouvrent par-dessus ; la ville en miniature et les portes nous rendent la vue du dessus. */
    if (YX.ouvert()) { if (q.k === "mvMaquette") { YX.fermer(() => { S.act = { k: "maquette", i: 0, t: performance.now() }; }); return; } if (q.k === "mvPorte") { const p = PORTES_HALL[q.n]; son("porte", 1, 0.7); YX.fermer(() => { place(...p.la); m.dir = p.dir; S.cam = null; S.noir = 1; h.poste(); }); return; } if (q.k === "mvAsseoir") { const c = M.SIEGES[q.i]; S.act.i = q.i; S.act.de = [x, y]; S.act.vue.assis = true; place(c.x, c.y); YX.glisser([c.x, c.y, 1.5], Math.atan2(M.HALL.y - c.y, M.HALL.x - c.x), 0.16, 1000); son("chaise", 1, 0.7); h.poste(); return; } if (q.k === "mvLever") { const de = S.act.de || [x, y]; S.act.i = null; S.act.vue.assis = false; place(...de); YX.glisser([...de, 1.95], null, null, 800); son("chaise", 1, 0.5); h.poste(); return; } }
    if (q.k === "mvSortir") return h.quitter(); if (q.k === "mvLever") return lever(); if (q.k === "mvQuitter") { S.act = null; return; } if (q.k === "mvLeonie") { face(M.LEONIE); S.leonie = now; h.leonie(); return; } if (q.k === "mvCours") { if (!YX.ouvert()) m.dir = 1; h.coursOuvrir(); return; } if (q.k === "mvMaire") { m.dir = 1; son("toc"); setTimeout(() => { if (moi().zone === "mairie") h.maire(); }, 420); return; }
    if (q.k === "mvHuissier") { face(S.hu); S.choix = "firmin"; return; } if (q.k === "mvGeometre") { face(RONDE_GEOMETRE(h.ambiance().minf)); S.choix = "odile"; return; } if (q.k === "mvMaquette") { face(M.MAQUETTE); S.act = { k: "maquette", i: 0, t: now }; return; }
    if (q.k === "mvVisiteur") { const l = L().visiteurs[q.id]; dit(q.id, l[(S.mot++) % l.length]); return; }
    if (q.k === "mvAsseoir") { const s = M.SIEGES[q.i]; S.act = { k: "assis", i: q.i, de: [x, y], t: now }; place(s.x, s.y); m.dir = s.dir; m.moving = false; m.vx = m.vy = 0; m.animT = 0; son("chaise", 1, 0.7); h.poste(); }
  }
  function lever() { const a = S.act; if (!a) return; if (a.de) place(...a.de); S.act = null; son("chaise", 1, 0.5); h.poste(); }
  /* Ce que l'écran demande (`MairieHud.js`). */
  function act(k, v) {
    if (k === "yeux") yeux(); else if (k === "revenir") YX.fermer(); else if (k === "agir") E(); else if (k === "fermer") S.choix = null; else if (k === "guide") guider(v); else if (k === "lacher") { S.guide = null; h.poste(); } else if (k === "ville" && S.act && S.act.k === "maquette") { const n = h.ville().length; S.act.i = ((S.act.i + v) % n + n) % n; S.act.t = performance.now(); son("page", 1, 0.4); } else if (k === "quitter") S.act = null;
    else if (k === "odile") { S.choix = null; const t = L().odile[v]; dit("odile", typeof t === "function" ? t(h.chiffres()) : t); }
  }
  const vm = () => ({ choix: S.choix, guide: S.guide ? { l: S.guide.l, fini: !!S.guide.fini } : null, ville: S.act && S.act.k === "maquette" ? h.ville()[S.act.i] : null, lieux: LIEUX_GUIDE, peut: YX.peut(), vue: YX.ouvert(), u: YX.ouvert() ? +S.act.u.toFixed(1) : 0, siege: YX.ouvert() && S.act.i != null, geste: YX.ouvert() && S.act.u >= 1 ? (pres() || {}).k || null : null });
  function yeux() { if (YX.ouvert()) { YX.fermer(); return; } const a = S.act; if (a && a.k === "assis" && M.dansLeHall(M.SIEGES[a.i].x, M.SIEGES[a.i].y) && YX.possible()) { S.act = null; YX.ouvrir(a.i); S.act.de = a.de; return; } const [px, py] = pied(moi()); if (!S.act && !S.choix && !h.bloque() && YX.possible() && S.voile < 0.3 && M.salleDe(px, py) === "vestibule") { S.entre = 0; moi().dir = 1; YX.ouvrir(); place(22, 33); YX.glisser([22, 33, 1.95], null, null, 2200); return; }      /* on vient d'entrer : le regard avance de quelques pas, sous la coupole */ if (S.ante || !M.dansLeHall(px, py)) { if (S.act) return; dit("firmin", ""); delete S.dit.firmin; h.toast(L().pasIci); return; } if (YX.peut() && !h.bloque()) { S.entre = 0; YX.ouvrir(); } }
  function touche(code, bas, rep) { if (!bas) return false; if (code === "KeyV") { if (!rep && !S.choix) yeux(); return true; } if (code === "Escape") { if (S.choix) { S.choix = null; return true; } if (YX.ouvert()) { YX.fermer(); return true; } if (S.act) { if (S.act.k === "assis") lever(); else S.act = null; return true; } if (S.guide) { act("lacher"); return true; } return false; } if (S.act && S.act.k === "maquette" && !rep) { if (["ArrowLeft", "KeyA", "KeyQ"].includes(code)) { act("ville", -1); return true; } if (["ArrowRight", "KeyD"].includes(code)) { act("ville", 1); return true; } } return false; }

  /* ── LE PAS ── */
  function update(dt) {
    dt = Math.min(dt, 0.05); const m = moi(), now = performance.now(), K = h.keys(), a = S.act, bloque = h.bloque() || !!S.choix; let dx = 0, dy = 0; if (!bloque) { if (K.ArrowUp || K.KeyW || K.KeyZ) dy--; if (K.ArrowDown || K.KeyS) dy++; if (K.ArrowLeft || K.KeyA || K.KeyQ) dx--; if (K.ArrowRight || K.KeyD) dx++; }
    huissier(dt, now);
    { const [x, y] = pied(m), pr = [[x, y], ...autres().map(pied), ...(S.hu ? [[S.hu.x, S.hu.y]] : [])].some(([u, v]) => Math.abs(u - 22) < 2.2 && Math.abs(v - 17.2) < 2.1), k0 = S.porteK; S.porteK = clamp(S.porteK + (pr ? dt / 0.42 : -dt / 0.6), 0, 1); if (!k0 && S.porteK) son("porte", 1.1, 0.35); const dp = Math.hypot(x - M.HUISSIER_PENDULE.x, y - M.HUISSIER_PENDULE.y), ti = Math.floor(now / 1000); const hr = Math.floor(h.ambiance().minf / 60); if (S.heure !== hr) { if (S.heure != null && Math.abs(hr - S.heure) === 1 && !S.ante && dp < 10) son("quart", 0.7, 0.5 * (1 - dp / 10)); /* UN coup par heure, près de la pendule seulement (2026-12-28, « bruit de cloches en boucle ») : une heure de jeu dure 48 s, sonner les douze coups remplissait un quart du temps ; une seconde sonnerie, sur la même `S.heure` mais l'autre horloge (`min`), les rallumait à chaque image chez un invité en retard */ S.heure = hr; } if (ti !== S.tic) { S.tic = ti; if (!S.ante && dp < 8) son("tic", ti % 2 ? 1 : 0.84, (1 - dp / 8) * 0.8); } }
    if (YX.ouvert()) { YX.pas(dt, dx, dy); h.position(); return; }
    const fixe = () => { m.moving = false; m.animT = 0; m.vx = m.vy = 0; }; if (a && a.k === "maquette" && (dy > 0)) S.act = null; if (a && a.k === "assis") { const s = M.SIEGES[a.i]; m.dir = s.dir; fixe(); if ((dx || dy) && now - a.t > 350) lever(); h.position(); return; } if (S.act) { fixe(); h.position(); return; }
    /* on entre en marchant, du seuil jusqu'au bout du tapis ; une flèche, et l'on fait ce qu'on veut */
    if (S.entre) { if (dx || dy || now - S.entre > 9000) S.entre = 0; else if (S.voile > 0.35) { fixe(); return; } else { const [x, y] = pied(m), p = Math.min(VITESSE * 0.6 * dt, y - 35.4); if (p <= 0.001) S.entre = 0; else { place(x, y - p); m.moving = true; m.dir = 1; m.vx = 0; m.vy = -VITESSE * 0.6; m.animT = (m.animT || 0) + dt * 6.5; h.position(); return; } } }
    const l = Math.hypot(dx, dy); if (l) { const v = h.court() ? COURSE : VITESSE, [x, y] = pied(m), [nx, ny] = M.pas(x, y, dx / l * v * dt, dy / l * v * dt), fait = Math.hypot(nx - x, ny - y) / dt; place(nx, ny); m.vx = dx / l * v; m.vy = dy / l * v; m.moving = fait > 0.3; m.animT = m.moving ? (m.animT || 0) + dt * 9 * (v > 5 ? 1.25 : 1) : 0; m.dir = dx ? (dx > 0 ? 3 : 2) : dy > 0 ? 0 : 1; if (dy > 0 && ny > M.SORTIE.y - 0.45 && Math.abs(nx - M.SORTIE.x) < M.SORTIE.l / 2) h.quitter(); if (m.moving) { S.pasD += fait * dt; if (S.pasD > 1.15) { S.pasD = 0; const tapis = Math.abs(nx - 22) < 1 && ny > 32 || (nx > 34.2 && nx < 41.2 && ny > 23 && ny < 29); son("pas", (tapis ? 0.6 : 1) * (0.9 + Math.random() * 0.2), tapis ? 0.4 : 1); } } } else fixe(); h.position();
  }

  /* ── LA CAMÉRA ── */
  const auto = () => (S.ante ? clamp(Math.floor(Math.min(canvas.height / (T * 17.4), canvas.width / (T * 14.6))), canvas.height >= 560 ? 2 : 1, 4) : clamp(Math.floor(canvas.height / (T * 24)), canvas.height >= 560 ? 2 : 1, 4)), souhait = () => clamp(auto() + S.zoomD, 1, 4), but = () => (S.act && S.act.k === "maquette" ? clamp(Math.floor(Math.min(canvas.width / (T * 9), canvas.height / (T * 10))), 1, 6) : souhait());
  function zoomer(d) { const t = performance.now(); if (d && t - (S.zoomT || 0) < 140) return; S.zoomT = t; S.zoomD = d ? clamp(souhait() + d, 1, 4) - auto() : 0; }
  function cran(manuel, dt = 0.016) { void manuel; const b = but(); if (!S.zv) S.zv = b; S.zv += (b - S.zv) * Math.min(1, dt * 4.6); if (Math.abs(b - S.zv) < 0.008) S.zv = b; return S.zv; }
  function camera(zm, dt) {
    const [x, y] = pied(moi()), vw = canvas.width / zm, vh = canvas.height / zm, a = S.act, mq = a && a.k === "maquette", bx = (mq ? M.MAQUETTE.x : x) * T, by = (mq ? M.MAQUETTE.y - 0.4 : y - 1.4) * T - (mq ? 0 : vh * 0.07); if (!S.cam) S.cam = [bx, by]; const f = Math.min(1, dt * 6); S.cam[0] += (bx - S.cam[0]) * f; S.cam[1] += (by - S.cam[1]) * f;
    const borne = (c, v, a0, a1) => (a1 - a0 <= v ? (a0 + a1 - v) / 2 : clamp(c - v / 2, a0, a1 - v)), B = S.ante ? [13.6, 30.4, 0.2, 18.4] : [-0.6, 44.6, 8.0, 41.4 + 60 / (T * zm)]; return { x: borne(S.cam[0], vw, B[0] * T, B[1] * T), y: borne(S.cam[1], vh, B[2] * T, B[3] * T), vw, vh };
  }

  /* ── L'IMAGE ── */
  const quelquun = (id, g, o, p, now) => ({ id: "mv:" + id, gender: g, outfit: o, x: p.x - CX, y: p.y - FY - M.solA(p.x, p.y), dir: p.dir, moving: !!p.moving, animT: p.animT != null ? p.animT : now / 1000 * 6, look: "" });
  function corps(p, look, soi, now) {
    void now; const [x, y] = pied(p), b = soi ? pub() : ma(p), s = b && b[0] === "a" ? M.SIEGES[b[1]] : null; if (s) return { y: s.dir > 1 && s.y > 28 ? Math.max(s.y, 29.8) + 0.05 : s.y + (s.dir === 1 ? 0.05 : 0.02),      /* 2026-12-27 — les deux bancs du bas de la rotonde se trient à 29,8 : l'assise passait devant qui s'y asseyait */ a: M.salleDe(s.x, s.y) === "antichambre", fn: () => { if (s.dir > 1) h.assisDeCote(p, look, s.x * T + (s.dir === 3 ? -7 : -9), (s.y - s.z) * T - 16, -1, s.dir === 2); else h.assis(p, look, s.x * T - 8, (s.y - s.z) * T - 14, s.dir); if (p.name) h.nom(p, soi, s.x * T, (s.y - s.z - 1.5) * T); } };
    const z = M.solA(x, y); return { y, a: M.salleDe(x, y) === "antichambre", fn: () => h.perso(z ? { ...p, y: p.y - z } : p, soi) };
  }
  const attente = () => ({ dessin: coupole, titre: L().charge, mots: L().attente, k: S.mot });
  function frame(now, dt) {
    dt = Math.min(dt, 0.05); A.cours(now, h.cours(), L().tableau); if (YX.ouvert() && S.act.u >= 1 && !S.act.fin && moi().zone === "mairie") { for (const p of autres()) h.avance(p, dt); if (YX.peindre(now, dt)) { dessusVue(now); return; } }
    const m = moi(), zm = h.zoom(), amb = h.ambiance(), nk = amb.nuit, W = canvas.width, H = canvas.height; for (const p of autres()) h.avance(p, dt); if (m.zone !== "mairie") return;
    const ante = M.salleDe(...pied(m)) === "antichambre"; if (ante !== S.ante) { S.ante = ante; S.noir = 1; S.cam = null; S.zv = 0; } S.noir = Math.max(0, S.noir - dt * 2.8);
    const cam = camera(zm, dt), vue = { x0: cam.x / T, y0: cam.y / T, x1: (cam.x + cam.vw) / T, y1: (cam.y + cam.vh) / T }, la = A.charger(zm, nk, vue, ante, S.voile > 0.98); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = "#100c10"; ctx.fillRect(0, 0, W, H); const monde = () => { ctx.setTransform(zm, 0, 0, zm, -Math.round(cam.x * zm), -Math.round(cam.y * zm)); ctx.imageSmoothingEnabled = false; }; monde();
    if (!ante) A.dessous(ctx, nk); A.fond(ctx, zm, nk, vue, ante); const [d0, force, lune] = lumiereOculus(amb), d = ante ? null : d0; A.soleil(ctx, d, force, lune); if (!ante) { A.tableau(ctx, nk); A.pendule(ctx, amb.minf, now, nk); A.porte(ctx, zm, nk, S.porteK); }
    const D = []; A.debout(D, ctx, zm, nk, vue, ante); if (!ante) D.push({ y: 28.41, fn: () => { const q = S.act && S.act.k === "maquette" ? h.ville()[S.act.i] : null; A.maquette(ctx, now, { nuit: nk, pluie: amb.pluie, neige: amb.neige, hiver: h.saison() === "winter", maisons: h.maisons(), gens: h.enVille(), lieu: q }); A.soleilMaquette(ctx, d, force, lune); } });
    const mets = (q) => { if (q.a == null || q.a === ante) D.push(q); }, npc = (id, g, o, p) => mets({ ...corps({ ...quelquun(id, g, o, p, now), look: id === "firmin" ? LIVREE : "" }, id === "firmin" ? LIVREE : "", false, now), y: p.y }), Hu = S.hu || RONDE_HUISSIER(amb.minf), [mx, my] = pied(m);
    { const s = M.LEONIE, dx = mx - s.x, dy = my - s.y; npc("leonie", "f", 2, { ...s, dir: Math.hypot(dx, dy) < 5 && Math.abs(dx) > Math.abs(dy) * 1.2 ? (dx > 0 ? 3 : 2) : 0, moving: false }); npc("firmin", "m", 7, Hu); const G = RONDE_GEOMETRE(amb.minf); npc("odile", "f", 6, S.choix === "odile" || (S.dit.odile && now - S.dit.odile.t < dure(S.dit.odile)) ? { ...G, dir: dirDe(mx - G.x, my - G.y) } : G); }
    for (const v of visiteurs()) { const s = M.SIEGES[v[3]]; mets(corps({ ...quelquun(v[0], v[1], v[2], { x: s.x, y: s.y, dir: s.dir }, now), ne: ["a", v[3]] }, "", false, now)); }
    for (const p of autres()) mets(corps(p, p.look || "", false, now)); if (!(S.act && S.act.k === "maquette" && S.zv > souhait() + 0.5)) mets(corps({ ...m, look: h.look(m.id) }, h.look(m.id), true, now)); D.sort((p, q) => p.y - q.y); h.noms.ouvrir(); for (const q of D) { try { q.fn(); } catch (e) { console.error("[MAIRIE] dessin ignoré", e); } } monde(); A.rayon(ctx, d, force, now, lune); h.noms.fermer(); monde();
    if (S.act && S.act.k === "maquette") { const Z = M.MAQUETTE, x0 = (Z.x - Z.l / 2) * T, y0 = (Z.y - Z.p / 2 - Z.z) * T, e = Z.ech * T, k = clamp(3 / zm, 0.5, 1); for (const p of h.enVille()) A.etiquette(ctx, p.moi ? L().vous : p.nom, x0 + p.x * e, y0 + p.y * e - 14, k * 0.62); }
    for (const [id, q] of Object.entries(S.dit)) { if (now - q.t > dure(q)) { delete S.dit[id]; continue; } const v = VISITEURS.find((e) => e[0] === id), o = id === "leonie" ? M.LEONIE : id === "firmin" ? Hu : id === "odile" ? RONDE_GEOMETRE(amb.minf) : v ? M.SIEGES[v[3]] : null; if (!o || (M.salleDe(o.x, o.y) === "antichambre") !== ante) continue; const bx = o.x * T, by = (o.y - 2.0) * T, k = Math.max(1, 2 / zm); ctx.save(); ctx.translate(bx * (1 - k), by * (1 - k)); ctx.scale(k, k); h.bulle(q.txt, bx, by, Math.ceil((now - q.t) / 22)); ctx.restore(); }
    ctx.setTransform(1, 0, 0, 1, 0, 0); { const g = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.42, W / 2, H / 2, Math.hypot(W, H) * 0.56); g.addColorStop(0, "rgba(14,8,14,0)"); g.addColorStop(1, `rgba(14,8,14,${(0.20 + 0.14 * nk).toFixed(3)})`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
    /* le même rideau que la cathédrale : fermé tant qu'une pièce manque, vingt-cinq secondes au plus ; ouvert, il ne se referme plus */
    S.la = +la.toFixed(2); S.attend = la === 2 ? 0 : S.attend + dt; const ok = la === 2 || (la === 1 && (S.voile < 1 || S.attend > 1.2)) || (la < 1 && (S.voile < 0.02 || (la >= 0.6 && S.attend > 25))); S.voile = clamp(S.voile + (ok ? -dt * 1.8 : dt * 4), 0, 1); if (S.voile > 0) { if (S.attT == null) { S.attT = now; S.attU = 0; } S.attU += ((la < 1 ? la * 0.92 : 1) - S.attU) * Math.min(1, dt * 7); peindreAttente(ctx, W, H, attente(), S.attU, now - S.attT, S.voile); } else S.attT = null;
    if (S.noir > 0 && S.voile < 1) { ctx.fillStyle = `rgba(16,12,16,${doux(S.noir)})`; ctx.fillRect(0, 0, W, H); } if (YX.ouvert()) { YX.peindre(now, dt); dessusVue(now); h.invite(null); return; } if (!ante && S.voile < 0.02 && la === 2 && now - S.vuT > 1500) YX.eveiller(); const q = pres(); h.invite(q && S.voile < 0.1 && !(S.act && S.act.k === "maquette") ? q.k : null);
  }
  /* Par-dessus la vue en 3D : les bulles, au-dessus des têtes ; et, si la vue tarde, ce qu'on attend. */
  function dessusVue(now) {
    const W = canvas.width, H = canvas.height; h.invite(null); if (YX.enAttente()) { const r = Math.min(W, H) * 0.045, x = W / 2, y = H * 0.82; ctx.setTransform(1, 0, 0, 1, 0, 0); S.vuA = Math.max(S.vuA || 0, YX.avance()); ctx.fillStyle = "rgba(20,12,12,.72)"; ctx.beginPath(); ctx.arc(x, y, r * 1.5, 0, 7); ctx.fill(); coupole(ctx, x, y, r, S.vuA, now); } else S.vuA = 0;
    if (!YX.ouvert() || S.act.u < 1) return; const [mx, my] = pied(moi());
    for (const [id, q] of Object.entries(S.dit)) { if (now - q.t > dure(q)) { delete S.dit[id]; continue; } const v = VISITEURS.find((e) => e[0] === id), o = id === "leonie" ? M.LEONIE : id === "firmin" ? S.hu : v ? M.SIEGES[v[3]] : null; if (!o || !M.dansLeHall(o.x, o.y)) continue; const s = YX.projete(o.x, o.y, v ? 1.75 : 2.28), e = clamp(W / 420, 2, 4), hors = !s || s[0] < 0 || s[0] > W, an = Math.atan2(o.y - my, o.x - mx) - YX.R.lacet, bx = hors ? (Math.sin(an) < 0 ? 0 : W / e) : s[0] / e, by = hors ? H * 0.6 / e : s[1] / e; ctx.setTransform(e, 0, 0, e, 0, 0); h.bulle(q.txt, clamp(bx, 40, W / e - 40), clamp(by, 44, H / e - 34), Math.ceil((now - q.t) / 22)); } ctx.setTransform(1, 0, 0, 1, 0, 0);
  }
  /* Hors de la mairie : sur la place, ses petites images arrivent d'avance (`nefArt.prechauffer`). Quatre fois par seconde. */
  function dehors(now, devant) { const m = moi(); if (m.zone !== "town" || !devant || S.chaud === true) return; if (now - (S.chT || 0) < 250) return; S.chT = now; A.prechauffer(h.ambiance().nuit, souhait()); }
  if (typeof window !== "undefined") window.__mvEtat = () => ({ voile: +S.voile.toFixed(2), la: S.la, act: S.act, choix: S.choix, guide: S.guide && { l: S.guide.l, s: S.guide.s, long: S.guide.long, fini: S.guide.fini }, hu: S.hu, oculus: lumiereOculus(h.ambiance()), yeux: YX.etat(), regarde: (l, t) => { YX.R.lacet = l; YX.R.tang = t; }, pres: pres(), pied: pied(moi()), place, E, act_: act, S });      // le harnais
  return { S, tirer: YX.tirer, entrer, sortir, update, frame, touche, E, pub, cle, vm, act, zoomer, cran, dehors };
}
