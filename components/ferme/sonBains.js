"use client";
/* =============================================================================
   sonBains.js — LES SONS DES BAINS MUNICIPAUX (2026-12-22), SYNTHÉTISÉS.
   Une grande salle carrelée : tout y sonne avec un écho court. Le clapot des bassins en fond, le plouf (d'une main au plat du plongeoir), le
   coup de sifflet du maître-nageur, les bips du départ, la planche qui vibre, le bourdon du toboggan.
   ⚠️ LE CONTEXTE AUDIO ET LA PRÉFÉRENCE DU SITE (`lib/sfx.js`) : le son coupé l'est ici aussi ; un contexte suspendu ne programme rien.
   2026-12-24 — NIVEAUX MESURÉS (rendu hors ligne, aucune oreille) : plouf −24 dB, départ −25, sifflet −34, bras et pas −43 à −51, fond de salle −38.
   ========================================================================== */
import { audioContext, isSoundEnabled } from "@/lib/sfx";
const S = { ctx: null, bruit: null, echo: null, fond: null, tube: null };
function pret() {
  if (!isSoundEnabled()) return null; const c = audioContext(); if (!c || c.state !== "running") return null;
  if (S.ctx !== c) { S.ctx = c; S.bruit = S.echo = S.fond = S.tube = null; }
  if (!S.bruit) { const n = c.sampleRate * 2, b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0); let g = 77; /* ⚠️ Math.imul : en flottants, le produit perd ses bits bas et le bruit se répétait toutes les 0,22 s (mesuré le 2026-12-24) */ for (let i = 0; i < n; i++) { g = (Math.imul(g, 1103515245) + 12345) & 0x7fffffff; d[i] = g / 0x3fffffff - 1; } S.bruit = b; }
  if (!S.echo) { const e = c.createDelay(0.5), r = c.createGain(), f = c.createBiquadFilter(), o = c.createGain(); e.delayTime.value = 0.13; r.gain.value = 0.42; f.type = "lowpass"; f.frequency.value = 2100; o.gain.value = 0.5; e.connect(f); f.connect(r); r.connect(e); f.connect(o); o.connect(c.destination); S.echo = e; }
  return c;
}
const vers = (c, n) => { n.connect(c.destination); n.connect(S.echo); };
function souffle(c, t, dur, f0, f1, q, vol, type = "bandpass") { const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = S.bruit; s.loop = true; f.type = type; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(Math.max(40, f1), t + dur); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + Math.min(0.02, dur * 0.2)); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); s.connect(f); f.connect(g); vers(c, g); s.start(t, (t * 0.37) % 1); s.stop(t + dur + 0.05); }
function ton(c, t, dur, f0, f1, vol, type = "sine") { const o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + dur); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); o.connect(g); vers(c, g); o.start(t); o.stop(t + dur + 0.03); }
/* `k` : la force (0 à 2) ; `loin` : l'atténuation d'un son venu d'ailleurs dans la salle (0 à 1). */
export function bainsSon(nom, k = 1, loin = 1) {
  const c = pret(); if (!c || loin < 0.04) return; const t = c.currentTime + 0.005, v = loin;
  if (nom === "plouf") { souffle(c, t, 0.16 + 0.22 * k, 900 + 500 * k, 240, 0.7, 0.16 * v * (0.5 + k * 0.6)); souffle(c, t + 0.05, 0.4 + 0.5 * k, 3200, 700, 0.5, 0.055 * v * (0.4 + k)); ton(c, t + 0.02, 0.2 + 0.1 * k, 190, 62, 0.20 * v * Math.min(1.2, k)); for (let i = 0; i < 3; i++) ton(c, t + 0.14 + i * 0.07, 0.07, 420 + i * 170, 900 + i * 200, 0.025 * v); }
  else if (nom === "main") souffle(c, t, 0.17, 1500, 420, 0.8, 0.12 * v * k);
  else if (nom === "juste") { ton(c, t, 0.10, 880, 1180, 0.07 * v); }
  else if (nom === "rate") ton(c, t, 0.12, 240, 170, 0.07 * v, "triangle");
  else if (nom === "bip") ton(c, t, 0.13, 660, 655, 0.09 * v, "square");
  else if (nom === "top") { ton(c, t, 0.55, 990, 985, 0.10 * v, "square"); ton(c, t, 0.55, 1320, 1315, 0.05 * v, "square"); }
  else if (nom === "sifflet") for (const d of k > 1 ? [0, 0.22] : [0]) { ton(c, t + d, 0.16, 2750, 2900, 0.06 * v); ton(c, t + d, 0.16, 2830, 2960, 0.05 * v, "triangle"); souffle(c, t + d, 0.15, 2900, 3000, 9, 0.05 * v); }
  else if (nom === "planche") for (let i = 0; i < 5; i++) ton(c, t + i * 0.055, 0.05, 150 - i * 6, 120, 0.17 * v * Math.pow(0.66, i), "triangle");
  else if (nom === "pied") souffle(c, t, 0.05, 700, 300, 1.2, 0.14 * v);
  else if (nom === "carton") { ton(c, t, 0.05, 520, 380, 0.05 * v, "triangle"); souffle(c, t, 0.04, 2500, 1200, 1, 0.03 * v); }
  else if (nom === "bois") for (let i = 0; i < 4; i++) { ton(c, t + i * 0.16, 0.13, 108 + i * 9, 84, 0.08 * v, "sawtooth"); souffle(c, t + i * 0.16, 0.06, 900, 500, 3, 0.05 * v); }   // 2026-12-24 — le seau, trop plein, qui grince
  else if (nom === "seau") { souffle(c, t, 0.35, 500, 1700, 0.6, 0.10 * v); souffle(c, t + 0.25, 1.5, 1900, 260, 0.4, 0.24 * v); souffle(c, t + 0.3, 1.9, 4200, 900, 0.4, 0.09 * v); ton(c, t + 0.28, 0.5, 120, 44, 0.30 * v); }
  else if (nom === "bravo") { [659, 784, 988, 1319].forEach((f, i) => ton(c, t + i * 0.09, 0.28, f, f, 0.08 * v, "triangle")); }
}
/* 2026-12-24 — un fond continu ne tient que si la salle le redemande (huit fois par seconde) : boucle arrêtée (onglet caché, partie quittée) ou son coupé dans
   les réglages, il retombe seul en une seconde. Il continuait jusqu'à la sortie de la piscine. */
