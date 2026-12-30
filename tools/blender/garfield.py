"""
 garfield.py — LA MAISON GARFIELD, LE REZ-DE-CHAUSSÉE (2026-12-30). Le plan et les cotes : `components/ferme/garfield.js` ; les choix, les références : `docs/chantiers/garfield-salon.md`.
 AVANT : node tools/mairie-plan.mjs <dossier> garfield ; python3 tools/garfield-sol.py <dossier>
 USAGE : blender -b -P tools/blender/garfield.py -- <dossier> <finesse> <échantillons> tout|pieces[:a+b] [jour,nuit]   (comme `salon.py`, dont il reprend les outils)
 Ambiance choisie par Guillaume : couture chaleureuse. Boiseries vert sombre, chêne, laiton, velours lie-de-vin, béton par touches. Les vêtements ont les couleurs exactes du catalogue (`garderobeArt.js`).
 Repère : X = x, Y = H − y, Z = z. La rue est au sud, vers nous ; la façade est bâtie en entier pour que le soleil entre par la vitrine et la porte, mais la caméra ne la voit pas.
"""
import sys, os, json, math, random, bpy, bmesh
from mathutils import Vector, Matrix
A = sys.argv[sys.argv.index("--") + 1:]; OUT, FIN, SPP = A[0], int(A[1]), int(A[2]); QUOI, _, QUI = A[3].partition(":"); PASSES = A[4].split(",") if len(A) > 4 else ["jour", "nuit"]
ICI = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, ICI); sys.argv = sys.argv[:sys.argv.index("--") + 1] + [OUT, "jour", str(FIN), str(SPP)]
import piscine as P
PL = json.load(open(os.path.join(OUT, "plan.json"))); W, H, Z = PL["W"], PL["H"], PL["Z"]; P.W, P.PPC, P.SPP = W, FIN, SPP; TAU = 2 * math.pi; DEG = math.pi / 180; random.seed(7); sc, cam = P.scene()
for m in list(bpy.data.materials): bpy.data.materials.remove(m)
M, ID, NUIT = {}, {}, []; DESSUS, MODE = False, "jeu"; MUR = Z["mur"]
def lit(f): return open(os.path.join(ICI, f), encoding="utf8").read()
def morceau(src, a, b): i = src.index(a); return src[i:src.index(b, i)]
_nef, _sal = lit("nef.py"), lit("salon.py"); exec(morceau(_nef, "def lin(h):", "# 2026-12-26 — LA PEINTURE :")); exec(morceau(_nef, "S = sc.collection; G = {}", "# 2026-12-25 — LES STATUES viennent")); exec(morceau(_sal, "def groupe(n):", "# ─── LES MATIÈRES")); exec(morceau(_sal, "def palme(g):", "for i, q in enumerate(PL[\"PLANTES\"])"))
PQ = lambda pts, y, ep, m: plaque(pts, [], H - y, ep, m)      # une découpe à plat, face à nous, en cotes du plan

# ─── LES MATIÈRES
mat("vert", "#3f7560", .42, c2="#376a56", ech=2.4); mat("vert_f", "#2a5646", .45, c2="#244c3d", ech=2.4); mat("lin", "#d9c7a3", .9, c2="#cfbb94", ech=5); mat("beton", "#a8a59c", .8, c2="#98958c", ech=2); mat("chene", "#a9763f", .42, c2="#8a5b2c", ech=3, genre="bois"); mat("chene_f", "#6d4523", .45, c2="#523218", ech=3, genre="bois"); mat("noyer", "#53341d", .4, c2="#3b2312", ech=3, genre="bois")
mat("or", "#dba643", .26, .85, emi=("#c98a22", .05, .12), genre="metal"); mat("laiton", "#cf9f45", .22, .9, genre="metal"); mat("fonte", "#2b302f", .45, .5); mat("nickel", "#d9dcdf", .14, .95); mat("glace", "#eef3f2", .015, 1.0); mat("facette", "#dfeaea", .20, 1.0); mat("velours", "#7c2038", .92, c2="#5e152a", ech=7); mat("velours_f", "#5a1428", .95, c2="#470f1f", ech=7)
mat("creme", "#f3ead6", .6); mat("toile", "#e2d2b2", .95, c2="#d6c4a0", ech=9); mat("papier", "#f2ead6", .85); mat("kraft", "#c9a06a", .8); mat("encre", "#4a4038", .9); mat("noir", "#1b1a1c", .4); mat("coupe", "#4a3528", 1.0, emi=("#6a4c39", .55, .22)); mat("trottoir", "#a39d92", .85, c2="#8f897f", ech=2); mat("feuille", "#4a7a3c", .6, c2="#2f5a2c", ech=6); mat("terre", "#7a2f2a", .5); mat("terreau", "#3a2a1c", .95); mat("tapis", "#7a2338", .95, c2="#641a2d", ech=6); mat("tapis_v", "#2f5a49", .95, c2="#274d3e", ech=6)
mat("lampe", "#fff2d6", .3, emi=("#ffdca0", 1.1, 13.0)); mat("fond_l", "#c79a5c", .6, emi=("#e0a85c", .18, .8)); mat("verre", "#dfeef0", .05); mat("rose", "#d9808f", .7); mat("blanche", "#f4efe2", .8); mat("sol", "#efe6d2", .28, im="garfield-sol.png")
COUL = ["#c0304a", "#26314f", "#3d6b3a", "#e8dcc0", "#5b2d54", "#20707f", "#d98aa0", "#d8a93a"]; [mat(f"c{i}", c, .72, c2=c, ech=6) for i, c in enumerate(COUL)]      # `WARDROBE_TINTS`, dans l'ordre
for n, c, r in (("robe", "#2c3478", .35), ("cape", "#74203f", .92), ("tailleur", "#3d4252", .85), ("poncho", "#b4532a", .95), ("tutu", "#e79ab4", .7), ("tulle", "#f3bfd0", .85), ("doublure", "#d8b45a", .5), ("losange", "#efe2c4", .95), ("jaune", "#d9a441", .95), ("beret", "#b4232c", .95), ("paille", "#e2c97e", .8), ("ruban", "#9a3a52", .5), ("soie_n", "#24222c", .22), ("bonnet", "#4f6488", .95), ("soie", "#d94f6e", .3), ("boa", "#efdcef", .95), ("fourrure", "#c9b08a", .98), ("maille", "#8a4a3a", .98), ("rubis", "#d8304a", .08)): mat(n, c, r, c2=c, ech=6)
_n = M["sol"].node_tree; _b = _n.nodes['Principled BSDF']; _t = _n.nodes.new('ShaderNodeTexImage'); _t.image = bpy.data.images.load(os.path.join(OUT, "garfield-or.png")); _t.image.colorspace_settings.name = 'Non-Color'; _n.links.new(_t.outputs[0], _b.inputs['Metallic'])
SA = PL["SALLE"]; X0, X1, Y0, Y1 = SA["x"], SA["x"] + SA["w"], SA["y"], SA["y"] + SA["h"]; LAMPES = []; zb = Z["boiserie"]; ZT = Z["tringle"]
def applique(x, z=2.9, y=None, e=13):                      # deux tulipes de verre sur un écu de laiton
    y = Y0 if y is None else y; B(x - .09, x + .09, y, y + .05, z - .32, z + .22, "or", .02); [(TB([(x, y + .05, z - .1), (x + s * .10, y + .20, z - .16), (x + s * .20, y + .22, z - .02)], .018, "laiton"), TR(x + s * .20, y + .22, [(.03, z - .02), (.09, z + .06), (.11, z + .20)], "lampe", 14)) for s in (-1, 1)]; LAMPES.append((x, y + .55, z + .1, e))

