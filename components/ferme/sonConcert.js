"use client";
/* =============================================================================
   sonConcert.js — LE SON DU CONCERT (2026-12-26) : le MP3 de Guillaume, tel quel, dans la pierre de la cathédrale ; et les mains du public.
   -----------------------------------------------------------------------------
   « Le son restera le même ». Et le 2026-12-26 : « pas trop de réverb non plus, elle est déjà incluse dans le fichier musescore ». Le fichier passe donc presque nu : `PIERRE` ne dose qu'un soupçon de nef (la réponse calculée pour
   l'orgue, `salleNef`), qui ne se devine qu'en s'éloignant vers le fond ou derrière les piles. À zéro, il n'en reste rien.
   2026-12-26 (après-midi) — LU PAR TRANCHES (`sonTranches.js`), et plus par un `<audio>` : Guillaume entendait de petits accrocs. Huit secondes décodées à la fois, posées sur l'horloge du son bien avant l'heure : un ralentissement du jeu, du réseau ou de
   l'ordinateur n'y peut plus rien, et trois tranches en mémoire ne pèsent que 10 Mo. Relié au contexte du site (`lib/sfx.js`), il passe par la réverbération et par la préférence « son coupé ».
   L'HEURE COMMANDE : `jouer(s)` dit à quelle seconde on en est ; qui arrive au milieu entend le milieu. Une fois lancé, le son court tout seul : on ne le relance que s'il a perdu l'heure (contexte endormi, essai relancé), dans un fondu. L'image, elle,
   suit le son : `ecart()` rend ce qui les sépare, casque sans fil compris (`outputLatency`), pour que l'archet tombe sur la note.
   ⚠️ UN NAVIGATEUR REFUSE DE JOUER SANS GESTE (iPad surtout, à chaque nouvel élément) : refusé, on réessaie au premier doigt levé, à la première touche.
   ⚠️ AUCUNE OREILLE NE L'A ENCORE ÉCOUTÉ : les niveaux sont mesurés.
   ========================================================================== */
import { audioContext, isSoundEnabled } from "@/lib/sfx";
import { salleNef } from "./orgueSon";
import { trames, tranche, FONDU } from "./sonTranches";
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
/* direct, pierre, coupure des aigus (Hz) */
const PIERRE = 1, LIEUX = { nef: [0.98, 0.03, 18000], choeur: [0.82, 0.06, 13000], bascote: [0.78, 0.07, 11000], clocher: [0.06, 0.06, 900], parvis: [0.045, 0.02, 450], loin: [0, 0, 300] };
const S = { ctx: null, ou: "", nom: "", attend: false, ecart: 0, perdu: 0, veut: false, haut: false, jeu: null, coupe: 0, pompe: 0, trous: 0 }, AVANCE = 12;

