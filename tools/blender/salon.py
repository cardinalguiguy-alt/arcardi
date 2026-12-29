"""
 salon.py — CHEZ FROUFROU, DEDANS (2026-12-28). Le plan et les cotes : `components/ferme/salon.js` ; la fiche et les références : `docs/chantiers/garfield-salon.md`.
 AVANT : node tools/mairie-plan.mjs <dossier> salon ; python3 tools/salon-sol.py <dossier>
 USAGE : blender -b -P tools/blender/salon.py -- <dossier> <finesse> <échantillons> tout|pieces[:a+b] [jour,nuit]
   tout : la salle entière en une image, pour juger ; pieces : chaque morceau (ce qui passe devant quelqu'un est à part) → <passe>-<pièce>.png et cadres.json ; puis `python3 tools/build-salon.py <dossier>`
 Repère : X = x, Y = H − y, Z = z. La rue est au sud, vers nous. ⚠️ LA FAÇADE EST BÂTIE EN ENTIER mais la caméra ne la voit pas : le soleil passe par ses vitrines et sa porte, et pose l'ombre de leurs barreaux sur la mosaïque.
"""
import sys, os, json, math, random, bpy, bmesh
from mathutils import Vector, Matrix
A = sys.argv[sys.argv.index("--") + 1:]; OUT, FIN, SPP = A[0], int(A[1]), int(A[2]); QUOI, _, QUI = A[3].partition(":"); PASSES = A[4].split(",") if len(A) > 4 else ["jour", "nuit"]
ICI = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, ICI); sys.argv = sys.argv[:sys.argv.index("--") + 1] + [OUT, "jour", str(FIN), str(SPP)]
import piscine as P
PL = json.load(open(os.path.join(OUT, "plan.json"))); W, H, Z = PL["W"], PL["H"], PL["Z"]; P.W, P.PPC, P.SPP = W, FIN, SPP; TAU = 2 * math.pi; DEG = math.pi / 180; random.seed(7); sc, cam = P.scene()
for m in list(bpy.data.materials): bpy.data.materials.remove(m)
M, ID, NUIT = {}, {}, []; DESSUS, MODE = False, "jeu"; MUR = Z["mur"]
src = open(os.path.join(ICI, "nef.py"), encoding="utf8").read()
def morceau(a, b): i = src.index(a); return src[i:src.index(b, i)]
exec(morceau("def lin(h):", "# 2026-12-26 — LA PEINTURE :")); exec(morceau("S = sc.collection; G = {}", "# 2026-12-25 — LES STATUES viennent"))
def groupe(n): DANS[0] = n; G.setdefault(n, [])
B = lambda x0, x1, y0, y1, z0, z1, m, bis=0.0: boite(min(x0, x1), max(x0, x1), H - max(y0, y1), H - min(y0, y1), z0, z1, m, bis)      # une boîte en cotes du PLAN
TB = lambda Q, r, m, ferme=False: tube([(x, H - y, z) for x, y, z in Q], r, m, ferme)
BL = lambda x, y, z, r, m, k=(1, 1, 1), n=12: boule(x, H - y, z, r, m, k, n)
CY = lambda x, y, z0, z1, r, m, n=28: cyl(x, H - y, z0, z1, r, m, n)
TR = lambda x, y, prof, m, n=32: tour(prof, m, x, H - y, n)
def pose(mt, f):
    n = len(G[DANS[0]]); f(); bpy.context.view_layer.update()
    for o in G[DANS[0]][n:]: o.matrix_world = mt @ o.matrix_world
la = lambda x, y, a=0.0, z=0.0: Matrix.Translation((x, H - y, z)) @ Matrix.Rotation(a, 4, 'Z')

# ─── LES MATIÈRES : la façade (marbre crème, bleu nuit, laiton, vert sombre) et la photo de 1925 (émail blanc, nickel, marbre gris)
mat("mur", "#8fa9a6", .75, c2="#829c9a", ech=1.6, genre="peint"); mat("mur_f", "#7d9896", .75, c2="#73908e", ech=1.6, genre="peint"); mat("creme", "#f3ead6", .6); mat("blanc", "#f8f5ec", .18); mat("marbre_c", "#efe3cc", .25, c2="#d9c7a6", ech=2.2); mat("marbre_g", "#c9cbca", .16, c2="#9fa5a8", ech=2.6)
mat("noyer", "#6b4427", .34, c2="#472913", ech=3, genre="bois"); mat("noyer_f", "#43280f", .4, c2="#2e1a0a", ech=3, genre="bois"); mat("bleu", "#25407c", .30, c2="#1f366b", ech=3); mat("nuit", "#1b2c55", .35); mat("velours", "#24407f", .92, c2="#172b5a", ech=7); mat("vert", "#1f4636", .4)
mat("or", "#dba643", .26, .85, emi=("#c98a22", .05, .12), genre="metal"); mat("laiton", "#cf9f45", .22, .9, genre="metal"); mat("nickel", "#d9dcdf", .14, .95); mat("glace", "#eef3f2", .015, 1.0); mat("facette", "#dfeaea", .05, 1.0); mat("cuir", "#e6c795", .42, c2="#d2ad74", ech=5); mat("cuir_b", "#2c4a8c", .45, c2="#213a73", ech=5)
mat("noir", "#1b1a1c", .4); mat("papier", "#f2ead6", .85); mat("encre", "#4a4038", .9); mat("linge", "#fbf8f0", .95); mat("eponge", "#d8e4ea", .97, c2="#c3d4dd", ech=14); mat("feuille", "#4a7a3c", .6, c2="#2f5a2c", ech=6); mat("terre", "#25407c", .25); mat("terreau", "#3a2a1c", .95); mat("coupe", "#4a3528", 1.0, emi=("#6a4c39", .55, .22)); mat("trottoir", "#a39d92", .85, c2="#8f897f", ech=2)
mat("rose", "#d9808f", .7); mat("rouge", "#b3323a", .4); mat("lampe", "#fff2d6", .3, emi=("#ffdca0", 1.1, 13.0)); mat("lampe_d", "#fff2d6", .3, emi=("#ffd9a0", .9, 9.0)); mat("fond_l", "#b98f56", .6, emi=("#e0a85c", .16, .75)); mat("verre", "#dfeef0", .05); mat("sol", "#efe6d2", .20, im="salon-sol.png"); mat("tapis", "#25407c", .95, c2="#1c3263", ech=6)
TEINTES = ["#5a3a1e", "#2a2a2a", "#c8862a", "#8a3020", "#d4b03a", "#4a3468", "#743a12", "#b0b0b8", "#e6dcc0", "#e27aa8", "#3f6fe0", "#56c49c"]      # `HAIR_DYES`, dans l'ordre
[mat(f"t{i}", c, .10, emi=(c, .08, .55)) for i, c in enumerate(TEINTES)]
_n = M["sol"].node_tree; _b = _n.nodes['Principled BSDF']; _t = _n.nodes.new('ShaderNodeTexImage'); _t.image = bpy.data.images.load(os.path.join(OUT, "salon-or.png")); _t.image.colorspace_settings.name = 'Non-Color'; _n.links.new(_t.outputs[0], _b.inputs['Metallic'])
SA = PL["SALLE"]; X0, X1, Y0, Y1 = SA["x"], SA["x"] + SA["w"], SA["y"], SA["y"] + SA["h"]; XM = PL["SORTIE"]["x"]; g_ = random.Random(3); LAMPES = []
def rayons(x, y, z, r0, r1, n, a0, a1, e=.03, m="or", ep=.05):      # un soleil de laiton, à plat contre un mur : la signature de la façade
    for i in range(n): a = a0 + (a1 - a0) * i / (n - 1); u, w = math.cos(a), math.sin(a); plaque([(x + u * r0 - w * e * .4, z + w * r0 + u * e * .4), (x + u * r0 + w * e * .4, z + w * r0 - u * e * .4), (x + u * r1 + w * e, z + w * r1 - u * e), (x + u * r1 - w * e, z + w * r1 + u * e)], [], H - y, ep, m)
