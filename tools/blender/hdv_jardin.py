# hdv_jardin.py — L'ESCALIER D'HONNEUR, LE JARDIN SOUS VERRE, L'ÉTAGE (2026-12-28), lus par `hdv_salles.py`. Pas un module : `exec`.
# L'étage se bâtit au sol, à sa place dans le plan (y − 200), puis `monte` le lève à sa hauteur. Les groupes en `_o` ne servent qu'aux vues à hauteur d'yeux (ce que la vue du dessus coupe).
def bas(o): return {**o, "y": o["y"] - PL["ETAGE"]}
def monte(*noms):
    bpy.context.view_layer.update()      # un objet déplacé par `location` n'a pas encore sa matrice
    for n in noms:
        for o in G[n]: o.matrix_world = Matrix.Translation((0, 0, ZE)) @ o.matrix_world
        LAMPES[:] = [(x, y, z + ZE, e, g) if g == n else (x, y, z, e, g) for x, y, z, e, g in LAMPES]
def feuillage(x, y, z, r, n, m, k=(1, 1, .8), t=.16):      # un buisson : des feuilles jetées sur une boule, de plus en plus serrées vers l'extérieur
    bm = bmesh.new()
    for _ in range(n):
        d = Vector((g_.gauss(0, 1), g_.gauss(0, 1), g_.gauss(0, 1))).normalized(); q = r * g_.uniform(.62, 1.0); c = Vector((x + d.x * q * k[0], Yb(y) + d.y * q * k[1], z + d.z * q * k[2])); u = d.cross(Vector((g_.random(), g_.random(), g_.random()))).normalized(); v = d.cross(u) * .5 + d * g_.uniform(.0, .5); s = t * g_.uniform(.7, 1.3); bm.faces.new([bm.verts.new(c + a) for a in (-u * s, -v * s * .6, u * s, v * s * .9)])
    return lie(bm, m)
def palmier(x, y, h, n=15, l=2.6, pench=(0, 0), z0=.4):     # un vrai palmier : le stipe annelé, puis une couronne de palmes qui retombent, chacune avec ses folioles
    X, Y = x, Yb(y); Q = [(X + pench[0] * (k / 8) ** 2, Y + pench[1] * (k / 8) ** 2, z0 + (h - z0) * k / 8) for k in range(9)]; tube(Q, .13, "tronc"); cx_, cy_, cz_ = Q[-1]
    for m_ in ("palme", "vert_pl"):
        bm = bmesh.new()
        for i in range(n):
            if (i % 3 == 0) != (m_ == "vert_pl"): continue
            a = TAU * i / n + g_.uniform(-.15, .15); el = g_.uniform(.15, 1.15); L = l * g_.uniform(.8, 1.1); d = Vector((math.cos(a), math.sin(a), 0)); lat = Vector((-d.y, d.x, 0)); P_ = []
            for k in range(15): t = k / 14; P_.append(Vector((cx_, cy_, cz_)) + d * L * (t * math.cos(el * .5)) + Vector((0, 0, 1)) * L * (math.sin(el) * t - (.55 + .5 * math.sin(el)) * t * t))
            for k in range(1, 15):
                t = k / 14; w = L * .30 * math.sin(math.pi * min(1, .16 + t * .86)) ** .7 + .03; dr = (P_[k] - P_[k - 1]).normalized()
                for s in (-1, 1): p = P_[k]; q = p + lat * s * w + dr * w * .55 - Vector((0, 0, w * .38)); e_ = dr * .055; bm.faces.new([bm.verts.new(v) for v in (p - e_, p + e_, q + e_ * .3, q - e_ * .3)])
        lie(bm, m_)
mat("vert_pl", "#79b255", .6, c2="#548f3f", ech=5); mat("eau_c", "#58b3b0", .05, c2="#3f97a0", ech=.8, emi=("#3fd0c8", .02, .55)); mat("ampoule", "#ffe6b0", .3, emi=("#ffc878", .7, 16.0)); mat("mosa", "#2f6f8a", .35, c2="#1f4f78", ech=7); mat("raye", "#f4efe2", .9); mat("raye_b", "#3f6fae", .9); mat("cafe_", "#3d2417", .4); mat("ciel_j", "#cfe6fb", .3, emi=("#cfe6fb", .85, .06))

# ═══ L'ARCADE ══ un marbre blond, des arcs de pierre blanche, des médaillons de mosaïque : la même tout autour du jardin, sur deux étages. Bâtie à l'origine le long de x, n travées de 4.
def fut(x, y, z0, h, r=.40, m="blond"): boite(x - r * 1.42, x + r * 1.42, y - r * 1.42, y + r * 1.42, z0, z0 + .30, "blanc", .03); tour([(r * 1.32, z0 + .30), (r * 1.34, z0 + .40), (r * 1.08, z0 + .50), (r * 1.14, z0 + .58), (r, z0 + .68), (r * 1.02, z0 + h * .45), (r * .88, z0 + h - .62)], m, x, y, 28); tour([(r * .92, z0 + h - .62), (r * 1.02, z0 + h - .56), (r * .92, z0 + h - .50), (r * 1.05, z0 + h - .34), (r * 1.42, z0 + h - .14)], "or", x, y, 20); boite(x - r * 1.5, x + r * 1.5, y - r * 1.5, y + r * 1.5, z0 + h - .14, z0 + h, "blanc", .02)
def arcs(n, zi, zh, ep=.8, ri=1.5):                         # le mur percé au-dessus des chapiteaux, ses archivoltes et ses médaillons
    L = [(-.5, zi)]
    for i in range(n): L += [(4 * i + 2 - ri * math.cos(math.pi * k / 20), zi + ri * math.sin(math.pi * k / 20)) for k in range(21)]
    L += [(4 * n + .5, zi), (4 * n + .5, zh), (-.5, zh)]; plaque(L, [], 0, ep, "blanc").matrix_world = Matrix.Rotation(math.pi / 2, 4, "X")      # ⚠️ 2026-12-28 : `plaque` se dresse par `rotation_euler`, que `place` ne voit pas encore (matrix_world n'est à jour qu'au prochain calcul de la scène) : le mur percé restait couché par terre, sur le bassin
    for i in range(n):
        for s in (-1, 1): tube([(4 * i + 2 - (ri + .12) * math.cos(math.pi * k / 20), s * (ep / 2 + .02), zi + (ri + .12) * math.sin(math.pi * k / 20)) for k in range(21)], .07, "creme"); boite(4 * i + 1.82, 4 * i + 2.18, s * ep / 2 - .12, s * ep / 2 + .12, zi + ri - .04, zi + ri + .42, "blanc", .04); boule(4 * i + 2, s * (ep / 2 + .12), zi + ri + .2, .09, "or")
    for i in range(1, n):
        for s in (-1, 1): o1 = tour([(0, 0), (.36, .02), (.42, .05), (.44, 0)], "or", n=24); o2 = tour([(0, .03), (.33, .04)], "mosa", n=24); [setattr(o, "matrix_world", Matrix.Translation((4 * i, s * (ep / 2), zi + ri * .62)) @ Matrix.Rotation(-s * math.pi / 2, 4, 'X')) for o in (o1, o2)]
def corniche(n, z, ep=.8, k=1.0): [boite(-.5 - e, 4 * n + .5 + e, -ep / 2 - e, ep / 2 + e, z + a, z + b, m, .02) for e, a, b, m in ((.08 * k, 0, .10, "blanc"), (.20 * k, .10, .24, "blanc"), (.30 * k, .24, .34, "blanc"))]; [boite(-.4 + i * .4, -.22 + i * .4, -ep / 2 - .16 * k, ep / 2 + .16 * k, z - .02, z + .10, "blanc") for i in range(int(4 * n / .4) + 2)]
def balustre(x0, x1, z, m="blanc", pas=.30):               # le long de x, à l'origine
    boite(x0, x1, -.17, .17, z, z + .14, m, .02); boite(x0, x1, -.20, .20, z + .94, z + 1.10, m, .03); n = max(1, round((x1 - x0) / pas)); [tour([(.06, z + .14), (.105, z + .34), (.045, z + .66), (.075, z + .94)], m, x0 + (x1 - x0) * (i + .5) / n, 0, 8) for i in range(n)]
def etage1(n, ferme=1): [fut(4 * i, 0, 0, Z["arc"]) for i in range(n + 1)]; arcs(n, Z["arc"], 7.62); corniche(n, 7.62)
def etage2(n, sans=()):
    [fut(4 * i, 0, ZE, Z["arc2"] - ZE, .30) for i in range(n + 1)]; arcs(n, Z["arc2"], 15.7, .7, 1.62); corniche(n, 15.7, .7, 1.3); [balustre(4 * i + .45, 4 * i + 3.55, ZE) for i in range(n) if i not in sans]
def ou(x, y, a=0): return Matrix.Translation((x, Yb(y), 0)) @ Matrix.Rotation(a, 4, 'Z')
def pose_(f, mt): n0 = len(G[DANS[0]]); f(); place(n0, mt)
JV, JA = PL["JARDIN"]["vide"], SA["jardin"]; ouest, est = ou(24, 57.5, math.pi / 2), ou(52, 57.5, math.pi / 2)

