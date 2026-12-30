"""
=============================================================================
 tools/blender/piscine.py — LA PISCINE MUNICIPALE DE VALLEY TOWN (2026-12-22)
-----------------------------------------------------------------------------
 docs/PROJETS.md §5 : un centre aquatique permanent au nord-est, façade années 30 (Art déco « paquebot »). Blender n'est qu'un MOTEUR
 DE RENDU, comme pour les meubles (`studio.py`) : tout est construit par ces fonctions, seuls des PNG en sortent.

 ⚠️ POURQUOI UN MODÈLE 3D ET PAS UN DESSIN : le bâtiment se construit SOUS LES YEUX des joueurs, en six étapes. Rendues du même
 modèle, elles tombent au pixel près les unes sur les autres (une fenêtre s'ouvre là où sera la vitre), et les calques de nuit, de
 neige et de pluie aussi.

 LA PROJECTION DU JEU (mesurée dans `studio.py`) : orthographique à 45°, pixels étirés de √2 en largeur. Un point (x, y, z) tombe en
 (x, y + z). Ici TOUT EST EN CASES : x vers l'est, y vers le FOND (nord), z vers le haut ; (0, 0, 0) = le coin sud-ouest du mur.

 USAGE :  Blender -b -P tools/blender/piscine.py -- <dossier de sortie> <étapes, ex. 1,2,3,4,5,6> [ppc] [échantillons]
          puis  node tools/build-piscine-sprites.mjs   (les crans de zoom, les calques)
 Écrit etape-N.exr (couleur, profondeur, normale, matière) et ancres.json (où sont l'horloge, la porte, la cheminée, le toboggan).
=============================================================================
"""
import bpy, bmesh, math, json, os, random, sys
from mathutils import Vector

ARGS = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
OUT = ARGS[0] if len(ARGS) > 0 else "/tmp/piscine"
ETAPES = [int(v) for v in (ARGS[1] if len(ARGS) > 1 else "6").split(",") if v.isdigit()]     # ou « abords » : la palissade, le panneau, la cabane
PPC = int(ARGS[2]) if len(ARGS) > 2 else 80          # pixels par case (80 = le cran de zoom 5)
SPP = int(ARGS[3]) if len(ARGS) > 3 else 48
os.makedirs(OUT, exist_ok=True)

# ─── les cotes, en cases ────────────────────────────────────────────────────
W, D = 26.0, 5.4                     # l'emprise du bâtiment
AILE = 9.0                           # l'aile ouest (accueil, vestiaires) : 0 → 9
TOUR0, TOUR1 = 9.0, 13.4             # la tour d'entrée
HALL0, HALL1 = 13.4, 26.0            # la grande halle vitrée
# 2026-12-24 (lot 2) — « La taille du bâtiment vue de l'extérieur doit suggérer un plus grand espace intérieur et un étage éventuellement, plus un rooftop. »
# L'emprise au sol ne bouge pas (la rue, la palissade, les chemins) : il GRANDIT EN HAUTEUR. DA : un rang de fenêtres de plus à l'aile ; DT : la tour ;
# DH : la halle. Derrière, la SERRE et sa plage dépassent du toit ; sur le pont, le vrai bassin de la terrasse.
DA, DT, DH = 2.05, 2.6, 1.7
H_AILE, H_TOUR, H_HALL, V_HALL = 5.3 + DA, 10.2 + DT, 5.0 + DH, 2.9   # hauteurs ; V_HALL = la flèche de la voûte
MARGE = (1.5, 3.5, 2.5, 0.3)         # cadre du sprite : ouest, est, sud (devant), nord
HAUT = 19.2                          # le point le plus haut (la grue exceptée), pour le cadre

random.seed(1930)
MATS, ID = {}, {}

# ─── LES COULEURS (2026-12-24) ───────────────────────────────────────────────
# Les joueurs choisissent les couleurs de leur piscine chez le maire (`piscineProjet.js`, `COULEURS`). Même modèle, mêmes ombres : seules changent les
# matières nommées ici, dehors comme dedans (`bains.py` les reprend). « paquebot » : les couleurs écrites plus bas. Un nom suivi de « ! » : sa lueur de nuit.
PALETTES = {
    # Miami, 1935 : murs rose dragée, menthe et corail, le toboggan en flamant
    "corail": {"creme": "#f2c4b0", "creme2": "#fbdccb", "bandeau": "#5fb79c", "mosaique": "#3d9c86", "mosaique_or": "#f3b45a", "mosaique_nuit": "#b8475a", "cadre": "#2f6e62", "cadre_clair": "#fff3e6", "rouge": "#d8435c", "lettre": "#d8335a",
               "lettre!": "#ff5a86", "neon!": "#ff5a8c", "tube": "#ee7f92", "tube!": "#ff8fa6", "tube_j": "#c95a72", "or": "#eab05a", "marche": "#ead0bf", "toit": "#c9a899", "toile_r": "#e2566a", "toile_v": "#4fae93", "sapin": "#d39a68",
               "dalle": "#ecd2bd", "dalle_t": "#d8a98d", "dalle_h": "#f5e2d3", "margelle": "#fff2e6", "flot_v": "#4fae93", "flot_r": "#e2566a", "tableau": "#7a2f42", "tableau!": "#7a2f42"},
    # le paquebot de nuit : murs blancs, bleu marine et laiton
    "minuit": {"creme": "#dfe6ee", "creme2": "#f1f5f9", "bandeau": "#27467f", "mosaique": "#264d92", "mosaique_or": "#e3b04a", "mosaique_nuit": "#15264f", "cadre": "#182a54", "cadre_clair": "#f7f9fc", "rouge": "#e0a02c", "lettre": "#e6aa32",
               "lettre!": "#ffc25a", "neon!": "#5aa0ff", "neon_t!": "#7ab8ff", "tube": "#c9362f", "tube!": "#ff6a4a", "tube_j": "#962420", "or": "#dba63e", "marche": "#cfd6de", "toit": "#a7aeb8", "toile_r": "#27467f", "toile_v": "#dba63e", "sapin": "#b98a5a",
               "dalle": "#d3dae0", "dalle_t": "#b9c0c6", "dalle_h": "#e6ebef", "margelle": "#fbfcfd", "flot_v": "#27467f", "flot_r": "#dba63e", "ligne": "#142c5c", "tableau": "#132345", "tableau!": "#132345"},
}
PAL = PALETTES.get(os.environ.get("PISCINE_COULEUR", ""), {})


# ─── la scène ───────────────────────────────────────────────────────────────
def scene():
    for o in list(bpy.data.objects):
        bpy.data.objects.remove(o, do_unlink=True)
    sc = bpy.context.scene
    sc.render.engine = 'CYCLES'
    try:
        p = bpy.context.preferences.addons['cycles'].preferences
        p.compute_device_type = 'METAL'; p.get_devices()
        for d in p.devices:
            d.use = True
        sc.cycles.device = 'GPU'
    except Exception as e:
        print("GPU indisponible :", e)
    sc.cycles.samples = SPP
    sc.cycles.use_denoising = True
    sc.cycles.max_bounces = 6
    sc.cycles.transparent_max_bounces = 24
    sc.render.film_transparent = True
    sc.view_settings.view_transform = 'Standard'
    sc.view_settings.look = 'None'
    sc.render.pixel_aspect_x = math.sqrt(2.0)
    sc.render.pixel_aspect_y = 1.0
    wo = sc.world or bpy.data.worlds.new("Monde")
    sc.world = wo; wo.use_nodes = True
    bg = next(n for n in wo.node_tree.nodes if n.type == 'BACKGROUND')
    bg.inputs[0].default_value = (0.62, 0.74, 1.0, 1); bg.inputs[1].default_value = 0.62
    cd = bpy.data.cameras.new("Cam"); cam = bpy.data.objects.new("Cam", cd); sc.collection.objects.link(cam)
    cd.type = 'ORTHO'; cd.sensor_fit = 'HORIZONTAL'; cd.clip_start = 0.1; cd.clip_end = 200
    cam.rotation_euler = (math.radians(45), 0, 0); sc.camera = cam
    ld = bpy.data.lights.new("Soleil", 'SUN'); sun = bpy.data.objects.new("Soleil", ld); sc.collection.objects.link(sun)
    ld.energy = 3.5; ld.angle = math.radians(1.2); ld.color = (1.0, 0.95, 0.84)
    # le soleil de toutes les images de la ville : d'en haut, de devant, de la gauche
    sun.rotation_euler = Vector((0.42, 0.55, -0.76)).normalized().to_track_quat('-Z', 'Y').to_euler()
    vl = sc.view_layers[0]
    vl.use_pass_z = True; vl.use_pass_normal = True; vl.use_pass_material_index = True; vl.use_pass_emit = True
    vl.pass_alpha_threshold = 0.9        # le verre n'écrit ni profondeur ni matière : le trait dessine ce qu'on voit AU TRAVERS
    return sc, cam


def cadre(sc, cam, bornes=None):
    x0, x1, v0, v1 = bornes or (-MARGE[0], W + MARGE[1], -MARGE[2], HAUT + MARGE[3])
    rx, ry = round((x1 - x0) * PPC), round((v1 - v0) * PPC)
    sc.render.resolution_x, sc.render.resolution_y, sc.render.resolution_percentage = rx, ry, 100
    cam.data.ortho_scale = rx / PPC
    cible = Vector(((x0 + x1) / 2, (v0 + v1) / 2, 0))
    cam.location = cible - Vector((0, math.cos(math.radians(45)), -math.sin(math.radians(45)))) * 60
    return {"x0": x0, "v1": v1, "w": rx, "h": ry}


# ─── les matières ───────────────────────────────────────────────────────────
def lin(h):
    h = h.lstrip('#')
    def f(c):
        c = int(c, 16) / 255
        return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4
    return (f(h[0:2]), f(h[2:4]), f(h[4:6]), 1)


