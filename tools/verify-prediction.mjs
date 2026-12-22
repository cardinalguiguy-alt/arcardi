/* =============================================================================
   verify-prediction.mjs — LES GESTES IMMÉDIATS DE L'INVITÉ (`prediction.js`, 2026-12-22)
   Une partie entière sur un réseau simulé : 300 ms d'aller-retour et de la gigue, messages dans l'ordre, puis avec des messages PERDUS ;
   l'hôte et l'invité se disputent les mêmes cases. Ce qu'on tient : le geste se voit tout de suite ; à la fin, les deux mondes sont égaux ;
   rien n'est compté deux fois (l'invité n'écrit jamais son sac) ; chaque éclat ne se joue qu'une fois ; un refus se défait.
   Usage : node tools/verify-prediction.mjs
   ========================================================================== */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { installFakeDOM, loadFerme } from "./lib-canvas.mjs";
const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
installFakeDOM();
const mods = await loadFerme(ROOT, ["fermeConstants", "fermeEngine", "prediction"]);
const C = mods.fermeConstants, E = mods.fermeEngine, P = mods.prediction;
let fail = 0, nOk = 0;
const ok = (c, l, d) => { console.log((c ? "  OK   " : "  FAIL ") + l + (d ? "  —  " + d : "")); c ? nOk++ : fail++; };
console.log("\n=== verify-prediction ===\n");
let sd = 12345; const R = () => ((sd = (Math.imul(sd, 1103515245) + 12345) & 0x7fffffff) / 0x7fffffff);
const fermier = (id) => { const f = E.newFarmer ? E.newFarmer(id) : null; const g = f || { id, name: id, energy: 100, tools: { hoe: 1, can: 1, axe: 1, pick: 1, scythe: 1 }, inv: {} }; E.normalizeFarmer(g); g.energy = 100; g.inv.seeds[0] = 40; g.inv.seeds[1] = 5; return g; };
const copie = (o) => JSON.parse(JSON.stringify(o));
// ⚠️ La « vie » d'un arbre entamé n'est pas comparée : l'hôte ne l'a jamais diffusée tant que l'arbre tient (elle ne se voit pas).
const cell = (w, i) => { const c = w.crops.get(i); return JSON.stringify([w.ground[i], w.objects[i], c ? [c.t, c.n || 1, c.bankedMs || 0, c.wateredAt || null] : null]); };
// l'application ordinaire d'une nouvelle (la copie de `applyDeltas`, FermeGame.js : tuiles et cultures)
const applique = (w, o) => {
  for (const t of o.tiles || []) { w.ground[t.i] = t.g; w.objects[t.i] = t.o; if (t.o === C.O_NONE) w.objHp.delete(t.i); else if (typeof t.hp === "number") w.objHp.set(t.i, t.hp); else if (t.o === C.O_STUMP) w.objHp.set(t.i, 2); }
  for (const c of o.crops || []) { if (c.c) w.crops.set(c.i, { ...c.c }); else w.crops.delete(c.i); }
};
function partie({ duree = 60000, perte = 0, rival = true }) {
  const wH = E.generateWorld(77), wI = E.generateWorld(77), pr = P.makePrediction();
  const fI = fermier("inv"), fH = fermier("hote"); let sacI = copie({ energy: fI.energy, tools: fI.tools, inv: fI.inv });
  // une parcelle de 6 × 5 : de l'herbe, quelques arbres et rochers
  const X = 90, Y = 70, cases = [];
  for (let y = Y; y < Y + 5; y++) for (let x = X; x < X + 6; x++) { const i = E.idxOf(x, y); cases.push([x, y, i]); for (const w of [wH, wI]) { w.ground[i] = C.G_GRASS; w.objects[i] = C.O_NONE; w.objHp.delete(i); w.crops.delete(i); const k = (x * 7 + y * 3) % 5; if (k === 0) { w.objects[i] = C.O_TREE; w.objHp.set(i, 3); } else if (k === 1) { w.objects[i] = C.O_ROCK; w.objHp.set(i, 3); } else if (k === 2) { w.objects[i] = C.O_BUSH; w.objHp.set(i, 1); } } }
  // deux chemins ordonnés, 150 ms chacun plus la gigue (TCP : jamais de dépassement)
  const fil = { hi: { t: 0, q: [] }, ih: { t: 0, q: [] } };
  const envoie = (c, now, m) => { if (R() < perte) return; c.t = Math.max(c.t, now + 150 + R() * 60); c.q.push([c.t, m]); };
  const st = { gestes: 0, vus: 0, eclats: 0, attendus: 0, sacTouche: 0, refus: 0, demandes: 0, maxFile: 0 };
  const hote = (now, req) => {
    if (req.kind === "cellAsk") { const i = req.i, c = wH.crops.get(i); envoie(fil.hi, now, { tiles: [{ i, g: wH.ground[i], o: wH.objects[i], hp: wH.objHp.get(i) }], crops: [{ i, c: c ? { ...c } : null }] }); return; }
    const f = req.id === "inv" ? fI : fH; f.x = req.px; f.y = req.py;
    const r = E.resolveAct(wH, f, req), out = { tiles: r.tiles.map((i) => ({ i, g: wH.ground[i], o: wH.objects[i], hp: wH.objHp.get(i) })), crops: r.cropTiles.map((i) => { const c = wH.crops.get(i); return { i, c: c ? { t: c.t, n: c.n || 1, bankedMs: c.bankedMs, wateredAt: c.wateredAt } : null }; }), fx: r.fx };
    if (r.invChanged) out.farmer = copie({ id: f.id || req.id, energy: f.energy, tools: f.tools, inv: f.inv }); if (r.invChanged) out.farmer.id = req.id;
    if (req.aq) { out.ack = { id: req.id, n: req.aq, ok: !!(r.invChanged || r.fx.length || r.tiles.length || r.cropTiles.length) }; if (!out.ack.ok) st.refus++; }
    if (out.tiles.length || out.crops.length || out.fx.length || out.farmer || out.ack) envoie(fil.hi, now, out);
  };
  const vraiNow = Date.now; let now = 1e12; Date.now = () => now;
  const A = ["till", "till", "plant", "plant", "water", "harvest", "chop", "mine", "scythe"];
  for (const t1 = now + duree + 12000; now < t1; now += 25) {
    const joue = now < t1 - 12000;
    if (joue && R() < 0.16) {   // l'invité : environ six gestes par seconde
      const [x, y, i] = cases[Math.floor(R() * cases.length)], action = A[Math.floor(R() * A.length)];
      const req = { kind: "act", action, x, y, seed: R() < 0.8 ? 0 : 1, id: "inv", px: x, py: y - 1 }, av = cell(wI, i), s0 = JSON.stringify(sacI);
      const g = P.predire(pr, wI, sacI, req, now);
      if (JSON.stringify(sacI) !== s0) st.sacTouche++;
      if (g) { st.gestes++; if (cell(wI, i) !== av || g.fx.length) st.vus++; else st.muets = (st.muets || 0) + 1; st.eclats += g.fx.length; req.aq = g.n; st.maxFile = Math.max(st.maxFile, pr.file.length); }
      envoie(fil.ih, now, req);
    }
    if (joue && rival && R() < 0.16) { const [x, y] = cases[Math.floor(R() * cases.length)]; hote(now, { kind: "act", action: A[Math.floor(R() * A.length)], x, y, seed: 0, id: "hote", px: x, py: y - 1 }); }
    if (joue && Math.floor(now / 2500) !== Math.floor((now - 25) / 2500)) { fI.energy = 100; sacI.energy = 100; for (const [i, c] of wH.crops) if (R() < 0.3 && cases.some((q) => q[2] === i)) { c.bankedMs = 1e9; envoie(fil.hi, now, { crops: [{ i, c: { ...c } }] }); } }   // elles mûrissent d'un coup, et l'hôte le dit
    while (fil.ih.q.length && fil.ih.q[0][0] <= now) hote(now, fil.ih.q.shift()[1]);
    while (fil.hi.q.length && fil.hi.q[0][0] <= now) {
      const m = fil.hi.q.shift()[1], o = P.recevoir(pr, wI, m, "inv"); applique(wI, o);
      if (m.farmer && m.farmer.id === "inv") sacI = copie(m.farmer);
      if (m.ack) { st.eclats += (o.fx || []).length; st.attendus += (m.fx || []).length; }
      for (const i of o.demander) { st.demandes++; envoie(fil.ih, now, { kind: "cellAsk", i }); }
    }
    for (const i of P.expirer(pr, now)) { st.demandes++; envoie(fil.ih, now, { kind: "cellAsk", i }); }
  }
  Date.now = vraiNow;
  st.ecarts = cases.filter(([, , i]) => cell(wH, i) !== cell(wI, i)).length; st.reste = pr.file.length + pr.cases.size; st.sacEgal = JSON.stringify(sacI.inv) === JSON.stringify(copie(fI.inv)) && sacI.energy === fI.energy;
  return st;
}
{ const s = partie({ rival: false });
  ok(s.gestes > 50 && s.vus === s.gestes, "seul : chaque geste accepté se voit tout de suite", `${s.vus}/${s.gestes}, jusqu'à ${s.maxFile} en attente`);
  ok(s.ecarts === 0 && s.reste === 0, "seul : à la fin, les deux mondes sont égaux", `${s.ecarts} case(s) différente(s)`);
  ok(s.sacTouche === 0 && s.sacEgal, "seul : le sac n'est jamais écrit par la prédiction, et finit égal à celui de l'hôte"); }
{ let g = 0, e = 0, r = 0, ref = 0, tou = 0; for (let k = 0; k < 6; k++) { const s = partie({}); g += s.gestes; e += s.ecarts; r += s.reste; ref += s.refus; tou += s.sacTouche + (s.sacEgal ? 0 : 1); }
  ok(e === 0 && r === 0, "à deux sur les mêmes cases, six parties : mondes égaux à la fin", `${g} gestes, ${ref} refusés par l'hôte et défaits, ${e} écart`);
  ok(ref > 0, "le banc provoque bien des refus (sinon il ne prouve rien)", `${ref}`); ok(tou === 0, "à deux : aucun sac touché ni faux"); }
{ let e = 0, d = 0, r = 0; for (let k = 0; k < 6; k++) { const s = partie({ perte: 0.03, rival: false }); e += s.ecarts; d += s.demandes; r += s.reste; }
  ok(d > 0 && r === 0, "3 % de messages perdus : les gestes sans réponse sont rendus et redemandés", `${d} demandes`);
  ok(e <= 2, "3 % de messages perdus : les cases se recalent (la demande elle-même peut se perdre)", `${e} écart(s) sur 180 cases`); }
{ // un éclat, une fois : un seul coup de houe, puis sa réponse
  const w = E.generateWorld(3), pr = P.makePrediction(), i = E.idxOf(90, 70); w.ground[i] = C.G_GRASS; w.objects[i] = C.O_NONE; w.objHp.delete(i);
  const f = fermier("inv"), g = P.predire(pr, w, f, { action: "till", x: 90, y: 70, px: 90, py: 69 }, 0);
  const o = P.recevoir(pr, w, { tiles: [{ i, g: C.G_TILLED, o: C.O_NONE }], fx: [{ k: "till", x: 90, y: 70 }], ack: { id: "inv", n: g.n, ok: true } }, "inv");
  ok(g.fx.length === 1 && o.fx.length === 0 && w.ground[i] === C.G_TILLED, "un coup de houe : un seul éclat, la case reste labourée");
  const g2 = P.predire(pr, w, f, { action: "plant", seed: 0, x: 90, y: 70, px: 90, py: 69 }, 0), pl = w.crops.has(i);
  P.recevoir(pr, w, { toast: { id: "inv", key: "tired" }, ack: { id: "inv", n: g2.n, ok: false } }, "inv");
  ok(pl && !w.crops.has(i), "un refus de l'hôte retire la graine plantée");
  const f3 = fermier("inv"); f3.inv.seeds[0] = 1; const j = E.idxOf(91, 70), k = E.idxOf(92, 70); for (const q of [j, k]) { w.ground[q] = C.G_TILLED; w.objects[q] = C.O_NONE; w.crops.delete(q); }
  const a = P.predire(pr, w, f3, { action: "plant", seed: 0, x: 91, y: 70, px: 91, py: 69 }, 0), b = P.predire(pr, w, f3, { action: "plant", seed: 0, x: 92, y: 70, px: 91, py: 69 }, 0);
  ok(!!a && !b, "la dernière graine ne se plante pas deux fois à l'écran"); }
{ const src = fs.readFileSync(path.join(ROOT, "components/ferme/FermeGame.js"), "utf8");
  ok(/PRD\.predire\(/.test(src) && /PRD\.recevoir\(/.test(src) && /PRD\.expirer\(/.test(src), "branché : le jeu prédit, reçoit et fait expirer");
  ok(/out\.ack = \{ id: f\.id/.test(src) && /req\.kind === "cellAsk"/.test(src), "branché : l'hôte répond le numéro du geste, et une case à la demande"); }
console.log(`\n${nOk}/${nOk + fail} contrôles` + (fail ? "  — ÉCHEC" : "")); process.exit(fail ? 1 : 0);
