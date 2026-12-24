/* =============================================================================
   trainArt.js — LE TRAIN, SES VOYAGEURS, ET LA SCÈNE QUI LES EMMÈNE (2026-12-24)
   -----------------------------------------------------------------------------
   `cuireTrain` peint le matériel à la lumière du trajet (même unité que trainPays.js : le demi-pixel d'art) ; `scene` compose une image du
   voyage. ⚠️ `scene` NE SE SERT QUE DE `drawImage`, `fillRect` ET `globalAlpha`, sur des entiers : le banc (`tools/render-train.mjs`) montre
   donc exactement ce que montre le jeu. Rien n'est tourné ni agrandi à l'exécution ; ce qui tourne (roues, ailes) est cuit en images.
   Le train est peint nez à DROITE (vers la ville) ; au retour, `miroir` retourne chaque image une fois pour toutes.
   ========================================================================== */
import { TRAIN, LONG, DUREE, force, leve, lieu, marche } from "./train.mjs";
import { BOIS, FEUILLE, NEIGE, R5, borne, feu, finir, grain, hach, hex, image, liss, mele, miroir, pose, pt, rect, ton, trait } from "./trainPays.mjs";

const NOIR = R5("#12141a", "#21242c", "#343943", "#535a67", "#8b94a4"), LAITON = R5("#5e4214", "#96702a", "#cba23a", "#efd264", "#fff3b6"), ROUGE = R5("#431616", "#6b2420", "#97382e", "#b94f3e", "#dc7c62");
const VERT = R5("#1f3a28", "#2f5434", "#447243", "#5f8f55", "#86b073"), CREME = R5("#a3946f", "#c9ba91", "#e5d8b2", "#f4ecd0", "#fffbea"), ACAJOU = R5("#3a1f16", "#5a3020", "#7a452c", "#9b603d", "#bb8156"), VELOURS = R5("#4a1420", "#6d1f2c", "#912f3b", "#b04a50", "#cc6f6c");
/* Un cylindre couché, éclairé d'en haut : `d` de −1 (le dessus) à 1 (le dessous). */
const rond = (d) => 0.22 + 0.62 * Math.exp(-((d + 0.52) ** 2) / 0.07) + 0.12 * Math.exp(-((d - 0.9) ** 2) / 0.03) - Math.max(0, d) * 0.10;
const boite = (b, x, y, w, h, r, v0, v1) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) pt(b, x + i, y + j, ton(r, v0 + (v1 - v0) * j / h + (hach(i, j >> 1, 7) - 0.5) * 0.06, x + i, y + j)); };
const tube = (b, x, y, w, h, r, k = 0) => { for (let j = 0; j < h; j++) { const v = rond((j + 0.5) / h * 2 - 1) + k; for (let i = 0; i < w; i++) pt(b, x + i, y + j, ton(r, v, x + i, y + j)); } };
const colonne = (b, x, y, w, h, r, k = 0) => { for (let i = 0; i < w; i++) { const v = 0.24 + 0.62 * Math.exp(-(((i + 0.5) / w - 0.32) ** 2) / 0.05) + k; for (let j = 0; j < h; j++) pt(b, x + i, y + j, ton(r, v, x + i, y + j)); } };
/* `c` : une couleur, ou une fonction (x, y, distance) qui peut rendre null (rien). */
const disque = (b, cx, cy, r, c, dr = 0) => { for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) { const d = Math.hypot(x, y); if (d <= r + 0.3 && d >= dr) { const q = typeof c === "function" ? c(x, y, d) : c; if (q) pt(b, cx + x, cy + y, q); } } };

/* ── LES COTES DU CONVOI ── le milieu de la voiture est à 0 ; `x` : le bord gauche de chaque véhicule, nez à droite. RAIL : la dernière rangée. */
export const H = 128, CONVOI = { wagon: { x: -314, w: 156 }, voiture: { x: -152, w: 304 }, tender: { x: 158, w: 96 }, loco: { x: 256, w: 206 } }, NEZ = 462;
const MOTRICES = [66, 104, 142], RM = 17, MANIV = 9, YM = H - 18;
export const BAIE = { x: 98, w: 108, y: 34, h: 38 };          // la grande vitre, dans la voiture
export const SIEGE = (i, n) => BAIE.x + BAIE.w / 2 + (i - (n - 1) / 2) * 34;

export function roue(r, n, rayons, coul) {
  const S = r * 2 + 3, out = []; for (let k = 0; k < n; k++) { const b = image(S, S), c = r + 1, a0 = k / n * Math.PI * 2;
    disque(b, c, c, r, (x, y, d) => ton(d > r - 1.4 ? (r > 12 ? R5("#4c525c", "#79828f", "#aab4c0", "#d5dde4") : R5("#2e323b", "#4a505c", "#6d7583", "#98a2b0")) : NOIR, 0.55 - (x + y) / r * 0.32, x + 40, y + 40), r - 3.6);
    for (let q = 0; q < rayons; q++) { const a = a0 + q / rayons * Math.PI * 2; trait(b, c, c, c + Math.cos(a) * (r - 3), c + Math.sin(a) * (r - 3), coul[2 + (Math.sin(a) < 0 ? 1 : 0)], r > 12 ? 2 : 1); }
    if (r > 12) disque(b, c, c, r - 4, (x, y) => { let d = Math.atan2(y, x) - a0 - Math.PI; d = Math.atan2(Math.sin(d), Math.cos(d)); return Math.abs(d) < 0.62 && Math.hypot(x, y) > r * 0.42 ? coul[1] : null; });
    disque(b, c, c, r > 12 ? 4 : 2, (x, y) => ton(coul, 0.75 - (x + y) / 14, x + 9, y + 9)); out.push(b); } return out;
}