# ═══ LE HALL DE L'ESCALIER ════════════════════════════════════════════════════
ES, s = PL["MARCHES"], SA["escalier"]; x0, y0, x1, y1 = s["x"], s["y"], s["x"] + s["w"], s["y"] + s["h"]; HE_ = Z["haute"]; mi = ES["mi"]
def porte_vitree(x, y, l, z0, h, m="blanc"):                 # une grande porte à petits carreaux, cintrée, ouverte sur la lumière du jardin ; 2026-12-28 : la vitre passe devant le lambris, qui en cachait le bas
    a = l / 2; B(x - a, x + a, y - .02, y + .24, z0, z0 + h, "ciel_j"); o = tour([(0, 0), (a, .001)], "ciel_j", n=36); o.matrix_world = Matrix.Translation((x, Yb(y) - .235, z0 + h)) @ Matrix.Rotation(math.pi / 2, 4, 'X') @ Matrix.Scale(.55, 4, (0, 1, 0)); [B(x + s_ * (a + .16) - .16, x + s_ * (a + .16) + .16, y, y + .36, z0, z0 + h, m, .03) for s_ in (-1, 1)]; tube([(x - (a + .14) * math.cos(math.pi * k / 24), Yb(y) - .21, z0 + h + (a * .55 + .14) * math.sin(math.pi * k / 24)) for k in range(25)], .15, m); boule(x, Yb(y) - .34, z0 + h + a * .55 + .16, .16, "or")
    [B(x + u * a - .035, x + u * a + .035, y + .23, y + .29, z0, z0 + h, "fer_v") for u in (-1, -.5, 0, .5, 1)]; [B(x - a, x + a, y + .23, y + .28, z0 + h * k / 5 - .025, z0 + h * k / 5 + .025, "fer_v") for k in range(1, 6)]; [tube([(x, Yb(y) - .26, z0 + h), (x + a * .97 * math.cos(q), Yb(y) - .26, z0 + h + a * .53 * math.sin(q))], .03, "fer_v") for q in (.6, 1.1, 1.57, 2.04, 2.54)]
def tableau_(x, y, z, l, h, k):                             # un paysage de Valley Town, dans un cadre doré à larges moulures
    B(x - l / 2, x + l / 2, y, y + .10, z, z + h, "or", .05); B(x - l / 2 + .16, x + l / 2 - .16, y + .08, y + .13, z + .16, z + h - .16, "noyer_f"); B(x - l / 2 + .22, x + l / 2 - .22, y + .10, y + .14, z + .22 + h * .42, z + h - .22, "ciel_p"); B(x - l / 2 + .22, x + l / 2 - .22, y + .10, y + .145, z + .22, z + .24 + h * .42, "feuille2" if k % 2 else "eau_c"); [boule(x + g_.uniform(-.38, .38) * l, Yb(y + .13), z + h * .47, g_.uniform(.10, .2) * h / 2, "vert_f", (1.6, .1, .8)) for _ in range(5)]
mat("ciel_p", "#bcd6e8", .6)
groupe("fond_escalier"); plan_uv(x0, x1, y0, y1, 0, "dal_e"); B(33, 43, y1, 84.5, -.05, -.002, "marbre"); mur_nord(x0, x1, y0, "mur_j", "creme", "blanc", trous=((22.3, 26.7), (27.2, 48.8), (49.3, 53.7)), lb=2.4, haut=HE_)
for sx in (-1, 1):
    porte_vitree(CX + sx * 13.5, y0, 3.6, 0, 4.3); porte_vitree(CX + sx * 13.5, y0, 2.9, ZE, 3.3); tableau_(CX + sx * 8.1, y0, 9.9, 3.4, 2.4, sx + 1); applique(CX + sx * 5.2, y0, 10.6)
B(CX - 3.6, CX + 3.6, y0 - .02, y0 + .02, 5.6, 11.2, "ciel_j"); o = tour([(0, 0), (3.6, .001)], "ciel_j", n=48); o.matrix_world = Matrix.Translation((CX, Yb(y0) - .02, 11.2)) @ Matrix.Rotation(math.pi / 2, 4, 'X') @ Matrix.Scale(.5, 4, (0, 1, 0))      # la grande baie du palier, derrière laquelle est le jardin
[feuillage(CX + a, y0 + .03, z, r_, n_, m_, (1, .02, 1), t) for a, z, r_, n_, m_, t in ((-2.6, 6.2, 1.0, 260, "vert_f", .2), (-1.1, 5.9, .9, 200, "vert_pl", .18), (.7, 5.9, .8, 200, "vert_f", .18), (2.3, 6.3, 1.1, 280, "vert_pl", .2), (-2.2, 9.6, .9, 150, "palme", .3), (2.0, 9.0, .8, 130, "palme", .3))]; [B(CX + u - .06, CX + u + .06, y0, y0 + .10, 5.6, 11.2 + 1.8 * math.sqrt(max(0, 1 - (u / 3.6) ** 2)), "creme", .02) for u in (-2.4, -1.2, 0, 1.2, 2.4)]; [B(CX - 3.6, CX + 3.6, y0, y0 + .09, z - .05, z + .05, "creme", .02) for z in (6.7, 7.8, 8.9, 10.0, 11.2)]; tube([(CX - 3.75 * math.cos(math.pi * k / 36), Yb(y0) - .10, 11.2 + 1.95 * math.sin(math.pi * k / 36)) for k in range(37)], .18, "blanc"); [B(CX + s_ * 3.8 - .24, CX + s_ * 3.8 + .24, y0, y0 + .34, mi, 11.2, "blanc", .04) for s_ in (-1, 1)]; B(CX - 4.2, CX + 4.2, y0, y0 + .4, 5.35, 5.6, "blanc", .04); lyre_or(CX, Yb(y0) - .14, 9.5, 1.15)
N_ = 20                                                     # les marches : la volée du milieu, le palier, les deux volées de côté ; un tapis bleu tenu par ses tringles de laiton
for i in range(N_):
    ya = 77.8 - 7 * i / N_; B(CX - 3.7, CX + 3.7, 70.8, ya, mi * i / N_, mi * (i + 1) / N_, "esc"); B(CX - 3.7, CX + 3.7, ya - .06, ya + .04, mi * (i + 1) / N_ - .05, mi * (i + 1) / N_, "blanc", .01); z = mi * (i + 1) / N_; B(CX - 1.9, CX + 1.9, ya - .35, ya + .055, z - .002, z + .014, "bleu_r"); B(CX - 1.9, CX + 1.9, ya + .035, ya + .06, z - mi / N_, z + .01, "bleu_r"); [B(CX + s_ * 1.74 - .04, CX + s_ * 1.74 + .04, ya - .35, ya + .062, z - mi / N_, z + .018, "or") for s_ in (-1, 1)]; B(CX - 2, CX + 2, ya - .37, ya - .33, z + .012, z + .04, "laiton")
    for s_ in (-1, 1):
        xa = CX + s_ * (3.9 + 7 * i / N_); xb = CX + s_ * (3.9 + 7 * (i + 1) / N_); z2 = mi + (ZE - mi) * (i + 1) / N_; a, b = sorted((xa, xb)); B(a, b, 63.5, 68.1, 0, z2, "esc"); e = xa; B(e - .04, e + .06, 63.5, 68.1, z2 - .05, z2, "blanc", .01); B(a, b, 64.7, 66.9, z2 - .002, z2 + .014, "bleu_r"); [B(a, b, q - .04, q + .04, z2, z2 + .02, "or") for q in (64.86, 66.74)]
        zr = z2 - (ZE - mi) / N_; r0, r1 = sorted((xa - s_ * .070, xa + s_ * .02)); B(r0, r1, 64.7, 66.9, zr, z2 + .013, "bleu_r"); [B(r0 - .004, r1 + .004, q - .04, q + .04, zr, z2 + .018, "or") for q in (64.86, 66.74)]; q0, q1 = sorted((xa - s_ * .110, xa - s_ * .072)); B(q0, q1, 64.6, 67.0, zr + .012, zr + .045, "laiton")      # 2026-12-29 : le tapis passe aussi sur la FACE des marches, comme dans la volée du milieu ; il n'en couvrait que le dessus, et de face les volées de côté restaient blanches
