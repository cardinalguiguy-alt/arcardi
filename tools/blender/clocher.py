"""
 =============================================================================
 clocher.py — LA CHAMBRE DES CLOCHES (2026-12-25)
 Mêmes briques, mêmes matières, même caméra que la cathédrale : la tête de `nef.py` est lue telle quelle (jusqu'à « UNE TRAVÉE »). Le plan vient du jeu (`node tools/clocher-plan.mjs <dossier>`).
 D'après de vrais beffrois (Lausanne, Orléans, Rouen) : une charpente de chêne qui porte les cloches, un mouton de bois au-dessus de chacune, une roue, une corde ; des baies à abat-sons.
 USAGE : blender -b -P tools/blender/clocher.py -- <dossier> <jeu|cloches|pano|maille|gens|ville> <finesse> <échantillons> [pièces ou vues] [jour,nuit]
   `jeu`     le fond et les pièces triées ; `cloches` : chaque cloche, sous vingt-neuf angles (le mouvement), et sa roue ;
   `pano`    la chambre vue de l'intérieur, sans ce qui bouge ; `maille` : son volume en léger, et les cloches, les roues, les battants, les oiseaux en vrais objets ; `gens` : la lumière que reçoit quelqu'un ;
   `ville`   ce qu'on voit par les baies : la vraie Valley Town, tout autour de soi, à la belle saison, l'automne et l'hiver (SAISON=ete|automne|hiver).
 Le repère : X = x − 100, Y = H − y.
 =============================================================================
"""
import os
ICI = os.path.dirname(os.path.abspath(__file__)); exec(compile(open(os.path.join(ICI, "nef.py"), encoding="utf8").read().split("# ─── UNE TRAVÉE")[0], "nef.py", "exec"))
CL = json.load(open(os.path.join(OUT, "clocher.json"))); X_ = lambda x: x - CL["X0"]; SA, BA, CH = CL["SALLE"], CL["BAIES"], CL["CHARPENTE"]; H = CL["H"]; HS = SA["haut"]; W = 20; P.W = W
mat("bronze", "#c08a3e", 0.36, 0.82, c2="#7f7a4a", ech=2.2, relief=0.12); mat("bronze_c", "#e0ae58", 0.30, 0.85, c2="#a8803c", ech=3); mat("ardoise_c", "#6c7689", 0.7, c2="#4f586c", ech=4); mat("chene_v", "#8a5f3a", 0.7, c2="#5f3d21", ech=4, relief=0.2); mat("chene_p", "#a27a50", 0.75, c2="#7b5734", ech=3.4, relief=0.12); mat("chene_q", "#94693f", 0.75, c2="#6d4a2a", ech=3.0, relief=0.12); mat("fente", "#24160e", 1.0)
mat("corde", "#d8bd86", 0.9, c2="#b39358", ech=14); mat("laine_r", "#c23b3b", 0.95); mat("laine_b", "#f1e6cf", 0.95); mat("plume", "#8b97a8", 0.8, c2="#6f7b8e", ech=9); mat("plume_c", "#c3ccd6", 0.8); mat("col", "#4f8f82", 0.5, 0.2, c2="#80608f", ech=9); mat("bec", "#d99a3e", 0.6); mat("oeil", "#15110f", 0.2); mat("effraie", "#c98f4b", 0.85, c2="#a77238", ech=10); mat("effraie_c", "#f6ead2", 0.85); mat("grain", "#dcb65f", 0.9); mat("sac", "#c7ab7c", 0.95, c2="#a98d60", ech=8); mat("lanterne", "#ffd58a", 0.4, emi=("#ffb95a", 1.2, 22.0)); mat("papier", "#efe0b9", 0.9)

# ─── LES CLOCHES ─────────────────────────────────────────────────────────────
PROFIL = [(0.0, -.10), (.30, -.10), (.50, -.17), (.54, -.5), (.60, -.85), (.68, -1.12), (.82, -1.42), (.90, -1.615), (.975, -1.62), (1.0, -1.59), (.965, -1.52), (.93, -1.46), (.945, -1.44), (.92, -1.41), (.86, -1.34), (.80, -1.24), (.745, -1.13), (.755, -1.115), (.735, -1.10), (.70, -1.0), (.665, -.86), (.635, -.70), (.615, -.52), (.632, -.50), (.632, -.46), (.61, -.44), (.60, -.30), (.612, -.285), (.612, -.25), (.595, -.235), (.575, -.13), (.50, -.045), (.32, 0.0), (0.0, 0.0)]
rayon = lambda z: next((a[0] + (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1] or 1) for a, b in zip(PROFIL[9:], PROFIL[10:]) if a[1] <= z <= b[1]), .6)
def etoile(x, z, r, n=5): return [(x + (r if i % 2 == 0 else r * .42) * math.sin(math.pi * i / n), z + (r if i % 2 == 0 else r * .42) * math.cos(math.pi * i / n)) for i in range(2 * n)]
def mets(o, mt):                                       # poser un objet (en léger, `maille`, une pièce trop petite n'existe pas)
    if o: o.matrix_world = mt @ o.matrix_basis
