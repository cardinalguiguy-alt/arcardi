/* =============================================================================
   bainsLieux.js — ÊTRE À L'ÉTAGE, SUR LE TOIT, DANS LA SERRE (2026-12-24, lot 2) : CE QU'ON Y FAIT, QUI ON Y CROISE.
   -----------------------------------------------------------------------------
   `bainsJeu.js` tient la salle, le corps et l'image ; il prête ici ses outils (`J`) et nous appelle aux bons moments : l'invite (`pres`), le geste (`E`), le pas
   (`pas`), le décor (`fond`, `sol`, `pieces`, `haut`, `ecran`), un corps dans une posture d'ici (`corps`). Les plans : `bainsEtages.js` ; les peintures : `bainsLieuxArt.js`.
   CE QU'ON FAIT : l'ascenseur, la porte de la serre ("passe") ; le massage (respirer avec la fleur) ; flotter sous les constellations ; la tisane ; la longue-vue ; la
   barre et la corne ; le verre au Hublot, et trinquer ; les perroquets, qui répètent ce qu'on vient d'écrire ; le château ; la gym de Jean-Mi ; le volley.
   ⚠️ CHAQUE AJOUT A SON INTERRUPTEUR (`AJOUTS`, FermeGame.js, lus par `h.ajout`) : poolFish, poolStars, poolSpyglass, poolHorn, poolToast, poolParrots, poolWaves, poolGym, poolVolley.
   ⚠️ RÉSEAU : tout tient dans la position et le geste (`ba`), sauf le volley : un message par touche, et seulement s'il y a quelqu'un d'autre dans la serre.
   ========================================================================== */
import { creerSable, dansTerrain } from "./sableVolley";      // 2026-12-27 — le terrain se laboure à mesure qu'on joue
import * as B from "./bains";
import * as ET from "./bainsEtages";
import * as LA from "./bainsLieuxArt";
import * as BA from "./bainsArt";
import * as BE from "./bainsEau";
import * as G from "./bainsGym";
import * as V from "./bainsVolley";
import * as VU from "./bainsVue";
import * as VA from "./bainsVallee";
import { creerVisite } from "./bainsVisiteJeu";
import { creerBal } from "./bainsBalJeu";
import { creerPalets } from "./bainsPaletsJeu";
import { CADRES } from "./bainsCadres";
import { bainsSon, bainsLieu, gymMusique } from "./sonBains";
const T = 16, clamp = (v, a, b) => (v < a ? a : v > b ? b : v), ease = (u) => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); }, lire = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch { return d; } }, garder = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
export const ETAGES = ["etage", "rdc", "toit"];                         // les boutons de l'ascenseur (la serre a sa porte)
/* 2026-12-24 — les battants de l'image FERMÉE coulissent sur une cabine peinte ici (`LA.cabine`) : les images « ouvertes » de Blender sortaient noires (l'intérieur
   d'une boîte close ne reçoit pas de lumière) et sautaient d'un état à l'autre. `l` : ce que prennent les montants ; `h` : la hauteur des battants. */
const ASC = { rdc: { R: B.ASCENSEUR, im: "ascenseur", l: 0.16, h: 2.7, verre: 0.72 }, etage: { R: ET.ASC1, im: "e_asc", l: 0.16, h: 2.7, verre: 0.72 }, toit: { R: ET.CABANE, im: "t_cabane", l: 1.3, h: 2.36, verre: 1 } };
/* Le trajet, en secondes : les portes s'ouvrent, on entre, elles se ferment, noir, on change d'étage, elles s'ouvrent, on sort. */
const { TR, TP, PORTES } = B;                                           // dans `bains.js` : la guide de la visite prend les mêmes portes, au même pas
/* Les remplaçants du volley, les élèves de la gym, et Jean-Mi. */
export const EQUIPIERS = { brice: { g: "m", o: 3, m: "6" }, solene: { g: "f", o: 2, m: "c" }, momo: { g: "m", o: 5, m: "2" }, ines: { g: "f", o: 7, m: "f" } };
const JEANMI = { id: "jeanmi", g: "m", o: 4, m: "6", x: B.SCENE.x + B.SCENE.w / 2, y: B.SCENE.y + 1.0 };
const ELEVES = [["f", 1, "b", 57.6, 46.6], ["m", 6, "9", 60.0, 47.9], ["f", 5, "g", 62.6, 46.8], ["f", 3, "d", 65.4, 47.6], ["m", 2, "4", 58.6, 49.6], ["f", 7, "i", 63.4, 49.4]].map(([g, o, m, x, y], i) => ({ id: "eleve" + i, g, o, m, x, y }));
/* Le souffle du massage : quatre secondes pour s'ouvrir, quatre pour se fermer. Rend [ouverture 0 à 1, on inspire]. */
export const souffleA = (t) => { const u = (t % 8) / 8; return [u < 0.5 ? ease(u * 2) : ease(2 - u * 2), u < 0.5]; };
const ZEN = 13;                                                         // secondes bien respirées pour un massage complet

