"""
 cloture.py — LA CLÔTURE DU CHŒUR, SES CINQ SCÈNES SCULPTÉES (2026-12-26)
 Guillaume : « peindre quelques statues avec parcimonie […] prendre le modèle de la nouvelle Notre-Dame de Paris », maquette approuvée. Au dos des stalles du nord, on longeait un grand panneau de bois vide.
 LE MODÈLE : la clôture de Notre-Dame, pierre peinte et dorée ; au nord, quatorze scènes de la Visitation au jardin des Oliviers, hautes de 1,45 m (notice PM75000695 de la base Palissy). J'en garde cinq, dans
 son ordre : la Nativité, l'Adoration des mages, le Baptême, l'Entrée à Jérusalem, la Cène. La notice ne dit rien des poses : elles viennent de l'usage du XIVe et du XVe siècle (le mage qui s'agenouille
 a ôté sa couronne, l'eau du Jourdain monte à la taille du Christ, Judas est seul de l'autre côté de la table et sans personne à ses côtés).
 AU NORD SEULEMENT : au sud, les stalles sont basses et le chœur se voit du bas-côté ; une clôture le boucherait.
 2026-12-26, LE DÉTAIL. Guillaume : « détailler le choir screen, en t'assurant que la liturgie est correcte ». REGARDÉ, scène par scène, les photos de la clôture nord (Wikimedia Commons, « Panneau deambulatoire ND de Paris », 10 à 20) :
   · la Nativité : Marie est ACCOUCHÉE, étendue sur son lit, la joue dans la main ; la crèche d'osier est derrière elle, l'âne et le bœuf au-dessus, Joseph au pied du lit sur son bâton, un rideau relevé. (La Vierge à genoux devant l'Enfant, que
     j'avais sculptée, n'apparaît qu'au siècle suivant.) · les mages : le deuxième roi montre l'étoile, qu'un ange tient dans une nuée ; Marie est couronnée ;
   · le Baptême : Jean porte sa seule tunique de poil et n'a pas de manteau ; l'ange tient la tunique du Christ ; · l'Entrée : les disciples suivent, un garçon coupe des branches dans l'arbre, un autre étend son manteau ;
   · la Cène : les nimbes des apôtres se chevauchent. FAUTES CORRIGÉES : le nimbe à croix revient au Christ SEUL, donc aussi à l'Enfant, qui ne l'avait pas ; onze apôtres sont nimbés, Judas ne l'est pas.
   · partout : un fond d'or gaufré en losanges, des habits semés de fleurs d'or, un galon d'or à chaque bord, les yeux et les lèvres peints.
 COMMENT : les mêmes outils que `statues.py` (un champ de distances par personnage, openvdb), plus deux plis du corps : à genoux, assis. Une pièce porte DEUX volumes : le fin, pour les images, dont les couleurs sont COUPÉES NET (`tranche`) ;
   le gros, pour le volume du jeu, sans fleurs ni galons. Avant, les couleurs suivaient les facettes : les bords du manteau étaient en dents de scie.
 USAGE : blender -b -P tools/blender/cloture.py -- <dossier st> [scène,…]     écrit <dossier>/cloture-<scène>.npz
 REPÈRE d'une scène : x de −1,3 à 1,3, le sol en z = 0, un homme debout fait 1,95 ; tourné vers −Y. `tour` : +90 = vers la droite de qui regarde.
"""
import sys, os, math, time, numpy as np, bpy
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from mathutils.kdtree import KDTree
from statues import lisse, Bloc, cap, ell, pave, fil, courbe, rot, corps, tete, bras, aile, bourse, objet, reduit, flou, tranche, visage, smax, PEAU, ROBE, MANT, OR, CHEV, f4
NOMS = ["p_chair", "p_brun", "p_or", "p_blanc", "p_azur", "p_rouge", "p_vert", "p_ocre", "p_gris", "p_eau", "p_oeil", "p_sclere", "p_levre", "p_prune", "p_nuit"]; NC = len(NOMS); I = {n[2:]: i for i, n in enumerate(NOMS)}
BOIS, LIN = 6, 7
# ─── LA PEINTURE ───
def quatre(T, *F):      # chaque facette en quatre ; ce que portent les sommets (F) se partage de même
    e = np.sort(np.concatenate([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]), 1); e, inv = np.unique(e, axis=0, return_inverse=True); p, q, s = inv.ravel().reshape(3, -1) + len(F[0]); a, b, c = T.T
    return (np.concatenate([np.stack([a, p, s], 1), np.stack([p, b, q], 1), np.stack([s, q, c], 1), np.stack([p, q, s], 1)]).astype(np.int32), *[np.concatenate([f, (f[e[:, 0]] + f[e[:, 1]]) / 2]).astype(f4) for f in F])
def loin(v, de, a, borne=.08):      # de chaque sommet de `de`, la distance au plus proche sommet de `a`
    d = np.full(len(v), borne, f4)
    if not a.any() or not de.any(): return d
    kd = KDTree(int(a.sum())); [kd.insert(p, i) for i, p in enumerate(v[a])]; kd.balance(); i_ = np.nonzero(de)[0]; d[i_] = [min(borne, kd.find(p)[2]) for p in v[i_]]; return d
def fleurs(u, z, pas, genre, bord):      # un semis en quinconce ; rend, en chaque point, de combien l'on est DANS la fleur (négatif : dehors)
    r = np.round(z / pas); du = u - (np.round(u / pas - .5 * (r % 2)) + .5 * (r % 2)) * pas; dz = z - r * pas; ro, th = np.hypot(du, dz), np.arctan2(du, dz)
    if genre == "croix": return np.where(np.minimum(np.abs(du), np.abs(dz)) < .0065, .024 - ro, -1)
    if genre == "point": return .0115 - ro
    if genre == "poil": return np.where(np.abs(dz) < .021, .0062 * (1 - (dz / .024) ** 2) - np.abs(du + .22 * dz * np.where(r % 2, 1, -1)), -1)
    return np.where(ro < .0055, -1, .0165 + .0085 * np.cos((6 if genre == "etoile" else 5) * th) - ro)
def etoffe(v, t, m, C, semis, manche=False):      # le corps ou les bras : les galons, les fleurs ; rend (sommets, facettes, matières par facette)
    W9 = flou(t, m); drap = (m == ROBE) | (m == MANT); g = np.minimum(loin(v, m == MANT, (m == ROBE) | (m == PEAU)), loin(v, m == ROBE, m == PEAU)); g = np.where(drap, g, 1)
    if semis: t, v, W9, g = quatre(t, v, W9, g[:, None]); g = g[:, 0]
    W = np.zeros((len(v), NC), f4)
    for k, c in C.items(): W[:, c] += W9[:, k]
    tissu = np.minimum(1, W9[:, ROBE] + W9[:, MANT]); w = np.clip(.5 + (.0105 - np.abs(g - .0170)) / .006, 0, 1) if semis is not None else 0 * g
    if semis is not None and not manche: w = np.maximum(w, np.clip(.5 + (.0125 - np.abs(v[:, 2] - .052)) / .006, 0, 1) * (W9[:, ROBE] > .5))      # l'ourlet de la robe
    if semis:
        x, y, z = v.T; u = (x - .85 * y) if manche else np.arctan2(x, -y) * .185
        for q, (genre, pas) in semis.items(): w = np.maximum(w, np.clip(.5 + fleurs(u, z, pas, genre, 0) / .005, 0, 1) * np.clip((g - .040) / .006, 0, 1) * (W9[:, q] > .6))
    w = w * tissu; W *= (1 - w)[:, None]; W[:, I["ocre" if semis and semis.get(ROBE, ('',))[0] == "poil" else "or"]] += w; return tranche(v.astype(f4), t, W)