const tient = (g, v, t, tc) => { g.cancelScheduledValues(t); g.setTargetAtTime(v, t, tc); g.setTargetAtTime(0, t + 1, 0.25); };
/* Le fond de la salle : le clapot (deux bruits filtrés qui respirent) ; `k` : la proximité de l'eau. Dans le toboggan, le grondement monte. */
export function bainsAmbiance(k, vit = 0) {
  const c = pret(); if (!c) { return; } const t = c.currentTime;
  if (!S.fond) { const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(), l = c.createOscillator(), lg = c.createGain(); s.buffer = S.bruit; s.loop = true; f.type = "bandpass"; f.frequency.value = 520; f.Q.value = 0.9; l.frequency.value = 0.23; lg.gain.value = 210; l.connect(lg); lg.connect(f.frequency); g.gain.value = 0; s.connect(f); f.connect(g); vers(c, g); s.start(); l.start(); S.fond = { s, l, g }; }
  tient(S.fond.g.gain, 0.02 + 0.07 * k, t, 0.4);
  if (vit > 0 && !S.tube) { const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = S.bruit; s.loop = true; f.type = "lowpass"; g.gain.value = 0; s.connect(f); f.connect(g); vers(c, g); s.start(); S.tube = { s, f, g }; }
  if (S.tube) { S.tube.f.frequency.setTargetAtTime(240 + vit * 95, t, 0.1); tient(S.tube.g.gain, vit > 0 ? 0.02 + vit * 0.006 : 0, t, 0.12); }
}
export function bainsSilence() { for (const n of ["fond", "tube"]) if (S[n]) { try { S[n].s.stop(); S[n].l && S[n].l.stop(); } catch {} S[n] = null; } }
