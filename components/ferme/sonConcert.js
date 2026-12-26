"use client";
/* =============================================================================
   sonConcert.js — LE SON DU CONCERT (2026-12-26) : le MP3 de Guillaume, tel quel, dans la pierre de la cathédrale ; et les mains du public.
   -----------------------------------------------------------------------------
   « Le son restera le même ». Et le 2026-12-26 : « pas trop de réverb non plus, elle est déjà incluse dans le fichier musescore ». Le fichier passe donc presque nu : `PIERRE` ne dose qu'un soupçon de nef (la réponse calculée pour
   l'orgue, `salleNef`), qui ne se devine qu'en s'éloignant vers le fond ou derrière les piles. À zéro, il n'en reste rien.
   ⚠️ UN `<audio>`, PAS UN TAMPON : décodé d'un bloc, le morceau pèserait 79 Mo de mémoire. Relié au contexte du site (`lib/sfx.js`), il passe par la réverbération et par la préférence « son coupé ».
   L'HEURE COMMANDE : `jouer(s)` dit à quelle seconde on en est ; qui arrive au milieu entend le milieu. On se recale au-delà de 0,3 s, jamais deux fois en deux secondes, et l'on retient ce que le navigateur met à sauter. L'image, elle, suit
   le son : `ecart()` rend ce qui les sépare, pour que l'archet tombe sur la note.
   ⚠️ UN NAVIGATEUR REFUSE DE JOUER SANS GESTE (iPad surtout, à chaque nouvel élément) : refusé, on réessaie au premier doigt levé, à la première touche.
   ⚠️ AUCUNE OREILLE NE L'A ENCORE ÉCOUTÉ : les niveaux sont mesurés.
   ========================================================================== */
import { audioContext, isSoundEnabled } from "@/lib/sfx";
import { salleNef } from "./orgueSon";
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
/* direct, pierre, coupure des aigus (Hz) */
const PIERRE = 1, LIEUX = { nef: [0.98, 0.03, 18000], choeur: [0.82, 0.06, 13000], bascote: [0.78, 0.07, 11000], clocher: [0.06, 0.06, 900], parvis: [0.045, 0.02, 450], loin: [0, 0, 300] };
const S = { ctx: null, a: null, ou: "", k: 1, sautT: -1e9, retard: 0.05, attend: false, ecart: 0, mur: null, nom: "", fin: 0 };

/* `nom` : le fichier (`MORCEAUX`, concert.js). D'une soirée à l'autre, le même élément change de morceau : relié une fois au contexte, il ne peut pas l'être deux fois. */
function monter(nom = S.nom) {
  const c = audioContext(); if (!c || !nom) return null; if (S.a && S.ctx === c) { if (S.nom !== nom) { S.nom = nom; S.a.pause(); S.a.src = `/concert/${nom}.mp3`; S.a.load(); S.sautT = -1e9; S.ecart = 0; } return S.a; } if (S.a) { try { S.a.pause(); } catch (e) { /* déjà parti */ } }
  S.nom = nom; const a = new Audio(`/concert/${nom}.mp3`); a.preload = "auto"; const G = (v) => { const g = c.createGain(); g.gain.value = v; return g; }, src = c.createMediaElementSource(a), direct = G(0), envoi = G(0), aigus = c.createBiquadFilter(), fin = G(1), conv = c.createConvolver();
  aigus.type = "lowpass"; aigus.frequency.value = 16000; aigus.Q.value = 0.3; src.connect(direct); src.connect(envoi); direct.connect(aigus); envoi.connect(conv); conv.connect(aigus); aigus.connect(fin); fin.connect(c.destination);
  Object.assign(S, { ctx: c, a, direct, envoi, aigus, fin, conv, ou: "" }); salleNef(c).then((b) => { if (S.ctx === c) conv.buffer = b; }).catch(() => { /* sans la pierre, le direct reste */ }); return a;
}
/* Au premier geste : ce que le navigateur a refusé. */
function guetter() { if (S.attend || typeof window === "undefined") return; S.attend = true; const f = () => { for (const e of ["pointerup", "touchend", "keydown"]) window.removeEventListener(e, f, true); S.attend = false; if (S.a && S.veut) { audioContext(); S.a.play().catch(() => {}); } }; for (const e of ["pointerup", "touchend", "keydown"]) window.addEventListener(e, f, true); }
/* Le fichier, un peu avant qu'on en ait besoin (les portes ouvrent). */
export const preparerConcert = (nom) => { if (isSoundEnabled()) monter(nom); };
/* `s` : la seconde où l'on en est ; `ou`, `k` : d'où l'on écoute. À appeler quelques fois par seconde. Hors du morceau, ou trop loin, il se tait. */
export function jouerConcert(nom, fin, s, ou, k = 1) {
  const FIN = fin + 1.5, la = s >= 0 && s < FIN && ou !== "loin" && k > 0.01 && isSoundEnabled(); if (!la) { taireConcert(); return; } const a = monter(nom), now = performance.now(); if (!a) return; S.veut = true;
  if (S.ou !== ou + Math.round(k * 20)) { S.ou = ou + Math.round(k * 20); const q = LIEUX[ou] || LIEUX.nef, t = S.ctx.currentTime, va = (p, v) => { p.cancelScheduledValues(t); p.setTargetAtTime(v, t, 0.35); }; va(S.direct.gain, q[0] * k); va(S.envoi.gain, PIERRE * q[1] * (ou === "parvis" ? k : Math.sqrt(k)) * (ou === "nef" ? 1 + (1 - clamp(k, 0, 1)) * 1.4 : 1)); va(S.aigus.frequency, q[2]); } if (!S.haut) { S.haut = true; S.fin.gain.cancelScheduledValues(S.ctx.currentTime); S.fin.gain.setTargetAtTime(1, S.ctx.currentTime, 0.05); }
  if (a.paused) { if (a.ended && s > fin - 3) return; if (now - S.sautT < 900) return; S.sautT = now; a.currentTime = clamp(s < 0.35 ? 0 : s + S.retard, 0, FIN); S.depart = true; const p = a.play(); if (p) p.catch(guetter); return; }
  if (a.seeking || a.readyState < 3) return; const e = a.currentTime - s; S.ecart = e; if (S.depart && now - S.sautT > 700) { S.depart = false; S.retard = clamp(S.retard - e * 0.8, 0, 0.6); }
  if (Math.abs(e) > 0.3 && now - S.sautT > 2000) { S.sautT = now; S.depart = true; a.currentTime = clamp(s + S.retard, 0, FIN); }
}
export function taireConcert() { S.veut = false; if (!S.a || S.a.paused) { S.ecart = 0; return; } if (S.coupe) return; S.haut = false; const t = S.ctx.currentTime; S.fin.gain.cancelScheduledValues(t); S.fin.gain.setTargetAtTime(0, t, 0.12); S.coupe = setTimeout(() => { S.coupe = 0; if (!S.veut) S.a.pause(); }, 700); S.ecart = 0; S.ou = ""; }
/* Ce qui sépare le son de l'heure, en secondes : l'image s'y cale. Nul s'il ne joue pas, ou s'il saute. */
export const ecartConcert = () => (S.a && !S.a.paused && Math.abs(S.ecart) < 0.6 ? S.ecart : 0);
export const etatConcert = () => (S.a ? { nom: S.nom, joue: !S.a.paused, t: S.a.currentTime, ecart: S.ecart, retard: S.retard, ou: S.ou, pret: S.a.readyState, pierre: !!(S.conv && S.conv.buffer) } : null);