def mat(nom, coul, rug=0.8, metal=0.0, sale=0.0, motif=None, nuit=None, verre=None):
    """`sale` : la variation peinte de la teinte (bruit large + coulures) ; `motif` : "mosaique", "brique", "bois", "beton", "bache" ;
    `nuit` : (couleur, force) émise SEULEMENT dans la passe de nuit ; `verre` : part de transparence."""
    if nom in MATS:
        return MATS[nom]
    coul = PAL.get(nom, coul); nuit = (PAL.get(nom + "!", nuit[0]), nuit[1]) if nuit else None
    m = bpy.data.materials.new(nom); m.use_nodes = True
    ID[nom] = m.pass_index = len(ID) + 1
    nt = m.node_tree; N, L = nt.nodes, nt.links; N.clear()
    p = N.new('ShaderNodeBsdfPrincipled'); out = N.new('ShaderNodeOutputMaterial')
    p.inputs['Roughness'].default_value = rug; p.inputs['Metallic'].default_value = metal
    p.inputs['Base Color'].default_value = lin(coul)
    geo = N.new('ShaderNodeNewGeometry')
    def melange(a, b, f, mode='MIX'):
        x = N.new('ShaderNodeMix'); x.data_type = 'RGBA'; x.blend_type = mode
        i = {s.identifier: s for s in x.inputs}; o = {s.identifier: s for s in x.outputs}
        for cle, v in (('A_Color', a), ('B_Color', b)):
            (L.new(v, i[cle]) if hasattr(v, 'links') else setattr(i[cle], 'default_value', v))
        (L.new(f, i['Factor_Float']) if hasattr(f, 'links') else setattr(i['Factor_Float'], 'default_value', f))
        return o['Result_Color']
    def etire(vec, s):
        mp = N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = s; L.new(vec, mp.inputs['Vector']); return mp.outputs[0]
    def bruit(s, det=3.0, k=1.0):
        n = N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = k; n.inputs['Detail'].default_value = det
        L.new(etire(geo.outputs['Position'], s), n.inputs['Vector']); return n.outputs['Fac']
    def seuil(v, a, b):
        r = N.new('ShaderNodeMapRange'); r.inputs['From Min'].default_value = a; r.inputs['From Max'].default_value = b; L.new(v, r.inputs['Value']); return r.outputs[0]
    c = lin(coul); sortie = None
    if motif in ("mosaique", "brique", "carreau", "pont", "dalle"):
        # la grille suit la face : (x + y, z) sur un mur, (x, y) sur un dessus
        sep = N.new('ShaderNodeSeparateXYZ'); L.new(geo.outputs['Position'], sep.inputs[0])
        nz = N.new('ShaderNodeSeparateXYZ'); L.new(geo.outputs['Normal'], nz.inputs[0])
        ab = N.new('ShaderNodeMath'); ab.operation = 'ABSOLUTE'; L.new(nz.outputs[2], ab.inputs[0])
        gt = N.new('ShaderNodeMath'); gt.operation = 'GREATER_THAN'; gt.inputs[1].default_value = 0.7; L.new(ab.outputs[0], gt.inputs[0])
        ad = N.new('ShaderNodeMath'); ad.operation = 'ADD'; L.new(sep.outputs[0], ad.inputs[0]); L.new(sep.outputs[1], ad.inputs[1])
        def choix(a, b):
            x = N.new('ShaderNodeMix'); x.data_type = 'FLOAT'; i = {s.identifier: s for s in x.inputs}
            L.new(gt.outputs[0], i['Factor_Float']); L.new(a, i['A_Float']); L.new(b, i['B_Float']); return x.outputs[0]
        co = N.new('ShaderNodeCombineXYZ'); L.new(choix(ad.outputs[0], sep.outputs[0]), co.inputs[0]); L.new(choix(sep.outputs[2], sep.outputs[1]), co.inputs[1])
        br = N.new('ShaderNodeTexBrick'); L.new(co.outputs[0], br.inputs['Vector'])
        l, h = {"mosaique": (0.16, 0.16), "brique": (0.42, 0.2), "carreau": (0.5, 0.5), "pont": (2.6, 0.17), "dalle": (0.5, 0.5)}[motif]; f0, f1, fj = (0.83, 1.13, 0.60) if motif == "dalle" else (0.62, 1.45, 0.42)
        br.offset = 0.5 if motif in ("brique", "pont") else 0.0
        br.inputs['Scale'].default_value = 1.0; br.inputs['Brick Width'].default_value = l; br.inputs['Row Height'].default_value = h
        br.inputs['Mortar Size'].default_value = 0.016 if motif in ("carreau", "dalle") else 0.012; br.inputs['Mortar Smooth'].default_value = 0.0; br.inputs['Bias'].default_value = 0.0
        br.inputs['Color1'].default_value = tuple(v * f0 for v in c[:3]) + (1,); br.inputs['Color2'].default_value = tuple(min(1, v * f1 + 0.02) for v in c[:3]) + (1,)
        br.inputs['Mortar'].default_value = tuple(v * fj for v in c[:3]) + (1,)
        sortie = br.outputs['Color']
    elif motif == "bois":
        sortie = melange(tuple(v * 0.6 for v in c[:3]) + (1,), tuple(min(1, v * 1.3) for v in c[:3]) + (1,), seuil(bruit((1.1, 9.0, 9.0), 5, 1.4), 0.32, 0.68))
    elif motif == "beton":
        sortie = melange(tuple(v * 0.72 for v in c[:3]) + (1,), tuple(min(1, v * 1.18) for v in c[:3]) + (1,), seuil(bruit((1.2, 1.2, 2.2), 6, 1.8), 0.36, 0.64))
    if sale > 0:
        base = sortie if sortie is not None else c
        a = melange(base, tuple(v * 0.80 for v in c[:3]) + (1,), seuil(bruit((0.55, 0.55, 0.4), 4, 1.0), 0.47, 0.62))
        coul_ = melange(a, (0.36, 0.33, 0.27, 1), seuil(bruit((5.5, 5.5, 0.35), 2, 1.0), 0.61, 0.78), 'MULTIPLY')
        sortie = melange(base, coul_, sale)
    if sortie is not None:
        L.new(sortie, p.inputs['Base Color'])
    fin = p.outputs[0]
    if verre is not None:
        # ⚠️ PAS DE REFLET CALCULÉ (premier jet : un verre brillant à 24 échantillons) : la halle sortait noire et piquetée. Un verre peint :
        # on voit au travers, un voile de ciel, et des reflets francs en biais, comme sur les vitres des maisons.
        tr = N.new('ShaderNodeBsdfTransparent'); tr.inputs[0].default_value = tuple(0.80 + 0.20 * v for v in c[:3]) + (1,)
        em = N.new('ShaderNodeEmission'); em.inputs[0].default_value = lin("#dff3f4")
        sp = N.new('ShaderNodeSeparateXYZ'); L.new(geo.outputs['Position'], sp.inputs[0])
        def m2(op, a, b):
            q = N.new('ShaderNodeMath'); q.operation = op
            for i, v in enumerate((a, b)):
                (L.new(v, q.inputs[i]) if hasattr(v, 'links') else setattr(q.inputs[i], 'default_value', v))
            return q.outputs[0]
        biais = m2('FRACT', m2('MULTIPLY', m2('SUBTRACT', sp.outputs[0], m2('MULTIPLY', m2('ADD', sp.outputs[2], sp.outputs[1]), 0.55)), 0.235), 0.0)
        raie = m2('MAXIMUM', m2('MULTIPLY', m2('LESS_THAN', biais, 0.16), 0.17), m2('MULTIPLY', m2('MULTIPLY', m2('GREATER_THAN', biais, 0.21), m2('LESS_THAN', biais, 0.25)), 0.17))
        mx = N.new('ShaderNodeMixShader'); L.new(m2('ADD', raie, 1.0 - verre), mx.inputs[0]); L.new(tr.outputs[0], mx.inputs[1]); L.new(em.outputs[0], mx.inputs[2]); fin = mx.outputs[0]
        m["verre"] = 1
    if nuit is not None:
        m["nuit"] = [*lin(nuit[0])[:3], nuit[1]]
    L.new(fin, out.inputs['Surface'])
    MATS[nom] = m
    return m


def palette():
    mat("creme", "#efe2c4", 0.85, sale=0.55); mat("creme2", "#f6ecd4", 0.85, sale=0.3); mat("bandeau", "#2f8f8d", 0.6, sale=0.35)
    mat("mosaique", "#1f7f86", 0.35, motif="mosaique"); mat("mosaique_or", "#d79a3a", 0.35, motif="mosaique"); mat("mosaique_nuit", "#1d4f77", 0.35, motif="mosaique")
    mat("cadre", "#1f5558", 0.5); mat("cadre_clair", "#f4efe2", 0.55); mat("verre", "#123a4a", 0.12, nuit=("#ffcf7a", 1.0)); mat("brique_verre", "#8fc4c2", 0.2, motif="mosaique", nuit=("#9ff2e4", 1.0))
    mat("vitre_halle", "#bfe6ea", verre=0.95); mat("vitre_toit", "#c4e4ec", verre=0.90)
    mat("or", "#e0a63c", 0.32, metal=0.55); mat("rouge", "#c23b2c", 0.6); mat("bois_pont", "#c08c56", 0.8, motif="pont"); mat("bois", "#94683c", 0.85, motif="bois")
    mat("toit", "#b9ad97", 0.95, sale=0.6); mat("blanc", "#f7f3ea", 0.5); mat("marche", "#d8ccb2", 0.85, sale=0.4)
    mat("peau", "#e8b088", 0.7); mat("neon", "#ff7a4a", 0.4, nuit=("#ff6a3a", 3.0)); mat("neon_t", "#63e0d2", 0.4, nuit=("#5ff0e0", 3.0)); mat("lettre", "#c8402e", 0.45, nuit=("#ff7a52", 3.0))
    mat("eau", "#2fb9c4", 0.5, nuit=("#2fd2d8", 1.9)); mat("carrelage", "#e6efe8", 0.4, motif="carreau"); mat("palme", "#3c8a3f", 0.7); mat("palme2", "#5fae4a", 0.7); mat("tronc", "#8a6238", 0.9, motif="bois")
    mat("tube", "#e8a52a", 0.22, nuit=("#ffb84a", 0.18)); mat("tube_j", "#c67d17", 0.4); mat("acier", "#7f8c92", 0.4, metal=0.5); mat("noir", "#2b2622", 0.6)
    mat("beton", "#a9a49a", 0.95, motif="beton"); mat("beton_f", "#8d887f", 0.95, motif="beton"); mat("parpaing", "#b98264", 0.95, motif="brique"); mat("fer", "#8b4a2c", 0.8)
    mat("flaque", "#7f8f86", 0.3, sale=0.3); mat("fond", "#57534d", 1.0, motif="beton"); mat("terre", "#7a5638", 1.0, motif="beton"); mat("terre_f", "#573a26", 1.0, motif="beton"); mat("bache", "#4f7fae", 0.6, sale=0.3); mat("planche", "#c79a62", 0.9, motif="bois"); mat("echaf", "#c9b48a", 0.55, metal=0.2)
    mat("jaune", "#eab32c", 0.5); mat("ruban", "#d8332a", 0.45); mat("scotch", "#f6f2e6", 0.7); mat("bleu", "#2c6fa8", 0.6); mat("cadran", "#fbf5e4", 0.6, nuit=("#fff0c4", 1.6)); mat("gravier", "#cdbf9f", 1.0, motif="beton")


# ─── les volumes ────────────────────────────────────────────────────────────
def objet(nom, bm, m, lisse=False):
    me = bpy.data.meshes.new(nom); bm.normal_update(); bm.to_mesh(me); bm.free(); me.materials.append(MATS[m])
    if lisse:
        for f in me.polygons:
            f.use_smooth = True
    o = bpy.data.objects.new(nom, me); bpy.context.scene.collection.objects.link(o); return o


def boite(x0, y0, z0, w, d, h, m, bis=0.0):
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1)
    for v in bm.verts:
        v.co = Vector((x0 + (v.co.x + .5) * w, y0 + (v.co.y + .5) * d, z0 + (v.co.z + .5) * h))
    if bis > 0:
        bmesh.ops.bevel(bm, geom=list(bm.edges), offset=bis, segments=2, affect='EDGES')
    return objet("b", bm, m)


