"""
 =============================================================================
 console.py — LA CONSOLE DE L'ORGUE, VUE DE L'ORGANISTE (2026-12-25)
 Une vraie perspective (pas la projection du jeu) : on est assis au banc. Trois claviers à l'ancienne (naturelles d'ébène, feintes plaquées d'os), un
 pédalier de trente notes, quarante-huit tirants, dix pistons, le pupitre, le rétroviseur, les pieds des tuyaux de la montre au-dessus.
 POURQUOI PLUSIEURS RENDUS : une touche enfoncée découvre le flanc de ses voisines. On rend donc le repos, puis trois fois une touche sur trois
 enfoncée (ses quatre voisines sont alors levées) ; le jeu découpe chaque touche dans l'image où elle est seule en bas. Les tirants sont tirés dans la
 deuxième image. ⚠️ Les pages, le miroir et leurs contenus sont peints par le jeu : ces surfaces sont PERPENDICULAIRES au regard, donc de vrais rectangles.
 USAGE : blender -b -P tools/blender/console.py -- <dossier> [largeur] [échantillons] [vues: repos,t0,t1,t2]     puis  python3 tools/build-console.py <dossier>
 =============================================================================
"""
import bpy, bmesh, math, json, os, sys, random
from mathutils import Vector, Matrix, Euler
from bpy_extras.object_utils import world_to_camera_view
A = sys.argv[sys.argv.index("--") + 1:]; OUT = A[0]; LARG = int(A[1]) if len(A) > 1 else 1200; SPP = int(A[2]) if len(A) > 2 else 24; VUES = A[3].split(",") if len(A) > 3 else ["repos"]
os.makedirs(OUT, exist_ok=True); random.seed(1716); HAUTEUR = round(LARG * 0.625)
PLAN = json.load(open(os.path.join(OUT, "plan.json")))       # écrit par tools/console-plan.mjs : les tirants, dans l'ordre des colonnes
for o in list(bpy.data.objects): bpy.data.objects.remove(o, do_unlink=True)
sc = bpy.context.scene; sc.render.engine = 'CYCLES'
try:
    p = bpy.context.preferences.addons['cycles'].preferences; p.compute_device_type = 'METAL'; p.get_devices()
    for d in p.devices: d.use = True
    sc.cycles.device = 'GPU'
except Exception as e: print("GPU", e)
sc.cycles.samples = SPP; sc.cycles.use_denoising = True; sc.cycles.max_bounces = 7; sc.view_settings.view_transform = 'AgX'
try: sc.view_settings.look = 'AgX - Medium High Contrast'
except Exception as e: print(e)
sc.view_settings.exposure = 0.25; sc.render.resolution_x, sc.render.resolution_y = LARG, HAUTEUR; sc.render.image_settings.file_format = 'PNG'


def lin(h):
    f = lambda c: (int(c, 16) / 255) / 12.92 if int(c, 16) / 255 <= 0.04045 else ((int(c, 16) / 255 + 0.055) / 1.055) ** 2.4
    return (f(h[1:3]), f(h[3:5]), f(h[5:7]), 1)


M = {}
def mat(nom, c, rug=0.5, metal=0.0, c2=None, motif=None, ech=1.0, relief=0.0, vernis=0.0, emi=0.0):
    m = bpy.data.materials.new(nom); m.use_nodes = True; nt = m.node_tree; N, L = nt.nodes, nt.links; N.clear(); b = N.new('ShaderNodeBsdfPrincipled'); o = N.new('ShaderNodeOutputMaterial'); L.new(b.outputs[0], o.inputs[0])
    b.inputs['Base Color'].default_value = lin(c); b.inputs['Roughness'].default_value = rug; b.inputs['Metallic'].default_value = metal
    if vernis: b.inputs['Coat Weight'].default_value = vernis; b.inputs['Coat Roughness'].default_value = 0.18
    if emi: b.inputs['Emission Color'].default_value = lin(c); b.inputs['Emission Strength'].default_value = emi
    if motif:
        tc = N.new('ShaderNodeTexCoord'); mp = N.new('ShaderNodeMapping'); L.new(tc.outputs['Object'], mp.inputs[0]); r = N.new('ShaderNodeValToRGB'); n = N.new('ShaderNodeTexNoise'); n.inputs['Detail'].default_value = 7; n.inputs['Roughness'].default_value = 0.62
        if motif == "bois":      # le fil : un bruit très étiré, tordu par un autre
            mp.inputs['Scale'].default_value = (3 * ech, 38 * ech, 38 * ech); n.inputs['Scale'].default_value = 1.6; n.inputs['Distortion'].default_value = 1.2
        elif motif == "boisy":
            mp.inputs['Scale'].default_value = (38 * ech, 3 * ech, 38 * ech); n.inputs['Scale'].default_value = 1.6; n.inputs['Distortion'].default_value = 1.2
        elif motif == "boisv":
            mp.inputs['Scale'].default_value = (38 * ech, 38 * ech, 3 * ech); n.inputs['Scale'].default_value = 1.6; n.inputs['Distortion'].default_value = 1.2
        else: mp.inputs['Scale'].default_value = (ech,) * 3; n.inputs['Scale'].default_value = 9
        L.new(mp.outputs[0], n.inputs['Vector']); L.new(n.outputs['Fac'], r.inputs[0]); r.color_ramp.elements[0].position = 0.32; r.color_ramp.elements[1].position = 0.70; r.color_ramp.elements[0].color = lin(c2 or c); r.color_ramp.elements[1].color = lin(c); L.new(r.outputs[0], b.inputs['Base Color'])
        if relief: bp = N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = relief; bp.inputs['Distance'].default_value = 0.002; L.new(n.outputs['Fac'], bp.inputs['Height']); L.new(bp.outputs[0], b.inputs['Normal'])
    M[nom] = m; return m
