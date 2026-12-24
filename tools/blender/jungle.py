"""
 =============================================================================
 jungle.py — LES PLANTES, LES ROCHES ET LES PIERRES DE LA SERRE (2026-12-24)
 Guillaume : « la greenhouse pas cohérente… détailler bien davantage cette greenhouse. Faut qu'elle soit dense. » Avant : deux plantes répétées, des
 pelouses vides, une falaise en galets lisses, trois carrelages sur le sentier. Ici, quinze espèces dessinées par leur FEUILLE (son contour, son port),
 des roches à facettes, un opus d'une seule pierre. Appelé par `bains_etages.py`.
 ⚠️ TOUT PASSE PAR UN `Lot` : un maillage par matière, posé d'un coup. Une feuille par objet (l'ancienne façon) : trente mille objets, Blender à genoux.
 ⚠️ LA HAUTEUR PERMISE. La vue plonge à 45° : ce qui a la hauteur h cache h cases vers le nord. Une plante ne dépasse donc pas sa distance au bord nord du
 massif (`hmax`) : le sentier d'à côté, et qui y marche, restent visibles. Les grandes au milieu, les basses devant.
 =============================================================================
"""
import math, random, bpy, bmesh
from mathutils import Vector
from piscine import mat, lin, MATS
Z3 = Vector((0, 0, 1)); TAU = 2 * math.pi


class Lot:
    def __init__(s):
        s.M = {}

    def f(s, m, pts, faces):
        V, F = s.M.setdefault(m, ([], [])); b = len(V); V.extend(tuple(p) for p in pts); F.extend(tuple(b + i for i in q) for q in faces)

    def pose(s, lisse=False):
        for m, (V, F) in s.M.items():
            me = bpy.data.meshes.new("lot"); me.from_pydata(V, [], F); me.materials.append(MATS[m]); me.update()
            if lisse:
                for q in me.polygons:
                    q.use_smooth = True
            bpy.context.scene.collection.objects.link(bpy.data.objects.new("lot", me))
        s.M = {}


# ─── les matières ───────────────────────────────────────────────────────────
def _noeuds(nom, coul, rug, f):
    """Une matière de `mat`, dont la couleur sort d'un petit montage : `f(aides) → sortie de couleur`."""
    m = mat(nom, coul, rug); nt = m.node_tree; N, L = nt.nodes, nt.links; p = next(n for n in N if n.type == 'BSDF_PRINCIPLED'); g = N.new('ShaderNodeNewGeometry')
    def bruit(s, det=3.0, e=(1, 1, 1)):
        mp = N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = e; L.new(g.outputs['Position'], mp.inputs['Vector']); n = N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = s; n.inputs['Detail'].default_value = det; L.new(mp.outputs[0], n.inputs['Vector']); return n.outputs['Fac']
    def rampe(v, a, b):
        r = N.new('ShaderNodeMapRange'); r.inputs['From Min'].default_value = a; r.inputs['From Max'].default_value = b; L.new(v, r.inputs['Value']); return r.outputs[0]
    def m2(op, a, b):
        q = N.new('ShaderNodeMath'); q.operation = op
        for i, v in enumerate((a, b)):
            (L.new(v, q.inputs[i]) if hasattr(v, 'links') else setattr(q.inputs[i], 'default_value', v))
        return q.outputs[0]
    def mele(a, b, k):
        x = N.new('ShaderNodeMix'); x.data_type = 'RGBA'; i = {s.identifier: s for s in x.inputs}; o = {s.identifier: s for s in x.outputs}
        for c, v in (('A_Color', a), ('B_Color', b)):
            (L.new(v, i[c]) if hasattr(v, 'links') else setattr(i[c], 'default_value', lin(v)))
        L.new(k, i['Factor_Float']); return o['Result_Color']
    def haut():
        s = N.new('ShaderNodeSeparateXYZ'); L.new(g.outputs['Normal'], s.inputs[0]); return s.outputs[2]
    L.new(f(bruit, rampe, m2, mele, haut), p.inputs['Base Color'])


