/* =============================================================================
   verify-bains.mjs — LES BAINS MUNICIPAUX, LEURS RÈGLES (`bains.js`, 2026-12-22)
   Le plan (tout est atteignable à pied depuis la porte, rien de plein sous une activité), les trois épreuves jouées par des joueurs
   simulés (rien, parfait, humain à 0,22 s de retard, à l'envers), les habitués, les records et leur migration.
   2026-12-24 (lot 2) : les quatre niveaux, le hall fermé à qui n'est pas en maillot, les couloirs, la course interdite au bord, la forme et la
   performance, la boutique, la gym de Jean-Mi, le volley (`bainsEtages.js`, `bainsGym.js`, `bainsVolley.js`).
   Usage : node tools/verify-bains.mjs
   ========================================================================== */
import path from "path";
import { fileURLToPath } from "url";
import { installFakeDOM, loadFerme } from "./lib-canvas.mjs";
const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
installFakeDOM();
const { bains: B, fermeConstants: C, bainsEtages: ET, bainsGym: G, bainsVolley: VO } = await loadFerme(ROOT, ["bains", "fermeConstants", "bainsEtages", "bainsGym", "bainsVolley"]);
let fail = 0, nOk = 0; const ok = (c, l, d) => { console.log((c ? "  OK   " : "  FAIL ") + l + (d ? "  —  " + d : "")); c ? nOk++ : fail++; };

/* Le corps entier (les points de `C.bodyPoints`), au quart de case, depuis un point : tout ce qui s'atteint à pied. */
const PAS = 0.25, tour = (x0, y0, nu = true) => {
  const libre = (fx, fy) => C.bodyPoints(fx - C.footX(0), fy - C.footY(0)).every(([x, y]) => !B.plein(x, y, B.TOUT, nu)), cle = (i, j) => j * 1000 + i, vu = new Set(), file = [[Math.round(x0 / PAS), Math.round(y0 / PAS)]]; vu.add(cle(...file[0])); const debout = libre(file[0][0] * PAS, file[0][1] * PAS);
  while (file.length) { const [i, j] = file.pop(); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = cle(i + a, j + b); if (vu.has(k) || !libre((i + a) * PAS, (j + b) * PAS)) continue; vu.add(k); file.push([i + a, j + b]); } }
  const pts = [...vu].map((k) => [(k % 1000) * PAS, Math.floor(k / 1000) * PAS]); return { debout, pts, un: (f) => pts.some(([x, y]) => f(x, y)) }; };
const A_PIED = {};

console.log("\n=== la grande salle ===\n");
{ const { debout, pts, un } = tour(B.ENTREE.x, B.ENTREE.y); A_PIED.rdc = un; ok(debout, "on entre debout, pas dans un mur");
  ok(B.LIGNES === 8 && B.PLOTS.every((_, k) => un((x, y) => B.plotPres(x, y) === k)), "les huit plots s'atteignent à pied");
  for (const p of B.PLONGEOIRS) ok(un((x, y) => B.plongeoirPres(x, y) === p), `le plongeoir à ${p.z} de haut s'atteint`);
  for (const [n, f] of [["les marches du toboggan", B.toboPres], ["les cabines", B.cabinePres], ["les casiers", B.casierPres], ["la boutique", B.boutiquePres], ["la caisse", B.caissePres], ["l'ascenseur", B.ascenseurPres], ["la porte de la serre", B.serrePres], ["le podium", B.podiumPres], ["la sortie", B.sortiePres]]) ok(un(f), n);
  for (const s of ["nef", "sauna", "hammam", "thermes", "hall", "lagon"]) ok(un((x, y) => B.salleA(x, y) === s), `la salle « ${s} »`);
  for (const e of ["bassin", "fosse", "froid", "jacuzzi", "lagon"]) ok(un((x, y) => (B.eauA(x, y) || {}).id === e), `l'eau « ${e} »`);
  ok(pts.every(([x, y]) => x > 0 && x < B.W && y > 4 && y < B.H), "personne ne sort du bâtiment par un mur", `${pts.length} points`); }
{ // habillé : le hall, rien d'autre, et les trois passages disent pourquoi
  const { debout, pts, un } = tour(B.ENTREE.x, B.ENTREE.y, false); ok(debout && pts.every(([x, y]) => B.salleA(x, y) === "hall"), "habillé, on ne quitte pas le hall", `${pts.length} points`); ok(un(B.cabinePres) && un(B.casierPres) && un(B.boutiquePres) && un(B.caissePres) && un(B.sortiePres), "cabines, casiers, boutique, caisse et sortie s'atteignent habillé");
  ok(un((x, y) => B.refusPres(x, y) && y < B.CLOISON.y + 1.4) && un((x, y) => B.refusPres(x, y) && x < 19) && un((x, y) => B.refusPres(x, y) && x > 45.5), "le refus s'explique devant chacun des trois passages"); ok([[23.9, 107.5], [5.4, 210.4], [34, 343.4]].every(([x, y]) => B.plein(x, y, B.TOUT, false)), "aucun autre niveau n'accepte quelqu'un d'habillé"); }

