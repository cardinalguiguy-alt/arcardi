/* =============================================================================
   tuyaux.js — LE SON DE L'ORGUE, TUYAU PAR TUYAU (2026-12-25)
   -----------------------------------------------------------------------------
   Un processeur audio (AudioWorklet) : ce fichier est servi TEL QUEL par le site (`/orgue/tuyaux.js`), il n'est pas compilé, donc aucun `import`.
   Le banc (`tools/verify-orgue.mjs`) charge le même fichier dans Node et rend du son sans navigateur.
   CE QUI EST FIDÈLE, ET POURQUOI C'EST FAIT AINSI :
   · une touche ouvre une SOUPAPE, un tirant ouvre une RANGÉE : un tuyau parle quand les deux sont ouverts, et un tuyau appelé deux fois (par sa
     touche et par un accouplement) ne parle qu'une fois ;
   · aucune vélocité : la force du geste ne change rien au son, seule la registration (et la boîte expressive du Récit) la change ;
   · un tuyau à bouche ne démarre pas d'un coup : un crachement (souffle et harmoniques 2 et 3), puis le fondamental ; les graves parlent plus tard ;
   · le VENT est partagé : un grand accord fait plier la pression, qui oscille en revenant (le soufflet a une masse). La hauteur suit ;
   · on coupe la soufflerie, le réservoir se vide, et l'orgue s'éteint en baissant ; un souffleur (l'autre joueur) peut le tenir en vie à la pompe ;
   · la DOUCEUR (Guillaume, 2026-12-25 : « une belle profondeur et douceur de son ») : des fonds ronds, un parler lent, des seize pieds qui portent, des
     mixtures qui s'effacent dans l'aigu ; mesuré par `tools/verify-orgue.mjs` (le centre du spectre), à juger à l'oreille ;
   · les tuyaux sont rangés en deux côtés, ut et ut dièse : deux notes voisines sonnent d'un côté puis de l'autre.
   ⚠️ LE TEMPS EST CELUI DU BLOC (128 échantillons, 2,7 ms) : assez fin pour l'oreille, et l'enveloppe est interpolée dans le bloc (aucun clic).
   ========================================================================== */
