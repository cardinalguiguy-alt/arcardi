/* =============================================================================
   nef.js — LA CATHÉDRALE DE VALLEY TOWN : SON PLAN ET SES RÈGLES (2026-12-25)
   -----------------------------------------------------------------------------
   Pur : aucun dessin, aucun réseau. Le même plan sert à Blender (`tools/nef-plan.mjs` → `tools/blender/nef.py`), à la collision et au jeu.
   REPÈRE : une case = 16 px d'art ; x vers l'est, y vers le sud (vers nous), z vers le haut ; un point se voit en (x, y − z).
   LE PARTI (demandé : « inspire-toi de Reims ou de Strasbourg ») : la nef court de gauche (l'ouest) à droite (le chœur), pour qu'on voie de FACE son mur nord,
   de bas en haut : les grandes arcades, le triforium, les fenêtres hautes. De Reims : la pierre blonde, le remplage à deux lancettes et une rose, le labyrinthe
   (perdu en 1779) ; de Strasbourg : l'orgue en nid d'hirondelle et l'horloge astronomique. Tout ce qui est au sud du vaisseau est COUPÉ BAS, sinon on ne verrait rien.
   On entre par le grand portail de la FAÇADE, à l'ouest (à gauche), dans l'axe : le labyrinthe, l'allée, puis le chœur au bout. ⚠️ 2026-12-25 : la première version
   faisait entrer par le bras sud (« la porte est en bas de l'image, comme partout ») ; dehors, on pousse la porte de la façade, et l'on se retrouvait dans une aile.
   Le portail du bras sud existe toujours, fermé.
   ========================================================================== */
export const W = 80, H = 58.5, AXE = 42;
export const VAISSEAU = { n: 36, s: 48 }, COTES = { n: 31.5, s: 52.5 }, OUEST = 3, TRAVEE = 6, TRAVEES = 7, CROISEE = { x0: 45, x1: 56 }, BRAS = { n: 28, s: 57 }, CHOEUR = { x0: 56, x1: 68 }, ABSIDE = { x: 68, r: 6, R: 10.5 };
/* Les hauteurs : l'arcade, le triforium, les fenêtres hautes, la naissance des voûtes, leur clef. */
export const Z = { imposte: 7.6, arc: 12.3, bandeau: 13.2, trif: 16.2, haut0: 17, haut1: 26, naissance: 19, clef: 30, mur: 27.6, coupe: 1.05, bas: 12.4 };
/* ⚠️ LES ARCADES MONTENT À 12,3 : le mur du bas-côté est quatre cases et demie derrière, on n'en voit au travers que ce qui est sous 12,3 − 4,5. Plus basses, elles
   cachaient les verrières. Les vraies de Reims font presque la moitié de l'élévation. */
export const PORTE = { x: OUEST, y: AXE, l: 4, mur: 1.2 }, ARRIVEE = { x: 4.7, y: AXE + 0.35 }, PORTE_SUD = { x: 50.5, y: BRAS.s, l: 3.2 };
/* Les deux vantaux, ouverts vers la nef et rabattus à presque angle droit : le jeu les trie chacun à sa ligne (`vantail_n`, `vantail_s`), ils arrêtent le pas. */
export const VANTAUX = [{ x: OUEST, y: AXE - 2.06, l: 1.75, e: 0.16 }, { x: OUEST, y: AXE + 1.90, l: 1.75, e: 0.16 }];
/* Les piles : (x, y). Celles du sud sont coupées ; celles de la croisée sont plus fortes. */
const file = (y) => { const L = []; for (let k = 0; k <= TRAVEES; k++) L.push([OUEST + k * TRAVEE, y]); for (let k = 0; k <= 2; k++) L.push([CHOEUR.x0 + k * TRAVEE, y]); return L; };
export const PILES_N = file(VAISSEAU.n), PILES_S = file(VAISSEAU.s), estCroisee = (x) => x === CROISEE.x0 || x === CROISEE.x1, rayonPile = (x) => (estCroisee(x) ? 1.25 : 0.85);
export const polyAbside = (r) => [90, 54, 18, -18, -54, -90].map((a) => [ABSIDE.x + r * Math.cos((a * Math.PI) / 180), AXE - r * Math.sin((a * Math.PI) / 180)]);
/* L'ORGUE : le nid d'hirondelle, accroché à la sixième travée ; sa porte est dans le bas-côté, son escalier dans le mur. ⚠️ 2026-12-26 — `porte.x` valait 36, le milieu de la travée ; `nef.py` l'a percée à
   0,95 de son bord gauche : on proposait de monter à l'orgue devant un mur nu, et de regarder le vitrail devant la porte. */