export function loco() {
  const b = image(206, H);
  boite(b, 26, H - 40, 146, 7, NOIR, 0.5, 0.2);                                   // le châssis
  for (const x of MOTRICES) disque(b, x, YM, RM + 2, NOIR[0], RM - 5);             // l'ombre des garde-boue
  tube(b, 50, 42, 104, 46, NOIR, 0.05); for (const x of [58, 86, 116, 146]) tube(b, x, 41, 3, 48, LAITON);      // la chaudière et ses cerclages
  for (let i = 0; i < 9; i++) for (const x of [70, 101, 131]) pt(b, x, 46 + i * 5, NOIR[4]);
  tube(b, 152, 40, 27, 50, NOIR, -0.12); tube(b, 178, 43, 4, 44, NOIR, 0.12); tube(b, 182, 50, 2, 30, NOIR, 0.2); rect(b, 183, 63, 4, 4, LAITON[3]);   // la boîte à fumée
  colonne(b, 158, 14, 13, 28, NOIR, 0.06); colonne(b, 155, 38, 19, 4, NOIR, 0.1); colonne(b, 153, 7, 23, 8, LAITON); colonne(b, 155, 5, 19, 2, LAITON, 0.15);  // la cheminée, son chapeau de cuivre
  colonne(b, 110, 27, 19, 16, LAITON); colonne(b, 113, 23, 13, 5, LAITON, 0.12); colonne(b, 117, 21, 5, 2, LAITON, 0.2);     // le dôme
  colonne(b, 80, 31, 15, 11, VERT); colonne(b, 83, 28, 9, 3, VERT, 0.15);                                                      // la sablière
  rect(b, 138, 26, 2, 15, BOIS[2]); rect(b, 148, 26, 2, 15, BOIS[2]); rect(b, 138, 25, 12, 2, BOIS[3]); colonne(b, 140, 28, 8, 8, LAITON, 0.05); rect(b, 139, 35, 10, 2, LAITON[2]);  // la cloche
  rect(b, 70, 30, 2, 12, LAITON[1]); colonne(b, 68, 25, 6, 6, LAITON, 0.1);                                                    // le sifflet
  colonne(b, 178, 26, 15, 15, NOIR, 0.1); rect(b, 180, 24, 10, 2, NOIR[3]); disque(b, 193, 33, 6, (x, y, d) => (d > 4.6 ? LAITON[2] : [255, 244, 196])); rect(b, 180, 41, 11, 3, LAITON[1]);   // la lanterne
  for (let x = 60; x < 176; x++) { pt(b, x, 56, LAITON[x % 5 ? 2 : 3]); pt(b, x, 57, LAITON[0]); }                             // la main courante
  boite(b, 46, 86, 136, 4, ROUGE, 0.8, 0.5); rect(b, 46, 90, 136, 1, NOIR[0]);                                                 // le tablier
  // la cabine
  boite(b, 6, 24, 50, 66, ROUGE, 0.68, 0.42); for (const x of [6, 53]) rect(b, x, 24, 3, 66, ROUGE[1]); rect(b, 10, 66, 42, 1, LAITON[2]); rect(b, 10, 84, 42, 1, LAITON[2]); rect(b, 10, 66, 1, 19, LAITON[2]); rect(b, 51, 66, 1, 19, LAITON[2]);
  rect(b, 15, 32, 32, 28, LAITON[1]); for (let y = 34; y < 58; y++) for (let x = 17; x < 45; x++) pt(b, x, y, mele([44, 30, 28], [92, 58, 40], borne((58 - y) / 40 + (x - 17) / 90)));
  // le mécanicien, casquette et foulard, le coude à la portière
  rect(b, 25, 44, 14, 15, "#2f4a74"); rect(b, 26, 47, 12, 2, "#d8473c"); rect(b, 25, 36, 13, 10, "#e8b48a"); rect(b, 24, 34, 14, 4, "#2a3c60"); rect(b, 36, 37, 5, 2, "#1c2a46"); rect(b, 34, 40, 2, 2, "#2c1c18"); rect(b, 37, 41, 2, 2, "#c98a66"); rect(b, 24, 40, 2, 6, "#8a8a90"); rect(b, 36, 55, 11, 4, "#3a5a8a"); rect(b, 45, 55, 4, 4, "#e8b48a");
  rect(b, 15, 59, 34, 3, LAITON[3]);
  for (let j = 0; j < 7; j++) for (let i = -4 + (j < 2 ? 3 : 0); i < 66 - (j < 2 ? 3 : 0); i++) pt(b, i + 1, 17 + j, ton(NOIR, 0.75 - j * 0.11, i + 8, j)); rect(b, 0, 23, 66, 1, NOIR[0]);
  boite(b, 8, 90, 46, 10, NOIR, 0.42, 0.2); rect(b, 12, 100, 3, 14, NOIR[2]); rect(b, 12, 112, 12, 2, NOIR[3]);                 // le cendrier, le marchepied
  tube(b, 160, 92, 26, 17, NOIR, 0.08); rect(b, 160, 92, 3, 17, LAITON[2]); rect(b, 183, 92, 3, 17, LAITON[2]); rect(b, 146, 99, 14, 2, NOIR[4]);   // le cylindre
  boite(b, 184, 84, 6, 16, ROUGE, 0.8, 0.5); for (let j = 0; j < 22; j++) for (let i = 0; i < 15 * (j / 22) + 3; i++) if ((i * 2 + j) % 5 < 3) pt(b, 186 + i, 102 + j, ton(ROUGE, 0.75 - i / 40, i, j));   // le chasse-pierres
  return b;
}
export function tender(neige) {
  const b = image(96, H); boite(b, 2, H - 38, 92, 6, NOIR, 0.5, 0.2); boite(b, 4, 52, 88, 40, NOIR, 0.62, 0.36); rect(b, 4, 52, 88, 2, LAITON[2]); rect(b, 4, 90, 88, 2, ROUGE[2]);
  for (const [x, y, w, h] of [[9, 58, 78, 1], [9, 86, 78, 1], [9, 58, 1, 29], [86, 58, 1, 29]]) rect(b, x, y, w, h, LAITON[2]); for (let x = 8; x < 90; x += 8) { pt(b, x, 55, NOIR[4]); pt(b, x, 89, NOIR[4]); }
  disque(b, 48, 72, 9, LAITON[2], 7.6); for (let a = 0; a < 5; a++) trait(b, 48, 72, 48 + Math.sin(a * 1.2566) * 5, 72 - Math.cos(a * 1.2566) * 5, LAITON[3], 2);     // l'étoile de la compagnie
  for (let x = 8; x < 88; x++) { const h = 6 + 11 * Math.sin(Math.PI * (x - 8) / 80) + grain(x, 3, 7, 4, 5) * 7; for (let y = 0; y < h; y++) pt(b, x, 51 - y, neige && y > h - 4 ? NEIGE[3] : ton(NOIR, 0.12 + hach(x >> 1, y >> 1, 12) * 0.62 + y / h * 0.18, x, y)); }
  for (const x of [22, 74]) boite(b, x - 18, 100, 36, 5, NOIR, 0.55, 0.25); return b;
}
/* La voiture en deux images : le fond (le salon et ses vitres d'en face, PERCÉES : le pays défile derrière les voyageurs), puis la caisse. */
export function voitureFond() {
  const b = image(304, H); for (const [x0, w] of [[40, 46], [BAIE.x - 2, BAIE.w + 4], [218, 46]]) for (let y = 26; y < 74; y++) for (let x = x0; x < x0 + w; x++) {
    const trous = w > 60 ? [[BAIE.x + 4, 46], [BAIE.x + 58, 46]] : [[x0 + 7, 32]]; if (y > 35 && y < 54 && trous.some(([a, l]) => x >= a && x < a + l)) continue;
    const cadre = y > 33 && y < 56 && trous.some(([a, l]) => x >= a - 2 && x < a + l + 2), dossier = y > 58; pt(b, x, y, dossier ? ton(VELOURS, 0.80 - (y - 58) / 24 - ((x % 9) < 1 ? 0.35 : 0) + ((x % 9) === 4 && y % 7 === 3 ? -0.4 : 0), x, y) : ton(ACAJOU, (cadre ? 0.86 : 0.52) + (grain(x, y, 22, 3, 13) - 0.5) * 0.3, x, y)); }
  for (let x = BAIE.x; x < BAIE.x + BAIE.w; x++) { pt(b, x, 58, LAITON[2]); pt(b, x, 57, LAITON[3]); }
  // le filet à bagages : une valise, un carton à chapeau ; les lampes de cuivre
  rect(b, 44, 34, 38, 1, LAITON[2]); rect(b, 48, 26, 17, 8, "#8a5a34"); rect(b, 48, 29, 17, 1, "#c79a4c"); rect(b, 222, 34, 38, 1, LAITON[2]); rect(b, 236, 27, 13, 7, "#c8a0b4"); rect(b, 236, 29, 13, 1, "#7a4a6a");
  for (const x of [151]) { rect(b, x, 26, 2, 5, LAITON[1]); rect(b, x - 4, 31, 10, 2, LAITON[3]); rect(b, x - 3, 33, 8, 5, "#ffe9a8"); rect(b, x - 2, 38, 6, 1, LAITON[2]); }
  return b;
}
export function voiture(neige) {
  const b = image(304, H), W = 304;
  boite(b, 4, H - 32, W - 8, 7, NOIR, 0.55, 0.25); boite(b, 118, H - 25, 68, 9, NOIR, 0.5, 0.22); rect(b, 122, H - 23, 28, 5, NOIR[1]); for (const x of [110, 190]) trait(b, x, H - 26, x + (x < 150 ? 12 : -12), H - 14, NOIR[2], 1); rect(b, 122, H - 14, 60, 1, NOIR[2]);
  const vitres = [[44, 40], [BAIE.x, BAIE.w], [220, 40]];
  for (let y = 24; y < 98; y++) for (let x = 2; x < W - 2; x++) {
    if (y >= BAIE.y && y < BAIE.y + BAIE.h && vitres.some(([a, l]) => x >= a && x < a + l && !((y === BAIE.y || y === BAIE.y + BAIE.h - 1) && (x < a + 2 || x >= a + l - 2)))) continue;
    const bas = y >= 76, bord = x < 5 || x > W - 6; let v = bas ? 0.72 - (y - 76) / 48 : 0.80 - (y - 24) / 190; if (bas && x % 11 === 0) v -= 0.32; if (bord) v -= 0.25; pt(b, x, y, ton(bas ? VERT : CREME, v, x, y)); }
  for (const [y, c] of [[74, LAITON[3]], [75, LAITON[1]], [96, LAITON[2]], [30, VERT[2]], [31, VERT[1]]]) rect(b, 2, y, W - 4, 1, c);
  for (const [a, l] of vitres) { for (const [x, y, w, h, c] of [[a - 3, BAIE.y - 3, l + 6, 3, ACAJOU[3]], [a - 3, BAIE.y, 3, BAIE.h, ACAJOU[2]], [a + l, BAIE.y, 3, BAIE.h, ACAJOU[1]], [a - 4, BAIE.y + BAIE.h, l + 8, 3, ACAJOU[4]]]) rect(b, x, y, w, h, c);
    for (let y = 0; y < BAIE.h; y++) { const k = Math.round(9 - 5 * Math.sin(Math.min(1, y / 26) * Math.PI * 0.62)); for (let x = 0; x < k; x++) for (const X of [a + x, a + l - 1 - x]) pt(b, X, BAIE.y + y, ton(VELOURS, 0.72 - (x % 3) * 0.2 - y / 120, X, y)); if (y === 24) for (let x = 0; x < k; x++) { pt(b, a + x, BAIE.y + y, LAITON[3]); pt(b, a + l - 1 - x, BAIE.y + y, LAITON[3]); } }    // les rideaux noués
    for (let x = 0; x < l; x++) { pt(b, a + x, BAIE.y, VELOURS[1]); pt(b, a + x, BAIE.y + 1, VELOURS[x % 4 < 2 ? 2 : 1]); if (x % 4 < 2) pt(b, a + x, BAIE.y + 2, LAITON[2]); } }
  for (const x of [10, 268]) { rect(b, x - 1, 32, 28, 64, VERT[1]); boite(b, x + 1, 34, 24, 62, VERT, 0.86, 0.5); for (let j = -12; j <= 12; j++) for (let i = -7; i <= 7; i++) { const d = Math.hypot(i / 7, j / 12); if (d < 1.12) pt(b, x + 13 + i, 51 + j, d > 0.9 ? LAITON[2] : ton(R5("#1e2c3a", "#2c4052", "#3f5a70", "#6a8aa0"), 0.6 - (i + j) / 34, i + 9, j + 20)); } rect(b, x + (x < 100 ? 20 : 4), 72, 2, 7, LAITON[3]); rect(b, x + 4, 100, 18, 2, NOIR[3]); rect(b, x + 5, 106, 16, 2, NOIR[2]); }
  for (let j = 0; j < 14; j++) { const a = j < 3 ? 7 - j * 2 : 0; for (let i = a; i < W - a; i++) pt(b, i, 12 + j, neige && j < 5 + grain(i, 2, 12, 3, 14) * 5 ? ton(NEIGE, 0.92 - j * 0.07, i, j) : ton(R5("#2c2a33", "#403d49", "#5a5664", "#7a7686"), 0.9 - j * 0.058, i, j)); } rect(b, 0, 26, W, 1, NOIR[0]);
  for (let i = 26; i < W - 26; i++) for (let j = 0; j < 9; j++) { const vit = j > 3 && j < 8 && i % 18 > 3; pt(b, i, 4 + j, neige && j < 3 ? NEIGE[3] : vit ? [96, 122, 132] : ton(R5("#2c2a33", "#403d49", "#5a5664", "#7a7686"), 0.92 - j * 0.09, i, j)); }
  for (const x of [46, 256]) boite(b, x - 26, 102, 52, 5, NOIR, 0.55, 0.25); return b;
}
/* La plate-forme de queue : ce que la ferme envoie à la ville (ou l'inverse), selon la saison ; une poule qui n'a pas de billet. */
export function wagon(saison, versVille, neige) {
  const b = image(156, H); boite(b, 2, H - 34, 152, 7, NOIR, 0.55, 0.25); for (let y = 76; y < 95; y++) for (let x = 4; x < 152; x++) pt(b, x, y, ton(BOIS, 0.70 - (y - 76) / 60 - ((y - 76) % 6 === 5 ? 0.4 : 0) + (grain(x, y, 26, 2, 15) - 0.5) * 0.25, x, y)); for (const x of [4, 40, 76, 112, 148]) rect(b, x, 72, 4, 24, NOIR[2]);
  const caisse = (x, y, w, h) => { boite(b, x, y - h, w, h, R5("#6a4a28", "#8a6436", "#ad8248", "#c9a062"), 0.75, 0.4); rect(b, x, y - h, w, 2, "#d8b478"); rect(b, x, y - 2, w, 2, "#5a3c20"); trait(b, x, y - h + 2, x + w - 1, y - 3, "#7a5630", 2); };
  const boule = (x, y, r, R) => disque(b, x, y, r, (i, j) => ton(R, 0.62 - (i + j * 1.4) / r * 0.26 - (Math.round(i / r * 3) % 2 ? 0.14 : 0), x + i, y + j));
  if (!versVille) { caisse(10, 76, 30, 24); caisse(44, 76, 24, 18); caisse(48, 58, 16, 13); rect(b, 76, 50, 26, 26, "#7a3f4c"); rect(b, 76, 58, 26, 2, "#d0a050"); rect(b, 87, 50, 3, 26, "#d0a050"); caisse(110, 76, 34, 28); }
  else if (saison === "winter") { for (const [x, h] of [[24, 42], [50, 50], [74, 40]]) for (let y = 0; y < h; y++) { const w = 3 + y / h * 9 * (0.7 + 0.3 * ((y / 6) % 1)); for (let i = -w; i <= w; i++) pt(b, x + i, 76 - h + y, hach(i | 0, y, 16) < 0.16 ? NEIGE[3] : ton(FEUILLE.sapin, 0.6 - i / w * 0.25, x + (i | 0), y)); if (y % 13 === 9) for (let i = -w; i <= w; i++) pt(b, x + i, 76 - h + y, [214, 188, 130]); } for (const [x, y, w, h, c, d] of [[96, 76, 20, 16, "#b8323a", "#f2d47a"], [118, 76, 24, 20, "#2f6a4a", "#f0ead6"], [102, 60, 14, 11, "#3f5f9a", "#f2d47a"]]) { rect(b, x, y - h, w, h, c); rect(b, x + w / 2 - 1, y - h, 3, h, d); rect(b, x, y - h / 2 - 1, w, 2, d); rect(b, x + w / 2 - 4, y - h - 3, 4, 3, d); rect(b, x + w / 2 + 2, y - h - 3, 4, 3, d); } }
  else if (saison === "autumn") { const P = R5("#8a3c10", "#bf5a18", "#e07c28", "#f4a248"); for (const [x, y, r] of [[18, 66, 10], [40, 65, 11], [62, 67, 9], [30, 52, 9], [51, 52, 9]]) { boule(x, y, r, P); rect(b, x - 1, y - r - 3, 3, 4, "#4f6a30"); } caisse(78, 76, 30, 20); for (let i = 0; i < 9; i++) boule(83 + (i % 5) * 5, 54 - (i > 4 ? 4 : 0), 3, R5("#7a1c1c", "#b0302a", "#d8503c", "#f08a6a")); caisse(114, 76, 30, 26); }
  else if (saison === "summer") { for (const [x, y] of [[8, 76], [44, 76], [26, 58]]) { boite(b, x, y - 18, 34, 18, R5("#8a6a28", "#b28c38", "#d6b04e", "#f0d680"), 0.8, 0.45); for (let i = 0; i < 90; i++) pt(b, x + hach(i, x, 17) * 34, y - 18 + hach(i, y, 18) * 18, hex(i % 2 ? "#f4e09a" : "#9a7630")); rect(b, x + 9, y - 18, 2, 18, "#7a4a2c"); rect(b, x + 24, y - 18, 2, 18, "#7a4a2c"); } for (const x of [88, 104, 120]) { colonne(b, x, 54, 14, 22, R5("#5a3a22", "#7a5230", "#9c6e42", "#bd8f5c")); rect(b, x, 58, 14, 2, NOIR[3]); rect(b, x, 70, 14, 2, NOIR[3]); } }
  else { for (const x of [10, 24, 38]) { colonne(b, x, 58, 12, 18, R5("#66727c", "#8c99a3", "#b7c2c9", "#e2e9ec")); colonne(b, x + 2, 53, 8, 5, R5("#66727c", "#8c99a3", "#b7c2c9", "#e2e9ec")); } for (const [x, c] of [[58, "#e25a6a"], [76, "#f2cf4a"], [94, "#f4f0ea"], [112, "#b57ad0"]]) { colonne(b, x, 66, 14, 10, R5("#7a3c26", "#a05236", "#c06c48", "#d88f6a")); for (let i = 0; i < 34; i++) { const X = x + 7 + (hach(i, x, 19) - 0.5) * 18, Y = 64 - hach(i, x, 20) * 14; rect(b, X, Y, 2, 2, i % 3 ? c : FEUILLE.spring[2 + (i % 2)]); } } }
  // la poule
  const px = versVille ? (saison === "summer" ? 42 : 126) : 24, py = versVille ? { winter: 56, autumn: 50, summer: 40, spring: 72 }[saison] : 52; b.poule = [px, py];
  if (neige) for (let x = 4; x < 152; x++) if (hach(x >> 1, 4, 21) < 0.75) pt(b, x, 75, NEIGE[3]);
  rect(b, 0, 66, 7, 10, NOIR[1]); rect(b, 1, 68, 5, 6, "#e8402e"); rect(b, 2, 64, 3, 2, NOIR[3]); for (const x of [32, 124]) boite(b, x - 18, 102, 36, 4, NOIR, 0.5, 0.25); return b;
}

