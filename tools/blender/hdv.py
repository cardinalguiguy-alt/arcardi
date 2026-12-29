"""
 =============================================================================
 hdv.py — LE NOUVEL HÔTEL DE VILLE (2026-12-28) : la rotonde agrandie ici, les autres salles et le jardin sous verre dans `hdv_salles.py` (lu à la fin du modèle)
 Parti de `mairie.py` (27 décembre). Le plan : `components/ferme/mairie.js`.
 AVANT : node tools/mairie-plan.mjs <dossier> ; node tools/clocher-plan.mjs <dossier> ; python3 tools/hdv-sols.py <dossier>
 USAGE : blender -b -P tools/blender/hdv.py -- <dossier> <finesse> <échantillons> <décor[:pièce+pièce]> [jour,nuit]
   Les DÉCORS (`DECOR`, mairie.js) : hall, escalier, jardin, palier, balcon, galerie, attente. Chacun a son fond et ses pièces debout (`JEU`, en bas) → <passe>-<pièce>.png et cadres-<décor>.json.
   `oeil:<vue>+<vue>` : à hauteur d'yeux, pour juger → oeil-<vue>-<passe>.png
 Repère de Blender : X = x, Y = H − y, Z = z ; l'étage est à sa vraie hauteur (dans le plan, il est à y + 200). ⚠️ Un seul Blender à la fois.
 =============================================================================
"""
import sys, os, json, math, random, bpy, bmesh
from mathutils import Vector, Matrix
A = sys.argv[sys.argv.index("--") + 1:]; OUT, FIN, SPP = A[0], int(A[1]), int(A[2]); VUES = [A[3]]; PASSES = A[4].split(",") if len(A) > 4 else ["jour", "nuit"]
ICI = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, ICI); sys.argv = sys.argv[:sys.argv.index("--") + 1] + [OUT, "jour", str(FIN), str(SPP)]
import piscine as P
PL = json.load(open(os.path.join(OUT, "plan.json"))); VI = json.load(open(os.path.join(OUT, "ville.json"))); W, H, Z = PL["W"], PL["H"], PL["Z"]; P.W, P.PPC, P.SPP = W, FIN, SPP; TAU = 2 * math.pi; random.seed(7); sc, cam = P.scene()
MUR = Z["mur"]; CX, CY, R, RC = PL["HALL"]["x"], H - PL["HALL"]["y"], PL["HALL"]["r"], PL["HALL"]["rc"]
for m in list(bpy.data.materials): bpy.data.materials.remove(m)
M, ID, NUIT = {}, {}, []; DESSUS, MODE = False, "jeu"
src = open(os.path.join(ICI, "nef.py"), encoding="utf8").read()
def morceau(a, b): i = src.index(a); return src[i:src.index(b, i)]
exec(morceau("def lin(h):", "# 2026-12-26 — LA PEINTURE :")); exec(morceau("S = sc.collection; G = {}", "# 2026-12-25 — LES STATUES viennent"))

# ─── LES MATIÈRES : ce que la façade annonce ─────────────────────────────────
mat("marbre", "#f6efe0", .30, c2="#e6dac0", ech=1.2); mat("pierre_l", "#f3ead6", .65, c2="#e6d9bb", ech=1.5); mat("vert", "#5f8a76", .8, c2="#4f7a66", ech=2, genre="peint"); mat("vert_f", "#3c6352", .8, genre="peint"); mat("noyer", "#5d3a22", .42, c2="#43270f", ech=4, genre="bois"); mat("noyer_f", "#3e2413", .45, c2="#2c180b", ech=4, genre="bois"); mat("chene", "#8a5c34", .45, c2="#6b431f", ech=4, genre="bois")
mat("or", "#e0ab45", .34, .72, emi=("#c98a22", .08, .20), genre="metal"); mat("laiton", "#cf9f45", .26, .88, genre="metal"); mat("noir", "#1b1a1c", .6); mat("coupe", "#4a332a", 1.0, c2="#3b2620", ech=2); mat("bleu", "#27437a", .8, genre="peint"); mat("rouge", "#8f2630", .9, c2="#7a1e28", ech=8); mat("creme", "#f6efdd", .7); mat("feuille", "#4a7a3c", .7, c2="#2f5a2c", ech=6); mat("terre", "#a65f3a", .8); mat("papier", "#f4ecd8", .8)
mat("globe", "#fff1d2", .3, emi=("#ffd08a", .9, 14.0)); mat("ciel", "#dff0ff", .2, emi=("#e8f3ff", 5.5, .10)); mat("sol", "#d9ccb0", .24, im="sol.png"); mat("plan", "#8fae6a", .7, im="ville-sol.png"); mat("feutre", "#2e5a49", .95)
DEG = math.pi / 180; pol = lambda r, a: (CX + r * math.cos(a), CY + r * math.sin(a)); ici = lambda r, a, z=0.0: Matrix.Translation((*pol(r, a), z)) @ Matrix.Rotation(a - math.pi / 2, 4, 'Z')      # le repère d'un meuble au mur : −y regarde le centre
def groupe(n): DANS[0] = n; G.setdefault(n, [])
def place(avant, mt):      # tout ce qui a été bâti à l'origine depuis `avant` se pose
    for o in G[DANS[0]][avant:]: o.matrix_world = mt @ o.matrix_world
def arc(r0, r1, a0, a1, z0, z1, m, pas=3.0, bis=0.0):      # un morceau d'anneau, plein
    n = max(1, int(abs(a1 - a0) / DEG / pas)); bm = bmesh.new(); L = []
    for i in range(n + 1): a = a0 + (a1 - a0) * i / n; L.append([bm.verts.new((*pol(r, a), z)) for r, z in ((r0, z0), (r1, z0), (r1, z1), (r0, z1))])
    for p, q in zip(L, L[1:]): [bm.faces.new((p[k], q[k], q[(k + 1) % 4], p[(k + 1) % 4])) for k in range(4)]
    if abs(abs(a1 - a0) - TAU) > 1e-6: bm.faces.new(L[0][::-1]); bm.faces.new(L[-1])
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); return lie(bm, m, lisse=n > 4, bis=bis)
def profil(prof, a0, a1, m, pas=3.0):                      # une moulure tournée autour du hall : (rayon, hauteur)…
    n = max(1, int(abs(a1 - a0) / DEG / pas)); bm = bmesh.new(); L = [[bm.verts.new((*pol(r, a0 + (a1 - a0) * i / n), z)) for r, z in prof] for i in range(n + 1)]
    for p, q in zip(L, L[1:]): [bm.faces.new((p[k], q[k], q[k + 1], p[k + 1])) for k in range(len(prof) - 1)]
    return lie(bm, m, lisse=True)

