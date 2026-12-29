# salon_yeux.py — LE SALON PAR LES YEUX (2026-12-29) : lu à la fin de `salon.py` quand on lui demande `oeil:<quoi>`. Vu du dessus, la salle n'a ni plafond, ni murs de côté, ni façade vue du dedans : ils se bâtissent ici.
# Puis le relevé, la lumière des gens et les panoramas, par les mêmes lignes que l'hôtel de ville (`hdv_yeux.py`), pour le moteur de la cathédrale (`nefMonde.js`).
#   oeil:essai      un point de vue, petit, pour juger ;   oeil:maille / oeil:gens / oeil:pano   comme hdv_yeux.py ;   oeil:fauteuil   le siège qui tourne et ce que le jeu pose → mobilier.json
# ⚠️ LA RUE NE SE VOIT PAS PAR LES VITRINES : essayée le 2026-12-29 (`ville.py`, à hauteur de trottoir), notre ville en volume est faite pour être vue d'un clocher : un cube gris en face. D'où les voilages, que le soleil traverse.
# ⚠️ Le fauteuil n'est pas dans l'image (il tourne) mais son OMBRE y est : caché de la caméra et des reflets, pas de la lumière.
import re as _re
quoi = QUI; PF = 5.56      # le plafond, au milieu ; il descend vers les murs par trois marches
FACE = {"n": (0, H - Y0, 0), "e": (X1, H, -90), "o": (X0, 0, 90), "s": (0, H - Y1, 180)}
def contre(f, fn): tx, ty, a = FACE[f]; pose(Matrix.Translation((tx, ty, 0)) @ Matrix.Rotation(a * DEG, 4, 'Z'), fn)      # bâtir contre un mur : u de gauche à droite, d vers la salle
b_ = lambda u0, u1, d0, d1, z0, z1, m, bis=0.0: boite(min(u0, u1), max(u0, u1), -d1, -d0, z0, z1, m, bis)
UE, UO, US = (lambda y: y), (lambda y: H - y), (lambda x: -x)      # d'une cote du plan à `u`, pour chaque mur
def rais(u, z, r0, r1, n, a0, a1, e, d, m="or", ep=.03):
    for i in range(n): a = a0 + (a1 - a0) * i / (n - 1); c, s = math.cos(a), math.sin(a); r = r1 * (1 if i % 2 == 0 else .74); plaque([(u + c * r0 - s * e * .4, z + s * r0 + c * e * .4), (u + c * r0 + s * e * .4, z + s * r0 - c * e * .4), (u + c * r + s * e, z + s * r - c * e), (u + c * r - s * e, z + s * r + c * e)], [], -d, ep, m)
def voile():
    m = bpy.data.materials.new("voile"); m.use_nodes = True; t = m.node_tree; t.nodes.clear(); o = t.nodes.new("ShaderNodeOutputMaterial"); x = t.nodes.new("ShaderNodeMixShader"); d = t.nodes.new("ShaderNodeBsdfDiffuse"); l = t.nodes.new("ShaderNodeBsdfTranslucent"); d.inputs[0].default_value = lin("#fbf3e2"); l.inputs[0].default_value = lin("#fff4dc"); x.inputs[0].default_value = .62
    t.links.new(d.outputs[0], x.inputs[1]); t.links.new(l.outputs[0], x.inputs[2]); t.links.new(x.outputs[0], o.inputs[0]); M["voile"] = m
voile(); mat("plafond", "#f2ead9", .8); mat("plafond_b", "#c9d6d2", .8); mat("gorge", "#ffe6b8", .4, emi=("#ffdda0", .8, 2.3)); mat("vitre_s", "#0f1c3c", .1, emi=("#dcebf8", .62, .02)); mat("affiche", "#1d2f5e", .6); mat("affiche_c", "#efe0c0", .6); mat("peau_c", "#e9c9a4", .6); mat("nuque", "#14182c", .5); mat("pans", "#fff3da", .25, emi=("#ffe2ac", .85, 3.4)); mat("corail", "#d8735c", .6)