# ─── LE SOL, LES MURS ────────────────────────────────────────────────────────
groupe("sol"); bm = bmesh.new(); uv = bm.loops.layers.uv.new("uv"); f = bm.faces.new([bm.verts.new((x, H - y, 0)) for x, y in ((X0, Y1), (X1, Y1), (X1, Y0), (X0, Y0))])
for l, c in zip(f.loops, ((0, 0), (1, 0), (1, 1), (0, 1))): l[uv].uv = c
lie(bm, "sol"); ES = PL["ESTRADE"]; [CY(ES["x"], ES["y"], 0, z, r, m, 72) for r, z, m in ((1.74, .012, "or"), (1.68, .018, "tapis_v"), (1.52, .023, "or"), (1.47, .028, "tapis_v"))]
XP = PL["SORTIE"]["x"]; B(XP - 1.25, XP + 1.25, 15.1, 17.75, 0, .02, "tapis_v", .01); [B(XP - 1.25 + a, XP + 1.25 - a, 15.1 + a, 17.75 - a, z0, z1, m) for a, z0, z1, m in ((.10, .02, .023, "or"), (.15, .023, .026, "tapis_v"))]
def texte(t, x, y, z, h, m, ep=.02, plat=False):            # des lettres de laiton (le nom de la maison : le même dans les deux langues)
    d = bpy.data.curves.new("t", 'FONT'); d.body = t; d.size = h; d.extrude = ep; d.align_x = 'CENTER'; d.align_y = 'CENTER'; q = next((f for f in ("/System/Library/Fonts/Supplemental/Didot.ttc", "/System/Library/Fonts/Supplemental/Times New Roman.ttf") if os.path.exists(f)), None)
    if q: d.font = bpy.data.fonts.load(q)
    d.materials.append(M[m]); o = bpy.data.objects.new("t", d); S.objects.link(o); G[DANS[0]].append(o); o.matrix_world = Matrix.Translation((x, H - y, z)) @ (Matrix() if plat else Matrix.Rotation(math.pi / 2, 4, 'X')); return o
texte("MG", XP, 16.45, .03, 1.0, "or", .004, True)
groupe("nord"); B(X0 - .3, X1 + .3, Y0 - .35, Y0, 0, MUR, "lin"); B(X0, X1, Y0, Y0 + .05, 0, zb, "vert"); B(X0, X1, Y0, Y0 + .10, 0, .24, "vert_f", .02); B(X0, X1, Y0, Y0 + .09, .98, 1.06, "vert_f", .015); B(X0, X1, Y0, Y0 + .10, 1.06, 1.085, "or"); B(X0, X1, Y0, Y0 + .13, zb, zb + .09, "vert_f", .02); B(X0, X1, Y0, Y0 + .16, zb + .09, zb + .13, "or", .01)
def panneau(a, b, z0, z1): B(a, b, Y0 + .04, Y0 + .075, z0, z1, "vert_f", .01); [B(*q, "or", .004) for q in ((a + .06, b - .06, Y0 + .07, Y0 + .088, z1 - .085, z1 - .06), (a + .06, b - .06, Y0 + .07, Y0 + .088, z0 + .06, z0 + .085), (a + .06, a + .085, Y0 + .07, Y0 + .088, z0 + .06, z1 - .06), (b - .085, b - .06, Y0 + .07, Y0 + .088, z0 + .06, z1 - .06))]; B(a + .15, b - .15, Y0 + .07, Y0 + .095, z0 + .15, z1 - .15, "vert", .012)
for a, b in ((X0 + .1, 2.8), (5.3, 5.85), (6.85, 7.75), (12.2, 12.8), (17.0, 17.45)): panneau(a, b, 1.2, zb - .1); panneau(a, b, .32, .90)
for z0, z1, d, m in ((5.16, 5.20, .08, "or"), (5.20, 5.34, .14, "creme"), (5.34, 5.38, .20, "or"), (5.38, 5.62, .26, "creme")): B(X0, X1, Y0 - .1, Y0 + d, z0, z1, m)
[B(X0 + .2 + i * .5, X0 + .36 + i * .5, Y0, Y0 + .20, 5.22, 5.34, "creme", .01) for i in range(40)]; B(X0 - .28, X0 + .22, Y0 - .1, Y0 + .24, 0, MUR + .03, "beton", .02); B(X1 - .22, X1 + .28, Y0 - .1, Y0 + .24, 0, MUR + .03, "beton", .02); B(X0 - .3, X1 + .3, Y0 - .36, Y0 - .05, MUR, MUR + .05, "coupe")      # le béton de la façade, en deux piliers d'angle
texte("MAISON GARFIELD", 14.9, Y0 + .03, 4.50, .46, "chene_f", .03); [B(14.9 + s * 2.35 - .22, 14.9 + s * 2.35 + .22, Y0, Y0 + .03, 4.49, 4.515, "or") for s in (-1, 1)]
applique(7.3, 2.7); applique(12.5, 2.7); LAMPES.append((5.6, 6.6, 3.0, 8)); applique(17.2, 2.7)
groupe("cotes"); [(B(a, b, Y0 - .35, Y1 + .3, 0, Z["coupe"], "vert_f"), B(a - .02, b + .02, Y0 - .35, Y1 + .3, Z["coupe"], Z["coupe"] + .05, "coupe")) for a, b in ((X0 - .3, X0), (X1, X1 + .3))]
# ─── LA CABINE
groupe("rideau"); r_ = PL["RIDEAU"]; x0, x1 = r_["x"] - r_["l"] / 2, r_["x"] + r_["l"] / 2; B(x0 - .02, x1 + .02, Y0 - .02, Y0 + .06, 0, 3.25, "noir"); [B(a, b, Y0, Y0 + .26, 0, 3.55, "chene", .02) for a, b in ((x0 - .16, x0), (x1, x1 + .16))]; B(x0 - .24, x1 + .24, Y0, Y0 + .34, 3.55, 3.78, "chene", .02); B(x0 - .30, x1 + .30, Y0, Y0 + .40, 3.78, 3.86, "or", .01)
def velours(cx, y, l, h, m, e=.10, fente=.06, n=70, prof=.055, fr=46):
    bm = bmesh.new()
    for s in (-1, 1):
        av = None
        for i in range(n + 1):
            t = i / n; u = cx + s * (fente + t * (l / 2 - fente)); d = e + prof * math.sin(t * fr) + prof * .4 * math.sin(t * 17 + 1); L = [bm.verts.new((cx + (u - cx) * (1 + .03 * math.sin(k * 1.4)), H - y - d * (.7 + .3 * (1 - k / 5)), .03 + h * k / 5)) for k in range(6)]
            if av: [bm.faces.new((av[k], L[k], L[k + 1], av[k + 1])) for k in range(5)]
            av = L
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); return lie(bm, m, lisse=True)
velours(r_["x"], Y0 + .06, r_["l"], 3.2, "velours"); TB([(x0, Y0 + .22, 3.26), (x1, Y0 + .22, 3.26)], .035, "or"); [TB([(x0 + .12 + i * .218, Y0 + .22, 3.19), (x0 + .12 + i * .218, Y0 + .27, 3.26), (x0 + .12 + i * .218, Y0 + .22, 3.33)], .014, "or") for i in range(10)]
for s in (-1, 1): TB([(r_["x"] + s * .98, Y0 + .30, 1.55), (r_["x"] + s * .72, Y0 + .33, 1.42), (r_["x"] + s * 1.06, Y0 + .24, 1.62)], .03, "or"); [TB([(r_["x"] + s * .98 + dx, Y0 + .32, 1.52), (r_["x"] + s * .98 + dx * 1.6, Y0 + .33, 1.18)], .014, "or") for dx in (-.05, -.02, .02, .05)]
# ─── LA MACHINE DE LEO : la colonne, le socle ; le volant est à part, il tourne
groupe("machine"); mx, my, mz = PL["MACHINE"]["x"], PL["MACHINE"]["y"], PL["MACHINE"]["z"]; TR(mx, Y0 + .36, [(.40, 0), (.42, .06), (.34, .12), (.20, .22), (.15, .5), (.13, 1.9), (.18, 2.0), (.12, 2.1), (.10, ZT - .30), (.20, ZT - .16), (.20, ZT + .06), (0, ZT + .12)], "fonte", 24); [TR(mx, Y0 + .36, [(r, z), (r + .02, z + .03), (r, z + .06)], "or", 24) for r, z in ((.42, .02), (.21, .22), (.165, 1.0), (.19, 1.98), (.115, 3.2), (.21, ZT - .14))]
TB([(mx, Y0 + .4, mz), (mx, my + .10, mz)], .06, "laiton"); TB([(mx - .13, Y0 + .40, mz + .1), (mx - .13, Y0 + .40, ZT - .2)], .012, "or"); TB([(mx + .13, Y0 + .40, mz + .1), (mx + .13, Y0 + .40, ZT - .2)], .012, "or"); B(mx - .16, mx + .16, Y0 + .20, Y0 + .24, 2.35, 2.75, "creme", .02); [B(mx - .11, mx + .11, Y0 + .24, Y0 + .245, 2.42 + k * .07, 2.435 + k * .07, "encre") for k in range(4)]
def volant():
    r = PL["MACHINE"]["r"]; tube([(r * math.cos(a), 0, r * math.sin(a)) for a in [TAU * k / 48 for k in range(48)]], .045, "laiton", True); tube([(r * .80 * math.cos(a), 0, r * .80 * math.sin(a)) for a in [TAU * k / 40 for k in range(40)]], .014, "or", True)
    for k in range(6): a = TAU * k / 6; tube([(r * u * math.cos(a + .35 * math.sin(u * math.pi)), 0, r * u * math.sin(a + .35 * math.sin(u * math.pi))) for u in [i / 8 for i in range(9)]], .024, "or")
    boule(0, -.02, 0, .10, "laiton", (1, .6, 1))      # la poignée n'est pas ici : elle casserait la répétition par sixième de tour
