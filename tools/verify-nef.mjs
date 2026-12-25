/* =============================================================================
   verify-nef.mjs — LA CATHÉDRALE, SON PLAN ET SES GENS (`nef.js`, `nefVisite.js`, 2026-12-25)
   Tout ce qui se visite s'atteint à pied depuis la porte, rien d'agrippant contre une pile ; le labyrinthe est UNE voie qui passe partout ;
   la lumière du jour se fond sans saut ; sœur Marthe s'arrête où l'on tient à six, marche sans traverser un mur ; ses habitués non plus.
   Usage : node tools/verify-nef.mjs
   ========================================================================== */
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";
import { installFakeDOM, loadFerme } from "./lib-canvas.mjs";
const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
installFakeDOM();
const { nef: N, nefVisite: V, nefCadres: K } = await loadFerme(ROOT, ["nef", "nefVisite", "nefCadres"]);
const CH = (await loadFerme(ROOT, ["fermeStrings"])).fermeStrings;
let fail = 0, nOk = 0; const ok = (c, l, d) => { console.log((c ? "  OK   " : "  FAIL ") + l + (d ? "  —  " + d : "")); c ? nOk++ : fail++; };

console.log("\n=== à pied, depuis la porte ===\n");
const PAS = 0.2, vu = new Set(), cle = (i, j) => j * 1000 + i; { const f = [[Math.round(N.ARRIVEE.x / PAS), Math.round(N.ARRIVEE.y / PAS)]]; vu.add(cle(...f[0])); while (f.length) { const [i, j] = f.pop(); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = cle(i + a, j + b); if (vu.has(k) || !N.libre((i + a) * PAS, (j + b) * PAS)) continue; vu.add(k); f.push([i + a, j + b]); } } }
const pts = [...vu].map((k) => [(k % 1000) * PAS, Math.floor(k / 1000) * PAS]), pres = (x, y, r) => pts.some(([a, b]) => Math.hypot(a - x, b - y) < r);
ok(N.libre(N.ARRIVEE.x, N.ARRIVEE.y), "on entre debout, pas dans un mur"); ok(pts.length > 6000, "la nef, les bas-côtés, le chœur et le déambulatoire se tiennent", pts.length + " points");
for (const [n, x, y, r] of [["la porte", N.PORTE.x, N.PORTE.y, 1.4], ["l'escalier de l'orgue", N.ORGUE.porte.x, N.ORGUE.porte.y, 1.6], ["la porte du clocher", N.CLOCHER.x, N.CLOCHER.y, 1.6], ["l'horloge", N.HORLOGE.x, N.HORLOGE.y + 1.7, 1], ["les fonts", N.FONTS.x, N.FONTS.y, 1.6], ["le brûloir", N.BRULOIR.x + 1, N.BRULOIR.y + 1, 1.2], ["le lutrin", N.LUTRIN.x, N.LUTRIN.y, 1.2], ["le centre du labyrinthe", N.LABY.x, N.LABY.y, 0.4], ["la Madone", N.MADONE.x, N.MADONE.y, 1.6], ["derrière l'autel", 72.5, N.AXE, 0.6]]) ok(pres(x, y, r), `${n} s'atteint`);
ok(N.TABLEAUX.every((t) => pres(t.x, t.y + 1.2, 0.5)), "les sept portraits s'approchent"); ok(N.VITRAUX.every((t) => pres(t.x, N.COTES.n + 1.4, 1)), "les neuf vitraux aussi"); ok(N.CHAISES.every((c) => pres(c.x, c.y, 1.3)), `les ${N.CHAISES.length} chaises`); ok(N.PRIE.every((c) => pres(c.x, c.y, 1.2)), "les prie-Dieu");
{ let coince = 0; const D = [[1, 0], [-1, 0], [0, 1], [0, -1], [0.7, 0.7], [-0.7, 0.7], [0.7, -0.7], [-0.7, -0.7]]; for (let i = 0; i < pts.length; i += 7) { const [x, y] = pts[i]; if (!D.some(([a, b]) => { const [u, v] = N.pas(x, y, a * 0.3, b * 0.3); return Math.hypot(u - x, v - y) > 0.1; })) coince++; } ok(coince === 0, "nulle part on ne reste coincé"); }
{ let hors = 0; let [x, y] = [N.ARRIVEE.x, N.ARRIVEE.y], g = 12345; const al = () => (g = (Math.imul(g, 1103515245) + 12345) & 0x7fffffff) / 0x7fffffff; for (let i = 0; i < 20000; i++) { const a = Math.floor(al() * 8) * Math.PI / 4; for (let k = 0; k < 6; k++) { [x, y] = N.pas(x, y, Math.cos(a) * 0.4, Math.sin(a) * 0.4); if (!N.libre(x, y)) hors++; } } ok(!hors, "120 000 pas au hasard : jamais dans la pierre"); }

