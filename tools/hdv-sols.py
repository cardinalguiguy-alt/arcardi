"""hdv-sols.py — LES SOLS DU NOUVEL HÔTEL DE VILLE (2026-12-28). Usage : python3 tools/hdv-sols.py <dossier>   (après mairie-plan.mjs)
Marbres et mosaïque : un damier de pierre claire dans le couloir rond, une couronne d'étoiles entre les colonnes, des rayons autour de la maquette, et la LYRE des bannières de la façade dans quatre médaillons, face aux portes."""
import sys, os, json, math, numpy as np
from PIL import Image, ImageDraw, ImageFilter
D = sys.argv[1]; P = json.load(open(os.path.join(D, "plan.json"))); K = 110; F = P["HALL"]["r"] / 9; R = P["HALL"]["r"] + .6; n = int(2 * R * K); im = Image.new("RGB", (n, n), "#d9ccb0"); d = ImageDraw.Draw(im); c = n / 2; TAU = 2 * math.pi
CR, CL, VE, VF, BL, OR, NO, RO = "#e9dfc6", "#d8c9a6", "#4f7a66", "#35594a", "#2f4a78", "#c9973f", "#3a302b", "#9c4a38"
px = lambda r, a: (c + r * F * K * math.cos(a), c - r * F * K * math.sin(a))
def anneau(r0, r1, a0, a1, col, m=10): d.polygon([px(r1, a0 + (a1 - a0) * i / m) for i in range(m + 1)] + [px(r0, a1 - (a1 - a0) * i / m) for i in range(m + 1)], fill=col)
def rond(r, col): r *= F; d.ellipse([c - r * K, c - r * K, c + r * K, c + r * K], fill=col)
rond(R, CL)
for j, (a, b) in enumerate(((5.72, 6.6), (6.6, 7.5), (7.5, 8.4), (8.4, 9.6))):      # le couloir rond : des dalles posées en cercle
    m = 108
    for i in range(m): anneau(a, b, TAU * i / m, TAU * (i + 1) / m, CR if (i + j) % 2 else "#b9ab8c", 3)
rond(5.74, NO); rond(5.66, OR); rond(5.60, VF); m = 48
for i in range(m):                                     # la couronne d'étoiles, or sur vert de coupole
    a = TAU * (i + .5) / m; x, y = px(5.28, a); d.polygon([(x + (13 if k % 2 else 32) * F * math.cos(a + k * math.pi / 5) * K / 160, y - (13 if k % 2 else 32) * F * math.sin(a + k * math.pi / 5) * K / 160) for k in range(10)], fill=OR)
rond(4.96, OR); rond(4.90, NO); rond(4.84, CR); m = 24
for i in range(m):                                     # les rayons autour de la table : longs au droit des portes, courts entre elles
    a = TAU * i / m; l = 4.75 if i % 2 == 0 else 4.2
    for s, col in ((1, VE if i % 2 == 0 else BL), (-1, VF if i % 2 == 0 else "#22365a")): d.polygon([px(1.5, a), px(2.4, a + s * TAU / m * .5), px(l, a)], fill=col)