# ─── LE SOL ──────────────────────────────────────────────────────────────────
groupe("sol"); r = R + .6; bm = bmesh.new(); uv = bm.loops.layers.uv.new("uv"); q0 = [(math.cos(TAU * i / 96) * (R + .1) / r, math.sin(TAU * i / 96) * (R + .1) / r) for i in range(96)]; f = bm.faces.new([bm.verts.new((CX + a * r, CY + b * r, 0)) for a, b in q0])
for l, c in zip(f.loops, q0): l[uv].uv = ((c[0] + 1) / 2, (c[1] + 1) / 2)
lie(bm, "sol"); groupe("sol_p"); boite(CX - 2.5, CX + 2.5, CY - 17.5, CY - R + .4, -.05, -.004, "marbre"); boite(CX - 5, CX + 5, CY + R - 1.2, CY + 17.6, -.05, -.004, "marbre"); [boite(min(CX + s * (R - .4), CX + s * 17.6), max(CX + s * (R - .4), CX + s * 17.6), CY - 2, CY + 2, -.05, -.004, "marbre") for s in (-1, 1)]; boite(CX - 1.5, CX + 1.5, CY - 17.5, CY - 5.2, 0, .035, "rouge"); [boite(CX + s - .06, CX + s + .06, CY - 17.5, CY - 5.2, 0, .04, "or") for s in (-1.36, 1.36)]

