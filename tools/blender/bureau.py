"""
 bureau.py — LE BUREAU DU MAIRE (2026-12-28). Guillaume : l'entrevue avec le maire dans le même style que les vues en 3D.
 La pièce, ses meubles et sa lumière sont CUITS : deux planches (la salle, les meubles) où couleur et lumière sont déjà mêlées ; le jeu n'a plus qu'à les poser (`maireDecor.js`). Le maire et ce qu'il prend en main
 restent ceux de `maireBureau.js`. ⚠️ Les cotes sont CELLES DE `ROOM` (maireBureau.js) : plateau à 0,79, fauteuil à −3,05, bureau centré à −2,30 ; les bras du maire se règlent dessus.
 AVANT : ville.json et ville-sol.png (node tools/clocher-plan.mjs <dossier>) ; python3 tools/build-bureau.py <dossier> sols
 USAGE : blender -b -P tools/blender/bureau.py -- <dossier> vue|essai|cuire [taille des planches 4096] [échantillons]
   vue : ce qu'on voit par la fenêtre, et le tableau de la cheminée ; essai : deux images de la pièce ; cuire : salle-*.exr, meubles-*.exr et bureau.npz
 Repère : X = x, Y = −z du jeu (la fenêtre est à Y = 4,7, nous sommes vers Y = 0,7), Z = hauteur ; en mètres.
"""
import sys, os, json, math, random, bpy, bmesh
import numpy as np
from mathutils import Vector, Matrix
A = sys.argv[sys.argv.index("--") + 1:]; OUT, QUOI = A[0], A[1]; TAILLE = int(A[2]) if len(A) > 2 else 4096; SPP = int(A[3]) if len(A) > 3 else 256
ICI = os.path.dirname(os.path.abspath(__file__)); TAU = 2 * math.pi; DEG = math.pi / 180; random.seed(4); DESSUS, MODE = False, "jeu"; M, ID, NUIT = {}, {}, []
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.view_settings.view_transform = 'Standard'
pr = bpy.context.preferences.addons['cycles'].preferences; pr.compute_device_type = 'METAL'; pr.get_devices(); [setattr(d, "use", d.type != 'CPU') for d in pr.devices]; sc.cycles.device = 'GPU'
src = open(os.path.join(ICI, "nef.py"), encoding="utf8").read()
def morceau(a, b): i = src.index(a); return src[i:src.index(b, i)]
exec(morceau("def lin(h):", "# 2026-12-26 — LA PEINTURE :")); exec(morceau("S = sc.collection; G = {}", "# 2026-12-25 — LES STATUES viennent"))
def groupe(n): DANS[0] = n; G.setdefault(n, [])
def pose(mt, f):
    n = len(G[DANS[0]]); f(); bpy.context.view_layer.update()
    for o in G[DANS[0]][n:]: o.matrix_world = mt @ o.matrix_world
ici = lambda x, y, z=0.0, a=0.0: Matrix.Translation((x, y, z)) @ Matrix.Rotation(a, 4, 'Z')      # un meuble au mur : −y regarde la pièce

# ─── CE QU'ON VOIT PAR LA FENÊTRE ET SUR LE TABLEAU : la vraie ville
if QUOI == "vue":
    VI = json.load(open(os.path.join(OUT, "ville.json"))); HV = VI["h"]; groupe("ville"); mat("noyer_f", "#6b431f", .6); exec(compile(open(os.path.join(ICI, "hdv_ville.py"), encoding="utf8").read(), "hdv_ville.py", "exec"))
    class _K: pass
    _r = random.Random; _f = lambda x, y: (x, HV - y)
    VI2 = {**VI, "arbres": []}; _miniature(VI2, _f, 0, 1.0); g = random.Random(8); BM = [bmesh.new() for _ in range(4)]
    for x, y, *_ in VI["arbres"]:
        i = g.choice((0, 0, 1, 1, 2, 3)); s = g.uniform(1.2, 1.9); a, b = x, HV - y
        if i == 3: [bmesh.ops.create_cone(BM[3], segments=9, radius1=s * (1 - .26 * j), radius2=.05, depth=s * 1.7, cap_ends=True, matrix=Matrix.Translation((a, b, s * (1.1 + .85 * j)))) for j in range(3)]
        else: [bmesh.ops.create_icosphere(BM[i], subdivisions=2, radius=s * q, matrix=Matrix.Translation((a + dx * s, b + dy * s, s * (1.7 + dz)))) for q, dx, dy, dz in ((1, 0, 0, 0), (.72, .6, .1, -.35), (.7, -.55, -.2, -.3), (.62, .05, .3, .6))]
    [lie(b, f"arb{i}", lisse=i != 3) for i, b in enumerate(BM)]
    mat("plan", "#8fae6a", .8, im="ville-sol.png"); bm = bmesh.new(); uv = bm.loops.layers.uv.new("uv"); f = bm.faces.new([bm.verts.new(p) for p in ((0, 0, 0), (VI["w"], 0, 0), (VI["w"], HV, 0), (0, HV, 0))])
    for l, c in zip(f.loops, ((0, 0), (1, 0), (1, 1), (0, 1))): l[uv].uv = c
    lie(bm, "plan"); mat("lac", "#3f7fae", .12); mat("pre", "#7fa85a", .9); boite(-500, 800, -420, 0, -.4, -.05, "lac"); [boite(x0, x1, 0, 700, -.4, -.05, "pre") for x0, x1 in ((-500, 0), (VI["w"], 800))]
    for r, (d, h, c) in enumerate(((230, 30, "#6f9a78"), (330, 52, "#8fb0a6"), (430, 80, "#a9c3cc"))):      # trois rangs de collines sur l'autre rive, de plus en plus bleus
        mat(f"col{r}", c, 1.0, emi=(c, .35, .1)); bm = bmesh.new(); L = [(bm.verts.new((x, -d, -2)), bm.verts.new((x, -d - 30, h * (.45 + .30 * math.sin(x / 61 + r * 2) + .18 * math.sin(x / 23 + r) + .07 * math.sin(x / 9.7))))) for x in range(-600, 900, 6)]
        [bm.faces.new((a[0], b[0], b[1], a[1])) for a, b in zip(L, L[1:])]; lie(bm, f"col{r}", lisse=True)
    w = bpy.data.worlds.new("w"); sc.world = w; w.use_nodes = True; w.node_tree.nodes["Background"].inputs[0].default_value = (.62, .78, 1, 1); w.node_tree.nodes["Background"].inputs[1].default_value = .75
    s = bpy.data.lights.new("s", 'SUN'); s.energy = 3.6; s.angle = .02; s.color = (1, .90, .74); o = bpy.data.objects.new("s", s); S.objects.link(o); o.rotation_euler = (Vector((0, 0, 0)) - Vector((-70, 40, 62))).to_track_quat('-Z', 'Y').to_euler()
    sc.render.film_transparent = True; sc.cycles.samples = 48; sc.cycles.use_denoising = True; sc.render.image_settings.color_mode = 'RGBA'
    h = next(b for b in VI["bat"] if b["kind"] == "hall"); hx, hy = h["x"] + h["w"] / 2, HV - (h["y"] + h["h"]); EG = VI["eglise"]
    for n, p, t, f, sh, rx, ry in (("vue", (hx, hy - .6, 8.6), (hx, hy - 40, 8.6), 28, .062, 2048, 1411), ("tableau", (EG["x"] - 34, 30, 15), (EG["x"] + 9, HV - EG["y"] - 8, 13), 34, 0, 1280, 820)):
        c = bpy.data.cameras.new(n); c.lens = f; c.shift_y = sh; c.clip_end = 3000; o = bpy.data.objects.new(n, c); S.objects.link(o); o.location = p; o.rotation_euler = (Vector(t) - Vector(p)).to_track_quat('-Z', 'Y').to_euler(); sc.camera = o; sc.render.resolution_x, sc.render.resolution_y = rx, ry; sc.render.filepath = os.path.join(OUT, n + ".png"); bpy.ops.render.render(write_still=True); print("VUE", n, "OK", flush=True)
    sys.exit(0)

