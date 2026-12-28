# hdv_salles.py — LES SALLES DU NOUVEL HÔTEL DE VILLE (2026-12-28), lues par `hdv.py` (mêmes matières, mêmes briques). Pas un module : `exec`. Le plan : components/ferme/mairie.js.
# Vu du dessus, chaque salle a son mur du NORD entier, qu'on voit ; les autres sont coupés à la hauteur du genou. Un groupe = une image du jeu (`JEU`, en bas) ; un nom qui finit par `_` ne donne que son ombre.
# LE JARDIN : colonnes de marbre blond et arcs de pierre blanche (la Bourse de Bordeaux, Nesmond, le Petit Palais), un canal et son bassin rond, des palmiers et des orangers, le café.
SA = PL["SALLES"]; Yb = lambda y: H - y; HS = Z["salle"]; g_ = random.Random(3)
mat("parq_m", "#c89458", .30, im="sol-mariages.png"); mat("parq_p", "#a87448", .42, im="sol-plans.png"); mat("dam_a", "#d9ccb0", .24, im="sol-attente.png"); mat("dam_v", "#d9ccb0", .28, im="sol-vestibule.png"); mat("tapis", "#8f2630", .95, im="tapis.png")
mat("mur_m", "#e9dcc0", .85, c2="#dccba8", ech=2, genre="peint"); mat("mur_p", "#8c9a86", .85, c2="#7b8a77", ech=2, genre="peint"); mat("mur_a", "#7a2a30", .85, c2="#6a2027", ech=2, genre="peint"); mat("vitre", "#dfeeff", .2, emi=("#e6f1ff", 2.6, .05)); mat("rideau", "#8f2630", .9, c2="#6e1a23", ech=5); mat("cuir", "#5a1c20", .42, c2="#44120f", ech=5); mat("cuir_v", "#24503f", .45, c2="#1a3d30", ech=5); mat("bleu_p", "#33508c", .8); mat("verre", "#cfe6ee", .1); mat("paille", "#b98f55", .95, c2="#9a733f", ech=9); mat("ardoise", "#3a4550", .6)
def plan_uv(x0, x1, y0, y1, z, m):                         # un sol à image : (x, y) du plan, le nord en haut de l'image
    bm = bmesh.new(); uv = bm.loops.layers.uv.new("uv"); f = bm.faces.new([bm.verts.new(p) for p in ((x0, Yb(y1), z), (x1, Yb(y1), z), (x1, Yb(y0), z), (x0, Yb(y0), z))])
    for l, c in zip(f.loops, ((0, 0), (1, 0), (1, 1), (0, 1))): l[uv].uv = c
    return lie(bm, m)
B = lambda x0, x1, y0, y1, z0, z1, m, bis=0.0: boite(x0, x1, Yb(y1), Yb(y0), z0, z1, m, bis)      # une boîte en coordonnées du PLAN (y vers le sud)
def mur_nord(x0, x1, y, m, bois, bois_f, trous=(), lb=2.0, haut=HS):      # le mur du fond : lambris à panneaux, champ peint, cadres de moulure, corniche ; `trous` : les intervalles qu'une fenêtre ou une porte occupe
    B(x0 - .5, x1 + .5, y - .5, y, 0, haut, m); B(x0 - .55, x1 + .55, y - .55, y + .02, haut, haut + .06, "coupe"); L = [x0] + [v for t in sorted(trous) for v in t] + [x1]
    for a, b in zip(L[::2], L[1::2]):
        if b - a < .12: continue
        B(a, b, y, y + .07, 0, lb, bois); B(a, b, y, y + .16, 0, .32, bois_f, .02); B(a, b, y, y + .20, lb - .06, lb + .06, bois, .03); n = max(1, round((b - a) / 1.15))
        for i in range(n): p, q = a + (b - a) * (i + .10) / n, a + (b - a) * (i + .90) / n; B(p, q, y, y + .13, .46, lb - .22, bois, .02); B(p + .12, q - .12, y, y + .17, .60, lb - .36, bois_f, .03)
        k = max(1, round((b - a) / 2.6))
        for i in range(k):
            p, q = a + (b - a) * (i + .06) / k, a + (b - a) * (i + .94) / k
            if q - p > .7: [tube([(p + e, Yb(y) - .03, lb + .36 + e), (q - e, Yb(y) - .03, lb + .36 + e), (q - e, Yb(y) - .03, haut - .72 - e), (p + e, Yb(y) - .03, haut - .72 - e)], r_, c_, True) for e, r_, c_ in ((0, .035, "creme"), (.14, .014, "or"))]
    B(x0, x1, y, y + .10, haut - .52, haut - .38, "creme"); B(x0, x1, y, y + .22, haut - .38, haut - .20, "creme", .04); B(x0, x1, y, y + .34, haut - .20, haut, "creme", .03); [B(x0 + .1 + i * .3, x0 + .24 + i * .3, y, y + .19, haut - .52, haut - .40, "creme") for i in range(int((x1 - x0) / .3))]