# ─── LES MURS ────────────────────────────────────────────────────────────────
# Par quartiers entre les portes. `nord` : ce qu'on voit d'en haut ; `sud` : la même chose, que la vue du dessus remplace par un muret (`coupes`).
def mur(a0, a1, haut):
    arc(R, R + .55, a0, a1, 0, haut, "vert"); n = max(1, round((a1 - a0) / DEG / 7.4)); lb = Z["lambris"]; arc(R - .07, R, a0, a1, .0, lb, "noyer"); arc(R - .16, R, a0, a1, 0, .34, "noyer_f"); profil([(R - .07, lb - .10), (R - .20, lb - .02), (R - .24, lb + .06), (R - .14, lb + .10), (R, lb + .12)], a0, a1, "noyer")
    for i in range(n):                                     # les panneaux : un cadre saillant, un champ en retrait
        b0, b1 = a0 + (a1 - a0) * (i + .10) / n, a0 + (a1 - a0) * (i + .90) / n
        for z0, z1 in ((.50, 1.62), (1.78, 2.36)): arc(R - .13, R - .06, b0, b1, z0, z1, "noyer", 2.4, .02); arc(R - .17, R - .12, b0 + .022, b1 - .022, z0 + .14, z1 - .14, "noyer_f", 2.4, .03)
    if haut < 3: return
    for i in range(max(1, n // 3)):                        # au-dessus, de grands panneaux de plâtre bordés de moulures
        k = max(1, n // 3); b0, b1 = a0 + (a1 - a0) * (i + .07) / k, a0 + (a1 - a0) * (i + .93) / k; q = lambda a, z, r=R - .02: (*pol(r, a), z); L = [q(b0 + (b1 - b0) * j / 10, 3.0) for j in range(11)] + [q(b1 - (b1 - b0) * j / 10, MUR - .95) for j in range(11)]; tube(L, .045, "creme", True); L = [q(b0 + .025 + (b1 - b0 - .05) * j / 10, 3.18) for j in range(11)] + [q(b1 - .025 - (b1 - b0 - .05) * j / 10, MUR - 1.13) for j in range(11)]; tube(L, .018, "or", True)
    profil([(R, MUR - .65), (R - .10, MUR - .60), (R - .10, MUR - .48), (R - .22, MUR - .38), (R - .28, MUR - .18), (R - .42, MUR - .10), (R - .42, MUR + .02), (R, MUR + .06)], a0, a1, "creme")
    for i in range(int((a1 - a0) / DEG / 2.2)): a = a0 + (i + .5) * 2.2 * DEG; mt = ici(R - .28, a, MUR - .30); n0 = len(G[DANS[0]]); boite(-.07, .07, -.07, .10, -.08, .08, "creme"); place(n0, mt)      # les denticules
DP = {q["id"]: (q["a"], math.asin((q["l"] / 2 + .46) / R)) for q in PL["PORTES"]}; e, w, n_, s_ = (DP[k][1] for k in ("conseil", "mariages", "escalier", "sortie"))
groupe("nord"); mur(e, math.pi / 2 - n_, MUR); mur(math.pi / 2 + n_, math.pi - w, MUR)
groupe("sud"); mur(math.pi + w, 1.5 * math.pi - s_, MUR); mur(1.5 * math.pi + s_, TAU - e, MUR)
groupe("muret_hall"); [(arc(R - .07, R + .55, a, b, 0, Z["coupe"], "noyer_f"), arc(R - .10, R + .58, a, b, Z["coupe"], Z["coupe"] + .06, "coupe")) for a, b in ((math.pi + w, 1.5 * math.pi - s_), (1.5 * math.pi + s_, TAU - e))]
# ─── LES PORTES : un encadrement de pierre à fronton, comme sur la façade ; deux vantaux de noyer
def porte(a, l, haut=4.5, sud=False):
    n0 = len(G[DANS[0]]); x = l / 2; boite(-x - .5, -x, -.02, .62, 0, haut, "pierre_l", .03); boite(x, x + .5, -.02, .62, 0, haut, "pierre_l", .03); [boite(s - .25, s + .25, -.42, .0, 0, .42, "pierre_l", .03) for s in (-x - .25, x + .25)]; [boite(s - .22, s + .22, -.36, .0, .42, haut, "pierre_l", .03) for s in (-x - .25, x + .25)]; [boite(s - .13, s + .13, -.42, -.35, .5, haut - .35, "pierre_l", .03) for s in (-x - .25, x + .25)]
    boite(-x - .62, x + .62, -.44, .62, haut, haut + .42, "pierre_l", .03); boite(-x - .8, x + .8, -.62, .62, haut + .42, haut + .58, "pierre_l", .04); boite(-x - .5, x + .5, .0, .62, haut + .58, MUR + .02, "vert")
    for u, d, m in ((1.0, -.58, "pierre_l"), (.80, -.60, "vert_f")): bm = bmesh.new(); k = (x + .8) * u; q = [bm.verts.new((px, py, haut + .58 + pz)) for py in (d, .3) for px, pz in ((-k, .0 if u == 1 else .10), (k, .0 if u == 1 else .10), (0, 1.02 * u))]; [bm.faces.new([q[i] for i in t]) for t in ((0, 1, 2), (5, 4, 3), (0, 3, 4, 1), (1, 4, 5, 2), (2, 5, 3, 0))]; lie(bm, m)
    boule(0, -.60, haut + .96, .19, "or", (1, .45, 1))
    for s in (-1, 1):
        x0, x1 = sorted((s * .03, s * x)); boite(x0, x1, .22, .36, 0, haut, "noyer", .015)
        for z0, z1 in ((.35, 1.35), (1.55, 3.05), (3.25, haut - .25)): boite(x0 + .22, x1 - .22, .16, .23, z0, z1, "noyer", .03); boite(x0 + .36, x1 - .36, .12, .18, z0 + .14, z1 - .14, "noyer_f", .03)
        boite(x0 + .12, x1 - .12, .20, .23, .06, .28, "laiton"); boule(s * .20, .06, 1.75, .085, "laiton"); boite(s * .20 - .05, s * .20 + .05, .16, .22, 1.5, 2.0, "laiton", .01)
    place(n0, ici(R, a))
def biais(xa, xb, y0, y1, za, zb, ha, hb, m):               # 2026-12-29 — un voussoir : le dessous suit la pente. Des boîtes droites faisaient de l'arc un escalier, et par les yeux, du hall, on ne voyait que ça
    bm = bmesh.new(); v = [bm.verts.new(p) for y in (y0, y1) for p in ((xa, y, za), (xb, y, zb), (xb, y, hb), (xa, y, ha))]; [bm.faces.new([v[i] for i in f]) for f in ((0, 1, 2, 3), (7, 6, 5, 4), (0, 4, 5, 1), (1, 5, 6, 2), (2, 6, 7, 3), (3, 7, 4, 0))]; bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:]); lie(bm, m)
def baie():                                                # la grande baie du nord : dix cases de large, un arc surbaissé, l'escalier derrière
    n0 = len(G[DANS[0]]); L = [(-5, -.1)] + [(-5 * math.cos(math.pi * k / 32), 4.6 + 2.35 * math.sin(math.pi * k / 32)) for k in range(33)] + [(5, -.1)]; plaque([(-6.0, 0), (-6.0, MUR + .02), (6.0, MUR + .02), (6.0, 0)][::-1], [], 0, 0, "vert") if 0 else None
    for (xa, za), (xb, zb) in zip(L[1:-1], L[2:-1]): biais(xa, xb, -1.0, -.45, za, zb, MUR + .02, MUR + .02, "vert"); biais(xa, xb, -1.12, -.98, za, zb, za + .42, zb + .42, "pierre_l")
    for s in (-1, 1): boite(min(s * 5, s * 5.7), max(s * 5, s * 5.7), -1.25, -.3, 0, 4.7, "pierre_l", .04); boite(min(s * 4.9, s * 5.85), max(s * 4.9, s * 5.85), -1.36, -.3, 0, .5, "pierre_l", .03); boite(min(s * 4.85, s * 5.9), max(s * 4.85, s * 5.9), -1.4, -.3, 4.42, 4.72, "pierre_l", .03); boite(min(s * 5, s * 5.6), max(s * 5, s * 5.6), -.3, 3.0, 0, MUR, "pierre_l")
    boite(-.42, .42, -1.42, -.9, 6.75, 7.62, "pierre_l", .05); boule(0, -1.44, 7.2, .2, "or", (1, .5, 1)); place(n0, ici(R, math.pi / 2))
groupe("nord"); baie(); groupe("sud"); porte(0, 4); porte(math.pi, 4)
for a_ in (0, math.pi):      # vus du dessus, les encadrements de l'est et de l'ouest sont coupés comme le muret, et le passage est libre
    for s in (-1, 1): groupe("muret_hall" if (s > 0) == (a_ == 0) else "nord_coupe"); n0 = len(G.setdefault(DANS[0], [])); (boite(s * 2.25 - .25, s * 2.25 + .25, -.18, .62, 0, Z["coupe"], "pierre_l", .03), boite(s * 2.25 - .28, s * 2.25 + .28, -.21, .65, Z["coupe"], Z["coupe"] + .06, "coupe")); place(n0, ici(R, a_))
groupe("sud"); porte(-math.pi / 2, 5)

# ─── LES COLONNES : cannelées, à chapiteau de feuilles doré, et l'entablement qu'elles portent
def colonne(c, coupe=False):
    x, y, r = c["x"], H - c["y"], c["r"]; boite(x - r * 1.55, x + r * 1.55, y - r * 1.55, y + r * 1.55, 0, .22, "marbre", .03); tour([(r * 1.45, .22), (r * 1.50, .30), (r * 1.45, .40), (r * 1.22, .46), (r * 1.20, .52), (r * 1.34, .58), (r * 1.30, .68), (r * 1.06, .74)], "marbre", x, y, 28)
    h = Z["coupe"] if coupe else Z["colonne"] - .72; N = 96; bm = bmesh.new(); A_ = []
    for k in range(9):
        t = k / 8; z = .74 + (h - .74) * t; q = r * (1 - .13 * t ** 1.8); A_.append([bm.verts.new((x + q * (1 - .085 * abs(math.sin(10 * a)) ** .7) * math.cos(a), y + q * (1 - .085 * abs(math.sin(10 * a)) ** .7) * math.sin(a), z)) for a in (TAU * i / N for i in range(N))])
    for a, b in zip(A_, A_[1:]): [bm.faces.new((a[i], a[(i + 1) % N], b[(i + 1) % N], b[i])) for i in range(N)]
    bm.faces.new(A_[-1]); lie(bm, "coupe" if False else "marbre", lisse=True)
    if coupe: cyl(x, y, h, h + .04, r * .98, "coupe", 28); return
    feuilles(x, y, h, r * .84, 12, .56, "or"); boite(x - r * 1.35, x + r * 1.35, y - r * 1.35, y + r * 1.35, Z["colonne"] - .06, Z["colonne"] + .04, "marbre", .02)
for i, c in enumerate(PL["COLONNES"]):      # le jeu n'a qu'une image de colonne et une de souche, posées partout ; les autres ne servent qu'aux ombres
    if c["sud"]: groupe("sud"); colonne(c); groupe("souche" if i == 6 else "souches_"); colonne(c, True)
    else: groupe("colonne" if i == 1 else "colonnes_"); colonne(c)
def entablement(a0, a1):
    zc, ze = Z["colonne"] + .04, Z["entable"]; arc(RC - .40, RC + .40, a0, a1, zc, zc + .34, "marbre"); arc(RC - .36, RC + .36, a0, a1, zc + .34, ze - .22, "bleu"); profil([(RC - .40, ze - .24), (RC - .46, ze - .20), (RC - .50, ze - .08), (RC - .72, ze), (RC - .72, ze + .12), (RC + .40, ze + .12)], a0, a1, "marbre")
    [boule(*pol(RC - .37, a0 + (i + .5) * 5 * DEG), zc + .47, .075, "or", (1, 1, 1), 6) for i in range(int((a1 - a0) / DEG / 5))]
def balcon(a0, a1):                                        # l'étage de la rotonde : une dalle claire, sa balustrade de pierre au-dessus de la ville en miniature
    ze = Z["etage"]; arc(RC + .38, R + .02, a0, a1, ze - .5, ze - .02, "creme"); arc(RC - .42, R + .02, a0, a1, ze - .02, ze, "marbre"); groupe("balustre_n" if a0 < 1 else "anneau_s"); arc(RC - .30, RC + .02, a0, a1, ze, ze + .16, "pierre_l"); arc(RC - .34, RC + .06, a0, a1, ze + .98, ze + 1.14, "pierre_l", 3, .02); n = int((a1 - a0) / DEG / 1.5)
    for i in range(n): x, y = pol(RC - .14, a0 + (i + .5) * (a1 - a0) / n); (boite(x - .16, x + .16, y - .16, y + .16, ze + .16, ze + .98, "pierre_l") if i % 15 == 7 else tour([(.06, ze + .16), (.10, ze + .38), (.05, ze + .68), (.08, ze + .98)], "pierre_l", x, y, 8))
def tambour(a0, a1, haut):                                 # le mur du haut : des baies cintrées entre des pilastres, qui font entrer le jour sous la coupole
    ze = Z["etage"]; n = max(1, round((a1 - a0) / DEG / 22.5)); d = (a1 - a0) / n
    for i in range(n):
        m = a0 + (i + .5) * d; w = 1.5 / R; porte_ = abs(abs(math.degrees(m) - 90) - 56.25) < 1; arc(R, R + .55, a0 + i * d, m - w, ze, haut, "vert"); arc(R, R + .55, m + w, a0 + (i + 1) * d, ze, haut, "vert")
        if haut < ze + 3: arc(R, R + .55, m - w, m + w, ze, haut, "vert"); continue
        (None if porte_ else arc(R, R + .55, m - w, m + w, ze, ze + 1.1, "vert")); arc(R + .30, R + .34, m - w, m + w, ze + (3.2 if porte_ else 1.1), ze + 4.9, "vitre_"); arc(R, R + .55, m - w, m + w, ze + 4.9, haut, "vert"); [arc(R - .1, R + .1, m + s * w - .012, m + s * w + .012, ze + 1.0, ze + 4.9, "pierre_l") for s in (-1, 1)]; arc(R - .16, R + .1, m - w - .02, m + w + .02, ze + 4.9, ze + 5.15, "pierre_l"); arc(R - .2, R + .1, m - w - .02, m + w + .02, ze + (3.05 if porte_ else .95), ze + (3.2 if porte_ else 1.1), "pierre_l"); [arc(R + .2, R + .3, m + s * w / 3 - .003, m + s * w / 3 + .003, ze + (3.2 if porte_ else 1.1), ze + 4.9, "creme") for s in (-1, 1)]; [arc(R + .2, R + .3, m - w, m + w, ze + 1.1 + k * .95, ze + 1.15 + k * .95, "creme") for k in ((3,) if porte_ else (1, 2, 3))]
        q = a0 + i * d; arc(R - .18, R + .02, q - .026, q + .026, ze, haut - .7, "marbre"); arc(R - .22, R + .02, q - .034, q + .034, haut - 1.1, haut - .7, "or")
    if haut > ze + 3: profil([(R, haut - .7), (R - .14, haut - .62), (R - .14, haut - .4), (R - .34, haut - .22), (R - .46, haut - .08), (R - .46, haut + .04), (R + .55, haut + .06)], a0, a1, "creme"); arc(R - .06, R, a0, a1, ze, ze + .5, "marbre")
    else: arc(R - .03, R + .58, a0, a1, haut, haut + .06, "coupe")
mat("vitre_", "#e4f1ff", .2, emi=("#cfe3fb", 1.15, .06))
groupe("anneau"); entablement(8 * DEG, 172 * DEG); balcon(8 * DEG, 172 * DEG); groupe("anneau_s"); entablement(172 * DEG, 368 * DEG); balcon(172 * DEG, 368 * DEG); groupe("tambour_n"); tambour(45 * DEG, 135 * DEG, Z["coupole"]); groupe("tambour_e"); tambour(0, 45 * DEG, Z["coupole"]); tambour(135 * DEG, math.pi, Z["coupole"]); groupe("tambour_s"); tambour(math.pi, TAU, Z["coupole"]); groupe("tambour_muret"); tambour(math.pi, TAU, Z["etage"] + 1.05)

# ─── LA COUPOLE : seize côtes, cinq rangs de caissons à rosette, l'oculus vitré (dans la vue en 3D seulement)
groupe("coupole"); arc(RC + .3, R + .55, 0, TAU, MUR + .02, MUR + .15, "creme");      # ⚠️ 2026-12-29 : à MUR pile, il se confondait avec le dessous du balcon (`balcon`, plus haut) et le plafond sortait NOIR au-dessus de chaque point de vue
profil([(R - .02, Z["coupole"]), (R - .16, Z["coupole"] + .08), (R - .16, Z["coupole"] + .24), (R - .02, Z["coupole"] + .32)], 0, TAU, "or"); RD = R - .02; t1 = math.acos(Z["oculus"] / RD); sph = lambda u, a, r=RD: (CX + r * math.cos(u) * math.cos(a), CY + r * math.cos(u) * math.sin(a), Z["coupole"] + r * .92 * math.sin(u))
NC, NR = 32, 6; bmf, bmc = bmesh.new(), bmesh.new()
def quad(bm, L): bm.faces.new([bm.verts.new(p) for p in L])
for j in range(NR):
    u0, u1 = t1 * (j / NR) ** .92, t1 * ((j + 1) / NR) ** .92
    for i in range(NC):
        a0, a1 = TAU * i / NC, TAU * (i + 1) / NC; C0 = lambda f, g, d: (u0 + (u1 - u0) * f, a0 + (a1 - a0) * g, RD + d); E_ = [(0, 0), (0, 1), (1, 1), (1, 0)]; pr = lambda k, d: [sph(*C0(k if f == 0 else 1 - k, k if g == 0 else 1 - k, d)) for f, g in E_]
        a, b, c, d = pr(0, 0), pr(.13, 0), pr(.13, .16), pr(.25, .16); f_ = pr(.25, .30)
        for p, q in ((a, b), (b, c), (c, d), (d, f_)): [quad(bmf if (p is not d) else bmc, (p[k], p[(k + 1) % 4], q[(k + 1) % 4], q[k])) for k in range(4)]
        quad(bmc, f_); m = Vector(sph(*C0(.5, .5, .24))); boule(*m, .16 * math.cos((u0 + u1) / 2) + .05, "or", n=6)
lie(bmf, "creme"); lie(bmc, "vert"); zo = Z["coupole"] + RD * .92 * math.sin(t1); profil([(Z["oculus"] + .08, zo - .10), (Z["oculus"] - .12, zo - .04), (Z["oculus"] - .12, zo + .8), (Z["oculus"] + .2, zo + .8)], 0, TAU, "or")
[tube([(CX, CY, zo + .55), (CX + 1.6 * math.cos(TAU * i / 12), CY + 1.6 * math.sin(TAU * i / 12), zo + .45)], .035, "vert_f") for i in range(12)]; tube([(CX + .8 * math.cos(TAU * i / 32), CY + .8 * math.sin(TAU * i / 32), zo + .5) for i in range(32)], .035, "vert_f", True); cyl(CX, CY, zo + .60, zo + .62, 1.62, "ciel", 48).visible_shadow = False      # le ciel derrière la vitre n'arrête pas le soleil

# ─── LA MAQUETTE : la vraie Valley Town au quarantième, sur sa table
groupe("maquette"); q = PL["MAQUETTE"]; X0, Y0, zt, k = CX - q["l"] / 2, CY - q["p"] / 2, q["z"], q["ech"]; L_, P_ = q["l"], q["p"]
boite(X0 - .30, X0 + L_ + .30, Y0 - .30, Y0 + P_ + .30, zt - .20, zt - .02, "noyer", .05); boite(X0 - .22, X0 + L_ + .22, Y0 - .22, Y0 + P_ + .22, zt - .46, zt - .20, "noyer_f", .02); boite(X0 - .08, X0 + L_ + .08, Y0 - .08, Y0 + P_ + .08, zt - .02, zt, "feutre")
for sx in (0, .5, 1):
    for sy in (0, 1): x, y = X0 + .1 + (L_ - .2) * sx, Y0 + .1 + (P_ - .2) * sy; tour([(.16, 0), (.19, .06), (.10, .14), (.13, .30), (.17, .42), (.11, .56), (.14, zt - .44)], "noyer", x, y, 16)
B = (X0 - .24, X0 + L_ + .24, Y0 - .24, Y0 + P_ + .24)      # la barre de laiton où l'on s'accoude
[tube([(x, y, zt - .02), (x, y, zt + .20)], .028, "laiton") for x in (B[0], CX, B[1]) for y in (B[2], B[3])]; tube([(B[0], B[2], zt + .20), (B[1], B[2], zt + .20), (B[1], B[3], zt + .20), (B[0], B[3], zt + .20)], .032, "laiton", True)
bm = bmesh.new(); uv = bm.loops.layers.uv.new("uv"); f = bm.faces.new([bm.verts.new(p) for p in ((X0, Y0, zt + .012), (X0 + L_, Y0, zt + .012), (X0 + L_, Y0 + P_, zt + .012), (X0, Y0 + P_, zt + .012))])
for l, c in zip(f.loops, ((0, 0), (1, 0), (1, 1), (0, 1))): l[uv].uv = c
lie(bm, "plan"); mv = lambda x, y: (X0 + x * k, Y0 + P_ - y * k)
exec(compile(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "hdv_ville.py"), encoding="utf8").read(), "hdv_ville.py", "exec")); _miniature(VI, mv, zt, k)      # 2026-12-28 : la vraie ville, en volume