TETE_ = [I["blanc"], I["chair"], I["blanc"], I["blanc"], I["or"], I["brun"], I["oeil"], I["sclere"], I["levre"]]
def figure_(o, chev, voile, kt=1.07):      # la tête, ses yeux et ses lèvres peints ; dans son propre repère, à l'échelle `kt`. `o` : ce que lit `tete`
    v, t, m = tete(o).maille(0.0); W = flou(t, m); doux = bool(o.get("droit") or o.get("jeune")); g = loin(v, m == MANT, m == PEAU, .05); w = np.where(m == MANT, np.clip(.5 + (.0042 - np.abs(g - .0085)) / .0035, 0, 1), 0) if o.get("chev") == "voile" else 0 * g      # le liseré d'or du voile
    W *= (1 - w)[:, None]; W[:, OR] += w; V, T, M_ = tranche(*visage(v, t, W.astype(f4), [(np.eye(3), (0, 0, 0), 1, o.get("sourire", 0), bool(o.get("barbe")), o.get("paup", 0), o.get("regard", (0, 0)), doux)]))
    col = np.array(TETE_, np.uint8); col[CHEV] = I[chev]; col[MANT] = I[voile]; return kt * V.astype(float), T, col[M_], kt * v.astype(float), t, col[m]
def nimbe_(croix):      # le disque d'or, bordé de rouge à points d'or ; la croix, pour le Christ et l'Enfant seulement
    N = Bloc((-.24, .05, -.24), (.24, .20, .24), .0075); N.mele((lambda X, Y, Z: np.maximum(np.sqrt(X * X + Z * Z) - .205, np.abs(Y - .125) - .011), (-.205, .10, -.205), (.205, .15, .205)), .003, I["or"]); v, t, m = N.maille(0.0); T, V = quatre(t, v); r, a = np.hypot(V[:, 0], V[:, 2]), np.arctan2(V[:, 0], V[:, 2]); W = np.zeros((len(V), NC), f4)
    f = .0185 - np.abs(r - .170); b = np.round(a / (math.pi / 9)) * math.pi / 9; f = np.minimum(f, np.hypot(V[:, 0] - .170 * np.sin(b), V[:, 2] - .170 * np.cos(b)) - .0085); l = .017 + .10 * np.maximum(0, r - .06); f = np.maximum(f, np.where(r < .150, l - np.minimum(np.abs(V[:, 0]), np.abs(V[:, 2])), -1)) if croix else f
    w = np.clip(.5 + f / .004, 0, 1) * (V[:, 1] < .122); W[:, I["rouge"]] = w; W[:, I["or"]] = 1 - w; return (*[q if i else q.astype(float) for i, q in enumerate(tranche(V, T, W))], v.astype(float), t, np.full(len(v), I["or"], np.uint8))
def porte_en(L, f): return [(f(v), t, m, f(V), T, M_) for v, t, m, V, T, M_ in L]      # la même transformation pour les deux volumes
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
    "verse": ((.24, -.20, 1.52), (.15, -.44, 1.74), (0, -1, -.1), "tient"), "coeur": ((.22, -.02, 1.18), (.02, -.17, 1.33), (-1, -.1, .2), "ouvert"), "table": ((.22, -.10, 1.18), (.12, -.30, 1.13), (-.3, -1, 0), "ouvert"),
    "joue": ((.235, -.07, 1.40), (.108, -.085, 1.615), (-.10, .12, 1), "ouvert"), "pose": ((.215, -.07, 1.19), (.02, -.215, 1.05), (-1, -.15, -.25), "ouvert"), "baton": ((.205, -.12, 1.17), (.045, -.335, 1.235), (-1, -.2, -.1), "tient"), "coupe": ((.30, .02, 1.62), (.36, -.03, 1.90), (.35, -.25, 1), "tient"), "etend": ((.23, -.16, 1.20), (.17, -.42, 1.02), (0, -1, -.4), "tient") }
SEMIS = {MANT: ("fleur", .118), ROBE: ("croix", .112)}
def perso(robe, mant, chev="brun", G="repos", D="repos", pose=None, style="B", tete_="court", barbe=None, coiffe=None, femme=False, cote=1, graine=1.0, tourne=(.05, 0, 0), nimbe=0, avec=None, sway=.03, voile="blanc", semis=SEMIS, regard=(0, 0), paup=.12, jeune=None, kt=1.07, taille=0):
    """ Rend [(fin : sommets, facettes, matières ; gros : sommets, facettes, matières par sommet)]. `nimbe` 1 : un disque d'or ; 2 : avec la croix, le Christ et l'Enfant. `avec(B)` : ce qu'on tient. `semis` : les fleurs d'or ; {} : le galon seul ; None : ni l'un ni l'autre.
        `taille` : au-dessous de cette hauteur, rien (un buste). """
    jeune = (femme or not barbe) if jeune is None else jeune; o = dict(style=style, cote=cote, graine=graine, sway=sway, femme=femme, chev=tete_, tourne=tourne, sourire=.12 if jeune else .05, h=.0125, ht=.0058, paup=paup, regard=regard, vieux=barbe == "longue", **({"jeune": True} if jeune else {}), **({"barbe": barbe} if barbe else {}), **({"coiffe": coiffe} if coiffe else {})); ep = -.42 * sway * cote; C = {0: I[robe], PEAU: I["chair"], ROBE: I[robe], MANT: I[mant], OR: I["or"], CHEV: I[chev], BOIS: I["brun"], LIN: I["blanc"]}; col = np.array([C.get(q, I["or"]) for q in range(9)], np.uint8)
    B = corps(o); A = Bloc((-.62, -.72, .55), (.62, .32, 2.10), .0095)
    for s, g in ((1, G), (-1, D)): c, m, d, q = GESTES[g]; bras(A, (ep + s * .148, .005, 1.440), (ep + s * c[0], c[1], c[2]), (ep + s * m[0], m[1], m[2]), m=MANT if style != "N" else ROBE, geste=q, vers=(s * d[0], d[1], d[2]))
    if avec: avec(A)
    R = rot(*tourne); k = []
    for b, manche in ((B, False), (A, True)): v, t, m = b.maille(0.0); a = etoffe(v, t, m, C, semis, manche); k.append((a[0].astype(float), a[1], a[2], v.astype(float), t, col[m]))
    k += porte_en([figure_(o, chev, voile, kt)], lambda v: v @ R.T + np.array([ep, -.004, 1.735 + .10 * (kt - 1.07)]))
    if nimbe: k += porte_en([nimbe_(nimbe == 2)], lambda v: v * (kt / 1.07) @ R.T + np.array([ep, .0, 1.765 + .13 * (kt - 1.07)]))
    if taille: k = [(v, t[v[t][:, :, 2].min(1) > taille], m[v[t][:, :, 2].min(1) > taille], V, T[V[T][:, :, 2].min(1) > taille], M_) for v, t, m, V, T, M_ in k]
    if pose == "genou":      # le socle carré sous les pieds : ramené dans l'ourlet, sinon il sortait en caisse au bout de la robe d'un homme à genoux
        for p in k[:1]:
            for q in (p[0], p[3]): b = q[:, 2] < .012; r = np.maximum(1, np.hypot(q[b, 0] / .225, q[b, 1] / .185)); q[b, 0] /= r; q[b, 1] /= r
    if not pose: return k
    n = np.cumsum([0] + [len(q) for p in k for q in (p[0], p[3])]); V = plie(np.concatenate([q for p in k for q in (p[0], p[3])]), pose); return [(V[n[2 * i]:n[2 * i + 1]], p[1], p[2], V[n[2 * i + 1]:n[2 * i + 2]], p[4], p[5]) for i, p in enumerate(k)]      # d'un bloc : le pli recale le sol sur les pieds