B(CX - 3.9, CX + 3.9, 63.5, 70.8, 0, mi - .005, "esc"); B(CX - 3.95, CX + 3.95, 63.5, 70.85, mi - .16, mi, "blanc", .02); B(CX - 3.9, CX + 3.9, 64.7, 66.9, mi, mi + .014, "bleu_r"); B(CX - 1.9, CX + 1.9, 66.9, 70.6, mi, mi + .013, "bleu_r")
def rampe_(xa, za, xb, zb, y, m="blanc"):                  # un garde-corps qui monte, dans le plan y
    n = max(2, round(abs(xb - xa) / .33)); f = lambda t: (xa + (xb - xa) * t, za + (zb - za) * t); bm = bmesh.new()
    for lo, hi, w in ((0, .14, .15), (.94, 1.10, .19)):
        (p, q), (r_, t_) = f(0), f(1); v = [bm.verts.new((x_, Yb(y) + d, z_ + e)) for x_, z_ in ((p, q), (r_, t_)) for d, e in ((-w, lo), (w, lo), (w, hi), (-w, hi))]; [bm.faces.new([v[i] for i in fa]) for fa in ((0, 1, 2, 3), (7, 6, 5, 4), (0, 4, 5, 1), (1, 5, 6, 2), (2, 6, 7, 3), (3, 7, 4, 0))]
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); lie(bm, m); [tour([(.06, .10), (.105, .32), (.045, .64), (.075, .98)], m, f((i + .5) / n)[0], Yb(y), 8).__setattr__("matrix_world", Matrix.Translation((0, 0, f((i + .5) / n)[1]))) for i in range(n)]
def rampe_y(x, ya, za, yb, zb): n0 = len(G[DANS[0]]); L_ = abs(yb - ya); rampe_(0, za, L_, zb, H, "blanc"); place(n0, Matrix.Translation((x, Yb(ya), 0)) @ Matrix.Rotation(math.pi / 2 if yb < ya else -math.pi / 2, 4, 'Z'))
def pilastre(x, y, z, h=1.35, boule_=True): B(x - .30, x + .30, y - .30, y + .30, z - .1, z + h, "blanc", .03); B(x - .36, x + .36, y - .36, y + .36, z + h - .16, z + h, "blanc", .03); (tour([(.10, 0), (.16, .05), (.07, .14), (.05, .5), (.10, .56), (.0, .57)], "laiton", x, Yb(y), 16).__setattr__("location", Vector((0, 0, z + h))), boule(x, Yb(y), z + h + .78, .24, "globe"), LAMPES.append((x, y, z + h + .9, 26))) if boule_ else None
for s_ in (-1, 1): rampe_y(CX + s_ * 3.55, 77.7, .1, 70.9, mi); pilastre(CX + s_ * 3.6, 77.95, 0); [B(min(CX + s_ * a, CX + s_ * b), max(CX + s_ * a, CX + s_ * b), 68.1, 68.24, 0, h, "blanc", .03) for a, b, h in ((4.2, 4.7, mi + .1), (7.2, 7.6, 5.8), (10.3, 10.9, 7.9))]; B(min(CX + s_ * 4.7, CX + s_ * 7.2), max(CX + s_ * 4.7, CX + s_ * 7.2), 68.1, 68.16, .5, 3.4, "mur_t"); tube([(CX + s_ * 5.95 + a, Yb(68.18), z) for a, z in ((-1.0, .8), (1.0, .8), (1.0, 3.1), (-1.0, 3.1))], .035, "or", True); lyre_or(CX + s_ * 5.95, Yb(68.2), 2.0, .8); B(min(CX + s_ * 7.6, CX + s_ * 10.3), max(CX + s_ * 7.6, CX + s_ * 10.3), 68.1, 68.16, .5, 5.0, "mur_t"); tube([(CX + s_ * 8.95 + a, Yb(68.18), z) for a, z in ((-1.1, .8), (1.1, .8), (1.1, 4.7), (-1.1, 4.7))], .035, "or", True)
groupe("rampe"); [(rampe_(CX + s_ * 4.1, mi + .1, CX + s_ * 10.8, ZE, 68.0), pilastre(CX + s_ * 3.75, 68.6, mi, 1.25), rampe_y(CX + s_ * 3.75, 70.7, mi, 68.9, mi)) for s_ in (-1, 1)]
groupe("fond_escalier"); [muret(a, b, y0, y1) for a, b in ((x0 - .45, x0), (x1, x1 + .45)) if 0]
for a, b in ((x0 - .45, x0), (x1, x1 + .45)): muret(a, b, y0, 75); muret(a, b, 78, y1)
for sx in (-1, 1): B(CX + sx * 13.5 - 1.6, CX + sx * 13.5 + 1.6, 63.6, 79.6, 0, .018, "bleu_r"); [B(CX + sx * 13.5 + q - .04, CX + sx * 13.5 + q + .04, 63.6, 79.6, 0, .024, "or") for q in (-1.45, 1.45)]
[B(a, b, 75, 78, -.05, -.002, "marbre") for a, b in ((x0 - 1, x0), (x1, x1 + 1))]; groupe("muret_escalier"); muret(x0 - .45, 33, y1, y1 + .45); muret(43, x1 + .45, y1, y1 + .45); [pilastre(x, y1 + .2, 0, 1.5) for x in (32.7, 43.3)]
groupe("apercu"); B(32.8, 43.2, 70, 84.6, -.06, -.006, "marbre"); [B(CX - 3.7, CX + 3.7, 70.8, 77.8 - .35 * i, mi * i / N_, mi * (i + 1) / N_, "esc") for i in range(12)]; [B(CX - 1.9, CX + 1.9, 77.8 - .35 * (i + 1), 77.86 - .35 * i, mi * (i + 1) / N_, mi * (i + 1) / N_ + .014, "bleu_r") for i in range(12)]; B(CX - 1.5, CX + 1.5, 78, 84.6, 0, .02, "rouge")
def sous_plan(a, b, c, d, z, m, s):                         # un morceau de sol qui garde sa place dans l'image de la salle `s`
    bm = bmesh.new(); uv = bm.loops.layers.uv.new("uv"); L_ = ((a, d), (b, d), (b, c), (a, c)); f = bm.faces.new([bm.verts.new((x, Yb(y), z)) for x, y in L_])
    for l, (x, y) in zip(f.loops, L_): l[uv].uv = ((x - s["x"]) / s["w"], 1 - (y - s["y"]) / s["h"])
    lie(bm, m)
RIEN = bpy.data.materials.new("rien"); RIEN.use_nodes = True; t_ = RIEN.node_tree; h_ = t_.nodes.new("ShaderNodeHoldout"); t_.links.new(h_.outputs[0], next(n for n in t_.nodes if n.type == 'OUTPUT_MATERIAL').inputs['Surface'])      # ce matériau troue l'image : ce qui est sous l'étage, au-delà de son bord, n'a pas à se voir
def troue(o): o.data.materials.clear(); o.data.materials.append(RIEN); return o
# Les paliers hauts : de part et d'autre, le sol de l'étage
groupe("paliers")
for q, sx in zip(PL["PALIERS"], (-1, 1)):
    q = bas(q); a, b, c, d = q["x"], q["x"] + q["w"], q["y"], q["y"] + q["h"]; B(a, b, c, d, ZE - .55, ZE - .02, "creme"); sous_plan(a, b, c, d, ZE, "dal_e", SA["escalier"]); xi = b if sx < 0 else a; B(xi - .12, xi + .12, 68.1, d, ZE - .62, ZE + .02, "blanc", .02); B(CX + sx * 13.5 - 1.1, CX + sx * 13.5 + 1.1, c + .1, d - .1, ZE, ZE + .015, "bleu_r"); B(min(xi, xi - sx * .1), max(xi, xi - sx * .1) + .0, 64.7, 66.9, ZE, ZE + .014, "bleu_r")
    n0 = len(G["paliers"]); balustre(0, d - 68.4, ZE); place(n0, Matrix.Translation((xi, Yb(d), 0)) @ Matrix.Rotation(math.pi / 2, 4, 'Z')); pilastre(xi, 68.35, ZE, 1.3); xo = a if sx < 0 else b
    for u, v in ((c, 67), (70.4, d)) if sx < 0 else ((c, d),): B(min(xo, xo + sx * .45), max(xo, xo + sx * .45), u, v, ZE - .5, ZE + 1.05, "noyer_f"); B(min(xo, xo + sx * .45) - .03, max(xo, xo + sx * .45) + .03, u, v, ZE + 1.05, ZE + 1.11, "coupe")
groupe("muret_palier")
for u, v in ((x0 - .45, 24.5), (26.9, 27.2), (48.8, 49.1), (51.5, x1 + .45)): B(u, v, y1, y1 + .45, ZE - .5, ZE + 1.05, "noyer_f"); B(u - .03, v + .03, y1 - .03, y1 + .48, ZE + 1.05, ZE + 1.11, "coupe")
groupe("bord_b"); troue(arc(R + .70, R + .76, math.pi * .97, math.pi * 2.03, -.2, ZE - .02, "noir")); groupe("bord_g"); troue(B(JA["x"] - 1, JA["x"] + JA["w"] + 1, JA["y"] + JA["h"] + .5, JA["y"] + JA["h"] + .55, -.2, ZE - .02, "noir")); groupe("couloirs")                                          # de l'escalier au balcon de la rotonde
for a, b in ((24.5, 26.9), (49.1, 51.5)): B(a - .3, b + .3, 80, 92.2, ZE - .5, ZE - .03, "creme"); B(a, b, 80, 92.2, ZE - .03, ZE + .001, "marbre"); B(a + .5, b - .5, 80, 91, ZE, ZE + .015, "bleu_r"); [(B(c - .22, c + .22, 80, 89.4, ZE, ZE + 1.05, "noyer_f"), B(c - .25, c + .25, 80, 89.4, ZE + 1.05, ZE + 1.11, "coupe")) for c in (a - .22, b + .22)]

# ═══ LE JARDIN SOUS VERRE ═════════════════════════════════════════════════════
x0, y0, x1, y1 = JA["x"], JA["y"], JA["x"] + JA["w"], JA["y"] + JA["h"]; EA = PL["EAU"]; JX, JY = PL["JARDIN"]["x"], PL["JARDIN"]["y"]
groupe("fond_jardin"); plan_uv(x0, x1, y0, y1, 0, "dam_j"); mur_nord(x0, x1, y0, "mur_j", "blanc", "creme", trous=((32, 44),), lb=1.6, haut=7.7)
for x in (22, 26, 30, 46, 50, 54): porte_vitree(x, y0, 2.0, 0.02, 3.4)      # au fond, des portes-fenêtres sur la cour
LI = PL["LIVRES"]
def livres_(r):
    a, b, c, d, h = r["x"], r["x"] + r["w"], r["y"], r["y"] + r["h"], r["z"]; B(a, b, c, c + .06, 0, h, "mosa"); B(a - .08, b + .08, c, d + .08, h, h + .16, "blanc", .03); B(a, b, c, d + .05, 0, .24, "blanc", .02); n = 7; [B(a + r["w"] * i / n - .06, a + r["w"] * i / n + .06, c, d + .02, 0, h, "blanc", .01) for i in range(n + 1)]; k = 5; eh = (h - .24) / k
    for j in range(k):
        z = .24 + j * eh; B(a, b, c, d, z, z + .05, "blanc")
        for i in range(n):
            u, fin = a + r["w"] * i / n + .08, a + r["w"] * (i + 1) / n - .08
            while u < fin - .12:
                e = g_.uniform(.07, .14); t = g_.uniform(.62, .9) * (eh - .06)
                if g_.random() > .1: B(u, u + e, c + .16, d - .08, z + .05, z + .05 + t, g_.choice(["rouge", "cuir_v", "bleu_p", "chene", "creme", "or", "mosa", "fl_r"]))
                u += e + .008