console.log("\n=== le labyrinthe ===\n");
{ const S = N.voie(), n = N.LABY.n * 4; ok(S.length === n, "la voie passe sur chaque quart de chaque anneau", `${S.length}/${n}`); ok(new Set(S.map((q) => q[0] + "," + q[1])).size === n, "une seule fois chacun"); ok(S.every((q, i) => !i || Math.abs(q[0] - S[i - 1][0]) + Math.abs(q[1] - S[i - 1][1]) === 1), "sans jamais sauter d'un anneau ni traverser l'axe d'entrée");
  const F = N.fil(), L = N.longueurFil(); let trou = 0; for (let i = 1; i < F.length; i++) trou = Math.max(trou, F[i][2] - F[i - 1][2]); ok(trou < 0.8, "le fil est continu", trou.toFixed(2) + " case au plus"); ok(L > 90, "et long : c'est une marche", L.toFixed(0) + " cases"); ok(F.every(([x, y]) => [...N.PILES_N, ...N.PILES_S].every(([a, b]) => Math.hypot(x - a, y - b) > N.rayonPile(a) + 0.04)), "aucune pile ne mord dessus"); const e = N.surFil(L); ok(Math.hypot(e[0] - N.LABY.x, e[1] - N.LABY.y) < 0.05, "il finit au centre");
  let c = 9; for (let i = 0; i < F.length; i += 3) for (let j = i + 24; j < F.length; j += 3) c = Math.min(c, Math.hypot(F[i][0] - F[j][0], F[i][1] - F[j][1])); ok(c > 0.24, "deux passages voisins ne se touchent pas", c.toFixed(2) + " case"); }

console.log("\n=== la lumière, l'oreille ===\n");
{ let s = 0, m = 1; for (let h = 5; h < 22; h += 0.05) { const L = N.lumiere(h); s = Math.max(s, Math.abs(L.reduce((a, q) => a + q[1], 0) - 1)); m = Math.min(m, ...L.map((q) => q[1])); } ok(s < 1e-9 && m >= 0, "deux images qui se fondent, toujours à somme 1"); ok(N.HEURES.every((h) => N.soleil(h)[2] > 0), "le soleil est toujours au-dessus de l'horizon"); }
ok(pts.every(([x, y]) => { const [l, k] = N.oreille(x, y); return ["nef", "choeur", "bascote"].includes(l) && k > 0.6 && k <= 1.15; }), "l'orgue s'entend de partout");

console.log("\n=== sœur Marthe ===\n");
{ let marche = 0; for (let i = 0; i < V.FIN; i++) { const L = V.leg(i - 1, i), e = V.ETAPES[i]; marche += L.T; ok(N.libre(...e.p) && [0, 1, 2, 3, 4, 5].every((r) => N.libre(...V.place(i, r))), `« ${e.id} » : elle et six visiteurs tiennent`, L.T.toFixed(1) + " s de marche"); } ok(marche < 60, "la marche ne fait pas la visite", marche.toFixed(0) + " s en tout"); ok(N.libre(...V.SEUIL), "elle attend près de la porte, pas dedans");
  let mur = 0, saut = 0; for (let i = 0; i <= V.FIN; i++) { const L = V.leg(i - 1, i); let av = null; for (let t = 0; t <= L.T + 0.5; t += 0.05) { const g = V.guideA(i - 1, i, t); if (!N.libre(g.x, g.y)) mur++; if (av && Math.hypot(g.x - av.x, g.y - av.y) > V.ALLURE * 0.05 * 1.6) saut++; av = g; } } ok(!mur, "elle ne traverse rien"); ok(!saut, "elle ne saute pas"); }
