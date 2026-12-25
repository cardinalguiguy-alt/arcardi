""" nef-sol.py — LE PAVEMENT DE LA CATHÉDRALE (2026-12-25) : une seule image, 64 px par case, que Blender pose à plat (`nef.py`).
 Dalles usées des bas-côtés et leurs pierres tombales, damier en losanges du vaisseau, labyrinthe (`nef.fil`), rose des vents de la croisée, marbre du chœur.
 USAGE : python3 tools/nef-sol.py <dossier> """
import sys, json, math, os, numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont
D = sys.argv[1]; P = json.load(open(os.path.join(D, "plan.json"))); K = 64; W, H = int(P["W"] * K), int(P["H"] * K); rng = np.random.default_rng(5)
hx = lambda h: np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)], np.float32)
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32); xx /= K; yy /= K; im = np.zeros((H, W, 3), np.float32)
def bruit(e, g):                                   # un bruit doux d'échelle e (en cases)
    n = rng.random((int(P["H"] / e) + 3, int(P["W"] / e) + 3)).astype(np.float32); return (np.asarray(Image.fromarray((n * 255).astype(np.uint8)).resize((W, H), Image.BICUBIC), np.float32) / 255 - 0.5) * g
def dalles(l, h, dec, c, v, joint=0.028, jc="#8f7a58"):
    r = np.floor(yy / h); u = xx + r * dec * l; i = np.floor(u / l); t = np.sin(i * 12.9898 + r * 78.233) * 43758.5453; t -= np.floor(t); base = hx(c)[None, None] * (1 + (t[..., None] - 0.5) * v); fx = np.abs(u / l - i - 0.5) * l; fy = np.abs(yy / h - r - 0.5) * h; j = (fx > l / 2 - joint) | (fy > h / 2 - joint); base[j] = hx(jc); return base
im[:] = dalles(1.5, 1.0, 0.5, "#cdb68c", 0.20)
def zone(m, a): im[m] = a[m]
a = 0.95; u, v = (xx + yy) / a, (xx - yy) / a; dam = (np.floor(u) + np.floor(v)) % 2; los = np.where(dam[..., None] > 0, hx("#dccaa3"), hx("#b79a6c")); jo = (np.abs(u - np.round(u)) < 0.03) | (np.abs(v - np.round(v)) < 0.03); los[jo] = hx("#8f7a58")
nefz = (yy > 37.2) & (yy < 46.8) & (xx > 3) & (xx < 56); zone(nefz, los)
ch = (np.floor(xx) + np.floor(yy)) % 2; mar = np.where(ch[..., None] > 0, hx("#e9dfc8"), hx("#4c4752")); jo = (np.abs(xx - np.round(xx)) < 0.022) | (np.abs(yy - np.round(yy)) < 0.022); mar[jo] = hx("#6b6157")
r = np.hypot(xx - 68, yy - 42); zone((yy > 37.2) & (yy < 46.8) & (xx >= 56.4) & ((xx < 68) | (r < 5)), mar)
for y in (37.2, 46.8): im[(np.abs(yy - y) < 0.11) & (xx > 3) & (xx < 68)] = hx("#5a4a3c")
img = Image.fromarray(np.clip(im, 0, 255).astype(np.uint8)); d = ImageDraw.Draw(img); q = lambda x, y: (x * K, y * K); disque = lambda x, y, r, c: d.ellipse([*q(x - r, y - r), *q(x + r, y + r)], fill=c)
# le labyrinthe : la pierre bleue sépare, la pierre claire porte le pas
L = P["LABY"]; octo = lambda r: [q(L["x"] + r / math.cos(math.pi / 8) * math.cos(math.pi / 8 + i * math.pi / 4), L["y"] + r / math.cos(math.pi / 8) * math.sin(math.pi / 8 + i * math.pi / 4)) for i in range(8)]
d.polygon(octo(L["r"] + 0.42), fill="#4a4450"); d.polygon(octo(L["r"] + 0.30), fill="#d8c69e"); disque(L["x"], L["y"], L["r"] + 0.06, "#46404c"); pas = L["r"] / (L["n"] + 2.4); F = [q(*p) for p in P["FIL"]]
d.line(F, fill="#e6d8b4", width=int(pas * K * 0.74), joint="curve")
for p in F[::3]: d.ellipse([p[0] - pas * K * .36, p[1] - pas * K * .36, p[0] + pas * K * .36, p[1] + pas * K * .36], fill="#e6d8b4")
disque(L["x"], L["y"], 0.86, "#46404c"); disque(L["x"], L["y"], 0.76, "#e8c877"); et = lambda x, y, r, n, c, k=0.42, a0=-math.pi / 2: d.polygon([q(x + (r if i % 2 == 0 else r * k) * math.cos(a0 + i * math.pi / n), y + (r if i % 2 == 0 else r * k) * math.sin(a0 + i * math.pi / n)) for i in range(2 * n)], fill=c)
et(L["x"], L["y"], 0.72, 7, "#7a2b2b"); d.rectangle([*q(L["x"] - L["r"] - 0.55, L["y"] - 0.27), *q(L["x"] - L["r"] + 0.1, L["y"] + 0.03)], fill="#e6d8b4")
# la croisée : une rose des vents de marbre
X, Yc = 50.5, 42.0
for r_, c in ((4.75, "#5a4a3c"), (4.6, "#e2d3ad"), (4.15, "#5a4a3c"), (4.05, "#c7ad7a")): disque(X, Yc, r_, c)
for i in range(48): a0 = i * math.pi / 24; d.line([q(X + 4.18 * math.cos(a0), Yc + 4.18 * math.sin(a0)), q(X + (4.58 if i % 6 else 4.4) * math.cos(a0), Yc + (4.58 if i % 6 else 4.4) * math.sin(a0))], fill="#5a4a3c", width=5)
def branche(a0, r_, l, c1, c2):
    p = lambda a, r: q(X + r * math.cos(a), Yc + r * math.sin(a)); d.polygon([p(a0, r_), p(a0 - l, r_ * 0.30), q(X, Yc)], fill=c1); d.polygon([p(a0, r_), p(a0 + l, r_ * 0.30), q(X, Yc)], fill=c2)