livres_(LI); boule(CX, Yb(y0 + .4), LI["z"] + .52, .3, "blanc", (1, .9, 1.2)); B(CX - .2, CX + .2, y0 + .2, y0 + .6, LI["z"] + .16, LI["z"] + .28, "noyer")
for a, b, c, d in ((x0 - .45, x0, y0, y1), (x1, x1 + .45, y0, y1)): muret(a, b, c, d, "blanc")
# L'EAU : le bassin rond au milieu, le canal, deux passages à fleur de sol
r0, bo, CN = EA["r"], EA["bord"], EA["canal"]; tour([(r0 + bo, 0), (r0 + bo, .34), (r0 + bo + .06, .40), (r0 + bo + .06, .50), (r0 - .05, .50), (r0 - .02, .02)], "blanc", JX, Yb(JY), 72); tour([(0, .02), (r0, .02)], "mosa", JX, Yb(JY), 72); tour([(0, .30), (r0 - .02, .30)], "eau_c", JX, Yb(JY), 72)
za, zb = CN["y"], CN["y"] + CN["h"]; T_ = [(za, EA["ponts"][0] - EA["pont"]), (EA["ponts"][0] + EA["pont"], JY - r0 + .2), (JY + r0 - .2, EA["ponts"][1] - EA["pont"]), (EA["ponts"][1] + EA["pont"], zb)]
for i, (a, b) in enumerate(T_):
    xa, xb = CN["x"], CN["x"] + CN["w"]; B(xa, xb, a, b, .27, .30, "eau_c"); [B(p, q, a, b, 0, .46, "blanc", .04) for p, q in ((xa - bo, xa), (xb, xb + bo))]
    if i != 2: B(xa - bo, xb + bo, a - bo, a, 0, .46, "blanc", .04)
    if i != 1: B(xa - bo, xb + bo, b, b + bo, 0, .46, "blanc", .04)
for q in EA["ponts"]: B(CN["x"] - .6, CN["x"] + CN["w"] + .6, q - EA["pont"] + .42, q + EA["pont"] - .42, 0, .03, "blanc", .01); [B(CN["x"] + .2 + i * .5, CN["x"] + .5 + i * .5, q - .22, q + .22, .03, .035, "mosa") for i in range(6)]
tour([(1.0, 0), (1.05, .5), (.8, .62), (.34, .7), (.26, 1.1), (.40, 1.25), (1.25, 1.42), (1.32, 1.56), (1.22, 1.58), (.3, 1.40), (.16, 1.5), (.14, 2.0), (.24, 2.1), (.62, 2.22), (.66, 2.32), (.58, 2.33), (.1, 2.22), (.06, 2.5), (.0, 2.55)], "blanc", JX, Yb(JY), 40); [tour([(0, z), (r_, z)], "eau_c", JX, Yb(JY), 32) for r_, z in ((1.22, 1.52), (.58, 2.30))]
for _ in range(34):                                        # les nymphéas, serrés sur les bords
    if g_.random() < .55: a, rr = g_.uniform(0, TAU), g_.uniform(2.2, 3.7); x, y = JX + rr * math.cos(a), JY + rr * math.sin(a)
    else: a, b = g_.choice(T_); x, y = CN["x"] + g_.choice((g_.uniform(.3, .9), g_.uniform(2.3, 2.9))), g_.uniform(a + .3, b - .3)
    r_ = g_.uniform(.14, .27); tour([(0, 0), (r_, .012)], "feuille2", x, Yb(y), 12).location.z = .31
    if g_.random() < .4: [tour([(.02, 0), (.09, .07), (.05, .12)], g_.choice(("fl_r", "fl_b")), x + .05, Yb(y), 7).__setattr__("location", Vector((0, 0, .32)))]
# LES MASSIFS : un bord de pierre, des palmiers, des fougères, des fleurs
def massif(q, n_p, graine):
    a, b, c, d = q["x"], q["x"] + q["w"], q["y"], q["y"] + q["h"]; [B(*t, 0, .46, "blanc", .04) for t in ((a, b, c, c + .36), (a, b, d - .36, d), (a, a + .36, c, d), (b - .36, b, c, d))]; B(a + .3, b - .3, c + .3, d - .3, 0, .36, "terreau"); S_ = q["w"] * q["h"]
    for i in range(int(S_ * 1.5)): x, y = g_.uniform(a + .6, b - .6), g_.uniform(c + .6, d - .6); feuillage(x, y, .5, g_.uniform(.35, .62), 46, g_.choice(("feuille2", "vert_pl", "palme", "vert_f")), t=.15)
    for i in range(int(S_ * 1.1)): x, y = g_.uniform(a + .5, b - .5), g_.choice((g_.uniform(d - 1.1, d - .5), g_.uniform(c + .6, d - .6))); m_ = g_.choice(("fl_r", "fl_b", "fl_j")); [boule(x + g_.uniform(-.25, .25), Yb(y + g_.uniform(-.2, .2)), g_.uniform(.72, 1.05), g_.uniform(.06, .10), m_, n=6) for _ in range(5)]
    for i in range(int(S_ * .28)):                         # de grandes feuilles dressées, comme des bananiers
        x, y = g_.uniform(a + .8, b - .8), g_.uniform(c + .7, d - 1); palmier(x, y, g_.uniform(.7, 1.3), 9, g_.uniform(1.1, 1.6))
    for i in range(n_p): x = a + q["w"] * (.5 + (.24 if i % 2 else -.2) * (q["w"] > 4)); y = c + 1.4 + (q["h"] - 3) * i / max(1, n_p - 1); palmier(x, y, g_.uniform(4.4, 6.6), 17, 2.7, (g_.uniform(-.5, .5), g_.uniform(-.3, .3)))
for i, q in enumerate(PL["MASSIFS"]): groupe(f"massif{i}"); massif(q, (3, 3, 0)[i], i)
def jardiniere(q):                                          # une caisse de pierre, une haie basse, des fleurs qui débordent
    a, b, c, d = q["x"], q["x"] + q["w"], q["y"], q["y"] + q["h"]; B(a, b, c, d, 0, .56, "blanc", .04); B(a - .04, b + .04, c - .04, d + .04, .50, .60, "blanc", .03); n = 7
    for i in range(n): t = (i + .5) / n; x, y = (a + q["w"] * t, (c + d) / 2) if q["w"] > q["h"] else ((a + b) / 2, c + q["h"] * t); feuillage(x, y, .78, .36, 60, g_.choice(("vert_pl", "feuille2", "vert_f")), t=.13); [boule(x + g_.uniform(-.3, .3), Yb(y + g_.uniform(-.3, .3)), g_.uniform(.8, 1.16), .075, g_.choice(("fl_r", "fl_b", "fl_r", "fl_j")), n=6) for _ in range(5)]
JD = PL["JARDINIERES"]; groupe("jardiniere_s"); jardiniere(JD[0]); groupe("jardiniere_ss_"); [jardiniere(q) for q in JD if q["w"] > q["h"] and q is not JD[0]]; LG = [q for q in JD if q["w"] < q["h"]]; groupe("jardiniere_c"); jardiniere(LG[0]); groupe("jardiniere_cs_"); [jardiniere(q) for q in LG[1:]]
groupe("arcade_n"); pose_(lambda: etage1(7), ou(24, 21.5)); groupe("arcade_n2"); pose_(lambda: etage2(7), ou(24, 21.5))
for i in range(7): groupe("arcade_n"); X_ = 26 + 4 * i; tube([(X_, Yb(21.5), 6.5), (X_, Yb(21.5), 5.5)], .025, "laiton"); boule(X_, Yb(21.5), 5.2, .28, "globe"); LAMPES.append((X_, 21.5, 5.0, 30))
COT = [q for q in PL["PILES"] if q.get("cote")]; SUDS = [q for q in PL["PILES"] if q.get("sud")]
def fut_c(q): fut(q["x"], Yb(q["y"]), 0, Z["arc"]); B(q["x"] - .58, q["x"] + .58, q["y"] - .58, q["y"] + .58, Z["arc"], Z["arc"] + .06, "coupe")
def fut_s(q): B(q["x"] - .57, q["x"] + .57, q["y"] - .57, q["y"] + .57, 0, .30, "blanc", .03); tour([(.53, .30), (.54, .40), (.43, .50), (.46, .58), (.40, .68), (.41, 1.05)], "blond", q["x"], Yb(q["y"]), 28); tour([(0, 1.05), (.41, 1.05), (.41, 1.10), (0, 1.10)], "coupe", q["x"], Yb(q["y"]), 28)
un("colonne_j", COT, fut_c); un("souche_j", SUDS, fut_s)
groupe("muret_jardin"); [muret(a, b, y1, y1 + .45, "blanc") for a, b in ((x0 - .45, 22.6), (26.4, 49.6), (53.4, x1 + .45))]
# LE CAFÉ
q = PL["COMPTOIR_CAFE"]; a, b, c, d, z = q["x"], q["x"] + q["w"], q["y"], q["y"] + q["h"], q["z"]; groupe("fond_jardin"); B(x0, x0 + .55, c - .6, d + .6, 0, 2.7, "noyer", .03); B(x0, x0 + .7, c - .7, d + .7, 2.7, 2.86, "noyer_f", .03)
for j in range(3):
    B(x0 + .5, x0 + .75, c - .5, d + .5, 1.1 + j * .52, 1.16 + j * .52, "chene"); yy = c - .4
    while yy < d + .4: tour([(.06, 0), (.065, .22), (.025, .30), (.025, .38)], g_.choice(("verre", "vert_f", "cuir", "or", "blanc", "bleu_p")), x0 + .62, Yb(yy), 8).location.z = 1.16 + j * .52; yy += g_.uniform(.16, .3)