for (const e of V.GENS) { let mur = 0, saut = 0, av = null; for (let s = 0; s < 500; s += 0.1) { const q = V.gensA(e, s); if (e.siege == null && !N.libre(q.x, q.y)) mur++; if (av && Math.hypot(q.x - av.x, q.y - av.y) > 0.32) saut++; av = q; } ok(!mur && !saut, `${e.id} : ni mur, ni saut`); }
ok(V.gensLa(12 * 60).length === V.GENS.length && V.gensLa(2 * 60).length === 0, "à midi tout le monde est là, à deux heures du matin personne"); { let c = 0; for (let m = 0; m < 1440; m++) if (V.organisteA(m, 3, 0.8)) c++; ok(c > 240 && c < 600, "maître Augustin répète, sans tenir l'orgue toute la journée", c + " min par jour"); ok(!V.organisteA(500, 1, 0.8) && !V.organisteA(900, 1, 0.8), "et le laisse libre entre les deux"); }

console.log("\n=== les textes et les images ===\n");
for (const lg of ["fr", "en"]) { const B = CH.FERME_STRINGS ? CH.FERME_STRINGS[lg].nef : Object.values(CH).find((o) => o && o[lg] && o[lg].nef)[lg].nef; ok(V.ETAPES.every((e) => B.visite.noms[e.id]) && B.soeurs.length === 7 && B.vitraux.length === 9 && B.pages.length >= 7, `${lg} : dix étapes nommées, sept sœurs, neuf vitraux, le livre`); }
{ const d = path.join(ROOT, "public/town/nef"), man = []; for (const n of Object.keys(K.CADRES)) for (const p of ["jour", "nuit"]) for (const z of [1, 2, 3, 4]) if (!fs.existsSync(path.join(d, `${n}-${p}-z${z}.webp`))) man.push(`${n}-${p}-z${z}`); ok(!man.length, "chaque pièce a son jour et sa nuit, aux quatre tailles", man.slice(0, 4).join(" ") || Object.keys(K.CADRES).length + " pièces"); const s = ["rose", "cadran", "portraits", "voile", ...[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => "v" + i), ...[0, 1, 2, 3, 4, 5, 6].flatMap((i) => ["s" + i, "soleil-" + i]), ...["nef", "choeur", "orgue"].flatMap((v) => [`vue-${v}-jour`, `vue-${v}-nuit`])].filter((n) => !fs.existsSync(path.join(d, n + ".webp"))); ok(!s.length, "les vitraux, les portraits, le soleil et les six vues", s.join(" ")); const mo = fs.readdirSync(d).reduce((a, f) => a + fs.statSync(path.join(d, f)).size, 0) / 1e6; ok(mo < 30, "le tout reste raisonnable", mo.toFixed(1) + " Mo, dont on ne charge qu'une taille"); }

console.log("\n=== ce qu'un ami voit de moi ===\n");
/* 2026-12-25 — le geste (`ne`) partait avec ma position et personne ne le relisait : l'ami assis paraissait debout, le banc de l'orgue paraissait libre. Rien ne le disait. */
{ const src = fs.readFileSync(path.join(ROOT, "components/ferme/FermeGame.js"), "utf8"), i = src.indexOf("const pub = { id: m.id, name: m.name"), bloc = src.slice(i, src.indexOf("return pub;", i)), emis = [...new Set([...bloc.matchAll(/\bpub\.(\w+) = /g)].map((q) => q[1]))];
  const sourds = emis.filter((k) => !new RegExp("payload\\." + k + "\\b").test(src)); ok(i > 0 && emis.includes("ne") && !sourds.length, "tout champ émis avec la position est relu à l'arrivée", emis.length + " champs" + (sourds.length ? ", jamais relus : " + sourds.join(", ") : "")); }

console.log(`\n${fail ? "❌ " + fail + " ÉCHEC(S)" : "✅ Tous les contrôles passent."} (${nOk} verts)\n`); process.exit(fail ? 1 : 0);