mat("noyer", "#6b3f22", 0.38, c2="#2f1809", motif="bois", relief=0.25, vernis=0.35); mat("noyerv", "#6b3f22", 0.38, c2="#2f1809", motif="boisv", relief=0.25, vernis=0.35); mat("chene", "#8a5a30", 0.5, c2="#4d2c12", motif="bois", relief=0.35); mat("loupe", "#a8703a", 0.3, c2="#5a2f12", motif="loupe", ech=2.2, vernis=0.15)
mat("ebene", "#17130f", 0.24, c2="#0a0806", motif="bois", ech=2, vernis=0.5); mat("os", "#efe3c4", 0.32, c2="#dcc99c", motif="tache", ech=6, vernis=0.4); mat("or", "#d9a441", 0.30, 1.0); mat("or_vif", "#e8b04a", 0.35, 0.6, emi=0.35); mat("or_mat", "#c2903a", 0.48, 1.0); mat("laiton", "#c79a4a", 0.25, 1.0); mat("etain", "#b9bcc0", 0.28, 1.0, c2="#8b8f96", motif="tache", ech=3)
mat("porcelaine", "#efe5cd", 0.42, vernis=0.12); mat("encre", "#120a06", 1.0); mat("encre_r", "#8a0f10", 1.0); mat("chene_y", "#94632f", 0.45, c2="#5b3614", motif="boisy", relief=0.3, vernis=0.2); mat("ebene_y", "#17130f", 0.24, c2="#0a0806", motif="boisy", ech=2, vernis=0.5); mat("buis", "#c49a5c", 0.4, c2="#9c7238", motif="tache", ech=5, vernis=0.4); mat("pourpre", "#54161a", 0.9); mat("papier", "#efe5cd", 0.9, c2="#e4d6b6", motif="tache", ech=2); mat("feutre", "#7d1720", 0.95); mat("noir", "#0b0908", 0.9); mat("miroir_noir", "#0c0f14", 0.1); mat("cire", "#f3e6c8", 0.5); mat("cuir", "#3a2116", 0.55); mat("fond", "#1a0f08", 0.9)


def lie(nom, bm, m, lisse=False, bis=0.0, seg=2):
    me = bpy.data.meshes.new(nom); bm.normal_update(); bm.to_mesh(me); bm.free(); me.materials.append(M[m]); o = bpy.data.objects.new(nom, me); sc.collection.objects.link(o)
    if lisse: [setattr(f, 'use_smooth', True) for f in me.polygons]
    if bis: b = o.modifiers.new("b", 'BEVEL'); b.width = bis; b.segments = seg; b.limit_method = 'ANGLE'
    return o
def boite(x0, x1, y0, y1, z0, z1, m, bis=0.0):
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1.0); bmesh.ops.scale(bm, vec=(x1 - x0, y1 - y0, z1 - z0), verts=bm.verts); o = lie("b", bm, m, bis=bis); o.location = ((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); return o
def prisme(P, h, m, bis=0.0, axe=None):   # un contour (x, y) monté de h
    bm = bmesh.new(); a = [bm.verts.new((x, y, 0)) for x, y in P]; b = [bm.verts.new((x, y, h)) for x, y in P]; n = len(P); bm.faces.new(a[::-1]); bm.faces.new(b)
    for i in range(n): bm.faces.new((a[i], a[(i + 1) % n], b[(i + 1) % n], b[i]))
    o = lie("p", bm, m, bis=bis)
    return o
def tour(prof, m, n=40):                    # une pièce tournée autour de z : [(rayon, z)…]
    bm = bmesh.new(); R = []
    for r, z in prof: R.append([bm.verts.new((r * math.cos(2 * math.pi * i / n), r * math.sin(2 * math.pi * i / n), z)) for i in range(n)])
    for a, b in zip(R, R[1:]):
        for i in range(n): bm.faces.new((a[i], a[(i + 1) % n], b[(i + 1) % n], b[i]))
    if prof[0][0] > 1e-4: bm.faces.new(R[0][::-1])
    if prof[-1][0] > 1e-4: bm.faces.new(R[-1])
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-6); o = lie("t", bm, m, lisse=True); s = o.modifiers.new("e", 'EDGE_SPLIT'); s.split_angle = math.radians(38); return o
def tube(P, r, m, rayons=None):
    c = bpy.data.curves.new("c", 'CURVE'); c.dimensions = '3D'; c.bevel_depth = r; c.bevel_resolution = 3; s = c.splines.new('NURBS' if len(P) > 3 else 'POLY'); s.points.add(len(P) - 1)
    for i, q in enumerate(P): s.points[i].co = (*q, 1); s.points[i].radius = rayons[i] if rayons else 1
    if len(P) > 3: s.use_endpoint_u = True; s.order_u = 3
    c.materials.append(M[m]); o = bpy.data.objects.new("c", c); sc.collection.objects.link(o); return o
