/* =============================================================================
   piscineProjet.js — LE DOSSIER DE LA PISCINE (2026-12-24), PUR : CE QU'ON DÉCIDE CHEZ LE MAIRE, QUI SIGNE, CE QUE LE CHANTIER FAIT.
   -----------------------------------------------------------------------------
   Guillaume, le 2026-12-24 : « ouvre la piscine sur commande spécifique et unanime des habitants, pas de passage à la mairie = pas de
   chantier » ; « discussion avec le maire qui permet de décider ce qu'on veut faire de la piscine ». Ses quatre réponses :
   · QUI SIGNE : les joueurs EN LIGNE, chacun à la mairie ; seul dans la ferme, une signature suffit.
   · QUOI : la formule, la vocation, les couleurs, le nom, les horaires et l'entrée ; « toutes ces décisions pourront être revues ».
   · LE TEMPS : rapide (deux jours, incomplète), normale, ou grand chantier (la version la plus aboutie d'emblée).
   · LE MAIRE : une conversation sans échec, et c'est la mairie qui paie.

   L'ÉTAT (`shared.piscine`, un champ de plus dans le JSON de `ferme_saves` : aucune migration SQL) :
     { bati, chantier, dossier, repos }   ou `null` tant que personne n'est allé voir le maire.
     bati     ce qui est décidé : { formule, vocation, couleur, nom, nuit, prix }
     chantier { t0, tf, t1, avant } : du premier coup de pelle (`t0`) à la fin (`t1`) ; fermée au public jusqu'à `tf` ; `avant` : ce que
              c'était (null : on construit). ⚠️ On le garde une fois fini : l'ouverture se fête, et sa date se lit ici.
     dossier  ce qu'on propose : { choix, par, nom, sig: { id: nom } }
   ⚠️ TOUT CE QUI SE VOIT SE DÉDUIT DE CES DATES (`etat`) : l'étape du bâtiment, les salles ouvertes, l'équipement. Aucun message pendant les travaux.
   ⚠️ DES DATES ABSOLUES, À L'HEURE DE L'HÔTE : la règle « ne jamais comparer deux horloges » vise des secondes ; un chantier dure des jours, et une
   horloge en retard d'une minute ouvre la piscine une minute plus tard chez elle.
   `tools/verify-piscine-projet.mjs` tient tout cela.
   ========================================================================== */
export const JOUR = 24 * 3600 * 1000;
export const OUVERTE = 6;

/* Les formules : la durée réelle, en jours. Passer de l'une à l'autre coûte la DIFFÉRENCE : commencer vite ne se paie jamais. */
export const FORMULES = [
  { id: "rapide", jours: 2, or: 6000, ferme: ["thermes", "tour", "tobo"] },
  { id: "normale", jours: 5, or: 12000, ferme: [] },
  { id: "grande", jours: 10, or: 24000, ferme: [], equip: true },
];
export const formule = (id) => FORMULES.find((f) => f.id === id) || FORMULES[1];
export const VOCATIONS = ["sport", "famille", "thermes"];
/* Les couleurs : `pal`, le suffixe des images ("" : celles de toujours) ; `c`, ce qu'on en montre (mur, bandeau, accent). */
export const COULEURS = [
  { id: "paquebot", pal: "", c: ["#efe2c4", "#2f8f8d", "#c8402e"] },
  { id: "corail", pal: "corail", c: ["#f2c4b0", "#5fb79c", "#d8335a"] },
  { id: "minuit", pal: "minuit", c: ["#dfe6ee", "#27467f", "#e6aa32"] },
];
export const couleur = (id) => COULEURS.find((c) => c.id === id) || COULEURS[0];
export const PRIX = [0, 2, 5];                       // l'entrée, en or
export const NOM_MAX = 26, REFAIRE = 1, REFAIRE_OR = 1500;   // repeindre ou changer d'équipement : un jour, fermée
export const JOURNEE = { ouvre: 420, ferme: 1320 };   // 7 h – 22 h, l'heure du jeu
export const DEFAUT = { formule: "normale", vocation: "famille", couleur: "paquebot", nom: "", nuit: true, prix: 0 };

