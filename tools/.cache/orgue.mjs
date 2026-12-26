/* =============================================================================
   orgue.js — L'ORGUE DE VALLEY TOWN : SES JEUX, SA MÉCANIQUE, SES RÈGLES (2026-12-25)
   -----------------------------------------------------------------------------
   Pur : ni écran, ni son, ni réseau. Trois claviers de 54 notes (ut1 à fa5) et un pédalier de 30 (ut1 à fa3), un buffet en nid d'hirondelle
   accroché au mur nord de la nef, comme à Strasbourg. Le Positif et le Grand-Orgue sont ceux d'un facteur alsacien du temps de Bach ; le Récit
   en boîte expressive vient d'après, pour que Franck, Boëllmann ou Widor y sonnent aussi.
   LES MOTS (ceux d'un organiste) : un TIRANT ouvre un JEU ; un ACCOUPLEMENT fait descendre les touches d'un autre clavier ; une TIRASSE fait
   descendre les touches d'un clavier avec le pédalier ; une COMBINAISON rappelle une registration entière.
   ⚠️ LES ACCOUPLEMENTS SONT MÉCANIQUES : ils enfoncent VRAIMENT les touches de l'autre clavier (`Mecanique.etat`), donc ils se suivent. Avec
   Récit sur Positif et Positif sur Grand-Orgue, une touche du Grand-Orgue entraîne celle du Positif, qui entraîne celle du Récit.
   ⚠️ `div` : 0 Positif, 1 Grand-Orgue, 2 Récit, 3 Pédale — les mêmes indices que les quatre sorties de `public/orgue/tuyaux.js`.
   ========================================================================== */
import { HARMONIE } from "./orgueHarmonie.mjs";
export const POS = 0, GO = 1, REC = 2, PED = 3;
export const PLANS = [{ id: "pos", nom: "Positif", ch: "I" }, { id: "go", nom: "Grand-Orgue", ch: "II" }, { id: "rec", nom: "Récit", ch: "III" }, { id: "ped", nom: "Pédale", ch: "P" }];
export const BAS = 36, HAUT = 89, HAUT_PED = 65;                   // ut1 … fa5 ; ut1 … fa3
export const etendue = (d) => (d === PED ? [BAS, HAUT_PED] : [BAS, HAUT]);
export const dansEtendue = (d, k) => k >= BAS && k <= (d === PED ? HAUT_PED : HAUT);

/* LES JEUX. `rangs` : le rapport à la hauteur écrite (1 = huit pieds, 2 = quatre pieds, 3 = la quinte du nasard, 5 = la tierce, 0,5 = seize pieds).
   `reprises` : la composition d'une mixture change en montant (sinon ses tuyaux deviendraient plus petits qu'un ongle).
   `son` : LA FORCE QUE L'OREILLE DOIT ENTENDRE, en phones, au bas, au milieu et au haut du clavier. 2026-12-25, Guillaume : « ça doit être doux et équilibré, certaines voix ne ressortent pas du tout dans les Bach ». Mesuré : chaque jeu
   perdait 14 à 25 phones du grave à l'aigu (le dessus disparaissait), et la Trompette passait la Flûte de 27. Un facteur d'orgues harmonise tuyau par tuyau, et fait monter un peu le dessus : ici, `orgueHarmonie.js`, calculé par
   `node tools/harmoniser-orgue.mjs`. ⚠️ Changer un `son`, un rang ou un timbre oblige à le relancer (`verify-orgue` le dit). */
