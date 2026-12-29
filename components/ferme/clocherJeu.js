"use client";
/* =============================================================================
   clocherJeu.js — LA CHAMBRE DES CLOCHES, EN JEU (2026-12-25) : monter, prendre une corde et sonner, réveiller les pigeons, lire la planche des sonneurs, regarder la ville.
   -----------------------------------------------------------------------------
   Guillaume : « travailler sur la salle de la cloche, qui doit être au niveau du reste ». `creerClocher(h, X)` : une dépendance de la cathédrale (`nefJeu.js`), même zone, mêmes
   gens, même caméra ; `h` est le contrat de la nef, `X` ce que la nef prête (S, moi, pied, place).
   · SONNER, C'EST SENTIR LE BALANCEMENT. On tire quand la poignée redescend ; à contretemps, la cloche se retient. Rien ne sonne tout de suite : il faut trois ou quatre bons
     coups pour que le battant touche, comme en vrai (`clocher.js`). Lâchée, elle sonne encore une dizaine de secondes, puis de moins en moins.
   · CE QUI VOYAGE : un message par coup de corde (la cloche, son angle, son élan), relayé par l'hôte comme la musique de l'orgue. Chacun refait le balancement chez soi ; personne
     n'envoie rien pendant qu'elle tourne toute seule. Celui qui arrive au milieu la voit bouger au coup suivant.
   · LES TROIS ENSEMBLE, à toute volée : seul, en courant d'une corde à l'autre, ou à trois. Les pigeons ne s'en remettent pas.
   ⚠️ ON ENTEND DE PARTOUT, MAIS PEU : `OUIE` (clocher.js). Dehors, c'est une cloche lointaine (Guillaume : « plus discret de l'extérieur »).
   Interrupteur : `AJOUTS.nefCloches` (FermeGame.js) ; coupé, on remonte dans l'ancienne salle du beffroi.
   ========================================================================== */
import * as K from "./clocher";
import * as B from "./clocherArt";
import { coup, clocherSon, vent, silence, preparer, coteDe } from "./sonClocher";
const T = 16, clamp = (v, a, b) => (v < a ? a : v > b ? b : v), doux = (u) => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); };
const LACHE = 12000, VOLEE = 0.62;                        // sans tirer pendant douze secondes, on lâche ; l'amplitude à partir de laquelle une cloche compte dans la volée

