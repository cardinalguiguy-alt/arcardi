# concert.py — LE MOBILIER DU CONCERT (2026-12-26), lu par `nef.py` quand on demande une pièce `co_…` : l'estrade et le gradin des enfants, le petit orgue, les deux pupitres, un candélabre, la chaise de la viole et le tabouret de l'organiste.
# D'après : l'estrade de planches des Passions de Naarden ; un orgue-coffre flamand du XVIIIe siècle (coffre de noyer, tuyaux de façade, volets peints, claires-voies dorées) ; des pupitres de bois tourné à deux bougies.
# Les places viennent du jeu (`concert.js`, par `nef-plan.mjs`). USAGE : blender -b -P tools/blender/nef.py -- <dossier> jeu 64 96 co_estrade,co_nu,co_positif,co_pup0,co_pup1,co_candelabre,co_chaise,co_tabouret     puis tools/build-concert-decor.py
_E, _C = PL["ESTRADE"], PL["CONCERT"]; EX0, EX1, EY0, EY1, EZ = _E["x"], _E["x"] + _E["w"], Y(_E["y"] + _E["h"]), Y(_E["y"]), _E["z"]
mat("plancher", "#b98652", 0.6, c2="#9c6c3d", ech=3); mat("joint", "#7a5230", 0.9)
VOLUME = bool(os.environ.get("VOLUME"))
if VOLUME:                                            # pour la vue en 3D : un cierge simple (fût, godet, mèche), sa flamme est peinte par le jeu
    def cierge(x, y, z, h, r=0.055): FEUX.append((x, y, z + h, r)); tour([(r * 1.04, z), (r * .98, z + h * .5), (r * .97, z + h - r * .3), (r * .88, z + h), (r * .60, z + h - r * .16), (0.0, z + h - r * .24)], "cire", x, y, 12); tour([(.004, z + h - r * .3), (.003, z + h + r * .7), (0, z + h + r * .72)], "noir", x, y, 5)