for i in range(16): branche(i * math.pi / 8 + math.pi / 16, 2.9, 0.2, "#a98f5f", "#8a7148")
for i in range(8): branche(i * math.pi / 4 + math.pi / 8, 3.4, 0.36, "#8a3a34", "#e7d9b6")
for i in range(8): branche(i * math.pi / 4, 4.0, 0.39, "#35405f", "#efe4c8")
disque(X, Yc, 0.62, "#5a4a3c"); disque(X, Yc, 0.54, "#e3b95a"); et(X, Yc, 0.5, 7, "#35405f")
# les pierres tombales des bas-côtés, usées par les pas
for x, y, l, h in ((10.3, 33.2, 1.5, 2.6), (19.0, 33.0, 1.4, 2.5), (31.2, 33.4, 1.4, 2.4), (42.6, 33.0, 1.4, 2.6), (60.4, 33.0, 1.4, 2.5), (14, 49.2, 1.5, 2.4), (28, 49.4, 1.4, 2.3), (40, 49.2, 1.5, 2.4), (62, 49.3, 1.4, 2.3)):
    d.rectangle([*q(x, y), *q(x + l, y + h)], fill="#a99a80", outline="#75664c", width=5); d.rectangle([*q(x + .14, y + .14), *q(x + l - .14, y + h - .14)], outline="#8a7b60", width=3); m = x + l / 2; d.line([q(m, y + .4), q(m, y + 1.35)], fill="#7d6e54", width=6); d.line([q(m - .28, y + .68), q(m + .28, y + .68)], fill="#7d6e54", width=6)
    for k in range(4): d.line([q(m - .4, y + 1.6 + k * .2), q(m + .4 - (k % 2) * .15, y + 1.6 + k * .2)], fill="#85765b", width=4)
b = np.asarray(img, np.float32); g = 1 + bruit(6, 0.16) + bruit(1.1, 0.10) + bruit(0.18, 0.07)
use = np.exp(-((yy - 42) / 0.9) ** 2) * (xx < 57) * 0.05 + np.exp(-((yy - 34) / 0.9) ** 2) * 0.04                # le milieu du passage est poli
Image.fromarray(np.clip(b * (g + use)[..., None], 0, 255).astype(np.uint8)).save(os.path.join(D, "sol.png")); print("sol", W, H)