def muret(x0, x1, y0, y1, bois="noyer_f"): B(x0, x1, y0, y1, 0, Z["coupe"], bois); B(x0 - .03, x1 + .03, y0 - .03, y1 + .03, Z["coupe"], Z["coupe"] + .06, "coupe")
def fenetre(x, l, y, z0, z1, rid="rideau"):                # une haute fenêtre à petits carreaux, son embrasure, ses rideaux retenus
    a = l / 2; B(x - a, x + a, y - .44, y - .40, z0, z1, "vitre"); B(x - a, x + a, y - .02, y + .006, z0, z1, "vitre"); B(x - a - .16, x + a + .16, y - .05, y + .12, z1, z1 + .20, "creme", .03); B(x - a - .22, x + a + .22, y - .05, y + .24, z0 - .14, z0, "creme", .03); [B(x + s * a - .08, x + s * a + .08, y - .30, y + .10, z0, z1, "creme", .02) for s in (-1, 1)]
    B(x - .05, x + .05, y - .05, y + .03, z0, z1, "creme"); [B(x - a, x + a, y - .04, y + .02, z0 + (z1 - z0) * k / 4 - .025, z0 + (z1 - z0) * k / 4 + .025, "creme") for k in (1, 2, 3)]; [B(x + s * a / 2 - .02, x + s * a / 2 + .02, y - .04, y + .01, z0, z1, "creme") for s in (-1, 1)]
    tube([(x - a - .42, Yb(y) - .26, z1 + .18), (x + a + .42, Yb(y) - .26, z1 + .18)], .035, "laiton"); [boule(x + s * (a + .44), Yb(y) - .26, z1 + .18, .06, "laiton") for s in (-1, 1)]
    for s in (-1, 1):                                      # un rideau : une nappe plissée, serrée par son embrasse aux deux tiers
        bm = bmesh.new(); R_ = []
        for j in range(15):
            t = j / 14; zz = z1 + .16 - (z1 - z0 + .52) * t; ser = 1 - .52 * math.exp(-((t - .62) / .16) ** 2) - .22 * max(0, t - .62); R_.append([bm.verts.new((x + s * (a + .38 - .62 * ser * u), Yb(y) - .22 - .05 * math.sin(u * 22 + t), zz)) for u in (k / 18 for k in range(19))])
        for p, q in zip(R_, R_[1:]): [bm.faces.new((p[k], p[k + 1], q[k + 1], q[k])) for k in range(18)]
        lie(bm, rid, lisse=True); tz = z1 + .16 - (z1 - z0 + .52) * .62; tube([(x + s * (a + .40), Yb(y) - .16, tz + .04), (x + s * (a + .22), Yb(y) - .31, tz - .03), (x + s * (a + .02), Yb(y) - .22, tz + .02)], .03, "or")
def applique(x, y, z):                                     # une applique à deux globes
    boule(x, Yb(y) - .05, z, .10, "laiton", (1, .5, 1.5)); [(tube([(x, Yb(y) - .06, z), (x + s * .14, Yb(y) - .22, z - .06), (x + s * .22, Yb(y) - .24, z + .08)], .02, "laiton"), boule(x + s * .22, Yb(y) - .24, z + .20, .115, "globe")) for s in (-1, 1)]; LAMPES.append((x, y + .55, z + .1, 34))
class Lampes(list):                                        # chaque lampe garde le nom de son groupe : un décor n'allume que les siennes
    def append(self, t): list.append(self, (*t, DANS[0]))
LAMPES = Lampes()
def lyre_or(x, yb, z, k, m="or"):                          # la lyre de la façade, en relief
    for s in (-1, 1): tube([(x + s * .10 * k, yb, z - .62 * k), (x + s * .46 * k, yb, z - .36 * k), (x + s * .48 * k, yb, z + .06 * k), (x + s * .28 * k, yb, z + .38 * k), (x + s * .40 * k, yb, z + .78 * k)], .055 * k, m)
    tube([(x - .40 * k, yb, z + .46 * k), (x + .40 * k, yb, z + .46 * k)], .045 * k, m); [tube([(x + q * k, yb, z + .46 * k), (x + q * .7 * k, yb, z - .52 * k)], .013 * k, m) for q in (-.15, 0, .15)]; tube([(x - .24 * k, yb, z - .66 * k), (x + .24 * k, yb, z - .66 * k)], .06 * k, m)

