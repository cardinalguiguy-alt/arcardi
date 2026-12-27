/* =============================================================================
   bainsBalJeu.js — LE BAL DE LA TERRASSE : QUI DANSE, AVEC QUI, ET CE QU'ON Y JOUE (2026-12-24).
   -----------------------------------------------------------------------------
   Les règles : `bainsBal.js` ; la peinture : `bainsBalArt.js`. Rosalinde et Firmin, les professeurs, dansent toujours. On entre dans la danse avec l'un d'eux, ou avec un
   ami (on invite, il accepte) ; au disco, chacun pour soi. Les soirs, un couple d'habitués vient (à pied, par l'ascenseur) ; sous la pluie, il reste chez lui.
   ⚠️ RÉSEAU : le geste seulement, `["n", avec, disque, choisi]`, `avec` = 0 Rosalinde, 1 Firmin, 2 seul, ou l'id de l'ami. La place de chacun se DÉDUIT (`gens`) : en
   dansant, ma position envoyée ne bouge pas, donc rien ne part. Le disque choisi passe par le relais du volley (`{ k: "disque", d }`), un message par choix ; qui arrive
   après le lit dans le geste de ceux qui dansent.
   Interrupteur : `poolBal` (AJOUTS, FermeGame.js).
   ========================================================================== */