def coquille(x, y, z, r=.20):                              # la lampe des vitrines : une coupe de verre à pans sous une tige de laiton
    CY(x, y, z + r * 1.1, z + r * 1.5, r * .30, "laiton", 12); TR(x, y, [(r * .35, z + r * 1.1), (r * 1.1, z + r * .75), (r * 1.18, z + r * .6)], "laiton", 8); TR(x, y, [(r * .25, z - r * .5), (r * .85, z), (r * 1.08, z + r * .6)], "lampe", 8)

# ─── LE SOL, LES MURS ────────────────────────────────────────────────────────
groupe("sol"); bm = bmesh.new(); uv = bm.loops.layers.uv.new("uv"); f = bm.faces.new([bm.verts.new((x, H - y, 0)) for x, y in ((X0, Y1), (X1, Y1), (X1, Y0), (X0, Y0))])
for l, c in zip(f.loops, ((0, 0), (1, 0), (1, 1), (0, 1))): l[uv].uv = c
lie(bm, "sol"); B(XM - 1.05, XM + 1.05, 16.55, 17.75, 0, .035, "nuit", .02); B(XM - .95, XM + .95, 16.65, 17.65, .03, .045, "tapis"); [B(XM - .85, XM + .85, y, y + .035, .04, .05, "or") for y in (16.75, 17.5)]; rayons_s = [TB([(XM + .12 * math.cos(a), 17.42 - .10 * math.sin(a), .055), (XM + .78 * math.cos(a), 17.42 - .56 * math.sin(a), .055)], .014, "or") for a in [math.pi * i / 8 for i in range(9)]]
groupe("nord"); B(X0 - .3, X1 + .3, Y0 - .35, Y0, 0, MUR, "mur"); B(X0, X1, Y0, Y0 + .05, 0, Z["lambris"], "noyer"); B(X0, X1, Y0, Y0 + .09, 0, .16, "noyer_f"); B(X0, X1, Y0, Y0 + .10, Z["lambris"], Z["lambris"] + .07, "laiton", .01); B(X0, X1, Y0, Y0 + .065, .52, .55, "laiton")
for i in range(26): x = X0 + .4 + i * .768; B(x - .30, x + .30, Y0 + .04, Y0 + .075, .60, .92, "noyer_f", .015); B(x - .30, x + .30, Y0 + .04, Y0 + .075, .22, .46, "noyer_f", .015)
for z0, z1, d, m in ((4.46, 4.52, .10, "or"), (4.52, 4.68, .13, "creme"), (4.68, 4.72, .19, "or"), (4.72, 4.90, .22, "creme"), (4.90, 5.02, .32, "creme"), (5.02, 5.06, .34, "or")): B(X0, X1, Y0 - .1, Y0 + d, z0, z1, m)      # la corniche à gradins
def pilastre(x, l=.42):
    B(x - l / 2, x + l / 2, Y0, Y0 + .10, 0, 4.46, "marbre_c", .015); [B(x + u - .028, x + u + .028, Y0 + .09, Y0 + .125, .45, 3.75, "or" if k == 1 else "creme", .008) for k, u in enumerate((-.12, 0, .12))]; B(x - l / 2 - .05, x + l / 2 + .05, Y0, Y0 + .15, 0, .30, "nuit", .02)
    for k in range(4): B(x - .10 - k * .04, x + .10 + k * .04, Y0, Y0 + .13 + k * .025, 3.82 + k * .15, 3.97 + k * .15, "or" if k % 2 else "creme", .01)
[pilastre(x) for x in (5.05, 9.95, 14.05, 18.15)]
for a, b in ((X0 + .15, X0 + .35),): pass
groupe("cotes"); [(B(a, b, Y0 - .35, Y1 + .3, 0, Z["coupe"], "noyer_f"), B(a - .02, b + .02, Y0 - .35, Y1 + .3, Z["coupe"], Z["coupe"] + .05, "coupe")) for a, b in ((X0 - .3, X0), (X1, X1 + .3))]
# ─── LES GLACES ET LEURS CONSOLES ───────────────────────────────────────────
def glace(p):
    x, mi = p["x"], p["miroir"]; pts = [(x + a, z) for a, z in mi["pts"]]; l, z0, z1 = mi["l"], mi["z0"], mi["z1"]; Yv = H - Y0
    ext = [(x - .43 * l, z0 - .10), (x + .43 * l, z0 - .10), (x + .60 * l, z1 - .70), (x + .40 * l, z1 + .14), (x - .40 * l, z1 + .14), (x - .60 * l, z1 - .70)]; plaque([(a + (a - x) * .05, b + (.05 if b > 3 else -.05)) for a, b in ext], [], Yv - .02, .06, "nuit"); n = 6
    for i in range(n):                                     # les pans : six bandes de verre biseautées, chacune tournée un peu autrement, entre la glace et son cadre
        a, b, c, d = pts[i], pts[(i + 1) % n], ext[(i + 1) % n], ext[i]; bm = bmesh.new(); bm.faces.new([bm.verts.new(q) for q in ((a[0], Yv - .13, a[1]), (b[0], Yv - .13, b[1]), (c[0], Yv - .06, c[1]), (d[0], Yv - .06, d[1]))]); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); lie(bm, "facette"); tube([(a[0], Yv - .13, a[1]), (d[0], Yv - .07, d[1])], .012, "laiton")
    bm = bmesh.new(); bm.faces.new([bm.verts.new((a, Yv - .125, b)) for a, b in pts]); lie(bm, "glace"); tube([(a, Yv - .135, b) for a, b in pts], .022, "laiton", True); tube([(a, Yv - .07, b) for a, b in ext], .045, "or", True)
    rayons(x, Y0 + .08, z1 + .10, .10, .42, 9, .25, math.pi - .25, .035); BL(x, Y0 + .10, z1 + .12, .10, "or", (1, .5, 1))
    B(x - 1.05, x + 1.05, Y0 + .02, Y0 + .30, 4.40, 4.45, "laiton") if False else None
    for s in (-1, 1):                                      # une applique de chaque côté : la lampe étagée de la façade
        u = x + s * 1.62; B(u - .13, u + .13, Y0, Y0 + .10, 2.1, 3.5, "nuit", .02); [B(u - w, u + w, Y0 + .06, Y0 + .10 + d, a, b, m, .012) for w, d, a, b, m in ((.10, .12, 2.25, 3.35, "lampe"), (.05, .17, 2.12, 3.48, "or"), (.15, .07, 2.12, 2.24, "or"), (.15, .07, 3.36, 3.48, "or"))]; LAMPES.append((u, Y0 + .45, 2.8, 14))
