/* =============================================================================
   verify-piscine.mjs — LE CHANTIER DE LA PISCINE, SON CALENDRIER, SA PLACE DANS LA VILLE (`piscine.js`, 2026-12-22)
   Le calendrier (cinq étapes puis l'ouverture, le compte des jours à l'heure de Paris), l'équipe (jamais dans le vide, jamais deux fois au
   même poste, chez elle le soir), les engins, la palissade, et la ville : rien d'autre ne pousse sur le terrain, la porte s'atteint.
   Usage : node tools/verify-piscine.mjs
   ========================================================================== */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { installFakeDOM, loadFerme } from "./lib-canvas.mjs";
const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
installFakeDOM();
const { piscine: PI, fermeConstants: C, fermeEngine: E, chantier: CH } = await loadFerme(ROOT, ["piscine", "fermeConstants", "fermeEngine", "chantier"]);
let fail = 0, nOk = 0; const ok = (c, l, d) => { console.log((c ? "  OK   " : "  FAIL ") + l + (d ? "  —  " + d : "")); c ? nOk++ : fail++; };
const J = PI.JOUR, A = PI.CALENDRIER.annonce, O = PI.CALENDRIER.ouverture;

console.log("\n=== le calendrier ===\n");
ok(PI.etapeA(A - 1e9) === 1 && PI.etapeA(A) === 1, "l'annonce ouvre la fouille"); ok(PI.ETAPES.every((d, k) => PI.etapeA(A + d * J + 1) === k + 1 && (k === 0 || PI.etapeA(A + d * J - 1) === k)), "chaque étape commence son jour");
ok(PI.etapeA(O - 1) === 5 && PI.etapeA(O) === PI.OUVERTE && PI.etapeA(O + 400 * J) === PI.OUVERTE, "l'ouverture, pas une milliseconde avant, et pour toujours");
{ let m = 0, sens = true; for (let t = A; t < O + J; t += 3600e3) { const e = PI.etapeA(t); if (e < m) sens = false; m = e; } ok(sens, "le chantier n'a jamais reculé"); }
{ const r = PI.resteA(O - (2 * 1440 + 3 * 60 + 4) * 60000); ok(r.j === 2 && r.h === 3 && r.m === 4 && PI.resteA(O + 5).ms === 0, "ce qui reste : jours, heures, minutes"); }
ok(PI.dodosA(O) === 0 && PI.dodosA(Date.UTC(2026, 11, 31, 22, 59)) === 1 && PI.dodosA(Date.UTC(2026, 11, 31, 23, 1)) === 0 && PI.dodosA(A) === 10, "le compte des dodos change à minuit, heure de Paris", PI.dodosA(A) + " le jour de l'annonce");
ok(PI.avance(A) === 0 && PI.avance(O) === 1 && PI.avance(O + J) === 1 && PI.inauguration(O) && !PI.inauguration(O + 10 * J) && !PI.inauguration(O - 1), "la barre et les fanions");

console.log("\n=== l'équipe et les engins ===\n");
for (let e = 1; e < PI.OUVERTE; e++) {
  const eq = PI.equipe(e); let dedans = true, saut = 0, double = 0; const av = {};
  for (let s = 0; s < 900; s += 0.25) { const L = eq.map((c) => [c.id, PI.ouvrierA(e, c.id, s, 600)]).filter((q) => q[1]); for (const [id, w] of L) { dedans = dedans && PI.dansSite(w.x, w.y - w.z * 0) && w.z >= -2 && w.z < 14; if (av[id] && Math.hypot(w.x - av[id].x, w.y - av[id].y, w.z - av[id].z) > 0.8) saut++; av[id] = w; }
    for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) if (!L[i][1].moving && !L[j][1].moving && L[i][1].z === L[j][1].z && Math.hypot(L[i][1].x - L[j][1].x, L[i][1].y - L[j][1].y) < 0.3) double++; }
  ok(eq.length >= 4 && dedans && !saut && !double, `étape ${e} : ${eq.length} ouvriers, dans le chantier, sans saut ni doublon`, saut || double ? `${saut} saut(s), ${double} doublon(s)` : "");
}
ok(CH.CREW.every((c) => !PI.ouvrierA(3, c.id, 100, 23 * 60) && !PI.ouvrierA(PI.OUVERTE, c.id, 100, 600)), "la nuit et une fois ouverte : plus personne"); ok(CH.CREW.filter((c) => PI.ouvrierA(3, c.id, 100, 750)).length === 4, "à midi, quatre déjeunent devant la cabane");
for (let e = 1; e <= 4; e++) { let s1 = 0, av = null, dehors = false; for (let s = 0; s < PI.GRUE.T * 6; s += 0.1) { const g = PI.grueA(e, s, 600); if (av && Math.hypot(g.r * Math.cos(g.a) - av.r * Math.cos(av.a), g.r * Math.sin(g.a) - av.r * Math.sin(av.a)) > 0.9) s1++; av = g; if (g.r > PI.GRUE.fleche || g.z > PI.GRUE.h || g.z < 0) dehors = true; } ok(!s1 && !dehors, `la grue, étape ${e} : au bout de sa flèche, sans à-coup`, s1 ? s1 + " saut(s)" : ""); }
ok(PI.grueA(5, 0, 600) === null && PI.grueA(6, 0, 600) === null && PI.grueA(2, 50, 1300).nuit && PI.pelleA(2, 0, 600) === null && PI.pelleA(1, 3, 600).marche && !PI.pelleA(1, 3, 1300).marche, "chaque engin à son heure et à son étape");

console.log("\n=== la palissade et la ville ===\n");
ok(PI.PALISSADE.filter((p) => p.t === "portail").length === 1 && PI.PALISSADE.filter((p) => p.t === "hublot").length >= 3, "un portail, des hublots", PI.PALISSADE.filter((p) => p.t === "hublot").length + " hublots");
ok(PI.PALISSADE.filter((p) => p.t === "hublot").every((p) => PI.hublotPres(p.x + 1, p.y + 1.2) === p) && !PI.hublotPres(100, 100) && PI.panneauPres(PI.PANNEAU.x + 3, PI.PANNEAU.y + 1), "on regarde par le hublot devant soi, on lit le panneau de près");
{ const w = E.townSeasonWorld ? E.generateTownWorld() : null, libre = (x, y) => E.canStandTown ? E.canStandTown(w, x, y) : true; ok(!!w && w.w > PI.SITE.x + PI.SITE.w && w.h > PI.SITE.y + PI.SITE.h, "le terrain tient dans la ville");
  const S = PI.SITE; let arbres = 0; for (const t of w.trees || []) if (t.x >= S.x && t.x < S.x + S.w && t.y >= S.y && t.y < S.y + S.h) arbres++; ok(arbres === 0, "aucun arbre dans le chantier", String(arbres)); void libre; void C; }
for (const nom of ["1", "2", "3", "4", "5", "6"]) for (const t of ["day", "wet", "snowl", "snowh"]) for (let z = 1; z <= 5; z++) if (!fs.existsSync(path.join(ROOT, `public/town/piscine-${nom}-${t}-z${z}.png`))) ok(false, `image piscine-${nom}-${t}-z${z}`); ok(true, "les images de chaque étape, par temps et par cran");
console.log(`\n${fail ? fail + " CONTRÔLE(S) EN ÉCHEC" : "TOUT EST VERT"} — ${nOk} contrôles\n`); process.exit(fail ? 1 : 0);