def volute(cx, cz, y, r, tours, sens, m, r0=0.004, angle=0.0, plat=1.0):     # un enroulement d'acanthe, la graine dorée au bout
    P, R = [], []
    for i in range(34):
        u = i / 33; a = angle + sens * tours * 2 * math.pi * u; q = r * (1 - u) ** 1.25 + 0.003; P.append((cx + q * math.cos(a), y - 0.004 * math.sin(u * math.pi), cz + q * math.sin(a))); R.append(1.15 - 0.55 * u)
    tube(P, r0, m, R); bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=12, v_segments=8, radius=r0 * 1.7); o = lie("g", bm, m, True); o.location = P[-1]


# ─── LE REGARD ───────────────────────────────────────────────────────────────
# x vers la droite, y vers le fond, z vers le haut, en mètres ; 0 au milieu des claviers, z = 0 au sol.
cam = bpy.data.objects.new("Cam", bpy.data.cameras.new("Cam")); sc.collection.objects.link(cam); sc.camera = cam; PENTE = math.radians(33); VISE = Vector((0, 0.10, 0.823)); AXE = Vector((0, math.cos(PENTE), -math.sin(PENTE))); cam.location = VISE - AXE * 3.0
cam.rotation_euler = (math.pi / 2 - PENTE, 0, 0); cam.data.lens = 36 * 3.0 / 2.30; cam.data.sensor_width = 36; cam.data.clip_start = 0.05
def face(o, p):                              # poser un objet modelé dans le plan (x, y), sa normale +z vers l'œil
    o.rotation_euler = (math.pi / 2 - PENTE, 0, 0); o.location = p; return o

# ─── LES CLAVIERS ────────────────────────────────────────────────────────────
BAS, NB = 36, 54; LB = 0.0236; LARGC = 32 * LB; X0 = -LARGC / 2; NOIRE = {1, 3, 6, 8, 10}; RANG = [0, 0.5, 1, 1.5, 2, 3, 3.5, 4, 4.5, 5, 5.5, 6]
CLAV = [(-0.02, 0.755), (0.085, 0.820), (0.190, 0.885)]                       # (y du bord avant, z du dessus) : I, II, III
PROF, ENF = 0.145, 0.0105; T = {}                                                 # la longueur visible, l'enfoncement
def rang(k): o, d = divmod(k, 12); return o * 7 + RANG[d]
def touches():
    for c, (yf, z) in enumerate(CLAV):
        for i in range(NB):
            k, d = i, i % 12; r = rang(i); g = 0.0006
            if d in NOIRE:
                x = X0 + (r + 0.5) * LB + (0.0015 if d in (3, 10) else -0.0015 if d in (1, 6) else 0); w = 0.0112; P = [(x - w / 2, yf + 0.050), (x + w / 2, yf + 0.050), (x + w / 2, yf + PROF), (x - w / 2, yf + PROF)]
                o = prisme(P, 0.021, "ebene_y", 0.0012); h = prisme([(x - w / 2 + 0.0006, yf + 0.0530), (x + w / 2 - 0.0006, yf + 0.0530), (x + w / 2 - 0.0006, yf + PROF), (x - w / 2 + 0.0006, yf + PROF)], 0.0022, "os", 0.0008); h.location.z = z + 0.0095; o.location.z = z - 0.0115; T[(c, i)] = [o, h]
            else:
                x = X0 + r * LB; a, b = x + g, x + LB - g; dr = 0.0066; ga = 0 if d in (0, 5) or i == 0 else dr; dd = 0 if d in (4, 11) or i == NB - 1 else dr      # l'encoche des feintes
                P = [(a, yf), (b, yf), (b, yf + 0.050)] + ([(b - dd, yf + 0.050)] if dd else []) + [(b - dd, yf + PROF), (a + ga, yf + PROF)] + ([(a + ga, yf + 0.050)] if ga else []) + [(a, yf + 0.050)]
                o = prisme(P, 0.017, "ebene_y", 0.0011); o.location.z = z - 0.017; fr = boite(a + 0.0004, b - 0.0004, yf - 0.0016, yf + 0.0006, z - 0.0155, z - 0.0025, "buis", 0.0010); T[(c, i)] = [o, fr]
                for q in (0.012, 0.0145): l = boite(a + 0.001, b - 0.001, yf + q, yf + q + 0.0005, z - 0.0002, z + 0.00005, "noir"); T[(c, i)].append(l)      # les deux filets gravés
        for s in (-1, 1): boite(*sorted((s * (LARGC / 2 + 0.001), s * (LARGC / 2 + 0.052))), yf - 0.012, yf + PROF + 0.02, z - 0.075, z + 0.014, "loupe", 0.006); boite(*sorted((s * (LARGC / 2 + 0.001), s * (LARGC / 2 + 0.052))), yf - 0.016, yf - 0.012, z - 0.02, z + 0.010, "or_mat", 0.002)
        boite(X0 - 0.05, -X0 + 0.05, yf - 0.006, yf + 0.03, z - 0.075, z - 0.030, "noyer", 0.003); boite(X0 - 0.002, -X0 + 0.002, yf, yf + PROF, z - 0.032, z - 0.029, "feutre"); boite(X0, -X0, yf + PROF - 0.002, yf + PROF + 0.012, z - 0.02, z + 0.020, "noyer", 0.002); boite(X0, -X0, yf + PROF - 0.0045, yf + PROF - 0.002, z + 0.0005, z + 0.0035, "feutre")
