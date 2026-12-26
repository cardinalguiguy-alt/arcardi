"use client";
/* =============================================================================
   orgueJeu.js — L'INSTRUMENT VIVANT (2026-12-25) : qui tient quelle touche, la pièce qui se joue, le rouleau qu'on enregistre, les autres.
   -----------------------------------------------------------------------------
   Il existe dès qu'on peut entendre l'orgue, console ouverte ou non : `ConsoleOrgue.js` n'en est que l'écran.
   ⚠️ UN SEUL CHEMIN VERS LE SON : tout passe par la mécanique (`creerMecanique`), qui sait quelles soupapes s'ouvrent. Mes doigts partent tout de
   suite ; ce qui est écrit d'avance (une pièce, un rouleau, les doigts d'un autre joueur) est donné au processeur 160 ms plus tôt, avec sa date
   exacte : le rythme ne dépend plus de la vitesse d'affichage. Ce qu'on VOIT (`vu`) attend, lui, la bonne date.
   ⚠️ LE RÉSEAU : les gestes partent par paquets (deux par seconde au plus, un toutes les deux secondes et demie pour une pièce), seulement si
   quelqu'un peut entendre. Un paquet porte des DURÉES depuis son début ; chacun date à la réception. Une pièce du cahier ne voyage pas :
   seul son nom part, chacun la joue chez soi.
   ========================================================================== */
import { ACCESSOIRES, ACCOUPLEMENTS, JEUX, PED, REGISTRATIONS, TIRANTS, coder, creerMecanique, dansEtendue, decoder, registration } from "./orgue";
import { accessoire, accorder, claquePiston, claqueTirant, claqueTouche, ecouter, fermerOrgue, orgueEnvoie, orgueEtat, ouvrirOrgue, pompe } from "./orgueSon";
import { barres, deballer, emballer, execution, horloge } from "./orguePartition";
import { PIECES, pieceDe } from "./orguePieces";

const AVANCE = 0.16, lire = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch { return d; } }, garder = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } };
const maintenant = () => performance.now() / 1000, mienne = (L) => (Array.isArray(L) ? L : []).map(deballer).filter(Boolean);

