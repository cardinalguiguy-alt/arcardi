"""
 =============================================================================
 nef.py — LA CATHÉDRALE DE VALLEY TOWN (2026-12-25)
 Le plan vient du jeu (`node tools/nef-plan.mjs <dossier>/plan.json`), le pavement de `tools/nef-sol.py`, les vitraux de `tools/nef-vitraux.mjs` (<dossier>/v).
 UN SEUL MODÈLE, TROIS REGARDS :
   `jeu`   la projection du jeu (45°, comme `piscine.py`) : un fond et des pièces triées, jour et nuit ; tout le sud est coupé bas ;
   `soleil` le même cadre, où il ne reste que la lumière qui passe par les vitraux du sud, une image par heure : le jeu l'AJOUTE par-dessus tout ;
   `pano`  l'église entière, voûtes comprises, vue de l'intérieur, tout autour de soi (équirectangulaire) : c'est ce qu'on regarde quand on s'assoit.
 Le repère de Blender : X = x, Y = H − y, Z = z. Une travée est modelée une fois (X le long du mur, −Y vers le vaisseau), puis posée partout.
 USAGE : blender -b -P tools/blender/nef.py -- <dossier> <jeu|soleil|pano> <finesse> <échantillons> [pièces, heures ou vues] [jour,nuit]
 =============================================================================
"""
import sys, os, json, math, random, bpy, bmesh
from mathutils import Vector, Matrix
A = sys.argv[sys.argv.index("--") + 1:]; OUT, MODE, FIN, SPP = A[0], A[1], int(A[2]), int(A[3]); SEULS = A[4].split(",") if len(A) > 4 and A[4] != "-" else None; PASSES = A[5].split(",") if len(A) > 5 else ["jour", "nuit"]
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); sys.argv = sys.argv[:sys.argv.index("--") + 1] + [OUT, "jour", str(FIN), str(SPP)]
import piscine as P
PL = json.load(open(os.path.join(OUT, "plan.json"))); W, H, AXE, Z, T = PL["W"], PL["H"], PL["AXE"], PL["Z"], PL["TRAVEE"]; P.W, P.PPC, P.SPP = W, FIN, SPP; TAU = 2 * math.pi; random.seed(4); Y = lambda y: H - y
YN, YS, CN, CS = PL["VAISSEAU"]["n"], PL["VAISSEAU"]["s"], PL["COTES"]["n"], PL["COTES"]["s"]; sc, cam = P.scene()
for m in list(bpy.data.materials): bpy.data.materials.remove(m)
M, ID, NUIT = {}, {}, []; DESSUS = MODE in ("jeu", "soleil")

# ─── LES MATIÈRES ────────────────────────────────────────────────────────────
def lin(h):
    f = lambda c: c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4
    return tuple(f(int(h[i:i + 2], 16) / 255) for i in (1, 3, 5)) + (1,)
# 2026-12-25 — LE GRAIN (Guillaume : « plus de grain, de détail dans les pierres », « améliorer tout de manière égale »). `genre` dit de quoi c'est fait, et chaque genre a ses défauts :
#   pierre : des blocs qui ne sont pas de la même teinte, des joints qui ne sont pas droits, des coulures, le bas des murs plus sombre ; bois : le fil, dans la hauteur ; metal : martelé, terni.
# Ce que l'œil ne voit qu'à un mètre (pores, coups de ciseau) n'est PAS ici : un panorama n'a qu'un point par centimètre à huit mètres. Le jeu l'ajoute sur place (`grain`, nefMonde.js).
def grain(N, L, g, col, b, genre, relief):
    def noise(ex, ey, ez, sc_, det=6, ru=.6): v = N.new('ShaderNodeVectorMath'); v.operation = 'MULTIPLY'; v.inputs[1].default_value = (ex, ey, ez); L.new(g.outputs['Position'], v.inputs[0]); n = N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = sc_; n.inputs['Detail'].default_value = det; n.inputs['Roughness'].default_value = ru; L.new(v.outputs[0], n.inputs['Vector']); return n.outputs['Fac']
    def rampe(f, a, b_, c0, c1): r_ = N.new('ShaderNodeValToRGB'); r_.color_ramp.elements[0].position = a; r_.color_ramp.elements[1].position = b_; r_.color_ramp.elements[0].color = (*c0, 1); r_.color_ramp.elements[1].color = (*c1, 1); L.new(f, r_.inputs[0]); return r_.outputs[0]
    def fois(a, b_): m_ = N.new('ShaderNodeMix'); m_.data_type = 'RGBA'; m_.blend_type = 'MULTIPLY'; m_.inputs[0].default_value = 1; L.new(a, m_.inputs[6]); L.new(b_, m_.inputs[7]); return m_.outputs[2]
    def bosse(f, force, dist, avant=None): p_ = N.new('ShaderNodeBump'); p_.inputs['Strength'].default_value = force; p_.inputs['Distance'].default_value = dist; L.new(f, p_.inputs['Height']); (L.new(avant, p_.inputs['Normal']) if avant else None); return p_.outputs[0]
    if genre == "pierre":
        col = fois(col, rampe(noise(1, 1, 1, .42, 10, .70), .30, .62, (.94, .88, .79), (1.20, 1.17, 1.13))); col = fois(col, rampe(noise(2.6, 2.6, .20, 1.0, 5, .62), .36, .56, (.84, .79, .72), (1, 1, 1))); col = fois(col, rampe(noise(1, 1, 1, 13, 7, .82), .34, .60, (.78, .73, .66), (1.05, 1.03, 1.0)))
        z = N.new('ShaderNodeSeparateXYZ'); L.new(g.outputs['Position'], z.inputs[0]); h = N.new('ShaderNodeMath'); h.operation = 'MULTIPLY_ADD'; h.inputs[1].default_value = .8; L.new(z.outputs[2], h.inputs[0]); L.new(noise(1.4, 1.4, .5, 1.6), h.inputs[2]); col = fois(col, rampe(h.outputs[0], .42, 1.0, (.76, .71, .64), (1, 1, 1)))
        L.new(bosse(noise(1, 1, 1, 34, 5, .7), .30, .018, bosse(noise(1, 1, 1, 5, 4), relief + .12, .05)), b.inputs['Normal'])
    if genre == "bois": f = noise(16, 16, 1.0, 1.0, 9, .68); col = fois(col, rampe(f, .34, .64, (.52, .45, .38), (1.10, 1.06, 1.0))); col = fois(col, rampe(noise(1, 1, .6, 1.7, 4), .34, .62, (.80, .76, .72), (1.04, 1.02, 1.0))); L.new(bosse(f, .28, .010), b.inputs['Normal'])
    if genre == "metal": f = noise(1, 1, 1, 24, 3); L.new(bosse(f, .22, .012), b.inputs['Normal']); col = fois(col, rampe(noise(1, 1, 1, 3.2, 7, .7), .32, .60, (.62, .54, .44), (1.05, 1.03, 1.0)))
    if genre == "peint": col = fois(col, rampe(noise(1, 1, 1, 6, 8, .72), .34, .58, (.74, .72, .70), (1.03, 1.03, 1.03)))
    return col
def mat(nom, c, rug=0.85, metal=0.0, c2=None, bloc=None, ech=1.0, relief=0.0, emi=None, im=None, genre=None):
    # 2026-12-26 — LA VUE DU DESSUS GARDE SA PIERRE : le grain et les petites assises sont faits pour l'œil qui est dans l'église ; dessinés de haut ils fonçaient et roussissaient tout (Guillaume : « la couleur déjà présente est bonne, j'aime bien la clarté »). Les peintures des statues, elles, restent.
    if DESSUS and not nom.startswith("p_"): genre = None; bloc = (1.25, 0.62) if bloc == (0.90, 0.42) else bloc
    m = bpy.data.materials.new(nom); m.use_nodes = True; nt = m.node_tree; N, L = nt.nodes, nt.links; N.clear(); b = N.new('ShaderNodeBsdfPrincipled'); o = N.new('ShaderNodeOutputMaterial'); L.new(b.outputs[0], o.inputs[0]); m.pass_index = len(M) + 1; M[nom] = m; ID[nom] = m.pass_index
    b.inputs['Base Color'].default_value = lin(c); b.inputs['Roughness'].default_value = rug; b.inputs['Metallic'].default_value = metal
    if emi: b.inputs['Emission Color'].default_value = lin(emi[0]); b.inputs['Emission Strength'].default_value = emi[1]; NUIT.append((b, emi[1], emi[2]))
    if im:
        t = N.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(os.path.join(OUT, im)); L.new(t.outputs[0], b.inputs['Base Color']); return m
    if c2 or bloc or genre:
        g = N.new('ShaderNodeNewGeometry'); s = N.new('ShaderNodeSeparateXYZ'); L.new(g.outputs['Position'], s.inputs[0]); n = N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = 0.55 * ech; n.inputs['Detail'].default_value = 8; n.inputs['Roughness'].default_value = 0.66; L.new(g.outputs['Position'], n.inputs['Vector']); r = N.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position = 0.34; r.color_ramp.elements[1].position = 0.66; r.color_ramp.elements[0].color = lin(c2 or c); r.color_ramp.elements[1].color = lin(c); L.new(n.outputs['Fac'], r.inputs[0]); col = r.outputs[0]
        if bloc:      # l'appareil : des assises, lues le long du mur quel que soit son sens
            nz = N.new('ShaderNodeSeparateXYZ'); L.new(g.outputs['True Normal'], nz.inputs[0]); ab = N.new('ShaderNodeMath'); ab.operation = 'ABSOLUTE'; L.new(nz.outputs[0], ab.inputs[0]); gt = N.new('ShaderNodeMath'); gt.operation = 'GREATER_THAN'; gt.inputs[1].default_value = 0.71; L.new(ab.outputs[0], gt.inputs[0]); mx = N.new('ShaderNodeMix'); L.new(gt.outputs[0], mx.inputs[0]); L.new(s.outputs[0], mx.inputs[2]); L.new(s.outputs[1], mx.inputs[3])
            co = N.new('ShaderNodeCombineXYZ'); L.new(mx.outputs[0], co.inputs[0]); L.new(s.outputs[2], co.inputs[1]); br = N.new('ShaderNodeTexBrick'); br.inputs['Scale'].default_value = 1; br.inputs['Brick Width'].default_value = bloc[0]; br.inputs['Row Height'].default_value = bloc[1]; br.inputs['Mortar Size'].default_value = 0.018 if DESSUS else 0.009; br.inputs['Color1'].default_value = (1, 1, 1, 1); br.inputs['Color2'].default_value = (0.80, 0.76, 0.70, 1) if DESSUS else (0.75, 0.70, 0.63, 1); br.inputs['Mortar'].default_value = (0.52, 0.43, 0.33, 1) if DESSUS else (0.56, 0.48, 0.38, 1); br.inputs['Mortar Smooth'].default_value = 0.1 if DESSUS else 0.35; tn = N.new('ShaderNodeTexNoise'); tn.inputs['Scale'].default_value = 3.1; L.new(g.outputs['Position'], tn.inputs['Vector']); ta = N.new('ShaderNodeVectorMath'); ta.operation = 'SCALE'; ta.inputs[3].default_value = 0.0 if DESSUS else 0.022; su = N.new('ShaderNodeVectorMath'); su.operation = 'SUBTRACT'; su.inputs[1].default_value = (.5, .5, .5); L.new(tn.outputs['Color'], su.inputs[0]); L.new(su.outputs[0], ta.inputs[0]); ad = N.new('ShaderNodeVectorMath'); (L.new(N.new('ShaderNodeUVMap').outputs[0], ad.inputs[0]) if nom == "voute" else L.new(co.outputs[0], ad.inputs[0])); L.new(ta.outputs[0], ad.inputs[1]); L.new(ad.outputs[0], br.inputs['Vector']); mu = N.new('ShaderNodeMix'); mu.data_type = 'RGBA'; mu.blend_type = 'MULTIPLY'; mu.inputs[0].default_value = 1; L.new(col, mu.inputs[6]); L.new(br.outputs[0], mu.inputs[7]); col = mu.outputs[2]
        if genre: col = grain(N, L, g, col, b, genre, relief)
        L.new(col, b.inputs['Base Color'])
        if relief and not genre: bp = N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = relief; bp.inputs['Distance'].default_value = 0.05; n2 = N.new('ShaderNodeTexNoise'); n2.inputs['Scale'].default_value = 7; L.new(g.outputs['Position'], n2.inputs['Vector']); L.new(n2.outputs['Fac'], bp.inputs['Height']); L.new(bp.outputs[0], b.inputs['Normal'])
    return m
# 2026-12-26 — LA PEINTURE : la clôture du chœur, et TOUTES les statues (d'abord « avec parcimonie », puis Guillaume : « peindre le reste des statues, ange qui garde la couleur de la pierre pour les ailes »). Les murs restent nus. Des teintes un peu passées, que la pierre reprend par endroits.
for n_, c_, d_ in (("chair", "#ecd0b2", "#e6d5bd"), ("brun", "#7a5436", "#9a7c5c"), ("blanc", "#f1e8d6", "#e2d5bb"), ("azur", "#355a90", "#7f8fa0"), ("rouge", "#97382f", "#b98672"), ("vert", "#4f7551", "#93a183"), ("ocre", "#c89b4c", "#d9c295"), ("gris", "#8d8579", "#aaa294"), ("eau", "#5f8f98", "#93adac"), ("ombre", "#7d6440", "#6a5334"), ("oeil", "#33241a", "#4a382a"), ("sclere", "#efe7d8", "#e2d7c2"), ("levre", "#c98c78", "#cda18b"), ("levref", "#b96a58", "#c08672"), ("prune", "#6e4350", "#96767a"), ("nuit", "#2f4048", "#66706e"), ("fondor", "#ad8238", "#94702f"), ("moul", "#713a2b", "#8d5c48")): mat("p_" + n_, c_, 0.8, c2=d_, ech=5, genre="peint")
mat("p_or", "#d9a441", 0.45, 0.45, c2="#c5a468", ech=5, genre="peint")
mat("p_orvif", "#ecc468", 0.42, 0.15, c2="#d9ad58", ech=5, genre="peint")      # l'or des lettres et de la vigne : presque pas de métal, qui renvoyait l'ombre du bas-côté et mangeait le latin
PEINTS = ["p_chair", "p_brun", "p_or", "p_blanc", "p_azur", "p_rouge", "p_vert", "p_ocre", "p_gris", "p_eau", "p_oeil", "p_sclere", "p_levref", "p_prune", "p_nuit"]      # le même ordre que `NOMS`, cloture.py
VERRES = []
def verre(nom, im, jour=1.5, nuit=0.10):      # le vitrail : il brille pour l'œil, et il laisse passer le soleil en le teignant
    m = bpy.data.materials.new(nom); m.use_nodes = True; nt = m.node_tree; N, L = nt.nodes, nt.links; N.clear(); m.pass_index = len(M) + 1; M[nom] = m; ID[nom] = m.pass_index
    t = N.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(os.path.join(OUT, "v", im)); e = N.new('ShaderNodeEmission'); e.inputs[1].default_value = jour; L.new(t.outputs[0], e.inputs[0]); q = N.new('ShaderNodeBsdfTransparent'); g = N.new('ShaderNodeMix'); g.data_type = 'RGBA'; g.blend_type = 'MULTIPLY'; g.inputs[0].default_value = 1; ga = N.new('ShaderNodeGamma'); ga.inputs[1].default_value = 1.45; L.new(t.outputs[0], ga.inputs[0]); L.new(ga.outputs[0], g.inputs[6]); g.inputs[7].default_value = (2.6, 2.6, 2.6, 1); L.new(g.outputs[2], q.inputs[0]); lp = N.new('ShaderNodeLightPath'); x = N.new('ShaderNodeMixShader'); L.new(lp.outputs['Is Shadow Ray'], x.inputs[0]); L.new(e.outputs[0], x.inputs[1]); L.new(q.outputs[0], x.inputs[2]); o = N.new('ShaderNodeOutputMaterial'); L.new(x.outputs[0], o.inputs[0]); VERRES.append((e, jour, nuit)); return m
mat("pierre", "#ecd9ae", 0.9, c2="#d6bb86", bloc=(0.90, 0.42), relief=0.25, genre="pierre"); mat("pierre_l", "#f0dfb8", 0.85, c2="#dcc490", ech=2.0, relief=0.15, genre="pierre"); mat("pierre_o", "#b89c6c", 0.95, c2="#94794f", bloc=(0.90, 0.42), genre="pierre"); mat("statue", "#f3e6c8", 0.8, c2="#dfcca0", ech=4, genre="pierre"); mat("voute", "#ead6aa", 0.95, c2="#d9c08e", bloc=(0.9, 0.36), genre="pierre")
mat("coupe", "#5b3c31", 1.0, c2="#4a2f27", ech=2); mat("sol", "#cdb68c", 0.62, im="sol.png"); mat("cadran", "#26418f", 0.6, im="v/cadran.png"); mat("calend", "#5b6a8c", 0.8, im=os.path.join(os.path.dirname(os.path.abspath(__file__)), "peintures", "calendrier.jpg")); mat("noir", "#1d1716", 1.0); mat("chene", "#7d5230", 0.55, c2="#5a3719", ech=5, genre="bois"); mat("chene_c", "#a9733f", 0.55, c2="#835529", ech=5, genre="bois"); mat("noyer", "#54331d", 0.5, c2="#3a2110", ech=5, genre="bois"); mat("paille", "#d9b365", 0.9, c2="#b98f42", ech=9)
mat("or", "#e2ab3f", 0.34, 0.75, emi=("#c98a22", 0.10, 0.30), genre="metal"); mat("laiton", "#cf9f45", 0.3, 0.85, genre="metal"); mat("etain", "#d3d6d6", 0.28, 0.75, emi=("#aeb6ba", 0.16, 0.05), genre="metal"); mat("bleu", "#26418f", 0.7, genre="peint"); mat("azur", "#3f6fc0", 0.7, genre="peint"); mat("rouge", "#a3252c", 0.8, genre="peint"); mat("tapis", "#8f1f2a", 0.95, c2="#7a1722", ech=8); mat("vert", "#3f7a4e", 0.8, genre="peint"); mat("blanc", "#f4ecd8", 0.7, genre="peint"); mat("cire", "#f4e6c4", 0.42, emi=("#ffcf86", 0.04, 0.16)); (lambda b: (setattr(b.inputs['Subsurface Weight'], "default_value", .55), setattr(b.inputs['Subsurface Radius'], "default_value", (1.0, .55, .25)), setattr(b.inputs['Subsurface Scale'], "default_value", .05)))(next(q for q in M["cire"].node_tree.nodes if q.type == 'BSDF_PRINCIPLED')); mat("flamme", "#ffd98a", 0.5, emi=("#ffb14a", 3.0, 26.0)); mat("fer", "#3c3734", 0.5, 0.6, genre="metal"); mat("eau", "#5fa0b0", 0.1); mat("ardoise", "#4b5570", 0.7)
for k in range(9): verre(f"v{k}", f"v{k}.png")
for k in range(3): verre(f"h{k}", f"h{k}.png", 1.35)
verre("rose", "rose.png", 1.7, 0.16); verre("roseo", "roseo.png", 1.7, 0.10); verre("petite", "petite.png", 1.5); verre("lancette", "lancette.png", 1.25, 0.08)

# ─── LES BRIQUES ─────────────────────────────────────────────────────────────
S = sc.collection; G = {}; DANS = [None]
def ajoute(o): S.objects.link(o); G.setdefault(DANS[0], []).append(o); return o
def lie(bm, m, lisse=False, bis=0.0):
    me = bpy.data.meshes.new("m"); bm.normal_update(); bm.to_mesh(me); bm.free(); me.materials.append(M[m]); o = ajoute(bpy.data.objects.new("o", me))
    if lisse: [setattr(f, 'use_smooth', True) for f in me.polygons]; e = o.modifiers.new("e", 'EDGE_SPLIT'); e.split_angle = math.radians(42)
    if bis: b = o.modifiers.new("b", 'BEVEL'); b.width = bis; b.segments = 1; b.limit_method = 'ANGLE'
    return o
def boite(x0, x1, y0, y1, z0, z1, m, bis=0.0):
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1.0); bmesh.ops.scale(bm, vec=(x1 - x0, y1 - y0, z1 - z0), verts=bm.verts); bmesh.ops.translate(bm, vec=((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2), verts=bm.verts); return lie(bm, m, bis=bis)
def tour(prof, m, x=0, y=0, n=20, plis=0, k=0.0, a0=0.0, ang=TAU, ky=1.0):      # une pièce tournée ; `plis` : les plis d'un drapé, plus creux vers le bas
    bm = bmesh.new(); R = []; z0, z1 = prof[0][1], prof[-1][1]; plein = abs(ang - TAU) < 1e-6; nn = n if plein else n + 1
    for r, z in prof:
        u = 1 - (z - z0) / max(1e-6, z1 - z0); R.append([bm.verts.new((x + r * (1 + k * u * math.cos(plis * (a0 + ang * i / n))) * math.cos(a0 + ang * i / n), y + ky * r * (1 + k * u * math.cos(plis * (a0 + ang * i / n))) * math.sin(a0 + ang * i / n), z)) for i in range(nn)])
    for a, b in zip(R, R[1:]):
        for i in range(n if plein else n): bm.faces.new((a[i], a[(i + 1) % nn], b[(i + 1) % nn], b[i]))
    if plein:
        for c, s in ((R[0], -1), (R[-1], 1)):
            if (prof[0] if s < 0 else prof[-1])[0] > 1e-3: bm.faces.new(c[::s])
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5); return lie(bm, m, lisse=True)
cyl = lambda x, y, z0, z1, r, m, n=14: tour([(r, z0), (r, z1)], m, x, y, n)
def tube(Q, r, m, ferme=False, res=2):
    c = bpy.data.curves.new("c", 'CURVE'); c.dimensions = '3D'; c.bevel_depth = r; c.bevel_resolution = res; s = c.splines.new('POLY'); s.points.add(len(Q) - 1); s.use_cyclic_u = ferme
    for i, q in enumerate(Q): s.points[i].co = (*q, 1)
    c.materials.append(M[m]); return ajoute(bpy.data.objects.new("c", c))
def plaque(ext, trous, y, ep, m, bis=0.0):          # une dalle dressée (contours en X, Z), percée ; son milieu à la profondeur y
    cu = bpy.data.curves.new("d", 'CURVE'); cu.dimensions = '2D'; cu.fill_mode = 'BOTH'; cu.extrude = ep / 2; cu.bevel_depth = bis
    for c in [ext] + trous:
        sp = cu.splines.new('POLY'); sp.points.add(len(c) - 1); sp.use_cyclic_u = True
        for i, (a, b) in enumerate(c): sp.points[i].co = (a, b, 0, 1)
    cu.materials.append(M[m]); o = bpy.data.objects.new("d", cu); o.rotation_euler = (math.pi / 2, 0, 0); o.location = (0, y, 0); return ajoute(o)
