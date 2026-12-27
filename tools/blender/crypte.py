"""crypte.py — LA CRYPTE, IMAGES TÉMOINS (2026-12-27). docs/chantiers/crypte.md dit pourquoi.
  python3 tools/blender/crypte_reliefs.py <dossier>   puis   Blender -b -P tools/blender/crypte.py -- <dossier> <jour|nuit> <largeur> <échantillons> [vue]
D'après Saint-Seurin (Bordeaux) : colonnes trapues, tombeaux à rinceaux, lumières chaudes qui rasent la pierre, cordes sur leurs poteaux ; et Jouarre : des fûts et des chapiteaux tous différents.
Repère : x vers le fond, y vers la gauche, z en haut, en mètres. Chaque pierre est un bloc à part : c'est l'irrégularité qui fait l'âge."""
import bpy, sys, math, random
import numpy as np
from mathutils import Vector
A = sys.argv[sys.argv.index("--") + 1:]; D, HEURE, LARG, ECH = A[0], A[1], int(A[2]), int(A[3]); VUE = A[4] if len(A) > 4 else "salle"; NUIT = HEURE == "nuit"
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; rng = np.random.default_rng(11); R = random.Random(5)
# ── le bruit, en tableaux : un treillis de valeurs, adouci
def bruit(p, f, g=0):
    q = p * f + 57.3 * (g + 1); i = np.floor(q).astype(np.int64); u = q - i; u = u * u * (3 - 2 * u)
    def h(a, b, c): n = (a * 374761393 + b * 668265263 + c * 2147483647 + g * 1274126177) & 0xffffffff; n = ((n ^ (n >> 13)) * 1274126177) & 0xffffffff; return ((n ^ (n >> 16)) & 0xffffff) / 0xffffff
    x, y, z = i.T; s = 0
    for a in (0, 1):
        for b in (0, 1):
            for c in (0, 1): s = s + h(x + a, y + b, z + c) * (u[:, 0] if a else 1 - u[:, 0]) * (u[:, 1] if b else 1 - u[:, 1]) * (u[:, 2] if c else 1 - u[:, 2])
    return s * 2 - 1
fb = lambda p, f, g=0: bruit(p, f, g) * .55 + bruit(p, f * 2.1, g + 1) * .3 + bruit(p, f * 4.3, g + 2) * .15
def maille(nom, V, F, mat, doux=True, coul=None, uv=None):
    V = np.asarray(V, np.float32); F = np.asarray(F, np.int32); m = bpy.data.meshes.new(nom); m.vertices.add(len(V)); m.vertices.foreach_set("co", V.ravel()); k = F.shape[1]; m.loops.add(F.size); m.loops.foreach_set("vertex_index", F.ravel()); m.polygons.add(len(F)); m.polygons.foreach_set("loop_start", np.arange(0, F.size, k)); m.polygons.foreach_set("loop_total", np.full(len(F), k)); m.update(calc_edges=True)
    if doux: m.polygons.foreach_set("use_smooth", np.ones(len(F), bool))
    if coul is not None: a = m.attributes.new("teinte", 'FLOAT', 'POINT'); a.data.foreach_set("value", np.asarray(coul, np.float32))
    if uv is not None: l = m.uv_layers.new(name="uv"); l.data.foreach_set("uv", np.asarray(uv, np.float32)[F.ravel()].ravel())
    m.validate(); o = bpy.data.objects.new(nom, m); sc.collection.objects.link(o); m.materials.append(mat); return o