# ─── LES MURS ────────────────────────────────────────────────────────────────
CORN = ((4.46, 4.52, .10, "or"), (4.52, 4.68, .13, "creme"), (4.68, 4.72, .19, "or"), (4.72, 4.90, .22, "creme"), (4.90, 5.02, .32, "creme"), (5.02, 5.06, .34, "or"))
def lambris(a, b, d=0.0):
    b_(a, b, d, d + .05, 0, Z["lambris"], "noyer"); b_(a, b, d, d + .09, 0, .16, "noyer_f"); b_(a, b, d, d + .10, Z["lambris"], Z["lambris"] + .07, "laiton", .01); b_(a, b, d, d + .065, .52, .55, "or"); n = max(1, round((b - a) / .768)); p = (b - a) / n
    for i in range(n): u = a + (i + .5) * p; [b_(u - p * .39, u + p * .39, d + .04, d + .075, z0, z1, "noyer_f", .015) for z0, z1 in ((.60, .92), (.22, .46))]
def cadre_or(a, b, z0, z1, d=.012, e=.028): [b_(*q, 0, d + .02, *r, "or") for q, r in (((a, b), (z0, z0 + e)), ((a, b), (z1 - e, z1)), ((a, a + e), (z0, z1)), ((b - e, b), (z0, z1)))]
def pil(u, l=.42):
    b_(u - l / 2, u + l / 2, 0, .10, 0, 4.46, "marbre_c", .015); [b_(u + q - .028, u + q + .028, .09, .125, .45, 3.75, "or" if k == 1 else "creme", .008) for k, q in enumerate((-.12, 0, .12))]; b_(u - l / 2 - .05, u + l / 2 + .05, 0, .15, 0, .22, "marbre_g", .01)
    for k in range(4): b_(u - .10 - k * .04, u + .10 + k * .04, 0, .13 + k * .025, 3.82 + k * .15, 3.97 + k * .15, "or" if k % 2 else "creme", .01)
def appli(u, z=2.8): b_(u - .13, u + .13, 0, .10, z - .7, z + .7, "nuit", .02); [b_(u - w, u + w, .06, .10 + d, z + p, z + q, m, .012) for w, d, p, q, m in ((.10, .12, -.55, .55, "lampe"), (.05, .17, -.68, .68, "or"), (.15, .07, -.68, -.56, "or"), (.15, .07, .56, .68, "or"))]
def tete(u, z, k, s=1.0):      # une affiche : une tête de profil, en aplats, comme on en mettait aux murs des coiffeurs
    l, h = .62 * s, .92 * s; b_(u - l - .07, u + l + .07, 0, .06, z - h - .07, z + h + .07, "or", .02); b_(u - l, u + l, .05, .07, z - h, z + h, "affiche" if k % 2 else "affiche_c"); rais(u, z - h * .55, .50 * s, 1.0 * s, 9, .35, math.pi - .35, .025, .074, "or", .008); g = 1 if k % 2 else -1; P_ = lambda L: [(u + g * x * s, z + y * s) for x, y in L]
    plaque(P_([(-.16, -.92), (.20, -.92), (.13, -.52), (.10, -.42), (.27, -.40), (.31, -.33), (.28, -.25), (.32, -.20), (.30, -.13), (.40, -.06), (.31, .10), (.30, .24), (.20, .40), (-.10, .40), (-.24, .0), (-.10, -.36)]), [], -.085, .012, "peau_c")
    ch = {0: [(.34, .22), (.33, .44), (.14, .60), (-.18, .58), (-.38, .36), (-.42, .02), (-.36, -.34), (-.04, -.36), (.12, -.22), (.10, .04), (.16, .16)], 1: [(.33, .20), (.38, .42), (.22, .62), (-.06, .66), (-.32, .54), (-.46, .28), (-.38, .10), (-.46, -.08), (-.34, -.26), (-.16, -.30), (-.02, -.14), (.06, .06), (.18, .14)], 2: [(.32, .24), (.40, .38), (.18, .54), (-.14, .54), (-.32, .34), (-.34, .02), (-.24, -.18), (-.10, -.12), (-.04, .10), (.12, .22)]}[k % 3]
    plaque(P_(ch), [], -.098, .014, "nuque" if not k % 2 else "corail"); (b_(u + g * .02 * s - .035, u + g * .02 * s + .035, .10, .125, z - .30 * s, z - .16 * s, "or", .01) if k % 3 < 2 else plaque(P_([(.36, -.13), (.36, -.19), (.16, -.24), (.10, -.18), (.24, -.12)]), [], -.098, .014, "nuque")); b_(u - .30 * s, u + .30 * s, .08, .10, z - h + .06, z - h + .10, "or")
