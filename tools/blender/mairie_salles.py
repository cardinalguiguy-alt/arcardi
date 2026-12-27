# mairie_salles.py — LES AUTRES PIÈCES DE L'HÔTEL DE VILLE (2026-12-27), lues par `mairie.py` (mêmes matières, mêmes briques). Pas un module : `exec`.
# La salle des mariages et du conseil d'après Sèvres (estrade, longue table, médaillon, deux blocs de chaises), la salle des plans, l'antichambre et la porte du maire, le vestibule.
# Chaque pièce : un mur du NORD entier, qu'on voit ; les trois autres coupés à la hauteur du genou, comme dans une maison de poupée. Un groupe = une image du jeu (`JEU`, en bas).
SA = PL["SALLES"]; Yb = lambda y: H - y; HS = Z["salle"]; g_ = random.Random(3)
mat("parq_m", "#c89458", .30, im="sol-mariages.png"); mat("parq_p", "#a87448", .42, im="sol-plans.png"); mat("dam_a", "#d9ccb0", .24, im="sol-antichambre.png"); mat("dam_v", "#d9ccb0", .28, im="sol-vestibule.png"); mat("tapis", "#8f2630", .95, im="tapis.png")
mat("mur_m", "#e9dcc0", .85, c2="#dccba8", ech=2, genre="peint"); mat("mur_p", "#8c9a86", .85, c2="#7b8a77", ech=2, genre="peint"); mat("mur_a", "#7a2a30", .85, c2="#6a2027", ech=2, genre="peint"); mat("vitre", "#dfeeff", .2, emi=("#e6f1ff", 2.6, .05)); mat("rideau", "#8f2630", .9, c2="#6e1a23", ech=5); mat("cuir", "#5a1c20", .42, c2="#44120f", ech=5); mat("cuir_v", "#24503f", .45, c2="#1a3d30", ech=5); mat("bleu_p", "#33508c", .8); mat("verre", "#cfe6ee", .1); mat("paille", "#b98f55", .95, c2="#9a733f", ech=9); mat("ardoise", "#3a4550", .6)
def plan_uv(x0, x1, y0, y1, z, m):                         # un sol à image : (x, y) du plan, le nord en haut de l'image
    bm = bmesh.new(); uv = bm.loops.layers.uv.new("uv"); f = bm.faces.new([bm.verts.new(p) for p in ((x0, Yb(y1), z), (x1, Yb(y1), z), (x1, Yb(y0), z), (x0, Yb(y0), z))])
    for l, c in zip(f.loops, ((0, 0), (1, 0), (1, 1), (0, 1))): l[uv].uv = c
    return lie(bm, m)
B = lambda x0, x1, y0, y1, z0, z1, m, bis=0.0: boite(x0, x1, Yb(y1), Yb(y0), z0, z1, m, bis)      # une boîte en coordonnées du PLAN (y vers le sud)
def mur_nord(x0, x1, y, m, bois, bois_f, trous=(), lb=2.0, haut=HS):      # le mur du fond : lambris à panneaux, champ peint, cadres de moulure, corniche ; `trous` : les intervalles qu'une fenêtre ou une porte occupe
    B(x0 - .5, x1 + .5, y - .5, y, 0, haut, m); B(x0 - .55, x1 + .55, y - .55, y + .02, haut, haut + .06, "coupe"); L = [x0] + [v for t in sorted(trous) for v in t] + [x1]
    for a, b in zip(L[::2], L[1::2]):
        if b - a < .12: continue
        B(a, b, y, y + .07, 0, lb, bois); B(a, b, y, y + .16, 0, .32, bois_f, .02); B(a, b, y, y + .20, lb - .06, lb + .06, bois, .03); n = max(1, round((b - a) / 1.15))
        for i in range(n): p, q = a + (b - a) * (i + .10) / n, a + (b - a) * (i + .90) / n; B(p, q, y, y + .13, .46, lb - .22, bois, .02); B(p + .12, q - .12, y, y + .17, .60, lb - .36, bois_f, .03)
        k = max(1, round((b - a) / 2.6))
        for i in range(k):
            p, q = a + (b - a) * (i + .06) / k, a + (b - a) * (i + .94) / k
            if q - p > .7: [tube([(p + e, Yb(y) - .03, lb + .36 + e), (q - e, Yb(y) - .03, lb + .36 + e), (q - e, Yb(y) - .03, haut - .72 - e), (p + e, Yb(y) - .03, haut - .72 - e)], r_, c_, True) for e, r_, c_ in ((0, .035, "creme"), (.14, .014, "or"))]
    B(x0, x1, y, y + .10, haut - .52, haut - .38, "creme"); B(x0, x1, y, y + .22, haut - .38, haut - .20, "creme", .04); B(x0, x1, y, y + .34, haut - .20, haut, "creme", .03); [B(x0 + .1 + i * .3, x0 + .24 + i * .3, y, y + .19, haut - .52, haut - .40, "creme") for i in range(int((x1 - x0) / .3))]
