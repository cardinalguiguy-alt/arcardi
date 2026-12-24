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
  /* 2026-12-24 (lot 2) — le vestiaire, la boutique, les lignes d'eau. */
  else if (nom === "casier") { ton(c, t, 0.05, 310 * k, 190, 0.10 * v, "square"); souffle(c, t, 0.05, 2600, 1300, 2, 0.10 * v * k); ton(c, t + 0.05, 0.16, 640, 610, 0.025 * v, "triangle"); }
  else if (nom === "tissu") { souffle(c, t, 0.16, 1700, 2600, 0.7, 0.05 * v); souffle(c, t + 0.13, 0.14, 2400, 1500, 0.7, 0.04 * v); }
  else if (nom === "rideau") for (let i = 0; i < 6; i++) { ton(c, t + i * 0.045, 0.035, 2100 + (i * 379) % 700, 1900, 0.018 * v, "triangle"); souffle(c, t + i * 0.045, 0.05, 1500, 2100, 1, 0.03 * v); }
  else if (nom === "boudin") { ton(c, t, 0.12, 150, 92, 0.10 * v, "triangle"); souffle(c, t + 0.02, 0.24, 900, 380, 0.7, 0.09 * v); }
  else if (nom === "caisse") { ton(c, t, 0.06, 1200, 1190, 0.05 * v, "square"); ton(c, t + 0.09, 0.42, 2093, 2090, 0.06 * v); ton(c, t + 0.09, 0.42, 2637, 2634, 0.04 * v); }
  /* 2026-12-24 (lot 2) — la coupe chez le maire (`champagne.js`) : le bouchon et sa mousse, le vin qui monte dans la flûte, le tintement. */
  else if (nom === "bouchon") { ton(c, t, 0.09, 520, 130, 0.34 * v); souffle(c, t, 0.05, 1800, 500, 0.8, 0.30 * v); souffle(c, t + 0.05, 1.1, 5200, 3000, 0.5, 0.06 * v); }
  else if (nom === "verse") { souffle(c, t, 1.45, 1400, 3200, 2.2, 0.05 * v); for (let i = 0; i < 12; i++) ton(c, t + 0.08 + i * 0.11, 0.05, 520 + i * 55, 760 + i * 70, 0.012 * v); }
  else if (nom === "tchin") { for (const [f, a, d] of [[2340, 0.09, 1.5], [3510, 0.05, 1.1], [5480, 0.03, 0.7], [2368, 0.06, 1.3]]) ton(c, t, d, f, f * 0.999, a * v); }
  /* 2026-12-24 (lot 2) — l'étage, le toit, la serre : l'ascenseur, la tasse, les glaçons, la corne de paquebot, le bambou, le ballon, la sirène des vagues, le perroquet. */
  else if (nom === "ascenseur") { ton(c, t, 1.5, 62, 78, 0.10 * v, "triangle"); souffle(c, t + 0.05, 0.5, 700, 380, 0.7, 0.06 * v); }
  else if (nom === "porte") { souffle(c, t, 0.42, 420, 760, 0.8, 0.07 * v); ton(c, t + 0.40, 0.07, 130, 96, 0.10 * v, "triangle"); }
  else if (nom === "ding") { ton(c, t, 1.3, 1046, 1045, 0.08 * v); ton(c, t, 0.8, 2093, 2091, 0.03 * v); ton(c, t + 0.22, 1.4, 1318, 1317, 0.06 * v); }
  else if (nom === "tasse") { ton(c, t, 0.35, 1850, 1840, 0.05 * v); ton(c, t + 0.11, 0.3, 1610, 1604, 0.04 * v); souffle(c, t + 0.2, 0.9, 900, 1900, 2, 0.04 * v); }
  else if (nom === "glace") for (const [d, f] of [[0, 2900], [0.07, 3300], [0.17, 2600], [0.23, 3050]]) { ton(c, t + d, 0.09, f, f * 0.98, 0.045 * v); souffle(c, t + d, 0.03, 4200, 3000, 3, 0.03 * v); }
  else if (nom === "corne") { for (const [f, a] of [[87.3, 0.20], [110, 0.15], [174.6, 0.08], [261.6, 0.035]]) { ton(c, t, 1.9, f * 0.985, f, a * v, "sawtooth"); } souffle(c, t, 2.0, 700, 420, 0.6, 0.10 * v); }
  else if (nom === "toc") { ton(c, t, 0.09, 470, 350, 0.16 * v, "triangle"); souffle(c, t, 0.03, 1300, 700, 2, 0.08 * v); }
  else if (nom === "ballon") { ton(c, t, 0.10, 250 * Math.sqrt(k), 135, 0.20 * v * Math.min(1.3, k)); souffle(c, t, 0.05, 1500 * k, 600, 1, 0.13 * v * k); }
  else if (nom === "sable") { souffle(c, t, 0.24, 2600, 900, 0.5, 0.08 * v * k); }
  else if (nom === "sirene") for (const d of [0, 0.34, 0.68]) { ton(c, t + d, 0.26, 392, 523, 0.07 * v, "square"); ton(c, t + d, 0.26, 196, 262, 0.05 * v, "triangle"); }
  else if (nom === "perroquet") { for (const [d, f, g, l] of [[0, 1500, 980, 0.13], [0.16, 1150, 1720, 0.10], [0.30, 1680, 1060, 0.18]]) { ton(c, t + d, l, f, g, 0.05 * v, "sawtooth"); souffle(c, t + d, l, f * 1.6, g * 1.4, 4, 0.05 * v); } }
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
/* 2026-12-24 (lot 2) — LE FOND DE LA SERRE : la cascade (grave et souffle), les vagues, et les oiseaux, posés au hasard (la nuit : des grillons). */
export function bainsLieu(q, dt) {
  if (!q.chute && !q.vague && !q.oiseau && !S.chute) return; const c = pret(); if (!c) return; const t = c.currentTime;
  if (!S.chute) { const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(), v = c.createBiquadFilter(), h = c.createGain(); s.buffer = S.bruit; s.loop = true; f.type = "lowpass"; f.frequency.value = 1500; g.gain.value = h.gain.value = 0; v.type = "bandpass"; v.frequency.value = 640; v.Q.value = 0.5; s.connect(f); f.connect(g); vers(c, g); s.connect(v); v.connect(h); vers(c, h); s.start(); S.chute = { s, g, h, v }; }
  tient(S.chute.g.gain, 0.10 * q.chute * q.chute, t, 0.3); tient(S.chute.h.gain, 0.10 * q.vague, t, 0.5); S.chute.v.frequency.setTargetAtTime(520 + 380 * Math.sin(t * 1.25), t, 0.3);
  if (q.oiseau && Math.random() < dt * (q.nuit > 0.55 ? 0.9 : 0.42) * q.oiseau) { const f = 2100 + Math.random() * 1500; if (q.nuit > 0.55) for (let i = 0; i < 5; i++) ton(c, t + i * 0.055, 0.035, 4300, 4250, 0.012); else for (let i = 0, n = 2 + Math.floor(Math.random() * 4); i < n; i++) ton(c, t + i * 0.12, 0.085, f * (1 + 0.12 * (i & 1)), f * (0.86 + 0.2 * Math.random()), 0.017); }
}
/* LA MUSIQUE DE LA GYM : grosse caisse, claps, charleston, basse et cuivres, écrits à l'avance d'un cinquième de seconde sur le temps du COURS (`c.temps`) : si l'onglet
   dort ou si l'on arrive en route, elle reprend au bon endroit. Quatre accords mineurs, un thème de deux mesures, à 118 : fait pour être un peu trop fort. */
