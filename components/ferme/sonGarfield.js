"use client";
/* =============================================================================
   sonGarfield.js — LES SONS DE LA MAISON GARFIELD (2026-12-30), CALCULÉS, comme ceux du salon (`sonSalon.js`). Du velours partout : tout y est court et feutré, sauf le laiton.
   ⚠️ LE CONTEXTE AUDIO ET LA PRÉFÉRENCE DU SITE (`lib/sfx.js`) : son coupé, rien ne sonne. ⚠️ AUCUNE OREILLE NE LES A ENCORE ÉCOUTÉS.
   ========================================================================== */
import { audioContext, isSoundEnabled } from "@/lib/sfx";
const S = { ctx: null, bruit: null };
function pret() {
  if (!isSoundEnabled()) return null; const c = audioContext(); if (!c || c.state !== "running") return null;
  if (S.ctx !== c) { S.ctx = c; let g = 91; const n = c.sampleRate * 2, b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) { g = (Math.imul(g, 1103515245) + 12345) & 0x7fffffff; d[i] = g / 0x3fffffff - 1; } S.bruit = b; } return c;
}
function souffle(c, t, dur, f0, f1, q, vol, monte = 0.02) { const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = S.bruit; s.loop = true; f.type = "bandpass"; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + dur); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + Math.min(monte, dur * 0.3)); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); s.connect(f); f.connect(g); g.connect(c.destination); s.start(t, (t * 7.3) % 1.4); s.stop(t + dur + 0.05); }
function ton(c, t, dur, f0, f1, vol, type = "sine") { const o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + dur); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + dur + 0.05); }
const cloche = (c, t, f, v, d = 0.9) => { ton(c, t, d, f, f * 0.998, v); ton(c, t, d * 0.45, f * 2.76, f * 2.75, v * 0.3); };
export function garfieldSon(nom, k = 1, loin = 1) {
  const c = pret(); if (!c || loin < 0.04) return; const t = c.currentTime + 0.005, v = loin;
  if (nom === "clochette") for (const [d, f] of [[0, 1318.5], [0.13, 1661.2]]) cloche(c, t + d, f, 0.035 * v, 0.8);
  else if (nom === "cliquet") { souffle(c, t, 0.03, 2600 * k, 1900 * k, 4, 0.05 * v, 0.002); ton(c, t, 0.045, 880 * k, 640 * k, 0.018 * v, "triangle"); }      // une dent du volant
  else if (nom === "roule") souffle(c, t, 0.55, 700 * k, 900 * k, 1.4, 0.016 * v, 0.15);      // le crochet qui court sur le laiton
  else if (nom === "arret") { cloche(c, t, 1046.5 * k, 0.045 * v, 1.1); souffle(c, t, 0.05, 1500, 900, 2, 0.05 * v, 0.003); }
  else if (nom === "faux") { ton(c, t, 0.16, 233, 220, 0.05 * v, "triangle"); ton(c, t + 0.19, 0.34, 185, 164, 0.05 * v, "triangle"); }
  else if (nom === "rideau") { souffle(c, t, 0.42, 700, 2100, 0.6, 0.06 * v, 0.1); for (let i = 0; i < 6; i++) ton(c, t + 0.04 + i * 0.05, 0.05, 2900 + i * 130, 2700 + i * 120, 0.008 * v, "triangle"); }      // le velours, et ses anneaux
  else if (nom === "tissu") souffle(c, t, 0.26, 900, 2600, 0.6, 0.055 * v, 0.08);
  else if (nom === "voila") for (let i = 0; i < 5; i++) ton(c, t + i * 0.07, 0.6, 783.99 * [1, 1.25, 1.5, 2, 2.5][i], 783.99 * [1, 1.25, 1.5, 2, 2.5][i], 0.02 * v);
  else if (nom === "caisse") { souffle(c, t, 0.06, 1800, 900, 1.5, 0.07 * v, 0.003); cloche(c, t + 0.09, 2093, 0.05 * v, 1.2); for (let i = 0; i < 4; i++) ton(c, t + 0.24 + i * 0.06, 0.08, 3200 + 420 * alea(i), 3000, 0.012 * v, "triangle"); }
  else if (nom === "ronron") { const o = c.createOscillator(), g = c.createGain(), m = c.createOscillator(), mg = c.createGain(); o.type = "triangle"; o.frequency.value = 54; m.frequency.value = 23; mg.gain.value = 0.03 * v; g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.045 * v, t + 0.3); g.gain.linearRampToValueAtTime(0.0001, t + 2.2); m.connect(mg); mg.connect(g.gain); o.connect(g); g.connect(c.destination); o.start(t); m.start(t); o.stop(t + 2.25); m.stop(t + 2.25); }
}
const alea = (n) => { const v = Math.sin(n * 127.1 + 3.3) * 43758.5453; return v - Math.floor(v); };