def corniche(a, b): [b_(a, b, -.1, d, z0, z1, m) for z0, z1, d, m in CORN]

groupe("ouest"); yb = [b["y"] for b in PL["BACS"]]
def ouest():
    b_(UO(Y1), UO(Y0), -.02, 0, 0, MUR, "mur"); lambris(UO(Y1), UO(Y0)); corniche(UO(Y1), UO(Y0)); [pil(UO(y)) for y in (8.9, 12.05, 15.2)]
    for y in yb:      # au-dessus de chaque bac : le marbre qui prend les éclaboussures, un éventail d'or, une applique de chaque côté
        u = UO(y); b_(u - .95, u + .95, 0, .045, 1.07, 2.35, "marbre_g", .015); b_(u - .99, u + .99, 0, .06, 2.35, 2.41, "or"); rais(u, 2.46, .16, .98, 13, .10, math.pi - .10, .035, .035); plaque([(u + .15 * math.cos(math.pi * i / 12), 2.41 + .15 * math.sin(math.pi * i / 12)) for i in range(13)], [], -.05, .05, "creme"); [appli(u + s * 1.18, 2.9) for s in (-1, 1)]
    cadre_or(UO(8.55), UO(6.35), 1.3, 4.2); cadre_or(UO(17.75), UO(15.55), 1.3, 4.2); tete(UO(16.65), 2.75, 1)
contre("o", ouest)
groupe("est"); yc = [c["y"] for c in PL["CASQUES"]]; ez = 8 * .36
def est():
    a, b = UE(E_["y"] + .10), UE(E_["y"] + E_["h"] - .18); plaque([(UE(Y0), 0), (UE(Y1), 0), (UE(Y1), MUR), (UE(Y0), MUR)], [[(a, ez), (b, ez), (b, 4.36), (a, 4.36)]], .02, .04, "mur"); lambris(UE(7.75), UE(Y1)); corniche(UE(Y0), UE(Y1)); [pil(UE(y)) for y in (8.35, 16.15)]
    b_(a - .10, a, 0, .07, ez, 4.46, "or"); b_(b, b + .10, 0, .07, ez, 4.46, "or"); b_(a - .1, b + .1, 0, .08, 4.36, 4.46, "or"); b_(a - .1, b + .1, .041, .055, ez, 4.36, "velours")      # l'ouverture en haut de l'escalier privé, et le velours qui la ferme
    for i in range(46): t = i / 45; u = a + (b - a) * t; b_(u - .022, u + .022, .05, .10 + .035 * math.sin(t * 60 + 1), ez, 4.34, "velours", .012)
    for i, y in enumerate(yc): cadre_or(UE(y - .92), UE(y + .92), 2.62, 4.30); tete(UE(y), 3.46, i, .78)
    [appli(UE((yc[i] + yc[i + 1]) / 2), 3.35) for i in range(2)]; cadre_or(UE(16.45), UE(17.8), 1.3, 4.2)
contre("e", est)

# ─── LA FAÇADE, VUE DU DEDANS ────────────────────────────────────────────────
groupe("sud")
def plis(u0, u1, z0, z1, d, m, n, am, k=0.0, ouvre=0.0):      # une étoffe pendue : des plis réguliers, qui s'ouvrent un peu vers le bas ; `ouvre` : retenue par une embrasse
    bm = bmesh.new(); av = None; N = n * 6
    for i in range(N + 1):
        t = i / N; L = []
        for j in range(9): v = j / 8; e = ouvre * math.sin(math.pi * min(1, (1 - v) * 1.25)) if ouvre else 0; u = u0 + (u1 - u0) * t * (1 - abs(e)) if ouvre >= 0 else u1 - (u1 - u0) * (1 - t) * (1 - abs(e)); L.append(bm.verts.new((u, -d - am * (.7 + .3 * (1 - v)) * math.sin(t * n * TAU) - k * math.sin(t * 9 + 2), z0 + (z1 - z0) * v)))
        if av: [bm.faces.new((av[q], L[q], L[q + 1], av[q + 1])) for q in range(8)]
        av = L
    lie(bm, m, lisse=True)
