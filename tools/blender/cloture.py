"""
 cloture.py — LA CLÔTURE DU CHŒUR, SES CINQ SCÈNES SCULPTÉES (2026-12-26)
 Guillaume : « peindre quelques statues avec parcimonie […] prendre le modèle de la nouvelle Notre-Dame de Paris », maquette approuvée. Au dos des stalles du nord, on longeait un grand panneau de bois vide.
 LE MODÈLE : la clôture de Notre-Dame, pierre peinte et dorée ; au nord, quatorze scènes de la Visitation au jardin des Oliviers, hautes de 1,45 m (notice PM75000695 de la base Palissy). J'en garde cinq, dans
 son ordre : la Nativité, l'Adoration des mages, le Baptême, l'Entrée à Jérusalem, la Cène. La notice ne dit rien des poses : elles viennent de l'usage du XIVe et du XVe siècle (le mage qui s'agenouille
 a ôté sa couronne, l'eau du Jourdain monte à la taille du Christ, Judas est seul de l'autre côté de la table et sans personne à ses côtés).
 AU NORD SEULEMENT : au sud, les stalles sont basses et le chœur se voit du bas-côté ; une clôture le boucherait.
 COMMENT : les mêmes outils que `statues.py` (un champ de distances par personnage, openvdb), plus deux plis du corps : à genoux, assis. Deux finesses : `h` pour les images, `b` pour le volume du jeu.
 USAGE : blender -b -P tools/blender/cloture.py -- <dossier st> [scène,…]     écrit <dossier>/cloture-<scène>.npz
 REPÈRE d'une scène : x de −1,3 à 1,3, le sol en z = 0, un homme debout fait 1,95 ; tourné vers −Y. `tour` : +90 = vers la droite de qui regarde.
"""
import sys, os, math, numpy as np, bpy
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from statues import Bloc, cap, ell, pave, fil, courbe, rot, corps, tete, bras, aile, objet, reduit, PEAU, ROBE, MANT, OR, CHEV, f4
NOMS = ["p_chair", "p_brun", "p_or", "p_blanc", "p_azur", "p_rouge", "p_vert", "p_ocre", "p_gris", "p_eau"]; I = {n[2:]: i for i, n in enumerate(NOMS)}
BOIS, LIN = 6, 7
# ─── LES PERSONNAGES ─────────────────────────────────────────────────────────
def plie(v, pose):      # la figure debout se plie le long de son axe : à genoux, les jambes partent derrière ; assise, les cuisses viennent devant
    if not pose: return v
    z0, etapes = {"genou": (.66, [(.20, 90), (9, 0)]), "assis": (.98, [(.11, -90), (.26, 0), (.11, 90), (9, 0)])}[pose]; o = v.copy(); v = v.copy(); f_ = np.clip(.25 + v[:, 2] / .30, .25, 1) ** .6 if pose == "genou" else np.ones(len(v)); v[:, 0] *= f_; v[:, 1] *= f_; o[:, 0] = v[:, 0]; s = z0 - v[:, 2]; bas = s > 0; y, z, phi, s0 = 0.0, z0, 0.0, 0.0
    for a, b in etapes:      # (rayon, angle) pour un coude, (longueur, 0) pour un droit
        L = a * math.radians(abs(b)) if b else a; k = bas & (s >= s0) & (s < s0 + L); u = s[k] - s0; e = np.sign(b)
        if b: p = phi + e * u / a; Y, Z_ = y + e * a * (math.cos(phi) - np.cos(p)), z + e * a * (math.sin(phi) - np.sin(p)); f = (y + e * a * (math.cos(phi) - math.cos(phi + math.radians(b))), z + e * a * (math.sin(phi) - math.sin(phi + math.radians(b))), phi + math.radians(b))
        else: p = np.full(len(u), phi); Y, Z_ = y + u * math.sin(phi), z - u * math.cos(phi); f = (y + L * math.sin(phi), z - L * math.cos(phi), phi)
        c = v[k, 1] * (1 - .38 * np.abs(np.sin(p))); o[k, 1] = Y + c * np.cos(p); o[k, 2] = Z_ + c * np.sin(p); (y, z, phi), s0 = f, s0 + L
    o[:, 2] -= o[:, 2].min(); return o