def cloche(i):
    c = CL["CLOCHES"][i]; r, x, y, z0 = c["r"], X_(c["x"]), Y(c["y"]), c["z"] - CL["MOUTON"]; K = 48 if MODE != "maille" else 40
    bm = bmesh.new(); R = []; n = K
    for a, b in PROFIL: R.append([bm.verts.new((x + r * a * math.cos(TAU * k / n), y + r * a * math.sin(TAU * k / n), z0 + r * b)) for k in range(n)])
    [bm.faces.new((p[k], p[(k + 1) % n], q[(k + 1) % n], q[k])) for p, q in zip(R, R[1:]) for k in range(n)]; bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5); lie(bm, "bronze", lisse=True)
    for zz, m in ((-.375, "bronze_c"), (-1.22, "bronze_c")): tour([(rayon(zz) + .012, zz - .02), (rayon(zz) + .03, zz), (rayon(zz) + .012, zz + .02)] if False else [(r * (rayon(zz) + .004), z0 + r * (zz - .022)), (r * (rayon(zz) + .028), z0 + r * zz), (r * (rayon(zz) + .004), z0 + r * (zz + .022))], m, x, y, K)
    if MODE != "maille" or True:                       # l'inscription : des lettres en relief, tout autour, entre les deux filets ; dessous, des étoiles
        n = [34, 28, 24][i]; g = random.Random(i + 3)
        for k in range(n):
            if g.random() < .16: continue
            a = TAU * k / n; h, l = g.choice([.085, .085, .07]) * r, g.choice([.05, .06, .035]) * r; q = r * (rayon(-.405) + .006); mets(boite(-l / 2, l / 2, -.02 * r, .02 * r, -h / 2, h / 2, "bronze_c"), tr(x + q * math.sin(a), y - q * math.cos(a), z0 - r * .44) @ Matrix.Rotation(a, 4, 'Z'))
        for k in range(8 if i == 0 else 6):
            a = TAU * k / (8 if i == 0 else 6); zz = -.80; q = r * (rayon(zz) + .004); mets(plaque(etoile(0, 0, (.17 if k % 2 == 0 else .10) * r), [], 0, .035 * r, "bronze_c"), tr(x + q * math.sin(a), y - q * math.cos(a), z0 + r * zz) @ Matrix.Rotation(a, 4, 'Z') @ Matrix.Rotation(math.radians(90 - 11), 4, 'X'))
    # les anses, puis le mouton : une pièce de bois cerclée de fer, plus haute au milieu
    for s in (-1, 1): tube([(x + s * .26 * r, y, z0 - .03), (x + s * .30 * r, y, z0 + .10 * r), (x + s * .12 * r, y, z0 + .24 * r)], .055 * r, "bronze"); tube([(x, y + s * .26 * r, z0 - .03), (x, y + s * .28 * r, z0 + .10 * r), (x, y + s * .12 * r, z0 + .24 * r)], .055 * r, "bronze")
    z = c["z"]; l = .70 * r + .16; b, h = .20 * r + .08, .30 * r + .10; bm = bmesh.new(); V = [[bm.verts.new((x + s * b, y + v * l, z + q)) for s, q in ((-1, -.26), (1, -.26), (1, -.26 + (h + .26) * k), (-1, -.26 + (h + .26) * k))] for v, k in ((-1, .72), (-.45, 1.0), (.45, 1.0), (1, .72))]
    [bm.faces.new((V[j][k], V[j][(k + 1) % 4], V[j + 1][(k + 1) % 4], V[j + 1][k])) for j in range(3) for k in range(4)]; bm.faces.new(V[0][::-1]); bm.faces.new(V[3]); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); lie(bm, "chene_v", bis=.03)
    for s in (-.62, -.2, .2, .62): boite(x - b - .03, x + b + .03, y + s * l - .045, y + s * l + .045, z - .29, z + h * (1 - .18 * abs(s)) + .03, "fer")
    # ⚠️ dans la vue du jeu, l'essieu s'arrête au mouton : sa moitié sud, vue d'en haut, barrait chaque cloche d'un trait noir (la poutre du sud y perd ses paliers) ; en 3D, il est entier
    ax = Y(CH["ys"]) - .2 if MODE in ("maille", "pano", "gens") else y - .3; mets(tour([(.052, 0), (.052, 1)], "fer", 0, 0, 10), tr(x, ax, z) @ Matrix.Rotation(-math.pi / 2, 4, 'X') @ Matrix.Diagonal((1, 1, Y(CH["yn"]) + .2 - ax, 1)))
def battant(i): c = CL["CLOCHES"][i]; r, x, y, z0 = c["r"], X_(c["x"]), Y(c["y"]), c["z"] - CL["MOUTON"]; cyl(x, y, z0 - 1.40 * r, z0 - .12 * r, .045 * r, "fer", 8); boule(x, y, z0 - 1.44 * r, .155 * r, "fer", (1, 1, 1.15), 8); cyl(x, y, z0 - 1.74 * r, z0 - 1.5 * r, .06 * r, "fer", 8)
def roue(i):
    c = CL["CLOCHES"][i]; R, x, y, z = c["roue"], X_(c["x"]), Y(CL["ROUE_Y"]), c["z"]
    for s in (-1, 1): tube([(a, y + s * .075, b) for a, b in cercle(x, z, R, 40)], .055, "chene_v", True)
    tube([(a, y, b) for a, b in cercle(x, z, R - .05, 40)], .05, "chene", True); mets(tour([(.17, -.14), (.17, .14)], "chene_v", 0, 0, 12), tr(x, y, z) @ Matrix.Rotation(math.pi / 2, 4, 'X'))
    for k in range(8): a = TAU * k / 8; mets(boite(.1, R - .02, -.035, .035, -.05, .05, "chene_v"), tr(x, y, z) @ Matrix.Rotation(-a, 4, 'Y'))

# ─── LA SALLE ────────────────────────────────────────────────────────────────
x0, x1, yn, ys = X_(SA["x0"]), X_(SA["x1"]), Y(SA["y0"]), Y(SA["y1"]); EP = 1.15; COUPE = 1.05
def baie(x, ouverte, sans=False):                       # une baie dans un mur : ses moulures, un meneau et une petite rose, ses abat-sons ou sa balustrade ; X le long du mur, −Y vers nous
    l, zb, zi, za = BA["l"], (BA["libre"] if ouverte else BA["z0"]), BA["zi"], BA["za"]
    moulure(x, l, zb, zi, za, -.04, .11, e=.06); moulure(x, l, zb, zi, za, .16, .08, e=-.02)
    if not ouverte:
        boite(x - l / 2 - .22, x + l / 2 + .22, -.14, .5, zb - .26, zb, "pierre_l", .04); cyl(x, .62, zb, zi, .10, "pierre_l", 10)
        for s in (-1, 1): tube([(a, .62, b) for a, b in ogive(x + s * l / 4, l / 2, zb, zi - .35, zi + .55, 6)], .07, "pierre_l")
        tube([(a, .62, b) for a, b in cercle(x, zi + .98, .40, 20)], .07, "pierre_l", True); n = 9
        for k in range(n): zz = zb + .15 + (zi - zb + .3) * k / n; bm = bmesh.new(); q = [(.30, zz + .60), (1.16, zz), (1.16, zz - .07), (.30, zz + .53)]; A0, A1 = [bm.verts.new((x - l / 2, a, b)) for a, b in q], [bm.verts.new((x + l / 2, a, b)) for a, b in q]; [bm.faces.new((A0[j], A0[(j + 1) % 4], A1[(j + 1) % 4], A1[j])) for j in range(4)]; bmesh.ops.recalc_face_normals(bm, faces=bm.faces); lie(bm, "ardoise_c")
    elif not sans:
        boite(x - l / 2, x + l / 2, .18, .52, zb, zb + .16, "pierre_l", .03)