const PJ = [[36, [6, 8, 12, 16]], [48, [4, 6, 8, 12]], [60, [3, 4, 6, 8]], [72, [2, 3, 4, 6]], [80, [2, 2, 3, 4]]];
const CY = [[36, [16, 24, 32]], [42, [12, 16, 24]], [48, [8, 12, 16]], [54, [6, 8, 12]], [60, [6, 8, 8]], [66, [4, 6, 8]], [72, [3, 4, 6]], [80, [2, 3, 4]]];
const PP = [[36, [8, 12, 16]], [48, [6, 8, 12]], [60, [4, 6, 8]], [72, [3, 4, 6]], [80, [2, 3, 4]]];
export const JEUX = [
  // ── I. POSITIF
  { id: "p_bourdon", div: 0, nom: "Bourdon", pied: "8", fam: "bourdon", son: [55.5, 58, 60], rangs: [1] },
  { id: "p_montre", div: 0, nom: "Montre", pied: "8", fam: "principal", son: [64, 64, 63], rangs: [1] },
  { id: "p_prestant", div: 0, nom: "Prestant", pied: "4", fam: "principal", son: [60, 58, 53], rangs: [2] },
  { id: "p_flute4", div: 0, nom: "Flûte", pied: "4", fam: "cheminee", son: [51.5, 53, 51], rangs: [2] },
  { id: "p_nasard", div: 0, nom: "Nasard", pied: "2 ⅔", fam: "flute", son: [48, 48.5, 46], rangs: [3] },
  { id: "p_doublette", div: 0, nom: "Doublette", pied: "2", fam: "principal", son: [50, 48.5, 43], rangs: [4] },
  { id: "p_tierce", div: 0, nom: "Tierce", pied: "1 ⅗", fam: "flute", son: [47, 48, 45], rangs: [5] },
  { id: "p_larigot", div: 0, nom: "Larigot", pied: "1 ⅓", fam: "flute", son: [45, 44, 38], rangs: [6] },
  { id: "p_plein", div: 0, nom: "Plein-Jeu", pied: "III", fam: "principal", son: [54, 54, 50], reprises: PP },
  { id: "p_cromorne", div: 0, nom: "Cromorne", pied: "8", fam: "cromorne", son: [62, 65, 66], rangs: [1] },
  // ── II. GRAND-ORGUE
  { id: "g_bourdon16", div: 1, nom: "Bourdon", pied: "16", fam: "bourdon", son: [47, 54, 55], rangs: [0.5] },
  { id: "g_montre", div: 1, nom: "Montre", pied: "8", fam: "principal", son: [68, 67, 65], rangs: [1] },
  { id: "g_flute", div: 1, nom: "Flûte à cheminée", pied: "8", fam: "cheminee", son: [61, 60.5, 62], rangs: [1] },
  { id: "g_prestant", div: 1, nom: "Prestant", pied: "4", fam: "principal", son: [64, 61.5, 55.5], rangs: [2] },
  { id: "g_quinte", div: 1, nom: "Quinte", pied: "2 ⅔", fam: "principal", son: [52, 51, 47], rangs: [3] },
  { id: "g_doublette", div: 1, nom: "Doublette", pied: "2", fam: "principal", son: [57, 52.5, 43], rangs: [4] },
  { id: "g_cornet", div: 1, nom: "Cornet", pied: "V", fam: "flute", son: [62, 62, 63], rangs: [1, 2, 3, 4, 5], de: 60 },
  { id: "g_fourniture", div: 1, nom: "Fourniture", pied: "IV", fam: "principal", son: [55, 52, 45], reprises: PJ },
  { id: "g_cymbale", div: 1, nom: "Cymbale", pied: "III", fam: "principal", son: [49, 50, 47], reprises: CY },
  { id: "g_trompette", div: 1, nom: "Trompette", pied: "8", fam: "trompette", son: [67, 70, 70], rangs: [1] },
  { id: "g_clairon", div: 1, nom: "Clairon", pied: "4", fam: "trompette", son: [63, 63, 57], rangs: [2] },
  // ── III. RÉCIT (dans sa boîte expressive)
  { id: "r_flute", div: 2, nom: "Flûte traversière", pied: "8", fam: "flute", son: [57, 59.5, 61.5], rangs: [1] },
  { id: "r_gambe", div: 2, nom: "Viole de gambe", pied: "8", fam: "gambe", son: [60, 62, 62], rangs: [1] },
  { id: "r_celeste", div: 2, nom: "Voix céleste", pied: "8", fam: "gambe", son: [59, 60, 60], rangs: [1], de: 48, celeste: 9 },
  { id: "r_octave", div: 2, nom: "Flûte octaviante", pied: "4", fam: "flute", son: [52, 53.5, 51.5], rangs: [2] },
  { id: "r_octavin", div: 2, nom: "Octavin", pied: "2", fam: "flute", son: [49, 48, 43], rangs: [4] },
  { id: "r_hautbois", div: 2, nom: "Basson-Hautbois", pied: "8", fam: "hautbois", son: [62, 65, 66], rangs: [1] },
  { id: "r_voix", div: 2, nom: "Voix humaine", pied: "8", fam: "voix", son: [60, 63, 64], rangs: [1] },
  { id: "r_trompette", div: 2, nom: "Trompette harmonique", pied: "8", fam: "trompette", son: [67, 70, 71], rangs: [1] },
  // ── PÉDALE
  { id: "q_soubasse", div: 3, nom: "Soubasse", pied: "16", fam: "bourdon", son: [46.5, 51.5, 52.5], rangs: [0.5] },
  { id: "q_contre", div: 3, nom: "Contrebasse", pied: "16", fam: "principal", son: [54, 60, 61], rangs: [0.5] },
  { id: "q_basse", div: 3, nom: "Basse", pied: "8", fam: "principal", son: [59, 60, 61], rangs: [1] },
  { id: "q_bourdon", div: 3, nom: "Bourdon", pied: "8", fam: "bourdon", son: [54, 55, 56], rangs: [1] },
  { id: "q_flute", div: 3, nom: "Flûte", pied: "4", fam: "flute", son: [51, 51.5, 51.5], rangs: [2] },
  { id: "q_bombarde", div: 3, nom: "Bombarde", pied: "16", fam: "bombarde", son: [71, 73, 72], rangs: [0.5] },
  { id: "q_trompette", div: 3, nom: "Trompette", pied: "8", fam: "trompette", son: [64, 66, 66], rangs: [1] },
  { id: "q_clairon", div: 3, nom: "Clairon", pied: "4", fam: "trompette", son: [60, 61, 60], rangs: [2] },
];
for (const j of JEUX) j.h = HARMONIE[j.id] || [0, 0, 0, 0, 0];   // en décibels, aux cinq touches de `PALIERS`
export const PALIERS = [[36, 48, 60, 72, 84], [36, 43, 50, 57, 64]];   // les claviers ; le pédalier
export const NJ = JEUX.length, INDEX = Object.fromEntries(JEUX.map((j, i) => [j.id, i]));