def console(p, k):
    c = p["console"]; x, y0, y1 = p["x"], c["y"], c["y"] + c["h"]; a, b = c["x"], c["x"] + c["w"]
    B(a + .10, b - .10, y0, y1 - .08, .12, .84, "bleu", .02); B(a + .16, b - .16, y0, y1 - .14, 0, .12, "noyer_f"); B(a, b, y0, y1, .84, .93, "marbre_g", .025); B(a + .08, b - .08, y0, y1 - .055, .79, .84, "or"); B(a + .08, b - .08, y0, y1 - .055, .12, .16, "or")
    plaque([(x - .62, .16), (x + .62, .16), (x + .62, .79), (x - .62, .79)], [], H - y1 + .075, .02, "nuit"); rayons(x, y1 - .055, .18, .12, .60, 11, .12, math.pi - .12, .022, "or", .02)
    for s in (-1, 1):
        for j in range(2): u = x + s * 1.08; B(u - .40, u + .40, y1 - .09, y1 - .055, .20 + j * .30, .46 + j * .30, "bleu", .02); B(u - .12, u + .12, y1 - .06, y1 - .03, .31 + j * .30, .34 + j * .30, "laiton", .01)
    z = .93
    def flacon(u, v, h, r, m): TR(u, v, [(r, z), (r, z + h * .6), (r * .4, z + h * .72), (r * .4, z + h * .86)], m, 14); BL(u, v, z + h * .92, r * .5, "or")
    [flacon(x - 1.45 + i * .17, y0 + .18 + .06 * (i % 2), h, .055, m) for i, (h, m) in enumerate(((.34, "t10"), (.26, "t4"), (.38, "verre"), (.24, "t9")))]
    TR(x + .98, y0 + .32, [(.10, z), (.12, z + .02), (.12, z + .20), (.10, z + .20)], "nickel", 18); [TB([(x + .98 + dx, y0 + .32 + dy, z + .08), (x + .98 + dx * 2.4, y0 + .32 + dy * 2.4, z + .42)], .012, m) for dx, dy, m in ((.05, 0, "noir"), (-.04, .03, "nickel"), (0, -.04, "rouge"), (.02, .05, "noyer"))]      # peignes et ciseaux dans leur gobelet
    B(x + .30, x + .72, y0 + .30, y0 + .38, z, z + .05, "noyer", .02); [B(x + .30 + i * .04, x + .315 + i * .04, y0 + .30, y0 + .38, z + .05, z + .10, "creme") for i in range(10)]; TR(x - .62, y0 + .36, [(.11, z), (.14, z + .06), (.13, z + .12), (.10, z + .12)], "blanc", 18); BL(x - .62, y0 + .36, z + .13, .10, "linge", (1, 1, .55)); TB([(x - .62, y0 + .34, z + .14), (x - .55, y0 + .24, z + .34)], .02, "noyer")      # le blaireau dans son bol
    TR(x + 1.42, y0 + .30, [(.10, z), (.13, z + .10), (.06, z + .26), (.09, z + .34)], "bleu", 16); [BL(x + 1.42 + .13 * math.cos(q * 2.4), y0 + .30 + .10 * math.sin(q * 2.4), z + .42 + .05 * (q % 3), .075, "rose" if q % 3 else "linge") for q in range(7)] if k else [BL(x + 1.42 + .12 * math.cos(q * 2.4), y0 + .30 + .09 * math.sin(q * 2.4), z + .42 + .05 * (q % 3), .07, "or" if q % 3 else "linge") for q in range(7)]
for k, p in enumerate(PL["POSTES"]): groupe("glaces"); glace(p); groupe("consoles"); console(p, k); LAMPES.append((p["x"], Y0 + 1.0, 4.3, 26))
# ─── LE MUR DES TEINTURES : une niche éclairée, douze flacons dans l'ordre du catalogue, et l'horloge-soleil
groupe("flacons"); FL = PL["FLACONS"]; a, b = FL["x"], FL["x"] + FL["w"]; y1 = FL["y"] + FL["h"]; zs = (1.0, 1.72, 2.44); zt = 3.16
B(a, b, Y0, y1, 0, .86, "bleu", .02); B(a - .05, b + .05, Y0, y1 + .05, .86, .95, "marbre_g", .02); B(a + .06, b - .06, Y0, y1 + .02, .80, .86, "or"); [B(a + .12 + i * 1.06, a + 1.06 + i * 1.06, y1, y1 + .03, .16, .74, "bleu", .02) for i in range(3)]; [BL(a + .59 + i * 1.06, y1 + .05, .50, .05, "laiton") for i in range(3)]
B(a + .06, b - .06, Y0, Y0 + .03, .95, zt, "fond_l"); [B(u - .06, u + .06, Y0, y1 - .02, .95, zt + .06, "noyer", .01) for u in (a + .06, b - .06)]; B(a, b, Y0, y1, zt, zt + .12, "noyer", .02); B(a, b, Y0, y1 + .02, zt + .12, zt + .16, "or")
for r, z in enumerate(zs):
    if r: B(a + .1, b - .1, Y0 + .02, y1 - .06, z - .04, z, "verre"); B(a + .1, b - .1, y1 - .07, y1 - .05, z - .045, z + .005, "laiton")
    for c in range(4): i = (2 - r) * 4 + c; x = a + .48 + c * .78; TR(x, Y0 + .24, [(.15, z), (.17, z + .05), (.17, z + .30), (.07, z + .40), (.06, z + .47)], f"t{i}", 18); TR(x, Y0 + .24, [(.075, z + .46), (.10, z + .50), (.03, z + .60)], "or", 12); B(x - .09, x + .09, Y0 + .405, Y0 + .42, z + .10, z + .22, "papier")