/* ── LIRE ET NETTOYER ─────────────────────────────────────────────────── */
export const nomPropre = (n) => String(n == null ? "" : n).replace(/[\u0000-\u001f\u007f<>]/g, "").replace(/\s+/g, " ").trim().slice(0, NOM_MAX).trim();
export function choixPropre(c, base = DEFAUT) {
  const q = c && typeof c === "object" ? c : {}, un = (v, L, d) => (L.includes(v) ? v : d);
  return { formule: un(q.formule, FORMULES.map((f) => f.id), base.formule), vocation: un(q.vocation, VOCATIONS, base.vocation), couleur: un(q.couleur, COULEURS.map((k) => k.id), base.couleur),
    nom: q.nom == null ? base.nom : nomPropre(q.nom), nuit: typeof q.nuit === "boolean" ? q.nuit : base.nuit, prix: un(q.prix, PRIX, base.prix) };
}
export const memesChoix = (a, b) => memes(a, b);
const memes = (a, b) => ["formule", "vocation", "couleur", "nom", "nuit", "prix"].every((k) => a[k] === b[k]);
const sigPropre = (s) => { const r = {}; for (const [k, v] of Object.entries(s && typeof s === "object" ? s : {}).slice(0, 12)) r[String(k)] = String(v || "?").slice(0, 16); return r; };
/* D'une sauvegarde, d'un instantané ou de rien : un état sain, ou `null` (la prairie). */
export function migrer(p) {
  if (!p || typeof p !== "object") return null;
  const bati = p.bati && typeof p.bati === "object" ? choixPropre(p.bati) : null, k = p.chantier, n = (v) => Number.isFinite(+v);
  const chantier = bati && k && n(k.t0) && n(k.tf) && n(k.t1) && +k.t1 >= +k.t0 ? { t0: +k.t0, tf: Math.min(+k.tf, +k.t1), t1: +k.t1, avant: k.avant && typeof k.avant === "object" ? choixPropre(k.avant) : null } : null;
  const sig = p.dossier ? sigPropre(p.dossier.sig) : {}, dossier = p.dossier && Object.keys(sig).length ? { choix: choixPropre(p.dossier.choix), par: String(p.dossier.par || ""), nom: String(p.dossier.nom || "?").slice(0, 16), sig } : null;
  const repos = {}; for (const [id, j] of Object.entries((p.repos && typeof p.repos === "object" && p.repos) || {}).slice(0, 12)) if (n(j)) repos[id] = +j;
  return bati || dossier ? { bati, chantier, dossier, repos } : null;
}

/* ── CE QU'ON VOIT À CET INSTANT ──────────────────────────────────────────
   etape    0 la prairie, 1 à 5 le chantier, 6 finie ; pendant une rénovation qui ferme les portes, l'étape 5 (les finitions)
   ouverte  on peut entrer (aux horaires près)
   travaux  null, "neuf" (on construit), "ferme" (on refait, porte close) ou "agrandit" (ouverte, des salles encore closes)
   fermes   les parties encore en travaux ; equip : l'équipement en place ; reste : les millisecondes avant la fin (ou la réouverture)  */
export function etat(p, ms) {
  const b = p && p.bati; if (!b) return { etape: 0, ouverte: false, travaux: null, fermes: [], equip: null, pal: "", couleur: "paquebot", vocation: null, nom: "", nuit: true, prix: 0, reste: 0, fin: 0, neuve: false };
  const k = p.chantier, en = !!k && ms < k.t1, neuf = en && !k.avant, clos = en && ms < k.tf, agrandit = en && !neuf && !clos;
  const vue = en && k.avant ? { ...b, formule: k.avant.formule } : b, F = formule(vue.formule);
  let etape = OUVERTE; if (neuf) etape = Math.max(1, Math.min(5, 1 + Math.floor(((ms - k.t0) / Math.max(1, k.t1 - k.t0)) * 5))); else if (clos) etape = 5;
  const fin = !k ? 0 : clos && !neuf ? k.tf : k.t1;
  return { etape, ouverte: etape === OUVERTE, travaux: neuf ? "neuf" : clos ? "ferme" : agrandit ? "agrandit" : null, fermes: neuf ? [] : F.ferme, equip: !neuf && F.equip ? b.vocation : null, pal: couleur(b.couleur).pal, couleur: b.couleur, vocation: b.vocation,
    nom: b.nom, nuit: b.nuit, prix: b.prix, reste: en ? Math.max(0, fin - ms) : 0, fin, neuve: !!k && !k.avant && ms >= k.t1 && ms < k.t1 + 9 * JOUR };
}
/* La part faite du chantier en cours (la barre de l'affiche). */
export const avance = (p, ms) => { const k = p && p.chantier; return !k ? (p && p.bati ? 1 : 0) : Math.max(0, Math.min(1, (ms - k.t0) / Math.max(1, k.t1 - k.t0))); };
/* Peut-on pousser la porte à cette minute du jeu ? (`min` peut dépasser 1440 : la nuit du même jour) */
export function porteOuverte(e, min) { if (!e.ouverte) return false; const m = ((min % 1440) + 1440) % 1440; return e.nuit || (m >= JOURNEE.ouvre && m < JOURNEE.ferme); }

/* ── CE QUE DES CHOIX DEMANDENT ───────────────────────────────────────────
   Les jours de travaux, et ceux où la porte est close. Le nom, les horaires et l'entrée s'appliquent à la signature. */
