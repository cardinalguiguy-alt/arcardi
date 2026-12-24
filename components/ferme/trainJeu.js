/* =============================================================================
   trainJeu.js — LE VOYAGE EN TRAIN, EN JEU (2026-12-24) : la zone « train ». Il cuit la scène, l'anime, tient les voyageurs et rend la main.
   -----------------------------------------------------------------------------
   Le même contrat que `bainsJeu.js` : FermeGame prête ses fonctions (`h`), ce module ne lit rien de son état.
   DÉROULÉ : `prevoir` peint d'avance, par tranches, dès qu'on s'approche du quai ou que le fondu commence → `entrer` (au milieu du fondu) →
   `image` à chaque image → arrivé ou passé, `h.arrive(sens)` lance le fondu de toujours vers l'autre carte → `sortir` rend la mémoire.
   ⚠️ TANT QUE LA SCÈNE N'EST PAS PEINTE, L'ÉCRAN RESTE NOIR ET LE VOYAGE N'A PAS COMMENCÉ (son horloge part à la première image) : une
   machine lente attend un peu dans le noir, elle ne rate pas le départ.
   ⚠️ LE TEMPS DU VOYAGE EST LOCAL (`performance.now`), et son âge part dans le paquet de position (`pub`) : jamais une heure sur le réseau.
   ========================================================================== */
import { DUREE, TRAIN, embarque, force, lieu, lire, marche, places, pub as paquet } from "./train";
import { cuire, pose } from "./trainPays";
import { BAIE, SIEGE, assembler, cuireTrain, porter, scene, souffler } from "./trainArt";
import { trainRoule, trainSilence, trainSon } from "./sonTrain";

const MONUMENTS = ["courthouse", "eglise", "townhall"], MAISONS = ["maison-n1-riche", "maison-s1-simple", "maison-s3-riche", "maison-s4-enrichie"];
const FRAIS_MS = 150000, ATTENTE_IMAGES_MS = 2500;

/* La vue : une unité = `Z` pixels d'écran, toujours entier (des pixels nets). Le rail vers le bas, plus haut sur un téléphone tenu droit. */
export function vue(W, H) {
  const Z = Math.max(1, Math.floor(Math.min(W / 750, H / 400)), W >= 1150 && H >= 640 ? 2 : 1), w = Math.ceil(W / Z), h = Math.ceil(H / Z);
  return { Z, w, h, yr: h - Math.max(66, Math.min(230, Math.round(h * 0.185) + Math.max(0, Math.round((h - w) * 0.16)))) };
}

