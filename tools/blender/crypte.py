"""crypte.py — LA CRYPTE (2026-12-28, deuxième état). docs/chantiers/crypte.md dit pourquoi.
  python3 tools/blender/crypte_reliefs.py <dossier>   puis   Blender -b -P tools/blender/crypte.py -- <dossier> <jour|nuit> <largeur> <échantillons> [vue]
D'après les photos de Saint-Seurin (Bordeaux, Wikimedia Commons) : joints de chaux CLAIRS et mangés, lambeaux d'enduit à faux joints rouges, tombeaux taillés en chevrons, taches noires, flaques de lumière dans le sombre ;
Jouarre : des fûts et des chapiteaux tous différents ; Saint-Bénigne de Dijon : la rotonde autour de l'eau.
Guillaume, 2026-12-28 : « encore un peu plus vaste », « plus de détail pour la pierre et les aspérités », « poussiéreux », « les colonnes, les dalles, les pierres doivent être plus irrégulières et détaillées ».
2026-12-28, pour le jeu (`node tools/crypte-plan.mjs <dossier>` d'abord), la [vue] peut être : `yeux[:0+3+7]`, le tour complet depuis chaque point de `YEUX_M` (crypte.js) → pano-y<i>-<heure>.png ; de nuit, chaque tour est éclairé par UNE lampe posée à l'œil, sans distance ni ombre :
c'est la pierre seule, le jeu y met son faisceau et ses ombres. `maille` : la même salle en gros, au même endroit (→ maille.npz, meilleurs.npz). `gens` : la lumière que reçoit quelqu'un (→ sondes.npz). `dessus` : la vue du jeu, sans ses voûtes (→ dessus.png, dessus.exr).
Repère : x vers le fond, y vers la gauche, z en haut, en mètres. Chaque pierre est un bloc à part, déformé, écorné, avec SON grain (attribut `loc`) et sa teinte ; les coups d'outil, les trous, les fissures, le sel et la poussière sont dans la matière."""
import bpy, sys, math, random
import numpy as np
from mathutils import Vector
A = sys.argv[sys.argv.index("--") + 1:]; D, HEURE, LARG, ECH = A[0], A[1], int(A[2]), int(A[3]); VUE = A[4] if len(A) > 4 else "salle"; NUIT = HEURE == "nuit"; QUELS = None
if ":" in VUE: VUE, QUELS = VUE.split(":"); QUELS = [int(q) for q in QUELS.split("+")]
YX, LEG, DESSUS = VUE == "yeux", VUE == "maille", VUE == "dessus"; JEU = VUE in ("yeux", "maille", "gens", "dessus"); PL = __import__("json").load(open(f"{D}/crypte.json")) if JEU else None
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; rng = np.random.default_rng(11); R = random.Random(5)
VUES = dict(salle=((.55, -.95, 1.78), (9., .75, .72), 17.5), travers=((1.2, -6.3, 1.7), (13., 3.2, .6), 19), tombeau=((18.75, -4.15, 1.20), (17.35, -6.7, .10), 23), chapiteau=((1.85, -.5, 1.55), (3.0, -1.5, 1.80), 30), fosse=((4.45, -1.95, 1.75), (6.85, .3, -1.15), 22), source=((13.75, -9.15, .42), (13.35, -13.6, -.55), 17), sol=((2.2, .4, .9), (4.4, -1.6, .1), 26), pano=((10.5, 0., 1.6), (11.5, 0., 1.6), 20))
OEIL = np.array(PL["YEUX_M"] if JEU else [VUES[VUE][0]])
VUES.update({k: VUES["pano"] for k in ("yeux", "maille", "gens", "dessus")})
# ── le bruit, en tableaux : un treillis de valeurs, adouci
def hach(a, b, c, g): n = (a * 374761393 + b * 668265263 + c * 2147483647 + g * 1274126177) & 0xffffffff; n = ((n ^ (n >> 13)) * 1274126177) & 0xffffffff; return ((n ^ (n >> 16)) & 0xffffff) / 0xffffff
def bruit(p, f, g=0):
    q = p * f + 57.3 * (g + 1); i = np.floor(q).astype(np.int64); u = q - i; u = u * u * (3 - 2 * u); x, y, z = i.T; s = 0
    for a in (0, 1):
        for b in (0, 1):
            for c in (0, 1): s = s + hach(x + a, y + b, z + c, g) * (u[:, 0] if a else 1 - u[:, 0]) * (u[:, 1] if b else 1 - u[:, 1]) * (u[:, 2] if c else 1 - u[:, 2])
    return s * 2 - 1
fb = lambda p, f, g=0: bruit(p, f, g) * .55 + bruit(p, f * 2.1, g + 1) * .3 + bruit(p, f * 4.3, g + 2) * .15
pas = lambda v, a, b: (lambda t: t * t * (3 - 2 * t))(np.clip((v - a) / (b - a), 0, 1))
def cellules(u, v, lu, lv, g=0):      # des moellons : (écart au joint, tirage de la pierre)
    a, b = u / lu, v / lv; ia, ib = np.floor(a).astype(np.int64), np.floor(b).astype(np.int64); d1 = np.full(len(u), 9.); d2 = d1.copy(); t = np.zeros(len(u))
    for da in (-1, 0, 1):
        for db in (-1, 0, 1):
            i, j = ia + da, ib + db; z = 0 * i; d = np.hypot(i + .15 + .7 * hach(i, j, z, g) - a, j + .15 + .7 * hach(i, j, z, g + 1) - b); m = d < d1; d2 = np.where(m, d1, np.minimum(d2, d)); t = np.where(m, hach(i, j, z, g + 2), t); d1 = np.where(m, d, d1)
    return d2 - d1, t
def maille(nom, V, F, mat, doux=True, coul=None, uv=None, loc=None, end=None):
    if LEG and nom in ("feuilles", "grains", "soie"): return None
    V = np.asarray(V, np.float32); F = np.asarray(F, np.int32); m = bpy.data.meshes.new(nom); m.vertices.add(len(V)); m.vertices.foreach_set("co", V.ravel()); k = F.shape[1]; m.loops.add(F.size); m.loops.foreach_set("vertex_index", F.ravel()); m.polygons.add(len(F)); m.polygons.foreach_set("loop_start", np.arange(0, F.size, k)); m.polygons.foreach_set("loop_total", np.full(len(F), k)); m.update(calc_edges=True)
    if doux: m.polygons.foreach_set("use_smooth", np.ones(len(F), bool))
    for n, v in (("teinte", coul if coul is not None else np.full(len(V), .5)), ("enduit", end if end is not None else np.zeros(len(V)))): a = m.attributes.new(n, 'FLOAT', 'POINT'); a.data.foreach_set("value", np.asarray(v, np.float32))
    a = m.attributes.new("loc", 'FLOAT_VECTOR', 'POINT'); a.data.foreach_set("vector", np.asarray(V if loc is None else loc, np.float32).ravel())
    if uv is not None: l = m.uv_layers.new(name="uv"); l.data.foreach_set("uv", np.asarray(uv, np.float32)[F.ravel()].ravel())
    o = bpy.data.objects.new(nom, m); sc.collection.objects.link(o); m.materials.append(mat); return o
