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
from piscine import mat, boite, cyl, boule, tube, lisse, prisme, lettres, objet, palmier, ARGS, OUT, PPC
PL = json.load(open(os.path.join(OUT, "plan.json"))); W, H = PL["W"], PL["H"]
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
    mat("vitre_cloison", "#a8dcd8", verre=0.86); mat("ombre", "#000000", 1.0)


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
        for s in [q * 0.02 for q in range(1, 620)]:
            x, y = cx + math.cos(a) * s, cy + math.sin(a) * s
            if any(((x - E[0]) / (E[2] * k)) ** 2 + ((y - Y(E[1])) / (E[3] * k)) ** 2 < 1 for E in (E1, E2)):
                r = s
        out.append((cx + math.cos(a) * r, cy + math.sin(a) * r))
    return out


def globe(x, y, z, r=0.2):
    boule(x, Y(y), z, r, r, r, "globe"); cyl(x, Y(y), z - r - 0.12, 0.09, 0.14, "or")


def fond():
    B, F, G, L, IL, J = PL["BASSIN"], PL["FOSSE"], PL["FROID"], PL["LAGON"], PL["ILE"], PL["JACUZZI"]; lag = union(*L)
    nord = [(0, Y(22)), (W, Y(22)), (W, Y(5)), (0, Y(5))]
    trou(nord, [rect(B), rect(F)], 0, "dalle")
    trou([(0, 0), (16.3, 0), (16.3, Y(22)), (0, Y(22))], [rect(G)], 0, "dalle_t"); trou([(16.3, 0), (31.3, 0), (31.3, Y(22)), (16.3, Y(22))], [], 0, "dalle_h")
    trou([(31.3, 0), (W, 0), (W, Y(22)), (31.3, Y(22))], [lag, ellipse(J)], 0, "dalle")
    # les bassins et leur margelle
    for R, f, m in ((B, "fond_b", "mur_b"), (F, "fond_f", "mur_f"), (G, "fond_g", "mur_b")):
        cuve(rect(R), VUE.get(f, R["prof"]), f, m); ext = rect(R, 0.34); trou(ext, [rect(R)], 0.035, "margelle"); trou(rect(R, 0.62), [ext], 0.02, "mosaique")
    cuve(lag, 0.9, "fond_l", "mur_b"); trou(union(*L, 1.07), [lag], 0.03, "margelle"); trou(ellipse(J, 1.24), [ellipse(J)], 0.16, "margelle"); cuve(ellipse(J), 0.7, "fond_l", "mur_b"); jupe(ellipse(J, 1.24), 0.16, "mosaique")
    for E, k in ((J, 0.72),):
        trou(ellipse(E, 0.98), [ellipse(E, k)], -0.35, "margelle")
    # la plage de sable en pente douce, au bord du lagon ; l'îlot
    boule(L[0][0] + 1.0, Y(L[0][1] + 3.0), -0.72, 3.0, 1.3, 0.42, "sable"); boule(IL[0], Y(IL[1]), -0.5, IL[2], IL[3], 0.72, "sable"); boule(IL[0], Y(IL[1]), -0.28, IL[2] * 0.72, IL[3] * 0.7, 0.62, "herbe")
    # les lignes : au fond, une bande sombre et son T ; à la surface, les flotteurs
    n = PL["LIGNES"]; l = B["h"] / n
    for k in range(n):
        pv = VUE["fond_b"]; y = B["y"] + (k + 0.5) * l - pv + 0.06; pave(B["x"] + 1.4, y - 0.10, B["w"] - 2.8, 0.20, -pv, 0.012, "ligne")
        for x in (B["x"] + 1.4, B["x"] + B["w"] - 1.6):
            pave(x, y - 0.38, 0.2, 0.76, -pv, 0.012, "ligne")
    for k in range(1, n):
        y = B["y"] + k * l; x = B["x"] + 0.15; q = 0
        while x < B["x"] + B["w"] - 0.1:
            m = "flot_r" if x < B["x"] + 2.6 or x > B["x"] + B["w"] - 2.8 else ("flot_v" if q // 4 % 2 else "flot_b"); cyl(x, Y(y), -0.10, 0.075, 0.2, m, axe='x', n=8); x += 0.25; q += 1
    for p in PL["PLOTS"]:
        pave(p["x"] - 0.42, p["y"] - 0.36, 0.84, 0.72, 0, p["z"], "creme2", 0.04); pave(p["x"] - 0.36, p["y"] - 0.30, 0.76, 0.60, p["z"], 0.03, "bandeau")
    for (x, y) in ((B["x"] + 0.5, B["y"]), (B["x"] + B["w"] - 1.2, B["y"]), (F["x"] + 0.5, F["y"]), (F["x"] + F["w"] - 1.2, F["y"])):       # les échelles
        for dx in (0, 0.55):
            tube(lisse([(x + dx, Y(y) - 0.12, -0.8), (x + dx, Y(y) - 0.12, 0.35), (x + dx, Y(y) + 0.12, 0.62), (x + dx, Y(y) + 0.42, 0.3), (x + dx, Y(y) + 0.42, 0)], 5), 0.04, "acier")
        for z in (-0.6, -0.35, -0.1):
            boite(x, Y(y) - 0.16, z, 0.55, 0.08, 0.05, "acier")
    murs()
    # les transats, les plantes basses, les bancs
    for i, (x, y) in enumerate(PL["TRANSATS"]):
        m = ("toile_r", "toile_v")[i % 2]; pave(x, y - 0.36, 1.25, 0.72, 0.28, 0.06, m, 0.02); prisme([(x + 1.2, Y(y + 0.36)), (x + 1.75, Y(y + 0.36)), (x + 1.75, Y(y - 0.36)), (x + 1.2, Y(y - 0.36))], 0.34, 0.42, m); pave(x + 1.3, y - 0.3, 0.4, 0.6, 0.72, 0.09, "toile_b", 0.03)
        for a, b in ((0.1, -0.3), (1.1, -0.3), (0.1, 0.24), (1.1, 0.24)):
            pave(x + a, y + b, 0.06, 0.06, 0, 0.3, "bois")
    for x, y in PL["BANCS"]:
        pave(x, y, 0.8, 2.4, 0.32, 0.12, "bois", 0.03); pave(x + 0.1, y + 0.2, 0.6, 0.12, 0, 0.32, "or"); pave(x + 0.1, y + 2.1, 0.6, 0.12, 0, 0.32, "or")
    for x, y, m in ((29.95, 29.5, "toile_r"), (17.55, 30.6, "toile_v")):      # une serviette pliée, oubliée
        pave(x, y, 0.5, 0.45, 0.44, 0.10, m, 0.03); pave(x + 0.02, y + 0.02, 0.46, 0.4, 0.54, 0.05, "toile_b", 0.02)
    # entre les deux bassins, une étoile de mer de mosaïque
    prisme([(32.9 + math.cos(math.pi / 2 + q * math.pi / 5) * (0.95 if q % 2 == 0 else 0.36), Y(17.6) + math.sin(math.pi / 2 + q * math.pi / 5) * (0.95 if q % 2 == 0 else 0.36)) for q in range(10)], 0.002, 0.008, "mosaique_or")
    # le tapis de vagues du hall : une rose des vents dans le carrelage
    trou(ellipse([23.7, 29.8, 2.7, 1.9]), [ellipse([23.7, 29.8, 2.35, 1.62])], 0.006, "bandeau"); trou(ellipse([23.7, 29.8, 2.2, 1.5]), [ellipse([23.7, 29.8, 2.08, 1.4])], 0.006, "or")
    for k in range(8):
        a = k * math.pi / 4; r = 1.95 if k % 2 == 0 else 1.2; c, s = math.cos(a), math.sin(a); q = 0.26
        prisme([(23.7 + c * r, Y(29.8) + s * r * 0.7), (23.7 - s * q, Y(29.8) + c * q * 0.7), (23.7, Y(29.8)), (23.7 + s * q, Y(29.8) - c * q * 0.7)][:4], 0.004, 0.006, "mosaique_or" if k % 2 == 0 else "bandeau")
    # les douches des thermes, le seau du bain froid
    for x in (10.2, 12.0, 13.8):
        tube(lisse([(x, 0.95, 0.1), (x, 0.95, 2.1), (x, 1.25, 2.35), (x, 1.6, 2.2)], 6), 0.05, "or"); cyl(x, 1.62, 2.06, 0.2, 0.1, "or", r2=0.08)
    pave(9.4, 33.0, 5.3, 1.0, 0.0, 0.02, "mosaique")
    cyl(8.6, Y(30.4), 0, 0.26, 0.42, "sapin", r2=0.32); globe(1.6, 29.6, 1.0); globe(15.2, 29.6, 1.0); globe(17.3, 23.1, 1.3); globe(30.4, 32.0, 1.0); globe(32.2, 28.0, 1.0); globe(48.6, 29.5, 1.0)


def murs():
    # le mur du nord : cinq cases de haut, ses grandes baies, sa frise de vagues, l'horloge et le tableau
    hm = 5.0; y0 = Y(5); T = PL["TABLEAU"]; boite(0, y0, 0, W, 0.5, 0.75, "mosaique"); boite(0, y0 + 0.02, 0.75, W, 0.5, hm - 0.75, "creme2"); boite(0, y0 - 0.05, 0.75, W, 0.1, 0.09, "or"); boite(0, y0 - 0.12, hm - 0.22, W, 0.3, 0.22, "bandeau")
    x = 1.4; k = 0
    while x < W - 3:
        if not (T["x"] - 2.9 < x < T["x"] + T["w"] + 0.2) and not (24.0 < x < 26.0):
            w = 2.7; pts = [(x, 1.35), (x + w, 1.35), (x + w, 3.3)] + [(x + w / 2 + w / 2 * math.cos(a), 3.3 + 0.85 * math.sin(a)) for a in [math.pi * q / 14 for q in range(1, 14)]] + [(x, 3.3)]
            for m, e, d in (("bandeau", 0.13, 0.03), ("cadre_clair", 0.06, 0.05), ("ciel", 0.0, 0.07)):
                bm = bmesh.new(); cx = x + w / 2; vs = [bm.verts.new((cx + (px - cx) * (1 + e * 2 / w), y0 - d, 2.7 + (pz - 2.7) * (1 + e * 2 / 2.8))) for px, pz in pts]; bm.faces.new(vs); objet("baie", bm, m)
            boite(x, y0 - 0.075, 1.35, w, 0.01, 0.7, "ciel_b")
            for dx in (w / 3, 2 * w / 3):
                boite(x + dx - 0.035, y0 - 0.12, 1.35, 0.07, 0.06, 2.75, "cadre_clair")
            for z in (2.0, 2.65, 3.3):
                boite(x, y0 - 0.12, z, w, 0.06, 0.06, "cadre_clair")
        x += 3.3; k += 1
    bx, bz = T["x"], hm - (T["y"] + T["h"]) + 0.0; boite(bx - 0.22, y0 - 0.16, bz - 0.2, T["w"] + 0.44, 0.14, T["h"] + 0.4, "or"); boite(bx, y0 - 0.2, bz, T["w"], 0.1, T["h"], "tableau")
    cyl(25.65, y0 - 0.12, 2.7, 1.02, 0.12, "or", axe='y', n=40); cyl(25.65, y0 - 0.2, 2.7, 0.86, 0.12, "horloge", axe='y', n=40)
    for k in range(12):
        a = k * math.pi / 6; boite(25.65 + math.sin(a) * 0.72 - 0.03, y0 - 0.22, 2.7 + math.cos(a) * 0.72 - 0.05, 0.06, 0.02, 0.1, "noir")
    x = 0.8
    while x < W:          # les vagues d'or, au-dessus de la plinthe
        tube([(x + 0.8 * t / 8, y0 - 0.05, 0.98 + 0.09 * math.sin(2 * math.pi * t / 8)) for t in range(9)], 0.028, "or", res=2); x += 0.8
    for k in range(15):
        x = 0.9 + 3.3 * k
        if T["x"] - 0.4 < x < T["x"] + T["w"] + 0.4:
            continue
        cyl(x, y0 - 0.32, 0, 0.17, hm - 0.2, "creme", n=14); cyl(x, y0 - 0.32, 0, 0.25, 0.3, "bandeau", n=14); cyl(x, y0 - 0.32, hm - 0.55, 0.26, 0.3, "or", n=14); globe(x, 5.62, 3.45, 0.17)
    # sous le tableau, la frise des nageurs : l'eau en mosaïque, sur le bleu de nuit
    boite(T["x"], y0 - 0.04, 0.80, T["w"], 0.1, 0.55, "mosaique_nuit")
    for z, a, m, r in ((1.17, 0.07, "or", 0.035), (1.02, 0.06, "bandeau", 0.03), (0.89, 0.05, "or", 0.022)):          # trois rangs de vagues, des bulles d'or
        tube([(T["x"] + 0.1 + (T["w"] - 0.2) * t / 180, y0 - 0.06, z + a * math.sin(2 * math.pi * t / 18 + z * 20)) for t in range(181)], r, m, res=2)
    for k in range(9):
        boule(T["x"] + 0.6 + k * 0.98, y0 - 0.07, 1.27, 0.045, 0.03, 0.045, "or")
    # contre le mur de l'ouest : les planches de nage, les bouées
    pave(1.0, 11.0, 0.8, 3.2, 0, 0.12, "bois"); pave(1.0, 11.0, 0.1, 3.2, 0, 1.0, "bois")
    for k in range(9):
        o = boite(-0.24, -0.04, 0, 0.5, 0.08, 0.75, ("toile_r", "jaune", "toile_v")[k % 3], 0.03); o.location = (1.5, Y(11.25 + k * 0.34), 0.13); o.rotation_euler = (0.14, 0, 0)
    for k, (y, z, m) in enumerate(((15.9, 0.12, "toile_r"), (15.9, 0.36, "blanc"), (15.9, 0.60, "toile_r"), (16.75, 0.12, "blanc"), (16.75, 0.36, "toile_r"))):
        n = 20; tube([(1.5 + 0.36 * math.cos(2 * math.pi * q / n), Y(y) + 0.33 * math.sin(2 * math.pi * q / n), z) for q in range(n)], 0.13, m, ferme=True)
    # les murs de côté, vus par la tranche
    for X in (0, W - 0.8):
        boite(X, 0, 0, 0.8, Y(5), 2.4, "creme"); boite(X - 0.02, 0, 2.4, 0.84, Y(5), 0.12, "bandeau")
    # le sauna et le hammam : trois murets et ce qu'ils gardent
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
            a, b = Y(R["porte"][0]), Y(22) - 0.13; boite(R["x"], a, 0, PL["EP"], b - a, 2.0, "creme"); boite(R["x"] - 0.03, a - 0.03, 2.0, PL["EP"] + 0.06, b - a + 0.03, 0.12, "bandeau"); boite(R["x"] - 0.02, a - 0.02, 0, PL["EP"] + 0.04, 0.05, 0.6, "mosaique"); return
        b = Y(R["porte"][1]); boite(R["x"], 0.76, 0, PL["EP"], b - 0.76, 2.0, "creme"); boite(R["x"] - 0.03, 0.76, 2.0, PL["EP"] + 0.06, b - 0.73, 0.12, "bandeau")
    return f


def sud():
    a, b = PL["PORTE"]["x0"], PL["PORTE"]["x1"]
    for x, w in ((0.8, a - 0.8), (b, W - 0.8 - b)):
        boite(x, 0, 0, w, 0.7, 0.62, "creme"); boite(x, -0.02, 0.62, w, 0.74, 0.1, "bandeau")
    for x in (a - 0.3, b):
        boite(x, 0, 0, 0.3, 0.72, 1.3, "creme2"); globe(x + 0.15, H - 0.35, 1.55, 0.2)


def tour():
    T = PL["TOUR"]; yb = Y(T["y"] + T["h"])
    def planche(p, larg, rampe):
        x, z, b = p["x"], p["z"], Y(p["bout"]); boite(x - larg / 2, b, z - 0.12, larg, Y(6.0) - b, 0.12, "bandeau"); boite(x - larg / 2 + 0.06, b + 0.02, z, larg - 0.12, Y(6.0) - b - 0.05, 0.02, "toile_b")
        if rampe:
            for s in (-1, 1):
                xx = x + s * (larg / 2 - 0.04); tube([(xx, Y(8.75), z), (xx, Y(8.75), z + 0.72), (xx, Y(6.05), z + 0.72), (xx, Y(6.05), z)], 0.035, "or"); tube([(xx, Y(8.75), z + 0.38), (xx, Y(6.05), z + 0.38)], 0.025, "or")
    A, C, B = PL["PLONGEOIRS"]; planche(A, 0.7, False); planche(C, 1.7, True); planche(B, 0.95, True)
    boite(39.25, yb + 0.5, 0, 1.5, 1.5, C["z"] - 0.12, "creme2"); boite(39.18, yb + 0.44, 0, 1.64, 1.62, 0.5, "mosaique"); boite(39.18, yb + 0.46, C["z"] - 0.5, 1.64, 1.6, 0.2, "or")
    boite(B["x"] - 0.3, yb + 0.7, 0, 0.6, 0.9, B["z"] - 0.12, "creme2"); boite(B["x"] - 0.36, yb + 0.66, 0, 0.72, 1.0, 0.4, "mosaique"); boite(A["x"] - 0.25, yb + 0.7, 0, 0.5, 0.9, A["z"] - 0.12, "creme2")
    for p, xx in ((C, 41.0), (B, 43.75)):      # les échelles, sur le côté
        for d in (0, 0.42):
            tube([(xx + d, yb + 0.75, 0), (xx + d, yb + 0.75, p["z"] + 0.7)], 0.035, "acier")
        z = 0.25
        while z < p["z"]:
            boite(xx, yb + 0.72, z, 0.42, 0.06, 0.05, "acier"); z += 0.3
    for p, t in ((A, "1"), (C, "5"), (B, "3")):
        lettres(t, p["x"], Y(p["bout"]) + (Y(6.0) - Y(p["bout"])) * 0.0 - 0.02, max(0.05, p["z"] - 0.12) - 0.0, 0.01, "rouge", 0.01) if False else None
    lettres("5", 40.0, yb + 0.48, 2.0, 1.05, "lettre", 0.05); lettres("3", B["x"], yb + 0.68, 0.95, 0.62, "lettre", 0.05)


def chaise():
    C = PL["CHAISE"]; x, y, z = C["x"], Y(C["y"] + C["h"]), C["z"]
    for dx in (0.08, C["w"] - 0.16):
        for dy in (0.05, 0.75):
            tube([(x + dx + 0.04, y + dy, 0), (x + dx + 0.04, y + dy, z)], 0.05, "blanc")
    for k in range(4):
        boite(x + 0.1, y + 0.02, 0.3 + k * 0.36, C["w"] - 0.2, 0.08, 0.06, "blanc")
    boite(x, y + 0.02, z - 0.08, C["w"], 0.8, 0.1, "blanc", 0.02); boite(x, y + 0.72, z, C["w"], 0.1, 0.95, "blanc", 0.02); boite(x + 0.12, y + 0.70, z + 0.3, C["w"] - 0.24, 0.03, 0.4, "rouge")
    tube([(x + 0.6, y + 0.8, z), (x + 0.6, y + 0.8, z + 2.0)], 0.035, "or"); n = 10
    for k in range(n):
        a, b = 2 * math.pi * k / n, 2 * math.pi * (k + 1) / n; bm = bmesh.new(); c = (x + 0.6, y + 0.6); s = bm.verts.new((*c, z + 2.35)); p = [bm.verts.new((c[0] + 1.15 * math.cos(t), c[1] + 0.95 * math.sin(t), z + 1.95)) for t in (a, b)]; bm.faces.new((s, p[0], p[1])); objet("ombrelle", bm, "toile_r" if k % 2 else "toile_b")


def comptoir():
    C = PL["COMPTOIR"]; x, y, w, h = C["x"], C["y"], C["w"], C["h"]; pave(x, y, w, h, 0, 0.95, "creme2", 0.05); pave(x - 0.02, y + h - 0.06, w + 0.04, 0.1, 0.06, 0.3, "mosaique"); pave(x - 0.08, y - 0.05, w + 0.16, h + 0.12, 0.95, 0.1, "bois", 0.02); pave(x + 0.5, y + 0.15, 0.7, 0.5, 1.05, 0.42, "or", 0.05); pave(x + 3.3, y + 0.2, 0.9, 0.55, 1.05, 0.10, "toile_v", 0.02); pave(x + 3.35, y + 0.22, 0.8, 0.5, 1.15, 0.10, "toile_b", 0.02); pave(x + 3.32, y + 0.2, 0.85, 0.52, 1.25, 0.10, "toile_r", 0.02)


def cabines():
    C = PL["CABINES"]; x, y, w = C["x"], C["y"], C["w"]; n = 4; l = w / n; b = Y(y + C["h"]); boite(x, b, 0, w, C["h"], 0.02, "dalle"); boite(x, b + C["h"], 0, w, 0.1, 2.15, "creme2")
    for k in range(n + 1):
        boite(x + k * l - 0.05, b, 0, 0.1, C["h"], 2.1, "bandeau")
    boite(x - 0.08, b - 0.06, 2.1, w + 0.16, C["h"] + 0.16, 0.12, "bandeau"); boite(x - 0.1, b - 0.1, 2.02, w + 0.2, 0.08, 0.08, "or")
    for k in range(n):
        ouv = k == 1; q = 0; X = x + k * l + 0.08; fin = X + (0.35 if ouv else l - 0.16)
        while X < fin:
            d = 0.045 * math.sin(q * 1.6); boite(X, b - 0.02 + d, 0.22, 0.12, 0.04, 1.78, "toile_b" if q % 2 else ("toile_r", "toile_v", "toile_r", "toile_v")[k]); X += 0.11; q += 1


def toboggan():
    T = PL["TOBO"]; hx, hy, z = T["haut"][0], Y(T["haut"][1]), T["z"]; boite(46.5, Y(25.0), z - 0.14, 2.6, 2.5, 0.14, "bandeau"); boite(46.55, Y(25.0) + 0.05, z, 2.5, 2.4, 0.03, "toile_b")
    for x in (46.6, 48.8):
        for y in (22.7, 24.9):
            cyl(x, Y(y), 0, 0.09, z - 0.1, "acier")
    n = 11
    for k in range(n):          # l'escalier descend vers l'ouest puis tourne au sud
        t = k / n; boite(44.9 + 1.6 * t, Y(25.0), z * t + 0.1, 0.2, 1.3, 0.1, "bois")
    for y in (25.0, 23.7):
        tube([(44.9, Y(y), 0.8), (46.5, Y(y), z + 0.75)], 0.04, "or"); tube([(44.9, Y(y), 0), (44.9, Y(y), 0.8)], 0.035, "or"); tube([(46.5, Y(y), z), (46.5, Y(y), z + 0.75)], 0.035, "or")
    tube([(46.5, Y(22.6), z + 0.75), (49.0, Y(22.6), z + 0.75)], 0.04, "or"); tube([(46.6, Y(25.0), z + 0.75), (47.2, Y(25.0), z + 0.75)], 0.04, "or")
    tube(lisse([(47.9, hy, z + 0.42), (48.9, hy, z + 0.36), (50.4, hy, z + 0.2)], 6), 0.5, "tube", res=6); tube([(47.88, hy, z + 0.42), (48.0, hy, z + 0.41)], 0.57, "tube_j", res=6)
    sx, sy = T["sortie"][0], Y(T["sortie"][1]); pts = lisse([(49.16, sy + 1.0, 1.35), (48.1, sy + 0.4, 0.9), (sx + 0.55, sy, 0.45)], 7); tube(pts, 0.5, "tube", res=6)
    for i in (1, 7, len(pts) - 1):
        a, b = Vector(pts[max(0, i - 1)]), Vector(pts[i]); d = (b - a).normalized() * 0.05; tube([tuple(b - d), tuple(b + d)], 0.56, "tube_j", res=6)
    boule(sx + 0.52, sy - 0.02, 0.45, 0.10, 0.40, 0.40, "noir"); cyl(48.3, sy + 0.5, 0, 0.09, 0.6, "acier")


def palme(k):
    def f():
        x, y, h = PL["PALMIERS"][k]; ilot = k == 2; palmier(x, Y(y), h, 1.35, 40 + k)
        if not ilot:
            cyl(x, Y(y), 0, 0.42, 0.5, "bandeau", r2=0.55, n=18); cyl(x, Y(y), 0.44, 0.5, 0.08, "terreau", n=18); cyl(x, Y(y), 0.42, 0.57, 0.08, "or", n=18)
    return f


def fanions():          # au-dessus de l'eau, à cinq mètres de chaque mur : ce qui prévient le nageur sur le dos
    B = PL["BASSIN"]; h = 2.35
    for x in PL["FANIONS"]:
        for y in (B["y"] - 0.75, B["y"] + B["h"] + 0.75):
            cyl(x, Y(y), 0, 0.055, h + 0.1, "acier"); cyl(x, Y(y), 0, 0.2, 0.08, "acier"); boule(x, Y(y), h + 0.14, 0.09, 0.09, 0.09, "or")
        a, b = Y(B["y"] + B["h"] + 0.75), Y(B["y"] - 0.75); n = 22; z = lambda t: h - 0.32 * (1 - (2 * t - 1) ** 2)
        tube([(x, a + (b - a) * q / n, z(q / n)) for q in range(n + 1)], 0.02, "blanc", res=2)
        for q in range(n):
            t0, t1 = (q + 0.12) / n, (q + 0.88) / n; bm = bmesh.new(); v = [bm.verts.new((x, a + (b - a) * t0, z(t0))), bm.verts.new((x, a + (b - a) * t1, z(t1))), bm.verts.new((x + 0.30, a + (b - a) * (t0 + t1) / 2, z((t0 + t1) / 2) - 0.12))]; bm.faces.new(v); objet("fanion", bm, ("toile_r", "jaune", "toile_v", "toile_b")[q % 4])


PIECES = [("cloison", cloison), ("nord0", refend(0, True)), ("nord1", refend(1, True)), ("refend0", refend(0)), ("refend1", refend(1)), ("sud", sud), ("tour", tour), ("chaise", chaise), ("comptoir", comptoir), ("cabines", cabines), ("tobo", toboggan), ("fanions", fanions)] + [(f"palmier{k}", palme(k)) for k in range(len(PL["PALMIERS"]))]


def devants():          # les murets sud du sauna et du hammam : on entre derrière eux
    for S, m in ((PL["SAUNA"], "sapin"), (PL["HAMMAM"], "mosaique")):
        a, b = S["porte"]; y = S["y"] + S["h"] - 0.18
        for x0, x1 in ((S["x"] + 0.19, a), (b, S["x"] + S["w"] - 0.19)):
            pave(x0, y, x1 - x0, 0.18, 0, 1.0, m); pave(x0 - 0.02, y - 0.02, x1 - x0 + 0.04, 0.22, 1.0, 0.07, "or" if m == "mosaique" else "sapin_f")


PIECES.append(("murets", devants))

# ─── LES PIÈCES EN OPTION (2026-12-24) ───────────────────────────────────────
# Ce que le dossier signé chez le maire ajoute (`components/ferme/piscineProjet.js`) : les parties encore en travaux de la formule rapide, et l'équipement
# de la vocation dans le grand chantier. ⚠️ Une pièce en option n'est PAS toujours là : elle ne laisse donc aucune ombre dans le fond (cachée du rendu des
# autres) ; le jeu lui peint son ombre au sol.
OPTIONS = set()


def option(nom, f):
    PIECES.append((nom, f)); OPTIONS.add(nom)


def tour_de(profil, cx, cy, z0, m, n=26):            # un solide de révolution : profil [(rayon, hauteur)]
    bm = bmesh.new(); R = [[bm.verts.new((cx + r * math.cos(2 * math.pi * k / n), cy + r * math.sin(2 * math.pi * k / n), z0 + z)) for k in range(n)] for r, z in profil]
    for A, B in zip(R, R[1:]):
        for k in range(n):
            bm.faces.new((A[k], A[(k + 1) % n], B[(k + 1) % n], B[k]))
    return objet("tour", bm, m, lisse=True)


def bache(x, y, w, h, zn, zs, m, g=0, bord=0.32):     # une toile jetée sur un volume : plate dessus, tombante au bord, plissée partout
    nx, ny = max(12, int(w * 7)), max(12, int(h * 7)); bm = bmesh.new(); V = []
    for j in range(ny + 1):
        L = []
        for i in range(nx + 1):
            u, v = i / nx * w, j / ny * h; d = min(u, w - u, v, h - v); t = min(1.0, d / bord); chute = t * t * (3 - 2 * t); z = zn + (zs - zn) * v / h
            pli = 0.05 * math.sin(u * 2.3 + g) * math.sin(v * 1.9 + g * 2) + 0.035 * math.sin(u * 5.1 + v * 3.7 + g) + (1 - chute) * 0.07 * math.sin((u + v) * 9 + g)
            L.append(bm.verts.new((x + u + (1 - chute) * 0.05 * math.sin(v * 8 + g), Y(y + v) + (1 - chute) * 0.05 * math.sin(u * 8), max(0.02, z * chute + pli * (0.4 + chute) + 0.03))))
        V.append(L)
    for j in range(ny):
        for i in range(nx):
            bm.faces.new((V[j + 1][i], V[j + 1][i + 1], V[j][i + 1], V[j][i]))
    return objet("bache", bm, m, lisse=True)


def treteau(x0, x1, y, feux=True):                    # une barrière de chantier, d'ouest en est
    n = max(3, round((x1 - x0) / 0.34)); d = (x1 - x0) / n
    for z in (0.98, 0.56):
        for k in range(n):
            boite(x0 + k * d, Y(y) - 0.05, z, d, 0.09, 0.24, "ruban" if k % 2 == 0 else "scotch")
    for x in (x0 + 0.28, x1 - 0.28):
        tube([(x, Y(y) + 0.34, 0), (x, Y(y) + 0.03, 1.28)], 0.05, "bois"); tube([(x, Y(y) - 0.36, 0), (x, Y(y) - 0.06, 1.28)], 0.05, "bois")
        if feux:
            cyl(x, Y(y), 1.26, 0.10, 0.07, "noir"); boule(x, Y(y), 1.42, 0.13, 0.13, 0.13, "feu")
    c = (x0 + x1) / 2; prisme_vertical([(c - 0.42, 0.74), (c + 0.42, 0.74), (c, 1.5)], Y(y) - 0.10, 0.04, "jaune"); prisme_vertical([(c - 0.27, 0.82), (c + 0.27, 0.82), (c, 1.31)], Y(y) - 0.115, 0.02, "scotch"); prisme_vertical([(c - 0.05, 0.98), (c + 0.05, 0.98), (c + 0.035, 1.20), (c - 0.035, 1.20)], Y(y) - 0.13, 0.02, "noir"); prisme_vertical([(c - 0.05, 0.87), (c + 0.05, 0.87), (c + 0.05, 0.94), (c - 0.05, 0.94)], Y(y) - 0.13, 0.02, "noir")


def prisme_vertical(c, y, ep, m):                     # une plaque dressée, face au sud : contour en (x, z)
    bm = bmesh.new(); a = [bm.verts.new((x, y, z)) for x, z in c]; b = [bm.verts.new((x, y + ep, z)) for x, z in c]; n = len(c); bm.faces.new(a); bm.faces.new(list(reversed(b)))
    for i in range(n):
        bm.faces.new((a[(i + 1) % n], a[i], b[i], b[(i + 1) % n]))
    objet("plaque", bm, m)


def travaux_porte():
    a, b = PL["CLOISON"]["portes"][0]; treteau(a + 0.16, b - 0.16, PL["CLOISON"]["y"] + 0.35)


def travaux_refend():                                 # la même, dans la porte entre le hall et les thermes : du nord au sud
    R = PL["REFENDS"][0]; a, b = Y(R["porte"][1]) + 0.14, Y(R["porte"][0]) - 0.14; x = R["x"] + 0.3; n = 7; d = (b - a) / n
    for z in (0.98, 0.56):
        for k in range(n):
            boite(x - 0.05, a + k * d, z, 0.09, d, 0.24, "ruban" if k % 2 == 0 else "scotch")
    for y in (a + 0.2, b - 0.2):
        for s in (-1, 1):
            tube([(x + s * 0.34, y, 0), (x + s * 0.04, y, 1.28)], 0.05, "bois")
        cyl(x, y, 1.26, 0.10, 0.07, "noir"); boule(x, y, 1.42, 0.13, 0.13, 0.13, "feu")


def travaux_thermes():
    S, Q, F = PL["SAUNA"], PL["HAMMAM"], PL["FROID"]
    bache(S["x"] - 0.44, S["y"] - 0.44, S["w"] + 0.88, S["h"] + 0.88, 2.16, 1.24, "bache", 1.0); bache(Q["x"] - 0.44, Q["y"] - 0.44, Q["w"] + 0.88, Q["h"] + 0.88, 2.16, 1.24, "toile_b", 2.4)   # ⚠️ plus large que les murets : une toile qui passe DANS un mur s'y peint en noir
    bache(F["x"] - 0.45, F["y"] - 0.4, F["w"] + 0.9, F["h"] + 0.8, 0.12, 0.12, "bache", 4.2, 0.2)
    for x, y in ((2.5, 30.2), (7.9, 30.1), (2.5, 32.7), (8.0, 32.8), (5.2, 30.0)):          # ce qui la tient
        pave(x, y, 0.42, 0.24, 0.14, 0.2, "parpaing", 0.02)
    # les caisses de carreaux, au milieu
    for x, y, h, m in ((9.4, 30.0, 0.72, "mosaique"), (10.35, 30.15, 0.48, "mosaique_or"), (9.5, 31.0, 0.36, "margelle")):
        pave(x - 0.06, y - 0.06, 0.92, 0.82, 0, 0.12, "bois")
        for k in range(3):
            for j in range(2):
                pave(x + k * 0.27, y + j * 0.35, 0.25, 0.32, 0.12, h - 0.06 * ((k + j) % 3), m, 0.01)
    # la bétonnière : deux cônes, une couronne, ses pieds
    X, yy = 12.6, Y(30.9)
    for dx, dy in ((-0.45, -0.35), (0.45, -0.35), (-0.45, 0.35), (0.45, 0.35)):
        tube([(X + dx, yy + dy, 0), (X + dx * 0.55, yy, 0.72)], 0.05, "noir")
    avant = set(bpy.data.objects); tour_de([(0.02, -0.55), (0.40, -0.42), (0.56, -0.05), (0.56, 0.08), (0.30, 0.55), (0.26, 0.55), (0.40, 0.2)], 0, 0, 0, "jaune"); tour_de([(0.585, -0.06), (0.60, 0.02), (0.585, 0.09)], 0, 0, 0, "noir"); cyl(0, 0, 0.30, 0.34, 0.02, "beton_f")
    for o in set(bpy.data.objects) - avant:
        o.rotation_euler = (0.75, 0.25, 0); o.location = (X, yy - 0.05, 0.95)
    boule(X, yy - 0.85, 0.0, 0.62, 0.34, 0.12, "beton")                                      # ce qui a coulé
    for k, (x, y) in enumerate(((14.0, 30.1), (14.05, 30.75), (14.0, 30.42))):               # les sacs de ciment
        boule(x + 0.45, Y(y), 0.17 + (0.27 if k == 2 else 0), 0.52, 0.32, 0.19, "toile_b")
    cyl(11.4, Y(32.1), 0, 0.2, 0.36, "bandeau", r2=0.26); cyl(11.4, Y(32.1), 0.33, 0.23, 0.02, "mosaique_nuit"); tube([(12.0, Y(32.35), 0.05), (13.4, Y(32.1), 0.05)], 0.04, "bois"); cyl(13.4, Y(32.1), 0.05, 0.05, 0.3, "acier", axe='x')
    # l'escabeau du carreleur
    for s in (-0.3, 0.3):
        tube([(15.1 + s * 0.8, Y(32.4), 0), (15.1 + s * 0.6, Y(32.0), 1.9)], 0.045, "bois"); tube([(15.1 + s * 0.8, Y(31.3), 0), (15.1 + s * 0.6, Y(31.9), 1.9)], 0.04, "bois")
    for q in range(5):
        boite(14.88, Y(32.4 - q * 0.075) - 0.03, 0.3 + q * 0.36, 0.44, 0.14, 0.05, "bois")


def travaux_tour():                                   # les planches bâchées, et la corde rouge devant les échelles
    for p, l in zip(PL["PLONGEOIRS"], (0.7, 1.7, 0.95)):
        z, x, L = p["z"], p["x"], p["bout"] - 6.0; nx, ny = 24, 30; bm = bmesh.new(); V = []
        for j in range(ny + 1):
            R = []
            for i in range(nx + 1):
                u = i / nx * 2 - 1; v = j / ny; D = l / 2 + 0.26; s0 = (l / 2 + 0.09) / D; e = max(0, abs(u) - s0) / (1 - s0); f = max(0, v - 0.955) / 0.045; R.append(bm.verts.new((x + u * D - 0.10 * e * (1 if u > 0 else -1), Y(6.1 + v * (L + 0.22)), z + 0.10 - 0.55 * max(e * e, f * f) - 0.07 * e * math.sin(v * 30 + p["id"]) + 0.02 * math.sin(v * 13 + u * 3))))
            V.append(R)
        for j in range(ny):
            for i in range(nx):
                bm.faces.new((V[j + 1][i], V[j + 1][i + 1], V[j][i + 1], V[j][i]))
        objet("bache", bm, "bache", lisse=True)
        for v in (0.25, 0.7):                           # les cordes qui la serrent
            y = Y(6.1 + v * L); tube([(x - l / 2 - 0.2, y, z - 0.45), (x - l / 2 - 0.12, y, z + 0.13), (x + l / 2 + 0.12, y, z + 0.13), (x + l / 2 + 0.2, y, z - 0.45)], 0.03, "scotch")
    P = [35.55, 37.3, 39.1, 40.9, 42.7, 44.45]
    for x in P:
        cyl(x, Y(8.6), 0, 0.17, 0.06, "or"); cyl(x, Y(8.6), 0, 0.045, 0.92, "or"); boule(x, Y(8.6), 0.97, 0.09, 0.09, 0.09, "or")
    for a, b in zip(P, P[1:]):
        tube([(a + (b - a) * q / 12, Y(8.6), 0.86 - 0.26 * (1 - (q / 6 - 1) ** 2)) for q in range(13)], 0.045, "ruban")


def travaux_tobo():
    treteau(44.15, 46.45, 25.3)


# ── la vocation sportive : le podium, sous le tableau des records
def podium():
    for x, l, h, n in ((16.95, 1.24, 1.18, "1"), (15.70, 1.24, 0.86, "2"), (18.20, 1.24, 0.62, "3")):
        pave(x, 5.62, l, 1.3, 0, h - 0.07, "bandeau", 0.02); pave(x - 0.02, 5.60, l + 0.04, 1.36, h - 0.08, 0.08, "blanc", 0.02); pave(x + 0.12, 5.74, l - 0.24, 1.08, h, 0.012, "toile_r"); pave(x, 6.91, l, 0.03, 0.0, 0.12, "mosaique"); lettres(n, x + l / 2, Y(6.96), 0.19, min(0.66, h * 0.66), "blanc", 0.05)
        pave(x, 6.92, l, 0.05, h - 0.15, 0.07, "or")
    for x in (15.0, 20.15):                             # deux coupes d'or sur leur colonne
        cyl(x, Y(6.3), 0, 0.30, 0.12, "bandeau", n=20); cyl(x, Y(6.3), 0.12, 0.21, 0.78, "creme2", n=20); cyl(x, Y(6.3), 0.90, 0.30, 0.10, "bandeau", n=20)
        tour_de([(0.02, 0), (0.17, 0.01), (0.15, 0.06), (0.05, 0.10), (0.05, 0.20), (0.16, 0.28), (0.24, 0.42), (0.26, 0.60), (0.22, 0.60), (0.18, 0.44), (0.02, 0.36)], x, Y(6.3), 1.0, "or")
        for s in (-1, 1):
            tube(lisse([(x + s * 0.24, Y(6.3), 1.54), (x + s * 0.42, Y(6.3), 1.50), (x + s * 0.38, Y(6.3), 1.34), (x + s * 0.17, Y(6.3), 1.30)], 6), 0.03, "or")


# ── la vocation familiale : le grand seau du lagon
SEAU = (39.75, 29.0, 3.45)                              # l'axe : x, y, hauteur
def portique():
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
    return f


# ── la vocation thermale : les pierres chaudes
PIERRES = ((9.35, 30.0), (12.55, 30.0))
def pierres():
    for x, y in PIERRES:
        pave(x + 0.06, y + 0.06, 2.28, 0.98, 0, 0.36, "ardoise_f", 0.03); pave(x, y, 2.4, 1.1, 0.36, 0.13, "ardoise", 0.05); pave(x + 0.1, y + 1.10, 2.2, 0.03, 0.08, 0.14, "mosaique_or")
        pave(x + 0.10, y + 0.16, 0.46, 0.78, 0.49, 0.10, "toile_b", 0.05); pave(x + 1.72, y + 0.12, 0.5, 0.86, 0.49, 0.045, "toile_v", 0.02); pave(x + 1.72, y + 0.30, 0.5, 0.12, 0.53, 0.012, "toile_b")
    for x, y, h in ((8.95, 29.5, 0.78), (12.15, 29.45, 1.05), (15.3, 29.75, 0.78), (12.15, 31.6, 0.66)):   # des lanternes de papier, à même le sol
        pave(x - 0.17, y - 0.17, 0.34, 0.34, 0, 0.05, "sapin_f"); tour_de([(0.15, 0.05), (0.26, h * 0.30), (0.27, h * 0.62), (0.16, h)], x, Y(y), 0, "lanterne", 16); cyl(x, Y(y), h, 0.17, 0.05, "sapin_f", n=16)
        for q in (0.30, 0.62):
            tour_de([(0.262, -0.010), (0.276, 0), (0.262, 0.010)], x, Y(y), h * q, "sapin_f", 16)
    pave(11.95, 30.35, 0.44, 0.44, 0, 0.30, "sapin", 0.02); tour_de([(0.02, 0), (0.12, 0.02), (0.14, 0.12), (0.06, 0.18)], 12.12, Y(30.55), 0.30, "bandeau", 12); cyl(12.28, Y(30.66), 0.30, 0.045, 0.07, "margelle", n=10)       # le thé


for n, f in (("travPorte", travaux_porte), ("travRefend", travaux_refend), ("travThermes", travaux_thermes), ("travTour", travaux_tour), ("travTobo", travaux_tobo), ("podium", podium), ("portique", portique), ("pierres", pierres)):
    option(n, f)
for k in range(len(ANGLES)):
    option(f"seau{k}", seau(k))


def toiture():          # la charpente qu'on ne voit pas : elle raye le soleil sur l'eau et les plages
    for x in range(-14, 64, 4):
        boite(x, -20, 9.0, 0.34, 70, 0.3, "ombre")
    for y in range(-20, 60, 6):
        boite(-20, y, 9.0, 90, 0.22, 0.2, "ombre")


def lampes(sc, nuit):
    def L(t, x, y, z, e, c, **k):
        ld = bpy.data.lights.new("l", t); ld.energy = e; ld.color = c
        for q, v in k.items():
            setattr(ld, q, v)
        o = bpy.data.objects.new("l", ld); o.location = (x, Y(y), z); sc.collection.objects.link(o); return o
    if not nuit:
        return
    chaud = (1.0, 0.72, 0.40)
    for k in range(15):                                 # un halo sous chaque globe du mur, plus doux sur les plages
        L('POINT', 0.9 + 3.3 * k, 6.1, 3.2, 26, chaud, shadow_soft_size=0.2)
    for x in range(5, 50, 9):
        L('POINT', x, 20.4, 3.6, 88, chaud, shadow_soft_size=0.4)
    for x, y in ((1.6, 29.6), (15.2, 29.6), (17.3, 23.6), (30.4, 31.6), (32.2, 28.2), (48.4, 29.7), (22.0, 33.6), (25.5, 33.6), (7.4, 22.5), (10.6, 22.5), (21.4, 22.5), (26.1, 22.5), (37.4, 22.5), (40.6, 22.5)):
        L('POINT', x, y, 2.0, 40, chaud, shadow_soft_size=0.2)
    for x, y in ((8.5, 31.0), (20, 29.5), (27.5, 28.5), (36, 27.5), (44.5, 25.5)):
        L('POINT', x, y, 4.2, 95, chaud, shadow_soft_size=0.4)
    L('POINT', 12.1, 26.0, 1.5, 46, (0.55, 0.42, 1.0), shadow_soft_size=0.6)
    for x, y, w, h, z, c, e in ((18.5, 13.5, 24, 8, -0.9, (0.15, 0.95, 1.0), 420), (40, 13.5, 9, 8, -2.0, (0.10, 0.62, 1.0), 260), (41, 29.4, 10, 5, -0.75, (0.2, 1.0, 0.78), 190), (5.3, 31.5, 4.6, 2.2, -0.9, (0.3, 0.6, 1.0), 55), (34.3, 25.9, 2.0, 1.3, -0.3, (0.3, 1.0, 0.85), 130)):
        o = L('AREA', x, y, z, e, c, shape='RECTANGLE', size=w, size_y=h); o.rotation_euler = (math.pi, 0, 0)
    L('POINT', 4.3, 25.6, 1.4, 60, (1.0, 0.45, 0.16), shadow_soft_size=0.3)
    for n, c in (("ciel", "#101d44"), ("ciel_b", "#1f3166")):      # derrière les baies, la nuit : elle ne renvoie pas la lumière des lampes
        q = next(t for t in P.MATS[n].node_tree.nodes if t.type == 'BSDF_PRINCIPLED'); q.inputs['Base Color'].default_value = (0, 0, 0, 1); q.inputs['Emission Color'].default_value = P.lin(c); q.inputs['Emission Strength'].default_value = 1.0


def borde(sc, n):           # on ne calcule que le rectangle de la pièce (l'image garde le cadre entier)
    r = sc.render; r.use_border = n != "fond"; r.use_crop_to_border = False
    if n == "fond":
        return
    bpy.context.view_layer.update(); p = [o.matrix_world @ Vector(c) for o in GR[n] for c in o.bound_box]; u, v = [q.x for q in p], [q.y + q.z for q in p]; e = 0.4
    r.border_min_x, r.border_max_x = max(0, (min(u) - e) / W), min(1, (max(u) + e) / W); r.border_min_y, r.border_max_y = max(0, (min(v) - e) / H), min(1, (max(v) + e) / H)


def main():
    sc, cam = P.scene(); P.MATS.clear(); P.ID.clear()
    for m in list(bpy.data.materials):
        bpy.data.materials.remove(m)
    P.palette(); matieres(); piece("fond", fond)
    for n, f in PIECES:
        piece(n, f)
    piece("toit", toiture); lampes(sc, False)
    P.cadre(sc, cam, (0, W, 0, H)); json.dump({"mats": P.ID, "pieces": [n for n, _ in PIECES]}, open(os.path.join(OUT, "ancres-bains.json"), "w"))
    bg = next(n for n in sc.world.node_tree.nodes if n.type == 'BACKGROUND'); bg.inputs[0].default_value = (0.86, 0.93, 1.0, 1); bg.inputs[1].default_value = 0.72
    sun = bpy.data.objects["Soleil"]; sun.data.energy = 2.9; sun.rotation_euler = Vector((0.40, -0.30, -0.86)).normalized().to_track_quat('-Z', 'Y').to_euler()
    for passe in PASSES:
        if passe == "nuit":
            P.nocturne(sc); bg.inputs[0].default_value = (0.30, 0.36, 0.72, 1); bg.inputs[1].default_value = 0.16; lampes(sc, True)
        for n in ["fond"] + [q for q, _ in PIECES]:
            if SEULS and n not in SEULS:
                continue
            for g, L in GR.items():
                for o in L:
                    o.visible_camera = g == n; o.hide_render = g in OPTIONS and g != n
            borde(sc, n); P.exr(sc, f"{passe}-{n}"); print("PIÈCE", passe, n, "OK", flush=True)


main()
