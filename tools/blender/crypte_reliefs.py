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
d.arc([c[0] - 10, c[1] - 180, c[0] + 100, c[1] - 60], -100, 110, fill=250, width=26)
def alpha(d, x, y, r, f=250, w=20): d.line([(x - r * .62, y + r), (x, y - r), (x + r * .62, y + r)], fill=f, width=w, joint="curve"); d.line([(x - r * .36, y + r * .22), (x, y + r * .55), (x + r * .36, y + r * .22)], fill=f, width=int(w * .8))      # la barre brisée des lapicides
def omega(d, x, y, r, f=250, w=20): [d.arc([x + s * r * .46 - r * .5, y - r * .9, x + s * r * .46 + r * .5, y + r], *(b), fill=f, width=w) for s, b in ((-1, (0, 235)), (1, (-55, 180)))]
alpha(d, c[0] - 118, c[1] + 18, 46); omega(d, c[0] + 118, c[1] + 18, 46); fin(im, "cuve", .55)
im = Image.new("L", (W, 520), 0); d = ImageDraw.Draw(im); d.rectangle([16, 16, W - 16, 504], outline=230, width=22); rinceau(d, 60, W - 60, 60, 460, 9, 22); fin(im, "couvercle", .6)
# 2026-12-28 — QUELQUES SIGNES CHRÉTIENS, sans forcer (Guillaume : « early christianisme, haut moyen âge »). Une plaque de clôture remployée dans le mur : à Saint-Seurin, on en a retrouvé des morceaux à tresses et à losange, remployés dans la crypte ;
# au milieu, deux oiseaux boivent à la coupe. Un chrisme dans sa couronne. Un poisson et une ancre, griffonnés dans l'enduit. Une croix pattée dans un cercle.
im = Image.new("L", (1500, 1050), 40); d = ImageDraw.Draw(im); d.rectangle([14, 14, 1485, 1035], outline=235, width=22); d.rectangle([168, 168, 1331, 881], outline=235, width=18)
def tresse(d, a, b, x0, x1, y0, y1, n, vert):
    for br in (0, 1, 2):
        P = []
        for t in np.linspace(0, 1, 400): u = x0 + (x1 - x0) * t; v = (y0 + y1) / 2 + (y1 - y0) * .36 * math.sin(t * n * 2 * math.pi + br * 2 * math.pi / 3); P.append((v, u) if vert else (u, v))
        for w, f in ((30, 30), (20, 225)):
            for k in range(0, 399, 1):
                if w == 30 and math.cos((k / 399) * n * 4 * math.pi + br * 2.1) < 0: continue
                d.line([P[k], P[k + 1]], fill=f, width=w)
for y0, y1 in ((40, 162), (888, 1010)): tresse(d, 0, 0, 40, 1460, y0, y1, 7, False)
for y0, y1 in ((40, 162), (1338, 1460)): tresse(d, 0, 0, 175, 875, y0, y1, 4, True)
cx, cy = 750, 560; F = 240
d.polygon([(cx - 100, cy - 60), (cx + 100, cy - 60), (cx + 78, cy + 70), (cx + 30, cy + 130), (cx - 30, cy + 130), (cx - 78, cy + 70)], fill=F); [d.line([(cx + k * 26, cy - 50), (cx + k * 16, cy + 110)], fill=110, width=7) for k in (-2, -1, 0, 1, 2)]; d.rectangle([cx - 116, cy - 84, cx + 116, cy - 56], fill=F); d.rectangle([cx - 14, cy + 126, cx + 14, cy + 210], fill=F); d.polygon([(cx - 80, cy + 250), (cx + 80, cy + 250), (cx + 18, cy + 200), (cx - 18, cy + 200)], fill=F)
for s in (-1, 1): d.arc([cx + s * 118 - 46, cy - 70, cx + s * 118 + 46, cy + 50], *((90, 270) if s < 0 else (-90, 90)), fill=F, width=16)
for s in (-1, 1):                                                     # l'oiseau : le corps, le cou plié vers la coupe, l'aile, la longue queue
    q = lambda x, y: (cx + s * x, cy + y)
    d.polygon([q(170, 60), q(205, 130), q(290, 165), q(380, 130), q(520, 210), q(560, 190), q(430, 60), q(340, 10), q(250, 0)], fill=F); d.line([q(215, 60), q(195, -20), q(205, -90), q(180, -130)], fill=F, width=58, joint="curve"); e = q(172, -140); d.ellipse([e[0] - 40, e[1] - 34, e[0] + 40, e[1] + 34], fill=F); d.polygon([q(142, -150), q(96, -108), q(146, -122)], fill=F); d.ellipse([e[0] - 9, e[1] - 12, e[0] + 9, e[1] + 6], fill=40)
    for k in range(4): d.line([q(250 + k * 22, 35 + k * 10), q(330 + k * 40, 95 + k * 22)], fill=110, width=9)
    for k in range(3): d.line([q(400 + k * 30, 100 + k * 18), q(520, 186 + k * 6)], fill=110, width=8)
    for u in (240, 300): d.line([q(u, 150), q(u - 8, 245), q(u - 40, 250)], fill=F, width=15, joint="curve")
    d.line([q(20, -84), q(60, -190), q(190, -250), q(330, -200), q(430, -240)], fill=225, width=15, joint="curve"); feuille(d, *q(190, -262), .4, 62); grappe(d, *q(335, -190), 1.57, 74); feuille(d, *q(440, -240), .2 if s > 0 else 2.9, 62)