(function () {
  "use strict";
  const N = 2048, MASQUE = N - 1, NB = 16384, PER = 64, TAU = Math.PI * 2, DIVS = 4;
  /* COMBIEN DE TUYAUX À LA FOIS (2026-12-25, Guillaume : « plus de dix notes simultanées »). Dix notes au tutti en ouvrent 329, vingt-quatre 780 : à 760, les dernières
     notes d'un grand accord à deux se taisaient. 1400 tient trente-quatre notes avec TOUT tiré (1292). Au-delà de `DENSE`, un tuyau qu'on a lâché est rendu dès qu'il est
     couvert par les autres (−46 dB au lieu de −74) : c'est ce qui garde le calcul léger quand on joue vite et fort. */
  const NMAX = 1400, DENSE = 520, VEILLE = 6;      // `VEILLE` : les secondes sans nouvelles du jeu (il en donne une par seconde tant que quelque chose sonne, `orgueJeu.js`)
  let graine = 20261225; const alea = () => { graine = (Math.imul(graine, 1664525) + 1013904223) >>> 0; return graine / 4294967296; };
  const db = (d) => Math.pow(10, d / 20);
  /* LES TIMBRES : le niveau de l'harmonique h d'un tuyau de fréquence f. Un tuyau aigu est plus pauvre qu'un grave (la taille ne suit pas la longueur). */
  const formant = (f, F, largeur) => Math.exp(-Math.pow(Math.log2(f / F) / largeur, 2));
  const SPECTRE = {
    principal: (h, f) => { const p = 1.42 + 0.24 * Math.max(0, Math.log2(f / 130)) + 0.30 * Math.max(0, Math.log2(100 / f)); /* sous 100 Hz, un gros tuyau de bois ou d'étain est rond : sans ce terme, la Contrebasse frôlait la dent de scie */ return Math.pow(h, -p) * (h === 1 ? 1.05 : h === 2 ? 1.05 : 1) * Math.exp(-h * f / 5200); },
    flute: (h, f) => (h === 1 ? 1 : h === 2 ? 0.17 : h === 3 ? 0.055 : 0.028 * Math.pow(h / 4, -2.4)) * Math.exp(-h * f / 5200),
    /* ⚠️ 2026-12-25, Guillaume : « un buzzing sound, on dirait un mauvais synthé qui grésille, qui gâche les basses ». Les harmoniques PAIRES valaient 0,013 quel que soit leur rang : au seize pieds, une centaine
       d'aigus égaux, donc un train d'impulsions, sous presque toutes les pièces. TOUT terme d'un spectre doit décroître avec `h`. */
    bourdon: (h, f) => (h === 1 ? 1 : h % 2 ? (h === 3 ? 0.155 : h === 5 ? 0.045 : 0.018 * Math.pow(h / 7, -2)) : 0.013 * Math.pow(h / 2, -2)) * Math.exp(-h * f / 6500),
    cheminee: (h, f) => (h === 1 ? 1 : h === 2 ? 0.05 : h === 3 ? 0.15 : h === 5 ? 0.085 : h === 6 ? 0.03 : 0.018 * Math.pow(h / 4, -1.8)) * Math.exp(-h * f / 7500),
    gambe: (h, f) => (h === 1 ? 0.80 : h === 2 ? 0.85 : 0.85 * Math.pow(h / 2, -1.25)) * Math.exp(-h * f / 5000),
    trompette: (h, f) => { const q = h * f; return (h === 1 ? 0.62 : 1) / Math.sqrt(1 + Math.pow(q / 1020, 3.6)) * (1 + 0.35 * formant(q, 900, 0.7)); },
    bombarde: (h, f) => { const q = h * f; return (h === 1 ? 0.8 : 1) / Math.sqrt(1 + Math.pow(q / 320, 3.7)) * (1 + 0.35 * formant(q, 420, 0.8)); },
    cromorne: (h, f) => { const q = h * f, F = 900 * Math.min(1, Math.pow(f / 200, 0.45)); return (h % 2 ? 1 : 0.22) / Math.sqrt(1 + Math.pow(q / F, 3.2)) * (1 + 0.55 * formant(q, F * 0.95, 0.6)); },   // 2026-12-25 : plus rond sous 200 Hz, où il couvrait tout le clavier du bas
    hautbois: (h, f) => { const q = h * f; return (h === 1 ? 0.42 : 1) * (0.16 * Math.pow(h, -0.6) + 1.0 * formant(q, 1180, 0.55) + 0.14 * formant(q, 2700, 0.4)); },
    voix: (h, f) => { const q = h * f; return (h === 1 ? 0.35 : 1) * (0.08 * Math.pow(h, -0.5) + 1.0 * formant(q, 640, 0.33) + 0.62 * formant(q, 1080, 0.22) + 0.12 * formant(q, 2500, 0.24)); },
  };
  /* Ce que chaque famille fait en parlant : temps d'attaque (s, au la 220), crachement (harmoniques), souffle, extinction. */
  const FAMILLE = {
    principal: { att: 0.052, cra: 0.30, sou: 0.026, reste: 0.0032, ext: 0.095 }, flute: { att: 0.070, cra: 0.16, sou: 0.032, reste: 0.0060, ext: 0.115 },
    bourdon: { att: 0.062, cra: 0.30, sou: 0.034, reste: 0.0048, ext: 0.105 }, cheminee: { att: 0.055, cra: 0.42, sou: 0.034, reste: 0.0050, ext: 0.095 },
    gambe: { att: 0.130, cra: 0.22, sou: 0.024, reste: 0.0055, ext: 0.120 }, trompette: { att: 0.030, cra: 0.05, sou: 0.006, reste: 0.0008, ext: 0.060, anche: 1 },
    bombarde: { att: 0.048, cra: 0.08, sou: 0.010, reste: 0.0010, ext: 0.045, anche: 1 }, cromorne: { att: 0.024, cra: 0.07, sou: 0.012, reste: 0.0012, ext: 0.032, anche: 1 },
    hautbois: { att: 0.032, cra: 0.05, sou: 0.010, reste: 0.0012, ext: 0.035, anche: 1 }, voix: { att: 0.030, cra: 0.05, sou: 0.012, reste: 0.0020, ext: 0.035, anche: 1 },
  };

  class Orgue {
    /* `jeux` : la table de `components/ferme/orgue.js` ({ id, div, fam, db, rangs, de }) ; `sr` : la fréquence d'échantillonnage. */
    constructor(sr, jeux) {
      this.sr = sr; this.jeux = jeux; this.tables = new Map(); this.t = 0;
      this.tire = jeux.map(() => false); this.bas = Array.from({ length: DIVS }, () => new Uint8Array(128));
      this.cents = Float64Array.from({ length: 12 }, (_, i) => i * 100); this.la = 440; this.souplesse = 0.6;
      this.boite = 1; this.boiteV = 1; this.trem = new Float64Array(DIVS); this.tremV = new Float64Array(DIVS); this.tremP = 0;
      this.pres = new Float64Array(DIVS).fill(1); this.vit = new Float64Array(DIVS); this.dem = new Float64Array(DIVS);
      this.moteur = true; this.reserve = 1; this.R = 1; this.lp = new Float64Array(2 * DIVS); this.bruit = this.faireBruit();
      const A = (T) => new T(NMAX); this.n = 0; this.id = A(Int32Array); this.div = A(Uint8Array); this.ph = A(Float64Array); this.inc = A(Float64Array); this.pb = A(Float64Array);
      this.st = new Array(NMAX); this.sa = new Array(NMAX); this.a = A(Float64Array); this.c = A(Float64Array); this.s = A(Float64Array); this.niv = A(Float64Array); this.on = A(Uint8Array); this.age = A(Float64Array);
      this.gl = A(Float64Array); this.gr = A(Float64Array); this.ka = A(Float64Array); this.kc = A(Float64Array); this.kr = A(Float64Array); this.cra = A(Float64Array); this.sou = A(Float64Array); this.res = A(Float64Array);
      this.anche = A(Uint8Array); this.der = A(Float64Array); this.air = A(Float64Array); this.cel = A(Float64Array); this.lieu = new Map();
      /* un tuyau n'est jamais juste au centième : son écart, tiré une fois, est le sien pour toujours. */
      this.ecart = jeux.map((j) => Float32Array.from({ length: 128 * 8 }, () => (alea() + alea() - 1) * (j.anche || FAMILLE[j.fam].anche ? 3.2 : 1.7)));
      this.force = jeux.map(() => Float32Array.from({ length: 128 * 8 }, () => 1 + (alea() + alea() - 1) * 0.16));
      this.file = []; this.apres = new Float64Array(DIVS * 128); this.vu = null; this.seul = false;
    }
    /* Le souffle du biseau : un bruit accordé (bande autour des harmoniques 1,5 à 6), lu à la vitesse du tuyau. 64 périodes, bouclé. */
    faireBruit() {
      const b = new Float32Array(NB + 1), K = 420; for (let k = 0; k < K; k++) { const m = Math.round(PER * (1.4 + 5.2 * Math.pow(alea(), 1.5))), p = alea() * TAU, a = Math.pow(m / PER, -0.5), w = TAU * m / NB; for (let i = 0; i < NB; i++) b[i] += a * Math.sin(w * i + p); }
      let e = 0; for (let i = 0; i < NB; i++) e += b[i] * b[i]; e = 1 / Math.sqrt(e / NB); for (let i = 0; i < NB; i++) b[i] *= e; b[NB] = b[0]; return b;
    }
    /* Une table d'une période par famille et par tiers d'octave : aucun harmonique au-delà de 17 kHz, donc aucun repliement. `cra` : la table de l'attaque. */
    table(fam, f, cra) {
      const q = Math.max(0, Math.min(35, Math.round(Math.log2(f / 16) * 3))), cle = fam + q + (cra ? "a" : ""); let T = this.tables.get(cle); if (T) return T;
      const fq = 16 * Math.pow(2, q / 3), haut = Math.min(17000, this.sr * 0.42), H = Math.max(1, Math.min(190, Math.floor(haut / (fq * 1.13)))), S = SPECTRE[fam]; T = new Float32Array(N + 1); let e = 0;
      for (let h = 1; h <= H; h++) {
        let a = S(h, fq); if (cra) a = h === 1 ? 0 : S(h, fq) * (h === 2 ? 1.5 : h === 3 ? 1.9 : h < 7 ? 1.3 : 0.7); if (a < 2e-5) continue; e += a * a / 2;
        const p = FAMILLE[fam].anche ? h * 0.9 + 0.35 * h * h * 0.02 : ((h * 7919) % 97) / 97 * TAU, w = TAU * h / N; let s = Math.sin(p), c = Math.cos(p); const cw = Math.cos(w), sw = Math.sin(w);
        for (let i = 0; i < N; i++) { T[i] += a * s; const t = s * cw + c * sw; c = c * cw - s * sw; s = t; }
      }
      if (!cra) { const g = 1 / Math.sqrt(e || 1); for (let i = 0; i < N; i++) T[i] *= g; T.g = g; } else { const g = this.table(fam, f, false).g; for (let i = 0; i < N; i++) T[i] *= g; }
      T[N] = T[0]; this.tables.set(cle, T); return T;
    }
    /* L'HARMONISATION (`orgueHarmonie.js`) : cinq valeurs en décibels le long du clavier, reliées en ligne droite. */
    static harmonie(j, k) { const H = j.h; if (!H) return j.db || 0; const p = j.div === 3 ? 7 : 12, u = Math.max(0, Math.min(3.9999, (k - 36) / p)), i = Math.floor(u), v = H[i] + (H[i + 1] - H[i]) * (u - i); return k > 36 + 4 * p ? H[4] + (H[4] - H[3]) * Math.min(0.5, (k - 36) / p - 4) : v; }
    freq(k) { return this.la * Math.pow(2, Math.floor(k / 12) - 5 + (this.cents[k % 12] - this.cents[9]) / 1200); }
    accorde(cents, la) { if (cents) for (let i = 0; i < 12; i++) this.cents[i] = cents[i]; if (la) this.la = la; for (let v = 0; v < this.n; v++) this.vise(v); }
    /* La liste des tuyaux d'une touche pour un jeu : une rangée, ou les rangs d'une fourniture (dont la composition change avec la hauteur : les reprises). */
    rangs(j, k) { if (j.reprises) { let r = j.reprises[0][1]; for (const [de, c] of j.reprises) if (k >= de) r = c; return r; } return j.rangs; }
    vise(v) { const j = this.jeux[this.id[v] >> 11], k = (this.id[v] >> 3) & 127, r = this.id[v] & 7, x = this.rangs(j, k)[r] || 1; let f = this.freq(k) * x; while (f > 9500) f /= 2; this.inc[v] = f / this.sr * Math.pow(2, (this.ecart[this.id[v] >> 11][k * 8 + r] + (j.celeste || 0)) / 1200); return f; }
    parle(ji, k) {
      const j = this.jeux[ji]; if (k < (j.de || 0) || k > (j.a || 127)) return; const R = this.rangs(j, k), F = FAMILLE[j.fam];
      for (let r = 0; r < R.length; r++) {
        const id = (ji << 11) | (k << 3) | r; let v = this.lieu.get(id);
        if (v !== undefined) { if (!this.on[v]) { this.on[v] = 1; this.age[v] = 0; this.der[v] = F.anche ? -9 : 0; } continue; }
        if (this.n >= NMAX && !this.cede()) return; v = this.n++; this.id[v] = id; this.lieu.set(id, v); const f = this.vise(v), graves = Math.pow(220 / f, 0.62), loud = this.force[ji][k * 8 + r];
        this.div[v] = j.div; this.ph[v] = alea(); this.pb[v] = alea() * NB; this.st[v] = this.table(j.fam, f, false); this.sa[v] = this.table(j.fam, f, true); this.a[v] = 0; this.c[v] = 0; this.s[v] = 0; this.niv[v] = 1; this.on[v] = 1; this.age[v] = -Math.min(0.012, 0.0009 * graves) * (0.6 + alea());
        const att = F.att * 0.6 * Math.max(0.30, Math.min(2.6, graves));   /* 2026-12-25, Guillaume : « une meilleure réaction du clavier ». Le tuyau parle presque deux fois plus vite ; il garde son attaque, jamais un clic */
        this.ka[v] = 1 / att; this.kc[v] = 1 / (att * 0.95); this.kr[v] = 1 / (F.ext * Math.max(0.35, Math.min(3.2, graves))); this.anche[v] = F.anche || 0;
        /* l'égalisation : l'oreille entend mal les graves et trop les aigus ; un facteur d'orgues compense par la bouche et l'embouchure. */
        const g = db(Orgue.harmonie(j, k)) * loud * 0.050 * (j.div === 3 ? 0.74 : 1) * Math.pow(f / 260, f < 260 ? (f < 55 ? -0.30 : -0.44) : -0.44) * Math.pow(1 + Math.pow(f / 1900, 2), -0.34) / Math.sqrt(R.length); const i = k - 36, cote = k % 2 ? 1 : -1, pan = [-0.42, 0.10, 0.44, 0][j.div] + cote * (j.div === 3 ? 0.18 + 0.60 * Math.max(0, 1 - i / 60) : 0.08 + 0.26 * Math.max(0, 1 - i / 60)),   /* 2026-12-25 : chaque clavier a SA place (le Positif à gauche, le Récit à droite) ; avant, une même voix sautait d'une oreille à l'autre à chaque demi-ton, et deux voix se confondaient */
          P = Math.max(-0.92, Math.min(0.92, pan)), an = (P + 1) * Math.PI / 4;
        this.gl[v] = g * Math.cos(an); this.gr[v] = g * Math.sin(an); this.cra[v] = F.cra * (0.7 + 0.6 * alea()) * (f > 1600 ? 0.6 : 1); this.sou[v] = F.sou * (0.7 + 0.6 * alea()); this.res[v] = F.reste; this.air[v] = Math.pow(130 / f, 0.7) * (F.anche ? 0.7 : 1); this.der[v] = F.anche ? -9 : 0; this.cel[v] = alea() * 100;
      }
    }
    /* Plus de place : le tuyau lâché le plus éteint laisse la sienne. Jamais un tuyau qu'on tient : rend faux si tous sont tenus. */
    cede() { let q = -1, m = Infinity; for (let v = 0; v < this.n; v++) if (!this.on[v]) { const x = this.a[v] * (this.gl[v] + this.gr[v]); if (x < m) { m = x; q = v; } } if (q < 0) return false; this.retire(q); return true; }
    tait(ji, k) { const R = this.rangs(this.jeux[ji], k); for (let r = 0; r < R.length; r++) { const v = this.lieu.get((ji << 11) | (k << 3) | r); if (v !== undefined) this.on[v] = 0; } }
    touche(d, k, on) { if (!!this.bas[d][k] === !!on) return; this.bas[d][k] = on ? 1 : 0; this.jeux.forEach((j, ji) => { if (j.div === d && this.tire[ji]) { if (on) this.parle(ji, k); else this.tait(ji, k); } }); }
    jeu(ji, on) { if (!this.jeux[ji] || this.tire[ji] === !!on) return; this.tire[ji] = !!on; const B = this.bas[this.jeux[ji].div]; for (let k = 0; k < 128; k++) if (B[k]) { if (on) this.parle(ji, k); else this.tait(ji, k); } }
    ordre(m) {
      if (m.t === "touche") this.touche(m.d, m.k, m.on); else if (m.t === "jeu") this.jeu(m.j, m.on); else if (m.t === "jeux") m.l.forEach((on, i) => this.jeu(i, on));
      else if (m.t === "accord") this.accorde(m.cents, m.la); else if (m.t === "boite") this.boiteV = Math.max(0, Math.min(1, m.v)); else if (m.t === "trem") this.trem[m.d] = m.on ? 1 : 0;
      else if (m.t === "vent") { if (m.moteur != null) this.moteur = !!m.moteur; if (m.pompe) this.reserve = Math.min(1, this.reserve + m.pompe); if (m.souplesse != null) this.souplesse = m.souplesse; }
      else if (m.t === "silence") { for (let d = 0; d < DIVS; d++) this.bas[d].fill(0); for (let v = 0; v < this.n; v++) this.on[v] = 0; this.file.length = 0; this.apres.fill(0); }
      else if (m.t === "file") { this.file.push(...m.l); this.file.sort((x, y) => x.at - y.at); } else if (m.t === "oublie") { this.file.length = 0; this.apres.fill(0); if (m.bas) this.aligne(m.bas, m.jeux); }
    }
    /* CE QUI ARRIVE DU JEU. ⚠️ 2026-12-26 — UNE NOTE RESTAIT BLOQUÉE À LA FIN D'UNE PIÈCE, « souvent quand on quitte la page » (Guillaume). La mécanique (`orgue.js`) note une touche levée dès qu'elle ENVOIE l'ordre ; ici, il attend sa date.
       Trois façons de perdre un « lever » entre les deux, donc trois règles :
       · `oublie` jetait la file avec les « lever » qu'elle contenait : il porte désormais l'état voulu (`bas`, `jeux`), et l'on s'y conforme (`aligne`) ;
       · page cachée, le temps d'ici s'arrête et celui du jeu avance : daté d'une horloge arrêtée, un « lever » passait avant son « appuyer ». Sur une même touche, l'ordre d'ARRIVÉE commande (`apres`) ;
       · un ordre immédiat laissait derrière lui ceux qui attendaient pour la même touche (un joueur qui part) : il les remplace.
       Et si plus rien n'arrive (`VEILLE`, page gelée), les tuyaux se taisent : personne n'est plus à la console. */
    recoit(m) {
      this.vu = this.t; this.seul = false;
      if (m.t === "file") for (const q of m.l) { q.at = this.t + q.dans; if (q.t === "touche") { const c = q.d * 128 + q.k; q.at = this.apres[c] = Math.max(q.at, this.apres[c]); } }
      else if (m.t === "touche") { this.apres[m.d * 128 + m.k] = 0; if (this.file.length) this.file = this.file.filter((q) => q.t !== "touche" || q.d !== m.d || q.k !== m.k); }
      this.ordre(m);
    }
    aligne(bas, jeux) { if (jeux) jeux.forEach((on, i) => this.jeu(i, on)); for (let d = 0; d < DIVS; d++) { const V = new Set(bas[d]); for (let k = 0; k < 128; k++) this.touche(d, k, V.has(k)); } }
    retire(v) { this.lieu.delete(this.id[v]); const w = --this.n; if (v !== w) { for (const L of [this.id, this.div, this.ph, this.inc, this.pb, this.st, this.sa, this.a, this.c, this.s, this.niv, this.on, this.age, this.gl, this.gr, this.ka, this.kc, this.kr, this.cra, this.sou, this.res, this.anche, this.der, this.air, this.cel]) L[v] = L[w]; this.lieu.set(this.id[v], v); } }
    /* LE VENT, une fois par bloc. `dem` : ce que les tuyaux ouverts consomment ; la pression de chaque plan plie et rebondit (une masse sur un ressort). */
    vent(dt) {
      this.dem.fill(0); for (let v = 0; v < this.n; v++) if (this.on[v]) this.dem[this.div[v]] += this.air[v]; let tot = 0; for (let d = 0; d < DIVS; d++) tot += this.dem[d];
      if (this.moteur) this.reserve = Math.min(1, this.reserve + dt * 0.9); else this.reserve = Math.max(0, this.reserve - dt * (0.012 + 0.0019 * tot));
      const cible = this.reserve > 0.28 ? 1 : Math.pow(this.reserve / 0.28, 0.8); this.R += (cible - this.R) * Math.min(1, dt * 7); this.tremP += dt * TAU * 5.3; if (this.tremP > TAU) this.tremP -= TAU;
      for (let d = 0; d < DIVS; d++) { const w = TAU * 2.7, plie = 1 - this.souplesse * 0.085 * (1 - Math.exp(-this.dem[d] / 26)) - this.souplesse * 0.03 * (1 - Math.exp(-tot / 60)); this.tremV[d] += (this.trem[d] - this.tremV[d]) * Math.min(1, dt * 6);
        const x = this.pres[d], a = w * w * (this.R * plie - x) - 2 * 0.33 * w * this.vit[d]; this.vit[d] += a * dt; this.pres[d] = Math.max(0, x + this.vit[d] * dt); }
      this.boite += (this.boiteV - this.boite) * Math.min(1, dt * 9);
    }
    /* `S` : quatre sorties stéréo [Positif, Grand-Orgue, Récit, Pédale], chacune [gauche, droite]. */
    rend(S, n) {
      if (this.vu != null && !this.seul && this.t - this.vu > VEILLE) { this.ordre({ t: "silence" }); this.seul = true; }
      const dt = n / this.sr, fini = this.n > DENSE ? 5e-3 : 2e-4; while (this.file.length && this.file[0].at <= this.t + dt * 0.5) this.ordre(this.file.shift()); this.vent(dt);
      for (let v = this.n - 1; v >= 0; v--) {
        const d = this.div[v], tr = this.tremV[d] * Math.sin(this.tremP), P = this.pres[d] * (1 + 0.055 * tr), an = this.anche[v], on = this.on[v]; this.age[v] += dt; let a0 = this.a[v], c0 = this.c[v], s0 = this.s[v], a1, c1, s1;
        /* la pression : une anche se tait d'un coup sous un certain vent, une bouche s'étouffe peu à peu. */
        const F = P <= 0.02 ? 0 : an ? (P < 0.34 ? 0 : Math.pow(P, 0.7)) : Math.pow(P, 1.15);
        if (on && this.age[v] > 0) { const u = this.age[v]; a1 = a0 + (F - a0) * Math.min(1, dt * this.ka[v] * (an ? 2.2 : 1.5)); const env = Math.exp(-u * this.kc[v]) * (1 - Math.exp(-u * this.ka[v] * 4)); c1 = this.cra[v] * env * F * 1.6; s1 = (this.res[v] + this.sou[v] * env * 2.2) * F; }
        else if (on) { a1 = a0; c1 = c0; s1 = s0; } else { const r = Math.exp(-dt * this.kr[v]); a1 = a0 * r; c1 = c0 * r * r; s1 = s0 * r; if (a1 < fini && s1 < fini && c1 < fini) { this.retire(v); continue; } }
        this.a[v] = a1; this.c[v] = c1; this.s[v] = s1; if (a0 + a1 + c0 + c1 < 1e-6 && s0 + s1 < 1e-6) continue;
        this.der[v] *= Math.exp(-dt * 26); this.cel[v] += dt; const vie = 0.55 * Math.sin(this.cel[v] * 2.1 + v) + 0.35 * Math.sin(this.cel[v] * 5.3 + 2 * v), cents = (P - 1) * (an ? 34 : 62) + this.der[v] + vie - (P < 0.6 ? (0.6 - P) * 420 : 0), inc = this.inc[v] * (1 + cents * 0.00057779), st = this.st[v], sa = this.sa[v], B = this.bruit, gl = this.gl[v], gr = this.gr[v], L = S[d][0], Rr = S[d][1];
        let ph = this.ph[v], pb = this.pb[v]; const ib = inc * NB / PER, k = 1 / n, da = (a1 - a0) * k, dc = (c1 - c0) * k, ds = (s1 - s0) * k, craque = c0 + c1 > 1e-5, incN = inc * N; ph *= N;
        for (let i = 0; i < n; i++) {
          const j = ph | 0, f = ph - j; let y = (st[j] + (st[j + 1] - st[j]) * f) * a0; if (craque) y += (sa[j] + (sa[j + 1] - sa[j]) * f) * c0; const q = pb | 0; y += (B[q] + (B[q + 1] - B[q]) * (pb - q)) * s0;   /* 2026-12-25 : lu entre deux valeurs ; par paliers, le souffle d'un seize pieds crépitait */ L[i] += y * gl; Rr[i] += y * gr;
          a0 += da; c0 += dc; s0 += ds; ph += incN; if (ph >= N) ph -= N; pb += ib; if (pb >= NB) pb -= NB;
        }
        this.ph[v] = ph / N; this.pb[v] = pb;
      }
      /* LA BOÎTE EXPRESSIVE : le Récit est enfermé derrière des jalousies ; fermées, elles baissent le son et surtout ses aigus. */
      { const b = this.boite, g = 0.13 + 0.87 * b * b, k = 1 - Math.exp(-TAU * (700 + 15000 * b * b) / this.sr); for (let c = 0; c < 2; c++) { let z = this.lp[c]; const X = S[2][c]; for (let i = 0; i < n; i++) { z += (X[i] - z) * k; X[i] = z * g; } this.lp[c] = z; } }
      this.t += dt;
    }
    etat() { return { n: this.n, pres: [...this.pres], reserve: this.reserve, t: this.t }; }
  }

  if (typeof registerProcessor === "function") {
    registerProcessor("orgue", class extends AudioWorkletProcessor {
      constructor(o) { super(); this.o = new Orgue(sampleRate, o.processorOptions.jeux); this.k = 0; this.port.onmessage = (e) => { const m = e.data; if (Array.isArray(m)) m.forEach((q) => this.o.recoit(q)); else this.o.recoit(m); }; }
      /* `dans` : dans combien de secondes (une durée) ; l'orgue date lui-même, sur sa propre horloge (`recoit`). */
      process(_, S) { this.o.rend(S, S[0][0].length); if (++this.k % 12 === 0) this.port.postMessage(this.o.etat()); return true; }
    });
  } else globalThis.OrgueDSP = { Orgue, SPECTRE, FAMILLE };
})();
