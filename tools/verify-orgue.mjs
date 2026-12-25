/* =============================================================================
   verify-orgue.mjs — L'ORGUE, SA MÉCANIQUE ET SES PARTITIONS (`orgue.js`, `orguePartition.js`, `orguePieces.js`, 2026-12-25)
   Les accouplements se suivent comme les vergettes d'un vrai orgue ; une touche tenue par deux personnes ne se relâche qu'à la seconde ;
   les combinaisons font l'aller-retour ; les pièces gravées ont des mesures justes et tiennent dans les claviers ; l'import MIDI et MusicXML.
   Usage : node tools/verify-orgue.mjs
   ========================================================================== */
import fs from "fs";
import path from "path";
import vm from "vm";
import { fileURLToPath } from "url";
import { installFakeDOM, loadFerme } from "./lib-canvas.mjs";
const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
installFakeDOM();
const { orgue: O, orguePartition: P, orguePieces: Q, orgueGravure: G } = await loadFerme(ROOT, ["orgue", "orguePartition", "orguePieces", "orgueGravure"]);
let fail = 0, nOk = 0; const ok = (c, l, d) => { console.log((c ? "  OK   " : "  FAIL ") + l + (d ? "  —  " + d : "")); c ? nOk++ : fail++; };

console.log("\n=== la mécanique ===\n");
{ const E = [], M = O.creerMecanique((e) => E.push(e)), acc = (de, vers) => O.ACCOUPLEMENTS.find((a) => a.de === de && a.vers === vers);
  M.touche(O.GO, 60, true); ok(E.filter((e) => e.t === "touche").length === 1 && M.etat()[O.GO].has(60), "une touche n'ouvre que son clavier");
  M.touche(O.GO, 60, true, "lui"); M.touche(O.GO, 60, false); ok(M.etat()[O.GO].has(60), "tenue à deux, elle reste enfoncée quand l'un lâche"); M.touche(O.GO, 60, false, "lui"); ok(!M.etat()[O.GO].has(60), "et remonte quand l'autre lâche");
  ok(!M.touche(O.GO, O.HAUT + 1, true) && !M.touche(O.PED, O.HAUT_PED + 1, true), "hors du clavier, rien");
  const a = acc(O.GO, O.POS), b = acc(O.GO, O.REC), t = acc(O.PED, O.GO); ok(a && b && t, "Positif et Récit sur Grand-Orgue, tirasse Grand-Orgue");
  for (const q of [a, b, t]) M.tirer(q.id, true); M.touche(O.PED, 48, true); ok([O.GO, O.POS, O.REC].every((d) => M.etat()[d].has(48)), "la tirasse entraîne le Grand-Orgue, qui entraîne le Positif et le Récit"); M.touche(O.PED, 48, false); ok(M.etat().every((s) => !s.size), "le pied levé, tout remonte");
  M.touche(O.REC, 70, true); ok(!M.etat()[O.GO].has(70), "le Récit, lui, n'entraîne personne"); M.relacher("moi"); ok(M.etat().every((s) => !s.size), "relâcher d'un coup ne laisse pas de cornement"); let c = 0; for (const e of E) if (e.t === "touche") c += e.on ? 1 : -1; ok(c === 0, "autant de soupapes fermées qu'ouvertes"); }
ok(O.REGISTRATIONS.every((r) => r.t.every((x) => O.TIRANTS.includes(x))), `les ${O.REGISTRATIONS.length} registrations ne tirent que des jeux qui existent`);
{ let bon = true; for (let i = 0; i < 300; i++) { const S = new Set(O.TIRANTS.filter((_, k) => ((i * 7919 + k * 104729) >>> 3) % 3 === 0)), D = O.decoder(O.coder(S)); if (D.size !== S.size || [...S].some((x) => !D.has(x))) bon = false; } ok(bon, "une registration voyage en trois nombres et revient entière"); }
ok(O.NJ >= 28, "assez de jeux pour un vrai plein-jeu", O.NJ + " jeux, " + O.TIRANTS.length + " tirants"); { const T = [...O.RANGEE_HAUT, ...O.RANGEE_BAS]; ok(new Set(T).size === T.length, "aucune touche de l'ordinateur ne joue deux notes"); }