import * as B from "./bains";
import * as ET from "./bainsEtages";
import * as L from "./bainsBal";
import * as A from "./bainsBalArt";
import { bainsSon, balMusique } from "./sonBains";
const T = 16, clamp = (v, a, b) => (v < a ? a : v > b ? b : v), VITE = 4.6, ENTREE = [[5.4, ET.Y2 + 10.4], [10.4, ET.Y2 + 13.4], [13.0, ET.Y2 + 24.4], [37.0, ET.Y2 + 24.4]];
export function creerBal(J) {
  const { h, ctx, S, moi, pied, place, son, fait, autres, feuille, poupee, dit } = J, ajout = () => !h.ajout || h.ajout("poolBal") !== false, X = () => h.L().bal;
  const Q = S.bal || (S.bal = { choix: null, q: null, P: null, gens: new Map(), dec: { bal: 1, disco: 0, latino: 0, guinguette: 0 }, la: 0, vu: 0, petales: [], eclat: null, parle: 0 });
  const moiId = () => String(moi().id), surToit = (p) => { const y = pied(p)[1]; return y >= ET.Y2 && y < ET.Y3; }, enDanse = (p) => p.ba && p.ba[0] === "n";
  const prof = (i) => L.PROFS[i].id, D = () => L.DANSES[Q.q.d], amb = () => h.ambiance();

  /* ── QUI EST OÙ ── Rend { couples: [{ i, a, b }], seuls: [{ i, id }], attend: [[id, x, y]] } ; `id` : un professeur, un habitué des soirs, ou un joueur (son numéro, en texte). */
  function repartir() {
    const G = [], a = S.act && S.act.k === "bal" ? S.act : null; if (a) G.push([moiId(), a.avec]); for (const p of autres()) if (enDanse(p) && surToit(p)) G.push([String(p.id), p.ba[1]]); G.sort((x, y) => (x[0] < y[0] ? -1 : 1));
    const o = { couples: [], seuls: [], attend: [] }, soir = L.soiree(h.jour(), amb().min) && amb().pluie < 0.25, INV = L.INVITES.map((q) => q.id), av = (v) => (G.find((g) => g[1] === v) || [])[0];
    if (!D().duo) { [prof(0), prof(1), ...G.map((g) => g[0])].forEach((id, k) => { const i = [1, 2, 0, 5, 3, 4][k]; if (i != null) o.seuls.push({ i, id }); }); if (soir) INV.forEach((id, k) => { if (!o.seuls.some((s) => s.i === 3 + k)) o.seuls.push({ i: 3 + k, id }); }); return o; }
    const r = av(0), f = av(1); let i = 0; if (r == null && f == null) o.couples.push({ i: i++, a: prof(1), b: prof(0) }); else { if (r != null) o.couples.push({ i: i++, a: r, b: prof(0) }); else o.attend.push([prof(0), ...L.ATTENTE[0]]); if (f != null) o.couples.push({ i: i++, a: prof(1), b: f }); else o.attend.push([prof(1), ...L.ATTENTE[1]]); }
    for (const [x, y] of G) { const z = G.find((g) => g[0] === String(y)); if (z && z[1] === x && x < z[0] && i < 3) o.couples.push({ i: i++, a: x, b: z[0] }); } if (soir && i < 3) o.couples.push({ i: 2, a: INV[1], b: INV[0] }); return o;
  }
  const partenaire = (id) => { const c = Q.r && Q.r.couples.find((q) => q.a === id || q.b === id); return c ? (c.a === id ? c.b : c.a) : null; }, siege = (id) => { const c = Q.r && (Q.r.couples.find((q) => q.a === id || q.b === id) || Q.r.seuls.find((q) => q.id === id)); return c || null; };
  /* Où quelqu'un doit être maintenant (ses pieds). */
  function cible(id) { const c = Q.r.couples.find((q) => q.a === id || q.b === id); if (c) { const [x, y] = L.placeDuo(Q.P, c.i), e = Q.e, k = c.a === id ? -1 : 1; return [x + Math.cos(e.an) * e.ecart * k, y + Math.sin(e.an) * e.ecart * L.APLAT * k]; } const s = Q.r.seuls.find((q) => q.id === id); if (s) return L.placeSeul(Q.P, s.i); const w = Q.r.attend.find((q) => q[0] === id); return w ? [w[1], w[2]] : null; }
  const chemin = (id) => { const k = L.INVITES.findIndex((q) => q.id === id) > 0 ? 1 : 0; return ENTREE.map(([x, y]) => [x + k * 0.8, y - k * 0.3]); };   // côte à côte, pas l'un dans l'autre
  const marcher = (g, dt) => { const [x, y] = g.route[0], dx = x - g.p[0], dy = y - g.p[1], l = Math.hypot(dx, dy), v = VITE * dt; g.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 3 : 2) : dy > 0 ? 0 : 1; g.pas += dt * 9; if (l <= v) g.route.shift(); else { g.p[0] += dx / l * v; g.p[1] += dy / l * v; } g.x = g.p[0]; g.y = g.p[1]; };
  /* On ne saute jamais d'une place à l'autre : l'écart entre là où l'on est et là où l'on devrait être se résorbe en marchant. */
  function suivre(id, depart, dt) {
    const c = cible(id); if (!c) return null; let g = Q.gens.get(id); if (!g) { g = { o: [0, 0], c, pas: 0, route: null, dir: 0 }; if (depart === "ascenseur") { const E2 = chemin(id); g.route = E2.slice(1); g.p = [...E2[0]]; } else if (depart) g.o = [depart[0] - c[0], depart[1] - c[1]]; Q.gens.set(id, g); }
    g.vu = performance.now(); if (g.sortie) { g.sortie = false; g.route = null; g.o = [g.x - c[0], g.y - c[1]]; g.c = c; } if (g.route) { const [x, y] = g.route.length ? g.route[0] : c, dx = x - g.p[0], dy = y - g.p[1], l = Math.hypot(dx, dy), v = VITE * dt; g.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 3 : 2) : dy > 0 ? 0 : 1; g.pas += dt * 9; if (l <= v) { if (g.route.length) g.route.shift(); else { g.route = null; g.o = [0, 0]; g.c = c; } } else { g.p[0] += dx / l * v; g.p[1] += dy / l * v; } g.x = g.p[0]; g.y = g.p[1]; g.la = false; return g; }
    if (Math.hypot(c[0] - g.c[0], c[1] - g.c[1]) > 0.75) { g.o[0] += g.c[0] - c[0]; g.o[1] += g.c[1] - c[1]; } g.c = c; const l = Math.hypot(g.o[0], g.o[1]), v = Math.min(l, VITE * dt); if (l > 0.001) { g.dir = Math.abs(g.o[0]) > Math.abs(g.o[1]) ? (g.o[0] < 0 ? 3 : 2) : g.o[1] < 0 ? 0 : 1; g.o[0] -= g.o[0] / l * v; g.o[1] -= g.o[1] / l * v; } g.la = l < 0.14; if (!g.la) g.pas += dt * 9; g.x = c[0] + g.o[0]; g.y = c[1] + g.o[1]; return g;
  }

  /* ── LE TEMPS ── */
  const actif = () => ajout() && J.niveau() === "toit";
  function pas(dt, now) {
    if (!actif()) { if (Q.la) { Q.la = 0; Q.gens.clear(); Q.petales.length = 0; balMusique(null, 0); } return; } const s = Date.now() / 1000, m = amb(), av = Q.q; if (!Q.la) { Q.la = now; }
    // arrivé après le choix du disque : ceux qui dansent le portent dans leur geste
    if (!Q.choix) for (const p of autres()) if (enDanse(p) && p.ba[3] === 1 && L.DANSES[p.ba[2] | 0]) { Q.choix = { d: p.ba[2] | 0, t0: s }; break; }
    Q.q = L.disqueA(s, h.jour(), m.min, Q.choix); if (Q.choix && !Q.q.choix && s - Q.choix.t0 > 5) Q.choix = null; Q.P = L.placeA(Q.q); Q.e = L.etreinte(Q.q.d, Q.P); Q.r = repartir();
    if (av && av.n !== Q.q.n) { for (const [id, g] of Q.gens) { const c = cible(id); if (c && !g.route) { g.o[0] = g.x - c[0]; g.o[1] = g.y - c[1]; g.c = c; } } if (S.act && S.act.k === "bal") finir(false, av); if (now - Q.la > 3000 && !Q.q.choix) bainsSon("disque", 1, J.loin(...L.CENTRE)); }
    for (const k of Object.keys(Q.dec)) Q.dec[k] = clamp(Q.dec[k] + (k === Q.q.decor ? dt : -dt) / 1.8, 0, 1); if (now - Q.la < 200) for (const k of Object.keys(Q.dec)) Q.dec[k] = k === Q.q.decor ? 1 : 0;
    const soir = !!L.soiree(h.jour(), m.min), tous = [...Q.r.couples.flatMap((c) => [c.a, c.b]), ...Q.r.seuls.map((q) => q.id), ...Q.r.attend.map((q) => q[0])];
    for (const id of tous) { const j = joueur(id), inv = L.INVITES.some((q) => q.id === id); suivre(id, j ? [...pied(j)] : inv && now - Q.la > 1200 ? "ascenseur" : null, dt); }
    // un habitué des soirs qui s'en va (la pluie, la fin de la soirée) reprend l'ascenseur à pied ; il revient de là où il est si on le rappelle
    for (const [id, g] of Q.gens) if (!tous.includes(id)) { if (!L.INVITES.some((q) => q.id === id) || g.x == null) { Q.gens.delete(id); continue; } if (!g.sortie) { g.sortie = true; g.route = chemin(id).reverse(); g.p = [g.x, g.y]; g.la = false; } marcher(g, dt); if (!g.route.length) Q.gens.delete(id); }
    balMusique(Q.q, J.loin(L.CENTRE[0], L.CENTRE[1]));
    // les professeurs ont toujours quelque chose à dire à qui regarde
    const [x, y] = pied(moi()), pr = Math.hypot(x - L.CENTRE[0], y - L.CENTRE[1]); if (pr < 7.5 && !(S.act && S.act.k === "bal") && now - Q.parle > 15000) { Q.parle = now; const inv = invitePar(); if (!inv) dit(prof(Math.random() < 0.5 ? 0 : 1), D().duo ? X().appel : X().appelDisco); }
  }
  const joueur = (id) => (id === moiId() ? moi() : h.players().get(id) || [...h.players().values()].find((p) => String(p.id) === id)), invitePar = () => autres().find((p) => enDanse(p) && surToit(p) && String(p.ba[1]) === moiId() && !(S.act && S.act.k === "bal"));

  /* ── LA TOUCHE E ── */
  const auGramo = (x, y) => x > ET.GRAMO.x - 0.7 && x < ET.GRAMO.x + ET.GRAMO.w + 0.4 && y > ET.GRAMO.y + ET.GRAMO.h - 0.1 && y < ET.GRAMO.y + ET.GRAMO.h + 0.75, libre = (p) => surToit(p) && !p.ba && Math.hypot(pied(p)[0] - pied(moi())[0], pied(p)[1] - pied(moi())[1]) < 1.7;
  const pris = (k) => autres().some((p) => enDanse(p) && p.ba[1] === k);
  function pres(x, y) {
    if (!actif() || !Q.q) return undefined; const a = S.act; if (a) return a.k === "bal" ? { k: "bainsBalFin" } : undefined; if (auGramo(x, y)) return { k: "bainsDisque" }; const i = D().duo ? invitePar() : null;
    // on me tend la main : ça se lit d'un peu plus loin que le parquet (à deux, l'ami invité au bord ne voyait rien)
    if (i && Math.hypot(x - L.CENTRE[0], y - L.CENTRE[1]) < 7) return { k: "bainsBalOui", avec: String(i.id) }; if (!L.surPiste(x, y)) return undefined; if (!D().duo) return { k: "bainsBalSeul", avec: 2 }; const ami = autres().find(libre); if (ami) return { k: "bainsBalAmi", avec: String(ami.id) };
    const L2 = [0, 1].filter((k) => !pris(k)); if (!L2.length) return undefined; const d = (k) => { const g = Q.gens.get(prof(k)); return g ? Math.hypot(g.x - x, g.y - y) : 99; }; const k = L2.sort((u, v) => d(u) - d(v))[0]; return { k: "bainsBal", avec: k };
  }
  function E(q) {
    if (q.k === "bainsDisque") { S.choix = "disque"; return true; } if (q.k === "bainsBalFin") { finir(true, Q.q); return true; } if (!q.k.startsWith("bainsBal")) return false; const m = moi(), now = performance.now();
    S.objet = null; S.guide = null; S.fin = null; S.act = { k: "bal", avec: q.avec, t: 0, attend: q.k === "bainsBalAmi", g: null, d: Q.q.d }; m.vx = m.vy = 0; m.moving = false; if (q.k === "bainsBalAmi") { son("tissu"); h.toast(X().invite(nomDe(q.avec))); } else if (q.avec === 0 || q.avec === 1) { dit(prof(q.avec), X().oui[q.avec]); Q.parle = now; } h.poste(); return true;
  }
  const nomDe = (id) => (id === 0 || id === 1 ? X().profs[id] : (joueur(String(id)) || {}).name || "?");
  function touche(code, bas) { const a = S.act; if (!a || a.k !== "bal") return undefined; if (!bas) return false; if (code === "KeyE" || code === "Escape") { finir(true, Q.q); return true; } const g = { ArrowLeft: 0, KeyA: 0, KeyQ: 0, ArrowRight: 1, KeyD: 1, ArrowUp: 2, KeyW: 2, KeyZ: 2, ArrowDown: 3, KeyS: 3 }[code]; if (g == null) return code === "Space"; jouer(g); return true; }
  function jouer(g) { const a = S.act; if (!a || !a.g) return; const c = L.cheminDe(Q.q.d, Q.q.n), k = a.g.k, r = L.flecher(a.g, Q.q, g); if (r) retour(r, c.dir[k]); }
  function retour(r, dir) {
    const a = S.act, now = performance.now(); Q.eclat = { r, dir, t: now }; const p = partenaire(moiId()), pn = p === prof(0) ? 0 : p === prof(1) ? 1 : -1; if (r === "juste" || r === "bien") { son("pasbal", r === "juste" ? 1 : 0.6); if (a.g.suite >= 6) { const [x, y] = Q.moiA || L.CENTRE, disco = !D().duo; for (let i = 0; i < Math.min(5, a.g.suite / 4); i++) Q.petales.push({ x: x + (Math.random() - 0.5) * 1.8, y: y + 0.2 + Math.random() * 0.4, z: 1.7 + Math.random() * 1.1, vx: (Math.random() - 0.5) * 0.9, a: Math.random() * 6, c: (disco ? ["#ffd6f0", "#c8f0ff", "#fff0b0"] : ["#e8455a", "#ff8aa0", "#ffd2da", "#f7c84a"])[(Math.random() * (disco ? 3 : 4)) | 0] }); } if (pn >= 0 && (a.g.suite === 8 || a.g.suite === 20)) dit(prof(pn), X().bravo); if (a.g.suite === 12) son("juste", 0.5); }
    else { if (r === "pied") son("pied", 1.2); if (pn >= 0 && now - (Q.aie || 0) > 2600) { Q.aie = now; dit(prof(pn), r === "pied" ? X().aie : X().perdu); } }
  }
  /* La danse finit : le disque s'achève (`part` faux), ou je m'en vais. */
  function finir(part, q) {
    const a = S.act; if (!a || a.k !== "bal") return; const g = a.g ? L.bulletin(a.g) : null, m = moi(), p = Q.moiA; S.act = null; if (p) { place(clamp(p[0], ET.PISTE.x + 0.2, ET.PISTE.x + ET.PISTE.w - 0.2), clamp(p[1], ET.PISTE.y + 0.3, ET.PISTE.y + ET.PISTE.h)); } Q.moiA = null; m.dir = 0; m.moving = false; Q.gens.delete(moiId());
    if (g && g.compte) { S.fin = { k: "bal", t: performance.now(), d: q.d, ...g, avec: a.avec === 2 ? null : nomDe(a.avec) }; if (g.note >= 5) fait("danse"); if (!part) son("bravo"); if (a.avec === 0 || a.avec === 1) dit(prof(a.avec), X().verdict[L.mention(g.note)]); } h.poste();
  }
  /* Un pas de MA danse ; `undefined` si mon geste n'est pas d'ici. */
  function geste(a, dt, dx, dy, now, fixe) {
    if (a.k !== "bal") return undefined; fixe(); a.t += dt; const m = moi(); if (a.attend) { const p = joueur(String(a.avec)); if (p && enDanse(p) && String(p.ba[1]) === moiId()) { a.attend = false; son("juste"); h.poste(); } else if (!p || !surToit(p) || a.t > 25 || ((dx || dy) && a.t > 0.4)) { if (a.t > 25) h.toast(X().refus); S.act = null; h.poste(); } return true; }
    if (typeof a.avec === "string") { const p = joueur(a.avec); if (!(p && enDanse(p) && String(p.ba[1]) === moiId())) { a.seul = (a.seul || 0) + dt; if (a.seul > 2.5) finir(true, Q.q); } else a.seul = 0; } const si = siege(moiId()); if (!si) return true;
    // ma position envoyée : le centre de ma place dans la formation, posée une fois ; tout le reste se déduit
    const P0 = { x: 0, y: 0 }, z = D().duo ? L.placeDuo(P0, si.i) : L.placeSeul(P0, si.i), g = Q.gens.get(moiId()); if (g) { Q.moiA = [g.x, g.y]; if (a.pose !== si.i) { a.pose = si.i; place(z[0], z[1]); m.dir = 0; h.poste(); } }
    if (!a.g && g && g.la) a.g = L.rejoindre(Q.q); if (a.g) { const k = a.g.k, c = L.cheminDe(Q.q.d, Q.q.n), r = L.passe(a.g, Q.q); if (r) retour(r, c.dir[k]); } return true;
  }

  /* ── L'IMAGE ── */
  const tenue = (id) => L.PROFS.find((q) => q.id === id) || L.INVITES.find((q) => q.id === id);
  /* Ce qu'il faut pour peindre quelqu'un : sa feuille, son image de marche, sa tenue de scène. */
  function acteur(id, g, marche) {
    const n = tenue(id), j = n ? null : joueur(id), l = n ? "" : j ? J.lookDe(j) : "", p = n ? poupee(n, { x: g.x, y: g.y, dir: g.dir, moving: true }, l) : { ...j, dir: g.dir, moving: true, look: l }; p.animT = marche; const F = feuille(p, l, "joie"); return { F, im: J.imMarche(F, p), t: n && (n.robe || n.habit) ? n : null, p, j, l };
  }
  function pieces(D2, now, dt, vue, m, zm) {
    if (!ajout() || !Q.q || !Q.r) return; const nk = m.nuit, P = Q.P, e = Q.e, add = (y, fn) => D2.push({ y, fn }); if (vue.x1 < 32) return; add(ET.GRAMO.y + ET.GRAMO.h + 0.02, () => A.gramo(ctx, now, Q.q, D()));
    add(ET.LUSTRE[1] + 3.1, () => { A.fils(ctx, now, nk, Q.dec, clamp(m.pluie * 0.8, 0, 1), P.bat); A.pendus(ctx, zm, now, nk, Q.dec.disco); });
    const pasA = P.k * 2 + P.u * 2, marche = P.u < 0.92 && P.k >= 0 ? pasA : 0, vite = D().id === "valse" ? 0.75 : D().id === "java" ? 0.95 : D().id === "tango" ? 0.25 : 0.30 + 0.5 * (e.tour > 0.02 && e.tour < 0.98 ? 1 : 0), phase = e.an * 2 + P.bat * 0.6, salut = Q.q.t < -5.2 && Q.q.t > -7.4 ? Math.sin(((Q.q.t + 7.4) / 2.2) * Math.PI) : 0, nom = (q, X0, Y0) => { if (q.j && !(q.j === moi() && S.act && S.act.g)) h.nom(q.j, q.j === moi(), X0 * T, Y0 * T - 27); };
    // qui n'est pas encore à sa place y va à pied, dans sa tenue
    const apied = (id, g) => { const q = acteur(id, g, g.pas); add(g.y, () => { if (g.la && Q.r.attend.some((w) => w[0] === id)) { A.seul(ctx, q.F, g.x, g.y, 0, q.t, 0.3 + 0.25 * Math.sin(P.bat * Math.PI) * (Q.q.t > 0 ? 1 : 0), 1, 0); return; } A.marcheur(ctx, q.F, g.x, g.y, g.dir, q.im, q.t, g.pas); nom(q, g.x, g.y); }); };
    for (const c of Q.r.couples) { const a = Q.gens.get(c.a), b = Q.gens.get(c.b); if (!a || !b) continue; if (!a.la || !b.la) { for (const [id, g] of [[c.a, a], [c.b, b]]) apied(id, g); continue; } const [x, y] = L.placeDuo(P, c.i), qa = acteur(c.a, a, marche), qb = acteur(c.b, b, marche + 1); if (!marche) { qa.im = 0; qb.im = 0; } add(y + 0.12, () => { A.couple(ctx, qa, qb, x, y, e, vite, phase, salut); if (m.pluie > 0.3) A.parapluie(ctx, x, y - 0.1, now); nom(qa, a.x, a.y); nom(qb, b.x, b.y); }); }
    for (const s of Q.r.seuls) { const g = Q.gens.get(s.id); if (!g) continue; if (!g.la) { apied(s.id, g); continue; } const q = acteur(s.id, g, marche), f = Q.q.t < 0 ? 1 : [0, 1, 2, 0, 3, 1, 0, 2][(Math.floor(Math.max(0, P.mes) / 2) + 0) % 8]; add(g.y, () => { A.seul(ctx, q.F, g.x, g.y, marche ? q.im : 0, q.t, Q.q.t < 0 ? 0.3 : P.bat, f); nom(q, g.x, g.y); }); }
    for (const [id, x, y] of Q.r.attend) { const g = Q.gens.get(id); if (g) apied(id, g); void x; void y; } for (const [id, g] of Q.gens) if (g.sortie) apied(id, g);
    if (Q.petales.length) add(ET.PISTE.y + ET.PISTE.h + 1, () => A.petales(ctx, Q.petales, dt, now));
  }
  /* Un joueur en train de danser : sa figure est peinte avec les autres (`pieces`). Celui qui invite, lui, attend la main tendue. */
  function corps(p, o, k, ba, x, y) { if (k !== "n") return undefined; const id = String(p.id); if (Q.gens.has(id) && siege(id)) return { y, fn: () => {} }; return { y, fn: () => { h.perso(p, o.soi); A.mainTendue(ctx, x, y, p.dir, J.feuille(p, o.l)); if (o.nom !== false) h.nom(p, o.soi, x * T, y * T - 27); } }; }
  /* Sous les corps : les feux du parquet, les dalles, les empreintes du prochain pas. */
  function sol(now, m, zm) {
    if (!ajout() || !Q.q) return; const nk = m.nuit; A.feuxBal(ctx, now, nk, 1 - Q.dec.disco); const a = S.act && S.act.k === "bal" ? S.act : null, c = L.cheminDe(Q.q.d, Q.q.n), si = a && siege(moiId()), k = a && a.g ? a.g.k : -1; let but = null; const voir = vois();
    if (a && a.g && si && k < c.n && c.T[k] - Q.q.t < voir) { const P1 = { x: c.x[k + 1], y: c.y[k + 1] }, z = D().duo ? L.placeDuo(P1, si.i) : L.placeSeul(P1, si.i); if (D().duo) A.empreintes(ctx, z[0], z[1], c.dir[k], clamp((voir - c.T[k] + Q.q.t) / 0.25, 0, 0.95), true); else but = [Math.floor((z[0] - ET.PISTE.x) / (ET.PISTE.w / ET.PISTE.nx)), Math.floor((z[1] - ET.PISTE.y) / (ET.PISTE.h / ET.PISTE.ny))]; }
    if (Q.dec.disco > 0.005) { const sous = [...Q.gens.values()].map((g) => [g.x, g.y]); for (const p of [moi(), ...autres()]) if (surToit(p) && !Q.gens.has(String(p.id))) sous.push(pied(p)); A.dalles(ctx, zm, nk, Q.dec.disco, Q.q, Q.P, sous, but, now); A.eclatsBoule(ctx, now, nk, Q.dec.disco); }
  }
  const vois = () => (D().id === "tango" || D().id === "chacha" ? 0.95 : 1.35);
  /* Par-dessus : ma flèche, l'éclat de la dernière. */
  function haut(now) {
    const a = S.act; if (!a || a.k !== "bal" || !a.g || !Q.r) return; const si = siege(moiId()); if (!si) return; const [x, y] = D().duo ? L.placeDuo(Q.P, si.i) : L.placeSeul(Q.P, si.i), c = L.cheminDe(Q.q.d, Q.q.n), k = a.g.k, v = vois(); if (k < c.n) { const r = c.T[k] - Q.q.t; if (r < v) A.fleche(ctx, x, y, c.dir[k], r, v); if (k + 1 < c.n && c.T[k + 1] - Q.q.t < v && c.dir[k + 1] !== c.dir[k]) A.suivante(ctx, x, y, c.dir[k + 1]); } if (Q.eclat && now - Q.eclat.t < 420) A.eclat(ctx, x, y, Q.eclat.dir, Q.eclat.r, (now - Q.eclat.t) / 420);
  }
  const bulles = () => { const o = {}; for (const q of [...L.PROFS, ...L.INVITES]) { const g = Q.gens.get(q.id); if (g && g.x != null) o[q.id] = [g.x, g.y - (partenaire(q.id) === moiId() ? 3.5 : 1.95), "toit"]; }   /* à mon bras, il parle au-dessus de ma flèche du haut */ return o; };
  /* La porte de l'ascenseur quand le couple des soirs arrive : le même contrat que la guide de la visite. */
  const porte = (N) => (N === "toit" && Q.porte && performance.now() - Q.porte < 4000 ? { t: B.TR.bascule + (performance.now() - Q.porte) / 1000, la: true } : null);
  const vise = (bx, by) => (S.act && S.act.k === "bal" && !S.act.attend ? [(bx + L.CENTRE[0] * T * 5) / 6, (L.CENTRE[1] - 0.6) * T] : null);
  const pub = (a) => (a.k === "bal" ? ["n", a.avec, Q.q ? Q.q.d : 0, Q.choix ? 1 : 0] : null);
  function choisir(d) { d |= 0; if (!L.DANSES[d]) return; const s = Date.now() / 1000; if (S.act && S.act.k === "bal") finir(true, Q.q); Q.choix = { d, t0: s }; bainsSon("disque"); h.toast(X().change(X().danses[d][0])); if (autres().length) h.demande({ kind: "bains", act: "volley", m: { k: "disque", d } }); }
  function recu(q) { if (!q || !q.m || q.m.k !== "disque") return false; if (String(q.de) === moiId() || moi().zone !== "bains") return true; const d = q.m.d | 0; if (L.DANSES[d]) { Q.choix = { d, t0: Date.now() / 1000 }; if (J.niveau() === "toit") { bainsSon("disque", 1, J.loin(...L.CENTRE)); h.toast(X().changeDe((joueur(String(q.de)) || {}).name || "?", X().danses[d][0]), true); } } return true; }
  function vm(o) { if (S.choix === "disque") o.disque = { d: Q.q ? Q.q.d : 0, choisi: !!Q.choix }; const a = S.act; if (a && a.k === "bal" && Q.q) o.bal = { d: Q.q.d, avec: a.avec === 2 ? null : nomDe(a.avec), attend: !!a.attend, suite: a.g ? a.g.suite : 0, juste: a.g ? a.g.juste : 0, vu: a.g ? a.g.vu : 0, pause: Q.q.t < -0.5 ? Math.ceil(-Q.q.t) : 0 }; }
  function act(k, v) { if (k === "disque") { S.choix = null; choisir(v); return true; } if (k === "bal") { jouer(v | 0); return true; } if (k === "balFin") { finir(true, Q.q); return true; } return false; }
  return { pas, pres, E, touche, geste, pieces, corps, sol, haut, bulles, porte, vise, pub, recu, vm, act, choisir, etat: () => Q };
}