def mur(l, baies, nom=None):                            # le mur entier : X de 0 à l, son nu à y = 0, son épaisseur derrière
    plaque([(-EP, 0), (l + EP, 0), (l + EP, HS), (-EP, HS)], [ogive(x, BA["l"], BA["libre"] if o else BA["z0"], BA["zi"], BA["za"], 10) for x, o in baies], EP / 2, EP, "pierre"); [baie(x, o) for x, o in baies]
    pts = [0] + sorted(v for x, o in baies if o for v in (x - BA["l"] / 2, x + BA["l"] / 2)) + [l]
    for a, b in zip(pts[::2], pts[1::2]): boite(a, b, -.34, .02, 0, .42, "pierre_l", .05); boite(a, b, -.22, .02, .42, .56, "pierre_l", .04)       # la retraite : un ressaut de pierre, tout autour
    boite(-EP, l + EP, -.16, .02, 11.95, 12.2, "pierre_l", .05); boite(-EP, l + EP, -.08, .02, 2.05, 2.2, "pierre_l", .03) if not any(o for _, o in baies) else None
    for x, o in baies:
        if o: [boite(a, b, -.10, .02, 2.05, 2.2, "pierre_l", .03) for a, b in ()]
def balustre(x, l, y, h=1.02):
    boite(x - l / 2, x + l / 2, y - .16, y + .16, h - .16, h, "pierre_l", .04); boite(x - l / 2, x + l / 2, y - .14, y + .14, 0, .16, "pierre_l", .03); n = int(l / .42)
    for k in range(n): q = x - l / 2 + l * (k + .5) / n; tour([(.09, .16), (.06, .24), (.115, .42), (.10, .52), (.055, .70), (.095, h - .16)], "pierre_l", q, y, 10)
def place_(n0, mt): [mets(o, mt) for o in G[DANS[0]][n0:]]
nb = lambda: len(G.get(DANS[0], []))
BX, BY, L_, D_ = [X_(x) for x in BA["x"]], [Y(y) for y in BA["y"]], x1 - x0, yn - ys
def mur_nord(): n0 = nb(); mur(L_, [(BX[0] - x0, False), (BX[1] - x0, True), (BX[2] - x0, False)]); place_(n0, tr(x0, yn)); balustre(BX[1], BA["l"], yn + .55)
def mur_sud(): n0 = nb(); mur(L_, [(x1 - BX[2], False), (x1 - BX[1], True), (x1 - BX[0], False)]); place_(n0, tr(x1, ys) @ Matrix.Rotation(math.pi, 4, 'Z')); balustre(BX[1], BA["l"], ys - .55)
def mur_cote(s): n0 = nb(); q = [(yn - b if s > 0 else b - ys, False) for b in BY]; mur(D_, q); place_(n0, (tr(x1, yn) @ Matrix.Rotation(-math.pi / 2, 4, 'Z')) if s > 0 else (tr(x0, ys) @ Matrix.Rotation(math.pi / 2, 4, 'Z')))
def plancher():
    g = random.Random(8); boite(x0 - .5, x1 + .5, ys - .5, yn + .5, -.4, -.05, "fente"); r = CL["ESCALIER"]["r"]; ex, ey = X_(CL["ESCALIER"]["x"]), Y(CL["ESCALIER"]["y"]); v = ys - .02; k = 0
    while v < yn:
        l = .46; u = x0 - g.uniform(0, 2.4)
        while u < x1:
            w = g.uniform(2.2, 4.2); a, b = max(u, x0), min(u + w, x1); m = g.choice(["chene_p", "chene_q", "chene_p"]); u += w + .02
            if b - a < .05: continue
            if v + l > ey - r and v < ey + r:                # autour de l'escalier, les planches sont coupées
                e = max(0, r * r - min((v - ey) ** 2, (v + l - ey) ** 2 if (v - ey) * (v + l - ey) > 0 else 0)) ** .5
                for p, q in ((a, min(b, ex - e)), (max(a, ex + e), b)):
                    if q - p > .05: boite(p, q, v, v + l - .025, -.06, g.uniform(-.008, .006), m, .012)
                continue
            boite(a, b, v, v + l - .025, -.06, g.uniform(-.008, .006), m, .012)
            for q in (a + .12, b - .12): [cyl(q, v + t, 0, .012, .028, "fer", 6) for t in (.12, .33)] if MODE != "maille" else None
        v += l; k += 1
def escalier():
    e = CL["ESCALIER"]; x, y, r = X_(e["x"]), Y(e["y"]), e["r"]; tour([(r + .10, -.02), (r + .10, .07), (r - .02, .07), (r - .02, -5)], "pierre_o", x, y, 28); cyl(x, y, -5, .75, .11, "pierre_l", 10); boule(x, y, .86, .15, "pierre_l")
    for k in range(15):                                 # les marches tournent en descendant, depuis l'est
        a, z = -k * TAU / 13, -.05 - k * .30; bm = bmesh.new(); q = [(0, 0)] + [((r - .02) * math.cos(a - j * TAU / 13 / 3), (r - .02) * math.sin(a - j * TAU / 13 / 3)) for j in range(4)]; A0, A1 = [bm.verts.new((x + u, y + v, z)) for u, v in q], [bm.verts.new((x + u, y + v, z - .30)) for u, v in q]; bm.faces.new(A0); bm.faces.new(A1[::-1]); [bm.faces.new((A0[j], A1[j], A1[(j + 1) % 5], A0[(j + 1) % 5])) for j in range(5)]; bmesh.ops.recalc_face_normals(bm, faces=bm.faces); lie(bm, "pierre")
def rampe(nord):                                       # le garde-corps de fer : deux moitiés, l'une derrière celui qui monte, l'autre devant ; ouvert vers l'est
    e = CL["ESCALIER"]; x, y, r = X_(e["x"]), Y(e["y"]), e["r"] + .03; a0, a1 = (.52, math.pi) if nord else (math.pi, TAU - .52); n = 9; Q = [(x + r * math.cos(a0 + (a1 - a0) * k / 16), y + r * math.sin(a0 + (a1 - a0) * k / 16)) for k in range(17)]; tube([(*q, 1.0) for q in Q], .05, "chene_v"); tube([(*q, .16) for q in Q], .028, "fer")
    for k in range(0, 17, 2): cyl(*Q[k], .06, 1.0, .026, "fer", 6)
    q = Q[0] if nord else Q[-1]; cyl(*q, 0, 1.12, .07, "chene_v", 8); boule(*q, 1.2, .11, "laiton")
