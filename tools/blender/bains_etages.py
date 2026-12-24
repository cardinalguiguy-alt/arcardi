"""
 =============================================================================
 bains_etages.py — L'ÉTAGE, LE TOIT ET LA SERRE DE LA PISCINE (2026-12-24)
 Les briques, les matières, la lumière et la découpe de `bains.py` ; le plan de `components/ferme/bainsEtages.js` (par `tools/bains-plan.mjs`).
 Un niveau par lancement ; ses images prennent son initiale (e_, t_, s_) et se posent à `y0` du niveau (`cadres-rendu.json`).
 ⚠️ LE CIEL N'EST PAS ICI : au-dessus du bastingage (toit) et derrière les vitres (serre), c'est le jeu qui le peint : il a l'heure et la météo.
 ⚠️ UNE SEULE COULEUR : le maire choisit celles de la façade et de la grande salle ; ici le bois, le sable et les plantes valent pour les trois.
 USAGE : blender -b -P tools/blender/bains_etages.py -- <dossier> jour,nuit 80 40 etage|toit|serre [pièces]
 =============================================================================
"""
import sys, os, json, math, bpy, bmesh, random
from mathutils import Vector
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bains as S, piscine as P
from bains import pave, ellipse, trou, rect, cuve, jupe, union, globe, tour_de, prisme_vertical, PL, ARGS, OUT, PPC
from piscine import mat, boite, cyl, boule, tube, lisse, prisme, lettres, objet, palmier
NIV = ARGS[4]; N = PL[{"etage": "ETAGE", "toit": "TOIT", "serre": "JARDIN"}[NIV]]; W, H, MUR, Y0 = N["W"], N["H"], N["MUR"], N["y0"]; PRE = {"etage": "e_", "toit": "t_", "serre": "s_"}[NIV]
SEULES = ARGS[5].split(",") if len(ARGS) > 5 else None; S.H, S.W = H, W; Y = S.Y; GR = S.GR; PIECES, OPTIONS = [], set()
rnd = random.Random(5)


def loc(R):                                          # un rectangle ou un point du plan, ramené au niveau
    return {**R, "y": R["y"] - Y0} if isinstance(R, dict) else [R[0], R[1] - Y0, *R[2:]]


def ajoute(n, f, opt=False):
    PIECES.append((PRE + n, f))
    if opt:
        OPTIONS.add(PRE + n)


def matieres2():
    mat("pont", "#c89a63", 0.75, motif="pont", sale=0.25); mat("pont_f", "#8d6238", 0.8, motif="pont"); mat("indigo", "#28346e", 0.45, motif="carreau", nuit=("#1c2a72", 0.30)); mat("indigo_f", "#1a2350", 0.5, motif="carreau", nuit=("#141d58", 0.35)); mat("indigo_m", "#222d62", 0.7, sale=0.4)
    mat("etoile", "#ffe9a8", 0.4, nuit=("#ffe6a0", 7.0)); mat("lune", "#ffefc0", 0.5, nuit=("#fff0c0", 3.2)); mat("papier", "#f8edd6", 0.9, nuit=("#ffd9a0", 0.55)); mat("natte", "#d8c48c", 0.95, motif="bois"); mat("serviette", "#fbf6ea", 0.95); mat("sel", "#ff9a6a", 0.5, nuit=("#ff8248", 5.0))
    mat("eau_aq", "#2b8fb8", 0.6, nuit=("#2aa4d8", 1.1)); mat("eau_aq2", "#1d6f9c", 0.6, nuit=("#1b7fc0", 0.9)); mat("corail_r", "#e8604a", 0.8); mat("corail_j", "#f0b840", 0.8); mat("corail_v", "#b468c8", 0.8); mat("gravillon", "#e8d8b0", 1.0, motif="beton")
    mat("velours", "#1f7f86", 0.95, sale=0.25); mat("coussin", "#e8a33c", 0.95); mat("tapis", "#2a6f76", 1.0, motif="bois"); mat("tapis_b", "#f0e2c0", 1.0); mat("bambou", "#a8b85a", 0.6, motif="bois"); mat("bambou_f", "#7d8f3c", 0.7)
    mat("sable2", "#f0dba6", 0.98, sale=0.35); mat("sable_m", "#d8bd86", 0.95, sale=0.3); mat("mousse", "#5f8f45", 0.98, sale=0.6); mat("mousse_f", "#47733a", 0.98, sale=0.5); mat("sente", "#d3bf98", 0.95, motif="beton"); mat("roche", "#8a8378", 0.98, motif="beton", sale=0.5); mat("roche_f", "#655f58", 0.98, motif="beton"); mat("grotte", "#2f3238", 1.0, motif="beton")
    mat("fond_c", "#9fe0d0", 0.7, sale=0.2, nuit=("#3fcfc0", 0.42)); mat("fond_e", "#3f7d62", 0.8, sale=0.5, nuit=("#2a7a66", 0.25)); mat("feuille", "#2f8a45", 0.65); mat("feuille2", "#59ad4c", 0.65); mat("feuille3", "#1f6a3c", 0.7); mat("feuille_r", "#a8485a", 0.7)
    mat("fleur_r", "#e8455a", 0.7); mat("fleur_j", "#ffc83a", 0.7); mat("fleur_b", "#fff4ea", 0.7); mat("fleur_o", "#ff8a3a", 0.7); mat("fleur_v", "#b05ad0", 0.7); mat("ver", "#7affd0", 0.5, nuit=("#5affc8", 5.0)); mat("corde", "#d8c090", 0.95); mat("filet", "#f8f4e6", 0.9); mat("paille", "#d9b45c", 1.0, motif="bois"); mat("tomette", "#c98a5c", 0.8, motif="dalle")
    mat("vide", "#8fc7dc", 1.0, nuit=("#131c40", 0.5)); mat("lave", "#e86a9a", 0.4, nuit=("#ff6aa8", 2.0))


def tapis(cx, cy, rx, ry, z=0.012):
    for k, m, d in ((1.0, "mosaique_or", 0.0), (0.94, "tapis", 0.004), (0.70, "tapis_b", 0.008), (0.63, "tapis", 0.012)):
        prisme(ellipse([cx, cy, rx * k, ry * k], 1.0, 56), z + d, 0.004, m)


def pot(x, y, r=0.42, h=0.55, m="bandeau"):
    cyl(x, Y(y), 0, r * 0.75, h, m, r2=r, n=20); cyl(x, Y(y), h - 0.05, r * 0.9, 0.06, "terreau", n=20); cyl(x, Y(y), h - 0.08, r + 0.03, 0.07, "or", n=20)


def feuille(x, y, z, a, L, l, haut, m, n=7):         # une feuille large, qui monte puis retombe
    bm = bmesh.new(); d = Vector((math.cos(a), math.sin(a), 0)); nn = Vector((-math.sin(a), math.cos(a), 0)); R = []
    for q in range(n + 1):
        t = q / n; p = Vector((x, y, z)) + d * L * t + Vector((0, 0, haut * math.sin(math.pi * min(1, t * 1.05)) - haut * 0.9 * t * t)); w = l * math.sin(math.pi * min(1, 0.06 + t * 0.94)) ** 0.8
        R.append((bm.verts.new(p + nn * w - Vector((0, 0, w * 0.35))), bm.verts.new(p), bm.verts.new(p - nn * w - Vector((0, 0, w * 0.35)))))
    for r0, r1 in zip(R, R[1:]):
        bm.faces.new((r0[0], r0[1], r1[1], r1[0])); bm.faces.new((r0[1], r0[2], r1[2], r1[1]))
    objet("feuille", bm, m)


def bananier(x, y, h, g):
    r = random.Random(g); tube(lisse([(x, Y(y), 0), (x + 0.05, Y(y), h * 0.5), (x, Y(y), h)], 5), 0.13, "bambou")
    for k in range(9):
        a = 2 * math.pi * k / 9 + r.uniform(-0.2, 0.2); feuille(x, Y(y), h - 0.05 + r.uniform(-0.2, 0.1), a, r.uniform(1.0, 1.5), 0.24, r.uniform(0.35, 0.7), ("feuille", "feuille2", "feuille3")[k % 3])


def touffe(x, y, k, g, m=("feuille", "feuille3", "feuille2")):    # fougères et monsteras, à ras de terre
    r = random.Random(g)
    for q in range(9):
        a = 2 * math.pi * q / 9 + r.uniform(-0.25, 0.25); feuille(x, Y(y), 0.05, a, k * r.uniform(0.7, 1.05), k * 0.17, k * r.uniform(0.45, 0.8), m[q % len(m)], 5)


def fleurs(x, y, m, n, g, z=0.4, e=0.5):
    r = random.Random(g)
    for _ in range(n):
        a, d = r.uniform(0, 6.28), r.uniform(0, e); X, V, Z = x + math.cos(a) * d, Y(y) + math.sin(a) * d * 0.7, z + r.uniform(-0.12, 0.25)
        for q in range(5):
            b = 2 * math.pi * q / 5; boule(X + math.cos(b) * 0.065, V + math.sin(b) * 0.05, Z, 0.055, 0.045, 0.035, m)
        boule(X, V, Z + 0.03, 0.03, 0.03, 0.03, "fleur_j")