LAMPES.append((XM, Y0 + .9, 2.4, 20)); rayons(XM, Y0 + .02, 3.62, .30, 1.30, 13, .12, math.pi - .12, .055); rayons(XM, Y0 + .03, 3.62, .28, .86, 12, .24, math.pi - .24, .03, "creme"); CZ = 3.72; o = tour([(0, .10), (.34, .09), (.36, .04), (.36, 0)], "or", n=40); o.matrix_world = Matrix.Translation((XM, H - Y0 - .02, CZ)) @ Matrix.Rotation(math.pi / 2, 4, 'X'); o = tour([(0, .12), (.29, .115)], "blanc", n=40); o.matrix_world = Matrix.Translation((XM, H - Y0 - .02, CZ)) @ Matrix.Rotation(math.pi / 2, 4, 'X')
for i in range(12): q = TAU * i / 12; B(XM + .24 * math.sin(q) - .012, XM + .24 * math.sin(q) + .012, Y0 + .14, Y0 + .15, CZ + .24 * math.cos(q) - .025, CZ + .24 * math.cos(q) + .025, "nuit")      # le cadran ; les aiguilles sont peintes par le jeu, à l'heure du jeu
# ─── L'ESCALIER PRIVÉ, SON CORDON ; LE RIDEAU DE L'ARRIÈRE-BOUTIQUE ─────────
groupe("escalier"); E_ = PL["ESCALIER"]; n = 8; e0, e1, w0, w1 = E_["x"], E_["x"] + E_["w"], E_["y"], E_["y"] + E_["h"]
for i in range(n): u0 = e0 + .2 + (e1 - e0 - .2) * i / n; z = (i + 1) * .36; B(u0, e1, w0, w1 - .15, z - .36, z - .05, "marbre_c"); B(u0 - .04, e1, w0, w1 - .12, z - .06, z, "marbre_c", .015); B(u0 - .045, e1, w0 + .3, w1 - .45, z, z + .012, "tapis"); TB([(u0 - .05, w0 + .3, z + .005), (u0 - .05, w1 - .45, z + .005)], .014, "or")
for i in range(n):                                         # le flanc : bleu nuit sous un filet d'or qui suit les marches (2026-12-29 : c'était un grand triangle blanc)
    u0 = e0 + .2 + (e1 - e0 - .2) * i / n; u1 = e0 + .2 + (e1 - e0 - .2) * (i + 1) / n; z = (i + 1) * .36; B(u0 + .02, u1 + .02, w1 - .15, w1 - .10, 0, z - .10, "bleu"); B(u0 + .02, u1 + .02, w1 - .12, w1 - .085, z - .13, z - .09, "or"); B(u0 + .01, u0 + .05, w1 - .12, w1 - .085, max(0, z - .47), z - .09, "or"); B(u0 + .02, u1 + .02, w1 - .12, w1 - .085, 0, .12, "noyer_f")
rayons(e1 - .06, w1 - .09, .22, .20, 1.35, 7, math.pi * .56, math.pi - .10, .04)
Q = [(e0 + .30, w1 - .06, 1.15)] + [(e0 + .30 + (e1 - e0 - .3) * i / 8, w1 - .06, 1.2 + (n * .36) * i / 8) for i in range(1, 9)]; TB(Q, .055, "or"); [TB([(q[0], q[1], max(0, q[2] - 1.12)), q], .02, "laiton") for q in Q]
for i in range(8):                                         # la rampe : un éventail de laiton par travée, comme au balcon de la façade
    a_, b_ = Q[i], Q[i + 1]; [TB([(a_[0], a_[1], a_[2] - 1.0), (a_[0] + (b_[0] - a_[0]) * k / 4, a_[1], a_[2] + (b_[2] - a_[2]) * k / 4 - .02 - (0 if k > 1 else 0))], .012, "or") for k in range(1, 5)]
CY(e0 + .30, w1 - .06, 0, 1.25, .075, "or", 16); BL(e0 + .30, w1 - .06, 1.34, .13, "or"); BL(e0 + .30, w0 + .15, 1.34, .13, "or"); CY(e0 + .30, w0 + .15, 0, 1.25, .075, "or", 16)
TB([(e0 + .30, w0 + .15 + (w1 - w0 - .21) * k / 10, .98 - .26 * math.sin(math.pi * k / 10)) for k in range(11)], .045, "velours"); [BL(e0 + .30, y, .98, .06, "or") for y in (w0 + .17, w1 - .08)]
groupe("rideau"); r_ = PL["RIDEAU"]; x0, x1 = r_["x"] - r_["l"] / 2, r_["x"] + r_["l"] / 2; B(x0 - .02, x1 + .02, Y0 - .02, Y0 + .02, 0, 3.3, "noir"); bm = bmesh.new(); av = None      # le velours, plissé, un peu ouvert au milieu
for s in (-1, 1):
    av = None
    for i in range(61):
        t = i / 60; u = r_["x"] + s * (.10 + t * (r_["l"] / 2 - .02)); d = .13 + .055 * math.sin(t * 46) + .02 * math.sin(t * 17 + 1); L = [bm.verts.new((r_["x"] + (u - r_["x"]) * (1 + .05 * math.sin(k * 1.4)), H - Y0 - d * (.72 + .28 * (1 - k / 5)), .03 + 3.2 * k / 5)) for k in range(6)]
        if av: [bm.faces.new((av[k], L[k], L[k + 1], av[k + 1])) for k in range(5)]
        av = L