# ─── CE QUI MEUBLE LE COULOIR ROND
def ecrire(t):      # un exemple de ce que le jeu y affichera (cours inventés pour l'image)
    for j, l in enumerate(("LES COURS", "BLE       36", "TOMATE    52", "MAIS      41", "POTIRON   88", "FRAISE    67")):
        for i, c in enumerate(l):
            if c == " " or i >= int((t["l"] - .1) / .222): continue
            cu = bpy.data.curves.new("t", 'FONT'); cu.body = c; cu.size = .27; cu.align_x = 'CENTER'; cu.extrude = .004; cu.materials.append(M["or" if j == 0 or i > 8 else "creme"]); o = ajoute(bpy.data.objects.new("t", cu)); o.matrix_world = Matrix.Translation((-t["l"] / 2 + .08 + i * .222 + .10, -.382, t["z1"] - .10 - j * .345 - .245)) @ Matrix.Rotation(math.pi / 2, 4, 'X')
groupe("comptoir"); c = PL["COMPTOIR"]; a0, a1, r0, r1, zc = c["a0"], c["a1"], c["r0"], c["r1"], c["z"]
arc(r0 + .08, r1 - .05, a0, a1, .12, zc - .10, "noyer"); arc(r0 + .02, r1, a0 - .004, a1 + .004, 0, .14, "noyer_f"); arc(r0 - .10, r1 + .06, a0 - .02, a1 + .02, zc - .10, zc, "marbre", 2, .03); n = 5
for i in range(n): b0, b1 = a0 + (a1 - a0) * (i + .10) / n, a0 + (a1 - a0) * (i + .90) / n; arc(r0 + .02, r0 + .10, b0, b1, .28, zc - .24, "noyer", 2, .02); arc(r0 - .02, r0 + .04, b0 + .014, b1 - .014, .40, zc - .36, "noyer_f", 2, .02); m = ici(r0 - .03, (b0 + b1) / 2, (zc - .1) / 2 + .06); boule(*(m @ Vector((0, 0, 0))), .07, "or", n=6)
def pose(r, a, z, f): n0 = len(G[DANS[0]]); f(); place(n0, ici(r, a, z))
def lampe_b():                                             # la lampe de comptoir : pied de laiton, abat-jour vert
    tour([(.15, 0), (.16, .03), (.05, .07), (.03, .12), (.03, .44)], "laiton", n=16); tube([(-.20, 0, .52), (.20, 0, .52)], .11, "vert_f", res=5); tube([(-.19, 0, .47), (.19, 0, .47)], .075, "globe", res=4)