export const ORGUE = { x: 36, l: 5.4, z0: 10.9, z1: 26.4, avance: 2.5, siege: { x: 36, y: 37.75, z: 13.45 }, porte: { x: 33.95, y: 31.5 } };
export const HORLOGE = { x: 50.5, y: 28, l: 5, h: 10.6, cadran: { z: 5.1, r: 1.62 }, calend: { z: 1.63, r: 1.12 }, lune: { z: 8.35, r: 0.6 }, niche: { z: 9.35 } }, ROSE = { x: 50.5, z: 20.4, r: 5 };
export const LABY = { x: 15, y: AXE, r: 5.3, n: 11 };
/* Les chaises : quatorze rangées, deux blocs de quatre, tournées vers le chœur. */
export const CHAISES = []; for (let i = 0; i < 13; i++) for (const y0 of [37.95, 43.35]) for (let j = 0; j < 4; j++) CHAISES.push({ x: 24.2 + i * 1.6, y: y0 + j * 0.95 });
/* 2026-12-27 — LES BANCS DE PIERRE au pied des arcatures (`ornements.py`) : deux places par travée du bas-côté sud, sous un arc, et deux de chaque côté de la porte du bras sud. On y est assis dos au mur, tourné vers la nef (`dos`).
   `SIEGES` = les chaises, puis les bancs : le numéro d'une chaise ne change pas (il voyage sur le réseau et le concert s'en sert). */
export const BANCS = [...[...Array(TRAVEES).keys()].map((k) => OUEST + k * TRAVEE), CHOEUR.x0, CHOEUR.x0 + TRAVEE].flatMap((x) => [1.65, 4.35].map((d) => ({ x: x + d, y: COTES.s - 0.30, dos: true }))).concat([46.2, 47.4, 53.6, 54.8].map((x) => ({ x, y: BRAS.s - 0.90, dos: true })));
export const SIEGES = [...CHAISES, ...BANCS];
export const STALLES = [{ x: 57.2, y: 36.95, w: 8.2, h: 1.15, s: 1 }, { x: 57.2, y: 45.95, w: 8.2, h: 1.15, s: -1 }], AUTEL = { x: 68.2, y: 40.1, w: 1.7, h: 3.8 }, EMMARCHEMENT = { x: 66.2, y: 38.6, w: 5.6, h: 6.8 }, MARCHE = { x: 69.95, y: 40.5, w: 1.1, h: 3.0, z: 0.68 };
/* 2026-12-25 — LA HAUTEUR DU SOL. Guillaume : « ajouter une marche derrière l'autel pour être au niveau en 1ère personne ». L'autel est sur trois degrés que Blender avait bâtis, mais la vue gardait l'œil à la hauteur de la nef : derrière
   la table, on la regardait par en dessous. `solA` rend la hauteur sous les pieds, degré par degré, et le marchepied de chêne en plus : l'œil et les gens s'y posent. Les mêmes chiffres servent à `autel()` (tools/blender/nef.py). */
