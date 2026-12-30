/* =============================================================================
   nefArt.js — PEINDRE LA CATHÉDRALE (2026-12-25)
   -----------------------------------------------------------------------------
   Le décor est un rendu (`tools/blender/nef.py`, `tools/build-nef.py`), posé pièce par pièce ; ici, ce qui BOUGE : la lumière des vitraux qui tourne avec l'heure, les
   flammes, l'horloge, les cierges allumés, la voie du labyrinthe qui s'éclaire, sœur Marthe ; et le regard à 360° quand on s'assoit (`creerRegard`).
   REPÈRE : le contexte est à l'échelle du monde (16 px d'art par case) ; un point (x, y, z) se voit en (x, y − z).
   ⚠️ AUCUNE RÈGLE DE JEU ICI (`nef.js`), aucun message.
   ⚠️ LA LUMIÈRE S'AJOUTE (`lighter`) PAR-DESSUS TOUT, GENS COMPRIS : c'est ce qui fait qu'on la traverse. Elle est calculée pour cela (`tools/nef-soleil.py`).
   ========================================================================== */
import * as N from "./nef.mjs";
import { CADRES as NEF, CRANS, VERSION } from "./nefCadres.mjs";
import { CADRES as CLOCHER } from "./clocherCadres.mjs";
import { CADRES as GARFIELD, VERSION as V_GARFIELD } from "./garfieldCadres.mjs";      // 2026-12-30 — la Maison Garfield, sous le préfixe `ga-`
import { CADRES as SALON, VERSION as V_SALON } from "./salonCadres.mjs";      // 2026-12-29 — le salon de Froufrou, sous le préfixe `sa-`
import { CADRES as MAIRIE, VERSION as V_MAIRIE } from "./mairieCadres.mjs";      // 2026-12-27 — l'hôtel de ville, sous le préfixe `hv-`, dans son dossier à lui
import { CADRES as CONCERT, VERSION as V_CONCERT } from "./concertCadres.mjs";   // 2026-12-26 — le mobilier du concert : le préfixe `co-`, et sa propre empreinte
import { imageTenace, chercherFichier } from "./bitmapAssets.mjs";
import * as FG from "./nefFigures.mjs";   // 2026-12-25 — les gens en volume dans la vue à 360°
import { creerMonde } from "./nefMonde.mjs";
import { essai3d, leger3d, peint3d, petit3d } from "./qualite3d.mjs";
const T = 16, TAU = Math.PI * 2, clamp = (v, a, b) => (v < a ? a : v > b ? b : v), h1 = (n) => { let h = Math.imul(n | 0, 0x27d4eb2d) ^ 0x165667b1; h ^= h >>> 15; h = Math.imul(h, 0x2c1b3c6d); return ((h ^ (h >>> 13)) >>> 0) / 4294967296; };

/* ── LES IMAGES ── une par pièce, par cran, de jour et de nuit ; on ne charge que ce qu'on voit, et on prépare ce qui est autour. */
const IMG = new Map(), pret = (i) => i.complete && i.naturalWidth > 0;
/* `nom?version` : la version voyage dans l'adresse. Le navigateur garde une image sans jamais redemander si elle a changé : sans elle, une image refaite resterait l'ancienne chez ceux qui sont déjà venus.
   2026-12-26 — les pièces de la vue du dessus aussi (`VERSION`, nefCadres.js) : une image reprise après une coupure de réseau (`force-cache`) restait l'ancienne. */
const adresse = (nom) => { if (nom.startsWith("ga-")) { const [n, q] = nom.slice(3).split("?"); return `/town/garfield/${n}.webp?v=${q || V_GARFIELD}`; } if (nom.startsWith("sa-")) { const [n, q] = nom.slice(3).split("?"); return `/town/salon/${n}.webp?v=${q || V_SALON}`; } if (nom.startsWith("hv-")) { const [n, q] = nom.slice(3).split("?"); return `/town/mairie/${n}.webp?v=${q || V_MAIRIE}`; } const [a, w] = nom.split("?"), v = w || (a.startsWith("co-") ? V_CONCERT : /^(?!cl-).*-z\d$/.test(a) ? VERSION : ""); return `/town/nef/${a}.webp${v ? "?v=" + v : ""}`; };      // 2026-12-27 — `v=` : `next.config.mjs` le reconnaît, et le navigateur garde alors l'image un an sans la redemander
export function image(nom, rang = null) { let i = IMG.get(nom); if (!i) { i = imageTenace(adresse(nom), rang); IMG.set(nom, i); } else if (rang === "high" && !pret(i)) i.fetchPriority = rang; return i; }   // 2026-12-25 : manquée, elle se redemande (`bitmapAssets.js`)
/* 2026-12-25 — LES TRÈS GRANDES (la vue, sa distance) SE DÉCODENT HORS DU FIL DU JEU, à partir du fichier. ⚠️ Mesuré : `img.decode()` ne sert à rien, le navigateur oublie l'image et la redécode à la première recopie (100 ms de gel) ;
   `createImageBitmap(img)` la décode sur place ; `createImageBitmap(blob)`, seul, ne gèle rien. Le fichier (moins d'un mégaoctet) reste en mémoire, l'image décodée (cinquante) se ferme aussitôt donnée à la carte graphique. */
const FICHIERS = new Map(), fichier = (nom) => { let f = FICHIERS.get(nom); if (!f) { f = chercherFichier(adresse(nom), 5); FICHIERS.set(nom, f); f.then(() => ARRIVES.add(nom), () => FICHIERS.delete(nom)); } return f; }, ARRIVES = new Set();
/* 2026-12-28 — derrière la porte qu'on approche (hôtel de ville) : son volume et les images de son premier regard, d'avance. */
const AVANCES = new Map(); export function devance(volume, images) { if (volume && !AVANCES.has(volume)) { if (AVANCES.size > 2) AVANCES.delete(AVANCES.keys().next().value); AVANCES.set(volume, fetch(volume, { cache: "no-cache" }).then((r) => (r.ok ? r.blob() : null)).catch(() => null)); } for (const n of images) fichier(n).catch(() => {}); }
/* Rend tout de suite un objet qui se remplira : `im` (null si l'image ne viendra pas), `fait`, et `ferme()`. */
function decoder(nom, brut) {
  const o = { im: null, fait: false, mort: false, ferme() { o.mort = true; if (o.im && o.im.close) o.im.close(); o.im = null; } }, pose = (im) => { if (o.mort) { if (im && im.close) im.close(); } else { o.im = im; o.fait = true; } }, repli = () => { const i = image(nom), f = () => pose(i.naturalWidth ? i : null); if (i.complete) f(); else { i.addEventListener("load", f); i.addEventListener("error", f); } };
  if (typeof createImageBitmap !== "function") repli(); else fichier(nom).then((b) => (brut ? createImageBitmap(b, { colorSpaceConversion: "none", premultiplyAlpha: "none" }).catch(() => createImageBitmap(b)) : createImageBitmap(b))).then(pose).catch(repli); return o;
}
/* 2026-12-27 — D'AVANCE. Guillaume : « peut-être calculer les images avant de spawn ? ou dans le train ». Les petites images de toute l'église (un demi-mégaoctet par lumière) viennent dès le train ou la ville, trois à la fois et en dernier (`low`) : elles ne prennent la place de rien.
   Sur le parvis, `zoom` donné, celles de la taille exacte. Rend vrai quand il ne reste rien à demander. */
export function prechauffer(nk, zoom = 0, table = CADRES) {
  const P = nk < 0.01 ? ["jour"] : nk > 0.99 ? ["nuit"] : ["jour", "nuit"], z = zoom ? cranDe(zoom) : 0; let vol = 0; for (const i of IMG.values()) if (!i.complete) vol++; if (vol > 2) return false;
  for (const q of z ? [CRANS[0], z] : [CRANS[0]]) for (const p of P) for (const [n, c] of Object.entries(table)) { if (table === CADRES && q !== CRANS[0] && c.x > 42 && !REPETE.test(n)) continue; const k = `${n}-${p}-z${q}`; if (!IMG.has(k)) { image(k, "low"); if (++vol > 2) return false; } } return vol === 0;
}
/* La vue en 3D de l'entrée, d'avance elle aussi, mais seulement une fois le reste arrivé : son volume et les cinq fichiers du premier regard. */
export const YEUX_ENTREE = [...N.YEUX.keys()].sort((a, b) => Math.hypot(N.YEUX[a][0] - 4, N.YEUX[a][1] - 42) - Math.hypot(N.YEUX[b][0] - 4, N.YEUX[b][1] - 42)).slice(0, 4);
const cranDe = (zoom) => CRANS.find((z) => z >= zoom - 0.01) || CRANS[CRANS.length - 1], touche = (c, v, m) => c.x < v.x1 + m && c.x + c.w > v.x0 - m && c.y < v.y1 + m && c.y + c.h > v.y0 - m;
/* 2026-12-25 — la chambre des cloches (`clocherArt.js`) se charge et se pose comme le reste, sous le préfixe `cl-`. Les cloches ont leurs planches à elles. */
export const AILLEURS = Object.fromEntries(Object.entries(CLOCHER).filter(([n]) => !n.startsWith("cloche")).map(([n, c]) => ["cl-" + n, c]));
export const DU_CONCERT = Object.fromEntries(Object.entries(CONCERT).map(([n, c]) => ["co-" + n, c]));
export const DE_LA_MAIRIE = Object.fromEntries(Object.entries(MAIRIE).map(([n, c]) => ["hv-" + n, c]));
export const DU_SALON = Object.fromEntries(Object.entries(SALON).map(([n, c]) => ["sa-" + n, c]));
export const DU_GARFIELD = Object.fromEntries(Object.entries(GARFIELD).map(([n, c]) => ["ga-" + n, c]));
const CADRES = NEF, TOUS = { ...NEF, ...AILLEURS, ...DU_CONCERT, ...DE_LA_MAIRIE, ...DU_SALON, ...DU_GARFIELD };
const REPETE = /^(pile|pileg|pilea|chaise0|chaise1|prie)$/;
const uneLa = (n, p) => CRANS.some((q) => { const i = IMG.get(`${n}-${p}-z${q}`); return i && pret(i); });   // cette pièce, à un cran quelconque
/* Rend 2 quand tout ce qu'on voit est là, net ; 1 quand il y en a au moins une version (un autre cran, ou le jour pour la nuit : `piece` s'en sert) ; sinon la part (moins de 1) des pièces vues qui sont là.
   2026-12-25 — RÉSEAU LENT : les plus petites images d'abord (la salle entière en 0,4 Mo), puis celles du cran, puis ce qui est autour. Demandées toutes ensemble, elles se partageaient un filet de réseau et rien n'arrivait. */