def sud():
    us = lambda a, b: (US(b), US(a)); mz = [(X0, VT[0][0]), (VT[0][1], PO[0]), (PO[1], VT[1][0]), (VT[1][1], X1)]
    for a, b in mz: u0, u1 = us(a, b); b_(u0, u1, 0, .02, 0, zf, "mur"); lambris(u0, u1, .02)      # ⚠️ jusqu'au linteau, pas plus haut : posés l'un sur l'autre, deux murs sortent noirs
    for a, b in ((VT[0]), (VT[1])): u0, u1 = us(a, b); b_(u0, u1, 0, .02, 0, .75, "noyer"); lambris_ = b_(u0, u1, .02, .10, .70, .78, "marbre_g", .01)
    u0, u1 = us(X0, X1); b_(u0, u1, 0, .02, zf, MUR, "mur"); corniche(u0, u1); [pil(US(x)) for x in (9.9, 14.1)]
    for a, b in VT:
        u0, u1 = us(a, b); um = (u0 + u1) / 2; b_(u0 - .10, u0, 0, .09, .75, zf, "vert"); b_(u1, u1 + .10, 0, .09, .75, zf, "vert"); b_(u0 - .1, u1 + .1, 0, .09, zf - .02, zf + .10, "vert"); b_(u0, u1, -.22, -.20, .75, zf, "vitre_s")
        n = 11; plis(u0 + .02, u1 - .02, .80, 3.34, -.02, "voile", 26, .035); TB_ = tube([(u0, .0, 3.36), (u1, .0, 3.36)], .022, "or")
        for s, q in ((1, u0 - .12), (-1, u1 + .12)): plis(*(sorted((q, q + s * .92))), .12, 4.18, .24, "velours", 7, .07, .02, .46 * s); tube([(q + s * .02, -.36, 1.62), (q + s * .30, -.40, 1.50), (q + s * .50, -.34, 1.56)], .03, "or")
        b_(u0 - .32, u1 + .32, .06, .34, 4.14, 4.40, "nuit", .02); b_(u0 - .36, u1 + .36, .04, .38, 4.38, 4.44, "or"); b_(u0 - .32, u1 + .32, .33, .36, 4.14, 4.17, "or"); rais(um, 4.17, .04, .22, 9, .12, math.pi - .12, .02, .35, "or", .015)
    a, b = us(*PO); b_(a - .12, a, 0, .09, 0, zf, "vert"); b_(b, b + .12, 0, .09, 0, zf, "vert"); b_(a, b, -.20, -.18, .5, 3.72, "vitre_s"); plis(a + .28, b - .28, .54, 2.55, -.06, "voile", 12, .03); b_(a - .1, b + .1, 0, .08, zf - .02, zf + .08, "vert"); tube([(US(XM) + .78, .0, 1.05), (US(XM) + .78, -.10, 1.10), (US(XM) + .78, -.10, 1.65), (US(XM) + .78, .0, 1.70)], .03, "or")
    TR(XM + .85, Y1 - .16, [(.0, 3.02), (.10, 2.99), (.11, 3.10), (.05, 3.20), (0, 3.21)], "or", 16)      # la clochette
contre("s", sud); [setattr(o, "visible_shadow", False) for o in G["sud"] if o.data and getattr(o.data, "materials", None) and o.data.materials[0].name in ("voile", "vitre_s")]

