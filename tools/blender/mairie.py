"""
 =============================================================================
 mairie.py — L'HÔTEL DE VILLE, DEDANS (2026-12-27) : la rotonde ici, les autres pièces dans `mairie_salles.py` (lu à la fin du modèle)
 Le plan vient de `node tools/mairie-plan.mjs <dossier>`, la ville de la maquette de `node tools/clocher-plan.mjs <dossier>`, le sol de `python3 tools/mairie-sol.py <dossier>`.
 Modèle : la rotonde de l'hôtel de ville de Dublin (colonnes en cercle, couloir rond, coupole à caissons, oculus), aux couleurs de NOTRE façade (vert de la coupole, noyer de la porte, bannières bleues à lyre).
 Les matières et les briques (`mat`, `boite`, `tour`, `feuilles`…) sont celles de la cathédrale, lues dans `nef.py` entre deux repères : une seule écriture pour les deux lieux.
 USAGE : blender -b -P tools/blender/mairie.py -- <dossier> <finesse> <échantillons> [dessus,entree,coupole,comptoir | jeu[:pièce+pièce] | ensemble] [jour,nuit]
   `jeu` : les images du jeu, une par pièce (`JEU`, en bas) → <passe>-<pièce>.png et cadres-rendu.json, puis `python3 tools/build-mairie.py <dossier>`. `ensemble` : tout le bâtiment d'un coup, pour juger.
 Avant : python3 tools/mairie-parquets.py <dossier> (les autres sols).
 Repère de Blender : X = x, Y = H − y, Z = z. ⚠️ Un seul Blender à la fois : deux ensemble dépassent la mémoire de la carte graphique (vu le 27 : « Insufficient Memory »).
 =============================================================================
"""
import sys, os, json, math, random, bpy, bmesh
from mathutils import Vector, Matrix
A = sys.argv[sys.argv.index("--") + 1:]; OUT, FIN, SPP = A[0], int(A[1]), int(A[2]); VUES = A[3].split(",") if len(A) > 3 else ["dessus", "entree", "coupole"]; PASSES = A[4].split(",") if len(A) > 4 else ["jour", "nuit"]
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
lie(bm, "sol"); boite(CX - 1.8, CX + 1.8, CY - R - 1.2, CY - R + .2, -.05, -.004, "marbre"); [boite(CX + s * R - (.9 if s > 0 else .2), CX + s * R + (.2 if s > 0 else .9) + .0, CY - 1.6, CY + 1.6, -.05, -.004, "marbre") for s in (-1, 1)]; boite(CX - 1.0, CX + 1.0, CY - R - 1.2, CY - 6.35, 0, .035, "rouge"); [boite(CX + s * 1.0 - .05, CX + s * 1.0 + .05, CY - R - 1.2, CY - 6.35, 0, .04, "or") for s in (-.88, .88)]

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
DP = {q["id"]: (q["a"], math.asin((q["l"] / 2 + .46) / R)) for q in PL["PORTES"]}; e, w, n_, s_ = (DP[k][1] for k in ("plans", "mariages", "maire", "sortie"))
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
groupe("nord"); porte(math.pi / 2, 3.2); groupe("sud"); porte(0, 3.2); porte(math.pi, 3.2)
for a_ in (0, math.pi):      # vus du dessus, les encadrements de l'est et de l'ouest sont coupés comme le muret, et le passage est libre
    for s in (-1, 1): groupe("muret_hall" if (s > 0) == (a_ == 0) else "nord_coupe"); n0 = len(G.setdefault(DANS[0], [])); (boite(s * 1.85 - .25, s * 1.85 + .25, -.18, .62, 0, Z["coupe"], "pierre_l", .03), boite(s * 1.85 - .28, s * 1.85 + .28, -.21, .65, Z["coupe"], Z["coupe"] + .06, "coupe")); place(n0, ici(R, a_))
groupe("sud"); porte(-math.pi / 2, 3.6)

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
groupe("anneau"); entablement(8 * DEG, 172 * DEG); groupe("sud"); entablement(172 * DEG, 368 * DEG)

