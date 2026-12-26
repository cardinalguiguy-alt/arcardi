/* =============================================================================
   sonTranches.js — UN MP3 LU PAR TRANCHES, PRÉPARÉES D'AVANCE (2026-12-26). Pur : aucun son ici, `sonConcert.js` s'en sert ; `tools/verify-concert.mjs` le contrôle.
   -----------------------------------------------------------------------------
   Guillaume : « je rapporte des petits lags dans la lecture du ach windet ». Le fichier n'a ni trou ni clic (mesuré) ; c'est l'élément `<audio>` branché sur le contexte qui accrochait dès que la machine peinait, et qu'on faisait sauter pour le
   recaler. Décodé d'un bloc, le morceau pèserait 127 Mo ; on en décode donc huit secondes à la fois, posées à l'échantillon près sur l'horloge du son, plus de douze secondes avant qu'on les entende.
   ⚠️ UNE TRAME DE MP3 NE SE DÉCODE PAS SEULE : elle puise dans les octets des précédentes (le « réservoir ») et se recouvre avec la suivante. Une tranche emporte donc `AVANT` trames de plus devant, `APRES` derrière, qu'on ne joue pas.
   ========================================================================== */
export const DUREE = 8, AVANT = 6, APRES = 3, FONDU = 0.012, PAR_TRAME = 1152;
const DEBIT = [0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320], FREQ = [44100, 48000, 32000];
/* Où commence chaque trame (MPEG 1, couche III) : { d, o : les débuts, et la fin de la dernière, hz, N : trames par tranche, D : sa durée exacte, n : combien de tranches }. */
export function trames(d) {
  let i = 0; if (d[0] === 0x49 && d[1] === 0x44 && d[2] === 0x33) i = 10 + ((d[6] << 21) | (d[7] << 14) | (d[8] << 7) | d[9]); const o = []; let hz = 0;
  while (i + 4 <= d.length) { if (d[i] !== 0xff || (d[i + 1] & 0xfe) !== 0xfa) break; const b = DEBIT[d[i + 2] >> 4], f = FREQ[(d[i + 2] >> 2) & 3]; if (!b || !f) break; const l = Math.floor(144000 * b / f) + ((d[i + 2] >> 1) & 1); if (i + l > d.length) break; hz = hz || f; o.push(i); i += l; }
  if (!o.length) return null; const N = Math.round(DUREE * hz / PAR_TRAME), n = Math.ceil(o.length / N); o.push(i); return { d, o, hz, N, D: N * PAR_TRAME / hz, n, duree: (o.length - 1) * PAR_TRAME / hz };
}
/* La tranche i : ses octets (`a` à `b`), et `de`, la seconde de son tampon où elle commence vraiment. */
export function tranche(F, i) { if (!F || i < 0 || i >= F.n) return null; const t = i * F.N, a = Math.max(0, t - AVANT), b = Math.min(F.o.length - 1, t + F.N + APRES); return { a: F.o[a], b: F.o[b], de: (t - a) * PAR_TRAME / F.hz }; }
