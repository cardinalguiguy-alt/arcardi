# hdv_ville.py — LA VILLE EN MINIATURE DE LA ROTONDE (2026-12-28), lu par `hdv.py`. Guillaume : « que la maquette soit beaucoup plus proche de la réalité de la ville », « sans images plaquées ».
#   Les maisons sont celles de `ville.py` (la vraie ville vue du clocher : fenêtres, portes, cheminées, beffroi, fronton du tribunal), relues de son texte pour n'exister qu'une fois, puis réduites à l'échelle de la table.
#   ⚠️ Tout est fondu en UN objet par matière : soixante maisons feraient mille objets, et la vue en 3D ne lit que la première matière de chacun (`hdv_yeux.releve`).
def _miniature(VI, mv, zt, k):
    src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)) if "__file__" in globals() else os.path.join(os.getcwd(), "tools/blender"), "ville.py"), encoding="utf8").read(); L = src.split("\n"); d = next(i for i, l in enumerate(L) if l.startswith("def pave(")); e = next(i for i, l in enumerate(L) if l.startswith("def carre(")); a = next(i for i, l in enumerate(L) if l.startswith("def toit(")); b = next(i for i, l in enumerate(L) if l.startswith('for q in V["bat"]'))
    PAR = {}; HV = VI["h"]
    def mat_(nom, c, *_, **__):
        n = ("w_" if nom.startswith("mur") else "r_") + ("#%02x%02x%02x" % tuple(int(v) for v in c[:3]))
        if n not in M: mat(n, n[2:], .75)
        return n
    def objet_(bm, *ms):
        bm.faces.ensure_lookup_table()
        for f in bm.faces:
            q = PAR.setdefault(ms[f.material_index], ([], [])); n = len(q[0]); q[0].extend((mv(v.co.x, HV - v.co.y)[0], mv(v.co.x, HV - v.co.y)[1], zt + .012 + v.co.z * k * 1.12) for v in f.verts); q[1].append(tuple(range(n, n + len(f.verts))))      # un peu plus haut que nature : à cette échelle, une maquette juste paraît plate
        bm.free()
    if "vit_c" not in M: mat("vit_c", "#f1cf8a", .3, emi=("#ffcf7a", .10, 2.6)); mat("vit_f", "#46606e", .15); mat("ard_m", "#4d5b66", .6); mat("pier_m", "#e6dac0", .7); mat("ombre_m", "#3a3230", .8)
    ns = dict(bmesh=bmesh, Y=lambda y: HV - y, mat=mat_, VIT=("vit_c", "vit_f"), BOIS="noyer_f", PIER="pier_m", g=random.Random(3), objet=objet_, math=math); exec("\n".join(L[d:e + 1] + L[a:b]), ns); pave, carre, toit = ns["pave"], ns["carre"], ns["toit"]
    for q in VI["bat"]:
        if q["kind"] in ("pool", "poolSite"): continue      # la piscine est posée par le jeu, et seulement si elle est construite (`piscine_mini.py`)
        ns["maison"]({**q, "roof": _rvb(q.get("roof")), "wall": _rvb(q.get("wall"))})
    _cathedrale(VI, HV, objet_, pave, carre, toit)
    for n, (S_, F_) in PAR.items():
        me = bpy.data.meshes.new("ville"); me.from_pydata(S_, [], F_); me.materials.append(M[n]); ajoute(bpy.data.objects.new("ville", me))
    # Les arbres : des ronds et des sapins, au vrai endroit, quatre verts
    if "arb0" not in M: [mat(f"arb{i}", c, .9) for i, c in enumerate(("#4f8a3a", "#67a045", "#3f7338", "#2f6142"))]
    BM = [bmesh.new() for _ in range(4)]; g = random.Random(8)
    for x, y, *_ in VI["arbres"]:
        a_, b_ = mv(x, y); i = g.choice((0, 0, 1, 1, 2, 3)); s = g.uniform(.034, .056)
        if i == 3: [bmesh.ops.create_cone(BM[3], segments=6, radius1=s * (1 - .28 * j), radius2=.004, depth=s * 1.7, cap_ends=True, matrix=Matrix.Translation((a_, b_, zt + s * (1.0 + .95 * j)))) for j in range(2)]
        else: bmesh.ops.create_icosphere(BM[i], subdivisions=1, radius=s, matrix=Matrix.Translation((a_, b_, zt + s * 1.35)) @ Matrix.Diagonal((1, 1, g.uniform(1.05, 1.35), 1)))
    [lie(b_, f"arb{i}", lisse=i != 3) for i, b_ in enumerate(BM)]
