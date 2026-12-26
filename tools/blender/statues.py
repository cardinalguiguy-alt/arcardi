"""
 statues.py — LES STATUES DE LA CATHÉDRALE, SCULPTÉES (2026-12-25)
 Guillaume : « cherche des références en ligne pour détailler les statues », « art gothique, digne et beau ». Avant : une toupie drapée, une boule pour la tête.
 REGARDÉ AVANT DE SCULPTER (photos de Wikimedia Commons et de Wikipédia) : l'Ange au sourire et la Visitation de Reims (cape nouée sur la poitrine, plis en cuvette tirés d'une hanche à
 l'autre, cascade de plis sous la main, voile, ailes en écailles, socle à arcatures) ; l'Église et la Synagogue de Strasbourg (corps en S, ceinture haute, longs plis serrés qui s'écrasent sur
 les pieds) ; le puits de Moïse à Dijon (barbe en mèches, rouleau, livre). Yeux en amande, sourcils arqués, nez long, bouche petite : Columbia, « Work of the Sculptors » (Amiens).
 COMMENT : chaque figure est un champ de distances (des volumes qui se fondent, des plis qui le creusent) dont openvdb tire la surface ; la tête à part, deux fois plus fine. Deux
 finesses sortent : `haut` pour les panoramas de Blender, `bas` pour le volume du jeu (`maille`) — la MÊME figure, sinon la peinture ne tomberait pas sur la forme.
 USAGE : blender -b -P tools/blender/statues.py -- <dossier> [nom,nom…]     écrit <dossier>/statue-<nom>.npz
 REPÈRE : pieds en z = 0, tête à 2, tournée vers −Y ; +X est la gauche de la statue.
"""
import sys, os, math, numpy as np, bpy
try: import openvdb
except ImportError: import pyopenvdb as openvdb
f4 = np.float32
def lisse(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def smin(a, b, k): h = np.clip(.5 + .5 * (b - a) / k, 0, 1); return b + (a - b) * h - k * h * (1 - h)
smax = lambda a, b, k: -smin(-a, -b, k)
class Bloc:
    """ Une grille ; on y fond des volumes. Chacun ne se calcule que dans sa boîte. """
    def __init__(s, lo, hi, h):
        s.lo, s.h = np.array(lo, f4), h; n = [int(math.ceil((b - a) / h)) + 1 for a, b in zip(lo, hi)]; s.ax = [np.float32(a + h * np.arange(k)) for a, k in zip(lo, n)]; s.D = np.full(n, .5, f4); s.M = np.zeros(n, np.uint8)
    def mele(s, prim, k=.02, m=None, moins=False):
        f, lo, hi = prim; t = []
        for i in range(3): a = int(max(0, math.floor((lo[i] - k * 1.5 - .02 - s.lo[i]) / s.h))); b = int(min(len(s.ax[i]), math.ceil((hi[i] + k * 1.5 + .02 - s.lo[i]) / s.h) + 1)); t.append(slice(a, b))
        if any(q.stop <= q.start for q in t): return
        X, Y, Z = s.ax[0][t[0]][:, None, None], s.ax[1][t[1]][None, :, None], s.ax[2][t[2]][None, None, :]; d = f(X, Y, Z).astype(f4); t = tuple(t); D = s.D[t]
        if m is not None and not moins: s.M[t] = np.where(d < D, m, s.M[t])
        s.D[t] = smax(D, -d, k) if moins else smin(D, d, k)
    def maille(s, adapt=0.0):
        g = openvdb.FloatGrid(background=.5); g.copyFromArray(s.D); p, t, q = g.convertToPolygons(isovalue=0.0, adaptivity=adapt); i = np.clip(np.rint(p).astype(int), 0, np.array(s.D.shape) - 1); mat = s.M[i[:, 0], i[:, 1], i[:, 2]]; v = p * s.h + s.lo
        T = np.concatenate([q[:, [0, 1, 2]], q[:, [0, 2, 3]], t]) if len(t) else np.concatenate([q[:, [0, 1, 2]], q[:, [0, 2, 3]]]); return v.astype(f4), T[:, ::-1].astype(np.int32), mat
# ─── LES VOLUMES ─── chacun rend (distance, coin bas, coin haut)
def cap(a, b, r1, r2=None):
    a, b = np.array(a, float), np.array(b, float); r2 = r1 if r2 is None else r2; ab = b - a; L = max(1e-9, float(ab @ ab)); r = max(r1, r2)
    def f(X, Y, Z): px, py, pz = X - a[0], Y - a[1], Z - a[2]; h = np.clip((px * ab[0] + py * ab[1] + pz * ab[2]) / L, 0, 1); return np.sqrt((px - ab[0] * h) ** 2 + (py - ab[1] * h) ** 2 + (pz - ab[2] * h) ** 2) - (r1 + (r2 - r1) * h)
    return f, np.minimum(a, b) - r, np.maximum(a, b) + r
def ell(c, r, R=None):
    c, r = np.array(c, float), np.array(r, float); m = max(r)
    def f(X, Y, Z):
        p = [X - c[0], Y - c[1], Z - c[2]]
        if R is not None: p = [R[0][i] * p[0] + R[1][i] * p[1] + R[2][i] * p[2] for i in range(3)]
        k0 = np.sqrt((p[0] / r[0]) ** 2 + (p[1] / r[1]) ** 2 + (p[2] / r[2]) ** 2); k1 = np.sqrt((p[0] / r[0] ** 2) ** 2 + (p[1] / r[1] ** 2) ** 2 + (p[2] / r[2] ** 2) ** 2) + 1e-6; return k0 * (k0 - 1) / k1
    e = m if R is not None else r; return f, c - e, c + e
def pave(c, d, R=None, rond=.006):
    c, d = np.array(c, float), np.array(d, float); m = float(np.linalg.norm(d))
    def f(X, Y, Z):
        p = [X - c[0], Y - c[1], Z - c[2]]
        if R is not None: p = [R[0][i] * p[0] + R[1][i] * p[1] + R[2][i] * p[2] for i in range(3)]
        q = [np.abs(p[i]) - d[i] + rond for i in range(3)]; return np.sqrt(np.maximum(q[0], 0) ** 2 + np.maximum(q[1], 0) ** 2 + np.maximum(q[2], 0) ** 2) + np.minimum(np.maximum(q[0], np.maximum(q[1], q[2])), 0) - rond
    return f, c - m, c + m
def rot(ax=0, ay=0, az=0):
    c, s = math.cos, math.sin; X = np.array([[1, 0, 0], [0, c(ax), -s(ax)], [0, s(ax), c(ax)]]); Y = np.array([[c(ay), 0, s(ay)], [0, 1, 0], [-s(ay), 0, c(ay)]]); Z = np.array([[c(az), -s(az), 0], [s(az), c(az), 0], [0, 0, 1]]); return Z @ Y @ X
def fil(B, Q, r, k=.006, m=None, r2=None, moins=False):      # un cordon le long de points
    n = len(Q) - 1; r2 = r if r2 is None else r2
    for i in range(n): B.mele(cap(Q[i], Q[i + 1], r + (r2 - r) * i / n, r + (r2 - r) * (i + 1) / n), k, m, moins)
def courbe(P, n=10):      # Catmull-Rom
    P = [np.array(p, float) for p in P]; P = [2 * P[0] - P[1]] + P + [2 * P[-1] - P[-2]]; o = []
    for i in range(1, len(P) - 2):
        for j in range(n): t = j / n; o.append(.5 * ((2 * P[i]) + (P[i + 1] - P[i - 1]) * t + (2 * P[i - 1] - 5 * P[i] + 4 * P[i + 1] - P[i + 2]) * t * t + (3 * P[i] - P[i - 1] - 3 * P[i + 1] + P[i + 2]) * t ** 3))
    return o + [P[-2]]
courbe2 = lambda P, n=10: [(float(q[0]), float(q[1])) for q in courbe([(x, z, 0) for x, z in P], n)]
# ─── LE CORPS ───────────────────────────────────────────────────────────────
PEAU, ROBE, MANT, OR, CHEV = 1, 2, 3, 4, 5; IRIS, OEIL, LEVRE = 6, 7, 8      # les trois dernières ne se voient que sur une statue peinte (`statue`, nef.py)
interp = lambda z, T, i: np.interp(z, [t[0] for t in T], [t[i] for t in T]).astype(f4)
def corps(o):
    """ La robe et le manteau. o : sway (la hanche), style (A drapé en travers, B cape nouée, C cape ouverte, D chasuble), cote (1 : tiré vers la gauche de la statue, −1 : l'autre), voile, h (finesse). """
    st, cote, sway, g = o["style"], o.get("cote", 1), o.get("sway", .055), o.get("graine", 1.0); large = .86 if o.get("ailes") else .42; B = Bloc((-large, -.40, -.03), (large if o.get("coiffe") != "mitre" else .50, .36, 1.98 if o.get("ailes") or o.get("coiffe") == "mitre" else 1.76), o.get("h", .006)); X, Y, Z = B.ax[0][:, None, None], B.ax[1][None, :, None], B.ax[2][None, None, :]
    """ 2026-12-26 — `droit` (Guillaume : « correction posturale de certaines vierges : moins de déhanché, plus de décence », puis « tête bien penchée seulement, comme l'iconographie le veut »). REGARDÉ (Wikimedia Commons) : la Vierge de l'Annonciation de
       Reims (portail central, la deuxième à partir de la gauche), d'aplomb sur ses deux pieds, longs plis verticaux, les mains basses, la tête inclinée ; celle d'Amiens (portail de la Mère Dieu), le manteau fermé sur les deux épaules, le livre contre elle.
       Puis Guillaume : « le contraposto doit être discret, c'est à dire que le drapé doit recouvrir tout excès » : la hanche ne part plus que de 2 cm (7 ou 8 avant), et rien ne marque l'étoffe.
       Donc : pas de genou, une taille à peine marquée, pas de ceinture qui pend, un manteau (style V) qui ne s'ouvre que d'une main devant. Le mouvement est tout entier dans la tête (`tourne`). """
    droit = o.get("droit", False)
    # la ligne de la figure : la hanche part d'un côté, les épaules reviennent, la tête suit
    cx = (interp(Z, [(0, 0), (.45, .35), (.95, 1), (1.25, .35), (1.5, -.45), (1.75, -.35)], 1) * sway * cote); cy = interp(Z, [(0, 0), (.6, -.01), (1.0, -.022), (1.35, .0), (1.6, .012)], 1); x, y = X - cx, Y - cy; a = np.arctan2(x, -y); rho = np.sqrt(x * x + y * y)
    fem = o.get("femme", False); ceint = 1.20 if fem else 1.13; PR = [(-.03, .235, .195), (0, .235, .195), (.10, .208, .172), (.5, .182, .150), (.92, .180, .140), (ceint, .152 if droit else .126 if fem else .146, .112 if droit else .100 if fem else .112), (1.36, .152 if fem else .165, .122), (1.455, .166 if fem else .178, .106), (1.52, .132, .090), (1.585, .072, .066), (1.64, .054, .054), (1.80, .050, .050)]
    ell_r = lambda rx, ry: 1 / np.sqrt((np.sin(a) / rx) ** 2 + (np.cos(a) / ry) ** 2); rx, ry = interp(Z, PR, 1), interp(Z, PR, 2); r0 = ell_r(rx, ry)
    genou = np.exp(-((a + .38 * cote) / .42) ** 2 - ((Z - .60) / .20) ** 2) * (0 if droit else 1); r0 = r0 + .040 * genou      # la jambe libre pousse l'étoffe
    def plis(n, penche, graine, haut, bas, amp):      # des plis en tuyaux : arrondis dehors, vifs au creux ; chacun naît à sa hauteur
        u = n * a + 1.15 * np.sin(2 * a + graine) + .7 * np.sin(5 * a + 2.1 * graine) + penche * (haut - Z) * 2.2 + .30 * np.sin(9 * Z + graine * 3 + 2 * a); i = np.floor(u / (2 * np.pi)); nais = haut - (haut - bas) * .55 * (.5 + .5 * np.sin(i * 12.9898 + graine * 78.2)); return amp * np.abs(np.sin(u / 2)) ** .75 * lisse(0, 1, (nais - Z) / .22)
    robe = r0 + (1 - .75 * genou) * plis(19 if fem else 16, .30 * cote, g, ceint, 0, .030) - .006; robe += lisse(ceint - .05, ceint + .03, Z) * lisse(1.56, 1.40, Z) * .008 * np.abs(np.sin(11 * a + .8 * np.sin(2 * a + g) + 1.6 * (Z - ceint) * a)) ** .8
    bas = lisse(.13, 0, Z); robe += bas * bas * (.045 * np.abs(np.sin((9.5 * a + 1.4 * np.sin(3 * a + g) + Z * 14))) + .012)      # l'étoffe s'écrase et casse sur les pieds
    d = (rho - robe) * .82; d = smax(d, Z - 1.66, .02); d = smax(d, -Z, .004); B.D = d.astype(f4) * np.ones(B.D.shape, f4); B.M[:] = ROBE
    if o.get("col", True): fil(B, [((.077) * math.sin(t) + float(np.interp(1.60, [1.5, 1.75], [-.45, -.35])) * sway * cote, .012 - .072 * math.cos(t), 1.568 + .012 * math.cos(t)) for t in np.linspace(-math.pi, math.pi, 25)], .0085, .004, OR)
    if st != "D":      # la ceinture, et son bout qui pend
        cb = float(np.interp(ceint, [.95, 1.25], [1, .35])) * sway * cote; fil(B, [(cb + (.133 if fem else .153) * math.sin(t), -.012 - (.107 if fem else .119) * math.cos(t), ceint + .006 * math.sin(3 * t)) for t in np.linspace(-math.pi, math.pi, 33)], .0115, .004, OR)
        if (fem or st == "C") and not droit: fil(B, courbe([(cb + .01, -.128, ceint), (cb + .022, -.160, ceint - .16), (cb + .012, -.176, ceint - .36), (cb + .02, -.184, ceint - .55)], 5), .0085, .004, OR)
    # LE MANTEAU : une seconde peau, là où `m` (en mètres) est positif
    ep = interp(Z, [(0, .026), (.6, .028), (1.1, .030), (1.42, .024), (1.52, .024), (1.60, .020), (1.75, .010)], 1); xs = x * cote; front = np.abs(a) < 1.75; rm = r0 + ep
    def bord(m, r): return r + .0075 * np.exp(-((m - .012) / .0075) ** 2)      # l'ourlet
    if st in "ABCV":
        ouv = interp(Z, {"A": [(0, 1.15), (1.0, 1.05), (1.35, .86), (1.50, .62), (1.62, .95)], "B": [(0, 1.05), (1.0, .98), (1.30, .74), (1.44, .40), (1.53, .56), (1.62, 1.0)], "C": [(0, 1.0), (.9, 1.12), (1.30, 1.02), (1.46, .74), (1.55, .80), (1.62, 1.1)], "V": [(0, .50), (.9, .46), (1.25, .50), (1.40, .56), (1.50, .62), (1.62, 1.0)]}[st], 1); dos = (np.abs(a) - ouv - .05 * np.sin(Z * 9 + g)) * .19; dos = np.minimum(dos, Z - .085 - .05 * np.abs(np.sin(6 * a + g))); m = dos; r_dos = rm + plis(13, .1 * cote, g + 2, 1.42, .1, .034)
        if st in "AB":
            # le pan tiré en travers : du bas d'une hanche à la main de l'autre côté, en cuvettes
            low = (.26 if st == "A" else .42) + 1.10 * (xs + .20) + .9 * np.maximum(0, xs - .02) ** 2 + .020 * np.sin(26 * xs + g) + .010 * np.sin(47 * xs + 2 * g); up = (1.02 if st == "A" else 1.0) + .34 * (xs + .20); pan = np.minimum(np.minimum(Z - low, up - Z), .5); pan = np.where(front, pan, np.where(xs * 1 < 0, pan, -.5)); s = Z - .52 * xs - 2.6 * (xs - .055) ** 2; fr = np.abs(np.sin(np.pi * (s / .072 + .55 * np.sin(6 * xs + g) + .42 * np.sin(9 * s + g)))) ** .62; am = (.023 + .009 * np.sin(17 * s + g)) * lisse(0, .10, pan) * (1 - .55 * genou); r_pan = rm + .010 + am * fr
            m = np.maximum(m, pan); r_ = np.where(pan > dos, np.maximum(r_pan, np.where(dos > 0, r_dos, 0)), r_dos)
        else: r_ = r_dos
        r_ = np.where(m > 0, bord(m, r_), r_); dm = smax((rho - r_) * .82, -m * .85, .010); dm = smax(dm, Z - 1.655, .02); dm = smax(dm, -Z + .012, .004); B.M = np.where(dm < B.D, MANT, B.M).astype(np.uint8); B.D = smin(B.D, dm.astype(f4), .006)
        if droit:      # 2026-12-26 — le galon : une bande brodée au bord du manteau, comme sur toutes les Vierges peintes ; elle suit la surface (on la cherche le long de chaque rayon) et cache la limite des deux étoffes, que la grille rend en escalier
            for s_ in (-1, 1):
                Q = []
                for z in np.linspace(.13, 1.41, 40):
                    k = int(np.argmin(np.abs(B.ax[2] - z))); a0 = s_ * (float(ouv.ravel()[k]) + .05 * math.sin(z * 9 + g) - .035); cz = float(cy.ravel()[k]); rr = max(next((r for r in np.arange(.33, .06, -.003) if B.D[int(np.argmin(np.abs(B.ax[0] - float(cx.ravel()[k]) - r * math.sin(a0 + e)))), int(np.argmin(np.abs(B.ax[1] - (cz - r * math.cos(a0 + e))))), k] < 0), .1) for e in (0, s_ * .05)); Q.append((rr, a0, z, cz))
                R_ = np.convolve(np.pad([q[0] for q in Q], 2, mode="edge"), [.1, .2, .4, .2, .1], "valid"); fil(B, [(float(np.interp(z, B.ax[2], cx.ravel())) + r * math.sin(a0), cz - r * math.cos(a0), z) for r, (_, a0, z, cz) in zip(R_, Q)], .0125, .004, OR)
        if st in "BCV":      # le fermail : une cordelette nouée sur la poitrine (Reims)
            z0 = 1.445; c0 = -.4 * sway * cote; fil(B, courbe([(c0 - .085, -.098, z0 + .020), (c0 - .04, -.126, z0 + .003), (c0, -.133, z0), (c0 + .04, -.126, z0 + .003), (c0 + .085, -.098, z0 + .020)], 6), .010, .006, OR); B.mele(ell((c0, -.137, z0), (.025, .013, .025)), .004, OR); B.mele(ell((c0, -.148, z0), (.011, .010, .011)), .003, OR)
        if st in "AB":      # la cascade : des tuyaux de longueurs inégales sous la main qui retient le pan
            hx = .150 * cote + .8 * sway * cote; PL_ = np.array([.36, .50, .42, .60, .52, .70], f4)
            def cas(X, Y, Z): q = (X - hx) * cote + .045 + .035 * (Z - 1.1); i = np.clip(np.floor(q / .022), 0, 5).astype(int); fr = np.clip(q / .022 - i, 0, 1); ys = -.140 + .50 * np.maximum(0, q) ** 1.35 - .024 * np.sin(np.pi * fr) ** .6 * lisse(1.16, .96, Z) * (1 + .35 * np.sin(9 * Z + 2 * i)) - .010; zb = PL_[i] + .055 * np.abs(fr - .5); return np.maximum(np.maximum(np.abs(Y - ys) - .0105, np.maximum(-q, q - .110) * .8), np.maximum(Z - 1.150 + 5.0 * (q - .055) ** 2, zb - Z) * .8)
            B.mele((cas, (hx - .16, -.24, .30), (hx + .16, .02, 1.19)), .010, MANT)
    elif st == "D":      # la chasuble en cloche, ses plis en V, l'orfroi
        pan = Z - (.60 + 1.5 * np.abs(x) ** 1.6 * 1.6); pan = np.minimum(pan, 1.60 - Z); s = Z - 1.05 * np.abs(x) ** 1.15; r_ = ell_r(interp(Z, [(.4, .232, .185), (.9, .230, .172), (1.25, .214, .150), (1.45, .194, .122), (1.53, .140, .098), (1.60, .078, .072), (1.66, .066, .064), (1.8, .06, .06)], 1), interp(Z, [(.4, .232, .185), (.9, .230, .172), (1.25, .214, .150), (1.45, .194, .122), (1.53, .140, .098), (1.60, .078, .072), (1.66, .066, .064), (1.8, .06, .06)], 2)); r_ = r_ + .020 * np.abs(np.sin(np.pi * s / .095 + .5 * np.sin(4 * a))) ** .7 * lisse(1.45, 1.2, Z) + .012 * np.exp(-(x / .034) ** 4) * (y < 0); r_ = np.where(pan > 0, bord(pan, r_), r_); dm = smax((rho - r_) * .82, -pan * .8, .010); B.M = np.where(dm < B.D, MANT, B.M).astype(np.uint8); B.D = smin(B.D, dm.astype(f4), .006); [B.mele(ell((float(np.interp(z, [.5, .95, 1.25, 1.5], [.4, 1, .35, -.45])) * sway * cote, -.205 - .012 + .06 * lisse(1.1, 1.5, z), z), (.013, .010, .013)), .004, OR) for z in np.arange(.72, 1.46, .085)]
    for sx, yy in ((-1, -.222), (1, -.205)): B.mele(ell((sx * .085 + .01, yy, .028), (.036, .062, .026)), .010, OR if droit else PEAU)      # les pieds sortent de l'ourlet : nus, comme le veut l'iconographie des prophètes, des apôtres et des anges ; chaussés pour la Vierge et les saintes
    t = np.linspace(0, 2 * math.pi, 9)[:-1]; B.mele(pave((0, 0, -.012), (.25, .225, .018), None, .008), .004, ROBE); return B
def bras(B, epaule, coude, main, m=MANT, geste="tient", vers=(0, -1, 0), sx=1):
    """ La manche, le poignet, la main et ses doigts. `vers` : où pointent les doigts. """
    e, c, h = [np.array(q, float) for q in (epaule, coude, main)]; B.mele(cap(e, c, .056, .053), .022, m); u = (h - c) / np.linalg.norm(h - c); p = h - u * .055; B.mele(cap(c, p, .053, .046), .016, m)
    for i in range(5): q = c + (p - c) * (.12 + .18 * i); w = np.cross(u, [0, 0, 1.]); w /= np.linalg.norm(w) + 1e-9; v = np.cross(w, u); fil(B, [q + (w * math.cos(t) + v * math.sin(t)) * (.0505 - .006 * i / 5) + u * .012 * math.sin(2 * t + i) for t in np.linspace(0, 2 * math.pi, 13)], .0072, .007, m)      # les plis de la manche
    B.mele(cap(p - u * .01, h, .030, .025), .006, ROBE); d = np.array(vers, float); d /= np.linalg.norm(d); w = np.cross(d, u if abs(d @ u) < .9 else [0, 0, 1.]); w /= np.linalg.norm(w) + 1e-9; n = np.cross(w, d); B.mele(cap(h, h + d * .046, .025, .028), .010, PEAU)
    for i in range(4):
        b = h + d * .060 + w * (i - 1.5) * .0162; l = [.058, .068, .062, .048][i]
        if geste == "benit" and i in (2, 3): Q = [b, b + d * .022 + n * .012, b + d * .010 + n * .030]      # la main qui bénit : deux doigts levés, deux repliés
        elif geste == "tient": Q = [b, b + d * l * .55 + n * .008, b + d * l * .80 + n * .030]
        else: Q = [b, b + d * l * .6 + n * .003, b + d * l + n * .008]
        fil(B, Q, .0098, .003, PEAU, .0082)
    q = h + d * .012 + w * .024; fil(B, [q, q + d * .026 + w * .010 + n * .006, q + d * .046 + w * .004 + n * .016], .0098, .004, PEAU, .008); return h + d * .05 + n * .02
# ─── LA TÊTE ─── vingt-cinq centimètres sur huit têtes de haut : à elle seule, sa grille, deux fois plus fine
# le bord des paupières, à la distance x du milieu du visage : en haut selon `paup`, en bas le trait sculpté
def bord_bas(x): return np.interp(x, [.0135, .020, .0322, .045, .0515], [.0098, .0062, .0040, .0048, .0066])
SOURCIL = tuple(np.array(courbe2([(.0120, .0385), (.0210, .0432), (.0350, .0440), (.0540, .0345)], 5)).T)
OEIL_ = (lambda s: (s * .0325, -.0738, .0115), (.0180, .0128, .0105))      # le globe : où, et ses demi-axes
def bord_haut(x, pa): return bord_bas(x) + (np.interp(x, [.0135, .020, .0322, .045, .0515], [.0104, .0148, .0168, .0128, .0074]) - bord_bas(x)) * (1 - .92 * pa)
# la ligne des lèvres : sa hauteur à la distance x du milieu, sa demi-largeur, la hauteur des deux lèvres
def bouche(x, so, doux): l = .0192 if doux else .0235; return -.0530 + ((.0017 + .0046 * so) if doux else (.0025 + .0050 * so)) * np.minimum(1, x / l) ** 2, l, .0050 if doux else .0058, .0066 if doux else .0078
barbu_ = lambda o: bool(o.get("barbe"))
def tete(o):
    B = Bloc((-.20, -.21, -.30), (.20, .19, .27), o.get("ht", .0031)); X, Y, Z = B.ax[0][:, None, None], B.ax[1][None, :, None], B.ax[2][None, None, :]; so = o.get("sourire", 0.0); vieux = o.get("vieux", False); fe = .80 if o.get("droit") or o.get("jeune") else 1; ride = fe == 1 and (vieux or so > .3 or bool(o.get("barbe"))); deux = lambda f: [f(s) for s in (-1, 1)]
    # 2026-12-26 — LES PROPORTIONS. Guillaume : « le menton est trop prononcé sur tes modèles. Fais des proportions de statues réalistes et belles », « je veux pas de vierge bogdanoff ». MESURÉ contre la règle des trois tiers (du sourcil au bas du
    #   nez = du bas du nez au menton) : le bas du visage faisait 88 mm pour 66, un tiers de trop, avec une boule au menton ; le nez sortait de 28 mm (20 en vrai) ; la bouche était large de 49 mm, deux fois le nez, et ses coins montaient même sans
    #   sourire. Refait d'après les deux Vierges du Metropolitan Museum : un ovale plein, le menton petit, rond, dans l'ovale et un peu en retrait des lèvres, la bouche à peine plus large que le nez, le sourcil en arc fin. `doux` : les femmes et les jeunes.
    doux = fe < 1; B.mele(ell((0, .012, .028), (.079, .097, .098)), .01, PEAU)
    if doux: B.mele(ell((0, -.018, -.0365), (.0635, .0705, .0635)), .032, PEAU); B.mele(ell((0, -.0635, -.0835), (.0190, .0160, .0150)), .026, PEAU); deux(lambda s: B.mele(ell((s * .034, -.0570, -.026), (.030, .0200, .030)), .024, PEAU))
    else:      # 2026-12-26 — LES HOMMES (Guillaume : « les hommes peuvent avoir des features plus marquées, c'était surtout pour la vierge ») : la pommette haute, la joue creusée dessous, la mâchoire carrée ; `v1`, `v2` : chacun un peu différent (le nez, la largeur)
        v1, v2 = math.sin(o.get("graine", 1) * 7.1), math.sin(o.get("graine", 1) * 3.7); B.mele(ell((0, -.018, -.040), (.0615 + .0020 * v2, .071, .066)), .03, PEAU); B.mele(ell((0, -.066, -.091), (.021, .018, .016)), .024, PEAU); deux(lambda s: B.mele(ell((s * .036, -.0570, -.026), (.023, .0200, .020)), .022, PEAU))
        deux(lambda s: B.mele(ell((s * .0430, -.0600, -.0090), (.0200, .0175, .0100)), .012, PEAU)); deux(lambda s: B.mele(ell((s * .0450, -.0800, -.0380), (.0130, .0165, .0190)), .014, PEAU, True))
    B.mele(cap((0, .015, -.08), (0, .025, -.24), .044, .056), .02, PEAU)
    deux(lambda s: B.mele(ell((s * .033, -.108, .012), (.0200, .0120, .0085) if doux else (.0200, .0140, .0105)), .015, PEAU, True)); deux(lambda s: B.mele(ell(OEIL_[0](s), OEIL_[1]), .003, PEAU)); fe < 1 and deux(lambda s: B.mele(ell((s * .0350, -.0685, .0290), (.0240, .0128, .0115)), .016, PEAU))      # sous le sourcil des femmes et des jeunes, la chair est pleine : la paupière la prolonge au lieu de sortir d'un creux comme un œuf
    # 2026-12-26 — LES PAUPIÈRES ET LE REGARD. Guillaume : « les yeux des statues de l'église ne doivent pas toujours regarder vers l'avant. la vierge doit regarder vers le bas, paupières mi closes, compare avec des sources ».
    #   REGARDÉ : deux Vierges à l'Enfant françaises du XIVe siècle, en gros plan (Metropolitan Museum, 467744 et 464593) : la paupière haute est une vraie coque, pleine, qui descend à la moitié de l'œil ; un pli la sépare du sourcil ; ce qui
    #   reste de l'œil est une fente presque droite. Donc : le trait du haut reste où il était (c'est le pli), et une coque descend du pli jusqu'au bord, d'autant plus bas que `paup` est grand (0 : l'œil ouvert, 1 : clos). Le bord vient de
    #   `bord_haut`, que la peinture (`visage`) lit aussi : la peinture ne peut pas s'écarter de la sculpture.
    #   Puis, pendant le travail : « pas de paupières gonflées ou d'yeux globuleux ». Le trait des paupières était un cordon de 5 mm posé jusqu'à 8 mm EN AVANT de l'œil : c'était lui, le gonflement. Tout suit maintenant la surface du globe
    #   (`sur`) : la paupière est une coque de 1,3 mm, son pli un sillon creusé et non un bourrelet, le bord du bas un filet à demi noyé ; et le globe est un peu rentré.
    def peau(x, z, e=0):      # le point de la peau en (x, z), avancé de `e` : les sourcils et les lèvres se posent dessus, au lieu d'être placés à la main en avant
        i, k = int(round((x - B.lo[0]) / B.h)), int(round((z - B.lo[2]) / B.h)); c = B.D[i, :, k]; j = int(np.argmax(c < 0)); return (x, float(B.ax[1][j]) - B.h * float(-c[j] / max(1e-6, c[j - 1] - c[j])) - e, z)
    pa = o.get("paup", 0.0); co_, ro_ = OEIL_[0](1), OEIL_[1]; sur = lambda s, x, z, e=0: (s * x, co_[1] - (ro_[1] + e) * math.sqrt(max(.06, 1 - ((x - co_[0]) / (ro_[0] + e)) ** 2 - ((z - co_[2]) / (ro_[2] + e)) ** 2)), z)
    for s in (-1, 1):
        f_, lo_, hi_ = ell(OEIL_[0](s), [q + .0013 for q in ro_]); c_ = lambda X, Y, Z, s=s, f_=f_: smax(f_(X, Y, Z), (bord_haut(s * X, pa) - Z) * .85, .0006); B.mele((c_, lo_, hi_), .0008, PEAU)
        pli = np.interp(s * X, [.0150, .022, .0322, .043, .0500], [.0135, .0186, .0204, .0172, .0118]); B.D += (.0015 * np.exp(-((Z - pli) / .0021) ** 2) * lisse(.0135, .0200, s * X) * lisse(.0525, .0440, s * X) * (Y < -.055)).astype(f4)      # le pli : une ride douce. Creusé au cordon, plus fin que la grille, il sortait en pointillé
        fil(B, [sur(s, x, float(bord_bas(x)) - .0004) for x in np.linspace(.0150, .0505, 11)], .0012, .0014, PEAU)      # le bord du bas
    for s in (-1, 1):      # le sourcil qui file dans le nez
        if doux: fil(B, [peau(s * x, z, -.0002) for x, z in courbe2([(.0120, .0385), (.0210, .0432), (.0350, .0440), (.0540, .0345)], 5)], .0011, .0045, PEAU, .0006)
        else: fil(B, courbe([(s * .0075, -.0955, .024), (s * .014, -.0945, .0355), (s * .034, -.0890, .0400), (s * .058, -.0710, .0255)], 5), .0027, .011, PEAU, .0018)
        B.mele(ell((s * .0082, -.0965, -.0262), (.0056, .0070, .0052)) if doux else ell((s * .0108, -.1045, -.0265), (.0074, .0088, .0070)), .006, PEAU); ride and fil(B, courbe([(s * .016, -.0985, -.024), (s * .028, -.0890, -.040), (s * (.031 + .003 * so), -.0830, -.052)], 4), .0013, .010, PEAU, None, True)
    if doux: B.mele(cap((0, -.0760, .040), (0, -.0830, -.018), .0095, .0125), .016, PEAU); B.mele(cap((0, -.0905, .034), (0, -.1045, -.020), .0040, .0058), .008, PEAU); B.mele(ell((0, -.1035, -.0220), (.0070, .0076, .0064)), .006, PEAU)
    else:
        B.mele(cap((0, -.0970, .031), (0, -.1160 - .0025 * v1, -.021), .0062, .0088), .009, PEAU); B.mele(ell((0, -.1130 - .0025 * v1, -.0225), (.0096, .0100, .0084)), .006, PEAU); v1 > 0 and B.mele(ell((0, -.1055, .0090), (.0058, .0078, .0095)), .007, PEAU)      # une fois sur deux, le nez busqué
        if vieux: B.D += (.0013 * sum(np.exp(-((Z - z0 - .16 * np.abs(X) ** 1.4) / .0019) ** 2) for z0 in (.0590, .0700, .0810)) * lisse(.046, .030, np.abs(X)) * (Y < -.05) + .0016 * np.exp(-((np.abs(X) - .0060 - .10 * (Z - .036)) / .0016) ** 2) * lisse(.030, .036, Z) * lisse(.054, .046, Z) * (Y < -.05)).astype(f4)      # les rides du front, et les deux plis entre les sourcils
    # la bouche, sur la ligne que la peinture lit aussi (`bouche`)
    zl = lambda x: float(bouche(abs(x), so, doux)[0]); lx, hh, hb = bouche(0, so, doux)[1:]; q_ = np.linspace(-1, 1, 13)
    fil(B, [peau(u * lx * .94, zl(u * lx * .94) + hh * .50 * (1 - u * u) - .0006 * max(0, 1 - abs(u) * 4), -.0008 - (.0012 if doux else -.0014 if barbu_(o) else 0)) for u in q_], .0028 if doux else .0038, .006, PEAU); fil(B, [peau(u * lx * .86, zl(u * lx * .86) - hb * .52 * (1 - u * u), -.0024 if doux else -.0010) for u in q_], .0034 if doux else .0046, .007, PEAU)
    fil(B, [peau(u * lx, zl(u * lx), .0002) for u in q_], .0015, .0020, PEAU, None, True); rng = np.random.default_rng(int(o.get("graine", 1) * 100)); chev = o.get("chev", "long")
    def meche(P, r, r2, onde=.006, k=.005, tours=2.2): Q = courbe(P, 7); n = len(Q); ph = rng.uniform(0, 6); fil(B, [q + np.array([math.sin(ph + tours * 6.28 * i / n), .5 * math.cos(ph + tours * 6.28 * i / n), 0]) * onde * (i / n) ** .5 for i, q in enumerate(Q)], r, k, CHEV, r2)
    def boucle(c, r):      # une boucle : une bille creusée d'une spirale
        c = np.array(c, float); B.mele(ell(c, (r, r, r)), .004, CHEV); n = c - np.array([0, .02, c[2] * .6]); n /= np.linalg.norm(n); u = np.cross(n, [0, 0, 1.]); u /= np.linalg.norm(u); v = np.cross(n, u); fil(B, [c + n * r * (.96 - .25 * (t / 9)) + (u * math.cos(t) + v * math.sin(t)) * r * t / 10.5 for t in np.linspace(.8, 9, 18)], r * .20, .0015, CHEV, None, True)
    if chev != "voile":      # la calotte : des mèches qui partent du sommet, le visage dégagé
        ah = np.arctan2(X, -(Y - .02)); pol = np.arccos(np.clip((Z - .035) / np.sqrt(X * X + (Y - .02) ** 2 + (Z - .035) ** 2 + 1e-9), -1, 1)); f, lo, hi = ell((0, .021, .036), (.090, .104, .103)); d = f(X, Y, Z) - .0075 * np.abs(np.sin(13 * ah + 2.4 * np.sin(4.5 * pol + 2 * ah))) ** .7; fr = .050 if chev == "chauve" else .036; ouv = np.sqrt((X / .064) ** 2 + ((Z + .035) / (.098 if chev != "chauve" else .128)) ** 2) - 1; d = smax(d, -np.where(Y < .035, ouv * .06, .05), .006); d = smax(d, -(Z + .085), .01)
        if chev == "tonsure": d = smax(d, -np.maximum(np.sqrt(X * X + (Y - .035) ** 2) - .060, .075 - Z), .006)
        d = d.astype(f4); B.M = np.where(d < B.D, CHEV, B.M).astype(np.uint8); B.D = smin(B.D, d, .004)
    if chev in ("long", "ange"):
        for s in (-1, 1):
            for i in range(9): t = .95 + 2.1 * i / 8.4; r = .097; x, y = r * math.sin(t) * .98 * s, .022 - r * math.cos(t) * 1.05; L = (.15 if chev == "ange" else .235) + .02 * rng.uniform(-1, 1); meche([(x * .93, y, .045), (x * 1.06, y * 1.03, -.02), (x * (1.18 if i > 1 else 1.05), y + .008, -.02 - L * .5), (x * 1.12, y + .02, -.02 - L)], .0165, .0085, .009, .005, 2.4)
    if chev in ("ange", "court", "tonsure"):
        for s in (-1, 1):
            for i, (x, y, z) in enumerate([(.018, -.086, .080), (.044, -.076, .070), (.066, -.055, .050), (.080, -.034, .026), (.087, -.020, -.002), (.086, -.010, -.030), (.082, -.004, -.056)] + ([(.092, .030, -.040), (.080, .062, -.055), (.050, .092, -.062), (.018, .104, -.062)] if chev != "ange" else [])): (z > .030 and o.get("coiffe") in ("bonnet", "mitre", "chapeau")) or boucle((s * x, y, z), .0165 if chev == "ange" else .0140)
    if chev == "chauve":
        for s in (-1, 1): [boucle((s * x, y, z), .0135) for x, y, z in ((.082, -.024, .010), (.086, -.012, -.018), (.084, -.004, -.046), (.092, .034, -.020), (.082, .064, -.040), (.052, .094, -.050), (.018, .106, -.052))]
    b = o.get("barbe")
    if b:      # des mèches ondées, comme au puits de Moïse ; la moustache
        L = {"courte": .055, "longue": .150, "pointe": .120}[b]
        for i in range(-6, 7): t = i / 6; x = .058 * t; y0 = -.076 + .045 * t * t; z0 = -.068 + .050 * abs(t) ** 1.5; f_ = (1 - .55 * abs(t) ** 1.6); e = x * (.35 if b == "pointe" else 1.05 if b == "longue" else .8) + (.012 * np.sign(t) if b == "longue" else 0); meche([(x, y0, z0), (x * 1.06, y0 - .012, z0 - L * .4 * f_ - .02), (e, y0 - .006, z0 - L * f_ - .03)], .0108, .0042, .0060, .0018, 1.9)
        for i in range(-3, 4): t = i / 3; meche([(.030 * t, -.090 + .010 * t * t, -.070), (.028 * t, -.102 + .010 * t * t, -.092), (.016 * t, -.094, -.112 - L * .55)], .0092, .0040, .0055, .0018, 1.7)
        deux(lambda s: fil(B, courbe([(s * .003, -.1055, -.0385), (s * .017, -.0990, -.0420), (s * .033, -.0860, -.0600), (s * .038, -.0800, -.0790)], 5), .0066, .003, CHEV, .0030))
    if chev == "voile":      # le voile : une coque autour du visage, qui descend sur les épaules, et la guimpe
        av = np.arctan2(X, -(Y - .015)); f, lo, hi = ell((0, .022, .030), (.104, .118, .116)); d = f(X, Y, Z); lat = 1 / np.sqrt((np.sin(av) / (.104 + .30 * np.clip(-Z - .02, 0, 1) * .42)) ** 2 + (np.cos(av) / (.112 + .16 * np.clip(-Z - .02, 0, 1))) ** 2); d2 = np.sqrt(X * X + (Y - .018) ** 2) - lat - .011 * np.abs(np.sin(7 * av + 5 * Z + .8 * np.sin(3 * av))) ** .7 * lisse(.02, -.12, Z); d = np.where(Z > .03, d - .004 * np.abs(np.sin(6 * av + 3 * Z)), d2 * .9); ouv = np.sqrt((X / (.066 + .10 * np.clip(-Z - .10, 0, 1))) ** 2 + (np.maximum(0, Z + .03) / .100) ** 2) - 1; ouv = np.where(Y < .02, ouv * .066, .05); d = smax(d, -ouv, .008); d = d + np.where((ouv > 0) & (ouv < .02), -.004, 0); d = smax(d, -(Z + .235 + .022 * np.sin(5 * av + 1)), .012).astype(f4); B.M = np.where(d < B.D, MANT, B.M).astype(np.uint8); B.D = smin(B.D, d, .004)
        if fe < 1:      # 2026-12-26 — le voile a son galon, lui aussi : un fil d'or tout autour du visage
            P = [(-(.066 + .10 * max(0, -z - .10)), z) for z in np.linspace(-.20, -.03, 10)] + [(-.066 * math.cos(t), -.03 + .100 * math.sin(t)) for t in np.linspace(.12, math.pi - .12, 17)] + [((.066 + .10 * max(0, -z - .10)), z) for z in np.linspace(-.03, -.20, 10)]; ys = []
            for x, z in P: ii, kk = int(np.argmin(np.abs(B.ax[0] - x * 1.04))), int(np.argmin(np.abs(B.ax[2] - z))); w = np.nonzero(B.D[ii, :, kk] < 0)[0]; ys.append(float(B.ax[1][w[0]]) if len(w) else 0)
            ys = np.convolve(np.pad(ys, 2, mode="edge"), [.15, .2, .3, .2, .15], "valid"); fil(B, [(x * 1.03, y, z) for (x, z), y in zip(P, ys)], .0052, .003, OR)
    c = o.get("coiffe")
    if c == "couronne":
        for z_, r_ in ((.062, .0075), (.088, .0055)): fil(B, [(.0985 * math.sin(t), .020 - .112 * math.cos(t), z_ + .010 * math.cos(t)) for t in np.linspace(0, 6.2832, 41)], r_, .003, OR)
        f = lambda X, Y, Z: np.maximum(np.abs(np.sqrt((X / .0985) ** 2 + ((Y - .020) / .112) ** 2) - 1) * .1 - .0042, np.abs(Z - .075) - .016); B.mele((f, (-.11, -.10, .05), (.11, .14, .10)), .002, OR)
        for i in range(8):
            t = i * math.pi / 4; q = np.array([.1005 * math.sin(t), .020 - .114 * math.cos(t), .094 + .010 * math.cos(t)]); w = np.array([math.cos(t), math.sin(t), 0]); H = .040 if i % 2 == 0 else .020; B.mele(cap(q, q + [0, 0, H], .0062, .0045), .003, OR); B.mele(ell(q + [0, 0, H + .004], (.009, .009, .012)), .003, OR)
            if i % 2 == 0: [B.mele(ell(q + w * s * .015 + [0, 0, H * .62], (.0095, .008, .0095)), .003, OR) for s in (-1, 1)]
            B.mele(ell(q + np.array([math.sin(t), -math.cos(t), 0]) * .004 - [0, 0, .019], (.0075, .0075, .0075)), .002, OR)
    if c == "mitre":
        f = lambda X, Y, Z: np.maximum(np.maximum(np.sqrt((X / .094) ** 2 + ((Y - .018) / (.108 - .30 * np.clip(Z - .08, 0, .2))) ** 2) * .1 - .1, .045 - Z), (Z - .222 + 1.18 * np.abs(X)) * .65); B.mele((f, (-.11, -.12, .04), (.11, .15, .24)), .003, MANT); ff = lambda X, Y, Z: np.maximum(f(X, Y, Z) - .0055, np.minimum(np.abs(X) - .010, np.abs(Z - .060) - .013)); B.mele((ff, (-.12, -.13, .03), (.12, .16, .25)), .002, OR); [fil(B, [(s * .035, .115, .05), (s * .04, .125, -.08), (s * .042, .120, -.22)], .010, .004, OR) for s in (-1, 1)]
    if c == "chapeau":      # le pèlerin : le bord relevé, et la coquille
        f = lambda X, Y, Z: np.abs(Z - .062 - .55 * np.maximum(0, -(Y - .02)) ** 1.35 * 1.6 - .12 * np.maximum(0, np.abs(X) - .06)) - .0085 + np.maximum(0, np.sqrt((X / 1.0) ** 2 + ((Y - .02) / 1.06) ** 2) - .150) * 1.5; B.mele((f, (-.18, -.17, .03), (.18, .20, .17)), .006, CHEV); B.mele(ell((0, .02, .085), (.095, .108, .075)), .008, CHEV); q = np.array([0, -.135, .110])
        for i in range(-3, 4): t = i * .30; B.mele(cap(q + [0, 0, -.018], q + [math.sin(t) * .034, -.004, -.018 + math.cos(t) * .044], .0045, .0068), .003, OR)
    if c == "bonnet":      # le bonnet rond des prophètes : une calotte souple, un bourrelet, un bouton
        B.mele(ell((0, .024, .062), (.099, .113, .086)), .006, MANT); fil(B, [(.101 * math.sin(t), .022 - .116 * math.cos(t), .052 + .014 * math.cos(t)) for t in np.linspace(0, 6.2832, 41)], .0125, .004, MANT); B.mele(ell((0, .026, .152), (.012, .012, .012)), .006, MANT)
    if c == "bandeau": fil(B, [(.0945 * math.sin(t), .020 - .109 * math.cos(t), .066 + .016 * math.cos(t)) for t in np.linspace(0, 6.2832, 41)], .0068, .003, OR); B.mele(ell((0, -.093, .086), (.011, .008, .013)), .003, OR)
    return B
# ─── LES ATTRIBUTS ──────────────────────────────────────────────────────────
def livre(B, c, R): B.mele(pave(c, (.062, .024, .082), R, .006), .003, OR); B.mele(pave(np.array(c) + R @ np.array([.006, 0, 0]), (.062, .0165, .076), R, .003), .002, PEAU); [B.mele(ell(np.array(c) + R @ np.array([x, -.025, z]), (.008, .006, .008)), .002, OR) for x in (-.045, .045) for z in (-.062, .062)]; B.mele(ell(np.array(c) + R @ np.array([0, -.025, 0]), (.017, .007, .021)), .003, OR)
def cles(B, c):
    c = np.array(c, float)
    for s, dz in ((-1, 0), (1, .02)): u = np.array([s * .22, -.10, 1.]); u /= np.linalg.norm(u); b = c + u * .20; fil(B, [c - u * .04, b], .0085, .003, OR); fil(B, [c - u * .04 + np.array([math.cos(t) * .026, 0, math.sin(t) * .026 - .026]) for t in np.linspace(0, 6.2832, 13)], .0070, .003, OR); B.mele(pave(b + np.array([s * .026, 0, -.016]), (.024, .007, .024), None, .003), .002, OR); B.mele(pave(b + np.array([s * .030, 0, -.016]), (.009, .02, .005), None, .001), .001, OR, True)
def epee(B, h, haut=False): h = np.array(h, float); s = 1 if haut else -1; B.mele(pave(h + [0, -.004, s * .47], (.024, .0075, .43), None, .004), .003, OR); B.mele(pave(h + [0, -.012, s * .47], (.005, .006, .38), None, .002), .002, OR, True); B.mele(cap(h + [-.082, 0, s * .045], h + [.082, 0, s * .045], .0095), .004, OR); B.mele(cap(h + [0, 0, s * .045], h + [0, 0, -s * .055], .0105), .003, OR); B.mele(ell(h + [0, 0, -s * .072], (.024, .014, .024)), .003, OR)
def baton(B, h, z1, r=.0125): B.mele(cap((h[0], h[1], .0), (h[0], h[1], z1), r), .003, OR); return z1
def crosse(B, h):
    z = baton(B, h, 1.60); B.mele(ell((h[0], h[1], z), (.026, .026, .030)), .004, OR); c = np.array([h[0], h[1], z + .165]); fil(B, [c + np.array([math.sin(t) * r, 0, -math.cos(t) * r]) + [0, 0, 0] for t, r in ((q, .095 - .0125 * q) for q in np.linspace(0, 6.6, 34))] , .0125, .004, OR, .007); B.mele(cap((h[0], h[1], z), (h[0], h[1], z + .072), .0125), .004, OR)
    for q in np.linspace(.4, 4.4, 7): r = .095 - .0125 * q + .017; B.mele(ell(c + [math.sin(q) * r, 0, -math.cos(q) * r], (.0095, .008, .0095)), .003, OR)
def rouleau(B, P, l=.034):      # la banderole des prophètes : un ruban qui s'enroule aux bouts
    Q = courbe(P, 8)
    for a, b in zip(Q, Q[1:]): m = (a + b) / 2; d = b - a; L = np.linalg.norm(d); u = d / L; w = np.array([1., 0, 0]) - u * u[0]; w /= np.linalg.norm(w); n = np.cross(w, u); B.mele(pave(m, (l, .0045, L * .62), np.stack([w, n, u], 1), .002), .003, PEAU)
    for q, s in ((Q[0], 1), (Q[-1], -1)): B.mele(cap(q + np.array([-l - .004, -.006, 0]), q + np.array([l + .004, -.006, 0]), .0125), .003, PEAU)
def roue(B, c):      # sainte Catherine : la petite roue à pointes
    c = np.array(c, float); fil(B, [c + [.095 * math.cos(t), 0, .095 * math.sin(t)] for t in np.linspace(0, 6.2832, 37)], .0115, .003, OR); B.mele(ell(c, (.020, .016, .020)), .003, OR)
    for i in range(8): t = i * math.pi / 4; u = np.array([math.cos(t), 0, math.sin(t)]); B.mele(cap(c, c + u * .095, .0068), .003, OR); t += math.pi / 8; u = np.array([math.cos(t), 0, math.sin(t)]); B.mele(cap(c + u * .10, c + u * .140, .0105, .0025), .003, OR)
def tourelle(B, c):      # sainte Barbe : la tour aux trois fenêtres
    c = np.array(c, float); f = lambda X, Y, Z: np.maximum(np.maximum(np.maximum(np.abs(X - c[0]), np.abs(Y - c[1])), (np.abs(X - c[0]) + np.abs(Y - c[1])) * .7071) - .050 - .005 * (np.abs(Z - c[2] - .165) < .013) - .006 * (Z - c[2] < .022), np.maximum(Z - c[2] - .185, c[2] - Z)); B.mele((f, c - [.07, .07, .01], c + [.07, .07, .20]), .002, OR)
    for x in (-.026, 0, .026): B.mele(pave(c + [x, -.052, .095 + (.012 if not x else 0)], (.0072, .014, .036), None, .005), .001, OR, True)
    for i in range(8): t = i * math.pi / 4 + .39; B.mele(pave(c + [.049 * math.cos(t), .049 * math.sin(t), .196], (.0105, .0105, .016), None, .002), .002, OR)
    B.mele(cap(c + [0, 0, .17], c + [0, 0, .275], .044, .002), .003, OR)
def palme(B, h):
    Q = courbe([np.array(h) + [0, -.01, -.06], np.array(h) + [.004, -.02, .10], np.array(h) + [.03, -.015, .28]], 8); fil(B, Q, .0055, .003, OR, .003)
    for i in range(5, len(Q)): t = i / len(Q); [B.mele(cap(Q[i], Q[i] + np.array([s * .040 * (1.25 - t), -.004, .040]), .0062, .0022), .003, OR) for s in (-1, 1)]
def aile(B, s):      # des écailles, puis de longues rémiges (l'Ange au sourire) ; ouverte sur le côté, derrière l'épaule
    U = [0, .12, .28, .45, .60, .74, .86, .95, 1]; HA, BA = [1.40, 1.60, 1.78, 1.87, 1.875, 1.79, 1.60, 1.36, 1.10], [1.16, 1.02, .86, .72, .62, .58, .64, .82, 1.08]
    def f(X, Y, Z):
        u = (X * s - .07) / .70; uc = np.clip(u, 0, 1); arc = sum(np.interp(uc + e, U, HA) for e in (-.03, 0, .03)) / 3; bas = sum(np.interp(uc + e, U, BA) for e in (-.03, 0, .03)) / 3; v = arc - Z; H = np.maximum(.03, arc - bas); q = np.clip(v / H, 0, 1); y0 = .118 + .14 * uc * uc - .030 * np.sin(np.pi * q)
        # les couvertures : cinq rangs d'écailles ; puis deux rangs de rémiges, longues, qui divergent vers la pointe
        cou = v < .27; rang = np.where(cou, v / .054, 5 + (v - .27) / np.maximum(.12, (H - .27) / 2)); i = np.floor(rang); fr = rang - i; larg = np.where(cou, .046, .050); pen = np.where(cou, .0, .30 * (v - .27) * (uc - .30)); xx = (X * s - pen) / larg + .5 * np.mod(i, 2); j = np.abs(xx - np.floor(xx) - .5) * 2; bout = np.where(cou, 1.0 - .62 * j ** 2.2, 1.0 - .30 * j ** 2.4); dedans = lisse(0, .07, bout - fr)
        ec = .0070 + dedans * (.0055 + .0100 * fr) - .0050 * np.exp(-(j / .10) ** 2) * dedans + .0035 * np.abs(np.sin(j * 9 + fr * 10)) * dedans * (~cou); plat = np.abs(Y - y0) - ec; hem = .030 * (1 - np.sqrt(np.clip(1 - j * j, 0, 1))); return np.maximum(plat, np.maximum(np.maximum(-v, v - H + hem) * .8, np.maximum(-u, u - 1) * .7)) * .8
    B.mele((f, (min(s * .06, s * .80), .02, .50), (max(s * .06, s * .80), .34, 1.92)), .006, CHEV); fil(B, courbe([(s * (.07 + .70 * u), .118 + .14 * u * u, z - .012) for u, z in zip(U[:8], HA[:8])], 6), .019, .008, CHEV, .010)
def enfant(B, c):      # l'Enfant assis sur le bras, une pomme dans la main
    c = np.array(c, float); k = 1; B.mele(cap(c + [0, 0, .03], c + [-.01, 0, .17], .066, .050), .02, OR); [fil(B, [c + [-.02 + s * .03, -.04, .02], c + [-.05 + s * .035, -.115, .0], c + [-.055 + s * .035, -.130, -.085]], .036, .012, OR, .024) for s in (-1, 1)]; [B.mele(ell(c + [-.055 + s * .035, -.148, -.105], (.017, .030, .013)), .004, PEAU) for s in (-1, 1)]
    for i in range(7): t = -1.2 + i * .4; fil(B, [c + [.052 * math.sin(t) - .01, -.052 * math.cos(t), .16], c + [.066 * math.sin(t) - .01, -.070 * math.cos(t), .03]], .008, .008, OR)
    B.mele(cap(c + [-.012, -.004, .16], c + [-.012, -.004, .235], .026), .010, PEAU)      # 2026-12-26 : le cou ; la tête est une vraie tête (`maillage`), à sa grille : elle n'avait pas de visage
    fil(B, [c + [-.055, -.01, .18], c + [-.095, -.055, .14], c + [-.10, -.100, .165]], .024, .008, OR, .016); B.mele(ell(c + [-.10, -.122, .182], (.024, .024, .024)), .004, OR); fil(B, [c + [.04, -.01, .18], c + [.06, -.06, .14], c + [.03, -.10, .15]], .024, .008, OR, .014)
def saltire(B, c):      # saint André : la croix en X, plus haute que large
    for t in (-.40, .40): B.mele(pave((c[0], c[1] - (.012 if t > 0 else 0), c[2]), (.024, .015, .46), rot(0, t, 0), .005), .003, OR)
def calice(B, h): h = np.array(h, float); B.mele(cap(h + [0, 0, -.055], h + [0, 0, .045], .010), .006, OR); B.mele(ell(h + [0, 0, -.060], (.036, .036, .010)), .006, OR); B.mele(ell(h + [0, 0, .012], (.018, .018, .011)), .004, OR); B.mele(ell(h + [0, 0, .088], (.039, .039, .046)), .006, OR); B.mele(ell(h + [0, 0, .122], (.033, .033, .030)), .002, OR, True)
def lance(B, h, fer): z = baton(B, h, 1.60, .0110); c = np.array([h[0], h[1], z]); f = lambda X, Y, Z: np.maximum(np.abs(X - c[0]) + np.abs(Z - c[2] - .085) * .30 - .030, np.abs(Y - c[1]) - .0075) * .9; (B.mele((f, c - [.05, .03, .03], c + [.05, .03, .21]), .003, OR) if fer else None)
def croixhampe(B, h): z = baton(B, h, 1.70, .0120); B.mele(pave((h[0], h[1], z - .125), (.088, .0115, .0125), None, .003), .003, OR); [B.mele(ell((h[0] + x, h[1], z_), (.018, .014, .018)), .004, OR) for x, z_ in ((-.092, z - .125), (.092, z - .125), (0, z + .004))]
def foulon(B, h): fil(B, courbe([(h[0], h[1], h[2] + .13), (h[0], h[1] - .004, h[2] - .10), (h[0] + .010, h[1] - .008, h[2] - .36), (h[0] + .042, h[1] - .012, h[2] - .60)], 7), .0120, .004, OR, .030)      # saint Jacques le Mineur : la perche recourbée du foulon
def couteau(B, h): h = np.array(h, float); B.mele(cap(h + [0, 0, -.060], h + [0, 0, .030], .0120), .003, OR); f = lambda X, Y, Z: np.maximum(np.maximum(np.maximum(-(X - h[0]) - .012, (X - h[0]) - .026 - .10 * (Z - h[2] - .04) + 1.0 * np.maximum(0, Z - h[2] - .19)), np.abs(Y - h[1]) - .0065), np.maximum(h[2] + .034 - Z, Z - h[2] - .270)) * .8; B.mele((f, h + [-.03, -.03, .02], h + [.08, .03, .29]), .002, OR)
def bourse(B, h): h = np.array(h, float); fil(B, courbe([h + [-.012, 0, .02], h + [-.020, -.006, -.06], h + [0, -.008, -.125]], 5), .0050, .003, OR); fil(B, courbe([h + [.014, 0, .02], h + [.020, -.006, -.06], h + [0, -.008, -.125]], 5), .0050, .003, OR); B.mele(ell(h + [0, -.010, -.185], (.050, .034, .056)), .008, OR); B.mele(cap(h + [0, -.008, -.150], h + [0, -.008, -.118], .024, .032), .006, OR); fil(B, [h + [.026 * math.cos(t), -.008 + .022 * math.sin(t), -.138] for t in np.linspace(0, 6.2832, 13)], .0050, .002, OR); [fil(B, [h + [x, -.036, -.150], h + [x * 1.5, -.045, -.190], h + [x * 1.1, -.036, -.228]], .0045, .003, OR) for x in (-.020, 0, .020)]
def scie(B, h):
    h = np.array(h, float); B.mele(pave(h + [0, 0, -.33], (.034, .0060, .37), None, .002), .002, OR); [B.mele(pave(h + [.036, 0, -.67 + .044 * i], (.0135, .0052, .0135), rot(0, .785, 0), .001), .001, OR) for i in range(16)]; [B.mele(cap(h + [-.050, 0, z], h + [.050, 0, z], .0110), .003, OR) for z in (.050, -.715)]
def hallebarde(B, h): lance(B, h, True); c = np.array([h[0], h[1], 1.475]); f = lambda X, Y, Z: np.maximum(np.maximum(np.abs(np.sqrt((X - c[0] + .012) ** 2 + (Z - c[2]) ** 2) - .062) - .030, -(X - c[0]) - .004), np.abs(Y - c[1]) - .0070) * .9; B.mele((f, c - [.03, .03, .12], c + [.12, .03, .12]), .003, OR)
def agneau(B, c):      # saint Jean-Baptiste, comme à Chartres : l'Agneau dans un disque, la croix sur l'épaule
    c = np.array(c, float); fc = lambda X, Y, Z: np.maximum(np.sqrt((X - c[0]) ** 2 + (Z - c[2]) ** 2) - .100, np.abs(Y - c[1]) - .0110); B.mele((fc, c - [.12, .03, .12], c + [.12, .03, .12]), .003, OR); fil(B, [c + [.098 * math.cos(t), -.010, .098 * math.sin(t)] for t in np.linspace(0, 6.2832, 37)], .0095, .003, OR); y = -.016
    B.mele(ell(c + [.004, y, -.004], (.043, .015, .024)), .004, PEAU); B.mele(cap(c + [-.030, y, .008], c + [-.046, y - .002, .034], .014, .012), .006, PEAU); B.mele(ell(c + [-.056, y - .003, .038], (.018, .011, .011)), .004, PEAU); [B.mele(cap(c + [x, y, -.018], c + [x + e, y, -.058], .0068), .003, PEAU) for x, e in ((-.026, -.006), (-.014, .004), (.026, -.002), (.038, .008))]; B.mele(cap(c + [.044, y, .004], c + [.056, y, -.018], .0065), .003, PEAU); B.mele(cap(c + [.014, y - .012, -.058], c + [-.004, y - .012, .078], .0042), .002, OR); B.mele(cap(c + [-.022, y - .012, .056], c + [.020, y - .012, .061], .0042), .002, OR)
def sceptre(B, b): B.mele(cap((b[0], b[1] - .02, b[2] - .16), (b[0] + .02, b[1] - .03, b[2] + .24), .0095), .003, OR); B.mele(ell((b[0] + .02, b[1] - .03, b[2] + .265), (.020, .017, .028)), .005, OR); [B.mele(ell((b[0] + .02 + s * .022, b[1] - .03, b[2] + .245), (.015, .012, .015)), .004, OR) for s in (-1, 1)]
# ─── LES FIGURES ─── d'après leurs attributs de toujours, et à leur place (`PLACES`, nef.py)
"""2026-12-25 — L'ICONOGRAPHIE (Guillaume : « iconographie cohérente bibliquement et historiquement »). Qui l'on voit, et pourquoi là :
   · AUX DOUZE PILES DE LA NEF, les douze apôtres, comme à la Sainte-Chapelle : ils sont « les colonnes de l'Église ». Dans l'ordre du canon de la messe, à partir de l'autel, Pierre au nord (à la droite du Christ), Paul au sud (il tient, comme toujours dans ces séries, la place de Matthias) ;
   · AUX DEUX PILES DU CHŒUR, la Vierge reine et le Christ enseignant, qui complètent les douze à la cathédrale de Cologne ;
   · AU REVERS DE LA FAÇADE, seize niches : les seize prophètes, quatre grands et douze petits, chacun sa banderole, comme sur la façade d'Amiens ;
   · AU BRAS NORD, l'Annonciation (l'ange de Reims) ; AU BRAS SUD, une martyre et un confesseur, comme aux deux portes latérales du sud de Chartres ;
   · PRÈS DES FONTS, saint Jean-Baptiste, qui baptise ; en face, sainte Barbe, qui garde de la foudre.
   Les apôtres, le Christ et les anges vont pieds nus ; la barbe et l'âge sont ceux de la tradition : Jean et Daniel imberbes, Pierre la barbe courte et ronde, Paul le front nu et la barbe en pointe. La croix en X d'André, la scie de Simon et la hallebarde de Jude sont du gothique tardif."""
_H = lambda style, cote, graine, chev, barbe, t, **k: dict(style=style, cote=cote, graine=graine, vieux=barbe is not None, chev=chev, tourne=t, sourire=k.pop("sourire", .22), **({"barbe": barbe} if barbe else {}), **k)
FIG = {
    "pierre": _H("A", 1, 1.0, "tonsure", "courte", (-.08, .05, .22)), "andre": _H("B", -1, 11.3, "long", "longue", (.03, -.05, -.16)), "jacques": _H("B", 1, 3.1, "court", "longue", (.04, .04, .10), coiffe="chapeau"), "jean": _H("A", -1, 12.4, "ange", None, (.16, -.10, -.26), sway=.070, jeune=True, sourire=.3), "thomas": _H("B", 1, 13.7, "court", "courte", (.02, .05, .18)), "jacquesm": _H("A", -1, 14.2, "long", "pointe", (.18, -.04, -.20)),
    "paul": _H("A", -1, 2.3, "chauve", "pointe", (.14, -.04, -.26)), "philippe": _H("B", 1, 15.6, "court", "courte", (.05, .06, .14)), "barthelemy": _H("A", 1, 16.1, "court", "longue", (.02, .04, .32)), "matthieu": _H("B", -1, 17.5, "chauve", "longue", (.24, -.04, -.20)), "simon": _H("A", 1, 18.8, "long", "longue", (.04, .05, .12)), "jude": _H("B", -1, 19.4, "court", "pointe", (.02, -.05, -.32)),
    "christ": _H("A", 1, 20.7, "long", "courte", (.05, .02, .06), sway=.035, sourire=.30), "reine": dict(style="V", cote=-1, graine=21.2, femme=True, chev="voile", coiffe="couronne", sourire=.14, sway=.022, droit=True, tourne=(.28, -.22, -.18)), "marie": dict(style="V", cote=1, graine=9.3, femme=True, chev="voile", coiffe="couronne", sourire=.20, sway=.022, droit=True, tourne=(.28, .24, .40)),
    "ange": dict(style="B", cote=-1, graine=4.4, femme=True, chev="ange", coiffe="bandeau", jeune=True, sourire=.75, sway=.075, ailes=True, tourne=(.08, .12, .36)), "vierge": dict(style="V", cote=1, graine=22.9, femme=True, chev="voile", sourire=.10, sway=.022, droit=True, tourne=(.34, -.20, -.20)), "baptiste": _H("B", 1, 23.3, "long", "longue", (.05, .04, .26), sourire=.0),
    "isaie": _H("B", 1, 24.6, "long", "longue", (.0, .06, .42), coiffe="bonnet"), "jeremie": _H("A", -1, 25.1, "voile", "longue", (.26, -.06, -.52), sourire=.0), "ezechiel": _H("A", 1, 26.8, "chauve", "longue", (-.15, .06, .24)), "daniel": _H("B", -1, 27.2, "ange", None, (.0, -.08, -.40), coiffe="bonnet", jeune=True, sourire=.25),
    "catherine": dict(style="C", cote=1, graine=5.2, femme=True, chev="long", coiffe="couronne", sourire=.30, sway=.022, droit=True, tourne=(.12, .18, .20)), "barbe": dict(style="V", cote=-1, graine=6.7, femme=True, chev="voile", sourire=.25, sway=.022, droit=True, tourne=(.16, -.20, -.18)), "nicolas": _H("D", 1, 8.8, "court", "courte", (.10, -.04, -.18), coiffe="mitre", sway=.035) }
# 2026-12-26 — OÙ CHACUN REGARDE (voir « LES PAUPIÈRES ET LE REGARD », `tete`) : (la paupière, 0 ouverte à 1 close ; le regard, vers la droite de qui regarde la statue, puis vers le haut, de −1 à 1). Il suit ce que la statue fait :
#   la Vierge de l'Annonciation, la Vierge à l'Enfant et la Vierge reine, les yeux baissés, mi-clos ; les saintes un peu moins ; Jérémie, le prophète des Lamentations, et ceux qui tiennent leur livre ouvert (Matthieu, Jacques le Mineur, Paul) vers le bas ;
#   l'ange vers la Vierge (il lui tournait la tête : le sens de `tourne` était à l'envers), elle penchée vers lui ; Ézéchiel et Isaïe, qui ont des visions, vers le haut ; les autres vers un voisin. Les yeux et la tête vont du même côté : l'inverse donnait un air en coin. Les prophètes tournent plus franchement la tête, comme au puits de Moïse (Sluter, Dijon) : Isaïe de côté, Jérémie presque de profil sur son livre. Sur la pierre nue, sans iris peint, c'est la tête et la paupière qui le disent.
REGARD = {"pierre": (0.1, (0.35, 0.25)), "andre": (0.3, (-0.25, -0.6)), "jacques": (0.12, (0.4, 0.1)), "jean": (0.36, (-0.25, -0.6)), "thomas": (0.15, (0.4, -0.2)), "jacquesm": (0.42, (-0.15, -0.9)),
    "paul": (0.34, (-0.3, -0.7)), "philippe": (0.1, (0.35, 0.25)), "barthelemy": (0.18, (0.45, 0.0)), "matthieu": (0.5, (-0.1, -1.0)), "simon": (0.18, (0.35, -0.2)), "jude": (0.14, (-0.45, 0.1)),
    "christ": (0.24, (0.1, -0.6)), "reine": (0.62, (0.0, -1.0)), "marie": (0.6, (0.3, -1.0)), "ange": (0.2, (0.4, -0.2)), "vierge": (0.72, (0.0, -1.0)), "baptiste": (0.15, (0.35, -0.35)),
    "isaie": (0.04, (0.3, 0.35)), "jeremie": (0.55, (-0.2, -1.0)), "ezechiel": (0.0, (0.3, 0.5)), "daniel": (0.12, (-0.45, 0.1)), "catherine": (0.5, (0.15, -0.8)), "barbe": (0.52, (-0.15, -0.85)),
    "nicolas": (0.26, (-0.2, -0.6))}
for k, (p_, g_) in REGARD.items(): FIG[k].update(paup=p_, regard=g_)
PROPHETES = ("isaie", "jeremie", "ezechiel", "daniel")
def sculpter(nom, h=.006, ht=.0031):
    o = dict(FIG[nom], h=h, ht=ht); c = o["cote"]; sw = o.get("sway", .055) * c; B = corps(o); ep = -.42 * sw; E = lambda s: (ep + s * .148, .005, 1.440)
    # le bras qui retient le pan, l'autre qui montre ce qu'on tient
    G, D_ = (1, -1) if c > 0 else (-1, 1); haut = {"ange": (ep + D_ * .175, -.165, 1.440), "nicolas": (ep + D_ * .150, -.200, 1.37), "christ": (ep + D_ * .150, -.200, 1.37), "vierge": (ep + D_ * .105, -.185, 1.32)}.get(nom)
    a = bras(B, E(G), (ep + G * .218, -.012, 1.170), (ep + G * .115 + .3 * sw, -.190, 1.160), vers=(-G * .75, -.45, .12))
    if haut: b = bras(B, E(D_), (ep + D_ * .238, -.045, 1.200), haut, geste="ouvert" if nom == "vierge" else "benit", vers=(-D_ * .10, -.12, 1), m=MANT)
    else: b = bras(B, E(D_), (ep + D_ * .222, -.018, 1.180), (ep + D_ * .122, -.186, 1.235), vers=(-D_ * .55, -.50, .35))
    if nom == "pierre": livre(B, (a[0] - .01, a[1] - .030, a[2] + .085), rot(.18, 0, .20)); cles(B, (b[0] - .01, b[1] - .030, b[2] + .0))
    if nom == "paul": livre(B, (a[0] + .01, a[1] - .030, a[2] + .085), rot(.18, 0, -.20)); epee(B, (b[0], b[1] - .028, b[2] - .01))
    if nom == "jacques": baton(B, (b[0] - .035, b[1] - .025, 0), 1.62); B.mele(ell((b[0] - .035, b[1] - .025, 1.63), (.024, .024, .028)), .004, OR); B.mele(ell((b[0] - .035, b[1] - .055, 1.46), (.026, .026, .034)), .004, OR); B.mele(ell((b[0] - .035, b[1] - .055, 1.505), (.017, .017, .021)), .006, OR); fil(B, courbe([(.13, -.10, 1.47), (.0, -.165, 1.33), (-.10, -.160, 1.16)], 6), .010, .005, OR); livre(B, (a[0], a[1] - .028, a[2] + .080), rot(.15, 0, .2))
    if nom == "catherine": roue(B, (a[0] - .005, a[1] - .035, a[2] + .150)); epee(B, (b[0] - .01, b[1] - .028, b[2]))
    if nom == "barbe": tourelle(B, (a[0], a[1] - .020, a[2] + .018)); palme(B, (b[0], b[1] - .012, b[2]))
    liv = lambda: livre(B, (a[0] - .01 * G, a[1] - .030, a[2] + .085), rot(.18, 0, .20 * G)); m_ = (b[0], b[1] - .028, b[2])
    if nom in ("andre", "jean", "thomas", "jacquesm", "philippe", "barthelemy", "matthieu", "simon", "jude", "christ", "vierge"): liv()
    if nom == "andre": saltire(B, (b[0] + D_ * .03, b[1] - .034, .93))
    if nom == "jean": calice(B, m_)
    if nom == "thomas": lance(B, (b[0] + D_ * .02, b[1] - .025), True)
    if nom == "philippe": croixhampe(B, (b[0] + D_ * .03, b[1] - .025))
    if nom == "jude": hallebarde(B, (b[0] + D_ * .02, b[1] - .025))
    {"jacquesm": foulon, "barthelemy": couteau, "matthieu": bourse, "simon": scie, "reine": sceptre}.get(nom, lambda *_: None)(B, m_)
    if nom == "baptiste": agneau(B, (a[0] - .02 * G, a[1] - .035, a[2] + .105))
    if nom in PROPHETES: rouleau(B, [(b[0] + .01 * D_, b[1] - .030, b[2] + .10), (b[0] - .01 * D_, b[1] - .046, b[2] - .02), (b[0] - .045 * D_, b[1] - .056, b[2] - .18), (b[0] + .005 * D_, b[1] - .046, b[2] - .34), (b[0] - .035 * D_, b[1] - .064, b[2] - .47)])
    if nom == "nicolas": crosse(B, (a[0] + .035, a[1] - .030, 0))
    if nom == "marie": o["petit"] = (a[0] + .035 - .012, a[1] + .015 - .012, a[2] + .035 + .272); enfant(B, (a[0] + .035, a[1] + .015, a[2] + .035)); fil(B, courbe([(b[0], b[1] - .015, b[2] - .05), (b[0] - .01, b[1] - .025, b[2] + .10), (b[0] + .01, b[1] - .02, b[2] + .19)], 5), .0068, .003, OR); [B.mele(ell((b[0] + .01 + .020 * math.sin(t), b[1] - .02 + .010 * math.cos(t), b[2] + .205 + .010 * math.cos(2 * t)), (.013, .010, .018)), .004, OR) for t in np.linspace(0, 6.28, 6)[:-1]]
    if o.get("ailes"): [aile(B, s) for s in (-1, 1)]
    T = tete(o); return B, T, o, (ep, -.004, 1.735)
TETES = []; ENFANT = rot(-.16, .10, -.62)      # l'Enfant lève la tête vers sa mère
def maillage(nom, adapt, h, ht):      # rend aussi où commence la tête
    B, T, o, C = sculpter(nom, h, ht); v, t, m = B.maille(adapt); v2, t2, m2 = T.maille(adapt); R = rot(*o["tourne"]); TETES[:] = [(R, C, 1.07, o.get("sourire", 0.0), bool(o.get("barbe")), o.get("paup", 0.0), o.get("regard", (0, 0)), bool(o.get("droit") or o.get("jeune")))]; v2 = (1.07 * v2.astype(float) @ R.T + np.array(C)).astype(f4)
    if "petit" in o: v3, t3, m3 = tete(dict(chev="court", graine=5.1, sourire=.35, droit=True, ht=ht)).maille(adapt); TETES.append((ENFANT, o["petit"], .64, .35, False, 0, (-.9, .45), True)); v3 = (.64 * v3.astype(float) @ ENFANT.T + np.array(o["petit"])).astype(f4); t2 = np.concatenate([t2, t3 + len(v2)]); m2 = np.concatenate([m2, m3]); v2 = np.concatenate([v2, v3])
    return np.concatenate([v, v2]), np.concatenate([t, t2 + len(v)]), np.concatenate([m, m2]), len(v)
def objet(nom, v, t, coll):
    me = bpy.data.meshes.new(nom); me.vertices.add(len(v)); me.vertices.foreach_set("co", v.ravel()); me.loops.add(len(t) * 3); me.loops.foreach_set("vertex_index", t.ravel().astype(np.int32)); me.polygons.add(len(t)); me.polygons.foreach_set("loop_start", np.arange(0, len(t) * 3, 3, dtype=np.int32)); me.update(calc_edges=True); me.validate(); me.polygons.foreach_set("use_smooth", np.ones(len(me.polygons), bool)); o = bpy.data.objects.new(nom, me); coll.objects.link(o); return o
def reduit(nom, v, t, but, coll, garde=None):      # la version du jeu : la même, en quelques milliers de facettes
    o = objet(nom, v, t, coll); m = o.modifiers.new("d", 'DECIMATE'); m.ratio = but / len(o.data.polygons); m.use_collapse_triangulate = True; garde is not None and (o.vertex_groups.new(name="g").add(np.nonzero(~garde)[0].tolist(), 1.0, "REPLACE"), setattr(m, "vertex_group", "g")); dg = bpy.context.evaluated_depsgraph_get(); me = o.evaluated_get(dg).to_mesh(); me.calc_loop_triangles(); a = np.zeros(len(me.vertices) * 3, f4); me.vertices.foreach_get("co", a); b = np.zeros(len(me.loop_triangles) * 3, np.int32); me.loop_triangles.foreach_get("vertices", b); bpy.data.objects.remove(o); return a.reshape(-1, 3), b.reshape(-1, 3)
# 2026-12-26 — DES COULEURS COUPÉES NET (Guillaume : des visages « soignés, pas moches »). Une couleur par facette donnait des dents de scie : des sourcils en fourrure, des bouches qui paraissaient édentées. On estompe l'appartenance de chaque
#   sommet le long de la surface, puis on COUPE les facettes là où deux couleurs s'équilibrent : la limite devient une ligne.
def flou(t, m, n=2):
    W = np.zeros((len(m), 9), f4); W[np.arange(len(m)), m] = 1; e = np.unique(np.sort(np.concatenate([t[:, [0, 1]], t[:, [1, 2]], t[:, [2, 0]]]), 1), axis=0); deg = np.bincount(e.ravel(), minlength=len(m))[:, None] + 1
    for _ in range(n):
        S_ = W.copy()
        for c in range(9): S_[:, c] += np.bincount(e[:, 0], W[e[:, 1], c], len(m)) + np.bincount(e[:, 1], W[e[:, 0], c], len(m))
        W = S_ / deg
    return W
def tranche(V, T, W):
    L = W.argmax(1); l = L[T]; pur = (l[:, 0] == l[:, 1]) & (l[:, 1] == l[:, 2]); V2, T2, M2, au = [V], [T[pur]], [l[pur, 0]], {}; neuf = []
    def coupe(i, j):
        k = (min(i, j), max(i, j))
        if k not in au: i, j = k; a, b = L[i], L[j]; di, dj = W[i, a] - W[i, b], W[j, b] - W[j, a]; f = float(np.clip(di / max(1e-6, di + dj), .04, .96)); au[k] = len(V) + len(neuf); neuf.append(V[i] * (1 - f) + V[j] * f)
        return au[k]
    tt, mm = [], []
    for (a, b, c), (x, y, z) in zip(T[~pur].tolist(), l[~pur].tolist()):
        if x != y and y != z and x != z:
            p, q, r = coupe(a, b), coupe(b, c), coupe(c, a); g = len(V) + len(neuf); neuf.append((V[a] + V[b] + V[c]) / 3); tt += [(a, p, g), (a, g, r), (b, q, g), (b, g, p), (c, r, g), (c, g, q)]; mm += [x, x, y, y, z, z]; continue
        if x == y: a, b, c, x, y, z = c, a, b, z, x, y
        elif x == z: a, b, c, x, y, z = b, c, a, y, z, x
        p, q = coupe(a, b), coupe(a, c); tt += [(a, p, q), (p, b, c), (p, c, q)]; mm += [x, y, y]
    return (np.concatenate([V, np.array(neuf, f4).reshape(-1, 3)]).astype(f4), np.concatenate([T[pur], np.array(tt, np.int32).reshape(-1, 3)]).astype(np.int32), np.concatenate([l[pur, 0], np.array(mm, int)]).astype(np.uint8))
# LES YEUX ET LES LÈVRES PEINTS, comme sur les bois et les pierres polychromes du XIIIe siècle : sans eux, une statue en couleurs avait l'air endormie. Le visage garde toute sa finesse (il échappe à la réduction, chaque facette y est
#   même coupée en quatre), et l'iris, l'amande, le trait des cils et les lèvres sont des formes calculées, pas des cases d'une grille.
def au_visage(V, tete_): R, C, k = tete_[:3]; return (V - np.array(C)) @ R / k
def devant(P): return (np.abs(P[:, 0]) < .058) & (np.abs(P[:, 2]) < .068) & (P[:, 1] < -.050)
def visage(V, T, W, tetes):
    for te in tetes:
        r = devant(au_visage(V, te)); q = r[T].all(1); t = T[q]; e = np.sort(np.concatenate([t[:, [0, 1]], t[:, [1, 2]], t[:, [2, 0]]]), 1); e, inv = np.unique(e, axis=0, return_inverse=True); inv = inv.ravel().reshape(3, -1) + len(V); V = np.concatenate([V, (V[e[:, 0]] + V[e[:, 1]]) / 2]); W = np.concatenate([W, (W[e[:, 0]] + W[e[:, 1]]) / 2])
        a, b, c = t.T; p, q_, s = inv; T = np.concatenate([T[~q], np.stack([a, p, s], 1), np.stack([p, b, q_], 1), np.stack([s, q_, c], 1), np.stack([p, q_, s], 1)]).astype(np.int32)
        P = au_visage(V, te); r = devant(P); X, Y, Z = P[r].T; xs, so, barbu, pa, (gh, gv) = np.abs(X), te[3], te[4], te[5], te[6]      # `pa` : la paupière, `gh` et `gv` : où va le regard (vers la droite de qui regarde la statue, vers le haut), de −1 à 1
        pas = .0016; w = lambda f: np.clip(.5 + f / pas, 0, 1)
        zh, zb = bord_haut(xs, pa), bord_bas(xs); fa = np.where(np.abs(xs - .0325) < .0175, np.minimum(zh - Z, Z - zb), -1); fi = .0056 - np.hypot(X - np.sign(X) * .0322 - .0062 * gh, Z - .0106 - .0045 * gv); cil = np.where(np.abs(xs - .0325) < .0172, .0012 + .0003 * pa - np.abs(Z - zh), -1);      # l'iris se décale du même côté dans les deux yeux
        zl, lx, hh, hb = bouche(xs, so, te[7]); ep = 1 - np.minimum(1, xs / lx) ** (6 if barbu else 2.4)
        fl = np.where((xs < lx * 1.04) & (Y < -.070), np.minimum(zl + hh * ep - Z, Z - zl + (.0115 if barbu else hb) * ep), -1); w7 = w(fa); w6 = np.maximum(np.minimum(w(fi), w7), w(cil)); w8 = w(fl); w7 = np.maximum(0, w7 - w6); w5 = w(np.where((xs > .0125) & (xs < .0530), .0009 - .0004 * np.abs(xs - .030) / .022 - np.abs(Z - np.interp(xs, *SOURCIL)), -1)) if te[7] else 0 * xs;      # le sourcil d'un trait de pinceau, sur les visages doux
        peau = W[r][:, 1]; W[r] = np.where(np.arange(9)[None] == 1, (peau * (1 - np.minimum(1, w5 + w6 + w7 + w8)))[:, None], W[r])
        for i_, w_ in ((5, w5), (6, w6), (7, w7), (8, w8)): c_ = W[:, i_]; c_[r] = peau * w_ + (c_[r] if i_ == 5 else 0); W[:, i_] = c_
    return V, T, W
if __name__ == "__main__" and "--" in sys.argv:
    A = sys.argv[sys.argv.index("--") + 1:]; OUT = A[0]; NOMS = A[1].split(",") if len(A) > 1 and A[1] != "-" else list(FIG); sc = bpy.context.scene
    for nom in NOMS:
        import time; t0 = time.time(); v, t, m, n0 = maillage(nom, 0.0, .0058, .0024); from mathutils.kdtree import KDTree
        kd = KDTree(len(v)); [kd.insert(p, i) for i, p in enumerate(v)]; kd.balance(); mat = lambda V, T_: np.array([np.bincount(q).argmax() for q in np.array([m[kd.find(p)[1]] for p in V])[T_]], np.uint8); k = t[:, 0] >= n0; R_ = {}; W = flou(t, m)
        # la tête et le corps se réduisent à part : ensemble, le visage perdait ses facettes au profit des plis
        nt_ = 34000 if not FIG[nom].get("droit") else 40000 if nom != "marie" else 64000
        for q, (nc, nt) in {"h": ((56000 if nom == "ange" else 64000 if FIG[nom].get("droit") else 40000), nt_), "b": (2100 if nom != "ange" else 2900, 620)}.items(): a, b = reduit(nom, v[:n0], t[~k], nc, sc.collection), reduit(nom, v[n0:], t[k] - n0, nt, sc.collection, np.any([devant(au_visage(v[n0:], te)) for te in TETES], 0) if q == "h" else None); R_[q] = (np.concatenate([a[0], b[0]]), np.concatenate([a[1], b[1] + len(a[0])]))
        V, T_ = R_["h"]; Hv, Ht, Hm = tranche(*visage(V, T_, W[[kd.find(p)[1] for p in V]], TETES)); V, T_ = R_["b"]
        np.savez_compressed(os.path.join(OUT, f"statue-{nom}.npz"), hv=Hv, ht=Ht, hm=Hm, bv=V, bt=T_, bm=np.where(mat(V, T_) > 5, PEAU, mat(V, T_)).astype(np.uint8)); print("STATUE", nom, len(t), "->", len(Ht), "/", len(T_), round(time.time() - t0, 1), "s", flush=True)
