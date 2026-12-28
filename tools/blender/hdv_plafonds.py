# hdv_plafonds.py — CE QUE SEUL L'ŒIL VOIT (2026-12-28), lu par `hdv.py` : les murs entiers et les plafonds des salles. Vue du dessus, tout cela est coupé ; ces groupes (`oeil_…`) ne sont donc dans aucun décor.
#   Guillaume : « des dorures gravées », « des poutres réalistes ». Rien n'est écrit à plat : chaque filet, chaque lettre est un volume doré posé dans une moulure.
DEDANS = .014                                               # la paroi de l'œil se pose un cheveu en avant du muret coupé, qui a la même face
def face(c, x0, y0, x1, y1):                               # où se pose un mur bâti « au nord » de l'origine : sa longueur, et comment le tourner
    if c == "s": return x1 - x0, Matrix.Translation(((x0 + x1) / 2, Yb(y1) + DEDANS, 0)) @ Matrix.Rotation(math.pi, 4, 'Z')
    if c == "o": return y1 - y0, Matrix.Translation((x0 + DEDANS, Yb((y0 + y1) / 2), 0)) @ Matrix.Rotation(math.pi / 2, 4, 'Z')
    return y1 - y0, Matrix.Translation((x1 - DEDANS, Yb((y0 + y1) / 2), 0)) @ Matrix.Rotation(-math.pi / 2, 4, 'Z')
def rang(c, x0, y0, x1, y1, v):                            # une coordonnée du plan, le long de ce mur
    return {"s": (x0 + x1) / 2 - v, "o": (y0 + y1) / 2 - v, "e": v - (y0 + y1) / 2}[c]
def paroi(c, s, m, bois, bois_f, portes=(), fen=(), haut=HS, lb=2.2, rid="rideau", z=0, appl=(), dessus=None, trous=()):      # `portes` : (de, à, hauteur) ; `fen` : le milieu de chaque fenêtre ; en coordonnées du plan
    n0 = len(G[DANS[0]]); L, mt = face(c, *s); r = lambda v: rang(c, *s, v); P = sorted((min(r(a), r(b)), max(r(a), r(b)), h) for a, b, h in portes); F = sorted(r(v) for v in fen); T_ = [(a - .3, b + .3) for a, b, _ in P] + [(f - 1.0, f + 1.0) for f in F] + [(r(v) - k, r(v) + k) for v, k in trous]
    global B; vieux = B; plein = []
    def B_(x0_, x1_, y0_, y1_, z0_, z1_, mm, bis=0.0):      # le grand mur plein se perce des portes ; tout le reste passe
        if mm == m and z1_ - z0_ > 3 and not plein:
            plein.append(1); u = x0_
            for a, b, h in P + [(x1_, x1_, 0)]:
                if a - u > .02: vieux(u, a, y0_, y1_, z0_, z1_, mm)
                if b > a: vieux(a, b, y0_, y1_, h, z1_, mm)
                u = b
            return
        if mm == "coupe": return
        return vieux(x0_, x1_, y0_, y1_, z0_, z1_, mm, bis)
    B = B_; globals()["B"] = B_
    mur_nord(-L / 2, L / 2, H, m, bois, bois_f, trous=T_, lb=lb, haut=haut); B = vieux; globals()["B"] = vieux
    for f in F: fenetre(f, 1.6, H, 1.4, min(5.4, haut - 1.5), rid); vieux(f - 1.0, f + 1.0, H, H + .16, 0, 1.24, bois, .02); vieux(f - .76, f + .76, H + .13, H + .19, .34, 1.02, bois_f, .03)
    for a, b, h in P:                                       # un encadrement mouluré, son fronton, sa rosette dorée
        for q, s_ in ((a, -1), (b, 1)): vieux(min(q, q + s_ * .30), max(q, q + s_ * .30), H - .05, H + .16, 0, h + .1, "blanc" if bois in ("blanc", "chene") else "noyer", .03); vieux(min(q + s_ * .08, q + s_ * .20), max(q + s_ * .08, q + s_ * .20), H + .14, H + .19, .5, h - .2, "or", .015)
        mf = "blanc" if bois in ("blanc", "chene") else "noyer"; vieux(a - .36, b + .36, H - .05, H + .22, h + .1, h + .42, mf, .03); vieux(a - .48, b + .48, H - .05, H + .34, h + .42, h + .54, mf, .03); xm_ = (a + b) / 2; boule(xm_, -.25, h + .27, .10, "or", (1.6, .4, 1)); [tube([(xm_ + s_ * .18, -.25, h + .27), (xm_ + s_ * .5, -.25, h + .33), (xm_ + s_ * .85, -.25, h + .24)], .022, "or") for s_ in (-1, 1)]
    for v in appl: applique(r(v), H, 3.6)
    if dessus: dessus(r)
    for i in range(len(LAMPES) - len(appl), len(LAMPES)):   # les lampes d'applique suivent leur mur
        x, y, zz, e, g = LAMPES[i]; q = mt @ Vector((x, H - y, zz)); LAMPES[i] = (q.x, H - q.y, q.z + z, e, g)
    place(n0, Matrix.Translation((0, 0, z)) @ mt)