export function creerLieux(J) {
  const { h, ctx, canvas, S, EAUX, F, moi, pied, place, nu, son, fait, autres, corpsDe, feuille, poupee } = J, ajout = (k) => !h.ajout || h.ajout(k) !== false;
  const Z = S.lieux || (S.lieux = { bulles: {}, dit: {}, portes: { rdc: 0, etage: 0, toit: 0 }, corneT: -1e9, corneN: 0, roue: 0, ciel: 0, carnet: lire("arcardi_bains_lunette", []).map((q) => (q === "beffroi" ? "cloches" : q)), amis: {}, mot: 0, chateau: 0, titre: null, vu: {}, tchin: -1e9, houle: 0, sirene: 0, toc: 0, voix: -1e9, vus: {} });
  const L = () => h.L().lieu, dansSalle = (...N) => { const [x, y] = pied(moi()); return N.includes(B.salleA(x, y)); }, s0 = () => Date.now() / 1000;
  /* Une phrase d'une liste (jamais deux fois la même de suite), dans une bulle au-dessus de qui parle. */
  /* 2026-12-25 — où est quelqu'un, et à quelle hauteur est sa bulle : [x, y, niveau] ; pour les mots échangés pendant la visite. */
  function ouEst(id, s) { const p = B.PERSONNEL.find((q) => q.id === id); if (p) return [p.x, p.y - (p.z || 0) - 1.95, B.niveauA(p.y).id]; if (B.TOURS[id] && id !== "marche") { const t = B.tourA(id, s); return [t.x, t.y - 1.95, B.niveauA(t.y).id]; } const q = B.HABITUES.find((v) => v.id === id); if (!q) return null; const e = B.habitueA(q, s); return [e.x, e.y - (e.eau ? 1.35 : e.siege != null ? 1.6 : 1.95), B.niveauA(e.y).id]; }
  function dit(qui, txt) { let v = txt; if (Array.isArray(txt)) { do v = txt[Math.floor(Math.random() * txt.length)]; while (txt.length > 1 && v === Z.dit[qui]); } Z.dit[qui] = v; Z.bulles[qui] = { t: performance.now(), txt: v }; }

  /* 2026-12-24 — QUI PASSE DANS LA RUE DU BAS, vu du toit : quelques habitants (leur marche se déduit de l'heure), et LES AMIS QUI SONT VRAIMENT EN VILLE, à la
     place où on les verrait d'ici (`versTableau` : le cap). Leur position nous arrive déjà : rien de plus ne voyage. ⚠️ `dt` nul : on relit, on n'avance pas. */
  const PASSANTS = [["f", 1, 5.2, 60], ["m", 3, -6.1, 420], ["f", 6, 7.4, 760], ["m", 0, 4.6, 1010], ["m", 5, -5.0, 1180], ["f", 2, -7.8, 250]], RUE_L = 1300;
  function gensVille(now, dt, amb) {
    const s = Date.now() / 1000, o = [], A = amb || Z.amb || {}; if (amb) Z.amb = amb; const n = Math.round(PASSANTS.length * (1 - 0.6 * (A.nuit || 0)) * (1 - 0.6 * (A.pluie || 0)));
    PASSANTS.slice(0, n).forEach(([g, t, v, d], i) => { const p = { gender: g, outfit: t, moving: true, animT: s * Math.abs(v) * 0.75 + i }, f = feuille(p, ""); o.push({ x: ((((d + v * s) % RUE_L) + RUE_L) % RUE_L) - 24, dir: v > 0 ? 3 : 2, f, im: J.imMarche(f, p) }); });
    if (ajout("poolFriendsSeen")) for (const p of h.players().values()) { if (p.zone !== "town" || p.x == null) continue; const x = VA.versTableau(p.tx == null ? p.x : p.tx, p.ty == null ? p.y : p.ty), q = Z.amis[p.id] || (Z.amis[p.id] = { x, dir: 0, pas: 0, b: 0 }), av = q.x; q.x += (x - q.x) * Math.min(1, dt * 2.5); if (Math.abs(x - q.x) > 400) q.x = x; if (dt) { q.b += ((Math.abs(q.x - av) / dt > 1.2 ? 1 : 0) - q.b) * Math.min(1, dt * 6); if (q.b > 0.4) { q.dir = x > q.x ? 3 : 2; q.pas += dt * 7; } else { q.dir = 0; q.pas = 0; } } const c = { gender: p.gender, outfit: p.outfit, moving: q.b > 0.4, animT: q.pas }, f = feuille(c, h.look(p.id) || ""); o.push({ x: q.x, dir: q.dir, f, im: J.imMarche(f, c), nom: p.name || "?" }); }
    return o;
  }

  /* ── PASSER D'UN NIVEAU À L'AUTRE ── */
  const niveau = () => B.niveauA(pied(moi())[1]).id;
  /* 2026-12-24 — la terrasse a ses deux jeux à elle : le bal et les palets. Même contrat : `undefined` veut dire « pas pour moi ». */
  const JT = { ...J, dit, niveau, lookDe: (p) => (p === moi() ? J.monLook() : p.look || "") }, BL = creerBal(JT), PT = creerPalets(JT), TER = [BL, PT], premier = (f) => { for (const q of TER) { const r = f(q); if (r !== undefined) return r; } return undefined; };
  function partir(vers) {
    const m = moi(), n = niveau(); if (vers === n) return; const asc = vers !== "serre" && n !== "serre"; S.objet = null; S.guide = null; S.act = { k: "passe", asc, de: n, vers, t: 0, a: pied(m) }; m.vx = m.vy = 0; if (asc) bainsSon("ascenseur"); else son("pied"); h.poste();
  }
  function passer(a, dt) {
    const m = moi(), av = a.t; a.t += dt; const va = (p, q, u) => { place(p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u); m.moving = u > 0 && u < 1; m.animT = m.moving ? (m.animT || 0) + dt * 9 : 0; }, q = a.asc ? TR : TP; m.vx = m.vy = 0;
    const de = a.asc ? B.ARRETS[a.de] : { seuil: PORTES[a.de].fond, devant: PORTES[a.de].avant }, vers = a.asc ? B.ARRETS[a.vers] : { seuil: PORTES[a.vers].fond, devant: PORTES[a.vers].avant };
    if (a.t < q.bascule) { const u = a.asc ? clamp((a.t - TR.entre) / (TR.dedans - TR.entre), 0, 1) : clamp(a.t / 0.6, 0, 1); va(a.a, de.seuil, u); m.dir = a.asc && u >= 1 ? 0 : a.de === "serre" ? 0 : 1; S.noir = a.asc ? clamp((a.t - TR.noir) / 0.35, 0, 1) : clamp((a.t - 0.35) / 0.3, 0, 1); }
    else {
      if (av < q.bascule) { place(...vers.seuil); S.cam = null; J.oublie(); a.la = true; if (a.asc) bainsSon("ding"); h.poste(); arrive(a.vers); }
      const u = a.asc ? clamp((a.t - TR.sort) / (TR.dehors - TR.sort), 0, 1) : clamp((a.t - TP.bascule) / 0.6, 0, 1); va(vers.seuil, vers.devant, u); m.dir = a.vers === "serre" ? 1 : 0; S.noir = 1 - clamp((a.t - q.bascule) / 0.35, 0, 1);
    }
    if (a.asc && ((av < TR.dedans && a.t >= TR.dedans) || (av < TR.ouvre && a.t >= TR.ouvre))) bainsSon("porte"); if (a.t >= q.fin) { S.act = null; S.noir = 0; m.moving = false; h.poste(); }
  }
  /* L'ouverture des portes de l'ascenseur, d'après l'âge du trajet : au départ (`la` faux) ou à l'arrivée. */
  const ouvre = (t, la) => (la ? clamp((t - TR.ouvre) / 0.4, 0, 1) * (1 - clamp((t - TR.dehors + 0.1) / 0.3, 0, 1)) : clamp(t / 0.4, 0, 1) * (1 - clamp((t - TR.dedans) / 0.4, 0, 1)));
  /* Arriver quelque part : son nom, en grand, une fois par visite. */
  function arrive(n) { if (Z.vu[n]) return; Z.vu[n] = 1; Z.titre = { t: performance.now(), k: n }; }

  /* ── LA TOUCHE E ── */
  function pres(x, y, eau) {
    { const r = premier((q) => q.pres(x, y)); if (r !== undefined) return r; }
    const a = S.act; if (a) return a.k === "assis" && B.SIEGES[a.i] && B.SIEGES[a.i].t === "massage" ? { k: "bainsSouffle" } : a.k === "gym" ? { k: "bainsGymFin" } : null;
    if (S.vol && S.vol.moi >= 0) { const M = S.vol.M; return M.phase === "service" && V.serveur(M) === S.vol.moi ? { k: "bainsSert" } : M.phase === "jeu" && M.but === S.vol.moi ? { k: "bainsFrappe" } : null; }
    if (y < 90) { if (B.ascenseurPres(x, y)) return { k: "bainsAscenseur" }; if (!eau && B.serrePres(x, y)) return { k: "bainsSerre" }; if (eau && eau.id === "lagon" && ajout("poolGym") && Math.hypot(x - JEANMI.x, y - 46.5) < 8.5 && ["appel", "cours"].includes(G.coursA(s0()).phase)) return { k: "bainsGym" }; return null; }
    const i = B.siegePres(x, y, J.pris(), S.V), ici = ET.faireA(x, y); if (i >= 0 && B.SIEGES[i].t === "flotte" && eau) return { k: "bainsFlotte", i }; if (eau) return null; if (i >= 0 && B.SIEGES[i].t === "massage") return { k: "bainsMassage", i };
    if (ici === "volley") return !ajout("poolVolley") ? null : { k: S.vol && S.vol.M.phase !== "fin" ? "bainsVolleyEntre" : "bainsVolley" }; if (ici === "longuevue" && !ajout("poolSpyglass") || ici === "corne" && !ajout("poolHorn") || ici === "perroquet" && !ajout("poolParrots")) return null;
    if (i >= 0 && !(ici === "bar" && !S.objet)) return null;            // un siège ordinaire : `bainsJeu` s'en charge ; au bar, le verre d'abord
    return ici ? { k: { ascenseur: "bainsAscenseur", tisane: "bainsTisane", longuevue: "bainsLunette", corne: "bainsCorne", bar: S.objet && S.objet.q[0] === "v" ? "bainsTchin" : "bainsBar", porte: "bainsSerreSort", perroquet: "bainsPerroquet", chateau: "bainsChateau" }[ici] } : null;
  }
  function E(q) {
    const m = moi(), now = performance.now(); if (TER.some((z) => z.E(q))) return true;
    if (q.k === "bainsAscenseur") { if (!nu() && !S.prete) { J.refuser(now); return true; } S.choix = "ascenseur"; return true; }
    if (q.k === "bainsSerre") { partir("serre"); return true; } if (q.k === "bainsSerreSort") { partir("rdc"); return true; }
    if (q.k === "bainsMassage" || q.k === "bainsFlotte") { S.act = { k: "assis", i: q.i, depuis: [m.x, m.y], t: 0, zen: 0 }; const s = B.SIEGES[q.i]; place(s.x, s.y); m.dir = s.dir; m.moving = false; m.vx = m.vy = 0; S.objet = null; h.poste(); if (q.k === "bainsMassage") dit("masseur" + (q.i - B.siege("massage", 0)), L().masseur); else son("main"); return true; }
    if (q.k === "bainsSouffle") return true;
    if (q.k === "bainsTisane") { S.objet = { q: "t", t: now }; if (S.th) S.th.risque = 0; bainsSon("tasse"); dit("tisane", L().tisane); h.toast(L().infusion(h.jour() % 5)); h.poste(); return true; }
    if (q.k === "bainsBar") { const n = Math.floor(Math.random() * 4); S.objet = { q: "v" + n, t: now }; bainsSon("glace"); dit("barman", L().barman[n]); h.toast(L().cocktail(n)); h.poste(); return true; }
    if (q.k === "bainsTchin") { Z.tchin = now; Z.eclat = [pied(m)[0] + 0.3, pied(m)[1] - 1.1, now]; bainsSon("tchin"); dit("barman", L().sante); return true; }
    if (q.k === "bainsLunette") { S.act = { k: "lunette", q: VU.ouvrirLunette(), t: 0 }; m.dir = 1; m.moving = false; h.poste(); return true; }
    if (q.k === "bainsCorne") { S.act = { k: "barre", t: 0 }; Z.corneMoi = 1; Z.corneT = now + 750; m.dir = 1; m.moving = false; h.poste(); return true; }
    if (q.k === "bainsPerroquet") { parler(true); return true; }
    if (q.k === "bainsChateau") { S.act = { k: "chateau", t: 0 }; m.moving = false; h.poste(); return true; }
    if (q.k === "bainsGym") { const c = G.coursA(s0()); S.act = { k: "gym", q: G.rejoindre(c), depuis: c.phase === "cours" ? c.m + 1 : 0 }; m.dir = 1; m.moving = false; m.vx = m.vy = 0; dit("jeanmi", L().jeanmi.entre); h.poste(); return true; }
    if (q.k === "bainsGymFin") { finGym(true); return true; }
    if (q.k === "bainsVolley") { lancerVolley(); return true; } if (q.k === "bainsVolleyEntre") { entrerVolley(); return true; }
    if (q.k === "bainsSert" || q.k === "bainsFrappe") { frapper(); return true; }
    return false;
  }
  /* Une touche pendant un geste d'ici ; rend vrai si elle est prise. */
  function touche(code, bas, rep) {
    const a = S.act, act = code === "KeyE" || code === "Space";
    if (S.vol && S.vol.moi >= 0 && !a) { if (bas && code === "Escape") { quitterVolley(); return true; } if (act && bas) { if (!rep) frapper(); return true; } return false; }
    if (!a) return false; { const r = premier((q) => q.touche(code, bas, rep)); if (r !== undefined) return r; } if (a.k === "assis") { const s = B.SIEGES[a.i]; if (s && s.t === "massage" && act) { S.tenu = bas; return true; } return false; }
    if (a.k === "lunette") { if (bas && !rep && (act || code === "Escape") && a.t > 0.3) { S.act = null; h.poste(); } return act || code === "Escape"; }
    if (a.k === "gym") { if (!bas) return false; if (act && soloOffert(a)) { if (!rep) prendreSolo(); return true; } if (act || code === "Escape") { if (!rep) finGym(true); return true; } const g = { ArrowLeft: 0, KeyA: 0, KeyQ: 0, ArrowRight: 1, KeyD: 1, ArrowUp: 2, KeyW: 2, KeyZ: 2, ArrowDown: 3, KeyS: 3 }[code]; if (g == null) return false; if (!rep) geste(g); return true; }
    return ["passe", "barre", "chateau"].includes(a.k) && (act || code === "Escape");
  }
  /* « Le même mot, deux fois » : le perroquet répète la fin de ce qu'on vient d'écrire dans le chat ; à défaut, son répertoire. */
  function parler(force) { const [x] = pied(moi()), k = Math.abs(x - ET.PERCHOIRS[0][0]) < Math.abs(x - ET.PERCHOIRS[1][0]) ? 0 : 1, c = h.dernierMot && h.dernierMot(), now = performance.now(); let v = null; if (c && c.txt && now - c.t < 90000) { const M = String(c.txt).replace(/[^\p{L}\p{N}'’ -]/gu, "").trim().split(/\s+/).filter(Boolean), q = M.slice(-Math.min(3, M.length)).join(" ").slice(0, 26); if (q) v = L().repete(q); } dit("perroquet" + k, v || (force ? L().perroquet : null) || L().perroquet); Z.voix = now; bainsSon("perroquet"); }

  /* ── LA GYM ── */
  const foule = (c, now) => (now - (Z.vedette || -1e9) < 400 ? { phase: "salut", u: c.temps * 0.5085 * 0.88 } : c);   // quelqu'un fait son solo : bras en l'air, tout le monde, en mesure
  /* Le Flexing Pro Max (`bainsGym.js`). `a.solo` : ma partie ; chacun fait le sien, les autres le voient (`["z", 1]`) et l'applaudissent. */
  const soloOffert = (a) => { const w = G.soloA(G.coursA(s0())); return !!(w && w.i < 0 && a.k === "gym" && !a.solo && ajout("poolFlex")); };
  function prendreSolo() { const a = S.act; if (!a || !soloOffert(a)) return; a.solo = G.departSolo(); son("juste", 1); dit("jeanmi", L().jeanmi.solo); h.poste(); }
  function gerbeSolo(k) { const m = moi(), [x, y] = pied(m), an = Math.random() * Math.PI * 2; BA.gerbe(F, x + Math.cos(an) * 1.3, y + Math.sin(an) * 0.8, k, performance.now()); J.onde(x, y, 0.7); }
  function pasSolo(a, dt) {
    const c = G.coursA(s0()), w = G.soloA(c), z = a.solo, now = performance.now(), ev = G.pasSolo(z, c), m = moi(), [x, y] = pied(m);
    if (w && w.fig >= 0 && !z.fin) { if (w.fig !== z.fig) { z.fig = w.fig; if (w.fig === 3) { BA.gerbe(F, x, y, 1.15, now); J.onde(x, y, 3); } else for (const q of [-1, 1]) BA.gerbe(F, x + q * 1.1, y + 0.1, 0.4, now); son("plouf", [0.5, 0.6, 0.6, 1][w.fig], x, y); if (w.fig === 3) son("bravo"); } giclee(x, y, w.fig, dt); }
    if (ev === "tombe") { J.eclab(x, y, 1.3, now); son("plouf", 1); dit("jeanmi", L().jeanmi.tasse); h.poste(); } else if (ev) { dit("jeanmi", ev === "max" ? L().jeanmi.flex : L().jeanmi.bravo); if (ev === "max") { h.toast(h.L().gym.flexMax); BA.confettis(F, x, y - 0.4, 0.8, now); } h.poste(); }
  }
  /* L'eau que le soliste envoie en tournant : en couronne pour la vrille, plus serrée pour la toupie. Chez lui comme chez ceux qui le regardent. */
  function giclee(x, y, fig, dt) { if (fig === 1 || fig === 2) { const R = fig === 1 ? 0.75 : 0.45, t = performance.now() / 1000 * (fig === 1 ? 9.5 : 13); for (const q of [0, Math.PI]) { const an = t + q; F.mousse(x + Math.cos(an) * R, y + Math.sin(an) * R * 0.62, 1.5 * dt, 0.22); if (Math.random() < dt * 26) BA.goutte(F, x + Math.cos(an) * R, y + Math.sin(an) * R * 0.6, 0.12, -Math.sin(an) * 1.9, Math.cos(an) * 1.1, 1 + Math.random() * 1.4); } } else if (fig === 0 && Math.random() < dt * 10) { F.mousse(x + (Math.random() - 0.5) * 0.7, y + (Math.random() - 0.5) * 0.4, 0.12, 0.24); } }
  function geste(g) { const a = S.act, c = G.coursA(s0()); if (a.solo && !a.solo.fin) { const v = G.appuyerSolo(a.solo, c, g); if (!v) return; a.flash = { t: performance.now(), ok: v === "juste" }; son(v === "juste" ? "juste" : "rate", 0.7); if (v === "juste") { gerbeSolo(0.24 + 0.02 * a.solo.suite); const w = G.soloA(c); if (w && w.i >= 0) a.q.fait[c.m] = 1; } return; }
    const r = G.appuyer(a.q, c, g); if (!r) return; a.flash = { t: performance.now(), ok: r === "juste" }; son(r === "juste" ? "juste" : "rate", 0.6); const m = moi(), [x, y] = pied(m); if (r === "juste") { J.onde(x, y, 1.5); BA.ecume(F, x, y, 0.8); if (a.q.serie === 8 || a.q.serie === 20) dit("jeanmi", L().jeanmi.bravo); } else if (Math.random() < 0.4) dit("jeanmi", L().jeanmi.rate); }
  function finGym(part) { const a = S.act; if (!a || a.k !== "gym") return; S.act = null; const b = G.bulletin(a.q, a.depuis); if (!part || a.q.vu > 6) { S.fin = { k: "gym", t: performance.now(), juste: b.juste, sur: b.sur, max: a.q.max, compte: b.compte && !part }; if (b.compte && !part) { fait("gym"); son("bravo"); } } h.poste(); }

  /* ── LE VOLLEY ── */
  const dansSerre = (p) => pied(p)[1] >= ET.Y3, public_ = () => autres().some(dansSerre), envoyer = (m) => { if (S.vol) S.vol.envoi = performance.now(); if (public_()) h.demande({ kind: "bains", act: "volley", m }); }, humain = (i) => { const j = S.vol.M.J[i], p = j.id === String(moi().id) ? moi() : h.players().get(j.id); return p && p.zone === "bains" ? { x: pied(p)[0], y: pied(p)[1] } : null; };
  const monRang = (M) => M.J.findIndex((j) => j.id === String(moi().id));
  function lancerVolley() { const y = pied(moi())[1], eq = V.cote(y), B4 = Object.keys(EQUIPIERS), id = String(moi().id), J4 = [{ id, eq, rang: 0 }, { bot: B4[0], eq, rang: 1 }, { bot: B4[1], eq: 1 - eq, rang: 0 }, { bot: B4[2], eq: 1 - eq, rang: 1 }]; const M = V.creerMatch(J4); M.sert = eq; S.vol = { M, arb: true, moi: 0, appui: null, t: performance.now() }; son("sifflet"); envoyer(V.emballer(M)); }
  function entrerVolley() { const v = S.vol; if (v.arb) return; envoyer({ k: "entre", eq: V.cote(pied(moi())[1]) }); }
  function quitterVolley() { const v = S.vol; if (!v) return; if (v.arb) { envoyer({ k: "stop" }); S.vol = null; } else { envoyer({ k: "sort" }); v.moi = -1; } h.toast(L().volleyStop); }
  /* Ce que l'hôte a relayé : l'état d'un match (de l'arbitre), une touche, une entrée, une sortie. */
  function volleyRecu(q) {
    if (BL.recu(q)) return;
    if (!q || !q.m || String(q.de) === String(moi().id) || moi().zone !== "bains") return; const m = q.m, v = S.vol, de = String(q.de);
    if (m.k === "stop") { if (v && v.chef === de) { if (v.moi >= 0) h.toast(L().volleyStop); S.vol = null; } return; }
    /* 2026-12-24 (à deux) — DEUX MATCHS LANCÉS EN MÊME TEMPS, chacun arbitre du sien : le plus petit numéro garde le sien, l'autre y entre. La même règle chez les
       deux, donc un seul match, sans discussion. */
    if (v && v.arb && Array.isArray(m.J)) { if (String(moi().id) < de) { if (performance.now() - (v.envoi || 0) > 700) envoyer(V.emballer(v.M)); return; } S.vol = null; volleyRecu(q); if (S.vol && S.vol.moi < 0) entrerVolley(); return; }
    if (v && v.arb) { const M = v.M, i = M.J.findIndex((j) => j.id === de); if (m.k === "touche" && i >= 0 && M.phase === "jeu" && M.but === i && M.n === m.n) { V.toucher(M, i, { juste: clamp(+m.j || 0, 0, 1), vx: m.x == null ? null : clamp(+m.x, -1, 1), vy: m.y == null ? null : clamp(+m.y, -1, 1), attaque: +m.j > 0.8 }); frappeVue(M); } else if (m.k === "sert" && i >= 0 && M.phase === "service" && V.serveur(M) === i) { V.servir(M, m.x == null ? null : clamp(+m.x, -1, 1), 0.35); frappeVue(M); } else if (m.k === "entre" && i < 0) { let k = M.J.findIndex((j) => j.bot && j.eq === (m.eq ? 1 : 0)); if (k < 0) k = M.J.findIndex((j) => j.bot); if (k >= 0) { M.J[k].id = de; M.J[k].bot = null; } } else if (m.k === "sort" && i >= 0) { M.J[i].id = null; M.J[i].bot = Object.keys(EQUIPIERS).find((b) => !M.J.some((j) => j.bot === b)); } else return; envoyer(V.emballer(M)); return; }
    const M = V.deballer(m, v && v.M); if (!M) return; M.suit = true; if (v && v.M.n !== M.n && M.arc) bruitBallon(M); if (v && v.M.J.length) M.J.forEach((j, i) => { const o = v.M.J[i]; if (j.bot && o.bot === j.bot && Math.hypot(o.x - j.x, o.y - j.y) < 1.5) { j.x = o.x; j.y = o.y; } }); const av = v ? v.M.phase : null; S.vol = { M, chef: de, moi: monRang(M), appui: null, t: performance.now() }; if (av && av !== M.phase) sonPhase(M);
  }
  const bruitBallon = (M) => { const a = M.arc; son("ballon", a.d < 1.05 ? 1.5 : 0.8, a.x0, a.y0); }, frappeVue = (M) => bruitBallon(M);
  function sonPhase(M) { const i = S.vol ? S.vol.moi : -1; if (M.phase === "point" || M.phase === "fin") { son("sable", 1, V.place(0, 0).x, ET.VOLLEY.filet); son("sifflet", 1, V.place(0, 0).x, ET.VOLLEY.filet); } if (M.phase === "fin") { const g = M.pts[0] > M.pts[1] ? 0 : 1; if (i >= 0 && M.J[i].eq === g) { son("bravo"); const [x, y] = pied(moi()); BA.confettis(F, x, y, 0); } if (i >= 0) { S.fin = { k: "volley", t: performance.now(), gagne: M.J[i].eq === g, pts: [M.pts[M.J[i].eq], M.pts[1 - M.J[i].eq]] }; if (S.vol.touches >= 4) fait("volley"); } S.vol.finT = performance.now(); } }
  /* Mon appui : au service, il lance ; en jeu, il date ma frappe (`jugerMoi` la lit quand le ballon arrive). */
  function frapper() { const v = S.vol, M = v.M; if (M.phase === "service" && V.serveur(M) === v.moi) { const x = (S.pousse || [0])[0] || null; if (v.arb) { V.servir(M, x, 0.35); frappeVue(M); envoyer(V.emballer(M)); } else { envoyer({ k: "sert", x }); bruitBallon({ arc: { d: 1, x0: pied(moi())[0], y0: pied(moi())[1] } }); M.phase = "attend"; } return; } if (M.phase === "jeu" && M.arc) v.appui = { n: M.n, e: M.t - M.arc.d }; }
  function jugerMoi(v) {
    const M = v.M, a = M.arc; if (M.phase !== "jeu" || !a || M.but !== v.moi || v.jugee === M.n) return; const p = v.appui && v.appui.n === M.n ? v.appui.e : null, tot = p != null && p > -0.34; if (M.t < a.d || (!tot && M.t < a.d + 0.11)) return;
    const [x, y] = pied(moi()), r = V.juger(a, x, y, tot ? p : null); v.jugee = M.n; if (!r) return; v.touches = (v.touches || 0) + 1; v.note = { t: performance.now(), k: r.juste > 0.8 ? "parfait" : r.juste > 0.45 ? "bien" : p != null ? "tard" : null }; const d = S.pousse || [0, 0], q = { juste: r.juste, vx: d[0] || null, vy: d[1] || null };
    v.saut = performance.now(); if (v.arb) { V.toucher(M, v.moi, { ...q, attaque: r.juste > 0.8 }); frappeVue(M); envoyer(V.emballer(M)); } else { bruitBallon(M); envoyer({ k: "touche", n: M.n, j: Math.round(r.juste * 100) / 100, x: q.vx, y: q.vy }); }
  }
  /* 2026-12-27 — le relief du terrain ; pendant un match il remplace les empreintes posées de `bainsJeu.js` (`F.laboure`). */
  const SABLE = creerSable(); F.laboure = (x, y, now) => SABLE.jeu(now) && dansTerrain(x, y);
  function pasVolley(dt, now) {
    const v = S.vol; if (!v) return; const M = v.M; if (v.moi >= 0) { const [x, y] = pied(moi()), T2 = ET.VOLLEY; if (moi().zone !== "bains" || x < T2.x0 - 4.5 || x > T2.x1 + 4.5 || y < T2.y0 - 4 || y > T2.y1 + 3.6) { quitterVolley(); return; } }
    if (!v.arb && now - v.t > 14000 && M.phase !== "fin") { S.vol = null; return; } if (v.arb) for (let i = 0; i < 4; i++) { const j = M.J[i]; if (j.id && i !== v.moi && !humain(i)) { j.id = null; j.bot = Object.keys(EQUIPIERS).find((b) => !M.J.some((q) => q.bot === b)); } }
    // un arrivant reçoit le match en cours ; et tant que rien ne se passe (un service qui tarde), un rappel toutes les six secondes : sans lui, l'autre croyait le match fini
    if (v.arb) { const pu = public_(); if (pu && (!v.pub || now - (v.envoi || 0) > 6000)) envoyer(V.emballer(M)); v.pub = pu; }
    jugerMoi(v); const ph = M.phase, ev = V.pas(M, dt, humain, (i, r) => (i === v.moi ? r < 0.12 : r < 0.75)); for (const e of ev) { if (e.k === "touche") frappeVue(M); if (e.k === "touche" || e.k === "point" || e.k === "fin") envoyer(V.emballer(M)); if (e.k !== "touche") sonPhase(M); } if (v.arb && ph === "point" && M.phase === "service") envoyer(V.emballer(M));
    if (moi().zone === "bains" && pied(moi())[1] > ET.Y3) SABLE.pas(M, now); if (v.finT && now - v.finT > 5200) S.vol = null;
  }

  /* ── UN PAS DE TEMPS ── `a` : mon geste ; rend vrai si le geste est d'ici (on ne marche pas). */
  function geste_(a, dt, dx, dy, now, fixe) {
    { const r = premier((q) => q.geste(a, dt, dx, dy, now, fixe)); if (r !== undefined) return r; } if (a.k === "passe") { passer(a, dt); return true; }
    if (a.k === "lunette") { a.t += dt; fixe(); const n = VU.pasLunette(a.q, dt, dx, dy, now, Z.carnet, gensVille(now, dt)); if (n) { Z.carnet = [...Z.carnet, n]; garder("arcardi_bains_lunette", Z.carnet); a.trouve = { t: now, id: n }; son(Z.carnet.length >= VU.TRESORS.length ? "bravo" : "juste"); } return true; }
    if (a.k === "barre") { const av = a.t; a.t += dt; fixe(); Z.roue = 5.5 * ease(a.t / 1.2) + 0.12 * Math.sin(a.t * 14) * Math.exp(-3 * Math.max(0, a.t - 1.2)); if (av < 0.75 && a.t >= 0.75) { Z.corneT = now;   /* la date exacte : celle posée au départ n'était qu'une prévision, pour que la caméra parte avant le son */ bainsSon("corne"); h.toast(L().corne[Z.corneN++ % L().corne.length]); } if (a.t > 3.6) { S.act = null; Z.corneMoi = 0; Z.roue = 0; h.poste(); } return true; }
    if (a.k === "chateau") { const av = a.t; a.t += dt; fixe(); if (Math.floor(av * 3) !== Math.floor(a.t * 3)) { son("sable", 0.4); const [x, y] = pied(moi()); BA.trace(F, x + Math.random() * 0.4, y - 0.3, 0); } if (a.t > 2.2) { S.act = null; Z.chateau = Math.min(6, Z.chateau + 1); h.toast(L().chateau[Math.min(L().chateau.length, Z.chateau) - 1]); h.poste(); } return true; }
    if (a.k === "gym") { fixe(); moi().dir = 1; if (a.solo && !a.solo.fin) pasSolo(a, dt); { const c = G.coursA(s0()), o = soloOffert(a); if (o && !a.dit) { a.dit = 1; dit("jeanmi", L().jeanmi.offre); son("bip"); } if (a.solo && !a.solo.fin && c.phase === "cours" && c.m >= G.SOLO.de) { a.q.fait[c.m] = 1; if (a.solo.mes !== c.m) { a.solo.mes = c.m; if (!a.solo.rates) { a.q.juste++; a.q.vu++; } } } } if (["salut", "repos"].includes(G.coursA(s0()).phase)) finGym(false); return true; }
    if (a.k === "assis" && B.SIEGES[a.i]) {
      const t = B.SIEGES[a.i].t; if (t !== "massage" && t !== "flotte") return false; fixe(); a.t = (a.t || 0) + dt; if ((dx || dy) && a.t > 0.5) { J.lever(); return true; }
      if (t === "massage") { const [, ins] = souffleA(a.t), ok = ins === !!S.tenu; a.juste = ok; if (!a.fait) { a.zen = clamp((a.zen || 0) + (ok ? dt / ZEN : -dt / 22), 0, 1); if (a.zen >= 1) { a.fait = true; fait("massage"); son("bravo"); dit("masseur" + (a.i - B.siege("massage", 0)), L().masseurFin); } } }
      else { const c = ET.cielA(s0()); if (a.t > 24 && !a.fait) { a.fait = true; fait("etoiles"); son("juste"); } if (a.n !== c.n && c.trace >= 1) { a.n = c.n; a.nom = { t: now, id: c.c.id }; } } return true;
    }
    return false;
  }
  function pas(dt, now) {
    VI.pas(dt, now); for (const q of TER) q.pas(dt, now); const m = moi(), [x, y] = pied(m), sal = B.salleA(x, y), N = niveau(), s = s0();
    if (S.objet && (now - S.objet.t > (S.objet.q[0] === "t" ? 80000 : 130000) || (B.eauA(x, y) && B.PROFOND[B.eauA(x, y).id]))) { S.objet = null; h.poste(); }
    // trinquer : deux verres qui se rapprochent, et chacun l'entend chez soi
    if (S.objet && S.objet.q[0] === "v" && now - Z.tchin > 9000 && ajout("poolToast")) for (const p of autres()) { const o = objetDe(p.ba); if (o && o[0] === "v" && Math.hypot(pied(p)[0] - x, pied(p)[1] - y) < 1.55) { Z.tchin = now; Z.eclat = [(pied(p)[0] + x) / 2, (pied(p)[1] + y) / 2 - 0.7, now]; bainsSon("tchin"); h.toast(L().tchin(p.name)); break; } }
    // les vagues : la sirène, puis des crêtes qui descendent vers le sable et poussent l'eau
    const hou = ET.houleA(s); Z.houle = ajout("poolWaves") ? hou.k : 0; if (hou.vient > 0 && !Z.sirene && N === "serre" && Z.houle != null && ajout("poolWaves")) { Z.sirene = 1; son("sirene", 1, ET.CRIQUE[0][0], ET.CRIQUE[0][1]); } if (!hou.vient && hou.k <= 0) Z.sirene = 0;
    Z.cretes = Z.houle > 0.02 ? [0, 1, 2, 3].map((k) => ET.Y3 + 8.4 + ((s * 1.9 + k * 3.1) % 12.4)) : []; if (N === "serre") for (const c of Z.cretes) for (let q = ET.CRIQUE[1][0] - 5; q < ET.CRIQUE[0][0] + 11.4; q += 1.1) if ((B.eauA(q, c) || {}).id === "crique") BE.pousser(EAUX, q, c, 0.026 * Z.houle * dt * 60, 0.62);
    // le bambou qui claque ; les perroquets, qui n'ont pas besoin qu'on leur demande
    if (N === "etage") { const u = ET.bambouA(s); if (Z.toc < 0.9 && u >= 0.9) son("toc", 1, ET.BAMBOU[0], ET.BAMBOU[1]); Z.toc = u; }
    if (N === "serre" && ajout("poolParrots")) { const c = h.dernierMot && h.dernierMot(); if (c && c.t > Z.mot && now - c.t > 1100) { Z.mot = c.t; if (now - c.t < 6000) parler(false); } else if (now - Z.voix > 26000 && ET.PERCHOIRS.some((p) => Math.hypot(p[0] - x, p[1] - y) < 7)) parler(false); }
    // Jean-Mi : la musique, et ce qu'il a à dire
    if (N === "rdc" && ajout("poolGym")) { const c = G.coursA(s), l = J.loin(JEANMI.x, JEANMI.y); if (c.phase === "cours" && y > B.CLOISON.y - 6) gymMusique(c, l); if (l > 0.45 && now - ((Z.bulles.jeanmi || {}).t || -1e9) > (c.phase === "appel" ? 5200 : c.phase === "cours" ? 9500 : 17000)) dit("jeanmi", c.phase === "repos" ? (c.dans > 25 ? L().jeanmi.repos.map((f) => (typeof f === "function" ? f(Math.max(1, Math.round(c.dans / 60))) : f)) : L().jeanmi.bientot) : L().jeanmi[c.phase]); }
    if (N === "toit" && now - ((Z.bulles.barman || {}).t || -1e9) > 21000 && Math.hypot(x - ET.BAR.x - 3, y - ET.BAR.y) < 8) dit("barman", L().barmanSeul);
    pasVolley(dt, now); const flot = S.act && S.act.k === "assis" && B.SIEGES[S.act.i].t === "flotte" && ajout("poolStars"); Z.ciel = clamp(Z.ciel + (flot ? dt / 2.6 : -dt / 1.1), 0, 1);
    { const d = (p) => clamp(1 - Math.hypot(p[0] - x, p[1] - y) / 17, 0, 1); bainsLieu(N === "serre" ? { chute: d([ET.CASCADE.x + 2.5, ET.CASCADE.y]) * (sal === "grotte" ? 1.5 : 1), vague: Z.houle * d([54, ET.Y3 + 16]), oiseau: sal !== "plage" ? 1 : 0.4, nuit: h.ambiance().nuit } : { chute: 0, vague: 0, oiseau: 0, nuit: 0 }, dt); }
  }
  /* Le courant qui porte un nageur : dans les vagues, vers la plage ; qui nage avec elles surfe. */
  function courant(x, y, dy) { if (!Z.houle || y < ET.Y3) return 0; let k = 0; for (const c of Z.cretes || []) k = Math.max(k, 1 - Math.abs(y - c + 0.4) / 1.1); return k > 0 ? Z.houle * k * (dy > 0 ? 3.0 : 1.1) : 0; }
  const objetDe = (ba) => (!ba ? null : ba[0] === "o" ? ba[1] : ba[0] === "a" && typeof ba[2] === "string" ? ba[2] : null);

  /* ── L'IMAGE ── */
  /* Sous l'eau et sous les corps : le ciel du toit, ce qui est au mur. */
  function fond(now, dt, vue, amb, N) {
    const nk = amb.nuit; if (N === "toit") { if (vue.y0 < ET.Y2 + ET.TOIT.MUR) LA.vueToit(ctx, now, amb, h.saison(), vue, gensVille(now, dt, amb)); LA.pontNeige(ctx, amb); LA.pontMouille(ctx, vue, amb, now); }
    if (N === "etage" && ajout("poolFish")) { let p = null; for (const q of [moi(), ...autres()]) { const [x, y] = pied(q); if (y > ET.Y1 && y < ET.Y1 + 9.6 && x > 15 && x < 33) { p = [x, 1]; break; } } LA.aquariums(ctx, now, nk, p, dt); }
    if (N === "serre") { vitres(now, vue, amb); if (vue.x0 < 19 && vue.y0 < ET.Y3 + 11) LA.grotte(ctx, now, nk, Z.der || 0); }
  }
  /* La pluie, la neige et le couchant derrière le verre de la serre. */
  const roche = (image) => LA.coupe(ctx, Z.der || 0, image);          // la falaise, ouverte en coupe quand on passe dessous
  function vitres(now, vue, amb) { const y0 = ET.Y3 * T + 4, y1 = (ET.Y3 + ET.JARDIN.MUR - 0.95) * T, dore = clamp(1 - Math.abs(amb.min - 1140) / 90, 0, 1); if (vue.y0 * T > y1) return; ctx.save(); ctx.beginPath(); ctx.rect(vue.x0 * T, y0, (vue.x1 - vue.x0) * T, y1 - y0); ctx.clip(); if (dore > 0.02) { ctx.globalAlpha = 0.24 * dore; ctx.fillStyle = "#ff9a4a"; ctx.fillRect(vue.x0 * T, y0, 2000, y1 - y0); } const h2 = (a, b) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); }; if (amb.pluie > 0.05) { ctx.fillStyle = amb.nuit > 0.5 ? "#8fa8d8" : "#eefaff"; for (let i = 0; i < 300 * amb.pluie; i++) { const u = (now / (900 + 900 * h2(i, 1)) + h2(i, 9)) % 1; ctx.globalAlpha = 0.5 * (1 - u * 0.6); ctx.fillRect(h2(i, 3) * ET.JARDIN.W * T, y0 + u * (y1 - y0), 0.5, 4); } } if (amb.neige > 0.14) { ctx.fillStyle = "#ffffff"; ctx.globalAlpha = 0.85; for (let i = 0; i < 260 * amb.neige; i++) { const u = (now / (4200 + 2600 * h2(i, 1)) + h2(i, 9)) % 1; ctx.fillRect(h2(i, 3) * ET.JARDIN.W * T + Math.sin(now / 1500 + i) * 3, y0 + u * (y1 - y0), 1, 1); } } ctx.restore(); }
  /* Qui attend au bord de l'étang sans bouger depuis deux secondes : les carpes viennent le voir. Le point d'eau le plus proche de ses pieds (ses pieds, ou un pas devant). */
  function appat(now) {
    for (const q of [moi(), ...autres()]) { const [x, y] = pied(q), c = Math.round(x * 5) + ":" + Math.round(y * 5), M = Z.pose || (Z.pose = new Map()), m = M.get(q.id); if (!m || m.c !== c) { M.set(q.id, { c, t: now }); continue; } if (now - m.t < 2000 || y < ET.Y3) continue;
      for (const r of [0, 0.7, 1.2, 1.7]) for (const [dx, dy] of [[0, 1], [-1, 0], [1, 0], [0, -1]]) { const X = x + dx * r, Y = y + dy * r * 0.9; if (ET.ETANG.some((E) => ET.dansE(E, X, Y, 0.86)) && !(X > ET.PONT.x - 0.1 && X < ET.PONT.x + ET.PONT.w + 0.1 && Y > ET.PONT.y && Y < ET.PONT.y + ET.PONT.h)) return [X, Y]; } }
    return null;
  }
  /* Sur l'eau, sous les corps. */
  function sol(now, dt, vue, amb, N) {
    if (N === "rdc" && amb.nuit > 0.05 && vue.x0 < 63 && vue.x1 > 57 && vue.y0 < 8) LA.porteNuit(ctx, now, amb.nuit);
    if (N !== "rdc") LA.lueurs(ctx, now, amb.nuit, N); if (N === "etage") LA.scintille(ctx, now); if (N === "toit") for (const q of TER) q.sol(now, amb, h.zoom(), vue); if (N !== "serre") return; const [x, y] = pied(moi()); if (vue.x0 < 27) LA.carpes(ctx, now, dt, appat(now), amb.nuit);
    if (vue.x1 > 38) LA.vagues(ctx, now, Z.houle || 0, Z.cretes || [], amb.nuit); if (vue.x1 > ET.VOLLEY.x0 - 1.5 && vue.y1 > ET.VOLLEY.y0 - 1.5) SABLE.dessiner(ctx, now); const v = S.vol; if (v && v.M.arc && (v.M.phase === "jeu" || v.M.phase === "point")) { const M = v.M, b = V.ballon(M.arc, Math.min(M.t, M.arc.d * 1.06)); LA.ombreBallon(ctx, b, M.phase === "jeu" ? { x: M.arc.x1, y: M.arc.y1, u: M.t / M.arc.d, juste: M.arc.d - M.t < 0.2 } : null, M.but === v.moi && v.moi >= 0); }
  }
  /* Une pièce ouverte au milieu : la bande centrale de l'image ouverte, de la largeur des battants écartés. */
  function pieces(D, now, dt, vue, amb, N, zm) {
    const nk = amb.nuit, s = s0(), add = (y, fn) => D.push({ y, fn }), A = ASC[N]; VI.pieces(D, now, dt, vue, amb, N);
    if (A) { let u = 0, dedans = false; const a = S.act; if (a && a.k === "passe" && a.asc) { u = ouvre(a.t, !!a.la); dedans = true; } for (const p of autres()) if (p.ba && p.ba[0] === "v" && +p.ba[1] === 1 && B.niveauA(pied(p)[1]).id === N) { const q = Z.vus[p.id] || (Z.vus[p.id] = { g: null }); if (q.g !== p.ba[2]) { q.g = p.ba[2]; q.t = now; } u = Math.max(u, ouvre((now - q.t) / 1000 + (p.ba[2] === "b" ? TR.bascule : 0), p.ba[2] === "b")); dedans = true; } { const g = VI.porte(N) || BL.porte(N); if (g) { u = Math.max(u, ouvre(g.t, g.la)); dedans = true; } } const c = CADRES[A.im]; if (c && (u > 0.005 || dedans)) { const im = () => BA.piece(ctx, A.im, zm, nk); add(c.tri + 0.006, () => LA.cabine(ctx, A)); add(c.tri + 0.03, () => LA.battants(ctx, A, ease(u), im)); }
      // l'aiguille du cadran : l'étage où l'on est ; pendant le trajet elle glisse vers l'autre
      if (c && N !== "toit") { const Q = { rdc: 0, etage: 1, toit: 2 }, v = a && a.k === "passe" && a.asc ? Q[a.de] + (Q[a.vers] - Q[a.de]) * ease((a.t - TR.dedans) / (TR.ouvre - TR.dedans)) : Q[N]; add(c.tri + 0.031, () => LA.aiguille(ctx, A, v)); } }
    if (N === "rdc" && ajout("poolGym") && vue.x1 > 50 && vue.y1 > 36) {
      const c = G.coursA(s), pj = poupee(JEANMI, JEANMI, ""), Fj = feuille(pj, B.avecMaillot("", JEANMI.m), c.phase === "cours" ? "joie" : null); add(B.SCENE.y + B.SCENE.h + 0.02, () => { LA.jeanMi(ctx, Fj, JEANMI.x, JEANMI.y, B.SCENE.z, c, now, c.phase === "appel"); LA.notes(ctx, now, c); });
      const u = s - c.n * G.GYM.T; if (u < G.GYM.fin + 16) ELEVES.forEach((e, i) => { const en = ease((u - i * 0.5) / 7), so = ease((u - G.GYM.fin - 5 - i * 0.6) / 7), x = e.x + (72 - e.x) * (1 - en) + (73 - e.x) * so, y = e.y + 1.6 * (1 - en); if (en <= 0.02 || so >= 0.98) return; const l = B.avecMaillot("", e.m), bouge = en < 1 || so > 0; const p = poupee(e, { x, y, dir: en < 1 ? 2 : so > 0 ? 3 : 1, moving: bouge }, l); if (bouge) D.push(corpsDe(p, { l, ba: null, soi: false, nom: false }, dt, now)); else { const Fe = feuille(p, l, "joie"); if (c.phase === "cours" && Math.random() < dt * 2) J.onde(x, y, 0.8); add(y, () => LA.danseur(ctx, Fe, x, y, foule(c, now), BA.dansEau, now, 9.5, 0.10 + 0.16 * ((i * 7) % 5) / 5)); } });
    }
    if (N === "etage") { const u = ET.bambouA(s); add(ET.BAMBOU[1] + 0.76, () => LA.bambou(ctx, now, u, nk)); }
    if (N === "toit") for (const q of TER) q.pieces(D, now, dt, vue, amb, zm);
    if (N === "toit") { const v = clamp(amb.pluie * 0.8 + (amb.neige > 0.14 ? amb.neige * 0.5 : 0), 0, 1); ET.FILS_T.forEach((f, k) => add(Math.max(ET.MATS_T[f[0]][1], ET.MATS_T[f[1]][1]) + 0.02, () => LA.guirlande(ctx, k, now, nk, v))); add(ET.CHEMINEE[1] + 1.02, () => LA.cheminee(ctx, now, nk, (now - Z.corneT) / 1000)); if (Z.roue) add(ET.BARRE[1] + 0.12, () => LA.roue(ctx, Z.roue, nk)); }
    if (N === "serre") { const [x, y] = pied(moi()), la = B.salleA(x, y) === "grotte"; Z.der = clamp((Z.der || 0) + (la ? dt : -dt) * 2, 0, 1); add(ET.CASCADE.y + 0.02, () => LA.cascade(ctx, now, nk, 0.88 - 0.5 * Z.der)); if (ajout("poolParrots")) ET.PERCHOIRS.forEach((p, k) => add(p[1] + 0.03, () => { const b = Z.bulles["perroquet" + k]; LA.perroquet(ctx, k, now, b && now - b.t < 1700 ? 1 : 0, Math.hypot(p[0] - x, p[1] - y) < 5 ? x : null); })); volley(D, now, dt); }
    for (const e of ET.PERSONNEL2) { if (B.niveauA(e.y).id !== N) continue; const p = poupee(e, e, ""), k = e.masse; if (k != null) { const i = B.siege("massage", k), qui = [moi(), ...autres()].find((q) => (q === moi() ? S.act && S.act.k === "assis" && S.act.i === i : q.ba && q.ba[0] === "a" && +q.ba[1] === i)) || (J.pris().has(i) ? { npc: 1 } : null), pr = qui ? { ...e, x: e.x - 0.35, y: e.y + Math.sin(now / 520) * 0.05 } : e, q = poupee(e, pr, ""); add(e.y + 0.9, () => { h.perso(q, false); if (qui) { const t = ET.TABLES[k]; LA.mains(ctx, feuille(q, ""), pr.x, pr.y, t[0] + 0.6, t[1] + 1.0, ET.TABLE.z, now, true); } }); } else add(e.y, () => { ctx.save(); ctx.translate(0, -B.ESTRADE * T); h.perso(p, false); ctx.restore(); }); }
  }
  /* Les remplaçants, et le ballon à sa hauteur. */
  function volley(D, now, dt) {
    const v = S.vol; if (!v) { if (ajout("poolVolley")) { const b = { x: ET.VOLLEY.x0 + 1.4, y: ET.VOLLEY.filet + 1.1, z: 0.1 }; D.push({ y: b.y, fn: () => { LA.ombreBallon(ctx, b); LA.ballon(ctx, b, 0, 0); } }); } return; } const M = v.M; M.J.forEach((j, i) => { if (!j.bot) return; const e = EQUIPIERS[j.bot] || EQUIPIERS.brice, l = B.avecMaillot("", e.m), p = poupee({ ...e, id: "volley" + i }, { x: j.x, y: j.y, dir: j.dir, moving: j.moving }, l); D.push({ y: j.y, fn: () => { ctx.save(); ctx.translate(0, -Math.sin(j.saut * Math.PI) * 9); h.perso(p, false); if (j.saut > 0.3) { const [P0] = BA.peau(feuille(p, l)); for (const k of [-1, 1]) BA.bras(ctx, j.x * T + k * 3.5, j.y * T - 13, j.x * T + k * 3, j.y * T - 23, P0); } ctx.restore(); } }); }); void dt;
    let b = null; if (M.phase === "service" || M.phase === "attend") { const j = M.J[V.serveur(M)], p = j.id ? humain(V.serveur(M)) : j; if (p) b = { x: p.x + 0.35, y: p.y + 0.1, z: 0.75 }; } else if (M.arc) { b = V.ballon(M.arc, Math.min(M.t, M.phase === "jeu" ? M.arc.d * 1.05 : 99)); if (M.phase === "point" || M.phase === "fin") { const u = Math.min(1, (M.t) / 0.25); b = { x: M.arc.x1 + (M.arc.x1 - M.arc.x0) * 0.03 * u, y: M.arc.y1, z: V.MAIN * (1 - u) * 0.8 + Math.abs(Math.sin(M.t * 7)) * 0.35 * Math.exp(-M.t * 3) }; } } if (b) D.push({ y: b.y + 0.02, fn: () => LA.ballon(ctx, b, M.phase === "jeu" ? now : 0, 0) });
  }
  /* Un corps dans une posture d'ici : rend { y, fn }, ou undefined si ce n'en est pas une. */
  function corps(p, o, k, ba, x, y, eau, dt, now, Fx, nom, depuis) {
    if (k) { const r = premier((q) => q.corps(p, o, k, ba, x, y, now, Fx, nom, depuis)); if (r !== undefined) return r; }
    if (k === "v") { const A = +ba[1] === 1 ? ASC[B.niveauA(y).id] : null, c = A && CADRES[A.im]; return { y: c && y < c.tri + 0.12 ? c.tri + 0.012 : y, fn: () => h.perso(p, o.soi) }; }
    if (k === "u" || k === "b") return { y, fn: () => { h.perso(p, o.soi); if (k === "b" && !o.soi) { const t = depuis("b"); Z.roue = 5.5 * ease(t / 1.2); if (t > 0.75 && now - Z.corneT > 4000) { Z.corneT = now; son("corne", 1, ET.BARRE[0], ET.BARRE[1]); } if (t > 1.8) Z.roue = 0; } } };
    if (k === "m") { const b = Math.sin(now / 110) * 0.8; return { y, fn: () => { ctx.save(); ctx.translate(0, 3); h.perso(p, o.soi); const [P0] = BA.peau(Fx()); for (const q of [-1, 1]) BA.bras(ctx, x * T + q * 4, y * T - 12, x * T + q * 5 + (p.dir === 2 ? -4 : p.dir === 3 ? 4 : 0), y * T - 4 + q * b, P0); ctx.restore(); } }; }
    if (k === "z") { const c = G.coursA(s0()), w = G.soloA(c); if (+ba[1] === 1 && w && w.fig >= 0) { Z.vedette = now; if (!o.soi) giclee(x, y, w.fig, dt); return { y, fn: () => { LA.soliste(ctx, Fx(), x, y, w, now / 1000, BA.dansEau, now, B.enfonce(x, y)); nom(y * T - (w.fig === 3 ? 30 : 22)); } }; } return { y, fn: () => { LA.danseur(ctx, Fx(), x, y, c, BA.dansEau, now, B.enfonce(x, y), 0.03); nom(y * T - 26); } }; }
    if (k === "a") { const s = B.SIEGES[ba[1]]; if (!s) return undefined; if (s.t === "massage") { const r = o.soi && S.act ? souffleA(S.act.t || 0)[0] : 0.5 + 0.5 * Math.sin(now / 1300); return { y: s.y + 1.2, fn: () => { LA.surTable(ctx, Fx(), s.x, s.y, s.z, now, r); if (o.soi && S.act && !S.act.fait) LA.fleur(ctx, s.x, s.y - 4.0, r, S.act.zen || 0, S.act.juste, now); else nom((s.y - s.z) * T - 24); } }; }
      if (s.t === "flotte") { const b = Math.sin(now / 1100 + s.x) * 0.10, X = s.x + Math.sin(now / 3900 + s.x) * 0.22; return { y: s.y, fn: () => { ctx.fillStyle = "rgba(4,14,50,0.35)"; ctx.beginPath(); ctx.ellipse(X * T, (s.y + 0.35) * T, 14, 4.5, 0, 0, Math.PI * 2); ctx.fill(); BA.couche(ctx, Fx(), X, s.y + b, s.x > ET.ETOILES[0]); ctx.fillStyle = "rgba(190,214,255,0.5)"; for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; ctx.fillRect(Math.round((X * T + Math.cos(a) * (14 + Math.sin(now / 700 + i))) * 2) / 2, Math.round(((s.y + b) * T + Math.sin(a) * 6.5) * 2) / 2, 2, 0.5); } nom(s.y * T - 14); } }; } return undefined; }
    if (eau && eau.id === "lagon" && !k && !o.soi && o.nom === false && !p.moving && !o.bouee && ajout("poolGym") && Math.hypot(x - JEANMI.x, y - 47) < 9) { const c = G.coursA(s0()); if (c.phase === "cours") return { y, fn: () => LA.danseur(ctx, Fx(), x, y, foule(c, now), BA.dansEau, now, B.enfonce(x, y), 0.2) }; }
    return undefined;
  }
  /* Par-dessus les corps, dans le monde. */
  function haut(now, dt, vue, amb, N) {
    const nk = amb.nuit; if (N === "toit") { LA.cielOuvert(ctx, now, vue, amb); const f = clamp(0.25 + (amb.neige > 0.1 ? 0.7 : 0) + 0.35 * nk, 0, 1), P2 = ET.BASSIN_T; for (const q of TER) q.haut(now, dt); BA.vapeur(ctx, now, P2.x0 - 3, P2.y - 4, P2.x1 + 3, P2.y + 3.4, f, nk); }
    if (N === "serre") { LA.papillons(ctx, now, nk, vue); BA.vapeur(ctx, now, ET.CASCADE.x - 0.6, ET.CASCADE.y + 0.6, ET.CASCADE.x + ET.CASCADE.w + 0.6, ET.CASCADE.y + 2.6, 0.9, nk); }
    if (N === "etage") { BA.vapeur(ctx, now, ET.TISANERIE.x + 0.9, ET.TISANERIE.y - 0.8, ET.TISANERIE.x + 1.6, ET.TISANERIE.y - 0.6, 0.5, nk); if (Z.ciel > 0) { LA.constellation(ctx, now, Z.ciel, ET.cielA(s0()), vue); const a = S.act; if (a && a.k === "assis") { const p = corpsDe({ ...moi(), look: "" }, { l: J.monLook(), ba: ["a", a.i], soi: true }, 0, now); if (p) { ctx.globalAlpha = 0.9 * Z.ciel; p.fn(); ctx.globalAlpha = 1; } } } }
    if (Z.eclat) { const u = (now - Z.eclat[2]) / 700; if (u < 1) LA.etincelle(ctx, Z.eclat[0], Z.eclat[1], u); else Z.eclat = null; }
    const gens = { jeanmi: [JEANMI.x, JEANMI.y - B.SCENE.z - 1.95, "rdc"], tisane: [24.0, ET.PERSONNEL2[3].y - 1.95, "etage"], barman: [ET.PERSONNEL2[4].x, ET.PERSONNEL2[4].y - 1.95, "toit"] }; ET.TABLES.forEach((t, k) => { gens["masseur" + k] = [t[0] + 1.75, t[1] - 0.5, "etage"]; }); ET.PERCHOIRS.forEach((p, k) => { gens["perroquet" + k] = [p[0], p[1] - p[2] - 1.0, "serre"]; }); if (N === "toit") Object.assign(gens, BL.bulles());
    for (const [k, b] of Object.entries(Z.bulles)) { const g = gens[k] || (now - b.t < 9000 ? ouEst(k, Date.now() / 1000) : null); if (g && g[2] === N && now - b.t < 2600 + b.txt.length * 45) h.bulle(b.txt, g[0] * T, g[1] * T, Math.ceil((now - b.t) / 22)); }
  }
  /* L'écran entier : la longue-vue (rend vrai : le reste ne se dessine pas) ; la bande de la gym, par-dessus tout. */
  function plein(now, amb) { const a = S.act; if (!a || a.k !== "lunette") return false; VU.peindreLunette(ctx, canvas.width, canvas.height, a.q, now, amb, h.saison(), gensVille(now, 0, amb)); return true; }
  function ecran(now) { VI.ecran(now); const a = S.act; if (a && a.k === "gym") { const c = G.coursA(s0()); if (c.phase === "cours" || c.phase === "appel") { if (Z.doigt == null) Z.doigt = !!(window.matchMedia && window.matchMedia("(pointer: coarse)").matches); Z.bande = LA.bandeGym(ctx, canvas.width, canvas.height, c, a.q, a.flash, now, G.GYM, { cours: G.gesteDe, solo: G.gesteSolo, nSolo: G.SOLO.n }, canvas.width / (canvas.clientWidth || canvas.width), Z.doigt ? 100 : 16, G.soloA(c), a.solo); } } }
  /* La caméra : au volley, elle prend le terrain ; à la gym, elle met Jean-Mi en haut et le groupe au milieu, la bande des gestes passe dessous. */
  /* La corne : la caméra monte jusqu'à la cheminée le temps du jet de vapeur, puis revient. Celui qui tient la barre seulement : les autres font ce qu'ils faisaient. */
  const versCorne = (bx, by) => { const v = (performance.now() - Z.corneT) / 1000, k = Z.corneMoi ? ease((v + 0.55) / 0.7) * (1 - ease((v - 1.9) / 0.9)) : 0; return k > 0.001 ? [bx + ((ET.CHEMINEE[0] + 5) * T - bx) * k, by + ((ET.CHEMINEE[1] - 1.5) * T - by) * k] : [bx, by]; };
  const surTable = () => S.act && S.act.k === "assis" && (B.SIEGES[S.act.i] || {}).t === "massage";
  const vise = (bx, by) => VI.vise(bx, by) || BL.vise(bx, by) || PT.vise(bx, by) || (Z.corneMoi ? versCorne(bx, by) : S.vol && S.vol.moi >= 0 ? [(bx + ((ET.VOLLEY.x0 + ET.VOLLEY.x1) / 2) * T * 1.4) / 2.4, (by + (ET.VOLLEY.filet - 1.4) * T * 3) / 4] : S.act && S.act.k === "gym" ? [(bx + JEANMI.x * T) / 2, (B.SCENE.y + 3.7) * T] : surTable() ? [bx, by - 3 * T] : [bx, by]);   // sur la table : on regarde plus haut, la fleur du souffle passait sous les cadres

  /* ── CE QUI VOYAGE, ET L'ÉCRAN ── */
  function pub(a) { const z = BL.pub(a) || PT.pub(a); if (z) return z; return a.k === "passe" ? ["v", a.asc ? 1 : 0, a.la ? "b" : "a"] : a.k === "lunette" ? ["u"] : a.k === "barre" ? ["b"] : a.k === "chateau" ? ["m"] : a.k === "gym" ? (a.solo && !a.solo.fin ? ["z", 1] : ["z"]) : null; }
  function vm(o, now) {
    const a = S.act, v = S.vol; if (S.choix === "ascenseur") o.niveau = niveau(); if (Z.titre && now - Z.titre.t < 4200) o.titre = Z.titre.k; o.objet = S.objet ? S.objet.q : null;
    if (a && a.k === "lunette") o.lunette = { n: Z.carnet.length, sur: VU.TRESORS.length, vise: a.q.vise && Z.carnet.includes(a.q.vise) ? a.q.vise : null, neuf: a.trouve && now - a.trouve.t < 3600 ? a.trouve.id : null, ami: a.q.ami || null };
    if (a && a.k === "assis" && B.SIEGES[a.i]) { const t = B.SIEGES[a.i].t; if (t === "massage") o.souffle = { ins: souffleA(a.t || 0)[1], zen: a.zen || 0, fait: !!a.fait, tenu: !!S.tenu }; if (t === "flotte") o.ciel = a.nom && now - a.nom.t < 5000 ? a.nom.id : ""; }
    if (a && a.k === "gym") { const c = G.coursA(s0()); const w = G.soloA(c), z = a.solo; o.gym = { bande: Math.round(Z.bande || 110), offre: soloOffert(a) ? Math.ceil(w.avant) : 0, solo: z && !z.fin ? (w && w.fig >= 0 ? G.SOLO.figures[w.fig] : "pret") : null, suite: z ? z.suite : 0, phase: c.phase, dans: Math.ceil(c.dans || 0), reste: c.reste || 0, juste: a.q.juste, vu: a.q.vu }; }
    if (v && (v.moi >= 0 || dansSalle("plage"))) { const M = v.M, e = v.moi >= 0 ? M.J[v.moi].eq : 0; o.vol = { a: M.pts[e], b: M.pts[1 - e], phase: M.phase, joue: v.moi >= 0, sert: M.phase === "service" && V.serveur(M) === v.moi, note: v.note && now - v.note.t < 700 ? v.note.k : null, noms: [e, 1 - e].map((q) => M.J.filter((j) => j.eq === q).map((j) => (j.id ? ((j.id === String(moi().id) ? moi() : h.players().get(j.id)) || {}).name || "?" : L().equipiers[j.bot] || "?"))) }; }
    for (const q of TER) q.vm(o); Object.assign(o, VI.vm()); return o;
  }
  const VI = creerVisite({ ...J, X: { dit, partir, ouEst } });
  function act(k, v) { if (VI.act(k, v) || TER.some((q) => q.act(k, v))) return true; if (k === "etage") { S.choix = null; if (v !== niveau()) partir(v); return true; } if (k === "gym") { if (S.act && S.act.k === "gym") geste(v); return true; } if (k === "souffle") { S.tenu = !!v; return true; } if (k === "viser") { if (S.act && S.act.k === "lunette") VU.glisserLunette(S.act.q, v[0], v[1]); return true; } if (k === "lunetteFin") { if (S.act && S.act.k === "lunette") { S.act = null; h.poste(); } return true; } if (k === "leve") { J.lever(); return true; } if (k === "frappe") { if (S.vol && S.vol.moi >= 0) frapper(); return true; } if (k === "gymFin") { finGym(true); return true; } if (k === "solo") { prendreSolo(); return true; } if (k === "volleyFin") { quitterVolley(); return true; } return false; }
  const enSaut = () => { const v = S.vol; return v && v.saut && performance.now() - v.saut < 380 ? Math.sin(((performance.now() - v.saut) / 380) * Math.PI) * 9 : 0; };
  return { VI, BL, PT, pres, E, touche, geste: geste_, pas, courant, fond, sol, roche, pieces, corps, haut, plein, ecran, vise, pub, vm, act, objetDe, volleyRecu, arrive, enSaut, niveau, Z };
}