def lyre(cx, cy, k):                                   # celle des bannières : deux cornes, une traverse, quatre cordes, un pied
    q = lambda x, y: (cx + x * k, cy + y * k); w = max(2, int(.10 * k))
    for s in (-1, 1): L = [(s * .18, .62), (s * .62, .34), (s * .60, -.10), (s * .36, -.42), (s * .46, -.78), (s * .66, -.80)]; Q = [tuple(sum(math.comb(5, i) * (1 - t) ** (5 - i) * t ** i * p[j] for i, p in enumerate(L)) for j in (0, 1)) for t in np.linspace(0, 1, 30)]; d.line([q(*p) for p in Q], fill=OR, width=int(w * 1.5), joint="curve"); d.ellipse([*q(Q[-1][0] - .09, Q[-1][1] - .09), *q(Q[-1][0] + .09, Q[-1][1] + .09)], fill=OR)
    d.line([q(-.50, -.52), q(.50, -.52)], fill=OR, width=w); [d.line([q(x, -.50), q(x * .7, .52)], fill=CR, width=max(1, w // 4)) for x in (-.21, -.07, .07, .21)]; d.rectangle([*q(-.26, .50), *q(.26, .64)], fill=OR); d.rectangle([*q(-.38, .68), *q(.38, .78)], fill=OR)
for i in range(4):
    a = TAU * i / 4; x, y = px(5.28, a)
    for r, col in ((1.30, OR), (1.22, NO), (1.15, BL)): d.ellipse([x - r * K, y - r * K, x + r * K, y + r * K], fill=col)
    lyre(x, y, .95 * K)
a = np.asarray(im).astype(np.float32); g = np.random.default_rng(3); yy, xx = np.mgrid[0:n, 0:n]
v = sum(np.asarray(Image.fromarray((g.random((s, s)) * 255).astype(np.uint8)).resize((n, n), Image.BICUBIC)).astype(np.float32) / 255 * w for s, w in ((10, .5), (40, .3), (160, .2)))
veine = np.exp(-(np.abs(np.sin((xx * .6 + yy) / K * 1.1 + v * 9)) / .05) ** 2); a *= (0.90 + .20 * v - .10 * veine)[..., None]      # les veines du marbre
t = K // 8; joint = ((xx % t < 1) | (yy % t < 1)); r = np.hypot(xx - c, yy - c) / K / F; a[joint & (r < 5.72)] *= .86      # les tesselles de la mosaïque
Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(.7)).save(os.path.join(D, "sol.png")); print("sol", n)

# ─── LES AUTRES SALLES ───
D = sys.argv[1]; P = json.load(open(os.path.join(D, "plan.json")))["SALLES"]; K = 64; g = np.random.default_rng(11)
def bruit(h, w, L):
    v = np.zeros((h, w), np.float32)
    for (a, b), k in L: v += np.asarray(Image.fromarray((g.random((max(2, a), max(2, b))) * 255).astype(np.uint8)).resize((w, h), Image.BICUBIC)).astype(np.float32) / 255 * k
    return v
def sauve(a, n): Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(.5)).save(os.path.join(D, n + ".png")); print(n, a.shape)
def jardin(s):                                             # LE JARDIN : un marbre clair à cabochons, des frises de mosaïque le long des colonnades et autour de l'eau (le Petit Palais, Paris)
    w, h = int(s["w"] * K), int(s["h"] * K); y, x = np.mgrid[0:h, 0:w].astype(np.float32) / K; X, Y = x + s["x"], y + s["y"]; f = bruit(h, w, [((h // 90, w // 90), .5), ((h // 22, w // 30), .3), ((h // 3, w // 3), .2)]); C_ = lambda *c: np.array(c, np.float32); veine = np.abs(bruit(h, w, [((h // 150, w // 60), .6), ((h // 40, w // 24), .4)]) - .5) < .012
    T = 1.55; px, py = (X - 38) % T, (Y - 39.5) % T; dx, dy = np.minimum(px, T - px), np.minimum(py, T - py); n = np.floor((X - 38) / T) * 57 + np.floor((Y - 39.5) / T) * 131; t = g.random(4099)[(n % 4099).astype(int)].astype(np.float32); a = C_(246, 240, 228) * (.955 + .05 * t + .05 * (f - .5))[..., None]; a[veine] *= .955; a[np.minimum(dx, dy) < .016] *= .84
    cab = dx + dy < .30; a[cab] = C_(88, 122, 142) * (.88 + .26 * f)[cab, None]; a[np.abs(dx + dy - .30) < .02] *= .7
    tes = .105; ti, tj = np.floor(X / tes), np.floor(Y / tes); tt = g.random(7919)[((ti * 91 + tj * 353) % 7919).astype(int)].astype(np.float32); jo = (np.minimum(X % tes, tes - X % tes) < .011) | (np.minimum(Y % tes, tes - Y % tes) < .011); BL, OR, TE, IV, VE = C_(48, 92, 138), C_(222, 176, 92), C_(196, 108, 74), C_(240, 230, 208), C_(94, 142, 122)
    def frise(d, l, L):                                    # `d` : à travers la bande (0 à l), `L` : le long ; une vague d'or et d'ivoire sur un fond bleu, deux filets
        m = (d >= 0) & (d <= l); c = np.empty(a.shape, np.float32); c[:] = BL; u = d / l; v = .5 + .23 * np.sin(L * 2 * np.pi / 1.55); c[np.abs(u - v) < .10] = IV; c[np.abs(u - (1 - v)) < .10] = OR; q = ((L + .3875) % .775 - .3875) ** 2 + ((u - .5) * l) ** 2 < .0075; c[q] = TE; c[(u < .16) | (u > .84)] = VE; c[(u < .07) | (u > .93)] = IV; c *= (.84 + .30 * tt)[..., None]; c[jo] *= .80; a[m] = c[m]
    vx0, vx1, vy0, vy1 = 24, 52, 21.5, 57.5; e = np.maximum(np.maximum(vx0 - X, X - vx1), np.maximum(vy0 - Y, Y - vy1)); cote = np.maximum(vx0 - X, X - vx1) >= np.maximum(vy0 - Y, Y - vy1); L = np.where(cote, Y - 39.5, X - 38); frise(-e - .95, .95, L)
    b = np.minimum(np.minimum(x, s["w"] - x), np.minimum(y, s["h"] - y)); m = b < .55; a[m] = (VE * (.8 + .3 * tt)[..., None])[m]; a[m & jo] *= .8; a[np.abs(b - .55) < .05] = OR * .9
    r = np.hypot(X - 38, Y - 39.5); th = np.arctan2(Y - 39.5, X - 38); d = np.maximum(np.maximum(35.98 - X, X - 40.02), np.maximum(27.08 - Y, Y - 51.92)); hors = r > 6.2
    m = (d > .12) & (d < .62) & hors; c = np.where(((np.floor((X + Y) / .42) % 2) == 0)[..., None], OR, BL) * (.84 + .3 * tt)[..., None]; c[jo] *= .8; a[m] = c[m]
    m = (r > 4.5) & (r < 6.2) & ((np.abs(X - 38) > 2.1) | (r < 0)); c = np.empty(a.shape, np.float32); c[:] = IV; k = np.cos(th * 24); u = (r - 4.5) / 1.7; c[u < .30 + .16 * k] = BL; c[(u > .52 + .18 * k) & (u < .88)] = VE; c[np.abs(u - .52 - .18 * k) < .045] = OR; c[np.abs(u - .30 - .16 * k) < .045] = TE; c[u > .9] = OR; c *= (.86 + .26 * tt)[..., None]; c[jo] *= .82; a[m] = c[m]; sauve(a, "sol-jardin")
def lames(s, angle, l, L, clair, fonce, nom, bande=None):      # des lames de largeur l et de longueur L ; `angle` : l'inclinaison du point de Hongrie, 0 pour un parquet droit
    w, h = int(s["w"] * K), int(s["h"] * K); y, x = np.mgrid[0:h, 0:w].astype(np.float32) / K
    if angle: c = np.floor(x / L); u = x - c * L; v = y + np.where(c % 2 == 0, u, L - u) * math.tan(angle); i = np.floor(v / l); lx, ly = u, v - i * l; idx = (c * 131 + i * 17).astype(int); jx = np.minimum(lx, L - lx)
    else: i = np.floor(y / l); dec = (i * 0.618 % 1) * L; c = np.floor((x + dec) / L); lx, ly = x + dec - c * L, y - i * l; idx = (c * 131 + i * 17).astype(int); jx = np.minimum(lx, L - lx)
    t = g.random(9973)[idx % 9973].astype(np.float32); f = bruit(h, w, [((h // 3, w // 40), .5), ((h // 2, w // 90), .35)]) if not angle else bruit(h, w, [((h // 5, w // 5), .5), ((h // 2, w // 2), .3)])
    a = np.array(fonce, np.float32) + (np.array(clair, np.float32) - np.array(fonce, np.float32)) * (.25 + .75 * t)[..., None]; a *= (.80 + .30 * f)[..., None]; j = (np.minimum(ly, l - ly) < .012) | (jx < .012); a[j] *= .52
    e = np.minimum(np.minimum(x, s["w"] - x), np.minimum(y, s["h"] - y))
    if bande: a[(e < .62)] = a[(e < .62)] * .55 + np.array(bande, np.float32) * .45 * (.8 + .4 * f[(e < .62)])[:, None]; a[(abs(e - .62) < .03) | (abs(e - .54) < .015)] = (46, 26, 14)
    sauve(a, nom)
lames(P["mariages"], math.radians(38), .17, .95, (206, 156, 98), (158, 106, 58), "sol-mariages", (92, 52, 28)); lames(P["plans"], 0, .24, 2.2, (166, 116, 72), (118, 76, 44), "sol-plans")
def damier(s, pas, c0, c1, nom, bord=(53, 89, 74)):
    w, h = int(s["w"] * K), int(s["h"] * K); y, x = np.mgrid[0:h, 0:w].astype(np.float32) / K; X, Y = x - s["w"] / 2, y - s["h"] / 2; u, v = (X + Y) / math.sqrt(2) / pas, (X - Y) / math.sqrt(2) / pas; d = (np.floor(u) + np.floor(v)) % 2; a = np.where(d[..., None] < 1, np.array(c0, np.float32), np.array(c1, np.float32))
    n = bruit(h, w, [((9, 9), .5), ((40, 40), .3), ((150, 150), .2)]); ve = np.exp(-(np.abs(np.sin((x * .6 + y) * 1.1 + n * 9 + d * 2)) / .05) ** 2); a *= (.90 + .20 * n - .10 * ve)[..., None]; a[(np.abs(u - np.round(u)) < .012) | (np.abs(v - np.round(v)) < .012)] *= .8
    e = np.minimum(np.minimum(x, s["w"] - x), np.minimum(y, s["h"] - y)); z = e < .55; a[z] = np.array(bord, np.float32) * (.85 + .3 * n[z])[:, None]; a[(abs(e - .55) < .035)] = (201, 151, 61); a[(abs(e - .16) < .02)] = (201, 151, 61); sauve(a, nom)
lames(P["conseil"], math.radians(38), .2, 1.1, (184, 132, 84), (140, 94, 54), "sol-conseil", (52, 74, 62)); lames(P["archives"], 0, .24, 2.2, (150, 104, 66), (108, 70, 42), "sol-archives"); lames(P["attente"], math.radians(38), .2, 1.1, (214, 172, 116), (178, 130, 78), "sol-attente", (39, 67, 122))
damier(P["escalier"], 1.1, (243, 237, 222), (222, 205, 174), "sol-escalier", (39, 67, 122)); jardin(P["jardin"]); damier(P["vestibule"], .8, (232, 222, 198), (150, 136, 112), "sol-vestibule")
# Le tapis de l'antichambre : rouge, une bordure d'or, un semis de petites lyres simplifiées en fleurons
w, h = 5 * K, 6 * K; im = Image.new("RGB", (w, h), "#7d1f29"); d = ImageDraw.Draw(im)
for i, (e, c) in enumerate(((0, "#5d131c"), (10, "#c9973f"), (16, "#27437a"), (44, "#c9973f"), (50, "#8f2630"))): d.rectangle([e, e, w - 1 - e, h - 1 - e], fill=c)
for y in range(80, h - 70, 48):
    for x in range(80 + (y // 48 % 2) * 24, w - 70, 48): d.polygon([(x, y - 9), (x + 6, y), (x, y + 9), (x - 6, y)], fill="#c9973f"); d.ellipse([x - 2, y - 2, x + 2, y + 2], fill="#5d131c")
for t in range(56, w - 50, 24): [d.ellipse([t - 4, y - 4, t + 4, y + 4], fill="#e8cf8a") for y in (30, h - 31)]
for t in range(56, h - 50, 24): [d.ellipse([x - 4, t - 4, x + 4, t + 4], fill="#e8cf8a") for x in (30, w - 31)]
a = np.asarray(im).astype(np.float32) * (.86 + .28 * g.random((h, w)))[..., None]; sauve(a, "tapis")
