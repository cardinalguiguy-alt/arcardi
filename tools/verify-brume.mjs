/* =============================================================================
   verify-brume.mjs — LA BRUME DU MATIN (2026-11-22, `components/ferme/brume.js`).
   Ce que le banc tient :
   1. QUEL MATIN : la part des matins de brume suit la saison (`CHANCE`) ; aucune sous la pluie, la neige, sur la neige, par grand vent,
      après une aube couverte ; pleine au petit matin, elle se dissout après le lever et il n'en reste rien à midi ; un matin = une brume
      (déterministe), et son épaisseur change d'un matin à l'autre.
   2. LE CHAMP : dans [0, 1] ; il rampe lentement (d'un quart de seconde à l'autre, presque rien ne change).
   3. LA NAPPE : rien à force nulle ; plus dense sur l'eau que sur les prés, plus sur les prés que sur les chemins ; des TROUÉES même sur
      l'eau (jamais un aplat : le premier jet délavait la rivière) ; quatre niveaux seulement ; elle s'amincit quand la force baisse ;
      la trame est CALÉE AU MONDE (deux rectangles qui se chevauchent donnent les mêmes pixels : rien ne nage quand la caméra bouge).
   Usage : node tools/verify-brume.mjs        FALSIFY=aplat (l'ancien mélange moitié-moitié) | nage (la trame calée au rectangle)
   ========================================================================== */
import path from "path";
import { fileURLToPath } from "url";
import { loadFerme } from "./lib-canvas.mjs";
const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const { brume: BR } = await loadFerme(ROOT, ["brume"]);
const FALSIFY = process.env.FALSIFY || "";
let fail = 0, nOk = 0;
const ok = (c, l, d) => { console.log((c ? "  OK   " : "  FAIL ") + l + (d ? "  —  " + d : "")); c ? nOk++ : fail++; };
console.log("\n=== verify-brume ===\n");
const CLEAR = { rain: 0, snow: 0, hail: 0, dark: 0, wind: 0 };