/* ── LES PETITES VIES ── */
const plaque = (lignes, pal) => { const b = image(Math.max(...lignes.map((l) => l.length)), lignes.length); lignes.forEach((l, y) => [...l].forEach((c, x) => { if (pal[c]) pt(b, x, y, hex(pal[c])); })); return b; };
const POULE = { w: "#f6f0e2", s: "#d6cbb4", r: "#d8382e", j: "#eab042", n: "#2a201c" };
/* ⚠️ 2026-12-24 — UNE FONCTION, PAS UNE CONSTANTE : à la descente, `trainJeu` vide les canevas de la scène, et `eclaire` peint sur place. Constante, la
   poule revenait vide au deuxième aller (`drawImage` lève, la locomotive n'était plus dessinée) et plus sombre à chaque voyage. */
const poule = () => [["......rr..", ".....rww..", "ww...wwnj.", "www..www..", "wwwwwwww..", ".wwwswww..", ".swwssww..", "..ssssw...", "...j.j....", "...j.j...."], ["..........", ".......rr.", "ww....rww.", "www..wwwnj", "wwwwwwww..", ".wwwswww..", ".swwssww..", "..ssssw...", "...j.j....", "...j.j...."]].map((l) => plaque(l, POULE));
export function vache(tete) { const b = image(44, 30), c = (x, y) => (grain(x + 5, y, 7, 6, 31) > 0.55 ? [126, 78, 50] : [240, 234, 222]); for (let y = 0; y < 14; y++) for (let x = 0; x < 28; x++) { const e = x < 2 || x > 25 ? 2 : 0; if (y >= e && y < 14 - e) { const k = c(x, y), v = y > 9 ? 0.82 : 1; pt(b, 4 + x, 7 + y, [k[0] * v, k[1] * v, k[2] * v]); } } for (const x of [6, 11, 25, 29]) { rect(b, x, 20, 3, 8, x % 2 ? "#d8d0c0" : "#c4baa8"); rect(b, x, 27, 3, 2, "#3a2c26"); } rect(b, 18, 20, 5, 3, "#e8a8a0"); trait(b, 4, 9, 2, 19, "#c4baa8"); rect(b, 1, 18, 2, 3, "#5a3a2a"); const hx = 31, hy = tete ? 2 : 14; if (tete) rect(b, 29, 6, 6, 7, "#efe8da"); else rect(b, 30, 10, 5, 8, "#efe8da"); rect(b, hx, hy, 9, 8, "#7e4e32"); rect(b, hx + 3, hy + 1, 3, 6, "#f0eade"); rect(b, hx + 6, hy + 5, 4, 4, "#e8a8a0"); rect(b, hx + 5, hy + 3, 1, 2, "#1c1412"); rect(b, hx - 2, hy + 1, 3, 2, "#6a3e28"); rect(b, hx + 1, hy - 2, 2, 2, "#e0d4b0"); return b; }
function biche(leve_) { const b = image(34, 40), c = R5("#6a3e22", "#8c5830", "#ad7544", "#cc9862"); for (let y = 0; y < 11; y++) for (let x = 0; x < 20; x++) { if ((y < 2 || y > 8) && (x < 2 || x > 17)) continue; pt(b, 3 + x, 17 + y, y > 8 ? [226, 206, 172] : hach(x >> 1, y >> 1, 32) > 0.84 ? [236, 214, 176] : ton(c, 0.76 - y / 18, x, y)); } for (const x of [5, 9, 18, 21]) rect(b, x, 27, 2, 12, c[x % 2 ? 1 : 0]); rect(b, 1, 17, 3, 5, "#f4ece0"); if (leve_) { trait(b, 20, 19, 24, 8, c[2], 4); rect(b, 22, 4, 7, 6, c[2]); rect(b, 28, 7, 4, 3, c[1]); rect(b, 25, 5, 2, 2, "#1c1210"); rect(b, 20, 0, 2, 5, c[1]); rect(b, 24, 0, 2, 5, c[1]); } else { trait(b, 21, 21, 27, 31, c[2], 4); rect(b, 25, 31, 6, 5, c[2]); rect(b, 29, 35, 4, 3, c[1]); rect(b, 27, 32, 1, 1, "#1c1210"); rect(b, 23, 29, 3, 2, c[1]); } return b; }
export function ballon() { const b = image(46, 66), C = [hex("#d8483c"), hex("#f4e6c4"), hex("#e8a83c"), hex("#f4e6c4")]; for (let y = 0; y < 46; y++) { const w = y < 30 ? Math.sqrt(1 - ((y - 21) / 22) ** 2) * 22 : 19.8 - (y - 30) * 0.92; for (let x = -w; x <= w; x++) { const q = C[((Math.round(Math.asin(borne(x / w, -1, 1)) * 3.2) % 4) + 4) % 4], v = 1.04 - (x / w) * 0.20 - y / 180; pt(b, 23 + x, y, [q[0] * v, q[1] * v, q[2] * v]); } } trait(b, 18, 46, 20, 56, "#5a4a3a"); trait(b, 28, 46, 26, 56, "#5a4a3a"); boite(b, 19, 56, 9, 8, BOIS, 0.8, 0.5); rect(b, 18, 55, 11, 2, BOIS[4]); return b; }
export function ailes(n) { return Array.from({ length: n }, (_, k) => { const b = image(65, 65), a0 = k / n * Math.PI / 2; for (let q = 0; q < 4; q++) { const a = a0 + q * Math.PI / 2, c = Math.cos(a), s = Math.sin(a); for (let r = 6; r < 31; r++) for (let e = 0; e < 7; e++) { const x = 32 + c * r - s * e, y = 32 + s * r + c * e; pt(b, x, y, e === 0 ? BOIS[1] : r % 5 === 0 || e === 6 ? BOIS[2] : [238, 230, 208]); } trait(b, 32, 32, 32 + c * 31, 32 + s * 31, BOIS[0]); } disque(b, 32, 32, 2, BOIS[0]); return b; }); }
/* La fumée : huit tailles, deux matières (0 le charbon, 1 la vapeur). Des bouffées pleines, qui s'effacent par `globalAlpha`. */
function bouffee(r, vapeur, L) { const S = Math.ceil(r * 2.6) + 2, b = image(S, S), c = S / 2, bl = [[0, 0, r * 0.74]]; for (let i = 0; i < 7; i++) { const a = i / 7 * 6.283 + r, d = r * 0.62; bl.push([Math.cos(a) * d, Math.sin(a) * d * 0.9, r * (0.40 + 0.22 * hach(i, r * 9 | 0, 41))]); }
  const cl = vapeur ? [252, 253, 255] : [206, 204, 206], om = vapeur ? [186, 196, 212] : [104, 102, 112], nuit = L.nuit * 0.62; for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { let m = -1; for (const [X, Y, R] of bl) { const u = x - c - X, v = y - c - Y, d = Math.hypot(u, v) / R; if (d < 1) m = Math.max(m, 0.62 - (u * 0.36 + v * 0.74) / R * 0.5 - (Y + v) / r * 0.16); } if (m < 0) continue; const k = borne(Math.round(m * 5) / 5), q = mele(om, cl, k), w = mele(q, L.or > 0.2 ? mele(q, [255, 196, 140], 0.5) : q, L.or); pt(b, x, y, mele([w[0] * (0.35 + 0.65 * L.c[0]), w[1] * (0.35 + 0.65 * L.c[1]), w[2] * (0.35 + 0.65 * L.c[2])], [38, 46, 78], nuit)); } return b; }