def pot_plante(k, x, y, h, sorte):
    def f():
        pot(x, y)
        if sorte == "palme":
            palmier(x, Y(y), h, 1.15, 70 + k)
        else:
            for q in range(11):
                a = 2 * math.pi * q / 11 + 0.2 * q; feuille(x, Y(y), 0.5, a, 0.9 + 0.25 * (q % 3), 0.17, 0.9 + 0.3 * (q % 2), ("feuille", "feuille2", "feuille3")[q % 3])
    return f


def cloisonne(R, nord):                              # un mur nord-sud, vu par la tranche
    def f():
        if nord:
            a, b = Y(R["porte"][0] - Y0), Y(MUR) + 0.0
        else:
            a, b = 0.74, Y(R["porte"][1] - Y0)
        boite(R["x"], a, 0, 0.6, b - a, 2.0, "creme"); boite(R["x"] - 0.03, a - 0.03, 2.0, 0.66, b - a + 0.03, 0.12, "bandeau")
        if nord:
            boite(R["x"] - 0.02, a - 0.02, 0, 0.64, 0.05, 0.6, "mosaique")
    return f


def bords(m="creme", coif="bandeau", h=2.4):
    for X in (0, W - 0.8):
        boite(X, 0, 0, 0.8, Y(MUR), h, m); boite(X - 0.02, 0, h, 0.84, Y(MUR), 0.12, coif)


def bas_mur():
    boite(0.8, 0, 0, W - 1.6, 0.7, 0.62, "creme"); boite(0.8, -0.02, 0.62, W - 1.6, 0.74, 0.1, "bandeau")


def transats(L):
    for i, q in enumerate(L):
        x, y = loc(q); m = ("toile_r", "toile_v", "jaune")[i % 3]; pave(x, y - 0.36, 1.25, 0.72, 0.28, 0.06, m, 0.02); prisme([(x + 1.2, Y(y + 0.36)), (x + 1.75, Y(y + 0.36)), (x + 1.75, Y(y - 0.36)), (x + 1.2, Y(y - 0.36))], 0.34, 0.42, m); pave(x + 1.3, y - 0.3, 0.4, 0.6, 0.72, 0.09, "toile_b", 0.03)
        for a2, b2 in ((0.1, -0.3), (1.1, -0.3), (0.1, 0.24), (1.1, 0.24)):
            pave(x + a2, y + b2, 0.06, 0.06, 0, 0.3, "bois")


def parasol(k, q, m2="toile_b"):
    def f():
        x, y = loc(q); m = ("toile_r", "toile_v", "jaune")[k % 3]; cyl(x, Y(y), 0, 0.28, 0.1, "acier", n=16); cyl(x, Y(y), 0, 0.045, 2.5, "toile_b", n=10); n = 12; z = 2.05; r = 1.45
        for i in range(n):
            a, b = 2 * math.pi * i / n, 2 * math.pi * (i + 1) / n; bm = bmesh.new(); s = bm.verts.new((x, Y(y), z + 0.62)); u = bm.verts.new((x + r * math.cos(a), Y(y) + r * math.sin(a), z)); v = bm.verts.new((x + r * math.cos(b), Y(y) + r * math.sin(b), z)); u2 = bm.verts.new((x + r * math.cos(a), Y(y) + r * math.sin(a), z - 0.16)); v2 = bm.verts.new((x + r * math.cos(b), Y(y) + r * math.sin(b), z - 0.16))
            bm.faces.new((s, u, v)); bm.faces.new((u, u2, v2, v)); objet("toile", bm, m if i % 2 else m2)
        boule(x, Y(y), z + 0.68, 0.08, 0.08, 0.1, "or")
    return f


# ═══ L'ÉTAGE ════════════════════════════════════════════════════════════════
def fond_etage():
    a, b = PL["REFENDS1"][0]["x"] + 0.3, PL["REFENDS1"][1]["x"] + 0.3; yn = Y(MUR); E = loc(PL["ETOILES"]); hm = float(MUR)
    trou([(0, 0), (a, 0), (a, yn), (0, yn)], [], 0, "pont"); trou([(a, 0), (b, 0), (b, yn), (a, yn)], [], 0, "dalle_h"); trou([(b, 0), (W, 0), (W, yn), (b, yn)], [ellipse(E)], 0, "indigo")
    # la chambre des étoiles : le bassin rond, sa margelle d'or, des étoiles incrustées dans le sol et le mur, la lune
    cuve(ellipse(E), 0.62, "indigo_f", "indigo_f"); trou(ellipse(E, 1.13), [ellipse(E)], 0.14, "indigo_m"); jupe(ellipse(E, 1.13), 0.14, "mosaique_nuit"); trou(ellipse(E, 1.02), [ellipse(E, 0.99)], 0.15, "or"); trou(ellipse(E, 1.20), [ellipse(E, 1.17)], 0.012, "or")
    r = random.Random(3)
    for k in range(150):
        x, y = r.uniform(b + 0.6, W - 1.2), r.uniform(MUR + 0.6, H - 1.2); s = r.choice((0.035, 0.05, 0.075)); q = math.hypot((x - E[0]) / E[2], (y - E[1]) / E[3])
        if q > 1.22 or q < 0.94:
            cyl(x, Y(y), -0.62 if q < 0.94 else 0, s, 0.014, "etoile", n=8)
    boite(b, yn, 0, W - b, 0.5, hm, "indigo_m"); boite(b, yn - 0.05, 0.9, W - b, 0.08, 0.07, "or"); boite(b, yn - 0.12, hm - 0.24, W - b, 0.2, 0.24, "or")
    for k in range(70):
        x, z = r.uniform(b + 0.5, W - 1.2), r.uniform(1.2, hm - 0.5); s = r.choice((0.03, 0.045, 0.07)); cyl(x, yn - 0.04, z, s, 0.03, "etoile", axe='y', n=8)
    X, Z = 44.0, 3.9; C = [(X + 0.95 * math.cos(q), Z + 0.95 * math.sin(q)) for q in [math.radians(50 + 260 * i / 24) for i in range(25)]] + [(X + 0.42 + 0.78 * math.cos(q), Z + 0.12 + 0.78 * math.sin(q)) for q in [math.radians(292 - 220 * i / 20) for i in range(21)]]; prisme_vertical(C, yn - 0.12, 0.10, "lune")
    for (x0, z0), (x1, z1) in (((34.4, 2.2), (35.6, 3.3)), ((35.6, 3.3), (37.2, 2.9)), ((37.2, 2.9), (38.3, 4.2)), ((38.3, 4.2), (40.2, 4.0)), ((37.2, 2.9), (38.0, 1.8))):      # une constellation de laiton
        tube([(x0, yn - 0.05, z0), (x1, yn - 0.05, z1)], 0.018, "or", res=2); cyl(x0, yn - 0.07, z0, 0.10, 0.05, "etoile", axe='y', n=10); cyl(x1, yn - 0.07, z1, 0.10, 0.05, "etoile", axe='y', n=10)
    # le salon : le mur crème, les deux aquariums encastrés (le jeu y peint les poissons), l'ascenseur entre eux
    boite(a, yn, 0, b - a, 0.5, 0.95, "mosaique"); boite(a, yn + 0.02, 0.95, b - a, 0.5, hm - 0.95, "creme2"); boite(a, yn - 0.05, 0.95, b - a, 0.1, 0.1, "or"); boite(a, yn - 0.14, hm - 0.30, b - a, 0.3, 0.30, "bandeau")
    A = PL["AQUA"]
    for i, q in enumerate(PL["AQUARIUMS"]):
        x, w, z0, z1 = q["x"], q["w"], A["bas"], A["haut"]; boite(x - 0.18, yn - 0.16, z0 - 0.18, w + 0.36, 0.2, z1 - z0 + 0.36, "or", 0.03); boite(x, yn - 0.20, z0, w, 0.06, z1 - z0, "eau_aq2"); boite(x, yn - 0.21, z0 + (z1 - z0) * 0.45, w, 0.02, (z1 - z0) * 0.55, "eau_aq"); boite(x, yn - 0.24, z0, w, 0.05, 0.28, "gravillon")
        for k in range(7):
            X = x + 0.4 + (w - 0.8) * k / 6 + r.uniform(-0.15, 0.15); m = ("corail_r", "corail_j", "corail_v", "feuille2")[(k + i) % 4]; h = r.uniform(0.35, 1.1)
            for j in range(4):
                tube(lisse([(X, yn - 0.23, z0 + 0.2), (X + 0.10 * (j - 1.5), yn - 0.23, z0 + 0.2 + h * 0.5), (X + 0.17 * (j - 1.5), yn - 0.23, z0 + 0.2 + h * (0.8 + 0.12 * (j % 2)))], 4), 0.045, m, res=2)
        boule(x + w * 0.62, yn - 0.24, z0 + 0.34, 0.42, 0.04, 0.26, "roche"); boule(x + w * 0.26, yn - 0.24, z0 + 0.28, 0.30, 0.04, 0.18, "roche_f")
    R = loc(PL["ROTONDE"]); tapis(R[0], R[1], 4.6, 3.4)
    lettres("SALON DES POISSONS", 24.0, yn - 0.18, 5.05, 0.34, "or", 0.04)
    # les massages : des planches de cèdre, une fenêtre ronde sur des bambous, les linges roulés, la lampe de sel
    boite(0, yn, 0, a, 0.5, hm, "sapin"); boite(0, yn - 0.05, 0.9, a, 0.08, 0.1, "sapin_f"); boite(0, yn - 0.12, hm - 0.28, a, 0.24, 0.28, "sapin_f")
    for k in range(int(a / 0.62)):
        boite(k * 0.62, yn - 0.02, 0, 0.035, 0.03, hm, "sapin_f")
    for X in (4.0, 8.4, 12.6):
        cyl(X, yn - 0.06, 3.3, 1.28, 0.06, "sapin_f", axe='y', n=40); cyl(X, yn - 0.10, 3.3, 1.12, 0.06, "papier", axe='y', n=40)
        for j in range(5):
            x = X - 0.8 + 0.4 * j; z = math.sqrt(max(0, 1.10 ** 2 - (x - X) ** 2)); boite(x - 0.035, yn - 0.13, 3.3 - z, 0.07, 0.03, 2 * z * (0.8 + 0.05 * j), "bambou_f")
            for q in range(3):
                boule(x + 0.14, yn - 0.13, 3.0 + 0.4 * q + 0.1 * j, 0.17, 0.01, 0.045, "feuille3", (0, 0.5, 0))
        boite(X - 0.02, yn - 0.14, 2.2, 0.05, 0.03, 2.2, "sapin_f"); boite(X - 1.1, yn - 0.14, 3.28, 2.2, 0.03, 0.05, "sapin_f")
    for q in PL["TABLES"]:                               # la natte sous chaque table
        x, y = loc(q); pave(x - 0.55, y - 0.35, 3.0, 3.5, 0, 0.02, "natte"); pave(x - 0.55, y - 0.35, 3.0, 0.14, 0.02, 0.006, "toile_v"); pave(x - 0.55, y + 3.01, 3.0, 0.14, 0.02, 0.006, "toile_v")
    pave(1.0, 14.2, 0.8, 3.2, 0, 1.0, "sapin", 0.02)     # l'étagère aux serviettes
    for k in range(6):
        o = cyl(0, 0, 0, 0.16, 0.6, ("serviette", "toile_v", "coussin")[k % 3], axe='x', n=14); o.location = (1.1, Y(14.55 + k * 0.5), 1.16)
    for x, y in ((2.0, 8.0), (13.9, 8.4), (13.9, 21.6), (1.7, 25.6), (8.8, 27.0)):      # des bougies et des lampes de sel, à même le sol
        boule(x, Y(y), 0.24, 0.20, 0.18, 0.28, "sel"); cyl(x, Y(y), 0, 0.22, 0.06, "sapin_f", n=12)
    for x, y in ((9.0, 22.0), (11.4, 24.4), (6.6, 25.0)):   # des coussins de méditation, un jardin sec
        cyl(x, Y(y), 0, 0.5, 0.16, "coussin", n=24); cyl(x, Y(y), 0.16, 0.42, 0.05, "toile_b", n=24)
    pave(6.4, 20.0, 5.6, 1.1, 0, 0.05, "sapin_f"); pave(6.5, 20.1, 5.4, 0.9, 0.05, 0.02, "gravillon")
    for k in range(4):
        pave(6.6, 20.2 + k * 0.2, 5.2, 0.03, 0.07, 0.012, "sable_m")
    boule(8.0, Y(20.55), 0.12, 0.34, 0.26, 0.2, "roche"); boule(10.6, Y(20.6), 0.1, 0.24, 0.2, 0.15, "roche_f")
    bords()