# ─── LA COUPOLE : seize côtes, cinq rangs de caissons à rosette, l'oculus vitré (dans la vue en 3D seulement)
groupe("coupole"); arc(RC + .3, R + .55, 0, TAU, MUR, MUR + .15, "creme"); arc(RC - .40, RC + .2, 0, TAU, Z["entable"] + .12, Z["coupole"], "vert"); profil([(RC - .40, 8.2), (RC - .52, 8.28), (RC - .52, 8.42), (RC - .40, 8.5)], 0, TAU, "or"); RD = RC - .40; t1 = math.acos(Z["oculus"] / RD); sph = lambda u, a, r=RD: (CX + r * math.cos(u) * math.cos(a), CY + r * math.cos(u) * math.sin(a), Z["coupole"] + r * .92 * math.sin(u))
NC, NR = 24, 5; bmf, bmc = bmesh.new(), bmesh.new()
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
hexa = lambda c: c if isinstance(c, str) and c.startswith("#") else ("#%02x%02x%02x" % tuple(int(v) for v in c[:3]) if isinstance(c, (list, tuple)) else "#c9b48a")
for b in VI["bat"]:                                        # chaque bâtiment à sa place, à ses couleurs : un corps, un toit à deux pentes
    x0, y1 = mv(b["x"], b["y"]); x1, y0 = mv(b["x"] + b["w"], b["y"] + b["h"]); h = max(.09, min(.30, .045 * b["h"] * (1.25 if b["w"] > 10 else 1))); cs = []
    for t, c in (("w_", hexa(b.get("wall"))), ("r_", hexa(b.get("roof")))):
        n = t + c; cs.append(n); n in M or mat(n, c, .75)
    boite(x0, x1, y0, y1, zt + .01, zt + h, cs[0]); bm = bmesh.new(); ym = (y0 + y1) / 2; v = [bm.verts.new(p) for p in ((x0 - .01, y0 - .015, zt + h), (x1 + .01, y0 - .015, zt + h), (x1 + .01, y1 + .015, zt + h), (x0 - .01, y1 + .015, zt + h), (x0 + .01, ym, zt + h * 1.75), (x1 - .01, ym, zt + h * 1.75))]; [bm.faces.new([v[i] for i in t]) for t in ((0, 1, 5, 4), (2, 3, 4, 5), (0, 4, 3), (1, 2, 5), (3, 2, 1, 0))]; lie(bm, cs[1])
x, y, ew, eh = (VI["eglise"][c] for c in "xywh"); ex, ey = mv(x + ew / 2, y + eh / 2)
for s in (-1, 1): boite(ex + s * .11 - .045, ex + s * .11 + .045, ey - .09, ey, zt, zt + .46, "marbre"); tour([(.066, zt + .46), (.001, zt + .74)], "vert_f", ex + s * .11, ey - .045, 4)
bm = bmesh.new()
for x, y, t in VI["arbres"]: a, b = mv(x, y); s = random.uniform(.035, .055); bmesh.ops.create_icosphere(bm, subdivisions=1, radius=s, matrix=Matrix.Translation((a, b, zt + s * 1.3)) @ Matrix.Diagonal((1, 1, 1.35, 1)))
lie(bm, "feuille", lisse=True)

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
groupe("nord"); TEMOIN = VUES[0].split(":")[0] not in ("jeu", "ensemble", "pano", "maille", "gens"); t = PL["TABLEAU"]; pose(R - .06, t["a"], 0, lambda: (boite(-t["l"] / 2 - .14, t["l"] / 2 + .14, -.30, -.02, t["z0"] - .14, t["z1"] + .14, "noyer_f", .04), boite(-t["l"] / 2 - .05, t["l"] / 2 + .05, -.33, -.28, t["z0"] - .05, t["z1"] + .05, "laiton", .02), boite(-t["l"] / 2, t["l"] / 2, -.35, -.30, t["z0"], t["z1"], "noir"), [boite(-t["l"] / 2 + .08 + i * .222, -t["l"] / 2 + .08 + i * .222 + .195, -.375, -.34, t["z0"] + .10 + j * .345, t["z0"] + .10 + j * .345 + .30, "noir", .012) for i in range(int((t["l"] - .1) / .222)) for j in range(6)], ecrire(t) if TEMOIN else None))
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
groupe("nord"); [pose(R - .02, a * DEG, 6.3, banniere) for a in (27, 153)]
LUS = [(*pol((R + RC + .4) / 2, (45 * i) * DEG), 5.7) for i in range(1, 8, 2)] + [(*pol((R + RC + .4) / 2, a * DEG), 5.7) for a in (0, 180)]
for x, y, z in LUS:
    groupe("lustres_n" if y > CY + 1 else "lustres")       # entre les colonnes, un lustre à cinq globes
    tube([(x, y, z + .3), (x, y, MUR)], .02, "laiton"); boule(x, y, z + .12, .13, "laiton"); boule(x, y, z - .18, .08, "laiton")
    for i in range(5): a = TAU * i / 5; tube([(x + math.cos(a) * r_, y + math.sin(a) * r_, z + dz) for r_, dz in ((.08, .05), (.25, -.10), (.42, -.06), (.46, .06))], .02, "laiton"); boule(x + .46 * math.cos(a), y + .46 * math.sin(a), z + .20, .125, "globe")

exec(compile(open(os.path.join(ICI, "mairie_salles.py"), encoding="utf8").read(), "mairie_salles.py", "exec"))