# ─── LA TRINGLE : au mur sur ses consoles, puis sur ses poteaux jusqu'à la vitrine
T_ = [tuple(p) for p in PL["TRINGLE"]]; groupe("tringle"); TB(T_[:3] + [(2.62, 7.15, 4.86)], .045, "laiton"); TB([(x, y + .07, z + .10) for x, y, z in T_[:3]], .018, "or")
for x in (3.4, 5.12, 6.84, 8.56, 10.28, 12.3, 17.4):      # aucune console derrière les lettres de l'enseigne
    TB([(x, Y0 + .02, ZT - .42), (x, Y0 + .34, ZT - .34), (x, T_[1][1] - .12, ZT - .02), (x, T_[1][1], ZT + .02)], .026, "or"); TB([(x, Y0 + .02, ZT + .02), (x, T_[1][1], ZT + .02)], .02, "laiton"); B(x - .06, x + .06, Y0, Y0 + .03, ZT - .54, ZT + .12, "or", .01)
groupe("tringle_o"); TB([(2.62, 7.15, 4.86)] + T_[3:6] + [(2.50, 17.2, 2.95), (2.66, 17.55, 2.95)] + T_[6:], .045, "laiton")
for p in PL["POTEAUX"]: CY(p["x"], p["y"], 0, T_[4][2], .035, "laiton", 14); TR(p["x"], p["y"], [(.13, 0), (.13, .03), (.05, .09), (.04, .16)], "or", 18); BL(p["x"], p["y"], T_[4][2] + .06, .075, "or")
# ─── LE GRAND MIROIR EN TROIS PANNEAUX
groupe("glaces")
for i, g in enumerate(PL["GLACES"]):
    a, b, z0, z1 = Vector((g["a"][0], H - g["a"][1])), Vector((g["b"][0], H - g["b"][1])), g["z0"], g["z1"]; u = (b - a).normalized(); n = Vector((u.y, -u.x)); l = (b - a).length; cintre = .30 if i == 1 else 0; pts = [(0, z0), (l, z0), (l, z1 - .12)] + ([(l * (1 - k / 14), z1 - .12 + cintre * math.sin(math.pi * k / 14)) for k in range(1, 14)] if cintre else []) + [(0, z1 - .12)]
    P3 = lambda q, d: (a.x + u.x * q[0] + n.x * d, a.y + u.y * q[0] + n.y * d, q[1]); bm = bmesh.new(); f = bm.faces.new([bm.verts.new(P3(q, .02)) for q in pts]); lie(bm, "glace"); bm = bmesh.new(); bm.faces.new([bm.verts.new(P3(q, -.03)) for q in [(-.05, z0 - .2), (l + .05, z0 - .2), (l + .05, z1 + .02), (-.05, z1 + .02)]]); lie(bm, "noyer")
    tube([P3(q, .035) for q in pts], .055, "chene", True); tube([P3(q, .085) for q in pts], .018, "or", True); boite_ = [P3((q, z), .05) for q in (0, l) for z in (z0 - .12,)]; tube(boite_, .07, "chene_f")
TR(10, Y0 + .16, [(.0, 4.44), (.16, 4.44), (.22, 4.52), (.10, 4.66), (0, 4.70)], "or", 20); [BL(q, Y0 + .16, 4.34, .08, "or") for q in (9.0, 11.0)]
LAMPES += [(8.6, Y0 + 1.1, 4.2, 15), (11.4, Y0 + 1.1, 4.2, 15)]
groupe("estrade"); [CY(ES["x"], ES["y"], a_, b_, r, m, 72) for r, a_, b_, m in ((ES["r"], 0, ES["z"] - .03, "chene_f"), (ES["r"] + .03, ES["z"] - .03, ES["z"], "or"), (ES["r"] - .09, ES["z"], ES["z"] + .012, "tapis"))]
# ─── LE MUR DES HUIT COULEURS
groupe("etoffes"); e = PL["ETOFFES"]; a, b, y1 = e["x"], e["x"] + e["w"], e["y"] + e["h"]; B(a, b, Y0, y1, 0, .82, "chene", .02); B(a - .05, b + .05, Y0, y1 + .05, .82, .90, "chene_f", .02); [(B(a + .10 + i * .94, a + .94 + i * .94, y1, y1 + .03, z0, z0 + .30, "chene", .02), TB([(a + .40 + i * .94, y1 + .03, z0 + .15), (a + .52 + i * .94, y1 + .07, z0 + .13), (a + .64 + i * .94, y1 + .03, z0 + .15)], .015, "or")) for i in range(4) for z0 in (.10, .46)]
B(a, b, Y0, Y0 + .04, .90, 3.42, "fond_l"); [B(q - .07, q + .07, Y0, y1 - .04, .90, 3.42, "chene", .02) for q in (a + .07, b - .07)]; B(a - .06, b + .06, Y0, y1, 3.42, 3.56, "chene", .02); B(a - .06, b + .06, Y0, y1 + .03, 3.56, 3.60, "or"); LAMPES.append(((a + b) / 2, Y0 + 1.0, 3.6, 18))
for i, c in enumerate(PL["COULEURS"]):                     # un rouleau debout, et un pan de son étoffe qui retombe sur le meuble
    x = c["x"]; CY(x, Y0 + .24, .92, 3.12 - .10 * (i % 2), .165, f"c{i}", 26); CY(x, Y0 + .24, 3.12 - .10 * (i % 2), 3.22 - .10 * (i % 2), .05, "kraft", 14); [TB([(x - .13 + q * .13, Y0 + .24 + .165 * math.cos((q - 1) * .9), .93), (x - .13 + q * .13, Y0 + .24 + .165 * math.cos((q - 1) * .9), 3.0)], .012, f"c{i}") for q in range(3)]; TB([(x - .17, Y0 + .30, 1.95), (x, Y0 + .425, 1.93), (x + .17, Y0 + .30, 1.95)], .02, "or"); B(x - .075, x + .075, Y0 + .42, Y0 + .435, 1.62, 1.86, "papier")      # ceint d'un galon d'or, avec son étiquette
    pose(la(x, y1 - .06, 0, .905 + .0), lambda: boite(-.15, .15, -.10, .08, 0, .05, f"c{i}", .02))      # l'échantillon plié devant