export function creerTrain(h) {
  const S = { actif: false, sens: 1, t0: 0, parti: false, fini: false, av: { t: 0, d: 0 }, fumee: [], gens: new Map(), sc: null, chantier: null, images: new Map(), noms: [], reprise: 0, descendu: -1e9 }, { ctx, canvas } = h;
  const toile = (b) => { if (b.cv) return b.cv; const c = document.createElement("canvas"); c.width = b.w; c.height = b.h; const g = c.getContext("2d"); g.putImageData(new ImageData(b.d, b.w, b.h), 0, 0); b.cv = c; return c; };

  /* ── Les bâtiments peints de Valley Town, lus une fois ── */
  function photo(nom) {
    let p = S.images.get(nom); if (p) return p; p = { b: null, fait: false }; S.images.set(nom, p); const im = new Image();
    im.onload = () => { try { const c = document.createElement("canvas"); c.width = im.width; c.height = im.height; const g = c.getContext("2d", { willReadFrequently: true }); g.drawImage(im, 0, 0); p.b = { w: im.width, h: im.height, d: g.getImageData(0, 0, im.width, im.height).data }; } catch (e) { /* illisible : la ville se passe de ce bâtiment */ } p.fait = true; };
    im.onerror = () => { p.fait = true; }; im.src = "/town/" + nom + "-z1.png"; return p;
  }
  function photos(amb) {
    const voulu = [...MONUMENTS, ...MAISONS], hiver = amb.sol > 0.3, noms = [...voulu.map((n) => n + "-day"), ...(hiver ? voulu.map((n) => n + "-snowh") : []), ...MAISONS.map((n) => n + "-glow")], ps = noms.map(photo);
    if (ps.some((p) => !p.fait)) return null; const un = (n) => { const j = photo(n + "-day").b; if (!j) return null; const s = hiver && photo(n + "-snowh").b; if (!s || s.w !== j.w) return j; const r = { w: j.w, h: j.h, d: new Uint8ClampedArray(j.d) }; pose(r, s, 0, 0); return r; };
    const M = MAISONS.map((n) => [un(n), photo(n + "-glow").b]).filter((q) => q[0]); return { tribunal: un("courthouse"), eglise: un("eglise"), mairie: un("townhall"), maisons: M.map((q) => q[0]), lueurs: M.map((q) => q[1]) };
  }

  /* ── PEINDRE D'AVANCE ── une scène vaut pour un sens, une taille d'écran et une lumière ; on la garde tant que le ciel n'a pas bougé. */
  const memeLumiere = (a, b) => a.saison === b.saison && Math.abs(a.heure - b.heure) < 1.6 && a.sky.every((v, i) => Math.abs(v - b.sky[i]) < 0.05) && Math.abs(a.pluie - b.pluie) < 0.3 && Math.abs(a.neige - b.neige) < 0.3 && Math.abs(a.sol - b.sol) < 0.3 && Math.abs(a.sombre - b.sombre) < 0.25;
  const vaut = (q, sens, v, amb) => !!q && q.sens === sens && q.v.w === v.w && q.v.h === v.h && performance.now() - q.at < FRAIS_MS && memeLumiere(q.amb, amb);
  function* peindre(q) {
    const t0 = performance.now(); let res = photos(q.amb); while (!res && performance.now() - t0 < ATTENTE_IMAGES_MS) { yield "attend"; res = photos(q.amb); }
    const P = yield* cuire(q.v, q.amb, res || {}), T = yield* cuireTrain(q.amb, P.L, q.sens);
    for (const b of [P.ciel, ...P.nuages.map((n) => n.b), ...P.troncs.map((n) => n.b), ...Object.values(P.plans).map((n) => n.b)]) { toile(b); yield; } return assembler(P, T, toile, 1 + Math.floor(Math.random() * 97));
  }
  /* À appeler à chaque image tant qu'on peut partir (`sens` : ±1) ; `ms` : ce qu'on s'accorde. Rend vrai quand la scène est prête. */
  function prevoir(sens, ms) {
    if (!S.actif && !h.enRoute() && performance.now() - S.descendu < 6000) return false;
    const v = vue(canvas.width, canvas.height); if (S.sc && S.actif) return true; const amb = h.ambiance(sens); if (vaut(S.sc, sens, v, amb)) return true;
    if (!vaut(S.chantier, sens, v, amb)) { const q = { sens, v, amb, at: performance.now() }; q.it = peindre(q); S.chantier = q; }
    const q = S.chantier, fin = performance.now() + ms; do { const r = q.it.next(); if (r.done) { rendre(S.sc); S.sc = { ...r.value, sens: q.sens, v: q.v, amb: q.amb, at: performance.now() }; S.chantier = null; return true; } if (r.value === "attend") return false; } while (performance.now() < fin); return false;
  }
  /* ⚠️ WebKit compte les canevas : une scène dont on ne se sert plus est réduite à rien tout de suite, sans attendre le ramasse-miettes. */
  function rendre(sc) { if (!sc) return; const vide = (x) => { if (!x || typeof x !== "object") return; if (typeof x.getContext === "function") { x.width = x.height = 0; return; } for (const k in x) if (k !== "amb" && k !== "L") vide(x[k]); }; vide(sc); }

  /* ── MONTER, DESCENDRE ── */
  function entrer(sens) { S.actif = true; S.sens = sens; S.parti = false; S.fini = false; S.fumee = []; S.gens.clear(); S.av = { t: 0, d: 0 }; const m = h.me(); m.zone = "train"; m.x = sens > 0 ? 1 : 0; m.y = 0; m.dir = 0; m.moving = false; m.sitOn = null; m.seat = 0; }
  function sortir() { if (!S.actif && !S.sc && !S.chantier) return; if (S.actif) S.descendu = performance.now(); S.actif = false; S.parti = false; trainSilence(); h.invite(null); rendre(S.sc); S.sc = null; S.chantier = null; }
  const age = () => (S.parti ? (performance.now() - S.t0) / 1000 : 0);
  function passer() { if (!S.actif || !S.parti || S.fini || age() < 0.35) return false; S.fini = true; h.invite(null); h.arrive(S.sens); return true; }
  const autres = () => { const r = []; for (const p of h.players().values()) { if (p.zone !== "train") continue; const o = lire(p.tr); if (o) r.push({ p, sens: o.sens, age: o.age + Math.max(0, performance.now() - (p.trT || 0)) / 1000 }); } return r; };

  /* ── LES VOYAGEURS ── chacun regarde par la vitre, et de temps en temps son voisin ou l'avant du train. */
  function regard(id, i, n, t, sens) { let g = 7; for (const c of String(id)) g = (g * 31 + c.charCodeAt(0)) % 9973; const u = (t * 0.42 + g * 0.137) % 3; if (u < 0.62 && n > 1) return i === 0 ? 3 : i === n - 1 ? 2 : g % 2 ? 2 : 3; if (u > 2.3 && u < 2.75) return sens > 0 ? 3 : 2; return 0; }
  function gens(Z, x0, y0, penche, dir, t, now) {
    const me = h.me(), tous = new Map([[me.id, me]]); for (const o of autres()) if (o.sens === S.sens && o.age < DUREE + 4) tous.set(o.p.id, o.p); const ids = places([...tous.keys()]); if (!ids.includes(me.id)) ids[ids.length - 1] = me.id;
    ids.forEach((id, i) => { const p = tous.get(id), but = SIEGE(i, ids.length); let q = S.gens.get(id); if (!q) S.gens.set(id, q = { x: but }); q.x += (but - q.x) * 0.12;   // un ami monte : on se pousse
      const respire = Math.sin(now / 900 + i * 2.1) > 0.55 ? 1 : 0, x = Math.round(x0 + q.x * dir - 16 + penche), y = y0 + BAIE.y + BAIE.h - 32 + respire; ctx.setTransform(2 * Z, 0, 0, 2 * Z, x * Z, y * Z); h.assis(p, id === me.id, 0, 11, regard(id, i, ids.length, t, S.sens)); if (ids.length > 1) S.noms.push([p, id === me.id, x + 16, y0 + 1 - (i % 2) * (ids.length > 1 ? 11 : 0)]); });
    ctx.setTransform(Z, 0, 0, Z, 0, 0); ctx.imageSmoothingEnabled = false;
  }

  function image(now, dt) {
    if (!S.actif) return; const noir = () => { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.fillStyle = "#000"; ctx.fillRect(0, 0, canvas.width, canvas.height); };
    const v = vue(canvas.width, canvas.height); if (S.sc && (S.sc.sens !== S.sens || S.sc.v.w !== v.w || S.sc.v.h !== v.h)) { rendre(S.sc); S.sc = null; }   // l'écran a tourné : on repeint, le voyage continue
    if (!S.sc) { const ok = prevoir(S.sens, 14); if (!ok) { noir(); return; } }
    if (!S.parti) { S.parti = true; const a = S.reprise || embarque(S.sens, autres()); S.reprise = 0; S.t0 = performance.now() - a * 1000; const m = marche(a); S.av = { t: a, d: m.d }; h.poste(); }
    const t = age(), m = marche(t), Z = v.Z, e = { t, now, d: m.d, v: m.v, a: m.a, s: lieu(t, S.sens), sens: S.sens, fumee: S.fumee }; S.noms = [];
    souffler(S.fumee, S.av, e); porter(S.fumee, Math.min(0.1, dt)); sons(S.av, e); S.av = { t, d: m.d };
    e.gens = (x, y, penche, dir) => gens(Z, x, y, penche, dir, t, now); e.texte = (ville, x, y) => h.texte(ville ? h.L().ville : h.L().ferme, x, y, 2);
    ctx.setTransform(Z, 0, 0, Z, 0, 0); ctx.imageSmoothingEnabled = false; ctx.globalAlpha = 1; scene(ctx, S.sc, e); ctx.globalAlpha = 1;
    if (S.noms.length) { h.noms.ouvrir(); ctx.setTransform(Z, 0, 0, Z, 0, 0); for (const [p, soi, x, y] of S.noms) h.nom(p, soi, x, y); h.noms.fermer(); }
    h.position(); h.invite(!S.fini && t > 0.5 && (t < 5 || h.tactile()) ? "trainSkip" : null);
    if (!S.fini && t >= DUREE - 0.35) { S.fini = true; h.invite(null); h.arrive(S.sens); }
  }
  function sons(av, e) {
    const passe = (x) => av.t < x && e.t >= x, tous = (d) => Math.floor(e.d / d) > Math.floor(av.d / d), pont = force("fleuve", e.s, 120), bois = force("bois", e.s, 120);
    if (passe(0.28)) trainSon("sifflet", 2); if (passe(TRAIN.QUAI)) { trainSon("choc"); trainSon("vapeur"); } if (passe(TRAIN.QUAI + 0.22)) trainSon("choc", 0.6);
    if (tous(53)) trainSon("souffle", e.a > 0 ? 1.25 : e.a < 0 ? 0.25 : 0.62); if (tous(156)) trainSon("joint", (0.4 + 0.6 * e.v) * (1 + pont * 0.5)); if (passe(TRAIN.QUAI + TRAIN.ROULE - TRAIN.FREIN - 0.5)) trainSon("sifflet", 1);
    if (passe(TRAIN.QUAI + TRAIN.ROULE - 1.5)) trainSon("frein"); if (passe(TRAIN.QUAI + TRAIN.ROULE)) { trainSon("choc", 0.7); trainSon("vapeur", 1.2); } trainRoule(S.fini ? 0 : e.v, pont, bois);
  }
  /* L'effet qui nous crée se remonte quand on devient l'hôte : un voyage en cours reprend où il en était, au lieu d'une image noire sans fin. */
  if (h.avant) { const q = h.avant.etat(), a = h.avant.age(); h.avant.sortir(); if (q.actif) { entrer(q.sens); S.reprise = q.parti ? a : 0; S.fini = q.fini; } }
  return {
    prevoir, entrer, sortir, image, passer, E: passer, actif: () => S.actif, pub: () => (S.parti ? paquet(S.sens, age()) : null), cle: () => (S.parti ? (S.sens > 0 ? "a" : "r") : "0"), oublie: () => { if (!S.actif) sortir(); }, age,
    touche: (code, enfoncee, repete) => { if (!enfoncee) return false; if (!repete && (code === "KeyE" || code === "Space" || code === "Enter" || code === "Escape")) passer(); return /^(Key[EWASDZQ]|Space|Enter|Escape|Arrow|Digit)/.test(code); },
    etat: () => ({ ...S, prete: !!S.sc }), saute: (t) => { S.t0 = performance.now() - t * 1000; S.av = { t, d: marche(t).d }; },
  };
}
