/* =============================================================================
   verify-piscine-projet.mjs — LE DOSSIER DE LA PISCINE (`piscineProjet.js`, 2026-12-24)
   Sans passage à la mairie, rien ; l'unanimité des joueurs en ligne, jugée à la signature ; les trois formules et leurs étapes ; les
   rénovations (la différence de jours, un jour de fermeture) ; ce qui est refusé ; les horaires, l'entrée ; les sauvegardes anciennes et abîmées.
   Usage : node tools/verify-piscine-projet.mjs
   ========================================================================== */
import path from "path";
import { fileURLToPath } from "url";
import { installFakeDOM, loadFerme } from "./lib-canvas.mjs";
const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), ".."); installFakeDOM();
const { piscineProjet: P } = await loadFerme(ROOT, ["piscineProjet"]);
let fail = 0, nOk = 0; const ok = (c, l, d) => { console.log((c ? "  OK   " : "  FAIL ") + l + (d ? "  —  " + d : "")); c ? nOk++ : fail++; };
const J = P.JOUR, T = Date.UTC(2027, 3, 2, 19, 37), dit = (o) => ({ ...P.DEFAUT, ...o }), A = { id: "a", nom: "Ana" }, B = { id: "b", nom: "Bo" }, C = { id: "c", nom: "Chi" };

console.log("\n=== personne n'est allé à la mairie ===\n");
for (const vide of [undefined, null, {}, 7, "x", { bati: null, dossier: { sig: {} } }]) ok(P.migrer(vide) === null, "une partie sans dossier : " + JSON.stringify(vide)); 
ok([0, T, T + 999 * J].every((t) => { const e = P.etat(null, t); return e.etape === 0 && !e.ouverte && !e.travaux && P.recette(e) === 0 && !P.porteOuverte(e, 600); }), "la prairie, pour toujours : aucune date ne lance le chantier");

console.log("\n=== les signatures ===\n");
{ const r = P.signer(null, { ...A, choix: dit({ nom: "Les Flots" }) }, ["a"], T); ok(r.ev === "chantier" && r.p.bati.nom === "Les Flots" && !r.p.dossier && r.p.chantier.t0 === T && r.p.chantier.avant === null, "seul dans la ferme, une signature lance les travaux"); }
{ let r = P.signer(null, { ...A, choix: dit() }, ["a", "b"], T); ok(r.ev === "ouvert" && !r.p.bati && P.etat(r.p, T + 50 * J).etape === 0 && P.manque(r.p, ["a", "b"]).join() === "b", "à deux, la première signature ne lance rien, même des jours plus tard");
  r = P.signer(r.p, { ...A, choix: dit() }, ["a", "b"], T); ok(r.ev === "signe" && !r.p.bati, "signer deux fois soi-même ne compte pas pour deux");
  const s = P.signer(r.p, { ...B, choix: dit() }, ["a", "b"], T + 5); ok(s.ev === "chantier" && s.p.chantier.t0 === T + 5, "la seconde signature lance le chantier, à cette heure-là");
  const ch = P.signer(r.p, { ...B, choix: dit({ couleur: "corail" }) }, ["a", "b"], T); ok(ch.ev === "change" && Object.keys(ch.p.dossier.sig).join() === "b" && ch.p.dossier.par === "b", "changer un choix efface la signature de l'autre");
  const f = P.signer(ch.p, { ...A, choix: dit({ couleur: "corail" }) }, ["a", "b"], T); ok(f.ev === "chantier" && f.p.bati.couleur === "corail", "et il suffit qu'il signe à son tour");
  ok(P.signer(r.p, { ...C, choix: dit() }, ["a", "b", "c"], T).ev === "signe" && P.signer(P.signer(r.p, { ...C, choix: dit() }, ["a", "b", "c"], T).p, { ...B, choix: dit() }, ["a", "b", "c"], T).ev === "chantier", "à trois, il faut les trois");
  ok(!P.migrer(r.p).bati && P.signer(r.p, { ...A, choix: dit() }, ["a"], T).ev === "chantier", "l'absent ne bloque pas, mais il faut repasser signer : son départ seul ne lance rien");
  ok(P.retirer(r.p, "a") === null && P.retirer(ch.p, "a").dossier.sig.b === "Bo" && P.retirer(null, "a") === null, "on reprend sa signature ; la dernière partie, le dossier est retiré"); }

