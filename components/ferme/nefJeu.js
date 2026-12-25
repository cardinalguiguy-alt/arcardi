"use client";
/* =============================================================================
   nefJeu.js — LA CATHÉDRALE, EN JEU (2026-12-25) : marcher, s'asseoir et lever les yeux, prier, suivre le labyrinthe, regarder les portraits, monter à l'orgue.
   -----------------------------------------------------------------------------
   `creerNef(h)` : le jeu prête ses fonctions de dessin et de réseau (`h`, le contrat des bains), et rien de son état. Le plan : `nef.js` ; l'image : `nefArt.js`.
   · CE QUI VOYAGE : ma position, comme partout, et mon geste (`pub`) ; la musique de l'orgue, par paquets, et seulement si quelqu'un peut l'entendre ; l'étape de la
     visite. L'heure, la lumière, les habitués, l'organiste qui répète, l'horloge : DÉDUITS chez chacun (CLAUDE.md §3).
   · L'INSTRUMENT (`orgueJeu.js`) SURVIT à la console : on peut lancer une pièce, descendre et l'écouter depuis la nef, ou depuis le parvis (`dehors`).
   · S'ASSEOIR, C'EST LEVER LES YEUX : une vue à 360° (`A.creerRegard`), tournée au doigt, à la souris ou aux flèches. E, on se relève.
   ========================================================================== */
import * as N from "./nef";
import * as G from "./nefVisite";
import * as A from "./nefArt";
import { nefSon, nefFond, nefSilence } from "./sonNef";
import { creerVisiteNef } from "./nefVisiteJeu";
import { creerInstrument } from "./orgueJeu";
import { PIECES, pieceDe } from "./orguePieces";
import { horloge as tempo } from "./orguePartition";
import { ecouter } from "./orgueSon";
import * as FG from "./nefFigures";
import * as FC from "./fermeConstants";
import { lookHair } from "./coiffureArt";
const T = 16, clamp = (v, a, b) => (v < a ? a : v > b ? b : v), doux = (u) => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); }, tour = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const VITESSE = 4.6, COURSE = 6.6, LABY_V = 3.1, ENTREE_LABY = () => N.surFil(0);