console.log("\n=== l'étage, la terrasse, la serre ===\n");
for (const [n, nom, faire, eaux] of [["etage", "l'étage", ["ascenseur", "tisane"], ["etoiles"]], ["toit", "la terrasse", ["ascenseur", "longuevue", "corne", "bar"], ["pont"]], ["serre", "la serre", ["porte", "perroquet", "chateau", "volley"], ["crique"]]]) {
  const [x0, y0] = n === "serre" ? [34, ET.PORTE_S.y - 1.2] : B.ARRETS[n].devant, N = B.NIVEAUX.find((q) => q.id === n), { debout, pts, un } = tour(x0, y0); A_PIED[n] = un; ok(debout && B.niveauA(y0) === N, `${nom} : on arrive debout`);
  const manque = [...faire.filter((q) => !un((x, y) => ET.faireA(x, y) === q)), ...eaux.filter((q) => !un((x, y) => (B.eauA(x, y) || {}).id === q))]; ok(!manque.length, `${nom} : tout s'atteint`, manque.join(", ") || [...faire, ...eaux].join(", ")); ok(pts.every(([x, y]) => x > 0 && x < N.W && y > N.y0 && y < N.y0 + N.H), `${nom} : personne ne sort par un mur ni ne tombe`, `${pts.length} points`); }
ok(["massages", "salon", "etoiles"].every((s) => A_PIED.etage((x, y) => B.salleA(x, y) === s)) && ["serre", "plage", "grotte"].every((s) => A_PIED.serre((x, y) => B.salleA(x, y) === s)), "chaque salle, et la grotte derrière la cascade"); ok(A_PIED.serre((x, y) => y > ET.VOLLEY.filet + 1 && ET.faireA(x, y) === "volley") && A_PIED.serre((x, y) => y < ET.VOLLEY.filet - 1 && ET.faireA(x, y) === "volley"), "les deux camps du volley");
{ const mal = B.SIEGES.map((s, i) => [s, i]).filter(([s, i]) => s.t !== "podium" && !A_PIED[B.niveauA(s.y).id]((x, y) => B.siegePres(x, y) === i)).map(([s, i]) => `${i} (${s.t})`); ok(!mal.length, "chaque place où s'asseoir ou s'allonger s'atteint", mal.join(", ") || `${B.SIEGES.length} places`); ok(B.SIEGES.findIndex((s) => s.t === "podium") === B.siege("podium", 0) && B.SIEGE2 > 0 && B.SIEGES[B.SIEGE2].t === "massage", "les places des niveaux suivent celles de la grande salle (le numéro voyage)"); }
{ const mal = []; for (const [k, [x, y]] of Object.entries(B.LIEUX)) for (const [a, b] of [[24.8, 46.8], [40, 41.0], [32, 32]]) { const L = B.cheminVers(a, b, x, y); if (!L.length || L.slice(1).some(([p, q], i) => { const [u, v] = L[i], n = Math.ceil(Math.hypot(p - u, q - v) / 0.2); for (let m = 1; m < n; m++) if (B.plein(u + (p - u) * m / n, v + (q - v) * m / n)) return true; return false; })) mal.push(k); } ok(!mal.length, "l'hôtesse sait mener partout, sans traverser un mur", mal.join(", ") || Object.keys(B.LIEUX).join(", ")); }

