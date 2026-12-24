/* =============================================================================
   bainsJeu.js — ÊTRE AUX BAINS : MES GESTES, CEUX DES AUTRES, ET L'IMAGE (2026-12-22)
   -----------------------------------------------------------------------------
   Le jeu (FermeGame.js) ouvre la zone « bains », lui passe la main (`update`, `frame`, `touche`, `E`), et n'en sait pas davantage. Les règles
   sont dans `bains.js` (pur), les peintures dans `bainsArt.js`, les sons dans `sonBains.js`, l'écran dans `BainsHud.js`.
   MES GESTES (`S.act`) : { k: "course" | "monte" | "haut" | "vol" | "coule" | "assis" | "grimpe" | "tube" }, ou rien : on marche, on nage.
   ⚠️ RIEN NE CIRCULE DE PLUS que le paquet de position : le maillot au bout de `look`, le geste dans `ba` (`pub`) et sa clé (`cle`) quand il
   change. Nager, s'éclabousser, laisser des traces de pas se DÉDUISENT de la position, chez chacun (`suivre`).
   ⚠️ LES DATES REÇUES SONT CELLES DE LA RÉCEPTION ; un plongeon reçu est REJOUÉ ici (`pasPlongeon`), jamais échantillonné.
   ========================================================================== */
import * as B from "./bains";
import * as BA from "./bainsArt";
import { CADRES } from "./bainsCadres";
import { bainsSon, bainsAmbiance, bainsSilence } from "./sonBains";

const T = 16, lireN = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch { return d; } }, garder = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
const ease = (u) => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); };

