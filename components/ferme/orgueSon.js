"use client";
/* =============================================================================
   orgueSon.js — L'ORGUE DANS LE NAVIGATEUR (2026-12-25) : le processeur des tuyaux, la nef qui résonne, les bruits de la mécanique.
   Le son lui-même est calculé dans `public/orgue/tuyaux.js`. Ici : quatre plans sonores → un son direct et une nef (convolution) → l'oreille.
   L'OREILLE SE DÉPLACE (`ecouter`) : à la console on entend les soupapes et les tuyaux tout près ; de la nef, le direct s'efface et la pierre
   répond ; du parvis, il ne passe plus que les graves à travers les portes.
   ⚠️ La nef est une réponse FABRIQUÉE (bruit filtré, éteint plus vite dans l'aigu : 3,8 s dans le médium, 2,6 s en bas, 1,1 s en haut), calculée hors ligne par le
   navigateur : aucun fichier à télécharger. ⚠️ Le contexte et la préférence du site (`lib/sfx.js`) : son coupé, rien ne sonne.
   ========================================================================== */
import { audioContext, isSoundEnabled } from "@/lib/sfx";
import { JEUX, TEMPERAMENTS } from "./orgue";

const VERSION = "6";                                  // à changer quand `public/orgue/tuyaux.js` change (le navigateur le garde en cache)
const FORCE = 0.47;                                   // le niveau général de l'orgue (0,62 puis 0,56 le 2026-12-25 : trop fort ; 0,47 depuis que le dessus chante, pour rester aussi doux)
const S = { ctx: null, pret: null, n: null, file: [], etat: { n: 0, pres: [1, 1, 1, 1], reserve: 1 }, acc: {}, ou: "loin", v: 1 };
export const orguePossible = () => typeof window !== "undefined" && typeof window.AudioWorkletNode === "function";
/* 2026-12-25 — À L'OREILLE DE GUILLAUME : « trop forte, pas clair du tout, c'est brouhaha », « réduis un peu la réverb », « la basse manque de douceur, ça bourdonne trop », « on n'entend pas assez les registres hauts ».
   Mesuré dans la nef : l'écho couvrait le son direct de 15 à 19 dB, et la basse (sous 150 Hz) pesait autant que les mains. ⚠️ Dans la nef, le direct doit rester à quelques décibels de l'écho : c'est lui qui porte les
   doubles croches. Les graves résonnent désormais MOINS longtemps que le médium, à l'inverse de la vraie pierre : elle a raison, mais on n'y entend plus la fugue. */
const LIEUX = {   // direct, nef, coupure des aigus (Hz), mécanique
  console: [0.85, 0.42, 14000, 1], tribune: [0.78, 0.50, 13000, 0.3], nef: [0.80, 0.64, 12000, 0], choeur: [0.56, 0.70, 9500, 0], bascote: [0.56, 0.66, 8500, 0], clocher: [0.05, 0.35, 900, 0], parvis: [0.018, 0.085, 430, 0], loin: [0, 0, 300, 0],
};

