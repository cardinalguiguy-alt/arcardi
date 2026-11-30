/* =============================================================================
   verify-services.mjs — LES SERVICES, LOT 1 (2026-11-22, `components/ferme/services.js`, `docs/PROJETS.md` §15).
   Le fil entier joué par DEUX fermiers, comme l'hôte le jouerait (`resolve`), et ce que le jeu en lit (`offerOf`, `awaits`, `objective`) :
   1. L'ORDRE : seule Mireille propose au début ; Fernand après l'affiche, Toinou après la borne ; rien d'autre tant qu'une mission court.
   2. L'AFFICHE : deux lieux, dans l'ordre qu'on veut, un par joueur s'il le faut ; pas ailleurs ; l'affiche reste au mur ; retour chez
      Mireille, paie, contact Fernand.
   3. LA BORNE : les coups de pelle ont un rythme (pas de pelle à la milliseconde) ; à deux, la borne sort deux fois plus vite ; elle
      reste dégagée ; retour chez Fernand, paie, contact Toinou.
   4. LA SOUPE : on donne ce qu'on a (un poisson chacun, si besoin) ; jamais plus qu'il n'en faut ; les plus communs d'abord ; fin du fil.
   5. LA ROBUSTESSE : un état abîmé se répare ; un geste hors de propos ne change rien ; abandonner rend la mission.
   6. LE LOT 2 (2026-11-22) : chaque mission donne un CADEAU (dans le sac de qui rend compte) et un peu d'or ; les lampions seulement le
      soir ; des lieux marqués, un geste chacun, une trace qui reste (`marks`) ; un lieu d'une autre mission ne compte pas ; fin du fil.
   Usage : node tools/verify-services.mjs        FALSIFY=desordre (Toinou d'emblée) | pelle (pas de rythme)
   ========================================================================== */
import path from "path";
import { fileURLToPath } from "url";
import { loadFerme } from "./lib-canvas.mjs";
const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const { services: SV } = await loadFerme(ROOT, ["services"]);
const FALSIFY = process.env.FALSIFY || "";
if (FALSIFY === "desordre") SV.SERVICES.soupe.needs = null;
let fail = 0, nOk = 0;
const ok = (c, l, d) => { console.log((c ? "  OK   " : "  FAIL ") + l + (d ? "  —  " + d : "")); c ? nOk++ : fail++; };
console.log("\n=== verify-services ===\n");
const M = "pnj:mireille", F = "pnj:fernand", T = "pnj:toinou";
const st = SV.blank(), lastDig = new Map();
const invA = { fish: [3, 0, 1, 0] }, invB = { fish: [0, 2, 0, 0] };
let now = 100000;
const go = (act, by, inv) => SV.resolve(st, act, { day: 4, inv: inv || invA, by, now, lastDig: FALSIFY === "pelle" ? null : lastDig });