def grille(nu, nv): i, j = np.meshgrid(np.arange(nu), np.arange(nv), indexing="ij"); k = (i * (nv + 1) + j).ravel(); return np.stack([k, k + nv + 1, k + nv + 2, k + 1], 1)
# ── les matières
def mat(nom, c1, c2, c3, rug=.86, grain=1., humide=0., image=None, metal=0.):
    m = bpy.data.materials.new(nom); m.use_nodes = True; N = m.node_tree.nodes; L = m.node_tree.links; b = N["Principled BSDF"]; g = N.new("ShaderNodeNewGeometry")
    def no(e, d=6, r=.62): t = N.new("ShaderNodeTexNoise"); t.inputs["Scale"].default_value = e; t.inputs["Detail"].default_value = d; t.inputs["Roughness"].default_value = r; L.new(g.outputs["Position"], t.inputs["Vector"]); return t.outputs["Fac"]
    def ra(v, a, z, x=0., y=1.): t = N.new("ShaderNodeMapRange"); t.inputs[1].default_value, t.inputs[2].default_value, t.inputs[3].default_value, t.inputs[4].default_value = a, z, x, y; L.new(v, t.inputs[0]); return t.outputs[0]
    def me(f, a, z, mode='MIX'):
        t = N.new("ShaderNodeMix"); t.data_type = 'RGBA'; t.blend_type = mode; L.new(f, t.inputs[0]) if not isinstance(f, float) else setattr(t.inputs[0], "default_value", f)
        for i, q in ((6, a), (7, z)): (L.new(q, t.inputs[i]) if not isinstance(q, tuple) else setattr(t.inputs[i], "default_value", (*q, 1)))
        return t.outputs[2]
    at = N.new("ShaderNodeAttribute"); at.attribute_name = "teinte"; col = me(ra(no(.9), .35, .65), c1, c2); col = me(ra(no(3.7, 8), .52, .70), col, c3)
    if image: t = N.new("ShaderNodeTexImage"); t.image = bpy.data.images.load(image); u = N.new("ShaderNodeUVMap"); u.uv_map = "uv"; L.new(u.outputs[0], t.inputs[0]); col = me(ra(no(5.), .45, .80, 0, .30), t.outputs[0], (.24, .19, .14))
    col = me(1., col, me(ra(at.outputs["Fac"], 0, 1), (.62, .60, .58), (1.18, 1.12, 1.02)), 'MULTIPLY'); col = me(ra(g.outputs["Pointiness"], .47, .53, 0, 1), me(.75, col, (.10, .075, .05)), col)      # la crasse dans les creux
    col = me(ra(no(26, 4), .3, .7), me(.28, col, (.12, .09, .06)), col); sep = N.new("ShaderNodeSeparateXYZ"); L.new(g.outputs["Position"], sep.inputs[0]); rg = ra(no(14), .3, .7, rug - .10, min(1, rug + .08))
    if humide: ma = N.new("ShaderNodeMath"); ma.operation = 'MULTIPLY'; L.new(ra(sep.outputs[2], .75, -.5), ma.inputs[0]); L.new(ra(no(1.6, 5), .42, .60), ma.inputs[1]); mo = N.new("ShaderNodeMath"); mo.operation = 'MULTIPLY'; L.new(ma.outputs[0], mo.inputs[0]); mo.inputs[1].default_value = humide; col = me(mo.outputs[0], col, me(.6, col, (.045, .055, .028))); x = N.new("ShaderNodeMix"); L.new(mo.outputs[0], x.inputs[0]); L.new(rg, x.inputs[2]); x.inputs[3].default_value = .22; rg = x.outputs[0]
    L.new(col, b.inputs["Base Color"]); L.new(rg, b.inputs["Roughness"]); b.inputs["Metallic"].default_value = metal; pr = None
    for e, f, d in ((9, .55, .035), (42, .5, .010), (160, .5, .0035)): bu = N.new("ShaderNodeBump"); bu.inputs["Strength"].default_value = f * grain; bu.inputs["Distance"].default_value = d; L.new(no(e, 8, .7), bu.inputs["Height"]); (L.new(pr, bu.inputs["Normal"]) if pr else None); pr = bu.outputs[0]
    L.new(pr, b.inputs["Normal"]); return m
PIERRE = mat("pierre", (.50, .37, .23), (.40, .29, .18), (.58, .46, .31), humide=.9); GROS = mat("gros", (.43, .34, .23), (.33, .26, .175), (.52, .42, .29), humide=.8); SOL = mat("sol", (.34, .265, .18), (.26, .20, .14), (.42, .33, .23), .70, humide=1.); TERRE = mat("terre", (.15, .105, .065), (.105, .072, .045), (.20, .15, .10), .95, 2.2, .6)
ENDUIT = mat("enduit", (.54, .42, .28), (.40, .30, .20), (.24, .185, .125), grain=1.5); MARBRE = mat("marbre", (.60, .55, .47), (.50, .46, .40), (.36, .34, .32), .48, .35); ROSE = mat("rose", (.42, .24, .175), (.34, .185, .14), (.52, .35, .27), .50, .4); GRIS = mat("gris", (.27, .26, .245), (.20, .195, .19), (.35, .335, .31), .62, .6); CUVE = mat("cuve", (.55, .45, .32), (.46, .37, .255), (.62, .53, .40), .72, .55)
ROMAIN = mat("romain", (.44, .25, .165), (.36, .19, .125), (.50, .33, .22), humide=.6); MOSA = mat("mosa", (0, 0, 0), (0, 0, 0), (0, 0, 0), .42, .4, image=f"{D}/mosaique.png"); FER = mat("fer", (.035, .032, .030), (.05, .045, .04), (.09, .06, .04), .45, .2, metal=.8); BOIS = mat("bois", (.17, .10, .055), (.12, .07, .04), (.22, .14, .08), .75, .8); CORDE = mat("corde", (.33, .045, .035), (.25, .03, .03), (.40, .08, .05), .85, .3); LAITON = mat("laiton", (.62, .42, .15), (.55, .36, .12), (.70, .50, .22), .30, .1, metal=1.)
# ── LES BLOCS : un cube aux arêtes usées, son bruit à lui ; des milliers dans une seule maille
n = 7; t = np.linspace(-1, 1, n + 1); a, b = np.meshgrid(t, t, indexing="ij"); a, b = a.ravel(), b.ravel(); o1 = np.ones_like(a); FA = [(o1, a, b), (-o1, b, a), (b, o1, a), (a, -o1, b), (a, b, o1), (b, a, -o1)]
CV = np.concatenate([np.stack(f, 1) for f in FA]); CF = np.concatenate([grille(n, n) + k * (n + 1) ** 2 for k in range(6)])
class Tas:
    def __init__(s): s.V, s.F, s.C, s.n = [], [], [], 0
    def bloc(s, c, d, rot=(0, 0, 0), usure=.022, bosse=.012, ray=None):
        d = np.asarray(d, float) / 2; r = min(usure, d.min() * .8); p = CV * d; q = np.clip(p, -(d - r), d - r); v = p - q; l = np.linalg.norm(v, axis=1, keepdims=True); nn = v / np.maximum(l, 1e-6); o = rng.random(3) * 50; e = fb(p + o, 3.2) * bosse + fb(p + o, 11) * bosse * .45; coin = (np.abs(CV) > .9).sum(1) >= 2; e = e - coin * np.maximum(0, fb(p + o, 5, 3)) * usure * 1.6; p = q + nn * (r + e)[:, None]
        cx, cy, cz = np.cos(rot); sx, sy, sz = np.sin(rot); M = np.array([[cz, -sz, 0], [sz, cz, 0], [0, 0, 1]]) @ np.array([[cy, 0, sy], [0, 1, 0], [-sy, 0, cy]]) @ np.array([[1, 0, 0], [0, cx, -sx], [0, sx, cx]]); s.V.append(p @ M.T + np.asarray(c)); s.F.append(CF + s.n); s.n += len(CV); s.C.append(np.full(len(CV), rng.random()))
    def pose(s, nom, m): return maille(nom, np.concatenate(s.V), np.concatenate(s.F), m, coul=np.concatenate(s.C)) if s.V else None