/* Une lueur douce (le fanal, les vitres sur le ballast) : une image à demi transparente. */
function lueur(w, h, fn, c) { const b = image(w, h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const a = fn(x / w, y / h); if (a > 0.004) { const i = (y * w + x) * 4; b.d[i] = c[0]; b.d[i + 1] = c[1]; b.d[i + 2] = c[2]; b.d[i + 3] = Math.round(borne(a) * 255); } } return b; }
const ombre = (b) => { const r = image(b.w, b.h); for (let i = 0; i < b.d.length; i += 4) if (b.d[i + 3]) { r.d[i] = 10; r.d[i + 1] = 22; r.d[i + 2] = 40; r.d[i + 3] = 255; } return r; };

export function* cuireTrain(amb, L, sens) {
  const neige = (amb.sol || 0) > 0.3, m = (b) => (sens > 0 ? b : miroir(b)), T = { sens }, eclaire = function* (b, k = 1) { yield* finir(b, k === 1 ? L : { ...L, c: mele(L.c, [1.04, 0.92, 0.74], k) }, 0); return b; };
  T.loco = m(yield* eclaire(loco())); yield; T.tender = m(yield* eclaire(tender(neige))); yield; T.voiture = m(yield* eclaire(voiture(neige))); yield;
  // le salon a sa lumière à lui : chaude dès que le jour baisse
  T.fond = m(yield* eclaire(voitureFond(), 0.0001 + 0.9 * borne(L.nuit * 1.3 + L.couvert * 0.3))); yield;
  { const w = wagon(amb.saison, sens > 0, neige), p = w.poule; const b = yield* eclaire(w); T.wagon = m(b); T.poule = { x: sens > 0 ? p[0] : 156 - p[0] - 10, y: p[1] - 10, b: [] }; for (const q of poule()) T.poule.b.push(m(yield* eclaire(q))); } yield;
  T.motrice = roue(RM, 16, 10, ROUGE); T.petite = roue(9, 8, 5, NOIR.map((c) => mele(c, [130, 136, 150], 0.18))); T.bogie = roue(10, 8, 6, NOIR.map((c) => mele(c, [130, 136, 150], 0.18))); for (const k of ["motrice", "petite", "bogie"]) for (const b of T[k]) yield* eclaire(b);
  T.ombres = { loco: ombre(T.loco), tender: ombre(T.tender), voiture: ombre(T.voiture), wagon: ombre(T.wagon) }; for (let y = BAIE.y; y < BAIE.y + BAIE.h; y++) for (let x = 40; x < 264; x++) pt(T.ombres.voiture, x, y, [10, 22, 40]); yield;
  if (L.nuit > 0.15 || L.couvert > 0.55) { const k = Math.max(L.nuit, L.couvert * 0.45); T.fanal = m(lueur(250, 120, (u, v) => 0.40 * k * Math.pow(1 - u, 1.5) * borne(1 - Math.abs(v - 0.30 - u * 0.16) / (0.05 + u * 0.44)), [255, 232, 170])); T.sol = lueur(260, 34, (u, v) => 0.34 * k * (1 - v) * borne(Math.min(u, 1 - u) * 5), [255, 196, 110]); T.halo = lueur(BAIE.w + 60, 90, (u, v) => 0.20 * k * Math.pow(borne(1 - Math.hypot(u - 0.5, v - 0.5) * 2), 1.4), [255, 200, 120]); T.foyer = lueur(70, 50, (u, v) => 0.6 * k * Math.pow(borne(1 - Math.hypot(u - 0.5, v - 0.5) * 2), 1.6), [255, 130, 50]); T.lanterne = lueur(26, 26, (u, v) => 0.75 * k * Math.pow(borne(1 - Math.hypot(u - 0.5, v - 0.5) * 2), 1.7), [255, 60, 40]); } yield;
  T.reflet = lueur(BAIE.w, BAIE.h, (u, v) => { const q = u * 3 + v * 0.9; return (q > 0.62 && q < 0.92) || (q > 1.02 && q < 1.10) || (q > 2.4 && q < 2.62) ? 0.16 * (1 - L.nuit * 0.6) : 0; }, [255, 255, 255]); yield;
  T.fumee = [0, 1].map((k) => [5, 7, 9, 12, 15, 18, 21, 24].map((r) => bouffee(r, k, L))); yield;
  T.vache = [vache(0), vache(1)]; T.biche = [biche(0), biche(1)]; T.ballon = ballon(); T.ailes = ailes(8); for (const b of [...T.vache, ...T.biche, ...T.ailes]) yield* finir(b, L, 0.10); yield* finir(T.ballon, L, 0.18);
  return T;
}