export const solA = (x, y) => { const m = MARCHE, e = EMMARCHEMENT; if (x > m.x && x < m.x + m.w && y > m.y && y < m.y + m.h) return m.z; let z = 0; for (let k = 0; k < 3; k++) if (x > e.x + k * 0.45 && x < e.x + e.w - k * 0.3 && y > e.y + k * 0.45 && y < e.y + e.h - k * 0.45) z = 0.16 * (k + 1); return z; };
/* 2026-12-26 — LA CLÔTURE DU CHŒUR (Guillaume : « peindre quelques statues avec parcimonie […] le modèle de la nouvelle Notre-Dame de Paris », maquette approuvée). Deux pans de pierre au dos des stalles du nord, cinq scènes peintes de la
   vie du Christ, lues du bas-côté de gauche à droite (d'est en ouest, comme on marche vers la croisée). Le pan de l'est s'arrête où finissent les stalles : après, on passe du chœur au bas-côté. Bâtie par `nef.py`, sculptée par `cloture.py`.
   Au nord seulement : au sud les stalles sont basses, le chœur se voit du bas-côté, une clôture le boucherait. */
export const CLOTURE = [{ x: 63.05, y: 36.39, w: 2.35, h: 0.56, scenes: ["nativite", "mages"] }, { x: 57.2, y: 36.39, w: 3.75, h: 0.56, scenes: ["bapteme", "entree", "cene"] }];
/* Les cinq scènes, dans l'ordre du récit : `x` où se tenir pour la regarder, `p` son pan, `m` son milieu sur l'image du pan (en cases, depuis la gauche). */
export const SCENES = CLOTURE.flatMap((c, p) => c.scenes.map((id, i) => ({ id, p, l: c.w / c.scenes.length, m: (i + 0.5) * c.w / c.scenes.length, x: c.x + c.w - (i + 0.5) * c.w / c.scenes.length })));
export const PRIE = [39.4, 40.7, 43.3, 44.6].map((y) => ({ x: 63.6, y })), BRULOIR = { x: 46.7, y: 32.2, w: 2.2, h: 0.9 }, FONTS = { x: 6, y: 33.9, r: 0.85 }, LUTRIN = { x: 59.6, y: 42 }, MADONE = { x: 54.4, y: 29.6 };
/* Ce qu'on regarde de près, sous les fenêtres du bas-côté nord et dans le déambulatoire : `k` la travée (0 à 6 : la nef ; 7 et 8 : le chœur). */
/* 2026-12-25 — LES POINTS D'OÙ BLENDER A PEINT L'ÉGLISE (panoramas à hauteur d'yeux, sans les chaises). La vue en 3D projette les plus proches sur le vrai volume du bâtiment, puis se calcule d'où l'on est (`nefMonde.js`).
   Un par endroit d'où l'on voit autre chose : la nef, la croisée, le chœur, puis les bas-côtés et le tour de l'autel, que les piles cachent. */
export const YEUX = [[8.5, 42], [17.5, 42], [25.5, 42], [33, 42], [40.5, 42], [50.5, 42], [60.4, 43.2], [66.6, 45.6], [12, 33.9], [24, 33.9], [36, 33.9], [12, 50.1], [24, 50.1], [36, 50.1], [50.5, 32.8], [50.5, 52], [59.1, 34], [62, 50.1], [75.9, 42], [72.6, 34.4], [72.6, 49.6], [70.6, 42, 2.63], [64.3, 34], [61.5, 32.8], [57.5, 35], [5.1, 42]].map(([x, y, z = 1.95]) => [x, y, z]);      // 21 : debout sur la marche, derrière l'autel ; 16, 22, 23 et 24 : devant la clôture du chœur, de face et de biais
export const TRAVEE_X = (k) => (k < TRAVEES ? OUEST + (k + 0.5) * TRAVEE : CHOEUR.x0 + (k - TRAVEES + 0.5) * TRAVEE);
export const TABLEAUX = [1, 2, 3, 4, 6, 7, 8].map((k, i) => ({ i, k, x: TRAVEE_X(k), y: COTES.n, z: 1.95, w: 1.6, h: 1.9 }));
/* 2026-12-26 — LES CADRES SANS PORTRAIT, ceux du tour de l'autel : le jeu y tend un ciel étoilé (2026-12-27 : ceux du mur sud ont laissé la place à l'arcature peinte, `tools/blender/ornements.py`). Au sud, `nef.py` permute les travées pour que les verrières ne se répètent pas en face d'elles-mêmes (la même formule, ici) :
   posées aux places du nord, les toiles laissaient cinq cadres noirs, dont un derrière l'autel, et deux toiles sans cadre. Chaque toile : [x, y] à gauche puis à droite, pour qui la regarde. */