def mur(T, p0, p1, z0, z1, ep, h=.26, l=.46, trou=None, zt=None):          # un mur appareillé de p0 à p1 ; `trou(u, z)` : là où il n'y a rien
    p0, p1 = np.array(p0, float), np.array(p1, float); L = np.linalg.norm(p1 - p0); dv = (p1 - p0) / L; an = math.atan2(dv[1], dv[0]); z = z0; j = 0
    while z < z1 - .05:
        hh = min(h * R.uniform(.72, 1.28), z1 - z); u = -R.uniform(0, l * .6)
        while u < L:
            w = l * R.uniform(.6, 1.45); a0, a1 = max(u, 0), min(u + w, L); u += w
            if a1 - a0 < .06 or (trou and trou((a0 + a1) / 2, z + hh / 2)): continue
            c = p0 + dv * (a0 + a1) / 2; T.bloc((c[0], c[1], z + hh / 2), (a1 - a0 - .014, ep * R.uniform(.92, 1.08), hh - .014), (0, R.uniform(-.008, .008), an + R.uniform(-.012, .012)))
        z += hh; j += 1
def arc(T, c, axe, r, z, prof, haut=.24, n=13, a0=0, a1=math.pi):          # un arc de claveaux ; `axe` : le sens où il enjambe
    for k in range(n):
        t = a0 + (k + .5) / n * (a1 - a0); q = r + haut / 2; u, w = q * math.cos(t), q * math.sin(t); p = (c[0] + u, c[1], z + w) if axe == "x" else (c[0], c[1] + u, z + w); lo = (a1 - a0) / n * q - .012; T.bloc(p, (haut * R.uniform(.95, 1.08), prof, lo) if axe == "x" else (prof, haut * R.uniform(.95, 1.08), lo), (0, -t, 0) if axe == "x" else (t, 0, 0), .016, .008)
# ── LE PLAN
LX, LY, NAI, FL = 15., 4.55, 2.02, 1.28; COL = [(x, y) for x in (3, 6, 9, 12) for y in (1.5, -1.5)]; FOND = (9, 1.5); FOSSE = (4.05, 7.95, -.95, .95, -1.20)
def niveau(x, y): return -.17 * sum(1 for q in (10.2, 10.62, 11.04) if x > q)      # trois marches usées vers les tombeaux
# LE SOL : des dalles de toutes tailles, affaissées, basculées ; il en manque, et c'est la terre
T = Tas(); T2 = Tas()
def dalles(x0, x1, y0, y1):
    if (x1 - x0) > 1.05 or (y1 - y0) > .95 or ((x1 - x0) * (y1 - y0) > .55 and R.random() < .75):
        if (x1 - x0) > (y1 - y0): m = x0 + (x1 - x0) * R.uniform(.36, .64); dalles(x0, m, y0, y1); dalles(m, x1, y0, y1)
        else: m = y0 + (y1 - y0) * R.uniform(.36, .64); dalles(x0, x1, y0, m); dalles(x0, x1, m, y1)
        return
    cx, cy = (x0 + x1) / 2, (y0 + y1) / 2; ux, uy = max(FOSSE[0] - cx, cx - FOSSE[1]), max(FOSSE[2] - cy, cy - FOSSE[3])
    if max(ux, uy) < .06: return
    man = bruit(np.array([[cx, cy, 0.]]), .62, 9)[0]
    if man > .42 or (man > .25 and R.random() < .5) or R.random() < .035: return
    af = .035 * bruit(np.array([[cx, cy, 3.]]), .5, 4)[0] - .05 * math.exp(-(cy + 2.6) ** 2 / .5); T.bloc((cx, cy, niveau(cx, cy) - .07 + af + R.uniform(-.014, .014)), (x1 - x0 - R.uniform(.012, .04), y1 - y0 - R.uniform(.012, .04), .15), (R.gauss(0, .022), R.gauss(0, .022), R.gauss(0, .014)), .03, .013)
for x0, x1 in ((-.6, 10.2), (10.62 - .42, 10.62), (10.62, 11.04), (11.04, LX)):
    y = -LY
    while y < LY: y1 = min(LY, y + 1.52); xx = x0; [None for _ in ()]; dalles(x0, x1, y, y1); y = y1