def muret(x0, x1, y0, y1, bois="noyer_f"): B(x0, x1, y0, y1, 0, Z["coupe"], bois); B(x0 - .03, x1 + .03, y0 - .03, y1 + .03, Z["coupe"], Z["coupe"] + .06, "coupe")
def fenetre(x, l, y, z0, z1, rid="rideau"):                # une haute fenêtre à petits carreaux, son embrasure, ses rideaux retenus
    a = l / 2; B(x - a, x + a, y - .44, y - .40, z0, z1, "vitre"); B(x - a - .16, x + a + .16, y - .05, y + .12, z1, z1 + .20, "creme", .03); B(x - a - .22, x + a + .22, y - .05, y + .24, z0 - .14, z0, "creme", .03); [B(x + s * a - .08, x + s * a + .08, y - .30, y + .10, z0, z1, "creme", .02) for s in (-1, 1)]
    B(x - .05, x + .05, y - .05, y + .03, z0, z1, "creme"); [B(x - a, x + a, y - .04, y + .02, z0 + (z1 - z0) * k / 4 - .025, z0 + (z1 - z0) * k / 4 + .025, "creme") for k in (1, 2, 3)]; [B(x + s * a / 2 - .02, x + s * a / 2 + .02, y - .04, y + .01, z0, z1, "creme") for s in (-1, 1)]
    tube([(x - a - .42, Yb(y) - .26, z1 + .18), (x + a + .42, Yb(y) - .26, z1 + .18)], .035, "laiton"); [boule(x + s * (a + .44), Yb(y) - .26, z1 + .18, .06, "laiton") for s in (-1, 1)]
    for s in (-1, 1):                                      # un rideau : une nappe plissée, serrée par son embrasse aux deux tiers
        bm = bmesh.new(); R_ = []
        for j in range(15):
            t = j / 14; zz = z1 + .16 - (z1 - z0 + .52) * t; ser = 1 - .52 * math.exp(-((t - .62) / .16) ** 2) - .22 * max(0, t - .62); R_.append([bm.verts.new((x + s * (a + .38 - .62 * ser * u), Yb(y) - .22 - .05 * math.sin(u * 22 + t), zz)) for u in (k / 18 for k in range(19))])
        for p, q in zip(R_, R_[1:]): [bm.faces.new((p[k], p[k + 1], q[k + 1], q[k])) for k in range(18)]
        lie(bm, rid, lisse=True); tz = z1 + .16 - (z1 - z0 + .52) * .62; tube([(x + s * (a + .40), Yb(y) - .16, tz + .04), (x + s * (a + .22), Yb(y) - .31, tz - .03), (x + s * (a + .02), Yb(y) - .22, tz + .02)], .03, "or")
def applique(x, y, z):                                     # une applique à deux globes
    boule(x, Yb(y) - .05, z, .10, "laiton", (1, .5, 1.5)); [(tube([(x, Yb(y) - .06, z), (x + s * .14, Yb(y) - .22, z - .06), (x + s * .22, Yb(y) - .24, z + .08)], .02, "laiton"), boule(x + s * .22, Yb(y) - .24, z + .20, .115, "globe")) for s in (-1, 1)]; LAMPES.append((x, y + .55, z + .1, 34))
LAMPES = []
def lyre_or(x, yb, z, k, m="or"):                          # la lyre de la façade, en relief
    for s in (-1, 1): tube([(x + s * .10 * k, yb, z - .62 * k), (x + s * .46 * k, yb, z - .36 * k), (x + s * .48 * k, yb, z + .06 * k), (x + s * .28 * k, yb, z + .38 * k), (x + s * .40 * k, yb, z + .78 * k)], .055 * k, m)
    tube([(x - .40 * k, yb, z + .46 * k), (x + .40 * k, yb, z + .46 * k)], .045 * k, m); [tube([(x + q * k, yb, z + .46 * k), (x + q * .7 * k, yb, z - .52 * k)], .013 * k, m) for q in (-.15, 0, .15)]; tube([(x - .24 * k, yb, z - .66 * k), (x + .24 * k, yb, z - .66 * k)], .06 * k, m)