# ─── LES MATIÈRES : celles de l'hôtel de ville. Le poli (`POLI`) voyage à part : c'est le jeu qui fait glisser le reflet.
mat("noyer", "#6b4427", .42, c2="#4b2c13", ech=6, genre="bois"); mat("noyer_f", "#45291650"[:7], .45, c2="#301b0c", ech=6, genre="bois"); mat("marbre", "#f3ebdc", .3, c2="#dccfb6", ech=4); mat("marbre_v", "#3f6a58", .3, c2="#27473a", ech=7); mat("vert", "#5f8a76", .8, c2="#507c69", ech=4, genre="peint"); mat("creme", "#f6efdd", .7); mat("blanc", "#fbf7ee", .8)
mat("or", "#dba53f", .4, emi=("#c98a22", .06, .06)); mat("laiton", "#c8963c", .4, emi=("#a87420", .04, .04)); mat("noir", "#1d1b1d", .6); mat("bleu", "#2b4a86", .9, c2="#213b6e", ech=9); mat("rouge", "#8f2630", .9, c2="#7a1e28", ech=9); mat("cuir", "#7a2e2a", .5, c2="#5f211f", ech=7); mat("cuir_v", "#2f6147", .5, c2="#275239", ech=9); mat("papier", "#f3ead2", .8); mat("feuille", "#4f8440", .7, c2="#33622e", ech=9); mat("terre", "#b06a42", .8)
mat("globe", "#fff1d2", .3, emi=("#ffdf9e", .95, 1)); mat("abat", "#2f7a52", .3, emi=("#3f9a64", .16, 1)); mat("braise", "#ff8a3a", .5, emi=("#ff8a35", .95, 1)); mat("suie", "#241c19", 1); mat("vitre", "#cfe2ea", .1); mat("parquet", "#a9743f", .4, im="b-parquet.png"); mat("tapis", "#27437a", .9, im="b-tapis.png"); mat("toile", "#7b8a6a", .7, im="tableau.png"); mat("mappe", "#4f8fb0", .4, im="b-mappe.png"); mat("sousmain", "#2f6147", .5, im="b-cuir.png"); mat("cadran", "#f6efdd", .6, im="b-cadran.png")
LIVRES = [("#7a2f2c", "li0"), ("#2f4f7a", "li1"), ("#2f6147", "li2"), ("#8a6a34", "li3"), ("#4a3350", "li4"), ("#b99a62", "li5"), ("#5a3a24", "li6"), ("#c9bd9c", "li7")]; [mat(n, c, .6) for c, n in LIVRES]; [mat(n, c, .85) for n, c in (("d_v", "#3f8a55"), ("d_b", "#f6f2e6"), ("d_n", "#2f5aa8"), ("doss0", "#d9bd84"), ("doss1", "#c7a86c"), ("doss2", "#e4cf9f"), ("cafe", "#4a2a17"))]
def fil(nom, c, c2):      # un bois couché : le fil dans la longueur du meuble
    m = mat(nom, c, .35); N, L = m.node_tree.nodes, m.node_tree.links; b = N['Principled BSDF']; g = N.new('ShaderNodeNewGeometry'); v = N.new('ShaderNodeVectorMath'); v.operation = 'MULTIPLY'; v.inputs[1].default_value = (1.3, 26, 26); L.new(g.outputs['Position'], v.inputs[0]); n = N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = 1.2; n.inputs['Detail'].default_value = 8; n.inputs['Distortion'].default_value = 1.1; L.new(v.outputs[0], n.inputs['Vector']); r = N.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position = .32; r.color_ramp.elements[1].position = .66; r.color_ramp.elements[0].color = lin(c2); r.color_ramp.elements[1].color = lin(c); L.new(n.outputs[0], r.inputs[0]); L.new(r.outputs[0], b.inputs['Base Color'])
fil("acajou", "#8a4a26", "#55270f")
POLI = dict(or_=.9, laiton=1.0, noyer=.30, noyer_f=.22, acajou=.55, marbre=.40, marbre_v=.55, cuir=.38, cuir_v=.20, sousmain=.18, parquet=.42, noir=.5, vitre=1.0, mappe=.55, abat=.8, cadran=.3, terre=.12, feuille=.18); POLI["or"] = POLI.pop("or_")
X0, X1, Y0, Y1, HT, WA = -3.6, 3.6, -2.9, 4.7, 3.9, 1.06

# ─── LES MURS ────────────────────────────────────────────────────────────────
def rect(x0, x1, y0, y1, z, m, retourne=False):
    bm = bmesh.new(); uv = bm.loops.layers.uv.new("uv"); q = [(x0, y0, z), (x1, y0, z), (x1, y1, z), (x0, y1, z)]; f = bm.faces.new([bm.verts.new(p) for p in (q[::-1] if retourne else q)])
    for l, c in zip(f.loops, ((0, 0), (1, 0), (1, 1), (0, 1))): l[uv].uv = c
    return lie(bm, m)
def moule(prof, l, m):      # une moulure droite de longueur l, le long de x ; prof : (avancée vers −y, hauteur)
    bm = bmesh.new(); a, b = ([bm.verts.new((s * l / 2, -d, z)) for d, z in prof] for s in (-1, 1)); [bm.faces.new((a[i], b[i], b[i + 1], a[i + 1])) for i in range(len(prof) - 1)]; return lie(bm, m, lisse=False)
def cadre(x0, x1, z0, z1, y, r, m): tube([(x0, y, z0), (x1, y, z0), (x1, y, z1), (x0, y, z1)], r, m, True)
def panneaux(l, trous=()):      # le lambris de noyer, la cimaise, la tenture verte encadrée, la corniche ; `trous` : (x0, x1, haut) laissés nus
    libres = []; x = -l / 2
    for a, b, h in sorted(trous) + [(l / 2, l / 2, 0)]:
        if a - x > .12: libres.append((x, a, 0))
        if b > a: libres.append((a, b, h))
        x = max(x, b)
    for a, b, h in libres:
        n = max(1, round((b - a) / .95)); p = (b - a) / n
        if not h:
            boite(a, b, -.05, 0, 0, WA, "noyer"); boite(a, b, -.09, 0, 0, .15, "noyer_f", .008); m_ = ici((a + b) / 2, 0); pose(m_, lambda: moule([(0, WA - .07), (.07, WA - .05), (.10, WA - .01), (.10, WA + .02), (.06, WA + .04), (0, WA + .05)], b - a, "noyer")); boite(a, b, -.063, -.045, WA - .115, WA - .098, "or")
            for i in range(n): u, v = a + p * (i + .12), a + p * (i + .88); boite(u, v, -.075, -.05, .23, WA - .17, "noyer", .012); boite(u + .055, v - .055, -.088, -.07, .285, WA - .225, "noyer_f", .010); cadre(u + .075, v - .075, .305, WA - .245, -.090, .006, "or")
        z0 = max(WA + .05, h + .10); n = max(1, round((b - a) / 1.5)); p = (b - a) / n
        if HT - .55 - z0 > .5 and b - a > .45:
            for i in range(n): e = min(.13, .2 * p); u, v = a + p * i + e, a + p * (i + 1) - e; cadre(u, v, z0 + .12, HT - .55, -.012, .020, "creme"); cadre(u + .055, v - .055, z0 + .175, HT - .605, -.008, .008, "or")
    moule([(0, HT - .40), (.03, HT - .39), (.04, HT - .31), (.09, HT - .27), (.09, HT - .23), (.15, HT - .17), (.22, HT - .09), (.24, HT - .03), (.24, HT)], l, "creme"); boite(-l / 2, l / 2, -.055, -.035, HT - .345, HT - .325, "or"); [boite(-l / 2 + .11 * i + .02, -l / 2 + .11 * i + .075, -.125, -.08, HT - .262, HT - .205, "blanc") for i in range(int(l / .11))]