mat("blanc", "#fbf7ee", .55, c2="#efe8d8", ech=2); mat("blond", "#e6bd86", .22, c2="#d3a267", ech=1.4); mat("esc", "#f7f0e2", .35, c2="#eae0cb", ech=1.5); mat("bleu_r", "#2b4f94", .85, c2="#24427d", ech=6); mat("mur_c", "#c9d3d8", .85, c2="#bcc7cd", ech=2, genre="peint"); mat("mur_r", "#a8743f", .8, c2="#96663a", ech=2, genre="peint"); mat("mur_t", "#dfe6ee", .85, c2="#d2dbe6", ech=2, genre="peint"); mat("mur_j", "#f0e6d2", .8, c2="#e8dcc4", ech=1.2)
mat("dal_e", "#efe6d3", .24, im="sol-escalier.png"); mat("dam_j", "#efe9dc", .18, im="sol-jardin.png"); mat("parq_c", "#b07c4c", .34, im="sol-conseil.png"); mat("parq_r", "#96663e", .40, im="sol-archives.png"); mat("eau", "#2f7f86", .06, c2="#256a74", ech=1.2); mat("terreau", "#4a3324", .95, c2="#3a271b", ech=9); mat("feuille2", "#7fae4c", .7, c2="#5f8f3a", ech=6); mat("palme", "#5c9a4a", .6, c2="#3f7a38", ech=5); mat("tronc", "#8a6a4a", .9, c2="#6b4f36", ech=9); mat("orange_", "#f29a2e", .5); mat("fl_r", "#e0567a", .7); mat("fl_b", "#f7f2ff", .7); mat("fl_j", "#f4c84a", .7); mat("fonte", "#2f6350", .45, .3); mat("fer_v", "#6d9b86", .5, .2); mat("toile", "#f4efe2", .9); mat("verre_t", "#dff0fb", .1, emi=("#e4f2ff", 1.6, .05))
ZE = Z["etage"]
def fond(nom, s, sol, mur, bois, bois_f, trous=(), haut=HS, lb=2.2):
    x0, y0, x1, y1 = s["x"], s["y"], s["x"] + s["w"], s["y"] + s["h"]; groupe("fond_" + nom); plan_uv(x0, x1, y0, y1, 0, sol); mur_nord(x0, x1, y0, mur, bois, bois_f, trous=trous, lb=lb, haut=haut); return x0, y0, x1, y1
def cotes(nom, s, trous=()):      # les trois murs coupés ; `trous` : (côté, de, à) le long du mur
    x0, y0, x1, y1 = s["x"], s["y"], s["x"] + s["w"], s["y"] + s["h"]
    for c, a, b in (("o", y0, y1), ("e", y0, y1), ("s", x0 - .45, x1 + .45)):
        groupe(("muret_" if c == "s" else "fond_") + nom); u = a
        for p, q in sorted((p, q) for k, p, q in trous if k == c) + [(b, b)]:
            if p - u > .1: muret(*{"o": (x0 - .45, x0, u, p), "e": (x1, x1 + .45, u, p), "s": (u, p, y1, y1 + .45)}[c])
            u = q
def rideaux(x, y0, l=1.6, z0=1.4, z1=5.4): fenetre(x, l, y0, z0, z1)
def allee(xm, l, ya, yb, m="rouge"): B(xm - l, xm + l, ya, yb, 0, .02, m); [B(xm + s * (l - .1) - .035, xm + s * (l - .1) + .035, ya, yb, 0, .026, "or") for s in (-1, 1)]
def medaillon(xm, y0, z):
    tour([(.0, 0), (.96, .02), (1.02, .08), (.98, .14), (.86, .16)], "or", n=48); tour([(.0, .15), (.84, .155), (.80, .17)], "bleu", n=48)
    for o in G[DANS[0]][-2:]: o.matrix_world = Matrix.Translation((xm, Yb(y0) - .06, z)) @ Matrix.Rotation(math.pi / 2, 4, 'X')
    lyre_or(xm, Yb(y0) - .26, z - .03, .72); [boule(xm + .92 * math.cos(TAU * i / 18), Yb(y0) - .20, z + .92 * math.sin(TAU * i / 18), .045, "laiton", n=6) for i in range(18)]
def estrade(ES, m): B(ES["x"], ES["x"] + ES["w"], ES["y"], ES["y"] + ES["h"], 0, ES["z"], "noyer", .02); B(ES["x"] + .14, ES["x"] + ES["w"] - .14, ES["y"], ES["y"] + ES["h"] - .14, ES["z"], ES["z"] + .012, m); B(ES["x"], ES["x"] + ES["w"], ES["y"] + ES["h"] - .02, ES["y"] + ES["h"] + .02, ES["z"] - .05, ES["z"] + .02, "laiton")
def drapeau(x, y, sens, c1, c2):                           # un drapeau d'intérieur : la hampe dans son pied, l'étoffe qui retombe
    yb = Yb(y); tour([(.24, 0), (.24, .05), (.09, .12), (.06, .35)], "laiton", x, yb, 20); tube([(x, yb, .1), (x, yb, 3.3)], .035, "noyer"); boule(x, yb, 3.38, .075, "or", (1, 1, 1.5)); bm = bmesh.new(); R_ = []
    for j in range(13): t = j / 12; R_.append([bm.verts.new((x + sens * (.03 + u * (.30 + .28 * t)), yb - .04 - .07 * math.sin(u * 13 + t * 2), 3.22 - 1.95 * t - u * (.55 - .3 * t))) for u in (k / 14 for k in range(15))])
    F_ = [[bm.faces.new((p[k], p[k + 1], q[k + 1], q[k])) for k in range(14)] for p, q in zip(R_, R_[1:])]; o = lie(bm, c1, lisse=True); o.data.materials.append(M[c2]); [setattr(o.data.polygons[j * 14 + k], "material_index", 1) for j in range(12) for k in (5, 6, 7, 8)]
