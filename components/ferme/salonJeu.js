/* =============================================================================
   salonJeu.js — CHEZ FROUFROU, DEDANS : LE JEU (2026-12-29)
   -----------------------------------------------------------------------------
   Même contrat que la mairie (`creerMairie`) : le jeu prête son dessin et son réseau (`h`), le module ne sait rien de son état. Le plan et la séance : `salon.js` ; le dessin : `salonArt.js` ; les sons : `sonSalon.js`. Le catalogue (coupes, couleurs, barbes) est resté le panneau d'avant (`salonOpen`, FermeGame.js).
   LA SÉANCE. On s'assied, on choisit, et Froufrou travaille : la cape, le bac, les ciseaux, la couleur, le casque ; la tête reste cachée sous une serviette jusqu'au nuage de poudre, et le fauteuil tourne vers la salle. On marche d'un lieu à l'autre, jamais de téléportation. E accélère ; Échap arrête, sans rien payer.
   ⚠️ L'ARGENT PART AU DÉVOILEMENT, par la même `req` qu'avant (`salonSet`) : l'hôte vérifie, débite, écrit. Se lever avant, c'est ne rien devoir.
   LA SURPRISE. « Carte blanche » : Froufrou choisit. À deux, l'ami choisit et la glace reste sous un drap jusqu'à la fin.
   LES GENS. Froufrou ; Lison, l'apprentie, qui balaie les mèches là où elles tombent et coiffe la seconde personne ; les habitués, sous le casque et sur la banquette ; Pompon, le caniche, qui prend la teinte du dernier client.
   RÉSEAU : rien de neuf ne voyage. Tout tient dans le `ne` du message de position qui part déjà : ["a", place] assis à la banquette ; ["p", poste] au fauteuil ; ["q", poste] « choisis pour moi » ; ["o", poste, c, d, b, place] la réponse de l'ami ; ["c", poste, étape, qui coiffe, c, d, b, c0, d0, b0, drapeaux] la séance (1 : on y travaille, 2 : surprise). Chacun rejoue chez lui la même marche.
   Le banc : `tools/verify-salon.mjs`.
   ========================================================================== */