ep = CH["ep"] / 2; CX_, YN_, YS_, ZP = [X_(x) for x in CH["x"]], Y(CH["yn"]), Y(CH["ys"]), CH["z"]
def liens(x, y, s, m="chene_v"): mets(boite(-.13, .13, -.10, .10, 0, 2.15, m, .02), tr(x, y, ZP - 1.95) @ Matrix.Rotation(s * math.radians(43), 4, 'Y'))
def poteau(x, y): boite(x - .34, x + .34, y - .34, y + .34, 0, .34, "pierre_l", .05); boite(x - ep, x + ep, y - ep, y + ep, .34, ZP - .4, "chene_v", .035)
def charpente_n():
    [poteau(x, YN_) for x in CX_]; boite(x0 + .1, x1 - .1, YN_ - .25, YN_ + .25, ZP - .42, ZP + .12, "chene_v", .04); boite(x0 + .1, x1 - .1, YN_ - .2, YN_ + .2, 12.75, 13.15, "chene_v", .04)
    for i, x in enumerate(CX_): [liens(x, YN_, s) for s in (-1, 1) if not (i == 0 and s < 0) and not (i == 3 and s > 0)]
    for a, b in zip(CX_, CX_[1:]): boite(a + ep, b - ep, YN_ - .11, YN_ + .11, 2.75, 3.0, "chene", .02)
    [boite(X_(c["x"]) - .22, X_(c["x"]) + .22, YN_ - .2, YN_ + .2, ZP + .12, ZP + .60, "fer", .03) for c in CL["CLOCHES"]]
def charpente_s():
    [poteau(x, YS_) for x in CX_]; boite(x0 + .1, x1 - .1, YS_ - .25, YS_ + .25, ZP - .42, ZP + .12, "chene_v", .04); [boite(x - ep * .9, x + ep * .9, YS_ + .25, YN_ - .25, ZP - .30, ZP + .08, "chene_v", .03) for x in CX_]
    if MODE in ("maille", "pano", "gens"): [boite(X_(c["x"]) - .22, X_(c["x"]) + .22, YS_ - .2, YS_ + .2, ZP + .12, ZP + .60, "fer", .03) for c in CL["CLOCHES"]]
def lanterne(x, y, z): q = min(CX_, key=lambda v: abs(v - x)); tube([(q, y, z + 1.5), (x, y, z + 1.5), (x, y, z + .62)], .028, "fer"); tube([(q, y, z + .8), (x + (q - x) * .45, y, z + 1.5)], .022, "fer"); cyl(q, y, z + .6, ZP - .3, .05, "fer", 6); boite(x - .19, x + .19, y - .19, y + .19, z - .05, z, "fer"); [cyl(x + a * .16, y + b * .16, z, z + .42, .018, "fer", 6) for a in (-1, 1) for b in (-1, 1)]; cyl(x, y, z + .02, z + .26, .075, "lanterne", 10); tour([(.27, z + .42), (.10, z + .58), (.05, z + .64), (0, z + .64)], "fer", x, y, 4, a0=math.pi / 4)
LANT = [(X_(q["x"]), Y(q["y"]), q["z"]) for q in CL["LANTERNES"]]
def engrenage(x, y, z, r, n, m="laiton", e=.09):        # une roue dentée, dans le plan de l'image
    c = []
    for k in range(n): c += [(x + r * q * math.cos(TAU * (k + t) / n), z + r * q * math.sin(TAU * (k + t) / n)) for q, t in ((.88, 0), (1, .14), (1, .42), (.88, .56))]
    plaque(c, [[(x + r * .55 * math.cos(TAU * j / 5 + b) if False else x + r * (.70 if q else .26) * math.cos(TAU * (j + u) / 5), z + r * (.70 if q else .26) * math.sin(TAU * (j + u) / 5)) for q, u in ((0, .22), (1, .10), (1, .5), (1, .90), (0, .78))] for j in range(5)], y, e, m); mets(tour([(r * .16, -.1), (r * .16, .1)], "laiton", 0, 0, 10), tr(x, y, z) @ Matrix.Rotation(math.pi / 2, 4, 'X'))
def mecanisme():                                       # l'horloge de la tour : une cage de fer forgé, trois roues, un tambour et ses poids, le balancier ; c'est elle qui mène les aiguilles de la nef
    m = CL["MECANISME"]; x, y, l, h, z = X_(m["x"]), Y(m["y"]), m["w"] / 2 - .08, m["h"] / 2 - .06, m["z"]; boite(x - l - .1, x + l + .1, y - h - .08, y + h + .08, 0, .22, "pierre_l", .04)
    for a in (-1, 1):
        for b in (-1, 1): boite(x + a * l - .05, x + a * l + .05, y + b * h - .05, y + b * h + .05, .2, z, "fer", .01); boule(x + a * l, y + b * h, z + .1, .09, "laiton")
        boite(x + a * l - .04, x + a * l + .04, y - h, y + h, z - .1, z, "fer")
    for b in (-1, 1): [boite(x - l, x + l, y + b * h - .045, y + b * h + .045, q, q + .09, "fer") for q in (.5, z - .1)]
    engrenage(x - .28, y - .30, 1.42, .50, 26); engrenage(x + .38, y - .24, 1.72, .30, 16, "bronze_c"); engrenage(x + .36, y - .34, 1.04, .24, 12); mets(tour([(.22, -.28), (.22, .28)], "chene_v", 0, 0, 14), tr(x - .28, y + .1, 1.42) @ Matrix.Rotation(math.pi / 2, 4, 'X'))
    boite(x - .24, x + .24, y - .42, y - .40, 2.02, 2.36, "papier"); tube([(a, y - .43, b) for a, b in cercle(x, 2.19, .15, 16)], .012, "fer", True)
def tableau():                                         # la planche des sonneurs, au mur : des noms gravés, année après année
    t = CL["TABLEAU"]; x, y, z = X_(t["x"]), Y(t["y"]), t["z"]; boite(x - .66, x + .66, y - .09, y + .02, z - .62, z + .62, "chene_v", .03); boite(x - .57, x + .57, y - .12, y - .08, z - .53, z + .53, "chene_c"); g = random.Random(2)
    for k in range(7): [boite(a, a + w, y - .128, y - .118, z + .36 - k * .135, z + .40 - k * .135, "fente") for a, w in ((x - .48, .2), (x - .22, g.uniform(.25, .6)))]
