/* =============================================================================
   verify-regards.mjs — ON SE REGARDE (2026-11-22, `components/ferme/regards.js`).
   Ce que le banc tient (des scènes jouées image par image, 60 images par seconde) :
   1. LA DIRECTION vers l'autre : l'axe dominant, le profil à l'oblique.
   2. FACE À FACE : deux joueurs arrêtés côte à côte se tournent l'un vers l'autre — mais pas avant `IDLE_MS` (passer à côté de
      quelqu'un ne fait pas pivoter), ni en marchant, ni occupés, ni trop loin.
   3. LE GESTE N'EST JAMAIS CONTREDIT : un joueur qui se tourne exprès à l'arrêt garde sa direction jusqu'à son prochain pas.
   4. LES HABITANTS : ils suivent des yeux le joueur qui passe (même en marche), préfèrent un joueur à un autre habitant, se font face
      entre eux de près.
   5. LE CHAT : ceux qui sont arrêtés autour regardent qui vient d'écrire, même si un autre est plus près, le temps de sa phrase.
   6. LE MONDE VISIBLE : on ne regarde ni quelqu'un qu'on ne voit plus, ni quelqu'un d'une autre carte ; un regard ne fait pas de
      va-et-vient entre deux voisins presque à égale distance.
   Usage : node tools/verify-regards.mjs        FALSIFY=manuel (le geste contredit) | presse (pas d'attente)
   ========================================================================== */