def longue_table(TC, zs, tapis="cuir_v"):
    z = zs + TC["z"]; a, b, c, d = TC["x"], TC["x"] + TC["w"], TC["y"], TC["y"] + TC["h"]; xm = (a + b) / 2; B(a - .05, b + .05, c - .05, d + .05, z - .09, z, "chene", .03); B(a + .12, b - .12, d - .12, d - .06, zs, z - .09, "chene"); [B(p, q, c + .06, d - .06, zs, z - .09, "chene", .02) for p, q in ((a + .1, a + .3), (b - .3, b - .1))]; n = max(2, round(TC["w"] / 1.05))
    for i in range(n): p, q = a + .18 + (TC["w"] - .36) * (i + .06) / n, a + .18 + (TC["w"] - .36) * (i + .94) / n; B(p, q, d - .08, d - .02, zs + .10, z - .18, "chene", .02); B(p + .12, q - .12, d - .03, d + .01, zs + .20, z - .28, "noyer", .02)
    B(a + .5, b - .5, c + .04, d - .10, z, z + .008, tapis); B(xm - .42, xm + .42, c + .20, d - .22, z + .01, z + .07, "rouge", .015); B(xm - .38, xm + .38, c + .23, d - .25, z + .07, z + .09, "papier")
    for x in (a + .38, b - .38): tour([(.13, 0), (.14, .03), (.04, .08), (.03, .30), (.07, .33), (.0, .34)], "laiton", x, Yb(c + .44), 18).location.z = z; boule(x, Yb(c + .44), z + .45, .115, "globe"); LAMPES.append((x, c + .44, z + .5, 10))
def fauteuil(x, y, zs, c="rouge"):                         # tourné vers le sud (vers nous)
    [B(x + sx * .27 - .035, x + sx * .27 + .035, y + sy * .26 - .035, y + sy * .26 + .035, zs, zs + (.42 if sy > 0 else 1.18), "noyer", .01) for sx in (-1, 1) for sy in (-1, 1)]; B(x - .31, x + .31, y - .30, y + .30, zs + .36, zs + .44, "noyer", .02); B(x - .27, x + .27, y - .24, y + .28, zs + .43, zs + .53, c, .04); B(x - .24, x + .24, y - .30, y - .22, zs + .58, zs + 1.12, c, .03); B(x - .31, x + .31, y - .31, y - .22, zs + 1.12, zs + 1.22, "noyer", .03); boule(x, Yb(y - .26), zs + 1.26, .055, "or"); [B(x + sx * .29 - .04, x + sx * .29 + .04, y - .26, y + .24, zs + .70, zs + .76, "noyer", .02) for sx in (-1, 1)]
def chaise(x, y):                                          # tournée vers le nord : on voit son dossier canné
    [B(x + sx * .22 - .028, x + sx * .22 + .028, y + sy * .21 - .028, y + sy * .21 + .028, 0, (.44 if sy < 0 else 1.02), "chene", .008) for sx in (-1, 1) for sy in (-1, 1)]; B(x - .27, x + .27, y - .25, y + .25, .42, .48, "chene", .02); B(x - .235, x + .235, y - .215, y + .20, .475, .545, "rouge", .03); B(x - .24, x + .24, y + .18, y + .24, .92, 1.04, "chene", .02); B(x - .24, x + .24, y + .19, y + .23, .56, .62, "chene", .01); B(x - .19, x + .19, y + .18, y + .235, .63, .91, "rouge", .02)
def un(nom, L, f):                                         # une pièce qui se répète : la première est rendue, les autres ne font que de l'ombre
    groupe(nom); f(L[0]); groupe(nom + "s_"); [f(q) for q in L[1:]]

