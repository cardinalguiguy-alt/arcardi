/* =============================================================================
   garfieldJeu.js — LA MAISON GARFIELD, DEDANS : LE JEU (2026-12-30)
   -----------------------------------------------------------------------------
   Même contrat que la mairie et le salon (`h`) : le jeu prête son dessin et son réseau, le module ne sait rien de son état. Le plan : `garfield.js` ; le dessin : `garfieldArt.js` ; les sons : `sonGarfield.js`. Le catalogue d'avant (`boutiqueOpen`, FermeGame.js) est resté : c'est le livre du comptoir.
   L'ESSAYAGE. Devant un article, E : Leo va à sa machine, tourne le volant, et l'article arrive de l'atelier par la tringle, au-dessus du grand miroir. Il se trompe une fois sur trois : la mauvaise tenue repart vers la vitrine, Carla le rembarre, la bonne arrive.
   Une tenue, une couleur : il l'accroche au rideau, on passe derrière, on ressort habillé et l'on monte sur l'estrade. Un chapeau, une écharpe : il l'apporte au bord de l'estrade. Trois glaces, et l'on garde ou l'on rend.
   ⚠️ CE QU'ON ESSAIE EST PRÊTÉ (`S.pret`) : rien n'est payé, rien n'est écrit. Garder part par les `req` d'avant (`wardrobeBuy`, `wardrobeWear`) : l'hôte vérifie, débite, écrit. On sort sans payer : c'est rendu.
   RÉSEAU : rien de neuf ne voyage. La tenue prêtée est dans la chaîne `look` qui part déjà (`look()` ci-dessous) ; la commande et la pose tiennent dans le `ne` du message de position : ["e", article, faux article ou −1, phase], ["r"] derrière le rideau, ["m"] sur l'estrade, ["a", place] au canapé. Chacun rejoue chez lui la tringle et Leo.
   Le banc : `tools/verify-garfield.mjs`.
   ========================================================================== */