def choses():                                          # ce qui traîne : le sac de grain de Théodore et sa gamelle, un tabouret, des cordes de rechange, une échelle couchée au mur
    x, y = X_(103.2), Y(35.35); tour([(.36, 0), (.42, .16), (.40, .5), (.30, .72), (.33, .80), (.22, .78)], "sac", x, y, 14, 5, .05); tour([(0, .74), (.24, .76), (0, .84)], "grain", x, y, 10); tour([(.16, 0), (.24, .10), (.22, .11), (.14, .04), (0, .04)], "laiton", x + .85, y - .25, 14); boule(x + .85, y - .25, .05, .17, "grain", (1, 1, .35))
    for k in range(5): tube([(a, b, .07 + k * .085) for a, b in cercle(X_(113.35), Y(35.0), .34 - .02 * (k % 2), 18)], .05, "corde", True)
    x, y = X_(114.0), Y(36.0); [cyl(x + a * .16, y + b * .16, 0, .52, .035, "chene_v", 6) for a in (-1, 1) for b in (-1, 1)]; cyl(x, y, .50, .58, .29, "chene_c", 14)
    n = CL["NID"]; x, y = X_(n["x"]), Y(n["y"]) + .3; g = random.Random(4); [tube([(x + .30 * math.cos(a), y + .2 * math.sin(a), 12.2 + g.uniform(0, .16)), (x + .30 * math.cos(a + .9), y + .2 * math.sin(a + .9), 12.2 + g.uniform(0, .2))], .02, "paille") for a in (g.uniform(0, TAU) for _ in range(26))]
def pigeon(x=0, y=0, z=0):                             # au vrai rapport : un pigeon fait un sixième d'un homme. Il regarde vers +X
    boule(x, y, z + .20, .15, "plume", (1.35, .86, .86), 8); boule(x - .17, y, z + .20, .09, "plume", (1.9, .7, .42), 6); boule(x + .13, y, z + .30, .085, "col", (.95, .9, 1.25), 8); boule(x + .17, y, z + .415, .072, "plume", (1.05, .95, .95), 8); mets(tour([(.022, 0), (0, .075)], "bec", 0, 0, 6), tr(x + .235, y, z + .405) @ Matrix.Rotation(math.radians(98), 4, 'Y'))
    for s in (-1, 1): boule(x - .03, y + s * .10, z + .225, .115, "plume_c", (1.45, .42, .74), 7); boule(x + .195, y + s * .058, z + .43, .016, "oeil", (1, 1, 1), 5); cyl(x + .02, y + s * .045, z, z + .10, .012, "bec", 5)
    boule(x - .10, y, z + .24, .10, "plume", (1.5, 1.05, .3), 6)
def chouette(x=0, y=0, z=0):                           # une effraie, tournée vers nous (−Y) : un cœur blanc, deux yeux noirs
    boule(x, y, z + .32, .22, "effraie", (.88, .84, 1.42), 10); boule(x, y - .075, z + .30, .18, "effraie_c", (.80, .72, 1.42), 10); boule(x, y, z + .70, .20, "effraie", (1.04, .92, .92), 10)
    for s in (-1, 1): boule(x + s * .075, y - .135, z + .715, .105, "effraie_c", (.95, .55, 1.12), 8); boule(x + s * .072, y - .205, z + .725, .030, "oeil", (1, .8, 1.15), 6); boule(x + s * .185, y + .02, z + .32, .16, "effraie", (.45, .8, 1.5), 8); cyl(x + s * .06, y - .06, z - .02, z + .06, .022, "bec", 5)
    boule(x, y - .205, z + .655, .022, "bec", (.8, 1, 2.0), 6)
def corde_():                                          # un mètre de corde, et sa poignée de laine : le jeu les étire
    cyl(0, 0, -1, 0, .032, "corde", 7)
def poignee(): [cyl(0, 0, -.62 + k * .155, -.62 + (k + 1) * .155, .062, "laine_r" if k % 2 == 0 else "laine_b", 9) for k in range(4)]; tube([(0, 0, -.62), (.03, 0, -.95), (-.02, .02, -1.2)], .03, "corde")

groupe("fond", lambda: (plancher(), mur_nord(), escalier(), tableau())); groupe("cotes", lambda: (mur_cote(1), mur_cote(-1))); groupe("rampe_n", lambda: rampe(True)); groupe("rampe_s", lambda: rampe(False)); groupe("charpente_n", charpente_n); groupe("charpente_s", lambda: (charpente_s(), [lanterne(*q) for q in LANT if MODE != "maille"])); groupe("mecanisme", mecanisme); groupe("choses", choses)
LEGERS = (tour, boule, lie, tube, plaque)
if MODE == "maille": tour, boule, lie, tube, plaque = _tour, _boule, _lie, _tube, _plaque      # ce qui bouge se voit de tout près : en vrai volume, pas en léger
if MODE == "maille": groupe("lanternes", lambda: [lanterne(*q) for q in LANT])      # leur bras et leurs montants sont fins : en léger ils disparaissaient, et leur image se collait au mur
for i in range(3): groupe(f"cloche{i}", lambda: cloche(i)); groupe(f"battant{i}", lambda: battant(i)); groupe(f"roue{i}", lambda: roue(i))
bpy.context.view_layer.update()

MOBILES = [f"{n}{i}" for n in ("cloche", "battant", "roue") for i in range(3)]; FIXES = [g for g in G if g not in MOBILES]
essieu = lambda i: Vector((X_(CL["CLOCHES"][i]["x"]), Y(CL["CLOCHES"][i]["y"]), CL["CLOCHES"][i]["z"]))

# ─── LA LUMIÈRE ──────────────────────────────────────────────────────────────
def lampe(t, x, y, z, e, c, **k):
    l = bpy.data.lights.new("l", t); l.energy = e; l.color = c; [setattr(l, a, v) for a, v in k.items()]; o = bpy.data.objects.new("l", l); o.location = (x, y, z); S.objects.link(o); return o
bg = next(n for n in sc.world.node_tree.nodes if n.type == 'BACKGROUND'); sun = bpy.data.objects["Soleil"]; LJ, LN = [], []
def ciel(c, f): bg.inputs[0].default_value = (*c, 1); bg.inputs[1].default_value = f
def vers(o, v): o.rotation_euler = Vector(v).normalized().to_track_quat('-Z', 'Y').to_euler()
def nuit(on):
    for b, a, z in NUIT: b.inputs['Emission Strength'].default_value = z if on else a
    for L, v in ((LN, on), (LJ, not on)): [setattr(o, "hide_render", not v) for o in L]