export function creerNef(h) {
  const { C, ctx, canvas } = h, CX = C.footX(0), FY = C.footY(0), RG = (h.avant && h.avant.RG) || A.creerRegard();
  const S = { act: null, choix: null, cam: null, voile: 1, noir: 0, fil: 0, filK: 0, filMax: 0, dit: {}, vuT: 0, haut: 0, immobile: 0, cierge: -1e9, ciergeN: 0, eau: -1e9, sonT: 0, tx: 0, console: false, heure: -1, etoile: 0, note: 0, autresLa: "", benoit: null, ferme: 0 };
  if (h.avant) Object.assign(S, h.avant.S);
  const moi = () => h.me(), pied = (p) => [p.x + CX, p.y + FY], place = (x, y) => { const m = moi(); m.x = x - CX; m.y = y - FY; };
  const autres = () => [...h.players().values()].filter((p) => p.zone === "nef" && !p.sleeping), loin = (x, y) => { const [a, b] = pied(moi()); return clamp(1.15 - Math.hypot(a - x, b - y) / 34, 0.12, 1); }, son = (n, k = 1, l = 1) => nefSon(n, k, l), L = () => h.L();
  const dit = (id, txt) => { S.dit[id] = { t: performance.now(), txt }; }, dure = (q) => 2600 + q.txt.length * 52, parle = (id, now) => { const q = S.dit[id]; return !!q && now - q.t < q.txt.length * 24; };

  /* ── L'INSTRUMENT ── un par joueur ; il se tait tant que personne ne joue. */
  const entendu = () => { for (const p of h.players().values()) if (!p.sleeping && (p.zone === "nef" || (p.zone === "town" && h.parvis(p) > 0) || (p.zone === "court" && h.auClocher(p)))) return true; return false; };
  const I = (h.avant && h.avant.I) || creerInstrument({ entendu: () => S.entendu && S.entendu(), envoie: (m) => S.envoie && S.envoie(m) }); S.entendu = entendu; S.envoie = (m) => h.demande({ kind: "nef", act: "orgue", m });   // l'effet du jeu se remonte quand on devient l'hôte : l'instrument, lui, continue
  const auBanc = () => autres().find((p) => p.ne && p.ne[0] === "o") || null, joueurA = () => (S.act && S.act.k === "orgue" ? moi() : auBanc());
  /* MAÎTRE AUGUSTIN répète à ses heures, tant que personne ne veut le banc. Chacun le joue chez soi, au même endroit du même morceau : son programme se prend donc dans les pièces
     de l'église (`PIECES`), jamais dans le cahier du joueur, où chacun a pu ajouter les siennes. */
  const durees = new Map(), duree = (id) => { let d = durees.get(id); if (d == null) { const P = pieceDe(id); d = P ? tempo(P, 1).sec(P.fin) : 0; durees.set(id, d); } return d; };
  function augustin(now) {
    const a = h.ambiance(), pris = !!joueurA(); if (pris) S.prisT = now; const q = !pris && now - (S.prisT || -1e9) > 25000 && (!h.ajout || h.ajout("nefOrganiste") !== false) ? G.organisteA(a.min, h.jour(), C.DAY_REAL_MS / 1000 / (C.DAY_END_MIN - C.DAY_START_MIN), duree) : null;
    S.augustin = !!q; if (!q) { if (S.benoit != null) { S.benoit = null; if (I.S.lec && I.S.lec.qui === "augustin") I.arreter(true); } return; }
    if (I.S.lec && I.S.lec.qui !== "augustin") return; if (S.benoit === q.no) return; const P = pieceDe(q.id); if (!P) return;
    S.benoit = q.no; if (q.s > duree(q.id) - 4) return; I.ouvrir(); I.jouerPiece(P, { mode: "ecoute", vite: 1, de: q.s < 3 ? 0 : tempo(P, 1).bat(q.s), loin: true, qui: "augustin" });
  }
  const organiste = () => !!S.augustin && !joueurA();
  /* La musique d'un autre : reçue de l'hôte. Une pièce lancée ne vient qu'une fois ; qui arrive au milieu la reçoit du joueur (`rejoindre`). */
  function musique(q) { const m = moi(); if (!q || String(q.de) === String(m.id)) return; if (m.zone !== "nef" && !(m.zone === "town" && h.parvis(m) > 0) && !(m.zone === "court" && h.auClocher(m))) return; if (S.benoit != null && I.S.lec && I.S.lec.qui === "augustin") { I.arreter(true); S.benoit = null; } S.prisT = performance.now(); I.recu(String(q.de), q.m || {}); oreille(performance.now(), true); }
  function rejoindre() { const l = [...h.players().values()].filter((p) => p.zone === "nef" || (p.zone === "town" && h.parvis(p) > 0)).map((p) => p.id).sort().join(","); if (l === S.autresLa) return; const neuf = l.split(",").some((id) => id && !S.autresLa.split(",").includes(id)); S.autresLa = l; const R = I.S.lec; if (neuf) I.saluer(); if (neuf && R && !R.loin && R.mode === "ecoute" && !R.pause) { let lo = 0, hi = R.P.fin; for (let i = 0; i < 24; i++) { const mi = (lo + hi) / 2; if (R.H.sec(mi) < R.pos + 0.35) lo = mi; else hi = mi; } if (PIECES.includes(R.P)) h.demande({ kind: "nef", act: "orgue", m: { p: R.P.id, v: R.vite, de: Math.round(lo), r: I.registre() } }); } }
  /* D'où l'on écoute : quatre fois par seconde. */
  function oreille(now, force) { if (!force && now - S.sonT < 250) return; S.sonT = now; const m = moi(); if (m.zone === "nef") { if (S.act && S.act.k === "orgue") ecouter("console", 1); else ecouter(...N.oreille(...pied(m))); } else if (m.zone === "court") ecouter("clocher", 1); else { const k = m.zone === "town" ? h.parvis(m) : 0; if (k > 0) ecouter("parvis", k); else ecouter("loin", 1); } }
  /* Hors de l'église : l'orgue à travers les murs, si l'on est sur le parvis. Appelé par la boucle de la ville. */
  function dehors(now) { const m = moi(), pres = m.zone === "court" ? h.auClocher(m) : h.parvis(m) > 0; if (pres) augustin(now); else if (S.benoit != null) { S.benoit = null; if (I.S.lec && I.S.lec.qui === "augustin") I.arreter(true); } if (I.sonne()) oreille(now); rejoindre(); }

  /* ── ENTRER, SORTIR ── */
  function entrer(ou) {
    const m = moi(), now = performance.now(); Object.assign(S, { act: null, choix: null, voile: 1, noir: 0, cam: null, haut: 0, immobile: 0, filK: 0, fil: 0, offert: 0, ferme: 0, entre: 0, zv: 0 }); m.zone = "nef"; m.sitOn = null; m.seat = 0; if (ou === "clocher") { place(N.CLOCHER.x, N.CLOCHER.y + 1.6); m.dir = 0; } else { place(N.PORTE.x - 0.75, N.ARRIVEE.y); m.dir = 3; S.entre = now; if (now - S.vuT > 600000 || !S.vuT) S.descente = now; S.vuT = now; }
    m.moving = false; m.vx = m.vy = 0; S.ciergeN = h.cierges(); son("porte", 1, 0.8); A.image("portraits"); RG.ouvrir();   /* sous le noir : la carte graphique prépare la vue en 3D ici plutôt qu'au premier regard */ A.preparerLumiere(h.ambiance().min / 60); if (ou !== "clocher" && !VI.enCours()) setTimeout(() => { if (moi().zone === "nef" && !S.act) { const b = L().accueil; dit("marthe", (h.ambiance().nuit > 0.5 ? b.nuit : b.jour)[Math.floor(Math.random() * 3)]); S.salut = performance.now(); } }, S.descente === now ? 3300 : 900);
  }
  function sortir() { VI.sortir(); if (S.act && S.act.k === "orgue") I.relacher(); S.act = null; S.choix = null; S.dit = {}; nefSilence(); RG.lacher(true); son("porte", 1, 0.8); oreille(performance.now(), true); }

  /* ── CE QUE LES AUTRES REÇOIVENT ── */
  const pub = () => { const a = S.act; if (!a) return S.offert && performance.now() - S.offert < 60000 ? ["c"] : null; return a.k === "assis" ? ["a", a.i] : a.k === "genou" ? ["g", a.i] : a.k === "laby" ? ["l", Math.round(S.fil * 10) / 10] : a.k === "orgue" ? ["o"] : a.k === "voir" ? ["v"] : null; };
  const cle = () => { const a = S.act; return a ? a.k[0] + (a.i == null ? "" : a.i) : S.offert && performance.now() - S.offert < 60000 ? "c" : ""; };

  /* ── CE QUE E FERAIT ICI ── le plus proche ; la même liste sert l'invite et la touche. */
  const chaisesPrises = () => new Set([...autres().filter((p) => p.ne && p.ne[0] === "a").map((p) => p.ne[1] | 0), ...G.gensLa(h.ambiance().min).filter((e) => e.siege != null).map((e) => e.siege)]), priePris = () => new Set(autres().filter((p) => p.ne && p.ne[0] === "g").map((p) => p.ne[1] | 0));
  function pres() {
    const m = moi(), a = S.act; if (S.choix) return null; if (a) return a.k === "assis" || a.k === "genou" ? { k: "nefLever" } : null; const [x, y] = pied(m), d = (px, py) => Math.hypot(px - x, py - y), Q = [], add = (k, px, py, r, o) => { const q = d(px, py); if (q < r) Q.push({ k, d: q / r, ...o }); };
    if (S.entre) return null; if (Math.abs(y - N.PORTE.y) < N.PORTE.l / 2 && x < N.PORTE.x + 1.3) return { k: "nefSortir" };
    { const g = VI.guide(); if (!VI.enCours()) add("nefSoeur", g.x, g.y, 1.7); else if (!VI.dedans()) add("nefSoeur", g.x, g.y, 1.7); }
    add("nefOrgue", N.ORGUE.porte.x, 32.4, 1.15); add("nefClocher", N.CLOCHER.x, 32.4, 1.0); add("nefCierge", N.BRULOIR.x + 1.1, 33.7, 1.5); add("nefHorloge", N.HORLOGE.x, 30.4, 2.2); add("nefFonts", N.FONTS.x, N.FONTS.y + 0.4, 1.6); add("nefLutrin", N.LUTRIN.x - 0.2, N.LUTRIN.y, 1.35); add("nefRose", N.ROSE.x, 45.4, 1.5);
    for (const t of N.TABLEAUX) add("nefPortrait", t.x, 32.5, 1.5, { i: t.i, v: t.k }); for (const v of N.VITRAUX) if (v.k === 0 || v.k === 5) add("nefVitrail", v.x - (v.k ? 1.6 : 0.6), 32.5, 1.3, { v: v.k }); { const [px, py] = ENTREE_LABY(); add("nefLaby", px, py, 0.95); }
    N.PRIE.forEach((p, i) => { if (!priePris().has(i)) add("nefPrier", p.x - 0.5, p.y, 1.0, { i }); }); { const P = chaisesPrises(); N.CHAISES.forEach((c, i) => { if (Math.abs(c.x - x) < 1.2 && Math.abs(c.y - y) < 1.2 && !P.has(i)) add("nefAsseoir", c.x, c.y, 1.05, { i }); }); }
    Q.sort((p, q) => p.d - q.d); return Q[0] || null;
  }
  function E() {
    if (S.descente) { S.descente = 0; } if (S.choix) { S.choix = null; return; } const a = S.act; if (a && a.k === "voir") return fermer(); if (a && a.k === "laby") { quitterLaby(); return; } const q = pres(); if (!q) return; const m = moi(), now = performance.now(), [x, y] = pied(m), arret = () => { m.moving = false; m.vx = m.vy = 0; m.animT = 0; };
    if (q.k === "nefSortir") return h.quitter(); if (q.k === "nefLever") return lever(); arret();
    if (q.k === "nefSoeur") { S.choix = "soeur"; S.salut = now; m.dir = 1; return; } if (q.k === "nefClocher") { son("verrou"); h.clocher(); return; }
    if (q.k === "nefAsseoir" || q.k === "nefPrier") { const c = (q.k === "nefPrier" ? N.PRIE : N.CHAISES)[q.i]; S.act = { k: q.k === "nefPrier" ? "genou" : "assis", i: q.i, de: [x, y], t: now, u: 0, vue: q.k === "nefPrier" ? "choeur" : "nef" }; if (q.k === "nefPrier") place(c.x - 0.42, c.y); else place(c.x, c.y); m.dir = 3; RG.S.lacet = 0; RG.S.tang = q.k === "nefPrier" ? 0.10 : 0.12; S.lv = 0; S.tv = 0; son(q.k === "nefPrier" ? "genou" : "chaise"); h.poste(); return; }
    if (q.k === "nefOrgue") { const p = auBanc(); if (p) { h.toast(L().orguePris(p.name || "?")); return; } S.monte = { t: now, vers: "orgue", de: [x, y] }; if (organiste()) h.toast(L().place); son("verrou"); setTimeout(() => son("marches"), 260); return; }
    if (q.k === "nefCierge") { m.dir = 1; if (S.offert) { S.offert = 0; S.donne = now; } h.allumer(); return; } if (q.k === "nefFonts") { S.eau = now; son("goutte"); m.dir = y < N.FONTS.y ? 0 : 1; h.toast(L().fonts[Math.floor(now / 1000) % L().fonts.length]); return; }
    if (q.k === "nefLaby") { const [px, py] = ENTREE_LABY(); S.act = { k: "laby", t: now, v: 0 }; S.fil = 0; S.filK = 1; S.filMax = 0; S.note = 0; place(px, py); m.dir = 3; son("note", 0); h.poste(); return; }
    if (q.k === "nefLutrin") { son("page"); voir({ quoi: "livre" }); return; } const g = { nefPortrait: { quoi: "portrait", i: q.i, v: q.v }, nefVitrail: { quoi: "vitrail", v: q.v }, nefHorloge: { quoi: "horloge" }, nefRose: { quoi: "rose" } }[q.k]; if (g) { m.dir = 1; voir(g); }
  }
  const voir = (o) => { S.act = { k: "voir", t: performance.now(), u: 0, ...o }; if (o.i != null) A.image("s" + o.i); if (o.v != null) A.image("v" + o.v); h.poste(); };
  function fermer() { const a = S.act; if (a && a.k === "voir") { if (a.quoi === "portrait" && a.vu !== 2 && !a.fin) a.fin = performance.now(); else a.fin = performance.now(); } }
  function lever() { const a = S.act; if (!a || a.fin) return; if (a.u > 0.05) { a.fin = performance.now(); return; } debout(); }
  function debout() { const a = S.act, m = moi(); if (!a) return; if (a.de) place(...a.de); S.act = null; S.immobile = 0; m.moving = false; if (a.k === "assis" || a.k === "genou") { son(a.k === "genou" ? "genou" : "chaise", 1, 0.8); RG.lacher(); } h.poste(); }
  function quitterLaby() { S.act = null; h.poste(); }
  function redescendre() { S.monte = { t: performance.now(), vers: "nef" }; I.relacher(); son("marches"); }

  /* ── LES TOUCHES QUE LA NEF PREND POUR ELLE ── */
  function touche(code, bas) { if (!bas) return false; if (S.descente && !["ShiftLeft", "ShiftRight"].includes(code)) S.descente = 0; if (code === "Escape") { if (S.choix) { S.choix = null; return true; } if (S.act && S.act.k === "voir") { fermer(); return true; } if (S.act && (S.act.k === "assis" || S.act.k === "genou")) { lever(); return true; } if (S.act && S.act.k === "laby") { quitterLaby(); return true; } } const a = S.act; if (a && a.k === "voir" && a.v != null && a.i != null && ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "KeyW", "KeyS", "KeyA", "KeyD", "KeyZ", "KeyQ"].includes(code)) { a.haut = !a.haut; a.hautT = performance.now(); return true; } return !!a && a.k === "voir" && code.startsWith("Arrow"); }

  /* ── LE PAS ── */
  function update(dt) {
    dt = Math.min(dt, 0.05); const m = moi(), now = performance.now(), keys = h.keys(), a = S.act, bloque = h.bloque() || !!S.choix || !!S.monte || S.console; let dx = 0, dy = 0; if (!bloque) { if (keys.ArrowUp || keys.KeyW || keys.KeyZ) dy--; if (keys.ArrowDown || keys.KeyS) dy++; if (keys.ArrowLeft || keys.KeyA || keys.KeyQ) dx--; if (keys.ArrowRight || keys.KeyD) dx++; }
    VI.pas(dt, now); augustin(now); oreille(now); if (now - (S.rejT || 0) > 700) { S.rejT = now; rejoindre(); nefFond(0.6 + 0.4 * h.ambiance().nuit); } cloches(now); gens(now); if (h.cierges() !== S.ciergeN) { if (h.cierges() > S.ciergeN) { S.cierge = now; son("cierge", 1, loin(47.8, 33)); } S.ciergeN = h.cierges(); }
    /* On entre en marchant, du seuil du grand portail jusque dans la nef ; une flèche, et l'on fait ce qu'on veut. */
    if (S.entre) { if (dx || dy || a || S.choix || h.bloque() && now - S.entre > 4000) S.entre = 0; else if (S.voile > 0.35 && now - S.entre < 5000) { m.moving = false; return; } else if (!h.bloque()) { const [x, y] = pied(m), p = Math.min(VITESSE * 0.62 * dt, N.ARRIVEE.x - x); if (p <= 0.001) { S.entre = 0; S.immobile = 0; } else { place(x + p, y); m.moving = true; m.dir = 3; m.vx = VITESSE * 0.62; m.vy = 0; m.animT = (m.animT || 0) + dt * 6.5; S.immobile = 0; h.position(); return; } } }
    const fixe = () => { m.moving = false; m.animT = 0; m.vx = m.vy = 0; }; if (S.monte) { monter(now); fixe(); h.position(); return; }
    if (a && (a.k === "assis" || a.k === "genou")) { fixe(); if (!a.fin && now - a.t > 900 && RG.S.pret !== null) a.u = Math.min(1, a.u + dt / 1.1); if (a.fin) { a.u = Math.max(0, a.u - dt / 0.55); if (a.u <= 0) { debout(); return; } } regarder(dt, dx, dy); }
    else if (a && a.k === "voir") { fixe(); if (a.fin) { a.u = Math.max(0, a.u - dt / 0.3); if (a.u <= 0) { S.act = null; h.poste(); } } else a.u = Math.min(1, a.u + dt / 0.45); }
    else if (a && a.k === "orgue") { fixe(); place(N.ORGUE.siege.x, N.ORGUE.siege.y); m.dir = 1; }
    else if (a && a.k === "laby") labyrinthe(a, dt, dx, dy, now);
    else if (!VI.suivre(dt, dx, dy, now)) {
      const l = Math.hypot(dx, dy); if (l) { const v = h.court() ? COURSE : VITESSE, [x, y] = pied(m), [nx, ny] = N.pas(x, y, dx / l * v * dt, dy / l * v * dt), fait = Math.hypot(nx - x, ny - y) / dt; place(nx, ny); m.vx = dx / l * v; m.vy = dy / l * v; m.moving = fait > 0.3; m.animT = m.moving ? (m.animT || 0) + dt * 9 * (v > 5 ? 1.25 : 1) : 0; m.dir = dx ? (dx > 0 ? 3 : 2) : dy > 0 ? 0 : 1; if (nx < N.PORTE.x - 0.45 && dx < 0 && Math.abs(ny - N.PORTE.y) < N.PORTE.l / 2) h.quitter(); } else fixe();
    }
    if (m.moving) { S.pasD = (S.pasD || 0) + dt * (h.court() ? COURSE : VITESSE); if (S.pasD > 1.15) { S.pasD = 0; son("pas", 0.9 + Math.random() * 0.2); } S.immobile = 0; } else S.immobile += dt; if (S.fil && (!a || a.k !== "laby")) { S.filK = Math.max(0, S.filK - dt / 5); if (!S.filK) S.fil = 0; } h.position();
  }
  /* Le regard : les flèches l'accélèrent, il ralentit tout seul. */
  function regarder(dt, dx, dy) { const R = RG.S; S.lv += ((dx * 1.15) - S.lv) * Math.min(1, dt * 5); S.tv += ((-dy * 0.8) - S.tv) * Math.min(1, dt * 5); R.lacet = tour(R.lacet + S.lv * dt); R.tang = clamp(R.tang + S.tv * dt, -0.62, 1.35); }
  function tirer(dx, dy) { const a = S.act; if (!a || (a.k !== "assis" && a.k !== "genou")) return; const k = RG.S.champ / Math.max(300, canvas.clientHeight || 700); RG.S.lacet = tour(RG.S.lacet - dx * k); RG.S.tang = clamp(RG.S.tang + dy * k, -0.62, 1.35); S.lv = S.tv = 0; }
  /* LE LABYRINTHE : on n'a qu'à avancer, la voie tourne pour nous ; pousser dans le sens de la voie va plus vite, pousser à rebours revient. */
  function labyrinthe(a, dt, dx, dy, now) {
    const m = moi(), l = Math.hypot(dx, dy), [, , tx, ty] = N.surFil(S.fil), e = Math.hypot(tx, ty) || 1, d = l ? (dx * tx + dy * ty) / (l * e) : 0, but = !l ? 0 : d < -0.75 && now - (a.retourT || now) > 350 ? -LABY_V : LABY_V * (d > 0.3 ? 1.25 : 1); if (d < -0.75) { if (!a.retourT) a.retourT = now; } else a.retourT = 0; a.v += (but - a.v) * Math.min(1, dt * 7); const F = N.longueurFil(); S.fil = clamp(S.fil + a.v * dt, 0, F);
    const [x, y] = N.surFil(S.fil); place(x, y); m.moving = Math.abs(a.v) > 0.4; m.animT = m.moving ? (m.animT || 0) + dt * 7.5 : 0; const s = a.v < 0 ? -1 : 1; if (m.moving) m.dir = Math.abs(tx) > Math.abs(ty) ? (tx * s > 0 ? 3 : 2) : ty * s > 0 ? 0 : 1; m.vx = tx / e * a.v; m.vy = ty / e * a.v;
    const n = Math.floor(S.fil / F * 21); if (n > S.note) { S.note = n; son("note", [0, 2, 4, 1, 3, 5, 6][n % 7]); } if (S.fil >= F - 0.02 && !a.fini) { a.fini = now; son("centre"); m.moving = false; m.dir = 0; h.toast(L().centre); } if (a.fini) { m.moving = false; m.animT = 0; if (now - a.fini > 1200 && l) quitterLaby(); }
  }
  /* L'escalier de l'orgue : le noir, puis la console. */
  function monter(now) { const q = S.monte, u = (now - q.t) / 1000; S.noir = doux(u / 0.7) * (1 - doux((u - 1.75) / 0.6)); if (u > 1.3 && !q.fait) { q.fait = true; const m = moi(); if (q.vers === "orgue") { S.act = { k: "orgue", t: now, de: q.de }; place(N.ORGUE.siege.x, N.ORGUE.siege.y); m.dir = 1; S.console = true; } else { S.act = null; S.console = false; place(N.ORGUE.porte.x, 32.7); m.dir = 0; S.cam = null; } h.poste(); } if (u > 2.4) { S.monte = null; S.noir = 0; } }
  /* L'horloge sonne les heures justes : tout bas, plus fort à midi et à six heures. */
  function cloches(now) { const hh = Math.floor(h.ambiance().min / 60); if (S.heure === hh) return; const av = S.heure; S.heure = hh; if (av < 0) return; const l = loin(N.HORLOGE.x, 30); son("quart", 1, l * 0.8); const n = hh % 12 === 0 ? 3 : hh % 6 === 0 ? 2 : 1; for (let i = 0; i < n; i++) setTimeout(() => { if (moi().zone === "nef") son("heure", 1, l); }, 1500 + i * 1500); void now; }

  /* ── LES HABITUÉS ── leur place se déduit de l'heure ; un mot quand on passe près d'eux (tiré une fois par passage). */
  const DECOR = (e, now) => { const s = Date.now() / 1000, r = G.gensA(e, s); void now; return r; }, poupee = (e, r) => ({ id: "nef:" + e.id, gender: e.g, outfit: e.o, x: r.x - CX, y: r.y - FY, dir: r.dir, moving: !!r.moving, animT: Date.now() / 1000 * 9 * (e.v ? Math.min(1, e.v / 1.6) + 0.3 : 1), look: "" });
  function ouEst(id) { if (id === "marthe") { const g = VI.guide(); return [g.x, g.y, 2.0]; } if (id === "augustin") return [N.ORGUE.siege.x, N.ORGUE.siege.y - N.ORGUE.siege.z, 1.6]; const e = G.GENS.find((q) => q.id === id); if (!e || !G.gensLa(h.ambiance().min).includes(e)) return null; const r = DECOR(e); return [r.x, r.y, r.siege != null ? 1.75 : 2.05]; }
  function gens(now) { if (now - (S.gensT || 0) < 300) return; S.gensT = now; if (VI.dedans()) return; const [x, y] = pied(moi()), M = L().gens; for (const e of G.gensLa(h.ambiance().min)) { const r = DECOR(e), pr = Math.hypot(r.x - x, r.y - y) < 2.4, k = S["pres_" + e.id]; if (pr && !k) { S["pres_" + e.id] = now; if (now - (S.motG || -1e9) > 9000 && M[e.id]) { S.motG = now; const l = M[e.id]; S["n_" + e.id] = ((S["n_" + e.id] == null ? Math.floor(Math.random() * l.length) : S["n_" + e.id]) + 1) % l.length; dit(e.id, l[S["n_" + e.id]]); } } else if (!pr && k && Math.hypot(r.x - x, r.y - y) > 4.5) S["pres_" + e.id] = 0; } }

  const X = { dit, parle, ouEst, joue: () => { const p = joueurA(); return p ? p.name || "?" : null; }, organiste };
  const VI = creerVisiteNef({ h, S, moi, pied, place, son, X });

  /* ── QUELQU'UN, DANS SON GESTE ── { y : sa ligne de tri, fn } */
  function corps(p, o, now) {
    const [x, y] = pied(p), b = o.ne, k = b && b[0], ll = o.l;
    if (k === "a") { const c = N.CHAISES[b[1]]; if (c) return { y: c.y + 0.02, fn: () => { h.assis(p, ll, c.x * T - 7, (c.y - 0.34) * T - 15, 3); if (o.nom !== false) h.nom(p, o.soi, c.x * T, (c.y - 1.9) * T); } }; }
    if (k === "g") { const c = N.PRIE[b[1]]; if (c) return { y: c.y + 0.02, fn: () => { h.assis(p, ll, (c.x - 0.42) * T - 8, (c.y - 0.05) * T - 15, 3); if (o.nom !== false) h.nom(p, o.soi, (c.x - 0.42) * T, (c.y - 1.65) * T); } }; }
    if (k === "o") { const s = N.ORGUE.siege; return { y: 38.2, fn: () => { h.assis(p, ll, s.x * T - 8, (s.y - s.z) * T - 15, 1); if (o.nom !== false) h.nom(p, o.soi, s.x * T, (s.y - s.z - 1.6) * T); } }; }
    return { y, fn: () => { h.perso(p, o.soi); if (k === "c") A.ciergeEnMain(ctx, x, y, p.dir, now, h.ambiance().nuit); } };
  }

  /* ── LA CAMÉRA ── un peu haute (on est venu pour regarder en l'air) ; immobile, elle monte lentement le long du mur ; à l'arrivée, elle descend des fenêtres hautes. */
  /* 2026-12-25 — LE ZOOM DE LA CATHÉDRALE LUI APPARTIENT (« attention aux réglages de zoom aussi pendant la visite et la déambulation »). Avant, il se lisait dans le
     cran de la ville : le premier appui ne changeait souvent rien, on ne pouvait plus reculer quand la ville était déjà au plus large, et l'image sautait d'un coup.
     · `souhait` : le cran de l'écran (vingt-cinq cases de haut au moins ; jamais le plus large d'office, sauf sur un téléphone couché : on n'y voit plus les visages) plus ce que le joueur a demandé ICI (`zoomer`, gardé d'une visite à l'autre).
     · En suivant sœur Marthe, on recule d'autant de crans qu'il faut pour voir à la fois ce qu'elle montre et ceux qui écoutent ; déjà en marchant vers l'étape,
       pour ne pas bouger pendant qu'elle parle.
     · `cran` rend l'échelle de CETTE image : elle glisse vers le but en une seconde (`nefArt.js` cale les pièces au pixel pendant ce temps). */
  const BARRE = 150;   // la barre d'outils et la ligne « E : … », en bas de l'écran : pendant la visite, personne ne se tient dessous
  const auto = () => clamp(Math.floor(canvas.height / (T * 25)), canvas.height >= 560 ? 2 : 1, 4), souhait = () => clamp(auto() + (S.zoomD || 0), 1, 4);
  function zoomer(d) { const t = performance.now(); if (d && t - (S.zoomT || 0) < 140) return; S.zoomT = t; S.zoomD = d ? clamp(souhait() + d, 1, 4) - auto() : 0; }   // 140 ms : un coup de pavé tactile envoie vingt crans à la suite
  function but() { const q = VI.cadre(); if (!q) return souhait(); const haut = q.voir[1] - (q.voir[2] || 3.2), bas = q.y + 2.2; return clamp(Math.floor((canvas.height - BARRE) / ((bas - haut) * T)), 1, souhait()); }
  function cran(manuel, dt = 0.016) { void manuel; const b = but(); if (!S.zv) S.zv = b; S.zv += (b - S.zv) * Math.min(1, dt * 4.6); if (Math.abs(b - S.zv) < 0.008) S.zv = b; return S.zv; }
  function camera(zm, dt, now) {
    const m = moi(), [x, y] = pied(m), vw = canvas.width / zm, vh = canvas.height / zm, a = S.act; let bx = x * T, by = (y - 1.0) * T - vh * 0.16, f = 7; if (m.zone !== "nef") return { x: 0, y: 0, vw, vh };
    const calme = !a && !S.choix && !VI.dedans() && S.immobile > 2.6 && (!h.ajout || h.ajout("nefYeux") !== false); S.haut += ((calme ? 1 : 0) - S.haut) * Math.min(1, dt * (calme ? 0.55 : 3.2)); const mur = x > N.CROISEE.x0 && x < N.CROISEE.x1 ? 14 : 21, but = Math.max(mur * T, y * T - vh * 0.285); by += (Math.min(by, but) - by) * doux(S.haut);
    if (a && a.k === "laby") { bx = (N.LABY.x * 0.55 + x * 0.45) * T; by = (N.LABY.y * 0.6 + y * 0.4) * T; } if (a && a.k === "orgue") { bx = N.ORGUE.x * T; by = 24 * T; } { const v = VI.vise(); if (v) { bx = (v[0] * 0.55 + x * 0.45) * T; by = Math.max((v[1] * 0.62 + (y - 2) * 0.38) * T, (Math.max(y, VI.guide().y) + 1.4) * T + BARRE / zm - vh / 2); f = 1.7; } }   // jamais si haut que ceux qui écoutent sortent par le bas
    if (S.descente && S.voile > 0.5 && now - S.vuT < 6000) S.descente = now;   // l'image n'est pas encore là : la descente attend
    if (S.descente) { const u = (now - S.descente) / 3600; if (u >= 1) S.descente = 0; else { const k = doux(u); by = (N.VAISSEAU.n - 21) * T * (1 - k) + by * k; S.cam = null; } }   // des fenêtres hautes de la première travée jusqu'à celui qui entre
    if (!S.cam) S.cam = [bx, by]; f = Math.min(1, dt * f); S.cam[0] += (bx - S.cam[0]) * f; S.cam[1] += (by - S.cam[1]) * f; const borne = (c, v, a0, a1) => (a1 - a0 <= v ? (a0 + a1 - v) / 2 : clamp(c - v / 2, a0, a1 - v)); return { x: borne(S.cam[0], vw, 1.2 * T, 78.6 * T), y: borne(S.cam[1], vh, (7.5 - 6 * doux((Math.min(x - 39, 62 - x)) / 6)) * T, N.H * T + 70 / zm), vw, vh };
  }

  /* ── L'IMAGE ── */
  const cielK = (amb) => clamp(amb.soleil, 0.12, 1) * (1 - amb.nuit);
  function frame(now, dt) {
    dt = Math.min(dt, 0.05); const m = moi(), zm = h.zoom(), amb = h.ambiance(), nk = amb.nuit, a = S.act, W = canvas.width, H = canvas.height, monLook = h.look(m.id); for (const p of autres()) h.avance(p, dt);
    if (S.console && !S.monte) { h.invite(null); return; } const regard = a && (a.k === "assis" || a.k === "genou") && a.u > 0; if (regard && a.u >= 1 && RG.S.pret) { peindreRegard(now, amb, a, 1); h.invite(null); return; }
    const cam = camera(zm, dt, now), vue = { x0: cam.x / T, y0: cam.y / T, x1: (cam.x + cam.vw) / T, y1: (cam.y + cam.vh) / T }, la = A.charger(zm, nk, vue), monde = () => { ctx.setTransform(zm, 0, 0, zm, -Math.round(cam.x * zm), -Math.round(cam.y * zm)); ctx.imageSmoothingEnabled = false; }; S.vue = vue; monde(); ctx.fillStyle = "#120d14"; ctx.fillRect(cam.x - T, cam.y - T, cam.vw + 2 * T, cam.vh + 2 * T);
    A.fond(ctx, zm, nk, vue); A.portraits(ctx, h.etoiles(), vue, nk); const D = []; A.debout(D, ctx, zm, nk, vue); A.flammes(D, ctx, now, nk, vue); D.push({ y: N.BRULOIR.y + N.BRULOIR.h + 0.02, fn: () => A.cierges(ctx, h.cierges(), S.cierge, now, nk) }); if (vue.x1 > 46 && vue.x0 < 55 && vue.y0 < 30) D.push({ y: 29.72, fn: () => A.horloge(ctx, amb.min, h.mois(), h.lune(), now, nk) });
    { const tire = I.M && I.M.tirants.has("x_etoile"); S.etoile += ((tire ? 1 : 0) - S.etoile) * Math.min(1, dt * 1.5); S.etA = (S.etA || 0) + dt * 1.6 * S.etoile; if (vue.x1 > 34 && vue.x0 < 38 && vue.y0 < 14) D.push({ y: 37.02, fn: () => A.etoile(ctx, S.etA) }); }
    if (S.fil > 0) A.voie(ctx, S.fil, S.filK, now); for (const p of autres()) if (p.ne && p.ne[0] === "l") A.voie(ctx, +p.ne[1] || 0, 0.7, now); if (S.montre && now - S.montre < 9000) { const u = (now - S.montre) / 9000; A.voie(ctx, u * N.longueurFil() * 0.999, Math.min(1, (1 - u) * 5) * 0.8, now); } if (vue.x0 < 9) D.push({ y: 34.76, fn: () => A.fonts(ctx, now, S.eau) });
    for (const e of G.gensLa(amb.min)) { const r = DECOR(e), p = poupee(e, r); D.push(r.siege != null ? corps(p, { ne: ["a", r.siege], l: "", nom: false }, now) : { y: r.y, fn: () => { h.perso(p, false); if (e.tour === "balai") A.balai(ctx, r.x, r.y, r.dir, now, r.moving); } }); if (e.id === "dort" && !parle("dort", now)) D.push({ y: r.y + 0.1, fn: () => A.zzz(ctx, r.x, r.y - 1.7, now) }); }
    if (organiste()) D.push(corps(poupee({ id: "augustin", g: "m", o: 7 }, { x: 0, y: 0, dir: 1 }), { ne: ["o"], l: "", nom: false }, now)); VI.pieces(D, now); for (const p of autres()) D.push(corps(p, { ne: p.ne, l: p.look || "", soi: false }, now)); D.push(corps({ ...m, look: monLook }, { ne: pub(), l: monLook, soi: true }, now));
    D.sort((p, q) => p.y - q.y); h.noms.ouvrir(); for (const d of D) if (d) { try { d.fn(); } catch (e) { console.error("[NEF] dessin ignoré", e); } }
    monde(); { const k = cielK(amb); A.lumiere(ctx, amb.min / 60, k, vue); A.poussiere(ctx, now, k * 0.8 + 0.10, vue); } h.noms.fermer(); monde();
    for (const [id, q] of Object.entries(S.dit)) { if (now - q.t > dure(q)) continue; const o = ouEst(id); if (!o) continue; const bx = o[0] * T, by = (o[1] - o[2] - 0.35) * T, k = Math.max(1, 2 / zm); if (k > 1) { ctx.save(); ctx.translate(bx * (1 - k), by * (1 - k)); ctx.scale(k, k); } h.bulle(q.txt, bx, by, Math.ceil((now - q.t) / 22)); if (k > 1) ctx.restore(); }   // au plus large, une bulle garde la taille qu'elle a au cran 2 : sinon personne ne la lit
    ctx.setTransform(1, 0, 0, 1, 0, 0); { const g = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.38, W / 2, H / 2, Math.hypot(W, H) * 0.56); g.addColorStop(0, "rgba(16,8,18,0)"); g.addColorStop(1, `rgba(16,8,18,${(0.26 + 0.14 * nk).toFixed(3)})`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
    if (regard) peindreRegard(now, amb, a, doux(a.u)); if (a && a.k === "voir") contempler(now, amb, a); S.attend = la === 2 ? 0 : (S.attend || 0) + dt; const ok = la === 2 || (la === 1 && (S.voile < 1 || S.attend > 1.2)) || (la < 1 && (S.voile < 0.02 || (la >= 0.6 && S.attend > 8)));
    S.voile = clamp(S.voile + (ok ? -dt * 1.6 : dt * 4), 0, 1);   /* 2026-12-25, réseau lent : 1,2 s de patience pour les images nettes, puis on ouvre avec les petites ; et une salle ouverte ne redevient jamais noire, la pièce qui manque arrive après (de même au bout de huit secondes, si plus de la moitié est là) */
     const n = Math.max(S.voile, S.noir); if (n > 0) { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = n; ctx.fillStyle = "#0d090f"; ctx.fillRect(0, 0, W, H); if (S.attend > 2.5) { ctx.fillStyle = "#cbb68c"; ctx.font = `${Math.round(Math.max(15, H / 42))}px Georgia, serif`; ctx.textAlign = "center"; ctx.fillText(h.charge(), W / 2, H / 2); ctx.textAlign = "start"; } ctx.globalAlpha = 1; } const q = pres(), suit = VI.cadre() && VI.Z.v.i < G.FIN - 1; if (q && (q.k === "nefAsseoir" || q.k === "nefPrier")) { const v = q.k === "nefPrier" ? "choeur" : "nef"; RG.appreter(v, amb.nuit > 0.5, null, figures(now, amb, v), planches, 2); } if (a && (a.k === "assis" || a.k === "genou") && !regard && !a.fin) RG.appreter(a.vue, amb.nuit > 0.5, h.etoiles(), figures(now, amb, a.vue), planches, 3);   /* près d'une chaise, la vue et ses gens se préparent, deux millisecondes par image */ h.invite(q && !S.monte && !S.descente && !suit ? q.k : null);   // derrière sœur Marthe, pas de « s'asseoir » sur les pieds du groupe ; une flèche, et l'invite revient
  }
  /* LEVER LES YEUX : la vue, et les gens dedans, en volume (`nefFigures.js`). Ici on dit seulement qui est là, où, vers où il est tourné et ce qu'il fait. */
  const FP = new Map();                                        // les trois vues de la feuille d'une apparence, lues une fois
  const planches = (q) => { let v = FP.get(q.cle); if (v) return v; const c = document.createElement("canvas"); c.width = 96; c.height = 48; const g = c.getContext("2d", { willReadFrequently: true }); g.imageSmoothingEnabled = false; if (q.soeur) for (const [i, d] of [[0, 0], [1, 1], [2, 3]]) { g.save(); g.beginPath(); g.rect(i * 32, 0, 32, 48); g.clip(); g.translate(i * 32, 0); g.scale(2, 2); A.soeur(g, 0.5, 1.5, d, false, 0, false); g.restore(); } else { const [f, k] = feuille(q.p, q.l); for (let i = 0; i < 3; i++) g.drawImage(f, 0, i * 24 * k, 16 * k, 24 * k, i * 32, 0, 32, 48); } const L = (i) => FG.cles(g.getImageData(i * 32, 0, 32, 48).data); v = { F: L(0), B: L(1), S: L(2) }; if (FP.size > 40) FP.clear(); FP.set(q.cle, v); return v; };
  const CAP = [Math.PI / 2, -Math.PI / 2, Math.PI, 0], graine = (id) => { let n = 0; for (const c of String(id)) n = (n * 31 + c.charCodeAt(0)) % 997; return n / 100; };
  /* La peau et les cheveux tels que le jeu les choisit : la planche ne dit pas toujours lequel est lequel. */
  const hexa = (c) => parseInt(c.slice(1), 16), teint = (p, l) => { const i = l.indexOf("~"), t = FC.CHAR_SKIN_TONES[i < 0 ? 0 : clamp(l.charCodeAt(i + 1) - 48, 0, FC.CHAR_SKIN_TONES.length - 1)], c = lookHair(l), n = FC.HAIR_DYES.length - 1; return { peau: hexa(t.main), ombre: hexa(t.shade), cheveu: hexa(FC.HAIR_DYES[(c && c.d) || 1 + ((p.outfit | 0) % n + n) % n].col), barbe: (c && c.b) || 0 }; };
  function figures(now, amb, vue) {
    const Q = [], O = A.OEIL[vue]; const add = (id, p, l, x, y, z, f, pose, geste, o = {}) => { const q = { id, cle: o.soeur ? "soeur" : `${p.gender}|${p.outfit}|${l}`, p, l, x, y, z, f, pose, geste, femme: p.gender === "f", graine: graine(id), teint: o.soeur ? null : teint(p, l || ""), ...o }, dx = O[0] - x, dy = O[1] - y, la = Math.atan2(-dy, -dx); if (geste !== "dort" && geste !== "priere" && pose !== "genou") { const vers = tour(Math.atan2(dy, dx) - f), je = Math.abs(tour(la - RG.S.lacet)) < 0.16 && Math.hypot(dx, dy) < 9; if (je) { if (!S.croise || S.croise.id !== id) S.croise = { id, t: now }; } const cr = S.croise && S.croise.id === id && now - S.croise.t > 900 && now - S.croise.t < 5200 && Math.abs(vers) < 2.1;   /* qu'on regarde quelqu'un un instant, il tourne la tête vers nous, puis revient à l'office */ if (!je && S.croise && S.croise.id === id) S.croise = null; q.yeux = cr ? [clamp(-vers, -1.15, 1.15), 0.03] : [Math.sin(now / 3700 + q.graine) * (pose === "marche" ? 0.12 : 0.24), 0.05 + 0.10 * Math.sin(now / 5300 + q.graine * 3)]; } Q.push(q); };
    const un = (id, p, l, ne, geste) => { const [x, y] = pied(p); if (ne && ne[0] === "o") return; const c = ne && (ne[0] === "a" ? N.CHAISES : ne[0] === "g" ? N.PRIE : [])[ne[1]]; if (c && ne[0] === "a") add(id, p, l, c.x, c.y, 0, 0, "assis", geste); else if (c) add(id, p, l, c.x - 0.02, c.y, 0, 0, "genou", "priere"); else add(id, p, l, x, y, 0, CAP[p.dir | 0], p.moving ? "marche" : "debout", geste, { vit: 1 }); };
    for (const p of autres()) un(p.id, p, p.look || "", p.ne); for (const e of G.gensLa(amb.min)) { const r = DECOR(e); un("nef:" + e.id, poupee(e, r), "", r.siege != null ? ["a", r.siege] : null, e.id === "dort" ? (parle("dort", now) ? "" : "dort") : e.id === "priere" ? "priere" : e.tour === "balai" && !r.moving ? "balai" : e.id === "eulalie" ? "cierge" : ""); } { const g = VI.guide(); add("marthe", { gender: "f", outfit: 0 }, "", g.x, g.y, 0, CAP[g.dir | 0], g.moving ? "marche" : "debout", "", { soeur: true, vit: 0.8 }); } return Q;
  }
  function peindreRegard(now, amb, a, k) {
    const W = canvas.width, H = canvas.height, nuit = amb.nuit > 0.5; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = k; RG.S.champ = W < H ? 1.45 : 1.18; const souffle = Math.sin(now / 2600) * 0.004; RG.S.tang += souffle; const ok = RG.peindre(ctx, W, H, a.vue, nuit, h.etoiles(), figures(now, amb, a.vue), planches, now); ctx.globalAlpha = 1; if (!ok) { RG.S.tang -= souffle; if (a.u > 0.02) a.u = 0.02; return; }
    ctx.setTransform(1, 0, 0, 1, 0, 0); const vg = ctx.createRadialGradient(W / 2, H * 0.48, Math.min(W, H) * (a.k === "genou" ? 0.22 : 0.42), W / 2, H / 2, Math.hypot(W, H) * 0.55); vg.addColorStop(0, "rgba(10,5,12,0)"); vg.addColorStop(1, `rgba(10,5,12,${(a.k === "genou" ? 0.78 : 0.42) * k})`); ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H); RG.S.tang -= souffle;
    if (k >= 1) for (const [id, q] of Object.entries(S.dit)) { if (now - q.t > dure(q)) continue; const o = ouEst(id), y = id === "augustin" ? null : o && o[1]; if (!o || y == null) continue; const [la, ta, d] = A.versAngles(a.vue, o[0], y, o[2] < 1.9 ? 2.08 : 2.36), s = RG.projete(W, H, la, ta); if (!s || d < 1.6 || s[0] < 0 || s[0] > W) continue; const e = clamp(W / 420, 2, 4); ctx.setTransform(e, 0, 0, e, s[0], s[1]); h.bulle(q.txt, 0, 0, Math.ceil((now - q.t) / 22)); } ctx.setTransform(1, 0, 0, 1, 0, 0);
  }
  /* REGARDER DE PRÈS : le portrait dans son cadre et la verrière au-dessus, l'horloge, la rose, le livre. Les mots sont dans l'écran (`NefHud.js`). */
  function contempler(now, amb, a) {
    const W = canvas.width, H = canvas.height, u = doux(a.u), nk = amb.nuit; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = u; ctx.fillStyle = "rgba(14,8,14,.93)"; ctx.fillRect(0, 0, W, H); ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = "high"; const bas = W > H && window.innerHeight < 520, X = bas ? W * 0.29 : W / 2, hh = Math.min(W * 0.94, H * (W < H ? 0.52 : bas ? 0.74 : 0.66)), cy = H * (W < H ? 0.36 : bas ? 0.48 : 0.40),   /* `bas` : un téléphone couché n'a pas la place des mots dessous, ils passent à droite (`.nef-legende`, globals.css) */
      resp = 1 + 0.006 * Math.sin(now / 2400), g = a.quoi === "vitrail" ? 1 : a.quoi === "portrait" ? doux((now - (a.hautT || -1e9)) / 700) : 0, up = a.quoi === "vitrail" ? 1 : a.haut ? g : 1 - g;
    if (a.quoi === "portrait" && a.i != null) A.portrait(ctx, X, cy + up * H * 1.1, hh * resp, h.etoiles()[a.i] ? a.i : -1, now, nk); if (a.v != null) A.verriere(ctx, X, cy - (a.quoi === "vitrail" ? 0 : (1 - up) * H * 1.15), hh * 1.08 * resp, "v" + a.v, now, nk, amb.soleil);
    if (a.quoi === "rose") A.rosace(ctx, X, cy, hh * 1.12 * resp, now, nk, amb.soleil); if (a.quoi === "horloge") { const e = Math.min(hh * 1.24 / 11.75, W / 6.4) / T, z = 4; ctx.save(); ctx.translate(X, cy); ctx.scale(e, e); ctx.translate(-N.HORLOGE.x * T, -23.2 * T); A.piece(ctx, "horloge", z, nk); A.horloge(ctx, amb.min, h.mois(), h.lune(), now, nk); ctx.restore(); } if (a.quoi === "livre") A.livre(ctx, X, cy + H * 0.02, hh * 0.92, now, nk, (h.jour() | 0) % N.VITRAUX.length); ctx.globalAlpha = 1; ctx.imageSmoothingQuality = "low";   /* ⚠️ rendue aussitôt : restée « high », elle s'appliquait à toute la nef et gelait la carte graphique (2026-12-25) */ ctx.setTransform(1, 0, 0, 1, 0, 0);
  }
  /* LE RÉTROVISEUR DE LA CONSOLE : la nef derrière l'organiste, et ceux qui y sont. */