/* Une seule réponse par contexte : l'orgue et le concert (`sonConcert.js`, 2026-12-26) sonnent dans la même pierre. */
const SALLES = new WeakMap(); export const salleNef = (ctx) => { let p = SALLES.get(ctx); if (!p) { p = nef(ctx); SALLES.set(ctx, p); p.catch(() => SALLES.delete(ctx)); } return p; };
async function nef(ctx) {
  const sr = ctx.sampleRate, dur = 4.6, O = new OfflineAudioContext(2, Math.round(sr * dur), sr);
  /* une bande de bruit par registre, chacune avec sa durée : la pierre rend les graves, l'air mange les aigus. */
  const B = [[62, 0.9, 2.6, 0.30], [150, 0.8, 3.0, 0.48], [340, 0.8, 3.7, 0.80], [780, 0.8, 3.8, 0.80], [1700, 0.8, 3.2, 0.62], [3600, 0.8, 2.1, 0.36], [7500, 0.7, 1.1, 0.13]];
  const b = O.createBuffer(2, sr * dur, sr); for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  for (const [f, q, rt, g] of B) { const s = O.createBufferSource(), F = O.createBiquadFilter(), G = O.createGain(); s.buffer = b; s.loop = true; F.type = "bandpass"; F.frequency.value = f; F.Q.value = q; G.gain.setValueAtTime(0, 0); G.gain.setValueAtTime(0.0001, 0.030); G.gain.linearRampToValueAtTime(g * 0.8, 0.145); G.gain.exponentialRampToValueAtTime(g * 0.8 * Math.pow(10, -3 * (dur - 0.15) / rt), dur - 0.02); s.connect(F); F.connect(G); G.connect(O.destination); s.start(0, Math.random() * dur); }
  const R = await O.startRendering();
  /* les premières réflexions : les murs des bas-côtés, le sol, le fond du chœur. */
  const P = [[0.019, 0.5, -0.6], [0.027, 0.42, 0.5], [0.041, 0.36, 0.2], [0.056, 0.3, -0.3], [0.073, 0.26, 0.7], [0.098, 0.22, -0.7], [0.131, 0.18, 0.1]];
  for (const [t, a, p] of P) { const i = Math.round(t * sr); R.getChannelData(0)[i] += a * (1 - p) * 1.0; R.getChannelData(1)[i] += a * (1 + p) * 1.0; }
  return R;
}
/* Prépare tout (une fois par contexte). Rend une promesse ; ⚠️ à appeler depuis un geste, sinon le navigateur garde le contexte suspendu. */
export function ouvrirOrgue() {
  const ctx = audioContext(); if (!ctx || !orguePossible()) return Promise.resolve(false); if (S.ctx === ctx && S.pret) return S.pret;
  S.ctx = ctx; S.pret = (async () => {
    await ctx.audioWorklet.addModule(`/orgue/tuyaux.js?v=${VERSION}`);
    const n = new AudioWorkletNode(ctx, "orgue", { numberOfInputs: 0, numberOfOutputs: 4, outputChannelCount: [2, 2, 2, 2], processorOptions: { jeux: JEUX } });
    n.port.onmessage = (e) => { S.etat = e.data; }; const G = (v) => { const g = ctx.createGain(); g.gain.value = v; return g; };
    const direct = G(0), envoi = G(0), conv = ctx.createConvolver(), aigus = ctx.createBiquadFilter(), corps = ctx.createBiquadFilter(), air = ctx.createBiquadFilter(), comp = ctx.createDynamicsCompressor(), fin = G(FORCE), bruits = G(0); conv.normalize = true; conv.buffer = await salleNef(ctx);
    aigus.type = "lowpass"; aigus.frequency.value = 12000; aigus.Q.value = 0.3; comp.threshold.value = -20; comp.ratio.value = 2.6; comp.knee.value = 14; comp.attack.value = 0.03; comp.release.value = 0.5;
    /* chaque plan a sa place : le Positif dans le dos de l'organiste (plus près), le Récit au fond du buffet (il sonne surtout par la nef), la Pédale autour. */
    [[1.05, 0.82], [1, 0.85], [0.8, 1.05], [0.70, 0.42]].forEach(([d, r], i) => { const a = G(d), b = G(r); n.connect(a, i); n.connect(b, i); a.connect(direct); b.connect(envoi); });
    direct.connect(aigus); envoi.connect(conv); conv.connect(aigus); bruits.connect(aigus); const reste = G(0.16); bruits.connect(reste); reste.connect(conv); corps.type = "lowshelf"; corps.frequency.value = 145; corps.gain.value = -3; air.type = "highshelf"; air.frequency.value = 3600; air.gain.value = 0.5; aigus.connect(corps); corps.connect(air); air.connect(comp); comp.connect(fin); fin.connect(ctx.destination);
    Object.assign(S, { n, direct, envoi, aigus, fin, bruits, conv }); n.port.postMessage(S.file); S.file = []; const ou = S.ou; S.ou = ""; ecouter(ou); return true;
  })().catch((e) => { console.warn("orgue :", e); S.pret = null; S.ctx = null; return false; });
  return S.pret;
}
export const orgueEnvoie = (m) => { if (S.n) S.n.port.postMessage(m); else if (m.t !== "veille") { S.file.push(...(Array.isArray(m) ? m : [m])); if (S.file.length > 600) S.file.splice(0, S.file.length - 600); } };
export const orgueEtat = () => S.etat, orguePret = () => !!S.n && S.ctx && S.ctx.state === "running";
export const orgueHeure = () => (S.ctx ? S.ctx.currentTime : 0);
/* Où est l'oreille. `k` : un facteur de plus (la distance dans un même lieu). */
export function ecouter(ou, k = 1) {
  const q = LIEUX[ou] || LIEUX.loin, son = isSoundEnabled() ? 1 : 0, cle = ou + son + Math.round(k * 20); if (S.ou === cle || !S.n) { if (!S.n) S.ou = ou; return; } S.ou = cle; const t = S.ctx.currentTime, va = (p, v, d = 0.35) => { p.cancelScheduledValues(t); p.setTargetAtTime(v, t, d); };
  va(S.direct.gain, q[0] * k); va(S.envoi.gain, q[1] * (ou === "parvis" ? k : Math.sqrt(k)));   /* dehors, la pierre s'éteint avec les pas : à la racine, on l'entendait encore de l'autre bout de la place (2026-12-25) */
  va(S.aigus.frequency, q[2]); va(S.bruits.gain, q[3]); va(S.fin.gain, FORCE * son, 0.05);
}
export function accorder(temp, la) { const T = TEMPERAMENTS.find((q) => q.id === temp) || TEMPERAMENTS[0]; orgueEnvoie({ t: "accord", cents: T.c, la }); }

