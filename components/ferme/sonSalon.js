"use client";
/* =============================================================================
   sonSalon.js — LES SONS DU SALON (2026-12-29), CALCULÉS, comme ceux de la cathédrale (`sonNef.js`). Une pièce habillée de marbre et de velours : tout y est court.
   Froufrou fredonne « La donna è mobile » (Verdi, 1851 : domaine public), en sourdine et jamais deux fois de suite.
   ⚠️ LE CONTEXTE AUDIO ET LA PRÉFÉRENCE DU SITE (`lib/sfx.js`) : son coupé, rien ne sonne. ⚠️ AUCUNE OREILLE NE LES A ENCORE ÉCOUTÉS.
   ========================================================================== */
import { audioContext, isSoundEnabled } from "@/lib/sfx";
const S = { ctx: null, bruit: null, air: 0 };
function pret() {
  if (!isSoundEnabled()) return null; const c = audioContext(); if (!c || c.state !== "running") return null;
  if (S.ctx !== c) { S.ctx = c; let g = 57; const n = c.sampleRate * 2, b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) { g = (Math.imul(g, 1103515245) + 12345) & 0x7fffffff; d[i] = g / 0x3fffffff - 1; } S.bruit = b; } return c;
}
function souffle(c, t, dur, f0, f1, q, vol, monte = 0.02) { const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = S.bruit; s.loop = true; f.type = "bandpass"; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + dur); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + Math.min(monte, dur * 0.3)); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); s.connect(f); f.connect(g); g.connect(c.destination); s.start(t, (t * 7.3) % 1.4); s.stop(t + dur + 0.05); }
function ton(c, t, dur, f0, f1, vol, type = "sine") { const o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + dur); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + dur + 0.05); }
/* La mélodie : [degré en demi-tons depuis le do, durée en croches]. */
const AIR = [[4, 1], [4, 1], [4, 1], [7, 1.5], [5, 0.5], [2, 1], [2, 1], [2, 1], [2, 1], [5, 1.5], [4, 0.5], [0, 2]];
export function salonSon(nom, k = 1, loin = 1) {
  const c = pret(); if (!c || loin < 0.04) return; const t = c.currentTime + 0.005, v = loin;
  if (nom === "ciseaux") for (const d of [0, 0.13]) { souffle(c, t + d, 0.035, 5200 * k, 7400 * k, 3, 0.05 * v, 0.002); ton(c, t + d + 0.02, 0.05, 3900 * k, 3300 * k, 0.012 * v, "triangle"); }
  else if (nom === "clochette") for (const [d, f] of [[0, 1568], [0.11, 2093], [0.24, 1760]]) { ton(c, t + d, 0.7, f, f * 0.998, 0.035 * v); ton(c, t + d, 0.3, f * 2.76, f * 2.75, 0.010 * v); }
  else if (nom === "eau") { souffle(c, t, 1.5, 1300, 1700, 0.7, 0.035 * v, 0.3); for (let i = 0; i < 5; i++) ton(c, t + 0.15 + i * 0.23, 0.06, 500 + i * 90, 900 + i * 60, 0.012 * v); }
  else if (nom === "casque") souffle(c, t, 2.4, 420, 460, 0.8, 0.045 * v, 0.5);
  else if (nom === "tissu") souffle(c, t, 0.28, 900, 2600, 0.6, 0.06 * v, 0.08);
  else if (nom === "poudre") { souffle(c, t, 0.45, 2400, 700, 0.5, 0.09 * v, 0.03); for (let i = 0; i < 7; i++) ton(c, t + 0.12 + i * 0.07, 0.5, 1046.5 * [1, 1.25, 1.5, 2, 2.5, 3, 4][i], 1046.5 * [1, 1.25, 1.5, 2, 2.5, 3, 4][i], 0.016 * v); }
  else if (nom === "balai") souffle(c, t, 0.32, 2600, 1500, 0.9, 0.018 * v, 0.1);
  else if (nom === "pinceau") souffle(c, t, 0.16, 3200, 2100, 1.2, 0.022 * v, 0.05);
  else if (nom === "caniche") for (const d of [0, 0.2]) { ton(c, t + d, 0.09, 760 * k, 520 * k, 0.05 * v, "sawtooth"); souffle(c, t + d, 0.07, 1800, 1100, 2, 0.03 * v); }
  else if (nom === "fredonne") { if (t < S.air) return; S.air = t + 24; let q = t; for (const [n, l] of AIR) { const f = 261.6 * Math.pow(2, n / 12), d = l * 0.27; const o = c.createOscillator(), vi = c.createOscillator(), vg = c.createGain(), g = c.createGain(); o.type = "triangle"; o.frequency.value = f; vi.frequency.value = 5.6; vg.gain.value = f * 0.010; vi.connect(vg); vg.connect(o.frequency); g.gain.setValueAtTime(0.0001, q); g.gain.linearRampToValueAtTime(0.030 * v, q + 0.05); g.gain.exponentialRampToValueAtTime(0.0001, q + d * 0.96); o.connect(g); g.connect(c.destination); o.start(q); vi.start(q); o.stop(q + d); vi.stop(q + d); q += d; } }
}
