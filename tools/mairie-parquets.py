"""mairie-parquets.py — LES AUTRES SOLS DE L'HÔTEL DE VILLE (2026-12-27). Usage : python3 tools/mairie-parquets.py <dossier>
Un point de Hongrie pour la salle des mariages, un parquet à l'anglaise pour la salle des plans, un damier de marbre bordé pour l'antichambre et le vestibule, un tapis pour l'antichambre. Tout est à 96 points par case, à la taille exacte de la pièce."""
import sys, os, json, math, numpy as np
from PIL import Image, ImageDraw, ImageFilter
D = sys.argv[1]; P = json.load(open(os.path.join(D, "plan.json")))["SALLES"]; K = 96; g = np.random.default_rng(11)
def bruit(h, w, L):
    v = np.zeros((h, w), np.float32)
    for (a, b), k in L: v += np.asarray(Image.fromarray((g.random((max(2, a), max(2, b))) * 255).astype(np.uint8)).resize((w, h), Image.BICUBIC)).astype(np.float32) / 255 * k
    return v
def sauve(a, n): Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(.5)).save(os.path.join(D, n + ".png")); print(n, a.shape)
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
damier(P["antichambre"], .95, (232, 222, 198), (120, 106, 90), "sol-antichambre"); damier(P["vestibule"], .8, (232, 222, 198), (150, 136, 112), "sol-vestibule")
# Le tapis de l'antichambre : rouge, une bordure d'or, un semis de petites lyres simplifiées en fleurons
w, h = 5 * K, 6 * K; im = Image.new("RGB", (w, h), "#7d1f29"); d = ImageDraw.Draw(im)
for i, (e, c) in enumerate(((0, "#5d131c"), (10, "#c9973f"), (16, "#27437a"), (44, "#c9973f"), (50, "#8f2630"))): d.rectangle([e, e, w - 1 - e, h - 1 - e], fill=c)
for y in range(80, h - 70, 48):
    for x in range(80 + (y // 48 % 2) * 24, w - 70, 48): d.polygon([(x, y - 9), (x + 6, y), (x, y + 9), (x - 6, y)], fill="#c9973f"); d.ellipse([x - 2, y - 2, x + 2, y + 2], fill="#5d131c")
for t in range(56, w - 50, 24): [d.ellipse([t - 4, y - 4, t + 4, y + 4], fill="#e8cf8a") for y in (30, h - 31)]
for t in range(56, h - 50, 24): [d.ellipse([x - 4, t - 4, x + 4, t + 4], fill="#e8cf8a") for x in (30, w - 31)]
a = np.asarray(im).astype(np.float32) * (.86 + .28 * g.random((h, w)))[..., None]; sauve(a, "tapis")