/* LES MAINS. 2026-12-26, Guillaume : « tu peux ajouter le son d'applaudissements plus réaliste, je crois qu'il existe dans arcardi ». De vraies mains : celles de la victoire du Yams, sans les cris (`tools/build-applaudissements.py`). Cinq secondes de matière
   pour seize secondes d'applaudissements : on en joue des morceaux pris au hasard, un peu plus graves ou plus aigus, qui se fondent l'un dans l'autre, en deux nappes. Rien ne se répète, et rien ne s'arrête net.
   `k` : l'ardeur (0 à 1) ; `loin` : ce qu'il en reste d'ici ; `n` : combien ils sont. À appeler une dizaine de fois par seconde ; dès qu'on cesse, tout s'éteint. */
const MA = { ctx: null, b: null, g: null, fin: [0, 0], de: [-9, -9] };
function mains(c) {
  if (MA.ctx === c) return MA.b; MA.ctx = c; MA.b = null; MA.fin = [0, 0]; const g = MA.g = c.createGain(), v = c.createConvolver(), e = c.createGain(); g.gain.value = 0; e.gain.value = 0.34; g.connect(c.destination); g.connect(e); e.connect(v); v.connect(c.destination); salleNef(c).then((b) => { if (MA.ctx === c) v.buffer = b; }).catch(() => { /* sans la pierre, le direct reste */ });
  fetch("/concert/mains.m4a").then((r) => r.arrayBuffer()).then((a) => new Promise((ok, non) => { const p = c.decodeAudioData(a, ok, non); if (p && p.catch) p.catch(() => {}); })).then((b) => { if (MA.ctx === c) MA.b = b; }).catch(() => { MA.ctx = null; }); return null;
}
export const preparerMains = () => { if (!isSoundEnabled()) return; const c = audioContext(); if (c) mains(c); };
export function claquer(k, loin = 1, n = 12) {
  if (!isSoundEnabled() || k < 0.03) return; const c = audioContext(); if (!c || c.state !== "running") return; const b = mains(c); if (!b) return; const t = c.currentTime, foule = 0.55 + 0.45 * clamp(n / 14, 0, 1);
  MA.g.gain.cancelScheduledValues(t); MA.g.gain.setTargetAtTime(0.62 * Math.pow(k, 1.3) * loin * foule, t, 0.18); MA.g.gain.setTargetAtTime(0, t + 0.45, 0.22);
  for (let i = 0; i < 2; i++) {      // la seconde nappe n'entre qu'une fois la salle lancée
    if (MA.fin[i] - t > 0.45 || (i && k < 0.45)) continue; const d = 1.3 + Math.random() * 0.9, a = Math.max(t + 0.01, MA.fin[i] - 0.40), s = c.createBufferSource(), g = c.createGain(), p = c.createStereoPanner ? c.createStereoPanner() : null; let o = 0; for (let j = 0; j < 6; j++) { o = Math.random() * (b.duration - d * 1.1 - 0.05); if (Math.abs(o - MA.de[0]) > 0.7 && Math.abs(o - MA.de[1]) > 0.7) break; }
    MA.de[i] = o; MA.fin[i] = a + d; s.buffer = b; s.playbackRate.value = 0.93 + Math.random() * 0.14; const N = 24, monte = new Float32Array(N), baisse = new Float32Array(N); for (let j = 0; j < N; j++) { monte[j] = Math.sin(j / (N - 1) * Math.PI / 2); baisse[j] = Math.cos(j / (N - 1) * Math.PI / 2); } g.gain.value = 0; g.gain.setValueCurveAtTime(monte, a, 0.40); g.gain.setValueCurveAtTime(baisse, a + d - 0.40, 0.40);
    s.connect(g); if (p) { p.pan.value = (i ? 1 : -1) * (0.15 + Math.random() * 0.35); g.connect(p); p.connect(MA.g); } else g.connect(MA.g); s.start(a, o, (d + 0.05) * 1.1);
  }
}