def met(L, x=0, y=0, z=0, tour=0, k=1.0, penche=0, roule=0, pivot=0):      # pose une figure dans la scène. `roule` : elle se couche dans le plan du mur (+ : la tête vers la gauche de qui regarde), autour du point de son axe à la hauteur `pivot`
    R = rot(0, 0, math.radians(tour)) @ rot(math.radians(penche)) @ rot(0, -math.radians(roule)); return porte_en(L, lambda v: ((v - [0, 0, pivot]) * k) @ R.T + np.array([x, y, z]))
def objetB(lo, hi, h, f, peint=None, fin=False):      # un accessoire : ses matières sont déjà des numéros de NOMS. `peint(V, W)` : ce qu'on y peint par-dessus
    B = Bloc(lo, hi, h); f(B); v, t, m = B.maille(0.0); W = np.zeros((len(m), NC), f4); W[np.arange(len(m)), m] = 1; e = np.unique(np.sort(np.concatenate([t[:, [0, 1]], t[:, [1, 2]], t[:, [2, 0]]]), 1), axis=0); deg = np.bincount(e.ravel(), minlength=len(m))[:, None] + 1
    for _ in range(2):
        S_ = W.copy()
        for c in np.unique(m): S_[:, c] += np.bincount(e[:, 0], W[e[:, 1], c], len(m)) + np.bincount(e[:, 1], W[e[:, 0], c], len(m))
        W = S_ / deg
    T, V = t, v
    if fin: T, V, W = quatre(t, v, W)
    if peint: W = peint(V, W)
    a = tranche(V, T, W.astype(f4)); return [(a[0].astype(float), a[1], a[2], v.astype(float), t, m)]
def sur_(W, c, f, pas=.005): w = np.clip(.5 + f / pas, 0, 1); W = W * (1 - w)[:, None]; W[:, I[c]] += w; return W      # peindre la matière `c` là où f > 0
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
def creche():      # la corbeille d'osier, la paille, l'Enfant emmailloté ; son nimbe a la croix
    def osier(X, Y, Z): x = np.abs(X) - .37 - .22 * (Z - .0); y = np.abs(Y) - .125 - .15 * Z; r = Z / .034; return np.maximum(np.maximum(x, y) - .008 * np.sin(np.pi * (np.floor(X / .038) + np.floor(r))) - .009 * np.abs(np.sin(np.pi * r)) * np.where(np.mod(np.floor(X / .038 + .5) + np.floor(r), 2) > 0, 1, .15), np.maximum(-Z, Z - .20)) * .75
    def f(B):
        B.mele((osier, (-.47, -.20, -.01), (.47, .20, .21)), .006, c_["brun"]); [fil(B, [(x, y * (1 if s else 1), .205) for x, y in ((-.42, -.16), (0, -.165), (.42, -.16), (.42, .16), (0, .165), (-.42, .16), (-.42, -.16))], .016, .008, c_["brun"]) for s in (1,)]; B.mele(pave((0, 0, .20), (.38, .13, .022), None, .015), .012, c_["ocre"]); rng = np.random.default_rng(5); [B.mele(cap((x, -.08, .225), (x + rng.uniform(-.05, .05), -.185, .19 + rng.uniform(-.05, .02)), .0085, .004), .006, c_["ocre"]) for x in np.linspace(-.38, .38, 22)]
        B.mele(cap((-.13, -.03, .285), (.25, -.02, .262), .078, .048), .02, c_["blanc"])
    maillot = lambda V, W: sur_(W, "or", np.where((V[:, 2] > .235) & (np.abs(V[:, 0] - .06) < .20) & (np.abs(V[:, 1]) < .12), .0055 - np.abs(np.mod(V[:, 0] + .45 * (V[:, 2] - .26) + .035, .07) - .035), -1), .004)
    enf = dict(chev="court", jeune=True, sourire=.10, graine=5.1, ht=.0058, paup=1.0); R = rot(0, -math.radians(74), 0) @ rot(0, 0, .5); pose_ = lambda v: v @ R.T + np.array([-.245, -.03, .335])
    return objetB((-.50, -.24, -.02), (.50, .24, .42), .0075, f, maillot, True) + porte_en([figure_(enf, "ocre", "blanc", .74)] + [nimbe_(True)], lambda v: pose_(v) + np.array([0, .02, 0]))
def lit():      # le lit : le bois à claire-voie, le matelas, l'oreiller à rayures, le chevet
    def f(B):
        B.mele(pave((-.12, .0, .25), (.98, .25, .25), None, .012), .006, c_["brun"]); B.mele(pave((-.12, .0, .53), (.96, .24, .05), None, .03), .008, c_["blanc"]); [B.mele(pave((x, -.24, .33 if x > 0 else .46), (.034, .034, .33 if x > 0 else .46), None, .008), .006, c_["brun"]) for x in (-1.08, .84)]; [B.mele(ell((x, -.24, z), (.045, .045, .045)), .008, c_["or"]) for x, z in ((-1.08, .95), (.84, .69))]
        B.mele(pave((-1.10, .02, .60), (.026, .24, .34), None, .01), .006, c_["brun"]); B.mele(ell((-.86, .04, .86), (.17, .20, .27), rot(0, -.50, 0)), .02, c_["blanc"]); B.mele(ell((-.72, .05, .70), (.24, .21, .15), rot(0, -.25, 0)), .02, c_["blanc"])
    def p(V, W):
        x, y, z = V.T; bois = (y < -.235) & (z < .47) & (z > .05) & (x > -1.03) & (x < .79); W = sur_(W, "nuit", np.where(bois, np.minimum(.020 - np.abs(np.mod(x + z, .115) - .0575), .020 - np.abs(np.mod(x - z, .115) - .0575)) * 0 + np.minimum(np.abs(np.mod(x + z, .115) - .0575), np.abs(np.mod(x - z, .115) - .0575)) - .013, -1)); q = np.where((z > .60) & (W[:, I["blanc"]] > .5) & (x < -.45), .011 - np.abs(np.mod(z * .8 + x * .75, .075) - .0375), -1); return sur_(W, "rouge", q)
    return objetB((-1.20, -.32, -.02), (.92, .32, 1.16), .0105, f, p, True)