# ═══ LA SALLE DES MARIAGES ET DU CONSEIL ═════════════════════════════════════
s = SA["mariages"]; x0, y0, x1, y1 = s["x"], s["y"], s["x"] + s["w"], s["y"] + s["h"]; xm = 6.5; ES = PL["ESTRADE"]; TC = PL["TABLE_CONSEIL"]
groupe("fond_mariages"); plan_uv(x0, x1, y0, y1, 0, "parq_m"); mur_nord(x0, x1, y0, "mur_m", "chene", "noyer", trous=((2.05, 3.75), (9.25, 10.95)), lb=2.2); [fenetre(x, 1.4, y0, 1.35, 4.35) for x in (2.9, 10.1)]
[B(a, b, y0, y0 + .16, 0, 1.2, "chene", .02) for a, b in ((2.05, 3.75), (9.25, 10.95))]
muret(x0 - .5, x0, y0, y1 + .4); muret(x1, x1 + .42, y0, 24.2); B(x1, x1 + 1.6, 24.4, 27.6, -.05, -.003, "marbre")
B(ES["x"], ES["x"] + ES["w"], ES["y"], ES["y"] + ES["h"], 0, ES["z"], "noyer", .02); B(ES["x"] + .14, ES["x"] + ES["w"] - .14, ES["y"], ES["y"] + ES["h"] - .14, ES["z"], ES["z"] + .012, "rouge"); B(ES["x"] - .0, ES["x"] + ES["w"], ES["y"] + ES["h"] - .02, ES["y"] + ES["h"] + .02, ES["z"] - .05, ES["z"] + .02, "laiton")
B(xm - .72, xm + .72, ES["y"] + ES["h"], y1 - .7, .0, .02, "rouge"); [B(xm + q - .035, xm + q + .035, ES["y"] + ES["h"], y1 - .7, 0, .026, "or") for q in (-.62, .62)]      # le tapis de l'allée
tour([(.0, 0), (.96, .02), (1.02, .08), (.98, .14), (.86, .16)], "or", n=48); tour([(.0, .15), (.84, .155), (.80, .17)], "bleu", n=48)
for o in G[DANS[0]][-2:]: o.matrix_world = Matrix.Translation((xm, Yb(y0) - .06, 3.75)) @ Matrix.Rotation(math.pi / 2, 4, 'X')
lyre_or(xm, Yb(y0) - .26, 3.72, .72)
for i in range(18): a = TAU * i / 18; boule(xm + .92 * math.cos(a), Yb(y0) - .20, 3.75 + .92 * math.sin(a), .045, "laiton", n=6)      # une couronne de clous dorés
def drapeau(x, y, sens, c1, c2):                           # un drapeau d'intérieur : la hampe dans son pied, l'étoffe qui retombe
    yb = Yb(y); tour([(.24, 0), (.24, .05), (.09, .12), (.06, .35)], "laiton", x, yb, 20); tube([(x, yb, .1), (x, yb, 3.3)], .035, "noyer"); boule(x, yb, 3.38, .075, "or", (1, 1, 1.5)); bm = bmesh.new(); R_ = []
    for j in range(13): t = j / 12; R_.append([bm.verts.new((x + sens * (.03 + u * (.30 + .28 * t)), yb - .04 - .07 * math.sin(u * 13 + t * 2), 3.22 - 1.95 * t - u * (.55 - .3 * t))) for u in (k / 14 for k in range(15))])
    F_ = [[bm.faces.new((p[k], p[k + 1], q[k + 1], q[k])) for k in range(14)] for p, q in zip(R_, R_[1:])]; o = lie(bm, c1, lisse=True); o.data.materials.append(M[c2]); [setattr(o.data.polygons[j * 14 + k], "material_index", 1) for j in range(12) for k in (5, 6, 7, 8)]