/* ── LES BRUITS DE LA MÉCANIQUE ET LES ACCESSOIRES ── */
let BRUIT = null; const bruit = (c) => { if (!BRUIT || BRUIT.sampleRate !== c.sampleRate) { BRUIT = c.createBuffer(1, c.sampleRate, c.sampleRate); const d = BRUIT.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } return BRUIT; };
function coup(f, q, dur, v, f2) { const c = S.ctx; if (!S.n || c.state !== "running") return; const t = c.currentTime + 0.002, s = c.createBufferSource(), F = c.createBiquadFilter(), g = c.createGain(); s.buffer = bruit(c); F.type = "bandpass"; F.frequency.setValueAtTime(f, t); if (f2) F.frequency.exponentialRampToValueAtTime(f2, t + dur); F.Q.value = q; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); s.connect(F); F.connect(g); g.connect(S.bruits); s.start(t, Math.random() * 0.7, dur + 0.02); }
export const claqueTouche = (on) => coup(on ? 1500 + Math.random() * 500 : 900, 2.2, 0.028, on ? 0.030 : 0.020);
export const claqueTirant = (on) => { coup(on ? 420 : 330, 3, 0.07, 0.34); setTimeout(() => coup(1400, 1.4, 0.03, 0.10), on ? 45 : 30); };
export const claquePiston = () => { coup(700, 2, 0.05, 0.2); };
export const pompe = () => coup(240, 1.2, 0.55, 0.12, 120);
export const feuille = () => coup(2600, 0.6, 0.28, 0.05, 5200);
/* L'étoile sonnante : quatre grelots que l'étoile accroche en tournant, jamais tout à fait en mesure. */
function grelot(f, v) { const c = S.ctx, t = c.currentTime + 0.01; for (const [r, a, d] of [[1, 1, 0.9], [2.76, 0.5, 0.5], [5.4, 0.25, 0.25]]) { const o = c.createOscillator(), g = c.createGain(); o.frequency.value = f * r; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v * a, t + 0.003); g.gain.exponentialRampToValueAtTime(0.0001, t + d); o.connect(g); g.connect(S.direct); g.connect(S.envoi); o.start(t); o.stop(t + d + 0.05); } }
/* Le rossignol : deux tuyaux renversés dans l'eau ; la hauteur tremble et saute. */
function trille() { const c = S.ctx, t = c.currentTime + 0.01, d = 0.5 + Math.random() * 0.7, o = c.createOscillator(), m = c.createOscillator(), mg = c.createGain(), g = c.createGain(), f = 2350 + Math.random() * 500; o.frequency.setValueAtTime(f, t); for (let u = 0; u < d; u += 0.09) o.frequency.linearRampToValueAtTime(f * (0.92 + Math.random() * 0.22), t + u); m.frequency.value = 17 + Math.random() * 9; mg.gain.value = 190; m.connect(mg); mg.connect(o.frequency); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.022, t + 0.06); g.gain.setValueAtTime(0.022, t + d - 0.1); g.gain.linearRampToValueAtTime(0.0001, t + d); o.connect(g); g.connect(S.direct); g.connect(S.envoi); o.start(t); m.start(t); o.stop(t + d + 0.05); m.stop(t + d + 0.05); }
export function accessoire(id, on) {
  clearTimeout(S.acc[id]); S.acc[id] = null; if (!on) return; let k = 0;
  const f = () => { if (orguePret() && (S.etat.reserve == null || S.etat.reserve > 0.1)) { if (id === "x_etoile") grelot([2093, 2637, 3136, 2349][k++ % 4] * (1 + (Math.random() - 0.5) * 0.004), 0.030 + Math.random() * 0.012); else trille(); } S.acc[id] = setTimeout(f, id === "x_etoile" ? 118 + Math.random() * 26 : 620 + Math.random() * 1300); }; f();
}
export function fermerOrgue() { for (const k of Object.keys(S.acc)) accessoire(k, false); orgueEnvoie({ t: "silence" }); }