def couverture():      # la courtepointe : les jambes dessous, les plis qui tombent devant, sa bordure rouge et or
    def f(X, Y, Z):
        gx = np.interp(X, [-.42, -.30, .10, .42, .74, .90], [.10, .17, .155, .20, .105, .05]); j = gx * (np.exp(-((Y + .09) / .10) ** 2) + .85 * np.exp(-((Y - .09) / .10) ** 2)); haut = .60 + j + .020 * np.abs(np.sin(8 * X + 7 * Y + 1.5 * np.sin(4 * X))) ** .7 - Z; ch = np.clip((.62 - Z) / .40, 0, 1); dev = Y + .262 + .040 * np.abs(np.sin(7.5 * X + 1.3 * np.sin(5 * X) + 2.6 * ch * np.sin(3 * X + .6))) ** .62 * lisse(0, .25, ch) + .016 * np.abs(np.sin(np.pi * ((Z + .55 * (X - .30) ** 2) / .082 + .3 * np.sin(5 * X)))) ** .7 * lisse(.95, .35, ch); bas = Z - (.265 + .028 * np.sin(9 * X + 1) + .012 * np.sin(23 * X)); return np.maximum(np.maximum(-haut, -dev), np.maximum(-bas, np.maximum(np.maximum(-.44 - .05 * np.sin(8 * Z + 14 * Y) - X, X - .885), np.maximum(Y - .26, np.where(Z < .585, Y + .235, -1))))) * .7
    def p(V, W):
        x, y, z = V.T; b = z - (.265 + .028 * np.sin(9 * x + 1) + .012 * np.sin(23 * x)); av = (y < -.20); W = sur_(W, "rouge", np.where(av, .072 - b, -1)); W = sur_(W, "or", np.where(av, .0075 - np.minimum(np.abs(b - .080), np.abs(b - .013)), -1)); return sur_(W, "azur", np.where((b > .11) | ~av, fleurs(x, np.where(av, z, .62 + .26 + y), .125, "fleur", 0), -1))
    return objetB((-.56, -.42, .18), (.94, .32, .92), .0095, lambda B: B.mele((f, (-.52, -.40, .20), (.90, .28, .90)), .004, c_["blanc"]), p, True)
def rideau(x0=-1.14, x1=.40, z=2.04):      # relevé sur sa tringle : un pan qui tombe derrière le chevet, le reste en guirlande
    def f(X, Y, Z):
        u = np.clip((X - x0) / (x1 - x0), 0, 1); bas = np.where(X < x0 + .20, 1.10 + .5 * np.maximum(0, X - x0), z - .10 - .40 * np.abs(np.sin(np.pi * np.clip((u - .10) / .90, 0, 1))) ** .8); pl = np.where(X < x0 + .20, .026 * np.sin(X * 62), .020 * np.sin((Z + .55 * (u - .5) ** 2 * 2) * 58)); return np.maximum(np.abs(Y - .20 - pl) - .016, np.maximum(np.maximum(bas - Z, Z - z), np.maximum(x0 - X, X - x1))) * .55
    bord = lambda V, W: sur_(W, "or", np.where(V[:, 0] < x0 + .20, .009 - np.abs(V[:, 2] - 1.10 - .5 * np.maximum(0, V[:, 0] - x0) - .02), .010 - np.abs(V[:, 2] - z + .10 + .40 * np.abs(np.sin(np.pi * np.clip(((V[:, 0] - x0) / (x1 - x0) - .10) / .90, 0, 1))) ** .8 - .022)))
    return objetB((x0 - .08, .08, 1.02), (x1 + .10, .34, z + .10), .0105, lambda B: (B.mele((f, (x0, .12, 1.05), (x1, .30, z)), .003, c_["rouge"]), B.mele(cap((x0 - .04, .20, z + .015), (x1 + .06, .20, z + .015), .020), .004, c_["brun"]), [B.mele(ell((x, .20, z + .015), (.032, .032, .032)), .004, c_["or"]) for x in (x0 - .04, x1 + .06)]), bord, True)
def etable():      # la cloison de planches derrière le lit, et la tablette qui porte la crèche
    return objetB((-.86, .08, .30), (1.0, .42, 1.12), .0125, lambda B: (B.mele(pave((.06, .36, .68), (.86, .028, .40), None, .006), .004, c_["brun"]), B.mele(pave((.06, .35, 1.075), (.88, .045, .026), None, .008), .005, c_["brun"]), B.mele(pave((.22, .24, .955), (.46, .15, .022), None, .008), .005, c_["brun"])), lambda V, W: sur_(W, "nuit", np.where((V[:, 2] < 1.04) & (V[:, 1] > .30), .007 - np.abs(np.mod(V[:, 0], .13) - .065), -1)), True)
def banderole(txt=19):      # le « Gloria » : un ruban blanc roulé aux deux bouts, des traits de plume
    def f(X, Y, Z): zc = .055 * np.sin(5.2 * X); return np.maximum(np.maximum(np.abs(Y + .03 * np.cos(6 * X)) - .010, np.abs(Z - zc) - .052), np.abs(X) - .40) * .8
    def p(V, W): x, z = V[:, 0], V[:, 2] - .055 * np.sin(5.2 * V[:, 0]); W = sur_(W, "rouge", np.where(np.abs(x) < .37, .0045 - np.abs(np.abs(z) - .040), -1), .004); n = np.floor(x / .036); return sur_(W, "nuit", np.where((np.abs(x) < .34) & (np.mod(n, 5) != 4), np.minimum(.0055 - np.abs(np.mod(x, .036) - .018 + .006 * np.sin(n * 7)), .024 + .006 * np.sin(n * 3) - np.abs(z)), -1), .004)
    return objetB((-.48, -.10, -.16), (.48, .10, .16), .0065, lambda B: (B.mele((f, (-.42, -.06, -.12), (.42, .06, .12)), .002, c_["blanc"]), [B.mele(cap((s * .41, -.03, .055 * math.sin(5.2 * s * .41) - .06), (s * .41, -.03, .055 * math.sin(5.2 * s * .41) + .06), .024), .004, c_["blanc"]) for s in (-1, 1)]), p, True)
def nuee(l=.30): return objetB((-l * 1.5, -.16, -.22), (l * 1.5, .22, .20), .0095, lambda B: [B.mele(ell((l * a, .02 + b, .10 * c), (l * r, .085, l * r * .52)), .012, c_[q]) for a, b, c, r, q in ((0, 0, -.6, .60, "azur"), (-.62, .02, -.2, .44, "blanc"), (.62, .02, -.2, .44, "azur"), (-.95, .04, .3, .26, "azur"), (.95, .04, .3, .26, "blanc"), (-.30, -.03, -1.15, .34, "azur"), (.34, -.03, -1.1, .32, "blanc"))])
def angelot(G, D, avec=None, tourne=(.10, 0, 0), regard=(0, -.3), robe="blanc"): return met(perso(robe, robe, "ocre", G=G, D=D, style="N", tete_="ange", femme=True, graine=2.7, tourne=tourne, regard=regard, avec=avec, taille=1.02, semis=None, kt=1.22) + ailes(.62, "rouge"), 0, .0, -.44, 0, .46) + nuee()
def etoile(x, z, r=.15, y=.22): return objetB((x - r * 1.3, y - .09, z - r * 1.3), (x + r * 1.3, y + .09, z + r * 1.3), .0065, lambda B: [B.mele(cap((x, y, z), (x + math.cos(t) * r * (1 if i % 2 else .58), y + .005, z + math.sin(t) * r * (1 if i % 2 else .58)), r * .21, r * .035), r * .07, c_["or"]) for i, t in enumerate(np.linspace(0, 2 * math.pi, 17)[:-1])])
def rocher(x, l, h, graine=1): return objetB((x - l * 1.3, -.34, -.03), (x + l * 1.3, .30, h + .1), .014, lambda B: [B.mele(ell((x + l * a, b, h * c), (l * .62, .22, h * d)), .03, c_["ocre"]) for a, b, c, d in ((0, 0, .38, .60), (-.45, -.06, .22, .46), (.45, -.03, .20, .42), (.1, .1, .5, .48))])
def trone(l=.34):      # une chaire gothique : son arcature aveugle, ses pinacles, un dais bas
    def f(B):
        B.mele(pave((0, .14, .24), (l, .24, .25), None, .01), .006, c_["gris"]); B.mele(pave((0, .33, .80), (l, .035, .80), None, .01), .006, c_["gris"]); [B.mele(cap((s * l, .31, .5), (s * l, .31, 1.60), .030), .006, c_["or"]) for s in (-1, 1)]; [B.mele(cap((s * l, .31, 1.60), (s * l, .31, 1.80), .040, .006), .006, c_["or"]) for s in (-1, 1)]; B.mele(pave((0, .10, .50), (l + .04, .26, .035), None, .012), .006, c_["rouge"]); fil(B, courbe([(-l, .30, 1.55), (-l * .5, .30, 1.72), (0, .30, 1.86), (l * .5, .30, 1.72), (l, .30, 1.55)], 5), .022, .006, c_["or"]); [B.mele(pave((s * (l + .010), .05, .66), (.022, .20, .020), None, .008), .006, c_["or"]) for s in (-1, 1)]
    def p(V, W):
        x, y, z = V.T; arc = lambda u, v, a: np.minimum(a - np.abs(u), np.where(v > 0, a * 1.5 - np.hypot(np.abs(u) + a * .5, v), v + .24)); W = sur_(W, "nuit", np.where(y < -.09, arc(np.mod(x + .5 * l, l * .5) - l * .25, z - .32, l * .17), -1)); W = sur_(W, "nuit", np.where((np.abs(x) > l - .004) & (z < .48), arc(np.mod(y + .1, .16) - .08, z - .32, .052), -1)); return sur_(W, "rouge", np.where((y > .22) & (y < .31) & (z > .56) & (z < 1.6) & (np.abs(x) < l - .03), .04, -1))
    return objetB((-.60, -.30, -.02), (.60, .42, 1.96), .0105, f, p, True)
