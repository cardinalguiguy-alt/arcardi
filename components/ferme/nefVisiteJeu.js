/* =============================================================================
   nefVisiteJeu.js — SŒUR MARTHE FAIT VISITER LA CATHÉDRALE (2026-12-25) : elle parle, on la suit, elle attend. Les règles : `nefVisite.js` ; les phrases :
   `fermeStrings.js` (`nef.visite`). Le modèle est la visite de la piscine (`bainsVisiteJeu.js`) : sans touche depuis deux secondes on marche derrière elle,
   une flèche et l'on flâne, rien n'est verrouillé. Ce qui change : la caméra lève les yeux avec elle (`voir`), et la dernière étape met un cierge dans la main.
   ⚠️ SEULE L'ÉTAPE VOYAGE : sa place, ses pas et ses phrases se déduisent chez chacun de l'instant où il l'a reçue.
   Interrupteur : `nefTour` (`AJOUTS`).
   ========================================================================== */
import * as N from "./nef";
import * as G from "./nefVisite";
import * as A from "./nefArt";
import * as W from "./nefVie";
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

export function creerVisiteNef(J) {
  const { h, S, moi, pied, place, son, X } = J, L = () => h.L().visite;
  const Z = S.visite || (S.visite = { v: null, t: 0, arr: 0, k: -1, kt: 0, dure: 0, fini: 0, rel: 0, env: 0, seule: 0, route: 0, flane: -1e9, chemin: null });
  const permis = () => !h.ajout || h.ajout("nefTour") !== false, enCours = () => !!Z.v && Z.v.i < G.FIN, age = () => (performance.now() - Z.t) / 1000;
  const moiId = () => String(moi().id), dedans = () => enCours() && Z.v.qui.includes(moiId()), rang = () => Math.max(0, Z.v.qui.filter(la).indexOf(moiId()));
  const corpsDeId = (id) => (id === moiId() ? moi() : h.players().get(id) || [...h.players().values()].find((p) => String(p.id) === id)), la = (id) => { const p = corpsDeId(id); return !!p && p.zone === "nef"; }, nomDe = (id) => (corpsDeId(id) || {}).name || "?";
  const ou = (id) => { const p = corpsDeId(id); return !p ? null : id === moiId() ? pied(p) : pied({ x: p.tx == null ? p.x : p.tx, y: p.ty == null ? p.y : p.ty }); };
  /* 2026-12-26 — OÙ ELLE DOIT ÊTRE, ET OÙ ON LA VOIT (`nefVie.js`). Hors visite, elle fait sa ronde, la même chez tous ; mais elle s'arrête chez qui lui parle, et une visite ou un concert la rappellent d'où qu'elle soit. La place d'où elle
     part et celle où elle doit être ne sont alors plus la même : elle y va EN MARCHANT (`marcher`, une fois par image), jamais d'un bond. `la` reste faux tant qu'elle n'y est pas : elle ne commence pas à raconter en chemin. */
  const seuil = () => ({ x: G.SEUIL[0], y: G.SEUIL[1], dir: 0, moving: false, la: true }), but = () => (Z.v ? G.guideA(Z.v.de, Z.v.i, age()) : X.vie && X.vie() ? { ...W.rondeA(Date.now() / 1000), la: true } : seuil()), guide = () => Z.vu || but();
  function marcher(dt, now) {
    const b = but(), v = Z.vu, bond = !v || dt > 1 || now - (Z.vuT || -1e9) > 1500; Z.vuT = now; const saut = !bond && Math.hypot(b.x - Z.bx, b.y - Z.by) > 8 * dt + 0.3; Z.bx = b.x; Z.by = b.y; if (bond) { Z.vu = b; Z.rej = null; return; }
    if (!Z.v && (S.choix === "soeur" || X.parle("marthe", now))) { Z.vu = { ...v, moving: false, geste: "", la: true, arret: true }; Z.rej = Z.rej || {}; return; }
    if (saut && !Z.rej) Z.rej = {}; if (!Z.rej) { Z.vu = b; return; } const d = Math.hypot(b.x - v.x, b.y - v.y), al = Z.v ? 6.2 : 2.5; if (d < Math.max(0.12, al * dt * 1.5)) { Z.vu = b; Z.rej = null; return; }
    const R = Z.rej; if (!R.P || Math.hypot(R.c[0] - b.x, R.c[1] - b.y) > 0.7) { R.c = [b.x, b.y]; R.P = G.chemin(v.x, v.y, b.x, b.y).slice(1); } while (R.P.length > 1 && Math.hypot(R.P[0][0] - v.x, R.P[0][1] - v.y) < 0.08) R.P.shift(); let x = v.x, y = v.y, reste = al * dt, dir = v.dir;
    while (reste > 1e-4 && R.P.length) { const [px, py] = R.P[0], ex = px - x, ey = py - y, e = Math.hypot(ex, ey); if (e > 0.01) dir = Math.abs(ex) > Math.abs(ey) * 0.8 ? (ex > 0 ? 3 : 2) : ey > 0 ? 0 : 1; if (e <= reste) { x = px; y = py; reste -= e; R.P.shift(); } else { x += ex / e * reste; y += ey / e * reste; reste = 0; } }
    Z.vu = { x, y, dir, moving: true, la: false };
  }
  const envoyer = (quoi, q = {}) => h.demande({ kind: "nef", act: "visite", quoi, ...q }), dit = (txt) => X.dit("marthe", txt);
  /* Ce qu'elle sait de cette église-ci, ce soir : les phrases s'en servent. */
  function savoir() {
    const q = Z.v ? Z.v.qui.filter(la) : [], a = h.ambiance(); return { n: q.length, moi: moi().name, visite: Z.v ? Z.v.n : 0, nuit: a.nuit > 0.5, matin: a.min < 720, gris: a.soleil < 0.45, pluie: a.pluie > 0.1, neige: a.neige > 0.1, heure: Math.floor(a.min / 60) % 24, soeurs: h.etoiles().filter(Boolean).length, cierges: h.cierges(), joue: X.joue(), organiste: X.organiste(), la: (id) => G.gensLa(a.min).some((e) => e.id === id) };
  }
  /* En marchant, un mot à qui elle croise : deux par visite au plus, et pas toujours les mêmes. */
  function croiser(g, now) {
    if (Z.reponse && now > Z.reponse.t) { X.dit(Z.reponse.qui, Z.reponse.txt); Z.reponse = null; Z.motT = now + 2600; } if (Z.reponse || now < (Z.motT || 0)) return; if (Z.croiseN !== Z.v.n) { Z.croiseN = Z.v.n; Z.croises = new Set(); } if (Z.croises.size >= 2) return;
    const C = L().croises || {}; for (const e of G.gensLa(h.ambiance().min)) { if (!C[e.id] || Z.croises.has(e.id) || G.tire(Z.v.n, "c" + e.id) > 0.6) continue; const o = X.ouEst(e.id); if (!o || Math.hypot(o[0] - g.x, o[1] - g.y) > 5.4) continue; Z.croises.add(e.id); dit(C[e.id][0]); Z.reponse = { qui: e.id, txt: C[e.id][1], t: now + G.duree(C[e.id][0]) * 800 }; Z.motT = now + 6000; return; }
  }
  function recu(q) {
    const v = G.lireVisite(q); if (!v || !permis()) return; const av = Z.v, ici = moi().zone === "nef", neuve = !av || av.n !== v.n; Z.v = v;
    if (neuve || av.i !== v.i) Object.assign(Z, { t: performance.now(), arr: 0, k: -1, kt: 0, dure: 0, fini: 0, rel: 0, env: 0, route: 0, chemin: null, seule: 0, txtDe: null });
    if (neuve && ici && v.i < 0) { if (v.chef === moiId()) dit(v.seul ? L().dabord : L().appel(G.APPEL)); else if (!v.seul) son("etape"); } if (neuve && !ici && !v.seul && v.i < 0 && moi().zone === "town") h.toast(L().ville(nomDe(v.chef)), true);
    if (!neuve && ici && v.qui.length > av.qui.length) { const n = v.qui.find((p) => !av.qui.includes(p)); if (n && n !== moiId()) h.toast(L().rejoint(nomDe(n))); else if (n) { Z.flane = -1e9; h.toast(L().bienvenue); } }
  }
  const lignes = () => { const c = Z.v.n + "/" + Z.v.i; if (Z.txtDe !== c) { Z.txtDe = c; Z.txt = G.phrases(L(), G.ETAPES[Z.v.i].id, savoir()); } return Z.txt; };
  function ligne(k, now) {
    const id = G.ETAPES[Z.v.i].id, l = lignes()[k], txt = l && l.txt ? l.txt : l; Z.k = k; Z.kt = now; Z.dure = G.duree(txt || "") * 1000; if (l && l.qui) X.dit(l.qui, txt); else if (txt) dit(txt);
    if (id === "fonts" && k === 1) { S.eau = now; son("goutte"); } if (id === "laby" && k === 0) S.montre = now; if (id === "horloge" && k === 0) son("quart", 1, 0.7);
    if (id === "cierges" && k === lignes().length - 1 && dedans()) { S.offert = now; h.poste(); }
  }
  function pas(dt, now) {
    const v = Z.v; if (!v) return; if (X.concert && X.concert() && v.i < G.FIN) { if (dedans() && !Z.coupe) { Z.coupe = 1; act("visiteQuitter"); } return; } Z.coupe = 0; const t = age();      /* 2026-12-26 — les portes du concert s'ouvrent : la visite s'arrête là */ if (v.i >= G.FIN) { if (t > G.leg(v.de, v.i).T) Z.v = null; return; }
    const presents = v.qui.filter(la); if (!presents.length) { Z.seule += dt; if (Z.seule > 4) recu({ ...v, i: G.FIN, de: v.i }); return; } Z.seule = 0; const premier = presents[0] === moiId(), suite = () => { if (premier && now - Z.env > 1600) { Z.env = now; envoyer("suite", { i: v.i }); } };
    if (v.i < 0) { if (t > (v.seul ? 1.6 : G.APPEL)) suite(); return; } const g = guide(), E = G.ETAPES[v.i], loin = presents.filter((id) => { const p = ou(id); return !p || Math.hypot(p[0] - g.x, p[1] - g.y) > 7; });
    if (!g.la) { croiser(g, now); const R = (L().route || {})[E.id] || []; if (Z.route < R.length && !Z.reponse && now > (Z.motT || 0) && t > 0.5 && G.leg(v.de, v.i).T - t > 1.4) { const r = R[Z.route++], q = typeof r === "function" ? r(savoir()) : r; if (q) { dit(q); Z.motT = now + G.duree(q) * 1000; } } return; }
    if (!Z.arr) Z.arr = now; if (Z.reponse) { croiser(g, now); return; } if (Z.k < 0) { if (now < (Z.motT || 0) - 900) return; const attend = now - Z.arr; if (!loin.length || attend > G.PATIENCE * 1000) ligne(0, now); else if (attend > 3200 && now - Z.rel > 8000) { Z.rel = now; dit(loin[0] === moiId() && presents.length === 1 ? L().attendVous : L().attend(nomDe(loin[0]))); } return; }
    if (!Z.fini && now - Z.kt > Z.dure) { if (Z.k + 1 < lignes().length) ligne(Z.k + 1, now); else Z.fini = now; } if (Z.fini) suite();
  }
  /* ── LA SUIVRE ── rend vrai quand c'est elle qu'on suit. */
  function versPoint(c, dt, now, allure) {
    const m = moi(), [x, y] = pied(m), d = Math.hypot(c[0] - x, c[1] - y); m.vx = m.vy = 0; if (d < 0.14) { m.moving = false; m.animT = 0; return true; } let w = c;
    if (d > 1.4) { const q = Z.chemin; if (!q || now - q.t > 700 || Math.hypot(q.c[0] - c[0], q.c[1] - c[1]) > 1.6) Z.chemin = { t: now, c, P: G.chemin(x, y, c[0], c[1]).slice(1) }; const P = Z.chemin.P; while (P.length > 1 && Math.hypot(P[0][0] - x, P[0][1] - y) < 0.30) P.shift(); if (P.length > 1) w = P[0]; } else Z.chemin = null;
    const e = Math.hypot(w[0] - x, w[1] - y) || 1, v = Math.min(allure, Math.max(0.9, d * 4.2)), ux = (w[0] - x) / e, uy = (w[1] - y) / e, p = Math.min(e, v * dt), [nx, ny] = N.pas(x, y, ux * p, uy * p); place(nx, ny); m.moving = v > 0.5; m.animT = m.moving ? (m.animT || 0) + dt * 9 * clamp(v / 5, 0.6, 1.2) : 0; if (v > 0.8) m.dir = Math.abs(ux) > Math.abs(uy) * 0.8 ? (ux > 0 ? 3 : 2) : uy > 0 ? 0 : 1; return false;
  }
  function suivre(dt, dx, dy, now, yeux = false) {
    if (!dedans() || Z.v.i < 0 || (S.act && !yeux) || S.choix) return false; if (dx || dy) { Z.flane = now; Z.chemin = null; return false; } if (now - Z.flane < 2000) return false; const m = moi(), g = guide(), r = rang(); let c;
    if (g.la) c = (yeux ? G.place3 : G.place)(Z.v.i, r); else { const t = Math.min(age(), G.leg(Z.v.de, Z.v.i).T) - 0.42 - 0.34 * r; if (t < 0) { m.vx = m.vy = 0; m.moving = false; m.animT = 0; return true; } const q = G.guideA(Z.v.de, Z.v.i, t); c = [q.x, q.y]; }
    if (versPoint(c, dt, now, 6) && g.la) { const v = G.ETAPES[Z.v.i]; m.dir = v.dir; } return true;
  }
  /* 2026-12-25 — ce qu'on regarde quand on la suit par ses propres yeux : elle, tant qu'elle marche ; puis ce qu'elle montre. */
  const montre = () => { if (!dedans() || Z.v.i < 0) return null; const g = guide(), [x, y] = pied(moi()); return g.la && Z.k >= 0 ? G.ETAPES[Z.v.i].vu : Math.hypot(g.x - x, g.y - y) > 0.7 ? [g.x, g.y, 1.45] : null; };
  /* Où regarde la caméra pendant qu'elle montre (en cases, déjà projeté), ou null. */
  const vise = () => { if (!dedans() || Z.v.i < 0 || Z.k < 0 || performance.now() - Z.flane < 2000) return null; const g = guide(); return g.la ? G.ETAPES[Z.v.i].voir : null; };
  /* Ce qu'il faut tenir dans l'image pendant la visite : ce qu'elle montre, et la rangée la plus basse de ceux qui écoutent. Dès qu'on marche vers l'étape. */
  const cadre = () => { if (!dedans() || Z.v.i < 0 || performance.now() - Z.flane < 2000) return null; const E = G.ETAPES[Z.v.i]; return { voir: E.voir, y: E.p[1] + (E.dir < 2 ? 1 : 0.6) }; };
  function pieces(D, now) { const g = guide(), b = X.parle("marthe", now); D.push({ y: g.y, fn: () => A.soeur(h.ctx, g.x, g.y, S.salut && now - S.salut < 1400 ? 0 : g.dir, g.moving, now, b, 1, g.geste === "genou" ? W.flexion(g.gt) : 0) }); }
  function vm(o) {
    const v = Z.v; if (!permis()) return o; o.visitable = { peut: !enCours() ? "demande" : v.seul || v.qui.length >= G.MAX || dedans() ? null : "joindre", moi: dedans() }; if (!enCours()) return o; const presents = v.qui.filter(la), chef = presents[0] === moiId(), now = performance.now();
    if (!dedans()) { if (!v.seul && v.i < 0) o.visite = { k: "invite", qui: nomDe(v.chef), dans: Math.max(0, Math.ceil(G.APPEL - age())) }; return o; }
    o.visite = v.i < 0 ? { k: "appel", seul: v.seul, dans: Math.max(0, Math.ceil(G.APPEL - age())), noms: presents.filter((p) => p !== moiId()).map(nomDe).join(", "), chef } : { k: "tour", i: v.i, sur: G.FIN, id: G.ETAPES[v.i].id, chef: chef && Z.k >= 0 && !Z.fini, flane: now - Z.flane < 2000 }; return o;
  }
  function act(k, v) {
    if (k === "visite") { S.choix = null; if (X.concert && X.concert()) return true; envoyer("demande", { seul: v === "seul" }); return true; } if (k === "visiteJoindre") { S.choix = null; envoyer("joindre"); return true; }
    if (k === "visiteSuite") { if (dedans() && Z.v.qui.filter(la)[0] === moiId() && (Z.v.i < 0 || Z.k >= 0) && performance.now() - Z.env > 500) { Z.env = performance.now(); envoyer("suite", { i: Z.v.i }); } return true; } if (k === "visiteQuitter") { if (dedans()) { envoyer("quitter"); dit(L().aurevoir); } return true; } return false;
  }
  return { recu, pas, marcher, suivre, montre, guide, pieces, vise, cadre, vm, act, sortir: () => { if (dedans()) envoyer("quitter"); }, dedans, enCours, Z };
}
