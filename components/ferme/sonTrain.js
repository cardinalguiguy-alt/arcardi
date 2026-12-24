"use client";
/* =============================================================================
   sonTrain.js — LES SONS DU VOYAGE EN TRAIN (2026-12-24), SYNTHÉTISÉS.
   Le coup de sifflet (un accord à trois tuyaux qui monte puis retombe), le souffle de la cheminée calé sur la DISTANCE parcourue, le double
   battement des joints de rail, le roulement (plus creux sur le viaduc, plus sourd dans le bois), le frein qui chante, la vapeur à l'arrêt.
   ⚠️ LE CONTEXTE AUDIO ET LA PRÉFÉRENCE DU SITE (`lib/sfx.js`) : le son coupé l'est ici aussi ; un contexte suspendu ne programme rien.
   ========================================================================== */
import { audioContext, isSoundEnabled } from "@/lib/sfx";
const S = { ctx: null, bruit: null, sortie: null, fond: null };
function pret() {
  if (!isSoundEnabled()) return null; const c = audioContext(); if (!c || c.state !== "running") return null;
  if (S.ctx !== c) { S.ctx = c; S.bruit = S.sortie = S.fond = null; }
  if (!S.bruit) { const n = c.sampleRate * 2, b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0); let g = 91; for (let i = 0; i < n; i++) { g = (Math.imul(g, 1103515245) + 12345) & 0x7fffffff; d[i] = g / 0x3fffffff - 1; } S.bruit = b; }
  if (!S.sortie) { S.sortie = c.createGain(); S.sortie.gain.value = 0.9; S.sortie.connect(c.destination); }
  return c;
}
function souffle(c, t, dur, f0, f1, q, vol, att = 0.012, type = "bandpass") { const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = S.bruit; s.loop = true; f.type = type; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(Math.max(40, f1), t + dur); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + att); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); s.connect(f); f.connect(g); g.connect(S.sortie); s.start(t, (t * 7) % 1.7); s.stop(t + dur + 0.03); }
function ton(c, t, dur, f0, f1, vol, type = "sine", att = 0.02) { const o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + att); g.gain.setValueAtTime(vol, t + Math.max(att, dur * 0.7)); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); o.connect(g); g.connect(S.sortie); o.start(t); o.stop(t + dur + 0.03); }

export function trainSon(nom, k = 1) {
  const c = pret(); if (!c) return; const t = c.currentTime + 0.005;
  if (nom === "sifflet") for (const [d, l] of k > 1 ? [[0, 0.32], [0.46, 0.9]] : [[0, 0.55]]) { for (const [f, v] of [[587, 0.030], [740, 0.026], [880, 0.020]]) ton(c, t + d, l, f * 0.965, f, v, "triangle", 0.06); souffle(c, t + d, l, 1500, 1700, 1.4, 0.022, 0.05); }
  else if (nom === "souffle") { souffle(c, t, 0.15, 420, 190, 0.9, 0.050 * k); souffle(c, t, 0.08, 1900, 900, 0.8, 0.012 * k); }
  else if (nom === "joint") for (const d of [0, 0.075]) { ton(c, t + d, 0.05, 150, 90, 0.045 * k, "triangle", 0.003); souffle(c, t + d, 0.035, 2300, 1300, 1.6, 0.014 * k, 0.003); }
  else if (nom === "vapeur") souffle(c, t, 1.1, 3800, 2100, 0.5, 0.030 * k, 0.10);
  else if (nom === "frein") { ton(c, t, 1.5, 1880, 1490, 0.0055 * k, "sawtooth", 0.5); ton(c, t, 1.5, 2350, 1870, 0.0035 * k, "sine", 0.5); }
  else if (nom === "choc") { ton(c, t, 0.09, 120, 62, 0.07 * k, "triangle", 0.003); souffle(c, t, 0.05, 900, 420, 1, 0.03 * k, 0.003); }
}
/* Le roulement : `v` la vitesse (0 à 1), `pont` et `bois` la force du lieu (0 à 1). */
export function trainRoule(v, pont, bois) {
  const c = pret(); if (!c) return; const t = c.currentTime;
  if (!S.fond) { const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(), r = c.createBiquadFilter(), h = c.createGain(); s.buffer = S.bruit; s.loop = true; f.type = "lowpass"; f.frequency.value = 160; g.gain.value = 0; r.type = "bandpass"; r.frequency.value = 118; r.Q.value = 5; h.gain.value = 0; s.connect(f); f.connect(g); g.connect(S.sortie); s.connect(r); r.connect(h); h.connect(S.sortie); s.start(); S.fond = { s, f, g, h }; }
  S.fond.f.frequency.setTargetAtTime(130 + v * 300 - bois * 90, t, 0.12); S.fond.g.gain.setTargetAtTime(0.050 * v, t, 0.12); S.fond.h.gain.setTargetAtTime(0.20 * v * pont, t, 0.15);
}
export function trainSilence() { if (S.fond) { try { S.fond.s.stop(); } catch {} S.fond = null; } }