T.pose("dalles", SOL)
nx, ny = 380, 230; X, Y = np.meshgrid(np.linspace(-1, LX + .5, nx + 1), np.linspace(-LY - .3, LY + .3, ny + 1), indexing="ij"); X, Y = X.ravel(), Y.ravel(); P = np.stack([X, Y, 0 * X], 1); Z = -.055 + fb(P, 1.4) * .05 + fb(P, 6) * .018 + np.maximum(0, fb(P, 13, 5)) * .02 - .17 * ((X > 10.2).astype(float) + (X > 10.62) + (X > 11.04)); dd = np.maximum(np.maximum(FOSSE[0] - X, X - FOSSE[1]), np.maximum(FOSSE[2] - Y, Y - FOSSE[3])) + fb(P, 2.3) * .07; Z = np.where(dd < 0, FOSSE[4] - .02 + fb(P, 2) * .05 + fb(P, 9) * .02, Z); maille("terre", np.stack([X, Y, Z], 1), grille(nx, ny), TERRE)
# LA FOSSE : ses parois de terre et de murs romains, la mosaïque au fond, une échelle
x0, x1, y0, y1, zf = FOSSE; mur(T2, (x0, y0 - .05), (x1, y0 - .05), zf, -.85, .22, .11, .17); mur(T2, (x1 + .05, y0), (x1 + .05, y1), zf, -.62, .22, .11, .17); mur(T2, (x0, y1 + .05), (x1, y1 + .05), zf, -1.0, .22, .11, .17); mur(T2, (x0 + 1.75, y0), (x0 + 1.75, y0 + 1.15), zf, zf + .50, .24, .11, .17); T2.pose("romain", ROMAIN)
m = 90; g = np.linspace(0, 1, m + 1); U, W = np.meshgrid(g, g, indexing="ij"); U, W = U.ravel(), W.ravel(); q = np.stack([x1 - .04 - 1.86 * (1 - U), y0 + .02 + W * 1.86, 0 * U], 1); q[:, 2] = zf + .045 + fb(q, 1.6) * .03; maille("mosaique", q, grille(m, m), MOSA, uv=np.stack([U, W], 1))
def tube(P, r, mt, nom="tube", k=10):
    P = [Vector(p) for p in P]; V, F = [], []
    for i, p in enumerate(P):
        d = (P[min(i + 1, len(P) - 1)] - P[max(i - 1, 0)]).normalized(); u = d.cross(Vector((0, 0, 1)) if abs(d.z) < .9 else Vector((1, 0, 0))).normalized(); w = d.cross(u); rr = r(i / (len(P) - 1)) if callable(r) else r; V += [tuple(p + (u * math.cos(a) + w * math.sin(a)) * rr) for a in np.linspace(0, 2 * math.pi, k, endpoint=False)]
    for i in range(len(P) - 1): F += [(i * k + j, i * k + (j + 1) % k, (i + 1) * k + (j + 1) % k, (i + 1) * k + j) for j in range(k)]
    return maille(nom, V, F, mt)
for s in (-.19, .19): tube([(x0 + .42, y1 - .42 + s, zf), (x0 + .02, y1 - .34 + s, .62)], .026, BOIS)
for k in range(8): u = (k + .6) / 8.4; tube([(x0 + .42 - .40 * u, y1 - .42 - .22 + .08 * u, zf + 1.82 * u), (x0 + .42 - .40 * u, y1 - .42 + .22 + .08 * u, zf + 1.82 * u)], .017, BOIS)
# LES CORDES
def corde(P):
    for x, y in P:
        z = niveau(x, y); tube([(x, y, z - .01), (x, y, z + .02), (x, y, z + .035)], lambda t: .15 - .05 * t, FER, k=24); tube([(x, y, z + .02), (x, y, z + .92)], .019, LAITON, k=14); bpy.ops.mesh.primitive_uv_sphere_add(radius=.036, location=(x, y, z + .945)); bpy.context.object.data.materials.append(LAITON); bpy.ops.object.shade_smooth()
    for (xa, ya), (xb, yb) in zip(P, P[1:]): L = math.hypot(xb - xa, yb - ya); za, zb = niveau(xa, ya), niveau(xb, yb); tube([(xa + (xb - xa) * u, ya + (yb - ya) * u, .88 + za + (zb - za) * u - .17 * L * .6 * 4 * u * (1 - u)) for u in np.linspace(0, 1, 26)], .0165, CORDE)
corde([(3.72, -1.18), (5.1, -1.2), (6.6, -1.2), (8.25, -1.18)]); corde([(3.72, 1.18), (5.1, 1.2), (6.6, 1.2)]); corde([(3.72, -1.18), (3.70, 0.), (3.72, 1.18)]); corde([(11.2, -2.55), (12.3, -2.6), (13.4, -2.55), (14.4, -2.6)])
# ── LES COLONNES : douze fûts, aucun pareil ; des chapiteaux à feuilles
def tour(prof, mt, c, k=72, bosse=.006, g=0):
    V = []; A2 = np.linspace(0, 2 * math.pi, k, endpoint=False)
    for r, z in prof:
        rr = r(A2, z) if callable(r) else np.full(k, r); V.append(np.stack([rr * np.cos(A2), rr * np.sin(A2), np.full(k, z)], 1))
    V = np.concatenate(V); o = np.array([[c[0] * 3.1, c[1] * 5.7, g]]); l = np.linalg.norm(V[:, :2], axis=1, keepdims=True) + 1e-6; V[:, :2] += V[:, :2] / l * (fb(V + o, 4) * bosse * 1.6 + fb(V + o, 14) * bosse * .8 - np.maximum(0, fb(V + o, 2.2, 6) - .35) * .05)[:, None]; F = [(i * k + j, i * k + (j + 1) % k, (i + 1) * k + (j + 1) % k, (i + 1) * k + j) for i in range(len(prof) - 1) for j in range(k)]; return maille("tour", V + np.array([c]), F, mt)
