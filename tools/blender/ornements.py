"""
 ornements.py — LES ZONES NUES DE LA CATHÉDRALE, HABILLÉES (2026-12-27, choix de Guillaume sur maquettes : docs/chantiers/cathedrale-zones-nues.md)
 Exécuté DANS nef.py (globals partagés), avant qu'il ne pose la maison. Trois choses :
   le mur du bras SUD (`sud_laon`) : une grande arche autour de la porte, une arcature et son banc de chaque côté, un passage, cinq lancettes sous la rose. Le modèle : le bras nord de Laon ;
   le bas-côté SUD (`arcature`, `banc`) : l'arcature trilobée de Saint-Jean de Châlons (Viollet-le-Duc, « Arcature », fig. 5), peinte comme à la Sainte-Chapelle, sur un banc de pierre continu où l'on s'assoit ;
   le bas de l'horloge (`horl_cal`) : le calendrier de la vallée, d'après l'horloge de Lund. Son aiguille est au jeu (nefArt.js) : elle suit le mois.
 Les repères : le mur en y = 0, l'église vers −Y.
"""
LE = PL["CROISEE"]["x1"] - PL["CROISEE"]["x0"]; LB = LE - 1.0; DB = LB / 2; YF = -1.05
LANCETTES = [-DB + (i + .5) * LB / 5 for i in range(5)]; BAIES_S = [ogive(x, 1.06, 8.75, 11.7, 12.75, 10) for x in LANCETTES]      # les trous à percer dans le mur (`rose(…, trous=BAIES_S)`)
# Pour la vue en 3D (`maille`), le détail est déjà PEINT par les panoramas : on ne lui donne que les volumes. Sans cela l'arcature pesait un million de triangles, trois fois l'église entière.
LEGER = MODE == "maille"
def fil_(Q, r, m, ferme=False): return tube(Q[::2] + ([Q[-1]] if len(Q) % 2 == 0 and not ferme else []) if LEGER and len(Q) > 12 else Q, r, m, ferme, 0 if LEGER else 2)
def fleur_(mt, r, m, n=6): return None if LEGER else fleuron(mt, r, m, n)
def trilobe(x, l, z0, zi, n=9):                       # l'arc de Châlons : deux petits lobes, un grand au-dessus
    r1, c1, r2, zc = .262 * l, .238 * l, .285 * l, zi + .235 * l; a1 = math.acos(max(-1, min(1, (c1 - r2 * .965) / r1))); P1 = [(x - c1 - r1 * math.cos(a), zi + r1 * math.sin(a)) for a in [(math.pi - a1) * i / n for i in range(n + 1)]]
    a0 = -.26; P2 = [(x - r2 * math.cos(a), zc + r2 * math.sin(a)) for a in [a0 + (math.pi / 2 - a0) * i / n for i in range(n + 1)]]; g = [(x - l / 2, z0)] + P1 + P2; return g + [(2 * x - p, q) for p, q in g[::-1][1:]]
def plein(x, l, z0, zi, n=16): return [(x - l / 2, z0)] + [(x - l / 2 * math.cos(math.pi * i / n), zi + l / 2 * math.sin(math.pi * i / n)) for i in range(n + 1)] + [(x + l / 2, z0)]
def colonnette(x, y, z0, z1, r, m="pierre_l", cap=.26):
    tour([(r * 1.9, z0), (r * 1.9, z0 + .07), (r * 1.55, z0 + .09), (r * 1.75, z0 + .125), (r * 1.25, z0 + .155), (r * 1.45, z0 + .185), (r, z0 + .21), (r, z1 - cap)], m, x, y, 7 if LEGER else 16); feuilles(x, y, z1 - cap, r * 1.05, 7, cap * .62, m)
def banc(x0, x1, y, h=.45, p=.46):
    boite(x0, x1, y - p + .05, y, 0, h - .09, "pierre_l", .015); fil_([(x0, y - p + .05, h - .10), (x1, y - p + .05, h - .10)], .035, "pierre_l"); boite(x0, x1, y - p, y, h - .08, h, "pierre_l", .025)
