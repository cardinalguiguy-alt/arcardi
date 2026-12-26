/* =============================================================================
   concertArt.js — LES MUSICIENS, LEURS INSTRUMENTS, LEURS GESTES (2026-12-26). Fiche : docs/chantiers/concert.md ; quand et quoi : `concert.js`.
   -----------------------------------------------------------------------------
   Au trait des habitants : la même grille de 32 × 48, tête de 16 × 18, aplats, un côté clair et un côté sombre, pas de contour. L'habit de 1725 : justaucorps à basques et grands parements, veste claire, jabot, culotte, bas blancs, souliers à
   boucle, perruque poudrée ; robe à la française, pièce d'estomac, manches à engageantes ; pour les chanteurs, soutane rouge et surplis blanc (ses réponses du 2026-12-26).
   LE CORPS EST FIXE, LES BRAS SONT CALCULÉS : on donne la place des mains, le coude se déduit. Ce que font les mains vient de la partition (`gesteDe`).
   REPÈRE : la grille (x de 0 à 31, y de 0 à 47, les pieds en 48) ; un point de grille = un demi-pixel d'art. `R` pose un rectangle, en miroir quand on regarde l'ouest. ⚠️ Ni `translate`, ni `scale` : les bancs ne les connaissent pas (docs/PIEGES.md).
   ⚠️ AUCUNE RÈGLE ICI, aucun message.
   ========================================================================== */
const T = 16, clamp = (v, a, b) => (v < a ? a : v > b ? b : v), mel = (a, b, k) => a + (b - a) * k, melP = (p, q, k) => [mel(p[0], q[0], k), mel(p[1], q[1], k)];
const ton = (h, f) => "#" + [1, 3, 5].map((i) => Math.round(clamp(parseInt(h.slice(i, i + 2), 16) * f, 0, 255)).toString(16).padStart(2, "0")).join("");
const PEAUX = ["#f0c8a0", "#e9bb91", "#c98f62", "#f3d2b2", "#8d5a3a"], POUDRE = ["#ece6da", "#d3ccc0", "#e7dcc2"], BLANC = "#f6f1e6", GRIS = "#d5cdbd", OEIL = "#33241c", BOUCHE = "#7c2f2c", OR = "#e2b04a", FER = "#c9ced6";
/* c : l'étoffe ; v : la veste, ou la pièce d'estomac ; b : la culotte ; p, t : la peau, les cheveux */
const homme = (c, v, b, p, t) => ({ g: "m", c, v, b, p: PEAUX[p], t: t || POUDRE[0] }), femme = (c, v, p, t) => ({ g: "f", c, v, p: PEAUX[p], t: t || POUDRE[0] }), robe = (p, t, long, joues) => ({ g: "r", c: "#b3262e", p: PEAUX[p], t, long, joues });
export const HABITS = {
  bleu: femme("#3f62a8", "#e9dcc0", 0, POUDRE[0]), rose: femme("#c9707c", "#f1e6cf", 3, POUDRE[2]), vert: homme("#3d6b4c", "#e6d3a4", "#2c4a38", 1, POUDRE[1]), pourpre: homme("#7b2f45", "#e8d7ae", "#4d1e2e", 0, POUDRE[0]), gris: homme("#7d8794", "#c9556a", "#4c5460", 2, POUDRE[0]), marine: homme("#2f4668", "#dcc69a", "#1f2f49", 1, POUDRE[2]), ocre: homme("#a8702f", "#efe2c4", "#5e3d1c", 3, POUDRE[2]),
  aurelien: homme("#34323d", "#8a8792", "#26242d", 0, "#b9b7bd"),
  choeur0: robe(0, "#8a4f22", false, true), choeur1: robe(2, "#2c1c14", true, true), choeur2: robe(3, "#d9b04e", false, true), choeur3: robe(1, "#5a3418", true, true), choeur4: robe(4, "#1f1713", false, false), choeur5: robe(3, "#c4562a", true, true), choeur6: robe(0, "#3a2a20", false, true), choeur7: robe(2, "#a4713a", true, false),
};
/* La plume : `X`, `Y` les pieds en pixels d'art, `m` : en miroir. Rend R(x, y, l, h, couleur) sur la grille. */
const plume = (ctx, X, Y, m) => (x, y, l, h, c) => { ctx.fillStyle = c; ctx.fillRect(m ? X - (x + l - 16) / 2 : X + (x - 16) / 2, Y + (y - 48) / 2, l / 2, h / 2); };
const r0 = Math.round;
/* Un trait de la grille, `e` d'épaisseur. */
function trait(R, a, b, e, c) { const n = Math.max(1, r0(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])))), d = (e - 1) / 2; for (let i = 0; i <= n; i++) R(r0(mel(a[0], b[0], i / n) - d), r0(mel(a[1], b[1], i / n) - d), e, e, c); }
/* Un bras : l'épaule, la main ; le coude tombe où il peut (`s` : de quel côté). Manche, parement, dentelle, main. */
function bras(R, S, M, H, s, l = 8.6) {
  const dx = M[0] - S[0], dy = M[1] - S[1], d = Math.max(0.01, Math.hypot(dx, dy)), k = Math.min(1, (l * 2 - 0.2) / d), m = [S[0] + dx * k, S[1] + dy * k], q = Math.min(d, l * 2 - 0.2), a = Math.sqrt(Math.max(0, l * l - q * q / 4)), C = [(S[0] + m[0]) / 2 - dy / d * a * s, (S[1] + m[1]) / 2 + dx / d * a * s], surplis = H.g === "r", c = surplis ? BLANC : H.c, o = surplis ? GRIS : ton(H.c, 0.74);
  trait(R, S, C, 5, c); if (H.g === "f") { trait(R, C, m, 3, H.p); trait(R, melP(C, m, -0.05), melP(C, m, 0.34), 5, BLANC); trait(R, melP(C, m, 0.34), melP(C, m, 0.36), 5, GRIS); }      // une robe s'arrête au coude, trois rangs de dentelle
  else { trait(R, C, m, surplis ? 5 : 4, c); if (surplis) trait(R, melP(C, m, 0.72), melP(C, m, 0.80), 5, GRIS); else { trait(R, melP(C, m, 0.58), melP(C, m, 0.78), 5, H.g === "m" ? ton(H.v, 0.96) : c); trait(R, melP(C, m, 0.84), melP(C, m, 0.90), 4, BLANC); } }
  trait(R, melP(S, C, 0.1), melP(S, C, 0.1), 5, ton(c, surplis ? 1 : 1.14)); R(r0(C[0] - 2), r0(C[1] + 2), 4, 1, o); trait(R, m, m, 3, H.p); return m;
}