console.log("\n=== le règlement (2026-12-24) ===\n");
{ ok(B.CORDES.length === 7 && B.cordeA(30, B.CORDES[3]) === 3 && B.cordeA(30, (B.CORDES[2] + B.CORDES[3]) / 2) === -1 && B.cordeA(3, B.CORDES[3]) === -1 && B.CORDE.frein < 1, "sept lignes d'eau freinent qui les traverse, et seulement dans le bassin"); ok(B.courseInterdite(5, 20) && B.courseInterdite(62, 44) && !B.courseInterdite(32, 46), "on ne court pas près d'un bassin, on court dans le hall"); ok(B.DEHORS === 20, "vingt secondes dehors en maillot");
  const vide = B.variante(null); ok(vide === B.TOUT && B.variante({ ouverte: false }) === B.TOUT && B.variante({ ouverte: true, nuit: false, pal: "corail", nom: "X", prix: 2 }).nuit === false, "sans dossier, la piscine d'origine ; avec, ce que les habitants ont signé");
  let p = 0, mal = 0; for (let s = 0; s < 96; s += 0.05) { const q = B.seauA(s), av = B.seauA(s - 0.05); if (q.im < 0 || q.im > 6 || q.verse < 0 || q.verse > 1) mal++; if (q.verse > 0 && !(av.verse > 0)) p++; if (Math.abs(q.im - av.im) > 2) mal++; } ok(p === 2 && !mal && (B.eauA(B.SEAU.x, B.SEAU.y) || {}).id === "lagon", "le seau se vide une fois toutes les 48 s, dans l'eau, sans saut d'image", `${p} fois en 96 s`);
  const nb = (prix, m) => B.habituesA(720, { ...B.TOUT, prix }, m).length; ok(nb(0) > nb(2) && nb(2) > nb(5), "plus c'est cher, moins il y a de monde", [0, 2, 5].map((q) => nb(q)).join(" · ")); ok(nb(0) - nb(0, true) === 3 && B.habituesA(720, B.TOUT, true).every((h) => !(h.siege != null && B.niveauA(B.SIEGES[h.siege].y).id === "toit")), "sous la pluie, la terrasse se vide"); }