console.log("\n=== les trois formules ===\n");
for (const F of P.FORMULES) { const p = P.signer(null, { ...A, choix: dit({ formule: F.id, vocation: "sport" }) }, ["a"], T).p, n = F.jours; let m = 0, recul = false; const vues = new Set();
  for (let t = T; t < T + n * J; t += J / 48) { const e = P.etat(p, t); if (e.etape < m) recul = true; m = e.etape; vues.add(e.etape); if (e.ouverte) recul = true; }
  const o = P.etat(p, T + n * J), v = P.etat(p, T + n * J - 1); ok(!recul && [...vues].join() === "1,2,3,4,5" && v.etape === 5 && v.reste === 1 && o.etape === P.OUVERTE && o.ouverte && o.reste === 0, `${F.id} : cinq étapes en ${n} jours, sans reculer, puis on ouvre`);
  ok(o.fermes.join() === (F.id === "rapide" ? "thermes,tour,tobo" : "") && o.equip === (F.id === "grande" ? "sport" : null) && P.avance(p, T + n * J / 2) === 0.5 && o.neuve && !P.etat(p, T + (n + 10) * J).neuve, `${F.id} : ce qui est ouvert, ce qui est en travaux`); }

console.log("\n=== revoir ses décisions ===\n");
const bati = (o) => P.signer(null, { ...A, choix: dit(o) }, ["a"], T).p, plus = T + 40 * J, re = (p, o, t = plus) => P.signer(p, { ...A, choix: { ...p.bati, ...o } }, ["a"], t);
{ const r = re(bati({ formule: "rapide" }), { formule: "normale" }), e = P.etat(r.p, plus + 1); ok(r.ev === "chantier" && r.p.chantier.t1 - plus === 3 * J && e.ouverte && e.travaux === "agrandit" && e.fermes.length === 3 && !P.etat(r.p, plus + 3 * J).fermes.length, "rapide puis normale : trois jours, ouverte pendant, les salles ouvrent à la fin");
  const g = re(bati({ formule: "normale", vocation: "thermes" }), { formule: "grande" }); ok(g.p.chantier.t1 - plus === 5 * J && P.etat(g.p, plus + 1).equip === null && P.etat(g.p, plus + 5 * J).equip === "thermes", "normale puis grande : cinq jours, puis l'équipement");
  const [j2, j5, j10] = P.FORMULES.map((f) => f.jours); ok(j2 + (j5 - j2) + (j10 - j5) === j10, "commencer vite ne coûte aucun jour de plus"); }
{ const r = re(bati({}), { couleur: "minuit" }), e = P.etat(r.p, plus + 1), a = P.etat(r.p, plus + J); ok(r.p.chantier.t1 - plus === J && e.etape === 5 && !e.ouverte && e.travaux === "ferme" && e.pal === "minuit" && a.ouverte && a.pal === "minuit" && !a.neuve, "repeindre : un jour, porte close, les nouvelles couleurs dès le départ");
  const m = re(bati({ formule: "rapide" }), { couleur: "corail", formule: "grande" }); const x = P.etat(m.p, plus + J + 1); ok(m.p.chantier.tf - plus === J && m.p.chantier.t1 - plus === 8 * J && x.ouverte && x.travaux === "agrandit", "repeindre ET agrandir : close un jour, puis ouverte pendant la suite"); }
{ const r = re(bati({}), { nom: "  Le   Grand <b>Bain ", nuit: false, prix: 2 }); ok(r.ev === "applique" && r.p.bati.nom === "Le Grand bBain" && r.p.bati.prix === 2 && P.etat(r.p, plus).ouverte, "le nom, les horaires et l'entrée changent à la signature, sans travaux", r.p.bati.nom);
  ok(re(bati({ formule: "grande" }), { vocation: "sport" }).p.chantier.t1 - plus === J && re(bati({}), { vocation: "sport" }).ev === "applique", "changer de vocation : un jour s'il y a un équipement à démonter, rien sinon"); }