const feuille = (p, l) => { const sp = h.sprites(), f = h.fin() && sp.getCharHD ? sp.getCharHD(p.gender, p.outfit, l, false, "neutre", null) : null; return f ? [f, f.__hdK || 1] : [sp.getChar(p.gender, p.outfit, false, false, false, false, false, false, l), 1]; };
  function miroir(g, w, hh) {
    const amb = h.ambiance(), P = A.retroviseur(g, w, hh, amb.nuit > 0.5); if (!P) return; const Q = [...autres().filter((p) => !p.ne || p.ne[0] !== "o").map((p) => ({ xy: pied(p), p, l: p.look || "" })), ...G.gensLa(amb.min).map((e) => { const r = DECOR(e); return { xy: [r.x, r.y], p: poupee(e, r), l: "" }; })].filter((q) => q.xy[1] > N.VAISSEAU.n + 1).sort((p, q) => q.xy[1] - p.xy[1]); g.imageSmoothingEnabled = true;
    for (const q of Q) { const [x, y, e] = P(q.xy[0], q.xy[1], 0); if (x < 0 || x > w || y < 0 || y > hh + e * 2) continue; const [f, k] = feuille(q.p, q.l), d = q.p.dir | 0, row = d === 1 ? 0 : d === 0 ? 1 : 2, W = e, H = e * 1.5; g.save(); g.translate(x, y); if (d === 3) g.scale(-1, 1); g.drawImage(f, 0, row * 24 * k, 16 * k, 24 * k, -W / 2, -H, W, H); g.restore(); }
  }

  /* ── L'ÉCRAN ── */
  function vm() {
    const m = moi(); if (!m || m.zone !== "nef") return null; const a = S.act, now = performance.now(), o = { act: a ? a.k : null, choix: S.choix, console: S.console && !S.monte, u: a ? a.u : 0 }; if (a && a.k === "voir") Object.assign(o, { quoi: a.quoi, i: a.i, v: a.v, haut: !!a.haut || a.quoi === "vitrail", vu: a.i != null ? !!h.etoiles()[a.i] : true, fin: !!a.fin }); if (a && a.k === "laby") o.laby = Math.round(S.fil / N.longueurFil() * 100); if (S.offert && now - S.offert < 60000) o.offert = true;
    const j = joueurA(), R = I.S.lec, au = !!R && R.qui === "augustin"; if (!S.console && R && R.P && (j || au)) o.musique = { titre: R.P.titre, en: R.P.en, auteur: R.P.auteur, cat: R.P.cat, qui: au ? null : j && String(j.id) !== String(m.id) ? j.name : "moi" }; else if (!S.console && j && I.sonne() && String(j.id) !== String(m.id)) o.musique = { qui: j.name }; else if (!S.console && R && R.P && !R.loin) o.musique = { titre: R.P.titre, en: R.P.en, auteur: R.P.auteur, cat: R.P.cat, qui: "moi", stop: true }; o.jour = h.jour(); return VI.vm(o);
  }
  function act(k, v) { if (VI.act(k, v)) return; if (k === "fermer") { if (S.choix) S.choix = null; else if (S.act && S.act.k === "voir") fermer(); else if (S.act && (S.act.k === "assis" || S.act.k === "genou")) lever(); else if (S.act && S.act.k === "laby") quitterLaby(); } else if (k === "haut") { const a = S.act; if (a && a.k === "voir") { a.haut = !a.haut; a.hautT = performance.now(); } } else if (k === "demander") { const r = L().reponses[v]; S.choix = null; if (r) dit("marthe", typeof r === "function" ? r({ soeurs: h.etoiles().filter(Boolean).length, cierges: h.cierges() }) : r); } else if (k === "descendre") redescendre(); else if (k === "taire") I.arreter(); }
  const NF = { S, RG, I, entrer, sortir, update, frame, touche, tirer, E, pub, cle, vm, act, cran, zoomer, musique, dehors, miroir, visite: VI.recu, etoiles: () => h.etoiles(), nuit: () => h.ambiance().nuit > 0.5, parti: (id) => I.parti(String(id)), assis: () => !!S.act && (S.act.k === "assis" || S.act.k === "genou"), occupe: () => !!S.act || !!S.choix || !!S.monte };
  return NF;
}