/* ── LA TÊTE ── `v` : 0 de face, 1 de dos, 2 de profil (vers la droite) ; `o` : { x, y } son décalage, `bouche` de 0 à 1, `clin` */
function tete(R0, v, H, o) {
  const R = (x, y, l, h, c) => R0(x + (o.x || 0), y + (o.y || 0), l, h, c), t = H.t, cl = ton(t, 1.12), so = ton(t, 0.80), ns = ton(t, 0.62), p = H.p, om = ton(p, 0.84), b = o.bouche || 0, enfant = H.g === "r";
  if (v === 1) { R(8, 6, 16, 14, p); R(8, 18, 16, 2, om); R(8, 2, 16, 15, t); R(6, 4, 2, 11, t); R(24, 4, 2, 11, so); R(10, 1, 12, 1, t); R(9, 3, 7, 6, cl); R(21, 4, 3, 13, so); if (enfant) { if (H.long) { R(7, 14, 18, 8, t); R(21, 14, 4, 8, so); } return; }
    if (H.g === "f") { R(9, -1, 14, 4, t); R(10, -1, 7, 3, cl); R(8, 3, 16, 3, BLANC); R(8, 5, 16, 1, GRIS); R(22, 15, 3, 7, so); } else { for (const x of [6, 23]) { R(x, 8, 4, 4, x < 16 ? cl : t); R(x, 12, 4, 4, x < 16 ? t : so); } R(14, 16, 4, 11, t); R(16, 16, 2, 11, so); R(12, 17, 8, 3, "#1d1a20"); R(11, 16, 3, 4, "#2b2730"); R(18, 16, 3, 4, "#2b2730"); } return; }
  if (v === 0) {
    R(8, 5, 16, 15, p); R(8, 18, 16, 2, om); R(8, 2, 16, 4, t); R(6, 4, 3, 5, t); R(23, 4, 3, 5, so); R(10, 1, 12, 1, t); R(9, 2, 7, 3, cl); R(20, 3, 4, 3, so);
    if (H.g === "f") { R(9, -1, 14, 4, t); R(10, -1, 7, 2, cl); R(19, 0, 4, 3, so); R(8, 3, 16, 2, BLANC); R(9, 5, 2, 1, GRIS); R(13, 5, 2, 1, GRIS); R(17, 5, 2, 1, GRIS); R(21, 5, 2, 1, GRIS); R(7, 8, 2, 7, t); R(23, 8, 2, 7, so); R(23, 15, 2, 7, t); R(11, 20, 10, 1, "#2a2430"); }
    else if (!enfant) { for (const x of [5, 23]) { R(x, 7, 4, 4, x < 16 ? cl : t); R(x, 11, 4, 4, x < 16 ? t : so); R(x, 10, 4, 1, ns); R(x, 14, 4, 1, ns); } }
    else if (H.long) { R(6, 8, 3, 13, t); R(23, 8, 3, 13, so); } else { R(6, 8, 2, 3, t); R(24, 8, 2, 3, so); R(9, 6, 5, 1, t); R(17, 6, 4, 1, t); }
    if (o.clin) { R(12, 12, 2, 1, ns); R(18, 12, 2, 1, ns); } else { R(12, 11, 2, 3, OEIL); R(18, 11, 2, 3, OEIL); } if (H.joues || H.g === "f") { R(9, 14, 2, 2, "#e79c8c"); R(21, 14, 2, 2, "#e79c8c"); }
    if (b > 0.12) { const h = 1 + r0(b * 3), l = b > 0.6 ? 4 : 5; R(16 - Math.ceil(l / 2), 16, l, h, BOUCHE); R(16 - Math.ceil(l / 2) + 1, 16, l - 2, 1, "#f2dfd2"); } else { R(14, 17, 4, 1, ton(p, 0.70)); }
    return;
  }
  R(9, 5, 14, 15, p); R(9, 18, 14, 2, om); R(23, 13, 1, 3, p); R(8, 2, 14, 4, t); R(7, 4, 6, 9, t); R(10, 1, 10, 1, t); R(10, 2, 8, 3, cl); R(20, 3, 3, 3, so); R(7, 9, 3, 4, so);
  if (H.g === "f") { R(7, -1, 13, 4, t); R(9, -1, 7, 2, cl); R(6, 3, 16, 2, BLANC); R(7, 5, 2, 1, GRIS); R(11, 5, 2, 1, GRIS); R(15, 5, 2, 1, GRIS); R(7, 12, 4, 8, t); R(8, 20, 3, 3, so); R(11, 20, 10, 1, "#2a2430"); }
  else if (!enfant) { R(8, 9, 5, 4, cl); R(8, 13, 5, 4, t); R(8, 12, 5, 1, so); R(8, 16, 5, 1, so); R(4, 15, 4, 8, t); R(4, 19, 4, 4, so); R(4, 14, 5, 3, "#1d1a20"); }
  else if (H.long) { R(7, 9, 6, 12, t); R(7, 17, 5, 4, so); } else { R(12, 6, 3, 4, t); }
  if (o.clin) R(19, 12, 2, 1, ns); else R(19, 11, 2, 3, OEIL); if (H.joues || H.g === "f") R(18, 14, 2, 2, "#e79c8c"); if (b > 0.12) { const h = 1 + r0(b * 3); R(20, 16, 3, h, BOUCHE); R(21, 16, 2, 1, "#f2dfd2"); } else R(20, 17, 3, 1, ton(p, 0.70));
}