def eau():      # le Jourdain monte en montagne autour du Christ, comme dans les reliefs gothiques ; il descend de part et d'autre
    def tas(X, Y, Z): a = np.arctan2(X, -Y); r = np.sqrt((X / 1.18) ** 2 + Y ** 2); R = np.interp(Z, [0, .15, .5, .85, 1.0], [.47, .40, .33, .29, .25]); return (r - R - .014 * np.abs(np.sin(Z * 23 + 1.7 * np.sin(2.5 * a) + .8 * np.sin(4 * a + 1))) ** .8) * .75 + np.maximum(0, Z - .96 - .05 * np.sin(4 * a)) * .9
    crete = lambda V, W: sur_(W, "blanc", np.where((V[:, 2] > .10) & (np.abs(V[:, 0]) < .62) & (V[:, 1] < .05), np.abs(np.sin(V[:, 2] * 23 + 1.7 * np.sin(2.5 * np.arctan2(V[:, 0], -V[:, 1])) + .8 * np.sin(4 * np.arctan2(V[:, 0], -V[:, 1]) + 1))) * .10 - .088, -1), .006)
    return objetB((-1.25, -.44, -.03), (1.25, .40, 1.12), .0125, lambda B: (B.mele((tas, (-.62, -.42, 0), (.62, .40, 1.05)), .01, c_["eau"]), [B.mele(ell((x, -.02, .02), (.50, .26 + .02 * i, .075)), .05, c_["eau"]) for i, x in enumerate((-.70, .70))], [fil(B, courbe([(s * (.42 + .10 * i), -.26, .13 - .025 * i), (s * (.62 + .10 * i), -.27, .085), (s * (.86 + .09 * i), -.25, .105 - .02 * i), (s * 1.12, -.22, .07)], 6), .009, .010, c_["blanc"]) for s in (-1, 1) for i in range(3)]), crete, True)
def torse():      # le Christ au Jourdain : le torse nu ; le reste est dans l'eau
    p = c_["chair"]
    def f(B):
        B.mele(cap((0, .0, .70), (0, -.005, 1.05), .155, .125), .05, p); B.mele(ell((0, .0, 1.30), (.178, .108, .185)), .06, p); [B.mele(ell((s * .080, -.070, 1.350), (.085, .045, .060)), .03, p) for s in (-1, 1)]; [B.mele(ell((s * .160, .005, 1.445), (.070, .066, .062)), .05, p) for s in (-1, 1)]; B.mele(cap((0, .012, 1.46), (0, .015, 1.64), .062, .052), .05, p); fil(B, [(0, -.112, 1.40), (0, -.118, 1.24), (0, -.112, 1.05)], .006, .012, p, None, True); [fil(B, courbe([(s * .02, -.118, 1.215), (s * .08, -.108, 1.175), (s * .125, -.070, 1.10)], 5), .006, .012, p, None, True) for s in (-1, 1)]
        B.mele((lambda X, Y, Z: np.maximum(np.sqrt((X / .185) ** 2 + (Y / .155) ** 2) * .16 - .16 - .010 * np.abs(np.sin(9 * np.arctan2(X, -Y) + 6 * Z)), np.abs(Z - .92) - .10), (-.22, -.20, .80), (.22, .20, 1.04)), .008, c_["blanc"])
        for s, m in ((-1, (-.045, -.235, 1.36)), (1, (.045, -.225, 1.33))): c = (s * .235, -.045, 1.16); B.mele(cap((s * .175, .005, 1.430), c, .054, .044), .03, p); B.mele(cap(c, m, .043, .030), .02, p); B.mele(cap(m, np.array(m) + [-s * .022, -.012, .085], .030, .018), .01, p)
    return objetB((-.36, -.36, .60), (.36, .24, 1.72), .0085, f)
def colombe(x, z): return objetB((x - .3, -.12, z - .55), (x + .3, .28, z + .22), .0075, lambda B: (B.mele(ell((x, .10, z), (.045, .045, .085)), .01, c_["blanc"]), B.mele(ell((x, .08, z - .095), (.030, .030, .034)), .012, c_["blanc"]), B.mele(cap((x, .06, z - .12), (x, .045, z - .145), .010, .003), .004, c_["or"]), [B.mele(cap((x + s * .02, .12, z + .01 + .012 * i), (x + s * (.20 - .035 * i), .14, z + .06 + .035 * i), .030, .010), .012, c_["blanc"]) for s in (-1, 1) for i in range(3)], [B.mele(cap((x + d * .2, .11, z + .08), (x + d, .13, z + .16), .020, .010), .01, c_["blanc"]) for d in (-.05, 0, .05)], [B.mele(cap((x + d * .35, .18, z - .13), (x + d, .20, z - .40), .010, .003), .003, c_["or"]) for d in (-.12, -.04, .04, .12)]))
def ailes(k=.70, c="blanc"):      # celles du grand ange de `statues.py`, en petit, l'épaule à sa place ; la pointe des plumes dorée
    B = Bloc((-.86, .0, .45), (.86, .42, 1.98), .0125); [aile(B, q) for q in (-1, 1)]; v, t, m = B.maille(0.0); m = np.where(m == CHEV, I[c], I["or"]).astype(np.uint8); T, V = quatre(t, v); W = np.zeros((len(V), NC), f4); W[:, I[c]] = 1; W = sur_(W, "or", np.abs(V[:, 0]) - .62 + .25 * (1.9 - V[:, 2]) * .5, .008); W = sur_(W, "or", np.where(V[:, 2] > 1.2, np.sin(V[:, 2] * 38) * .02 - .012, -1), .006); a = tranche(V, T, W); return porte_en([(a[0].astype(float), a[1], a[2], v.astype(float), t, m)], lambda v: (v - [0, .12, 1.45]) * k + [0, .15, 1.45])