import * as M from "./salon";
import * as A from "./salonArt";
import { longueur, sur } from "./chemins";
import { salonSon } from "./sonSalon";
import { nefSon } from "./sonNef";
import { peindreAttente } from "./attente";
import { creerYeux } from "./salonYeux";      // 2026-12-29 : la salle par ses yeux, et ses vraies glaces (V)
const T = 16, clamp = (v, a, b) => (v < a ? a : v > b ? b : v), doux = (u) => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); };
const VITESSE = 4.2, COURSE = 5.8, GENS_V = 2.9, SEANCE_V = 2.5;
const dirDe = (dx, dy) => (Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 3 : 2) : dy > 0 ? 0 : 1);
const DIR_ANGLE = [1, 1, 3, 0, 0, 0, 2, 1];      // le fauteuil sous l'angle `a` : vers où regarde qui y est assis
const { PRES, ASSIS, lieuDe, placeCoiffeur, HABITUES } = M;
export function creerSalon(h) {
  const { C, ctx, canvas } = h, CX = C.footX(0), FY = C.footY(0), L = () => h.L();
  const S = { act: null, s: null, cam: null, voile: 1, dit: {}, zv: 0, zoomD: 0, attT: null, attU: 0, attend: 0, meches: [], ang: [0, 0], angV: [0, 0], fr: null, li: null, autres: {}, tete: null, teinte: 0, caresse: 0, mot: 0, offre: null, ragot: 0, entre: 0, fini: null };
  if (h.avant) Object.assign(S, h.avant.S);
  const moi = () => h.me(), pied = (p) => [p.x + CX, p.y + FY], place = (x, y) => { const m = moi(); m.x = x - CX; m.y = y - FY; }, autres = () => [...h.players().values()].filter((p) => p.zone === "salon" && !p.sleeping), ma = (p) => (Array.isArray(p.ne) ? p.ne : null);
  const dit = (id, txt) => { S.dit[id] = { t: performance.now(), txt: txt.replace(/ ([!?:;»])/g, "\u00a0$1") }; }, un = (l) => l[(S.mot++) % l.length], dure = (q) => 2400 + q.txt.length * 52, son = (n, k = 1, l = 1) => salonSon(n, k, l), actif = (k) => !h.ajout || h.ajout(k) !== false;
  const habitues = () => { if (!actif("salonVie")) return []; const m = h.ambiance().min; return HABITUES.filter((v) => m >= v[5] && m < v[6]); };
  const siegeHab = (v) => (v[4] === "casque" ? { x: M.CASQUES[0].x, y: M.CASQUES[0].y } : M.SIEGES[v[4]]);

  /* ── ENTRER, SORTIR ── */
  function entrer() {
    const m = moi(), now = performance.now(); Object.assign(S, { act: null, s: null, cam: null, voile: 1, dit: {}, zv: 0, attT: null, attend: 0, ang: [0, 0], angV: [0, 0], offre: null, entre: now, fini: null, tete: null, fr: { ...M.LIEUX.flacons, dir: 1, animT: 0 }, li: { ...M.LIEUX.bac1, dir: 1, animT: 0 }, yeux: null, vuT: now });
    m.zone = "salon"; m.sitOn = null; m.seat = 0; place(M.ARRIVEE.x, M.ARRIVEE.y); m.dir = 1; m.moving = false; m.vx = m.vy = 0; son("clochette");
    setTimeout(() => { if (moi().zone === "salon" && !S.s) dit("froufrou", h.ouvert() ? un(L().accueil)(moi().name || "") : L().tard); }, 1500);
  }
  function sortir() { S.act = S.s = S.offre = null; YX.lacher(); S.dit = {}; son("clochette", 1, 0.7); }

  /* ── QUI SE FAIT COIFFER ── une liste : moi, et ceux que le réseau raconte. `u` : où en est l'étape ; `la` : où il est assis (null : il marche). */
  const etapeDe = (E, i) => E[Math.min(i, E.length - 1)];
  function seances(dt) {
    const R = []; if (S.s) R.push(S.s); const vus = {};
    for (const p of autres()) {
      const b = ma(p); if (!b || b[0] !== "c" || !M.POSTES[b[1]]) continue; const a = S.autres[p.id] && S.autres[p.id].cle === b.slice(1, 10).join() ? S.autres[p.id] : null, apres = { c: b[4] | 0, d: b[5] | 0, b: b[6] | 0 }, avant = { c: b[7] | 0, d: b[8] | 0, b: b[9] | 0 };
      const q = a || { cle: b.slice(1, 10).join(), id: p.id, p, poste: b[1], qui: b[3], i: b[2], E: M.seance(avant, apres), avant, cand: apres, t: 0 }; q.p = p; q.surprise = !!(b[10] & 2); const e = etapeDe(q.E, q.i); q.la = b[10] & 1 ? e.ou : null; if (q.la) q.t += dt || 0; q.u = clamp(q.t / e.d, 0, 1); vus[p.id] = q; R.push(q);
    }
    S.autres = vus; return R;
  }
  let V = [];
  const cheveux = (s) => { const d = C.HAIR_DYES[s.avant.d]; return d ? d.col : "#6b4426"; }, teinte = (d) => (C.HAIR_DYES[d] ? C.HAIR_DYES[d].col : null);

  /* ── MA SÉANCE ── */
  function commencer(cand, o = {}) {
    if (!S.act || S.act.k !== "poste") return false; const poste = S.act.i, avant = h.tete(), qui = V.some((s) => s.qui === 0) ? 1 : 0;
    S.s = { moi: true, id: moi().id, poste, qui, i: 0, E: M.seance(avant, cand), avant, cand, t: 0, u: 0, la: "poste", surprise: !!o.surprise, de: o.de || null, vite: false, P: null, paye: false, dit: -1 }; S.act = { k: "seance" }; S.fini = null; if (S.s.surprise) son("tissu"); h.poste(); return true;
  }
  /* « Carte blanche » : Froufrou choisit autre chose que ce qu'on a. */
  function carteBlanche() {
    const a = h.tete(), g = moi().gender, cat = C.HAIR_CUTS.map((it, i) => [it, i]).filter(([it, i]) => it && i !== a.c && (it.cat === g || (it.cat === "x" && Math.random() < 0.6))), c = cat.length ? cat[Math.floor(Math.random() * cat.length)][1] : a.c, d = Math.random() < 0.7 ? 1 + Math.floor(Math.random() * (C.HAIR_DYES.length - 1)) : a.d, b = g === "m" && Math.random() < 0.5 ? Math.floor(Math.random() * C.BEARDS.length) : a.b; return commencer({ c, d, b }, { surprise: true, de: "froufrou" });
  }
  function arreter() { const s = S.s; if (!s || s.paye) return; const o = s.la ? PRES[s.la][lieuDe(s.la, s.poste)] : null; S.s = null; S.act = null; if (o) place(...o); moi().moving = false; dit("froufrou", L().arret); son("tissu"); h.poste(); }
  const gens = (qui) => (qui ? S.li : S.fr), nomDe = (qui) => (qui ? "lison" : "froufrou");
  function avanceSeance(dt, now) {
    const s = S.s, m = moi(), e = s.E[s.i], n = lieuDe(e.ou, s.poste);
    if (s.la !== e.ou && !s.P) { const de = s.la, o = PRES[de][lieuDe(de, s.poste)], q = PRES[e.ou][n], c = M.chemin(o, q) || [o, q]; s.P = [ASSIS[de][lieuDe(de, s.poste)], ...c, ASSIS[e.ou][n]]; s.l = longueur(s.P); s.sP = 0; s.la = null; nefSon("chaise", 1, 0.5); h.poste(); }
    if (s.P) { s.sP += SEANCE_V * (s.vite ? 2 : 1) * dt; const q = sur(s.P, s.sP); place(q.x, q.y); m.dir = dirDe(Math.cos(q.a), Math.sin(q.a)); m.moving = true; m.vx = m.vy = 0; m.animT = (m.animT || 0) + dt * 7; if (Math.floor(s.sP / 1.1) !== s.pasP) { s.pasP = Math.floor(s.sP / 1.1); nefSon("pas", 1, 0.8); } if (s.sP >= s.l) { s.P = null; s.la = e.ou; s.t = 0; m.moving = false; m.animT = 0; nefSon("chaise", 1.1, 0.5); h.poste(); } h.position(); return; }
    const [ax, ay] = ASSIS[e.ou][n]; place(ax, ay); m.moving = false; m.animT = 0; m.dir = e.ou === "bac" ? 3 : e.ou === "casque" ? 2 : DIR_ANGLE[((Math.round(S.ang[s.poste]) % 8) + 8) % 8]; h.position();
    const G = gens(s.qui), c = placeCoiffeur(e.ou, e.k, s.poste, 0), arrive = s.t > 0 || Math.hypot(G.x - c.x, G.y - c.y) < 0.35; if (!arrive || s.fige) return;      // `fige` : le harnais arrête la séance sur une pose
    if (s.dit !== s.i) { s.dit = s.i; s.paroles = false; const l = (s.qui ? L().lisonEtapes : L().etapes)[e.k]; if (l && l.length) dit(nomDe(s.qui), un(l)); if (e.k === "cape") son("tissu"); if (e.k === "voile") son("poudre"); }
    const u0 = s.t / e.d; s.t += dt * (s.vite ? 3 : 1); s.u = clamp(s.t / e.d, 0, 1);
    if (e.k === "voile" && s.u > 0.5 && !s.paye) { s.paye = true; S.tete = { look: h.lookTete(s.cand), t: now }; S.teinte = s.cand.d; if (s.cand.c !== s.avant.c || s.cand.d !== s.avant.d || s.cand.b !== s.avant.b) h.payer(s.cand); }
    if (u0 < 0.5 && s.u >= 0.5 && e.k === "coupe" && s.qui === 0) son("fredonne");
    if (s.u >= 1) { s.i++; s.t = 0; s.u = 0; if (s.i >= s.E.length) finir(); else h.poste(); }
  }
  function finir() { const s = S.s; S.s = null; S.act = { k: "poste", i: s.poste, de: PRES.poste[s.poste], t: performance.now(), fin: true };      /* 2026-12-29 — ⚠️ sans `de`, se lever après une séance plantait */ S.fini = { t: performance.now(), poste: s.poste }; if (s.surprise) h.toast(s.de === "froufrou" ? L().surpriseFroufrou : L().surpriseAmi(s.de || "")); h.poste(); }

  /* ── CE QUI SE PASSE AUTOUR ── les sons et les mèches de chaque séance, la mienne et celles des autres. */
  const battement = {};
  function ambiance(now) {
    const [mx, my] = pied(moi());
    for (const s of V) {
      if (!s.la) continue; const e = etapeDe(s.E, s.i), p = M.POSTES[s.poste], [x, y] = ASSIS[e.ou][lieuDe(e.ou, s.poste)], loin = clamp(1.15 - Math.hypot(mx - x, my - y) / 16, 0.15, 1), tous = (ms) => { const k = s.id + e.k, q = Math.floor(now / ms); if (battement[k] === q) return false; battement[k] = q; return true; };
      if (!(s.t > 0)) continue;
      if (e.k === "coupe" && tous(430)) { son("ciseaux", 0.92 + 0.16 * Math.random(), loin); if (S.meches.length < 46) S.meches.push({ x: p.x + (Math.random() - 0.5) * 2.6, y: 9.0 + Math.random() * 0.75, a: Math.random() * 3, c: cheveux(s) }); }
      else if (e.k === "barbe" && tous(620)) son("pinceau", 1, loin); else if (e.k === "couleur" && tous(700)) son("pinceau", 0.8, loin); else if (e.k === "bain" && tous(1500)) son("eau", 1, loin); else if (e.k === "casque" && tous(2100)) son("casque", 1, loin);
      if (e.k === "tour") S.teinte = s.cand.d;
    }
    const H = habitues().filter((v) => v[4] === "casque")[0]; if (H && Math.floor(now / 2300) !== S.ronron) { S.ronron = Math.floor(now / 2300); son("casque", 0.9, 0.35 * clamp(1.1 - Math.hypot(mx - 20.8, my - 10) / 12, 0, 1)); }
    /* Les habitués bavardent : une phrase sous le casque, la réponse sur la banquette. */
    const Q = habitues(), a = Q.find((v) => v[4] === "casque"), b = Q.find((v) => v[4] !== "casque"); if (a && b && now > (S.ragot || 0) && !S.s && !(S.fini && now - S.fini.t < 9000)) { if (S.ragot) { const r = un(L().ragots); dit(a[0], r[0]); setTimeout(() => { if (moi().zone === "salon") dit(b[0], r[1]); }, 2600 + r[0].length * 40); } S.ragot = now + (S.ragot ? 26000 : 11000); }
  }

  /* ── FROUFROU ET LISON ── ils marchent toujours : une cible, un chemin, un pas. */
  const RONDE_F = [{ ...M.LIEUX.flacons, dir: 1 }, { ...M.LIEUX.caisse, dir: 0 }, { ...M.LIEUX.centre, dir: 0, chante: true }, { ...M.LIEUX.poste1, dir: 1 }, { ...M.LIEUX.casques, dir: 3 }, { ...M.LIEUX.poste0, dir: 1 }], RONDE_L = [{ ...M.LIEUX.bac1, dir: 1 }, { ...M.LIEUX.rideau, y: M.RIDEAU.y + 0.35, dir: 1 }, { ...M.LIEUX.bac0, dir: 1 }, { ...M.LIEUX.casques, dir: 3 }];
  function va(G, q, dt, v = GENS_V) {
    if (Math.hypot(q.x - G.x, q.y - G.y) < 0.12) { G.P = null; G.moving = false; G.animT = 0; G.dir = q.dir; return true; }
    if (!G.P || Math.hypot(q.x - G.but[0], q.y - G.but[1]) > 0.3) { G.but = [q.x, q.y]; G.P = M.chemin([G.x, G.y], G.but) || [[G.x, G.y], G.but]; G.l = longueur(G.P); G.s = 0; }
    G.s = Math.min(G.l, G.s + v * dt); const p = sur(G.P, G.s); G.x = p.x; G.y = p.y; G.dir = dirDe(Math.cos(p.a), Math.sin(p.a)); G.moving = true; G.animT = (G.animT || 0) + dt * 8; if (G.s >= G.l) G.P = null; return false;
  }
  function equipe(dt, now) {
    const F = S.fr || (S.fr = { ...M.LIEUX.flacons, dir: 1 }), G = S.li || (S.li = { ...M.LIEUX.bac1, dir: 1 }), min = h.ambiance().minf, [mx, my] = pied(moi()), tri = [...V].sort((a, b) => (a.qui - b.qui) || (String(a.id) < String(b.id) ? -1 : 1)), sF = tri[0], sL = tri[1]; F.geste = G.geste = "";
    const travaille = (P, s) => { const e = etapeDe(s.E, s.i), q = placeCoiffeur(e.ou, e.k, s.poste, s.u); if (va(P, q, dt, s.vite ? 4.6 : 3.4) && s.t > 0) { P.geste = e.k; if (e.k === "fin" && s.u > 0.25) P.dir = 0; } };
    if (sF && sF.qui === 0) travaille(F, sF); else if (S.entre && now - S.entre < 9000 && !S.act) va(F, { x: clamp(mx, 4, 20), y: Math.max(8.8, my - 1.7), dir: 0 }, dt); else if (S.act && S.act.k === "poste") { const p = M.POSTES[S.act.i]; va(F, { x: p.x + (S.fini ? 1.25 : 1.15), y: S.fini ? 9.35 : 8.9, dir: 2 }, dt); if (S.fini && now - S.fini.t < 5000) F.geste = "fin"; }
    else { const q = RONDE_F[Math.floor(min / 14) % RONDE_F.length]; if (S.dit.froufrou && now - S.dit.froufrou.t < dure(S.dit.froufrou) && Math.hypot(mx - F.x, my - F.y) < 3.5) { F.moving = false; F.dir = dirDe(mx - F.x, my - F.y); F.P = null; } else if (va(F, q, dt, 2.4) && q.chante) { F.geste = "chante"; F.dir = [0, 3, 1, 2][Math.floor(now / 420) % 4]; if (Math.hypot(mx - F.x, my - F.y) < 9) son("fredonne", 1, 0.7); } }
    const s2 = sL || (sF && sF.qui === 1 ? sF : null); if (s2) { travaille(G, s2); return; }
    /* le balai : elle va où sont tombées les mèches, quand la coupe est finie là */
    const occupe = V.some((s) => s.la === "poste"), mm = !occupe && S.meches.length ? S.meches.reduce((a, b) => (Math.hypot(b.x - G.x, b.y - G.y) < Math.hypot(a.x - G.x, a.y - G.y) ? b : a)) : null;
    if (mm) { const cote = mm.x > G.x ? -0.55 : 0.55; let q = { x: mm.x + cote, y: mm.y + 0.25, dir: cote < 0 ? 3 : 2 }; if (!M.libre(q.x, q.y)) q = { ...q, y: Math.max(9.5, mm.y + 0.6) }; const la = va(G, q, dt, 1.9), d = Math.hypot(mm.x - G.x, mm.y - G.y); G.geste = "balai"; if (la || d < 1.0) { if (Math.floor(now / 380) !== S.coup) { S.coup = Math.floor(now / 380); son("balai", 1, clamp(1 - Math.hypot(mx - G.x, my - G.y) / 14, 0.1, 1)); S.meches.splice(S.meches.indexOf(mm), 1); } } return; }
    if (S.dit.lison && now - S.dit.lison.t < dure(S.dit.lison) && Math.hypot(mx - G.x, my - G.y) < 3) { G.moving = false; G.dir = dirDe(mx - G.x, my - G.y); G.P = null; return; } { const n = Math.floor((min + 6) / 17); let q = RONDE_L[n % 4]; for (let k = 1; k < 4 && Math.hypot(q.x - F.x, q.y - F.y) < 2.2; k++) q = RONDE_L[(n + k) % 4]; va(G, q, dt, 2.2); }
  }
  /* Les fauteuils tournent : au dévoilement, un tour et demi vers la salle ; vides, ils reviennent face à la glace. */
  function fauteuils(dt) { for (let i = 0; i < 2; i++) { const s = V.find((q) => q.poste === i), k = s ? etapeDe(s.E, s.i).k : ""; let b = 0; if (k === "tour") { S.ang[i] = 12 * doux(s.u); continue; } if (k === "fin" || (S.act && S.act.k === "poste" && S.act.i === i && S.act.fin)) { S.ang[i] = 12; continue; } if (S.ang[i] >= 8) S.ang[i] -= 8; S.ang[i] += (b - S.ang[i]) * Math.min(1, dt * 3); if (S.ang[i] < 0.05) S.ang[i] = 0; } }

  /* ── PAR SES YEUX ── la vue en 3D est à côté de ce qu'on fait : on peut l'ouvrir et la fermer au milieu d'une séance. */
  const surprise = (i) => V.find((s) => s.poste === i && s.surprise);
  const YX = creerYeux(h, { S, moi, pied, place, seances: () => V, autres, habitues, siegeHab, ma, pub: () => pub(), lookDe: (p, soi) => lookDe(p, soi), etapeDe, enServiette: (s) => enServiette(s), cheveux, surprise, vie: () => actif("salonVie"), pas: () => nefSon("pas", 1.05 + Math.random() * 0.2, 0.9) });
  const yeux = () => { if (YX.ouvert()) YX.fermer(); else if (YX.peut() && !h.bloque()) { S.entre = 0; YX.ouvrir(); h.poste(); } };

  /* ── LE PAS ── */
  function update(dt) {
    dt = Math.min(dt, 0.05); const m = moi(), now = performance.now(), K = h.keys(), bloque = h.bloque(); let dx = 0, dy = 0; if (!bloque) { if (K.ArrowUp || K.KeyW || K.KeyZ) dy--; if (K.ArrowDown || K.KeyS) dy++; if (K.ArrowLeft || K.KeyA || K.KeyQ) dx--; if (K.ArrowRight || K.KeyD) dx++; }
    V = seances(dt); fauteuils(dt); equipe(dt, now); ambiance(now); if (S.tete && now - S.tete.t > 6000) S.tete = null; if (S.offre && (now - S.offre.t > 15000 || V.some((s) => s.id === S.offre.id))) { S.offre = null; h.poste(); }
    const a = S.act, fixe = () => { m.moving = false; m.animT = 0; m.vx = m.vy = 0; };
    const vu = YX.ouvert(); if (S.s) { avanceSeance(dt, now); if (vu) { YX.tourner(dt, S.s && S.s.la ? dx : 0); YX.suivre(dt); } return; }
    if (a && a.demande) { const o = autres().find((p) => { const b = ma(p); return b && b[0] === "o" && b[1] === a.i; }); if (o) { const b = o.ne; commencer({ c: b[2] | 0, d: b[3] | 0, b: b[4] | 0 }, { surprise: true, de: o.name || "?" }); return; } }
    if (a) { fixe(); m.dir = a.k === "poste" ? DIR_ANGLE[((Math.round(S.ang[a.i]) % 8) + 8) % 8] : 1; if (vu ? dy && now - a.t > 350 : (dx || dy) && now - a.t > 350) lever(); else if (vu) YX.tourner(dt, dx); if (vu) YX.suivre(dt); h.position(); return; }
    if (vu) { const dehors_ = YX.marcher(dt, dx, dy); YX.suivre(dt); h.position(); if (dehors_) h.quitter(); return; }
    const l = Math.hypot(dx, dy); if (l) { S.entre = 0; const v = h.court() ? COURSE : VITESSE, [x, y] = pied(m), [nx, ny] = M.pas(x, y, dx / l * v * dt, dy / l * v * dt), fait = Math.hypot(nx - x, ny - y) / dt; place(nx, ny); m.vx = dx / l * v; m.vy = dy / l * v; m.moving = fait > 0.3; m.animT = m.moving ? (m.animT || 0) + dt * 9 * (v > 5 ? 1.2 : 1) : 0; m.dir = dx ? (dx > 0 ? 3 : 2) : dy > 0 ? 0 : 1; if (dy > 0 && ny > M.SORTIE.y - 0.4 && Math.abs(nx - M.SORTIE.x) < M.SORTIE.l / 2) h.quitter(); if (m.moving) { S.pasD = (S.pasD || 0) + fait * dt; if (S.pasD > 1.15) { S.pasD = 0; nefSon("pas", 1.05 + Math.random() * 0.2, 0.9); } } } else fixe(); h.position();
  }
  function asseoir(k, i) { const m = moi(), [x, y] = pied(m), q = k === "poste" ? ASSIS.poste[i] : [M.SIEGES[i].x, M.SIEGES[i].y]; S.act = { k, i, de: k === "poste" ? PRES.poste[i] : [x, y], t: performance.now() }; S.entre = 0; place(...q); m.dir = 1; m.moving = false; m.vx = m.vy = 0; m.animT = 0; nefSon("chaise", 1, 0.7); h.poste(); }
  function lever() { const a = S.act; if (!a || a.k === "seance") return; place(...a.de); S.act = null; S.fini = null; nefSon("chaise", 1, 0.5); h.poste(); }

  /* ── CE QUE LES AUTRES REÇOIVENT ── */
  const pub = () => { const s = S.s, a = S.act; if (s) return ["c", s.poste, s.i, s.qui, s.cand.c, s.cand.d, s.cand.b, s.avant.c, s.avant.d, s.avant.b, (s.la ? 1 : 0) | (s.surprise ? 2 : 0)]; if (S.offre) return ["o", S.offre.poste, S.offre.c, S.offre.d, S.offre.b, a && a.k === "assis" ? a.i : -1]; if (!a) return null; return a.k === "poste" ? [a.demande ? "q" : "p", a.i] : ["a", a.i]; }, cle = () => { const p = pub(); return p ? p.join() : ""; };

  /* ── CE QUE E FERAIT ICI ── */
  const pris = (k, i) => autres().some((p) => { const b = ma(p); return b && (k === "poste" ? "pqc".includes(b[0]) && b[1] === i : (b[0] === "a" && b[1] === i) || (b[0] === "o" && b[5] === i)); }) || (k === "assis" && habitues().some((v) => v[4] === i));
  const demandeur = () => autres().find((p) => { const b = ma(p); return b && b[0] === "q"; });
  function pres() {
    const a = S.act, d_ = !S.offre && demandeur(); if (S.s) return S.s.vite || S.s.paye ? null : { k: "slVite" }; if (a && a.k === "poste") return a.demande ? { k: "slSeul" } : h.ouvert() ? { k: a.fin ? "slEncore" : "slCatalogue" } : { k: "slLever" }; if (d_) return { k: "slAmi", p: d_ }; if (a) return { k: "slLever" };
    const [x, y] = pied(moi()), Q = [], add = (k, q, r, o) => { const d = Math.hypot(q.x - x, q.y - y); if (YX.ouvert()) r *= 1.25; if (d < r) Q.push({ k, d: d / r, x: q.x, y: q.y, ...o }); };
    add("slSortir", M.SORTIE, 1.25); M.POSTES.forEach((p, i) => { if (!pris("poste", i)) add("slFauteuil", p, 1.55, { i }); }); if (S.fr && !S.fr.moving) add("slFroufrou", S.fr, 1.5); if (S.li) add("slLison", S.li, 1.35); add("slPompon", M.COUSSIN, 1.25); add("slGazette", M.GAZETTES, 0.95); for (const v of habitues()) add("slHabitue", siegeHab(v), 1.5, { id: v[0] }); M.SIEGES.forEach((s, i) => { if (!pris("assis", i)) add("slAsseoir", s, 1.05, { i }); }); if (YX.ouvert()) return YX.enFace(Q); Q.sort((p, q) => p.d - q.d); return Q[0] || null;
  }
  function E() {
    const q = pres(), m = moi(); if (!q) return; const [x, y] = pied(m), face = (p) => { m.dir = dirDe(p.x - x, p.y - y); m.moving = false; m.animT = 0; if (YX.ouvert()) YX.regarde(Math.atan2(p.y - y, p.x - x), q.k === "slPompon" ? -0.55 : 0); };
    if (q.k === "slVite") { S.s.vite = true; return; } if (q.k === "slSortir") return h.quitter(); if (q.k === "slLever") return lever(); if (q.k === "slSeul") { S.act.demande = false; h.poste(); return; }
    if (q.k === "slCatalogue" || q.k === "slEncore") { S.act.fin = false; S.fini = null; h.catalogue(null); return; } if (q.k === "slAmi") { h.catalogue({ id: q.p.id, nom: q.p.name || "?", genre: q.p.gender, tenue: q.p.outfit, poste: q.p.ne[1] }); return; }
    if (q.k === "slFauteuil") { asseoir("poste", q.i); if (h.ouvert()) setTimeout(() => { if (S.act && S.act.k === "poste" && !S.act.demande && moi().zone === "salon" && !h.bloque()) h.catalogue(null); }, 900); else dit("froufrou", L().tard); return; }
    if (q.k === "slAsseoir") return asseoir("assis", q.i); if (q.k === "slFroufrou") { face(q); dit("froufrou", un(L().bavarde)); return; } if (q.k === "slLison") { face(q); dit("lison", un(S.meches.length ? L().lisonBalai : L().lison)); return; } if (q.k === "slHabitue") { face(q); dit(q.id, un(L().habitues[q.id])); return; }
    if (q.k === "slPompon") { face(q); S.caresse = performance.now(); son("caniche", 0.95 + 0.1 * Math.random(), 0.7); if (S.teinte) dit("pompon", L().pomponTeint); return; } if (q.k === "slGazette") { face(q); nefSon("page", 1, 0.9); h.toast(un(L().gazettes)); }
  }
  /* Ce que le catalogue demande : la séance, la carte blanche, laisser l'ami choisir, et choisir pour lui. */
  function act(k, v) {
    if (k === "yeux" || k === "revenir") yeux(); else if (k === "agir") E(); else if (k === "seance") commencer(v); else if (k === "blanche") carteBlanche(); else if (k === "laisser") { if (S.act && S.act.k === "poste") { S.act.demande = true; dit("froufrou", L().complot); h.poste(); } } else if (k === "offrir") { S.offre = { ...v, t: performance.now() }; son("tissu"); h.poste(); }
  }
  const amis = () => autres().filter((p) => { const b = ma(p); return !b || !"cq".includes(b[0]); }).map((p) => p.name || "?");
  /* Ce que `SalonHud.js` montre. */
  const vm = () => { const vue = YX.ouvert(), u = vue ? +S.yeux.u.toFixed(1) : 0; return { peut: YX.peut(), vue, u, assis: !!(S.act || S.s), seance: !!S.s, geste: vue && u >= 1 && !S.yeux.fin ? (pres() || {}).k || null : null }; };
  function touche(code, bas, rep) { if (bas && code === "KeyV") { if (!rep) yeux(); return true; } if (!bas || rep || code !== "Escape") return false; if (YX.ouvert() && !S.act && !S.s) { YX.fermer(); return true; } if (S.s) { if (S.s.paye) return true; arreter(); return true; } if (S.act) { lever(); return true; } return false; }

  /* ── LA CAMÉRA ── */
  const auto = () => clamp(Math.floor(Math.min(canvas.height / (T * 15), canvas.width / (T * 17))), canvas.height >= 560 ? 2 : 1, 4), souhait = () => clamp(auto() + S.zoomD, 1, 5), but = () => (S.s || (S.act && S.act.k === "poste") ? clamp(souhait() + 1, 1, 6) : souhait());
  function zoomer(d) { const t = performance.now(); if (d && t - (S.zoomT || 0) < 140) return; S.zoomT = t; S.zoomD = d ? clamp(souhait() + d, 1, 5) - auto() : 0; }
  function cran(manuel, dt = 0.016) { void manuel; const b = but(); if (!S.zv) S.zv = b; S.zv += (b - S.zv) * Math.min(1, dt * 3.2); if (Math.abs(b - S.zv) < 0.008) S.zv = b; return S.zv; }
  function camera(zm, dt) {
    const [x, y] = pied(moi()), vw = canvas.width / zm, vh = canvas.height / zm, pose = S.s || (S.act && S.act.k === "poste"), bx = x * T, by = (y - (pose && Math.abs(y - 8.4) < 1.5 ? 1.9 : 1.2)) * T; if (!S.cam) S.cam = [bx, by]; const f = Math.min(1, dt * 4.2); S.cam[0] += (bx - S.cam[0]) * f; S.cam[1] += (by - S.cam[1]) * f;
    const borne = (c, v, a0, a1) => (a1 - a0 <= v ? (a0 + a1 - v) / 2 : clamp(c - v / 2, a0, a1 - v)); return { x: borne(S.cam[0], vw, 1.6 * T, 22.4 * T), y: borne(S.cam[1], vh, 0.6 * T, 20.9 * T), vw, vh }      /* la barre d'outils couvre le bas : la porte doit rester au-dessus */;
  }

  /* ── L'IMAGE ── */
  const quelquun = (id, g, o, p, look) => ({ id: "sl:" + id, gender: g, outfit: o, x: p.x - CX, y: p.y - FY, dir: p.dir, moving: !!p.moving, animT: p.animT || 0, look: look || "" });
  const lookDe = (p, soi) => (soi ? (S.tete && S.tete.look != null ? S.tete.look : h.look(p.id)) : p.look || ""), parle = (id, now) => S.dit[id] && now - S.dit[id].t < dure(S.dit[id]);
  /* Ce qu'on porte sur la tête et les épaules pendant la séance. (x, y) : le milieu du crâne, en pixels d'art. */
  function dessusTete(s, x, y, now, dos) {
    const e = etapeDe(s.E, s.i), k = e.k, u = s.t > 0 ? s.u : 0, c = teinte(s.cand.d) || cheveux(s); if (k !== "fin" && k !== "bain") A.cape(ctx, x, y + 6, k === "cape" ? u * 1.4 : 1);
    if (k === "bain") A.mousse(ctx, x, y, u, now); else if (k === "coupe" && s.t > 0) { A.mechesQuiTombent(ctx, x, y, now, cheveux(s)); A.ciseaux(ctx, x, y, now); if (u > 0.93) A.serviette(ctx, x, y); }
    else if (k === "barbe") { A.serviette(ctx, x, y); if (!dos) A.mousseBarbe(ctx, x, y, u); if (s.t > 0) A.pinceau(ctx, x, y + 4, now, "#ffffff"); } else if (k === "couleur") { A.papillotes(ctx, x, y, u, c); if (s.t > 0) A.pinceau(ctx, x, y - 1, now, c); }
    else if (k === "voile") { if (u < 0.45) A.serviette(ctx, x, y); if (u > 0) A.poudre(ctx, x, y, u); } else if (k === "tour" || k === "fin") A.etincelles(ctx, x, y, now, k === "fin" ? 11 : 6);
  }
  const enServiette = (s) => { const i = s.i, k = s.E.slice(0, i).map((e) => e.k); return !k.includes("voile") && k.includes("bain"); };
  /* Quelqu'un : debout, assis à la banquette, au fauteuil, au bac, sous un casque. Rend { y, fn, r } : `r` peint son reflet. */
  function corps(p, look, soi, now, nk, zm) {
    const [x, y] = pied(p), b = soi ? pub() : ma(p), s = V.find((q) => (soi ? q.moi : !q.moi && q.id === p.id)), poste = b && "pqc".includes(b[0]) ? b[1] : -1, la = s ? s.la : poste >= 0 ? "poste" : null, nom = (X, Y) => { if (p.name) h.nom(p, soi, X * T, Y * T); };
    if (la === "poste") {
      const c = M.POSTES[poste], a = ((Math.round(S.ang[poste]) % 8) + 8) % 8, dir = DIR_ANGLE[a];
      const assis = (yy, d) => { const X = c.x * T, Y = (yy - 0.62) * T; if (d > 1) h.assisDeCote(p, look, X + (d === 3 ? -8 : -8), Y - 16, -1, d === 2); else h.assis(p, look, X - 8, Y - (d === 1 ? 9 : 10), d); return [X, Y - (d > 1 ? 13 : d === 1 ? 14.5 : 15.5)]; };
      const tout = (yy, d, r) => { const dos = a === 0 || a === 1 || a === 7, ch = () => A.fauteuil(ctx, zm, nk, poste, a, r); if (r ? !dos : dos) { const t = assis(yy, d); ch(); if (s) dessusTete(s, t[0], t[1], now, d === 1); } else { ch(); const t = assis(yy, d); if (s) dessusTete(s, t[0], t[1], now, d === 1); } };
      return { y: c.y + 0.45, fauteuil: poste, fn: () => { tout(c.y, dir, false); if (!s && !soi) nom(c.x, c.y + 1.75); }, r: [poste, c.y, () => tout(12 - c.y + 0.125, M.dirReflet(dir), true)] };
    }
    if (la === "bac") { const c = M.BACS[lieuDe("bac", s.poste)]; return { y: c.siege.y + c.siege.h + 0.02, fn: () => { const X = (c.x + 0.05) * T, Y = (c.y - 0.5) * T; ctx.save(); ctx.translate(X, Y); ctx.rotate(-0.95); h.assisDeCote(p, look, -8, -15, -1, false); A.cape(ctx, 0.5, -5.5, 1); ctx.restore(); const hx = X - 10.5, hy = Y - 5.5; dessusTete(s, hx, hy, now, false); } }; }
    const sous = (c) => { h.assisDeCote(p, look, c.x * T - 7, (c.y - 0.5) * T - 16, -1, true); return [c.x * T + 1, (c.y - 0.5) * T - 13]; };
    if (la === "casque") { const c = M.CASQUES[lieuDe("casque", s.poste)]; return { y: c.y + 0.3, fn: () => { const t = sous(c); dessusTete(s, t[0], t[1], now, false); } }; }
    if (b && (b[0] === "a" || (b[0] === "o" && b[5] >= 0)) && !s) { const q = M.SIEGES[b[0] === "a" ? b[1] : b[5]]; if (q) return { y: q.y + 0.05, fn: () => { h.assis(p, look, q.x * T - 8, (q.y - q.z) * T - 9, 1); nom(q.x, q.y - 2.1); } }; }
    const tete = s && !s.la && enServiette(s); return { y, fn: () => { h.perso({ ...p, look }, soi); if (tete) A.serviette(ctx, x * T, y * T - 17.5); }, r: y < 11.2 ? [x < 12 ? 0 : 1, y, () => { h.perso({ ...p, look, y: 12 - y - FY, dir: M.dirRefletRetourne(p.dir) }, soi); if (tete) A.serviette(ctx, x * T, (12 - y) * T - 17.5); }, x] : null };
  }
  function pnj(id, G, g, o, look, now) {
    const q = quelquun(id, g, o, G, look), geste = G.geste, x = G.x * T, y = G.y * T;
    return { y: G.y, fn: () => { h.perso(q, false); if (geste === "balai") A.balai(ctx, x, y, now, G.dir === 2 ? -1 : 1); if (geste === "chante" || (geste === "coupe" && now % 9000 < 5200)) A.notes(ctx, x + 3, y - 20, now); if (geste === "fin") A.larmes(ctx, x, y - 16, now); }, r: G.y < 11.2 ? [G.x < 12 ? 0 : 1, G.y, () => h.perso({ ...q, y: 12 - G.y - FY, dir: M.dirRefletRetourne(G.dir) }, false), G.x] : null };
  }
  const attente = () => ({ dessin: A.soleilDeco, titre: L().charge, mots: L().attente, k: S.mot });
  function frame(now, dt) {
    dt = Math.min(dt, 0.05); const m = moi(), zm = h.zoom(), amb = h.ambiance(), nk = amb.nuit, W = canvas.width, H = canvas.height; for (const p of autres()) h.avance(p, dt); if (m.zone !== "salon") return;
    if (YX.ouvert() && S.yeux.u >= 1 && !S.yeux.fin && S.voile <= 0) { if (YX.peindre(now)) { dessusVue(now); return; } }
    const cam = camera(zm, dt), vue = { x0: cam.x / T, y0: cam.y / T, x1: (cam.x + cam.vw) / T, y1: (cam.y + cam.vh) / T }, la = A.charger(zm, nk, vue, S.voile > 0.98); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = "#120d14"; ctx.fillRect(0, 0, W, H); const monde = () => { ctx.setTransform(zm, 0, 0, zm, -Math.round(cam.x * zm), -Math.round(cam.y * zm)); ctx.imageSmoothingEnabled = false; }; monde(); A.fond(ctx, zm, nk);
   
    const D = [], mets = (q) => { if (q) D.push(q); }; A.debout(D, ctx, zm, nk);
    mets(pnj("froufrou", S.fr, "m", 0, "froufrou", now)); mets(pnj("lison", S.li, "f", 2, C.hairLook({ c: 2, d: 3, b: 0 }), now));
    for (const v of habitues()) { const s = siegeHab(v), q = quelquun(v[0], v[1], v[2], { ...s, dir: 1 }, C.hairLook(v[3])); mets(v[4] === "casque" ? { y: s.y + 0.3, fn: () => h.assisDeCote(q, q.look, s.x * T - 7, (s.y - 0.5) * T - 16, -1, true) } : { y: s.y + 0.05, fn: () => h.assis(q, q.look, s.x * T - 8, (s.y - s.z) * T - 9, 1) }); }
    for (const p of autres()) mets(corps(p, lookDe(p, false), false, now, nk, zm)); { const l = lookDe(m, true); mets(corps({ ...m, look: l }, l, true, now, nk, zm)); }
    for (let i = 0; i < 2; i++) if (!D.some((q) => q.fauteuil === i)) D.push({ y: M.POSTES[i].y + 0.45, fn: () => A.fauteuil(ctx, zm, nk, i, S.ang[i], false), r: [i, M.POSTES[i].y, () => A.fauteuil(ctx, zm, nk, i, S.ang[i], true)] });
    { const c = M.COUSSIN, joie = S.caresse && now - S.caresse < 2600 ? 1 : 0, [mx, my] = pied(m), pr = Math.hypot(mx - c.x, my - c.y) < 3.2; if (actif("salonVie")) D.push({ y: c.y + 0.3, fn: () => { A.pompon(ctx, c.x * T, (c.y - 0.06) * T, now, { joie, dort: !joie && !pr, regarde: mx < c.x ? -1 : 1 }, teinte(S.teinte)); if (joie) A.coeurs(ctx, c.x * T, c.y * T - 14, now - S.caresse); } }); }
    /* les glaces : le plus loin de nous d'abord, c'est-à-dire ce qui est le plus au sud de la salle */
    for (let i = 0; i < 2; i++) { const R = D.filter((q) => q.r && q.r[0] === i).sort((a, b) => b.r[1] - a.r[1]), g = M.POSTES[i].x; A.glace(ctx, i, nk, () => { for (const q of R) { const ax = q.r[3] != null ? q.r[3] : g; if (Math.abs(ax - g) > 2.2) continue; ctx.save(); if (q.r[3] != null) { ctx.translate(2 * ax * T, 0); ctx.scale(-1, 1); } h.reflet(q.r[2]); ctx.restore(); } }); const s = surprise(i); if (s) { const e = etapeDe(s.E, s.i).k; A.drap(ctx, i, ["tour", "fin"].includes(e) ? 1 : e === "voile" ? doux((s.u - 0.35) / 0.65) : 0, now); } }
    A.horloge(ctx, amb.min); for (const q of S.meches) A.meche(ctx, q);
    D.sort((p, q) => p.y - q.y); h.noms.ouvrir(); for (const q of D) { try { q.fn(); } catch (e) { console.error("[SALON] dessin ignoré", e); } } monde(); h.noms.fermer(); monde();
    for (const [id, q] of Object.entries(S.dit)) { if (!parle(id, now)) { delete S.dit[id]; continue; } const v = HABITUES.find((e) => e[0] === id), o = id === "froufrou" ? S.fr : id === "lison" ? S.li : id === "pompon" ? { x: M.COUSSIN.x, y: M.COUSSIN.y + 0.9 } : v ? siegeHab(v) : null; if (!o) continue; const pose = id === "froufrou" || id === "lison" ? V.some((s) => s.la === "poste" && Math.hypot(M.POSTES[s.poste].x - o.x, 9 - o.y) < 2) || (S.act && S.act.k === "poste" && Math.abs(M.POSTES[S.act.i].x - o.x) < 2) : false, bx = (o.x + (pose ? 1.25 : 0)) * T, by = (o.y - 2.0) * T, k = Math.max(1, 2 / zm); ctx.save(); ctx.translate(bx * (1 - k), by * (1 - k)); ctx.scale(k, k); h.bulle(q.txt, bx, by, Math.ceil((now - q.t) / 22)); ctx.restore(); }
    ctx.setTransform(1, 0, 0, 1, 0, 0); { const g = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.45, W / 2, H / 2, Math.hypot(W, H) * 0.58); g.addColorStop(0, "rgba(18,8,16,0)"); g.addColorStop(1, `rgba(18,8,16,${(0.16 + 0.14 * nk).toFixed(3)})`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
    S.la = +la.toFixed(2); S.attend = la === 2 ? 0 : S.attend + dt; const ok = la === 2 || (la === 1 && (S.voile < 1 || S.attend > 1.2)) || (la < 1 && (S.voile < 0.02 || (la >= 0.6 && S.attend > 25))); S.voile = clamp(S.voile + (ok ? -dt * 1.8 : dt * 4), 0, 1); if (S.voile > 0) { if (S.attT == null) { S.attT = now; S.attU = 0; } S.attU += ((la < 1 ? la * 0.92 : 1) - S.attU) * Math.min(1, dt * 7); peindreAttente(ctx, W, H, attente(), S.attU, now - S.attT, S.voile); } else S.attT = null;
    if (YX.ouvert()) { if (S.voile < 0.3) YX.peindre(now); dessusVue(now); return; }
    if (S.voile < 0.02 && la === 2 && now - (S.vuT || 0) > 3500) YX.eveiller(); const q = pres(); h.invite(q && S.voile < 0.1 ? q.k : null);
  }
  /* Par-dessus la vue en 3D : les bulles, au-dessus des têtes ou de leur reflet ; et, si elle tarde, le soleil de l'attente. */
  function dessusVue(now) {
    const W = canvas.width, H = canvas.height; h.invite(null); ctx.setTransform(1, 0, 0, 1, 0, 0); if (YX.enAttente()) { const r = Math.min(W, H) * 0.045; S.vuA = Math.max(S.vuA || 0, YX.avance()); ctx.fillStyle = "rgba(24,12,26,.72)"; ctx.beginPath(); ctx.arc(W / 2, H * 0.82, r * 1.5, 0, 7); ctx.fill(); A.soleilDeco(ctx, W / 2, H * 0.82, r, S.vuA, now); } else S.vuA = 0;
    if (!YX.ouvert() || S.yeux.u < 1) return;
    const mis = [], rang = (id) => (id === "froufrou" ? 0 : id === "lison" ? 1 : 2);      // Froufrou d'abord ; une bulle qui en couvrirait une autre attend
    for (const [id, q] of Object.entries(S.dit).sort((a, b) => rang(a[0]) - rang(b[0]))) { if (!parle(id, now)) { delete S.dit[id]; continue; } const v = HABITUES.find((e) => e[0] === id), f = YX.FIG.get("sl" + id), o = f ? f.q : id === "pompon" ? M.COUSSIN : v ? siegeHab(v) : null; if (!o) continue; const s = YX.bulle(o.x, o.y, id === "pompon" ? 1.0 : v ? 2.05 : 2.32), e = clamp(W / 420, 2, 4); if (mis.some((p) => Math.abs(p[0] - s[0]) < 105 * e && Math.abs(p[1] - s[1]) < 48 * e)) continue; mis.push(s); ctx.setTransform(e, 0, 0, e, 0, 0); h.bulle(q.txt, clamp(s[0] / e, 40, W / e - 40), clamp(s[1] / e, 44, H / e - 34), Math.ceil((now - q.t) / 22)); } ctx.setTransform(1, 0, 0, 1, 0, 0);
  }
  /* Devant la porte, en ville : ses images arrivent d'avance. */
  function dehors(now, devant) { if (moi().zone !== "town" || !devant || now - (S.chT || 0) < 250) return; S.chT = now; A.prechauffer(h.ambiance().nuit, souhait()); }
  if (typeof window !== "undefined") window.__slEtat = () => ({ voile: S.voile, la: S.la, act: S.act, s: S.s && { ...S.s, P: undefined }, V, fr: S.fr, li: S.li, pres: pres(), pied: pied(moi()), place, E, act_: act, S, commencer, yeux: YX.etat(), regarde: (l, t) => { YX.R.lacet = l; YX.R.tang = t; YX.Y.vise = null; YX.Y.tireT = performance.now(); } });      // le harnais
  return { S, vm, tirer: YX.tirer, entrer, sortir, update, frame, touche, E, pub, cle, act, amis, zoomer, cran, dehors, peutChoisir: () => !!(S.act && S.act.k === "poste") };
}
