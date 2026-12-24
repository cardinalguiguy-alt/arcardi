/* =============================================================================
   bainsPaletsJeu.js — LES PALETS DE LA TERRASSE : JOUER, SEUL OU À DEUX (2026-12-24). Les règles : `bainsPalets.js`.
   -----------------------------------------------------------------------------
   Haut et bas : se placer. Tenir E : l'aiguille monte (et haut, bas inclinent la queue) ; lâcher : on pousse. Un ami vient sur l'allée : E, et l'on joue chacun son tour.
   ⚠️ RÉSEAU : le geste seul, `["y", partie, rôle, tirs, [vitesse, pente, y, ...palets avant le tir]]` : un message par tir. La partie porte le numéro de qui l'ouvre.
   Interrupteur : `poolPalets` (AJOUTS, FermeGame.js).
   ========================================================================== */
import * as ET from "./bainsEtages";
import * as R from "./bainsPalets";
import * as BA from "./bainsArt";
import { bainsSon } from "./sonBains";
const T = 16, A = ET.PALETS, TAU = Math.PI * 2, clamp = (v, a, b) => (v < a ? a : v > b ? b : v), lire = () => { try { return JSON.parse(localStorage.getItem("arcardi_bains_palets")) || 0; } catch { return 0; } };
const TEINTES = [["#f7c945", "#c08a1c", "#fff0b0"], ["#2aa39c", "#14625f", "#b8f0e4"]];
export function creerPalets(J) {
  const { h, ctx, S, moi, pied, place, son, fait, autres, feuille } = J, ajout = () => !h.ajout || h.ajout("poolPalets") !== false, X = () => h.L().palets;
  const Q = S.palets || (S.palets = { L: [], reste: 0, vus: {}, chute: [], pousse: {}, pts: [] }), moiId = () => String(moi().id), toit = () => J.niveau() === "toit", enJeu = (p) => p.ba && p.ba[0] === "y", act_ = () => (S.act && S.act.k === "palets" ? S.act : null);
  const surAllee = (x, y) => x > A.x - 1.2 && x < A.x + 2.4 && y > A.y - 0.7 && y < A.y + A.h + 0.9, autre = (a) => (a && a.avec ? autres().find((p) => String(p.id) === a.avec && enJeu(p)) : null), occupe = () => autres().filter(enJeu);
  const nbDe = (p) => (p && p.ba ? p.ba[3] | 0 : 0), monTour = (a) => { const o = autre(a); if (!a.avec || !o) return true; const n = [a.n, Math.max(a.luiN || 0, nbDe(o))]; return R.tour(a.role ? n[1] : n[0], a.role ? n[0] : n[1]) === a.role; }, fige = () => !R.bouge(Q.L);

  function pres(x, y) {
    if (!ajout() || !toit()) return undefined; const a = act_(); if (S.act) return a ? (fige() && monTour(a) && a.n < R.NB ? { k: "bainsPousse" } : null) : undefined; if (!surAllee(x, y)) return undefined;
    const O = occupe(); if (!O.length) return { k: "bainsPalets" }; const seul = O.length === 1 && O[0].ba[2] === 0 && nbDe(O[0]) <= 2 ? O[0] : null; return seul ? { k: "bainsPaletsAmi", avec: String(seul.id), partie: seul.ba[1] } : null;
  }
  function E(q) {
    if (q.k === "bainsPousse") { tenir(true); return true; } if (q.k !== "bainsPalets" && q.k !== "bainsPaletsAmi") return false; const m = moi(), ami = q.k === "bainsPaletsAmi"; S.objet = null; S.guide = null; S.fin = null;
    S.act = { k: "palets", partie: ami ? q.partie : moiId() + ":" + Math.floor(Date.now() / 1000) % 100000, role: ami ? 1 : 0, avec: ami ? q.avec : null, n: 0, y: R.MILIEU, a: 0, t: 0, charge: -1, dit: 0 }; if (!ami) Q.L = []; m.dir = 3; m.moving = false; m.vx = m.vy = 0; h.poste(); return true;
  }
  function tenir(bas) {
    const a = act_(); if (!a) return; if (bas) { if (a.charge < 0 && fige() && monTour(a) && a.n < R.NB && a.t > 0.35) a.charge = 0; return; } if (a.charge < 0) return; const v = Math.round(R.force(R.jauge(a.charge)) * 100) / 100, an = Math.round(a.a * 1000) / 1000, y = Math.round(a.y * 100) / 100; a.charge = -1;
    a.tir = [Math.round(v * 100), Math.round(an * 1000), Math.round(y * 100), ...R.emballer(Q.L)]; Q.L = R.deballer(a.tir.slice(3)); a.n++; partir(moiId(), v, an, y, a.role); h.poste();
  }
  function partir(id, v, an, y, c) { R.tirer(Q.L, y, v, an, c); Q.reste = 0; Q.pousse[id] = performance.now(); bainsSon("palet", 0.7, J.loin(A.x + 2, A.y)); bainsSon("glisse", v / 7.4, J.loin(A.x + 4, A.y)); }
  function touche(code, bas, rep) { const a = act_(); if (!a) return undefined; if (code === "KeyE" || code === "Space") { if (!rep) tenir(bas); return true; } if (bas && code === "Escape") { finir(true); return true; } return false; }
  function geste(a, dt, dx, dy, now, fixe) {
    if (a.k !== "palets") return undefined; fixe(); a.t += dt; const m = moi(), o = autre(a), y = dy || (S.ty || 0); m.dir = 3; if (a.charge >= 0) { a.charge += dt; a.a = clamp(a.a + y * dt * 0.22, -R.ANGLE, R.ANGLE); } else { a.y = clamp(a.y + y * dt * 1.5, A.y + 0.26, A.y + A.h - 0.26); a.a *= Math.max(0, 1 - dt * 5); }
    if (dx < 0 && a.charge < 0 && a.t > 0.6 && fige()) { a.recule = (a.recule || 0) + dt; if (a.recule > 0.45) { finir(true); return true; } } else a.recule = 0;
    // ce que l'autre a tiré, et son nom : il peut finir et ranger sa queue avant que mon dernier palet s'arrête
    if (o) { a.luiN = nbDe(o); a.luiNom = o.name || "?"; }
    // un ami entre dans MA partie : son geste porte mon numéro
    if (!a.avec) { const p = autres().find((q) => enJeu(q) && q.ba[1] === a.partie); if (p) { a.avec = String(p.id); h.toast(X().vient(p.name || "?")); son("juste"); } } else if (!o && (a.luiN || 0) < R.NB) { a.perdu = (a.perdu || 0) + dt; if (a.perdu > 3) { h.toast(X().parti); a.avec = null; a.perdu = 0; if (a.role) { finir(true); return true; } } } else a.perdu = 0;
    const [px, py] = pied(m), Y = a.y + 0.10; if (Math.abs(px - R.JOUEUR) > 0.01 || Math.abs(py - Y) > 0.03) { const k = Math.min(1, dt * 9); place(px + (R.JOUEUR - px) * k, py + (Y - py) * k); } if (fige() && a.n >= R.NB && (!a.avec || (a.luiN || 0) >= R.NB)) { a.fini = (a.fini || 0) + dt; if (a.fini > 1.1) finir(false); } return true;
  }
  function finir(part) {
    const a = act_(); if (!a) return; const m = moi(), v = R.total(Q.L, a.role); S.act = null; place(A.x - 0.2 < 1.4 ? 1.5 : A.x - 0.2, clamp(a.y + 0.1, A.y, A.y + A.h)); m.dir = 3; m.moving = false; if (!part) { const o = autre(a), lui = a.avec ? R.total(Q.L, 1 - a.role) : null, rec = lire(), neuf = !a.avec && v > rec; if (neuf) try { localStorage.setItem("arcardi_bains_palets", JSON.stringify(v)); } catch {} S.fin = { k: "palets", t: performance.now(), v, lui, nom: a.luiNom || (o && o.name) || "?", rec: a.avec ? null : rec, neuf }; if (v > 0) fait("palets"); if (neuf || (lui != null && v > lui)) son("bravo"); } h.poste();
  }
  function pas(dt, now) {
    if (!ajout() || !toit()) { Q.L.length && !act_() && (Q.L = []); return; }
    for (const p of autres()) { if (!enJeu(p)) { delete Q.vus[p.id]; continue; } const c = p.ba[1] + ":" + p.ba[3], t = p.ba[4], a = act_(); if (Q.vus[p.id] === undefined && !(p.ba[3] | 0)) { Q.vus[p.id] = c; if (!a && p.ba[2] === 0) Q.L = []; continue; } if (Q.vus[p.id] === c) continue; Q.vus[p.id] = c; if (!Array.isArray(t) || (a && a.partie !== p.ba[1])) { if (!a && !(p.ba[3] | 0) && p.ba[2] === 0) Q.L = []; continue; } Q.L = R.deballer(t.slice(3)); partir(String(p.id), clamp(t[0] / 100, 0, R.FORCE.max), clamp(t[1] / 1000, -R.ANGLE, R.ANGLE), clamp(t[2] / 100, A.y, A.y + A.h), p.ba[2] ? 1 : 0); }
    const av = R.bouge(Q.L); if (av) { Q.reste += dt; let n = 0; while (Q.reste >= R.PAS && n++ < 40) { Q.reste -= R.PAS; for (const c of R.pas(Q.L)) if (c.k > 0.15) bainsSon("palet", 0.4 + c.k / 4, J.loin(c.x, c.y)); } for (let i = Q.L.length - 1; i >= 0; i--) if (Q.L[i].hors && !Q.L[i].vx && !Q.L[i].vy) { Q.chute.push({ ...Q.L[i], t: now }); Q.L.splice(i, 1); } if (!R.bouge(Q.L)) for (const p of Q.L) { const v = R.vaut(p); if (v !== p.v) { p.v = v; if (v) { Q.pts.push({ x: p.x, y: p.y, v, t: now }); son(v > 0 ? "juste" : "rate", 0.6, p.x, p.y); } } } }
    Q.chute = Q.chute.filter((p) => now - p.t < 900); Q.pts = Q.pts.filter((p) => now - p.t < 1500);
  }

  /* ── L'IMAGE ── */
  function palet(p, k = 1) { const X0 = p.x * T, Y0 = p.y * T, r = R.RAYON * T, C = TEINTES[p.c]; ctx.globalAlpha *= k; ctx.fillStyle = "rgba(30,16,8,0.30)"; ctx.beginPath(); ctx.ellipse(X0 + 0.9, Y0 + 0.9, r, r * 0.95, 0, 0, TAU); ctx.fill(); ctx.fillStyle = "#3a2418"; ctx.beginPath(); ctx.ellipse(X0, Y0 + 0.4, r + 0.4, r + 0.4, 0, 0, TAU); ctx.fill(); ctx.fillStyle = C[1]; ctx.beginPath(); ctx.ellipse(X0, Y0 + 0.3, r, r, 0, 0, TAU); ctx.fill(); ctx.fillStyle = C[0]; ctx.beginPath(); ctx.ellipse(X0, Y0 - 0.7, r, r, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = C[1]; ctx.lineWidth = 0.5; ctx.beginPath(); ctx.ellipse(X0, Y0 - 0.7, r * 0.6, r * 0.6, 0, 0, TAU); ctx.stroke(); ctx.fillStyle = C[2]; ctx.fillRect(X0 - r * 0.5, Y0 - 0.7 - r * 0.72, r * 0.8, 0.75); ctx.globalAlpha /= k; }
  function texte(t, x, y, corps, c) { ctx.font = `800 ${corps}px Futura, "Avenir Next", "Trebuchet MS", sans-serif`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillStyle = c; ctx.fillText(t, x * T, y * T); }
  function sol(now, m, zm, vue) {
    if (vue && vue.x0 > A.x + A.w + 1) return; const nk = m.nuit; ctx.save();
    // les cases du 8 et du 7, en peinture de pont (on voit les lames dessous) ; vues en jeu : des chiffres blancs sur du bois clair ne se lisaient pas
    ctx.globalCompositeOperation = "multiply"; for (const [a, b, c] of [[0, 1, "#ffd27a"], [1, 2, "#6fc4c8"], [2, 3, "#5a93b8"]]) { const ha = R.bord(R.X[a]), hb = b === 3 ? R.bord(R.X[2]) : R.bord(R.X[b]), hd = a === 2 ? hb : ha; ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(R.X[a] * T, (R.MILIEU - hd) * T); ctx.lineTo(R.X[b] * T, (R.MILIEU - hb) * T); ctx.lineTo(R.X[b] * T, (R.MILIEU + hb) * T); ctx.lineTo(R.X[a] * T, (R.MILIEU + hd) * T); ctx.fill(); }
    ctx.globalCompositeOperation = "source-over"; ctx.strokeStyle = "#fff8e6"; ctx.globalAlpha = 0.95 - 0.45 * nk; ctx.lineWidth = 1; const hm = R.bord(R.X[2]); ctx.beginPath(); ctx.moveTo(R.X[3] * T, (R.MILIEU - hm) * T); ctx.lineTo(R.X[2] * T, (R.MILIEU - hm) * T); ctx.lineTo(R.X[0] * T, R.MILIEU * T); ctx.lineTo(R.X[2] * T, (R.MILIEU + hm) * T); ctx.lineTo(R.X[3] * T, (R.MILIEU + hm) * T); for (const x of [R.X[1], R.X[2]]) { ctx.moveTo(x * T, (R.MILIEU - R.bord(x)) * T); ctx.lineTo(x * T, (R.MILIEU + R.bord(x)) * T); } ctx.moveTo(R.X[1] * T, R.MILIEU * T); ctx.lineTo(R.X[3] * T, R.MILIEU * T); ctx.stroke(); for (const [v, x, dy] of R.CASES) texte(v < 0 ? "−10" : String(v), x, R.MILIEU + dy + 0.03, v === 10 ? 6.5 : v < 0 ? 6 : 7, "#fff8e6"); ctx.restore(); if (!ajout()) return;
    const a = act_(); if (a && a.n < R.NB && monTour(a) && fige()) { ctx.save(); ctx.fillStyle = "#fff8e6"; for (let i = 1; i < 9; i++) { const d = i * 0.42 + (now / 900 % 1) * 0.42; ctx.globalAlpha = 0.75 * (1 - i / 9); ctx.fillRect((R.DEPART + d) * T - 0.75, (a.y + a.a * d) * T - 0.4, 2, 0.8); } ctx.restore(); }
    for (const p of Q.chute) palet(p, clamp(1 - (now - p.t) / 900, 0, 1)); for (const p of [...Q.L].sort((x, y) => x.y - y.y)) palet(p); if (a && a.n < R.NB && monTour(a) && fige()) palet({ x: R.DEPART, y: a.y, c: a.role });
    // ceux qui attendent, en pile au bord
    const joueurs = [...(a ? [[a.role, a.n]] : []), ...occupe().map((p) => [p.ba[2] ? 1 : 0, nbDe(p)])]; for (const [c, n] of joueurs) for (let i = 0; i < R.NB - n - (a && c === a.role && monTour(a) && fige() ? 1 : 0); i++) palet({ x: A.x - 0.5, y: A.y + (c ? A.h - 0.2 : 0.35) - i * 0.11, c });
  }
  const haut = (now) => { for (const p of Q.pts) { const u = (now - p.t) / 1500; ctx.save(); ctx.globalAlpha = 1 - u * u; ctx.lineWidth = 2; ctx.strokeStyle = "rgba(40,18,14,0.85)"; ctx.lineJoin = "round"; const t = (p.v > 0 ? "+" : "−") + Math.abs(p.v), y = p.y - 0.5 - 0.7 * u; ctx.font = `800 8px Futura, "Avenir Next", "Trebuchet MS", sans-serif`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.strokeText(t, p.x * T, y * T); texte(t, p.x, y, 8, p.v > 0 ? "#ffe08a" : "#ff9a88"); ctx.restore(); } };
  /* Quelqu'un qui joue : la queue en main, qui recule puis pousse. */
  function corps(p, o, k, ba, x, y, now, Fx, nom) {
    if (k !== "y") return undefined; const a = o.soi ? act_() : null, t = (now - (Q.pousse[String(p.id)] || -1e9)) / 1000, pousse = t < 0.5 ? Math.sin(Math.min(1, t / 0.22) * Math.PI / 2) * (1 - clamp((t - 0.25) / 0.25, 0, 1)) : 0, tire = a && a.charge >= 0 ? 0.25 + 0.3 * R.jauge(a.charge) : 0, d = (pousse * 0.55 - tire) * T, pente = a ? a.a : 0;
    return { y, fn: () => { p.dir = 3; h.perso(p, o.soi); const F = Fx(), [P0, P1] = BA.peau(F), hx = x * T + 5 + d, hy = y * T - 8.5, bx = R.DEPART * T - 4.5 + d, by = y * T - 2 + pente * 6; ctx.save(); ctx.strokeStyle = "#4a2c18"; ctx.lineWidth = 1.75; ctx.beginPath(); ctx.moveTo(hx - 12, hy - 5); ctx.lineTo(bx, by); ctx.stroke(); ctx.strokeStyle = "#e8c892"; ctx.lineWidth = 0.75; ctx.beginPath(); ctx.moveTo(hx - 12, hy - 5.3); ctx.lineTo(bx, by - 0.3); ctx.stroke(); ctx.fillStyle = "#b3202f"; ctx.beginPath(); ctx.moveTo(bx - 1, by - 1); ctx.lineTo(bx + 2, by - 2.6); ctx.lineTo(bx + 2, by + 2.6); ctx.lineTo(bx - 1, by + 1); ctx.fill(); ctx.restore(); for (const [c, q] of [[P1, 0.4], [P0, 0]]) { BA.bras(ctx, x * T + 1, y * T - 12 + q, hx, hy + 0.4 + q, c, 1.75); BA.bras(ctx, x * T - 2, y * T - 12 + q, hx - 7, hy - 3 + q, c, 1.75); }
      if (a && a.charge >= 0) { const u = R.jauge(a.charge), gx = x * T - 13, gy = y * T - 25; ctx.fillStyle = "rgba(40,18,14,0.85)"; ctx.fillRect(gx - 1, gy - 1, 6, 24); for (let i = 0; i < 11; i++) { ctx.fillStyle = i / 11 < u ? (i < 4 ? "#8fe0b8" : i < 8 ? "#ffd25a" : "#ff7a5a") : "rgba(255,255,255,0.14)"; ctx.fillRect(gx, gy + 20.5 - i * 2, 4, 1.5); } } if (!o.soi) nom(y * T - 27); } };
  }
  const vise = (bx, by) => (act_() ? [(bx + (A.x + A.w * 0.55) * T * 2) / 3, (R.MILIEU - 1.2) * T] : (void by, null)), pub = (a) => (a.k === "palets" ? ["y", a.partie, a.role, a.n, a.tir || 0] : null);
  function vm(o) { const a = act_(); if (!a) return; const p = autre(a); o.palets = { moi: R.total(Q.L, a.role), lui: a.avec ? R.total(Q.L, 1 - a.role) : null, nom: a.luiNom || (p && p.name) || "?", reste: R.NB - a.n, tour: monTour(a), fige: fige(), role: a.role, rec: lire() }; }
  function act(k, v) { if (k === "palet") { tenir(!!v); return true; } if (k === "paletY") { S.ty = v; return true; } if (k === "paletsFin") { finir(true); return true; } return false; }
  return { pas, pres, E, touche, geste, pieces: () => {}, corps, sol, haut, vise, pub, vm, act, etat: () => Q };
}