console.log("\n=== la forme, la performance, la boutique ===\n");
{ let b = {}; const J = "7"; let r = B.bouger(b, J, 3, { f: 14 }); b = r.b; ok(r.df === 14 && B.corpsDe(b, J, 3).f === 14, "un tour des thermes rend la forme"); for (let i = 0; i < 20; i++) b = B.bouger(b, J, 3, { f: 14, p: 6 }).b; const c = B.corpsDe(b, J, 3); ok(c.f === B.CORPS.parJour && c.p === B.CORPS.parJour, "un jour n'en donne qu'une part", `${c.f} et ${c.p}`);
  ok(B.corpsDe(b, J, 5).f === c.f - 2 * B.CORPS.baisse && B.corpsDe(b, J, 99).f === 0, "elles retombent chaque jour, jamais sous zéro"); r = B.bouger(b, J, 3, { f: -4 }); ok(r.df === -4 && B.bouger({}, J, 3, { f: -4 }).df === 0, "rester trop longtemps en coûte, sans passer sous zéro"); for (let d = 4; d < 40; d++) for (let i = 0; i < 9; i++) b = B.bouger(b, J, d, { f: 20, p: 20 }).b; const m = B.corpsDe(b, J, 39);
  ok(m.f === 100 && B.epargne(m) === 0.25 && B.epargne({ f: 0 }) === 0 && B.vitesseCourse(m) <= 1.15 && B.vitesseNage(m) <= 1.4, "au plus : un geste sur quatre gratuit, douze pour cent plus vite à la course", `${m.f} et ${m.p}`); ok(B.bouger({}, J, 1, { f: 9999, p: "x" }).df === 20, "une demande abîmée est bornée");
  ok(B.MAILLOTS_H.length === 10 && B.MAILLOTS_F.length === 10 && new Set(B.MAILLOTS.map((q) => q.code)).size === 20 && B.MAILLOTS_H.some((q) => !q.prix) && B.MAILLOTS_F.some((q) => !q.prix), "dix maillots chacun, dont un trouvé, gratuit"); const cher = B.MAILLOTS.find((q) => q.prix > 0), a = B.acheter({}, J, cher.code, 500);
  ok(a.b && a.prix === cher.prix && B.possede(a.b, J).codes === cher.code && B.acheter(a.b, J, cher.code, 500).non === "deja" && B.acheter({}, J, cher.code, 1).non === "cher" && B.acheter({}, J, "zz", 500).non === "rien", "acheter : une fois, si on a de quoi, si ça existe"); const l = B.acheter(B.acheter(a.b, J, "lunettes", 500).b, J, "bonnet", 500); ok(B.possede(l.b, J).plus === 3 && B.possede(l.b, J).codes === cher.code, "les lunettes et le bonnet en plus");
  const g = B.migrerBains(JSON.parse(JSON.stringify(l.b))); ok(B.possede(g, J).plus === 3 && B.possede(B.inscrire(g, "tube", 7, "J", 12).b, J).codes === cher.code, "le vestiaire survit à une sauvegarde et à un record");
  let t = null, trop = 0; for (let i = 0; i < 45 * 30; i++) { t = B.pasThermes(t, 1 / 30, "sauna", null); if (t.ev === "trop") trop++; } ok(trop > 0 && t.risque === 1, "rester trop longtemps au sauna se paie", trop + " fois en 45 s"); t = null; trop = 0; for (let i = 0; i < 20 * 30; i++) { t = B.pasThermes(t, 1 / 30, "thermes", "froid"); if (t.ev === "trop") trop++; } ok(trop > 0, "dans le bain froid aussi", trop + " fois en 20 s"); }
{ const q = { mur: null, n: 0 }; let n = 0; for (let k = 0; k < 3; k++) { for (let x = 7.4; x < 56.8; x += 0.3) if (B.pasLongueurs(q, x, 20)) n++; for (let x = 56.8; x > 7.4; x -= 0.3) if (B.pasLongueurs(q, x, 20)) n++; } ok(n === 6 || n === 5, "aller et retour : chaque longueur compte une fois", n + " longueurs"); let m = 0; const r = { mur: null }; for (let i = 0; i < 300; i++) if (B.pasLongueurs(r, 7.6 + Math.sin(i) * 0.4, 20)) m++; ok(m === 0, "barboter contre un mur ne compte pas"); }

console.log("\n=== la gym de Jean-Mi ===\n");
{ const joue = (f) => { let q = null, dep = 0; const dt = 1 / 60; for (let s = G.GYM.T * 5; s < G.GYM.T * 6; s += dt) { const c = G.coursA(s); if (c.phase !== "cours") { if (q) break; continue; } if (!q) { q = G.rejoindre(c); dep = c.mesure | 0; } const g = f(c, s); if (g >= 0) G.appuyer(q, c, g); } return q && G.bulletin(q, 0); };
  const rien = joue(() => -1), bon = joue((c) => (c.u < 0.8 ? c.g : -1)), humain = joue((c) => (c.u * G.GYM.pas > 0.45 && c.u < 0.8 ? (c.m % 7 === 3 ? (c.g + 1) % 4 : c.g) : -1)), hasard = joue((c) => (c.u < 0.8 ? (c.m * 7 + 3) % 4 : -1)); ok(!rien.compte && rien.juste === 0, "regarder ne rapporte rien"); ok(bon.juste === G.GYM.mesures && bon.compte && humain.compte && !hasard.compte, "suivre Jean-Mi compte, une demi-seconde en retard et une faute sur sept comprises ; appuyer au hasard, non", [bon, humain, hasard].map((q) => `${q.juste}/${q.sur}`).join(" · ")); let long = 0, prev = -1; for (let s = 0; s < 960; s += 0.05) { const c = G.coursA(s); if (c.phase === "cours" && prev !== c.n) { long++; prev = c.n; } } ok(long === 4, "un cours toutes les quatre minutes, le même chez tous", long + " en 16 min"); }