# ─── L'ESCALIER À FACETTES
groupe("escalier"); q = PL["ESCALIER"]; e0, e1, w0, w1 = q["x"] + .1, q["x"] + q["w"], q["y"], q["y"] + q["h"]; n, hz = PL["MARCHES"], PL["HAUTE"]; pas_ = (e1 - e0) / n
for i in range(n):
    u0, u1, z = e0 + pas_ * i, e0 + pas_ * (i + 1), (i + 1) * hz; B(u0, e1, w0, w1 - .12, z - hz, z - .05, "chene_f"); B(u0 - .05, e1, w0, w1 - .10, z - .06, z, "chene", .015); B(u0 - .055, e1, w0 + .35, w1 - .42, z, z + .015, "tapis"); TB([(u0 - .06, w0 + .35, z + .01), (u0 - .06, w1 - .42, z + .01)], .016, "or")
    B(u0, u1, w1 - .12, w1 - .06, 0, z - .06, "vert"); B(u0 + .06, u1 - .06, w1 - .07, w1 - .04, .30, max(.34, z - .20), "vert_f", .008); B(u0, u1 + .02, w1 - .09, w1 - .03, z - .10, z - .05, "or"); B(u0 - .02, u0 + .02, w1 - .09, w1 - .03, max(0, z - .06 - hz), z - .05, "or"); B(u0, u1, w1 - .10, w1 - .035, 0, .20, "vert_f")
    for k in range(1):                                     # les facettes : des lames de miroir qui montent avec l'escalier, chacune tournée un peu autrement
        f0, f1 = u0 + .02, u1 - .02; t = .05 if i % 2 else -.05; zt = min(4.75, z + 2.35); bm = bmesh.new(); bm.faces.new([bm.verts.new(v) for v in ((f0, H - Y0 - .07 - t, z + .02), (f1, H - Y0 - .07 + t, z + .02), (f1, H - Y0 - .07 + t, zt), (f0, H - Y0 - .07 - t, zt))]); lie(bm, "facette"); TB([(f0 - .012, Y0 + .10, z), (f0 - .012, Y0 + .10, zt)], .012, "or")
    TB([(u0, Y0 + .10, min(4.75, z + 2.35)), (u1, Y0 + .10, min(4.75, z + 2.35))], .025, "or")
groupe("rampe"); MC = [(e0 + .10 + (e1 - e0) * i / 9, w1 - .07, 1.35 + n * hz * i / 9) for i in range(10)]; TB([(e0 - .05, w1 - .07, 1.30)] + MC, .05, "chene"); [TB([(x, y, max(0, z - 1.02)), (x, y, z)], .016, "or") for i in range(9) for x, y, z in [tuple(MC[i][k] + (MC[i + 1][k] - MC[i][k]) * v for k in range(3)) for v in (0, .33, .66)]]
for y in (w0 + .20, w1 - .07): groupe("escalier" if y < w1 - 1 else "rampe"); CY(e0 - .06, y, 0, 1.30, .06, "or", 16); BL(e0 - .06, y, 1.40, .11, "laiton")
groupe("escalier")
TB([(e0 - .06, w0 + .20 + (w1 - w0 - .27) * k / 10, .98 - .26 * math.sin(math.pi * k / 10)) for k in range(11)], .045, "velours")
# ─── LES VÊTEMENTS ─ en cotes locales, −y devant ; `z` : 0 au sol, le cou à 1,62
CORPS = [(.0, .92), (.23, .93), (.255, 1.0), (.195, 1.16), (.24, 1.38), (.225, 1.5), (.15, 1.57), (.07, 1.61), (.062, 1.70), (.075, 1.715), (0, 1.77)]; PLAT = .74
def interp(pr, z):
    if z <= pr[0][1]: return pr[0][0]
    for (r0, a), (r1, b) in zip(pr, pr[1:]):
        if a <= z <= b: return r0 + (r1 - r0) * (z - a) / max(1e-6, b - a)
    return pr[-1][0]
def drape(pr, z0, z1, m, plis=0, amp=0, ouvert=0, gros=1.0, dy=0, pointe=0, n=72, k=14, plat=PLAT):      # une étoffe autour du corps : `pr` (rayon, hauteur) du bas vers le haut ; les plis grandissent vers le bas ; `ouvert` : l'angle laissé nu devant ; `pointe` : devant et derrière descendent plus bas
    bm = bmesh.new(); R = []; zb_, zh = pr[0][1], pr[-1][1]; fin_ = TAU - 2 * ouvert; N = n + (1 if ouvert else 0)
    for i in range(k + 1):
        z = z0 + (z1 - z0) * i / k; f = max(0, min(1, (zh - z) / max(1e-6, zh - zb_))); r = interp(pr, z) * gros; L = []
        for j in range(N): a = -math.pi / 2 + ouvert + fin_ * j / n; q = r * (1 + amp * f ** 1.4 * math.cos(plis * a + .6 * math.sin(3 * a))); L.append(bm.verts.new((q * math.cos(a), q * math.sin(a) * plat + dy, z - pointe * f * abs(math.sin(a)) ** 3)))
        R.append(L)
    for A_, B_ in zip(R, R[1:]): [bm.faces.new((A_[j], A_[(j + 1) % N], B_[(j + 1) % N], B_[j])) for j in range(n)]
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); return lie(bm, m, lisse=True)
def anneau(r, z, e, m, plat=PLAT, n=40): tube([(r * math.cos(TAU * i / n), r * math.sin(TAU * i / n) * plat, z) for i in range(n)], e, m, True)
def robe():
    s = [(.60, .05), (.52, .30), (.40, .70), (.29, 1.02), (.21, 1.15)]; drape(s, .05, 1.15, "robe", 11, .13); drape(CORPS, 1.13, 1.47, "robe", gros=1.07); anneau(.215, 1.15, .028, "or"); anneau(.60, .07, .012, "or"); anneau(.245, 1.47, .014, "or"); [boule(.19 * math.cos(a), .19 * math.sin(a) * PLAT, 1.34 + .06 * math.sin(3 * a), .012, "or") for a in [-math.pi * (.15 + .7 * i / 8) for i in range(9)]]; boule(.0, -.17, 1.15, .05, "or", (1.4, .5, .8))
def cape():
    c = [(.52, .26), (.45, .70), (.37, 1.2), (.29, 1.50), (.13, 1.63)]; drape(c, .26, 1.63, "cape", 9, .12, .42); drape(c, .27, 1.62, "doublure", 9, .12, .42, .955); drape([(.13, 1.60), (.20, 1.80)], 1.60, 1.80, "cape", 0, 0, .55); anneau(.52, .27, .001, "or"); boule(0, -.15, 1.58, .045, "or"); tube([(-.10, -.13, 1.585), (0, -.17, 1.56), (.10, -.13, 1.585)], .012, "or")
def tailleur():
    drape([(.23, .42), (.265, .95), (.2, 1.12)], .42, 1.12, "tailleur", 0, 0); v = [(.30, .88), (.265, 1.0), (.215, 1.16), (.26, 1.38), (.25, 1.5), (.17, 1.575), (.085, 1.61)]; drape(v, .88, 1.61, "tailleur", ouvert=.05); PQ_ = lambda pts, y, m: plaque(pts, [], y, .012, m); PQ_([(-.10, 1.58), (.10, 1.58), (.0, 1.22)], -.200, "blanche"); PQ_([(-.022, 1.52), (.022, 1.52), (.03, 1.34), (0, 1.28), (-.03, 1.34)], -.212, "beret")
    for s in (-1, 1): PQ_([(s * .085, 1.60), (s * .155, 1.52), (s * .13, 1.44), (s * .165, 1.42), (0, 1.17), (s * .02, 1.26)], -.216, "soie_n"); tube([(s * .23, 0, 1.52), (s * .315, -.01, 1.40), (s * .345, -.03, 1.15), (s * .33, -.09, .92)], .068, "tailleur"); tube([(s * .33, -.088, .925), (s * .329, -.092, .90)], .070, "blanche"); boule(s * .14, -.205, 1.03, .012, "or"); boite(s * .15 - .055, s * .15 + .055, -.225, -.19, .985, 1.0, "soie_n")
    [boule(.012, -.20 - .012 * k, 1.13 - .08 * k, .014, "or") for k in range(2)]