def prisme(plan, z0, h, m):
    """Un volume droit sur un plan (liste de (x, y), sens direct)."""
    bm = bmesh.new(); bas = [bm.verts.new((x, y, z0)) for x, y in plan]; haut = [bm.verts.new((x, y, z0 + h)) for x, y in plan]
    n = len(plan)
    bm.faces.new(list(reversed(bas))); bm.faces.new(haut)
    for i in range(n):
        bm.faces.new((bas[i], bas[(i + 1) % n], haut[(i + 1) % n], haut[i]))
    return objet("p", bm, m)


def cyl(cx, cy, z0, r, h, m, r2=None, n=28, axe='z'):
    bm = bmesh.new(); bmesh.ops.create_cone(bm, cap_ends=True, segments=n, radius1=r, radius2=r if r2 is None else r2, depth=h)
    for v in bm.verts:
        x, y, z = v.co.x, v.co.y, v.co.z + h / 2
        v.co = Vector((cx + x, cy + y, z0 + z)) if axe == 'z' else Vector((cx + x, cy + z, z0 + y)) if axe == 'y' else Vector((cx + z, cy + y, z0 + x))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return objet("c", bm, m, lisse=False)


def boule(cx, cy, cz, rx, ry, rz, m, rot=(0, 0, 0)):
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=16, v_segments=10, radius=1)
    for v in bm.verts:
        v.co = Vector((v.co.x * rx, v.co.y * ry, v.co.z * rz))
    o = objet("s", bm, m, lisse=True); o.location = (cx, cy, cz); o.rotation_euler = rot; return o