export function creerBains(h) {
  const { C, ctx, canvas } = h, CX = C.footX(0), FY = C.footY(0), F = BA.creerEffets(), mem = new Map();
  const S = { act: null, nu: false, maillot: lireN("arcardi_maillot", 0) | 0, choix: false, fin: null, guet: null, guetT: -1e9, course: 0, siffle: -1e9, th: null, chaud: 0, froid: 0, cam: null, voile: 1, tick: 0, autres: null, sonT: 0, ecart: {}, V: B.TOUT, tour: false, douche: 0, seauU: 0, ferme: 0 };
  if (h.avant) Object.assign(S, h.avant.S);
  /* 2026-12-24 — ce que les habitants ont signé (`B.variante`) : relu à chaque pas, le même objet tant que rien ne change. */
  let cleV = ""; const relit = () => { const e = h.etat ? h.etat() : null, k = e ? [e.ouverte, e.fermes, e.equip, e.vocation, e.prix, e.nuit, e.pal, e.nom].join("|") : ""; if (k !== cleV) { cleV = k; S.V = e ? B.variante(e) : B.TOUT; BA.couleur(S.V.pal); } return S.V; };
  const moi = () => h.me(), pied = (p) => [p.x + CX, p.y + FY], place = (x, y) => { const m = moi(); m.x = x - CX; m.y = y - FY; };
  const loin = (x, y) => { const [a, b] = pied(moi()); return Math.max(0, 1 - Math.hypot(a - x, b - y) / 22); };
  const son = (n, k, x, y) => bainsSon(n, k, x == null ? 1 : loin(x, y));
  const autres = () => [...h.players().values()].filter((p) => p.zone === "bains" && !p.sleeping);
  const dire = (cle, attente = 0) => { const now = performance.now(); if (now - S.guetT < attente) return; const L = h.L(), v = L.guet[cle]; S.guet = { t: now, txt: Array.isArray(v) ? v[Math.floor(Math.random() * v.length)] : v }; S.guetT = now; };

  /* ── ENTRER, SORTIR ── */
  function entrer() { relit(); Object.assign(S, { tour: false, ferme: 0, douche: 0, act: null, nu: false, choix: false, fin: null, guet: null, th: null, chaud: 0, froid: 0, cam: null, voile: 1 }); mem.clear(); const m = moi(); m.zone = "bains"; place(B.ENTREE.x, B.ENTREE.y); m.dir = 1; m.moving = false; m.vx = m.vy = 0; }
  function sortir() { S.act = null; S.nu = false; S.choix = false; S.fin = null; mem.clear(); bainsSilence(); }

  /* ── CE QUE LES AUTRES REÇOIVENT ── */
  function pub() {
    const a = S.act; if (!a) return null; const r = (v) => Math.round(v * 100) / 100;
    if (a.k === "course") return a.c.t > 0.5 ? ["c"] : ["d", a.c.ligne]; if (a.k === "monte" || a.k === "haut") return ["h", a.p.id];
    if (a.k === "vol") return ["p", a.s.p.id, r(a.s.z), r(a.s.vz), r(a.s.a), a.s.tenu ? 1 : 0]; if (a.k === "coule") return ["s"]; if (a.k === "assis") return ["a", a.i]; return a.k === "tube" ? ["t"] : ["g"];
  }
  const cle = () => { const a = S.act; return (S.nu ? "n" + S.maillot : "") + (a ? a.k + (a.k === "vol" ? (a.s.tenu ? 1 : 0) : a.k === "assis" ? a.i : a.k === "course" ? (a.c.t > 0.5 ? 1 : 0) : "") : ""); };
  const look = (l) => (S.nu ? B.avecMaillot(l, S.maillot) : l);
  // les places prises : par les autres joueurs, et par les habitués qui s'y tiennent à cette heure
  const prisSieges = () => { const s = Date.now() / 1000, r = new Set(autres().filter((p) => p.ba && p.ba[0] === "a").map((p) => p.ba[1] | 0)); for (const q of B.habituesA(h.ambiance().min, S.V)) { const e = B.habitueA(q, s); B.SIEGES.forEach((z, i) => { if (Math.hypot(z.x - e.x, z.y - e.y) < 0.9) r.add(i); }); } return r; };

  /* ── LA TOUCHE E : l'invite et le geste lisent la même liste ── */
  function pres() {
    const a = S.act, [x, y] = pied(moi()), eau = B.eauA(x, y); if (S.choix) return null;
    if (a) return a.k === "assis" ? { k: "bainsLever" } : null; const V = S.V;
    if (B.sortiePres(x, y)) return { k: "bainsSortie" };
    if (!eau) {
      if (B.cabinePres(x, y)) return { k: S.nu ? "bainsChoix" : "bainsCabine" };
      if (B.caissePres(x, y)) return { k: "bainsCaisse" };
      const p = B.plongeoirPres(x, y, V); if (p) return { k: "bainsPlonge" + p.nom, p };
      if (B.toboPres(x, y, V)) return { k: "bainsTobo" };
      if (B.travauxPres(x, y, V)) return { k: "bainsTravaux" };
      if (B.podiumPres(x, y, V)) return { k: "bainsPodium" };
      const l = B.plotPres(x, y); if (l >= 0) return { k: rivaux().length ? "bainsDuel" : "bainsCourse", l };
    }
    const i = B.siegePres(x, y, prisSieges(), V); if (i >= 0 && (!eau || B.SIEGES[i].t === "eau")) return { k: { transat: "bainsTransat", pierre: "bainsPierre" }[B.SIEGES[i].t] || "bainsAssoir", i };
    return null;
  }
  const rivaux = () => autres().filter((p) => !p.ba && B.plotPres(...pied(p)) >= 0);
  function maillot() { if (!S.nu) { S.nu = true; h.poste(); } }
  function E() {
    if (S.fin) { S.fin = null; } const q = pres(); if (!q) return !!S.act; const m = moi();
    if (q.k === "bainsSortie") h.quitter(); else if (q.k === "bainsLever") lever();
    else if (q.k === "bainsCabine") { maillot(); S.choix = true; son("pied"); } else if (q.k === "bainsChoix") S.choix = true;
    else if (q.k === "bainsCaisse") { const L = h.L(), V = S.V, D = [V.prix ? L.caissePrix(V.prix) : L.caisse[0], V.tobo ? null : L.caisse[1], L.caisse[2], V.thermes ? null : L.caisse[3], L.caisse[4], V.thermes || V.tour || V.tobo ? L.caisseTravaux : null, V.nuit ? null : L.caisseHeure, V.equip ? L.caisseEquip[V.equip] : null].filter((t) => t && !(S.caisse && S.caisse.txt === t)); S.caisse = { t: performance.now(), txt: D[Math.floor(Math.random() * D.length)] }; }
    else if (q.k === "bainsTravaux") h.toast(h.L().travaux);
    else if (q.k === "bainsPodium") podium();
    else if (q.p) { maillot(); S.act = { k: "monte", p: q.p, t: 0, x: m.x + CX, y: m.y + FY }; m.dir = 1; }
    else if (q.k === "bainsTobo") { maillot(); S.act = { k: "grimpe", t: 0 }; }
    else if (q.k === "bainsCourse") { maillot(); course(q.l); } else if (q.k === "bainsDuel") h.demande({ kind: "bains", act: "top", ids: [m.id, ...rivaux().map((p) => p.id)] });
    else if (q.i != null) { S.act = { k: "assis", i: q.i, depuis: [m.x, m.y] }; const s = B.SIEGES[q.i]; if (s.t !== "banc") maillot(); if (s.t === "pierre" && !S.tour) h.toast(h.repos && h.repos() ? h.L().reposDeja : h.L().reposNon); place(s.x, s.y); m.dir = s.dir; m.moving = false; m.vx = m.vy = 0; h.poste(); }
    return true;
  }
  /* Le podium est au tableau du cent mètres : on monte sur SA marche, personne d'autre n'y monte. */
  function podium() {
    const m = moi(), L = h.records() && h.records().course || [], r = L.findIndex((q) => String(q.id) === String(m.id)) + 1; if (!r || r > 3) { h.toast(h.L().podiumNon); return; }
    S.act = { k: "assis", i: B.marchePodium(r), depuis: [m.x, m.y] }; const s = B.SIEGES[S.act.i]; maillot(); place(s.x, s.y); m.dir = 0; m.moving = false; m.vx = m.vy = 0; h.toast(h.L().podium(r)); son("bravo"); h.poste();
  }
  function lever() { const a = S.act; if (!a || a.k !== "assis") return; const m = moi(); m.x = a.depuis[0]; m.y = a.depuis[1]; S.act = null; h.poste(); }
  function course(ligne, duel) { const m = moi(); S.fin = null; S.act = { k: "course", c: B.departCourse(ligne), duel: duel || null, trace: [], fant: lireN("arcardi_bains_fantome", null) }; place(B.PLOTS[ligne].x, B.PLOTS[ligne].y); m.dir = 3; m.moving = false; son("sifflet"); h.poste(); }
  /* L'hôte a donné le départ d'une course à plusieurs. */
  function top(ids) { const m = moi(); if (m.zone !== "bains" || !ids.includes(m.id) || S.act) return; const [x, y] = pied(m), l = B.plotPres(x, y); if (l < 0) return; maillot();
    /* 2026-12-24 — deux amis sur le même plot nageaient l'un dans l'autre : chacun refait le même partage (`B.couloirs`), le second prend le couloir libre voisin. */
    const C2 = B.couloirs(ids.map((i) => [String(i), i === m.id ? l : (() => { const p = h.players().get(i); return p ? B.plotPres(...pied(p)) : -1; })()]));
    course(C2[String(m.id)] ?? l, ids.filter((i) => i !== m.id)); }

  /* ── LE BOUTON (E, espace, ou le doigt) pendant un geste ; `bas` : enfoncé ── */
  function appui(bas) {
    const a = S.act; if (!a) return; S.tenu = bas;
    if (!bas) return;
    if (a.k === "course") a.appui = true; else if (a.k === "haut" && a.t > 0.12 && !a.va) { a.va = true; son("pied"); }
  }
  function touche(code, bas, rep) {
    if (S.choix && bas && code === "Escape") { S.choix = false; return true; }
    const a = S.act; if (!a || a.k === "assis") return false; const act = code === "KeyE" || code === "Space";
    if (act) { if (!rep) appui(bas); return true; }
    if (bas && code === "Escape") { abandon(); return true; }
    return false;
  }
  function abandon() { const a = S.act; if (!a) return; if (a.k === "course") { S.act = null; h.poste(); } else if (a.k === "haut" || a.k === "monte") { S.act = null; place(a.p.x, a.p.pied); h.poste(); } else if (a.k === "assis") lever(); }

  /* ── UN PAS DE TEMPS ── */
  function update(dt) {
    dt = Math.min(dt, 0.05); relit(); const m = moi(), a = S.act, keys = h.keys(), bloque = h.bloque() || S.choix, now = performance.now(); let dx = 0, dy = 0;
    if (!bloque) { if (keys.ArrowUp || keys.KeyW || keys.KeyZ) dy--; if (keys.ArrowDown || keys.KeyS) dy++; if (keys.ArrowLeft || keys.KeyA || keys.KeyQ) dx--; if (keys.ArrowRight || keys.KeyD) dx++; }
    S.pousse = [dx, dy]; const fixe = () => { m.moving = false; m.animT = 0; m.vx = m.vy = 0; };
    if (a && a.k === "course") {
      const c = a.c, ev = B.pasCourse(c, dt, !!a.appui); a.appui = false;
      if (ev === "bip") son("bip"); else if (ev === "top") { son("top"); son("planche"); h.poste(); } else if (ev === "juste") son("juste"); else if (ev === "rate") son("rate"); else if (ev === "mur") { son("plouf", 0.6); BA.gerbe(F, B.BASSIN.x + B.BASSIN.w - 0.5, B.PLOTS[c.ligne].y, 0.5, now); }
      if (c.t >= 0) { const q = B.posCourse(c); place(q.x, q.y); m.dir = q.dir; m.moving = true; m.vx = c.v * (q.dir === 2 ? -1 : 1); m.vy = 0; if (!a.pl && c.t > 0.42) { a.pl = 1; son("plouf", 0.8); BA.gerbe(F, q.x, q.y, 0.8, now); } if (c.t > a.trace.length * 0.5) a.trace.push(Math.round(c.d * 100) / 100); }
      else { fixe(); if (dx || dy) { S.act = null; h.poste(); } }
      if (ev === "fin") finCourse(a);
    } else if (a && a.k === "monte") {
      a.t += dt / (0.45 + a.p.z * 0.22); const u = ease(a.t); place(a.x + (a.p.x - a.x) * Math.min(1, u * 3), a.p.pied + (7.2 - a.p.pied) * u); m.dir = 1; m.moving = true; m.animT = (m.animT || 0) + dt * 9; m.vx = m.vy = 0; if (Math.floor(a.t * 6) !== Math.floor((a.t - dt) * 6)) son("pied");
      if (a.t >= 1) { S.act = { k: "haut", p: a.p, y: 7.2, t: 0 }; m.dir = 0; }
    } else if (a && a.k === "haut") {
      a.t += dt; fixe(); if (a.va) { a.y = Math.min(a.p.bout - 0.1, a.y + dt * 4.6); m.moving = true; m.dir = 0; m.animT = (m.animT || 0) + dt * 12; } else if (dy < 0) { S.act = null; place(a.p.x, a.p.pied); h.poste(); return; } else if (dy > 0) { a.y = Math.min(a.p.bout - 0.15, a.y + dt * 2); m.moving = true; m.dir = 0; m.animT = (m.animT || 0) + dt * 8; }
      place(a.p.x, a.y); if (a.va && a.y >= a.p.bout - 0.11) { S.act = { k: "vol", s: B.departPlongeon(a.p) }; son("planche"); h.poste(); }
    } else if (a && a.k === "vol") {
      const s = a.s, avant = s.tenu; fixe(); let ev = null; for (let r = dt; r > 0 && !ev; r -= 1 / 120) ev = B.pasPlongeon(s, Math.min(r, 1 / 120), !!S.tenu); place(a.s.p.x, s.y); if (avant !== s.tenu) h.poste();
      if (ev) { const n = s.note; BA.gerbe(F, s.p.x, s.y, n.gerbe, now); son("plouf", n.gerbe); S.act = { k: "coule", t: 0, d: n.plat ? 0.6 : 1.1 }; S.fin = { k: "note", t: now, note: n, h: s.p.nom }; dire(n.plat ? "plat" : n.total >= 8 ? "bravo" : "plongeon"); if (n.total >= 8) setTimeout(() => son("bravo"), 1500); h.demande({ kind: "bains", act: "note", e: "plongeon", v: n.total }); h.poste(); }
    } else if (a && a.k === "coule") {
      a.t += dt; const u = Math.min(1, a.t / a.d); fixe(); m.y += dt * 2.6 * (1 - u); m.dir = 0; if (u >= 1) { S.act = null; const [x, y] = pied(m); BA.rond(F, x, y, 1.2, now); son("main"); h.poste(); }
    } else if (a && a.k === "grimpe") {
      a.t += dt / 1.5; const u = Math.min(1, a.t), [hx, hy] = B.TOBO.haut; place(B.TOBO.x - 1.0 + (hx - B.TOBO.x + 1.0) * u, B.TOBO.y - 1.1 + (hy - B.TOBO.y + 1.1) * u); m.dir = 3; m.moving = true; m.animT = (m.animT || 0) + dt * 9; m.vx = m.vy = 0; if (Math.floor(a.t * 7) !== Math.floor((a.t - dt / 1.5) * 7)) son("pied");
      if (a.t >= 1.12) { S.act = { k: "tube", q: B.departTube(), t0: now }; fixe(); h.poste(); }
    } else if (a && a.k === "tube") {
      fixe(); const c = S.tx || dx; let ev = null; for (let r = dt; r > 0 && !ev; r -= 1 / 90) ev = B.pasTube(a.q, Math.min(r, 1 / 90), c);
      if (ev) { const [x, y] = B.TOBO.sortie; S.act = { k: "coule", t: 0, d: 0.7 }; place(x - 0.6, y + 0.5); BA.gerbe(F, x - 0.6, y + 0.6, 1.5, now); son("plouf", 1.5); const v = Math.round(a.q.fin * 100) / 100, r = lireN("arcardi_bains_tube", null); if (r == null || v < r) garder("arcardi_bains_tube", v); S.fin = { k: "tube", t: now, v, rec: r }; h.demande({ kind: "bains", act: "note", e: "tube", v }); S.voile = 1; S.blanc = true; h.poste(); }
    } else if (a && a.k === "assis") {
      fixe(); if (dx || dy) lever(); else if (B.SIEGES[a.i].t === "pierre" && S.tour) { a.t = (a.t || 0) + dt; if (a.t > 3.2) { S.tour = false; h.demande({ kind: "piscine", act: "repos" }); } }   // l'hôte sait si c'est déjà fait aujourd'hui
    }
    else marcher(dt, dx, dy, bloque);
    // les thermes : ce que je ressens, visible, et rien d'autre
    { const [x, y] = pied(m), e = B.eauA(x, y); S.th = B.pasThermes(S.th, dt, B.salleA(x, y), e && e.id); if (S.th.ev) { h.toast(h.L().thermes[S.th.ev]); if (S.th.ev === "tour") { son("bravo"); if (S.V.equip === "thermes") { S.tour = true; h.toast(h.L().tourPierre); } } } }
    arrosage(now, dt); fermeture(now);
    for (const p of autres()) if (p.ba && p.ba[0] === "p" && p.baS && !p.baS.fin) for (let r = dt; r > 0; r -= 1 / 120) if (B.pasPlongeon(p.baS, Math.min(r, 1 / 120), !!p.ba[5])) { BA.gerbe(F, p.baS.p.x, p.baS.y, p.baS.note.gerbe, now); son("plouf", p.baS.note.gerbe, p.baS.p.x, p.baS.y); break; }
    BA.gouttesPas(F, dt); if (S.fin && now - S.fin.t > (S.fin.k === "note" ? 5200 : 6500)) S.fin = null;
    S.sonT -= dt; if (S.sonT <= 0) { S.sonT = 0.12; const q = S.act && S.act.k === "tube" ? S.act.q.v : 0; bainsAmbiance(1, q); }
    h.position();
  }
  /* Le seau (`B.seauA`) : le même instant chez tous. Dessous, on est trempé : l'image tressaute, le visage aussi. */
  function arrosage(now) {
    if (S.V.equip !== "famille") return; const q = B.seauA(Date.now() / 1000), av = S.seauU, m = moi(), [x, y] = pied(m); S.seauU = q.u;
    if (av < B.SEAU.plein && q.u >= B.SEAU.plein && q.u - av < 2) son("bois", 1, B.SEAU.x, B.SEAU.y);
    if (av < B.SEAU.bascule + 0.4 && q.u >= B.SEAU.bascule + 0.4 && q.u - av < 2) son("seau", 1, B.SEAU.x, B.SEAU.y);
    if (av < B.SEAU.bascule + 0.95 && q.u >= B.SEAU.bascule + 0.95 && q.u - av < 2) { BA.gerbe(F, B.SEAU.x, B.SEAU.y, 1.9, now); for (let i = 0; i < 4; i++) BA.rond(F, B.SEAU.x, B.SEAU.y, 1.4 + i * 0.7, now + i * 170); }
    if (q.verse > 0.25 && q.u > B.SEAU.bascule + 0.9 && B.sousLeSeau(x, y) && now - S.douche > 5000 && !S.act) { S.douche = now; h.toast(h.L().douche[Math.floor(Math.random() * h.L().douche.length)]); }
  }
  /* « Ouverte de 7 h à 22 h » : le maître-nageur siffle, on a quelques secondes pour sortir, puis on est raccompagné. */
  function fermeture(now) {
    if (!h.ouvert || h.ouvert()) { S.ferme = 0; return; }
    if (!S.ferme) { S.ferme = now; dire("ferme"); son("sifflet", 2); h.toast(h.L().fermeture); return; }
    if (now - S.ferme > 9000 && !(S.act && ["vol", "coule", "tube", "grimpe", "course"].includes(S.act.k))) { S.ferme = now + 1e6; if (S.act) abandon(); h.quitter(); }
  }
  function marcher(dt, dx, dy, bloque) {
    const m = moi(), [x, y] = pied(m), e = B.eauA(x, y), profond = e && (e.id === "bassin" || e.id === "fosse"), court = h.court(dt, bloque), bouge = !!(dx || dy); let v = C.PLAYER_SPEED * (court ? C.RUN_SPEED_MULT : 1);
    if (e) v = C.PLAYER_SPEED * (profond ? (court ? 0.74 : 0.55) : court ? 0.58 : 0.44);
    if (e && !S.nu) { maillot(); dire("maillot"); son("sifflet", 1, B.CHAISE.x, B.CHAISE.y); h.toast(h.L().pret); }
    if (bouge) {
      const n = Math.hypot(dx, dy); dx /= n; dy /= n;
      // dans l'eau, on glisse : la vitesse s'installe et retombe
      if (e) { m.vx = (m.vx || 0) + (dx * v - (m.vx || 0)) * Math.min(1, dt * 5); m.vy = (m.vy || 0) + (dy * v - (m.vy || 0)) * Math.min(1, dt * 5); } else { m.vx = dx * v; m.vy = dy * v; }
      if (dx < -0.01) m.dir = 2; else if (dx > 0.01) m.dir = 3; else m.dir = dy < 0 ? 1 : 0;
    } else if (e && Math.hypot(m.vx || 0, m.vy || 0) > 0.25) { const f = Math.exp(-dt * 3.2); m.vx *= f; m.vy *= f; } else { m.vx = m.vy = 0; }
    const V = S.V, coince = B.plein(x, y, V), nx = m.x + m.vx * dt, ny = m.y + m.vy * dt; if (coince || !B.plein(nx + CX, y, V)) m.x = nx; else m.vx = 0; if (coince || !B.plein(m.x + CX, ny + FY, V)) m.y = ny; else m.vy = 0;
    m.moving = bouge || Math.hypot(m.vx, m.vy) > 0.25; m.animT = m.moving ? (m.animT || 0) + dt * (e ? 5 : court ? 13 : 9) : 0;
    // on ne court pas au bord du bassin
    // 2026-12-24 — une remarque par demi-minute : l'attente vivait dans le même compteur, remis à zéro au premier pas marché, et il sifflait à chaque reprise
    S.course = court && bouge && !e && y < B.CLOISON.y ? S.course + dt : 0; if (S.course > 0.9 && performance.now() - S.siffle > 30000) { S.siffle = performance.now(); dire("court"); son("sifflet", 2, B.CHAISE.x, B.CHAISE.y); }
  }
  function finCourse(a) {
    const m = moi(), c = a.c, v = Math.round(c.fin * 100) / 100, r = lireN("arcardi_bains_course", null), mieux = r == null || v < r; if (mieux) { garder("arcardi_bains_course", v); garder("arcardi_bains_fantome", a.trace); son("bravo"); }
    S.act = null; m.moving = false; m.vx = 0.5; S.fin = { k: "course", t: performance.now(), v, rec: r, juste: c.justes, coups: c.coups, duel: a.duel }; son("sifflet"); h.demande({ kind: "bains", act: "note", e: "course", v, nage: { g: m.gender, o: m.outfit | 0, d: a.trace.map((q) => Math.round(q * 10)) } }); h.poste();   // la nage part avec le temps : si c'est le record, il nagera à côté des autres
  }
  /* Un résultat annoncé par l'hôte (le mien ou celui d'un autre). */
  function resultat(r) { if (moi().zone !== "bains" || !r) return; if (r.id !== moi().id) { h.toast(h.L().autre(r.n, r.e, r.e === "plongeon" ? r.v.toFixed(1) : B.chrono(r.v))); S.autres = { ...r, t: performance.now() }; } if (r.rang === 1) son("bravo"); }

  /* ── CE QUI SE DÉDUIT D'UN CORPS QUI BOUGE : l'entrée dans l'eau, le sillage, les mains, les pas mouillés ── */
  function suivre(id, x, y, dir, bouge, dt, now) {
    let q = mem.get(id); if (!q) { q = { x, y, eau: null, t: -1e9, cap: 0, ph: 0, sec: 99, pas: 0, main: 0, vu: now }; const e0 = B.eauA(x, y); q.eau = e0 && e0.id; mem.set(id, q); }
    const e = B.eauA(x, y), id2 = e ? e.id : null, vx = x - q.x, vy = y - q.y, d = Math.hypot(vx, vy); q.vu = now;
    if (id2 !== q.eau && d < 2) { q.t = now; q.entre = !!id2 && !q.eau; if (q.entre) { const k = id2 === "bassin" || id2 === "fosse" ? 0.75 : 0.4; BA.gerbe(F, x, y, k, now); son("plouf", k, x, y); } else if (!id2) { BA.rond(F, q.x, q.y, 1, now); q.sec = 0; } }
    q.eau = id2; if (d > 0.002) { const c = Math.atan2(vy, vx); let dc = c - q.cap; dc -= Math.round(dc / (Math.PI * 2)) * Math.PI * 2; q.cap += dc * Math.min(1, dt * 9); }
    if (id2) { if (bouge) { q.ph += dt * (1.3 + Math.min(1.3, d / Math.max(dt, 0.001) * 0.32)); if (Math.floor(q.ph) !== q.main) { q.main = Math.floor(q.ph); BA.rond(F, x + Math.cos(q.cap) * 0.8, y + Math.sin(q.cap) * 0.8, 0.35, now); if (id2 !== "lagon") son("main", 0.8, x, y); } if (Math.random() < dt * 9) BA.ecume(F, x - Math.cos(q.cap) * 0.9, y - Math.sin(q.cap) * 0.7, 0.8, now); } else if (Math.random() < dt * 0.7) BA.rond(F, x, y, 0.8, now); }
    else { q.sec += dt; q.pas += d; if (q.sec < 11 && q.pas > 0.42) { q.pas = 0; q.cote = !q.cote; const a = q.cote ? 0.09 : -0.09; BA.trace(F, x + (dir < 2 ? a : 0), y + (dir < 2 ? 0 : a), dir, now); } }
    q.x = x; q.y = y; return q;
  }
  const feuille = (p, l, expr) => { const sp = h.sprites(), f = h.fin() && sp.getCharHD ? sp.getCharHD(p.gender, p.outfit, l, false, expr || "neutre", null) : null; return f ? { f, k: f.__hdK || 1 } : { f: sp.getChar(p.gender, p.outfit, false, false, false, false, false, false, l), k: 1 }; };
  const imMarche = (Fe, p) => (!p.moving ? 0 : Fe.k === 2 ? 1 + Math.floor(((p.animT || 0) % 4) * 2) : Math.floor((p.animT || 0) % 4));

  /* Un corps, où qu'il soit. `o` : { l (look), ba, soi } */
  function corps(p, o, dt, now) {
    const [x, y] = pied(p), ba = o.ba, k = ba ? ba[0] : null; if (k === "t") { p.tube = true; return null; }
    /* ⚠️ L'ARRIVÉE D'UN AUTRE : son `s` (« sous l'eau ») peut arriver avant que le vol rejoué ici ait touché l'eau. La gerbe est alors donnée par ce
       message, et le vol s'arrête : sinon il restait en suspens, et se posait au premier instant du plongeon SUIVANT. */
    if (!o.soi && k !== "p" && p.baS) { if (k === "s" && !p.baS.fin) { const n = B.notePlongeon(p.baS); BA.gerbe(F, x, y, n.gerbe, now); son("plouf", n.gerbe, x, y); } p.baS = null; }
    if (!o.soi && p.tube) { if (k === "s") { BA.gerbe(F, x, y, 1.5, now); son("plouf", 1.5, x, y); } p.tube = false; }
    // en l'air (la planche, le vol, l'escalier du toboggan, le saut du plot), on n'éclabousse rien : la gerbe est celle de l'arrivée
    const haut = k === "h" || k === "p" || k === "g" || k === "s" || k === "d" || !!(o.c && o.c.t < 0.95); if (haut) { const z = mem.get(p.id); if (z) { z.x = x; z.y = y; z.eau = "bassin"; z.vu = now; z.entre = false; } }
    const q = haut && mem.get(p.id) ? mem.get(p.id) : suivre(p.id, x, y, p.dir, p.moving, dt, now), eau = B.eauA(x, y);
    const nom = (yy) => { if (o.nom !== false) h.nom(p, o.soi, x * T, yy); }, F1 = () => feuille(p, o.l, (eau && eau.id === "froid") || (o.soi && now - S.douche < 1600) ? "surprise" : k === "a" && eau ? "joie" : null);
    if (k !== "a" && q.podium) q.podium = 0;
    if (k === "a" && B.SIEGES[ba[1]] && B.SIEGES[ba[1]].t === "podium") { const s = B.SIEGES[ba[1]]; if (!q.podium) { q.podium = now; BA.confettis(F, s.x, 6.96, s.z, now); }
      const saute = Math.abs(Math.sin((now - q.podium) / 190)) * 4 * Math.max(0, 1 - (now - q.podium) / 1500); return { y: 6.97, fn: () => { ctx.save(); ctx.translate(0, -s.z * T - saute); h.perso(p, o.soi); ctx.restore(); } }; }
    if (k === "a" && B.SIEGES[ba[1]] && B.SIEGES[ba[1]].t === "pierre") { const s = B.SIEGES[ba[1]]; return { y: 31.14, fn: () => { BA.couche(ctx, F1(), s.x, s.y, true); nom(s.y * T - 12); } }; }
    if (k === "a") { const s = B.SIEGES[ba[1]]; if (s) return { y: s.t === "transat" ? s.y + 1.0 : s.y + 0.05, fn: () => { if (s.t === "eau") BA.dansEau(ctx, F1(), s.x, s.y, s.dir, 0, 10, now); else if (s.t === "transat") BA.couche(ctx, F1(), s.x, s.y); else h.assis(p, o.l, s.x * T - 8, (s.y - s.z) * T - 15, s.dir); nom(s.t === "banc" ? (s.y - s.z) * T - 28 : s.y * T - (s.t === "eau" ? 25 : 14)); } }; }
    if (k === "h") { const pl = B.PLONGEOIRS[ba[1]]; q.haut = Math.min(1, (q.haut || 0) + dt / (0.45 + pl.z * 0.22)); const z = o.soi ? (S.act && S.act.k === "monte" ? ease(S.act.t) : 1) * pl.z : ease(q.haut) * pl.z; return { y: 8.6 + (y > 9 ? 3 : 0), fn: () => { ctx.save(); ctx.translate(0, -z * T); h.perso(p, o.soi); ctx.restore(); } }; }
    q.haut = 0;
    if (k === "g") { const u = Math.min(1, Math.max(0, (x - B.TOBO.x + 1) / (B.TOBO.haut[0] - B.TOBO.x + 1))); return { y: 25.1, fn: () => { ctx.save(); ctx.translate(0, -u * B.TOBO.z * T); h.perso(p, o.soi); ctx.restore(); } }; }
    if (k === "p") { const s = o.vol; if (s) return { y: 40, fn: () => { BA.ombreEau(ctx, s.p.x, s.y, s.z); BA.plongeur(ctx, F1(), s.p.x, s.y, s.z, s.a, s.tenu); } }; }
    if (k === "s") return { y: y - 0.3, fn: () => BA.sousEau(ctx, F1(), x, y, Math.min(1, (S.act && o.soi ? S.act.t / S.act.d : 0.6)), Math.PI / 2) };
    if (o.c) { const c = o.c, pl = B.PLOTS[c.ligne]; if (c.t < 0) return { y, fn: () => { ctx.save(); ctx.translate(0, -pl.z * T); h.perso(p, o.soi); ctx.restore(); } };
      if (c.t < 0.44) { const u = c.t / 0.44; return { y: y + 0.5, fn: () => { BA.ombreEau(ctx, pl.x + 2.3 * u, pl.y, 0.5); BA.plongeur(ctx, F1(), pl.x + 2.3 * u, pl.y + 0.4, 0.45 + 1.5 * u - 2.1 * u * u, 0.14 + 0.15 * u, false); } }; }
      if (c.t < 0.95) return { y, fn: () => BA.sousEau(ctx, F1(), x, y, (c.t - 0.44) / 0.5, 0) };
      return { y, fn: () => { BA.nageur(ctx, F1(), x, y, c.longueur ? Math.PI : 0, c.phase, now); nom(y * T - 16); } }; }
    if (k === "d") return { y, fn: () => { ctx.save(); ctx.translate(0, -0.45 * T); h.perso(p, o.soi); ctx.restore(); } };
    if (eau) {
      const ent = (now - q.t) / 300; if (q.entre && ent < 1 && k !== "c") return { y, fn: () => { ctx.save(); ctx.translate(0, -Math.sin(ent * Math.PI) * 7); ctx.globalAlpha = 1; h.perso(p, o.soi); ctx.restore(); } };
      const profond = eau.id === "bassin" || eau.id === "fosse", sink = { bassin: 13, fosse: 14, lagon: 9.5, froid: 13, jacuzzi: 10 }[eau.id];
      if (profond && (p.moving || k === "c")) return { y, fn: () => { BA.nageur(ctx, F1(), x, y, q.cap, q.ph, now); nom(y * T - 16); } };
      return { y, fn: () => { const Fe = F1(); if (o.bouee) BA.bouee(ctx, x, y, now, false); BA.dansEau(ctx, Fe, x, y, p.dir, profond ? 0 : imMarche(Fe, p), sink, now, { bouee: o.bouee }); if (o.bouee) BA.bouee(ctx, x, y, now, true); nom(y * T - 24 + sink - 6); } };
    }
    return { y, fn: () => h.perso(p, o.soi) };
  }

  /* ── L'IMAGE ── */
  function camera(zm, dt) {
    const m = moi(), [x, y] = pied(m), vw = canvas.width / zm, vh = canvas.height / zm, a = S.act; let z = 0; if (a) z = a.k === "vol" ? a.s.z : a.k === "haut" ? a.p.z : a.k === "monte" ? a.p.z * ease(a.t) : a.k === "grimpe" ? B.TOBO.z * a.t : 0;
    const bx = x * T + (a && a.k === "course" ? (m.dir === 2 ? -1 : 1) * 2.2 * T : 0), by = (y - z * 0.55) * T - 8; if (!S.cam) S.cam = [bx, by]; const f = Math.min(1, dt * 9); S.cam[0] += (bx - S.cam[0]) * f; S.cam[1] += (by - S.cam[1]) * f;
    const borne = (c, v, L) => (L <= v ? (L - v) / 2 : Math.max(0, Math.min(L - v, c - v / 2))); return { x: borne(S.cam[0], vw, B.W * T), y: borne(S.cam[1], vh, B.H * T + 96 / zm), vw, vh };
  }
  function frame(now, dt) {
    dt = Math.min(dt, 0.05); const m = moi(), zm = h.zoom(), a = S.act, amb = h.ambiance(), nk = amb.nuit, L = h.L(), monLook = look(h.look(m.id));
    if (a && a.k === "tube") { BA.dansTube(ctx, canvas.width, canvas.height, a.q, now, nk, { ...feuille(m, monLook), g: m.gender }, B.lookMaillot(monLook), amb); voile(dt, true); h.invite(null); return; }
    const V = relit(), cam = camera(zm, dt), ok = BA.charger(zm, nk, V); if (now - S.douche < 420) { const k = 1 - (now - S.douche) / 420; cam.x += Math.sin(now / 17) * 2.2 * k; cam.y += Math.sin(now / 13) * 2.8 * k; } BA.preparerEau(S.voile > 0.5 ? 3 : 1);
    const monde = () => { ctx.setTransform(zm, 0, 0, zm, -Math.round(cam.x * zm), -Math.round(cam.y * zm)); ctx.imageSmoothingEnabled = false; }; monde(); ctx.fillStyle = "#0b2229"; ctx.fillRect(cam.x - T, cam.y - T, cam.vw + 2 * T, cam.vh + 2 * T);
    const vue = { x0: cam.x / T, y0: cam.y / T, x1: (cam.x + cam.vw) / T, y1: (cam.y + cam.vh) / T }, visible = (c) => c.x < vue.x1 && c.x + c.w > vue.x0 && c.y < vue.y1 && c.y + c.h > vue.y0;
    for (const n of ["fond0", "fond1", "fond2", "fond3"]) if (visible(CADRES[n])) BA.piece(ctx, n, zm, nk);
    if (vue.y0 < 5) { BA.mur(ctx, now, amb.min, nk, amb); BA.tableau(ctx, h.records(), L, m.id); }
    BA.lueur(ctx, now, nk); BA.eau(ctx, now, vue, nk, amb.soleil); BA.ombresPieces(ctx, V); BA.effetsBas(ctx, F, now);
    const D = []; for (const [n, c] of Object.entries(CADRES)) if (c.tri != null && visible(c) && BA.estLa(n, V) && !n.startsWith("seau")) D.push({ y: c.tri, fn: () => BA.piece(ctx, n, zm, nk) });
    if (V.equip === "famille" && vue.x1 > 37 && vue.x0 < 43 && vue.y1 > 23) { const q = B.seauA(Date.now() / 1000); D.push({ y: 29.1, fn: () => BA.seau(ctx, q, zm, nk, now) }); if (q.verse > 0) D.push({ y: 30.6, fn: () => BA.nappe(ctx, q, now, nk) }); }
    if (V.equip === "thermes" && !V.thermes && vue.x0 < 16 && vue.y1 > 28) D.push({ y: 31.12, fn: () => BA.braises(ctx, now, nk) });
    const s = Date.now() / 1000, pousser = (d) => d && D.push(d), poupee = (q, r, l) => ({ id: "bains:" + q.id, gender: q.g, outfit: q.o, x: r.x - CX, y: r.y - FY, dir: r.dir, moving: !!(r.moving || r.nage), animT: s * 9, look: l });
    const pris = new Set(autres().filter((p) => p.ba && (p.ba[0] === "c" || p.ba[0] === "d")).map((p) => Math.round((p.y + FY - B.PLOTS[0].y) / (B.PLOTS[1].y - B.PLOTS[0].y)))); if (a && a.k === "course") pris.add(a.c.ligne);
    for (const q of B.habituesA(amb.min, V)) { let r = B.habitueA(q, s);
      if (q.act === "nage") { let l = q.ligne; for (const d of [0, 1, -1, 2, -2, 3, -3, 4, -4, 5, -5]) { const k = q.ligne + d; if (k >= 0 && k < B.LIGNES && !pris.has(k)) { l = k; break; } } pris.add(l); const v = B.PLOTS[l].y - B.PLOTS[q.ligne].y, e = S.ecart[q.id] || 0; S.ecart[q.id] = Math.abs(v - e) < 0.01 ? v : e + (v - e) * Math.min(1, dt * 1.6); r = { ...r, y: r.y + S.ecart[q.id] }; }
      const l = B.avecMaillot("", q.m), p = poupee(q, r, l); pousser(corps(p, { l, ba: r.siege != null ? ["a", r.siege] : null, soi: false, bouee: r.bouee, nom: false }, dt, now)); }
    { const [q, g] = B.PERSONNEL, p = poupee(q, q, ""); pousser({ y: q.y, fn: () => h.perso(p, false) }); const l = "!1", pg = poupee(g, g, l); pousser({ y: g.y + 0.06, fn: () => h.assis(pg, l, g.x * T - 8, (g.y - g.z) * T - 15, 0) }); }
    for (const p of autres()) { h.avance(p, dt); const v = p.ba && p.ba[0] === "p" ? (p.baS && p.baS.src === p.ba ? p.baS : recu(p)) : null; pousser(corps(p, { l: p.look || "", ba: p.ba, vol: v }, dt, now)); }
    // 2026-12-24 — le record de la ville nage à côté de vous (l'équipement « nager pour de vrai »), deux couloirs plus loin, son nom sur lui
    { const f = V.equip === "sport" && a && a.k === "course" && a.c.t > 0.5 && (h.records() || {}).fant; if (f && String(f.id) !== String(m.id)) { const i = a.c.t / 0.5, j = Math.floor(i), d0 = f.d[j], d1 = f.d[j + 1] == null ? d0 : f.d[j + 1]; if (d0 != null) { const g = B.posCourse({ ligne: a.c.ligne > 2 ? a.c.ligne - 2 : a.c.ligne + 2, d: (d0 + (d1 - d0) * (i - j)) / 10 }), pf = { id: "bains:record", name: L.recordDe((h.records().course[0] || {}).n || "?"), gender: f.g, outfit: f.o }; D.push({ y: g.y, fn: () => { ctx.globalAlpha = 0.5; BA.nageur(ctx, feuille(pf, B.avecMaillot("", 3)), g.x, g.y, g.dir === 2 ? Math.PI : 0, a.c.t * 1.25, now); ctx.globalAlpha = 1; h.nom(pf, false, g.x * T, g.y * T - 16); } }); } } }
    // mon record nage dans le couloir d'à côté
    if (a && a.k === "course" && a.fant && a.c.t > 0.5) { const i = a.c.t / 0.5, j = Math.floor(i), f = a.fant, d = f[j] == null ? null : f[j] + ((f[j + 1] == null ? f[j] : f[j + 1]) - f[j]) * (i - j); if (d != null) { const g = B.posCourse({ ligne: a.c.ligne ? a.c.ligne - 1 : 1, d }); D.push({ y: g.y, fn: () => { ctx.globalAlpha = 0.38; BA.nageur(ctx, feuille(m, monLook), g.x, g.y, g.dir === 2 ? Math.PI : 0, a.c.t * 1.2, now); ctx.globalAlpha = 1; } }); } }
    const pm = { ...m, look: monLook }; pousser(corps(pm, { l: monLook, ba: pub(), soi: true, c: a && a.k === "course" ? a.c : null, vol: a && a.k === "vol" ? a.s : null }, dt, now));
    D.sort((p, q) => p.y - q.y); h.noms.ouvrir(); for (const d of D) { try { d.fn(); } catch (e) { console.error("[BAINS] dessin ignoré", e); } }
    BA.effetsHaut(ctx, F); if (V.equip === "thermes" && !V.thermes && vue.x0 < 16 && vue.y1 > 28) BA.vapeur(ctx, now, 9.4, 29.2, 14.9, 30.2, 0.55, nk); if (vue.y0 < 22) BA.rais(ctx, now, vue, amb.soleil * (1 - nk));
    if (!V.thermes && vue.x0 < 16 && vue.y1 > 23) { BA.vapeur(ctx, now, B.HAMMAM.x + 0.3, B.HAMMAM.y + 0.4, B.HAMMAM.x + B.HAMMAM.w - 0.3, B.HAMMAM.y + B.HAMMAM.h, 1.5, nk); BA.vapeur(ctx, now, B.SAUNA.x + 3, B.SAUNA.y, B.SAUNA.x + 5, B.SAUNA.y + 1.2, 0.5, nk); } if (vue.x1 > 32 && vue.y1 > 24) BA.vapeur(ctx, now, 32.8, 24.6, 35.8, 26.6, 0.8, nk);
    h.noms.fermer(); monde();
    if (a && a.k === "course" && a.c.t > 0.95) { const [x, y] = pied(m); BA.rythme(ctx, x, y, m.dir, a.c, now); }
    const ecrit = (d) => Math.ceil((now - d.t) / 22);   // la bulle s'écrit lettre après lettre
    if (S.guet && now - S.guet.t < 3800) h.bulle(S.guet.txt, (B.CHAISE.x + 0.6) * T, (B.CHAISE.y - 1.9) * T, ecrit(S.guet)); if (S.caisse && now - S.caisse.t < 5600) h.bulle(S.caisse.txt, 19.9 * T, 24.2 * T, ecrit(S.caisse));
    // la chaleur aux joues, le froid qui saisit : un voile léger au bord de l'image
    { const t = S.th || { chaud: 0, froid: 0 }, bord = (c, k) => { if (k < 0.02) return; const g = ctx.createRadialGradient(canvas.width / 2, canvas.height / 2, Math.min(canvas.width, canvas.height) * 0.35, canvas.width / 2, canvas.height / 2, Math.hypot(canvas.width, canvas.height) * 0.55); g.addColorStop(0, `rgba(${c},0)`); g.addColorStop(1, `rgba(${c},${k.toFixed(3)})`); ctx.fillStyle = g; ctx.fillRect(0, 0, canvas.width, canvas.height); }; ctx.setTransform(1, 0, 0, 1, 0, 0); bord("6,14,20", 0.20 + 0.10 * nk); bord("255,120,60", t.chaud * 0.22); bord("150,220,255", Math.max(t.froid * 0.45, 0.75 * Math.max(0, 1 - (now - S.douche) / 900))); }
    if (ok) voile(dt, true); else voile(dt, false);
    const q = pres(); h.invite(q ? q.k : null); for (const [k, v] of mem) if (now - v.vu > 4000) mem.delete(k);
  }
  function voile(dt, ouvre) { S.voile = Math.max(0, Math.min(1, S.voile + (ouvre ? -dt * 2.6 : dt * 4))); if (S.voile <= 0) S.blanc = false; if (S.voile > 0) { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = S.voile; ctx.fillStyle = S.blanc ? "#f0fffd" : "#0b2229"; ctx.fillRect(0, 0, canvas.width, canvas.height); ctx.globalAlpha = 1; } }
  /* Le plongeon d'un autre : reconstruit à la réception, puis avancé ici. */
  function recu(p) { const b = p.ba, s = B.departPlongeon(B.PLONGEOIRS[b[1]] || B.PLONGEOIRS[0]), avant = p.baS; s.z = +b[2] || 0; s.vz = +b[3] || 0; s.a = +b[4] || 0; s.tenu = !!b[5]; s.t = 0.2; s.y = avant && !avant.fin ? avant.y : s.p.bout; s.src = b; p.baS = s; return s; }

  /* ── L'ÉCRAN ── */
  function vm() {
    const m = moi(); if (!m || m.zone !== "bains") return null; const a = S.act, now = performance.now(), o = { act: a ? a.k : null, choix: S.choix, maillot: S.maillot, fin: S.fin ? { ...S.fin, age: now - S.fin.t } : null, th: S.th && !a ? { ...S.th.fait } : null, salle: B.salleA(...pied(m)), clos: S.V.thermes };
    if (a && a.k === "course") Object.assign(o, { t: a.c.t, d: Math.min(100, a.c.d / (2 * B.COURSE.longueur) * 100), force: a.c.k, note: a.c.t - a.c.noteT < 0.7 ? a.c.note : null, vire: a.c.longueur === 0 && B.COURSE.longueur - a.c.d < B.COURSE.virage && !a.c.virage, rec: lireN("arcardi_bains_course", null), duel: (a.duel || []).map((id) => { const p = h.players().get(id); return p ? { n: p.name, x: p.x } : null; }).filter(Boolean) });
    if (a && a.k === "tube") Object.assign(o, { t: a.q.t, v: a.q.v * 3.6, s: a.q.s / B.TUBE.long, penche: a.q.a, vire: B.courbe(a.q.s + 3.5), juste: a.q.juste < 0.3, rec: lireN("arcardi_bains_tube", null) });
    if (a && (a.k === "haut" || a.k === "monte" || a.k === "vol")) Object.assign(o, { h: a.k === "vol" ? a.s.p.nom : a.p.nom, tours: a.k === "vol" ? a.s.a : 0 }); return o;
  }
  function act(k, v) { if (k === "bas") appui(true); else if (k === "haut") appui(false); else if (k === "pencher") S.tx = v; else if (k === "maillot") { S.maillot = v | 0; S.nu = true; garder("arcardi_maillot", S.maillot); h.poste(); } else if (k === "fermer") { S.choix = false; S.fin = null; } else if (k === "quitter") abandon(); }
  return { entrer, sortir, update, frame, touche, E, pub, cle, look, top, resultat, vm, act, S, F, occupe: () => !!(S.act && S.act.k !== "assis") || S.choix };
}