bmesh.ops.recalc_face_normals(bm, faces=bm.faces); lie(bm, "velours", lisse=True); TB([(x0 - .2, Y0 + .16, 3.32), (x1 + .2, Y0 + .16, 3.32)], .045, "or"); [BL(x, Y0 + .16, 3.32, .09, "or") for x in (x0 - .24, x1 + .24)]; [B(x0 - .05 + i * .30, x0 + .22 + i * .30, Y0 + .20, Y0 + .24, 3.0 if i % 2 else 2.9, 3.34, "velours", .01) for i in range(7)]; [B(x0 - .05 + i * .30, x0 + .22 + i * .30, Y0 + .20, Y0 + .25, (3.0 if i % 2 else 2.9) - .04, 3.0 if i % 2 else 2.9, "or") for i in range(7)]      # le même feston que le store de la rue
# ─── LES BACS ────────────────────────────────────────────────────────────────
def siege_couche(x, y):                                    # le fauteuil de shampoing : dossier renversé vers le mur
    B(x - .10, x + .95, y - .36, y + .36, .34, .50, "cuir", .06); pose(la(x - .08, y, 0, .46) @ Matrix.Rotation(-52 * DEG, 4, 'Y'), lambda: boite(-.02, .80, -.36, .36, -.07, .09, "cuir", .05)); [B(x - .15, x + .75, y + s * .40 - .05, y + s * .40 + .05, .66, .75, "cuir_b", .03) for s in (-1, 1)]; [TB([(x + .0, y + s * .40, .66), (x + .1, y + s * .40, .12)], .03, "nickel") for s in (-1, 1)]; [TB([(x + .62, y + s * .40, .66), (x + .6, y + s * .40, .12)], .03, "nickel") for s in (-1, 1)]; TR(x + .35, y, [(.42, 0), (.44, .04), (.40, .08), (.12, .10), (.10, .36)], "blanc", 24); B(x + .98, x + 1.30, y - .22, y + .22, .22, .28, "nickel", .02)
for i, b in enumerate(PL["BACS"]):
    groupe(f"bac{i}"); c = b["cuve"]; y = b["y"]; B(c["x"], c["x"] + c["w"] - .1, c["y"], c["y"] + c["h"], 0, .72, "marbre_g", .03); B(c["x"], c["x"] + c["w"] - .12, c["y"] - .04, c["y"] + c["h"] + .04, .72, .80, "blanc", .03)
    TR(c["x"] + .66, y, [(.10, .74), (.30, .76), (.42, .92), (.47, 1.00), (.44, 1.02), (.36, .90), (.10, .80), (0, .80)], "blanc", 30); [CY(c["x"] + .16, y + s * .20, .8, 1.02, .035, "nickel", 10) for s in (-1, 1)]; [BL(c["x"] + .16, y + s * .20, 1.05, .06, "nickel") for s in (-1, 1)]; TB([(c["x"] + .14, y, .8), (c["x"] + .14, y, 1.45), (c["x"] + .22, y, 1.58), (c["x"] + .42, y, 1.58), (c["x"] + .5, y, 1.48)], .035, "nickel"); TR(c["x"] + .5, y, [(.03, 1.50), (.10, 1.42), (.10, 1.39)], "nickel", 14)
    for k, m in enumerate(("t11", "t9", "verre", "t4")): CY(c["x"] + .14 + .0 * k, c["y"] + .10 + k * .10 + (.62 if k > 1 else 0), .80, 1.0 + .05 * (k % 2), .045, m, 12)
    siege_couche(b["siege"]["x"] + .42, y)
groupe("linge_"); groupe("etagere"); ym = sum(b["y"] for b in PL["BACS"]) / 2; B(X0, X0 + .42, ym - .42, ym + .42, 0, 1.25, "bleu", .02); B(X0, X0 + .46, ym - .46, ym + .46, 1.25, 1.31, "marbre_g", .015); [B(X0 + .40, X0 + .44, ym - .36, ym + .36, z, z + .03, "or") for z in (.12, .62, 1.18)]; [CY(X0 + .22, ym - .27 + k * .27, 1.31 + 0, 1.55, .11, "eponge" if k % 2 else "linge", 16) for k in range(3)]; BL(X0 + .22, ym, 1.62, .0001, "linge")
# ─── LES CASQUES : le siège d'un côté, le dôme à part (il passe devant la tête) ─
for i, c in enumerate(PL["CASQUES"]):
    x, y = c["x"], c["y"]; groupe(f"casque{i}"); TR(x + .12, y, [(.40, 0), (.42, .04), (.36, .08), (.10, .10), (.09, .34)], "blanc", 24); B(x - .42, x + .50, y - .40, y + .40, .34, .54, "cuir_b", .07); B(x + .42, x + .66, y - .42, y + .42, .40, 1.32, "cuir_b", .08); [B(x - .32, x + .52, y + s * .46 - .06, y + s * .46 + .06, .70, .80, "cuir", .04) for s in (-1, 1)]; [TB([(x - .22, y + s * .46, .70), (x - .20, y + s * .46, .40)], .03, "nickel") for s in (-1, 1)]; TB([(X1 - .02, y, 1.25), (X1 - .20, y, 1.36), (X1 - .22, y, 1.59)], .045, "nickel"); B(X1 - .06, X1, y - .16, y + .16, 1.05, 1.45, "nickel", .03)
    groupe(f"dome{i}"); xd = x + .10; q = .56; TB([(X1 - .22, y, 2.15 - q), (X1 - .30, y, 2.45 - q), (xd + .1, y, 2.52 - q)], .045, "nickel"); TR(xd, y, [(.40, 1.62 - q), (.44, 1.66 - q), (.44, 1.86 - q), (.36, 2.16 - q), (.20, 2.34 - q), (.12, 2.38 - q), (.12, 2.50 - q), (.0, 2.52 - q)], "nickel", 28); TR(xd, y, [(.445, 1.72 - q), (.46, 1.74 - q), (.46, 1.80 - q), (.445, 1.82 - q)], "bleu", 28); BL(xd - .43, y, 1.98 - q, .045, "rouge")      # 2026-12-29 : `q`, descendu à la hauteur d'une tête ASSISE ; au-dessus, le dôme se lisait posé sur le siège d'à côté