export const AU_SUD = (k) => (k === 0 ? 8 : k === 5 ? 7 : (k * 4 + 2) % 9);      // le vitrail qu'on voit au sud, dans la travée `k`
export const TOILES = [0, 1, 2, 3, 4].map((i) => { const A = polyAbside(ABSIDE.R), [ax, ay] = A[i], [bx, by] = A[i + 1], l = Math.hypot(bx - ax, by - ay), ux = (bx - ax) / l, uy = (by - ay) / l, d = 0.80 * l / TRAVEE, mx = (ax + bx) / 2 - uy * 0.175, my = (ay + by) / 2 + ux * 0.175; return [mx - ux * d, my - uy * d, mx + ux * d, my + uy * d]; });
export const VITRAUX = [0, 1, 2, 3, 4, 5, 6, 7, 8].map((k) => ({ k, x: TRAVEE_X(k), z0: 3.35, z1: 8.05, l: 2.7 })), CLOCHER = { x: TRAVEE_X(0) + 1.9, y: COTES.n };
/* 2026-12-26 — LES STATUES QUI ONT UNE FICHE (Guillaume : « des fiches brèves en décrivant certaines dans la liturgie »). `f` : la fiche (`nef.statues`, fermeStrings.js), l'Annonciation en a une pour deux ;
   (x, y, z) : les pieds de la statue, `h` sa hauteur, `n` : vers où elle regarde. Les places sont celles de `tools/blender/nef.py` (`statue`), qui prend aussi leur portrait d'ici (`… pano 900 48 statues`). */
export const STATUES = [
  ...[["isaie", 4.15, 0], ["jeremie", 3, 1], ["ezechiel", -3, 2], ["daniel", -4.15, 3]].map(([id, dy, f]) => ({ id, f, x: OUEST + 0.35, y: AXE + dy, z: 1.0, h: 1.9, n: [1, 0] })),
  { id: "baptiste", f: 4, x: OUEST, y: (COTES.n + VAISSEAU.n) / 2, z: 2.0, h: 2.9, n: [1, 0] }, { id: "barbe", f: 5, x: OUEST, y: (COTES.s + VAISSEAU.s) / 2, z: 2.0, h: 2.9, n: [1, 0] },
  { id: "pierre", f: 6, x: 39, y: VAISSEAU.n + 1.2, z: 9.0, h: 2.35, n: [0, 1] }, { id: "paul", f: 7, x: 39, y: VAISSEAU.s - 1.2, z: 9.0, h: 2.35, n: [0, -1] },
  { id: "reine", f: 8, x: 62, y: VAISSEAU.n + 1.2, z: 9.0, h: 2.35, n: [0, 1] }, { id: "christ", f: 9, x: 62, y: VAISSEAU.s - 1.2, z: 9.0, h: 2.35, n: [0, -1] },
  { id: "ange", f: 10, x: 50.5 - 4.05, y: BRAS.n + 0.62, z: 4.5, h: 2.5, n: [0, 1] }, { id: "vierge", f: 10, x: 50.5 + 4.05, y: BRAS.n + 0.62, z: 4.5, h: 2.5, n: [0, 1] },
  { id: "nicolas", f: 11, x: 50.5 + 3.95, y: BRAS.s - 1.06, z: 3.35, h: 2.3, n: [0, -1] }, { id: "catherine", f: 12, x: 50.5 - 3.95, y: BRAS.s - 1.06, z: 3.35, h: 2.3, n: [0, -1] },
  { id: "marie", f: 13, x: MADONE.x, y: MADONE.y, z: 1.4, h: 2.2, n: [0, 1] },
];