for a in range(4): b = a * math.pi / 2; d.polygon([(cx + 10 * math.cos(b + 1.57), cy - 265 + 10 * math.sin(b + 1.57)), (cx + 66 * math.cos(b - .42), cy - 265 + 66 * math.sin(b - .42)), (cx + 66 * math.cos(b + .42), cy - 265 + 66 * math.sin(b + .42)), (cx + 10 * math.cos(b - 1.57), cy - 265 + 10 * math.sin(b - 1.57))], fill=250)
fin(im, "chancel", .62)
def disque(nom, r0, dess): im = Image.new("L", (700, 700), 0); d = ImageDraw.Draw(im); d.ellipse([8, 8, 692, 692], fill=70); dess(d); fin(im, nom, .5)
def chr_(d):
    d.ellipse([20, 20, 680, 680], outline=235, width=34); [feuille(d, 350 + 292 * math.cos(k / 26 * 6.283), 350 + 292 * math.sin(k / 26 * 6.283), k / 26 * 6.283 + 1.3, 42) for k in range(26)]
    d.rectangle([332, 120, 368, 585], fill=250); [d.line([(350 - 150 * s, 235), (350 + 150 * s, 500)], fill=250, width=36) for s in (-1, 1)]; d.arc([332, 118, 460, 250], -100, 105, fill=250, width=32); alpha(d, 205, 372, 48, 245, 20); omega(d, 497, 372, 48, 245, 20)
disque("chrisme", 0, chr_)
def pat(d):
    d.ellipse([20, 20, 680, 680], outline=235, width=30); d.ellipse([66, 66, 634, 634], outline=200, width=10)
    for a in range(4): b = a * math.pi / 2; d.polygon([(350 + 34 * math.cos(b + 1.57), 350 + 34 * math.sin(b + 1.57)), (350 + 262 * math.cos(b - .50), 350 + 262 * math.sin(b - .50)), (350 + 236 * math.cos(b), 350 + 236 * math.sin(b)), (350 + 262 * math.cos(b + .50), 350 + 262 * math.sin(b + .50)), (350 + 34 * math.cos(b - 1.57), 350 + 34 * math.sin(b - 1.57))], fill=250)
    d.ellipse([318, 318, 382, 382], fill=90)
disque("croix", 0, pat)
im = Image.new("L", (900, 620), 255); d = ImageDraw.Draw(im); g = random.Random(3); tr = lambda P, w=11: d.line([(x + g.uniform(-3, 3), y + g.uniform(-3, 3)) for x, y in P], fill=0, width=w, joint="curve")      # un trait gravé à la pointe, d'une main qui n'est pas celle d'un sculpteur
L_ = np.linspace(0, 1, 26); tr([(110 + 520 * t, 210 - 112 * math.sin(math.pi * t ** .8)) for t in L_] + [(770, 330)]); tr([(110 + 520 * t, 210 + 112 * math.sin(math.pi * t ** .8)) for t in L_] + [(778, 92)]); tr([(770, 330), (742, 212), (778, 92)], 9); tr([(238, 118), (262, 210), (240, 300)], 8); d.ellipse([172, 176, 192, 196], fill=0); [tr([(330 + k * 62, 150 + (k % 2) * 14), (352 + k * 62, 208), (332 + k * 62, 268 - (k % 2) * 12)], 6) for k in range(5)]
tr([(450, 372), (452, 560)], 10); tr([(392, 412), (510, 408)], 9); tr([(362, 500), (392, 556), (452, 574), (512, 552), (540, 496)], 10); d.ellipse([436, 346, 466, 374], outline=0, width=7); fin(im, "poisson", 0)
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