# ═══ LA SALLE DES MARIAGES ════════════════════════════════════════════════════
s = SA["mariages"]; x0, y0, x1, y1 = fond("mariages", s, "parq_m", "mur_m", "chene", "noyer", ((1.9, 3.9), (4.9, 6.9), (14.6, 16.6), (17.6, 19.6))); [rideaux(x, y0) for x in (2.9, 5.9, 15.6, 18.6)]; [B(x - 1, x + 1, y0, y0 + .16, 0, 1.25, "chene", .02) for x in (2.9, 5.9, 15.6, 18.6)]
estrade(PL["ESTRADE"], "rouge"); xm = 10.75; allee(xm, 1.0, PL["ESTRADE"]["y"] + PL["ESTRADE"]["h"], y1 - .8); B(xm, x1 + .2, 97.2, 98.8, 0, .018, "rouge"); medaillon(xm, y0, 4.6); drapeau(8.3, y0 + .42, 1, "bleu", "creme"); drapeau(13.2, y0 + .42, -1, "vert_f", "or"); [applique(x, y0, 4.0) for x in (7.5, 14.0)]
cotes("mariages", s, (("e", 96, 100),)); groupe("table_conseil"); longue_table(PL["TABLE_CONSEIL"], .24); groupe("fauteuil"); fauteuil(PL["FAUTEUILS"][0]["x"], PL["FAUTEUILS"][0]["y"], .24); groupe("fauteuils_"); [fauteuil(f["x"], f["y"], .24) for f in PL["FAUTEUILS"][1:] + PL["FAUTEUILS_C"]]; un("chaise", PL["CHAISES"], lambda c: chaise(c["x"], c["y"]))
# ═══ LA SALLE DU CONSEIL ══════════════════════════════════════════════════════
s = SA["conseil"]; x0, y0, x1, y1 = fond("conseil", s, "parq_c", "mur_c", "noyer", "noyer_f", ((56.4, 58.4), (59.4, 61.4), (69.1, 71.1), (72.1, 74.1))); xm = 65.25; [fenetre(x, 1.6, y0, 1.4, 5.4, "bleu_r") for x in (57.4, 60.4, 70.1, 73.1)]; [B(x - 1, x + 1, y0, y0 + .16, 0, 1.25, "noyer", .02) for x in (57.4, 60.4, 70.1, 73.1)]
estrade(PL["ESTRADE_C"], "bleu_r"); allee(xm, 1.0, PL["ESTRADE_C"]["y"] + PL["ESTRADE_C"]["h"], y1 - .8, "bleu_r"); B(x0 - .2, xm - 1, 97.2, 98.8, 0, .018, "bleu_r"); medaillon(xm, y0, 4.6); drapeau(62.8, y0 + .42, 1, "bleu", "creme"); drapeau(67.7, y0 + .42, -1, "vert_f", "or"); [applique(x, y0, 4.0) for x in (62.0, 68.5)]
cotes("conseil", s, (("o", 96, 100),)); groupe("table_maire"); longue_table(PL["TABLE_MAIRE"], .24, "bleu_r")
def pupitre_c(p, siege):                                          # un siège de conseiller et son pupitre, tourné vers la table du maire
    n0 = len(G[DANS[0]])
    if siege: boite(-.30, .30, -.26, .26, .34, .50, "bleu_r", .05); boite(-.30, .30, -.32, -.22, .5, 1.08, "bleu_r", .05); boite(-.33, .33, -.34, -.24, 0, .40, "noyer", .02)
    else: boite(-.62, .62, .52, .92, .62, .70, "noyer", .02); boite(-.62, .62, .84, .92, 0, .62, "noyer", .02); boite(-.55, .55, .90, .94, .12, .54, "chene", .01); boite(-.26, .26, .56, .80, .70, .715, "papier")
    place(n0, Matrix.Translation((p["x"], Yb(p["y"]), 0)) @ Matrix.Rotation(math.pi / 2 - p["a"], 4, 'Z'))
[(groupe(f"{n_}{k}"), [pupitre_c(p, n_ == "rang_s") for p in PL["PUPITRES"] if p["k"] == k]) for k in range(3) for n_ in ("rang_b", "rang_s")]
def banc_p(b): B(b["x"], b["x"] + b["w"], b["y"], b["y"] + .55, .40, .48, "chene", .02); B(b["x"], b["x"] + b["w"], b["y"] + .52, b["y"] + .62, .42, 1.05, "chene", .02); [B(x - .05, x + .05, b["y"], b["y"] + .6, 0, .42, "noyer", .01) for x in (b["x"] + .1, b["x"] + b["w"] / 2, b["x"] + b["w"] - .1)]
un("banc_public", PL["BANCS_PUBLIC"], banc_p)

def meuble_plans(t):
    a, b, c, d = t["x"], t["x"] + t["w"], t["y"], t["y"] + t["h"]; B(a, b, c, d, .08, 1.0, "noyer", .02); B(a - .04, b, c - .04, d + .04, 1.0, 1.08, "noyer", .03); [B(a + .08, b - .08, d, d + .03, .14 + j * .14, .26 + j * .14, "noyer_f", .01) for j in range(6)]; [(boule(a + (b - a) * f_, Yb(d + .04), .20 + j * .14, .02, "laiton", n=6)) for j in range(6) for f_ in (.3, .7)]
    for k in range(3): o = tour([(.06, 0), (.06, 1.2)], ("papier", "bleu_p", "papier")[k], n=10); o.matrix_world = Matrix.Translation((a + .3 + k * .15, Yb(c + 1.7 - k * .1), 1.14)) @ Matrix.Rotation(-math.pi / 2, 4, 'X')