console.log("\n=== les pièces ===\n");
for (const p of Q.PIECES) { const N = p.notes, B = P.barres(p), deb = N.every((n) => O.dansEtendue(p.parties[n.p].plan, n.k)), mono = (() => { let k = 0; const par = {}; for (const n of N) { const c = n.p + "/" + (n.v || 0) + "/" + n.k; if (par[c] != null && n.t < par[c] - 1) k++; par[c] = n.t + n.d; } return k; })(), H = P.horloge(p), s = H.sec(p.fin), X = P.execution(p);
  ok(N.length > 12 && deb && !mono, `« ${p.titre} »`, `${N.length} notes, ${B.length - 1} mesures, ${Math.floor(s / 60)} min ${String(Math.round(s % 60)).padStart(2, "0")}`); ok(Math.abs(B[B.length - 1] - p.fin) < 2, "   ses mesures tombent juste", String(p.fin / p.ppq)); ok(X.length >= N.length && X.every((n) => n.d > 0 && O.dansEtendue(p.parties[n.p].plan, n.k)), "   ses ornements se jouent"); let e = 0; for (let t = 0; t < p.fin; t += p.fin / 50) e = Math.max(e, Math.abs(H.bat(H.sec(t)) - t)); ok(e < 1, "   l'heure et la battue se répondent");
  const R = P.deballer(JSON.parse(JSON.stringify(P.emballer(p)))); ok(R && R.notes.length === N.length && R.notes.every((n, i) => n.t === N[i].t && n.k === N[i].k && n.d === N[i].d && (n.o || null) === (N[i].o || null)), "   elle voyage sans perdre une note"); }
{ const noms = (id, pc) => { const p = Q.pieceDe(id), R = G.orthographe(p); return new Set(p.notes.map((n, i) => [n.k % 12, R[i]]).filter(([k]) => k === pc).map(([, q]) => q)); }, seul = (id, pc, q) => { const V = noms(id, pc); return V.size === 1 && V.has(q); };   // la ligne des quintes : do dièse 7, ré bémol −5, sol dièse 8, la bémol −4, la dièse 10
  ok(seul("bwv578", 1, 7) && seul("bwv577", 10, 10) && seul("bwv577", 6, 6) && seul("bwv846", 8, -4) && seul("bwv846", 1, 7) && seul("bwv525c", 1, -5), "dièse ou bémol : chaque pièce s'écrit dans son ton"); }
{ /* 2026-12-25 — la fugue à cinq voix : deux voix d'une même main se rencontrent sur une touche ; aucune ne doit faire taire l'autre. */
  let gene = 0, tot = 0; for (const p of Q.PIECES) { const T = new Map(); for (const n of P.execution(p)) { const c = p.parties[n.p].plan * 200 + n.k, L = (T.get(c) || []).filter((m) => m.t + m.d > n.t + 0.5); tot++; if (L.some((m) => m.t !== n.t || m.d !== n.d)) gene++; T.set(c, [...L, n]); } } ok(!gene, "une touche partagée par deux voix n'est jamais lâchée par l'une pendant que l'autre la tient", tot + " notes jouées");
  const e = P.execution({ ppq: 480, tons: [[0, 0]], parties: [{ plan: 1 }, { plan: 1 }], notes: [{ t: 0, d: 1920, k: 60, p: 0 }, { t: 480, d: 240, k: 60, p: 1 }, { t: 0, d: 480, k: 64, p: 0 }, { t: 0, d: 960, k: 64, p: 1 }] }); ok(e.filter((n) => n.k === 60)[1].d === 1440 && e.filter((n) => n.k === 64).every((n) => n.d === 960), "reprise ou frappée à deux, elle tient jusqu'à la fin de la plus longue");
  const f = Q.pieceDe("bwv849"), main = (h) => { const N = f.notes.filter((n) => n.p === h); let m = 0; for (const x of N) { const K = N.filter((n) => n.t <= x.t && n.t + n.d > x.t).map((n) => n.k); m = Math.max(m, Math.max(...K) - Math.min(...K)); } return m; }; ok(f.notes.every((n) => n.q != null && (((n.q * 7) % 12) + 12) % 12 === n.k % 12) && main(0) <= 12 && main(1) <= 12, "la fugue à cinq voix garde l'orthographe de sa partition, et tient dans deux mains et deux pieds", "au plus " + Math.max(main(0), main(1)) + " demi-tons par main"); }
{ /* 2026-12-25 — la gravure à plusieurs voix : une noire posée sur la blanche d'une autre voix la remplissait ; un double dièse s'imprimait en simple dièse ; une blanche liée à une croche s'arrondissait en blanche. */
  let couvre = 0, tot = 0; for (const p of Q.PIECES) for (const Z of G.graver(p, 58, 48).systemes) { const T = [...Z.tetes].sort((a, b) => a.x - b.x); tot += T.length; for (let i = 0; i < T.length; i++) for (let j = i + 1; j < T.length && T[j].x - T[i].x < 1.05; j++) { const a = T[i], b = T[j], dy = Math.abs(a.y - b.y); if (a.p === b.p && dy < 0.75 && !(dy < 0.1 && a.b === b.b && a.pt === b.pt && Math.abs(a.x - b.x) < 0.05)) couvre++; } }
  ok(!couvre, "sur la partition, aucune note n'en cache une autre", tot + " têtes");
  const f = Q.pieceDe("bwv849"), T = G.graver(f, 58, 48).systemes.flatMap((z) => z.tetes), S = new Map(); for (const t of T) S.set(t.i, (S.get(t.i) || 0) + t.b * (t.pt ? 1.5 : 1)); const faux = f.notes.filter((n, i) => Math.abs((S.get(i) || 0) - n.d / f.ppq) > 0.01).length;
  ok(!faux, "chaque durée de la fugue est écrite entière, avec ses liaisons", f.notes.length + " notes"); ok(T.some((t) => t.alt === 2), "le double dièse a son signe", T.filter((t) => t.alt === 2).length + " fois"); }