export function charger(zoom, nk, vue, table = CADRES, tout = false) {      // `tout` : on n'a pas encore ouvert, chaque pièce compte, vue ou non
  const z = cranDe(zoom), P = nk < 0.01 ? ["jour"] : nk > 0.99 ? ["nuit"] : ["jour", "nuit"], vus = [], pres = [];
  for (const [n, c] of Object.entries(table)) { if (tout || REPETE.test(n) || touche(c, vue, 0.5)) vus.push(n); else if (touche(c, vue, 12)) pres.push(n); }
  const petit = (n, p) => image(`${n}-${p}-z${CRANS[0]}`, "high"), nues = vus.filter((n) => !uneLa(n, "jour") && !uneLa(n, "nuit")); if (nues.length) { for (const n of nues) petit(n, nk > 0.5 ? "nuit" : "jour"); return 1 - nues.length / vus.length; }   // une version d'abord, celle de l'heure
  const manque = vus.flatMap((n) => P.filter((p) => !uneLa(n, p)).map((p) => [n, p])); if (manque.length) { for (const [n, p] of manque) petit(n, p); return 1; }
  if (tout) return charger(zoom, nk, vue, table);      // toutes les petites sont là : les nettes, seulement ce qu'on voit
  let net = true; for (const n of vus) for (const p of P) if (!pret(image(`${n}-${p}-z${z}`))) net = false; if (!net) return 1; for (const n of pres) for (const p of P) image(`${n}-${p}-z${z}`); return 2;
}
/* `dx`, `dy` : le décalage, en cases, pour une pièce répétée ; `coupe` : [x0, x1], n'en peindre qu'une tranche ; `tourne` : l'appelant a tourné le dessin (une roue, un oiseau), on lisse et rien ne se cale au pixel. */
export function piece(ctx, nom, zoom, nk, dx = 0, dy = 0, coupe = null, tourne = false) {
  const c = TOUS[nom]; if (!c) return; const z = cranDe(zoom), net = !tourne && Math.abs(z - zoom) < 0.01 && Number.isInteger(dx * T * zoom) && Number.isInteger(dy * T * zoom), S = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = !net;
  const pose = (p, a) => { let i = IMG.get(`${nom}-${p}-z${z}`); if (!i || !pret(i)) {   /* ⚠️ le dessin ne DEMANDE rien : `charger` seul décide de l'ordre. Sinon les grandes images barrent la route aux petites */
     i = CRANS.map((v) => IMG.get(`${nom}-${p}-z${v}`)).find((v) => v && pret(v)); if (!i) return; } const g = ctx.globalAlpha; ctx.globalAlpha = g * a;
    // 2026-12-25 — pendant un fondu de zoom, les bords de chaque image se calent sur des pixels d'écran entiers : sinon une couture sombre court entre deux dalles du fond
    const cale = !tourne && Math.abs(zoom - Math.round(zoom)) > 1e-6, trace = (sx, sw, x, y, w, h) => { if (!cale) { ctx.drawImage(i, sx, 0, sw, i.height, x, y, w, h); return; } const M = ctx.getTransform(), X = Math.round(M.a * x + M.e), Y = Math.round(M.d * y + M.f), X1 = Math.round(M.a * (x + w) + M.e), Y1 = Math.round(M.d * (y + h) + M.f); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(i, sx, 0, sw, i.height, X, Y, X1 - X, Y1 - Y); ctx.setTransform(M); };
    if (coupe) { const a0 = Math.max(0, (coupe[0] - c.x) / c.w), a1 = Math.min(1, (coupe[1] - c.x) / c.w); if (a1 > a0) trace(a0 * i.width, (a1 - a0) * i.width, (c.x + dx + a0 * c.w) * T, (c.y + dy) * T, (a1 - a0) * c.w * T, c.h * T); } else trace(0, i.width, (c.x + dx) * T, (c.y + dy) * T, c.w * T, c.h * T); ctx.globalAlpha = g; };
  const jr = uneLa(nom, "jour"); if (nk < 0.99 || !uneLa(nom, "nuit")) pose("jour", 1); if (nk > 0.01 || !jr) pose("nuit", nk < 0.99 && jr ? nk : 1);   // 2026-12-25 : tant qu'une des deux manque, l'autre la remplace
  ctx.imageSmoothingEnabled = S;
}
const voit = (n, vue, dx = 0, dy = 0) => { const c = CADRES[n]; return c && c.x + dx < vue.x1 && c.x + dx + c.w > vue.x0 && c.y + dy < vue.y1 && c.y + dy + c.h > vue.y0; };
export function fond(ctx, zoom, nk, vue) { for (const [n, c] of Object.entries(CADRES)) if (c.tri == null && voit(n, vue)) piece(ctx, n, zoom, nk); if (voit("autel", vue)) piece(ctx, "autel", zoom, nk); }
/* Tout ce qui se tient debout : [ligne de tri, peindre]. Les piles, les chaises et les prie-dieu n'ont qu'une image, posée partout. */
export function debout(D, ctx, zoom, nk, vue) {
  const add = (y, n, dx = 0, dy = 0, coupe = null) => { if (voit(n, vue, dx, dy)) D.push({ y, fn: () => piece(ctx, n, zoom, nk, dx, dy, coupe) }); };
  for (const [n, c] of Object.entries(CADRES)) if (c.tri != null && !REPETE.test(n) && n !== "autel" && n !== "abside") add(c.tri, n);
  { const a = N.AUTEL; add(a.y + a.h, "autel", 0, 0, [a.x + 0.05, a.x + a.w + 0.1]); }      // les marches sont au sol (peintes avec lui) : on y monte ; seule la table est debout
  add(37.6, "abside", 0, 0, [0, 72.6]); add(40.6, "abside", 0, 0, [72.6, 99]);
  for (const [x, y] of N.PILES_S) { const g = N.estCroisee(x); add(y + (g ? 0.75 : 0.5), g ? "pileg" : "pile", x - (g ? 45 : 9), 0); }
  { const A = N.polyAbside(N.ABSIDE.r); for (const i of [2, 3, 4]) add(A[i][1] + 0.45, "pilea", A[i][0] - A[2][0], A[i][1] - A[2][1]); }
  const C0 = N.CHAISES[0], C1 = N.CHAISES[1]; N.CHAISES.forEach((c, i) => { const k = i % 3 === 1 ? 1 : 0, o = k ? C1 : C0; add(c.y - 0.30, "chaise" + k, c.x - o.x, c.y - o.y); });
  for (const p of N.PRIE) add(p.y + 0.40, "prie", 0, p.y - N.PRIE[0].y);
}

/* ── LES SEPT PORTRAITS ── peints dans leurs cadres ; un voile violet sur ceux qu'on n'a pas retrouvés. */
export function portraits(ctx, vus, vue, nk) {
  const i = image("portraits"); if (!pret(i)) return; const S = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = true;
  for (const t of N.TABLEAUX) { const x = t.x - 0.80, y = t.y - t.z - 0.95; if (x > vue.x1 || x + 1.6 < vue.x0 || y > vue.y1 || y + 1.9 < vue.y0) continue; ctx.drawImage(i, (vus[t.i] ? t.i : 7) * 104, 0, 104, 124, x * T, y * T, 1.6 * T, 1.9 * T); ctx.fillStyle = `rgba(20,14,34,${(0.16 + 0.24 * nk).toFixed(3)})`; ctx.fillRect(x * T, y * T, 1.6 * T, 1.9 * T); }
  ctx.imageSmoothingEnabled = S;
}

/* ── LA LUMIÈRE ── deux heures peintes, fondues ; `k` : ce que le ciel laisse passer. */
export function lumiere(ctx, h, k, vue) {
  if (k < 0.02) return; const S = ctx.imageSmoothingEnabled, g = ctx.globalAlpha, o = ctx.globalCompositeOperation; ctx.imageSmoothingEnabled = true; ctx.globalCompositeOperation = "lighter";
  for (const [i, a] of N.lumiere(h)) { const im = image("soleil-" + i); if (a < 0.01 || !pret(im)) continue; ctx.globalAlpha = a * k; const e = im.width / N.W, x0 = Math.max(0, Math.floor(vue.x0)), y0 = Math.max(0, Math.floor(vue.y0)), x1 = Math.min(N.W, Math.ceil(vue.x1)), y1 = Math.min(N.H, Math.ceil(vue.y1)); if (x1 > x0 && y1 > y0) ctx.drawImage(im, x0 * e, y0 * e, (x1 - x0) * e, (y1 - y0) * e, x0 * T, y0 * T, (x1 - x0) * T, (y1 - y0) * T); }
  ctx.globalAlpha = g; ctx.globalCompositeOperation = o; ctx.imageSmoothingEnabled = S;
}
export const preparerLumiere = (h) => N.lumiere(h).forEach(([i]) => image("soleil-" + i));
/* La poussière qui passe dans la lumière : elle dérive, elle ne tombe pas. */
export function poussiere(ctx, now, k, vue) {
  if (k < 0.05) return; const o = ctx.globalCompositeOperation; ctx.globalCompositeOperation = "lighter"; ctx.fillStyle = "#ffe9bd"; const w = vue.x1 - vue.x0 + 4, h = vue.y1 - vue.y0 + 4;
  for (let i = 0; i < 70; i++) { const s = 0.18 + h1(i * 7) * 0.3, x = ((h1(i) * 97 + now / 1000 * s * 0.55 + Math.sin(now / 3100 + i) * 0.5) - vue.x0) % w, y = ((h1(i + 999) * 83 - now / 1000 * s * 0.22 + Math.cos(now / 3700 + i * 2) * 0.4) - vue.y0) % h, X = vue.x0 - 2 + (x < 0 ? x + w : x), Y = vue.y0 - 2 + (y < 0 ? y + h : y); ctx.globalAlpha = k * (0.12 + 0.30 * (0.5 + 0.5 * Math.sin(now / 900 + i * 1.7))); const r = h1(i + 5) < 0.25 ? 1 : 0.5; ctx.fillRect(X * T, Y * T, r, r); }
  ctx.globalAlpha = 1; ctx.globalCompositeOperation = o;
}