# ═══ LA SALLE DES PLANS ═══════════════════════════════════════════════════════
s = SA["plans"]; CA_, PM = PL["CASIERS"], PL["PLAN_MURAL"]; x0, y0, x1, y1 = fond("plans", s, "parq_p", "mur_p", "noyer", "noyer_f", ((CA_["x"] - .1, CA_["x"] + CA_["w"] + .1),))
a, b, d, hc = CA_["x"], CA_["x"] + CA_["w"], CA_["h"], CA_["z"]; B(a, b, y0, y0 + .08, 0, hc, "noyer_f"); B(a - .08, b + .08, y0, y0 + d + .06, hc, hc + .14, "noyer", .04); B(a - .04, b + .04, y0, y0 + d, 0, .16, "noyer_f"); nc, nr = 6, 4      # le casier à rouleaux
[B(a + (b - a) * i / nc - .035, a + (b - a) * i / nc + .035, y0, y0 + d, .16, hc, "noyer") for i in range(nc + 1)]; zr = lambda j: .16 + 1.0 + (hc - 1.16) * j / nr
[B(a, b, y0, y0 + d, zr(j) - .03, zr(j) + .03, "noyer") for j in range(nr)]
for i in range(nc):                                        # en bas, des tiroirs ; au-dessus, des plans roulés et des registres
    p, q = a + (b - a) * i / nc + .05, a + (b - a) * (i + 1) / nc - .05
    for j in range(3): zz = .20 + j * .31; B(p, q, y0 + .1, y0 + d + .02, zz, zz + .27, "noyer", .015); B((p + q) / 2 - .16, (p + q) / 2 + .16, y0 + d, y0 + d + .035, zz + .10, zz + .18, "papier"); boule((p + q) / 2, Yb(y0 + d + .05), zz + .055, .028, "laiton", n=6)
    for j in range(nr):
        z = zr(j) + .03; hh = (hc - 1.16) / nr - .08
        if (i * 3 + j * 5) % 4 == 0:                       # des registres à dos de cuir
            u = p + .02
            while u < q - .10: e = g_.uniform(.07, .13); t = g_.uniform(.62, .95) * hh; B(u, u + e, y0 + .20, y0 + d - .06, z, z + t, g_.choice(["rouge", "cuir_v", "cuir", "bleu_p", "chene"])); B(u, u + e, y0 + d - .065, y0 + d - .05, z + t * .72, z + t * .80, "or"); u += e + .008
        else:                                              # des rouleaux, couchés, bout vers nous
            r_ = .072; L_ = [(p + r_ + .01 + k * r_ * 2.05 + (.5 * r_ if v % 2 else 0), z + r_ + v * r_ * 1.78) for v in range(3) for k in range(int((q - p - .06) / r_ / 2.05))]
            for u, w in L_:
                if g_.random() < .13 or w + r_ > z + hh: continue
                e = g_.uniform(.02, .16); o = tour([(r_, 0), (r_, .5), (r_ * .62, .5), (r_ * .62, .30)], "papier" if g_.random() < .8 else "bleu_p", n=10); o.matrix_world = Matrix.Translation((u, Yb(y0 + d - .5 - e + .02), w)) @ Matrix.Rotation(math.pi / 2, 4, 'X')
                if g_.random() < .3: o = tour([(r_ + .006, 0), (r_ + .006, .035)], "rouge", n=10); o.matrix_world = Matrix.Translation((u, Yb(y0 + d - .12 - e), w)) @ Matrix.Rotation(math.pi / 2, 4, 'X')
