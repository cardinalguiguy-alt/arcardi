"""
 =============================================================================
 bains.py — L'INTÉRIEUR DE LA PISCINE MUNICIPALE (2026-12-22)
 La même projection, les mêmes matières et le même trait que la façade (`piscine.py`, dont tout est repris). Le plan vient du jeu
 (`node tools/bains-plan.mjs <dossier>/plan.json`) : ici Y = H − y, vers le nord ; z monte.
 Un FOND (sols, murs, bassins, tout ce qui est plat ou toujours derrière) et des PIÈCES détourées, triées par le jeu avec les personnages ;
 l'ombre de chaque pièce reste dans le fond (invisible à la caméra, présente pour le soleil). Tout deux fois : le jour, et la nuit allumée.
 ⚠️ L'EAU N'EST PAS DANS L'IMAGE : ici des bassins carrelés vus à travers une eau immobile (la teinte) ; ses reflets bougent dans le jeu.
 USAGE : blender -b -P tools/blender/bains.py -- <dossier> jour,nuit 80 40 [fond,tour,…]
 =============================================================================
"""
import sys, os, json, math, bpy, bmesh, random
from mathutils import Vector
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import piscine as P
import jungle as J
from piscine import mat, boite, cyl, boule, tube, lisse, prisme, lettres, objet, palmier, ARGS, OUT, PPC
PL = json.load(open(os.path.join(OUT, "plan.json"))); W, H, MUR = PL["W"], PL["H"], PL["MUR"]
PASSES = ARGS[1].split(",") if len(ARGS) > 1 else ["jour"]; SEULS = ARGS[4].split(",") if len(ARGS) > 4 else None
VUE = {"fond_b": 0.62, "fond_f": 2.1}   # la profondeur VUE : l'eau relève le fond (un bâton y paraît cassé) ; les lignes du fond tombent alors sous le nageur
GR = {}                              # nom de la pièce → ses objets


def piece(nom, f):
    avant = set(bpy.data.objects); f(); GR.setdefault(nom, []).extend(o for o in bpy.data.objects if o not in avant)


def Y(y):
    return H - y


def pave(x, y, w, h, z0, haut, m, bis=0.0):          # un volume dit dans le repère du jeu (y vers le sud)
    return boite(x, Y(y + h), z0, w, h, haut, m, bis)


def ellipse(E, k=1.0, n=48):
    return [(E[0] + E[2] * k * math.cos(2 * math.pi * i / n), Y(E[1]) + E[3] * k * math.sin(2 * math.pi * i / n)) for i in range(n)]


def matieres():
    mat("dalle", "#e4d3ae", 0.7, motif="dalle"); mat("dalle_t", "#cfae86", 0.8, motif="dalle"); mat("dalle_h", "#ecdfc2", 0.45, motif="dalle"); mat("margelle", "#f7efdb", 0.6, sale=0.2)
    mat("fond_b", "#7fd3d6", 0.5, motif="carreau", nuit=("#36c9cf", 0.55)); mat("mur_b", "#4fb3bd", 0.5, motif="carreau", nuit=("#2cc0cc", 0.8)); mat("fond_f", "#3f97b4", 0.5, motif="carreau", nuit=("#1f8fc0", 0.50)); mat("mur_f", "#2f7f9f", 0.5, motif="carreau", nuit=("#1f9ac8", 0.8))
    mat("fond_l", "#93e0cf", 0.6, motif="carreau", nuit=("#44d6b8", 0.55)); mat("sable", "#efd9a4", 0.95, sale=0.4, nuit=("#8fdcb0", 0.18)); mat("fond_g", "#8fb9d8", 0.5, motif="carreau", nuit=("#4a9ad8", 0.5)); mat("ligne", "#1c4d78", 0.6)
    mat("ciel", "#a9dcf0", 1.0, nuit=("#16264e", 0.5)); mat("ciel_b", "#dff3f2", 1.0, nuit=("#24356a", 0.5)); mat("globe", "#fff4d6", 0.4, nuit=("#ffd58a", 5.0)); mat("vapeur_b", "#c7ddd8", 0.6, motif="mosaique")
    mat("horloge", "#fbf5e4", 0.6, nuit=("#ffe9b8", 0.55)); mat("tableau", "#1b3a41", 0.8, nuit=("#1b3a41", 0.35)); mat("pierre", "#6d6a66", 1.0, motif="beton"); mat("braise", "#e8662c", 0.6, nuit=("#ff7a30", 4.0)); mat("sapin", "#c98f58", 0.85, motif="bois"); mat("sapin_f", "#a86f3f", 0.85, motif="bois")
    mat("toile_r", "#d2483a", 0.9); mat("toile_b", "#f4ead2", 0.9); mat("toile_v", "#2f8f8d", 0.9); mat("herbe", "#6fa552", 0.95, sale=0.5); mat("terreau", "#5b4230", 1.0); mat("flot_r", "#d8402f", 0.5); mat("flot_b", "#f6f0e2", 0.5); mat("flot_v", "#2a8f94", 0.5)
    mat("feu", "#f0922a", 0.4, nuit=("#ff9a30", 7.0)); mat("ardoise", "#66777c", 0.55, motif="beton"); mat("ardoise_f", "#465357", 0.7, motif="beton"); mat("lanterne", "#f6e3bd", 0.8, nuit=("#ffb65c", 3.4)); mat("eau_seau", "#6fd6dc", 0.3, nuit=("#3fd2d8", 0.5))
    mat("vitre_cloison", "#a8dcd8", verre=0.86); J.matieres(); mat("fleur_o", "#ff8a3a", 0.7); mat("fleur_j", "#ffc83a", 0.7); mat("fleur_v", "#b05ad0", 0.7); mat("fleur_r", "#e8455a", 0.7); mat("fleur_b", "#fff4ea", 0.7); mat("vitre_porte", "#bfe6dc", verre=0.95); mat("vitre_buee", "#e8f6f0", verre=0.90); mat("goutte", "#f2fffb", 0.2); mat("laiton_f", "#6b4e2a", 0.45); mat("jour_serre", "#a9d3a0", 1.0, nuit=("#1c4a3c", 0.7)); mat("vitre_tube", "#8fe6e6", verre=0.86); mat("eau_tube", "#1f9fce", 0.3, nuit=("#2fc4e8", 1.6)); mat("tube_i", "#a05c1c" if not P.PAL else P.PAL.get("tube_j", "#a05c1c"), 0.6); mat("tube_n", "#4a2a18", 0.8); mat("tube_c", "#e8623c", 0.35, nuit=("#e85a34", 0.25)); mat("ombre", "#000000", 1.0)


def trou(plan_ext, trous, z, m):
    """Une dalle percée : un plan moins des contours (triangulée par Blender)."""
    cu = bpy.data.curves.new("d", 'CURVE'); cu.dimensions = '2D'; cu.fill_mode = 'BOTH'; cu.extrude = 0.001
    for c in [plan_ext] + trous:
        sp = cu.splines.new('POLY'); sp.points.add(len(c) - 1); sp.use_cyclic_u = True
        for i, (x, y) in enumerate(c):
            sp.points[i].co = (x, y, 0, 1)
    cu.materials.append(P.MATS[m]); o = bpy.data.objects.new("dalle", cu); o.location = (0, 0, z); bpy.context.scene.collection.objects.link(o); return o


def rect(R, e=0.0):
    x, y, w, h = R["x"] - e, R["y"] - e, R["w"] + 2 * e, R["h"] + 2 * e
    return [(x, Y(y + h)), (x + w, Y(y + h)), (x + w, Y(y)), (x, Y(y))]


def cuve(c, prof, fond, mur):                        # les parois et le fond d'un bassin, sous le niveau des plages
    n = len(c); prisme(c, -prof - 0.05, 0.05, fond)
    bm = bmesh.new(); bas = [bm.verts.new((x, y, -prof)) for x, y in c]; haut = [bm.verts.new((x, y, 0)) for x, y in c]
    for i in range(n):
        bm.faces.new((haut[i], haut[(i + 1) % n], bas[(i + 1) % n], bas[i]))
    objet("cuve", bm, mur)


def jupe(c, h, m):                                   # le tour d'un rebord, sans son dessus
    bm = bmesh.new(); bas = [bm.verts.new((x, y, 0)) for x, y in c]; haut = [bm.verts.new((x, y, h)) for x, y in c]
    for i in range(len(c)):
        bm.faces.new((bas[i], bas[(i + 1) % len(c)], haut[(i + 1) % len(c)], haut[i]))
    objet("jupe", bm, m)


def union(E1, E2, k=1.0, n=140):                     # le contour du lagon : deux ellipses fondues (l'extérieur des deux, à l'angle près)
    cx, cy = (E1[0] + E2[0]) / 2, (Y(E1[1]) + Y(E2[1])) / 2; out = []
    for i in range(n):
        a = 2 * math.pi * i / n; r = 0.0
        for s in [q * 0.02 for q in range(1, 1500)]:
            x, y = cx + math.cos(a) * s, cy + math.sin(a) * s
            if any(((x - E[0]) / (E[2] * k)) ** 2 + ((y - Y(E[1])) / (E[3] * k)) ** 2 < 1 for E in (E1, E2)):
                r = s
        out.append((cx + math.cos(a) * r, cy + math.sin(a) * r))
    return out


def globe(x, y, z, r=0.2):
    boule(x, Y(y), z, r, r, r, "globe"); cyl(x, Y(y), z - r - 0.12, 0.09, 0.14, "or")


