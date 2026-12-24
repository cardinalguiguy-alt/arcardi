/* =============================================================================
   verify-piscine.mjs — LE CHANTIER DE LA PISCINE, SA PLACE DANS LA VILLE (`piscine.js`, 2026-12-22 ; le dossier signé, 2026-12-24)
   Le compte des jours à l'heure de Paris, la prairie d'avant (les règles du dossier : `verify-piscine-projet`), l'équipe (jamais dans le vide, jamais deux fois au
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

console.log("\n=== le compte des jours ===\n");
{ const O = Date.UTC(2027, 0, 1, 9), r = PI.resteA((2 * 1440 + 3 * 60 + 4) * 60000); ok(r.j === 2 && r.h === 3 && r.m === 4 && PI.resteA(-5).ms === 0, "ce qui reste : jours, heures, minutes");
  ok(PI.dodosA(O, O) === 0 && PI.dodosA(O, Date.UTC(2026, 11, 31, 22, 59)) === 1 && PI.dodosA(O, Date.UTC(2026, 11, 31, 23, 1)) === 0 && PI.dodosA(O, O + 9e9) === 0, "le compte des dodos change à minuit, heure de Paris"); }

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
{ // 2026-12-24 — pendant les travaux : on ne passe ni à travers le grand panneau ni derrière, on le lit de face, et chaque hublot s'atteint à pied
  const w0 = E.generateTownWorld(), T = E.townSeasonWorld(w0, null, true), pas = 0.25, S = PI.SITE, q = PI.PANNEAU, libre = (x, y) => C.bodyPoints(x - C.BODY_CX, y - C.BODY_FY).every(([a, b]) => E.townWalkableTile(T, Math.floor(a), Math.floor(b)));
  const vu = new Set(), file = [[Math.round((q.x + 3) / pas), Math.round((q.y + 1.6) / pas)]]; let derriere = 0, lu = false; const hub = new Set();
  while (file.length && vu.size < 60000) { const [i, j] = file.pop(), k = j * 4000 + i, x = i * pas, y = j * pas; if (vu.has(k) || x < S.x - 3 || x > S.x + S.w + 3 || y < S.y - 3 || y > S.y + S.h + 5 || !libre(x, y)) continue; vu.add(k); if (x > q.x + 0.5 && x < q.x + q.w - 0.5 && y < q.y && y > S.y + S.h) derriere++; if (PI.panneauPres(x, y)) lu = true; const h = PI.hublotPres(x, y); if (h) hub.add(h); file.push([i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1]); }
  ok(!derriere && lu && hub.size === PI.PALISSADE.filter((p) => p.t === "hublot").length, "le grand panneau : on le lit de face, jamais caché derrière ; tous les hublots s'atteignent", `${derriere} position derrière, ${hub.size} hublots`); }
{ // tant que rien n'est signé : une prairie où l'on marche, et l'écriteau qu'on atteint
  const w0 = E.generateTownWorld(), P = E.townSeasonWorld(w0, null, "pre"), S = PI.SITE, dans = (p) => PI.dansSite(p.x + 0.5, p.y + 0.5), n = (w) => { let k = 0; for (let y = S.y; y < S.y + S.h; y++) for (let x = S.x; x < S.x + S.w; x++) if (w.solid[y * w.w + x]) k++; return k; };
  ok(P !== w0 && P.prairie && n(P) < S.w * S.h * 0.12, "la prairie : presque tout s'y traverse", `${n(P)} cases pleines sur ${S.w * S.h}`);
  const T = (P.props || []).filter(dans), dessinees = new Set(["clump", "lavender", "goldBush"]); ok(T.length > 6 && T.every((p) => dessinees.has(p.kind)), "des touffes qui ont une image (`grassTuft` se peignait en bloc sombre)", `${T.length} touffes`);
  const pas = 0.5, libre = (x, y) => C.bodyPoints(x - C.BODY_CX, y - C.BODY_FY).every(([a, b]) => E.townWalkableTile(P, Math.floor(a), Math.floor(b))), vu = new Set(), file = [[Math.round((S.x + S.w / 2) / pas), Math.round((S.y + S.h + 3) / pas)]]; let ecr = false, coeur = false; while (file.length && vu.size < 40000) { const [i, j] = file.pop(), k = j * 4000 + i; if (vu.has(k)) continue; const x = i * pas, y = j * pas; if (!libre(x, y) || Math.abs(x - 205) > 26 || Math.abs(y - 28) > 16) continue; vu.add(k); if (PI.ecriteauPres(x, y)) ecr = true; if (Math.hypot(x - (S.x + S.w / 2), y - (S.y + S.h / 2)) < 1) coeur = true; file.push([i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1]); }
  ok(ecr && coeur, "de la rue, on atteint l'écriteau et le milieu de la prairie"); }
for (const pal of ["corail", "minuit"]) for (const e of ["4", "5", "6"]) for (const t of e === "4" ? ["day"] : ["day", "glow"]) for (let z = 1; z <= 5; z++) if (!fs.existsSync(path.join(ROOT, `public/town/piscine-${e}-${pal}-${t}-z${z}.png`))) ok(false, `image piscine-${e}-${pal}-${t}-z${z}`);
{ const D = path.join(ROOT, "public/town/bains"), noms = fs.readdirSync(D).filter((f) => f.endsWith(".png")), manque = ["corail", "minuit"].flatMap((p) => noms.filter((f) => !/^[ets]_/.test(f) && !fs.existsSync(path.join(D, p, f))).map((f) => p + "/" + f)); ok(!manque.length && noms.length > 300, "la grande salle a les mêmes images dans les trois couleurs (l'étage, la terrasse et la serre n'en ont qu'une)", manque.length ? manque.slice(0, 3).join(", ") : `${noms.length} par couleur`); }
for (const nom of ["1", "2", "3", "4", "5", "6"]) for (const t of ["day", "wet", "snowl", "snowh"]) for (let z = 1; z <= 5; z++) if (!fs.existsSync(path.join(ROOT, `public/town/piscine-${nom}-${t}-z${z}.png`))) ok(false, `image piscine-${nom}-${t}-z${z}`); ok(true, "les images de chaque étape, par temps et par cran");
console.log(`\n${fail ? fail + " CONTRÔLE(S) EN ÉCHEC" : "TOUT EST VERT"} — ${nOk} contrôles\n`); process.exit(fail ? 1 : 0);