def matieres():
    # le sol du sous-bois : la terre, l'humus et les mousses, par plaques, jamais une pelouse
    _noeuds("humus", "#4f6a35", 1.0, lambda b, r, m, x, h: x(x("#46602f", "#5f7d3c", r(b(0.55, 4), 0.42, 0.60)), x("#4c3b28", "#5d4a31", r(b(3.2, 3), 0.4, 0.6)), r(b(0.34, 5), 0.555, 0.66)))
    # la roche : des bancs à peine marqués, la mousse sur tout ce qui regarde le ciel
    for nom, a, c in (("roc", "#7d7568", "#97907f"), ("roc2", "#6b6459", "#857d6e"), ("roc3", "#8f8675", "#a89e8a")):
        _noeuds(nom, a, 1.0, lambda b, r, m, x, h, a=a, c=c: x(x(a, c, r(b(1.0, 4, (0.8, 0.8, 4.5)), 0.38, 0.62)), x("#4e7236", "#6d9444", r(b(2.4, 3), 0.4, 0.62)), r(m('ADD', h(), m('MULTIPLY', b(1.6, 4), 0.9)), 1.22, 1.34)))
    # l'opus : un calcaire, quatre tons voisins, et des joints où la mousse a pris
    for k, (a, c) in enumerate((("#bfae8a", "#cdbe9b"), ("#ac9b78", "#bbaa86"), ("#cbbc99", "#d8caa9"), ("#a08f6d", "#b09f7b"))):
        _noeuds(f"opus{k}", a, 0.95, lambda b, r, m, x, h, a=a, c=c: x(a, c, r(b(2.2, 5), 0.4, 0.62)))
    _noeuds("joint", "#6a6a42", 1.0, lambda b, r, m, x, h: x("#6e6144", "#5f7a3c", r(b(1.5, 4), 0.42, 0.58)))
    for n, c in (("f_vif", "#6cbb49"), ("f_vif2", "#8ccf55"), ("f_clair", "#4fa345"), ("f_moyen", "#37894a"), ("f_moyen2", "#2f7a4a"), ("f_fonce", "#236140"), ("f_fonce2", "#1d5140"), ("f_bleu", "#3c8a72"), ("f_jaune", "#b9cf52"), ("f_pourpre", "#7c3a5c"), ("f_rouge", "#b8434f"), ("f_rose", "#d87a92"), ("f_mort", "#8a5f34"), ("f_mort2", "#a87a42"),
                 ("sol_a", "#5d8a3e"), ("sol_b", "#6f9c46"), ("sol_c", "#4b7538"), ("ecorce", "#7a5f45"), ("ecorce2", "#665039"), ("chaume", "#dcb765"), ("chaume2", "#b98f45"), ("bois_g", "#b7a78c"), ("canne", "#9fb552"), ("canne2", "#7f9a44"), ("canne_n", "#d9d28c"), ("dune", "#b9bd6a"), ("dune2", "#98a856"), ("nacre", "#f8e6d6"), ("etoile_m", "#e8734a")):
        mat(n, c, 0.75)
    # le sable : des bancs à peine plus clairs, couchés par le vent (des rides modelées sortaient cernées de noir)
    _noeuds("plage", "#f0dba6", 1.0, lambda b, r, m, x, h: x(x("#ecd59c", "#f3e2b4", r(b(1.0, 4, (0.45, 2.6, 1)), 0.40, 0.62)), "#e2c78c", r(b(1.7, 5, (0.5, 3.2, 1)), 0.60, 0.72)))
    mat("flamme", "#ffb347", 0.6, nuit=("#ff9a3a", 9.0)); mat("lanterne", "#ffe9b8", 0.5, nuit=("#ffcf85", 7.0))


# ─── les feuilles ───────────────────────────────────────────────────────────
PROF = {
    "pal": lambda t, q: math.sin(math.pi * min(1, 0.07 + t * 0.93)) ** 0.55,                                          # le bananier : large d'un bout à l'autre
    "lance": lambda t, q: math.sin(math.pi * min(1, 0.10 + t * 0.90)) ** 0.9,
    "coeur": lambda t, q: min(1, 0.55 + 2.2 * t) * (1 if t < 0.24 else 1 - ((t - 0.24) / 0.76) ** 1.7),               # l'alocasia : épaules larges, pointe fine
    "monstera": lambda t, q: min(1, 0.6 + 2.0 * t) * (1 if t < 0.24 else 1 - ((t - 0.24) / 0.76) ** 2.2) * (0.52 if q % 2 else 1.0),
    "fronde": lambda t, q: min(1, 0.35 + 4 * t) * (1 - t) ** 0.75 * (0.36 if q % 2 else 1.0),
    "dechire": lambda t, q: math.sin(math.pi * min(1, 0.07 + t * 0.93)) ** 0.55 * (0.72 if q % 3 == 2 else 1.0),
}


def limbe(G, p, a, L, w, e0, e1, m, prof="lance", n=6, m2=None, creux=0.35):
    """Une feuille : elle part de `p` vers `a`, avec la pente `e0`, et finit avec la pente `e1`. `m2` : l'autre moitié (la nervure se voit)."""
    d = Vector((math.cos(a), math.sin(a), 0)); nn = Vector((-math.sin(a), math.cos(a), 0)); pos = Vector(p); g, c, h = [], [], []; F = PROF[prof]
    for q in range(n + 1):
        t = q / n; l = w * F(t, q); b = Z3 * creux * l; g.append(pos + nn * l - b); c.append(pos.copy()); h.append(pos - nn * l - b); e = e0 + (e1 - e0) * t; pos = pos + (d * math.cos(e) + Z3 * math.sin(e)) * (L / n)
    k = n + 1; fa = [(i, k + i, k + i + 1, i + 1) for i in range(n)]
    G.f(m, g + c, fa); G.f(m2 or m, c + h, fa); return pos