tube([(a - .1, Yb(y0 + d + .10), hc - .10), (b + .1, Yb(y0 + d + .10), hc - .10)], .028, "laiton"); ex_ = PL["ECHELLE"]["x"]      # la tringle et son échelle roulante
[tube([(ex_ + s_ * .24, Yb(y0 + d + .72), .04), (ex_ + s_ * .24, Yb(y0 + d + .12), hc)], .035, "chene") for s_ in (-1, 1)]; [tube([(ex_ - .24, Yb(y0 + d + .72 - .6 * k / 9), hc * k / 9), (ex_ + .24, Yb(y0 + d + .72 - .6 * k / 9), hc * k / 9)], .024, "chene") for k in range(1, 9)]
# Le grand plan de Valley Town, au mur, sous sa lampe : la même ville que la maquette
bm = bmesh.new(); uv = bm.loops.layers.uv.new("uv"); a, b, yb = PM["x"] - PM["l"] / 2, PM["x"] + PM["l"] / 2, Yb(y0) - .15; f = bm.faces.new([bm.verts.new(p) for p in ((a, yb, PM["z0"]), (b, yb, PM["z0"]), (b, yb, PM["z1"]), (a, yb, PM["z1"]))])
for l, c in zip(f.loops, ((0, 0), (1, 0), (1, 1), (0, 1))): l[uv].uv = c
lie(bm, "plan"); B(a - .14, b + .14, y0, y0 + .13, PM["z0"] - .14, PM["z1"] + .14, "noyer", .02); [B(p, q, y0 + .05, y0 + .19, r_, t, "laiton", .015) for p, q, r_, t in ((a - .06, b + .06, PM["z0"] - .06, PM["z0"]), (a - .06, b + .06, PM["z1"], PM["z1"] + .06), (a - .06, a, PM["z0"], PM["z1"]), (b, b + .06, PM["z0"], PM["z1"]))]
tube([(PM["x"], Yb(y0) - .05, PM["z1"] + .5), (PM["x"], Yb(y0) - .5, PM["z1"] + .48)], .022, "laiton"); tube([(PM["x"] - .7, Yb(y0) - .5, PM["z1"] + .44), (PM["x"] + .7, Yb(y0) - .5, PM["z1"] + .44)], .06, "cuir_v"); LAMPES.append((PM["x"], y0 + .75, PM["z1"] + .25, 40))
for k, (dx, dz) in enumerate(((-.9, .5), (.2, 1.6), (.8, .8), (-.3, 2.0))): boule(PM["x"] + dx, yb - .03, PM["z0"] + dz, .045, "rouge", n=6)
plan_uv(5.7, 15.7, 69, 76, .012, "tapis"); cotes("plans", s, (("e", 75, 78),)); TP = PL["TABLE_PLANS"]
groupe("table_plans"); z = TP["z"]; a, b, c, d = TP["x"], TP["x"] + TP["w"], TP["y"], TP["y"] + TP["h"]; B(a - .04, b + .04, c - .04, d + .04, z - .10, z, "noyer", .03); [B(p, q, c + .10, d - .10, .06, z - .10, "noyer", .02) for p, q in ((a + .15, a + 1.25), (b - 1.25, b - .15))]
for p, q in ((a + .15, a + 1.25), (b - 1.25, b - .15)): [(B(p + .06, q - .06, d - .12, d - .06, .12 + j * .20, .29 + j * .20, "noyer_f", .015), B((p + q) / 2 - .12, (p + q) / 2 + .12, d - .07, d - .04, .19 + j * .20, .215 + j * .20, "laiton")) for j in range(3)]
B(a + .55, b - .9, c + .22, d - .28, z, z + .012, "papier"); [B(p, q, r_, t, z + .012, z + .02, "bleu_p") for p, q, r_, t in [(a + .8 + i * .5, a + 1.12 + i * .5, c + .42 + (i % 2) * .5, c + .72 + (i % 2) * .5) for i in range(5)]]; tube([(a + .7, Yb(c + 1.0), z + .02), (b - 1.1, Yb(c + 1.12), z + .02)], .012, "rouge")
for k, (u, v, l_) in enumerate(((b - .55, c + .5, .9), (b - .42, c + .75, 1.1), (b - .62, c + .98, .8))): o = tour([(.05, -l_ / 2), (.05, l_ / 2)], "papier" if k != 1 else "bleu_p", n=10); o.matrix_world = Matrix.Translation((u, Yb(v) - .2, z + .055)) @ Matrix.Rotation(math.pi / 2, 4, 'X') @ Matrix.Rotation(.1 * k, 4, 'Y')
tube([(a + .9, Yb(c + .32), z + .03), (a + 2.1, Yb(c + .26), z + .03)], .022, "chene"); tube([(a + 1.5, Yb(d - .5), z + .02), (a + 1.62, Yb(d - .62), z + .34), (a + 1.78, Yb(d - .52), z + .02)], .012, "laiton")      # la règle, le compas
tour([(.13, 0), (.14, .03), (.035, .07), (.03, .5)], "laiton", a + .3, Yb(c + .4), 16).location.z = z; tour([(.26, 0), (.10, .20), (.05, .22)], "vert_f", a + .3, Yb(c + .4), 20).location.z = z + .46; boule(a + .3, Yb(c + .4), z + .47, .09, "globe"); LAMPES.append((a + .45, c + .6, z + .5, 14))
un("tiroir", PL["TIROIRS"], meuble_plans)
groupe("pupitre"); q = PL["PUPITRE"]; a, b, c, d = q["x"], q["x"] + q["w"], q["y"], q["y"] + q["h"]; [tube([(p, Yb(c + .1), 0), (p, Yb(d - .1), 1.0)], .035, "chene") for p in (a + .2, b - .2)]; [tube([(p, Yb(d - .1), 0), (p, Yb(c + .1), 1.15)], .035, "chene") for p in (a + .2, b - .2)]; tube([(a + .2, Yb((c + d) / 2), .5), (b - .2, Yb((c + d) / 2), .5)], .03, "chene")
bm = bmesh.new(); L_ = [(a, d, .86), (b, d, .86), (b, c, 1.32), (a, c, 1.32)]; v = [bm.verts.new((x, Yb(y), z + e)) for e in (0, .06) for x, y, z in L_]; [bm.faces.new([v[i] for i in t_]) for t_ in ((3, 2, 1, 0), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7))]; lie(bm, "chene")
bm = bmesh.new(); uv = bm.loops.layers.uv.new("uv"); f = bm.faces.new([bm.verts.new((x, Yb(y), z)) for x, y, z in ((a + .3, d - .1, .985), (b - .3, d - .1, .985), (b - .3, c + .12, 1.325), (a + .3, c + .12, 1.325))]); [setattr(l[uv], "uv", k) for l, k in zip(f.loops, ((.30, .35), (.62, .35), (.62, .72), (.30, .72)))]; lie(bm, "plan")
groupe("globe"); q = PL["GLOBE"]; X_, Y_ = q["x"], Yb(q["y"]); tour([(.42, 0), (.44, .05), (.12, .12), (.09, .30), (.13, .42), (.05, .52)], "noyer", X_, Y_, 20); boule(X_, Y_, 1.02, .44, "bleu_p", n=20); [boule(X_ + dx, Y_ + dy, 1.02 + dz, r_, "vert", (1, 1, .8), 8) for dx, dy, dz, r_ in ((-.16, -.24, .10, .20), (.20, -.22, -.05, .18), (.02, -.20, .26, .15), (-.05, -.30, -.16, .13))]; tube([(X_ + .50 * math.sin(a), Y_, 1.02 + .50 * math.cos(a)) for a in (math.pi * k / 20 + .35 for k in range(21))], .025, "laiton"); tube([(X_ + .5 * math.cos(a), Y_ + .5 * math.sin(a), .98) for a in (TAU * k / 32 for k in range(32))], .02, "laiton", True)
# ═══ LES ARCHIVES ═════════════════════════════════════════════════════════════
s = SA["archives"]; x0, y0, x1, y1 = fond("archives", s, "parq_r", "mur_r", "noyer", "noyer_f", ((63.1, 75),)); cotes("archives", s, (("o", 75, 78),)); [applique(x, y0, 3.6) for x in (57.2, 61.6)]
def rayon_(r):                                             # des registres sur toute la longueur
    a, b, c, d, h = r["x"], r["x"] + r["w"], r["y"], r["y"] + r["h"], r["z"]; B(a, b, c, c + .06, 0, h, "noyer_f"); B(a - .05, b + .05, c, d + .05, h, h + .12, "noyer", .03); n = round(r["w"] / 1.5); [B(a + r["w"] * i / n - .04, a + r["w"] * i / n + .04, c, d, 0, h, "noyer") for i in range(n + 1)]; k = round(h / .72); eh = h / k
    for j in range(k):
        B(a, b, c, d, j * eh, j * eh + .06, "noyer")
        for i in range(n):
            u, fin = a + r["w"] * i / n + .06, a + r["w"] * (i + 1) / n - .06
            while u < fin - .12: e = g_.uniform(.09, .16); t = g_.uniform(.66, .92) * (eh - .08); (B(u, u + e, c + .16, d - .06, j * eh + .06, j * eh + .06 + t, g_.choice(["rouge", "cuir_v", "cuir", "bleu_p", "chene", "creme"])), B(u, u + e, d - .062, d - .05, j * eh + .06 + t * .70, j * eh + .06 + t * .78, "or")) if g_.random() > .06 else None; u += e + .01