groupe("salle"); LX, LY = X1 - X0, Y1 - Y0; YM = (Y0 + Y1) / 2
rect(X0, X1, Y0, Y1, 0, "parquet"); rect(-2.5, 2.5, -.65, 3.75, .012, "tapis"); boite(-2.5, 2.5, -.65, 3.75, .001, .011, "bleu"); [boite(-2.48 + i * .05, -2.46 + i * .05, y0, y1, .001, .007, "creme") for i in range(100) for y0, y1 in ((-.73, -.65), (3.75, 3.83))]
FL, FZ, FI, FA = 2.36, .80, 2.52, 3.32      # la fenêtre : largeur, appui, naissance de l'arc, sommet
arc_ = lambda l, z0, zi, za, n=20: [(-l / 2, z0), (l / 2, z0)] + [(l / 2 * math.cos(math.pi * i / n), zi + (za - zi) * math.sin(math.pi * i / n)) for i in range(n + 1)]
def mur_fenetre():
    plaque([(-LX / 2, 0), (LX / 2, 0), (LX / 2, HT), (-LX / 2, HT)], [arc_(FL, FZ, FI, FA)], .15, .30, "vert"); panneaux(LX, [(-FL / 2 - .62, FL / 2 + .62, HT)])
    boite(-FL / 2 - .62, FL / 2 + .62, -.05, 0, 0, FZ - .06, "noyer"); [(boite(x - .52, x + .52, -.075, -.05, .20, FZ - .20, "noyer", .012), boite(x - .46, x + .46, -.088, -.07, .26, FZ - .26, "noyer_f", .01), cadre(x - .44, x + .44, .28, FZ - .28, -.090, .006, "or")) for x in (-1.14, 0, 1.14)]; boite(-FL / 2 - .62, FL / 2 + .62, -.09, 0, 0, .15, "noyer_f", .008); boite(-FL / 2 - .20, FL / 2 + .20, -.20, .28, FZ - .06, FZ, "marbre", .012)
    ar = arc_(FL, FZ, FI, FA); tube([(x, -.012, z) for x, z in ar[1:] + [ar[0]]], .055, "creme"); tube([(x * 1.055, -.02, FZ + (z - FZ) * 1.028) for x, z in ar[1:] + [ar[0]]], .016, "or"); bm = bmesh.new(); L = [[bm.verts.new((x, y, z)) for y in (0, .30)] for x, z in ar[1:] + [ar[0]]]; [bm.faces.new((a[0], a[1], b[1], b[0])) for a, b in zip(L, L[1:])]; lie(bm, "creme")
    y0, y1 = .16, .22; tube([(x * .985, .19, FZ + (z - FZ) * .992) for x, z in ar[1:] + [ar[0]]], .038, "blanc"); boite(-.045, .045, y0 - .02, y1 + .02, FZ, FI, "blanc", .01); boite(-FL / 2, FL / 2, y0 - .02, y1 + .02, FI - .045, FI + .045, "blanc", .01); boite(-FL / 2, FL / 2, y0, y1, FZ, FZ + .09, "blanc", .01)
    [boite(s * FL / 4 - .016, s * FL / 4 + .016, y0, y1, FZ, FI, "blanc") for s in (-1, 1)]; [boite(-FL / 2, FL / 2, y0, y1, z - .016, z + .016, "blanc") for z in (FZ + .62, FZ + 1.18)]; [tube([(0, .19, FI), (FL / 2 * math.cos(a), .19, FI + (FA - FI) * math.sin(a))], .018, "blanc") for a in (math.pi * .2, math.pi * .4, math.pi * .6, math.pi * .8)]; tube([(.42 * math.cos(math.pi * i / 14), .19, FI + .30 * math.sin(math.pi * i / 14)) for i in range(15)], .018, "blanc"); boite(-.012, .012, y0 - .06, y0 - .02, 1.42, 1.62, "laiton", .004)
    fleuron(Matrix.Translation((0, -.06, FA + .10)), .13, "or", 6)
pose(ici(0, Y1), mur_fenetre)
def mur_plein(l, trous=()): boite(-l / 2, l / 2, 0, .12, 0, HT, "vert"); panneaux(l, trous)
CY_ = 1.75      # la cheminée, au milieu du mur de gauche
pose(ici(X0, YM, 0, math.pi / 2), lambda: mur_plein(LY, [(CY_ - YM - .98, CY_ - YM + .98, 1.20)])); pose(ici(X1, YM, 0, -math.pi / 2), lambda: mur_plein(LY, [(YM - 2.10 - 1.50, YM - 2.10 + 1.50, 2.80)])); PX = 1.55
def mur_porte():
    boite(-LX / 2, LX / 2, 0, .12, 0, HT, "vert"); panneaux(LX, [(-PX - .80, -PX + .80, 2.92)]); boite(-PX - .53, -PX + .53, -.004, .0, 0, 2.32, "suie")
    for s in (-1, 1): boite(-PX + s * .66 - .13, -PX + s * .66 + .13, -.10, 0, 0, 2.36, "creme", .012); boite(-PX + s * .66 - .07, -PX + s * .66 + .07, -.12, -.09, .30, 2.24, "blanc", .01); boite(-PX + s * .66 - .15, -PX + s * .66 + .15, -.13, 0, 0, .22, "creme", .012)
    boite(-PX - .82, -PX + .82, -.13, 0, 2.36, 2.56, "creme", .012); boite(-PX - .74, -PX + .74, -.142, -.12, 2.45, 2.47, "or"); boite(-PX - .90, -PX + .90, -.20, 0, 2.56, 2.64, "creme", .015); bm = bmesh.new(); v = [bm.verts.new((-PX + x, y, 2.64 + z)) for y in (-.18, 0) for x, z in ((-.88, 0), (.88, 0), (0, .34))]; [bm.faces.new([v[i] for i in t]) for t in ((0, 1, 2), (0, 3, 4, 1), (1, 4, 5, 2), (2, 5, 3, 0))]; lie(bm, "creme"); boule(-PX, -.19, 2.75, .06, "or", (1, .4, 1))
pose(ici(0, Y0, 0, math.pi), mur_porte)
# Le plafond : des caissons, une rosace dorée dans chacun
rect(X0, X1, Y0, Y1, HT, "blanc", True); NX, NY = 5, 5
for i in range(1, NX): x = X0 + LX * i / NX; boite(x - .09, x + .09, Y0, Y1, HT - .13, HT, "creme", .02); boite(x - .05, x + .05, Y0, Y1, HT - .155, HT - .12, "creme", .01)
for j in range(1, NY): y = Y0 + LY * j / NY; boite(X0, X1, y - .09, y + .09, HT - .128, HT, "creme", .02); boite(X0, X1, y - .05, y + .05, HT - .153, HT - .12, "creme", .01)
for i in range(NX):
    for j in range(NY):
        x, y = X0 + LX * (i + .5) / NX, Y0 + LY * (j + .5) / NY; tube([(x + a * (LX / NX / 2 - .17), y + b * (LY / NY / 2 - .17), HT - .008) for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1))], .012, "or", True)
        if (i, j) != (2, 2): fleuron(Matrix.Translation((x, y, HT - .01)) @ Matrix.Rotation(-math.pi / 2, 4, 'X') @ Matrix.Rotation(math.pi, 4, 'Z'), .15, "or", 6)
def pilastre():
    boite(-.19, .19, -.15, 0, 0, .28, "marbre", .012); boite(-.15, .15, -.11, 0, .28, HT - .72, "creme", .01); [boite(x - .02, x + .02, -.125, -.10, .42, HT - .86, "blanc", .008) for x in (-.09, -.03, .03, .09)]; boite(-.17, .17, -.13, 0, HT - .74, HT - .70, "or", .008); boite(-.20, .20, -.17, 0, HT - .47, HT - .40, "or", .01); [fleuron(Matrix.Translation((x, -.12, HT - .60)), .10, "or", 5) for x in (-.09, .09)]