touches()

# ─── LES PISTONS (les combinaisons), sous le premier clavier ─────────────────
PIST = {}; GRAS = "/System/Library/Fonts/Supplemental/Georgia Bold.ttf"
boite(X0 - 0.05, -X0 + 0.05, -0.050, -0.022, 0.672, 0.735, "noyer", 0.004); boite(X0 - 0.05, -X0 + 0.05, -0.053, -0.049, 0.678, 0.682, "or_mat", 0.001); boite(X0 - 0.05, -X0 + 0.05, -0.053, -0.049, 0.727, 0.731, "or_mat", 0.001)
def texte(t, p, taille, m, prof=0.0003, police="/System/Library/Fonts/Supplemental/Baskerville.ttc", rot=None, serre=1.0):
    c = bpy.data.curves.new("txt", 'FONT'); c.body = t; c.size = taille; c.align_x = 'CENTER'; c.align_y = 'CENTER'; c.extrude = prof; c.space_line = 0.86 * serre
    try: c.font = bpy.data.fonts.load(police, check_existing=True)
    except Exception as e: print("police", police, e)
    c.materials.append(M[m]); o = bpy.data.objects.new("txt", c); sc.collection.objects.link(o); o.rotation_euler = rot or (math.pi / 2 - PENTE, 0, 0); o.location = p; return o