export function creerClocher(h, X) {
  const { ctx } = h, { S, moi, pied, place } = X, L = () => h.L().clocher;
  const Q = X.avant || { c: K.CLOCHES.map(() => ({ s: K.neuve(), t: -1e9, qui: null, saut: 0, vif: 0, recu: 0, frappe: -1e9 })), oiseaux: null, poudre: [], volee: 0, heure: -1, coups: [], sonT: 0, tir: 0, juste: 0, jugeT: -1e9 };
  const ici = () => { const m = moi(); return m && m.zone === "nef" && K.enHaut(pied(m)[0]); }, son = (n, k = 1) => clocherSon(n, k);

  /* ── D'OÙ L'ON ÉCOUTE ── */
  function ouie() { const m = moi(); if (m.zone === "nef") return ici() ? K.OUIE.clocher : S.console || (S.act && S.act.k === "orgue") ? K.OUIE.console : K.OUIE.nef; if (m.zone === "town") return K.OUIE.ville(h.distClocher ? h.distClocher(m) : 200); return null; }
  function frappe(i, f, quand) { const now = performance.now(), q = Q.c[i], o = ouie(); q.frappe = now; if (o) coup(i, f, o, quand, ici() ? coteDe(i, pied(moi())[0]) : 0); if (!ici()) return; effraie(i, f, now); if (f > 0.25) for (let k = 0; k < 5; k++) Q.poudre.push({ x: K.CLOCHES[i].x + (Math.random() - 0.5) * 4.4, y: 26.4 + Math.random() * 1.4, t: now + Math.random() * 400, d: 2200 + Math.random() * 1800, g: Math.random() * 7, s: Math.random() * 0.6, k: f }); if (Q.poudre.length > 90) Q.poudre.splice(0, Q.poudre.length - 90); }
  /* Une même boucle dans la chambre (à chaque image), dans la nef et en ville (quatre fois par seconde : `balance` rend l'instant exact de chaque coup). */
  function balancer(dt, now) {
    let n = 0; Q.c.forEach((q, i) => { if (q.vif > 0 || q.s.w || q.s.a) { const c = K.CLOCHES[i], av = q.s.w; q.vif = K.balance(q.s, c, dt, (f, t) => frappe(i, f, dt > 0.1 ? t : 0)) ? 1 : 0; if (ici() && av * q.s.w < 0 && Math.abs(q.s.a) > 0.35) son("bois", clamp(Math.abs(q.s.a), 0, 1)); } q.saut *= Math.exp(-dt * 6); if (Math.abs(q.saut) < 0.002) q.saut = 0; if (q.vif && K.amplitude(q.s, K.CLOCHES[i]) > VOLEE && now - q.frappe < 3500) n++; });
    if (n === 3 && now - Q.volee > 45000) { Q.volee = now; if (ici()) h.toast(L().volee, true); else if (moi().zone === "nef") h.toast(L().voleeNef, true); }
  }
  const entendu = () => { for (const p of h.players().values()) if (!p.sleeping && (p.zone === "nef" || (p.zone === "town" && (!h.distClocher || h.distClocher(p) < 110)))) return true; return false; };
  /* Un coup de corde. Le mien d'abord, tout de suite ; puis il part, si quelqu'un peut l'entendre. */
  function tirer(i) {
    const now = performance.now(), q = Q.c[i], c = K.CLOCHES[i]; if (now - Q.tir < 260) return; Q.tir = now; q.t = now; q.vif = 1; const amp = K.amplitude(q.s, c), k = K.tire(q.s, c, 1); Q.juste = k; Q.jugeT = now; Q.coups.push(k > 0.5 ? 1 : 0); if (Q.coups.length > 8) Q.coups.shift(); if (S.act) S.act.tire = now; son("corde", k > 0 ? 1 : 0.7); void amp;
    if (entendu()) h.demande({ kind: "nef", act: "cloche", c: i, s: [q.s.a, q.s.w, q.s.b, q.s.v].map((v) => Math.round(v * 1000) / 1000) });
  }
  /* Le coup d'un autre : sa cloche devient la mienne. L'écart (le temps du voyage) se résorbe en une demi-seconde au lieu de sauter. */
  function recu(q) { const m = moi(); if (!q || String(q.de) === String(m.id)) return; const i = q.c | 0, c = Q.c[i]; if (!c || !Array.isArray(q.s)) return; const [a, w, b, v] = q.s.map((x) => (Number.isFinite(+x) ? clamp(+x, -9, 9) : 0)), av = c.s.a + c.saut; Object.assign(c.s, { a, w, b, v }); c.saut = clamp(av - a, -0.6, 0.6); c.vif = 1; c.qui = String(q.de); c.recu = performance.now(); if (ici()) son("corde", 0.5); }

  /* ── ENTRER, REDESCENDRE ── */
  function entrer() { const m = moi(), now = performance.now(); place(K.ARRIVEE.x, K.ARRIVEE.y); m.dir = 3; m.moving = false; Q.arrive = now; Q.poudre = []; const nuit = h.ambiance().nuit > 0.5; Q.oiseaux = K.PERCHOIRS.map(([x, y, z, s], g) => ({ x, y, z, s, g, X: x, Y: y, Z: z, vol: false, t: now + g * 900, pic: 0, ou: nuit && z < 1 ? 1 : 0 })); if (nuit) Q.oiseaux.forEach((p) => { if (p.ou) { p.vol = false; p.parti = 1e15; } }); setTimeout(() => { if (ici() && !Q.vu) { Q.vu = true; h.toast(L().bienvenue, true); } }, 1500); }
  const quitter = () => { silence(); };

  /* ── CE QUE E FERAIT ICI ── */
  const sonneurs = () => { const s = new Map(); for (const p of h.players().values()) if (p.zone === "nef" && !p.sleeping && p.ne && p.ne[0] === "s") s.set(p.ne[1] | 0, p); return s; };
  function pres() {
    const [x, y] = pied(moi()), P = [], add = (k, px, py, r, o) => { const d = Math.hypot(px - x, py - y); if (d < r) P.push({ k, d: d / r, ...o }); }, pris = sonneurs();
    add("clDescendre", K.ESCALIER.x + 0.75, K.ESCALIER.y, 1.25); K.SONNEUR.forEach((q, i) => { if (!pris.has(i)) add("clSonner", q.x, q.y, 1.35, { i }); }); add("clBalcon", K.BALCON.x, K.BALCON.y, 1.5); add("clPlanche", K.TABLEAU.x, 35.3, 1.35); add("clHorloge", K.MECANISME.x, 36.6, 1.5); add("clBalconNord", 110, 35.0, 1.15);
    P.sort((a, b) => a.d - b.d); return P[0] || null;
  }
  function E(q) {
    const m = moi(), now = performance.now(), a = S.act; if (a && a.k === "sonne") { tirer(a.i); return true; } if (!q) return false; const arret = () => { m.moving = false; m.vx = m.vy = 0; m.animT = 0; };
    if (q.k === "clDescendre") { X.descendre(); return true; } if (q.k === "clSonner") { const [x, y] = pied(m), s = K.SONNEUR[q.i], V = X.prendre && X.prendre([s.x, OEIL_Y, 1.95], Math.PI / 2, OEIL_T); arret(); S.act = { k: "sonne", i: q.i, t: now, de: [x, y] }; if (V) { const { part, ...vue } = V; Object.assign(S.act, vue); part(); } place(s.x, s.y); m.dir = 0; Q.coups = []; Q.c[q.i].t = now; son("corde", 0.6); h.poste(); return true; }
    if (q.k === "clBalcon" || q.k === "clBalconNord") { arret(); if (q.ou && X.aller && X.aller(q)) return true; m.dir = q.k === "clBalcon" ? 0 : 1; if (!X.regarder(q.k === "clBalcon" ? Math.PI / 2 : -Math.PI / 2)) X.voir({ quoi: "balcon" }); return true; }
    if (q.k === "clPlanche") { arret(); m.dir = 1; X.voir({ quoi: "sonneurs" }); return true; } if (q.k === "clHorloge") { arret(); m.dir = 1; X.voir({ quoi: "rouages" }); return true; } return false;
  }
  function lacher() { const a = S.act; if (!a || a.k !== "sonne") return; const m = moi(), s = K.SONNEUR[a.i]; if (a.vue && X.rendre) { X.rendre(a, [s.x, s.y + 0.05]); return; } S.act = null; place(s.x, s.y + 0.05); m.dir = 0; h.poste(); }
  /* 2026-12-26 — À LA CORDE, PAR SES YEUX : on se tient derrière elle, face à la cloche : la poignée passe en bas de l'image, la cloche est en haut. ⚠️ Un pas plus au nord, la poutre basse de la charpente barre la vue. Le corps suit la corde : on se penche quand elle descend, on se hausse quand elle remonte, et le regard l'accompagne. */
  const OEIL_Y = 36.74, OEIL_T = 0.47; let plie = 0;
  function yeux(a, dt) { const i = a.i, c = K.CLOCHES[i], but = clamp(monte(i) / (c.roue * 0.62), -1, 1); plie += (but - plie) * Math.min(1, dt * 9); a.vue.o = [K.SONNEUR[i].x, OEIL_Y, 1.95 + envol(i) * 0.9 + (plie < 0 ? plie * 0.16 : plie * 0.05)]; }
  /* À la corde : E, Espace, ↓ ou un clic tirent ; ←, →, ↑ ou Échap lâchent (une flèche déjà tenue ne lâche pas : on vient d'arriver en marchant). */
  function touche(code, rep) { const a = S.act; if (!a || a.k !== "sonne") return false; if (["KeyE", "Space", "ArrowDown", "KeyS", "Enter"].includes(code)) { if (!rep) tirer(a.i); return true; } if (code === "Escape") { lacher(); return true; } if (["ArrowLeft", "ArrowRight", "ArrowUp", "KeyA", "KeyD", "KeyQ", "KeyW", "KeyZ"].includes(code)) { if (performance.now() - a.t > 350) lacher(); return true; } return false; }

  /* ── À CHAQUE IMAGE, LÀ-HAUT ── */
  function pas(dt, now) {
    const amb = h.ambiance(), a = S.act, m = moi(); if (now - Q.sonT > 700) { Q.sonT = now; vent(0.5 + 0.7 * amb.pluie + 0.3 * amb.nuit); } oiseaux(dt, now, amb);
    if (a && a.k === "sonne") { m.moving = false; m.animT = 0; m.vx = m.vy = 0; m.dir = 0; place(K.SONNEUR[a.i].x, K.SONNEUR[a.i].y); if (now - Math.max(a.t, Q.c[a.i].t) > LACHE && !Q.c[a.i].vif) lacher(); }
    const sec = Math.floor(now / 1000), [x, y] = pied(m), d = Math.hypot(x - K.MECANISME.x, y - 36.4); if (sec !== Q.sec) { Q.sec = sec; if (d < 7) son(sec % 2 ? "tic" : "tac", 1 - d / 7.5); }      // le tic-tac ne s'entend que de près
    const hh = Math.floor(amb.min / 60); if (Q.heure !== hh) { const av = Q.heure; Q.heure = hh; if (av >= 0) { const n = K.coupsDe(hh); Q.marteau = Array.from({ length: n }, (_, i) => now + 900 + i * 2100); } } if (Q.marteau && Q.marteau.length && now >= Q.marteau[0]) { Q.dernier = Q.marteau.shift(); frappe(0, 0.34, 0); if (!Q.c[0].vif) { Q.c[0].s.w += 0.035; Q.c[0].vif = 1; } }      // l'heure : un marteau, de l'extérieur ; la cloche frémit
  }

  /* ── LES PIGEONS ── un coup les fait partir par les baies ; ils reviennent quand c'est calme, l'un après l'autre. La nuit, ils dorment ailleurs, sauf ceux de la charpente. */
  function effraie(i, f, now) { if (!Q.oiseaux || f < 0.12) return; let n = 0; for (const p of Q.oiseaux) { if (p.parti || p.vol) { if (p.parti && p.parti < 1e14) p.parti = Math.max(p.parti, now + 9000 + p.g * 1700); continue; } n++; const d = Math.hypot(p.x - K.CLOCHES[i].x, 2); p.vol = true; p.t0 = now + d * 70 + p.g * 45; p.de = [p.x, p.y, p.z]; const sud = p.y > 40; p.vers = sud ? [110 + (p.x - 110) * 0.3, 47, 5.5] : [110 + (p.g % 2 ? 0.7 : -0.7), 33.2, 7.2 + (p.g % 3) * 0.5]; p.fin = p.t0 + 1100 + d * 90; p.va = 1; } if (n) son("ailes", clamp(n / 4, 0.4, 1)); }
  function oiseaux(dt, now, amb) {
    if (!Q.oiseaux) return; const [x, y] = pied(moi());
    for (const p of Q.oiseaux) {
      if (p.parti) { if (now > p.parti && !(amb.nuit > 0.5 && p.Z < 5)) { p.parti = 0; p.vol = true; p.va = 0; p.t0 = now; p.fin = now + 1900; p.de = [110 + (p.g % 2 ? 0.6 : -0.6), 33.2, 7.4]; p.vers = [p.X, p.Y, p.Z]; } continue; }
      if (p.vol) { const u = clamp((now - p.t0) / (p.fin - p.t0), 0, 1); if (now < p.t0) continue; const e = p.va ? u * u * (1.6 - 0.6 * u) : doux(u), arc = Math.sin(u * Math.PI) * (p.va ? 0.9 : 1.3); p.x = p.de[0] + (p.vers[0] - p.de[0]) * e; p.y = p.de[1] + (p.vers[1] - p.de[1]) * e; p.z = p.de[2] + (p.vers[2] - p.de[2]) * e + arc; p.s = p.vers[0] >= p.de[0] ? 1 : -1; p.plane = !p.va && u > 0.55 && u < 0.86; if (u >= 1) { if (p.va) { p.parti = now + 12000 + p.g * 1900 + Math.random() * 3000; p.vol = false; } else { p.vol = false; p.x = p.X; p.y = p.Y; p.z = p.Z; p.t = now + 800; p.s = p.g % 2 ? 1 : -1; } } continue; }
      if (p.Z < 0.5 && Math.hypot(p.x - x, p.y - y) < 1.5) { effraie(1, 0.2, now); }      // on lui marche dessus : tout le monde part, évidemment
      if (now > p.t) { const r = Math.random(); p.t = now + 1400 + Math.random() * 4200; if (r < 0.35) p.s = -p.s; else if (r < 0.62 && p.Z < 0.5) { p.picT = now; } else if (r < 0.80) p.nezT = now; else if (r > 0.94 && amb.nuit < 0.5) son("roucoule", clamp(1.2 - Math.hypot(p.x - x, p.y - y) / 12, 0.15, 1)); } p.pic = p.picT ? clamp((now - p.picT) / 900, 0, 1) * (now - p.picT < 900 ? 1 : 0) : 0; p.nez = now - (p.nezT || -1e9) < 700;
    }
    if (amb.nuit > 0.5 && now - (Q.hul || 0) > 38000) { if (Q.hul) son("hulule", 1); Q.hul = now + Math.random() * 20000; }
  }

  /* ── L'IMAGE ── */
  const angle = (i) => Q.c[i].s.a + Q.c[i].saut, monte = (i) => { const c = K.CLOCHES[i], a = angle(i); return -a * c.sens * c.roue * 0.62; };
  /* Ce que la grande cloche soulève de celui qui la sonne : trente centimètres au plus, quand la corde remonte. */
  const main = (i) => clamp(K.POIGNEE + 0.1 + monte(i), 0.85, 1.95);      // la hauteur des mains, dans la vue en 3D
  const envol = (i) => clamp((monte(i) - 0.72) * [0.55, 0.32, 0.18][i], 0, [0.42, 0.26, 0.12][i]);
  function corps(p, o, now) {
    const i = o.ne[1] | 0, s = K.SONNEUR[i], c = K.CLOCHES[i]; if (!s) return null; const e = envol(i), bas = clamp(-monte(i) / (c.roue * 0.62), -1, 1);
    return { y: s.y, fn: () => { ctx.fillStyle = "rgba(0,0,0,.24)"; ctx.beginPath(); ctx.ellipse(s.x * T, (s.y + 0.02) * T, 6 - e * 4, 2.1 - e, 0, 0, 7); ctx.fill(); ctx.save(); ctx.translate(0, -e * T); h.sonneur(p, o.l, s.x * T - 8, (s.y - h.C.footY(0)) * T, bas); ctx.restore(); B.corde(ctx, i, monte(i), now, Math.abs(Q.c[i].s.w) * 0.1, h.ambiance().nuit); if (o.nom !== false) h.nom(p, o.soi, s.x * T, (s.y - 2.35 - e) * T); } };
  }
  function scene(D, zm, amb, vue, now, sonnent) {
    const nk = amb.nuit; B.socle(ctx); B.fond(ctx, zm, nk); B.debout(D, ctx, zm, nk); B.lanternes(D, ctx, now, nk); D.push({ y: 36.01, fn: () => B.rouages(ctx, now, amb.min, nk) });
    K.CLOCHES.forEach((c, i) => { const a = angle(i); D.push({ y: K.ROUE_Y + 0.05, fn: () => B.roue(ctx, i, a, zm, nk) }); D.push({ y: c.y - 0.01, fn: () => B.battant(ctx, i, a, Q.c[i].s.b + Q.c[i].saut, nk) }); D.push({ y: c.y, fn: () => B.cloche(ctx, i, a, zm, nk) }); if (!sonnent.has(i)) D.push({ y: K.CORDES[i].y + 0.02, fn: () => B.corde(ctx, i, monte(i), now, Math.abs(Q.c[i].s.w) * 0.1, nk) }); });
    { const u = Q.marteau && Q.marteau.length ? (now - Q.marteau[0]) / 1000 : (now - (Q.dernier || -1e9)) / 1000; const r = Math.abs(angle(0)) > 0.10; D.push({ y: 39.36, fn: () => B.marteau(ctx, u, r, nk) }); }
    if (Q.oiseaux) { const F = h.sprites().birds; for (const p of Q.oiseaux) if (!p.parti) D.push({ y: p.z > 5 ? p.y + 0.45 : p.y + 0.01, fn: () => B.pigeon(ctx, p, zm, nk, now, F) }); } { const nuit = nk > 0.5, [x] = pied(moi()); D.push({ y: K.CHOUETTE.y + 0.44, fn: () => B.chouette(ctx, zm, nk, now, nuit, nuit ? 0.20 * Math.sin(now / 4100) * (x > 112 ? 1 : 0.3) : 0) }); }
  }
  function apres(amb, now) { B.poudre(ctx, Q.poudre, now); B.rais(ctx, clamp(amb.soleil, 0.1, 1) * (1 - amb.nuit), now, amb.min); }
  function contempler(W, H, X_, cy, hh, a, nk, now) { if (a.quoi === "sonneurs") B.plaque(ctx, X_, cy, hh, L().noms, L().sonneurs[0]); else if (a.quoi === "balcon") B.auBalcon(ctx, W, H, nk, h.saison ? h.saison() : "summer", now, h.neigeAuSol ? h.neigeAuSol() : 1); else if (a.quoi === "rouages") { const q = B.cadreHorloge, e = Math.min(hh / (q.h + 0.1), W / 4) / T; ctx.save(); ctx.translate(X_, cy); ctx.scale(e, e); ctx.translate(-(q.x + q.w / 2) * T, -(q.y + q.h / 2) * T); B.horloge(ctx, nk); B.rouages(ctx, now, h.ambiance().min, nk); ctx.restore(); } }
  /* Ce que la vue en 3D doit poser (`nefMonde.mobilier`) : [maillage, O, angle dans le plan de l'image, échelle en z]. */
  function mobiles(now) {
    const L = []; K.CLOCHES.forEach((c, i) => { const a = angle(i), b = Q.c[i].s.b + Q.c[i].saut, z = c.z; L.push(["cloche" + i, [c.x, c.y, z], a], ["roue" + i, [c.x, K.ROUE_Y, z], a], ["battant" + i, [c.x - Math.sin(a) * K.MOUTON, c.y, z - Math.cos(a) * K.MOUTON], b]); const r = K.CORDES[i], p = K.POIGNEE + monte(i); L.push(["corde", [r.x, r.y, z], 0, Math.max(0.1, z - p)], ["poignee", [r.x, r.y, p], 0]); });
    if (Q.oiseaux) for (const p of Q.oiseaux) if (!p.parti && !p.vol) L.push(["pigeon", [p.x, p.y, p.z], 0, 1, p.s]); L.push(["chouette", [K.CHOUETTE.x, K.CHOUETTE.y, K.CHOUETTE.z], 0]); void now; return L;
  }
  function vm(o) { const a = S.act; if (a && a.k === "sonne") { const c = K.CLOCHES[a.i], now = performance.now(), q = Q.c[a.i]; o.sonne = { i: a.i, amp: Math.round(K.amplitude(q.s, c) / K.AMPLI * 20) / 20, tir: q.s.w * c.sens > 0.12 || (Math.abs(q.s.a) < 0.09 && Math.abs(q.s.w) < 0.25), juge: now - Q.jugeT < 700 ? (Q.juste > 0.5 ? 1 : Q.juste > 0 ? 0 : -1) : null, n: Q.coups.length }; } o.tour = true; return o; }
  return { Q, ici, balancer, recu, entrer, quitter, pres, E, lacher, touche, pas, yeux, corps, scene, apres, contempler, mobiles, main, vm, sonneurs, tirer: () => { const a = S.act; if (a && a.k === "sonne") tirer(a.i); }, preparer, prete: (zm, nk, vue) => B.prete(zm, nk, vue), vallee: (W, H, cam, nk) => B.vallee(ctx, W, H, cam, nk, h.saison ? h.saison() : "summer", h.neigeAuSol ? h.neigeAuSol() : 1), meteo: (W, H, x0, x1, amb, now) => B.meteo(ctx, W, H, x0, x1, amb.pluie || 0, amb.neige || 0, now) };
}
