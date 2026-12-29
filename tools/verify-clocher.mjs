/* =============================================================================
   verify-clocher.mjs — LA CHAMBRE DES CLOCHES (`clocher.js`, `clocherJeu.js`, `sonClocher.js`, 2026-12-25)
   On y marche partout sans se coincer ; une cloche tirée en rythme sonne au troisième ou au quatrième coup, puis se tait seule ; un coup de corde = un message ;
   le son est doux dedans, lointain dehors ; toutes les images sont livrées.
   Usage : node tools/verify-clocher.mjs
   ========================================================================== */
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";
import { installFakeDOM, loadFerme } from "./lib-canvas.mjs";
const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
installFakeDOM();
const { clocher: K, clocherCadres: CC, fermeStrings: ST } = await loadFerme(ROOT, ["clocher", "clocherCadres", "fermeStrings"]);
let fail = 0, nOk = 0; const ok = (c, l, d) => { console.log((c ? "  OK   " : "  FAIL ") + l + (d ? "  —  " + d : "")); c ? nOk++ : fail++; };

console.log("\n=== à pied dans la chambre ===\n");
const P = 0.2, cle = (i, j) => j * 1000 + i, vu = new Set(), f = [[Math.round(K.ARRIVEE.x / P), Math.round(K.ARRIVEE.y / P)]]; vu.add(cle(...f[0]));
while (f.length) { const [i, j] = f.pop(); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = cle(i + a, j + b); if (!vu.has(k) && K.libre((i + a) * P, (j + b) * P)) { vu.add(k); f.push([i + a, j + b]); } } }
const pts = [...vu].map((k) => [(k % 1000) * P, Math.floor(k / 1000) * P]), pres = (x, y, r) => pts.some(([a, b]) => Math.hypot(a - x, b - y) < r);
ok(K.libre(K.ARRIVEE.x, K.ARRIVEE.y), "on arrive debout, à côté de l'escalier"); ok(pts.length > 1200 && pts.length < 6000, "la salle se marche, et l'on n'en sort pas", pts.length + " points");
ok(K.SONNEUR.every((q) => pres(q.x, q.y, 0.5)), "les trois cordes se prennent"); ok(pres(K.BALCON.x, K.BALCON.y, 1) && pres(K.TABLEAU.x, K.TABLEAU.y + 1, 1.4) && pres(K.MECANISME.x, K.MECANISME.y + 1.2, 1.4) && pres(K.ESCALIER.x, K.ESCALIER.y, 1.9), "le balcon, la planche, l'horloge et l'escalier s'approchent");
{ let coince = 0; const D = [0, 1, 2, 3, 4, 5, 6, 7].map((k) => [Math.cos(k * Math.PI / 4), Math.sin(k * Math.PI / 4)]); for (const [x, y] of pts) if (!D.some(([a, b]) => { const [u, v] = K.pas(x, y, a * 0.3, b * 0.3); return Math.hypot(u - x, v - y) > 0.12; })) coince++; ok(!coince, "nulle part on ne reste coincé"); }
{ let g = 4321, hors = 0, [x, y] = [K.ARRIVEE.x, K.ARRIVEE.y]; const al = () => (g = (Math.imul(g, 1103515245) + 12345) & 0x7fffffff) / 0x7fffffff; for (let i = 0; i < 20000; i++) { const a = Math.floor(al() * 8) * Math.PI / 4; for (let k = 0; k < 6; k++) [x, y] = K.pas(x, y, Math.cos(a) * 0.09, Math.sin(a) * 0.09); if (!K.libre(x, y)) hors++; } ok(!hors, "vingt mille pas au hasard : jamais dans un mur"); }
ok(K.YEUX.every(([x]) => K.enHaut(x)) && !K.enHaut(77), "la chambre ne se confond pas avec la nef");