// 1. L'ordre
ok(SV.offerOf(st, M) === "affiche" && SV.offerOf(st, F) === null && SV.offerOf(st, T) === null, "au début, seule Mireille a un service à proposer");
ok(!go({ act: "accept", id: "soupe" }, "A").ok, "on ne prend pas la mission de Toinou avant d'avoir rencontré tout le monde");
// 2. L'affiche
ok(go({ act: "accept", id: "affiche" }, "A").ok && SV.offerOf(st, M) === null && SV.offerOf(st, F) === null, "accepter l'affiche ; plus rien d'autre ne se propose pendant ce temps");
ok(!go({ act: "post", place: "borne" }, "A").ok, "une affiche ne se colle pas n'importe où");
ok(go({ act: "post", place: "station" }, "B").ok && SV.objective(st).have === 1, "l'invité colle la première (à la gare)", JSON.stringify(SV.objective(st)));
ok(!go({ act: "post", place: "station" }, "A").ok, "pas deux fois au même endroit");
ok(go({ act: "post", place: "news" }, "A").ok && SV.awaits(st, M), "l'hôte colle la seconde (la place) : Mireille attend qu'on revienne");
ok(st.posters.news === 4 && st.posters.station === 4, "les affiches restent au mur");
const money0 = 0; const r1 = go({ act: "turnin", giver: M }, "B", invB);
ok(r1.ok && r1.pay === SV.SERVICES.affiche.pay && r1.gift === "f_tulips" && r1.contact === F && st.done.affiche, "retour chez Mireille : un peu d'or, un cadeau (des tulipes en pot), et elle parle de nous à Fernand", JSON.stringify({ pay: r1.pay, gift: r1.gift, contact: r1.contact }));
ok(invB.decor && invB.decor.f_tulips === 1, "le cadeau va dans le sac de celui qui rend compte", JSON.stringify(invB.decor));
ok(SV.offerOf(st, F) === "borne" && SV.offerOf(st, M) === null, "Fernand a maintenant un service ; Mireille n'en a plus");
// 3. La borne
go({ act: "accept", id: "borne" }, "A");
const W = SV.SERVICES.borne.steps[0].work;
let fast = 0; for (let i = 0; i < 5; i++) { if (go({ act: "dig" }, "A").ok) fast++; now += 50; }
ok(fast === 1, "les coups de pelle ont un rythme (cinq coups en un quart de seconde n'en comptent qu'un)", fast + " comptés");
// à deux : chacun à son rythme
let t2 = 0; now += 1000;
while (!st.borne && t2 < 100) { go({ act: "dig" }, "A"); go({ act: "dig" }, "B"); now += SV.DIG_GAP_MS + 5; t2++; }
ok(st.borne && t2 <= Math.ceil((W - 1) / 2) + 1, "à deux, la borne sort deux fois plus vite", t2 + " cadences pour " + W + " coups");
ok(SV.awaits(st, F) && !go({ act: "dig" }, "A").ok, "dégagée, elle le reste ; Fernand attend qu'on revienne");
const r2 = go({ act: "turnin", giver: F }, "A");
ok(r2.ok && r2.gift === "sunwheel" && r2.contact === T, "retour chez Fernand : la roue solaire, et il nous présente Toinou");
// 4. La soupe
go({ act: "accept", id: "soupe" }, "B");
const rb = go({ act: "turnin", giver: T }, "B", { fish: [0, 0, 0, 0] });
ok(!rb.ok, "sans poisson, rien à donner");
const ra = go({ act: "turnin", giver: T }, "A", invA);
ok(ra.ok && ra.done === "soupe" && invA.fish.join() === "1,0,1,0", "l'hôte donne d'un coup les deux poissons qu'il faut, les plus communs d'abord", "sac " + invA.fish.join());
ok(ra.invChanged && !st.active, "la soupe est faite : fin du fil", JSON.stringify(st.done));
ok(ra.gift === "gnome" && ra.contact === M, "Toinou offre le gnome, et renvoie vers Mireille (le lot 2)");
// 6. LE LOT 2 : des lieux marqués, un geste chacun, une trace dans le monde, un cadeau
ok(SV.offerOf(st, M) === "lampions" && SV.offerOf(st, F) === null, "Mireille a une seconde demande : les lampions");
go({ act: "accept", id: "lampions" }, "A");
const early = SV.resolve(st, { act: "visit", place: "lamp1" }, { day: 5, hour: 15, by: "A" });
ok(!early.ok, "un lampion ne s'allume pas en plein jour (à partir de 18 h)");
const lit = ["lamp1", "lamp2", "lamp3"].map((pl, i) => SV.resolve(st, { act: "visit", place: pl }, { day: 5, hour: 18.5, by: i % 2 ? "B" : "A" }).ok);
ok(lit.every(Boolean) && st.marks.lamp1 === 5 && SV.awaits(st, M), "le soir, trois lampions allumés (à deux, chacun les siens) ; ils le restent ce soir-là ; Mireille attend");
const r3 = SV.resolve(st, { act: "turnin", giver: M }, { day: 5, inv: invA, by: "A" });
ok(r3.ok && r3.gift === "f_peony" && invA.decor.f_peony === 1 && r3.contact === F, "une pivoine en pot, et Fernand a une seconde demande");
go({ act: "accept", id: "jalons" }, "B");
ok(!SV.resolve(st, { act: "visit", place: "lamp1" }, { day: 5, hour: 20 }).ok, "un lieu d'une autre mission ne compte pas");
["stake1", "stake2", "stake3"].forEach((pl) => SV.resolve(st, { act: "visit", place: pl }, { day: 5, hour: 9 }));
const r4 = SV.resolve(st, { act: "turnin", giver: F }, { day: 5, inv: invB, by: "B" });
ok(r4.ok && r4.gift === "fountain" && st.marks.stake3 === 5, "trois jalons plantés (ils restent), la fontaine de cristal");
go({ act: "accept", id: "bouteille" }, "A");
SV.resolve(st, { act: "visit", place: "bottle" }, { day: 6, hour: 11 });
const r5 = SV.resolve(st, { act: "turnin", giver: T }, { day: 6, inv: invA, by: "A" });
ok(r5.ok && r5.gift === "f_daisies" && r5.contact === null && st.marks.bottle === 6, "la bouteille repêchée, les marguerites de Josette ; fin du fil");
ok(["pnj:mireille", "pnj:fernand", "pnj:toinou"].every((g) => SV.offerOf(st, g) === null), "plus aucun service à proposer");
ok(SV.ORDER.every((id) => SV.SERVICES[id].gift && SV.SERVICES[id].pay > 0 && SV.SERVICES[id].pay < 100), "chaque mission donne un cadeau, et un peu d'or seulement (moins de 100)");
// la livraison partagée : une autre partie, un poisson chacun
{
  const s2 = SV.blank(); s2.done = { affiche: 1, borne: 1 };
  SV.resolve(s2, { act: "accept", id: "soupe" }, { day: 2 });
  const i1 = { fish: [0, 1, 0] }, i2 = { fish: [5, 0, 0] };
  const x = SV.resolve(s2, { act: "turnin", giver: T }, { day: 2, inv: i1 });
  const y = SV.resolve(s2, { act: "turnin", giver: T }, { day: 2, inv: i2 });
  ok(x.ok && !x.done && y.ok && y.done === "soupe" && i2.fish[0] === 4, "à deux : un poisson chacun ; jamais plus qu'il n'en faut", "le second en garde " + i2.fish[0]);
}
// 5. La robustesse
{
  const bad = { done: null, active: { id: "inconnue" }, posters: 3 };
  const n = SV.norm(bad);
  ok(n.active === null && typeof n.done === "object" && typeof n.posters === "object", "un état abîmé se répare");
  const s3 = SV.blank(); SV.resolve(s3, { act: "accept", id: "affiche" }, { day: 1 });
  ok(!SV.resolve(s3, { act: "turnin", giver: M }, { day: 1 }).ok && !SV.resolve(s3, { act: "dig" }, { day: 1, now: 0 }).ok, "un geste hors de propos ne change rien");
  ok(SV.resolve(s3, { act: "drop", id: "affiche" }, {}).ok && SV.offerOf(s3, M) === "affiche", "abandonner rend la mission à son donneur");
}
console.log("\n" + nOk + "/" + (nOk + fail) + (fail ? "  — " + fail + " ÉCHEC(S)" : "  — tout est vert") + "\n");
process.exit(fail ? 1 : 0);
