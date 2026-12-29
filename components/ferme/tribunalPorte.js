/* ════════════════════════════════════════════════════════════════════════
   tribunalPorte.js — LA PORTE FERMÉE DU TRIBUNAL (2026-12-29) : l'avis cloué sur le bois, et le cordon tendu devant.
   Guillaume : « tu peux fermer [le tribunal] au passage, on le débloquera dimanche prochain quand nous aurons fini la refonte.
   Mets un message cohérent ». `C.TRIBUNAL_FERME = false` rouvre la porte et retire tout ce qui est ici.
   Peint avec la façade : qui monte au palier passe devant. Rien ici n'entre dans la collision.
   `cx` : l'axe de la porte ; `y` : le seuil ; `t` : les secondes ; `vent` de 0 à 1. Unité : le px d'art, au demi près.
   ════════════════════════════════════════════════════════════════════════ */
export function drawPorteFermee(ctx, cx, y, t, vent, neige) {
  const r = (c, x, yy, w, h) => { ctx.fillStyle = c; ctx.fillRect(cx + x, y + yy, w, h); };
  /* l'avis : la feuille, le titre à l'encre, la balance, trois lignes, le cachet de cire ; un clou en haut */
  r("rgba(20,10,6,0.45)", -4, -16, 9, 11.5); r("#cdbd97", -4.5, -17, 9, 11.5); r("#f6ecd2", -4.5, -17, 8.5, 11);
  r("#7d2f28", -3, -15.5, 5.5, 1); r("#54432f", -0.5, -14, 0.5, 2.5); r("#54432f", -2.5, -13.5, 4.5, 0.5); r("#54432f", -3, -12.5, 1.5, 0.5); r("#54432f", 1, -12.5, 1.5, 0.5);
  r("#8d7a5c", -3, -10.5, 5.5, 0.5); r("#8d7a5c", -3, -9.5, 5, 0.5); r("#8d7a5c", -3, -8.5, 3, 0.5); r("#a82c22", 1, -8.5, 2, 2); r("#d2564a", 1, -8.5, 1, 0.5); r("#d9b45a", -0.5, -17.5, 1, 1);
  const c = Math.round((0.5 + 0.5 * Math.sin(t * 4.3)) * 5 * vent) / 2; if (c > 0) { r("#5a2f1c", 4 - c, -6 - c, c, c); r("#dccca6", 3.5 - c, -6.5 - c, c, 0.5); }      // le vent soulève le coin
  /* les deux poteaux de laiton : le socle, le fût, la boule */
  for (const x of [-12, 12]) {
    r("rgba(20,16,12,0.30)", x - 2, 2, 7, 1); r("#6d4a17", x - 2.5, 1, 5, 1.5); r("#c8973a", x - 2.5, 0.5, 5, 1); r("#f0cf7a", x - 2, 0.5, 2, 0.5);
    r("#7a541b", x - 1, -10, 2, 10.5); r("#d9a944", x - 1, -10, 1.5, 10.5); r("#fbe7a6", x - 0.5, -10, 0.5, 10.5);
    r("#8a6220", x - 1.5, -12.5, 3, 2.5); r("#e2b450", x - 1.5, -12.5, 2.5, 2); r("#fff0bd", x - 1, -12.5, 1, 0.5); if (neige) r("#f3f7fb", x - 1.5, -13, 3, 1);
  }
  /* le cordon de velours : une chaînette, qui balance à peine */
  const b = Math.sin(t * 1.1) * 0.5 * vent; for (let x = -11; x < 11; x += 0.5) { const u = x / 11, yy = Math.round((-9 + 5 * (1 - u * u) + b * (1 - u * u)) * 2) / 2; r("#5d1019", x, yy + 1, 0.5, 1); r("#a3202c", x, yy, 0.5, 1); r("#d5505a", x, yy - 0.5, 0.5, 0.5); }
}