def _cathedrale(VI, HV, objet_, pave, carre, toit):
    # LA CATHÉDRALE DU JEU, relevée sur son image (`eglise-day`, 48 points par case) : pierre dorée, deux tours à flèche de pierre et cloches, la rosace ambrée, le grand portail à gâble, deux rangs d'arcs-boutants, la flèche de la croisée. Guillaume : « l'église doit ressembler ».
    if "laiton" not in M: mat("laiton", "#cf9f45", .3)
    if "pdor" not in M: mat("pdor", "#e6c394", .75); mat("pdor_o", "#c9a273", .8); mat("pdor_c", "#f3d9b0", .7); mat("ambre", "#f08a2c", .35, emi=("#ff9a35", .35, 3.2)); mat("porte_m", "#7a3b24", .6); mat("lierre", "#4f8a3e", .9)
    EG = VI["eglise"]; c, e = EG["x"] + EG["w"] / 2, HV - (EG["y"] + EG["h"]); bm = bmesh.new(); ms = ("pdor", "pdor_o", "ard_m", "ambre", "porte_m", "pdor_c", "ombre_m", "laiton", "lierre"); PI = math.pi
    P_ = lambda x0, x1, y0, y1, z0, z1, i=0: pave(bm, min(x0, x1), max(x0, x1), y0, y1, z0, z1, i)
    def dalle(Q, y, ep, i):      # un contour (x, z) dressé face à nous, de y à y + ep
        a = [bm.verts.new((x, y, z)) for x, z in Q]; b = [bm.verts.new((x, y + ep, z)) for x, z in Q]; n = len(Q); L = [bm.faces.new(a), bm.faces.new(b[::-1])] + [bm.faces.new((a[k], b[k], b[(k + 1) % n], a[(k + 1) % n])) for k in range(n)]; [setattr(f, "material_index", i) for f in L]; bmesh.ops.recalc_face_normals(bm, faces=L)
    def og(x, l, z0, zi, za, n=5): a, h = l / 2, za - zi; q = (h * h - a * a) / (2 * a); R = q + a; t = math.atan2(h, q); g = [(x - a, z0)] + [(x + q - R * math.cos(t * k / n), zi + R * math.sin(t * k / n)) for k in range(n + 1)]; return g + [(2 * x - u, v) for u, v in g[::-1][1:]]
    def baie(x, l, z0, zi, za, y, m=3): dalle(og(x, l + .34, z0 - .14, zi, za + .24), y - .10, .12, 5); dalle(og(x, l, z0, zi, za), y - .13, .05, m); m == 3 and l > .8 and P_(x - .05, x + .05, y - .17, y - .12, z0, za - .25, 5)
    def cone(x, y, z0, r, h, n=8, i=0, a0=PI / 8):
        b = [bm.verts.new((x + r * math.cos(a0 + 2 * PI * k / n), y + r * math.sin(a0 + 2 * PI * k / n), z0)) for k in range(n)]; t = bm.verts.new((x, y, z0 + h)); [setattr(bm.faces.new((b[k], b[(k + 1) % n], t)), "material_index", i) for k in range(n)]; return b
    def croix(x, y, z, t=.42): P_(x - .06, x + .06, y - .05, y + .05, z - .15, z + t, 5); P_(x - t * .42, x + t * .42, y - .05, y + .05, z + t * .45, z + t * .45 + .12, 5)
    def pinacle(x, y, z0, z1, z2, l=.30): P_(x - l, x + l, y - l, y + l, z0, z1); P_(x - l * 1.2, x + l * 1.2, y - l * 1.2, y + l * 1.2, z1 - .10, z1 + .04, 5); cone(x, y, z1 + .04, l * 1.25, z2 - z1, 4, 0, PI / 4); bmesh.ops.create_icosphere(bm, subdivisions=1, radius=.10, matrix=Matrix.Translation((x, y, z2 + .05)))
    def fleche(x, y, z0, r, h): cone(x, y, z0, r, h, 8); [bmesh.ops.create_icosphere(bm, subdivisions=1, radius=.095, matrix=Matrix.Translation((x + r * (1 - q) * 1.03 * math.cos(PI / 8 + PI * k / 4), y + r * (1 - q) * 1.03 * math.sin(PI / 8 + PI * k / 4), z0 + h * q))) for k in range(8) for q in (.14, .28, .42, .56, .70, .84)]; croix(x, y, z0 + h)
    P_(c - 9.3, c + 9.3, e - .5, e + 11.6, 0, .28, 5); [P_(c - 2.1 + .2 * k, c + 2.1 - .2 * k, e - 1.5 + .28 * k, e - .3, .28 * k * .5, .28 * k * .5 + .14, 5) for k in range(3)]
    for s in (-1, 1):
        x = c + s * 3.55; P_(x - 1.75, x + 1.75, e, e + 3.5, 0, 11.9); [P_(x - 1.87, x + 1.87, e - .12, e + 3.62, z, z + .20, 5) for z in (4.35, 8.9, 9.65, 11.8)]; P_(x - 1.80, x + 1.80, e - .06, e + 3.56, 9.1, 9.65, 1)
        for a in (-1.55, 1.55): P_(x + a - .24, x + a + .24, e - .34, e + .1, 0, 8.6); P_(x + a - .16, x + a + .16, e - .26, e + .1, 8.6, 9.6)
        baie(x, 1.05, 1.3, 2.9, 3.8, e); baie(x, 1.25, 5.2, 7.4, 8.5, e); baie(x, .95, 10.0, 10.9, 11.55, e, 6); bmesh.ops.create_cone(bm, segments=10, radius1=.27, radius2=.12, depth=.42, matrix=Matrix.Translation((x, e - .17, 10.75))); [setattr(f, "material_index", 7) for f in bm.faces if f.material_index == 0 and all(abs(v.co.x - x) < .29 and abs(v.co.y - (e - .17)) < .29 and 10.5 < v.co.z < 11 for v in f.verts)]
        dalle([(x - .80, 11.9), (x + .80, 11.9), (x, 13.0)], e - .10, .25, 5)
        for q in (-1, 1): carre(bm, *[(x + q * 1.76, e + 1.75 + q * u, z) for u, z in ((-.5, 9.9), (.5, 9.9), (.5, 11.4), (-.5, 11.4))], 6)
        fleche(x, e + 1.75, 11.95, 1.42, 5.9); [pinacle(x + a, e + 1.75 + b, 11.9, 13.0, 14.6, .24) for a in (-1.5, 1.5) for b in (-1.5, 1.5)]
        # les deux rangs de culées, leurs pinacles, le mur en pente et les arcs-boutants ; puis les mêmes le long de la nef
        sx = lambda v: c + s * v; dalle([(sx(5.2), 0), (sx(8.7), 0), (sx(8.7), 4.4), (sx(5.2), 6.6)], e + .55, .5, 0); dalle([(sx(5.2), 6.45), (sx(8.8), 4.2), (sx(8.8), 4.5), (sx(5.2), 6.8)], e + .42, .76, 5)
        for k, y in enumerate((e + .8, e + 5.4, e + 8.4)):
            f = 0 if not k else 1.1; P_(sx(6.75), sx(7.55), y - .45, y + .45, 0, 8.2) if not k else None; not k and pinacle(sx(7.15), y, 8.2, 8.7, 10.2, .30); P_(sx(8.45 - f), sx(9.25 - f), y - .45, y + .45, 0, 4.5); pinacle(sx(8.85 - f), y, 4.5, 7.0, 8.9, .29)
            for (xa, za), (xb, zb) in ((((8.7 - f, 6.5), (7.3, 7.5)), ((7.0, 7.7), (5.2, 9.3)), ((7.0, 6.0), (5.2, 7.6))) if not k else (((7.6, 6.4), (2.6, 9.0)),)):
                Q1 = []; Q2 = []
                for m in range(9): u = m / 8; X = xa + (xb - xa) * u; b = za + (zb - za) * u; Q1.append((sx(X), b + .22)); Q2.append((sx(X), b - .15 - (1.25 if not k else 1.9) * (u ** 2.2) * (1 - .0 * u) - .25 * (1 - u) ** 3))
                dalle(Q1 + Q2[::-1], y - .2, .4, 0)
        P_(sx(2.6), sx(5.1), e + 3.4, e + 11, 0, 5.2); a = [bm.verts.new(p) for p in ((sx(5.3), e + 3.4, 5.1), (sx(5.3), e + 11.1, 5.1), (sx(2.6), e + 11.1, 6.9), (sx(2.6), e + 3.4, 6.9))]; f = bm.faces.new(a if s > 0 else a[::-1]); f.material_index = 2
        for y in (e + 4.6, e + 6.9, e + 9.7): [carre(bm, *([(sx(X), y + u * s, z) for u, z in ((-.42, z0), (.42, z0), (.42, z1), (0, z1 + .6), )][:3] + [(sx(X), y - .42 * s, z1)]), 3) for X, z0, z1 in ((5.13, 1.4, 4.0), (2.63, 7.3, 9.0))]
        for k in range(26): t = k / 25; bmesh.ops.create_icosphere(bm, subdivisions=1, radius=.17 + .09 * ((k * 7) % 3), matrix=Matrix.Translation((sx(2.15 + .35 * math.sin(k * 1.9) + (.9 * max(0, t - .75) * 4 if k % 2 else 0)), e - .42, .3 + 4.3 * t)))
    bm.faces.ensure_lookup_table()
    for f in bm.faces:      # le lierre du portail
        q = f.calc_center_median(); 1.5 < abs(q.x - c) < 3.7 and e - .85 < q.y < e - .36 and len(f.verts) == 3 and q.z < 5.2 and setattr(f, "material_index", 8)
    # le corps : le mur de la rosace, le pignon, le portail
    P_(c - 1.85, c + 1.85, e + .35, e + 3.5, 0, 11.0); dalle([(c - 1.95, 11.0), (c + 1.95, 11.0), (c, 13.6)], e + .30, .5, 0); dalle([(c - 2.05, 10.95), (c - 1.75, 10.95), (c, 13.35), (c + 1.75, 10.95), (c + 2.05, 10.95), (c, 13.85)], e + .18, .3, 5); baie(c, .55, 11.2, 11.9, 12.4, e + .30, 6)
    R_ = lambda r, n=28: [(c + r * math.cos(2 * PI * k / n), 8.95 + r * math.sin(2 * PI * k / n)) for k in range(n)]; dalle(R_(1.68), e + .16, .22, 5); dalle(R_(1.40), e + .12, .08, 3); [dalle([(c + r0 * math.cos(a - w), 8.95 + r0 * math.sin(a - w)), (c + r1 * math.cos(a - w * .5), 8.95 + r1 * math.sin(a - w * .5)), (c + r1 * math.cos(a + w * .5), 8.95 + r1 * math.sin(a + w * .5)), (c + r0 * math.cos(a + w), 8.95 + r0 * math.sin(a + w))], e + .07, .07, 5) for a in [2 * PI * k / 12 for k in range(12)] for r0, r1, w in ((.36, 1.40, .10),)]; dalle(R_(.40, 14), e + .06, .07, 5); dalle(R_(.24, 12), e + .03, .06, 3)
    [baie(c + x, .52, 5.7, 6.6, 7.1, e + .35) for x in (-1.2, -.4, .4, 1.2)]; dalle([(c - 2.0, 4.2), (c + 2.0, 4.2), (c, 7.5)], e - .75, 1.1, 0); dalle([(c - 2.15, 4.1), (c - 1.8, 4.1), (c, 7.1), (c + 1.8, 4.1), (c + 2.15, 4.1), (c, 7.75)], e - .90, .3, 5); croix(c, e - .75, 7.75, .5); P_(c - 1.95, c + 1.95, e - .70, e + .4, .28, 4.25)
    [dalle(og(c, 3.0 - .42 * k, .3, 2.7, 4.75 - .27 * k), e - .74 - .035 * k, .06, (5, 1)[k % 2]) for k in range(5)]; dalle(og(c, 1.28, .3, 2.7, 3.55), e - .93, .05, 5); P_(c - .60, c + .60, e - .97, e - .90, .3, 2.75, 4); P_(c - .02, c + .02, e - .99, e - .96, .3, 2.75, 6); [P_(c + a * 2.05 - .28, c + a * 2.05 + .28, e - .85, e - .1, 0, 4.5) for a in (-1, 1)]; [pinacle(c + a * 2.05, e - .5, 4.5, 5.0, 6.3, .22) for a in (-1, 1)]
    # la nef, son toit d'ardoise, la flèche de la croisée, le chevet
    P_(c - 2.6, c + 2.6, e + 3.4, e + 11, 0, 9.6); a = [bm.verts.new(p) for p in ((c - 2.85, e + 2.6, 9.5), (c + 2.85, e + 2.6, 9.5), (c + 2.85, e + 11.2, 9.5), (c - 2.85, e + 11.2, 9.5), (c, e + 2.6, 13.3), (c, e + 9.6, 13.3))]
    for f, i in (((1, 2, 5, 4), 2), ((3, 0, 4, 5), 2), ((2, 3, 5), 2), ((0, 1, 4), 0)): bm.faces.new([a[k] for k in f]).material_index = i
    P_(c - .95, c + .95, e + 6.1, e + 8.0, 11.2, 13.7); [baie(c + x, .5, 12.0, 12.9, 13.3, e + 6.1, 6) for x in (-.45, .45)]; fleche(c, e + 7.05, 13.7, 1.0, 3.7); [pinacle(c + a * .9, e + 7.05 + b * .9, 13.4, 14.0, 15.1, .16) for a in (-1, 1) for b in (-1, 1)]
    # 28 décembre, Guillaume : « la cathédrale vue de l'extérieur n'est pas assez haute pour une cathédrale gothique ». On l'élance par tranches : la porte et la rosace gardent leurs proportions, les baies, les tours et les flèches montent (18,6 → 23,4 cases). Un premier essai à 28 était trop : « pas trop haut non plus car on est dans un jeu, et il faut qu'on la voie en entier. Mais en même temps on veut une cathédrale crédible ».
    H_ = ((0, 0), (4.3, 4.6), (7.2, 9.0), (10.7, 12.5), (11.95, 14.0), (18.6, 23.4))
    def haut(z):
        for (a0, b0), (a1, b1) in zip(H_, H_[1:]):
            if z <= a1: return b0 + (b1 - b0) * (z - a0) / (a1 - a0)
        return z + H_[-1][1] - H_[-1][0]
    for v in bm.verts: v.co.z = haut(v.co.z)
    objet_(bm, *ms)
def _rvb(c):
    if isinstance(c, str) and c.startswith("#"): return [int(c[i:i + 2], 16) for i in (1, 3, 5)]
    return list(c[:3]) if isinstance(c, (list, tuple)) else [201, 180, 138]
