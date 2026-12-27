/* =============================================================================
   avis.js — CE QUI S'AFFICHE TOUT SEUL : LA PILE DE MESSAGES ET LE FIL (2026-12-27).
   Guillaume : « réduire le menu de notifications ou désactiver les messages défilants en un clic » ; et le 25 : « des notifications
   gênantes, qu'on doit pouvoir retirer par les paramètres ». Deux endroits : la pile du haut (`pushToast`) et le fil en bas à gauche
   (`addChat`), où les annonces du jeu défilent entre les mots des joueurs.
   ⚠️ LA RÈGLE : DANS LE DOUTE, LE MESSAGE RESTE. Coupé ou non, ce qui répond à un geste (refus, erreur, vente confirmée), une perte et la
   liaison restent à l'écran. Une ligne de la pile ne se tait que si son appel l'a DIT venu tout seul (`pushToast(msg, true)`) : un appel
   neuf qui n'y pense pas reste donc affiché, jamais l'inverse.
   Local à la machine (`localStorage`), rien ne part sur le réseau pour cet interrupteur.
   ========================================================================== */
export const CLE_AVIS = "ferme_avis_off";
export const PILE_MAX = 3;       // messages de la pile à l'écran en même temps (ils s'empilaient sans limite)
export const FIL_MAX = 8;        // lignes du fil gardées en mémoire
export const FIL_VU = 5;         // … et montrées
export const DUREE_PERSONNE = 13000, DUREE_ANNONCE = 8000;

export function lireCoupe() { try { return window.localStorage.getItem(CLE_AVIS) === "1"; } catch (e) { return false; } }
export function ecrireCoupe(v) { try { window.localStorage.setItem(CLE_AVIS, v ? "1" : "0"); } catch (e) { /* localStorage indispo */ } }

/* Une ANNONCE du jeu est signée d'un emblème seul (« ⭐ », « 🧑‍🌾 ») ; une personne, un habitant compris, d'un nom. */
export function estAnnonce(from) { return !/[\p{L}\p{N}]/u.test(String(from || "")); }

/* Les annonces qui restent même coupé : la liaison (quelqu'un arrive 🌱 ou part 👋), les pertes (⚠️ saccage, or payé ; 🐺 🩸 le loup) et la
   récompense d'une quête (🎯). Comparé sans le sélecteur de variante (U+FE0F), que certaines écritures portent et d'autres non. */
const GARDEES = new Set(["🌱", "👋", "⚠", "🐺", "🩸", "🎯"]);

const nomme = (msg, nom) => {
  const n = String(nom || "").trim(); if (n.length < 2) return false;
  return new RegExp("(^|[^\\p{L}\\p{N}])" + n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "($|[^\\p{L}\\p{N}])", "u").test(String(msg || ""));
};

/* Coupé, une ligne du fil se voit encore si : une personne l'a écrite ; c'est la réponse à MON geste (`by`, posé par l'hôte, voir
   `broadcastChat`) ; elle me nomme ; ou son emblème est de ceux qu'on garde. */
export function ligneVisible(c, coupe, moiId, moiNom) {
  if (!coupe || !estAnnonce(c.from)) return true;
  if (c.by != null && String(c.by) === String(moiId)) return true;
  if (GARDEES.has(String(c.from).replace(/\uFE0F/g, ""))) return true;
  return nomme(c.msg, moiNom);
}

/* LA PILE : un message déjà à l'écran ne s'empile pas, il revient en bas avec « ×2 » ; au-delà de `PILE_MAX`, le plus ancien venu tout seul
   part d'abord (sinon le plus ancien tout court) : une annonce ne chasse pas la réponse à un geste. */
export function ajouterMessage(liste, m) {
  const deja = liste.find((x) => x.msg === m.msg);
  const suite = liste.filter((x) => x !== deja);
  suite.push({ id: m.id, msg: m.msg, auto: !!m.auto && (!deja || deja.auto), n: deja ? deja.n + 1 : 1 });
  while (suite.length > PILE_MAX) { const i = suite.findIndex((x, k) => x.auto && k < suite.length - 1); suite.splice(i < 0 ? 0 : i, 1); }
  return suite;
}

/* LE FIL : une annonce identique ne s'empile pas non plus (deux « ok » d'un ami, si). Pour la place, ce sont les annonces qui partent d'abord :
   coupées, elles ne sont pas montrées, et ne doivent pas pousser dehors le mot d'un joueur. */
export function ajouterLigne(liste, c) {
  const deja = estAnnonce(c.from) ? liste.find((x) => x.from === c.from && x.msg === c.msg) : null;
  const suite = liste.filter((x) => x !== deja);
  suite.push(deja ? { ...c, n: (deja.n || 1) + 1 } : c);
  while (suite.length > FIL_MAX) { const i = suite.findIndex((x, k) => estAnnonce(x.from) && k < suite.length - 1); suite.splice(i < 0 ? 0 : i, 1); }
  return suite;
}