def tube(pts, r, m, rayons=None, res=4, ferme=False):
    cu = bpy.data.curves.new("t", 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = r; cu.bevel_resolution = res; cu.use_fill_caps = True
    sp = cu.splines.new('POLY'); sp.points.add(len(pts) - 1); sp.use_cyclic_u = ferme
    for i, p in enumerate(pts):
        sp.points[i].co = (*p, 1); sp.points[i].radius = 1 if rayons is None else rayons[i]
    cu.materials.append(MATS[m]); o = bpy.data.objects.new("t", cu); bpy.context.scene.collection.objects.link(o); return o


def lisse(pts, n=10):
    """Catmull-Rom : la courbe passe par chaque point."""
    P = [Vector(p) for p in pts]; P = [P[0] * 2 - P[1]] + P + [P[-1] * 2 - P[-2]]; out = []
    for i in range(1, len(P) - 2):
        a, b, c, d = P[i - 1], P[i], P[i + 1], P[i + 2]
        for k in range(n):
            t = k / n
            out.append(0.5 * ((2 * b) + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    out.append(P[-2]); return [tuple(v) for v in out]


def lettres(txt, cx, y, z, corps, m, prof=0.12, police=("/System/Library/Fonts/Supplemental/Futura.ttc", "/System/Library/Fonts/Supplemental/Arial Bold.ttf"), espace=1.12, garde=None):
    """Le texte dressé contre la façade ; `garde` : on n'en pose que les premières lettres (le chantier)."""
    cu = bpy.data.curves.new("l", 'FONT'); cu.body = txt; cu.size = corps; cu.extrude = prof / 2; cu.align_x = 'CENTER'; cu.space_character = espace
    for f in police:
        if os.path.exists(f):
            try:
                cu.font = bpy.data.fonts.load(f); break
            except Exception as e:
                print("police", f, e)
    o = bpy.data.objects.new("l", cu); bpy.context.scene.collection.objects.link(o); cu.offset = 0.012 * corps
    o.rotation_euler = (math.radians(90), 0, 0); o.location = (cx, y, z); cu.materials.append(MATS[m])
    if garde is not None:
        bpy.context.view_layer.update(); large = o.dimensions.x
        cu.align_x = 'LEFT'; o.location.x = cx - large / 2; cu.body = txt[:garde]
    return o


def plan_aile(r=2.6, e=0.0):
    """L'aile ouest, son angle sud-ouest arrondi ; `e` : décalage vers l'extérieur."""
    R = r + e; pts = []
    for k in range(17):
        a = math.pi + (math.pi / 2) * k / 16           # de l'ouest au sud
        pts.append((r + R * math.cos(a), r + R * math.sin(a)))
    return pts + [(AILE + 0.05, -e), (AILE + 0.05, D + e), (-e, D + e)]


def le_long(plan, pas, zone=None):
    """Des points régulièrement espacés sur le bord visible (ouest et sud) d'un plan, avec leur tangente."""
    bord = [plan[-1]] + plan[:18]; out = []; reste = pas / 2
    for a, b in zip(bord, bord[1:]):
        a, b = Vector((*a, 0)), Vector((*b, 0)); l = (b - a).length; t = reste
        while t <= l:
            out.append((a + (b - a) * (t / l), (b - a).normalized())); t += pas
        reste = t - l
    return out


# ─── le bâtiment fini, morceau par morceau ──────────────────────────────────
def aile(e):
    if e >= 4:
        mur = "creme"
        prisme(plan_aile(e=0.10), 0, 0.75, "mosaique"); prisme(plan_aile(e=0.13), 0.75, 0.10, "or")
        prisme(plan_aile(), 0.85, 0.45, mur)
        prisme(plan_aile(e=-0.14), 1.3, 1.2, "verre")
        prisme(plan_aile(), 2.5, 0.35, mur); prisme(plan_aile(e=0.05), 2.62, 0.14, "bandeau")
        prisme(plan_aile(e=0.02), 2.85, 0.42, "mosaique_nuit")
        prisme(plan_aile(), 3.27, 0.10, mur); prisme(plan_aile(e=-0.14), 3.3, 0.95, "verre")
        prisme(plan_aile(), 4.2, 1.15, mur); prisme(plan_aile(e=-0.14), 5.35, 0.95, "verre"); prisme(plan_aile(), 6.25, H_AILE - 6.25, mur)
        for z in (4.42, 4.60, 6.47, 6.65):
            prisme(plan_aile(e=0.05), z, 0.07, "bandeau")
        prisme(plan_aile(e=0.16), H_AILE - 0.04, 0.16, "creme2")
        prisme(plan_aile(e=-0.12), H_AILE + 0.10, 0.04, "bois_pont")
        # les montants, serrés dans la courbe
        for z0, h in ((1.3, 1.2), (3.3, 0.95), (5.35, 0.95)):
            for p, t in le_long(plan_aile(e=-0.10), 0.62):
                boite(p.x - 0.035, p.y - 0.035, z0, 0.07, 0.07, h, "cadre_clair")
            prisme(plan_aile(e=-0.09), z0 + h * 0.62, 0.06, "cadre_clair"); prisme(plan_aile(e=0.03), z0 - 0.07, 0.09, "creme2")
        vagues()
        if e >= 5:
            terrasse()
        if e == 4:
            # du ruban adhésif en croix sur les vitres neuves
            for i, (p, t) in enumerate(le_long(plan_aile(e=-0.05), 1.24)):
                for s in (1, -1):
                    a = p - t * 0.22 * s; b = p + t * 0.22 * s
                    tube([(a.x, a.y - 0.02, 1.5), (b.x, b.y - 0.02, 1.98)], 0.022, "scotch", res=1)
        else:
            # des rideaux et des silhouettes derrière le verre de l'étage : des taches claires, pas un aplat
            for i, (p, t) in enumerate(le_long(plan_aile(e=-0.12), 0.62)):
                if i % 3 == 1:
                    boite(p.x - 0.2, p.y - 0.012, 3.32, 0.4, 0.02, 0.5 + 0.2 * (i % 2), "cadre_clair")
                if i % 4 == 2:
                    boite(p.x - 0.2, p.y - 0.012, 5.37, 0.4, 0.02, 0.45 + 0.25 * (i % 3 == 0), "cadre_clair")
    elif e == 3:
        prisme(plan_aile(), 0, 0.75, "beton_f"); prisme(plan_aile(), 0.75, 0.55, "parpaing")
        for z0, h in ((1.3, 1.2), (3.3, 0.9), (5.35, 0.9)):
            prisme(plan_aile(e=-0.9), z0, h, "noir")
            for p, t in le_long(plan_aile(e=-0.06), 1.86):
                boite(p.x - 0.14, p.y - 0.14, z0, 0.28, 0.28, h, "beton")
        prisme(plan_aile(), 2.5, 0.8, "parpaing"); prisme(plan_aile(e=0.04), 2.45, 0.14, "beton"); prisme(plan_aile(), 4.2, 1.15, "parpaing"); prisme(plan_aile(e=0.04), 4.45, 0.14, "beton"); prisme(plan_aile(), 6.25, 0.5, "beton")
        for k in range(9):
            tube([(1.0 + k, 1.0 + (k % 3), 4.7 + DA), (1.0 + k, 1.0 + (k % 3), 5.4 + DA)], 0.03, "fer", res=1)
        boite(2.2, 1.6, 4.7 + DA, 1.8, 1.0, 0.5, "parpaing"); boite(5.4, 2.2, 4.7 + DA, 1.4, 0.9, 0.35, "planche")
    elif e == 2:
        prisme(plan_aile(e=0.1), 0, 0.35, "beton")
        for x in (0.6, 3.3, 6.0, 8.6):
            for y in (0.7 if x > 2 else 2.4, 3.2, 5.0):
                boite(x - 0.17, y - 0.17, 0.3, 0.34, 0.34, 2.2, "beton")
        prisme(plan_aile(), 2.45, 0.24, "beton_f")
        for x in (0.6, 3.3, 6.0, 8.6):
            for y in (0.7 if x > 2 else 2.4, 3.2, 5.0):
                for dx, dy in ((-.1, -.1), (.1, -.1), (.1, .1), (-.1, .1)):
                    tube([(x + dx, y + dy, 2.65), (x + dx, y + dy, 3.4 + 0.2 * random.random())], 0.022, "fer", res=1)
        for i in range(5):
            boite(3.6, 1.3 + i * 0.22, 2.7 + 0.0 * i, 2.0, 0.16, 0.07, "planche")


def vagues():
    """La frise : des vagues d'or et des poissons sur la mosaïque de nuit, entre les deux rangs de fenêtres."""
    pl = plan_aile(e=0.05)
    for i, (p, t) in enumerate(le_long(pl, 0.52)):
        n = Vector((t.y, -t.x, 0)); base = p + n * 0.0
        pts = []
        for k in range(9):
            u = k / 8; a = base + t * (0.50 * (u - 0.5)); z = 2.93 + 0.20 * math.sin(math.pi * u) ** 1.0 * (1 if u < 0.5 else 1.0)
            pts.append((a.x, a.y - 0.0, z))
        tube(pts, 0.032, "or", res=1)
        if i % 3 == 1:
            boule(base.x + n.x * 0.0, base.y + n.y * 0.0, 3.17, 0.085, 0.03, 0.04, "mosaique_or")


def rambarde(plan, z, h=0.62, pas=0.8):
    bord = [plan[-1]] + plan[:18]
    for k in (0.34, 0.68, 1.0):
        tube([(x, y, z + h * k) for x, y in bord], 0.035 if k == 1.0 else 0.022, "blanc", res=2)
    for p, t in le_long(plan, pas):
        tube([(p.x, p.y, z), (p.x, p.y, z + h)], 0.03, "blanc", res=1)


def terrasse():
    """Le pont du paquebot : bastingage, transats, parasol, bouées, manches à air."""
    z = H_AILE + 0.14
    rambarde(plan_aile(e=-0.02), z)
    # 2026-12-24 (lot 2) — le bassin du toit (celui qu'on trouve là-haut, `bainsEtages.BASSIN_T`), en gélule, sa margelle de mosaïque et son liseré d'or
    def gel(r, x0=2.55, x1=5.35, y=3.15, n=12):
        return [(x1 + r * math.cos(a), y + 0.86 * r * math.sin(a)) for a in [-math.pi / 2 + math.pi * k / n for k in range(n + 1)]] + [(x0 + r * math.cos(a), y + 0.86 * r * math.sin(a)) for a in [math.pi / 2 + math.pi * k / n for k in range(n + 1)]]
    prisme(gel(1.18), z, 0.12, "or"); prisme(gel(1.10), z, 0.22, "mosaique"); prisme(gel(0.92), z + 0.21, 0.02, "eau")
    for k, (x, y) in enumerate(((3.1, 3.5), (4.7, 2.9))):      # deux baigneurs, une bouée
        boule(x, y, z + 0.30, 0.13, 0.12, 0.14, "peau"); boule(x, y + 0.02, z + 0.36, 0.135, 0.125, 0.11, ("bandeau", "rouge")[k])
    tube([(4.7 + 0.24 * math.cos(a), 2.9 + 0.2 * math.sin(a), z + 0.27) for a in [2 * math.pi * k / 14 for k in range(14)]], 0.06, "rouge", ferme=True)
    for i, (x, y, c) in enumerate(((1.9, 0.75, "rouge"), (2.75, 0.62, "bandeau"), (5.0, 0.62, "rouge"), (5.85, 0.62, "bandeau"))):
        boite(x, y, z + 0.16, 0.5, 0.72, 0.05, "blanc"); boite(x + 0.04, y + 0.05, z + 0.2, 0.42, 0.62, 0.03, c)
        boite(x, y + 0.66, z + 0.18, 0.5, 0.06, 0.52, "blanc"); boite(x + 0.05, y + 0.64, z + 0.24, 0.4, 0.03, 0.42, c)
    tube([(4.05, 1.2, z), (4.05, 1.2, z + 1.35)], 0.035, "blanc", res=1)
    for k in range(10):          # le parasol, dix pans rouges et blancs
        a0, a1 = 2 * math.pi * k / 10, 2 * math.pi * (k + 1) / 10; bm = bmesh.new()
        v = [bm.verts.new(q) for q in ((4.05, 1.2, z + 1.62), (4.05 + 0.85 * math.cos(a0), 1.2 + 0.85 * math.sin(a0), z + 1.22), (4.05 + 0.85 * math.cos(a1), 1.2 + 0.85 * math.sin(a1), z + 1.22))]
        bm.faces.new(v); objet("para", bm, "rouge" if k % 2 else "blanc")
    # les quatre mâts des guirlandes. ⚠️ Pas les guirlandes : « guirlandes qui doivent pas être fixes mais s'animer » ; le jeu les tend et les fait osciller
    # d'un mât à l'autre (`PIA.guirlandesPont`, qui reprend ces quatre pieds et leur hauteur)
    for x, y in ((0.75, 1.9), (0.75, 4.9), (6.5, 4.9), (8.3, 1.0)):
        tube([(x, y, z), (x, y, z + 2.0)], 0.035, "blanc", res=1); boule(x, y, z + 2.02, 0.06, 0.06, 0.06, "or")
    for x, y in ((1.15, 4.3),):                  # une manche à air
        cyl(x, y, z, 0.2, 0.95, "creme2"); tube(lisse([(x, y, z + 0.9), (x, y - 0.05, z + 1.15), (x, y - 0.3, z + 1.28)], 5), 0.23, "creme2", res=4)
        cyl(x, y - 0.42, z + 1.27, 0.33, 0.13, "creme2", axe='y'); cyl(x, y - 0.44, z + 1.27, 0.26, 0.05, "rouge", axe='y')
    for x in (4.45, 7.55):                       # deux bouées au bastingage
        pts = [(x + 0.2 * math.cos(a), -0.02, z + 0.34 + 0.2 * math.sin(a)) for a in [2 * math.pi * k / 14 for k in range(14)]]
        tube(pts, 0.065, "blanc", ferme=True);
        for q in (0, 3.5, 7, 10.5):
            a = 2 * math.pi * q / 14; boule(x + 0.2 * math.cos(a), -0.03, z + 0.34 + 0.2 * math.sin(a), 0.085, 0.075, 0.085, "rouge")
    pass


def tour(e):
    x0, x1 = TOUR0, TOUR1; cx = (x0 + x1) / 2; l = x1 - x0; av = 0.55      # la tour avance d'une demi-case
    if e >= 4:
        fini = e >= 5
        mur = "creme" if fini else "beton"
        prof = 3.1
        boite(x0, -av, 0, l, D + av, H_AILE, mur); boite(x0, -av, 0, l, prof, 8.3 + DT, mur); boite(x0 + 0.4, -av + 0.2, 8.3 + DT, l - 0.8, prof - 0.5, 0.9, "creme"); boite(x0 + 0.85, -av + 0.4, 9.2 + DT, l - 1.7, prof - 1.0, 0.8, "creme2")
        for z, k, pp in ((8.22 + DT, 0.0, prof), (9.12 + DT, 0.4, prof - 0.5), (9.92 + DT, 0.85, prof - 1.0)):
            boite(x0 + k - 0.07, -av + k * 0.48 - 0.07, z, l - 2 * k + 0.14, pp + 0.14, 0.14, "bandeau" if z < 9.9 + DT else "or")
        boite(x0 + 1.0, -av + 0.55, 10.04 + DT, l - 2.0, prof - 1.3, 0.05, "toit"); boite(x0 + 0.5, -av + 0.3, 9.24 + DT, l - 1.0, prof - 0.7, 0.05, "toit")
        # le socle de mosaïque, les trois lances de briques de verre et leurs nervures
        boite(x0 - 0.07, -av - 0.07, 0, l + 0.14, 0.5, 0.75, "mosaique"); boite(x0 - 0.09, -av - 0.09, 0.75, l + 0.18, 0.5, 0.09, "or")
        for k in (-1, 0, 1):
            boite(cx + k * 1.05 - 0.3, -av - 0.02, 4.9, 0.6, 0.1, 2.2 + DT, "brique_verre")
        for k in (-1.58, -0.525, 0.525, 1.58):
            boite(cx + k - 0.11, -av - 0.24, 3.6, 0.22, 0.34, (5.3 + DT if abs(k) > 1 else 3.6 + DT), "creme2"); boite(cx + k - 0.05, -av - 0.27, 3.6, 0.10, 0.05, (5.3 + DT if abs(k) > 1 else 3.6 + DT), "or")
        # l'horloge : le cadran reste VIERGE, le jeu y dessine l'heure
        cyl(cx, -av - 0.10, 7.85 + DT, 0.72, 0.18, "or", axe='y', n=48); cyl(cx, -av - 0.14, 7.85 + DT, 0.62, 0.1, "cadran", axe='y', n=48)
        for k in range(12):
            a = math.pi * k / 6; r = 0.52
            boule(cx + r * math.sin(a), -av - 0.16, 7.85 + DT + r * math.cos(a), 0.05 if k % 3 == 0 else 0.028, 0.02, 0.05 if k % 3 == 0 else 0.028, "noir")
        # le portail : deux doubles portes sous une marquise en vague
        boite(cx - 1.55, -av - 0.03, 0.26, 3.1, 0.12, 2.2, "cadre")
        for k in (-1, 1):
            for s in (-1, 1):
                px = cx + k * 0.76 + s * 0.36
                boite(px - 0.31, -av - 0.06, 0.34, 0.62, 0.08, 1.98, "bandeau"); boite(px - 0.23, -av - 0.08, 0.95, 0.46, 0.06, 1.2, "verre")
                boule(px - s * 0.24, -av - 0.12, 1.12, 0.035, 0.035, 0.14, "or")
                cyl(px, -av - 0.1, 1.62, 0.17, 0.06, "cadre_clair", axe='y', n=20); cyl(px, -av - 0.12, 1.62, 0.125, 0.06, "verre", axe='y', n=20)
        # la marquise : une langue arrondie, son liseré de néon
        def lang(r):
            pts = [(cx - 2.25, -av)];
            for k in range(13):
                a = math.pi + math.pi * k / 12; pts.append((cx + (1.75 + r) * math.cos(a), -av - 0.10 - (0.42 + r) * -math.sin(a)))
            return pts + [(cx + 2.25, -av)]
        prisme(lang(0.45), 3.05, 0.34, "creme2"); prisme(lang(0.50), 3.14, 0.10, "neon_t"); prisme(lang(0.36), 3.39, 0.06, "bandeau")
        for s in (-1, 1):
            tube([(cx + s * 1.86, -av - 0.55, 0.0), (cx + s * 1.86, -av - 0.55, 3.05)], 0.07, "or", res=3)
        # les lettres, debout sur la marquise ; au chantier il en manque trois
        lettres("PISCINE", cx, -av - 0.66, 3.47, 1.16, "lettre", prof=0.18, garde=None if fini else 4)
        tube([(cx - 2.1, -av - 0.52, 3.55), (cx + 2.1, -av - 0.52, 3.55)], 0.03, "acier", res=1)
        # le perron
        for k in range(3):
            boite(cx - 2.3 - 0.22 * (2 - k), -av - 1.65 + 0.36 * k, 0, 4.6 + 0.44 * (2 - k), 1.75 - 0.36 * k, 0.09 * (k + 1), "marche")
        if fini:
            # la plongeuse, en laiton : la figure de proue
            boite(cx - 0.55, 0.15, 10.04 + DT, 1.1, 0.7, 0.34, "mosaique"); plongeuse(cx - 0.05, 0.5, 10.38 + DT)
        cheminee(7.35, 3.5, fini)
    elif e == 3:
        boite(x0, -av, 0, l, D + av - 2.2, 8.2, "beton"); boite(x0 + 0.05, -av - 0.02, 0, 0.4, 0.4, 8.8, "beton_f"); boite(x1 - 0.45, -av - 0.02, 0, 0.4, 0.4, 8.8, "beton_f")
        boite(cx - 1.55, -av - 0.03, 0, 3.1, 0.2, 2.4, "noir")
        for k in (-1, 0, 1):
            boite(cx + k * 1.05 - 0.3, -av - 0.03, 4.9, 0.6, 0.12, 2.7, "noir")
        for k in range(12):
            a = x0 + 0.3 + k * (l - 0.6) / 11; tube([(a, -av + 0.2, 8.2), (a, -av + 0.2, 8.95 + 0.25 * random.random())], 0.025, "fer", res=1)
    elif e == 2:
        boite(x0, -av, 0, l, D + av - 2.2, 0.35, "beton")
        for x in (x0 + 0.2, x1 - 0.2):
            for y in (-0.3, 4.6):
                boite(x - 0.2, y - 0.2, 0.3, 0.4, 0.4, 3.6, "beton")
                for dx, dy in ((-.12, -.12), (.12, -.12), (.12, .12), (-.12, .12)):
                    tube([(x + dx, y + dy, 3.85), (x + dx, y + dy, 4.9)], 0.024, "fer", res=1)
        boite(x0, -0.5, 2.5, l, 0.35, 0.35, "beton_f"); boite(x0 + 0.1, -0.62, 0.35, 1.0, 0.1, 2.1, "planche")


def plongeuse(x, y, z, k=1.4):
    """La plongeuse : jambes et bras de laiton, maillot turquoise, bonnet rouge — trois couleurs, c'est ce qui la fait lire à cinq pixels."""
    q = lambda *P: lisse([(x + a * k, y, z + b * k) for a, b in P], 6)
    def fuseau(m, r, prof, *P):
        c = q(*P); n = len(c) - 1; tube(c, r, m, rayons=[prof(i / n) for i in range(n + 1)])
    fuseau("or", 0.17, lambda t: 0.30 + 0.70 * t, (-1.12, 1.66), (-0.72, 1.70), (-0.30, 1.56), (-0.12, 1.45))          # les jambes, pointes tendues
    fuseau("bandeau", 0.215, lambda t: 0.80 + 0.20 * math.cos(t * 9.0), (-0.20, 1.50), (0.06, 1.28), (0.32, 1.00))      # le maillot
    fuseau("or", 0.10, lambda t: 1.0 - 0.45 * t, (0.30, 1.06), (0.62, 0.72), (0.98, 0.26)); fuseau("or", 0.10, lambda t: 1.0 - 0.45 * t, (0.24, 0.94), (0.56, 0.62), (0.94, 0.22))
    boule(x + 0.49 * k, y - 0.12, z + 0.80 * k, 0.20, 0.18, 0.20, "rouge")
    tube(q((0.0, 0.0), (0.0, 0.6), (0.02, 1.24)), 0.06, "acier")
    for i in range(3):
        a = 0.40 + i * 0.24; tube(q((-a + 0.35, 0.02), (0.35 - a * 0.4, 0.34 - 0.06 * i), (0.35 + a * 0.6, 0.02)), 0.055, "neon_t")


def cheminee(x, y, fini):
    """La cheminée de paquebot, posée sur le pont, penchée vers l'arrière ; le jeu en fait sortir la vapeur des bassins."""
    inc, r0 = 0.13, 0.62; z = H_AILE + 0.1
    for z0, h, m, e in ((0, 0.25, "bandeau" if fini else "beton", 0.1), (0.25, 2.2, "creme2" if fini else "beton", 0), (2.45, 0.75, "rouge" if fini else "beton", 0.02), (3.2, 0.45, "creme2" if fini else "beton", 0), (3.65, 0.3, "noir" if fini else "beton_f", 0.03)):
        o = cyl(0, 0, 0, r0 + e, h, m, n=36); o.location = (x + z0 * inc, y, z + z0)
        for v in o.data.vertices:
            v.co.x += v.co.z * inc; v.co.y *= 0.62
    o = cyl(0, 0, 0, r0 - 0.12, 0.02, "noir", n=36); o.location = (x + 3.95 * inc, y, z + 3.95)
    for v in o.data.vertices:
        v.co.y *= 0.55


def ellipse(x, n=24, e=0.0):
    """Un arc de la voûte, de la façade au fond."""
    return [(x, D / 2 - (D / 2 + e) * math.cos(math.pi * k / n), H_HALL + (V_HALL + e) * math.sin(math.pi * k / n)) for k in range(n + 1)]


def palmier(x, y, h, s=1.0, g=0):
    rnd = random.Random(g); pench = rnd.uniform(-0.25, 0.25)
    tr = lisse([(x, y, 0.1), (x + pench * 0.3, y, h * 0.5), (x + pench, y, h)], 6); tube(tr, 0.11 * s, "tronc", rayons=[1.35 - 0.6 * k / len(tr) for k in range(len(tr))])
    for k in range(11):
        a = 2 * math.pi * k / 11 + rnd.uniform(-0.2, 0.2); L_ = rnd.uniform(0.95, 1.3) * s; haut = rnd.uniform(0.18, 0.42) * s
        P = [Vector((x + pench + math.cos(a) * L_ * t, y + math.sin(a) * L_ * t, h + haut * math.sin(math.pi * min(1, t * 1.15)) - 0.55 * s * t * t)) for t in [q / 7 for q in range(8)]]
        bm = bmesh.new(); n = Vector((-math.sin(a), math.cos(a), 0)); rang = []
        for q, p in enumerate(P):
            l = 0.19 * s * math.sin(math.pi * min(1, 0.15 + q / 7 * 0.85)); rang.append((bm.verts.new(p + n * l - Vector((0, 0, l * 0.7))), bm.verts.new(p), bm.verts.new(p - n * l - Vector((0, 0, l * 0.7)))))
        for r0, r1 in zip(rang, rang[1:]):
            bm.faces.new((r0[0], r0[1], r1[1], r1[0])); bm.faces.new((r0[1], r0[2], r1[2], r1[1]))
        objet("palme", bm, "palme" if k % 2 else "palme2")


def halle(e):
    x0, x1 = HALL0, HALL1; l = x1 - x0; nb = 6; pas = l / nb
    if e >= 3:
        fini = e >= 4; mur = "creme" if e >= 5 else ("creme" if e == 4 else "parpaing")
        # le sol de la halle, le bassin, les palmiers : visibles par le toit de verre et par les baies
        boite(x0, 0.1, 0, l, D - 0.2, 0.08, "carrelage" if fini else "beton")
        if fini:
            boite(x0 + 1.0, 1.5, 0.05, l - 2.0, 2.7, 0.06, "eau")
            for k in range(1, 4):
                tube([(x0 + 1.0, 1.5 + 2.7 * k / 4, 0.14), (x1 - 1.0, 1.5 + 2.7 * k / 4, 0.14)], 0.035, "rouge" if k % 2 else "blanc", res=1)
            if e >= 5:
                for i, (px, py, ph) in enumerate(((14.5, 0.95, 2.7), (17.6, 0.9, 2.2), (20.7, 0.95, 2.9), (23.4, 0.9, 2.3), (25.1, 1.1, 2.7), (15.4, 4.7, 4.8), (18.6, 4.8, 4.2), (21.8, 4.7, 5.0), (24.6, 4.7, 4.5))):
                    palmier(px, py, ph, 1.05, i)
        else:
            boite(x0 + 1.0, 1.5, 0.05, l - 2.0, 2.7, 0.06, "fond")
        boite(x0, D - 0.3, 0, l, 0.3, H_HALL, "creme" if fini else "parpaing")
        # la façade : un socle, six baies entre des nervures, un attique
        boite(x0, -0.06, 0, l + 0.06, 0.36, 0.75, "mosaique" if fini else "beton_f")
        if fini:
            boite(x0, -0.09, 0.75, l + 0.09, 0.36, 0.09, "or")
        boite(x0, 0, 0.75, l, 0.3, 0.3, mur); boite(x0, 0, 4.05 + DH, l, 0.3, H_HALL - 4.05 - DH, mur)
        for k in range(nb + 1):
            X = x0 + k * pas
            boite(X - 0.24, -0.05, 0.75, 0.48, 0.38, H_HALL - 0.75, mur)
            if fini:
                boite(X - 0.10, -0.16, 0.84, 0.20, 0.2, H_HALL - 0.62, "creme2"); boite(X - 0.045, -0.19, 0.84, 0.09, 0.05, H_HALL - 0.62, "or")
        if fini:
            for k in range(nb):
                X = x0 + k * pas + 0.24; w = pas - 0.48
                boite(X, 0.16, 1.05, w, 0.03, 3.0 + DH, "vitre_halle")
                for q in range(1, 4):
                    boite(X + w * q / 4 - 0.025, 0.12, 1.05, 0.05, 0.06, 3.0 + DH, "cadre")
                for z in (1.85, 3.15, 4.45):
                    boite(X, 0.12, z, w, 0.06, 0.05, "cadre")
                boite(X - 0.02, 0.05, 1.0, w + 0.04, 0.2, 0.08, "creme2")
            boite(x0, -0.05, 4.24 + DH, l + 0.05, 0.1, 0.32, "mosaique_nuit")
            for k in range(int(l / 0.6)):
                X = x0 + 0.35 + k * 0.6
                tube([(X + 0.5 * (u - 0.5), -0.06, 4.33 + DH + 0.13 * math.sin(math.pi * u)) for u in [q / 6 for q in range(7)]], 0.028, "or", res=1)
            for z in (4.64 + DH, 4.78 + DH):
                boite(x0, -0.05, z, l + 0.05, 0.1, 0.06, "bandeau")
            boite(x0 - 0.02, -0.14, H_HALL - 0.06, l + 0.16, 0.5, 0.15, "creme2")
        # la voûte : ses arcs d'acier d'abord, son verre ensuite
        n_arc = 13
        for k in range(n_arc):
            X = x0 + 0.1 + (l - 0.2) * k / (n_arc - 1); tube(ellipse(X), 0.075 if k in (0, n_arc - 1) else 0.05, "blanc" if fini else "fer", res=2)
        for q in range(1, 8):
            a = math.pi * q / 8; Y, Z = D / 2 - D / 2 * math.cos(a), H_HALL + V_HALL * math.sin(a); tube([(x0, Y, Z), (x1 - 0.1, Y, Z)], 0.035, "blanc" if fini else "fer", res=1)
        if fini:
            jus = x1 - 0.1 if e >= 5 else x0 + l * 0.58       # au chantier, la moitié du toit attend son verre
            bm = bmesh.new(); A = [bm.verts.new(p) for p in ellipse(x0 + 0.1, e=-0.03)]; B = [bm.verts.new((jus, p[1], p[2])) for p in ellipse(x0, e=-0.03)]
            for i in range(len(A) - 1):
                bm.faces.new((A[i], B[i], B[i + 1], A[i + 1]))
            objet("voute", bm, "vitre_toit", lisse=True)
            # les pignons
        bm = bmesh.new(); arc = ellipse(x1 - 0.02, e=0.12); c = [bm.verts.new(p) for p in arc]; c2 = [bm.verts.new((x1 - 0.3, p[1], p[2])) for p in arc]
        bm.faces.new(c); bm.faces.new(list(reversed(c2)))
        for i in range(len(c) - 1):
            bm.faces.new((c[i], c2[i], c2[i + 1], c[i + 1]))
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces); objet("pignon", bm, mur)
        boite(x1 - 0.3, 0, 0, 0.3, D, H_HALL, mur)
        if fini:
            boite(x1 - 0.28, -0.06, 0, 0.36, D + 0.06, 0.75, "mosaique")
        if fini and e >= 5:
            tube([(x0 + 0.2, D / 2, H_HALL + V_HALL + 0.1), (x1 - 0.2, D / 2, H_HALL + V_HALL + 0.1)], 0.07, "or", res=2)
    elif e == 2:
        boite(x0, 0, 0, l, D, 0.35, "beton"); boite(x0 + 1.0, 1.5, 0.30, l - 2.0, 2.7, 0.07, "fond"); boite(x0 + 1.0, 4.05, 0.31, l - 2.0, 0.15, 0.08, "noir")
        for k in range(nb + 1):
            X = x0 + k * pas
            for y in (0.2, D - 0.2):
                boite(X - 0.17, y - 0.17, 0.3, 0.34, 0.34, 3.9 if (k + (y > 1)) % 3 else 1.9, "beton")
                for dx in (-.1, .1):
                    tube([(X + dx, y, 1.8), (X + dx, y, 4.9)], 0.022, "fer", res=1)
        # deux arcs d'acier attendent, couchés devant
        for q in range(2):
            tube([(p[1] + x0 + 1.5 + q * 0.6, 1.2 + q * 0.25 + (p[2] - H_HALL) * 0.25, 0.5) for p in ellipse(0)], 0.05, "fer", res=1)


def serre(e):
    """2026-12-24 (lot 2) — LA SERRE TROPICALE, derrière la halle : de la rue, on n'en voit que le haut, qui dépasse du toit ; ses palmes y touchent presque le verre.
    Ce qui est derrière tombe plus haut à l'image : un point (y, z) se voit en y + z."""
    if e < 3:
        return
    x0, x1, y0, y1, h, f = 14.6, 25.4, D + 1.2, D + 6.2, 4.9, 3.3; fini = e >= 5; arc = lambda x, n=24, k=0.0: [(x, (y0 + y1) / 2 - ((y1 - y0) / 2 + k) * math.cos(math.pi * q / n), h + (f + k) * math.sin(math.pi * q / n)) for q in range(n + 1)]
    for q in range(10):
        X = x0 + (x1 - x0) * q / 9; tube(arc(X), 0.07 if q in (0, 9) else 0.045, "blanc" if e >= 4 else "fer", res=2)
    for q in range(1, 9):
        a = math.pi * q / 9; tube([(x0, (y0 + y1) / 2 - (y1 - y0) / 2 * math.cos(a), h + f * math.sin(a)), (x1, (y0 + y1) / 2 - (y1 - y0) / 2 * math.cos(a), h + f * math.sin(a))], 0.032, "blanc" if e >= 4 else "fer", res=1)
    if e >= 4:
        boite(x0, y0, 0, x1 - x0, 0.2, h, "creme"); boite(x0, y1 - 0.1, 0, x1 - x0, 0.2, h, "creme"); jus = x1 if fini else x0 + (x1 - x0) * 0.4
        bm = bmesh.new(); A = [bm.verts.new(p) for p in arc(x0, k=-0.03)]; B2 = [bm.verts.new((jus, p[1], p[2])) for p in arc(x0, k=-0.03)]
        for i in range(len(A) - 1):
            bm.faces.new((A[i], B2[i], B2[i + 1], A[i + 1]))
        objet("voute2", bm, "vitre_toit", lisse=True)
        for X in (x0, x1):      # les pignons : un éventail de verre, son arc de laiton
            tube([(X, p[1], p[2]) for p in arc(X, k=0.06)], 0.09, "or", res=2)
        tube([(x0, (y0 + y1) / 2, h + f + 0.10), (x1, (y0 + y1) / 2, h + f + 0.10)], 0.08, "or", res=2)
        for X in (x0, (x0 + x1) / 2, x1):
            boule(X, (y0 + y1) / 2, h + f + 0.30, 0.17, 0.17, 0.2, "or")
    if fini:
        for i, (px, py, ph) in enumerate(((15.9, y0 + 2.2, 6.0), (18.3, y0 + 3.2, 6.9), (20.6, y0 + 1.8, 6.2), (22.6, y0 + 3.0, 7.0), (24.3, y0 + 2.0, 5.9))):
            palmier(px, py, ph, 1.25, i + 3)


TOBOGGAN = [(25.8, 2.3, 7.3), (26.7, 2.2, 7.2), (27.9, 1.5, 6.6), (28.4, 0.5, 5.6), (27.7, -0.5, 4.6), (26.8, -0.3, 3.8), (26.55, 0.8, 3.1), (27.2, 1.9, 2.3), (28.1, 2.6, 1.9), (27.6, 3.5, 1.55), (26.6, 3.7, 1.3), (25.7, 3.7, 1.2)]


def toboggan(e):
    pts = lisse(TOBOGGAN, 9)
    if e >= 4:
        fin = len(pts) if e >= 5 else int(len(pts) * 0.45)
        tube(pts[:fin], 0.46, "tube", res=6)
        for k in range(3, fin, 5):
            a, b = Vector(pts[k]), Vector(pts[min(fin - 1, k + 1)]); d = (b - a).normalized() * 0.045
            tube([tuple(a - d), tuple(a + d)], 0.51, "tube_j", res=6)
    if e >= 3:
        for i in (14, 27, 38, 52, 66, 80):
            x, y, z = pts[i]; cyl(x, y, 0, 0.09, max(0.2, z - 0.4), "acier"); boite(x - 0.22, y - 0.22, 0, 0.44, 0.44, 0.1, "beton")
    return pts


# ─── le chantier autour ─────────────────────────────────────────────────────
def echafaudage(x0, x1, y, z1, m="echaf"):
    n = max(1, round((x1 - x0) / 1.3))
    for k in range(n + 1):
        X = x0 + (x1 - x0) * k / n
        for dy in (0, -0.75):
            tube([(X, y + dy, 0), (X, y + dy, z1 + 0.5)], 0.035, m, res=1)
    z = 1.5
    while z <= z1 + 0.01:
        boite(x0 - 0.1, y - 0.8, z, x1 - x0 + 0.2, 0.75, 0.06, "planche")
        for dz in (0.35, 0.7):
            tube([(x0, y - 0.78, z + dz), (x1, y - 0.78, z + dz)], 0.025, m, res=1)
        z += 1.5
    for k in range(n):
        X = x0 + (x1 - x0) * k / n; X2 = x0 + (x1 - x0) * (k + 1) / n
        tube([(X, y - 0.76, 0.1 if k % 2 else 1.5), (X2, y - 0.76, 1.5 if k % 2 else 0.1)], 0.022, m, res=1)


def tas(x, y, r, h, m, g=0):
    rnd = random.Random(g); bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=22, v_segments=12, radius=1)
    for v in list(bm.verts):
        k = 1 + 0.16 * math.sin(v.co.x * 7 + g) * math.cos(v.co.y * 6 + g) + rnd.uniform(-0.05, 0.05)
        v.co = Vector((x + v.co.x * r * k, y + v.co.y * r * 0.62 * k, max(0, v.co.z) ** 0.8 * h * k if v.co.z > 0 else 0))
    objet("tas", bm, m, lisse=True)


def terrassement():
    """Étape 1 : le terrain ouvert, la fouille, les cordeaux, les tas. La terre est un PLAN creusé, pas un aplat peint."""
    fosse = (1.4, 0.9, 23.2, 3.9, 1.5)
    x0, y0, w, d, pr = fosse; bm = bmesh.new(); rnd = random.Random(4)
    ext = []
    for k in range(64):          # le bord du décapage : irrégulier
        a = 2 * math.pi * k / 64; s = lambda v: math.copysign(abs(v) ** 0.42, v)
        ext.append(bm.verts.new((13 + (13.9 + rnd.uniform(-0.3, 0.3)) * s(math.cos(a)), 2.7 + (3.5 + rnd.uniform(-0.2, 0.2)) * s(math.sin(a)), 0.012)))
    bord = []
    for k in range(64):
        a = 2 * math.pi * k / 64; s = lambda v: math.copysign(abs(v) ** 0.25, v)
        bord.append(bm.verts.new((x0 + w / 2 + (w / 2 + rnd.uniform(-0.12, 0.12)) * s(math.cos(a)), y0 + d / 2 + (d / 2 + rnd.uniform(-0.1, 0.1)) * s(math.sin(a)), 0.02)))
    fond = [bm.verts.new((v.co.x + (x0 + w / 2 - v.co.x) * 0.045, v.co.y + (y0 + d / 2 - v.co.y) * 0.16, -pr)) for v in bord]
    n = 64
    for i in range(n):
        j = (i + 1) % n; bm.faces.new((ext[i], ext[j], bord[j], bord[i])); bm.faces.new((bord[i], bord[j], fond[j], fond[i]))
    bm.faces.new(fond); bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    for f in bm.faces:
        if f.normal.z < 0:
            f.normal_flip()
    objet("terre", bm, "terre")
    boite(6.5, 2.0, -pr + 0.0, 5.6, 1.7, 0.05, "terre_f"); prisme([(18.2 + (3.4 + 0.35 * math.sin(3 * a) + 0.2 * math.cos(5 * a)) * math.cos(a), 2.75 + (1.05 + 0.16 * math.sin(4 * a)) * math.sin(a)) for a in [2 * math.pi * k / 40 for k in range(40)]], -pr, 0.04, "flaque")       # un fond d'eau de pluie : la première « piscine »
    for i, (x, y, r, h) in enumerate(((2.0, -0.55, 1.5, 1.1), (5.2, -0.75, 1.1, 0.75), (23.6, -0.6, 1.6, 1.25), (26.0, 1.6, 1.1, 0.9), (0.2, 5.4, 1.3, 1.0))):
        tas(x, y, r, h, "terre" if i % 2 else "terre_f", i)
    for x, y in ((0.1, 0.1), (9, 0.1), (13.4, 0.1), (25.9, 0.1), (25.9, 5.3), (0.1, 5.3)):
        tube([(x, y, 0), (x, y, 0.95)], 0.055, "bois", res=1); boite(x - 0.09, y - 0.09, 0.8, 0.18, 0.18, 0.16, "rouge")
    P = [(0.1, 0.1, 0.72), (25.9, 0.1, 0.72), (25.9, 5.3, 0.72), (0.1, 5.3, 0.72)]
    tube(P, 0.016, "blanc", res=1, ferme=True)
    boite(10.2, 0.2, 0.0, 2.6, 0.9, 0.08, "planche"); tube([(11.2, 1.0, 0.05), (11.2, 1.9, -1.45)], 0.04, "bois", res=1); tube([(11.7, 1.0, 0.05), (11.7, 1.9, -1.45)], 0.04, "bois", res=1)
    for k in range(6):
        t = k / 6; tube([(11.2, 1.05 + 0.9 * t, -1.45 * t), (11.7, 1.05 + 0.9 * t, -1.45 * t)], 0.03, "bois", res=1)


def materiel(e):
    """Ce qui traîne sur un vrai chantier, différent à chaque étape."""
    if e in (2, 3):
        for r in range(3):
            for k in range(5 - r):
                boite(1.0 + k * 0.5 + r * 0.25, -1.25, 0.26 * r, 0.46, 0.4, 0.24, "parpaing")
        for k in range(7):
            tube([(4.4, -1.35 + k * 0.07, 0.08 + 0.05 * (k % 2)), (8.0, -1.35 + k * 0.07, 0.08 + 0.05 * (k % 2))], 0.035, "fer", res=1)
        tas(15.4, -1.0, 0.85, 0.6, "gravier", 7); boite(17.2, -1.4, 0, 1.3, 0.8, 0.35, "planche"); boite(17.3, -1.35, 0.35, 1.1, 0.7, 0.3, "creme2"); boite(20.6, -1.35, 0, 1.6, 0.8, 0.55, "bache")
    if e == 3:
        echafaudage(TOUR0 - 0.1, TOUR1 + 0.1, -0.75, 9.0); echafaudage(19.7, 25.8, -0.35, 3.0)
    if e == 4:
        echafaudage(TOUR0 - 0.1, 9.9, -0.75, 9.0); echafaudage(TOUR1 - 0.9, TOUR1 + 0.3, -0.75, 9.0); echafaudage(21.6, 25.8, -0.35, 3.0)
        boite(15.0, -1.35, 0, 0.12, 1.0, 1.35, "bois"); boite(15.12, -1.35, 0, 0.05, 1.0, 1.3, "vitre_toit"); boite(16.6, -1.35, 0, 0.12, 1.0, 1.35, "bois"); boite(16.72, -1.35, 0, 0.05, 1.0, 1.3, "vitre_toit")
        for k, c in enumerate(("creme2", "bandeau", "rouge", "creme2")):
            cyl(4.0 + k * 0.5, -1.0, 0, 0.17, 0.3, "acier", n=16); cyl(4.0 + k * 0.5, -1.0, 0.3, 0.15, 0.01, c, n=16)
        # les trois lettres qui attendent, appuyées contre le socle
        lettres("INE", 7.4, -0.75, 0.02, 1.02, "lettre", prof=0.16)
    if e == 5:
        cx = (TOUR0 + TOUR1) / 2
        # le ruban rouge et son nœud, d'une colonne à l'autre
        tube([(cx - 1.75, -1.62, 1.12), (cx, -1.66, 1.02), (cx + 1.75, -1.62, 1.12)], 0.055, "ruban", res=2)
        for s in (-1, 1):
            tube(lisse([(cx, -1.68, 1.05), (cx + s * 0.34, -1.7, 1.30), (cx + s * 0.40, -1.7, 1.02), (cx, -1.68, 1.05)], 5), 0.05, "ruban", res=2); tube([(cx, -1.7, 1.05), (cx + s * 0.2, -1.72, 0.55)], 0.045, "ruban", res=1)
        tube([(16.2, -0.85, 0), (16.2, -0.12, 3.3)], 0.04, "bois", res=1); tube([(16.75, -0.85, 0), (16.75, -0.12, 3.3)], 0.04, "bois", res=1)
        for k in range(1, 9):
            t = k / 9; tube([(16.2, -0.85 + 0.73 * t, 3.3 * t), (16.75, -0.85 + 0.73 * t, 3.3 * t)], 0.028, "bois", res=1)
        for k, c in enumerate(("bandeau", "creme2")):
            cyl(17.3 + k * 0.45, -0.7, 0, 0.16, 0.28, "acier", n=16); cyl(17.3 + k * 0.45, -0.7, 0.28, 0.14, 0.01, c, n=16)


# ─── les abords du chantier : des sprites à part, chacun son cadre (x0, x1, v0, v1) ─────────────────────────────
ABORDS = {"pal-plein": (-0.1, 2.1, -0.15, 2.15), "pal-hublot": (-0.1, 2.1, -0.15, 2.15), "pal-cote": (-0.25, 0.4, -0.15, 4.1), "pal-portail": (-0.2, 4.2, -0.15, 2.35), "panneau": (-0.4, 6.4, -0.3, 4.9), "cabane": (-0.3, 4.0, -0.4, 4.1), "tobotour": (18.2, 28.6, 6.0, 19.6)}


# LE DÉPART DU GRAND TOBOGGAN, SUR LE TOIT (2026-12-30, Guillaume : « avoir un potentiel début sur le toit » ; puis une capsule de verre qui y mène). Un calque posé sur l'étape 6, dans son repère :
# la tour de laiton où monte la capsule, la cabine vitrée et son dôme, et le tube qui en sort, passe au-dessus de la rue, revient sur la verrière et se raccorde au tube du mur est (`TOBOGGAN`).
TOBOTOUR = (23.6, 2.9, 12.3)
DEPART = [(23.6, 1.9, 13.05), (23.3, 0.6, 12.9), (22.3, -0.7, 12.3), (20.7, -1.0, 11.6), (19.5, 0.1, 10.9), (19.9, 1.7, 10.3), (21.6, 2.3, 9.6), (23.6, 1.8, 8.8), (25.2, 1.7, 8.0), (26.4, 1.95, 7.35), (27.2, 1.9, 7.0), (27.9, 1.5, 6.6)]


def tobotour():
    x, y, z = TOBOTOUR; tn = lambda a: (math.cos(math.radians(a)), math.sin(math.radians(a)))
    an = lambda r, h, e, m: tube([(x + r * tn(12 * k)[0], y + r * tn(12 * k)[1], h) for k in range(31)], e, m, res=4)
    for a in (45, 135, 225, 315):
        c, s = tn(a); cyl(x + 0.62 * c, y + 0.62 * s, 7.3, 0.075, z - 7.4, "or", n=10); cyl(x + 0.62 * c, y + 0.62 * s, 7.25, 0.16, 0.12, "tube_j", n=10)
    for h in (8.4, 9.6, 10.8):
        an(0.66, h, 0.05, "or")
    cyl(x, y, z - 0.55, 0.62, 0.42, "blanc", r2=1.2, n=30); cyl(x, y, z - 0.13, 1.28, 0.16, "pal_t", n=32); an(1.27, z + 0.05, 0.05, "or")
    cyl(x, y, z + 0.03, 1.12, 0.34, "blanc", n=32); cyl(x, y, z + 0.37, 1.10, 0.95, "cabine_v", n=32); an(1.13, z + 0.38, 0.045, "or"); an(1.13, z + 1.33, 0.06, "or")
    for a in range(15, 375, 30):
        c, s = tn(a); tube([(x + 1.12 * c, y + 1.12 * s, z + 0.36), (x + 1.12 * c, y + 1.12 * s, z + 1.33)], 0.035, "or", res=2)
    cyl(x, y, z + 1.36, 1.30, 0.30, "pal_t", r2=1.02, n=32); cyl(x, y, z + 1.66, 1.02, 0.28, "pal_t", r2=0.52, n=32); cyl(x, y, z + 1.94, 0.52, 0.12, "pal_t", r2=0.12, n=32)
    for a in range(15, 375, 30):
        c, s = tn(a); tube([(x + 1.31 * c, y + 1.31 * s, z + 1.38), (x + 1.03 * c, y + 1.03 * s, z + 1.67), (x + 0.53 * c, y + 0.53 * s, z + 1.95), (x, y, z + 2.08)], 0.026, "or", res=2)
    boule(x, y, z + 2.16, 0.13, 0.13, 0.13, "or"); cyl(x, y, z + 2.2, 0.03, 1.05, "acier", n=8); boite(x + 0.02, y - 0.01, z + 2.78, 0.78, 0.03, 0.42, "tube_j")
    P1 = lisse(DEPART, 9); tube(P1, 0.46, "tube", res=6)
    for k in range(0, len(P1) - 6, 5):
        a, b = Vector(P1[k]), Vector(P1[k + 1]); d = (b - a).normalized() * 0.045; tube([tuple(a - d), tuple(a + d)], 0.51, "tube_j", res=6)
    for k in (46, 60):                                    # deux chandelles, de la verrière au tube
        q = P1[k]; cyl(q[0], q[1], 7.3, 0.06, q[2] - 7.7, "acier", n=8)


def abord(nom):
    mat("trou", "#000000"); tn = MATS["trou"].node_tree; h = tn.nodes.new('ShaderNodeHoldout'); tn.links.new(h.outputs[0], next(n for n in tn.nodes if n.type == 'OUTPUT_MATERIAL').inputs['Surface'])
    mat("pal", "#e9ddc2", 0.85, sale=0.5, motif=None); mat("pal_t", "#2f9190", 0.75, sale=0.5); mat("grille", "#9aa6ab", 0.5, metal=0.4); mat("affiche", "#f6ecd4", 0.8); mat("tole", "#3f7f9e", 0.6, sale=0.5); mat("fenetre", "#2b4653", 0.3, nuit=("#ffcf7a", 1.2)); mat("lampe", "#fff1c4", 0.4, nuit=("#ffe9b0", 3.0)); mat("cabine_v", "#a9d8dc", 0.15, nuit=("#ffcf7a", 1.5))
    if nom == "tobotour":
        tobotour(); return
    if nom in ("pal-plein", "pal-hublot"):
        for k in range(8):       # huit planches debout, un jour entre deux
            boite(0.25 * k + 0.006, 0, 0.06 + 0.012 * (k % 3), 0.238, 0.06, 1.72, "pal")
        boite(0, -0.02, 0.06, 2, 0.04, 0.42, "pal_t"); boite(0, -0.035, 0.48, 2, 0.05, 0.05, "or"); boite(0, -0.03, 1.72, 2, 0.12, 0.09, "pal_t")
        # la vague court d'un panneau à l'autre : sa période est la largeur du panneau
        tube([(2 * u / 24, -0.045, 0.66 + 0.11 * math.sin(2 * math.pi * u / 12)) for u in range(25)], 0.045, "pal_t", res=2)
        if nom == "pal-hublot":
            cyl(1.0, -0.075, 1.14, 0.42, 0.10, "or", axe='y', n=40); cyl(1.0, -0.085, 1.14, 0.33, 0.02, "trou", axe='y', n=40)
            for k in range(8):
                a = math.pi * k / 4 + 0.39; boule(1.0 + 0.375 * math.cos(a), -0.08, 1.14 + 0.375 * math.sin(a), 0.03, 0.02, 0.03, "noir")
    elif nom == "pal-cote":
        boite(0, 0, 0.06, 0.07, 2.0, 1.72, "pal"); boite(-0.03, 0, 1.72, 0.13, 2.0, 0.09, "pal_t"); boite(-0.02, -0.02, 0.06, 0.11, 0.05, 0.42, "pal_t"); boite(-0.02, -0.03, 0.48, 0.11, 0.05, 0.05, "or")
    elif nom == "pal-portail":
        for X in (0, 2.0):
            for a, b in (((X + 0.06, 0.1), (X + 1.94, 0.1)), ((X + 0.06, 1.9), (X + 1.94, 1.9)), ((X + 0.06, 0.1), (X + 0.06, 1.9)), ((X + 1.94, 0.1), (X + 1.94, 1.9)), ((X + 0.06, 0.1), (X + 1.94, 1.9))):
                tube([(a[0], 0, a[1]), (b[0], 0, b[1])], 0.045, "grille", res=2)
            for k in range(1, 12):
                tube([(X + 0.06 + 1.88 * k / 12, 0.01, 0.1), (X + 0.06 + 1.88 * k / 12, 0.01, 1.9)], 0.010, "grille", res=0)
            for k in range(1, 11):
                tube([(X + 0.06, 0.01, 0.1 + 1.8 * k / 11), (X + 1.94, 0.01, 0.1 + 1.8 * k / 11)], 0.010, "grille", res=0)
        for X in (0, 4.0):
            boite(X - 0.09, -0.06, 0, 0.18, 0.18, 2.1, "pal_t"); boule(X, 0.03, 2.16, 0.11, 0.11, 0.11, "or")
        for X in (0.55, 2.55):       # le panneau jaune : un bonhomme au casque
            boite(X, -0.07, 0.75, 0.9, 0.04, 0.72, "jaune"); cyl(X + 0.45, -0.1, 1.24, 0.12, 0.03, "noir", axe='y', n=20); boite(X + 0.30, -0.1, 0.86, 0.30, 0.03, 0.26, "noir"); boite(X + 0.27, -0.105, 1.24, 0.36, 0.03, 0.05, "blanc")
    elif nom == "panneau":
        for X in (0.7, 5.3):
            boite(X - 0.1, 0.02, 0, 0.2, 0.16, 4.3, "bois"); boite(X - 0.28, -0.1, 0, 0.56, 0.4, 0.14, "beton")
        boite(0, -0.04, 0.95, 6.0, 0.08, 3.35, "cadre"); boite(0.08, -0.07, 1.03, 5.84, 0.05, 3.19, "or"); boite(0.16, -0.09, 1.11, 5.68, 0.04, 3.03, "affiche")
        for X in (1.2, 3.0, 4.8):     # les réflecteurs
            tube(lisse([(X, 0.0, 4.3), (X, -0.2, 4.55), (X, -0.42, 4.5)], 5), 0.03, "cadre"); cyl(X, -0.47, 4.34, 0.17, 0.14, "cadre", r2=0.08); boule(X, -0.47, 4.33, 0.10, 0.10, 0.05, "lampe")
    elif nom == "cabane":
        boite(0, 0, 0.18, 3.6, 1.1, 1.95, "tole"); boite(-0.05, -0.05, 2.10, 3.7, 1.2, 0.10, "toit")
        for k in range(14):
            boite(0.12 + k * 0.255, -0.02, 0.24, 0.05, 0.03, 1.84, "tole")
        boite(0.35, -0.05, 0.2, 0.78, 0.06, 1.72, "blanc"); boite(0.47, -0.07, 1.05, 0.54, 0.05, 0.62, "fenetre"); boule(1.02, -0.1, 0.9, 0.04, 0.03, 0.04, "noir")
        boite(1.6, -0.06, 0.85, 1.6, 0.06, 0.85, "blanc"); boite(1.67, -0.08, 0.92, 0.70, 0.05, 0.71, "fenetre"); boite(2.43, -0.08, 0.92, 0.70, 0.05, 0.71, "fenetre")
        for X in (0.2, 3.2):
            boite(X, 0.1, 0, 0.25, 1.2, 0.18, "beton")
        boite(0.3, -0.32, 0, 0.9, 0.3, 0.14, "planche"); cyl(3.0, 0.7, 2.2, 0.10, 0.55, "acier"); cyl(3.0, 0.7, 2.75, 0.16, 0.05, "acier", r2=0.02)


# ─── une étape ──────────────────────────────────────────────────────────────
def construire(e):
    random.seed(1930)
    if e == 1:
        terrassement(); return
    if e < 5:       # le sol du chantier reste nu autour des murs jusqu'aux finitions
        tas(-0.2, 5.0, 1.1, 0.8, "terre_f", 3); tas(26.9, 4.6, 1.3, 0.9, "terre", 5)
    serre(e); aile(e); halle(e); tour(e); toboggan(e); materiel(e)


def ancres(cad):
    """Où tombent, en px de l'image à PPC, les points que le jeu anime."""
    def px(p):
        return [round((p[0] - cad["x0"]) * PPC, 1), round((cad["v1"] - p[1] - p[2]) * PPC, 1)]
    cx = (TOUR0 + TOUR1) / 2
    return {"ppc": PPC, "w": cad["w"], "h": cad["h"], "pied": px((0, 0, 0)), "horloge": px((cx, -0.71, 7.85 + DT)), "rHorloge": 0.62 * PPC, "porte": px((cx, -0.6, 0.27)), "cheminee": px((7.35 + 0.51, 3.5, H_AILE + 4.1)),
            "toboggan": [px(p) for p in lisse(TOBOGGAN, 9)], "lettres": px((cx, -1.21, 4.0)), "mat": px((cx, 0.5, 11.8 + DT))}


def exr(sc, nom):
    f = sc.render.image_settings
    if hasattr(f, 'media_type'):
        f.media_type = 'MULTI_LAYER_IMAGE'
    f.file_format = 'OPEN_EXR_MULTILAYER'; f.color_depth = '16'
    sc.render.filepath = os.path.join(OUT, nom + ".exr"); bpy.ops.render.render(write_still=True)


def lustres(sc, force, teinte):
    for x in (15.2, 18.0, 20.8, 23.6):
        ld = bpy.data.lights.new("lustre", 'POINT'); ld.energy = force; ld.color = teinte; ld.shadow_soft_size = 0.8; o = bpy.data.objects.new("lustre", ld); o.location = (x, 2.6, 4.4); sc.collection.objects.link(o)


def nocturne(sc):
    for m in MATS.values():
        if m.get("nuit"):
            p = next(n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED'); c = m["nuit"]
            p.inputs['Emission Color'].default_value = (c[0], c[1], c[2], 1); p.inputs['Emission Strength'].default_value = c[3]
    for o in bpy.data.objects:
        if o.type == 'LIGHT':
            o.hide_render = True
    next(n for n in sc.world.node_tree.nodes if n.type == 'BACKGROUND').inputs[1].default_value = 0.0


def main():
    if ARGS[1:2] == ["abords"]:
        meta = {}
        for nom, b in ABORDS.items():
            if len(ARGS) > 4 and nom not in ARGS[4].split(","):
                continue
            sc, cam = scene(); MATS.clear(); ID.clear()
            for m in list(bpy.data.materials):
                bpy.data.materials.remove(m)
            palette(); abord(nom); cad = cadre(sc, cam, b); meta[nom] = {"w": cad["w"], "h": cad["h"], "ax": round(-b[0] * PPC, 1), "ay": round(b[3] * PPC, 1)}
            json.dump({"mats": ID}, open(os.path.join(OUT, "ancres-" + nom + ".json"), "w")); exr(sc, nom)
            if nom in ("panneau", "cabane", "tobotour"):
                nocturne(sc)
                if nom == "tobotour":       # la cabine est une lanterne : elle éclaire le tube d'en haut
                    for q, e in (((23.6, 0.7, 14.6), 60), ((20.6, -2.2, 13.4), 34)):
                        ld = bpy.data.lights.new("lanterne", 'POINT'); ld.energy = e; ld.color = (1.0, 0.80, 0.48); ld.shadow_soft_size = 0.4; o = bpy.data.objects.new("lanterne", ld); o.location = q; sc.collection.objects.link(o)
                if nom == "panneau":        # les trois réflecteurs éclairent l'affiche
                    for X in (1.2, 3.0, 4.8):
                        ld = bpy.data.lights.new("refl", 'SPOT'); ld.energy = 190; ld.color = (1.0, 0.86, 0.62); ld.spot_size = 1.9; ld.spot_blend = 1.0; ld.shadow_soft_size = 0.3
                        o = bpy.data.objects.new("refl", ld); o.location = (X, -1.1, 4.9); o.rotation_euler = (0.5, 0, 0); sc.collection.objects.link(o)
                exr(sc, "nuit-" + nom)
        json.dump(meta, open(os.path.join(OUT, "abords.json"), "w")); return
    for e in ETAPES:
        sc, cam = scene(); MATS.clear(); ID.clear()
        for m in list(bpy.data.materials):
            bpy.data.materials.remove(m)
        palette(); construire(e); cad = cadre(sc, cam)
        # ⚠️ un fichier PAR ÉTAPE : les numéros de matière se donnent dans l'ordre où le modèle les demande, donc diffèrent d'une étape à l'autre
        json.dump({**ancres(cad), "mats": ID}, open(os.path.join(OUT, f"ancres-{e}.json"), "w"))
        if "ancres" in ARGS:
            continue
        if e >= 4:
            lustres(sc, 60, (1.0, 0.97, 0.90))
        exr(sc, f"etape-{e}")
        if e >= 5:      # la nuit : aucune lumière que celles du bâtiment
            nocturne(sc)
            for m in MATS.values():     # les vitres ne luisent pas d'elles-mêmes la nuit
                if m.get("verre"):
                    for n in m.node_tree.nodes:
                        if n.type == 'EMISSION':
                            n.inputs[1].default_value = 0.10
            lustres(sc, 5, (1.0, 0.72, 0.38))
            ld = bpy.data.lights.new("bassin", 'AREA'); ld.shape = 'RECTANGLE'; ld.size = 10.0; ld.size_y = 2.6; ld.energy = 210; ld.color = (0.10, 0.85, 1.0); o = bpy.data.objects.new("bassin", ld); o.location = (19.7, 2.85, 0.4); o.rotation_euler = (math.pi, 0, 0); sc.collection.objects.link(o)
            ld = bpy.data.lights.new("bassinT", 'AREA'); ld.shape = 'RECTANGLE'; ld.size = 3.4; ld.size_y = 1.4; ld.energy = 26; ld.color = (0.10, 0.85, 1.0); o = bpy.data.objects.new("bassinT", ld); o.location = (3.95, 3.15, H_AILE + 0.42); o.rotation_euler = (math.pi, 0, 0); sc.collection.objects.link(o)
            for x in (16.4, 19.6, 22.8):      # la serre, éclairée du dedans : verte et dorée
                ld = bpy.data.lights.new("serre", 'POINT'); ld.energy = 120; ld.color = (0.85, 1.0, 0.45); ld.shadow_soft_size = 0.4; o = bpy.data.objects.new("serre", ld); o.location = (x, D + 3.4, 4.6); sc.collection.objects.link(o)
            for x in (15.4, 18.6, 21.8, 24.6, 14.5, 17.6, 20.7, 23.4):      # un projecteur au pied de chaque palmier
                ld = bpy.data.lights.new("pied", 'POINT'); ld.energy = 30; ld.color = (1.0, 0.62, 0.26); ld.shadow_soft_size = 0.2; o = bpy.data.objects.new("pied", ld); o.location = (x + 0.3, 4.3 if x in (15.4, 18.6, 21.8, 24.6) else 0.7, 0.6); sc.collection.objects.link(o)
            sc.render.filepath = os.path.join(OUT, f"nuit-{e}.exr"); bpy.ops.render.render(write_still=True)
        print("ÉTAPE", e, "OK")


if __name__ == "__main__":      # `bains.py` reprend la scène, les matières et les volumes
    main()
