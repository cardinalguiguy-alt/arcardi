/* =============================================================================
   bainsVisiteJeu.js — LA VISITE GUIDÉE, EN JEU (2026-12-24) : elle parle, on la suit, elle attend, Momo plonge, et la photo. Les règles : `bainsVisite.js`.
   -----------------------------------------------------------------------------
   · ON SUIT SANS RIEN FAIRE. Sans touche depuis deux secondes, on marche derrière elle (dans ses pas, chacun à son rang), on prend l'ascenseur, on se range à
     l'arrêt. Une flèche, et on flâne où l'on veut ; elle attend. Rien n'est verrouillé : on peut boire, s'asseoir, partir.
   · HABILLÉ, ON VISITE : elle prête des surchaussures. Elles ouvrent les cordons, pas l'eau ; on les rend en repassant par le hall (`S.prete`).
   · LA PHOTO est l'image du jeu à l'instant de l'éclair, recadrée. Elle reste chez le joueur (localStorage) ; la garder est son clic.
   Interrupteur : `poolTour` (`AJOUTS`).
   ========================================================================== */
import * as B from "./bains";
import * as ET from "./bainsEtages";
import * as G from "./bainsVisite";
import * as BA from "./bainsArt";
import * as LA from "./bainsLieuxArt";
const T = 16, clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const MOMO = { id: "momo", g: "m", o: 5, m: "2" }, PLANCHE = B.PLONGEOIRS[1], TENUE = 1.06, POSE = 3300;   // la planche de trois mètres ; combien de temps il reste groupé (deux tours et demi, 9 : `verify-bains`)