groupe("comptoir_cafe"); B(a + .08, b - .08, c + .08, d - .08, 0, z - .1, "vert_f"); B(a - .04, b + .06, c - .04, d + .06, z - .1, z, "marbre", .03); [B(b - .09, b - .03, c + .2 + i * 1.02, c + 1.02 + i * 1.02, .2, z - .24, "fonte", .02) for i in range(7)]; [B(a + .3 + i * .1, b - .1, d - .07, d - .03, .2, z - .24, "fonte", .02) for i in (0,)]; tube([(b + .16, Yb(c + .1), .22), (b + .16, Yb(d - .1), .22)], .03, "laiton")
B(a + .12, b - .22, c + 1.0, c + 2.3, z, z + .62, "laiton", .06); B(a + .06, b - .16, c + .94, c + 2.36, z + .62, z + .68, "laiton", .03); [tube([(b - .2, Yb(c + 1.3 + k * .35), z + .36), (b - .06, Yb(c + 1.3 + k * .35), z + .34)], .03, "noir") for k in range(3)]; boule((a + b) / 2, Yb(c + 1.65), z + .84, .16, "laiton")
for k, m_ in enumerate(("cafe_", "fl_r", "fl_j")): yy = c + 3.5 + k * 1.0; tour([(.10, 0), (.12, .02), (.04, .05), (.04, .16), (.30, .18), (.30, .20)], "blanc", (a + b) / 2, Yb(yy), 24).location.z = z; tour([(.22, 0), (.22, .14), (0, .16)], m_, (a + b) / 2, Yb(yy), 20).location.z = z + .2
def chaise_b(x, y, an):                                    # la chaise de bistrot : bois courbé, assise cannée ; `an` : vers où l'on regarde
    n0 = len(G[DANS[0]]); tour([(0, .46), (.27, .46), (.29, .49), (.27, .52), (0, .52)], "paille", n=20); [tube([(.2 * s1, .2 * s2, .47), (.26 * s1, .27 * s2, 0)], .025, "noyer") for s1 in (-1, 1) for s2 in (-1, 1)]; tube([(-.25, -.12, .5)] + [(.27 * math.sin(t), -.24 - .03 * math.cos(t), .98 + .16 * math.cos(t)) for t in (-1.57, -1.1, -.5, 0, .5, 1.1, 1.57)] + [(.25, -.12, .5)], .03, "noyer"); tube([(.14 * math.sin(t), -.25, .84 + .16 * math.cos(t)) for t in (-1.9, -1.2, -.6, 0, .6, 1.2, 1.9)], .02, "noyer"); place(n0, Matrix.Translation((x, Yb(y), 0)) @ Matrix.Rotation(an, 4, 'Z'))
def gueridon(t): x, y = t["x"], t["y"]; tour([(.30, 0), (.28, .05), (.07, .12), (.05, .70), (.16, .74)], "fonte", x, Yb(y), 20); tour([(0, .74), (.50, .74), (.52, .77), (.50, .80), (0, .80)], "marbre", x, Yb(y), 32); chaise_b(x - .95, y, -math.pi / 2); chaise_b(x + .95, y, math.pi / 2); [(tour([(.10, .80), (.11, .815)], "blanc", x + e, Yb(y + f), 14), tour([(.035, .81), (.065, .88), (.055, .88), (0, .85)], "blanc", x + e, Yb(y + f), 12)) for e, f in ((-.24, .08), (.22, -.06))]; tour([(.04, .80), (.03, .95), (.045, 1.0)], "verre", x, Yb(y - .2), 10); feuillage(x, y - .2, 1.06, .10, 22, "fl_r", t=.05)
un("gueridon", PL["GUERIDONS"], gueridon)
def echecs(t):
    x, y = t["x"], t["y"]; tour([(.32, 0), (.30, .06), (.09, .14), (.08, .66), (.24, .70)], "blanc", x, Yb(y), 20); B(x - .5, x + .5, y - .5, y + .5, .70, .80, "blanc", .02); [B(x - .4 + i * .1, x - .3 + i * .1, y - .4 + j * .1, y - .3 + j * .1, .80, .806, "noyer_f" if (i + j) % 2 else "creme") for i in range(8) for j in range(8)]
    for i, j, m_ in [(i, j, "creme" if j > 4 else "noir") for i in range(8) for j in (0, 1, 6, 7) if g_.random() > .25] + [(3, 3, "noir"), (4, 4, "creme"), (2, 4, "creme")]: tour([(.032, 0), (.034, .02), (.014, .05), (.02, .09 if j in (1, 6, 3, 4) else .14), (0, .11 if j in (1, 6, 3, 4) else .17)], m_, x - .35 + i * .1, Yb(y - .35 + j * .1), 8).location.z = .806
    [tour([(.26, 0), (.26, .04), (.08, .08), (.08, .42), (.28, .45), (.29, .52), (0, .54)], "vert_f", x, Yb(y + s_ * .95), 18) for s_ in (-1, 1)]
un("echecs", PL["ECHECS"], echecs)
def transat(t):                                            # la chaise longue : un cadre de bois, une toile rayée ; la tête au nord
    x, y = t["x"], t["y"]; [tube([(x + s_ * .40, Yb(y - .95), 1.05), (x + s_ * .40, Yb(y + .85), .20)], .035, "chene") for s_ in (-1, 1)]; [tube([(x + s_ * .43, Yb(y + .6), .0), (x + s_ * .43, Yb(y - .55), .82)], .03, "chene") for s_ in (-1, 1)]; [tube([(x + s_ * .43, Yb(y - .75), 0), (x + s_ * .43, Yb(y - .1), .60)], .03, "chene") for s_ in (-1, 1)]
    for k in range(7):
        xa, xb = x - .37 + .74 * k / 7, x - .37 + .74 * (k + 1) / 7; bm = bmesh.new(); L_ = [[bm.verts.new((u, Yb(y - .92 + 1.74 * j / 10), 1.03 - .82 * j / 10 - .20 * math.sin(math.pi * j / 10))) for u in (xa, xb)] for j in range(11)]; [bm.faces.new((p[0], q_[0], q_[1], p[1])) for p, q_ in zip(L_, L_[1:])]; lie(bm, "raye_b" if k % 2 else "raye", lisse=True)
un("transat", PL["TRANSATS"], transat)
def banc_j(t, s_):
    x, y = t["x"], t["y"]; [B(x - .30 + k * .15, x - .19 + k * .15, y - 1.05, y + 1.05, .46, .51, "chene", .01) for k in range(4)]; d_ = x - s_ * .36; [B(d_ - .03, d_ + .03, y - 1.05, y + 1.05, .62 + k * .17, .74 + k * .17, "chene", .01) for k in range(3)]; [(tube([(d_, Yb(y + q), 1.12), (d_ + s_ * .05, Yb(y + q), .46), (d_ - s_ * .05, Yb(y + q), 0)], .035, "fonte"), tube([(x + s_ * .30, Yb(y + q), .46), (x + s_ * .34, Yb(y + q), 0)], .035, "fonte"), tube([(d_, Yb(y + q), .80), (x + s_ * .24, Yb(y + q), .82), (x + s_ * .32, Yb(y + q), .70), (x + s_ * .30, Yb(y + q), .46)], .03, "fonte")) for q in (-.95, .95)]
BJ = PL["BANCS_JARDIN"]; un("banc_jo", [b for b in BJ if b["dir"] == 3], lambda b: banc_j(b, 1)); un("banc_je", [b for b in BJ if b["dir"] == 2], lambda b: banc_j(b, -1))
def sofa(x, y, sens, m, dos=True, seul=None):                 # `sens` : 1, le dossier au nord ; −1, au sud
    if seul != "dos": B(x - 1.3, x + 1.3, y - .46, y + .46, .10, .34, "noyer", .03); [B(x - 1.12 + k * 1.14, x - .04 + k * 1.14, y - .42, y + .44, .34, .50, m, .06) for k in (0, 1)]; [B(x + s_ * 1.22 - .12, x + s_ * 1.22 + .12, y - .46, y + .46, .1, .74, m, .07) for s_ in (-1, 1)]
    if seul != "base": yd = y - sens * .40; B(x - 1.3, x + 1.3, yd - .12, yd + .12, .1, 1.0, m, .08); B(x - 1.32, x + 1.32, yd - .06, yd + .06, .98, 1.05, "or", .02)
groupe("fond_jardin"); [sofa(c["x"], c["y"], 1, "bleu_r") for c in PL["SOFAS"]]
def bac(t):                                                # l'oranger dans sa caisse blanche, comme à Versailles
    x, y = t["x"], t["y"]; B(x - .55, x + .55, y - .55, y + .55, .14, .98, "blanc", .03); [(B(x + a * .55 - .08, x + a * .55 + .08, y + b * .55 - .08, y + b * .55 + .08, 0, 1.08, "vert_f", .02), boule(x + a * .55, Yb(y + b * .55), 1.16, .09, "or")) for a in (-1, 1) for b in (-1, 1)]; [B(x - .5, x + .5, y + .54, y + .58, z, z + .07, "vert_f") for z in (.2, .84)]; B(x - .48, x + .48, y - .48, y + .48, .9, .99, "terreau"); tube([(x, Yb(y), .95), (x + .03, Yb(y), 1.9)], .07, "tronc"); feuillage(x, y, 2.65, .98, 900, "vert_f", (1, 1, .92), .13); feuillage(x, y, 2.68, 1.0, 500, "feuille2", (1, 1, .92), .12)
    for _ in range(26): d_ = Vector((g_.gauss(0, 1), g_.gauss(0, 1), g_.gauss(0, 1))).normalized(); boule(x + d_.x * .94, Yb(y) + d_.y * .94, 2.65 + d_.z * .86, .095, "orange_", n=8)
un("bac", PL["BACS"], bac)
VS = PL["VIS"]
def vis():                                                 # le colimaçon de fonte : vingt-quatre marches ajourées autour d'un poteau
    x, y = VS["x"], Yb(VS["y"]); n = 26; tour([(.10, 0), (.10, ZE + 1.2)], "fonte", x, y, 14); boule(x, y, ZE + 1.32, .16, "or"); a0 = math.pi; H1 = []
    for i in range(n):
        a = a0 + TAU * 1.5 * i / n; z = ZE * (i + 1) / n; n0 = len(G[DANS[0]]); boite(.08, VS["r"], -.20, .20, -.04, .0, "fonte", .01); boite(.3, VS["r"] - .1, .17, .20, -.10, -.03, "fonte"); place(n0, Matrix.Translation((x, y, z)) @ Matrix.Rotation(a, 4, 'Z')); p = (x + (VS["r"] - .05) * math.cos(a), y + (VS["r"] - .05) * math.sin(a), z); tube([p, (p[0], p[1], z + 1.0)], .02, "fonte"); H1.append((p[0], p[1], z + 1.0))
    tube(H1, .035, "laiton"); boite(x + .2, 52.4, y - .7, y + .7, ZE - .08, ZE, "fonte")