# 2026-12-26 — Guillaume : « la teinte du tapis OU celle des sièges pour avoir plus de contraste ». Le tapis garde son rouge ; les sièges, du même rouge, s'y perdaient : velours vert sombre. (Essayés en jeu : un bleu nuit, qui se confondait avec le bord du tapis et la robe de la violiste.)
mat("velours", "#2f6349", 0.95)
def co_nu(): co_estrade(False)                       # l'estrade sans son tapis : ce que la troupe assemble, panneau par panneau, avant de le dérouler
def co_estrade(tapis=True):
    al = random.Random(12); n = 15; l = (EX1 - EX0) / n
    boite(EX0 + .06, EX1 - .06, EY0 + .06, EY1 - .06, 0, EZ - .05, "noyer"); boite(EX0, EX1, EY0, EY1, EZ - .05, EZ, "plancher")
    # ⚠️ un seul plateau, et des joints fins posés dessus : quinze planches de deux bois faisaient, au trait, un store noir et brun (vu au premier rendu)
    [boite(EX0 + i * l - .005, EX0 + i * l + .005, EY0, EY1, EZ, EZ + .001, "joint") for i in range(1, n)]; [boite(EX0 + i * l, EX0 + (i + 1) * l, y_ - .005, y_ + .005, EZ, EZ + .001, "joint") for i in range(n) for y_ in (EY0 + (EY1 - EY0) * (al.uniform(.15, .45) if i % 2 else al.uniform(.55, .85)),)]
    [boite(x0, x1, y0, y1, EZ - .09, EZ - .045, "chene_c", .012) for x0, x1, y0, y1 in ((EX0 - .03, EX1 + .03, EY0 - .03, EY0 + .03), (EX0 - .03, EX0 + .03, EY0, EY1), (EX1 - .03, EX1 + .03, EY0, EY1))]
    m = 9; q = (EX1 - EX0) / m                                                                       # la face du sud : des panneaux
    for i in range(m): boite(EX0 + i * q + .07, EX0 + (i + 1) * q - .07, EY0 + .035, EY0 + .055, .06, EZ - .12, "chene", .012)
    [boite(EX0 + i * q - .04, EX0 + i * q + .04, EY0 + .02, EY0 + .07, 0, EZ - .09, "chene_c", .01) for i in range(m + 1)]; boite(EX0, EX1, EY0 + .015, EY0 + .07, 0, .05, "chene_c", .01)
    [boite(EX1, EX1 + .30 * (2 - k), Y(43.75), Y(42.25), 0, EZ * (k + 1) / 3 + .02, "chene_c", .015) for k in (0, 1)]                 # deux marches, à l'arrière : c'est par là qu'ils montent
    # le tapis : des bandes, un médaillon, des franges ; les instruments et le baryton sont dessus
    if tapis:
        tx0, tx1, ty0, ty1 = 48.50, 51.10, Y(44.25), Y(39.65); z = EZ
        for d, c in ((0, "tapis"), (.09, "p_ocre"), (.13, "bleu"), (.30, "p_ocre"), (.34, "tapis")): z += .004; boite(tx0 + d, tx1 - d, ty0 + d, ty1 - d, EZ, z, c)
        al2 = random.Random(5); cx, cy = (tx0 + tx1) / 2, (ty0 + ty1) / 2
        for r, c in ((.62, "p_ocre"), (.57, "bleu"), (.40, "p_ocre"), (.36, "tapis"), (.16, "p_ocre")): z += .003; tour([(r, EZ), (r, z), (0, z)], c, cx, cy, 8, ky=1.5)
        [tour([(.055, EZ), (.055, z), (0, z)], al2.choice(("p_ocre", "p_vert", "p_blanc")), tx0 + .215 + (tx1 - tx0 - .43) * i / 8, y_, 6) for i in range(9) for y_ in (ty0 + .215, ty1 - .215)]; [tour([(.055, EZ), (.055, z), (0, z)], al2.choice(("p_ocre", "p_vert", "p_blanc")), x_, ty0 + .215 + (ty1 - ty0 - .43) * i / 13, 6) for i in range(1, 13) for x_ in (tx0 + .215, tx1 - .215)]
        [boite(tx0 + .05 * i, tx0 + .05 * i + .018, y0, y1, EZ, EZ + .006, "p_blanc") for i in range(int((tx1 - tx0) / .05)) for y0, y1 in ((ty0 - .07, ty0), (ty1, ty1 + .07))]
    g = _C["GRADIN"]; gx0, gx1, gy0, gy1 = g["x"], g["x"] + g["w"], Y(g["y"] + g["h"]), Y(g["y"]); xm = 52.38
    for x0, x1, h in ((gx0, gx1, g["z"][0]), (xm, gx1, g["z"][1])):
        boite(x0 + .03, x1, gy0 + .03, gy1 - .03, EZ, EZ + h - .04, "noyer"); k = 5 if x0 == gx0 else 3; w = (x1 - x0) / k; boite(x0, x1, gy0, gy1, EZ + h - .04, EZ + h, "plancher"); [boite(x0 + i * w - .005, x0 + i * w + .005, gy0, gy1, EZ + h, EZ + h + .001, "joint") for i in range(1, k)]
