"""mairie-sol.py — LE SOL DU HALL DE L'HÔTEL DE VILLE (2026-12-27). Usage : python3 tools/mairie-sol.py <dossier>   (après mairie-plan.mjs)
Marbres et mosaïque : un damier de pierre claire dans le couloir rond, une couronne d'étoiles entre les colonnes, des rayons autour de la maquette, et la LYRE des bannières de la façade dans quatre médaillons, face aux portes."""
import sys, os, json, math, numpy as np
from PIL import Image, ImageDraw, ImageFilter
D = sys.argv[1]; P = json.load(open(os.path.join(D, "plan.json"))); K = 160; R = P["HALL"]["r"] + .6; n = int(2 * R * K); im = Image.new("RGB", (n, n), "#d9ccb0"); d = ImageDraw.Draw(im); c = n / 2; TAU = 2 * math.pi
CR, CL, VE, VF, BL, OR, NO, RO = "#e9dfc6", "#d8c9a6", "#4f7a66", "#35594a", "#2f4a78", "#c9973f", "#3a302b", "#9c4a38"
px = lambda r, a: (c + r * K * math.cos(a), c - r * K * math.sin(a))
def anneau(r0, r1, a0, a1, col, m=10): d.polygon([px(r1, a0 + (a1 - a0) * i / m) for i in range(m + 1)] + [px(r0, a1 - (a1 - a0) * i / m) for i in range(m + 1)], fill=col)
def rond(r, col): d.ellipse([c - r * K, c - r * K, c + r * K, c + r * K], fill=col)
rond(R, CL)
for j, (a, b) in enumerate(((5.72, 6.6), (6.6, 7.5), (7.5, 8.4), (8.4, 9.6))):      # le couloir rond : des dalles posées en cercle
    m = 72
    for i in range(m): anneau(a, b, TAU * i / m, TAU * (i + 1) / m, CR if (i + j) % 2 else "#b9ab8c", 3)
rond(5.74, NO); rond(5.66, OR); rond(5.60, VF); m = 48
for i in range(m):                                     # la couronne d'étoiles, or sur vert de coupole
    a = TAU * (i + .5) / m; x, y = px(5.28, a); d.polygon([(x + (13 if k % 2 else 32) * math.cos(a + k * math.pi / 5) * K / 160, y - (13 if k % 2 else 32) * math.sin(a + k * math.pi / 5) * K / 160) for k in range(10)], fill=OR)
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
    for r, col in ((.86, OR), (.80, NO), (.75, BL)): d.ellipse([x - r * K, y - r * K, x + r * K, y + r * K], fill=col)
    lyre(x, y, .62 * K)
a = np.asarray(im).astype(np.float32); g = np.random.default_rng(3); yy, xx = np.mgrid[0:n, 0:n]
v = sum(np.asarray(Image.fromarray((g.random((s, s)) * 255).astype(np.uint8)).resize((n, n), Image.BICUBIC)).astype(np.float32) / 255 * w for s, w in ((10, .5), (40, .3), (160, .2)))
veine = np.exp(-(np.abs(np.sin((xx * .6 + yy) / K * 1.1 + v * 9)) / .05) ** 2); a *= (0.90 + .20 * v - .10 * veine)[..., None]      # les veines du marbre
t = K // 8; joint = ((xx % t < 1) | (yy % t < 1)); r = np.hypot(xx - c, yy - c) / K; a[joint & (r < 5.72)] *= .86      # les tesselles de la mosaïque
Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(.7)).save(os.path.join(D, "sol.png")); print("sol", n)
