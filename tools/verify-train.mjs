/* verify-train.mjs — LE VOYAGE EN TRAIN (2026-12-24) : la marche, le pays traversé, le voyage à plusieurs. Usage : node tools/verify-train.mjs */
import path from "path"; import { fileURLToPath } from "url"; import { installFakeDOM, loadFerme } from "./lib-canvas.mjs";
const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), ".."); installFakeDOM();
const { train: R, trainArt: A, trainPays: Y } = await loadFerme(ROOT, ["train", "trainArt", "trainPays"]); const T = R.TRAIN;
let n = 0, ko = 0; const ok = (c, l, d) => { n++; if (!c) ko++; console.log((c ? "  OK   " : "  FAIL ") + l + (d != null ? "  —  " + d : "")); };
const pasT = 1 / 240, M = []; for (let t = 0; t <= R.DUREE + 1; t += pasT) M.push([t, R.marche(t)]);

console.log("\n=== la marche ===");
ok(R.marche(0).d === 0 && R.marche(T.QUAI).d === 0, "à quai, rien ne bouge avant le coup de sifflet", T.QUAI + " s");
ok(Math.abs(R.marche(R.DUREE).d - R.LONG) < 1e-6 && R.marche(R.DUREE).v < 1e-9, "arrivé au quai, et arrêté", R.LONG.toFixed(0) + " unités");
let recul = 0, saut = 0, ecart = 0, vmax = 0; for (let i = 1; i < M.length; i++) { const d = M[i][1].d - M[i - 1][1].d; if (d < -1e-9) recul++; const v = d / pasT / T.V; vmax = Math.max(vmax, v); saut = Math.max(saut, Math.abs(M[i][1].v - M[i - 1][1].v)); ecart = Math.max(ecart, Math.abs(v - (M[i][1].v + M[i - 1][1].v) / 2)); }
ok(recul === 0, "le train ne recule jamais"); ok(saut < 0.01, "aucune secousse de vitesse", "saut max " + saut.toFixed(4) + " par 1/240 s");
ok(ecart < 0.002, "la vitesse annoncée est la pente de la distance (les roues ne patinent pas)", ecart.toExponential(1)); ok(vmax < 1.001, "jamais plus vite que la croisière");
ok(M.every(([t, m]) => (t < T.QUAI + T.ACC / 2 ? m.a >= 0 : true) && (t > T.QUAI + T.ROULE - T.FREIN + 0.01 ? m.a <= 0 : true)), "l'élan pousse au départ et retient à l'arrivée");
ok(R.DUREE > 9 && R.DUREE < 13, "la scène entière tient en une douzaine de secondes", R.DUREE.toFixed(2) + " s");

console.log("\n=== le pays, dans les deux sens ===");
let pire = 0; for (let t = 0; t <= R.DUREE; t += 0.05) pire = Math.max(pire, Math.abs(R.lieu(t, 1) + R.lieu(t, -1) - R.LONG)); ok(pire < 1e-6, "le retour repasse par les mêmes lieux");
ok(R.lieu(0, 1) === 0 && R.lieu(0, -1) === R.LONG && Math.abs(R.lieu(R.DUREE, -1)) < 1e-6, "la ferme à 0, la ville au bout");
const vu = {}; for (const k of Object.keys(R.PAYS)) { let s = 0; for (let t = 0; t <= R.DUREE; t += 0.02) if (R.force(k, R.lieu(t, 1)) > 0.5) s += 0.02; vu[k] = s; }
ok(Object.values(vu).every((s) => s > 0.9), "chaque pays se voit au moins une seconde", Object.entries(vu).map(([k, s]) => k + " " + s.toFixed(1)).join(" · "));
const P = Object.values(R.PAYS); ok(P.every((p, i) => p[0] < p[1] && (i === 0 || p[0] >= P[i - 1][1])), "les pays se suivent sans se chevaucher");
ok(R.PAYS.ferme[0] < -600 && R.PAYS.ville[1] > R.LONG + 400, "du pays au-delà des deux quais (un écran large ne voit pas le bord)");

console.log("\n=== à plusieurs ===");
ok(R.embarque(1, []) === 0 && R.embarque(1, [null]) === 0, "seul, on part du quai");
ok(R.embarque(1, [{ sens: 1, age: 1.5 }]) === 1.5, "un ami vient de partir : je monte dans son train");
ok(R.embarque(1, [{ sens: -1, age: 1.5 }]) === 0, "un train dans l'autre sens ne m'emmène pas");
ok(R.embarque(1, [{ sens: 1, age: T.REJOINT + 0.1 }]) === 0, "trop tard pour celui-là : je prends le suivant");
ok(T.REJOINT < R.DUREE / 2, "qui rejoint voit encore plus de la moitié du voyage");
const r = R.lire(JSON.parse(JSON.stringify(R.pub(-1, 3.217)))); ok(r.sens === -1 && Math.abs(r.age - 3.217) < 1e-9, "le paquet se relit", JSON.stringify(R.pub(-1, 3.217)));
ok([null, 3, [], [1], [1, "x"], [1, -5], [1, 1e9]].every((x) => R.lire(x) === null), "un paquet abîmé est ignoré");
ok(R.places(["c", "a", "b"]).join() === "a,b,c" && R.places(["b", "a"]).join() === R.places(["a", "b"]).join() && R.places(["d", "a", "b", "c"]).length === T.PLACES, "les mêmes places chez tous");
/* 2026-12-24 — le deuxième aller d'une même partie perdait sa locomotive : la poule, constante de module, était repeinte sur place et son canevas
   vidé à la descente. Deux cuissons de suite ne doivent partager AUCUNE image, et rendre les mêmes pixels. */
console.log("\n=== deux voyages de suite ===");
{ const images = (x, l = []) => { if (!x || typeof x !== "object") return l; if (x.d && x.w) l.push(x); else for (const k in x) images(x[k], l); return l; }, cuit = (amb, sens) => { const g = A.cuireTrain(amb, Y.lumiere(amb), sens); for (;;) { const r = g.next(); if (r.done) return images(r.value); } };
  let partage = 0, differe = 0, vues = 0; for (const saison of ["spring", "summer", "autumn", "winter"]) for (const sens of [1, -1]) { const amb = { saison, heure: 20.4, lever: 7, coucher: 20, sky: [0.75, 0.6, 0.55], sombre: 0, pluie: 0, neige: 0, sol: saison === "winter" ? 1 : 0, vent: 0.2 }, un = cuit(amb, sens), avant = un.map((b) => Buffer.from(b.d)), deux = cuit(amb, sens), d1 = new Set(un.map((b) => b.d)); vues += un.length;
    deux.forEach((b, i) => { if (d1.has(b.d)) partage++; if (!avant[i] || Buffer.compare(avant[i], Buffer.from(b.d))) differe++; }); }
  ok(partage === 0, "aucune image du train ne passe d'un voyage au suivant", vues + " images"); ok(differe === 0, "le deuxième voyage a les mêmes couleurs que le premier"); }
console.log(`\n${n - ko}/${n} contrôles\n`); process.exit(ko ? 1 : 0);