def poncho():
    p = [(.56, .74), (.47, 1.05), (.35, 1.36), (.20, 1.54), (.11, 1.62)]
    for z0, z1, m in ((.74, .80, "poncho"), (.80, .86, "losange"), (.86, .90, "jaune"), (.90, 1.04, "poncho"), (1.04, 1.08, "losange"), (1.08, 1.13, "noyer"), (1.13, 1.17, "losange"), (1.17, 1.52, "poncho"), (1.52, 1.62, "jaune")): drape(p, z0, z1, m, 7, .05, pointe=.22, k=3)
    for i in range(56): a = TAU * i / 56; r = .56 * (1 + .05 * math.cos(7 * a + .6 * math.sin(3 * a))); z = .74 - .22 * abs(math.sin(a)) ** 3; tube([(r * math.cos(a), r * math.sin(a) * PLAT, z), (r * 1.02 * math.cos(a + .02), r * 1.02 * math.sin(a + .02) * PLAT, z - .11)], .010, "losange")
def tutu():
    drape(CORPS, .98, 1.46, "tutu", gros=1.07); [tube([(s * .13, -.12, 1.44), (s * .15, -.02, 1.57), (s * .12, .10, 1.46)], .014, "tutu") for s in (-1, 1)]; g = random.Random(4); [boule(.205 * math.cos(a), .205 * math.sin(a) * PLAT, z, .010, "or") for a, z in [(-math.pi * g.uniform(.12, .88), g.uniform(1.12, 1.42)) for _ in range(26)]]
    for e_, (z, r, m) in enumerate(((.90, .50, "tulle"), (.955, .56, "tutu"), (1.01, .54, "tulle"), (1.06, .44, "tutu"))):
        bm = bmesh.new(); R = []
        for i in range(8): t = i / 7; R.append([bm.verts.new(((.16 + (r - .16) * t) * math.cos(a), (.16 + (r - .16) * t) * math.sin(a) * .85, z + .02 * math.sin(math.pi * t) - .07 * t * t + .030 * t * math.sin(22 * a + e_ * 2))) for a in [TAU * j / 132 for j in range(132)]])
        [bm.faces.new((A_[j], A_[(j + 1) % 132], B_[(j + 1) % 132], B_[j])) for A_, B_ in zip(R, R[1:]) for j in range(132)]; bmesh.ops.recalc_face_normals(bm, faces=bm.faces); lie(bm, m, lisse=True)
    anneau(.205, 1.13, .02, "ruban")
TENUES = [robe, cape, tailleur, poncho, tutu]
def mannequin(pied=True): drape(CORPS, .92, 1.77, "toile", k=24); boule(0, 0, 1.775, .05, "chene", (1, 1, .7)); (tour([(.30, 0), (.31, .03), (.22, .07), (.05, .12), (.035, .3), (.035, .95)], "chene_f", n=28), tour([(.05, .5), (.06, .53), (.05, .56)], "or", n=18)) if pied else None
def tete(x=0, y=0, z=0): tour([(.13, z), (.14, z + .02), (.04, z + .06), (.035, z + .18)], "chene_f", x, y, 20); boule(x, y, z + .38, .165, "toile", (.92, 1, 1.18), 24)      # la tête de bois tendue de toile ; son sommet : z + .57
# les chapeaux, `z` : là où ils posent sur le front
def ch_beret(): boule(.03, 0, .06, .30, "beret", (1.0, .92, .36), 32); anneau(.155, .0, .02, "beret", 1); tube([(.05, 0, .15), (.06, 0, .22)], .014, "beret")
def ch_capeline():
    bm = bmesh.new(); R = []
    for i in range(9): t = i / 8; R.append([bm.verts.new(((.16 + .36 * t) * math.cos(a), (.16 + .36 * t) * math.sin(a) * .9, .0 + .05 * t * math.sin(2 * a + .8) - .07 * t * t)) for a in [TAU * j / 64 for j in range(64)]])
    [bm.faces.new((A_[j], A_[(j + 1) % 64], B_[(j + 1) % 64], B_[j])) for A_, B_ in zip(R, R[1:]) for j in range(64)]; bmesh.ops.recalc_face_normals(bm, faces=bm.faces); lie(bm, "paille", lisse=True); tour([(.17, 0), (.165, .10), (.13, .17), (0, .19)], "paille", n=32); tour([(.178, .005), (.178, .065)], "ruban", n=32); [boule(.15 + .05 * k, -.11, .05 + .02 * k, .055, "ruban", (1.3, .5, .8)) for k in (0, 1)]; [anneau(.22 + .07 * k, -.012 - .012 * k, .006, "kraft", .9) for k in range(4)]
def ch_haut(): tour([(.155, 0), (.150, .18), (.175, .40), (.165, .42), (0, .42)], "soie_n", n=36); tour([(.15, .005), (.28, .0), (.29, .015), (.28, .03), (.15, .02)], "soie_n", n=36); tour([(.162, .02), (.158, .09)], "ruban", n=36); anneau(.285, .015, .010, "soie_n", 1)
def ch_bonnet(): drape([(.19, -.02), (.185, .10), (.13, .22), (.03, .27)], -.02, .27, "bonnet", 18, .0, plat=1); [tube([(.187 * math.cos(a), .187 * math.sin(a), .05), (.17 * math.cos(a), .17 * math.sin(a), .13), (.10 * math.cos(a), .10 * math.sin(a), .235)], .016, "bonnet") for a in [TAU * i / 20 for i in range(20)]]; tour([(.19, -.05), (.215, -.03), (.215, .04), (.19, .06)], "bonnet", n=36); [boule(.035 * math.cos(i * 2.4), .035 * math.sin(i * 2.4), .29 + .02 * (i % 3), .045, "losange") for i in range(9)]
def ch_diademe():
    anneau(.165, .0, .016, "or", 1); [(tube([(.165 * math.cos(a), .165 * math.sin(a), .0), (.168 * math.cos(a + .07), .168 * math.sin(a + .07), h), (.165 * math.cos(a + .14), .165 * math.sin(a + .14), .0)], .010, "or"), boule(.168 * math.cos(a + .07), .168 * math.sin(a + .07), h + .015, .020, "rubis" if k == 4 else "blanche")) for k, a, h in [(k, -math.pi / 2 - .70 + k * .155, .07 + .10 * math.exp(-((k - 4) / 1.8) ** 2)) for k in range(9)]]
CHAPS = [ch_beret, ch_capeline, ch_haut, ch_bonnet, ch_diademe]
# les écharpes, à cheval sur une barre ; `z` = 0 : la barre
def pan(m, l, h0, h1, ep, onde=.02, n=20, creux=0):          # deux pans de tissu qui tombent de part et d'autre
    bm = bmesh.new(); av = None
    for i in range(n + 1):
        t = i / n; y, z = (-.03 - .03 * min(1, t * 2), -h0 * (1 - t * 2)) if t < .5 else (.03, -h1 * (t * 2 - 1)); y = -.05 + .0 if t < .46 else .05 if t > .54 else (t - .5) * 1.25; z = -h0 * (1 - t / .46) if t < .46 else -h1 * (t - .54) / .46 if t > .54 else .035; L = [bm.verts.new((l * (q / 6 - .5) + onde * math.sin(t * 9), y + onde * .8 * math.sin(q * 2.2), z)) for q in range(7)]
        if av: [bm.faces.new((av[q], L[q], L[q + 1], av[q + 1])) for q in range(6)]
        av = L
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); o = lie(bm, m, lisse=True); s = o.modifiers.new("e", 'SOLIDIFY') if hasattr(o, "modifiers") else None
    if s: s.thickness = ep; s.offset = 0