console.log("\n=== les cloches ===\n");
const joue = (c, regle, dur, dt = 1 / 60) => { const s = K.neuve(), F = []; let dernier = -9, tires = 0, t = 0, max = 0; while (t < dur) { if (regle(s, c, t, dernier)) { K.tire(s, c, 1); dernier = t; tires++; } K.balance(s, c, dt, (k, q) => F.push([t + (dt > 0.1 ? q : 0), k])); t += dt; max = Math.max(max, Math.abs(s.a)); } return { s, F, tires, max }; };
const juste = (s, c, t, d) => t - d > 0.62 && (d < 0 || s.w * c.sens > 0.2), nimporte = (s, c, t, d) => t - d > 0.62 && s.w * c.sens < 0;
K.CLOCHES.forEach((c, i) => {
  const r = joue(c, juste, 20), nom = c.nom || c.id || i; ok(r.F.length && r.F[0][0] > 1 && r.F[0][0] < 4.5, `${nom} : le battant ne touche qu'après quelques coups de corde`, r.F.length ? r.F[0][0].toFixed(1) + " s" : "jamais");
  ok(r.max < Math.PI / 2, `${nom} : elle ne passe jamais par-dessus`, (r.max * 57.3).toFixed(0) + "°"); const e = r.F.slice(-6).map((q, k, a) => (k ? q[0] - a[k - 1][0] : 0)).slice(1); ok(Math.min(...e) > 0.6 && Math.max(...e) < 2.4, `${nom} : un tintement régulier`, e.map((v) => v.toFixed(2)).join(" "));
  const n = joue(c, nimporte, 20); ok(n.max < r.max * 0.75, `${nom} : tirée à contretemps, elle se retient`, (n.max * 57.3).toFixed(0) + "° contre " + (r.max * 57.3).toFixed(0) + "°");
  let t = 0, dernier = 0; while (t < 180 && K.balance(r.s, c, 1 / 60, () => (dernier = t))) t += 1 / 60; ok(dernier > 4 && dernier < 60 && t < 180, `${nom} : lâchée, elle sonne encore un peu, puis s'arrête`, `dernier coup à ${dernier.toFixed(0)} s, immobile à ${t.toFixed(0)} s`);
  const s1 = { ...K.neuve(), a: 1 }, s2 = { ...s1 }, A = [], B = []; for (let k = 0; k < 600; k++) K.balance(s1, c, 1 / 60, (_, q) => A.push(k / 60 + q)); for (let k = 0; k < 40; k++) K.balance(s2, c, 0.25, (_, q) => B.push(k * 0.25 + q)); ok(A.length === B.length && A.every((v, k) => Math.abs(v - B[k]) < 0.03), `${nom} : en ville, calculée quatre fois par seconde, elle garde le même rythme`, A.length + " coups"); });
ok(K.coupsDe(12) === 3 && K.coupsDe(18) === 2 && K.coupsDe(9) === 1, "l'horloge sonne trois coups à midi, deux au soir, un aux autres heures");

console.log("\n=== l'oreille ===\n");
const son = fs.readFileSync(path.join(ROOT, "components/ferme/sonClocher.js"), "utf8"), FORCE = +/export const FORCE = ([\d.]+)/.exec(son)[1];
ok(FORCE <= 0.2, "dans la chambre même, les cloches restent douces", "force " + FORCE); ok(K.OUIE.nef[0] <= 0.2 && K.OUIE.console[0] <= 0.1, "dans la nef, on les devine ; à l'orgue, presque plus");
{ const v = [0, 10, 40, 80, 150, 300].map((d) => K.OUIE.ville(d)); ok(v[0][0] <= 0.2 && v.every((q, i) => !i || q[0] <= v[i - 1][0]) && v[4][0] === 0 && v[5][0] === 0 && v.every((q) => q[1] <= 1500 && q[1] > 400), "en ville, une cloche lointaine, qui s'éteint avec la distance", v.map((q) => q[0].toFixed(2)).join(" ")); }