# ─── LE COMPTOIR ─────────────────────────────────────────────────────────────
groupe("comptoir"); c = PL["COMPTOIR"]; a, b, y0, y1 = c["x"], c["x"] + c["w"], c["y"], c["y"] + c["h"]; r = c["h"] / 2; ym = (y0 + y1) / 2
B(a + r, b - r, y0 + .04, y1 - .04, .10, .98, "bleu"); [TR(x, ym, [(r - .04, .10), (r - .04, .98)], "bleu", 40) for x in (a + r, b - r)]; [TR(x, ym, [(r - .1, 0), (r - .1, .10)], "noyer_f", 32) for x in (a + r, b - r)]; B(a + r, b - r, y0 + .1, y1 - .1, 0, .1, "noyer_f")
for z0, z1, d, m in ((.98, 1.04, .02, "or"), (1.04, 1.13, .06, "marbre_g"), (.10, .15, 0, "or"), (.52, .55, 0, "or")): B(a + r, b - r, y0 - d + .02, y1 + d - .02, z0, z1, m); [TR(x, ym, [(r + d - .02, z0), (r + d - .02, z1)], m, 40) for x in (a + r, b - r)]
xm = (a + b) / 2; rayons(xm, y1, .17, .12, .74, 13, .10, math.pi - .10, .03, "or", .03); [rayons(xm + s * 1.05, y1, .17, .08, .34, 7, .10, math.pi - .10, .022, "or", .03) for s in (-1, 1)]
z = 1.13; x = b - .95; B(x - .34, x + .34, ym - .22, ym + .26, z, z + .16, "laiton", .03); B(x - .30, x + .30, ym - .20, ym + .10, z + .16, z + .52, "laiton", .05); B(x - .24, x + .24, ym + .10, ym + .12, z + .34, z + .48, "papier"); [CY(x - .24 + i * .12, ym + .18, z + .16, z + .20 + .03 * (i % 2), .035, "blanc", 10) for i in range(5)]; TB([(x + .32, ym, z + .3), (x + .46, ym, z + .3), (x + .46, ym + .12, z + .42)], .02, "nickel")      # la caisse
B(a + .55, a + 1.10, ym - .20, ym + .20, z, z + .04, "bleu", .01); B(a + .57, a + 1.08, ym - .18, ym + .18, z + .04, z + .06, "papier"); [B(a + .62 + .28 * k, a + .80 + .28 * k, ym - .12 + j * .07, ym - .105 + j * .07, z + .06, z + .063, "encre") for k in range(2) for j in range(4)]; TR(a + 1.42, ym, [(.09, z), (.10, z + .02), (.08, z + .06), (.0, z + .09)], "or", 18); TR(a + .30, ym, [(.13, z), (.15, z + .04), (.15, z + .26), (.12, z + .30)], "verre", 18); [BL(a + .30 + .07 * math.cos(q * 2.1), ym + .07 * math.sin(q * 2.1), z + .10 + .04 * (q % 4), .045, f"t{(q * 5) % 12}") for q in range(9)]      # le livre des rendez-vous, la sonnette, les bonbons
# ─── LA BANQUETTE, LES GAZETTES, LES PLANTES, LA PATÈRE, LE COUSSIN DE POMPON ─
groupe("banquette"); c = PL["BANQUETTE"]; a, b, y0, y1 = c["x"], c["x"] + c["w"], c["y"], c["y"] + c["h"]; B(a + .08, b - .08, y0 + .1, y1 - .05, 0, .16, "noyer_f"); n = 3
for i in range(n): u = a + .06 + (b - a - .12) * i / n; w = (b - a - .12) / n; B(u, u + w - .02, y0 + .02, y1 - .20, .16, .52, "velours", .08); [B(u + w * k / 5, u + w * (k + 1) / 5 - .015, y1 - .30, y1 - .06, .46, 1.06 + .06 * math.sin(math.pi * (i * 5 + k + .5) / 15) * 3, "velours", .05) for k in range(5)]      # le dossier à canaux, plus haut au milieu, comme un coquillage
[B(u - .06, u + .06, y0 + .06, y1 - .06, .1, .72, "noyer", .03) for u in (a + .04, b - .04)]; TB([(a, y0 + .04, .17), (b, y0 + .04, .17)], .02, "or")
groupe("gazettes"); c = PL["GAZETTES"]; TR(c["x"], c["y"], [(.26, 0), (.28, .03), (.06, .06), (.05, .50), (.10, .54)], "laiton", 24); TR(c["x"], c["y"], [(.0, .54), (.44, .54), (.46, .57), (.44, .60), (0, .60)], "marbre_c", 36)
for k, (dx, dy, an) in enumerate(((-.12, -.04, .3), (.13, .05, -.5))): pose(la(c["x"] + dx, c["y"] + dy, an, .60 + .02 * k), lambda: (boite(-.19, .19, -.25, .25, 0, .02, "papier"), boite(-.16, .16, .14, .20, .02, .023, "encre"), [boite(-.16, -.01, -.20 + .05 * j, -.185 + .05 * j, .02, .023, "encre") for j in range(6)], [boite(.02, .16, -.20 + .05 * j, -.185 + .05 * j, .02, .023, "encre") for j in range(3)], boite(.02, .16, -.03, .11, .02, .023, "marbre_g")))
def palme(g):
    tour([(.26, 0), (.32, .05), (.30, .10), (.38, .56), (.42, .60), (.40, .66), (.34, .66)], "terre", n=24); tour([(.385, .40), (.40, .42), (.40, .46), (.392, .48)], "or", n=24); cyl(0, 0, .60, .62, .35, "terreau", 20)
    for i in range(17):
        a = TAU * i / 17 + g.uniform(-.2, .2); l = g.uniform(.6, .98); h = g.uniform(.9, 1.9); bm = bmesh.new(); av = None
        for j in range(8): t_ = j / 7; w_ = .12 * math.sin(math.pi * min(1, .12 + t_ * .92)) + .006; c_ = Vector((math.cos(a) * l * t_, math.sin(a) * l * t_, .64 + h * (1.5 * t_ - t_ * t_ * 1.05))); d_ = Vector((-math.sin(a), math.cos(a), 0)) * w_; q_ = [bm.verts.new(c_ - d_), bm.verts.new(c_ - Vector((0, 0, .03))), bm.verts.new(c_ + d_)]; (bm.faces.new((av[0], av[1], q_[1], q_[0])), bm.faces.new((av[1], av[2], q_[2], q_[1]))) if av else None; av = q_
        lie(bm, "feuille", lisse=True)