def feuilles(c, z0, h, r0, nb, w0, dec, mt, sort=.10):
    V, F, n0 = [], [], 0; nu, nv = 30, 40; u, v = np.meshgrid(np.linspace(-1, 1, nu + 1), np.linspace(0, 1, nv + 1), indexing="ij"); u, v = u.ravel(), v.ravel()
    for k in range(nb):
        an = (k + dec) / nb * 2 * math.pi + R.uniform(-.03, .03); ca = R.random() < .14; w = w0 * (.70 + .55 * np.sin(np.clip(v * 1.15, 0, 1) * math.pi) ** .8) * (1 - .30 * v) * (1 + .24 * (np.abs(np.sin(v * 4.5 * math.pi)) ** .6 - .6)) * (1 - .75 * np.clip((v - .86) / .14, 0, 1) ** 2); cu = np.clip((v - .60) / .40, 0, 1); th = cu * (1.1 if ca else 2.5); r = r0 + .012 + .040 * np.minimum(v, .6) + sort * .42 * (1 - np.cos(th)) + .022 * (1 - np.abs(u)) ** 2 - .013 * np.abs(np.sin((np.abs(u) * 2.2 - v * 2.6) * math.pi)) ** .5 * np.minimum(1, np.abs(u) * 4) - .012 * np.exp(-(np.abs(u) / .07) ** 2) - .03 * u * u; z = z0 + h * np.minimum(v, .6) * 1.25 + sort * .42 * np.sin(th); t = an + u * w / (r0 + .05)
        for ep in (0, -.022): V.append(np.stack([c[0] + (r + ep) * np.cos(t), c[1] + (r + ep) * np.sin(t), z], 1)); F.append(grille(nu, nv) + n0); n0 += len(u)
    maille("feuilles", np.concatenate(V), np.concatenate(F), mt)
def colonne(x, y, k):
    z0 = niveau(x, y); mf = (MARBRE, ROSE, GRIS, MARBRE, GRIS, ROSE, MARBRE, GRIS)[k % 8]; soc = (.16, .34, .12, .44, .2, .14, .3, .18)[k % 8]; TB.bloc((x, y, z0 + soc / 2 - .03), (.70, .68, soc + .06), (0, 0, R.uniform(-.04, .04)), .035, .014); z = z0 + soc; tour([(.33, z - .01), (.345, z + .03), (.335, z + .07), (.27, z + .09), (.255, z + .115), (.275, z + .14), (.29, z + .165), (.275, z + .19), (.235, z + .205)], MARBRE, (x, y, 0), g=k); zc = NAI - .66
    fu = [lambda a, q: np.full_like(a, .205), lambda a, q: .205 + 0 * a, lambda a, q: .215 - .020 * np.abs(np.sin(a * 10)) ** .5, lambda a, q: .205 + .022 * np.cos(4 * a + q * 7), lambda a, q: .200 / np.maximum(np.abs(np.cos((a % (math.pi / 4)) - math.pi / 8)), .93), lambda a, q: .195 + 0 * a, lambda a, q: .205 + .016 * np.cos(14 * a + q * 9), lambda a, q: .21 + 0 * a][k % 8]
    tour([((lambda a, q, f=fu: f(a, q) * (1.05 - .11 * (q - z) / 1.3)), q) for q in np.linspace(z + .20, zc, 46)], mf, (x, y, 0), 160 if k % 8 in (2, 6) else 96, .007, k); tour([(.20, zc - .02), (.235, zc + .01), (.235, zc + .035), (.195, zc + .06), (.198, zc + .27), (.222, zc + .40), (.30, zc + .475)], MARBRE, (x, y, 0), g=k + 3)
    feuilles((x, y), zc + .05, .25, .205, 8, .112, 0, MARBRE, .125); feuilles((x, y), zc + .13, .34, .222, 8 if k % 2 else 6, .115, .5, MARBRE, .15)
    for s in range(4):                                               # les volutes d'angle
        an = math.pi / 4 + s * math.pi / 2; P = []
        for i in range(26): u = i / 25; rr = .058 * (1 - .8 * u); th = -math.pi / 2 + u * 8.5; q = .335 + rr * math.cos(th); P.append((x + q * math.cos(an), y + q * math.sin(an), zc + .425 + rr * math.sin(th)))
        tube([(x + .24 * math.cos(an), y + .24 * math.sin(an), zc + .27)] + P, lambda t: .024 * (1 - .45 * t), MARBRE, k=9)
    TB.bloc((x, y, zc + .515), (.64, .64, .085), (0, 0, 0), .02, .006); TB.bloc((x, y, NAI - .05), (.80, .80, .17), (0, 0, R.uniform(-.015, .015)), .03, .01)
TB = Tas(); k = 0
for x, y in COL:
    if (x, y) != FOND: colonne(x, y, k)
    k += 1
TB.pose("socles", PIERRE)
# LES FONDATIONS DE LA CATHÉDRALE, posées sans ménagement
T = Tas(); z = -.3; j = 0
while z < 3.4:
    h = R.uniform(.42, .60); e = 1.0 - .035 * j
    for sx in (-1, 1):
        for sy in (-1, 1): w = R.uniform(.42, .58); T.bloc((FOND[0] + sx * e * .5, FOND[1] + sy * e * .5, z + h / 2), (e * 1.0 - .012, e - .012, h - .015), (0, 0, R.uniform(-.015, .015)), .045, .024)
    z += h; j += 1
T.pose("fondations", GROS)
# LES ARCS ET LES VOÛTES
T = Tas(); YS = (-LY, -1.5, 1.5, LY); XS = (0, 3, 6, 9, 12, 15)
for x in XS:
    for y0, y1 in zip(YS, YS[1:]): arc(T, (x, (y0 + y1) / 2), "y", (y1 - y0) / 2 - .34, NAI + .03, .46)
for y in (-1.5, 1.5):
    for x0, x1 in zip(XS, XS[1:]): arc(T, ((x0 + x1) / 2, y), "x", (x1 - x0) / 2 - .34, NAI + .03, .46)