def boule(x, y, z, r, m, k=(1, 1, 1), n=10):
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=n + 4, v_segments=n, radius=r); bmesh.ops.scale(bm, vec=k, verts=bm.verts); bmesh.ops.translate(bm, vec=(x, y, z), verts=bm.verts); return lie(bm, m, lisse=True)
def carreau(x0, x1, z0, z1, y, m, miroir=False):    # un verre : l'image entière dans le rectangle, tournée vers −Y
    bm = bmesh.new(); uv = bm.loops.layers.uv.new("uv"); v = [bm.verts.new(p) for p in ((x0, y, z0), (x1, y, z0), (x1, y, z1), (x0, y, z1))]; f = bm.faces.new(v)
    for l, c in zip(f.loops, ((0, 0), (1, 0), (1, 1), (0, 1))): l[uv].uv = (1 - c[0], c[1]) if miroir else c
    return lie(bm, m)
def ogive(x, l, z0, zi, za, n=12):                   # une ouverture en arc brisé
    a, h = l / 2, za - zi; c = (h * h - a * a) / (2 * a); R = c + a; t = math.atan2(h, c); g = [(x - a, z0)] + [(x + c - R * math.cos(t * i / n), zi + R * math.sin(t * i / n)) for i in range(n + 1)]; return g + [(2 * x - p, q) for p, q in g[::-1][1:]]
def cercle(x, z, r, n=28): return [(x + r * math.cos(TAU * i / n), z + r * math.sin(TAU * i / n)) for i in range(n)]
def lobes(x, z, r, k=6, n=10):                       # une rose à k lobes
    d, q = r * 0.58, r * 0.40; L = []
    for i in range(k):
        a = TAU * i / k + math.pi / 2
        for j in range(n + 1): b = a - 1.75 + 3.5 * j / n; L.append((x + d * math.cos(a) + q * math.cos(b), z + d * math.sin(a) + q * math.sin(b)))
    return L
def moulure(x, l, z0, zi, za, y, r, m="pierre_l", e=0.0): tube([(a, y, b) for a, b in ogive(x, l + 2 * e, z0, zi, za + e * 1.25)], r, m)
def lame(bm, mt, h, l, boucle=.30, nu=6, nt=9):       # une feuille à crochet, comme aux chapiteaux du XIIIe siècle : elle monte contre la corbeille, s'élargit, se resserre, et son bout se roule en bourgeon vers nous. Dans son repère : z monte, −y vient vers nous
    R = []; q = boucle * h
    for i in range(nt + 1):
        t = i / nt; w = l * (.46 + .50 * math.sin(math.pi * min(1, t / .62)) ** .8 if t < .62 else .46 - .30 * (t - .62)) * (1 + .13 * math.cos(t * 21)); rg = []
        if t < .62: a = t / .62; py, pz = -.20 * h * a ** 2.4, h * .82 * a
        else: a = (t - .62) / .38 * 2.6; py, pz = -.20 * h - q * .60 * (1 - math.cos(a)), h * .82 + q * .55 * math.sin(a)
        for k in range(nu + 1): u = 2 * k / nu - 1; rg.append(bm.verts.new(mt @ Vector((u * w / 2, py + (.085 * h * u * u - .040 * h * math.exp(-(u / .15) ** 2)), pz))))
        R.append(rg)
    for a, b in zip(R, R[1:]): [bm.faces.new((a[k], a[k + 1], b[k + 1], b[k])) for k in range(nu)]
    g = min(q * .62, l * .34); [bmesh.ops.create_icosphere(bm, subdivisions=2 if not dx else 1, radius=g * f, matrix=mt @ Matrix.Translation((dx * g, -.20 * h - q * .72 + (.25 * g if dx else 0), h * .80 + dz * g))) for dx, dz, f in ((0, 0, 1), (.72, .22, .66), (-.72, .22, .66), (.42, -.62, .56), (-.42, -.62, .56))]
def feuilles(x, y, z, r, n=10, h=0.42, m="pierre_l"):   # le chapiteau : la corbeille, deux rangs de crochets, un tailloir mouluré
    tour([(r * 0.98, z - 0.10), (r * 1.08, z - .06), (r * 1.10, z - .02), (r * 1.02, z + 0.03), (r * 1.00, z + h * 0.35), (r * 1.16, z + h * .86), (r * 1.22, z + h), (r * 1.36, z + h + 0.02), (r * 1.44, z + h + 0.07), (r * 1.40, z + h + 0.12), (r * 1.46, z + h + 0.18)], m, x, y, 20)
    if MODE == "maille": return
    bm = bmesh.new()
    for k in range(2):
        for i in range(n): a = TAU * (i + k * 0.5) / n; lame(bm, Matrix.Translation((x + r * 1.0 * math.cos(a), y + r * 1.0 * math.sin(a), z + (.02 if not k else h * .16))) @ Matrix.Rotation(a + math.pi / 2, 4, 'Z'), h * (.62 if not k else .88), TAU * r / n * (1.05 if not k else .92), .26 if not k else .30)
    lie(bm, m, lisse=True)
def fleuron(mt, r, m, n=6, c=None, r0=0.0):                    # une rosace de feuilles : clefs de voûte, frises. Tournée vers −y de son repère
    bm = bmesh.new(); [lame(bm, mt @ Matrix.Rotation(TAU * i / n, 4, 'Y') @ Matrix.Translation((0, 0, r0 + r * .10)), r * .95, (r0 * .8 + r) * 6.0 / n * .92, .20, 4, 7) for i in range(n)]; o = lie(bm, m, lisse=True); q = mt @ Vector((0, -r * .10, 0)); r0 or boule(q.x, q.y, q.z, r * .24, c or m, n=8); return o
def base(x, y, r): tour([(r * 1.5, 0), (r * 1.5, 0.30), (r * 1.36, 0.36), (r * 1.36, 0.62), (r * 1.22, 0.70), (r * 1.26, 0.78), (r * 1.05, 0.88)], "pierre_l", x, y, 8)
def pile(x, y, r, haut, front=(0, -1), zc=None):       # le pilier cantonné : un noyau, quatre colonnes engagées
    base(x, y, r); zc = zc or Z["imposte"]; cyl(x, y, 0.8, min(haut, zc), r * 0.74, "pierre_l", 18)
    for i in range(4): a = i * math.pi / 2; cyl(x + r * 0.80 * math.cos(a), y + r * 0.80 * math.sin(a), 0.8, min(haut, zc), r * 0.25, "pierre_l", 10)
    if haut >= zc: feuilles(x, y, zc - 0.62, r * 0.80, 12, 0.5)
# 2026-12-25 — LES STATUES viennent de `statues.py` (sculptées à part, <dossier>/st) : neuf figures, chacune reconnaissable à ce qu'elle tient. En `maille`, la même en 2 700 facettes.
import numpy as np
SCULPT = {}; APOTRES = {**{("n", x): q for x, q in zip((39, 33, 27, 21, 15, 9), ("pierre", "andre", "jacques", "jean", "thomas", "jacquesm"))}, **{("s", x): q for x, q in zip((39, 33, 27, 21, 15, 9), ("paul", "philippe", "barthelemy", "matthieu", "simon", "jude"))}, ("n", 62): "reine", ("s", 62): "christ"}      # pourquoi eux, et là : `statues.py`, « L'ICONOGRAPHIE »
PROPHETES = ("isaie", "jeremie", "ezechiel", "daniel"); PIERRE_ = {k: "statue" for k in range(6)}
def statue(x, y, z, h, qui, coul=None, mir=False):               # une figure, les pieds en z, tournée vers −Y
    c = {9: "statue", **({6: "p_oeil", 7: "p_sclere", 8: "p_levre"} if coul else {i: "statue" for i in (6, 7, 8)}), **(coul or PIERRE_)}; q = "b" if MODE == "maille" else "h"      # 2026-12-26 : une statue peinte a les yeux et les lèvres peints
    cle = (qui, tuple(sorted(coul.items())) if coul else 0)
    if cle not in SCULPT:
        a = np.load(os.path.join(OUT, "st", f"statue-{qui}.npz")); L_ = []; v_, t_ = a[q + "v"].astype(np.float64), a[q + "t"]; n_ = np.cross(v_[t_[:, 1]] - v_[t_[:, 0]], v_[t_[:, 2]] - v_[t_[:, 0]]); N_ = np.zeros_like(v_); [np.add.at(N_, t_[:, i], n_) for i in range(3)]; N_ /= np.linalg.norm(N_, axis=1)[:, None] + 1e-12      # les normales de la figure ENTIÈRE : calculées par couleur, chaque limite de couleur faisait une arête
        M_ = a[q + "m"].copy()
        if qui == "ange": g = v_[t_].mean(1); M_[(M_ == 5) & ((np.abs(g[:, 0]) > .165) | (g[:, 1] > .085) | (g[:, 2] < 1.42))] = 9      # ses ailes ont la matière de ses cheveux ; elles gardent la pierre, eux non
        for m in dict.fromkeys(c.values()):
            k = np.isin(M_, [i for i, n in c.items() if n == m]); t = a[q + "t"][k]
            if not len(t): continue
            u, inv = np.unique(t, return_inverse=True); v = a[q + "v"][u]; t = inv.reshape(-1, 3).astype(np.int32); me = bpy.data.meshes.new(f"st-{qui}-{m}"); me.vertices.add(len(v)); me.vertices.foreach_set("co", v.astype(np.float32).ravel()); me.loops.add(len(t) * 3); me.loops.foreach_set("vertex_index", t.ravel()); me.polygons.add(len(t)); me.polygons.foreach_set("loop_start", np.arange(0, len(t) * 3, 3, dtype=np.int32)); me.update(calc_edges=True); me.validate(); me.polygons.foreach_set("use_smooth", np.ones(len(me.polygons), bool)); me.materials.append(M[m]); len(me.vertices) == len(u) and me.normals_split_custom_set_from_vertices(N_[u].tolist()); L_.append(me)
        SCULPT[cle] = L_
    for me in SCULPT[cle]: o = ajoute(bpy.data.objects.new("st", me)); o.matrix_basis = Matrix.Translation((x, y, z)) @ Matrix.Scale(h / 2.0, 4) @ (Matrix.Scale(-1, 4, (1, 0, 0)) if mir else Matrix.Identity(4))
def pan(O, ux, ep, C, m, un=None):                    # un contour plan (u, z) dressé n'importe où, avec son épaisseur
    ux = Vector(ux).normalized(); un = Vector((ux.y, -ux.x, 0)); bm = bmesh.new(); f = [bm.verts.new(Vector(O) + ux * a + Vector((0, 0, b))) for a, b in C]; g = [bm.verts.new(Vector(O) + ux * a + Vector((0, 0, b)) - un * ep) for a, b in C]; bm.faces.new(f); bm.faces.new(g[::-1]); k = len(C); [bm.faces.new((f[(i + 1) % k], f[i], g[i], g[(i + 1) % k])) for i in range(k)]; bmesh.ops.recalc_face_normals(bm, faces=bm.faces); return lie(bm, m)
def socle(x, y, z, r, m="pierre_l"):                  # le culot de Reims : six pans, une arcature brisée sur chacun, un bouquet de feuilles dessous
    if MODE == "maille": tour([(r * .22, z - r * 1.75), (r * .82, z - r * .40), (r, z)], m, x, y, 8); return
    tour([(r * .10, z - r * 1.95), (r * .26, z - r * 1.80), (r * .34, z - r * 1.55), (r * .52, z - r * 1.10), (r * .74, z - r * .72), (r * .80, z - r * .62)], m, x, y, 12); S6 = [(x + r * .93 * math.cos(TAU * (i + .5) / 6), y + r * .93 * math.sin(TAU * (i + .5) / 6)) for i in range(6)]; tour([(r * .80, z - r * .66), (r * .80, z - r * .12)], "pierre_o", x, y, 6, a0=TAU / 12); tour([(r * .96, z - r * .16), (r * 1.06, z - r * .10), (r * 1.06, z - .012), (r * 1.0, z)], m, x, y, 6, a0=TAU / 12); bm = bmesh.new(); [lame(bm, Matrix.Translation((x + r * .36 * math.cos(a), y + r * .36 * math.sin(a), z - r * 1.52)) @ Matrix.Rotation(a + math.pi / 2, 4, 'Z') @ Matrix.Rotation(.45, 4, 'X'), r * .92, r * .50, .28) for a in (TAU * i / 7 for i in range(7))]; lie(bm, m, lisse=True)
    for i in range(6):
        a, b = Vector((*S6[i], 0)), Vector((*S6[(i + 1) % 6], 0)); l = (b - a).length; u = (b - a) / l; h = r * .56; z0 = z - r * .68
        for k in range(2): w = l / 2; o_ = ogive(w / 2, w * .72, 0, h * .30, h * .72, 5); pan(a + u * (w * k) + Vector((0, 0, z0)), u, .035, [(0, 0), (o_[0][0], 0)] + o_[1:-1] + [(o_[-1][0], 0), (w, 0), (w, h), (0, h)], m)
def dais(x, y, z, r, h, m="pierre_l"):                # le dais : six gâbles, des pinacles aux angles, une flèche à crochets
    if MODE == "maille": tour([(r * .94, z), (r * 1.02, z + r * .55), (r * .62, z + r * .9), (r * .40, z + h * .42), (0.0, z + h)], m, x, y, 6); return
    S6 = [Vector((x + r * math.cos(TAU * (i + .5) / 6), y + r * math.sin(TAU * (i + .5) / 6), 0)) for i in range(6)]; tour([(r * .84, z + r * .30), (r * .86, z + r * .62), (r * .60, z + r * .84), (r * .46, z + r * 1.05), (r * .40, z + r * 1.4), (0.012, z + h * .96)], m, x, y, 6, a0=TAU / 12); tour([(0.0, z + r * .26), (r * .80, z + r * .28), (r * .84, z + r * .34)], "pierre_o", x, y, 6, a0=TAU / 12)
    for i in range(6):
        a, b = S6[i], S6[(i + 1) % 6]; l = (b - a).length; u = (b - a) / l; o_ = ogive(l / 2, l * .70, 0, r * .16, r * .46, 6); pan(a + Vector((0, 0, z)), u, .04, [(0, 0), (o_[0][0], 0)] + o_[1:-1] + [(o_[-1][0], 0), (l, 0), (l, r * .50), (l * .5, r * 1.15), (0, r * .50)], m); c = (a + b) / 2; boule(c.x, c.y, z + r * 1.18, r * .085, m, (1, 1, 1.4), 6); tour([(r * .10, z - r * .10), (r * .115, z + .02), (r * .085, z + r * .06), (r * .085, z + r * .72), (r * .12, z + r * .78), (r * .07, z + r * .84), (0, z + r * 1.42)], m, a.x, a.y, 6)
        for k in range(6): q = .30 + k * .11; e = TAU * (i + .5) / 6; R_ = r * .40 * (1 - q) / (1 - r * 1.4 / h) + .02; boule(x + R_ * math.cos(e), y + R_ * math.sin(e), z + h * q + .06, r * .060, m, (1, 1, .8), 5)
    boule(x, y, z + h, r * .13, m, (1, 1, 1.3), 6)
FEUX = []                                              # où brûle chaque flamme : [x, y, z du bas, rayon] — le jeu les anime (`feux`, nefMonde.js)
def cierge(x, y, z, h, r=0.055):                      # 2026-12-25 — « les cierges + réalistes » : un fût un peu irrégulier, le godet de cire fondue au sommet, des coulures qui finissent en goutte, la mèche noire et courbe
    FEUX.append((x, y, z + h, r))
    if MODE == "maille": _tour([(0.0, z), (r, z), (r, z + h), (0.0, z + h)], "cire", x, y, 10); return      # `_tour`, pas `tour` : l'allégé jette ce qui fait moins de 5 cm de rayon, et un cierge absent du volume se peint, transparent, sur ce qui est derrière lui (2026-12-25). Les flammes ondulent : c'est le jeu qui les peint. Ici elles éclairent encore, sans se montrer (`visible_camera`)
    al = random.Random(int(x * 971 + y * 1319 + z * 77)); a0 = al.uniform(0, TAU); tour([(r * 1.05, z), (r * 1.01, z + h * .25), (r * .985, z + h * .7), (r * .97, z + h - r * .8), (r * 1.0, z + h - r * .22), (r * .97, z + h - r * .04), (r * .88, z + h + r * .03), (r * .76, z + h - r * .08), (r * .50, z + h - r * .24), (0.0, z + h - r * .28)], "cire", x, y, 22)
    for i in range(al.choice((4, 5, 6))):
        a, L_, e = a0 + i * 2.4 + al.uniform(-.4, .4), min(h * .85, r * al.uniform(2.2, 11)), r * al.uniform(.085, .15); P_ = [(r * (.93 if not k else 1.0) + e * .25, a + .10 * math.sin(k * 1.3 + i), z + h + r * .02 - L_ * k / 7) for k in range(8)]; tube([(x + q * math.cos(b), y + q * math.sin(b), c) for q, b, c in P_], e, "cire"); q, b, c = P_[-1]; boule(x + q * math.cos(b), y + q * math.sin(b), c, e * 1.45, "cire", (1, 1, 1.5), 8); boule(x + r * .92 * math.cos(a), y + r * .92 * math.sin(a), z + h - r * .06, e * 1.5, "cire", (1, 1, .8), 6)
    t = al.uniform(0, TAU); tube([(x, y, z + h - r * .30), (x, y, z + h + r * .25), (x + r * .07 * math.cos(t), y + r * .07 * math.sin(t), z + h + r * .55), (x + r * .20 * math.cos(t), y + r * .20 * math.sin(t), z + h + r * .74)], max(.0022, r * .045), "noir"); tour([(0.0, z + h + r * .35), (r * .55, z + h + r * 1.3), (r * .40, z + h + r * 2.6), (0.0, z + h + r * 4.2)], "flamme", x, y, 8)
def groupe(nom, f): DANS[0] = nom; f(); DANS[0] = None
def pose(modele, nom, mt):                            # une copie liée d'un groupe entier
    for o in G[modele]: c = o.copy(); c.matrix_world = mt @ o.matrix_basis; S.objects.link(c); G.setdefault(nom, []).append(c)
tr = lambda x, y, z=0: Matrix.Translation((x, y, z)); MIR = Matrix.Scale(-1, 4, (0, 1, 0))

# 2026-12-25 — LE MÊME BÂTIMENT EN LÉGER (`maille`) : ce que le jeu garde pour calculer la vue en 3D de n'importe où (`components/ferme/nefMonde.js`). Les couleurs viennent des panoramas ; il ne
# reste donc ici que les volumes, avec moins de facettes, et sans les ornements plus petits qu'une main.
if MODE == "maille":
    _tour, _boule, _lie = tour, boule, lie
    def tour(prof, m, x=0, y=0, n=20, plis=0, k=0.0, a0=0.0, ang=TAU, ky=1.0):
        r = max(q[0] for q in prof); return None if r < 0.05 else _tour(prof, m, x, y, min(n, 14 if r > 0.5 else 10 if r > 0.2 else 6), 0, 0.0, a0, ang, ky)
    def boule(x, y, z, r, m, k=(1, 1, 1), n=10): return None if r * max(k) < 0.13 else _boule(x, y, z, r, m, k, 4 if r < 0.4 else 6)
    def lie(bm, m, lisse=False, bis=0.0): return _lie(bm, m, lisse, 0.0)
    _tube, _plaque = tube, plaque
    def tube(Q, r, m, ferme=False, res=2): return None if r < 0.045 else _tube(Q[::2] + ([] if len(Q) % 2 or ferme else [Q[-1]]) if len(Q) > 12 else Q, r, m, ferme, 0)
    def plaque(ext, trous, y, ep, m, bis=0.0): return _plaque(ext, trous, y, ep, m, 0.0)
# ─── UNE TRAVÉE ──────────────────────────────────────────────────────────────
ZI, ZA, ZB, ZT, F0, F1, ZN, ZC, ZM = Z["imposte"], Z["arc"], Z["bandeau"], Z["trif"], Z["haut0"], Z["haut1"], Z["naissance"], Z["clef"], Z["mur"]
def travee(L=T, v=0, tri=4):                         # le mur du vaisseau : arcade, triforium, fenêtre haute ; X de 0 à L
    def f():
        m, l = L / 2, L - 1.75; ar = ogive(m, l, 0, ZI, ZA, 14); lf = min(4.3, L - 1.5); fe = ogive(m, lf, F0, F1 - lf * 0.95, F1, 14); tw = l / tri; tf = [ogive(m - l / 2 + (i + 0.5) * tw, tw * 0.70, ZB + 0.42, ZT - 1.0, ZT - 0.34, 6) for i in range(tri)]
        plaque([(0, 0)] + ar + [(L, 0), (L, ZM), (0, ZM)], tf + [fe], 0, 1.2, "pierre"); boite(0, L, 0.62, 0.72, ZB, ZT, "pierre_o"); boite(0.02, L - 0.02, -0.55, 0.55, ZM, ZM + 0.05, "coupe")
        for e, r, y in ((0.16, 0.13, -0.62), (0.46, 0.10, -0.62), (-0.14, 0.12, -0.36), (-0.16, 0.10, 0.0), (0.16, 0.13, 0.62)): moulure(m, l, ZI - 0.2, ZI, ZA, y, r, e=e)
        for z, h, d in ((ZB - 0.12, 0.22, 0.20), (ZT + 0.12, 0.24, 0.22)): boite(0, L, -0.6 - d, -0.55, z, z + h, "pierre_l", 0.05)
        [fleuron(Matrix.Translation((0.21 + i * 0.42, -0.64, ZB - 0.27)), 0.17, "pierre_l", 5) for i in range(int(L / 0.42))] if MODE != "maille" else boite(0, L, -0.68, -0.55, ZB - .40, ZB - .12, "pierre_l")
        for i in range(tri + 1): x = m - l / 2 + i * tw; cyl(x, -0.50, ZB + 0.40, ZT - 1.0, 0.085, "pierre_l", 8); boule(x, -0.50, ZT - 0.95, 0.15, "pierre_l", (1, 1, 0.8), 5)
        for i in range(tri): moulure(m - l / 2 + (i + 0.5) * tw, tw * 0.74, ZT - 1.0, ZT - 1.0, ZT - 0.32, -0.58, 0.05)
        # le remplage : deux lancettes sous une rose à six lobes, comme à Reims
        a = lf / 2; ll = a - 0.42; zr = F1 - lf * 0.62; r = a * 0.62; la = [ogive(m + s * a / 2, ll, F0 + 0.25, zr - r - ll * 0.55, zr - r * 0.72, 8) for s in (-1, 1)]; plaque(ogive(m, lf + 0.1, F0, F1 - lf * 0.95, F1 + 0.05, 14), la + [lobes(m, zr, r)], 0.10, 0.22, "pierre_l")
        for s in (-1, 1): carreau(m + s * a / 2 - ll / 2 - 0.05, m + s * a / 2 + ll / 2 + 0.05, F0 + 0.2, zr - r * 0.70, 0.10, f"h{(v + (s > 0)) % 3}"); moulure(m + s * a / 2, ll, F0 + 0.25, zr - r - ll * 0.55, zr - r * 0.72, -0.04, 0.05)
        carreau(m - r, m + r, zr - r, zr + r, 0.11, "petite"); tube([(p, -0.04, q) for p, q in cercle(m, zr, r * 1.06)], 0.06, "pierre_l", True); moulure(m, lf, F0, F1 - lf * 0.95, F1, -0.60, 0.10, e=0.05); boite(m - a, m + a, -0.75, 0.0, F0 - 0.16, F0 + 0.04, "pierre_l", 0.04)
    return f