pose((r0 + r1) / 2, a0 + .09, zc, lampe_b); pose((r0 + r1) / 2, a1 - .09, zc, lampe_b)
pose(r0 + .30, (a0 + a1) / 2 - .10, zc, lambda: (boite(-.34, .34, -.20, .20, 0, .07, "rouge", .02), boite(-.31, .31, -.18, .18, .07, .09, "papier")))
pose(r0 + .28, (a0 + a1) / 2 + .10, zc, lambda: (tour([(.10, 0), (.10, .02), (.085, .06), (.05, .10), (.0, .115)], "laiton", n=16), boule(0, 0, .13, .02, "laiton")))
pose(r1 - .16, (a0 + a1) / 2 + .02, zc, lambda: [boite(-.42 + i * .28, -.18 + i * .28, -.10, .12, 0, .18 + .05 * (i % 2), "chene", .01) for i in range(3)])
# Le tableau des cours : des palettes noires dans un cadre de laiton. Ici, seulement la grille ; le jeu y écrit.
groupe("nord"); TEMOIN = False; t = PL["TABLEAU"]; pose(R - .06, t["a"], 0, lambda: (boite(-t["l"] / 2 - .14, t["l"] / 2 + .14, -.30, -.02, t["z0"] - .14, t["z1"] + .14, "noyer_f", .04), boite(-t["l"] / 2 - .05, t["l"] / 2 + .05, -.33, -.28, t["z0"] - .05, t["z1"] + .05, "laiton", .02), boite(-t["l"] / 2, t["l"] / 2, -.35, -.30, t["z0"], t["z1"], "noir"), [boite(-t["l"] / 2 + .08 + i * .222, -t["l"] / 2 + .08 + i * .222 + .195, -.375, -.34, t["z0"] + .10 + j * .345, t["z0"] + .10 + j * .345 + .30, "noir", .012) for i in range(int((t["l"] - .1) / .222)) for j in range(6)], ecrire(t) if TEMOIN else None))
def pendule():                                             # la pendule de parquet que l'huissier remonte
    boite(-.46, .46, -.52, 0, 0, .75, "noyer", .03); boite(-.33, .33, -.42, 0, .75, 2.55, "noyer", .02); boite(-.21, .21, -.45, -.40, .95, 2.35, "noir"); boite(-.45, .45, -.50, 0, 2.55, 3.55, "noyer", .03); tour([(.36, 0), (.36, .04)], "or", n=32); tour([(.31, .04), (.31, .055)], "creme", n=32)
    for o in G[DANS[0]][-2:]: o.matrix_world = Matrix.Translation((0, -.50, 3.05)) @ Matrix.Rotation(math.pi / 2, 4, 'X')
    tube([(0, -.57, 3.05), (0, -.57, 3.25)], .014, "noir"); tube([(0, -.57, 3.05), (.13, -.57, 2.95)], .018, "noir"); boule(0, -.47, 1.30, .13, "laiton", (1, .3, 1)); tube([(0, -.46, 1.3), (0, -.46, 2.3)], .012, "laiton"); boite(-.55, .55, -.58, 0, 3.55, 3.68, "noyer", .03); [boule(s, -.30, 3.80, .09, "or") for s in (-.42, 0, .42)]