[T.bloc((x, y, NAI + .42), (.56, .56, .86), usure=.03) for x, y in COL if (x, y) != FOND]; T.pose("arcs", PIERRE); nu = 46
for x0, x1 in zip(XS, XS[1:]):
    for y0, y1 in zip(YS, YS[1:]):
        u, v = np.meshgrid(np.linspace(0, 1, nu + 1), np.linspace(0, 1, nu + 1), indexing="ij"); u, v = u.ravel(), v.ravel(); f = lambda q: np.sqrt(np.maximum(0, 1 - (2 * q - 1) ** 2)); p = np.stack([x0 + u * (x1 - x0), y0 + v * (y1 - y0), 0 * u], 1); a1, a2 = f(u), f(v); mx = np.maximum(a1, a2); p[:, 2] = NAI + .04 + FL * (mx + .05 * np.exp(-((a1 - a2) / .10) ** 2)) + fb(p, 1.7) * .05 + fb(p, 7) * .016 - np.maximum(0, fb(p, 2.4, 8) - .28) * .10; maille("voute", p, grille(nu, nu), ENDUIT)
# LES MURS : à gauche, l'arcade de l'escalier et son jour ; à droite, des niches ; au fond, la brèche
T = Tas(); esc = lambda u, z: abs(u - 7.5) < .78 and z < 1.45 + math.sqrt(max(0, .78 ** 2 - (u - 7.5) ** 2)); ni = lambda u, z: any(abs(u - q) < .62 and .55 < z < 1.35 + math.sqrt(max(0, .62 ** 2 - (u - q) ** 2)) for q in (1.5, 4.5, 7.5))
mur(T, (-.6, LY + .25), (LX, LY + .25), -.6, 3.5, .5, trou=lambda u, z: esc(u - .6, z)); mur(T, (-.6, -LY - .25), (LX, -LY - .25), -.6, 3.5, .5, trou=lambda u, z: ni(u - .6, z)); mur(T, (-.7, -LY), (-.7, LY), -.2, 3.5, .5)
tn = lambda u, z: math.hypot((u - LY) / 1.12, (z + .35) / 1.75) < 1 + .13 * math.sin(u * 7) + .09 * math.sin(z * 9); mur(T, (LX + .3, -LY), (LX + .3, LY), -.9, 3.5, .6, trou=tn)
arc(T, (7.5, LY + .16), "x", .78, 1.45, .5, .2, 11); [arc(T, (q, -LY - .16), "x", .62, 1.35, .5, .18, 9) for q in (1.5, 4.5, 7.5)]; [T.bloc((LX + .22 + R.uniform(-.12, .1), 1.12 * (1.12 + .13 * R.random()) * .98 * math.cos(a) * 1.0, -.35 + 1.75 * (1.06 + .12 * R.random()) * math.sin(a)), (R.uniform(.3, .55), R.uniform(.2, .42), R.uniform(.16, .30)), (R.uniform(-.5, .5), R.uniform(-.5, .5), R.uniform(-.4, .4)), .05, .03) for a in np.linspace(.12, math.pi - .12, 26)]; T.pose("murs", PIERRE); T = Tas()
for q in (1.5, 4.5, 7.5): mur(T, (q - .8, -LY - .95), (q + .8, -LY - .95), .3, 2.2, .3, .2, .3); T.bloc((q, -LY - .55, .46), (1.5, .8, .18), usure=.03)
for i in range(12): T.bloc((7.5, LY + .42 + i * .30, .10 + i * .185), (1.6, .36, .20), (R.gauss(0, .012), R.gauss(0, .01), 0), .045, .016)
for s in (-1, 1): mur(T, (7.5 + s * .98, LY + .4), (7.5 + s * .98, LY + 4.3), -.2, 5, .35)
T.pose("niches", PIERRE)
# LES TOMBEAUX À RINCEAUX, au fond à droite et un au premier plan à gauche
def relief(nom, L, H, prof, nu, nv):
    im = bpy.data.images.load(f"{D}/{nom}.png"); w, h = im.size; a = np.empty(w * h * 4, np.float32); im.pixels.foreach_get(a); a = a.reshape(h, w, 4)[:, :, 0]; u, v = np.meshgrid(np.linspace(0, 1, nu + 1), np.linspace(0, 1, nv + 1), indexing="ij"); u, v = u.ravel(), v.ravel(); q = a[np.minimum((v * (h - 1)).astype(int), h - 1), np.minimum((u * (w - 1)).astype(int), w - 1)]; return (u - .5) * L, v * H, q * prof, grille(nu, nv)