def cordon(x0, x1, y, z, h=.16, p=.18): boite(x0, x1, y - p, y, z + h * .45, z + h, "pierre_l", .02); fil_([(x0, y - p * .72, z + h * .30), (x1, y - p * .72, z + h * .30)], h * .28, "pierre_l")
def arcature(x0, x1, n, y=0, z0=.45, zi=1.72, genre="trilobe", peint=False, zc=None):
    l = (x1 - x0) / n; e = -.27; lo = l * .86; zt = zc or zi + l * .62 + .10; f = trilobe if genre == "trilobe" else plein; ar = [f(x0 + (i + .5) * l, lo, zi - .02, zi + .02) for i in range(n)]
    plaque([(x0, zi - .01), (x1, zi - .01), (x1, zt), (x0, zt)], [], -.02, .04, "pierre_o" if not peint else "p_ocre")
    pts = [(x0, zi)]                                  # le plat des arcs : un seul contour, ouvert en bas entre les colonnettes
    for a in ar: pts += a
    pts += [(x1, zi), (x1, zt), (x0, zt)]; plaque(pts, [], e + .02, .17, "pierre_l", .008)
    for a in ar: fil_([(p, e - .058, q) for p, q in a], .034, "pierre_l"); fil_([(p, e + .115, q) for p, q in a], .026, "p_or" if peint else "pierre_l")
    r = .068 if genre == "trilobe" else .105
    for i in range(n + 1): colonnette(x0 + i * l, e, z0, zi, r, "pierre_l", .27 if genre == "trilobe" else .36)
    boite(x0, x1, e - .06, 0, zt, zt + .02, "pierre_l"); cordon(x0, x1, 0, zt, .17, .42)
    if genre == "trilobe":
        for i in range(n + 1):
            if 0 < i < n: fleur_(Matrix.Translation((x0 + i * l, e - .085, zi + l * .47)), .10, "p_or" if peint else "pierre_l", 5)
    else: [fleur_(Matrix.Translation((x0 + (i + .25) * l / 2, -.44, zt + .10)), .085, "pierre_l", 4) for i in range(2 * n)]
    if peint:                                         # à la Sainte-Chapelle : un fond de couleur par arc, un semis d'or, une draperie feinte
        for i in range(n):
            x = x0 + (i + .5) * l; c = ("p_azur", "p_rouge")[i % 2]; boite(x - lo * .49, x + lo * .49, -.10, -.075, z0 + .02, zt - .02, c)
            for a in range(4):
                for b in range(3 if a % 2 == 0 else 2): fleur_(Matrix.Translation((x + (b - (1 if a % 2 == 0 else .5)) * l * .27, -.108, z0 + .62 + a * .27)), .062, "p_orvif", 6)
            None if LEGER else boite(x - lo * .46, x + lo * .46, -.115, -.08, z0 + .02, z0 + .40, "p_ocre"); [fil_([(x - lo * .46 + lo * .92 * j / 5, -.120, z0 + .40), (x - lo * .46 + lo * .92 * (j + .5) / 5, -.120, z0 + .30), (x - lo * .46 + lo * .92 * (j + 1) / 5, -.120, z0 + .40)], .012, "p_rouge") for j in range(0 if LEGER else 5)]; None if LEGER else boite(x - lo * .46, x + lo * .46, -.122, -.08, z0 + .06, z0 + .10, "p_rouge")

# ── LE MUR DU BRAS SUD ── x au milieu de la porte
def avant_corps(z, ep, larg, zi, za):                 # le mur bas qui s'avance, percé d'une grande arche où la porte recule
    plaque([(-LE / 2, 0), (-larg / 2, 0)] + ogive(0, larg, 0, zi, za, 16)[1:-1] + [(larg / 2, 0), (LE / 2, 0), (LE / 2, z), (-LE / 2, z)], [], -ep / 2, ep, "pierre")
    for e, r, y in ((.02, .10, -ep - .02), (.22, .075, -ep - .05), (.42, .055, -ep - .03), (-.13, .08, -ep + .16), (-.24, .06, -ep + .32)): moulure(0, larg, zi, zi, za, y, r, e=e)
    for s in (-1, 1):
        for q, y in ((larg / 2 + .04, -ep - .07), (larg / 2 - .13, -ep + .14), (larg / 2 - .24, -ep + .32)): colonnette(s * q, y, .28, zi + .06, .075, cap=.40)
        boite(s * (larg / 2) - .24, s * (larg / 2) + .24, -ep - .20, -.05, 0, .28, "pierre_l", .03)