def couronne(x, y): return objetB((x - .16, y - .16, -.02), (x + .16, y + .16, .22), .0075, lambda B: (B.mele((lambda X, Y, Z: np.maximum(np.abs(np.sqrt((X - x) ** 2 + (Y - y) ** 2) - .095) - .010, np.abs(Z - .05) - .045), (x - .12, y - .12, 0), (x + .12, y + .12, .10)), .003, c_["or"]), [B.mele(cap((x + .095 * math.cos(t), y + .095 * math.sin(t), .09), (x + .10 * math.cos(t), y + .10 * math.sin(t), .145), .016, .010), .006, c_["or"]) for t in np.linspace(0, 6.2832, 9)[:-1]]))
def manteau(x, l): return objetB((x - l - .08, -.42, -.02), (x + l + .08, .12, .12), .0105, lambda B: B.mele((lambda X, Y, Z: np.maximum(np.abs(Z - .022 - .014 * np.sin(X * 26 + 2 * np.sin(Y * 12))) - .012, np.maximum(np.abs(X - x) - l - .03 * np.sin(Y * 22), np.abs(Y + .16) - .19 - .02 * np.sin(X * 17))) * .7, (x - l - .05, -.40, -.01), (x + l + .05, .08, .09)), .004, c_["rouge"]))      # l'étoffe jetée sous les pas de l'âne
def porte():      # Jérusalem : une tour crénelée, sa porte ouverte
    def f(B):
        p, o = c_["blanc"], c_["rouge"]; B.mele(pave((0, .10, .92), (.27, .20, .94), None, .012), .01, p); B.mele(pave((0, .08, 1.80), (.31, .235, .045), None, .01), .01, p); [B.mele(pave((x, -.12, 1.92), (.045, .035, .085), None, .008), .006, p) for x in (-.255, -.085, .085, .255)]; [B.mele(pave((s * .27, .06, 1.92), (.035, .06, .085), None, .008), .006, p) for s in (-1, 1)]
        B.mele(cap((0, .12, 1.86), (0, .12, 2.36), .19, .012), .008, o); B.mele(ell((0, .12, 2.40), (.034, .034, .034)), .006, c_["or"]); B.mele((lambda X, Y, Z: np.maximum(np.maximum(np.abs(X) - .150, Y + .02), np.where(Z > .82, np.sqrt((np.abs(X) + .14) ** 2 + (Z - .82) ** 2) - .290, -1)), (-.17, -.16, -.02), (.17, .0, 1.12)), .006, p, True); [B.mele(pave((x, -.10, 1.40), (.026, .06, .10), None, .01), .004, p, True) for x in (-.11, .11)]; [B.mele(pave((0, -.103, z), (.262, .006, .005), None, .002), .004, p, True) for z in (1.16, 1.28, 1.54, 1.66)]
        [B.mele(cap((x, .0, .84), (x, .0, 1.10), .010), .003, c_["brun"]) for x in (-.10, -.05, 0, .05, .10)]; [B.mele(cap((-.14, .0, z), (.14, .0, z), .009), .003, c_["brun"]) for z in (.90, .98, 1.05)]      # la herse, levée
    briques = lambda V, W: sur_(sur_(W, "gris", np.where((V[:, 1] < -.05) & (W[:, I["blanc"]] > .5) & (V[:, 2] < 1.78), .0045 - np.minimum(np.abs(np.mod(V[:, 2], .075) - .0375), np.where(np.mod(np.floor(V[:, 2] / .075 + .5), 2) > 0, np.abs(np.mod(V[:, 0], .15) - .075), np.abs(np.mod(V[:, 0] + .075, .15) - .075))), -1)), "nuit", np.where((V[:, 1] > .0) & (V[:, 1] < .08) & (np.abs(V[:, 0]) < .155) & (V[:, 2] < 1.10), .02, -1))
    return objetB((-.40, -.24, -.02), (.40, .40, 2.48), .0115, f, briques, True)
def arbre():      # celui où l'on grimpe pour couper des branches : un tronc tors, des touffes de feuilles
    rng = np.random.default_rng(12); T_ = [(-.26, 1.84, .16), (-.04, 2.10, .19), (.22, 1.92, .17), (.34, 1.62, .13), (-.34, 1.52, .12), (.10, 1.70, .13)]
    return objetB((-.56, .0, -.02), (.56, .44, 2.36), .0110, lambda B: (fil(B, courbe([(.03, .20, .0), (-.03, .21, .55), (.05, .22, 1.05), (.0, .22, 1.55), (-.02, .24, 1.95)], 7), .062, .014, c_["brun"], .034), [fil(B, courbe([(.02, .22, z), (x * .5, .22, z + .14), (x, .23, z + .34)], 5), .030, .012, c_["brun"], .016) for x, z in ((-.28, 1.14), (.30, 1.26), (.26, 1.50))], [B.mele(ell((x + r * a, .24 + .05 * b, z + r * c), (.066, .048, .062)), .014, c_["vert"]) for x, z, r in T_ for a, b, c in rng.uniform(-.85, .85, (13, 3))]), lambda V, W: sur_(W, "nuit", np.where(W[:, I["vert"]] > .5, np.sin(V[:, 0] * 61 + 3 * np.sin(V[:, 2] * 23)) * np.sin(V[:, 2] * 57 + 2 * np.sin(V[:, 0] * 19)) * .02 - .009, -1)), True)
def rameau(B): fil(B, courbe([(-.35, -.14, 1.62), (-.36, -.18, 1.86), (-.44, -.20, 2.02)], 7), .013, .004, OR, .006); [B.mele(cap((-.36 - .012 * i, -.18, 1.74 + .042 * i), (-.36 - .012 * i + s * .085, -.19, 1.80 + .040 * i), .013, .005), .004, OR) for i in range(6) for s in (-1, 1)]
def table():      # la nappe à grands plis, brodée, les pains, le plat, les calices
    onde = lambda X: np.abs(np.sin(X * 8.5 + .9 * np.sin(X * 3.7 + .8))) ** .60
    def nappe(X, Y, Z): b = np.clip((1.0 - Z) / .30, 0, 1); pl = .046 * onde(X) * b + .010 * np.abs(np.sin(X * 27 + 3 * Z)) * b * (1 - onde(X)); bas = .055 + .030 * np.sin(X * 8.5 + .9 * np.sin(X * 3.7 + .8)) ** 2; return np.maximum(np.maximum(np.abs(X) - 1.24, np.where(Y < 0, np.abs(Y + .02) - .20 - pl, Y - .18)), np.maximum(Z - 1.02, bas - Z)) * .7
    def f(B):
        B.mele((nappe, (-1.26, -.29, .02), (1.26, .24, 1.04)), .006, c_["blanc"]); [B.mele(pave((x, -.06, .06), (.05, .05, .08), None, .01), .006, c_["brun"]) for x in (-1.16, 1.16)]
        for x, y in ((-1.02, -.05), (-.70, -.10), (-.33, -.12), (.40, -.10), (.72, -.06), (1.04, -.11)): B.mele(ell((x, y, 1.035), (.066, .056, .034)), .004, c_["ocre"])
        B.mele(ell((.04, -.10, 1.035), (.125, .085, .022)), .004, c_["or"]); B.mele(ell((.04, -.10, 1.062), (.080, .050, .030)), .006, c_["ocre"]); [(B.mele(cap((x, -.08, 1.02), (x, -.08, 1.12), .014), .006, c_["or"]), B.mele(ell((x, -.08, 1.155), (.040, .040, .044)), .006, c_["or"]), B.mele(ell((x, -.08, 1.028), (.040, .040, .012)), .006, c_["or"])) for x in (-.17, -.86, .88)]
    def p(V, W):
        x, y, z = V.T; av = (y < -.10) & (W[:, I["blanc"]] > .5) & (z < 1.0); bas = z - .055 - .030 * np.sin(x * 8.5 + .9 * np.sin(x * 3.7 + .8)) ** 2; bande = lambda c, l: np.where(av, l - np.abs(bas - c), -1)
        W = sur_(W, "azur", bande(.135, .045)); W = sur_(W, "or", np.maximum(bande(.076, .009), bande(.194, .009))); W = sur_(W, "or", np.where(av & (np.abs(bas - .135) < .034), fleurs(x, bas - .135, .105, "fleur", 0), -1)); W = sur_(W, "rouge", bande(.040, .010)); return sur_(W, "gris", np.where(av & (bas > .23) & (z < .97), .0032 - np.minimum(np.abs(np.mod(x + z, .16) - .08), np.abs(np.mod(x - z, .16) - .08)), -1), .004)
    return objetB((-1.30, -.36, -.05), (1.30, .30, 1.24), .0105, f, p, True)