/* LES TIRANTS QUI NE SONT PAS DES JEUX. Un accouplement : `de` (le clavier qu'on joue) entraîne `vers`. */
export const ACCOUPLEMENTS = [
  { id: "a_pos_go", nom: "Positif sur G.-O.", ch: "I / II", de: GO, vers: POS }, { id: "a_rec_go", nom: "Récit sur G.-O.", ch: "III / II", de: GO, vers: REC }, { id: "a_rec_pos", nom: "Récit sur Positif", ch: "III / I", de: POS, vers: REC },
  { id: "t_pos", nom: "Tirasse Positif", ch: "I / P", de: PED, vers: POS }, { id: "t_go", nom: "Tirasse G.-O.", ch: "II / P", de: PED, vers: GO }, { id: "t_rec", nom: "Tirasse Récit", ch: "III / P", de: PED, vers: REC },
];
/* Le tremblant du Positif et du Récit ; l'ÉTOILE SONNANTE (Zimbelstern, une étoile qui tourne au faîte du buffet en agitant des grelots, chère aux
   orgues du nord que Bach a joués) ; le ROSSIGNOL (deux petits tuyaux renversés dans l'eau). */
export const ACCESSOIRES = [{ id: "x_trem_pos", nom: "Tremblant doux", ch: "I", trem: POS }, { id: "x_trem_rec", nom: "Tremblant", ch: "III", trem: REC }, { id: "x_etoile", nom: "Étoile sonnante", ch: "✶" }, { id: "x_rossignol", nom: "Rossignol", ch: "♪" }];
export const TIRANTS = [...JEUX.map((j) => j.id), ...ACCOUPLEMENTS.map((a) => a.id), ...ACCESSOIRES.map((a) => a.id)], RANG_T = Object.fromEntries(TIRANTS.map((t, i) => [t, i]));