/* ── LES FLAMMES ── une flamme de cierge et sa lueur ; `n` : de quoi les faire vaciller chacune à son heure. */
const HALO = {}; const halo = (c, r) => { const k = c + r; if (!HALO[k]) { const v = document.createElement("canvas"); v.width = v.height = r * 2; const g = v.getContext("2d"), d = g.createRadialGradient(r, r, 0, r, r, r); d.addColorStop(0, c + "cc"); d.addColorStop(0.25, c + "55"); d.addColorStop(1, c + "00"); g.fillStyle = d; g.fillRect(0, 0, r * 2, r * 2); HALO[k] = v; } return HALO[k]; };
export function flamme(ctx, x, y, n, now, nk, k = 1) {
  const v = Math.sin(now / 130 + n * 2.1) * 0.5 + Math.sin(now / 71 + n * 5.3) * 0.3, X = x * T, Y = y * T, h = (2.6 + v * 0.5) * k, o = ctx.globalCompositeOperation; ctx.globalCompositeOperation = "lighter"; ctx.globalAlpha = (0.34 + 0.40 * nk) * (0.9 + v * 0.1); const r = (9 + 9 * nk) * k; ctx.drawImage(halo("#ffb04a", 32), X - r, Y - h / 2 - r, r * 2, r * 2); ctx.globalAlpha = 1; ctx.globalCompositeOperation = o;
  ctx.fillStyle = "#ff9a2e"; ctx.beginPath(); ctx.moveTo(X + v * 0.4, Y - h); ctx.quadraticCurveTo(X + 0.9 * k, Y - h * 0.35, X, Y); ctx.quadraticCurveTo(X - 0.9 * k, Y - h * 0.35, X + v * 0.4, Y - h); ctx.fill(); ctx.fillStyle = "#fff3c0"; ctx.fillRect(X - 0.3 * k, Y - h * 0.5, 0.6 * k, h * 0.42);
}
/* ⚠️ Chaque flamme se trie avec ce qui la porte : posées à la fin, elles brûlaient par-dessus qui passe devant (docs/PIEGES.md). Leur hauteur est celle des mèches de Blender (`feux`, monde.json) : `verify-nef` compare. */
const A = N.AUTEL, E = N.EMMARCHEMENT; export const FLAMMES = [...[0.35, 0.75, 1.15, 2.65, 3.05, 3.45].map((q) => [A.x + A.w - 0.35, A.y + A.h - q, 2.41, 1, A.y + A.h]), [E.x + 0.75, E.y + 0.8, 2.68, 1.25, E.y + 0.9], [E.x + 0.75, E.y + E.h - 0.8, 2.68, 1.25, E.y + E.h - 0.7], [N.MADONE.x - 0.42, N.MADONE.y + 0.2, 1.7, 0.8, 30.2], [N.MADONE.x + 0.42, N.MADONE.y + 0.2, 1.7, 0.8, 30.2]];
export function flammes(D, ctx, now, nk, vue) { FLAMMES.forEach(([x, y, z, k, tri], i) => { if (x > vue.x0 - 1 && x < vue.x1 + 1 && y - z > vue.y0 - 1 && y - z < vue.y1 + 1) D.push({ y: tri + 0.01, fn: () => flamme(ctx, x, y - z, i, now, nk, k) }); }); }
/* LE BRÛLOIR : douze cierges au plus ; le dernier allumé grandit. (`n` de l'hôte, `quand` : l'heure où j'ai vu le compte changer.) */
export const placeCierge = (i) => { const b = N.BRULOIR, k = Math.floor(i / 4), j = [1, 2, 0, 3][i % 4]; return [b.x + 0.28 + j * (b.w - 0.56) / 3, b.y + b.h - 0.14 - k * 0.3, 0.86 + k * 0.24]; };
export function cierges(ctx, n, quand, now, nk) { for (let i = Math.min(12, n) - 1; i >= 0; i--) { const [x, y, z] = placeCierge(i), u = i === n - 1 ? clamp((now - quand) / 700, 0, 1) : 1, h = 0.34 * T; ctx.fillStyle = "#f7edd6"; ctx.fillRect(x * T - 0.75, (y - z) * T - h, 1.5, h); ctx.fillStyle = "#d9c49a"; ctx.fillRect(x * T + 0.25, (y - z) * T - h, 0.5, h); if (u > 0.15) flamme(ctx, x, y - z - 0.34, i + 20, now, nk, 0.85 * u); } }

/* ── L'HORLOGE ── le cadran de vingt-quatre heures (midi en haut), la lune du soir, et le petit personnage qui sort à l'heure juste. */
export function horloge(ctx, min, mois, lune, now, nk) {
  const H = N.HORLOGE, X = H.x * T, Y = (H.y + 1.07 - H.cadran.z) * T, R = H.cadran.r * T, a = (min / 1440) * TAU + Math.PI, aig = (an, l, w, c, bout) => { ctx.save(); ctx.translate(X, Y); ctx.rotate(an); ctx.fillStyle = "#2a1c16"; ctx.fillRect(-w / 2 - 0.4, -l - 0.4, w + 0.8, l + 4.4); ctx.fillStyle = c; ctx.fillRect(-w / 2, -l, w, l + 3.6); if (bout) { ctx.beginPath(); ctx.arc(0, -l * 0.78, bout, 0, TAU); ctx.fillStyle = "#2a1c16"; ctx.fill(); ctx.beginPath(); ctx.arc(0, -l * 0.78, bout - 0.5, 0, TAU); ctx.fillStyle = c; ctx.fill(); } ctx.restore(); };
  aig(mois * TAU, R * 0.70, 0.7, "#c9d8f0", 0); aig(a, R * 0.90, 1.2, "#ffd25a", 2.6); aig(((min % 60) / 60) * TAU, R * 0.98, 0.8, "#fff3c4", 0); ctx.fillStyle = "#a3252c"; ctx.beginPath(); ctx.arc(X, Y, 1.7, 0, TAU); ctx.fill();
  /* 2026-12-27 — LE CALENDRIER DE LA VALLÉE, sous le cadran (Lund) : son aiguille fait un tour par an et montre le mois. Janvier est en haut, son milieu à midi. */
  { const y = (H.y + 1.05 - H.calend.z) * T, r = H.calend.r * T; ctx.save(); ctx.translate(X, y); ctx.rotate(mois * TAU - Math.PI / 12); ctx.fillStyle = "#2a1c16"; ctx.fillRect(-0.75, -r * 0.94, 1.5, r * 0.60); ctx.fillStyle = "#ffd25a"; ctx.fillRect(-0.4, -r * 0.92, 0.8, r * 0.57); ctx.beginPath(); ctx.arc(0, -r * 0.93, 1.1, 0, TAU); ctx.fill(); ctx.restore(); }
  { const y = (H.y + 0.75 - H.lune.z) * T, r = H.lune.r * T * 0.94; ctx.fillStyle = "#0f1a44"; ctx.beginPath(); ctx.arc(X, y, r, 0, TAU); ctx.fill(); ctx.save(); ctx.beginPath(); ctx.arc(X, y, r, 0, TAU); ctx.clip(); ctx.fillStyle = "#f6ecc8"; ctx.beginPath(); ctx.arc(X, y, r * 0.86, 0, TAU); ctx.fill(); ctx.fillStyle = "#0f1a44"; ctx.beginPath(); ctx.arc(X + r * 1.9 * (lune < 0.5 ? -lune * 2 : 2 - lune * 2), y, r * 0.90, 0, TAU); ctx.fill(); ctx.restore(); }
  /* l'automate : il avance, il frappe, il salue, il rentre (les huit premières minutes de jeu de chaque heure) */
  const u = (min % 60) / 9; if (u < 1) { const y = (H.y + 0.72 - H.niche.z + 0.48) * T, d = Math.sin(Math.min(1, Math.min(u, 1 - u) * 5) * Math.PI / 2), x = X - 9 * (1 - d) * (u < 0.5 ? 1 : -1), c = Math.floor(min / 60) % 4; ctx.save(); ctx.beginPath(); ctx.rect(X - 6.6, y - 14, 13.2, 14); ctx.clip(); ctx.fillStyle = "#ffcf6a22"; ctx.fillRect(X - 7, y - 14, 14, 14); ctx.fillStyle = ["#b3283a", "#2f6fc0", "#3f8a4a", "#6a3aa4"][c]; ctx.fillRect(x - 2.2, y - 7.4, 4.4, 7.4); ctx.fillStyle = "#e2ab3f"; ctx.fillRect(x - 2.2, y - 1.2, 4.4, 1.2); ctx.fillStyle = "#f0cda8"; ctx.fillRect(x - 1.6, y - 10.6, 3.2, 3.2); ctx.fillStyle = "#e2ab3f"; ctx.fillRect(x - 2, y - 11.8, 4, 1.4); const m = Math.sin(now / 170) * 0.7; ctx.save(); ctx.translate(x + 2, y - 6.4); ctx.rotate(-0.6 + (u > 0.25 && u < 0.75 ? m : 0)); ctx.fillStyle = "#8a5a2c"; ctx.fillRect(0, -0.5, 4.2, 1); ctx.fillStyle = "#c9ced6"; ctx.fillRect(3.4, -1.5, 1.6, 3); ctx.restore(); ctx.restore(); }
}
export const sonneA = (min) => Math.floor(min / 60);