for s in (-1, 1): pose(ici(s * 2.20, Y1), pilastre)
# Les rideaux : du velours bleu qui tombe en plis, retenu par une embrasse d'or
def rideau(s):
    bm = bmesh.new(); nu, nz = 90, 34; R_ = []; zt = 3.52
    for j in range(nz + 1):
        z = .03 + (zt - .03) * j / nz; e = math.exp(-((z - 1.42) / .50) ** 2) if z > 1.42 else math.exp(-((z - 1.42) / 1.5) ** 2); xi = 1.02 + .42 * e - .10 * (z > 2.6) * (z - 2.6); xo = 1.86 - .05 * e; amp = .055 * (1 - .45 * e) * (1 if z < zt - .1 else .7)
        R_.append([bm.verts.new((s * (xi + (xo - xi) * i / nu), -.20 - amp * math.sin(TAU * 8.5 * i / nu + .5 * math.sin(z * 2.1 + i * .1)) - .02 * math.sin(i * .9), z)) for i in range(nu + 1)])
    [bm.faces.new((a[i], a[i + 1], b[i + 1], b[i]) if s > 0 else (a[i + 1], a[i], b[i], b[i + 1])) for a, b in zip(R_, R_[1:]) for i in range(nu)]; bord = [tuple(r[0].co) for r in R_]; lie(bm, "bleu", lisse=True); tube([(x - s * .008, y, z) for x, y, z in bord], .016, "or")
    tube([(s * 1.42, -.29, 1.46), (s * 1.55, -.31, 1.40), (s * 1.72, -.28, 1.44), (s * 1.90, -.12, 1.58)], .026, "or", res=3); tour([(.0, 1.44), (.035, 1.42), (.045, 1.37), (.03, 1.34), (.05, 1.20), (.055, 1.14)], "or", s * 1.60, -.335, 12)
def cantonniere():
    tube([(-2.02, -.24, 3.52), (2.02, -.24, 3.52)], .032, "or", res=4); [boule(s * 2.08, -.24, 3.52, .075, "or") for s in (-1, 1)]; [tube([(x, 0, 3.52), (x, -.24, 3.52)], .018, "or") for x in (-1.95, 0, 1.95)]
    for k in range(3):                                     # trois festons drapés
        c, l = -1.22 + 1.22 * k, .66; bm = bmesh.new(); L = []
        for j in range(15):
            v = j / 14; L.append([bm.verts.new((c + l * u, -.27 - .055 * math.sin(math.pi * v) * (1 - u * u) - .020 * math.sin(v * TAU * 3.5) * (1 - u ** 4), 3.52 - (.02 + .36 * v) * (1 - u * u) - .10 * v * (1 - abs(u)) - .02 * v)) for u in [i / 16 - 1 for i in range(33)]])
        [bm.faces.new((a[i], b[i], b[i + 1], a[i + 1])) for a, b in zip(L, L[1:]) for i in range(32)]; q = [tuple(x.co) for x in L[-1]]; lie(bm, "bleu", lisse=True); tube(q, .016, "or")
pose(ici(0, Y1), lambda: (rideau(-1), rideau(1), cantonniere()))
def lustre():
    tube([(0, 0, HT), (0, 0, 3.05)], .014, "laiton"); tour([(.10, HT - .02), (.12, HT - .05), (.04, HT - .09)][::-1], "laiton", n=18); tour([(.02, 2.92), (.07, 2.96), (.09, 3.02), (.05, 3.08), (.035, 3.20), (.05, 3.24), (.02, 3.28)], "laiton", n=18); boule(0, 0, 2.90, .035, "laiton")
    for i in range(8):
        a = TAU * i / 8; c, q = math.cos(a), math.sin(a); tube([(c * .04, q * .04, 3.03), (c * .20, q * .20, 2.95), (c * .38, q * .38, 2.96), (c * .47, q * .47, 3.04), (c * .47, q * .47, 3.09)], .011, "laiton"); tour([(.018, 3.08), (.05, 3.10), (.045, 3.115)], "laiton", c * .47, q * .47, 12); boule(c * .47, q * .47, 3.17, .062, "globe")
    tube([(.47 * math.cos(TAU * i / 40), .47 * math.sin(TAU * i / 40), 3.04) for i in range(40)], .008, "laiton", True)
pose(ici(0, 1.5), lustre)

# ─── LES MEUBLES ─────────────────────────────────────────────────────────────
groupe("meubles"); TOP = .79
def cheminee():
    [(boite(s * .72 - .13, s * .72 + .13, -.30, 0, 0, 1.02, "marbre", .012), boite(s * .72 - .08, s * .72 + .08, -.325, -.29, .22, .90, "marbre_v", .01), boite(s * .72 - .16, s * .72 + .16, -.34, 0, 0, .14, "marbre", .012)) for s in (-1, 1)]; boite(-.85, .85, -.30, 0, .86, 1.04, "marbre", .012); boite(-.95, .95, -.40, 0, 1.04, 1.11, "marbre", .016); boite(-.42, .42, -.315, -.29, .905, .995, "marbre_v", .008); fleuron(Matrix.Translation((0, -.32, .95)), .06, "or", 6)
    boite(-.59, .59, -.02, -.0, 0, .86, "suie"); [boite(s * .575 - .015, s * .575 + .015, -.28, 0, 0, .86, "suie") for s in (-1, 1)]; boite(-.59, .59, -.28, 0, .84, .86, "suie"); boite(-1.0, 1.0, -.72, 0, .0, .035, "marbre_v", .008); tube([(-.62, -.66, .16), (.62, -.66, .16)], .016, "laiton"); [tube([(x, -.66, .03), (x, -.66, .16)], .012, "laiton") for x in (-.62, -.2, .2, .62)]; [boule(s * .62, -.66, .19, .035, "laiton") for s in (-1, 1)]
    for x, z, a in ((-.02, .11, .1), (.05, .19, -.25), (-.08, .26, .3)): tube([(x - .27 * math.cos(a), -.15, z - .27 * math.sin(a) * .3), (x + .27 * math.cos(a), -.17, z + .27 * math.sin(a) * .3)], .042, "noyer_f", res=3)
    for i in range(9): boule(-.26 + .065 * i, -.16 - .02 * (i % 2), .075, .038, "braise", n=6)
    bm = bmesh.new()
    for i in range(7): x = -.20 + .066 * i; h = .16 + .15 * random.random(); bmesh.ops.create_cone(bm, segments=7, radius1=.042, radius2=.002, depth=h, matrix=Matrix.Translation((x, -.15, .20 + h / 2)))
    lie(bm, "braise", lisse=True)
    tour([(.13, 1.11), (.13, 1.14), (.05, 1.17), (.05, 1.21), (.12, 1.24)], "or", 0, -.20, 16); boite(-.14, .14, -.27, -.13, 1.22, 1.46, "marbre_v", .02); boule(0, -.20, 1.47, .06, "or"); pose(Matrix.Translation((0, -.272, 1.345)), lambda: carreau(-.085, .085, -.085, .085, 0, "cadran")); tube([(.09 * math.cos(TAU * i / 28), -.274, 1.345 + .09 * math.sin(TAU * i / 28)) for i in range(28)], .010, "or", True)
    [(tour([(.06, 1.11), (.06, 1.125), (.015, 1.16), (.02, 1.26), (.012, 1.36), (.04, 1.39)], "laiton", s * .52, -.20, 14), cyl(s * .52, -.20, 1.39, 1.54, .017, "papier", 10)) for s in (-1, 1)]
    # le tableau : la vallée, dans son cadre d'or
    boite(-.82, .82, -.05, 0, 1.70, 2.83, "or", .02); boite(-.75, .75, -.075, -.03, 1.77, 2.76, "or", .015); boite(-.70, .70, -.08, -.06, 1.82, 2.71, "noyer_f", .006); pose(Matrix.Translation((0, -.083, 2.265)), lambda: carreau(-.67, .67, -.43, .43, 0, "toile")); [fleuron(Matrix.Translation((sx * .76, -.07, 2.265 + sz * .51)), .10, "or", 5) for sx in (-1, 1) for sz in (-1, 1)]
