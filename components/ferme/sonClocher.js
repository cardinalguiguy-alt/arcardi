"use client";
/* =============================================================================
   sonClocher.js — LE SON DES CLOCHES (2026-12-25), CALCULÉ. Rien n'est téléchargé.
   Une cloche n'a pas une note, elle en a une dizaine : le bourdon (une octave sous la note), la prime, la TIERCE MINEURE qui lui donne sa couleur un peu triste, la quinte,
   l'octave, puis des aigus qui ne vivent qu'un instant. Les graves durent dix fois plus que les aigus. Chaque note est double (une cloche n'est jamais parfaitement ronde) :
   les deux battent l'une contre l'autre, et c'est ce flottement qui la rend vivante. Un coup faible n'a presque pas d'aigus : le battant pousse, il ne frappe pas.
   Repères : en.wikipedia.org/wiki/Strike_tone, hibberts.co.uk, soundonsound.com (« Synthesizing Bells »).
   · `onde(f, sr)` : la cloche en entier, une fois pour toutes (pur : le banc l'écoute).
   · `coup(i, force, ouie, quand, cote)` : un coup de battant, entendu d'où l'on est (`OUIE`, clocher.js).
   ⚠️ DOUX : Guillaume a trouvé l'orgue trop fort, trop grave et trop présent dehors. Le bourdon est donc tenu, et dehors on n'entend qu'une cloche lointaine.
   ⚠️ LE CONTEXTE AUDIO ET LA PRÉFÉRENCE DU SITE (`lib/sfx.js`) : son coupé, rien ne sonne.
   ========================================================================== */