def tombeau(x, y, an, L=2.1, H=.62, W=.78, ouvert=0.):
    z = niveau(x, y); ca, sa = math.cos(an), math.sin(an); M = np.array([[ca, -sa, 0], [sa, ca, 0], [0, 0, 1]]); q = lambda V: V @ M.T + np.array([x, y, z]); T = Tas(); T.bloc((0, 0, .24 + H / 2), (L - .02, W - .05, H), (0, 0, 0), .02, .008)
    for s in (-.72, .72): T.bloc((s, 0, .11), (.34, W * .9, .24), (0, 0, 0), .03, .012)
    T.V = [q(v) for v in T.V]; T.pose("cuve", CUVE); a, b, c, F = relief("cuve", L, H, .034, 760, 250); p = np.stack([a, -W / 2 - c + .012, .24 + b], 1); p[:, 1] -= fb(p, 6) * .005; maille("face", q(p), F, CUVE)
    a, b, c, F = relief("couvercle", L + .1, 1., .024, 760, 160); G = np.stack([a, 0 * a, 0 * a], 1); v = b; th = .62; y2 = -W / 2 - .05 + v * W * .46; z2 = .24 + H + .10 + v * .25; G[:, 1] = y2 - c * math.sin(th); G[:, 2] = z2 + c * math.cos(th)
    K = Tas(); K.bloc((0, 0, .24 + H + .055), (L + .12, W + .12, .10), usure=.018, bosse=.006); K.bloc((0, .02, .24 + H + .355), (L + .02, .16, .05), usure=.02, bosse=.006); V3 = [(-L / 2 - .05, -W / 2 - .05, .24 + H + .1), (L / 2 + .05, -W / 2 - .05, .24 + H + .1), (L / 2 + .05, -.03, .24 + H + .345), (-L / 2 - .05, -.03, .24 + H + .345), (-L / 2 - .05, W / 2 + .05, .24 + H + .1), (L / 2 + .05, W / 2 + .05, .24 + H + .1), (L / 2 + .05, .06, .24 + H + .345), (-L / 2 - .05, .06, .24 + H + .345)]
    co, si = math.cos(ouvert * .35), math.sin(ouvert * .35); O = np.array([[co, -si, 0], [si, co, 0], [0, 0, 1]]); dp = np.array([ouvert * .12, -ouvert * .16, 0]); oo = lambda V: q(np.asarray(V, float) @ O.T + dp); K.V = [oo(v) for v in K.V]; K.pose("dalle", CUVE); maille("toit", oo(V3), [(4, 7, 6, 5), (0, 4, 5, 1), (3, 2, 6, 7), (0, 3, 7, 4), (1, 5, 6, 2)], CUVE, False); maille("rampant", oo(G), F, CUVE)
tombeau(12.1, -3.75, math.pi); tombeau(14.0, -3.0, -.9, 1.7); tombeau(2.55, 3.35, 0., 2.1, .60, .76, .55 if NUIT else .22); tombeau(13.1, 3.5, 0.)
# LA BRÈCHE : des pierres écroulées, le boyau noir derrière
T = Tas()
for i in range(150): a = abs(R.gauss(0, 1.)); x = LX + .35 - R.uniform(0, 1.7) * R.random(); y = R.gauss(0, .62); s = R.uniform(.09, .40) * (1 if i % 3 else 1.35); T.bloc((x, y, niveau(12, 0) + max(0, .62 - (LX + .3 - x) * .62) * R.uniform(.1, 1.) - abs(y) * .12 + s * .2), (s, s * R.uniform(.6, 1.), s * R.uniform(.5, .9)), (R.uniform(0, 3), R.uniform(0, 3), R.uniform(0, 3)), s * .2, s * .07)
T.pose("eboulis", GROS); k = 40; P = []; 
for i in range(40):
    u = i / 39; cx, cy, cz, r = LX + .4 + u * 9, 1.4 * math.sin(u * 2.6), -.15 - 1.6 * u, 1.3 - .35 * u; an = np.linspace(0, 2 * math.pi, k, endpoint=False); q = np.stack([np.full(k, cx), cy + r * np.cos(an), cz + r * 1.15 * np.sin(an)], 1); e = fb(q, 1.1) * .42 + fb(q, 3.5) * .15; q[:, 1] += np.cos(an) * e; q[:, 2] += np.sin(an) * e; P.append(q)
maille("boyau", np.concatenate(P), [(i * k + j, i * k + (j + 1) % k, (i + 1) * k + (j + 1) % k, (i + 1) * k + j) for i in range(39) for j in range(k)], GROS)
# ── LA LUMIÈRE
def lampe(ty, p, w, c, vers=None, **q):
    l = bpy.data.lights.new("l", ty); l.energy = w; l.color = c; [setattr(l, a, b) for a, b in q.items()]; o = bpy.data.objects.new("l", l); o.location = p; sc.collection.objects.link(o)
    o.visible_camera = False
    if vers: o.rotation_euler = (Vector(vers) - Vector(p)).to_track_quat('-Z', 'Y').to_euler()
    return o