console.log("\n=== le volley ===\n");
{ const match = (graine) => { let g = graine; const h = () => { g = (Math.imul(g, 1103515245) + 12345) & 0x7fffffff; return g / 0x7fffffff; }; const M = VO.creerMatch([0, 1].flatMap((eq) => [0, 1].map((rang) => ({ bot: "b" + eq + rang, eq, rang }))), h); let t = 0; while (M.phase !== "fin" && t < 900) { VO.pas(M, 1 / 30, {}, false); t += 1 / 30; } return { t, p: M.pts }; };
  const R = Array.from({ length: 12 }, (_, i) => match(77 + i * 991)), fin = R.filter((r) => Math.max(...r.p) >= VO.BUT); ok(fin.length === R.length, "douze matchs entre équipiers vont tous au bout", R.map((r) => r.p.join("-")).join(" ")); const g0 = R.filter((r) => r.p[0] > r.p[1]).length; ok(g0 > 1 && g0 < 11, "aucun camp n'est favorisé", `${g0} sur 12`); const T = R.map((r) => r.t).sort((a, b) => a - b); ok(T[6] < 420, "un match tient dans une soirée", `médiane ${Math.round(T[6])} s`); }

console.log("\n=== les records gardent leur nage ===\n");
{ // le record de la ville garde sa nage, et elle suit le record
  const nage = (k) => ({ g: "f", o: 2, d: Array.from({ length: 80 }, (_, i) => i * k) }); let r = B.inscrire({}, "course", 7, "Mila", 40, nage(6)); ok(r.rang === 1 && r.b.fant.id === "7" && r.b.fant.d.length === 80, "le record emporte sa nage"); r = B.inscrire(r.b, "course", 8, "Jo", 42, nage(5)); ok(r.rang === 2 && r.b.fant.id === "7", "un deuxième temps n'y touche pas");
  r = B.inscrire(r.b, "course", 8, "Jo", 39, null); ok(r.rang === 1 && !r.b.fant, "un record sans nage ne garde pas celle d'un autre"); r = B.inscrire(r.b, "course", 7, "Mila", 38, { g: 1, o: "x", d: Array(9999).fill("a") }); ok(r.b.fant.d.length === 250 && r.b.fant.d.every((v) => v === 0) && r.b.fant.g === "m", "une nage abîmée ne pèse pas", JSON.stringify(r.b.fant).length + " caractères"); ok(JSON.stringify(B.migrerBains(JSON.parse(JSON.stringify(r.b)))) === JSON.stringify(r.b), "elle passe par la sauvegarde"); }

