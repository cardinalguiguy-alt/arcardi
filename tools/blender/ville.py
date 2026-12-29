"""
 =============================================================================
 ville.py — VALLEY TOWN, VUE DU CLOCHER (2026-12-25)
 Ce qu'on voit par les baies de la chambre des cloches : la vraie ville, relevée dans le jeu par `node tools/clocher-plan.mjs <dossier>` (`ville.json` : bâtiments, arbres, lampadaires ;
 `ville-sol.png` : le plan illustré, posé par terre). Autour : la forêt, le lac qui continue, les collines, et la ferme, au loin vers l'ouest, d'où vient le train.
 Le ciel et la brume se peignent après (`tools/build-clocher.py`), sur la distance.
 USAGE : blender -b -P tools/blender/ville.py -- <dossier> <finesse> <échantillons> [ete,automne,hiver] [jour,nuit]     → ville-<saison>-<passe>.exr
 Le repère : X = x, Y = 168 − y, une case = 1.
 =============================================================================
"""
import sys, os, json, math, random, bpy, bmesh
from mathutils import Vector, Matrix
A = sys.argv[sys.argv.index("--") + 1:]; OUT, FIN, SPP = A[0], int(A[1]), int(A[2]); SAISONS = A[3].split(",") if len(A) > 3 else ["ete", "automne", "hiver", "gele"]; PASSES = A[4].split(",") if len(A) > 4 else ["jour", "nuit"]
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); sys.argv = sys.argv[:sys.argv.index("--") + 1] + [OUT, "jour", "16", str(SPP)]
import piscine as P
V = json.load(open(os.path.join(OUT, "ville.json"))); W, H = V["w"], V["h"]; Y = lambda y: H - y; sc, cam = P.scene(); S = sc.collection; TAU = 2 * math.pi; g = random.Random(12); EG = V["eglise"]
for m in list(bpy.data.materials): bpy.data.materials.remove(m)
lin = lambda c: tuple((v / 12.92 if v <= .04045 else ((v + .055) / 1.055) ** 2.4) for v in (q / 255 for q in c)); hx = lambda h: [int(h[i:i + 2], 16) for i in (1, 3, 5)]
MAT, NEIGE, FEUILLE = {}, [], []                      # NEIGE : ce que l'hiver blanchit ; FEUILLE : ce que l'automne dore
def mat(nom, c, rug=.9, metal=0.0, emi=None, neige=0.0, assises=0.0):
    if nom in MAT: return MAT[nom]
    m = bpy.data.materials.new(nom); m.use_nodes = True; nt = m.node_tree; b = next(n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED'); L = nt.links; c = lin(c if not isinstance(c, str) else hx(c)); b.inputs['Roughness'].default_value = rug; b.inputs['Metallic'].default_value = metal; o = nt.nodes.new('ShaderNodeObjectInfo'); q = nt.nodes.new('ShaderNodeMix'); q.data_type = 'RGBA'; q.blend_type = 'MULTIPLY'; q.inputs[0].default_value = 1; q.inputs[6].default_value = (*c, 1); r = nt.nodes.new('ShaderNodeMapRange'); r.inputs[3].default_value, r.inputs[4].default_value = .82, 1.14; L.new(o.outputs['Random'], r.inputs[0]); L.new(r.outputs[0], q.inputs[7])
    ge = nt.nodes.new('ShaderNodeNewGeometry'); s = nt.nodes.new('ShaderNodeSeparateXYZ'); L.new(ge.outputs['Normal'], s.inputs[0]); e = nt.nodes.new('ShaderNodeMapRange'); e.inputs[1].default_value, e.inputs[2].default_value = .25, .75; e.inputs[4].default_value = 0; L.new(s.outputs[2], e.inputs[0]); n = nt.nodes.new('ShaderNodeMix'); n.data_type = 'RGBA'; L.new(e.outputs[0], n.inputs[0]); L.new(q.outputs[2], n.inputs[6]); n.inputs[7].default_value = (*lin(hx("#eef3f8")), 1); L.new(n.outputs[2], b.inputs['Base Color'])
    if neige: NEIGE.append((e, neige))
    if assises:                                        # les rangs de pierre ou d'ardoise : une ligne sombre, à intervalle régulier
        po = nt.nodes.new('ShaderNodeSeparateXYZ'); L.new(ge.outputs['Position'], po.inputs[0]); d = nt.nodes.new('ShaderNodeMath'); d.operation = 'DIVIDE'; d.inputs[1].default_value = assises; L.new(po.outputs[2], d.inputs[0]); fr = nt.nodes.new('ShaderNodeMath'); fr.operation = 'FRACT'; L.new(d.outputs[0], fr.inputs[0]); lt = nt.nodes.new('ShaderNodeMath'); lt.operation = 'LESS_THAN'; lt.inputs[1].default_value = .10; L.new(fr.outputs[0], lt.inputs[0]); mr = nt.nodes.new('ShaderNodeMapRange'); mr.inputs[3].default_value, mr.inputs[4].default_value = 1.0, .70; L.new(lt.outputs[0], mr.inputs[0]); L.new(mr.outputs[0], r.inputs[3]); mr2 = nt.nodes.new('ShaderNodeMath'); mr2.operation = 'MULTIPLY'; mr2.inputs[1].default_value = 1.06; L.new(mr.outputs[0], mr2.inputs[0]); L.new(mr2.outputs[0], r.inputs[4])
    if emi: b.inputs['Emission Color'].default_value = (*lin(hx(emi[0])), 1); b.inputs['Emission Strength'].default_value = 0; m["nuit"] = emi[1]
    MAT[nom] = m; return m
def objet(bm, *ms):
    me = bpy.data.meshes.new("m"); bm.normal_update(); bm.to_mesh(me); bm.free(); [me.materials.append(m) for m in ms]; o = bpy.data.objects.new("o", me); S.objects.link(o); return o
def pave(bm, x0, x1, y0, y1, z0, z1, i=0):
    v = [bm.verts.new(p) for p in ((x0, y0, z0), (x1, y0, z0), (x1, y1, z0), (x0, y1, z0), (x0, y0, z1), (x1, y0, z1), (x1, y1, z1), (x0, y1, z1))]
    for f in ((0, 3, 2, 1), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)): q = bm.faces.new([v[k] for k in f]); q.material_index = i