GESTES = {      # le coude, la main, où pointent les doigts ; pour le bras gauche, l'autre en miroir
    "repos": ((.215, .0, 1.17), (.13, -.17, 1.07), (-.4, -.6, -.1), "tient"), "prie": ((.205, -.06, 1.17), (.024, -.245, 1.29), (0, -.30, 1), "ouvert"), "offre": ((.20, -.10, 1.16), (.075, -.33, 1.22), (-.2, -1, .2), "tient"),
    "montre": ((.29, -.06, 1.45), (.35, -.12, 1.72), (.25, -.1, 1), "benit"), "benit": ((.235, -.05, 1.20), (.16, -.24, 1.42), (0, -.15, 1), "benit"), "tend": ((.19, -.20, 1.36), (.10, -.46, 1.42), (0, -1, .1), "ouvert"),
    "verse": ((.24, -.20, 1.52), (.15, -.44, 1.74), (0, -1, -.1), "tient"), "coeur": ((.22, -.02, 1.18), (.02, -.17, 1.33), (-1, -.1, .2), "ouvert"), "table": ((.22, -.10, 1.18), (.12, -.30, 1.13), (-.3, -1, 0), "ouvert") }
def perso(robe, mant, chev="brun", G="repos", D="repos", pose=None, style="B", tete_="court", barbe=None, coiffe=None, femme=False, cote=1, graine=1.0, tourne=(.05, 0, 0), nimbe=0, avec=None, sway=.03):
    """ Rend [(sommets, triangles, matières)]. `nimbe` 1 : un disque d'or ; 2 : avec la croix, le Christ seul. `avec(B)` : ce qu'on tient. """
    o = dict(style=style, cote=cote, graine=graine, sway=sway, femme=femme, chev=tete_, tourne=tourne, sourire=.3, h=.0125, ht=.0062, **({"barbe": barbe} if barbe else {}), **({"coiffe": coiffe} if coiffe else {})); ep = -.42 * sway * cote; C = {PEAU: I["chair"], ROBE: I[robe], MANT: I[mant], OR: I["or"], CHEV: I[chev], BOIS: I["brun"], LIN: I["blanc"]}
    B = corps(o); A = Bloc((-.62, -.72, .55), (.62, .32, 2.05), .0105)
    for s, g in ((1, G), (-1, D)): c, m, d, q = GESTES[g]; bras(A, (ep + s * .148, .005, 1.440), (ep + s * c[0], c[1], c[2]), (ep + s * m[0], m[1], m[2]), m=MANT if style != "N" else ROBE, geste=q, vers=(s * d[0], d[1], d[2]))
    if avec: avec(A)
    T = tete(o); R = rot(*tourne); k = []
    for b, f in ((B, None), (A, None), (T, lambda v: 1.07 * v.astype(float) @ R.T + np.array([ep, -.004, 1.735]))): v, t, m = b.maille(0.0); k.append(((f(v) if f else v).astype(float), t, m))
    if nimbe:
        N = Bloc((-.24, .05, -.24), (.24, .20, .24), .006); disque = lambda r, e: (lambda X, Y, Z: np.maximum(np.sqrt(X * X + Z * Z) - r, np.abs(Y - .125) - e), (-r, .10, -r), (r, .15, r)); N.mele(disque(.205, .011), .003, OR); N.mele((lambda X, Y, Z: np.maximum(np.abs(np.sqrt(X * X + Z * Z) - .196) - .010, np.abs(Y - .118) - .013), (-.22, .09, -.22), (.22, .15, .22)), .003, OR)
        if nimbe == 2: [N.mele(pave((x, .112, z), (a, .010, b), None, .003), .002, ROBE) for x, z, a, b in ((-.125, .02, .055, .024), (.125, .02, .055, .024), (0, .145, .024, .055))]
        v, t, m = N.maille(0.0); k.append((v.astype(float) @ R.T + np.array([ep, .0, 1.765]), t, np.where(m == ROBE, 99, m)))
    n = np.cumsum([0] + [len(v) for v, _, _ in k]); V = plie(np.concatenate([v for v, _, _ in k]), pose); num = np.array([I["rouge"] if q == 99 else C.get(q, I["or"]) for q in range(100)], np.uint8)      # d'un bloc : le pli recale le sol sur les pieds
    return [(V[a:b], t, num[m]) for a, b, (_, t, m) in zip(n, n[1:], k)]
def met(L, x=0, y=0, z=0, tour=0, k=1.0, penche=0):      # pose une figure dans la scène
    R = rot(0, 0, math.radians(tour)) @ rot(math.radians(penche)); return [((v * k) @ R.T + np.array([x, y, z]), t, m) for v, t, m in L]