/* ── LA CAMÉRA ── le décalage de la voiture par rapport au milieu de l'image (vers la queue du train) : la locomotive au départ, puis vous, tout le
   convoi sur le viaduc, et vous de nouveau à l'arrivée. */
export function regard(t, VW, sens) {
  const nez = Math.max(0, NEZ + 14 - VW / 2), vous = VW > 620 ? Math.min(nez, 34) : 0, s = lieu(t, sens);
  let o = nez + (vous - nez) * liss(borne((t - 1.7) / 2.6)); if (VW > 620) o += (nez - o) * force("fleuve", s, 420) * liss(borne((t - 3.4) / 1.4)); return o;
}
/* Les cahots : un petit saut à chaque joint de rail ; chaque véhicule a le sien, décalé. */
const cahot = (d, dec, v) => { const u = ((d + dec) % 156 + 156) % 156; return v > 0.15 && u < 9 ? -1 : 0; };

/* ── UNE IMAGE DU VOYAGE ──
   `g` : le contexte, à l'échelle d'une unité = un pixel ; `S` : tout ce qui est cuit, en canevas ; `e` : { t, d, v, a, s, sens, now, fumee, gens(x, y, penche, k), texte(ville, x, y) } */
export function scene(g, S, e) {
  const { v: V, L, amb, plans, T } = S, VW = V.w, VH = V.h, sens = e.sens, off = regard(e.t, VW, sens), cam = e.s + off * sens, haut = leve(cam), M = Math.round(VW / 2), R = Math.round;
  const im = (b, x, y) => g.drawImage(b, R(x), R(y)), al = (k, fn) => { if (k <= 0.004) return; g.globalAlpha = Math.min(1, k); fn(); g.globalAlpha = 1; };
  const yp = (p) => V.yr - R(haut * (0.35 + 0.65 * Math.min(1, p))), xp = (p, X) => R(M - cam * p) + R(X), Y = yp(1);
  im(S.ciel, 0, 0);
  for (const [x, y, q, k] of S.etoiles) al(k * (0.55 + 0.45 * Math.sin(e.now / 700 + q * 40)), () => { g.fillStyle = q > 0.8 ? "#fff4d8" : "#dfe8ff"; g.fillRect(x, y, q > 0.93 ? 2 : 1, q > 0.93 ? 2 : 1); });
  if (L.nuit > 0.6 && L.couvert < 0.4 && S.filante) { const u = (e.t - S.filante[0]) / 0.75; if (u > 0 && u < 1) for (let i = 0; i < 16; i++) al((1 - i / 16) * (u < 0.8 ? 0.9 : (1 - u) * 4.5), () => { g.fillStyle = "#fffbe8"; g.fillRect(R(S.filante[1] * VW + (u * 150 - i * 3)), R(24 + u * 62 - i * 1.2), i < 3 ? 2 : 1, 1); }); }
  for (const n of S.nuages) { const w = VW + n.b.width, x = ((n.x * w - cam * n.p + e.t * 3) % w + w) % w - n.b.width; im(n.b, x, n.y * (V.yr - 150)); }
  if (S.ballon) im(T.ballon, M + S.ballon.x * VW * 0.5 - (cam - LONG / 2) * 0.055, S.ballon.y + Math.sin(e.now / 1300) * 4);
  for (const k of ["monts", "collines", "village", "pres", "voie"]) {
    const c = plans[k]; if (k === "voie" && S.fumeeLoin) S.fumeeLoin(); im(c.b, xp(c.p, c.x0), yp(c.p) - c.haut);
    if (k === "village") { const q = Math.floor(e.now / 90) % 8; im(T.ailes[q], xp(c.p, S.moulin.x) - 32, yp(c.p) + S.moulin.y - 32); }
    if (k === "pres" && S.vaches) for (const [s, dy, dec] of S.vaches) { const x = xp(c.p, s * c.p); if (x > -50 && x < VW + 20) im(T.vache[Math.abs(x - M) < 170 + dec ? 1 : 0], x, yp(c.p) - 62 + dy); }
    if (k === "voie") { if (S.biche) { const x = xp(1, S.biche); if (x > -40 && x < VW + 10) im(T.biche[Math.abs(x - M) < 230 ? 1 : 0], x, Y - 48); }
      for (const [s, ville, y] of S.panneaux) { const x = xp(1, s); if (x > -90 && x < VW + 90) e.texte(ville, x, Y + y); }
      for (const o of S.oiseaux) { const nez = e.s + NEZ * sens, part = (nez - o.s) * sens + 90, x0 = xp(1, o.s), u = part > 0 ? part / 340 : 0; if (u > 1.6 || x0 < -300 || x0 > VW + 300) continue; g.fillStyle = S.encre; if (!part || part < 0) { g.fillRect(x0, Y + o.y - 3, 3, 3); g.fillRect(x0 + (o.k > 0.5 ? 2 : -1), Y + o.y - 4, 2, 2); } else { const w = o.k - 0.5, x = R(x0 + sens * u * 170 * (0.5 + o.k) + w * 40 * u), y = R(Y + o.y - u * (110 + 70 * o.k) + Math.sin(u * 9 + o.k * 7) * 5), f = Math.sin(e.now / 45 + o.k * 9) > 0; g.fillRect(x, y, 3, 2); g.fillRect(x - 3, y + (f ? -2 : 1), 3, 1); g.fillRect(x + 3, y + (f ? -2 : 1), 3, 1); g.fillRect(x - 1, y + (f ? -1 : 0), 5, 1); } } }
  }
  // l'eau qui bouge sous le viaduc : des éclats qui s'allument et s'éteignent
  if (haut > 1) for (let i = 0; i < 46; i++) { const X = S.fleuve[0] + hach(i, 1, 51) * (S.fleuve[1] - S.fleuve[0]), y = Y + 68 + hach(i, 2, 51) * 74, x = xp(1, X), k = Math.sin(e.now / 260 + i * 2.4); if (k > 0.2 && x > -10 && x < VW + 10 && y < VH) al(k * 0.6, () => { g.fillStyle = S.eclat; g.fillRect(x, R(y), 3 + (i % 5), 1); }); }

  /* LE CONVOI */
  const X0 = M - R(off) * sens, y0 = Y - H + 2, bord = (c) => (sens > 0 ? X0 + c.x : X0 - c.x - c.w), tire = R(borne(e.a * 1.6, -1, 1) * 2) * sens, tr = e.d;
  const pos = { loco: [bord(CONVOI.loco) + tire * 2, y0 + cahot(tr, 0, e.v)], tender: [bord(CONVOI.tender) + tire, y0 + cahot(tr, 40, e.v)], voiture: [bord(CONVOI.voiture), y0 + cahot(tr, 86, e.v)], wagon: [bord(CONVOI.wagon) - tire, y0 + cahot(tr, 126, e.v)] };
  // la vapeur derrière le train, l'ombre du convoi, les attelages
  g.fillStyle = "rgba(14,18,24,0.34)"; for (const k of ["loco", "tender", "voiture", "wagon"]) g.fillRect(pos[k][0] + 6, Y - 2, CONVOI[k].w - 12, 4);
  g.fillStyle = S.fer; for (const x of [156, -155]) g.fillRect(sens > 0 ? X0 + x - 6 : X0 - x - 6, Y - 32, 12, 4); 
  const rouler = (img, x, y, r, a) => im(img[((Math.floor(a / (Math.PI * 2) * img.length) % img.length) + img.length) % img.length], x - r - 1, y - r - 1), dansV = (k, x) => pos[k][0] + (sens > 0 ? x : CONVOI[k].w - x), ang = (r) => tr / r * sens;
  im(T.fond, pos.voiture[0], pos.voiture[1]); if (T.halo) im(T.halo, dansV("voiture", 152) - (BAIE.w + 60) / 2, pos.voiture[1] + BAIE.y - 26);
  e.gens(dansV("voiture", 0), pos.voiture[1], -borne(e.a * 1.4, -1, 1) * 2 * sens, sens);
  im(T.voiture, pos.voiture[0], pos.voiture[1]); im(T.reflet, dansV("voiture", 152) - BAIE.w / 2, pos.voiture[1] + BAIE.y);
  im(T.wagon, pos.wagon[0], pos.wagon[1]); im(T.poule.b[Math.sin(e.now / 410) + Math.sin(e.now / 173) > 0.9 ? 1 : 0], pos.wagon[0] + T.poule.x, pos.wagon[1] + T.poule.y);
  im(T.tender, pos.tender[0], pos.tender[1]); im(T.loco, pos.loco[0], pos.loco[1]);
  for (const [k, xs, img, r] of [["voiture", [30, 62, 240, 272], T.bogie, 10], ["wagon", [20, 44, 112, 136], T.petite, 9], ["tender", [12, 32, 64, 84], T.petite, 9], ["loco", [26, 172], T.petite, 9]]) for (const x of xs) rouler(img, dansV(k, x), Y - r, r, ang(r) + x);
  { const a = ang(RM), c = R(Math.cos(a) * MANIV), q = R(Math.sin(a) * MANIV), yc = Y - RM; for (const x of MOTRICES) rouler(T.motrice, dansV("loco", x), yc, RM, a);
    const xa = dansV("loco", MOTRICES[0]) + c, xb = dansV("loco", MOTRICES[2]) + c, g0 = Math.min(xa, xb), l = Math.abs(xb - xa), xm = dansV("loco", MOTRICES[1]) + c, xc = dansV("loco", 152) + c; g.fillStyle = S.acier[0]; g.fillRect(g0 - 2, yc + q, l + 5, 3); g.fillStyle = S.acier[1]; g.fillRect(g0 - 2, yc + q, l + 5, 1);
    const n = 12, yx = Y - 27; for (let i = 0; i <= n; i++) { g.fillStyle = S.acier[i % 2 ? 0 : 1]; g.fillRect(R(xm + (xc - xm) * i / n) - 2, R(yc + q + (yx - yc - q) * i / n), 5, 3); } g.fillStyle = S.acier[1]; g.fillRect(Math.min(xc, dansV("loco", 162)), yx, Math.abs(dansV("loco", 162) - xc), 2); g.fillStyle = S.fer; for (const x of [xa, xm, xb]) g.fillRect(x - 1, yc + q, 3, 3); }
  // l'ombre du bois glisse sur le train
  { const o = (x) => force("bois", cam + (x - M), 160) * 0.30 * (1 - L.nuit * 0.7), t = grain(cam, 1, 34, 3, 52) * 0.16; for (const k of ["wagon", "voiture", "tender", "loco"]) al(o(pos[k][0] + CONVOI[k].w / 2) * (0.75 + t), () => im(T.ombres[k], pos[k][0], pos[k][1])); }
  if (T.sol) { im(T.sol, dansV("voiture", 152) - 130, Y - 2); im(T.lanterne, dansV("wagon", 3) - 13, pos.wagon[1] + 58); im(T.fanal, sens > 0 ? dansV("loco", 196) : dansV("loco", 196) - 250, pos.loco[1] - 3); al(0.7 + 0.3 * Math.sin(e.now / 70) * Math.sin(e.now / 113), () => im(T.foyer, dansV("loco", 30) - 35, pos.loco[1] + 68)); }
  // la fumée
  for (const f of e.fumee) { const k = f.t / f.vie; if (k >= 1) continue; const img = T.fumee[f.k][Math.min(7, Math.floor(f.r + k * f.g))], x = R(M + (f.x - cam)); if (x < -60 || x > VW + 60) continue; al(f.a * (k < 0.08 ? k / 0.08 : Math.pow(1 - k, 0.8)), () => im(img, x - img.width / 2, Y + f.y - img.height / 2)); }

  /* CE QUI PASSE TOUT PRÈS */
  { const c = plans.devant; im(c.b, xp(c.p, c.x0), VH - c.h + R(haut * 0.55)); for (const t of S.troncs) { const x = xp(t.p, t.s * t.p); if (x > -60 && x < VW + 20) im(t.b, x, 0); } }
  temps(g, S, e, cam);
}
/* La pluie et la neige : portées par le vent ET par la vitesse du train. */
function temps(g, S, e, cam) {
  const { amb, v: { w: VW, h: VH } } = S, f = e.v * e.sens; if (amb.pluie > 0.03) { const n = Math.round(150 * amb.pluie * VW / 756); g.fillStyle = S.goutte; g.globalAlpha = 0.5; for (let i = 0; i < n; i++) { const vy = 520 + hach(i, 1, 61) * 240, y = (hach(i, 2, 61) * VH + e.t * vy) % (VH + 20) - 10, pente = (amb.vent || 0) * 0.3 + f * 0.55, x = ((hach(i, 3, 61) * VW - cam * (0.8 + hach(i, 4, 61) * 0.5) - e.t * vy * pente * 0.2) % VW + VW) % VW; for (let k = 0; k < 4; k++) g.fillRect(Math.round(x - k * pente * 4), Math.round(y + k * 4), 1, 4); } g.globalAlpha = 1; }
  if (amb.neige > 0.03) { const n = Math.round(190 * Math.min(1, amb.neige * 1.3) * VW / 756); g.fillStyle = S.flocon; for (let i = 0; i < n; i++) { const p = 0.4 + hach(i, 5, 62) * 1.2, vy = 34 + p * 46, y = (hach(i, 2, 62) * VH + e.t * vy) % (VH + 6) - 3, x = ((hach(i, 3, 62) * VW - cam * p * 0.75 - e.t * (amb.vent || 0) * 60 + Math.sin(e.t * 1.6 + i) * 7) % VW + VW) % VW, r = p > 1.25 ? 3 : p > 0.8 ? 2 : 1; g.globalAlpha = 0.55 + 0.4 * hach(i, 6, 62); g.fillRect(Math.round(x), Math.round(y), r + (Math.abs(f) > 0.6 && p > 0.9 ? 1 : 0), r); } g.globalAlpha = 1; }
}