/* 2026-12-26 — L'ESTRADE DU CONCERT (docs/chantiers/concert.md), dans la croisée, devant les chaises : posée le matin d'un jour de concert, ôtée la nuit. Elle arrête le pas et change donc les chemins des gens : ce qui
   garde un chemin en mémoire (`nefVisite.js`) le jette quand `chantier()` change. On passe des deux côtés. `z` : la hauteur du plancher. */
export const ESTRADE = { x: 47.7, y: 38.55, w: 6.5, h: 7.05, z: 0.34 };      // 2026-12-26 — « agrandir un tout petit peu la scène » (Guillaume) : 5,9 × 6,9 avant. Elle gagne vers les chaises ; au nord et au sud, une case de plus et l'on ne ferait plus le tour entre elle et les piles (`verify-concert`)
let POSEE = false, CHANTIER = 0; export const poserEstrade = (v) => { if (!!v !== POSEE) { POSEE = !!v; CHANTIER++; } }, estradePosee = () => POSEE, chantier = () => CHANTIER;
/* 2026-12-26 — À L'ÉCART DES MUSICIENS. Guillaume : « on ne doit pas pouvoir s'approcher trop des musiciens pendant le concert, on peut tourner autour de la scène mais pas monter avec eux ». L'estrade arrête déjà le pas ; tant que la troupe est
   là, on s'arrête en plus à `ECART` cases de son bord (1,2 : un mètre ; on passe encore tout autour, `verify-concert` en fait le tour). Seul le JOUEUR y est tenu (`pas`) : la troupe, elle, doit gagner sa place, et `libre` reste la même pour les
   chemins. ⚠️ La distance est CONTINUE et la règle est « pas plus près qu'avant » : qui était contre l'estrade quand ils entrent peut toujours s'en éloigner, et `reculer` l'y aide. */
let ECART = 0; export const poserEcart = (v) => { ECART = v || 0; }, ecart = () => ECART, auBord = (x, y) => Math.hypot(Math.max(ESTRADE.x - x, 0, x - ESTRADE.x - ESTRADE.w), Math.max(ESTRADE.y - y, 0, y - ESTRADE.y - ESTRADE.h));
/* 2026-12-27 — AUX DEUX COINS DE L'EST, ON PASSE À 0,5 : les piles de la croisée y sont à une case et demie de l'estrade, et depuis que son socle arrête le pas (`dansBase`), tenir 1,2 fermait le tour. */
const ecartEn = (x, y) => (x > ESTRADE.x + ESTRADE.w && (y < ESTRADE.y || y > ESTRADE.y + ESTRADE.h) ? Math.min(ECART, 0.5) : ECART);
export function reculer(x, y, d) { const a = auBord(x, y), E_ = ecartEn(x, y); if (!ECART || a >= E_ || a < 0.01) return null; const px = clampE(x, ESTRADE.x, ESTRADE.x + ESTRADE.w), py = clampE(y, ESTRADE.y, ESTRADE.y + ESTRADE.h), k = Math.min(d, E_ - a) / a, nx = x + (x - px) * k, ny = y + (y - py) * k; return libre(nx, ny) ? [nx, ny] : null; }
const clampE = (v, a, b) => (v < a ? a : v > b ? b : v);