groupe("fond_archives"); rayon_(PL["RAYONS"][0]); un("rayon", PL["RAYONS"][1:], rayon_); [LAMPES.append((x, 68, 5, 40)) for x in (60, 70)]
groupe("fond_archives"); plan_uv(55.9, 61.7, 66.4, 71.6, .012, "tapis"); groupe("table_lecture"); longue_table(PL["TABLE_LECTURE"], 0)

# ═══ LE VESTIBULE ═════════════════════════════════════════════════════════════
s = SA["vestibule"]; x0, y0, x1, y1 = s["x"], s["y"], s["x"] + s["w"], s["y"] + s["h"]; SO = PL["SORTIE"]; groupe("fond_vestibule"); plan_uv(x0, x1, y0, y1, 0, "dam_v"); [muret(a, b, y0, y1) for a, b in ((x0 - .45, x0), (x1, x1 + .45))]; [muret(a, b, y0 - .5, y0) for a, b in ((x0 - .45, 35.2), (40.8, x1 + .45))]; allee(CX, 1.5, y0 - .1, y1 - 1.5); B(CX - 1.6, CX + 1.6, y1 - 1.35, y1 - .1, 0, .03, "paille", .01); B(CX - 1.8, CX + 1.8, y1, y1 + .5, -.05, 0, "pierre_l")
q = PL["PORTE_PARAPLUIES"]; X_, Y_ = q["x"], Yb(q["y"]); tour([(.22, 0), (.24, .03), (.21, .30), (.25, .62), (.27, .64), (.23, .60), (.20, .30)], "laiton", X_, Y_, 20)
for k, c_ in enumerate(("noir", "rouge", "bleu_p")): a = 2.1 * k + .4; tube([(X_, Y_, .08), (X_ + .12 * math.cos(a), Y_ + .12 * math.sin(a), .95)], .035, c_); tube([(X_ + .12 * math.cos(a), Y_ + .12 * math.sin(a), .95), (X_ + .13 * math.cos(a), Y_ + .13 * math.sin(a), 1.10), (X_ + .20 * math.cos(a), Y_ + .20 * math.sin(a), 1.14), (X_ + .23 * math.cos(a), Y_ + .23 * math.sin(a), 1.06)], .018, "noyer")
groupe("muret_vestibule"); muret(x0 - .45, CX - 1.9, y1, y1 + .45); muret(CX + 1.9, x1 + .45, y1, y1 + .45); [B(CX + s_ * 2.1 - .26, CX + s_ * 2.1 + .26, y1 - .1, y1 + .55, 0, Z["coupe"] + .1, "pierre_l", .03) for s_ in (-1, 1)]

exec(compile(open(os.path.join(ICI, "hdv_jardin.py"), encoding="utf8").read(), "hdv_jardin.py", "exec"))
for gp_, ga, gb in (("plantes_", 80.6, 150), ("plantes_e_", 0, 80.6)): groupe(gp_); [(palme(random.Random(int(p["x"] * 7))), [setattr(o, "matrix_world", Matrix.Translation((p["x"], Yb(p["y"]), 0)) @ o.matrix_world) for o in G[gp_][n0:]]) for p in PL["RONDS"] if p["r"] == .48 and ga < p["y"] < gb and math.hypot(p["x"] - CX, p["y"] - PL["HALL"]["y"]) > 15 for n0 in [len(G[gp_])]]
for g, L_ in (("fond_mariages", ((6.5, 92), (15, 92), (6.5, 104), (15, 104))), ("fond_conseil", ((61, 92), (69.5, 92), (61, 104), (69.5, 104))), ("fond_plans", ((6, 74), (15, 74))), ("fond_archives", ((60, 75), (70, 73))), ("fond_vestibule", ((CX, 119),)), ("fond_escalier", ((26, 74), (50, 74)))): groupe(g); [LAMPES.append((x, y, 6.2, 60)) for x, y in L_]
groupe("fond_escalier"); LAMPES.append((CX, 74, 10.5, 150))
