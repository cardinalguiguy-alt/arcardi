/* =============================================================================
   verify-bains.mjs — LES BAINS MUNICIPAUX, LEURS RÈGLES (`bains.js`, 2026-12-22)
   Le plan (tout est atteignable à pied depuis la porte, rien de plein sous une activité), les trois épreuves jouées par des joueurs
   simulés (rien, parfait, humain à 0,22 s de retard, à l'envers), les habitués, les records et leur migration.
   Usage : node tools/verify-bains.mjs
   ========================================================================== */
import path from "path";
import { fileURLToPath } from "url";
import { installFakeDOM, loadFerme } from "./lib-canvas.mjs";
const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
installFakeDOM();
const { bains: B, fermeConstants: C } = await loadFerme(ROOT, ["bains", "fermeConstants"]);
let fail = 0, nOk = 0; const ok = (c, l, d) => { console.log((c ? "  OK   " : "  FAIL ") + l + (d ? "  —  " + d : "")); c ? nOk++ : fail++; };

console.log("\n=== le plan ===\n");
{ // le corps entier (les points de `C.bodyPoints`), au quart de case, depuis l'entrée
  const pas = 0.25, libre = (fx, fy) => C.bodyPoints(fx - C.footX(0), fy - C.footY(0)).every(([x, y]) => !B.plein(x, y));
  const cle = (i, j) => j * 1000 + i, vu = new Set(), file = [[Math.round(B.ENTREE.x / pas), Math.round(B.ENTREE.y / pas)]]; vu.add(cle(...file[0]));
  ok(libre(file[0][0] * pas, file[0][1] * pas), "on entre debout, pas dans un mur");
  while (file.length) { const [i, j] = file.pop(); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = cle(i + a, j + b); if (vu.has(k) || !libre((i + a) * pas, (j + b) * pas)) continue; vu.add(k); file.push([i + a, j + b]); } }
  const pts = [...vu].map((k) => [(k % 1000) * pas, Math.floor(k / 1000) * pas]), un = (f) => pts.some(([x, y]) => f(x, y));
  for (let k = 0; k < B.LIGNES; k++) ok(un((x, y) => B.plotPres(x, y) === k), `le plot ${k + 1} s'atteint à pied`);
  for (const p of B.PLONGEOIRS) ok(un((x, y) => B.plongeoirPres(x, y) === p), `le plongeoir à ${p.z} de haut s'atteint`);
  ok(un(B.toboPres), "les marches du toboggan"); ok(un(B.cabinePres), "la cabine"); ok(un(B.caissePres), "la caisse"); ok(un(B.sortiePres), "la sortie");
  B.SIEGES.forEach((s, i) => { if (s.t !== "podium" && s.t !== "pierre" && !un((x, y) => B.siegePres(x, y) === i)) ok(false, `la place assise ${i} (${s.t}) s'atteint`); }); ok(B.SIEGES.findIndex((s) => s.t === "podium") === 15, "les quinze places de toujours gardent leur numéro (il voyage)");
  for (const s of ["nef", "sauna", "hammam", "thermes", "hall", "lagon"]) ok(un((x, y) => B.salleA(x, y) === s), `la salle « ${s} »`);
  for (const e of ["bassin", "fosse", "froid", "jacuzzi", "lagon"]) ok(un((x, y) => (B.eauA(x, y) || {}).id === e), `l'eau « ${e} »`);
  ok(pts.every(([x, y]) => x > 0 && x < B.W && y > 4 && y < B.H), "personne ne sort du bâtiment par un mur", `${pts.length} points`);
}