groupe("vis"); vis()
groupe("guirlandes")                                       # le soir, au-dessus des tables : trois guirlandes d'une colonnade à l'autre
for y in (41.5, 47.5, 53.5):
    f = lambda t: (24.4 + 27.2 * t, Yb(y), 5.5 - 1.5 * 4 * t * (1 - t)); tube([f(k / 24) for k in range(25)], .022, "fonte"); [boule(*(Vector(f((k + .5) / 26)) - Vector((0, 0, .14))), .11, "ampoule", (1, 1, 1.25), 10) for k in range(26)]; [LAMPES.append((x, y, 3.7, 34)) for x in (27.5, 32.5, 43.5, 48.5)]
groupe("fond_jardin"); [LAMPES.append((x, y, 1.3, 16)) for x, y in ((33.6, 25.4), (42.6, 25.4), (31.2, 35), (45.2, 35.2), (38, 26.6), (38, 45.2))]
# LE VERRE : des arcs de fer vert pâle, tous les deux pas ; vus d'en haut, ils ne laissent que leur ombre
def verriere(gros_=1.0):
    ha = Z["faite"] - Z["corniche"]; f = lambda t: (38 - 14.2 * math.cos(math.pi * t), Z["corniche"] + ha * math.sin(math.pi * t) ** .85)
    for i in range(19): y = 21.5 + 2 * i; L_ = [(f(k / 28)[0], Yb(y), f(k / 28)[1]) for k in range(29)]; tube(L_, (.13 if i % 2 == 0 else .06) * gros_, "fer_v")
    for k in range(1, 14): X_, Z_ = f(k / 14); tube([(X_, Yb(21.4), Z_), (X_, Yb(57.6), Z_)], (.09 if k == 7 else .045) * gros_, "fer_v")
groupe("verriere_"); verriere()

# ═══ LA GALERIE ═══ le tour du jardin, à l'étage
groupe("galerie")
for a, b, c, d in ((x0, 24, y0, y1), (52, x1, y0, y1), (24, 52, y0, 21.5), (24, 52, 57.5, y1)): B(a, b, c, d, ZE - .5, ZE - .02, "creme"); plan_uv(a, b, c, d, ZE, "marbre")
for a, b, c, d in ((20.7, 22.5, 18, 61), (53.5, 55.3, 18, 61), (22.5, 53.5, 18, 19.8), (22.5, 53.5, 59.2, 61)): B(a, b, c, d, ZE, ZE + .015, "bleu_r")
for a, b, c, d in ((20.85, 20.93, 18.2, 60.8), (22.27, 22.35, 19.6, 59.4), (55.07, 55.15, 18.2, 60.8), (53.65, 53.73, 19.6, 59.4), (20.9, 55.1, 18.15, 18.23), (22.3, 53.7, 19.57, 19.65), (20.9, 55.1, 60.77, 60.85), (22.3, 53.7, 59.35, 59.43)): B(a, b, c, d, ZE + .015, ZE + .02, "or")
groupe("galerie_mur"); mur_nord(x0, x1, y0, "mur_t", "blanc", "creme", trous=((23.6, 26.4), (31.6, 34.4), (41.6, 44.4), (49.6, 52.4)), lb=1.5, haut=7.6); [porte_vitree(x, y0, 2.4, 0.1, 3.9) for x in (25, 33, 43, 51)]; tableau_(38, y0, 2.4, 4.2, 2.8, 1); [tableau_(x, y0, 2.6, 2.6, 2.1, k) for k, x in enumerate((29, 47))]; [applique(x, y0, 3.6) for x in (27.2, 31, 35.1, 40.9, 45, 48.8)]
for a, b, c, d in ((x0 - .45, x0, y0, y1), (x1, x1 + .45, y0, y1), (x0 - .45, 22.6, y1, y1 + .45), (26.4, 49.6, y1, y1 + .45), (53.4, x1 + .45, y1, y1 + .45)): muret(a, b, c, d, "blanc")
monte("galerie_mur")
def cascade(x, y, dx, dy):                                 # une jardinière accrochée à la balustrade, qui déborde côté jardin
    B(x - (.7 if dx == 0 else .16), x + (.7 if dx == 0 else .16), y - (.7 if dy == 0 else .16), y + (.7 if dy == 0 else .16), ZE + .82, ZE + 1.12, "blanc", .02)
    for k in range(5): feuillage(x + (g_.uniform(-.6, .6) if dx == 0 else dx * .1), y + (g_.uniform(-.6, .6) if dy == 0 else dy * .1), ZE + 1.05 - .28 * k * (dx or dy != 0), .36 - .04 * k, 42, g_.choice(("feuille2", "vert_pl", "vert_f")), t=.12)
    [boule(x + (g_.uniform(-.7, .7) if dx == 0 else dx * .25), Yb(y + (g_.uniform(-.7, .7) if dy == 0 else dy * .25)), ZE + g_.uniform(.4, 1.45), .07, g_.choice(("fl_r", "fl_b")), n=6) for _ in range(9)]
groupe("galerie"); n0 = len(G["galerie"]); [balustre(4 * i + .45, 4 * i + 3.55, ZE) for i in range(7)]; [B(0, 0, 0, 0, 0, 0, "blanc") for _ in ()]; place(n0, ou(24, 57.5)); n0 = len(G["galerie"])
[balustre(4 * i + .45, 4 * i + 3.55, ZE) for i in range(9)]; place(n0, ouest); n0 = len(G["galerie"]); [balustre(4 * i + .45, 4 * i + 3.55, ZE) for i in range(9) if i != 8]; balustre(32.45, 33.0, ZE); balustre(35.0, 35.55, ZE); place(n0, est)
[(fut(q["x"], Yb(q["y"]), ZE, Z["arc2"] - ZE, .30), B(q["x"] - .45, q["x"] + .45, q["y"] - .45, q["y"] + .45, Z["arc2"], Z["arc2"] + .06, "coupe")) for q in COT]; [B(q["x"] - .42, q["x"] + .42, q["y"] - .42, q["y"] + .42, ZE, ZE + 1.12, "blanc", .03) for q in SUDS]
[cascade(24.25, y, 1, 0) for y in (27.5, 35.5, 43.5, 51.5)]; [cascade(51.75, y, -1, 0) for y in (31.5, 39.5, 47.5)]; groupe("arcade_n2"); [cascade(x, 21.8, 0, 1) for x in (30, 38, 46)]
# Ce que la vue du dessus coupe, et que l'œil voit : les trois autres côtés, les murs du tour, les plafonds
groupe("tour_o"); pose_(lambda: etage1(9), ouest); pose_(lambda: etage1(9), est); pose_(lambda: etage1(7), ou(24, 57.5))
groupe("haut_o"); [pose_(lambda n=n: (arcs(n, Z["arc2"], 15.7, .7, 1.62), corniche(n, 15.7, .7, 1.3)), m_) for n, m_ in ((9, ouest), (9, est), (7, ou(24, 57.5)))]; [fut(q["x"], Yb(q["y"]), ZE, Z["arc2"] - ZE, .30) for q in SUDS]
groupe("murs_o"); [(B(a, b, c, d, 0, 16.4, "mur_j"), B(a - (.1 if a > 50 else 0), b + (.1 if a < 20 else 0), c, d, 0, 1.6, "blanc")) for a, b, c, d in ((x0 - .4, x0 - .01, y0, y1), (x1 + .01, x1 + .4, y0, y1))]; B(x0, x1, y1 + .01, y1 + .4, 0, 16.4, "mur_j"); [B(a, b, c, d, 16.2, 16.5, "blanc") for a, b, c, d in ((x0, 24, y0, y1), (52, x1, y0, y1), (24, 52, y0, 21.5), (24, 52, 57.5, y1))]

# ═══ LA SALLE D'ATTENTE ═══ blanche et or, un parquet clair, un grand tapis ; au fond la porte capitonnée du maire
s = bas(SA["attente"]); PO = PL["PORTE_MAIRE"]; xp, lp, hp = PO["x"], PO["l"], 4.1; mat("parq_a", "#d6ac74", .30, im="sol-attente.png"); mat("mur_at", "#cfdccf", .85, c2="#c3d2c4", ech=2, genre="peint"); mat("tapis_a", "#2b4f7e", .95, c2="#23436e", ech=6); mat("tapis_b", "#efe3c8", .95); mat("faience", "#f3f6f4", .15); mat("ocre", "#d99a3d", .85, c2="#c78730", ech=6)
x0, y0, x1, y1 = fond("attente", s, "parq_a", "mur_at", "blanc", "creme", trous=((PL["VITRINE"]["x"], PL["VITRINE"]["x"] + PL["VITRINE"]["w"]), (xp - lp / 2 - .5, xp + lp / 2 + .5),), lb=2.0)
[(B(xp + s_ * (lp / 2 + .25) - .25, xp + s_ * (lp / 2 + .25) + .25, y0 - .02, y0 + .26, 0, hp, "noyer", .03), B(xp + s_ * (lp / 2 + .25) - .15, xp + s_ * (lp / 2 + .25) + .15, y0 + .2, y0 + .32, .4, hp - .25, "noyer_f", .03)) for s_ in (-1, 1)]; B(xp - lp / 2 - .62, xp + lp / 2 + .62, y0, y0 + .36, hp, hp + .30, "noyer", .04); B(xp - lp / 2 - .78, xp + lp / 2 + .78, y0, y0 + .48, hp + .30, hp + .42, "noyer", .03); B(xp - .85, xp + .85, y0 + .30, y0 + .40, hp + .05, hp + .25, "laiton", .01)
for s_ in (-1, 1):                                         # deux vantaux capitonnés de cuir vert, cloutés de laiton
    a, b = sorted((xp + s_ * .02, xp + s_ * lp / 2)); B(a, b, y0 - .06, y0 + .08, .03, hp, "noyer", .02); B(a + .14, b - .14, y0 + .06, y0 + .13, .32, hp - .16, "cuir_v", .04); nx_, nz_ = 5, 12
    for i in range(nx_):
        for j in range(nz_): u, w = a + .14 + (b - a - .28) * (i + (.75 if j % 2 else .25)) / nx_, .32 + (hp - .48) * (j + .5) / nz_; boule(u, Yb(y0 + .14), w, .024, "laiton", n=5)
    [tube([(p, Yb(y0 + .14), .34), (p, Yb(y0 + .14), hp - .18)], .016, "laiton") for p in (a + .15, b - .15)]; B(a + .1, b - .1, y0 + .07, y0 + .11, .06, .26, "laiton"); boule(xp + s_ * .17, Yb(y0 + .24), 1.55, .075, "laiton"); B(xp + s_ * .17 - .045, xp + s_ * .17 + .045, y0 + .08, y0 + .16, 1.34, 1.80, "laiton", .01)