def table_m(k):
    def f():
        x, y = loc(PL["TABLES"][k]); w, h, z = PL["TABLE"]["w"], PL["TABLE"]["h"], PL["TABLE"]["z"]
        for a, b in ((0.08, 0.1), (w - 0.2, 0.1), (0.08, h - 0.22), (w - 0.2, h - 0.22)):
            pave(x + a, y + b, 0.12, 0.12, 0, z - 0.12, "sapin_f")
        pave(x, y, w, h, z - 0.14, 0.10, "sapin", 0.03); pave(x + 0.03, y + 0.05, w - 0.06, h - 0.1, z - 0.05, 0.12, "serviette", 0.05); pave(x + 0.02, y + h * 0.52, w - 0.04, h * 0.42, z + 0.05, 0.035, ("toile_v", "coussin", "toile_r")[k], 0.02); cyl(x + w / 2, Y(y + 0.22), z + 0.05, 0.22, 0.07, "serviette", n=20)
        cyl(x + w + 0.3, Y(y + 0.2), 0, 0.17, 0.6, "sapin_f", n=14); cyl(x + w + 0.3, Y(y + 0.2), 0.6, 0.06, 0.22, "coussin", n=10); boule(x + w + 0.3, Y(y + 0.2), 0.88, 0.04, 0.04, 0.05, "etoile")   # l'huile, une bougie
    return f


def paravent(k):
    def f():
        x, y, h = loc(PL["PARAVENTS"][k])
        for j in range(4):
            s = 1 if j % 2 else -1; a, b = y + h * j / 4, y + h * (j + 1) / 4; bm = bmesh.new(); X0, X1 = x - 0.13 * s, x + 0.13 * s; V = [bm.verts.new(p) for p in ((X0, Y(a), 0.1), (X1, Y(b), 0.1), (X1, Y(b), 1.75), (X0, Y(a), 1.75))]; bm.faces.new(V); objet("papier", bm, "papier")
            for X, v in ((X0, a), (X1, b)):
                boite(X - 0.04, Y(v) - 0.04, 0, 0.08, 0.08, 1.85, "sapin_f")
            tube([(X0, Y(a), 1.8), (X1, Y(b), 1.8)], 0.04, "sapin_f", res=2)
    return f


def rotonde():                                       # la banquette ronde, ouverte au sud, autour d'une table basse
    cx, cy, rx, ry = loc(PL["ROTONDE"]); n = 40; A = [math.radians(-28 + 236 * k / n) for k in range(n + 1)]
    for r0, r1, z0, z1, m in ((0.98, 0.62, 0, 0.40, "velours"), (1.06, 0.94, 0, 0.92, "velours"), (1.075, 0.925, 0.92, 0.98, "or")):
        prisme([(cx + rx * r0 * math.cos(a), Y(cy) + ry * r0 * math.sin(a)) for a in A] + [(cx + rx * r1 * math.cos(a), Y(cy) + ry * r1 * math.sin(a)) for a in reversed(A)], z0, z1 - z0, m)
    for k, a in enumerate((0.15, 0.9, 1.57, 2.25, 3.0)):
        boule(cx + rx * 0.84 * math.cos(a), Y(cy) + ry * 0.84 * math.sin(a), 0.56, 0.24, 0.13, 0.2, ("coussin", "toile_r", "toile_b")[k % 3])


def table_basse():
    cx, cy, _, _ = loc(PL["ROTONDE"]); cyl(cx, Y(cy), 0, 0.3, 0.34, "or", n=24); cyl(cx, Y(cy), 0.34, 0.92, 0.07, "bois", n=36); tour_de([(0.02, 0), (0.16, 0.02), (0.20, 0.16), (0.10, 0.26), (0.05, 0.27)], cx - 0.2, Y(cy), 0.41, "bandeau", 16)
    for d, e in ((0.35, 0.2), (0.45, -0.25), (-0.5, -0.35)):
        cyl(cx + d, Y(cy) + e, 0.41, 0.07, 0.1, "margelle", n=10)


def tisanerie():
    C = loc(PL["TISANERIE"]); x, y, w, h = C["x"], C["y"], C["w"], C["h"]; pave(x, y, w, h, 0, 0.92, "bambou", 0.04); pave(x - 0.06, y - 0.06, w + 0.12, h + 0.12, 0.92, 0.1, "bois", 0.03); pave(x - 0.02, y + h - 0.05, w + 0.04, 0.09, 0.05, 0.22, "mosaique_or")
    tour_de([(0.02, 0), (0.30, 0.02), (0.36, 0.30), (0.26, 0.52), (0.10, 0.58), (0.05, 0.70)], x + 1.2, Y(y + 0.55), 1.02, "or", 22); tube(lisse([(x + 1.52, Y(y + 0.55), 1.2), (x + 1.8, Y(y + 0.55), 1.34), (x + 1.86, Y(y + 0.55), 1.5)], 5), 0.05, "or")
    for k in range(6):
        cyl(x + 3.0 + k * 0.42, Y(y + 0.4 + 0.3 * (k % 2)), 1.02, 0.09, 0.12, ("margelle", "bandeau", "toile_r")[k % 3], n=12)
    for k in range(4):
        cyl(x + 6.2 + k * 0.56, Y(y + 0.5), 1.02, 0.17, 0.36, ("bandeau", "toile_r", "coussin", "feuille2")[k], n=16); cyl(x + 6.2 + k * 0.56, Y(y + 0.5), 1.38, 0.19, 0.06, "sapin_f", n=16)
    lettres("TISANES", x + w / 2, Y(y + h) - 0.03, 0.34, 0.36, "or", 0.05)