pose(R - .10, PL["PENDULE"]["a"], 0, pendule)
def banc(): boite(-1.0, 1.0, -.62, -.10, .52, .62, "noyer", .03); boite(-.96, .96, -.60, -.12, .62, .74, "rouge", .05); [boite(x - .07, x + .07, -.58, -.14, 0, .52, "noyer", .03) for x in (-.85, .85)]; boite(-1.0, 1.0, -.16, -.06, .62, 1.35, "noyer", .03)
[(groupe(n), pose(R - .10, a, 0, banc)) for n, a in zip(("nord", "banc0", "banc1"), PL["BANCS_HALL"])]
def palme(g=random.Random(5)):
    tour([(.30, 0), (.36, .05), (.34, .12), (.46, .62), (.52, .66), (.50, .74), (.42, .74)], "terre", n=24); cyl(0, 0, .68, .70, .43, "noyer_f", 20)
    for i in range(15):
        a = TAU * i / 15 + g.uniform(-.2, .2); l = g.uniform(.9, 1.35); h = g.uniform(.9, 1.7); bm = bmesh.new(); av = None
        for j in range(8): t_ = j / 7; w_ = .16 * math.sin(math.pi * min(1, .12 + t_ * .92)) + .008; c_ = Vector((math.cos(a) * l * t_, math.sin(a) * l * t_, .72 + h * (1.5 * t_ - t_ * t_ * 1.05))); d_ = Vector((-math.sin(a), math.cos(a), 0)) * w_; q_ = [bm.verts.new(c_ - d_), bm.verts.new(c_ - Vector((0, 0, .03))), bm.verts.new(c_ + d_)]; (bm.faces.new((av[0], av[1], q_[1], q_[0])), bm.faces.new((av[1], av[2], q_[2], q_[1]))) if av else None; av = q_
        lie(bm, "feuille", lisse=True)