console.log("\n=== ce que les habitants en ont fait (2026-12-24) ===\n");
{ const vide = B.variante(null); ok(vide === B.TOUT && B.variante({ ouverte: false, fermes: ["tour"] }) === B.TOUT, "sans dossier, la piscine d'origine");
  const pas = 0.25, cle = (i, j) => j * 1000 + i, V0 = (o) => ({ ...B.TOUT, ...o });
  // toute variante : d'où l'on entre, tout ce qui est ouvert s'atteint, tout ce qui est en travaux ne s'atteint pas
  const tour = (V, nom, ouvert, ferme) => {
    const libre = (fx, fy) => C.bodyPoints(fx - C.footX(0), fy - C.footY(0)).every(([x, y]) => !B.plein(x, y, V)), vu = new Set(), file = [[Math.round(B.ENTREE.x / pas), Math.round(B.ENTREE.y / pas)]]; vu.add(cle(...file[0])); const debout = libre(file[0][0] * pas, file[0][1] * pas);
    while (file.length) { const [i, j] = file.pop(); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = cle(i + a, j + b); if (vu.has(k) || !libre((i + a) * pas, (j + b) * pas)) continue; vu.add(k); file.push([i + a, j + b]); } }
    const pts = [...vu].map((k) => [(k % 1000) * pas, Math.floor(k / 1000) * pas]), un = (f) => pts.some(([x, y]) => f(x, y)), manque = ouvert.filter(([, f]) => !un(f)).map((q) => q[0]), passe = ferme.filter(([, f]) => un(f)).map((q) => q[0]);
    ok(debout && !manque.length && !passe.length, nom, [manque.length ? "ne s'atteint pas : " + manque.join(", ") : "", passe.length ? "s'atteint : " + passe.join(", ") : ""].filter(Boolean).join(" ; ") || `${pts.length} points`); return un; };
  const Q = (V) => ({ thermes: ["les thermes", (x, y) => ["thermes", "sauna", "hammam"].includes(B.salleA(x, y))], tour: ["un plongeoir", (x, y) => !!B.plongeoirPres(x, y, V)], tobo: ["le toboggan", (x, y) => B.toboPres(x, y, V)], podium: ["le podium", (x, y) => B.podiumPres(x, y, V)], pierres: ["les pierres", (x, y) => { const i = B.siegePres(x, y, null, V); return i >= 0 && B.SIEGES[i].t === "pierre"; }], seau: ["dessous le seau", B.sousLeSeau], fosse: ["la fosse", (x, y) => (B.eauA(x, y) || {}).id === "fosse"], lagon: ["le lagon", (x, y) => (B.eauA(x, y) || {}).id === "lagon"], bassin: ["le bassin", (x, y) => (B.eauA(x, y) || {}).id === "bassin"], sortie: ["la sortie", B.sortiePres], cabine: ["la cabine", B.cabinePres], plots: ["les plots", (x, y) => B.plotPres(x, y) === 5], travaux: ["une barrière à lire", (x, y) => B.travauxPres(x, y, V)] });
  const base = ["bassin", "fosse", "lagon", "sortie", "cabine", "plots", "seau"], test = (o, nom, plus, moins) => { const V = V0(o), q = Q(V); return tour(V, nom, [...base, ...plus].map((k) => q[k]), moins.map((k) => q[k])); };
  test({ thermes: true, tour: true, tobo: true }, "l'ouverture rapide : les bassins, et rien de ce qui est bâché", ["travaux"], ["thermes", "tour", "tobo", "podium", "pierres"]);
  test({}, "l'ouverture normale : tout, sans équipement", ["thermes", "tour", "tobo"], ["podium", "pierres", "travaux"]);
  test({ equip: "sport" }, "le grand chantier du sport : le podium", ["thermes", "tour", "tobo", "podium"], ["pierres"]); test({ equip: "famille" }, "celui des familles : le seau n'enferme personne", ["thermes", "tour", "tobo"], ["podium", "pierres"]); test({ equip: "thermes" }, "celui des thermes : les pierres, et le bain froid reste libre", ["thermes", "tour", "tobo", "pierres"], ["podium"]);
  { let p = 0, mal = 0; for (let s = 0; s < 96; s += 0.05) { const q = B.seauA(s), av = B.seauA(s - 0.05); if (q.im < 0 || q.im > 6 || q.verse < 0 || q.verse > 1) mal++; if (q.verse > 0 && !(av.verse > 0)) p++; if (Math.abs(q.im - av.im) > 2) mal++; } ok(p === 2 && !mal && (B.eauA(B.SEAU.x, B.SEAU.y) || {}).id === "lagon", "le seau se vide une fois toutes les 48 s, dans l'eau, sans saut d'image", `${p} fois en 96 s`); }
  for (const v of ["sport", "famille", "thermes"]) { const L = B.habituesA(720, V0({ vocation: v })), n = new Set(L.map((h) => h.id)); let bien = n.size === L.length && L.length === B.HABITUES.length + 2; const s = L.filter((h) => h.siege != null).map((h) => h.siege); bien = bien && new Set(s).size === s.length; const g = L.filter((h) => h.act === "nage").map((h) => h.ligne); bien = bien && new Set(g).size === g.length;
    for (const h of L) for (let t = 0; t < 900; t += 1.7) { const p = B.habitueA(h, t); if (p.siege == null && (p.nage || p.eau || p.bouee) && !B.eauA(p.x, p.y)) bien = false; } ok(bien, `« ${v} » amène deux personnes de plus, chacune à sa place`); }
  const nb = (o) => B.habituesA(720, V0(o)).length; ok(nb({ prix: 0 }) > nb({ prix: 2 }) && nb({ prix: 2 }) > nb({ prix: 5 }), "plus c'est cher, moins il y a de monde", [0, 2, 5].map((prix) => nb({ prix })).join(" · ")); ok(!B.habituesA(720, V0({ thermes: true, vocation: "thermes" })).some((h) => h.siege != null && B.salleA(B.SIEGES[h.siege].x, B.SIEGES[h.siege].y) !== "nef" && B.SIEGES[h.siege].x < 16), "personne au sauna sous la bâche");
}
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
{ for (const p of B.PLONGEOIRS) { const saute = (lache) => { const s = B.departPlongeon(p); for (let i = 0; i < 6000 && !s.fin; i++) B.pasPlongeon(s, 1 / 120, s.t < lache); return s; }; let best = null, eau = true; for (let l = 0; l < 2.2; l += 0.01) { const s = saute(l); if (!best || s.note.total > best.note.total) best = s; eau = eau && (B.eauA(p.x, s.y) || {}).id === "fosse"; }
    const droit = saute(0); ok(eau, `de ${p.z} : on tombe toujours dans la fosse`); ok(best.note.total > droit.note.total + 0.8, `de ${p.z} : une figure bien fermée vaut mieux que tomber droit`, `${best.note.total} contre ${droit.note.total}, ${best.note.demi} demi-tours`); ok(best.note.total <= 10 && droit.note.total >= 0 && droit.note.juges.length === 3, `de ${p.z} : trois juges, entre 0 et 10`); }
  const haut = B.PLONGEOIRS.reduce((a, b) => (b.z > a.z ? b : a)); const s = B.departPlongeon(haut); s.a = 0.75; s.fin = 1; ok(B.notePlongeon(s).plat, "à plat, on le sait"); }