export function devis(p, choix) {
  const b = p && p.bati; if (!b) { const j = formule(choix.formule).jours; return { jours: j, ferme: j, neuf: true }; }
  const plus = Math.max(0, formule(choix.formule).jours - formule(b.formule).jours);
  const refaire = choix.couleur !== b.couleur || (choix.vocation !== b.vocation && formule(choix.formule).equip && formule(b.formule).equip) ? REFAIRE : 0;
  return { jours: Math.max(plus, refaire), ferme: refaire, neuf: false };
}
/* Le devis, en or : ce que la mairie paie (sa réponse : « la mairie paie ») ; il s'affiche barré, rien n'est jamais pris dans la caisse commune. */
export function cout(p, choix) { const b = p && p.bati, d = devis(p, choix); return !b ? formule(choix.formule).or : Math.max(0, formule(choix.formule).or - formule(b.formule).or) + (d.ferme ? REFAIRE_OR : 0); }
/* Pourquoi on ne peut pas signer cela : "rien" (rien ne change), "moins" (on ne démolit pas), "chantier" (on attend la fin des travaux), ou null. */
export function refus(p, choix, ms) {
  const b = p && p.bati; if (!b) return null;
  if (memes(b, choix)) return "rien";
  if (formule(choix.formule).jours < formule(b.formule).jours) return "moins";
  if (p.chantier && ms < p.chantier.t1 && (devis(p, choix).jours > 0 || choix.vocation !== b.vocation)) return "chantier";
  return null;
}

/* ── SIGNER ───────────────────────────────────────────────────────────────
   L'hôte seul appelle ceci. `enLigne` : les ids des joueurs connectés. Un dossier à la fois ; en changer les choix efface les AUTRES signatures (on
   ne signe pas pour quelqu'un). L'unanimité se juge à l'instant d'une signature, jamais au départ d'un joueur : un ami qui ferme son
   ordinateur ne lance pas un chantier. Une signature reste au dossier pendant l'absence de qui l'a donnée.
   Rend { p, ev } : "ouvert", "change", "signe" (il manque du monde), "chantier" (tout le monde a signé, les travaux commencent),
   "applique" (tout le monde a signé, c'est déjà fait), ou { p, non: raison }. */
export function manque(p, enLigne) { const s = (p && p.dossier && p.dossier.sig) || {}; return enLigne.map(String).filter((id) => !s[id]); }
export function signer(p0, { id, nom, choix }, enLigne, ms) {
  const p = migrer(p0) || { bati: null, chantier: null, dossier: null, repos: {} }, c = choixPropre(choix, p.bati || DEFAUT), moi = String(id), n = String(nom || "?").slice(0, 16);
  const non = refus(p, c, ms); if (non) return { p: migrer(p), non };
  const d = p.dossier; let ev = "signe", dossier;
  if (!d || !memes(d.choix, c)) { ev = d ? "change" : "ouvert"; dossier = { choix: c, par: moi, nom: n, sig: { [moi]: n } }; } else dossier = { ...d, sig: { ...d.sig, [moi]: n } };
  const q = { ...p, dossier }; if (manque(q, enLigne).length) return { p: q, ev };
  const D = devis(p, c), fini = { bati: c, dossier: null, repos: p.repos };
  if (!D.jours) return { p: { ...fini, chantier: p.chantier }, ev: "applique" };
  return { p: { ...fini, chantier: { t0: ms, tf: ms + D.ferme * JOUR, t1: ms + D.jours * JOUR, avant: p.bati } }, ev: "chantier" };
}
/* Reprendre sa signature ; la dernière partie, le dossier est retiré. */
export function retirer(p0, id) {
  const p = migrer(p0); if (!p || !p.dossier || !p.dossier.sig[String(id)]) return p;
  const sig = { ...p.dossier.sig }; delete sig[String(id)]; return migrer({ ...p, dossier: { ...p.dossier, sig } });
}

/* ── L'ENTRÉE ─────────────────────────────────────────────────────────────
   Payante, elle rapporte à la caisse commune (sa réponse : « au profit de la caisse commune ») ; ce sont les gens de la ville qui paient, pas les
   joueurs (leur caisse est la caisse). Plus elle est chère, moins on vient : deux pièces rapportent autant de monde ou presque, cinq rapportent
   un peu plus avec des bassins plus vides. */
export const VISITES = { 0: 18, 2: 14, 5: 8 };
export function recette(e) { return e.ouverte && e.prix > 0 ? (VISITES[e.prix] - (e.fermes.length ? 3 : 0) + (e.equip ? 3 : 0) + (e.nuit ? 2 : 0)) * e.prix : 0; }
/* Le tour des thermes, sur les pierres chaudes : de l'énergie, une fois par jour du jeu. Rend le nouvel état, ou null. */
export const REPOS = 45;
export function reposer(p0, id, jour, ms) { const p = migrer(p0), e = etat(p, ms); if (!p || !e.ouverte || e.equip !== "thermes" || p.repos[String(id)] === jour) return null; return { ...p, repos: { ...p.repos, [String(id)]: jour } }; }