for i in range(12):
    x = -0.31 + i * 0.0564; o = tour([(0.0115, 0), (0.0115, 0.010), (0.0100, 0.0125), (0.0, 0.0128)], "porcelaine", 32); o.rotation_euler = (math.pi / 2, 0, 0); o.location = (x, -0.050, 0.704); r = tour([(0.0145, 0), (0.0145, 0.004), (0.0125, 0.005), (0.0118, 0.004)], "laiton", 32); r.rotation_euler = (math.pi / 2, 0, 0); r.location = (x, -0.050, 0.704)
    n = texte(["1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "0", "S"][i], (x, -0.0633, 0.704), 0.0125, "encre_r" if i > 9 else "encre", rot=(math.pi / 2, 0, 0)); PIST[i] = [o, n]

# ─── LE MEUBLE : joues, table, panneaux ──────────────────────────────────────
XJ = LARGC / 2 + 0.055; XF = 1.62
boite(-XF, XF, 0.36, 0.40, 0.0, 2.2, "noyerv"); boite(-XF - 0.3, XF + 0.3, 0.30, 0.5, -0.02, 0.0, "chene")                  # le fond du buffet, le plancher
boite(-1.6, 1.6, -1.6, 0.4, -0.05, -0.02, "chene")
boite(X0 - 0.055, -X0 + 0.055, 0.335, 0.375, 0.86, 0.985, "loupe", 0.004)                                                   # le dosseret, au-dessus du Récit
boite(X0 - 0.06, -X0 + 0.06, 0.300, 0.375, 0.985, 1.000, "noyer", 0.004); boite(X0 - 0.06, -X0 + 0.06, 0.296, 0.300, 0.988, 0.995, "or_mat", 0.001)
texte("VOX  VALLIS  ·  ANNO  MMXXVI", (0, 0.333, 0.925), 0.030, "or_vif", 0.0012, rot=(math.pi / 2, 0, 0))
for s in (-1, 1): volute(s * 0.265, 0.925, 0.332, 0.020, 1.6, s, "or", 0.0022, math.pi / 2 if s < 0 else math.pi / 2); volute(s * 0.310, 0.925, 0.332, 0.014, 1.4, -s, "or", 0.0018, -math.pi / 2)
boite(X0 - 0.06, -X0 + 0.06, 0.02, 0.05, 0.0, 0.675, "noyer")

# ─── LES TIRANTS : deux gradins inclinés vers l'organiste ────────────────────
KN = {}; PASX, PASY = 0.090, 0.0885; INC = math.radians(24)
def gradin(s, noms):
    # le plan du gradin : tourné vers le milieu et couché comme le regard ; (u, v) dans ce plan
    R = Euler((math.pi / 2 - PENTE, 0, 0)).to_matrix() @ Euler((0, -s * INC, 0)).to_matrix(); C = Vector((s * (XJ + 0.222), 0.095, 0.930)); q = R.to_euler()
    def pose(o, u, v, w=0.0): o.rotation_euler = q; o.location = C + R @ Vector((u, v, w)); return o
    LU, LV = 4 * PASX + 0.035, 6 * PASY + 0.030
    pose(prisme([(-LU / 2, -LV / 2), (LU / 2, -LV / 2), (LU / 2, LV / 2), (-LU / 2, LV / 2)], 0.03, "loupe", 0.004), 0, 0, -0.03)
    for (a, b, c, d) in ((-LU / 2 - 0.022, -LU / 2, -LV / 2 - 0.022, LV / 2 + 0.022), (LU / 2, LU / 2 + 0.022, -LV / 2 - 0.022, LV / 2 + 0.022), (-LU / 2, LU / 2, -LV / 2 - 0.022, -LV / 2), (-LU / 2, LU / 2, LV / 2, LV / 2 + 0.022)): pose(prisme([(a, c), (b, c), (b, d), (a, d)], 0.045, "noyer", 0.005), 0, 0, -0.03)
    for (a, b, c, d) in ((-LU / 2 - 0.002, -LU / 2 + 0.003, -LV / 2, LV / 2), (LU / 2 - 0.003, LU / 2 + 0.002, -LV / 2, LV / 2), (-LU / 2, LU / 2, -LV / 2 - 0.002, -LV / 2 + 0.003), (-LU / 2, LU / 2, LV / 2 - 0.003, LV / 2 + 0.002), (-0.0015, 0.0015, -LV / 2, LV / 2)): pose(prisme([(a, c), (b, c), (b, d), (a, d)], 0.017, "or_mat", 0.001), 0, 0, 0)
    for i, t in enumerate(noms):
        col, lig = i // 6, i % 6; u, v = (col - 1.5) * PASX, (2.5 - lig) * PASY
        base = pose(tour([(0.021, 0), (0.021, 0.004), (0.0165, 0.007), (0.0125, 0.007)], "laiton", 36), u, v, 0); L = []
        L.append(pose(tour([(0.0085, -0.03), (0.0085, 0.022)], "noyer", 24), u, v, 0)); L.append(pose(tour([(0.0100, 0.012), (0.020, 0.017), (0.0305, 0.023), (0.0335, 0.030), (0.0335, 0.036), (0.0315, 0.0395), (0.0290, 0.0400)], "ebene", 48), u, v, 0)); L.append(pose(tour([(0.0290, 0.0385), (0.0290, 0.0402), (0.0282, 0.0412), (0.0, 0.0418)], "porcelaine", 48), u, v, 0))
        m = "encre_r" if t["rouge"] else "encre"; nom, pied = t["nom"], t["pied"]; lg = nom.split("\n"); taille = min(0.0136, 0.092 / max(len(x) for x in lg)); haut = 0.0070 if len(lg) == 1 else 0.0085
        a = texte(nom, (0, 0, 0), taille, m, 0.00015, GRAS); L.append(pose(a, u, v + haut, 0.0422)); L.append(pose(texte(pied.replace("⅔", "2/3").replace("⅗", "3/5").replace("⅓", "1/3"), (0, 0, 0), 0.0165 if len(pied) < 4 else 0.0125, m, 0.00015, GRAS), u, v - 0.0125, 0.0422))
        KN[t["id"]] = {"o": L, "axe": R @ Vector((0, 0, 1)), "c": C + R @ Vector((u, v, 0.041)), "r": 0.0335, "R": R}
    # la plaque d'émail des deux plans, au-dessus des colonnes
    for g, titre in enumerate(PLAN["titres"][0 if s < 0 else 1]):
        u = (-1 + 2 * g) * PASX; pose(prisme([(-0.062, -0.0115), (0.062, -0.0115), (0.062, 0.0115), (-0.062, 0.0115)], 0.004, "porcelaine", 0.0015), u, LV / 2 + 0.012, 0.014); pose(texte(titre, (0, 0, 0), 0.0140, "encre", 0.0002, GRAS), u, LV / 2 + 0.012, 0.0183)
gradin(-1, PLAN["gauche"]); gradin(1, PLAN["droite"])
TIRE = 0.034

# ─── LE PUPITRE ET SES DEUX PAGES : perpendiculaires au regard ───────────────
PC = Vector((0, 0.300, 1.150)); PW, PH = 0.66, 0.285; o = face(prisme([(-PW / 2 - 0.02, -PH / 2 - 0.012), (PW / 2 + 0.02, -PH / 2 - 0.012), (PW / 2 + 0.02, PH / 2 + 0.012), (-PW / 2 - 0.02, PH / 2 + 0.012)], 0.014, "noyer", 0.004), PC); RF = Euler((math.pi / 2 - PENTE, 0, 0)).to_matrix(); vers = lambda u, v, w: PC + RF @ Vector((u, v, w))
face(prisme([(-PW / 2 - 0.03, -0.012), (PW / 2 + 0.03, -0.012), (PW / 2 + 0.03, 0.006), (-PW / 2 - 0.03, 0.006)], 0.045, "noyer", 0.004), vers(0, -PH / 2 - 0.004, 0)); face(prisme([(-PW / 2 - 0.03, -0.004), (PW / 2 + 0.03, -0.004), (PW / 2 + 0.03, 0.000), (-PW / 2 - 0.03, 0.000)], 0.048, "or_mat", 0.001), vers(0, -PH / 2 - 0.004, 0))
for s in (-1, 1):
    a, b = sorted((s * 0.002, s * PW / 2)); 
    for e in range(4): face(prisme([(a + (0.0012 * e if s < 0 else 0) * -1, -PH / 2 + 0.006), (b + (0.0012 * e if s > 0 else 0), -PH / 2 + 0.006), (b + (0.0012 * e if s > 0 else 0), PH / 2), (a + (0.0012 * e if s < 0 else 0) * -1, PH / 2)], 0.0012, "papier"), vers(0, 0, 0.0145 + 0.0013 * (3 - e)))
PAGE = [(-PW / 2, -PH / 2 + 0.006, 0.0195), (PW / 2, PH / 2, 0.0195)]
# le couronnement ajouré du pupitre
for s in (-1, 1):
    for k, (u, v, r, t) in enumerate(((0.10, 0.020, 0.024, 1.7), (0.175, 0.016, 0.019, 1.6), (0.24, 0.012, 0.015, 1.5), (0.045, 0.026, 0.020, 1.5))):
        P = []; 
        for i in range(30): w = i / 29; q = r * (1 - w) ** 1.2 + 0.0025; an = math.pi / 2 + s * (1 if k % 2 else -1) * t * 2 * math.pi * w; P.append(tuple(vers(s * u + q * math.cos(an), PH / 2 + v + q * math.sin(an), 0.008)))
        tube(P, 0.0027, "or", [1.2 - 0.6 * i / 29 for i in range(30)])

# ─── LE RÉTROVISEUR : l'organiste tourne le dos à la nef ─────────────────────
MC = PC + RF @ Vector((0, PH / 2 + 0.104, 0.170)); MA, MB = 0.155, 0.066
def ell(a, b, n=72): return [(a * math.cos(2 * math.pi * i / n), b * math.sin(2 * math.pi * i / n)) for i in range(n)]
face(prisme(ell(MA + 0.004, MB + 0.004), 0.004, "miroir_noir"), MC)
def anneau(a, b, r, m, w=0.006):
    P = [tuple(MC + RF @ Vector((x, y, w))) for x, y in ell(a, b, 60)]; c = bpy.data.curves.new("a", 'CURVE'); c.dimensions = '3D'; c.bevel_depth = r; c.bevel_resolution = 4; s = c.splines.new('POLY'); s.points.add(len(P) - 1); s.use_cyclic_u = True
    for i, q in enumerate(P): s.points[i].co = (*q, 1)
    c.materials.append(M[m]); sc.collection.objects.link(bpy.data.objects.new("a", c))
anneau(MA + 0.007, MB + 0.007, 0.0065, "or"); anneau(MA + 0.017, MB + 0.017, 0.0050, "noyer"); anneau(MA + 0.024, MB + 0.024, 0.0032, "or")
for i in range(44):
    an = 2 * math.pi * i / 44; bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=10, v_segments=6, radius=0.0036); q = lie("perle", bm, "or", True); q.location = MC + RF @ Vector(((MA + 0.0165) * math.cos(an), (MB + 0.0165) * math.sin(an), 0.0095))
tube([tuple(MC + RF @ Vector((0, MB + 0.02, 0))), tuple(MC + RF @ Vector((0, MB + 0.2, -0.05)))], 0.006, "laiton")

# ─── LES PIEDS DE LA MONTRE, au-dessus, et les bras de lumière ───────────────
for s in (-1, 1):
    for i in range(11):
        r = 0.047 - 0.0045 * abs(i % 6 - 2.6); x = s * (0.435 + i * 0.112); z0 = 1.33 + 0.012 * abs(i % 6 - 2.5); o = tour([(0.006, z0 - 0.03), (r * 0.45, z0 + 0.03), (r, z0 + 0.12), (r, z0 + 1.0)], "etain", 48); o.location = (x, 0.300, 0)
        lev = r * 0.72; b = boite(x - lev, x + lev, 0.300 - r - 0.002, 0.300 - r * 0.55, z0 + 0.128, z0 + 0.150, "noir", 0.002)
        for q in (-1, 1): tube([(x + q * lev, 0.300 - r * 0.92, z0 + 0.118), (x + q * lev * 0.98, 0.300 - r * 1.05, z0 + 0.165)], 0.0028, "etain")
    boite(*sorted((s * 0.385, s * XF)), 0.235, 0.37, 1.275, 1.306, "noyer", 0.006); boite(*sorted((s * 0.385, s * XF)), 0.229, 0.236, 1.284, 1.296, "or_mat", 0.002)
    P = []
    for i in range(26): w = i / 25; P.append((s * (0.40 + 0.075 * math.sin(w * math.pi * 0.9) * (1 - 0.1 * w)), 0.29 - 0.11 * w, 1.02 + 0.14 * w - 0.045 * math.sin(w * math.pi)))
    tube(P, 0.0042, "laiton"); bx, by, bz = P[-1]; o = tour([(0.004, 0), (0.022, 0.006), (0.024, 0.009), (0.012, 0.010), (0.0105, 0.028), (0.0095, 0.028)], "laiton", 32); o.location = (bx, by, bz); o = tour([(0.0085, 0.018), (0.0085, 0.085 + 0.012 * (s > 0)), (0.0065, 0.089 + 0.012 * (s > 0)), (0.0, 0.088 + 0.012 * (s > 0))], "cire", 24); o.location = (bx, by, bz)
FLAMMES = [(s * (0.40 + 0.075 * math.sin(math.pi * 0.9) * 0.9), 0.18, 1.02 + 0.14 - 0.045 * math.sin(math.pi) + 0.098 + 0.012 * (s > 0)) for s in (-1, 1)]

# ─── LE PÉDALIER : trente marches, droites et un peu creuses ─────────────────
PD = {}; PASP = 0.0530; NPB = 18; XP0 = -NPB * PASP / 2; ZP = 0.475
for i in range(30):
    d = i % 12; r = rang(i); creux = 0.022 * ((r - 8.5) / 9) ** 2 + ZP
    if d in NOIRE:
        x = XP0 + (r + 0.5) * PASP; o = boite(x - 0.0130, x + 0.0130, -0.47, -0.27, 0.120 + creux, 0.165 + creux, "ebene_y", 0.007); q = boite(x - 0.0125, x + 0.0125, -0.27, -0.03, 0.075 + creux, 0.110 + creux, "chene_y", 0.002); PD[i] = [o, q]
    else: x = XP0 + (r + 0.5) * PASP; o = boite(x - 0.0150, x + 0.0150, -0.80, -0.03, 0.075 + creux, 0.110 + creux, "chene_y", 0.0055); PD[i] = [o]
boite(XP0 - 0.05, -XP0 + 0.05, -0.90, -0.02, ZP - 0.05, ZP - 0.02, "noir"); boite(XP0 - 0.05, -XP0 + 0.05, -0.80, -0.785, ZP - 0.02, ZP + 0.055, "feutre")
for s in (-1, 1): boite(*sorted((s * (-XP0 + 0.012), s * (-XP0 + 0.055))), -0.86, -0.01, ZP - 0.04, ZP + 0.150, "noyer", 0.008); boite(*sorted((s * (-XP0 + 0.030), s * (-XP0 + 0.037))), -0.85, -0.02, ZP + 0.150, ZP + 0.152, "or_mat")
boite(XP0 - 0.05, -XP0 + 0.05, -0.87, -0.825, ZP - 0.04, ZP + 0.115, "noyer", 0.008)
# de part et d'autre : le tapis de la tribune, et deux colonnes torses
boite(-1.6, 1.6, -1.0, 0.36, ZP - 0.09, ZP - 0.06, "chene")
for s in (-1, 1):
    x = s * 1.085; o = tour([(0.045, 0.50), (0.045, 0.56), (0.034, 0.575), (0.026, 0.60), (0.026, 1.20), (0.034, 1.215), (0.045, 1.24), (0.052, 1.275)], "loupe", 40); o.location = (x, 0.25, 0)
    for k in range(2): tube([(x + 0.0265 * math.cos(k * math.pi + i * 0.42), 0.25 + 0.0265 * math.sin(k * math.pi + i * 0.42), 0.61 + i * 0.0095) for i in range(62)], 0.0036, "or")
    for z in (0.575, 0.602, 1.200, 1.218): q = tour([(0.030, -0.004), (0.036, 0), (0.030, 0.004)], "or", 40); q.location = (x, 0.25, z)
# la pédale d'expression du Récit, et les deux champignons d'appel
EXP = boite(0.565, 0.665, -0.235, -0.045, 0.585, 0.603, "cuir", 0.008); EXP.rotation_euler = (math.radians(22), 0, 0); boite(0.553, 0.677, -0.05, -0.035, 0.44, 0.70, "laiton", 0.006)
for k in range(6): q = boite(0.575, 0.655, -0.215 + k * 0.030, -0.211 + k * 0.030, 0.603, 0.606, "laiton", 0.001); q.parent = EXP; q.matrix_parent_inverse = EXP.matrix_basis.inverted() if False else Matrix.Translation(-Vector(EXP.location))

# ─── LA LUMIÈRE ──────────────────────────────────────────────────────────────
def lampe(t, p, e, c, **k):
    l = bpy.data.lights.new("l", t); l.energy = e; l.color = c; [setattr(l, a, v) for a, v in k.items()]; o = bpy.data.objects.new("l", l); o.location = p; sc.collection.objects.link(o); return o
wo = sc.world or bpy.data.worlds.new("w"); sc.world = wo; wo.use_nodes = True; bg = next(n for n in wo.node_tree.nodes if n.type == 'BACKGROUND'); bg.inputs[0].default_value = (0.36, 0.42, 0.62, 1); bg.inputs[1].default_value = 0.28
a = lampe('AREA', (-1.5, -1.5, 2.5), 46, (1.0, 0.90, 0.76), shape='RECTANGLE', size=1.4, size_y=1.8); a.rotation_euler = (VISE - Vector(a.location)).to_track_quat('-Z', 'Y').to_euler()
a = lampe('AREA', (1.9, -1.0, 1.9), 16, (0.62, 0.74, 1.0), shape='RECTANGLE', size=1.2, size_y=1.6); a.rotation_euler = (VISE - Vector(a.location)).to_track_quat('-Z', 'Y').to_euler()
for q in FLAMMES: lampe('POINT', (q[0], q[1] - 0.02, q[2] + 0.02), 2.6, (1.0, 0.62, 0.28), shadow_soft_size=0.012)
a = lampe('AREA', (0, -0.10, 0.665), 2.2, (1.0, 0.80, 0.56), shape='RECTANGLE', size=1.0, size_y=0.12); a.rotation_euler = (math.radians(-25), 0, 0)      # la rampe sous la table : elle éclaire le pédalier

# ─── CE QUE LE JEU DOIT SAVOIR : où tombe chaque chose dans l'image (0 à 1) ──
def px(p):
    v = world_to_camera_view(sc, cam, Vector(p)); return [round(v.x, 5), round(1 - v.y, 5)]
def enveloppe(L):
    P = []
    for o in L:
        P += [px(o.matrix_world @ v.co) for v in o.data.vertices]
    P = sorted(set(map(tuple, P))); cr = lambda o, a, b: (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]); bas, haut = [], []
    for q in P:
        while len(bas) > 1 and cr(bas[-2], bas[-1], q) <= 0: bas.pop()
        bas.append(q)
    for q in reversed(P):
        while len(haut) > 1 and cr(haut[-2], haut[-1], q) <= 0: haut.pop()
        haut.append(q)
    return [list(q) for q in bas[:-1] + haut[:-1]]