for i, q in enumerate(PL["PLANTES"]): groupe(f"plante{i}"); pose(la(q["x"], q["y"]), lambda: palme(random.Random(5 + i)))
groupe("patere"); q = PL["PATERE"]; TR(q["x"], q["y"], [(.24, 0), (.25, .04), (.06, .10), (.035, .2), (.035, 1.95), (.06, 2.0), (0, 2.08)], "laiton", 20); [TB([(q["x"], q["y"], 1.78), (q["x"] + .22 * math.cos(a), q["y"] + .22 * math.sin(a), 1.74), (q["x"] + .26 * math.cos(a), q["y"] + .26 * math.sin(a), 1.90)], .022, "or") for a in (.4, 1.97, 3.54, 5.11)]; pose(la(q["x"] + .25, q["y"] + .08, 0, 1.86), lambda: (tour([(0, 0), (.24, .0), (.25, .02), (.13, .04), (.13, .16), (0, .18)], "noyer", n=22), tour([(.135, .04), (.14, .05), (.135, .08)], "or", n=22)))
groupe("coussin"); q = PL["COUSSIN"]; TR(q["x"], q["y"], [(.0, 0), (.40, .02), (.46, .10), (.42, .18), (.26, .16), (0, .14)], "velours", 28); TB([(q["x"] + .45 * math.cos(t * TAU / 32), q["y"] + .45 * math.sin(t * TAU / 32), .10) for t in range(32)], .022, "or", True)
# ─── LE FAUTEUIL : émail blanc, cuir crème, nickel ; il tourne, on le rend sous huit angles
def fauteuil():
    tour([(.42, 0), (.44, .03), (.42, .07), (.20, .13), (.13, .22), (.12, .46)], "blanc", n=32); tour([(.445, .025), (.455, .04), (.445, .055)], "nickel", n=32); boite(-.40, .40, -.36, .38, .44, .50, "nickel", .02); boite(-.38, .38, -.34, .36, .50, .66, "cuir", .07)      # −y : devant
    pose(Matrix.Translation((0, .36, .60)) @ Matrix.Rotation(-10 * DEG, 4, 'X'), lambda: (boite(-.36, .36, -.05, .10, 0, .72, "cuir", .07), boite(-.38, .38, .08, .13, .04, .68, "blanc", .04), [boite(-.24 + k * .16, -.24 + k * .16 + .15, -.07, -.02, .06, .66, "cuir", .03) for k in range(4)], boite(-.17, .17, -.02, .09, .78, .98, "cuir", .06), [tube([(s * .10, .05, .68), (s * .10, .05, .84)], .018, "nickel") for s in (-1, 1)]))
    for s in (-1, 1): boite(s * .46 - .07, s * .46 + .07, -.32, .26, .82, .91, "cuir", .035); boite(s * .46 - .06, s * .46 + .06, -.30, .24, .78, .82, "blanc", .01); tube([(s * .46, -.22, .80), (s * .46, -.10, .55), (s * .38, .0, .47)], .032, "nickel"); tube([(s * .46, .20, .80), (s * .42, .24, .5)], .032, "nickel")
    tube([(-.24, -.34, .44), (-.24, -.62, .18), (.24, -.62, .18), (.24, -.34, .44)], .028, "nickel"); boite(-.26, .26, -.74, -.56, .15, .19, "nickel", .015); tube([(.16, .08, .3), (.52, .16, .34)], .02, "nickel"); boule(.55, .17, .34, .045, "noir")
groupe("fauteuils_"); pose(la(PL["POSTES"][1]["x"], PL["POSTES"][1]["y"], math.pi), fauteuil); groupe("fauteuil"); n0 = len(G["fauteuil"]); pose(la(PL["POSTES"][0]["x"], PL["POSTES"][0]["y"], math.pi), fauteuil); FA = [(o, o.matrix_world.copy()) for o in G["fauteuil"]]
def tourne(k):                                             # k huitièmes de tour depuis « face à la glace »
    c = la(PL["POSTES"][0]["x"], PL["POSTES"][0]["y"]); [setattr(o, "matrix_world", c @ Matrix.Rotation(-k * TAU / 8, 4, 'Z') @ c.inverted() @ m) for o, m in FA]; bpy.context.view_layer.update()
# ─── LA FAÇADE : ce qu'on voit d'elle, coupée au genou ; et entière, pour le soleil
VT = [(4.0, 9.0), (15.0, 20.0)]; PO = (XM - 1.2, XM + 1.2)
groupe("muret"); zc = Z["coupe"]
for a, b in ((X0 - .3, PO[0] - .22), (PO[1] + .22, X1 + .3)): B(a, b, Y1, Y1 + .30, 0, zc, "marbre_c"); B(a, b, Y1 - .02, Y1 + .32, zc, zc + .05, "coupe"); B(a, b, Y1 + .30, Y1 + .34, 0, .10, "marbre_g")
for a, b in VT:
    B(a - .1, b + .1, Y1 + .28, Y1 + .33, .10, zc, "marbre_c", .01); B(a - .1, b + .1, Y1 + .30, Y1 + .36, zc - .05, zc + .02, "vert"); xm = (a + b) / 2; rayons(xm, Y1 + .33, .12, .09, .40, 9, .1, math.pi - .1, .03, "or", .03); [plaque([(xm + s * (.55 + k * .42), .14), (xm + s * (.63 + k * .42), .14), (xm + s * (.84 + k * .42), .46), (xm + s * (.76 + k * .42), .46)], [], H - Y1 - .33, .03, "or") for s in (-1, 1) for k in range(4)]