/* LES TEMPÉRAMENTS, en cents depuis ut. Bach accordait « bien tempéré », pas égal : les tons gardent chacun leur couleur. */
export const TEMPERAMENTS = [
  { id: "werck", nom: "Werckmeister III", an: "1691", c: [0, 90.225, 192.18, 294.135, 390.225, 498.045, 588.27, 696.09, 792.18, 888.27, 996.09, 1092.18] },
  { id: "kirn", nom: "Kirnberger III", an: "1779", c: [0, 90.225, 193.157, 294.135, 386.314, 498.045, 590.224, 696.578, 792.18, 889.735, 996.09, 1088.269] },
  { id: "vallotti", nom: "Vallotti", an: "v. 1754", c: [0, 94.135, 196.09, 298.045, 392.18, 501.955, 592.18, 698.045, 796.09, 894.135, 1000, 1090.225] },
  { id: "meso", nom: "Mésotonique ¼", an: "v. 1523", c: [0, 76.049, 193.157, 310.265, 386.314, 503.422, 579.471, 696.578, 772.627, 889.735, 1006.843, 1082.892] },
  { id: "egal", nom: "Égal", an: "XIXᵉ", c: [0, 100, 200, 300, 400, 500, 600, 700, 800, 900, 1000, 1100] },
];
export const DIAPASONS = [{ id: "440", hz: 440 }, { id: "415", hz: 415 }, { id: "465", hz: 466 }];

/* LES REGISTRATIONS TOUTES FAITES : celles qu'un organiste nomme. Chacune remplace TOUS les tirants, comme une combinaison ajustable. */
export const REGISTRATIONS = [
  { id: "fonds", nom: "Fonds doux", t: ["g_flute", "p_bourdon", "r_flute", "r_gambe", "q_soubasse", "q_bourdon"] },
  { id: "trio", nom: "Trio", t: ["g_flute", "g_prestant", "p_bourdon", "p_flute4", "p_nasard", "p_doublette", "r_flute", "r_octave", "q_soubasse", "q_bourdon", "q_flute"] },
  { id: "plein", nom: "Plein-jeu", t: ["g_bourdon16", "g_montre", "g_prestant", "g_doublette", "g_fourniture", "g_cymbale", "p_montre", "p_prestant", "p_doublette", "p_plein", "q_contre", "q_soubasse", "q_basse", "q_flute", "a_pos_go"] },
  { id: "organo", nom: "Organo pleno", t: ["g_bourdon16", "g_montre", "g_prestant", "g_quinte", "g_doublette", "g_fourniture", "p_montre", "p_prestant", "p_doublette", "p_plein", "q_contre", "q_soubasse", "q_basse", "q_flute", "q_bombarde", "q_trompette", "a_pos_go"] },
  { id: "tierce", nom: "Tierce en taille", t: ["p_bourdon", "p_prestant", "p_nasard", "p_doublette", "p_tierce", "g_bourdon16", "g_flute", "q_soubasse", "q_basse", "q_bourdon"] },
  { id: "cromorne", nom: "Cromorne en récit", t: ["p_cromorne", "p_bourdon", "g_flute", "r_flute", "q_soubasse", "q_bourdon"] },
  { id: "cornet", nom: "Cornet et fonds", t: ["g_cornet", "g_flute", "p_bourdon", "p_flute4", "q_soubasse", "q_bourdon"] },
  { id: "voix", nom: "Voix humaine", t: ["r_voix", "r_flute", "x_trem_rec", "g_flute", "p_bourdon", "q_soubasse", "q_bourdon"] },
  { id: "celeste", nom: "Voix céleste", t: ["r_gambe", "r_celeste", "g_flute", "p_bourdon", "q_soubasse", "a_rec_go"] },
  { id: "grand", nom: "Grand-jeu", t: ["g_trompette", "g_clairon", "g_cornet", "g_prestant", "p_cromorne", "p_prestant", "p_tierce", "p_nasard", "p_bourdon", "q_contre", "q_basse", "q_flute", "q_trompette", "q_clairon", "q_bombarde", "a_pos_go"] },
  { id: "tutti", nom: "Tutti", t: ["g_bourdon16", "g_montre", "g_flute", "g_prestant", "g_quinte", "g_doublette", "g_fourniture", "g_cymbale", "g_cornet", "g_trompette", "g_clairon", "p_montre", "p_bourdon", "p_prestant", "p_doublette", "p_plein", "p_cromorne", "r_flute", "r_gambe", "r_octave", "r_octavin", "r_hautbois", "r_trompette", "q_contre", "q_soubasse", "q_basse", "q_flute", "q_bombarde", "q_trompette", "q_clairon", "a_pos_go", "a_rec_go", "a_rec_pos", "t_go"] },
  /* 2026-12-25 — POUR LA POLYPHONIE. Deux mains sur deux claviers : deux COULEURS, pas deux fois la même flûte. Une fugue : pas de seize pieds aux mains (il descend dans la pédale) ni de cymbale (ses reprises remettent toutes les
     voix à la même hauteur : le dessus s'y perdait). */
  { id: "chant", nom: "Chant et réponse", t: ["g_montre", "p_bourdon", "p_flute4", "q_soubasse", "q_bourdon"] },
  { id: "fugue", nom: "Fugue claire", t: ["g_montre", "g_prestant", "g_doublette", "g_fourniture", "q_contre", "q_basse", "q_flute", "q_trompette"] },
  { id: "clair", nom: "Principaux", t: ["g_montre", "g_prestant", "g_doublette", "q_contre", "q_basse", "q_flute"] },
];
export const registration = (id) => (REGISTRATIONS.find((r) => r.id === id) || REGISTRATIONS[0]).t;
/* Une registration tient en un nombre par tranche de 24 tirants : c'est ce qui voyage et ce qui se garde. ⚠️ Pas de décalage au-delà de 31 bits. */
export const coder = (S) => { const r = []; TIRANTS.forEach((t, i) => { const k = Math.floor(i / 24); r[k] = r[k] || 0; if (S.has(t)) r[k] += Math.pow(2, i % 24); }); return r; };
export const decoder = (L) => new Set(TIRANTS.filter((t, i) => { const v = Math.floor(+(L || [])[Math.floor(i / 24)] || 0); return Math.floor(v / Math.pow(2, i % 24)) % 2 === 1; }));