/* ── L'ÉTOILE SONNANTE ── au sommet du buffet ; elle tourne quand l'organiste la tire (`a` : son angle). */
export function etoile(ctx, a) { const X = N.ORGUE.x * T, Y = (N.VAISSEAU.n + 1.6 - 26.9) * T; ctx.save(); ctx.translate(X, Y); ctx.rotate(a); ctx.fillStyle = "#7c4c12"; for (const [r, c] of [[5.6, "#7c4c12"], [4.7, "#ffd25a"]]) { ctx.fillStyle = c; ctx.beginPath(); for (let i = 0; i < 14; i++) { const q = i / 14 * TAU, l = i % 2 ? r * 0.42 : r; ctx.lineTo(Math.cos(q) * l, Math.sin(q) * l); } ctx.fill(); } ctx.fillStyle = "#fff3c4"; ctx.beginPath(); ctx.arc(0, 0, 1.2, 0, TAU); ctx.fill(); ctx.restore(); }

/* ── LE LABYRINTHE ── la voie s'éclaire derrière celui qui marche ; elle s'éteint doucement quand il a fini. `s` : où il en est, `k` : ce qu'il en reste. */
export function voie(ctx, s, k, now) {
  if (k < 0.01) return; const F = N.fil(), o = ctx.globalCompositeOperation; ctx.save(); ctx.lineCap = ctx.lineJoin = "round"; ctx.globalCompositeOperation = "lighter"; const trace = () => { ctx.beginPath(); for (let i = 0; i < F.length && F[i][2] <= s; i++) ctx.lineTo(F[i][0] * T, F[i][1] * T); const [x, y] = N.surFil(s); ctx.lineTo(x * T, y * T); ctx.stroke(); };
  ctx.strokeStyle = "#ffb84a"; ctx.globalAlpha = 0.20 * k; ctx.lineWidth = 5; trace(); ctx.globalAlpha = 0.42 * k; ctx.lineWidth = 2; trace(); ctx.strokeStyle = "#fff0c0"; ctx.globalAlpha = 0.55 * k; ctx.lineWidth = 0.75; trace();
  for (let i = 0; i < 16; i++) { const q = s - i * 0.55 - (now / 500 % 0.55); if (q < 0) break; const [x, y] = N.surFil(q); ctx.globalAlpha = k * 0.8 * (1 - i / 16); const h = (Math.sin(now / 300 + i * 1.9) * 0.5 + 0.5) * 5; ctx.fillStyle = "#ffe9a8"; ctx.fillRect(x * T - 0.5 + Math.sin(i * 7) * 2, y * T - h, 1, 1); }
  if (s >= N.longueurFil() - 0.4) { const r = 26 + Math.sin(now / 420) * 3; ctx.globalAlpha = 0.75 * k; ctx.drawImage(halo("#ffd25a", 32), N.LABY.x * T - r, N.LABY.y * T - r, r * 2, r * 2); for (let i = 0; i < 7; i++) { const a = i / 7 * TAU - Math.PI / 2 + now / 5000, u = (now / 1600 + i / 7) % 1; ctx.globalAlpha = k * (1 - u); ctx.fillStyle = ["#7fc4ff", "#ff9ab4", "#ffffff", "#ffe08a", "#ffb060", "#a8e07a", "#d0a8ff"][i]; ctx.fillRect(N.LABY.x * T + Math.cos(a) * (6 + u * 18) - 0.75, N.LABY.y * T + Math.sin(a) * (6 + u * 18) - u * 12 - 0.75, 1.5, 1.5); } }
  ctx.restore(); ctx.globalCompositeOperation = o;
}
/* L'eau des fonts : elle frémit quand on y trempe la main. */
export function fonts(ctx, now, t) { const u = (now - t) / 1600; if (u < 0 || u > 1) return; const X = N.FONTS.x * T, Y = (N.FONTS.y - 1.34) * T; ctx.save(); ctx.beginPath(); ctx.ellipse(X, Y, 11.5, 11, 0, 0, TAU); ctx.clip(); ctx.strokeStyle = "#eafaff"; for (const d of [0, 0.18, 0.36]) { const v = u - d; if (v <= 0) continue; ctx.globalAlpha = (1 - u) * 0.8; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.arc(X, Y, v * 15, 0, TAU); ctx.stroke(); } ctx.restore(); ctx.globalAlpha = 1; }

/* ── SŒUR MARTHE ── sa robe cache tout le corps : elle est dessinée entière, au même trait que les habitants. (x, y) : ses pieds, en cases. */
/* 2026-12-26 — `habit` : 2, une novice au voile blanc. `bas` : la génuflexion, de 0 à 1, toujours de profil. Descendre sa figure derrière une ligne du sol ne se lisait pas (« une sœur
   un peu plus petite ») : le genou de devant pousse la robe, elle traîne derrière, la semelle du pied droit se montre, et ses mains se joignent. */
export function soeur(ctx, x, y, dir, moving, now, parle, habit = 1, bas = 0) {
  const blancV = habit === 2, vo = blancV ? "#e9e3d6" : "#24222e", voC = blancV ? "#fffaf0" : "#3a3848", voO = blancV ? "#c4bcac" : "#17151f";
  const X = Math.round(x * T * 2) / 2, Y = Math.round(y * T * 2) / 2, q = moving ? Math.sin(now / 135) : 0, b = (moving ? Math.abs(Math.sin(now / 135)) * 0.5 : Math.sin(now / 1500) * 0.2) - 6 * bas, R = (a, c, w, h, k) => { ctx.fillStyle = k; ctx.fillRect(X + a, Y + c - b, w, h); }, noir = "#24222e", clair = "#3a3848", ombre = "#17151f", blanc = "#f4efe4", gris = "#cfc8ba", peau = "#f0cda8", joue = "#e3a48c";
  ctx.fillStyle = "rgba(20,12,30,.28)"; ctx.beginPath(); ctx.ellipse(X - 1.5 * bas * (dir === 2 ? -1 : 1), Y - 0.5, 6 + 2 * bas, 2.1, 0, 0, TAU); ctx.fill(); if (dir === 2) { ctx.save(); ctx.translate(X * 2, 0); ctx.scale(-1, 1); }
  /* les souliers, puis la robe : elle s'évase et balance au pas */
  if (moving) { ctx.fillStyle = "#120f18"; ctx.fillRect(X - 3 + (dir >= 2 ? q * 2 : 0), Y - 1.6 - (q > 0 && dir < 2 ? 0.8 : 0), 2.4, 1.6); ctx.fillRect(X + 0.6 - (dir >= 2 ? q * 2 : 0), Y - 1.6 - (q < 0 && dir < 2 ? 0.8 : 0), 2.4, 1.6); }
  if (bas > 0) {
    const g = bas; ctx.fillStyle = "#120f18"; ctx.fillRect(X - 5 - 4.6 * g, Y - 2.6, 2, 2);      // la semelle du pied droit
    ctx.fillStyle = noir; ctx.beginPath(); ctx.moveTo(X - 3.6, Y - 14 - b); ctx.lineTo(X + 3.2, Y - 14 - b); ctx.lineTo(X + 3.4 + 2.4 * g, Y - 8.4 + 1.4 * g); ctx.lineTo(X + 5 + 1.2 * g, Y - 1); ctx.lineTo(X - 5 - 3.6 * g, Y - 1); ctx.lineTo(X - 4.4 - 1.6 * g, Y - 4); ctx.fill();
    ctx.fillStyle = clair; ctx.beginPath(); ctx.moveTo(X + 0.5, Y - 7.6); ctx.lineTo(X + 3.2 + 2.2 * g, Y - 8 + 1.4 * g); ctx.lineTo(X + 3 + 2 * g, Y - 7 + 1.4 * g); ctx.lineTo(X + 0.5, Y - 6.8); ctx.fill(); ctx.fillStyle = ombre; ctx.fillRect(X + 1.6, Y - 6, 0.6, 5); ctx.fillStyle = clair; ctx.fillRect(X - 3 - 1.6 * g, Y - 4.4, 0.5, 3.4); ctx.fillStyle = ombre; ctx.fillRect(X - 1, Y - 5, 0.5, 4);
  } else { ctx.fillStyle = noir; ctx.beginPath(); ctx.moveTo(X - 3.6, Y - 14 - b); ctx.lineTo(X + 3.6, Y - 14 - b); ctx.lineTo(X + 5 + q * 0.5, Y - 1); ctx.lineTo(X - 5 + q * 0.5, Y - 1); ctx.fill(); R(-0.5 + q * 0.4, -10, 0.5, 9, clair); R(-3 + q * 0.4, -8, 0.5, 7, clair); R(2.6 + q * 0.4, -8, 0.5, 7, ombre); }
  if (dir === 0) {
    R(-5, -13.5, 2, 6.5, noir); R(3, -13.5, 2, 6.5, noir); R(-2.5, -9.5, 5, 2, ombre); R(-1.5, -9.2, 3, 1.4, peau); R(-3.5, -15, 7, 3.4, blanc); R(-3, -11.8, 6, 0.5, gris); R(-0.25, -12.6, 0.75, 2.6, "#e2ab3f"); R(-0.9, -12, 2, 0.6, "#e2ab3f");
    R(-5, -23, 10, 9.5, vo); R(-4.4, -23.6, 8.8, 1, vo); R(-4, -21.8, 8, 7.4, blanc); R(-3, -20.6, 6, 5.6, peau); R(-3, -15.4, 6, 0.6, gris); R(-2, -18.6, 1, 1.4, "#33241c"); R(1, -18.6, 1, 1.4, "#33241c"); R(-2.8, -17, 1, 0.8, joue); R(1.8, -17, 1, 0.8, joue); R(-1, -16.4, 2, parle && Math.sin(now / 90) > 0 ? 1 : 0.5, "#a8584a"); R(-5, -22.4, 0.7, 8, voC); if (blancV) { R(-4.2, -21.9, 8.4, 0.5, voO); R(-4.3, -21.4, 0.5, 7, voO); R(3.8, -21.4, 0.5, 7, voO); }
  } else if (dir === 1) { R(-5, -23, 10, 13.5, vo); R(-4.4, -23.6, 8.8, 1, vo); R(-5.4, -14, 10.8, 4.5, vo); R(-3, -21, 0.6, 11, voC); R(1.6, -20, 0.6, 10, voO); R(-5, -22, 0.6, 12, voC); }
  else { if (bas > 0) { R(-1.2, -12.6, 3.4, 3, clair); R(1.6, -12.4 + 0.6 * (1 - bas), 2.6, 2.4, clair); R(3.8, -13.2 + (1 - bas), 1.4, 2.6, peau); } else { R(-1.6 + q * 1.2, -13, 3, 6.4, clair); R(0 + q * 1.6, -7.4, 1.8, 1.6, peau); } R(-4.6, -23, 8, 9.5, vo); R(-5.4, -16, 4, 7, vo); R(-4, -23.6, 6.6, 1, vo); R(-0.6, -21.8, 4, 7.4, blanc); R(0.6, -20.6, 3.4, 5.4, peau); R(3.6, -18, 0.9, 1.2, peau); R(2.2, -18.6, 0.9, 1.4, "#33241c"); R(1.2, -17, 1, 0.8, joue); R(2.6, -16.3, 1.4, parle && Math.sin(now / 90) > 0 ? 1 : 0.5, "#a8584a"); R(-0.2, -15, 3.4, 2.6, blanc); R(-4.6, -22.4, 0.6, 12, voC); if (blancV) R(-1.1, -21.8, 0.5, 7.4, voO); }
  if (dir === 2) ctx.restore();
}
/* Le balai du sacristain, l'appareil du visiteur. */
export function balai(ctx, x, y, dir, now, bouge) { const X = x * T, Y = y * T, a = Math.sin(now / 260) * (bouge ? 0.1 : 0.4); ctx.save(); ctx.translate(X + (dir === 2 ? -5 : 5), Y - 9); ctx.rotate(a); ctx.fillStyle = "#8a5a2c"; ctx.fillRect(-0.5, -6, 1, 14); ctx.fillStyle = "#d9b56a"; ctx.fillRect(-2, 7, 4, 3.4); ctx.fillStyle = "#a8823c"; ctx.fillRect(-2, 7, 4, 0.8); ctx.restore(); }