/* ── LA COLLISION ── un point (les pieds) et sa marge. */
const R0 = 0.28, dansR = (R, x, y, m) => x > R.x - m && x < R.x + R.w + m && y > R.y - m && y < R.y + R.h + m;
const BLOCS = [...VANTAUX.map((v) => ({ x: v.x, y: v.y, w: v.l, h: v.e })), ...STALLES, ...CLOTURE, AUTEL, BRULOIR, { x: LUTRIN.x - 0.35, y: LUTRIN.y - 0.3, w: 0.7, h: 0.6 }, { x: HORLOGE.x - 2.7, y: HORLOGE.y, w: 5.4, h: 1.7 }, { x: MADONE.x - 0.7, y: MADONE.y - 0.6, w: 1.4, h: 0.9 }, ...PRIE.map((p) => ({ x: p.x + 0.15, y: p.y - 0.42, w: 0.62, h: 0.84 }))], CH = CHAISES.map((c) => ({ x: c.x - 0.36, y: c.y - 0.36, w: 0.72, h: 0.72 }));
export function dedans(x, y, m = R0) {
  if (Math.abs(y - PORTE.y) < PORTE.l / 2 - 0.1 - m && x > PORTE.x - PORTE.mur && x < PORTE.x + 1) return true;   // le seuil du grand portail, dans l'épaisseur du mur
  if (x >= CROISEE.x0 + 0.5 + m && x <= CROISEE.x1 - 0.5 - m && y >= BRAS.n + 0.75 + m && y <= BRAS.s - (Math.abs(x - PORTE_SUD.x) < 2.2 - m ? 0.25 : 1.2) - m) return true; if (y < COTES.n + 0.55 + m || y > COTES.s - 0.58 - m || x < OUEST + 0.35 + m) return false;
  return x <= ABSIDE.x ? true : Math.hypot(x - ABSIDE.x, y - AXE) < ABSIDE.R * 0.951 - 0.35 - m;
}
/* 2026-12-26 — ce qui arrête un regard vers le haut : les murs et les piles, pas les meubles. La cuve baptismale, à hauteur de genou, cachait saint Jean-Baptiste à l'invite « Regarder la statue ». */
export const leve = (x, y) => dedans(x, y) && ![PILES_N, PILES_S].some((P) => P.some(([a, b]) => Math.hypot(x - a, (y - b) * 1.15) < rayonPile(a) + R0 * 0.8));
/* 2026-12-27 — LA BASE DU PILIER ARRÊTE LE PAS (Guillaume : « vérifier les collisions avec les piliers »). On arrêtait un cercle aplati au ras du fût : le socle sculpté, à HUIT PANS et une fois et demie plus large
   (`base`, tools/blender/nef.py : un sommet sur chaque axe, rayon 1,5 r), on marchait dedans, d'une demi-case à la croisée. `r` est celui de Blender : 0,85 ; à la croisée 0,85 × 1,3 au nord, 1,25 au sud (la pile coupée
   de la vue du dessus, plus forte que celle de la 3D) ; 0,68 au rond-point de l'abside. Le REGARD (`voir`) garde les fûts : un socle à hauteur de genou ne cache rien. */