ok(re(bati({}), {}).non === "rien" && re(bati({}), { formule: "rapide" }).non === "moins", "rien à changer, ou une salle à démolir : refusé");
{ const p = bati({}); ok(re(p, { couleur: "corail" }, T + J).non === "chantier" && re(p, { vocation: "sport" }, T + J).non === "chantier" && re(p, { nom: "Neptune" }, T + J).ev === "applique" && P.etat(re(p, { nom: "Neptune" }, T + J).p, T + J).etape === 2, "pendant le chantier, on n'en lance pas un second ; le nom, si, et le chantier continue"); }
{ let r = P.signer(bati({}), { ...B, choix: { ...bati({}).bati, prix: 5 } }, ["a", "b"], plus); ok(r.ev === "ouvert" && r.p.bati.prix === 0 && P.etat(r.p, plus).ouverte, "une rénovation aussi se signe à l'unanimité : en attendant, rien ne change"); }

console.log("\n=== les horaires, l'entrée, le repos ===\n");
{ const j = P.etat(bati({ nuit: false }), plus), n = P.etat(bati({ nuit: true }), plus); ok(!P.porteOuverte(j, 419) && P.porteOuverte(j, 420) && P.porteOuverte(j, 1319) && !P.porteOuverte(j, 1320) && !P.porteOuverte(j, 1500) && P.porteOuverte(n, 1500) && P.porteOuverte(n, 200), "de 7 h à 22 h, ou jour et nuit (passé minuit compris)");
  const R = P.PRIX.map((prix) => P.recette(P.etat(bati({ prix }), plus))); ok(R[0] === 0 && R[1] > 0 && R[2] > R[1] && R[2] < 80 && P.recette(P.etat(bati({ prix: 5 }), T + J)) === 0, "l'entrée rapporte un peu à la caisse commune, et rien pendant le chantier", R.join(" / ") + " or par jour");
  const g = bati({ formule: "grande", vocation: "thermes" }), u = P.reposer(g, "a", 12, plus); ok(u && !P.reposer(u, "a", 12, plus) && P.reposer(u, "b", 12, plus) && P.reposer(u, "a", 13, plus) && !P.reposer(bati({ vocation: "thermes" }), "a", 12, plus) && !P.reposer(g, "a", 12, T + J), "les pierres chaudes : une fois par jour et par joueur, et seulement là où elles existent"); }

console.log("\n=== les sauvegardes ===\n");
{ const p = P.signer(bati({ formule: "rapide" }), { ...A, choix: { ...bati({ formule: "rapide" }).bati, formule: "grande" } }, ["a", "b"], plus).p; ok(JSON.stringify(P.migrer(JSON.parse(JSON.stringify(p)))) === JSON.stringify(p), "une sauvegarde relue est la même");
  const x = P.migrer({ bati: { formule: "xxl", vocation: 3, couleur: "or", nom: "é".repeat(99), nuit: "oui", prix: 1e9 }, chantier: { t0: "a", tf: 1, t1: 2 }, dossier: { choix: null, sig: { q: null } }, repos: { a: "z" } });
  ok(x.bati.formule === "normale" && x.bati.vocation === "famille" && x.bati.couleur === "paquebot" && x.bati.nom.length === P.NOM_MAX && x.bati.prix === 0 && x.chantier === null && x.dossier.sig.q === "?" && !Object.keys(x.repos).length && P.etat(x, T).ouverte, "une sauvegarde abîmée donne une piscine ordinaire, jamais une erreur"); }
console.log(`\n${fail ? fail + " CONTRÔLE(S) EN ÉCHEC" : "TOUT EST VERT"} — ${nOk} contrôles\n`); process.exit(fail ? 1 : 0);