console.log("\n=== le réseau ===\n");
const jeu = fs.readFileSync(path.join(ROOT, "components/ferme/clocherJeu.js"), "utf8"), FG = fs.readFileSync(path.join(ROOT, "components/ferme/FermeGame.js"), "utf8");
ok((jeu.match(/h\.demande\(/g) || []).length === 1 && /function tirer\(i\)[^]*?h\.demande\(\{ kind: "nef", act: "cloche"/.test(jeu), "un coup de corde, un message ; le balancement ne s'envoie jamais"); ok(/now - Q\.tir < 260/.test(jeu), "quatre coups par seconde au plus, sous la limite de dix");
ok(/req\.act === "cloche"/.test(FG) && /p\.nefCloche && nefRef\.current/.test(FG), "l'hôte relaie, chacun reçoit");

console.log("\n=== les images, les mots ===\n");
{ const d = path.join(ROOT, "public/town/nef"), la = new Set(fs.readdirSync(d)), man = []; const pieces = [...new Set([...la].filter((n) => /^cl-.*-jour-z\d\.webp$/.test(n)).map((n) => n.replace(/-jour-z\d\.webp$/, "")))]; for (const p of pieces) for (const z of /cloche\d/.test(p) ? [2, 4] : [1, 2, 3, 4]) for (const q of ["jour", "nuit"]) if (!la.has(`${p}-${q}-z${z}.webp`)) man.push(`${p}-${q}-z${z}`);
  for (const q of ["jour", "nuit"]) { K.YEUX.forEach((_, i) => { if (!la.has(`cl-oeil-${i}-${q}.webp`)) man.push(`cl-oeil-${i}-${q}`); }); for (const s of ["ete", "automne", "hiver", "gele"]) if (!la.has(`cl-loin-${s}-${q}.webp`)) man.push(`cl-loin-${s}-${q}`); } ok(pieces.length >= 14 && !man.length, `${pieces.length} pièces, de jour et de nuit, à chaque zoom ; ${K.YEUX.length} points de vue ; trois saisons de la ville, et l'hiver sans neige`, man.slice(0, 5).join(" ") + (man.length > 5 ? ` et ${man.length - 5} autres` : ""));
  const M = JSON.parse(fs.readFileSync(path.join(d, "cl-monde.json"), "utf8")); ok(M.version && M.version !== "d41d8cd9", "la vue en 3D porte sa version", M.version); ok(Object.keys(CC).length > 0, "le tableau des cadres est là"); }
{ const T = ST.default || ST, LG = Object.values(ST).flatMap((o) => (o && typeof o === "object" ? Object.values(o) : [])).filter((l) => l && l.nef && l.nef.clocher); void T; ok(LG.length >= 2 && LG.every((l) => l.nef.clocher.cloches.length === 3 && l.nef.clocher.noms.length === LG[0].nef.clocher.noms.length && ["clDescendre", "clSonner", "clBalcon", "clBalconNord", "clPlanche", "clHorloge"].every((k) => l.nef.invites[k])), "tout est dit en français et en anglais", LG.length + " langues"); }
console.log("\n=== agir depuis la vue en 3D (`nefGestes.js`, 2026-12-26) ===\n");
{ /* Guillaume : « les actions doivent pouvoir être déclenchées en 3D ». Chaque action s'obtient en la regardant, d'un endroit où l'on tient debout ; jamais dans le dos ; et sans baisser la tête. */
  const { nefGestes: GE } = await loadFerme(ROOT, ["nefGestes"]), libre = (x, y) => K.libre(x, y), nom = (c) => c.k + (c.i != null ? c.i : c.n != null ? c.n : c.v != null ? "v" + c.v : ""), perdues = [], dos = [], tete = [];
  for (const c of GE.CLOCHER) { let vu_ = 0, dansLeDos = 0, droit = 0; for (const [x, y] of pts) { if (Math.hypot(c.a[0] - x, c.a[1] - y) > c.r) continue; const l = Math.atan2(c.a[1] - y, c.a[0] - x), t = Math.max(-0.62, Math.min(1.35, Math.atan2(c.a[2] - GE.YEUX_Z, Math.max(0.6, Math.hypot(c.a[0] - x, c.a[1] - y)))));
      if (GE.choisir(GE.CLOCHER, x, y, GE.YEUX_Z, l, t, { libre }) === c) vu_++; if (GE.choisir(GE.CLOCHER, x, y, GE.YEUX_Z, l + Math.PI, t, { libre }) === c && Math.hypot(c.a[0] - x, c.a[1] - y) > 1.8) dansLeDos++; if (GE.choisir(GE.CLOCHER, x, y, GE.YEUX_Z, l, -0.04, { libre }) === c) droit++; }
    if (vu_ < 2) perdues.push(nom(c)); if (dansLeDos) dos.push(nom(c)); if (!droit && !(c.a[2] > 4)) tete.push(nom(c)); if (droit && c.k === "nefVitrail") tete.push(nom(c) + " sans lever les yeux"); }
  ok(!perdues.length, `les ${GE.CLOCHER.length} actions s'obtiennent en les regardant`, perdues.join(" ")); ok(!dos.length, "aucune ne se propose dans le dos", dos.join(" ")); ok(!tete.length, "ce qui est à hauteur d'homme se choisit la tête droite, ce qui est en l'air en levant les yeux", tete.join(" "));
  for (const lg of ["fr", "en"]) { const B = (ST.FERME_STRINGS ? ST.FERME_STRINGS[lg] : Object.values(ST).find((o) => o && o[lg] && o[lg].nef)[lg]).nef; ok([...new Set(GE.CLOCHER.map((c) => c.k))].every((k) => /^E ?: /.test(B.invites[k] || "")), `chaque action a son invite, qui commence par « E » (${lg})`); }
}
console.log(`\n${fail ? "❌ " + fail + " ÉCHEC(S)" : "✅ Tous les contrôles passent."} (${nOk} verts)\n`); process.exit(fail ? 1 : 0);