def grille(nu, nv): i, j = np.meshgrid(np.arange(nu), np.arange(nv), indexing="ij"); k = (i * (nv + 1) + j).ravel(); return np.stack([k, k + nv + 1, k + nv + 2, k + 1], 1)
# ── LES MATIÈRES. `tons` : cinq teintes, une par pierre ; `outil` : les coups de ciseau ; `trou` : le calcaire à coquilles ; `fend` : les fissures ; `sel`, `noir` : le salpêtre à hauteur de genou, les taches ; `pou` : la poussière sur tout ce qui regarde le ciel
POUSS = (.50, .445, .365)
def mat(nom, tons, rug=.9, grain=1., outil=.6, trou=.7, fend=.6, sel=.6, noir=.7, pou=1., humide=.5, chevron=False, image=None, metal=0., veine=None):
    m = bpy.data.materials.new(nom); m.use_nodes = True; N = m.node_tree.nodes; L = m.node_tree.links; b = N["Principled BSDF"]; g = N.new("ShaderNodeNewGeometry")
    def at(n): t = N.new("ShaderNodeAttribute"); t.attribute_name = n; return t
    loc, tei, end = at("loc").outputs["Vector"], at("teinte").outputs["Fac"], at("enduit").outputs["Fac"]; pos = g.outputs["Position"]
    def met(s, v): (L.new(v, s) if hasattr(v, "links") else setattr(s, "default_value", v))
    def no(e, d=5, r=.6, v=None, dis=0.): t = N.new("ShaderNodeTexNoise"); t.inputs["Scale"].default_value = e; t.inputs["Detail"].default_value = d; t.inputs["Roughness"].default_value = r; t.inputs["Distortion"].default_value = dis; L.new(v or pos, t.inputs["Vector"]); return t.outputs["Fac"]
    def ra(v, a, z, x=0., y=1.): t = N.new("ShaderNodeMapRange"); t.interpolation_type = 'SMOOTHSTEP'; [setattr(t.inputs[i], "default_value", q) for i, q in ((1, a), (2, z), (3, x), (4, y))]; L.new(v, t.inputs[0]); return t.outputs[0]
    def ma(op, x, y=0., z=0.): t = N.new("ShaderNodeMath"); t.operation = op; [met(t.inputs[i], q) for i, q in enumerate((x, y, z))]; return t.outputs[0]
    def me(f, a, z, mode='MIX'): t = N.new("ShaderNodeMix"); t.data_type = 'RGBA'; t.blend_type = mode; met(t.inputs[0], f); [(L.new(q, t.inputs[i]) if not isinstance(q, tuple) else setattr(t.inputs[i], "default_value", (*q, 1))) for i, q in ((6, a), (7, z))]; return t.outputs[2]
    def sep(v): t = N.new("ShaderNodeSeparateXYZ"); L.new(v, t.inputs[0]); return t.outputs
    X = lambda *q: __import__("functools").reduce(lambda a, z: ma('MULTIPLY', a, z), q)
    # la couleur : la teinte de la pierre, ses nuages, ses veines
    r = N.new("ShaderNodeValToRGB"); e = r.color_ramp.elements; [e.new(.5) for _ in range(len(tons) - 2)]
    for i, c in enumerate(tons): e[i].position = i / (len(tons) - 1); e[i].color = (*c, 1)
    L.new(ma('ADD', tei, ra(no(2.6, 4, .55, loc), .3, .7, -.16, .16)), r.inputs[0]); col = r.outputs[0]
    if image: t = N.new("ShaderNodeTexImage"); t.image = bpy.data.images.load(image); u = N.new("ShaderNodeUVMap"); u.uv_map = "uv"; L.new(u.outputs[0], t.inputs[0]); col = t.outputs[0]
    col = me(ra(no(11, 6, .7, loc), .35, .7), me(.55, col, (1.25, 1.2, 1.12), 'MULTIPLY'), me(.55, col, (.62, .57, .50), 'MULTIPLY'))
    if veine: col = me(ma('MULTIPLY', ra(ma('ABSOLUTE', ma('SUBTRACT', no(2.1, 6, .55, loc, 1.6), .5)), .0, .035, 1, 0), .75), col, veine)
    H = []                                            # les reliefs : (hauteur, profondeur en mètres)
    # les éclats : la peau de la pierre part par plaques, dessous elle est plus claire
    pl = ra(no(4.2, 7, .62, loc, .5), .535, .56); col = me(ma('MULTIPLY', pl, .42), col, me(.5, col, (.60, .52, .40))); H.append((pl, -.010 * grain))
    H.append((no(24, 7, .72, loc), .009 * grain)); H.append((no(130, 4, .7, loc), .0022 * grain))
    if outil:
        v = loc
        if chevron: s = sep(loc); c = N.new("ShaderNodeCombineXYZ"); L.new(ma('ADD', ma('PINGPONG', s[0], .17), ma('ADD', s[2], ma('MULTIPLY', s[1], .9))), c.inputs[0]); L.new(s[1], c.inputs[1]); L.new(s[2], c.inputs[2]); v = c.outputs[0]
        w = N.new("ShaderNodeTexWave"); w.inputs["Scale"].default_value = 11 if chevron else 13; w.inputs["Distortion"].default_value = 1.6 if chevron else 3.2; w.inputs["Detail"].default_value = 3; w.inputs["Detail Scale"].default_value = 1.4; L.new(v, w.inputs["Vector"])
        ou = X(w.outputs["Fac"], ra(no(1.9, 3, .5, loc), .42, .60) if not chevron else ra(no(1.3, 3, .5, loc), .30, .42), ma('SUBTRACT', 1., pl)); H.append((ou, .0045 * outil)); col = me(ma('MULTIPLY', ou, .20 * outil), col, me(.5, col, (.70, .60, .45)))
    if trou:                                          # les coquilles dissoutes : des trous, serrés par endroits
        for e, d, lo, hi in ((34, .010, .47, .60), (85, .0045, .42, .56)): t = N.new("ShaderNodeTexVoronoi"); t.inputs["Scale"].default_value = e; L.new(loc, t.inputs["Vector"]); tr = X(ra(t.outputs["Distance"], .16, .42, 1, 0), ra(no(3.1, 4, .6, loc), lo, hi)); H.append((tr, -d * trou)); col = me(ma('MULTIPLY', tr, .72 * trou), col, (.075, .055, .038))
    if fend:                                          # les fissures : fines, rares, tordues
        t = N.new("ShaderNodeTexVoronoi"); t.feature = 'DISTANCE_TO_EDGE'; t.inputs["Scale"].default_value = 2.1; vm = N.new("ShaderNodeVectorMath"); nt = N.new("ShaderNodeTexNoise"); nt.inputs["Scale"].default_value = 5; nt.inputs["Detail"].default_value = 6; L.new(loc, nt.inputs["Vector"]); vm.operation = 'MULTIPLY_ADD'; L.new(nt.outputs["Color"], vm.inputs[0]); vm.inputs[1].default_value = (.5, .5, .5); L.new(loc, vm.inputs[2]); L.new(vm.outputs[0], t.inputs["Vector"])
        fe = X(ra(t.outputs["Distance"], .001, .009, 1, 0), ra(no(1.1, 3, .6, loc), .56, .70)); H.append((fe, -.008 * fend)); col = me(ma('MULTIPLY', fe, .55 * fend), col, (.045, .033, .024))
    # l'âge du lieu, dans le repère de la salle : la crasse des creux, les taches noires, le salpêtre, l'eau qui monte
    P = sep(pos); col = me(ra(g.outputs["Pointiness"], .44, .52, .85, 0), col, (.085, .064, .044)); col = me(ra(g.outputs["Pointiness"], .53, .62, 0, .35), col, (.62, .54, .42))
    if noir: col = me(ma('MULTIPLY', ra(no(.85, 9, .68, None, .4), .53, .68), .80 * noir), col, (.050, .043, .036)); col = me(ma('MULTIPLY', ra(no(6.5, 9, .75), .56, .72), .55 * noir), col, (.085, .068, .050))
    if sel: col = me(X(ra(P[2], .05, .5), ra(P[2], 1.5, .8), ra(no(2.3, 9, .72), .53, .66), .72 * sel), col, (.60, .585, .55))
    rg = ra(no(14), .3, .7, rug - .08, min(1, rug + .08))
    if humide: h = X(ra(P[2], .55, -.4), ra(no(1.2, 5, .6), .47, .62), humide); col = me(h, col, me(.62, col, (.030, .036, .020))); x = N.new("ShaderNodeMix"); L.new(h, x.inputs[0]); L.new(rg, x.inputs[2]); x.inputs[3].default_value = .30; rg = x.outputs[0]
    if pou:                                           # LA POUSSIÈRE : sur ce qui est tourné vers le haut, par nappes, jusque sur l'arête de chaque pierre
        po = X(ra(sep(g.outputs["Normal"])[2], .45, .92), ra(no(1.7, 6, .62), .34, .58, .25, 1.), pou); po = ma('MINIMUM', ma('MULTIPLY', po, ra(no(38, 5, .7), .30, .62, .45, 1.)), .93); col = me(po, col, me(ra(no(5, 4), .3, .7), POUSS, tuple(q * .72 for q in POUSS))); x = N.new("ShaderNodeMix"); L.new(po, x.inputs[0]); L.new(rg, x.inputs[2]); x.inputs[3].default_value = 1.; rg = x.outputs[0]
    L.new(col, b.inputs["Base Color"]); L.new(rg, b.inputs["Roughness"]); b.inputs["Metallic"].default_value = metal; b.inputs["Specular IOR Level"].default_value = .35; pr = None
    for h, d in H: bu = N.new("ShaderNodeBump"); bu.inputs["Strength"].default_value = 1.; bu.inputs["Distance"].default_value = abs(d); bu.invert = d < 0; L.new(h, bu.inputs["Height"]); (L.new(pr, bu.inputs["Normal"]) if pr else None); pr = bu.outputs[0]
    L.new(pr, b.inputs["Normal"]); m["fin"] = 1
    if nom == "mortier":                              # la chaux des joints ; là où l'enduit tient encore, il est crème, et ses faux joints sont peints en rouge
        c2 = me(end, col, me(ra(no(4, 7, .7), .4, .66), (.55, .47, .355), (.40, .33, .24))); rou = X(ra(tei, .6, .95), ra(end, .7, .98), ra(no(3.3, 6, .7), .40, .60)); c2 = me(ma('MULTIPLY', rou, .80), c2, (.30, .075, .040)); c2 = me(ma('MULTIPLY', ra(no(.85, 9, .68, None, .4), .53, .68), .70), c2, (.060, .050, .040)); L.new(c2, b.inputs["Base Color"])
    return m
CALC = [(.27, .235, .19), (.44, .36, .255), (.355, .265, .165), (.50, .43, .32), (.33, .295, .24), (.42, .31, .20)]
PIERRE = mat("pierre", CALC); GROS = mat("gros", [(.30, .255, .195), (.40, .335, .245), (.34, .275, .195)], outil=1., trou=.5); SOL = mat("sol", [(.255, .215, .165), (.34, .275, .20), (.285, .225, .155), (.37, .315, .24), (.23, .20, .165)], .82, outil=.25, trou=.5, fend=.9, sel=.2, noir=.6, humide=.9, pou=1.)
TERRE = mat("terre", [(.115, .082, .054), (.165, .122, .080), (.21, .165, .115)], .97, 2.4, 0, .4, 0, 0, .3, .55, .5); MORT = mat("mortier", [(.36, .315, .25), (.43, .38, .30), (.33, .28, .215)], 1., 1.5, 0, .5, .35, .7, .8, .9); VOUTE = MORT
MARBRE = mat("marbre", [(.46, .42, .36), (.54, .50, .43), (.40, .37, .33)], .66, .8, .25, .35, .8, .3, .6, 1., veine=(.17, .155, .15)); ROSE = mat("rose", [(.30, .165, .125), (.37, .23, .18), (.26, .15, .12)], .70, .8, .2, .35, .9, .5, .5, veine=(.50, .42, .36)); GRIS = mat("gris", [(.17, .165, .16), (.235, .225, .21), (.14, .14, .14)], .74, 1., .5, .6, .8, .8, .3, veine=(.40, .385, .36))
CUVE = mat("cuve", [(.43, .36, .265), (.50, .43, .325), (.37, .305, .22)], .86, 1., 0, .5, .8, .3, .7, 1.); BRUTE = mat("brute", [(.38, .32, .235), (.46, .39, .29), (.32, .265, .19)], .9, 1.2, 1.5, .4, .7, .3, .7, 1., chevron=True)
ROMAIN = mat("romain", [(.36, .185, .115), (.44, .27, .175), (.29, .15, .10), (.46, .36, .25)], outil=0, trou=.4, humide=.4); MOSA = mat("mosa", [(0, 0, 0), (0, 0, 0)], .62, .5, 0, 0, .7, 0, .30, .30, .2, image=f"{D}/mosaique.png"); FER = mat("fer", [(.035, .030, .026), (.075, .045, .028)], .62, .4, 0, 0, 0, 0, 0, .8, 0, metal=.7); BOIS = mat("bois", [(.14, .095, .060), (.20, .145, .095)], .85, .8, 1.2, 0, .5, 0, .4, .9, 0); CORDE = mat("corde", [(.23, .035, .028), (.29, .055, .040)], .92, .3, 0, 0, 0, 0, 0, .7, 0); LAITON = mat("laiton", [(.50, .35, .14), (.58, .42, .18)], .38, .2, 0, 0, 0, 0, .3, .8, 0, metal=1.)
# ── LES BLOCS : un cube déformé, usé, écorné, au grain à lui ; fin près de l'œil, simple au loin
def cube(n):
    t = np.linspace(-1, 1, n + 1); a, b = np.meshgrid(t, t, indexing="ij"); a, b = a.ravel(), b.ravel(); o1 = np.ones_like(a); FA = [(o1, a, b), (-o1, b, a), (b, o1, a), (a, -o1, b), (a, b, o1), (b, a, -o1)]
    return np.concatenate([np.stack(f, 1) for f in FA]), np.concatenate([grille(n, n) + k * (n + 1) ** 2 for k in range(6)])
CUBES = {n: cube(n) for n in (1, 3, 4, 5, 8, 13, 20)}
def rota(rot): cx, cy, cz = np.cos(rot); sx, sy, sz = np.sin(rot); return np.array([[cz, -sz, 0], [sz, cz, 0], [0, 0, 1]]) @ np.array([[cy, 0, sy], [0, 1, 0], [-sy, 0, cy]]) @ np.array([[1, 0, 0], [0, cx, -sx], [0, sx, cx]])
BK = 0
class Tas:
    def __init__(s): s.V, s.F, s.C, s.L, s.n = [], [], [], [], 0
    def bloc(s, c, d, rot=(0, 0, 0), usure=.016, bosse=.012, eclat=.9, gauche=.035, coupes=(), teinte=None, fin=0):
        global BK
        BK += 1; rng = np.random.default_rng(BK)      # chaque pierre a SON tirage : la salle en gros (`maille`) et la salle peinte ont les mêmes, au même endroit
        if LEG and max(d) < .075: return
        d = np.asarray(d, float) / 2; g = d.max(); pt = np.clip(d.min() / .07, .25, 1); eclat *= pt; gauche *= pt; q = np.linalg.norm(OEIL - np.asarray(c), axis=1).min() / max(.25, min(1., g * 2.2)); n = 3 if g < .05 else 20 if q < 7 else 13 if q < 13 else 8 if q < 30 else 5
        if JEU: n = 3 if g < .05 else 13 if q < 7 else 8      # vingt-cinq endroits à la fois : la mémoire de la carte graphique est comptée, le relief fin est dans la matière
        if fin and not LEG: n = max(n, fin if not JEU else 13)
        if LEG: n = 3 if coupes else 1; usure = min(usure, .004)
        CV, CF = CUBES[n]; w = (CV + 1) / 2; J = rng.uniform(-1, 1, (2, 2, 2, 3)) * np.minimum(gauche * d.max() * 2, d * .30) * .55; jo = 0
        for a in (0, 1):
            for b in (0, 1):
                for e in (0, 1): jo = jo + ((w[:, 0] if a else 1 - w[:, 0]) * (w[:, 1] if b else 1 - w[:, 1]) * (w[:, 2] if e else 1 - w[:, 2]))[:, None] * J[a, b, e]
        r = min(usure, d.min() * .8); p = CV * d; k = np.clip(p, -(d - r), d - r); v = p - k; nn = v / np.maximum(np.linalg.norm(v, axis=1, keepdims=True), 1e-6); o = rng.random(3) * 50; bo = min(bosse, d.min() * .35)
        e = fb(p + o, 3.4) * bo * 1.2 + (fb(p + o, 12, 4) * bo * .8 if n > 5 else 0); 
        if n >= 13: e = e + (np.abs(bruit(p + o, 31, 7)) - .45) * bo * .45
        if n > 5 and rng.random() < .30: e = e - pas(fb(p + o, 4.6, 8), .02, .26) * bo * 1.9                       # une face mangée
        p = k + nn * (r + e)[:, None] + jo; pl = list(coupes)
        for _ in range(rng.poisson(eclat * 1.5) if n > 3 else 0):                                                       # des arêtes et des coins cassés
            h = rng.choice([-1., 1.], 3) * (rng.uniform(.35, 1, 3)); h[rng.integers(3)] *= rng.random() < .45; h /= np.linalg.norm(h); pl.append((h, (np.abs(h) * d).sum() - rng.uniform(.10, .42) * min(d.min(), .11)))
        for h, l in pl: h = np.asarray(h, float); q = p @ h - l - fb(p + o, 9, 5) * min(.016, d.min() * .16); p = p - h * np.maximum(0, q)[:, None]
        an = rng.uniform(-.9, .9); ca, sa = math.cos(an), math.sin(an); s.V.append(p @ rota(rot).T + np.asarray(c)); s.F.append(CF + s.n); s.n += len(CV); s.C.append(np.full(len(CV), rng.random() if teinte is None else teinte)); s.L.append((p @ np.array([[ca, 0, sa], [0, 1, 0], [-sa, 0, ca]]) if not fin else p) + (o if not fin else 0))
    def pose(s, nom, m): return maille(nom, np.concatenate(s.V), np.concatenate(s.F), m, coul=np.concatenate(s.C), loc=np.concatenate(s.L)) if s.V else None