def co_positif():
    p = _C["POSITIF"]; x0, x1, y0, y1 = p["x"], p["x"] + p["w"], Y(p["y"] + p["h"]), Y(p["y"]); z = EZ; ym = (y0 + y1) / 2; xt = x0 + .62      # l'organiste est à l'est ; la façade regarde le public, à l'ouest
    boite(x0 - .04, x1 + .02, y0 - .04, y1 + .04, z, z + .10, "noyer", .02); boite(x0, x1 - .02, y0, y1, z + .10, z + .74, "chene", .012); boite(x0 - .05, x1 + .03, y0 - .05, y1 + .05, z + .74, z + .80, "noyer", .015); tube([(x0 - .05, y0 - .055, z + .77), (x1 + .03, y0 - .055, z + .77)], .012, "or")
    for a, b in ((x0 + .06, x0 + .47), (x0 + .54, x1 - .08)):                                      # le flanc sud, celui qu'on voit d'en haut : deux panneaux moulurés, un bouquet peint
        boite(a, b, y0 - .012, y0 + .01, z + .17, z + .68, "p_vert", .01); [tube([(a, y0 - .016, z + .17), (b, y0 - .016, z + .17), (b, y0 - .016, z + .68), (a, y0 - .016, z + .68)], .013, "or", True)]; c = (a + b) / 2; boule(c, y0 - .015, z + .42, .085, "p_rouge", (1, .15, 1)); [boule(c + dx, y0 - .015, z + .42 + dz, .042, k, (1, .2, 1)) for dx, dz, k in ((-.09, .07, "p_blanc"), (.09, .07, "p_ocre"), (0, .13, "p_blanc"), (-.07, -.09, "p_ocre"), (.08, -.08, "p_blanc"))]
    boite(xt + .02, x1, y0 + .10, y1 - .10, z + .80, z + .86, "noyer", .01); K0, K1 = y0 + .20, y1 - .20; boite(xt + .16, x1 - .02, K0, K1, z + .86, z + .885, "blanc"); nb = 29; e = (K1 - K0) / nb      # le clavier : naturelles noires, feintes claires, comme alors
    [boite(xt + .16, x1 - .02, K0 + i * e + .003, K0 + (i + 1) * e - .003, z + .885, z + .895, "noir") for i in range(nb)]; [boite(xt + .16, xt + .29, K0 + i * e - .012, K0 + i * e + .012, z + .895, z + .915, "p_blanc") for i in range(1, nb) if i % 7 not in (0, 3)]
    # ⚠️ LES TUYAUX : la façade regarde le public, à l'ouest ; du sud, on n'en voyait que le chapeau, une planche brune. Un petit buffet ouvert, comme les positifs qu'on porte : les rangs montent du sud au nord, et l'on voit d'en haut que c'est un orgue.
    n, c = 8, 4; [boite(x_, x_ + .05, y0 + .02, y1 - .02, z + .80, z + 1.02, "noyer", .01) for x_ in (x0 + .01, xt - .03)]; boite(x0 + .01, xt + .02, y0 + .01, y0 + .06, z + .80, z + .98, "noyer", .01); tube([(x0 + .01, y0 - .0, z + .97), (xt + .02, y0 - .0, z + .97)], .014, "or")
    for i in range(n):
        y_ = y0 + .15 + (y1 - y0 - .28) * i / (n - 1); h = .26 + .74 * (i / (n - 1)) ** 1.15
        for j in range(c): x = x0 + .115 + (xt - x0 - .20) * j / (c - 1); d = h - .05 * abs(j - (c - 1) / 2); ra = .046 + .012 * i / n; tour([(.008, z + .80), (ra * .92, z + .90), (ra, z + .92), (ra, z + .84 + d), (ra * .82, z + .84 + d), (ra * .78, z + .84 + d - .05), (0, z + .84 + d - .05)], "etain", x, y_, 12); boite(x - ra * .55, x + ra * .55, y_ - ra - .004, y_ - ra * .7, z + .93, z + .955, "noir")
    for x_ in (x0 + .02, xt + .0): tube([(x_, y0 + .06 + (y1 - y0 - .10) * t / 10, z + .98 + .74 * (t / 10) ** 1.15) for t in range(11)], .022, "or"); boule(x_, y1 - .04, z + 1.76, .055, "or"); boule(x_, y0 + .05, z + 1.02, .045, "or")
    boite(x0 - .0, xt + .02, y1 - .06, y1 - .01, z + .80, z + 1.70, "noyer", .012)
    boite(xt + .03, xt + .07, y0 + .36, y1 - .36, z + .98, z + 1.36, "noyer", .01); boite(xt + .07, xt + .085, ym - .36, ym + .36, z + 1.0, z + 1.33, "blanc", .004)                                                            # son cahier
    [(boite(xt + .03, xt + .15, y_ - .06, y_ + .06, z + 1.04, z + 1.07, "laiton", .01), cierge(xt + .09, y_, z + 1.07, .20, .032)) for y_ in (y0 + .22, y1 - .22)]