def carre(bm, a, b, c, d, i): q = bm.faces.new([bm.verts.new(p) for p in (a, b, c, d)]); q.material_index = i

# ─── LE SOL ──────────────────────────────────────────────────────────────────
im = bpy.data.images.load(os.path.join(OUT, "ville-sol.png")); sol = bpy.data.materials.new("sol"); sol.use_nodes = True; nt = sol.node_tree; b = next(n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED'); L = nt.links; t = nt.nodes.new('ShaderNodeTexImage'); t.image = im; se = nt.nodes.new('ShaderNodeSeparateColor'); L.new(t.outputs[0], se.inputs[0])
def ma(op, a, b_): n = nt.nodes.new('ShaderNodeMath'); n.operation = op; [(L.new(v, n.inputs[k]) if hasattr(v, "node") else setattr(n.inputs[k], "default_value", v)) for k, v in enumerate((a, b_))]; return n.outputs[0]
eau = ma('MULTIPLY', ma('GREATER_THAN', se.outputs[2], ma('MULTIPLY', se.outputs[0], 2.6)), ma('GREATER_THAN', se.outputs[2], ma('MULTIPLY', se.outputs[1], 1.25))); vert = ma('GREATER_THAN', se.outputs[1], ma('MULTIPLY', se.outputs[0], 1.18)); ne_ = ma('MULTIPLY', ma('ADD', ma('MULTIPLY', vert, .30), .62), 0.0); NS = ne_.node; mx = nt.nodes.new('ShaderNodeMix'); mx.data_type = 'RGBA'; L.new(ma('MULTIPLY', ne_, ma('SUBTRACT', 1.0, eau)), mx.inputs[0]); mu = nt.nodes.new('ShaderNodeMix'); mu.data_type = 'RGBA'; mu.blend_type = 'MULTIPLY'; mu.inputs[0].default_value = 0; L.new(t.outputs[0], mu.inputs[6]); mu.inputs[7].default_value = (1.5, .86, .5, 1); L.new(mu.outputs[2], mx.inputs[6]); mx.inputs[7].default_value = (*lin(hx("#e9eff5")), 1); L.new(mx.outputs[2], b.inputs['Base Color']); L.new(ma('SUBTRACT', .92, ma('MULTIPLY', eau, .84)), b.inputs['Roughness'])
bm = bmesh.new(); uv = bm.loops.layers.uv.new("uv"); f = bm.faces.new([bm.verts.new(p) for p in ((0, 0, 0), (W, 0, 0), (W, H, 0), (0, H, 0))]); [setattr(l[uv], "uv", c) for l, c in zip(f.loops, ((.004, .005), (.996, .005), (.996, .995), (.004, .995)))]; objet(bm, sol)
from mathutils import noise
def relief(x, y):                                       # autour de la ville : la plaine, puis les collines ; au sud, le lac
    dx, dy = max(0, -x, x - W), max(0, -y, y - H); d = math.hypot(dx, dy); sud = max(0.0, min(1.0, (-y) / 24)) * max(0.0, min(1.0, (240 + y) / 60)) if y < 0 else 0.0
    h = (max(0, d - 26) / 60) ** 1.35 * (6 + 13 * (noise.noise(Vector((x / 150, y / 150, 3))) + .55)) + (1.6 * noise.noise(Vector((x / 26, y / 26, 1))) * min(1, d / 24)); h = 105 * math.tanh(h / 105) * (.72 + .75 * (noise.noise(Vector((x / 95, y / 95, 6))) + .4)) if h > 0 else h; return (h - .12) * (1 - sud) - 1.4 * sud
bm = bmesh.new(); n = 170; ex = [(-1.0 + 2 * i / n) for i in range(n + 1)]; co = [[bm.verts.new((lambda x, y: (x, y, relief(x, y)))(W / 2 + 900 * (abs(u) ** 1.7) * (1 if u > 0 else -1), H / 2 + 900 * (abs(v) ** 1.7) * (1 if v > 0 else -1))) for v in ex] for u in ex]
for i in range(n):
    for j in range(n):
        q = [co[i][j], co[i + 1][j], co[i + 1][j + 1], co[i][j + 1]]
        if all(1 < p.co.x < W - 1 and 1 < p.co.y < H - 1 for p in q): continue
        bm.faces.new(q)
o = objet(bm, mat("pre", "#5f9a48", neige=.92)); [setattr(p, "use_smooth", True) for p in o.data.polygons]; bm = bmesh.new(); pave(bm, -700, W + 700, -330, .2, -1.2, -.18); objet(bm, mat("lac", "#2f6fae", .06))

# ─── LES MAISONS ─────────────────────────────────────────────────────────────
VIT = [mat("vitre", "#45586e", .2, emi=("#ffc673", 5.5)), mat("vitre_e", "#3d4d61", .2)]; BOIS = mat("bois", "#6b4a30"); PIER = mat("pierre", "#d9caa6", neige=.6, assises=.72); ARD = mat("ardoise", "#5b6478", .7, neige=.9, assises=.42); OMBRE = mat("ombre", "#2a2c34"); CLAIR = mat("clair", "#ece0c2", neige=.7)
def toit(bm, x0, x1, y0, y1, z, h, i, croupe=0.0, d=.45, mur=0):
    x0 -= d; x1 += d; y0 -= d; y1 += d; ym, c = (y0 + y1) / 2, croupe * (x1 - x0) / 2; a = [bm.verts.new(p) for p in ((x0, y0, z), (x1, y0, z), (x1, y1, z), (x0, y1, z), (x0 + c, ym, z + h), (x1 - c, ym, z + h))]
    for f, m in (((0, 1, 5, 4), i), ((2, 3, 4, 5), i), ((1, 2, 5), i if croupe else mur), ((3, 0, 4), i if croupe else mur), ((0, 3, 2, 1), i)): q = bm.faces.new([a[k] for k in f]); q.material_index = m
def maison(q):
    x0, x1, y0, y1 = q["x"], q["x"] + q["w"], Y(q["y"] + q["h"]), Y(q["y"]); k = q["kind"]; r = "%02x%02x%02x" % tuple(int(v) for v in q["roof"]); w = "%02x%02x%02x" % tuple(int(v) for v in q["wall"]); mr, mw = mat("toit" + r, q["roof"], .75, neige=.93), mat("mur" + w, q["wall"]); bm = bmesh.new(); ms = [mw, mr, VIT[0], VIT[1], BOIS, PIER]
    if k in ("poolSite",): return
    ht = {"house": 3.7, "ruin": 2.6, "court": 6.2, "hall": 6.4, "shop": 4.0, "pool": 3.6, "station": 3.8, "shed": 2.4}.get(k, 3.4); d = max(0, 5 - (y1 - y0)) / 2 if k in ("house",) else 0; y1 += d * 2
    if k == "church": return
    pave(bm, x0, x1, y0, y1, 0, ht); et = [1.0] if ht < 4.2 else [1.1, 3.9]
    for z in et:
        n = max(2, int((x1 - x0) / 1.45))
        for i in range(n):
            x = x0 + (x1 - x0) * (i + .5) / n; porte = z < 1.2 and i == n // 2; m = 4 if porte else (2 if g.random() < .62 else 3); a, b, c, e = (x - .36, x + .36, .0 if porte else z, 1.9 if porte else z + 1.15)
            if k != "ruin" or g.random() < .3: carre(bm, (a, y0 - .03, c), (b, y0 - .03, c), (b, y0 - .03, e), (a, y0 - .03, e), m); carre(bm, (b, y1 + .03, z), (a, y1 + .03, z), (a, y1 + .03, z + 1.1), (b, y1 + .03, z + 1.1), 2 if g.random() < .5 else 3)
        for s, x in ((-1, x0 - .03), (1, x1 + .03)):
            for v in (.32, .70): y = y0 + (y1 - y0) * v; p = [(x, y + s * .36, z), (x, y - s * .36, z), (x, y - s * .36, z + 1.1), (x, y + s * .36, z + 1.1)]; carre(bm, *p[::-1], 2 if g.random() < .5 else 3)
    if k == "pool": pave(bm, x0 - .3, x1 + .3, y0 - .3, y1 + .3, ht, ht + .35, 1); [carre(bm, (a, y0 - .05, .4), (a + 1.7, y0 - .05, .4), (a + 1.7, y0 - .05, 3.1), (a, y0 - .05, 3.1), 2) for a in [x0 + .6 + 2.1 * i for i in range(int((x1 - x0 - 1) / 2.1))]]
    elif k == "ruin": pass
    else: toit(bm, x0, x1, y0, y1, ht, 2.6 if k == "house" else 2.4 if k in ("court", "hall") else 1.7, 1, .35 if k in ("court", "hall", "station") else 0, mur=0)
    if k == "house": c = x0 + (x1 - x0) * .74; pave(bm, c - .32, c + .32, (y0 + y1) / 2 + .3, (y0 + y1) / 2 + .95, ht + 1.0, ht + 3.4, 5)
    if k == "hall": c, y = (x0 + x1) / 2, (y0 + y1) / 2; pave(bm, c - 1.3, c + 1.3, y - 1.3, y + 1.3, ht, ht + 5.2, 0); toit(bm, c - 1.3, c + 1.3, y - 1.3, y + 1.3, ht + 5.2, 2.6, 1, .98); carre(bm, (c - .7, y - 1.33, ht + 3), (c + .7, y - 1.33, ht + 3), (c + .7, y - 1.33, ht + 4.4), (c - .7, y - 1.33, ht + 4.4), 2)
    if k == "court": c = (x0 + x1) / 2; pave(bm, c - 4, c + 4, y0 - 1.6, y0, 5.2, 6.2, 5); toit(bm, c - 4, c + 4, y0 - 1.6, y0 + 1, 6.2, 1.7, 1, 0, .1, 5); [pave(bm, x - .24, x + .24, y0 - 1.4, y0 - .92, 0, 5.2, 5) for x in [c - 3.6 + 1.44 * i for i in range(6)]]
    objet(bm, *ms)
for q in V["bat"]: maison(q)
# ─── LA CATHÉDRALE, SOUS NOS PIEDS ───────────────────────────────────────────
ex0, ey = EG["x"], Y(EG["y"] + EG["h"]); TOURS = (ex0 + 4.2, ex0 + 13.8); OEIL = Vector((TOURS[0], ey + 2.8, 27.0))
bm = bmesh.new(); ms = [PIER, ARD, VIT[0], OMBRE, CLAIR]; pave(bm, TOURS[0] + 2, TOURS[1] - 2, ey, ey + 4, 0, 17); toit(bm, TOURS[0] + 1.4, TOURS[1] - 1.4, ey + 3, ey + 36, 15, .1, 1); x0, x1, xm = TOURS[0] + .6, TOURS[1] - .6, (TOURS[0] + TOURS[1]) / 2
pave(bm, x0, x1, ey + 4, ey + 36, 0, 14); a = [bm.verts.new(p) for p in ((x0 - .4, ey + 3, 14), (x1 + .4, ey + 3, 14), (x1 + .4, ey + 36.4, 14), (x0 - .4, ey + 36.4, 14), (xm, ey + 3, 20.5), (xm, ey + 33, 20.5))]
for f, m in (((1, 2, 5, 4), 1), ((3, 0, 4, 5), 1), ((2, 3, 5), 1), ((0, 1, 4), 0)): q = bm.faces.new([a[k] for k in f]); q.material_index = m
for y in range(6, 36, 5):
    for s, x in ((-1, x0), (1, x1)): pave(bm, x + s * 3.0 - .35, x + s * 3.0 + .35, ey + y - .4, ey + y + .4, 0, 11, 0); pave(bm, *sorted((x + s * .1, x + s * 3.0)), ey + y - .2, ey + y + .2, 9.6, 10.4, 0)
pave(bm, xm - .8, xm + .8, ey + 21, ey + 22.6, 19, 25, 1); toit(bm, xm - .8, xm + .8, ey + 21, ey + 22.6, 25, 11, 1, .97, .2)
xt = TOURS[1]; pave(bm, xt - 2.7, xt + 2.7, ey, ey + 5.4, 0, 33); pave(bm, xt - 3, xt + 3, ey - .3, ey + 5.7, 33, 34); toit(bm, xt - 2.4, xt + 2.4, ey + .3, ey + 5.1, 34, 15, 1, .98, .1); [carre(bm, (xt - 2.73, ey + 2.7 + b + .72, 23.5), (xt - 2.73, ey + 2.7 + b - .72, 23.5), (xt - 2.73, ey + 2.7 + b - .72, 31), (xt - 2.73, ey + 2.7 + b + .72, 31), 3) for b in (-1.2, 1.2)]
for b in (-1.2, 1.2):                                  # la tour jumelle : deux baies et leurs abat-sons, des bandeaux, des contreforts d'angle, quatre clochetons
    for k in range(9): z = 23.8 + .78 * k; q = bm.faces.new([bm.verts.new(p) for p in ((xt - 3.05, ey + 2.7 + b + .72, z), (xt - 3.05, ey + 2.7 + b - .72, z), (xt - 2.70, ey + 2.7 + b - .72, z + .55), (xt - 2.70, ey + 2.7 + b + .72, z + .55))]); q.material_index = 1
    [pave(bm, xt - 2.95, xt - 2.68, ey + 2.7 + b + c - .12, ey + 2.7 + b + c + .12, 23.2, 31.2, 4) for c in (-.84, .84)]; pave(bm, xt - 2.95, xt - 2.68, ey + 2.7 + b - .95, ey + 2.7 + b + .95, 31.2, 31.6, 4)
for z in (12, 18, 22.6): pave(bm, xt - 2.95, xt + 2.95, ey - .25, ey + 5.65, z, z + .4, 4)
for a in (-1, 1):
    for c in (0, 1): X, U = xt + a * 2.75, ey + 5.4 * c; pave(bm, X - .5, X + .5, U - .5, U + .5, 0, 34.4, 0); toit(bm, X - .5, X + .5, U - .5, U + .5, 34.4, 4.2, 1, .97, .08)
[pave(bm, x - .25, x + .25, ey + q - .25, ey + q + .25, 14, 15.6, 4) for x in (x0, x1) for q in range(6, 36, 5)]; pave(bm, xm - .12, xm + .12, ey + 4, ey + 33, 20.35, 20.75, 4)
objet(bm, *ms)
# ─── LES ARBRES, LES LAMPADAIRES, LA FERME ───────────────────────────────────
# ⚠️ Le tronc se reconnaît à sa place, pas aux « dernières faces créées » : bmesh réutilise les places libérées, son ordre n'est pas celui de la création (des cimes rouges, au premier essai).
VERTS = ["#4f8a3a", "#5d9a42", "#43793a", "#6fa648", "#3c6e3c"]; ROUX = ["#d98a32", "#c5622c", "#e0b04a", "#a84a2e", "#b9983f"]; MOD = []; NU = "#8b7865"      # l'hiver, les feuillus sont nus
for k, c in enumerate(VERTS):
    m = mat(f"feuille{k}", c, neige=.85); FEUILLE.append((m, c, ROUX[k])); bm = bmesh.new(); r = random.Random(k)
    if k in (2, 4): [bmesh.ops.create_cone(bm, segments=9, radius1=1.35 - .32 * j, radius2=.12, depth=1.9, cap_ends=True, matrix=Matrix.Translation((0, 0, 1.7 + 1.05 * j))) for j in range(3)]
    else: [bmesh.ops.create_icosphere(bm, subdivisions=2, radius=q, matrix=Matrix.Translation(p)) for q, p in ((1.25, (0, 0, 2.7)), (.95, (.75, .2, 2.3)), (.9, (-.7, -.25, 2.4)), (.85, (.1, .6, 3.4)), (.8, (-.1, -.7, 2.1)))]; [setattr(v, "co", v.co + Vector((r.uniform(-.1, .1), r.uniform(-.1, .1), r.uniform(-.1, .1)))) for v in bm.verts]
    bmesh.ops.create_cone(bm, segments=6, radius1=.24, radius2=.18, depth=1.6, cap_ends=False, matrix=Matrix.Translation((0, 0, .8))); [setattr(f, "material_index", 1) for f in bm.faces if all(v.co.z < 1.61 and math.hypot(v.co.x, v.co.y) < .25 for v in f.verts)]; o = objet(bm, m, BOIS); o.hide_render = True; MOD.append(o.data)
def arbre(x, y, k, e, z=0): o = bpy.data.objects.new("a", MOD[k]); o.location = (x, y, z); o.scale = (e, e, e * g.uniform(.9, 1.2)); o.rotation_euler = (0, 0, g.uniform(0, 6)); S.objects.link(o)
for x, y, t in V["arbres"]: arbre(x, Y(y), g.choice([2, 4, 2, 1]) if t else g.choice([0, 1, 3, 0]), g.uniform(.85, 1.15))
for _ in range(5200):
    a, d = g.uniform(0, TAU), 6 + 300 * g.random() ** 1.6; x, y = W / 2 + math.cos(a) * (W / 2 + d), H / 2 + math.sin(a) * (H / 2 + d)
    if (0 < x < W and 0 < y < H) or (-250 < y < 2) or noise.noise(Vector((x / 40, y / 40, 9))) < -.12 or (-150 < x < -4 and 40 < y < 150): continue
    arbre(x, y, g.choice([2, 4, 2, 0, 1]), g.uniform(1.0, 1.7), relief(x, y) - .2)
lam = mat("lampe", "#fff0c8", emi=("#ffd08a", 60.0)); bm = bmesh.new()
for x, y in V["lampes"]: pave(bm, x - .06, x + .06, Y(y) - .06, Y(y) + .06, 0, 2.7, 1); bmesh.ops.create_icosphere(bm, subdivisions=1, radius=.24, matrix=Matrix.Translation((x, Y(y), 2.85)))
objet(bm, lam, BOIS); LAMPES = []
for x, y in V["lampes"]: l = bpy.data.lights.new("l", 'POINT'); l.energy = 150; l.color = (1.0, .68, .36); l.shadow_soft_size = .3; o = bpy.data.objects.new("l", l); o.location = (x, Y(y), 3.3); S.objects.link(o); LAMPES.append(o)
fx, fy = -88, 92; CH_ = ["#c9a94e", "#7fae4a", "#a67c48", "#94b85a", "#d8bf66", "#6d9a44"]                      # la ferme : des champs en damier, une grange rouge, une maison, un silo
for i in range(5):
    for j in range(4):
        x, y = fx - 40 + i * 19 + g.uniform(-1, 1), fy - 34 + j * 18; bm = bmesh.new(); r = 6
        for a in range(r): A0, A1 = x + 17 * a / r, x + 17 * (a + 1) / r; bm.faces.new([bm.verts.new((u, v, relief(u, v) + .35)) for u, v in ((A0, y), (A1, y), (A1, y + 15), (A0, y + 15))])
        objet(bm, mat(f"champ{(i * 2 + j) % 6}", CH_[(i * 2 + j) % 6], neige=.9))
zf = relief(fx, fy); bm = bmesh.new(); pave(bm, fx, fx + 9, fy, fy + 6, zf - 1, zf + 5); toit(bm, fx, fx + 9, fy, fy + 6, zf + 5, 3.4, 1, 0, mur=0); objet(bm, mat("grange", "#a8382e"), mat("toitg", "#7d8792", neige=.93)); bm = bmesh.new(); pave(bm, fx + 13, fx + 18, fy + 1, fy + 5, zf - 1, zf + 3.4); toit(bm, fx + 13, fx + 18, fy + 1, fy + 5, zf + 3.4, 2.4, 1, 0, mur=0); carre(bm, (fx + 18.1, fy + 2, zf + 1), (fx + 18.1, fy + 4, zf + 1), (fx + 18.1, fy + 4, zf + 2.4), (fx + 18.1, fy + 2, zf + 2.4), 2); objet(bm, mat("murf", "#efe3c8"), mat("toitf", "#b0603f", neige=.93), VIT[0]); bm = bmesh.new(); bmesh.ops.create_cone(bm, segments=16, radius1=1.7, radius2=1.7, depth=10, cap_ends=True, matrix=Matrix.Translation((fx - 3, fy + 3, zf + 4))); objet(bm, mat("silo", "#c4ccd2"))

# ─── LA VUE ──────────────────────────────────────────────────────────────────
bg = next(n for n in sc.world.node_tree.nodes if n.type == 'BACKGROUND'); sun = bpy.data.objects["Soleil"]; sun.data.angle = math.radians(1.0); cd = bpy.data.cameras.new("Pano"); co = bpy.data.objects.new("Pano", cd); S.objects.link(co); sc.camera = co; cd.type = 'PANO'; cd.clip_start = .3; cd.clip_end = 3000
for q in (cd, getattr(cd, "cycles", None)):
    try: q.panorama_type = 'EQUIRECTANGULAR'
    except Exception: pass
co.location = OEIL; co.rotation_euler = (math.pi / 2, 0, math.radians(-90)); sc.render.film_transparent = True; sc.render.resolution_x, sc.render.resolution_y = FIN, FIN // 2; sc.cycles.max_bounces = 3; bpy.context.view_layer.use_pass_z = True; sc.render.use_persistent_data = True
for s in SAISONS:
    [setattr(e.inputs[4], "default_value", k if s == "hiver" else 0) for e, k in NEIGE]; NS.inputs[1].default_value = 1.0 if s == "hiver" else 0.0; mu.inputs[0].default_value = {"automne": .5, "gele": .28}.get(s, 0)      # 2026-12-29 — « gele » : l'hiver sans neige, les arbres nus sur une herbe passée
    for m, c, r in FEUILLE: next(n for n in m.node_tree.nodes if n.type == 'MIX' and n.blend_type == 'MULTIPLY').inputs[6].default_value = (*lin(hx(r if s == "automne" else NU if s in ("hiver", "gele") and m.name[-1] in "013" else c)), 1)
    for p in PASSES:
        n = p == "nuit"; bg.inputs[0].default_value = (.16, .22, .50, 1) if n else (.62, .78, 1.0, 1); bg.inputs[1].default_value = .13 if n else .75; sun.hide_render = False; sun.data.energy = .22 if n else 3.6; sun.data.color = (.62, .74, 1.0) if n else (1.0, .93, .78); sun.rotation_euler = Vector((-.33, .74, -.58) if n else (.75, .55, -.62)).normalized().to_track_quat('-Z', 'Y').to_euler(); [setattr(o, "hide_render", not n) for o in LAMPES]
        for m in MAT.values():
            if "nuit" in m: next(q for q in m.node_tree.nodes if q.type == 'BSDF_PRINCIPLED').inputs['Emission Strength'].default_value = m["nuit"] if n else 0
        P.exr(sc, f"ville-{s}-{p}"); print("VILLE", s, p, "OK", flush=True)