def joints(q, F, h, u, z, prof=.030, haut=1.):        # la chaux entre les pierres et les lambeaux d'enduit : `q` à fleur de mur, `h` sa normale, `u, z` ses mesures
    m = pas(fb(q, .55, 12) + fb(q, 3.1, 13) * .30 + pas(z, .3, 1.7) * .14 - .06, .10, .135) * haut; e = -prof + fb(q, 9, 14) * .016 + bruit(q, 30, 15) * .005 - pas(fb(q, 1.9, 16), .10, .4) * .035
    f = .031 + fb(q, 2.2, 17) * .008 + bruit(q, 21, 18) * .002; ass = np.floor(z / .40); li = np.maximum(1 - np.abs(((z + .012 * np.sin(u * 3)) / .40) % 1 - .5) * 2 * 0 - np.minimum((z / .40) % 1, 1 - (z / .40) % 1) * .40 / .017, 1 - np.minimum((u / .62 + .5 * (ass % 2)) % 1, 1 - (u / .62 + .5 * (ass % 2)) % 1) * .62 / .015); li = np.clip(li, 0, 1)
    return q + h * (e * (1 - m) + f * m)[:, None], F, m, np.where(m > .5, .5 + .5 * li, np.clip(.5 + fb(q, 1.2, 19), 0, .55))
def mur(T, p0, p1, z0, z1, ep, h=.26, l=.46, trou=None, vus=(1,), enduit=1., fin=.024):   # un mur appareillé de p0 à p1 ; `trou(u, z)` : là où il n'y a rien ; `vus` : les faces qu'on voit
    p0, p1 = np.array(p0, float), np.array(p1, float); L = np.linalg.norm(p1 - p0); dv = (p1 - p0) / L; an = math.atan2(dv[1], dv[0]); no = np.array([-dv[1], dv[0]]); z = z0
    while z < z1 - .05:
        hh = min(h * R.uniform(.62, 1.38), z1 - z); u = -R.uniform(0, l * .6); pe = R.uniform(-.006, .006)
        while u < L:
            w = l * R.choice((.45, .7, .85, 1., 1.15, 1.5, 1.7)) * R.uniform(.85, 1.15); a0, a1 = max(u, 0), min(u + w, L); u += w
            if a1 - a0 < .06 or (trou and trou((a0 + a1) / 2, z + hh / 2)): continue
            c = p0 + dv * (a0 + a1) / 2; jo = R.uniform(.014, .034); re = R.choice((0, 0, 0, .006, .014, -.008)); T.bloc((c[0], c[1], z + hh / 2 + pe * u), (a1 - a0 - jo, ep - 2 * re, hh - R.uniform(.014, .034)), (R.gauss(0, .012), R.gauss(0, .012), an + R.gauss(0, .016)), .020, .014)
        z += hh
    if LEG: fin = .15 if trou else .5
    for s in vus:
        nu, nv = max(2, int(L / fin)), max(2, int((z1 - z0) / fin)); U, Z = np.meshgrid(np.linspace(0, L, nu + 1), np.linspace(z0, z1, nv + 1), indexing="ij"); U, Z = U.ravel(), Z.ravel(); q = np.stack([p0[0] + dv[0] * U + no[0] * s * ep / 2, p0[1] + dv[1] * U + no[1] * s * ep / 2, Z], 1); F = grille(nu, nv)
        if trou: cu, cz = U[F].mean(1), Z[F].mean(1); F = F[np.array([not trou(a, b) for a, b in zip(cu, cz)])]
        q, F, m, t = joints(q, F, np.array([no[0] * s, no[1] * s, 0.]), U + p0.sum(), Z, haut=enduit); maille("joints", q, F, MORT, coul=t, end=m)
def arc(T, c, an, r, z, prof, haut=.24, n=13, a0=0, a1=math.pi):      # un arc de claveaux qui enjambe dans la direction `an`, et la chaux entre eux
    ca, sa = math.cos(an), math.sin(an); co = np.cumsum([0] + [R.uniform(.72, 1.28) for _ in range(n)]); co = a0 + co / co[-1] * (a1 - a0)
    for t0, t1 in zip(co, co[1:]): t = (t0 + t1) / 2; hh = haut * R.uniform(.95, 1.12); q = r + haut / 2 + R.uniform(-.010, .006); u, w = q * math.cos(t), q * math.sin(t); T.bloc((c[0] + ca * u, c[1] + sa * u, z + w), (hh, prof * R.uniform(.96, 1.04), (t1 - t0) * q - R.uniform(.010, .026)), (R.gauss(0, .012), -t, an + R.gauss(0, .012)), .016, .010)
    m, k = (10, 6) if LEG else (90, 20); te, v = np.meshgrid(np.linspace(a0, a1, m + 1), np.linspace(0, 1, k + 1), indexing="ij"); te, v = te.ravel(), v.ravel(); s = np.clip(v * 3, 0, 1) * haut * .9; s2 = np.clip(3 - v * 3, 0, 1) * haut * .9; y = np.clip(v * 3 - 1, 0, 1) * 2 - 1; q = r + .022 + np.maximum(haut * .9 - s, haut * .9 - s2) ; y = y * (prof / 2 - .020); p = np.stack([c[0] + ca * q * np.cos(te) - sa * y, c[1] + sa * q * np.cos(te) + ca * y, z + q * np.sin(te)], 1); p = p + np.stack([fb(p, 8, 20 + i) for i in range(3)], 1) * .014; maille("chaux", p, grille(m, k), MORT, coul=np.clip(.4 + fb(p, 1.5), 0, .55))
# ── LE PLAN : cinq vaisseaux, sept travées ; trois marches plus bas les tombeaux ; à droite, la rotonde de la source
BAS_ = lambda haut, bas: bas if DESSUS else haut                  # vue du dessus, le jeu coupe ce qui est devant
LX, LY, NAI, FL = 21., 7.5, 2.16, 1.28; XS = (0, 3, 6, 9, 12, 15, 18, 21); YS = (-LY, -4.5, -1.5, 1.5, 4.5, LY); COL = [(x, y) for x in XS[1:-1] for y in YS[1:-1]]; FONDS = [(9, 1.5), (9, -4.5), (15, 4.5)]
FOSSES = [(4.05, 7.95, -.95, .95, -1.20), (10.2, 13.9, 2.15, 3.85, -1.75)]; MA = (15.2, 15.62, 16.04); RO, RR, ZR = (13.5, -13.1), 4.4, -1.36; BAS = 1.30
def niveau(x, y): return ZR if y < -LY - .3 else -.17 * sum(1 for q in MA if x > q)      # trois marches usées vers les tombeaux
FX = lambda x, y: min(max(f[0] - x, x - f[1], f[2] - y, y - f[3]) for f in FOSSES)
# LE SOL : des dalles de toutes tailles, affaissées, basculées, fendues ; il en manque, et c'est la terre
T = Tas()
def dalles(x0, x1, y0, y1, ok=None, za=None):
    if (x1 - x0) > 1.05 or (y1 - y0) > .95 or ((x1 - x0) * (y1 - y0) > .55 and R.random() < .75):
        if (x1 - x0) > (y1 - y0): m = x0 + (x1 - x0) * R.uniform(.33, .67); dalles(x0, m, y0, y1, ok, za); dalles(m, x1, y0, y1, ok, za)
        else: m = y0 + (y1 - y0) * R.uniform(.33, .67); dalles(x0, x1, y0, m, ok, za); dalles(x0, x1, m, y1, ok, za)
        return
    cx, cy = (x0 + x1) / 2, (y0 + y1) / 2; w, l = x1 - x0, y1 - y0
    if (FX(cx, cy) < .10 if ok is None else not ok(cx, cy)): return
    man = bruit(np.array([[cx, cy, 0.]]), .62, 9)[0]
    if man > .40 or (man > .22 and R.random() < .5) or R.random() < .05: return
    af = .045 * bruit(np.array([[cx, cy, 3.]]), .5, 4)[0] - .05 * math.exp(-(cy + 2.9) ** 2 / .5); z = (niveau(cx, cy) if za is None else za) - .075 + af + R.uniform(-.020, .018); d = (w - R.uniform(.018, .055), l - R.uniform(.018, .055), .15); ro = (R.gauss(0, .024), R.gauss(0, .024), R.gauss(0, .022)); te = R.random()
    if R.random() < .34:                                # fendue : deux ou trois morceaux qui ont joué
        a = R.uniform(0, 6.28); h = np.array([math.cos(a), math.sin(a), 0]); k = R.uniform(-.12, .12); T.bloc((cx, cy, z), d, ro, .022, .015, 1.4, .06, [(h, k - .006)], te); ro2 = tuple(q + R.gauss(0, .02) for q in ro); b = a + R.uniform(1.1, 2.); h2 = np.array([math.cos(b), math.sin(b), 0])
        T.bloc((cx + h[0] * .008, cy + h[1] * .008, z - R.uniform(.004, .024)), d, ro2, .022, .015, 1.4, .06, [(-h, -k - .006), (h2, .02)], te)
        if R.random() < .6: T.bloc((cx + h[0] * .012, cy + h[1] * .012, z - R.uniform(.010, .035)), d, ro, .022, .015, 1.4, .06, [(-h, -k - .006), (-h2, -.035)], te)
    else: T.bloc((cx, cy, z), d, ro, .024, .015, 1.2, .06, (), te)
for x0, x1 in ((-.6, MA[0]), (MA[0], MA[1]), (MA[1], MA[2]), (MA[2], LX)):
    y = -LY
    while y < LY: y1 = min(LY, y + 1.5); dalles(x0, x1, y, y1); y = y1
dalles(12.7, 14.3, -8.1, -7.4, lambda x, y: True, 0.); dalles(RO[0] - 4.4, RO[0] + 4.4, RO[1] - 4.4, RO[1] + 4.4, lambda x, y: 1.72 < math.hypot(x - RO[0], y - RO[1]) < 4.5, ZR); T.pose("dalles", SOL)
def terre(x0, x1, y0, y1, pas_, z0, trou):
    pas_ = .14 if LEG else pas_; nx, ny = int((x1 - x0) / pas_), int((y1 - y0) / pas_); X, Y = np.meshgrid(np.linspace(x0, x1, nx + 1), np.linspace(y0, y1, ny + 1), indexing="ij"); X, Y = X.ravel(), Y.ravel(); P = np.stack([X, Y, 0 * X], 1); Z = -.048 + fb(P, 1.4) * .055 + fb(P, 6) * .022 + np.maximum(0, fb(P, 13, 5)) * .030 + bruit(P, 34, 6) * .006; Z = trou(X, Y, Z, P); maille("terre", np.stack([X, Y, Z + z0], 1), grille(nx, ny), TERRE, coul=np.clip(.5 + fb(P, 2.2, 4), 0, 1))