/* Le cierge que sœur Marthe met dans la main, en fin de visite ; les songes de l'homme endormi. */
export function ciergeEnMain(ctx, x, y, dir, now, nk) { if (dir === 1) return; const X = x + (dir === 2 ? -0.36 : dir === 3 ? 0.36 : 0.28), Y = y - 0.62; ctx.fillStyle = "#f7edd6"; ctx.fillRect(X * T - 0.75, Y * T - 5, 1.5, 6); flamme(ctx, X, Y - 0.32, 77, now, nk, 0.8); }
export function zzz(ctx, x, y, now) { for (let i = 0; i < 3; i++) { const u = (now / 3400 + i / 3) % 1, X = x * T + Math.sin(u * 5 + i) * 1.6 + u * 4, Y = y * T - u * 11, k = 1 + u * 0.8; ctx.globalAlpha = Math.sin(u * Math.PI) * 0.75; ctx.fillStyle = "#efe6ff"; ctx.fillRect(X, Y, 3 * k, 0.8); ctx.fillRect(X, Y + 2.6 * k, 3 * k, 0.8); for (let j = 0; j < 3; j++) ctx.fillRect(X + (2 - j) * k * 0.9, Y + 0.6 + j * 0.8 * k, k, 0.8 * k); } ctx.globalAlpha = 1; }