def mesure():
    bpy.context.view_layer.update(); J = {"w": LARG, "h": HAUTEUR, "touches": {}, "pedales": {}, "tirants": {}, "pistons": [], "flammes": [px(q) for q in FLAMMES]}
    for (c, i), L in T.items(): J["touches"][f"{c}_{36 + i}"] = enveloppe(L)
    for i, L in PD.items(): J["pedales"][str(36 + i)] = enveloppe(L)
    for n, k in KN.items():
        r = abs(px(k["c"] + k["R"] @ Vector((k["r"], 0, 0)))[0] - px(k["c"])[0]); ry = abs(px(k["c"] + k["R"] @ Vector((0, k["r"], 0)))[1] - px(k["c"])[1]); d = k["c"] + k["axe"] * TIRE; J["tirants"][n] = [*px(k["c"]), round(r, 5), round(ry, 5), *px(d)]
    for i in range(12): J["pistons"].append(px((-0.31 + i * 0.0564, -0.062, 0.704)))
    a, b = px(vers(*PAGE[0])), px(vers(*PAGE[1])); J["pages"] = [a[0], b[1], b[0], a[1]]; m = px(MC + RF @ Vector((0, 0, 0.004))); e = px(MC + RF @ Vector((MA, MB, 0.004))); J["miroir"] = [*m, round(e[0] - m[0], 5), round(m[1] - e[1], 5)]; J["expression"] = enveloppe([EXP]); return J

for vue in VUES:
    if vue == "repos":
        json.dump(mesure(), open(os.path.join(OUT, "repos.json"), "w"))
    else:
        g = int(vue[1]); D = []
        for (c, i), L in T.items():
            if i % 3 == g: D += [(o, ENF) for o in L]
        for i, L in PD.items():
            if i % 3 == g: D += [(o, 0.021) for o in L]
        for o, d in D: o.location.z -= d
        if g == 1:
            for k in KN.values():
                for o in k["o"]: o.location = Vector(o.location) + k["axe"] * TIRE
        json.dump(mesure(), open(os.path.join(OUT, f"{vue}.json"), "w"))
    sc.render.filepath = os.path.join(OUT, vue + ".png"); bpy.ops.render.render(write_still=True); print("VUE", vue, flush=True)
    if vue != "repos":
        for o, d in D: o.location.z += d
        if g == 1:
            for k in KN.values():
                for o in k["o"]: o.location = Vector(o.location) - k["axe"] * TIRE