def lustre(x, y, z, haut, n=8, r=.95):                     # deux couronnes de laiton, des globes, une chaîne
    yb = Yb(y); tube([(x, yb, z + 1.1), (x, yb, haut)], .025, "laiton"); tour([(.0, 0), (.10, .04), (.05, .16), (.13, .34), (.06, .6), (.09, .8), (.03, 1.12)], "or", x, yb, 16).location.z = z; tube([(x + r * math.cos(TAU * i / 40), yb + r * math.sin(TAU * i / 40), z + .30) for i in range(40)], .035, "or", True); tube([(x + r * .58 * math.cos(TAU * i / 32), yb + r * .58 * math.sin(TAU * i / 32), z + .74) for i in range(32)], .028, "or", True)
    for k, (q, zz) in [(k, (r, .30)) for k in range(n)] + [(k + .5, (r * .58, .74)) for k in range(n // 2)]:
        a = TAU * k / (n if q == r else n // 2); c_, s_ = math.cos(a), math.sin(a); tube([(x + .06 * c_, yb + .06 * s_, z + zz - .06), (x + q * .5 * c_, yb + q * .5 * s_, z + zz - .16), (x + q * c_, yb + q * s_, z + zz)], .018, "laiton"); tour([(.05, 0), (.09, .04), (.03, .07)], "or", x + q * c_, yb + q * s_, 10).location.z = z + zz + .02; boule(x + q * c_, yb + q * s_, z + zz + .19, .115, "globe")
    tour([(.0, 0), (.42, .02), (.46, .07), (.30, .12), (.12, .16)], "or", x, yb, 28).location.z = haut - .16; LAMPES.append((x, y, z + .1, 120))
def rosace(x, y, z, r, m="or"):                            # sculptée au plafond : un cœur, deux rangs de feuilles, un jonc
    yb = Yb(y); boule(x, yb, z - .03, r * .20, m, (1, 1, .5))
    for n, d, e in ((8, .42, .24), (12, .74, .17)):
        for i in range(n): a = TAU * i / n + (.2 if n == 12 else 0); o = boule(0, 0, 0, r * e, m, (1.5, .62, .30), 6); o.matrix_world = Matrix.Translation((x + r * d * math.cos(a), yb + r * d * math.sin(a), z - .015)) @ Matrix.Rotation(a, 4, 'Z') @ o.matrix_world
    tube([(x + r * math.cos(TAU * i / 36), yb + r * math.sin(TAU * i / 36), z) for i in range(36)], .035, m, True)
def poutre(x0, x1, y0, y1, z0, z1, m, filet=None):         # une vraie poutre : ses arêtes abattues, une moulure de chaque côté, et au besoin un filet doré dans une rainure
    B(x0, x1, y0, y1, z0, z1, m, .035); large = x1 - x0 > y1 - y0
    for s_ in (0, 1):
        if large: y = (y0, y1)[s_]; d = -.07 if s_ == 0 else .07; B(x0, x1, min(y, y + d), max(y, y + d), z1 - .16, z1, m, .02); filet and B(x0, x1, min(y, y + d * .35), max(y, y + d * .35), z0 + .10, z0 + .14, filet)
        else: x = (x0, x1)[s_]; d = -.07 if s_ == 0 else .07; B(min(x, x + d), max(x, x + d), y0, y1, z1 - .16, z1, m, .02); filet and B(min(x, x + d * .35), max(x, x + d * .35), y0, y1, z0 + .10, z0 + .14, filet)
def corbeau(x, y, z, sx, m="noyer"):                       # la pièce de bois qui reçoit la poutre, contre le mur
    B(min(x, x + sx * .62), max(x, x + sx * .62), y - .17, y + .17, z - .26, z, m, .03); B(min(x, x + sx * .40), max(x, x + sx * .40), y - .15, y + .15, z - .52, z - .26, m, .04); boule(x + sx * .34, Yb(y), z - .55, .09, "or", (1, 1, .8), 8)
def bas_(nom): s = SA[nom]; return s["x"], (s["y"] - 200 if s["y"] > 150 else s["y"]), s["x"] + s["w"], (s["y"] - 200 if s["y"] > 150 else s["y"]) + s["h"]
def lettres(t, x, z, k, y=H + .03, ep=.045):               # une inscription gravée : des lettres creusées puis dorées, donc un volume, jamais une image
    cu = bpy.data.curves.new("t", 'FONT'); cu.body = t; cu.size = k; cu.align_x = 'CENTER'; cu.extrude = ep; cu.bevel_depth = .008; cu.space_character = 1.25; o = ajoute(bpy.data.objects.new("t", cu)); cu.materials.append(M["or"]); o.matrix_world = Matrix.Translation((x, H - y, z)) @ Matrix.Rotation(math.pi / 2, 4, 'X')
    return o

def couronne(s, z0, z1, m): x0, y0, x1, y1 = s; [B(a, b, c, d, z0, z1, m) for a, b, c, d in ((x0 - .45, x0 + .02, y0 - .45, y1 + .45), (x1 - .02, x1 + .45, y0 - .45, y1 + .45), (x0, x1, y0 - .45, y0 + .02), (x0, x1, y1 - .02, y1 + .45))]      # entre le haut des murs et le plafond : sans elle, un jour de ciel tout autour

# ─── LA SALLE DES MARIAGES : crème, chêne et or ; un plafond à caissons, deux lustres
s = bas_("mariages"); x0, y0, x1, y1 = s; groupe("oeil_mariages"); couronne(s, HS - .02, HS + .84, "chene")
paroi("o", s, "mur_m", "chene", "noyer", fen=[86, 91.5, 97, 102.5, 108], appl=(88.7, 94.2, 99.8, 105.2)); paroi("e", s, "mur_m", "chene", "noyer", portes=((96, 100, 4.4),), appl=(86, 91, 105, 110)); paroi("s", s, "mur_m", "chene", "noyer", fen=(5, 16.5), dessus=lambda r: (medaillon(0, H, 4.5),))
B(x0 - .4, x1 + .4, y0 - .4, y1 + .4, HS + .75, HS + .85, "creme"); NX, NY_ = 4, 7
for i in range(NX + 1): x = x0 + (x1 - x0) * i / NX; poutre(max(x0, x - .22), min(x1, x + .22), y0, y1, HS + .12, HS + .78, "chene", "or")
for j in range(NY_ + 1): y = y0 + (y1 - y0) * j / NY_; poutre(x0, x1, max(y0, y - .26), min(y1, y + .26), HS, HS + .78, "chene", "or")
for i in range(NX):
    for j in range(NY_): x, y = x0 + (x1 - x0) * (i + .5) / NX, y0 + (y1 - y0) * (j + .5) / NY_; rosace(x, y, HS + .72, .78); [tube([(x - a, Yb(y - b), HS + .73), (x + a, Yb(y - b), HS + .73), (x + a, Yb(y + b), HS + .73), (x - a, Yb(y + b), HS + .73)], r_, "or", True) for a, b, r_ in ((1.75, 1.72, .03),)]
[lustre(10.75, y, 4.4, HS + .5, 10, 1.15) for y in (91, 100.4, 109.8)]

# ─── LA SALLE DU CONSEIL : de grosses poutres de noyer sur leurs corbeaux ; entre elles, un ciel peint aux étoiles d'or
s = bas_("conseil"); x0, y0, x1, y1 = s; groupe("oeil_conseil"); mat("ciel_p", "#27407a", .8, c2="#1f3468", ech=2, genre="peint"); couronne(s, HS - .02, HS + .7, "noyer")
paroi("e", s, "mur_c", "noyer", "noyer_f", fen=[86, 91.5, 97, 102.5, 108], rid="bleu_r", appl=(88.7, 94.2, 99.8, 105.2)); paroi("o", s, "mur_c", "noyer", "noyer_f", portes=((96, 100, 4.4),), appl=(86, 91, 105, 110)); paroi("s", s, "mur_c", "noyer", "noyer_f", fen=(59.5, 71), rid="bleu_r", dessus=lambda r: lettres("LA VILLE EST À TOUT LE MONDE", 0, 5.05, .46))
B(x0 - .4, x1 + .4, y0 - .4, y1 + .4, HS + .62, HS + .72, "ciel_p"); n = 9
for j in range(n + 1):
    y = y0 + .3 + (y1 - y0 - .6) * j / n; poutre(x0, x1, y - .27, y + .27, HS - .08, HS + .62, "noyer", "or"); corbeau(x0, y, HS - .08, 1); corbeau(x1, y, HS - .08, -1)
    if j < n:
        for i in range(1, 7): x = x0 + (x1 - x0) * i / 7; B(x - .10, x + .10, y + .27, y + (y1 - y0 - .6) / n - .27, HS + .40, HS + .62, "noyer", .02)
        for i in range(7):
            for k in range(3): xx, yy = x0 + (x1 - x0) * (i + .5) / 7 + (.55 if k == 1 else -.35 if k == 2 else 0), y + (y1 - y0 - .6) / n * (.5 + (k - 1) * .27); tour([(.0, 0), (.13 if k == 0 else .08, .012), (.0, .03)], "or", xx, Yb(yy), 5).location.z = HS + .595
[lustre(65.25, y, 4.5, HS, 10, 1.15) for y in (93.4, 100.6, 107.8)]

# ─── LES PLANS, LES ARCHIVES : deux cabinets de travail, plafond de planches et de solives
for nom, m, bo, bf, c, fen, ap in (("plans", "mur_p", "noyer", "noyer_f", "e", (67.5, 72.5), (68, 72.4)), ("archives", "mur_r", "noyer", "noyer_f", "o", (67.5, 72.5), (68, 72.4))):
    s = bas_(nom); x0, y0, x1, y1 = s; groupe("oeil_" + nom); couronne(s, HS - .02, HS + .6, "noyer"); paroi(c, s, m, bo, bf, portes=((75, 78, 4.2),), appl=ap); paroi("o" if c == "e" else "e", s, m, bo, bf, fen=() if nom == "plans" else (68, 73, 77.4), rid="bleu_r"); paroi("s", s, m, bo, bf, appl=(x0 + 4, x0 + 10, x1 - 4))
    for i in range(24): B(x0, x1, y0 + (y1 - y0) * i / 24, y0 + (y1 - y0) * (i + 1) / 24 - .02, HS + .5, HS + .56, "chene")
    for x in (x0 + 5, x0 + 10, x0 + 15): poutre(x - .24, x + .24, y0, y1, HS - .06, HS + .5, "noyer"); B(x - .20, x + .20, y0, y0 + .5, HS - .34, HS - .06, "noyer", .04); B(x - .20, x + .20, y1 - .5, y1, HS - .34, HS - .06, "noyer", .04)
    for i in range(1, 19): y = y0 + (y1 - y0) * i / 19; B(x0, x1, y - .08, y + .08, HS + .30, HS + .5, "chene", .02)
    [lustre(x, 72, 4.6, HS, 6, .7) for x in (x0 + 5.5, x1 - 5.5)]

# ─── L'ESCALIER D'HONNEUR : des murs de quatorze cases, un plafond de verre dans son cadre de caissons
s = bas_("escalier"); x0, y0, x1, y1 = s; groupe("oeil_escalier"); HE = 15.2
for c, xa in (("o", x0), ("e", x1)):
    n0 = len(G[DANS[0]]); L, mt = face(c, *s); r = lambda v: rang(c, *s, v); a, b = sorted((r(75), r(78))); a2, b2 = sorted((r(67), r(70.4))); ouvert = c == "o"
    B(-L / 2, a, H - .45, H, 0, ZE - .5, "mur_j"); B(b, L / 2, H - .45, H, 0, ZE - .5, "mur_j"); B(a, b, H - .45, H, 4.2, ZE - .5, "mur_j"); B(-L / 2, L / 2, H - .45, H, ZE - .5, ZE, "mur_j")
    if ouvert: B(-L / 2, a2, H - .45, H, ZE, HE, "mur_j"); B(b2, L / 2, H - .45, H, ZE, HE, "mur_j"); B(a2, b2, H - .45, H, ZE + 4.1, HE, "mur_j")
    else: B(-L / 2, L / 2, H - .45, H, ZE, HE, "mur_j")
    for p, q, z0, h in ((a, b, 0, 4.2),) + (((a2, b2, ZE, 4.1),) if ouvert else ()): [B(min(u, u + s_ * .3), max(u, u + s_ * .3), H, H + .16, z0, z0 + h + .1, "blanc", .03) for u, s_ in ((p, -1), (q, 1))]; B(p - .36, q + .36, H, H + .2, z0 + h + .1, z0 + h + .4, "blanc", .03); B(p - .46, q + .46, H, H + .3, z0 + h + .4, z0 + h + .52, "blanc", .03); boule((p + q) / 2, -.22, z0 + h + .25, .1, "or", (1.6, .4, 1))
    for z0, z1 in ((ZE + 1.5, HE - 2.2),):
        for i in range(5): p, q = -L / 2 + L * (i + .1) / 5, -L / 2 + L * (i + .9) / 5; (not ouvert or q < a2 - .4 or p > b2 + .4) and [tube([(p + e, -.03, z0 + e), (q - e, -.03, z0 + e), (q - e, -.03, z1 - e), (p + e, -.03, z1 - e)], rr, cc, True) for e, rr, cc in ((0, .045, "blanc"), (.18, .018, "or"))]
    [B(-L / 2, L / 2, H, H + d, HE - e, HE - f, "blanc", .03) for d, e, f in ((.14, 1.5, 1.2), (.30, 1.2, .8), (.55, .8, .3))]; place(n0, mt)
B(x0, x1, y1 + .01, y1 + .45, 12.6, HE, "mur_j"); [B(p, q, y1 + .01, y1 + .45, Z["mur"], HE, "mur_j") for p, q in ((x0, 24.2), (27.2, 48.8), (51.8, x1))]; B(x0, 33, y1 + .01, y1 + .45, 0, Z["mur"], "mur_j"); B(43, x1, y1 + .01, y1 + .45, 0, Z["mur"], "mur_j"); [B(x0, x1, y1 - d, y1 + .02, HE - e, HE - f, "blanc", .03) for d, e, f in ((.14, 1.5, 1.2), (.30, 1.2, .8), (.55, .8, .3))]
n0 = len(G[DANS[0]]); lettres("HÔTEL DE VILLE", 0, 10.7, 1.05, ep=.06); place(n0, face("s", *s)[1]); XA, XB, YA, YB = 27, 49, 66.4, 77.6
[B(a, b, c, d, HE - .32, HE + .4, "blanc") for a, b, c, d in ((x0 - .4, XA, y0 - .4, y1 + .4), (XB, x1 + .4, y0 - .4, y1 + .4), (XA, XB, y0 - .4, YA), (XA, XB, YB, y1 + .4))]; [B(a, b, c, d, HE - .5, HE - .3, "or", .03) for a, b, c, d in ((XA - .16, XB + .16, YA - .16, YA), (XA - .16, XB + .16, YB, YB + .16), (XA - .16, XA, YA, YB), (XB, XB + .16, YA, YB))]
B(XA, XB, YA, YB, HE + 1.1, HE + 1.14, "verre_t"); [B(XA + (XB - XA) * i / 12 - .05, XA + (XB - XA) * i / 12 + .05, YA, YB, HE + .92, HE + 1.08, "fer_v") for i in range(13)]; [B(XA, XB, YA + (YB - YA) * j / 6 - .05, YA + (YB - YA) * j / 6 + .05, HE + .92, HE + 1.08, "fer_v") for j in range(7)]; [B(a, b, c, d, HE + .4, HE + 1.1, "blanc") for a, b, c, d in ((XA - .3, XA, YA, YB), (XB, XB + .3, YA, YB), (XA, XB, YA - .3, YA), (XA, XB, YB, YB + .3))]
[rosace(x, y, HE - .34, .9) for x in (24.4, 51.6) for y in (66, 72, 78)]; lustre(38, 72, 10.2, HE + 1, 12, 1.5)
# le passage vers la rotonde : son plafond, qu'on voyait noir en levant la tête sous l'arc
groupe("oeil_passage"); B(32.6, 43.4, 80.4, 85.2, Z["mur"] - .02, Z["mur"] + .2, "creme"); B(35.4, 40.6, 111.6, 115.8, 5.2, 5.4, "creme"); [B(p, q, 111.6, 115.8, 0, 5.2, "vert") for p, q in ((35.1, 35.48), (40.52, 40.9))]
for xa, xb, yy in ((20.3, 24.1, 98), (51.9, 55.7, 98)): B(xa, xb, yy - 2.05, yy + 2.05, 4.4, 4.6, "creme"); [B(xa, xb, q, w_, 0, 4.4, "pierre_l") for q, w_ in ((yy - 2.3, yy - 1.95), (yy + 1.95, yy + 2.3))]
# le vestibule : ses trois murs et la grande porte de la place
s = bas_("vestibule"); x0, y0, x1, y1 = s; groupe("oeil_vestibule"); paroi("o", s, "vert", "noyer", "noyer_f", haut=6.2, appl=(118, 121.6)); paroi("e", s, "vert", "noyer", "noyer_f", haut=6.2, appl=(118, 121.6)); paroi("s", s, "vert", "noyer", "noyer_f", portes=((36.2, 39.8, 4.4),), haut=6.2, dessus=lambda r: lettres("À BIENTÔT", 0, 5.15, .34)); [B(p, q, y1 + .20, y1 + .34, 0, 4.4, "noyer", .02) for p, q in ((36.2, 37.97), (38.03, 39.8))]; [B(p + .25, p + 1.5, y1 + .14, y1 + .21, za, zb, "noyer_f", .03) for p in (36.2, 38.05) for za, zb in ((.35, 1.5), (1.7, 4.0))]
B(x0 - .4, x1 + .4, y0 - .4, y1 + .4, 6.2, 6.4, "creme"); B(x0 - .4, 35.4, y0 - .45, y0, 0, 6.3, "vert"); B(40.6, x1 + .4, y0 - .45, y0, 0, 6.3, "vert"); B(35.4, 40.6, y0 - .45, y0, 5.1, 6.3, "vert"); rosace(38, 120, 6.18, 1.3); lustre(38, 120, 4.2, 6.2, 6, .6)

# ─── LA SALLE D'ATTENTE, À L'ÉTAGE : blanche et or, une grande corniche en gorge, une rosace
s = bas_("attente"); x0, y0, x1, y1 = s; groupe("oeil_attente"); couronne(s, ZE + HS - .02, ZE + HS + .6, "blanc"); paroi("o", s, "mur_at", "blanc", "creme", fen=(66, 78.4), lb=2.0, rid="bleu_r", z=ZE); paroi("e", s, "mur_at", "blanc", "creme", portes=((67, 70.4, 4.1),), lb=2.0, z=ZE, appl=(65.2, 73.5, 77.5)); paroi("s", s, "mur_at", "blanc", "creme", fen=(4.5, 11, 17.5), lb=2.0, rid="bleu_r", z=ZE)
z_ = ZE + HS; B(x0 - .4, x1 + .4, y0 - .4, y1 + .4, z_ + .55, z_ + .65, "blanc")
for k in range(5): d = 1.1 * (1 - math.cos(math.pi / 2 * (k + 1) / 5)); h_ = z_ + .55 * math.sin(math.pi / 2 * k / 5); [B(a, b, c, e, h_ - .02, z_ + .56, "creme") for a, b, c, e in ((x0, x0 + 1.1 - d, y0, y1), (x1 - 1.1 + d, x1, y0, y1), (x0, x1, y0, y0 + 1.1 - d), (x0, x1, y1 - 1.1 + d, y1))]
xm, ym = (x0 + x1) / 2, (y0 + y1) / 2; [tube([(xm - a, Yb(ym - b), z_ + .54), (xm + a, Yb(ym - b), z_ + .54), (xm + a, Yb(ym + b), z_ + .54), (xm - a, Yb(ym + b), z_ + .54)], r_, "or", True) for a, b, r_ in ((8.2, 6.6, .05), (7.8, 6.2, .022))]; rosace(xm, ym, z_ + .53, 1.9); [rosace(xm + a * 6.9, ym + b * 5.3, z_ + .53, .62) for a in (-1, 1) for b in (-1, 1)]; lustre(xm, ym, ZE + 4.5, z_ + .45, 10, 1.15)

# ─── LE JARDIN : ses trois autres murs, à la mesure de l'arcade (une travée de quatre cases sur deux est une haute porte-fenêtre, l'autre un treillage où grimpe un jasmin) ; en haut, des paysages et des baies
s = bas_("jardin"); x0, y0, x1, y1 = s; groupe("oeil_jardin"); g_ = random.Random(77); TRAV = [23.5 + 4 * i for i in range(9)]
def treillage(x, z0, l, h, plante):
    a = l / 2; [tube([(x + s_ * a, -.07, z0), (x + s_ * a, -.07, z0 + h)], .04, "fer_v") for s_ in (-1, 1)]; [tube([(x - a, -.07, z), (x + a, -.07, z)], .04, "fer_v") for z in (z0, z0 + h)]; n = 5
    for i in range(1, n): u = x - a + l * i / n; tube([(u, -.06, z0), (u, -.06, z0 + h)], .022, "fer_v")
    for i in range(1, round(h / .42)): tube([(x - a, -.06, z0 + .42 * i), (x + a, -.06, z0 + .42 * i)], .022, "fer_v")
    boule(x, -.09, z0 + h + .10, .13, "or", (1, .6, 1)); B(x - a, x + a, H, H + .52, 0, .50, "blanc", .04); B(x - a - .05, x + a + .05, H - .02, H + .57, .44, .54, "blanc", .02)
    for q in range(3):                                      # trois tiges qui montent en se croisant ; le feuillage suit la tige, plaqué au treillage
        u0, ph = x + (q - 1) * l * .30, g_.uniform(0, 6); H_ = h * (.98 if q == 1 else g_.uniform(.62, .9)); f_ = lambda t: (u0 + .34 * math.sin(ph + 3.1 * t) * t + (x - u0) * .25 * t, z0 + H_ * t); tube([(f_(k / 12)[0], -.10, f_(k / 12)[1]) for k in range(13)], .025, "noyer")
        for k in range(plante): t = (k + g_.random()) / plante; a_, b_ = f_(t); e = .34 * (1.15 - .55 * t); u, w = a_ + g_.uniform(-e, e), b_ + g_.uniform(-.12, .16); feuillage(u, H + .13, w, g_.uniform(.13, .24), 26, g_.choice(("feuille2", "vert_pl", "vert_f")), k=(1.25, .5, 1), t=.13); (boule(u + g_.uniform(-.14, .14), -.25, w + g_.uniform(-.08, .12), .05, g_.choice(("fl_b", "fl_b", "fl_r")), n=6) if g_.random() < .5 else None)
for c in ("o", "e"):
    BAR = lambda v: c == "o" and 40 < v < 51.5
    def bas_mur(r):
        for i, v in enumerate(TRAV):
            if BAR(v): continue
            if i % 2 == 0: porte_vitree(r(v), H, 2.3, .55, 3.0); B(r(v) - 1.3, r(v) + 1.3, H - .02, H + .30, 0, .55, "blanc", .03)
            else: treillage(r(v), .55, 2.7, 3.7, 15)
    paroi(c, s, "mur_j", "blanc", "creme", lb=1.6, haut=7.7, appl=[v + 2 for v in TRAV[:-1] if not BAR(v + 2)], dessus=bas_mur, trous=[(v, 1.6) for v in TRAV if not BAR(v)])
    def haut_mur(r):
        for i, v in enumerate(TRAV): (porte_vitree(r(v), H, 2.3, .1, 3.9) if i % 2 == 0 else tableau_(r(v), H, 2.7, 2.7, 2.0, i // 2 + (c == "e")))
    paroi(c, s, "mur_t", "blanc", "creme", lb=1.5, haut=7.6, z=ZE, appl=[v + 2 for v in TRAV[:-1]], dessus=haut_mur, trous=[(v, 1.5) for v in TRAV])
def sud_bas(r): [porte_vitree(r(v), H, 3.6, 0, 4.3) for v in (24.5, 51.5)]; porte_vitree(0, H, 5.4, 1.2, 3.0); B(-3, 3, H - .02, H + .34, 0, 1.2, "blanc", .03); [treillage(r(v), .55, 3.0, 3.7, 17) for v in (31, 45)]
def sud_haut(r): [porte_vitree(r(v), H, 2.4, .1, 3.9) for v in (26, 34, 42, 50)]; [tableau_(r(v), H, 2.7, 2.7, 2.0, k) for k, v in enumerate((30, 38, 46))]
paroi("s", s, "mur_j", "blanc", "creme", lb=1.6, haut=7.7, appl=(28.2, 47.8), dessus=sud_bas, trous=((24.5, 2.4), (38, 3.3), (51.5, 2.4), (31, 1.8), (45, 1.8))); paroi("s", s, "mur_t", "blanc", "creme", lb=1.5, haut=7.6, z=ZE, appl=(28, 32, 36, 40, 44, 48), dessus=sud_haut, trous=[(v, 1.6) for v in (26, 30, 34, 38, 42, 46, 50)])
for za, zb in ((7.45, ZE - .1), (ZE + 7.35, 16.4)): [B(*t, za, zb, "blanc") for t in ((x0 - .4, x0 + .10, y0, y1), (x1 - .10, x1 + .4, y0, y1), (x0, x1, y0 - .4, y0 + .10), (x0, x1, y1 - .10, y1 + .4))]      # derrière les denticules, le jour passait en noir