export function creerVisite(J) {
  const { h, ctx, canvas, S, moi, pied, place, nu, son, autres, corpsDe, poupee, X } = J, L = () => h.L().visite;
  const Z = S.visite || (S.visite = { v: null, t: 0, arr: 0, k: -1, kt: 0, dure: 0, fini: 0, rel: 0, env: 0, seule: 0, route: 0, flane: -1e9, passeT: -1e9, plonge: null, photo: null, eclair: -1e9, chemin: null, invite: 0 });
  const permis = () => !h.ajout || h.ajout("poolTour") !== false, enCours = () => !!Z.v && Z.v.i < G.N, age = () => (performance.now() - Z.t) / 1000;
  const moiId = () => String(moi().id), dedans = () => enCours() && Z.v.qui.includes(moiId()), rang = () => Math.max(0, Z.v.qui.filter(la).indexOf(moiId()));
  const corpsDeId = (id) => (id === moiId() ? moi() : h.players().get(id) || [...h.players().values()].find((p) => String(p.id) === id)), la = (id) => { const p = corpsDeId(id); return !!p && p.zone === "bains"; }, nomDe = (id) => (corpsDeId(id) || {}).name || "?";
  const ou = (id) => { const p = corpsDeId(id); if (!p) return null; return id === moiId() ? pied(p) : pied({ x: p.tx == null ? p.x : p.tx, y: p.ty == null ? p.y : p.ty }); };
  const guide = () => (Z.v ? G.guideA(Z.v.de, Z.v.i, age()) : null), envoyer = (quoi, q = {}) => h.demande({ kind: "bains", act: "visite", quoi, ...q });
  const dit = (txt) => { S.caisse = { t: performance.now(), txt }; };

  const STAFF = ["jeanmi", "barman", "tisane", "vendeur", "guet", "menage1", "menage2"], presentsIci = () => B.habituesA(h.ambiance().min, S.V, h.ambiance().pluie > 0.1 || h.ambiance().sol > 1);
  /* 2026-12-25 — ELLE CONNAÎT TOUT LE MONDE : en marchant, un mot à qui elle croise (trois par visite au plus, une personne sur deux). La réponse vient après. */
  function croiser(g, now) {
    if (Z.reponse && now > Z.reponse.t) { X.dit(Z.reponse.qui, Z.reponse.txt); Z.reponse = null; Z.motT = now + 2600; } if (Z.reponse || now < (Z.motT || 0)) return; if (Z.croiseN !== Z.v.n) { Z.croiseN = Z.v.n; Z.croises = new Set(); } if (Z.croises.size >= 3) return;
    const C = L().croises || {}, s = Date.now() / 1000, N = B.niveauA(g.y).id; for (const id of Object.keys(C)) { if (Z.croises.has(id) || G.tire(Z.v.n, "c" + id) > 0.55) continue; const o = X.ouEst(id, s); if (!o || o[2] !== N || Math.hypot(o[0] - g.x, o[1] - g.y) > 5.2 || (!STAFF.includes(id) && !presentsIci().some((q) => q.id === id))) continue; Z.croises.add(id); dit(C[id][0]); Z.reponse = { qui: id, txt: C[id][1], t: now + G.duree(C[id][0]) * 800 }; Z.motT = now + 6000; return; }
  }
  /* Ce qu'on sait de CETTE piscine : les phrases s'en servent. */
  function savoir() {
    const r = h.records() || {}, c = (r.course || [])[0], tb = (r.tube || [])[0], qui = Z.v ? Z.v.qui.filter(la) : [];
    return { nom: S.V.nom || "", n: qui.length, moi: moi().name, habille: qui.some((id) => { const p = corpsDeId(id); return id === moiId() ? !nu() : !B.lookMaillot(p.look || ""); }), rec: c ? B.chrono(c.v) : null, recN: c ? c.n : null, recMoi: !!c && String(c.id) === moiId() && qui.length === 1, tube: B.TUBE.long, tubeN: tb ? tb.n : null, prix: S.V.prix | 0, nuit: h.ambiance().nuit > 0.5, neige: h.ambiance().sol > 1, hiver: h.saison() === "winter", mouille: h.ambiance().pluie > 0.1, visite: Z.v ? Z.v.n : 0, la: (id) => STAFF.includes(id) || presentsIci().some((q) => q.id === id) };
  }

  /* ── CE QUE L'HÔTE A RELAYÉ ── */
  function recu(q) {
    const v = G.lireVisite(q); if (!v || !permis()) return; const av = Z.v, ici = moi().zone === "bains", neuve = !av || av.n !== v.n; Z.v = v;
    if (neuve || av.i !== v.i) { Object.assign(Z, { t: performance.now(), arr: 0, k: -1, kt: 0, dure: 0, fini: 0, rel: 0, env: 0, route: 0, chemin: null, seule: 0 }); if (v.i !== G.etapeNo("plongeoirs") && v.i !== G.etapeNo("tobo")) Z.plonge = null; }
    if (neuve && ici && v.i < 0) { S.photo = null; if (v.chef === moiId()) dit(v.seul ? L().dabord : L().appel(G.APPEL)); else if (!v.seul) son("juste"); }
    if (neuve && !ici && !v.seul && v.i < 0 && moi().zone === "town") h.toast(L().ville(nomDe(v.chef)), true);
    if (!neuve && ici && v.qui.length > av.qui.length) { const n = v.qui.find((p) => !av.qui.includes(p)); if (n && n !== moiId()) h.toast(L().rejoint(nomDe(n))); else if (n) { Z.flane = -1e9; h.toast(L().bienvenue); } }
    if (dedans() && v.i > 0) preter();
  }
  function preter() { if (!nu() && !S.prete) { S.prete = true; son("tissu"); h.poste(); } }

  /* ── SES PAROLES ── les mêmes chez tous, à l'instant près de la réception. */
  const lignes = () => { if (Z.txt && Z.txtDe === Z.v.n + "/" + Z.v.i) return Z.txt; Z.txtDe = Z.v.n + "/" + Z.v.i; return (Z.txt = G.phrases(L(), G.ETAPES[Z.v.i].id, savoir())); };
  function ligne(k, now) {
    const id = G.ETAPES[Z.v.i].id, l = lignes()[k], txt = l && l.txt ? l.txt : l; Z.k = k; Z.kt = now; Z.dure = G.duree(txt || "") * 1000; if (l && l.qui) X.dit(l.qui, txt); else if (txt) dit(txt);
    if (id === "hall" && k === 1 && dedans()) preter();
    if (id === "plongeoirs" && k === 1) { Z.plonge = Z.plonge || {}; Z.plonge.go = now; Z.dure = Math.max(Z.dure, 4300); }
    if (id === "lagon" && k === 1) X.dit("jeanmi", L().jeanmi);
    if (id === "etage" && k === 1 && dedans() && !S.act) { S.objet = { q: "t", t: now }; son("tasse"); h.poste(); }
    if (id === "photo" && k === 1) Z.dure = POSE;
    if (id === "photo" && k === 2) { Z.eclair = now; son("photo"); if (dedans() && moi().zone === "bains") Z.veut = true; }
  }
  function pas(dt, now) {
    if (S.prete && (nu() || (!enCours() || !dedans()) && B.salleA(...pied(moi())) === "hall")) { S.prete = false; if (!nu()) h.toast(L().rendues); h.poste(); }
    const v = Z.v; if (!v) return; const t = age();
    if (v.i >= G.N) { if (t > G.leg(v.de, v.i).T) Z.v = null; return; }
    const presents = v.qui.filter(la); if (!presents.length) { Z.seule += dt; if (Z.seule > 4) recu({ ...v, i: G.N, de: v.i }); return; } Z.seule = 0;   // tout le monde est parti : elle redescend
    const premier = presents[0] === moiId(), suite = () => { if (premier && now - Z.env > 1600) { Z.env = now; envoyer("suite", { i: v.i }); } };
    if (v.i < 0) { if (t > (v.seul ? 1.6 : G.APPEL)) suite(); return; }
    const g = guide(), E = G.ETAPES[v.i], loin = presents.filter((id) => { const p = ou(id); return !p || B.niveauA(p[1]).id !== B.niveauA(g.y).id || Math.hypot(p[0] - g.x, p[1] - g.y) > 7; });
    // en marchant : une phrase toutes les huit secondes, sur les longs trajets
    if (!g.la) { if (!g.passe) croiser(g, now); const R = (L().route || {})[E.id] || []; if (Z.route < R.length && !Z.reponse && now > (Z.motT || 0) && t > 1.2 + Z.route * 8.5 && !g.passe && G.leg(v.de, v.i).T - t > 4) { const r = R[Z.route++], q = typeof r === "function" ? r(savoir()) : r; if (q) { dit(q); Z.motT = now + G.duree(q) * 1000; } }
      if (E.id === "plage" && !Z.repete) { const k = ET.PERCHOIRS.findIndex((p) => Math.hypot(p[0] - g.x, p[1] - g.y) < 5.4); if (k >= 0 && h.ajout("poolParrots") !== false) { Z.repete = 1; X.dit("perroquet" + k, L().perroquet); son("perroquet"); } } return; }
    if (E.id !== "plage") Z.repete = 0; if (!Z.arr) Z.arr = now;
    if (Z.k < 0) { const attend = now - Z.arr; if (!loin.length || attend > G.PATIENCE * 1000) ligne(0, now); else if (attend > 3200 && now - Z.rel > 8000) { Z.rel = now; dit(loin[0] === moiId() && presents.length === 1 ? L().attendVous : L().attend(nomDe(loin[0]))); } return; }
    if (!Z.fini && now - Z.kt > Z.dure) { if (Z.k + 1 < lignes().length) ligne(Z.k + 1, now); else Z.fini = now; } if (Z.fini) suite();
  }

  /* ── LA SUIVRE ── rend vrai quand c'est elle qu'on suit (le jeu ne marche pas à ma place en plus). */
  function versPoint(c, dt, now, allure) {
    const m = moi(), [x, y] = pied(m), d = Math.hypot(c[0] - x, c[1] - y); m.vx = m.vy = 0; if (d < 0.14) { m.moving = false; m.animT = 0; return true; }
    let w = c; if (d > 1.8) { const q = Z.chemin; if (!q || now - q.t > 600 || Math.hypot(q.c[0] - c[0], q.c[1] - c[1]) > 1.6) Z.chemin = { t: now, c, P: B.cheminVers(x, y, c[0], c[1], true).slice(1) }; const P = Z.chemin.P; while (P.length > 1 && Math.hypot(P[0][0] - x, P[0][1] - y) < 0.30) P.shift(); if (P.length > 1) w = P[0]; } else Z.chemin = null;
    const e = Math.hypot(w[0] - x, w[1] - y) || 1, v = Math.min(allure, Math.max(0.9, d * 4.2)), ux = (w[0] - x) / e, uy = (w[1] - y) / e, p = Math.min(e, v * dt), nx = x + ux * p, ny = y + uy * p, libre = (a, b) => !B.plein(a, b, S.V, true) && (nu() || !B.eauA(a, b));
    if (libre(nx, y)) place(nx, y); const x2 = pied(m)[0]; if (libre(x2, ny)) place(x2, ny); m.moving = v > 0.5; m.animT = m.moving ? (m.animT || 0) + dt * 9 * clamp(v / 5, 0.6, 1.2) : 0; if (v > 0.8) m.dir = Math.abs(ux) > Math.abs(uy) * 0.8 ? (ux > 0 ? 3 : 2) : uy > 0 ? 0 : 1; return false;
  }
  function suivre(dt, dx, dy, now) {
    if (!dedans() || Z.v.i < 0 || S.act || S.choix || S.vol) return false; if (dx || dy) { Z.flane = now; Z.chemin = null; return false; } if (now - Z.flane < 2000) return false;
    const m = moi(), [x, y] = pied(m); if (B.eauA(x, y)) return false; const g = guide(), r = rang(), nM = B.niveauA(y).id, nG = B.niveauA(g.y).id, reste = () => { m.vx = m.vy = 0; m.moving = false; m.animT = 0; return true; };
    const part = g.passe && !g.passe.la && g.passe.t > 0.3 && nM === nG, vers = part ? g.passe.vers : nM !== nG ? G.suivant(nM, nG) : null;
    if (vers) { const d = G.passage(nM, vers).a.devant; if (Math.hypot(d[0] - x, d[1] - y) < 0.9) { if (now - Z.passeT > 900) { Z.passeT = now; X.partir(vers); } return true; } versPoint(d, dt, now, 6.4); return true; }
    const E = G.ETAPES[Z.v.i]; let c; if (g.la && !E.file) c = G.place(Z.v.i, r); else { const t = Math.min(age(), G.leg(Z.v.de, Z.v.i).T) - 0.34 - 0.30 * r; if (t < 0) return reste(); const q = G.guideA(Z.v.de, Z.v.i, t); if (q.passe || B.niveauA(q.y).id !== nM) return reste(); c = [q.x, q.y]; }
    if (versPoint(c, dt, now, 6.4) && g.la) m.dir = E.id === "photo" ? 0 : Math.abs(g.x - x) > Math.abs(g.y - y) * 1.1 ? (g.x > x ? 3 : 2) : g.y > y ? 0 : 1; return true;
  }

  /* ── L'IMAGE ── */
  /* Où elle est, pour les bulles et pour qui la cherche au comptoir ; null : à son comptoir. */
  const partie = () => { const g = Z.v && Z.v.i >= 0 ? guide() : null; return g; };
  function pieces(D, now, dt, vue, amb, N) {
    if (N === "rdc" && Z.v && Z.v.i >= 0) D.push({ y: B.COMPTOIR.y + B.COMPTOIR.h + 0.03, fn: () => LA.carton(ctx, B.COMPTOIR.x + 4.2, B.COMPTOIR.y - 0.1) });
    const g = partie(), e = B.PERSONNEL[0]; if (!g) return; if (B.niveauA(g.y).id === N) {
      const p = poupee(e, g, ""), photo = Z.v.i === G.etapeNo("photo") && g.la, C = g.passe && g.passe.asc ? corpsDe(p, { l: "", ba: ["v", 1, g.passe.la ? "b" : "a"], soi: false, nom: false }, dt, now) : { y: g.y, fn: () => h.perso(p, false) }; if (C) D.push({ y: C.y, fn: () => { if (!photo && g.dir === 1) LA.fanion(ctx, g.x, g.y, g.dir, now, g.moving); C.fn(); if (photo) LA.appareil(ctx, g.x, g.y, now, now - Z.eclair); else if (g.dir !== 1) LA.fanion(ctx, g.x, g.y, g.dir, now, g.moving); } }); }
    if (N === "rdc") momo(D, now, dt);
  }
  /* L'ascenseur s'ouvre pour elle aussi. */
  const porte = (N) => { const g = partie(); return g && g.passe && g.passe.asc && B.niveauA(g.y).id === N ? g.passe : null; };
  /* Momo attend au bout de la planche de trois mètres, plonge quand elle le dit, puis fait des ronds dans la fosse. */
  function momo(D, now, dt) {
    const i = Z.v ? Z.v.i : -1; if (i !== G.etapeNo("plongeoirs") && !(i === G.etapeNo("tobo") && Z.plonge && Z.plonge.s)) return; const q = Z.plonge || (Z.plonge = {}), l = B.avecMaillot("", MOMO.m), P = PLANCHE; let p, ba = null, vol = null;
    if (!q.s) { const u = q.go ? (now - q.go) / 1000 - 0.9 : -1, x = u < 0 ? P.base - 1.4 : P.base - 1.4 - u * 4.6; if (x <= P.bout + 0.1) { q.s = B.departPlongeon(P); son("planche", 1, P.bout, P.y); } p = poupee(MOMO, { x: Math.max(P.bout + 0.1, x), y: P.y, dir: u < 0 ? 0 : 2, moving: u > 0 }, l); ba = ["h", P.id]; }
    if (q.s) { for (let r = dt; r > 0 && !q.s.fin; r -= 1 / 120) if (B.pasPlongeon(q.s, Math.min(r, 1 / 120), q.s.t < TENUE)) { q.eau = now; J.eclab(q.s.x, q.s.y, q.s.note.gerbe, now); son("plouf", q.s.note.gerbe, q.s.x, q.s.y); }
      if (!q.s.fin) { p = poupee(MOMO, { x: q.s.x, y: q.s.y, dir: 2 }, l); ba = ["p", P.id]; vol = q.s; } else { const u = (now - q.eau) / 1000; if (u < 0.8) { p = poupee(MOMO, { x: q.s.x - u, y: q.s.y, dir: 2 }, l); ba = ["s"]; } else { const a = (u - 0.8) * 0.5; p = poupee(MOMO, { x: q.s.x - 0.8 - 4.4 * Math.sin(a), y: q.s.y - 4.2 * (1 - Math.cos(a)), dir: Math.cos(a) > 0 ? 2 : 3, moving: true }, l); } } }
    const c = corpsDe(p, { l, ba, vol, soi: false, nom: false }, dt, now); if (c) D.push(c);
  }
  /* La photo se tire quand les gens sont peints, AVANT leurs noms, les bulles et l'éclair. `cam` : { x, y, zm }. */
  function tirage(cam) { if (!Z.veut) return; Z.veut = false; try { tirer(cam); } catch (e) { console.warn("[BAINS] photo", e); } }
  function ecran(now) {
    const u = (now - Z.eclair) / 520; if (u >= 0 && u < 1 && B.niveauA(pied(moi())[1]).id === "toit") { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = (1 - u) ** 2; ctx.fillStyle = "#ffffff"; ctx.fillRect(0, 0, canvas.width, canvas.height); ctx.globalAlpha = 1; }
  }
  function tirer(cam) {
    /* Le cadre se serre sur le groupe : à un seul, toute la terrasse autour faisait une photo de terrasse. */
    const i = G.etapeNo("photo"), pl = Z.v.qui.filter(la).map((_, r) => G.place(i, r)[0]), g0 = Math.min(...pl), g1 = Math.max(...pl), zm = cam.zm, L0 = Math.max(9.6, g1 - g0 + 6.6) * T, H0 = L0 * 0.68, x0 = (g0 + g1) / 2 * T - L0 / 2, y0 = (ET.Y2 + 8.5) * T - H0; let sx = Math.round((x0 - cam.x) * zm), sy = Math.round((y0 - cam.y) * zm), sw = Math.round(L0 * zm), sh = Math.round(H0 * zm); const X0 = Math.max(0, sx), Y0 = Math.max(0, sy), X1 = Math.min(canvas.width, sx + sw), Y1 = Math.min(canvas.height, sy + sh); if (X1 - X0 < 80 || Y1 - Y0 < 60) return; sx = X0; sy = Y0; sw = X1 - X0; sh = Y1 - Y0;
    const c = document.createElement("canvas"); c.width = sw; c.height = sh; c.getContext("2d").drawImage(canvas, sx, sy, sw, sh, 0, 0, sw, sh); const d = L(), noms = Z.v.qui.filter(la).map(nomDe);
    S.photo = { url: c.toDataURL("image/png"), t: performance.now() + 700, noms: noms.join(", "), leg: d.legende(S.V.nom || "", h.jour()) }; try { localStorage.setItem("arcardi_bains_photo", JSON.stringify({ url: S.photo.url, noms: S.photo.noms, leg: S.photo.leg })); } catch { /* plein : la photo reste à l'écran, c'est tout */ }
  }
  /* « Un ! » : tout le monde saute, le plus haut à l'instant de l'éclair. Déduit chez chacun, rien ne voyage ; seulement qui est à sa place. */
  function saut(p, soi, now) {
    if (!Z.v || Z.v.i !== G.etapeNo("photo") || Z.k < 1 || Z.k > 2) return 0; const u = (now - (Z.k === 1 ? Z.kt + POSE : Z.eclair)) / 270; if (u <= -1 || u >= 1) return 0; const r = Z.v.qui.filter(la).indexOf(String(p.id)); if (r < 0 || p.moving) return 0; const [x, y] = pied(p), [a, b] = G.place(Z.v.i, r); return Math.hypot(x - a, y - b) < 1.4 ? (1 - u * u) * 8 : 0;
  }
  /* Où regarde la caméra pendant le plongeon et la photo (en pixels d'art), ou null. */
  function vise(bx, by) {
    if (!dedans() || Z.v.i < 0 || performance.now() - Z.flane < 2000) return null; const id = (G.ETAPES[Z.v.i] || {}).id, g = guide(); if (!g || !g.la || B.niveauA(pied(moi())[1]).id !== B.niveauA(g.y).id) return null;
    if (id === "plongeoirs" && Z.k === 1) return [(bx + PLANCHE.bout * T) / 2, (PLANCHE.y + 1.4) * T]; if (id === "photo") return [G.ETAPES[Z.v.i].p[0] * T, (ET.Y2 + 6.4) * T]; return id === "tobo" ? [(bx + 84 * T) / 2, by] : null;
  }

  /* ── L'ÉCRAN ET LES BOUTONS ── */
  function vm() {
    const v = Z.v, now = performance.now(), o = {}; if (S.photo && now > S.photo.t) o.photo = S.photo; if (!permis()) return o; o.visitable = { peut: !enCours() ? "demande" : v.seul || v.qui.length >= G.MAX || dedans() ? null : "joindre", moi: dedans() };
    if (!enCours()) return o; const presents = v.qui.filter(la), chef = presents[0] === moiId(); if (!dedans()) { if (!v.seul && v.i < 0) o.visite = { k: "invite", qui: nomDe(v.chef), dans: Math.max(0, Math.ceil(G.APPEL - age())) }; return o; }
    o.visite = v.i < 0 ? { k: "appel", seul: v.seul, dans: Math.max(0, Math.ceil(G.APPEL - age())), noms: presents.filter((p) => p !== moiId()).map(nomDe).join(", "), chef } : { k: "tour", i: v.i, sur: G.N, id: G.ETAPES[v.i].id, chef: chef && Z.k >= 0 && !Z.fini, flane: now - Z.flane < 2000 }; return o;
  }
  function act(k, v) {
    if (k === "visite") { S.choix = null; envoyer("demande", { seul: v === "seul" }); return true; } if (k === "visiteJoindre") { S.choix = null; envoyer("joindre"); return true; }
    if (k === "visiteSuite") { if (dedans() && Z.v.qui.filter(la)[0] === moiId() && (Z.v.i < 0 || Z.k >= 0) && performance.now() - Z.env > 500) { Z.env = performance.now(); envoyer("suite", { i: Z.v.i }); } return true; }
    if (k === "visiteQuitter") { if (dedans()) { envoyer("quitter"); dit(L().aurevoir); } return true; } if (k === "photoFin") { S.photo = null; return true; } if (k === "photoVoir") { S.choix = null; try { const q = JSON.parse(localStorage.getItem("arcardi_bains_photo")); if (q && q.url) S.photo = { ...q, t: performance.now() - 1 }; } catch {} return true; } return false;
  }
  function sortir() { if (dedans()) envoyer("quitter"); S.prete = false; S.photo = null; }
  return { recu, pas, suivre, partie, pieces, porte, ecran, tirage, saut, vise, vm, act, sortir, dedans, enCours, Z };
}