def fontaine():                                      # la vasque ; le bambou qui bascule est peint par le jeu
    x, y = loc(PL["BAMBOU"]); cyl(x, Y(y), 0, 0.95, 0.34, "roche", r2=1.05, n=20); cyl(x, Y(y), 0.30, 0.82, 0.06, "eau_aq", n=20)
    for k in range(9):
        a = 2 * math.pi * k / 9; boule(x + 1.12 * math.cos(a), Y(y) + 0.86 * math.sin(a), 0.1, 0.24, 0.2, 0.17, ("roche_f", "roche")[k % 2])
    tube([(x - 1.0, Y(y) + 0.3, 0), (x - 1.0, Y(y) + 0.3, 1.5)], 0.08, "bambou"); tube([(x - 1.0, Y(y) + 0.3, 1.38), (x - 0.2, Y(y) + 0.2, 1.22)], 0.07, "bambou"); touffe(x + 1.35, y + 0.35, 0.6, 5)
    for s in (0, 0.34):
        boite(x + 0.34 + s, Y(y) + 0.02, 0.3, 0.06, 0.08, 0.66, "bambou_f")


def ascenseur1(ouvert):
    def f():
        av = PL["ASCENSEUR"]; PL["ASCENSEUR"] = loc(PL["ASC1"]); S.ascenseur(ouvert)(); C = PL["ASC1"]; C = loc(C); boite(C["x"] - 0.08, Y(C["y"] + C["h"]) - 0.08, 3.52, C["w"] + 0.16, C["h"] + 0.16, 0.03, "bandeau"); PL["ASCENSEUR"] = av   # la plaque : le mur du nord affleurait le toit, une bande noire en sortait
    return f


if NIV == "etage":
    for k in range(3):
        ajoute(f"table{k}", table_m(k))
    for k in range(2):
        ajoute(f"paravent{k}", paravent(k)); ajoute(f"nord{k}", cloisonne(PL["REFENDS1"][k], True)); ajoute(f"refend{k}", cloisonne(PL["REFENDS1"][k], False))
    for n, f in (("rotonde", rotonde), ("basse", table_basse), ("tisanerie", tisanerie), ("fontaine", fontaine), ("asc", ascenseur1(False)), ("sud", bas_mur)):
        ajoute(n, f)
    for k, (x, y, h, s) in enumerate(((17.2, 8.0, 2.6, "palme"), (30.8, 8.0, 2.4, "palme"), (30.3, 27.2, 1, "f"), (17.3, 27.2, 1, "f"), (13.6, 27.4, 2.2, "palme"))):
        ajoute(f"plante{k}", pot_plante(k, x, y, h, s))


# ═══ LE TOIT ════════════════════════════════════════════════════════════════
def capsule(B, e=0.0, n=24):
    r = B["r"] + e; y = Y(B["y"] - Y0); return [(B["x1"] + r * math.cos(a), y + r * math.sin(a)) for a in [-math.pi / 2 + math.pi * k / n for k in range(n + 1)]] + [(B["x0"] - r * math.cos(a), y - r * math.sin(a)) for a in [-math.pi / 2 + math.pi * k / n for k in range(n + 1)]]


def fond_toit():
    B = PL["BASSIN_T"]; yn = Y(MUR); trou([(0, 0), (W, 0), (W, yn), (0, yn)], [capsule(B)], 0, "pont"); boite(0, yn, -0.02, W, MUR, 0.02, "vide")
    cuve(capsule(B), 0.62, "fond_b", "mur_b"); trou(capsule(B, 0.42), [capsule(B)], 0.05, "margelle"); trou(capsule(B, 0.80), [capsule(B, 0.42)], 0.03, "mosaique"); trou(capsule(B, 0.94), [capsule(B, 0.86)], 0.025, "mosaique_or")
    mx, my = (B["x0"] + B["x1"]) / 2, Y(B["y"] - Y0) - 0.6                  # au fond : une rose des vents
    for r0, r1, m in ((2.5, 2.3, "ligne"), (2.15, 2.07, "mosaique_or")):
        trou([(mx + r0 * math.cos(2 * math.pi * q / 48), my + r0 * math.sin(2 * math.pi * q / 48)) for q in range(48)], [[(mx + r1 * math.cos(2 * math.pi * q / 48), my + r1 * math.sin(2 * math.pi * q / 48)) for q in range(48)]], -0.60, m)
    for k in range(8):
        a = math.pi * k / 4; L = 2.0 if k % 2 == 0 else 1.15; prisme([(mx + L * math.cos(a), my + L * math.sin(a)), (mx + 0.32 * math.cos(a + 0.6), my + 0.32 * math.sin(a + 0.6)), (mx, my), (mx + 0.32 * math.cos(a - 0.6), my + 0.32 * math.sin(a - 0.6))], -0.61, 0.014, "ligne" if k % 2 == 0 else "mosaique_or")
    for x in (B["x0"] - 1.0, B["x1"] + 0.4):                            # deux échelles, face au nord
        for dx in (0, 0.6):
            tube(lisse([(x + dx, yn - 0.0 - (B["y"] - Y0 - MUR) + B["r"] - 0.15, -0.5), (x + dx, Y(B["y"] - Y0) + B["r"] - 0.12, 0.5), (x + dx, Y(B["y"] - Y0) + B["r"] + 0.2, 0.8), (x + dx, Y(B["y"] - Y0) + B["r"] + 0.6, 0)], 5), 0.045, "acier")
    for X in (0, W - 0.7):                                              # le pavois, ouest et est
        boite(X, 0, 0, 0.7, yn - 0.1, 0.85, "blanc"); boite(X - 0.03, 0, 0.85, 0.76, yn - 0.1, 0.1, "bois"); boite(X + (0.7 if X == 0 else -0.05), 0, 0.2, 0.05, yn - 0.1, 0.22, "bandeau")
    V = (22.4, 10.0, 6.4, 2.0)                                          # la verrière : on voit bleuir la grande salle
    pave(V[0] - 0.2, V[1] - 0.2, V[2] + 0.4, V[3] + 0.4, 0, 0.05, "or"); pave(V[0], V[1], V[2], V[3], 0.05, 0.02, "eau_aq")
    for k in range(5):
        pave(V[0] + V[2] * k / 4 - 0.05, V[1], 0.1, V[3], 0.07, 0.03, "cadre_clair")
    pave(V[0], V[1] + V[3] / 2 - 0.04, V[2], 0.08, 0.07, 0.03, "cadre_clair")
    transats(PL["TRANSATS_T"])
    for x, y, m in ((40.2, 27.6, "toile_r"), (43.4, 28.6, "toile_v"), (8.2, 27.0, "coussin")):    # une bouée lovée de cordage, des serviettes
        pave(x, y, 1.5, 0.8, 0, 0.02, m); pave(x, y + 0.14, 1.5, 0.1, 0.02, 0.005, "toile_b"); pave(x, y + 0.54, 1.5, 0.1, 0.02, 0.005, "toile_b")
    for q in range(4):
        n = 28; tube([(6.2 + (0.62 - 0.1 * q) * math.cos(2 * math.pi * k / n), Y(23.6) + (0.62 - 0.1 * q) * math.sin(2 * math.pi * k / n), 0.05 + 0.07 * q) for k in range(n)], 0.05, "corde", ferme=True)
    for x in (10.0, 20.4, 33.0, 36.6):                                  # des taquets et des hublots de pont
        cyl(x, Y(29.4), 0, 0.42, 0.05, "or", n=26); cyl(x, Y(29.4), 0.05, 0.32, 0.02, "eau_aq", n=26)


def bastingage(y, a, b, lisses=3):
    n = max(1, round((b - a) / 1.6))
    for k in range(n + 1):
        x = a + (b - a) * k / n; cyl(x, y, 0, 0.05, 1.05, "blanc", n=10); boule(x, y, 1.08, 0.075, 0.075, 0.075, "or")
    for z in [0.30 + 0.27 * q for q in range(lisses)]:
        tube([(a, y, z), (b, y, z)], 0.028, "blanc", res=2)
    tube([(a, y, 1.03), (b, y, 1.03)], 0.05, "bois", res=3)


def bord_nord():
    y = Y(MUR) - 0.35; bastingage(y, 0.5, W - 0.5); boite(0, y - 0.05, 0, W, 0.16, 0.14, "bandeau")
    for x in (15.6, 34.6):                                              # deux bouées couronnes
        for q in range(16):
            a = 2 * math.pi * q / 16; b = 2 * math.pi * (q + 1.02) / 16; tube([(x + 0.36 * math.cos(a + (b - a) * u / 3), y - 0.1, 0.62 + 0.36 * math.sin(a + (b - a) * u / 3)) for u in range(4)], 0.10, "toile_r" if q % 4 < 2 else "blanc", res=4)


def bord_sud():
    boite(0.7, 0, 0, W - 1.4, 0.5, 0.62, "blanc"); boite(0.7, -0.02, 0.62, W - 1.4, 0.56, 0.09, "bois"); boite(0.7, -0.03, 0.14, W - 1.4, 0.04, 0.2, "bandeau")