pose(ici(X0, CY_, 0, math.pi / 2), cheminee)
def bibliotheque():
    l, h = 2.90, 2.66; boite(-l / 2, l / 2, -.03, 0, 0, h, "noyer_f"); boite(-l / 2 - .03, l / 2 + .03, -.50, 0, 0, .12, "noyer_f", .01); boite(-l / 2, l / 2, -.48, 0, .12, .82, "noyer"); boite(-l / 2 - .02, l / 2 + .02, -.51, 0, .82, .87, "noyer", .012); [boite(x - .03, x + .03, -.40, 0, .87, h - .14, "noyer", .008) for x in (-l / 2 + .03, -l / 6, l / 6, l / 2 - .03)]; boite(-l / 2, l / 2, -.40, 0, h - .14, h, "noyer"); pose(ici(0, 0), lambda: moule([(.40, h - .10), (.43, h - .06), (.48, h), (.52, h + .06), (.52, h + .10), (0, h + .10)], l + .08, "noyer")); boite(-l / 2, l / 2, -.412, -.395, h - .125, h - .11, "or")
    for i in range(3):
        c = -l / 3 + i * l / 3; p = l / 3 / 2
        for s in (-1, 1): u0, u1 = sorted((c + s * .02, c + s * (p - .05))); boite(u0, u1, -.505, -.48, .18, .77, "noyer", .01); boite(u0 + .06, u1 - .06, -.518, -.50, .24, .71, "noyer_f", .01); boule(c + s * .045, -.525, .50, .016, "laiton", n=6)
        for k in range(4):
            z = .87 + k * .412; k and boite(c - p + .03, c + p - .03, -.37, 0, z - .024, z, "noyer", .004); x = c - p + .045; fin = c + p - .045
            while x < fin - .03:
                if random.random() < .055 and x < fin - .30: [boite(x + .01 * j, x + .25 - .01 * j, -.31 + .01 * j, -.06, z + .045 * j, z + .045 * j + .042, random.choice(LIVRES)[1], .003) for j in range(random.randint(2, 4))]; x += .28; continue
                if random.random() < .03: x += .07; continue
                e = random.uniform(.022, .050); h_ = random.uniform(.215, .335); d = random.uniform(.0, .03); m = random.choice(LIVRES)[1]; e = min(e, fin - x); boite(x, x + e - .002, -.335 + d, -.06, z, z + h_, m); random.random() < .6 and [boite(x - .0006, x + e - .0014, -.3375 + d, -.33 + d, z + h_ * q, z + h_ * q + .008, "or") for q in (.14, .80)]; x += e
    tour([(.10, h + .10), (.11, h + .12), (.05, h + .16), (.12, h + .30), (.13, h + .38), (.08, h + .46), (.09, h + .50)], "marbre", -.98, -.24, 18); tour([(.10, h + .10), (.11, h + .12), (.05, h + .16), (.12, h + .30), (.13, h + .38), (.08, h + .46), (.09, h + .50)], "marbre", .98, -.24, 18)
    # les armes de la ville : l'écu vert, la lyre d'or
    bm = bmesh.new(); E_ = [(-.24, .52), (.24, .52), (.24, .24), (.17, .08), (0, -.04), (-.17, .08), (-.24, .24)]; a = [bm.verts.new((x, -.18, h + .16 + z)) for x, z in E_]; b = [bm.verts.new((x, -.10, h + .16 + z)) for x, z in E_]; bm.faces.new(a[::-1]); bm.faces.new(b); [bm.faces.new((a[i], a[(i + 1) % 7], b[(i + 1) % 7], b[i])) for i in range(7)]; bmesh.ops.recalc_face_normals(bm, faces=bm.faces); lie(bm, "vert"); tube([(x, -.185, h + .16 + z) for x, z in E_], .016, "or", True); lyre(0, -.20, h + .20, .26)
def lyre(x, y, z, t, m="or", r=.011):
    for s in (-1, 1): tube([(x + s * .10 * t, y, z + .12 * t), (x + s * .36 * t, y, z + .28 * t), (x + s * .40 * t, y, z + .55 * t), (x + s * .24 * t, y, z + .82 * t), (x + s * .34 * t, y, z + 1.08 * t)], r, m, res=3)
    tube([(x - .32 * t, y, z + .86 * t), (x + .32 * t, y, z + .86 * t)], r * .8, m); tube([(x - .22 * t, y, z + .08 * t), (x + .22 * t, y, z + .08 * t)], r * 1.1, m); [tube([(x + a * t, y, z + .86 * t), (x + a * .6 * t, y, z + .14 * t)], r * .3, m) for a in (-.12, 0, .12)]
pose(ici(X1, 2.10, 0, -math.pi / 2), bibliotheque)
def console_porte(): boite(-.55, .55, -.36, 0, .78, .83, "marbre", .012); boite(-.50, .50, -.32, 0, .64, .78, "noyer", .01); [tour([(.03, 0), (.04, .04), (.025, .10), (.035, .50), (.045, .64)], "noyer", x, -.27, 12) for x in (-.45, .45)]; boite(-.47, .47, -.27, -.24, .69, .705, "or"); vase()
def vase():
    tour([(.07, .83), (.08, .85), (.12, .98), (.10, 1.08), (.05, 1.14), (.07, 1.18)], "marbre_v", 0, -.18, 20); g = random.Random(2)
    for i in range(20):
        a = g.uniform(0, TAU); r = g.uniform(.02, .19); z = 1.30 + .22 * g.random() - .5 * r; x, y = r * math.cos(a), -.18 + r * .7 * math.sin(a); tube([(0, -.18, 1.14), (x * .6, -.18 + (y + .18) * .6, 1.25), (x, y, z)], .004, "feuille", res=1); boule(x, y, z + .02, g.uniform(.026, .042), g.choice(("d_b", "rouge", "creme", "li5")), n=6)
pose(ici(X1, -1.55, 0, -math.pi / 2), console_porte); pose(ici(X1, -1.55, 0, -math.pi / 2), lambda: (boite(-.42, .42, -.04, 0, 1.52, 2.62, "or", .02), boite(-.35, .35, -.055, -.03, 1.59, 2.55, "or", .01), carreau(-.33, .33, 1.61, 2.53, -.058, "vitre")))
def buste():
    boite(-.26, .26, -.26, .26, 0, .10, "marbre_v", .012); boite(-.21, .21, -.21, .21, .10, 1.06, "noyer", .012); [boite(-.15, .15, y - .01, y + .01, .22, .94, "noyer_f", .01) for y in (-.215,)]; cadre(-.13, .13, .24, .92, -.227, .006, "or"); boite(-.25, .25, -.25, .25, 1.06, 1.13, "marbre_v", .012)
    tour([(.11, 1.13), (.12, 1.16), (.06, 1.22), (.07, 1.26)], "marbre", n=18); tour([(.07, 1.26), (.15, 1.33), (.205, 1.43), (.20, 1.50), (.13, 1.555), (.07, 1.585), (.058, 1.62), (.056, 1.68)], "marbre", n=26, ky=.62); boule(0, -.012, 1.765, .092, "marbre", (.86, 1.0, 1.18), 14); boule(0, .045, 1.80, .100, "marbre", (.98, .95, .98), 12); boule(0, .13, 1.77, .052, "marbre", n=10); tube([(-.088, -.02, 1.80), (-.062, -.075, 1.845), (0, -.098, 1.862), (.062, -.075, 1.845), (.088, -.02, 1.80)], .020, "marbre", res=3); boule(0, -.108, 1.762, .015, "marbre", (.8, 1.2, 1.7), 8); [boule(s * .034, -.088, 1.782, .013, "marbre", n=6) for s in (-1, 1)]; tube([(-.02, -.095, 1.722), (.02, -.095, 1.722)], .007, "marbre")
    for i in range(13): a = math.pi * (.12 + .76 * i / 12); fl = Matrix.Translation((.104 * math.cos(a), -.012 - .03 * math.sin(a), 1.80 + .075 * math.sin(a))); boule(*fl.translation, .020, "or", (1.0, .5, 1.3), 6)      # sa couronne de laurier