# ─── LE PLAFOND : trois marches, la gorge éclairée, le soleil de la mosaïque renvoyé en or, et le lustre à pans ───
groupe("plafond"); marche = ((0.0, 5.06), (.85, 5.20), (1.30, 5.34), (1.75, PF))
def anneau_r(m0, m1, z0, z1, m): xa, xb, ya, yb_ = X0 + m0, X1 - m0, Y0 + m0, Y1 - m0; e = m1 - m0; [B(*q, z0, z1, m) for q in ((xa, xb, ya, ya + e), (xa, xb, yb_ - e, yb_), (xa, xa + e, ya + e, yb_ - e), (xb - e, xb, ya + e, yb_ - e))]
for i, (r, z) in enumerate(marche[:3]): anneau_r(r - (.3 if i == 0 else 0), marche[i + 1][0], z, PF + .1, "plafond"); anneau_r(marche[i + 1][0] - .035, marche[i + 1][0] + .005, z - .012, z + .02, "or")
anneau_r(1.76, 1.86, PF - .10, PF - .03, "gorge"); B(X0 + 1.7, X1 - 1.7, Y0 + 1.7, Y1 - 1.7, PF, PF + .1, "plafond_b"); LU = (12, 12.0)
for i in range(32):      # les rayons, longs et courts, du lustre au bord : le soleil du sol, en face de lui
    a = TAU * i / 32; c, s = math.cos(a), math.sin(a); lm = min(8.0 / max(1e-6, abs(c)), 4.0 / max(1e-6, abs(s))); r1 = lm - .12 if i % 2 == 0 else min(lm - .12, 2.9); e = .055 if i % 2 == 0 else .03; bm = bmesh.new(); bm.faces.new([bm.verts.new((LU[0] + c * r - s * w, H - (LU[1] + s * r + c * w), PF - .006)) for r, w in ((1.25, -.02), (1.25, .02), (r1, e), (r1, -e))]); lie(bm, "or")
TR(*LU, [(1.18, PF), (1.18, PF - .05), (1.02, PF - .05), (1.02, PF - .10), (.52, PF - .10), (.52, PF - .16), (.12, PF - .20), (0, PF - .20)], "or", 48); CY(*LU, 4.30, PF - .1, .035, "laiton", 12)
for r, z0, z1, n in ((1.05, 4.30, 4.78, 20), (.74, 3.98, 4.44, 14), (.42, 3.68, 4.12, 8)):      # le lustre : trois couronnes de plaques de verre, étagées comme une robe
    for i in range(n): a = TAU * i / n; pose(la(LU[0] + r * math.cos(a), LU[1] - r * math.sin(a), a + math.pi / 2), lambda: boite(-math.pi * r / n * .84, math.pi * r / n * .84, -.018, .018, z0, z1, "pans", .01))
    for z, e in ((z0 + .02, .018), (z1 - .02, .026)): TB([(LU[0] + (r + .03) * math.cos(TAU * i / 40), LU[1] + (r + .03) * math.sin(TAU * i / 40), z) for i in range(40)], e, "laiton", True)
    [TB([(LU[0], LU[1], z1 + .14), (LU[0] + r * math.cos(TAU * i / 4 + .4), LU[1] + r * math.sin(TAU * i / 4 + .4), z1)], .016, "laiton") for i in range(4)]
TR(*LU, [(0, 3.52), (.07, 3.58), (.10, 3.66), (.05, 3.74), (.03, 3.9)], "or", 16)
for i in range(3): [setattr(o, "matrix_world", Matrix.Translation((0, 0, .56)) @ o.matrix_world) for o in G[f"dome{i}"]]      # vus du dessus, les dômes sont baissés sur des têtes d'enfant ; ici, à leur vraie hauteur
bpy.context.view_layer.update()