/* ── LE CORPS, SANS LES BRAS ── `y` : de combien le buste descend (assis) ; `q` : le pas, de −1 à 1 */
function corps(R, v, H, o) {
  const y = o.y || 0, q = o.pas || 0, c = H.c, cl = ton(c, 1.16), so = ton(c, 0.74), assis = !!o.assis, prof = v === 2, u = v === 1;
  if (H.g === "r") {      // soutane rouge, surplis blanc, fraise ; un enfant : la même, plus courte (`o.y` : ce qu'il lui manque de haut)
    const b = r0(q * 1.4), h0 = 33 + y; for (let i = 0; h0 + i * 3 < 46; i++) R(8 - Math.min(2, i >> 1) + (i > 2 ? b : 0), h0 + i * 3, 16 + 2 * Math.min(2, i >> 1), 3, c); R(11 + b, 38, 1, 8, so); R(19 + b, 37, 2, 9, so); R(8 + b, 45, 16, 1, so); R(prof ? 12 + r0(q * 4) : 10, 46, 5, 2, "#241d22"); R(prof ? 15 - r0(q * 4) : 17, 46, 5, 2, "#241d22");
    R(prof ? 9 : 8, 20 + y, prof ? 14 : 16, 13, BLANC); R(7, 26 + y, 18, 8, BLANC); R(7, 33 + y, 18, 1, GRIS); for (const x of prof ? [11, 17, 21] : [10, 15, 20]) R(x, 25 + y, 1, 8, GRIS); R(prof ? 21 : 22, 21 + y, 2, 12, "#e6dfd0"); R(9, 19 + y, 14, 2, "#ffffff"); for (let x = 9; x < 23; x += 3) R(x, 20 + y, 1, 1, GRIS); return;
  }
  if (H.g === "f") {
    const b = r0(q * 1.2); if (assis) { R(5, 33, 22, 7, c); R(5, 33, 22, 1, cl); for (const [a, h, d] of [[4, 40, 24], [3, 43, 26]]) R(a, h, d, 4, c); R(22, 36, 4, 10, so); R(10, 41, 1, 6, so); if (!prof && !u) { R(13, 35, 6, 11, ton(H.v, 0.94)); } R(3, 46, 26, 1, ton(H.v, 0.9)); }
    else { for (const [a, h, d] of [[8, 31, 16], [6, 33, 20], [5, 36, 22], [4, 40, 24]]) R(a + (h > 35 ? b : 0), h, d, 46 - h, c); if (!prof && !u) { R(13, 32, 6, 14, H.v); R(12, 34, 1, 12, cl); R(19, 34, 1, 12, so); R(13, 39, 6, 1, ton(H.v, 0.82)); R(13, 43, 6, 1, ton(H.v, 0.82)); } else if (u) { R(12, 22, 1, 24, so); R(16, 22, 1, 24, so); R(20, 22, 1, 24, so); } else { R(8 + b, 34, 2, 12, so); R(20 + b, 35, 1, 11, cl); } R(24 + b, 38, 4, 8, so); R(5 + b, 37, 1, 8, cl); R(4 + b, 45, 24, 1, ton(H.v, 0.9)); R(12 + r0(q * 2), 46, 3, 2, "#5a3a30"); R(17 - r0(q * 2), 46, 3, 2, "#5a3a30"); }
    R(prof ? 10 : 9, 20 + y, prof ? 12 : 14, 12, c); R(prof ? 10 : 9, 20 + y, prof ? 12 : 14, 1, cl); R(prof ? 10 : 20, 21 + y, 2, 11, so); if (!u) { if (prof) { R(18, 20 + y, 4, 3, H.p); R(19, 23 + y, 3, 9, H.v); } else { R(12, 20 + y, 8, 2, H.p); R(13, 22 + y, 6, 10, H.v); for (const h of [23, 26, 29]) { R(14, h + y, 4, 1, ton(c, 1.25)); R(15, h + y, 2, 2, ton(c, 0.9)); } } } return;
  }
  /* un homme : les jambes, puis les basques, puis le buste */
  const b = H.b, bs = ton(b, 0.75), bas = "#eee8da", basS = "#cfc7b6", s = "#241d22";
  if (assis && prof) { R(10, 34, 14, 6, b); R(10, 34, 14, 1, ton(b, 1.2)); R(20, 39, 4, 7, bas); R(20, 39, 1, 7, basS); R(20, 45, 7, 3, s); R(24, 45, 1, 1, FER); }
  else if (assis) { for (const x of [8, 18]) { R(x, 35, 6, 6, b); R(x, 35, 6, 1, ton(b, 1.25)); R(x + 1, 41, 4, 5, bas); R(x + 4, 41, 1, 5, basS); R(x, 45, 6, 3, s); R(x + 2, 45, 2, 1, FER); } }
  else if (prof) { const d = r0(q * 4); for (const [k, e] of [[-1, 0], [1, 1]]) { const x = 13 + k * d; R(x, 34, 6, 6, e ? b : bs); R(x + 1, 39, 4, 7, e ? bas : basS); R(x, 45, 7, 3, s); if (e) R(x + 4, 45, 1, 1, FER); } }
  else { for (const [x, k] of [[10, 1], [17, -1]]) { const l = q * k > 0.2 ? 1 : 0; R(x, 34, 5, 5, k > 0 ? b : bs); R(x, 39, 5, 6 - l, bas); R(x + 4, 39, 1, 6 - l, basS); R(x - (k > 0 ? 1 : 0), 45 - l, 6, 3, s); if (!u) R(x + 1, 45 - l, 2, 1, FER); } }
  if (prof) { if (!assis) { R(7, 31, 15, 7, c); R(6, 34, 5, 4, so); R(20, 31, 2, 7, cl); R(7, 37, 15, 1, so); } R(9, 20 + y, 14, 13, c); R(9, 20 + y, 14, 1, cl); R(9, 21 + y, 3, 12, so); R(20, 21 + y, 3, 11, H.v); for (const h of [22, 25, 28]) R(19, h + y, 1, 1, OR); R(20, 19 + y, 4, 4, BLANC); R(21, 22 + y, 3, 2, GRIS); if (assis) R(7, 32, 7, 6, c); return; }
  if (!assis) { R(6, 31, 20, 6, c); R(6, 36, 20, 1, so); R(5, 34, 2, 3, c); R(25, 34, 2, 3, so); if (u) { R(15, 31, 2, 6, so); R(11, 31, 1, 2, OR); R(20, 31, 1, 2, OR); } else { R(13, 31, 6, 4, H.v); R(13, 34, 6, 1, ton(H.v, 0.8)); R(14, 35, 4, 2, b); } } else if (!u) R(6, 33, 20, 3, c);
  R(8, 20 + y, 16, 12, c); R(8, 20 + y, 16, 1, cl); R(22, 21 + y, 2, 11, so); if (u) { R(15, 23 + y, 1, 9, so); return; } R(13, 21 + y, 6, 12, H.v); R(15, 24 + y, 1, 8, ton(H.v, 0.82)); for (const h of [22, 25, 28]) { R(11, h + y, 1, 1, OR); R(20, h + y, 1, 1, OR); } R(13, 19 + y, 6, 3, BLANC); R(14, 22 + y, 4, 3, BLANC); R(14, 24 + y, 4, 1, GRIS);
}