pose(ici(-2.98, 3.62, 0, .35), buste)
def plante():
    boite(-.23, .23, -.23, .23, 0, .42, "noyer", .012); [boite(-.17, .17, y - .008, y + .008, .07, .35, "noyer_f", .008) for y in (-.232,)]; [boule(a * .21, b * .21, .455, .032, "or") for a in (-1, 1) for b in (-1, 1)]; cyl(0, 0, .40, .43, .20, "terre", 16); g = random.Random(6)
    for i in range(17):
        a = TAU * i / 17 + g.uniform(-.2, .2); l, h = g.uniform(.38, .62), g.uniform(.65, 1.35); bm = bmesh.new(); av = None
        for j in range(9): t = j / 8; w = .062 * math.sin(math.pi * min(1, .10 + t * .92)) + .003; c = Vector((math.cos(a) * l * t, math.sin(a) * l * t, .42 + h * (1.55 * t - t * t * 1.05))); d = Vector((-math.sin(a), math.cos(a), 0)) * w; q = [bm.verts.new(c - d), bm.verts.new(c - Vector((0, 0, .014))), bm.verts.new(c + d)]; av and (bm.faces.new((av[0], av[1], q[1], q[0])), bm.faces.new((av[1], av[2], q[2], q[1]))); av = q
        o = lie(bm, "feuille", lisse=True); e = o.modifiers.new("s", 'SOLIDIFY'); e.thickness = .003
pose(ici(3.10, 4.08), plante); pose(ici(-3.10, -2.42, 0, .4), plante)
# ── LE BUREAU DU MAIRE : 2,30 × 1,00, plateau à 0,79 ; centré à Y = 2,30
def bureau():
    boite(-1.15, 1.15, -.50, .50, TOP - .045, TOP, "acajou", .012); boite(-1.13, 1.13, -.48, .48, TOP - .062, TOP - .045, "or"); boite(-1.11, 1.11, -.46, .46, TOP - .13, TOP - .062, "acajou", .006); [tube([(-1.08 + e, -.43 + e, TOP + .001), (1.08 - e, -.43 + e, TOP + .001), (1.08 - e, .43 - e, TOP + .001), (-1.08 + e, .43 - e, TOP + .001)], .003, "or", True) for e in (0, .025)]
    rect(-.72, .72, -.36, .36, TOP + .003, "sousmain"); boite(-.72, .72, -.36, .36, TOP - .01, TOP + .0025, "cuir_v")
    for s in (-1, 1):
        u0, u1 = sorted((s * .44, s * 1.08)); boite(u0, u1, -.43, .43, .07, TOP - .13, "acajou"); boite(u0 - .02, u1 + .02, -.45, .45, 0, .07, "noyer_f", .008); boite(u0 - .008, u1 + .008, -.438, .438, .07, .09, "or")
        for y, q in ((-.43, -1), (.43, 1)): c = (u0 + u1) / 2; [(boite(c - .25, c + .25, *sorted((y, y + q * .014)), z0, z1, "acajou", .006), cadre(c - .225, c + .225, z0 + .02, z1 - .02, y + q * .016, .004, "or"), boule(c, y + q * .030, (z0 + z1) / 2, .015, "laiton", n=8)) for z0, z1 in ((.12, .285), (.30, .465), (.48, .645))]
        boite(*sorted((s * 1.08, s * 1.094)), -.34, .34, .14, .62, "acajou", .006); [tour([(.034, .09), (.034, .12), (.024, .14), (.026, .58), (.034, .60), (.036, TOP - .13)], "or" if 0 else "acajou", s * 1.075, y, 14) for y in (-.425, .425)]; [tour([(.036, z), (.038, z + .012), (.036, z + .024)], "or", s * 1.075, y, 14) for y in (-.425, .425) for z in (.115, .595)]
    boite(-.44, .44, -.40, -.37, .10, TOP - .13, "acajou"); boite(-.38, .38, -.415, -.395, .15, TOP - .18, "acajou", .008); cadre(-.35, .35, .18, TOP - .21, -.418, .005, "or"); lyre(0, -.425, .22, .27, r=.010)
    # la plaque, l'encrier (le jeu écrit le nom et pose la plume)
    boite(.06, .54, -.415, -.305, TOP, TOP + .02, "laiton", .006); pose(Matrix.Translation((.30, -.36, TOP + .05)) @ Matrix.Rotation(-.32, 4, 'X'), lambda: boite(-.22, .22, -.025, .025, -.05, .05, "laiton", .006))
    boite(.345, .535, -.035, .075, TOP, TOP + .022, "noyer_f", .006); [(tour([(.030, TOP + .022), (.034, TOP + .03), (.034, TOP + .055), (.020, TOP + .066), (.022, TOP + .074)], m, x, .02, 14), tour([(.023, TOP + .074), (.023, TOP + .082), (.006, TOP + .092)], "laiton", x, .02, 12)) for x, m in ((.395, "noir"), (.485, "li1"))]
pose(ici(0, 2.30), bureau)
def fauteuil():      # haut dossier capitonné ; assise à 0,51, accoudoirs à 0,66 : ses mains et son dos s'y règlent
    tour([(.30, 0), (.30, .03), (.10, .06), (.05, .10), (.05, .34)], "noyer_f", n=20); boite(-.31, .31, -.29, .28, .33, .42, "noyer_f", .015); boite(-.275, .275, -.265, .24, .41, .512, "cuir", .03)
    bm = bmesh.new(); nu, nv = 36, 56; R_ = []; prof = lambda z: .215 + (z - 1.0) * .080
    larg = lambda v: .285 * (1 if v < .72 else math.sqrt(max(0, 1 - ((v - .72) / .28) ** 2)) * .62 + .38)
    for j in range(nv + 1):
        v = j / nv; z = .48 + 1.10 * v + (.0); l = larg(v); r = []
        for i in range(nu + 1):
            u = 2 * i / nu - 1; x = l * u; gx, gz = x / .095, (z - .5) / .11; a, b = gx + gz / 2, gx - gz / 2; cap = abs(math.sin(math.pi * a / 1.0)) * abs(math.sin(math.pi * b / 1.0)); bord = max(0, 1 - abs(u) ** 6) * max(0, 1 - (2 * v - 1) ** 10); r.append(bm.verts.new((x, prof(z) + .045 - (.022 + .030 * cap ** .5) * bord, z)))
        R_.append(r)
    [bm.faces.new((a[i], a[i + 1], b[i + 1], b[i])) for a, b in zip(R_, R_[1:]) for i in range(nu)]; lie(bm, "cuir", lisse=True)
    B_ = [(s * (larg(j / 30) + .022), prof(.48 + 1.12 * j / 30) + .045, .48 + 1.12 * j / 30) for s in (-1,) for j in range(31)] + [(larg(j / 30) + .022, prof(.48 + 1.12 * j / 30) + .045, .48 + 1.12 * j / 30) for j in range(30, -1, -1)]; tube(B_, .030, "acajou", res=4); tube([(x * .93, y - .030, .48 + (z - .48) * .972) for x, y, z in B_], .006, "or")
    bm = bmesh.new(); q = [bm.verts.new((x, y + .03, z)) for x, y, z in B_]; bm.faces.new(q); lie(bm, "noyer_f"); fleuron(Matrix.Translation((0, prof(1.6) + .01, 1.615)), .075, "or", 6)
    for s in (-1, 1): tube([(s * .31, .26, .72), (s * .325, .10, .69), (s * .325, -.12, .665), (s * .325, -.21, .655)], .027, "acajou", res=4); boule(s * .325, -.22, .652, .034, "acajou"); tube([(s * .325, -.17, .65), (s * .315, -.15, .52), (s * .30, -.19, .40)], .021, "acajou", res=3); boite(s * .325 - .022, s * .325 + .022, -.12, .08, .686, .704, "cuir", .008)