import path from "path";
import { fileURLToPath } from "url";
import { loadFerme } from "./lib-canvas.mjs";
const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const { regards: RG } = await loadFerme(ROOT, ["regards"]);
const FALSIFY = process.env.FALSIFY || "";
if (FALSIFY === "presse") RG.REGARDS.IDLE_MS = 0;
let fail = 0, nOk = 0;
const ok = (c, l, d) => { console.log((c ? "  OK   " : "  FAIL ") + l + (d ? "  —  " + d : "")); c ? nOk++ : fail++; };
console.log("\n=== verify-regards ===\n");
const DIR = ["face", "dos", "gauche", "droite"];
/* Une scène : `cast` { id: { x, y, dir, moving, isPlayer, name, busy, zone } } (fonctions du temps possibles), jouée `ms` à 60 i/s. */
function play(cast, ms, onFrame) {
  const R = RG.makeRegards();
  let t = 1000;
  const look = {};
  for (let f = 0; f <= ms / 16.67; f++, t += 16.67) {
    for (const [id, c] of Object.entries(cast)) {
      const info = typeof c === "function" ? c(t - 1000) : c;
      if (!info) continue;
      R.see(id, { zone: "farm", ...info }, t);
    }
    if (onFrame) onFrame(R, t - 1000);
    for (const id of Object.keys(cast)) look[id] = R.lookDir(id, t);
  }
  return { look, R, t };
}
// 1. La direction
ok(RG.dirToward(0, 0, 2, 0) === 3 && RG.dirToward(0, 0, -2, 0) === 2 && RG.dirToward(0, 0, 0, 2) === 0 && RG.dirToward(0, 0, 0, -2) === 1, "vers l'autre : droite, gauche, face, dos");
ok(RG.dirToward(0, 0, 1, 1) === 3 && RG.dirToward(0, 0, 0.1, 0.1) === null, "à l'oblique, le profil ; confondus, rien");
// 2. Face à face
{
  const A = { x: 10, y: 10, dir: 0, moving: false, isPlayer: true, name: "Ana" }, B = { x: 11.5, y: 10, dir: 0, moving: false, isPlayer: true, name: "Bob" };
  const s = play({ A, B }, 2000);
  ok(s.look.A === 3 && s.look.B === 2, "deux joueurs arrêtés côte à côte se font face", "A " + DIR[s.look.A] + ", B " + DIR[s.look.B]);
  const early = play({ A, B }, 600);
  ok(early.look.A === null, "pas avant un instant d'arrêt (passer à côté ne fait pas pivoter)", "à 0,6 s : " + early.look.A);
  ok(play({ A: { ...A, moving: true }, B }, 2000).look.A === null, "pas en marchant");
  ok(play({ A: { ...A, busy: true }, B }, 2000).look.A === null, "pas occupé (outil, banc, monture, pose)");
  ok(play({ A, B: { ...B, x: 14 } }, 2000).look.A === null, "pas trop loin", "4 cases");
}
// 3. Le geste n'est jamais contredit
{
  const A = (t) => ({ x: 10, y: 10, dir: t < 1500 ? 0 : 1, moving: false, isPlayer: true, name: "Ana" });
  const B = { x: 11.5, y: 10, dir: 0, moving: false, isPlayer: true, name: "Bob" };
  const R = RG.makeRegards(); let t = 1000, last = null;
  for (let f = 0; f < 180; f++, t += 16.67) {
    const a = A(t - 1000);
    // FALSIFY=manuel : le registre n'apprend pas le geste (on lui cache le changement de direction) — il doit alors le contredire
    R.see("A", { zone: "farm", ...a, dir: FALSIFY === "manuel" ? 0 : a.dir }, t); R.see("B", { zone: "farm", ...B }, t);
    last = R.lookDir("A", t);
  }
  ok(last === null, "un joueur qui se tourne exprès à l'arrêt garde sa direction", "regard : " + last);
  // … jusqu'à son prochain pas : il marche, s'arrête, et le regard revient
  for (let f = 0; f < 30; f++, t += 16.67) { R.see("A", { zone: "farm", x: 10, y: 10, dir: 3, moving: true, isPlayer: true, name: "Ana" }, t); R.see("B", { zone: "farm", ...B }, t); }
  for (let f = 0; f < 120; f++, t += 16.67) { R.see("A", { zone: "farm", x: 10, y: 10, dir: 0, moving: false, isPlayer: true, name: "Ana" }, t); R.see("B", { zone: "farm", ...B }, t); last = R.lookDir("A", t); }
  ok(last === 3, "… jusqu'à son prochain pas : après, il se retourne vers son ami", "regard : " + DIR[last]);
}
// 4. Les habitants
{
  const npc = { x: 20, y: 20, dir: 0, moving: false, isPlayer: false, name: "Mireille" };
  const walker = (t) => ({ x: 17 + t / 1000 * 1.2, y: 21, dir: 3, moving: true, isPlayer: true, name: "Ana" });
  const seen = [];
  play({ npc, P: walker }, 5000, (R, t) => { if (t > 1300) seen.push(R.lookDir("npc", t + 1000)); });
  const dirs = [...new Set(seen.filter((d) => d != null))];
  ok(dirs.includes(2) && dirs.includes(3) || dirs.includes(0), "un habitant suit des yeux le joueur qui passe (il tourne avec lui)", "directions vues : " + dirs.map((d) => DIR[d]).join(", "));
  const near = play({ npc, other: { ...npc, x: 21, name: "Fernand" }, P: { x: 18, y: 20, dir: 0, moving: false, isPlayer: true, name: "Ana" } }, 2000);
  ok(near.look.npc === 2, "un habitant préfère un joueur à un autre habitant plus proche", "il regarde " + DIR[near.look.npc]);
  const pair = play({ npc, other: { ...npc, x: 21.2, name: "Fernand" } }, 2000);
  ok(pair.look.npc === 3 && pair.look.other === 2, "deux habitants arrêtés de près se font face");
  ok(play({ npc, P: { x: 25, y: 20, dir: 0, moving: true, isPlayer: true, name: "Ana" } }, 2000).look.npc === null, "un joueur loin ne se fait pas regarder");
}
// 5. Le chat
{
  const A = { x: 10, y: 10, dir: 0, moving: false, isPlayer: true, name: "Ana" };
  const B = { x: 11, y: 10, dir: 0, moving: false, isPlayer: true, name: "Bob" };
  const S = { x: 10, y: 13.5, dir: 0, moving: false, isPlayer: true, name: "Cléo" };
  const res = [];
  play({ A, B, S }, 9000, (R, t) => { if (Math.abs(t - 3000) < 9) R.spoke("Cléo", t + 1000); if (Math.abs(t - 4000) < 9 || Math.abs(t - 8800) < 9) res.push(R.lookDir("A", t + 1000)); });
  ok(res[0] === 0, "quand quelqu'un écrit au chat, on se tourne vers lui, même si un autre est plus près", "A regarde " + DIR[res[0]]);
  ok(res[1] === 3, "… le temps de sa phrase, puis on revient à son voisin", "ensuite " + DIR[res[1]]);
}
// 6. Le monde visible
{
  const A = { x: 10, y: 10, dir: 0, moving: false, isPlayer: true, name: "Ana" };
  const gone = play({ A, B: (t) => (t < 500 ? { x: 11, y: 10, dir: 0, moving: false, isPlayer: true, name: "Bob" } : null) }, 2500);
  ok(gone.look.A === null, "on ne regarde pas quelqu'un qu'on ne voit plus");
  ok(play({ A, B: { x: 11, y: 10, dir: 0, moving: false, isPlayer: true, name: "Bob", zone: "town" } }, 2000).look.A === null, "ni quelqu'un d'une autre carte");
  // deux voisins presque à égale distance, qui bougent un peu : le regard ne fait pas de va-et-vient
  let flips = 0, prev = null;
  play({ A, L: (t) => ({ x: 8.9 + 0.05 * Math.sin(t / 90), y: 10, dir: 0, moving: false, isPlayer: true, name: "L" }), Rr: (t) => ({ x: 11.1 - 0.05 * Math.sin(t / 90), y: 10, dir: 0, moving: false, isPlayer: true, name: "R" }) }, 4000,
    (R, t) => { const d = R.lookDir("A", t + 1000); if (t > 1500) { if (prev != null && d !== prev) flips++; prev = d; } });
  ok(flips <= 2, "pas de va-et-vient entre deux voisins presque à égale distance", flips + " changements en 2,5 s");
}
console.log("\n" + nOk + "/" + (nOk + fail) + (fail ? "  — " + fail + " ÉCHEC(S)" : "  — tout est vert") + "\n");
process.exit(fail ? 1 : 0);