def objetB(lo, hi, h, f): B = Bloc(lo, hi, h); f(B); v, t, m = B.maille(0.0); return [(v.astype(float), t, m)]      # un accessoire : ses matières sont déjà des numéros de NOMS
# ─── LES BÊTES ET LES CHOSES ─────────────────────────────────────────────────
c_ = I
def ane(gris="gris", boeuf=False):      # tourné vers +X ; le garrot à 1,05
    g = c_[gris]
    def f(B):
        B.mele(cap((-.42, 0, .84), (.34, 0, .86), .215, .20), .03, g); B.mele(ell((-.02, 0, .76), (.36, .20, .19)), .06, g); B.mele(cap((.34, 0, .90), (.66, 0, 1.22), .150, .105), .08, g)
        if not boeuf: B.mele(cap((.68, 0, 1.27), (.93, 0, 1.03), .100, .062), .05, g); B.mele(ell((.94, 0, 1.02), (.066, .062, .058)), .03, c_["blanc"]); [B.mele(cap((.62, s * .055, 1.33), (.55, s * .110, 1.60), .034, .013), .02, g) for s in (-1, 1)]; fil(B, courbe([(.62, 0, 1.40), (.48, 0, 1.24), (.34, 0, 1.08)], 6), .034, .02, c_["brun"])
        else: B.mele(cap((.68, 0, 1.25), (.90, 0, 1.06), .120, .085), .05, g); B.mele(ell((.92, 0, 1.04), (.075, .082, .062)), .03, c_["chair"]); [fil(B, courbe([(.62, s * .08, 1.36), (.63, s * .20, 1.42), (.70, s * .22, 1.56)], 6), .028, .01, c_["blanc"], .009) for s in (-1, 1)]; [B.mele(ell((.58, s * .15, 1.30), (.030, .075, .040)), .02, g) for s in (-1, 1)]
        [B.mele(ell((.76, s * .078, 1.225), (.018, .012, .014)), .003, c_["brun"]) for s in (-1, 1)]
        for x, d, s in ((.30, .10, -1), (.24, -.05, 1), (-.40, .04, 1), (-.46, -.08, -1)): B.mele(cap((x, s * .11, .74), (x + d * .4, s * .11, .40), .090, .052), .05, g); B.mele(cap((x + d * .4, s * .11, .40), (x + d, s * .11, .07), .046, .036), .02, g); B.mele(cap((x + d, s * .11, .07), (x + d + .015, s * .11, .02), .046, .054), .01, c_["brun"])
        fil(B, courbe([(-.60, 0, .96), (-.72, 0, .82), (-.70, 0, .48)], 6), .026, .02, g, .018); B.mele(ell((-.70, 0, .42), (.036, .036, .09)), .02, c_["brun"])
    return objetB((-.85, -.36, -.02), (1.08, .36, 1.70), .0125, f)
def creche():      # la mangeoire de bois, la paille, l'Enfant emmailloté, son nimbe
    def f(B):
        for z in (.40, .52, .64): B.mele(pave((0, -.15, z), (.36, .022, .048), None, .01), .004, c_["brun"])
        B.mele(pave((0, .02, .56), (.33, .15, .10), None, .02), .01, c_["ocre"]); [B.mele(cap((x, -.17, .0), (-x * .82, -.17, .44), .030), .008, c_["brun"]) for x in (-.30, .30)]; rng = np.random.default_rng(5); [B.mele(cap((x, -.05 + rng.uniform(-.1, .1), .70), (x + rng.uniform(-.05, .05), -.19, .62 + rng.uniform(-.06, .05)), .010, .005), .008, c_["ocre"]) for x in np.linspace(-.32, .32, 17)]
        B.mele(cap((-.12, -.03, .74), (.20, -.03, .71), .088, .056), .02, c_["blanc"]); [fil(B, [(x + .03 * t, -.03 - .092 * math.cos(t), .735 + .080 * math.sin(t)) for t in np.linspace(-1.2, 2.2, 11)], .009, .004, c_["or"]) for x in (-.08, .0, .08, .15)]; B.mele(ell((-.235, -.04, .765), (.072, .068, .074)), .01, c_["chair"]); B.mele(ell((-.255, -.015, .785), (.070, .066, .068)), .003, c_["ocre"])
        B.mele((lambda X, Y, Z: np.maximum(np.sqrt((X + .27) ** 2 + (Z - .79) ** 2) - .145, np.abs(Y - .06) - .012), (-.42, .03, .64), (-.12, .09, .94)), .003, c_["or"])
    return objetB((-.45, -.30, -.02), (.45, .24, 1.0), .0085, f)
