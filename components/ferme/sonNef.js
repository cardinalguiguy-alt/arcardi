"use client";
/* =============================================================================
   sonNef.js — LES SONS DE LA CATHÉDRALE (2026-12-25), SYNTHÉTISÉS. L'orgue est à part (`orgueSon.js`).
   Tout y est rare et bas, et tout y dure : un pas, une chaise, une goutte reviennent quatre secondes après. La réverbération est calculée une fois (un bruit qui
   s'éteint et s'assombrit), jamais téléchargée.
   ⚠️ LE CONTEXTE AUDIO ET LA PRÉFÉRENCE DU SITE (`lib/sfx.js`) : son coupé, rien ne sonne. ⚠️ AUCUNE OREILLE NE LES A ENCORE ÉCOUTÉS.
   ========================================================================== */
import { audioContext, isSoundEnabled } from "@/lib/sfx";
const S = { ctx: null, bruit: null, salle: null, fond: null };
function pret() {
  if (!isSoundEnabled()) return null; const c = audioContext(); if (!c || c.state !== "running") return null; if (S.ctx !== c) { S.ctx = c; S.bruit = S.salle = S.fond = null; }
  let g = 91; const alea = () => { g = (Math.imul(g, 1103515245) + 12345) & 0x7fffffff; return g / 0x3fffffff - 1; };   // ⚠️ Math.imul (docs/PIEGES.md) : sans lui le bruit boucle
  if (!S.bruit) { const n = c.sampleRate * 2, b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = alea(); S.bruit = b; }
  if (!S.salle) { const n = Math.floor(c.sampleRate * 4.2), b = c.createBuffer(2, n, c.sampleRate); for (let k = 0; k < 2; k++) { const d = b.getChannelData(k); let v = 0; for (let i = 0; i < n; i++) { const t = i / c.sampleRate, f = 0.05 + 0.55 * Math.exp(-t * 1.5); v += (alea() - v) * f; d[i] = v * Math.exp(-t * 1.45) * Math.min(1, t / 0.018); } } const r = c.createConvolver(), o = c.createGain(); r.buffer = b; o.gain.value = 0.55; r.connect(o); o.connect(c.destination); S.salle = r; }
  return c;
}
const vers = (c, n, sec) => { const g = c.createGain(); g.gain.value = sec; n.connect(g); g.connect(c.destination); n.connect(S.salle); };
function souffle(c, t, dur, f0, f1, q, vol, sec = 0.7) { const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = S.bruit; s.loop = true; f.type = "bandpass"; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + dur); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + Math.min(0.02, dur * 0.2)); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); s.connect(f); f.connect(g); vers(c, g, sec); s.start(t, Math.random() * 1.5); s.stop(t + dur + 0.05); }
function ton(c, t, dur, f0, f1, vol, type = "sine", sec = 0.7) { const o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + dur); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); o.connect(g); vers(c, g, sec); o.start(t); o.stop(t + dur + 0.05); }
/* Une cloche : ses partiels (bourdon, prime, tierce mineure, quinte, octave…), les graves durent plus que les aigus. */
const cloche = (c, t, f, v, d = 3.2) => { for (const [k, a, l] of [[0.5, 0.35, 1.5], [1, 0.6, 1], [1.19, 0.4, 0.8], [1.5, 0.25, 0.6], [2, 0.5, 0.55], [2.66, 0.2, 0.35], [3.01, 0.14, 0.28], [4.1, 0.08, 0.18]]) ton(c, t, d * l, f * k, f * k * 0.999, v * a, "sine", 0.45); };
const SEPT = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66];
/* `loin` : 0 à 1, ce qu'il en reste d'ici. */
export function nefSon(nom, k = 1, loin = 1) {
  const c = pret(); if (!c || loin < 0.04) return; const t = c.currentTime + 0.005, v = loin;
  if (nom === "pas") { souffle(c, t, 0.05, 900 * k, 380, 1.1, 0.055 * v); ton(c, t, 0.05, 150 * k, 90, 0.045 * v, "triangle"); }
  else if (nom === "chaise") { ton(c, t, 0.16, 210, 150, 0.07 * v, "sawtooth"); souffle(c, t, 0.12, 1100, 600, 3, 0.06 * v); ton(c, t + 0.15, 0.06, 130, 95, 0.10 * v, "triangle"); }
  else if (nom === "bois") { ton(c, t, 0.07, 190 * k, 120 * k, 0.16 * v, "triangle"); souffle(c, t, 0.05, 1500, 600, 1.4, 0.08 * v); ton(c, t + 0.10, 0.06, 150 * k, 96 * k, 0.09 * v, "triangle"); }      // 2026-12-26 — une planche, une chaise que l'on pose
  else if (nom === "genou") { souffle(c, t, 0.2, 700, 320, 0.8, 0.07 * v); ton(c, t + 0.1, 0.08, 120, 84, 0.09 * v, "triangle"); }
  else if (nom === "porte") { ton(c, t, 0.7, 92, 70, 0.05 * v, "sawtooth"); souffle(c, t + 0.1, 0.5, 420, 260, 1.5, 0.06 * v); ton(c, t + 0.72, 0.32, 74, 46, 0.30 * v); souffle(c, t + 0.72, 0.12, 700, 240, 0.7, 0.16 * v); }
  else if (nom === "verrou") { ton(c, t, 0.05, 420, 300, 0.09 * v, "square"); souffle(c, t, 0.05, 2400, 1200, 2, 0.08 * v); ton(c, t + 0.16, 0.07, 260, 190, 0.09 * v, "square"); }
  else if (nom === "marches") for (let i = 0; i < 6; i++) { souffle(c, t + i * 0.27, 0.05, 700 + i * 70, 340, 1.1, 0.08 * v * (1 - i * 0.12)); ton(c, t + i * 0.27, 0.06, 130 + i * 9, 88, 0.06 * v, "triangle"); }
  else if (nom === "cierge") { souffle(c, t, 0.16, 3000, 5200, 0.9, 0.10 * v); souffle(c, t + 0.12, 0.7, 1500, 700, 0.6, 0.035 * v); ton(c, t + 0.55, 1.6, 1318.5, 1318, 0.022 * v); }
  else if (nom === "goutte") for (const [d, f] of [[0, 620], [0.13, 840], [0.31, 540], [0.52, 980]]) ton(c, t + d, 0.09, f, f * 1.7, 0.055 * v * (1 - d));
  else if (nom === "page") { souffle(c, t, 0.30, 1900, 4200, 0.7, 0.06 * v); souffle(c, t + 0.24, 0.10, 3000, 1400, 1, 0.05 * v); }
  else if (nom === "heure") { cloche(c, t, 440, 0.075 * v, 3.6); }
  else if (nom === "quart") { cloche(c, t, 880, 0.028 * v, 1.8); cloche(c, t + 0.5, 698.5, 0.028 * v, 2); }
  else if (nom === "tic") { souffle(c, t, 0.018, 2100 * k, 1100, 2.2, 0.030 * v, 0.2); ton(c, t, 0.03, 620 * k, 380, 0.016 * v, "triangle", 0.25); }      // la pendule de la mairie
  else if (nom === "palette") { souffle(c, t, 0.025, 3200 * k, 1700, 1.6, 0.030 * v, 0.25); ton(c, t, 0.02, 900 * k, 500, 0.010 * v, "square", 0.2); }      // 2026-12-27 — une lettre du tableau des cours, à la mairie
  else if (nom === "toc") for (const d of [0, 0.17, 0.34]) { ton(c, t + d, 0.07, 240, 130, 0.13 * v, "triangle", 0.4); souffle(c, t + d, 0.04, 1300, 600, 1.4, 0.06 * v, 0.4); }
  else if (nom === "balai") souffle(c, t, 0.34, 1500, 2600, 0.8, 0.018 * v);
  else if (nom === "note") cloche(c, t, SEPT[(k | 0) % 7] / 2, 0.030 * v, 2.4);
  else if (nom === "centre") SEPT.forEach((f, i) => cloche(c, t + i * 0.24, f, 0.034 * v, 3));
  else if (nom === "etape") { ton(c, t, 0.9, 784, 783, 0.03 * v); ton(c, t + 0.12, 1.1, 1046, 1045, 0.024 * v); }
}
/* Le silence d'une grande nef : un souffle très grave, qui ne tient que si on le redemande (un fond oublié continuait après la sortie : `sonBains.js`). */
export function nefFond(k) {
  const c = pret(); if (!c) return; const t = c.currentTime; if (!S.fond) { const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = S.bruit; s.loop = true; f.type = "lowpass"; f.frequency.value = 170; f.Q.value = 0.3; g.gain.value = 0; s.connect(f); f.connect(g); g.connect(c.destination); s.start(); S.fond = { s, g }; }
  const g = S.fond.g.gain; g.cancelScheduledValues(t); g.setTargetAtTime(0.045 * k, t, 0.8); g.setTargetAtTime(0, t + 1, 0.25);
}
export function nefSilence() { if (S.fond && S.ctx) { S.fond.g.gain.cancelScheduledValues(S.ctx.currentTime); S.fond.g.gain.setTargetAtTime(0, S.ctx.currentTime, 0.2); } }