ok(Q.PIECES.every((p) => !/^m/.test(p.id) && p.titre && p.en && p.auteur && p.cat) && new Set(Q.PIECES.map((p) => p.id)).size === Q.PIECES.length, "chaque pièce a son titre dans les deux langues, son auteur et son numéro d'œuvre");
ok(P.deballer({ v: 1, n: [0, 480, 200, 0] }) === null && P.deballer({ v: 1, n: [0, -5, 60, 0] }) === null && P.deballer(null) === null, "un paquet abîmé est refusé, sans casse");

console.log("\n=== les tuyaux ===\n");
/* Le vrai processeur du navigateur, chargé ici tel quel. « Plus de dix notes à la fois » (Guillaume, 2026-12-25) : aucune touche tenue ne doit rester muette. */
{ const g = { console, Math }; vm.createContext(g); vm.runInContext(fs.readFileSync(path.join(ROOT, "public/orgue/tuyaux.js"), "utf8"), g); const Orgue = g.OrgueDSP.Orgue, S = [0, 1, 2, 3].map(() => [new Float32Array(128), new Float32Array(128)]);
  const orgue = (tirants) => { const o = new Orgue(48000, O.JEUX), M = O.creerMecanique((e) => o.ordre(e)); M.rappeler(new Set(tirants)); return { o, M }; }, rend = (o, s) => { for (let b = 0; b < s * 375; b++) { for (const p of S) for (const c of p) c.fill(0); o.rend(S, 128); } };
  const muettes = (o, M) => { let n = 0; M.etat().forEach((E, d) => { for (const k of E.keys()) if (O.JEUX.some((j, ji) => j.div === d && o.tire[ji] && k >= (j.de || 0) && k <= (j.a || 127)) && !Array.from({ length: o.n }, (_, v) => v).some((v) => o.on[v] && ((o.id[v] >> 3) & 127) === k && o.div[v] === d)) n++; }); return n; };
  { const { o, M } = orgue(O.TIRANTS); for (const k of [36, 43]) M.touche(O.PED, k, true); for (let i = 0; i < 28; i++) M.touche(O.GO, 48 + i, true); rend(o, 0.1); ok(!muettes(o, M), "trente notes tenues avec tout tiré : toutes parlent", o.n + " tuyaux"); }
  { const { o, M } = orgue(O.registration("tutti")); let pire = 0, tues = 0; for (let i = 0; i < 40; i++) { const A = [0, 4, 7, 12, 16, 19, 24, 28, 31, 36, 40, 43].map((x) => 40 + (i * 5) % 12 + x); for (const k of A) M.touche(O.GO, k, true); rend(o, 0.09); tues += muettes(o, M); pire = Math.max(pire, o.n); for (const k of A) M.touche(O.GO, k, false); } ok(!tues, "quarante accords de douze notes enchaînés au tutti : aucune note perdue", "au plus " + pire + " tuyaux"); rend(o, 4); ok(o.n === 0, "et tout s'éteint ensuite", o.n + " tuyaux"); } }