for q in LANT: LN.append(lampe('POINT', q[0], q[1] - .5, q[2] - .15, 520, (1.0, .66, .34), shadow_soft_size=.3))
LN.append(lampe('POINT', X_(103.75), Y(43.15), -1.4, 60, (1.0, .62, .30), shadow_soft_size=.4))
for x in BX: a = lampe('AREA', x, yn + 2.2, 7.6, 420, (.45, .58, 1.0), shape='RECTANGLE', size=2.6, size_y=5); vers(a, (0, -1, -.75)); LN.append(a)
for x in BX: a = lampe('AREA', x, yn + 2.4, 8.0, 620 if x == BX[1] else 430, (.80, .90, 1.0), shape='RECTANGLE', size=2.6, size_y=6); vers(a, (0, -1, -.62)); LJ.append(a)
for a in LJ + LN: a.visible_camera = False
voir = lambda n, v=True, r=True: [(setattr(o, "visible_camera", v), setattr(o, "hide_render", not r)) for o in G.get(n, [])]

if MODE in ("jeu", "cloches"):
    # Le mur du sud est coupé bas, les petits côtés sont tranchés : on voit la salle comme dans une maison de poupée.
    def sud():
        for a, b in ((x0 - EP, BX[1] - BA["l"] / 2), (BX[1] + BA["l"] / 2, x1 + EP)): boite(a, b, ys - EP, ys, -.4, COUPE, "pierre", .02); boite(a, b, ys - EP, ys, COUPE, COUPE + .06, "coupe")
        boite(BX[1] - BA["l"] / 2, BX[1] + BA["l"] / 2, ys - EP, ys, -.4, -.02, "pierre_l"); balustre(BX[1], BA["l"], ys - .62, .94)
    def tranches():
        for a, b in ((x0 - EP, x0), (x1, x1 + EP)): boite(a, b, ys - .001, yn, 0, HS - .01, "pierre"); boite(a, b, ys - .06, ys, COUPE, HS, "coupe"); boite(a, b, ys - .06, yn, HS, HS + .06, "coupe")
        boite(x0 - EP, x1 + EP, yn, yn + EP, HS, HS + .06, "coupe")
    groupe("sud", sud); groupe("fond", tranches); CIEL = {}
    for p in ("jour", "nuit"): verre(f"ciel-{p}", f"ciel-{p}.png", 1.0, 1.0 if p == "nuit" else 0.0); groupe(f"ciel-{p}", lambda: carreau(x0 - .6, x1 + .6, -4.2, 11.4, yn + EP + .35, f"ciel-{p}")); CIEL[p] = G[f"ciel-{p}"]
    a = lampe('AREA', 10, ys - 9, 21, 5200, (1.0, .95, .85), shape='RECTANGLE', size=22, size_y=12); vers(a, (0, 1.0, -1.05)); LJ.append(a); a = lampe('AREA', 4, ys - 3, 17, 900, (1.0, .86, .62), shape='RECTANGLE', size=5, size_y=5); vers(a, (.55, .6, -1)); LJ.append(a); a = lampe('AREA', 10, ys - 9, 20, 1300, (.42, .50, 1.0), shape='RECTANGLE', size=22, size_y=10); vers(a, (0, 1, -1)); LN.append(a); sun.hide_render = True
    json.dump({"mats": ID}, open(os.path.join(OUT, "ancres-bains.json"), "w")); PIECES = ["fond", "rampe_n", "rampe_s", "charpente_n", "charpente_s", "mecanisme", "choses", "sud"]
    groupe("pigeon", lambda: pigeon(4.0, Y(40), 0)); groupe("chouette", lambda: chouette(6.0, Y(40), 0))
    def cadre_de(n):
        if n == "fond": return x0 - EP - .15, x1 + EP + .15, ys - .1, yn + HS + 1.6
        bpy.context.view_layer.update(); p = [o.matrix_world @ Vector(c) for o in G[n] for c in o.bound_box]; u, v = [q.x for q in p], [q.y + q.z for q in p]; return math.floor((min(u) - .2) * 4) / 4, math.ceil((max(u) + .2) * 4) / 4, math.floor((min(v) - .2) * 4) / 4, math.ceil((max(v) + .2) * 4) / 4
    noms = PIECES + ["pigeon", "chouette"] + [f"roue{i}" for i in range(3)]; cadres = {n: cadre_de(n) for n in noms}
    for i in range(3): c = CL["CLOCHES"][i]; L = CL["MOUTON"] + c["r"] * CL["FORME"]; e = essieu(i); d = math.ceil((L + c["r"] * .55 + .25) * 4) / 4; cadres[f"cloche{i}"] = (e.x - d, e.x + d, e.y + e.z - math.ceil((L + c["r"] + .2) * 4) / 4, e.y + e.z + math.ceil((c["r"] * 1.5 + .4) * 4) / 4)
    json.dump({"H": H, "PPC": FIN, "X0": CL["X0"], "cadres": cadres, "angles": [6 * k for k in range(-14, 15)]}, open(os.path.join(OUT, "cadres-rendu.json"), "w"))
    for passe in PASSES:
        nuit(passe == "nuit"); ciel((.20, .27, .62) if passe == "nuit" else (.86, .90, 1.0), .16 if passe == "nuit" else .62)
        for p, L in CIEL.items(): [setattr(o, "hide_render", p != passe) for o in L]
        if SEULS and SEULS[0] == "ensemble":
            [voir(g, not g.startswith("battant") and g not in ("pigeon", "chouette", "cotes"), g not in ("pigeon", "chouette", "cotes")) for g in G if not g.startswith("ciel")]; P.cadre(sc, cam, (x0 - EP - .15, x1 + EP + .15, ys - EP - .2, yn + HS + 1.6)); sc.render.image_settings.file_format = 'PNG'; sc.render.filepath = os.path.join(OUT, f"ensemble-{passe}.png"); bpy.ops.render.render(write_still=True); print("PIÈCE", passe, "ensemble OK", flush=True); continue
        if MODE == "jeu":
            for n in PIECES + ["pigeon", "chouette"]:
                if SEULS and n not in SEULS: continue
                [voir(g, g == n, g == n or g not in ("pigeon", "chouette", "cotes")) for g in G if not g.startswith("ciel")]; [setattr(o, "visible_camera", n == "fond") for o in CIEL[passe]]; P.cadre(sc, cam, cadres[n]); P.exr(sc, f"{passe}-{n}"); print("PIÈCE", passe, n, "OK", flush=True)
        else:
            [setattr(o, "visible_camera", False) for o in CIEL[passe]]; sc.render.use_persistent_data = False
            for i in range(3):
                if SEULS and str(i) not in SEULS: continue
                [voir(g, g == f"roue{i}", g == f"roue{i}" or g not in ("pigeon", "chouette", "cotes")) for g in G if not g.startswith("ciel")]; P.cadre(sc, cam, cadres[f"roue{i}"]); P.exr(sc, f"{passe}-roue{i}"); e = essieu(i); base_ = [(o, o.matrix_world.copy()) for o in G[f"cloche{i}"]]; [voir(g, g == f"cloche{i}", g not in ("pigeon", "chouette", "cotes", f"battant{i}", f"roue{i}", "charpente_s")) for g in G if not g.startswith("ciel")]; P.cadre(sc, cam, cadres[f"cloche{i}"])
                for k in range(-14, 15):
                    if os.environ.get("ANGLES") and str(k) not in os.environ["ANGLES"].split(","): continue
                    R_ = Matrix.Translation(e) @ Matrix.Rotation(math.radians(6 * k), 4, 'Y') @ Matrix.Translation(-e); [setattr(o, "matrix_world", R_ @ m) for o, m in base_]; P.exr(sc, f"{passe}-cloche{i}_{k + 14}")
                [setattr(o, "matrix_world", m) for o, m in base_]; print("PIÈCE", passe, "cloche", i, "OK", flush=True)
    sys.exit(0)