console.log("\n=== la course ===\n");
{ const nage = (retard, sens) => { const c = B.departCourse(2), dt = 1 / 60; let dernier = -1, prevu = null, mur = 0; const R = []; for (let i = 0; i < 60 * 180 && !c.fin; i++) { let a = false; if (sens && c.t > 0) { const n = Math.round(c.phase - 0.0); if (Math.abs(c.phase - n) < 0.02 && n !== dernier && prevu == null) { dernier = n; prevu = c.t + retard; } if (prevu != null && c.t >= prevu) { a = true; prevu = null; } if (sens < 0) a = i % 7 === 0; } if (B.pasCourse(c, dt, a) === "mur") mur++; R.push(B.posCourse(c)); } return { t: c.fin, mur, R }; };
  const rien = nage(0, 0), bon = nage(0.02, 1), martele = nage(0, -1);
  ok(rien.t > 0 && rien.t < 90, "sans rien faire, on arrive quand même", rien.t.toFixed(1) + " s"); ok(bon.t < rien.t * 0.72, "nager en rythme va bien plus vite", `${bon.t.toFixed(1)} s`);
  ok(martele.t > bon.t * 1.25, "marteler la touche ne paie pas", `${martele.t.toFixed(1)} s`); ok(bon.mur === 1 && rien.mur === 1, "un seul virage");
  ok([rien, bon, martele].every((q) => q.R.every((p) => (B.eauA(p.x, p.y) || {}).id === "bassin")), "le nageur ne quitte jamais l'eau");
  ok([rien.t, bon.t, martele.t].every((t) => B.plausible("course", t)), "l'hôte accepte ces trois temps"); }

{ const c = B.couloirs([["b", 2], ["a", 2], ["c", 3]]), d = B.couloirs([["c", 3], ["a", 2], ["b", 2]]), six = B.couloirs(["a", "b", "c", "d", "e", "f"].map((i) => [i, 5])); ok(c.a === 2 && new Set(Object.values(c)).size === 3 && JSON.stringify(Object.entries(c).sort()) === JSON.stringify(Object.entries(d).sort()) && new Set(Object.values(six)).size === 6, "à plusieurs, un couloir chacun, le même partage chez tous", JSON.stringify(c)); }
console.log("\n=== les plongeons ===\n");
{ for (const p of B.PLONGEOIRS) { const saute = (lache) => { const s = B.departPlongeon(p); for (let i = 0; i < 6000 && !s.fin; i++) B.pasPlongeon(s, 1 / 120, s.t < lache); return s; }; let best = null, eau = true; for (let l = 0; l < 2.2; l += 0.01) { const s = saute(l); if (!best || s.note.total > best.note.total) best = s; eau = eau && (B.eauA(s.x, s.y) || {}).id === "fosse"; }
    const droit = saute(0); ok(eau, `de ${p.z} : on tombe toujours dans la fosse`); ok(best.note.total > droit.note.total + 0.8, `de ${p.z} : une figure bien fermée vaut mieux que tomber droit`, `${best.note.total} contre ${droit.note.total}, ${best.note.demi} demi-tours`); ok(best.note.total <= 10 && droit.note.total >= 0 && droit.note.juges.length === 3, `de ${p.z} : trois juges, entre 0 et 10`); }
  const haut = B.PLONGEOIRS.reduce((a, b) => (b.z > a.z ? b : a)); const s = B.departPlongeon(haut); s.a = 0.75; s.fin = 1; ok(B.notePlongeon(s).plat, "à plat, on le sait"); }

console.log("\n=== le toboggan ===\n");
{ const glisse = (f) => { const q = B.departTube(), h = []; for (let i = 0; i < 60 * 60 && !q.fin; i++) { h.push(q.a - B.filet(q.s, q.v)); B.pasTube(q, 1 / 60, f(h, i)); if (Math.abs(q.a) > 1.75) h.trop = true; } return { t: q.fin, trop: !!h.trop }; }, vers = (e) => (Math.abs(e) < 0.08 ? 0 : -Math.sign(e));
  const rien = glisse(() => 0), parfait = glisse((h) => vers(h[h.length - 1])), humain = glisse((h) => vers(h[Math.max(0, h.length - 14)])), envers = glisse((h) => -vers(h[h.length - 1]));
  ok(parfait.t <= humain.t && humain.t < rien.t * 0.8 && rien.t < envers.t, "parfait < humain (0,22 s de retard) < rien < à l'envers", [parfait, humain, rien, envers].map((q) => q.t.toFixed(2)).join(" · "));
  ok(![rien, parfait, humain, envers].some((q) => q.trop), "personne ne passe par le plafond du tube"); ok([parfait, humain, rien, envers].every((q) => B.plausible("tube", q.t)), "l'hôte accepte ces quatre temps"); }