[B(s - .11, s + .11, Y1 - .03, Y1 + .34, 0, zc + .05, "vert") for s in (PO[0] - .11, PO[1] + .11)]; B(PO[0], PO[1], Y1 - .02, Y1 + .32, -.02, .03, "laiton")
groupe("rue"); B(X0 - .3, X1 + .3, Y1 + .30, Y1 + 1.15, -.25, -.06, "trottoir"); [B(x, x + .015, Y1 + .30, Y1 + 1.15, -.10, -.055, "coupe") for x in [X0 + i * 1.7 for i in range(12)]]; B(PO[0] - .2, PO[1] + .2, Y1 + .30, Y1 + .68, -.10, 0, "marbre_g", .02)
groupe("facade_"); zf = 4.0; B(X0 - .3, X1 + .3, Y1, Y1 + .3, MUR, 13, "creme"); B(X0 - .3, X0, Y0 - .3, Y1, MUR, 13, "creme")      # 2026-12-29 : l'étage du dessus ; sans lui le soleil passait par-dessus la façade et coupait la salle d'une ligne d'ombre
B(X0 - .3, VT[0][0], Y1, Y1 + .3, 0, MUR, "creme"); B(VT[0][1], PO[0], Y1, Y1 + .3, 0, MUR, "creme"); B(PO[1], VT[1][0], Y1, Y1 + .3, 0, MUR, "creme"); B(VT[1][1], X1 + .3, Y1, Y1 + .3, 0, MUR, "creme"); B(X0, X1, Y1, Y1 + .3, zf, MUR, "creme"); [B(X0 - .3 if s < 0 else X1, X0 if s < 0 else X1 + .3, Y0, Y1, 0, MUR, "creme") for s in (-1, 1)]
for a, b in VT: B(a, b, Y1, Y1 + .3, 0, .75, "creme"); [B(a, b, Y1 + .1, Y1 + .16, z - .03, z + .03, "or") for z in (3.35, 3.5)]; xm = (a + b) / 2; [TB([(xm + math.cos(q) * .35, Y1 + .13, 3.5 + math.sin(q) * .05), (xm + math.cos(q) * 2.6, Y1 + .13, 3.5 + math.sin(q) * .5)], .025, "or") for q in [math.pi * k / 8 for k in range(9)]]; [B(a + (b - a) * k / 3 - .03, a + (b - a) * k / 3 + .03, Y1 + .1, Y1 + .16, .75, 3.5, "or") for k in (1, 2)]
for x0_, x1_, z0_, z1_ in ((-1.2, 1.2, 0, .5), (-1.2, -.95, .5, 4), (.95, 1.2, .5, 4), (-1.2, 1.2, 3.7, 4)): B(XM + x0_, XM + x1_, Y1 + .1, Y1 + .18, z0_, z1_, "vert")
for u in (-.6, -.3, 0, .3, .6): B(XM + u - .025, XM + u + .025, Y1 + .11, Y1 + .17, .5, 2.6 - abs(u) * 1.2, "or")
TB([(XM, Y1 + .14, 2.3), (XM + .6, Y1 + .14, 2.95), (XM, Y1 + .14, 3.6), (XM - .6, Y1 + .14, 2.95)], .03, "or", True); TB([(XM, Y1 + .14, 2.6), (XM + .33, Y1 + .14, 2.95), (XM, Y1 + .14, 3.3), (XM - .33, Y1 + .14, 2.95)], .025, "or", True)      # le losange de la porte
# ─── LA LUMIÈRE ──────────────────────────────────────────────────────────────
LJ = []; bg = sc.world.node_tree.nodes["Background"]; print("LAMPES D'AVANT", [(o.name, o.data.type, o.data.energy) for o in bpy.data.objects if o.type == "LIGHT"], flush=True); [bpy.data.objects.remove(o, do_unlink=True) for o in list(bpy.data.objects) if o.type == "LIGHT"]      # 2026-12-29 : `P.scene()` apporte le soleil de la piscine ; il restait allumé la nuit
def lum(genre, x, y, z, e, c, **k): d = bpy.data.lights.new("l", genre); d.energy = e; d.color = c; [setattr(d, a, b) for a, b in k.items()]; o = bpy.data.objects.new("l", d); o.location = (x, H - y, z); S.objects.link(o); o.visible_camera = False; o.visible_glossy = genre == 'SUN'; LJ.append(o); return o
def lumiere(passe):
    nuit = passe == "nuit"; [bpy.data.objects.remove(o, do_unlink=True) for o in LJ]; LJ.clear(); [setattr(b.inputs['Emission Strength'], "default_value", v if nuit else j) for b, j, v in NUIT]; ch = (1.0, .74, .46)
    bg.inputs[0].default_value = (.16, .24, .60, 1) if nuit else (.80, .89, 1.0, 1); bg.inputs[1].default_value = .16 if nuit else .42
    [lum('POINT', x, y, z, e * (4.4 if nuit else .7), ch if nuit else (1.0, .88, .70), shadow_soft_size=.22) for x, y, z, e in LAMPES]
    lum('AREA', XM, 12, 7.5, 215 if nuit else 560, (1.0, .78, .52) if nuit else (1.0, .97, .92), shape='RECTANGLE', size=16, size_y=8)
    if nuit: lum('POINT', XM, 12.3, 4.2, 290, ch, shadow_soft_size=.6)      # le lustre, qu'on ne voit qu'en 3D
    o = lum('SUN', 0, 0, 40, .25 if nuit else 4.0, (.55, .68, 1.0) if nuit else (1.0, .90, .72), angle=math.radians(.7)); o.rotation_euler = Vector((.34, 1.0, -.86)).to_track_quat('-Z', 'Y').to_euler()
f_ = sc.render.image_settings
if hasattr(f_, "media_type"): f_.media_type = 'IMAGE'
f_.file_format = 'PNG'; f_.color_mode = 'RGBA'; sc.render.film_transparent = True; sc.cycles.max_bounces = 8; sc.render.pixel_aspect_x = math.sqrt(2.0)
FOND = ("sol", "nord", "cotes", "glaces", "consoles", "flacons", "escalier", "rideau", "etagere"); PIECES = {"fond": FOND, "muret": ("muret", "rue"), **{n: (n,) for n in ["bac0", "bac1", "casque0", "casque1", "casque2", "dome0", "dome1", "dome2", "comptoir", "banquette", "gazettes", "plante0", "plante1", "plante2", "patere", "coussin"]}, **{f"fauteuil{k}": ("fauteuil",) for k in range(8)}}
[setattr(o, "visible_glossy", False) for g in ("fauteuil", "fauteuils_") for o in G[g]]      # la glace ne garde pas l'image d'un fauteuil qui tourne : le jeu y peint son reflet
def cadre_de(gs): bpy.context.view_layer.update(); p = [o.matrix_world @ Vector(c) for g in gs for o in G[g] for c in o.bound_box]; u, v = [q.x for q in p], [q.y + q.z for q in p]; return [math.floor((min(u) - .15) * 4) / 4, math.ceil((max(u) + .15) * 4) / 4, math.floor((min(v) - .15) * 4) / 4, math.ceil((max(v) + .15) * 4) / 4]
print("OBJETS", sum(len(v) for v in G.values()), flush=True); sc.camera = cam
if QUOI in ("tout", "pieces"):
    tout = QUOI == "tout"; CA = {}
    for n, gs in PIECES.items():
        if n.startswith("fauteuil"): tourne(int(n[-1]))
        CA[n] = [6.75, 9.25, 10.75, 13.75] if n.startswith("fauteuil") else cadre_de(gs)
    tourne(0); json.dump({"H": H, "PPC": FIN, "cadres": CA}, open(os.path.join(OUT, "cadres.json"), "w"))
    for passe in PASSES:
        lumiere(passe)
        for n in ["tout"] if tout else QUI.split("+") if QUI else list(PIECES):
            vus = set(G) - {"facade_"} if tout else set(PIECES[n]); tourne(int(n[-1]) if n.startswith("fauteuil") else 0)
            for g, L in G.items(): [setattr(o, "visible_camera", g in vus) for o in L]
            P.cadre(sc, cam, cadre_de(vus) if tout else CA[n]); sc.render.filepath = os.path.join(OUT, f"tout-{passe}.png" if tout else f"{passe}-{n}.png"); bpy.ops.render.render(write_still=True); print("PIÈCE", passe, n, "OK", flush=True)
    sys.exit(0)
if QUOI == "oeil": exec(compile(open(os.path.join(ICI, "salon_yeux.py"), encoding="utf8").read(), "salon_yeux.py", "exec"))      # 2026-12-29 : la vue par ses yeux