def tige(G, a, b, r, m, r2=None, n=5):
    a, b = Vector(a), Vector(b); d = (b - a).normalized() if (b - a).length > 1e-6 else Z3; u = d.cross(Vector((0.3, 1, 0.1))).normalized(); v = d.cross(u); r2 = r if r2 is None else r2
    G.f(m, [a + (u * math.cos(TAU * i / n) + v * math.sin(TAU * i / n)) * r for i in range(n)] + [b + (u * math.cos(TAU * i / n) + v * math.sin(TAU * i / n)) * r2 for i in range(n)], [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)] + [tuple(range(n, 2 * n))])


def courbe(G, P, r, m, r2=None, n=6):
    r2 = r if r2 is None else r2; k = len(P) - 1
    for i in range(k):
        tige(G, P[i], P[i + 1], r + (r2 - r) * i / k, m, r + (r2 - r) * (i + 1) / k, n)


def disque(G, x, y, z, r, m, n=12, a0=0.0, fente=0.0):
    G.f(m, [(x + r * math.cos(a0 + fente + (TAU - 2 * fente) * i / (n - (1 if fente else 0))), y + r * math.sin(a0 + fente + (TAU - 2 * fente) * i / (n - (1 if fente else 0))), z) for i in range(n)] + ([(x, y, z)] if fente else []), [tuple(range(n + (1 if fente else 0)))])


def fleurette(G, x, y, z, r, m, c="fleur_j", n=5):
    for q in range(n):
        a = TAU * q / n; limbe(G, (x, y, z), a, r, r * 0.42, 0.35, -0.2, m, "lance", 3, creux=0.1)
    disque(G, x, y, z + r * 0.22, r * 0.28, c, 6)


# ─── les plantes (x, y : le repère de Blender, y vers le nord) ──────────────
def fougere(G, x, y, k, r, z=0.03, M=("f_clair", "f_moyen", "f_vif")):
    n = r.randint(9, 12); a0 = r.uniform(0, 6)
    for q in range(n):
        limbe(G, (x, y, z), a0 + TAU * q / n + r.uniform(-0.15, 0.15), k * r.uniform(0.8, 1.1), k * 0.15, r.uniform(0.75, 1.15), r.uniform(-1.0, -0.5), M[q % len(M)], "fronde", 13, creux=0.25)


def monstera(G, x, y, k, r, M=(("f_clair", "f_moyen"), ("f_vif", "f_clair"), ("f_moyen", "f_moyen2"))):
    n = r.randint(6, 8); a0 = r.uniform(0, 6)
    for q in range(n):
        a = a0 + 2.4 * q; h = k * (0.35 + 0.65 * q / n); p = Vector((x + math.cos(a) * k * 0.34, y + math.sin(a) * k * 0.34, h)); tige(G, (x, y, 0.02), p, 0.022, "f_clair"); c = M[q % 3]; limbe(G, p, a, k * r.uniform(0.62, 0.8), k * r.uniform(0.27, 0.34), r.uniform(-0.05, 0.25), -0.9, c[0], "monstera", 11, c[1], 0.22)


def alocasia(G, x, y, k, r, M=(("f_moyen", "f_moyen2"), ("f_clair", "f_moyen"), ("f_bleu", "f_moyen2"))):
    n = r.randint(5, 7); a0 = r.uniform(0, 6)
    for q in range(n):
        a = a0 + 2.4 * q; h = k * r.uniform(0.75, 1.15); p = Vector((x + math.cos(a) * k * 0.28, y + math.sin(a) * k * 0.28, h)); tige(G, (x, y, 0.02), p, 0.03, "f_vif", 0.02); c = M[q % 3]; limbe(G, p, a, k * r.uniform(0.55, 0.72), k * r.uniform(0.21, 0.27), r.uniform(-0.25, 0.05), -1.05, c[0], "coeur", 8, c[1], 0.25)