import * as M from "./garfield";
import * as A from "./garfieldArt";
import { longueur, sur } from "./chemins";
import { garfieldSon } from "./sonGarfield";
import { nefSon } from "./sonNef";
import { peindreAttente } from "./attente";
const T = 16, clamp = (v, a, b) => (v < a ? a : v > b ? b : v), doux = (u) => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); };
const VITESSE = 4.2, COURSE = 5.8, GENS_V = 3.0;
const dirDe = (dx, dy) => (Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 3 : 2) : dy > 0 ? 0 : 1);
/* LES PHASES d'une commande : Leo y va (0), l'article roule (1), c'était le mauvais (2), le bon roule (3), il descend (4), Leo le porte (5), il attend (6). */
export const PH = { va: 0, roule: 1, faux: 2, encore: 3, descend: 4, porte: 5, pret: 6 };
export const TRINGLE_V = 4.6, DUREE_FAUX = 2.6, DUREE_DESCEND = 1.0, HABILLER = 2.9;
export const parCabine = (slot) => slot === "outfit" || slot === "tint";
/* Où en est le crochet, `t` secondes après le départ de l'atelier : il démarre et s'arrête doucement. */
export const rouleS = (t) => { const S = M.S_ARRET, d = S / TRINGLE_V + 0.8, u = clamp(t / d, 0, 1); return S * (u * 0.55 + doux(u) * 0.45); }, dureeRoule = M.S_ARRET / TRINGLE_V + 0.8;
/* Le mauvais article : le tutu de préférence (Leo a un faible), sinon un autre du même rayon. */
export function fauxPour(n, hasard) { const e = M.ETALAGE[n], tutu = M.ETALAGE.findIndex((q) => q.slot === "outfit" && q.idx === 5); if (e.slot === "outfit" && n !== tutu && hasard < 0.6) return tutu; const Q = M.ETALAGE.map((q, i) => i).filter((i) => i !== n && M.ETALAGE[i].slot === e.slot); return Q[Math.floor(hasard * 997) % Q.length]; }
export function creerGarfield(h) {
  const { C, ctx, canvas } = h, CX = C.footX(0), FY = C.footY(0), L = () => h.L(), son = (n, k = 1, l = 1) => garfieldSon(n, k, l);
  const S = { act: null, cmd: null, pret: {}, cam: null, voile: 1, dit: {}, zv: 0, zoomD: 0, attT: null, attU: 0, attend: 0, leo: null, carla: null, gens: {}, autres: {}, partis: [], vol: 0, rid: 0, mot: 0, caresse: 0, habil: null, banter: 0, vendu: null, juge: null, eclat: 0 };
  if (h.avant) Object.assign(S, h.avant.S);
  const moi = () => h.me(), pied = (p) => [p.x + CX, p.y + FY], place = (x, y) => { const m = moi(); m.x = x - CX; m.y = y - FY; }, autres = () => [...h.players().values()].filter((p) => p.zone === "garfield" && !p.sleeping), ma = (p) => (Array.isArray(p.ne) ? p.ne : null);
  const dit = (id, txt) => { if (txt) S.dit[id] = { t: performance.now(), txt: txt.replace(/ ([!?:;»])/g, "\u00a0$1") }; }, un = (l) => l[(S.mot++) % l.length], dure = (q) => 2400 + q.txt.length * 52, actif = (k) => !h.ajout || h.ajout(k) !== false;
  const art = (n) => { const e = M.ETALAGE[n]; return { ...e, ...C.wardrobeCatalog(e.slot)[e.idx - 1] }; }, carlaLa = () => h.carla(), garde = () => h.garde() || {}, aMoi = (slot, idx) => ((garde().owned || {})[slot] || []).includes(idx);
  const loin = (x, y, d = 15) => { const [mx, my] = pied(moi()); return clamp(1.12 - Math.hypot(mx - x, my - y) / d, 0.12, 1); };
  /* Ce que je porte ici : ma garde-robe, et par-dessus ce qu'on me prête. */
  const look = (base) => { if (!Object.keys(S.pret).length) return base; const w = garde(); return C.playerLook({ worn: { ...(w.worn || {}), ...S.pret }, skin: w.skin, hair: w.hair }); };
  const clients = () => { if (!actif("garfieldVie")) return []; const m = h.ambiance().min; return M.CLIENTS.filter((v) => m >= v[4] && m < v[5]); };

  /* ── ENTRER, SORTIR ── */
  function entrer() {
    const m = moi(), now = performance.now(); Object.assign(S, { act: null, cmd: null, pret: {}, cam: null, voile: 1, dit: {}, zv: 0, attT: null, attend: 0, leo: { ...M.CAISSE, dir: 2, animT: 0 }, carla: { ...M.CARLA.pied, u: 1, dir: 0, animT: 0 }, gens: {}, autres: {}, partis: [], rid: 0, habil: null, vendu: null, juge: null, entre: now, banter: 0, sortie: null, pratique: null, repos: now + 8000, wv: null });
    m.zone = "garfield"; m.sitOn = null; m.seat = 0; place(M.ARRIVEE.x, M.ARRIVEE.y); m.dir = 1; m.moving = false; m.vx = m.vy = 0; son("clochette");
    setTimeout(() => { if (moi().zone !== "garfield") return; if (carlaLa()) { dit("carla", un(L().accueilCarla)); setTimeout(() => { if (moi().zone === "garfield") dit("leo", un(L().echoLeo)); }, 2700); } else dit("leo", un(L().accueilLeo)(moi().name || "")); }, 1300);
  }
  function sortir() { const l = impayes().length; S.sortie = null; S.pratique = null; S.act = S.cmd = S.habil = null; S.pret = {}; S.dit = {}; S.dev = null; son("clochette", 1, 0.7); if (l) h.toast(L().rendu(l)); }

  /* ── COMMANDER ── */
  function commander(n, o = {}) {
    const c = S.cmd; if (c && c.ph > PH.va && c.ph < PH.pret) { dit("leo", un(L().mains)); return false; }
    const r = Math.random(), faux = o.faux !== undefined ? o.faux : actif("garfieldFaux") && r < (carlaLa() ? 0.38 : 0.26) ? fauxPour(n, Math.random()) : -1;      // tiré UNE fois, par commande
    cede(); S.cmd = { moi: true, id: moi().id, n, faux, ph: PH.va, t: 0 }; dit("leo", un(L().commande)); h.poste(); return true;
  }
  const passe = (c, ph) => { c.ph = ph; c.t = 0; if (c.moi) h.poste(); };
  /* Les commandes en cours : la mienne, et celles que le réseau raconte. Leo n'a que deux bras : la première qui roule, sinon le plus petit numéro. */
  function commandes(dt) {
    const vus = {}, R = S.cmd ? [S.cmd] : []; if (S.pratique && S.pratique.c) R.push(S.pratique.c); for (const p of autres()) { const b = ma(p); if (!b || b[0] !== "e" || !M.ETALAGE[b[1]]) continue; const a = S.autres[p.id], q = a && a.n === b[1] ? a : { id: p.id, n: b[1], ph: -1, t: 0 }; q.faux = b[2]; if (q.ph !== b[3]) { if (b[3] === PH.encore && q.ph === PH.faux) S.partis.push({ n: q.faux, s: M.S_ARRET, t: 0 }); q.ph = b[3]; q.t = 0; } vus[p.id] = q; R.push(q); } S.autres = vus; void dt; return R;
  }
  let V = [], servie = null;
  /* ── LA PRATIQUE (2026-12-30, Guillaume : « et faire travailler le magasin davantage ») ── un client commande, passe au rideau si c'est une tenue, se regarde, paie ou renonce. Chez chacun, sans un message.
     ⚠️ LE JOUEUR PASSE TOUJOURS D'ABORD : sa commande, son essai, l'estrade. Le client cède (`cede`), et le dit. */
  const occupee = () => !!S.cmd || !!(S.act && S.act.k !== "assis") || V.some((c) => !c.pnj) || autres().some((p) => { const b = ma(p); return b && (b[0] === "m" || b[0] === "r"); });
  function cede() { const q = S.pratique; if (!q) return; const c = q.c; if (c) { if (c.ph === PH.roule || c.ph === PH.encore) S.partis.push({ n: c.ph === PH.roule && c.faux >= 0 ? c.faux : c.n, s: c.s || 0, t: 0 }); else if (c.ph === PH.faux) S.partis.push({ n: c.faux, s: M.S_ARRET, t: 0 }); else if (c.ph === PH.descend) S.partis.push({ n: c.n, s: M.S_ARRET, t: 0 }); } const g = S.gens[q.id]; if (g) { g.essai = null; g.surE = false; if (g.y < 7.3 && Math.abs(g.x - M.RIDEAU.x) < 0.7) { g.y = 7.35; g.P = null; } dit(q.id, un(L().apresVous)); } S.pratique = null; S.repos = performance.now() + 9000; }
  function pratique(dt, now) {
    let q = S.pratique; if (!q) { if (!actif("garfieldPratique") || now < S.repos || occupee()) return; const Q = Object.values(S.gens).filter((g) => clients().some((v) => v[0] === g.v[0])), libres = Q.filter((g) => (g.achats || 0) < 2); if (!libres.length) return; const g = un(libres), E_ = M.ETALAGE.map((e, i) => i).filter((i) => M.ETALAGE[i].slot !== "tint" && (g.mis || {})[M.ETALAGE[i].slot] !== M.ETALAGE[i].idx); const n = un(E_), e = M.ETALAGE[n]; S.pratique = { id: g.v[0], n, e: "regarde", t: 0, x: e.x, y: e.y }; return; }
    const g = S.gens[q.id], e = art(q.n); if (!g || (occupee() && q.e !== "caisse")) return cede(); q.t += dt; const suite = (k) => { q.e = k; q.t = 0; };
    if (q.e === "regarde") { if (va(g, { x: q.x, y: q.y, dir: dirDe(e.x - q.x, e.y - q.y - 0.4) }, dt, 1.9) && q.t > 1.6) { dit(q.id, un(L().demande)(nom(q.n))); q.c = { pnj: true, id: q.id, n: q.n, faux: actif("garfieldFaux") && Math.random() < 0.2 ? fauxPour(q.n, Math.random()) : -1, ph: PH.va, t: 0 }; suite("attend"); } }
    else if (q.e === "attend") { va(g, parCabine(e.slot) ? { x: 5.6, y: 8.75, dir: 1 } : { x: 12.9, y: 9.4, dir: 2 }, dt, 1.9); if (q.c.ph === PH.pret) { if (parCabine(e.slot)) { q.c = null; suite("rideau"); son("rideau", 1, 0.5); } else { q.c = null; g.essai = { [e.slot]: e.idx }; son("tissu", 1, 0.5); suite("monte"); } } }
    else if (q.e === "rideau") { const pas = (s) => { g.x = M.RIDEAU.x; g.y += s * 1.9 * dt; g.dir = s < 0 ? 1 : 0; g.moving = true; g.animT = (g.animT || 0) + dt * 8; }; q.ouvre = !q.dedans; if (q.sort) { pas(1); if (g.y >= 7.35) suite("monte"); } else if (q.dedans) { g.moving = false; if (q.t > HABILLER) { q.dedans = false; q.sort = true; g.essai = { [e.slot]: e.idx }; son("rideau", 1, 0.5); } } else if (q.entre || va(g, { x: M.RIDEAU.x, y: 7.35, dir: 1 }, dt, 1.9)) { q.entre = true; pas(-1); if (g.y <= 6.05) { q.dedans = true; q.t = 0; } } if (q.e !== "rideau") q.ouvre = false; }
    else if (q.e === "monte") { if (g.surE || va(g, { x: M.ESTRADE.x, y: M.ESTRADE.y + 0.02, dir: 1 }, dt, 1.9)) { if (!g.surE) { g.surE = true; q.t = 0; } const T_ = [1, 1, 2, 3, 1][Math.min(4, Math.floor(q.t / 1.5))]; if (g.dir !== T_) { g.dir = T_; son("tissu", 1, 0.25); } g.moving = false; if (!q.juge && q.t > 1.4) { q.juge = true; const K = carlaLa() ? L().verdictCarla : L().verdictLeo; dit(carlaLa() ? "carla" : "leo", K[e.id] || un(K.tint)); } if (q.t > 8) { g.surE = false; q.prend = Math.random() < 0.72; dit(q.id, un(q.prend ? L().prend : L().renonce)); if (q.prend) { g.mis = { ...(g.mis || {}), ...g.essai }; g.essai = null; suite("caisse"); } else { g.essai = null; S.partis.push({ n: q.n, s: M.S_ARRET, t: 0 }); son("roule", 1, 0.6); fini(now); } } } }
    else if (q.e === "caisse") { if (va(g, { x: M.LIVRE.x - 0.4, y: M.LIVRE.y - 1.2, dir: 3 }, dt, 2.1) && q.t > 2.2) { if (!q.paye) { q.paye = now; S.tinte = now; son("caisse", 1, 0.7); g.achats = (g.achats || 0) + 1; } if (now - q.paye > 1500) fini(now); } if (q.t > 20) fini(now); }
  }
  const fini = (now) => { S.pratique = null; S.repos = now + 9000 + Math.random() * 9000; };
  const auMiroir = { x: 11.75, y: 8.75, dir: 2 };
  function avance(c, dt) {
    const G = S.leo; c.t += dt; const e = art(c.n), mienne = !!c.moi || !!c.pnj, sienne = () => (c.moi ? S.cmd === c : !!S.pratique && S.pratique.c === c);
    if (c.ph === PH.va) { if (va(G, { ...M.LEO_MACHINE, dir: 2 }, dt, 3.9) && mienne && c.t > 0.3) { passe(c, PH.roule); son("roule"); } return; }
    if (c.ph === PH.roule || c.ph === PH.encore) { if (!va(G, { ...M.LEO_MACHINE, dir: 2 }, dt, 4.4)) return; G.geste = "tourne"; const f = c.ph === PH.roule && c.faux >= 0; c.s = rouleS(c.t); const v = (rouleS(c.t) - rouleS(c.t - dt)) * 1.55; S.vol += v; if (Math.floor(S.vol / 0.42) !== S.dent) { S.dent = Math.floor(S.vol / 0.42); son("cliquet", 0.94 + 0.12 * Math.random(), loin(6.3, 7)); if (S.dent % 4 === 0) son("roule", 1, loin(M.surTringle(c.s).x, 7)); }
      if (c.t >= dureeRoule) { if (!c.fini) { c.fini = true; son("arret", f ? 0.84 : 1, loin(6, 7)); } if (mienne) { c.fini = false; if (f) { son("faux", 1, 1); dit("leo", un(L().fauxLeo)(nom(c.faux))); setTimeout(() => { if (sienne() && moi().zone === "garfield") carlaLa() ? dit("carla", un(L().fauxCarla)) : dit("leo", un(L().fauxSeul)); }, 1150); passe(c, PH.faux); } else passe(c, PH.descend); } } return; }
    if (c.ph === PH.faux) { c.s = M.S_ARRET; G.dir = 0; if (mienne && c.t > DUREE_FAUX) { S.partis.push({ n: c.faux, s: M.S_ARRET, t: 0 }); passe(c, PH.encore); } return; }
    if (c.ph === PH.descend) { va(G, { x: 5.75, y: 7.6, dir: 1 }, dt, 3.4); if (mienne && c.t > DUREE_DESCEND) passe(c, PH.porte); return; }
    if (c.ph === PH.porte) { G.porte = c.n; const la = va(G, parCabine(e.slot) ? { x: 4.75, y: 7.45, dir: 2 } : auMiroir, dt, 3.2); if (mienne && la && c.t > 0.5) { if (c.moi) dit("leo", parCabine(e.slot) ? un(L().auRideau) : un(L().auMiroir)); passe(c, PH.pret); son("tissu"); } return; }
    if (c.ph === PH.pret && !parCabine(e.slot)) { G.porte = c.n; va(G, auMiroir, dt, 3); }
    if (c.moi && c.t > 75) { S.cmd = null; dit("leo", un(L().range)); h.poste(); }
  }
  const nom = (n) => { const e = art(n); return h.langue() === "en" ? e.nameEn : e.name; };

  /* ── LE RIDEAU ── une suite de gestes, moi comme les autres : on entre, on se change, on ressort et l'on monte sur l'estrade. */
  function passerRideau() { const c = S.cmd; if (!c || c.ph !== PH.pret) return; const [x, y] = pied(moi()); S.act = { k: "cabine", t: 0, n: c.n, P: [[x, y], [M.RIDEAU.x, 7.35], [M.RIDEAU.x, 6.05]], s: 0 }; S.cmd = null; son("rideau"); h.poste(); }
  function essayer(n) { const e = art(n); S.pret = { ...S.pret, [e.slot]: e.idx }; if ((garde().worn || {})[e.slot] === e.idx) delete S.pret[e.slot]; else if (aMoi(e.slot, e.idx)) h.req({ kind: "wardrobeWear", slot: e.slot, idx: e.idx });      /* déjà à moi : rien n'est prêté, on le porte (Guillaume, 2026-12-30 : « pas de changement sauvegardé après essai, quand on sort ») */ S.eclat = performance.now(); S.dernier = n; }
  function cabine(a, dt, dx, dy) {
    const m = moi(), marche = (v) => { a.s += v * dt; const q = sur(a.P, a.s); place(q.x, q.y); m.dir = dirDe(Math.cos(q.a), Math.sin(q.a)); m.moving = true; m.animT = (m.animT || 0) + dt * 9; return a.s >= longueur(a.P); }; m.vx = m.vy = 0;
    if (!a.e) { if (marche(3)) { a.e = 1; a.t = 0; m.moving = false; son("rideau", 1, 0.8); h.poste(); } }
    else if (a.e === 1) { a.t += dt; m.moving = false; m.animT = 0; const k = Math.floor(a.t / 0.55); if (k !== a.k_ && k > 0 && a.t < HABILLER - 0.4) { a.k_ = k; son("tissu", 1, 0.7); } if (a.t > HABILLER * 0.6 && !a.mis) { a.mis = true; essayer(a.n); h.poste(); } if (a.t > HABILLER) { a.e = 2; a.s = 0; m.dir = 0; const de = [M.RIDEAU.x, 7.5], C_ = M.chemin(de, [M.ESTRADE.x, M.ESTRADE.y]) || [de, [M.ESTRADE.x, M.ESTRADE.y]]; a.P = [[M.RIDEAU.x, 6.05], ...C_]; son("rideau"); son("voila"); } }
    else if (marche(3.1)) monter(); else if ((dx || dy) && a.s > 2) { S.act = null; h.poste(); }      // on reprend la main quand on veut
    h.position();
  }
  function monter() { const m = moi(); S.act = { k: "estrade", t: performance.now() }; place(M.ESTRADE.x, M.ESTRADE.y); m.dir = 1; m.moving = false; m.vx = m.vy = 0; m.animT = 0; S.eclat = performance.now(); if (S.dernier != null) S.juge = { n: S.dernier, t: performance.now(), dit: false }; h.poste(); }
  function descendre() { S.act = null; S.juge = null; h.poste(); }

  /* ── GARDER, RENDRE ── */
  function garder(slot) {
    const idx = S.pret[slot]; if (!idx) return; if (aMoi(slot, idx)) { h.req({ kind: "wardrobeWear", slot, idx }); S.vendu = { slot, idx, t: performance.now(), deja: true }; return; }
    const prix = C.wardrobeCatalog(slot)[idx - 1].price | 0; if (h.or() < prix) { dit(carlaLa() ? "carla" : "leo", un(carlaLa() ? L().cherCarla : L().cherLeo)); son("faux", 1.1, 0.7); return; }
    S.vendu = { slot, idx, t: performance.now() }; h.req({ kind: "wardrobeBuy", slot, idx });
  }
  /* LA PORTE (2026-12-30) — on ne perd plus un essai sans le savoir : ce qui n'est pas payé fait paraître une carte (garder et payer, rendre, rester). */
  const impayes = () => Object.entries(S.pret).filter(([s, i]) => !aMoi(s, i)), total = () => impayes().reduce((a, [s, i]) => a + (C.wardrobeCatalog(s)[i - 1].price | 0), 0);
  function partir() { if (S.sortie) return; if (!impayes().length) return h.quitter(); S.sortie = { t: performance.now(), paie: 0 }; S.entre = 0; dit("leo", un(L().porteLeo)); son("clochette", 0.8, 0.4); }
  function payerEtPartir() { if (!S.sortie || S.sortie.paie || h.or() < total()) return; S.sortie.paie = performance.now(); for (const [s] of impayes()) garder(s); }
  function rendre(slot) { if (!S.pret[slot]) return; const p = { ...S.pret }; delete p[slot]; S.pret = p; S.eclat = performance.now(); son("tissu"); h.poste(); }
  /* L'hôte a répondu : la garde-robe partagée porte l'article, le prêt n'a plus lieu d'être. */
  function reponse(now) {
    const v = S.vendu, w = garde().worn || {}; if (S.wv) for (const s of Object.keys(S.pret)) if ((S.wv[s] || 0) !== (w[s] || 0) && w[s] !== S.pret[s]) { const p = { ...S.pret }; delete p[s]; S.pret = p; h.poste(); } S.wv = { ...w };      // choisi dans le grand livre : ce choix-là passe devant l'essai en cours
    if (S.sortie && S.sortie.paie) { if (!impayes().length) { h.quitter(); S.sortie = { t: now, paie: now + 1e9 }; } else if (now - S.sortie.paie > 5000) S.sortie = null; }
    for (const s of Object.keys(S.pret)) if (w[s] === S.pret[s]) { const p = { ...S.pret }; delete p[s]; S.pret = p; h.poste(); }
    if (v && !v.ok && w[v.slot] === v.idx) { v.ok = now; if (!v.deja) { son("caisse"); dit("leo", un(carlaLa() ? h.leoVend() : L().venduSeul)); if (carlaLa()) setTimeout(() => { if (moi().zone === "garfield") dit("carla", un(L().venduCarla)); }, 2600); } else son("voila", 1, 0.6); } if (v && now - v.t > 7000) S.vendu = null;
  }

  /* ── LES GENS ── ils marchent toujours : une cible, un chemin, un pas. */
  function va(G, q, dt, v = GENS_V) {
    if (Math.hypot(q.x - G.x, q.y - G.y) < 0.12) { G.P = null; G.moving = false; G.animT = 0; if (q.dir != null) G.dir = q.dir; return true; }
    if (!G.P || Math.hypot(q.x - G.but[0], q.y - G.but[1]) > 0.3) { G.but = [q.x, q.y]; G.P = M.cheminGens([G.x, G.y], G.but) || M.chemin([G.x, G.y], G.but) || [[G.x, G.y], G.but]; G.l = longueur(G.P); G.s = 0; }
    G.s = Math.min(G.l, G.s + v * dt); const p = sur(G.P, G.s); G.x = p.x; G.y = p.y; G.dir = dirDe(Math.cos(p.a), Math.sin(p.a)); G.moving = true; G.animT = (G.animT || 0) + dt * 8; if (G.s >= G.l) G.P = null; return false;
  }
  const LX = M.LIEUX, RONDE_LEO = [{ ...LX.caisse, dir: 2 }, { ...LX.etoffes, dir: 1 }, { ...LX.machine, dir: 2 }, { ...LX.tableSud, dir: 1 }, { ...LX.bustes, dir: 2 }], RONDE_CARLA = [{ haut: true }, { ...LX.bustes, y: 11.8, dir: 2 }, { ...LX.table, dir: 0 }, { ...LX.etoffes, dir: 1 }, { ...LX.table, x: 12.9, dir: 0 }, { haut: true }, { ...LX.foulards, dir: 1 }, { ...LX.bustes, y: 14.6, dir: 2 }, { ...LX.table, dir: 0 }], FLANE = [{ ...LX.table, dir: 0 }, { ...LX.etoffes, dir: 1 }, { ...LX.foulards, dir: 1 }, { ...LX.bustes, y: 14.0, dir: 2 }, { x: 13.4, y: 10.9, dir: 0 }, { x: 14.4, y: 15.2, dir: 1 }];
  const parle = (id, now) => S.dit[id] && now - S.dit[id].t < dure(S.dit[id]);
  function ecoute(G, id, now) { const [mx, my] = pied(moi()); if (!parle(id, now) || Math.hypot(mx - G.x, my - G.y) > 3.4 || (id === "carla" && G.u > 0)) return false; G.moving = false; G.animT = 0; G.dir = dirDe(mx - G.x, my - G.y); G.P = null; return true; }
  function carla(dt, now) {
    const G = S.carla || (S.carla = { ...M.CARLA.pied, u: 1, dir: 0 }); if (!carlaLa()) return; const j = S.juge, min = h.ambiance().minf, q = (j && now - j.t < 14000) || (S.pratique && S.pratique.e === "monte") ? { x: 12.35, y: 9.3, dir: 2 } : RONDE_CARLA[Math.floor(min / 12) % RONDE_CARLA.length];
    if (G.u > 0 && !q.haut) { G.u = Math.max(0, G.u - dt * 0.9); G.moving = true; G.dir = 2; G.animT = (G.animT || 0) + dt * 8; if (!G.u) { G.x = M.CARLA.pied.x; G.y = M.CARLA.pied.y; } return; }
    if (q.haut) { if (G.u >= 1) { G.moving = false; G.animT = 0; G.dir = 0; return; } if (G.u > 0 || va(G, { ...M.CARLA.pied, dir: 3 }, dt, 2.3)) { G.u = Math.min(1, G.u + dt * 0.8); G.moving = G.u < 1; G.dir = G.moving ? 3 : 0; G.animT = G.moving ? (G.animT || 0) + dt * 8 : 0; } return; }
    if (!ecoute(G, "carla", now)) va(G, q, dt, j ? 3.2 : 2.3);
  }
  const ouCarla = (G) => ({ x: G.u > 0 ? M.CARLA.pied.x + (M.CARLA.x - M.CARLA.pied.x) * G.u : G.x, y: G.u > 0 ? M.CARLA.pied.y + (M.CARLA.y - M.CARLA.pied.y) * G.u : G.y, z: G.u > 0 ? M.CARLA.z * clamp((G.u - 0.3) / 0.7, 0, 1) : 0 });
  function equipe(dt, now) {
    const G = S.leo || (S.leo = { ...M.CAISSE, dir: 2 }), min = h.ambiance().minf; G.geste = ""; G.porte = -1; V = commandes(dt); const file = V.filter((c) => c.ph < PH.pret || (c.ph === PH.pret && !parCabine(M.ETALAGE[c.n].slot))).sort((a, b) => (b.ph > 0) - (a.ph > 0) || (String(a.id) < String(b.id) ? -1 : 1)); servie = file[0] || null;
    for (const c of V) if (c !== servie && c.ph === PH.pret) { c.t += dt; if (c.moi && c.t > 75) { S.cmd = null; dit("leo", un(L().range)); h.poste(); } } if (servie) avance(servie, dt);
    else if (S.vendu && S.vendu.ok && !S.vendu.deja && now - S.vendu.ok < 6000) va(G, { ...M.CAISSE, dir: 2 }, dt, 4.2); else if (S.juge && !carlaLa() && now - S.juge.t < 12000) va(G, { x: 12.0, y: 9.1, dir: 2 }, dt); else if (!ecoute(G, "leo", now)) { const [mx, my] = pied(moi()); if (S.entre && now - S.entre < 6500 && !S.act) va(G, { x: clamp(mx, 14, 17.6), y: Math.max(13.6, my - 2.1), dir: 0 }, dt, 3.6); else if (S.pratique && S.pratique.e === "caisse") va(G, { ...M.CAISSE, dir: 2 }, dt, 3.4); else { const k = Math.floor(min / 9); va(G, RONDE_LEO[k % RONDE_LEO.length], dt, 2.6); if (G.moving && k % 5 !== 3) { const R = M.ETALAGE.map((e, i) => i).filter((i) => M.ETALAGE[i].slot !== "tint"); G.porte = R[(k * 7) % R.length]; } } }      // il range : jamais les bras vides
    pratique(dt, now); carla(dt, now); const Q = clients(); for (const id of Object.keys(S.gens)) if (!Q.some((v) => v[0] === id) && !(S.pratique && S.pratique.id === id)) { const g = S.gens[id]; if (va(g, { ...M.ARRIVEE, dir: 0 }, dt, 2.4)) delete S.gens[id]; }
    Q.forEach((v, i) => { const neuf = now - (S.entre || 0) > 3000, g = S.gens[v[0]] || (S.gens[v[0]] = { v, ...(neuf ? { x: M.ARRIVEE.x, y: M.ARRIVEE.y } : FLANE[(Math.floor(min / 19) + i * 2) % FLANE.length]), dir: 1 }); g.v = v; if (S.pratique && S.pratique.id === v[0]) return; if (!ecoute(g, v[0], now)) va(g, FLANE[(Math.floor((min + i * 7) / 19) + i * 2) % FLANE.length], dt, 1.9); });
    for (const p of S.partis) { p.t += dt; p.s += 3.4 * Math.min(1, p.t * 1.6) * dt; if (Math.floor(p.s) !== p.k) { p.k = Math.floor(p.s); if (p.k % 3 === 0) { const o = M.surTringle(p.s); son("roule", 0.9, 0.7 * loin(o.x, o.y)); } } } for (const p of S.partis) if (p.s >= M.LONGUEUR - 0.05) { p.s = M.LONGUEUR; p.fin = Math.max(p.fin || 0, S.partis.some((q) => q !== p && q.t < p.t && q.s > M.LONGUEUR - 4) ? 44 : 0) + dt; } S.partis = S.partis.filter((p) => !(p.fin > 45));      // la mauvaise tenue reste pendue en vitrine un moment ; la suivante la remplace
    /* Le verdict, quand on est face aux glaces ; puis, de temps en temps, Carla et Leo se chamaillent. */
    const j = S.juge; if (j && !j.dit && now - j.t > 1500) { j.dit = true; const e = art(j.n), K = carlaLa() ? L().verdictCarla : L().verdictLeo; dit(carlaLa() ? "carla" : "leo", K[e.id] || un(K.tint)); }
    if (carlaLa() && actif("garfieldVie") && !V.length && !S.juge && !S.act && now > (S.banter || 0) && !parle("carla", now) && !parle("leo", now)) { if (S.banter) { const r = un(L().duo); dit("carla", r[0]); setTimeout(() => { if (moi().zone === "garfield") dit("leo", r[1]); }, 2300 + r[0].length * 38); } S.banter = now + (S.banter ? 27000 : 13000); }
  }

  /* ── LE PAS ── */
  function update(dt) {
    dt = Math.min(dt, 0.05); const m = moi(), now = performance.now(), K = h.keys(), bloque = h.bloque(); let dx = 0, dy = 0; if (!bloque) { if (K.ArrowUp || K.KeyW || K.KeyZ) dy--; if (K.ArrowDown || K.KeyS) dy++; if (K.ArrowLeft || K.KeyA || K.KeyQ) dx--; if (K.ArrowRight || K.KeyD) dx++; }
    equipe(dt, now); reponse(now); const a = S.act, fixe = () => { m.moving = false; m.animT = 0; m.vx = m.vy = 0; }, rk = (a && a.k === "cabine" && a.e !== 1 && (a.e ? a.s < 1.4 : a.s > longueur(a.P) - 2)) || (S.pratique && S.pratique.ouvre && S.pratique.e === "rideau" && S.gens[S.pratique.id] && S.gens[S.pratique.id].y < 8) || autres().some((p) => { const b = ma(p); return b && b[0] === "r" && pied(p)[1] > 6.45 && pied(p)[1] < 7.5 && Math.abs(pied(p)[0] - M.RIDEAU.x) < 0.6; }) ? 1 : 0; S.rid += clamp(rk - S.rid, -dt * 2.6, dt * 3.4);
    if (a && a.k === "cabine") { cabine(a, dt, dx, dy); return; }
    if (a && a.k === "estrade") { fixe(); if (now - a.t > 450) { if (dy) { descendre(); } else if (dx && !a.tenu) { a.tenu = true; tourner(dx); } } if (!dx) a.tenu = false; h.position(); return; }
    if (a) { fixe(); m.dir = 1; if ((dx || dy) && now - a.t > 350) { place(...a.de); S.act = null; nefSon("chaise", 1, 0.5); h.poste(); } h.position(); return; }
    const l = Math.hypot(dx, dy); if (l) { S.entre = 0; const v = h.court() ? COURSE : VITESSE, [x, y] = pied(m), [nx, ny] = M.pas(x, y, dx / l * v * dt, dy / l * v * dt), fait = Math.hypot(nx - x, ny - y) / dt; place(nx, ny); m.vx = dx / l * v; m.vy = dy / l * v; m.moving = fait > 0.3; m.animT = m.moving ? (m.animT || 0) + dt * 9 * (v > 5 ? 1.2 : 1) : 0; m.dir = dx ? (dx > 0 ? 3 : 2) : dy > 0 ? 0 : 1; if (dy > 0 && ny > M.SORTIE.y - 0.4 && Math.abs(nx - M.SORTIE.x) < M.SORTIE.l / 2) partir(); else if (S.sortie && !S.sortie.paie && Math.hypot(nx - M.SORTIE.x, ny - M.SORTIE.y) > 2.2) S.sortie = null; if (m.moving) { S.pasD = (S.pasD || 0) + fait * dt; if (S.pasD > 1.15) { S.pasD = 0; nefSon("pas", 1.1 + Math.random() * 0.2, 0.7); } } } else fixe(); h.position();
  }
  /* Sur l'estrade : gauche et droite font tourner sur soi. */
  const TOUR = [0, 2, 1, 3]; function tourner(s) { const m = moi(); m.dir = TOUR[(TOUR.indexOf(m.dir) + (s > 0 ? 3 : 1)) % 4]; son("tissu", 1, 0.35); h.poste(); }

  /* ── CE QUE LES AUTRES REÇOIVENT ── */
  const pub = () => { const c = S.cmd, a = S.act; if (a && a.k === "cabine") return a.e === 2 && a.s > 1.4 ? null : ["r"]; if (a && a.k === "assis") return ["a", a.i]; if (c) return ["e", c.n, c.faux, c.ph]; return a && a.k === "estrade" ? ["m"] : null; }, cle = () => { const p = pub(); return (p ? p.join() : "") + "|" + Object.values(S.pret).join(); };

  /* ── CE QUE E FERAIT ICI ── */
  const pris = (i) => autres().some((p) => { const b = ma(p); return b && b[0] === "a" && b[1] === i; }), surEstrade = () => autres().some((p) => { const b = ma(p); return b && b[0] === "m"; });
  /* L'invite d'un article porte son nom et son prix : elle s'écrit une fois, dans la table des invites de la langue. */
  const invite = (n) => { const e = art(n), k = "gaE_" + e.id + (aMoi(e.slot, e.idx) ? "_" : ""), I = L().invites; if (!I[k]) I[k] = L().essayer(nom(n), aMoi(e.slot, e.idx) ? 0 : e.price); return k; };
  function pres() {
    const a = S.act, c = S.cmd, m = moi(); if (a && a.k === "cabine") return null; if (a && a.k === "assis") return { k: "gaLever" }; const attend = c && c.ph === PH.pret ? art(c.n) : null;
    if (a && a.k === "estrade") { if (attend && !parCabine(attend.slot)) return { k: "gaMettre" }; const s = Object.keys(S.pret)[0]; return s ? { k: "gaGarder", slot: s } : { k: "gaDescendre" }; }
    const [x, y] = pied(m), Q = [], add = (k, q, r, o) => { const d = Math.hypot(q.x - x, q.y - y); if (d < r) Q.push({ k, d: d / r, x: q.x, y: q.y, ...o }); }; add("gaSortir", M.SORTIE, 1.2);
    if (attend && parCabine(attend.slot)) add("gaRideau", M.DEVANT, 2.1, { d: 0 }); if (attend && !parCabine(attend.slot)) add("gaMettre", S.leo, 1.7); if (!surEstrade()) add("gaEstrade", M.ESTRADE, 1.15);
    M.ETALAGE.forEach((e, n) => { let d = Math.hypot(e.x - x, e.y - y); if (e.slot === "hat") d = Math.abs(e.x - x) * 1.6 + Math.max(0, Math.abs(y - e.y) - 0.9); else if (e.slot === "tint") d = Math.abs(e.x - x) * 2 + Math.max(0, y - e.y - 0.7); if (d < e.r) Q.push({ k: "article", n, d: d / e.r, x: e.x, y: e.y }); });
    add("gaLivre", M.LIVRE, 1.15); add("gaLeo", S.leo, 1.25); add("gaCordon", M.CORDON, 1.0); if (carlaLa()) add("gaCarla", ouCarla(S.carla), S.carla.u > 0 ? 1.9 : 1.35); if (actif("garfieldVie")) add("gaBobine", { x: CHAT.x, y: 17.9 }, 1.3); for (const g of Object.values(S.gens)) add("gaClient", g, 1.15, { id: g.v[0] }); M.SIEGES.forEach((s, i) => { if (!pris(i)) add("gaAsseoir", s, 1.25, { i }); });
    Q.sort((p, q) => p.d - q.d); return Q[0] || null;
  }
  const CHAT = { x: 9.75, y: 18.72 };
  function E() {
    const q = pres(), m = moi(); if (!q) return; const [x, y] = pied(m), face = (p) => { m.dir = dirDe(p.x - x, p.y - y); m.moving = false; m.animT = 0; };
    if (q.k === "gaSortir") return partir(); if (q.k === "gaLever") { place(...S.act.de); S.act = null; h.poste(); return; } if (q.k === "gaDescendre") return descendre(); if (q.k === "gaGarder") return garder(q.slot); if (q.k === "gaRideau") return passerRideau(); if (q.k === "gaEstrade") { S.dernier = null; return monter(); }
    if (q.k === "gaMettre") { const c = S.cmd; S.cmd = null; essayer(c.n); son("tissu"); son("voila", 1, 0.8); if (S.act) { S.juge = { n: c.n, t: performance.now(), dit: false }; h.poste(); } else monter(); return; }
    face(q); if (q.k === "article") { commander(q.n); return; } if (q.k === "gaLivre") { nefSon("page", 1, 0.9); h.catalogue(); return; } if (q.k === "gaLeo") { dit("leo", un(carlaLa() ? L().leo : L().leoSeul)); return; } if (q.k === "gaCarla") { dit("carla", un(L().carla)); return; } if (q.k === "gaCordon") { dit(carlaLa() ? "carla" : "leo", carlaLa() ? L().cordonCarla : L().cordonLeo); return; }
    if (q.k === "gaClient") { dit(q.id, un(L().clients[q.id])); return; } if (q.k === "gaBobine") { m.dir = 0; S.caresse = performance.now(); son("ronron"); if (S.mot++ % 3 === 0) dit("leo", L().bobine); return; }
    if (q.k === "gaAsseoir") { S.act = { k: "assis", i: q.i, de: [x, y], t: performance.now() }; place(M.SIEGES[q.i].x, M.SIEGES[q.i].y); m.dir = 1; m.vx = m.vy = 0; nefSon("chaise", 1, 0.7); h.poste(); }
  }
  function act(k, v) { if (k === "garder") garder(v); else if (k === "rendre") rendre(v); else if (k === "tourner") tourner(1); else if (k === "descendre") descendre(); else if (k === "payer") payerEtPartir(); else if (k === "rendreTout") { h.quitter(); } else if (k === "rester") S.sortie = null; }
  /* Ce que `GarfieldHud.js` montre, sur l'estrade : ce qu'on essaie, son prix, garder ou rendre. */
  const vm = () => ({ porte: S.sortie ? { total: total(), paie: !!S.sortie.paie, pieces: impayes().map(([s, i]) => { const e = C.wardrobeCatalog(s)[i - 1]; return h.langue() === "en" ? e.nameEn : e.name; }) } : null, estrade: !!(S.act && S.act.k === "estrade"), or: h.or(), pieces: Object.entries(S.pret).map(([slot, idx]) => { const e = C.wardrobeCatalog(slot)[idx - 1]; return { slot, nom: h.langue() === "en" ? e.nameEn : e.name, prix: e.price, aMoi: aMoi(slot, idx) }; }) });
  function touche(code, bas, rep) { if (!bas || rep) return false; if (code === "Escape") { if (S.act && S.act.k === "estrade") { descendre(); return true; } if (S.act && S.act.k === "assis") { E(); return true; } if (S.cmd && S.cmd.ph === PH.va) { S.cmd = null; h.poste(); return true; } } return false; }

  /* ── LA CAMÉRA ── */
  const auto = () => clamp(Math.floor(Math.min(canvas.height / (T * 15), canvas.width / (T * 17))), canvas.height >= 560 ? 2 : 1, 4), souhait = () => clamp(auto() + S.zoomD, 1, 5), but = () => (S.act && S.act.k !== "assis" ? clamp(souhait() + 1, 1, 6) : souhait());
  function zoomer(d) { const t = performance.now(); if (d && t - (S.zoomT || 0) < 140) return; S.zoomT = t; S.zoomD = d ? clamp(souhait() + d, 1, 5) - auto() : 0; }
  function cran(manuel, dt = 0.016) { void manuel; const b = but(); if (!S.zv) S.zv = b; S.zv += (b - S.zv) * Math.min(1, dt * 3.2); if (Math.abs(b - S.zv) < 0.008) S.zv = b; return S.zv; }
  /* Pendant que l'article roule, la caméra se penche vers la tringle : on doit le voir venir. */
  function camera(zm, dt) {
    const [x, y] = pied(moi()), vw = canvas.width / zm, vh = canvas.height / zm, c = servie && servie.moi && servie.ph >= PH.roule && servie.ph <= PH.descend ? servie : null, o = c ? M.surTringle(c.s || 0) : null; let bx = x, by = y - (S.act && S.act.k !== "assis" ? 2.6 : 1.2); if (o) { bx += clamp((Math.min(o.x, 17) - x) * 0.55, -7, 7); by += clamp((o.y - o.z + 1.5 - by) * 0.6, -6, 2); }
    bx *= T; by *= T; if (!S.cam) S.cam = [bx, by]; const f = Math.min(1, dt * (o ? 2.4 : 4.2)); S.cam[0] += (bx - S.cam[0]) * f; S.cam[1] += (by - S.cam[1]) * f; const borne = (c_, v, a0, a1) => (a1 - a0 <= v ? (a0 + a1 - v) / 2 : clamp(c_ - v / 2, a0, a1 - v)); return { x: borne(S.cam[0], vw, 1.6 * T, 22.4 * T), y: borne(S.cam[1], vh, 0, 21.9 * T), vw, vh };      // la barre d'outils couvre le bas : la vitrine et Bobine doivent rester au-dessus
  }

  /* ── L'IMAGE ── */
  const quelquun = (id, g, o, p, lk) => ({ id: "ga:" + id, gender: g, outfit: o, x: p.x - CX, y: p.y - FY, dir: p.dir, moving: !!p.moving, animT: p.animT || 0, look: lk || "" });
  const haut = (x, y) => (Math.hypot(x - M.ESTRADE.x, y - M.ESTRADE.y) < M.ESTRADE.r ? M.ESTRADE.z : 0);
  /* Les trois reflets d'un corps : { i, y, fn }. */
  const reflets = (R, p, x, y, z, soi) => { for (let i = 0; i < 3; i++) { const q = M.refletDe(i, x, y); if (!q) continue; R.push({ i, d: q.d, x: q.x, fn: () => h.perso({ ...p, x: q.x - CX, y: q.y - z - FY, dir: M.dirReflet(i, p.dir) }, soi) }); } };
  const attente = () => ({ dessin: A.cintres, titre: L().charge, mots: L().attente, k: S.mot });
  function frame(now, dt) {
    dt = Math.min(dt, 0.05); const m = moi(), zm = h.zoom(), amb = h.ambiance(), nk = amb.nuit, W = canvas.width, H = canvas.height; for (const p of autres()) h.avance(p, dt); if (m.zone !== "garfield") return;
    const cam = camera(zm, dt), vue = { x0: cam.x / T, y0: cam.y / T, x1: (cam.x + cam.vw) / T, y1: (cam.y + cam.vh) / T }, la = A.charger(zm, nk, vue, S.voile > 0.98); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = "#120e0c"; ctx.fillRect(0, 0, W, H); const monde = () => { ctx.setTransform(zm, 0, 0, zm, -Math.round(cam.x * zm), -Math.round(cam.y * zm)); ctx.imageSmoothingEnabled = false; }; monde(); A.fond(ctx, zm, nk);
    const D = [], R = [], derriere = []; A.debout(D, ctx, zm, nk);
    const corps = (p, soi) => {
      const [x, y] = pied(p), b = soi ? pub() : ma(p), lk = soi ? h.look(m.id) : p.look || "", q = { ...p, look: lk }, nomme = () => { if (p.name && !soi) h.nom(p, soi, x * T, y * T); }; if (b && b[0] === "a" && M.SIEGES[b[1]]) { const s = M.SIEGES[b[1]]; D.push({ y: s.y + 0.05, fn: () => { h.assis(p, lk, s.x * T - 8, (s.y - s.z) * T - 9, 1); nomme(); } }); return; }
      if (y < 6.3 && Math.abs(x - M.RIDEAU.x) < 1) { derriere.push(() => h.perso(q, soi)); return; } const z = haut(x, y); D.push({ y, fn: () => { h.perso({ ...q, y: q.y - z }, soi); if (soi && now - S.eclat < 2600) A.etincelles(ctx, x * T, (y - z) * T - 12, now, 11); } }); reflets(R, q, x, y, z, soi);
    };
    corps(m, true); for (const p of autres()) corps(p, false);
    const pnj = (id, G, g, o, lk, z = 0, extra) => { const q = quelquun(id, g, o, G, lk); if (G.y < 6.3 && Math.abs(G.x - M.RIDEAU.x) < 1) { derriere.push(() => h.perso(q, false)); return; } D.push({ y: G.y, fn: () => { h.perso({ ...q, y: q.y - z }, false); if (extra) extra(); } }); if (!z || G.surE) reflets(R, q, G.x, G.y, z, false); };
    { const G = S.leo; pnj("leo", G, "m", 0, "leo", 0, () => { if (G.porte >= 0) { const s = G.dir === 2 ? -0.55 : 0.55; A.article(ctx, zm, nk, art(G.porte).id, G.x + s, G.y - 1.72 + (G.moving ? 0.05 * Math.sin(G.animT * 1.6) : 0)); } }); }
    if (carlaLa()) { const o = ouCarla(S.carla); pnj("carla", { ...S.carla, x: o.x, y: o.y }, "f", 1, "carla", o.z); } for (const g of Object.values(S.gens)) pnj(g.v[0], g, g.v[1], g.v[2], g.mis || g.essai ? C.playerLook({ worn: { ...(g.mis || {}), ...(g.essai || {}) }, hair: g.v[3] }) : C.hairLook(g.v[3]), g.surE ? haut(g.x, g.y) : 0);
    /* la tringle : ce qui roule, ce qui descend, ce qui repart vers la vitrine */
    const pend = (n, s, bas = 0, al = 1) => { const o = M.surTringle(s), bal = Math.sin(now / 210 + s) * 0.035 * (al < 0 ? 0.3 : 1); D.push({ y: o.y > 17.6 ? 999.6 : Math.max(o.y, 6.9), fn: () => { ctx.save(); ctx.globalAlpha *= clamp(Math.abs(al), 0, 1); if (s < 3) { ctx.beginPath(); ctx.rect(0, -2 * T, 21.72 * T, 24 * T); ctx.clip(); }      /* il sort de derrière le pilier, il n'apparaît pas */ if (bas) { ctx.fillStyle = "#b98a3c"; ctx.fillRect(o.x * T - 0.35, (o.y - o.z) * T, 0.7, bas * T); } A.article(ctx, zm, nk, art(n).id, o.x + bal, o.y - o.z + bas); ctx.restore(); } }); };
    for (const c of V) { if (c.ph === PH.roule || c.ph === PH.encore) { if (c === servie && c.s != null) pend(c.ph === PH.roule && c.faux >= 0 ? c.faux : c.n, c.s); } else if (c.ph === PH.faux) pend(c.faux, M.S_ARRET); else if (c.ph === PH.descend) pend(c.n, M.S_ARRET, 2.1 * doux(c.t / DUREE_DESCEND)); else if (c.ph === PH.pret && parCabine(art(c.n).slot)) D.push({ y: 6.75, fn: () => A.article(ctx, zm, nk, art(c.n).id, 5.35, 3.55) }); } for (const p of S.partis) pend(p.n, p.s, 0, p.fin ? -Math.min(1, 45 - p.fin) : 1);
    D.push({ y: M.MACHINE.y + 0.05, fn: () => A.volant(ctx, zm, nk, S.vol) });
    /* la vitrine : la tenue du jour, et Bobine. ⚠️ Après `ga-muret` (999), qui porte le plancher de la vitrine. */
    { const i = h.jour() % 5, b = M.BUSTES[i], v = M.VITRINE; D.push({ y: 999.4, fn: () => h.piece(ctx, "ga-buste" + i, zm, nk, Math.round((v.buste.x - b.x) * 16) / 16, Math.round((v.buste.y - v.z - b.y) * 16) / 16) }); }
    if (actif("garfieldVie")) { const joie = S.caresse && now - S.caresse < 2600, [mx, my] = pied(m), pr = Math.hypot(mx - CHAT.x, my - CHAT.y) < 2.6; D.push({ y: 999.5, fn: () => { A.bobine(ctx, CHAT.x * T, (CHAT.y - M.VITRINE.z) * T, now, { joie, dort: !joie && !pr, regarde: mx < CHAT.x ? -1 : 1 }); if (joie) A.coeurs(ctx, CHAT.x * T, (CHAT.y - M.VITRINE.z) * T - 9, now - S.caresse); } }); }
    /* les glaces : le plus loin d'abord */
    for (let i = 0; i < 3; i++) A.glace(ctx, i, nk, () => { for (const q of R.filter((e) => e.i === i).sort((a, b) => b.d - a.d)) { ctx.save(); ctx.translate(2 * q.x * T, 0); ctx.scale(-1, 1); h.reflet(q.fn); ctx.restore(); } });
    { const a = S.act, b = (a && a.k === "cabine" && a.e === 1) || autres().some((p) => { const e = ma(p); return e && e[0] === "r" && !p.moving && pied(p)[1] < 6.3; }); A.rideau(ctx, zm, nk, S.rid, b, now, derriere.length && S.rid > 0.03 ? () => derriere.forEach((f) => f()) : null); monde(); if (a && a.k === "cabine" && a.e === 1) A.volee(ctx, (a.t - 0.5) / 1.1, "#8fa2b8"); }
    const q = pres(); D.sort((a, b) => a.y - b.y); h.noms.ouvrir(); for (const e of D) { try { e.fn(); } catch (err) { console.error("[GARFIELD] dessin ignoré", err); } } monde(); h.noms.fermer(); monde();
    if (q && q.k === "article" && !(S.cmd && S.cmd.ph < PH.pret)) { const e = M.ETALAGE[q.n], z = { outfit: 2.15, hat: 1.95, scarf: 1.95, tint: 3.5 }[e.slot]; A.repere(ctx, e.x, e.y - z, now); } if (S.tinte && now - S.tinte < 1300) A.monnaie(ctx, 19.7 * T, 10.9 * T, (now - S.tinte) / 1300); if (S.vendu && S.vendu.ok && !S.vendu.deja) A.monnaie(ctx, 19.7 * T, 10.9 * T, (now - S.vendu.ok) / 1300);
    const mis = []; for (const [id, d] of Object.entries(S.dit).sort((a, b) => b[1].t - a[1].t)) { if (!parle(id, now)) { delete S.dit[id]; continue; } const o = id === "leo" ? S.leo : id === "carla" ? ouCarla(S.carla) : S.gens[id]; if (!o || (id === "carla" && !carlaLa())) continue; const devant = S.act && S.act.k === "estrade" && Math.abs(o.x - M.ESTRADE.x) < 3.2 && Math.abs(o.y - M.ESTRADE.y) < 2.4, bx = (o.x + (devant ? 1.9 : 0)) * T, by = (o.y - (o.z || 0) - 2.0) * T, k = Math.max(1, 2 / zm); if (mis.some((q) => Math.abs(q[0] - bx) < 100 * k && Math.abs(q[1] - by) < 46 * k)) continue; mis.push([bx, by]);      // la dernière phrase l'emporte ; et, devant les glaces, on ne cache pas qui s'y regarde
      ctx.save(); ctx.translate(bx * (1 - k), by * (1 - k)); ctx.scale(k, k); h.bulle(d.txt, bx, by, Math.ceil((now - d.t) / 22)); ctx.restore(); }
    ctx.setTransform(1, 0, 0, 1, 0, 0); { const g = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.45, W / 2, H / 2, Math.hypot(W, H) * 0.58); g.addColorStop(0, "rgba(16,10,6,0)"); g.addColorStop(1, `rgba(16,10,6,${(0.16 + 0.14 * nk).toFixed(3)})`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
    S.la = +la.toFixed(2); S.attend = la === 2 ? 0 : S.attend + dt; const ok = la === 2 || (la === 1 && (S.voile < 1 || S.attend > 1.2)) || (la < 1 && (S.voile < 0.02 || (la >= 0.6 && S.attend > 25))); S.voile = clamp(S.voile + (ok ? -dt * 1.8 : dt * 4), 0, 1); if (S.voile > 0) { if (S.attT == null) { S.attT = now; S.attU = 0; } S.attU += ((la < 1 ? la * 0.92 : 1) - S.attU) * Math.min(1, dt * 7); peindreAttente(ctx, W, H, attente(), S.attU, now - S.attT, S.voile); } else S.attT = null;
    h.invite(q && S.voile < 0.1 ? (q.k === "article" ? invite(q.n) : q.k) : null);
  }
  /* Devant la porte, en ville : ses images arrivent d'avance. */
  function dehors(now, devant) { if (moi().zone !== "town" || !devant || now - (S.chT || 0) < 250) return; S.chT = now; A.prechauffer(h.ambiance().nuit, souhait()); }
  if (typeof window !== "undefined") window.__gaEtat = () => ({ voile: S.voile, la: S.la, act: S.act, cmd: S.cmd, pret: S.pret, leo: S.leo, carla: S.carla, gens: S.gens, partis: S.partis, pres: moi().zone === "garfield" ? pres() : null, pied: pied(moi()), place, E, act_: act, S, commander, vm: vm() });      // le harnais
  return { S, vm, entrer, sortir, update, frame, touche, E, pub, cle, act, look, zoomer, cran, dehors };
}