drapeau(4.55, y0 + .42, 1, "bleu", "creme"); drapeau(8.45, y0 + .42, -1, "vert_f", "or"); [applique(x, y0, 3.3) for x in (1.35, 11.65)]
groupe("table_conseil"); z = ES["z"] + TC["z"]; tx0, tx1, ty0, ty1 = TC["x"], TC["x"] + TC["w"], TC["y"], TC["y"] + TC["h"]
B(tx0 - .05, tx1 + .05, ty0 - .05, ty1 + .05, z - .09, z, "chene", .03); B(tx0 + .12, tx1 - .12, ty1 - .12, ty1 - .06, ES["z"], z - .09, "chene"); [B(a, b, ty0 + .06, ty1 - .06, ES["z"], z - .09, "chene", .02) for a, b in ((tx0 + .1, tx0 + .3), (tx1 - .3, tx1 - .1))]; n = 6
for i in range(n): a, b = tx0 + .18 + (TC["w"] - .36) * (i + .06) / n, tx0 + .18 + (TC["w"] - .36) * (i + .94) / n; B(a, b, ty1 - .08, ty1 - .02, ES["z"] + .10, z - .18, "chene", .02); B(a + .12, b - .12, ty1 - .03, ty1 + .01, ES["z"] + .20, z - .28, "noyer", .02)
B(tx0 + .5, tx1 - .5, ty0 + .02, ty1 - .10, z, z + .008, "cuir_v"); B(xm - .42, xm + .42, ty0 + .20, ty1 - .22, z + .01, z + .07, "rouge", .015); B(xm - .38, xm + .38, ty0 + .23, ty1 - .25, z + .07, z + .09, "papier"); [tube([(xm - .30 + (k // 5) * .40, Yb(ty0 + .32 + (k % 5) * .06), z + .093), (xm - .06 + (k // 5) * .40, Yb(ty0 + .32 + (k % 5) * .06), z + .093)], .005, "noir") for k in range(10)]
for x in (4.3, 8.7): B(x - .22, x + .22, ty0 + .3, ty0 + .62, z + .01, z + .025, "papier"); tour([(.055, 0), (.06, .02), (.05, .07), (.0, .075)], "noir", x + .38, Yb(ty0 + .42), 14).location.z = z; tube([(x + .38, Yb(ty0 + .42), z + .06), (x + .46, Yb(ty0 + .36), z + .24)], .009, "creme")
for x in (tx0 + .38, tx1 - .38): tour([(.13, 0), (.14, .03), (.04, .08), (.03, .30), (.07, .33), (.0, .34)], "laiton", x, Yb(ty0 + .44), 18).location.z = z; boule(x, Yb(ty0 + .44), z + .45, .115, "globe"); LAMPES.append((x, ty0 + .44, z + .5, 10))
def fauteuil(x, y, zs, c="rouge"):                         # tourné vers le sud (vers nous)
    [B(x + sx * .27 - .035, x + sx * .27 + .035, y + sy * .26 - .035, y + sy * .26 + .035, zs, zs + (.42 if sy > 0 else 1.18), "noyer", .01) for sx in (-1, 1) for sy in (-1, 1)]; B(x - .31, x + .31, y - .30, y + .30, zs + .36, zs + .44, "noyer", .02); B(x - .27, x + .27, y - .24, y + .28, zs + .43, zs + .53, c, .04); B(x - .24, x + .24, y - .30, y - .22, zs + .58, zs + 1.12, c, .03); B(x - .31, x + .31, y - .31, y - .22, zs + 1.12, zs + 1.22, "noyer", .03); boule(x, Yb(y - .26), zs + 1.26, .055, "or"); [B(x + sx * .29 - .04, x + sx * .29 + .04, y - .26, y + .24, zs + .70, zs + .76, "noyer", .02) for sx in (-1, 1)]
groupe("fauteuil"); f0 = PL["FAUTEUILS"][1]; fauteuil(f0["x"], f0["y"], ES["z"])
groupe("fauteuils_"); [fauteuil(f["x"], f["y"], ES["z"]) for f in PL["FAUTEUILS"] if f is not f0]
def chaise(x, y):                                          # tournée vers le nord : on voit son dossier canné
    [B(x + sx * .22 - .028, x + sx * .22 + .028, y + sy * .21 - .028, y + sy * .21 + .028, 0, (.44 if sy < 0 else 1.02), "chene", .008) for sx in (-1, 1) for sy in (-1, 1)]; B(x - .27, x + .27, y - .25, y + .25, .42, .48, "chene", .02); B(x - .235, x + .235, y - .215, y + .20, .475, .545, "rouge", .03); B(x - .24, x + .24, y + .18, y + .24, .92, 1.04, "chene", .02); B(x - .24, x + .24, y + .19, y + .23, .56, .62, "chene", .01); B(x - .19, x + .19, y + .18, y + .235, .63, .91, "rouge", .02)
c0 = PL["CHAISES"][8]; groupe("chaise"); chaise(c0["x"], c0["y"]); groupe("chaises_"); [chaise(c["x"], c["y"]) for c in PL["CHAISES"] if c is not c0]
groupe("muret_mariages"); muret(x0 - .5, x1 + .42, y1, y1 + .45); muret(x1, x1 + .42, 27.8, y1)

# ═══ LA SALLE DES PLANS ═══════════════════════════════════════════════════════
s = SA["plans"]; x0, y0, x1, y1 = s["x"], s["y"], s["x"] + s["w"], s["y"] + s["h"]; CA_, PM, TP = PL["CASIERS"], PL["PLAN_MURAL"], PL["TABLE_PLANS"]
groupe("fond_plans"); plan_uv(x0, x1, y0, y1, 0, "parq_p"); mur_nord(x0, x1, y0, "mur_p", "noyer", "noyer_f", trous=((CA_["x"] - .1, CA_["x"] + CA_["w"] + .1),)); muret(x1, x1 + .5, y0, y1 + .4); muret(x0 - .42, x0, y0, 24.2); B(x0 - 1.6, x0, 24.4, 27.6, -.05, -.003, "marbre")
a, b, d, hc = CA_["x"], CA_["x"] + CA_["w"], CA_["h"], CA_["z"]; B(a, b, y0, y0 + .08, 0, hc, "noyer_f"); B(a - .08, b + .08, y0, y0 + d + .06, hc, hc + .14, "noyer", .04); B(a - .04, b + .04, y0, y0 + d, 0, .16, "noyer_f"); nc, nr = 6, 4      # le casier à rouleaux
[B(a + (b - a) * i / nc - .035, a + (b - a) * i / nc + .035, y0, y0 + d, .16, hc, "noyer") for i in range(nc + 1)]; zr = lambda j: .16 + 1.0 + (hc - 1.16) * j / nr
[B(a, b, y0, y0 + d, zr(j) - .03, zr(j) + .03, "noyer") for j in range(nr)]
for i in range(nc):                                        # en bas, des tiroirs ; au-dessus, des plans roulés et des registres
    p, q = a + (b - a) * i / nc + .05, a + (b - a) * (i + 1) / nc - .05
    for j in range(3): zz = .20 + j * .31; B(p, q, y0 + .1, y0 + d + .02, zz, zz + .27, "noyer", .015); B((p + q) / 2 - .16, (p + q) / 2 + .16, y0 + d, y0 + d + .035, zz + .10, zz + .18, "papier"); boule((p + q) / 2, Yb(y0 + d + .05), zz + .055, .028, "laiton", n=6)
    for j in range(nr):
        z = zr(j) + .03; hh = (hc - 1.16) / nr - .08
        if (i * 3 + j * 5) % 4 == 0:                       # des registres à dos de cuir
            u = p + .02
            while u < q - .10: e = g_.uniform(.07, .13); t = g_.uniform(.62, .95) * hh; B(u, u + e, y0 + .20, y0 + d - .06, z, z + t, g_.choice(["rouge", "cuir_v", "cuir", "bleu_p", "chene"])); B(u, u + e, y0 + d - .065, y0 + d - .05, z + t * .72, z + t * .80, "or"); u += e + .008
        else:                                              # des rouleaux, couchés, bout vers nous
            r_ = .072; L_ = [(p + r_ + .01 + k * r_ * 2.05 + (.5 * r_ if v % 2 else 0), z + r_ + v * r_ * 1.78) for v in range(3) for k in range(int((q - p - .06) / r_ / 2.05))]
            for u, w in L_:
                if g_.random() < .13 or w + r_ > z + hh: continue
                e = g_.uniform(.02, .16); o = tour([(r_, 0), (r_, .5), (r_ * .62, .5), (r_ * .62, .30)], "papier" if g_.random() < .8 else "bleu_p", n=10); o.matrix_world = Matrix.Translation((u, Yb(y0 + d - .5 - e + .02), w)) @ Matrix.Rotation(math.pi / 2, 4, 'X')
                if g_.random() < .3: o = tour([(r_ + .006, 0), (r_ + .006, .035)], "rouge", n=10); o.matrix_world = Matrix.Translation((u, Yb(y0 + d - .12 - e), w)) @ Matrix.Rotation(math.pi / 2, 4, 'X')
tube([(a - .1, Yb(y0 + d + .10), hc - .10), (b + .1, Yb(y0 + d + .10), hc - .10)], .028, "laiton"); ex_ = PL["ECHELLE"]["x"]      # la tringle et son échelle roulante
[tube([(ex_ + s_ * .24, Yb(y0 + d + .72), .04), (ex_ + s_ * .24, Yb(y0 + d + .12), hc)], .035, "chene") for s_ in (-1, 1)]; [tube([(ex_ - .24, Yb(y0 + d + .72 - .6 * k / 9), hc * k / 9), (ex_ + .24, Yb(y0 + d + .72 - .6 * k / 9), hc * k / 9)], .024, "chene") for k in range(1, 9)]
# Le grand plan de Valley Town, au mur, sous sa lampe : la même ville que la maquette
bm = bmesh.new(); uv = bm.loops.layers.uv.new("uv"); a, b, yb = PM["x"] - PM["l"] / 2, PM["x"] + PM["l"] / 2, Yb(y0) - .15; f = bm.faces.new([bm.verts.new(p) for p in ((a, yb, PM["z0"]), (b, yb, PM["z0"]), (b, yb, PM["z1"]), (a, yb, PM["z1"]))])
for l, c in zip(f.loops, ((0, 0), (1, 0), (1, 1), (0, 1))): l[uv].uv = c
lie(bm, "plan"); B(a - .14, b + .14, y0, y0 + .13, PM["z0"] - .14, PM["z1"] + .14, "noyer", .02); [B(p, q, y0 + .05, y0 + .19, r_, t, "laiton", .015) for p, q, r_, t in ((a - .06, b + .06, PM["z0"] - .06, PM["z0"]), (a - .06, b + .06, PM["z1"], PM["z1"] + .06), (a - .06, a, PM["z0"], PM["z1"]), (b, b + .06, PM["z0"], PM["z1"]))]
tube([(PM["x"], Yb(y0) - .05, PM["z1"] + .5), (PM["x"], Yb(y0) - .5, PM["z1"] + .48)], .022, "laiton"); tube([(PM["x"] - .7, Yb(y0) - .5, PM["z1"] + .44), (PM["x"] + .7, Yb(y0) - .5, PM["z1"] + .44)], .06, "cuir_v"); LAMPES.append((PM["x"], y0 + .75, PM["z1"] + .25, 40))
for k, (dx, dz) in enumerate(((-.9, .5), (.2, 1.6), (.8, .8), (-.3, 2.0))): boule(PM["x"] + dx, yb - .03, PM["z0"] + dz, .045, "rouge", n=6)
plan_uv(34.4, 41.4, 22.6, 28.6, .012, "tapis")
groupe("table_plans"); z = TP["z"]; a, b, c, d = TP["x"], TP["x"] + TP["w"], TP["y"], TP["y"] + TP["h"]; B(a - .04, b + .04, c - .04, d + .04, z - .10, z, "noyer", .03); [B(p, q, c + .10, d - .10, .06, z - .10, "noyer", .02) for p, q in ((a + .15, a + 1.25), (b - 1.25, b - .15))]
for p, q in ((a + .15, a + 1.25), (b - 1.25, b - .15)): [(B(p + .06, q - .06, d - .12, d - .06, .12 + j * .20, .29 + j * .20, "noyer_f", .015), B((p + q) / 2 - .12, (p + q) / 2 + .12, d - .07, d - .04, .19 + j * .20, .215 + j * .20, "laiton")) for j in range(3)]
B(a + .55, b - .9, c + .22, d - .28, z, z + .012, "papier"); [B(p, q, r_, t, z + .012, z + .02, "bleu_p") for p, q, r_, t in [(a + .8 + i * .5, a + 1.12 + i * .5, c + .42 + (i % 2) * .5, c + .72 + (i % 2) * .5) for i in range(5)]]; tube([(a + .7, Yb(c + 1.0), z + .02), (b - 1.1, Yb(c + 1.12), z + .02)], .012, "rouge")
for k, (u, v, l_) in enumerate(((b - .55, c + .5, .9), (b - .42, c + .75, 1.1), (b - .62, c + .98, .8))): o = tour([(.05, -l_ / 2), (.05, l_ / 2)], "papier" if k != 1 else "bleu_p", n=10); o.matrix_world = Matrix.Translation((u, Yb(v) - .2, z + .055)) @ Matrix.Rotation(math.pi / 2, 4, 'X') @ Matrix.Rotation(.1 * k, 4, 'Y')
tube([(a + .9, Yb(c + .32), z + .03), (a + 2.1, Yb(c + .26), z + .03)], .022, "chene"); tube([(a + 1.5, Yb(d - .5), z + .02), (a + 1.62, Yb(d - .62), z + .34), (a + 1.78, Yb(d - .52), z + .02)], .012, "laiton")      # la règle, le compas
tour([(.13, 0), (.14, .03), (.035, .07), (.03, .5)], "laiton", a + .3, Yb(c + .4), 16).location.z = z; tour([(.26, 0), (.10, .20), (.05, .22)], "vert_f", a + .3, Yb(c + .4), 20).location.z = z + .46; boule(a + .3, Yb(c + .4), z + .47, .09, "globe"); LAMPES.append((a + .45, c + .6, z + .5, 14))
groupe("tiroir"); t = PL["TIROIRS"][0]
def meuble_plans(t):
    a, b, c, d = t["x"], t["x"] + t["w"], t["y"], t["y"] + t["h"]; B(a, b, c, d, .08, 1.0, "noyer", .02); B(a - .04, b, c - .04, d + .04, 1.0, 1.08, "noyer", .03); [B(a + .08, b - .08, d, d + .03, .14 + j * .14, .26 + j * .14, "noyer_f", .01) for j in range(6)]; [(boule(a + (b - a) * f_, Yb(d + .04), .20 + j * .14, .02, "laiton", n=6)) for j in range(6) for f_ in (.3, .7)]
    for k in range(3): o = tour([(.06, 0), (.06, 1.2)], ("papier", "bleu_p", "papier")[k], n=10); o.matrix_world = Matrix.Translation((a + .3 + k * .15, Yb(c + 1.7 - k * .1), 1.14)) @ Matrix.Rotation(-math.pi / 2, 4, 'X')
meuble_plans(t); groupe("tiroirs_"); meuble_plans(PL["TIROIRS"][1])
groupe("pupitre"); q = PL["PUPITRE"]; a, b, c, d = q["x"], q["x"] + q["w"], q["y"], q["y"] + q["h"]; [tube([(p, Yb(c + .1), 0), (p, Yb(d - .1), 1.0)], .035, "chene") for p in (a + .2, b - .2)]; [tube([(p, Yb(d - .1), 0), (p, Yb(c + .1), 1.15)], .035, "chene") for p in (a + .2, b - .2)]; tube([(a + .2, Yb((c + d) / 2), .5), (b - .2, Yb((c + d) / 2), .5)], .03, "chene")
bm = bmesh.new(); L_ = [(a, d, .86), (b, d, .86), (b, c, 1.32), (a, c, 1.32)]; v = [bm.verts.new((x, Yb(y), z + e)) for e in (0, .06) for x, y, z in L_]; [bm.faces.new([v[i] for i in t_]) for t_ in ((3, 2, 1, 0), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7))]; lie(bm, "chene")
bm = bmesh.new(); uv = bm.loops.layers.uv.new("uv"); f = bm.faces.new([bm.verts.new((x, Yb(y), z)) for x, y, z in ((a + .3, d - .1, .985), (b - .3, d - .1, .985), (b - .3, c + .12, 1.325), (a + .3, c + .12, 1.325))]); [setattr(l[uv], "uv", k) for l, k in zip(f.loops, ((.30, .35), (.62, .35), (.62, .72), (.30, .72)))]; lie(bm, "plan")
groupe("globe"); q = PL["GLOBE"]; X_, Y_ = q["x"], Yb(q["y"]); tour([(.42, 0), (.44, .05), (.12, .12), (.09, .30), (.13, .42), (.05, .52)], "noyer", X_, Y_, 20); boule(X_, Y_, 1.02, .44, "bleu_p", n=20); [boule(X_ + dx, Y_ + dy, 1.02 + dz, r_, "vert", (1, 1, .8), 8) for dx, dy, dz, r_ in ((-.16, -.24, .10, .20), (.20, -.22, -.05, .18), (.02, -.20, .26, .15), (-.05, -.30, -.16, .13))]; tube([(X_ + .50 * math.sin(a), Y_, 1.02 + .50 * math.cos(a)) for a in (math.pi * k / 20 + .35 for k in range(21))], .025, "laiton"); tube([(X_ + .5 * math.cos(a), Y_ + .5 * math.sin(a), .98) for a in (TAU * k / 32 for k in range(32))], .02, "laiton", True)
groupe("muret_plans"); muret(x0 - .42, x1 + .5, y1, y1 + .45); muret(x0 - .42, x0, 27.8, y1)

# ═══ L'ANTICHAMBRE ET LA PORTE DU MAIRE ══════════════════════════════════════
s = SA["antichambre"]; x0, y0, x1, y1 = s["x"], s["y"], s["x"] + s["w"], s["y"] + s["h"]; PO = PL["PORTE_MAIRE"]; xp, lp, hp = PO["x"], PO["l"], 3.5
groupe("fond_antichambre"); plan_uv(x0, x1, y0, y1, 0, "dam_a"); plan_uv(xp - 2.5, xp + 2.5, 8.6, 14.6, .014, "tapis"); mur_nord(x0, x1, y0, "mur_a", "noyer", "noyer_f", trous=((xp - lp / 2 - .5, xp + lp / 2 + .5),), lb=2.0); muret(x0 - .5, x0, y0, y1 + .4); muret(x1, x1 + .5, y0, y1 + .4); B(20.4, 23.6, y1, y1 + .9, -.05, -.003, "marbre")
[(B(xp + s_ * (lp / 2 + .25) - .25, xp + s_ * (lp / 2 + .25) + .25, y0 - .02, y0 + .26, 0, hp, "noyer", .03), B(xp + s_ * (lp / 2 + .25) - .15, xp + s_ * (lp / 2 + .25) + .15, y0 + .2, y0 + .32, .4, hp - .25, "noyer_f", .03)) for s_ in (-1, 1)]; B(xp - lp / 2 - .62, xp + lp / 2 + .62, y0, y0 + .36, hp, hp + .30, "noyer", .04); B(xp - lp / 2 - .78, xp + lp / 2 + .78, y0, y0 + .48, hp + .30, hp + .42, "noyer", .03); B(xp - .85, xp + .85, y0 + .30, y0 + .40, hp + .05, hp + .25, "laiton", .01)
for s_ in (-1, 1):                                         # deux vantaux capitonnés de cuir vert, cloutés de laiton
    a, b = sorted((xp + s_ * .02, xp + s_ * lp / 2)); B(a, b, y0 - .06, y0 + .08, .03, hp, "noyer", .02); B(a + .14, b - .14, y0 + .06, y0 + .13, .32, hp - .16, "cuir_v", .04); nx_, nz_ = 5, 12
    for i in range(nx_):
        for j in range(nz_): u, w = a + .14 + (b - a - .28) * (i + (.75 if j % 2 else .25)) / nx_, .32 + (hp - .48) * (j + .5) / nz_; boule(u, Yb(y0 + .14), w, .024, "laiton", n=5)
    [tube([(p, Yb(y0 + .14), .34), (p, Yb(y0 + .14), hp - .18)], .016, "laiton") for p in (a + .15, b - .15)]; B(a + .1, b - .1, y0 + .07, y0 + .11, .06, .26, "laiton"); boule(xp + s_ * .17, Yb(y0 + .24), 1.55, .075, "laiton"); B(xp + s_ * .17 - .045, xp + s_ * .17 + .045, y0 + .08, y0 + .16, 1.34, 1.80, "laiton", .01)
[applique(x, y0, 2.95) for x in (xp - 2.55, xp + 2.55)]
for x in (17.4, 26.6):                                     # les portraits des anciens maires : un cadre doré, une silhouette dans l'ombre
    B(x - .56, x + .56, y0, y0 + .12, 2.42, 3.86, "or", .05); B(x - .42, x + .42, y0 + .08, y0 + .14, 2.56, 3.72, "noir"); k = 1 if x < 22 else -1; boule(x, Yb(y0 + .14), 3.30, .15, "mur_m" if k > 0 else "chene", (1, .25, 1.2)); boule(x, Yb(y0 + .14), 2.86, .32, "bleu_p" if k > 0 else "cuir", (1, .15, .95)); boule(x, Yb(y0 + .145), 3.42, .16, "noyer_f" if k > 0 else "papier", (1.05, .22, .7)); B(x - .06, x + .06, y0 + .14, y0 + .18, 2.95, 3.05, "papier")
def banquette(b, sens):                                    # adossée au mur de côté ; `sens` : vers où l'on regarde
    x, y = b["x"], b["y"]; B(x - .33, x + .33, y - .95, y + .95, .10, .42, "noyer", .02); B(x - .32, x + .34, y - .92, y + .92, .42, .54, "rouge", .05); d_ = x - sens * .36; B(min(d_, d_ + sens * .1), max(d_, d_ + sens * .1), y - .95, y + .95, .1, 1.25, "noyer", .02); d_ = x - sens * .27; B(min(d_, d_ + sens * .08), max(d_, d_ + sens * .08), y - .86, y + .86, .60, 1.12, "rouge", .04); [B(x - .33, x + .33, y + q - .05, y + q + .05, .4, .80, "noyer", .02) for q in (-.92, .92)]
[banquette(b, 1 if b["x"] < 22 else -1) for b in PL["BANCS_ANTE"]]
for x, y in ((18.9, 7.55),):                               # le portemanteau, un manteau et un chapeau oubliés
    yb = Yb(y); tour([(.26, 0), (.27, .05), (.07, .12), (.045, .3), (.04, 1.9), (.06, 1.95), (.0, 2.05)], "noyer", x, yb, 16); [tube([(x, yb, 1.62), (x + .22 * math.cos(a), yb + .22 * math.sin(a), 1.66), (x + .27 * math.cos(a), yb + .27 * math.sin(a), 1.80)], .02, "laiton") for a in (.3, 1.9, 3.5, 5.0)]; tour([(.10, 1.72), (.18, 1.5), (.21, .95), (.25, .62)], "ardoise", x - .16, yb - .12, 9); tour([(.22, 0), (.22, .025), (.12, .035), (.11, .15), (.0, .17)], "noir", x + .22, yb - .10, 18).location.z = 1.78
groupe("bureau_huissier"); q = PL["BUREAU_HUISSIER"]; a, b, c, d, z = q["x"], q["x"] + q["w"], q["y"], q["y"] + q["h"], q["z"]; B(a - .04, b + .04, c - .04, d + .04, z - .08, z, "noyer", .03); B(a + .06, b - .06, d - .14, d - .08, .05, z - .08, "noyer"); [B(p, q_, c + .06, d - .08, .0, z - .08, "noyer", .02) for p, q_ in ((a + .04, a + .16), (b - .16, b - .04))]; [B(a + .14 + i * .6, a + .62 + i * .6, d - .10, d - .04, .14, z - .20, "noyer_f", .02) for i in range(3)]
B(a + .3, a + 1.0, c + .16, d - .2, z, z + .05, "bleu_p", .01); B(a + .33, a + .97, c + .19, d - .23, z + .05, z + .07, "papier"); tour([(.10, 0), (.10, .02), (.085, .06), (.05, .10), (.0, .115)], "laiton", b - .45, Yb(c + .5), 16).location.z = z; tour([(.12, 0), (.13, .03), (.035, .07), (.03, .42)], "laiton", b - .22, Yb(c + .24), 16).location.z = z; tour([(.22, 0), (.10, .16), (.05, .18)], "vert_f", b - .22, Yb(c + .24), 20).location.z = z + .38; boule(b - .22, Yb(c + .24), z + .40, .075, "globe"); LAMPES.append((b - .3, c + .4, z + .5, 12))
groupe("muret_antichambre"); muret(x0 - .5, 20.3, y1, y1 + .45); muret(23.7, x1 + .5, y1, y1 + .45)

# ═══ LE VESTIBULE ═════════════════════════════════════════════════════════════
s = SA["vestibule"]; x0, y0, x1, y1 = s["x"], s["y"], s["x"] + s["w"], s["y"] + s["h"]; SO = PL["SORTIE"]
groupe("fond_vestibule"); plan_uv(x0, x1, y0, y1, 0, "dam_v"); [muret(a, b, y0 + .35, y1) for a, b in ((x0 - .5, x0), (x1, x1 + .5))]; B(21.0, 23.0, 34.0, y1 - 1.35, 0, .03, "rouge"); [B(22 + q - .05, 22 + q + .05, 34.0, y1 - 1.35, 0, .036, "or") for q in (-.88, .88)]; B(20.7, 23.3, y1 - 1.2, y1 - .1, 0, .03, "paille", .01); B(22 - SO["l"] / 2, 22 + SO["l"] / 2, y1, y1 + .5, -.05, .0, "pierre_l")
q = PL["PORTE_PARAPLUIES"]; X_, Y_ = q["x"], Yb(q["y"]); tour([(.22, 0), (.24, .03), (.21, .30), (.25, .62), (.27, .64), (.23, .60), (.20, .30)], "laiton", X_, Y_, 20)
for k, c_ in enumerate(("noir", "rouge", "bleu_p")): a = 2.1 * k + .4; tube([(X_, Y_, .08), (X_ + .12 * math.cos(a), Y_ + .12 * math.sin(a), .95)], .035, c_); tube([(X_ + .12 * math.cos(a), Y_ + .12 * math.sin(a), .95), (X_ + .13 * math.cos(a), Y_ + .13 * math.sin(a), 1.10), (X_ + .20 * math.cos(a), Y_ + .20 * math.sin(a), 1.14), (X_ + .23 * math.cos(a), Y_ + .23 * math.sin(a), 1.06)], .018, "noyer")
groupe("muret_vestibule"); muret(x0 - .5, 22 - SO["l"] / 2 - .1, y1, y1 + .45); muret(22 + SO["l"] / 2 + .1, x1 + .5, y1, y1 + .45); [B(22 + s_ * (SO["l"] / 2 + .3) - .26, 22 + s_ * (SO["l"] / 2 + .3) + .26, y1 - .1, y1 + .55, 0, Z["coupe"] + .1, "pierre_l", .03) for s_ in (-1, 1)]
# Les palmiers en pot : un seul modèle, posé partout
groupe("plantes_"); [(palme(random.Random(int(p["x"] * 7))), [setattr(o, "matrix_world", Matrix.Translation((p["x"], Yb(p["y"]), 0)) @ o.matrix_world) for o in G["plantes_"][n0:]]) for p in PL["RONDS"] if p["r"] == .48 and not (13 < p["x"] < 31 and 17 < p["y"] < 35) for n0 in [len(G.setdefault("plantes_", []))]]
# 2026-12-27 — les lustres des salles, pendus au plafond que la vue du dessus ne montre pas : sans eux, le bas des deux grandes pièces restait dans le noir, la nuit.
LAMPES += [(6.5, 28.2, 5.2, 95), (37.5, 30.0, 5.2, 80), (22, 38.2, 3.6, 18)]