def bananier(G, x, y, h, r):
    L = min(1.7, 0.7 + h * 0.36); tige(G, (x, y, 0), (x + 0.04, y, h * 0.72), 0.14, "canne2", 0.10, 8); n = 8; a0 = r.uniform(0, 6)
    for q in range(n):
        a = a0 + 2.4 * q; c = (("f_vif", "f_clair"), ("f_clair", "f_moyen"), ("f_vif2", "f_vif"))[q % 3]; limbe(G, (x + 0.04, y, h * (0.62 + 0.03 * q)), a, L * r.uniform(0.85, 1.1), 0.25 * (0.8 + L * 0.25), r.uniform(0.75, 1.2), r.uniform(-1.2, -0.7), c[0], "dechire", 13, c[1], 0.4)
    if r.random() < 0.5:                                 # le régime, sous les feuilles
        for q in range(9):
            limbe(G, (x + 0.16 * math.cos(q * 0.7), y - 0.16, h * 0.62 - 0.05 * (q // 3)), -1.57 + (q % 3 - 1) * 0.6, 0.18, 0.04, 0.2, 1.0, "f_jaune", "lance", 3)


def strelitzia(G, x, y, k, r):
    for q in range(9):
        a = 2.4 * q + r.uniform(0, 0.5); h = k * r.uniform(0.45, 0.85); p = Vector((x + math.cos(a) * k * 0.16, y + math.sin(a) * k * 0.16, h)); tige(G, (x, y, 0), p, 0.022, "f_moyen"); limbe(G, p, a, k * 0.55, k * 0.11, 1.25, 0.35, ("f_bleu", "f_moyen")[q % 2], "pal", 6, ("f_moyen2", "f_fonce")[q % 2], 0.5)
    for q in range(3):
        a = -1.57 + (q - 1) * 0.9; p = Vector((x + math.cos(a) * k * 0.22, y + math.sin(a) * k * 0.22, k * r.uniform(0.85, 1.05))); tige(G, (x, y, 0), p, 0.018, "f_clair"); b = r.choice((0.0, math.pi))
        for i in range(4):
            limbe(G, p, b, k * 0.24, 0.035, 1.3 - 0.32 * i, 1.0 - 0.32 * i, "fleur_o" if i < 3 else "f_rouge", "lance", 3)
        limbe(G, p, b, k * 0.2, 0.025, 0.35, 0.2, "bleu", "lance", 3)


def arborescente(G, x, y, h, r):
    courbe(G, [(x, y, 0), (x + 0.05, y, h * 0.5), (x, y, h)], 0.13, "ecorce2", 0.10, 7); n = 14
    for q in range(n):
        limbe(G, (x, y, h - 0.03), TAU * q / n + r.uniform(-0.12, 0.12), r.uniform(1.15, 1.45), 0.20, r.uniform(0.35, 0.65), r.uniform(-1.1, -0.7), ("f_vif", "f_clair", "f_moyen")[q % 3], "fronde", 19, creux=0.3)
    for q in range(5):                                   # les crosses qui se déroulent
        limbe(G, (x, y, h), 1.3 * q, 0.4, 0.05, 1.4, 0.6, "f_vif2", "lance", 4)


def bambou(G, x, y, h, r, n=9):
    for q in range(n):
        a, d = 2.4 * q, 0.13 * math.sqrt(q); X, V = x + math.cos(a) * d * 1.6, y + math.sin(a) * d; H = h * r.uniform(0.75, 1.05); px, py = r.uniform(-0.12, 0.12) * H, r.uniform(-0.05, 0.03) * H; m = ("canne", "canne2")[q % 2]; S = max(4, int(H / 0.42)); f = lambda t: Vector((X + px * t * t, V + py * t * t, H * t))
        for i in range(S):
            tige(G, f(i / S), f((i + 0.94) / S), 0.045, m); tige(G, f((i + 0.94) / S), f((i + 1) / S), 0.055, "canne_n")
        for i in range(int(H * 7)):
            t = r.uniform(0.35, 1.0); p = f(t); limbe(G, p, r.uniform(0, 6.28), r.uniform(0.26, 0.42), 0.045, r.uniform(0.1, 0.7), -0.9, ("f_vif", "f_clair", "f_vif2")[i % 3], "lance", 3)


def raphis(G, x, y, k, r):
    for q in range(5):
        a = 2.4 * q + r.uniform(0, 1); h = k * (0.55 + 0.13 * q); p = Vector((x + math.cos(a) * k * 0.25, y + math.sin(a) * k * 0.25, h)); tige(G, (x, y, 0), p, 0.02, "ecorce")
        for i in range(9):
            limbe(G, p, a + (i - 4) * 0.33, k * 0.46, k * 0.04, 0.45, -0.75, ("f_moyen", "f_clair")[i % 2], "lance", 4)


def bromelia(G, x, y, k, r, c="f_rouge", z=0.03):
    for q in range(16):
        i = q >= 9; limbe(G, (x, y, z), 2.4 * q, k * (0.42 if i else 0.72), k * 0.075, 1.25 if i else 0.85, 0.35 if i else -0.5, c if i else ("f_clair", "f_moyen")[q % 2], "lance", 5)
    if c != "f_rose":
        fleurette(G, x, y, z + k * 0.36, k * 0.14, "fleur_j")


def coleus(G, x, y, k, r, M):
    n = int(20 + 16 * k)
    for q in range(n):                                   # un dôme de petites feuilles à deux tons
        t = (q + 0.5) / n; e = math.acos(1 - t); a = 2.4 * q; R = k * 0.42; p = (x + math.cos(a) * math.sin(e) * R, y + math.sin(a) * math.sin(e) * R * 0.8, 0.06 + math.cos(e) * k * 0.45); limbe(G, p, a + r.uniform(-0.4, 0.4), k * 0.30, k * 0.095, 0.9 - e * 0.7, -0.5, M[q % len(M)], "lance", 4, M[(q + 1) % len(M)])


def heliconia(G, x, y, k, r):
    for q in range(6):
        a = 2.4 * q; h = k * r.uniform(0.3, 0.6); limbe(G, (x + math.cos(a) * 0.08, y + math.sin(a) * 0.08, h), a, k * 0.75, k * 0.13, 1.1, -0.2, ("f_clair", "f_moyen")[q % 2], "pal", 7, "f_moyen2", 0.4); tige(G, (x, y, 0), (x + math.cos(a) * 0.08, y + math.sin(a) * 0.08, h), 0.025, "f_clair")
    p = Vector((x, y - 0.1, k * 1.05)); tige(G, (x, y, 0), p, 0.02, "f_clair")
    for i in range(6):
        limbe(G, p + Vector((0, -0.03 * i, -0.10 * i)), 0.0 if i % 2 else math.pi, k * 0.19, 0.045, 0.45, 0.1, "f_rouge", "lance", 3, "fleur_j")


def couvre(G, x, y, k, r, m, n=5):                       # le tapis : quelques feuilles à plat, un doigt de haut
    a0 = r.uniform(0, 6)
    for q in range(n):
        limbe(G, (x, y, 0.015), a0 + TAU * q / n, k * r.uniform(0.7, 1.1), k * 0.30, r.uniform(0.25, 0.7), -0.35, m, "lance", 3)


def herbe(G, x, y, k, r, M, n=9):
    for q in range(n):
        limbe(G, (x + r.uniform(-0.06, 0.06), y + r.uniform(-0.04, 0.04), 0), r.uniform(0, 6.28), k * r.uniform(0.7, 1.1), 0.022, r.uniform(1.0, 1.4), r.uniform(-0.5, 0.5), M[q % len(M)], "lance", 4)


def papyrus(G, x, y, k, r, z=-0.3):
    for q in range(8):
        a = 2.4 * q; p = Vector((x + math.cos(a) * 0.16 * k + r.uniform(-0.05, 0.05), y + math.sin(a) * 0.10 * k, k * r.uniform(0.7, 1.1))); tige(G, (x + math.cos(a) * 0.08, y + math.sin(a) * 0.05, z), p, 0.02, "f_clair")
        for i in range(15):
            limbe(G, p, 2.4 * i, 0.26 * k, 0.012, 0.9 - 0.05 * i, -0.8, ("f_vif", "f_vif2", "f_clair")[i % 3], "lance", 3)


def lotus(G, x, y, r, m="lave"):
    disque(G, x, y, 0.012, 0.14, "f_clair", 8)
    for ray, e in ((0.17, 0.35), (0.14, 0.8), (0.09, 1.15)):
        for q in range(7):
            limbe(G, (x, y, 0.02), TAU * q / 7 + ray * 9, ray, 0.05, e, e + 0.35, m if ray > 0.1 else "fleur_b", "lance", 3)
    disque(G, x, y, 0.09, 0.035, "fleur_j", 6)


def victoria(G, x, y, R, r, m="f_clair"):                # le grand nénuphar, son rebord relevé, sa fente
    a0 = r.uniform(0, 6); n = 22; disque(G, x, y, 0.012, R, m, n, a0, 0.10); P = [(math.cos(a0 + 0.1 + (TAU - 0.2) * i / (n - 1)), math.sin(a0 + 0.1 + (TAU - 0.2) * i / (n - 1))) for i in range(n)]
    G.f("f_vif2", [(x + c * R, y + s * R, 0.012) for c, s in P] + [(x + c * R * 1.05, y + s * R * 1.05, 0.075) for c, s in P], [(i, i + 1, n + i + 1, n + i) for i in range(n - 1)])
    for q in range(7):
        a = a0 + 0.35 + (TAU - 0.7) * q / 6; tige(G, (x, y, 0.014), (x + math.cos(a) * R * 0.9, y + math.sin(a) * R * 0.9, 0.014), 0.010, "f_vif", n=4)


def palme(G, p, a, L, r, e0, e1, M=("f_clair", "f_moyen")):
    """Une vraie palme : l'arête, et ses folioles qui pendent de part et d'autre."""
    d = Vector((math.cos(a), math.sin(a), 0)); nn = Vector((-math.sin(a), math.cos(a), 0)); pos = Vector(p); n = 17; P = []
    for q in range(n + 1):
        P.append(pos.copy()); e = e0 + (e1 - e0) * q / n; pos = pos + (d * math.cos(e) + Z3 * math.sin(e)) * (L / n)
    courbe(G, P[::2] + [P[-1]], 0.028, "f_vif", 0.01, 4)
    for q in range(2, n + 1):
        t = q / n; l = L * 0.34 * math.sin(math.pi * min(1, 0.16 + 0.80 * t)) ** 0.8; w = L * 0.021
        for s in (-1, 1):
            u = (nn * s * 0.80 + d * 0.60).normalized(); A = P[q]; b = A + u * l * 0.55 - Z3 * l * 0.10; c = A + u * l - Z3 * l * 0.52; G.f(M[0] if (q + (s > 0)) % 3 else M[1], [A - d * w * 0.6, A + d * w * 0.6, b + d * w, b - d * w, c], [(0, 1, 2, 3), (3, 2, 4)])


def palmier(G, x, y, h, r, k=1.0):
    pe = r.uniform(-0.05, 0.05) * h; f = lambda t: Vector((x + pe * t * t, y, h * t)); S = int(h / 0.17)
    for i in range(S):                                   # le stipe, anneau par anneau
        t = i / S; R = 0.17 * k * (1.5 - 0.6 * min(1, t * 5) - 0.18 * t); tige(G, f(t), f((i + 1) / S), R * 1.08, ("ecorce", "ecorce2")[i % 2], R * 0.94, 8)
    T = f(1.0); n = 15
    for q in range(n):
        ht = q % 3; palme(G, T + Z3 * 0.02, 2.4 * q + r.uniform(-0.1, 0.1), k * r.uniform(1.75, 2.1), r, (0.75, 0.35, 1.1)[ht], (-1.0, -1.25, -0.55)[ht], (("f_vif", "f_clair"), ("f_clair", "f_moyen"), ("f_vif2", "f_vif"))[ht])
    for q in range(4):                                   # les noix de coco
        a = 1.6 * q; noix(G, T.x + 0.17 * math.cos(a), T.y + 0.17 * math.sin(a), h - 0.16, 0.12)


def noix(G, x, y, z, R, m="ecorce2"):
    n, k = 8, 5; V = [(x + R * math.sin(math.pi * j / k) * math.cos(TAU * i / n), y + R * math.sin(math.pi * j / k) * math.sin(TAU * i / n), z + R * 1.1 * math.cos(math.pi * j / k)) for j in range(k + 1) for i in range(n)]; G.f(m, V, [(j * n + i, (j + 1) * n + i, (j + 1) * n + (i + 1) % n, j * n + (i + 1) % n) for j in range(k) for i in range(n)])


def feuillage(G, x, y, z, R, r, n, M):
    """Une boule de vraies feuilles : le houppier des arbres."""
    for q in range(n):
        t = 1 - 1.55 * (q + 0.5) / n; a = 2.4 * q; s = math.sqrt(max(0, 1 - t * t)); k = r.uniform(0.86, 1.06); p = (x + R[0] * s * math.cos(a) * k, y + R[1] * s * math.sin(a) * k, z + R[2] * t * k); limbe(G, p, a + r.uniform(-0.6, 0.6), r.uniform(0.30, 0.42), 0.10, 0.75 * t, -0.8 + 0.4 * t, M[0] if t > 0.45 else M[1] if t > -0.05 else M[2], "lance", 3, creux=0.3)


def ficus(G, x, y, r):
    """Le grand figuier, au milieu : des racines en contrefort, un tronc de lianes soudées, un houppier en étages, des racines qui redescendent."""
    for q in range(11):
        a = TAU * q / 11 + r.uniform(-0.15, 0.15); L = r.uniform(1.0, 1.9); courbe(G, [(x + math.cos(a + 0.15 * i) * L * u, y + math.sin(a + 0.15 * i) * L * u * 0.8, z) for i, (u, z) in enumerate(((1.0, 0.0), (0.72, 0.09), (0.46, 0.30), (0.26, 0.85), (0.16, 1.8)))], 0.06, ("ecorce", "ecorce2")[q % 2], 0.17, 6)
    for q in range(9):
        a = TAU * q / 9; b = a + 0.7; courbe(G, [(x + 0.30 * math.cos(a), y + 0.30 * math.sin(a), 0.4), (x + 0.24 * math.cos(b), y + 0.24 * math.sin(b), 1.7), (x + 0.34 * math.cos(b), y + 0.34 * math.sin(b), 2.7), (x + 1.5 * math.cos(b), y + 1.0 * math.sin(b), 3.9)], 0.17, ("ecorce2", "ecorce")[q % 2], 0.09, 7)
    for q in range(12):                                  # les racines aériennes
        a = 2.4 * q; d = r.uniform(0.9, 2.5); X, V = x + math.cos(a) * d, y + math.sin(a) * d * 0.62; bas = 0.0 if q % 2 else r.uniform(1.4, 2.4); courbe(G, [(X, V, 3.8), (X + 0.05, V, (3.8 + bas) / 2), (X - 0.03, V, bas)], 0.026, "ecorce", 0.016, 4)
    for q, (dx, dy, dz, R) in enumerate(((-1.9, 0.1, 4.1, (1.35, 1.0, 0.72)), (1.9, 0.0, 4.0, (1.35, 1.0, 0.72)), (-0.8, -0.75, 4.0, (1.25, 0.9, 0.70)), (1.0, -0.8, 4.1, (1.25, 0.9, 0.70)), (0.0, 0.75, 4.6, (1.6, 1.0, 0.8)), (-1.0, 0.2, 4.95, (1.2, 0.95, 0.70)), (1.1, 0.25, 4.9, (1.2, 0.95, 0.70)), (0.0, -0.15, 5.3, (1.15, 0.85, 0.62)))):
        feuillage(G, x + dx, y + dy, dz, R, r, 170, (("f_vif", "f_clair", "f_fonce"), ("f_clair", "f_moyen", "f_fonce2"))[q % 2])


# ─── la pierre ──────────────────────────────────────────────────────────────
def rocher(G, x, y, z, a, b, c, r, m="roc", p=3.2, n=20):
    """Un bloc à facettes : l'enveloppe de points tirés sur un ellipsoïde presque carré. La lumière y fait des pans, pas des boules."""
    bm = bmesh.new(); rot = r.uniform(-0.35, 0.35); C, S_ = math.cos(rot), math.sin(rot)
    for _ in range(n):
        v = Vector((r.gauss(0, 1), r.gauss(0, 1), r.gauss(0, 1))); k = (abs(v.x) ** p + abs(v.y) ** p + abs(v.z) ** p) ** (1 / p); v = v / k; X, V = v.x * a, v.y * b; bm.verts.new((x + X * C - V * S_, y + X * S_ + V * C, z + v.z * c))
    bmesh.ops.convex_hull(bm, input=bm.verts[:]); bm.verts.index_update(); L = [v for v in bm.verts if v.link_faces]; I = {v: i for i, v in enumerate(L)}; bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:]); G.f(m, [v.co.copy() for v in L], [tuple(I[v] for v in f.verts) for f in bm.faces]); bm.free()


def opus(G, P0, r, w=1.0, sauf=None):
    """Le sentier : des pierres taillées à la main, jamais deux pareilles, d'une même carrière. `P0` : l'axe ; `sauf(x, y)` : déjà pavé."""
    D = [0.0]
    for a, b in zip(P0, P0[1:]):
        D.append(D[-1] + math.hypot(b[0] - a[0], b[1] - a[1]))
    def axe(s):
        s = max(0, min(D[-1], s)); i = max(k for k in range(len(D)) if D[k] <= s + 1e-9); i = min(i, len(P0) - 2); a, b = Vector(P0[i][:2]), Vector(P0[i + 1][:2]); t = (s - D[i]) / max(1e-6, D[i + 1] - D[i]); d = (b - a).normalized(); return a + (b - a) * t, Vector((-d.y, d.x))
    N = int(D[-1] / 0.58); U = (-1.0, -0.36, 0.30, 0.98); T = []
    for i in range(N + 1):
        c, n = axe(D[-1] * i / N); T.append([c + n * w * (u + r.uniform(-0.10, 0.10)) + Vector((r.uniform(-0.12, 0.12), r.uniform(-0.12, 0.12))) for u in U])
    for i in range(N):
        for j in range(3):
            if j != 1 and r.random() < 0.09:
                continue
            q = [T[i][j], T[i][j + 1], T[i + 1][j + 1], T[i + 1][j]]; c = sum(q, Vector((0, 0))) / 4
            if sauf and sauf(c.x, c.y):
                continue
            L = []
            for k in range(4):                           # les coins cassés
                a, b, d = q[k], q[(k + 1) % 4], q[k - 1]; t = r.uniform(0.12, 0.30); L += [a + (d - a) * t, a + (b - a) * t]
            L = [p + (c - p).normalized() * min(0.05, (c - p).length * 0.3) for p in L]
            if sum(L[k].x * L[(k + 1) % 8].y - L[(k + 1) % 8].x * L[k].y for k in range(8)) < 0:
                L.reverse()
            h = r.uniform(0.035, 0.065); G.f(f"opus{r.randrange(4)}", [(p.x, p.y, h) for p in L] + [(p.x, p.y, 0) for p in L], [tuple(range(8))] + [(8 + k, 8 + (k + 1) % 8, (k + 1) % 8, k) for k in range(8)])


# ─── un massif ──────────────────────────────────────────────────────────────
def massif(G, E, k, Y, libre=0.0, sauf=None):
    """`E` : l'ellipse, `libre` : ce que la hauteur peut prendre en plus au nord (un mur, l'étang). Du nord au sud : les grandes, les larges, les basses, la bordure."""
    cx, cy, rx, ry = E; r = random.Random(60 + k * 7); pris = []; n = int(math.pi * rx * ry / 0.42)
    # 0,86 : la terre s'arrête au pied du mur de l'ouest (elle débordait dessus, en ombre noire)
    G.f("humus", [(max(0.86, cx + rx * 1.02 * math.cos(TAU * q / 40)), Y(cy) + ry * 1.02 * math.sin(TAU * q / 40), 0.02) for q in range(40)], [tuple(range(40))])
    def hmax(x, y):
        return y - (cy - ry * math.sqrt(max(0, 1 - ((x - cx) / rx) ** 2))) + 0.45 + libre
    for q in range(n):
        d = math.sqrt((q + 0.5) / n) * 0.93; a = 2.39996 * q; x, y = cx + rx * d * math.cos(a) + r.uniform(-0.15, 0.15), cy + ry * d * math.sin(a) + r.uniform(-0.12, 0.12)
        if sauf and sauf(x, y):
            continue
        h, V = hmax(x, y), Y(y); u = r.random(); sud = (cy + ry * math.sqrt(max(0, 1 - ((x - cx) / rx) ** 2))) - y; loin = lambda e: all(math.hypot(x - a_, y - b_) > e + c_ for a_, b_, c_ in pris)
        if h > 2.3 and sud > 1.0 and u < 0.62 and loin(0.75):
            t = r.randrange(3); H = min(h, r.uniform(2.2, 3.6)); pris.append((x, y, 0.6))
            (bananier if t == 0 else arborescente if t == 1 else lambda *b: bambou(*b))(G, x, V, H - (0.9 if t == 0 else 0.35 if t == 1 else 0.1), r)
        elif h > 1.2 and sud > 0.6 and u < 0.86 and loin(0.36):
            t = r.randrange(6); K = min(1.35, h * 0.85) * r.uniform(0.85, 1.0); pris.append((x, y, 0.3)); (alocasia, monstera, strelitzia, raphis, heliconia, monstera)[t](G, x, V, K, r)
        elif loin(0.10):
            t = r.randrange(9); K = min(0.85, 0.35 + h * 0.4) * r.uniform(0.85, 1.05); pris.append((x, y, 0.16))
            if t < 3:
                fougere(G, x, V, K, r)
            elif t < 5:
                coleus(G, x, V, K, r, (("f_pourpre", "f_rose"), ("f_jaune", "f_rouge", "f_vif"), ("f_rouge", "f_pourpre"), ("f_vif2", "f_clair"))[r.randrange(4)])
            elif t < 7:
                bromelia(G, x, V, K, r, ("f_rouge", "f_rose", "fleur_o", "f_jaune")[r.randrange(4)])
            else:
                coleus(G, x, V, K * 0.8, r, ("f_moyen", "f_clair"))
                for _ in range(7):
                    fleurette(G, x + r.uniform(-0.3, 0.3), V + r.uniform(-0.25, 0.15), K * r.uniform(0.38, 0.55), 0.13, ("fleur_b", "fleur_r", "fleur_v", "fleur_o", "lave")[(q + k) % 5])
    m = int(2 * math.pi * math.sqrt((rx * rx + ry * ry) / 2) / 0.42)
    for q in range(m):                                   # la bordure : jamais un cercle de cailloux, des pierres enfouies entre les touffes
        a = TAU * q / m + r.uniform(-0.05, 0.05); x, y = cx + rx * math.cos(a), cy + ry * math.sin(a); t = r.random()
        if sauf and sauf(x, y):
            continue
        if t < 0.26:
            rocher(G, x, Y(y), 0.03, r.uniform(0.16, 0.32), r.uniform(0.13, 0.22), r.uniform(0.12, 0.22), r, ("roc", "roc2", "roc3")[q % 3], n=14)
        elif t < 0.62:
            fougere(G, x, Y(y), r.uniform(0.30, 0.48), r)
        else:
            couvre(G, x, Y(y), r.uniform(0.18, 0.30), r, ("f_clair", "f_moyen", "f_vif", "f_pourpre")[q % 4], 7)