console.log("\n=== les habitués ===\n");
{ let dedans = true, eau = true, saut = 0; for (const h of B.HABITUES) { let av = null; for (let s = 0; s < 4000; s += 0.25) { const p = B.habitueA(h, s); if (av && Math.hypot(p.x - av.x, p.y - av.y) > 1.0) saut++; av = p; if (p.siege != null) continue; const w = B.eauA(p.x, p.y); if (p.nage || p.eau || p.bouee) eau = eau && !!w; else dedans = dedans && !w && !B.plein(p.x, p.y); } }
  ok(dedans, "le promeneur ne traverse ni un mur ni l'eau"); ok(eau, "ceux qui se baignent sont dans l'eau"); ok(saut === 0, "personne ne se téléporte", saut + " saut(s)");
  ok(B.habituesA(12 * 60).length === B.HABITUES.length && B.habituesA(23 * 60).length === 0 && B.habituesA(7 * 60).length === 2, "deux lève-tôt, tout le monde à midi, plus personne à 23 h"); ok(new Set(B.HABITUES.filter((h) => h.siege != null).map((h) => h.siege)).size === B.HABITUES.filter((h) => h.siege != null).length, "deux habitués ne partagent pas un siège"); }

console.log("\n=== les thermes, le maillot, les records ===\n");
{ let t = null; const ev = []; for (const [salle, eau, d] of [["sauna", null, 15], ["thermes", null, 3], ["hammam", null, 15], ["thermes", "froid", 5]]) for (let i = 0; i < d * 30; i++) { t = B.pasThermes(t, 1 / 30, salle, eau); if (t.ev) ev.push(t.ev); } ok(ev.join(" ") === "sauna hammam tour", "chaud, vapeur, froid : le tour complet se dit une fois", ev.join(" "));
  ok(B.avecMaillot("ab!2", 4) === "ab!4" && B.lookMaillot("ab!4") === B.MAILLOTS[4] && B.lookMaillot("ab") === null && B.avecMaillot(null, 7).length === 2, "un seul maillot au bout de la tenue");
  let b = B.migrerBains(undefined); ok(B.EPREUVES.every((e) => Array.isArray(b[e]) && !b[e].length), "une ancienne partie s'ouvre avec trois tableaux vides"); ok(JSON.stringify(B.migrerBains({ course: "x", tube: [null, { id: 1, v: "a" }] })) === JSON.stringify(b), "un tableau abîmé se répare");
  const met = (e, id, v) => { const r = B.inscrire(b, e, id, "J" + id, v); b = r.b; return r.rang; };
  ok(met("course", 1, 40) === 1 && met("course", 2, 38) === 1 && met("course", 1, 41) === 0 && met("course", 1, 39) === 2, "le plus rapide devant, un résultat par joueur, le meilleur"); ok(met("plongeon", 1, 6) === 1 && met("plongeon", 2, 7.5) === 1 && met("plongeon", 3, 5) === 3, "au plongeon, la plus haute note devant");
  for (let i = 3; i < 12; i++) met("course", i, 42 + i); ok(b.course.length === 5 && b.course.every((q, i, a) => !i || a[i - 1].v <= q.v), "cinq lignes, triées"); ok(met("course", 99, 3) === 0 && met("tube", 99, NaN) === 0 && met("saut", 99, 5) === 0, "un temps impossible ne s'inscrit pas");
  ok(JSON.stringify(b).length < 700, "la place prise dans la partie", JSON.stringify(b).length + " caractères"); ok(B.chrono(59.994) === "59.99" && B.chrono(65.5) === "1:05.50", "le chrono se lit"); }
console.log(`\n${fail ? fail + " CONTRÔLE(S) EN ÉCHEC" : "TOUT EST VERT"} — ${nOk} contrôles\n`); process.exit(fail ? 1 : 0);