console.log("\n=== l'import ===\n");
{ const v = (n) => { const o = [n & 127]; while ((n >>= 7)) o.unshift((n & 127) | 128); return o; }, tx = (s) => [...s].map((c) => c.charCodeAt(0)), piste = (ev) => { const L = ev.flat(); L.push(0, 255, 47, 0); return [...tx("MTrk"), L.length >>> 24, (L.length >> 16) & 255, (L.length >> 8) & 255, L.length & 255, ...L]; };
  const main = (ch, L) => { const R = []; for (const k of L) R.push([0, 0x90 | ch, k, 80], [...v(480), 0x80 | ch, k, 0]); return R; }, u = new Uint8Array([...tx("MThd"), 0, 0, 0, 6, 0, 1, 0, 3, 1, 224, ...piste([[0, 255, 81, 3, 7, 161, 32], [0, 255, 88, 4, 4, 2, 24, 8]]), ...piste(main(0, [72, 74, 76, 77])), ...piste(main(1, [48, 50, 52, 53]))]);
  const p = P.lireMidiFichier(u.buffer, "essai"); ok(p && p.notes.length === 8, "un MIDI de deux pistes", p && p.notes.length + " notes"); ok(p && Math.abs(P.horloge(p).sec(p.fin) - 2) < 0.05, "au bon tempo", p && P.horloge(p).sec(p.fin).toFixed(2) + " s"); }
{ const note = (s, o, d, x = "") => `<note><pitch><step>${s}</step><octave>${o}</octave></pitch><duration>${d}</duration><voice>1</voice>${x}</note>`, xml = `<?xml version="1.0"?><score-partwise><part-list><score-part id="P1"><part-name>Orgue</part-name></score-part></part-list><part id="P1"><measure number="1"><attributes><divisions>2</divisions><key><fifths>1</fifths></key><time><beats>3</beats><beat-type>4</beat-type></time><staves>2</staves></attributes>${note("G", 4, 2, "<staff>1</staff>")}${note("A", 4, 2, "<staff>1</staff>")}${note("B", 4, 2, "<staff>1</staff>")}<backup><duration>6</duration></backup>${note("G", 2, 6, "<staff>2</staff>")}</measure></part></score-partwise>`;
  let p = null, er = ""; try { p = P.lireMusicXML(xml, "essai"); } catch (e) { er = String(e.message || e); } if (/DOMParser/.test(er)) console.log("  --   le MusicXML se lit avec l'analyseur du navigateur : vérifié à l'écran, pas ici"); else ok(p && p.notes.length === 4 && p.notes.some((n) => n.k === 43 && n.d === 1440), "un MusicXML à deux portées", er || (p && p.notes.length + " notes")); }

console.log(`\n${fail ? "❌ " + fail + " ÉCHEC(S)" : "✅ Tous les contrôles passent."} (${nOk} verts)\n`); process.exit(fail ? 1 : 0);