def coupe_(B): B.mele(ell((0, -.385, 1.215), (.040, .040, .010)), .004, OR); B.mele(cap((0, -.385, 1.215), (0, -.385, 1.275), .013), .005, OR); B.mele(ell((0, -.385, 1.335), (.062, .062, .062)), .006, OR); fil(B, [(.063 * math.cos(q), -.385 + .063 * math.sin(q), 1.335) for q in np.linspace(0, 6.2832, 21)], .006, .002, OR); B.mele(ell((0, -.385, 1.405), (.013, .013, .016)), .004, OR)      # la coupe ronde du plus vieux des rois
def vase(x=0, y=-.38, z=1.20): return lambda B: (B.mele(ell((x, y, z), (.045, .045, .012)), .004, OR), B.mele(cap((x, y, z), (x, y, z + .06), .014), .006, OR), B.mele(ell((x, y, z + .115), (.052, .052, .056)), .006, OR), B.mele(cap((x, y, z + .16), (x, y, z + .235), .030, .006), .006, OR), B.mele(ell((x, y, z + .25), (.014, .014, .016)), .004, OR))
def baton_(x, y): return lambda B: (B.mele(cap((x, y, .56), (x, y, 1.46), .017), .004, BOIS), fil(B, courbe([(x, y, 1.44), (x + .02, y, 1.54), (x + .085, y, 1.55), (x + .09, y, 1.48)], 6), .017, .004, BOIS))
def lange(B): B.mele((lambda X, Y, Z: np.maximum(np.maximum(np.abs(X) - .17 - .02 * np.sin(Z * 9), np.abs(Y + .36 + .016 * np.sin(X * 52 + Z * 5)) - .020), np.maximum(Z - 1.24, .62 + .05 * np.sin(X * 14) - Z)) * .8, (-.21, -.42, .54), (.21, -.30, 1.26)), .01, MANT); [B.mele(cap((s * .17, -.37, 1.17), (s * .235, -.36, .80), .034, .046), .016, MANT) for s in (-1, 1)]      # la tunique du Christ, ses deux manches qui pendent
# ─── LES CINQ SCÈNES ─────────────────────────────────────────────────────────
SEUL_OR = {}; ROI = {MANT: ("etoile", .125), ROBE: ("fleur", .105)}; APOTRE = {MANT: ("fleur", .125), ROBE: ("point", .080)}
def nativite():
    marie = perso("vert", "azur", G="pose", D="joue", style="C", tete_="voile", femme=True, graine=3.2, tourne=(.16, -.34, .16), nimbe=1, sway=0, regard=(.5, -.35), paup=.35, taille=.90)
    return [met(lit()), met(couverture()), met(marie, -.40, .02, .72, 8, .98, 0, 50, 1.0), met(etable()), met(creche(), .22, .22, .985, 0, .88), met(ane(), -.34, .38, .66, 8, .66), met(ane("brun", True), .84, .38, .66, 172, .66), met(rideau(-1.14, -.26, 2.02)), met(angelot("offre", "montre", regard=(.2, -.6), tourne=(.22, 0, -.15)), .12, .24, 2.26, 0, .80), met(banderole(), .14, .06, 2.055, 0, .70),
        met(perso("vert", "prune", "gris", G="baton", D="baton", style="B", tete_="long", barbe="longue", graine=7.1, tourne=(.20, 0, -.25), nimbe=1, avec=baton_(-.02, -.39), regard=(-.6, -.35), paup=.25), 1.08, -.16, 0, -28, .97)]
def mages():
    enfant = perso("prune", "prune", "ocre", G="offre", D="benit", pose="assis", style="N", tete_="court", graine=5.1, tourne=(.02, 0, .10), nimbe=2, sway=0, kt=1.55, regard=(-.2, -.3))
    return [met(trone(.29), .90, .10, 0, -20), met(perso("vert", "azur", "ocre", G="coeur", D="offre", pose="assis", style="C", tete_="voile", coiffe="couronne", femme=True, graine=5.4, tourne=(.18, 0, -.30), nimbe=1, sway=.0, regard=(-.5, -.5), paup=.30), .86, .04, .06, -26), met(enfant, .60, -.20, .60, -58, .46), met(couronne(.36, -.34)),
        met(perso("ocre", "prune", "gris", G="offre", D="offre", pose="genou", tete_="long", barbe="longue", graine=2.2, tourne=(-.16, 0, 0), avec=coupe_, semis=ROI, regard=(0, .2)), .04, -.10, 0, 52),
        met(perso("nuit", "vert", "brun", G="montre", D="offre", tete_="court", barbe="courte", coiffe="couronne", graine=8.4, tourne=(-.04, 0, .50), avec=vase(-.07, -.37), semis=ROI, regard=(.7, .4)), -.48, .06, 0, 6), met(perso("prune", "azur", "brun", G="offre", D="coeur", style="A", tete_="ange", coiffe="couronne", graine=4.9, tourne=(-.02, 0, .35), avec=vase(.07, -.37), semis=ROI, regard=(.6, 0)), -1.02, -.02, 0, 24, .95),
        met(angelot("coeur", "coupe", regard=(-.5, .3), tourne=(-.02, 0, -.25)), .06, .24, 2.17, 0, .80), met(etoile(-.088, 2.515, .125))]
def bapteme():
    ch = porte_en([figure_(dict(chev="long", barbe="courte", sourire=.05, graine=6.6, ht=.0058, paup=.30, regard=(0, -.4)), "brun", "blanc")] + [nimbe_(True)], lambda v: v @ rot(.16, 0, -.10).T + np.array([0, -.004, 1.735]))
    return [met(eau()), met(torse() + ch, 0, .02, -.04, 0, .97), met(rocher(-.98, .34, .30)), met(perso("brun", "brun", "brun", G="offre", D="verse", style="N", tete_="long", barbe="longue", graine=9.9, tourne=(.14, 0, 0), nimbe=1, semis={ROBE: ("poil", .052), MANT: ("poil", .052)}, regard=(0, -.4), avec=lambda B: (B.mele(ell((-.15, -.50, 1.755), (.060, .055, .036)), .004, OR), B.mele(cap((-.15, -.55, 1.735), (-.15, -.60, 1.62), .012, .004), .004, OR))), -.80, .02, .20, 74, .90),
        met(ailes(.72, "azur") + perso("blanc", "prune", "ocre", G="offre", D="offre", style="N", tete_="ange", coiffe="bandeau", femme=True, graine=2.7, tourne=(.16, 0, -.15), nimbe=1, avec=lange, regard=(-.6, -.2)), .92, .04, .02, -40, .92), colombe(0, 2.27)]