def cabane(ouvert):
    def f():
        C = loc(PL["CABANE"]); x, y, w, h = C["x"], C["y"], C["w"], C["h"]; t = 3.2; b = Y(y + h); boite(x, b + 0.02, 0, w, h - 0.04, t, "blanc", 0.05); boite(x - 0.1, b - 0.12, t, w + 0.2, h + 0.2, 0.16, "bandeau", 0.03); boite(x - 0.02, b - 0.0, 0.0, w + 0.04, 0.04, 0.26, "bandeau")
        a, l = x + 1.3, 2.6; boite(a - 0.14, b - 0.05, 0, l + 0.28, 0.1, 2.5, "or", 0.02)
        if ouvert:
            boite(a, b - 0.07, 0.03, l, 0.06, 2.34, "globe"); boite(a + 0.12, b - 0.08, 0.3, l - 0.24, 0.05, 1.7, "bois"); boite(a, b - 0.10, 0.03, 0.2, 0.05, 2.34, "bandeau"); boite(a + l - 0.2, b - 0.10, 0.03, 0.2, 0.05, 2.34, "bandeau")
        else:
            for s in (0, 1):
                boite(a + s * l / 2 + 0.01, b - 0.08, 0.03, l / 2 - 0.02, 0.06, 2.34, "bandeau"); cyl(a + l * (0.25 + 0.5 * s), b - 0.10, 1.62, 0.34, 0.05, "or", axe='y', n=26); cyl(a + l * (0.25 + 0.5 * s), b - 0.13, 1.62, 0.25, 0.05, "globe", axe='y', n=26)
        for X in (x + 0.62, x + w - 0.62):
            cyl(X, b - 0.06, 1.7, 0.3, 0.06, "or", axe='y', n=24); cyl(X, b - 0.09, 1.7, 0.21, 0.06, "eau_aq", axe='y', n=24)
        globe(x + 0.4, y + h - 0.3, t + 0.4, 0.17); globe(x + w - 0.4, y + h - 0.3, t + 0.4, 0.17); lettres("LE PONT", x + w / 2, b - 0.06, 2.62, 0.34, "lettre", 0.05)
        cyl(x + w - 1.0, Y(y + 0.8), t + 0.16, 0.05, 1.5, "acier", n=8); prisme_vertical([(x + w - 1.0, t + 1.6), (x + w - 0.1, t + 1.42), (x + w - 1.0, t + 1.18)], Y(y + 0.8), 0.02, "toile_r")
    return f


def cheminee2():                                     # la cheminée de paquebot : celle qu'on voit de la rue ; le jeu en fait sortir la vapeur
    x, y, r = loc(PL["CHEMINEE"]); inc = 0.10
    for z0, h, m, e in ((0, 0.3, "bandeau", 0.14), (0.3, 3.0, "creme2", 0), (3.3, 1.0, "rouge", 0.03), (4.3, 0.6, "creme2", 0), (4.9, 0.42, "noir", 0.05)):
        o = cyl(0, 0, 0, r * 0.86 + e, h, m, n=44); o.location = (x + z0 * inc, Y(y), z0)
        for v in o.data.vertices:
            v.co.x += v.co.z * inc; v.co.y *= 0.72
    o = cyl(0, 0, 0, r * 0.86 - 0.16, 0.02, "ombre", n=44); o.location = (x + 5.32 * inc, Y(y), 5.32)
    for v in o.data.vertices:
        v.co.y *= 0.66
    for z in (0.9, 1.5, 2.1, 2.7):                      # les échelons
        boite(x - 0.2 + z * inc, Y(y) - r * 0.66, z, 0.44, 0.07, 0.05, "acier")
    tube(lisse([(x + r * 0.95, Y(y) - 0.4, 0), (x + r * 0.98, Y(y) - 0.4, 2.6), (x + r * 1.2, Y(y) - 0.45, 3.0), (x + r * 1.45, Y(y) - 0.5, 2.9)], 6), 0.09, "or"); cyl(x + r * 1.42, Y(y) - 0.5, 2.88, 0.12, 0.42, "or", r2=0.24, axe='x', n=18)     # la corne de brume


def mat_t(k):
    def f():
        x, y = loc(PL["MATS_T"][k]); h = PL["HAUT_T"]; cyl(x, Y(y), 0, 0.09, h, "blanc", r2=0.06, n=12); cyl(x, Y(y), 0, 0.26, 0.16, "or", n=18); boule(x, Y(y), h + 0.08, 0.13, 0.13, 0.13, "or"); boite(x - 0.03, Y(y) - 0.03, 1.4, 0.06, 0.06, 0.4, "or")
    return f


def bar():
    C = loc(PL["BAR"]); x, y, w, h = C["x"], C["y"], C["w"], C["h"]; pave(x, y, w, h, 0, 0.94, "sapin", 0.05); pave(x - 0.1, y - 0.06, w + 0.2, h + 0.16, 0.94, 0.11, "bandeau", 0.03); pave(x - 0.04, y + h - 0.05, w + 0.08, 0.09, 0.05, 0.16, "or")
    for k in range(4):
        cyl(x + 0.95 + k * 1.7, Y(y + h) - 0.03, 0.52, 0.27, 0.05, "or", axe='y', n=24); cyl(x + 0.95 + k * 1.7, Y(y + h) - 0.06, 0.52, 0.19, 0.05, "globe", axe='y', n=24)
    for k, (m, d) in enumerate((("toile_r", 0.5), ("jaune", 0.85), ("toile_v", 1.2), ("toile_b", 5.4), ("corail_r", 5.75))):
        cyl(x + d, Y(y + 0.35), 1.05, 0.10, 0.34, m, n=12); cyl(x + d, Y(y + 0.35), 1.39, 0.04, 0.16, "or", n=10)
    cyl(x + 6.4, Y(y + 0.6), 1.05, 0.26, 0.22, "acier", n=18)
    for q in range(6):
        boule(x + 6.4 + 0.13 * math.cos(q), Y(y + 0.6) + 0.13 * math.sin(q), 1.30, 0.09, 0.09, 0.09, ("jaune", "feuille2", "fleur_o")[q % 3])


def bar_fond():                                      # derrière : les bouteilles, l'auvent rayé, l'enseigne
    C = loc(PL["BAR"]); x, y, w = C["x"] - 0.2, C["y"] - 2.6, C["w"] + 1.6; pave(x, y, w, 0.6, 0, 2.1, "sapin_f", 0.03)
    for z in (0.95, 1.5):
        pave(x + 0.2, y + 0.55, w - 0.4, 0.12, z, 0.05, "sapin")
        for k in range(18):
            cyl(x + 0.45 + k * 0.44, Y(y + 0.62), z + 0.05, 0.08, 0.26 + 0.05 * (k % 3), ("feuille2", "jaune", "toile_r", "eau_aq", "toile_b", "corail_v")[(k * 5 + int(z * 2)) % 6], n=10)
    n = 14; z0, z1 = 3.05, 2.55
    for k in range(n):
        a, b = x - 0.2 + (w + 0.4) * k / n, x - 0.2 + (w + 0.4) * (k + 1) / n; bm = bmesh.new(); V = [bm.verts.new(p) for p in ((a, Y(y), z0), (b, Y(y), z0), (b, Y(y + 1.55), z1), (a, Y(y + 1.55), z1))]; bm.faces.new(V); V2 = [bm.verts.new(p) for p in ((a, Y(y + 1.55), z1), (b, Y(y + 1.55), z1), (b, Y(y + 1.55), z1 - 0.2), ((a + b) / 2, Y(y + 1.55), z1 - 0.3), (a, Y(y + 1.55), z1 - 0.2))]; bm.faces.new(V2); objet("auvent", bm, "toile_r" if k % 2 else "toile_b")
    for X in (x, x + w - 0.1):
        boite(X, Y(y + 1.5), 0, 0.1, 0.1, 2.6, "blanc")
    lettres("LE HUBLOT", x + w / 2, Y(y) - 0.02, 3.12, 0.55, "lettre", 0.08)


def tabourets():
    C = loc(PL["BAR"])
    for d in (1.2, 3.5, 5.8):
        x, y = C["x"] + d, C["y"] + 2.35; cyl(x, Y(y), 0, 0.26, 0.06, "or", n=20); cyl(x, Y(y), 0, 0.05, 0.6, "acier", n=8); cyl(x, Y(y), 0.56, 0.32, 0.10, "toile_r", n=24); cyl(x, Y(y), 0.54, 0.33, 0.04, "or", n=24)


def longuevue():
    x, y = loc(PL["LONGUEVUE"]); cyl(x, Y(y), 0, 0.34, 0.1, "or", n=20); cyl(x, Y(y), 0, 0.07, 1.05, "acier", n=10); tube([(x - 0.55, Y(y) + 0.05, 1.02), (x + 0.1, Y(y) + 0.05, 1.28)], 0.10, "or"); tube([(x + 0.1, Y(y) + 0.05, 1.28), (x + 0.62, Y(y) + 0.05, 1.49)], 0.15, "bandeau"); cyl(x + 0.60, Y(y) + 0.05, 1.48, 0.17, 0.05, "or", axe='x', n=18)


def barre():                                         # la barre du navire : on la tourne, la corne répond
    x, y = loc(PL["BARRE"]); cyl(x, Y(y), 0, 0.26, 0.9, "bois", r2=0.16, n=16); cyl(x, Y(y), 0, 0.36, 0.12, "or", n=20); z = 1.15; v = Y(y) - 0.22
    for r, m, e in ((0.62, "bois", 0.055), (0.52, "or", 0.022)):
        n = 40; tube([(x + r * math.cos(2 * math.pi * k / n), v, z + r * math.sin(2 * math.pi * k / n)) for k in range(n)], e, m, ferme=True)
    for k in range(8):
        a = math.pi * k / 4 + 0.2; tube([(x, v, z), (x + 0.84 * math.cos(a), v, z + 0.84 * math.sin(a))], 0.035, "bois", res=3); boule(x + 0.86 * math.cos(a), v, z + 0.86 * math.sin(a), 0.055, 0.055, 0.055, "or")
    cyl(x, v - 0.04, z, 0.14, 0.14, "or", axe='y', n=18)