x0, x1, y0, y1, zf = FOSSE; AMB = (1., .72, .46); mo = bpy.data.worlds.new("m"); sc.world = mo; mo.use_nodes = True; mo.node_tree.nodes["Background"].inputs[0].default_value = (.5, .62, 1., 1); mo.node_tree.nodes["Background"].inputs[1].default_value = .0 if NUIT else .0
cd = bpy.data.cameras.new("c"); cam = bpy.data.objects.new("c", cd); sc.collection.objects.link(cam); sc.camera = cam; VUES = dict(salle=((.42, -.55, 1.86), (9., .34, .45), 17.5), tombeau=((10.2, -1.2, 1.25), (12.6, -3.7, .35), 28), chapiteau=((2.0, -.55, 1.55), (3.0, -1.5, 1.72), 32), fosse=((4.55, -1.75, 1.72), (6.85, .25, -1.15), 24)); p, v, f = VUES[VUE]; cam.location = p; cam.rotation_euler = (Vector(v) - Vector(p)).to_track_quat('-Z', 'Y').to_euler(); cd.lens = f; cd.clip_start = .02
if not NUIT:
    for x, y, vx, vy, vz, w in ((3.45, -2.1, 3.0, -1.5, 2.2, 38), (6.5, 2.2, 6.0, 1.5, 2.2, 38), (8.0, 3.0, 8.6, 1.5, 2.6, 46), (12.4, -2.1, 12., -1.5, 2.2, 34), (12.5, 2.1, 12., 1.5, 2.2, 34), (6.4, -2.2, 6.0, -1.5, 2.2, 30), (1.0, 4.1, 2.2, 3.4, .7, 30), (10.75, -2.75, 12.2, -3.6, .6, 13), (14.5, .9, 14.9, -.2, 1.6, 22), (3.3, 2.2, 3., 1.5, 2.2, 30)): lampe('SPOT', (x, y, niveau(x, y) + .10), w * 15, AMB, (vx, vy, vz), spot_size=1.75, spot_blend=.8, shadow_soft_size=.05)
    for q in (1.5, 4.5, 7.5): lampe('POINT', (q, -LY - .55, .72), 52, (1., .52, .20), shadow_soft_size=.03); bpy.ops.mesh.primitive_uv_sphere_add(radius=.022, location=(q, -LY - .55, .66)); o = bpy.context.object; o.scale.z = 1.9; fl = bpy.data.materials.new("f"); fl.use_nodes = True; fl.node_tree.nodes["Principled BSDF"].inputs["Emission Color"].default_value = (1., .55, .18, 1); fl.node_tree.nodes["Principled BSDF"].inputs["Emission Strength"].default_value = 40; o.data.materials.append(fl)
    [lampe('AREA', (x, y, 2.75), 5, (.80, .84, 1.), (x, y, 0), size=1.6) for x in (1.5, 4.5, 7.5, 10.5, 13.5) for y in (-3., 0, 3.)]      # le reste de lumière qui traîne sous les voûtes
    lampe('AREA', (x1 - .95, y0 + .42, -.20), 15, (1., .90, .76), (x1 - 1.0, y0 + 1.2, zf), size=.9, shape='RECTANGLE', size_y=.08); lampe('AREA', (x1 - .42, y0 + 1., -.20), 9, (1., .90, .76), (x1 - 1.1, y0 + 1., zf), size=.9, shape='RECTANGLE', size_y=.08)
    lampe('SPOT', (x0 + 2.05, y0 + .25, zf + .62), 30, (1., .80, .58), (x1 - .8, y0 + 1.1, zf), spot_size=2.2, spot_blend=.9, shadow_soft_size=.05); lampe('SPOT', (x0 + .6, y0 + .3, zf + .12), 90, AMB, (x0 + 1.6, y1, zf + .6), spot_size=2.2, spot_blend=.9, shadow_soft_size=.05); lampe('AREA', (7.5, LY + 3.7, 4.3), 3800, (.74, .86, 1.), (7.5, LY - .4, .2), size=1.2)
else:
    d = Vector((8.5, .75, .95)); o0 = (p[0] + .10, p[1] - .10, p[2] - .34); lampe('SPOT', o0, 2600, (1., .90, .74), d, spot_size=.74, spot_blend=.35, shadow_soft_size=.010); lampe('SPOT', o0, 330, (1., .88, .70), d, spot_size=1.55, spot_blend=1., shadow_soft_size=.015); lampe('AREA', (7.5, LY + 3.7, 4.3), 16, (.45, .62, 1.), (7.5, LY - .4, .2), size=1.2); lampe('SPOT', (19.5, .7, -.6), 2.2, (.45, .75, .95), (15, 0, .2), spot_size=2., spot_blend=1.)
    prof = [(.30, 0), (.27, .4), (.21, .92), (.225, 1.2), (.235, 1.33), (.20, 1.42), (.135, 1.49), (.118, 1.55), (.125, 1.62), (.112, 1.71), (.07, 1.78), (.004, 1.81)]; o = tour([(r, z) for r, z in prof], FER, (0, 0, 0)); q = .70; o.location = (o0[0] + (8.45 - o0[0]) * q, o0[1] + (1.52 - o0[1]) * q, .02); o.scale = (.72, 1., 1.); o.rotation_euler = (0, 0, .22); o.visible_camera = o.visible_diffuse = o.visible_glossy = False      # personne : son ombre seule existe
bpy.ops.mesh.primitive_cube_add(size=1, location=(7.2, 0, 1)); o = bpy.context.object; o.scale = (17, 12, 7); vm = bpy.data.materials.new("air"); vm.use_nodes = True; N = vm.node_tree.nodes; N.remove(N["Principled BSDF"]); vs = N.new("ShaderNodeVolumeScatter"); vs.inputs["Density"].default_value = .0045 if NUIT else .010; vs.inputs["Anisotropy"].default_value = .45; vm.node_tree.links.new(vs.outputs[0], N["Material Output"].inputs["Volume"]); o.data.materials.append(vm)
sc.render.engine = 'CYCLES'; pr = bpy.context.preferences.addons['cycles'].preferences; pr.compute_device_type = 'METAL'; pr.get_devices(); [setattr(d, "use", True) for d in pr.devices]; sc.cycles.device = 'GPU'; sc.cycles.samples = ECH; sc.cycles.use_denoising = True; sc.cycles.max_bounces = 6; sc.cycles.diffuse_bounces = 4; sc.cycles.volume_bounces = 0; sc.cycles.sample_clamp_indirect = 4
sc.render.resolution_x, sc.render.resolution_y = LARG, round(LARG * 9 / 16); sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast'; sc.view_settings.exposure = .55 if NUIT else 1.05; sc.render.filepath = f"{D}/{VUE}-{HEURE}-{LARG}.png"; print("TRIANGLES", sum(len(o.data.polygons) for o in bpy.data.objects if o.type == 'MESH') * 2, flush=True); bpy.ops.render.render(write_still=True); print("CRYPTE OK", flush=True)