[applique(x, y0, 3.3) for x in (xp - 2.6, xp + 2.6)]; lyre_or(xp, Yb(y0) - .16, 5.55, .62); [tube([(xp + s_ * (.55 + 1.7 * t), Yb(y0) - .08, 5.30 + .26 * math.sin(t * 9) * (1 - t)) for t in [k / 24 for k in range(25)]], .045, "or") for s_ in (-1, 1)]; [boule(xp + s_ * (.62 + .5 * k), Yb(y0) - .10, 5.32 + .2 * (-1) ** k, .10 - .015 * k, "or", (1.5, .5, .8), 8) for s_ in (-1, 1) for k in range(4)]
def tapis_(a, b, c, d): B(a, b, c, d, 0, .02, "tapis_a"); B(a + .28, b - .28, c + .28, d - .28, .02, .024, "or"); B(a + .36, b - .36, c + .36, d - .36, .024, .028, "tapis_a"); B(a + .9, b - .9, c + .9, d - .9, .028, .032, "tapis_b"); B(a + 1.0, b - 1.0, c + 1.0, d - 1.0, .032, .036, "tapis_a"); o = tour([(0, 0), (1, .001)], "tapis_b", n=48); o.matrix_world = Matrix.Translation(((a + b) / 2, Yb((c + d) / 2), .037)) @ Matrix.Diagonal((1.9, 1.3, 1, 1)); o = tour([(0, 0), (1, .001)], "tapis_a", n=48); o.matrix_world = Matrix.Translation(((a + b) / 2, Yb((c + d) / 2), .039)) @ Matrix.Diagonal((1.75, 1.15, 1, 1)); [B(a + .08 + i * (b - a - .2) / 40, a + .13 + i * (b - a - .2) / 40, u, v, 0, .012, "tapis_b") for i in range(41) for u, v in ((c - .16, c), (d, d + .16))]
tapis_(5.4, 14.6, 69.4, 77.9)
def portrait(x, z, k):                                     # les anciens maires : un cadre doré, une figure claire sur fond sombre
    B(x - .62, x + .62, y0, y0 + .12, z, z + 1.6, "or", .05); B(x - .47, x + .47, y0 + .08, y0 + .14, z + .15, z + 1.45, "cuir_v" if k % 2 else "bleu_p"); boule(x, Yb(y0 + .14), z + .98, .17, "mur_m" if k % 3 else "chene", (1, .25, 1.2)); boule(x, Yb(y0 + .14), z + .48, .36, ("noir", "rouge", "bleu", "ardoise")[k % 4], (1, .15, .95)); boule(x, Yb(y0 + .145), z + 1.12, .18, ("noyer_f", "papier", "cafe_", "ocre")[k % 4], (1.05, .22, .7)); B(x - .08, x + .08, y0 + .14, y0 + .19, z + .62, z + .74, "papier"); B(x - .3, x + .3, y0, y0 + .1, z - .22, z - .10, "laiton", .01)
[portrait(x, 3.5, k) for k, x in enumerate((1.9, 3.35, 4.8, 6.25, 13.9, 15.35, 16.8, 18.25, 19.7))]
q = bas(PL["VITRINE"]); a, b, c, d, h = q["x"], q["x"] + q["w"], q["y"], q["y"] + q["h"], q["z"]; B(a, b, c, d, 0, .7, "blanc", .03); B(a, b, c, c + .06, .7, h, "bleu"); [B(p - .05, p + .05, c, d, .7, h, "blanc", .01) for p in (a + .05, (a + b) / 2, b - .05)]; [B(a, b, c, d - .02, z, z + .05, "blanc") for z in (.7, 1.34, 1.98)]; B(a - .1, b + .1, c, d + .1, h, h + .16, "blanc", .03); [(tour([(.10, 0), (.05, .05), (.03, .2), (.13, .34), (.15, .46), (.13, .47)], ("laiton", "or", "faience")[(i + j) % 3], a + .3 + i * .44, Yb(c + .36), 14).__setattr__("location", Vector((0, 0, .75 + j * .64)))) for i in range(6) for j in range(3)]      # les coupes et les prix de la ville
groupe("banquettes"); 
def banquette(b, sens):                                    # adossée au mur de côté ; `sens` : vers où l'on regarde
    x, y = b["x"], b["y"]; B(x - .33, x + .33, y - .95, y + .95, .10, .42, "noyer", .02); B(x - .32, x + .34, y - .92, y + .92, .42, .54, "rouge", .05); d_ = x - sens * .36; B(min(d_, d_ + sens * .1), max(d_, d_ + sens * .1), y - .95, y + .95, .1, 1.25, "noyer", .02); d_ = x - sens * .27; B(min(d_, d_ + sens * .08), max(d_, d_ + sens * .08), y - .86, y + .86, .60, 1.12, "rouge", .04); [B(x - .33, x + .33, y + q - .05, y + q + .05, .4, .80, "noyer", .02) for q in (-.92, .92)]
[banquette(bas(b_), 1) for b_ in PL["BANCS_ANTE"]]; groupe("banquettes_e"); [banquette(bas(b_), -1) for b_ in PL["BANCS_ANTE_E"]]
groupe("navire"); q = bas(PL["NAVIRE"]); a, b, c, d, z = q["x"], q["x"] + q["w"], q["y"], q["y"] + q["h"], q["z"]; X_, Y_ = (a + b) / 2, Yb((c + d) / 2); B(a, b, c, d, 0, z, "blanc", .03); B(a + .14, b - .14, d, d + .03, .16, z - .14, "creme", .02); B(a - .05, b + .05, c - .05, d + .05, z - .06, z, "or", .02); B(X_ - .3, X_ + .3, d + .02, d + .05, z - .34, z - .2, "laiton", .01)
bm = bmesh.new(); L_ = [[bm.verts.new((X_ + (-.88 + 1.7 * i / 12), Y_ + .24 * math.sin(math.pi * min(1, .12 + .88 * i / 12)) ** .6 * math.cos(math.pi * j / 6), z + .50 + .10 * (2 * i / 12 - 1) ** 2 - .30 * math.sin(math.pi * j / 6) * math.sin(math.pi * min(1, .15 + .85 * i / 12)) ** .5)) for j in range(7)] for i in range(13)]; [bm.faces.new((p[j], p[j + 1], q_[j + 1], q_[j])) for p, q_ in zip(L_, L_[1:]) for j in range(6)]; [bm.faces.new((p[0], q_[0], q_[6], p[6])) for p, q_ in zip(L_, L_[1:])]; lie(bm, "chene"); tube([(X_ - .9, Y_ - .02, z + .62), (X_ - .2, Y_ - .25, z + .52), (X_ + .5, Y_ - .24, z + .53), (X_ + .84, Y_ - .02, z + .62)], .018, "or"); tube([(X_ - .84, Y_, z + .6), (X_ - 1.0, Y_, z + .78)], .014, "noyer")
for m_x, h_ in ((-.42, 1.0), (.08, 1.22), (.55, .84)):
    tube([(X_ + m_x, Y_, z + .4), (X_ + m_x, Y_, z + .4 + h_)], .016, "noyer")
    for k in range(2): zv, hv, lv = z + .60 + k * h_ * .40, h_ * .34, .21 - .05 * k; bm = bmesh.new(); V_ = [[bm.verts.new((X_ + m_x - .07 * math.sin(math.pi * v / 5) - .02, Y_ - lv + 2 * lv * u / 5, zv + hv * v / 5)) for u in range(6)] for v in range(6)]; [bm.faces.new((p[u], p[u + 1], q_[u + 1], q_[u])) for p, q_ in zip(V_, V_[1:]) for u in range(5)]; lie(bm, "blanc", lisse=True)