export function creerInstrument(h) {
  const S = { v: 0, temp: lire("arcardi_orgue_temp", "werck"), la: lire("arcardi_orgue_la", 440), boite: 1, vent: true, souplesse: 0.6, combi: lire("arcardi_orgue_combi", null) || REGISTRATIONS.slice(0, 10).map((r) => coder(new Set(r.t))), piston: -1, lec: null, rec: null, rouleaux: lire("arcardi_orgue_rouleaux", []), pieces: [...PIECES, ...mienne(lire("arcardi_orgue_pieces", []))], bougent: new Map(), vu: Array.from({ length: 4 }, () => new Map()), qui: null, autres: new Map(), sorti: [], sortiT: 0, dernier: 0, tribune: false };
  let quand = null, visu = [], minuteur = null; const change = () => { S.v++; };
  const M = creerMecanique((m) => {
    if (m.t === "acc") { const f = () => accessoire(m.id, m.on); if (quand != null) setTimeout(f, Math.max(0, quand - maintenant()) * 1000); else f(); return; }
    if (quand != null) { orgueEnvoie({ t: "file", l: [{ ...m, t: m.t, dans: Math.max(0, quand - maintenant()) }] }); if (m.t === "touche") visu.push([quand, m.d, m.k, m.on]); } else { orgueEnvoie(m); if (m.t === "touche") voir(m.d, m.k, m.on, maintenant()); }
  });
  const voir = (d, k, on, t) => { const V = S.vu[d]; V.set(k, { on: !!on, t }); if (V.size > 90) for (const [q, z] of V) if (!z.on && t - z.t > 1) V.delete(q); };
  const a = (t, f) => { const g = quand; quand = t; try { f(); } finally { quand = g; } };
  /* 2026-12-26 — on renonce à ce qui était écrit d'avance : le processeur et l'écran reviennent à ce qui est VRAIMENT enfoncé (le récit : `recoit`, public/orgue/tuyaux.js). À appeler APRÈS avoir relâché. */
  function aligner() { const B = M.etat(), t = maintenant(); visu = []; orgueEnvoie(M.juste()); S.vu.forEach((V, d) => { for (const [k, q] of V) if (q.on && !B[d].has(k)) voir(d, k, 0, t); for (const k of B[d]) if (!(V.get(k) || {}).on) voir(d, k, 1, t); }); }
  /* Un signe de vie par seconde tant que quelque chose sonne ; après un long silence (page gelée), l'état entier. */
  function veiller(t) { const d = t - (S.veilleT || 0); if (d < 1) return; S.veilleT = t; if (M.etat().some((x) => x.size)) orgueEnvoie(d > 4 ? M.juste() : { t: "veille" }); }
  /* ── MES GESTES ── */
  const note = (ev) => { const t = maintenant(); S.dernier = t; if (S.rec) S.rec.L.push([Math.round((t - S.rec.t0) * 1000), ...ev]); if (h.entendu && h.entendu()) { if (!S.sorti.length) S.sortiT = t; S.sorti.push([Math.round((t - S.sortiT) * 1000), ...ev]); } };
  /* 2026-12-25, Guillaume : « maintenir les sons aussi longtemps qu'on veut, ad vitam s'il faut ». `sous` : ce qui appuie sur chaque touche (une lettre, un doigt, le clavier MIDI) ; elle ne remonte que quand PLUS RIEN
     n'appuie (les deux rangées de l'ordinateur se recouvrent sur quelques notes : lever l'une coupait l'autre). `fixes` : les touches TENUES (« Tenir », Entrée), comme le plomb qu'un organiste pose sur une touche. */
  const sous = new Map(), fixes = new Set();
  function sonner(c, on, muet) { const d = Math.floor(c / 128), k = c % 128; if (!M.touche(d, k, on, "moi")) return; tourner(); if (!muet) claqueTouche(on); note([on ? 1 : 0, c]); if (on && S.lec) S.lec.frappe(d, k); }
  function touche(d, k, on, qui = "doigt") {
    if (!dansEtendue(d, k)) return; const c = d * 128 + k; let Q = sous.get(c);
    if (on) { if (!Q) sous.set(c, (Q = new Set())); if (Q.has(qui)) return; Q.add(qui); if (S.tenir && fixes.delete(c)) sonner(c, 0); else { if (S.tenir) fixes.add(c); sonner(c, 1); } }
    else { if (!Q || !Q.delete(qui)) return; if (Q.size) return; sous.delete(c); if (!fixes.has(c)) sonner(c, 0); }
  }
  /* Allumer « Tenir » garde aussi ce qui est déjà sous les doigts ; l'éteindre lève tout ce qu'aucun doigt n'appuie. Rejouer une note tenue la lève. */
  function tenir(on) { on = on == null ? !S.tenir : !!on; if (on === !!S.tenir) return; S.tenir = on; if (on) for (const c of sous.keys()) fixes.add(c); else { for (const c of fixes) if (!sous.has(c)) sonner(c, 0); fixes.clear(); } claquePiston(); change(); }
  /* On quitte la console : tout se lève, et les autres l'apprennent (avant, ils gardaient la note jusqu'au bout de leur délai). */
  function relacher() { S.tenir = false; for (const c of new Set([...sous.keys(), ...fixes])) sonner(c, 0, true); sous.clear(); fixes.clear(); M.relacher("moi"); }
  const tenues = () => { const L = []; M.tenues.forEach((N, d) => { for (const [k, q] of N) if (q.has("moi")) L.push(d * 128 + k); }); return L; };
  function tirer(id, on, muet) { const v = on == null ? !M.tirants.has(id) : on; if (id === "x_vent") return vent(!S.vent); if (!M.tirer(id, v)) return; if (!muet) claqueTirant(v); S.bougent.set(id, maintenant()); S.piston = -1; note([2, TIRANTS.indexOf(id) * 2 + (v ? 1 : 0)]); change(); }
  /* ⚠️ 2026-12-25 — `prive` : les jeux que l'organiste du village tire chez moi ne regardent que moi. Notés comme un geste de joueur, ils partaient chez les autres, qui croyaient le banc pris : à deux, chaque pièce se taisait vingt-cinq secondes à
     peine commencée (trouvé à deux clients, invisible seul). */
  function combinaison(L, muet, prive) { const V = L instanceof Set ? L : new Set(L), B = M.rappeler(V), t = maintenant(); B.forEach((q) => S.bougent.set(q, t)); if (B.length && !muet) { claquePiston(); B.slice(0, 6).forEach((q, i) => setTimeout(() => claqueTirant(V.has(q)), 12 + i * 17)); } if (B.length && !prive) note([3, ...coder(V)]); change(); }
  function piston(i, ecrire) { if (i === 10) { combinaison(new Set()); S.piston = -1; change(); return; } if (ecrire) { S.combi[i] = coder(M.tirants); garder("arcardi_orgue_combi", S.combi); claquePiston(); } else combinaison(decoder(S.combi[i])); S.piston = i; change(); }
  const boite = (v) => { v = Math.max(0, Math.min(1, v)); if (Math.abs(v - S.boite) < 0.004) return; S.boite = v; orgueEnvoie({ t: "boite", v }); const t = maintenant(); if (!S.boiteT || t - S.boiteT > 0.12) { S.boiteT = t; note([4, Math.round(v * 100)]); } };
  function vent(on) { S.vent = !!on; claqueTirant(on); orgueEnvoie({ t: "vent", moteur: S.vent }); S.bougent.set("x_vent", maintenant()); note([5, S.vent ? 1 : 0]); change(); }
  const pomper = () => { orgueEnvoie({ t: "vent", pompe: 0.16 }); pompe(); note([6, 0]); };
  const accord = (temp, la) => { if (temp) S.temp = temp; if (la) S.la = la; accorder(S.temp, S.la); garder("arcardi_orgue_temp", S.temp); garder("arcardi_orgue_la", S.la); note([7, S.temp, S.la]); change(); };
  const souplesse = (v) => { S.souplesse = v; orgueEnvoie({ t: "vent", souplesse: v }); change(); };
  /* ── CE QUI ARRIVE D'AILLEURS (un autre joueur, un rouleau) : un geste à une date donnée. ── */
  function geste(t, ev, qui) {
    const [c, x] = ev; if (c === 0 || c === 1) a(t, () => M.touche(Math.floor(x / 128), x % 128, c, qui)); else setTimeout(() => {
      if (c === 2) { const id = TIRANTS[x >> 1]; if (id && M.tirer(id, !!(x & 1))) { S.bougent.set(id, maintenant()); claqueTirant(x & 1); } } else if (c === 3) { M.rappeler(decoder(ev.slice(1))).forEach((q) => S.bougent.set(q, maintenant())); } else if (c === 4) { S.boite = x / 100; orgueEnvoie({ t: "boite", v: S.boite }); } else if (c === 5) { S.vent = !!x; orgueEnvoie({ t: "vent", moteur: S.vent }); } else if (c === 6) { orgueEnvoie({ t: "vent", pompe: 0.16 }); pompe(); } else if (c === 7) { S.temp = String(ev[1]); S.la = +ev[2] || 440; accorder(S.temp, S.la); } change();
    }, Math.max(0, (t - maintenant()) * 1000 - 20));
  }

  /* ── LA PIÈCE. mode : "ecoute" (l'orgue joue tout), "ensemble" (il joue les autres parties, en mesure), "attend" (il attend ma note). ── */
  function jouerPiece(P, o = {}) {
    arreter(true); const E = execution(P), H = horloge(P, o.vite || 1), plans = o.plans || P.parties.map((q) => q.plan), mes = new Set(o.mode === "ecoute" || !o.mode ? [] : o.mes || [0]), auto = [], aMoi = []; if (!o.garde) combinaison(registration(P.reg), true, !!o.loin);
    for (const n of E) { if (!dansEtendue(plans[n.p] == null ? 1 : plans[n.p], n.k)) continue; const t = H.sec(n.t); if (mes.has(n.p)) continue; auto.push([t, 1, plans[n.p], n.k], [Math.max(t + 0.03, H.sec(n.t + n.d)), 0, plans[n.p], n.k]); } auto.sort((x, y) => x[0] - y[0] || x[1] - y[1]);
    { const G = new Map(); for (const n of P.notes) if (mes.has(n.p)) { const t = H.sec(n.t); const c = Math.round(t * 50); if (!G.has(c)) G.set(c, { t, bat: n.t, K: [] }); G.get(c).K.push({ k: n.k, d: plans[n.p], p: n.p, fin: H.sec(n.t + n.d) }); } aMoi.push(...[...G.values()].sort((x, y) => x.t - y.t)); }
    const depart = o.de ? H.sec(o.de) : 0, R = { P, H, mode: o.mode || "ecoute", mes, plans, vite: o.vite || 1, pos: depart - (o.nu ? 0 : 0.9), t: maintenant(), i: 0, j: 0, w: 0, tenu: new Map(), frappes: [], juste: 0, faux: 0, rate: 0, pause: false, bloque: false, dur: H.sec(P.fin), qui: o.qui || "moi", loin: !!o.loin, garde: !!o.garde };
    while (R.i < auto.length && auto[R.i][0] < depart - 0.001) R.i++; while (R.w < aMoi.length && aMoi[R.w].t < depart - 0.001) R.w++;
    R.attendues = () => { const g = aMoi[R.w]; return g && (R.mode === "attend" || g.t - R.pos < 0.45) ? g.K : []; }; R.prochaine = () => aMoi[R.w];
    R.frappe = (d, k) => { const t = maintenant(); if (R.pause) return; R.frappes.push({ k, d, t, pos: R.pos }); if (R.frappes.length > 40) R.frappes.shift(); if (mes.size) { let ok = false; for (let q = R.w; q < Math.min(aMoi.length, R.w + 3); q++) if (Math.abs(aMoi[q].t - R.pos) < 0.6 / R.vite + 0.2 || q === R.w) if (aMoi[q].K.some((z) => z.k === k)) ok = true; if (!ok) R.faux++; } };
    R.pas = () => {
      const t = maintenant(), dt = Math.min(0.25, t - R.t); R.t = t; if (R.pause) return; let lim = Infinity;
      if (mes.size) {
        const g = aMoi[R.w]; if (g) {
          const rep = g.K.every((z) => R.frappes.some((f) => f.k === z.k && !f.pris && (R.mode === "attend" ? t - f.t < 2.5 && f.pos >= g.t - 0.6 : Math.abs(f.pos - g.t) < 0.22)));
          if (rep && R.pos > g.t - 0.35) { for (const z of g.K) { const f = R.frappes.find((q) => q.k === z.k && !q.pris); if (f) f.pris = 1; } R.juste += g.K.length; R.w++; R.bloque = false; } else if (R.mode === "ensemble" && R.pos > g.t + 0.24) { R.rate += g.K.length; R.w++; }
        }
        if (R.mode === "attend" && aMoi[R.w]) lim = aMoi[R.w].t;
      }
      R.pos += dt; if (R.pos >= lim) { R.pos = lim; R.bloque = true; }
      const hor = Math.min(R.pos + AVANCE, lim === Infinity ? Infinity : lim + 0.001); while (R.i < auto.length && auto[R.i][0] <= hor) { const [q, on, d, k] = auto[R.i++]; a(t + Math.max(0, q - R.pos), () => M.touche(d, k, on, "piece")); if (on) R.tenu.set(d * 128 + k, 1); else R.tenu.delete(d * 128 + k); if (!R.loin && !(PIECES.includes(P) && R.mode === "ecoute")) duo([on, d * 128 + k], t + Math.max(0, q - R.pos)); }
      if (R.pos > R.dur + 0.6 && R.i >= auto.length) { arreter(false); if (h.finPiece && !R.loin) h.finPiece(P, R); }
    };
    S.lec = R; S.fini = null; if (!R.loin && PIECES.includes(P) && R.mode === "ecoute" && h.entendu && h.entendu()) h.envoie({ p: P.id, v: R.vite, de: o.de || 0, r: coder(M.tirants), c: [S.temp, S.la] }); tourner(); change(); return R;
  }
  /* Les notes que l'orgue joue pour moi partent aussi, par gros paquets, avec leur avance. */
  function duo(ev, t) { if (!h.entendu || !h.entendu()) return; if (!S.sorti.length) S.sortiT = maintenant(); S.sorti.push([Math.round((t - S.sortiT) * 1000), ...ev]); }
  function arreter(change2) { const R = S.lec; if (!R) return; S.lec = null; M.relacher("piece"); aligner(); if (!change2) S.fini = R.mes.size ? { titre: R.P.titre, en: R.P.en, juste: R.juste, faux: R.faux, rate: R.rate } : null; if (!R.loin && PIECES.includes(R.P) && R.mode === "ecoute" && h.entendu && h.entendu()) h.envoie({ p: "" }); change(); }
  function pause() { const R = S.lec; if (!R) return; R.pause = !R.pause; if (R.pause) { M.relacher("piece"); aligner(); R.rep = [...R.tenu.keys()]; } else { R.t = maintenant(); for (const c of R.rep || []) M.touche(Math.floor(c / 128), c % 128, 1, "piece"); } change(); }
  function allerA(bat) { const R = S.lec; if (!R) return; jouerPiece(R.P, { mode: R.mode, mes: [...R.mes], plans: R.plans, vite: R.vite, garde: true, de: Math.max(0, bat), nu: false }); }

  /* ── LE ROULEAU : on s'enregistre, puis l'orgue rejoue ce qu'on a joué pendant qu'on descend l'écouter dans la nef. ── */
  function enregistrer() { if (S.rec) { const L = S.rec.L, d = Math.round((maintenant() - S.rec.t0) * 1000); const r = S.rec; S.rec = null; if (L.length > 2) { const R = { id: Date.now().toString(36), nom: h.date ? h.date() : "", d, c: r.c, a: [S.temp, S.la], L }; S.rouleaux = [R, ...S.rouleaux].slice(0, 8); while (!garder("arcardi_orgue_rouleaux", S.rouleaux) && S.rouleaux.length > 1) S.rouleaux.pop(); } } else S.rec = { t0: maintenant(), L: [], c: coder(M.tirants) }; change(); }
  function rejouer(id) { const r = S.rouleaux.find((q) => q.id === id); if (!r) return; arreter(true); combinaison(decoder(r.c), true); accorder(r.a[0], r.a[1]); const t0 = maintenant() + 0.8; let i = 0; S.lec = { rouleau: r, P: null, mode: "rouleau", mes: new Set(), pos: 0, dur: r.d / 1000, attendues: () => [], frappe: () => {}, tenu: new Map(), pas: () => { const t = maintenant(); S.lec.pos = t - t0; while (i < r.L.length && r.L[i][0] / 1000 + t0 <= t + AVANCE) { const e = r.L[i++], q = e[0] / 1000 + t0; if (e[1] < 2) { a(q, () => M.touche(Math.floor(e[2] / 128), e[2] % 128, e[1], "piece")); duo([e[1], e[2]], q); } else { geste(q, e.slice(1), "piece"); duo(e.slice(1), q); } } if (S.lec.pos > r.d / 1000 + 0.6) arreter(false); } }; tourner(); change(); }
  const jeter = (id) => { S.rouleaux = S.rouleaux.filter((r) => r.id !== id); garder("arcardi_orgue_rouleaux", S.rouleaux); change(); };

  /* ── LES PIÈCES APPORTÉES ── */
  function ajouter(P) { P.id = "m" + Date.now().toString(36) + (S.pieces.length % 36).toString(36); S.pieces = [...S.pieces, P]; const L = S.pieces.filter((q) => !PIECES.includes(q)).map(emballer); const ok = garder("arcardi_orgue_pieces", L); change(); return ok; }
  function retirer(id) { S.pieces = S.pieces.filter((q) => q.id !== id || PIECES.includes(q)); garder("arcardi_orgue_pieces", S.pieces.filter((q) => !PIECES.includes(q)).map(emballer)); change(); }

  /* ── L'HORLOGE : vingt-cinq fois par seconde, tant qu'il se passe quelque chose. ── */
  function pas() { const t = maintenant(); if (S.lec) S.lec.pas(); if (visu.length) { visu.sort((x, y) => x[0] - y[0]); while (visu.length && visu[0][0] <= t) { const [q, d, k, on] = visu.shift(); voir(d, k, on, q); } } expedier(t); battre(t); veiller(t); }
  function tourner() { if (minuteur) return; minuteur = setInterval(pas, 40); }
  /* Un paquet : { e: [[ms depuis le début, geste…]…], a: l'âge du début en ms, r: la registration de temps en temps }. */
  function expedier(t) { if (!S.sorti.length) return; const seul = S.lec && !S.lec.mes.size, age = t - S.sortiT; if (age < (seul ? 1.2 : 0.45) && S.sorti.length < 220) return; const e = S.sorti; S.sorti = []; if (!h.entendu || !h.entendu()) return; S.np = (S.np || 0) + 1; S.envoiT = t; S.confirme = true; h.envoie({ e, a: Math.round(age * 1000), ...(S.lec ? {} : { h: tenues() }), ...(S.np % 8 === 1 ? { r: coder(M.tirants), b: Math.round(S.boite * 100), c: [S.temp, S.la] } : {}) }); }
  /* 2026-12-25 — UNE NOTE TENUE NE S'ARRÊTE PLUS CHEZ LES AUTRES (elle s'y taisait au bout de neuf secondes sans geste). Tant que quelque chose sonne : un battement toutes les neuf secondes ; après le dernier relâchement : une
     confirmation, au cas où le paquet s'est perdu. `h` : la liste de ce que je tiens ; qui la reçoit s'y conforme. Rien ne part si personne n'écoute. */
  const etatEntier = () => ({ e: [], a: 0, ...(S.lec ? {} : { h: tenues() }), r: coder(M.tirants), b: Math.round(S.boite * 100), c: [S.temp, S.la] });
  function battre(t) {
    if (S.sorti.length || t - (S.envoiT || 0) < 1.5 || !h.entendu || !h.entendu()) return; const R = S.lec; if (R && !R.mes.size && R.mode !== "rouleau") return;
    const tient = tenues().length > 0 || (!!R && R.tenu.size > 0); if (tient ? t - (S.envoiT || 0) > 9 : S.confirme) { S.envoiT = t; S.confirme = tient; h.envoie(tient ? etatEntier() : { e: [], a: 0, ...(R ? {} : { h: [] }) }); }
  }
  /* Quelqu'un entre pendant que je tiens un accord : il le reçoit tout de suite. */
  const saluer = () => { if (!S.lec && tenues().length && h.entendu && h.entendu()) { S.envoiT = maintenant(); S.confirme = true; h.envoie(etatEntier()); } };
  /* Reçu de `id`. Le retard de lecture (0,55 s) absorbe la gigue du réseau ; il est tenu tant que l'autre joue (le rythme ne bouge pas). */
  function recu(id, m) {
    ouvrirOrgue(); tourner(); const t = maintenant(), qui = "j" + id; let A = S.autres.get(id); if (!A) S.autres.set(id, (A = { t0: 0, dern: 0 }));
    if (m.p != null) { if (!m.p) { if (S.lec && S.lec.loin) arreter(true); return; } const P = pieceDe(m.p); if (!P) return; if (S.lec && !S.lec.loin) return; if (m.r) M.rappeler(decoder(m.r)); if (m.c) accorder(m.c[0], m.c[1]); jouerPiece(P, { mode: "ecoute", vite: +m.v || 1, de: +m.de || 0, garde: true, loin: true, qui: id }); return; }
    if (!Array.isArray(m.e)) return; if (m.r) { M.rappeler(decoder(m.r)); if (m.b != null) { S.boite = m.b / 100; orgueEnvoie({ t: "boite", v: S.boite }); } if (m.c) { S.temp = m.c[0]; S.la = m.c[1]; accorder(S.temp, S.la); } change(); }
    const deb = t - (+m.a || 0) / 1000; if (t - A.dern > 3) A.d = 0.55; A.dern = t; if (deb + A.d < t - (+m.a || 0) / 1000 + 0.05) A.d = 0.55; const base = deb + A.d + 0.0; for (const e of m.e.slice(0, 600)) geste(Math.max(t, base + (e[0] | 0) / 1000), e.slice(1), qui);
    if (Array.isArray(m.h)) { const H = new Set(m.h.slice(0, 160).map(Number)), z = m.e.length ? m.e[Math.min(599, m.e.length - 1)][0] | 0 : 0, fin = Math.max(t, base + z / 1000 + 0.01); a(fin, () => { M.tenues.forEach((N, d) => { for (const [k, q] of [...N]) if (q.has(qui) && !H.has(d * 128 + k)) M.touche(d, k, 0, qui); }); for (const c of H) if (c >= 0 && c < 512) M.touche(Math.floor(c / 128), c % 128, 1, qui); }); }
    clearTimeout(A.fin); A.fin = setTimeout(() => { M.relacher(qui); }, 24000);   /* deux battements manqués : il est parti */ S.dernier = t; change();
  }
  const parti = (id) => { M.relacher("j" + id); if (S.lec && S.lec.loin && S.lec.qui === id) arreter(true); };
  /* La console s'ouvre : l'instrument reprend l'état du dernier organiste (les tirants restent où on les laisse). */
  function ouvrir() { tourner(); return ouvrirOrgue().then((ok) => { if (ok) { orgueEnvoie(M.tout()); accorder(S.temp, S.la); orgueEnvoie([{ t: "boite", v: S.boite }, { t: "vent", moteur: S.vent, souplesse: S.souplesse }]); } if (!M.tirants.size) combinaison(registration("fonds"), true, true); S.piston = 0; change(); return ok; }); }
  /* On quitte le jeu : tout se lève, l'horloge s'arrête. Sans cela la pièce continuait dans le salon, et l'instrument d'une seconde partie se disputait les tuyaux avec le premier (2026-12-26). */
  function eteindre() { arreter(true); relacher(); M.relacher(); S.rec = null; S.sorti = []; aligner(); fermerOrgue(); clearInterval(minuteur); minuteur = null; }
  const sonne = () => maintenant() - S.dernier < 6 || !!S.lec || M.etat().some((x) => x.size);
  function dormir() { if (sonne()) return; clearInterval(minuteur); minuteur = null; }
  return { S, M, registre: () => coder(M.tirants), touche, tirer, combinaison, piston, boite, vent, pomper, accord, souplesse, jouerPiece, arreter, pause, allerA, enregistrer, rejouer, jeter, ajouter, retirer, recu, parti, ouvrir, eteindre, sonne, dormir, ecouter, etat: orgueEtat, relacher, tenir, saluer, barres, voyants: { JEUX, ACCOUPLEMENTS, ACCESSOIRES, PED } };
}