pose(ici(0, 3.05), fauteuil)
def mappemonde():
    [tube([(.20 * math.cos(a), .20 * math.sin(a), .02), (.11 * math.cos(a), .11 * math.sin(a), .28), (.03 * math.cos(a), .03 * math.sin(a), .50)], .018, "acajou", res=3) for a in (.3, .3 + TAU / 3, .3 + 2 * TAU / 3)]; tour([(.05, .46), (.035, .52), (.03, .66), (.05, .70)], "acajou", n=16); bm = bmesh.new(); uv = bm.loops.layers.uv.new("uv"); nu, nv = 32, 18; R_ = [[bm.verts.new((.235 * math.sin(math.pi * j / nv) * math.cos(TAU * i / nu), .235 * math.sin(math.pi * j / nv) * math.sin(TAU * i / nu), -.235 * math.cos(math.pi * j / nv))) for i in range(nu + 1)] for j in range(nv + 1)]
    for j in range(nv):
        for i in range(nu):
            f = bm.faces.new((R_[j][i], R_[j][i + 1], R_[j + 1][i + 1], R_[j + 1][i]))
            for l, (a, b) in zip(f.loops, ((i, j), (i + 1, j), (i + 1, j + 1), (i, j + 1))): l[uv].uv = (a / nu, b / nv)
    o = lie(bm, "mappe", lisse=True); o.matrix_world = Matrix.Translation((0, 0, 1.0)) @ Matrix.Rotation(.41, 4, 'Y') @ Matrix.Rotation(2.2, 4, 'Z'); tube([(.262 * math.cos(TAU * i / 40), 0, 1.0 + .262 * math.sin(TAU * i / 40)) for i in range(40)], .010, "laiton", True); tube([(.30 * math.cos(TAU * i / 40), .30 * math.sin(TAU * i / 40), .98) for i in range(40)], .016, "acajou", True); [tube([(.29 * math.cos(a), .29 * math.sin(a), .97), (.16 * math.cos(a), .16 * math.sin(a), .76), (.04 * math.cos(a), .04 * math.sin(a), .68)], .012, "acajou") for a in (.8, .8 + TAU / 4, .8 + TAU / 2, .8 + 3 * TAU / 4)]