def co_pupitre(k):
    def f():
        q = _C["PUPITRES"][k]; n0 = len(G.get(DANS[0], [])); [tube([(0, 0, .30), (.17 * math.cos(a), .17 * math.sin(a), .10), (.27 * math.cos(a), .27 * math.sin(a), .025)], .026, "noyer") for a in (.5, 2.6, 4.7)]
        tour([(.05, .24), (.07, .30), (.034, .38), (.030, .60), (.055, .66), (.030, .72), (.026, .92), (.04, .96)], "noyer", 0, 0, 12); r = Matrix.Rotation(math.radians(-28), 4, 'Y'); n1 = len(G[DANS[0]]); boite(-.02, .02, -.36, .36, 0, .46, "noyer", .012); boite(-.04, .10, -.36, .36, -.02, .02, "noyer", .01)
        [tube([(.0, s * .36, .02), (.0, s * .40, .24), (.0, s * .34, .46), (.0, s * .16, .53), (.0, 0, .50)], .016, "chene") for s in (-1, 1)]; [boite(.022, .032, y0, y1, .035, .40, "blanc", .003) for y0, y1 in ((-.29, -.005), (.005, .29))]; [boite(.032, .034, y0 + .03, y0 + .25, .09 + .065 * i, .10 + .065 * i, "noir") for y0 in (-.29, .005) for i in range(5)]
        for o in G[DANS[0]][n1:]: o.matrix_world = tr(0, 0, .93) @ r @ o.matrix_basis
        [(tube([(0, 0, .80), (0, s * .24, .78), (0, s * .46, .86)], .012, "laiton"), tour([(.02, .85), (.055, .88), (.055, .90)], "laiton", 0, s * .46, 10), cierge(0, s * .46, .90, .20, .030)) for s in (-1, 1)]
        for o in G[DANS[0]][n0:]: o.matrix_world = tr(q["x"], Y(q["y"]), EZ) @ Matrix.Rotation(-q["f"], 4, 'Z') @ o.matrix_basis
    return f
def co_candelabre():
    x, y = _C["CANDELABRES"][0]; y = Y(y); z = EZ; [tube([(x, y, z + .26), (x + .15 * math.cos(a), y + .15 * math.sin(a), z + .12), (x + .24 * math.cos(a), y + .24 * math.sin(a), z + .03)], .024, "laiton") for a in (.3, 2.4, 4.5)]
    tour([(.03, z + .20), (.075, z + .28), (.035, z + .36), (.026, z + .62), (.060, z + .70), (.026, z + .78), (.024, z + 1.12), (.066, z + 1.20), (.030, z + 1.28), (.024, z + 1.50), (.06, z + 1.56)], "laiton", x, y, 14)
    for dx, dy, h in _C["MECHES"]:
        if dx or dy: tube([(x, y, z + 1.24), (x + dx * .55, y - dy * .55, z + 1.12), (x + dx * .98, y - dy * .98, z + 1.26), (x + dx, y - dy, z + h - .30)], .017, "laiton")
        tour([(.02, z + h - .33), (.065, z + h - .29), (.065, z + h - .27)], "laiton", x + dx, y - dy, 12); cierge(x + dx, y - dy, z + h - .27, .27, .038)
def co_chaise():                                      # la chaise de la viole : on la voit de face, son dossier est derrière elle
    q = _C["CHAISE"]; x, y = q["x"], Y(q["y"]); a = .27
    for sx in (-1, 1): boite(x + sx * a - .03, x + sx * a + .03, y + .25, y + .31, EZ, EZ + 1.30, "noyer", .01); boite(x + sx * a - .03, x + sx * a + .03, y - .29, y - .23, EZ, EZ + .58, "noyer", .01)
    boite(x - a - .03, x + a + .03, y - .30, y + .30, EZ + .56, EZ + .60, "noyer", .01); boite(x - a, x + a, y - .28, y + .26, EZ + .60, EZ + .66, "velours", .02); boite(x - a, x + a, y + .26, y + .30, EZ + .82, EZ + 1.24, "velours", .02); boite(x - a - .03, x + a + .03, y + .25, y + .31, EZ + 1.24, EZ + 1.32, "noyer", .015); [boule(x + s * a, y + .28, EZ + 1.35, .045, "or") for s in (-1, 1)]