def colonne():                                        # au droit d'une pile : le pilier, le faisceau qui file jusqu'à la voûte, la statue sous son dais
    pile(0, 0, 0.85, 99); feuilles(0, -0.72, ZI - 0.62, 0.34, 8, 0.5)
    for d, r in ((0, 0.20), (-0.34, 0.12), (0.34, 0.12)): cyl(d, -0.66 - (0.10 if not d else 0), ZI, ZN - 0.5, r, "pierre_l", 10)
    for d, r in ((0, 0.26), (-0.34, 0.17), (0.34, 0.17)): feuilles(d, -0.70, ZN - 0.72, r, 7, 0.4)
    for s in (-1, 0, 1): tube([(s * 0.3, -0.8, ZN - 0.2), (s * 0.42, -0.86, ZN + 1.2), (s * 0.7, -0.98, ZN + 2.6)], 0.15, "pierre_l")
_P = lambda robe, manteau, doublure, chev: {0: "p_" + doublure, 1: "p_chair", 2: "p_" + robe, 3: "p_" + manteau, 4: "p_or", 5: "p_" + chev}
COULS = {("n", 62): _P("blanc", "azur", "rouge", "brun"), ("s", 62): _P("blanc", "rouge", "blanc", "brun")}      # la Vierge reine et le Christ, de part et d'autre de l'autel
# 2026-12-26 — LE RESTE DES STATUES. Guillaume : « peindre le reste des statues (ange qui garde la couleur de la pierre pour les ailes). Il faut pas trop détailler les visages, seulement un travail de peinture ». Rien n'est resculpté. Les couleurs que la
#   peinture leur donne d'habitude, quand il y en a : Pierre le bleu et le jaune, Paul et Jean le manteau rouge sur la robe verte, André le manteau vert, Marie le manteau bleu sur la robe rouge, Catherine le rouge des martyrs. Nicolas n'est pas
#   martyr : sa chasuble est verte, la couleur de la plus grande partie de l'année. Jamais deux manteaux pareils côte à côte, ni face à face.
VETUS = dict(pierre=_P("ocre", "azur", "blanc", "gris"), andre=_P("blanc", "vert", "ocre", "gris"), jacques=_P("ocre", "prune", "blanc", "brun"), jean=_P("vert", "rouge", "blanc", "ocre"), thomas=_P("blanc", "azur", "ocre", "brun"), jacquesm=_P("ocre", "vert", "blanc", "brun"),
             paul=_P("vert", "rouge", "blanc", "brun"), philippe=_P("blanc", "prune", "ocre", "brun"), barthelemy=_P("rouge", "blanc", "ocre", "brun"), matthieu=_P("ocre", "azur", "blanc", "gris"), simon=_P("blanc", "vert", "ocre", "gris"), jude=_P("azur", "rouge", "blanc", "brun"),
             ange=_P("blanc", "vert", "ocre", "ocre"), vierge=_P("rouge", "azur", "blanc", "brun"), catherine=_P("azur", "rouge", "blanc", "ocre"), nicolas=_P("blanc", "vert", "rouge", "gris"))
peinte = lambda q: (q, VETUS[q])
HAUT = [[_P("ocre", "vert", "blanc", "brun"), _P("rouge", "azur", "ocre", "gris"), _P("vert", "blanc", "ocre", "brun"), _P("azur", "rouge", "blanc", "gris")], [_P("vert", "rouge", "blanc", "gris"), _P("azur", "blanc", "ocre", "brun"), _P("ocre", "azur", "blanc", "brun"), _P("blanc", "vert", "ocre", "gris")]]      # les deux rangs du haut de la façade
# 2026-12-26 — À L'ENTRÉE, LA COULEUR (Guillaume : « à l'entrée y a bcp de statues qui doivent être peintes », « pas toutes ») : les deux rangs du bas du revers de la façade, saint Jean-Baptiste et sainte Barbe. Les deux rangs du haut restent en pierre : la couleur est
# à hauteur d'yeux. Au premier rang les quatre grands prophètes, un par niche (`E`, dans le jeu, les raconte) ; au second, quatre des douze petits, sur les mêmes figures vêtues autrement. Chacun son manteau, jamais deux pareils côte à côte. (Depuis, il a demandé « le reste des statues » : les deux rangs du haut sont peints aussi, `HAUT`.)
OUEST = [[("isaie", _P("rouge", "azur", "blanc", "gris")), ("jeremie", _P("blanc", "vert", "ocre", "gris")), ("ezechiel", _P("azur", "rouge", "blanc", "gris")), ("daniel", _P("vert", "blanc", "ocre", "brun"))],
         [("ezechiel", _P("azur", "blanc", "ocre", "brun")), ("daniel", _P("blanc", "rouge", "ocre", "ocre")), ("isaie", _P("ocre", "vert", "blanc", "gris")), ("jeremie", _P("rouge", "azur", "blanc", "gris"))]]      # pas de manteau ocre : contre cette pierre, il disparaît
CHAPELLES = {"baptiste": _P("ocre", "rouge", "blanc", "brun"), "barbe": _P("blanc", "vert", "ocre", "ocre")}      # le poil de chameau sous le manteau rouge du martyr ; des teintes claires, le bas-côté est sombre
def saint(k):                                         # au sud, tout le pilier est posé en miroir : la figure, elle, garde sa bonne main (`mir`)
    def f(): socle(0, -1.18, ZI + 1.4, 0.44); statue(0, -1.20, ZI + 1.4, 2.35, APOTRES[k], COULS.get(k) or VETUS[APOTRES[k]], mir=k[0] == "s"); dais(0, -1.14, ZI + 4.15, 0.46, 2.3)
    return f
def basse(k, tableau=False, porte=None):              # le mur du bas-côté : une verrière de la vallée, ce qu'on y accroche dessous
    def f():
        m = T / 2; v = PL["VITRAUX"][k]; l, a, b = v["l"], v["z0"], v["z1"]; tr_ = [ogive(m, l, a, b - l * 0.8, b, 14)]
        if porte is not None: tr_.append(ogive(porte, 1.25, -0.02, 1.75, 2.55, 8))
        plaque([(0, 0), (T, 0), (T, ZA + 1), (0, ZA + 1)], tr_, 0.5, 1.0, "pierre"); carreau(m - l / 2, m + l / 2, a, b, 0.32, f"v{k}"); moulure(m, l, a, b - l * 0.8, b, -0.02, 0.10, e=0.04); moulure(m, l, a, b - l * 0.8, b, -0.04, 0.07, e=0.30); boite(m - l / 2 - 0.2, m + l / 2 + 0.2, -0.16, 0.1, a - 0.2, a, "pierre_l", 0.04); tube([(m, 0.26, a), (m, 0.26, b)], 0.045, "fer"); [tube([(m - l / 2, 0.26, a + (b - a) * q), (m + l / 2, 0.26, a + (b - a) * q)], 0.035, "fer") for q in (0.25, 0.5, 0.75)]
        boite(0, T, -0.12, 0, 0, 0.35, "pierre_l", 0.04)
        for x, q in ((0, 1), (T, .965)): cyl(x, -0.12, 0.3, ZI, 0.20 * q, "pierre_l", 10); feuilles(x, -0.12, ZI - 0.5, 0.22 * q, 7, 0.4)      # deux travées, deux fois la même colonne au même endroit : exactement confondues, elles se faisaient de l'ombre et une facette sortait noire (2026-12-25)
        if tableau: t = PL["TABLEAUX"][0]; w, h, z = t["w"], t["h"], t["z"]; boite(m - w / 2 - .02, m + w / 2 + .02, -0.10, 0, z - h / 2, z + h / 2, "noir"); [boite(m + s * (w / 2 + 0.07) - 0.08, m + s * (w / 2 + 0.07) + 0.08, -0.2, 0, z - h / 2 - 0.12, z + h / 2 + 0.1, "or", 0.03) for s in (-1, 1)]; boite(m - w / 2 - 0.2, m + w / 2 + 0.2, -0.22, 0, z - h / 2 - 0.16, z - h / 2, "or", 0.03); moulure(m, w + 0.14, z + h / 2, z + h / 2, z + h / 2 + 0.36, -0.14, 0.055, "or"); [cyl(m + s * (w / 2 + 0.07), -0.12, z + h / 2, z + h / 2 + 0.42, 0.045, "or", 6) for s in (-1, 1)]
        if porte is not None: boite(porte - 0.62, porte + 0.62, 0.16, 0.24, 0, 2.5, "chene"); [boite(porte + q - 0.015, porte + q + 0.015, 0.13, 0.17, 0, 2.4, "noyer") for q in (-0.4, -0.2, 0, 0.2, 0.4)]; [boite(porte - 0.55, porte + 0.3, 0.11, 0.16, z, z + 0.09, "fer") for z in (0.5, 1.6)]; moulure(porte, 1.25, 0, 1.75, 2.55, -0.04, 0.08, e=0.06); boule(porte + 0.42, 0.08, 1.15, 0.06, "laiton")
    return f

# ─── LES GRANDES PORTES ──────────────────────────────────────────────────────
# 2026-12-27 — Guillaume : « améliorer les portes en bois de l'église vues de l'intérieur par 3D ». Les deux portails n'étaient qu'un panneau uni, et à l'ouest les deux vantaux ouverts, coupés à un mètre pour la vue du dessus, traînaient devant.
# REGARDÉ (Wikimedia Commons, « Nantes Cathedral west portal doors interior ») : le revers d'une grande porte est une charpente, pas un décor : planches debout, traverses, écharpes en croix de Saint-André, et dans chaque vantail un guichet, la
#   petite porte de tous les jours, avec ses pentures et sa serrure. Dehors (Gannat, XIIIe siècle, Victoria and Albert Museum ; Notre-Dame de Paris), les pentures de fer forgé se roulent en volutes.
# À L'OUEST le portail est OUVERT, comme vu du dessus : les vantaux entiers, rabattus dans la nef, et dans l'arche un tambour de chêne à petites portes. AU SUD il est fermé : on en voit le revers.
def haut_ogive(l, zi, za): a, h = l / 2, za - zi; c = (h * h - a * a) / (2 * a); return lambda d: zi + math.sqrt(max(0, (c + a) ** 2 - (c + min(a, abs(d))) ** 2))      # la hauteur de l'arc à `d` du milieu
def bois_(x0, x1, z0, z1, y, ep, m, haut=None, bis=0.0, n=6):      # une pièce de bois dressée ; `haut(x)` : l'arc qui la coupe
    f = (lambda x: min(z1, haut(x))) if haut else (lambda x: z1); return plaque([(x0, z0), (x1, z0)] + [(x1 + (x0 - x1) * i / n, max(z0 + .01, f(x1 + (x0 - x1) * i / n))) for i in range(n + 1)], [], y, ep, m, bis)
def biais(xa, za, xb, zb, w, y, ep, m): l = math.hypot(xb - xa, zb - za); u, v = -(zb - za) / l * w / 2, (xb - xa) / l * w / 2; plaque([(xa - u, za - v), (xb - u, zb - v), (xb + u, zb + v), (xa + u, za + v)], [], y, ep, m, .008)      # une écharpe
def volute(x, z, r, sx, sz, y, e=.017):              # une tige forgée : elle quitte la bande, s'en écarte, et s'enroule de plus en plus serré jusqu'à un bouton
    P_ = [(x, z)]
    for i in range(34): t = (i + .5) / 34; a = .42 + 8.4 * t ** 2.5; P_.append((P_[-1][0] + sx * math.cos(a) * r * .118, P_[-1][1] + sz * math.sin(a) * r * .118))
    tube([(a, y, b) for a, b in P_], e, "fer"); boule(P_[-1][0], y, P_[-1][1], e * 1.5, "fer", n=6)
def penture(x0, x1, z, y, w=.10):                     # la bande, ses volutes par paires (une grande vers la pointe, une petite en retour), sa pointe fourchue, ses clous
    l = x1 - x0; g = 1 if l > 0 else -1; grand = abs(l) > 1; boite(*sorted((x0, x1 - g * .10)), y - .013, y + .013, z - w / 2, z + w / 2, "fer", .006); r = .30 if grand else .13; e = .018 if grand else .012
    for k in ((.12, .42, .72) if grand else (.42,)):
        for s in (-1, 1): volute(x0 + l * k, z + s * w * .42, r, g, s, y, e); volute(x0 + l * k - g * (.07 if grand else .04), z + s * w * .42, r * .46, -g, s, y, e * .85)
    [volute(x1 - g * .12, z + s * w * .22, r * .62, g, s, y, e) for s in (-1, 1)]; [boule(x0 + l * (k + .5) / 8, y - .004, z, .022, "fer") for k in range(8)]
def grand_vantail(xg, xm, haut, y, s, clef=False, dehors=False):      # du gond `xg` au milieu `xm` ; `s` : le côté du revers (−1 : vers −Y) ; `dehors` : l'autre face se voit aussi
    d = 1 if xm > xg else -1; l = abs(xm - xg); X = lambda u: xg + d * u; H_ = lambda q: (lambda x: haut(x) - q); lo = lambda a, b: (min(X(a), X(b)), max(X(a), X(b))); yr = y + s * .07; n = 7; aux = lambda f: y + s * f
    bois_(*lo(0, l), .04, 99, y, .05, "noyer", H_(.0), n=12)
    for k in range(n): bois_(*lo(l * k / n + .007, l * (k + 1) / n - .007), .04, 99, aux(.005 * (k * 5 % 3) - .004), .096, "chene_c" if k % 3 == 1 else "chene", H_(.004), .008)      # les planches, jamais tout à fait de niveau
    top = haut(X(.02))
    bois_(*lo(0, .15), .06, 99, aux(.075), .06, "chene", H_(.02), .01); bois_(*lo(l - .15, l), .06, 99, aux(.075), .06, "chene", H_(.02), .01)      # les montants
    R_ = [z for z in (.16, 2.42, 3.62, 4.86) if z < haut(X(l * .45)) - .3]
    for z in R_: b = l; a = 0 if z + .2 < top else next(l * i / 60 for i in range(61) if haut(X(l * i / 60)) > z + .24); bois_(*lo(a, b), z, z + .22, aux(.082), .075, "chene_c", None, .012); [boule(X(a + (b - a) * (i + .5) / 8), aux(.122), z + q, .021, "fer") for i in range(8) for q in (.06, .16)]
    zb, zh = R_[1] + .22, R_[2]; biais(X(.10), zb, X(l - .10), zh, .17, aux(.078), .06, "chene"); biais(X(l - .10), zb, X(.10), zh, .17, aux(.076), .055, "chene")      # la croix de Saint-André
    if len(R_) > 3: biais(X(.12), zh + .22, X(l - .12), R_[3], .15, aux(.076), .055, "chene")
    # le guichet, sa bâtie, ses pentures, sa serrure, sa poignée
    u0, u1 = l * .24, l * .24 + .92; [bois_(*lo(a, b), .38, 2.42, aux(.082), .075, "chene_c", None, .01) for a, b in ((u0 - .11, u0), (u1, u1 + .11))]; [bois_(*lo(u0 + .92 * k / 4 + .006, u0 + .92 * (k + 1) / 4 - .006), .40, 2.40, aux(.062), .03, "chene", None, .006) for k in range(4)]
    for z in (.72, 1.98): penture(X(u0 - .06), X(u0 + .66), z, aux(.088), .075)
    boite(*lo(u1 - .24, u1 + .04), *sorted((aux(.075), aux(.150))), 1.22, 1.42, "fer", .01); boule(X(u1 - .10), aux(.152), 1.30, .022, "laiton"); tube([(X(u1 - .34) + .062 * math.cos(q), aux(.115), 1.33 + .078 * math.sin(q)) for q in (TAU * i / 14 for i in range(14))], .013, "fer", True)
    if clef: tube([(X(l - .07), aux(.135), z) for z in (.10, 2.2)], .024, "fer"); [boite(*lo(l - .13, l - .01), *sorted((aux(.10), aux(.165))), z, z + .07, "fer", .006) for z in (.35, 1.1, 1.95)]; tube([(X(l - .07), aux(.135), 1.55), (X(l - .07), aux(.24), 1.55)], .02, "fer")      # le verrou, et son bouton
    for z in (.55, 2.95) + ((4.1,) if top > 4.3 else ()): boite(*lo(-.05, .34), *sorted((aux(.11), aux(.135))), z - .05, z + .05, "fer", .006); cyl(X(-.02), aux(.10), z - .11, z + .11, .045, "fer", 10)      # les gonds
    if dehors:
        for z in (.75, 2.15, 3.45): penture(X(.02), X(l - .16), z, y - s * .062, .12)
        cyl(X(l - .30), y - s * .075, 1.40, 1.44, .06, "laiton", 12); tube([(X(l - .30) + .085 * math.sin(q), y - s * .092, 1.33 - .09 * math.cos(q)) for q in (TAU * i / 16 for i in range(16))], .015, "laiton", True)
def tambour(l, zi, za, y):                            # l'arche fermée par une cloison de chêne : deux petites portes, deux panneaux, un tympan de remplages
    haut = haut_ogive(l, zi, za); a = l / 2; zt = 3.10; bois_(-a, a, 0, 99, y + .10, .05, "noyer", haut, n=24)
    LA = [(x, zt + .20, zt + .20 + h, zt + .72 + h) for x, h in ((-1.32, .50), (-.44, .98), (.44, .98), (1.32, .50))]; RO = [(0, 5.36, .37)] + [(q * .99, 4.92, .27) for q in (-1, 1)]
    plaque([(-a + .01, zt), (a - .01, zt)] + [(a - .01 - (2 * a - .02) * i / 24, max(zt + .1, haut(a - .01 - (2 * a - .02) * i / 24))) for i in range(25)], [ogive(x, .60, z0, z1, z2, 8) for x, z0, z1, z2 in LA] + [lobes(x, z, r, 4 if not x else 3, 8) for x, z, r in RO], y, .10, "chene", .014)
    for x, z0, z1, z2 in LA: carreau(x - .33, x + .33, z0 - .03, z2 + .03, y + .055, "lancette"); moulure(x, .60, z0, z1, z2, y - .062, .024, "chene_c", e=.03); boite(x - .34, x + .34, y - .10, y - .04, z0 - .07, z0 - .01, "chene_c", .012)
    for x, z, r in RO: carreau(x - r, x + r, z - r, z + r, y + .055, "petite"); tube([(p, y - .058, q) for p, q in cercle(x, z, r * 1.08, 26)], .024, "chene_c", True)
    tube([(q, y - .06, z) for q, z in ogive(0, l - .16, zt, zi, za - .12, 14)], .045, "chene_c"); boite(-.045, .045, y - .09, y - .02, zt, 4.86, "chene_c", .014)      # le tympan : quatre lancettes, trois roses, les nervures
    boite(-a, a, y - .16, y + .06, zt - .16, zt + .06, "chene_c", .02); boite(-a, a, y - .11, y + .06, zt - .24, zt - .16, "chene", .012); [boite(-a + .10 + (2 * a - .2) * i / 23 - .035, -a + .10 + (2 * a - .2) * i / 23 + .035, y - .20, y - .12, zt - .06, zt + .02, "chene", .008) for i in range(24)]      # la corniche et ses modillons
    for x in (-a + .08, -.98, .98, a - .08): boite(x - .08, x + .08, y - .08, y + .08, 0, zt - .2, "chene_c", .02); boite(x - .10, x + .10, y - .11, y + .08, 0, .30, "chene", .015)
    for s in (-1, 1):
        panneau = lambda x0, x1, z0, z1, arc=0: (plaque([(x0, z0), (x1, z0), (x1, z1), (x0, z1)], [ogive((x0 + x1) / 2, (x1 - x0) - .22, z0 + .12, z1 - .12 - arc, z1 - .11, 8) if arc else [(x0 + .11, z0 + .11), (x1 - .11, z0 + .11), (x1 - .11, z1 - .11), (x0 + .11, z1 - .11)]], y, .07, "chene", .01), [cyl(x0 + .11 + ((x1 - x0) - .22) * (q + .5) / 7, y + .068, z0 + .06, z1 - .05, ((x1 - x0) - .22) / 13, "chene_c" if q % 2 else "chene", 10) for q in range(7)])      # un panneau « à plis de serviette »
        x0, x1 = sorted((s * 1.06, s * (a - .16))); panneau(x0, x1, .30, 1.22); panneau(x0, x1, 1.26, 2.86, .34)
        x0, x1 = sorted((s * .012, s * .90)); panneau(x0, x1, .06, 1.08); panneau(x0, x1, 1.12, 2.86, .40); boite(x0 + .03, x1 - .03, y - .055, y - .03, .10, .32, "laiton", .004)
        boite(*sorted((s * .055, s * .125)), y - .055, y - .03, 1.02, 1.44, "laiton", .004); tube([(s * .09, y - .05, 1.10), (s * .09, y - .12, 1.13), (s * .09, y - .12, 1.33), (s * .09, y - .05, 1.36)], .014, "laiton"); [boite(*sorted((s * .86, s * .94)), y - .06, y - .02, z, z + .16, "fer", .004) for z in (.4, 1.5, 2.5)]

# ─── L'ORGUE EN NID D'HIRONDELLE ─────────────────────────────────────────────
def tuyau(x, y, z, h, r, m="etain"):
    tour([(0.02, z), (r * 0.5, z + h * 0.09), (r, z + h * 0.16), (r, z + h)], m, x, y, 12); boite(x - r * 0.55, x + r * 0.55, y - r * 1.02, y - r * 0.8, z + h * 0.165, z + h * 0.165 + r * 0.7, "noir"); tube([(x + r * math.cos(a), y + r * math.sin(a), z + h * 0.16) for a in (TAU * i / 12 for i in range(12))], r * 0.12, "or", True)
def orgue():                                          # X centré sur 0 ; le mur à y = −0,6 ; vers nous : −Y
    o = PL["ORGUE"]; z0, z1, l = o["z0"], o["z1"], o["l"]; zp = 13.35; R = 2.75; cy = -0.55; dc = lambda r, z, k=0.82: [(r * math.cos(a), cy + k * r * math.sin(a), z) for a in (math.pi + math.pi * i / 6 for i in range(7))]
    def coque(prof, m):                              # une corbeille à six pans
        bm = bmesh.new(); C = [[bm.verts.new(p) for p in dc(r, z)] for r, z in prof]
        for a, b in zip(C, C[1:]): [bm.faces.new((a[i], a[i + 1], b[i + 1], b[i])) for i in range(6)]
        bm.faces.new(C[-1]); return lie(bm, m)
    coque([(0.05, z0), (0.45, z0 + 0.3), (0.55, z0 + 0.75), (1.35, z0 + 1.35), (1.55, z0 + 1.6), (2.45, zp - 0.45), (R, zp - 0.2), (R, zp)], "bleu"); boule(0, cy - 0.02, z0 - 0.1, 0.26, "or", (1, 1, 1.3))
    for i in range(7): a = math.pi + math.pi * i / 6; tube([(r * math.cos(a), cy + 0.82 * r * math.sin(a), z) for r, z in ((0.08, z0), (0.47, z0 + 0.3), (0.57, z0 + 0.75), (1.37, z0 + 1.35), (1.57, z0 + 1.6), (2.47, zp - 0.45), (R + 0.03, zp - 0.2))], 0.07, "or")
    for r, z in ((0.57, z0 + 0.75), (1.57, z0 + 1.6), (R + 0.04, zp - 0.2), (R + 0.04, zp)): tube(dc(r, z), 0.075, "or")