/* =============================================================================
   LA MÉCANIQUE : des touches jouées (par qui que ce soit) aux soupapes ouvertes.
   `sources` : qui tient quoi ("moi", "lui", "piece") ; une touche reste enfoncée tant que quelqu'un la tient.
   ========================================================================== */
export function creerMecanique(emet) {
  const tirants = new Set(), tenues = Array.from({ length: 4 }, () => new Map());      // plan → touche → Set des sources
  let bas = Array.from({ length: 4 }, () => new Set());                                 // ce qui est VRAIMENT enfoncé, accouplements compris
  const jeux = JEUX.map(() => false), trem = {};
  function enfoncees() {
    const R = tenues.map((M) => new Set(M.keys())), A = ACCOUPLEMENTS.filter((a) => tirants.has(a.id));
    /* La pédale d'abord, puis le Grand-Orgue, puis le Positif : dans cet ordre une seule passe suffit à suivre toute la chaîne (le Récit n'entraîne rien). */
    for (const d of [PED, GO, POS]) for (const a of A) if (a.de === d) for (const k of R[d]) if (dansEtendue(a.vers, k)) R[a.vers].add(k);
    return R;
  }
  function rafraichir() {
    const R = enfoncees(); for (let d = 0; d < 4; d++) { for (const k of bas[d]) if (!R[d].has(k)) emet({ t: "touche", d, k, on: 0 }); for (const k of R[d]) if (!bas[d].has(k)) emet({ t: "touche", d, k, on: 1 }); }
    bas = R;
  }
  function touche(d, k, on, qui = "moi") {
    if (!dansEtendue(d, k)) return false; const M = tenues[d]; let S = M.get(k);
    if (on) { if (!S) M.set(k, (S = new Set())); if (S.has(qui)) return false; S.add(qui); } else { if (!S || !S.delete(qui)) return false; if (!S.size) M.delete(k); }
    rafraichir(); return true;
  }
  function relacher(qui) { for (const M of tenues) for (const [k, S] of [...M]) if (!qui || S.has(qui)) { if (qui) S.delete(qui); else S.clear(); if (!S.size) M.delete(k); } rafraichir(); }
  function tirer(id, on) {
    if (!(id in RANG_T) || tirants.has(id) === !!on) return false; if (on) tirants.add(id); else tirants.delete(id);
    const i = INDEX[id]; if (i != null) { jeux[i] = !!on; emet({ t: "jeu", j: i, on: on ? 1 : 0 }); } else { const x = ACCESSOIRES.find((a) => a.id === id); if (x && x.trem != null) { trem[x.trem] = !!on; emet({ t: "trem", d: x.trem, on: on ? 1 : 0 }); } else if (x) emet({ t: "acc", id, on: on ? 1 : 0 }); else rafraichir(); }
    return true;
  }
  /* Rappeler une combinaison : rend la liste des tirants qui ont bougé (l'écran les anime, on entend leur claquement). */
  function rappeler(L) { const V = L instanceof Set ? L : new Set(L), B = []; for (const t of TIRANTS) if (tirants.has(t) !== V.has(t)) { tirer(t, V.has(t)); B.push(t); } return B; }
  return { tirants, touche, relacher, tirer, rappeler, etat: () => bas, tenues, juste: () => ({ t: "oublie", bas: bas.map((B) => [...B]), jeux: jeux.map((on) => (on ? 1 : 0)) }), tout: () => { const L = [{ t: "silence" }]; JEUX.forEach((_, i) => L.push({ t: "jeu", j: i, on: jeux[i] ? 1 : 0 })); for (let d = 0; d < 4; d++) for (const k of bas[d]) L.push({ t: "touche", d, k, on: 1 }); for (const d of [POS, REC]) L.push({ t: "trem", d, on: trem[d] ? 1 : 0 }); return L; } };
}