const C8 = Math.cos(Math.PI / 8), S8 = Math.sin(Math.PI / 8);
export const rayonBase = (x, y) => (!estCroisee(x) ? 0.85 : y === VAISSEAU.s ? 1.25 : 0.85 * 1.3);
export const dansBase = (x, y, a, b, r, m = R0 * 0.8) => { const u = Math.abs(x - a), v = Math.abs(y - b); return Math.max(u * C8 + v * S8, u * S8 + v * C8) < 1.5 * r * C8 + m; };
export const voir = (x, y) => libre(x, y, false, true);
export function libre(x, y, chaises = true, regard = false) {
  if (!dedans(x, y)) return false; for (const P of [PILES_N, PILES_S]) for (const [a, b] of P) if (regard ? Math.hypot(x - a, (y - b) * 1.15) < rayonPile(a) + R0 * 0.8 : dansBase(x, y, a, b, rayonBase(a, b))) return false;
  const A = polyAbside(ABSIDE.r); for (let i = 1; i < 5; i++) if (regard ? Math.hypot(x - A[i][0], y - A[i][1]) < 0.62 + R0 * 0.8 : dansBase(x, y, A[i][0], A[i][1], 0.68)) return false; if (Math.hypot(x - FONTS.x, y - FONTS.y) < FONTS.r + R0) return false;
  for (const b of BLOCS) if (dansR(b, x, y, R0 * 0.8)) return false; if (POSEE && dansR(ESTRADE, x, y, R0 * 0.8)) return false; if (chaises) for (const b of CH) if (dansR(b, x, y, 0.12)) return false; return true;
}
const dispo = (x, y) => libre(x, y);
/* Un pas : on glisse le long de ce qui bloque, et on contourne le coin d'une pile sans s'y arrêter. */
export function pas(x, y, dx, dy) {
  const libre = ECART ? (a, b) => dispo(a, b) && (auBord(a, b) >= ecartEn(a, b) || auBord(a, b) >= auBord(x, y) - 1e-6) : dispo;
  if (POSEE && !libre(x, y) && dansR(ESTRADE, x, y, R0)) { const nx = x + dx, ny = y + dy; return dedans(nx, ny) ? [nx, ny] : [x, y]; }      // l'estrade s'est montée sous quelqu'un, au matin : il en descend librement
  const n = Math.max(1, Math.ceil(Math.hypot(dx, dy) / 0.12)); dx /= n; dy /= n; for (let i = 0; i < n; i++) { if (libre(x + dx, y + dy)) { x += dx; y += dy; continue; } if (dx && libre(x + dx, y)) { x += dx; continue; } if (dy && libre(x, y + dy)) { y += dy; continue; } const v = Math.hypot(dx, dy); let ok = false; for (const s of [1, -1]) { const ex = dy ? s * v * 0.8 : 0, ey = dx ? s * v * 0.8 : 0; if (libre(x + ex, y + ey) && libre(x + ex * 4 + dx * 2, y + ey * 4 + dy * 2)) { x += ex; y += ey; ok = true; break; } } if (!ok) break; } return [x, y];
}

/* ── LE LABYRINTHE ── onze anneaux : une seule voie, sans embranchement, qui passe partout avant d'arriver au centre. */
export const rayonLaby = (a) => LABY.r * (1 - (a - 0.5) / (LABY.n + 2.4));
/* Pas le dessin exact de Chartres : ce qui compte est qu'il soit UNE voie, qu'elle passe une fois et une seule sur chaque quart de chaque anneau, et que
   les demi-tours se fassent sur les quatre axes. On la cherche une fois (elle est vérifiée par `verify-nef`). Rend la suite des (anneau, quart). */