def fond():
    B, F, G, L, IL, J, PD = PL["BASSIN"], PL["FOSSE"], PL["FROID"], PL["LAGON"], PL["ILE"], PL["JACUZZI"], PL["PEDILUVE"]; lag = union(*L); yc = Y(PL["CLOISON"]["y"]); a, b = PL["REFENDS"][0]["x"] + 0.3, PL["REFENDS"][1]["x"] + 0.3
    trou([(0, yc), (W, yc), (W, Y(MUR)), (0, Y(MUR))], [rect(B), rect(F), rect(PD)], 0, "dalle")
    trou([(0, 0), (a, 0), (a, yc), (0, yc)], [rect(G)], 0, "dalle_t"); trou([(a, 0), (b, 0), (b, yc), (a, yc)], [], 0, "dalle_h"); trou([(b, 0), (W, 0), (W, yc), (b, yc)], [lag, ellipse(J)], 0, "dalle")
    # les bassins et leur margelle
    for R, f, m in ((B, "fond_b", "mur_b"), (F, "fond_f", "mur_f"), (G, "fond_g", "mur_b")):
        cuve(rect(R), VUE.get(f, R["prof"]), f, m); ext = rect(R, 0.42); trou(ext, [rect(R)], 0.035, "margelle"); trou(rect(R, 0.86), [ext], 0.02, "mosaique"); trou(rect(R, 0.98), [rect(R, 0.92)], 0.02, "mosaique_or")
    cuve(rect(PD), 0.12, "mosaique", "mosaique"); trou(rect(PD, 0.22), [rect(PD)], 0.03, "margelle")
    cuve(lag, 0.9, "fond_l", "mur_b"); trou(union(*L, 1.045), [lag], 0.03, "margelle"); trou(ellipse(J, 1.16), [ellipse(J)], 0.16, "margelle"); cuve(ellipse(J), 0.7, "fond_l", "mur_b"); jupe(ellipse(J, 1.16), 0.16, "mosaique")
    trou(ellipse(J, 0.985), [ellipse(J, 0.80)], -0.35, "margelle")
    # la plage de sable en pente douce, au bord du lagon ; l'îlot
    boule(L[0][0] + 2.0, Y(L[0][1] + 5.6), -1.30, 6.0, 2.3, 0.78, "sable"); boule(IL[0], Y(IL[1]), -0.5, IL[2], IL[3], 0.80, "sable"); boule(IL[0], Y(IL[1]), -0.28, IL[2] * 0.76, IL[3] * 0.72, 0.68, "herbe")
    rnd = random.Random(11)
    for k in range(26):                                  # des galets et des coquillages, sur la plage et l'îlot
        q = rnd.uniform(0, 2 * math.pi); boule(IL[0] + IL[2] * 0.86 * math.cos(q), Y(IL[1]) + IL[3] * 0.84 * math.sin(q), 0.02, rnd.uniform(0.07, 0.16), rnd.uniform(0.06, 0.12), 0.07, ("pierre", "margelle", "toile_b")[k % 3])
    # les lignes au fond, une bande sombre et son T ; les flotteurs, eux, bougent : ils sont peints par le jeu (2026-12-24)
    n = PL["LIGNES"]; l = B["h"] / n; pv = VUE["fond_b"]
    for k in range(n):
        y = B["y"] + (k + 0.5) * l - pv + 0.06; pave(B["x"] + 2.0, y - 0.15, B["w"] - 4.0, 0.30, -pv, 0.012, "ligne")
        for x in (B["x"] + 2.0, B["x"] + B["w"] - 2.3):
            pave(x, y - 0.55, 0.3, 1.10, -pv, 0.012, "ligne")
    # au milieu du grand bassin, sous l'eau : une rose de mosaïque et deux dauphins stylisés
    mx, my = B["x"] + B["w"] / 2, Y(B["y"] + B["h"] / 2 - pv)
    for r0, r1, m in ((3.5, 3.2, "ligne"), (3.05, 2.95, "mosaique_or")):
        trou([(mx + r0 * 1.25 * math.cos(2 * math.pi * q / 60), my + r0 * math.sin(2 * math.pi * q / 60)) for q in range(60)], [[(mx + r1 * 1.25 * math.cos(2 * math.pi * q / 60), my + r1 * math.sin(2 * math.pi * q / 60)) for q in range(60)]], -pv + 0.014, m)
    for s in (1, -1):                                    # deux dauphins qui se suivent : le dos arqué, le rostre, l'aileron, la queue en fourche
        dos = [(-2.05 + 3.7 * u, 0.55 + 1.05 * math.sin(math.pi * u) - 0.55 * u) for u in [q / 14 for q in range(15)]]; ventre = [(1.45 - 3.0 * u, 0.02 + 0.62 * math.sin(math.pi * u) * (0.75 + 0.25 * u) + 0.42 * u) for u in [q / 14 for q in range(15)]]
        for C, h in ((dos + ventre + [(-2.45, 0.40)], 0.016), ([(-0.55, 1.35), (0.35, 1.95), (0.42, 1.28)], 0.017), ([(1.50, 0.05), (2.35, 0.32), (2.02, -0.10), (2.12, -0.72), (1.45, -0.05)], 0.017), ([(-0.95, 0.62), (-0.55, 0.05), (-0.35, 0.68)], 0.017)):
            prisme([(mx + s * px * 1.02, my + s * (py + 0.22)) for px, py in C], -pv, h, "ligne")
    for p in PL["PLOTS"]:
        pave(p["x"] - 0.55, p["y"] - 0.55, 1.10, 1.10, 0, p["z"], "creme2", 0.05); pave(p["x"] - 0.48, p["y"] - 0.48, 1.0, 0.96, p["z"], 0.03, "bandeau"); pave(p["x"] - 0.1, p["y"] - 0.42, 0.10, 0.84, p["z"] + 0.03, 0.02, "toile_b")
    for (x, y) in ((B["x"] + 0.9, B["y"]), (B["x"] + B["w"] - 1.6, B["y"]), (F["x"] + 0.9, F["y"]), (F["x"] + F["w"] - 1.6, F["y"])):       # les échelles
        for dx in (0, 0.7):
            tube(lisse([(x + dx, Y(y) - 0.12, -0.8), (x + dx, Y(y) - 0.12, 0.45), (x + dx, Y(y) + 0.14, 0.82), (x + dx, Y(y) + 0.55, 0.4), (x + dx, Y(y) + 0.55, 0)], 5), 0.05, "acier")
        for z in (-0.6, -0.35, -0.1):
            boite(x, Y(y) - 0.16, z, 0.7, 0.08, 0.05, "acier")
    murs()
    for i, (x, y) in enumerate(PL["TRANSATS"]):
        m = ("toile_r", "toile_v", "jaune")[i % 3]; pave(x, y - 0.36, 1.25, 0.72, 0.28, 0.06, m, 0.02); prisme([(x + 1.2, Y(y + 0.36)), (x + 1.75, Y(y + 0.36)), (x + 1.75, Y(y - 0.36)), (x + 1.2, Y(y - 0.36))], 0.34, 0.42, m); pave(x + 1.3, y - 0.3, 0.4, 0.6, 0.72, 0.09, "toile_b", 0.03)
        for a2, b2 in ((0.1, -0.3), (1.1, -0.3), (0.1, 0.24), (1.1, 0.24)):
            pave(x + a2, y + b2, 0.06, 0.06, 0, 0.3, "bois")
        if i % 2 == 0:                                   # une petite table, un verre à paille
            cyl(x + 2.3, Y(y), 0, 0.05, 0.4, "acier", n=8); cyl(x + 2.3, Y(y), 0.4, 0.26, 0.04, "toile_b", n=16); cyl(x + 2.26, Y(y), 0.44, 0.06, 0.16, ("jaune", "toile_r")[i // 2 % 2], n=10)
    for x, y in PL["BANCS"]:
        pave(x, y, 0.8, 2.4, 0.32, 0.12, "bois", 0.03); pave(x + 0.1, y + 0.2, 0.6, 0.12, 0, 0.32, "or"); pave(x + 0.1, y + 2.1, 0.6, 0.12, 0, 0.32, "or")
    # entre les deux bassins, une étoile de mer de mosaïque
    prisme([(60.0 + math.cos(math.pi / 2 + q * math.pi / 5) * (1.5 if q % 2 == 0 else 0.56), Y(26.4) + math.sin(math.pi / 2 + q * math.pi / 5) * (1.5 if q % 2 == 0 else 0.56)) for q in range(10)], 0.002, 0.008, "mosaique_or")
    # la rose des vents du hall
    cx, cy = 32.5, 47.4; e = lambda k: ellipse([cx, cy, 5.0 * k, 3.6 * k], 1.0, 72)
    trou(e(1.0), [e(0.88)], 0.006, "bandeau"); trou(e(0.85), [e(0.82)], 0.006, "or"); trou(e(0.42), [e(0.39)], 0.006, "or")
    for k in range(16):
        a2 = k * math.pi / 8; r = 3.95 if k % 4 == 0 else 2.7 if k % 2 == 0 else 1.7; c, s = math.cos(a2), math.sin(a2); q = 0.46 if k % 2 == 0 else 0.22
        prisme([(cx + c * r, Y(cy) + s * r * 0.72), (cx - s * q, Y(cy) + c * q * 0.72), (cx, Y(cy)), (cx + s * q, Y(cy) - c * q * 0.72)], 0.004 + 0.001 * (k % 4 == 0), 0.006, "mosaique_or" if k % 4 == 0 else "bandeau" if k % 2 == 0 else "toile_r")
    # le tapis de l'entrée, les douches des thermes, le seau du bain froid
    pave(PL["PORTE"]["x0"] + 0.3, 52.2, PL["PORTE"]["x1"] - PL["PORTE"]["x0"] - 0.6, 1.7, 0, 0.02, "toile_v"); pave(PL["PORTE"]["x0"] + 0.5, 52.4, PL["PORTE"]["x1"] - PL["PORTE"]["x0"] - 1.0, 1.3, 0.02, 0.01, "bandeau")
    for x in (13.4, 14.8, 16.2):
        tube(lisse([(x, 0.95, 0.1), (x, 0.95, 2.1), (x, 1.25, 2.35), (x, 1.6, 2.2)], 6), 0.05, "or"); cyl(x, 1.62, 2.06, 0.2, 0.1, "or", r2=0.08)
    pave(12.7, 52.8, 4.1, 1.2, 0.0, 0.02, "mosaique")
    cyl(8.7, Y(45.9), 0, 0.26, 0.42, "sapin", r2=0.32)
    for x, y, z in ((1.6, 44.6, 1.0), (16.2, 44.0, 1.0), (18.4, 37.4, 1.3), (46.2, 53.0, 1.0), (48.2, 44.6, 1.0), (92.6, 45.0, 1.0), (48.2, 50.2, 1.0), (92.6, 38.4, 1.0)):
        globe(x, y, z)


def murs():
    # le mur du nord : sept cases de haut, ses grandes baies, sa frise de vagues, l'horloge, le tableau, la porte de la serre
    hm = float(MUR); y0 = Y(MUR); T, HO, SE, BA = PL["TABLEAU"], PL["HORLOGE"], PL["SERRE"], PL["BAIE"]; ga, gb = SE["x0"], SE["x1"]
    for u, v in ((0, ga), (gb, W)):                      # 2026-12-24 — le mur est VRAIMENT percé à la porte de la serre : on voit derrière
        boite(u, y0, 0, v - u, 0.5, 0.95, "mosaique"); boite(u, y0 + 0.02, 0.95, v - u, 0.5, hm - 0.95, "creme2"); boite(u, y0 - 0.05, 0.95, v - u, 0.1, 0.10, "or")
    prisme_vertical([(ga, hm), (ga, 3.4)] + [((ga + gb) / 2 - (gb - ga) / 2 * math.cos(q), 3.4 + 1.3 * math.sin(q)) for q in [math.pi * k / 24 for k in range(1, 24)]] + [(gb, 3.4), (gb, hm)], y0 + 0.02, 0.5, "creme2")
    boite(0, y0 - 0.14, hm - 0.30, W, 0.3, 0.30, "bandeau"); boite(0, y0 - 0.16, hm - 0.40, W, 0.3, 0.08, "or")
    def arche(x, w, bas, haut, arc, couches):
        for m, e, d in couches:
            pts = [(x, bas), (x + w, bas), (x + w, haut)] + [(x + w / 2 + w / 2 * math.cos(q), haut + arc * math.sin(q)) for q in [math.pi * k / 18 for k in range(1, 18)]] + [(x, haut)]; cz = (bas + haut + arc) / 2; h = haut + arc - bas; cx = x + w / 2
            bm = bmesh.new(); vs = [bm.verts.new((cx + (px - cx) * (1 + e * 2 / w), y0 - d, cz + (pz - cz) * (1 + e * 2 / h))) for px, pz in pts]; bm.faces.new(vs); objet("baie", bm, m)
    for x in PL["BAIES"]:
        w = BA["w"]; arche(x, w, BA["bas"], BA["haut"], BA["arc"], (("bandeau", 0.18, 0.03), ("cadre_clair", 0.08, 0.05), ("ciel", 0.0, 0.07))); boite(x, y0 - 0.075, BA["bas"], w, 0.01, 1.1, "ciel_b")
        for dx in (w / 4, w / 2, 3 * w / 4):
            boite(x + dx - 0.035, y0 - 0.12, BA["bas"], 0.07, 0.06, BA["haut"] - BA["bas"] + BA["arc"] * (0.98 if dx == w / 2 else 0.82), "cadre_clair")
        for z in (2.5, 3.5, BA["haut"]):
            boite(x, y0 - 0.12, z, w, 0.06, 0.07, "cadre_clair")
        boite(x - 0.2, y0 - 0.28, BA["bas"] - 0.16, w + 0.4, 0.34, 0.12, "creme")
    # LA PORTE DE LA SERRE (refaite le 2026-12-24 : « peinte trop négligemment, il faut plus de réalisme pour apercevoir la végétation par transparence et représenter le verre »).
    # Derrière, un vrai morceau de la serre (les plantes de `jungle.py`, son dallage, sa lumière) ; devant, du verre : des montants fins, deux reflets en biais, la buée au bas des vitres.
    x, w = SE["x0"], SE["x1"] - SE["x0"]; G = J.Lot(); r = random.Random(9); yb = y0 + 3.4; cx = x + w / 2
    boite(x - 1.0, y0 + 0.02, -0.02, w + 2.0, 3.6, 0.02, "humus"); boite(x - 1.0, yb, 0, w + 2.0, 0.1, 7.0, "jour_serre"); J.opus(G, [(cx, y0 + 0.0, 0), (cx - 0.1, y0 + 1.2, 0), (cx + 0.3, y0 + 2.4, 0), (cx + 0.9, y0 + 3.4, 0)], r, 0.62)
    J.palmier(G, x + 0.75, y0 + 2.9, 2.5, r, 0.85); J.bananier(G, x + w - 0.6, y0 + 2.4, 2.5, r); J.bambou(G, x + w - 1.3, y0 + 3.1, 3.4, r, 6); J.arborescente(G, x + 1.5, y0 + 3.0, 1.6, r)
    for X, d, k, t in ((0.35, 0.75, 1.0, 0), (0.95, 1.35, 1.0, 1), (0.2, 1.7, 1.2, 1), (3.75, 0.7, 0.95, 1), (3.2, 1.25, 1.05, 0), (3.9, 1.6, 1.2, 2), (1.35, 2.2, 0.9, 0), (2.9, 2.5, 0.9, 1)):
        (J.monstera, J.alocasia, J.strelitzia)[t](G, x + X, y0 + d, k, r)
    for k in range(26):
        X = r.uniform(0.1, w - 0.1); d = r.uniform(0.35, 3.0)
        if abs(X - w / 2 - 0.1 * d) > 0.75:
            J.fougere(G, x + X, y0 + d, r.uniform(0.35, 0.6), r)
    for X, d, c in ((0.9, 0.5, "f_rouge"), (3.35, 0.55, "f_rose"), (0.55, 1.2, "fleur_o")):
        J.bromelia(G, x + X, y0 + d, 0.55, r, c)
    for k in range(9):                                   # des lianes devant le cintre
        X = x + 0.3 + (w - 0.6) * k / 8; z = 4.7 - 0.9 * abs(k - 4) / 4; L_ = r.uniform(0.4, 1.3); J.courbe(G, [(X, y0 + 0.8, z), (X + 0.05, y0 + 0.75, z - L_)], 0.018, "f_moyen", 0.01, 4)
        for q in range(int(L_ * 8)):
            J.limbe(G, (X, y0 + 0.75, z - q / 8), -1.57 + r.uniform(-1.3, 1.3), 0.17, 0.06, 0.0, -1.1, ("f_vif", "f_clair", "f_moyen")[q % 3], "coeur", 4)
    G.pose()
    cintre = lambda k, e=0.0: (cx - (w / 2 + e) * math.cos(math.pi * k / 24), 3.4 + (1.3 + e) * math.sin(math.pi * k / 24))
    prisme_vertical([(x, 0.0), (x + w, 0.0)] + [cintre(24 - k) for k in range(25)], y0 - 0.02, 0.02, "vitre_porte")
    for h, m in ((0.45, "vitre_buee"), (0.85, "vitre_buee"), (1.15, "vitre_buee")):      # la buée : trois voiles, plus denses en bas
        prisme_vertical([(x, 0.06)] + [(x + w * q / 24, h + 0.09 * math.sin(q * 1.3 + h * 5) + 0.05 * math.sin(q * 3.1)) for q in range(25)] + [(x + w, 0.06)], y0 - 0.035 - 0.004 * h, 0.004, m)
    for k in range(46):                                  # les gouttes, et trois traînées qui ont coulé
        X, z = x + r.uniform(0.15, w - 0.15), r.uniform(0.12, 1.3) ** 1.1; boite(X, y0 - 0.05, z, 0.028, 0.004, 0.04 if k % 12 else 0.34, "goutte")
    for e, l, m in ((0.20, 0.10, "or"), (0.10, 0.10, "bandeau"), (0.0, 0.07, "laiton_f")):      # l'encadrement : trois moulures, puis des fers fins
        tube([(x - e, y0 - 0.06, 0.0), (x - e, y0 - 0.06, 3.4)] + [(cintre(k, e)[0], y0 - 0.06, cintre(k, e)[1]) for k in range(1, 24)] + [(x + w + e, y0 - 0.06, 3.4), (x + w + e, y0 - 0.06, 0.0)], l * 0.62, m, res=3)
    for dx, e in ((w / 2, 0.050), (w / 4, 0.022), (3 * w / 4, 0.022)):
        boite(x + dx - e, y0 - 0.09, 0.0, e * 2, 0.06, 3.4, "laiton_f")
    for z, e in ((0.0, 0.16), (1.16, 0.045), (2.28, 0.045), (3.36, 0.09)):
        boite(x, y0 - 0.09, z, w, 0.06, e, "laiton_f")
    for k in (6, 12, 18):                                # l'imposte : un éventail
        X, z = cintre(k); tube([(cx, y0 - 0.07, 3.4), (X, y0 - 0.07, z)], 0.024, "laiton_f", res=2)
    tube([(cx + 0.55 * math.cos(math.pi * k / 12), y0 - 0.07, 3.4 + 0.42 * math.sin(math.pi * k / 12)) for k in range(13)], 0.024, "laiton_f", res=2)
    for q in (-1, 1):                                    # deux longues poignées de laiton
        tube([(cx + q * 0.20, y0 - 0.20, 0.95), (cx + q * 0.20, y0 - 0.20, 1.95)], 0.035, "or")
        for z in (1.02, 1.88):
            tube([(cx + q * 0.20, y0 - 0.20, z), (cx + q * 0.20, y0 - 0.06, z)], 0.022, "or", res=2)
    lettres("LA SERRE", x + w / 2, y0 - 0.055, 5.05, 0.52, "lettre", 0.05)       # presque contre le mur : à 0,12, leur halo de nuit se voyait un cran au-dessus d'elles
    bx, bz = T["x"], hm - (T["y"] + T["h"]); boite(bx - 0.3, y0 - 0.16, bz - 0.28, T["w"] + 0.6, 0.14, T["h"] + 0.56, "or"); boite(bx, y0 - 0.2, bz, T["w"], 0.1, T["h"], "tableau")
    X, z, r = HO["x"], HO["z"], HO["r"]; cyl(X, y0 - 0.12, z, r + 0.2, 0.12, "or", axe='y', n=48); cyl(X, y0 - 0.2, z, r, 0.12, "horloge", axe='y', n=48)
    for k in range(12):
        a = k * math.pi / 6; g = 0.17 if k % 3 == 0 else 0.09; boite(X + math.sin(a) * r * 0.84 - g / 2, y0 - 0.22, z + math.cos(a) * r * 0.84 - g / 2, g, 0.02, g, "noir")
    x = 0.8
    while x < W:          # les vagues d'or, au-dessus de la plinthe
        if not (SE["x0"] - 0.6 < x < SE["x1"] + 0.1):
            tube([(x + 0.8 * t / 8, y0 - 0.05, 1.22 + 0.10 * math.sin(2 * math.pi * t / 8)) for t in range(9)], 0.032, "or", res=2)
        x += 0.8
    for k in range(20):   # les colonnes, entre les baies
        x = 1.25 + BA["pas"] * k
        if x > W - 0.5 or T["x"] - 0.5 < x < T["x"] + T["w"] + 0.5 or SE["x0"] - 0.5 < x < SE["x1"] + 0.5 or abs(x - HO["x"]) < HO["r"] + 0.4:
            continue
        cyl(x, y0 - 0.36, 0, 0.20, hm - 0.3, "creme", n=16); cyl(x, y0 - 0.36, 0, 0.30, 0.4, "bandeau", n=16); cyl(x, y0 - 0.36, hm - 0.85, 0.31, 0.45, "or", n=16); globe(x, MUR + 0.72, 4.9, 0.2)
    # contre le mur de l'ouest : les planches de nage, les bouées
    pave(1.0, 15.0, 0.8, 3.2, 0, 0.12, "bois"); pave(1.0, 15.0, 0.1, 3.2, 0, 1.0, "bois")
    for k in range(9):
        o = boite(-0.24, -0.04, 0, 0.5, 0.08, 0.75, ("toile_r", "jaune", "toile_v")[k % 3], 0.03); o.location = (1.5, Y(15.25 + k * 0.34), 0.13); o.rotation_euler = (0.14, 0, 0)
    for k, (y, z, m) in enumerate(((19.9, 0.12, "toile_r"), (19.9, 0.36, "blanc"), (19.9, 0.60, "toile_r"), (20.75, 0.12, "blanc"), (20.75, 0.36, "toile_r"))):
        n = 20; tube([(1.5 + 0.36 * math.cos(2 * math.pi * q / n), Y(y) + 0.33 * math.sin(2 * math.pi * q / n), z) for q in range(n)], 0.13, m, ferme=True)
    for X in (0, W - 0.8):          # les murs de côté, vus par la tranche
        boite(X, 0, 0, 0.8, Y(MUR), 2.4, "creme"); boite(X - 0.02, 0, 2.4, 0.84, Y(MUR), 0.12, "bandeau")
    # le sauna et le hammam : trois murets et ce qu'ils gardent (leurs cotes n'ont PAS changé : sa demande)
    S = PL["SAUNA"]; x, y, w, h = S["x"], S["y"], S["w"], S["h"]; pave(x, y, w, h, 0, 0.03, "sapin_f"); pave(x, y, w, 0.18, 0, 2.0, "sapin"); pave(x, y, 0.16, h, 0, 1.0, "sapin"); pave(x + w - 0.16, y, 0.16, h, 0, 1.0, "sapin")
    pave(x + 0.2, y + 0.18, w - 1.5, 0.62, 0, 0.75, "sapin_f", 0.02); pave(x + 0.2, y + 0.8, w - 1.5, 0.5, 0, 0.38, "sapin", 0.02); pave(x + w - 1.15, y + 0.3, 0.85, 0.7, 0, 0.62, "noir", 0.03); pave(x + w - 1.05, y + 1.0, 0.6, 0.02, 0.12, 0.26, "braise")
    rnd = random.Random(4)
    for k in range(26):
        boule(x + w - 0.72 + rnd.uniform(-0.32, 0.32), Y(y + 0.65 + rnd.uniform(-0.24, 0.24)), 0.68 + rnd.uniform(0, 0.12), 0.11, 0.1, 0.09, "pierre")
    S = PL["HAMMAM"]; x, y, w, h = S["x"], S["y"], S["w"], S["h"]; pave(x, y, w, h, 0, 0.03, "vapeur_b"); pave(x, y, w, 0.2, 0, 2.0, "mosaique"); pave(x, y, 0.18, h, 0, 1.0, "mosaique"); pave(x + w - 0.18, y, 0.18, h, 0, 1.0, "mosaique")
    pave(x + 0.2, y + 0.2, w - 0.4, 0.7, 0, 0.5, "vapeur_b", 0.03); pave(x + 0.2, y + 0.9, 0.7, h - 1.4, 0, 0.42, "vapeur_b", 0.03); pave(x + w - 0.9, y + 0.9, 0.7, h - 1.4, 0, 0.42, "vapeur_b", 0.03)
    for q in range(3):
        cyl(x + 1.6 + q * 1.5, Y(y) - 0.24, 1.35, 0.36, 0.04, "mosaique_or", axe='y', n=8)
    cyl(x + w / 2, Y(y + 2.5), 0, 0.62, 0.3, "margelle", n=8); cyl(x + w / 2, Y(y + 2.5), 0.3, 0.5, 0.02, "fond_g", n=8)


def cloison():          # la grande cloison de verre entre la nef et le bas, percée de trois passages
    y = Y(PL["CLOISON"]["y"]); h = PL["CLOISON"]["h"]; bords = [0.8] + [v for p in PL["CLOISON"]["portes"] for v in p] + [W - 0.8]
    for a, b in zip(bords[0::2], bords[1::2]):
        boite(a, y - 0.1, 0, b - a, 0.3, 0.5, "creme"); boite(a, y - 0.12, 0, b - a, 0.02, 0.22, "mosaique"); boite(a, y - 0.13, 0.5, b - a, 0.36, 0.07, "or"); boite(a, y + 0.02, 0.57, b - a, 0.05, h - 0.72, "vitre_cloison"); boite(a, y - 0.06, h - 0.15, b - a, 0.22, 0.15, "bandeau")
        n = max(1, round((b - a) / 1.5))
        for k in range(n + 1):
            boite(a + (b - a - 0.1) * k / n, y - 0.05, 0.5, 0.1, 0.2, h - 0.5, "cadre_clair")
    for a, b in PL["CLOISON"]["portes"]:
        for x in (a - 0.12, b - 0.12):
            boite(x, y - 0.16, 0, 0.24, 0.42, h + 0.15, "creme2"); globe(x + 0.12, PL["CLOISON"]["y"], h + 0.42, 0.17)


def refend(k, nord=False):
    def f():
        R = PL["REFENDS"][k]
        if nord:
            a, b = Y(R["porte"][0]), Y(PL["CLOISON"]["y"]) - 0.13; boite(R["x"], a, 0, PL["EP"], b - a, 2.0, "creme"); boite(R["x"] - 0.03, a - 0.03, 2.0, PL["EP"] + 0.06, b - a + 0.03, 0.12, "bandeau"); boite(R["x"] - 0.02, a - 0.02, 0, PL["EP"] + 0.04, 0.05, 0.6, "mosaique"); return
        b = Y(R["porte"][1]); boite(R["x"], 0.76, 0, PL["EP"], b - 0.76, 2.0, "creme"); boite(R["x"] - 0.03, 0.76, 2.0, PL["EP"] + 0.06, b - 0.73, 0.12, "bandeau")
    return f


def sud():
    a, b = PL["PORTE"]["x0"], PL["PORTE"]["x1"]
    for x, w in ((0.8, a - 0.8), (b, W - 0.8 - b)):
        boite(x, 0, 0, w, 0.7, 0.62, "creme"); boite(x, -0.02, 0.62, w, 0.74, 0.1, "bandeau")
    for x in (a - 0.3, b):
        boite(x, 0, 0, 0.3, 0.72, 1.3, "creme2"); globe(x + 0.15, H - 0.35, 1.55, 0.2)


def plongeoir(k):        # 2026-12-24 — de profil, vers l'ouest : une tour, sa planche au-dessus de l'eau, l'échelle sur la face qu'on voit
    def f():
        q = PL["PLONGEOIRS"][k]; z, g, yc = q["z"], q["large"], Y(q["y"]); x0, x1 = q["base"] - 0.9, q["base"] + 1.7; ys = yc - g / 2
        if z > 3:                                        # les deux hautes : un pylône arrondi, percé de hublots, cerclé d'or
            cyl(x0 + g / 2, yc, 0, g / 2 - 0.12, z - 0.16, "creme2", n=36); boite(x0 + g / 2, ys + 0.12, 0, x1 - x0 - g / 2, g - 0.24, z - 0.16, "creme2")
            for h, e, m in ((0.55, 0.05, "mosaique"), (0.10, 0.07, "or")):
                Z = 0 if m == "mosaique" else 0.55; cyl(x0 + g / 2, yc, Z, g / 2 - 0.12 + e, h, m, n=36); boite(x0 + g / 2, ys + 0.12 - e, Z, x1 - x0 - g / 2 + e, g - 0.24 + 2 * e, h, m)
            n = 3 if z > 6 else 1
            for i in range(n):
                zz = 1.75 + i * 1.55; X = x0 + 1.05; cyl(X, ys + 0.10, zz, 0.36, 0.06, "or", axe='y', n=26); cyl(X, ys + 0.06, zz, 0.27, 0.06, "ciel", axe='y', n=26)
            for h in (z - 0.75, z - 0.95):
                cyl(x0 + g / 2, yc, h, g / 2 - 0.08, 0.09, "bandeau", n=36); boite(x0 + g / 2, ys + 0.08, h, x1 - x0 - g / 2, g - 0.16, 0.09, "bandeau")
        else:
            boite(x0 + 0.5, ys + 0.1, 0, x1 - x0 - 0.6, g - 0.2, z - 0.12, "creme2"); boite(x0 + 0.44, ys + 0.05, 0, x1 - x0 - 0.5, g - 0.1, min(0.42, z * 0.4), "mosaique")
        # le tablier et la planche : le bois clair au-dessus, l'antidérapant blanc
        boite(x0 - 0.05, ys, z - 0.16, x1 - x0 + 0.1, g, 0.16, "bandeau", 0.03); l = g if z > 3 else g * 0.72
        boite(q["bout"], yc - l / 2, z - 0.13, x0 - q["bout"] + 0.2, l, 0.13, "bandeau", 0.02); boite(q["bout"] + 0.05, yc - l / 2 + 0.06, z, x1 - q["bout"] - 0.1, l - 0.12, 0.02, "toile_b"); boite(q["bout"] + 0.05, yc - l / 2 + 0.06, z + 0.021, 0.22, l - 0.12, 0.01, "toile_r")
        if z <= 3:
            boite((q["bout"] + x0) / 2 + 0.6, yc - l / 2 - 0.05, z - 0.36, 0.34, l + 0.1, 0.24, "or", 0.04)      # le rouleau d'une planche souple
        # les garde-corps, ouverts là où l'échelle arrive
        fin = q["bout"] + (1.6 if z > 3 else 3.0); lad = q["ech"] - 0.30
        for s, a, b in ((1, fin, x1), (-1, fin, lad)):
            Yr = yc + s * (g / 2 - 0.05) if z > 3 else yc + s * (g / 2 - 0.02)
            for h in (0.82, 0.44):
                tube([(a, Yr, z + h), (b, Yr, z + h)], 0.035, "or")
            m = max(2, round((b - a) / 1.5))
            for i in range(m + 1):
                tube([(a + (b - a) * i / m, Yr, z), (a + (b - a) * i / m, Yr, z + 0.82)], 0.03, "or")
        tube([(x1, yc - g / 2 + 0.05, z + 0.82), (x1, yc + g / 2 - 0.05, z + 0.82)], 0.035, "or")
        for d in (-0.32, 0.32):
            tube(lisse([(q["ech"] + d, ys - 0.12, 0), (q["ech"] + d, ys - 0.12, z + 0.72), (q["ech"] + d, ys + 0.10, z + 0.95), (q["ech"] + d, ys + 0.42, z + 0.74)], 4), 0.045, "acier")
        zz = 0.22
        while zz < z + 0.02:
            boite(q["ech"] - 0.32, ys - 0.16, zz, 0.64, 0.08, 0.055, "acier"); zz += 0.32
        if z > 3:
            lettres(q["nom"], x0 + 1.05, ys + 0.06, z - 2.05 if z < 6 else z - 1.95, 0.92, "lettre", 0.06)
    return f


def chaise():
    C = PL["CHAISE"]; x, y, z = C["x"], Y(C["y"] + C["h"]), C["z"]
    for dx in (0.08, C["w"] - 0.16):
        for dy in (0.05, 0.75):
            tube([(x + dx + 0.04, y + dy, 0), (x + dx + 0.04, y + dy, z)], 0.05, "blanc")
    for k in range(5):
        boite(x + 0.1, y + 0.02, 0.3 + k * 0.36, C["w"] - 0.2, 0.08, 0.06, "blanc")
    boite(x, y + 0.02, z - 0.08, C["w"], 0.8, 0.1, "blanc", 0.02); boite(x, y + 0.72, z, C["w"], 0.1, 0.95, "blanc", 0.02); boite(x + 0.12, y + 0.70, z + 0.3, C["w"] - 0.24, 0.03, 0.4, "rouge")
    tube([(x + 0.6, y + 0.8, z), (x + 0.6, y + 0.8, z + 2.0)], 0.035, "or"); n = 10
    for k in range(n):
        a, b = 2 * math.pi * k / n, 2 * math.pi * (k + 1) / n; bm = bmesh.new(); c = (x + 0.6, y + 0.6); s = bm.verts.new((*c, z + 2.35)); p = [bm.verts.new((c[0] + 1.15 * math.cos(t), c[1] + 0.95 * math.sin(t), z + 1.95)) for t in (a, b)]; bm.faces.new((s, p[0], p[1])); objet("ombrelle", bm, "toile_r" if k % 2 else "toile_b")


def baisse(dz, f):                                   # ce que `f` pose, descendu de `dz`
    avant = set(bpy.data.objects); f()
    for o in bpy.data.objects:
        if o not in avant:
            o.location.z -= dz


# 2026-12-24 (Guillaume : « le barman et l'hôtesse d'accueil sont trop petits par rapport au comptoir ») : un comptoir de 1,05 case devant quelqu'un d'une case et demie ne laissait
# voir que ses cheveux. À `COMPTE`, on voit le visage, les bras et le buste ; et qui tient le comptoir est sur un caillebotis (`B.ESTRADE`).
COMPTE = 0.60
def comptoir():
    C = PL["COMPTOIR"]; x, y, w, h = C["x"], C["y"], C["w"], C["h"]; pave(x, y, w, h, 0, COMPTE, "creme2", 0.05); pave(x - 0.02, y + h - 0.06, w + 0.04, 0.1, 0.04, 0.14, "mosaique"); pave(x - 0.08, y - 0.05, w + 0.16, h + 0.12, COMPTE, 0.1, "bois", 0.02); baisse(0.95 - COMPTE, lambda: comptoir_dessus(x, y, w, h))
    lettres("ACCUEIL", x + w / 2, Y(y + h) - 0.02, 0.20, 0.34, "or", 0.05)


def comptoir_dessus(x, y, w, h):
    pave(x + 0.5, y + 0.15, 0.7, 0.5, 1.05, 0.42, "or", 0.05); pave(x + 3.3, y + 0.2, 0.9, 0.55, 1.05, 0.10, "toile_v", 0.02); pave(x + 3.35, y + 0.22, 0.8, 0.5, 1.15, 0.10, "toile_b", 0.02); pave(x + 3.32, y + 0.2, 0.85, 0.52, 1.25, 0.10, "toile_r", 0.02)
    pave(x + 6.2, y + 0.3, 0.5, 0.5, 1.05, 0.05, "or", 0.02); boule(x + 6.45, Y(y + 0.55), 1.15, 0.2, 0.2, 0.14, "or"); cyl(x + 7.5, Y(y + 0.6), 1.05, 0.13, 0.42, "bandeau", r2=0.2, n=16)   # la sonnette, un vase
    for k, (dx, dz, m) in enumerate(((-0.24, 0.5, "toile_r"), (0.0, 0.66, "jaune"), (0.24, 0.52, "toile_r"), (-0.1, 0.42, "jaune"), (0.13, 0.38, "toile_b"))):
        boule(x + 7.5 + dx, Y(y + 0.6), 1.30 + dz, 0.15, 0.13, 0.13, m); tube([(x + 7.5, Y(y + 0.6), 1.42), (x + 7.5 + dx, Y(y + 0.6), 1.30 + dz)], 0.02, "herbe", res=2)


def cabines():
    C = PL["CABINES"]; x, y, w = C["x"], C["y"], C["w"]; n = C["n"]; l = w / n; b = Y(y + C["h"]); boite(x, b, 0, w, C["h"], 0.02, "dalle"); boite(x, b + C["h"], 0, w, 0.1, 2.35, "creme2"); boite(x + 0.02, b + C["h"] - 0.06, 0.9, w - 0.04, 0.05, 0.9, "horloge")
    for k in range(n + 1):
        boite(x + k * l - 0.05, b, 0, 0.1, C["h"], 2.3, "bandeau")
    boite(x - 0.08, b - 0.06, 2.3, w + 0.16, C["h"] + 0.16, 0.14, "bandeau"); boite(x - 0.1, b - 0.1, 2.20, w + 0.2, 0.08, 0.09, "or")
    for k in range(n):
        ouv = k == 1; q = 0; X = x + k * l + 0.08; fin = X + (0.35 if ouv else l - 0.16)
        while X < fin:
            d = 0.045 * math.sin(q * 1.6); boite(X, b - 0.02 + d, 0.22, 0.12, 0.04, 1.98, "toile_b" if q % 2 else ("toile_r", "toile_v")[k % 2]); X += 0.11; q += 1


def casiers():           # 2026-12-24 — le vestiaire : une porte par casier, ses ouïes, son numéro d'or, un bouton
    C = PL["CASIERS"]; x, y, w, h, n, H2 = C["x"], C["y"], C["w"], C["h"], C["n"], C["haut"]; l = w / n; b = Y(y + h); boite(x - 0.06, b, 0, w + 0.12, h, H2, "bandeau", 0.02); boite(x - 0.12, b - 0.06, H2, w + 0.24, h + 0.12, 0.12, "or", 0.02); boite(x - 0.08, b - 0.04, 0, w + 0.16, 0.06, 0.16, "mosaique")
    for k in range(n):
        X = x + k * l + 0.035; boite(X, b - 0.05, 0.20, l - 0.07, 0.05, H2 - 0.28, ("toile_v", "creme2")[k % 2], 0.015)
        for q in range(3):
            boite(X + 0.13, b - 0.065, H2 - 0.36 - q * 0.09, l - 0.33, 0.02, 0.035, "ardoise_f")
        boule(X + l - 0.18, b - 0.08, 1.0, 0.045, 0.045, 0.045, "or"); lettres(str(k + 1), X + (l - 0.07) / 2, b - 0.055, 1.16, 0.24, "or", 0.02)
    for k, m in enumerate(("toile_r", "toile_b", "jaune")):      # des serviettes oubliées sur le dessus
        boite(x + 0.6 + k * 0.75, b + 0.12, H2 + 0.12, 0.62, 0.5, 0.12 + 0.05 * (k % 2), m, 0.04)
    boite(x + w - 1.2, b + 0.1, H2 + 0.12, 0.9, 0.56, 0.3, "bois", 0.03)


def boutique():
    C = PL["BOUTIQUE"]; x, y, w, h = C["x"], C["y"], C["w"], C["h"]; pave(x, y, w, h, 0, COMPTE, "creme2", 0.05); pave(x - 0.02, y + h - 0.06, w + 0.04, 0.1, 0.04, 0.14, "mosaique"); pave(x - 0.08, y - 0.05, w + 0.16, h + 0.12, COMPTE, 0.1, "bois", 0.02); lettres("MAILLOTS", x + w / 2, Y(y + h) - 0.02, 0.20, 0.33, "or", 0.05); baisse(0.92 - COMPTE, lambda: boutique_dessus(x, y))


def boutique_dessus(x, y):
    for k, (m, m2) in enumerate((("toile_r", "blanc"), ("jaune", "bandeau"), ("toile_v", "or"))):   # trois bustes en maillot
        X = x + 0.7 + k * 0.85; YY = Y(y + 0.55); cyl(X, YY, 1.02, 0.15, 0.05, "or", n=14); cyl(X, YY, 1.05, 0.03, 0.16, "or", n=8); tour_de([(0.02, 0), (0.17, 0.0), (0.19, 0.12), (0.15, 0.26), (0.20, 0.44), (0.17, 0.56), (0.06, 0.62), (0.05, 0.72), (0.02, 0.73)], X, YY, 1.2, "bois", 18); tour_de([(0.185, 0.0), (0.205, 0.12), (0.168, 0.26), (0.215, 0.42), (0.20, 0.46)], X, YY, 1.2, m, 18); tour_de([(0.176, 0.235), (0.180, 0.29)], X, YY, 1.2, m2, 18)
    for k in range(4):                                   # des lunettes et des bonnets, en rang
        boule(x + 4.1 + k * 0.5, Y(y + 0.7), 1.10, 0.2, 0.18, 0.17, ("toile_r", "blanc", "bandeau", "jaune")[k])
    for k in range(3):
        for s in (-0.09, 0.09):
            cyl(x + 6.35 + k * 0.42 + s, Y(y + 0.85), 1.05, 0.075, 0.04, ("ciel", "or", "noir")[k], n=12)


def portant():           # derrière le vendeur : le portant, ses maillots pendus
    x0, x1, y = 38.5, 45.3, Y(46.8)
    for x in (x0, x1):
        cyl(x, y, 0, 0.05, 2.1, "or", n=10); boite(x - 0.05, y - 0.3, 0, 0.1, 0.6, 0.06, "or")
    tube([(x0, y, 2.1), (x1, y, 2.1)], 0.045, "or"); C = ("toile_r", "jaune", "bandeau", "blanc", "toile_v", "noir")
    for k in range(17):
        X = x0 + 0.35 + k * 0.385; m = C[k % 6]; tube([(X, y, 2.1), (X, y, 1.98)], 0.018, "acier", res=2); tube([(X - 0.13, y, 1.92), (X, y, 2.0), (X + 0.13, y, 1.92)], 0.02, "bois", res=2)
        if k % 3 == 2:
            prisme_vertical([(X - 0.15, 1.72), (X + 0.15, 1.72), (X + 0.17, 1.25), (X + 0.03, 1.25), (X, 1.42), (X - 0.03, 1.25), (X - 0.17, 1.25)], y - 0.03, 0.05, m)
        else:
            prisme_vertical([(X - 0.12, 1.92), (X - 0.05, 1.92), (X, 1.76), (X + 0.05, 1.92), (X + 0.12, 1.92), (X + 0.12, 1.55), (X + 0.15, 1.28), (X + 0.02, 1.06), (X - 0.02, 1.06), (X - 0.15, 1.28), (X - 0.12, 1.55)], y - 0.03, 0.05, m)


def ascenseur(ouvert):   # la cage de verre et de laiton : `ouvert`, les battants sont dans les murs
    def f():
        C = PL["ASCENSEUR"]; x, y, w, h = C["x"], C["y"], C["w"], C["h"]; b = Y(y + h); t = 3.3; boite(x, b, 0, w, h, 0.06, "bois"); boite(x, b + h - 0.06, 0, w, 0.08, t, "bandeau"); boite(x + 0.3, b + h - 0.12, 0.9, w - 0.6, 0.05, 1.7, "horloge")
        for X in (x, x + w - 0.16):
            boite(X, b, 0, 0.16, h, t, "or", 0.02)
        boite(x - 0.08, b - 0.08, t, w + 0.16, h + 0.16, 0.22, "bandeau", 0.03); boite(x - 0.12, b - 0.12, t - 0.08, w + 0.24, 0.1, 0.10, "or"); cyl(x + w / 2, b - 0.10, t + 0.22, 0.75, 0.08, "or", axe='y', n=36); cyl(x + w / 2, b - 0.14, t + 0.22, 0.62, 0.06, "horloge", axe='y', n=36)
        for q in range(3):
            a = math.pi * (0.18 + 0.32 * q); boite(x + w / 2 + math.cos(a) * 0.46 - 0.04, b - 0.17, t + 0.22 + math.sin(a) * 0.46 - 0.04, 0.08, 0.02, 0.08, "noir")
        L = (w - 0.32) / 2
        for s in (0, 1):
            X = x + 0.16 + s * L
            if ouvert:
                X = x + 0.16 if s == 0 else x + w - 0.16 - 0.24
            l = 0.24 if ouvert else L
            boite(X, b - 0.04, 0.06, l, 0.05, t - 0.14, "vitre_cloison")
            for q in range(2 if ouvert else 5):
                boite(X + (l - 0.05) * q / (1 if ouvert else 4), b - 0.07, 0.06, 0.05, 0.06, t - 0.14, "or")
            for z in (0.06, 1.1, 2.1, t - 0.14):
                boite(X, b - 0.07, z, l, 0.06, 0.06, "or")
        boite(x + w + 0.02, b - 0.02, 1.0, 0.16, 0.06, 0.5, "or"); boule(x + w + 0.10, b - 0.06, 1.32, 0.05, 0.03, 0.05, "braise"); boule(x + w + 0.10, b - 0.06, 1.14, 0.05, 0.03, 0.05, "globe")
    return f


def scene_gym():         # l'estrade de la gym dans l'eau : ses deux enceintes, son micro
    C = PL["SCENE"]; x, y, w, h, z = C["x"], C["y"], C["w"], C["h"], C["z"]; pave(x, y, w, h, 0, z, "bois", 0.03); pave(x - 0.04, y + h - 0.05, w + 0.08, 0.08, 0.04, z - 0.06, "mosaique_or")
    for X in (x + 0.05, x + w - 0.60):
        pave(X, y + 0.1, 0.55, 0.5, z, 1.25, "noir", 0.04); cyl(X + 0.275, Y(y + 0.62), z + 0.38, 0.19, 0.04, "ardoise", axe='y', n=20); cyl(X + 0.275, Y(y + 0.62), z + 0.90, 0.13, 0.04, "ardoise", axe='y', n=18); cyl(X + 0.275, Y(y + 0.64), z + 0.38, 0.07, 0.04, "or", axe='y', n=12)


def toboggan():
    T = PL["TOBO"]; z = T["z"]; x0, x1, ya, yb = 85.2, 91.6, Y(37.2), Y(41.8); ym = Y(T["haut"][1])
    for x in (x0 + 0.2, x1 - 0.2):
        for y in (ya - 0.2, yb + 0.2):
            cyl(x, y, 0, 0.14, z - 0.1, "creme2", n=16); cyl(x, y, 0, 0.2, 0.5, "mosaique", n=16)
            for q in range(5):
                cyl(x, y, 0.9 + q * 0.85, 0.146, 0.30, "bandeau", n=16)
    boite(x0, yb, z - 0.2, x1 - x0, ya - yb, 0.2, "bandeau", 0.03); boite(x0 + 0.06, yb + 0.06, z, x1 - x0 - 0.12, ya - yb - 0.12, 0.03, "toile_b")
    n = 20; sx, sy0, sl = 80.9, ym - 0.5, 1.0                                                          # l'escalier monte vers l'est
    for k in range(n):
        t = k / n; boite(sx + (x0 - sx) * t, sy0, z * (k + 1) / n - 0.12, (x0 - sx) / n + 0.05, sl, 0.12, "bois")
    for y in (sy0, sy0 + sl):
        tube([(sx, y, 0.0), (x0, y, z - 0.25)], 0.06, "bandeau"); tube([(sx, y, 0.95), (x0, y, z + 0.85)], 0.04, "or")
        for k in range(6):
            t = k / 5; tube([(sx + (x0 - sx) * t, y, z * t), (sx + (x0 - sx) * t, y, z * t + 0.92)], 0.03, "or")
    for h in (0.45, 0.85):
        tube([(x0, ya - 0.05, z + h), (x1, ya - 0.05, z + h)], 0.04, "or"); tube([(x0, yb + 0.05, z + h), (x1, yb + 0.05, z + h)], 0.04, "or"); tube([(x0, sy0 + sl, z + h), (x0, ya - 0.05, z + h)], 0.04, "or"); tube([(x0, yb + 0.05, z + h), (x0, sy0, z + h)], 0.04, "or")
    for k in range(6):
        X = x0 + (x1 - x0) * k / 5
        for y in (ya - 0.05, yb + 0.05):
            tube([(X, y, z), (X, y, z + 0.85)], 0.03, "or")
    # LE DÉPART EST SUR LE TOIT (2026-12-30, Guillaume : « il faudra un moyen de nous faire accéder au vrai nouveau point de départ » ; son choix : une capsule de verre).
    # Avant : un tube quittait la plateforme et grimpait le long du mur de l'est. À sa place, LA GAINE : trois montants de laiton, des ceintures, une couronne et sa poulie. La capsule est une pièce à part.
    gx, gz = GAINE_X, z + 11.6
    for a in (0.0, 180.0, 90.0):
        cx_, cy_ = gx + 1.02 * math.cos(math.radians(a)), ym + 1.02 * math.sin(math.radians(a)); cyl(cx_, cy_, z, 0.075, 11.6, "or", n=14); cyl(cx_, cy_, z, 0.15, 0.16, "bandeau", n=14)
    arc = lambda r, h, a0, a1, e, m: tube([(gx + r * math.cos(math.radians(a0 + (a1 - a0) * k / 24)), ym + r * math.sin(math.radians(a0 + (a1 - a0) * k / 24)), h) for k in range(25)], e, m, res=6)
    for k in range(1, 5):
        arc(1.02, z + 2.5 * k + 0.2, 0, 180, 0.045, "or")
    arc(1.06, z + 0.05, 0, 360, 0.06, "or"); arc(1.06, gz, 0, 360, 0.13, "bandeau"); arc(1.06, gz + 0.16, 0, 360, 0.06, "or"); tube([(gx - 1.02, ym, gz + 0.1), (gx - 0.5, ym, gz + 0.85), (gx + 0.5, ym, gz + 0.85), (gx + 1.02, ym, gz + 0.1)], 0.06, "or"); cyl(gx, ym - 0.1, gz + 0.85, 0.40, 0.14, "bandeau", axe='y', n=26); cyl(gx, ym - 0.13, gz + 0.85, 0.15, 0.16, "or", axe='y', n=18); tube([(gx, ym, z + 2.7), (gx, ym, gz + 0.85)], 0.022, "acier")


GAINE_X = 88.1


def capsule():                                       # LA CAPSULE, posée sur la plateforme ; le jeu la fait monter avec son passager (bainsJeu.js)
    T = PL["TOBO"]; z, gx, y = T["z"] + 0.04, GAINE_X, Y(T["haut"][1]); cyl(gx, y, z, 0.88, 0.12, "bandeau", n=30); cyl(gx, y, z + 0.12, 0.84, 0.03, "or", n=30); tour_de([(0.82, 0.14), (0.82, 2.0)], gx, y, z, "vitre_tube"); tour_de([(0.80, 0.14), (0.80, 0.52)], gx, y, z, "bandeau")
    an = lambda r, h, e, m: tube([(gx + r * math.cos(2 * math.pi * k / 30), y + r * math.sin(2 * math.pi * k / 30), h) for k in range(31)], e, m, res=6); an(0.83, z + 0.54, 0.035, "or"); an(0.83, z + 2.0, 0.055, "or")
    for a in (20, 90, 160, 215, 325):
        c, d = math.cos(math.radians(a)), math.sin(math.radians(a)); tube([(gx + 0.83 * c, y + 0.83 * d, z + 0.1), (gx + 0.83 * c, y + 0.83 * d, z + 2.0)], 0.033, "or")
    tour_de([(0.90, 2.0), (0.80, 2.16), (0.52, 2.36), (0.16, 2.48), (0.02, 2.5)], gx, y, z, "bandeau"); boule(gx, y, z + 2.56, 0.11, 0.11, 0.11, "or")


def tuyau(P1, s0=0.0):
    """Un tuyau du grand toboggan : tronçons de résine où s'enroulent deux filets de couleur, tronçons de verre où l'on voit filer l'eau, une bride à chaque joint."""
    R, D = 0.86, [0.0]
    for a, b in zip(P1, P1[1:]):
        D.append(D[-1] + (Vector(b) - Vector(a)).length)
    def au(s):
        s = max(0, min(D[-1], s)); i = max(0, min(len(P1) - 2, sum(1 for v in D if v <= s) - 1)); a, b = Vector(P1[i]), Vector(P1[i + 1]); d = (b - a).normalized(); u = d.cross(Vector((0, 0, 1))).normalized(); return a + (b - a) * ((s - D[i]) / max(1e-6, D[i + 1] - D[i])), d, u, u.cross(d)
    s, k = 0.0, 0
    while s < D[-1] - 0.05:
        verre = k % 2 == 1; e = min(D[-1], s + (1.55 if verre else 2.7)); e = D[-1] if D[-1] - e < 0.9 else e; n = max(3, int((e - s) / 0.22)); L = [tuple(au(s + (e - s) * i / n)[0]) for i in range(n + 1)]
        if verre:
            tube(L, R * 0.97, "vitre_tube", res=10); F = []
            for i in range(n + 1):                       # l'eau, au fond du verre
                p, d, u, v = au(s + (e - s) * i / n); F.append((p - u * 0.52 - v * 0.62, p - v * 0.80, p + u * 0.52 - v * 0.62))
            bm = bmesh.new(); V = [[bm.verts.new(q) for q in f] for f in F]
            for a, b in zip(V, V[1:]):
                bm.faces.new((a[0], a[1], b[1], b[0])); bm.faces.new((a[1], a[2], b[2], b[1]))
            objet("eau", bm, "eau_tube")
        else:
            tube(L, R, "tube", res=10)
            for ph, m in ((0.0, "blanc"), (0.42, "tube_c")):      # les filets, en hélice : la vitesse se lit à l'arrêt
                H_ = []; nn = max(10, int((e - s) / 0.06))
                for i in range(nn + 1):
                    q = s + (e - s) * i / nn; p, d, u, v = au(q); an = (q + s0) * 2.1 + ph; H_.append(tuple(p + (u * math.cos(an) + v * math.sin(an)) * (R + 0.005)))
                tube(H_, 0.075, m, res=3)
        for q, r in ((s, 1), (e, -1)):                   # vu par le verre, le tronçon voisin est CREUX : son ombre, son fond d'eau (des bouts gris le bouchaient)
            if verre and 0.1 < q < D[-1] - 0.1:
                p, d, u, v = au(q); rond_ = lambda R_, h, m: (lambda bm: (bm.faces.new([bm.verts.new(p + d * r * h + (u * math.cos(w) + v * math.sin(w)) * R_) for w in [2 * math.pi * z / 24 for z in range(24)]]), objet("creux", bm, m)))(bmesh.new()); rond_(0.84, 0.09, "tube_i"); rond_(0.62, 0.10, "tube_n")
        p, d, u, v = au(e); tube([tuple(p - d * 0.07), tuple(p + d * 0.07)], 0.97, "tube_j", res=10); s = e; k += 1


def glisse():                                        # L'ARRIVÉE : il revient par le mur, passe AU-DESSUS du bord (on marche dessous) et rend au lagon
    T = PL["TOBO"]; P1 = lisse([(q[0], Y(q[1]), q[2]) for q in T["basse"]], 9); tuyau(P1, 4.0); a, b = Vector(P1[-2]), Vector(P1[-1]); d = (b - a).normalized(); tube([tuple(b - d * 0.1), tuple(b + d * 0.05)], 1.0, "tube_j", res=10); boule(b.x - 0.04, b.y - 0.02, b.z, 0.10, 0.74, 0.74, "noir")
    for q in (20, 26):
        p = P1[q]; cyl(p[0], p[1], 0, 0.11, max(0.1, p[2] - 0.7), "acier"); cyl(p[0], p[1], 0, 0.2, 0.08, "acier")


def palme(k):
    def f():
        x, y, h = PL["PALMIERS"][k]; ilot = k == 2; palmier(x, Y(y), h, 1.5, 40 + k)
        if not ilot:
            cyl(x, Y(y), 0, 0.48, 0.6, "bandeau", r2=0.64, n=20); cyl(x, Y(y), 0.54, 0.58, 0.08, "terreau", n=20); cyl(x, Y(y), 0.52, 0.66, 0.09, "or", n=20)
    return f


def mats():              # les mâts des fanions : le fil et ses fanions se balancent, c'est le jeu qui les peint (2026-12-24)
    B = PL["BASSIN"]; h = 3.0
    for x in PL["FANIONS"]:
        for y in (B["y"] - 1.3, B["y"] + B["h"] + 1.3):
            cyl(x, Y(y), 0, 0.06, h, "acier"); cyl(x, Y(y), 0, 0.22, 0.09, "acier"); boule(x, Y(y), h + 0.06, 0.11, 0.11, 0.11, "or")


PIECES = [("cloison", cloison), ("nord0", refend(0, True)), ("nord1", refend(1, True)), ("refend0", refend(0)), ("refend1", refend(1)), ("sud", sud), ("chaise", chaise), ("comptoir", comptoir), ("cabines", cabines), ("casiers", casiers), ("boutique", boutique), ("portant", portant), ("ascenseur", ascenseur(False)), ("scene", scene_gym), ("tobo", toboggan), ("glisse", glisse), ("mats", mats)] + [(f"plongeoir{k}", plongeoir(k)) for k in range(len(PL["PLONGEOIRS"]))] + [(f"palmier{k}", palme(k)) for k in range(len(PL["PALMIERS"]))]


def devants():          # les murets sud du sauna et du hammam : on entre derrière eux
    for S, m in ((PL["SAUNA"], "sapin"), (PL["HAMMAM"], "mosaique")):
        a, b = S["porte"]; y = S["y"] + S["h"] - 0.18
        for x0, x1 in ((S["x"] + 0.19, a), (b, S["x"] + S["w"] - 0.19)):
            pave(x0, y, x1 - x0, 0.18, 0, 1.0, m); pave(x0 - 0.02, y - 0.02, x1 - x0 + 0.04, 0.22, 1.0, 0.07, "or" if m == "mosaique" else "sapin_f")


PIECES.append(("murets", devants))

# ─── LES PIÈCES EN OPTION ────────────────────────────────────────────────────
# ⚠️ Une pièce en option n'est PAS toujours là (une image du seau, les portes ouvertes de l'ascenseur) : elle ne laisse donc aucune ombre dans le fond
# (cachée du rendu des autres) ; le jeu lui peint son ombre au sol.
OPTIONS = set()


def option(nom, f):
    PIECES.append((nom, f)); OPTIONS.add(nom)


option("capsule", capsule)      # sans ombre au fond : elle n'est pas toujours en bas


def tour_de(profil, cx, cy, z0, m, n=26):            # un solide de révolution : profil [(rayon, hauteur)]
    bm = bmesh.new(); R = [[bm.verts.new((cx + r * math.cos(2 * math.pi * k / n), cy + r * math.sin(2 * math.pi * k / n), z0 + z)) for k in range(n)] for r, z in profil]
    for A, B in zip(R, R[1:]):
        for k in range(n):
            bm.faces.new((A[k], A[(k + 1) % n], B[(k + 1) % n], B[k]))
    return objet("tour", bm, m, lisse=True)


def prisme_vertical(c, y, ep, m):                     # une plaque dressée, face au sud : contour en (x, z)
    bm = bmesh.new(); a = [bm.verts.new((x, y, z)) for x, z in c]; b = [bm.verts.new((x, y + ep, z)) for x, z in c]; n = len(c); bm.faces.new(a); bm.faces.new(list(reversed(b)))
    for i in range(n):
        bm.faces.new((a[(i + 1) % n], a[i], b[i], b[(i + 1) % n]))
    objet("plaque", bm, m)


def podium():
    ox, oy = PL["PODIUM"]["x"] - 15.7, PL["PODIUM"]["y"] - 5.6; avant = set(bpy.data.objects); podium0()
    for o in set(bpy.data.objects) - avant:
        o.location.x += ox; o.location.y -= oy


def podium0():
    for x, l, h, n in ((16.95, 1.24, 1.18, "1"), (15.70, 1.24, 0.86, "2"), (18.20, 1.24, 0.62, "3")):
        pave(x, 5.62, l, 1.3, 0, h - 0.07, "bandeau", 0.02); pave(x - 0.02, 5.60, l + 0.04, 1.36, h - 0.08, 0.08, "blanc", 0.02); pave(x + 0.12, 5.74, l - 0.24, 1.08, h, 0.012, "toile_r"); pave(x, 6.91, l, 0.03, 0.0, 0.12, "mosaique"); lettres(n, x + l / 2, Y(6.96), 0.19, min(0.66, h * 0.66), "blanc", 0.05)
        pave(x, 6.92, l, 0.05, h - 0.15, 0.07, "or")
    for x in (15.0, 20.15):                             # deux coupes d'or sur leur colonne
        cyl(x, Y(6.3), 0, 0.30, 0.12, "bandeau", n=20); cyl(x, Y(6.3), 0.12, 0.21, 0.78, "creme2", n=20); cyl(x, Y(6.3), 0.90, 0.30, 0.10, "bandeau", n=20)
        tour_de([(0.02, 0), (0.17, 0.01), (0.15, 0.06), (0.05, 0.10), (0.05, 0.20), (0.16, 0.28), (0.24, 0.42), (0.26, 0.60), (0.22, 0.60), (0.18, 0.44), (0.02, 0.36)], x, Y(6.3), 1.0, "or")
        for s in (-1, 1):
            tube(lisse([(x + s * 0.24, Y(6.3), 1.54), (x + s * 0.42, Y(6.3), 1.50), (x + s * 0.38, Y(6.3), 1.34), (x + s * 0.17, Y(6.3), 1.30)], 6), 0.03, "or")


# ── le grand seau du lagon
KS = 1.78                                               # le seau a doublé, ou presque : construit petit, puis agrandi autour de son axe
SEAU = (0.0, 0.0, 3.15)
def agrandir(objs):
    A = Vector((PL["SEAU"]["x"], Y(PL["SEAU"]["axe"]), 0))
    for o in objs:
        o.location = A + (o.location - Vector((0, Y(0), 0))) * KS; o.scale = o.scale * KS


def portique():
    avant = set(bpy.data.objects); portique0(); agrandir(set(bpy.data.objects) - avant)


def portique0():
    x, y, z = SEAU
    for s in (-1, 1):
        X = x + s * 1.3; cyl(X, Y(y), -0.6, 0.13, z + 1.5, "creme2", n=16)
        for q in range(7):
            cyl(X, Y(y), 0.05 + q * 0.62, 0.137, 0.26, "bandeau", n=16)
        cyl(X, Y(y), -0.02, 0.24, 0.14, "or", n=16); boule(X, Y(y), z + 1.0, 0.18, 0.18, 0.18, "or")
        tube([(X, Y(y), z), (x + s * 0.83, Y(y), z)], 0.06, "acier"); cyl(X - 0.16 * s - (0.1 if s > 0 else 0), Y(y), z, 0.17, 0.1, "or", axe='x', n=14)
    tube(lisse([(x - 1.3, Y(y), z + 0.86), (x - 0.7, Y(y), z + 1.12), (x, Y(y), z + 1.2), (x + 0.7, Y(y), z + 1.12), (x + 1.3, Y(y), z + 0.86)], 6), 0.085, "bandeau")
    tube(lisse([(x + 1.3, Y(y) + 0.1, 0.0), (x + 1.38, Y(y) + 0.14, 2.0), (x + 1.15, Y(y) + 0.12, z + 1.1), (x + 0.3, Y(y) + 0.06, z + 1.42), (x + 0.05, Y(y), z + 1.2)], 8), 0.05, "or"); cyl(x + 0.04, Y(y), z + 1.05, 0.10, 0.16, "or", n=12)
    for k in range(9):                                  # des fanions sur la traverse
        t = (k + 0.5) / 9; X = x - 1.2 + 2.4 * t; Z = z + 0.86 + 0.34 * math.sin(math.pi * t); prisme_vertical([(X - 0.1, Z), (X + 0.1, Z), (X, Z - 0.24)], Y(y) - 0.09, 0.012, ("toile_r", "jaune", "toile_v")[k % 3])


ANGLES = (0, 5, 28, 56, 84, 108, 122)                   # en degrés : au repos, le frémissement, puis la bascule vers nous
def seau(k):
    def f():
        x, y, z = SEAU; avant = set(bpy.data.objects); n = 26
        tour_de([(0.02, -0.62), (0.56, -0.62), (0.62, -0.2), (0.70, 0.35), (0.74, 0.58), (0.66, 0.58), (0.60, 0.2), (0.52, -0.5), (0.02, -0.52)], 0, 0, 0, "bois", n)
        for h, r in ((-0.44, 0.605), (0.10, 0.672), (0.47, 0.728)):
            tour_de([(r - 0.01, -0.055), (r + 0.022, -0.05), (r + 0.03, 0.05), (r, 0.055)], 0, 0, h, "or", n)
        if ANGLES[k] < 60:
            cyl(0, 0, 0.18 if ANGLES[k] < 10 else -0.05, 0.60 if ANGLES[k] < 10 else 0.56, 0.02, "eau_seau", n=n)
        for s in (-1, 1):
            cyl(s * 0.74 - 0.06, 0, 0.0, 0.13, 0.12, "acier", axe='x', n=12)
        for o in set(bpy.data.objects) - avant:
            o.rotation_euler = (math.radians(ANGLES[k]), 0, 0); o.location = (x, Y(y), z)
        agrandir(set(bpy.data.objects) - avant)
    return f


# ── les pierres chaudes
PIERRES = ((9.35, 30.0), (12.55, 30.0))
def pierres():
    ox, oy = PL["PIERRES"]["dalles"][0][0] - 9.35, PL["PIERRES"]["dalles"][0][1] - 30.0; avant = set(bpy.data.objects); pierres0()
    for o in set(bpy.data.objects) - avant:
        o.location.x += ox; o.location.y -= oy


def pierres0():
    for x, y in PIERRES:
        pave(x + 0.06, y + 0.06, 2.28, 0.98, 0, 0.36, "ardoise_f", 0.03); pave(x, y, 2.4, 1.1, 0.36, 0.13, "ardoise", 0.05); pave(x + 0.1, y + 1.10, 2.2, 0.03, 0.08, 0.14, "mosaique_or")
        pave(x + 0.10, y + 0.16, 0.46, 0.78, 0.49, 0.10, "toile_b", 0.05); pave(x + 1.72, y + 0.12, 0.5, 0.86, 0.49, 0.045, "toile_v", 0.02); pave(x + 1.72, y + 0.30, 0.5, 0.12, 0.53, 0.012, "toile_b")
    for x, y, h in ((8.95, 29.5, 0.78), (12.15, 29.45, 1.05), (15.3, 29.75, 0.78), (12.15, 31.6, 0.66)):   # des lanternes de papier, à même le sol
        pave(x - 0.17, y - 0.17, 0.34, 0.34, 0, 0.05, "sapin_f"); tour_de([(0.15, 0.05), (0.26, h * 0.30), (0.27, h * 0.62), (0.16, h)], x, Y(y), 0, "lanterne", 16); cyl(x, Y(y), h, 0.17, 0.05, "sapin_f", n=16)
        for q in (0.30, 0.62):
            tour_de([(0.262, -0.010), (0.276, 0), (0.262, 0.010)], x, Y(y), h * q, "sapin_f", 16)
    pave(11.95, 30.35, 0.44, 0.44, 0, 0.30, "sapin", 0.02); tour_de([(0.02, 0), (0.12, 0.02), (0.14, 0.12), (0.06, 0.18)], 12.12, Y(30.55), 0.30, "bandeau", 12); cyl(12.28, Y(30.66), 0.30, 0.045, 0.07, "margelle", n=10)       # le thé


for n, f in (("podium", podium), ("portique", portique), ("pierres", pierres)):
    PIECES.append((n, f))
for k in range(len(ANGLES)):
    option(f"seau{k}", seau(k))


def toiture():          # la charpente qu'on ne voit pas : elle raye le soleil sur l'eau et les plages
    for x in range(-20, int(W) + 24, 7):
        boite(x, -30, 14.0, 0.34, H + 60, 0.3, "ombre")
    for y in range(-30, int(H) + 40, 11):
        boite(-30, y, 14.0, W + 60, 0.2, 0.2, "ombre")


def lampes(sc, nuit):
    def L(t, x, y, z, e, c, **k):
        ld = bpy.data.lights.new("l", t); ld.energy = e; ld.color = c
        for q, v in k.items():
            setattr(ld, q, v)
        o = bpy.data.objects.new("l", ld); o.location = (x, Y(y), z); sc.collection.objects.link(o); return o
    # la lumière de la serre, derrière la porte de verre : le plein jour sous la verrière ; la nuit, ses lanternes
    s = PL["SERRE"]; k = bpy.data.objects.get("SERRE_L") or L('AREA', (s["x0"] + s["x1"]) / 2, MUR - 1.7, 6.6, 1, (1, 1, 1), shape='RECTANGLE', size=4.4, size_y=3.0); k.name = "SERRE_L"; k.data.energy = 230 if nuit else 330; k.data.color = (1.0, 0.80, 0.48) if nuit else (0.96, 1.0, 0.86)
    if not nuit:
        return
    chaud = (1.0, 0.72, 0.40)
    for k in range(20):                                 # un halo sous chaque globe du mur, plus doux sur les plages
        L('POINT', 1.25 + 4.8 * k, MUR + 1.2, 4.4, 58, chaud, shadow_soft_size=0.25)
    for x in range(6, int(W), 11):
        L('POINT', x, 33.6, 4.2, 150, chaud, shadow_soft_size=0.5)
    for y in (15, 24):
        L('POINT', 90.6, y, 4.2, 150, chaud, shadow_soft_size=0.5); L('POINT', 60.0, y + 1, 4.2, 80, chaud, shadow_soft_size=0.5)
    for x, y in ((1.6, 44.6), (16.2, 44.0), (18.4, 37.8), (46.2, 52.6), (48.4, 44.6), (92.2, 45.0), (48.4, 50.0), (92.2, 38.6), (30.2, 53.4), (34.8, 53.4), (7.4, 36.5), (10.4, 36.5), (28.9, 36.5), (35.1, 36.5), (60.9, 36.5), (66.1, 36.5)):
        L('POINT', x, y, 2.2, 46, chaud, shadow_soft_size=0.2)
    for x, y in ((9, 47.0), (13, 51.5), (24, 48.0), (32.5, 43.0), (32.5, 50.0), (41.5, 40.4), (42, 51.4), (52, 48.5), (60, 40.0), (72, 38.6), (74, 53.6), (87, 48.0)):
        L('POINT', x, y, 4.6, 140, chaud, shadow_soft_size=0.5)
    h = PL["HAMMAM"]; L('POINT', h["x"] + 3.1, h["y"] + 2.0, 1.5, 46, (0.55, 0.42, 1.0), shadow_soft_size=0.6)
    for x, y, w, h, z, c, e in ((20, 21, 24, 16, -0.9, (0.15, 0.95, 1.0), 820), (44.5, 21, 24, 16, -0.9, (0.15, 0.95, 1.0), 820), (71.5, 21, 16, 17, -2.0, (0.10, 0.62, 1.0), 720), (73, 47, 21, 9, -0.75, (0.2, 1.0, 0.78), 560), (60, 48.4, 10, 6, -0.75, (0.2, 1.0, 0.78), 200), (5.3, 46.9, 4.6, 2.2, -0.9, (0.3, 0.6, 1.0), 55), (53.4, 41.2, 4.4, 3.0, -0.3, (0.3, 1.0, 0.85), 300)):
        o = L('AREA', x, y, z, e, c, shape='RECTANGLE', size=w, size_y=h); o.rotation_euler = (math.pi, 0, 0)
    s = PL["SAUNA"]; L('POINT', s["x"] + 2.7, s["y"] + 1.6, 1.4, 60, (1.0, 0.45, 0.16), shadow_soft_size=0.3)
    for n, c in (("ciel", "#101d44"), ("ciel_b", "#1f3166")):      # derrière les baies, la nuit : elle ne renvoie pas la lumière des lampes
        q = next(t for t in P.MATS[n].node_tree.nodes if t.type == 'BSDF_PRINCIPLED'); q.inputs['Base Color'].default_value = (0, 0, 0, 1); q.inputs['Emission Color'].default_value = P.lin(c); q.inputs['Emission Strength'].default_value = 1.0


# ─── LES CADRES (2026-12-24, lot 2) ──────────────────────────────────────────
# La salle a triplé de surface : une image entière par pièce aurait pesé trois gigaoctets de rendus. Chaque image ne montre plus que SON rectangle, calé
# sur des cases entières (le grain d'art reste aligné), et le fond est rendu en douze dalles, une case de marge autour (le trait et le débruitage y
# trouvent leurs voisins). `cadres-rendu.json` : où tombe chaque image ; `tools/build-bains-sprites.mjs` le lit.
DALLES = [(i, j) for j in range(3) for i in range(4)]; COL, LIG = [0, 24, 48, 72, W], [0, 18, 36, H]
def cadre_de(n):
    if n.startswith("fond"):
        i, j = DALLES[int(n[4:])]; x0, x1, y0, y1 = COL[i] - 1, COL[i + 1] + 1, LIG[j] - 1, LIG[j + 1] + 1; return max(0, x0), min(W, x1), max(0, H - y1), min(H, H - y0)
    bpy.context.view_layer.update(); p = [o.matrix_world @ Vector(c) for o in GR[n] for c in o.bound_box]; u, v = [q.x for q in p], [q.y + q.z for q in p]
    return max(0, math.floor(min(u) - 0.3)), min(W, math.ceil(max(u) + 0.3)), max(0, math.floor(min(v) - 0.3)), min(H, math.ceil(max(v) + 0.3))


def main():
    sc, cam = P.scene(); P.MATS.clear(); P.ID.clear()
    for m in list(bpy.data.materials):
        bpy.data.materials.remove(m)
    P.palette(); matieres(); piece("fond", fond)
    for n, f in PIECES:
        piece(n, f)
    piece("toit", toiture); lampes(sc, False); noms = [f"fond{k}" for k in range(len(DALLES))] + [n for n, _ in PIECES]
    json.dump({"mats": P.ID, "pieces": [n for n, _ in PIECES]}, open(os.path.join(OUT, "ancres-bains.json"), "w")); cadres = {n: cadre_de(n) for n in noms}; json.dump({"H": H, "PPC": PPC, "cadres": cadres, "dalles": [[COL[i], LIG[j], COL[i + 1], LIG[j + 1]] for i, j in DALLES]}, open(os.path.join(OUT, "cadres-rendu.json"), "w"))
    bg = next(n for n in sc.world.node_tree.nodes if n.type == 'BACKGROUND'); bg.inputs[0].default_value = (0.86, 0.93, 1.0, 1); bg.inputs[1].default_value = 0.72
    sun = bpy.data.objects["Soleil"]; sun.data.energy = 2.9; sun.rotation_euler = Vector((0.40, -0.30, -0.86)).normalized().to_track_quat('-Z', 'Y').to_euler()
    for passe in PASSES:
        if passe == "nuit":
            P.nocturne(sc); bg.inputs[0].default_value = (0.30, 0.36, 0.72, 1); bg.inputs[1].default_value = 0.16; lampes(sc, True)
        for n in noms:
            if SEULS and n not in SEULS and not (n.startswith("fond") and "fond" in SEULS):
                continue
            gr = "fond" if n.startswith("fond") else n
            for g, L in GR.items():
                for o in L:
                    o.visible_camera = g == gr; o.hide_render = g in OPTIONS and g != gr
            P.cadre(sc, cam, cadres[n]); P.exr(sc, f"{passe}-{n}"); print("PIÈCE", passe, n, "OK", flush=True)


if __name__ == "__main__":     # 2026-12-24 — `bains_etages.py` reprend les briques d'ici
    main()