[boule(X_ + m_x, Y_, z + .44 + h_, .035, "or") for m_x, h_ in ((-.42, 1.0), (.08, 1.22), (.55, .84))]; [tube([(X_ + s1 * (q_w := 1.02), Y_ + s2 * .48, z), (X_ + s1 * 1.02, Y_ + s2 * .48, z + 1.78)], .022, "or") for s1 in (-1, 1) for s2 in (-1, 1)]; tube([(X_ - 1.02, Y_ - .48, z + 1.78), (X_ + 1.02, Y_ - .48, z + 1.78), (X_ + 1.02, Y_ + .48, z + 1.78), (X_ - 1.02, Y_ + .48, z + 1.78)], .022, "or", True)
groupe("lampadaire"); [(groupe(("lampadaire", "lampadaires_")[k]), tour([(.20, 0), (.21, .04), (.05, .10), (.03, .2), (.03, 1.9)], "laiton", p["x"], Yb(p["y"] - 200), 18), tour([(.34, 1.82), (.20, 2.30)], "globe", p["x"], Yb(p["y"] - 200), 24), LAMPES.append((p["x"], p["y"] - 199.7, 1.9, 40))) for k, p in enumerate(PL["LAMPADAIRES"])]
groupe("banquettes"); q = bas(PL["HORLOGE"]); a, b, c, d = q["x"], q["x"] + q["w"], q["y"], q["y"] + q["h"]; B(a, b, c, d, 0, 2.6, "noyer", .03); B(a, b + .06, c - .06, d + .06, 1.9, 2.75, "noyer", .05); B(b, b + .03, c + .18, d - .18, .4, 1.75, "noyer_f", .02); o = tour([(0, 0), (.30, .02)], "papier", n=28); o.matrix_world = Matrix.Translation((b + .07, Yb((c + d) / 2), 2.32)) @ Matrix.Rotation(math.pi / 2, 4, 'Y')
groupe("fond_attente")
for x, y in ((19.9, 66.2),):                               # le portemanteau, un manteau et un chapeau oubliés
    yb = Yb(y); tour([(.26, 0), (.27, .05), (.07, .12), (.045, .3), (.04, 1.9), (.06, 1.95), (.0, 2.05)], "noyer", x, yb, 16); [tube([(x, yb, 1.62), (x + .22 * math.cos(a), yb + .22 * math.sin(a), 1.66), (x + .27 * math.cos(a), yb + .27 * math.sin(a), 1.80)], .02, "laiton") for a in (.3, 1.9, 3.5, 5.0)]; tour([(.10, 1.72), (.18, 1.5), (.21, .95), (.25, .62)], "ardoise", x - .16, yb - .12, 9); tour([(.22, 0), (.22, .025), (.12, .035), (.11, .15), (.0, .17)], "noir", x + .22, yb - .10, 18).location.z = 1.78
def fauteuil_s(x, y, an, m):
    n0 = len(G[DANS[0]]); boite(-.42, .42, -.42, .42, .10, .32, "noyer", .03); boite(-.34, .34, -.30, .42, .32, .50, m, .06); boite(-.44, .44, -.48, -.26, .1, 1.10, m, .08); [boite(s_ * .43 - .09, s_ * .43 + .09, -.44, .42, .1, .72, m, .06) for s_ in (-1, 1)]; boite(-.45, .45, -.42, -.32, 1.08, 1.14, "or", .02); place(n0, Matrix.Translation((x, Yb(y), 0)) @ Matrix.Rotation(an, 4, 'Z'))
SL = PL["SALON"]; groupe("sofa_n"); q = bas(SL["sofas"][0]); sofa(q["x"], q["y"], 1, "ocre"); groupe("sofa_s"); q = bas(SL["sofas"][1]); sofa(q["x"], q["y"], -1, "ocre", seul="base"); groupe("sofa_dos"); sofa(q["x"], q["y"], -1, "ocre", seul="dos")
groupe("fauteuils_s"); [fauteuil_s(q["x"], q["y"], -math.pi / 2 if q["dir"] == 3 else math.pi / 2, "bleu_r") for q in map(bas, SL["fauteuils"])]
groupe("table_ronde"); q = bas(SL["rond"]); X_, Y_ = q["x"], Yb(q["y"]); tour([(.5, 0), (.46, .06), (.12, .14), (.10, .42), (.3, .48)], "or", X_, Y_, 28); tour([(0, .48), (.85, .48), (.88, .52), (.85, .56), (0, .56)], "marbre", X_, Y_, 44); tour([(.10, .56), (.16, .66), (.12, .84), (.15, .88)], "bleu", X_, Y_, 20); feuillage(X_, q["y"], 1.08, .30, 130, "vert_pl", t=.11); [boule(X_ + .26 * math.cos(a), Y_ + .26 * math.sin(a), 1.1 + .1 * math.sin(a * 3), .08, m_, n=7) for a, m_ in zip([TAU * k / 9 for k in range(9)], ("fl_r", "fl_b", "fl_j") * 3)]; [B(X_ + e, X_ + e + .34, q["y"] + f_, q["y"] + f_ + .24, .56, .59, m_, .005) for e, f_, m_ in ((-.68, .1, "rouge"), (.30, .22, "papier"), (.34, -.42, "bleu_p"))]
groupe("poele"); q = bas(PL["POELE"]); X_, Y_ = q["x"], Yb(q["y"]); tour([(.72, 0), (.74, .18), (.64, .26), (.62, 1.5), (.70, 1.56), (.70, 1.70), (.58, 1.76), (.55, 3.0), (.64, 3.06), (.66, 3.2), (.50, 3.3), (.20, 3.46), (.0, 3.5)], "faience", X_, Y_, 36); [tour([(.632, z), (.632, z + .05)], "mosa", X_, Y_, 36) for z in (.5, 1.3)]; [tour([(.575, z), (.57, z + .05)], "mosa", X_, Y_, 36) for z in (2.0, 2.8)]; [boule(X_ + .62 * math.cos(a), Y_ + .62 * math.sin(a), z, .07, "mosa", (1, 1, 1.5), 8) for z in (.8, 1.05) for a in [TAU * k / 14 for k in range(14)]]; boite(X_ - .24, X_ + .24, Y_ - .68, Y_ - .56, .55, 1.05, "laiton", .03); mat("braise", "#ff8a3c", .5, emi=("#ff8a3c", 1.5, 6)); boite(X_ - .17, X_ + .17, Y_ - .70, Y_ - .66, .62, .92, "braise", .02); LAMPES.append((q["x"], q["y"] + 1.0, .9, 12))
groupe("aquarium"); q = bas(PL["AQUARIUM"]); a, b, c, d, z = q["x"], q["x"] + q["w"], q["y"], q["y"] + q["h"], q["z"]; mat("eau_a", "#3aa0b8", .08, emi=("#3aa0b8", .35, 1.6)); B(a, b, c, d, 0, z, "blanc", .03); [B(a + .12 + i * .86, a + .86 + i * .86, d, d + .03, .16, z - .12, "creme", .02) for i in range(4)]; B(a + .06, b - .06, c + .06, d - .06, z, z + 1.02, "eau_a"); [B(*t, z, z + 1.12, "or", .01) for t in ((a, a + .07, d - .07, d), (b - .07, b, d - .07, d))]; B(a, b, c, d, z + 1.02, z + 1.14, "blanc", .02); [B(a + .1, b - .1, d - .06, d - .05, z + .01, z + .14, "paille") for _ in (0,)]
for k in range(9): X_ = a + .3 + k * .37; [tube([(X_ + e, Yb(d - .04), z + .1), (X_ + e + .06, Yb(d - .035), z + .3), (X_ + e - .03, Yb(d - .035), z + .3 + g_.uniform(.1, .45))], .02, g_.choice(("feuille2", "vert_pl", "fl_r"))) for e in (0, .1)]
[boule(a + .5 + k * .52, Yb(d - .03), z + .35 + .4 * ((k * 7 % 5) / 5), .075, ("orange_", "fl_j", "fl_b")[k % 3], (1.6, .3, 1), 8) for k in range(6)]
groupe("bureau_huissier"); q = bas(PL["BUREAU_HUISSIER"]); a, b, c, d, z = q["x"], q["x"] + q["w"], q["y"], q["y"] + q["h"], q["z"]; B(a - .04, b + .04, c - .04, d + .04, z - .08, z, "noyer", .03); B(a + .06, b - .06, d - .14, d - .08, .05, z - .08, "noyer"); [B(p, q_, c + .06, d - .08, .0, z - .08, "noyer", .02) for p, q_ in ((a + .04, a + .16), (b - .16, b - .04))]; [B(a + .14 + i * .6, a + .62 + i * .6, d - .10, d - .04, .14, z - .20, "noyer_f", .02) for i in range(3)]
B(a + .3, a + 1.0, c + .16, d - .2, z, z + .05, "bleu_p", .01); B(a + .33, a + .97, c + .19, d - .23, z + .05, z + .07, "papier"); tour([(.10, 0), (.10, .02), (.085, .06), (.05, .10), (.0, .115)], "laiton", b - .45, Yb(c + .5), 16).location.z = z; tour([(.12, 0), (.13, .03), (.035, .07), (.03, .42)], "laiton", b - .22, Yb(c + .24), 16).location.z = z; tour([(.22, 0), (.10, .16), (.05, .18)], "vert_f", b - .22, Yb(c + .24), 20).location.z = z + .38; boule(b - .22, Yb(c + .24), z + .40, .075, "globe"); LAMPES.append((b - .3, c + .4, z + .5, 12))
groupe("murs_a"); s = bas(SA["attente"]); muret(x0 - .45, x0, y0, y1, "blanc"); muret(x1, x1 + .45, y0, 67, "blanc"); muret(x1, x1 + .45, 70.4, y1, "blanc"); groupe("muret_attente"); muret(x0 - .45, x1 + .45, y1, y1 + .45, "blanc"); groupe("plantes_a"); [(n0 := len(G["plantes_a"]), palme(random.Random(int(p["x"] * 7))), place(n0, Matrix.Translation((p["x"], Yb(p["y"] - 200), 0)))) for p in PL["RONDS"] if p["r"] == .48 and p["y"] > 150]
for q in ((6, 268), (14, 268), (6, 277), (14, 277)): groupe("fond_attente"); LAMPES.append((q[0], q[1] - 200, 5.8, 55))
ATT = ("fond_attente", "banquettes", "banquettes_e", "navire", "lampadaire", "lampadaires_", "sofa_n", "sofa_s", "sofa_dos", "fauteuils_s", "table_ronde", "poele", "aquarium", "bureau_huissier", "murs_a", "muret_attente", "plantes_a"); monte(*ATT)
groupe("fond_jardin"); [LAMPES.append((x, y, 5.6, 34)) for x in (21.8, 54.2) for y in (25, 33, 41, 49, 57)]
groupe("galerie"); [LAMPES.append((x, y, ZE + 4.6, 34)) for x in (21.8, 54.2) for y in (22, 32, 42, 52)]