/* La fumée se fabrique à la DISTANCE (le souffle suit les roues), pas à l'image : même panache à 30 et à 120 images par seconde. */
export function souffler(F, avant, e) {
  const { sens } = e, ch = 256 + 164, tir = (k, x, y, r, gr, a, vie) => F.push({ k, x, y, r, g: gr, a, vie, t: 0, vx: 0, vy: 0 }), PAS = 26, n0 = Math.floor(avant.d / PAS), n1 = Math.floor(e.d / PAS);
  for (let i = n0; i < n1 && i < n0 + 4; i++) { const f = e.a >= 0 ? 1 : 0.45, s = e.s - (e.d - (i + 1) * PAS) * sens; tir(0, s + ch * sens, -124, 0.3 + 0.9 * f + hach(i, 4, 71) * 0.8, 6.2, 0.86 * (0.5 + 0.5 * f), 1.3 + hach(i, 1, 71) * 1.1); const q = F[F.length - 1]; q.vx = -sens * (6 + hach(i, 2, 71) * 22); q.vy = -26 - 22 * f - hach(i, 3, 71) * 20; }
  const q0 = Math.floor(avant.t / 0.09), q1 = Math.floor(e.t / 0.09); if (q1 > q0 && ((e.t > 0.35 && e.t < TRAIN.QUAI + 1.5) || e.t > DUREE - 1.9) && e.t < DUREE + 1) { tir(1, e.s + (256 + 172) * sens, -16, 0.4, 5.2, 0.75, 1.0 + hach(q1, 1, 72) * 0.5); const q = F[F.length - 1]; q.vx = sens * (30 - 100 * hach(q1, 2, 72)); q.vy = -8 - hach(q1, 3, 72) * 12; }
  if (avant.t < 0.28 && e.t >= 0.28) for (let i = 0; i < 5; i++) { tir(1, e.s + (256 + 71) * sens, -108 - i * 3, 0, 3, 0.95, 0.55 + i * 0.06); const q = F[F.length - 1]; q.vy = -46 - i * 9; q.vx = -sens * 8; }
}
export function porter(F, dt) { for (const f of F) { f.t += dt; f.x += f.vx * dt; f.y += f.vy * dt; f.vy *= Math.exp(-dt * 0.9); f.vx *= Math.exp(-dt * 0.5); } let j = 0; for (const f of F) if (f.t < f.vie) F[j++] = f; F.length = j; }

