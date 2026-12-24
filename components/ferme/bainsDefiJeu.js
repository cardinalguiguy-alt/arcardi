/* =============================================================================
   bainsDefiJeu.js — LES DÉFIS DES HABITUÉS, JOUÉS : ILS VIENNENT À PIED, SE METTENT EN PLACE, NAGENT OU PLONGENT, ET S'EN VONT (2026-12-24). Règles : `bainsDefi.js`.
   -----------------------------------------------------------------------------
   ⚠️ PERSONNE N'APPARAÎT NI NE DISPARAÎT SOUS LES YEUX : il entre par un coin de la salle qu'on ne voit pas, marche jusqu'ici (`B.cheminVers`), et repart jusqu'à sortir de l'image.
   ⚠️ SON CORPS EST CELUI DE TOUT LE MONDE : `corpsDe` le dessine comme un autre joueur (échelle, vol, gerbe, crawl), avec les mêmes gestes (`ba`). Rien n'est redessiné ici.
   ⚠️ IL N'EXISTE QUE CHEZ MOI. Pendant une course, `pub` donne aux amis son couloir et son temps : ils le voient nager aussi (`dAutres`), daté à la réception.
   ⚠️ REFUSER, C'EST L'IGNORER : la touche Échap, le bouton, ou simplement ne pas monter sur un plot. Il s'en va, et ne revient pas avant dix minutes.
   `D` : { adv, p (son corps), ph: "vient" | "plot" | "course" | "mur" | "monte" | "planche" | "vol" | "coule" | "rejoint" | "atoi" | "repart" | "nage" }
   ========================================================================== */
import * as B from "./bains";
import * as R from "./bainsDefi";
import { bainsSon } from "./sonBains";
import * as BA from "./bainsArt";
const T = 16, FY = 0.9, CX = 0.5, /* Par où il entre et sort : les plages autour des bassins, un point tous les trois mètres. Le plus proche qu'on ne voit pas : il a trois pas à faire, pas toute la salle. */
  COINS = [...Array.from({ length: 18 }, (_, i) => [4.4 + i * 3.2, 31.6]), ...Array.from({ length: 18 }, (_, i) => [4.4 + i * 3.2, 10.6]), ...Array.from({ length: 7 }, (_, i) => [4.4, 11.6 + i * 3.1]), ...Array.from({ length: 7 }, (_, i) => [60.4, 11.6 + i * 3.1]), ...Array.from({ length: 6 }, (_, i) => [64 + i * 3.4, 31.6]), ...Array.from({ length: 6 }, (_, i) => [64 + i * 3.4, 10.6])];
const lire = (k, d) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch { return d; } }, garder = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };

export function creerDefis(J) {
  const { h, S, F, moi, pied, nu, fait, autres, corpsDe, course, eclab, VI } = J, ajout = () => !h.ajout || h.ajout("poolDuel") !== false, L = () => h.L().defi;
  const Q = { D: null, t: -1e9, attente: 60, dernier: null, bord: {}, fin: null, score: lire("arcardi_bains_defis", {}), dit: null, vus: new Map() };
  const vue = () => S.vue || { x0: 0, x1: 99, y0: 0, y1: 99 }, visible = (x, y, k = 1.2) => { const v = vue(); return x > v.x0 - k && x < v.x1 + k && y > v.y0 - k && y < v.y1 + 2.4; };
  const dit = (L2) => { let v; do v = L2[Math.floor(Math.random() * L2.length)]; while (L2.length > 1 && v === Q.dit); Q.dit = v; Q.bulle = { t: performance.now(), txt: typeof v === "function" ? v(Q.D) : v }; };
  const va = (D, x, y) => { D.p.x = x - CX; D.p.y = y - FY; }, ici = (D) => [D.p.x + CX, D.p.y + FY], phase = (D, ph) => { D.ph = ph; D.t = 0; };
  /* Le chemin de `de` à `a`, et un pas dessus. Rend vrai quand on est arrivé. */
  const marche = (D, a, v = R.DEFI.marche) => { D.route = B.cheminVers(...ici(D), ...a, true); D.v = v; };
  function avance(D, dt) {
    const P = D.route || [], [x, y] = ici(D); if (P.length < 2) { D.p.moving = false; return true; } const [bx, by] = P[1], d = Math.hypot(bx - x, by - y), k = D.v * dt; if (d <= k) { va(D, bx, by); P.shift(); return P.length < 2 && !(D.p.moving = false); }
    va(D, x + (bx - x) / d * k, y + (by - y) / d * k); D.p.dir = Math.abs(bx - x) > Math.abs(by - y) * 0.9 ? (bx > x ? 3 : 2) : by > y ? 0 : 1; D.p.moving = true; D.p.animT += dt * 9; return false;
  }
  /* Nager tout droit vers un point du même bassin. */
  function nage(D, a, dt) { const [x, y] = ici(D), d = Math.hypot(a[0] - x, a[1] - y), k = R.DEFI.nage * dt; if (d <= k) { D.p.moving = false; return true; } va(D, x + (a[0] - x) / d * k, y + (a[1] - y) / d * k); D.p.dir = Math.abs(a[0] - x) > Math.abs(a[1] - y) ? (a[0] > x ? 3 : 2) : a[1] > y ? 0 : 1; D.p.moving = true; return false; }

  /* ── QUAND ── */
  const libre = () => { const q = h.ambiance(), m = moi(); return ajout() && nu() && S.linge !== "bras" && !S.choix && !S.vol && !(VI && VI.partie()) && !S.tour && B.niveauA(m.y).id === "rdc" && q.min >= 480 && q.min < 1290 && !(S.act && S.act.k !== "coule"); };
  function occasion(quoi, k, now) {
    if (Q.D || now - Q.t < Q.attente * 1000 || !libre()) return; const adv = R.tirer(quoi, k, Math.random(), Math.random(), Q.dernier); if (!adv) return; lancer(adv, now);
  }
  function lancer(adv, now) {
    const [x, y] = pied(moi()), pris = new Set(autres().filter((p) => p.ba && ["h", "r", "p"].includes(p.ba[0])).map((p) => p.ba[1])), but = adv.k === "course" ? plotLibre(y) : null, pl = adv.k === "plongeon" ? B.PLONGEOIRS[pris.has(adv.p) ? (adv.p === 1 ? 2 : 1) : adv.p] : null, a = pl ? [pl.ech, pl.y + pl.large / 2 + 0.6] : [B.PLOTS[but].x - 1.35, B.PLOTS[but].y];
    const C = COINS.filter((c) => !visible(c[0], c[1], 1.6)).sort((p, q) => Math.hypot(p[0] - a[0], p[1] - a[1]) - Math.hypot(q[0] - a[0], q[1] - a[1])); if (!C.length) return;   // tout se voit : il n'entrera pas sous nos yeux
    const D = { adv, pl, ligne: but, a, t: 0, ph: "vient", v: 3.4, p: { id: "bains:defi", name: adv.nom, gender: adv.g, outfit: adv.o, dir: 0, moving: false, animT: 0, x: C[0][0] - CX, y: C[0][1] - FY }}; D.look = D.p.look = B.avecMaillot("", adv.m, adv.plus);   // `h.perso` lit le maillot sur le corps, `corpsDe` dans ses options
    marche(D, a); if (D.route.length < 2) return; Q.D = D; Q.t = now; Q.attente = R.DEFI.entre; Q.dernier = adv.id; void x;
  }
  /* Le plot où il se met : libre, et à côté du mien si j'en approche. */
  function plotLibre(y) { const pris = new Set(autres().map((p) => B.plotPres(...pied(p)))), n = Math.max(0, Math.min(B.LIGNES - 1, Math.round((y - B.PLOTS[0].y) / (B.PLOTS[1].y - B.PLOTS[0].y)))); for (const d of [1, -1, 2, -2, 3, -3, 4, -4, 5, -5]) if (B.PLOTS[n + d] && !pris.has(n + d)) return n + d; return 0; }

  /* ── UN PAS ── */
  function pas(dt, now) {
    if (moi().zone !== "bains") { Q.D = null; return; }
    // les occasions : une course ou un plongeon qui vient de finir ; la première fois qu'on approche des plots, ou des plongeoirs
    if (S.fin && S.fin.t !== Q.fin && !S.fin.qui) { const f = S.fin; Q.fin = f.t; if (f.k === "note") Q.note = Math.max(Q.note || 0, f.note.total); if (Q.D) juger(f, now); else if (f.k === "course" && !f.duel) occasion("course", "course", now); else if (f.k === "note") occasion("note", "plongeon", now); }
    if (!Q.D && !S.act && nu()) { const [x, y] = pied(moi()), k = y < 32 && y > 10 ? (x < 8 ? "course" : x > 81.5 ? "plongeon" : null) : null; if (k && !Q.bord[k]) { Q.bord[k] = 1; occasion("bord", k, now); } }
    if (S.fin && S.fin.qui && now - S.fin.t > 5200) S.fin = null;   // sa note se referme seule : la carte du défi prend la suite
    const D = Q.D; if (!D) return; D.t += dt; const m = moi(), [mx, my] = pied(m), [x, y] = ici(D), vers = () => { D.p.dir = Math.abs(mx - x) > Math.abs(my - y) * 1.3 ? (mx > x ? 3 : 2) : my > y ? 0 : 1; };
    if (B.niveauA(my).id !== "rdc" || (VI && VI.partie())) { if (!visible(x, y) || B.niveauA(my).id !== "rdc") { Q.D = null; return; } if (!["repart", "nage"].includes(D.ph)) partir(D); }
    if (D.ph === "vient") { if (avance(D, dt)) { if (D.pl) { phase(D, "monte"); D.ba = ["h", D.pl.id]; } else phase(D, "plot"); } }
    else if (D.ph === "plot") {                     // il monte sur le plot, se retourne, propose
      const P = B.PLOTS[D.ligne], u = Math.min(1, D.t / 0.35); va(D, P.x - 1.35 * (1 - u), P.y); D.p.dir = 3; D.p.moving = u < 1; if (u >= 1) { D.ba = ["d", D.ligne]; if (D.t > 0.7) vers(); if (!D.offre) { D.offre = 1; D.t0 = now; dit(L().course); bainsSon("bip"); } if (D.t > R.DEFI.patience) refus(D, L().tant); }
    } else if (D.ph === "course") {
      const c = R.nageDe(D.c, D.t - B.COURSE.decompte, D.T, D.adv.a); if (c.t >= 0) { const q = B.posCourse(c); va(D, q.x, q.y); D.p.dir = q.dir; D.p.moving = true; D.ba = ["c"]; if (!D.pl1 && c.t > 0.42) { D.pl1 = 1; eclab(q.x, q.y, 0.8, now); } } else { va(D, B.PLOTS[D.ligne].x, B.PLOTS[D.ligne].y); D.p.dir = 3; D.p.moving = false; }
      if (c.t >= D.T) { phase(D, "mur"); D.ba = null; D.c = null; va(D, B.BASSIN.x + 0.75, B.PLOTS[D.ligne].y); D.p.moving = false; }
    } else if (D.ph === "mur") {                    // au mur, dans l'eau : il attend mon arrivée, ou l'annonce de ma victoire
      if (D.t > 0.4) vers(); if (D.verdict != null && !D.annonce && D.t > 0.5) { D.annonce = 1; D.t = 0.5; dit(D.verdict ? L().perdCourse : L().gagneCourse); } if (D.annonce ? D.t > 7 : !(S.act && S.act.k === "course") && D.t > 6) { phase(D, "nage"); D.sens = 1; }
    } else if (D.ph === "monte") { va(D, D.pl.ech, D.pl.y + D.pl.large / 2 + 0.16); D.p.dir = 1; if (!D.offre) { D.offre = 1; dit(L().plongeon); } if (D.t > B.dureeEchelle(D.pl) + 0.15) phase(D, "planche"); }
    else if (D.ph === "planche") {                  // il s'avance, marque un temps, et part
      const p = D.pl, x1 = Math.max(p.bout + 0.1, p.ech - 2.7 * D.t); va(D, x1, p.y); D.p.dir = 2; D.p.moving = x1 > p.bout + 0.11; D.p.animT += dt * 8; if (!D.p.moving && (D.pose = (D.pose || 0) + dt) > 0.9) { const n = p.souple ? D.adv.n : 0, q = R.tenir(p, n, R.noteVisee(record() || Q.note, Math.random())); D.lache = q.lache; D.s = B.departPlongeon(p, n); D.ba = ["p", p.id]; S.vib[p.id] = { t: now, k: 0.10 + 0.05 * n }; bainsSon("planche"); phase(D, "vol"); }
    } else if (D.ph === "vol") {
      const s = D.s; let ev = null; for (let r = dt; r > 0 && !ev; r -= 1 / 120) ev = B.pasPlongeon(s, Math.min(r, 1 / 120), s.t < D.lache); va(D, s.x, s.y); D.p.dir = 2;
      if (ev) { D.note = s.note; eclab(s.x, s.y, s.note.gerbe, now); bainsSon("plouf", s.note.gerbe); D.s = null; D.ba = ["s"]; phase(D, "coule"); if (!S.act) S.fin = { k: "note", t: now, note: s.note, h: D.pl.nom, qui: D.adv.nom }; }
    } else if (D.ph === "coule") { va(D, x - dt * 2.4 * Math.max(0, 1 - D.t), y); if (D.t > 1.1) { D.ba = null; phase(D, "rejoint"); } }
    else if (D.ph === "rejoint") { if (nage(D, [B.FOSSE.x + B.FOSSE.w - 0.9, D.pl.y + D.pl.large / 2 + 1.15], dt)) { phase(D, "atoi"); D.t0 = now; dit(L().atoi); } }
    else if (D.ph === "atoi") { vers(); if (D.verdict != null && !D.annonce && D.t > 2.2) { D.annonce = 1; D.t = 2.2; dit(D.verdict ? L().perdPlongeon : L().gagnePlongeon); if (D.verdict) bainsSon("bravo"); } if (D.annonce ? D.t > 9 : D.t > R.DEFI.atoi && !(S.act && ["monte", "haut", "rebond", "vol"].includes(S.act.k))) { if (!D.annonce) dit(L().tant); phase(D, "nage"); D.sens = -1; } }
    else if (D.ph === "repart") { if (D.t < 0.5 && D.plot0) { va(D, D.plot0[0] - 1.35 * D.t / 0.5, D.plot0[1]); D.ba = null; D.p.dir = 2; D.p.moving = true; D.p.animT += dt * 9; } else { if (!D.route) loin(D); if (avance(D, dt)) loin(D); } if (!visible(...ici(D))) Q.D = null; }
    else if (D.ph === "nage") {                     // il reprend ses longueurs, jusqu'à sortir de l'image
      const E = D.pl ? B.FOSSE : B.BASSIN; if (nage(D, [D.sens > 0 ? E.x + E.w - 0.8 : E.x + 0.8, y], dt)) D.sens = -D.sens; if (!visible(x, y) && D.t > 1.5) Q.D = null;
    }
  }
  const record = () => { const m = moi(), q = ((h.records() || {}).plongeon || []).find((r) => String(r.id) === String(m.id)); return q ? +q.v : 0; };
  /* Le coin le plus proche qu'on ne voit pas ; tout se voit : le plus loin d'ici. */
  function loin(D) { const [x, y] = ici(D), d = (c) => Math.hypot(c[0] - x, c[1] - y), H = COINS.filter((c) => !visible(c[0], c[1]) && d(c) > 1).sort((p, q) => d(p) - d(q)); marche(D, H[0] || COINS.slice().sort((p, q) => d(q) - d(p))[0]); }
  function partir(D) { if (B.eauA(...ici(D))) { phase(D, "nage"); D.sens = D.pl ? -1 : 1; D.ba = null; return; } if (["monte", "planche", "vol", "coule"].includes(D.ph)) return; D.plot0 = D.ph === "plot" ? ici(D) : null; D.route = null; phase(D, "repart"); }
  function refus(D, mots) { dit(mots); Q.t = performance.now(); Q.attente = R.DEFI.refus; partir(D); }
  /* Ma course ou mon plongeon vient de finir : qui a gagné ? */
  function juger(f, now) {
    const D = Q.D; let g = null; if (f.k === "course" && D.moi) g = f.v < D.T; else if (f.k === "note" && D.note && ["atoi", "rejoint", "coule"].includes(D.ph)) g = f.note.total > D.note.total; if (g == null || D.verdict != null) return; D.verdict = g; D.moi = false; S.fin = { ...f, defi: { nom: D.adv.nom, gagne: g, v: f.k === "course" ? D.T : D.note.total } }; Q.fin = f.t;
    const s = Q.score[D.adv.id] || [0, 0]; s[g ? 0 : 1]++; Q.score[D.adv.id] = s; garder("arcardi_bains_defis", Q.score); D.score = s; if (g) { fait("defi"); BA.confettis(F, ...pied(moi()), 0.8, now); setTimeout(() => bainsSon("bravo"), f.k === "note" ? 1700 : 300); }
  }

  /* ── LA TOUCHE E, L'ÉCHAPPATOIRE ── */
  const offert = () => !!(Q.D && Q.D.ph === "plot" && Q.D.offre), offre = () => !!(Q.D && Q.D.offre && Q.D.verdict == null && ["plot", "monte", "planche", "vol", "coule", "rejoint", "atoi"].includes(Q.D.ph));
  function relever(l) {
    const D = Q.D; if (!offert()) return false; const n = l === D.ligne ? (l ? l - 1 : 1) : l; D.T = Math.round(R.tempsVise(lire("arcardi_bains_course", null), Math.random()) * 100) / 100; D.c = B.departCourse(D.ligne); D.moi = true; D.ba = ["d", D.ligne]; phase(D, "course"); course(n); S.act.defi = [D.ligne, Math.round(D.T * 10), R.ADVERSAIRES.indexOf(D.adv)]; dit(L().partez); return true;
  }
  function refuser() { const D = Q.D; if (!offre()) return false; if (S.fin && S.fin.qui) S.fin = null; refus(D, L().refus); return true; }

  /* ── LE DESSIN ── */
  function pieces(pousser, dt, now) {
    const D = Q.D; if (D) pousser(corpsDe(D.p, { l: D.look, ba: D.ba || null, vol: D.s || null, c: D.ph === "course" ? D.c : null, soi: false }, dt, now));
    for (const p of autres()) { const b = p.ba, q = Q.vus.get(p.id); if (!b || (b[0] !== "c" && b[0] !== "d") || b[2] == null || !ajout()) { if (q) Q.vus.delete(p.id); continue; } const adv = R.ADVERSAIRES[b[4] | 0]; if (!adv) continue;   // l'adversaire d'un ami
      const e = q || { t0: now + (b[0] === "d" ? B.COURSE.decompte * 1000 : -500), c: B.departCourse(b[2] | 0), p: { id: "bains:defi:" + p.id, name: adv.nom, gender: adv.g, outfit: adv.o, dir: 3, moving: false, animT: 0, x: 0, y: 0, look: B.avecMaillot("", adv.m, adv.plus) } }; if (!q) Q.vus.set(p.id, e); const c = R.nageDe(e.c, (now - e.t0) / 1000, (b[3] | 0) / 10, adv.a), o = c.t < 0 ? { x: B.PLOTS[c.ligne].x, y: B.PLOTS[c.ligne].y, dir: 3 } : B.posCourse(c); e.p.x = o.x - CX; e.p.y = o.y - FY; e.p.dir = o.dir; e.p.moving = c.t >= 0; pousser(corpsDe(e.p, { l: B.avecMaillot("", adv.m, adv.plus), ba: null, soi: false, c }, dt, now)); }
  }
  function bulles(now) { const D = Q.D, b = Q.bulle; if (!D || !b || now - b.t > 2600 + b.txt.length * 48) return; const [x, y] = ici(D), z = D.ph === "plot" ? 0.55 : D.ph === "monte" ? Math.max(0, Math.min(1, (D.t - 0.3) / (B.dureeEchelle(D.pl) - 0.3))) * D.pl.z : D.ph === "planche" ? D.pl.z : 0; if (D.ph === "vol" || D.ph === "coule") return; h.bulle(b.txt, x * T, (y - z - (B.eauA(x, y) ? 1.35 : 2.35)) * T, Math.ceil((now - b.t) / 22)); }
  /* Son plongeon se regarde : la caméra se partage entre lui et moi, le temps qu'il monte, saute et ressorte. Trop loin l'un de l'autre, elle ne bouge pas. */
  function vise(bx, by) { const D = Q.D; Q.oeil = Q.oeil || 0; const veut = D && D.pl && D.offre && D.verdict == null && ["monte", "planche", "vol", "coule", "rejoint"].includes(D.ph) && !(S.act && S.act.k !== "assis") ? 1 : 0; Q.oeil += (veut - Q.oeil) * 0.05; if (D && D.pl) { const [x, y] = ici(D), z = D.s ? D.s.z : D.ph === "planche" ? D.pl.z : 0; Q.ou = [x * T, (y - z * 0.6) * T]; } if (Q.oeil < 0.01 || !Q.ou || Math.hypot(Q.ou[0] - bx, Q.ou[1] - by) > 26 * T) return [bx, by]; const k = 0.6 * Q.oeil; return [bx + (Q.ou[0] - bx) * k, by + (Q.ou[1] - by) * k]; }
  const pub = (a) => (a.defi ? a.defi : null);
  function vm(o) { const D = Q.D; if (!D || !D.offre || D.verdict != null || D.ph === "repart" || D.ph === "nage") return; const c = S.act && S.act.k === "course" && D.moi ? D.c : null; o.defi = { nom: D.adv.nom, k: D.adv.k, ph: D.ph, note: D.note ? D.note.total : null, reste: Math.ceil(D.ph === "plot" ? R.DEFI.patience - D.t : D.ph === "atoi" ? R.DEFI.atoi - D.t : 0), course: c ? Math.min(100, c.d / (2 * B.COURSE.longueur) * 100) : null, peut: offre() }; }
  return { pas, vise, pieces, bulles, vm, pub, offert, relever, refuser, offre, lancer: (id) => { const a = R.ADVERSAIRES.find((q) => q.id === id); if (a) { Q.D = null; lancer(a, performance.now()); } return !!Q.D; }, etat: () => Q, finir: () => { Q.D = null; Q.vus.clear(); Q.bord = {}; } };
}