/* ── LES INSTRUMENTS ── */
const BOIS = { viole: ["#8c4f22", "#a9682f", "#6a3817"], violoncelle: ["#a4511d", "#c36c2c", "#7a3812"], contrebasse: ["#7a3f1a", "#965326", "#562a10"], alto: ["#a4511d", "#c36c2c", "#7a3812"] };
/* Un instrument à cordes tenu debout, de face : le bas en `by`, `l` sa largeur, `h` la hauteur de la caisse, le manche monte jusqu'à `ty` en penchant de `p`. Rend le point du chevalet et les deux bouts du manche. */
function caisse(R, quoi, cx, by, l, h, ty, p) {
  const [c, cl, so] = BOIS[quoi], y0 = by - h, d = l / 2, hw = (u) => (u < 0.12 ? d * 0.58 : u < 0.40 ? d * 0.80 : u < 0.60 ? d * 0.56 : u < 0.92 ? d : d * 0.80);      // les épaules, la taille, le ventre
  for (let y = 0; y < h; y++) { const w = r0(hw(y / h)), x = r0(cx); R(x - w, y0 + y, w * 2, 1, c); R(x - w, y0 + y, 2, 1, cl); R(x + w - 2, y0 + y, 2, 1, so); } const x = r0(cx), ch = [x, r0(by - h * 0.36)]; for (const k of [-1, 1]) { R(x + (k < 0 ? -r0(d * 0.45) - 1 : r0(d * 0.45)), r0(y0 + h * 0.42), 1, r0(h * 0.24), "#2a1610"); }
  R(x - 1, r0(by - h * 0.30), 2, r0(h * 0.24), "#241a18"); const a = [cx, y0 + h * 0.34], b = [cx + p, ty]; trait(R, a, b, 2, "#2a1c18"); trait(R, melP(a, b, 0.02), melP(a, b, 0.9), 1, "#4a3830"); R(r0(b[0]) - 1, r0(b[1]) - 4, 3, 4, so); R(r0(b[0]) - 1, r0(b[1]) - 5, 2, 2, cl); for (const k of quoi === "viole" ? [0, 2, 4] : [1, 3]) { R(r0(b[0]) - 3, r0(b[1]) - 4 + k, 1, 1, "#d9c9a8"); R(r0(b[0]) + 3, r0(b[1]) - 4 + k, 1, 1, "#d9c9a8"); }
  for (const k of [-1, 0, 1]) trait(R, [cx + k * 0.9, by - h * 0.32], [cx + p * 0.72 + k * 0.5, mel(a[1], b[1], 0.70)], 1, k ? "#cbbf9e" : "#e8dfc4"); R(x - 3, ch[1], 6, 1, "#e6cfa0"); return { ch, a, b };
}
/* L'archet : la corde le touche en `ch` à la fraction `u` ; il est couché selon `d`. Rend la place de la main. */
function archet(R, ch, u, d, L, air = 0) { const n = [-d[1], d[0]], lv = air * 3, t = [ch[0] - d[0] * u * L, ch[1] - d[1] * u * L - lv], p = [t[0] + d[0] * L, t[1] + d[1] * L]; trait(R, t, p, 1, "#f1ead6"); trait(R, [t[0] - n[0] * 1.6, t[1] - Math.abs(n[1]) * 1.6], [p[0] - n[0] * 1.1, p[1] - Math.abs(n[1]) * 1.1], 1, "#6a3a1c"); R(r0(t[0]) - 1, r0(t[1]) - 1, 2, 2, "#241a18"); return t; }
/* Un livre ouvert, vu par la tranche haute : la couverture, deux pages. De profil, il est tenu devant la bouche. */
const livre = (R, x, y) => { R(x, y - 4, 2, 7, "#5a2430"); R(x - 3, y - 5, 4, 7, BLANC); R(x - 3, y - 1, 4, 1, GRIS); R(x - 2, y - 4, 2, 1, "#8d8578"); R(x - 2, y - 2, 2, 1, "#8d8578"); };