console.log("\n=== le toboggan ===\n");
{ const glisse = (f) => { const q = B.departTube(), h = []; for (let i = 0; i < 60 * 60 && !q.fin; i++) { h.push(q.a - B.filet(q.s, q.v)); B.pasTube(q, 1 / 60, f(h, i)); if (Math.abs(q.a) > 1.75) h.trop = true; } return { t: q.fin, trop: !!h.trop }; }, vers = (e) => (Math.abs(e) < 0.08 ? 0 : -Math.sign(e));
  const rien = glisse(() => 0), parfait = glisse((h) => vers(h[h.length - 1])), humain = glisse((h) => vers(h[Math.max(0, h.length - 14)])), envers = glisse((h) => -vers(h[h.length - 1]));
  ok(parfait.t <= humain.t && humain.t < rien.t * 0.8 && rien.t < envers.t, "parfait < humain (0,22 s de retard) < rien < à l'envers", [parfait, humain, rien, envers].map((q) => q.t.toFixed(2)).join(" · "));
  ok(![rien, parfait, humain, envers].some((q) => q.trop), "personne ne passe par le plafond du tube"); ok([parfait, humain, rien, envers].every((q) => B.plausible("tube", q.t)), "l'hôte accepte ces quatre temps"); }

console.log("\n=== les habitués ===\n");
{ let dedans = true, eau = true, saut = 0; for (const h of B.HABITUES) { let av = null; for (let s = 0; s < 4000; s += 0.25) { const p = B.habitueA(h, s); if (av && Math.hypot(p.x - av.x, p.y - av.y) > 0.6) saut++; av = p; if (p.siege != null) continue; const w = B.eauA(p.x, p.y); if (p.nage || p.eau || p.bouee) eau = eau && !!w; else dedans = dedans && !w && !B.plein(p.x, p.y); } }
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