def ec_soie(): pan("soie", .30, .92, .62, .012, .02); [tube([(-.14 + i * .035, -.05, -.92), (-.14 + i * .035, -.05, -.99)], .006, "soie") for i in range(9)]; [tube([(-.145, -.075, -z), (.145, -.075, -z)], .010, "doublure") for z in (.80, .85)]
def ec_boa(): g = random.Random(2); [boule(g.uniform(-.05, .05) + .03 * math.sin(t * 7), y + g.uniform(-.05, .05), z, g.uniform(.055, .085), "boa", (1, 1, .8), 10) for t, y, z in [(i / 60, -.09, -1.0 + i / 60 * 1.03) for i in range(61)] + [(i / 40, .09, -.7 + i / 40 * .72) for i in range(41)] for _ in range(3)]
def ec_fourrure(): g = random.Random(6); [boule(g.uniform(-.14, .14), y + g.uniform(-.03, .03), z, g.uniform(.05, .08), "fourrure", (1, .8, 1.3), 8) for y, z in [(-.08, -.70 + i * .022) for i in range(33)] + [(.08, -.5 + i * .022) for i in range(24)] for _ in range(6)]
def ec_maille(): pan("maille", .30, .84, .60, .05, .015); [tube([(-.13 + k * .052, -.085, -.82), (-.13 + k * .052, -.085, -.02)], .018, "maille") for k in range(6)]; [tube([(-.13 + i * .032, -.05, -.84), (-.13 + i * .032, -.05, -.97)], .011, "maille") for i in range(9)]
ECH = [ec_soie, ec_boa, ec_fourrure, ec_maille]
la2 = lambda x, y, z=0.0, a=0.0: la(x, y, a, z)
for i, q in enumerate(PL["BUSTES"]): groupe(f"buste{i}"); pose(la2(q["x"], q["y"], 0, .28), lambda: (mannequin(), TENUES[i]()))
# ─── LA GRANDE TABLE : chêne, tiroirs, les cinq chapeaux, les ciseaux, le mètre
groupe("table"); t = PL["TABLE"]; a, b, y0, y1 = t["x"], t["x"] + t["w"], t["y"], t["y"] + t["h"]; B(a, b, y0, y1, .85, .95, "chene", .025); B(a + .10, b - .10, y0 + .10, y1 - .10, .52, .85, "vert"); B(a + .08, b - .08, y0 + .08, y1 - .08, .82, .85, "or"); [B(x - .09, x + .09, y - .09, y + .09, 0, .85, "chene_f", .02) for x in (a + .16, (a + b) / 2, b - .16) for y in (y0 + .16, y1 - .16)]; B(a + .2, b - .2, y0 + .3, y1 - .3, .16, .21, "chene", .01)
for k in range(5): u = a + .28 + k * 1.02; B(u, u + .94, y1 - .11, y1 - .075, .57, .80, "vert_f", .015); BL(u + .47, y1 - .06, .685, .04, "or")
[CY(a + .9 + k * .55, y0 + .85, .21, .21 + .16, .12, f"c{(k * 3 + 1) % 8}", 16) for k in range(8)]      # des coupons roulés sous la table
z = .95; ZC = .47
for q, f in zip(PL["CHAPEAUX"], CHAPS): pose(la2(q["x"], q["y"] - .05, z), lambda: tete()); pose(la2(q["x"], q["y"] - .05, z + ZC), f)
B(a + .35, a + 2.1, y1 - .34, y1 - .12, z, z + .02, "c1", .005); B(a + .42, a + 1.85, y1 - .30, y1 - .24, z + .02, z + .03, "jaune"); [B(a + .46 + k * .1, a + .47 + k * .1, y1 - .30, y1 - .265, z + .03, z + .032, "encre") for k in range(14)]; pose(la2(a + 2.75, y1 - .24, z + .02, .2), lambda: [(tube([(0, 0, 0), (s * .05 + .34, s * .04, 0)], .016, "nickel"), tube([(-.12 + .055 * math.cos(q), s * .06 + .045 * math.sin(q), 0) for q in [TAU * k / 14 for k in range(14)]], .014, "noir", True)) for s in (-1, 1)])
B(b - 1.75, b - .55, y1 - .36, y1 - .10, z, z + .012, "papier"); TB([(b - 1.6, y1 - .16, z + .02), (b - 1.2, y1 - .30, z + .02), (b - .8, y1 - .2, z + .02)], .006, "encre"); BL(b - .32, y1 - .24, z + .06, .08, "velours", (1, 1, .7)); [BL(b - .32 + .05 * math.cos(k), y1 - .24 + .05 * math.sin(k), z + .13, .012, "nickel") for k in range(6)]
# ─── LE PORTE-FOULARDS
groupe("foulards"); q = PL["PORTE_FOULARDS"]; a, b, y = q["x"], q["x"] + q["w"], q["y"] + q["h"] / 2; zf = PL["FOULARDS"][0]["z"]; TB([(a + .08, y, zf), (b - .08, y, zf)], .035, "laiton"); [(CY(x, y, .05, zf + .08, .04, "laiton", 14), TB([(x, y - .30, .04), (x, y + .30, .04)], .045, "chene_f"), BL(x, y, zf + .13, .08, "or")) for x in (a + .08, b - .08)]; TB([(a + .08, y, .32), (b - .08, y, .32)], .02, "laiton")
for p, f in zip(PL["FOULARDS"], ECH): pose(la2(p["x"], y, zf + .02), f)
# ─── LE CANAPÉ, dos à nous
groupe("canape"); q = PL["CANAPE"]; a, b, y0, y1 = q["x"], q["x"] + q["w"], q["y"], q["y"] + q["h"]; B(a + .06, b - .06, y0 + .06, y1 - .1, .20, .50, "velours", .09); [B(x - .10, x + .10, y0 + .05, y1 - .02, .16, .76, "velours_f", .08) for x in (a + .08, b - .08)]; [CY(x, y, 0, .18, .035, "or", 10) for x in (a + .14, b - .14) for y in (y0 + .16, y1 - .14)]
for k in range(12): x = a + .16 + (b - a - .32) * (k + .5) / 12; w_ = (b - a - .32) / 24; B(x - w_ + .006, x + w_ - .006, y1 - .28, y1 - .02, .18, .92 + .10 * math.sin(math.pi * (k + .5) / 12), "velours", .055)
TB([(a + .10 + (b - a - .20) * k / 20, y1 - .13, .93 + .12 * math.sin(math.pi * k / 20)) for k in range(21)], .04, "chene"); B(a + .1, b - .1, y1 - .06, y1 - .01, .16, .22, "or", .01)
# ─── LE COMPTOIR DE LEO
groupe("comptoir"); q = PL["COMPTOIR"]; a, b, y0, y1 = q["x"], q["x"] + q["w"], q["y"], q["y"] + q["h"]; B(a + .06, b - .06, y0 + .06, y1 - .06, .10, .98, "vert", .02); B(a + .10, b - .10, y0 + .1, y1 - .1, 0, .10, "chene_f"); B(a - .03, b + .03, y0 - .03, y1 + .03, .98, 1.08, "chene", .025); B(a + .03, b - .03, y0 + .03, y1 - .03, .94, .98, "or"); B(a + .16, b - .16, y1 - .07, y1 - .035, .24, .84, "vert_f", .015); PQ([(a + .24, .34), (b - .24, .34), (b - .24, .74), (a + .24, .74)], y1 - .035, .012, "vert"); texte("MG", (a + b) / 2, y1 - .02, .54, .34, "or", .008); TB([(a - .03, y0 + .15, .22), (a - .03, y1 - .15, .22)], .03, "laiton")
z = 1.08; xm = (a + b) / 2; y = 12.35; B(xm - .30, xm + .30, y - .32, y + .28, z, z + .16, "laiton", .03); B(xm - .26, xm + .26, y - .30, y + .06, z + .16, z + .54, "laiton", .06); B(xm - .20, xm + .20, y + .06, y + .08, z + .36, z + .50, "papier"); [CY(xm - .20 + i * .10, y + .17, z + .16, z + .20 + .03 * (i % 2), .032, "blanche", 10) for i in range(5)]
y = 14.5; B(a + .10, a + .78, y - .36, y + .36, z, z + .05, "velours_f", .01); [B(a + .12 + k * .33, a + .43 + k * .33, y - .33, y + .33, z + .05, z + .07, "papier", .005) for k in range(2)]; [B(a + .17 + k * .33, a + .38 + k * .33, y - .24 + j * .10, y - .22 + j * .10, z + .07, z + .072, "encre") for k in range(2) for j in range(5)]      # le catalogue
for k, (dy, w_, h_, m, rb) in enumerate(((13.35, .32, .22, "creme", "vert_f"), (13.32, .24, .16, "vert", "or"))): zz = z + (.22 if k else 0); B(xm - w_, xm + w_, dy - w_ * .8, dy + w_ * .8, zz, zz + h_, m, .012); B(xm - w_ - .01, xm + w_ + .01, dy - .03, dy + .03, zz, zz + h_ + .01, rb); B(xm - .03, xm + .03, dy - w_ * .8 - .01, dy + w_ * .8 + .01, zz, zz + h_ + .01, rb)
[BL(xm + s * .08, 13.32, z + .41, .06, "or", (1.4, .8, .6)) for s in (-1, 1)]; TR(xm + .1, 15.05, [(.09, z), (.10, z + .02), (.08, z + .06), (0, z + .09)], "or", 18); CY(xm - .2, 11.6, z, z + .02, .14, "or", 20); CY(xm - .2, 11.6, z + .02, z + .30, .03, "or", 10); TR(xm - .2, 11.6, [(.20, z + .28), (.10, z + .50)], "lampe", 18); LAMPES.append((xm - .2, 11.9, z + .7, 7))
for i, q in enumerate(PL["PLANTES"]): groupe(f"plante{i}"); pose(la2(q["x"], q["y"]), lambda: palme(random.Random(15 + i)))
groupe("parapluies"); q = PL["PARAPLUIES"]; TR(q["x"], q["y"], [(.20, 0), (.22, .02), (.20, .5), (.23, .54), (.20, .54), (.18, .06)], "laiton", 24)
for k, (m, an) in enumerate((("soie_n", .3), ("c0", 2.2), ("c5", 4.1))): dx, dy = .09 * math.cos(an), .09 * math.sin(an); TB([(q["x"] + dx, q["y"] + dy, .08), (q["x"] + dx * 1.9, q["y"] + dy * 1.9, .82)], .035, m); TB([(q["x"] + dx * 1.9, q["y"] + dy * 1.9, .82), (q["x"] + dx * 2.2, q["y"] + dy * 2.2, 1.02), (q["x"] + dx * 2.2 + .06, q["y"] + dy * 2.2, 1.08), (q["x"] + dx * 2.2 + .11, q["y"] + dy * 2.2, 1.01)], .018, "chene")
# ─── CE QUI VOYAGE SUR LA TRINGLE : chaque article à son crochet. Le crochet est en (12, y − z = 8) ; le jeu décale l'image.
CR = (12, 10.2, 2.2); VOY = {}
def cintre(l=.30): tube([(0, 0, 0), (0, 0, -.10), (0, 0, -.16)], .012, "or"); tube([(.0, 0, .0), (.035, 0, .035), (.0, 0, .07), (-.035, 0, .04)], .012, "or"); tube([(-l, 0, -.27), (-.10, 0, -.17), (0, 0, -.16), (.10, 0, -.17), (l, 0, -.27)], .022, "chene")
for i, (n, f) in enumerate(zip(("gown", "cape", "suit", "poncho", "tutu"), TENUES)): groupe("v_" + n); pose(la2(CR[0], CR[1], CR[2]), lambda: cintre(.22)); pose(la2(CR[0], CR[1], CR[2] - 1.80), f)
for n, f in zip(("beret", "capeline", "tophat", "beanie", "crown"), CHAPS): groupe("v_" + n); pose(la2(CR[0], CR[1], CR[2]), lambda: (tube([(0, 0, 0), (0, 0, -.30)], .012, "or"), tube([(.0, 0, .0), (.035, 0, .035), (.0, 0, .07), (-.035, 0, .04)], .012, "or"), boule(0, 0, -.42, .13, "toile", (1, 1, 1)))); pose(la2(CR[0], CR[1], CR[2] - .56), f)
for n, f in zip(("silk", "feather", "fur", "knit"), ECH): groupe("v_" + n); pose(la2(CR[0], CR[1], CR[2]), lambda: cintre(.24)); pose(la2(CR[0], CR[1], CR[2] - .18), f)
for i, n in enumerate(("cherry", "ink", "moss", "cream", "plum", "ocean", "rose", "gold")): groupe("v_" + n); pose(la2(CR[0], CR[1], CR[2]), lambda: ([tube([(0, 0, 0), (s * .30, 0, -.34)], .010, "or") for s in (-1, 1)], tube([(.0, 0, .0), (.035, 0, .035), (.0, 0, .07), (-.035, 0, .04)], .012, "or"), tube([(-.46, 0, -.42), (.46, 0, -.42)], .13, f"c{i}"), tube([(-.52, 0, -.42), (.52, 0, -.42)], .045, "kraft"), boite(-.20, .22, -.145, -.125, -.86, -.42, f"c{i}")))
VO = [g for g in G if g.startswith("v_")]
groupe("volant"); n0 = len(G["volant"]); pose(la2(mx, my + .12, mz), volant); VL = [(o, o.matrix_world.copy()) for o in G["volant"]]
def tourne(k): c = Matrix.Translation((mx, H - my - .12, mz)); [setattr(o, "matrix_world", c @ Matrix.Rotation(-k * TAU / 6 / 6, 4, 'Y') @ c.inverted() @ m) for o, m in VL]; bpy.context.view_layer.update()      # six images pour un sixième de tour : la poignée, elle, est peinte par le jeu
# ─── LA FAÇADE : le muret coupé, la vitrine en avancée ; et le reste, pour le soleil
VT = PL["VITRINE"]; vp = VT["pts"]; va, vb = vp[0][0], vp[3][0]; PO = (XP - 1.1, XP + 1.1); zc = Z["coupe"]; groupe("vitrine"); bm = bmesh.new(); bm.faces.new([bm.verts.new((x, H - y, VT["z"])) for x, y in vp]); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); lie(bm, "chene"); B(va, vb, Y1 - .10, Y1 + .02, 0, VT["z"] + .02, "vert", .01); B(va, vb, Y1 - .12, Y1 + .02, VT["z"] + .02, VT["z"] + .06, "or")
def suit(pts, z0, z1, e, m): [tube([(p[0], H - p[1], z), (q[0], H - q[1], z)], e, m) for p, q in zip(pts, pts[1:]) for z in (z0,)] if False else None; [(lambda p, q: pose(Matrix.Translation(((p[0] + q[0]) / 2, H - (p[1] + q[1]) / 2, 0)) @ Matrix.Rotation(math.atan2(-(q[1] - p[1]), q[0] - p[0]), 4, 'Z'), lambda: boite(-math.dist(p, q) / 2 - e * .5, math.dist(p, q) / 2 + e * .5, -e, e, z0, z1, m)))(p, q) for p, q in zip(pts, pts[1:])]
suit(vp, 0, zc, .09, "vert"); suit(vp, zc, zc + .05, .10, "coupe"); suit([(x + (.10 if x > 8 else -.10), y + .07) for x, y in vp], .30, .34, .05, "or"); B(5.6, 10.8, 19.48, 19.92, .02, .34, "vert_f", .02); B(5.6, 10.8, 19.48, 19.94, .30, .36, "or", .01)
g_ = random.Random(9); [BL(5.8 + i * .167, 19.70 + g_.uniform(-.1, .1), .42 + g_.uniform(0, .18), g_.uniform(.07, .13), ("feuille", "feuille", "rose", "blanche", "feuille", "beret")[i % 6]) for i in range(30)]
zv = VT["z"]; B(5.45, 6.45, 18.35, 18.95, zv, zv + .35, "chene_f", .02); B(9.95, 10.95, 18.35, 18.95, zv, zv + .35, "chene_f", .02); pose(la2(5.95, 18.65, zv + .35), tete); pose(la2(5.95, 18.65, zv + .82), ch_capeline); pose(la2(10.45, 18.65, zv + .35), tete); pose(la2(10.45, 18.65, zv + .82), ch_haut)
B(6.85, 7.35, 18.85, 19.10, zv, zv + .32, "ruban", .04); TB([(6.98, 18.97, zv + .32), (7.0, 18.97, zv + .46), (7.2, 18.97, zv + .46), (7.22, 18.97, zv + .32)], .02, "noyer"); B(9.15, 9.6, 18.95, 19.12, zv, zv + .24, "chene", .03); TR(VT["buste"]["x"], VT["buste"]["y"], [(.62, zv), (.62, zv + .05), (0, zv + .055)], "tapis", 40)
groupe("muret")
for a, b in ((X0 - .3, va), (vb, PO[0] - .22), (PO[1] + .22, X1 + .3)): B(a, b, Y1, Y1 + .30, 0, zc, "beton"); B(a, b, Y1 - .02, Y1 + .32, zc, zc + .05, "coupe"); B(a, b, Y1 + .30, Y1 + .34, 0, .14, "or")
[B(s - .11, s + .11, Y1 - .03, Y1 + .36, 0, zc + .05, "vert_f") for s in (PO[0] - .11, PO[1] + .11)]; B(PO[0], PO[1], Y1 - .02, Y1 + .32, -.02, .03, "laiton")
groupe("rue"); B(X0 - .3, X1 + .3, Y1 + .30, Y1 + 2.35, -.25, -.06, "trottoir"); [B(x, x + .015, Y1 + .30, Y1 + 2.35, -.10, -.055, "coupe") for x in [X0 + i * 1.7 for i in range(12)]]; B(PO[0] - .1, PO[1] + .1, Y1 + .42, Y1 + 1.2, -.07, -.03, "vert_f")
groupe("facade_"); B(X0 - .3, X1 + .3, Y1, Y1 + .3, MUR, 20, "lin"); B(X0 - .3, X0, Y0 - .3, Y1, 0, 20, "lin"); B(X1, X1 + .3, Y0, Y1, 0, 20, "lin"); [B(a, b, Y1, Y1 + .3, 0, MUR, "lin") for a, b in ((X0 - .3, va - .2), (vb + .2, PO[0] - .3), (PO[1] + .3, X1 + .3))]; B(X0, X1, Y1, Y1 + .3, 3.9, MUR, "lin"); [B(va + (vb - va) * k / 4 - .05, va + (vb - va) * k / 4 + .05, Y1 + .1, Y1 + .2, .6, 3.9, "vert_f") for k in (1, 2, 3)]; B(va, vb, Y1 + .1, Y1 + .2, 3.1, 3.2, "vert_f"); [B(XP + s * 1.0 - .1, XP + s * 1.0 + .1, Y1 + .1, Y1 + .2, 0, 3.9, "vert_f") for s in (-1, 1)]; B(PO[0], PO[1], Y1 + .1, Y1 + .2, 3.0, 3.14, "vert_f")
# ─── LA LUMIÈRE
LJ = []; bg = sc.world.node_tree.nodes["Background"]; [bpy.data.objects.remove(o, do_unlink=True) for o in list(bpy.data.objects) if o.type == "LIGHT"]; exec(morceau(_sal, "def lum(genre", "def lumiere(passe):")); XM = 12
def lumiere(passe):
    nuit = passe == "nuit"; [bpy.data.objects.remove(o, do_unlink=True) for o in LJ]; LJ.clear(); [setattr(b.inputs['Emission Strength'], "default_value", v if nuit else j) for b, j, v in NUIT]; ch = (1.0, .74, .46); bg.inputs[0].default_value = (.16, .24, .60, 1) if nuit else (.86, .91, 1.0, 1); bg.inputs[1].default_value = .15 if nuit else .60
    [lum('POINT', x, y, z, e * (4.2 if nuit else 1.1), ch if nuit else (1.0, .86, .66), shadow_soft_size=.22) for x, y, z, e in LAMPES]; lum('AREA', XM, 12, 8, 260 if nuit else 1100, (1.0, .78, .52) if nuit else (1.0, .95, .87), shape='RECTANGLE', size=16, size_y=9)
    if nuit: lum('POINT', XM, 12.0, 4.6, 300, ch, shadow_soft_size=.6); [lum('POINT', x, 18.7, 2.6, 46, ch, shadow_soft_size=.2) for x in (6.4, 8.2, 10.0)]      # la vitrine reste allumée
    o = lum('SUN', 0, 0, 40, .25 if nuit else 4.4, (.55, .68, 1.0) if nuit else (1.0, .89, .70), angle=math.radians(.7)); o.rotation_euler = Vector((.30, 1.0, -.80)).to_track_quat('-Z', 'Y').to_euler()