def tr1(X, Y, Z, P):
    for y in YS[1:-1]:                                   # le remblai s'amasse au pied des piles et des murs
        for x in XS[1:-1]: Z = Z + .05 * np.exp(-np.maximum(0, np.maximum(abs(X - x), abs(Y - y)) - .34) / .10)
    Z = Z + (.12 * np.exp(-(LY - abs(Y)) / .20)) * (.6 + fb(P, 1.1, 3)) - .17 * sum((X > q).astype(float) for q in MA)
    for f in FOSSES: d = np.maximum(np.maximum(f[0] - X, X - f[1]), np.maximum(f[2] - Y, Y - f[3])) - .20; Z = np.where(d < 0, f[4] - .02 + fb(P, 2) * .05 + fb(P, 9) * .02 , Z)
    return Z
def paroi(f):                                        # les parois des fosses : de la terre en couches, des pierres prises dedans, une lèvre sous les dalles
    x0, x1, y0, y1, zf = f; L = [x1 - x0, y1 - y0, x1 - x0, y1 - y0]; per = sum(L); nu, nv = (int(per / .16), 12) if LEG else (int(per / .022), 80); U, W = np.meshgrid(np.linspace(0, per, nu + 1), np.linspace(0, 1, nv + 1), indexing="ij"); U, W = U.ravel(), W.ravel(); q = np.zeros((len(U), 3)); h = np.zeros((len(U), 3)); a = 0
    for l, p0, d, n in zip(L, ((x0, y0), (x1, y0), (x1, y1), (x0, y1)), ((1, 0), (0, 1), (-1, 0), (0, -1)), ((0, -1), (1, 0), (0, 1), (-1, 0))): m = (U >= a) & (U <= a + l + 1e-6); t = U - a; q[m, 0] = p0[0] + d[0] * t[m]; q[m, 1] = p0[1] + d[1] * t[m]; h[m, 0], h[m, 1] = n; a += l
    q[:, 2] = zf + (-.045 - zf) * np.minimum(1, W / .82); co = pas(fb(q * (1, 1, 5), 1.6, 70), -.3, .3); e, t = cellules(U, q[:, 2], .16, .11, 7); e = .05 + fb(q, 2.2, 71) * .10 + np.abs(fb(q, 9, 72)) * .05 + bruit(q, 40, 73) * .006 - pas(e, .12, .5) * (t > .62) * .055; e = np.where(W > .82, e + (W - .82) / .18 * .42, e); maille("paroi", q + h * e[:, None], grille(nu, nv), TERRE, coul=co)
[paroi(f) for f in FOSSES]
terre(-1, LX + .5, -LY - .3, LY + .3, .032, 0, tr1); terre(RO[0] - 4.8, RO[0] + 4.8, RO[1] - 4.8, RO[1] + 4.8, .04, ZR, lambda X, Y, Z, P: np.where(np.hypot(X - RO[0], Y - RO[1]) < 1.55, -1.5, Z))
def tube(P, r, mt, nom="tube", k=10):
    if LEG and (r(0) if callable(r) else r) < .012: return
    k = min(k, 6) if LEG else k; P = [Vector(p) for p in P]; V, F = [], []
    for i, p in enumerate(P):
        d = (P[min(i + 1, len(P) - 1)] - P[max(i - 1, 0)]).normalized(); u = d.cross(Vector((0, 0, 1)) if abs(d.z) < .9 else Vector((1, 0, 0))).normalized(); w = d.cross(u); rr = r(i / (len(P) - 1)) if callable(r) else r; V += [tuple(p + (u * math.cos(a) + w * math.sin(a)) * rr) for a in np.linspace(0, 2 * math.pi, k, endpoint=False)]
    for i in range(len(P) - 1): F += [(i * k + j, i * k + (j + 1) % k, (i + 1) * k + (j + 1) % k, (i + 1) * k + j) for j in range(k)]
    return maille(nom, V, F, mt)
MOBILE = []                                          # les échelles et les cordes sont de vrais objets dans le jeu (minces, un panorama les collerait au mur d'en face) : ici, elles n'ont que leur ombre
def mobile(f):
    def g(*a, **k): n0 = set(bpy.data.objects.keys()) if JEU else (); f(*a, **k); MOBILE.extend(o for o in bpy.data.objects if o.name not in n0) if JEU else None
    return g
@mobile
def echelle(x, y, zf, h):
    for s in (-.19, .19): tube([(x + .42, y + s, zf), (x, y + .08 + s, zf + h)], .026, BOIS)
    for k in range(int(h / .23)): u = (k + .6) / (h / .23 + .4); tube([(x + .42 * (1 - u), y - .21 + .08 * u, zf + h * u), (x + .42 * (1 - u), y + .21 + .08 * u, zf + h * u)], .017, BOIS)
# LA PREMIÈRE FOSSE : des parois de terre et de murs romains, la mosaïque au fond, une échelle
T2 = Tas(); x0, x1, y0, y1, zf = FOSSES[0]; ro_ = dict(h=.10, l=.17, enduit=0.); mur(T2, (x0, y0 - .05), (x1, y0 - .05), zf, -.80, .22, vus=(1,), **ro_); mur(T2, (x1 + .05, y0), (x1 + .05, y1), zf, -.55, .22, vus=(1,), **ro_); mur(T2, (x0, y1 + .05), (x1, y1 + .05), zf, -.95, .22, vus=(-1,), **ro_); mur(T2, (x0 + 1.75, y0), (x0 + 1.75, y0 + 1.05), zf, zf + .50, .26, vus=(1, -1), trou=lambda u, z: z > zf + .52 - u * .28, **ro_)
m = 14 if LEG else 150; g = np.linspace(0, 1, m + 1); U, W = np.meshgrid(g, g, indexing="ij"); U, W = U.ravel(), W.ravel(); q = np.stack([x1 - .04 - 1.86 * (1 - U), y0 + .02 + W * 1.86, 0 * U], 1); q[:, 2] = zf + .055 + fb(q, 1.6) * .045 - np.maximum(0, fb(q, 1.9, 8) - .22) * .26; maille("mosaique", q, grille(m, m), MOSA, uv=np.stack([U, W], 1)); echelle(x0 + .02, y1 - .42, zf, 1.85)
# LA SECONDE, plus profonde : les pilettes du chauffage, un bout de sol qui tient encore dessus, une passerelle de planches
x0, x1, y0, y1, zf = FOSSES[1]; [mur(T2, a, b, zf, h, .22, vus=(s,), **ro_) for a, b, h, s in (((x0, y0 - .05), (x1, y0 - .05), -1.0, 1), ((x0, y1 + .05), (x1, y1 + .05), -.62, -1), ((x1 + .05, y0), (x1 + .05, y1), -.8, 1))]
for i in range(8):
    for j in range(4):
        n = R.choice((2, 4, 6, 8, 8, 8)) if i < 4 else 8
        for k in range(n): T2.bloc((x0 + .3 + i * .46, y0 + .22 + j * .42, zf + .03 + k * .062), (.20, .20, .052), (0, 0, R.gauss(0, .09)), .006, .005, .5)
Q = Tas(); [Q.bloc((x0 + 2.35 + i * .45, y0 + .42 + j * .84, zf + .58), (.45, .84, .075), (R.gauss(0, .02), R.gauss(0, .02), 0), .02, .01, 1.5) for i in range(3) for j in range(2)]; Q.pose("suspendu", MORT); T2.pose("romain", ROMAIN)
Q = Tas(); [Q.bloc((11.35 + i * .235, 3.0, .035 + R.uniform(-.006, .006)), (.215, 2.5, .045), (0, 0, R.gauss(0, .01)), .006, .004, .4, .01) for i in range(4)]; Q.pose("passerelle", BOIS); echelle(x0 + .02, y0 + .42, zf, 2.4)
# LES CORDES
@mobile
def corde(P):
    for x, y in P:
        z = niveau(x, y) + R.uniform(-.02, .005); dx, dy = R.gauss(0, .012), R.gauss(0, .012); tube([(x, y, z - .01), (x, y, z + .02), (x, y, z + .035)], lambda t: .15 - .05 * t, FER, k=24); tube([(x, y, z + .02), (x + dx, y + dy, z + .92)], .019, LAITON, k=14); bpy.ops.mesh.primitive_uv_sphere_add(radius=.034, location=(x + dx, y + dy, z + .945)); bpy.context.object.data.materials.append(LAITON); bpy.ops.object.shade_smooth()
    for (xa, ya), (xb, yb) in zip(P, P[1:]): L = math.hypot(xb - xa, yb - ya); za, zb = niveau(xa, ya), niveau(xb, yb); f = R.uniform(.13, .20); tube([(xa + (xb - xa) * u, ya + (yb - ya) * u, .88 + za + (zb - za) * u - f * L * .6 * 4 * u * (1 - u)) for u in np.linspace(0, 1, 26)], .0165, CORDE)