/* ══ QUELQU'UN, DANS SON GESTE ══ `q` : le musicien (concert.js) ; `p` : où il est (`musicienA`) ; `g` : ce qu'il fait (`gesteDe`), ou null s'il marche ; `now` : l'horloge de l'écran (un souffle, un clin d'œil). */
export function musicien(ctx, q, p, g, now) {
  const H = HABITS[q.h], X = r0(p.x * T * 2) / 2, Y = r0((p.y - p.z) * T * 2) / 2, n = [...q.id].reduce((s, c) => s + c.charCodeAt(0), 0), petit = q.quoi === "choriste" && !q.grand ? 7 : 0, clin = (now / 1000 + n * 0.37) % 4.3 < 0.13;
  ctx.globalAlpha = p.a == null ? 1 : p.a; ctx.fillStyle = "rgba(20,12,24,.26)"; for (const [w, h] of [[13, 1], [11, 2], [8, 3]]) ctx.fillRect(X - w / 2, Y - h / 2 - 0.5, w, h);
  if (p.moving || !g) marcheur(plume(ctx, X, Y, p.dir === 2), q, H, p, petit, clin, now); else if (q.dir === 2) profil(plume(ctx, X, Y, true), q, H, p, g, petit, clin, now); else face(plume(ctx, X, Y, false), q, H, p, g, clin, now); ctx.globalAlpha = 1;
}
function marcheur(R, q, H, p, petit, clin, now) {
  const v = p.dir === 0 ? 0 : p.dir === 1 ? 1 : 2, w = p.moving ? Math.sin(now / 105 + q.id.length) : 0, b = p.moving ? -Math.abs(w) * 0.9 : 0, y = petit + r0(b), S = v === 2 ? [[14, 24 + y], [17, 24 + y]] : [[8, 23 + y], [24, 23 + y]], a = w * 3.4;
  const tenu = (m) => { if (["flute", "hautbois"].includes(q.quoi)) trait(R, [m[0] - 1, m[1] + 6], [m[0] + 1, m[1] - 8], 2, q.quoi === "flute" ? "#caa46a" : "#6a3f22"); else if (q.quoi === "alto") { R(r0(m[0]) - 2, r0(m[1]), 5, 9, BOIS.alto[0]); R(r0(m[0]) - 2, r0(m[1]), 1, 9, BOIS.alto[1]); trait(R, [m[0], m[1]], [m[0], m[1] - 7], 1, "#2a1c18"); } else if (["choriste", "chant"].includes(q.quoi)) { R(r0(m[0]) - 2, r0(m[1]) - 3, 5, 7, "#5a2430"); R(r0(m[0]) + 2, r0(m[1]) - 3, 1, 7, BLANC); } };
  if (v === 1) tenu([25, 36 + y]); corps(R, v, H, { y, pas: w }); if (v === 2) { bras(R, S[0], [14 + a, 36 + y], H, 1); if (["viole", "violoncelle", "contrebasse", "positif", "clarinette", "basson"].includes(q.quoi) === false) tenu([18, 33 + y]); } else { bras(R, S[0], [6, 37 + y + a * 0.3], H, 1); bras(R, S[1], [26, 37 + y - a * 0.3], H, -1); if (v === 0) tenu([26, 37 + y]); } tete(R, v, H, { y, clin });
}
/* De face : la viole, l'alto, le violoncelle, la contrebasse, la flûte, le hautbois, le basson, la clarinette. */
function face(R, q, H, p, g, clin, now) {
  const va = g.va || [0, 0, 0], el = g.elan || 0, bal = r0(va[0] * -46), assis = p.pose === "assis", bas = g.salut || 0, vie = Math.sin(now / 1300 + q.id.length * 2) * 0.4, y = (assis ? 7 : 0) + r0(bas * 2), k = g.prete == null ? 1 : g.prete, hoche = (g.tete || 0) * 2.4 + (g.coup || 0) * 0.8 - el * 1.6, O = { x: bal, y: y + r0(hoche + bas * 4 + vie * 0.6), clin: clin || bas > 0.4 }; let m;
  corps(R, 0, H, { y, assis });
  if (q.quoi === "viole" || q.quoi === "violoncelle") {
    const v = q.quoi === "viole", t = tenir(R, q.quoi, assis), u = 1 - k, L = v ? 24 : 21, ch = [t.ch[0] + 0.5, t.ch[1] - (v ? 1 : 0)], d = v ? [0.995, 0.10] : [0.985, 0.17], M = melP(melP(t.b, t.a, 0.16), t.a, 0.75 * (g.main || 0)); tete(R, 0, H, { ...O, x: r0((g.u - 0.5) * 0.9 + bal * 0.5) });
    bras(R, [24, 23 + y], melP([M[0] + 1, M[1]], [25, 38], u), H, -1); m = archet(R, melP(ch, [11, 41], u), mel(g.u, 0.3, u), melP(d, [0.86, 0.5], u), L, g.air || 0); bras(R, [8, 23 + y + (g.vit > 1.5 ? -1 : 0)], [m[0], m[1] + (v ? 1 : -1)], H, 1); return;
  }
  if (q.quoi === "contrebasse") {
    tete(R, 0, H, { ...O, x: -1 }); const t = tenir(R, q.quoi, false), M = melP(melP(t.b, t.a, 0.12), t.a, 0.65 * (g.main || 0)); bras(R, [24, 23 + y], [M[0] + 1, M[1]], H, -1); m = archet(R, melP([t.ch[0] + 0.5, t.ch[1] - 1], [9, 40], 1 - k), mel(g.u, 0.3, 1 - k), melP([0.98, 0.20], [0.5, 0.86], 1 - k), 20, g.air || 0); bras(R, [8, 23 + y], [m[0], m[1] - 1], H, 1); return;
  }
  if (q.quoi === "alto") {      // sur l'épaule gauche ; l'archet monte de la main droite vers la volute
    const e = melP([20, 21 + y], [18, 34 + y], 1 - k), f = melP([31, 23 + y], [25, 43 + y], 1 - k), n = [f[0] - e[0], f[1] - e[1]], l = Math.hypot(...n), a = [n[0] / l, n[1] / l]; tete(R, 0, H, { ...O, x: k > 0.5 ? 1 : 0 }); const [c, cl, so] = BOIS.alto;
    trait(R, e, [e[0] + a[0] * 6, e[1] + a[1] * 6], 5, c); trait(R, [e[0], e[1] - 2], [e[0] + a[0] * 6, e[1] + a[1] * 6 - 2], 1, cl); trait(R, [e[0], e[1] + 2], [e[0] + a[0] * 6, e[1] + a[1] * 6 + 2], 1, so); trait(R, [e[0] + a[0] * 3, e[1] + a[1] * 3], f, 1, "#2a1c18"); R(r0(f[0]) - 1, r0(f[1]) - 1, 2, 2, so);
    bras(R, [24, 23 + y], melP([f[0] - a[0] * (2 + 3 * (g.main || 0)), f[1] + 2], [26, 37 + y], 1 - k), H, -1, 7.6); const ch = [e[0] + a[0] * 5, e[1] + a[1] * 5 - 2]; m = archet(R, melP(ch, [10, 38 + y], 1 - k), mel(g.u, 0.2, 1 - k), melP([0.72, -0.69], [0.55, 0.83], 1 - k), 20, g.air || 0); bras(R, [8, 23 + y], m, H, 1); return;
  }
  if (q.quoi === "flute") {      // aux lèvres, à sa droite (notre gauche) ; au repos, en travers du ventre
    const pen = (0.5 - (g.arc || 0)) * 2.6 + vie, b = melP([19 + bal, 17 + O.y], [22, 27 + y], 1 - k), f = melP([-3 + bal, 19 + O.y + pen], [6, 38 + y], 1 - k), P = (u) => melP(b, f, u), dg = g.doigts == null || g.doigts < 0 ? 0 : g.doigts % 3; tete(R, 0, H, { ...O, bouche: k < 0.9 ? 0 : (g.souffle || 0) * 0.5 });
    bras(R, [24, 24 + y], [P(0.42)[0], P(0.42)[1] + 2], H, -1, 9.0); trait(R, b, f, 2, "#c79b5c"); for (const u of [0.24, 0.55, 0.86]) trait(R, P(u), P(u + 0.05), 2, "#f3ead2"); R(r0(b[0]) - 1, r0(b[1]) - 1, 2, 3, "#8a6434"); bras(R, [8, 23 + y], [P(0.74)[0], P(0.74)[1] + 2], H, -1); for (let i = 0; i < 3; i++) { const h = i === dg && g.son ? 2 : 1; R(r0(P(0.37 + i * 0.05)[0]), r0(P(0.37)[1]) - h, 1, 2, H.p); R(r0(P(0.68 + i * 0.05)[0]), r0(P(0.68)[1]) - (g.son && i === (dg + 1) % 3 ? 2 : 1), 1, 2, H.p); } return;
  }
  if (q.quoi === "hautbois") {      // devant lui, à peine de biais ; il monte d'un rien sur les notes hautes. Les bras d'abord, l'instrument par-dessus, les doigts sur l'instrument : sinon les parements le cachent
    const b = melP([16, 19 + O.y], [20, 26 + y], 1 - k), f = melP([11 + bal, 38 + y - (g.hs || 0) * 2.4 - (g.arc || 0) * 2 + vie], [10, 42 + y], 1 - k), P = (u) => melP(b, f, u), dg = g.son ? g.i % 2 : 0; tete(R, 0, H, O); bras(R, [24, 23 + y], [P(0.36)[0] + 3, P(0.36)[1] + 1], H, -1, 7.8); bras(R, [8, 23 + y], [P(0.66)[0] - 2, P(0.66)[1] + 1], H, 1, 8);
    trait(R, b, P(0.12), 1, "#e8d9a8"); trait(R, P(0.12), P(0.92), 2, "#4a2814"); trait(R, melP(P(0.12), [P(0.12)[0] - 1, P(0.12)[1]], 1), [P(0.86)[0] - 1, P(0.86)[1]], 1, "#7a4726"); trait(R, P(0.90), f, 4, "#4a2814"); trait(R, f, f, 4, "#2f180b"); for (const u of [0.24, 0.52, 0.80]) R(r0(P(u)[0]) - 1, r0(P(u)[1]), 3, 1, "#e6c47c"); R(r0(P(0.38)[0]), r0(P(0.38)[1]) - dg, 3, 1, H.p); R(r0(P(0.66)[0]) - 1, r0(P(0.66)[1]) - 1 + dg, 3, 1, H.p); return;
  }
  if (q.quoi === "basson") {      // en travers du corps : de sa hanche droite à au-dessus de l'épaule gauche ; le bocal, un crochet de laiton, vient aux lèvres
    const b = melP([7, 46], [10, 46], 1 - k), f = melP([27, 3 + y], [26, 8 + y], 1 - k), P = (u) => melP(b, f, u), dg = g.son ? g.i % 2 : 0; tete(R, 0, H, O); trait(R, b, f, 3, "#7a3b1c"); trait(R, [b[0] + 2, b[1]], P(0.62), 2, "#5a2812"); trait(R, [b[0] - 1, b[1] - 2], [f[0] - 1, f[1]], 1, "#a0572c"); for (const u of [0.08, 0.36, 0.62, 0.90]) trait(R, P(u), P(u + 0.02), 4, "#d9b56a"); trait(R, f, f, 4, "#e8d9b8");
    if (k > 0.5) { trait(R, P(0.60), [20, 17 + O.y], 1, OR); trait(R, [20, 17 + O.y], [17, 18 + O.y], 1, OR); } bras(R, [24, 23 + y], [P(0.60)[0] + 1, P(0.60)[1] + dg], H, -1, 6.4); bras(R, [8, 23 + y], [P(0.30)[0], P(0.30)[1] - dg], H, 1, 8); return;
  }
  if (q.quoi === "clarinette") {      // droite entre les genoux ; le bec et le pavillon de laiton
    const a = [16, 25 + y], b = [16, 44], P = (u) => melP(a, b, u), dg = g.son ? g.i % 2 : 0; tete(R, 0, H, O); if (k > 0.5) { trait(R, [16, 18 + O.y], [16, 20 + O.y], 2, "#241a18"); trait(R, [17, 20 + O.y], a, 2, OR); } trait(R, a, b, 3, "#33231c"); trait(R, [a[0] - 1, a[1]], [b[0] - 1, b[1]], 1, "#54392b"); for (const u of [0.1, 0.34, 0.6, 0.85]) trait(R, P(u), P(u), 4, OR); R(13, 43, 7, 4, OR); R(14, 44, 5, 2, "#7a5416");
    bras(R, [24, 23 + y], [18, P(0.22)[1] + dg], H, -1, 7); bras(R, [8, 23 + y], [14, P(0.62)[1] - dg], H, 1, 7.6);
  }
}
/* Les grands instruments restent sur l'estrade : posés contre leur chaise, puis tenus. */
export { GRANDS } from "./concert.mjs";
const tenir = (R, quoi, assis) => (quoi === "viole" ? caisse(R, "viole", 15.5, 46, 13, 17, 13, 7) : quoi === "violoncelle" ? caisse(R, "violoncelle", 16, 47, 16, 19, 11, 7) : (void assis, caisse(R, "contrebasse", 18, 48, 20, 26, 2, 7)));
export function pose(ctx, q) {
  const X = r0(q.p[0] * T * 2) / 2, Y = r0((q.p[1] - 0.34 - (q.z || 0)) * T * 2) / 2, R = plume(ctx, X, Y, false); if (["viole", "violoncelle", "contrebasse"].includes(q.quoi)) { tenir(R, q.quoi); trait(R, [6, 46], [2, 26], 1, "#6a3a1c"); trait(R, [7, 46], [3, 27], 1, "#f1ead6"); }
  else if (q.quoi === "basson") { trait(R, [12, 46], [18, 12], 3, "#7a3b1c"); trait(R, [13, 46], [16, 26], 3, "#5a2812"); for (const u of [0.1, 0.4, 0.7, 0.97]) trait(R, melP([12, 46], [18, 12], u), melP([12, 46], [18, 12], u), 4, "#d9b56a"); } else if (q.quoi === "clarinette") { trait(R, [14, 45], [17, 21], 3, "#33231c"); for (const u of [0.15, 0.45, 0.75]) trait(R, melP([14, 45], [17, 21], u), melP([14, 45], [17, 21], u), 4, OR); R(11, 43, 7, 4, OR); }
}
/* De profil : le petit orgue, le baryton, les choristes. Le miroir est dans la plume : on dessine tourné vers la droite. */
function profil(R, q, H, p, g, petit, clin, now) {
  const va = g.va || [0, 0, 0], el = g.elan || 0, assis = p.pose === "assis", bas = g.salut || 0, vie = Math.sin(now / 1500 + (q.n || 0) * 1.7) * 0.4, y = (assis ? 7 : 0) + petit, x = r0(bas * 5 + va[1] * 60 + (q.quoi === "positif" ? 0 : va[0] * 40)), O = { x, y: y + r0(bas * 5 + vie * 0.5 - el * 1.6 + (g.coup || 0) * 0.7 - ((g.hs == null ? 0.5 : g.hs) - 0.5) * (g.livre || 0) * 1.6), clin: clin || bas > 0.4, bouche: g.bouche || 0 }, S = [16 + r0(bas * 3), 24 + y + r0(bas * 2)];
  corps(R, 2, H, { y, assis });
  if (q.quoi === "positif") { /* le clavier file du nord au sud : vues du dessus, ses mains montent et descendent avec la musique ; l'une tombe quand l'autre se lève */ const k = g.prete == null ? 1 : g.prete, h = ((g.hs == null ? 0.5 : g.hs) - 0.5) * 5, c = (d) => -2 * Math.pow(1 - clamp((d == null ? 9 : d) / 0.09, 0, 1), 2), b = (g.i | 0) % 2; bras(R, [13, 24 + y], melP([27, 32 - h * 0.5 + (b ? 0 : c(g.depuis))], [21, 37], 1 - k), H, 1); tete(R, 2, H, O); bras(R, S, melP([26, 35 - h + (b ? c(g.depuis) : 0)], [20, 38], 1 - k), H, 1); return; }
  const k = g.livre || 0, M = melP([20, 36 + y], [26 + va[1] * 40, 26 + y + r0(vie * 1.4 - el * 1.4 + (g.coup || 0))], k), m = [M[0] + r0(bas * 2), M[1] + bas * 4]; tete(R, 2, H, O); livre(R, r0(m[0]) + 1, r0(m[1])); bras(R, S, m, H, 1, 7.2);
}