import { audioContext, isSoundEnabled } from "@/lib/sfx";
import { CLOCHES } from "./clocher";
/* [rapport à la note, force, durée (s, à −60 dB, pour la grande)] */
export const PARTIELS = [[0.5, 0.30, 13], [1, 0.62, 8.5], [1.19, 0.55, 7.2], [1.5, 0.16, 5], [2, 0.80, 4.6], [2.51, 0.22, 2.6], [2.66, 0.20, 2.4], [3.01, 0.34, 2.1], [4.17, 0.26, 1.5], [5.43, 0.16, 1.0], [6.79, 0.10, 0.7], [8.21, 0.07, 0.45], [9.7, 0.045, 0.3]];
export const DUREE = 7.5;
/* Une onde, et son double légèrement désaccordé. On tourne un vecteur au lieu de recalculer un sinus : trente millisecondes par cloche, pas trois cents. */
export function onde(f, sr, duree = DUREE) {
  const n = Math.floor(sr * duree), y = new Float32Array(n), vite = Math.pow(164.81 / f, 0.45); let g = Math.round(f);
  const alea = () => { g = (Math.imul(g, 1103515245) + 12345) & 0x7fffffff; return g / 0x7fffffff; };
  for (const [r, a, d] of PARTIELS) for (const [e, part] of [[-1, 0.56], [1, 0.44]]) {
    const F = f * r + e * (0.16 + 0.20 * alea()) * Math.sqrt(r); if (F > sr * 0.45) continue; const w = 2 * Math.PI * F / sr, k = Math.exp(-6.91 / (d * vite * sr)), c = Math.cos(w) * k, s = Math.sin(w) * k, ph = alea() * 6.283; let x = Math.cos(ph) * a * part, z = Math.sin(ph) * a * part;
    const at = Math.max(24, Math.min(sr * 0.012, sr * (r < 1 ? 0.045 : 1.2 / F)));   // chaque partiel entre en une période ou deux : sinon, un claquement
    for (let i = 0; i < n; i++) { const X = x * c - z * s; z = x * s + z * c; x = X; y[i] += i < at ? z * (i / at) : z; }
  }
  let p = 0; for (let i = 0; i < n; i++) p = Math.max(p, Math.abs(y[i])); const fin = Math.floor(sr * 0.6); for (let i = 0; i < n; i++) y[i] = y[i] / p * (i > n - fin ? (n - i) / fin : 1); return y;
}
export const FORCE = 0.17;                                // au plus fort, dans la chambre même ; `verify-clocher` la tient
const S = { ctx: null, B: [], bruit: null, salle: null, voix: [[], [], []], vent: null };
function pret() {
  if (!isSoundEnabled()) return null; const c = audioContext(); if (!c || c.state !== "running") return null; if (S.ctx !== c) { S.ctx = c; S.B = []; S.bruit = S.salle = S.vent = null; S.voix = [[], [], []]; }
  if (!S.bruit) { let g = 57; const alea = () => { g = (Math.imul(g, 1103515245) + 12345) & 0x7fffffff; return g / 0x3fffffff - 1; }, n = c.sampleRate * 2, b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = alea(); S.bruit = b;
    const m = Math.floor(c.sampleRate * 1.5), r = c.createBuffer(2, m, c.sampleRate); for (let k = 0; k < 2; k++) { const q = r.getChannelData(k); let v = 0; for (let i = 0; i < m; i++) { const t = i / c.sampleRate; v += (alea() - v) * (0.12 + 0.5 * Math.exp(-t * 5)); q[i] = v * Math.exp(-t * 4.2) * Math.min(1, t / 0.006); } } const co = c.createConvolver(), o = c.createGain(); co.buffer = r; o.gain.value = 0.5; co.connect(o); o.connect(c.destination); S.salle = co; }
  return c;
}
/* Fabriquer une cloche prend trente millisecondes : on le fait une par une, pendant qu'on monte l'escalier. Rend vrai quand il n'y a plus rien à faire. */
export function preparer() { const c = pret(); if (!c) return true; const i = CLOCHES.findIndex((_, k) => !S.B[k]); if (i < 0) return true; faire(c, i); return i === CLOCHES.length - 1; }
function faire(c, i) { if (S.B[i]) return S.B[i]; const sr = Math.min(24000, c.sampleRate), y = onde(CLOCHES[i].f, sr), b = c.createBuffer(1, y.length, sr); b.getChannelData(0).set(y); return (S.B[i] = b); }
/* `ouie` : [combien il en reste, la coupure des aigus] ; `quand` : dans combien de secondes ; `cote` : de −1 (à gauche) à 1. */
export function coup(i, force, ouie, quand = 0, cote = 0) {
  const c = pret(); if (!c || !ouie || ouie[0] < 0.004) return; const t = c.currentTime + 0.004 + Math.max(0, quand), s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(), p = c.createStereoPanner ? c.createStereoPanner() : null, dedans = ouie[0] > 0.9;
  s.buffer = faire(c, i); f.type = "lowpass"; f.Q.value = 0.3; f.frequency.value = Math.min(ouie[1], 1100 + 6200 * force * force); const b = c.createBiquadFilter(); b.type = "lowshelf"; b.frequency.value = 130; b.gain.value = dedans ? -5 : -9;
  g.gain.setValueAtTime(FORCE * ouie[0] * (0.30 + 0.70 * force), t); s.connect(f); f.connect(b); b.connect(g); if (p) { p.pan.value = Math.max(-0.6, Math.min(0.6, cote)); g.connect(p); p.connect(c.destination); } else g.connect(c.destination); if (dedans) g.connect(S.salle); s.start(t);
  const V = S.voix[i]; for (const v of V) { v.gain.cancelScheduledValues(t); v.gain.setTargetAtTime(v.gain.value * 0.42, t, 0.09); } V.push(g); while (V.length > 3) { const v = V.shift(); v.gain.cancelScheduledValues(t); v.gain.setTargetAtTime(0, t, 0.12); }   // le battant qui revient éteint une part du coup d'avant : sinon la chambre se remplit et tout se brouille
  s.onended = () => { const k = V.indexOf(g); if (k >= 0) V.splice(k, 1); g.disconnect(); if (p) p.disconnect(); }; if (dedans) souffle(c, t, 0.03, 2600, 1500, 1.2, 0.030 * force);
}
function souffle(c, t, dur, f0, f1, q, vol, att = 0.2) { const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = S.bruit; s.loop = true; f.type = "bandpass"; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + dur); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + dur * att); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); s.connect(f); f.connect(g); g.connect(c.destination); g.connect(S.salle); s.start(t, Math.random() * 1.5); s.stop(t + dur + 0.05); }
function ton(c, t, dur, f0, f1, vol, type = "sine", att = 0.02) { const o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + dur); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + Math.max(0.005, dur * att)); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + dur + 0.05); }
export function clocherSon(nom, k = 1) {
  const c = pret(); if (!c || k < 0.03) return; const t = c.currentTime + 0.005;
  if (nom === "corde") souffle(c, t, 0.34, 620, 380, 0.9, 0.040 * k, 0.4);
  else if (nom === "bois") { ton(c, t, 0.26, 118, 92, 0.016 * k, "sawtooth", 0.3); ton(c, t + 0.05, 0.2, 171, 140, 0.008 * k, "sawtooth", 0.3); }
  else if (nom === "tic") souffle(c, t, 0.022, 2300, 1500, 4, 0.030 * k); else if (nom === "tac") souffle(c, t, 0.026, 1500, 1000, 4, 0.030 * k);
  else if (nom === "ailes") for (let i = 0; i < 7; i++) souffle(c, t + i * 0.085, 0.07, 900 - i * 40, 420, 0.8, 0.045 * k * (1 - i * 0.1), 0.35);
  else if (nom === "roucoule") for (const [d, l, f] of [[0, 0.20, 330], [0.24, 0.42, 372], [0.70, 0.30, 318]]) { ton(c, t + d, l, f * 0.94, f, 0.013 * k, "triangle", 0.35); }
  else if (nom === "hulule") for (const [d, l] of [[0, 0.5], [0.9, 0.18], [1.12, 0.18], [1.36, 0.9]]) ton(c, t + d, l, 392, 370, 0.016 * k, "sine", 0.3);
}
/* Le vent dans les abat-sons : il ne tient que si on le redemande (comme `nefFond`). */
export function vent(k) {
  const c = pret(); if (!c) return; const t = c.currentTime; if (!S.vent) { const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(), l = c.createOscillator(), a = c.createGain(); s.buffer = S.bruit; s.loop = true; f.type = "bandpass"; f.frequency.value = 420; f.Q.value = 0.9; l.frequency.value = 0.09; a.gain.value = 170; l.connect(a); a.connect(f.frequency); g.gain.value = 0; s.connect(f); f.connect(g); g.connect(c.destination); s.start(); l.start(); S.vent = g; }
  const g = S.vent.gain; g.cancelScheduledValues(t); g.setTargetAtTime(0.016 * k, t, 0.9); g.setTargetAtTime(0, t + 1, 0.25);
}
export function silence() { if (!S.ctx) return; const t = S.ctx.currentTime; if (S.vent) { S.vent.gain.cancelScheduledValues(t); S.vent.gain.setTargetAtTime(0, t, 0.2); } }
export const coteDe = (i, x) => (CLOCHES[i].x - x) / 12;