def etoile(x, z, r=.15, comete=0): return objetB((x - .5, .10, z - .5), (x + .5, .30, z + .5), .008, lambda B: [B.mele(cap((x, .22, z), (x + math.cos(t) * r * (1 if i % 2 else .58), .225, z + math.sin(t) * r * (1 if i % 2 else .58)), .030, .005), .012, c_["or"]) for i, t in enumerate(np.linspace(0, 2 * math.pi, 17)[:-1])] + ([fil(B, courbe([(x, .22, z), (x - .2, .23, z + .08), (x - .42, .23, z + .06)], 6), .026, .01, c_["or"], .005)] if comete else []))
def rocher(x, l, h, graine=1): return objetB((x - l * 1.3, -.34, -.03), (x + l * 1.3, .30, h + .1), .014, lambda B: [B.mele(ell((x + l * a, b, h * c), (l * .62, .22, h * d)), .03, c_["ocre"]) for a, b, c, d in ((0, 0, .38, .60), (-.45, -.06, .22, .46), (.45, -.03, .20, .42), (.1, .1, .5, .48))])
def trone(l=.34): return objetB((-.55, -.30, -.02), (.55, .42, 1.75), .012, lambda B: (B.mele(pave((0, .14, .24), (l, .24, .25), None, .02), .01, c_["blanc"]), B.mele(pave((0, .33, .80), (l, .035, .80), None, .02), .01, c_["blanc"]), [B.mele(cap((s * l, .31, .5), (s * l, .31, 1.66), .034), .01, c_["or"]) for s in (-1, 1)], [B.mele(ell((s * l, .31, 1.70), (.05, .05, .05)), .01, c_["or"]) for s in (-1, 1)], B.mele(pave((0, .10, .50), (l + .04, .26, .035), None, .015), .008, c_["rouge"])))
def eau():      # le Jourdain monte en montagne autour du Christ, comme dans les reliefs gothiques ; il descend de part et d'autre
    def tas(X, Y, Z): a = np.arctan2(X, -Y); r = np.sqrt((X / 1.18) ** 2 + Y ** 2); R = np.interp(Z, [0, .15, .5, .85, 1.0], [.47, .40, .33, .29, .25]); return (r - R - .014 * np.abs(np.sin(Z * 23 + 1.7 * np.sin(2.5 * a) + .8 * np.sin(4 * a + 1))) ** .8) * .75 + np.maximum(0, Z - .96 - .05 * np.sin(4 * a)) * .9
    return objetB((-1.25, -.44, -.03), (1.25, .40, 1.12), .0125, lambda B: (B.mele((tas, (-.62, -.42, 0), (.62, .40, 1.05)), .01, c_["eau"]), [B.mele(ell((x, -.02, .02), (.50, .26 + .02 * i, .075)), .05, c_["eau"]) for i, x in enumerate((-.70, .70))], [fil(B, courbe([(s * (.42 + .10 * i), -.26, .13 - .025 * i), (s * (.62 + .10 * i), -.27, .085), (s * (.86 + .09 * i), -.25, .105 - .02 * i), (s * 1.12, -.22, .07)], 6), .009, .010, c_["blanc"]) for s in (-1, 1) for i in range(3)]))
def torse():      # le Christ au Jourdain : le torse nu ; le reste est dans l'eau
    p = c_["chair"]
    def f(B):
        B.mele(cap((0, .0, .70), (0, -.005, 1.05), .155, .125), .05, p); B.mele(ell((0, .0, 1.30), (.178, .108, .185)), .06, p); [B.mele(ell((s * .080, -.070, 1.350), (.085, .045, .060)), .03, p) for s in (-1, 1)]; [B.mele(ell((s * .160, .005, 1.445), (.070, .066, .062)), .05, p) for s in (-1, 1)]; B.mele(cap((0, .012, 1.46), (0, .015, 1.64), .062, .052), .05, p); fil(B, [(0, -.112, 1.40), (0, -.118, 1.24), (0, -.112, 1.05)], .006, .012, p, None, True); [fil(B, courbe([(s * .02, -.118, 1.215), (s * .08, -.108, 1.175), (s * .125, -.070, 1.10)], 5), .006, .012, p, None, True) for s in (-1, 1)]
        B.mele((lambda X, Y, Z: np.maximum(np.sqrt((X / .185) ** 2 + (Y / .155) ** 2) * .16 - .16 - .010 * np.abs(np.sin(9 * np.arctan2(X, -Y) + 6 * Z)), np.abs(Z - .92) - .10), (-.22, -.20, .80), (.22, .20, 1.04)), .008, c_["blanc"])
        for s, m in ((-1, (-.045, -.235, 1.36)), (1, (.045, -.225, 1.33))): c = (s * .235, -.045, 1.16); B.mele(cap((s * .175, .005, 1.430), c, .054, .044), .03, p); B.mele(cap(c, m, .043, .030), .02, p); B.mele(cap(m, np.array(m) + [-s * .022, -.012, .085], .030, .018), .01, p)
    return objetB((-.36, -.36, .60), (.36, .24, 1.72), .0085, f)