/* ── LA FEUILLE D'UN MUSICIEN ── ses trois vues de 32 × 48, bras le long du corps : ce que la vue en 3D enroule autour de sa figurine (`nefFigures.js`). */
export function planche(g, h) { const H = HABITS[h]; [[0, 0], [1, 1], [2, 2]].forEach(([i, v]) => { const R = (x, y, l, k, c) => { const a = Math.max(0, x), b = Math.min(32, x + l), t = Math.max(0, y); if (b > a && y + k > t) { g.fillStyle = c; g.fillRect(i * 32 + a, t, b - a, y + k - t); } }; corps(R, v, H, {}); if (v < 2) { bras(R, [8, 23], [7, 34], H, 1, 6); bras(R, [24, 23], [25, 34], H, -1, 6); } else bras(R, [16, 24], [16, 35], H, 1, 6); tete(R, v, H, {}); }); }
/* 2026-12-26 — L'HABIT SEUL, pour le buste et la jupe de la figurine : sans les bras (la main et la dentelle, posées sur la hanche, s'enroulaient en taches blanches autour des basques), et le surplis d'un trait : ses plis d'un pixel devenaient des dents. */
export function plancheHabit(g, h) { const H = HABITS[h], n = (i) => (x, y, l, k, c) => { const a = Math.max(0, x), b = Math.min(32, x + l), t = Math.max(0, y); if (b > a && y + k > t) { g.fillStyle = c; g.fillRect(i * 32 + a, t, b - a, y + k - t); } }; for (const v of [0, 1]) { const R = n(v); if (H.g !== "r") { corps(R, v, H, {}); if (H.g === "m") { R(4, 31, 24, 1, H.c); R(4, 32, 24, 6, H.c); if (v) { R(15, 31, 2, 7, ton(H.c, 0.74)); } else { R(13, 31, 6, 7, H.v); R(12, 31, 1, 7, ton(H.c, 1.16)); R(19, 31, 1, 7, ton(H.c, 0.74)); } } continue; }
  R(5, 20, 22, 26, H.c); for (const x of [8, 15, 23]) R(x, 37, 1, 9, ton(H.c, 0.74)); R(5, 20, 22, 17, BLANC); R(5, 35, 22, 1, GRIS); R(5, 36, 22, 1, BLANC); for (const x of [10, 21]) R(x, 25, 1, 9, "#ebe4d6"); if (!v) R(13, 20, 6, 3, "#ffffff"); } }
export const teint = (h) => { const H = HABITS[h], n = (c) => parseInt(c.slice(1), 16); return { peau: n(H.p), ombre: n(ton(H.p, 0.84)), cheveu: n(H.t), barbe: 0 }; };