def co_tabouret():
    q = _C["TABOURET"]; x, y = q["x"], Y(q["y"]); [tour([(.03, EZ), (.045, EZ + .15), (.025, EZ + .30), (.04, EZ + .56)], "noyer", x + sx * .20, y + sy * .24, 10) for sx in (-1, 1) for sy in (-1, 1)]; boite(x - .26, x + .26, y - .31, y + .31, EZ + .56, EZ + .62, "noyer", .015); boite(x - .24, x + .24, y - .29, y + .29, EZ + .62, EZ + .68, "velours", .03)
CONCERT = ["co_estrade", "co_nu", "co_positif", "co_pup0", "co_pup1", "co_candelabre", "co_chaise", "co_tabouret"]
for _n, _f in zip(CONCERT, (co_estrade, co_nu, co_positif, co_pupitre(0), co_pupitre(1), co_candelabre, co_chaise, co_tabouret)): groupe(_n, _f)
# 2026-12-26 — LE MÊME MOBILIER EN VOLUME, pour la vue en 3D (`components/ferme/concertVolume.js`) : `VOLUME=1 blender -b -P tools/blender/nef.py -- <dossier> jeu 64 64 co_estrade` écrit concert-brut.json et s'arrête ; puis tools/build-concert-decor.py <dossier> monde.
# Un meuble : ses triangles réunis par matière, en millimètres, depuis son pied (le même repère que `REF`, concertJeu.js), dans NOTRE repère (y vers le sud). Le dessus de l'estrade, joints et tapis compris, se peint dans le jeu : dix mille triangles de moins, et les joints d'un millimètre papillotaient.
if VOLUME:
    bpy.context.view_layer.update(); _dg = bpy.context.evaluated_depsgraph_get(); _c = _C["CANDELABRES"][0]
    REF = {"co_estrade": (0, 0), "co_nu": (0, 0), "co_positif": (51.75, 42.80), "co_pup0": (_C["PUPITRES"][0]["x"], _C["PUPITRES"][0]["y"]), "co_pup1": (_C["PUPITRES"][1]["x"], _C["PUPITRES"][1]["y"]), "co_candelabre": (_c[0], _c[1]), "co_chaise": (_C["CHAISE"]["x"], _C["CHAISE"]["y"]), "co_tabouret": (53.40, 41.70)}; _R = {}; _F = {}
    for _n in CONCERT:
        if _n == "co_nu": continue
        _L = {}
        for o in G[_n]:
            ev = o.evaluated_get(_dg); me = ev.to_mesh(); me.calc_loop_triangles(); m = o.data.materials[0].name; l = bool(len(me.polygons)) and me.polygons[0].use_smooth; mw = o.matrix_world; v = [mw @ q.co for q in me.vertices]; t = [list(q.vertices) for q in me.loop_triangles]; ev.to_mesh_clear(); zs = [q.z for q in v]
            if m == "flamme" or (_n == "co_estrade" and min(zs) > EZ - .002 and max(zs) - min(zs) < .06 and m != "plancher") or (_n == "co_estrade" and m == "joint"): continue
            q = _L.setdefault((m, l), ([], [])); k = len(q[0]) // 3; [q[0].extend((round((a.x - REF[_n][0]) * 1000), round((Y(a.y) - REF[_n][1]) * 1000), round(a.z * 1000))) for a in v]; q[1].extend(k + i for f in t for i in f)
        _R[_n[3:]] = [{"m": m, "l": int(l), "v": q[0], "t": q[1]} for (m, l), q in _L.items()]; print("VOLUME", _n, sum(len(q["t"]) // 3 for q in _R[_n[3:]]), "triangles", flush=True)
    json.dump({"meubles": _R, "feux": [[round(a, 3), round(Y(b), 3), round(c, 3), round(r, 3)] for a, b, c, r in FEUX if EX0 - .5 < a < EX1 + .5 and EY0 - .5 < b < EY1 + .5 and c > EZ]}, open(os.path.join(OUT, "concert-brut.json"), "w")); sys.exit(0)