if NIV == "toit":
    for n, f in (("nord", bord_nord), ("sud", bord_sud), ("cabane", cabane(False)), ("cheminee", cheminee2), ("bar", bar), ("barfond", bar_fond), ("tabourets", tabourets), ("longuevue", longuevue), ("barre", barre)):
        ajoute(n, f)
    for k in range(4):
        ajoute(f"mat{k}", mat_t(k))
    for k, q in enumerate(PL["PARASOLS_T"]):
        ajoute(f"parasol{k}", parasol(k, q))


# ═══ LA SERRE ═══════════════════════════════════════════════════════════════
def sentier(L, l=1.0):
    r = random.Random(len(L)); P0 = lisse([(q[0], Y(q[1] - Y0), 0) for q in L], 12)
    bm = bmesh.new(); R = []
    for i, p in enumerate(P0):
        a = Vector(P0[max(0, i - 1)]); b = Vector(P0[min(len(P0) - 1, i + 1)]); d = (b - a); d.z = 0; d = d.normalized() if d.length else Vector((1, 0, 0)); n = Vector((-d.y, d.x, 0)); w = l * (0.94 + 0.10 * math.sin(i * 0.7)); R.append((bm.verts.new(Vector(p) + n * w + Vector((0, 0, 0.012))), bm.verts.new(Vector(p) - n * w + Vector((0, 0, 0.012)))))
    for r0, r1 in zip(R, R[1:]):
        bm.faces.new((r0[0], r0[1], r1[1], r1[0]))
    objet("sente", bm, "sente")
    for i in range(0, len(P0), 2):                       # les dalles, posées en travers, jamais pareilles
        p = P0[i]; x, y = p[0] + r.uniform(-0.25, 0.25), p[1] + r.uniform(-0.2, 0.2); n = 7; a0 = r.uniform(0, 1); prisme([(x + r.uniform(0.42, 0.60) * math.cos(a0 + 2 * math.pi * k / n), y + r.uniform(0.34, 0.48) * math.sin(a0 + 2 * math.pi * k / n)) for k in range(n)], 0.02, 0.03, ("margelle", "dalle_t", "vapeur_b")[i // 2 % 3])


def blob(cx, cy, rx, ry, g, n=56, k=0.05):
    return [(cx + rx * (1 + k * math.sin(3 * a + g) + k * 0.7 * math.sin(5 * a + 2 * g)) * math.cos(a), Y(cy) + ry * (1 + k * math.sin(4 * a + g)) * math.sin(a)) for a in [2 * math.pi * q / n for q in range(n)]]


def fond_serre():
    yn = Y(MUR); cr = union(loc(PL["CRIQUE"][0]), loc(PL["CRIQUE"][1])); et = union(loc(PL["ETANG"][0]), loc(PL["ETANG"][1])); hm = float(MUR)
    trou([(0, 0), (W, 0), (W, yn), (0, yn)], [cr, et], 0, "mousse")
    # la plage : tout l'est, un bord qui ondule
    c = [(W, 0)] + [(W, yn)] + [(38.0 + 1.4 * math.sin(k * 0.9) + 0.9 * math.sin(k * 0.37 + 1), yn - (yn) * k / 26) for k in range(27)]; trou(c, [cr], 0.008, "sable2")
    cuve(cr, 0.62, "fond_c", "sable_m"); trou(union(loc(PL["CRIQUE"][0]), loc(PL["CRIQUE"][1]), 1.05), [cr], 0.012, "sable_m")
    for k in range(9):                                   # la pente douce, au sud
        E = loc(PL["CRIQUE"][0]); boule(E[0] - 9 + k * 2.2, Y(E[1] + E[3] - 0.2 - 0.9 * abs(k - 4) * 0.35), -0.86, 2.6, 1.7, 0.80, "sable_m")
    cuve(et, 0.45, "fond_e", "roche_f"); L1 = union(loc(PL["ETANG"][0]), loc(PL["ETANG"][1]), 1.03); r = random.Random(8)
    for i in range(0, len(L1), 2):                       # des pierres rondes autour de l'étang
        boule(L1[i][0], L1[i][1], 0.05, r.uniform(0.22, 0.40), r.uniform(0.18, 0.30), r.uniform(0.12, 0.24), ("roche", "roche_f", "pierre")[i // 2 % 3])
    for k in range(9):                                   # des nénuphars
        E = loc(PL["ETANG"][k % 2]); a = r.uniform(0, 6.28); d = r.uniform(0.35, 0.8); x, y = E[0] + E[2] * d * math.cos(a), Y(E[1]) + E[3] * d * math.sin(a)
        if not (16.3 < x < 19.6):
            cyl(x, y, 0.0, r.uniform(0.24, 0.40), 0.02, "feuille2", n=18)
            if k % 3 == 0:
                for q in range(6):
                    boule(x + 0.08 * math.cos(q), y + 0.08 * math.sin(q), 0.08, 0.06, 0.06, 0.07, ("lave", "fleur_b")[k // 3 % 2])
    for L in (PL["SENTIER"][:-1], PL["SENTIER2"], PL["SENTIER3"]):
        sentier(L)
    for k in range(260):                                 # la mousse n'est pas unie : des ombres d'herbe, des pousses, des pétales
        x, y = r.uniform(1.2, 37), r.uniform(9.6, 44); boule(x, Y(y), 0.0, r.uniform(0.10, 0.34), r.uniform(0.08, 0.2), 0.035, ("mousse_f", "feuille2", "mousse_f")[k % 3])
    for k in range(80):
        x, y = r.uniform(39.5, 66.5), r.uniform(20.6, 44)
        if not (46.8 < x < 60.2 and 27.0 < y < 42.2):
            boule(x, Y(y), 0.01, r.uniform(0.04, 0.12), r.uniform(0.04, 0.09), 0.04, ("margelle", "pierre", "corail_r")[k % 3])
    # le pont de bois, un peu bombé
    p = loc(PL["PONT"]); n = 30
    for k in range(n):
        u = (k + 0.5) / n; pave(p["x"], p["y"] + p["h"] * k / n + 0.02, p["w"], p["h"] / n - 0.05, 0.10, 0.10, "sapin" if k % 3 else "sapin_f", 0.02)
    for X in (p["x"] + 0.05, p["x"] + p["w"] - 0.13):
        tube([(X + 0.04, Y(p["y"] + p["h"] * k / 8), 0.72 + 0.06 * math.sin(math.pi * k / 8)) for k in range(9)], 0.05, "sapin_f", res=3)
        for k in range(9):
            boite(X, Y(p["y"] + p["h"] * k / 8) - 0.04, 0.1, 0.09, 0.09, 0.68, "sapin_f")
    # la grotte (2026-12-24) : rien ici. Aucune lumière n'entre sous la falaise, Blender n'en rendait qu'un rectangle noir ; le jeu peint son sol, sa paroi,
    # ses cristaux et son banc (`LA.grotte`, bainsLieuxArt.js), et ouvre la falaise en coupe quand on y entre
    for k in range(92):                                  # ⚠️ les tirages de ses anciens vers luisants restent : sans eux, toutes les fougères tirées après changeraient de place
        r.random()
    # le mur de verre du nord : une ossature, le ciel derrière (peint par le jeu), des silhouettes de feuillage
    boite(0, yn, 0, W, 0.4, 0.8, "roche"); boite(0, yn - 0.04, 0.8, W, 0.14, 0.12, "cadre"); boite(0, yn + 0.02, 0.92, W, 0.1, hm - 0.92, "ciel"); boite(0, yn - 0.08, hm - 0.2, W, 0.2, 0.2, "cadre")
    for k in range(int(W / 2.0) + 1):
        boite(k * 2.0 - 0.05, yn - 0.06, 0.8, 0.1, 0.1, hm - 0.8, "cadre")
    for z in (2.6, 4.4):
        boite(0, yn - 0.06, z, W, 0.08, 0.08, "cadre")
    # le terrain : des cordes tendues au sol, le sable ratissé
    V = PL["VOLLEY"]; x0, x1, y0, y1 = V["x0"], V["x1"], V["y0"] - Y0, V["y1"] - Y0; pave(x0 - 0.2, y0 - 0.2, x1 - x0 + 0.4, y1 - y0 + 0.4, 0, 0.014, "sable_m")
    pave(x0, y0, x1 - x0, y1 - y0, 0.004, 0.014, "sable2")
    for a in ((x0, y0, x1 - x0, 0.14), (x0, y1 - 0.14, x1 - x0, 0.14), (x0, y0, 0.14, y1 - y0), (x1 - 0.14, y0, 0.14, y1 - y0)):
        pave(*a, 0.02, 0.02, "bleu")
    transats(PL["TRANSATS_S"])
    for x, y, m in ((63.4, 27.6, "toile_v"), (62.6, 30.6, "coussin"), (43.0, 27.4, "toile_r"), (62.8, 36.2, "toile_r")):
        pave(x, y, 1.6, 0.85, 0.01, 0.02, m); pave(x, y + 0.12, 1.6, 0.1, 0.03, 0.005, "toile_b"); pave(x, y + 0.62, 1.6, 0.1, 0.03, 0.005, "toile_b")
    for q in PL["BANCS_S"]:
        x, y = loc(q); pave(x, y, 2.4, 0.7, 0.32, 0.12, "sapin", 0.03); pave(x + 0.2, y + 0.1, 0.14, 0.5, 0, 0.32, "or"); pave(x + 2.06, y + 0.1, 0.14, 0.5, 0, 0.32, "or")
    for k in range(70):                                  # des fougères au pied des vitres et le long des bords
        c2 = k % 3; x, y = (r.uniform(23.4, 37), r.uniform(7.7, 8.6)) if c2 == 0 else (r.uniform(1.1, 1.9), r.uniform(24, 44)) if c2 == 1 else (r.uniform(1.5, 30.5), r.uniform(44.0, 44.8)); touffe(x, y, r.uniform(0.45, 0.8), 300 + k)
    bords("roche", "cadre", 0.9)


def roche():                                         # la falaise d'où tombe la cascade ; dessous, l'entrée de la grotte
    r = random.Random(21); C = loc(PL["CASCADE"]); y = C["y"]
    def bloc(x, v, z, a, b, c, m):
        boule(x, Y(v), z, a, b, c, m, (r.uniform(-0.3, 0.3), r.uniform(-0.3, 0.3), r.uniform(0, 3)))
    for x, v, z, a, b, c in ((3.0, 8.6, 1.0, 2.2, 1.5, 1.7), (1.8, 8.2, 2.6, 1.4, 1.0, 1.4), (5.4, 8.7, 1.4, 1.7, 1.2, 1.9), (6.9, 8.7, 2.6, 1.2, 1.0, 1.7), (4.6, 8.2, 3.4, 2.0, 1.0, 1.5), (20.6, 8.0, 0.9, 1.9, 1.2, 1.5), (22.0, 8.2, 0.5, 1.2, 0.9, 1.0), (19.8, 7.9, 2.4, 1.3, 0.9, 1.5)):
        bloc(x, v, z, a, b, c, "roche")
    for k in range(13):                                  # le linteau : au-dessus de l'entrée et du rideau d'eau
        x = 7.4 + 12.0 * k / 12; bloc(x, 8.3, 4.1 + 0.35 * math.sin(k * 1.3), 1.15, 0.9, 1.05, ("roche", "roche_f")[k % 3 == 0])
    for k in range(9):
        x = 6.6 + 13.2 * k / 8; bloc(x, 7.9, 5.4 + 0.25 * math.sin(k * 2.1), 1.3, 0.8, 0.85, "roche")
    pave(C["x"] - 0.1, 7.6, C["w"] + 0.2, 1.72, 4.95, 0.30, "roche_f", 0.1); pave(C["x"] + 0.15, 7.7, C["w"] - 0.3, 1.66, 5.22, 0.05, "eau_aq")       # la lèvre d'où l'eau tombe
    for k in range(16):                                  # des lianes et des fougères accrochées
        x = 3.0 + 17.5 * k / 15
        if not (C["x"] - 0.3 < x < C["x"] + C["w"] + 0.3):
            z = 4.8 + 0.5 * math.sin(k); L = r.uniform(1.0, 2.4); tube(lisse([(x, Y(9.0), z), (x + 0.1, Y(9.15), z - L * 0.5), (x - 0.05, Y(9.2), z - L)], 5), 0.04, "feuille3", res=2)
            for q in range(5):
                boule(x + (0.1 if q % 2 else -0.1), Y(9.2), z - L * (q + 0.5) / 5, 0.11, 0.05, 0.07, ("feuille2", "feuille")[q % 2])
    for x, v, z in ((2.2, 9.3, 2.9), (5.6, 9.2, 4.2), (17.6, 8.8, 4.9), (20.4, 8.8, 3.2)):
        for q in range(8):
            feuille(x, Y(v), z, 2 * math.pi * q / 8, 0.8, 0.12, 0.45, ("feuille", "feuille2")[q % 2], 5)


def massif(k):
    def f():
        cx, cy, rx, ry = loc(PL["MASSIFS"][k]); r = random.Random(60 + k); prisme(blob(cx, cy, rx * 0.97, ry * 0.95, k), 0, 0.10, "terreau"); n = int(rx * ry * 1.5) + 5
        for q in range(n):
            a = 2.4 * q; d = math.sqrt((q + 0.5) / n) * 0.86; x, y = cx + rx * d * math.cos(a), cy + ry * d * math.sin(a); s = q % 6
            if s == 0 and rx > 3:
                bananier(x, y, r.uniform(1.1, 2.0), q)
            elif s in (1, 3):
                touffe(x, y, r.uniform(0.75, 1.15), q + 9)
            elif s == 2:
                touffe(x, y, r.uniform(0.55, 0.8), q, ("feuille_r", "feuille3", "feuille_r")); fleurs(x, y, ("fleur_v", "fleur_b")[q % 2], 3, q)
            else:
                boule(x, Y(y), 0.25, 0.55, 0.42, 0.42, ("feuille3", "feuille")[q % 2]); fleurs(x, y, ("fleur_r", "fleur_o", "fleur_j", "lave")[(q + k) % 4], 7, q, 0.58, 0.45)
        L = blob(cx, cy, rx, ry, k)
        for i in range(0, len(L), 3):
            boule(L[i][0], L[i][1], 0.05, 0.24, 0.18, 0.13, ("roche", "roche_f")[i % 2])
    return f


def palme_s(k):
    def f():
        x, y, h = loc(PL["PALMES"][k]); palmier(x, Y(y), h, 1.6, 90 + k); touffe(x + 0.1, y + 0.1, 0.55, 30 + k)
        for q in range(3):
            boule(x + 0.14 * math.cos(2 * q), Y(y) + 0.14 * math.sin(2 * q), h - 0.12, 0.13, 0.13, 0.15, "tronc")      # des noix de coco
    return f


def filet():
    V = PL["VOLLEY"]; y = Y(V["filet"] - Y0); a, b, h = V["x0"] - 0.5, V["x1"] + 0.5, V["haut"]
    for x in (a, b):
        cyl(x, y, 0, 0.10, h + 0.25, "toile_r", n=14); cyl(x, y, 0.5, 0.105, 0.35, "blanc", n=14); cyl(x, y, 1.2, 0.105, 0.35, "blanc", n=14); boule(x, y, h + 0.28, 0.12, 0.12, 0.12, "or")
    for z, e, m in ((h, 0.055, "filet"), (h - 0.95, 0.03, "filet")):
        tube([(a + (b - a) * k / 16, y, z - 0.10 * math.sin(math.pi * k / 16)) for k in range(17)], e, m, res=3)
    n = 46
    for k in range(1, n):
        u = k / n; d = 0.10 * math.sin(math.pi * u); boite(a + (b - a) * u - 0.011, y - 0.01, h - 0.95 - d, 0.022, 0.02, 0.95, "filet")
    for q in range(1, 4):
        tube([(a + (b - a) * k / 16, y, h - 0.24 * q - 0.10 * math.sin(math.pi * k / 16)) for k in range(17)], 0.011, "filet", res=2)


def chateau():
    x, y = loc(PL["CHATEAU"]); boule(x, Y(y), -0.1, 1.15, 0.85, 0.32, "sable_m"); boite(x - 0.42, Y(y) - 0.32, 0, 0.84, 0.64, 0.62, "sable2")
    for dx, dy, h in ((-0.5, -0.36, 0.9), (0.5, -0.36, 0.9), (-0.5, 0.36, 1.0), (0.5, 0.36, 1.0), (0, 0.1, 1.35)):
        cyl(x + dx, Y(y) + dy, 0, 0.21, h, "sable2", n=14); cyl(x + dx, Y(y) + dy, h, 0.24, 0.24, "sable_m", r2=0.02, n=14)
    cyl(x, Y(y) + 0.1, 1.55, 0.018, 0.45, "bois", n=6); prisme_vertical([(x, 2.0), (x + 0.34, 1.90), (x, 1.78)], Y(y) + 0.1, 0.01, "toile_r"); boite(x - 0.13, Y(y) - 0.34, 0, 0.26, 0.04, 0.32, "grotte"); cyl(x + 1.0, Y(y) - 0.35, 0, 0.17, 0.3, "toile_r", r2=0.22, n=14)


def perchoir(k):
    def f():
        x, y, h = loc(PL["PERCHOIRS"][k]); cyl(x, Y(y), 0, 0.30, 0.14, "roche", n=14); tube([(x, Y(y), 0), (x, Y(y), h)], 0.05, "sapin_f"); tube([(x - 0.5, Y(y), h), (x + 0.5, Y(y), h)], 0.045, "sapin"); n = 16
        for s in (-1, 1):
            cyl(x + s * 0.5, Y(y), h, 0.10, 0.12, "or", n=10)
    return f


def sud_serre():
    a, b = PL["PORTE_S"]["x0"], PL["PORTE_S"]["x1"]
    for x, w in ((0.8, a - 0.8), (b, W - 0.8 - b)):
        boite(x, 0, 0, w, 0.7, 0.50, "roche"); boite(x, -0.02, 0.50, w, 0.74, 0.1, "cadre")
    for x in (a - 0.3, b):
        boite(x, 0, 0, 0.3, 0.72, 1.3, "cadre_clair"); globe(x + 0.15, H - 0.35, 1.55, 0.2)


if NIV == "serre":
    ajoute("roche", roche); ajoute("filet", filet); ajoute("chateau", chateau); ajoute("sud", sud_serre)
    for k in range(len(PL["MASSIFS"])):
        ajoute(f"massif{k}", massif(k))
    for k in range(len(PL["PALMES"])):
        ajoute(f"palme{k}", palme_s(k))
    for k, q in enumerate(PL["PARASOLS_S"]):
        ajoute(f"parasol{k}", parasol(k + 1, q))
    for k in range(len(PL["PERCHOIRS"])):
        ajoute(f"perchoir{k}", perchoir(k))


# ═══ LA LUMIÈRE, LES CADRES, LA PRISE ═══════════════════════════════════════
def ossature():                                      # ce qu'on ne voit pas et qui raye le soleil : la charpente de la serre ; rien sur le toit
    if NIV == "toit":
        return
    for x in range(-20, int(W) + 24, 5 if NIV == "serre" else 9):
        boite(x, -30, 12.0, 0.26, H + 60, 0.2, "ombre")


def lampes(nuit):
    def L(t, x, y, z, e, c, **k):
        ld = bpy.data.lights.new("l", t); ld.energy = e; ld.color = c
        for q, v in k.items():
            setattr(ld, q, v)
        o = bpy.data.objects.new("l", ld); o.location = (x, Y(y), z); bpy.context.scene.collection.objects.link(o); return o
    ch, bl, ros = (1.0, 0.70, 0.38), (0.42, 0.50, 1.0), (1.0, 0.45, 0.7)
    if NIV == "etage":                                   # la chambre des étoiles est sombre même en plein jour ; les massages, à la bougie
        k = 1.0 if nuit else 0.55
        for x, y in ((2.0, 8.0), (13.9, 8.4), (13.9, 21.6), (1.7, 25.6), (8.8, 27.0)):
            L('POINT', x, y, 0.8, 46 * k, (1.0, 0.52, 0.25), shadow_soft_size=0.2)
        o = L('AREA', 40.4, 17.4, -0.5, 300 * k, (0.25, 0.42, 1.0), shape='ELLIPSE', size=10.5, size_y=7.5); o.rotation_euler = (math.pi, 0, 0); L('POINT', 44.0, 7.2, 3.9, 60 * k, (1.0, 0.86, 0.55), shadow_soft_size=0.6)
        for q in PL["AQUARIUMS"]:
            L('POINT', q["x"] + q["w"] / 2, 7.4, 2.0, 70 * k, (0.25, 0.75, 1.0), shadow_soft_size=0.8)
    if not nuit:
        return
    if NIV == "etage":
        for x, y in ((20.0, 10.0), (28.0, 10.0), (24.0, 15.0), (20.0, 21.0), (28.0, 21.0), (24.0, 26.0), (4, 13), (8.4, 13), (12.6, 13), (8, 18)):
            L('POINT', x, y, 4.4, 95, ch, shadow_soft_size=0.5)
    elif NIV == "toit":
        M = [loc(q) for q in PL["MATS_T"]]
        for a, b in ((0, 2), (1, 3), (0, 1), (2, 3)):     # la lumière des guirlandes, sans les guirlandes (elles se balancent, le jeu les peint)
            for k in range(6):
                u = (k + 0.5) / 6; L('POINT', M[a][0] + (M[b][0] - M[a][0]) * u, M[a][1] + (M[b][1] - M[a][1]) * u, 3.4, 34, ch, shadow_soft_size=0.12)
        for x, y, e in ((3.4, 9.6, 60), (7.4, 9.6, 60), (40.4, 8.8, 80), (44.4, 8.8, 80), (42.0, 12.6, 60), (6, 20, 50), (22, 28.6, 60), (31, 28.6, 60)):
            L('POINT', x, y, 2.6, e, ch, shadow_soft_size=0.3)
        o = L('AREA', 26, 17.2, -0.5, 620, (0.15, 0.95, 1.0), shape='RECTANGLE', size=20, size_y=7.4); o.rotation_euler = (math.pi, 0, 0)
    else:
        for x, y, e in ((34, 43, 90), (32, 38, 60), (24, 34.6, 60), (12, 36.8, 70), (4.8, 31, 60), (9.4, 26.4, 60), (17.6, 23.6, 60), (25.6, 25, 60), (30.6, 29, 60)):
            L('POINT', x, y, 1.6, e, ch, shadow_soft_size=0.2)
        for x, y in ((44.1, 23), (61.7, 23), (47, 34.6), (60, 34.6), (53.5, 27), (53.5, 42)):
            L('POINT', x, y, 3.6, 130, ch, shadow_soft_size=0.4)
        o = L('AREA', 53, 14, -0.5, 700, (0.2, 1.0, 0.85), shape='RECTANGLE', size=22, size_y=8); o.rotation_euler = (math.pi, 0, 0); o = L('AREA', 14, 15, -0.35, 170, (0.25, 1.0, 0.6), shape='RECTANGLE', size=11, size_y=5); o.rotation_euler = (math.pi, 0, 0)
        L('POINT', 11.5, 10.6, 2.0, 120, (0.35, 0.75, 1.0), shadow_soft_size=0.6); L('POINT', 11.5, 8.2, 1.6, 40, (0.35, 1.0, 0.75), shadow_soft_size=0.4); L('POINT', 28, 11, 2.4, 60, ros, shadow_soft_size=0.4)


NI, NJ = (3, 2) if NIV == "serre" else (2, 2); COL = [round(W * i / NI) for i in range(NI + 1)]; LIG = [0, round(H * 0.5), H]; DALLES = [(i, j) for j in range(NJ) for i in range(NI)]
def cadre_de(n):
    if "fond" in n[2:6] and n[6:].isdigit():
        i, j = DALLES[int(n[6:])]; return max(0, COL[i] - 1), min(W, COL[i + 1] + 1), max(0, H - LIG[j + 1] - 1), min(H, H - LIG[j] + 1)
    bpy.context.view_layer.update(); p = [o.matrix_world @ Vector(c) for o in GR[n] for c in o.bound_box]; u, v = [q.x for q in p], [q.y + q.z for q in p]
    return max(0, math.floor(min(u) - 0.3)), min(W, math.ceil(max(u) + 0.3)), max(0, math.floor(min(v) - 0.3)), min(H, math.ceil(max(v) + 0.3))


def main():
    sc, cam = P.scene(); P.MATS.clear(); P.ID.clear()
    for m in list(bpy.data.materials):
        bpy.data.materials.remove(m)
    P.palette(); S.matieres(); matieres2(); S.piece("fond", {"etage": fond_etage, "toit": fond_toit, "serre": fond_serre}[NIV])
    for n, f in PIECES:
        S.piece(n, f)
    S.piece("toit", ossature); noms = [f"{PRE}fond{k}" for k in range(len(DALLES))] + [n for n, _ in PIECES]
    json.dump({"mats": P.ID, "pieces": [n for n, _ in PIECES]}, open(os.path.join(OUT, "ancres-bains.json"), "w")); cadres = {n: cadre_de(n) for n in noms}
    json.dump({"H": H, "PPC": PPC, "y0": Y0, "prefixe": PRE, "cadres": cadres, "dalles": [[COL[i], LIG[j], COL[i + 1], LIG[j + 1]] for i, j in DALLES]}, open(os.path.join(OUT, "cadres-rendu.json"), "w"))
    bg = next(n for n in sc.world.node_tree.nodes if n.type == 'BACKGROUND'); bg.inputs[0].default_value = (0.86, 0.93, 1.0, 1); bg.inputs[1].default_value = {"etage": 0.62, "toit": 0.95, "serre": 0.85}[NIV]
    sun = bpy.data.objects["Soleil"]; sun.data.energy = {"etage": 2.0, "toit": 3.4, "serre": 3.0}[NIV]; sun.rotation_euler = Vector((0.40, -0.30, -0.86)).normalized().to_track_quat('-Z', 'Y').to_euler(); lampes(False)
    if NIV == "etage":                                   # la chambre des étoiles n'a pas de fenêtre : un plafond invisible lui garde sa nuit
        x = PL["REFENDS1"][1]["x"]; o = boite(x + 0.3, -12, 9.0, W - x + 12, H + 26, 0.2, "ombre"); o.visible_camera = False; GR["toit"].append(o)
    for passe in S.PASSES:
        if passe == "nuit":
            for o in [o for o in bpy.data.objects if o.type == 'LIGHT' and o.name != "Soleil"]:
                bpy.data.objects.remove(o)
            P.nocturne(sc); bg.inputs[0].default_value = (0.30, 0.36, 0.72, 1); bg.inputs[1].default_value = 0.16 if NIV != "toit" else 0.22; lampes(True)
        for n in noms:
            if SEULES and n not in SEULES and not ("fond" in SEULES and n.startswith(PRE + "fond")):
                continue
            gr = "fond" if n.startswith(PRE + "fond") and n[6:].isdigit() else n
            for g, L in GR.items():
                for o in L:
                    o.visible_camera = g == gr; o.hide_render = g in OPTIONS and g != gr
            P.cadre(sc, cam, cadres[n]); P.exr(sc, f"{passe}-{n}"); print("PIÈCE", passe, n, "OK", flush=True)


main()