const GAMME = [57, 53, 60, 55], THEME = [[0, 12], [1.5, 12], [2.5, 15], [3, 12], [4, 19], [5.5, 17], [6.5, 15], [7, 12]], hz = (n) => 440 * Math.pow(2, (n - 69) / 12);
export function gymMusique(q, loin) {
  const c = pret(); if (!c || loin < 0.06) { S.gym = null; return; } const v = loin * loin, pas = 60 / 118 / 2, u = q.temps * 2, i1 = Math.floor(u + 0.2 / pas); let i0 = S.gym && S.gym.n === q.n && S.gym.i > u - 2 ? S.gym.i + 1 : Math.ceil(u); S.gym = { n: q.n, i: Math.max(i1, i0 - 1) };
  for (; i0 <= i1; i0++) { const t = c.currentTime + Math.max(0.004, (i0 - u) * pas), b = i0 >> 1, m = b >> 2, base = GAMME[m & 3], plein = m >= 2; if (!(i0 & 1)) { ton(c, t, 0.17, 150, 44, 0.24 * v); if (b & 1) souffle(c, t, 0.11, 1900, 1300, 1.1, 0.13 * v); } else souffle(c, t, 0.04, 7600, 7200, 1, 0.05 * v); if (plein) { ton(c, t, 0.13, hz(base - 24 + (i0 & 1 ? 12 : 0)), hz(base - 24 + (i0 & 1 ? 12 : 0)), 0.11 * v, "triangle"); }
    if (m >= 4) for (const [d, n] of THEME) if (Math.floor(d * 2) === i0 % 16) { const f = hz(base + n); ton(c, t, 0.16, f, f, 0.035 * v, "sawtooth"); ton(c, t, 0.16, f * 1.005, f * 1.005, 0.03 * v, "square"); } }
}
export function bainsSilence() { S.gym = null; for (const n of ["fond", "tube", "chute"]) if (S[n]) { try { S[n].s.stop(); S[n].l && S[n].l.stop(); } catch {} S[n] = null; } }