/* LE CLAVIER DE L'ORDINATEUR, par `code` physique (donc le même geste en AZERTY et en QWERTY). Deux rangées par main : les blanches en bas, les noires
   au-dessus, comme sous les doigts. Les deux rangées du haut commencent à l'ut de la main droite, celles du bas à l'ut de la main gauche. */
export const RANGEE_HAUT = ["KeyQ", "Digit2", "KeyW", "Digit3", "KeyE", "KeyR", "Digit5", "KeyT", "Digit6", "KeyY", "Digit7", "KeyU", "KeyI", "Digit9", "KeyO", "Digit0", "KeyP", "BracketLeft", "Equal", "BracketRight"];
export const RANGEE_BAS = ["KeyZ", "KeyS", "KeyX", "KeyD", "KeyC", "KeyV", "KeyG", "KeyB", "KeyH", "KeyN", "KeyJ", "KeyM", "Comma", "KeyL", "Period", "Semicolon", "Slash"];
export const demiTon = (code) => { let i = RANGEE_HAUT.indexOf(code); if (i >= 0) return ["haut", i]; i = RANGEE_BAS.indexOf(code); return i >= 0 ? ["bas", i] : null; };
export const NOIRE = (k) => [1, 3, 6, 8, 10].includes(((k % 12) + 12) % 12);
/* Le rang d'une touche parmi les blanches (pour la dessiner) : ut1 = 0. Une noire rend le rang de la blanche à sa gauche + 0,5. */
export const rangBlanche = (k) => { const o = Math.floor((k - BAS) / 12), d = (k - BAS) % 12; return o * 7 + [0, 0.5, 1, 1.5, 2, 3, 3.5, 4, 4.5, 5, 5.5, 6][d]; };
export const NOMS = ["ut", "ut♯", "ré", "mi♭", "mi", "fa", "fa♯", "sol", "sol♯", "la", "si♭", "si"], nomNote = (k) => NOMS[k % 12] + (Math.floor(k / 12) - 2);

/* Ce qu'un message MIDI veut dire ici : le canal choisit le clavier (1 : Grand-Orgue, 2 : Positif, 3 : Récit, 4 et au-delà : Pédale), sauf si
   l'organiste a assigné l'appareil (`cible`). ⚠️ La vélocité est ignorée, exprès : une touche d'orgue est ouverte ou fermée. */
export const CANAUX = [GO, POS, REC, PED];
export function lireMidi(oct, cible) {
  const [s, a, b] = oct, c = s & 15, t = s & 240, d = cible != null ? cible : c < 4 ? CANAUX[c] : PED;
  if (t === 144 && b > 0) return { on: 1, d, k: a }; if (t === 128 || (t === 144 && !b)) return { on: 0, d, k: a };
  if (t === 176 && (a === 11 || a === 7 || a === 1)) return { boite: b / 127 }; if (t === 176 && a === 64) return { tourne: b > 63 }; if (t === 192) return { comb: a }; return null;
}
