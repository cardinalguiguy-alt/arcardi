/* =============================================================================
   verify-orgue.mjs — L'ORGUE, SA MÉCANIQUE ET SES PARTITIONS (`orgue.js`, `orguePartition.js`, `orguePieces.js`, 2026-12-25)
   Les accouplements se suivent comme les vergettes d'un vrai orgue ; une touche tenue par deux personnes ne se relâche qu'à la seconde ;
   les combinaisons font l'aller-retour ; les pièces gravées ont des mesures justes et tiennent dans les claviers ; l'import MIDI et MusicXML.
   Usage : node tools/verify-orgue.mjs
   ========================================================================== */
import path from "path";
import { fileURLToPath } from "url";
import { installFakeDOM, loadFerme } from "./lib-canvas.mjs";
const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
installFakeDOM();
const { orgue: O, orguePartition: P, orguePieces: Q } = await loadFerme(ROOT, ["orgue", "orguePartition", "orguePieces"]);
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
ok(P.deballer({ v: 1, n: [0, 480, 200, 0] }) === null && P.deballer({ v: 1, n: [0, -5, 60, 0] }) === null && P.deballer(null) === null, "un paquet abîmé est refusé, sans casse");

console.log("\n=== l'import ===\n");
{ const v = (n) => { const o = [n & 127]; while ((n >>= 7)) o.unshift((n & 127) | 128); return o; }, tx = (s) => [...s].map((c) => c.charCodeAt(0)), piste = (ev) => { const L = ev.flat(); L.push(0, 255, 47, 0); return [...tx("MTrk"), L.length >>> 24, (L.length >> 16) & 255, (L.length >> 8) & 255, L.length & 255, ...L]; };
  const main = (ch, L) => { const R = []; for (const k of L) R.push([0, 0x90 | ch, k, 80], [...v(480), 0x80 | ch, k, 0]); return R; }, u = new Uint8Array([...tx("MThd"), 0, 0, 0, 6, 0, 1, 0, 3, 1, 224, ...piste([[0, 255, 81, 3, 7, 161, 32], [0, 255, 88, 4, 4, 2, 24, 8]]), ...piste(main(0, [72, 74, 76, 77])), ...piste(main(1, [48, 50, 52, 53]))]);
  const p = P.lireMidiFichier(u.buffer, "essai"); ok(p && p.notes.length === 8, "un MIDI de deux pistes", p && p.notes.length + " notes"); ok(p && Math.abs(P.horloge(p).sec(p.fin) - 2) < 0.05, "au bon tempo", p && P.horloge(p).sec(p.fin).toFixed(2) + " s"); }
{ const note = (s, o, d, x = "") => `<note><pitch><step>${s}</step><octave>${o}</octave></pitch><duration>${d}</duration><voice>1</voice>${x}</note>`, xml = `<?xml version="1.0"?><score-partwise><part-list><score-part id="P1"><part-name>Orgue</part-name></score-part></part-list><part id="P1"><measure number="1"><attributes><divisions>2</divisions><key><fifths>1</fifths></key><time><beats>3</beats><beat-type>4</beat-type></time><staves>2</staves></attributes>${note("G", 4, 2, "<staff>1</staff>")}${note("A", 4, 2, "<staff>1</staff>")}${note("B", 4, 2, "<staff>1</staff>")}<backup><duration>6</duration></backup>${note("G", 2, 6, "<staff>2</staff>")}</measure></part></score-partwise>`;
  let p = null, er = ""; try { p = P.lireMusicXML(xml, "essai"); } catch (e) { er = String(e.message || e); } if (/DOMParser/.test(er)) console.log("  --   le MusicXML se lit avec l'analyseur du navigateur : vérifié à l'écran, pas ici"); else ok(p && p.notes.length === 4 && p.notes.some((n) => n.k === 43 && n.d === 1440), "un MusicXML à deux portées", er || (p && p.notes.length + " notes")); }

console.log(`\n${fail ? "❌ " + fail + " ÉCHEC(S)" : "✅ Tous les contrôles passent."} (${nOk} verts)\n`); process.exit(fail ? 1 : 0);