let TOURS = null;
export function voie() {
  if (TOURS) return TOURS; const N = LABY.n, vu = Array.from({ length: N + 1 }, () => [0, 0, 0, 0]); let essais = 0;
  /* le chemin entre par l'anneau 5 et finit par l'anneau 11 (le plus proche du centre), au bord ouest (entre les quarts 3 et 0). */
  const suite = [[5, 0]]; vu[5][0] = 1; let sens = 1;
  const va = (a, q, s, n) => {
    if (n === N * 4) return a === N && ((s > 0 && q === 3) || (s < 0 && q === 0)); if (++essais > 400000) return false; const L = [], bord = (s > 0 && q === 3) || (s < 0 && q === 0);
    const q2 = q + s; if (!bord && !vu[a][q2]) L.push([a, q2, s]); for (const da of [1, -1]) { const b = a + da; if (b >= 1 && b <= N && !vu[b][q]) L.push([b, q, -s]); }
    /* on tourne plus volontiers qu'on ne fait demi-tour, mais pas toujours : de grands arcs et des virages, comme sur la pierre */
    const h = (a * 7 + q * 13 + n * 5) % 5; if (h > 2 && L.length > 1) L.push(L.shift()); for (const [b, r, t] of L) { vu[b][r] = 1; suite.push([b, r, t]); if (va(b, r, t, n + 1)) return true; suite.pop(); vu[b][r] = 0; } return false;
  };
  va(5, 0, sens, 1); return (TOURS = suite.map(([a, q, s], i) => [a, q, i ? s : 1]));
}
/* La même voie en points (tous les ~0,1), de l'entrée au centre. L'angle 0 est l'ouest ; il croît par le nord. */
let FIL = null;
export function fil() {
  if (FIL) return FIL; const P = [], V = voie(), A = (a, th) => { const r = rayonLaby(a); return [LABY.x - r * Math.cos(th), LABY.y - r * Math.sin(th)]; }, e = 0.055; P.push([LABY.x - LABY.r - 0.7, LABY.y - 0.12], [LABY.x - LABY.r, LABY.y - 0.12]); { const r = rayonLaby(5); for (let x = LABY.r; x > r; x -= 0.1) P.push([LABY.x - x, LABY.y - 0.12]); }
  V.forEach(([a, q, s], i) => { const r = rayonLaby(a), pv = V[i - 1], nx = V[i + 1], m0 = pv && pv[0] !== a, m1 = nx && nx[0] !== a, ma = Math.min(0.5, 0.2 / r + e); let t0 = (s > 0 ? q : q + 1) * Math.PI / 2, t1 = (s > 0 ? q + 1 : q) * Math.PI / 2; const sort = (t) => Math.abs(((t / (Math.PI / 2)) % 4)) < 1e-6; if (m0 || sort(t0)) t0 += s * ma; if (m1 || sort(t1)) t1 -= s * ma; const n = Math.max(2, Math.ceil(Math.abs(t1 - t0) * r / 0.1)); for (let j = 0; j <= n; j++) P.push(A(a, t0 + (t1 - t0) * j / n)); });
  const [ax, ay] = P[P.length - 1]; for (let j = 1; j <= 8; j++) P.push([ax + (LABY.x - ax) * j / 8, ay + (LABY.y - ay) * j / 8]); let L = 0; FIL = P.map((p, i) => { if (i) L += Math.hypot(p[0] - P[i - 1][0], p[1] - P[i - 1][1]); return [p[0], p[1], L]; }); return FIL;
}
export const longueurFil = () => { const F = fil(); return F[F.length - 1][2]; };
export function surFil(s) { const F = fil(); let a = 0, b = F.length - 1; while (b - a > 1) { const m = (a + b) >> 1; if (F[m][2] <= s) a = m; else b = m; } const d = F[b][2] - F[a][2] || 1, u = Math.max(0, Math.min(1, (s - F[a][2]) / d)); return [F[a][0] + (F[b][0] - F[a][0]) * u, F[a][1] + (F[b][1] - F[a][1]) * u, F[b][0] - F[a][0], F[b][1] - F[a][1]]; }

/* ── LE SOLEIL ── d'où il vient, à chaque heure peinte (`tools/blender/nef.py`) : [heure, vers l'est (−1) ou l'ouest (+1), hauteur]. Il éclaire par le sud. */
export const HEURES = [7, 9, 11, 13, 15, 17, 19];
export const soleil = (h) => { const u = (h - 13) / 6; return [-u * 1.15, 1, 0.7 + 1.7 * Math.sqrt(Math.max(0, 1 - u * u * 0.96))]; };   // le vecteur VERS le soleil (l'est est à droite : le matin vient de là). À midi les couleurs tombent au milieu de la nef ; matin et soir elles montent au mur
/* Les deux images à fondre, et leur part. */
export function lumiere(h) { if (h <= HEURES[0]) return [[0, 1]]; const n = HEURES.length - 1; if (h >= HEURES[n]) return [[n, 1]]; let i = 0; while (h > HEURES[i + 1]) i++; const u = (h - HEURES[i]) / (HEURES[i + 1] - HEURES[i]); return [[i, 1 - u], [i + 1, u]]; }

/* ── OÙ EST L'OREILLE ── (pour `orgueSon.ecouter`) : le lieu et le facteur de distance à l'orgue. */
export function oreille(x, y) { const d = Math.hypot(x - ORGUE.x, y - VAISSEAU.n - 1); if (x > CHOEUR.x0 + 1) return ["choeur", 1 - Math.min(0.2, (x - 57) / 110)]; if (y < VAISSEAU.n - 0.6 && !(x > CROISEE.x0 && x < CROISEE.x1)) return ["bascote", 1]; return ["nef", Math.max(0.72, 1.12 - d / 95)]; }