def colombe(x, z): return objetB((x - .3, -.12, z - .55), (x + .3, .28, z + .22), .0075, lambda B: (B.mele(ell((x, .10, z), (.045, .045, .085)), .01, c_["blanc"]), B.mele(ell((x, .08, z - .095), (.030, .030, .034)), .012, c_["blanc"]), B.mele(cap((x, .06, z - .12), (x, .045, z - .145), .010, .003), .004, c_["or"]), [B.mele(cap((x + s * .02, .12, z + .01 + .012 * i), (x + s * (.20 - .035 * i), .14, z + .06 + .035 * i), .030, .010), .012, c_["blanc"]) for s in (-1, 1) for i in range(3)], [B.mele(cap((x + d * .2, .11, z + .08), (x + d, .13, z + .16), .020, .010), .01, c_["blanc"]) for d in (-.05, 0, .05)], [B.mele(cap((x + d * .35, .18, z - .13), (x + d, .20, z - .40), .010, .003), .003, c_["or"]) for d in (-.12, -.04, .04, .12)]))
def ailes(k=.70):      # celles du grand ange de `statues.py`, en petit, l'épaule à sa place
    B = Bloc((-.86, .0, .45), (.86, .42, 1.98), .0125); [aile(B, q) for q in (-1, 1)]; v, t, m = B.maille(0.0); return [((v - [0, .12, 1.45]) * k + [0, .15, 1.45], t, np.where(m == CHEV, I["blanc"], I["or"]).astype(np.uint8))]
def couronne(x, y): return objetB((x - .16, y - .16, -.02), (x + .16, y + .16, .22), .0075, lambda B: (B.mele((lambda X, Y, Z: np.maximum(np.abs(np.sqrt((X - x) ** 2 + (Y - y) ** 2) - .095) - .010, np.abs(Z - .05) - .045), (x - .12, y - .12, 0), (x + .12, y + .12, .10)), .003, c_["or"]), [B.mele(cap((x + .095 * math.cos(t), y + .095 * math.sin(t), .09), (x + .10 * math.cos(t), y + .10 * math.sin(t), .145), .016, .010), .006, c_["or"]) for t in np.linspace(0, 6.2832, 9)[:-1]]))
def manteau(x, l): return objetB((x - l - .08, -.42, -.02), (x + l + .08, .12, .12), .0105, lambda B: B.mele((lambda X, Y, Z: np.maximum(np.abs(Z - .022 - .014 * np.sin(X * 26 + 2 * np.sin(Y * 12))) - .012, np.maximum(np.abs(X - x) - l - .03 * np.sin(Y * 22), np.abs(Y + .16) - .19 - .02 * np.sin(X * 17))) * .7, (x - l - .05, -.40, -.01), (x + l + .05, .08, .09)), .004, c_["rouge"]))      # l'étoffe jetée sous les pas de l'âne
def porte():      # Jérusalem : une tour crénelée, sa porte ouverte
    def f(B):
        p, o = c_["blanc"], c_["rouge"]; B.mele(pave((0, .10, .92), (.27, .20, .94), None, .012), .01, p); B.mele(pave((0, .08, 1.80), (.31, .235, .045), None, .01), .01, p); [B.mele(pave((x, -.12, 1.92), (.045, .035, .085), None, .008), .006, p) for x in (-.255, -.085, .085, .255)]; [B.mele(pave((s * .27, .06, 1.92), (.035, .06, .085), None, .008), .006, p) for s in (-1, 1)]
        B.mele(cap((0, .12, 1.86), (0, .12, 2.36), .19, .012), .008, o); B.mele(ell((0, .12, 2.40), (.034, .034, .034)), .006, c_["or"]); B.mele((lambda X, Y, Z: np.maximum(np.maximum(np.abs(X) - .150, Y + .02), np.where(Z > .82, np.sqrt((np.abs(X) + .14) ** 2 + (Z - .82) ** 2) - .290, -1)), (-.17, -.16, -.02), (.17, .0, 1.12)), .006, p, True); [B.mele(pave((x, -.10, 1.40), (.026, .06, .10), None, .01), .004, p, True) for x in (-.11, .11)]; [B.mele(pave((0, -.103, z), (.262, .006, .005), None, .002), .004, p, True) for z in (1.16, 1.28, 1.54, 1.66)]
    return objetB((-.40, -.24, -.02), (.40, .40, 2.48), .0115, f)