pose(ici(-1.62, 2.62), mappemonde)
def drapeau():
    tour([(.19, 0), (.19, .03), (.12, .06), (.04, .09), (.03, .12)], "laiton", n=22); tube([(0, 0, .1), (0, 0, 2.38)], .017, "acajou", res=3); tour([(.018, 2.36), (.035, 2.39), (.0, 2.52)], "or", n=12); nz, nu = 30, 72; mats = ("d_v", "d_b", "d_n")
    for k in range(3):      # l'étoffe pend le long de la hampe : chaque bande a ses plis
        bm = bmesh.new(); R_ = []
        for j in range(nz + 1):
            v = j / nz; z = 2.30 - 1.18 * v; r = []
            for i in range(nu // 3 + 1): u = (k * nu // 3 + i) / nu; w = .10 + .26 * v ** .7; r.append(bm.verts.new((.015 + w * u + .02 * math.sin(9 * u + 2 * v), -.02 - (.02 + .055 * v) * math.sin(TAU * 3.2 * u + .6 * v) - .02 * u, z - .30 * u * (1 - .35 * v) )))
            R_.append(r)
        [bm.faces.new((a[i], b[i], b[i + 1], a[i + 1])) for a, b in zip(R_, R_[1:]) for i in range(len(R_[0]) - 1)]; o = lie(bm, mats[k], lisse=True)
        if k == 2: tube([(x.co.x, x.co.y, x.co.z) for x in []] or [(.36, -.03, .95), (.36, -.03, .90)], .001, "or")
    tube([(.02, -.03, 2.30), (.06, -.07, 2.0), (.05, -.06, 1.66)], .008, "or"); tour([(.012, 1.66), (.022, 1.63), (.026, 1.52)][::-1], "or", .05, -.06, 10)
pose(ici(1.56, 2.92, 0, .15), drapeau)
# ── CE QUI PEUT CHANGER DE PLACE OU S'EFFACER : cuit à sa place, rendu au jeu dans son propre repère (`PARTS`)
PARTS = {"porte": (1.0, -2.84, 0), "lampe": (-.82, 2.40, TOP), "tel": (-.92, 2.0, TOP), "dossiers": (.72, 2.48, TOP), "visite": (0, 0, 0)}
def porte():      # du gond (x = 0) à la poignée (x = 1,02), tournée vers la pièce
    boite(0, 1.02, -.045, .045, .02, 2.30, "noyer", .008); [(boite(.14, .88, *q, z0, z1, "noyer", .012), boite(.22, .80, *w, z0 + .08, z1 - .08, "noyer_f", .012), cadre(.25, .77, z0 + .11, z1 - .11, y_, .006, "or")) for q, w, y_ in (((.045, .058), (.056, .070), .073), ((-.058, -.045), (-.070, -.056), -.073)) for z0, z1 in ((.16, .94), (1.10, 2.16))]; [boule(.945, s * .10, 1.04, .032, "laiton") for s in (-1, 1)]; boite(.915, .975, -.056, .056, .92, 1.16, "laiton", .004)
groupe("porte"); pose(ici(1.0, -2.84), porte)
def lampe(): tour([(.11, 0), (.115, .014), (.09, .026), (.03, .045), (.016, .07), (.014, .27), (.022, .28), (.012, .30)], "laiton", n=22); tube([(.13 * math.cos(math.pi * i / 12), 0, .30 + .05 * math.sin(math.pi * i / 12)) for i in range(13)], .006, "laiton"); bm = bmesh.new(); L = [[bm.verts.new((-.17 + .34 * i / 16, .085 * math.cos(math.pi * j / 12) * (1 - .10 * abs(2 * i / 16 - 1) ** 3), .275 + .085 * math.sin(math.pi * j / 12) * (1 - .10 * abs(2 * i / 16 - 1) ** 3))) for j in range(13)] for i in range(17)]; [bm.faces.new((a[j], b[j], b[j + 1], a[j + 1])) for a, b in zip(L, L[1:]) for j in range(12)]; [bm.faces.new(q) for q in (L[0], L[-1][::-1])]; o = lie(bm, "abat", lisse=True); e = o.modifiers.new("s", 'SOLIDIFY'); e.thickness = .005; tube([(-.12, 0, .285), (.12, 0, .285)], .017, "globe", res=3); tube([(-.17 + 0, -.0855, .275), (.17, -.0855, .275)], .004, "laiton"); tube([(.07, -.03, .28), (.07, -.035, .17)], .002, "laiton"); boule(.07, -.035, .165, .007, "laiton", n=6)
groupe("lampe"); pose(ici(-.82, 2.40, TOP), lampe)
def tel(): bm = bmesh.new(); a = [bm.verts.new(p) for p in ((-.10, -.085, 0), (.10, -.085, 0), (.10, .075, 0), (-.10, .075, 0), (-.062, -.02, .085), (.062, -.02, .085), (.062, .055, .085), (-.062, .055, .085))]; [bm.faces.new([a[i] for i in t]) for t in ((0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7), (4, 5, 6, 7))]; lie(bm, "noir", bis=.012); [tube([(s * .05, .015, .08), (s * .055, .015, .115)], .008, "laiton") for s in (-1, 1)]; tube([(-.105, .015, .118), (-.09, .015, .135), (.09, .015, .135), (.105, .015, .118)], .014, "noir", res=4); [tour([(.028, .098), (.030, .108), (.018, .122)], "noir", s * .105, .015, 14) for s in (-1, 1)]; pose(Matrix.Translation((0, -.055, .046)) @ Matrix.Rotation(.93, 4, 'X'), lambda: (cyl(0, 0, 0, .008, .046, "laiton", 24), cyl(0, 0, .008, .011, .018, "papier", 16), [cyl(.032 * math.cos(b), .032 * math.sin(b), .008, .0095, .0065, "noir", 8) for b in [TAU * i / 12 for i in range(10)]]))
groupe("tel"); pose(ici(-.92, 2.0, TOP), tel)
def dossiers():
    g = random.Random(3); z = 0
    for i in range(6): e = g.uniform(.022, .034); a = g.uniform(-.07, .07); pose(ici(g.uniform(-.008, .008), g.uniform(-.008, .008), z, a), lambda: (boite(-.17, .17, -.125, .125, 0, .003, f"doss{i % 3}"), boite(-.163, .165, -.119, .119, .003, e - .003, "papier"), boite(-.17, .17, -.125, .125, e - .003, e, f"doss{i % 3}"), boite(-.172, -.166, -.125, .125, 0, e, f"doss{i % 3}"), boite(.17, .19, -.09 + .03 * i, -.04 + .03 * i, e * .4, e * .6, "rouge"))); z += e
    [tube(q, .0035, "rouge") for q in ([(0, -.130, 0), (0, -.130, z + .002), (0, .130, z + .002), (0, .130, 0)], [(-.178, 0, 0), (-.176, 0, z + .002), (.176, 0, z + .002), (.178, 0, 0)])]; [tube([(0, 0, z + .004), (s * .035, .018, z + .022), (s * .05, -.004, z + .012), (0, 0, z + .004)], .003, "rouge") for s in (-1, 1)]
groupe("dossiers"); pose(ici(.72, 2.48, TOP), dossiers)
def chaise():      # le dossier est vers nous (−y), l'assise regarde le maire
    [tour([(.014, 0), (.020, .10), (.026, .34), (.032, .42)], "creme", x, y, 12) for x in (-.21, .21) for y in (-.19, .20)]; boite(-.25, .25, -.23, .235, .40, .47, "creme", .012); cadre(-.235, .235, .417, .453, .237, .004, "or"); cadre(-.235, .235, .417, .453, -.232, .004, "or"); boite(-.225, .225, -.205, .21, .465, .525, "bleu", .022)
    [tube([(s * .19, -.20, .46), (s * .17, -.225, .60)], .018, "creme", res=3) for s in (-1, 1)]; ov = lambda k, y: [(.225 * k * math.cos(TAU * i / 36), y - .06 * (math.sin(TAU * i / 36) + 1), .835 + .255 * k * math.sin(TAU * i / 36)) for i in range(36)]; tube(ov(1, -.215), .021, "creme", True, 4); tube(ov(.90, -.197), .005, "or", True); tube(ov(.90, -.234), .005, "or", True)
    for y, e in ((-.215, .028), (-.215, -.022)):
        bm = bmesh.new(); c = bm.verts.new((0, y - .06 + e, .835)); an = [[bm.verts.new((p[0], p[1] + e * (1 - k ** 3), p[2])) for p in ov(.94 * k, y)] for k in (.35, .7, .92, 1)]; [bm.faces.new((c, an[0][i], an[0][(i + 1) % 36])) for i in range(36)]; [bm.faces.new((a[i], b[i], b[(i + 1) % 36], a[(i + 1) % 36])) for a, b in zip(an, an[1:]) for i in range(36)]; bmesh.ops.recalc_face_normals(bm, faces=bm.faces); lie(bm, "bleu", lisse=True)
groupe("visite"); pose(ici(-.56, 1.22, 0, -.10), chaise); pose(ici(.60, 1.20, 0, .12), chaise); pose(ici(-.60, 2.03, TOP), lambda: (tour([(.055, .004), (.068, .012), (.070, .014)], "blanc", n=20), tour([(.026, .010), (.036, .03), (.040, .062), (.036, .062), (.030, .05)], "blanc", n=20), cyl(0, 0, .050, .052, .034, "cafe", 16), tube([(.038, 0, .052), (.058, 0, .046), (.056, 0, .028), (.034, 0, .022)], .0045, "blanc", res=2)))
# ── LA LUMIÈRE : le jour entre par la fenêtre, derrière lui ; la pièce, claire, le renvoie
def lampe_l(t, p, e, c, vers=None, **k):
    l = bpy.data.lights.new("l", t); l.energy = e; l.color = c; [setattr(l, a, v) for a, v in k.items()]; o = bpy.data.objects.new("l", l); S.objects.link(o); o.location = p
    if vers: o.rotation_euler = (Vector(vers) - Vector(p)).to_track_quat('-Z', 'Y').to_euler()
    return o
lampe_l('SUN', (-1.9, 6.7, 4.6), 6.0, (1, .88, .68), (.1, 2.2, .8), angle=.025); lampe_l('AREA', (0, Y1 + .55, 2.1), 150, (.86, .93, 1), (0, 1, 1.0), shape='RECTANGLE', size=2.3, size_y=2.6); lampe_l('AREA', (0, .4, HT - .22), 62, (1, .93, .82), (0, .4, 0), shape='RECTANGLE', size=5.5, size_y=5.5)
[lampe_l('POINT', (.47 * math.cos(TAU * i / 4 + .4), 1.5 + .47 * math.sin(TAU * i / 4 + .4), 3.02), 5, (1, .84, .60), shadow_soft_size=.08) for i in range(4)]; lampe_l('POINT', (-.82, 2.36, TOP + .22), 2.6, (1, .80, .50), shadow_soft_size=.05); lampe_l('POINT', (X0 + .22, CY_, .34), 7, (1, .52, .20), shadow_soft_size=.10)
w = bpy.data.worlds.new("w"); sc.world = w; w.use_nodes = True; w.node_tree.nodes["Background"].inputs[0].default_value = (.80, .88, 1, 1); w.node_tree.nodes["Background"].inputs[1].default_value = .25; sc.cycles.max_bounces = 6; sc.cycles.diffuse_bounces = 5; sc.cycles.use_adaptive_sampling = False
bpy.context.view_layer.update(); print("OBJETS", len(bpy.data.objects), flush=True)
if QUOI == "essai":
    mat("dehors", "#cfe6ff", 1, emi=("#ffffff", 1, 1), im=None); t = M["dehors"].node_tree; i = t.nodes.new('ShaderNodeTexImage'); i.image = bpy.data.images.load(os.path.join(OUT, "vue-ciel.png")); t.links.new(i.outputs[0], t.nodes['Principled BSDF'].inputs['Emission Color']); t.nodes['Principled BSDF'].inputs['Base Color'].default_value = (0, 0, 0, 1); groupe("dehors"); o = carreau(-4.5, 4.5, -1.2, 5.0, 7.7, "dehors"); o.visible_shadow = False; o.visible_diffuse = False
    sc.cycles.samples = SPP; sc.cycles.use_denoising = True; sc.render.resolution_x, sc.render.resolution_y = 1100, 620
    for n, p, v, f in (("seat", (0, .70, 1.34), (0, 2.95, 1.22), 45), ("large", (1.6, -2.3, 2.0), (-.55, 3.4, 1.35), 62), ("gauche", (1.9, .2, 1.7), (-3.6, 2.6, 1.3), 58), ("droite", (-2.2, -.6, 1.7), (3.6, 2.3, 1.45), 58)):
        if len(A) > 4 and n not in A[4].split(","): continue
        c = bpy.data.cameras.new(n); c.sensor_fit = 'VERTICAL'; c.angle = f * DEG; c.clip_start = .02; o = bpy.data.objects.new(n, c); S.objects.link(o); o.location = p; o.rotation_euler = (Vector(v) - Vector(p)).to_track_quat('-Z', 'Y').to_euler(); sc.camera = o; sc.render.filepath = os.path.join(OUT, f"b-essai-{n}.png"); bpy.ops.render.render(write_still=True); print("ESSAI", n, "OK", flush=True)
    sys.exit(0)
exec(compile(open(os.path.join(ICI, "bureau_cuire.py"), encoding="utf8").read(), "bureau_cuire.py", "exec"))