/* Tout mettre en place une fois peint : `cv` change une image en canevas. */
export function assembler(P, T, cv, graine = 1) {
  const L = P.L, q = (c) => `rgb(${c.map((v) => Math.round(borne(v, 0, 255))).join(",")})`, lu = (c) => q([c[0] * L.c[0], c[1] * L.c[1], c[2] * L.c[2]]), clair = L.nuit < 0.35 && L.couvert < 0.45 && P.amb.neige < 0.1 && P.amb.pluie < 0.1, plans = {}; for (const k in P.plans) plans[k] = { ...P.plans[k], b: cv(P.plans[k].b) };
  const C = { sens: T.sens }; for (const k in T) if (k !== "sens" && T[k]) C[k] = k === "poule" ? { ...T.poule, b: T.poule.b.map(cv) } : k === "ombres" ? Object.fromEntries(Object.entries(T.ombres).map(([a, b]) => [a, cv(b)])) : k === "fumee" ? T.fumee.map((l) => l.map(cv)) : Array.isArray(T[k]) ? T[k].map(cv) : cv(T[k]);
  const oiseaux = []; for (const [i, s] of [[2, 236 * 2 - 560], [4, 236 * 4 - 560], [8, 236 * 8 - 560], [11, 236 * 11 - 560]]) if (clair || (L.nuit < 0.35 && i % 4 === 0)) for (let k = 0; k < 6; k++) { const u = 0.22 + 0.56 * hach(i, k, 81 + graine); oiseaux.push({ s: s + Math.round(u * 236) - 8, y: Math.round(-148 + 68 * u * (1 - u)) - 1, k: hach(k, i, 82 + graine) }); }
  return { v: P.v, L, amb: P.amb, ciel: cv(P.ciel), etoiles: P.etoiles, nuages: P.nuages.map((n) => ({ ...n, b: cv(n.b) })), troncs: P.troncs.map((t) => ({ ...t, b: cv(t.b) })), plans, T: C, moulin: P.moulin, panneaux: P.panneaux.map((p) => [p.s, p.ville, p.y]), oiseaux, fleuve: [770, 1280],
    vaches: P.amb.saison !== "winter" && L.nuit < 0.5 && P.amb.pluie < 0.5 ? [[196, 8, 0], [262, 22, 40], [330, 12, -40], [706, 14, 10], [1420, 20, 0]] : null, biche: L.nuit > 0.05 || P.amb.saison !== "summer" || graine % 2 ? 1462 : 0, ballon: clair && P.amb.saison !== "winter" ? { x: 0.42 - 0.9 * hach(graine, 1, 83), y: 40 + 40 * hach(graine, 2, 83) } : null, filante: [5.4 + 2.4 * hach(graine, 3, 83), 0.2 + 0.4 * hach(graine, 4, 83)],
    encre: lu([40, 38, 46]), fer: lu([34, 36, 44]), acier: [lu([126, 134, 148]), lu([206, 214, 224])], eclat: q(mele(L.bas, [255, 255, 255], 0.55)), goutte: q(mele(L.bas, [225, 236, 250], 0.6)), flocon: q(mele([255, 255, 255], L.bas, 0.25 + 0.35 * L.nuit)) };
}