def garde():                                         # la balustrade, devant l'organiste : panneaux peints et colonnettes d'or
    zp = 13.35; R = 2.72; cy = -0.55; C = [(R * math.cos(a), cy + 0.82 * R * math.sin(a)) for a in (math.pi + math.pi * i / 6 for i in range(7))]
    for i in range(6):
        (a, b), (c, d) = C[i], C[i + 1]; bm = bmesh.new(); v = [bm.verts.new(p) for p in ((a, b, zp), (c, d, zp), (c, d, zp + 0.95), (a, b, zp + 0.95))]; bm.faces.new(v); lie(bm, "rouge" if i % 2 else "bleu"); mx, my = (a + c) / 2, (b + d) / 2; n = Vector((mx, (my - cy), 0)).normalized() * 0.04; e = [(mx + n.x + 0.24 * math.cos(q) * (c - a) / math.hypot(c - a, d - b), my + n.y + 0.24 * math.cos(q) * (d - b) / math.hypot(c - a, d - b), zp + 0.48 + 0.24 * math.sin(q)) for q in (TAU * j / 10 + math.pi / 2 for j in range(10))]; e = [p if j % 2 == 0 else tuple(Vector((mx + n.x, my + n.y, zp + 0.48)) + (Vector(p) - Vector((mx + n.x, my + n.y, zp + 0.48))) * 0.42) for j, p in enumerate(e)]; bm = bmesh.new(); bm.faces.new([bm.verts.new(p) for p in e]); lie(bm, "or")
    for a, b in C: cyl(a, b, zp, zp + 1.02, 0.08, "or", 8)
    for z, r in ((zp + 0.04, 0.09), (zp + 0.98, 0.11)): tube([(a, b, z) for a, b in C], r, "or" if r < 0.1 else "chene_c")
def buffet():                                        # la montre : une tourelle ronde au centre, deux plates-faces, deux tourelles en tiers-point, deux volets peints
    zp = 13.35; y = -0.72; boite(-2.45, 2.45, y - 0.18, y + 0.3, zp, zp + 2.3, "chene", 0.05); boite(-0.95, 0.95, y - 0.24, y - 0.16, zp + 0.55, zp + 1.75, "noyer")
    for i in range(3): boite(-0.72, 0.72, y - 0.42 + i * 0.06, y - 0.2, zp + 0.72 + i * 0.14, zp + 0.79 + i * 0.14, "blanc")
    boite(-0.55, 0.55, y - 0.3, y - 0.24, zp + 1.22, zp + 1.7, "blanc"); boite(-2.6, 2.6, y - 0.34, y + 0.32, zp + 2.3, zp + 2.62, "rouge", 0.05); tube([(-2.6, y - 0.36, zp + 2.32), (2.6, y - 0.36, zp + 2.32)], 0.05, "or"); tube([(-2.6, y - 0.36, zp + 2.62), (2.6, y - 0.36, zp + 2.62)], 0.05, "or")
    zb = zp + 2.62; boite(-2.55, 2.55, y - 0.1, y + 0.32, zb, zp + 9.4, "noyer")
    def tourelle(cx, r, n, h, haut):
        tour([(r + 0.10, zb), (r + 0.16, zb + 0.10), (r + 0.10, zb + 0.22)], "or", cx, y - 0.05, 20)
        for i in range(n): a = math.pi + math.pi * (i + 0.5) / n; u = abs(i - (n - 1) / 2) / (n / 2); tuyau(cx + r * 0.86 * math.cos(a), y - 0.05 + r * 0.86 * math.sin(a), zb + 0.2, h * (1 - 0.13 * u), r * 0.92 * math.pi / n / 2)
        zt = zb + h + 0.35; tour([(r + 0.06, zt - 0.5), (r + 0.10, zt), (r + 0.26, zt + 0.15), (r + 0.26, zt + 0.36), (r + 0.05, zt + 0.42), (r * 0.8, zt + haut * 0.45), (r * 0.30, zt + haut * 0.7), (0.05, zt + haut)], "bleu", cx, y - 0.05, 12); tube([(cx + (r + 0.27) * math.cos(a), y - 0.05 + (r + 0.27) * math.sin(a), zt + 0.26) for a in (TAU * i / 20 for i in range(20))], 0.06, "or", True); boule(cx, y - 0.05, zt + haut + 0.05, 0.13, "or")
        for i in range(8): a = math.pi + math.pi * i / 7; tour([(0.07, zt + 0.36), (0.09, zt + 0.5), (0.0, zt + 0.95)], "or", cx + (r + 0.18) * math.cos(a), y - 0.05 + (r + 0.18) * math.sin(a), 6)
    tourelle(0, 0.82, 7, 6.6, 2.0); tourelle(-2.05, 0.56, 5, 5.2, 1.5); tourelle(2.05, 0.56, 5, 5.2, 1.5)
    for s in (-1, 1):                                 # deux étages de petits tuyaux entre les tourelles, et leur dentelle
        for et, (z, h) in enumerate(((zb + 0.12, 2.5), (zb + 3.05, 2.2))):
            for i in range(6): u = abs(i - 2.5) / 2.5; tuyau(s * (0.94 + i * 0.105), y - 0.2, z, h * (0.74 + 0.24 * u), 0.05)
            boite(s * 1.2 - 0.32, s * 1.2 + 0.32, y - 0.24, y - 0.1, z + h + 0.05, z + h + 0.2, "or", 0.02)
        for j in range(5): tube([(s * (0.95 + 0.13 * j), y - 0.24, zb + 5.6 + 0.2 * math.sin(j * 1.6)), (s * (1.0 + 0.13 * j), y - 0.26, zb + 5.95 + 0.14 * j)], 0.035, "or")
        x0 = s * 2.66; bm = bmesh.new(); v = [bm.verts.new(p) for p in ((x0, y - 0.1, zb + 0.2), (x0 + s * 1.25, y - 0.62, zb + 0.2), (x0 + s * 1.25, y - 0.62, zb + 5.6), (x0, y - 0.1, zb + 6.3))]; bm.faces.new(v if s > 0 else v[::-1]); lie(bm, "bleu")          # le volet ouvert, semé d'étoiles
        tube([(x0, y - 0.1, zb + 0.2), (x0 + s * 1.25, y - 0.62, zb + 0.2), (x0 + s * 1.25, y - 0.62, zb + 5.6), (x0, y - 0.1, zb + 6.3)], 0.05, "or", True)
        for i in range(9): u, q = (i * 0.37 + 0.18) % 0.8 + 0.1, 0.5 + i * 0.58; boule(x0 + s * 1.25 * u, y - 0.1 - 0.52 * u - 0.03, zb + q, 0.075, "or", (1, 0.4, 1), 4)

# ─── LE BRAS NORD : LA GRANDE ROSE ET L'HORLOGE ASTRONOMIQUE ─────────────────
def rose(im, zb, r, larg, haut=None, bas=0.0, trous=()):        # un mur de pignon percé d'une rose, centré en 0
    n = 12; m = haut or ZM + 0.4; plaque([(-larg / 2, bas), (larg / 2, bas), (larg / 2, m), (-larg / 2, m)], [cercle(0, zb, r, 64), *trous], 0.5, 1.0, "pierre"); carreau(-r, r, zb - r, zb + r, 0.42, im)
    for q, e in ((r + 0.02, 0.17), (r + 0.34, 0.12), (r + 0.62, 0.09), (r * 0.94, 0.10), (r * 0.60, 0.07), (r * 0.255, 0.10)): tube([(a, -0.04 if q > r * 0.95 else 0.20, b) for a, b in cercle(0, zb, q, 72)], e, "pierre_l", True)
    for i in range(n):
        a = TAU * i / n; c, s = math.cos(a), math.sin(a); tube([(r * 0.26 * c, 0.2, zb + r * 0.26 * s), (r * 0.94 * c, 0.2, zb + r * 0.94 * s)], 0.085, "pierre_l"); b = a + TAU / n / 2; tube([(p, 0.2, q) for p, q in cercle(r * 0.795 * math.cos(b), zb + r * 0.795 * math.sin(b), r * 0.152, 18)], 0.06, "pierre_l", True); boule(r * 0.60 * c, 0.14, zb + r * 0.60 * s, 0.14, "pierre_l")
def bras_nord():
    x = PL["ROSE"]["x"]; larg = PL["CROISEE"]["x1"] - PL["CROISEE"]["x0"]; n0 = len(G.get("fond", [])); r = PL["ROSE"]; rose("rose", r["z"], r["r"], larg); boite(-larg / 2, larg / 2, -0.32, 0, 13.7, 14.0, "pierre_l", 0.05)
    for i in range(9): q = (i - 4) * 1.14; tour([(0.02, 0)], "pierre_l") if False else None; moulure(q, 0.86, 11.7, 12.7, 13.45, -0.06, 0.07); cyl(q - 0.57, -0.10, 11.6, 12.7, 0.08, "pierre_l", 8); boite(q - 0.4, q + 0.4, -0.02, 0.02, 11.7, 13.1, "pierre_o")
    boite(-larg / 2, larg / 2, -0.26, 0, 11.35, 11.6, "pierre_l", 0.05); [cyl(s * (larg / 2 - 0.45), -0.3, 0, ZN, 0.3, "pierre_l", 12) for s in (-1, 1)]; [feuilles(s * (larg / 2 - 0.45), -0.3, ZN - 0.6, 0.32, 8, 0.45) for s in (-1, 1)]; boite(-larg / 2, larg / 2, -0.12, 0, 0, 0.35, "pierre_l", 0.04)
    for s in (-1, 1): socle(s * 4.05, -0.58, 4.5, 0.50); statue(s * 4.05, -0.62, 4.5, 2.5, *peinte("ange" if s < 0 else "vierge")); dais(s * 4.05, -0.52, 7.4, 0.52, 2.3)
    for o in G["fond"][n0:]: o.matrix_world = tr(x, Y(PL["BRAS"]["n"])) @ o.matrix_basis
def horloge():
    h = PL["HORLOGE"]; c, r = h["cadran"]["z"], h["cadran"]["r"]; n0 = len(G.get(DANS[0], [])); y = -1.05
    boite(-2.3, 2.3, y, -0.05, 0, 0.35, "pierre_l", 0.05); boite(-2.1, 2.1, y + 0.06, -0.05, 0.35, 2.9, "chene", 0.05); horl_cal(); boite(-2.3, 2.3, y - 0.12, -0.05, 2.9, 3.16, "or", 0.05)
    boite(-1.95, 1.95, y + 0.05, -0.05, 3.16, 7.15, "ardoise", 0.04); [tube([(a, y - 0.02, b) for a, b in cercle(0, c, r + q, 48)], e, "or", True) for q, e in ((0.12, 0.13), (0.30, 0.07))]; bm = bmesh.new(); uv = bm.loops.layers.uv.new("uv"); f = bm.faces.new([bm.verts.new((a, y - 0.02, b)) for a, b in cercle(0, c, r + 0.05, 48)]); [setattr(l[uv], "uv", (0.5 + l.vert.co.x / 2 / (r + 0.05), 0.5 + (l.vert.co.z - c) / 2 / (r + 0.05))) for l in f.loops]; lie(bm, "cadran")
    for sx in (-1, 1):
        for sz in (-1, 1): boule(sx * 1.62, y + 0.02, c + sz * 1.62, 0.17, "or", (1, 0.4, 1), 6)
        cyl(sx * 2.1, y + 0.12, 3.16, 7.15, 0.15, "rouge", 12); [tour([(0.16, z), (0.21, z + 0.08), (0.16, z + 0.16)], "or", sx * 2.1, y + 0.12, 12) for z in (3.16, 5.0, 6.98)]; tour([(0.24, 7.4), (0.26, 7.7), (0.14, 7.8), (0.10, 8.6), (0, 9.4)], "or", sx * 2.05, y + 0.25, 6)
    boite(-2.3, 2.3, y - 0.12, -0.05, 7.15, 7.42, "or", 0.05); plaque(ogive(0, 3.1, 7.42, 8.9, 10.5, 12), [cercle(0, h["lune"]["z"], h["lune"]["r"], 28), ogive(0, 0.9, 9.12, 9.55, 10.0, 6)], y + 0.35, 0.5, "ardoise"); moulure(0, 3.1, 7.42, 8.9, 10.5, y + 0.06, 0.09, "or", e=0.02); boite(-1.2, 1.2, y + 0.5, y + 0.55, 7.6, 10.2, "noir"); tube([(a, y + 0.06, b) for a, b in cercle(0, h["lune"]["z"], h["lune"]["r"] + 0.05, 32)], 0.07, "or", True); tour([(0.1, 10.45), (0.16, 10.6), (0.0, 11.3)], "or", 0, y + 0.3, 6)
    for s in (-1, 1): [tour([(0.07, 0), (0.0, 0.4)], "or", 0, 0, 5) and None for _ in ()]; [boule(s * (1.62 - 0.27 * j), y + 0.08, 8.3 + 0.52 * j, 0.10, "or", n=5) for j in range(4)]
    for o in G[DANS[0]][n0:]: o.matrix_world = tr(h["x"], Y(h["y"])) @ o.matrix_basis

# ─── LES VOÛTES (pour les panoramas et pour l'ombre) ─────────────────────────
def brise(t, l, h):                                   # la hauteur d'un arc brisé de portée l, de flèche h, à t de son milieu
    a = l / 2; c = (h * h - a * a) / (2 * a); R = c + a; return math.sqrt(max(0, R * R - (abs(t) + c) ** 2))
def clef(x, y, z, r):                                 # la clef : un disque doré, une couronne de feuilles autour
    boule(x, y, z, r, "or", (1, 1, .42), 20)
    if MODE != "maille": fleuron(Matrix.Translation((x, y, z - r * .22)) @ Matrix.Rotation(math.pi / 2, 4, 'X'), r * .74, "pierre_l", 10, "or", r * .86)
def voute(x0, x1, y0, y1, zi, h, n=18, ner=0.16):
    lx, ly, mx, my = x1 - x0, y1 - y0, (x0 + x1) / 2, (y0 + y1) / 2; hz = lambda x, y: zi + max(brise(x - mx, lx, h), brise(y - my, ly, h)); bm = bmesh.new(); V = [[bm.verts.new((x0 + lx * i / n, y0 + ly * j / n, hz(x0 + lx * i / n, y0 + ly * j / n))) for j in range(n + 1)] for i in range(n + 1)]; uv = bm.loops.layers.uv.new("UVMap")
    def arcl(L): X = np.linspace(0, L / 2, 41); Z_ = np.array([brise(q, L, h) for q in X]); C = np.concatenate([[0], np.cumsum(np.hypot(np.diff(X), np.diff(Z_)))]); return lambda d: math.copysign(float(np.interp(abs(d), X, C)), d)
    AX, AY = arcl(lx), arcl(ly)
    for i in range(n):
        for j in range(n):
            f = bm.faces.new((V[i][j], V[i][j + 1], V[i + 1][j + 1], V[i + 1][j])); px, py = (x0 + lx * (i + .5) / n - mx) / lx, (y0 + ly * (j + .5) / n - my) / ly
            for l in f.loops: c = l.vert.co; l[uv].uv = (c.y, AX(c.x - mx)) if abs(px) < abs(py) else (c.x, AY(c.y - my))      # chaque voûtain a ses assises, parallèles à son faîte, comptées le long de la courbe
    lie(bm, "voute"); q = [-1 + 2 * i / 24 for i in range(25)]; [tube([(mx + lx / 2 * u, my + s * ly / 2 * u, hz(mx + lx / 2 * u, my + s * ly / 2 * u) - 0.08) for u in q], ner, "pierre_l") for s in (-1, 1)]; [tube([(x, my + ly / 2 * u, zi + brise(ly / 2 * u, ly, h) - 0.1) for u in q], ner * 1.35, "pierre_l") for x in (x0, x1)]; clef(mx, my, zi + h - 0.18, 0.42)
    if MODE != "maille": [tube([(mx + lx / 2 * u + d * ner * .92 * ly / math.hypot(lx, ly), my + s * ly / 2 * u - d * s * ner * .92 * lx / math.hypot(lx, ly), hz(mx + lx / 2 * u, my + s * ly / 2 * u) - 0.02) for u in q], ner * .42, "pierre_l") for s in (-1, 1) for d in (-1, 1)]      # deux boudins le long de chaque nervure
def lustre(x, y, z, r=1.5, n=12):                     # une couronne de lumière
    tube([(x + r * math.cos(TAU * i / 32), y + r * math.sin(TAU * i / 32), z) for i in range(32)], 0.08, "laiton", True); tube([(x + r * math.cos(TAU * i / 32), y + r * math.sin(TAU * i / 32), z + 0.28) for i in range(32)], 0.05, "laiton", True)
    for i in range(n): a = TAU * i / n; cierge(x + r * math.cos(a), y + r * math.sin(a), z + 0.3, 0.42, 0.06)
    for i in range(4): a = TAU * i / 4; tube([(x + r * math.cos(a), y + r * math.sin(a), z + 0.3), (x, y, z + 3)], 0.025, "fer")
    tube([(x, y, z + 3), (x, y, ZC - 0.5)], 0.03, "fer")

# ─── LE MOBILIER ─────────────────────────────────────────────────────────────
def chaise(x, y, dos=-1, m="chene_c"):                 # une chaise d'église, paillée ; `dos` : de quel côté est le dossier (−1 : à l'ouest)
    a = 0.30
    for sx in (-1, 1):
        for sy in (-1, 1): boite(x + sx * a - .035, x + sx * a + .035, y + sy * a - .035, y + sy * a + .035, 0, 1.42 if sx == dos else 0.62, m)
    boite(x - a - .03, x + a + .03, y - a - .03, y + a + .03, 0.60, 0.68, "paille", 0.02); [boite(x + dos * a - .025, x + dos * a + .025, y - a, y + a, z, z + h, m) for z, h in ((0.92, 0.10), (1.26, 0.17))]; [boite(x - a, x + a, y + s * a - .02, y + s * a + .02, 0.26, 0.31, m) for s in (-1, 1)]
def stalles(s):                                       # dos au mur, tournées vers l'axe ; s = 1 : au nord
    def f():
        b = PL["STALLES"][0 if s > 0 else 1]; x0, l = b["x"], b["w"]; n = 7; y1, y0 = Y(b["y"]), Y(b["y"] + b["h"]); arr = y1 if s > 0 else y0; av = y0 if s > 0 else y1; d = -s; e = lambda a, c: (min(a, c), max(a, c)); haut = 4.4 if s > 0 else 1.0
        boite(x0, x0 + l, *e(arr, arr + d * 0.14), 0, haut, "chene", 0.03); boite(x0 - .08, x0 + l + .08, *e(arr, av), 0, 0.18, "noyer", 0.02)
        for i in range(n + 1):
            x = x0 + l * i / n; boite(x - 0.05, x + 0.05, *e(arr, arr + d * 0.72), 0.18, 1.5 if s > 0 else 0.95, "chene_c", 0.03); boule(x, arr + d * 0.70, 1.5 if s > 0 else 0.95, 0.09, "chene_c")
            if s > 0: cyl(x, arr + d * 0.2, 1.5, 3.7, 0.055, "chene_c", 8)
        for i in range(n):
            xm = x0 + l * (i + .5) / n; boite(xm - 0.46, xm + 0.46, *e(arr + d * 0.14, arr + d * 0.62), 0.62, 0.72, "chene_c", 0.02)
            if MODE != "maille": [tube([(xm - .36 + k * .09, arr + d * (.16 + .018 * (k % 2)), 0.86 + .03 * abs(k - 4) / 4), (xm - .36 + k * .09, arr + d * (.16 + .018 * (k % 2)), (1.56 if s > 0 else .92) - .05 * abs(k - 4) / 4)], .030, "chene_c") for k in range(9)]; [tube([(xm - .40 + k * .10, arr + d * .60, .24), (xm - .40 + k * .10, arr + d * .60, .58)], .026, "chene_c") for k in range(9)]
            if s > 0: moulure(xm, l / n - 0.14, 3.2, 3.2, 3.85, arr + d * 0.2, 0.05, "chene_c"); plaque(ogive(xm, l / n - 0.36, 1.7, 2.7, 3.25, 6), [], arr + d * 0.15, 0.04, "noyer"); boite(xm - .42, xm + .42, *e(arr, arr + d * 0.62), 3.95, 4.1, "chene", 0.03); tour([(0.13, 4.4), (0.16, 4.55), (0.05, 4.8), (0, 5.4)], "chene_c", xm, arr + d * 0.12, 6)
    return f
def autel():
    q = PL["MARCHE"]; a, b, c, d, e = q["x"], q["x"] + q["w"], Y(q["y"] + q["h"]), Y(q["y"]), q["z"]; boite(a, b - .04, c + .04, d - .04, .47, e - .045, "chene", 0.01); [boite(a + (b - a) * k / 4 + .004, a + (b - a) * (k + 1) / 4 - .004, c, d, e - .045, e, "chene_c", 0.008) for k in range(4)]      # 2026-12-25 — « ajouter une marche derrière l'autel » : un marchepied de chêne. De là, l'œil passe au-dessus de la table et voit toute la nef
    a, e = PL["AUTEL"], PL["EMMARCHEMENT"]; [boite(e["x"] + k * .45, e["x"] + e["w"] - k * .3, Y(e["y"] + e["h"]) + k * .45, Y(e["y"]) - k * .45, 0.0 if not k else k * 0.16 - 0.02, 0.16 * (k + 1), "blanc" if k % 2 else "pierre_l", 0.03) for k in range(3)]; z = 0.48; x0, x1, y0, y1 = a["x"], a["x"] + a["w"], Y(a["y"] + a["h"]), Y(a["y"])
    boite(x0 + .15, x1, y0 + .1, y1 - .1, z, z + 1.05, "blanc", 0.04); boite(x0, x1 + .05, y0, y1, z + 1.05, z + 1.2, "blanc", 0.03); boite(x0 - .02, x0 + .9, y0 + .5, y1 - .5, z + 1.2, z + 1.23, "rouge"); boite(x0 - 0.02, x0 + 0.02, y0 + .5, y1 - .5, z + .55, z + 1.22, "rouge"); [boite(x0 + .12, x0 + .16, y0 + .35 + i * .8, y0 + .95 + i * .8, z + .2, z + .85, "or", 0.02) for i in range(4)]; [(tube([(x0 + .09, y0 + .65 + i * .8 + a, z + .16 + b) for a, b in ogive(0, .46, 0.05, .36, .66, 6)], .022, "or"), [tube([(x0 + .10, y0 + .65 + i * .8 + a, z + .60 + b) for a, b in cercle(0, 0, .075, 12)], .014, "blanc", True), tube([(x0 + .10, y0 + .65 + i * .8, z + .20), (x0 + .10, y0 + .65 + i * .8, z + .52)], .014, "blanc")]) for i in range(4)] if MODE != "maille" else None
    # six chandeliers et une croix fleuronnée plus haute qu'eux, comme le veut l'usage ; assez bas pour que l'œil, depuis la marche, passe au-dessus et voie la nef
    ym = (y0 + y1) / 2; [(tour([(.105, z + 1.2), (.11, z + 1.225), (.06, z + 1.25), (.030, z + 1.28), (.026, z + 1.32), (.050, z + 1.345), (.050, z + 1.365), (.024, z + 1.39), (.022, z + 1.42), (.070, z + 1.445), (.074, z + 1.46), (.030, z + 1.465)], "or", x1 - .35, y0 + q, 14), cierge(x1 - .35, y0 + q, z + 1.46, .46, .042)) for q in (0.35, 0.75, 1.15, 2.65, 3.05, 3.45)]
    xc = x1 - .37; tour([(.17, z + 1.2), (.175, z + 1.23), (.10, z + 1.27), (.040, z + 1.32), (.030, z + 1.42), (.058, z + 1.455), (.058, z + 1.48), (.026, z + 1.51), (.022, z + 1.62)], "or", xc, ym, 14); boite(xc - .011, xc + .011, ym - .020, ym + .020, z + 1.60, z + 2.12, "or", .004); boite(xc - .011, xc + .011, ym - .19, ym + .19, z + 1.91, z + 1.95, "or", .004); (_boule if MODE == "maille" else boule)(xc, ym, z + 1.93, .036, "azur", (.5, 1, 1), 10); [(_boule if MODE == "maille" else boule)(xc, ym + a * .19 + e, z + (1.93 if a else 2.12) + f, .024, "or", (.55, 1, 1), 8) for a in (-1, 0, 1) for e, f in (((a * .028, 0), (0, .026), (0, -.026)) if a else ((0, .028), (.026, 0), (-.026, 0)))]
    [tour([(0.18, 0.48), (0.05, 0.6), (0.05, 1.9), (0.17, 2.0), (0.17, 2.08)], "or", e["x"] + .75, y, 10) for y in (Y(e["y"]) - .8, Y(e["y"] + e["h"]) + .8)]; [cierge(e["x"] + .75, y, 2.08, 0.6, 0.10) for y in (Y(e["y"]) - .8, Y(e["y"] + e["h"]) + .8)]