# ─── LA LUMIÈRE ──────────────────────────────────────────────────────────────
LJ, LN = [], []; bg = next(n for n in sc.world.node_tree.nodes if n.type == 'BACKGROUND'); sun = next(o for o in bpy.data.objects if o.type == 'LIGHT')
def lum(genre, x, y, z, e, c, **k): d = bpy.data.lights.new("l", genre); d.energy = e; d.color = c; [setattr(d, a, b) for a, b in k.items()]; o = bpy.data.objects.new("l", d); o.location = (x, y, z); S.objects.link(o); o.visible_camera = False; return o
def allume(vue, passe):
    nuit = passe == "nuit"; [bpy.data.objects.remove(o, do_unlink=True) for o in LJ]; LJ.clear(); [setattr(b.inputs['Emission Strength'], "default_value", v if nuit else j) for b, j, v in NUIT]; de = vue == "dessus"; ch = (1.0, .70, .40)
    bg.inputs[0].default_value = (.20, .27, .62, 1) if nuit else (.86, .90, 1.0, 1); bg.inputs[1].default_value = (.10 if nuit else .50) if de else 0.0; sun.hide_render = True
    [LJ.append(lum('POINT', x, y, z - .15, (130 if nuit else 70), ch if nuit else (1.0, .86, .66), shadow_soft_size=.35)) for x, y, z in LUS]
    [LJ.append(lum('POINT', x, H - y, z, e * (2.6 if nuit else .9), ch if nuit else (1.0, .86, .66), shadow_soft_size=.18)) for x, y, z, e in LAMPES]
    if de:
        if not nuit: a = lum('AREA', CX, CY - 12, 26, 7600, (1.0, .95, .86), shape='RECTANGLE', size=46, size_y=16); a.rotation_euler = (math.radians(30), 0, 0); LJ.append(a)
        if not TEMOIN: return      # le disque de soleil tourne avec l'heure : c'est le jeu qui le pose (`disque`, mairie.js)
        LJ.append(lum('SPOT', CX + (0 if nuit else -3.2), CY + (0 if nuit else -1.5), 17, 1100 if nuit else 8500, (.55, .66, 1.0) if nuit else (1.0, .93, .80), spot_size=math.radians(15), spot_blend=.18, shadow_soft_size=.25)); LJ[-1].rotation_euler = Vector((0 if nuit else 3.6, 0 if nuit else 2.2, -17)).to_track_quat('-Z', 'Y').to_euler()
    else:
        zo_ = Z["coupole"] + RD * .92 * math.sin(t1); LJ.append(lum('AREA', CX, CY, zo_ + .4, 200 if nuit else 700, (.45, .56, 1.0) if nuit else (.90, .95, 1.0), shape='DISK', size=3.0))
        if not nuit: LJ.append(lum('SPOT', CX - 4.5, CY - 1.5, zo_ + 10, 15000, (1.0, .92, .76), spot_size=math.radians(24), spot_blend=.10, shadow_soft_size=.12)); LJ[-1].rotation_euler = Vector((4.5 * 1.5, 1.5 * 1.5, -(10 + .4) * 1.02)).to_track_quat('-Z', 'Y').to_euler()
        LJ.append(lum('AREA', CX, CY, 7.3, 70 if nuit else 170, ch if nuit else (1.0, .95, .86), shape='DISK', size=9)); LJ[-1].rotation_euler = (math.pi, 0, 0)      # ce que le sol renvoie vers la coupole
        [LJ.append(lum('AREA', *pol(7.7, a_ * DEG), MUR - .1, 26 if nuit else 150, ch if nuit else (1.0, .95, .86), shape='DISK', size=2.2)) for a_ in range(0, 360, 45)]      # le couloir rond a son propre jour : le vrai a des fenêtres