f_ = sc.render.image_settings
if hasattr(f_, "media_type"): f_.media_type = 'IMAGE'
f_.file_format = 'PNG'; f_.color_mode = 'RGBA'; sc.render.film_transparent = True; sc.cycles.max_bounces = 8; sc.render.pixel_aspect_x = math.sqrt(2.0)
FOND = ("sol", "nord", "cotes", "rideau", "machine", "tringle", "glaces", "estrade", "etoffes", "escalier"); PIECES = {"fond": FOND, "muret": ("muret", "rue", "vitrine"), **{n: (n,) for n in [f"buste{i}" for i in range(5)] + ["table", "foulards", "canape", "comptoir", "plante0", "plante1", "parapluies", "rampe", "tringle_o"] + VO}, **{f"volant{k}": ("volant",) for k in range(6)}}
exec(morceau(_sal, "def cadre_de(gs):", "print(\"OBJETS\"")); print("OBJETS", sum(len(v) for v in G.values()), flush=True); sc.camera = cam; CACHE = lambda garde: [setattr(o, "hide_render", g not in garde) for g in VO for o in G[g]]
if QUOI in ("tout", "pieces"):
    tout = QUOI == "tout"; tourne(0); CA = {n: cadre_de(gs) for n, gs in PIECES.items()}; json.dump({"H": H, "PPC": FIN, "cadres": CA}, open(os.path.join(OUT, "cadres.json"), "w"))
    for passe in PASSES:
        lumiere(passe)
        for n in ["tout"] if tout else QUI.split("+") if QUI else list(PIECES):
            vus = set(G) - {"facade_", *VO} if tout else set(PIECES[n]); tourne(int(n[-1]) if n.startswith("volant") else 0); CACHE(vus)
            for g, L in G.items(): [setattr(o, "visible_camera", g in vus) for o in L]
            P.cadre(sc, cam, cadre_de(vus) if tout else CA[n]); sc.render.filepath = os.path.join(OUT, f"tout-{passe}.png" if tout else f"{passe}-{n}.png"); bpy.ops.render.render(write_still=True); print("PIÈCE", passe, n, "OK", flush=True)
    sys.exit(0)