# ─── CE QU'ON REND ───────────────────────────────────────────────────────────
HDV = open(os.path.join(ICI, "hdv_yeux.py"), encoding="utf8").read(); PL["REGARDS"] = {"salle": PL["REGARD"]}; reste = quoi if quoi != "essai" else "un"
def _eclaire(lieu, passe):
    nuit = passe == "nuit"; lumiere(passe); [(bpy.data.objects.remove(o, do_unlink=True), LJ.remove(o)) for o in [o for o in LJ if o.data.type == 'AREA' or (o.data.type == 'POINT' and abs(o.location.z - 4.2) < .01)]]
    for o in LJ:
        if o.data.type == 'POINT': o.data.energy *= .45 if nuit else .7      # sous un plafond, tout revient
    lum('AREA', XM, 12, 5.0, 105 if nuit else 330, (1.0, .80, .56) if nuit else (1.0, .97, .92), shape='RECTANGLE', size=15, size_y=8); lum('POINT', *LU, 3.3, 130 if nuit else 40, (1.0, .78, .50), shadow_soft_size=.5)
    for y in yb: lum('POINT', X0 + .7, y, 2.9, 34 if nuit else 6, (1.0, .76, .48), shadow_soft_size=.2)
    for y in yc[:2]: lum('POINT', X1 - .7, y + 1.1, 3.3, 30 if nuit else 5, (1.0, .76, .48), shadow_soft_size=.2)
    for a, b in VT: o = lum('AREA', (a + b) / 2, Y1 + .9, 2.4, 5 if nuit else 70, (.5, .62, 1.0) if nuit else (.93, .97, 1.0), shape='RECTANGLE', size=4.6, size_y=3.2); o.rotation_euler = (math.pi / 2, 0, 0)      # le jour de la rue, à travers le voilage