/* ── REGARDER DE PRÈS ── (repère de l'écran, en pixels) : `h` la hauteur du tableau, `cx`, `cy` son milieu. */
const lueurEcran = (ctx, x, y, r, c, a) => { const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${c},${a.toFixed(3)})`); g.addColorStop(1, `rgba(${c},0)`); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); };
export function portrait(ctx, cx, cy, h, i, now, nk) {
  const im = image(i < 0 ? "voile" : "s" + i), w = h * 800 / 950, b = h * 0.055, v = 0.5 + 0.5 * Math.sin(now / 420) * Math.sin(now / 173); if (cy - h > ctx.canvas.height || cy + h < 0) return; lueurEcran(ctx, cx, cy + h * 0.1, h * 0.95, "255,176,90", 0.16 + 0.03 * v); if (!pret(im)) return;
  ctx.fillStyle = "rgba(0,0,0,.5)"; ctx.fillRect(cx - w / 2 - b + h * 0.012, cy - h / 2 - b + h * 0.02, w + b * 2, h + b * 2); for (const [k, c] of [[1, "#5a3a16"], [0.92, "#c8923a"], [0.72, "#f0cc74"], [0.60, "#a8742a"], [0.30, "#e2b456"], [0.16, "#5a3a16"]]) { ctx.fillStyle = c; ctx.fillRect(cx - w / 2 - b * k, cy - h / 2 - b * k, w + b * 2 * k, h + b * 2 * k); }
  ctx.drawImage(im, cx - w / 2, cy - h / 2, w, h); const o = ctx.globalCompositeOperation; ctx.globalCompositeOperation = "overlay"; const g = ctx.createRadialGradient(cx - w * 0.2, cy - h * 0.25, 0, cx, cy, h * 0.8); g.addColorStop(0, `rgba(255,214,150,${(0.22 + 0.05 * v).toFixed(3)})`); g.addColorStop(1, `rgba(20,8,24,${(0.42 + 0.12 * nk).toFixed(3)})`); ctx.fillStyle = g; ctx.fillRect(cx - w / 2, cy - h / 2, w, h); ctx.globalCompositeOperation = o;
  ctx.fillStyle = "#e2b456"; for (const [a, d] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { ctx.save(); ctx.translate(cx + a * (w / 2 + b * 0.5), cy + d * (h / 2 + b * 0.5)); ctx.rotate(Math.PI / 4); ctx.fillStyle = "#8a5a20"; ctx.fillRect(-b * 0.62, -b * 0.62, b * 1.24, b * 1.24); ctx.fillStyle = "#ffe09a"; ctx.fillRect(-b * 0.42, -b * 0.42, b * 0.84, b * 0.84); ctx.restore(); }
}
/* Le verre : la nuit il s'éteint ; le jour il déborde de lumière. */
function verre(ctx, im, cx, cy, w, h, now, nk, sol, forme, b = 0) { /* `b` : la bande de plomb noire en haut et en bas de l'image, laissée hors du cadre */ const k = (1 - nk) * (0.45 + 0.55 * sol), o = ctx.globalCompositeOperation; ctx.save(); forme(); ctx.clip(); ctx.drawImage(im, cx - w / 2, cy - h * (0.5 + b), w, h * (1 + 2 * b)); ctx.fillStyle = `rgba(8,8,26,${(0.62 * (1 - k)).toFixed(3)})`; ctx.fillRect(cx - w / 2, cy - h / 2, w, h); ctx.globalCompositeOperation = "lighter"; ctx.globalAlpha *= 0.34 * k; ctx.drawImage(im, cx - w / 2, cy - h * (0.5 + b), w, h * (1 + 2 * b)); ctx.restore(); ctx.globalCompositeOperation = "lighter"; const x = cx + Math.sin(now / 5200) * w * 0.25; lueurEcran(ctx, x, cy - h * 0.2, Math.max(w, h) * 0.75, "255,226,170", 0.13 * k); ctx.globalCompositeOperation = o; }
export function verriere(ctx, cx, cy, h, nom, now, nk, sol) { const im = image(nom), w = h * 0.54; if (!pret(im) || cy + h < 0 || cy - h > ctx.canvas.height) return; const e = w * 0.05, ogive = (m) => { ctx.beginPath(); ctx.moveTo(cx - w / 2 - m, cy + h / 2 + m); ctx.lineTo(cx - w / 2 - m, cy - h * 0.24); ctx.quadraticCurveTo(cx - w / 2 - m, cy - h * 0.42 - m, cx, cy - h / 2 - m * 1.5); ctx.quadraticCurveTo(cx + w / 2 + m, cy - h * 0.42 - m, cx + w / 2 + m, cy - h * 0.24); ctx.lineTo(cx + w / 2 + m, cy + h / 2 + m); ctx.closePath(); }; ctx.fillStyle = "#6b5638"; ogive(e * 1.5); ctx.fill(); ctx.fillStyle = "#c2a878"; ogive(e * 1.15); ctx.fill(); ctx.fillStyle = "#4a3822"; ogive(e * 0.3); ctx.fill(); verre(ctx, im, cx, cy, w, h, now, nk, sol, () => ogive(0), 0.046); }
export function rosace(ctx, cx, cy, h, now, nk, sol) { const im = image("rose"); if (!pret(im)) return; for (const [k, c] of [[0.545, "#6b5638"], [0.53, "#c2a878"], [0.508, "#4a3822"]]) { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(cx, cy, h * k, 0, TAU); ctx.fill(); } verre(ctx, im, cx, cy, h, h, now, nk, sol, () => { ctx.beginPath(); ctx.arc(cx, cy, h / 2, 0, TAU); }); }
/* 2026-12-26 — LA CLÔTURE DU CHŒUR, DE PRÈS : les deux pans à la suite, la scène qu'on regarde au milieu et ses voisines dans l'ombre. `pos` : de 0 à 4, avec des virgules pendant qu'on passe de l'une à l'autre.
   Les images sont prises de face par Blender (`nef.py … cloture`), de 1,30 à 3,12 cases de haut. */
export function cloture(ctx, cx, cy, h, pos, now, nk) {
  const e = h / 1.82, ou = (i) => { const s = N.SCENES[i]; return s.m + (s.p ? N.CLOTURE[0].w + 0.7 : 0); }, a = Math.floor(pos), b = Math.min(a + 1, N.SCENES.length - 1), u = pos - a, ici = ou(a) * (1 - u) + ou(b) * u, W = ctx.canvas.width, v = 0.5 + 0.5 * Math.sin(now / 420) * Math.sin(now / 173); lueurEcran(ctx, cx, cy, h * 0.9, "255,186,104", 0.10 + 0.03 * v);
  N.CLOTURE.forEach((c, p) => { const x = cx + ((p ? N.CLOTURE[0].w + 0.7 : 0) - ici) * e, w = c.w * e; if (x > W || x + w < 0) return; for (const [q, al] of [["jour", 1], ["nuit", nk]]) { if (al < 0.02 || (q === "jour" && nk > 0.98)) continue; const im = image(`cloture-${p}-${q}`); if (!pret(im)) continue; const g = ctx.globalAlpha; ctx.globalAlpha = g * al; ctx.drawImage(im, x, cy - h / 2, w, h); ctx.globalAlpha = g; } });
  const d = N.SCENES[a].l * (1 - u) * e / 2 + N.SCENES[b].l * u * e / 2; for (const s of [-1, 1]) { const g = ctx.createLinearGradient(cx + s * d * 0.98, 0, cx + s * d * 1.7, 0); g.addColorStop(0, "rgba(14,8,14,0)"); g.addColorStop(1, "rgba(14,8,14,.86)"); ctx.fillStyle = g; ctx.fillRect(s < 0 ? 0 : cx + d * 0.98, cy - h / 2 - 1, s < 0 ? cx - d * 0.98 : W - cx - d * 0.98, h + 2); }
}
/* 2026-12-26 — UNE STATUE DE PRÈS, pour sa fiche : son portrait pris de face par Blender (`nef.py … statues`), dans un mince filet d'or ; l'Annonciation en montre deux, côte à côte. */
export const PORTRAIT_L = 0.62;
export function statue(ctx, cx, cy, h, ids, nk) {
  const w0 = h * PORTRAIT_L, k = Math.min(1, ctx.canvas.width * 0.94 / (w0 * ids.length)), w = w0 * k, H = h * k, x0 = cx - w * ids.length / 2, f = Math.max(2, H * 0.008); lueurEcran(ctx, cx, cy, H * 0.8, "255,186,104", 0.10);
  ctx.fillStyle = "#2a1a14"; ctx.fillRect(x0 - f * 2.4, cy - H / 2 - f * 2.4, w * ids.length + f * 4.8, H + f * 4.8); ctx.fillStyle = "#b8892f"; ctx.fillRect(x0 - f, cy - H / 2 - f, w * ids.length + f * 2, H + f * 2);
  ids.forEach((id, i) => { for (const [q, al] of [["jour", 1], ["nuit", nk]]) { if (al < 0.02 || (q === "jour" && nk > 0.98)) continue; const im = image(`st-${id}-${q}`); if (!pret(im)) continue; const g = ctx.globalAlpha; ctx.globalAlpha = g * al; ctx.drawImage(im, x0 + i * w, cy - H / 2, w, H); ctx.globalAlpha = g; } });
}
/* Le grand livre ouvert : la page est blanche ici, la phrase du jour s'écrit dessus (`NefHud.js`). */
/* Le grand livre : à gauche, l'enluminure du jour (une des neuf verrières, peinte en petit) ; à droite, la phrase, posée par `NefHud.js` (`.nef-legende blockquote`, mêmes cotes). */
export function livre(ctx, cx, cy, h, now, nk, v0 = 0) { const w = Math.min(h * 1.45, ctx.canvas.width * 0.94), H = w / 1.45, v = 0.5 + 0.5 * Math.sin(now / 390) * Math.sin(now / 151); lueurEcran(ctx, cx, cy - H * 0.3, w * 0.8, "255,180,96", 0.18 + 0.04 * v); ctx.fillStyle = "#4a2a18"; ctx.fillRect(cx - w / 2 - w * 0.02, cy - H / 2 - w * 0.012, w * 1.04, H + w * 0.034); for (const s of [-1, 1]) { const g = ctx.createLinearGradient(cx, 0, cx + s * w / 2, 0); g.addColorStop(0, "#b99e6e"); g.addColorStop(0.09, "#efe0bb"); g.addColorStop(0.5, "#fbf3dc"); g.addColorStop(1, "#e6d3a6"); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(cx, cy - H / 2 + H * 0.02); ctx.quadraticCurveTo(cx + s * w * 0.2, cy - H / 2 - H * 0.03, cx + s * w / 2, cy - H / 2 + H * 0.02); ctx.lineTo(cx + s * w / 2, cy + H / 2); ctx.quadraticCurveTo(cx + s * w * 0.2, cy + H / 2 - H * 0.05, cx, cy + H / 2); ctx.fill(); } { const e = H * 0.74, x = cx - w * 0.258, l = e * 0.62; ctx.fillStyle = "#b8892f"; ctx.fillRect(x - l / 2 - w * 0.012, cy - e / 2 - w * 0.012, l + w * 0.024, e + w * 0.024); ctx.fillStyle = "#23305e"; ctx.fillRect(x - l / 2 - w * 0.007, cy - e / 2 - w * 0.007, l + w * 0.014, e + w * 0.014); ctx.fillStyle = "#e9c667"; for (let i = 0; i < 26; i++) { const k = i / 26 * 2 * (l + e), [px, py] = k < l ? [k, 0] : k < l + e ? [l, k - l] : k < 2 * l + e ? [2 * l + e - k, e] : [0, 2 * (l + e) - k]; ctx.beginPath(); ctx.arc(x - l / 2 + px, cy - e / 2 + py, w * 0.0032, 0, 6.3); ctx.fill(); } verriere(ctx, x, cy, e * 0.93, "v" + v0, now, nk * 0.4, 0.4); ctx.globalCompositeOperation = "multiply"; ctx.fillStyle = "rgba(226,200,150,.55)"; ctx.fillRect(x - l / 2, cy - e / 2, l, e); ctx.globalCompositeOperation = "source-over"; }
  ctx.fillStyle = "#a3252c"; ctx.fillRect(cx - w * 0.005, cy - H * 0.49, w * 0.01, H * 1.06); ctx.fillStyle = `rgba(40,18,6,${(0.10 + 0.14 * nk).toFixed(3)})`; ctx.fillRect(cx - w / 2, cy - H / 2, w, H); }

/* ══ LEVER LES YEUX ══ une vue à 360° peinte depuis là où l'on est assis, regardée par une petite fenêtre qu'on tourne.
   `lacet` : 0 regarde l'est (le chœur), π/2 le sud ; `tangage` : vers le haut. Le même calcul sert à y remettre les gens (`projete`). */
export const OEIL = { nef: [31, 42, 1.55], choeur: [62.8, 42, 1.6], orgue: [36, 37.9, 15.1] };
export const versAngles = (v, x, y, z) => { const o = Array.isArray(v) ? v : OEIL[v], dx = x - o[0], dy = y - o[1], d = Math.hypot(dx, dy); return [Math.atan2(dy, dx), Math.atan2(z - o[2], d), Math.hypot(d, z - o[2])]; };
export function projete(R, w, h, lacet, tang) { const cy = Math.cos(R.lacet), sy = Math.sin(R.lacet), ct = Math.cos(R.tang), st = Math.sin(R.tang), X = Math.cos(tang) * Math.cos(lacet), Y = Math.cos(tang) * Math.sin(lacet), Zz = Math.sin(tang), a = X * cy + Y * sy, dr = -X * sy + Y * cy, av = a * ct + Zz * st, ht = -a * st + Zz * ct; if (av < 0.08) return null; const f = h / 2 / Math.tan(R.champ / 2); return [w / 2 + dr / av * f, h / 2 - ht / av * f, f / av]; }
/* Une vue avec ses portraits remis dans leurs cadres (voilés ou non). `peintre` rend la taille et de quoi peindre la vue décalée de `y0` (par bandes pour WebGL, d'un coup sans lui). */
function peintre(im, v, nuit, vus, max) {
  const pt = image("portraits"), k = Math.min(1, max / im.width), W = Math.round(im.width * k), H = Math.round(im.height * k), P = (x, y, z) => { const [l, t] = versAngles(v, x, y, z); return [(0.5 + l / TAU) * W, (0.5 - t / Math.PI) * H]; };
  return { W, H, peint: (g, y0) => {   // `y0` : le haut de la bande qu'on peint
  const bas = y0 + g.canvas.height, hors = (...y) => Math.max(...y) < y0 - 4 || Math.min(...y) > bas + 4; g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(im, 0, -y0, W, H);
  if (v !== "orgue") for (const t of N.TABLEAUX) { const y = t.y + 0.16, [ax, ay] = P(t.x - 0.80, y, t.z + 0.95), [bx, by] = P(t.x + 0.80, y, t.z + 0.95), [cx, cy] = P(t.x - 0.80, y, t.z - 0.95); if (Math.abs(bx - ax) > W / 3 || hors(ay, by, cy, by + cy - ay)) continue; g.save(); g.setTransform((bx - ax) / 104, (by - ay) / 104, (cx - ax) / 124, (cy - ay) / 124, ax, ay - y0); g.drawImage(pt, (vus[t.i] ? t.i : 7) * 104, 0, 104, 124, 0, 0, 104, 124); g.fillStyle = nuit ? "rgba(30,16,8,.36)" : "rgba(60,36,10,.22)"; g.fillRect(0, 0, 104, 124); g.restore(); }
  } };
}
/* Le regard : une toile WebGL à part, recopiée dans l'image. Sans WebGL, on glisse dans l'image à plat : moins juste, jamais noir. */
/* 2026-12-25 — LES GENS Y SONT EN VOLUME (`nefFigures.js`) : `peindre(…, gens, planches, now)` les peint avec la vue, dans la même toile, éclairés et cachés par elle. */
/* 2026-12-25 (suite) — D'OÙ L'ON EST : `v` peut être un œil, { o: [x, y, z], nom: la vue d'avant la plus proche, assis }. La vue se calcule alors de là (`nefMonde.js`) ; si le volume ne vient pas, ou si `monde` est coupé, on retombe sur les
   panoramas fixes ci-dessous. */
/* 2026-12-29 — LE VOLUME SE LIT SUR UN FIL À PART (`nefVolume.worker.js`) : `JSON.parse` d'une grande salle arrêtait l'image. `ouvrierVolume` reçoit de FermeGame.js de quoi l'ouvrir (la forme que Next reconnaît) ; sans lui, ou s'il échoue, on lit ici comme avant. */
let naissance = null, OUV = null, OID = 0; const COURSES = new Map(); export const ouvrierVolume = (f) => { naissance = f; };
function lireFichier(b) {
  const ici = () => b.text().then((t) => JSON.parse(t)); if (!naissance || typeof Worker === "undefined") return ici();
  try { if (!OUV) { OUV = naissance(); OUV.onmessage = ({ data: d }) => { const c = COURSES.get(d.id); COURSES.delete(d.id); if (c) (d.j ? c.ok(d.j) : c.non(d.erreur)); }; OUV.onerror = () => { naissance = null; OUV = null; for (const c of COURSES.values()) c.non("fil"); COURSES.clear(); }; } } catch { naissance = null; return ici(); }
  return new Promise((ok, non) => { const id = ++OID; COURSES.set(id, { ok, non }); OUV.postMessage({ id, b }); }).catch(ici);
}
/* 2026-12-29 — UN FOYER : un lieu, son volume, sa lumière, ce qu'il a demandé, son monde (`Mo`). La cathédrale n'en a qu'un ; l'hôtel de ville garde vivants la salle où l'on est et ses voisines. */
function creerFoyer(lieu, S) {
  const pre = lieu ? lieu.pre : "", ou = pre + (lieu && lieu.cle ? lieu.cle + "-" : ""), F = { cle: lieu && lieu.cle, lieu, Mo: null, volume: null, J: null, jt: false, D: new Set(), vu: 0 };
  F.lumiere = () => { if (!F.jt) { F.jt = true; fetch(`/town/nef/${ou}lumiere-gens.json`).then((r) => r.json()).then((j) => { F.J = j; }).catch(() => { F.jt = false; }); } return F.J; };
  F.lit = () => { if (!F.volume) { const v = F.volume = { fait: false, j: null }, f = `/town/nef/${ou}monde.json`, d = AVANCES.get(f); AVANCES.delete(f); (d || fetch(f, { cache: "no-cache" })).then((r) => { if (r instanceof Blob) return r; if (!r || !r.ok) throw 0; return r.blob(); }).catch(() => chercherFichier(f, 5)).then(lireFichier).then((j) => { v.j = j; v.version = j.version || ""; v.fait = true; }).catch(() => { v.fait = true; if (F.volume === v) F.volume = null; }); } return F.volume; };
  const nom = (n) => pre + (F.volume && F.volume.version ? n + "?" + F.volume.version : n);
  F.SO = { volume: F.lit, matin: () => !!(S.heure && S.heure.matin), decoder: (n) => decoder(nom(n)), prevoir: (n) => { const k = nom(n); F.D.add(k); fichier(k).catch(() => {}); } }; return F;
}
export function creerRegard({ monde = true, lieu = null } = {}) {
  let c = null, gl = null, Sc = null, tex = null, cle = "", plat = null, max = 4096, X = null, temps = 0; const S = { lacet: 0, tang: 0.16, champ: 1.25, pret: false, gens: 0, effets: true, ciel: 1, feux: [] }, SO = N.soleil(N.HEURES[2]), so = (() => { const l = Math.hypot(...SO); return [SO[0] / l, SO[1] / l, SO[2] / l]; })();
  /* 2026-12-29 — les foyers vivants : celui d'où l'on regarde (`F`), et les voisins qui se préparent (`voisin`). Trois sur un ordinateur, deux ailleurs : chacun pèse trois cents mégaoctets sur la carte graphique. */
  const copie = () => (lieu && lieu.cle ? { ...lieu } : lieu), FOY = new Map(); let F = creerFoyer(copie(), S); FOY.set(F.cle, F); const nombre = () => (leger3d() ? 2 : 3), naitre = (f) => { if (gl && X && monde && !f.Mo) f.Mo = creerMonde(gl, X, N, f.lieu); };
  const foyer = (cle, grille) => { let f = FOY.get(cle); if (!f) { for (const [k, v] of [...FOY].sort((a, b) => a[1].vu - b[1].vu)) { if (FOY.size < nombre()) break; if (v === F) continue; if (F.Mo) F.Mo.emprunter(null); if (v.Mo) v.Mo.lacher(true); FOY.delete(k); } f = creerFoyer({ ...lieu, cle, grille }, S); FOY.set(cle, f); } naitre(f); f.vu = ++temps; return f; };
  let essai = -1; const defaire = () => { lacher(true); const e = gl && !gl.isContextLost() && gl.getExtension("WEBGL_lose_context"); if (e) e.loseContext(); c = gl = Sc = X = tex = null; FOY.clear(); F = creerFoyer(copie(), S); FOY.set(F.cle, F); S.pret = false; };      // 2026-12-28 : la qualité a changé (qualite3d.js), la scène se refait
  /* 2026-12-29 — LA SCÈNE PEUT TOMBER, ET SE RELÈVE. Trouvé par l'audit : la carte graphique reprend sa mémoire quand elle en manque ou que la tablette dort (« contexte perdu »), et un volume peut ne jamais arriver sur un wifi qui hésite. La vue restait
     alors noire, ou la touche V sans effet, jusqu'au rechargement de la page. Perdue : on la refait tout de suite. En échec : on la refait au bout de quinze secondes. */
  let repos = 0; const perdue = () => !!(gl && gl.isContextLost()), echec = () => !!c && !perdue() && (!gl || (monde && (!F.Mo || F.Mo.rate))), renait = () => { if (!c) return false; if (perdue()) return true; if (!echec()) { repos = 0; return false; } const t = performance.now(); if (!repos) repos = t + 15000; return t > repos; };
  function ouvrir() { if (c && (essai !== essai3d() || renait())) { repos = 0; defaire(); } if (c) return; essai = essai3d(); c = document.createElement("canvas"); const o = { alpha: false, antialias: true, depth: true, stencil: true }; gl = c.getContext("webgl", o) || c.getContext("experimental-webgl", o); if (!gl) return; Sc = FG.creerScene(gl); if (!Sc) { gl = null; return; } if (monde && Sc.outils) { X = { ...Sc.outils, so }; naitre(F); } max = Math.min(5120, gl.getParameter(gl.MAX_TEXTURE_SIZE)); }
  const lumiere = () => F.lumiere();
  /* 2026-12-25 — LA VUE S'OUVRE PAR TRANCHES : décoder, puis la vue et ses portraits, la distance, le soleil, cinq millisecondes par image. D'un bloc : 367 ms de gel en s'asseyant. L'appelant attend déjà (`false`) tant qu'elle n'est
     pas prête. Quand la nuit tombe ou qu'un portrait se dévoile sous nos yeux, l'ancienne vue reste jusqu'à ce que la neuve soit entière. */
  let veut = "", suite = null, neuve = null, lues = [], de = "", nuitDe = false; const nomVue = (v, nuit) => `vue-${v}-${nuit ? "nuit" : "jour"}`, ferme = () => { for (const o of lues) o.ferme(); lues = []; }, oublie = () => { ferme(); if (neuve) gl.deleteTexture(neuve); neuve = suite = null; veut = ""; };
  function* ouvre(v, nuit, vus, k) {
    const a = decoder(nomVue(v, nuit)), b = gl && Sc.taille(v) ? null : gl ? decoder("prof-" + v, true) : null, pt = image("portraits"), is = image("soleil-gens"); lues = b ? [a, b] : [a]; while (!a.fait || !pt.complete || (gl && !is.complete) || (b && !b.fait)) yield 1;
    if (!a.im) { ferme(); while (true) yield 1; } const p = peintre(a.im, v, nuit, vus, max);   // la vue n'est pas venue : on reste dans la nef, comme avant
    if (!gl) { const t = document.createElement("canvas"); t.width = p.W; t.height = p.H; const g = t.getContext("2d"); g.imageSmoothingQuality = "high"; p.peint(g, 0); plat = t; }
    else { neuve = gl.createTexture(); yield* Sc.verser(neuve, p.W, p.H, p.peint, false); a.ferme(); if (b && b.im) yield* Sc.fond(b.im, v); if (pret(is)) Sc.astre(is); if (tex) gl.deleteTexture(tex); tex = neuve; neuve = null; }
    ferme(); cle = k; de = v; nuitDe = nuit;
  }
  const repli = !lieu;      // la chambre des cloches n'a pas de panorama fixe d'avant : sans volume, on y reste dans la vue du jeu
  const parVolume = (v) => !!(typeof v === "object" && !v.fixe && F.Mo && !F.Mo.rate);
  function charge(v, nuit, vus) {      // 2026-12-27 — `nuit` : la part de nuit, 0 à 1 ; les panoramas fixes, eux, n'ont que deux lumières
    if (typeof v === "object") { ouvrir(); if (parVolume(v)) { lumiere(); image("portraits"); const is = image("soleil-gens"); if (pret(is)) Sc.astre(is); return F.Mo.charge(v.o, nuit, F.SO) && !!F.J; } if (!repli) return false; v = v.nom; }
    nuit = nuit > 0.5; ouvrir(); const k = v + nuit + vus.map((q) => (q ? 1 : 0)).join(""); if (gl) lumiere(); if (k === cle) { if (suite) oublie(); return true; } if (k !== veut) { oublie(); veut = k; suite = ouvre(v, nuit, vus, k); }
    const t0 = performance.now(); let r; do r = suite.next(); while (!r.done && r.value !== 1 && performance.now() - t0 < 5); if (r.done) { suite = null; veut = ""; } return cle === k || (cle !== "" && de === v);
  }
  /* Près d'une chaise, les fichiers arrivent et les gens se sculptent, `ms` par image ; pendant qu'on s'assoit (`vus` donné), la vue se prépare aussi. Quand elle s'ouvre, tout est là. */
  function appreter(v, nuit, vus, gens, planches, ms) { ouvrir(); image("portraits"); if (parVolume(v)) { charge(v, nuit, vus); Sc.avance(gens, planches, ms); return; } if (!repli) return; if (typeof v === "object") v = v.nom; fichier(nomVue(v, nuit > 0.5)).catch(() => {}); if (gl) { lumiere(); image("soleil-gens"); fichier("prof-" + v).catch(() => {}); } if (vus && !charge(v, nuit, vus)) return; if (gl) Sc.avance(gens, planches, ms); }
  /* 2026-12-27 — on est dans l'église, on regardera peut-être : ce qui est long se fait maintenant, trois millisecondes par image. */
  let foule = 0; function eveiller(v, nuit, gens, planches) { if (!possible()) return; ouvrir(); if (!parVolume(v)) return; lumiere(); image("portraits"); image("soleil-gens"); if (F.Mo.eveiller(v.o, nuit, F.SO, 3) && performance.now() > foule && Sc.avance(gens(), planches, 3)) foule = performance.now() + 1500; }      // puis les gens d'ici se sculptent : ils entraient un par un dans la vue ouverte
  function peindre(ctx, w, h, v, nuit, vus, gens = [], planches = null, now = 0) {
    peint3d(); if (!charge(v, nuit, vus)) return (S.pret = false); S.pret = true; const vol = parVolume(v), dj = Math.min(0.1, (now - (S.jnT || 0)) / 1000), saute = now - (S.jnT || 0) > 1500; S.jnT = now; S.jn = saute || S.jn == null ? +nuit : S.jn + clamp(nuit - S.jn, -dj / 2, dj / 2);      /* un jour neuf, le menu dev : deux secondes de fondu, jamais une bascule */ const teinte = FG.teintesDe(S.heure, S.jn, !!lieu); if (vol) nuit = S.jn; if (!vol) { if (typeof v === "object") v = v.nom; nuit = nuitDe; } const e = Math.min(1, (petit3d() ? 1000 : 1500) / w), cw = Math.round(w * e), ch = Math.round(h * e), ty = Math.tan(S.champ / 2), tx = ty * w / h; ctx.imageSmoothingEnabled = true;
    if (vol) { if (c.width !== cw || c.height !== ch) { c.width = cw; c.height = ch; } S.gens = Sc.peindre(null, { S, tx, ty, o: v.o, assis: v.assis, so, monde: F.Mo, effets: S.effets, ciel: S.ciel, feux: S.feux, decor: S.decor || null, miroirs: S.miroirs && S.miroirs.length ? S.miroirs : null, vus, portraits: image("portraits"), nuit, teinte, pas: "|" + [...teinte.a, ...teinte.b].map((q) => Math.round(q * 40)).join(), w: cw, h: ch }, null, F.J, gens, planches, now, 1); ctx.drawImage(c, 0, 0, w, h); }
    else if (gl) { if (c.width !== cw || c.height !== ch) { c.width = cw; c.height = ch; } const ip = Sc.taille(v); S.gens = Sc.peindre(tex, { S, tx, ty, o: OEIL[v], so, nom: v, haut: ip ? 1 - 2 * ip.height / ip.width : 0.36,   /* ce que la carte de profondeur a de coupé en haut, lu sur elle : arrondi autrement, un demi-point de décalage et les bords font des marches */ nuit, w: cw, h: ch }, ip, F.J, gens, planches, now, 1); ctx.drawImage(c, 0, 0, w, h); }
    else { const W = plat.width, H = plat.height, sw = 2 * Math.atan(tx) / TAU * W, sh = S.champ / Math.PI * H, x = (((0.5 + S.lacet / TAU) * W - sw / 2) % W + W) % W, y = clamp((0.5 - S.tang / Math.PI) * H - sh / 2, 0, H - sh); ctx.drawImage(plat, x, y, sw, sh, 0, 0, w, h); if (x + sw > W) ctx.drawImage(plat, x - W, y, sw, sh, 0, 0, w, h); } return true;
  }
  const lacher = (tout) => { if (gl) { for (const f of FOY.values()) if (f.Mo) f.Mo.lacher(tout); if (tout && X && X.commun && X.commun.get("Ef")) X.commun.get("Ef").lacher(true); if (tout) for (const [k, f] of FOY) if (f !== F) FOY.delete(k); oublie(); Sc.lacher(tout); if (tex) gl.deleteTexture(tex); tex = null; } suite = null; cle = veut = de = ""; plat = null; };
  /* PASSER D'UN LIEU À L'AUTRE (l'hôtel de ville en a onze) : l'appelant a déjà mis à jour `lieu.cle` et `lieu.grille`. La salle qu'on quitte reste vivante, celle où l'on entre l'est souvent déjà. */
  const changer = () => { const avant = F; F = foyer(lieu.cle, lieu.grille); if (F.Mo) F.Mo.emprunter(null); if (avant.Mo) avant.Mo.emprunter(null); S.pret = false; };
  /* 2026-12-29 — LA SALLE D'À CÔTÉ, quelques millisecondes par image, une fois celle-ci posée. `o` : d'où on la verra en entrant. Rend vrai quand elle est prête ; `pres` : la porte est assez proche pour qu'elle prête ses couleurs ; `loin` : la porte ne l'est pas encore, de petites images suffisent (nefMonde.js, `petit`). */
  function voisin(cle, grille, o, nuit, ms, pres, loin = false) { if (!gl || !F.Mo || !F.Mo.calme || cle === F.cle) return false; const f = foyer(cle, grille); if (!f.Mo || f.Mo.rate) return false; const L = f.lumiere(), ok = f.Mo.charge(o, nuit, f.SO, ms, true, loin) && !!L; if (ok) f.Mo.eclairer(L, nuit, ""); if (pres) F.Mo.emprunter(ok ? f.Mo.premier(o) : null); return ok; }
  const pretPour = (cle) => { const f = FOY.get(cle); return !!(f && f.Mo && f.Mo.entier && f.J); };
  const possible = () => monde && (!c || renait() || !!(gl && F.Mo && !F.Mo.rate));      // la vue depuis n'importe où n'a de sens que calculée
  return { S, peindre, appreter, eveiller, ouvrir, lacher, changer, voisin, pretPour, vivants: () => [...FOY].map(([k, f]) => [k, !!(f.Mo && f.Mo.entier), !!f.J]), parVolume, possible, /* 2026-12-27 — la part arrivée de ce que la vue demande, de 0 à 1 : l'attente la montre (`nefJeu.js`) */ avance: () => { const n = F.D.size; let k = 0; for (const q of F.D) if (ARRIVES.has(q)) k++; return (F.volume && F.volume.fait ? 0.2 : 0) + (n ? 0.8 * k / n : 0); }, prevoir: (nuit) => { const v = F.lit(); if (!v.fait) return; for (const p of nuit <= 0 ? ["jour"] : nuit >= 1 ? ["nuit"] : ["jour", "nuit"]) for (const n of ["pave-" + p, "verres", "statues-" + p, ...YEUX_ENTREE.map((i) => `oeil-${i}-${p}`)]) F.SO.prevoir(n); }, etat: () => (F.Mo ? { ...F.Mo.etat, rate: F.Mo.rate } : null), perdre: () => { const e = gl && gl.getExtension("WEBGL_lose_context"); if (e) e.loseContext(); },      /* `perdre` : pour le harnais, la carte graphique qui reprend tout */
    /* 2026-12-30 — sur une tablette, on ne bâtit pas un second lieu en gardant le premier : ses fichiers seulement (le volume, les quatre vues les plus proches de `o`). */
    prevoirDe: (nuit, o) => { if (!F.lit().fait || !lieu || !lieu.yeux) return; const p = nuit > 0.5 ? "nuit" : "jour"; lieu.yeux.map((y, i) => [Math.hypot(y[0] - o[0], y[1] - o[1]), i]).sort((a, b) => a[0] - b[0]).slice(0, 4).forEach(([, i]) => F.SO.prevoir(`oeil-${i}-${p}`)); },
    projete: (w, h, l, t) => projete(S, w, h, l, t) };
}
/* Un bout de la vue de l'orgue, à plat et en miroir : ce que l'organiste voit dans son rétroviseur. Rend de quoi y poser les gens. */
export function retroviseur(g, w, h, nuit) { const im = image(`vue-orgue-${nuit ? "nuit" : "jour"}`); if (!pret(im)) return null; const W = im.width, H = im.height, ch = 1.02, sw = ch / TAU * W, sh = sw * h / w, y0 = (0.5 + 0.40 / Math.PI) * H - sh / 2, x0 = 0.75 * W - sw / 2; g.save(); g.translate(w, 0); g.scale(-1, 1); g.imageSmoothingEnabled = true; g.drawImage(im, x0, y0, sw, sh, 0, 0, w, h); g.restore(); return (x, y, z) => { const [l, t, d] = versAngles("orgue", x, y, z), X = ((0.5 + l / TAU) * W - x0) / sw * w, Y = ((0.5 - t / Math.PI) * H - y0) / sh * h; return [w - X, Y, W / TAU / d / sw * w]; }; }
