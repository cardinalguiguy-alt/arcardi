"""crypte_reliefs.py — LES RELIEFS DES TOMBEAUX ET LA MOSAÏQUE, dessinés en gris (2026-12-27). Lancé par le python du système (PIL) : python3 tools/blender/crypte_reliefs.py <dossier>
D'après les sarcophages de Saint-Seurin (Bordeaux) : des rinceaux de vigne en deux panneaux, un chrisme au milieu dans sa couronne, des pilastres aux bouts."""
import sys, math, random
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
D = sys.argv[1]; random.seed(4)
def feuille(d, x, y, a, r):                                           # une feuille de vigne : cinq lobes, ses nervures en creux
    P = []
    for k in range(41):
        t = -math.pi + k / 40 * 2 * math.pi; q = r * (0.62 + 0.38 * abs(math.cos(t * 2.5)) ** 0.7) * (1 if abs(t) < 2.7 else 0.55); P.append((x + q * math.cos(t + a), y + q * math.sin(t + a)))
    d.polygon(P, fill=255)
    for k in (-1.25, -0.62, 0, 0.62, 1.25): d.line([(x - r * .4 * math.cos(a), y - r * .4 * math.sin(a)), (x + r * .8 * math.cos(a + k), y + r * .8 * math.sin(a + k))], fill=120, width=max(2, int(r * .07)))
def grappe(d, x, y, a, r):
    for j, n in enumerate((3, 4, 3, 2, 1)):
        for i in range(n): u, v = (j - .5) * r * .42, (i - (n - 1) / 2) * r * .46; X, Y = x + u * math.cos(a) - v * math.sin(a), y + u * math.sin(a) + v * math.cos(a); d.ellipse([X - r * .24, Y - r * .24, X + r * .24, Y + r * .24], fill=255, outline=90, width=3)
def rinceau(d, x0, x1, y0, y1, n, ep):                                # une tige qui ondule ; dans chaque creux, une volute qui finit en feuille ou en grappe
    L = (x1 - x0) / n; ym = (y0 + y1) / 2; A = (y1 - y0) * .33; T = [(x0 + t, ym + A * math.sin(t / L * math.pi)) for t in np.arange(0, x1 - x0, 3)]; d.line(T, fill=235, width=ep, joint="curve")
    for k in range(n):
        s = 1 if k % 2 == 0 else -1; cx, cy = x0 + (k + .5) * L, ym - s * A * .28; R = min(L * .52, (y1 - y0) * .33); V = []
        for q in range(60): t = q / 59; rr = R * (1 - .62 * t); an = s * (math.pi * .5 + t * 4.4); V.append((cx + rr * math.cos(an), cy + rr * math.sin(an)))
        d.line(V, fill=235, width=int(ep * .8), joint="curve"); (feuille if k % 3 else grappe)(d, cx, cy, -s * .9, R * .78)
        feuille(d, x0 + k * L + L * .04, ym + s * A * 1.05, s * 1.4, R * .52)
def fin(im, nom, us):
    a = np.asarray(im).astype(np.float32) / 255; g = lambda r: np.asarray(Image.fromarray((a * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(r))).astype(np.float32) / 255
    h = .45 * g(2) + .35 * g(6) + .20 * g(14); rng = np.random.default_rng(3); b = np.asarray(Image.fromarray((rng.random((h.shape[0] // 24, h.shape[1] // 24)) * 255).astype(np.uint8)).resize((h.shape[1], h.shape[0]), Image.BICUBIC)).astype(np.float32) / 255; h *= 1 - us * np.clip(b * 1.7 - .75, 0, 1)      # usé par plaques
    Image.fromarray((np.clip(h, 0, 1) * 255).astype(np.uint8)).save(f"{D}/{nom}.png")
W, H = 2400, 800
im = Image.new("L", (W, H), 0); d = ImageDraw.Draw(im); d.rectangle([20, 20, W - 20, H - 20], outline=235, width=26)
for x in (70, W - 170): d.rectangle([x, 60, x + 100, H - 60], fill=200); [d.line([(x + 20 + 20 * k, 110), (x + 20 + 20 * k, H - 110)], fill=90, width=8) for k in range(4)]
rinceau(d, 200, W / 2 - 270, 80, H - 80, 4, 24); rinceau(d, W / 2 + 270, W - 200, 80, H - 80, 4, 24)
c = (W / 2, H / 2); d.ellipse([c[0] - 235, c[1] - 235, c[0] + 235, c[1] + 235], outline=255, width=40)
for k in range(28): a = k / 28 * 2 * math.pi; feuille(d, c[0] + 240 * math.cos(a), c[1] + 240 * math.sin(a), a + 1.2, 34)
for a in (math.pi / 2, math.pi / 6 + math.pi / 2 + .5, -math.pi / 6 + math.pi / 2 - .5): d.line([(c[0] - 175 * math.cos(a), c[1] - 175 * math.sin(a)), (c[0] + 175 * math.cos(a), c[1] + 175 * math.sin(a))], fill=250, width=30)
d.arc([c[0] - 10, c[1] - 180, c[0] + 100, c[1] - 60], -100, 110, fill=250, width=26); fin(im, "cuve", .55)
im = Image.new("L", (W, 520), 0); d = ImageDraw.Draw(im); d.rectangle([16, 16, W - 16, 504], outline=230, width=22); rinceau(d, 60, W - 60, 60, 460, 9, 22); fin(im, "couvercle", .6)
# la mosaïque : tresse, losanges, un médaillon ; des trous
N = 160; T = 10; im = Image.new("RGB", (N * T, N * T), (96, 80, 62)); d = ImageDraw.Draw(im); R = random.Random(7); C = dict(f=(222, 208, 172), n=(48, 44, 46), r=(150, 62, 44), o=(208, 152, 62), v=(110, 132, 82), b=(96, 122, 140))
for j in range(N):
    for i in range(N):
        m = min(i, j, N - 1 - i, N - 1 - j); x, y = i - N / 2 + .5, j - N / 2 + .5; q = math.hypot(x, y); t = math.atan2(y, x)
        if m < 3: k = "n"
        elif m < 5: k = "f"
        elif m < 17: u = (i if j in range(5, 17) or j >= N - 17 else j); w = (m - 11); k = "r" if abs(w - 4 * math.sin(u * .32)) < 1.6 else "o" if abs(w + 4 * math.sin(u * .32)) < 1.6 else "n" if min(abs(w - 4 * math.sin(u * .32)), abs(w + 4 * math.sin(u * .32))) < 2.6 else "f"
        elif m < 19: k = "n"
        elif q < 46: k = "n" if q > 43 or 34 < q < 35.6 else "b" if q > 35 and int((t + 9) * 9) % 2 else "f" if q > 35 else ("o" if q < 7 else "v" if abs(math.sin(t * 4)) * q < 5.5 else "r" if abs(math.sin(t * 4 + math.pi / 2)) * q < 3.2 and q < 26 else "f")
        else: a, b = (i + j) % 18 - 9, (i - j) % 18 - 9; k = "n" if min(abs(a), abs(b)) < 1 else "r" if abs(a) + abs(b) < 5 else "f"
        h = math.sin(i * .09 + 1) + math.sin(j * .11 + 2) + .6 * math.sin((i + j) * .16)
        if h > 1.55 and R.random() < .97: continue
        e = R.uniform(.80, 1.06); d.rectangle([i * T + 1, j * T + 1, i * T + T - 2, j * T + T - 2], fill=tuple(int(min(255, v * e)) for v in C[k]))
im.save(f"{D}/mosaique.png"); print("reliefs faits")