i0, i1 = HDV.index("def eclaire(lieu, passe):"), HDV.index("sc.render.film_transparent = False"); HDV = HDV[:i0] + "eclaire = _eclaire\n" + HDV[i1:]; HDV = HDV.replace('FAUX = (', 'FAUX = ("cotes", "muret", "rue", "fauteuils_", "coussin_", ', 1)
sc.render.pixel_aspect_x = 1.0
_ht = lambda o: max((o.matrix_world @ Vector(c)).z for c in o.bound_box); _nm = lambda o: o.data.materials[0].name if o.data.materials else ""
SOCLE = lambda o: (_ht(o) < .47 and _nm(o) == "blanc") or _ht(o) < .08      # le pied ne tourne pas : lui reste dans l'image
mat("p_cape", "#f2c3d2", .7); mat("p_ourlet", "#d58ca6", .7); mat("laine_t", "#f6f0e4", .9); mat("laine_p", "#f3e6de", .9); mat("laine_c", "#fbf3ee", .95); mat("blanc_m", "#ffffff", .6); mat("fer_f", "#dfe6ea", .3); mat("noir_n", "#2a1c22", .3); mat("p_rose", "#d9527e", .5)
if quoi == "fauteuil":      # CE QUE LE JEU POSE LUI-MÊME, en triangles, par matière, pour `mobilier` (nefMonde.js). Le siège : sans son pied, centré, face à la glace. Le reste est bâti à l'origine, devant = −y : la cape, la serviette, la mousse, les papillotes, les ciseaux, le pinceau, et Pompon en morceaux (la tête tourne, la queue remue, la laine prend la teinte du dernier client).
    NOM = {"nickel": "fer_n", "cuir": "laine_cuir"}; mat("fer_n", "#d9dcdf"); mat("laine_cuir", "#e6c795")
    def nappe(R, m, n=44, plis=0.0):      # une étoffe pendue autour d'un corps : [hauteur, avancée, demi-largeur, demi-profondeur]
        bm = bmesh.new(); av = None
        for k, (z, c, rx, ry) in enumerate(R):
            e = plis * (k / (len(R) - 1)) ** 1.5; L = [bm.verts.new((rx * math.sin(TAU * i / n) * (1 + e * math.sin(i * TAU / n * 9)), -c - ry * math.cos(TAU * i / n) * (1 + e * math.sin(i * TAU / n * 9 + 1)), z)) for i in range(n)]
            if av: [bm.faces.new((av[i], av[(i + 1) % n], L[(i + 1) % n], L[i])) for i in range(n)]
            av = L
        return lie(bm, m, lisse=True)
    def frise(o, k=.10, f=26):      # la laine d'un caniche, la mousse : une boule bosselée
        for v in o.data.vertices: q = v.co.copy(); d = v.normal.copy(); v.co = q + d * k * max(o.dimensions) * .5 * (math.sin(q.x * f * 2.1 + q.z * f) * math.sin(q.y * f * 1.9 - q.x * f) + .6 * math.sin(q.z * f * 2.3 + q.y * f * 1.3))
        return o
    CAPE = [(1.350, -.10, .082, .080), (1.325, -.10, .125, .115), (1.275, -.09, .235, .165), (1.17, -.06, .300, .215), (1.04, .00, .335, .300), (.95, .07, .350, .385), (.86, .10, .360, .425), (.76, .11, .368, .445), (.66, .11, .374, .455)]
    groupe("cape"); nappe(CAPE, "p_cape", plis=.045); nappe([(.665, .11, .380, .461), (.625, .11, .384, .466)], "p_ourlet", plis=.045); tube([(.10 * math.sin(TAU * i / 20), .10 - .095 * math.cos(TAU * i / 20), 1.348) for i in range(20)], .016, "p_ourlet", True)
    groupe("bavette"); nappe(CAPE[:5], "p_cape", plis=.02); tube([(.10 * math.sin(TAU * i / 20), .10 - .095 * math.cos(TAU * i / 20), 1.348) for i in range(20)], .016, "p_ourlet", True)
    groupe("turban"); boule(0, .035, .395, .30, "laine_t", (1.04, .98, .80), 18)      # la serviette nouée : elle cache les cheveux et laisse le visage
    for j in range(6): a = -.55 + j * .22; tube([(.305 * math.sin(TAU * i / 26) * (1 - abs(a) * .28), .035 - .292 * math.cos(TAU * i / 26) * (1 - abs(a) * .28), .405 + a * .30 + .075 * math.sin(TAU * i / 26 + .4)) for i in range(26)], .040, "laine_t", True, 3)
    boule(.03, -.255, .485, .085, "laine_t", (1.25, .7, .9), 12); tube([(.05, -.27, .47), (.13, -.27, .39), (.17, -.24, .30)], .036, "laine_t", res=3)
    groupe("mousse"); g = random.Random(4)
    for i in range(34): a = i * 2.39996; r = .30 * math.sqrt((i + .5) / 34); z = .30 + math.sqrt(max(0, .31 ** 2 - r * r)); boule(r * math.cos(a) * 1.02, .03 + r * math.sin(a), z, g.uniform(.055, .098), "blanc_m", n=8)
    groupe("papillotes")
    for i in range(15):
        a = -1.75 + 3.5 * (i % 5) / 4 + (.35 if i // 5 == 1 else 0); r = (.20, .275, .30)[i // 5]; z = (.60, .50, .37)[i // 5]; a += math.pi; x, y = r * math.sin(a), .02 + r * -math.cos(a) * -1; pose(Matrix.Translation((x, y, z)) @ Matrix.Rotation(math.atan2(y - .02, x) + math.pi / 2, 4, 'Z') @ Matrix.Rotation((.95, .45, .1)[i // 5], 4, 'X'), lambda: (boite(-.055, .055, -.012, .012, -.085, .085, "fer_f", .006), boite(-.058, .058, -.018, .018, -.095, -.075, "fer_f", .004)))
    groupe("lame"); bm = bmesh.new(); q_ = [[bm.verts.new((x, y, z)) for x, z in ((-.012, -.02), (.020, -.02), (.016, .12), (.0, .185), (-.010, .12))] for y in (-.004, .004)]; bm.faces.new(q_[0]); bm.faces.new(q_[1][::-1]); [bm.faces.new((q_[0][i], q_[0][(i + 1) % 5], q_[1][(i + 1) % 5], q_[1][i])) for i in range(5)]; lie(bm, "fer_n"); tube([(.004, 0, -.02), (.018, 0, -.07)], .008, "or"); tube([(.030 + .026 * math.cos(TAU * i / 16), 0, -.095 + .032 * math.sin(TAU * i / 16)) for i in range(16)], .008, "or", True)
    groupe("pinceau"); cyl(0, 0, -.12, .06, .011, "p_rose", 10); cyl(0, 0, .06, .085, .018, "or", 12); boule(0, 0, .125, .036, "laine_t", (1, .55, 1.35), 10)
    groupe("chien"); boule(0, .03, .24, .150, "laine_p", (1, 1.22, 1.02), 14); [cyl(s * .07, -.10, .02, .22, .030, "laine_p", 12) for s in (-1, 1)]; [boule(s * .105, .09, .13, .090, "laine_p", (.8, 1.2, 1.1), 10) for s in (-1, 1)]; tube([(0, -.10, .30), (0, -.13, .44)], .062, "laine_p", res=4); tube([(.078 * math.cos(TAU * i / 18), -.122 + .078 * math.sin(TAU * i / 18), .405) for i in range(18)], .016, "p_rose", True); boule(0, -.205, .385, .018, "or")
    groupe("chien_l"); frise(boule(0, -.09, .295, .150, "laine_c", (1.05, .95, 1.05), 18), .09, 30); [frise(boule(s * .072, -.115, .050, .056, "laine_c", n=12), .10, 60) for s in (-1, 1)]; [frise(boule(s * .115, -.02, .045, .052, "laine_c", n=12), .10, 60) for s in (-1, 1)]
    groupe("chien_t"); boule(0, -.02, .065, .108, "laine_p", (1, 1.02, .98), 14); boule(0, -.135, .035, .050, "laine_p", (.95, 1.45, .82), 12); boule(0, -.205, .050, .022, "noir_n", (1.2, .8, .9), 10); [boule(s * .046, -.112, .095, .0175, "noir_n", (1, .7, 1.25), 10) for s in (-1, 1)]
    groupe("chien_tl"); frise(boule(0, .005, .205, .118, "laine_c", (1.05, 1, .92), 18), .09, 34); [frise(boule(s * .132, .01, .035, .080, "laine_c", (.72, .95, 1.30), 14), .09, 44) for s in (-1, 1)]
    groupe("chien_q"); tube([(0, 0, 0), (0, .05, .10), (0, .06, .17)], .017, "laine_p"); frise(boule(0, .062, .215, .062, "laine_c", n=14), .10, 52)
    bpy.context.view_layer.update(); META = {}
    for n in ("fauteuil", "cape", "bavette", "turban", "mousse", "papillotes", "lame", "pinceau", "chien", "chien_l", "chien_t", "chien_tl", "chien_q"):
        Q = {}; p0 = PL["POSTES"][0]
        for o in G[n]:
            if n == "fauteuil" and SOCLE(o): continue
            for q in o.modifiers:
                if q.type == 'BEVEL': q.segments = 2
            ev = o.evaluated_get(bpy.context.evaluated_depsgraph_get()); me = ev.to_mesh(); me.calc_loop_triangles(); w = o.matrix_world; m = _re.sub(r"\.\d+$", "", _nm(o)); v = [((w @ v.co).x - p0["x"], H - (w @ v.co).y - p0["y"], (w @ v.co).z) if n == "fauteuil" else ((w @ v.co).x, -(w @ v.co).y, (w @ v.co).z) for v in me.vertices]; q = Q.setdefault(NOM.get(m, m), [[], []]); n0 = len(q[0]); q[0] += v; q[1] += [i + n0 for t in me.loop_triangles for i in t.vertices]; ev.to_mesh_clear()
        META[n] = [{"v": [int(round(c * 1000)) for v in q[0] for c in v], "t": q[1], "m": m, "l": 1} for m, q in Q.items()]; print("MOBILIER", n, sum(len(q["t"]) // 3 for q in META[n]), "triangles")
    json.dump(META, open(os.path.join(OUT, "mobilier.json"), "w")); print("MOBILIER OK"); sys.exit(0)
if quoi == "maille": [G["fauteuil"].remove(o) for o in list(G["fauteuil"]) if not SOCLE(o)]; [G["fauteuils_"].remove(o) for o in list(G["fauteuils_"]) if not SOCLE(o)]; HDV = HDV.replace('"fauteuils_", ', "", 1)
else: HDV = HDV.replace('"fauteuils_", ', "", 1)
if quoi in ("maille",): [setattr(o, "hide_render", False) for L in G.values() for o in L]
APRES = "[(setattr(o, 'visible_camera', False), setattr(o, 'visible_glossy', False)) for g_ in ('fauteuil', 'fauteuils_') for o in G[g_] if not SOCLE(o)]\n"
HDV = HDV.replace("sc.render.film_transparent = False\n", "sc.render.film_transparent = False\n" + (APRES if quoi != "maille" else ""), 1)
exec(compile(HDV, "hdv_yeux.py", "exec"))