# ─── LA CHAMBRE FERMÉE ───────────────────────────────────────────────────────
def fermer():                                          # le mur du sud, entier, et le plafond de bois
    mur_sud(); boite(x0 - EP, x1 + EP, ys - EP, yn + EP, HS, HS + .3, "chene"); [boite(x - .2, x + .2, ys, yn, HS - .42, HS, "chene_v", .03) for x in [x0 + .8 + 1.6 * k for k in range(10)]]
ch_ = (tour, boule, lie, tube, plaque); tour, boule, lie, tube, plaque = LEGERS; groupe("ferme", fermer); tour, boule, lie, tube, plaque = ch_; bpy.context.view_layer.update()
YX = [Vector((X_(x), Y(y), z)) for x, y, z in CL["YEUX"]]

if MODE == "maille":
    import numpy as np
    from mathutils.bvhtree import BVHTree
    dg = bpy.context.evaluated_depsgraph_get(); MES, POSES = {}, []
    def releve(o): ev = o.evaluated_get(dg); me = ev.to_mesh(); me.calc_loop_triangles(); v = np.zeros(len(me.vertices) * 3, np.float32); me.vertices.foreach_get("co", v); t = np.zeros(len(me.loop_triangles) * 3, np.int32); me.loop_triangles.foreach_get("vertices", t); m = (o.data.materials[0] or me.materials[0]).name; l = bool(len(me.polygons)) and me.polygons[0].use_smooth; ev.to_mesh_clear(); return v.reshape(-1, 3), t.reshape(-1, 3), m, l
    n_ = 0
    for g in FIXES + ["ferme"]:
        for o in G[g]:
            k = o.data.name
            if k not in MES: MES[k] = releve(o)
            if len(MES[k][1]): POSES.append((k, np.array(o.matrix_world, np.float32)[:3])); n_ += len(MES[k][1])
    noms = {k: i for i, k in enumerate(MES)}; np.savez(os.path.join(OUT, "maille.npz"), moules=np.array([(v, t, m, l) for v, t, m, l in MES.values()], dtype=object), poses=np.array([noms[k] for k, _ in POSES]), mat=np.array([q for _, q in POSES])); print("MAILLE triangles", n_, "moules", len(MES), flush=True)
    VV, TT, n0 = [], [], 0
    for k, mw in POSES: v, t = MES[k][0], MES[k][1]; VV.append(v @ mw[:, :3].T + mw[:, 3]); TT.append(t + n0); n0 += len(v)
    arbre = BVHTree.FromPolygons(np.concatenate(VV).tolist(), np.concatenate(TT).tolist()); DIRS = [Vector((math.cos(a) * math.sqrt(1 - z * z), math.sin(a) * math.sqrt(1 - z * z), z)) for z, a in ((-.95 + 1.9 * (i + .5) / 260, i * 2.399963) for i in range(260))]; GX, GY, C_, bilan = [102 + 2 * i for i in range(9)], [34 + 2 * j for j in range(6)], [], []
    for y in GY:
        for x in GX:
            o = Vector((min(max(X_(x), 2.5), 17.5), Y(min(max(y, 34.9), 44.4)), 1.9)); B_ = np.zeros((260, len(YX)), np.float32)
            for i, d in enumerate(DIRS):
                P_, N_, _, dist = arbre.ray_cast(o, d)
                if P_ is None or dist < .05: B_[i] = 1; continue
                e = max(.05, abs(N_.dot(d))) / dist ** 2
                for j, q in enumerate(YX):
                    w = P_ - q; l = w.length; c = abs(N_.dot(w)) / l
                    if arbre.ray_cast(q, w / l, l - .08 - .01 * l)[0] is None: B_[i, j] = min(1.0, math.sqrt(max(.02, c) / l ** 2 / e))
            choix, m, V_ = [], np.zeros(260, np.float32), np.where(B_ > 0, .6 + .4 * B_, 0)
            for _ in range(4): g_ = np.maximum(V_, m[:, None]).sum(0); g_[choix] = -1; j = int(np.argmax(g_)); choix.append(j); m = np.maximum(m, V_[:, j])
            C_.append(choix); bilan.append(float((m <= 0).mean()))
    np.savez(os.path.join(OUT, "meilleurs.npz"), gx=GX, gy=GY, c=np.array(C_)); print("REGARD trous : moyenne", round(100 * sum(bilan) / len(bilan), 1), "%, au pire", round(100 * max(bilan), 1), "%", flush=True)
    # Ce qui bouge, chacun autour de son point d'attache : l'essieu, ou ses pattes.
    groupe("pigeon", pigeon); groupe("chouette", chouette); groupe("corde", corde_); groupe("poignee", poignee); bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get(); META = {}
    for g in MOBILES + ["pigeon", "chouette", "corde", "poignee"]:
        META[g] = []; e = essieu(int(g[-1])) if g in MOBILES else Vector((0, 0, 0)); Q = {}
        if g.startswith("roue"): e = Vector((e.x, Y(CL["ROUE_Y"]), e.z))
        for o in G[g]:
            v, t, m, l = releve(o)
            if not len(t): continue
            mw = np.array(o.matrix_world, np.float32); w = v @ mw[:3, :3].T + mw[:3, 3] - np.array(e); w[:, 1] *= -1; Q.setdefault((m, l), []).append((w, t))
        for (m, l), L in Q.items():
            n0 = 0; VV, TT = [], []
            for w, t in L: VV.append(w); TT.append(t + n0); n0 += len(w)
            META[g].append({"v": np.round(np.concatenate(VV) * 1000).astype(int).ravel().tolist(), "t": np.concatenate(TT).ravel().tolist(), "m": m, "l": l})
        print("MOBILIER", g, sum(len(q["t"]) // 3 for q in META[g]), "triangles", flush=True)
    json.dump({"chaises": META}, open(os.path.join(OUT, "mobilier.json"), "w")); sys.exit(0)

[setattr(o, "hide_render", True) for g in MOBILES for o in G[g]]
a = lampe('AREA', 10, 8.6 + ys, 12.4, 560, (1.0, .93, .82), shape='RECTANGLE', size=14, size_y=8); LJ.append(a); a = lampe('AREA', 10, ys + 5.5, .4, 260, (1.0, .90, .78), shape='RECTANGLE', size=13, size_y=8); a.rotation_euler = (math.pi, 0, 0); LJ.append(a)
for x in BX:                                            # ⚠️ derrière la baie du milieu, on vient au balcon : une lampe collée au mur en brûlait les ébrasements ; plus loin et plus grande, elle éclaire autant la salle
    m_ = x == BX[1]; a = lampe('AREA', x, ys - (7.5 if m_ else 2.4), 11.0 if m_ else 8.0, 900 if m_ else 420, (1.0, .92, .78), shape='RECTANGLE', size=6 if m_ else 2.6, size_y=6); vers(a, (0, 1, -.62)); LJ.append(a); a = lampe('AREA', x, ys - 2.2, 7.6, 150, (.45, .58, 1.0), shape='RECTANGLE', size=2.6, size_y=5); vers(a, (0, 1, -.75)); LN.append(a)
for q in LJ + LN: q.visible_camera = False
if MODE in ("pano", "gens"):                            # la chambre fermée est claire : les baies n'ont pas besoin des lampes de la vue du jeu
    for o in LJ[:3]: o.data.energy *= .62
def lumiere_de(passe):
    n = passe == "nuit"; sc.view_settings.exposure = -.25 if n else .35; nuit(n); ciel((.10, .15, .40) if n else (.62, .78, 1.0), .35 if n else 1.0); sun.hide_render = n; sun.data.energy = 6; sun.data.angle = math.radians(1.2); sun.data.color = (1.0, .90, .72); vers(sun, (.42, 1, -.86))
if MODE == "gens":                                     # ce que reçoit quelqu'un, selon l'endroit et le côté (comme `GENS=lumiere` de nef.py)
    import numpy as np
    GX, GY, GZ = [102.5 + 1.5 * i for i in range(11)], [35.2, 37.4, 39.6, 41.8, 44.2], [.95, 1.75]; bm = bmesh.new()
    for z in GZ:
        for y in GY:
            for x in GX: bmesh.ops.create_icosphere(bm, subdivisions=2, radius=.03, matrix=Matrix.Translation((X_(x), Y(y), z)))
    me = bpy.data.meshes.new("sondes"); bm.to_mesh(me); [setattr(q, "use_smooth", True) for q in me.polygons]; so = bpy.data.objects.new("sondes", me); S.objects.link(so); m = bpy.data.materials.new("sonde"); m.use_nodes = True; bs = next(q for q in m.node_tree.nodes if q.type == 'BSDF_PRINCIPLED'); bs.inputs['Base Color'].default_value = (1, 1, 1, 1); bs.inputs['Roughness'].default_value = 1; me.materials.append(m)
    ca = me.color_attributes.new("l", 'FLOAT_COLOR', 'POINT'); me.color_attributes.active_color = ca; me.attributes.active_color_name = "l"; bpy.ops.object.select_all(action='DESELECT'); so.select_set(True); bpy.context.view_layer.objects.active = so; sc.render.bake.target = 'VERTEX_COLORS'; sc.cycles.samples = 192; sc.cycles.use_denoising = False; sc.cycles.max_bounces = 6; N0 = np.zeros(len(me.vertices) * 3, np.float32); me.vertices.foreach_get("normal", N0); out = {"nor": N0.reshape(-1, 3)[:42], "gx": np.array(GX), "gy": np.array(GY), "gz": np.array(GZ)}
    for passe in ("jour", "nuit"): lumiere_de(passe); bpy.ops.object.bake(type='DIFFUSE', pass_filter={'DIRECT', 'INDIRECT'}); L_ = np.zeros(len(me.vertices) * 4, np.float32); me.color_attributes["l"].data.foreach_get("color", L_); out[passe] = L_.reshape(-1, 4)[:, :3].reshape(len(GZ), len(GY), len(GX), 42, 3); print("PANO lumière", passe, float(out[passe].mean()), flush=True)
    np.savez(os.path.join(OUT, "sondes.npz"), **out); sys.exit(0)
cd = bpy.data.cameras.new("Pano"); co = bpy.data.objects.new("Pano", cd); S.objects.link(co); sc.camera = co; cd.type = 'PANO'
for q in (cd, getattr(cd, "cycles", None)):
    try: q.panorama_type = 'EQUIRECTANGULAR'
    except Exception: pass
sc.render.film_transparent = False; sc.render.pixel_aspect_x = 1.0; sc.render.resolution_x, sc.render.resolution_y = FIN, FIN // 2; sc.render.image_settings.file_format = 'PNG'; sc.cycles.max_bounces = 6; co.rotation_euler = (math.pi / 2, 0, math.radians(-90))
if MODE == "pano":
    sc.render.use_persistent_data = True
    for i, q in enumerate(YX):
        if SEULS and f"y{i}" not in SEULS: continue
        co.location = q
        for passe in PASSES: lumiere_de(passe); sc.render.filepath = os.path.join(OUT, f"pano-y{i}-{passe}.png"); bpy.ops.render.render(write_still=True); print("PANO", i, passe, "OK", flush=True)