def entree():
    dis = lambda robe, mant, chev, tete_, barbe, g, **k: perso(robe, mant, chev, G="repos", D="coeur", tete_=tete_, barbe=barbe, graine=g, tourne=(.05, 0, .30), nimbe=1, semis=APOTRE, regard=(.5, 0), **k)
    return [met(ane(), .02, .02, 0, 0, .98), met(perso("prune", "azur", G="repos", D="benit", pose="assis", style="C", tete_="long", barbe="courte", graine=1.7, tourne=(.05, 0, -.45), nimbe=2, sway=0, regard=(.1, -.1)), -.12, -.05, .66, 66, .92),
        met(dis("vert", "blanc", "gris", "tonsure", "courte", 6.2), -.80, .16, .02, 46, .96), met(dis("ocre", "rouge", "brun", "ange", None, 3.8), -1.02, -.14, 0, 44, .92), met(dis("nuit", "ocre", "brun", "court", "longue", 9.3), -.58, .34, .10, 40, .98), met(dis("azur", "vert", "brun", "long", "courte", 4.4), -1.12, .34, .10, 40, .98),
        met(arbre(), .48, .16, 0, 0, 1.0), met(perso("rouge", "rouge", "brun", G="montre", D="tend", pose="assis", style="N", tete_="court", graine=5.1, tourne=(.10, 0, -.2), semis=SEUL_OR, kt=1.25, regard=(-.4, -.3)), .52, .16, 1.42, -40, .50),
        met(porte(), 1.06, .12, 0, 0, .96), met(perso("prune", "prune", "ocre", G="coeur", D="benit", style="N", tete_="court", graine=6.6, tourne=(.0, 0, -.35), kt=1.15, regard=(-.6, .1)), 1.06, -.02, 0, -24, .50), met(perso("nuit", "ocre", "brun", G="etend", D="etend", pose="genou", style="N", tete_="court", barbe="courte", graine=8.8, tourne=(.20, 0, 0), semis=SEUL_OR, regard=(0, .2)), .78, -.22, 0, -78, .66), met(manteau(.34, .32))]
def cene():
    A = [("vert", "ocre", "gris", "court", "courte", "coeur", "table"), ("azur", "blanc", "brun", "long", "longue", "table", "coeur"), ("rouge", "vert", "brun", "court", "courte", "table", "offre"), None, ("ocre", "nuit", "ocre", "ange", None, "coeur", "repos"), ("prune", "vert", "gris", "chauve", "longue", "offre", "table"), ("vert", "rouge", "brun", "court", "pointe", "table", "montre")]; L = []
    for i, a in enumerate(A):
        x = (i - 3) * .365
        if a is None: L.append(met(perso("prune", "azur", G="table", D="benit", tete_="long", barbe="courte", graine=1.7, tourne=(.06, 0, .10), nimbe=2, sway=0, taille=.86, regard=(.3, -.2)), x, .16, .02, 0, 1.0)); continue
        jean = i == 4; L.append(met(perso(a[0], a[1], a[2], G=a[5], D=a[6], tete_=a[3], barbe=a[4], graine=2.3 + i * 1.7, tourne=(.34, .30, -.30) if jean else (.08, 0, (3 - i) * .16), nimbe=1, sway=.02, taille=.90 if not jean else 1.0, semis=APOTRE, paup=1.0 if jean else .15, regard=(np.sign(3 - i) * .5, 0)), x - (.05 if jean else 0), .15, -.13 if jean else -.03 + .02 * (i % 2), (3 - i) * 7, .97, 0))      # Jean dort contre le Christ
    for i, a in enumerate([("ocre", "azur", "brun", "long", "courte"), ("blanc", "rouge", "gris", "tonsure", "courte"), ("azur", "ocre", "brun", "court", "longue"), ("blanc", "vert", "brun", "ange", None), ("rouge", "blanc", "brun", "court", "courte")]): L.append(met(perso(a[0], a[1], a[2], G="repos", D="repos", style="N", tete_=a[3], barbe=a[4], graine=11 + i * 2.1, tourne=(.10, 0, (2 - i) * .18), nimbe=1, taille=1.0, semis=SEUL_OR, regard=(np.sign(2 - i) * .5, 0)), (-.92, -.55, .30, .60, .93)[i], .30, .15 + .03 * (i % 2), 0, .97))
    # Judas : seul de l'autre côté de la table, sans nimbe, la robe jaune, la bourse à la main
    return L + [table(), met(perso("ocre", "ocre", "rouge", G="offre", D="repos", pose="genou", style="N", tete_="court", barbe="pointe", graine=4.1, tourne=(-.32, 0, 0), semis=None, avec=lambda B: bourse(B, (-.13, -.21, 1.09))), .60, -.36, 0, -122, .80)]
SCENES = {"nativite": nativite, "mages": mages, "bapteme": bapteme, "entree": entree, "cene": cene}
if __name__ == "__main__" and "--" in sys.argv:
    A = sys.argv[sys.argv.index("--") + 1:]; sc = bpy.context.scene
    for nom in (A[1].split(",") if len(A) > 1 and A[1] != "-" else SCENES):
        s = {"hv": [], "ht": [], "hm": [], "bv": [], "bt": [], "bm": []}; nh = nb = 0; t0 = time.time()
        for f in SCENES[nom]():
            for v, t, m, V, T, M_ in f:
                k = np.abs(v[t][:, :, 0]).max(1) < 1.33      # derrière les colonnettes, plus rien
                if k.sum() < 40: continue
                u, inv = np.unique(t[k], return_inverse=True); s["hv"].append(v[u].astype(f4)); s["ht"].append(inv.reshape(-1, 3).astype(np.int32) + nh); s["hm"].append(np.asarray(m)[k].astype(np.uint8)); nh += len(u)
                k = np.abs(V[T][:, :, 0]).max(1) < 1.33
                if k.sum() < 40: continue
                u, inv = np.unique(T[k], return_inverse=True); V, M_, T = V[u].astype(f4), np.asarray(M_)[u], inv.reshape(-1, 3).astype(np.int32); kd = KDTree(len(V)); [kd.insert(p, i) for i, p in enumerate(V)]; kd.balance(); aire = float(np.linalg.norm(np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]), axis=1).sum() / 2)
                a, b = reduit("r", V, T, min(len(T), max(70, int(aire * 170))), sc.collection); q = np.array([M_[kd.find(p)[1]] for p in a]); s["bv"].append(a); s["bt"].append(b + nb); s["bm"].append(np.array([np.bincount(z).argmax() for z in q[b]], np.uint8)); nb += len(a)
        s = {k: np.concatenate(L) for k, L in s.items()}; np.savez_compressed(os.path.join(A[0], f"cloture-{nom}.npz"), **s); print("SCÈNE", nom, len(s["ht"]), "/", len(s["bt"]), "facettes", round(time.time() - t0), "s", flush=True)