def palmier(): return objetB((-.45, -.05, -.02), (.45, .34, 2.34), .0115, lambda B: (fil(B, courbe([(0, .20, .0), (.03, .20, .8), (-.01, .20, 1.86)], 9), .050, .01, c_["brun"], .036), [B.mele(ell((.02 * math.sin(z), .195, z), (.056, .054, .020)), .01, c_["brun"]) for z in np.arange(.12, 1.8, .115)], [fil(B, courbe([(0, .20, 1.88), (math.cos(t) * .20, .20 - .10 * abs(math.sin(t * 3)), 1.94 + math.sin(t) * .22), (math.cos(t) * .38, .20 - .12 * abs(math.sin(t * 3)), 1.80 + math.sin(t) * .26)], 7), .038, .012, c_["vert"], .012) for t in np.linspace(-.35, 3.49, 9)]))
def rameau(B): fil(B, courbe([(-.35, -.14, 1.62), (-.36, -.18, 1.86), (-.44, -.20, 2.02)], 7), .013, .004, OR, .006); [B.mele(cap((-.36 - .012 * i, -.18, 1.74 + .042 * i), (-.36 - .012 * i + s * .085, -.19, 1.80 + .040 * i), .013, .005), .004, OR) for i in range(6) for s in (-1, 1)]
def table():      # la nappe à plis, les pains, le plat, le calice
    def nappe(X, Y, Z): pl = .016 * np.abs(np.sin(X * 15 + .8 * np.sin(X * 6))) ** .7 * np.clip((.96 - Z) / .3, 0, 1); return np.maximum(np.maximum(np.abs(X) - 1.24, np.abs(Y + .02) - .20 - pl), np.maximum(Z - 1.02, -.01 - Z)) * .8
    def f(B):
        B.mele((nappe, (-1.26, -.27, -.02), (1.26, .24, 1.04)), .006, c_["blanc"]); fil(B, [(x, -.238, .90) for x in np.linspace(-1.22, 1.22, 9)], .011, .006, c_["azur"]); fil(B, [(x, -.238, .85) for x in np.linspace(-1.22, 1.22, 9)], .008, .006, c_["azur"])
        for x, y in ((-1.02, -.05), (-.70, -.10), (-.33, -.12), (.40, -.10), (.72, -.06), (1.04, -.11)): B.mele(ell((x, y, 1.035), (.066, .056, .034)), .004, c_["ocre"])
        B.mele(ell((.04, -.10, 1.035), (.125, .085, .022)), .004, c_["or"]); B.mele(ell((.04, -.10, 1.062), (.080, .050, .030)), .006, c_["brun"]); [(B.mele(cap((x, -.08, 1.02), (x, -.08, 1.12), .014), .006, c_["or"]), B.mele(ell((x, -.08, 1.155), (.040, .040, .044)), .006, c_["or"]), B.mele(ell((x, -.08, 1.028), (.040, .040, .012)), .006, c_["or"])) for x in (-.17, -.86, .88)]
    return objetB((-1.30, -.36, -.05), (1.30, .30, 1.24), .0115, f)
def coffret(B): B.mele(pave((0, -.385, 1.235), (.075, .055, .045), None, .006), .003, OR); B.mele(cap((-.07, -.385, 1.285), (.07, -.385, 1.285), .052), .004, OR)
def vase(x=0, y=-.38, z=1.20): return lambda B: (B.mele(ell((x, y, z), (.045, .045, .012)), .004, OR), B.mele(cap((x, y, z), (x, y, z + .06), .014), .006, OR), B.mele(ell((x, y, z + .115), (.052, .052, .056)), .006, OR), B.mele(cap((x, y, z + .16), (x, y, z + .235), .030, .006), .006, OR), B.mele(ell((x, y, z + .25), (.014, .014, .016)), .004, OR))
def baton_(x, y): return lambda B: (B.mele(cap((x, y, .56), (x, y, 1.46), .017), .004, BOIS), fil(B, courbe([(x, y, 1.44), (x + .02, y, 1.54), (x + .085, y, 1.55), (x + .09, y, 1.48)], 6), .017, .004, BOIS))
def enfant_(B):      # l'Enfant sur les genoux : la main tendue vers le mage
    c = np.array([-.10, -.30, 1.02]); B.mele(cap(c, c + [0, .02, .17], .072, .052), .02, LIN); B.mele(ell(c + [-.008, .0, .275], (.056, .058, .066)), .01, PEAU); B.mele(ell(c + [-.004, .016, .292], (.060, .058, .060)), .003, OR); [B.mele(cap(c + [s * .03, -.03, -.02], c + [s * .04 - .03, -.12, -.10], .036, .024), .012, LIN) for s in (-1, 1)]; B.mele(cap(c + [-.04, -.01, .14], c + [-.15, -.07, .17], .024, .017), .01, PEAU)