[(groupe("plante" if i == 5 else "plantes_"), G.setdefault(DANS[0], []), pose(R - .75, a, 0, palme)) for i, a in enumerate(PL["PLANTES_HALL"])]
def banniere():                                            # celles de la façade : bleu nuit, bord d'or, la lyre
    tube([(-.55, -.18, 0), (.55, -.18, 0)], .035, "laiton"); [boule(s, -.18, 0, .06, "laiton") for s in (-.58, .58)]; bm = bmesh.new(); v = [bm.verts.new((x, -.16 - .03 * math.sin(6 * x), z)) for x, z in ((-.45, -.02), (.45, -.02), (.45, -1.75), (0, -2.15), (-.45, -1.75))]; bm.faces.new(v); lie(bm, "bleu"); tube([(-.45, -.17, -.02), (-.45, -.17, -1.75), (0, -.17, -2.15), (.45, -.17, -1.75), (.45, -.17, -.02)], .022, "or")
    for s in (-1, 1): tube([(s * .06, -.19, -1.18), (s * .24, -.19, -1.08), (s * .25, -.19, -.86), (s * .15, -.19, -.70), (s * .20, -.19, -.52)], .022, "or")
    tube([(-.20, -.19, -.68), (.20, -.19, -.68)], .018, "or"); [tube([(x, -.19, -.68), (x * .7, -.19, -1.14)], .006, "or") for x in (-.08, 0, .08)]; tube([(-.13, -.19, -1.24), (.13, -.19, -1.24)], .026, "or")
groupe("nord"); [pose(R - .02, a * DEG, 6.3, banniere) for a in (24, 156)]
LUS = [(*pol((R + RC + .4) / 2, (45 * i) * DEG), 5.7) for i in range(1, 8, 2)] + [(*pol((R + RC + .4) / 2, a * DEG), 5.7) for a in (0, 180)]
for x, y, z in LUS:
    groupe("lustres_n" if y > CY + 1 else "lustres")       # entre les colonnes, un lustre à cinq globes
    tube([(x, y, z + .3), (x, y, MUR)], .02, "laiton"); boule(x, y, z + .12, .13, "laiton"); boule(x, y, z - .18, .08, "laiton")
    for i in range(5): a = TAU * i / 5; tube([(x + math.cos(a) * r_, y + math.sin(a) * r_, z + dz) for r_, dz in ((.08, .05), (.25, -.10), (.42, -.06), (.46, .06))], .02, "laiton"); boule(x + .46 * math.cos(a), y + .46 * math.sin(a), z + .20, .125, "globe")

exec(compile(open(os.path.join(ICI, "hdv_salles.py"), encoding="utf8").read(), "hdv_salles.py", "exec"))
if VUES[0].startswith("oeil"): exec(compile(open(os.path.join(ICI, "hdv_plafonds.py"), encoding="utf8").read(), "hdv_plafonds.py", "exec"))      # les murs entiers et les plafonds : pour l'œil seulement


