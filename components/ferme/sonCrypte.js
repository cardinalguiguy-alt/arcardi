"use client";
/* =============================================================================
   sonCrypte.js — LES SONS DE LA CRYPTE (2026-12-28), CALCULÉS, comme ceux du clocher (`sonClocher.js`). Rien n'est téléchargé.
   Une salle basse de pierre : tout y résonne court et grave, les aigus meurent dans la poussière. `cote` : de −1 (à gauche) à 1.
   Le jour : une goutte de loin en loin, l'eau de la rotonde. La nuit : les mêmes, plus un souffle par la brèche, des cailloux qui roulent, un pas de trop. ⚠️ Jamais un cri, jamais un bruit plus fort que les autres (Guillaume : « pas de gros screamer »).
   ⚠️ LE CONTEXTE AUDIO ET LA PRÉFÉRENCE DU SITE (`lib/sfx.js`) : son coupé, rien ne sonne.
   ========================================================================== */
import { audioContext, isSoundEnabled } from "@/lib/sfx";
const S = { ctx: null, bruit: null, salle: null, fond: null };
function pret() {
  if (!isSoundEnabled()) return null; const c = audioContext(); if (!c || c.state !== "running") return null; if (S.ctx !== c) { S.ctx = c; S.bruit = S.salle = S.fond = null; }
  if (!S.bruit) {
    let g = 91; const al = () => { g = (Math.imul(g, 1103515245) + 12345) & 0x7fffffff; return g / 0x3fffffff - 1; }, n = c.sampleRate * 2, b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = al(); S.bruit = b;
    const m = Math.floor(c.sampleRate * 1.9), r = c.createBuffer(2, m, c.sampleRate); for (let k = 0; k < 2; k++) { const q = r.getChannelData(k); let v = 0; for (let i = 0; i < m; i++) { const t = i / c.sampleRate; v += (al() - v) * (0.05 + 0.35 * Math.exp(-t * 7)); q[i] = v * Math.exp(-t * 3.1) * Math.min(1, t / 0.010); } }
    const co = c.createConvolver(), o = c.createGain(); co.buffer = r; o.gain.value = 0.85; co.connect(o); o.connect(c.destination); S.salle = co;
  } return c;
}
function sortie(c, g, cote, sec = 1) { const p = c.createStereoPanner ? c.createStereoPanner() : null; if (p) { p.pan.value = Math.max(-0.8, Math.min(0.8, cote)); g.connect(p); g = p; } if (sec > 0) { const s = c.createGain(); s.gain.value = sec; g.connect(s); s.connect(c.destination); } g.connect(S.salle); }
function bruit(c, t, dur, f0, f1, q, vol, att, cote, type = "bandpass", sec = 1) { const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = S.bruit; s.loop = true; f.type = type; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + dur); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + dur * att); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); s.connect(f); f.connect(g); sortie(c, g, cote, sec); s.start(t, Math.random() * 1.5); s.stop(t + dur + 0.05); }
function ton(c, t, dur, f0, f1, vol, type, att, cote, sec = 1) { const o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(25, f1), t + dur); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + Math.max(0.004, dur * att)); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); o.connect(g); sortie(c, g, cote, sec); o.start(t); o.stop(t + dur + 0.05); }
export function crypteSon(nom, k = 1, cote = 0) {
  const c = pret(); if (!c || k < 0.03) return; const t = c.currentTime + 0.005, r = Math.random;
  if (nom === "goutte") { const f = 900 + r() * 700; ton(c, t, 0.09, f, f * 1.7, 0.030 * k, "sine", 0.1, cote, 0.5); ton(c, t + 0.10, 0.12, f * 0.8, f * 1.2, 0.012 * k, "sine", 0.1, cote, 0.3); }
  else if (nom === "pas") { bruit(c, t, 0.10, 420, 160, 0.9, 0.11 * k, 0.08, cote, "lowpass"); bruit(c, t + 0.02, 0.07, 2400, 1300, 1.2, 0.018 * k, 0.2, cote); }
  else if (nom === "loinpas") bruit(c, t, 0.13, 260, 110, 0.9, 0.16 * k, 0.1, cote, "lowpass", 0.25);
  else if (nom === "cailloux") { let q = 0; for (let i = 0; i < 9; i++) { q += 0.03 + r() * 0.13 * (1 + i * 0.12); bruit(c, t + q, 0.035, 1500 + r() * 1900, 900, 3, 0.050 * k * (1 - i * 0.09), 0.1, cote, "bandpass", 0.5); } }
  else if (nom === "souffle") { bruit(c, t, 3.4, 190, 330, 1.6, 0.075 * k, 0.45, cote, "bandpass", 0.35); bruit(c, t + 0.6, 2.4, 520, 380, 3, 0.012 * k, 0.5, cote, "bandpass", 0.2); }
  else if (nom === "clac") { bruit(c, t, 0.05, 900, 300, 0.8, 0.16 * k, 0.05, cote); ton(c, t, 0.22, 74, 48, 0.09 * k, "sine", 0.05, cote); }
  else if (nom === "torche") { bruit(c, t, 0.018, 3200, 2100, 2, 0.10 * k, 0.1, cote, "bandpass", 1); bruit(c, t + 0.05, 0.014, 2300, 1700, 2, 0.05 * k, 0.1, cote); }
  else if (nom === "gresille") for (let i = 0; i < 5; i++) bruit(c, t + i * 0.07 + r() * 0.04, 0.02, 4200, 3000, 4, 0.016 * k, 0.1, cote, "bandpass", 0.8);
  else if (nom === "grille") { const f = 210 + r() * 40; for (const [d, l, m] of [[0, 0.7, 1], [0.35, 0.8, 1.16], [0.9, 0.5, 0.94]]) { ton(c, t + d, l, f * m, f * m * 1.12, 0.013 * k, "sawtooth", 0.35, cote, 0.7); bruit(c, t + d, l, f * m * 6, f * m * 7, 14, 0.030 * k, 0.4, cote); } }
  else if (nom === "cede") { bruit(c, t, 0.05, 1900, 700, 1.4, 0.12 * k, 0.05, cote); for (const f of [523, 811, 1240]) ton(c, t, 0.5, f, f * 0.99, 0.012 * k, "triangle", 0.02, cote); }
  else if (nom === "corde") bruit(c, t, 0.24, 700, 420, 1, 0.040 * k, 0.4, cote);
  else if (nom === "haleine") { bruit(c, t, 0.34, 700, 1150, 1.4, 0.035 * k, 0.5, 0, "bandpass", 1); bruit(c, t + 0.40, 0.42, 1000, 520, 1.4, 0.030 * k, 0.3, 0, "bandpass", 1); }
  else if (nom === "pierre") { bruit(c, t, 1.5, 150, 95, 1.4, 0.20 * k, 0.4, cote, "lowpass", 0.3); bruit(c, t + 0.1, 1.2, 900, 500, 2, 0.014 * k, 0.4, cote, "bandpass", 0.3); }
}
/* Le fond : l'eau et le silence de la pierre. Il ne tient que si on le redemande (comme `nefFond`). `eau` : combien on est près de la source ; `vide` : combien la brèche souffle. */
export function crypteFond(eau, vide) {
  const c = pret(); if (!c) return; const t = c.currentTime;
  if (!S.fond) { const f = (type, fr, q) => { const s = c.createBufferSource(), a = c.createBiquadFilter(), g = c.createGain(); s.buffer = S.bruit; s.loop = true; a.type = type; a.frequency.value = fr; a.Q.value = q; g.gain.value = 0; s.connect(a); a.connect(g); g.connect(c.destination); s.start(0, Math.random()); return [g, a]; }, [ge, ae] = f("bandpass", 760, 0.8), [gv, av] = f("lowpass", 120, 1.2), l = c.createOscillator(), m = c.createGain(), l2 = c.createOscillator(), m2 = c.createGain(); l.frequency.value = 0.23; m.gain.value = 180; l.connect(m); m.connect(ae.frequency); l.start(); l2.frequency.value = 0.07; m2.gain.value = 45; l2.connect(m2); m2.connect(av.frequency); l2.start(); S.fond = [ge, gv]; }
  for (const [g, v] of [[S.fond[0], 0.013 * eau], [S.fond[1], 0.085 * vide]]) { g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(v, t, 0.8); g.gain.setTargetAtTime(0, t + 1.1, 0.25); }
}
export function crypteSilence() { if (!S.ctx || !S.fond) return; const t = S.ctx.currentTime; for (const g of S.fond) { g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(0, t, 0.2); } }