def prie(p):
    def f(): x, y = p["x"], Y(p["y"]); boite(x - .32, x + .1, y - .38, y + .38, 0.10, 0.30, "tapis", 0.04); boite(x - .34, x + .78, y - .42, y + .42, 0, 0.10, "noyer"); [boite(x + .4, x + .66, y + s * .36 - .04, y + s * .36 + .04, 0.1, 1.0, "chene_c", 0.02) for s in (-1, 1)]; boite(x + .5, x + .56, y - .34, y + .34, 0.1, 0.95, "chene"); boite(x + .22, x + .76, y - .44, y + .44, 0.98, 1.07, "tapis", 0.03)
    return f
def bruloir():
    b = PL["BRULOIR"]; x0, x1, y0, y1 = b["x"], b["x"] + b["w"], Y(b["y"] + b["h"]), Y(b["y"]); [boite(x + a - .04, x + a + .04, y - .04, y + .04, 0, 0.8, "fer") for x, a in ((x0, .1), (x1, -.1)) for y in (y0 + .1, y1 - .1)]
    for k in range(3): boite(x0, x1, y0 + k * .3, y0 + k * .3 + .28, 0.72 + k * 0.24, 0.80 + k * 0.24, "laiton", 0.02); [tour([(0.06, 0.80 + k * .24), (0.09, 0.86 + k * .24)], "laiton", x0 + .28 + i * (b["w"] - .56) / 3, y0 + .14 + k * .3, 8) for i in range(4)]
    boite(x0 + .3, x0 + .75, y0 - .02, y0 + .02, 0.2, 0.62, "chene"); tube([(x0, y1, 1.2), (x0, y1, 1.9), ((x0 + x1) / 2, y1, 2.25), (x1, y1, 1.9), (x1, y1, 1.2)], 0.035, "fer")
def fonts(): f = PL["FONTS"]; x, y = f["x"], Y(f["y"]); tour([(1.0, 0), (1.0, 0.2), (0.86, 0.26), (0.5, 0.4), (0.42, 0.8), (0.52, 0.95), (0.86, 1.15), (0.9, 1.5), (0.8, 1.52), (0.74, 1.3)], "pierre_l", x, y, 8); tour([(0, 1.33), (0.76, 1.34)], "eau", x, y, 16); [boule(x + .84 * math.cos(a), y + .84 * math.sin(a), 1.3, 0.1, "pierre_l") for a in (TAU * (i + .5) / 8 for i in range(8))]
def lutrin(): l = PL["LUTRIN"]; x, y = l["x"], Y(l["y"]); tour([(0.34, 0), (0.34, 0.1), (0.10, 0.25), (0.08, 0.9), (0.15, 1.0), (0.05, 1.1)], "laiton", x, y, 10); boule(x + .05, y, 1.35, 0.2, "laiton", (1, 0.9, 1.25)); boule(x + .2, y, 1.62, 0.1, "laiton"); [tube([(x + .1, y + s * .1, 1.45), (x + .02, y + s * .42, 1.72), (x - .05, y + s * .6, 1.5)], 0.07, "laiton") for s in (-1, 1)]; boite(x - .36, x + .1, y - .42, y + .42, 1.62, 1.68, "blanc", 0.01); boite(x - .38, x + .12, y - .44, y + .44, 1.57, 1.62, "rouge", 0.01)
def bouquet(x, y, z, r=.12):      # 2026-12-26 — des roses et des marguerites, une collerette de feuilles : la fiche de la statue les montre de tout près
    boule(x, y, z - .035, r * .95, "vert", (1, 1, .55)); [boule(x + math.cos(a) * r * .98, y + math.sin(a) * r * .98, z - .05 + .012 * (i % 2), .034, "vert", (1.1, 1.1, .5), 6) for i, a in enumerate(TAU * q / 11 for q in range(11))]
    for i in range(13):
        a = i * 2.39996; d = r * .92 * math.sqrt(i / 13); px, py, pz = x + math.cos(a) * d, y + math.sin(a) * d, z + .055 * (1 - (d / r) ** 2); c = ("rouge", "blanc", "rouge")[i % 3]
        boule(px, py, pz + .010, .013, "or" if c == "blanc" else "rouge", n=6); [boule(px + math.cos(b) * .021, py + math.sin(b) * .021, pz, .018, c, (1, 1, .75), 6) for b in (TAU * q / 5 + i for q in range(5))]
def madone(): m = PL["MADONE"]; x, y = m["x"], Y(m["y"]); boite(x - .5, x + .5, y - .3, y + .35, 0, 1.25, "pierre_l", 0.05); boite(x - .58, x + .58, y - .36, y + .4, 1.25, 1.4, "pierre_l", 0.04); statue(x, y, 1.4, 2.2, "marie", {0: "blanc", 1: "statue", 2: "blanc", 3: "azur", 4: "or", 5: "p_brun"}); [cierge(x + s * .42, y - .2, 1.4, 0.3, 0.05) for s in (-1, 1)]; [tour([(0.09, 1.4), (0.13, 1.6)], "or", x + s * .3, y - .28, 8) and bouquet(x + s * .3, y - .28, 1.68) for s in (-1, 1)]
def bannieres(): pass

# ─── LA MAISON ENTIÈRE ───────────────────────────────────────────────────────
exec(compile(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "ornements.py"), encoding="utf-8").read(), "ornements.py", "exec"), globals())
XO, XC0, XC1 = PL["OUEST"], PL["CROISEE"]["x0"], PL["CROISEE"]["x1"]; NB = PL["TRAVEES"]; XB = [XO + k * T for k in range(NB)] + [XC1, XC1 + T]
for v in range(3): groupe(f"_t{v}", travee(T, v))
for v in APOTRES: groupe(f"_s{v[0]}{v[1]}", saint(v))
groupe("_c", colonne)
for k in range(9): t = next((q for q in PL["TABLEAUX"] if q["k"] == k), None); groupe(f"_b{k}", basse(k, t is not None, {0: PL["CLOCHER"]["x"] - XO, 5: 0.95}.get(k)))
# 2026-12-27 — au sud, l'arcature peinte prend la place des toiles étoilées, et des deux fausses portes que la copie du mur nord y avait mises
groupe("_arcs", arcs_sud); [groupe(f"_bs{k}", basse(k)) for k in range(9)]; ARCS = []
def mur_nef(nom, L, yw, sens=1):
    for i in L: pose(f"_t{i % 3}", nom, tr(XB[i], Y(yw)) @ (MIR if sens < 0 else Matrix.Identity(4)))
def piles_nef(nom, X, yw, sens=1):
    for i, x in enumerate(X):
        k = Matrix.Diagonal((1.3, 1.3, 1, 1)) if x in (XC0, XC1) else Matrix.Identity(4); pose("_c", nom, tr(x, Y(yw)) @ (MIR if sens < 0 else Matrix.Identity(4)) @ k)
        if ("n" if sens > 0 else "s", round(x)) in APOTRES: pose(f"_s{'n' if sens > 0 else 's'}{round(x)}", nom, tr(x, Y(yw)) @ (MIR if sens < 0 else Matrix.Identity(4)))
XP = [XO + k * T for k in range(NB + 1)]; XQ = [XC1, XC1 + T, XC1 + 2 * T]
mur_nef("mur0", range(0, 4), YN); piles_nef("mur0", XP[:4], YN); mur_nef("mur1", range(4, 7), YN); piles_nef("mur1", XP[4:], YN); mur_nef("mur2", (7, 8), YN); piles_nef("mur2", XQ[:2], YN)
AR = [Vector((x, Y(y), 0)) for x, y in PL["ABSIDE_r"]]; AG = [Vector((x, Y(y), 0)) for x, y in PL["ABSIDE_R"]]
def segment(P0, P1, L=T): d = P1 - P0; return Matrix.Translation(P0) @ Matrix.Rotation(math.atan2(d.y, d.x), 4, 'Z') @ Matrix.Diagonal((d.length / L, 1, 1, 1))
def abside(nom, I):
    for i in I: pose(f"_ab{i % 3}", nom, segment(AR[i], AR[i + 1], 3.7)); pose("_c", nom, Matrix.Translation(AR[i]) @ Matrix.Rotation(-math.radians((-90, -36 - 0, 0 + 0, 36, 90)[i] * 0), 4, 'Z') @ Matrix.Diagonal((0.8, 0.8, 1, 1)))
for v in range(3): groupe(f"_ab{v}", travee(3.7, v, 2))
abside("abside", (0, 1)); abside("sud_haut", (2, 3, 4))
for k in range(9): pose(f"_b{k}", "fond", tr(XB[k], Y(CN))); pose(f"_bs{(k * 4 + 2) % 9 if k not in (0, 5) else 8 - k // 5}", "sud_haut", tr(XB[k], Y(CS)) @ MIR); n0 = len(G["sud_haut"]); pose("_arcs", "sud_haut", tr(XB[k], Y(CS)) @ MIR); ARCS += G["sud_haut"][n0:]
for i in range(5): pose(f"_b{(1, 2, 3, 4, 6)[i]}", "fond" if i < 2 else "sud_haut", segment(AG[i], AG[i + 1]))
def scene_(nom, x, y, z, k):                            # une scène de la clôture (cloture.py), à l'échelle k
    import numpy as np
    a = np.load(os.path.join(OUT, "st", f"cloture-{nom}.npz")); q = "b" if MODE == "maille" else "h"; V_, T_, M_ = a[q + "v"], a[q + "t"], a[q + "m"]
    for i, m in enumerate(PEINTS):
        t = T_[M_ == i]
        if not len(t): continue
        u, inv = np.unique(t, return_inverse=True); inv = inv.reshape(-1).astype(np.int32); n = len(t); me = bpy.data.meshes.new(f"cl-{nom}-{m}"); me.vertices.add(len(u)); me.vertices.foreach_set("co", V_[u].astype(np.float32).ravel()); me.loops.add(n * 3); me.loops.foreach_set("vertex_index", inv); me.polygons.add(n); me.polygons.foreach_set("loop_start", np.arange(0, n * 3, 3, dtype=np.int32)); me.polygons.foreach_set("use_smooth", np.ones(n, bool)); me.update(calc_edges=True); me.validate(); me.materials.append(M[m]); o = ajoute(bpy.data.objects.new("cl", me)); o.matrix_basis = tr(x, y, z) @ Matrix.Scale(k, 4)
# 2026-12-26 — LE DÉCOR DE LA CLÔTURE. Guillaume : « détailler le choir screen, en t'assurant que la liturgie est correcte ». REGARDÉ (Wikimedia Commons, « Panneau deambulatoire ND de Paris », 01 à 22) : le fond n'est pas bleu, il est d'OR, gaufré en
#   losanges, une rosette dans chacun ; les scènes sont prises entre deux moulures rouge sombre ; au-dessus court une frise de vigne dorée, à grappes ; du côté sud, les scènes sont sous des arcs à redents et une ligne de latin est écrite dessous.
#   Les phrases sont celles de la Vulgate, là où l'Évangile raconte la scène ; leur traduction et leur fête sont dans les fiches (`nef.cloture`, fermeStrings.js).
LATIN = dict(nativite="Natus est vobis hodie Salvator", mages="Vidimus stellam eius in oriente", bapteme="Hic est Filius meus dilectus", entree="Hosanna Filio David", cene="Hoc est corpus meum")      # Luc 2,11 · Matthieu 2,2 (tel que le chante la communion de l'Épiphanie, sans « enim ») · 3,17 · 21,9 · 26,26
def tubes(L_, r, m, res=1):                           # beaucoup de fils en un seul objet
    c = bpy.data.curves.new("c", 'CURVE'); c.dimensions = '3D'; c.bevel_depth = r; c.bevel_resolution = res
    for Q in L_: s = c.splines.new('POLY'); s.points.add(len(Q) - 1); [setattr(s.points[i], "co", (*q, 1)) for i, q in enumerate(Q)]
    c.materials.append(M[m]); return ajoute(bpy.data.objects.new("c", c))
def grains(L_, m, seg=8):                             # beaucoup de petites boules (x, y, z, rayon, aplatissement en y) en un seul objet. D'un bloc : ajoutées une à une par `bmesh.ops`, chacune relit toutes les autres, et quatre mille rosettes prenaient plus de cinq minutes
    import numpy as np
    nv = max(4, seg - 2); V_ = [(0, 0, 1)] + [(math.sin(math.pi * j / nv) * math.cos(TAU * i / seg), math.sin(math.pi * j / nv) * math.sin(TAU * i / seg), math.cos(math.pi * j / nv)) for j in range(1, nv) for i in range(seg)] + [(0, 0, -1)]; k = lambda j, i: 1 + (j - 1) * seg + i % seg; F = [(0, k(1, i), k(1, i + 1)) for i in range(seg)] + [f for j in range(1, nv - 1) for i in range(seg) for f in ((k(j, i), k(j + 1, i), k(j + 1, i + 1)), (k(j, i), k(j + 1, i + 1), k(j, i + 1)))] + [(len(V_) - 1, k(nv - 1, i + 1), k(nv - 1, i)) for i in range(seg)]
    V_, F, Q = np.array(V_, np.float32), np.array(F, np.int32), np.array(L_, np.float32); v = V_[None] * (Q[:, 3:4] * np.stack([np.ones(len(Q)), Q[:, 4], np.ones(len(Q))], 1))[:, None] + Q[:, None, :3]; f = (F[None] + (np.arange(len(Q)) * len(V_))[:, None, None]).astype(np.int32).ravel(); n = len(f) // 3
    me = bpy.data.meshes.new("gr"); me.vertices.add(v.shape[0] * v.shape[1]); me.vertices.foreach_set("co", v.astype(np.float32).ravel()); me.loops.add(len(f)); me.loops.foreach_set("vertex_index", f); me.polygons.add(n); me.polygons.foreach_set("loop_start", np.arange(0, n * 3, 3, dtype=np.int32)); me.polygons.foreach_set("use_smooth", np.ones(n, bool)); me.update(calc_edges=True); me.materials.append(M[m]); return ajoute(bpy.data.objects.new("gr", me))
def pampres(L_, y, m):                                # des feuilles de vigne : cinq lobes, le milieu bombé, les nervures creuses. (x, z, rayon, angle)
    bm = bmesh.new()
    for x, z, r, a0 in L_:
        c = bm.verts.new((x, y - r * .30, z)); R = []
        for i in range(30):
            a = TAU * i / 30; l = r * (.60 + .40 * abs(math.cos(2.5 * a)) ** .55) * (1 - .45 * math.exp(-((a - math.pi) / .30) ** 2)); R.append((bm.verts.new((x + .55 * l * math.sin(a + a0), y - r * (.34 - .14 * abs(math.cos(2.5 * a)) ** 6), z + .55 * l * math.cos(a + a0))), bm.verts.new((x + l * math.sin(a + a0), y, z + l * math.cos(a + a0)))))
        for i in range(30): p, q = R[i], R[(i + 1) % 30]; bm.faces.new((c, q[0], p[0])); bm.faces.new((p[0], q[0], q[1], p[1]))
    return lie(bm, m, lisse=True)
def vigne(x0, x1, z, h, y):                           # le rinceau : une tige qui ondule, une feuille et une grappe à chaque tour
    n = max(2, round((x1 - x0) / (h * 1.55))); p = (x1 - x0) / n; A_ = .26 * h; Q = [(x0 + (x1 - x0) * i / (n * 12), y - .006, z + A_ * math.sin(math.pi * i / 12)) for i in range(n * 12 + 1)]; tubes([Q] + [[(x0 + (i + .5) * p, y - .006, z + (A_ if i % 2 == 0 else -A_)), (x0 + (i + .62) * p, y - .014, z + (.05 if i % 2 == 0 else -.05) * h), (x0 + (i + .52) * p, y - .016, z - (.10 if i % 2 == 0 else -.10) * h)] for i in range(n)], .0065, "p_orvif", 2); pampres([(x0 + (i + .52) * p, z + (-.20 if i % 2 == 0 else .20) * h, .30 * h, (math.pi if i % 2 == 0 else 0) + .25) for i in range(n)], y - .004, "p_orvif")
    grains([(x0 + (i + 1.02) * p + dx * .062 * h, y - .012, z + dz * .075 * h + (.22 * h if i % 2 == 0 else -.02 * h), .046 * h, .9) for i in range(n - 1) for dz, L_ in ((0, (-1, 0, 1)), (-1, (-1.4, -.5, .5, 1.4)), (-2, (-1, 0, 1)), (-3, (-.5, .5)), (-4, (0,))) for dx in L_], "p_orvif")
def gaufre(x0, x1, z0, z1, y, pas=.098):              # le fond d'or : un filet en losanges, une rosette au milieu de chacun
    L_ = []
    for s in (-1, 1):
        for i in range(-int((z1 - z0) / pas) - 2, int((x1 - x0) / pas) + int((z1 - z0) / pas) + 3):
            c = x0 + i * pas; P_ = []      # x = c + s·(z − z0)·0,8
            za, zb = sorted(((x0 - c) / (.8 * s) + z0, (x1 - c) / (.8 * s) + z0)); za, zb = max(za, z0), min(zb, z1)
            if zb - za > .01: L_.append([(c + s * .8 * (q - z0), y, q) for q in (za, zb)])
    tubes(L_, .0040, "p_or"); ro, nz, k = [], pas / 1.6, 0
    for j in range(int((z1 - z0) / nz) + 1):
        for i in range(int((x1 - x0) / pas) + 1):
            x, z = x0 + (i + .5 * (j % 2 == 0)) * pas, z0 + j * nz
            if x0 + .01 < x < x1 - .01 and z0 + .01 < z < z1 - .01: ro += [(x + .0098 * math.sin(TAU * q / 5), y, z + .0098 * math.cos(TAU * q / 5), .0062, .55) for q in range(5)]
    grains(ro, "p_or", 6)
def cloture(l, scenes):                               # 2026-12-26 — un pan de la clôture du chœur : un mur bas à arcature aveugle, les scènes peintes sous des arcs dorés, une corniche à crochets. X de 0 à l, −Y vers le bas-côté
    def f():
        n = len(scenes); e = l / n; z0, z1 = 1.46, 2.78; na = round(l / .47); a = l / na; arc = lambda i: [((i + .5) * e + (e / 2 - .04) * q, 2.24 + .50 * (math.sqrt(4.04 - (abs(q) + 1) ** 2) - .2) / 1.5436) for q in np_lin(-1, 1, 21)]; gros = MODE == "maille"      # un arc brisé plus large que haut : `brise` et `ogive` n'en font pas, leur pointe se creusait
        boite(0, l, -.04, .30, 0, 1.36, "pierre_l"); boite(0, l, -.20, .30, 0, .13, "pierre_l", .03); boite(0, l, -.25, .30, 1.30, z0, "p_moul" if gros else "pierre_l", .02); plaque([(0, .10), (l, .10), (l, 1.32), (0, 1.32)], [ogive((i + .5) * a, a - .10, .20, .86, 1.22, 7) for i in range(na)], -.10, .10, "pierre_l")
        [moulure((i + .5) * a, a - .10, .20, .86, 1.22, -.155, .016) for i in range(na)]; boite(0, l, .20, .30, z0, z1 + .1, "p_fondor"); boite(0, l, -.25, .30, z1, z1 + .15, "p_moul" if gros else "pierre_l", .02); boite(0, l, -.20, .30, z1 + .15, z1 + .20, "pierre_l", .02)
        cr = "p_ombre" if gros else "pierre_l"; bord = [(0, 2.24), (0, z1 + .02), (l, z1 + .02), (l, 2.24)] + [q for i in range(n - 1, -1, -1) for q in arc(i)[::-1]]      # ⚠️ dans le volume du jeu, le creux des niches est d'une matière à part, sombre : vu de biais, là où aucun panorama ne porte, il prenait la clarté de la pierre au soleil
        [plaque(bord, [], a_, b_, m_) for a_, b_, m_ in ([(-.19, -.17, "p_azur"), (-.17, .05, cr)] if gros else [(-.19, .05, "pierre_l")])]; [boite(x, x + .05, -.16, .22, z0, z1, cr) for x in (0, l - .05)]; gros and boite(.05, l - .05, .05, .20, z1 - .01, z1, cr)      # les deux bouts fermés : on y voyait au travers
        for i in range(n + 1): x = min(max(i * e, .03), l - .03); (_tour if gros else tour)([(.050, z0), (.050, z0 + .04), (.024, z0 + .08), (.024, 2.17), (.052, 2.23), (.055, 2.27)], "p_or", x, -.20, 5 if gros else 10)      # ⚠️ gardées dans le volume du jeu, qui jette les pièces plus fines que la main : sans elles, leur or se peindrait sur les gens de derrière
        if not gros:
            y_ = -.253; gaufre(.05, l - .05, z0, z1, .199); [boite(.0, l, y_ - e_, y_ + .01, za, zb, m_, .003) for za, zb, m_, e_ in ((1.330, 1.432, "p_moul", .0), (z1 + .022, z1 + .128, "p_moul", .0))]; vigne(.02, l - .02, z1 + .075, .098, y_)
            [tube([(0, y_ - .004, z), (l, y_ - .004, z)], .0085, "p_or") for z in (1.322, 1.440, z1 + .014, z1 + .136)]
            for i, s in enumerate(scenes):
                xm = (i + .5) * e; c = bpy.data.curves.new("latin", 'FONT'); c.body = LATIN[s]; c.size = .100; c.align_x = 'CENTER'; c.align_y = 'CENTER'; c.extrude = .004; c.font = bpy.data.fonts.load("/System/Library/Fonts/Supplemental/Luminari.ttf", check_existing=True); c.materials.append(M["p_orvif"]); o = ajoute(bpy.data.objects.new("latin", c)); bpy.context.view_layer.update(); k = min(1, (e - .17) / max(.01, o.dimensions.x)); o.matrix_basis = tr(xm, y_ - .004, 1.379) @ Matrix.Rotation(math.pi / 2, 4, 'X') @ Matrix.Diagonal((k, max(k, .82), 1, 1)); w = o.dimensions.x * k / 2 if k < 1 else o.dimensions.x / 2; q = (e / 2 + w) / 2
                [fleuron(tr(xm + s_ * min(q, e / 2 - .03), y_ - .003, 1.379), .030, "p_or", 6) for s_ in (-1, 1)]      # une fleur entre deux phrases
            zt = lambda q: 2.24 + .50 * (math.sqrt(4.04 - (abs(q) + 1) ** 2) - .2) / 1.5436; xa = e / 2 - .04
            for i in range(n):
                xm = (i + .5) * e; tube([(p, -.225, q) for p, q in arc(i)], .020, "p_or"); tube([(xm + (p - xm) * .955, -.205, q - .030) for p, q in arc(i)], .009, "p_rouge")
                R_ = []
                for s_ in (-1, 1):                    # les redents : deux de chaque côté, une perle à la pointe
                    for qa, qm, qb in ((.99, .76, .50), (.50, .27, .02)):
                        A_, B_ = Vector((xa * qa, zt(qa) - .02)), Vector((xa * qb, zt(qb) - .02)); T_ = Vector((xa * qm, zt(qm))) + Vector((-.45, -.89)) * .078
                        R_.append([(xm + s_ * p.x, -.190, p.y) for p in [(1 - u) ** 2 * A_ + 2 * u * (1 - u) * (A_ * .28 + T_ * .72 + Vector((.012, .018))) + u * u * T_ for u in np_lin(0, 1, 7)] + [(1 - u) ** 2 * T_ + 2 * u * (1 - u) * (B_ * .28 + T_ * .72 + Vector((-.012, .018))) + u * u * B_ for u in np_lin(0, 1, 7)][1:]]); grains([(xm + s_ * T_.x, -.192, T_.y - .004, .0165, .9)], "p_or")
                tubes(R_, .0100, "p_or", 2)
            for i in range(n + 1):                    # les écoinçons : l'azur, un filet d'or, une rose à trois lobes
                C_ = [q for q in ([] if i == 0 else [((i - .5) * e + xa * u, zt(u) + .036) for u in np_lin(.22, 1, 9)]) + ([] if i == n else [((i + .5) * e - xa * u, zt(u) + .036) for u in np_lin(1, .22, 9)])]; x_g, x_d = (.012 if i == 0 else C_[0][0]), (l - .012 if i == n else C_[-1][0]); C_ = ([(x_g, z1 - .012)] + ([(x_g, 2.285)] if i == 0 else []) + C_ + ([(x_d, 2.285)] if i == n else []) + [(x_d, z1 - .012)]); plaque(C_, [], -.215, .012, "p_azur"); tube([(p, -.221, q) for p, q in C_], .0050, "p_orvif", True)
                xc = i * e + (.105 if i == 0 else -.105 if i == n else 0); fleuron(tr(xc, -.221, 2.600), .066, "p_orvif", 6); [fleuron(tr(xc + d, -.221, h_), .026, "p_orvif", 5) for d, h_ in (((-.17, 2.705), (.17, 2.705), (0, 2.715), (-.085, 2.655), (.085, 2.655), (0, 2.485), (0, 2.405)) if 0 < i < n else ((0, 2.715), (-.055 if i == 0 else .055, 2.485), (-.070 if i == 0 else .070, 2.385), (.13 if i == 0 else -.13, 2.700)))]
        else: [tube([(p, -.225, q) for p, q in arc(i)], .020, "p_or") for i in range(n)]
        if not gros: [fleuron(tr((i + .5) * a / 2, -.20, z1 + .20), .075, "pierre_l", 5) for i in range(2 * na)]
        [scene_(s, (i + .5) * e, -.015, z0, e / 2.69) for i, s in enumerate(scenes)]
    return f