# ─── LA LUMIÈRE ET LES DÉCORS ────────────────────────────────────────────────
# Un décor = ce qui existe dans l'image (le reste n'y est pas du tout : ni vu, ni ombre), et ses pièces : une image par pièce, où les autres ne donnent que leur ombre. Ce que la vue d'en haut couperait (`sud`, `coupole`…, `_o`) n'est que pour l'œil.
LJ = []; bg = next(n for n in sc.world.node_tree.nodes if n.type == 'BACKGROUND'); [setattr(o, "hide_render", True) for o in bpy.data.objects if o.type == 'LIGHT']
def lum(genre, x, y, z, e, c, **k): d = bpy.data.lights.new("l", genre); d.energy = e; d.color = c; [setattr(d, a, b) for a, b in k.items()]; o = bpy.data.objects.new("l", d); o.location = (x, y, z); S.objects.link(o); o.visible_camera = False; LJ.append(o); return o
R_ = ("sol", "sol_p", "nord", "nord_coupe", "lustres_n", "muret_hall", "comptoir", "banc0", "banc1", "maquette", "colonne", "colonnes_", "souche", "souches_", "plante", "apercu")
JAR = tuple(g for g in G if g.startswith(("massif", "gueridon", "echecs", "transat", "banc_j", "bac", "colonne_j", "souche_j", "jardiniere"))) + ("fond_jardin", "arcade_n", "arcade_n2", "comptoir_cafe", "vis", "guirlandes", "verriere_", "muret_jardin")
ESC = ("fond_escalier", "rampe", "muret_escalier")
DEC = {
    "hall": (R_ + ("anneau", "balustre_n", "tambour_n", "tambour_e", "fond_vestibule", "muret_vestibule", "plantes_") + tuple(g for g in G if g.startswith(("fond_mar", "fond_con", "muret_mar", "muret_con", "table_con", "table_mai", "fauteuil", "chaise", "rang_", "banc_pub")) and g != "fauteuils_s"),
             dict(tambour=("tambour_n", "tambour_e"), fond_hall=("sol", "sol_p", "nord", "nord_coupe", "lustres_n", "apercu"), **{n: (n,) for n in ("fond_vestibule", "fond_mariages", "fond_conseil", "anneau", "colonne", "souche", "maquette", "comptoir", "banc0", "banc1", "plante", "muret_hall", "muret_vestibule", "muret_mariages", "muret_conseil", "table_conseil", "table_maire", "fauteuil", "chaise", "rang_b0", "rang_b1", "rang_b2", "rang_s0", "rang_s1", "rang_s2", "balustre_n", "banc_public")})),
    "escalier": (ESC + ("plantes_e_",) + tuple(g for g in G if g.startswith(("fond_plans", "fond_arch", "muret_plans", "muret_arch", "table_plans", "table_lec", "tiroir", "pupitre", "globe", "rayon"))),
                 {n: (n,) for n in ("fond_escalier", "fond_plans", "fond_archives", "rampe", "muret_escalier", "muret_plans", "muret_archives", "table_plans", "table_lecture", "tiroir", "pupitre_plans", "globe", "rayon")}),
    "jardin": (JAR, {n: (n,) for n in ("fond_jardin", "arcade_n", "arcade_n2", "massif0", "massif1", "massif2", "jardiniere_s", "jardiniere_c", "colonne_j", "souche_j", "gueridon", "echecs", "transat", "banc_jo", "banc_je", "bac", "comptoir_cafe", "vis", "guirlandes", "muret_jardin")}),
    "galerie": (tuple(g for g in JAR if g not in ("guirlandes", "muret_jardin", "souche_j", "souche_js_")) + ("galerie", "galerie_mur", "bord_g"), dict(arcade_haute=("arcade_n2",))),
    "palier": (ESC + ("paliers", "muret_palier", "couloirs"), dict(rampe_haute=("rampe",), muret_palier=("muret_palier",))),
    "balcon": (tuple(g for g in R_ if g not in ("muret_hall", "sol_p", "comptoir_")) + ("anneau", "balustre_n", "anneau_s", "tambour_n", "tambour_e", "tambour_muret", "couloirs", "bord_b"), dict(tambour_cotes=("tambour_e",), balustre_haute=("balustre_n",), muret_balcon=("tambour_muret",))),
    "attente": (ATT, {n: (n,) for n in ("sofa_n", "sofa_s", "sofa_dos", "fauteuil_s", "table_ronde", "poele", "aquarium", "navire", "lampadaire", "bureau_huissier", "muret_attente")}),
}
if G.get("pupitre"): pass
G["pupitre_plans"], G["pupitre"] = G.pop("pupitre"), []; DEC["escalier"] = (tuple(g for g in DEC["escalier"][0] if g != "pupitre") + ("pupitre_plans",), DEC["escalier"][1])
def extrait(nom, de, k, a=0): G[nom] = G[de][a * k:(a + 1) * k]; G[de] = G[de][:a * k] + G[de][(a + 1) * k:]      # le premier exemplaire d'une suite devient sa propre pièce
extrait("fauteuil_s", "fauteuils_s", len(G["fauteuils_s"]) // 2)
DEC["attente"] = (ATT + ("fauteuil_s",), DEC["attente"][1])
for d, f in (("galerie", "fond_galerie"), ("palier", "fond_palier"), ("balcon", "fond_balcon"), ("attente", "fond_attente")): pris = {g for v in DEC[d][1].values() for g in v}; DEC[d][1][f] = tuple(g for g in DEC[d][0] if g not in pris)
def lumiere(decor, passe, oeil=False):
    nuit = passe == "nuit"; [bpy.data.objects.remove(o, do_unlink=True) for o in LJ]; LJ.clear(); [setattr(b.inputs['Emission Strength'], "default_value", v if nuit else j) for b, j, v in NUIT]; ch = (1.0, .70, .40); jar = decor in ("jardin", "galerie")
    bg.inputs[0].default_value = (.16, .24, .60, 1) if nuit else (.80, .89, 1.0, 1); bg.inputs[1].default_value = .12 if nuit else (.72 if jar else .5)
    if decor in ("hall", "balcon"): [lum('POINT', x, y, z - .15, 150 if nuit else 80, ch if nuit else (1.0, .86, .66), shadow_soft_size=.35) for x, y, z in LUS]
    [lum('POINT', x, H - y, z, e * ((4.2 if jar else 3.3) if nuit else .8), ch if nuit else (1.0, .86, .66), shadow_soft_size=.18) for x, y, z, e, g in LAMPES if g in DEC[decor][0] or oeil and g == "oeil_" + oeil or oeil == "hall" and g == "oeil_vestibule"]      # 2026-12-29 : le vestibule se voit avec la rotonde, mais ses appliques restaient éteintes
    if jar:                                                # le vrai soleil, à travers la charpente de fer ; la nuit, la lune
        o = lum('SUN', 0, 0, 40, .22 if nuit else 2.7, (.55, .68, 1.0) if nuit else (1.0, .93, .80), angle=math.radians(1.2)); o.rotation_euler = Vector((.42, .30, -1)).to_track_quat('-Z', 'Y').to_euler()
    elif not nuit: o = lum('AREA', *{"hall": (CX, H - 110), "balcon": (CX, H - 110), "escalier": (CX, H - 84), "palier": (CX, H - 84), "attente": (11, H - 84)}[decor], 28, {"attente": 5200, "hall": 9800}.get(decor, 11000), (1.0, .95, .86), shape='RECTANGLE', size=26 if decor == "attente" else 78, size_y=16); o.rotation_euler = (math.radians(30), 0, 0)
f_ = sc.render.image_settings
if hasattr(f_, "media_type"): f_.media_type = 'IMAGE'
f_.file_format = 'PNG'; f_.color_mode = 'RGBA'; sc.render.film_transparent = True; sc.cycles.max_bounces = 8
print("OBJETS", sum(len(v) for v in G.values()), "GROUPES", len(G), flush=True)
def cadre_de(gs): bpy.context.view_layer.update(); p = [o.matrix_world @ Vector(c) for g in gs for o in G[g] for c in o.bound_box]; u, v = [q.x for q in p], [q.y + q.z for q in p]; return [math.floor((min(u) - .15) * 4) / 4, math.ceil((max(u) + .15) * 4) / 4, math.floor((min(v) - .15) * 4) / 4, math.ceil((max(v) + .15) * 4) / 4]
mode, _, reste = VUES[0].partition(":")
if mode != "oeil":                                         # `<décor>` : ses pièces ; `<décor>:tout` : tout le décor en une image, pour juger
    decor = mode; dans, pieces = DEC[decor]; dans = set(dans); sc.camera = cam; sc.render.pixel_aspect_x = math.sqrt(2.0)
    for g, L in G.items(): [setattr(o, "hide_render", g not in dans) for o in L]
    if reste != "tout": json.dump({"H": H, "PPC": FIN, "cadres": {n: cadre_de(g) for n, g in pieces.items()}}, open(os.path.join(OUT, f"cadres-{decor}.json"), "w"))
    for p in PASSES:
        lumiere(decor, p)
        for n in (["tout"] if reste == "tout" else reste.split("+") if reste else list(pieces)):
            vus = {g for g in dans if not g.endswith("_")} | {g for g in dans if g.endswith("s_")} if n == "tout" else set(pieces[n])
            for g in dans: [setattr(o, "visible_camera", g in vus) for o in G[g]]
            P.cadre(sc, cam, cadre_de([g for g in vus if G[g]])); sc.render.filepath = os.path.join(OUT, f"{'tout-' + decor + '-' + p if n == 'tout' else p + '-' + n}.png"); bpy.ops.render.render(write_still=True); print("PIÈCE", decor, p, n, "OK", flush=True)
    sys.exit(0)
exec(compile(open(os.path.join(ICI, "hdv_yeux.py"), encoding="utf8").read(), "hdv_yeux.py", "exec"))