# ─── LES CINQ SCÈNES ─────────────────────────────────────────────────────────
def nativite(): return [met(perso("blanc", "azur", G="prie", D="prie", pose="genou", style="C", tete_="voile", femme=True, graine=3.2, tourne=(.30, 0, 0), nimbe=1), -.72, .02, 0, 62), met(creche(), .05, -.06, 0), met(ane(), -.74, .25, .0, 4, .98), met(ane("brun", True), 1.02, .25, .0, 178, .96), met(perso("vert", "ocre", "gris", G="coeur", D="offre", style="B", tete_="chauve", barbe="longue", graine=7.1, tourne=(.26, 0, -.1), nimbe=1, avec=baton_(-.075, -.345)), .94, -.02, 0, -48, .97), etoile(.02, 2.16, .19)]
def mages(): return [met(trone(.27), .86, .06, 0, -24), met(perso("rouge", "azur", G="repos", D="offre", pose="assis", style="C", tete_="voile", coiffe="couronne", femme=True, graine=5.4, tourne=(.16, 0, -.35), nimbe=1, avec=enfant_, sway=.0), .84, .02, .06, -26), met(couronne(.30, -.36)), met(perso("ocre", "rouge", "gris", G="offre", D="offre", pose="genou", tete_="long", barbe="longue", graine=2.2, tourne=(-.12, 0, 0), avec=coffret), .10, -.08, 0, 72), met(perso("blanc", "vert", "brun", G="offre", D="montre", tete_="court", barbe="courte", coiffe="couronne", graine=8.4, tourne=(.0, 0, -.55), avec=vase(.07, -.37)), -.46, .02, 0, 34), met(perso("azur", "ocre", "brun", G="offre", D="offre", style="A", tete_="ange", coiffe="couronne", graine=4.9, tourne=(-.10, 0, .1), avec=vase()), -1.00, -.04, 0, 40, .95), etoile(.52, 2.12, .19, 1)]
def bapteme():
    T = [(1.07 * v @ rot(.20, 0, -.12).T + np.array([0, -.004, 1.735]), t, np.array([0, c_["chair"], 0, 0, c_["or"], c_["brun"]], np.uint8)[m]) for v, t, m in [tete(dict(chev="long", barbe="courte", sourire=.3, graine=6.6, ht=.0062)).maille(0.0)]]
    nim = objetB((-.24, .06, 1.52), (.24, .20, 2.02), .006, lambda N: (N.mele((lambda X, Y, Z: np.maximum(np.sqrt(X * X + (Z - 1.77) ** 2) - .205, np.abs(Y - .13) - .012), (-.21, .11, 1.56), (.21, .15, 1.98)), .003, c_["or"]), [N.mele(pave((x, .115, z), (a, .010, b), None, .003), .002, c_["rouge"]) for x, z, a, b in ((-.125, 1.79, .055, .024), (.125, 1.79, .055, .024), (0, 1.915, .024, .055))]))
    return [met(eau()), met(torse() + T + nim, 0, .02, -.04, 0, .97), met(rocher(-.98, .34, .30)), met(perso("brun", "vert", "brun", G="offre", D="verse", tete_="long", barbe="longue", graine=9.9, tourne=(.18, 0, 0), nimbe=1, avec=lambda B: (B.mele(ell((-.15, -.50, 1.755), (.060, .055, .036)), .004, OR), B.mele(cap((-.15, -.55, 1.735), (-.15, -.60, 1.62), .012, .004), .004, OR))), -.80, .02, .20, 74, .90), met(ailes() + perso("ocre", "blanc", "ocre", G="offre", D="offre", style="N", tete_="ange", coiffe="bandeau", femme=True, graine=2.7, tourne=(.16, 0, 0), avec=lambda B: B.mele((lambda X, Y, Z: np.maximum(np.maximum(np.abs(X) - .15, np.abs(Y + .36 + .014 * np.sin(X * 60 + Z * 6)) - .020), np.maximum(Z - 1.24, .70 + .06 * np.sin(X * 14) - Z)) * .8, (-.17, -.42, .62), (.17, -.30, 1.26)), .01, MANT)), .90, .02, .04, -54, .90), colombe(0, 2.27)]