corde([(3.72, -1.18), (5.1, -1.2), (6.6, -1.2), (8.25, -1.18)]); corde([(3.72, 1.18), (5.1, 1.2), (6.6, 1.2)]); corde([(3.72, -1.18), (3.70, 0.), (3.72, 1.18)]); corde([(16.5, -5.0), (17.7, -5.05), (19.0, -5.0), (20.4, -5.05)]); corde([(9.9, 1.95), (11.2, 1.92)]); corde([(12.5, 1.92), (14.2, 1.95), (14.2, 4.05), (12.5, 4.08)]); corde([(11.2, 4.08), (9.9, 4.05)])
# ── LES COLONNES : aucune pareille ; des fûts mangés, cannelés, tors, veinés, l'un cerclé de fer ; trois sortes de chapiteaux
def tour(prof, mt, c, k=72, bosse=.006, g=0, vieux=1.):
    if LEG: k = 16; j = max(1, len(prof) // 11); prof = prof[::j] + ([prof[-1]] if (len(prof) - 1) % j else [])
    V = []; A2 = np.linspace(0, 2 * math.pi, k, endpoint=False)
    for r, z in prof: rr = r(A2, z) if callable(r) else np.full(k, r); V.append(np.stack([rr * np.cos(A2), rr * np.sin(A2), np.full(k, z)], 1))
    V = np.concatenate(V); o = np.array([[c[0] * 3.1, c[1] * 5.7, g]]); l = np.linalg.norm(V[:, :2], axis=1, keepdims=True) + 1e-6; q = V + o
    e = fb(q, 4) * bosse * 1.8 + fb(q, 14) * bosse * 1.1 + (np.abs(bruit(q, 33, 7)) - .4) * bosse * .5 - vieux * (pas(fb(q, 2.4, 6), .20, .46) * .030 + pas(fb(q, 5.5, 8), .22, .30) * .010 + pas(fb(q, 1.5, 9), .30, .33) * .020)
    V[:, :2] += V[:, :2] / l * e[:, None]; F = [(i * k + j, i * k + (j + 1) % k, (i + 1) * k + (j + 1) % k, (i + 1) * k + j) for i in range(len(prof) - 1) for j in range(k)]; return maille("tour", V + np.array([c]), F, mt, loc=q, coul=np.full(len(V), (g * .37) % 1))
def feuilles(c, z0, h, r0, nb, w0, dec, mt, sort=.10):
    V, F, n0, C = [], [], 0, []; nu, nv = 30, 40; u, v = np.meshgrid(np.linspace(-1, 1, nu + 1), np.linspace(0, 1, nv + 1), indexing="ij"); u, v = u.ravel(), v.ravel()
    for k in range(nb):
        an = (k + dec) / nb * 2 * math.pi + R.uniform(-.05, .05); ca = R.random(); w = w0 * R.uniform(.92, 1.08) * (.70 + .55 * np.sin(np.clip(v * 1.15, 0, 1) * math.pi) ** .8) * (1 - .30 * v) * (1 + .24 * (np.abs(np.sin(v * 4.5 * math.pi)) ** .6 - .6)) * (1 - .75 * np.clip((v - .86) / .14, 0, 1) ** 2); cu = np.clip((v - .60) / .40, 0, 1); th = cu * (.5 if ca < .18 else 1.3 if ca < .40 else 2.5); r = r0 + .012 + .040 * np.minimum(v, .6) + sort * .42 * (1 - np.cos(th)) + .022 * (1 - np.abs(u)) ** 2 - .013 * np.abs(np.sin((np.abs(u) * 2.2 - v * 2.6) * math.pi)) ** .5 * np.minimum(1, np.abs(u) * 4) - .012 * np.exp(-(np.abs(u) / .07) ** 2) - .03 * u * u; z = z0 + h * np.minimum(v, .6) * 1.25 + sort * .42 * np.sin(th); t = an + u * w / (r0 + .05)
        for ep in (0, -.022): q = np.stack([c[0] + (r + ep) * np.cos(t), c[1] + (r + ep) * np.sin(t), z], 1); q = q + np.stack([fb(q, 13, 30 + i) for i in range(3)], 1) * .012; V.append(q); F.append(grille(nu, nv) + n0); n0 += len(u)
    V = np.concatenate(V); maille("feuilles", V, np.concatenate(F), mt, loc=V * 1.3)
TB = Tas()
def colonne(x, y, k, z0=None, nai=None):
    z0 = niveau(x, y) if z0 is None else z0; nai = NAI if nai is None else nai; mf = (MARBRE, ROSE, GRIS, PIERRE, GRIS, ROSE, MARBRE, PIERRE, GRIS, MARBRE, BRUTE)[k % 11]; mc = (MARBRE, CUVE, MARBRE, CUVE)[k % 4]; soc = (.16, .34, .12, .44, .2, .14, .30, .18, .26)[k % 9]
    if k % 5 == 3: TB.bloc((x, y, z0 + soc * .25 - .03), (.78, .74, soc * .5 + .05), (0, 0, R.uniform(-.1, .1)), .03, .018, 2.); TB.bloc((x + .02, y - .015, z0 + soc * .75), (.68, .66, soc * .5), (0, 0, R.uniform(-.06, .06)), .025, .016, 2.)
    else: TB.bloc((x, y, z0 + soc / 2 - .03), (.70, .68, soc + .06), (R.gauss(0, .01), R.gauss(0, .01), R.uniform(-.06, .06)), .025, .018, 2.2)
    z = z0 + soc; zc = nai - .66
    if k % 4 != 2: tour([(.33, z - .01), (.343, z + .015), (.346, z + .035), (.335, z + .07), (.28, z + .088), (.262, z + .10), (.257, z + .115), (.275, z + .14), (.288, z + .155), (.29, z + .168), (.275, z + .19), (.235, z + .203), (.12, z + .206)], mc, (x, y, 0), 110, .007, k, 1.1)
    else: TB.bloc((x, y, z + .09), (.56, .55, .20), (0, 0, .2), .03, .02, 2.5)                    # celle-là a perdu sa base : une pierre à la place
    fu = [lambda a, q: np.full_like(a, .205), lambda a, q: .205 + 0 * a, lambda a, q: .218 - .024 * np.abs(np.sin(a * 10)) ** .5, lambda a, q: .205 + .022 * np.cos(4 * a + q * 7), lambda a, q: .200 / np.maximum(np.abs(np.cos((a % (math.pi / 4)) - math.pi / 8)), .93), lambda a, q: .195 + 0 * a, lambda a, q: .208 + .016 * np.cos(14 * a + q * 9), lambda a, q: .21 + 0 * a, lambda a, q: .212 + .012 * np.cos(q * 40) * (np.abs((q * 40 / 6.283) % 6 - 3) < 1.2)][k % 9]
    ja = z + (zc - z) * R.uniform(.40, .72) if k % 3 == 1 else 99; dx, dy = R.uniform(-.014, .014), R.uniform(-.014, .014)      # deux tambours mal raccordés
    tour([((lambda a, q, f=fu: f(a, q) * (1.05 - .11 * (q - z) / 1.3) * (1 - .10 * np.exp(-((q - ja) / .016) ** 2)) * (.955 if q > ja else 1.)), q) for q in np.linspace(z + .19, zc, 110)], mf, (x, y, 0), 180, .0045 if k % 9 in (2, 3, 6) else .008, k, .8 if k % 9 in (2, 3, 6) else 1.25)
    if k % 7 == 2: [tour([(.232, z + h - .028), (.234, z + h - .02), (.234, z + h + .02), (.232, z + h + .028)], FER, (x, y, 0), 60, .002, k, 0) for h in (.52, .98)]      # cerclée de fer
    tour([(.20, zc - .02), (.232, zc - .002), (.238, zc + .012), (.236, zc + .032), (.195, zc + .055), (.198, zc + .27), (.222, zc + .40), (.29, zc + .47)], mc, (x, y, 0), 110, .006, k + 3, .5); ge = k % 3
    if ge == 0:
        feuilles((x, y), zc + .05, .25, .205, 8, .112, 0, mc, .125); feuilles((x, y), zc + .13, .34, .222, 8 if k % 2 else 6, .115, .5, mc, .15)
        for s in range(4):                           # les volutes d'angle, l'une ou l'autre perdue
            if R.random() < .28: continue
            an = math.pi / 4 + s * math.pi / 2; P = [(x + .235 * math.cos(an), y + .235 * math.sin(an), zc + .28)]
            for i in range(26): u = i / 25; rr = .052 * (1 - .8 * u); th = -math.pi / 2 + u * 8.5; q = .315 + rr * math.cos(th); P.append((x + q * math.cos(an), y + q * math.sin(an), zc + .425 + rr * math.sin(th)))
            tube(P, lambda t: .026 * (1 - .45 * t), mc, k=9)
    else:                                            # une corbeille qui passe du rond au carré : tressée, ou à grandes feuilles plates et boules
        def cor(a, q):
            v = np.clip((q - zc - .06) / .41, 0, 1); ca = .315 / np.maximum(np.abs(np.cos(a)), np.abs(np.sin(a))); ca = np.minimum(ca, .40); r = .205 + (ca - .205) * v ** 2.1
            if ge == 1: i, j = a / (2 * math.pi) * 26, v * 9; s = (np.floor(i) + math.floor(j)) % 2; return r + .020 * np.where(s > 0, np.abs(np.sin(i * math.pi)) ** .6, abs(math.sin(j * math.pi)) ** .6 * np.ones_like(a)) * (1 if .04 < v < .93 else 0)
            f = np.abs(((a / (math.pi / 4)) + .5) % 1 - .5) * 2; return r + .030 * pas(1 - f - v * .55, 0, .12) - .010 * np.exp(-(f / .10) ** 2) * (v < .75) + .045 * np.exp(-((v - .86) / .10) ** 2 - (np.abs(((a / (math.pi / 2)) + .0) % 1 - .5) * 2 - 0) ** 2 / .05)
        tour([(cor, q) for q in np.linspace(zc + .06, zc + .475, 70)], mc, (x, y, 0), 220, .006, k + 5, .55)
    TB.bloc((x, y, zc + .515), (.66, .65, .085), (0, 0, R.gauss(0, .02)), .014, .008, 1.6); TB.bloc((x, y, nai - .05), (.84, .82, .17), (R.gauss(0, .008), R.gauss(0, .008), R.gauss(0, .02)), .022, .016, 1.8)
k = 0
for x, y in COL:
    if (x, y) not in FONDS: colonne(x, y, k)
    k += 1
# LES FONDATIONS DE LA CATHÉDRALE, posées sans ménagement
T = Tas()
for fx, fy in FONDS:
    z = -.3 if fy != 4.5 else -.8; j = 0
    while z < 3.6:
        h = R.uniform(.38, .62); e = 1.04 - .035 * j; cut = R.uniform(-.16, .16); dd = .5 if j % 2 else 0
        for a, b in ((-1, cut), (cut, 1)):
            for s in (-1, 1): w = (b - a) * e - .018; c = (a + b) / 2 * e; p = (s * e * .5, c) if dd else (c, s * e * .5); T.bloc((fx + p[0], fy + p[1], z + h / 2), (e - .018, w, h - .022) if dd else (w, e - .018, h - .022), (R.gauss(0, .008), R.gauss(0, .008), R.gauss(0, .014)), .034, .028, 2.)
        z += h; j += 1
T.pose("fondations", GROS)
# LES ARCS ET LES VOÛTES : des moellons pris dans la chaux, l'enduit tombé par nappes
T = Tas()
for x in XS:
    for y0, y1 in zip(YS, YS[1:]): arc(T, (x, (y0 + y1) / 2), math.pi / 2, (y1 - y0) / 2 - .34, NAI + .03, .46)
for y in YS[1:-1]:
    for x0, x1 in zip(XS, XS[1:]): arc(T, ((x0 + x1) / 2, y), 0, (x1 - x0) / 2 - .34, NAI + .03, .46)
for x, y in COL:
    if (x, y) in FONDS: continue
    z = NAI + .03
    while z < NAI + .88: h = R.uniform(.19, .31); T.bloc((x, y, z + h / 2), (.665, .665, h - .018), (0, 0, R.gauss(0, .012)), .02, .014, 1.5); z += h
T.pose("arcs", PIERRE); TA = Tas()
def surface(nom, p, F, u, v, h, lu=.20, lv=.115, g=0, haut=1.):      # une surface courbe de moellons : `h` son sens rentrant
    e, t = cellules(u, v, lu, lv, 40 + g); m = pas(fb(p, .60, 52) + fb(p, 2.7, 53) * .32, .08, .13) * haut; de = pas(e, .04, .22); q = p + h * ((de * (.020 + .020 * t) + fb(p, 15, 54) * .008) * (1 - m) + (.044 + fb(p, 2.4, 55) * .016 + bruit(p, 17, 56) * .003) * m)[:, None]; return maille(nom, q, F, MORT, end=m * .999, coul=np.where(m > .5, .45, np.clip(t * de, 0, .58)))
nu = 14 if LEG else 130 if LARG < 1400 or JEU else 170
for x0, x1 in zip(XS, XS[1:]):
    for y0, y1 in zip(YS, YS[1:]):
        u, v = np.meshgrid(np.linspace(0, 1, nu + 1), np.linspace(0, 1, nu + 1), indexing="ij"); u, v = u.ravel(), v.ravel(); f = lambda q: np.sqrt(np.maximum(0, 1 - (2 * q - 1) ** 2)); p = np.stack([x0 + u * (x1 - x0), y0 + v * (y1 - y0), 0 * u], 1); a1, a2 = f(u), f(v); mx = np.maximum(a1, a2); p[:, 2] = NAI + .04 + FL * (mx + .05 * np.exp(-((a1 - a2) / .10) ** 2)) + fb(p, 1.3) * .07; h = np.where((a1 > a2)[:, None], np.stack([.5 - u, 0 * u, -a1 * .6 - .2], 1), np.stack([0 * u, .5 - v, -a2 * .6 - .2], 1)); h /= np.linalg.norm(h, axis=1, keepdims=True); q1, q2 = np.arcsin(np.clip(2 * u - 1, -1, 1)) * 1.4, np.arcsin(np.clip(2 * v - 1, -1, 1)) * 1.4; b = a1 > a2; surface("voute", p, grille(nu, nu), np.where(b, p[:, 1], p[:, 0]), np.where(b, q1, q2) + p[:, 0] * 0, h, g=int(x0 + 7 * y0) % 90)
# LES MURS : à gauche, l'escalier et son jour ; à droite, des niches et la porte de la rotonde ; au fond, la brèche
ES = 7.5; NI = (1.5, 4.5, 7.5, 10.5); PO = 13.5; voutain = lambda u, z, c, r, n, b=-9.: abs(u - c) < r and b < z < n + math.sqrt(max(0, r ** 2 - (u - c) ** 2)); T = Tas(); HM = BAS_(3.75, 2.35); HS = BAS_(HM, .5)
mur(T, (-.6, LY + .25), (LX, LY + .25), -.6, HM, .5, trou=lambda u, z: voutain(u - .6, z, ES, .78, 1.45), vus=(-1,)); mur(T, (-.6, -LY - .25), (LX, -LY - .25), -.6, HS, .5, trou=lambda u, z: any(voutain(u - .6, z, q, .62, 1.35, .55) for q in NI) or voutain(u - .6, z, PO, .80, 1.40), vus=(1,)); mur(T, (-.7, -LY), (-.7, LY), -.2, HM, .5, vus=(-1,))
tn = lambda u, z: math.hypot((u - LY) / 1.12, (z + .35) / 1.75) < 1 + .13 * math.sin(u * 7) + .09 * math.sin(z * 9); mur(T, (LX + .3, -LY), (LX + .3, LY), -.9, HM, .6, trou=tn, vus=(1,))
arc(T, (ES, LY + .16), 0, .78, 1.45, .5, .2, 11); arc(TA, (PO, -LY - .16), 0, .80, 1.40, .5, .24, 13); [arc(TA, (q, -LY - .16), 0, .62, 1.35, .5, .18, 9) for q in NI]; [T.bloc((LX + .22 + R.uniform(-.12, .1), 1.12 * (1.12 + .13 * R.random()) * .98 * math.cos(a), -.35 + 1.75 * (1.06 + .12 * R.random()) * math.sin(a)), (R.uniform(.3, .55), R.uniform(.2, .42), R.uniform(.16, .30)), (R.uniform(-.5, .5), R.uniform(-.5, .5), R.uniform(-.4, .4)), .05, .03, 3) for a in np.linspace(.12, math.pi - .12, 26)]
for q in NI: mur(T, (q - .8, -LY - .95), (q + .8, -LY - .95), .3, BAS_(2.2, .5), .3, .2, .3); [mur(T, (q + s * .66, -LY - .9), (q + s * .66, -LY - .4), .3, BAS_(1.5, .5), .1, .2, .3, vus=(-s * -1,), enduit=0) for s in (-1, 1)]; T.bloc((q, -LY - .55, .46), (1.5, .8, .18), usure=.03, bosse=.02)
for i in range(12): T.bloc((ES, LY + .42 + i * .30, .10 + i * .185), (1.6, .36, .20), (R.gauss(0, .014), R.gauss(0, .012), R.gauss(0, .01)), .040, .020, 2.)
for s in (-1, 1): mur(T, (ES + s * .98, LY + .4), (ES + s * .98, LY + 4.3), -.2, BAS_(5, 2.35), .35, vus=(s,))
# LA ROTONDE DE LA SOURCE : huit marches, huit colonnes en rond, l'eau au milieu, un puits de jour au-dessus
for i in range(8): T.bloc((PO, -LY - .72 - i * .29, -.10 - i * .17), (1.75, .36, .20), (R.gauss(0, .014), R.gauss(0, .012), R.gauss(0, .012)), .040, .022, 2.)
for s in (-1, 1): mur(T, (PO + s * .98, -LY - .4), (PO + s * .98, -LY - 1.75), -1.6, BAS_(2.6, .3), .35, vus=(s,), trou=lambda u, z: False)
HR = .92; RC = 2.40; g = np.linspace(-1, 1, 60); [arc(TA, (PO, -LY - .55 - i * .30), 0, .82, 1.40 - i * .0, .30, .22, 11) for i in range(5)]
def rond(T, c, r, z0, z1, ep, h=.26, l=.46, trou=None, vu=-1, enduit=1.):
    z = z0; per = 2 * math.pi * r
    while z < z1 - .05:
        hh = min(h * R.uniform(.62, 1.38), z1 - z); u = 0; 
        while u < per - .05:
            w = min(l * R.choice((.5, .8, 1., 1.3)) * R.uniform(.85, 1.15), per - u); a = (u + w / 2) / r
            if not (trou and trou(a, z + hh / 2)): T.bloc((c[0] + r * math.cos(a), c[1] + r * math.sin(a), z + hh / 2), (ep, w - R.uniform(.014, .034), hh - R.uniform(.014, .034)), (R.gauss(0, .012), R.gauss(0, .012), a + R.gauss(0, .014)), .02, .014)
            u += w
        z += hh
    pg = .20 if LEG else .03; nu, nv = max(6, int(per / pg)), max(2, int((z1 - z0) / pg)); U, Z = np.meshgrid(np.linspace(0, 2 * math.pi, nu + 1), np.linspace(z0, z1, nv + 1), indexing="ij"); U, Z = U.ravel(), Z.ravel(); hh = np.stack([np.cos(U) * vu, np.sin(U) * vu, 0 * U], 1); rr = r + vu * ep / 2; q = np.stack([c[0] + rr * np.cos(U), c[1] + rr * np.sin(U), Z], 1); F = grille(nu, nv)
    if trou: cu, cz = U[F].mean(1), Z[F].mean(1); F = F[np.array([not trou(a, b) for a, b in zip(cu, cz)])]
    q, F, m, t = joints(q, F, hh, U * r, Z, haut=enduit); maille("joints", q, F, MORT, coul=t, end=m)
rond(T, RO, RR + .22, ZR - .2, HR + BAS_(.75, -.52), .44, trou=lambda a, z: (abs((a - math.pi / 2)) * RR < 1.0 and z < 2.3) or (DESSUS and math.sin(a) < -.12 and z > ZR + .55))
for k in range(8):
    a = (k + .5) * math.pi / 4; b = a + math.pi / 8; colonne(RO[0] + RC * math.cos(a), RO[1] + RC * math.sin(a), (4, 13, 8, 1, 21, 10, 5, 18)[k], ZR, HR); co = RC * math.cos(math.pi / 8); arc(TA, (RO[0] + co * math.cos(b), RO[1] + co * math.sin(b)), b + math.pi / 2, RC * math.sin(math.pi / 8) - .27, HR + .03, .46, .22, 11); TA.bloc((RO[0] + RC * math.cos(a), RO[1] + RC * math.sin(a), HR + .36), (.62, .62, .70), (0, 0, a), .02, .015, 1.5)
rond(TA, RO, RC - .06, HR + .30, HR + 1.12, .40, vu=-1, trou=lambda a, z: (z - HR) < .27 + .62 * math.sqrt(max(0, 1 - ((((a / (math.pi / 4)) % 1) - .0 if (a / (math.pi / 4)) % 1 < .5 else ((a / (math.pi / 4)) % 1) - 1) * 2.35) ** 2))); rond(T, RO, BAS + .20, ZR - 1.2, ZR + .34, .34, .22, .5, vu=-1, enduit=0.); T.pose("murs", PIERRE); TA.pose("arcs", PIERRE); TB.pose("socles", PIERRE)
nu, nv = (48, 14) if LEG else (520, 110); A3, V3 = np.meshgrid(np.linspace(0, 2 * math.pi, nu + 1), np.linspace(0, 1, nv + 1), indexing="ij"); A3, V3 = A3.ravel(), V3.ravel()
def dome(r, z, dr, dz, g): p = np.stack([RO[0] + r * np.cos(A3), RO[1] + r * np.sin(A3), z], 1); p[:, 2] += fb(p, 1.3) * .06; h = np.stack([dr * np.cos(A3), dr * np.sin(A3), dz], 1); surface("dome", p, grille(nu, nv), A3 * 3., V3 * 3., h, g=g)
th = V3 * math.pi; dome((RR + RC) / 2 + .1 + (RR - RC + .3) / 2 * np.cos(th), HR + .55 + .95 * np.sin(th), -np.cos(th) * .7, -np.sin(th) * .7 - .2, 91); th = V3 * 1.27; dome((RC - .12) * np.cos(th), HR + 1.05 + 1.25 * np.sin(th), -np.cos(th) * .8, -np.sin(th) * .8, 92)
T = Tas(); rond(T, RO, .86, HR + 2.10, HR + 5.6, .34, .22, .4, enduit=0.); T.pose("puits", PIERRE)
m = 24 if LEG else 200; U, W = np.meshgrid(np.linspace(-1.35, 1.35, m + 1), np.linspace(-1.35, 1.35, m + 1), indexing="ij"); U, W = U.ravel(), W.ravel(); q = np.stack([RO[0] + U, RO[1] + W, np.full(len(U), ZR + .17)], 1); q[:, 2] += .0075 * np.sin(np.hypot(U - .2, W + .1) * 27) * np.exp(-np.hypot(U - .2, W + .1) * 1.1) + bruit(q, 3.) * .006 + bruit(q, 8., 3) * .002; f = q.copy(); f[:, 2] = ZR - .75 + fb(f, 1.8) * .16 + fb(f, 7) * .05; maille("fond", f, grille(m, m), GROS)
EAU = bpy.data.materials.new("eau"); EAU.use_nodes = True; N = EAU.node_tree.nodes; L = EAU.node_tree.links; N.remove(N["Principled BSDF"]); tr = N.new("ShaderNodeBsdfTransparent"); tr.inputs[0].default_value = (.045, .115, .090, 1); gl = N.new("ShaderNodeBsdfGlossy"); gl.inputs["Roughness"].default_value = .02; fr = N.new("ShaderNodeFresnel"); fr.inputs[0].default_value = 1.75; mx = N.new("ShaderNodeMixShader"); L.new(fr.outputs[0], mx.inputs[0]); L.new(tr.outputs[0], mx.inputs[1]); L.new(gl.outputs[0], mx.inputs[2]); L.new(mx.outputs[0], N["Material Output"].inputs[0]); maille("eau", q, grille(m, m), EAU)
# LES TOMBEAUX : à rinceaux, et les plus vieux, taillés en chevrons sous un toit à quatre pans
def relief(nom, L, H, prof, nu, nv):
    if LEG: nu, nv = max(2, nu // 60), max(2, nv // 60)
    im = bpy.data.images.load(f"{D}/{nom}.png"); w, h = im.size; a = np.empty(w * h * 4, np.float32); im.pixels.foreach_get(a); a = a.reshape(h, w, 4)[:, :, 0]; u, v = np.meshgrid(np.linspace(0, 1, nu + 1), np.linspace(0, 1, nv + 1), indexing="ij"); u, v = u.ravel(), v.ravel(); q = a[np.minimum((v * (h - 1)).astype(int), h - 1), np.minimum((u * (w - 1)).astype(int), w - 1)]; return (u - .5) * L, v * H, q * prof, grille(nu, nv)
def tombeau(x, y, an, L=2.1, H=.62, W=.78, ouvert=0.):
    z = niveau(x, y); M = rota((R.gauss(0, .010), R.gauss(0, .010), an)); q = lambda V: np.asarray(V, float) @ M.T + np.array([x, y, z]); T = Tas(); T.bloc((0, 0, .24 + H / 2), (L - .02, W - .05, H), (0, 0, 0), .02, .012, 1.6, .008, fin=20)
    for s in (-.72, .72): T.bloc((s, 0, .11), (.34, W * .9, .24), (0, 0, 0), .03, .018, 2.)
    T.V = [q(v) for v in T.V]; T.pose("cuve", CUVE); a, b, c, F = relief("cuve", L, H, .034, 760, 250); p = np.stack([a, -W / 2 - c + .012, .24 + b], 1); us = pas(fb(p, 2.6, 60), .12, .34); p[:, 1] += c * us * .75 + us * .010 - fb(p, 7) * .010 - bruit(p, 34, 3) * .002; p[:, 1] += pas(np.abs(a) / (L / 2) + fb(p, 6, 61) * .05, .965, .995) * .035; maille("face", q(p), F, CUVE, loc=p + x)
    a, b, c, F = relief("couvercle", L + .1, 1., .024, 760, 160); G = np.stack([a, 0 * a, 0 * a], 1); v = b; th = .62; us = pas(fb(np.stack([a, v, 0 * a], 1), 2.4, 62), .10, .32); c = c * (1 - us * .8) - us * .012 + fb(np.stack([a, v, 0 * a], 1), 8, 63) * .008; G[:, 1] = -W / 2 - .05 + v * W * .46 - c * math.sin(th); G[:, 2] = .24 + H + .10 + v * .25 + c * math.cos(th)
    K = Tas(); K.bloc((0, 0, .24 + H + .055), (L + .12, W + .12, .10), usure=.018, bosse=.010, eclat=2.5, gauche=.006, fin=20); K.bloc((0, .02, .24 + H + .355), (L + .02, .16, .05), usure=.02, bosse=.010, eclat=2., gauche=.006, fin=13); V3 = [(-L / 2 - .05, -W / 2 - .05, .24 + H + .1), (L / 2 + .05, -W / 2 - .05, .24 + H + .1), (L / 2 + .05, -.03, .24 + H + .335), (-L / 2 - .05, -.03, .24 + H + .335), (-L / 2 - .05, W / 2 + .05, .24 + H + .1), (L / 2 + .05, W / 2 + .05, .24 + H + .1), (L / 2 + .05, .06, .24 + H + .335), (-L / 2 - .05, .06, .24 + H + .335)]
    O = rota((0, 0, ouvert * .35)); dp = np.array([ouvert * .12, -ouvert * .16, 0]); oo = lambda V: q(np.asarray(V, float) @ O.T + dp); K.V = [oo(v) for v in K.V]; K.pose("dalle", CUVE); maille("toit", oo(V3), [(4, 7, 6, 5), (3, 2, 6, 7), (0, 3, 7, 4), (1, 5, 6, 2)], CUVE, False); maille("rampant", oo(G), F, CUVE, loc=G + x)
BR = Tas()
def vieux(x, y, an, L=2.0, H=.55, W=.72, ouvert=0., couvercle=True):
    z = niveau(x, y) if y > -8.5 else ZR; ca, sa = math.cos(an), math.sin(an); BR.bloc((x, y, z + .05 + H / 2), (L, W, H), (R.gauss(0, .02), R.gauss(0, .02), an), .022, .020, 3.5, .02, fin=20)
    if couvercle: s = .72; h = .30; n1 = np.array([0, s, 1.]) / math.hypot(s, 1); n2 = np.array([1.15, 0, 1.]) / math.hypot(1.15, 1); BR.bloc((x + ouvert * -sa * .3, y + ouvert * ca * .3, z + .06 + H + h / 2), (L + .06, W + .06, h), (ouvert * .10, R.gauss(0, .01), an + ouvert * .22), .02, .018, 2.5, .02, [(n1, h / 2 * n1[2] + .02), (n1 * [1, -1, 1], h / 2 * n1[2] + .02), (n2, h / 2 * n2[2] + (L / 2 - .24) * n2[0]), (n2 * [-1, 1, 1], h / 2 * n2[2] + (L / 2 - .24) * n2[0])], fin=20)
tombeau(17.6, -6.45, math.pi); tombeau(19.9, -5.9, -.9 + math.pi, 1.7); tombeau(2.55, 3.35, 0., 2.1, .60, .76, .55 if NUIT and not JEU else .22); tombeau(19.1, 3.4, 0.)
for x, y, an, ou in ((1.3, -6.85, .04, 0), (3.95, -6.8, -.05, .5), (17.2, 6.75, .03, 0), (19.7, 6.7, -.04, .8), (2.2, 6.75, 0, 0), (4.6, 6.8, .06, 0), (11.6, 6.75, -.03, .3), (20.2, 1.9, 1.5, 0), (16.49, -10.68, -.89, 0), (10.51, -10.68, .89, .4)): vieux(x, y, an, R.uniform(1.75, 2.15), R.uniform(.46, .60), R.uniform(.64, .78), ou)
BR.pose("vieux", BRUTE)
# 2026-12-28 — QUELQUES SIGNES (crypte_reliefs.py) : la plaque aux oiseaux, remployée dans le mur de l'escalier ; le chrisme au fond, sur les tombeaux ; la croix pattée à la clef de la porte de la source ; le poisson et l'ancre, à la pointe dans l'enduit
def signe(nom, c, n, L, H, prof, nu, nv, mt, rond_=False, creux=False, saillie=.03):
    a, b, h, F = relief(nom, L, H, prof, nu, nv); t = np.array([-n[1], n[0], 0.]); n = np.array([*n, 0.]); b = b - H / 2; q0 = np.asarray(c, float)
    if rond_: k = np.hypot(a, b) < L / 2; F = F[k[F].all(1)]
    p = q0 + a[:, None] * t + b[:, None] * np.array([0, 0, 1.]); e = saillie + (h - prof if creux else h) - pas(fb(p, 2.8, 64), .14, .34) * prof * .9 + fb(p, 9, 65) * .005 + bruit(p, 36, 66) * .0016
    if creux: k = (np.maximum(np.abs(a) / (L / 2), np.abs(b) / (H / 2)) + fb(p, 5, 67) * .30); e = e - pas(k, .72, .86) * (saillie + .03); m = maille("enduit", p + n * e[:, None], F, mt, loc=p, end=np.full(len(p), .55), coul=np.full(len(p), .45)); return
    if not rond_: T = Tas(); T.bloc(q0 + n * (saillie / 2 - .05), (L + .05, .10 + saillie * .7, H + .05), (0, 0, math.atan2(t[1], t[0])), .014, .008, 3., .008, fin=13); T.pose("plaque", mt)
    else:
        o = tour([(L / 2 * .999, 0), (L / 2, saillie * .4), (L / 2 * .99, saillie * .85)] + ([(.01, saillie + prof * .5)] if LEG else []), mt, (0, 0, 0), 90, .002, 3, 0); V = np.zeros(len(o.data.vertices) * 3, np.float32); o.data.vertices.foreach_get("co", V); V = V.reshape(-1, 3); V = q0 + V[:, :1] * t + V[:, 1:2] * np.array([0, 0, 1.]) + V[:, 2:3] * n; o.data.vertices.foreach_set("co", V.astype(np.float32).ravel()); o.data.update()
    if not (LEG and rond_): maille("face", p + n * e[:, None], F, mt, loc=p, coul=np.full(len(p), .5))
signe("chancel", (9.78, LY, 1.34), (0, -1), 1.08, .756, .030, 560, 390, CUVE, saillie=.05); signe("croix", (PO, -LY, 2.40), (0, 1), .44, .44, .026, 240, 240, CUVE, True, saillie=.06); signe("poisson", (3.0, -LY, 1.30), (0, 1), .62, .427, .011, 420, 290, MORT, creux=True, saillie=.034); signe("chrisme", (LX, 4.62, 1.30), (-1, 0), .78, .78, .034, 400, 400, MARBRE, True, saillie=.07)
# LA BRÈCHE : des pierres écroulées, le boyau noir derrière
T = Tas()
for i in range(210): x = LX + .35 - R.uniform(0, 2.3) * R.random(); y = R.gauss(0, .72); s = R.uniform(.07, .42) * (1 if i % 3 else 1.35); T.bloc((x, y, niveau(18, 0) + max(0, .72 - (LX + .3 - x) * .55) * R.uniform(.1, 1.) - abs(y) * .12 + s * .2), (s, s * R.uniform(.6, 1.), s * R.uniform(.5, .9)), (R.uniform(0, 3), R.uniform(0, 3), R.uniform(0, 3)), s * .12, s * .08, 2.5, .12)
T.pose("eboulis", GROS); k, nb = (16, 18) if LEG else (60, 70); P = []
for i in range(nb): u = i / (nb - 1); cx, cy, cz, r = LX + .4 + u * 9, 1.4 * math.sin(u * 2.6), -.15 - 1.6 * u, 1.3 - .35 * u; an = np.linspace(0, 2 * math.pi, k, endpoint=False); q = np.stack([np.full(k, cx), cy + r * np.cos(an), cz + r * 1.15 * np.sin(an)], 1); e = fb(q, 1.1) * .42 + np.abs(fb(q, 3.5)) * .25; q[:, 1] += np.cos(an) * e; q[:, 2] += np.sin(an) * e; P.append(q)
maille("boyau", np.concatenate(P), [(i * k + j, i * k + (j + 1) % k, (i + 1) * k + (j + 1) % k, (i + 1) * k + j) for i in range(nb - 1) for j in range(k)], GROS)
# ── CE QUI EST TOMBÉ : éclats, cailloux, plâtras au pied des murs et des piles ; des pierres rangées par les fouilleurs
T = Tas(); G2 = Tas()
for i in range(5200):
    c = R.random()
    if c < .42: x, y = R.uniform(-.3, LX), R.choice((-1, 1)) * (LY - abs(R.gauss(0, .30)))
    elif c < .70: a, b = R.choice(COL); t = R.uniform(0, 6.28); d = .42 + abs(R.gauss(0, .22)); x, y = a + d * math.cos(t), b + d * math.sin(t)
    elif c < .82: t = R.uniform(0, 6.28); d = RR - abs(R.gauss(0, .3)); x, y = RO[0] + d * math.cos(t), RO[1] + d * math.sin(t)
    else: x, y = R.uniform(0, LX), R.uniform(-LY, LY)
    if FX(x, y) < .08: continue
    s = R.uniform(.010, .030) if i % 9 else R.uniform(.035, .10); (T if i % 3 else G2).bloc((x, y, niveau(x, y) + .008 + s * .22 + (.045 * max(0, 1 - (LY - abs(y)) / .3) if abs(y) < LY else 0)), (s, s * R.uniform(.5, 1.), s * R.uniform(.35, .8)), (R.uniform(-.5, .5), R.uniform(-.5, .5), R.uniform(0, 3)), s * .12, s * .08, 1.5, .12)
for i in range(16): x = 14.0 + (i % 4) * .34 + R.uniform(-.03, .03); T.bloc((x, 6.7 + R.uniform(-.05, .05), .10 + (i // 4) * .19), (R.uniform(.24, .33), .34, .18), (R.gauss(0, .03), R.gauss(0, .03), R.gauss(0, .08)), .02, .014, 2.5)
T.pose("eclats", GROS); G2.pose("platras", MORT)
# LES TOILES D'ARAIGNÉE : dans l'angle des arcs, lourdes de poussière
SOIE = bpy.data.materials.new("soie"); SOIE.use_nodes = True; b = SOIE.node_tree.nodes["Principled BSDF"]; b.inputs["Base Color"].default_value = (.34, .31, .27, 1); b.inputs["Roughness"].default_value = 1; b.inputs["Alpha"].default_value = .55
def toile(c, u, v, s, n=13):                         # une nappe déchirée tendue entre deux arêtes, `u` et `v`
    if JEU: return
    c, u, v = (np.array(q, float) for q in (c, u, v)); ry = [c + (u * math.cos(t) + v * math.sin(t)) * s * R.uniform(.7, 1.15) for t in np.linspace(.03, math.pi / 2 - .03, n)]; w = lambda i, r: c + (ry[i] - c) * r + np.array([0, 0, -.05 * s * math.sin(r * 3.14)])
    for i in range(n): tube([tuple(w(i, r)) for r in np.linspace(.02, 1, 7)], .0007, SOIE, k=4)
    for r in np.linspace(.12, .95, 15):
        for i in range(n - 1):
            if R.random() < .80: a, b = w(i, r), w(i + 1, r + R.uniform(-.02, .02)); tube([tuple(a), tuple((a + b) / 2 - (0, 0, .022 * r * s * R.uniform(.6, 2))), tuple(b)], .0006, SOIE, k=4)
for x, y, sx, sy in ((3, -1.5, 1, 1), (3, 1.5, -1, -1), (6, -1.5, -1, 1), (3, -4.5, 1, 1), (6, 1.5, 1, -1), (12, -1.5, -1, 1), (18, -4.5, 1, -1)): toile((x + sx * .33, y + sy * .10, NAI + .06 + .02), (sx * .30, 0, .55), (sx * .05, sy * .55, -.05), .62)
for i in range(0 if JEU else 26): x, y = R.choice(COL); a = R.uniform(0, 6.28); z = NAI + R.uniform(.0, .06); h = R.uniform(.08, .30); X_, Y_ = x + .40 * (1 if math.cos(a) > 0 else -1), y + .38 * math.sin(a); tube([(X_, Y_, z - .10), (X_ + .012, Y_ + .006, z - .10 - h * .5), (X_ + .004, Y_ + .014, z - .10 - h)], lambda t: .0016 * (1 - .6 * t), SOIE, k=4)
# ── LA LUMIÈRE : des flaques chaudes, et du noir entre elles
def lampe(ty, p, w, c, vers=None, **q):
    l = bpy.data.lights.new("l", ty); l.energy = w; l.color = c; [setattr(l, a, b) for a, b in q.items()]; o = bpy.data.objects.new("l", l); o.location = p; sc.collection.objects.link(o); o.visible_camera = False
    if vers: o.rotation_euler = (Vector(vers) - Vector(p)).to_track_quat('-Z', 'Y').to_euler()
    return o
AMB = (1., .74, .48); mo = bpy.data.worlds.new("m"); sc.world = mo; mo.use_nodes = True; mo.node_tree.nodes["Background"].inputs[1].default_value = 0.
cd = bpy.data.cameras.new("c"); cam = bpy.data.objects.new("c", cd); sc.collection.objects.link(cam); sc.camera = cam; p, v, f = VUES[VUE]; cam.location = p; cam.rotation_euler = (Vector(v) - Vector(p)).to_track_quat('-Z', 'Y').to_euler(); cd.lens = f; cd.clip_start = .02
if VUE == "pano": cd.type = 'PANO'; (setattr(cd, "panorama_type", 'EQUIRECTANGULAR') if hasattr(cd, "panorama_type") else setattr(cd.cycles, "panorama_type", 'EQUIRECTANGULAR'))
if not NUIT:
    for x, y, vx, vy, vz, w in ((3.5, -2.25, 3.0, -1.5, 2.5, 30), (2.25, .95, 3., 1.5, 1.9, 5), (2.2, -2.1, 3., -1.5, 1.8, 4.5), (6.5, 2.3, 6.0, 1.5, 2.6, 34), (8.0, 2.9, 8.6, 1.5, 2.9, 44), (12.5, -2.2, 12., -1.5, 2.6, 34), (3.4, 5.3, 3., 4.5, 2.6, 26), (6.5, -5.3, 6., -4.5, 2.6, 26), (12.6, -5.4, 12., -4.5, 2.7, 30), (15.6, 3.2, 15.2, 4.5, 2.8, 17), (18.5, -2.2, 18., -1.5, 2.5, 34), (18.5, 2.3, 18., 1.5, 2.5, 26), (1.1, 4.3, 2.3, 3.4, .5, 18), (16.3, -5.3, 17.8, -6.3, .4, 15), (20.5, 1.1, 20.9, -.2, 1.7, 20), (17.9, 5.6, 17.6, 6.9, .8, 14), (3.9, -5.7, 3.6, -7.2, 1.2, 16), (9.5, 6.35, 9.78, 7.5, 1.30, 11), (20.0, 4.9, 21., 4.6, 1.2, 11)): lampe('SPOT', (x, y, niveau(x, y) + .10), w * 15, AMB, (vx, vy, vz), spot_size=1.35, spot_blend=.9, shadow_soft_size=.05)
    fl = bpy.data.materials.new("f"); fl.use_nodes = True; fl.node_tree.nodes["Principled BSDF"].inputs["Emission Color"].default_value = (1., .50, .15, 1); fl.node_tree.nodes["Principled BSDF"].inputs["Emission Strength"].default_value = 40
    for q in NI: lampe('POINT', (q, -LY - .55, .72), 40, (1., .52, .20), shadow_soft_size=.03); bpy.ops.mesh.primitive_uv_sphere_add(radius=.022, location=(q, -LY - .55, .66)); o = bpy.context.object; o.scale.z = 1.9; o.data.materials.append(fl); o.visible_camera = not JEU
    [lampe('AREA', (x, y, 2.9), 1.5, (.72, .80, 1.), (x, y, 0), size=1.6) for x in np.arange(1.5, 21, 3) for y in (-6, -3., 0, 3., 6)]      # à peine de quoi lire le noir
    x0, x1, y0, y1, zf = FOSSES[0]; lampe('AREA', (x1 - .95, y0 + .42, -.20), 14, (1., .86, .68), (x1 - 1.0, y0 + 1.2, zf), size=.9, shape='RECTANGLE', size_y=.08); lampe('AREA', (x1 - .42, y0 + 1., -.20), 8, (1., .86, .68), (x1 - 1.1, y0 + 1., zf), size=.9, shape='RECTANGLE', size_y=.08); lampe('SPOT', (x0 + 2.05, y0 + .25, zf + .62), 26, (1., .80, .58), (x1 - .8, y0 + 1.1, zf), spot_size=2.2, spot_blend=.9, shadow_soft_size=.05); lampe('SPOT', (x0 + .6, y0 + .3, zf + .12), 80, AMB, (x0 + 1.6, y1, zf + .6), spot_size=2.2, spot_blend=.9, shadow_soft_size=.05)
    x0, x1, y0, y1, zf = FOSSES[1]; lampe('SPOT', (x0 + .5, y0 + .3, zf + .15), 160, AMB, (x1, y1, zf + .8), spot_size=2.4, spot_blend=.9, shadow_soft_size=.05); lampe('SPOT', (x1 - .2, y0 + .3, zf + .9), 90, AMB, (x0 + 1., y1, zf + .1), spot_size=2.2, spot_blend=.9, shadow_soft_size=.05)
    if YX and QUELS and set(map(int, QUELS)) <= {7, 24}: lampe('AREA', (ES, LY + 3.7, 4.3), 110, (.80, .89, 1.), (ES, LY - .4, .2), size=1.2); lampe('SPOT', (ES, LY + 3.7, 4.3), 7000, (.74, .86, 1.), (ES, LY - 1.2, 0), spot_size=.36, spot_blend=.8, shadow_soft_size=.5)      # 2026-12-28 — dans l'escalier et à son pied, le jour de la salle brûlait tout (la moitié de l'image d'un blanc pur) : doux sur les murs, et un rai qui passe la porte pour le sol
    else: lampe('AREA', (ES, LY + 3.7, 4.3), 3600, (.74, .86, 1.), (ES, LY - .4, .2), size=1.2)
    lampe('SPOT', (RO[0] + .25, RO[1] + .15, HR + 6.4), 42000, (.86, .93, 1.), (RO[0] - .05, RO[1], ZR), spot_size=.27, spot_blend=.25, shadow_soft_size=.10); lampe('POINT', (RO[0], RO[1], ZR - .40), 26, (.50, .90, .74), shadow_soft_size=.25); [lampe('SPOT', (RO[0] + 3.3 * math.cos(a), RO[1] + 3.3 * math.sin(a), ZR + .10), 130, AMB, (RO[0] + 4.3 * math.cos(a), RO[1] + 4.3 * math.sin(a), ZR + 1.6), spot_size=1.7, spot_blend=.9, shadow_soft_size=.05) for a in (.2, 2.95, 4.2, 5.25)]; lampe('SPOT', (13.55, -9.3, .75), 34, (.95, .92, .85), (13.45, -12., -.5), spot_size=2.3, spot_blend=1., shadow_soft_size=.25)
elif JEU:                                              # LA NUIT DU JEU : une lampe à l'œil, aussi forte de loin que de près, sans ombre
    ld = bpy.data.lights.new("oeil", 'POINT'); ld.energy = 1; ld.shadow_soft_size = 0.; ld.use_nodes = True; N = ld.node_tree.nodes; em = next(q for q in N if q.type == 'EMISSION'); fo = N.new("ShaderNodeLightFalloff"); fo.inputs[0].default_value = 1.; ld.node_tree.links.new(fo.outputs["Constant"], em.inputs["Strength"]); TORCHE = bpy.data.objects.new("oeil", ld); sc.collection.objects.link(TORCHE)
else:
    p0 = np.array(p); d = Vector((8.5, .60, .95)) if VUE == "salle" else Vector(v); o0 = (p[0] + .10, p[1] - .10, p[2] - .34); lampe('SPOT', o0, 2600, (1., .90, .74), d, spot_size=.74, spot_blend=.35, shadow_soft_size=.010); lampe('SPOT', o0, 330, (1., .88, .70), d, spot_size=1.55, spot_blend=1., shadow_soft_size=.015); lampe('AREA', (ES, LY + 3.7, 4.3), 16, (.45, .62, 1.), (ES, LY - .4, .2), size=1.2); lampe('SPOT', (25.5, .7, -.6), 2.2, (.45, .75, .95), (21, 0, .2), spot_size=2., spot_blend=1.); lampe('SPOT', (RO[0] + .25, RO[1] + .15, HR + 6.4), 700, (.55, .72, 1.), (RO[0] - .05, RO[1], ZR), spot_size=.27, spot_blend=.25, shadow_soft_size=.10)
    if VUE == "salle": prof = [(.30, 0), (.27, .4), (.21, .92), (.225, 1.2), (.235, 1.33), (.20, 1.42), (.135, 1.49), (.118, 1.55), (.125, 1.62), (.112, 1.71), (.07, 1.78), (.004, 1.81)]; o = tour(prof, FER, (0, 0, 0), 72, .006, 0, 0); q = .70; o.location = (o0[0] + (8.45 - o0[0]) * q, o0[1] + (1.52 - o0[1]) * q, .02); o.scale = (.72, 1., 1.); o.rotation_euler = (0, 0, .22); o.visible_camera = o.visible_diffuse = o.visible_glossy = False      # personne : son ombre seule existe
# L'AIR : un voile qui traîne par nappes, et la poussière en suspens devant l'œil
AIR = not JEU or (YX and not NUIT)
bpy.ops.mesh.primitive_cube_add(size=1, location=(10.4, -5, 1.4)); o = bpy.context.object; o.scale = (24, 27, 12); vm = bpy.data.materials.new("air"); vm.use_nodes = True; N = vm.node_tree.nodes; L = vm.node_tree.links; N.remove(N["Principled BSDF"]); vs = N.new("ShaderNodeVolumeScatter"); vs.inputs["Density"].default_value = .0055 if NUIT else .0085; vs.inputs["Anisotropy"].default_value = .45; L.new(vs.outputs[0], N["Material Output"].inputs["Volume"]); o.data.materials.append(vm)
bpy.ops.mesh.primitive_cone_add(vertices=48, radius1=.92, radius2=.60, depth=5.2, location=(RO[0], RO[1], ZR + 2.80)); o = bpy.context.object; v2 = bpy.data.materials.new("rai"); v2.use_nodes = True; N = v2.node_tree.nodes; L = v2.node_tree.links; N.remove(N["Principled BSDF"]); vs = N.new("ShaderNodeVolumeScatter"); vs.inputs["Density"].default_value = .013; vs.inputs["Anisotropy"].default_value = .2; L.new(vs.outputs[0], N["Material Output"].inputs["Volume"]); o.data.materials.append(v2)
vv = (np.array(v) - np.array(p)); vv /= np.linalg.norm(vv); V, F = [], []; oc = np.array([(1, 0, 0), (-1, 0, 0), (0, 1, 0), (0, -1, 0), (0, 0, 1), (0, 0, -1)], float); of = np.array([(0, 2, 4), (2, 1, 4), (1, 3, 4), (3, 0, 4), (2, 0, 5), (1, 2, 5), (3, 1, 5), (0, 3, 5)])
for i in range(1500): t = R.uniform(1.2, 9); q = np.array(p) + vv * t + np.array([R.gauss(0, 1), R.gauss(0, 1), R.gauss(0, .7)]) * t * .38; V.append(q + oc * R.uniform(.0006, .0013) * (1 + t * .25)); F.append(of + 6 * i)
maille("grains", np.concatenate(V), np.concatenate(F), SOIE)
if not AIR: [bpy.data.objects.remove(o) for o in list(bpy.data.objects) if o.data and getattr(o.data, "materials", None) and o.data.materials and o.data.materials[0].name == "air"]
if JEU: [bpy.data.objects.remove(o) for o in list(bpy.data.objects) if o.data and getattr(o.data, "materials", None) and o.data.materials and o.data.materials[0].name in ("rai", "soie")]      # le rai du puits a sa place dans l'air, pas sur le mur derrière : le jeu le dessine
if JEU: sc.view_layers[0].update(); print("BLOCS", BK, "FACES", sum(len(o.data.polygons) for o in bpy.data.objects if o.type == 'MESH'), "OBJETS", len(bpy.data.objects), flush=True); exec(open(__import__("os").path.join(__import__("os").path.dirname(__import__("os").path.abspath(__file__)), "crypte_jeu.py"), encoding="utf8").read())
sc.render.engine = 'CYCLES'; pr = bpy.context.preferences.addons['cycles'].preferences; pr.compute_device_type = 'METAL'; pr.get_devices(); [setattr(d, "use", True) for d in pr.devices]; sc.cycles.device = 'GPU'; sc.cycles.samples = ECH; sc.cycles.use_denoising = True; sc.cycles.max_bounces = 6; sc.cycles.diffuse_bounces = 4; sc.cycles.volume_bounces = 0; sc.cycles.transparent_max_bounces = 12; sc.cycles.sample_clamp_indirect = 4
sc.render.resolution_x, sc.render.resolution_y = LARG, LARG // 2 if VUE == "pano" else round(LARG * 9 / 16); sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast'; sc.view_settings.exposure = .85 if NUIT else 1.32; sc.render.filepath = f"{D}/{VUE}-{HEURE}-{LARG}.png"; print("TRIANGLES", sum(len(o.data.polygons) for o in bpy.data.objects if o.type == 'MESH') * 2, len(bpy.data.objects), flush=True); bpy.ops.render.render(write_still=True); print("CRYPTE OK", flush=True)
