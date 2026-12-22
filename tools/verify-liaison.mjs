/* =============================================================================
   verify-liaison.mjs — LE DÉLAI ENTRE JOUEURS, LE MEILLEUR HÔTE, LES NOUVELLES GROUPÉES (`liaison.js`, 2026-12-22)
   Des signaux échangés entre trois joueurs aux horloges DÉCALÉES sur un réseau aux distances connues : le délai trouvé doit être le vrai ;
   le lot garde l'ordre, ne perd rien, laisse passer l'urgent, et tient la cadence. Usage : node tools/verify-liaison.mjs
   ========================================================================== */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { installFakeDOM, loadFerme } from "./lib-canvas.mjs";
const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
installFakeDOM();
const { liaison: L } = await loadFerme(ROOT, ["liaison"]);
let fail = 0, nOk = 0;
const ok = (c, l, d) => { console.log((c ? "  OK   " : "  FAIL ") + l + (d ? "  —  " + d : "")); c ? nOk++ : fail++; };
console.log("\n=== verify-liaison ===\n");
// Paris, Sydney, Melbourne : l'aller simple de chaque paire, et des horloges qui n'ont rien en commun
const J = ["paris", "sydney", "melbourne"], ALLER = { "paris-sydney": 140, "melbourne-paris": 145, "melbourne-sydney": 12 }, HORLOGE = { paris: 5000, sydney: 91000000, melbourne: 123 };
const aller = (a, b) => ALLER[[a, b].sort().join("-")];
const liens = Object.fromEntries(J.map((id) => [id, L.makeLiaison(id)]));
const file = []; let envois = 0;
for (let t = 0; t < 130000; t += 5) {
  J.forEach((id, k) => { if (t % 20000 === k * 3000) { const p = { id, h: id === "paris" ? 1 : 0, ...L.pingPayload(liens[id], t + HORLOGE[id]) }; envois++; for (const q of J) if (q !== id) file.push([t + aller(id, q) + (t % 7), q, p]); } });
  for (let i = file.length - 1; i >= 0; i--) if (file[i][0] <= t) { const [, q, p] = file.splice(i, 1)[0]; L.onPing(liens[q], JSON.parse(JSON.stringify(p)), t + HORLOGE[q]); }
}
for (const a of J) for (const b of J) if (a < b) { const d = L.delai(liens[a], b), v = 2 * aller(a, b); ok(d != null && Math.abs(d - v) <= 20, `${a} ↔ ${b} : l'aller-retour trouvé est le vrai, horloges décalées`, `${d} ms pour ${v}`); }
ok(envois <= 21, "aucun message de plus : un signal toutes les 20 s par joueur, comme avant", `${envois} en 130 s à trois`);
ok(L.qualite(80) === "bonne" && L.qualite(200) === "correcte" && L.qualite(300) === "lente" && L.qualite(null) === null, "les trois mots de la liaison");
ok(J.every((id) => id === "paris" || liens[id].hote === "paris"), "chacun sait qui est l'hôte");
for (const id of J) { const b = L.meilleurHote(liens[id], "paris", J); ok(b && b.id === "sydney", `vu de ${id} : l'hôte serait mieux en Australie`, b ? `${b.avant} → ${b.apres} ms` : "aucun conseil"); }
ok(L.meilleurHote(liens.sydney, "sydney", J) === null, "l'hôte déjà bien placé : aucun conseil");
ok(L.meilleurHote(liens.paris, "paris", ["paris", "sydney"]) === null, "à deux : aucun conseil (l'attente change de camp, pas de longueur)");
L.oublie(liens.paris, "melbourne"); ok(L.delai(liens.paris, "melbourne") === null && L.meilleurHote(liens.paris, "paris", J) !== undefined, "un joueur parti est oublié");
{ // le lot : trente secondes d'un hôte bavard (7 nouvelles d'habitants par seconde, une action toutes les 2 s)
  let now = 0; const min = [], partis = [], recus = [], dits = []; let sd = 7; const R = () => ((sd = (Math.imul(sd, 1103515245) + 12345) & 0x7fffffff) / 0x7fffffff);
  const emet = (p) => partis.push([now, p]), lot = L.makeLot(emet, (fn, ms) => min.push([now + ms, fn]));
  const envoie = (p) => { dits.push(p.k0 ?? p); const q = lot.passe(p); if (q) emet(q); };
  let n = 0; const attenteMax = []; const nes = new Map();
  for (; now < 30000; now += 10) {
    for (let i = min.length - 1; i >= 0; i--) if (min[i][0] <= now) min.splice(i, 1)[0][1]();
    if (R() < 0.07) { const p = R() < 0.5 ? { residentPaths: [{ rid: n }] } : { residentStops: [{ rid: n }] }; nes.set(p, now); n++; envoie(p); }
    if (now % 2000 === 500) { const p = { tiles: [n], hostNow: now }; nes.set(p, now); n++; envoie(p); }
  }
  lot.vide(); for (const [t, p] of partis) L.applyLot(p, (q) => { recus.push(q); attenteMax.push([t - nes.get(q), !!q.tiles]); });
  ok(recus.length === dits.length && recus.every((q, i) => q === dits[i]), "le lot : tout arrive, dans l'ordre où c'est parti", `${recus.length} nouvelles`);
  ok(partis.length <= 30 * 3.6 && partis.length < dits.length * 0.6, "le lot : bien moins de messages", `${(dits.length / 30).toFixed(1)} → ${(partis.length / 30).toFixed(1)} par seconde`);
  ok(attenteMax.filter((a) => a[1]).every((a) => a[0] === 0), "le lot : une action ne patiente jamais"); ok(attenteMax.every((a) => a[0] <= L.LOT_MS + 10), "le lot : une nouvelle d'habitant patiente un tiers de seconde au plus", `${Math.max(...attenteMax.map((a) => a[0]))} ms`);
  let vus = 0, err = 0; L.applyLot({ lot: [{ a: 1 }, { boum: 1 }, { a: 2 }] }, (q) => { if (q.boum) throw new Error("x"); vus++; }, () => err++); ok(vus === 2 && err === 1, "une nouvelle qui échoue n'emporte pas les suivantes");
  ok(!L.peutAttendre({ tiles: [], residentPaths: [] }) && !L.peutAttendre({}) && !L.peutAttendre({ wolves: [] }), "ni une action, ni un loup n'attendent"); }
{ const src = fs.readFileSync(path.join(ROOT, "components/ferme/FermeGame.js"), "utf8");
  ok(/LI\.applyLot\(payload, applyDeltas/.test(src) && /lot\.passe\(msg\.payload\)/.test(src) && /LI\.onPing\(/.test(src), "branché : l'envoi, l'arrivée et le signal de présence"); }
console.log(`\n${nOk}/${nOk + fail} contrôles` + (fail ? "  — ÉCHEC" : "")); process.exit(fail ? 1 : 0);