def entree(): return [met(ane(), .02, -.02, 0, 0, .98), met(perso("rouge", "azur", G="repos", D="benit", tete_="long", barbe="courte", graine=1.7, tourne=(.05, 0, .15), nimbe=2), -.06, -.10, .30, 26, .94), met(perso("vert", "blanc", "gris", G="repos", D="coeur", tete_="tonsure", barbe="courte", graine=6.2, tourne=(.05, 0, .15)), -.86, .08, 0, 52, .96), met(perso("ocre", "rouge", "brun", G="prie", D="prie", style="A", tete_="ange", graine=3.8, tourne=(.04, 0, .1)), -1.12, -.14, 0, 40, .90), met(palmier(), -.50, .06, 0), met(porte(), 1.04, .10, 0, 0, .96), met(perso("blanc", "vert", "brun", G="offre", D="montre", style="N", tete_="court", graine=5.1, tourne=(-.05, 0, 0), avec=rameau), .98, -.16, 0, -58, .74), met(perso("azur", "ocre", "brun", G="offre", D="offre", pose="genou", style="N", tete_="court", graine=8.8, tourne=(.12, 0, 0)), .74, -.24, 0, -80, .62), met(manteau(.36, .30))]
def cene():
    A = [("vert", "ocre", "gris", "court", "courte", "coeur", "table"), ("azur", "blanc", "brun", "long", "longue", "table", "coeur"), ("rouge", "vert", "brun", "court", "courte", "table", "offre"), None, ("ocre", "rouge", "ocre", "ange", None, "coeur", "repos"), ("blanc", "vert", "gris", "chauve", "longue", "offre", "table"), ("vert", "rouge", "brun", "court", "pointe", "table", "montre")]; L = []
    for i, a in enumerate(A):
        x = (i - 3) * .365
        if a is None: L.append(met(perso("rouge", "azur", G="table", D="benit", tete_="long", barbe="courte", graine=1.7, tourne=(.06, 0, .10), nimbe=2, sway=0), x, .16, 0, 0, 1.0)); continue
        jean = i == 4; L.append(met(perso(a[0], a[1], a[2], G=a[5], D=a[6], tete_=a[3], barbe=a[4], graine=2.3 + i * 1.7, tourne=(.34, .30, -.30) if jean else (.08, 0, (3 - i) * .16), sway=.02), x - (.05 if jean else 0), .15, -.13 if jean else -.03 + .02 * (i % 2), (3 - i) * 7, .97, 0))
    for i, a in enumerate([("ocre", "azur", "brun", "long", "courte"), ("blanc", "rouge", "gris", "tonsure", "courte"), ("azur", "ocre", "brun", "court", "longue"), ("blanc", "vert", "brun", "ange", None), ("rouge", "blanc", "brun", "court", "courte")]): L.append(met(perso(a[0], a[1], a[2], G="repos", D="repos", style="N", tete_=a[3], barbe=a[4], graine=11 + i * 2.1, tourne=(.10, 0, (2 - i) * .18)), (-.92, -.55, .30, .60, .93)[i], .30, .15 + .03 * (i % 2), 0, .97))
    L = [[(v, t[(v[t][:, :, 2].min(1) > .84)], m) for v, t, m in f] for f in L]      # sous la nappe, rien ne se voit
    return L + [table(), met(perso("ocre", "ocre", "rouge", G="offre", D="repos", pose="genou", style="N", tete_="court", barbe="pointe", graine=4.1, tourne=(-.32, 0, 0)), .60, -.36, 0, -122, .80)]
SCENES = {"nativite": nativite, "mages": mages, "bapteme": bapteme, "entree": entree, "cene": cene}
if __name__ == "__main__" and "--" in sys.argv:
    from mathutils.kdtree import KDTree
    A = sys.argv[sys.argv.index("--") + 1:]; sc = bpy.context.scene
    for nom in (A[1].split(",") if len(A) > 1 and A[1] != "-" else SCENES):
        R_ = {"h": [], "b": []}
        for f in SCENES[nom]():
            for v, t, m in f:
                t = t[np.abs(v[t][:, :, 0]).max(1) < 1.33]      # derrière les colonnettes, plus rien
                if len(t) < 40: continue
                v = v.astype(f4); u, inv = np.unique(t, return_inverse=True); v, m, t = v[u], m[u], inv.reshape(-1, 3).astype(np.int32); kd = KDTree(len(v)); [kd.insert(p, i) for i, p in enumerate(v)]; kd.balance(); aire = float(np.linalg.norm(np.cross(v[t[:, 1]] - v[t[:, 0]], v[t[:, 2]] - v[t[:, 0]]), axis=1).sum() / 2)
                for q, (dens, mini) in {"h": (6200, 900), "b": (170, 70)}.items(): a, b = reduit("r", v, t, min(len(t), max(mini, int(aire * dens))), sc.collection); R_[q].append((a, b, np.array([np.bincount(z).argmax() for z in np.array([m[kd.find(p)[1]] for p in a])[b]], np.uint8)))
        s = {}
        for q, L in R_.items(): n = np.cumsum([0] + [len(a) for a, _, _ in L]); s.update({q + "v": np.concatenate([a for a, _, _ in L]), q + "t": np.concatenate([b + k for k, (_, b, _) in zip(n, L)]), q + "m": np.concatenate([c for _, _, c in L])})
        np.savez_compressed(os.path.join(A[0], f"cloture-{nom}.npz"), **s); print("SCÈNE", nom, len(s["ht"]), "/", len(s["bt"]), "facettes", flush=True)