def saints_porte(x, y, z=3.35):
    for s in (-1, 1): socle(s * x, y - .42, z, .44); statue(s * x, y - .44, z, 2.3, *peinte("catherine" if s > 0 else "nicolas")); dais(s * x, y - .40, z + 2.65, .46, 1.0)
def bas_sud():
    avant_corps(7.7, .62, 4.5, 3.9, 6.9); saints_porte(3.95, -.62)
    for s in (-1, 1): n0 = len(G[DANS[0]]); a, b = 2.86, DB - .02; banc(min(s * a, s * b), max(s * a, s * b), -.62); arcature(min(s * a, s * b), max(s * a, s * b), 3, 0, zi=1.55); [setattr(o, "matrix_basis", tr(0, -.62) @ o.matrix_basis) for o in G[DANS[0]][n0 + 3:]]
    cordon(-DB, DB, -.62, 7.7, .24, .16); [fleur_(Matrix.Translation((-DB + .25 + i * .5, -.66, 7.52)), .15, "pierre_l", 5) for i in range(int(LB / .5))]
def sud_laon():                                       # la grande arche, le passage, les cinq lancettes derrière leur claire-voie
    bas_sud(); n = 5; p = LB / n; X = [-DB + (i + .5) * p for i in range(n)]; H_ = [12.35, 12.75, 13.0, 12.75, 12.35]
    for i, x in enumerate(X): carreau(x - .56, x + .56, 8.6, 12.85, .30, f"h{(0, 1, 2, 1, 0)[i]}"); moulure(x, 1.06, 8.75, 11.7, 12.75, -.02, .06, e=.05)
    ar = [ogive(x, p * .80, 11.6, 11.62, 13.15, 10) for x in X]; pts = [(-DB, 11.6)]
    for a in ar: pts += a
    plaque(pts + [(DB, 11.6), (DB, 13.75), (-DB, 13.75)], [], -.50, .20, "pierre_l", .01)
    for a in ar: fil_([(q, -.61, z) for q, z in a], .055, "pierre_l"); fil_([(q, -.44, z) for q, z in a], .05, "pierre_l")
    for i in range(n + 1): colonnette(-DB + i * p, -.50, 8.0, 11.62, .095, cap=.40)
    for i in range(1, n): fleur_(Matrix.Translation((-DB + i * p, -.62, 12.75)), .20, "pierre_l", 6)
    boite(-DB, DB, -.62, 0, 7.93, 8.0, "pierre_l", .02); cordon(-DB, DB, 0, 13.75, .26, .72); [fleur_(Matrix.Translation((-DB + .22 + i * .44, -.66, 13.68)), .13, "pierre_l", 5) for i in range(int(LB / .44))]

# ── LE BAS DE L'HORLOGE ── la face du meuble en −1,05
def horl_cal():
    w, z0, z1 = 2.0, .42, 2.84; zc = (z0 + z1) / 2; carreau(-w, w, z0, z1, YF - .0, "calend"); k = 4.0 / 2000; r = 560 * k; [fil_([(a, YF - .02, b) for a, b in cercle(0, zc, q, 64)], e, "or", True) for q, e in ((r + .02, .045), (.392, .022))]; fil_([(-w, YF, z0), (w, YF, z0), (w, YF, z1), (-w, YF, z1)], .05, "or", True)
    for s in (-1, 1): [fleur_(Matrix.Translation((s * (w + .10), YF + .06, z0 + .25 + i * .48)), .08, "or", 6) for i in range(5)]

# ── LE BAS-CÔTÉ SUD ── une travée, posée neuf fois. x de 0 à T
def arcs_sud(): banc(.22, T - .22, 0, .45, .52); arcature(.30, T - .30, 6, zi=1.72, peint=True, zc=2.52)