/* Le fichier, tel quel, découpé en trames ; un seul à la fois en mémoire. */
let FI = { nom: "", F: null, t: -1e9 };
function lire(nom) {
  if (FI.nom === nom && (FI.F || performance.now() - FI.t < 8000)) return FI.F; const q = FI = { nom, F: null, t: performance.now() };
  fetch(`/concert/${nom}.mp3`).then((r) => { if (!r.ok) throw 0; return r.arrayBuffer(); }).then((b) => { q.F = trames(new Uint8Array(b)); }).catch(() => { /* on redemandera dans huit secondes */ }); return null;
}
function monter() {
  const c = audioContext(); if (!c) return null; if (S.ctx === c) return c; arreter(0); const G = (v) => { const g = c.createGain(); g.gain.value = v; return g; }, entree = G(1), direct = G(0), envoi = G(0), aigus = c.createBiquadFilter(), fin = G(1), conv = c.createConvolver();
  aigus.type = "lowpass"; aigus.frequency.value = 16000; aigus.Q.value = 0.3; entree.connect(direct); entree.connect(envoi); direct.connect(aigus); envoi.connect(conv); conv.connect(aigus); aigus.connect(fin); fin.connect(c.destination);
  Object.assign(S, { ctx: c, entree, direct, envoi, aigus, fin, conv, ou: "", haut: true }); salleNef(c).then((b) => { if (S.ctx === c) conv.buffer = b; }).catch(() => { /* sans la pierre, le direct reste */ }); return c;
}
/* Ce que le son met à sortir du haut-parleur. */
const delai = (c) => clamp(c.outputLatency || c.baseLatency || 0, 0, 0.35);
/* UN LANCEMENT : `base`, l'heure du contexte où tombe la seconde 0 du morceau ; `vu`, les tranches demandées. */
function lancer(c, F, nom, s) { arreter(0.08); const g = c.createGain(), t = c.currentTime; g.gain.value = s < 0.2 ? 1 : 0; if (s >= 0.2) { g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(1, t + 0.09); } g.connect(S.entree); S.jeu = { nom, F, g, base: t - s - delai(c), vu: new Map(), src: new Set() }; S.ecart = 0; S.perdu = 0; pomper(); }
function arreter(d) { const J = S.jeu; S.jeu = null; clearTimeout(S.pompe); if (!J || !S.ctx) return; const t = S.ctx.currentTime; try { if (d) { J.g.gain.cancelScheduledValues(t); J.g.gain.setValueAtTime(J.g.gain.value, t); J.g.gain.linearRampToValueAtTime(0, t + d); } for (const s of J.src) s.stop(t + (d ? d + 0.01 : 0)); } catch (e) { /* déjà finies */ } setTimeout(() => J.g.disconnect(), (d + 0.1) * 1000); }
/* Demander ce qui s'entendra dans les douze secondes. Il se rappelle tout seul : onglet masqué, plus personne ne l'appelle, et la musique continue. */
function pomper() {
  const J = S.jeu, c = S.ctx; clearTimeout(S.pompe); if (!J) return; const F = J.F, pos = c.currentTime - J.base; for (let i = Math.max(0, Math.floor(pos / F.D)); i < F.n && i * F.D < pos + AVANCE; i++) { if ((J.vu.get(i) || 0) !== 0) continue; J.vu.set(i, 1); decoder(c, F, i).then((b) => poser(J, i, b)).catch(() => { J.vu.set(i, -1); setTimeout(() => J.vu.set(i, 0), 1500); }); }
  S.pompe = setTimeout(pomper, 900);
}
const decoder = (c, F, i) => new Promise((ok, non) => { const T = tranche(F, i), p = c.decodeAudioData(F.d.slice(T.a, T.b).buffer, ok, non); if (p && p.catch) p.catch(non); });
/* Une tranche se fond dans la suivante en douze millièmes : les deux y jouent la même chose, la somme vaut un. */
function poser(J, i, b) {
  if (S.jeu !== J) return; const c = S.ctx, T = tranche(J.F, i), t0 = J.base + i * J.F.D, t = c.currentTime + 0.012, tard = t > t0, a = tard ? t : t0, fin = t0 + J.F.D; if (a >= fin) return; if (tard && i > 0 && J.vu.has(i - 1)) S.trous++;
  const s = c.createBufferSource(), g = c.createGain(); s.buffer = b; if (i > 0 || tard) { g.gain.setValueAtTime(0, a); g.gain.linearRampToValueAtTime(1, a + (tard ? 0.04 : FONDU)); } if (i < J.F.n - 1) { g.gain.setValueAtTime(1, Math.max(fin, a + 0.05)); g.gain.linearRampToValueAtTime(0, Math.max(fin, a + 0.05) + FONDU); } s.connect(g); g.connect(J.g); J.src.add(s); s.onended = () => { J.src.delete(s); g.disconnect(); }; s.start(a, T.de + a - t0, fin - a + FONDU);
}
/* Au premier geste : ce que le navigateur a refusé. */
function guetter() { if (S.attend || typeof window === "undefined") return; S.attend = true; const f = () => { for (const e of ["pointerup", "touchend", "keydown"]) window.removeEventListener(e, f, true); S.attend = false; if (S.veut) audioContext(); }; for (const e of ["pointerup", "touchend", "keydown"]) window.addEventListener(e, f, true); }
/* Le fichier, un peu avant qu'on en ait besoin (les portes ouvrent). */
export const preparerConcert = (nom) => { if (isSoundEnabled()) { monter(); lire(nom); } };
/* `nom` : le fichier (`MORCEAUX`, concert.js) ; `s` : la seconde où l'on en est ; `ou`, `k` : d'où l'on écoute. À appeler quelques fois par seconde, dès la seconde d'avant : la première note est alors posée à l'heure dite. Hors du morceau, ou trop loin, il se tait. */
export function jouerConcert(nom, fin, s, ou, k = 1) {
  const la = s >= -1.2 && s < fin + 1.5 && ou !== "loin" && k > 0.01 && isSoundEnabled(); if (!la) { taireConcert(); return; } const c = monter(), F = c && lire(nom); if (!c) return; S.veut = true;
  if (S.ou !== ou + Math.round(k * 20)) { S.ou = ou + Math.round(k * 20); const q = LIEUX[ou] || LIEUX.nef, t = c.currentTime, va = (p, v) => { p.cancelScheduledValues(t); p.setTargetAtTime(v, t, 0.35); }; va(S.direct.gain, q[0] * k); va(S.envoi.gain, PIERRE * q[1] * (ou === "parvis" ? k : Math.sqrt(k)) * (ou === "nef" ? 1 + (1 - clamp(k, 0, 1)) * 1.4 : 1)); va(S.aigus.frequency, q[2]); } if (!S.haut) { S.haut = true; S.fin.gain.cancelScheduledValues(c.currentTime); S.fin.gain.setTargetAtTime(1, c.currentTime, 0.05); }
  if (c.state !== "running") { guetter(); return; } if (!F) return; if (!S.jeu || S.jeu.nom !== nom) { lancer(c, F, nom, s); return; }
  const e = c.currentTime - S.jeu.base - delai(c) - s; if (Math.abs(e) > 0.25) { if (++S.perdu > 1) lancer(c, F, nom, s); return; } S.perdu = 0; S.ecart += (e - S.ecart) * 0.15;      // doucement : lu quatre fois par seconde, l'écart brut faisait trembler les archets
}
export function taireConcert() { S.veut = false; S.ecart = 0; if (!S.jeu || S.coupe) return; S.haut = false; const t = S.ctx.currentTime; S.fin.gain.cancelScheduledValues(t); S.fin.gain.setTargetAtTime(0, t, 0.12); S.coupe = setTimeout(() => { S.coupe = 0; if (!S.veut) arreter(0); }, 700); S.ou = ""; }
/* Ce qui sépare le son de l'heure, en secondes : l'image s'y cale. Nul s'il ne joue pas. */
export const ecartConcert = () => (S.jeu ? S.ecart : 0);
export const etatConcert = () => (S.ctx ? { nom: S.jeu ? S.jeu.nom : FI.nom, joue: !!S.jeu, t: S.jeu ? S.ctx.currentTime - S.jeu.base : 0, ecart: S.ecart, delai: delai(S.ctx), ou: S.ou, pret: !!FI.F, tranches: S.jeu ? [...S.jeu.vu.keys()] : [], trous: S.trous, pierre: !!(S.conv && S.conv.buffer) } : null);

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