VUE = {"entree": ((CX, CY - 8.6, 1.95), 90, 14, 88), "coupole": ((CX - 1.0, CY - 5.0, 1.95), 80, 50, 96), "comptoir": ((CX - .4, CY + 2.9, 1.95), 52, 7, 80)}
f_ = sc.render.image_settings
if hasattr(f_, "media_type"): f_.media_type = 'IMAGE'
f_.file_format = 'PNG'; sc.render.film_transparent = False; sc.cycles.max_bounces = 8; voir = lambda n, v: [setattr(o, "hide_render", not v) for o in G.get(n, [])]
print("OBJETS", sum(len(v) for v in G.values()), flush=True)
# ─── LES IMAGES DU JEU ───────────────────────────────────────────────────────
# Une image par pièce : ses groupes sont vus, tous les autres ne donnent que leur ombre. ⚠️ Le mur du nord du hall est haut de près de huit cases : pour l'antichambre, qui est derrière, on retire le hall tout entier, sinon elle est dans le noir.
FONDS = {"fond_hall": ("sol", "nord", "nord_coupe", "lustres_n"), "fond_vestibule": ("fond_vestibule",), "fond_mariages": ("fond_mariages",), "fond_plans": ("fond_plans",), "fond_antichambre": ("fond_antichambre",)}
JEU = {**FONDS, **{n: (n,) for n in ("anneau", "colonne", "souche", "maquette", "comptoir", "banc0", "banc1", "plante", "muret_hall", "muret_vestibule", "table_conseil", "fauteuil", "chaise", "muret_mariages", "table_plans", "tiroir", "pupitre", "globe", "muret_plans", "bureau_huissier", "muret_antichambre")}}
HALL_ = ("sol", "nord", "nord_coupe", "lustres_n", "anneau", "colonne", "colonnes_", "souche", "souches_", "maquette", "comptoir", "banc0", "banc1", "muret_hall")
def cadre_de(gs): bpy.context.view_layer.update(); p = [o.matrix_world @ Vector(c) for g in gs for o in G[g] for c in o.bound_box]; u, v = [q.x for q in p], [q.y + q.z for q in p]; return [math.floor((min(u) - .15) * 4) / 4, math.ceil((max(u) + .15) * 4) / 4, math.floor((min(v) - .15) * 4) / 4, math.ceil((max(v) + .15) * 4) / 4]
if VUES[0].split(":")[0] in ("jeu", "ensemble"):
    tout = VUES[0] == "ensemble"; SEULS = VUES[0].split(":")[1].split("+") if ":" in VUES[0] else list(JEU); sc.camera = cam; sc.render.pixel_aspect_x = math.sqrt(2.0); sc.render.film_transparent = True; f_.color_mode = 'RGBA'; [voir(g, False) for g in ("sud", "coupole", "lustres")]
    if not tout: json.dump({"H": H, "PPC": FIN, "cadres": {n: cadre_de(g) for n, g in JEU.items()}}, open(os.path.join(OUT, "cadres-rendu.json"), "w"))
    for p in PASSES:
        allume("dessus", p)
        for n in (["hall", "antichambre"] if tout else SEULS):
            ante = "antichambre" in n or n == "bureau_huissier"; [voir(g, not ante) for g in HALL_]
            for g in G:
                if g in ("sud", "coupole", "lustres"): continue
                vu = ((("antichambre" in g or g in ("bureau_huissier", "plantes_")) == ante or g == "plantes_") if tout else g in JEU[n]); [setattr(o, "visible_camera", vu) for o in G[g]]
            P.cadre(sc, cam, ((14, 30, H - 18, H - .5) if ante else (-.5, 44.5, -.5, H - 8)) if tout else cadre_de(JEU[n])); sc.render.filepath = os.path.join(OUT, f"{'ensemble-' if tout else ''}{p}-{n}.png"); bpy.ops.render.render(write_still=True); print("PIÈCE", p, n, "OK", flush=True)
    sys.exit(0)
[voir(g, True) for g in G]; ANTE_ = [g for g in G if g not in HALL_ and g not in ("sud", "coupole", "lustres", "plante", "fond_vestibule", "plantes_")]
if VUES[0].split(":")[0] in ("pano", "maille", "gens"): exec(compile(open(os.path.join(ICI, "mairie_yeux.py"), encoding="utf8").read(), "mairie_yeux.py", "exec"))      # le hall par les yeux
for v in VUES:
    de = v == "dessus"; [voir(g, x) for g, x in (("sud", not de), ("coupole", not de), *((g, de) for g in ("muret_hall", "nord_coupe", "souche", "souches_")), ("lustres", True), *((g, de) for g in ANTE_))]
    if de: sc.camera = cam; sc.render.pixel_aspect_x = math.sqrt(2.0); P.cadre(sc, cam, (CX - 11, CX + 11, CY - 10.4, CY + 17.4)); sc.render.film_transparent = True
    else:
        (o_, la, ta, ch_) = VUE[v]; cd = bpy.data.cameras.new(v); co = bpy.data.objects.new(v, cd); S.objects.link(co); co.location = o_; cd.angle = math.radians(ch_); la, ta = la * DEG, ta * DEG; co.rotation_euler = Vector((math.cos(la) * math.cos(ta), math.sin(la) * math.cos(ta), math.sin(ta))).to_track_quat('-Z', 'Y').to_euler(); sc.render.film_transparent = False; sc.camera = co; sc.render.pixel_aspect_x = 1.0; sc.render.resolution_x, sc.render.resolution_y = FIN * 30, FIN * 19
    for p in PASSES: allume(v, p); sc.render.filepath = os.path.join(OUT, f"temoin-{v}-{p}.png"); bpy.ops.render.render(write_still=True); print("TEMOIN", v, p, "OK", flush=True)