np_lin = lambda a, b, n: [a + (b - a) * i / (n - 1) for i in range(n)]
for i, c in enumerate(PL["CLOTURE"]): groupe(f"_cl{i}", cloture(c["w"], c["scenes"])); pose(f"_cl{i}", "cloture", tr(c["x"] + c["w"], Y(c["y"] + c["h"]) + .30) @ Matrix.Rotation(math.pi, 4, 'Z'))
def pavement():                                       # le pavement, taillé au plan : dehors, rien
    for c in ([(XO, CS), (68, CS), (68, CN), (XO, CN)], [(XC0, 58), (XC1, 58), (XC1, CS), (XC0, CS)], [(XC0, CN), (XC1, CN), (XC1, 28), (XC0, 28)], [(68, CN), (68, CS)] + PL["ABSIDE_R"][::-1][1:-1], [(0, AXE + 2.6), (XO, AXE + 2), (XO, AXE - 2), (0, AXE - 2.6)]):   # le dernier : ce qu'on voit du parvis par la porte ouverte
        bm = bmesh.new(); uv = bm.loops.layers.uv.new("uv"); f = bm.faces.new([bm.verts.new((x, Y(y), 0)) for x, y in c]); [setattr(l[uv], "uv", (l.vert.co.x / W, l.vert.co.y / H)) for l in f.loops]
        if f.normal.z < 0: pass
        o = lie(bm, "sol")
groupe("fond", lambda: (pavement(), bras_nord()))
def epaisseurs():                                     # les murs vus par la tranche : le bras nord, ses arcs vers les bas-côtés
    for x, s in ((XC0, 1), (XC1, -1)): boite(x - .5, x + .5, Y(CN) + 0.0, Y(PL["BRAS"]["n"]) - .02, 0, ZM + 0.4, "pierre"); boite(x - .46, x + .46, Y(CN), Y(PL["BRAS"]["n"]), ZM + 0.4, ZM + 0.45, "coupe"); boite(x - .5, x + .5, Y(YN) + .5, Y(CN), ZA + 1, ZM + 0.4, "pierre"); boite(x - .46, x + .46, Y(YN) + .5, Y(CN), ZM + 0.4, ZM + 0.45, "coupe"); cyl(x + s * .5, Y(CN) + .1, 0, ZI, 0.3, "pierre_l", 12); feuilles(x + s * .5, Y(CN) + .1, ZI - .5, 0.32, 8, .45)
groupe("bras", epaisseurs); groupe("horloge", horloge)
def en(mt, nom, f):
    n0 = len(G.get(nom, [])); groupe(nom, f)
    for o in G[nom][n0:]: o.matrix_world = mt @ o.matrix_basis
OX = PL["ORGUE"]["x"]; en(tr(OX, Y(YN)), "orgue", lambda: (orgue(), buffet())); en(tr(OX, Y(YN)), "garde", garde)
# le sud coupé : les pieds des piles, le bas des murs, leur tranche brune
def bas(z=Z["coupe"]):
    def f():
        for x in (XO,): boite(x - 1.2, x, Y(CS + 1), Y(AXE + 2), 0, z, "pierre"); boite(x - 1.2, x, Y(AXE - 2), Y(CN - .5), 0, z, "pierre"); boite(x - 1.15, x - .05, Y(CS + 1) + .05, Y(AXE + 2) - .05, z, z + .04, "coupe"); boite(x - 1.15, x - .05, Y(AXE - 2) + .05, Y(CN - .5) - .05, z, z + .04, "coupe"); boite(x - 1.2, x + .06, Y(AXE + 2), Y(AXE - 2), -.02, 0.035, "pierre_l", 0.02); [cyl(x - q, Y(AXE + s * (2 - .13 + .06 * k)), 0, z, .13, "pierre_l", 12) for s in (-1, 1) for k, q in enumerate((.28, .66, 1.04))]; [cyl(x - q, Y(AXE + s * (2 - .13 + .06 * k)), z, z + .04, .11, "coupe", 12) for s in (-1, 1) for k, q in enumerate((.28, .66, 1.04))]   # 2026-12-25 — le grand portail, OUVERT : le seuil et ses colonnettes
        for a, b in ((XO - 1.2, XC0 - .5), (XC1 + .5, PL["ABSIDE"]["x"])): boite(a, b, Y(CS + 1), Y(CS), 0, z, "pierre"); boite(a + .05, b - .05, Y(CS + 1) + .05, Y(CS) - .05, z, z + .04, "coupe")
        for x in (XC0, XC1): s = 1 if x == XC0 else -1; boite(x - .5, x + .5, Y(PL["BRAS"]["s"] + 1), Y(CS), 0, z, "pierre"); boite(x - .45, x + .45, Y(PL["BRAS"]["s"] + 1) + .05, Y(CS) - .05, z, z + .04, "coupe")
        p = PL["PORTE_SUD"]; yb = PL["BRAS"]["s"]
        for a, b in ((XC0 - .5, p["x"] - p["l"] / 2), (p["x"] + p["l"] / 2, XC1 + .5)): boite(a, b, Y(yb + 1), Y(yb), 0, z, "pierre"); boite(a + .05, b - .05, Y(yb + 1) + .05, Y(yb) - .05, z, z + .04, "coupe")
        for a, b in ((XC0 + .5, p["x"] - 2.25), (p["x"] + 2.25, XC1 - .5)): boite(a, b, Y(yb), Y(yb - .62), 0, z, "pierre"); boite(a + .03, b - .05, Y(yb) - .04, Y(yb - .62) - .05, z, z + .04, "coupe")      # 2026-12-27 — le bas du mur s'avance autour de la porte (ornements.py)
        p = PL["PORTE_SUD"]; boite(p["x"] - p["l"] / 2, p["x"] + p["l"] / 2, Y(yb + .72), Y(yb + .42), 0, z * .92, "chene"); boite(p["x"] - p["l"] / 2, p["x"] + p["l"] / 2, Y(yb + .74), Y(yb + .40), .28, .36, "fer"); boite(p["x"] - .03, p["x"] + .03, Y(yb + .74), Y(yb + .40), 0, z * .92, "noyer")   # le portail du bras sud, fermé
        for i in range(2, 5):
            a, b = AG[i], AG[i + 1]; d = (b - a).normalized(); n = Vector((-d.y, d.x, 0)); q = [a, b, b + n, a + n]
            for z0, z1, m in ((0, z, "pierre"), (z, z + .04, "coupe")):
                bm = bmesh.new(); lo = [bm.verts.new((v.x, v.y, z0)) for v in q]; hi = [bm.verts.new((v.x, v.y, z1)) for v in q]; bm.faces.new(lo[::-1]); bm.faces.new(hi); [bm.faces.new((lo[j], lo[(j + 1) % 4], hi[(j + 1) % 4], hi[j])) for j in range(4)]; lie(bm, m)
    return f
groupe("sud", bas())
def vantail(i):                                       # un vantail du grand portail, rabattu dans la nef : les planches, deux pentures, un anneau
    def f():
        if not DESSUS: v = PL["VANTAUX"][i]; q = haut_ogive(3.8, 3.8, 6.4); return grand_vantail(v["x"], v["x"] + v["l"], lambda x: q(1.9 - (x - v["x"]) * 1.9 / v["l"]), Y(v["y"] + v["e"] / 2), -1 if i else 1, dehors=True)      # 2026-12-27 — de l'intérieur, le vantail est entier ; coupé, il n'existe que vu du dessus
        v = PL["VANTAUX"][i]; x0, x1, y0, y1 = v["x"], v["x"] + v["l"], Y(v["y"] + v["e"]), Y(v["y"]); h = Z["coupe"]; boite(x0, x1, y0, y1, 0.05, h, "chene", 0.02); boite(x0 + .02, x1 - .02, y0 + .02, y1 - .02, h, h + .03, "coupe"); [boite(x0 + v["l"] * k / 5 - .012, x0 + v["l"] * k / 5 + .012, y0 - .012, y1 + .012, .06, h - .02, "noyer") for k in range(1, 5)]
        [boite(x0, x1 - .22, y0 - .03, y1 + .03, q, q + .1, "fer") for q in (.22, .72)]; [boule(x1 - .22, y0 - .03, q + .05, .09, "fer") for q in (.22, .72)]; tour([(.10, .52), (.13, .55), (.10, .58)], "laiton", x1 - .32, y0 - .06, 10)
    return f
groupe("vantail_n", vantail(0)); groupe("vantail_s", vantail(1))
def pile_coupee(x, y, r):
    def f(): base(x, y, r); z = Z["coupe"]; cyl(x, y, 0.8, z, r * .74, "pierre_l", 18); [cyl(x + r * .8 * math.cos(a), y + r * .8 * math.sin(a), 0.8, z, r * .25, "pierre_l", 10) for a in (i * math.pi / 2 for i in range(4))]; cyl(x, y, z, z + .03, r * .70, "coupe", 18); [cyl(x + r * .8 * math.cos(a), y + r * .8 * math.sin(a), z, z + .03, r * .22, "coupe", 10) for a in (i * math.pi / 2 for i in range(4))]
    return f
groupe("pile", pile_coupee(XO + T, Y(YS), 0.85)); groupe("pileg", pile_coupee(XC0, Y(YS), 1.25)); groupe("pilea", pile_coupee(AR[2].x, AR[2].y, 0.68))
C0 = PL["CHAISES"]; groupe("chaise0", lambda: chaise(C0[0]["x"], Y(C0[0]["y"]))); groupe("chaise1", lambda: chaise(C0[1]["x"], Y(C0[1]["y"]), m="chene"))
groupe("stalle_n", stalles(1)); groupe("stalle_s", stalles(-1)); groupe("autel", autel); groupe("prie", prie(PL["PRIE"][0])); groupe("bruloir", bruloir); groupe("fonts", fonts); groupe("lutrin", lutrin); groupe("madone", madone)
PIECES = ["mur0", "mur1", "mur2", "abside", "bras", "horloge", "orgue", "garde", "sud", "pile", "pileg", "pilea", "chaise0", "chaise1", "stalle_n", "stalle_s", "autel", "prie", "bruloir", "fonts", "lutrin", "madone", "vantail_n", "vantail_s"]
if MODE == "jeu" and any(q.startswith("co_") for q in SEULS or []):      # 2026-12-26 — LE MOBILIER DU CONCERT : modelé seulement quand on demande ses pièces, il ne laisse donc aucune ombre dans le reste de l'église
    exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "concert.py")).read(), globals()); PIECES += CONCERT