// 1. Quel matin
{
  const part = (tag) => { let n = 0; for (let d = 1; d <= 3000; d++) if (BR.brumeOf(d, 6.5, 6, tag, CLEAR, CLEAR, 0) > 0) n++; return n / 3000; };
  const parts = Object.entries(BR.BRUME.CHANCE).map(([t, c]) => [t, c, part(t)]);
  ok(parts.every(([, c, p]) => Math.abs(p - c) < 0.04), "la part des matins de brume suit la saison", parts.map(([t, c, p]) => t + " " + (100 * p).toFixed(0) + " % (" + (100 * c) + ")").join(", "));
  let day = 1; while (BR.brumeOf(day, 6.5, 6, "autumn", CLEAR, CLEAR, 0) <= 0) day++;
  const b = (h, W = CLEAR, Wd = CLEAR, sn = 0) => BR.brumeOf(day, h, 6, "autumn", W, Wd, sn);
  ok(b(6.5) > 0.55, "un matin de brume, pleine au petit matin", "jour " + day + " : " + b(6.5).toFixed(2));
  ok(b(7.6) < b(6.5) && b(8.9) === 0 && b(12) === 0 && b(15) === 0, "elle se dissout après le lever ; rien à neuf heures, ni l'après-midi", [6.5, 7.6, 8.9].map((h) => b(h).toFixed(2)).join(" → "));
  ok(b(6.5, { ...CLEAR, rain: 0.3 }) === 0 && b(6.5, { ...CLEAR, snow: 0.3 }) === 0 && b(6.5, CLEAR, CLEAR, 2) === 0, "aucune sous la pluie, la neige qui tombe, ni sur la neige au sol");
  ok(b(6.5, { ...CLEAR, wind: 0.5 }) === 0 && b(6.5, CLEAR, { ...CLEAR, dark: 0.7 }) === 0, "aucune par grand vent, ni après une aube couverte");
  ok(b(6.5) === b(6.5), "un matin = une brume (déterministe)");
  const th = new Set(); for (let d = 1; d < 400; d++) { const v = BR.brumeOf(d, 6.5, 6, "autumn", CLEAR, CLEAR, 0); if (v > 0) th.add(v.toFixed(2)); }
  ok(th.size > 10, "son épaisseur change d'un matin à l'autre", th.size + " épaisseurs différentes");
}
// 2. Le champ
{
  let lo = 1, hi = 0, maxD = 0;
  for (let i = 0; i < 3000; i++) {
    const x = (i * 37) % 900, y = (i * 53) % 700, t = 100 + (i % 7);
    const v = BR.fieldAt(x, y, t); lo = Math.min(lo, v); hi = Math.max(hi, v);
    maxD = Math.max(maxD, Math.abs(BR.fieldAt(x, y, t + 0.25) - v));
  }
  ok(lo >= 0 && hi <= 1 && hi - lo > 0.5, "le champ reste dans [0, 1] et varie", lo.toFixed(2) + " … " + hi.toFixed(2));
  ok(maxD < 0.05, "il rampe : d'un quart de seconde à l'autre, presque rien ne change", "au plus " + maxD.toFixed(3));
}
// 3. La nappe
{
  const W = 160, H = 120, out = new Uint8ClampedArray(W * H * 4);
  const flat = (b) => () => b;
  const raster = FALSIFY === "aplat"
    ? (o, w, h, x0, y0, k, t, biasAt) => BR.rasterize(o, w, h, x0, y0, k, t, (tx, ty) => (biasAt(tx, ty) > 0.2 ? 1 : 0.2), 0)
    : FALSIFY === "nage" ? (o, w, h, x0, y0, k, t, biasAt) => BR.rasterize(o, w, h, x0 % 4, y0 % 4 + 1, k, t, biasAt, 0) : BR.rasterize;
  const mean = (k, bias, x0 = 64, y0 = 32) => { raster(out, W, H, x0, y0, k, 50, flat(bias)); let s = 0, c = 0; for (let i = 3; i < out.length; i += 4) { s += out[i]; if (out[i]) c++; } return { a: s / (W * H), cov: c / (W * H) }; };
  ok(mean(0, 0.25).cov === 0, "rien à force nulle");
  const wat = mean(1, 0.25), gr = mean(1, 0), pa = mean(1, -0.15);
  ok(wat.a > gr.a && gr.a > pa.a, "plus dense sur l'eau que sur les prés, plus sur les prés que sur les chemins", "alpha moyen " + [wat.a, gr.a, pa.a].map((v) => v.toFixed(0)).join(" > "));
  // des trouées même sur l'eau : sur un grand rectangle, une part des pixels reste au palier 0 ou 1
  let thin = 0, N = 0;
  { const big = 400, ob = new Uint8ClampedArray(big * big * 4); raster(ob, big, big, 0, 0, 1, 50, flat(0.25)); for (let i = 3; i < ob.length; i += 4) { N++; if (ob[i] < Math.round(255 * BR.BRUME.ALPHA[2])) thin++; } }
  ok(thin / N > 0.15, "des trouées même sur l'eau (jamais un aplat)", (100 * thin / N).toFixed(0) + " % des pixels clairs ou nus");
  raster(out, W, H, 64, 32, 1, 50, flat(0));
  const lev = new Set(); for (let i = 3; i < out.length; i += 4) lev.add(out[i]);
  const allowed = new Set(BR.BRUME.ALPHA.map((a) => Math.round(255 * a)));
  ok([...lev].every((v) => allowed.has(v)), "quatre niveaux seulement (une trame, pas un dégradé)", [...lev].sort((a, b) => a - b).join(", "));
  const ks = [1, 0.7, 0.4, 0.15].map((k) => mean(k, 0).a);
  ok(ks.every((v, i) => i === 0 || v <= ks[i - 1]), "elle s'amincit quand la force baisse", ks.map((v) => v.toFixed(0)).join(" → "));
  const A = new Uint8ClampedArray(W * H * 4), B = new Uint8ClampedArray(W * H * 4);
  raster(A, W, H, 64, 32, 0.8, 50, flat(0)); raster(B, W, H, 64 + 24, 32 + 12, 0.8, 50, flat(0));
  let diff = 0, cmp = 0;
  for (let y = 0; y < H - 12; y++) for (let x = 0; x < W - 24; x++) { cmp++; if (A[((y + 12) * W + x + 24) * 4 + 3] !== B[(y * W + x) * 4 + 3]) diff++; }
  ok(diff === 0, "la trame est calée au monde : deux rectangles qui se chevauchent donnent les mêmes pixels", diff + " différences sur " + cmp);
}
console.log("\n" + nOk + "/" + (nOk + fail) + (fail ? "  — " + fail + " ÉCHEC(S)" : "  — tout est vert") + "\n");
process.exit(fail ? 1 : 0);