# ce que le jeu répète lui-même : posé ici pour l'ombre, le soleil et les panoramas
for i, c in enumerate(C0[2:]): pose(f"chaise{(i * 7) % 3 // 2}", "repete", tr(c["x"] - C0[(i * 7) % 3 // 2]["x"], C0[(i * 7) % 3 // 2]["y"] - c["y"]))
for p in PL["PRIE"][1:]: pose("prie", "repete", tr(0, PL["PRIE"][0]["y"] - p["y"]))
for x in XP[1:-1] + [XC1 + T]: pose("pile", "coupes", tr(x - XO - T, 0)) if x != XO + T else None
pose("pileg", "coupes", tr(XC1 - XC0, 0)); pose("pilea", "coupes", tr(AR[3].x - AR[2].x, AR[3].y - AR[2].y)); pose("pilea", "coupes", tr(AR[4].x - AR[2].x, AR[4].y - AR[2].y))
if MODE != "jeu":
    mur_nef("sud_haut", range(9), YS, -1); piles_nef("sud_haut", XP + XQ, YS, -1)
    def ouest(): n0 = len(G.get(DANS[0], [])); rose("roseo", 20.0, 5.0, 12.0, ZM + 2.6, 7.4); plaque([(-6, 0), (-1.9, 0)] + ogive(0, 3.8, 0, 3.8, 6.4, 12)[1:-1] + [(1.9, 0), (6, 0), (6, 7.4), (-6, 7.4)], [], 0.5, 1.0, "pierre"); tambour(3.8, 3.8, 6.4, 0.34); moulure(0, 3.8, 0, 3.8, 6.4, -0.05, 0.16, e=0.1); [[(plaque(ogive(s * (3 + 1.15 * (j % 2)), 0.9, 1.0 + 3.2 * k, 3.0 + 3.2 * k, 3.7 + 3.2 * k, 6), [], -0.01, 0.04, "pierre_o"), socle(s * (3 + 1.15 * (j % 2)), -0.33, 1.0 + 3.2 * k, 0.32), statue(s * (3 + 1.15 * (j % 2)), -0.35, 1.0 + 3.2 * k, 1.9, *(OUEST[k][j + 2 if s > 0 else 1 - j] if k < 2 else (PROPHETES[(j + 2 * (k % 2) + (s > 0) + k // 2) % 4], HAUT[k - 2][j + 2 if s > 0 else 1 - j])), mir=(j + k + (s > 0)) % 2 == 1), moulure(s * (3 + 1.15 * (j % 2)), 0.9, 1.0 + 3.2 * k, 3.0 + 3.2 * k, 3.7 + 3.2 * k, -0.05, 0.07)) for j in range(2) for k in range(4)] for s in (-1, 1)]; [setattr(o, "matrix_world", tr(XO, Y(AXE)) @ Matrix.Rotation(math.pi / 2, 4, 'Z') @ o.matrix_basis) for o in G[DANS[0]][n0:]]
    def sud_(): n0 = len(G.get(DANS[0], [])); l = XC1 - XC0; rose("roseo", 20.4, 5.0, l, None, 7.0, BAIES_S); sud_laon(); plaque([(-l / 2, 0), (-1.6, 0)] + ogive(0, 3.2, 0, 3.2, 5.4, 12)[1:-1] + [(1.6, 0), (l / 2, 0), (l / 2, 7.0), (-l / 2, 7.0)], [], 0.5, 1.0, "pierre"); [grand_vantail(s * 1.6, s * .008, haut_ogive(3.2, 3.2, 5.4), 0.36, -1, clef=s > 0) for s in (-1, 1)]; moulure(0, 3.2, 0, 3.2, 5.4, -0.05, 0.14, e=0.1); [setattr(o, "matrix_world", tr((XC0 + XC1) / 2, Y(PL["BRAS"]["s"])) @ Matrix.Rotation(math.pi, 4, 'Z') @ o.matrix_basis) for o in G[DANS[0]][n0:]]; [boite(x - .5, x + .5, Y(PL["BRAS"]["s"]), Y(CS), 0, ZM, "pierre") for x in (XC0, XC1)]; [boite(x - .5, x + .5, Y(CS), Y(YS) - .5, ZA + 1, ZM, "pierre") for x in (XC0, XC1)]
    groupe("sud_haut", lambda: (ouest(), sud_()))
    def voutes():
        for x in [XO + k * T for k in range(NB)] + XQ[:2]: voute(x, x + T, Y(YS), Y(YN), ZN, ZC - ZN); voute(x, x + T, Y(YN), Y(CN), ZI, 4.6, 10, 0.11); voute(x, x + T, Y(CS), Y(YS), ZI, 4.6, 10, 0.11)
        voute(XC0, XC1, Y(YS), Y(YN), ZN, ZC - ZN, 22, 0.22); voute(XC0, XC1, Y(YN), Y(PL["BRAS"]["n"]), ZN, ZC - ZN); voute(XC0, XC1, Y(PL["BRAS"]["s"]), Y(YS), ZN, ZC - ZN); c = Vector((PL["ABSIDE"]["x"], Y(AXE), 0)); h = ZC - ZN; bm = bmesh.new(); n = 12
        for i in range(5):                            # l'abside : cinq voûtains qui montent à la clef
            a, b = AR[i], AR[i + 1]; g = lambda u, v: (lambda q: (c.x + (q.x - c.x) * v, c.y + (q.y - c.y) * v, ZN + max(brise(6 * v, 12, h), brise((u - .5) * 3.7, 3.7 / max(.2, v) * v, min(h, 5.0)) * min(1, v * 1.6) if v > .3 else 0)))(a.lerp(b, u)); V = [[bm.verts.new(g(p / n, max(0.001, q / n))) for q in range(n + 1)] for p in range(n + 1)]
            uv = bm.loops.layers.uv.verify()
            for p in range(n):
                for q in range(n):
                    f = bm.faces.new((V[p][q], V[p + 1][q], V[p + 1][q + 1], V[p][q + 1]))
                    for l, (e, k) in zip(f.loops, ((p, q), (p + 1, q), (p + 1, q + 1), (p, q + 1))): l[uv].uv = ((e / n - .5) * 3.7 * k / n + i * 7, k / n * 9.5)
        lie(bm, "voute"); [tube([(c.x + (a.x - c.x) * v, c.y + (a.y - c.y) * v, ZN + brise(6 * v, 12, h) - .08) for v in (j / 14 for j in range(15))], 0.17, "pierre_l") for a in AR]; clef(c.x, c.y, ZC - .2, .5); bm = bmesh.new(); U = [[bm.verts.new((*(AR[i].lerp(AG[i], j / 6)).xy, ZI + brise((j / 6 - .5) * 4.5, 4.5, 4.4))) for j in range(7)] for i in range(6)]; uv = bm.loops.layers.uv.verify(); [[setattr(l[uv], 'uv', ((e + i) * 5.2, (k + j) * .92)) for l, (e, k) in zip(bm.faces.new((U[i][j], U[i + 1][j], U[i + 1][j + 1], U[i][j + 1])).loops, ((0, 0), (1, 0), (1, 1), (0, 1)))] for i in range(5) for j in range(6)]; lie(bm, "voute")
    groupe("voutes", voutes)
    def ecoincons():                                  # 2026-12-25 — au bout de chaque bas-côté, le mur au-dessus de l'arc : sans lui, un trou noir se voyait de toute la nef, entre la voûte et le mur du bras
        for x in (XC0, XC1):
            for a, b in ((CN, YN), (YS, CS)): n0 = len(G.get(DANS[0], [])); l = b - a; plaque([(-l / 2, ZA + 1.2)] + [(-l / 2 + l * i / 16, ZI + brise(l * i / 16, l, 4.55)) for i in range(17)] + [(l / 2, ZA + 1.2)], [], 0, 0.98, "pierre"); [setattr(o, "matrix_world", tr(x, Y((a + b) / 2)) @ Matrix.Rotation(math.pi / 2, 4, 'Z') @ o.matrix_basis) for o in G[DANS[0]][n0:]]
    groupe("voutes", ecoincons)
    groupe("voutes", lambda: [boite(XC0 - .4, XC1 + .4, Y(PL["BRAS"]["n"]) + .02, Y(PL["BRAS"]["n"]) + .4, ZM - .8, ZC + 1, "pierre"), boite(XC0 - .4, XC1 + .4, Y(PL["BRAS"]["s"]) - .4, Y(PL["BRAS"]["s"]) - .02, ZM - .8, ZC + 1, "pierre"), boite(XO - .4, XO - .02, Y(YS), Y(YN), ZM - .4, ZC + 1, "pierre")])      # … et les trois pignons, au-dessus des roses, jusqu'à la voûte
    def bouche():                                     # les bouts des bas-côtés (un mur, une niche et son saint), le dessus de leurs voûtes et du tour de l'autel, une fente dans deux colonnes : là où l'on voyait le vide
        for a, b in ((CN, YN), (YS, CS)):
            n0 = len(G.get(DANS[0], [])); l = b - a; ar = ogive(0, 1.9, 2.0, 5.2, 6.6, 8); plaque([(-l / 2 - .6, 0), (l / 2 + .6, 0), (l / 2 + .6, ZA + .1), (-l / 2 - .6, ZA + .1)], [ar], 0.3, 0.6, "pierre"); boite(-1.2, 1.2, 0.36, 0.48, 1.6, 7.0, "pierre_o"); moulure(0, 1.9, 2.0, 5.2, 6.6, -0.02, 0.12, e=0.08); boite(-1.25, 1.25, -0.28, 0.55, 1.75, 2.0, "pierre_l", 0.05); (lambda q: statue(0, 0.02, 2.0, 2.9, q, CHAPELLES[q]))("barbe" if a == YS else "baptiste"); [setattr(o, "matrix_world", tr(XO, Y((a + b) / 2)) @ Matrix.Rotation(math.pi / 2, 4, 'Z') @ o.matrix_basis) for o in G[DANS[0]][n0:]]
        [boite(a, b, Y(c), Y(d), ZA + .06, ZA + .2, "voute") for a, b in ((1, XC0 - .5), (XC1 + .5, 68)) for c, d in ((YN - .1, CN - 1.1), (CS + 1.1, YS + .1))]; [boite(61.7, 62.3, Y(q) - .28 * k if k > 0 else Y(q) + .02, Y(q) - .02 if k > 0 else Y(q) + .28, 5.4, 8.6, "pierre_l") for q, k in ((CN, -1), (CS, 1))]
        for i in range(5): bm = bmesh.new(); bm.faces.new([bm.verts.new((q.x, q.y, ZA + .1)) for q in (AR[i], AR[i + 1], AG[i + 1] + (AG[i + 1] - Vector((68, Y(AXE), 0))) * .1, AG[i] + (AG[i] - Vector((68, Y(AXE), 0))) * .1)]); lie(bm, "voute")
    groupe("voutes", bouche)
    def toits():                                      # rien ne doit entrer que par les vitraux
        [boite(a, b, Y(c), Y(d), ZM + .5, ZM + .7, "noir") for a, b, c, d in ((1, W, YS + .62, 27), (XC0 - .5, XC1 + .5, 58.1, YS)) if MODE == "soleil"]; boite(XC0, XC1, Y(58.4), Y(58.2), 0, 7, "noir"); [boite(a, b, Y(CS + 1.2), Y(YS) - .5, ZA + 1.0, ZA + 1.2, "noir") for a, b in ((1, XC0), (XC1, 68))]
        for i in range(5):
            bm = bmesh.new(); bm.faces.new([bm.verts.new((q.x, q.y, ZA + 1.05)) for q in (AR[i], AR[i + 1], AG[i + 1] + (AG[i + 1] - Vector((68, Y(AXE), 0))) * .12, AG[i] + (AG[i] - Vector((68, Y(AXE), 0))) * .12)]); lie(bm, "noir")
        boite(1, XO - .5, Y(CS + 1), Y(CN - 1), 0, ZM, "noir")
    groupe("voutes", toits)
LUS = [(12, AXE), (24, AXE), (36, AXE), (50.5, AXE), (62, AXE)]
if MODE in ("pano", "maille"): groupe("lustres", lambda: [lustre(x, Y(y), 11.0, 1.9 if x == 50.5 else 1.5, 16 if x == 50.5 else 12) for x, y in LUS])
for n, L in G.items():
    if n.startswith("_"): [setattr(o, "hide_render", True) for o in L]

# ─── LA MAILLE ───────────────────────────────────────────────────────────────
if MODE == "maille":
    import numpy as np
    dg = bpy.context.evaluated_depsgraph_get(); bpy.context.view_layer.update(); HORS = ("coupes", "sud", "pile", "pileg", "pilea"); MES, POSES, COMPTE = {}, [], {}
    def releve(o):                                    # (sommets, triangles, matière, lisse) d'un objet, dans son repère
        ev = o.evaluated_get(dg); me = ev.to_mesh(); me.calc_loop_triangles(); v = np.zeros(len(me.vertices) * 3, np.float32); me.vertices.foreach_get("co", v); t = np.zeros(len(me.loop_triangles) * 3, np.int32); me.loop_triangles.foreach_get("vertices", t); m = (o.data.materials[0] or me.materials[0]).name; l = bool(len(me.polygons)) and me.polygons[0].use_smooth; ev.to_mesh_clear(); return v.reshape(-1, 3), t.reshape(-1, 3), m, l
    mobiles = set(o.name for o in G["repete"] + G["chaise0"] + G["chaise1"] + G["prie"])
    for g, L in G.items():
        if g.startswith("_") or g in HORS: continue
        for o in L:
            if o.name in mobiles: continue
            k = o.data.name
            if k not in MES: MES[k] = releve(o)
            if not len(MES[k][1]): continue
            POSES.append((k, np.array(o.matrix_world, np.float32)[:3])); COMPTE[g] = COMPTE.get(g, 0) + len(MES[k][1])
    print("MAILLE triangles", sum(COMPTE.values()), COMPTE, "moules", len(MES), "triangles des moules", sum(len(q[1]) for q in MES.values()), "poses", len(POSES), flush=True)
    noms = {k: i for i, k in enumerate(MES)}; np.savez(os.path.join(OUT, "maille.npz"), moules=np.array([(v, t, m, l) for v, t, m, l in MES.values()], dtype=object), poses=np.array([noms[k] for k, _ in POSES]), mat=np.array([q for _, q in POSES]))
    # D'où regarder ? Pour chaque endroit de l'église, les panoramas qui voient le mieux ce qu'on y voit : on lance des rayons depuis l'œil, puis depuis chaque point de vue vers ce qu'ils touchent.
    from mathutils.bvhtree import BVHTree
    ks = list(MES.keys()); VV, TT, n0 = [], [], 0
    for k, mw in POSES: v, t = MES[k][0], MES[k][1]; VV.append(v @ mw[:, :3].T + mw[:, 3]); TT.append(t + n0); n0 += len(v)
    VV, TT = np.concatenate(VV), np.concatenate(TT); arbre = BVHTree.FromPolygons(VV.tolist(), TT.tolist()); YX = [Vector((x, Y(y), z)) for x, y, z in PL["YEUX"]]; DIRS = [Vector((math.cos(a) * math.sqrt(1 - z * z), math.sin(a) * math.sqrt(1 - z * z), z)) for z, a in ((-0.35 + 1.33 * (i + .5) / 220, i * 2.399963) for i in range(220))]
    TOUT_B = []; GX, GY, MEILLEURS, bilan = [4 + 2 * i for i in range(38)], [29.5 + 2 * j for j in range(14)], [], []
    for y in GY:
        for x in GX:
            o = Vector((x, Y(y), 1.8))
            # 2026-12-26 — le milieu de la case peut tomber DANS une pile : l'œil n'y voit que de la pierre, et le choix s'y faisait au hasard. On le pousse vers l'endroit le plus dégagé de la case.
            aise = lambda p_: min((arbre.ray_cast(p_, Vector((math.cos(TAU * q / 12), math.sin(TAU * q / 12), 0)))[3] or 9) for q in range(12))
            if aise(o) < .45: o = max([o] + [Vector((x + a_, Y(y + b_), 1.8)) for a_ in (-.85, 0, .85) for b_ in (-.85, 0, .85)], key=lambda p_: aise(p_) - (9 if arbre.ray_cast(p_, Vector((0, 0, -1)))[3] is None else 0))
            B_ = np.zeros((220, len(YX)), np.float32); nb = 0
            for i, d in enumerate(DIRS):
                P_, N_, _, dist = arbre.ray_cast(o, d)
                if P_ is None or P_.z < 0.05 or dist < 0.05: B_[i] = 1; continue                                   # le pavement a sa propre image
                nb += 1; e = max(0.05, abs(N_.dot(d))) / dist ** 2
                for j, q in enumerate(YX):
                    w = P_ - q; l = w.length; c = abs(N_.dot(w)) / l; h_ = arbre.ray_cast(q, w / l, l - 0.12 - 0.01 * l)[0]
                    if h_ is None: B_[i, j] = min(1.0, math.sqrt(max(0.02, c) / l ** 2 / e))
            TOUT_B.append(B_.copy()); choix, m, V_ = [], np.zeros(220, np.float32), np.where(B_ > 0, .6 + .4 * B_, 0)      # voir compte plus que voir finement : un endroit que personne ne voit est un aplat
            # 2026-12-26 — la clôture peinte passe d'abord : elle tient peu de place dans l'église, et on la regarde à un mètre, de biais. D'où l'on en voit quelque chose, on prend le point de vue qui la montre le mieux ; à moins de six mètres, jusqu'à trois qui se complètent, sinon des silhouettes se découpent derrière les figures.
            if y < 36.4:
                pts = []
                for c_ in PL["CLOTURE"]:
                    for u_ in np.linspace(.04, .96, int(c_["w"] * 5)):
                        for z_ in (1.6, 1.85, 2.1, 2.35, 2.6):
                            d = Vector((c_["x"] + u_ * c_["w"], Y(c_["y"] + .12), z_)) - o
                            if d.length > 11: continue
                            d.normalize(); P_, N_, _, dist = arbre.ray_cast(o, d)
                            if P_ is not None and P_.z > 1.44 and c_["y"] - .1 < H - P_.y < c_["y"] + .6 and c_["x"] - .1 < P_.x < c_["x"] + c_["w"] + .1: pts.append((P_, N_, abs(N_.dot(d)) / dist ** 2, dist))
                if pts:
                    w_ = np.array([q[2] for q in pts]); vc = np.zeros((len(pts), len(YX)), np.float32)
                    for j, q in enumerate(YX):
                        for i, (P_, N_, _, _) in enumerate(pts):
                            w = P_ - q; l = w.length; c = abs(N_.dot(w)) / l
                            if l < 9 and c > .10 and arbre.ray_cast(q, w / l, l - .05)[0] is None: vc[i, j] = min(1.0, .5 + c / l)
                    mc = np.zeros(len(pts), np.float32)
                    for _ in range(3 if min(q[3] for q in pts) < 6 else 1):
                        g_ = (np.maximum(vc, mc[:, None]) * w_[:, None]).sum(0) - (mc * w_).sum(); g_[choix] = -1; j = int(np.argmax(g_))
                        if g_[j] < .03 * w_.sum(): break
                        choix.append(j); mc = np.maximum(mc, vc[:, j]); m = np.maximum(m, V_[:, j])
            for _ in range(4 - len(choix)): g_ = np.maximum(V_, m[:, None]).sum(0); g_[choix] = -1; j = int(np.argmax(g_)); choix.append(j); m = np.maximum(m, V_[:, j])
            m3 = np.max(B_[:, choix[:3]], axis=1); MEILLEURS.append(choix); bilan.append((x, y, float((m3 <= 0).mean()), float(m3.mean()), nb))
    np.savez_compressed(os.path.join(OUT, "voit.npz"), B=np.array(TOUT_B, np.float16)); np.savez(os.path.join(OUT, "meilleurs.npz"), gx=GX, gy=GY, c=np.array(MEILLEURS), b=np.array(bilan)); ici = [q for q in bilan if 23 < q[0] < 45 and 37 < q[1] < 47]; print("REGARD parmi les chaises : trous", round(100 * sum(q[2] for q in ici) / len(ici), 1), "% finesse", round(sum(q[3] for q in ici) / len(ici), 2), flush=True)
    META = {"couleurs": {}, "chaises": {}}
    for g in ("chaise0", "chaise1", "prie"):           # le mobilier, vrai volume : une chaise se voit de tout près
        META["chaises"][g] = []; base_ = C0[0] if g == "chaise0" else C0[1] if g == "chaise1" else PL["PRIE"][0]
        for o in G[g]: v, t, m, l = releve(o); w = v @ np.array(o.matrix_world, np.float32)[:3, :3].T + np.array(o.matrix_world, np.float32)[:3, 3]; w[:, 0] -= base_["x"]; w[:, 1] = Y(base_["y"]) - w[:, 1]; META["chaises"][g].append({"v": np.round(w * 1000).astype(int).ravel().tolist(), "t": t.ravel().tolist(), "m": m, "l": l})
        print("MOBILIER", g, sum(len(q["t"]) // 3 for q in META["chaises"][g]), "triangles", flush=True)
    META["feux"] = [[round(x, 3), round(H - y, 3), round(z, 3), round(r_, 3)] for x, y, z, r_ in FEUX]; print("FEUX", len(FEUX)); json.dump(META, open(os.path.join(OUT, "mobilier.json"), "w")); sys.exit(0)

# ─── LA LUMIÈRE ──────────────────────────────────────────────────────────────
def lampe(t, x, y, z, e, c, **k):
    l = bpy.data.lights.new("l", t); l.energy = e; l.color = c; [setattr(l, a, v) for a, v in k.items()]; o = bpy.data.objects.new("l", l); o.location = (x, Y(y), z); S.objects.link(o); return o
bg = next(n for n in sc.world.node_tree.nodes if n.type == 'BACKGROUND'); sun = bpy.data.objects["Soleil"]; LJ, LN = [], []
def ciel(c, f): bg.inputs[0].default_value = (*c, 1); bg.inputs[1].default_value = f
def feux():                                           # les lumières de la nuit : couronnes, autel, brûloir, orgue ; et la lune par la rose
    c = (1.0, 0.66, 0.34); k = 1.0 if MODE == "jeu" else 1.25; [LN.append(lampe('POINT', x, y, 10.6 if MODE == "pano" else 7.5, 620 * k, c, shadow_soft_size=1.2)) for x, y in LUS]; LN.append(lampe('POINT', 68, AXE, 3.6, 260, c, shadow_soft_size=0.5)); LN.append(lampe('POINT', PL["BRULOIR"]["x"] + 1.1, 33.4, 2.0, 60, c, shadow_soft_size=0.3)); LN.append(lampe('POINT', OX, YN + 2.0, 16.2, 130, (1.0, 0.74, 0.44), shadow_soft_size=0.4)); LN.append(lampe('POINT', 50.5, 31.5, 3.2, 110, c, shadow_soft_size=0.6)); LN.append(lampe('POINT', 54.4, 31.0, 3.2, 40, c, shadow_soft_size=0.3)); [LN.append(lampe('POINT', x, 33.6, 4.2, 70, c, shadow_soft_size=0.4)) for x in [XB[i] + 3 for i in range(9)] + [73]]; LN.append(lampe('AREA', 50.5, 33.5, 23, 420, (0.42, 0.52, 1.0), shape='DISK', size=9)); LN[-1].rotation_euler = (math.radians(-35), 0, 0)
def nuit(on):
    for e, a, b in VERRES: e.inputs[1].default_value = b if on else a
    for b, x, y in NUIT: b.inputs['Emission Strength'].default_value = y if on else x
    for L, v in ((LN, on), (LJ, not on)): [setattr(o, "hide_render", not v) for o in L]
feux()
if any(n.startswith("co_") for n in PIECES): [LN.append(lampe('POINT', x, y, PL["ESTRADE"]["z"] + 2.3, 95, (1.0, 0.70, 0.40), shadow_soft_size=.25)) for x, y in PL["CONCERT"]["CANDELABRES"]]
if MODE == "pano":                                    # 2026-12-26 — la clôture a ses propres lampes, qui n'éclairent qu'elle : le bas-côté garde son ombre, et rien d'autre n'est à recalculer
    sur = bpy.data.collections.new("cloture"); [sur.objects.link(o) for o in G["cloture"]]
    for c in PL["CLOTURE"]:
        for L_, z, e, c_ in ((LJ, 3.15, 27 * c["w"], (1.0, 0.91, 0.78)), (LN, 3.05, 6 * c["w"], (1.0, 0.70, 0.40))): a = lampe('AREA', c["x"] + c["w"] / 2, c["y"] - 2.9, z, e, c_, shape='RECTANGLE', size=c["w"], size_y=.5); a.rotation_euler = (math.radians(-70), 0, 0); a.visible_camera = False; a.light_linking.receiver_collection = sur; L_.append(a)
    # 2026-12-27 — la même chose pour l'arcature peinte du bas-côté sud et pour l'horloge : une lampe douce qui n'éclaire qu'elles
    sur2, sur3 = bpy.data.collections.new("arcs"), bpy.data.collections.new("horloge"); [sur2.objects.link(o) for o in ARCS]; [sur3.objects.link(o) for o in G["horloge"]]
    for L_, e, c_ in ((LJ, 1, (1.0, .84, .62)), (LN, .42, (1.0, .72, .42))):
        for q, x, y, z, w, h, t, c2_ in [(25, XB[k] + T / 2, CS - 3.0, 3.6, 5, .6, -62, sur2) for k in range(9)] + [(75, PL["HORLOGE"]["x"], PL["HORLOGE"]["y"] + 4.6, 5.6, 4.5, .8, 52, sur3)]: a = lampe('AREA', x, y, z, q * e, c_, shape='RECTANGLE', size=w, size_y=h); a.rotation_euler = (math.radians(t), 0, 0); a.visible_camera = False; a.light_linking.receiver_collection = c2_; L_.append(a)
voir = lambda n, v=True, r=True: [(setattr(o, "visible_camera", v), setattr(o, "hide_render", not r)) for o in G.get(n, [])]
if MODE == "jeu":
    a = lampe('AREA', 38, 58, 34, 11500, (1.0, 0.95, 0.85), shape='RECTANGLE', size=80, size_y=26); a.rotation_euler = (math.radians(34), 0, 0); LJ.append(a); a = lampe('AREA', 38, 44, 30, 2600, (0.80, 0.88, 1.0), shape='RECTANGLE', size=80, size_y=16); LJ.append(a); sun.hide_render = True
    json.dump({"mats": ID}, open(os.path.join(OUT, "ancres-bains.json"), "w")); COL = [0, 20, 40, 60, W]; noms = [f"fond{i}" for i in range(4)] + PIECES
    # 2026-12-25 — DEUX PIÈCES QUI SE TOUCHENT SE RENDENT ENSEMBLE à leur jointure : la pile commune, enfoncée dans le mur voisin, gardait le noir de ce qui y était enfermé.
    # `build-nef.py` coupe au milieu d'une travée (`COUPE`), là où il n'y a rien à cacher.
    AVEC = {"mur0": ("mur1",), "mur2": ("abside",)}; LARGE = {"mur0": 28, "mur2": 70}
    def cadre_de(n):
        if n.startswith("fond"): i = int(n[4:]); return max(0, COL[i] - 1), min(W, COL[i + 1] + 1), 0, H
        bpy.context.view_layer.update(); p = [o.matrix_world @ Vector(c) for o in G[n] for c in o.bound_box]; u, v = [q.x for q in p], [q.y + q.z for q in p]; return max(0, math.floor(min(u) - .3)), LARGE.get(n, min(W, math.ceil(max(u) + .3))), max(0, math.floor(min(v) - .3)), min(math.ceil(H), math.ceil(max(v) + .3))
    if not SEULS or SEULS[0] != "ensemble": json.dump({"H": H, "PPC": FIN, "cadres": {n: cadre_de(n) for n in noms}, "dalles": COL}, open(os.path.join(OUT, "cadres-rendu.json"), "w"))
    for passe in PASSES:
        nuit(passe == "nuit"); ciel((0.20, 0.27, 0.62) if passe == "nuit" else (0.86, 0.90, 1.0), 0.10 if passe == "nuit" else 0.55)
        [voir(g, False, False) for g in ("sud_haut", "voutes", "lustres")]
        for n in (["ensemble"] if SEULS and SEULS[0] == "ensemble" else noms):
            if SEULS and n not in SEULS and not (n.startswith("fond") and "fond" in SEULS): continue
            # 2026-12-26 — l'estrade se rend SANS ses meubles : elle gardait leurs ombres, visibles tant que la troupe n'avait encore rien posé dessus (et sous l'autre morceau, dont les places changent). Le jeu peint l'ombre de chaque meuble (`concertJeu.js`)
            gr = "fond" if n.startswith("fond") else n; [voir(g, n == "ensemble" or g == gr or g in AVEC.get(gr, ()), not (g.startswith("co_") and g != gr and (gr in ("co_estrade", "co_nu") or g == "co_nu"))) for g in G if not g.startswith("_") and g not in ("sud_haut", "voutes", "lustres")]; P.cadre(sc, cam, (0, W, 0, H) if n == "ensemble" else cadre_de(n))
            if n == "ensemble": sc.render.image_settings.file_format = 'PNG'; sc.render.filepath = os.path.join(OUT, f"ensemble-{passe}.png"); bpy.ops.render.render(write_still=True)
            else: P.exr(sc, f"{passe}-{n}")
            print("PIÈCE", passe, n, "OK", flush=True)
elif MODE == "soleil":
    nuit(False); [setattr(o, "hide_render", True) for o in LJ + LN]; ciel((0, 0, 0), 0); [voir(g, g not in ("sud_haut", "voutes", "coupes", "sud"), g != "coupes") for g in G if not g.startswith("_")]; [voir(g, True) for g in ("coupes",)]
    for e, *_ in VERRES: e.inputs[1].default_value = 0
    for b, *_ in NUIT: b.inputs['Emission Strength'].default_value = 0
    vl = bpy.context.view_layer; vl.use_pass_diffuse_direct = vl.use_pass_diffuse_indirect = vl.use_pass_diffuse_color = True   # 2026-12-25 — la tache (directe) et ce qu'elle renvoie, à part : `tools/build-nef.py` sature l'une et pas l'autre
    sc.render.film_transparent = False; sun.hide_render = False; sun.data.angle = math.radians(1.6); P.cadre(sc, cam, (0, W, 0, H)); C = ["#ffb765", "#ffd9a0", "#fff0d4", "#fff6e6", "#ffeecd", "#ffcf8c", "#ff9a55"]
    for i, h in enumerate(PL["HEURES"]):
        if SEULS and str(h) not in SEULS: continue
        x, y, z = PL["SOLEILS"][i]; sun.data.energy = 9.0; sun.data.color = lin(C[i])[:3]; sun.rotation_euler = Vector((-x, y, -z)).normalized().to_track_quat('-Z', 'Y').to_euler(); P.exr(sc, f"soleil-{i}"); print("HEURE", h, "OK", flush=True)
else:
    V = {"nef": (31.0, AXE, 1.55), "croisee": (50.5, 44.5, 1.7), "orgue": (OX, YN + 1.9, 15.1), "choeur": (62.8, AXE, 1.6), **{f"y{i}": tuple(q) for i, q in enumerate(PL.get("YEUX", []))}}; [voir(g, True, g not in ("coupes", "sud", "pile", "pileg", "pilea")) for g in G if not g.startswith("_")]
    cd = bpy.data.cameras.new("Pano"); co = bpy.data.objects.new("Pano", cd); S.objects.link(co); sc.camera = co; cd.type = 'PANO'
    for q in (cd, getattr(cd, "cycles", None)):
        try: q.panorama_type = 'EQUIRECTANGULAR'
        except Exception: pass
    [setattr(o, "visible_camera", False) for g in G if not g.startswith("_") for o in G[g] if o.data.materials and o.data.materials[0] and o.data.materials[0].name == "flamme"]      # ⚠️ après `voir`, qui remet tout visible
    sc.render.film_transparent = False; sc.render.pixel_aspect_x = 1.0; sc.render.resolution_x, sc.render.resolution_y = FIN, FIN // 2; sc.render.image_settings.file_format = 'PNG'; sc.cycles.max_bounces = 6; sun.data.angle = math.radians(1.0)
    for x, y, z, e, s in ((22, AXE, 26, 1500, 40), (50.5, AXE, 27, 700, 9), (62, AXE, 26, 700, 14)): a = lampe('AREA', x, y, z, e, (1.0, 0.93, 0.82), shape='RECTANGLE', size=s, size_y=9); a.visible_camera = False; a.data.energy *= 1.3; LJ.append(a)
    for x, l, e in ((22, 38, 1500), (50.5, 9, 700), (62, 12, 500)): a = lampe('AREA', x, AXE, 11.5, e, (1.0, 0.92, 0.80), shape='RECTANGLE', size=l, size_y=6); a.rotation_euler = (math.pi, 0, 0); a.visible_camera = False; LJ.append(a)
    
    if os.environ.get("GENS"):                        # 2026-12-25 — DE QUOI POSER LES GENS DANS LA VUE : `GENS=1 … pano 5120 1`. Voir `tools/build-nef-gens.py` et `components/ferme/nefFigures.js`.
        import numpy as np
        chaises = G["repete"] + G["chaise0"] + G["chaise1"]; [setattr(o, "hide_render", False) for o in chaises + G["lustres"]]; vl = bpy.context.view_layer; f = sc.render.image_settings
        def soleil(on):
            x, y, z = PL["SOLEILS"][2]; sun.hide_render = not on; sun.data.energy = 14; sun.data.color = (1.0, 0.92, 0.78); sun.rotation_euler = Vector((-x, y, -z)).normalized().to_track_quat('-Z', 'Y').to_euler()
        # 1. LA PROFONDEUR : à quelle distance de l'œil est chaque point de la vue. Un rayon par pixel, en son milieu : une moyenne de deux distances n'est la distance de rien.
        for n in ("nef", "choeur", "orgue") if "profondeur" in os.environ["GENS"] else ():
            co.location = (V[n][0], Y(V[n][1]), V[n][2]); co.rotation_euler = (math.pi / 2, 0, math.radians(-90)); etat = [(o, o.hide_render) for g in ("repete", "chaise0", "chaise1", "garde", "orgue") for o in G[g]]
            if n == "nef": [setattr(o, "hide_render", True) for o in chaises if (o.matrix_world @ Vector(o.bound_box[0]) - co.location).xy.length < 1.1]
            if n == "orgue": [setattr(o, "hide_render", True) for o in G["garde"] + G["orgue"]]; sc.render.resolution_x, sc.render.resolution_y = 2048, 1024
            else: sc.render.resolution_x, sc.render.resolution_y = FIN, FIN // 2
            vl.use_pass_z = True; sc.cycles.samples = 1; sc.cycles.use_denoising = False; sc.cycles.max_bounces = 0; sc.cycles.pixel_filter_type = 'BOX'; sc.cycles.filter_width = 0.01; nuit(False); soleil(False); P.exr(sc, f"prof-{n}"); print("PANO profondeur", n, flush=True); [setattr(o, "hide_render", h) for o, h in etat]
        # 2. LA LUMIÈRE À L'ENDROIT OÙ L'ON SE TIENT : de toutes petites boules blanches sur une grille, à hauteur de hanche et de visage ; on lit ce que chacune reçoit, de tous les côtés.
        GX = [3 + 2 * i for i in range(38)]; GY = [31.2, 33.6, 36.0, 38.4, 40.2, 42.0, 43.8, 45.6, 48.0, 50.4]; GZ = [0.95, 1.75]
        if "lumiere" in os.environ["GENS"]:
            bm = bmesh.new()
            for z in GZ:
                for y in GY:
                    for x in GX: bmesh.ops.create_icosphere(bm, subdivisions=2, radius=0.03, matrix=Matrix.Translation((x, Y(y), z)))
            me = bpy.data.meshes.new("sondes"); bm.to_mesh(me); [setattr(q, "use_smooth", True) for q in me.polygons]; so = bpy.data.objects.new("sondes", me); S.objects.link(so); m = bpy.data.materials.new("sonde"); m.use_nodes = True; bs = next(q for q in m.node_tree.nodes if q.type == 'BSDF_PRINCIPLED'); bs.inputs['Base Color'].default_value = (1, 1, 1, 1); bs.inputs['Roughness'].default_value = 1; me.materials.append(m)
            ca = me.color_attributes.new("l", 'FLOAT_COLOR', 'POINT'); me.color_attributes.active_color = ca; me.attributes.active_color_name = "l"; bpy.ops.object.select_all(action='DESELECT'); so.select_set(True); bpy.context.view_layer.objects.active = so; sc.render.bake.target = 'VERTEX_COLORS'; sc.cycles.samples = 192; sc.cycles.use_denoising = False; sc.cycles.max_bounces = 6
            N0 = np.zeros(len(me.vertices) * 3, np.float32); me.vertices.foreach_get("normal", N0); out = {"nor": N0.reshape(-1, 3)[:42], "gx": np.array(GX), "gy": np.array(GY), "gz": np.array(GZ)}
            for passe in ("jour", "nuit"):
                nuit(passe == "nuit"); ciel((0.6, 0.7, 1.0) if passe == "jour" else (0.2, 0.27, 0.6), 0.02 if passe == "jour" else 0.004); T_ = 0
                for quoi, s_ in (({'DIRECT'}, False), ({'INDIRECT'}, passe == "jour")):       # le soleil direct est à part (3) : seul son renvoi compte ici
                    soleil(s_); bpy.ops.object.bake(type='DIFFUSE', pass_filter=quoi); L_ = np.zeros(len(me.vertices) * 4, np.float32); me.color_attributes["l"].data.foreach_get("color", L_); T_ = T_ + L_.reshape(-1, 4)[:, :3].reshape(len(GZ), len(GY), len(GX), 42, 3)
                out[passe] = T_; print("PANO lumière", passe, float(T_.mean()), flush=True)
            np.savez(os.path.join(OUT, "sondes.npz"), **out); so.hide_render = True
        # 3. LE SOLEIL À TRAVERS LES VITRAUX : ses couleurs sur un plan à hauteur de poitrine ; de là on les suit le long du rayon, vers le haut et vers le bas.
        if "soleil" in os.environ["GENS"]:
            nuit(False); [setattr(o, "hide_render", True) for o in LJ + LN + chaises]; ciel((0, 0, 0), 0); soleil(True)
            for e, *_ in VERRES: e.inputs[1].default_value = 0
            for b, *_ in NUIT: b.inputs['Emission Strength'].default_value = 0
            boite(1, W - 1, Y(52), Y(30), 1.19, 1.2, "blanc"); c2 = bpy.data.cameras.new("Dessus"); c2.type = 'ORTHO'; c2.ortho_scale = W; c2.clip_start = 0.01; o2 = bpy.data.objects.new("Dessus", c2); S.objects.link(o2); o2.location = (W / 2, Y(41), 1.6); sc.camera = o2; sc.render.resolution_x, sc.render.resolution_y = 1760, 484; sc.render.film_transparent = False; sc.cycles.samples = 48; sc.cycles.max_bounces = 0; sc.cycles.use_denoising = True; sc.cycles.pixel_filter_type = 'BLACKMAN_HARRIS'; sc.cycles.filter_width = 1.5; P.exr(sc, "soleil-gens"); print("PANO soleil", W, flush=True)
        sys.exit(0)
    def lumiere_de(passe):
        sc.view_settings.exposure = 0.45 if passe == "jour" else -0.45; nuit(passe == "nuit"); ciel((0.6, 0.7, 1.0) if passe == "jour" else (0.2, 0.27, 0.6), 0.02 if passe == "jour" else 0.004); sun.hide_render = passe == "nuit"; x, y, z = PL["SOLEILS"][2]; sun.data.energy = 14; sun.data.color = (1.0, 0.92, 0.78); sun.rotation_euler = Vector((-x, y, -z)).normalized().to_track_quat('-Z', 'Y').to_euler()
    if SEULS == ["pave"]:                             # 2026-12-25 — LE PAVEMENT VU D'EN HAUT, éclairé, avec l'ombre des chaises et sans elles : il se voit de tout près et en biais, là où un panorama s'étire. 80 cases sur 30 (y de 28 à 58).
        [setattr(o, "hide_render", False) for o in G["repete"] + G["chaise0"] + G["chaise1"] + G["lustres"]]; [setattr(o, "visible_camera", False) for g in G if g != "fond" for o in G[g]]
        c2 = bpy.data.cameras.new("Dessus"); c2.type = 'ORTHO'; c2.ortho_scale = W; c2.sensor_fit = 'HORIZONTAL'; c2.clip_start = 0.01; o2 = bpy.data.objects.new("Dessus", c2); S.objects.link(o2); o2.location = (W / 2, Y(43), 0.6); sc.camera = o2; sc.render.resolution_x, sc.render.resolution_y = FIN, FIN // 2; sc.render.pixel_aspect_y = 1.0; sc.render.pixel_aspect_x = 4 / 3
        c2.ortho_scale = W
        zones = [tuple(map(float, q.split(","))) for q in os.environ["ZONES"].split(";")] if os.environ.get("ZONES") else [None]      # 2026-12-27 — `ZONES="x0,y0,x1,y1;…"` (en cases) : ne recalculer que ces bouts du pavement ; `tools/build-nef-monde.py … pave=<dossier d'avant>` les recoud
        for passe in PASSES:
            lumiere_de(passe)
            for k, q in enumerate(zones):
                if q: sc.render.use_border = sc.render.use_crop_to_border = True; sc.render.border_min_x, sc.render.border_max_x = q[0] / W, q[2] / W; sc.render.border_min_y, sc.render.border_max_y = 1 - (q[3] - 28) / 30, 1 - (q[1] - 28) / 30
                sc.render.filepath = os.path.join(OUT, f"bpave-{k}-{passe}.png" if q else f"pave-{passe}.png"); bpy.ops.render.render(write_still=True)
            print("PANO pavé", passe, "OK", flush=True)
        sys.exit(0)
    if SEULS == ["cloture"]:                          # 2026-12-26 — LA CLÔTURE DE FACE, un pan par image, pour la regarder de près dans le jeu (« E ») : `… pano <pixels par case> 48 cloture jour,nuit`
        c2 = bpy.data.cameras.new("Face"); c2.type = 'ORTHO'; c2.sensor_fit = 'HORIZONTAL'; c2.clip_start = 0.01; o2 = bpy.data.objects.new("Face", c2); S.objects.link(o2); sc.camera = o2; [setattr(o, "visible_camera", False) for g in G if g not in ("cloture", "stalle_n") for o in G[g]]
        for i, c in enumerate(PL["CLOTURE"]):
            o2.location = (c["x"] + c["w"] / 2, Y(c["y"] - 2.4), 2.21); o2.rotation_euler = (math.pi / 2, 0, math.pi); c2.ortho_scale = c["w"]; sc.render.resolution_x, sc.render.resolution_y = round(c["w"] * FIN), round(1.82 * FIN)
            for passe in PASSES: lumiere_de(passe); sc.render.filepath = os.path.join(OUT, f"cloture-{i}-{passe}.png"); bpy.ops.render.render(write_still=True); print("PANO clôture", i, passe, "OK", flush=True)
        sys.exit(0)
    if SEULS == ["statues"]:                          # 2026-12-26 — LE PORTRAIT DE CHAQUE STATUE QUI A UNE FICHE (`STATUES`, nef.js), de face, un peu d'en bas : `… pano 900 48 statues jour,nuit` (900 : la hauteur de l'image)
        [setattr(o, "hide_render", True) for o in G["lustres"]]; cd.type = 'PERSP'; cd.sensor_fit = 'VERTICAL'; cd.angle = .42; sc.render.resolution_x, sc.render.resolution_y = round(FIN * .62), FIN; sc.render.use_persistent_data = True
        for q in PL["STATUES"]:
            if os.environ.get("QUI") and q["id"] not in os.environ["QUI"].split(","): continue
            m = Vector((q["x"], Y(q["y"]), q["z"] + q["h"] * .50)); u = Vector((q["n"][0], -q["n"][1], 0)); c = m + u * q["h"] * 3.05 - Vector((0, 0, q["h"] * .45)); co.location = c; co.rotation_euler = (m - c).to_track_quat('-Z', 'Y').to_euler()
            for passe in PASSES: lumiere_de(passe); sc.render.filepath = os.path.join(OUT, f"st-{q['id']}-{passe}.png"); bpy.ops.render.render(write_still=True); print("PORTRAIT", q["id"], passe, "OK", flush=True)
        sys.exit(0)
    sc.render.use_persistent_data = True              # une seule mise en place pour tous les points de vue
    if os.environ.get("PRES"):                        # DE PRÈS, à l'œil nu : `PRES="x,y,z,lacet,tangage,champ;…" … pano 960 24 pres jour` (lacet 0 = l'est, +π/2 = le sud). C'est ainsi qu'on juge un chapiteau ou un visage, sans calculer un panorama
        cd.type = 'PERSP'; sc.render.resolution_y = int(FIN * .7)
        for i, q in enumerate(os.environ["PRES"].split(";")):
            x, y, z, l, t, ch = map(float, q.split(",")); co.location = (x, Y(y), z); cd.angle = ch; co.rotation_euler = Vector((math.cos(t) * math.cos(l), -math.cos(t) * math.sin(l), math.sin(t))).to_track_quat('-Z', 'Y').to_euler()
            for passe in PASSES: lumiere_de(passe); sc.render.filepath = os.path.join(OUT, f"pres-{i}-{passe}.png"); bpy.ops.render.render(write_still=True); print("PRÈS", i, passe, "OK", flush=True)
        sys.exit(0)
    # 2026-12-26 — UNE RETOUCHE : `RETOUCHE=1 … pano 4096 32 y0,y1,… jour,nuit` ne recalcule, dans chaque vue, que les bouts où se voit ce qui a changé (la clôture, les deux statues peintes) ; `tools/build-nef-monde.py … retouche` les recoud.
    RET = {}
    if os.environ.get("RETOUCHE"):
        from mathutils.bvhtree import BVHTree
        dg = bpy.context.evaluated_depsgraph_get(); bpy.context.view_layer.update()
        if os.environ["RETOUCHE"].startswith("statues"):      # les statues de l'entrée : quatre paquets, deux de chaque côté du portail et les deux chapelles ; et les figures redressées : la Vierge reine, la Vierge à l'Enfant, l'Annonciation, sainte Catherine
            # 2026-12-26 : TOUTES les statues, puisque toutes les têtes ont été resculptées. Chacune sa zone ; celles de la façade par paquets (deux rangs serrés). Les gabarits des pièces répétées, à l'origine, ne comptent pas.
            ax = Y(AXE); QUOI = {"marie": G["madone"]}
            for L_ in G.values():
                for o in L_:
                    p = o.matrix_world.translation
                    if not o.data or not o.data.name.startswith("st-") or o.name.startswith("_") or p.x < 1 or p.y < 1 or "marie" in o.data.name: continue
                    k = (("nord" if 1 < p.y - ax < 6 else "sud" if -6 < p.y - ax < -1 else "chapn" if p.y > ax else "chaps") + ("h" if p.z > 6 else "")) if p.x < 8 and abs(p.y - ax) > 1 and p.x < 4 else f"{o.data.name.split('-')[1]}-{round(p.x)}-{round(p.y)}"; QUOI.setdefault(k, []).append(o)
        elif os.environ["RETOUCHE"].startswith("portes"): BO = lambda x0, x1, y0, y1, z0, z1: [Vector((x, y, z)) for x in (x0, x1) for y in (y0, y1) for z in (z0, z1)]; QUOI = {"ouest": BO(XO - .6, 4.95, Y(AXE) - 3.6, Y(AXE) + 3.6, 0, 6.7), "sud": BO(48.6, 52.4, Y(PL["BRAS"]["s"]) - .6, Y(PL["BRAS"]["s"]) + .15, 0, 5.7)}      # 2026-12-27 — les deux portails : des boîtes, pas des pièces, pour prendre aussi l'ombre des vantaux sur le mur
        elif os.environ["RETOUCHE"].startswith("ornements"):      # 2026-12-27 — le mur du bras sud, le bas-côté sud (une boîte par travée, avec le sol que le banc cache), le bas de l'horloge
            BO = lambda x0, x1, y0, y1, z0, z1: [Vector((x, y, z)) for x in (x0, x1) for y in (y0, y1) for z in (z0, z1)]; ys, yh = Y(PL["BRAS"]["s"]), Y(PL["HORLOGE"]["y"]); QUOI = {"bras": BO(XC0 + .5, XC1 - .5, ys, ys + 1.3, 0, 14.4), "horloge": BO(48.1, 52.9, yh - 1.3, yh - .7, 0, 11.4)} | {f"bc{k}": BO(XB[k] + .1, XB[k] + T - .1, Y(CS), Y(CS) + .75, 0, 2.95) for k in range(9)}
        else: QUOI = {}
        if "cloture" in os.environ["RETOUCHE"] or not os.environ["RETOUCHE"].startswith(("statues", "portes", "ornements")): QUOI |= {f"cl{i}": [o for o in G["cloture"] if c["x"] - .1 < o.matrix_world.translation.x < c["x"] + c["w"] + .1] for i, c in enumerate(PL["CLOTURE"])}
        for k, (s_, x) in enumerate(COULS if not os.environ["RETOUCHE"].startswith(("statues", "portes", "ornements")) else {}): QUOI[f"st{k}"] = [o for g in ("mur2", "abside", "sud_haut", "mur1") for o in G.get(g, []) if o.data.name.startswith("st-") and (o.matrix_world.translation.xy - Vector((x, Y(PL["VAISSEAU"][s_])))).length < 2.2]
        # 2026-12-26 — ce qui se voit, demandé au volume allégé (`maille`, à lancer d'abord) : `sc.ray_cast` prenait trois minutes par paquet sur l'église entière
        import numpy as np; zz = np.load(os.path.join(OUT, "maille.npz"), allow_pickle=True); VV, TT, n0 = [], [], 0
        for k, mw in zip(zz["poses"], zz["mat"]): v, t = zz["moules"][k][0], zz["moules"][k][1]; VV.append(v @ mw[:, :3].T + mw[:, 3]); TT.append(t + n0); n0 += len(v)
        arbre = BVHTree.FromPolygons(np.concatenate(VV).tolist(), np.concatenate(TT).tolist())
        for q, L_ in QUOI.items():
            P_ = [q_ for o in L_ for q_ in ([o] if isinstance(o, Vector) else [o.matrix_world @ Vector(c) for c in o.bound_box])]; lo, hi = [min(p[i] for p in P_) for i in range(3)], [max(p[i] for p in P_) for i in range(3)]; print("RETOUCHE", q, len(L_), "pièces", [round(v, 2) for v in lo], [round(v, 2) for v in hi], flush=True); pts = [Vector((lo[0] + (hi[0] - lo[0]) * i / 14, lo[1] + (hi[1] - lo[1]) * j / 3, lo[2] + (hi[2] - lo[2]) * k / 8)) for i in range(15) for j in range(4) for k in range(9)]
            for n in SEULS or list(V):
                o_ = Vector((V[n][0], Y(V[n][1]), V[n][2])); vus = 0
                for p in pts:
                    d = p - o_; vus += arbre.ray_cast(o_, d.normalized(), max(.01, d.length - .30))[0] is None
                if not vus: continue
                uv = [((math.atan2(-(p - o_).y, (p - o_).x) / TAU + .5) % 1, math.asin((p - o_).normalized().z) / math.pi + .5) for p in pts]; us = sorted(u for u, _ in uv); trou = max(range(len(us)), key=lambda i: (us[(i + 1) % len(us)] - us[i]) % 1 if len(us) > 1 else 0); u0, u1 = us[(trou + 1) % len(us)], us[trou]; v0, v1 = min(v for _, v in uv), max(v for _, v in uv); m = .006; bouts = [(u0 - m, u1 + m)] if u0 <= u1 else [(u0 - m, 1), (0, u1 + m)]
                RET.setdefault(n, []).extend((max(0, a), max(0, v0 - 2 * m), min(1, b), min(1, v1 + 2 * m)) for a, b in bouts)
        for n, L_ in RET.items():      # deux bouts voisins se calculent d'un coup quand l'ensemble ne coûte guère plus : chaque calcul a son temps de mise en route
            while len(L_) > 1:
                gain, i, j, u = min(((c - a) * (d - b) - (L_[i][2] - L_[i][0]) * (L_[i][3] - L_[i][1]) - (L_[j][2] - L_[j][0]) * (L_[j][3] - L_[j][1]), i, j, (a, b, c, d)) for i in range(len(L_)) for j in range(i) for a, b, c, d in [(min(L_[i][0], L_[j][0]), min(L_[i][1], L_[j][1]), max(L_[i][2], L_[j][2]), max(L_[i][3], L_[j][3]))])
                if gain > .004: break
                L_.pop(i); L_[j] = u
        json.dump(RET, open(os.path.join(OUT, "retouche.json"), "w")); print("RETOUCHE", {n: [round((c - a) * (d - b) * 100, 1) for a, b, c, d in L_] for n, L_ in RET.items()}, flush=True)
        if "voir" in os.environ["RETOUCHE"]: sys.exit(0)
    if RET: sc.render.use_persistent_data = True
    for n in (list(RET) if os.environ.get("RETOUCHE") else SEULS or list(V)):
        co.location = (V[n][0], Y(V[n][1]), V[n][2]); co.rotation_euler = (math.pi / 2, 0, math.radians(-90))         # le milieu de l'image regarde le chœur (l'est)
        for o in G["repete"] + G["chaise0"] + G["chaise1"] + G["lustres"]: o.hide_render = False
        if n == "nef":
            for o in G["repete"] + G["chaise0"] + G["chaise1"]:
                if (o.matrix_world @ Vector(o.bound_box[0]) - co.location).xy.length < 1.1: o.hide_render = True
        if n == "orgue": [setattr(o, "hide_render", True) for o in G["garde"] + G["orgue"]]
        if n[0] == "y": [setattr(o, "visible_camera", False) for o in G["repete"] + G["chaise0"] + G["chaise1"] + G["prie"]]      # 2026-12-25 — les chaises : leur ombre reste, elles non ; le jeu les pose en vrai volume
        for passe in PASSES:
            sc.view_settings.exposure = 0.45 if passe == "jour" else -0.45; nuit(passe == "nuit"); ciel((0.6, 0.7, 1.0) if passe == "jour" else (0.2, 0.27, 0.6), 0.02 if passe == "jour" else 0.004); sun.hide_render = passe == "nuit"; x, y, z = PL["SOLEILS"][2]; sun.data.energy = 14; sun.data.color = (1.0, 0.92, 0.78); sun.rotation_euler = Vector((-x, y, -z)).normalized().to_track_quat('-Z', 'Y').to_euler(); B4 = os.environ.get("BORD")   # une retouche : ne recalculer qu'un bout de l'image ("x0,y0,x1,y1", en fractions, y vers le haut)
            if B4: sc.render.use_border = True; sc.render.border_min_x, sc.render.border_min_y, sc.render.border_max_x, sc.render.border_max_y = map(float, B4.split(","))
            if n in RET:
                sc.render.use_border = sc.render.use_crop_to_border = True
                for k, (a, b, c, d) in enumerate(RET[n]): sc.render.border_min_x, sc.render.border_min_y, sc.render.border_max_x, sc.render.border_max_y = a, b, c, d; sc.render.filepath = os.path.join(OUT, f"bout-{n}-{k}-{passe}.png"); bpy.ops.render.render(write_still=True)
                print("PANO retouche", n, passe, "OK", flush=True); continue
            sc.render.filepath = os.path.join(OUT, f"pano-{n}-{passe}{'-bord' if B4 else ''}.png"); bpy.ops.render.render(write_still=True); print("PANO", n, passe, "OK", flush=True)
